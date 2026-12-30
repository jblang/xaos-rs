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

// NaN-safe bailout/rebase checks throughout this module intentionally use
// `!(a < b)` so NaN lanes are treated as escaped/diverged rather than silently
// continuing.
#![allow(clippy::neg_cmp_op_on_partial_ord)]

//! Perturbation-theory Mandelbrot evaluator with Zhuoran rebasing, BLA skipping, and
//! deepest-pixel exhaustion tracking.
//!
//! Uses perturbation as popularized by K. I. Martin's SuperFractalThing, and the rebasing
//! method of Zhuoran. `docs/algorithms.md` has the references.

use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::Mutex;

use crate::palette::{AuxSample, FractalSample};

use super::bla::{BlaNode, PerturbFormula};
use super::reference_orbit::ReferenceOrbit;

/// Lock-free-fast-path tracker recording the **deepest** pixel offset that outlived an
/// escaped perturbation reference orbit (breaking ties closer to the viewport center).
pub struct ExhaustionTracker {
    best_iter: AtomicU32,
    hit: AtomicBool,
    coords: Mutex<Option<(f64, f64, u32)>>,
}

impl ExhaustionTracker {
    pub fn new() -> Self {
        Self {
            best_iter: AtomicU32::new(0),
            hit: AtomicBool::new(false),
            coords: Mutex::new(None),
        }
    }

    #[inline(always)]
    pub fn record(&self, dx: f64, dy: f64, iter: u32) {
        let prev = self.best_iter.load(Ordering::Relaxed);
        if self.hit.load(Ordering::Relaxed) && iter < prev {
            return;
        }
        if let Ok(mut guard) = self.coords.lock() {
            let replace = match *guard {
                None => true,
                Some((pdx, pdy, piter)) => {
                    iter > piter || (iter == piter && (dx * dx + dy * dy) < (pdx * pdx + pdy * pdy))
                }
            };
            if replace {
                *guard = Some((dx, dy, iter));
                self.best_iter.store(iter, Ordering::Relaxed);
                self.hit.store(true, Ordering::Relaxed);
            }
        }
    }

    pub fn take(&self) -> Option<(f64, f64)> {
        if !self.hit.load(Ordering::Relaxed) {
            return None;
        }
        self.coords
            .lock()
            .ok()
            .and_then(|mut g| g.take().map(|(dx, dy, _)| (dx, dy)))
    }
}

impl Default for ExhaustionTracker {
    fn default() -> Self {
        Self::new()
    }
}

#[inline(always)]
pub(super) fn outlived_escaped_ref(ref_escaped: bool, ref_max: usize, iter: u32, hit_exhausted: bool) -> bool {
    if hit_exhausted {
        return true;
    }
    if !ref_escaped {
        return false;
    }
    let rm = ref_max as u32;
    iter >= rm.saturating_add((rm >> 2).max(32))
}

/// Fast inline `hypot(x, y)` avoiding `libm::hypot` call overhead in the normal range
/// while falling back for subnormals, huge values, and `NaN`/`Inf`.
#[inline(always)]
pub(super) fn fast_hypot(x: f64, y: f64) -> f64 {
    let m = x.abs().max(y.abs());
    if (1e-150..=1e150).contains(&m) {
        (x * x + y * y).sqrt()
    } else {
        x.hypot(y)
    }
}

#[inline(always)]
fn nan_max(a: f64, b: f64) -> f64 {
    if a > b || a.is_nan() {
        a
    } else {
        b
    }
}

/// The largest `|dc|` of a group, or NaN if one is NaN.
#[inline(always)]
fn largest_mag<const N: usize>(re: [f64; N], im: [f64; N]) -> f64 {
    let largest_sq = |factor: f64| {
        (0..N).fold(0.0, |largest, lane| {
            let (re, im) = (re[lane] * factor, im[lane] * factor);
            nan_max(re * re + im * im, largest)
        })
    };
    let mag2 = largest_sq(1.0);
    if mag2 < 1e-290 {
        // The squares are too small for `f64`, or nearly.
        largest_sq(1e140).sqrt() * 1e-140
    } else {
        mag2.sqrt()
    }
}

/// Rescales homogeneous Julia DE derivatives `(dr, di)` by powers of `2^512` to prevent
/// underflow/overflow at arbitrarily deep zooms (e.g. `Mandel9` at `1e-220`).
#[inline(always)]
fn rescale_julia_de(dr: &mut f64, di: &mut f64, de_exp2: &mut i32, de_overflow: &mut bool) {
    if !dr.is_finite() || !di.is_finite() {
        *de_overflow = true;
        return;
    }
    const SCALE_DOWN: f64 = f64::from_bits((1023u64 - 512) << 52); // 2^-512
    const SCALE_UP: f64 = f64::from_bits((1023u64 + 512) << 52); // 2^+512
    let m = dr.abs().max(di.abs());
    if m > 1e150 {
        *dr *= SCALE_DOWN;
        *di *= SCALE_DOWN;
        *de_exp2 = de_exp2.saturating_add(512);
    } else if m > 0.0 && m < 1e-150 {
        *dr *= SCALE_UP;
        *di *= SCALE_UP;
        *de_exp2 = de_exp2.saturating_sub(512);
    }
}

/// Where a loop takes over the orbit of a point.
#[derive(Clone, Copy)]
struct Position {
    /// How far the point's `c` is from the reference's.
    dc_re: f64,
    dc_im: f64,
    /// How far the point's `z` is from the reference's.
    dz_re: f64,
    dz_im: f64,
    ref_idx: usize,
    iter: u32,
    hit_exhausted: bool,
}

/// The end of an orbit: it escaped, or `iter` is the iteration limit.
struct End<F> {
    iter: u32,
    z_re: f64,
    z_im: f64,
    /// `|z|²` if the point escaped, and zero if not. The loop has it already, and calculating it
    /// again costs about a tenth of a short orbit.
    z_mag2: f64,
    /// Whether the point needed more of the reference than there was before it escaped.
    outlived: bool,
    follow: F,
}

/// What a loop follows along the orbit besides `z`. The compiler makes a copy of the loop for
/// each type, so following nothing, `()`, costs nothing.
trait Follow: Copy {
    /// Goes over the steps that `node` skips, from `dz`.
    fn skip(&mut self, node: &BlaNode, dz_re: f64, dz_im: f64, is_julia: bool);
    /// Goes over one step from `z`.
    fn step(&mut self, formula: PerturbFormula, z_re: f64, z_im: f64, is_julia: bool);
}

impl Follow for () {
    #[inline(always)]
    fn skip(&mut self, _: &BlaNode, _: f64, _: f64, _: bool) {}
    #[inline(always)]
    fn step(&mut self, _: PerturbFormula, _: f64, _: f64, _: bool) {}
}

/// How `z` changes with the point, for the distance to the set. Only for conformal formulas.
#[derive(Clone, Copy)]
struct Slope {
    /// The slope divided by `2^exp2`. By the pixel in parameter mode, by the start in Julia sets.
    re: f64,
    im: f64,
    /// What each step adds because `c` changes too: nothing in Julia sets.
    by_c: f64,
    overflow: bool,
    exp2: i32,
}

