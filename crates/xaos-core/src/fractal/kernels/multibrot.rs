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

//! Multibrot (`z^p + c` for `p = 2, 3, 4, 5, 6, 9`) and `BurningShip` kernels.

use crate::palette::FractalSample;

use super::super::orbit_trace::{End, OrbitTrace};
use super::{FormulaId, KernelParams, PeriodTracker};

const INV_LOG2_3: f64 = 0.630_929_753_571_457_5; // 1.0 / log2(3.0)
const INV_LOG2_4: f64 = 0.5;
const INV_LOG2_5: f64 = 0.430_676_558_073_393_06; // 1.0 / log2(5.0)
const INV_LOG2_6: f64 = 0.386_852_807_234_541_63; // 1.0 / log2(6.0)
const INV_LOG2_9: f64 = 0.315_464_876_785_728_77; // 1.0 / log2(9.0)

#[inline(always)]
fn step_mandel2(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    *zi = (*zi * *zr) * 2.0 + pi;
    *zr = *rp - *ip + pr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_mandel3(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let nr = *zr * (*rp - 3.0 * *ip) + pr;
    *zi = *zi * (3.0 * *rp - *ip) + pi;
    *zr = nr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_mandel4(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let nr = *rp * *rp - 6.0 * *rp * *ip + *ip * *ip + pr;
    *zi = 4.0 * *zr * *zi * (*rp - *ip) + pi;
    *zr = nr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_mandel5(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let r4 = *rp * *rp - 6.0 * *rp * *ip + *ip * *ip;
    let i4 = 4.0 * *zr * *zi * (*rp - *ip);
    let nr = *zr * r4 - *zi * i4 + pr;
    *zi = *zr * i4 + *zi * r4 + pi;
    *zr = nr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_mandel6(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let r3 = *zr * (*rp - 3.0 * *ip);
    let i3 = *zi * (3.0 * *rp - *ip);
    let nr = r3 * r3 - i3 * i3 + pr;
    *zi = 2.0 * r3 * i3 + pi;
    *zr = nr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_mandel9(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let r3 = *zr * (*rp - 3.0 * *ip);
    let i3 = *zi * (3.0 * *rp - *ip);
    let r3s = r3 * r3;
    let i3s = i3 * i3;
    let nr = r3 * (r3s - 3.0 * i3s) + pr;
    *zi = i3 * (3.0 * r3s - i3s) + pi;
    *zr = nr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_burning_ship(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let ar = zr.abs();
    let ai = zi.abs();
    *zi = 2.0 * ar * ai + pi;
    *zr = *rp - *ip + pr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
#[allow(clippy::too_many_arguments)]
fn finish_scalar<F>(
    p: &KernelParams,
    mut zr: f64,
    mut zi: f64,
    mut rp: f64,
    mut ip: f64,
    pr: f64,
    pi: f64,
    mut rem: u32,
    inv_log2_degree: f64,
    use_peri: bool,
    step: F,
) -> FractalSample
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let bailout = p.bailout_sq;
    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while rp + ip < bailout && rem > 0 {
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
            if tracker.check_and_update(zr, zi) {
                return FractalSample::interior();
            }
        }
    } else {
        while rp + ip < bailout && rem > 0 {
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
        }
    }
    if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_degree(
            p.max_iterations - rem,
            rp + ip,
            p.log_bailout,
            inv_log2_degree,
        )
    }
}

#[inline(always)]
#[allow(clippy::too_many_arguments)]
fn finish_scalar_with_tracker<F>(
    p: &KernelParams,
    mut zr: f64,
    mut zi: f64,
    mut rp: f64,
    mut ip: f64,
    pr: f64,
    pi: f64,
    mut rem: u32,
    inv_log2_degree: f64,
    mut tracker: PeriodTracker,
    step: F,
) -> FractalSample
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let bailout = p.bailout_sq;
    while rp + ip < bailout && rem > 0 {
        step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
        rem -= 1;
        if tracker.check_and_update(zr, zi) {
            return FractalSample::interior();
        }
    }
    if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_degree(
            p.max_iterations - rem,
            rp + ip,
            p.log_bailout,
            inv_log2_degree,
        )
    }
}

#[inline(always)]
fn run_scalar<F>(
    p: &KernelParams,
    x: f64,
    y: f64,
    inv_log2_degree: f64,
    use_peri: bool,
    step: F,
) -> FractalSample
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let (zr, zi, pr, pi) = p.init_zp(x, y);
    let rp = zr * zr;
    let ip = zi * zi;
    finish_scalar(
        p,
        zr,
        zi,
        rp,
        ip,
        pr,
        pi,
        p.max_iterations,
        inv_log2_degree,
        use_peri,
        step,
    )
}

#[inline(always)]
fn run_4<F>(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    inv_log2_degree: f64,
    use_peri: bool,
    step: F,
) -> [FractalSample; 4]
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64) + Copy,
{
    let (mut zr, mut zi, pr, pi) = p.init_zp_4(x, y);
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

        // 4-step unrolled chunks eliminate per-iteration scalar bailout extraction and spills.
        while rem >= 4
            && (rp[0] + ip[0] < bailout)
            && (rp[1] + ip[1] < bailout)
            && (rp[2] + ip[2] < bailout)
            && (rp[3] + ip[3] < bailout)
        {
            let saved_zr = zr;
            let saved_zi = zi;
            let saved_rp = rp;
            let saved_ip = ip;
            let saved_ref_re = ref_re;
            let saved_ref_im = ref_im;
            let saved_step = step_count;
            let saved_mask = save_mask;
            let saved_widen = widen_countdown;
            let mut peri_hit = [false; 4];

            for _ in 0..4 {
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
                step_count += 1;
                if step_count >= 8 {
                    for lane in 0..4 {
                        peri_hit[lane] |= (ref_re[lane] - zr[lane]).abs() < tol
                            && (ref_im[lane] - zi[lane]).abs() < tol;
                    }
                    if (step_count & save_mask) == 0 {
                        ref_re = zr;
                        ref_im = zi;
                        widen_countdown -= 1;
                        if widen_countdown == 0 {
                            save_mask = ((save_mask + 1) << 1) - 1;
                            widen_countdown = 10;
                        }
                    }
                } else if step_count == 7 {
                    ref_re = zr;
                    ref_im = zi;
                }
            }
            rem -= 4;

            // Check bailout BEFORE periodicity so no escaping lane is misclassified.
            #[allow(clippy::neg_cmp_op_on_partial_ord)]
            let any_escaped = !(rp[0] + ip[0] < bailout)
                || !(rp[1] + ip[1] < bailout)
                || !(rp[2] + ip[2] < bailout)
                || !(rp[3] + ip[3] < bailout);
            if any_escaped {
                zr = saved_zr;
                zi = saved_zi;
                rp = saved_rp;
                ip = saved_ip;
                ref_re = saved_ref_re;
                ref_im = saved_ref_im;
                step_count = saved_step;
                save_mask = saved_mask;
                widen_countdown = saved_widen;
                rem += 4;
                break;
            }
            if peri_hit[0] || peri_hit[1] || peri_hit[2] || peri_hit[3] {
                periodic = peri_hit;
                break;
            }
        }

        let mut out = [FractalSample::interior(); 4];
        for lane in 0..4 {
            if periodic[lane] || rem == 0 {
                out[lane] = FractalSample::interior();
            } else {
                // NaN-safe bailout check: !(r2 < bailout) catches NaN lanes as escaped.
                #[allow(clippy::neg_cmp_op_on_partial_ord)]
                let escaped = !(rp[lane] + ip[lane] < bailout);
                if escaped {
                    out[lane] = FractalSample::exterior_smooth_degree(
                        p.max_iterations - rem,
                        rp[lane] + ip[lane],
                        p.log_bailout,
                        inv_log2_degree,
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
                    out[lane] = finish_scalar_with_tracker(
                        p,
                        zr[lane],
                        zi[lane],
                        rp[lane],
                        ip[lane],
                        pr[lane],
                        pi[lane],
                        rem,
                        inv_log2_degree,
                        tracker,
                        step,
                    );
                }
            }
        }
        return out;
    }

    // 4-step unrolled pre-chunk rollback for clean NEON/AVX2 lockstep throughput.
    while rem >= 4
        && (rp[0] + ip[0] < bailout)
        && (rp[1] + ip[1] < bailout)
        && (rp[2] + ip[2] < bailout)
        && (rp[3] + ip[3] < bailout)
    {
        let saved_zr = zr;
        let saved_zi = zi;
        let saved_rp = rp;
        let saved_ip = ip;
        for _ in 0..4 {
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
        }
        rem -= 4;
        #[allow(clippy::neg_cmp_op_on_partial_ord)]
        let any_escaped = !(rp[0] + ip[0] < bailout)
            || !(rp[1] + ip[1] < bailout)
            || !(rp[2] + ip[2] < bailout)
            || !(rp[3] + ip[3] < bailout);
        if any_escaped {
            zr = saved_zr;
            zi = saved_zi;
            rp = saved_rp;
            ip = saved_ip;
            rem += 4;
            break;
        }
    }

    [
        finish_scalar(p, zr[0], zi[0], rp[0], ip[0], pr[0], pi[0], rem, inv_log2_degree, false, step),
        finish_scalar(p, zr[1], zi[1], rp[1], ip[1], pr[1], pi[1], rem, inv_log2_degree, false, step),
        finish_scalar(p, zr[2], zi[2], rp[2], ip[2], pr[2], pi[2], rem, inv_log2_degree, false, step),
        finish_scalar(p, zr[3], zi[3], rp[3], ip[3], pr[3], pi[3], rem, inv_log2_degree, false, step),
    ]
}

