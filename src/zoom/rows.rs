//! Row evaluation with O(1) clean-neighbor lookups, short-circuit solid guessing,
//! 4-wide SIMD batching, and horizontal tiling for low-row-count deep-zoom passes.

use crate::mandelbrot::PixelEvaluator;
use crate::palette::TrueColor;

use super::dp::AxisPlan;
use super::{FrameStats, RenderPassCtx};

/// Small 4-lane stack batcher for row pixel evaluation.
struct RowBatch {
    slots: [usize; 4],
    dx: [f64; 4],
    len: usize,
}

impl RowBatch {
    #[inline(always)]
    fn new() -> Self {
        Self {
            slots: [0; 4],
            dx: [0.0; 4],
            len: 0,
        }
    }

    #[inline(always)]
    fn flush_if_last(
        &mut self,
        slot: usize,
        out: &mut [TrueColor],
        y: f64,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        if self.len > 0 && self.slots[self.len - 1] == slot {
            self.flush(out, y, check_peri, evaluator)
        } else {
            0
        }
    }

    #[inline(always)]
    fn push(
        &mut self,
        slot: usize,
        dx: f64,
        out: &mut [TrueColor],
        y: f64,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        self.slots[self.len] = slot;
        self.dx[self.len] = dx;
        self.len += 1;
        if self.len == 4 {
            self.flush(out, y, check_peri, evaluator)
        } else {
            0
        }
    }

    #[inline(always)]
    fn flush(
        &mut self,
        out: &mut [TrueColor],
        y: f64,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        let n = self.len;
        if n == 0 {
            return 0;
        }
        if n == 4 {
            let colors = evaluator.evaluate_4_pixels(self.dx, [y; 4], check_peri);
            for lane in 0..4 {
                out[self.slots[lane]] = colors[lane];
            }
        } else {
            for lane in 0..n {
                out[self.slots[lane]] = evaluator.evaluate_pixel(self.dx[lane], y, check_peri);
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
fn compute_row_pixels_inner<const TILE_LOCAL: bool>(
    y_coord: f64,
    x_coords: &[f64],
    clean_xs: &[usize],
    ci_start: usize,
    ci_end: usize,
    up_row: Option<&[TrueColor]>,
    down_row: Option<&[TrueColor]>,
    out: &mut [TrueColor],
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
) -> (usize, usize) {
    let interior = evaluator.interior();
    let mut evaluated = 0usize;
    let mut guessed = 0usize;
    let mut batch = RowBatch::new();
    let mut peri = RowBatch::new();

    if let (Some(up), Some(down)) = (up_row, down_row) {
        let n_clean = clean_xs.len();
        for ci in ci_start..ci_end {
            let x = clean_xs[ci];
            let dx = x_coords[x];
            let slot = if TILE_LOCAL { ci - ci_start } else { x };

            if ci > ci_start && ci + 1 < n_clean {
                // Short-circuit: compare `up[x] == down[x]` before touching left/right neighbors.
                let p_u = up[x];
                let p_d = down[x];
                let lx = clean_xs[ci - 1];
                let rx = clean_xs[ci + 1];
                let prev_slot = if TILE_LOCAL { ci - ci_start - 1 } else { lx };

                if p_u == p_d
                    && p_d == up[lx]
                    && p_d == up[rx]
                    && p_d == down[lx]
                    && p_d == down[rx]
                {
                    evaluated += batch.flush_if_last(prev_slot, out, y_coord, false, evaluator);
                    evaluated +=
                        peri.flush_if_last(prev_slot, out, y_coord, use_periodicity, evaluator);
                    if out[prev_slot] == p_d {
                        out[slot] = p_d;
                        guessed += 1;
                        continue;
                    }
                }

                let need_peri = use_periodicity
                    && (p_u == interior
                        || p_d == interior
                        || up[lx] == interior
                        || up[rx] == interior
                        || down[lx] == interior
                        || down[rx] == interior
                        || {
                            evaluated +=
                                batch.flush_if_last(prev_slot, out, y_coord, false, evaluator);
                            evaluated += peri.flush_if_last(
                                prev_slot,
                                out,
                                y_coord,
                                use_periodicity,
                                evaluator,
                            );
                            out[prev_slot] == interior
                        });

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
        for ci in ci_start..ci_end {
            let x = clean_xs[ci];
            let slot = if TILE_LOCAL { ci - ci_start } else { x };
            evaluated += batch.push(slot, x_coords[x], out, y_coord, use_periodicity, evaluator);
        }
    }

    evaluated += batch.flush(out, y_coord, up_row.is_none() && use_periodicity, evaluator);
    evaluated += peri.flush(out, y_coord, use_periodicity, evaluator);

    (evaluated, guessed)
}

/// Evaluates a single row into `curr_row` using O(1) clean-neighbor lookups, short-circuit
/// cache-line-friendly solid guessing, and 4-wide SIMD batching.
///
/// Reads `up_row` and `down_row` immutably, making it directly parallelizable across rows!
#[allow(clippy::too_many_arguments)]
pub(super) fn compute_row_pixels(
    y_coord: f64,
    x_coords: &[f64],
    clean_xs: &[usize],
    up_row: Option<&[TrueColor]>,
    down_row: Option<&[TrueColor]>,
    curr_row: &mut [TrueColor],
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
) -> (usize, usize) {
    compute_row_pixels_inner::<false>(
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

/// Evaluates a horizontal slice `clean_xs[ci_start..ci_end]` of a single row into a compact
/// buffer of length `ci_end - ci_start` for multi-core tiling on low-row-count deep zooms.
#[allow(clippy::too_many_arguments)]
pub(super) fn compute_row_pixels_tile(
    y_coord: f64,
    x_coords: &[f64],
    clean_xs: &[usize],
    ci_start: usize,
    ci_end: usize,
    up_row: Option<&[TrueColor]>,
    down_row: Option<&[TrueColor]>,
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
) -> (Vec<TrueColor>, usize, usize) {
    let mut out = vec![0u32; ci_end - ci_start];
    let (ev, gu) = compute_row_pixels_inner::<true>(
        y_coord,
        x_coords,
        clean_xs,
        ci_start,
        ci_end,
        up_row,
        down_row,
        &mut out,
        use_periodicity,
        evaluator,
    );
    (out, ev, gu)
}

#[inline(always)]
pub(super) fn find_symmetric_neighbors(
    idx: usize,
    limit: usize,
    needs_pixels: &[bool],
    guess_range: usize,
) -> (Option<usize>, Option<usize>) {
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
    pixels: &mut [TrueColor],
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
        let (above_all, curr_and_below) = pixels.split_at_mut(curr_start);
        let (curr_row, below_all) = curr_and_below.split_at_mut(width);
        let up_row = &above_all[uy * width..(uy + 1) * width];
        let down_off = dy * width - down_start;
        let down_row = &below_all[down_off..down_off + width];
        compute_row_pixels(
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
        let curr_row = &mut pixels[row_y * width..(row_y + 1) * width];
        compute_row_pixels(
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
