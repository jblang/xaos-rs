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

//! Column evaluation and vertically coherent striped column sweeping with exact
//! iteration-based solid guessing, smooth-fraction averaging, fine-grained P/E-core work
//! stealing, and chunked frame deadlines.

use crate::time::Instant;
use std::sync::atomic::{AtomicUsize, Ordering};

use crate::fractal::PixelEvaluator;
use crate::palette::FractalSample;

use super::dp::AxisPlan;
use super::rows::find_symmetric_neighbors;
use super::{FrameStats, RenderPassCtx};

/// Fewest columns worth sharing between threads.
const MIN_PARALLEL_COLS: usize = 2;

#[derive(Clone, Copy)]
pub(super) struct ColSpec {
    col_x: usize,
    left_x: Option<usize>,
    right_x: Option<usize>,
}

/// Small 4- or 8-lane vertically coherent stack batcher for a single column stripe.
struct ColBatch {
    local_ci: [usize; 8],
    dy: [f64; 8],
    len: usize,
    /// Points per group: four, or eight if the evaluator prefers it.
    lanes: usize,
}

impl ColBatch {
    /// Whether this point is the last one waiting, so its sample isn't known yet.
    #[inline(always)]
    fn is_last(&self, local_ci: usize) -> bool {
        self.len > 0 && self.local_ci[self.len - 1] == local_ci
    }

    #[inline(always)]
    fn new(evaluator: &PixelEvaluator<'_>) -> Self {
        Self {
            local_ci: [0; 8],
            dy: [0.0; 8],
            len: 0,
            lanes: evaluator.lanes(),
        }
    }

    #[inline(always)]
    fn flush_if_last(
        &mut self,
        target_ci: usize,
        col_out: &mut [FractalSample],
        dx: f64,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        if self.is_last(target_ci) {
            self.flush(col_out, dx, check_peri, evaluator)
        } else {
            0
        }
    }

    #[allow(clippy::too_many_arguments)]
    #[inline(always)]
    fn push(
        &mut self,
        local_ci: usize,
        dy: f64,
        col_out: &mut [FractalSample],
        dx: f64,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        self.local_ci[self.len] = local_ci;
        self.dy[self.len] = dy;
        self.len += 1;
        if self.len == self.lanes {
            self.flush(col_out, dx, check_peri, evaluator)
        } else {
            0
        }
    }

    #[inline(always)]
    fn flush(
        &mut self,
        col_out: &mut [FractalSample],
        dx: f64,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        let n = self.len;
        if n == 0 {
            return 0;
        }
        if n > 4 {
            // Only evaluators with eight lanes get here. A repeated point never changes their results.
            let pad = self.dy[0];
            self.dy[n..].fill(pad);
            let batch = evaluator.evaluate_8_samples([dx; 8], self.dy, check_peri);
            for lane in 0..n {
                col_out[self.local_ci[lane]] = batch[lane];
            }
        } else if n == 4 || (n >= 2 && (!check_peri || self.lanes == 8)) {
            let four = std::array::from_fn(|lane| self.dy[if lane < n { lane } else { 0 }]);
            let batch = evaluator.evaluate_4_samples([dx; 4], four, check_peri);
            for lane in 0..n {
                col_out[self.local_ci[lane]] = batch[lane];
            }
        } else {
            for lane in 0..n {
                col_out[self.local_ci[lane]] =
                    evaluator.evaluate_sample(dx, self.dy[lane], check_peri);
            }
        }
        self.len = 0;
        n
    }
}

