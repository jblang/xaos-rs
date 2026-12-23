// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Partly ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/formulas.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/docalc.h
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

//! Scalar aux-returning formula evaluator for all 32 built-in formulas.
//!
//! Kept completely separate from the 4-wide SIMD kernel loops so default rendering
//! (when `ColoringSpec::needs_aux()` is false) pays zero overhead.

use crate::palette::{AuxSample, FractalSample};

use super::super::standard::is_in_main_cardioid_or_period2_bulb;
use super::{FormulaId, KernelParams, PeriodTracker};

const POLE_EPS: f64 = 1e-30;
const NEWTON_CONV_EPS_SQ: f64 = 1e-6;
const MAGNET_INF_BAILOUT: f64 = 100.0 * 100.0;

const INV_LOG2_3: f64 = 0.630_929_753_571_457_5;
const INV_LOG2_4: f64 = 0.5;
const INV_LOG2_5: f64 = 0.430_676_558_073_393_06;
const INV_LOG2_6: f64 = 0.386_852_807_234_541_63;
const INV_LOG2_9: f64 = 0.315_464_876_785_728_77;

#[inline(always)]
fn pack_aux(zr: f64, zi: f64, pr: f64, pi: f64) -> AuxSample {
    AuxSample {
        z_re: zr as f32,
        z_im: zi as f32,
        c_re: pr as f32,
        c_im: pi as f32,
        dist_est: -1.0,
    }
}

#[inline(always)]
fn pack_aux_de(zr: f64, zi: f64, pr: f64, pi: f64, dist_est: f32) -> AuxSample {
    AuxSample {
        z_re: zr as f32,
        z_im: zi as f32,
        c_re: pr as f32,
        c_im: pi as f32,
        dist_est,
    }
}

#[inline(always)]
fn finalize_de_px(z2: f64, dzr: f64, dzi: f64, pixel_step: f64, overflow: bool) -> f32 {
    if overflow || !(z2.is_finite() && z2 > 1.0) {
        return 0.0;
    }
    let dz_mag = dzr.hypot(dzi);
    if !(dz_mag.is_finite() && dz_mag > 1e-300) {
        return 0.0;
    }
    let step = pixel_step.max(1e-300);
    let d_px = (0.5 * z2.sqrt() * z2.ln() / dz_mag) / step;
    if d_px.is_finite() {
        d_px.clamp(0.0, 1e6) as f32
    } else {
        0.0
    }
}

/// Evaluates complex polynomial `p * z^(p - 1)` for analytic derivative updates.
#[inline(always)]
#[allow(clippy::too_many_arguments)]
fn mul_deriv_multibrot(
    formula: FormulaId,
    zr: f64,
    zi: f64,
    rp: f64,
    ip: f64,
    dzr: f64,
    dzi: f64,
    add_c: f64,
) -> (f64, f64) {
    let (mr, mi) = match formula {
        FormulaId::Mandel => (2.0 * zr, 2.0 * zi),
        FormulaId::Mandel3 => (3.0 * (rp - ip), 6.0 * zr * zi),
        FormulaId::Mandel4 => (4.0 * zr * (rp - 3.0 * ip), 4.0 * zi * (3.0 * rp - ip)),
        FormulaId::Mandel5 => (
            5.0 * (rp * rp - 6.0 * rp * ip + ip * ip),
            20.0 * zr * zi * (rp - ip),
        ),
        FormulaId::Mandel6 => {
            let r4 = rp * rp - 6.0 * rp * ip + ip * ip;
            let i4 = 4.0 * zr * zi * (rp - ip);
            (6.0 * (zr * r4 - zi * i4), 6.0 * (zr * i4 + zi * r4))
        }
        FormulaId::Mandel9 => {
            // z^8 = (z^4)^2
            let r4 = rp * rp - 6.0 * rp * ip + ip * ip;
            let i4 = 4.0 * zr * zi * (rp - ip);
            (9.0 * (r4 * r4 - i4 * i4), 18.0 * r4 * i4)
        }
        _ => (1.0, 0.0),
    };
    (mr * dzr - mi * dzi + add_c, mr * dzi + mi * dzr)
}