impl Slope {
    #[inline(always)]
    fn set(&mut self, re: f64, im: f64, is_julia: bool) {
        if is_julia {
            (self.re, self.im) = (re, im);
            rescale_julia_de(
                &mut self.re,
                &mut self.im,
                &mut self.exp2,
                &mut self.overflow,
            );
        } else if re.is_finite() && im.is_finite() && re.abs() < 1e150 && im.abs() < 1e150 {
            (self.re, self.im) = (re, im);
        } else {
            self.overflow = true;
        }
    }
}

impl Follow for Slope {
    #[inline(always)]
    fn skip(&mut self, node: &BlaNode, dz_re: f64, dz_im: f64, is_julia: bool) {
        if !self.overflow {
            let (a_re, a_im) = node.derivative(dz_re, dz_im);
            let re = a_re * self.re - a_im * self.im + self.by_c * node.b_re;
            let im = a_re * self.im + a_im * self.re + self.by_c * node.b_im;
            self.set(re, im, is_julia);
        }
    }

    #[inline(always)]
    fn step(&mut self, formula: PerturbFormula, z_re: f64, z_im: f64, is_julia: bool) {
        if !self.overflow {
            let (re, im) = step_conformal_deriv(formula, z_re, z_im, self.re, self.im, self.by_c);
            self.set(re, im, is_julia);
        }
    }
}

/// Perturbation-theory evaluator with Zhuoran rebasing for zooms down to `~1e-250` (far past
/// `f64`'s `~1e-13` precision wall).
///
/// Its loops compare squared distances, which become zero below `~1e-162`. That does no harm:
/// - A skip needs `|dz|² < r²`, and an `r` whose square is zero allows none.
/// - A rebase isn't noticed if `z` and `dz` are both that small. But then the reference is as
///   close to its start as the point is, so the next step is the same from either.
#[derive(Clone, Copy)]
pub struct PerturbationEvaluator<'a> {
    pub orbit: &'a ReferenceOrbit,
    pub ref_offset_x: f64,
    pub ref_offset_y: f64,
    pub max_iterations: u32,
    pub bailout_sq: f64,
    pub log_bailout: f64,
    /// Optional tracker invoked only when `orbit.escaped` and a pixel hits `ref_idx == ref_max`.
    pub exhaustion: Option<&'a ExhaustionTracker>,
}

impl<'a> PerturbationEvaluator<'a> {
    #[inline]
    pub fn new(
        orbit: &'a ReferenceOrbit,
        ref_offset_x: f64,
        ref_offset_y: f64,
        max_iterations: u32,
        bailout_sq: f64,
        exhaustion: Option<&'a ExhaustionTracker>,
    ) -> Self {
        // User formulas keep a bailout below 4, as they do in `f64`.
        let least = if orbit.user.is_some() { 0.0 } else { 4.0 };
        let bailout_sq = bailout_sq.max(least);
        Self {
            orbit,
            ref_offset_x,
            ref_offset_y,
            max_iterations,
            bailout_sq,
            log_bailout: FractalSample::log_bailout(bailout_sq),
            exhaustion,
        }
    }

    #[inline(always)]
    fn use_bla(&self) -> bool {
        self.orbit.bla.num_levels() > 0 && self.bailout_sq >= self.orbit.bailout_sq
    }

    #[inline(always)]
    fn use_real_bla(&self) -> bool {
        self.orbit.real_bla.num_levels() > 0 && self.bailout_sq >= self.orbit.bailout_sq
    }

    #[inline(always)]
    fn is_mandel_param(&self) -> bool {
        self.orbit.formula == PerturbFormula::Mandel && !self.orbit.is_julia
    }

    /// Whether a pixel is worth drawing the frame again with another reference, after this one
    /// escaped. Going on from the start of the reference changes a pixel no more than a tiny
    /// move does, so this is only about speed. In chaotic views some pixels always outlive
    /// the reference, whichever it is. A pixel that never escapes makes one that lasts.
    pub(super) fn needs_longer_reference(&self, last: usize, iterations: u32) -> bool {
        let last = last as u32;
        let factor = if iterations >= self.max_iterations {
            1
        } else {
            4
        };
        iterations >= last.saturating_add(32).saturating_mul(factor)
    }

    #[inline(always)]
    fn finish_sample(
        &self,
        dx: f64,
        dy: f64,
        (iter, z_mag2, hit_exhausted): (u32, f64, bool),
    ) -> FractalSample {
        if let Some(tracker) = self.exhaustion {
            // In Julia mode, points go on in plain `f64`, so there it's also about precision.
            let last = self.orbit.len().saturating_sub(1);
            if hit_exhausted && (self.orbit.is_julia || self.needs_longer_reference(last, iter)) {
                tracker.record(dx, dy, iter);
            }
        }
        if iter >= self.max_iterations {
            FractalSample::interior()
        } else {
            FractalSample::exterior_smooth_degree(
                iter,
                z_mag2,
                self.log_bailout,
                self.orbit.formula.smooth_inv_log2(),
            )
        }
    }

    #[inline]
    pub fn evaluate_sample(&self, dx_from_origin: f64, dy_from_origin: f64) -> FractalSample {
        if let Some(user) = &self.orbit.user {
            return self.user_sample(user, dx_from_origin, dy_from_origin).0;
        }
        let res = self.trace_iterations(dx_from_origin, dy_from_origin);
        self.finish_sample(dx_from_origin, dy_from_origin, res)
    }

    /// Follows the orbit of one point from its start to its end.
    #[inline(always)]
    fn follow<F: Follow>(&self, dx_from_origin: f64, dy_from_origin: f64, follow: F) -> End<F> {
        let d_re = dx_from_origin - self.ref_offset_x;
        let d_im = dy_from_origin - self.ref_offset_y;
        // In a Julia set all points have the same `c`. Otherwise the orbit starts at `c`, which
        // is the reference's second value.
        let (dc_re, dc_im, ref_idx) = if self.orbit.is_julia {
            (0.0, 0.0, 0)
        } else {
            (d_re, d_im, 1)
        };
        let from = Position {
            dc_re,
            dc_im,
            dz_re: d_re,
            dz_im: d_im,
            ref_idx,
            iter: 0,
            hit_exhausted: false,
        };
        self.follow_unscaled(from, follow)
    }

    /// The end of an orbit with its last `z` in full precision, which the samples round.
    #[cfg(test)]
    pub(super) fn end_of_orbit(&self, dx: f64, dy: f64) -> (u32, f64, f64, bool) {
        let end = self.follow(dx, dy, ());
        (end.iter, end.z_re, end.z_im, end.outlived)
    }

    /// The sample of an orbit, with its last `z` and its `c`.
    #[inline(always)]
    fn sample_at_end<F>(
        &self,
        dx_from_origin: f64,
        dy_from_origin: f64,
        end: &End<F>,
    ) -> (FractalSample, AuxSample) {
        let sample = self.finish_sample(
            dx_from_origin,
            dy_from_origin,
            (end.iter, end.z_mag2, end.outlived),
        );
        let orbit = self.orbit;
        let (c_re, c_im) = if orbit.is_julia {
            (orbit.seed_re.to_f64(), orbit.seed_im.to_f64())
        } else {
            (
                orbit.c_re.to_f64() + (dx_from_origin - self.ref_offset_x),
                orbit.c_im.to_f64() + (dy_from_origin - self.ref_offset_y),
            )
        };
        let aux = AuxSample {
            z_re: end.z_re as f32,
            z_im: end.z_im as f32,
            c_re: c_re as f32,
            c_im: c_im as f32,
            dist_est: -1.0,
        };
        (sample, aux)
    }

