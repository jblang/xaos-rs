// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/zoom.cpp
// The original says:
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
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

//! Binary-subdivision interleaved scheduler powered by the persistent [`WorkerPool`].
//!
//! Always runs multithreaded + 4-wide SIMD even when many lines are dirty (eliminating the
//! legacy single-threaded scalar priority-queue cliff) while still checking frame deadlines
//! between passes and between row/column sweeps.

use crate::time::Instant;
use std::sync::atomic::{AtomicUsize, Ordering};

use crate::palette::{FractalSample, SampleAux};

use super::cols::{calculate_columns_batch, ColSpec};
use super::dp::AxisPlan;
use super::rows::{
    calculate_row, compute_row_samples_tile_into, find_symmetric_neighbors, rebuild_clean_indices,
};
use super::{FrameStats, RenderPassCtx};

/// Reusable scratch buffers for [`calculate_interleaved`] eliminating per-pass heap allocations.
#[derive(Default)]
pub(super) struct SchedulerScratch {
    pub sample_slab: Vec<FractalSample>,
    pub pending_rows: Vec<usize>,
    pub pending_cols: Vec<usize>,
    pub row_neighbors: Vec<(usize, Option<usize>, Option<usize>)>,
    pub col_specs: Vec<ColSpec>,
}

fn max_consecutive_true(flags: &[bool]) -> usize {
    let mut best = 0usize;
    let mut curr = 0usize;
    for &f in flags {
        if f {
            curr += 1;
            if curr > best {
                best = curr;
            }
        } else {
            curr = 0;
        }
    }
    best
}