type StepFn = fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64);

/// The step of a formula in this file, or `None` for the others.
pub(super) fn step_of(formula: FormulaId) -> Option<StepFn> {
    Some(match formula {
        FormulaId::Mandel => step_mandel2,
        FormulaId::Mandel3 => step_mandel3,
        FormulaId::Mandel4 => step_mandel4,
        FormulaId::Mandel5 => step_mandel5,
        FormulaId::Mandel6 => step_mandel6,
        FormulaId::Mandel9 => step_mandel9,
        FormulaId::BurningShip => step_burning_ship,
        _ => return None,
    })
}

/// Records the orbit of one point.
pub(super) fn trace(
    p: &KernelParams,
    x: f64,
    y: f64,
    max_steps: usize,
    step: StepFn,
) -> OrbitTrace {
    let (mut zr, mut zi, pr, pi) = p.init_zp(x, y);
    let (mut rp, mut ip) = (zr * zr, zi * zi);
    OrbitTrace::record((pr, pi), (zr, zi), max_steps, || {
        if rp + ip < p.bailout_sq {
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            Ok((zr, zi))
        } else {
            Err(End::Escaped)
        }
    })
}

#[inline]
pub fn eval_scalar(p: &KernelParams, x: f64, y: f64, use_peri: bool) -> FractalSample {
    match p.formula {
        FormulaId::Mandel => run_scalar(p, x, y, 1.0, use_peri, step_mandel2),
        FormulaId::Mandel3 => run_scalar(p, x, y, INV_LOG2_3, use_peri, step_mandel3),
        FormulaId::Mandel4 => run_scalar(p, x, y, INV_LOG2_4, use_peri, step_mandel4),
        FormulaId::Mandel5 => run_scalar(p, x, y, INV_LOG2_5, use_peri, step_mandel5),
        FormulaId::Mandel6 => run_scalar(p, x, y, INV_LOG2_6, use_peri, step_mandel6),
        FormulaId::Mandel9 => run_scalar(p, x, y, INV_LOG2_9, use_peri, step_mandel9),
        FormulaId::BurningShip => run_scalar(p, x, y, 1.0, use_peri, step_burning_ship),
        _ => FractalSample::interior(),
    }
}

#[inline]
pub fn eval_4(p: &KernelParams, x: [f64; 4], y: [f64; 4], use_peri: bool) -> [FractalSample; 4] {
    match p.formula {
        FormulaId::Mandel => run_4(p, x, y, 1.0, use_peri, step_mandel2),
        FormulaId::Mandel3 => run_4(p, x, y, INV_LOG2_3, use_peri, step_mandel3),
        FormulaId::Mandel4 => run_4(p, x, y, INV_LOG2_4, use_peri, step_mandel4),
        FormulaId::Mandel5 => run_4(p, x, y, INV_LOG2_5, use_peri, step_mandel5),
        FormulaId::Mandel6 => run_4(p, x, y, INV_LOG2_6, use_peri, step_mandel6),
        FormulaId::Mandel9 => run_4(p, x, y, INV_LOG2_9, use_peri, step_mandel9),
        FormulaId::BurningShip => run_4(p, x, y, 1.0, use_peri, step_burning_ship),
        _ => [FractalSample::interior(); 4],
    }
}