#[inline(always)]
fn step_multibrot(
    formula: FormulaId,
    zr: &mut f64,
    zi: &mut f64,
    rp: &mut f64,
    ip: &mut f64,
    pr: f64,
    pi: f64,
) {
    match formula {
        FormulaId::Mandel => {
            *zi = (*zi * *zr) * 2.0 + pi;
            *zr = *rp - *ip + pr;
        }
        FormulaId::Mandel3 => {
            let nr = *zr * (*rp - 3.0 * *ip) + pr;
            *zi = *zi * (3.0 * *rp - *ip) + pi;
            *zr = nr;
        }
        FormulaId::Mandel4 => {
            let nr = *rp * *rp - 6.0 * *rp * *ip + *ip * *ip + pr;
            *zi = 4.0 * *zr * *zi * (*rp - *ip) + pi;
            *zr = nr;
        }
        FormulaId::Mandel5 => {
            let r4 = *rp * *rp - 6.0 * *rp * *ip + *ip * *ip;
            let i4 = 4.0 * *zr * *zi * (*rp - *ip);
            let nr = *zr * r4 - *zi * i4 + pr;
            *zi = *zr * i4 + *zi * r4 + pi;
            *zr = nr;
        }
        FormulaId::Mandel6 => {
            let r3 = *zr * (*rp - 3.0 * *ip);
            let i3 = *zi * (3.0 * *rp - *ip);
            let nr = r3 * r3 - i3 * i3 + pr;
            *zi = 2.0 * r3 * i3 + pi;
            *zr = nr;
        }
        FormulaId::Mandel9 => {
            let r3 = *zr * (*rp - 3.0 * *ip);
            let i3 = *zi * (3.0 * *rp - *ip);
            let r3s = r3 * r3;
            let i3s = i3 * i3;
            let nr = r3 * (r3s - 3.0 * i3s) + pr;
            *zi = i3 * (3.0 * r3s - i3s) + pi;
            *zr = nr;
        }
        _ => {}
    }
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

/// Evaluates any formula with analytic Distance Estimation (`dist_est` normalized in pixels)
/// for `Mandel` and `Mandel3..9` (Parameter & Julia modes). Falls back to
/// [`eval_scalar_with_aux`] (`dist_est = -1.0`) for unsupported formulas.
pub fn eval_scalar_with_de(
    p: &KernelParams,
    x: f64,
    y: f64,
    check_periodicity: bool,
    pixel_step: f64,
) -> (FractalSample, AuxSample) {
    let inv_log2_degree = match p.formula {
        FormulaId::Mandel => 1.0,
        FormulaId::Mandel3 => INV_LOG2_3,
        FormulaId::Mandel4 => INV_LOG2_4,
        FormulaId::Mandel5 => INV_LOG2_5,
        FormulaId::Mandel6 => INV_LOG2_6,
        FormulaId::Mandel9 => INV_LOG2_9,
        _ => return eval_scalar_with_aux(p, x, y, check_periodicity),
    };

    let use_peri = check_periodicity && p.periodicity_tolerance > 0.0;
    let allow_cardioid = p.formula == FormulaId::Mandel
        && !p.is_julia
        && p.z0_offset_re == 0.0
        && p.z0_offset_im == 0.0
        && p.bailout_sq >= 4.0;

    let (mut zr, mut zi, pr, pi) = p.init_zp(x, y);
    if allow_cardioid && use_peri && is_in_main_cardioid_or_period2_bulb(pr, pi) {
        return (FractalSample::interior(), pack_aux_de(zr, zi, pr, pi, 0.0));
    }

    let add_c = if p.is_julia { 0.0 } else { 1.0 };
    let mut dzr = 1.0_f64;
    let mut dzi = 0.0_f64;
    let mut de_overflow = false;
    let mut rp = zr * zr;
    let mut ip = zi * zi;
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while rp + ip < bailout && rem > 0 {
            if !de_overflow {
                let (ndr, ndi) = mul_deriv_multibrot(p.formula, zr, zi, rp, ip, dzr, dzi, add_c);
                if ndr.is_finite() && ndi.is_finite() && ndr.abs() < 1e150 && ndi.abs() < 1e150 {
                    dzr = ndr;
                    dzi = ndi;
                } else {
                    de_overflow = true;
                }
            }
            step_multibrot(p.formula, &mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
            if tracker.check_and_update(zr, zi) {
                return (FractalSample::interior(), pack_aux_de(zr, zi, pr, pi, 0.0));
            }
        }
    } else {
        while rp + ip < bailout && rem > 0 {
            if !de_overflow {
                let (ndr, ndi) = mul_deriv_multibrot(p.formula, zr, zi, rp, ip, dzr, dzi, add_c);
                if ndr.is_finite() && ndi.is_finite() && ndr.abs() < 1e150 && ndi.abs() < 1e150 {
                    dzr = ndr;
                    dzi = ndi;
                } else {
                    de_overflow = true;
                }
            }
            step_multibrot(p.formula, &mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
        }
    }

    if rem == 0 {
        (FractalSample::interior(), pack_aux_de(zr, zi, pr, pi, 0.0))
    } else {
        let z2 = rp + ip;
        let sample = FractalSample::exterior_smooth_degree(
            p.max_iterations - rem,
            z2,
            p.log_bailout,
            inv_log2_degree,
        );
        let d_px = finalize_de_px(z2, dzr, dzi, pixel_step, de_overflow);
        (sample, pack_aux_de(zr, zi, pr, pi, d_px))
    }
}

#[inline]
fn eval_multibrot_aux<F>(
    p: &KernelParams,
    x: f64,
    y: f64,
    inv_log2_degree: f64,
    use_peri: bool,
    allow_cardioid: bool,
    step: F,
) -> (FractalSample, AuxSample)
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let (mut zr, mut zi, pr, pi) = p.init_zp(x, y);
    if allow_cardioid && use_peri && is_in_main_cardioid_or_period2_bulb(pr, pi) {
        return (FractalSample::interior(), pack_aux(zr, zi, pr, pi));
    }
    let mut rp = zr * zr;
    let mut ip = zi * zi;
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while rp + ip < bailout && rem > 0 {
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
            if tracker.check_and_update(zr, zi) {
                return (FractalSample::interior(), pack_aux(zr, zi, pr, pi));
            }
        }
    } else {
        while rp + ip < bailout && rem > 0 {
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
        }
    }

    let sample = if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_degree(
            p.max_iterations - rem,
            rp + ip,
            p.log_bailout,
            inv_log2_degree,
        )
    };
    (sample, pack_aux(zr, zi, pr, pi))
}

#[inline]
fn eval_simple_aux<F>(
    p: &KernelParams,
    x: f64,
    y: f64,
    swap_zp: bool,
    use_peri: bool,
    degree2_smooth: bool,
    step: F,
) -> (FractalSample, AuxSample)
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let (mut zr, mut zi, mut pr, mut pi) = p.init_zp(x, y);
    if swap_zp {
        core::mem::swap(&mut zr, &mut pr);
        core::mem::swap(&mut zi, &mut pi);
    }
    let mut rp = zr * zr;
    let mut ip = zi * zi;
    let mut prev_mag = rp + ip;
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
            if tracker.check_and_update(zr, zi) {
                return (FractalSample::interior(), pack_aux(zr, zi, pr, pi));
            }
        }
    } else {
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
        }
    }

    let sample = if rem == 0 {
        FractalSample::interior()
    } else if degree2_smooth {
        FractalSample::exterior_smooth_with_log(p.max_iterations - rem, rp + ip, p.log_bailout)
    } else {
        FractalSample::exterior_smooth_ratio(p.max_iterations - rem, prev_mag, rp + ip, bailout)
    };
    (sample, pack_aux(zr, zi, pr, pi))
}

#[inline]
fn eval_barnsley_aux<F>(
    p: &KernelParams,
    x: f64,
    y: f64,
    mag_scale: f64,
    step: F,
) -> (FractalSample, AuxSample)
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let (mut zr, mut zi, pr, pi) = p.init_zp(x, y);
    let mut rp = zr * zr;
    let mut ip = zi * zi;
    let mut mag = (rp + ip) * mag_scale;
    let mut prev_mag = mag;
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;
    while mag < bailout && rem > 0 {
        prev_mag = mag;
        step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
        mag = (rp + ip) * mag_scale;
        rem -= 1;
    }
    let sample = if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_ratio(p.max_iterations - rem, prev_mag, mag, bailout)
    };
    (sample, pack_aux(zr, zi, pr, pi))
}

#[inline]
fn eval_pair_aux<F>(
    p: &KernelParams,
    x: f64,
    y: f64,
    init_aux: u8,
    use_peri: bool,
    step: F,
) -> (FractalSample, AuxSample)
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let (mut zr, mut zi, pr, pi) = p.init_zp(x, y);
    let (mut ar, mut ai) = match init_aux {
        0 => (zr, zi),
        1 => (pr, pi),
        _ => (0.0, 0.0),
    };
    let mut rp = zr * zr;
    let mut ip = zi * zi;
    let mut prev_mag = rp + ip;
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, &mut ar, &mut ai, pr, pi);
            rem -= 1;
            if tracker.check_and_update(zr, zi) {
                return (FractalSample::interior(), pack_aux(zr, zi, pr, pi));
            }
        }
    } else {
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, &mut ar, &mut ai, pr, pi);
            rem -= 1;
        }
    }

    let sample = if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_ratio(p.max_iterations - rem, prev_mag, rp + ip, bailout)
    };
    (sample, pack_aux(zr, zi, pr, pi))
}

