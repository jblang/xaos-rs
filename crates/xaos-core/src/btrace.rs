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
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/btrace.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/btraced.h
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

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
const STATE_CALCULATED: u8 = 1;

/// Reusable scratch slabs for [`render_boundary_trace_parallel`] avoiding per-reset allocations.
#[derive(Default)]
pub(crate) struct BtraceScratch {
    state: Vec<u8>,
    queues: Vec<Mutex<VecDeque<(usize, usize)>>>,
}

/// One horizontal stripe of the frame, with its scratch memory.
struct Stripe<'a> {
    width: usize,
    x_offsets: &'a [f64],
    y_offsets: &'a [f64],
    evaluator: &'a PixelEvaluator<'a>,
    use_periodicity: bool,
    samples: &'a mut [FractalSample],
    state: &'a mut [u8],
    queue: &'a mut VecDeque<(usize, usize)>,
    cancel: Option<&'a AtomicBool>,
    evaluated: usize,
}

impl Stripe<'_> {
    fn is_cancelled(&self) -> bool {
        self.cancel.is_some_and(|c| c.load(Ordering::Relaxed))
    }

    /// Calculates the samples at `points`, four at a time.
    #[inline(always)]
    fn evaluate(&mut self, points: impl IntoIterator<Item = (usize, usize)>) {
        let mut points = points.into_iter();
        while let Some(first) = points.next() {
            let mut group = [first; 4];
            let mut len = 1;
            while len < 4 {
                let Some(point) = points.next() else { break };
                group[len] = point;
                len += 1;
            }
            let x = group.map(|(x, _)| self.x_offsets[x]);
            let y = group.map(|(_, y)| self.y_offsets[y]);
            // Repeating the first point to fill a group costs nothing, except with cycle
            // detection, where a repeating orbit ends the four-point loop for all.
            let batch = if len == 4 || (len > 1 && !self.use_periodicity) {
                self.evaluator
                    .evaluate_4_samples(x, y, self.use_periodicity)
            } else {
                std::array::from_fn(|lane| {
                    if lane < len {
                        self.evaluator
                            .evaluate_sample(x[lane], y[lane], self.use_periodicity)
                    } else {
                        FractalSample::default()
                    }
                })
            };
            for (&(x, y), sample) in group[..len].iter().zip(batch) {
                self.samples[y * self.width + x] = sample;
                self.state[y * self.width + x] = STATE_CALCULATED;
            }
            self.evaluated += len;
        }
    }

    /// Calculates the samples at `points` and queues them for tracing.
    #[inline(always)]
    fn evaluate_and_queue(&mut self, points: impl Iterator<Item = (usize, usize)> + Clone) {
        self.evaluate(points.clone());
        self.queue.extend(points);
    }

    /// The row nearest to the real axis, if the axis crosses the stripe. XaoS splits there
    /// too (`ydiv`), so that islands that touch no border aren't lost.
    fn axis_row(&self) -> Option<usize> {
        let last = self.y_offsets.len() - 1;
        if self.y_offsets[0] >= 0.0 || self.y_offsets[last] <= 0.0 {
            return None;
        }
        let distance = |&y: &usize| self.y_offsets[y].abs();
        (0..=last)
            .min_by(|a, b| distance(a).total_cmp(&distance(b)))
            .filter(|&y| y > 0 && y < last)
    }

    /// Whether a neighbor above, below, left or right has another iteration count.
    fn is_on_boundary(&self, x: usize, y: usize) -> bool {
        let idx = y * self.width + x;
        let differs = |n: usize| {
            self.state[n] == STATE_CALCULATED && self.samples[n].iter != self.samples[idx].iter
        };
        (x > 0 && differs(idx - 1))
            || (x + 1 < self.width && differs(idx + 1))
            || (y > 0 && differs(idx - self.width))
            || (y + 1 < self.y_offsets.len() && differs(idx + self.width))
    }

    /// Traces and fills the stripe. Returns `(pixels_filled, cancelled)`.
    fn trace(&mut self) -> (usize, bool) {
        let (width, height) = (self.width, self.y_offsets.len());
        if self.is_cancelled() {
            return (0, true);
        }
        if width < 4 || height < 4 {
            for y in 0..height {
                if self.is_cancelled() {
                    return (0, true);
                }
                self.evaluate((0..width).map(|x| (x, y)));
            }
            return (0, false);
        }

        self.state.fill(STATE_UNKNOWN);
        self.queue.clear();
        self.queue.reserve((width + height) * 4);

        for y in [Some(0), Some(height - 1), self.axis_row()]
            .into_iter()
            .flatten()
        {
            self.evaluate_and_queue((0..width).map(|x| (x, y)));
        }
        if self.use_periodicity {
            for y in 1..height - 1 {
                self.evaluate_and_queue([(0, y)].into_iter());
                self.evaluate_and_queue([(width - 1, y)].into_iter());
            }
        } else {
            for x in [0, width - 1] {
                self.evaluate_and_queue((1..height - 1).map(|y| (x, y)));
            }
        }

        // Follow the boundaries: calculate all eight neighbors of a boundary sample.
        let mut pops = 0u32;
        while let Some((x, y)) = self.queue.pop_front() {
            pops = pops.wrapping_add(1);
            if (pops & 255) == 0 && self.is_cancelled() {
                return (0, true);
            }
            if !self.is_on_boundary(x, y) {
                continue;
            }
            let mut unknown = [(0, 0); 8];
            let mut len = 0;
            for ny in y.saturating_sub(1)..=(y + 1).min(height - 1) {
                for nx in x.saturating_sub(1)..=(x + 1).min(width - 1) {
                    if self.state[ny * width + nx] == STATE_UNKNOWN {
                        unknown[len] = (nx, ny);
                        len += 1;
                    }
                }
            }
            self.evaluate_and_queue(unknown[..len].iter().copied());
        }

        // Fill what the boundaries enclose from left to right, with a linear `smooth_frac`
        // between equal ends, so that smooth gradients have no seams.
        let mut filled = 0;
        for y in 0..height {
            let row = y * width;
            let mut end = 1;
            while end < width {
                let start = end;
                while end < width && self.state[row + end] != STATE_CALCULATED {
                    end += 1;
                }
                if start == end {
                    end += 1;
                    continue;
                }
                let left = self.samples[row + start - 1];
                let right = (end < width).then(|| self.samples[row + end]);
                let same_right = right.filter(|r| r.iter == left.iter);
                if !left.is_interior()
                    && left.iter <= 16
                    && (end - start >= 8 || same_right.is_none())
                {
                    // Filling wide or open spans in the outer bands would leave streaks.
                    self.evaluate((start..end).map(|x| (x, y)));
                    continue;
                }
                let span = &mut self.samples[row + start..row + end];
                filled += span.len();
                span.fill(left);
                if let (false, Some(right)) = (left.is_interior(), same_right) {
                    let inv_span = 1.0 / (span.len() + 1) as f32;
                    for (k, sample) in span.iter_mut().enumerate() {
                        let t = (k + 1) as f32 * inv_span;
                        sample.smooth_frac =
                            left.smooth_frac + (right.smooth_frac - left.smooth_frac) * t;
                    }
                }
            }
        }
        (filled, false)
    }
}

