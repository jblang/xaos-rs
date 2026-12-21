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

#[inline(always)]
fn max_mag2_4(re: [f64; 4], im: [f64; 4]) -> f64 {
    let mut best = 0.0_f64;
    for lane in 0..4 {
        let m2 = re[lane] * re[lane] + im[lane] * im[lane];
        if !(m2 <= best) {
            best = m2;
        }
    }
    best
}

#[inline(always)]
fn max_4_nan_prop(v: [f64; 4]) -> f64 {
    let mut best = v[0];
    for &x in &v[1..] {
        if !(x <= best) {
            best = x;
        }
    }
    best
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
        let add_c = if self.orbit.is_julia { 0.0 } else { step };
        let (iter, z_r, z_i, hit_ex, dr, di, de_overflow) = if self.scale == 1.0 {
            self.trace_with_de_unscaled(dc_re, dc_im, d_re, d_im, ref_idx, 0, false, step, 0.0, add_c, false)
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
                step,
                0.0,
                add_c,
            )
        };
        let z_mag2 = z_r * z_r + z_i * z_i;
        let sample = self.finish_sample(dx_from_origin, dy_from_origin, (iter, z_mag2, hit_ex));
        let d_px = if sample.is_interior() || de_overflow || !(z_mag2.is_finite() && z_mag2 > 1.0) {
            0.0
        } else {
            let dz_mag = dr.hypot(di);
            if dz_mag.is_finite() && dz_mag > 1e-300 {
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
                self.trace_rescaled(d_re, d_im, delta_re, delta_im, delta_re, delta_im, 1, 0)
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

        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len().saturating_sub(1);
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let use_bla = self.use_bla();

        if self.scale != 1.0 {
            let s = self.scale;
            let inv_s = 1.0 / s;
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

            let mut ref_idx = 1usize;
            let mut iter = 0u32;

            let init_max_u2 = max_mag2_4(u_re, u_im);
            if !(init_max_u2 < transition_u_sq) {
                return core::array::from_fn(|lane| {
                    let res = self.trace_unscaled(
                        dc_re[lane],
                        dc_im[lane],
                        dc_re[lane],
                        dc_im[lane],
                        ref_idx,
                        iter,
                        false,
                    );
                    self.finish_sample(dx[lane], dy[lane], res)
                });
            }

            while iter < max_iter && ref_idx < ref_max {
                if use_bla && ref_idx >= 1 {
                    let max_u2 = max_mag2_4(u_re, u_im);
                    let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                    if let Some((node, skip)) = self
                        .orbit
                        .bla
                        .find_rescaled(ref_idx, max_skip, max_u2, inv_s, dc_mag_max)
                    {
                        let mut any_transition = false;
                        for lane in 0..4 {
                            let ur = u_re[lane];
                            let ui = u_im[lane];
                            let nr = node.a_re * ur - node.a_im * ui + node.b_re * delta_re[lane]
                                - node.b_im * delta_im[lane];
                            let ni = node.a_re * ui
                                + node.a_im * ur
                                + node.b_re * delta_im[lane]
                                + node.b_im * delta_re[lane];
                            u_re[lane] = nr;
                            u_im[lane] = ni;
                            let nm2 = nr * nr + ni * ni;
                            if nm2 >= transition_u_sq || !nm2.is_finite() {
                                any_transition = true;
                            }
                        }
                        ref_idx += skip;
                        iter += skip as u32;
                        if any_transition {
                            break;
                        }
                        continue;
                    }
                }

                let zr = ref_re[ref_idx];
                let zi = ref_im[ref_idx];
                let mut any_diverge = false;
                let mut next_u_re = [0.0; 4];
                let mut next_u_im = [0.0; 4];

                for lane in 0..4 {
                    let ur = u_re[lane];
                    let ui = u_im[lane];
                    let dz_r = s * ur;
                    let dz_i = s * ui;
                    let z_r = zr + dz_r;
                    let z_i = zi + dz_i;
                    let z_mag2 = z_r * z_r + z_i * z_i;
                    let zu_r = z_r * inv_s;
                    let zu_i = z_i * inv_s;
                    let u_mag2 = ur * ur + ui * ui;
                    if !(z_mag2 < bailout) || zu_r * zu_r + zu_i * zu_i < u_mag2 {
                        any_diverge = true;
                    }
                    let nr = 2.0 * (zr * ur - zi * ui) + s * (ur * ur - ui * ui) + delta_re[lane];
                    let ni = 2.0 * (zr * ui + zi * ur + s * ur * ui) + delta_im[lane];
                    next_u_re[lane] = nr;
                    next_u_im[lane] = ni;
                    let nm2 = nr * nr + ni * ni;
                    if nm2 >= transition_u_sq || !nm2.is_finite() {
                        any_diverge = true;
                    }
                }

                if any_diverge {
                    break;
                }

                u_re = next_u_re;
                u_im = next_u_im;
                ref_idx += 1;
                iter += 1;
            }

            return core::array::from_fn(|lane| {
                let res = self.trace_rescaled(
                    dc_re[lane],
                    dc_im[lane],
                    delta_re[lane],
                    delta_im[lane],
                    u_re[lane],
                    u_im[lane],
                    ref_idx,
                    iter,
                );
                self.finish_sample(dx[lane], dy[lane], res)
            });
        }

        let orig_dc_re = dc_re;
        let orig_dc_im = dc_im;
        let mut dc_re = dc_re;
        let mut dc_im = dc_im;
        let mut dz_re = dc_re;
        let mut dz_im = dc_im;
        let dc_mag_max = max_mag2_4(dc_re, dc_im).sqrt();
        let bla_max_r_z_sq = if use_bla {
            self.orbit.bla.max_r_z_sq
        } else {
            0.0
        };
        let ref_escaped = self.orbit.escaped;
        let mut active: u8 = 0b1111;
        let mut stashed_mask: u8 = 0;
        let mut stash_re = [0.0_f64; 4];
        let mut stash_im = [0.0_f64; 4];
        let mut stash_iter = [0u32; 4];
        let mut out_iter = [max_iter; 4];
        let mut out_mag2 = [0.0_f64; 4];
        let mut out_ex = [false; 4];
        let mut ref_idx = 1usize;
        let mut iter = 0u32;

        while iter < max_iter && active != 0 {
            let dz_mag2 = [
                dz_re[0] * dz_re[0] + dz_im[0] * dz_im[0],
                dz_re[1] * dz_re[1] + dz_im[1] * dz_im[1],
                dz_re[2] * dz_re[2] + dz_im[2] * dz_im[2],
                dz_re[3] * dz_re[3] + dz_im[3] * dz_im[3],
            ];
            let max_dz2 = max_4_nan_prop(dz_mag2);

            if max_dz2 < bla_max_r_z_sq && ref_idx >= 1 && ref_idx < ref_max {
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if let Some((node, skip)) = self
                    .orbit
                    .bla
                    .find_unscaled(ref_idx, max_skip, max_dz2, dc_mag_max)
                {
                    for lane in 0..4 {
                        let dr = dz_re[lane];
                        let di = dz_im[lane];
                        dz_re[lane] = node.a_re * dr - node.a_im * di + node.b_re * dc_re[lane]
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
            }

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
            let mut z_r = [0.0_f64; 4];
            let mut z_i = [0.0_f64; 4];
            let mut z_mag2 = [0.0_f64; 4];
            let mut esc_mask = 0u8;
            let mut rebase_mask = 0u8;

            for lane in 0..4 {
                let r = zr + dz_re[lane];
                let i = zi + dz_im[lane];
                z_r[lane] = r;
                z_i[lane] = i;
                z_mag2[lane] = r * r + i * i;
            }
            for lane in 0..4 {
                let bit = 1u8 << lane;
                if (active & bit) != 0 {
                    if !(z_mag2[lane] < bailout) {
                        esc_mask |= bit;
                    } else if z_mag2[lane] < dz_mag2[lane] {
                        rebase_mask |= bit;
                    }
                }
            }

            if esc_mask != 0 {
                for lane in 0..4 {
                    let bit = 1u8 << lane;
                    if (esc_mask & bit) != 0 {
                        out_iter[lane] = iter;
                        out_mag2[lane] = z_mag2[lane];
                        out_ex[lane] =
                            outlived_escaped_ref(ref_escaped, ref_max, iter, out_ex[lane]);
                        active &= !bit;
                        dz_re[lane] = 0.0;
                        dz_im[lane] = 0.0;
                        dc_re[lane] = 0.0;
                        dc_im[lane] = 0.0;
                    }
                }
                if active == 0 || active.count_ones() == 1 {
                    break;
                }
            }

            let rebase_active = rebase_mask & active;
            if ref_idx == ref_max || rebase_active == active {
                let mark_ex = ref_idx == ref_max && ref_escaped;
                for lane in 0..4 {
                    if (active & (1u8 << lane)) != 0 {
                        if mark_ex {
                            out_ex[lane] = true;
                        }
                        dz_re[lane] = z_r[lane];
                        dz_im[lane] = z_i[lane];
                    }
                }
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            } else if rebase_active != 0 {
                let remaining = active & !rebase_active;
                if remaining.count_ones() >= 2 {
                    for lane in 0..4 {
                        let bit = 1u8 << lane;
                        if (rebase_active & bit) != 0 {
                            stash_re[lane] = z_r[lane];
                            stash_im[lane] = z_i[lane];
                            stash_iter[lane] = iter;
                            stashed_mask |= bit;
                            active &= !bit;
                            dz_re[lane] = 0.0;
                            dz_im[lane] = 0.0;
                            dc_re[lane] = 0.0;
                            dc_im[lane] = 0.0;
                        }
                    }
                } else {
                    break;
                }
            }

            let two_zr = 2.0 * zr;
            let two_zi = 2.0 * zi;
            for lane in 0..4 {
                let dr = dz_re[lane];
                let di = dz_im[lane];
                let tr = two_zr + dr;
                let ti = two_zi + di;
                dz_re[lane] = tr * dr - ti * di + dc_re[lane];
                dz_im[lane] = tr * di + ti * dr + dc_im[lane];
            }
            ref_idx += 1;
            iter += 1;
        }

        if active != 0 {
            if iter < max_iter {
                for lane in 0..4 {
                    if (active & (1u8 << lane)) != 0 {
                        let (it, m2, ex) = self.trace_unscaled(
                            orig_dc_re[lane],
                            orig_dc_im[lane],
                            dz_re[lane],
                            dz_im[lane],
                            ref_idx,
                            iter,
                            out_ex[lane],
                        );
                        out_iter[lane] = it;
                        out_mag2[lane] = m2;
                        out_ex[lane] = ex;
                    }
                }
            } else {
                for lane in 0..4 {
                    if (active & (1u8 << lane)) != 0 {
                        out_iter[lane] = max_iter;
                        out_mag2[lane] = 0.0;
                        out_ex[lane] =
                            outlived_escaped_ref(ref_escaped, ref_max, max_iter, out_ex[lane]);
                    }
                }
            }
        }

        if stashed_mask != 0 {
            for lane in 0..4 {
                if (stashed_mask & (1u8 << lane)) != 0 {
                    let (it, m2, ex) = self.trace_unscaled(
                        orig_dc_re[lane],
                        orig_dc_im[lane],
                        stash_re[lane],
                        stash_im[lane],
                        0,
                        stash_iter[lane],
                        out_ex[lane],
                    );
                    out_iter[lane] = it;
                    out_mag2[lane] = m2;
                    out_ex[lane] = ex;
                }
            }
        }

        core::array::from_fn(|lane| {
            self.finish_sample(
                dx[lane],
                dy[lane],
                (out_iter[lane], out_mag2[lane], out_ex[lane]),
            )
        })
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
        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len().saturating_sub(1);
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

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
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
    ) -> (u32, f64, bool) {
        let s = self.scale;
        let inv_s = 1.0 / s;

        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len().saturating_sub(1);
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let use_bla = self.use_bla();
        let dc_mag = s * delta_re.hypot(delta_im);
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

        let mut hit_exhausted = false;
        let initial_u_mag2 = u_re * u_re + u_im * u_im;
        if iter < max_iter && (initial_u_mag2 >= transition_u_sq || !initial_u_mag2.is_finite()) {
            return self.trace_unscaled(dc_re, dc_im, s * u_re, s * u_im, ref_idx, iter, false);
        }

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

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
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
        let is_julia = self.orbit.is_julia;
        let formula = self.orbit.formula;
        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len().saturating_sub(1);
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let start_ref_idx = usize::from(!is_julia);
        let (dc_re, dc_im) = if is_julia {
            ([0.0; 4], [0.0; 4])
        } else {
            (d_re, d_im)
        };
        let dc_mag_max = if self.scale == 1.0 {
            max_mag2_4(dc_re, dc_im).sqrt()
        } else {
            0.0
        };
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
            let mut ref_idx = start_ref_idx;
            let mut iter = 0u32;

            let init_max_u2 = max_mag2_4(ur, ui);
            if !(init_max_u2 < transition_u_sq) {
                return core::array::from_fn(|lane| {
                    let res = self.trace_general_unscaled(
                        dc_re[lane],
                        dc_im[lane],
                        d_re[lane],
                        d_im[lane],
                        ref_idx,
                        iter,
                        false,
                    );
                    self.finish_sample(dx[lane], dy[lane], res)
                });
            }

            while iter < max_iter && ref_idx < ref_max {
                if (use_c_bla || use_r_bla) && ref_idx >= start_ref_idx {
                    let max_u2 = max_mag2_4(ur, ui);
                    let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                    if use_c_bla {
                        if let Some((node, skip)) =
                            self.orbit
                                .bla
                                .find_rescaled(ref_idx, max_skip, max_u2, inv_s, dc_mag_max)
                        {
                            let mut any_trans = false;
                            for lane in 0..4 {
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
                                if m2 >= transition_u_sq || !m2.is_finite() {
                                    any_trans = true;
                                }
                            }
                            ref_idx += skip;
                            iter += skip as u32;
                            if any_trans {
                                break;
                            }
                            continue;
                        }
                    } else if let Some((node, skip)) =
                        self.orbit
                            .real_bla
                            .find_rescaled(ref_idx, max_skip, max_u2, inv_s, dc_mag_max)
                    {
                        let mut any_trans = false;
                        for lane in 0..4 {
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
                            if m2 >= transition_u_sq || !m2.is_finite() {
                                any_trans = true;
                            }
                        }
                        ref_idx += skip;
                        iter += skip as u32;
                        if any_trans {
                            break;
                        }
                        continue;
                    }
                }

                let zr = ref_re[ref_idx];
                let zi = ref_im[ref_idx];
                let zz0r = if is_julia {
                    self.orbit.z_minus_z0_re[ref_idx] * inv_s
                } else {
                    0.0
                };
                let zz0i = if is_julia {
                    self.orbit.z_minus_z0_im[ref_idx] * inv_s
                } else {
                    0.0
                };
                let mut any_diverge = false;
                let mut nur = [0.0_f64; 4];
                let mut nui = [0.0_f64; 4];
                for lane in 0..4 {
                    let dz_r = s * ur[lane];
                    let dz_i = s * ui[lane];
                    let z_r = zr + dz_r;
                    let z_i = zi + dz_i;
                    let z_mag2 = z_r * z_r + z_i * z_i;
                    let u_mag2 = ur[lane] * ur[lane] + ui[lane] * ui[lane];
                    if !(z_mag2 < bailout) {
                        any_diverge = true;
                    } else if !is_julia {
                        let zu_r = z_r * inv_s;
                        let zu_i = z_i * inv_s;
                        if zu_r * zu_r + zu_i * zu_i < u_mag2 {
                            any_diverge = true;
                        }
                    } else {
                        let d0u_r = zz0r + ur[lane];
                        let d0u_i = zz0i + ui[lane];
                        if d0u_r * d0u_r + d0u_i * d0u_i < u_mag2 {
                            any_diverge = true;
                        }
                    }
                    let (nr, ni) = step_delta_rescaled(
                        formula,
                        zr,
                        zi,
                        ur[lane],
                        ui[lane],
                        dcr_u[lane],
                        dci_u[lane],
                        s,
                    );
                    nur[lane] = nr;
                    nui[lane] = ni;
                    let m2 = nr * nr + ni * ni;
                    if m2 >= transition_u_sq || !m2.is_finite() {
                        any_diverge = true;
                    }
                }
                if any_diverge {
                    break;
                }
                ur = nur;
                ui = nui;
                ref_idx += 1;
                iter += 1;
            }

            return core::array::from_fn(|lane| {
                let res = self.trace_general_rescaled(
                    dc_re[lane],
                    dc_im[lane],
                    dcr_u[lane],
                    dci_u[lane],
                    ur[lane],
                    ui[lane],
                    ref_idx,
                    iter,
                );
                self.finish_sample(dx[lane], dy[lane], res)
            });
        }

        // Unscaled 4-wide lockstep loop.
        let mut dz_re = d_re;
        let mut dz_im = d_im;
        let mut ref_idx = start_ref_idx;
        let mut iter = 0u32;

        while iter < max_iter && ref_idx < ref_max {
            let max_dz2 = max_mag2_4(dz_re, dz_im);
            if max_dz2 < bla_max_r_z_sq && ref_idx >= start_ref_idx {
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if use_c_bla {
                    if let Some((node, skip)) =
                        self.orbit
                            .bla
                            .find_unscaled(ref_idx, max_skip, max_dz2, dc_mag_max)
                    {
                        for lane in 0..4 {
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

            let zr = ref_re[ref_idx];
            let zi = ref_im[ref_idx];
            let mut any_diverge = false;
            for lane in 0..4 {
                let z_r = zr + dz_re[lane];
                let z_i = zi + dz_im[lane];
                let z_mag2 = z_r * z_r + z_i * z_i;
                let dz_mag2 = dz_re[lane] * dz_re[lane] + dz_im[lane] * dz_im[lane];
                if !(z_mag2 < bailout) || (!is_julia && z_mag2 < dz_mag2) {
                    any_diverge = true;
                } else if is_julia {
                    let d0r = self.orbit.z_minus_z0_re[ref_idx] + dz_re[lane];
                    let d0i = self.orbit.z_minus_z0_im[ref_idx] + dz_im[lane];
                    if d0r * d0r + d0i * d0i < dz_mag2 {
                        any_diverge = true;
                    }
                }
            }
            if any_diverge {
                break;
            }
            for lane in 0..4 {
                let (nr, ni) = step_delta_unscaled(
                    formula,
                    zr,
                    zi,
                    dz_re[lane],
                    dz_im[lane],
                    dc_re[lane],
                    dc_im[lane],
                );
                dz_re[lane] = nr;
                dz_im[lane] = ni;
            }
            ref_idx += 1;
            iter += 1;
        }

        core::array::from_fn(|lane| {
            let res = self.trace_general_unscaled(
                dc_re[lane],
                dc_im[lane],
                dz_re[lane],
                dz_im[lane],
                ref_idx,
                iter,
                false,
            );
            self.finish_sample(dx[lane], dy[lane], res)
        })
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
        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len().saturating_sub(1);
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

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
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
                let d0r = self.orbit.z_minus_z0_re[ref_idx] + dz_re;
                let d0i = self.orbit.z_minus_z0_im[ref_idx] + dz_im;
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
                        );
                    }
                    ref_idx = 0;
                    zr = ref_re[0];
                    zi = ref_im[0];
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
    ) -> (u32, f64, bool) {
        let s = self.scale;
        let inv_s = 1.0 / s;
        let formula = self.orbit.formula;
        let is_julia = self.orbit.is_julia;
        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len().saturating_sub(1);
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let start_ref_idx = usize::from(!is_julia);
        let conformal = formula.is_conformal();
        let use_c_bla = conformal && self.use_bla();
        let use_r_bla = !conformal && self.use_real_bla();
        let dc_mag = s * dcr_u.hypot(dci_u);
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

        let mut hit_exhausted = false;
        let init_u2 = ur * ur + ui * ui;
        if iter < max_iter && (init_u2 >= transition_u_sq || !init_u2.is_finite()) {
            return self.trace_general_unscaled(
                dc_re,
                dc_im,
                s * ur,
                s * ui,
                ref_idx,
                iter,
                false,
            );
        }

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

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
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
                let d0u_r = self.orbit.z_minus_z0_re[ref_idx] * inv_s + ur;
                let d0u_i = self.orbit.z_minus_z0_im[ref_idx] * inv_s + ui;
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
                    zr = ref_re[0];
                    zi = ref_im[0];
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
        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len().saturating_sub(1);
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

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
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
                let d0r = self.orbit.z_minus_z0_re[ref_idx] + dz_re;
                let d0i = self.orbit.z_minus_z0_im[ref_idx] + dz_im;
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
                        );
                    }
                    ref_idx = 0;
                    zr = ref_re[0];
                    zi = ref_im[0];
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
        let z_r = ref_re[final_idx] + dz_re;
        let z_i = ref_im[final_idx] + dz_im;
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
    ) -> (u32, f64, f64, bool) {
        let s = self.scale;
        let inv_s = 1.0 / s;
        let formula = self.orbit.formula;
        let is_julia = self.orbit.is_julia;
        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len().saturating_sub(1);
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let start_ref_idx = usize::from(!is_julia);
        let conformal = formula.is_conformal();
        let use_c_bla = conformal && self.use_bla();
        let use_r_bla = !conformal && self.use_real_bla();
        let dc_mag = s * dcr_u.hypot(dci_u);
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

        let mut hit_exhausted = false;
        let init_u2 = ur * ur + ui * ui;
        if iter < max_iter && (init_u2 >= transition_u_sq || !init_u2.is_finite()) {
            return self.trace_with_aux_unscaled(
                dc_re,
                dc_im,
                s * ur,
                s * ui,
                ref_idx,
                iter,
                false,
            );
        }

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

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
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
                let d0u_r = self.orbit.z_minus_z0_re[ref_idx] * inv_s + ur;
                let d0u_i = self.orbit.z_minus_z0_im[ref_idx] * inv_s + ui;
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
                    zr = ref_re[0];
                    zi = ref_im[0];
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
        let z_r = ref_re[final_idx] + s * ur;
        let z_i = ref_im[final_idx] + s * ui;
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
    ) -> (u32, f64, f64, bool, f64, f64, bool) {
        let formula = self.orbit.formula;
        let is_julia = self.orbit.is_julia;
        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len().saturating_sub(1);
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
                        if ndr.is_finite()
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

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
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
                );
            }

            if !de_overflow {
                let (ndr, ndi) = step_conformal_deriv(formula, z_r, z_i, dr, di, add_c);
                if ndr.is_finite() && ndi.is_finite() && ndr.abs() < 1e150 && ndi.abs() < 1e150 {
                    dr = ndr;
                    di = ndi;
                } else {
                    de_overflow = true;
                }
            }

            if is_julia {
                if ref_idx == ref_max {
                    let cr = self.orbit.seed_re.to_f64();
                    let ci = self.orbit.seed_im.to_f64();
                    let (mut fr, mut fi) = (z_r, z_i);
                    while iter < max_iter {
                        if !(fr * fr + fi * fi < bailout) {
                            return (iter, fr, fi, ref_escaped, dr, di, de_overflow);
                        }
                        let (nr, ni) = step_direct_f64(formula, fr, fi, cr, ci);
                        fr = nr;
                        fi = ni;
                        iter += 1;
                        if iter < max_iter && !de_overflow && fr * fr + fi * fi < bailout {
                            let (ndr, ndi) = step_conformal_deriv(formula, fr, fi, dr, di, 0.0);
                            if ndr.is_finite()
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
                    }
                    return (max_iter, fr, fi, ref_escaped, dr, di, de_overflow);
                }
                let d0r = self.orbit.z_minus_z0_re[ref_idx] + dz_re;
                let d0i = self.orbit.z_minus_z0_im[ref_idx] + dz_im;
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
                            dr,
                            di,
                            add_c,
                        );
                    }
                    ref_idx = 0;
                    zr = ref_re[0];
                    zi = ref_im[0];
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
                        dr,
                        di,
                        add_c,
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
        let z_r = ref_re[final_idx] + dz_re;
        let z_i = ref_im[final_idx] + dz_im;
        (
            max_iter,
            z_r,
            z_i,
            outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted),
            dr,
            di,
            de_overflow,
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
        mut dr: f64,
        mut di: f64,
        add_c: f64,
    ) -> (u32, f64, f64, bool, f64, f64, bool) {
        let s = self.scale;
        let inv_s = 1.0 / s;
        let formula = self.orbit.formula;
        let is_julia = self.orbit.is_julia;
        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len().saturating_sub(1);
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let start_ref_idx = usize::from(!is_julia);
        let use_c_bla = self.use_bla();
        let dc_mag = s * dcr_u.hypot(dci_u);
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

        let mut hit_exhausted = false;
        let mut de_overflow = false;
        let init_u2 = ur * ur + ui * ui;
        if iter < max_iter && (init_u2 >= transition_u_sq || !init_u2.is_finite()) {
            return self.trace_with_de_unscaled(
                dc_re,
                dc_im,
                s * ur,
                s * ui,
                ref_idx,
                iter,
                false,
                dr,
                di,
                add_c,
                de_overflow,
            );
        }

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
                        if ndr.is_finite()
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
                        );
                    }
                    continue;
                }
            }

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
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
                );
            }

            if !de_overflow {
                let (ndr, ndi) = step_conformal_deriv(formula, z_r, z_i, dr, di, add_c);
                if ndr.is_finite() && ndi.is_finite() && ndr.abs() < 1e150 && ndi.abs() < 1e150 {
                    dr = ndr;
                    di = ndi;
                } else {
                    de_overflow = true;
                }
            }

            let u_mag2 = ur * ur + ui * ui;
            if is_julia {
                if ref_idx == ref_max {
                    let cr = self.orbit.seed_re.to_f64();
                    let ci = self.orbit.seed_im.to_f64();
                    let (mut fr, mut fi) = (z_r, z_i);
                    while iter < max_iter {
                        if !(fr * fr + fi * fi < bailout) {
                            return (iter, fr, fi, ref_escaped, dr, di, de_overflow);
                        }
                        let (nr, ni) = step_direct_f64(formula, fr, fi, cr, ci);
                        fr = nr;
                        fi = ni;
                        iter += 1;
                        if iter < max_iter && !de_overflow && fr * fr + fi * fi < bailout {
                            let (ndr, ndi) = step_conformal_deriv(formula, fr, fi, dr, di, 0.0);
                            if ndr.is_finite()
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
                    }
                    return (max_iter, fr, fi, ref_escaped, dr, di, de_overflow);
                }
                let d0u_r = self.orbit.z_minus_z0_re[ref_idx] * inv_s + ur;
                let d0u_i = self.orbit.z_minus_z0_im[ref_idx] * inv_s + ui;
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
                        );
                    }
                    ur = d0u_r;
                    ui = d0u_i;
                    ref_idx = 0;
                    zr = ref_re[0];
                    zi = ref_im[0];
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
                );
            }
        }

        let final_idx = ref_idx.min(ref_max);
        let z_r = ref_re[final_idx] + s * ur;
        let z_i = ref_im[final_idx] + s * ui;
        (
            max_iter,
            z_r,
            z_i,
            outlived_escaped_ref(ref_escaped, ref_max, max_iter, hit_exhausted),
            dr,
            di,
            de_overflow,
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
    let su = s * u;
    if a >= 0.0 {
        if a + su >= 0.0 {
            u
        } else {
            -2.0 * (a / s) - u
        }
    } else if a + su > 0.0 {
        2.0 * (a / s) + u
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
fn step_direct_f64(formula: PerturbFormula, zr: f64, zi: f64, cr: f64, ci: f64) -> (f64, f64) {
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
