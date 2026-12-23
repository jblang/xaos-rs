// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/zoom.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/zoomd.h
// The original says:
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// Thanks to everyone who worked on XaoS. See CREDITS.md.
//
// This program is free software; you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation; either version 2 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

//! Coalesced horizontal block copying, row/column symmetry mirroring, and gap filling
//! for interrupted frames.

use crate::palette::{FractalSample, SampleAux};

use super::dp::{AxisPlan, NONE_SLOT};
use super::worker_pool::WorkerPool;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) struct CopySpan {
    src_start: usize,
    dst_start: usize,
    len: usize,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) struct GapFillSpan {
    src_x: usize,
    dst_start: usize,
    dst_end: usize,
}

pub(super) fn build_horizontal_copy_spans(x_plan: &AxisPlan, spans: &mut Vec<CopySpan>) {
    spans.clear();
    let width = x_plan.len();
    if width == 0 {
        return;
    }

    let first_clean = match x_plan.needs_pixels.iter().position(|&d| !d) {
        Some(idx) => idx,
        None => return,
    };
    let last_clean = x_plan.needs_pixels.iter().rposition(|&d| !d).unwrap();

    let mut cur_src = x_plan.source_index[first_clean];
    let mut cur_dst = first_clean;
    let mut cur_len = 1usize;

    let mut x = first_clean + 1;
    while x <= last_clean {
        if x_plan.needs_pixels[x] {
            let mut next_clean = x + 1;
            while next_clean <= last_clean && x_plan.needs_pixels[next_clean] {
                next_clean += 1;
            }
            let gap = next_clean - x;
            let next_src = x_plan.source_index[next_clean];
            if next_src == cur_src + cur_len + gap {
                cur_len += gap + 1;
                x = next_clean + 1;
            } else {
                spans.push(CopySpan {
                    src_start: cur_src,
                    dst_start: cur_dst,
                    len: cur_len,
                });
                cur_src = next_src;
                cur_dst = next_clean;
                cur_len = 1;
                x = next_clean + 1;
            }
        } else if x_plan.source_index[x] == cur_src + cur_len {
            cur_len += 1;
            x += 1;
        } else {
            spans.push(CopySpan {
                src_start: cur_src,
                dst_start: cur_dst,
                len: cur_len,
            });
            cur_src = x_plan.source_index[x];
            cur_dst = x;
            cur_len = 1;
            x += 1;
        }
    }

    spans.push(CopySpan {
        src_start: cur_src,
        dst_start: cur_dst,
        len: cur_len,
    });
}

