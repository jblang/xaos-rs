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

use super::cols::{calculate_columns_batch, cols_per_check, ColSpec};
use super::dp::AxisPlan;
use super::rows::{
    calculate_aux_rows, calculate_row, compute_row_samples_tile_into, find_symmetric_neighbors,
    rebuild_clean_indices,
};
use super::{FrameStats, RenderPassCtx};

/// Reusable scratch buffers for [`calculate_interleaved`] eliminating per-pass heap allocations.
#[derive(Default)]
pub(super) struct SchedulerScratch {
    pub sample_slab: Vec<FractalSample>,
    pub pending_rows: Vec<usize>,
    pub pending_cols: Vec<usize>,
    pub wanted_rows: Vec<bool>,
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

/// Whether a pass should stop for `deadline`. It needs two calculated lines in each direction
/// first, because filling the gaps interpolates between them.
pub(super) fn is_late(deadline: Option<Instant>, columns: usize, rows: usize) -> bool {
    columns >= 2 && rows >= 2 && deadline.is_some_and(|deadline| Instant::now() >= deadline)
}

/// How many rows a pass with a deadline calculates before it looks at the clock.
fn rows_per_check(ctx: RenderPassCtx<'_>) -> usize {
    if ctx.max_iterations >= 1500 {
        ctx.pool.num_threads().max(8)
    } else {
        (ctx.pool.num_threads() * 4).max(32)
    }
}

/// Collects every `stride`th line from `offset` that is still to be calculated, for groups of at
/// most `most` lines. Each group is spread over the whole picture, so that no part of it gets
/// sharp first. Returns the size of the groups.
fn collect_pending(
    needs_calc: &[bool],
    offset: usize,
    stride: usize,
    most: usize,
    out: &mut Vec<usize>,
) -> usize {
    let lines = || {
        (offset..needs_calc.len())
            .step_by(stride)
            .filter(|&line| needs_calc[line])
    };
    let count = lines().count();
    let groups = count.div_ceil(most.max(1)).max(1);
    out.clear();
    for first in 0..groups {
        out.extend(lines().skip(first).step_by(groups));
    }
    count.div_ceil(groups).max(1)
}

/// Whether a larger share of the rows than of the columns is still to be calculated.
fn rows_are_behind(rows: &[bool], columns: &[bool]) -> bool {
    let left = |lines: &[bool]| lines.iter().filter(|&&line| line).count();
    left(rows) * columns.len() >= left(columns) * rows.len()
}

/// Fewest rows worth sharing between threads.
const MIN_PARALLEL_ROWS: usize = 4;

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
    let use_parallel =
        num_threads > 1 && (pending_rows.len() >= MIN_PARALLEL_ROWS || ctx.max_iterations >= 1500);

    if !use_parallel {
        for (i, &ry) in pending_rows.iter().enumerate() {
            if ctx.is_cancelled() {
                return true;
            }
            if i > 0 && is_late(deadline, clean_xs.len(), clean_ys_len) {
                return true;
            }
            calculate_row(ctx, ry, samples, x_plan, y_plan, clean_xs, stats);
        }
        return false;
    }

    let width = ctx.width;
    let x_coords = &x_plan.coords;
    let y_coords = &y_plan.coords;
    let chunk_rows = if deadline.is_some() {
        rows_per_check(ctx)
    } else {
        pending_rows.len()
    };

