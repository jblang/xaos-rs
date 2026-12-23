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

//! Geometric / IFS escape-time kernels (`sier`, `goldsier`, `carpet`, `carpet4`,
//! `koch`, `hornflake`, `circle7`, `clock`) matching `XaoS/src/engine/formulas.cpp`.

use crate::palette::FractalSample;

use super::{FormulaId, KernelParams};

// ---------------------------------------------------------------------------
// Sierpinski & Golden Sierpinski
// ---------------------------------------------------------------------------

#[inline(always)]
fn init_sier(mut zr: f64, mut zi: f64, mut pr: f64, mut pi: f64) -> (f64, f64, f64, f64) {
    if zr == pr && zi == pi {
        pr = 0.5;
        pi = 0.866_025_4;
    }
    if pi < 0.0 {
        pi = -pi;
    }
    if (pi * zr - pr * zi) < 0.0 || zi < 0.0 {
        zr = 2.0 * pr + 2.0;
        zi = 2.0 * pi;
    }
    (zr, zi, pr, pi)
}

#[inline(always)]
fn btest_sier(zr: f64, zi: f64, pr: f64, pi: f64) -> bool {
    (pi * zr + (1.0 - pr) * zi) < pi
}

#[inline(always)]
fn step_sier(zr: &mut f64, zi: &mut f64, pr: f64, pi: f64) {
    *zr *= 2.0;
    *zi *= 2.0;
    if (pi * *zr - pr * *zi) > pi {
        *zr -= 1.0;
    }
    if *zi > pi {
        *zi -= pi;
        *zr -= pr;
    }
}

#[inline(always)]
fn step_goldsier(zr: &mut f64, zi: &mut f64, pr: f64, pi: f64) {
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
}

// ---------------------------------------------------------------------------
// Carpet & Carpet4
// ---------------------------------------------------------------------------

#[inline(always)]
fn init_carpet(
    mut zr: f64,
    mut zi: f64,
    mut pr: f64,
    mut pi: f64,
    frac: f64,
) -> (f64, f64, f64, f64) {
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
    (zr, zi, pr, pi)
}

#[inline(always)]
fn btest_carpet(zr: f64, zi: f64, pr: f64, pi: f64) -> bool {
    zr < pr / 3.0 || zr > 2.0 * pr / 3.0 || zi < pi / 3.0 || zi > 2.0 * pi / 3.0
}

#[inline(always)]
fn step_carpet(zr: &mut f64, zi: &mut f64, pr: f64, pi: f64) {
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
}

#[inline(always)]
fn btest_carpet4(zr: f64, zi: f64, pr: f64, pi: f64) -> bool {
    zr < pr * 0.25 || zr > pr * 0.75 || zi < pi * 0.25 || zi > pi * 0.75
}

#[inline(always)]
fn step_carpet4(zr: &mut f64, zi: &mut f64, pr: f64, pi: f64) {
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
}

// ---------------------------------------------------------------------------
// Koch Snowflake
// ---------------------------------------------------------------------------

#[inline(always)]
fn btest_koch(zr: f64, zi: f64, _pr: f64, _pi: f64) -> bool {
    const SQRT3_2: f64 = 0.866_025_403_8;
    let a = 1.5 * zr + SQRT3_2 * zi;
    let b = SQRT3_2 * zi - 1.5 * zr;
    (a > SQRT3_2 || b > SQRT3_2 || zi < -0.5) && (a < -SQRT3_2 || b < -SQRT3_2 || zi > 0.5)
}

#[inline(always)]
fn step_koch(zr: &mut f64, zi: &mut f64, _pr: f64, _pi: f64) {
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
}

// ---------------------------------------------------------------------------
// Spidron Hornflake
// ---------------------------------------------------------------------------

#[inline(always)]
fn btest_hornflake(zr: f64, zi: f64, _pr: f64, _pi: f64) -> bool {
    !(zr < 0.0 && zi > 0.0 && (-zr + 1.732_050_808 * zi) < 1.732_050_808)
}

