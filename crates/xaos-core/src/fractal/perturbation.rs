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

// NaN-safe bailout/rebase checks throughout this module intentionally use
// `!(a < b)` so NaN lanes are treated as escaped/diverged rather than silently
// continuing.
#![allow(clippy::neg_cmp_op_on_partial_ord)]
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

//! Perturbation-theory Mandelbrot evaluator with Zhuoran rebasing, automatic rescaling,
//! BLA skipping, and deepest-pixel exhaustion tracking.

use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::Mutex;

use crate::palette::{AuxSample, FractalSample};

use super::bla::PerturbFormula;
use super::orbit::ReferenceOrbit;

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
fn outlived_escaped_ref(ref_escaped: bool, ref_max: usize, iter: u32, hit_exhausted: bool) -> bool {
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

#[inline(always)]
fn max_mag2_4(re: [f64; 4], im: [f64; 4]) -> f64 {
    let m0 = re[0] * re[0] + im[0] * im[0];
    let m1 = re[1] * re[1] + im[1] * im[1];
    let m2 = re[2] * re[2] + im[2] * im[2];
    let m3 = re[3] * re[3] + im[3] * im[3];
    nan_max(nan_max(m0, m1), nan_max(m2, m3))
}

#[cfg(test)]
#[inline(always)]
fn max_4_nan_prop(v: [f64; 4]) -> f64 {
    nan_max(nan_max(v[0], v[1]), nan_max(v[2], v[3]))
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

/// Perturbation-theory Mandelbrot evaluator with Zhuoran rebasing and automatic rescaling
/// for zooms down to `~1e-250` (far past `f64`'s `~1e-13` precision wall).
///
/// Requires `scale == 1.0 || scale >= 1e-260` so `transition_u_sq = (1e-110 / scale)^2`
/// never overflows `f64`.
#[derive(Clone, Copy)]
pub struct PerturbationEvaluator<'a> {
    pub orbit: &'a ReferenceOrbit,
    pub ref_offset_x: f64,
    pub ref_offset_y: f64,
    /// `1.0` for spans >= `1e-130`; otherwise set to the viewport scale to avoid `f64` underflow.
    pub scale: f64,
    pub max_iterations: u32,
    pub bailout_sq: f64,
    pub log_bailout: f64,
    /// Optional tracker invoked only when `orbit.escaped` and a pixel hits `ref_idx == ref_max`.
    pub exhaustion: Option<&'a ExhaustionTracker>,
}

impl<'a> PerturbationEvaluator<'a> {
    /// Transition threshold where rescaled `|u * scale| >= 1e-110` can safely hand off to
    /// the fast unscaled loop without risking `dz^2` underflow.
    const UNSCALE_MAG_THRESHOLD: f64 = 1e-110;
    /// Hysteresis threshold for handing back from unscaled to rescaled after a rebase.
    const RESCALE_HANDBACK_THRESHOLD: f64 = 1e-130;

    #[inline]
    pub fn new(
        orbit: &'a ReferenceOrbit,
        ref_offset_x: f64,
        ref_offset_y: f64,
        scale: f64,
        max_iterations: u32,
        bailout_sq: f64,
        exhaustion: Option<&'a ExhaustionTracker>,
    ) -> Self {
        assert!(
            scale == 1.0 || (scale.is_finite() && scale >= 1e-260),
            "PerturbationEvaluator scale {scale:e} out of safe range (expected 1.0 or >= 1e-260)"
        );
        let bailout_sq = bailout_sq.max(4.0);
        Self {
            orbit,
            ref_offset_x,
            ref_offset_y,
            scale,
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

    #[inline(always)]
    fn finish_sample(
        &self,
        dx: f64,
        dy: f64,
        (iter, z_mag2, hit_exhausted): (u32, f64, bool),
    ) -> FractalSample {
        if hit_exhausted {
            if let Some(tracker) = self.exhaustion {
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
        let res = self.trace_iterations(dx_from_origin, dy_from_origin);
        self.finish_sample(dx_from_origin, dy_from_origin, res)
    }

    /// Evaluates one pixel while also returning the final orbit coordinates `(z, c)` for
    /// auxiliary coloring modes. Leaves the standard hot path untouched.
    #[inline]
    pub fn evaluate_sample_with_aux(
        &self,
        dx_from_origin: f64,
        dy_from_origin: f64,
    ) -> (FractalSample, AuxSample) {
        let d_re = dx_from_origin - self.ref_offset_x;
        let d_im = dy_from_origin - self.ref_offset_y;
        let (dc_re, dc_im, ref_idx, c_re, c_im) = if self.orbit.is_julia {
            (
                0.0,
                0.0,
                0usize,
                self.orbit.seed_re.to_f64(),
                self.orbit.seed_im.to_f64(),
            )
        } else {
            (
                d_re,
                d_im,
                1usize,
                self.orbit.c_re.to_f64() + d_re,
                self.orbit.c_im.to_f64() + d_im,
            )
        };
        let (iter, z_r, z_i, hit_ex) = if self.scale == 1.0 {
            self.trace_with_aux_unscaled(dc_re, dc_im, d_re, d_im, ref_idx, 0, false)
        } else {
            let inv_s = 1.0 / self.scale;
            self.trace_with_aux_rescaled(
                dc_re,
                dc_im,
                dc_re * inv_s,
                dc_im * inv_s,
                d_re * inv_s,
                d_im * inv_s,
                ref_idx,
                0,
                false,
            )
        };
        let z_mag2 = z_r * z_r + z_i * z_i;
        let sample = self.finish_sample(dx_from_origin, dy_from_origin, (iter, z_mag2, hit_ex));
        let aux = AuxSample {
            z_re: z_r as f32,
            z_im: z_i as f32,
            c_re: c_re as f32,
            c_im: c_im as f32,
            dist_est: -1.0,
        };
        (sample, aux)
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
        if !self.orbit.formula.is_conformal() {
            return self.evaluate_sample_with_aux(dx_from_origin, dy_from_origin);
        }
        let d_re = dx_from_origin - self.ref_offset_x;
        let d_im = dy_from_origin - self.ref_offset_y;
        let (dc_re, dc_im, ref_idx, c_re, c_im) = if self.orbit.is_julia {
            (
                0.0,
                0.0,
                0usize,
                self.orbit.seed_re.to_f64(),
                self.orbit.seed_im.to_f64(),
            )
        } else {
            (
                d_re,
                d_im,
                1usize,
                self.orbit.c_re.to_f64() + d_re,
                self.orbit.c_im.to_f64() + d_im,
            )
        };
        let step = pixel_step.max(1e-300);
        let is_julia = self.orbit.is_julia;
        let (init_dr, add_c) = if is_julia { (1.0, 0.0) } else { (step, step) };
        let (iter, z_r, z_i, hit_ex, dr, di, de_overflow, de_exp2) = if self.scale == 1.0 {
            self.trace_with_de_unscaled(
                dc_re, dc_im, d_re, d_im, ref_idx, 0, false, init_dr, 0.0, add_c, false, 0,
            )
        } else {
            let inv_s = 1.0 / self.scale;
            self.trace_with_de_rescaled(
                dc_re,
                dc_im,
                dc_re * inv_s,
                dc_im * inv_s,
                d_re * inv_s,
                d_im * inv_s,
                ref_idx,
                0,
                false,
                init_dr,
                0.0,
                add_c,
                false,
                0,
            )
        };
        let z_mag2 = z_r * z_r + z_i * z_i;
        let sample = self.finish_sample(dx_from_origin, dy_from_origin, (iter, z_mag2, hit_ex));
        let d_px = if sample.is_interior() || de_overflow || !(z_mag2.is_finite() && z_mag2 > 1.0) {
            0.0
        } else {
            let dz_mag = dr.hypot(di);
            if is_julia {
                if dz_mag.is_finite() && dz_mag > 0.0 {
                    let log_d = (0.5 * z_mag2.sqrt() * z_mag2.ln()).ln()
                        - dz_mag.ln()
                        - step.ln()
                        - (de_exp2 as f64) * core::f64::consts::LN_2;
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
        (
            sample,
            AuxSample {
                z_re: z_r as f32,
                z_im: z_i as f32,
                c_re: c_re as f32,
                c_im: c_im as f32,
                dist_est: d_px,
            },
        )
    }

    /// Evaluates `(escape_iter_or_max, exhausted_escaped_ref)` for reference-orbit probing.
    #[inline]
    pub fn evaluate_iterations(&self, dx_from_origin: f64, dy_from_origin: f64) -> (u32, bool) {
        let (iter, _, exhausted) = self.trace_iterations(dx_from_origin, dy_from_origin);
        (iter, exhausted)
    }

    #[inline]
    fn trace_iterations(&self, dx_from_origin: f64, dy_from_origin: f64) -> (u32, f64, bool) {
        let d_re = dx_from_origin - self.ref_offset_x;
        let d_im = dy_from_origin - self.ref_offset_y;

        if self.is_mandel_param() {
            if self.scale == 1.0 {
                self.trace_unscaled(d_re, d_im, d_re, d_im, 1, 0, false)
            } else {
                let inv_s = 1.0 / self.scale;
                let delta_re = d_re * inv_s;
                let delta_im = d_im * inv_s;
                self.trace_rescaled(d_re, d_im, delta_re, delta_im, delta_re, delta_im, 1, 0, false)
            }
        } else {
            let (dc_re, dc_im, ref_idx) = if self.orbit.is_julia {
                (0.0, 0.0, 0usize)
            } else {
                (d_re, d_im, 1usize)
            };
            if self.scale == 1.0 {
                self.trace_general_unscaled(dc_re, dc_im, d_re, d_im, ref_idx, 0, false)
            } else {
                let inv_s = 1.0 / self.scale;
                self.trace_general_rescaled(
                    dc_re,
                    dc_im,
                    dc_re * inv_s,
                    dc_im * inv_s,
                    d_re * inv_s,
                    d_im * inv_s,
                    ref_idx,
                    0,
                    false,
                )
            }
        }
    }

    /// Evaluates 4 pixels in lockstep using BLA skipping when valid, returning continuous
    /// [`FractalSample`] values.
    #[inline]
    pub fn evaluate_4_samples(&self, dx: [f64; 4], dy: [f64; 4]) -> [FractalSample; 4] {
        if !self.is_mandel_param() {
            return self.evaluate_4_samples_general(dx, dy);
        }
        if self.scale != 1.0 {
            self.evaluate_4_samples_rescaled(dx, dy)
        } else {
            self.evaluate_4_samples_unscaled(dx, dy)
        }
    }

    #[inline(never)]
    fn evaluate_4_samples_rescaled(&self, dx: [f64; 4], dy: [f64; 4]) -> [FractalSample; 4] {
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let use_bla = self.use_bla();
        let s = self.scale;
        let inv_s = 1.0 / s;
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
        let delta_re = [
            dc_re[0] * inv_s,
            dc_re[1] * inv_s,
            dc_re[2] * inv_s,
            dc_re[3] * inv_s,
        ];
        let delta_im = [
            dc_im[0] * inv_s,
            dc_im[1] * inv_s,
            dc_im[2] * inv_s,
            dc_im[3] * inv_s,
        ];
        let mut u_re = delta_re;
        let mut u_im = delta_im;
        let dc_mag_max = s * max_mag2_4(delta_re, delta_im).sqrt();
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);
        let unscale_sq = Self::UNSCALE_MAG_THRESHOLD * Self::UNSCALE_MAG_THRESHOLD;
        let max_r_z_u_sq = if use_bla {
            let rz_u = self.orbit.bla.max_r_z * inv_s;
            if rz_u.is_finite() {
                rz_u * rz_u
            } else {
                f64::INFINITY
            }
        } else {
            0.0
        };
        let ref_escaped = self.orbit.escaped;
        let mut hit_exhausted = false;
        let mut ref_idx = 1usize;
        let mut iter = 0u32;

        // Pure 4-lane lockstep loop (minimal live FP state, zero bitmasks/stash arrays).
        while iter < max_iter {
            let mut u_mag2 = [0.0_f64; 4];
            for lane in 0..4 {
                u_mag2[lane] = u_re[lane] * u_re[lane] + u_im[lane] * u_im[lane];
            }
            if !((u_mag2[0] < transition_u_sq)
                & (u_mag2[1] < transition_u_sq)
                & (u_mag2[2] < transition_u_sq)
                & (u_mag2[3] < transition_u_sq))
            {
                break;
            }

            if ref_idx >= 1
                && ref_idx < ref_max
                && ((ref_idx - 1) & 1) == 0
                && (u_mag2[0] < max_r_z_u_sq)
                & (u_mag2[1] < max_r_z_u_sq)
                & (u_mag2[2] < max_r_z_u_sq)
                & (u_mag2[3] < max_r_z_u_sq)
            {
                let max_u2 = u_mag2[0].max(u_mag2[1]).max(u_mag2[2]).max(u_mag2[3]);
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if let Some((node, skip)) = self
                    .orbit
                    .bla
                    .find_rescaled(ref_idx, max_skip, max_u2, inv_s, dc_mag_max)
                {
                    let ar = node.a_re;
                    let ai = node.a_im;
                    let br = node.b_re;
                    let bi = node.b_im;
                    for lane in 0..4 {
                        let ur = u_re[lane];
                        let ui = u_im[lane];
                        u_re[lane] =
                            ar * ur - ai * ui + br * delta_re[lane] - bi * delta_im[lane];
                        u_im[lane] =
                            ar * ui + ai * ur + br * delta_im[lane] + bi * delta_re[lane];
                    }
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let [mut zr, mut zi] = z_slice[ref_idx];
            let mut z_mag2 = [0.0_f64; 4];
            let mut zu_r = [0.0_f64; 4];
            let mut zu_i = [0.0_f64; 4];
            let mut zu_mag2 = [0.0_f64; 4];
            for lane in 0..4 {
                let r = zr + s * u_re[lane];
                let i = zi + s * u_im[lane];
                z_mag2[lane] = r * r + i * i;
                let ur_z = r * inv_s;
                let ui_z = i * inv_s;
                zu_r[lane] = ur_z;
                zu_i[lane] = ui_z;
                zu_mag2[lane] = ur_z * ur_z + ui_z * ui_z;
            }

            if !(z_mag2[0] < bailout)
                | !(z_mag2[1] < bailout)
                | !(z_mag2[2] < bailout)
                | !(z_mag2[3] < bailout)
            {
                break;
            }

            let r0 = zu_mag2[0] < u_mag2[0];
            let r1 = zu_mag2[1] < u_mag2[1];
            let r2 = zu_mag2[2] < u_mag2[2];
            let r3 = zu_mag2[3] < u_mag2[3];
            if ref_idx == ref_max || (r0 & r1 & r2 & r3) {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                if !(z_mag2[0] < unscale_sq)
                    | !(z_mag2[1] < unscale_sq)
                    | !(z_mag2[2] < unscale_sq)
                    | !(z_mag2[3] < unscale_sq)
                {
                    break;
                }
                u_re = zu_r;
                u_im = zu_i;
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            } else if r0 | r1 | r2 | r3 {
                break;
            }

            let two_zr = 2.0 * zr;
            let two_zi = 2.0 * zi;
            for lane in 0..4 {
                let ur = u_re[lane];
                let ui = u_im[lane];
                let s_ur = s * ur;
                let s_ui = s * ui;
                u_re[lane] = (two_zr + s_ur) * ur - (two_zi + s_ui) * ui + delta_re[lane];
                u_im[lane] = (two_zr + s_ur) * ui + (two_zi + s_ui) * ur + delta_im[lane];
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

        let p0 = self.finish_2_lanes_rescaled(
            [dx[0], dx[1]],
            [dy[0], dy[1]],
            [dc_re[0], dc_re[1]],
            [dc_im[0], dc_im[1]],
            [delta_re[0], delta_re[1]],
            [delta_im[0], delta_im[1]],
            [u_re[0], u_re[1]],
            [u_im[0], u_im[1]],
            ref_idx,
            iter,
            hit_exhausted,
        );
        let p1 = self.finish_2_lanes_rescaled(
            [dx[2], dx[3]],
            [dy[2], dy[3]],
            [dc_re[2], dc_re[3]],
            [dc_im[2], dc_im[3]],
            [delta_re[2], delta_re[3]],
            [delta_im[2], delta_im[3]],
            [u_re[2], u_re[3]],
            [u_im[2], u_im[3]],
            ref_idx,
            iter,
            hit_exhausted,
        );
        [p0[0], p0[1], p1[0], p1[1]]
    }

    #[allow(clippy::too_many_arguments)]
    #[inline(never)]
    fn finish_2_lanes_rescaled(
        &self,
        dx: [f64; 2],
        dy: [f64; 2],
        dc_re: [f64; 2],
        dc_im: [f64; 2],
        delta_re: [f64; 2],
        delta_im: [f64; 2],
        mut u_re: [f64; 2],
        mut u_im: [f64; 2],
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
    ) -> [FractalSample; 2] {
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let use_bla = self.use_bla();
        let s = self.scale;
        let inv_s = 1.0 / s;
        let dc_mag_max = s
            * (delta_re[0] * delta_re[0] + delta_im[0] * delta_im[0])
                .max(delta_re[1] * delta_re[1] + delta_im[1] * delta_im[1])
                .sqrt();
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);
        let unscale_sq = Self::UNSCALE_MAG_THRESHOLD * Self::UNSCALE_MAG_THRESHOLD;
        let max_r_z_u_sq = if use_bla {
            let rz_u = self.orbit.bla.max_r_z * inv_s;
            if rz_u.is_finite() {
                rz_u * rz_u
            } else {
                f64::INFINITY
            }
        } else {
            0.0
        };
        let ref_escaped = self.orbit.escaped;

        while iter < max_iter {
            let u0 = u_re[0] * u_re[0] + u_im[0] * u_im[0];
            let u1 = u_re[1] * u_re[1] + u_im[1] * u_im[1];
            let ok_u0 = u0 < transition_u_sq;
            let ok_u1 = u1 < transition_u_sq;
            if !ok_u0 && !ok_u1 {
                return self.finish_2_lanes_unscaled(
                    dx,
                    dy,
                    dc_re,
                    dc_im,
                    [s * u_re[0], s * u_re[1]],
                    [s * u_im[0], s * u_im[1]],
                    ref_idx,
                    iter,
                    hit_exhausted,
                );
            }
            if !ok_u0 || !ok_u1 {
                break;
            }

            if ref_idx >= 1
                && ref_idx < ref_max
                && ((ref_idx - 1) & 1) == 0
                && (u0 < max_r_z_u_sq)
                & (u1 < max_r_z_u_sq)
            {
                let max_u2 = u0.max(u1);
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if let Some((node, skip)) = self
                    .orbit
                    .bla
                    .find_rescaled(ref_idx, max_skip, max_u2, inv_s, dc_mag_max)
                {
                    let ar = node.a_re;
                    let ai = node.a_im;
                    let br = node.b_re;
                    let bi = node.b_im;
                    for lane in 0..2 {
                        let ur = u_re[lane];
                        let ui = u_im[lane];
                        u_re[lane] =
                            ar * ur - ai * ui + br * delta_re[lane] - bi * delta_im[lane];
                        u_im[lane] =
                            ar * ui + ai * ur + br * delta_im[lane] + bi * delta_re[lane];
                    }
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let [mut zr, mut zi] = z_slice[ref_idx];
            let r0 = zr + s * u_re[0];
            let i0 = zi + s * u_im[0];
            let m0 = r0 * r0 + i0 * i0;
            let r1 = zr + s * u_re[1];
            let i1 = zi + s * u_im[1];
            let m1 = r1 * r1 + i1 * i1;
            if !(m0 < bailout) | !(m1 < bailout) {
                break;
            }

            let zu_r0 = r0 * inv_s;
            let zu_i0 = i0 * inv_s;
            let zu_r1 = r1 * inv_s;
            let zu_i1 = i1 * inv_s;
            let rb0 = zu_r0 * zu_r0 + zu_i0 * zu_i0 < u0;
            let rb1 = zu_r1 * zu_r1 + zu_i1 * zu_i1 < u1;
            if ref_idx == ref_max || (rb0 & rb1) {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                let hi0 = !(m0 < unscale_sq);
                let hi1 = !(m1 < unscale_sq);
                if hi0 && hi1 {
                    return self.finish_2_lanes_unscaled(
                        dx,
                        dy,
                        dc_re,
                        dc_im,
                        [r0, r1],
                        [i0, i1],
                        0,
                        iter,
                        hit_exhausted,
                    );
                }
                if hi0 || hi1 {
                    break;
                }
                u_re = [zu_r0, zu_r1];
                u_im = [zu_i0, zu_i1];
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            } else if rb0 | rb1 {
                break;
            }

            let two_zr = 2.0 * zr;
            let two_zi = 2.0 * zi;
            for lane in 0..2 {
                let ur = u_re[lane];
                let ui = u_im[lane];
                let s_ur = s * ur;
                let s_ui = s * ui;
                u_re[lane] = (two_zr + s_ur) * ur - (two_zi + s_ui) * ui + delta_re[lane];
                u_im[lane] = (two_zr + s_ur) * ui + (two_zi + s_ui) * ur + delta_im[lane];
            }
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

        let s0 = self.trace_rescaled_cold(
            dc_re[0],
            dc_im[0],
            delta_re[0],
            delta_im[0],
            u_re[0],
            u_im[0],
            ref_idx,
            iter,
            hit_exhausted,
        );
        let s1 = self.trace_rescaled_cold(
            dc_re[1],
            dc_im[1],
            delta_re[1],
            delta_im[1],
            u_re[1],
            u_im[1],
            ref_idx,
            iter,
            hit_exhausted,
        );
        [
            self.finish_sample(dx[0], dy[0], s0),
            self.finish_sample(dx[1], dy[1], s1),
        ]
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
        let dc_mag_max = max_mag2_4(dc_re, dc_im).sqrt();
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
                    let ar = node.a_re;
                    let ai = node.a_im;
                    let br = node.b_re;
                    let bi = node.b_im;
                    for lane in 0..4 {
                        let dr = dz_re[lane];
                        let di = dz_im[lane];
                        dz_re[lane] = ar * dr - ai * di + br * dc_re[lane] - bi * dc_im[lane];
                        dz_im[lane] = ar * di + ai * dr + br * dc_im[lane] + bi * dc_re[lane];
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
        let dc_mag_max = (dc_re[0] * dc_re[0] + dc_im[0] * dc_im[0])
            .max(dc_re[1] * dc_re[1] + dc_im[1] * dc_im[1])
            .sqrt();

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
                    let ar = node.a_re;
                    let ai = node.a_im;
                    let br = node.b_re;
                    let bi = node.b_im;
                    for lane in 0..2 {
                        let dr = dz_re[lane];
                        let di = dz_im[lane];
                        dz_re[lane] = ar * dr - ai * di + br * dc_re[lane] - bi * dc_im[lane];
                        dz_im[lane] = ar * di + ai * dr + br * dc_im[lane] + bi * dc_re[lane];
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

        let s0 = self.trace_unscaled_cold(
            dc_re[0],
            dc_im[0],
            dz_re[0],
            dz_im[0],
            ref_idx,
            iter,
            hit_exhausted,
        );
        let s1 = self.trace_unscaled_cold(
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
    fn trace_unscaled_cold(
        &self,
        dc_re: f64,
        dc_im: f64,
        dz_re: f64,
        dz_im: f64,
        ref_idx: usize,
        iter: u32,
        hit_exhausted: bool,
    ) -> (u32, f64, bool) {
        self.trace_unscaled(dc_re, dc_im, dz_re, dz_im, ref_idx, iter, hit_exhausted)
    }

    #[allow(clippy::too_many_arguments)]
    #[cold]
    #[inline(never)]
    fn trace_rescaled_cold(
        &self,
        dc_re: f64,
        dc_im: f64,
        delta_re: f64,
        delta_im: f64,
        u_re: f64,
        u_im: f64,
        ref_idx: usize,
        iter: u32,
        hit_exhausted: bool,
    ) -> (u32, f64, bool) {
        self.trace_rescaled(
            dc_re,
            dc_im,
            delta_re,
            delta_im,
            u_re,
            u_im,
            ref_idx,
            iter,
            hit_exhausted,
        )
    }

    #[allow(clippy::too_many_arguments)]
    #[inline(always)]
    fn trace_unscaled(
        &self,
        dc_re: f64,
        dc_im: f64,
        mut dz_re: f64,
        mut dz_im: f64,
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
    ) -> (u32, f64, bool) {
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let use_bla = self.use_bla();
        let bla_max_r_z_sq = if use_bla {
            self.orbit.bla.max_r_z_sq
        } else {
            0.0
        };
        let dc_mag = dc_re.hypot(dc_im);

        while iter < max_iter {
            let dz_mag2 = dz_re * dz_re + dz_im * dz_im;
            if dz_mag2 < bla_max_r_z_sq && ref_idx >= 1 {
                let max_skip = ((max_iter - iter) as usize).min(ref_max.saturating_sub(ref_idx));
                if let Some((node, skip)) = self
                    .orbit
                    .bla
                    .find_unscaled(ref_idx, max_skip, dz_mag2, dc_mag)
                {
                    let next_re = node.a_re * dz_re - node.a_im * dz_im + node.b_re * dc_re
                        - node.b_im * dc_im;
                    let next_im = node.a_re * dz_im
                        + node.a_im * dz_re
                        + node.b_re * dc_im
                        + node.b_im * dc_re;
                    dz_re = next_re;
                    dz_im = next_im;
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let [mut zr, mut zi] = z_slice[ref_idx];
            let z_r = zr + dz_re;
            let z_i = zi + dz_im;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                return (
                    iter,
                    z_mag2,
                    outlived_escaped_ref(ref_escaped, ref_max, iter, hit_exhausted),
                );
            }

            if z_mag2 < dz_mag2 || ref_idx == ref_max {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                // Zhuoran rebase: restart delta from Z_0 = 0 so `|dz|` stays tiny.
                dz_re = z_r;
                dz_im = z_i;
                if self.scale != 1.0
                    && dz_re.abs().max(dz_im.abs()) < Self::RESCALE_HANDBACK_THRESHOLD
                {
                    let inv_s = 1.0 / self.scale;
                    return self.trace_rescaled(
                        dc_re,
                        dc_im,
                        dc_re * inv_s,
                        dc_im * inv_s,
                        dz_re * inv_s,
                        dz_im * inv_s,
                        0,
                        iter,
                        hit_exhausted,
                    );
                }
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            }

            let tr = 2.0 * zr + dz_re;
            let ti = 2.0 * zi + dz_im;
            let next_re = tr * dz_re - ti * dz_im + dc_re;
            let next_im = tr * dz_im + ti * dz_re + dc_im;
            dz_re = next_re;
            dz_im = next_im;
            ref_idx += 1;
            iter += 1;
        }

        (
            max_iter,
            0.0,
            outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted),
        )
    }

    #[allow(clippy::too_many_arguments)]
    #[inline(always)]
    fn trace_rescaled(
        &self,
        dc_re: f64,
        dc_im: f64,
        delta_re: f64,
        delta_im: f64,
        mut u_re: f64,
        mut u_im: f64,
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
    ) -> (u32, f64, bool) {
        let s = self.scale;
        let inv_s = 1.0 / s;

        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let use_bla = self.use_bla();
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

        let initial_u_mag2 = u_re * u_re + u_im * u_im;
        if iter < max_iter && (initial_u_mag2 >= transition_u_sq || !initial_u_mag2.is_finite()) {
            return self.trace_unscaled(
                dc_re,
                dc_im,
                s * u_re,
                s * u_im,
                ref_idx,
                iter,
                hit_exhausted,
            );
        }
        let dc_mag = s * fast_hypot(delta_re, delta_im);

        while iter < max_iter {
            if use_bla && ref_idx >= 1 {
                let max_skip = ((max_iter - iter) as usize).min(ref_max.saturating_sub(ref_idx));
                let u_mag2 = u_re * u_re + u_im * u_im;
                if let Some((node, skip)) = self
                    .orbit
                    .bla
                    .find_rescaled(ref_idx, max_skip, u_mag2, inv_s, dc_mag)
                {
                    let next_u_re = node.a_re * u_re - node.a_im * u_im + node.b_re * delta_re
                        - node.b_im * delta_im;
                    let next_u_im = node.a_re * u_im
                        + node.a_im * u_re
                        + node.b_re * delta_im
                        + node.b_im * delta_re;
                    u_re = next_u_re;
                    u_im = next_u_im;
                    ref_idx += skip;
                    iter += skip as u32;
                    let new_u_mag2 = u_re * u_re + u_im * u_im;
                    if iter < max_iter && (new_u_mag2 >= transition_u_sq || !new_u_mag2.is_finite())
                    {
                        return self.trace_unscaled(
                            dc_re,
                            dc_im,
                            s * u_re,
                            s * u_im,
                            ref_idx,
                            iter,
                            hit_exhausted,
                        );
                    }
                    continue;
                }
            }

            let [mut zr, mut zi] = z_slice[ref_idx];
            let dz_r = s * u_re;
            let dz_i = s * u_im;
            let z_r = zr + dz_r;
            let z_i = zi + dz_i;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                return (
                    iter,
                    z_mag2,
                    outlived_escaped_ref(ref_escaped, ref_max, iter, hit_exhausted),
                );
            }

            let u_mag2 = u_re * u_re + u_im * u_im;
            let zu_r = z_r * inv_s;
            let zu_i = z_i * inv_s;
            if zu_r * zu_r + zu_i * zu_i < u_mag2 || ref_idx == ref_max {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                if z_mag2 >= Self::UNSCALE_MAG_THRESHOLD * Self::UNSCALE_MAG_THRESHOLD
                    || !z_mag2.is_finite()
                {
                    return self.trace_unscaled(dc_re, dc_im, z_r, z_i, 0, iter, hit_exhausted);
                }
                u_re = zu_r;
                u_im = zu_i;
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            }

            let next_u_re =
                2.0 * (zr * u_re - zi * u_im) + s * (u_re * u_re - u_im * u_im) + delta_re;
            let next_u_im = 2.0 * (zr * u_im + zi * u_re + s * u_re * u_im) + delta_im;
            u_re = next_u_re;
            u_im = next_u_im;
            ref_idx += 1;
            iter += 1;

            let u_mag2 = u_re * u_re + u_im * u_im;
            if u_mag2 >= transition_u_sq || !u_mag2.is_finite() {
                return self.trace_unscaled(
                    dc_re,
                    dc_im,
                    s * u_re,
                    s * u_im,
                    ref_idx,
                    iter,
                    hit_exhausted,
                );
            }
        }

        (
            max_iter,
            0.0,
            outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted),
        )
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
        let formula = self.orbit.formula;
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
        fn hoist_ref_powers<const F: u8>(zr: f64, zi: f64, inv_s: f64) -> (f64, f64, f64, f64, f64, f64, f64, f64, f64, f64) {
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
            let (zr_u, zi_u) = if F == 7 && inv_s != 1.0 {
                (zr * inv_s, zi * inv_s)
            } else {
                (zr, zi)
            };
            (z2r, z2i, z3r, z3i, z4r, z4i, zr_abs, zi_abs, zr_u, zi_u)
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
            rp: (f64, f64, f64, f64, f64, f64, f64, f64, f64, f64),
        ) -> (f64, f64) {
            let (z2r, z2i, z3r, z3i, z4r, z4i, zr_abs, zi_abs, _, _) = rp;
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

        #[inline(always)]
        #[allow(clippy::too_many_arguments)]
        fn step_rescaled_hoisted<const F: u8>(
            zr: f64,
            zi: f64,
            ur: f64,
            ui: f64,
            dcr_u: f64,
            dci_u: f64,
            s: f64,
            rp: (f64, f64, f64, f64, f64, f64, f64, f64, f64, f64),
        ) -> (f64, f64) {
            let (z2r, z2i, z3r, z3i, z4r, z4i, zr_abs, zi_abs, zr_u, zi_u) = rp;
            match F {
                0 => (
                    2.0 * (zr * ur - zi * ui) + s * (ur * ur - ui * ui) + dcr_u,
                    2.0 * (zr * ui + zi * ur + s * ur * ui) + dci_u,
                ),
                6 => (
                    2.0 * (zr * ur - zi * ui) + s * (ur * ur - ui * ui) + dcr_u,
                    -2.0 * (zr * ui + zi * ur + s * ur * ui) + dci_u,
                ),
                7 => {
                    let ua = if zr_u.is_finite() {
                        diffabs(zr_u, ur)
                    } else if zr.is_nan() {
                        f64::NAN
                    } else if zr >= 0.0 {
                        ur
                    } else {
                        -ur
                    };
                    let ub = if zi_u.is_finite() {
                        diffabs(zi_u, ui)
                    } else if zi.is_nan() {
                        f64::NAN
                    } else if zi >= 0.0 {
                        ui
                    } else {
                        -ui
                    };
                    (
                        2.0 * (zr * ur - zi * ui) + s * (ur * ur - ui * ui) + dcr_u,
                        2.0 * (zr_abs * ub + zi_abs * ua + s * ua * ub) + dci_u,
                    )
                }
                1 => {
                    let dr = s * ur;
                    let di = s * ui;
                    let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
                    let (u2r, u2i) = cmul(ur, ui, ur, ui);
                    let (rr, ri) = cmul(ur, ui, pr + s * (s * u2r), pi + s * (s * u2i));
                    (rr + dcr_u, ri + dci_u)
                }
                2 => {
                    let dr = s * ur;
                    let di = s * ui;
                    let (w2u_r, w2u_i) = cmul(ur, ui, 2.0 * zr + dr, 2.0 * zi + di);
                    let (rr, ri) = cmul(w2u_r, w2u_i, 2.0 * z2r + s * w2u_r, 2.0 * z2i + s * w2u_i);
                    (rr + dcr_u, ri + dci_u)
                }
                3 => {
                    let dr = s * ur;
                    let di = s * ui;
                    let (w2u_r, w2u_i) = cmul(ur, ui, 2.0 * zr + dr, 2.0 * zi + di);
                    let (w4u_r, w4u_i) = cmul(w2u_r, w2u_i, 2.0 * z2r + s * w2u_r, 2.0 * z2i + s * w2u_i);
                    let (t1r, t1i) = cmul(zr, zi, w4u_r, w4u_i);
                    let (t2r, t2i) = cmul(ur, ui, z4r + s * w4u_r, z4i + s * w4u_i);
                    (t1r + t2r + dcr_u, t1i + t2i + dci_u)
                }
                4 => {
                    let dr = s * ur;
                    let di = s * ui;
                    let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
                    let (u2r, u2i) = cmul(ur, ui, ur, ui);
                    let (w3u_r, w3u_i) = cmul(ur, ui, pr + s * (s * u2r), pi + s * (s * u2i));
                    let (rr, ri) = cmul(w3u_r, w3u_i, 2.0 * z3r + s * w3u_r, 2.0 * z3i + s * w3u_i);
                    (rr + dcr_u, ri + dci_u)
                }
                _ => {
                    let dr = s * ur;
                    let di = s * ui;
                    let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
                    let (u2r, u2i) = cmul(ur, ui, ur, ui);
                    let (w3u_r, w3u_i) = cmul(ur, ui, pr + s * (s * u2r), pi + s * (s * u2i));
                    let (t1r, t1i) = cmul(3.0 * z3r, 3.0 * z3i, z3r + s * w3u_r, z3i + s * w3u_i);
                    let (w3us_r, w3us_i) = cmul(w3u_r, w3u_i, w3u_r, w3u_i);
                    let s2 = s * s;
                    let (rr, ri) = cmul(w3u_r, w3u_i, t1r + s2 * w3us_r, t1i + s2 * w3us_i);
                    (rr + dcr_u, ri + dci_u)
                }
            }
        }

        let _ = formula;
        let mut out = [FractalSample::interior(); 4];
        let mut active: u8 = 0b1111;

        if self.scale != 1.0 {
            let s = self.scale;
            let inv_s = 1.0 / s;
            let dcr_u = [
                dc_re[0] * inv_s,
                dc_re[1] * inv_s,
                dc_re[2] * inv_s,
                dc_re[3] * inv_s,
            ];
            let dci_u = [
                dc_im[0] * inv_s,
                dc_im[1] * inv_s,
                dc_im[2] * inv_s,
                dc_im[3] * inv_s,
            ];
            let dc_mag_max = s * max_mag2_4(dcr_u, dci_u).sqrt();
            let mut ur = [
                d_re[0] * inv_s,
                d_re[1] * inv_s,
                d_re[2] * inv_s,
                d_re[3] * inv_s,
            ];
            let mut ui = [
                d_im[0] * inv_s,
                d_im[1] * inv_s,
                d_im[2] * inv_s,
                d_im[3] * inv_s,
            ];
            let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);
            let max_r_z_u_sq = if use_c_bla {
                let rz_u = self.orbit.bla.max_r_z * inv_s;
                if rz_u.is_finite() { rz_u * rz_u } else { f64::INFINITY }
            } else if use_r_bla {
                let rz_u = self.orbit.real_bla.max_r_z * inv_s;
                if rz_u.is_finite() { rz_u * rz_u } else { f64::INFINITY }
            } else {
                0.0
            };
            let mut ref_idx = start_ref_idx;
            let mut iter = 0u32;

            for lane in 0..4 {
                let m2 = ur[lane] * ur[lane] + ui[lane] * ui[lane];
                if !(m2 < transition_u_sq) {
                    let res = self.trace_general_unscaled(
                        dc_re[lane],
                        dc_im[lane],
                        d_re[lane],
                        d_im[lane],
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

            while active != 0 && iter < max_iter && ref_idx <= ref_max {
                if (use_c_bla || use_r_bla) && ref_idx >= start_ref_idx && ref_idx < ref_max {
                    let mut max_u2 = 0.0_f64;
                    for lane in 0..4 {
                        if (active & (1 << lane)) != 0 {
                            max_u2 = nan_max(max_u2, ur[lane] * ur[lane] + ui[lane] * ui[lane]);
                        }
                    }
                    let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                    if max_u2 < max_r_z_u_sq {
                        if use_c_bla {
                            if let Some((node, skip)) = self.orbit.bla.find_rescaled(
                                ref_idx,
                                max_skip,
                                max_u2,
                                inv_s,
                                dc_mag_max,
                            ) {
                                ref_idx += skip;
                                iter += skip as u32;
                                for lane in 0..4 {
                                    if (active & (1 << lane)) == 0 {
                                        continue;
                                    }
                                    let nr = node.a_re * ur[lane] - node.a_im * ui[lane]
                                        + node.b_re * dcr_u[lane]
                                        - node.b_im * dci_u[lane];
                                    let ni = node.a_re * ui[lane]
                                        + node.a_im * ur[lane]
                                        + node.b_re * dci_u[lane]
                                        + node.b_im * dcr_u[lane];
                                    ur[lane] = nr;
                                    ui[lane] = ni;
                                    let m2 = nr * nr + ni * ni;
                                    if !(m2 < transition_u_sq) {
                                        let res = self.trace_general_unscaled(
                                            dc_re[lane],
                                            dc_im[lane],
                                            s * nr,
                                            s * ni,
                                            ref_idx,
                                            iter,
                                            false,
                                        );
                                        out[lane] = self.finish_sample(dx[lane], dy[lane], res);
                                        active &= !(1 << lane);
                                    }
                                }
                                continue;
                            }
                        } else if let Some((node, skip)) = self.orbit.real_bla.find_rescaled(
                            ref_idx,
                            max_skip,
                            max_u2,
                            inv_s,
                            dc_mag_max,
                        ) {
                            ref_idx += skip;
                            iter += skip as u32;
                            for lane in 0..4 {
                                if (active & (1 << lane)) == 0 {
                                    continue;
                                }
                                let nr = node.a00 * ur[lane]
                                    + node.a01 * ui[lane]
                                    + node.b00 * dcr_u[lane]
                                    + node.b01 * dci_u[lane];
                                let ni = node.a10 * ur[lane]
                                    + node.a11 * ui[lane]
                                    + node.b10 * dcr_u[lane]
                                    + node.b11 * dci_u[lane];
                                ur[lane] = nr;
                                ui[lane] = ni;
                                let m2 = nr * nr + ni * ni;
                                if !(m2 < transition_u_sq) {
                                    let res = self.trace_general_unscaled_cold(
                                        dc_re[lane],
                                        dc_im[lane],
                                        s * nr,
                                        s * ni,
                                        ref_idx,
                                        iter,
                                        false,
                                    );
                                    out[lane] = self.finish_sample(dx[lane], dy[lane], res);
                                    active &= !(1 << lane);
                                }
                            }
                            continue;
                        }
                    }
                }

                let [zr, zi] = z_slice[ref_idx];
                let [zz0r, zz0i] = if IS_JULIA {
                    let p = self.orbit.z_minus_z0[ref_idx];
                    [p[0] * inv_s, p[1] * inv_s]
                } else {
                    [0.0, 0.0]
                };
                let mut rebase_mask: u8 = 0;
                let mut reb_ur = ur;
                let mut reb_ui = ui;
                for lane in 0..4 {
                    if (active & (1 << lane)) == 0 {
                        continue;
                    }
                    let dz_r = s * ur[lane];
                    let dz_i = s * ui[lane];
                    let z_r = zr + dz_r;
                    let z_i = zi + dz_i;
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
                    let u_mag2 = ur[lane] * ur[lane] + ui[lane] * ui[lane];
                    if !IS_JULIA {
                        let zu_r = z_r * inv_s;
                        let zu_i = z_i * inv_s;
                        if zu_r * zu_r + zu_i * zu_i < u_mag2 {
                            rebase_mask |= 1 << lane;
                            reb_ur[lane] = zu_r;
                            reb_ui[lane] = zu_i;
                        }
                    } else {
                        let d0u_r = zz0r + ur[lane];
                        let d0u_i = zz0i + ui[lane];
                        if d0u_r * d0u_r + d0u_i * d0u_i < u_mag2 {
                            rebase_mask |= 1 << lane;
                            reb_ur[lane] = d0u_r;
                            reb_ui[lane] = d0u_i;
                        }
                    }
                }
                if active == 0 {
                    return out;
                }
                let (step_zr, step_zi) = if ref_idx == ref_max || rebase_mask != 0 {
                    if ref_idx == ref_max || rebase_mask == active {
                        let unscale_sq = Self::UNSCALE_MAG_THRESHOLD * Self::UNSCALE_MAG_THRESHOLD;
                        let mark_ex = ref_idx == ref_max && ref_escaped;
                        if mark_ex {
                            break;
                        }
                        for lane in 0..4 {
                            if (active & (1 << lane)) != 0 {
                                let (rr, ri) = if !IS_JULIA {
                                    (
                                        (zr + s * ur[lane]) * inv_s,
                                        (zi + s * ui[lane]) * inv_s,
                                    )
                                } else {
                                    (zz0r + ur[lane], zz0i + ui[lane])
                                };
                                let z_m2 = if !IS_JULIA {
                                    let z_r = zr + s * ur[lane];
                                    let z_i = zi + s * ui[lane];
                                    z_r * z_r + z_i * z_i
                                } else {
                                    (rr * s) * (rr * s) + (ri * s) * (ri * s)
                                };
                                if !(z_m2 < unscale_sq) || !((rr * rr + ri * ri) < transition_u_sq) {
                                    let res = self.trace_general_unscaled_cold(
                                        dc_re[lane],
                                        dc_im[lane],
                                        rr * s,
                                        ri * s,
                                        0,
                                        iter,
                                        false,
                                    );
                                    out[lane] = self.finish_sample(dx[lane], dy[lane], res);
                                    active &= !(1 << lane);
                                } else {
                                    ur[lane] = rr;
                                    ui[lane] = ri;
                                }
                            }
                        }
                        if active == 0 {
                            return out;
                        }
                        ref_idx = 0;
                        if IS_JULIA {
                            (z_slice[0][0], z_slice[0][1])
                        } else {
                            (0.0, 0.0)
                        }
                    } else {
                        for lane in 0..4 {
                            if (rebase_mask & (1 << lane)) != 0 {
                                let res = self.trace_general_rescaled_cold(
                                    dc_re[lane],
                                    dc_im[lane],
                                    dcr_u[lane],
                                    dci_u[lane],
                                    ur[lane],
                                    ui[lane],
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
                let rp = hoist_ref_powers::<FORMULA>(step_zr, step_zi, inv_s);
                ref_idx += 1;
                iter += 1;
                for lane in 0..4 {
                    if (active & (1 << lane)) == 0 {
                        continue;
                    }
                    let (nr, ni) = step_rescaled_hoisted::<FORMULA>(
                        step_zr,
                        step_zi,
                        ur[lane],
                        ui[lane],
                        dcr_u[lane],
                        dci_u[lane],
                        s,
                        rp,
                    );
                    ur[lane] = nr;
                    ui[lane] = ni;
                    let m2 = nr * nr + ni * ni;
                    if !(m2 < transition_u_sq) {
                        let res = self.trace_general_unscaled_cold(
                            dc_re[lane],
                            dc_im[lane],
                            s * nr,
                            s * ni,
                            ref_idx,
                            iter,
                            false,
                        );
                        out[lane] = self.finish_sample(dx[lane], dy[lane], res);
                        active &= !(1 << lane);
                    }
                }
            }

            for lane in 0..4 {
                if (active & (1 << lane)) != 0 {
                    let res = self.trace_general_rescaled_cold(
                        dc_re[lane],
                        dc_im[lane],
                        dcr_u[lane],
                        dci_u[lane],
                        ur[lane],
                        ui[lane],
                        ref_idx,
                        iter,
                        false,
                    );
                    out[lane] = self.finish_sample(dx[lane], dy[lane], res);
                }
            }
            return out;
        }

        // Unscaled 4-wide lockstep loop.
        let dc_mag_max = max_mag2_4(dc_re, dc_im).sqrt();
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
                            let dr = dz_re[lane];
                            let di = dz_im[lane];
                            dz_re[lane] = node.a_re * dr - node.a_im * di
                                + node.b_re * dc_re[lane]
                                - node.b_im * dc_im[lane];
                            dz_im[lane] = node.a_re * di
                                + node.a_im * dr
                                + node.b_re * dc_im[lane]
                                + node.b_im * dc_re[lane];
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
                            let res = self.trace_general_unscaled_cold(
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
            let rp = hoist_ref_powers::<FORMULA>(step_zr, step_zi, 1.0);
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
                let res = self.trace_general_unscaled_cold(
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

    #[allow(clippy::too_many_arguments)]
    #[cold]
    #[inline(never)]
    fn trace_general_unscaled_cold(
        &self,
        dc_re: f64,
        dc_im: f64,
        dz_re: f64,
        dz_im: f64,
        ref_idx: usize,
        iter: u32,
        hit_exhausted: bool,
    ) -> (u32, f64, bool) {
        self.trace_general_unscaled(dc_re, dc_im, dz_re, dz_im, ref_idx, iter, hit_exhausted)
    }

    #[allow(clippy::too_many_arguments)]
    #[cold]
    #[inline(never)]
    fn trace_general_rescaled_cold(
        &self,
        dc_re: f64,
        dc_im: f64,
        dcr_u: f64,
        dci_u: f64,
        ur: f64,
        ui: f64,
        ref_idx: usize,
        iter: u32,
        hit_exhausted: bool,
    ) -> (u32, f64, bool) {
        self.trace_general_rescaled(
            dc_re,
            dc_im,
            dcr_u,
            dci_u,
            ur,
            ui,
            ref_idx,
            iter,
            hit_exhausted,
        )
    }

    #[allow(clippy::too_many_arguments)]
    fn trace_general_unscaled(
        &self,
        dc_re: f64,
        dc_im: f64,
        mut dz_re: f64,
        mut dz_im: f64,
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
    ) -> (u32, f64, bool) {
        let formula = self.orbit.formula;
        let is_julia = self.orbit.is_julia;
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let start_ref_idx = usize::from(!is_julia);
        let conformal = formula.is_conformal();
        let use_c_bla = conformal && self.use_bla();
        let use_r_bla = !conformal && self.use_real_bla();
        let bla_max_r_z_sq = if use_c_bla {
            self.orbit.bla.max_r_z_sq
        } else if use_r_bla {
            self.orbit.real_bla.max_r_z_sq
        } else {
            0.0
        };
        let dc_mag = dc_re.hypot(dc_im);

        while iter < max_iter {
            let dz_mag2 = dz_re * dz_re + dz_im * dz_im;
            if dz_mag2 < bla_max_r_z_sq && ref_idx >= start_ref_idx && ref_idx < ref_max {
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if use_c_bla {
                    if let Some((node, skip)) =
                        self.orbit
                            .bla
                            .find_unscaled(ref_idx, max_skip, dz_mag2, dc_mag)
                    {
                        let nr = node.a_re * dz_re - node.a_im * dz_im + node.b_re * dc_re
                            - node.b_im * dc_im;
                        let ni = node.a_re * dz_im
                            + node.a_im * dz_re
                            + node.b_re * dc_im
                            + node.b_im * dc_re;
                        dz_re = nr;
                        dz_im = ni;
                        ref_idx += skip;
                        iter += skip as u32;
                        continue;
                    }
                } else if let Some((node, skip)) =
                    self.orbit
                        .real_bla
                        .find_unscaled(ref_idx, max_skip, dz_mag2, dc_mag)
                {
                    let nr = node.a00 * dz_re + node.a01 * dz_im + node.b00 * dc_re + node.b01 * dc_im;
                    let ni = node.a10 * dz_re + node.a11 * dz_im + node.b10 * dc_re + node.b11 * dc_im;
                    dz_re = nr;
                    dz_im = ni;
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let [mut zr, mut zi] = z_slice[ref_idx];
            let z_r = zr + dz_re;
            let z_i = zi + dz_im;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                return (
                    iter,
                    z_mag2,
                    outlived_escaped_ref(ref_escaped, ref_max, iter, hit_exhausted),
                );
            }

            if is_julia {
                if ref_idx == ref_max {
                    // Finish remaining steps directly in f64 from current exact z with fixed seed.
                    let cr = self.orbit.seed_re.to_f64();
                    let ci = self.orbit.seed_im.to_f64();
                    let (mut fr, mut fi) = (z_r, z_i);
                    while iter < max_iter {
                        let fm2 = fr * fr + fi * fi;
                        if !(fm2 < bailout) {
                            return (iter, fm2, ref_escaped);
                        }
                        let (nr, ni) = step_direct_f64(formula, fr, fi, cr, ci);
                        fr = nr;
                        fi = ni;
                        iter += 1;
                    }
                    return (max_iter, 0.0, ref_escaped);
                }
                let [d0r_b, d0i_b] = self.orbit.z_minus_z0[ref_idx];
                let d0r = d0r_b + dz_re;
                let d0i = d0i_b + dz_im;
                if d0r * d0r + d0i * d0i < dz_mag2 {
                    dz_re = d0r;
                    dz_im = d0i;
                    if self.scale != 1.0
                        && dz_re.abs().max(dz_im.abs()) < Self::RESCALE_HANDBACK_THRESHOLD
                    {
                        let inv_s = 1.0 / self.scale;
                        return self.trace_general_rescaled(
                            dc_re,
                            dc_im,
                            dc_re * inv_s,
                            dc_im * inv_s,
                            dz_re * inv_s,
                            dz_im * inv_s,
                            0,
                            iter,
                            hit_exhausted,
                        );
                    }
                    ref_idx = 0;
                    zr = z_slice[0][0];
                    zi = z_slice[0][1];
                }
            } else if z_mag2 < dz_mag2 || ref_idx == ref_max {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                dz_re = z_r;
                dz_im = z_i;
                if self.scale != 1.0
                    && dz_re.abs().max(dz_im.abs()) < Self::RESCALE_HANDBACK_THRESHOLD
                {
                    let inv_s = 1.0 / self.scale;
                    return self.trace_general_rescaled(
                        dc_re,
                        dc_im,
                        dc_re * inv_s,
                        dc_im * inv_s,
                        dz_re * inv_s,
                        dz_im * inv_s,
                        0,
                        iter,
                        hit_exhausted,
                    );
                }
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            }

            let (nr, ni) = step_delta_unscaled(formula, zr, zi, dz_re, dz_im, dc_re, dc_im);
            dz_re = nr;
            dz_im = ni;
            ref_idx += 1;
            iter += 1;
        }

        (
            max_iter,
            0.0,
            outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted),
        )
    }

    #[allow(clippy::too_many_arguments)]
    fn trace_general_rescaled(
        &self,
        dc_re: f64,
        dc_im: f64,
        dcr_u: f64,
        dci_u: f64,
        mut ur: f64,
        mut ui: f64,
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
    ) -> (u32, f64, bool) {
        let s = self.scale;
        let inv_s = 1.0 / s;
        let formula = self.orbit.formula;
        let is_julia = self.orbit.is_julia;
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let start_ref_idx = usize::from(!is_julia);
        let conformal = formula.is_conformal();
        let use_c_bla = conformal && self.use_bla();
        let use_r_bla = !conformal && self.use_real_bla();
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

        let init_u2 = ur * ur + ui * ui;
        if iter < max_iter && (init_u2 >= transition_u_sq || !init_u2.is_finite()) {
            return self.trace_general_unscaled(
                dc_re,
                dc_im,
                s * ur,
                s * ui,
                ref_idx,
                iter,
                hit_exhausted,
            );
        }
        let dc_mag = s * fast_hypot(dcr_u, dci_u);

        while iter < max_iter {
            if (use_c_bla || use_r_bla) && ref_idx >= start_ref_idx && ref_idx < ref_max {
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                let u_mag2 = ur * ur + ui * ui;
                let mut jumped = false;
                if use_c_bla {
                    if let Some((node, skip)) =
                        self.orbit
                            .bla
                            .find_rescaled(ref_idx, max_skip, u_mag2, inv_s, dc_mag)
                    {
                        let nr = node.a_re * ur - node.a_im * ui + node.b_re * dcr_u
                            - node.b_im * dci_u;
                        let ni = node.a_re * ui
                            + node.a_im * ur
                            + node.b_re * dci_u
                            + node.b_im * dcr_u;
                        ur = nr;
                        ui = ni;
                        ref_idx += skip;
                        iter += skip as u32;
                        jumped = true;
                    }
                } else if let Some((node, skip)) =
                    self.orbit
                        .real_bla
                        .find_rescaled(ref_idx, max_skip, u_mag2, inv_s, dc_mag)
                {
                    let nr = node.a00 * ur + node.a01 * ui + node.b00 * dcr_u + node.b01 * dci_u;
                    let ni = node.a10 * ur + node.a11 * ui + node.b10 * dcr_u + node.b11 * dci_u;
                    ur = nr;
                    ui = ni;
                    ref_idx += skip;
                    iter += skip as u32;
                    jumped = true;
                }
                if jumped {
                    let new_u2 = ur * ur + ui * ui;
                    if iter < max_iter && (new_u2 >= transition_u_sq || !new_u2.is_finite()) {
                        return self.trace_general_unscaled(
                            dc_re,
                            dc_im,
                            s * ur,
                            s * ui,
                            ref_idx,
                            iter,
                            hit_exhausted,
                        );
                    }
                    continue;
                }
            }

            let [mut zr, mut zi] = z_slice[ref_idx];
            let dz_r = s * ur;
            let dz_i = s * ui;
            let z_r = zr + dz_r;
            let z_i = zi + dz_i;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                return (
                    iter,
                    z_mag2,
                    outlived_escaped_ref(ref_escaped, ref_max, iter, hit_exhausted),
                );
            }

            let u_mag2 = ur * ur + ui * ui;
            if is_julia {
                if ref_idx == ref_max {
                    let cr = self.orbit.seed_re.to_f64();
                    let ci = self.orbit.seed_im.to_f64();
                    let (mut fr, mut fi) = (z_r, z_i);
                    while iter < max_iter {
                        let fm2 = fr * fr + fi * fi;
                        if !(fm2 < bailout) {
                            return (iter, fm2, ref_escaped);
                        }
                        let (nr, ni) = step_direct_f64(formula, fr, fi, cr, ci);
                        fr = nr;
                        fi = ni;
                        iter += 1;
                    }
                    return (max_iter, 0.0, ref_escaped);
                }
                let [d0u_rb, d0u_ib] = self.orbit.z_minus_z0[ref_idx];
                let d0u_r = d0u_rb * inv_s + ur;
                let d0u_i = d0u_ib * inv_s + ui;
                let d0u_mag2 = d0u_r * d0u_r + d0u_i * d0u_i;
                if d0u_mag2 < u_mag2 {
                    if d0u_mag2 >= transition_u_sq || !d0u_mag2.is_finite() {
                        return self.trace_general_unscaled(
                            dc_re,
                            dc_im,
                            d0u_r * s,
                            d0u_i * s,
                            0,
                            iter,
                            hit_exhausted,
                        );
                    }
                    ur = d0u_r;
                    ui = d0u_i;
                    ref_idx = 0;
                    zr = z_slice[0][0];
                    zi = z_slice[0][1];
                }
            } else {
                let zu_r = z_r * inv_s;
                let zu_i = z_i * inv_s;
                if zu_r * zu_r + zu_i * zu_i < u_mag2 || ref_idx == ref_max {
                    if ref_idx == ref_max && ref_escaped {
                        hit_exhausted = true;
                    }
                    if z_mag2 >= Self::UNSCALE_MAG_THRESHOLD * Self::UNSCALE_MAG_THRESHOLD
                        || !z_mag2.is_finite()
                    {
                        return self.trace_general_unscaled(
                            dc_re,
                            dc_im,
                            z_r,
                            z_i,
                            0,
                            iter,
                            hit_exhausted,
                        );
                    }
                    ur = zu_r;
                    ui = zu_i;
                    ref_idx = 0;
                    zr = 0.0;
                    zi = 0.0;
                }
            }

            let (nur, nui) = step_delta_rescaled(formula, zr, zi, ur, ui, dcr_u, dci_u, s);
            ur = nur;
            ui = nui;
            ref_idx += 1;
            iter += 1;

            let u2 = ur * ur + ui * ui;
            if u2 >= transition_u_sq || !u2.is_finite() {
                return self.trace_general_unscaled(
                    dc_re,
                    dc_im,
                    s * ur,
                    s * ui,
                    ref_idx,
                    iter,
                    hit_exhausted,
                );
            }
        }

        (
            max_iter,
            0.0,
            outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted),
        )
    }

    #[allow(clippy::too_many_arguments)]
    fn trace_with_aux_unscaled(
        &self,
        dc_re: f64,
        dc_im: f64,
        mut dz_re: f64,
        mut dz_im: f64,
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
    ) -> (u32, f64, f64, bool) {
        let formula = self.orbit.formula;
        let is_julia = self.orbit.is_julia;
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let start_ref_idx = usize::from(!is_julia);
        let conformal = formula.is_conformal();
        let use_c_bla = conformal && self.use_bla();
        let use_r_bla = !conformal && self.use_real_bla();
        let bla_max_r_z_sq = if use_c_bla {
            self.orbit.bla.max_r_z_sq
        } else if use_r_bla {
            self.orbit.real_bla.max_r_z_sq
        } else {
            0.0
        };
        let dc_mag = dc_re.hypot(dc_im);

        while iter < max_iter {
            let dz_mag2 = dz_re * dz_re + dz_im * dz_im;
            if dz_mag2 < bla_max_r_z_sq && ref_idx >= start_ref_idx && ref_idx < ref_max {
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if use_c_bla {
                    if let Some((node, skip)) =
                        self.orbit
                            .bla
                            .find_unscaled(ref_idx, max_skip, dz_mag2, dc_mag)
                    {
                        let nr = node.a_re * dz_re - node.a_im * dz_im + node.b_re * dc_re
                            - node.b_im * dc_im;
                        let ni = node.a_re * dz_im
                            + node.a_im * dz_re
                            + node.b_re * dc_im
                            + node.b_im * dc_re;
                        dz_re = nr;
                        dz_im = ni;
                        ref_idx += skip;
                        iter += skip as u32;
                        continue;
                    }
                } else if let Some((node, skip)) =
                    self.orbit
                        .real_bla
                        .find_unscaled(ref_idx, max_skip, dz_mag2, dc_mag)
                {
                    let nr =
                        node.a00 * dz_re + node.a01 * dz_im + node.b00 * dc_re + node.b01 * dc_im;
                    let ni =
                        node.a10 * dz_re + node.a11 * dz_im + node.b10 * dc_re + node.b11 * dc_im;
                    dz_re = nr;
                    dz_im = ni;
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let [mut zr, mut zi] = z_slice[ref_idx];
            let z_r = zr + dz_re;
            let z_i = zi + dz_im;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                return (
                    iter,
                    z_r,
                    z_i,
                    outlived_escaped_ref(ref_escaped, ref_max, iter, hit_exhausted),
                );
            }

            if is_julia {
                if ref_idx == ref_max {
                    let cr = self.orbit.seed_re.to_f64();
                    let ci = self.orbit.seed_im.to_f64();
                    let (mut fr, mut fi) = (z_r, z_i);
                    while iter < max_iter {
                        if !(fr * fr + fi * fi < bailout) {
                            return (iter, fr, fi, ref_escaped);
                        }
                        let (nr, ni) = step_direct_f64(formula, fr, fi, cr, ci);
                        fr = nr;
                        fi = ni;
                        iter += 1;
                    }
                    return (max_iter, fr, fi, ref_escaped);
                }
                let [d0r_b, d0i_b] = self.orbit.z_minus_z0[ref_idx];
                let d0r = d0r_b + dz_re;
                let d0i = d0i_b + dz_im;
                if d0r * d0r + d0i * d0i < dz_mag2 {
                    dz_re = d0r;
                    dz_im = d0i;
                    if self.scale != 1.0
                        && dz_re.abs().max(dz_im.abs()) < Self::RESCALE_HANDBACK_THRESHOLD
                    {
                        let inv_s = 1.0 / self.scale;
                        return self.trace_with_aux_rescaled(
                            dc_re,
                            dc_im,
                            dc_re * inv_s,
                            dc_im * inv_s,
                            dz_re * inv_s,
                            dz_im * inv_s,
                            0,
                            iter,
                            hit_exhausted,
                        );
                    }
                    ref_idx = 0;
                    zr = z_slice[0][0];
                    zi = z_slice[0][1];
                }
            } else if z_mag2 < dz_mag2 || ref_idx == ref_max {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                dz_re = z_r;
                dz_im = z_i;
                if self.scale != 1.0
                    && dz_re.abs().max(dz_im.abs()) < Self::RESCALE_HANDBACK_THRESHOLD
                {
                    let inv_s = 1.0 / self.scale;
                    return self.trace_with_aux_rescaled(
                        dc_re,
                        dc_im,
                        dc_re * inv_s,
                        dc_im * inv_s,
                        dz_re * inv_s,
                        dz_im * inv_s,
                        0,
                        iter,
                        hit_exhausted,
                    );
                }
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            }

            let (nr, ni) = step_delta_unscaled(formula, zr, zi, dz_re, dz_im, dc_re, dc_im);
            dz_re = nr;
            dz_im = ni;
            ref_idx += 1;
            iter += 1;
        }

        let final_idx = ref_idx.min(ref_max);
        let z_r = z_slice[final_idx][0] + dz_re;
        let z_i = z_slice[final_idx][1] + dz_im;
        (
            max_iter,
            z_r,
            z_i,
            outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted),
        )
    }

    #[allow(clippy::too_many_arguments)]
    fn trace_with_aux_rescaled(
        &self,
        dc_re: f64,
        dc_im: f64,
        dcr_u: f64,
        dci_u: f64,
        mut ur: f64,
        mut ui: f64,
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
    ) -> (u32, f64, f64, bool) {
        let s = self.scale;
        let inv_s = 1.0 / s;
        let formula = self.orbit.formula;
        let is_julia = self.orbit.is_julia;
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let start_ref_idx = usize::from(!is_julia);
        let conformal = formula.is_conformal();
        let use_c_bla = conformal && self.use_bla();
        let use_r_bla = !conformal && self.use_real_bla();
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

        let init_u2 = ur * ur + ui * ui;
        if iter < max_iter && (init_u2 >= transition_u_sq || !init_u2.is_finite()) {
            return self.trace_with_aux_unscaled(
                dc_re,
                dc_im,
                s * ur,
                s * ui,
                ref_idx,
                iter,
                hit_exhausted,
            );
        }
        let dc_mag = s * fast_hypot(dcr_u, dci_u);

        while iter < max_iter {
            if (use_c_bla || use_r_bla) && ref_idx >= start_ref_idx && ref_idx < ref_max {
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                let u_mag2 = ur * ur + ui * ui;
                let mut jumped = false;
                if use_c_bla {
                    if let Some((node, skip)) =
                        self.orbit
                            .bla
                            .find_rescaled(ref_idx, max_skip, u_mag2, inv_s, dc_mag)
                    {
                        let nr = node.a_re * ur - node.a_im * ui + node.b_re * dcr_u
                            - node.b_im * dci_u;
                        let ni = node.a_re * ui
                            + node.a_im * ur
                            + node.b_re * dci_u
                            + node.b_im * dcr_u;
                        ur = nr;
                        ui = ni;
                        ref_idx += skip;
                        iter += skip as u32;
                        jumped = true;
                    }
                } else if let Some((node, skip)) =
                    self.orbit
                        .real_bla
                        .find_rescaled(ref_idx, max_skip, u_mag2, inv_s, dc_mag)
                {
                    let nr = node.a00 * ur + node.a01 * ui + node.b00 * dcr_u + node.b01 * dci_u;
                    let ni = node.a10 * ur + node.a11 * ui + node.b10 * dcr_u + node.b11 * dci_u;
                    ur = nr;
                    ui = ni;
                    ref_idx += skip;
                    iter += skip as u32;
                    jumped = true;
                }
                if jumped {
                    let new_u2 = ur * ur + ui * ui;
                    if iter < max_iter && (new_u2 >= transition_u_sq || !new_u2.is_finite()) {
                        return self.trace_with_aux_unscaled(
                            dc_re,
                            dc_im,
                            s * ur,
                            s * ui,
                            ref_idx,
                            iter,
                            hit_exhausted,
                        );
                    }
                    continue;
                }
            }

            let [mut zr, mut zi] = z_slice[ref_idx];
            let dz_r = s * ur;
            let dz_i = s * ui;
            let z_r = zr + dz_r;
            let z_i = zi + dz_i;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                return (
                    iter,
                    z_r,
                    z_i,
                    outlived_escaped_ref(ref_escaped, ref_max, iter, hit_exhausted),
                );
            }

            let u_mag2 = ur * ur + ui * ui;
            if is_julia {
                if ref_idx == ref_max {
                    let cr = self.orbit.seed_re.to_f64();
                    let ci = self.orbit.seed_im.to_f64();
                    let (mut fr, mut fi) = (z_r, z_i);
                    while iter < max_iter {
                        if !(fr * fr + fi * fi < bailout) {
                            return (iter, fr, fi, ref_escaped);
                        }
                        let (nr, ni) = step_direct_f64(formula, fr, fi, cr, ci);
                        fr = nr;
                        fi = ni;
                        iter += 1;
                    }
                    return (max_iter, fr, fi, ref_escaped);
                }
                let [d0u_rb, d0u_ib] = self.orbit.z_minus_z0[ref_idx];
                let d0u_r = d0u_rb * inv_s + ur;
                let d0u_i = d0u_ib * inv_s + ui;
                let d0u_mag2 = d0u_r * d0u_r + d0u_i * d0u_i;
                if d0u_mag2 < u_mag2 {
                    if d0u_mag2 >= transition_u_sq || !d0u_mag2.is_finite() {
                        return self.trace_with_aux_unscaled(
                            dc_re,
                            dc_im,
                            d0u_r * s,
                            d0u_i * s,
                            0,
                            iter,
                            hit_exhausted,
                        );
                    }
                    ur = d0u_r;
                    ui = d0u_i;
                    ref_idx = 0;
                    zr = z_slice[0][0];
                    zi = z_slice[0][1];
                }
            } else {
                let zu_r = z_r * inv_s;
                let zu_i = z_i * inv_s;
                if zu_r * zu_r + zu_i * zu_i < u_mag2 || ref_idx == ref_max {
                    if ref_idx == ref_max && ref_escaped {
                        hit_exhausted = true;
                    }
                    if z_mag2 >= Self::UNSCALE_MAG_THRESHOLD * Self::UNSCALE_MAG_THRESHOLD
                        || !z_mag2.is_finite()
                    {
                        return self.trace_with_aux_unscaled(
                            dc_re,
                            dc_im,
                            z_r,
                            z_i,
                            0,
                            iter,
                            hit_exhausted,
                        );
                    }
                    ur = zu_r;
                    ui = zu_i;
                    ref_idx = 0;
                    zr = 0.0;
                    zi = 0.0;
                }
            }

            let (nur, nui) = step_delta_rescaled(formula, zr, zi, ur, ui, dcr_u, dci_u, s);
            ur = nur;
            ui = nui;
            ref_idx += 1;
            iter += 1;

            let u2 = ur * ur + ui * ui;
            if u2 >= transition_u_sq || !u2.is_finite() {
                return self.trace_with_aux_unscaled(
                    dc_re,
                    dc_im,
                    s * ur,
                    s * ui,
                    ref_idx,
                    iter,
                    hit_exhausted,
                );
            }
        }

        let final_idx = ref_idx.min(ref_max);
        let z_r = z_slice[final_idx][0] + s * ur;
        let z_i = z_slice[final_idx][1] + s * ui;
        (
            max_iter,
            z_r,
            z_i,
            outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted),
        )
    }

    #[allow(clippy::too_many_arguments)]
    fn trace_with_de_unscaled(
        &self,
        dc_re: f64,
        dc_im: f64,
        mut dz_re: f64,
        mut dz_im: f64,
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
        mut dr: f64,
        mut di: f64,
        add_c: f64,
        mut de_overflow: bool,
        mut de_exp2: i32,
    ) -> (u32, f64, f64, bool, f64, f64, bool, i32) {
        let formula = self.orbit.formula;
        let is_julia = self.orbit.is_julia;
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let start_ref_idx = usize::from(!is_julia);
        let use_c_bla = self.use_bla();
        let bla_max_r_z_sq = if use_c_bla {
            self.orbit.bla.max_r_z_sq
        } else {
            0.0
        };
        let dc_mag = dc_re.hypot(dc_im);

        while iter < max_iter {
            let dz_mag2 = dz_re * dz_re + dz_im * dz_im;
            if use_c_bla && dz_mag2 < bla_max_r_z_sq && ref_idx >= start_ref_idx && ref_idx < ref_max
            {
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if let Some((node, skip)) =
                    self.orbit
                        .bla
                        .find_unscaled(ref_idx, max_skip, dz_mag2, dc_mag)
                {
                    let nr = node.a_re * dz_re - node.a_im * dz_im + node.b_re * dc_re
                        - node.b_im * dc_im;
                    let ni = node.a_re * dz_im
                        + node.a_im * dz_re
                        + node.b_re * dc_im
                        + node.b_im * dc_re;
                    if !de_overflow {
                        let ndr = node.a_re * dr - node.a_im * di + add_c * node.b_re;
                        let ndi = node.a_re * di + node.a_im * dr + add_c * node.b_im;
                        if is_julia {
                            dr = ndr;
                            di = ndi;
                            rescale_julia_de(&mut dr, &mut di, &mut de_exp2, &mut de_overflow);
                        } else if ndr.is_finite()
                            && ndi.is_finite()
                            && ndr.abs() < 1e150
                            && ndi.abs() < 1e150
                        {
                            dr = ndr;
                            di = ndi;
                        } else {
                            de_overflow = true;
                        }
                    }
                    dz_re = nr;
                    dz_im = ni;
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let [mut zr, mut zi] = z_slice[ref_idx];
            let z_r = zr + dz_re;
            let z_i = zi + dz_im;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                return (
                    iter,
                    z_r,
                    z_i,
                    outlived_escaped_ref(ref_escaped, ref_max, iter, hit_exhausted),
                    dr,
                    di,
                    de_overflow,
                    de_exp2,
                );
            }

            if is_julia {
                if ref_idx == ref_max {
                    let cr = self.orbit.seed_re.to_f64();
                    let ci = self.orbit.seed_im.to_f64();
                    let (mut fr, mut fi) = (z_r, z_i);
                    while iter < max_iter {
                        if !(fr * fr + fi * fi < bailout) {
                            return (iter, fr, fi, ref_escaped, dr, di, de_overflow, de_exp2);
                        }
                        if !de_overflow {
                            let (ndr, ndi) = step_conformal_deriv(formula, fr, fi, dr, di, 0.0);
                            dr = ndr;
                            di = ndi;
                            rescale_julia_de(&mut dr, &mut di, &mut de_exp2, &mut de_overflow);
                        }
                        let (nr, ni) = step_direct_f64(formula, fr, fi, cr, ci);
                        fr = nr;
                        fi = ni;
                        iter += 1;
                    }
                    return (max_iter, fr, fi, ref_escaped, dr, di, de_overflow, de_exp2);
                }
                let [d0r_b, d0i_b] = self.orbit.z_minus_z0[ref_idx];
                let d0r = d0r_b + dz_re;
                let d0i = d0i_b + dz_im;
                if d0r * d0r + d0i * d0i < dz_mag2 {
                    dz_re = d0r;
                    dz_im = d0i;
                    if self.scale != 1.0
                        && dz_re.abs().max(dz_im.abs()) < Self::RESCALE_HANDBACK_THRESHOLD
                    {
                        let inv_s = 1.0 / self.scale;
                        return self.trace_with_de_rescaled(
                            dc_re,
                            dc_im,
                            dc_re * inv_s,
                            dc_im * inv_s,
                            dz_re * inv_s,
                            dz_im * inv_s,
                            0,
                            iter,
                            hit_exhausted,
                            dr,
                            di,
                            add_c,
                            de_overflow,
                            de_exp2,
                        );
                    }
                    ref_idx = 0;
                    zr = z_slice[0][0];
                    zi = z_slice[0][1];
                }
            } else if z_mag2 < dz_mag2 || ref_idx == ref_max {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                dz_re = z_r;
                dz_im = z_i;
                if self.scale != 1.0
                    && dz_re.abs().max(dz_im.abs()) < Self::RESCALE_HANDBACK_THRESHOLD
                {
                    let inv_s = 1.0 / self.scale;
                    return self.trace_with_de_rescaled(
                        dc_re,
                        dc_im,
                        dc_re * inv_s,
                        dc_im * inv_s,
                        dz_re * inv_s,
                        dz_im * inv_s,
                        0,
                        iter,
                        hit_exhausted,
                        dr,
                        di,
                        add_c,
                        de_overflow,
                        de_exp2,
                    );
                }
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            }

            if !de_overflow {
                let (ndr, ndi) = step_conformal_deriv(formula, z_r, z_i, dr, di, add_c);
                if is_julia {
                    dr = ndr;
                    di = ndi;
                    rescale_julia_de(&mut dr, &mut di, &mut de_exp2, &mut de_overflow);
                } else if ndr.is_finite() && ndi.is_finite() && ndr.abs() < 1e150 && ndi.abs() < 1e150 {
                    dr = ndr;
                    di = ndi;
                } else {
                    de_overflow = true;
                }
            }

            let (nr, ni) = step_delta_unscaled(formula, zr, zi, dz_re, dz_im, dc_re, dc_im);
            dz_re = nr;
            dz_im = ni;
            ref_idx += 1;
            iter += 1;
        }

        let final_idx = ref_idx.min(ref_max);
        let z_r = z_slice[final_idx][0] + dz_re;
        let z_i = z_slice[final_idx][1] + dz_im;
        (
            max_iter,
            z_r,
            z_i,
            outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted),
            dr,
            di,
            de_overflow,
            de_exp2,
        )
    }

    #[allow(clippy::too_many_arguments)]
    fn trace_with_de_rescaled(
        &self,
        dc_re: f64,
        dc_im: f64,
        dcr_u: f64,
        dci_u: f64,
        mut ur: f64,
        mut ui: f64,
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
        mut dr: f64,
        mut di: f64,
        add_c: f64,
        mut de_overflow: bool,
        mut de_exp2: i32,
    ) -> (u32, f64, f64, bool, f64, f64, bool, i32) {
        let s = self.scale;
        let inv_s = 1.0 / s;
        let formula = self.orbit.formula;
        let is_julia = self.orbit.is_julia;
        let z_re_im = &self.orbit.z_re_im;
        let ref_max = z_re_im.len().saturating_sub(1);
        let z_slice = &z_re_im[..=ref_max];
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let start_ref_idx = usize::from(!is_julia);
        let use_c_bla = self.use_bla();
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

        let init_u2 = ur * ur + ui * ui;
        if iter < max_iter && (init_u2 >= transition_u_sq || !init_u2.is_finite()) {
            return self.trace_with_de_unscaled(
                dc_re,
                dc_im,
                s * ur,
                s * ui,
                ref_idx,
                iter,
                hit_exhausted,
                dr,
                di,
                add_c,
                de_overflow,
                de_exp2,
            );
        }
        let dc_mag = s * fast_hypot(dcr_u, dci_u);

        while iter < max_iter {
            if use_c_bla && ref_idx >= start_ref_idx && ref_idx < ref_max {
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                let u_mag2 = ur * ur + ui * ui;
                if let Some((node, skip)) =
                    self.orbit
                        .bla
                        .find_rescaled(ref_idx, max_skip, u_mag2, inv_s, dc_mag)
                {
                    let nr = node.a_re * ur - node.a_im * ui + node.b_re * dcr_u
                        - node.b_im * dci_u;
                    let ni = node.a_re * ui
                        + node.a_im * ur
                        + node.b_re * dci_u
                        + node.b_im * dcr_u;
                    if !de_overflow {
                        let ndr = node.a_re * dr - node.a_im * di + add_c * node.b_re;
                        let ndi = node.a_re * di + node.a_im * dr + add_c * node.b_im;
                        if is_julia {
                            dr = ndr;
                            di = ndi;
                            rescale_julia_de(&mut dr, &mut di, &mut de_exp2, &mut de_overflow);
                        } else if ndr.is_finite()
                            && ndi.is_finite()
                            && ndr.abs() < 1e150
                            && ndi.abs() < 1e150
                        {
                            dr = ndr;
                            di = ndi;
                        } else {
                            de_overflow = true;
                        }
                    }
                    ur = nr;
                    ui = ni;
                    ref_idx += skip;
                    iter += skip as u32;
                    let new_u2 = ur * ur + ui * ui;
                    if iter < max_iter && (new_u2 >= transition_u_sq || !new_u2.is_finite()) {
                        return self.trace_with_de_unscaled(
                            dc_re,
                            dc_im,
                            s * ur,
                            s * ui,
                            ref_idx,
                            iter,
                            hit_exhausted,
                            dr,
                            di,
                            add_c,
                            de_overflow,
                            de_exp2,
                        );
                    }
                    continue;
                }
            }

            let [mut zr, mut zi] = z_slice[ref_idx];
            let dz_r = s * ur;
            let dz_i = s * ui;
            let z_r = zr + dz_r;
            let z_i = zi + dz_i;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                return (
                    iter,
                    z_r,
                    z_i,
                    outlived_escaped_ref(ref_escaped, ref_max, iter, hit_exhausted),
                    dr,
                    di,
                    de_overflow,
                    de_exp2,
                );
            }

            let u_mag2 = ur * ur + ui * ui;
            if is_julia {
                if ref_idx == ref_max {
                    let cr = self.orbit.seed_re.to_f64();
                    let ci = self.orbit.seed_im.to_f64();
                    let (mut fr, mut fi) = (z_r, z_i);
                    while iter < max_iter {
                        if !(fr * fr + fi * fi < bailout) {
                            return (iter, fr, fi, ref_escaped, dr, di, de_overflow, de_exp2);
                        }
                        if !de_overflow {
                            let (ndr, ndi) = step_conformal_deriv(formula, fr, fi, dr, di, 0.0);
                            dr = ndr;
                            di = ndi;
                            rescale_julia_de(&mut dr, &mut di, &mut de_exp2, &mut de_overflow);
                        }
                        let (nr, ni) = step_direct_f64(formula, fr, fi, cr, ci);
                        fr = nr;
                        fi = ni;
                        iter += 1;
                    }
                    return (max_iter, fr, fi, ref_escaped, dr, di, de_overflow, de_exp2);
                }
                let [d0u_rb, d0u_ib] = self.orbit.z_minus_z0[ref_idx];
                let d0u_r = d0u_rb * inv_s + ur;
                let d0u_i = d0u_ib * inv_s + ui;
                let d0u_mag2 = d0u_r * d0u_r + d0u_i * d0u_i;
                if d0u_mag2 < u_mag2 {
                    if d0u_mag2 >= transition_u_sq || !d0u_mag2.is_finite() {
                        return self.trace_with_de_unscaled(
                            dc_re,
                            dc_im,
                            d0u_r * s,
                            d0u_i * s,
                            0,
                            iter,
                            hit_exhausted,
                            dr,
                            di,
                            add_c,
                            de_overflow,
                            de_exp2,
                        );
                    }
                    ur = d0u_r;
                    ui = d0u_i;
                    ref_idx = 0;
                    zr = z_slice[0][0];
                    zi = z_slice[0][1];
                }
            } else {
                let zu_r = z_r * inv_s;
                let zu_i = z_i * inv_s;
                if zu_r * zu_r + zu_i * zu_i < u_mag2 || ref_idx == ref_max {
                    if ref_idx == ref_max && ref_escaped {
                        hit_exhausted = true;
                    }
                    if z_mag2 >= Self::UNSCALE_MAG_THRESHOLD * Self::UNSCALE_MAG_THRESHOLD
                        || !z_mag2.is_finite()
                    {
                        return self.trace_with_de_unscaled(
                            dc_re,
                            dc_im,
                            z_r,
                            z_i,
                            0,
                            iter,
                            hit_exhausted,
                            dr,
                            di,
                            add_c,
                            de_overflow,
                            de_exp2,
                        );
                    }
                    ur = zu_r;
                    ui = zu_i;
                    ref_idx = 0;
                    zr = 0.0;
                    zi = 0.0;
                }
            }

            if !de_overflow {
                let (ndr, ndi) = step_conformal_deriv(formula, z_r, z_i, dr, di, add_c);
                if is_julia {
                    dr = ndr;
                    di = ndi;
                    rescale_julia_de(&mut dr, &mut di, &mut de_exp2, &mut de_overflow);
                } else if ndr.is_finite() && ndi.is_finite() && ndr.abs() < 1e150 && ndi.abs() < 1e150 {
                    dr = ndr;
                    di = ndi;
                } else {
                    de_overflow = true;
                }
            }

            let (nur, nui) = step_delta_rescaled(formula, zr, zi, ur, ui, dcr_u, dci_u, s);
            ur = nur;
            ui = nui;
            ref_idx += 1;
            iter += 1;

            let u2 = ur * ur + ui * ui;
            if u2 >= transition_u_sq || !u2.is_finite() {
                return self.trace_with_de_unscaled(
                    dc_re,
                    dc_im,
                    s * ur,
                    s * ui,
                    ref_idx,
                    iter,
                    hit_exhausted,
                    dr,
                    di,
                    add_c,
                    de_overflow,
                    de_exp2,
                );
            }
        }

        let final_idx = ref_idx.min(ref_max);
        let z_r = z_slice[final_idx][0] + s * ur;
        let z_i = z_slice[final_idx][1] + s * ui;
        (
            max_iter,
            z_r,
            z_i,
            outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted),
            dr,
            di,
            de_overflow,
            de_exp2,
        )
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
fn diffabs(a: f64, b: f64) -> f64 {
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

/// Cancellation-free `(|a + s*u| - |a|) / s` for rescaled Burning Ship perturbation.
#[inline(always)]
fn diffabs_scaled(a: f64, u: f64, s: f64) -> f64 {
    let au = a / s;
    if au.is_finite() {
        diffabs(au, u)
    } else if a.is_nan() {
        f64::NAN
    } else if a >= 0.0 {
        u
    } else {
        -u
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

#[allow(clippy::too_many_arguments)]
#[inline(always)]
fn step_delta_rescaled(
    formula: PerturbFormula,
    zr: f64,
    zi: f64,
    ur: f64,
    ui: f64,
    dcr_u: f64,
    dci_u: f64,
    s: f64,
) -> (f64, f64) {
    match formula {
        PerturbFormula::Mandel => {
            let nr = 2.0 * (zr * ur - zi * ui) + s * (ur * ur - ui * ui) + dcr_u;
            let ni = 2.0 * (zr * ui + zi * ur + s * ur * ui) + dci_u;
            (nr, ni)
        }
        PerturbFormula::Mbar => {
            let nr = 2.0 * (zr * ur - zi * ui) + s * (ur * ur - ui * ui) + dcr_u;
            let ni = -2.0 * (zr * ui + zi * ur + s * ur * ui) + dci_u;
            (nr, ni)
        }
        PerturbFormula::BurningShip => {
            let ua = diffabs_scaled(zr, ur, s);
            let ub = diffabs_scaled(zi, ui, s);
            let nr = 2.0 * (zr * ur - zi * ui) + s * (ur * ur - ui * ui) + dcr_u;
            let ni = 2.0 * (zr.abs() * ub + zi.abs() * ua + s * ua * ub) + dci_u;
            (nr, ni)
        }
        PerturbFormula::Mandel3 => {
            let dr = s * ur;
            let di = s * ui;
            let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
            let (u2r, u2i) = cmul(ur, ui, ur, ui);
            let (rr, ri) = cmul(ur, ui, pr + s * (s * u2r), pi + s * (s * u2i));
            (rr + dcr_u, ri + dci_u)
        }
        PerturbFormula::Mandel4 => {
            let dr = s * ur;
            let di = s * ui;
            let (w2u_r, w2u_i) = cmul(ur, ui, 2.0 * zr + dr, 2.0 * zi + di);
            let (z2r, z2i) = cmul(zr, zi, zr, zi);
            let (rr, ri) = cmul(w2u_r, w2u_i, 2.0 * z2r + s * w2u_r, 2.0 * z2i + s * w2u_i);
            (rr + dcr_u, ri + dci_u)
        }
        PerturbFormula::Mandel5 => {
            let dr = s * ur;
            let di = s * ui;
            let (w2u_r, w2u_i) = cmul(ur, ui, 2.0 * zr + dr, 2.0 * zi + di);
            let (z2r, z2i) = cmul(zr, zi, zr, zi);
            let (w4u_r, w4u_i) = cmul(w2u_r, w2u_i, 2.0 * z2r + s * w2u_r, 2.0 * z2i + s * w2u_i);
            let (z4r, z4i) = cmul(z2r, z2i, z2r, z2i);
            let (t1r, t1i) = cmul(zr, zi, w4u_r, w4u_i);
            let (t2r, t2i) = cmul(ur, ui, z4r + s * w4u_r, z4i + s * w4u_i);
            (t1r + t2r + dcr_u, t1i + t2i + dci_u)
        }
        PerturbFormula::Mandel6 => {
            let dr = s * ur;
            let di = s * ui;
            let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
            let (u2r, u2i) = cmul(ur, ui, ur, ui);
            let (w3u_r, w3u_i) = cmul(ur, ui, pr + s * (s * u2r), pi + s * (s * u2i));
            let (z2r, z2i) = cmul(zr, zi, zr, zi);
            let (z3r, z3i) = cmul(zr, zi, z2r, z2i);
            let (rr, ri) = cmul(w3u_r, w3u_i, 2.0 * z3r + s * w3u_r, 2.0 * z3i + s * w3u_i);
            (rr + dcr_u, ri + dci_u)
        }
        PerturbFormula::Mandel9 => {
            let dr = s * ur;
            let di = s * ui;
            let (pr, pi) = cmul(3.0 * zr, 3.0 * zi, zr + dr, zi + di);
            let (u2r, u2i) = cmul(ur, ui, ur, ui);
            let (w3u_r, w3u_i) = cmul(ur, ui, pr + s * (s * u2r), pi + s * (s * u2i));
            let (z2r, z2i) = cmul(zr, zi, zr, zi);
            let (wr, wi) = cmul(zr, zi, z2r, z2i);
            let (t1r, t1i) = cmul(3.0 * wr, 3.0 * wi, wr + s * w3u_r, wi + s * w3u_i);
            let (w3u_sq_r, w3u_sq_i) = cmul(w3u_r, w3u_i, w3u_r, w3u_i);
            let (rr, ri) = cmul(
                w3u_r,
                w3u_i,
                t1r + s * (s * w3u_sq_r),
                t1i + s * (s * w3u_sq_i),
            );
            (rr + dcr_u, ri + dci_u)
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
    fn diffabs_scaled_handles_tiny_scale_zero_ref_and_nan() {
        // At a == 0.0, s = 1e-250, u = -2.0: s*u underflows or stays tiny; sign must flip to +2.0.
        assert_eq!(diffabs_scaled(0.0, -2.0, 1e-250), 2.0);
        assert_eq!(diffabs_scaled(0.0, -1e-100, 1e-250), 1e-100);
        assert_eq!(diffabs_scaled(0.0, 2.0, 1e-250), 2.0);
        // Large |a|/s -> ±Inf fallback.
        assert_eq!(diffabs_scaled(1.0, -2.0, 1e-320), -2.0);
        assert_eq!(diffabs_scaled(-1.0, -2.0, 1e-320), 2.0);
        assert!(diffabs_scaled(f64::NAN, 1.0, 1e-250).is_nan());
    }

    #[test]
    fn max_mag2_4_propagates_nan_from_every_lane() {
        for lane in 0..4 {
            let mut re = [0.0_f64; 4];
            re[lane] = f64::NAN;
            assert!(
                max_mag2_4(re, [0.0; 4]).is_nan(),
                "lane {lane} NaN was swallowed"
            );
            assert!(
                max_4_nan_prop(re).is_nan(),
                "max_4_nan_prop lane {lane} NaN was swallowed"
            );
        }
    }
}