#[allow(clippy::too_many_arguments)]
fn calculate_rows_batch(
    ctx: RenderPassCtx<'_>,
    pending_rows: &[usize],
    samples: &mut [FractalSample],
    x_plan: &AxisPlan,
    y_plan: &mut AxisPlan,
    clean_xs: &[usize],
    clean_ys_len: usize,
    deadline: Option<Instant>,
    scratch: &mut SchedulerScratch,
    stats: &mut FrameStats,
) -> bool {
    let num_threads = ctx.pool.num_threads();
    let use_parallel = num_threads > 1 && (pending_rows.len() >= 12 || ctx.max_iterations >= 1500);

    if !use_parallel {
        for (i, &ry) in pending_rows.iter().enumerate() {
            if ctx.is_cancelled() {
                return true;
            }
            if i > 0 {
                if let Some(dl) = deadline {
                    if clean_xs.len() >= 2 && clean_ys_len >= 2 && Instant::now() >= dl {
                        return true;
                    }
                }
            }
            calculate_row(ctx, ry, samples, x_plan, y_plan, clean_xs, stats);
        }
        return false;
    }

    let width = ctx.width;
    let x_coords = &x_plan.coords;
    let y_coords = &y_plan.coords;
    let chunk_rows = if deadline.is_some() {
        if ctx.max_iterations >= 1500 {
            num_threads.max(8)
        } else {
            (num_threads * 4).max(32)
        }
    } else {
        pending_rows.len()
    };

    let mut clean_y_count = clean_ys_len;
    let mut row_chunk_start = 0;
    while row_chunk_start < pending_rows.len() {
        if ctx.is_cancelled() {
            return true;
        }
        if row_chunk_start > 0 {
            if let Some(dl) = deadline {
                if clean_xs.len() >= 2 && clean_y_count >= 2 && Instant::now() >= dl {
                    return true;
                }
            }
        }
        let row_chunk_end = (row_chunk_start + chunk_rows).min(pending_rows.len());
        let chunk = &pending_rows[row_chunk_start..row_chunk_end];

        let split_tiles = clean_xs.len() >= 256
            && (chunk.len() < num_threads
                || (ctx.max_iterations >= 1500 && chunk.len() < num_threads * 3));
        let tiles_per_row = if split_tiles {
            ((num_threads * 4 + chunk.len() - 1) / chunk.len())
                .clamp(2, (clean_xs.len() / 64).min(4))
        } else {
            1
        };
        let tile_size = clean_xs.len().div_ceil(tiles_per_row);
        scratch.row_neighbors.clear();
        for &ry in chunk {
            let (uy, dy) =
                find_symmetric_neighbors(ry, ctx.height, &y_plan.needs_pixels, ctx.guess_range);
            scratch.row_neighbors.push((ry, uy, dy));
        }

        let slab_len = chunk.len() * tiles_per_row * tile_size;
        if scratch.sample_slab.len() < slab_len {
            scratch.sample_slab.resize(slab_len, FractalSample::default());
        }
        let row_neighbors_ro = &scratch.row_neighbors[..chunk.len()];
        let eval_total = AtomicUsize::new(0);
        let guess_total = AtomicUsize::new(0);
        let samples_ro: &[FractalSample] = samples;

        ctx.pool
            .par_chunks_mut(&mut scratch.sample_slab[..slab_len], tile_size, |task_idx, tile_buf| {
                let row_i = task_idx / tiles_per_row;
                let tile_i = task_idx % tiles_per_row;
                let ci_start = tile_i * tile_size;
                if ci_start >= clean_xs.len() {
                    return;
                }
                let ci_end = (ci_start + tile_size).min(clean_xs.len());
                let (ry, uy, dy) = row_neighbors_ro[row_i];
                let up_row = uy.map(|u| &samples_ro[u * width..(u + 1) * width]);
                let down_row = dy.map(|d| &samples_ro[d * width..(d + 1) * width]);
                let (ev, gu) = compute_row_samples_tile_into(
                    y_coords[ry],
                    x_coords,
                    clean_xs,
                    ci_start,
                    ci_end,
                    up_row,
                    down_row,
                    &mut tile_buf[..ci_end - ci_start],
                    ctx.use_periodicity,
                    ctx.evaluator,
                );
                if ev > 0 {
                    eval_total.fetch_add(ev, Ordering::Relaxed);
                }
                if gu > 0 {
                    guess_total.fetch_add(gu, Ordering::Relaxed);
                }
            });

        stats.pixels_evaluated += eval_total.load(Ordering::Relaxed);
        stats.pixels_solid_guessed += guess_total.load(Ordering::Relaxed);
        for (row_i, &(ry, _, _)) in row_neighbors_ro.iter().enumerate() {
            let dst = &mut samples[ry * width..][..width];
            for tile_i in 0..tiles_per_row {
                let ci_start = tile_i * tile_size;
                if ci_start >= clean_xs.len() {
                    break;
                }
                let ci_end = (ci_start + tile_size).min(clean_xs.len());
                let off = (row_i * tiles_per_row + tile_i) * tile_size;
                let tile_buf = &scratch.sample_slab[off..off + (ci_end - ci_start)];
                for (local_i, &x) in clean_xs[ci_start..ci_end].iter().enumerate() {
                    dst[x] = tile_buf[local_i];
                }
            }
        }
        for &ry in chunk {
            if y_plan.needs_pixels[ry] {
                clean_y_count += 1;
            }
            y_plan.needs_calc[ry] = false;
            y_plan.needs_pixels[ry] = false;
        }

        row_chunk_start = row_chunk_end;
    }

    false
}

