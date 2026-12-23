// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/formulas.cpp
// The original says:
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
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

// Internal register-state fractal kernel helpers pass scalar lanes directly.
#![allow(clippy::too_many_arguments)]
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

//! Classic and rational escape-time kernels (`octo`, `phoenix`, `magnet`, `magnet2`,
//! `trice`, `catseye`, `mbar`, `mlambda`, `manowar`, `spider`, `beryl`) matching
//! `XaoS/src/engine/formulas.cpp` with pole guards and smooth escape/convergence coloring.

use crate::palette::FractalSample;

use super::{FormulaId, KernelParams, PeriodTracker};

const POLE_EPS: f64 = 1e-30;
const MAGNET_INF_BAILOUT: f64 = 100.0 * 100.0;

// ---------------------------------------------------------------------------
// Generic simple (zr, zi, rp, ip) formulas: mbar, mlambda, trice
// ---------------------------------------------------------------------------

#[inline(always)]
fn step_mbar(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    *zi = (*zi * *zr) * -2.0 + pi;
    *zr = *rp - *ip + pr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_mlambda(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let a = *ip - *rp + *zr;
    let b = *zi - 2.0 * *zr * *zi;
    *zr = a * pr - b * pi;
    *zi = a * pi + b * pr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_trice(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let nz = *zr * *zi + 0.5 * *zi + pi;
    *zr = 0.5 * (*rp - *ip + *zr) + pr;
    *zi = nz;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn finish_simple<F>(
    p: &KernelParams,
    mut zr: f64,
    mut zi: f64,
    mut rp: f64,
    mut ip: f64,
    mut prev_mag: f64,
    pr: f64,
    pi: f64,
    mut rem: u32,
    use_peri: bool,
    degree2_smooth: bool,
    step: F,
) -> FractalSample
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let bailout = p.bailout_sq;
    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
            if tracker.check_and_update(zr, zi) {
                return FractalSample::interior();
            }
        }
    } else {
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
        }
    }
    if rem == 0 {
        FractalSample::interior()
    } else if degree2_smooth {
        FractalSample::exterior_smooth_with_log(p.max_iterations - rem, rp + ip, p.log_bailout)
    } else {
        FractalSample::exterior_smooth_ratio(p.max_iterations - rem, prev_mag, rp + ip, bailout)
    }
}

