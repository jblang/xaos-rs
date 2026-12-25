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

use crate::palette::{FractalSample, SampleAux};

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

    if aux.is_active() {
        let mut cur_y = start_row;
        let slice_rows = if deadline.is_some() {
            if ctx.pool.num_threads() == 1 {
                1
            } else {
                32
            }
        } else {
            height
        };
        while cur_y < height {
            if ctx.is_cancelled() {
                return cur_y;
            }
            let end_y = (cur_y + slice_rows).min(height);
            let total = AtomicUsize::new(0);
            ctx.pool.par_samples_and_aux_mut(
                samples,
                aux,
                cur_y,
                end_y - cur_y,
                width,
                |local_y, row, aux_row_opt| {
                    let dy = y_coords[cur_y + local_y];
                    let mut count = 0usize;
                    if let Some(mut aux_row) = aux_row_opt {
                        for x in 0..width {
                            if row[x].is_interior() {
                                let (s, a) = if ctx.need_dist_est {
                                    ctx.evaluator.evaluate_sample_with_de(
                                        x_coords[x],
                                        dy,
                                        ctx.use_periodicity,
                                        ctx.pixel_step,
                                    )
                                } else {
                                    ctx.evaluator.evaluate_sample_with_aux(
                                        x_coords[x],
                                        dy,
                                        ctx.use_periodicity,
                                    )
                                };
                                row[x] = s;
                                aux_row.set(x, a);
                                count += 1;
                            }
                        }
                    }
                    if count > 0 {
                        total.fetch_add(count, Ordering::Relaxed);
                    }
                },
            );
            stats.pixels_evaluated += total.load(Ordering::Relaxed);
            cur_y = end_y;
            if let Some(dl) = deadline {
                if cur_y < height && Instant::now() >= dl {
                    return cur_y;
                }
            }
        }
        return height;
    }

    let refine_row_indexed = |row: &mut [FractalSample], dy: f64| -> usize {
        let mut evaluated = 0usize;
        let mut batch = LaneBatch::<false>::new(ctx.evaluator);
        for x in 0..width {
            if row[x].is_interior() {
                evaluated +=
                    batch.push(x, x_coords[x], row, dy, ctx.use_periodicity, ctx.evaluator);
            }
        }
        evaluated + batch.flush(row, dy, ctx.use_periodicity, ctx.evaluator)
    };

    let mut cur_y = start_row;
    let slice_rows = if deadline.is_some() {
        if ctx.pool.num_threads() == 1 {
            1
        } else {
            32
        }
    } else {
        height
    };

    while cur_y < height {
        if ctx.is_cancelled() {
            return cur_y;
        }
        let end_y = (cur_y + slice_rows).min(height);
        let chunk_len = end_y - cur_y;
        let band_slice = &mut samples[cur_y * width..end_y * width];

        let eval_count = if ctx.pool.num_threads() > 1 && chunk_len >= 8 {
            let total = AtomicUsize::new(0);
            ctx.pool.par_chunks_mut(band_slice, width, |local_y, row| {
                let count = refine_row_indexed(row, y_coords[cur_y + local_y]);
                if count > 0 {
                    total.fetch_add(count, Ordering::Relaxed);
                }
            });
            total.load(Ordering::Relaxed)
        } else {
            let mut count = 0usize;
            for (local_y, row) in band_slice.chunks_exact_mut(width).enumerate() {
                count += refine_row_indexed(row, y_coords[cur_y + local_y]);
            }
            count
        };

        stats.pixels_evaluated += eval_count;
        cur_y = end_y;

        if let Some(dl) = deadline {
            if cur_y < height && Instant::now() >= dl {
                return cur_y;
            }
        }
    }

    height
}
