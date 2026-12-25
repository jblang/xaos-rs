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

//! Aux-returning formula evaluator for all 32 built-in formulas.
//!
//! Formulas that use the shared loop in `lanes.rs` have no code of their own here. The loops of
//! the others are separate from the plain ones, so default rendering (when
//! `ColoringSpec::needs_aux()` is false) pays nothing for them.

use crate::palette::{AuxSample, FractalSample};

use super::super::standard::is_in_main_cardioid_or_period2_bulb;
use super::classic::eval_manowar_aux;
use super::{lanes, shared_formula, FormulaId, KernelParams, PeriodTracker};

const INV_LOG2_3: f64 = 0.630_929_753_571_457_5;
const INV_LOG2_4: f64 = 0.5;
const INV_LOG2_5: f64 = 0.430_676_558_073_393_06;
const INV_LOG2_6: f64 = 0.386_852_807_234_541_63;
const INV_LOG2_9: f64 = 0.315_464_876_785_728_77;

#[inline(always)]
pub(super) fn pack_aux(zr: f64, zi: f64, pr: f64, pi: f64) -> AuxSample {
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
        FormulaId::Manowar => eval_manowar_aux(p, x, y),
        id => shared_formula!(id, F => lanes::samples_with_aux::<F, 1>(p, [x], [y], use_peri)[0]),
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
        FormulaId::Manowar => std::array::from_fn(|lane| eval_manowar_aux(p, x[lane], y[lane])),
        id => shared_formula!(id, F => lanes::samples_with_aux::<F, 4>(p, x, y, use_peri)),
    }
}
