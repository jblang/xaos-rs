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

//! Row evaluation with O(1) clean-neighbor lookups, exact iteration-based solid guessing
//! with smooth-fraction averaging, 4-wide SIMD batching, and horizontal tiling.

use std::ops::Range;
use std::sync::atomic::{AtomicUsize, Ordering};

use crate::fractal::PixelEvaluator;
use crate::palette::{AuxRowMut, FractalSample, SampleAux};

use super::dp::AxisPlan;
use super::{FrameStats, RenderPassCtx};

/// Collects points of one row, or of one column if `VERTICAL`, and evaluates them in groups of
/// four or eight. Callers pass the coordinate that all points share as `across`.
pub(super) struct LaneBatch<const VERTICAL: bool> {
    /// Where each sample goes in the output.
    slots: [usize; 8],
    along: [f64; 8],
    len: usize,
    /// Points per group: four, or eight if the evaluator prefers it.
    lanes: usize,
}

impl<const VERTICAL: bool> LaneBatch<VERTICAL> {
    /// The `dx` and `dy` of points at `along`.
    #[inline(always)]
    fn points<const N: usize>(along: [f64; N], across: f64) -> ([f64; N], [f64; N]) {
        if VERTICAL {
            ([across; N], along)
        } else {
            (along, [across; N])
        }
    }

    /// Whether this point is the last one waiting, so its sample isn't known yet.
    #[inline(always)]
    pub(super) fn is_last(&self, slot: usize) -> bool {
        self.len > 0 && self.slots[self.len - 1] == slot
    }

    #[inline(always)]
    pub(super) fn new(evaluator: &PixelEvaluator<'_>) -> Self {
        Self {
            slots: [0; 8],
            along: [0.0; 8],
            len: 0,
            lanes: evaluator.lanes(),
        }
    }

    #[inline(always)]
    pub(super) fn flush_if_last(
        &mut self,
        slot: usize,
        out: &mut [FractalSample],
        across: f64,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        if self.is_last(slot) {
            self.flush(out, across, check_peri, evaluator)
        } else {
            0
        }
    }

    #[inline(always)]
    pub(super) fn push(
        &mut self,
        slot: usize,
        along: f64,
        out: &mut [FractalSample],
        across: f64,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        self.slots[self.len] = slot;
        self.along[self.len] = along;
        self.len += 1;
        if self.len == self.lanes {
            self.flush(out, across, check_peri, evaluator)
        } else {
            0
        }
    }

    #[inline(always)]
    pub(super) fn flush(
        &mut self,
        out: &mut [FractalSample],
        across: f64,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        let n = self.len;
        if n == 0 {
            return 0;
        }
        if n > 4 {
            // Only evaluators with eight lanes get here. A repeated point never changes their results.
            let pad = self.along[0];
            self.along[n..].fill(pad);
            let (dx, dy) = Self::points(self.along, across);
            let batch = evaluator.evaluate_8_samples(dx, dy, check_peri);
            for lane in 0..n {
                out[self.slots[lane]] = batch[lane];
            }
        } else if n == 4 || (n >= 2 && (!check_peri || self.lanes == 8)) {
            let four = std::array::from_fn(|lane| self.along[if lane < n { lane } else { 0 }]);
            let (dx, dy) = Self::points(four, across);
            let batch = evaluator.evaluate_4_samples(dx, dy, check_peri);
            for lane in 0..n {
                out[self.slots[lane]] = batch[lane];
            }
        } else {
            for lane in 0..n {
                let ([dx], [dy]) = Self::points([self.along[lane]], across);
                out[self.slots[lane]] = evaluator.evaluate_sample(dx, dy, check_peri);
            }
        }
        self.len = 0;
        n
    }
}