#[allow(clippy::too_many_arguments)]
fn calculate_interleaved_aux(
    ctx: RenderPassCtx<'_>,
    samples: &mut [FractalSample],
    aux: &mut SampleAux,
    x_plan: &mut AxisPlan,
    y_plan: &mut AxisPlan,
    clean_xs: &mut Vec<usize>,
    clean_ys: &mut Vec<usize>,
    pending_cols: &mut Vec<usize>,
    deadline: Option<Instant>,
    stats: &mut FrameStats,
) -> bool {
    let width = ctx.width;
    let height = ctx.height;
    rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
    rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);

    let chunk_rows = if deadline.is_some() {
        (ctx.pool.num_threads() * 4).max(32)
    } else {
        height.max(1)
    };

    // Pass 1: Dirty rows across clean columns (row-major, zero-mutex).
    if clean_xs.is_empty() {
        // Large horizontal/diagonal pan invalidated all columns: mark rows clean so Pass 2
        // evaluates every pixel in row-major order instead of skipping the entire frame.
        for ry in 0..height {
            y_plan.needs_calc[ry] = false;
            y_plan.needs_pixels[ry] = false;
        }
        rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);
    } else {
        let mut clean_y_count = clean_ys.len();
        let mut cur_y = 0usize;
        while cur_y < height {
            if ctx.is_cancelled() {
                rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);
                return true;
            }
            if cur_y > 0 {
                if let Some(dl) = deadline {
                    if clean_xs.len() >= 2 && clean_y_count >= 2 && Instant::now() >= dl {
                        rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);
                        return true;
                    }
                }
            }
            let end_y = (cur_y + chunk_rows).min(height);
            if !y_plan.needs_calc[cur_y..end_y].iter().any(|&dirty| dirty) {
                cur_y = end_y;
                continue;
            }
            let y_calc = &y_plan.needs_calc;
            let x_coords = &x_plan.coords;
            let y_coords = &y_plan.coords;
            let cxs = &clean_xs[..];
            let total = AtomicUsize::new(0);
            ctx.pool.par_samples_and_aux_mut(
                samples,
                aux,
                cur_y,
                end_y - cur_y,
                width,
                |local_y, row, aux_row_opt| {
                    let ry = cur_y + local_y;
                    if !y_calc[ry] {
                        return;
                    }
                    let dy = y_coords[ry];
                    if let Some(mut aux_row) = aux_row_opt {
                        if ctx.need_dist_est {
                            for &x in cxs {
                                let (s, a) = ctx.evaluator.evaluate_sample_with_de(
                                    x_coords[x],
                                    dy,
                                    ctx.use_periodicity,
                                    ctx.pixel_step,
                                );
                                row[x] = s;
                                aux_row.set(x, a);
                            }
                        } else {
                            let mut i = 0usize;
                            while i + 4 <= cxs.len() {
                                let x0 = cxs[i];
                                let x1 = cxs[i + 1];
                                let x2 = cxs[i + 2];
                                let x3 = cxs[i + 3];
                                let out4 = ctx.evaluator.evaluate_4_samples_with_aux(
                                    [x_coords[x0], x_coords[x1], x_coords[x2], x_coords[x3]],
                                    [dy, dy, dy, dy],
                                    ctx.use_periodicity,
                                );
                                row[x0] = out4[0].0;
                                aux_row.set(x0, out4[0].1);
                                row[x1] = out4[1].0;
                                aux_row.set(x1, out4[1].1);
                                row[x2] = out4[2].0;
                                aux_row.set(x2, out4[2].1);
                                row[x3] = out4[3].0;
                                aux_row.set(x3, out4[3].1);
                                i += 4;
                            }
                            while i < cxs.len() {
                                let x = cxs[i];
                                let (s, a) = ctx.evaluator.evaluate_sample_with_aux(
                                    x_coords[x],
                                    dy,
                                    ctx.use_periodicity,
                                );
                                row[x] = s;
                                aux_row.set(x, a);
                                i += 1;
                            }
                        }
                        total.fetch_add(cxs.len(), Ordering::Relaxed);
                    }
                },
            );
            stats.pixels_evaluated += total.load(Ordering::Relaxed);
            for ry in cur_y..end_y {
                if y_plan.needs_calc[ry] {
                    if y_plan.needs_pixels[ry] {
                        clean_y_count += 1;
                    }
                    y_plan.needs_calc[ry] = false;
                    y_plan.needs_pixels[ry] = false;
                }
            }
            cur_y = end_y;
        }
        rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);
    }

    // Pass 2: Dirty columns across all clean rows (row-major sweep for cache locality).
    pending_cols.clear();
    pending_cols.extend((0..width).filter(|&x| x_plan.needs_calc[x]));
    if !pending_cols.is_empty() && !clean_ys.is_empty() {
        let col_chunk_len = if deadline.is_some() {
            (ctx.pool.num_threads() * 16).max(32)
        } else {
            pending_cols.len()
        };
        let mut clean_x_count = clean_xs.len();
        let mut col_start = 0usize;
        while col_start < pending_cols.len() {
            if ctx.is_cancelled() {
                rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
                return true;
            }
            if col_start > 0 {
                if let Some(dl) = deadline {
                    if clean_x_count >= 2 && clean_ys.len() >= 2 && Instant::now() >= dl {
                        rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
                        return true;
                    }
                }
            }
            let col_end = (col_start + col_chunk_len).min(pending_cols.len());
            let pcols = &pending_cols[col_start..col_end];
            let mut cur_y = 0usize;
            while cur_y < height {
                if ctx.is_cancelled() {
                    rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
                    return true;
                }
                let end_y = (cur_y + chunk_rows).min(height);
                let y_dirty = &y_plan.needs_pixels;
                let x_coords = &x_plan.coords;
                let y_coords = &y_plan.coords;
                let total = AtomicUsize::new(0);
                ctx.pool.par_samples_and_aux_mut(
                    samples,
                    aux,
                    cur_y,
                    end_y - cur_y,
                    width,
                    |local_y, row, aux_row_opt| {
                        let ry = cur_y + local_y;
                        if y_dirty[ry] {
                            return;
                        }
                        let dy = y_coords[ry];
                        if let Some(mut aux_row) = aux_row_opt {
                            if ctx.need_dist_est {
                                for &x in pcols {
                                    let (s, a) = ctx.evaluator.evaluate_sample_with_de(
                                        x_coords[x],
                                        dy,
                                        ctx.use_periodicity,
                                        ctx.pixel_step,
                                    );
                                    row[x] = s;
                                    aux_row.set(x, a);
                                }
                            } else {
                                let mut i = 0usize;
                                while i + 4 <= pcols.len() {
                                    let x0 = pcols[i];
                                    let x1 = pcols[i + 1];
                                    let x2 = pcols[i + 2];
                                    let x3 = pcols[i + 3];
                                    let out4 = ctx.evaluator.evaluate_4_samples_with_aux(
                                        [x_coords[x0], x_coords[x1], x_coords[x2], x_coords[x3]],
                                        [dy, dy, dy, dy],
                                        ctx.use_periodicity,
                                    );
                                    row[x0] = out4[0].0;
                                    aux_row.set(x0, out4[0].1);
                                    row[x1] = out4[1].0;
                                    aux_row.set(x1, out4[1].1);
                                    row[x2] = out4[2].0;
                                    aux_row.set(x2, out4[2].1);
                                    row[x3] = out4[3].0;
                                    aux_row.set(x3, out4[3].1);
                                    i += 4;
                                }
                                while i < pcols.len() {
                                    let x = pcols[i];
                                    let (s, a) = ctx.evaluator.evaluate_sample_with_aux(
                                        x_coords[x],
                                        dy,
                                        ctx.use_periodicity,
                                    );
                                    row[x] = s;
                                    aux_row.set(x, a);
                                    i += 1;
                                }
                            }
                            total.fetch_add(pcols.len(), Ordering::Relaxed);
                        }
                    },
                );
                stats.pixels_evaluated += total.load(Ordering::Relaxed);
                cur_y = end_y;
            }
            for &x in pcols {
                if x_plan.needs_pixels[x] {
                    clean_x_count += 1;
                }
                x_plan.needs_calc[x] = false;
                x_plan.needs_pixels[x] = false;
            }
            col_start = col_end;
        }
        rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
    }

    false
}