#[inline(always)]
fn step_hornflake(zr: &mut f64, zi: &mut f64, _pr: f64, _pi: f64) {
    let z1 = 1.5 * *zr - 0.866 + 0.866 * *zi;
    *zi = -1.5 + 1.5 * *zi - 0.866 * *zr;
    *zr = z1;
}

// ---------------------------------------------------------------------------
// Circle 7 (sequential `if`s verbatim from XaoS)
// ---------------------------------------------------------------------------

#[inline(always)]
fn btest_circle7(zr: f64, zi: f64, _pr: f64, _pi: f64) -> bool {
    zr * zr + zi * zi < 1.0
}

#[inline(always)]
fn step_circle7(zr: &mut f64, zi: &mut f64, _pr: f64, _pi: f64) {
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
}

// ---------------------------------------------------------------------------
// Clock (sequential `if`s verbatim from XaoS)
// ---------------------------------------------------------------------------

#[inline(always)]
fn btest_clock(zr: f64, zi: f64, _pr: f64, _pi: f64) -> bool {
    zr * zr + zi * zi < 0.694_444_444_444_444_5
}

#[inline(always)]
fn step_clock(zr: &mut f64, zi: &mut f64, _pr: f64, _pi: f64) {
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
}

// ---------------------------------------------------------------------------
// Generic scalar & 4-wide lockstep runners
// ---------------------------------------------------------------------------

#[inline(always)]
#[allow(clippy::too_many_arguments)]
fn finish_geo<B, S>(
    max_iter: u32,
    mut zr: f64,
    mut zi: f64,
    pr: f64,
    pi: f64,
    mut rem: u32,
    btest: B,
    step: S,
) -> FractalSample
where
    B: Fn(f64, f64, f64, f64) -> bool,
    S: Fn(&mut f64, &mut f64, f64, f64),
{
    while btest(zr, zi, pr, pi) && rem > 0 {
        step(&mut zr, &mut zi, pr, pi);
        rem -= 1;
    }
    if rem == 0 {
        FractalSample::interior()
    } else {
        FractalSample::exterior_discrete(max_iter - rem)
    }
}

#[inline(always)]
fn run_geo_4<I, B, S>(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    init: I,
    btest: B,
    step: S,
) -> [FractalSample; 4]
where
    I: Fn(f64, f64, f64, f64) -> (f64, f64, f64, f64) + Copy,
    B: Fn(f64, f64, f64, f64) -> bool + Copy,
    S: Fn(&mut f64, &mut f64, f64, f64) + Copy,
{
    let (z0r, z0i, p0r, p0i) = p.init_zp_4(x, y);
    let mut zr = [0.0_f64; 4];
    let mut zi = [0.0_f64; 4];
    let mut pr = [0.0_f64; 4];
    let mut pi = [0.0_f64; 4];
    for lane in 0..4 {
        let (a, b, c, d) = init(z0r[lane], z0i[lane], p0r[lane], p0i[lane]);
        zr[lane] = a;
        zi[lane] = b;
        pr[lane] = c;
        pi[lane] = d;
    }

    let mut rem = p.max_iterations;
    while rem > 0
        && btest(zr[0], zi[0], pr[0], pi[0])
        && btest(zr[1], zi[1], pr[1], pi[1])
        && btest(zr[2], zi[2], pr[2], pi[2])
        && btest(zr[3], zi[3], pr[3], pi[3])
    {
        for lane in 0..4 {
            step(&mut zr[lane], &mut zi[lane], pr[lane], pi[lane]);
        }
        rem -= 1;
    }

    [
        finish_geo(p.max_iterations, zr[0], zi[0], pr[0], pi[0], rem, btest, step),
        finish_geo(p.max_iterations, zr[1], zi[1], pr[1], pi[1], rem, btest, step),
        finish_geo(p.max_iterations, zr[2], zi[2], pr[2], pi[2], rem, btest, step),
        finish_geo(p.max_iterations, zr[3], zi[3], pr[3], pi[3], rem, btest, step),
    ]
}