#[inline(always)]
fn run_simple_4<F>(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    swap_zp: bool,
    use_peri: bool,
    degree2_smooth: bool,
    step: F,
) -> [FractalSample; 4]
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64) + Copy,
{
    if use_peri {
        let mut out = [FractalSample::interior(); 4];
        for lane in 0..4 {
            let (mut zr, mut zi, mut pr, mut pi) = p.init_zp(x[lane], y[lane]);
            if swap_zp {
                core::mem::swap(&mut zr, &mut pr);
                core::mem::swap(&mut zi, &mut pi);
            }
            let rp = zr * zr;
            let ip = zi * zi;
            out[lane] = finish_simple(
                p, zr, zi, rp, ip, rp + ip, pr, pi, p.max_iterations, true, degree2_smooth, step,
            );
        }
        return out;
    }

    let (mut zr, mut zi, mut pr, mut pi) = p.init_zp_4(x, y);
    if swap_zp {
        core::mem::swap(&mut zr, &mut pr);
        core::mem::swap(&mut zi, &mut pi);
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
    let mut prev_mag = [
        rp[0] + ip[0],
        rp[1] + ip[1],
        rp[2] + ip[2],
        rp[3] + ip[3],
    ];
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    while rem > 0
        && rp[0] + ip[0] < bailout
        && rp[1] + ip[1] < bailout
        && rp[2] + ip[2] < bailout
        && rp[3] + ip[3] < bailout
    {
        for lane in 0..4 {
            prev_mag[lane] = rp[lane] + ip[lane];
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
        finish_simple(p, zr[0], zi[0], rp[0], ip[0], prev_mag[0], pr[0], pi[0], rem, false, degree2_smooth, step),
        finish_simple(p, zr[1], zi[1], rp[1], ip[1], prev_mag[1], pr[1], pi[1], rem, false, degree2_smooth, step),
        finish_simple(p, zr[2], zi[2], rp[2], ip[2], prev_mag[2], pr[2], pi[2], rem, false, degree2_smooth, step),
        finish_simple(p, zr[3], zi[3], rp[3], ip[3], prev_mag[3], pr[3], pi[3], rem, false, degree2_smooth, step),
    ]
}

// ---------------------------------------------------------------------------
// 2-state formulas: manowar, spider, phoenix, octo, beryl
// ---------------------------------------------------------------------------

#[inline(always)]
fn step_manowar(
    zr: &mut f64,
    zi: &mut f64,
    rp: &mut f64,
    ip: &mut f64,
    z1r: &mut f64,
    z1i: &mut f64,
    pr: f64,
    pi: f64,
) {
    let zr2 = *zr;
    let zi2 = *zi;
    *zi = (*zi * *zr) * 2.0 + pi + *z1i;
    *zr = *rp - *ip + pr + *z1r;
    *z1r = zr2;
    *z1i = zi2;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_spider(
    zr: &mut f64,
    zi: &mut f64,
    rp: &mut f64,
    ip: &mut f64,
    z1r: &mut f64,
    z1i: &mut f64,
    _pr: f64,
    _pi: f64,
) {
    *zi = (*zi * *zr) * 2.0 + *z1i;
    *zr = *rp - *ip + *z1r;
    *z1r = 0.5 * *z1r + *zr;
    *z1i = 0.5 * *z1i + *zi;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_phoenix(
    zr: &mut f64,
    zi: &mut f64,
    rp: &mut f64,
    ip: &mut f64,
    zpr: &mut f64,
    zpi: &mut f64,
    pr: f64,
    pi: f64,
) {
    let nr = *rp - *ip + pr + pi * *zpr;
    let ni = 2.0 * *zr * *zi + pi * *zpi;
    *zpr = *zr;
    *zpi = *zi;
    *zr = nr;
    *zi = ni;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn finish_pair<F>(
    p: &KernelParams,
    mut zr: f64,
    mut zi: f64,
    mut rp: f64,
    mut ip: f64,
    mut ar: f64,
    mut ai: f64,
    mut prev_mag: f64,
    pr: f64,
    pi: f64,
    mut rem: u32,
    use_peri: bool,
    step: F,
) -> FractalSample
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let bailout = p.bailout_sq;
    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, &mut ar, &mut ai, pr, pi);
            rem -= 1;
            if tracker.check_and_update(zr, zi) {
                return FractalSample::interior();
            }
        }
    } else {
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, &mut ar, &mut ai, pr, pi);
            rem -= 1;
        }
    }
    if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_ratio(p.max_iterations - rem, prev_mag, rp + ip, bailout)
    }
}

#[inline(always)]
fn run_pair_4<F>(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    init_aux: u8, // 0 = z, 1 = p, 2 = 0
    use_peri: bool,
    step: F,
) -> [FractalSample; 4]
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, &mut f64, &mut f64, f64, f64) + Copy,
{
    let (mut zr, mut zi, pr, pi) = p.init_zp_4(x, y);
    let (mut ar, mut ai) = match init_aux {
        0 => (zr, zi),
        1 => (pr, pi),
        _ => ([0.0; 4], [0.0; 4]),
    };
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
    if use_peri {
        return [
            finish_pair(p, zr[0], zi[0], rp[0], ip[0], ar[0], ai[0], rp[0] + ip[0], pr[0], pi[0], p.max_iterations, true, step),
            finish_pair(p, zr[1], zi[1], rp[1], ip[1], ar[1], ai[1], rp[1] + ip[1], pr[1], pi[1], p.max_iterations, true, step),
            finish_pair(p, zr[2], zi[2], rp[2], ip[2], ar[2], ai[2], rp[2] + ip[2], pr[2], pi[2], p.max_iterations, true, step),
            finish_pair(p, zr[3], zi[3], rp[3], ip[3], ar[3], ai[3], rp[3] + ip[3], pr[3], pi[3], p.max_iterations, true, step),
        ];
    }

    let mut prev_mag = [
        rp[0] + ip[0],
        rp[1] + ip[1],
        rp[2] + ip[2],
        rp[3] + ip[3],
    ];
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    while rem > 0
        && rp[0] + ip[0] < bailout
        && rp[1] + ip[1] < bailout
        && rp[2] + ip[2] < bailout
        && rp[3] + ip[3] < bailout
    {
        for lane in 0..4 {
            prev_mag[lane] = rp[lane] + ip[lane];
            step(
                &mut zr[lane],
                &mut zi[lane],
                &mut rp[lane],
                &mut ip[lane],
                &mut ar[lane],
                &mut ai[lane],
                pr[lane],
                pi[lane],
            );
        }
        rem -= 1;
    }

    [
        finish_pair(p, zr[0], zi[0], rp[0], ip[0], ar[0], ai[0], prev_mag[0], pr[0], pi[0], rem, false, step),
        finish_pair(p, zr[1], zi[1], rp[1], ip[1], ar[1], ai[1], prev_mag[1], pr[1], pi[1], rem, false, step),
        finish_pair(p, zr[2], zi[2], rp[2], ip[2], ar[2], ai[2], prev_mag[2], pr[2], pi[2], rem, false, step),
        finish_pair(p, zr[3], zi[3], rp[3], ip[3], ar[3], ai[3], prev_mag[3], pr[3], pi[3], rem, false, step),
    ]
}

