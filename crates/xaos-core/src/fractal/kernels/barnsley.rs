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
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

//! Barnsley escape-time kernels (`barnsley`, `barnsley2`, `barnsley3`, `symbarn`)
//! matching `XaoS/src/engine/formulas.cpp` verbatim.

use crate::palette::FractalSample;

use super::{FormulaId, KernelParams};

#[inline(always)]
fn step_barnsley1(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let rx = if *zr < 0.0 { *zr + 1.0 } else { *zr - 1.0 };
    let nr = rx * pr - *zi * pi;
    *zi = rx * pi + *zi * pr;
    *zr = nr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_barnsley2(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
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
}

#[inline(always)]
fn step_barnsley3(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    // XaoS: if (!less_than_0(-zre)) => zre <= 0.0
    if *zr <= 0.0 {
        *zi = 2.0 * *zr * *zi + pi * *zr;
        *zr = *rp - *ip - 1.0 + pr * *zr;
    } else {
        *zi *= 2.0 * *zr;
        *zr = *rp - *ip - 1.0;
    }
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_symbarn(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let rx = if *zr < 0.0 { *zr + 1.0 } else { *zr - 1.0 };
    let ry = if *zi < 0.0 { *zi + 1.0 } else { *zi - 1.0 };
    *zr = rx * pr - ry * pi;
    *zi = rx * pi + ry * pr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
#[allow(clippy::too_many_arguments)]
fn finish_scalar<F>(
    max_iter: u32,
    bailout: f64,
    mag_scale: f64,
    mut zr: f64,
    mut zi: f64,
    mut rp: f64,
    mut ip: f64,
    mut prev_mag: f64,
    pr: f64,
    pi: f64,
    mut rem: u32,
    step: F,
) -> FractalSample
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let mut mag = (rp + ip) * mag_scale;
    while mag < bailout && rem > 0 {
        prev_mag = mag;
        step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
        mag = (rp + ip) * mag_scale;
        rem -= 1;
    }
    if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_ratio(max_iter - rem, prev_mag, mag, bailout)
    }
}

#[inline(always)]
fn run_scalar<F>(p: &KernelParams, x: f64, y: f64, mag_scale: f64, step: F) -> FractalSample
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let (zr, zi, pr, pi) = p.init_zp(x, y);
    let rp = zr * zr;
    let ip = zi * zi;
    let init_mag = (rp + ip) * mag_scale;
    finish_scalar(
        p.max_iterations,
        p.bailout_sq,
        mag_scale,
        zr,
        zi,
        rp,
        ip,
        init_mag,
        pr,
        pi,
        p.max_iterations,
        step,
    )
}

#[inline(always)]
fn run_4<F>(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    mag_scale: f64,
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
    let mut prev_mag = [
        (rp[0] + ip[0]) * mag_scale,
        (rp[1] + ip[1]) * mag_scale,
        (rp[2] + ip[2]) * mag_scale,
        (rp[3] + ip[3]) * mag_scale,
    ];
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    while rem > 0
        && (rp[0] + ip[0]) * mag_scale < bailout
        && (rp[1] + ip[1]) * mag_scale < bailout
        && (rp[2] + ip[2]) * mag_scale < bailout
        && (rp[3] + ip[3]) * mag_scale < bailout
    {
        for lane in 0..4 {
            prev_mag[lane] = (rp[lane] + ip[lane]) * mag_scale;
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
        finish_scalar(p.max_iterations, bailout, mag_scale, zr[0], zi[0], rp[0], ip[0], prev_mag[0], pr[0], pi[0], rem, step),
        finish_scalar(p.max_iterations, bailout, mag_scale, zr[1], zi[1], rp[1], ip[1], prev_mag[1], pr[1], pi[1], rem, step),
        finish_scalar(p.max_iterations, bailout, mag_scale, zr[2], zi[2], rp[2], ip[2], prev_mag[2], pr[2], pi[2], rem, step),
        finish_scalar(p.max_iterations, bailout, mag_scale, zr[3], zi[3], rp[3], ip[3], prev_mag[3], pr[3], pi[3], rem, step),
    ]
}

#[inline]
pub fn eval_scalar(p: &KernelParams, x: f64, y: f64) -> FractalSample {
    match p.formula {
        FormulaId::Barnsley => run_scalar(p, x, y, 1.0, step_barnsley1),
        FormulaId::Barnsley2 => run_scalar(p, x, y, 1.0, step_barnsley2),
        FormulaId::Barnsley3 => run_scalar(p, x, y, 1.0, step_barnsley3),
        FormulaId::Symbarn => run_scalar(p, x, y, 0.25, step_symbarn),
        _ => FractalSample::interior(),
    }
}

#[inline]
pub fn eval_4(p: &KernelParams, x: [f64; 4], y: [f64; 4]) -> [FractalSample; 4] {
    match p.formula {
        FormulaId::Barnsley => run_4(p, x, y, 1.0, step_barnsley1),
        FormulaId::Barnsley2 => run_4(p, x, y, 1.0, step_barnsley2),
        FormulaId::Barnsley3 => run_4(p, x, y, 1.0, step_barnsley3),
        FormulaId::Symbarn => run_4(p, x, y, 0.25, step_symbarn),
        _ => [FractalSample::interior(); 4],
    }
}
