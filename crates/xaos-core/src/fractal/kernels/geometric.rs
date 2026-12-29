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
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/formulas.cpp
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Geometric / IFS escape-time kernels (`sier`, `goldsier`, `carpet`, `carpet4`,
//! `koch`, `hornflake`, `circle7`, `clock`) matching `XaoS/src/engine/formulas.cpp`.

use crate::palette::FractalSample;

use super::shared_loop::{Orbit, Step};
use super::KernelParams;

/// These formulas have no size to smooth by.
macro_rules! counts_steps {
    () => {
        const HAS_SIZE: bool = false;

        #[inline(always)]
        fn escaped(_o: &Orbit<Self>, _p: &KernelParams, steps: u32) -> FractalSample {
            FractalSample::exterior_discrete(steps)
        }
    };
}

// Steps with branches change `o` in place. With local variables the compiler turns the branches
// into selections and calculates every case, which is slower for all but `Carpet`.

// ---------------------------------------------------------------------------
// Sierpinski & Golden Sierpinski
// ---------------------------------------------------------------------------

#[inline(always)]
fn start_sier([mut zr, mut zi, mut pr, mut pi]: [f64; 4]) -> [f64; 4] {
    if zr == pr && zi == pi {
        pr = 0.5;
        pi = 0.866_025_4;
    }
    pi = pi.abs();
    if (pi * zr - pr * zi) < 0.0 || zi < 0.0 {
        zr = 2.0 * pr + 2.0;
        zi = 2.0 * pi;
    }
    [zr, zi, pr, pi]
}

#[inline(always)]
fn is_in_triangle<F>(o: &Orbit<F>) -> bool {
    (o.pi * o.zr + (1.0 - o.pr) * o.zi) < o.pi
}

#[derive(Clone, Copy)]
pub(super) struct Sier;

impl Step for Sier {
    counts_steps!();

    #[inline(always)]
    fn start([zr, zi, pr, pi]: [f64; 4]) -> [f64; 4] {
        start_sier([zr, zi, pr, pi])
    }

    #[inline(always)]
    fn is_inside(o: &Orbit<Self>, _p: &KernelParams) -> bool {
        is_in_triangle(o)
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        o.zr *= 2.0;
        o.zi *= 2.0;
        if (o.pi * o.zr - o.pr * o.zi) > o.pi {
            o.zr -= 1.0;
        }
        if o.zi > o.pi {
            o.zi -= o.pi;
            o.zr -= o.pr;
        }
        Some((o.zr, o.zi))
    }
}

#[derive(Clone, Copy)]
pub(super) struct Goldsier;

impl Step for Goldsier {
    counts_steps!();

    #[inline(always)]
    fn start([zr, zi, pr, pi]: [f64; 4]) -> [f64; 4] {
        start_sier([zr, zi, pr, pi])
    }

    #[inline(always)]
    fn is_inside(o: &Orbit<Self>, _p: &KernelParams) -> bool {
        is_in_triangle(o)
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        #[allow(clippy::approx_constant)] // XaoS 7-digit literal for exact parity
        const PHI: f64 = 1.618_033_9;
        const INV_PHI: f64 = 0.618_033_9;
        o.zr *= PHI;
        o.zi *= PHI;
        if (o.pi * o.zr - o.pr * o.zi) > o.pi * INV_PHI {
            o.zr -= INV_PHI;
        }
        if o.zi > o.pi * INV_PHI {
            o.zi -= o.pi * INV_PHI;
            o.zr -= o.pr * INV_PHI;
        }
        Some((o.zr, o.zi))
    }
}

// ---------------------------------------------------------------------------
// Carpet & Carpet4
// ---------------------------------------------------------------------------

#[inline(always)]
fn start_carpet([mut zr, mut zi, mut pr, mut pi]: [f64; 4], frac: f64) -> [f64; 4] {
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
    [zr, zi, pr, pi]
}

#[derive(Clone, Copy)]
pub(super) struct Carpet;

impl Step for Carpet {
    counts_steps!();

    #[inline(always)]
    fn start([zr, zi, pr, pi]: [f64; 4]) -> [f64; 4] {
        start_carpet([zr, zi, pr, pi], 0.5)
    }

    #[inline(always)]
    fn is_inside(o: &Orbit<Self>, _p: &KernelParams) -> bool {
        o.zr < o.pr / 3.0 || o.zr > 2.0 * o.pr / 3.0 || o.zi < o.pi / 3.0 || o.zi > 2.0 * o.pi / 3.0
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let (mut zr, mut zi) = (o.zr * 3.0, o.zi * 3.0);
        if zr > 2.0 * o.pr {
            zr -= 2.0 * o.pr;
        } else if zr > o.pr {
            zr -= o.pr;
        }
        if zi > 2.0 * o.pi {
            zi -= 2.0 * o.pi;
        } else if zi > o.pi {
            zi -= o.pi;
        }
        Some((zr, zi))
    }
}

/// Moves `z` back by 3, 2 or 1 times `size`. The loop keeps the branches, which are easy to predict
/// here; a chain of `if`s becomes selections and takes twice as long.
#[inline(always)]
fn wrap4(z: &mut f64, size: f64) {
    for part in [3.0, 2.0, 1.0] {
        if *z > part * size {
            *z -= part * size;
            break;
        }
    }
}

#[derive(Clone, Copy)]
pub(super) struct Carpet4;

impl Step for Carpet4 {
    counts_steps!();

    #[inline(always)]
    fn start([zr, zi, pr, pi]: [f64; 4]) -> [f64; 4] {
        start_carpet([zr, zi, pr, pi], 0.25)
    }

    #[inline(always)]
    fn is_inside(o: &Orbit<Self>, _p: &KernelParams) -> bool {
        o.zr < o.pr * 0.25 || o.zr > o.pr * 0.75 || o.zi < o.pi * 0.25 || o.zi > o.pi * 0.75
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        o.zr *= 4.0;
        o.zi *= 4.0;
        wrap4(&mut o.zr, o.pr);
        wrap4(&mut o.zi, o.pi);
        Some((o.zr, o.zi))
    }
}

// ---------------------------------------------------------------------------
// Koch Snowflake
// ---------------------------------------------------------------------------

#[derive(Clone, Copy)]
pub(super) struct Koch;

impl Step for Koch {
    counts_steps!();

    #[inline(always)]
    fn is_inside(o: &Orbit<Self>, _p: &KernelParams) -> bool {
        const SQRT3_2: f64 = 0.866_025_403_8;
        let a = 1.5 * o.zr + SQRT3_2 * o.zi;
        let b = SQRT3_2 * o.zi - 1.5 * o.zr;
        (a > SQRT3_2 || b > SQRT3_2 || o.zi < -0.5) && (a < -SQRT3_2 || b < -SQRT3_2 || o.zi > 0.5)
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        const INV_SQRT3: f64 = 0.288_675_134_6;
        const SQRT3: f64 = 1.732_050_808;
        o.zr *= 3.0;
        o.zi *= 3.0;
        if (INV_SQRT3 * o.zi - 0.5 * o.zr) > 0.0 {
            if (INV_SQRT3 * o.zi + 0.5 * o.zr) > 0.0 {
                o.zi -= 2.0;
            } else if o.zi > 0.0 {
                o.zr += SQRT3;
                o.zi -= 1.0;
            } else {
                o.zr += SQRT3;
                o.zi += 1.0;
            }
        } else if (INV_SQRT3 * o.zi + 0.5 * o.zr) < 0.0 {
            o.zi += 2.0;
        } else if o.zi > 0.0 {
            o.zr -= SQRT3;
            o.zi -= 1.0;
        } else {
            o.zr -= SQRT3;
            o.zi += 1.0;
        }
        Some((o.zr, o.zi))
    }
}

// ---------------------------------------------------------------------------
// Spidron Hornflake
// ---------------------------------------------------------------------------

#[derive(Clone, Copy)]
pub(super) struct Hornflake;

impl Step for Hornflake {
    counts_steps!();

    #[inline(always)]
    fn start([_, _, pr, pi]: [f64; 4]) -> [f64; 4] {
        [pr, pi.abs(), pr, pi.abs()]
    }

    #[inline(always)]
    fn is_inside(o: &Orbit<Self>, _p: &KernelParams) -> bool {
        !(o.zr < 0.0 && o.zi > 0.0 && (-o.zr + 1.732_050_808 * o.zi) < 1.732_050_808)
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        Some((
            1.5 * o.zr - 0.866 + 0.866 * o.zi,
            -1.5 + 1.5 * o.zi - 0.866 * o.zr,
        ))
    }
}

// ---------------------------------------------------------------------------
// Circle 7 & Clock
// ---------------------------------------------------------------------------

/// Triples `z`. Then, for each circle in turn that `z` is in, measures `z` from its center. The
/// order is that of the `if`s in XaoS, and a move can lead into a later circle.
#[inline(always)]
fn enter_circles<const N: usize>(
    zr: &mut f64,
    zi: &mut f64,
    radius_sq: f64,
    centers: [(f64, f64); N],
) {
    *zr *= 3.0;
    *zi *= 3.0;
    for (re, im) in centers {
        if (*zi - im) * (*zi - im) + (*zr - re) * (*zr - re) < radius_sq {
            *zr -= re;
            *zi -= im;
        }
    }
}

// The two steps are functions of their own because many points leave at once. Those points would
// otherwise pay for the registers that the step needs.

#[inline(never)]
fn step_circle7(zr: &mut f64, zi: &mut f64) {
    const A: f64 = 1.732_050_8;
    let centers = [
        (0.0, 2.0),
        (0.0, -2.0),
        (A, 1.0),
        (A, -1.0),
        (-A, 1.0),
        (-A, -1.0),
    ];
    enter_circles(zr, zi, 1.0, centers);
}

#[derive(Clone, Copy)]
pub(super) struct Circle7;

impl Step for Circle7 {
    counts_steps!();

    #[inline(always)]
    fn is_inside(o: &Orbit<Self>, _p: &KernelParams) -> bool {
        o.zr * o.zr + o.zi * o.zi < 1.0
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        step_circle7(&mut o.zr, &mut o.zi);
        Some((o.zr, o.zi))
    }
}

#[inline(never)]
fn step_clock(zr: &mut f64, zi: &mut f64) {
    const A: f64 = 1.732_050_807_568_877_2;
    let centers = [
        (0.0, -2.0),
        (-1.0, -A),
        (-A, -1.0),
        (-2.0, 0.0),
        (-A, 1.0),
        (-1.0, A),
        (0.0, 2.0),
        (1.0, A),
        (A, 1.0),
        (2.0, 0.0),
        (A, -1.0),
        (1.0, -A),
    ];
    enter_circles(zr, zi, 0.25, centers);
}

#[derive(Clone, Copy)]
pub(super) struct Clock;

impl Step for Clock {
    counts_steps!();

    #[inline(always)]
    fn is_inside(o: &Orbit<Self>, _p: &KernelParams) -> bool {
        o.zr * o.zr + o.zi * o.zi < 0.694_444_444_444_444_5
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        step_clock(&mut o.zr, &mut o.zi);
        Some((o.zr, o.zi))
    }
}