// ---------------------------------------------------------------------------
// Octo (tests |z_prev|^2 < bailout, swaps z and p in INIT)
// ---------------------------------------------------------------------------

#[inline(always)]
fn step_octo(
    zr: &mut f64,
    zi: &mut f64,
    zpr: &mut f64,
    zpi: &mut f64,
    pr: f64,
    pi: f64,
) {
    let rp1 = *zr;
    let ip1 = *zi;
    let zr2 = *zr * *zr;
    let zi2 = *zi * *zi;
    let r3 = *zr * (zr2 - 3.0 * zi2);
    let i3 = *zi * (3.0 * zr2 - zi2);
    *zr = r3 + *zpr;
    *zi = i3 + *zpi;
    *zpr = rp1 + pr;
    *zpi = ip1 + pi;
}

#[inline(always)]
fn finish_octo(
    max_iter: u32,
    bailout: f64,
    mut zr: f64,
    mut zi: f64,
    mut zpr: f64,
    mut zpi: f64,
    mut prev_mag: f64,
    pr: f64,
    pi: f64,
    mut rem: u32,
) -> FractalSample {
    let mut mag = zpr * zpr + zpi * zpi;
    while mag < bailout && rem > 0 {
        prev_mag = mag;
        step_octo(&mut zr, &mut zi, &mut zpr, &mut zpi, pr, pi);
        mag = zpr * zpr + zpi * zpi;
        rem -= 1;
    }
    if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_ratio(max_iter - rem, prev_mag, mag, bailout)
    }
}

#[inline]
fn eval_octo_4(p: &KernelParams, x: [f64; 4], y: [f64; 4]) -> [FractalSample; 4] {
    let (pr, pi, mut zr, mut zi) = p.init_zp_4(x, y);
    let mut zpr = [0.0_f64; 4];
    let mut zpi = [0.0_f64; 4];
    let mut prev_mag = [0.0_f64; 4];
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    while rem > 0
        && zpr[0] * zpr[0] + zpi[0] * zpi[0] < bailout
        && zpr[1] * zpr[1] + zpi[1] * zpi[1] < bailout
        && zpr[2] * zpr[2] + zpi[2] * zpi[2] < bailout
        && zpr[3] * zpr[3] + zpi[3] * zpi[3] < bailout
    {
        for lane in 0..4 {
            prev_mag[lane] = zpr[lane] * zpr[lane] + zpi[lane] * zpi[lane];
            step_octo(&mut zr[lane], &mut zi[lane], &mut zpr[lane], &mut zpi[lane], pr[lane], pi[lane]);
        }
        rem -= 1;
    }

    [
        finish_octo(p.max_iterations, bailout, zr[0], zi[0], zpr[0], zpi[0], prev_mag[0], pr[0], pi[0], rem),
        finish_octo(p.max_iterations, bailout, zr[1], zi[1], zpr[1], zpi[1], prev_mag[1], pr[1], pi[1], rem),
        finish_octo(p.max_iterations, bailout, zr[2], zi[2], zpr[2], zpi[2], prev_mag[2], pr[2], pi[2], rem),
        finish_octo(p.max_iterations, bailout, zr[3], zi[3], zpr[3], zpi[3], prev_mag[3], pr[3], pi[3], rem),
    ]
}