/// Evaluates all newly needed rows and columns in binary-subdivision stride order
/// (`stride = 1` when `guess_range == 0` for exact zero-guessing frames).
///
/// Returns `true` if `deadline` expired before finishing all rows and columns.
#[allow(clippy::too_many_arguments)]
pub(super) fn calculate_interleaved(
    ctx: RenderPassCtx<'_>,
    samples: &mut [FractalSample],
    aux: &mut SampleAux,
    x_plan: &mut AxisPlan,
    y_plan: &mut AxisPlan,
    clean_xs: &mut Vec<usize>,
    clean_ys: &mut Vec<usize>,
    zoom_out_border_first: bool,
    deadline: Option<Instant>,
    scratch: &mut SchedulerScratch,
    stats: &mut FrameStats,
) -> bool {
    if aux.is_active() {
        return calculate_interleaved_aux(
            ctx,
            samples,
            aux,
            x_plan,
            y_plan,
            clean_xs,
            clean_ys,
            &mut scratch.pending_cols,
            deadline,
            stats,
        );
    }
    let width = ctx.width;
    let height = ctx.height;
    rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
    rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);

    if ctx.is_cancelled() {
        return true;
    }
    if let Some(dl) = deadline {
        if clean_xs.len() >= 2 && clean_ys.len() >= 2 && Instant::now() >= dl {
            return true;
        }
    }

    // Zoom-out border-first pass: seed outermost dirty rows/cols so newly exposed edge bands
    // have clean neighbors on both sides for solid guessing.
    if zoom_out_border_first && ctx.guess_range > 0 {
        let mut y_changed = false;
        for &edge_y in &[0usize, height.saturating_sub(1)] {
            if y_plan.needs_calc[edge_y] {
                calculate_row(ctx, edge_y, samples, x_plan, y_plan, clean_xs, stats);
                y_changed = true;
            }
        }
        if y_changed {
            rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);
        }
        let mut edge_cols = [0usize; 2];
        let mut edge_col_count = 0usize;
        let last_x = width.saturating_sub(1);
        if x_plan.needs_calc[0] {
            edge_cols[edge_col_count] = 0;
            edge_col_count += 1;
        }
        if last_x > 0 && x_plan.needs_calc[last_x] {
            edge_cols[edge_col_count] = last_x;
            edge_col_count += 1;
        }
        if edge_col_count > 0 {
            let _ = calculate_columns_batch(
                ctx,
                &edge_cols[..edge_col_count],
                samples,
                x_plan,
                y_plan,
                clean_ys,
                clean_xs.len(),
                None,
                &mut scratch.sample_slab,
                &mut scratch.col_specs,
                stats,
            );
            rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
        }
    }

    let max_dirty_run =
        max_consecutive_true(&y_plan.needs_pixels).max(max_consecutive_true(&x_plan.needs_pixels));
    let mut stride = if ctx.guess_range == 0 || max_dirty_run <= 1 {
        1
    } else {
        (ctx.guess_range * 2).min(max_dirty_run + 1).clamp(1, 16)
    };
    if deadline.is_some() && stride == 1 {
        let dirty_rows = y_plan.needs_calc.iter().filter(|&&d| d).count();
        let dirty_cols = x_plan.needs_calc.iter().filter(|&&d| d).count();
        if dirty_rows >= 24 || dirty_cols >= 24 {
            stride = 4;
        }
    }
    let mut visited = [false; 16];
    let mut order = [0usize; 16];
    order[0] = 0;
    visited[0] = true;
    let mut count = 1usize;

    while count < stride {
        for i in 0..stride {
            if !visited[i] {
                let mut end = i;
                while end < stride && !visited[end] {
                    end += 1;
                }
                let mid = (end + i) / 2;
                visited[mid] = true;
                order[count] = mid;
                count += 1;
            }
        }
    }

    for (pass_idx, &offset) in order[..stride].iter().enumerate() {
        if ctx.is_cancelled() {
            return true;
        }
        if pass_idx > 0 {
            if let Some(dl) = deadline {
                if clean_xs.len() >= 2 && clean_ys.len() >= 2 && Instant::now() >= dl {
                    return true;
                }
            }
        }

        scratch.pending_rows.clear();
        let mut y = offset;
        while y < height {
            if y_plan.needs_calc[y] {
                scratch.pending_rows.push(y);
            }
            y += stride;
        }
        if !scratch.pending_rows.is_empty() {
            let timed_out = {
                let pending_rows = core::mem::take(&mut scratch.pending_rows);
                let res = calculate_rows_batch(
                    ctx,
                    &pending_rows,
                    samples,
                    x_plan,
                    y_plan,
                    clean_xs,
                    clean_ys.len(),
                    deadline,
                    scratch,
                    stats,
                );
                scratch.pending_rows = pending_rows;
                res
            };
            rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);
            if timed_out {
                return true;
            }
        }

        if let Some(dl) = deadline {
            if clean_xs.len() >= 2 && clean_ys.len() >= 2 && Instant::now() >= dl {
                return true;
            }
        }

        scratch.pending_cols.clear();
        let mut x = offset;
        while x < width {
            if x_plan.needs_calc[x] {
                scratch.pending_cols.push(x);
            }
            x += stride;
        }
        if !scratch.pending_cols.is_empty() {
            let timed_out = calculate_columns_batch(
                ctx,
                &scratch.pending_cols,
                samples,
                x_plan,
                y_plan,
                clean_ys,
                clean_xs.len(),
                deadline,
                &mut scratch.sample_slab,
                &mut scratch.col_specs,
                stats,
            );
            rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
            if timed_out {
                return true;
            }
        }
    }
    false
}
