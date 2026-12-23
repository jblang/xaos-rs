// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/btrace.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/btraced.h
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

//! Queue-based boundary-tracing renderer modeled on XaoS's `src/engine/btrace.cpp`.
//!
//! Used for full-screen initial and reset frames: evaluates the outer border and traces
//! along iteration-count boundaries with a 4-neighbor frontier queue, then fills enclosed
//! uniform regions horizontally while linearly interpolating smooth escape fractions.

use std::collections::VecDeque;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::Mutex;

use crate::fractal::PixelEvaluator;
use crate::palette::FractalSample;
use crate::zoom::WorkerPool;

const STATE_UNKNOWN: u8 = 0;
const STATE_QUEUED: u8 = 1;
const STATE_CALCULATED: u8 = 2;

/// Reusable scratch slabs for [`render_boundary_trace_parallel`] avoiding per-reset allocations.
#[derive(Default)]
pub(crate) struct BtraceScratch {
    state: Vec<u8>,
    queues: Vec<Mutex<VecDeque<(usize, usize)>>>,
}

/// Traces and fills a single horizontal stripe (`width x stripe_height`).
/// Returns `(pixels_evaluated, pixels_filled, cancelled)`.
#[allow(clippy::too_many_arguments)]
fn trace_stripe(
    width: usize,
    stripe_height: usize,
    x_offsets: &[f64],
    stripe_y_offsets: &[f64],
    evaluator: &PixelEvaluator<'_>,
    use_periodicity: bool,
    samples: &mut [FractalSample],
    state: &mut [u8],
    queue: &mut VecDeque<(usize, usize)>,
    cancel: Option<&AtomicBool>,
) -> (usize, usize, bool) {
    if cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
        return (0, 0, true);
    }
    if width < 4 || stripe_height < 4 {
        let mut evaluated = 0usize;
        for (y, &dy) in stripe_y_offsets.iter().enumerate() {
            if cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
                return (evaluated, 0, true);
            }
            let row = &mut samples[y * width..(y + 1) * width];
            for (x, &dx) in x_offsets.iter().enumerate() {
                row[x] = evaluator.evaluate_sample(dx, dy, use_periodicity);
                evaluated += 1;
            }
        }
        return (evaluated, 0, false);
    }

    let cell_count = width * stripe_height;
    let state = &mut state[..cell_count];
    state.fill(STATE_UNKNOWN);
    queue.clear();
    let min_q = (width + stripe_height) * 4;
    if queue.capacity() < min_q {
        queue.reserve(min_q - queue.capacity());
    }
    let mut evaluated = 0usize;

    let eval_and_enqueue = |x: usize,
                            y: usize,
                            state: &mut [u8],
                            samples: &mut [FractalSample],
                            queue: &mut VecDeque<(usize, usize)>,
                            evaluated: &mut usize| {
        let idx = y * width + x;
        if state[idx] == STATE_CALCULATED {
            return;
        }
        samples[idx] =
            evaluator.evaluate_sample(x_offsets[x], stripe_y_offsets[y], use_periodicity);
        state[idx] = STATE_CALCULATED;
        *evaluated += 1;
        queue.push_back((x, y));
    };

    // Seed top and bottom borders of the stripe (and the real axis y == 0 when inside it,
    // matching XaoS's `ydiv` split to prevent enclosed islands from being erased).
    let mut seed_rows = [0usize, stripe_height - 1, 0usize];
    let mut seed_count = 2usize;
    if stripe_y_offsets[0] < 0.0 && stripe_y_offsets[stripe_height - 1] > 0.0 {
        let mut best_y = 0usize;
        let mut best_abs = stripe_y_offsets[0].abs();
        for (y, &dy) in stripe_y_offsets.iter().enumerate() {
            let a = dy.abs();
            if a < best_abs {
                best_abs = a;
                best_y = y;
            }
        }
        if best_y > 0 && best_y + 1 < stripe_height {
            seed_rows[2] = best_y;
            seed_count = 3;
        }
    }
    for &border_y in &seed_rows[..seed_count] {
        let dy = stripe_y_offsets[border_y];
        let row_off = border_y * width;
        let mut x = 0;
        while x + 4 <= width {
            let dx4 = [
                x_offsets[x],
                x_offsets[x + 1],
                x_offsets[x + 2],
                x_offsets[x + 3],
            ];
            let batch = evaluator.evaluate_4_samples(dx4, [dy; 4], use_periodicity);
            for (lane, &sample) in batch.iter().enumerate() {
                let idx = row_off + x + lane;
                samples[idx] = sample;
                state[idx] = STATE_CALCULATED;
                queue.push_back((x + lane, border_y));
            }
            evaluated += 4;
            x += 4;
        }
        while x < width {
            eval_and_enqueue(x, border_y, state, samples, queue, &mut evaluated);
            x += 1;
        }
    }

    // Seed left and right borders (4-wide vertical batches when `!use_periodicity`).
    if !use_periodicity && stripe_height >= 6 {
        let inner_end = stripe_height - 1;
        for &border_x in &[0usize, width - 1] {
            let dx = x_offsets[border_x];
            let mut y = 1usize;
            while y + 4 <= inner_end {
                let dy4 = [
                    stripe_y_offsets[y],
                    stripe_y_offsets[y + 1],
                    stripe_y_offsets[y + 2],
                    stripe_y_offsets[y + 3],
                ];
                let batch = evaluator.evaluate_4_samples([dx; 4], dy4, false);
                for (lane, &sample) in batch.iter().enumerate() {
                    let cy = y + lane;
                    let idx = cy * width + border_x;
                    samples[idx] = sample;
                    state[idx] = STATE_CALCULATED;
                    queue.push_back((border_x, cy));
                }
                evaluated += 4;
                y += 4;
            }
            while y < inner_end {
                eval_and_enqueue(border_x, y, state, samples, queue, &mut evaluated);
                y += 1;
            }
        }
    } else {
        for y in 1..(stripe_height - 1) {
            eval_and_enqueue(0, y, state, samples, queue, &mut evaluated);
            eval_and_enqueue(width - 1, y, state, samples, queue, &mut evaluated);
        }
    }

    // Trace boundaries: whenever a calculated sample differs in iteration count from any
    // calculated 4-neighbor, evaluate its uncalculated 8-neighbors to wrap the edge.
    let mut deferred_eval = [(0usize, 0usize); 9];
    let mut pops = 0u32;
    while let Some((x, y)) = queue.pop_front() {
        pops = pops.wrapping_add(1);
        if (pops & 255) == 0 && cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
            return (evaluated, 0, true);
        }
        let idx = y * width + x;
        let iter = samples[idx].iter;

        let differs =
            (x > 0 && state[idx - 1] == STATE_CALCULATED && samples[idx - 1].iter != iter)
                || (x + 1 < width
                    && state[idx + 1] == STATE_CALCULATED
                    && samples[idx + 1].iter != iter)
                || (y > 0
                    && state[idx - width] == STATE_CALCULATED
                    && samples[idx - width].iter != iter)
                || (y + 1 < stripe_height
                    && state[idx + width] == STATE_CALCULATED
                    && samples[idx + width].iter != iter);

        if !differs {
            continue;
        }

        let mut deferred_len = 0usize;
        let x_lo = x.saturating_sub(1);
        let x_hi = (x + 1).min(width - 1);
        let y_lo = y.saturating_sub(1);
        let y_hi = (y + 1).min(stripe_height - 1);

        for ny in y_lo..=y_hi {
            let row_off = ny * width;
            for nx in x_lo..=x_hi {
                let nidx = row_off + nx;
                if state[nidx] == STATE_UNKNOWN {
                    state[nidx] = STATE_QUEUED;
                    deferred_eval[deferred_len] = (nx, ny);
                    deferred_len += 1;
                }
            }
        }

        let mut i = 0;
        while i + 4 <= deferred_len {
            let p0 = deferred_eval[i];
            let p1 = deferred_eval[i + 1];
            let p2 = deferred_eval[i + 2];
            let p3 = deferred_eval[i + 3];
            let batch = evaluator.evaluate_4_samples(
                [
                    x_offsets[p0.0],
                    x_offsets[p1.0],
                    x_offsets[p2.0],
                    x_offsets[p3.0],
                ],
                [
                    stripe_y_offsets[p0.1],
                    stripe_y_offsets[p1.1],
                    stripe_y_offsets[p2.1],
                    stripe_y_offsets[p3.1],
                ],
                use_periodicity,
            );
            for (lane, &(nx, ny)) in deferred_eval[i..i + 4].iter().enumerate() {
                let nidx = ny * width + nx;
                samples[nidx] = batch[lane];
                state[nidx] = STATE_CALCULATED;
                queue.push_back((nx, ny));
            }
            evaluated += 4;
            i += 4;
        }
        let rem = deferred_len - i;
        if rem >= 2 && !use_periodicity {
            let p0 = deferred_eval[i];
            let mut dx4 = [x_offsets[p0.0]; 4];
            let mut dy4 = [stripe_y_offsets[p0.1]; 4];
            for lane in 1..rem {
                let p = deferred_eval[i + lane];
                dx4[lane] = x_offsets[p.0];
                dy4[lane] = stripe_y_offsets[p.1];
            }
            let batch = evaluator.evaluate_4_samples(dx4, dy4, false);
            for (lane, &(nx, ny)) in deferred_eval[i..deferred_len].iter().enumerate() {
                let nidx = ny * width + nx;
                samples[nidx] = batch[lane];
                state[nidx] = STATE_CALCULATED;
                queue.push_back((nx, ny));
            }
            evaluated += rem;
        } else {
            while i < deferred_len {
                let (nx, ny) = deferred_eval[i];
                let nidx = ny * width + nx;
                samples[nidx] =
                    evaluator.evaluate_sample(x_offsets[nx], stripe_y_offsets[ny], use_periodicity);
                state[nidx] = STATE_CALCULATED;
                queue.push_back((nx, ny));
                evaluated += 1;
                i += 1;
            }
        }
    }

    // Fill enclosed monochromatic iteration bands left-to-right, linearly interpolating
    // `smooth_frac` between matching exterior endpoints so smooth gradients stay seamless.
    let mut filled = 0usize;
    for (y, &dy) in stripe_y_offsets.iter().enumerate() {
        let row_off = y * width;
        let mut x = 1usize;
        while x < width {
            if state[row_off + x] == STATE_CALCULATED {
                x += 1;
                continue;
            }
            let run_start = x;
            while x < width && state[row_off + x] != STATE_CALCULATED {
                x += 1;
            }
            let run_end = x;
            let left = samples[row_off + run_start - 1];
            let right = (run_end < width).then(|| samples[row_off + run_end]);

            if left.is_interior() {
                samples[row_off + run_start..row_off + run_end].fill(left);
                filled += run_end - run_start;
            } else if left.iter <= 16
                && (run_end - run_start >= 8 || right.is_none_or(|r| r.iter != left.iter))
            {
                // Evaluate wide or unmatched shallow exterior spans directly (4-wide SIMD)
                // to avoid horizontal smooth-gradient streaking across curved outer bands.
                let mut k = run_start;
                while k + 4 <= run_end {
                    let dx4 = [
                        x_offsets[k],
                        x_offsets[k + 1],
                        x_offsets[k + 2],
                        x_offsets[k + 3],
                    ];
                    let batch = evaluator.evaluate_4_samples(dx4, [dy; 4], use_periodicity);
                    samples[row_off + k..row_off + k + 4].copy_from_slice(&batch);
                    evaluated += 4;
                    k += 4;
                }
                while k < run_end {
                    samples[row_off + k] =
                        evaluator.evaluate_sample(x_offsets[k], dy, use_periodicity);
                    evaluated += 1;
                    k += 1;
                }
            } else if right.is_some_and(|r| r.iter == left.iter) {
                let r_frac = right.unwrap().smooth_frac;
                let l_frac = left.smooth_frac;
                let inv_span = 1.0 / (run_end - run_start + 1) as f32;
                for k in run_start..run_end {
                    let t = (k - run_start + 1) as f32 * inv_span;
                    samples[row_off + k] = FractalSample {
                        iter: left.iter,
                        smooth_frac: l_frac + (r_frac - l_frac) * t,
                    };
                }
                filled += run_end - run_start;
            } else {
                samples[row_off + run_start..row_off + run_end].fill(left);
                filled += run_end - run_start;
            }
        }
    }

    (evaluated, filled, false)
}

