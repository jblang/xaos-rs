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
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Binary-subdivision interleaved scheduler powered by the persistent [`WorkerPool`].
//!
//! Frames with a deadline calculate the most important lines first, as XaoS does, but in groups that
//! run multithreaded + 4-wide SIMD, and check the deadline between groups.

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

/// Rows or columns that are calculated together.
pub(super) struct LineGroup {
    are_rows: bool,
    /// Where the group ends in the queue. It starts where the one before it ends.
    end: usize,
}

/// How the view moved along an axis since the last frame.
#[derive(Clone, Copy)]
pub(super) struct AxisMotion {
    /// The center of the old view, seen from that of the new one.
    pub old_center: f64,
    /// The size of the old view divided by that of the new one, so more than 1 zooming in.
    pub zoom: f64,
}

impl AxisMotion {
    /// How far the line that is now at `coord` moved. This doesn't use the coordinates of the old
    /// lines, because some of them are copies after an unfinished frame.
    fn distance(self, coord: f64) -> f64 {
        (self.old_center + coord * (self.zoom - 1.0)).abs()
    }
}

/// Reusable scratch buffers for [`calculate_interleaved`] eliminating per-pass heap allocations.
#[derive(Default)]
pub(super) struct SchedulerScratch {
    pub sample_slab: Vec<FractalSample>,
    /// The lines of all `groups`, one group after the other.
    pub queue: Vec<usize>,
    pub groups: Vec<LineGroup>,
    pub row_prices: Vec<(f64, usize)>,
    pub col_prices: Vec<(f64, usize)>,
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
pub(super) fn is_late(
    ctx: RenderPassCtx<'_>,
    deadline: Option<Instant>,
    columns: usize,
    rows: usize,
) -> bool {
    let time_up = || ctx.time_up.is_some_and(|flag| flag.load(Ordering::Relaxed));
    columns >= 2
        && rows >= 2
        && deadline.is_some_and(|deadline| time_up() || Instant::now() >= deadline)
}

/// The iteration limit above which a few lines can take longer than a frame has.
const SLOW_LIMIT: u32 = 6000;

/// Reduces the number of lines that are calculated before the next look at the clock if a single
/// one can take long.
pub(super) fn fewer_if_slow(ctx: RenderPassCtx<'_>, lines: usize) -> usize {
    (lines * SLOW_LIMIT as usize / ctx.max_iterations.max(SLOW_LIMIT) as usize).max(2)
}

/// How many rows a pass with a deadline calculates before it looks at the clock.
fn rows_per_check(ctx: RenderPassCtx<'_>) -> usize {
    if ctx.max_iterations >= 1500 {
        fewer_if_slow(ctx, ctx.pool.num_threads().max(8))
    } else {
        (ctx.pool.num_threads() * 4).max(32)
    }
}

/// Lists the lines that are still to be calculated, the most important first, as `addprices` and
/// `newpositions` do in XaoS. Unlike there, both directions always measure the zoom alike, so that
/// their prices can be compared.
///
/// Each line gets a price: the size of the gap that it closes if each gap is bisected again and
/// again. Zooming in, lines near the cursor are worth more. They hardly move, so a gap that is
/// left there stays and grows, while others leave the picture. Zooming out, lines far from it are
/// worth more, because that is where new parts appear. The prices are on a logarithmic scale.
fn price_lines(
    needs_calc: &[bool],
    coords: &[f64],
    motion: AxisMotion,
    out: &mut Vec<(f64, usize)>,
) {
    fn bisect(mut start: usize, end: usize, price: &mut impl FnMut(usize, usize)) {
        while start < end {
            let middle = start + (end - start) / 2;
            price(middle, end);
            bisect(start, middle, price);
            start = middle + 1;
        }
    }

    out.clear();
    let len = needs_calc.len();
    let step = ((coords[len - 1] - coords[0]) / (len.max(2) - 1) as f64).abs();
    let weight = |line: usize| {
        let moved = motion.distance(coords[line]) / step;
        if (motion.zoom - 1.0).abs() < 1e-9 {
            1.0
        } else if motion.zoom > 1.0 {
            1.0 / (1.0 + moved)
        } else {
            moved
        }
    };
    let mut start = 0;
    while start < len {
        if !needs_calc[start] {
            start += 1;
            continue;
        }
        let run = needs_calc[start..]
            .iter()
            .take_while(|&&needed| needed)
            .count();
        let next_start = start + run;
        let mut end = next_start;
        if start == 0 && run < len {
            // The same at the other edge.
            out.push((f64::INFINITY, 0));
            start = 1;
        }
        if end == len {
            // Nothing closes the gap at the edge, so its last line comes first.
            end -= 1;
            out.push((f64::INFINITY, end));
        }
        bisect(start, end, &mut |line, next| {
            let gap = (coords[next] - coords[line]).abs() / step;
            // Rounding errors must not decide between gaps that are worth the same.
            out.push((((gap * weight(line)).log2() * 64.0).round(), line));
        });
        start = next_start;
    }
    out.sort_unstable_by(|a, b| {
        // Spread lines of the same price over the picture.
        b.0.total_cmp(&a.0)
            .then(a.1.reverse_bits().cmp(&b.1.reverse_bits()))
    });
}

/// Fills the queue from both price lists. The next group comes from the direction whose first line
/// is worth more, so that rows and columns get equally dense by the deadline. Otherwise the copies
/// that fill the gaps would stretch the unfinished picture in one direction.
///
/// The first group, and any after a tie, comes from the direction with the larger share left. A
/// frame may only have time for one group, and one direction could always be worth more.
fn queue_by_price(
    (width, height): (usize, usize),
    rows_at_once: usize,
    cols_at_once: usize,
    scratch: &mut SchedulerScratch,
) {
    let (mut rows, mut cols) = (&scratch.row_prices[..], &scratch.col_prices[..]);
    while !rows.is_empty() || !cols.is_empty() {
        let are_rows = match (rows.first(), cols.first()) {
            (Some(row), Some(col)) if scratch.groups.is_empty() || row.0 == col.0 => {
                rows.len() * width >= cols.len() * height
            }
            (Some(row), Some(col)) => row.0 > col.0,
            (row, _) => row.is_some(),
        };
        let (lines, at_once) = if are_rows {
            (&mut rows, rows_at_once)
        } else {
            (&mut cols, cols_at_once)
        };
        let (group, rest) = lines.split_at(at_once.min(lines.len()));
        *lines = rest;
        scratch.queue.extend(group.iter().map(|&(_, line)| line));
        scratch.groups.push(LineGroup {
            are_rows,
            end: scratch.queue.len(),
        });
    }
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
            if i > 0 && is_late(ctx, deadline, clean_xs.len(), clean_ys_len) {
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
        if row_chunk_start > 0 && is_late(ctx, deadline, clean_xs.len(), clean_y_count) {
            return true;
        }
        let row_chunk_end = (row_chunk_start + chunk_rows).min(pending_rows.len());
        let chunk = &pending_rows[row_chunk_start..row_chunk_end];

        let split_tiles = clean_xs.len() >= 256
            && (chunk.len() < num_threads
                || (ctx.max_iterations >= 1500 && chunk.len() < num_threads * 3));
        // With few expensive rows, small tiles keep threads from waiting for the slowest one.
        let most_tiles = if ctx.max_iterations > SLOW_LIMIT {
            16
        } else {
            4
        };
        let tiles_per_row = if split_tiles {
            ((num_threads * 4 + chunk.len() - 1) / chunk.len())
                .clamp(2, (clean_xs.len() / 64).min(most_tiles))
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

/// Fills the queue in passes over every `stride`th line, so that later passes find calculated lines
/// close enough on both sides for solid guessing. Each pass has all its rows before its columns.
fn queue_by_stride(
    guess_range: usize,
    x_plan: &AxisPlan,
    y_plan: &AxisPlan,
    scratch: &mut SchedulerScratch,
) {
    let max_dirty_run =
        max_consecutive_true(&y_plan.needs_pixels).max(max_consecutive_true(&x_plan.needs_pixels));
    let stride = if guess_range == 0 || max_dirty_run <= 1 {
        1
    } else {
        (guess_range * 2).min(max_dirty_run + 1).clamp(1, 16)
    };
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

    for &offset in &order[..stride] {
        for (are_rows, plan) in [(true, y_plan), (false, x_plan)] {
            let lines = (offset..plan.len()).step_by(stride);
            scratch
                .queue
                .extend(lines.filter(|&line| plan.needs_calc[line]));
            let end = scratch.queue.len();
            if end > scratch.groups.last().map_or(0, |group| group.end) {
                scratch.groups.push(LineGroup { are_rows, end });
            }
        }
    }
}

/// Evaluates all newly needed rows and columns: with a deadline the most important first, and
/// otherwise in binary-subdivision stride order (`stride = 1` when `guess_range == 0` for exact
/// zero-guessing frames).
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
    x_motion: AxisMotion,
    y_motion: AxisMotion,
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
    if is_late(ctx, deadline, clean_xs.len(), clean_ys.len()) {
        return true;
    }

    // Zoom-out border-first pass: seed outermost dirty rows/cols so newly exposed edge bands
    // have clean neighbors on both sides for solid guessing.
    // With a deadline, these lines come first in the queue anyway.
    if zoom_out_border_first && ctx.guess_range > 0 && deadline.is_none() {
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

    scratch.queue.clear();
    scratch.groups.clear();
    if deadline.is_some() {
        price_lines(
            &y_plan.needs_calc,
            &y_plan.coords,
            y_motion,
            &mut scratch.row_prices,
        );
        price_lines(
            &x_plan.needs_calc,
            &x_plan.coords,
            x_motion,
            &mut scratch.col_prices,
        );
        queue_by_price(
            (width, height),
            rows_per_check(ctx),
            cols_per_check(ctx),
            scratch,
        );
    } else {
        queue_by_stride(ctx.guess_range, x_plan, y_plan, scratch);
    }

    let queue = core::mem::take(&mut scratch.queue);
    let groups = core::mem::take(&mut scratch.groups);
    let mut start = 0;
    let mut stopped = false;
    for group in &groups {
        if ctx.is_cancelled() || (start > 0 && is_late(ctx, deadline, clean_xs.len(), clean_ys.len())) {
            stopped = true;
            break;
        }
        let lines = &queue[start..group.end];
        start = group.end;
        if group.are_rows {
            if aux.is_active() {
                let wanted = &mut scratch.wanted_rows;
                calculate_aux_row_group(
                    ctx, lines, samples, aux, x_plan, y_plan, clean_xs, wanted, stats,
                );
            } else {
                stopped = calculate_rows_batch(
                    ctx,
                    lines,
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
            if aux.is_active() {
                calculate_aux_column_group(ctx, lines, samples, aux, x_plan, y_plan, stats);
            } else {
                stopped = calculate_columns_batch(
                    ctx,
                    lines,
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
        if stopped {
            break;
        }
    }
    scratch.queue = queue;
    scratch.groups = groups;
    stopped
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A picture of 101 lines that zoomed around line `cursor`, with every line but each tenth
    /// left to calculate.
    fn prices(cursor: f64, zoom: f64) -> Vec<(f64, usize)> {
        let needs_calc: Vec<bool> = (0..101).map(|line| line % 10 != 0).collect();
        let coords: Vec<f64> = (-50..=50).map(f64::from).collect();
        // The line at the cursor stays where it is.
        let old_center = (cursor - 50.0) * (1.0 - zoom);
        let mut prices = Vec::new();
        price_lines(
            &needs_calc,
            &coords,
            AxisMotion { old_center, zoom },
            &mut prices,
        );
        let mut lines: Vec<usize> = prices.iter().map(|&(_, line)| line).collect();
        lines.sort_unstable();
        assert!(lines
            .iter()
            .copied()
            .eq((0..101).filter(|&line| needs_calc[line])));
        prices
    }

    #[test]
    fn gaps_at_the_cursor_are_closed_first_when_zooming_in() {
        let distance = |lines: &[(f64, usize)]| {
            lines
                .iter()
                .map(|&(_, line)| line.abs_diff(35))
                .sum::<usize>()
                / lines.len()
        };
        let zooming_in = prices(35.0, 1.1);
        assert_eq!(zooming_in[0].1, 35);
        assert!(distance(&zooming_in[..20]) < distance(&zooming_in[70..]));
        let zooming_out = prices(35.0, 0.9);
        assert!(distance(&zooming_out[..20]) > distance(&zooming_out[70..]));
    }

    #[test]
    fn a_view_that_does_not_zoom_closes_the_widest_gaps_first() {
        let prices = prices(50.0, 1.0);
        assert!(prices[..10].iter().all(|&(_, line)| line % 10 == 5));
        assert!(prices.windows(2).all(|pair| pair[0].0 >= pair[1].0));
        let on_the_left = prices[..10].iter().filter(|&&(_, line)| line < 50).count();
        assert_eq!(on_the_left, 5);
        assert!((8..=12).contains(&prices[..20].iter().filter(|p| p.1 < 50).count()));
    }

    #[test]
    fn the_edge_comes_first_if_nothing_beyond_it_is_calculated() {
        let coords: Vec<f64> = (0..8).map(f64::from).collect();
        let motion = AxisMotion {
            old_center: 0.0,
            zoom: 1.0,
        };
        let mut prices = Vec::new();
        price_lines(
            &[false, false, true, true, true, true, true, true],
            &coords,
            motion,
            &mut prices,
        );
        assert_eq!(prices[0].1, 7);
        assert_eq!(prices.len(), 6);
    }

    #[test]
    fn both_edges_come_first_if_new_parts_appear_there() {
        let coords: Vec<f64> = (-4..=4).map(f64::from).collect();
        let motion = AxisMotion {
            old_center: 0.0,
            zoom: 0.5,
        };
        let needs_calc = [true, true, true, false, false, false, true, true, true];
        let mut prices = Vec::new();
        price_lines(&needs_calc, &coords, motion, &mut prices);
        let mut lines: Vec<usize> = prices.iter().map(|&(_, line)| line).collect();
        lines[..2].sort_unstable();
        assert_eq!(lines[..2], [0, 8]);
        lines.sort_unstable();
        assert_eq!(lines, [0, 1, 2, 6, 7, 8]);
    }

    #[test]
    fn rows_and_columns_with_equal_gaps_take_turns() {
        let mut scratch = SchedulerScratch::default();
        scratch.row_prices = prices(50.0, 1.0);
        scratch.col_prices = scratch.row_prices.clone();
        queue_by_price((101, 101), 5, 5, &mut scratch);
        assert_eq!(scratch.queue.len(), 180);
        let mut ahead = 0i32;
        for group in &scratch.groups {
            ahead += if group.are_rows { 1 } else { -1 };
            assert!(ahead.abs() <= 1, "one direction is {ahead} groups ahead");
        }
        assert_eq!(ahead, 0);
    }

    /// A frame may only have time for its first group.
    #[test]
    fn the_direction_with_more_left_goes_first_if_both_miss_their_edge() {
        let edge = |left: usize| {
            let coords: Vec<f64> = (0..100).map(f64::from).collect();
            let needs_calc: Vec<bool> = (0..100).map(|line| line >= 100 - left).collect();
            let mut prices = Vec::new();
            let motion = AxisMotion {
                old_center: 0.0,
                zoom: 0.9,
            };
            price_lines(&needs_calc, &coords, motion, &mut prices);
            prices
        };
        for (rows, cols) in [(5, 40), (40, 5)] {
            let mut scratch = SchedulerScratch::default();
            (scratch.row_prices, scratch.col_prices) = (edge(rows), edge(cols));
            queue_by_price((100, 100), 8, 8, &mut scratch);
            assert_eq!(scratch.groups[0].are_rows, rows > cols);
        }
    }
}
