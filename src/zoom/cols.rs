//! Column evaluation and row-major multi-column sweeping with cross-row 4-wide SIMD batching.

use crate::mandelbrot::PixelEvaluator;
use crate::palette::TrueColor;

use super::dp::AxisPlan;
use super::rows::find_symmetric_neighbors;
use super::{FrameStats, RenderPassCtx};

/// Calculates a single column with symmetric 7-neighbor solid guessing, O(1) clean-row
/// lookup, and short-circuit `row[lx] == row[rx]` cache-line-friendly check.
pub(super) fn calculate_column(
    ctx: RenderPassCtx<'_>,
    col_x: usize,
    pixels: &mut [TrueColor],
    x_plan: &mut AxisPlan,
    y_plan: &AxisPlan,
    clean_ys: &[usize],
    stats: &mut FrameStats,
) {
    let width = ctx.width;
    let x_coord = x_plan.coords[col_x];
    let interior = ctx.evaluator.interior();
    let (left_x, right_x) =
        find_symmetric_neighbors(col_x, width, &x_plan.needs_pixels, ctx.guess_range);

    if let (Some(lx), Some(rx)) = (left_x, right_x) {
        let n_clean = clean_ys.len();
        for ci in 0..n_clean {
            let y = clean_ys[ci];
            let row_off = y * width;

            if ci > 0 && ci + 1 < n_clean {
                // Short-circuit on same row (already in L1 cache line) before touching up/down rows.
                let p_l = pixels[row_off + lx];
                let p_r = pixels[row_off + rx];
                let up_off = clean_ys[ci - 1] * width;
                let down_off = clean_ys[ci + 1] * width;

                if p_l == p_r {
                    let p_ul = pixels[up_off + lx];
                    let p_ur = pixels[up_off + rx];
                    let p_u = pixels[up_off + col_x];
                    let p_dl = pixels[down_off + lx];
                    let p_dr = pixels[down_off + rx];

                    if p_r == p_ul && p_r == p_ur && p_r == p_u && p_r == p_dl && p_r == p_dr {
                        pixels[row_off + col_x] = p_r;
                        stats.pixels_solid_guessed += 1;
                        continue;
                    }
                }

                let check_peri = ctx.use_periodicity
                    && (p_l == interior
                        || p_r == interior
                        || pixels[up_off + lx] == interior
                        || pixels[up_off + rx] == interior
                        || pixels[up_off + col_x] == interior
                        || pixels[down_off + lx] == interior
                        || pixels[down_off + rx] == interior);
                pixels[row_off + col_x] =
                    ctx.evaluator
                        .evaluate_pixel(x_coord, y_plan.coords[y], check_peri);
                stats.pixels_evaluated += 1;
            } else {
                pixels[row_off + col_x] =
                    ctx.evaluator
                        .evaluate_pixel(x_coord, y_plan.coords[y], ctx.use_periodicity);
                stats.pixels_evaluated += 1;
            }
        }
    } else {
        for &y in clean_ys {
            pixels[y * width + col_x] =
                ctx.evaluator
                    .evaluate_pixel(x_coord, y_plan.coords[y], ctx.use_periodicity);
            stats.pixels_evaluated += 1;
        }
    }

    x_plan.needs_calc[col_x] = false;
    x_plan.needs_pixels[col_x] = false;
}

/// Column task descriptor precomputing symmetric horizontal neighbors once per sweep.
#[derive(Clone, Copy)]
struct ColSpec {
    col_x: usize,
    left_x: Option<usize>,
    right_x: Option<usize>,
}

/// Small 4-lane cross-row stack batcher for row-major column sweeping.
struct ColBatch {
    local_ci: [usize; 4],
    col: [usize; 4],
    dx: [f64; 4],
    dy: [f64; 4],
    len: usize,
}

impl ColBatch {
    #[inline(always)]
    fn new() -> Self {
        Self {
            local_ci: [0; 4],
            col: [0; 4],
            dx: [0.0; 4],
            dy: [0.0; 4],
            len: 0,
        }
    }

    #[inline(always)]
    fn flush_if_contains(
        &mut self,
        target_ci: usize,
        target_col: usize,
        out: &mut [TrueColor],
        num_cols: usize,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        for lane in 0..self.len {
            if self.local_ci[lane] == target_ci && self.col[lane] == target_col {
                return self.flush(out, num_cols, check_peri, evaluator);
            }
        }
        0
    }