/// Shared row/tile evaluator specialized on `TILE_LOCAL` so full rows index `out[x]` directly
/// while horizontal tiles write into a compact `out[ci - ci_start]` buffer with zero overhead.
#[allow(clippy::too_many_arguments)]
#[inline(always)]
fn compute_row_samples_inner<const TILE_LOCAL: bool>(
    y_coord: f64,
    x_coords: &[f64],
    clean_xs: &[usize],
    ci_start: usize,
    ci_end: usize,
    up_row: Option<&[FractalSample]>,
    down_row: Option<&[FractalSample]>,
    out: &mut [FractalSample],
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
) -> (usize, usize) {
    let mut evaluated = 0usize;
    let mut guessed = 0usize;
    let mut batch = LaneBatch::<false>::new(evaluator);
    let mut peri = LaneBatch::<false>::new(evaluator);

    if let (Some(up), Some(down)) = (up_row, down_row) {
        let n_clean = clean_xs.len();
        for ci in ci_start..ci_end {
            let x = clean_xs[ci];
            let dx = x_coords[x];
            let slot = if TILE_LOCAL { ci - ci_start } else { x };

            if ci > ci_start && ci + 1 < n_clean {
                let p_u = up[x];
                let p_d = down[x];
                let lx = clean_xs[ci - 1];
                let rx = clean_xs[ci + 1];
                let prev_slot = if TILE_LOCAL { ci - ci_start - 1 } else { lx };

                if p_u.iter == p_d.iter
                    && p_d.iter == up[lx].iter
                    && p_d.iter == up[rx].iter
                    && p_d.iter == down[lx].iter
                    && p_d.iter == down[rx].iter
                {
                    evaluated += batch.flush_if_last(prev_slot, out, y_coord, false, evaluator);
                    evaluated +=
                        peri.flush_if_last(prev_slot, out, y_coord, use_periodicity, evaluator);
                    let p_l = out[prev_slot];
                    if p_l.iter == p_d.iter {
                        out[slot] = if p_d.is_interior() {
                            p_d
                        } else {
                            FractalSample {
                                iter: p_d.iter,
                                smooth_frac: 0.5 * (p_u.smooth_frac + p_d.smooth_frac),
                            }
                        };
                        guessed += 1;
                        continue;
                    }
                }

                // Test for repeats only next to inside points, as in the columns.
                let need_peri = use_periodicity
                    && (p_u.is_interior()
                        || p_d.is_interior()
                        || up[lx].is_interior()
                        || up[rx].is_interior()
                        || down[lx].is_interior()
                        || down[rx].is_interior()
                        || (!batch.is_last(prev_slot)
                            && !peri.is_last(prev_slot)
                            && out[prev_slot].is_interior()));

                if need_peri {
                    evaluated += peri.push(slot, dx, out, y_coord, true, evaluator);
                } else {
                    evaluated += batch.push(slot, dx, out, y_coord, false, evaluator);
                }
            } else if use_periodicity {
                evaluated += peri.push(slot, dx, out, y_coord, true, evaluator);
            } else {
                evaluated += batch.push(slot, dx, out, y_coord, false, evaluator);
            }
        }
    } else {
        for (local_i, &x) in clean_xs[ci_start..ci_end].iter().enumerate() {
            let slot = if TILE_LOCAL { local_i } else { x };
            evaluated += batch.push(slot, x_coords[x], out, y_coord, use_periodicity, evaluator);
        }
    }

    evaluated += batch.flush(
        out,
        y_coord,
        (up_row.is_none() || down_row.is_none()) && use_periodicity,
        evaluator,
    );
    evaluated += peri.flush(out, y_coord, use_periodicity, evaluator);

    (evaluated, guessed)
}

#[allow(clippy::too_many_arguments)]
pub(super) fn compute_row_samples(
    y_coord: f64,
    x_coords: &[f64],
    clean_xs: &[usize],
    up_row: Option<&[FractalSample]>,
    down_row: Option<&[FractalSample]>,
    curr_row: &mut [FractalSample],
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
) -> (usize, usize) {
    compute_row_samples_inner::<false>(
        y_coord,
        x_coords,
        clean_xs,
        0,
        clean_xs.len(),
        up_row,
        down_row,
        curr_row,
        use_periodicity,
        evaluator,
    )
}

#[allow(clippy::too_many_arguments)]
pub(super) fn compute_row_samples_tile_into(
    y_coord: f64,
    x_coords: &[f64],
    clean_xs: &[usize],
    ci_start: usize,
    ci_end: usize,
    up_row: Option<&[FractalSample]>,
    down_row: Option<&[FractalSample]>,
    out: &mut [FractalSample],
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
) -> (usize, usize) {
    compute_row_samples_inner::<true>(
        y_coord,
        x_coords,
        clean_xs,
        ci_start,
        ci_end,
        up_row,
        down_row,
        out,
        use_periodicity,
        evaluator,
    )
}

