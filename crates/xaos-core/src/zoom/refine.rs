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

//! Checks the inside of the set again after the iteration limit rose, a slice at a time.
//!
//! The obvious way is to calculate all inside points from top to bottom. That is slow, and the
//! bands of points that now escape visibly fill in like a curtain. Few points change, and most of
//! those lie next to points that escaped before. So [`Refinement`] goes from what is most visible
//! to what is least:
//!
//! 1. A coarse grid over the picture, shown as a preview of the points around it. It finds large
//!    changes everywhere at once, also if the whole view was inside.
//! 2. The edge of the inside, and from each point that escapes on to its neighbors.
//! 3. All other points on finer and finer grids, with rows in a scattered order.
//!
//! Points that are still to be checked carry a mark in their sample. When the view moves, the
//! marks move along, so nothing is skipped or checked twice.

use crate::time::Instant;
use std::sync::atomic::{AtomicUsize, Ordering};

use crate::palette::{AuxRowMut, AuxSample, FractalSample, SampleAux, TrueColor};

use super::coloring::Colorizer;
use super::rows::{calculate_aux_row, LaneBatch};
use super::{FrameStats, RenderPassCtx, Stop};

/// The distance between grid points in each stage. The edge has none. A first grid of 16 pixels
/// was faster, but its blocks were too noticeable, and so were those of 8.
const STAGES: [Option<usize>; 4] = [Some(4), None, Some(2), Some(1)];

/// How far a [refinement](self) has come.
#[derive(Default)]
pub(super) struct Refinement {
    stage: usize,
    /// Rows of the grid that are done in this stage.
    grid_rows: usize,
    /// Points at the edge, from `edge_done` on still to be calculated.
    edge: Option<Vec<u32>>,
    edge_done: usize,
}

impl Refinement {
    /// Forgets where the edge was, because the points have other places now.
    pub(super) fn view_moved(&mut self) {
        self.edge = None;
        self.edge_done = 0;
    }

    /// Checks marked points until `stop` is set, but at least some. Returns whether none are left.
    /// If `pixels` is given, it is kept up to date with the samples.
    #[allow(clippy::too_many_arguments)]
    pub(super) fn run(
        &mut self,
        ctx: RenderPassCtx<'_>,
        (x_coords, y_coords): (&[f64], &[f64]),
        stop: Stop<'_>,
        samples: &mut [FractalSample],
        aux: &mut SampleAux,
        colorizer: &Colorizer<'_>,
        mut pixels: Option<&mut [TrueColor]>,
        stats: &mut FrameStats,
    ) -> bool {
        let (width, height) = (ctx.width, ctx.height);
        // Small enough to stop on time, and large enough to keep all threads busy.
        let batch = if ctx.pool.num_threads() == 1 { 256 } else { 4096 };
        let batch = (batch * 4000 / ctx.max_iterations.max(4000) as usize).max(batch / 8);
        let mut points: Vec<u32> = Vec::with_capacity(batch + width);
        let mut results = Vec::new();
        let has_aux = aux.is_active();
        let mut store = |i: usize, sample: FractalSample, a: Option<AuxSample>, samples: &mut [FractalSample]| {
            samples[i] = sample;
            if let Some(a) = a {
                aux.set(i, a);
            }
            if let Some(pixels) = &mut pixels {
                pixels[i] = colorizer.color(sample, a);
            }
        };
                while !ctx.is_cancelled() {
            points.clear();
            let step = STAGES[self.stage];
            match step {
                Some(step) => self.next_grid_points(step, width, height, samples, batch, &mut points),
                None => self.next_edge_points(ctx, samples, batch, &mut points),
            }
            if points.is_empty() {
                self.stage += 1;
                self.grid_rows = 0;
                if self.stage == STAGES.len() {
                    // Points can enter rows that were done already while the view moves.
                    if !samples.iter().any(|s| s.is_unchecked()) {
                        *self = Self::default();
                        return true;
                    }
                    self.stage -= 1;
                }
                continue;
            }

            calculate_points(ctx, has_aux, &points, (x_coords, y_coords), &mut results);
            stats.pixels_evaluated += points.len();
            for (&i, &(sample, a)) in points.iter().zip(&results) {
                let i = i as usize;
                let a = has_aux.then_some(a);
                store(i, sample, a, samples);
                match step {
                    None if !sample.is_interior() => {
                        let inside = |&n: &usize| samples[n].is_interior() && samples[n].is_unchecked();
                        let next = neighbors(i, width, height).filter(inside).map(|n| n as u32);
                        self.edge.get_or_insert_default().extend(next);
                    }
                    // An inside point says little about a coarse block, which may keep its preview.
                    Some(step) if step > 1 && !(sample.is_interior() && self.stage == 0) => {
                        let preview = sample.preview(colorizer.is_smooth());
                        let (x0, y0) = (i % width / step * step, i / width / step * step);
                        for y in y0..(y0 + step).min(height) {
                            for n in y * width + x0..y * width + (x0 + step).min(width) {
                                if samples[n].is_unchecked() && samples[n] != preview {
                                    store(n, preview, a, samples);
                                }
                            }
                        }
                    }
                    _ => {}
                }
            }
            if stop.is_set() {
                break;
            }
        }
        false
    }

