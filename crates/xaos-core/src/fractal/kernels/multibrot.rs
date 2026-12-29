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
// Partly ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/formulas.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/docalc.h
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Multibrot (`z^p + c` for `p = 2, 3, 4, 5, 6, 9`) and `BurningShip` kernels.

use crate::palette::{AuxSample, FractalSample};

use super::super::orbit_trace::{self, OrbitTrace};
use super::super::standard::is_in_main_cardioid_or_period2_bulb;
use super::{pack_aux, FormulaId, KernelParams, PeriodTracker};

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

/// Runs `$run` with `$step` as the step of a formula in this file and `$inv_log2` as
/// `1 / log2(degree)`. This is the only list of the steps.
macro_rules! with_step {
    ($formula:expr, $step:ident, $inv_log2:ident => $run:expr) => {
        with_step!(@list $formula, $step, $inv_log2 => $run;
            Mandel: step_mandel2, 1.0;
            Mandel3: step_mandel3, INV_LOG2_3;
            Mandel4: step_mandel4, INV_LOG2_4;
            Mandel5: step_mandel5, INV_LOG2_5;
            Mandel6: step_mandel6, INV_LOG2_6;
            Mandel9: step_mandel9, INV_LOG2_9;
            BurningShip: step_burning_ship, 1.0;
        )
    };
    (@list $formula:expr, $step:ident, $inv_log2:ident => $run:expr;
        $($name:ident: $f:ident, $inv:expr;)+) => {
        match $formula {
            $(FormulaId::$name => {
                let ($step, $inv_log2) = ($f, $inv);
                $run
            })+
            _ => unreachable!("uses the shared loop"),
        }
    };
}

trait Step: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64) + Copy {}
impl<F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64) + Copy> Step for F {}

/// A sample and the last `z` of its orbit.
type End = (FractalSample, (f64, f64));

/// Runs one orbit from `z` until it leaves, repeats or reaches the limit.
#[inline(always)]
fn finish<const PERI: bool>(
    p: &KernelParams,
    (mut zr, mut zi): (f64, f64),
    (pr, pi): (f64, f64),
    mut rem: u32,
    mut tracker: PeriodTracker,
    inv_log2: f64,
    step: impl Step,
) -> End {
    let (mut rp, mut ip) = (zr * zr, zi * zi);
    while rp + ip < p.bailout_sq && rem > 0 {
        step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
        rem -= 1;
        if PERI && tracker.check_and_update([zr], [zi])[0] {
            return (FractalSample::interior(), (zr, zi));
        }
    }
    let sample = if rem == 0 {
        FractalSample::interior()
    } else {
        let steps = p.max_iterations - rem;
        FractalSample::exterior_smooth_degree(steps, rp + ip, p.log_bailout, inv_log2)
    };
    (sample, (zr, zi))
}

#[inline(always)]
fn run_1<const PERI: bool>(
    p: &KernelParams,
    x: f64,
    y: f64,
    inv_log2: f64,
    step: impl Step,
) -> End {
    let (zr, zi, pr, pi) = p.init_zp(x, y);
    let tracker = PeriodTracker::new([zr], [zi], p.periodicity_tolerance);
    finish::<PERI>(
        p,
        (zr, zi),
        (pr, pi),
        p.max_iterations,
        tracker,
        inv_log2,
        step,
    )
}

/// Runs four orbits together until one leaves or repeats, then finishes each one alone.
#[inline(always)]
fn run_4<const PERI: bool>(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    inv_log2: f64,
    step: impl Step,
) -> [End; 4] {
    let (mut zr, mut zi, pr, pi) = p.init_zp_4(x, y);
    let mut rp = zr.map(|v| v * v);
    let mut ip = zi.map(|v| v * v);
    let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
    let mut rem = p.max_iterations;
    // Written out, because the compiler makes better code of it. False for NaN.
    let all_inside = |rp: &[f64; 4], ip: &[f64; 4]| {
        rp[0] + ip[0] < p.bailout_sq
            && rp[1] + ip[1] < p.bailout_sq
            && rp[2] + ip[2] < p.bailout_sq
            && rp[3] + ip[3] < p.bailout_sq
    };
    let mut periodic = [false; 4];
    while rem > 0 && all_inside(&rp, &ip) {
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
        if PERI {
            periodic = tracker.check_and_update(zr, zi);
            if periodic[0] || periodic[1] || periodic[2] || periodic[3] {
                break;
            }
        }
    }
    let end = |lane: usize| {
        let z = (zr[lane], zi[lane]);
        if periodic[lane] {
            return (FractalSample::interior(), z);
        }
        let tracker = tracker.lane(lane);
        finish::<PERI>(p, z, (pr[lane], pi[lane]), rem, tracker, inv_log2, step)
    };
    [end(0), end(1), end(2), end(3)]
}

/// Records the orbit of one point.
pub(super) fn trace(p: &KernelParams, x: f64, y: f64, max_steps: usize) -> OrbitTrace {
    let (mut zr, mut zi, pr, pi) = p.init_zp(x, y);
    let (mut rp, mut ip) = (zr * zr, zi * zi);
    with_step!(p.formula, step, _inv_log2 => {
        OrbitTrace::record((pr, pi), (zr, zi), max_steps, || {
            if rp + ip < p.bailout_sq {
                step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
                Ok((zr, zi))
            } else {
                Err(orbit_trace::End::Escaped)
            }
        })
    })
}

