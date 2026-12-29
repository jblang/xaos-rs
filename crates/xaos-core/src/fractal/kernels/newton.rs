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

//! Convergent Newton root-finding kernels (`newton` for `z³ - 1`, `newton4` for `z⁴ - 1`)
//! matching `XaoS/src/engine/formulas.cpp` with pole guards and smooth convergence ratios.

use crate::palette::FractalSample;

use super::shared_loop::{is_pole, Orbit, Step};
use super::KernelParams;

const CONVERGENCE_EPS_SQ: f64 = 1e-6;

/// What both formulas share. The size is the squared length of the last step.
macro_rules! converges {
    () => {
        const CAN_FAIL: bool = true;

        /// XaoS Newton INIT swaps (zre, zim) and (pre, pim).
        #[inline(always)]
        fn start([zr, zi, pr, pi]: [f64; 4]) -> [f64; 4] {
            [pr, pi, zr, zi]
        }

        #[inline(always)]
        fn memory(_start: [f64; 4]) -> [f64; 3] {
            [1.0, 0.0, 0.0]
        }

        #[inline(always)]
        fn mag(o: &Orbit<Self>) -> f64 {
            o.memory[0]
        }

        #[inline(always)]
        fn is_inside(o: &Orbit<Self>, _p: &KernelParams) -> bool {
            Self::mag(o) > CONVERGENCE_EPS_SQ
        }

        #[inline(always)]
        fn has_converged(o: &Orbit<Self>, _p: &KernelParams) -> bool {
            Self::mag(o) <= CONVERGENCE_EPS_SQ
        }

        #[inline(always)]
        fn escaped(o: &Orbit<Self>, _p: &KernelParams, steps: u32) -> FractalSample {
            let mag = Self::mag(o);
            if !mag.is_finite() {
                return FractalSample::interior();
            }
            FractalSample::exterior_smooth_ratio(steps, o.prev_mag, mag, CONVERGENCE_EPS_SQ)
        }
    };
}

/// Moves to `(zr, zi)` and remembers how far that was.
#[inline(always)]
fn arrive<F: Step>(o: &mut Orbit<F>, zr: f64, zi: f64) -> Option<(f64, f64)> {
    let (dzr, dzi) = (o.zr - zr, o.zi - zi);
    o.memory[0] = dzr * dzr + dzi * dzi;
    Some((zr, zi))
}

#[derive(Clone, Copy)]
pub(super) struct Newton;

impl Step for Newton {
    converges!();

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let sqrr = o.rp - o.ip;
        let sqri = o.rp + o.ip;
        let denom = sqri * sqri;
        if is_pole(denom) {
            return None;
        }
        let inv = (1.0 / 3.0) / denom;
        let zi = (2.0 / 3.0) * o.zi - (o.zr + o.zr) * o.zi * inv + o.pi;
        let zr = (2.0 / 3.0) * o.zr + sqrr * inv + o.pr;
        arrive(o, zr, zi)
    }
}

#[derive(Clone, Copy)]
pub(super) struct Newton4;

impl Step for Newton4 {
    converges!();

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let sum = o.rp + o.ip;
        let denom = sum * sum * sum;
        if is_pole(denom) {
            return None;
        }
        let inv = 1.0 / denom;
        let zi = 0.25 * o.zi * (3.0 + (o.ip - 3.0 * o.rp) * inv) + o.pi;
        let zr = 0.25 * o.zr * (3.0 + (o.rp - 3.0 * o.ip) * inv) + o.pr;
        arrive(o, zr, zi)
    }
}