// ---------------------------------------------------------------------------
// Catseye (z/p + p/z, with bailout offset -1e-8 and division-by-zero guards)
// ---------------------------------------------------------------------------

#[inline(always)]
fn step_catseye(
    zr: &mut f64,
    zi: &mut f64,
    rp: &mut f64,
    ip: &mut f64,
    pr: f64,
    pi: f64,
    inv_p: f64,
) -> bool {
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
}

#[inline(always)]
fn finish_catseye(
    p: &KernelParams,
    mut zr: f64,
    mut zi: f64,
    mut rp: f64,
    mut ip: f64,
    mut prev_mag: f64,
    pr: f64,
    pi: f64,
    inv_p: f64,
    mut rem: u32,
    use_peri: bool,
) -> FractalSample {
    let bailout = p.bailout_sq;
    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while rp + ip - 1e-8 < bailout && rem > 0 {
            prev_mag = rp + ip;
            if !step_catseye(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi, inv_p) {
                return FractalSample::exterior_discrete(p.max_iterations - rem);
            }
            rem -= 1;
            if tracker.check_and_update(zr, zi) {
                return FractalSample::interior();
            }
        }
    } else {
        while rp + ip - 1e-8 < bailout && rem > 0 {
            prev_mag = rp + ip;
            if !step_catseye(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi, inv_p) {
                return FractalSample::exterior_discrete(p.max_iterations - rem);
            }
            rem -= 1;
        }
    }
    if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_ratio(
            p.max_iterations - rem,
            prev_mag,
            (rp + ip - 1e-8).max(0.0),
            bailout,
        )
    }
}

#[inline]
fn eval_catseye_scalar(p: &KernelParams, x: f64, y: f64, use_peri: bool) -> FractalSample {
    let (zr, zi, pr, pi) = p.init_zp(x, y);
    let pmag2 = pr * pr + pi * pi;
    if pmag2 <= POLE_EPS || !pmag2.is_finite() {
        return FractalSample::interior();
    }
    let inv_p = 1.0 / pmag2;
    let rp = zr * zr;
    let ip = zi * zi;
    finish_catseye(p, zr, zi, rp, ip, rp + ip, pr, pi, inv_p, p.max_iterations, use_peri)
}