#[allow(clippy::too_many_arguments)]
fn calculate_columns_stripe(
    band_start: usize,
    band_end: usize,
    width: usize,
    samples: &[FractalSample],
    col_specs: &[ColSpec],
    x_coords: &[f64],
    y_coords: &[f64],
    clean_ys: &[usize],
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
    out: &mut [FractalSample],
) -> (usize, usize) {
    let band_len = band_end - band_start;
    // Column-major layout: column `col_idx` owns `out[col_idx * band_len .. (col_idx + 1) * band_len]`.
    debug_assert_eq!(out.len(), col_specs.len() * band_len);
    let mut evaluated = 0usize;
    let mut guessed = 0usize;
    let n_clean = clean_ys.len();
    let mut batch = ColBatch::new(evaluator);
    let mut peri = ColBatch::new(evaluator);

    // The first point of each column can't be guessed. Where the points below it can, it
    // would be evaluated alone, so group these points across the columns if that is allowed.
    let is_user_formula = evaluator.is_user_formula();
    let mut start = band_start;
    if is_user_formula && band_len > 0 {
        evaluator.evaluate_row(
            col_specs.len(),
            |i| x_coords[col_specs[i].col_x],
            y_coords[clean_ys[band_start]],
            use_periodicity,
            |i, sample| out[i * band_len] = sample,
        );
        evaluated += col_specs.len();
        start += 1;
    }

    for (col_idx, spec) in col_specs.iter().enumerate() {
        let dx = x_coords[spec.col_x];
        let col_out = &mut out[col_idx * band_len..(col_idx + 1) * band_len];

        if let (Some(lx), Some(rx)) = (spec.left_x, spec.right_x) {
            for ci in start..band_end {
                let local_ci = ci - band_start;
                let y = clean_ys[ci];
                let dy = y_coords[y];
                let curr_row = &samples[y * width..][..width];
                // Restrict vertical solid-guessing to rows whose upper neighbor (`local_ci - 1`)
                // lies inside this stripe's private `col_out` buffer so parallel stripes never
                // read stale data.
                let has_vert = local_ci > 0 && ci + 1 < n_clean;

                if has_vert {
                    let up = &samples[clean_ys[ci - 1] * width..][..width];
                    let down = &samples[clean_ys[ci + 1] * width..][..width];
                    let p_l = curr_row[lx];
                    let p_r = curr_row[rx];
                    let prev_ci = local_ci - 1;

                    if p_l.iter == p_r.iter
                        && p_r.iter == up[lx].iter
                        && p_r.iter == up[rx].iter
                        && p_r.iter == down[lx].iter
                        && p_r.iter == down[rx].iter
                    {
                        evaluated += batch.flush_if_last(prev_ci, col_out, dx, false, evaluator);
                        evaluated += peri.flush_if_last(prev_ci, col_out, dx, true, evaluator);
                        let p_u = col_out[prev_ci];
                        if p_u.iter == p_r.iter {
                            col_out[local_ci] = if p_r.is_interior() {
                                p_r
                            } else {
                                FractalSample {
                                    iter: p_r.iter,
                                    smooth_frac: 0.5 * (p_l.smooth_frac + p_r.smooth_frac),
                                }
                            };
                            guessed += 1;
                            continue;
                        }
                    }

                    // Repeats matter only inside the set, so test for them next to inside points.
                    // If the point above is still waiting, don't run its group early to find out.
                    let need_peri = use_periodicity
                        && (p_l.is_interior()
                            || p_r.is_interior()
                            || up[lx].is_interior()
                            || up[rx].is_interior()
                            || down[lx].is_interior()
                            || down[rx].is_interior()
                            || (!batch.is_last(prev_ci)
                                && !peri.is_last(prev_ci)
                                && col_out[prev_ci].is_interior()));

                    if need_peri {
                        evaluated += peri.push(local_ci, dy, col_out, dx, true, evaluator);
                    } else {
                        evaluated += batch.push(local_ci, dy, col_out, dx, false, evaluator);
                    }
                } else if use_periodicity {
                    evaluated += peri.push(local_ci, dy, col_out, dx, true, evaluator);
                } else {
                    evaluated += batch.push(local_ci, dy, col_out, dx, false, evaluator);
                }
            }
        } else {
            for ci in start..band_end {
                let local_ci = ci - band_start;
                let dy = y_coords[clean_ys[ci]];
                if use_periodicity {
                    evaluated += peri.push(local_ci, dy, col_out, dx, true, evaluator);
                } else {
                    evaluated += batch.push(local_ci, dy, col_out, dx, false, evaluator);
                }
            }
        }

        evaluated += batch.flush(col_out, dx, false, evaluator);
        evaluated += peri.flush(col_out, dx, true, evaluator);
    }

    (evaluated, guessed)
}