    let mut clean_y_count = clean_ys_len;
    let mut row_chunk_start = 0;
    while row_chunk_start < pending_rows.len() {
        if ctx.is_cancelled() {
            return true;
        }
        if row_chunk_start > 0 && is_late(deadline, clean_xs.len(), clean_y_count) {
            return true;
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

/// Calculates `rows` in the clean columns, with auxiliary data.
#[allow(clippy::too_many_arguments)]
fn calculate_aux_row_group(
    ctx: RenderPassCtx<'_>,
    rows: &[usize],
    samples: &mut [FractalSample],
    aux: &mut SampleAux,
    x_plan: &AxisPlan,
    y_plan: &mut AxisPlan,
    clean_xs: &[usize],
    wanted: &mut Vec<bool>,
    stats: &mut FrameStats,
) {
    wanted.clear();
    wanted.resize(ctx.height, false);
    for &row in rows {
        wanted[row] = true;
    }
    if !clean_xs.is_empty() {
        stats.pixels_evaluated += calculate_aux_rows(
            ctx,
            0..ctx.height,
            |row| wanted[row],
            clean_xs,
            &x_plan.coords,
            &y_plan.coords,
            samples,
            aux,
        );
    }
    for &row in rows {
        y_plan.needs_calc[row] = false;
        y_plan.needs_pixels[row] = false;
    }
}

/// Calculates `columns` in the clean rows, with auxiliary data.
fn calculate_aux_column_group(
    ctx: RenderPassCtx<'_>,
    columns: &[usize],
    samples: &mut [FractalSample],
    aux: &mut SampleAux,
    x_plan: &mut AxisPlan,
    y_plan: &AxisPlan,
    stats: &mut FrameStats,
) {
    // Row by row, which suits the cache.
    stats.pixels_evaluated += calculate_aux_rows(
        ctx,
        0..ctx.height,
        |row| !y_plan.needs_pixels[row],
        columns,
        &x_plan.coords,
        &y_plan.coords,
        samples,
        aux,
    );
    for &column in columns {
        x_plan.needs_calc[column] = false;
        x_plan.needs_pixels[column] = false;
    }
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
    let width = ctx.width;
    let height = ctx.height;
    rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
    rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);

    if ctx.is_cancelled() {
        return true;
    }
    if is_late(deadline, clean_xs.len(), clean_ys.len()) {
        return true;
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

    let mut calculated = false;
    for &offset in &order[..stride] {
        let most_rows = deadline.map_or(height, |_| rows_per_check(ctx));
        let most_cols = deadline.map_or(width, |_| cols_per_check(ctx));
        let mut pending_rows = core::mem::take(&mut scratch.pending_rows);
        let mut pending_cols = core::mem::take(&mut scratch.pending_cols);
        let row_group = collect_pending(
            &y_plan.needs_calc,
            offset,
            stride,
            most_rows,
            &mut pending_rows,
        );
        let col_group = collect_pending(
            &x_plan.needs_calc,
            offset,
            stride,
            most_cols,
            &mut pending_cols,
        );
        let mut row_groups = pending_rows.chunks(row_group).peekable();
        let mut col_groups = pending_cols.chunks(col_group).peekable();

        // Take turns, so that rows and columns get equally dense by the deadline. Otherwise the
        // copies that fill the gaps would stretch the unfinished picture in one direction.
        let mut stopped = false;
        while !stopped && (row_groups.peek().is_some() || col_groups.peek().is_some()) {
            if ctx.is_cancelled()
                || (calculated && is_late(deadline, clean_xs.len(), clean_ys.len()))
            {
                stopped = true;
                break;
            }
            calculated = true;
            let rows_next = col_groups.peek().is_none()
                || (row_groups.peek().is_some()
                    && (deadline.is_none()
                        || rows_are_behind(&y_plan.needs_calc, &x_plan.needs_calc)));
            if rows_next {
                let rows = row_groups.next().expect("a group of rows is left");
                if aux.is_active() {
                    let wanted = &mut scratch.wanted_rows;
                    calculate_aux_row_group(
                        ctx, rows, samples, aux, x_plan, y_plan, clean_xs, wanted, stats,
                    );
                } else {
                    stopped = calculate_rows_batch(
                        ctx,
                        rows,
                        samples,
                        x_plan,
                        y_plan,
                        clean_xs,
                        clean_ys.len(),
                        deadline,
                        scratch,
                        stats,
                    );
                }
                rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);
            } else {
                let columns = col_groups.next().expect("a group of columns is left");
                if aux.is_active() {
                    calculate_aux_column_group(ctx, columns, samples, aux, x_plan, y_plan, stats);
                } else {
                    stopped = calculate_columns_batch(
                        ctx,
                        columns,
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
                }
                rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
            }
        }
        scratch.pending_rows = pending_rows;
        scratch.pending_cols = pending_cols;
        if stopped {
            return true;
        }
    }
    false
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn groups_of_lines_cover_the_whole_picture() {
        let mut needs_calc = vec![true; 100];
        needs_calc[40] = false;
        let mut lines = Vec::new();
        let size = collect_pending(&needs_calc, 0, 1, 10, &mut lines);
        assert!(size <= 10);
        for group in lines.chunks(size) {
            assert!(group[0] < 10 && group[group.len() - 1] >= 80, "{group:?}");
        }
        lines.sort_unstable();
        assert!(lines.iter().copied().eq((0..100).filter(|&line| line != 40)));

        collect_pending(&needs_calc, 1, 4, 10, &mut lines);
        assert!(lines.iter().all(|line| line % 4 == 1));
        assert_eq!(lines.len(), 25);
    }

    #[test]
    fn the_direction_with_the_larger_share_left_is_next() {
        let lines = |left: usize, all: usize| (0..all).map(|i| i < left).collect::<Vec<_>>();
        assert!(rows_are_behind(&lines(30, 60), &lines(40, 100)));
        assert!(!rows_are_behind(&lines(20, 60), &lines(40, 100)));
        assert!(rows_are_behind(&lines(1, 60), &lines(0, 100)));
    }
}
