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

// Internal register-state fractal kernel helpers pass scalar lanes directly.
#![allow(clippy::too_many_arguments)]

//! Classic and rational escape-time kernels (`octo`, `phoenix`, `magnet`, `magnet2`,
//! `trice`, `catseye`, `mbar`, `mlambda`, `manowar`, `spider`, `beryl`) matching
//! `XaoS/src/engine/formulas.cpp` with pole guards and smooth escape/convergence coloring.

use crate::palette::FractalSample;

use super::shared_loop::{is_pole, Orbit, Step};
use super::KernelParams;

const MAGNET_INF_BAILOUT: f64 = 100.0 * 100.0;

// ---------------------------------------------------------------------------
// One-state formulas: mbar, mlambda, trice
// ---------------------------------------------------------------------------

#[derive(Clone, Copy)]
pub(super) struct Mbar;

impl Step for Mbar {
    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        Some((o.rp - o.ip + o.pr, (o.zi * o.zr) * -2.0 + o.pi))
    }

    /// Smooths like `z^2 + c`.
    #[inline(always)]
    fn escaped(o: &Orbit<Self>, p: &KernelParams, steps: u32) -> FractalSample {
        FractalSample::exterior_smooth_with_log(steps, Self::mag(o), p.log_bailout)
    }
}

/// Starts at the parameter, and uses the starting `z` as the parameter.
#[derive(Clone, Copy)]
pub(super) struct Mlambda;

impl Step for Mlambda {
    const BY_VARIABLE: bool = true;

    #[inline(always)]
    fn start([zr, zi, pr, pi]: [f64; 4]) -> [f64; 4] {
        [pr, pi, zr, zi]
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let a = o.ip - o.rp + o.zr;
        let b = o.zi - 2.0 * o.zr * o.zi;
        Some((a * o.pr - b * o.pi, a * o.pi + b * o.pr))
    }
}

#[derive(Clone, Copy)]
pub(super) struct Trice;

impl Step for Trice {
    const BY_VARIABLE: bool = true;

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        Some((
            0.5 * (o.rp - o.ip + o.zr) + o.pr,
            o.zr * o.zi + 0.5 * o.zi + o.pi,
        ))
    }
}

// ---------------------------------------------------------------------------
// Formulas with a memory: manowar, spider, phoenix, octo, beryl
// ---------------------------------------------------------------------------

/// Remembers the previous `z`, and starts with the first one.
#[derive(Clone, Copy)]
pub(super) struct Manowar;

impl Step for Manowar {
    #[inline(always)]
    fn memory([zr, zi, _, _]: [f64; 4]) -> [f64; 3] {
        [zr, zi, 0.0]
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let [mr, mi, _] = o.memory;
        let zi = (o.zi * o.zr) * 2.0 + o.pi + mi;
        let zr = o.rp - o.ip + o.pr + mr;
        o.memory = [o.zr, o.zi, 0.0];
        Some((zr, zi))
    }
}

/// Remembers a parameter that moves toward `z`.
#[derive(Clone, Copy)]
pub(super) struct Spider;

impl Step for Spider {
    const BY_VARIABLE: bool = true;

    #[inline(always)]
    fn memory([_, _, pr, pi]: [f64; 4]) -> [f64; 3] {
        [pr, pi, 0.0]
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let [mr, mi, _] = o.memory;
        let zi = (o.zi * o.zr) * 2.0 + mi;
        let zr = o.rp - o.ip + mr;
        o.memory = [0.5 * mr + zr, 0.5 * mi + zi, 0.0];
        Some((zr, zi))
    }
}

/// Remembers the previous `z`, and starts with 0.
#[derive(Clone, Copy)]
pub(super) struct Phoenix;

impl Step for Phoenix {
    const BY_VARIABLE: bool = true;

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let [mr, mi, _] = o.memory;
        o.memory = [o.zr, o.zi, 0.0];
        Some((
            o.rp - o.ip + o.pr + o.pi * mr,
            2.0 * o.zr * o.zi + o.pi * mi,
        ))
    }
}

/// Remembers the previous `z` plus the parameter, and compares that with the bailout.
#[derive(Clone, Copy)]
pub(super) struct Octo;

impl Step for Octo {
    const BY_VARIABLE: bool = true;

    #[inline(always)]
    fn start([zr, zi, pr, pi]: [f64; 4]) -> [f64; 4] {
        [pr, pi, zr, zi]
    }