#[inline]
fn eval_catseye_4(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    use_peri: bool,
) -> [FractalSample; 4] {
    if use_peri {
        return [
            eval_catseye_scalar(p, x[0], y[0], true),
            eval_catseye_scalar(p, x[1], y[1], true),
            eval_catseye_scalar(p, x[2], y[2], true),
            eval_catseye_scalar(p, x[3], y[3], true),
        ];
    }

    let (mut zr, mut zi, pr, pi) = p.init_zp_4(x, y);
    let mut inv_p = [0.0_f64; 4];
    for lane in 0..4 {
        let pmag2 = pr[lane] * pr[lane] + pi[lane] * pi[lane];
        if pmag2 <= POLE_EPS || !pmag2.is_finite() {
            return [
                eval_catseye_scalar(p, x[0], y[0], false),
                eval_catseye_scalar(p, x[1], y[1], false),
                eval_catseye_scalar(p, x[2], y[2], false),
                eval_catseye_scalar(p, x[3], y[3], false),
            ];
        }
        inv_p[lane] = 1.0 / pmag2;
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
    let mut prev_mag = [
        rp[0] + ip[0],
        rp[1] + ip[1],
        rp[2] + ip[2],
        rp[3] + ip[3],
    ];
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    while rem > 0
        && rp[0] + ip[0] - 1e-8 < bailout
        && rp[1] + ip[1] - 1e-8 < bailout
        && rp[2] + ip[2] - 1e-8 < bailout
        && rp[3] + ip[3] - 1e-8 < bailout
    {
        let mut s_zr = zr;
        let mut s_zi = zi;
        let mut s_rp = rp;
        let mut s_ip = ip;
        let mut s_pm = prev_mag;
        let mut ok = true;
        for lane in 0..4 {
            s_pm[lane] = rp[lane] + ip[lane];
            if !step_catseye(
                &mut s_zr[lane],
                &mut s_zi[lane],
                &mut s_rp[lane],
                &mut s_ip[lane],
                pr[lane],
                pi[lane],
                inv_p[lane],
            ) {
                ok = false;
            }
        }
        if !ok {
            break;
        }
        zr = s_zr;
        zi = s_zi;
        rp = s_rp;
        ip = s_ip;
        prev_mag = s_pm;
        rem -= 1;
    }

    [
        finish_catseye(p, zr[0], zi[0], rp[0], ip[0], prev_mag[0], pr[0], pi[0], inv_p[0], rem, false),
        finish_catseye(p, zr[1], zi[1], rp[1], ip[1], prev_mag[1], pr[1], pi[1], inv_p[1], rem, false),
        finish_catseye(p, zr[2], zi[2], rp[2], ip[2], prev_mag[2], pr[2], pi[2], inv_p[2], rem, false),
        finish_catseye(p, zr[3], zi[3], rp[3], ip[3], prev_mag[3], pr[3], pi[3], inv_p[3], rem, false),
    ]
}

// ---------------------------------------------------------------------------
// Magnet 1 & Magnet 2 (dual escape to infinity OR convergence to z = 1)
// ---------------------------------------------------------------------------

#[inline(always)]
fn step_magnet1(
    zr: &mut f64,
    zi: &mut f64,
    rp: &mut f64,
    ip: &mut f64,
    pr: f64,
    pi: f64,
    _inre: f64,
    _inim: f64,
) -> bool {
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
}

#[inline(always)]
fn step_magnet2(
    zr: &mut f64,
    zi: &mut f64,
    rp: &mut f64,
    ip: &mut f64,
    pr: f64,
    pi: f64,
    inre: f64,
    inim: f64,
) -> bool {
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
}

#[inline(always)]
fn finish_magnet<F>(
    p: &KernelParams,
    conv_thresh: f64,
    mut zr: f64,
    mut zi: f64,
    mut rp: f64,
    mut ip: f64,
    mut prev_mag: f64,
    mut prev_dist1: f64,
    pr: f64,
    pi: f64,
    inre: f64,
    inim: f64,
    mut rem: u32,
    use_peri: bool,
    step: F,
) -> FractalSample
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64, f64, f64) -> bool,
{
    let mut mag = rp + ip;
    let mut dist1 = rp - 2.0 * zr + 1.0 + ip;
    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while mag < MAGNET_INF_BAILOUT && dist1 > conv_thresh && rem > 0 {
            prev_mag = mag;
            prev_dist1 = dist1;
            if !step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi, inre, inim) {
                return FractalSample::exterior_discrete(rem.saturating_sub(1));
            }
            mag = rp + ip;
            dist1 = rp - 2.0 * zr + 1.0 + ip;
            rem -= 1;
            if mag < MAGNET_INF_BAILOUT
                && dist1 > conv_thresh
                && tracker.check_and_update(zr, zi)
            {
                return FractalSample::interior();
            }
        }
    } else {
        while mag < MAGNET_INF_BAILOUT && dist1 > conv_thresh && rem > 0 {
            prev_mag = mag;
            prev_dist1 = dist1;
            if !step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi, inre, inim) {
                return FractalSample::exterior_discrete(rem.saturating_sub(1));
            }
            mag = rp + ip;
            dist1 = rp - 2.0 * zr + 1.0 + ip;
            rem -= 1;
        }
    }

    if rem == 0 {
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
    }
}