    #[allow(clippy::too_many_arguments)]
    #[inline(always)]
    fn push(
        &mut self,
        local_ci: usize,
        col: usize,
        dx: f64,
        dy: f64,
        out: &mut [TrueColor],
        num_cols: usize,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        self.local_ci[self.len] = local_ci;
        self.col[self.len] = col;
        self.dx[self.len] = dx;
        self.dy[self.len] = dy;
        self.len += 1;
        if self.len == 4 {
            self.flush(out, num_cols, check_peri, evaluator)
        } else {
            0
        }
    }

    #[inline(always)]
    fn flush(
        &mut self,
        out: &mut [TrueColor],
        num_cols: usize,
        check_peri: bool,
        evaluator: &PixelEvaluator<'_>,
    ) -> usize {
        let n = self.len;
        if n == 0 {
            return 0;
        }
        if n == 4 {
            let colors = evaluator.evaluate_4_pixels(self.dx, self.dy, check_peri);
            for lane in 0..4 {
                out[self.local_ci[lane] * num_cols + self.col[lane]] = colors[lane];
            }
        } else {
            for lane in 0..n {
                out[self.local_ci[lane] * num_cols + self.col[lane]] =
                    evaluator.evaluate_pixel(self.dx[lane], self.dy[lane], check_peri);
            }
        }
        self.len = 0;
        n
    }
}

/// Sweeps `clean_ys` in **row-major** order to calculate one or more pending columns at once,
/// keeping `up_row`, `curr_row`, and `down_row` hot in L1 cache and batching unguessed pixels
/// 4-wide via SIMD (including across rows when `col_specs.len() < 4`).
#[allow(clippy::too_many_arguments)]
fn calculate_columns_row_major_band(
    band_start: usize,
    band_end: usize,
    width: usize,
    pixels: &[TrueColor],
    col_specs: &[ColSpec],
    x_coords: &[f64],
    y_coords: &[f64],
    clean_ys: &[usize],
    use_periodicity: bool,
    interior: TrueColor,
    evaluator: &PixelEvaluator<'_>,
) -> (Vec<TrueColor>, usize, usize) {
    let band_len = band_end - band_start;
    let num_cols = col_specs.len();
    let mut out = vec![0u32; band_len * num_cols];
    let mut evaluated = 0usize;
    let mut guessed = 0usize;
    let n_clean = clean_ys.len();
    let mut batch = ColBatch::new();
    let mut peri = ColBatch::new();

    for ci in band_start..band_end {
        let local_ci = ci - band_start;
        let row_out_base = local_ci * num_cols;
        let y = clean_ys[ci];
        let dy = y_coords[y];
        let row_off = y * width;
        let curr_row = &pixels[row_off..row_off + width];
        let has_vert = ci > 0 && ci + 1 < n_clean;
        let up_row = has_vert.then(|| &pixels[clean_ys[ci - 1] * width..][..width]);
        let down_row = has_vert.then(|| &pixels[clean_ys[ci + 1] * width..][..width]);

        for (col_idx, spec) in col_specs.iter().enumerate() {
            let x = spec.col_x;
            let dx = x_coords[x];

            if let (Some(lx), Some(rx), Some(up), Some(down)) =
                (spec.left_x, spec.right_x, up_row, down_row)
            {
                let p_l = curr_row[lx];
                let p_r = curr_row[rx];
                let resolve_up = |out: &mut [TrueColor],
                                  batch: &mut ColBatch,
                                  peri: &mut ColBatch,
                                  evaluated: &mut usize| {
                    if local_ci > 0 {
                        let prev_ci = local_ci - 1;
                        *evaluated += batch
                            .flush_if_contains(prev_ci, col_idx, out, num_cols, false, evaluator);
                        *evaluated += peri
                            .flush_if_contains(prev_ci, col_idx, out, num_cols, true, evaluator);
                        out[prev_ci * num_cols + col_idx]
                    } else {
                        up[x]
                    }
                };

                if p_l == p_r
                    && p_r == up[lx]
                    && p_r == up[rx]
                    && p_r == down[lx]
                    && p_r == down[rx]
                {
                    let p_u = resolve_up(&mut out, &mut batch, &mut peri, &mut evaluated);
                    if p_u == p_r {
                        out[row_out_base + col_idx] = p_r;
                        guessed += 1;
                        continue;
                    }
                }

                let need_peri = use_periodicity
                    && (p_l == interior
                        || p_r == interior
                        || up[lx] == interior
                        || up[rx] == interior
                        || down[lx] == interior
                        || down[rx] == interior
                        || resolve_up(&mut out, &mut batch, &mut peri, &mut evaluated) == interior);

                if need_peri {
                    evaluated += peri.push(
                        local_ci, col_idx, dx, dy, &mut out, num_cols, true, evaluator,
                    );
                } else {
                    evaluated += batch.push(
                        local_ci, col_idx, dx, dy, &mut out, num_cols, false, evaluator,
                    );
                }
            } else if use_periodicity {
                evaluated += peri.push(
                    local_ci, col_idx, dx, dy, &mut out, num_cols, true, evaluator,
                );
            } else {
                evaluated += batch.push(
                    local_ci, col_idx, dx, dy, &mut out, num_cols, false, evaluator,
                );
            }
        }
    }

    evaluated += batch.flush(&mut out, num_cols, false, evaluator);
    evaluated += peri.flush(&mut out, num_cols, true, evaluator);

    (out, evaluated, guessed)
}