    /// Evaluates one pixel while also returning the final orbit coordinates `(z, c)` for
    /// auxiliary coloring modes. Leaves the standard hot path untouched.
    #[inline]
    pub fn evaluate_sample_with_aux(
        &self,
        dx_from_origin: f64,
        dy_from_origin: f64,
    ) -> (FractalSample, AuxSample) {
        if let Some(user) = &self.orbit.user {
            return self.user_sample(user, dx_from_origin, dy_from_origin);
        }
        let end = self.follow(dx_from_origin, dy_from_origin, ());
        self.sample_at_end(dx_from_origin, dy_from_origin, &end)
    }

    /// Evaluates one pixel with pixel-normalized analytic Distance Estimation (`dist_est`).
    ///
    /// Tracks the scaled derivative `d_n = pixel_step * (dz_n / dc)` (or `pixel_step * dz_n/dz_0`
    /// for Julia sets) including conformal BLA skips so deep zooms down to `~1e-250` never
    /// underflow `f32`. Non-conformal formulas (`Mbar`, `BurningShip`) fall back to `dist_est = -1.0`.
    #[inline]
    pub fn evaluate_sample_with_de(
        &self,
        dx_from_origin: f64,
        dy_from_origin: f64,
        pixel_step: f64,
    ) -> (FractalSample, AuxSample) {
        if let Some(user) = &self.orbit.user {
            return self.user_sample_with_distance(user, dx_from_origin, dy_from_origin, pixel_step);
        }
        if !self.orbit.formula.is_conformal() {
            return self.evaluate_sample_with_aux(dx_from_origin, dy_from_origin);
        }
        let step = pixel_step.max(1e-300);
        let is_julia = self.orbit.is_julia;
        let (re, by_c) = if is_julia { (1.0, 0.0) } else { (step, step) };
        let slope = Slope {
            re,
            im: 0.0,
            by_c,
            overflow: false,
            exp2: 0,
        };
        let end = self.follow(dx_from_origin, dy_from_origin, slope);
        let slope = end.follow;
        let (sample, mut last) = self.sample_at_end(dx_from_origin, dy_from_origin, &end);
        let z_mag2 = end.z_mag2;
        last.dist_est = if sample.is_interior() || slope.overflow || !(z_mag2.is_finite() && z_mag2 > 1.0) {
            0.0
        } else {
            let dz_mag = slope.re.hypot(slope.im);
            if is_julia {
                if dz_mag.is_finite() && dz_mag > 0.0 {
                    let log_d = (0.5 * z_mag2.sqrt() * z_mag2.ln()).ln()
                        - dz_mag.ln()
                        - step.ln()
                        - (slope.exp2 as f64) * core::f64::consts::LN_2;
                    let d = if log_d.is_finite() {
                        log_d.exp()
                    } else if log_d.is_sign_positive() {
                        1e6
                    } else {
                        0.0
                    };
                    d.clamp(0.0, 1e6) as f32
                } else {
                    0.0
                }
            } else if dz_mag.is_finite() && dz_mag > 1e-300 {
                let d = 0.5 * z_mag2.sqrt() * z_mag2.ln() / dz_mag;
                if d.is_finite() {
                    d.clamp(0.0, 1e6) as f32
                } else {
                    0.0
                }
            } else {
                0.0
            }
        };
        (sample, last)
    }

    /// Evaluates `(escape_iter_or_max, exhausted_escaped_ref)` for reference-orbit probing.
    #[inline]
    pub fn evaluate_iterations(&self, dx_from_origin: f64, dy_from_origin: f64) -> (u32, bool) {
        if let Some(user) = &self.orbit.user {
            return self.user_iterations(user, dx_from_origin, dy_from_origin);
        }
        let (iter, _, exhausted) = self.trace_iterations(dx_from_origin, dy_from_origin);
        (iter, exhausted)
    }

    #[inline]
    pub(super) fn trace_iterations(
        &self,
        dx_from_origin: f64,
        dy_from_origin: f64,
    ) -> (u32, f64, bool) {
        let end = self.follow(dx_from_origin, dy_from_origin, ());
        (end.iter, end.z_mag2, end.outlived)
    }

    /// Evaluates 4 pixels in lockstep using BLA skipping when valid, returning continuous
    /// [`FractalSample`] values.
    #[inline]
    pub fn evaluate_4_samples(&self, dx: [f64; 4], dy: [f64; 4]) -> [FractalSample; 4] {
        if let Some(user) = &self.orbit.user {
            return self.user_samples(user, dx, dy).map(|(sample, _)| sample);
        }
        if !self.is_mandel_param() {
            return self.evaluate_4_samples_general(dx, dy);
        }
        self.evaluate_4_samples_unscaled(dx, dy)
    }

    /// The same with the end of each orbit.
    pub fn evaluate_4_samples_with_aux(
        &self,
        dx: [f64; 4],
        dy: [f64; 4],
    ) -> [(FractalSample, AuxSample); 4] {
        if let Some(user) = &self.orbit.user {
            return self.user_samples(user, dx, dy);
        }
        std::array::from_fn(|lane| self.evaluate_sample_with_aux(dx[lane], dy[lane]))
    }

