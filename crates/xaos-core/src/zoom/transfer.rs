// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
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
//
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/zoom.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/zoomd.h
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Coalesced horizontal block copying, row/column symmetry mirroring, and gap filling
//! for interrupted frames.

use std::ops::Range;

use crate::palette::{AuxRowMut, FractalSample, SampleAux};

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

/// The elements of some rows, in samples and auxiliary data. Panics unless all of them exist, which
/// the unsafe code of the thread pool relies on.
pub(super) fn elements_of_rows(
    samples: &[FractalSample],
    aux: &SampleAux,
    first_row: usize,
    rows: usize,
    width: usize,
) -> Range<usize> {
    let end = first_row
        .checked_add(rows)
        .and_then(|end_row| end_row.checked_mul(width))
        .expect("rows overflow");
    assert!(end <= samples.len(), "rows out of bounds of the samples");
    if aux.is_active() {
        let planes = [&aux.z_re, &aux.z_im, &aux.c_re, &aux.c_im];
        assert!(
            planes.iter().all(|plane| end <= plane.len())
                && (!aux.has_dist_est() || end <= aux.dist_est.len()),
            "rows out of bounds of the auxiliary data"
        );
    }
    first_row * width..end
}

/// Calls `f` for one row after the other, with active auxiliary data.
pub(super) fn visit_aux_rows(
    samples: &mut [FractalSample],
    aux: &mut SampleAux,
    elements: Range<usize>,
    width: usize,
    f: impl Fn(usize, &mut [FractalSample], Option<AuxRowMut<'_>>),
) {
    for (i, start) in elements.step_by(width).enumerate() {
        let row = start..start + width;
        f(i, &mut samples[row.clone()], Some(aux.row_mut(row)));
    }
}

/// Copies what the last frame has of the rows from `first_row` on, which `rows` starts with.
fn copy_rows<T: Copy>(
    width: usize,
    prev: &[T],
    rows: &mut [T],
    first_row: usize,
    y_plan: &AxisPlan,
    spans: &[CopySpan],
) {
    for (y, row) in (first_row..).zip(rows.chunks_exact_mut(width)) {
        if y_plan.needs_pixels[y] {
            continue;
        }
        let prev_row = &prev[y_plan.source_index[y] * width..][..width];
        for span in spans {
            row[span.dst_start..span.dst_start + span.len]
                .copy_from_slice(&prev_row[span.src_start..span.src_start + span.len]);
        }
    }
}

/// Copies what the last frame has of samples or pixels.
pub(super) fn copy_reused<T: Copy + Send + Sync>(
    width: usize,
    prev: &[T],
    curr: &mut [T],
    y_plan: &AxisPlan,
    spans: &[CopySpan],
    pool: &WorkerPool,
) {
    let height = y_plan.len();
    if pool.num_threads() > 1 && width * height >= 400_000 && height >= 256 {
        let bands_per_thread = if height >= 1024 { 4 } else { 2 };
        let bands = (pool.num_threads() * bands_per_thread).min(height / 32);
        let rows = height.div_ceil(bands);
        pool.par_chunks_mut(curr, rows * width, |i, band| {
            copy_rows(width, prev, band, i * rows, y_plan, spans);
        });
    } else {
        copy_rows(width, prev, curr, 0, y_plan, spans);
    }
}

/// Like [`copy_reused`], for samples with auxiliary data. Distances grow by `de_scale`, because
/// they are measured in pixels.
#[allow(clippy::too_many_arguments)]
pub(super) fn copy_reused_with_aux(
    width: usize,
    prev_samples: &[FractalSample],
    curr_samples: &mut [FractalSample],
    prev_aux: &SampleAux,
    curr_aux: &mut SampleAux,
    de_scale: f32,
    y_plan: &AxisPlan,
    spans: &[CopySpan],
    pool: &WorkerPool,
) {
    pool.par_samples_and_aux_mut(
        curr_samples,
        curr_aux,
        0,
        y_plan.len(),
        width,
        |y, row, aux_row| {
            if y_plan.needs_pixels[y] {
                return;
            }
            copy_rows(width, prev_samples, row, y, y_plan, spans);
            let mut aux_row = aux_row.expect("only called with active auxiliary data");
            for span in spans {
                aux_row.copy_span_from_scaled(
                    span.dst_start,
                    prev_aux,
                    y_plan.source_index[y] * width + span.src_start,
                    span.len,
                    de_scale,
                );
            }
        },
    );
}

pub(super) fn apply_row_symmetry(
    width: usize,
    samples: &mut [FractalSample],
    pixels: Option<&mut [u32]>,
    y_plan: &mut AxisPlan,
) {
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
                y_plan.needs_pixels[dst_y] = false;
            }
        }
    }
}

pub(super) fn apply_column_symmetry(
    width: usize,
    height: usize,
    samples: &mut [FractalSample],
    pixels: Option<&mut [u32]>,
    x_plan: &mut AxisPlan,
) {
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
                }
                x_plan.needs_pixels[dst_x] = false;
            }
        }
    }
}

/// Fills the gaps between calculated columns, in all rows that have samples.
fn fill_spans<T: Copy + Send>(
    width: usize,
    data: &mut [T],
    y_plan: &AxisPlan,
    spans: &[GapFillSpan],
    pool: &WorkerPool,
) {
    let fill_rows = |first_row: usize, rows: &mut [T]| {
        for (y, row) in (first_row..).zip(rows.chunks_exact_mut(width)) {
            if y_plan.needs_pixels[y] {
                continue;
            }
            for span in spans {
                let source = row[span.src_x];
                row[span.dst_start..span.dst_end].fill(source);
            }
        }
    };
    if pool.num_threads() > 1 && data.len() >= 400_000 {
        let rows = y_plan.len().div_ceil(pool.num_threads() * 4);
        pool.par_chunks_mut(data, rows * width, |i, band| fill_rows(i * rows, band));
    } else {
        fill_rows(0, data);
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
    pool: &WorkerPool,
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

        let left = run_start.checked_sub(1);
        let right = (run_end < width).then_some(run_end);
        let split = match (left, right) {
            (Some(left), Some(right)) => {
                let middle = 0.5 * (x_plan.coords[left] + x_plan.coords[right]);
                (run_start..run_end)
                    .find(|&k| x_plan.coords[k] > middle)
                    .unwrap_or(run_end)
            }
            (Some(_), None) => run_end,
            (None, Some(_)) => run_start,
            (None, None) => return false,
        };
        for (src, dst) in [(left, run_start..split), (right, split..run_end)] {
            let Some(src_x) = src.filter(|_| !dst.is_empty()) else {
                continue;
            };
            let coord = x_plan.coords[src_x];
            x_plan.coords[dst.clone()].fill(coord);
            x_plan.needs_pixels[dst.clone()].fill(false);
            gap_spans.push(GapFillSpan {
                src_x,
                dst_start: dst.start,
                dst_end: dst.end,
            });
        }
    }

    let mut pixels = pixels;
    if !gap_spans.is_empty() {
        fill_spans(width, samples, y_plan, gap_spans, pool);
        if let Some(pixels) = pixels.as_deref_mut() {
            fill_spans(width, pixels, y_plan, gap_spans, pool);
        }
        if aux.is_active() {
            for y in (0..height).filter(|&y| !y_plan.needs_pixels[y]) {
                let row = y * width;
                for span in gap_spans.iter() {
                    let source = aux.get(row + span.src_x);
                    aux.fill(row + span.dst_start..row + span.dst_end, source);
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