#[allow(clippy::too_many_arguments)]
fn render_boundary_trace_inner(
    width: usize,
    height: usize,
    x_offsets: &[f64],
    y_offsets: &[f64],
    symmetric_y: bool,
    evaluator: &PixelEvaluator<'_>,
    use_periodicity: bool,
    samples: &mut [FractalSample],
    scratch: &mut BtraceScratch,
    pool: Option<&WorkerPool>,
    cancel: Option<&AtomicBool>,
) -> (usize, usize, usize, bool) {
    if width == 0 || height == 0 {
        return (0, 0, 0, false);
    }
    if cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
        return (0, 0, 0, true);
    }

    // When vertically symmetric around y = 0, trace only the top half including the axis row.
    let trace_height = if symmetric_y {
        (height / 2) + 1
    } else {
        height
    };
    let trace_height = trace_height.min(height);
    let trace_len = trace_height * width;
    if scratch.state.len() < trace_len {
        scratch.state.resize(trace_len, STATE_UNKNOWN);
    }

    let (mut evaluated, mut filled, cancelled) =
        if let Some(pool) = pool.filter(|p| p.num_threads() > 1 && trace_height >= 64) {
            let num_stripes = (pool.num_threads() * 2).min(trace_height / 32).max(2);
            while scratch.queues.len() < num_stripes {
                scratch.queues.push(Mutex::new(VecDeque::new()));
            }
            let rows_per_stripe = trace_height.div_ceil(num_stripes);
            let eval_total = AtomicUsize::new(0);
            let fill_total = AtomicUsize::new(0);
            let hit_cancel = AtomicBool::new(false);
            let queues = &scratch.queues[..num_stripes];

            pool.par_zip_chunks_mut(
                &mut samples[..trace_len],
                &mut scratch.state[..trace_len],
                rows_per_stripe * width,
                |stripe_idx, stripe_samples, stripe_state| {
                    let y0 = stripe_idx * rows_per_stripe;
                    let sh = stripe_samples.len() / width;
                    let mut queue = queues[stripe_idx].lock().unwrap_or_else(|e| e.into_inner());
                    let (ev, fi, cxl) = trace_stripe(
                        width,
                        sh,
                        x_offsets,
                        &y_offsets[y0..y0 + sh],
                        evaluator,
                        use_periodicity,
                        stripe_samples,
                        stripe_state,
                        &mut queue,
                        cancel,
                    );
                    if ev > 0 {
                        eval_total.fetch_add(ev, Ordering::Relaxed);
                    }
                    if fi > 0 {
                        fill_total.fetch_add(fi, Ordering::Relaxed);
                    }
                    if cxl {
                        hit_cancel.store(true, Ordering::Relaxed);
                    }
                },
            );

            (
                eval_total.load(Ordering::Relaxed),
                fill_total.load(Ordering::Relaxed),
                hit_cancel.load(Ordering::Relaxed),
            )
        } else {
            if scratch.queues.is_empty() {
                scratch.queues.push(Mutex::new(VecDeque::new()));
            }
            let mut queue = scratch.queues[0].lock().unwrap_or_else(|e| e.into_inner());
            trace_stripe(
                width,
                trace_height,
                x_offsets,
                &y_offsets[..trace_height],
                evaluator,
                use_periodicity,
                &mut samples[..trace_len],
                &mut scratch.state[..trace_len],
                &mut queue,
                cancel,
            )
        };

    if cancelled {
        return (evaluated, filled, 0, true);
    }

    // Mirror bottom half from top half when symmetric around y = 0.
    let mut mirrored_rows = 0usize;
    if symmetric_y {
        for dst_y in trace_height..height {
            let src_y = height - dst_y;
            if src_y < trace_height {
                let src_off = src_y * width;
                let dst_off = dst_y * width;
                samples.copy_within(src_off..src_off + width, dst_off);
                mirrored_rows += 1;
                filled += width;
            } else {
                let dy = y_offsets[dst_y];
                for x in 0..width {
                    samples[dst_y * width + x] =
                        evaluator.evaluate_sample(x_offsets[x], dy, use_periodicity);
                    evaluated += 1;
                }
            }
        }
    }

    (evaluated, filled, mirrored_rows, false)
}

