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

//! Convergent Newton root-finding kernels (`newton` for `z³ - 1`, `newton4` for `z⁴ - 1`)
//! matching `XaoS/src/engine/formulas.cpp` with pole guards and smooth convergence ratios.

use crate::palette::FractalSample;

use super::{FormulaId, KernelParams};

const CONVERGENCE_EPS_SQ: f64 = 1e-6;
const POLE_EPS: f64 = 1e-30;

#[inline(always)]
fn step_newton3(
    zr: &mut f64,
    zi: &mut f64,
    n: &mut f64,
    prev_n: &mut f64,
    pr: f64,
    pi: f64,
) -> bool {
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
}

#[inline(always)]
fn step_newton4(
    zr: &mut f64,
    zi: &mut f64,
    n: &mut f64,
    prev_n: &mut f64,
    pr: f64,
    pi: f64,
) -> bool {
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
}

#[inline(always)]
#[allow(clippy::too_many_arguments)]
fn finish_scalar<F>(
    max_iter: u32,
    mut zr: f64,
    mut zi: f64,
    mut n: f64,
    mut prev_n: f64,
    pr: f64,
    pi: f64,
    mut rem: u32,
    step: F,
) -> FractalSample
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64) -> bool,
{
    while n > CONVERGENCE_EPS_SQ && rem > 0 {
        if !step(&mut zr, &mut zi, &mut n, &mut prev_n, pr, pi) {
            return FractalSample::interior();
        }
        rem -= 1;
    }
    if rem == 0 || n > CONVERGENCE_EPS_SQ || !n.is_finite() {
        FractalSample::interior()
    } else {
        FractalSample::exterior_smooth_ratio(max_iter - rem, prev_n, n, CONVERGENCE_EPS_SQ)
    }
}

#[inline(always)]
fn run_scalar<F>(p: &KernelParams, x: f64, y: f64, step: F) -> FractalSample
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64) -> bool,
{
    // XaoS Newton INIT swaps (zre, zim) and (pre, pim).
    let (pr, pi, zr, zi) = p.init_zp(x, y);
    finish_scalar(p.max_iterations, zr, zi, 1.0, 1.0, pr, pi, p.max_iterations, step)
}

#[inline(always)]
fn run_4<F>(p: &KernelParams, x: [f64; 4], y: [f64; 4], step: F) -> [FractalSample; 4]
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64) -> bool + Copy,
{
    let (pr, pi, mut zr, mut zi) = p.init_zp_4(x, y);
    let mut n = [1.0_f64; 4];
    let mut prev_n = [1.0_f64; 4];
    let mut rem = p.max_iterations;

    while rem > 0
        && n[0] > CONVERGENCE_EPS_SQ
        && n[1] > CONVERGENCE_EPS_SQ
        && n[2] > CONVERGENCE_EPS_SQ
        && n[3] > CONVERGENCE_EPS_SQ
    {
        let mut s_zr = zr;
        let mut s_zi = zi;
        let mut s_n = n;
        let mut s_pn = prev_n;
        let mut ok = true;
        for lane in 0..4 {
            if !step(
                &mut s_zr[lane],
                &mut s_zi[lane],
                &mut s_n[lane],
                &mut s_pn[lane],
                pr[lane],
                pi[lane],
            ) {
                ok = false;
            }
        }
        if !ok {
            break;
        }
        zr = s_zr;
        zi = s_zi;
        n = s_n;
        prev_n = s_pn;
        rem -= 1;
    }

    [
        finish_scalar(p.max_iterations, zr[0], zi[0], n[0], prev_n[0], pr[0], pi[0], rem, step),
        finish_scalar(p.max_iterations, zr[1], zi[1], n[1], prev_n[1], pr[1], pi[1], rem, step),
        finish_scalar(p.max_iterations, zr[2], zi[2], n[2], prev_n[2], pr[2], pi[2], rem, step),
        finish_scalar(p.max_iterations, zr[3], zi[3], n[3], prev_n[3], pr[3], pi[3], rem, step),
    ]
}

#[inline]
pub fn eval_scalar(p: &KernelParams, x: f64, y: f64) -> FractalSample {
    match p.formula {
        FormulaId::Newton => run_scalar(p, x, y, step_newton3),
        FormulaId::Newton4 => run_scalar(p, x, y, step_newton4),
        _ => FractalSample::interior(),
    }
}

#[inline]
pub fn eval_4(p: &KernelParams, x: [f64; 4], y: [f64; 4]) -> [FractalSample; 4] {
    match p.formula {
        FormulaId::Newton => run_4(p, x, y, step_newton3),
        FormulaId::Newton4 => run_4(p, x, y, step_newton4),
        _ => [FractalSample::interior(); 4],
    }
}