/// Renders the entire `width x height` frame into `samples` by boundary tracing, in parallel
/// stripes on `pool`, with cooperative cancellation and reusable scratch slabs.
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

    let num_stripes = match pool.num_threads() {
        threads if threads > 1 && trace_height >= 64 => (threads * 2).min(trace_height / 32),
        _ => 1,
    };
    scratch
        .queues
        .resize_with(scratch.queues.len().max(num_stripes), Default::default);
    let rows_per_stripe = trace_height.div_ceil(num_stripes);
    let eval_total = AtomicUsize::new(0);
    let fill_total = AtomicUsize::new(0);
    let hit_cancel = AtomicBool::new(false);
    let queues = &scratch.queues;
    pool.par_zip_chunks_mut(
        &mut samples[..trace_len],
        &mut scratch.state[..trace_len],
        rows_per_stripe * width,
        |stripe_idx, samples, state| {
            let y0 = stripe_idx * rows_per_stripe;
            let mut stripe = Stripe {
                width,
                x_offsets,
                y_offsets: &y_offsets[y0..y0 + samples.len() / width],
                evaluator,
                use_periodicity,
                samples,
                state,
                queue: &mut queues[stripe_idx].lock().unwrap_or_else(|e| e.into_inner()),
                cancel,
                evaluated: 0,
            };
            let (filled, cancelled) = stripe.trace();
            eval_total.fetch_add(stripe.evaluated, Ordering::Relaxed);
            fill_total.fetch_add(filled, Ordering::Relaxed);
            hit_cancel.fetch_or(cancelled, Ordering::Relaxed);
        },
    );
    let mut evaluated = eval_total.into_inner();
    let mut filled = fill_total.into_inner();

    if hit_cancel.into_inner() {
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

        let eval = PixelEvaluator::standard(
            crate::fractal::FormulaEvaluator::MandelFast(MandelbrotEvaluator::new(config, 0.0)),
            rect.origin_x.to_f64(),
            rect.origin_y.to_f64(),
            crate::fractal::PlaneTransform::Mu,
        );

        let mut btrace_buf = vec![FractalSample::default(); width * height];
        let (evaluated, filled, mirrored, _) = render_boundary_trace_parallel(
            width,
            height,
            &x_offsets,
            &y_offsets,
            true,
            &eval,
            false,
            &mut btrace_buf,
            &mut BtraceScratch::default(),
            &WorkerPool::new(1),
            None,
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

        let eval = PixelEvaluator::standard(
            crate::fractal::FormulaEvaluator::MandelFast(MandelbrotEvaluator::new(config, 0.0)),
            rect.origin_x.to_f64(),
            rect.origin_y.to_f64(),
            crate::fractal::PlaneTransform::Mu,
        );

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