#[allow(clippy::too_many_arguments)]
pub(super) fn copy_reused_samples(
    width: usize,
    prev_samples: &[FractalSample],
    curr_samples: &mut [FractalSample],
    prev_aux: &SampleAux,
    curr_aux: &mut SampleAux,
    prev_pixels: Option<&[u32]>,
    curr_pixels: Option<&mut [u32]>,
    de_scale: f32,
    y_plan: &AxisPlan,
    spans: &[CopySpan],
    pool: &WorkerPool,
) {
    if spans.is_empty() {
        return;
    }

    let height = y_plan.len();
    let aux_active = curr_aux.is_active() && prev_aux.is_active();
    if aux_active {
        let y_dirty = &y_plan.needs_pixels;
        let y_src = &y_plan.source_index;
        pool.par_samples_and_aux_mut(
            curr_samples,
            curr_aux,
            0,
            height,
            width,
            |dst_y, dst_row, aux_row_opt| {
                if y_dirty[dst_y] {
                    return;
                }
                let src_off = y_src[dst_y] * width;
                let src_row = &prev_samples[src_off..src_off + width];
                if let Some(mut aux_row) = aux_row_opt {
                    for span in spans {
                        dst_row[span.dst_start..span.dst_start + span.len]
                            .copy_from_slice(&src_row[span.src_start..span.src_start + span.len]);
                        aux_row.copy_span_from_scaled(
                            span.dst_start,
                            prev_aux,
                            src_off + span.src_start,
                            span.len,
                            de_scale,
                        );
                    }
                }
            },
        );
        if let (Some(prev_px), Some(curr_px)) = (prev_pixels, curr_pixels) {
            copy_reused_pixels_only(width, height, prev_px, curr_px, y_plan, spans, pool);
        }
        return;
    }

    let total_pixels = width * height;
    if pool.num_threads() > 1 && total_pixels >= 1_000_000 && height >= 256 {
        let band_mult = if height >= 1024 { 4 } else { 2 };
        let num_bands = (pool.num_threads() * band_mult).min(height / 32).max(1);
        let rows_per_band = height.div_ceil(num_bands);
        let band_len = rows_per_band * width;
        let y_dirty = &y_plan.needs_pixels;
        let y_src = &y_plan.source_index;

        if let (Some(prev_px), Some(curr_px)) = (prev_pixels, curr_pixels) {
            pool.par_zip_chunks_mut(
                curr_samples,
                curr_px,
                band_len,
                |band_idx, dst_band, dst_px_band| {
                    let y_start = band_idx * rows_per_band;
                    for (local_y, (dst_row, dst_px_row)) in dst_band
                        .chunks_exact_mut(width)
                        .zip(dst_px_band.chunks_exact_mut(width))
                        .enumerate()
                    {
                        let dst_y = y_start + local_y;
                        if y_dirty[dst_y] {
                            continue;
                        }
                        let src_off = y_src[dst_y] * width;
                        let src_row = &prev_samples[src_off..src_off + width];
                        let src_px_row = &prev_px[src_off..src_off + width];
                        for span in spans {
                            let s0 = span.src_start;
                            let s1 = s0 + span.len;
                            let d0 = span.dst_start;
                            let d1 = d0 + span.len;
                            dst_row[d0..d1].copy_from_slice(&src_row[s0..s1]);
                            dst_px_row[d0..d1].copy_from_slice(&src_px_row[s0..s1]);
                        }
                    }
                },
            );
            return;
        }

        pool.par_chunks_mut(curr_samples, band_len, |band_idx, dst_band| {
            let y_start = band_idx * rows_per_band;
            for (local_y, dst_row) in dst_band.chunks_exact_mut(width).enumerate() {
                let dst_y = y_start + local_y;
                if y_dirty[dst_y] {
                    continue;
                }
                let src_off = y_src[dst_y] * width;
                let src_row = &prev_samples[src_off..src_off + width];
                for span in spans {
                    dst_row[span.dst_start..span.dst_start + span.len]
                        .copy_from_slice(&src_row[span.src_start..span.src_start + span.len]);
                }
            }
        });
        return;
    }

    if let (Some(prev_px), Some(curr_px)) = (prev_pixels, curr_pixels) {
        for dst_y in 0..height {
            if y_plan.needs_pixels[dst_y] {
                continue;
            }
            let src_off = y_plan.source_index[dst_y] * width;
            let dst_off = dst_y * width;
            let src_row = &prev_samples[src_off..src_off + width];
            let dst_row = &mut curr_samples[dst_off..dst_off + width];
            let src_px_row = &prev_px[src_off..src_off + width];
            let dst_px_row = &mut curr_px[dst_off..dst_off + width];
            for span in spans {
                let s0 = span.src_start;
                let s1 = s0 + span.len;
                let d0 = span.dst_start;
                let d1 = d0 + span.len;
                dst_row[d0..d1].copy_from_slice(&src_row[s0..s1]);
                dst_px_row[d0..d1].copy_from_slice(&src_px_row[s0..s1]);
            }
        }
        return;
    }

    for dst_y in 0..height {
        if y_plan.needs_pixels[dst_y] {
            continue;
        }
        let src_off = y_plan.source_index[dst_y] * width;
        let dst_off = dst_y * width;
        let src_row = &prev_samples[src_off..src_off + width];
        let dst_row = &mut curr_samples[dst_off..dst_off + width];
        for span in spans {
            dst_row[span.dst_start..span.dst_start + span.len]
                .copy_from_slice(&src_row[span.src_start..span.src_start + span.len]);
        }
    }
}

fn copy_reused_pixels_only(
    width: usize,
    height: usize,
    prev_px: &[u32],
    curr_px: &mut [u32],
    y_plan: &AxisPlan,
    spans: &[CopySpan],
    pool: &WorkerPool,
) {
    let total_pixels = width * height;
    if pool.num_threads() > 1 && total_pixels >= 1_000_000 && height >= 256 {
        let band_mult = if height >= 1024 { 4 } else { 2 };
        let num_bands = (pool.num_threads() * band_mult).min(height / 32).max(1);
        let rows_per_band = height.div_ceil(num_bands);
        let band_len = rows_per_band * width;
        let y_dirty = &y_plan.needs_pixels;
        let y_src = &y_plan.source_index;
        pool.par_chunks_mut(curr_px, band_len, |band_idx, dst_band| {
            let y_start = band_idx * rows_per_band;
            for (local_y, dst_row) in dst_band.chunks_exact_mut(width).enumerate() {
                let dst_y = y_start + local_y;
                if y_dirty[dst_y] {
                    continue;
                }
                let src_off = y_src[dst_y] * width;
                let src_row = &prev_px[src_off..src_off + width];
                for span in spans {
                    dst_row[span.dst_start..span.dst_start + span.len]
                        .copy_from_slice(&src_row[span.src_start..span.src_start + span.len]);
                }
            }
        });
    } else {
        for dst_y in 0..height {
            if y_plan.needs_pixels[dst_y] {
                continue;
            }
            let src_off = y_plan.source_index[dst_y] * width;
            let dst_off = dst_y * width;
            let src_row = &prev_px[src_off..src_off + width];
            let dst_row = &mut curr_px[dst_off..dst_off + width];
            for span in spans {
                dst_row[span.dst_start..span.dst_start + span.len]
                    .copy_from_slice(&src_row[span.src_start..span.src_start + span.len]);
            }
        }
    }
}