    /// Adds the marked points of the next rows of the grid, which lie in the middle of its cells.
    fn next_grid_points(
        &mut self,
        step: usize,
        width: usize,
        height: usize,
        samples: &[FractalSample],
        batch: usize,
        points: &mut Vec<u32>,
    ) {
        let rows = height.div_ceil(step);
        while points.len() < batch && self.grid_rows < rows {
            let y = (scattered(self.grid_rows, rows) * step + step / 2).min(height - 1);
            self.grid_rows += 1;
            let row = (0..width.div_ceil(step))
                .map(|cell| y * width + (cell * step + step / 2).min(width - 1))
                .filter(|&i| samples[i].is_unchecked());
            points.extend(row.map(|i| i as u32));
        }
    }

    /// Adds the next points at the edge, and looks for the edge first if necessary.
    fn next_edge_points(
        &mut self,
        ctx: RenderPassCtx<'_>,
        samples: &[FractalSample],
        batch: usize,
        points: &mut Vec<u32>,
    ) {
        let edge = self
            .edge
            .get_or_insert_with(|| find_edge(ctx, samples));
        while points.is_empty() && self.edge_done < edge.len() {
            let end = (self.edge_done + batch).min(edge.len());
            // Several neighbors may have added the same point.
            let waiting = |&&i: &&u32| samples[i as usize].is_unchecked();
            points.extend(edge[self.edge_done..end].iter().filter(waiting));
            points.sort_unstable();
            points.dedup();
            self.edge_done = end;
        }
        if points.is_empty() {
            self.view_moved();
        }
    }
}

/// Visits `0..count` in an order that jumps around evenly, by steps of about 0.618 of the whole.
fn scattered(i: usize, count: usize) -> usize {
    fn gcd(a: usize, b: usize) -> usize {
        if b == 0 { a } else { gcd(b, a % b) }
    }
    let start = (count * 618 / 1000).max(1);
    let step = (start..).find(|&step| gcd(step, count) == 1).unwrap();
    i * step % count
}

/// The up to eight points around `i`.
fn neighbors(i: usize, width: usize, height: usize) -> impl Iterator<Item = usize> {
    let (x, y) = (i % width, i / width);
    let columns = x.saturating_sub(1)..(x + 2).min(width);
    (y.saturating_sub(1)..(y + 2).min(height))
        .flat_map(move |y| columns.clone().map(move |x| y * width + x))
        .filter(move |&n| n != i)
}

/// Lists the marked inside points next to points that escape, in a scattered order.
fn find_edge(ctx: RenderPassCtx<'_>, samples: &[FractalSample]) -> Vec<u32> {
    const ROWS: usize = 8;
    let (width, height) = (ctx.width, ctx.height);
    let mut parts = vec![Vec::new(); height.div_ceil(ROWS)];
    ctx.pool.par_chunks_mut(&mut parts, 1, |part, found| {
        let rows = part * ROWS..((part + 1) * ROWS).min(height);
        for i in rows.start * width..rows.end * width {
            let escaped = |n: usize| !samples[n].is_interior() && !samples[n].is_unchecked();
            if samples[i].is_interior()
                && samples[i].is_unchecked()
                && neighbors(i, width, height).any(escaped)
            {
                found[0].push(i as u32);
            }
        }
    });
    (0..parts.len())
        .flat_map(|part| std::mem::take(&mut parts[scattered(part, height.div_ceil(ROWS))]))
        .collect()
}