#[inline(always)]
fn identity_init(zr: f64, zi: f64, pr: f64, pi: f64) -> (f64, f64, f64, f64) {
    (zr, zi, pr, pi)
}

#[inline(always)]
fn init_carpet3(zr: f64, zi: f64, pr: f64, pi: f64) -> (f64, f64, f64, f64) {
    init_carpet(zr, zi, pr, pi, 0.5)
}

#[inline(always)]
fn init_carpet4_fn(zr: f64, zi: f64, pr: f64, pi: f64) -> (f64, f64, f64, f64) {
    init_carpet(zr, zi, pr, pi, 0.25)
}

#[inline(always)]
fn init_hornflake(_zr: f64, _zi: f64, pr: f64, pi: f64) -> (f64, f64, f64, f64) {
    let api = pi.abs();
    (pr, api, pr, api)
}

#[inline]
pub fn eval_scalar(p: &KernelParams, x: f64, y: f64) -> FractalSample {
    let (zr, zi, pr, pi) = p.init_zp(x, y);
    match p.formula {
        FormulaId::Sier => {
            let (a, b, c, d) = init_sier(zr, zi, pr, pi);
            finish_geo(p.max_iterations, a, b, c, d, p.max_iterations, btest_sier, step_sier)
        }
        FormulaId::Goldsier => {
            let (a, b, c, d) = init_sier(zr, zi, pr, pi);
            finish_geo(p.max_iterations, a, b, c, d, p.max_iterations, btest_sier, step_goldsier)
        }
        FormulaId::Carpet => {
            let (a, b, c, d) = init_carpet3(zr, zi, pr, pi);
            finish_geo(p.max_iterations, a, b, c, d, p.max_iterations, btest_carpet, step_carpet)
        }
        FormulaId::Carpet4 => {
            let (a, b, c, d) = init_carpet4_fn(zr, zi, pr, pi);
            finish_geo(p.max_iterations, a, b, c, d, p.max_iterations, btest_carpet4, step_carpet4)
        }
        FormulaId::Koch => {
            finish_geo(p.max_iterations, zr, zi, pr, pi, p.max_iterations, btest_koch, step_koch)
        }
        FormulaId::Hornflake => {
            let (a, b, c, d) = init_hornflake(zr, zi, pr, pi);
            finish_geo(p.max_iterations, a, b, c, d, p.max_iterations, btest_hornflake, step_hornflake)
        }
        FormulaId::Circle7 => {
            finish_geo(p.max_iterations, zr, zi, pr, pi, p.max_iterations, btest_circle7, step_circle7)
        }
        FormulaId::Clock => {
            finish_geo(p.max_iterations, zr, zi, pr, pi, p.max_iterations, btest_clock, step_clock)
        }
        _ => FractalSample::interior(),
    }
}

#[inline]
pub fn eval_4(p: &KernelParams, x: [f64; 4], y: [f64; 4]) -> [FractalSample; 4] {
    match p.formula {
        FormulaId::Sier => run_geo_4(p, x, y, init_sier, btest_sier, step_sier),
        FormulaId::Goldsier => run_geo_4(p, x, y, init_sier, btest_sier, step_goldsier),
        FormulaId::Carpet => run_geo_4(p, x, y, init_carpet3, btest_carpet, step_carpet),
        FormulaId::Carpet4 => run_geo_4(p, x, y, init_carpet4_fn, btest_carpet4, step_carpet4),
        FormulaId::Koch => run_geo_4(p, x, y, identity_init, btest_koch, step_koch),
        FormulaId::Hornflake => run_geo_4(p, x, y, init_hornflake, btest_hornflake, step_hornflake),
        FormulaId::Circle7 => run_geo_4(p, x, y, identity_init, btest_circle7, step_circle7),
        FormulaId::Clock => run_geo_4(p, x, y, identity_init, btest_clock, step_clock),
        _ => [FractalSample::interior(); 4],
    }
}
