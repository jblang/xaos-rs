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

//! One loop for one point or several, shared by the formulas that implement [`Orbit`].
//!
//! The compiler makes a separate copy of [`run`] for each formula, number of points and kind of
//! output, so a formula is written once and nothing is chosen inside the loop.

use std::marker::PhantomData;

use crate::palette::{AuxSample, FractalSample};

use super::{auxiliary::pack_aux, KernelParams, PeriodTracker};

/// The orbit of one point.
pub(super) trait Orbit: Copy {
    fn start(p: &KernelParams, x: f64, y: f64) -> Self;
    /// Whether the orbit takes another step.
    fn is_inside(&self, p: &KernelParams) -> bool;
    fn step(&mut self);
    /// The sample of an orbit that left after `steps` steps.
    fn escaped(&self, p: &KernelParams, steps: u32) -> FractalSample;
    /// The current `z`, then the parameter.
    fn point(&self) -> [f64; 4];
}

/// Evaluates `N` points.
#[inline(always)]
pub(super) fn samples<O: Orbit, const N: usize>(
    p: &KernelParams,
    x: [f64; N],
    y: [f64; N],
    use_peri: bool,
) -> [FractalSample; N] {
    run::<O, N, _>(p, x, y, use_peri, |sample, _| sample)
}

/// Evaluates `N` points and also returns where their orbits ended.
#[inline(always)]
pub(super) fn samples_with_aux<O: Orbit, const N: usize>(
    p: &KernelParams,
    x: [f64; N],
    y: [f64; N],
    use_peri: bool,
) -> [(FractalSample, AuxSample); N] {
    run::<O, N, _>(p, x, y, use_peri, |sample, orbit| {
        let [zr, zi, pr, pi] = orbit.point();
        (sample, pack_aux(zr, zi, pr, pi))
    })
}

/// Steps all points together until the first one leaves, then finishes each alone.
#[inline(always)]
fn run<O: Orbit, const N: usize, R: Copy + Default>(
    p: &KernelParams,
    x: [f64; N],
    y: [f64; N],
    use_peri: bool,
    result: impl Fn(FractalSample, &O) -> R + Copy,
) -> [R; N] {
    // Loops, because `map` and `from_fn` aren't inlined here, and passing each orbit through
    // memory is slower.
    let mut out = [R::default(); N];
    if N == 1 || use_peri {
        // Cycle detection has to look at each orbit alone.
        for lane in 0..N {
            let orbit = O::start(p, x[lane], y[lane]);
            out[lane] = finish(p, orbit, p.max_iterations, use_peri, result);
        }
        return out;
    }
    let mut orbits: [O; N] = std::array::from_fn(|lane| O::start(p, x[lane], y[lane]));
    let mut rem = p.max_iterations;
    while rem > 0 && orbits.iter().all(|orbit| orbit.is_inside(p)) {
        for orbit in &mut orbits {
            orbit.step();
        }
        rem -= 1;
    }
    for lane in 0..N {
        out[lane] = finish(p, orbits[lane], rem, false, result);
    }
    out
}

#[inline(always)]
fn finish<O: Orbit, R>(
    p: &KernelParams,
    mut orbit: O,
    mut rem: u32,
    use_peri: bool,
    result: impl Fn(FractalSample, &O) -> R,
) -> R {
    if use_peri {
        let [zr, zi, ..] = orbit.point();
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while orbit.is_inside(p) && rem > 0 {
            orbit.step();
            rem -= 1;
            let [zr, zi, ..] = orbit.point();
            if tracker.check_and_update(zr, zi) {
                return result(FractalSample::interior(), &orbit);
            }
        }
    } else {
        while orbit.is_inside(p) && rem > 0 {
            orbit.step();
            rem -= 1;
        }
    }
    let sample = if rem == 0 {
        FractalSample::interior()
    } else {
        orbit.escaped(p, p.max_iterations - rem)
    };
    result(sample, &orbit)
}

/// A formula whose next `z` depends only on `z` and the parameter.
pub(super) trait Step: Copy {
    /// Starts at the parameter and uses the starting `z` as the parameter, as XaoS does.
    const SWAPS_START: bool = false;
    /// Smooths by `log(log|z|)`, as for `z^2 + c`, and not by the ratio of the last two sizes.
    const SMOOTHS_BY_LOG: bool = false;
    /// The next `z`.
    fn next(orbit: &Simple<Self>) -> (f64, f64);
}

/// The [`Orbit`] of a formula that implements [`Step`].
#[derive(Clone, Copy)]
pub(super) struct Simple<F> {
    pub zr: f64,
    pub zi: f64,
    /// `zr` squared.
    pub rp: f64,
    /// `zi` squared.
    pub ip: f64,
    prev_mag: f64,
    pub pr: f64,
    pub pi: f64,
    formula: PhantomData<F>,
}

impl<F: Step> Orbit for Simple<F> {
    #[inline(always)]
    fn start(p: &KernelParams, x: f64, y: f64) -> Self {
        let (mut zr, mut zi, mut pr, mut pi) = p.init_zp(x, y);
        if F::SWAPS_START {
            (zr, zi, pr, pi) = (pr, pi, zr, zi);
        }
        let (rp, ip) = (zr * zr, zi * zi);
        Self {
            zr,
            zi,
            rp,
            ip,
            prev_mag: rp + ip,
            pr,
            pi,
            formula: PhantomData,
        }
    }

    #[inline(always)]
    fn is_inside(&self, p: &KernelParams) -> bool {
        self.rp + self.ip < p.bailout_sq
    }

    #[inline(always)]
    fn step(&mut self) {
        self.prev_mag = self.rp + self.ip;
        (self.zr, self.zi) = F::next(self);
        self.rp = self.zr * self.zr;
        self.ip = self.zi * self.zi;
    }

    #[inline(always)]
    fn escaped(&self, p: &KernelParams, steps: u32) -> FractalSample {
        let mag = self.rp + self.ip;
        if F::SMOOTHS_BY_LOG {
            FractalSample::exterior_smooth_with_log(steps, mag, p.log_bailout)
        } else {
            FractalSample::exterior_smooth_ratio(steps, self.prev_mag, mag, p.bailout_sq)
        }
    }

    #[inline(always)]
    fn point(&self) -> [f64; 4] {
        [self.zr, self.zi, self.pr, self.pi]
    }
}