/// Calculates points anywhere in the picture.
fn calculate_points(
    ctx: RenderPassCtx<'_>,
    has_aux: bool,
    points: &[u32],
    (x_coords, y_coords): (&[f64], &[f64]),
    results: &mut Vec<(FractalSample, AuxSample)>,
) {
    // Slow points come in small batches, which must still be enough for all threads.
    let share_len = (points.len() / (ctx.pool.num_threads() * 4)).clamp(8, 64) / 8 * 8;
    results.clear();
    results.resize(points.len(), Default::default());
    let (evaluator, periodicity) = (ctx.evaluator, ctx.use_periodicity);
    ctx.pool.par_chunks_mut(results, share_len, |share, out| {
        let points = &points[share * share_len..][..out.len()];
        let at = |i: usize| {
            let i = points[i] as usize;
            (x_coords[i % ctx.width], y_coords[i / ctx.width])
        };
        let mut i = 0;
        while !ctx.need_dist_est && i + 8 <= out.len() {
            let dx = std::array::from_fn(|lane| at(i + lane).0);
            let dy = std::array::from_fn(|lane| at(i + lane).1);
            if has_aux {
                let group = evaluator.evaluate_8_samples_with_aux(dx, dy, periodicity);
                out[i..i + 8].copy_from_slice(&group);
            } else {
                let group = evaluator.evaluate_8_samples(dx, dy, periodicity);
                for (out, sample) in out[i..].iter_mut().zip(group) {
                    out.0 = sample;
                }
            }
            i += 8;
        }
        for (i, out) in out.iter_mut().enumerate().skip(i) {
            let (dx, dy) = at(i);
            *out = if ctx.need_dist_est {
                evaluator.evaluate_sample_with_de(dx, dy, periodicity, ctx.pixel_step)
            } else if has_aux {
                evaluator.evaluate_sample_with_aux(dx, dy, periodicity)
            } else {
                (evaluator.evaluate_sample(dx, dy, periodicity), out.1)
            };
        }
    });
}

/// Re-evaluates currently-interior samples in-place starting at `start_row`, stopping
/// early if `deadline` is reached so interactive frames stay smooth.
///
/// Returns the next row index to refine (`>= height` when complete).
#[allow(clippy::too_many_arguments)]
pub(super) fn refine_interior_pixels(
    ctx: RenderPassCtx<'_>,
    start_row: usize,
    x_coords: &[f64],
    y_coords: &[f64],
    deadline: Option<Instant>,
    samples: &mut [FractalSample],
    aux: &mut SampleAux,
    stats: &mut FrameStats,
) -> usize {
    let width = ctx.width;
    let height = ctx.height;
    if width == 0 || height == 0 || start_row >= height {
        return height;
    }

    let slice_rows = match deadline {
        None => height,
        Some(_) if ctx.pool.num_threads() == 1 => 1,
        Some(_) => 32,
    };
    let total = AtomicUsize::new(0);
    let refine_row = |y: usize, row: &mut [FractalSample]| {
        let mut evaluated = 0usize;
        let mut batch = LaneBatch::<false>::new(ctx.evaluator);
        for x in 0..width {
            if row[x].is_interior() {
                evaluated += batch.push(
                    x,
                    x_coords[x],
                    row,
                    y_coords[y],
                    ctx.use_periodicity,
                    ctx.evaluator,
                );
            }
        }
        evaluated += batch.flush(row, y_coords[y], ctx.use_periodicity, ctx.evaluator);
        total.fetch_add(evaluated, Ordering::Relaxed);
    };
    let refine_aux_row = |y: usize, row: &mut [FractalSample], aux_row: AuxRowMut<'_>| {
        let inside: Vec<usize> = (0..width).filter(|&x| row[x].is_interior()).collect();
        calculate_aux_row(ctx, &inside, x_coords, y_coords[y], row, aux_row);
        total.fetch_add(inside.len(), Ordering::Relaxed);
    };

    let mut cur_y = start_row;
    while cur_y < height && !ctx.is_cancelled() {
        let rows = slice_rows.min(height - cur_y);
        let slice = &mut samples[cur_y * width..(cur_y + rows) * width];
        if aux.is_active() {
            ctx.pool.par_samples_and_aux_mut(
                samples,
                aux,
                cur_y,
                rows,
                width,
                |i, row, aux_row| {
                    let aux_row = aux_row.expect("the auxiliary data is active");
                    refine_aux_row(cur_y + i, row, aux_row);
                },
            );
        } else if rows >= 8 {
            ctx.pool
                .par_chunks_mut(slice, width, |i, row| refine_row(cur_y + i, row));
        } else {
            for (y, row) in (cur_y..).zip(slice.chunks_exact_mut(width)) {
                refine_row(y, row);
            }
        }
        cur_y += rows;
        if deadline.is_some_and(|deadline| cur_y < height && Instant::now() >= deadline) {
            break;
        }
    }
    stats.pixels_evaluated += total.load(Ordering::Relaxed);
    cur_y
}