#[inline]
fn eval_newton_aux<F>(p: &KernelParams, x: f64, y: f64, step: F) -> (FractalSample, AuxSample)
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64) -> bool,
{
    let (pr, pi, mut zr, mut zi) = p.init_zp(x, y);
    let mut n = 1.0_f64;
    let mut prev_n = 1.0_f64;
    let mut rem = p.max_iterations;
    while n > NEWTON_CONV_EPS_SQ && rem > 0 {
        if !step(&mut zr, &mut zi, &mut n, &mut prev_n, pr, pi) {
            return (FractalSample::interior(), pack_aux(zr, zi, pr, pi));
        }
        rem -= 1;
    }
    let sample = if rem == 0 || n > NEWTON_CONV_EPS_SQ || !n.is_finite() {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_ratio(
            p.max_iterations - rem,
            prev_n,
            n,
            NEWTON_CONV_EPS_SQ,
        )
    };
    (sample, pack_aux(zr, zi, pr, pi))
}

#[inline]
fn eval_magnet_aux<F>(
    p: &KernelParams,
    x: f64,
    y: f64,
    is_magnet2: bool,
    use_peri: bool,
    step: F,
) -> (FractalSample, AuxSample)
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64, f64, f64) -> bool,
{
    let conv_thresh = 0.04 / p.bailout_sq.max(1e-12);
    let (mut zr, mut zi, pr, pi) = p.init_zp(x, y);
    let (inre, inim) = if is_magnet2 {
        (
            pr * pr - pi * pi - 3.0 * pr,
            2.0 * pr * pi - 3.0 * pi,
        )
    } else {
        (0.0, 0.0)
    };
    let mut rp = zr * zr;
    let mut ip = zi * zi;
    let mut mag = rp + ip;
    let mut dist1 = rp - 2.0 * zr + 1.0 + ip;
    let mut prev_mag = mag;
    let mut prev_dist1 = dist1;
    let mut rem = p.max_iterations;

    let z_scale = 0.08 / p.bailout_sq.max(1e-12);
    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while mag < MAGNET_INF_BAILOUT && dist1 > conv_thresh && rem > 0 {
            prev_mag = mag;
            prev_dist1 = dist1;
            if !step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi, inre, inim) {
                zr *= z_scale;
                zi *= z_scale;
                return (
                    FractalSample::exterior_discrete(rem.saturating_sub(1)),
                    pack_aux(zr, zi, pr, pi),
                );
            }
            mag = rp + ip;
            dist1 = rp - 2.0 * zr + 1.0 + ip;
            rem -= 1;
            if mag < MAGNET_INF_BAILOUT
                && dist1 > conv_thresh
                && tracker.check_and_update(zr, zi)
            {
                if dist1 > conv_thresh {
                    zr *= z_scale;
                    zi *= z_scale;
                }
                return (FractalSample::interior(), pack_aux(zr, zi, pr, pi));
            }
        }
    } else {
        while mag < MAGNET_INF_BAILOUT && dist1 > conv_thresh && rem > 0 {
            prev_mag = mag;
            prev_dist1 = dist1;
            if !step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi, inre, inim) {
                zr *= z_scale;
                zi *= z_scale;
                return (
                    FractalSample::exterior_discrete(rem.saturating_sub(1)),
                    pack_aux(zr, zi, pr, pi),
                );
            }
            mag = rp + ip;
            dist1 = rp - 2.0 * zr + 1.0 + ip;
            rem -= 1;
        }
    }

    if dist1 > conv_thresh {
        zr *= z_scale;
        zi *= z_scale;
    }

    let sample = if rem == 0 {
        FractalSample::interior()
    } else if dist1 <= conv_thresh {
        FractalSample::exterior_smooth_ratio(p.max_iterations - rem, prev_dist1, dist1, conv_thresh)
    } else if mag >= MAGNET_INF_BAILOUT {
        let inv_iter = rem - 1;
        let s = FractalSample::exterior_smooth_ratio(inv_iter, prev_mag, mag, MAGNET_INF_BAILOUT);
        FractalSample {
            iter: inv_iter,
            smooth_frac: (1.0 - s.smooth_frac).clamp(0.0, 0.999_999),
        }
    } else {
        FractalSample::exterior_discrete(rem - 1)
    };
    (sample, pack_aux(zr, zi, pr, pi))
}

#[inline]
fn eval_geo_aux<B, S>(
    max_iter: u32,
    mut zr: f64,
    mut zi: f64,
    pr: f64,
    pi: f64,
    btest: B,
    step: S,
) -> (FractalSample, AuxSample)
where
    B: Fn(f64, f64, f64, f64) -> bool,
    S: Fn(&mut f64, &mut f64, f64, f64),
{
    let mut rem = max_iter;
    while btest(zr, zi, pr, pi) && rem > 0 {
        step(&mut zr, &mut zi, pr, pi);
        rem -= 1;
    }
    let sample = if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_discrete(max_iter - rem)
    };
    (sample, pack_aux(zr, zi, pr, pi))
}