pub(super) fn apply_row_symmetry(
    width: usize,
    samples: &mut [FractalSample],
    aux: &mut SampleAux,
    pixels: Option<&mut [u32]>,
    y_plan: &mut AxisPlan,
) {
    debug_assert!(!aux.is_active(), "row symmetry called with active aux buffers");
    let aux_active = aux.is_active();
    let has_de = aux.has_dist_est();
    let mut pixels = pixels;
    for dst_y in 0..y_plan.len() {
        let src = y_plan.mirror_source[dst_y];
        if src != NONE_SLOT {
            let src_y = src as usize;
            if !y_plan.needs_pixels[src_y] {
                let src_off = src_y * width;
                let dst_off = dst_y * width;
                samples.copy_within(src_off..src_off + width, dst_off);
                if let Some(px) = pixels.as_deref_mut() {
                    px.copy_within(src_off..src_off + width, dst_off);
                }
                if aux_active {
                    aux.z_re.copy_within(src_off..src_off + width, dst_off);
                    aux.z_im.copy_within(src_off..src_off + width, dst_off);
                    aux.c_re.copy_within(src_off..src_off + width, dst_off);
                    aux.c_im.copy_within(src_off..src_off + width, dst_off);
                    if has_de {
                        aux.dist_est.copy_within(src_off..src_off + width, dst_off);
                    }
                }
                y_plan.needs_pixels[dst_y] = false;
            }
        }
    }
}

pub(super) fn apply_column_symmetry(
    width: usize,
    height: usize,
    samples: &mut [FractalSample],
    aux: &mut SampleAux,
    pixels: Option<&mut [u32]>,
    x_plan: &mut AxisPlan,
) {
    debug_assert!(!aux.is_active(), "column symmetry called with active aux buffers");
    let aux_active = aux.is_active();
    let has_de = aux.has_dist_est();
    let mut pixels = pixels;
    for dst_x in 0..x_plan.len() {
        let src = x_plan.mirror_source[dst_x];
        if src != NONE_SLOT {
            let src_x = src as usize;
            if !x_plan.needs_pixels[src_x] {
                for y in 0..height {
                    let row_off = y * width;
                    samples[row_off + dst_x] = samples[row_off + src_x];
                    if let Some(px) = pixels.as_deref_mut() {
                        px[row_off + dst_x] = px[row_off + src_x];
                    }
                    if aux_active {
                        aux.z_re[row_off + dst_x] = aux.z_re[row_off + src_x];
                        aux.z_im[row_off + dst_x] = aux.z_im[row_off + src_x];
                        aux.c_re[row_off + dst_x] = aux.c_re[row_off + src_x];
                        aux.c_im[row_off + dst_x] = aux.c_im[row_off + src_x];
                        if has_de {
                            aux.dist_est[row_off + dst_x] = aux.dist_est[row_off + src_x];
                        }
                    }
                }
                x_plan.needs_pixels[dst_x] = false;
            }
        }
    }
}