    #[inline(always)]
    fn mag(o: &Orbit<Self>) -> f64 {
        let [mr, mi, _] = o.memory;
        mr * mr + mi * mi
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let [mr, mi, _] = o.memory;
        o.memory = [o.zr + o.pr, o.zi + o.pi, 0.0];
        Some((
            o.zr * (o.rp - 3.0 * o.ip) + mr,
            o.zi * (3.0 * o.rp - o.ip) + mi,
        ))
    }
}

/// Remembers a second number that starts as the parameter.
#[derive(Clone, Copy)]
pub(super) struct Beryl;

impl Step for Beryl {
    const BY_VARIABLE: bool = true;

    #[inline(always)]
    fn memory([_, _, pr, pi]: [f64; 4]) -> [f64; 3] {
        [pr, pi, 0.0]
    }

    #[inline(always)]
    fn is_inside(o: &Orbit<Self>, _p: &KernelParams) -> bool {
        let ([yr, yi, _], mag) = (o.memory, Self::mag(o));
        mag < 9.0 || (yr * yr + yi * yi) < 4.0 * mag
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let [yr, yi, _] = o.memory;
        o.memory = [o.zr * yr - o.zi * yi, o.zr * yi + yr * o.zi, 0.0];
        Some((o.zr + yr, o.zi + yi))
    }

    #[inline(always)]
    fn escaped(_o: &Orbit<Self>, _p: &KernelParams, steps: u32) -> FractalSample {
        FractalSample::exterior_discrete(steps)
    }
}

// ---------------------------------------------------------------------------
// Catseye (z/p + p/z, with bailout offset -1e-8 and division-by-zero guards)
// ---------------------------------------------------------------------------

/// Remembers `1 / |p|^2`.
#[derive(Clone, Copy)]
pub(super) struct Catseye;

impl Step for Catseye {
    const CAN_FAIL: bool = true;

    #[inline(always)]
    fn memory([_, _, pr, pi]: [f64; 4]) -> [f64; 3] {
        [1.0 / (pr * pr + pi * pi), 0.0, 0.0]
    }

    #[inline(always)]
    fn is_defined(o: &Orbit<Self>) -> bool {
        !is_pole(o.pr * o.pr + o.pi * o.pi)
    }

    #[inline(always)]
    fn is_inside(o: &Orbit<Self>, p: &KernelParams) -> bool {
        Self::mag(o) - 1e-8 < p.bailout_sq
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let mag = Self::mag(o);
        if is_pole(mag) {
            return None;
        }
        let (inv_z, inv_p) = (1.0 / mag, o.memory[0]);
        let r1 = (o.pr * o.zr + o.pi * o.zi) * inv_z;
        let i1 = (o.pi * o.zr - o.pr * o.zi) * inv_z;
        let r2 = (o.zr * o.pr + o.zi * o.pi) * inv_p;
        let i2 = (o.zi * o.pr - o.zr * o.pi) * inv_p;
        Some((r1 + r2, i1 + i2))
    }

    #[inline(always)]
    fn escaped(o: &Orbit<Self>, p: &KernelParams, steps: u32) -> FractalSample {
        let mag = (Self::mag(o) - 1e-8).max(0.0);
        FractalSample::exterior_smooth_ratio(steps, o.prev_mag, mag, p.bailout_sq)
    }

    #[inline(always)]
    fn failed(_p: &KernelParams, steps: u32) -> FractalSample {
        FractalSample::exterior_discrete(steps)
    }
}

// ---------------------------------------------------------------------------
// Magnet 1 & Magnet 2 (dual escape to infinity OR convergence to z = 1)
// ---------------------------------------------------------------------------

/// `|z - 1|^2`.
#[inline(always)]
fn distance_to_one<F>(o: &Orbit<F>) -> f64 {
    o.rp - 2.0 * o.zr + 1.0 + o.ip
}

/// How close to 1 an orbit has to come.
#[inline(always)]
fn convergence_limit(p: &KernelParams) -> f64 {
    0.04 / p.bailout_sq.max(1e-12)
}

/// The square of the quotient `(nr, ni) / (dr, di)`, or `None` at a pole.
#[inline(always)]
fn squared_quotient(nr: f64, ni: f64, dr: f64, di: f64) -> Option<(f64, f64)> {
    let denom = dr * dr + di * di;
    if is_pole(denom) {
        return None;
    }
    let inv = 1.0 / denom;
    let qr = (nr * dr + ni * di) * inv;
    let qi = (ni * dr - nr * di) * inv;
    Some(((qr + qi) * (qr - qi), 2.0 * qr * qi))
}