#[inline(always)]
fn eval_magnet_4<F>(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    is_magnet2: bool,
    use_peri: bool,
    step: F,
) -> [FractalSample; 4]
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64, f64, f64) -> bool + Copy,
{
    let conv_thresh = 0.04 / p.bailout_sq.max(1e-12);
    let (mut zr, mut zi, pr, pi) = p.init_zp_4(x, y);
    let mut inre = [0.0_f64; 4];
    let mut inim = [0.0_f64; 4];
    if is_magnet2 {
        for lane in 0..4 {
            inre[lane] = pr[lane] * pr[lane] - pi[lane] * pi[lane] - 3.0 * pr[lane];
            inim[lane] = 2.0 * pr[lane] * pi[lane] - 3.0 * pi[lane];
        }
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
    let mut prev_mag = [
        rp[0] + ip[0],
        rp[1] + ip[1],
        rp[2] + ip[2],
        rp[3] + ip[3],
    ];
    let mut prev_dist1 = [
        rp[0] - 2.0 * zr[0] + 1.0 + ip[0],
        rp[1] - 2.0 * zr[1] + 1.0 + ip[1],
        rp[2] - 2.0 * zr[2] + 1.0 + ip[2],
        rp[3] - 2.0 * zr[3] + 1.0 + ip[3],
    ];

    if use_peri {
        return [
            finish_magnet(p, conv_thresh, zr[0], zi[0], rp[0], ip[0], prev_mag[0], prev_dist1[0], pr[0], pi[0], inre[0], inim[0], p.max_iterations, true, step),
            finish_magnet(p, conv_thresh, zr[1], zi[1], rp[1], ip[1], prev_mag[1], prev_dist1[1], pr[1], pi[1], inre[1], inim[1], p.max_iterations, true, step),
            finish_magnet(p, conv_thresh, zr[2], zi[2], rp[2], ip[2], prev_mag[2], prev_dist1[2], pr[2], pi[2], inre[2], inim[2], p.max_iterations, true, step),
            finish_magnet(p, conv_thresh, zr[3], zi[3], rp[3], ip[3], prev_mag[3], prev_dist1[3], pr[3], pi[3], inre[3], inim[3], p.max_iterations, true, step),
        ];
    }

    let mut rem = p.max_iterations;
    while rem > 0
        && (rp[0] + ip[0] < MAGNET_INF_BAILOUT && rp[0] - 2.0 * zr[0] + 1.0 + ip[0] > conv_thresh)
        && (rp[1] + ip[1] < MAGNET_INF_BAILOUT && rp[1] - 2.0 * zr[1] + 1.0 + ip[1] > conv_thresh)
        && (rp[2] + ip[2] < MAGNET_INF_BAILOUT && rp[2] - 2.0 * zr[2] + 1.0 + ip[2] > conv_thresh)
        && (rp[3] + ip[3] < MAGNET_INF_BAILOUT && rp[3] - 2.0 * zr[3] + 1.0 + ip[3] > conv_thresh)
    {
        let mut s_zr = zr;
        let mut s_zi = zi;
        let mut s_rp = rp;
        let mut s_ip = ip;
        let mut s_pm = prev_mag;
        let mut s_pd = prev_dist1;
        let mut ok = true;
        for lane in 0..4 {
            s_pm[lane] = rp[lane] + ip[lane];
            s_pd[lane] = rp[lane] - 2.0 * zr[lane] + 1.0 + ip[lane];
            if !step(
                &mut s_zr[lane],
                &mut s_zi[lane],
                &mut s_rp[lane],
                &mut s_ip[lane],
                pr[lane],
                pi[lane],
                inre[lane],
                inim[lane],
            ) {
                ok = false;
            }
        }
        if !ok {
            break;
        }
        zr = s_zr;
        zi = s_zi;
        rp = s_rp;
        ip = s_ip;
        prev_mag = s_pm;
        prev_dist1 = s_pd;
        rem -= 1;
    }

    [
        finish_magnet(p, conv_thresh, zr[0], zi[0], rp[0], ip[0], prev_mag[0], prev_dist1[0], pr[0], pi[0], inre[0], inim[0], rem, false, step),
        finish_magnet(p, conv_thresh, zr[1], zi[1], rp[1], ip[1], prev_mag[1], prev_dist1[1], pr[1], pi[1], inre[1], inim[1], rem, false, step),
        finish_magnet(p, conv_thresh, zr[2], zi[2], rp[2], ip[2], prev_mag[2], prev_dist1[2], pr[2], pi[2], inre[2], inim[2], rem, false, step),
        finish_magnet(p, conv_thresh, zr[3], zi[3], rp[3], ip[3], prev_mag[3], prev_dist1[3], pr[3], pi[3], inre[3], inim[3], rem, false, step),
    ]
}

// ---------------------------------------------------------------------------
// Beryl
// ---------------------------------------------------------------------------

#[inline(always)]
fn step_beryl(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, yr: &mut f64, yi: &mut f64) {
    let r1 = *zr;
    let r2 = *yr;
    let i1 = *zi;
    *zr = r1 + *yr;
    *zi = i1 + *yi;
    *yr = r1 * r2 - i1 * *yi;
    *yi = r1 * *yi + r2 * i1;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn finish_beryl(
    p: &KernelParams,
    mut zr: f64,
    mut zi: f64,
    mut rp: f64,
    mut ip: f64,
    mut yr: f64,
    mut yi: f64,
    mut rem: u32,
    use_peri: bool,
) -> FractalSample {
    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while (rp + ip < 9.0 || (yr * yr + yi * yi) < 4.0 * (rp + ip)) && rem > 0 {
            step_beryl(&mut zr, &mut zi, &mut rp, &mut ip, &mut yr, &mut yi);
            rem -= 1;
            if tracker.check_and_update(zr, zi) {
                return FractalSample::interior();
            }
        }
    } else {
        while (rp + ip < 9.0 || (yr * yr + yi * yi) < 4.0 * (rp + ip)) && rem > 0 {
            step_beryl(&mut zr, &mut zi, &mut rp, &mut ip, &mut yr, &mut yi);
            rem -= 1;
        }
    }
    if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_discrete(p.max_iterations - rem)
    }
}