/// Renders the entire `width x height` frame using boundary tracing into `samples`.
///
/// Returns `(pixels_evaluated, pixels_filled, rows_mirrored)`.
#[allow(clippy::too_many_arguments)]
pub fn render_boundary_trace(
    width: usize,
    height: usize,
    x_offsets: &[f64],
    y_offsets: &[f64],
    symmetric_y: bool,
    evaluator: &PixelEvaluator<'_>,
    use_periodicity: bool,
    samples: &mut [FractalSample],
) -> (usize, usize, usize) {
    let mut scratch = BtraceScratch::default();
    let (ev, fi, mi, _) = render_boundary_trace_inner(
        width,
        height,
        x_offsets,
        y_offsets,
        symmetric_y,
        evaluator,
        use_periodicity,
        samples,
        &mut scratch,
        None,
        None,
    );
    (ev, fi, mi)
}

/// Parallel striped variant of [`render_boundary_trace`] backed by `pool` with cooperative
/// cancellation and reusable scratch slabs.
///
/// Returns `(pixels_evaluated, pixels_filled, rows_mirrored, cancelled)`.
#[allow(clippy::too_many_arguments)]
pub(crate) fn render_boundary_trace_parallel(
    width: usize,
    height: usize,
    x_offsets: &[f64],
    y_offsets: &[f64],
    symmetric_y: bool,
    evaluator: &PixelEvaluator<'_>,
    use_periodicity: bool,
    samples: &mut [FractalSample],
    scratch: &mut BtraceScratch,
    pool: &WorkerPool,
    cancel: Option<&AtomicBool>,
) -> (usize, usize, usize, bool) {
    render_boundary_trace_inner(
        width,
        height,
        x_offsets,
        y_offsets,
        symmetric_y,
        evaluator,
        use_periodicity,
        samples,
        scratch,
        Some(pool),
        cancel,
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::fractal::{MandelbrotConfig, MandelbrotEvaluator};
    use crate::viewport::Viewport;

    #[test]
    fn boundary_trace_matches_brute_force_and_skips_pixels() {
        let width = 160;
        let height = 120;
        let config = MandelbrotConfig {
            max_iterations: 200,
            bailout_radius_sq: 4.0,
            use_periodicity: false,
        };
        let rect = Viewport::mandelbrot_default().complex_rect(width, height);
        let x_step = rect.width() / width as f64;
        let y_step = rect.height() / height as f64;
        let x_offsets: Vec<f64> = (0..width)
            .map(|x| -rect.half_width + x as f64 * x_step)
            .collect();
        let y_offsets: Vec<f64> = (0..height)
            .map(|y| -rect.half_height + y as f64 * y_step)
            .collect();

        let eval = PixelEvaluator::Standard {
            evaluator: crate::fractal::FormulaEvaluator::MandelFast(
                MandelbrotEvaluator::new(config, 0.0),
            ),
            origin_x: rect.origin_x.to_f64(),
            origin_y: rect.origin_y.to_f64(),
            plane: crate::fractal::PlaneTransform::Mu,
        };

        let mut btrace_buf = vec![FractalSample::default(); width * height];
        let (evaluated, filled, mirrored) = render_boundary_trace(
            width,
            height,
            &x_offsets,
            &y_offsets,
            true,
            &eval,
            false,
            &mut btrace_buf,
        );

        assert!(
            filled > 0,
            "expected boundary trace to fill interior/exterior pixels"
        );
        assert!(mirrored > 0, "expected symmetry mirroring");
        assert!(
            evaluated < width * height / 2,
            "expected < 50% evaluated pixels, got {evaluated}/{}",
            width * height
        );

        // Compare against brute force (using same exact symmetry pairing for bottom half).
        let mut ref_buf = vec![FractalSample::default(); width * height];
        for y in 0..=(height / 2) {
            for x in 0..width {
                ref_buf[y * width + x] = eval.evaluate_sample(x_offsets[x], y_offsets[y], false);
            }
        }
        for dst_y in (height / 2 + 1)..height {
            let src_y = height - dst_y;
            ref_buf.copy_within(src_y * width..(src_y + 1) * width, dst_y * width);
        }

        let mismatches = btrace_buf
            .iter()
            .zip(ref_buf.iter())
            .filter(|(a, b)| a.iter != b.iter)
            .count();
        assert!(
            mismatches <= 2,
            "boundary trace had {mismatches} mismatched pixels out of {}",
            width * height
        );
    }

    #[test]
    fn parallel_boundary_trace_matches_brute_force() {
        let width = 160;
        let height = 160;
        let config = MandelbrotConfig {
            max_iterations: 200,
            bailout_radius_sq: 4.0,
            use_periodicity: false,
        };
        let rect = Viewport::mandelbrot_default().complex_rect(width, height);
        let x_step = rect.width() / width as f64;
        let y_step = rect.height() / height as f64;
        let x_offsets: Vec<f64> = (0..width)
            .map(|x| -rect.half_width + x as f64 * x_step)
            .collect();
        let y_offsets: Vec<f64> = (0..height)
            .map(|y| -rect.half_height + y as f64 * y_step)
            .collect();

        let eval = PixelEvaluator::Standard {
            evaluator: crate::fractal::FormulaEvaluator::MandelFast(
                MandelbrotEvaluator::new(config, 0.0),
            ),
            origin_x: rect.origin_x.to_f64(),
            origin_y: rect.origin_y.to_f64(),
            plane: crate::fractal::PlaneTransform::Mu,
        };

        let pool = WorkerPool::new(4);
        let mut scratch = BtraceScratch::default();
        let mut btrace_buf = vec![FractalSample::default(); width * height];
        let (evaluated, filled, mirrored, cancelled) = render_boundary_trace_parallel(
            width,
            height,
            &x_offsets,
            &y_offsets,
            true,
            &eval,
            false,
            &mut btrace_buf,
            &mut scratch,
            &pool,
            None,
        );
        assert!(!cancelled);

        assert!(filled > 0);
        assert!(mirrored > 0);
        assert!(
            evaluated < width * height / 2,
            "expected < 50% evaluated pixels, got {evaluated}/{}",
            width * height
        );

        let mut ref_buf = vec![FractalSample::default(); width * height];
        for y in 0..=(height / 2) {
            for x in 0..width {
                ref_buf[y * width + x] = eval.evaluate_sample(x_offsets[x], y_offsets[y], false);
            }
        }
        for dst_y in (height / 2 + 1)..height {
            let src_y = height - dst_y;
            ref_buf.copy_within(src_y * width..(src_y + 1) * width, dst_y * width);
        }

        let mismatches = btrace_buf
            .iter()
            .zip(ref_buf.iter())
            .filter(|(a, b)| a.iter != b.iter)
            .count();
        assert!(
            mismatches <= 2,
            "parallel boundary trace had {mismatches} mismatched pixels out of {}",
            width * height
        );
    }
}