/// Evaluates any of the 32 built-in formulas while returning final `(z, c)` orbit coordinates.
pub fn eval_scalar_with_aux(
    p: &KernelParams,
    x: f64,
    y: f64,
    check_periodicity: bool,
) -> (FractalSample, AuxSample) {
    let use_peri =
        check_periodicity && p.periodicity_tolerance > 0.0 && p.formula.meta().has_periodicity;

    match p.formula {
        FormulaId::Mandel => eval_multibrot_aux(
            p,
            x,
            y,
            1.0,
            use_peri,
            !p.is_julia && p.z0_offset_re == 0.0 && p.z0_offset_im == 0.0 && p.bailout_sq >= 4.0,
            |zr, zi, rp, ip, pr, pi| {
                *zi = (*zi * *zr) * 2.0 + pi;
                *zr = *rp - *ip + pr;
                *rp = *zr * *zr;
                *ip = *zi * *zi;
            },
        ),
        FormulaId::Mandel3 => eval_multibrot_aux(p, x, y, INV_LOG2_3, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let nr = *zr * (*rp - 3.0 * *ip) + pr;
            *zi = *zi * (3.0 * *rp - *ip) + pi;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Mandel4 => eval_multibrot_aux(p, x, y, INV_LOG2_4, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let nr = *rp * *rp - 6.0 * *rp * *ip + *ip * *ip + pr;
            *zi = 4.0 * *zr * *zi * (*rp - *ip) + pi;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Mandel5 => eval_multibrot_aux(p, x, y, INV_LOG2_5, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let r4 = *rp * *rp - 6.0 * *rp * *ip + *ip * *ip;
            let i4 = 4.0 * *zr * *zi * (*rp - *ip);
            let nr = *zr * r4 - *zi * i4 + pr;
            *zi = *zr * i4 + *zi * r4 + pi;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Mandel6 => eval_multibrot_aux(p, x, y, INV_LOG2_6, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let r3 = *zr * (*rp - 3.0 * *ip);
            let i3 = *zi * (3.0 * *rp - *ip);
            let nr = r3 * r3 - i3 * i3 + pr;
            *zi = 2.0 * r3 * i3 + pi;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Mandel9 => eval_multibrot_aux(p, x, y, INV_LOG2_9, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let r3 = *zr * (*rp - 3.0 * *ip);
            let i3 = *zi * (3.0 * *rp - *ip);
            let r3s = r3 * r3;
            let i3s = i3 * i3;
            let nr = r3 * (r3s - 3.0 * i3s) + pr;
            *zi = i3 * (3.0 * r3s - i3s) + pi;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::BurningShip => eval_multibrot_aux(p, x, y, 1.0, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let ar = zr.abs();
            let ai = zi.abs();
            *zi = 2.0 * ar * ai + pi;
            *zr = *rp - *ip + pr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Newton => eval_newton_aux(p, x, y, |zr, zi, n, prev_n, pr, pi| {
            let zi2 = *zi * *zi;
            let zr2 = *zr * *zr;
            let sqrr = zr2 - zi2;
            let sqri = zr2 + zi2;
            let denom = sqri * sqri;
            if denom <= POLE_EPS || !denom.is_finite() {
                return false;
            }
            let inv = (1.0 / 3.0) / denom;
            let nzi = (2.0 / 3.0) * *zi - (*zr + *zr) * *zi * inv + pi;
            let nzr = (2.0 / 3.0) * *zr + sqrr * inv + pr;
            let dzr = *zr - nzr;
            let dzi = *zi - nzi;
            *prev_n = *n;
            *n = dzr * dzr + dzi * dzi;
            *zr = nzr;
            *zi = nzi;
            true
        }),
        FormulaId::Newton4 => eval_newton_aux(p, x, y, |zr, zi, n, prev_n, pr, pi| {
            let sqrr = *zr * *zr;
            let sqri = *zi * *zi;
            let sum = sqrr + sqri;
            let denom = sum * sum * sum;
            if denom <= POLE_EPS || !denom.is_finite() {
                return false;
            }
            let inv = 1.0 / denom;
            let nzi = 0.25 * *zi * (3.0 + (sqri - 3.0 * sqrr) * inv) + pi;
            let nzr = 0.25 * *zr * (3.0 + (sqrr - 3.0 * sqri) * inv) + pr;
            let dzr = *zr - nzr;
            let dzi = *zi - nzi;
            *prev_n = *n;
            *n = dzr * dzr + dzi * dzi;
            *zr = nzr;
            *zi = nzi;
            true
        }),
        FormulaId::Barnsley => eval_barnsley_aux(p, x, y, 1.0, |zr, zi, rp, ip, pr, pi| {
            let rx = if *zr < 0.0 { *zr + 1.0 } else { *zr - 1.0 };
            let nr = rx * pr - *zi * pi;
            *zi = rx * pi + *zi * pr;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Barnsley2 => eval_barnsley_aux(p, x, y, 1.0, |zr, zi, rp, ip, pr, pi| {
            let rx = if *zr * pi + *zi * pr < 0.0 {
                *zr + 1.0
            } else {
                *zr - 1.0
            };
            let nr = rx * pr - *zi * pi;
            *zi = rx * pi + *zi * pr;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Barnsley3 => eval_barnsley_aux(p, x, y, 1.0, |zr, zi, rp, ip, pr, pi| {
            if *zr <= 0.0 {
                *zi = 2.0 * *zr * *zi + pi * *zr;
                *zr = *rp - *ip - 1.0 + pr * *zr;
            } else {
                *zi *= 2.0 * *zr;
                *zr = *rp - *ip - 1.0;
            }
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Symbarn => eval_barnsley_aux(p, x, y, 0.25, |zr, zi, rp, ip, pr, pi| {
            let rx = if *zr < 0.0 { *zr + 1.0 } else { *zr - 1.0 };
            let ry = if *zi < 0.0 { *zi + 1.0 } else { *zi - 1.0 };
            *zr = rx * pr - ry * pi;
            *zi = rx * pi + ry * pr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Mbar => eval_simple_aux(p, x, y, false, use_peri, true, |zr, zi, rp, ip, pr, pi| {
            *zi = (*zi * *zr) * -2.0 + pi;
            *zr = *rp - *ip + pr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Mlambda => eval_simple_aux(p, x, y, true, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let a = *ip - *rp + *zr;
            let b = *zi - 2.0 * *zr * *zi;
            *zr = a * pr - b * pi;
            *zi = a * pi + b * pr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Trice => eval_simple_aux(p, x, y, false, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let nz = *zr * *zi + 0.5 * *zi + pi;
            *zr = 0.5 * (*rp - *ip + *zr) + pr;
            *zi = nz;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Catseye => {
            let (mut zr, mut zi, pr, pi) = p.init_zp(x, y);
            let pmag2 = pr * pr + pi * pi;
            if pmag2 <= POLE_EPS || !pmag2.is_finite() {
                return (FractalSample::interior(), pack_aux(zr, zi, pr, pi));
            }
            let inv_p = 1.0 / pmag2;
            let mut rp = zr * zr;
            let mut ip = zi * zi;
            let mut prev_mag = rp + ip;
            let bailout = p.bailout_sq;
            let mut rem = p.max_iterations;

            let step_once = |zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64| -> bool {
                let zmag2 = *rp + *ip;
                if zmag2 <= POLE_EPS || !zmag2.is_finite() {
                    return false;
                }
                let inv_z = 1.0 / zmag2;
                let r1 = (pr * *zr + pi * *zi) * inv_z;
                let i1 = (pi * *zr - pr * *zi) * inv_z;
                let r2 = (*zr * pr + *zi * pi) * inv_p;
                let i2 = (*zi * pr - *zr * pi) * inv_p;
                *zr = r1 + r2;
                *zi = i1 + i2;
                *rp = *zr * *zr;
                *ip = *zi * *zi;
                true
            };

            if use_peri {
                let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
                while rp + ip - 1e-8 < bailout && rem > 0 {
                    prev_mag = rp + ip;
                    if !step_once(&mut zr, &mut zi, &mut rp, &mut ip) {
                        return (
                            FractalSample::exterior_discrete(p.max_iterations - rem),
                            pack_aux(zr, zi, pr, pi),
                        );
                    }
                    rem -= 1;
                    if tracker.check_and_update(zr, zi) {
                        return (FractalSample::interior(), pack_aux(zr, zi, pr, pi));
                    }
                }
            } else {
                while rp + ip - 1e-8 < bailout && rem > 0 {
                    prev_mag = rp + ip;
                    if !step_once(&mut zr, &mut zi, &mut rp, &mut ip) {
                        return (
                            FractalSample::exterior_discrete(p.max_iterations - rem),
                            pack_aux(zr, zi, pr, pi),
                        );
                    }
                    rem -= 1;
                }
            }
            let sample = if rem == 0 {
                FractalSample::interior()
            } else {
                FractalSample::exterior_smooth_ratio(
                    p.max_iterations - rem,
                    prev_mag,
                    (rp + ip - 1e-8).max(0.0),
                    bailout,
                )
            };
            (sample, pack_aux(zr, zi, pr, pi))
        }
        FormulaId::Manowar => eval_pair_aux(p, x, y, 0, false, |zr, zi, rp, ip, z1r, z1i, pr, pi| {
            let zr2 = *zr;
            let zi2 = *zi;
            *zi = (*zi * *zr) * 2.0 + pi + *z1i;
            *zr = *rp - *ip + pr + *z1r;
            *z1r = zr2;
            *z1i = zi2;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Spider => eval_pair_aux(p, x, y, 1, false, |zr, zi, rp, ip, z1r, z1i, _, _| {
            *zi = (*zi * *zr) * 2.0 + *z1i;
            *zr = *rp - *ip + *z1r;
            *z1r = 0.5 * *z1r + *zr;
            *z1i = 0.5 * *z1i + *zi;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Phoenix => eval_pair_aux(p, x, y, 2, use_peri, |zr, zi, rp, ip, zpr, zpi, pr, pi| {
            let nr = *rp - *ip + pr + pi * *zpr;
            let ni = 2.0 * *zr * *zi + pi * *zpi;
            *zpr = *zr;
            *zpi = *zi;
            *zr = nr;
            *zi = ni;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Octo => {
            let (pr, pi, mut zr, mut zi) = p.init_zp(x, y);
            let mut zpr = 0.0_f64;
            let mut zpi = 0.0_f64;
            let mut mag = 0.0_f64;
            let mut prev_mag = 0.0_f64;
            let bailout = p.bailout_sq;
            let mut rem = p.max_iterations;
            while mag < bailout && rem > 0 {
                prev_mag = mag;
                let rp1 = zr;
                let ip1 = zi;
                let zr2 = zr * zr;
                let zi2 = zi * zi;
                let r3 = zr * (zr2 - 3.0 * zi2);
                let i3 = zi * (3.0 * zr2 - zi2);
                zr = r3 + zpr;
                zi = i3 + zpi;
                zpr = rp1 + pr;
                zpi = ip1 + pi;
                mag = zpr * zpr + zpi * zpi;
                rem -= 1;
            }
            let sample = if rem == 0 {
                FractalSample::interior()
            } else {
                FractalSample::exterior_smooth_ratio(p.max_iterations - rem, prev_mag, mag, bailout)
            };
            (sample, pack_aux(zr, zi, pr, pi))
        }
        FormulaId::Magnet => eval_magnet_aux(p, x, y, false, use_peri, |zr, zi, rp, ip, pr, pi, _, _| {
            let br = *zr + *zr + pr - 2.0;
            let bi = *zi + *zi + pi;
            let denom = br * br + bi * bi;
            if denom <= POLE_EPS || !denom.is_finite() {
                return false;
            }
            let nr = *rp - *ip + pr - 1.0;
            let ni = 2.0 * *zr * *zi + pi;
            let inv = 1.0 / denom;
            let qr = (nr * br + ni * bi) * inv;
            let qi = (ni * br - nr * bi) * inv;
            *zr = (qr + qi) * (qr - qi);
            *zi = 2.0 * qr * qi;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
            true
        }),
        FormulaId::Magnet2 => eval_magnet_aux(p, x, y, true, use_peri, |zr, zi, rp, ip, pr, pi, inre, inim| {
            let t1r = *rp - *ip;
            let t2r = *zr * pr - *zi * pi - *zr;
            let dnre = t1r * 3.0 + t2r * 3.0 - *zr * 3.0 + inre + 3.0;
            let nmre = *zr * *rp - 3.0 * *zr * *ip + t2r * 3.0 + inre + 2.0;
            let t1i = *zr * *zi;
            let t2i = *zr * pi + *zi * pr - *zi;
            let dnim = t1i * 6.0 + t2i * 3.0 - *zi * 3.0 + inim;
            let nmi = *zi * *rp * 3.0 - *zi * *ip + t2i * 3.0 + inim;
            let denom = dnre * dnre + dnim * dnim;
            if denom <= POLE_EPS || !denom.is_finite() {
                return false;
            }
            let inv = 1.0 / denom;
            let qr = (nmre * dnre + nmi * dnim) * inv;
            let qi = (nmi * dnre - nmre * dnim) * inv;
            *zr = (qr + qi) * (qr - qi);
            *zi = 2.0 * qr * qi;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
            true
        }),
        FormulaId::Beryl => {
            let (mut zr, mut zi, mut yr, mut yi) = p.init_zp(x, y);
            let (pr, pi) = (yr, yi);
            let mut rp = zr * zr;
            let mut ip = zi * zi;
            let mut rem = p.max_iterations;
            let step_once = |zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, yr: &mut f64, yi: &mut f64| {
                let r1 = *zr;
                let r2 = *yr;
                let i1 = *zi;
                *zr = r1 + *yr;
                *zi = i1 + *yi;
                *yr = r1 * r2 - i1 * *yi;
                *yi = r1 * *yi + r2 * i1;
                *rp = *zr * *zr;
                *ip = *zi * *zi;
            };
            if use_peri {
                let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
                while (rp + ip < 9.0 || (yr * yr + yi * yi) < 4.0 * (rp + ip)) && rem > 0 {
                    step_once(&mut zr, &mut zi, &mut rp, &mut ip, &mut yr, &mut yi);
                    rem -= 1;
                    if tracker.check_and_update(zr, zi) {
                        return (FractalSample::interior(), pack_aux(zr, zi, pr, pi));
                    }
                }
            } else {
                while (rp + ip < 9.0 || (yr * yr + yi * yi) < 4.0 * (rp + ip)) && rem > 0 {
                    step_once(&mut zr, &mut zi, &mut rp, &mut ip, &mut yr, &mut yi);
                    rem -= 1;
                }
            }
            let sample = if rem == 0 {
                FractalSample::interior()
            } else {
                FractalSample::exterior_discrete(p.max_iterations - rem)
            };
            (sample, pack_aux(zr, zi, pr, pi))
        }
        FormulaId::Sier | FormulaId::Goldsier => {
            let (mut zr, mut zi, mut pr, mut pi) = p.init_zp(x, y);
            if zr == pr && zi == pi {
                pr = 0.5;
                pi = 0.866_025_4;
            }
            pi = pi.abs();
            if (pi * zr - pr * zi) < 0.0 || zi < 0.0 {
                zr = 2.0 * pr + 2.0;
                zi = 2.0 * pi;
            }
            let btest = |zr: f64, zi: f64, pr: f64, pi: f64| (pi * zr + (1.0 - pr) * zi) < pi;
            if p.formula == FormulaId::Sier {
                eval_geo_aux(p.max_iterations, zr, zi, pr, pi, btest, |zr, zi, pr, pi| {
                    *zr *= 2.0;
                    *zi *= 2.0;
                    if (pi * *zr - pr * *zi) > pi {
                        *zr -= 1.0;
                    }
                    if *zi > pi {
                        *zi -= pi;
                        *zr -= pr;
                    }
                })
            } else {
                eval_geo_aux(p.max_iterations, zr, zi, pr, pi, btest, |zr, zi, pr, pi| {
                    #[allow(clippy::approx_constant)] // XaoS 7-digit literal for exact parity
                    const PHI: f64 = 1.618_033_9;
                    const INV_PHI: f64 = 0.618_033_9;
                    *zr *= PHI;
                    *zi *= PHI;
                    if (pi * *zr - pr * *zi) > pi * INV_PHI {
                        *zr -= INV_PHI;
                    }
                    if *zi > pi * INV_PHI {
                        *zi -= pi * INV_PHI;
                        *zr -= pr * INV_PHI;
                    }
                })
            }
        }
        FormulaId::Carpet | FormulaId::Carpet4 => {
            let (mut zr, mut zi, mut pr, mut pi) = p.init_zp(x, y);
            let frac = if p.formula == FormulaId::Carpet { 0.5 } else { 0.25 };
            if zr == pr && zi == pi {
                pr = 1.0;
                pi = 1.0;
            }
            pr = pr.abs();
            pi = pi.abs();
            if zr < 0.0 || zr > pr || zi < 0.0 || zi > pi {
                zr = pr * frac;
                zi = pi * frac;
            }
            if p.formula == FormulaId::Carpet {
                eval_geo_aux(
                    p.max_iterations,
                    zr,
                    zi,
                    pr,
                    pi,
                    |zr, zi, pr, pi| zr < pr / 3.0 || zr > 2.0 * pr / 3.0 || zi < pi / 3.0 || zi > 2.0 * pi / 3.0,
                    |zr, zi, pr, pi| {
                        *zr *= 3.0;
                        *zi *= 3.0;
                        if *zr > 2.0 * pr {
                            *zr -= 2.0 * pr;
                        } else if *zr > pr {
                            *zr -= pr;
                        }
                        if *zi > 2.0 * pi {
                            *zi -= 2.0 * pi;
                        } else if *zi > pi {
                            *zi -= pi;
                        }
                    },
                )
            } else {
                eval_geo_aux(
                    p.max_iterations,
                    zr,
                    zi,
                    pr,
                    pi,
                    |zr, zi, pr, pi| zr < pr * 0.25 || zr > pr * 0.75 || zi < pi * 0.25 || zi > pi * 0.75,
                    |zr, zi, pr, pi| {
                        *zr *= 4.0;
                        *zi *= 4.0;
                        if *zr > 3.0 * pr {
                            *zr -= 3.0 * pr;
                        } else if *zr > 2.0 * pr {
                            *zr -= 2.0 * pr;
                        } else if *zr > pr {
                            *zr -= pr;
                        }
                        if *zi > 3.0 * pi {
                            *zi -= 3.0 * pi;
                        } else if *zi > 2.0 * pi {
                            *zi -= 2.0 * pi;
                        } else if *zi > pi {
                            *zi -= pi;
                        }
                    },
                )
            }
        }
        FormulaId::Koch => {
            let (zr, zi, pr, pi) = p.init_zp(x, y);
            eval_geo_aux(
                p.max_iterations,
                zr,
                zi,
                pr,
                pi,
                |zr, zi, _, _| {
                    const SQRT3_2: f64 = 0.866_025_403_8;
                    let a = 1.5 * zr + SQRT3_2 * zi;
                    let b = SQRT3_2 * zi - 1.5 * zr;
                    (a > SQRT3_2 || b > SQRT3_2 || zi < -0.5)
                        && (a < -SQRT3_2 || b < -SQRT3_2 || zi > 0.5)
                },
                |zr, zi, _, _| {
                    const INV_SQRT3: f64 = 0.288_675_134_6;
                    const SQRT3: f64 = 1.732_050_808;
                    *zr *= 3.0;
                    *zi *= 3.0;
                    if (INV_SQRT3 * *zi - 0.5 * *zr) > 0.0 {
                        if (INV_SQRT3 * *zi + 0.5 * *zr) > 0.0 {
                            *zi -= 2.0;
                        } else if *zi > 0.0 {
                            *zr += SQRT3;
                            *zi -= 1.0;
                        } else {
                            *zr += SQRT3;
                            *zi += 1.0;
                        }
                    } else if (INV_SQRT3 * *zi + 0.5 * *zr) < 0.0 {
                        *zi += 2.0;
                    } else if *zi > 0.0 {
                        *zr -= SQRT3;
                        *zi -= 1.0;
                    } else {
                        *zr -= SQRT3;
                        *zi += 1.0;
                    }
                },
            )
        }
        FormulaId::Hornflake => {
            let (_, _, pr, pi) = p.init_zp(x, y);
            let api = pi.abs();
            eval_geo_aux(
                p.max_iterations,
                pr,
                api,
                pr,
                api,
                |zr, zi, _, _| {
                    !(zr < 0.0 && zi > 0.0 && (-zr + 1.732_050_808 * zi) < 1.732_050_808)
                },
                |zr, zi, _, _| {
                    let z1 = 1.5 * *zr - 0.866 + 0.866 * *zi;
                    *zi = -1.5 + 1.5 * *zi - 0.866 * *zr;
                    *zr = z1;
                },
            )
        }
        FormulaId::Circle7 => {
            let (zr, zi, pr, pi) = p.init_zp(x, y);
            eval_geo_aux(
                p.max_iterations,
                zr,
                zi,
                pr,
                pi,
                |zr, zi, _, _| zr * zr + zi * zi < 1.0,
                |zr, zi, _, _| {
                    const SQRT3: f64 = 1.732_050_8;
                    *zr *= 3.0;
                    *zi *= 3.0;
                    if (*zi - 2.0) * (*zi - 2.0) + *zr * *zr < 1.0 {
                        *zi -= 2.0;
                    }
                    if (*zi + 2.0) * (*zi + 2.0) + *zr * *zr < 1.0 {
                        *zi += 2.0;
                    }
                    if (*zi - 1.0) * (*zi - 1.0) + (*zr - SQRT3) * (*zr - SQRT3) < 1.0 {
                        *zi -= 1.0;
                        *zr -= SQRT3;
                    }
                    if (*zi + 1.0) * (*zi + 1.0) + (*zr - SQRT3) * (*zr - SQRT3) < 1.0 {
                        *zi += 1.0;
                        *zr -= SQRT3;
                    }
                    if (*zi - 1.0) * (*zi - 1.0) + (*zr + SQRT3) * (*zr + SQRT3) < 1.0 {
                        *zi -= 1.0;
                        *zr += SQRT3;
                    }
                    if (*zi + 1.0) * (*zi + 1.0) + (*zr + SQRT3) * (*zr + SQRT3) < 1.0 {
                        *zi += 1.0;
                        *zr += SQRT3;
                    }
                },
            )
        }
        FormulaId::Clock => {
            let (zr, zi, pr, pi) = p.init_zp(x, y);
            eval_geo_aux(
                p.max_iterations,
                zr,
                zi,
                pr,
                pi,
                |zr, zi, _, _| zr * zr + zi * zi < 0.694_444_444_444_444_5,
                |zr, zi, _, _| {
                    const RD: f64 = 0.25;
                    const SQRT3: f64 = 1.732_050_807_568_877_2;
                    *zr *= 3.0;
                    *zi *= 3.0;
                    if (*zi + 2.0) * (*zi + 2.0) + *zr * *zr < RD {
                        *zi += 2.0;
                    }
                    if (*zi + SQRT3) * (*zi + SQRT3) + (*zr + 1.0) * (*zr + 1.0) < RD {
                        *zi += SQRT3;
                        *zr += 1.0;
                    }
                    if (*zi + 1.0) * (*zi + 1.0) + (*zr + SQRT3) * (*zr + SQRT3) < RD {
                        *zi += 1.0;
                        *zr += SQRT3;
                    }
                    if (*zr + 2.0) * (*zr + 2.0) + *zi * *zi < RD {
                        *zr += 2.0;
                    }
                    if (*zi - 1.0) * (*zi - 1.0) + (*zr + SQRT3) * (*zr + SQRT3) < RD {
                        *zi -= 1.0;
                        *zr += SQRT3;
                    }
                    if (*zi - SQRT3) * (*zi - SQRT3) + (*zr + 1.0) * (*zr + 1.0) < RD {
                        *zi -= SQRT3;
                        *zr += 1.0;
                    }
                    if (*zi - 2.0) * (*zi - 2.0) + *zr * *zr < RD {
                        *zi -= 2.0;
                    }
                    if (*zi - SQRT3) * (*zi - SQRT3) + (*zr - 1.0) * (*zr - 1.0) < RD {
                        *zi -= SQRT3;
                        *zr -= 1.0;
                    }
                    if (*zi - 1.0) * (*zi - 1.0) + (*zr - SQRT3) * (*zr - SQRT3) < RD {
                        *zi -= 1.0;
                        *zr -= SQRT3;
                    }
                    if (*zr - 2.0) * (*zr - 2.0) + *zi * *zi < RD {
                        *zr -= 2.0;
                    }
                    if (*zi + 1.0) * (*zi + 1.0) + (*zr - SQRT3) * (*zr - SQRT3) < RD {
                        *zi += 1.0;
                        *zr -= SQRT3;
                    }
                    if (*zi + SQRT3) * (*zi + SQRT3) + (*zr - 1.0) * (*zr - 1.0) < RD {
                        *zi += SQRT3;
                        *zr -= 1.0;
                    }
                },
            )
        }
    }
}

#[inline(always)]
#[allow(clippy::too_many_arguments)]
fn finish_multibrot_aux_scalar<F>(
    p: &KernelParams,
    mut zr: f64,
    mut zi: f64,
    mut rp: f64,
    mut ip: f64,
    pr: f64,
    pi: f64,
    mut rem: u32,
    inv_log2_degree: f64,
    mut tracker: Option<PeriodTracker>,
    step: F,
) -> (FractalSample, AuxSample)
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let bailout = p.bailout_sq;
    if let Some(ref mut tr) = tracker {
        while rp + ip < bailout && rem > 0 {
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
            if tr.check_and_update(zr, zi) {
                return (FractalSample::interior(), pack_aux(zr, zi, pr, pi));
            }
        }
    } else {
        while rp + ip < bailout && rem > 0 {
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
        }
    }
    let sample = if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_degree(
            p.max_iterations - rem,
            rp + ip,
            p.log_bailout,
            inv_log2_degree,
        )
    };
    (sample, pack_aux(zr, zi, pr, pi))
}

#[inline]
fn eval_multibrot_aux_4<F>(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    inv_log2_degree: f64,
    use_peri: bool,
    allow_cardioid: bool,
    step: F,
) -> [(FractalSample, AuxSample); 4]
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64) + Copy,
{
    let (mut zr, mut zi, pr, pi) = p.init_zp_4(x, y);
    if allow_cardioid
        && use_peri
        && (is_in_main_cardioid_or_period2_bulb(pr[0], pi[0])
            || is_in_main_cardioid_or_period2_bulb(pr[1], pi[1])
            || is_in_main_cardioid_or_period2_bulb(pr[2], pi[2])
            || is_in_main_cardioid_or_period2_bulb(pr[3], pi[3]))
    {
        return [
            eval_multibrot_aux(p, x[0], y[0], inv_log2_degree, use_peri, true, step),
            eval_multibrot_aux(p, x[1], y[1], inv_log2_degree, use_peri, true, step),
            eval_multibrot_aux(p, x[2], y[2], inv_log2_degree, use_peri, true, step),
            eval_multibrot_aux(p, x[3], y[3], inv_log2_degree, use_peri, true, step),
        ];
    }

    let mut rp = [
        zr[0] * zr[0],
        zr[1] * zr[1],
        zr[2] * zr[2],
        zr[3] * zr[3],
    ];
    let mut ip = [
        zi[0] * zi[0],
        zi[1] * zi[1],
        zi[2] * zi[2],
        zi[3] * zi[3],
    ];
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    if use_peri {
        let mut ref_re = zr;
        let mut ref_im = zi;
        let tol = p.periodicity_tolerance;
        let mut step_count = 0u32;
        let mut save_mask = 7u32;
        let mut widen_countdown = 10u32;
        let mut periodic = [false; 4];

        while rem > 0
            && (rp[0] + ip[0] < bailout)
            && (rp[1] + ip[1] < bailout)
            && (rp[2] + ip[2] < bailout)
            && (rp[3] + ip[3] < bailout)
        {
            for lane in 0..4 {
                step(
                    &mut zr[lane],
                    &mut zi[lane],
                    &mut rp[lane],
                    &mut ip[lane],
                    pr[lane],
                    pi[lane],
                );
            }
            rem -= 1;
            step_count += 1;
            if step_count < 8 {
                if step_count == 7 {
                    ref_re = zr;
                    ref_im = zi;
                }
                continue;
            }
            let p0 = (ref_re[0] - zr[0]).abs() < tol && (ref_im[0] - zi[0]).abs() < tol;
            let p1 = (ref_re[1] - zr[1]).abs() < tol && (ref_im[1] - zi[1]).abs() < tol;
            let p2 = (ref_re[2] - zr[2]).abs() < tol && (ref_im[2] - zi[2]).abs() < tol;
            let p3 = (ref_re[3] - zr[3]).abs() < tol && (ref_im[3] - zi[3]).abs() < tol;
            if (step_count & save_mask) == 0 {
                ref_re = zr;
                ref_im = zi;
                widen_countdown -= 1;
                if widen_countdown == 0 {
                    save_mask = ((save_mask + 1) << 1) - 1;
                    widen_countdown = 10;
                }
            }
            if p0 || p1 || p2 || p3 {
                periodic = [p0, p1, p2, p3];
                break;
            }
        }

        let mut out = [(FractalSample::interior(), AuxSample::default()); 4];
        for lane in 0..4 {
            if periodic[lane] || rem == 0 {
                out[lane] = (
                    FractalSample::interior(),
                    pack_aux(zr[lane], zi[lane], pr[lane], pi[lane]),
                );
            } else {
                // NaN-safe bailout check: !(r2 < bailout) catches NaN lanes as escaped.
                #[allow(clippy::neg_cmp_op_on_partial_ord)]
                let escaped = !(rp[lane] + ip[lane] < bailout);
                if escaped {
                    out[lane] = (
                        FractalSample::exterior_smooth_degree(
                            p.max_iterations - rem,
                            rp[lane] + ip[lane],
                            p.log_bailout,
                            inv_log2_degree,
                        ),
                        pack_aux(zr[lane], zi[lane], pr[lane], pi[lane]),
                    );
                } else {
                let tracker = PeriodTracker::from_state(
                    ref_re[lane],
                    ref_im[lane],
                    tol,
                    step_count,
                    save_mask,
                    widen_countdown,
                );
                out[lane] = finish_multibrot_aux_scalar(
                    p,
                    zr[lane],
                    zi[lane],
                    rp[lane],
                    ip[lane],
                    pr[lane],
                    pi[lane],
                    rem,
                    inv_log2_degree,
                    Some(tracker),
                    step,
                );
                }
            }
        }
        return out;
    }

    while rem > 0
        && (rp[0] + ip[0] < bailout)
        && (rp[1] + ip[1] < bailout)
        && (rp[2] + ip[2] < bailout)
        && (rp[3] + ip[3] < bailout)
    {
        for lane in 0..4 {
            step(
                &mut zr[lane],
                &mut zi[lane],
                &mut rp[lane],
                &mut ip[lane],
                pr[lane],
                pi[lane],
            );
        }
        rem -= 1;
    }

    [
        finish_multibrot_aux_scalar(p, zr[0], zi[0], rp[0], ip[0], pr[0], pi[0], rem, inv_log2_degree, None, step),
        finish_multibrot_aux_scalar(p, zr[1], zi[1], rp[1], ip[1], pr[1], pi[1], rem, inv_log2_degree, None, step),
        finish_multibrot_aux_scalar(p, zr[2], zi[2], rp[2], ip[2], pr[2], pi[2], rem, inv_log2_degree, None, step),
        finish_multibrot_aux_scalar(p, zr[3], zi[3], rp[3], ip[3], pr[3], pi[3], rem, inv_log2_degree, None, step),
    ]
}

/// Evaluates 4 complex points in lockstep with auxiliary `(z, c)` outputs.
/// Uses 4-wide lockstep loops (including lockstep periodicity) for `Mandel`,
/// `Mandel3..9`, and `BurningShip`; delegates other formulas to `eval_scalar_with_aux`.
pub fn eval_4_with_aux(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    check_periodicity: bool,
) -> [(FractalSample, AuxSample); 4] {
    let use_peri =
        check_periodicity && p.periodicity_tolerance > 0.0 && p.formula.meta().has_periodicity;

    match p.formula {
        FormulaId::Mandel => eval_multibrot_aux_4(
            p,
            x,
            y,
            1.0,
            use_peri,
            !p.is_julia && p.z0_offset_re == 0.0 && p.z0_offset_im == 0.0 && p.bailout_sq >= 4.0,
            |zr, zi, rp, ip, pr, pi| {
                *zi = (*zi * *zr) * 2.0 + pi;
                *zr = *rp - *ip + pr;
                *rp = *zr * *zr;
                *ip = *zi * *zi;
            },
        ),
        FormulaId::Mandel3 => eval_multibrot_aux_4(p, x, y, INV_LOG2_3, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let nr = *zr * (*rp - 3.0 * *ip) + pr;
            *zi = *zi * (3.0 * *rp - *ip) + pi;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Mandel4 => eval_multibrot_aux_4(p, x, y, INV_LOG2_4, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let nr = *rp * *rp - 6.0 * *rp * *ip + *ip * *ip + pr;
            *zi = 4.0 * *zr * *zi * (*rp - *ip) + pi;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Mandel5 => eval_multibrot_aux_4(p, x, y, INV_LOG2_5, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let r4 = *rp * *rp - 6.0 * *rp * *ip + *ip * *ip;
            let i4 = 4.0 * *zr * *zi * (*rp - *ip);
            let nr = *zr * r4 - *zi * i4 + pr;
            *zi = *zr * i4 + *zi * r4 + pi;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Mandel6 => eval_multibrot_aux_4(p, x, y, INV_LOG2_6, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let r3 = *zr * (*rp - 3.0 * *ip);
            let i3 = *zi * (3.0 * *rp - *ip);
            let nr = r3 * r3 - i3 * i3 + pr;
            *zi = 2.0 * r3 * i3 + pi;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::Mandel9 => eval_multibrot_aux_4(p, x, y, INV_LOG2_9, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let r3 = *zr * (*rp - 3.0 * *ip);
            let i3 = *zi * (3.0 * *rp - *ip);
            let r3s = r3 * r3;
            let i3s = i3 * i3;
            let nr = r3 * (r3s - 3.0 * i3s) + pr;
            *zi = i3 * (3.0 * r3s - i3s) + pi;
            *zr = nr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        FormulaId::BurningShip => eval_multibrot_aux_4(p, x, y, 1.0, use_peri, false, |zr, zi, rp, ip, pr, pi| {
            let ar = zr.abs();
            let ai = zi.abs();
            *zi = 2.0 * ar * ai + pi;
            *zr = *rp - *ip + pr;
            *rp = *zr * *zr;
            *ip = *zi * *zi;
        }),
        _ => [
            eval_scalar_with_aux(p, x[0], y[0], check_periodicity),
            eval_scalar_with_aux(p, x[1], y[1], check_periodicity),
            eval_scalar_with_aux(p, x[2], y[2], check_periodicity),
            eval_scalar_with_aux(p, x[3], y[3], check_periodicity),
        ],
    }
}