    #[inline(never)]
    fn evaluate_4_samples_unscaled(&self, dx: [f64; 4], dy: [f64; 4]) -> [FractalSample; 4] {
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let bla_max_r_z_sq = if self.use_bla() {
            self.orbit.bla.max_r_z_sq
        } else {
            0.0
        };
        let ref_escaped = self.orbit.escaped;
        let dc_re = [
            dx[0] - self.ref_offset_x,
            dx[1] - self.ref_offset_x,
            dx[2] - self.ref_offset_x,
            dx[3] - self.ref_offset_x,
        ];
        let dc_im = [
            dy[0] - self.ref_offset_y,
            dy[1] - self.ref_offset_y,
            dy[2] - self.ref_offset_y,
            dy[3] - self.ref_offset_y,
        ];
        let dc_mag_max = largest_mag(dc_re, dc_im);
        let mut dz_re = dc_re;
        let mut dz_im = dc_im;
        let mut hit_exhausted = false;
        let mut ref_idx = 1usize;
        let mut iter = 0u32;

        // Pure 4-lane lockstep loop: only `dz_re`, `dz_im`, `dc_re`, `dc_im` live in FP
        // registers (8 × 128-bit NEON / 4 × 256-bit AVX2), eliminating all per-step spills.
        while iter < max_iter {
            let mut dz_mag2 = [0.0_f64; 4];
            for lane in 0..4 {
                dz_mag2[lane] = dz_re[lane] * dz_re[lane] + dz_im[lane] * dz_im[lane];
            }

            if ref_idx >= 1
                && ref_idx < ref_max
                && ((ref_idx - 1) & 1) == 0
                && (dz_mag2[0] < bla_max_r_z_sq)
                & (dz_mag2[1] < bla_max_r_z_sq)
                & (dz_mag2[2] < bla_max_r_z_sq)
                & (dz_mag2[3] < bla_max_r_z_sq)
            {
                let max_dz2 = dz_mag2[0].max(dz_mag2[1]).max(dz_mag2[2]).max(dz_mag2[3]);
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if let Some((node, skip)) = self
                    .orbit
                    .bla
                    .find_unscaled(ref_idx, max_skip, max_dz2, dc_mag_max)
                {
                    for lane in 0..4 {
                        (dz_re[lane], dz_im[lane]) =
                            node.skip(dz_re[lane], dz_im[lane], dc_re[lane], dc_im[lane]);
                    }
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let [zr, zi] = z_slice[ref_idx];
            let mut z_r = [0.0_f64; 4];
            let mut z_i = [0.0_f64; 4];
            let mut z_mag2 = [0.0_f64; 4];
            for lane in 0..4 {
                let r = zr + dz_re[lane];
                let i = zi + dz_im[lane];
                z_r[lane] = r;
                z_i[lane] = i;
                z_mag2[lane] = r * r + i * i;
            }

            if !(z_mag2[0] < bailout)
                | !(z_mag2[1] < bailout)
                | !(z_mag2[2] < bailout)
                | !(z_mag2[3] < bailout)
            {
                break;
            }

            let r0 = z_mag2[0] < dz_mag2[0];
            let r1 = z_mag2[1] < dz_mag2[1];
            let r2 = z_mag2[2] < dz_mag2[2];
            let r3 = z_mag2[3] < dz_mag2[3];
            if ref_idx == ref_max || (r0 & r1 & r2 & r3) {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                dz_re = z_r;
                dz_im = z_i;
                for lane in 0..4 {
                    let dr = dz_re[lane];
                    let di = dz_im[lane];
                    dz_re[lane] = dr * dr - di * di + dc_re[lane];
                    dz_im[lane] = (dr + dr) * di + dc_im[lane];
                }
                ref_idx = 1;
                iter += 1;
                continue;
            } else if r0 | r1 | r2 | r3 {
                break;
            }

            for lane in 0..4 {
                let dr = dz_re[lane];
                let di = dz_im[lane];
                let tr = zr + z_r[lane];
                let ti = zi + z_i[lane];
                dz_re[lane] = tr * dr - ti * di + dc_re[lane];
                dz_im[lane] = tr * di + ti * dr + dc_im[lane];
            }
            ref_idx += 1;
            iter += 1;
        }

        if iter >= max_iter {
            let ex = outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted);
            return core::array::from_fn(|lane| {
                self.finish_sample(dx[lane], dy[lane], (max_iter, 0.0, ex))
            });
        }

        let p0 = self.finish_2_lanes_unscaled(
            [dx[0], dx[1]],
            [dy[0], dy[1]],
            [dc_re[0], dc_re[1]],
            [dc_im[0], dc_im[1]],
            [dz_re[0], dz_re[1]],
            [dz_im[0], dz_im[1]],
            ref_idx,
            iter,
            hit_exhausted,
        );
        let p1 = self.finish_2_lanes_unscaled(
            [dx[2], dx[3]],
            [dy[2], dy[3]],
            [dc_re[2], dc_re[3]],
            [dc_im[2], dc_im[3]],
            [dz_re[2], dz_re[3]],
            [dz_im[2], dz_im[3]],
            ref_idx,
            iter,
            hit_exhausted,
        );
        [p0[0], p0[1], p1[0], p1[1]]
    }

    #[allow(clippy::too_many_arguments)]
    #[inline(never)]
    fn finish_2_lanes_unscaled(
        &self,
        dx: [f64; 2],
        dy: [f64; 2],
        dc_re: [f64; 2],
        dc_im: [f64; 2],
        mut dz_re: [f64; 2],
        mut dz_im: [f64; 2],
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
    ) -> [FractalSample; 2] {
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let bla_max_r_z_sq = if self.use_bla() {
            self.orbit.bla.max_r_z_sq
        } else {
            0.0
        };
        let ref_escaped = self.orbit.escaped;
        let dc_mag_max = largest_mag(dc_re, dc_im);

        while iter < max_iter {
            let d0 = dz_re[0] * dz_re[0] + dz_im[0] * dz_im[0];
            let d1 = dz_re[1] * dz_re[1] + dz_im[1] * dz_im[1];

            if ref_idx >= 1
                && ref_idx < ref_max
                && ((ref_idx - 1) & 1) == 0
                && (d0 < bla_max_r_z_sq)
                & (d1 < bla_max_r_z_sq)
            {
                let max_dz2 = d0.max(d1);
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if let Some((node, skip)) = self
                    .orbit
                    .bla
                    .find_unscaled(ref_idx, max_skip, max_dz2, dc_mag_max)
                {
                    for lane in 0..2 {
                        (dz_re[lane], dz_im[lane]) =
                            node.skip(dz_re[lane], dz_im[lane], dc_re[lane], dc_im[lane]);
                    }
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let [zr, zi] = z_slice[ref_idx];
            let r0 = zr + dz_re[0];
            let i0 = zi + dz_im[0];
            let m0 = r0 * r0 + i0 * i0;
            let r1 = zr + dz_re[1];
            let i1 = zi + dz_im[1];
            let m1 = r1 * r1 + i1 * i1;

            if !(m0 < bailout) | !(m1 < bailout) {
                break;
            }
            let rb0 = m0 < d0;
            let rb1 = m1 < d1;
            if ref_idx == ref_max || (rb0 & rb1) {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                dz_re = [r0, r1];
                dz_im = [i0, i1];
                for lane in 0..2 {
                    let dr = dz_re[lane];
                    let di = dz_im[lane];
                    dz_re[lane] = dr * dr - di * di + dc_re[lane];
                    dz_im[lane] = (dr + dr) * di + dc_im[lane];
                }
                ref_idx = 1;
                iter += 1;
                continue;
            } else if rb0 | rb1 {
                break;
            }

            let tr0 = zr + r0;
            let ti0 = zi + i0;
            let tr1 = zr + r1;
            let ti1 = zi + i1;
            let dr0 = dz_re[0];
            let di0 = dz_im[0];
            let dr1 = dz_re[1];
            let di1 = dz_im[1];
            dz_re = [
                tr0 * dr0 - ti0 * di0 + dc_re[0],
                tr1 * dr1 - ti1 * di1 + dc_re[1],
            ];
            dz_im = [
                tr0 * di0 + ti0 * dr0 + dc_im[0],
                tr1 * di1 + ti1 * dr1 + dc_im[1],
            ];
            ref_idx += 1;
            iter += 1;
        }

        if iter >= max_iter {
            let ex = outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted);
            return [
                self.finish_sample(dx[0], dy[0], (max_iter, 0.0, ex)),
                self.finish_sample(dx[1], dy[1], (max_iter, 0.0, ex)),
            ];
        }

        let s0 = self.trace_unscaled_cold::<{ PerturbFormula::Mandel as u8 }, false>(
            dc_re[0],
            dc_im[0],
            dz_re[0],
            dz_im[0],
            ref_idx,
            iter,
            hit_exhausted,
        );
        let s1 = self.trace_unscaled_cold::<{ PerturbFormula::Mandel as u8 }, false>(
            dc_re[1],
            dc_im[1],
            dz_re[1],
            dz_im[1],
            ref_idx,
            iter,
            hit_exhausted,
        );
        [
            self.finish_sample(dx[0], dy[0], s0),
            self.finish_sample(dx[1], dy[1], s1),
        ]
    }

    #[allow(clippy::too_many_arguments)]
    #[cold]
    #[inline(never)]
    fn trace_unscaled_cold<const FORMULA: u8, const JULIA: bool>(
        &self,
        dc_re: f64,
        dc_im: f64,
        dz_re: f64,
        dz_im: f64,
        ref_idx: usize,
        iter: u32,
        hit_exhausted: bool,
    ) -> (u32, f64, bool) {
        let from = Position {
            dc_re,
            dc_im,
            dz_re,
            dz_im,
            ref_idx,
            iter,
            hit_exhausted,
        };
        let end = self.unscaled_loop::<FORMULA, JULIA, ()>(from, ());
        (end.iter, end.z_mag2, end.outlived)
    }

    /// Follows one orbit to its end, with `dz` as it is.
    ///
    /// Picks the compiled copy of [`Self::unscaled_loop`] for the formula and the mode, so that
    /// the loop itself doesn't have to look at them in every step.
    #[inline(always)]
    fn follow_unscaled<F: Follow>(&self, from: Position, follow: F) -> End<F> {
        macro_rules! copies {
            ($($formula:ident)*) => {
                match (self.orbit.formula, self.orbit.is_julia) {
                    $(
                        (PerturbFormula::$formula, false) => {
                            self.unscaled_loop::<{ PerturbFormula::$formula as u8 }, false, F>(from, follow)
                        }
                        (PerturbFormula::$formula, true) => {
                            self.unscaled_loop::<{ PerturbFormula::$formula as u8 }, true, F>(from, follow)
                        }
                    )*
                }
            };
        }
        copies!(Mandel Mandel3 Mandel4 Mandel5 Mandel6 Mandel9 Mbar BurningShip)
    }

    fn unscaled_loop<const FORMULA: u8, const JULIA: bool, F: Follow>(
        &self,
        from: Position,
        mut follow: F,
    ) -> End<F> {
        let formula = const { PerturbFormula::ALL[FORMULA as usize] };
        let Position {
            dc_re,
            dc_im,
            mut dz_re,
            mut dz_im,
            mut ref_idx,
            mut iter,
            mut hit_exhausted,
        } = from;
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let ref_escaped = self.orbit.escaped;
        let start_ref_idx = usize::from(!JULIA);
        let conformal = formula.is_conformal();
        // Zero turns skipping off, because no `|dz|²` is smaller.
        let max_r_z_sq = if conformal && self.use_bla() {
            self.orbit.bla.max_r_z_sq
        } else if !conformal && self.use_real_bla() {
            self.orbit.real_bla.max_r_z_sq
        } else {
            0.0
        };
        let dc_mag = dc_re.hypot(dc_im);
        let end = |iter, z_re, z_im, z_mag2, hit_exhausted, follow| End {
            iter,
            z_re,
            z_im,
            z_mag2,
            outlived: outlived_escaped_ref(ref_escaped, ref_max, iter, hit_exhausted),
            follow,
        };

        while iter < max_iter {
            let dz_mag2 = dz_re * dz_re + dz_im * dz_im;
            if dz_mag2 < max_r_z_sq && ref_idx >= start_ref_idx && ref_idx < ref_max {
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                let orbit = self.orbit;
                if conformal {
                    if let Some((node, skip)) =
                        orbit.bla.find_unscaled(ref_idx, max_skip, dz_mag2, dc_mag)
                    {
                        follow.skip(node, dz_re, dz_im, JULIA);
                        (dz_re, dz_im) = node.skip(dz_re, dz_im, dc_re, dc_im);
                        ref_idx += skip;
                        iter += skip as u32;
                        continue;
                    }
                } else if let Some((node, skip)) =
                    orbit.real_bla.find_unscaled(ref_idx, max_skip, dz_mag2, dc_mag)
                {
                    (dz_re, dz_im) = node.skip(dz_re, dz_im, dc_re, dc_im);
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let [zr, zi] = z_slice[ref_idx];
            let z_re = zr + dz_re;
            let z_im = zi + dz_im;
            let z_mag2 = z_re * z_re + z_im * z_im;
            if !(z_mag2 < self.bailout_sq) {
                return end(iter, z_re, z_im, z_mag2, hit_exhausted, follow);
            }

            // Zhuoran's rebase: when the point is closer to the start of the reference than to
            // where the reference is now, go on from the start, so that `|dz|` stays small.
            let rebased = if JULIA {
                if ref_idx == ref_max {
                    return self.finish_directly(formula, z_re, z_im, iter, follow);
                }
                let [re, im] = self.orbit.z_minus_z0[ref_idx];
                let (re, im) = (re + dz_re, im + dz_im);
                (re * re + im * im < dz_mag2).then_some((re, im))
            } else {
                // The reference starts at zero here, so the distance to its start is `z`.
                (z_mag2 < dz_mag2 || ref_idx == ref_max).then_some((z_re, z_im))
            };
            if let Some((re, im)) = rebased {
                // The point needs more of the reference than there is.
                if !JULIA && ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                // A step of its own. Sharing the one below makes a Burning Ship point 40% slower.
                let [zr, zi] = z_slice[0];
                follow.step(formula, z_re, z_im, JULIA);
                (dz_re, dz_im) = step_delta_unscaled(formula, zr, zi, re, im, dc_re, dc_im);
                ref_idx = 1;
                iter += 1;
                continue;
            }

            follow.step(formula, z_re, z_im, JULIA);
            (dz_re, dz_im) = step_delta_unscaled(formula, zr, zi, dz_re, dz_im, dc_re, dc_im);
            ref_idx += 1;
            iter += 1;
        }

        let [zr, zi] = z_slice[ref_idx.min(ref_max)];
        end(max_iter, zr + dz_re, zi + dz_im, 0.0, hit_exhausted, follow)
    }

    /// Goes on from `z` in `f64`, without a reference, when a Julia set's reference has ended.
    fn finish_directly<F: Follow>(
        &self,
        formula: PerturbFormula,
        mut z_re: f64,
        mut z_im: f64,
        mut iter: u32,
        mut follow: F,
    ) -> End<F> {
        let (c_re, c_im) = (self.orbit.seed_re.to_f64(), self.orbit.seed_im.to_f64());
        let mut z_mag2 = z_re * z_re + z_im * z_im;
        while iter < self.max_iterations && z_mag2 < self.bailout_sq {
            follow.step(formula, z_re, z_im, true);
            (z_re, z_im) = step_direct_f64(formula, z_re, z_im, c_re, c_im);
            z_mag2 = z_re * z_re + z_im * z_im;
            iter += 1;
        }
        End {
            iter,
            z_re,
            z_im,
            z_mag2: if iter < self.max_iterations { z_mag2 } else { 0.0 },
            outlived: self.orbit.escaped,
            follow,
        }
    }

    // -----------------------------------------------------------------------
    // General perturbation kernels: Mandel3..9, Mbar, BurningShip, and Julia
    // -----------------------------------------------------------------------

    fn evaluate_4_samples_general(&self, dx: [f64; 4], dy: [f64; 4]) -> [FractalSample; 4] {
        const PF_MANDEL: u8 = 0;
        const PF_MANDEL3: u8 = 1;
        const PF_MANDEL4: u8 = 2;
        const PF_MANDEL5: u8 = 3;
        const PF_MANDEL6: u8 = 4;
        const PF_MANDEL9: u8 = 5;
        const PF_MBAR: u8 = 6;
        const PF_BURNING_SHIP: u8 = 7;

        macro_rules! dispatch_julia {
            ($f:expr) => {
                if self.orbit.is_julia {
                    self.evaluate_4_samples_general_const::<$f, true>(dx, dy)
                } else {
                    self.evaluate_4_samples_general_const::<$f, false>(dx, dy)
                }
            };
        }
        match self.orbit.formula {
            PerturbFormula::Mandel => dispatch_julia!(PF_MANDEL),
            PerturbFormula::Mandel3 => dispatch_julia!(PF_MANDEL3),
            PerturbFormula::Mandel4 => dispatch_julia!(PF_MANDEL4),
            PerturbFormula::Mandel5 => dispatch_julia!(PF_MANDEL5),
            PerturbFormula::Mandel6 => dispatch_julia!(PF_MANDEL6),
            PerturbFormula::Mandel9 => dispatch_julia!(PF_MANDEL9),
            PerturbFormula::Mbar => dispatch_julia!(PF_MBAR),
            PerturbFormula::BurningShip => dispatch_julia!(PF_BURNING_SHIP),
        }
    }

    fn evaluate_4_samples_general_const<const FORMULA: u8, const IS_JULIA: bool>(
        &self,
        dx: [f64; 4],
        dy: [f64; 4],
    ) -> [FractalSample; 4] {
        let d_re = [
            dx[0] - self.ref_offset_x,
            dx[1] - self.ref_offset_x,
            dx[2] - self.ref_offset_x,
            dx[3] - self.ref_offset_x,
        ];
        let d_im = [
            dy[0] - self.ref_offset_y,
            dy[1] - self.ref_offset_y,
            dy[2] - self.ref_offset_y,
            dy[3] - self.ref_offset_y,
        ];
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let start_ref_idx = usize::from(!IS_JULIA);
        let (dc_re, dc_im) = if IS_JULIA {
            ([0.0; 4], [0.0; 4])
        } else {
            (d_re, d_im)
        };
        let conformal = FORMULA <= 5;
        let use_c_bla = conformal && self.use_bla();
        let use_r_bla = !conformal && self.use_real_bla();
        let bla_max_r_z_sq = if use_c_bla {
            self.orbit.bla.max_r_z_sq
        } else if use_r_bla {
            self.orbit.real_bla.max_r_z_sq
        } else {
            0.0
        };

        #[inline(always)]
        fn hoist_ref_powers<const F: u8>(zr: f64, zi: f64) -> (f64, f64, f64, f64, f64, f64, f64, f64) {
            let (z2r, z2i) = if matches!(F, 2..=5) {
                cmul(zr, zi, zr, zi)
            } else {
                (0.0, 0.0)
            };
            let (z3r, z3i) = if matches!(F, 4 | 5) {
                cmul(zr, zi, z2r, z2i)
            } else {
                (0.0, 0.0)
            };
            let (z4r, z4i) = if F == 3 {
                cmul(z2r, z2i, z2r, z2i)
            } else {
                (0.0, 0.0)
            };
            let (zr_abs, zi_abs) = if F == 7 { (zr.abs(), zi.abs()) } else { (0.0, 0.0) };
            (z2r, z2i, z3r, z3i, z4r, z4i, zr_abs, zi_abs)
        }

        #[inline(always)]
        #[allow(clippy::too_many_arguments)]
        fn step_unscaled_hoisted<const F: u8>(
            zr: f64,
            zi: f64,
            dr: f64,
            di: f64,
            dcr: f64,
            dci: f64,
            rp: (f64, f64, f64, f64, f64, f64, f64, f64),
        ) -> (f64, f64) {
            let (z2r, z2i, z3r, z3i, z4r, z4i, zr_abs, zi_abs) = rp;
            match F {
                0 => {
                    let tr = 2.0 * zr + dr;
                    let ti = 2.0 * zi + di;
                    (tr * dr - ti * di + dcr, tr * di + ti * dr + dci)
                }
                6 => (
                    (2.0 * zr + dr) * dr - (2.0 * zi + di) * di + dcr,
                    -2.0 * (zr * di + zi * dr + dr * di) + dci,
                ),
                7 => {
                    let da = diffabs(zr, dr);
                    let db = diffabs(zi, di);
                    (
                        (2.0 * zr + dr) * dr - (2.0 * zi + di) * di + dcr,
                        2.0 * (zr_abs * db + zi_abs * da + da * db) + dci,
                    )
                }
                1 => {
                    let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
                    let (d2r, d2i) = cmul(dr, di, dr, di);
                    let (rr, ri) = cmul(dr, di, pr + d2r, pi + d2i);
                    (rr + dcr, ri + dci)
                }
                2 => {
                    let (w2r, w2i) = cmul(dr, di, 2.0 * zr + dr, 2.0 * zi + di);
                    let (rr, ri) = cmul(w2r, w2i, 2.0 * z2r + w2r, 2.0 * z2i + w2i);
                    (rr + dcr, ri + dci)
                }
                3 => {
                    let (w2r, w2i) = cmul(dr, di, 2.0 * zr + dr, 2.0 * zi + di);
                    let (w4r, w4i) = cmul(w2r, w2i, 2.0 * z2r + w2r, 2.0 * z2i + w2i);
                    let (t1r, t1i) = cmul(zr, zi, w4r, w4i);
                    let (t2r, t2i) = cmul(dr, di, z4r + w4r, z4i + w4i);
                    (t1r + t2r + dcr, t1i + t2i + dci)
                }
                4 => {
                    let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
                    let (d2r, d2i) = cmul(dr, di, dr, di);
                    let (w3r, w3i) = cmul(dr, di, pr + d2r, pi + d2i);
                    let (rr, ri) = cmul(w3r, w3i, 2.0 * z3r + w3r, 2.0 * z3i + w3i);
                    (rr + dcr, ri + dci)
                }
                _ => {
                    let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
                    let (d2r, d2i) = cmul(dr, di, dr, di);
                    let (w3r, w3i) = cmul(dr, di, pr + d2r, pi + d2i);
                    let (t1r, t1i) = cmul(3.0 * z3r, 3.0 * z3i, z3r + w3r, z3i + w3i);
                    let (w3s_r, w3s_i) = cmul(w3r, w3i, w3r, w3i);
                    let (rr, ri) = cmul(w3r, w3i, t1r + w3s_r, t1i + w3s_i);
                    (rr + dcr, ri + dci)
                }
            }
        }

        let mut out = [FractalSample::interior(); 4];
        let mut active: u8 = 0b1111;

        // 4-wide lockstep loop.
        let dc_mag_max = largest_mag(dc_re, dc_im);
        let mut dz_re = d_re;
        let mut dz_im = d_im;
        let mut ref_idx = start_ref_idx;
        let mut iter = 0u32;

        while active != 0 && iter < max_iter && ref_idx < ref_max {
            let mut max_dz2 = 0.0_f64;
            for lane in 0..4 {
                if (active & (1 << lane)) != 0 {
                    max_dz2 = nan_max(max_dz2, dz_re[lane] * dz_re[lane] + dz_im[lane] * dz_im[lane]);
                }
            }
            if max_dz2 < bla_max_r_z_sq && ref_idx >= start_ref_idx {
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if use_c_bla {
                    if let Some((node, skip)) =
                        self.orbit
                            .bla
                            .find_unscaled(ref_idx, max_skip, max_dz2, dc_mag_max)
                    {
                        for lane in 0..4 {
                            if (active & (1 << lane)) == 0 {
                                continue;
                            }
                            (dz_re[lane], dz_im[lane]) =
                                node.skip(dz_re[lane], dz_im[lane], dc_re[lane], dc_im[lane]);
                        }
                        ref_idx += skip;
                        iter += skip as u32;
                        continue;
                    }
                } else if let Some((node, skip)) =
                    self.orbit
                        .real_bla
                        .find_unscaled(ref_idx, max_skip, max_dz2, dc_mag_max)
                {
                    for lane in 0..4 {
                        if (active & (1 << lane)) == 0 {
                            continue;
                        }
                        let dr = dz_re[lane];
                        let di = dz_im[lane];
                        dz_re[lane] = node.a00 * dr
                            + node.a01 * di
                            + node.b00 * dc_re[lane]
                            + node.b01 * dc_im[lane];
                        dz_im[lane] = node.a10 * dr
                            + node.a11 * di
                            + node.b10 * dc_re[lane]
                            + node.b11 * dc_im[lane];
                    }
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let [zr, zi] = z_slice[ref_idx];
            let mut rebase_mask: u8 = 0;
            let mut reb_r = dz_re;
            let mut reb_i = dz_im;
            for lane in 0..4 {
                if (active & (1 << lane)) == 0 {
                    continue;
                }
                let z_r = zr + dz_re[lane];
                let z_i = zi + dz_im[lane];
                let z_mag2 = z_r * z_r + z_i * z_i;
                if !(z_mag2 < bailout) {
                    out[lane] = self.finish_sample(
                        dx[lane],
                        dy[lane],
                        (iter, z_mag2, outlived_escaped_ref(ref_escaped, ref_max, iter, false)),
                    );
                    active &= !(1 << lane);
                    continue;
                }
                let dz_mag2 = dz_re[lane] * dz_re[lane] + dz_im[lane] * dz_im[lane];
                if !IS_JULIA {
                    if z_mag2 < dz_mag2 {
                        rebase_mask |= 1 << lane;
                        reb_r[lane] = z_r;
                        reb_i[lane] = z_i;
                    }
                } else {
                    let [d0r_b, d0i_b] = self.orbit.z_minus_z0[ref_idx];
                    let d0r = d0r_b + dz_re[lane];
                    let d0i = d0i_b + dz_im[lane];
                    if d0r * d0r + d0i * d0i < dz_mag2 {
                        rebase_mask |= 1 << lane;
                        reb_r[lane] = d0r;
                        reb_i[lane] = d0i;
                    }
                }
            }
            if active == 0 {
                return out;
            }
            let (step_zr, step_zi) = if rebase_mask != 0 {
                if rebase_mask == active {
                    dz_re = reb_r;
                    dz_im = reb_i;
                    ref_idx = 0;
                    if IS_JULIA {
                        (z_slice[0][0], z_slice[0][1])
                    } else {
                        (0.0, 0.0)
                    }
                } else {
                    for lane in 0..4 {
                        if (rebase_mask & (1 << lane)) != 0 {
                            let res = self.trace_unscaled_cold::<FORMULA, IS_JULIA>(
                                dc_re[lane],
                                dc_im[lane],
                                dz_re[lane],
                                dz_im[lane],
                                ref_idx,
                                iter,
                                false,
                            );
                            out[lane] = self.finish_sample(dx[lane], dy[lane], res);
                            active &= !(1 << lane);
                        }
                    }
                    if active == 0 {
                        return out;
                    }
                    (zr, zi)
                }
            } else {
                (zr, zi)
            };
            let rp = hoist_ref_powers::<FORMULA>(step_zr, step_zi);
            for lane in 0..4 {
                if (active & (1 << lane)) == 0 {
                    continue;
                }
                let (nr, ni) = step_unscaled_hoisted::<FORMULA>(
                    step_zr,
                    step_zi,
                    dz_re[lane],
                    dz_im[lane],
                    dc_re[lane],
                    dc_im[lane],
                    rp,
                );
                dz_re[lane] = nr;
                dz_im[lane] = ni;
            }
            ref_idx += 1;
            iter += 1;
        }

        for lane in 0..4 {
            if (active & (1 << lane)) != 0 {
                let res = self.trace_unscaled_cold::<FORMULA, IS_JULIA>(
                    dc_re[lane],
                    dc_im[lane],
                    dz_re[lane],
                    dz_im[lane],
                    ref_idx,
                    iter,
                    false,
                );
                out[lane] = self.finish_sample(dx[lane], dy[lane], res);
            }
        }
        out
    }

}

/// Evaluates `p * z^(p - 1) * d + add_c` for conformal multibrot formulas.
#[inline(always)]
fn step_conformal_deriv(
    formula: PerturbFormula,
    zr: f64,
    zi: f64,
    dr: f64,
    di: f64,
    add_c: f64,
) -> (f64, f64) {
    let rp = zr * zr;
    let ip = zi * zi;
    let (mr, mi) = match formula {
        PerturbFormula::Mandel => (2.0 * zr, 2.0 * zi),
        PerturbFormula::Mandel3 => (3.0 * (rp - ip), 6.0 * zr * zi),
        PerturbFormula::Mandel4 => (4.0 * zr * (rp - 3.0 * ip), 4.0 * zi * (3.0 * rp - ip)),
        PerturbFormula::Mandel5 => (
            5.0 * (rp * rp - 6.0 * rp * ip + ip * ip),
            20.0 * zr * zi * (rp - ip),
        ),
        PerturbFormula::Mandel6 => {
            let r4 = rp * rp - 6.0 * rp * ip + ip * ip;
            let i4 = 4.0 * zr * zi * (rp - ip);
            (6.0 * (zr * r4 - zi * i4), 6.0 * (zr * i4 + zi * r4))
        }
        PerturbFormula::Mandel9 => {
            let r4 = rp * rp - 6.0 * rp * ip + ip * ip;
            let i4 = 4.0 * zr * zi * (rp - ip);
            (9.0 * (r4 * r4 - i4 * i4), 18.0 * r4 * i4)
        }
        _ => (1.0, 0.0),
    };
    (mr * dr - mi * di + add_c, mr * di + mi * dr)
}

/// Cancellation-free `|a + b| - |a|`.
#[inline(always)]
pub(super) fn diffabs(a: f64, b: f64) -> f64 {
    if a >= 0.0 {
        if a + b >= 0.0 {
            b
        } else {
            -2.0 * a - b
        }
    } else if a + b > 0.0 {
        2.0 * a + b
    } else {
        -b
    }
}

#[inline(always)]
fn cmul(ar: f64, ai: f64, br: f64, bi: f64) -> (f64, f64) {
    (ar * br - ai * bi, ar * bi + ai * br)
}

#[inline(always)]
fn step_delta_unscaled(
    formula: PerturbFormula,
    zr: f64,
    zi: f64,
    dr: f64,
    di: f64,
    dcr: f64,
    dci: f64,
) -> (f64, f64) {
    match formula {
        PerturbFormula::Mandel => {
            let tr = 2.0 * zr + dr;
            let ti = 2.0 * zi + di;
            (tr * dr - ti * di + dcr, tr * di + ti * dr + dci)
        }
        PerturbFormula::Mbar => {
            let nr = (2.0 * zr + dr) * dr - (2.0 * zi + di) * di + dcr;
            let ni = -2.0 * (zr * di + zi * dr + dr * di) + dci;
            (nr, ni)
        }
        PerturbFormula::BurningShip => {
            let da = diffabs(zr, dr);
            let db = diffabs(zi, di);
            let nr = (2.0 * zr + dr) * dr - (2.0 * zi + di) * di + dcr;
            let ni = 2.0 * (zr.abs() * db + zi.abs() * da + da * db) + dci;
            (nr, ni)
        }
        PerturbFormula::Mandel3 => {
            // d * (3*Z*(Z + d) + d^2) + dc
            let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
            let (d2r, d2i) = cmul(dr, di, dr, di);
            let (rr, ri) = cmul(dr, di, pr + d2r, pi + d2i);
            (rr + dcr, ri + dci)
        }
        PerturbFormula::Mandel4 => {
            // w2 = d*(2*Z + d); w2*(2*Z^2 + w2) + dc
            let (w2r, w2i) = cmul(dr, di, 2.0 * zr + dr, 2.0 * zi + di);
            let (z2r, z2i) = cmul(zr, zi, zr, zi);
            let (rr, ri) = cmul(w2r, w2i, 2.0 * z2r + w2r, 2.0 * z2i + w2i);
            (rr + dcr, ri + dci)
        }
        PerturbFormula::Mandel5 => {
            let (w2r, w2i) = cmul(dr, di, 2.0 * zr + dr, 2.0 * zi + di);
            let (z2r, z2i) = cmul(zr, zi, zr, zi);
            let (w4r, w4i) = cmul(w2r, w2i, 2.0 * z2r + w2r, 2.0 * z2i + w2i);
            let (z4r, z4i) = cmul(z2r, z2i, z2r, z2i);
            let (t1r, t1i) = cmul(zr, zi, w4r, w4i);
            let (t2r, t2i) = cmul(dr, di, z4r + w4r, z4i + w4i);
            (t1r + t2r + dcr, t1i + t2i + dci)
        }
        PerturbFormula::Mandel6 => {
            // w3 = d*(3*Z*(Z + d) + d^2); w3*(2*Z^3 + w3) + dc
            let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
            let (d2r, d2i) = cmul(dr, di, dr, di);
            let (w3r, w3i) = cmul(dr, di, pr + d2r, pi + d2i);
            let (z2r, z2i) = cmul(zr, zi, zr, zi);
            let (z3r, z3i) = cmul(zr, zi, z2r, z2i);
            let (rr, ri) = cmul(w3r, w3i, 2.0 * z3r + w3r, 2.0 * z3i + w3i);
            (rr + dcr, ri + dci)
        }
        PerturbFormula::Mandel9 => {
            // W = Z^3; w3 = (Z+d)^3 - Z^3; w3*(3*W*(W + w3) + w3^2) + dc
            let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
            let (d2r, d2i) = cmul(dr, di, dr, di);
            let (w3r, w3i) = cmul(dr, di, pr + d2r, pi + d2i);
            let (z2r, z2i) = cmul(zr, zi, zr, zi);
            let (wr, wi) = cmul(zr, zi, z2r, z2i);
            let (t1r, t1i) = cmul(3.0 * wr, 3.0 * wi, wr + w3r, wi + w3i);
            let (w3s_r, w3s_i) = cmul(w3r, w3i, w3r, w3i);
            let (rr, ri) = cmul(w3r, w3i, t1r + w3s_r, t1i + w3s_i);
            (rr + dcr, ri + dci)
        }
    }
}

#[inline(always)]
pub(super) fn step_direct_f64(formula: PerturbFormula, zr: f64, zi: f64, cr: f64, ci: f64) -> (f64, f64) {
    let rp = zr * zr;
    let ip = zi * zi;
    match formula {
        PerturbFormula::Mandel => (rp - ip + cr, 2.0 * zr * zi + ci),
        PerturbFormula::Mbar => (rp - ip + cr, -2.0 * zr * zi + ci),
        PerturbFormula::BurningShip => (rp - ip + cr, 2.0 * zr.abs() * zi.abs() + ci),
        PerturbFormula::Mandel3 => (
            zr * (rp - 3.0 * ip) + cr,
            zi * (3.0 * rp - ip) + ci,
        ),
        PerturbFormula::Mandel4 => (
            rp * rp - 6.0 * rp * ip + ip * ip + cr,
            4.0 * zr * zi * (rp - ip) + ci,
        ),
        PerturbFormula::Mandel5 => {
            let r4 = rp * rp - 6.0 * rp * ip + ip * ip;
            let i4 = 4.0 * zr * zi * (rp - ip);
            (zr * r4 - zi * i4 + cr, zr * i4 + zi * r4 + ci)
        }
        PerturbFormula::Mandel6 => {
            let r3 = zr * (rp - 3.0 * ip);
            let i3 = zi * (3.0 * rp - ip);
            (r3 * r3 - i3 * i3 + cr, 2.0 * r3 * i3 + ci)
        }
        PerturbFormula::Mandel9 => {
            let r3 = zr * (rp - 3.0 * ip);
            let i3 = zi * (3.0 * rp - ip);
            let r3s = r3 * r3;
            let i3s = i3 * i3;
            (r3 * (r3s - 3.0 * i3s) + cr, i3 * (3.0 * r3s - i3s) + ci)
        }
    }
}

#[cfg(test)]
mod pass2_tests {
    use super::*;

    #[test]
    fn largest_mag_works_at_any_size_and_keeps_nan() {
        for size in [1.0, 1e-120, 1e-200, 1e-260] {
            let largest = largest_mag([0.0, 3.0 * size, -size, 0.0], [size, -4.0 * size, 0.0, 0.0]);
            assert!((largest / (5.0 * size) - 1.0).abs() < 1e-12, "{size:e}: {largest:e}");
        }
        for lane in 0..4 {
            let mut re = [1e-200; 4];
            re[lane] = f64::NAN;
            assert!(largest_mag(re, [0.0; 4]).is_nan(), "lane {lane}");
        }
    }
}
