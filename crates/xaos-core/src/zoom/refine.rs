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

//! Time-sliced in-place interior sample refinement after smooth `max_iterations` increases.

use crate::time::Instant;
use std::sync::atomic::{AtomicUsize, Ordering};

use crate::palette::{AuxRowMut, FractalSample, SampleAux};

use super::rows::LaneBatch;
use super::{FrameStats, RenderPassCtx};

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
    let refine_aux_row = |y: usize, row: &mut [FractalSample], mut aux_row: AuxRowMut<'_>| {
        let mut evaluated = 0usize;
        for x in 0..width {
            if row[x].is_interior() {
                let (s, a) = if ctx.need_dist_est {
                    ctx.evaluator.evaluate_sample_with_de(
                        x_coords[x],
                        y_coords[y],
                        ctx.use_periodicity,
                        ctx.pixel_step,
                    )
                } else {
                    ctx.evaluator.evaluate_sample_with_aux(
                        x_coords[x],
                        y_coords[y],
                        ctx.use_periodicity,
                    )
                };
                row[x] = s;
                aux_row.set(x, a);
                evaluated += 1;
            }
        }
        total.fetch_add(evaluated, Ordering::Relaxed);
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