/// What both formulas share. The third number of the memory is the distance to 1 before the
/// last step.
macro_rules! escapes_or_converges {
    () => {
        const CAN_FAIL: bool = true;

        #[inline(always)]
        fn is_inside(o: &Orbit<Self>, p: &KernelParams) -> bool {
            Self::mag(o) < MAGNET_INF_BAILOUT && distance_to_one(o) > convergence_limit(p)
        }

        #[inline(always)]
        fn can_repeat(o: &Orbit<Self>, p: &KernelParams) -> bool {
            Self::is_inside(o, p)
        }

        #[inline(always)]
        fn has_converged(o: &Orbit<Self>, p: &KernelParams) -> bool {
            distance_to_one(o) <= convergence_limit(p)
        }

        /// Points that escape are counted down from the limit, as in XaoS.
        #[inline(always)]
        fn escaped(o: &Orbit<Self>, p: &KernelParams, steps: u32) -> FractalSample {
            let (mag, distance, limit) = (Self::mag(o), distance_to_one(o), convergence_limit(p));
            if distance <= limit {
                return FractalSample::exterior_smooth_ratio(steps, o.memory[2], distance, limit);
            }
            let iter = p.max_iterations - steps - 1;
            if mag >= MAGNET_INF_BAILOUT {
                let s =
                    FractalSample::exterior_smooth_ratio(iter, o.prev_mag, mag, MAGNET_INF_BAILOUT);
                return FractalSample {
                    iter,
                    smooth_frac: (1.0 - s.smooth_frac).clamp(0.0, 0.999_999),
                };
            }
            FractalSample::exterior_discrete(iter)
        }

        #[inline(always)]
        fn failed(p: &KernelParams, steps: u32) -> FractalSample {
            FractalSample::exterior_discrete(p.max_iterations - steps - 1)
        }

        /// Scaled, unless the orbit converged.
        #[inline(always)]
        fn last_z(o: &Orbit<Self>, p: &KernelParams) -> (f64, f64) {
            if distance_to_one(o) > convergence_limit(p) {
                let scale = 0.08 / p.bailout_sq.max(1e-12);
                (o.zr * scale, o.zi * scale)
            } else {
                (o.zr, o.zi)
            }
        }
    };
}

#[derive(Clone, Copy)]
pub(super) struct Magnet;

impl Step for Magnet {
    escapes_or_converges!();

    #[inline(always)]
    fn memory([zr, zi, _, _]: [f64; 4]) -> [f64; 3] {
        [0.0, 0.0, zr * zr - 2.0 * zr + 1.0 + zi * zi]
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let z = squared_quotient(
            o.rp - o.ip + o.pr - 1.0,
            2.0 * o.zr * o.zi + o.pi,
            o.zr + o.zr + o.pr - 2.0,
            o.zi + o.zi + o.pi,
        )?;
        o.memory[2] = distance_to_one(o);
        Some(z)
    }
}

/// Also remembers `p^2 - 3 * p`.
#[derive(Clone, Copy)]
pub(super) struct Magnet2;

impl Step for Magnet2 {
    const BY_VARIABLE: bool = true;
    escapes_or_converges!();

    #[inline(always)]
    fn memory([zr, zi, pr, pi]: [f64; 4]) -> [f64; 3] {
        [
            pr * pr - pi * pi - 3.0 * pr,
            2.0 * pr * pi - 3.0 * pi,
            zr * zr - 2.0 * zr + 1.0 + zi * zi,
        ]
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let [inre, inim, _] = o.memory;
        let t1r = o.rp - o.ip;
        let t2r = o.zr * o.pr - o.zi * o.pi - o.zr;
        let t1i = o.zr * o.zi;
        let t2i = o.zr * o.pi + o.zi * o.pr - o.zi;
        let z = squared_quotient(
            o.zr * o.rp - 3.0 * o.zr * o.ip + t2r * 3.0 + inre + 2.0,
            o.zi * o.rp * 3.0 - o.zi * o.ip + t2i * 3.0 + inim,
            t1r * 3.0 + t2r * 3.0 - o.zr * 3.0 + inre + 3.0,
            t1i * 6.0 + t2i * 3.0 - o.zi * 3.0 + inim,
        )?;
        o.memory[2] = distance_to_one(o);
        Some(z)
    }
}