#[inline]
pub(super) fn sample(p: &KernelParams, x: f64, y: f64, use_peri: bool) -> FractalSample {
    with_step!(p.formula, step, inv_log2 => if use_peri {
        run_1::<true>(p, x, y, inv_log2, step).0
    } else {
        run_1::<false>(p, x, y, inv_log2, step).0
    })
}

#[inline]
pub(super) fn samples_4(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    use_peri: bool,
) -> [FractalSample; 4] {
    with_step!(p.formula, step, inv_log2 => if use_peri {
        run_4::<true>(p, x, y, inv_log2, step).map(|end| end.0)
    } else {
        run_4::<false>(p, x, y, inv_log2, step).map(|end| end.0)
    })
}

/// Whether a point is inside without a single step.
#[inline(always)]
fn is_known_inside(p: &KernelParams, x: f64, y: f64, use_peri: bool) -> bool {
    p.formula == FormulaId::Mandel
        && use_peri
        && !p.is_julia
        && p.z0_offset_re == 0.0
        && p.z0_offset_im == 0.0
        && p.bailout_sq >= 4.0
        && is_in_main_cardioid_or_period2_bulb(x, y)
}

/// The auxiliary loops are apart from the plain ones, so that plain samples don't pay for them.
pub(super) fn sample_with_aux(
    p: &KernelParams,
    x: f64,
    y: f64,
    use_peri: bool,
) -> (FractalSample, AuxSample) {
    let (zr, zi, pr, pi) = p.init_zp(x, y);
    let (sample, (zr, zi)) = if is_known_inside(p, x, y, use_peri) {
        (FractalSample::interior(), (zr, zi))
    } else {
        with_step!(p.formula, step, inv_log2 => if use_peri {
            run_1::<true>(p, x, y, inv_log2, step)
        } else {
            run_1::<false>(p, x, y, inv_log2, step)
        })
    };
    (sample, pack_aux(zr, zi, pr, pi))
}

pub(super) fn samples_4_with_aux(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    use_peri: bool,
) -> [(FractalSample, AuxSample); 4] {
    if (0..4).any(|lane| is_known_inside(p, x[lane], y[lane], use_peri)) {
        return std::array::from_fn(|lane| sample_with_aux(p, x[lane], y[lane], use_peri));
    }
    let (_, _, pr, pi) = p.init_zp_4(x, y);
    let ends = with_step!(p.formula, step, inv_log2 => if use_peri {
        run_4::<true>(p, x, y, inv_log2, step)
    } else {
        run_4::<false>(p, x, y, inv_log2, step)
    });
    std::array::from_fn(|lane| {
        let (sample, (zr, zi)) = ends[lane];
        (sample, pack_aux(zr, zi, pr[lane], pi[lane]))
    })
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

/// Like [`sample_with_aux`], with the distance to the set in pixels. Not for Burning Ship, which
/// has no derivative.
pub(super) fn sample_with_de(
    p: &KernelParams,
    x: f64,
    y: f64,
    use_peri: bool,
    pixel_step: f64,
) -> (FractalSample, AuxSample) {
    let (zr, zi, pr, pi) = p.init_zp(x, y);
    let (sample, (zr, zi), dist_est) = if is_known_inside(p, x, y, use_peri) {
        (FractalSample::interior(), (zr, zi), 0.0)
    } else {
        with_step!(p.formula, step, inv_log2 => if use_peri {
            run_with_de::<true>(p, x, y, pixel_step, inv_log2, step)
        } else {
            run_with_de::<false>(p, x, y, pixel_step, inv_log2, step)
        })
    };
    let aux = AuxSample {
        dist_est,
        ..pack_aux(zr, zi, pr, pi)
    };
    (sample, aux)
}

#[inline(always)]
fn run_with_de<const PERI: bool>(
    p: &KernelParams,
    x: f64,
    y: f64,
    pixel_step: f64,
    inv_log2: f64,
    step: impl Step,
) -> (FractalSample, (f64, f64), f32) {
    let (mut zr, mut zi, pr, pi) = p.init_zp(x, y);
    let (mut rp, mut ip) = (zr * zr, zi * zi);
    let add_c = if p.is_julia { 0.0 } else { 1.0 };
    let (mut dzr, mut dzi) = (1.0_f64, 0.0_f64);
    let mut overflow = false;
    let mut tracker = PeriodTracker::new([zr], [zi], p.periodicity_tolerance);
    let mut rem = p.max_iterations;
    while rp + ip < p.bailout_sq && rem > 0 {
        if !overflow {
            let (ndr, ndi) = mul_deriv_multibrot(p.formula, zr, zi, rp, ip, dzr, dzi, add_c);
            // False for NaN and infinity too.
            if ndr.abs() < 1e150 && ndi.abs() < 1e150 {
                (dzr, dzi) = (ndr, ndi);
            } else {
                overflow = true;
            }
        }
        step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
        rem -= 1;
        if PERI && tracker.check_and_update([zr], [zi])[0] {
            return (FractalSample::interior(), (zr, zi), 0.0);
        }
    }
    if rem == 0 {
        return (FractalSample::interior(), (zr, zi), 0.0);
    }
    let steps = p.max_iterations - rem;
    (
        FractalSample::exterior_smooth_degree(steps, rp + ip, p.log_bailout, inv_log2),
        (zr, zi),
        finalize_de_px(rp + ip, dzr, dzi, pixel_step, overflow),
    )
}