#[allow(clippy::too_many_arguments)]
pub(super) fn fill_uncalculated_gaps(
    width: usize,
    height: usize,
    samples: &mut [FractalSample],
    aux: &mut SampleAux,
    pixels: Option<&mut [u32]>,
    x_plan: &mut AxisPlan,
    y_plan: &mut AxisPlan,
    gap_spans: &mut Vec<GapFillSpan>,
) -> bool {
    gap_spans.clear();

    let mut x = 0;
    while x < width {
        if !x_plan.needs_pixels[x] {
            x += 1;
            continue;
        }
        let run_start = x;
        while x < width && x_plan.needs_pixels[x] {
            x += 1;
        }
        let run_end = x;

        let left_clean = if run_start > 0 {
            Some(run_start - 1)
        } else {
            None
        };
        let right_clean = if run_end < width { Some(run_end) } else { None };

        match (left_clean, right_clean) {
            (Some(lx), Some(rx)) => {
                let mid_coord = 0.5 * (x_plan.coords[lx] + x_plan.coords[rx]);
                let split = (run_start..run_end)
                    .find(|&k| x_plan.coords[k] > mid_coord)
                    .unwrap_or(run_end);
                if split > run_start {
                    gap_spans.push(GapFillSpan {
                        src_x: lx,
                        dst_start: run_start,
                        dst_end: split,
                    });
                    let src_coord = x_plan.coords[lx];
                    for k in run_start..split {
                        x_plan.coords[k] = src_coord;
                        x_plan.needs_pixels[k] = false;
                    }
                }
                if split < run_end {
                    gap_spans.push(GapFillSpan {
                        src_x: rx,
                        dst_start: split,
                        dst_end: run_end,
                    });
                    let src_coord = x_plan.coords[rx];
                    for k in split..run_end {
                        x_plan.coords[k] = src_coord;
                        x_plan.needs_pixels[k] = false;
                    }
                }
            }
            (Some(lx), None) => {
                gap_spans.push(GapFillSpan {
                    src_x: lx,
                    dst_start: run_start,
                    dst_end: run_end,
                });
                let src_coord = x_plan.coords[lx];
                for k in run_start..run_end {
                    x_plan.coords[k] = src_coord;
                    x_plan.needs_pixels[k] = false;
                }
            }
            (None, Some(rx)) => {
                gap_spans.push(GapFillSpan {
                    src_x: rx,
                    dst_start: run_start,
                    dst_end: run_end,
                });
                let src_coord = x_plan.coords[rx];
                for k in run_start..run_end {
                    x_plan.coords[k] = src_coord;
                    x_plan.needs_pixels[k] = false;
                }
            }
            (None, None) => return false,
        }
    }

    let mut pixels = pixels;
    if !gap_spans.is_empty() {
        let aux_active = aux.is_active();
        for (y, &needs_y) in y_plan.needs_pixels.iter().enumerate().take(height) {
            if needs_y {
                continue;
            }
            let row_off = y * width;
            let row = &mut samples[row_off..row_off + width];
            let px_row = pixels.as_deref_mut().map(|p| &mut p[row_off..row_off + width]);
            let mut px_row = px_row;
            for span in gap_spans.iter() {
                let sample = row[span.src_x];
                row[span.dst_start..span.dst_end].fill(sample);
                if let Some(pr) = px_row.as_deref_mut() {
                    let color = pr[span.src_x];
                    pr[span.dst_start..span.dst_end].fill(color);
                }
                if aux_active {
                    let a = aux.get(row_off + span.src_x);
                    aux.z_re[row_off + span.dst_start..row_off + span.dst_end].fill(a.z_re);
                    aux.z_im[row_off + span.dst_start..row_off + span.dst_end].fill(a.z_im);
                    aux.c_re[row_off + span.dst_start..row_off + span.dst_end].fill(a.c_re);
                    aux.c_im[row_off + span.dst_start..row_off + span.dst_end].fill(a.c_im);
                    if aux.has_dist_est() {
                        aux.dist_est[row_off + span.dst_start..row_off + span.dst_end]
                            .fill(a.dist_est);
                    }
                }
            }
        }
    }

    let mut y = 0;
    while y < height {
        if !y_plan.needs_pixels[y] {
            y += 1;
            continue;
        }
        let run_start = y;
        while y < height && y_plan.needs_pixels[y] {
            y += 1;
        }
        let run_end = y;

        let up_clean = if run_start > 0 {
            Some(run_start - 1)
        } else {
            None
        };
        let down_clean = if run_end < height {
            Some(run_end)
        } else {
            None
        };

        for dst_y in run_start..run_end {
            let src_y = match (up_clean, down_clean) {
                (Some(uy), Some(dy)) => {
                    let dist_up = y_plan.coords[dst_y] - y_plan.coords[uy];
                    let dist_down = y_plan.coords[dy] - y_plan.coords[dst_y];
                    if dist_up <= dist_down {
                        uy
                    } else {
                        dy
                    }
                }
                (Some(uy), None) => uy,
                (None, Some(dy)) => dy,
                (None, None) => return false,
            };
            let src_off = src_y * width;
            let dst_off = dst_y * width;
            samples.copy_within(src_off..src_off + width, dst_off);
            if let Some(px) = pixels.as_deref_mut() {
                px.copy_within(src_off..src_off + width, dst_off);
            }
            if aux.is_active() {
                aux.copy_within_row(src_off, dst_off, width);
            }
            y_plan.coords[dst_y] = y_plan.coords[src_y];
            y_plan.needs_pixels[dst_y] = false;
        }
    }
    true
}