/// Evaluates all columns in `col_indices` with vertically coherent 4-wide SIMD batching.
///
/// Returns `true` if `deadline` expired before finishing all column chunks.
#[allow(clippy::too_many_arguments)]
pub(super) fn calculate_columns_batch(
    ctx: RenderPassCtx<'_>,
    col_indices: &[usize],
    samples: &mut [FractalSample],
    x_plan: &mut AxisPlan,
    y_plan: &AxisPlan,
    clean_ys: &[usize],
    clean_xs_len: usize,
    deadline: Option<Instant>,
    sample_slab: &mut Vec<FractalSample>,
    specs: &mut Vec<ColSpec>,
    stats: &mut FrameStats,
) -> bool {
    if col_indices.is_empty() {
        return false;
    }

    if clean_ys.is_empty() {
        for &col_x in col_indices {
            x_plan.needs_calc[col_x] = false;
            x_plan.needs_pixels[col_x] = false;
        }
        return false;
    }

    let width = ctx.width;
    specs.clear();
    specs.extend(col_indices.iter().map(|&col_x| {
        let (left_x, right_x) =
            find_symmetric_neighbors(col_x, width, &x_plan.needs_pixels, ctx.guess_range);
        ColSpec {
            col_x,
            left_x,
            right_x,
        }
    }));

    let n_clean = clean_ys.len();
    let num_threads = ctx.pool.num_threads();
    let use_parallel = num_threads > 1
        && n_clean >= 128
        && (specs.len() >= MIN_PARALLEL_COLS || (!specs.is_empty() && ctx.max_iterations >= 1500));

    let col_chunk = if deadline.is_some() {
        if ctx.max_iterations >= 1500 {
            8
        } else {
            32
        }
    } else {
        specs.len()
    };

    let scatter = |start: usize,
                   end: usize,
                   chunk_specs: &[ColSpec],
                   buf: &[FractalSample],
                   samples: &mut [FractalSample]| {
        let band_len = end - start;
        for (col_idx, spec) in chunk_specs.iter().enumerate() {
            let src_col = &buf[col_idx * band_len..(col_idx + 1) * band_len];
            let col_x = spec.col_x;
            for (local_ci, &y) in clean_ys[start..end].iter().enumerate() {
                samples[y * width + col_x] = src_col[local_ci];
            }
        }
    };

    let mut clean_x_count = clean_xs_len;
    let mut chunk_start = 0usize;
    while chunk_start < specs.len() {
        if ctx.is_cancelled() {
            return true;
        }
        if chunk_start > 0 {
            if let Some(dl) = deadline {
                if clean_x_count >= 2 && n_clean >= 2 && Instant::now() >= dl {
                    return true;
                }
            }
        }
        let chunk_end = (chunk_start + col_chunk).min(specs.len());
        let chunk_specs = &specs[chunk_start..chunk_end];
        let num_cols = chunk_specs.len();
        let slab_len = num_cols * n_clean;
        if sample_slab.len() < slab_len {
            sample_slab.resize(slab_len, FractalSample::default());
        }

        if use_parallel {
            let target_stripes = (num_threads * 4).min(n_clean / 16).max(num_threads);
            let band_size = n_clean.div_ceil(target_stripes);
            let num_bands = n_clean.div_ceil(band_size);
            let chunk_len = num_cols * band_size;
            let eval_total = AtomicUsize::new(0);
            let guess_total = AtomicUsize::new(0);
            let samples_ro: &[FractalSample] = samples;

            ctx.pool
                .par_chunks_mut(&mut sample_slab[..slab_len], chunk_len, |band_idx, band_buf| {
                    let start = band_idx * band_size;
                    let end = (start + band_size).min(n_clean);
                    let (ev, gu) = calculate_columns_stripe(
                        start,
                        end,
                        width,
                        samples_ro,
                        chunk_specs,
                        &x_plan.coords,
                        &y_plan.coords,
                        clean_ys,
                        ctx.use_periodicity,
                        ctx.evaluator,
                        band_buf,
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
            for band_idx in 0..num_bands {
                let start = band_idx * band_size;
                let end = (start + band_size).min(n_clean);
                let off = band_idx * chunk_len;
                let len = num_cols * (end - start);
                scatter(start, end, chunk_specs, &sample_slab[off..off + len], samples);
            }
        } else {
            let (ev, gu) = calculate_columns_stripe(
                0,
                n_clean,
                width,
                samples,
                chunk_specs,
                &x_plan.coords,
                &y_plan.coords,
                clean_ys,
                ctx.use_periodicity,
                ctx.evaluator,
                &mut sample_slab[..slab_len],
            );
            stats.pixels_evaluated += ev;
            stats.pixels_solid_guessed += gu;
            scatter(0, n_clean, chunk_specs, &sample_slab[..slab_len], samples);
        }

        for spec in chunk_specs {
            if x_plan.needs_pixels[spec.col_x] {
                clean_x_count += 1;
            }
            x_plan.needs_calc[spec.col_x] = false;
            x_plan.needs_pixels[spec.col_x] = false;
        }

        chunk_start = chunk_end;
    }

    false
}