#[inline]
fn eval_beryl_4(p: &KernelParams, x: [f64; 4], y: [f64; 4], use_peri: bool) -> [FractalSample; 4] {
    let (mut zr, mut zi, mut yr, mut yi) = p.init_zp_4(x, y);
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
    if use_peri {
        return [
            finish_beryl(p, zr[0], zi[0], rp[0], ip[0], yr[0], yi[0], p.max_iterations, true),
            finish_beryl(p, zr[1], zi[1], rp[1], ip[1], yr[1], yi[1], p.max_iterations, true),
            finish_beryl(p, zr[2], zi[2], rp[2], ip[2], yr[2], yi[2], p.max_iterations, true),
            finish_beryl(p, zr[3], zi[3], rp[3], ip[3], yr[3], yi[3], p.max_iterations, true),
        ];
    }

    let mut rem = p.max_iterations;
    while rem > 0
        && (rp[0] + ip[0] < 9.0 || yr[0] * yr[0] + yi[0] * yi[0] < 4.0 * (rp[0] + ip[0]))
        && (rp[1] + ip[1] < 9.0 || yr[1] * yr[1] + yi[1] * yi[1] < 4.0 * (rp[1] + ip[1]))
        && (rp[2] + ip[2] < 9.0 || yr[2] * yr[2] + yi[2] * yi[2] < 4.0 * (rp[2] + ip[2]))
        && (rp[3] + ip[3] < 9.0 || yr[3] * yr[3] + yi[3] * yi[3] < 4.0 * (rp[3] + ip[3]))
    {
        for lane in 0..4 {
            step_beryl(&mut zr[lane], &mut zi[lane], &mut rp[lane], &mut ip[lane], &mut yr[lane], &mut yi[lane]);
        }
        rem -= 1;
    }

    [
        finish_beryl(p, zr[0], zi[0], rp[0], ip[0], yr[0], yi[0], rem, false),
        finish_beryl(p, zr[1], zi[1], rp[1], ip[1], yr[1], yi[1], rem, false),
        finish_beryl(p, zr[2], zi[2], rp[2], ip[2], yr[2], yi[2], rem, false),
        finish_beryl(p, zr[3], zi[3], rp[3], ip[3], yr[3], yi[3], rem, false),
    ]
}

// ---------------------------------------------------------------------------
// Public entry points
// ---------------------------------------------------------------------------