pub(super) fn calculate_columns_batch(
    ctx: RenderPassCtx<'_>,
    col_indices: &[usize],
    pixels: &mut [TrueColor],
    x_plan: &mut AxisPlan,
    y_plan: &AxisPlan,
    clean_ys: &[usize],
    stats: &mut FrameStats,
) {
    if col_indices.is_empty() {
        return;
    }

    if clean_ys.len() < 64 {
        for &col_x in col_indices {
            if x_plan.needs_calc[col_x] {
                x_plan.needs_pixels[col_x] = false;
                calculate_column(ctx, col_x, pixels, x_plan, y_plan, clean_ys, stats);
            }
        }
        return;
    }

    let width = ctx.width;
    let specs: Vec<ColSpec> = col_indices
        .iter()
        .map(|&col_x| {
            let (left_x, right_x) =
                find_symmetric_neighbors(col_x, width, &x_plan.needs_pixels, ctx.guess_range);
            ColSpec {
                col_x,
                left_x,
                right_x,
            }
        })
        .collect();

    let n_clean = clean_ys.len();
    let interior = ctx.evaluator.interior();
    let use_parallel = ctx.num_threads > 1
        && n_clean >= 128
        && (specs.len() >= 8 || (!specs.is_empty() && ctx.max_iterations >= 1500));

    let scatter = |start: usize,
                   end: usize,
                   buf: &[TrueColor],
                   ev: usize,
                   gu: usize,
                   pixels: &mut [TrueColor],
                   stats: &mut FrameStats| {
        let num_cols = specs.len();
        stats.pixels_evaluated += ev;
        stats.pixels_solid_guessed += gu;
        for ci in start..end {
            let row_off = clean_ys[ci] * width;
            let src_row = &buf[(ci - start) * num_cols..(ci - start + 1) * num_cols];
            for (col_idx, spec) in specs.iter().enumerate() {
                pixels[row_off + spec.col_x] = src_row[col_idx];
            }
        }
    };

    if use_parallel {
        let threads = ctx.num_threads.min(n_clean / 32).max(1);
        let band_size = (n_clean + threads - 1) / threads;
        let x_coords = &x_plan.coords;
        let y_coords = &y_plan.coords;
        let pixels_ro: &[TrueColor] = pixels;
        let specs_ref = &specs;

        let results: Vec<_> = std::thread::scope(|scope| {
            let mut handles = Vec::with_capacity(threads);
            let mut start = 0;
            while start < n_clean {
                let end = (start + band_size).min(n_clean);
                handles.push(scope.spawn(move || {
                    let (buf, ev, gu) = calculate_columns_row_major_band(
                        start,
                        end,
                        width,
                        pixels_ro,
                        specs_ref,
                        x_coords,
                        y_coords,
                        clean_ys,
                        ctx.use_periodicity,
                        interior,
                        ctx.evaluator,
                    );
                    (start, end, buf, ev, gu)
                }));
                start = end;
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });

        for (start, end, buf, ev, gu) in results {
            scatter(start, end, &buf, ev, gu, pixels, stats);
        }
    } else {
        let (buf, ev, gu) = calculate_columns_row_major_band(
            0,
            n_clean,
            width,
            pixels,
            &specs,
            &x_plan.coords,
            &y_plan.coords,
            clean_ys,
            ctx.use_periodicity,
            interior,
            ctx.evaluator,
        );
        scatter(0, n_clean, &buf, ev, gu, pixels, stats);
    }

    for spec in specs {
        x_plan.needs_calc[spec.col_x] = false;
        x_plan.needs_pixels[spec.col_x] = false;
    }
}