#[inline(always)]
pub(super) fn find_symmetric_neighbors(
    idx: usize,
    limit: usize,
    needs_pixels: &[bool],
    guess_range: usize,
) -> (Option<usize>, Option<usize>) {
    if guess_range == 0 {
        return (None, None);
    }
    let lo = idx.saturating_sub(guess_range);
    let prev = if idx == 0 {
        None
    } else {
        (lo..idx).rev().find(|&k| !needs_pixels[k])
    };
    let hi = (idx + guess_range + 1).min(limit);
    let next = ((idx + 1)..hi).find(|&k| !needs_pixels[k]);
    (prev, next)
}

pub(super) fn rebuild_clean_indices(needs_pixels: &[bool], out: &mut Vec<usize>) {
    out.clear();
    for (idx, &dirty) in needs_pixels.iter().enumerate() {
        if !dirty {
            out.push(idx);
        }
    }
}

pub(super) fn calculate_row(
    ctx: RenderPassCtx<'_>,
    row_y: usize,
    samples: &mut [FractalSample],
    x_plan: &AxisPlan,
    y_plan: &mut AxisPlan,
    clean_xs: &[usize],
    stats: &mut FrameStats,
) {
    let (up_y, down_y) =
        find_symmetric_neighbors(row_y, ctx.height, &y_plan.needs_pixels, ctx.guess_range);
    let y_coord = y_plan.coords[row_y];
    let width = ctx.width;

    let (ev, gu) = if let (Some(uy), Some(dy)) = (up_y, down_y) {
        let curr_start = row_y * width;
        let down_start = (row_y + 1) * width;
        let (above_all, curr_and_below) = samples.split_at_mut(curr_start);
        let (curr_row, below_all) = curr_and_below.split_at_mut(width);
        let up_row = &above_all[uy * width..(uy + 1) * width];
        let down_off = dy * width - down_start;
        let down_row = &below_all[down_off..down_off + width];
        compute_row_samples(
            y_coord,
            &x_plan.coords,
            clean_xs,
            Some(up_row),
            Some(down_row),
            curr_row,
            ctx.use_periodicity,
            ctx.evaluator,
        )
    } else {
        let curr_row = &mut samples[row_y * width..(row_y + 1) * width];
        compute_row_samples(
            y_coord,
            &x_plan.coords,
            clean_xs,
            None,
            None,
            curr_row,
            ctx.use_periodicity,
            ctx.evaluator,
        )
    };

    stats.pixels_evaluated += ev;
    stats.pixels_solid_guessed += gu;
    y_plan.needs_calc[row_y] = false;
    y_plan.needs_pixels[row_y] = false;
}

/// Calculates the pixels where the wanted ones of `rows` cross `cols`, with auxiliary data.
/// Returns how many they are.
#[allow(clippy::too_many_arguments)]
pub(super) fn calculate_aux_rows(
    ctx: RenderPassCtx<'_>,
    rows: Range<usize>,
    is_wanted: impl Fn(usize) -> bool + Sync,
    cols: &[usize],
    x_coords: &[f64],
    y_coords: &[f64],
    samples: &mut [FractalSample],
    aux: &mut SampleAux,
) -> usize {
    let total = AtomicUsize::new(0);
    ctx.pool.par_samples_and_aux_mut(
        samples,
        aux,
        rows.start,
        rows.len(),
        ctx.width,
        |i, row, aux_row| {
            let y = rows.start + i;
            if !is_wanted(y) {
                return;
            }
            let aux_row = aux_row.expect("only called with active auxiliary data");
            calculate_aux_row(ctx, cols, x_coords, y_coords[y], row, aux_row);
            total.fetch_add(cols.len(), Ordering::Relaxed);
        },
    );
    total.into_inner()
}

/// Calculates the points of one row in the columns `cols`, with auxiliary data.
pub(super) fn calculate_aux_row(
    ctx: RenderPassCtx<'_>,
    cols: &[usize],
    x_coords: &[f64],
    dy: f64,
    row: &mut [FractalSample],
    mut aux_row: AuxRowMut<'_>,
) {
    let mut store = |x: usize, (sample, aux)| {
        row[x] = sample;
        aux_row.set(x, aux);
    };
    if ctx.need_dist_est {
        for &x in cols {
            let dx = x_coords[x];
            store(
                x,
                ctx.evaluator
                    .evaluate_sample_with_de(dx, dy, ctx.use_periodicity, ctx.pixel_step),
            );
        }
    } else {
        ctx.evaluator.evaluate_row_with_aux(
            cols.len(),
            |i| x_coords[cols[i]],
            dy,
            ctx.use_periodicity,
            |i, result| store(cols[i], result),
        );
    }
}