#[inline]
pub fn eval_scalar(p: &KernelParams, x: f64, y: f64, use_peri: bool) -> FractalSample {
    match p.formula {
        FormulaId::Mbar => {
            let (zr, zi, pr, pi) = p.init_zp(x, y);
            let rp = zr * zr;
            let ip = zi * zi;
            finish_simple(p, zr, zi, rp, ip, rp + ip, pr, pi, p.max_iterations, use_peri, true, step_mbar)
        }
        FormulaId::Mlambda => {
            let (pr, pi, zr, zi) = p.init_zp(x, y);
            let rp = zr * zr;
            let ip = zi * zi;
            finish_simple(p, zr, zi, rp, ip, rp + ip, pr, pi, p.max_iterations, use_peri, false, step_mlambda)
        }
        FormulaId::Trice => {
            let (zr, zi, pr, pi) = p.init_zp(x, y);
            let rp = zr * zr;
            let ip = zi * zi;
            finish_simple(p, zr, zi, rp, ip, rp + ip, pr, pi, p.max_iterations, use_peri, false, step_trice)
        }
        FormulaId::Catseye => eval_catseye_scalar(p, x, y, use_peri),
        FormulaId::Manowar => {
            let (zr, zi, pr, pi) = p.init_zp(x, y);
            let rp = zr * zr;
            let ip = zi * zi;
            finish_pair(p, zr, zi, rp, ip, zr, zi, rp + ip, pr, pi, p.max_iterations, false, step_manowar)
        }
        FormulaId::Spider => {
            let (zr, zi, pr, pi) = p.init_zp(x, y);
            let rp = zr * zr;
            let ip = zi * zi;
            finish_pair(p, zr, zi, rp, ip, pr, pi, rp + ip, pr, pi, p.max_iterations, false, step_spider)
        }
        FormulaId::Phoenix => {
            let (zr, zi, pr, pi) = p.init_zp(x, y);
            let rp = zr * zr;
            let ip = zi * zi;
            finish_pair(p, zr, zi, rp, ip, 0.0, 0.0, rp + ip, pr, pi, p.max_iterations, use_peri, step_phoenix)
        }
        FormulaId::Octo => {
            let (pr, pi, zr, zi) = p.init_zp(x, y);
            finish_octo(p.max_iterations, p.bailout_sq, zr, zi, 0.0, 0.0, 0.0, pr, pi, p.max_iterations)
        }
        FormulaId::Magnet => {
            let conv_thresh = 0.04 / p.bailout_sq.max(1e-12);
            let (zr, zi, pr, pi) = p.init_zp(x, y);
            let rp = zr * zr;
            let ip = zi * zi;
            let dist1 = rp - 2.0 * zr + 1.0 + ip;
            finish_magnet(p, conv_thresh, zr, zi, rp, ip, rp + ip, dist1, pr, pi, 0.0, 0.0, p.max_iterations, use_peri, step_magnet1)
        }
        FormulaId::Magnet2 => {
            let conv_thresh = 0.04 / p.bailout_sq.max(1e-12);
            let (zr, zi, pr, pi) = p.init_zp(x, y);
            let inre = pr * pr - pi * pi - 3.0 * pr;
            let inim = 2.0 * pr * pi - 3.0 * pi;
            let rp = zr * zr;
            let ip = zi * zi;
            let dist1 = rp - 2.0 * zr + 1.0 + ip;
            finish_magnet(p, conv_thresh, zr, zi, rp, ip, rp + ip, dist1, pr, pi, inre, inim, p.max_iterations, use_peri, step_magnet2)
        }
        FormulaId::Beryl => {
            let (zr, zi, yr, yi) = p.init_zp(x, y);
            let rp = zr * zr;
            let ip = zi * zi;
            finish_beryl(p, zr, zi, rp, ip, yr, yi, p.max_iterations, use_peri)
        }
        _ => FractalSample::interior(),
    }
}

#[inline]
pub fn eval_4(p: &KernelParams, x: [f64; 4], y: [f64; 4], use_peri: bool) -> [FractalSample; 4] {
    match p.formula {
        FormulaId::Mbar => run_simple_4(p, x, y, false, use_peri, true, step_mbar),
        FormulaId::Mlambda => run_simple_4(p, x, y, true, use_peri, false, step_mlambda),
        FormulaId::Trice => run_simple_4(p, x, y, false, use_peri, false, step_trice),
        FormulaId::Catseye => eval_catseye_4(p, x, y, use_peri),
        FormulaId::Manowar => run_pair_4(p, x, y, 0, false, step_manowar),
        FormulaId::Spider => run_pair_4(p, x, y, 1, false, step_spider),
        FormulaId::Phoenix => run_pair_4(p, x, y, 2, use_peri, step_phoenix),
        FormulaId::Octo => eval_octo_4(p, x, y),
        FormulaId::Magnet => eval_magnet_4(p, x, y, false, use_peri, step_magnet1),
        FormulaId::Magnet2 => eval_magnet_4(p, x, y, true, use_peri, step_magnet2),
        FormulaId::Beryl => eval_beryl_4(p, x, y, use_peri),
        _ => [FractalSample::interior(); 4],
    }
}
