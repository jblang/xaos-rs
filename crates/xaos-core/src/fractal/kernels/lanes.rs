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

//! One loop for one point or several, shared by the formulas that implement [`Step`].
//!
//! The compiler makes a separate copy of [`run`] for each formula, number of points and kind of
//! output, so a formula is written once and nothing is chosen inside the loop.

use std::marker::PhantomData;

use crate::palette::{AuxSample, FractalSample};

use super::super::orbit_trace::{End, OrbitTrace};
use super::{auxiliary::pack_aux, KernelParams, PeriodTracker};

/// What is particular to a formula. The defaults suit `z = f(z, p)` with a bailout on `|z|`.
pub(super) trait Step: Copy {
    /// Keeps four orbits as one array per variable, and not as an array of orbits. Which one is
    /// faster depends on how the compiler pairs the numbers, so it has to be measured.
    const BY_VARIABLE: bool = false;
    /// Whether the formula uses the squares in the orbit or [`mag`](Self::mag).
    const HAS_SIZE: bool = true;
    /// Whether [`next`](Self::next) can return `None`.
    const CAN_FAIL: bool = false;

    /// The first `z` and parameter `[zr, zi, pr, pi]`, from those that XaoS passes to a formula.
    #[inline(always)]
    fn start(point: [f64; 4]) -> [f64; 4] {
        point
    }

    /// The first value of [`Orbit::memory`].
    #[inline(always)]
    fn memory(_start: [f64; 4]) -> [f64; 3] {
        [0.0; 3]
    }

    /// Points where this is false count as inside without a single step.
    #[inline(always)]
    fn is_defined(_o: &Orbit<Self>) -> bool {
        true
    }

    /// The size that is compared with the bailout and used for smoothing.
    #[inline(always)]
    fn mag(o: &Orbit<Self>) -> f64 {
        o.rp + o.ip
    }

    /// Whether the orbit takes another step.
    #[inline(always)]
    fn is_inside(o: &Orbit<Self>, p: &KernelParams) -> bool {
        Self::mag(o) < p.bailout_sq
    }

    /// Whether cycle detection looks at the `z` after a step.
    #[inline(always)]
    fn can_repeat(_o: &Orbit<Self>, _p: &KernelParams) -> bool {
        true
    }

    /// Returns the next `z` and updates the memory, or returns `None` at a pole and changes
    /// nothing.
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)>;

    /// Whether an orbit that takes no further step came to rest, and didn't escape.
    #[inline(always)]
    fn has_converged(_o: &Orbit<Self>, _p: &KernelParams) -> bool {
        false
    }

    /// The sample of an orbit that left after `steps` steps.
    #[inline(always)]
    fn escaped(o: &Orbit<Self>, p: &KernelParams, steps: u32) -> FractalSample {
        FractalSample::exterior_smooth_ratio(steps, o.prev_mag, Self::mag(o), p.bailout_sq)
    }

    /// The sample of an orbit that reached a pole after `steps` steps.
    #[inline(always)]
    fn failed(_p: &KernelParams, _steps: u32) -> FractalSample {
        FractalSample::interior()
    }

    /// The last `z` as colorings see it.
    #[inline(always)]
    fn last_z(o: &Orbit<Self>, _p: &KernelParams) -> (f64, f64) {
        (o.zr, o.zi)
    }
}

/// Whether `1 / value` is out of reach.
#[inline(always)]
pub(super) fn is_pole(value: f64) -> bool {
    value <= 1e-30 || !value.is_finite()
}

/// The orbit of one point. The compiler drops what a formula doesn't use.
#[derive(Clone, Copy)]
pub(super) struct Orbit<F> {
    pub zr: f64,
    pub zi: f64,
    /// `zr` squared.
    pub rp: f64,
    /// `zi` squared.
    pub ip: f64,
    /// [`Step::mag`] before the last step.
    pub prev_mag: f64,
    pub pr: f64,
    pub pi: f64,
    /// What the formula keeps besides `z` and the parameter, if anything.
    pub memory: [f64; 3],
    formula: PhantomData<F>,
}

impl<F: Step> Orbit<F> {
    #[inline(always)]
    fn start(p: &KernelParams, x: f64, y: f64) -> Self {
        let (zr, zi, pr, pi) = p.init_zp(x, y);
        let start = F::start([zr, zi, pr, pi]);
        let [zr, zi, pr, pi] = start;
        let mut orbit = Self {
            zr,
            zi,
            rp: zr * zr,
            ip: zi * zi,
            prev_mag: 0.0,
            pr,
            pi,
            memory: F::memory(start),
            formula: PhantomData,
        };
        if F::HAS_SIZE {
            orbit.prev_mag = F::mag(&orbit);
        }
        orbit
    }

    /// Takes a step, or returns false at a pole.
    #[inline(always)]
    fn step(&mut self) -> bool {
        let mag = if F::HAS_SIZE { F::mag(self) } else { 0.0 };
        let Some((zr, zi)) = F::next(self) else {
            return false;
        };
        self.prev_mag = mag;
        (self.zr, self.zi) = (zr, zi);
        if F::HAS_SIZE {
            self.rp = zr * zr;
            self.ip = zi * zi;
        }
        true
    }
}

const WORDS: usize = 10;

/// `N` orbits, with one array for each number of their state. An array of orbits is slower for
/// some formulas, because the compiler then pairs `z.re` with `z.im` and not point with point.
#[derive(Clone, Copy)]
struct Group<const N: usize>([[f64; N]; WORDS]);

impl<const N: usize> Group<N> {
    #[inline(always)]
    fn get<F: Step>(&self, lane: usize) -> Orbit<F> {
        let mut words = [0.0; WORDS];
        for (word, lanes) in words.iter_mut().zip(&self.0) {
            *word = lanes[lane];
        }
        let [zr, zi, rp, ip, prev_mag, pr, pi, a, b, c] = words;
        Orbit {
            zr,
            zi,
            rp,
            ip,
            prev_mag,
            pr,
            pi,
            memory: [a, b, c],
            formula: PhantomData,
        }
    }

    #[inline(always)]
    fn set<F: Step>(&mut self, lane: usize, o: Orbit<F>) {
        let [a, b, c] = o.memory;
        let words = [o.zr, o.zi, o.rp, o.ip, o.prev_mag, o.pr, o.pi, a, b, c];
        for (lanes, word) in self.0.iter_mut().zip(words) {
            lanes[lane] = word;
        }
    }
}

/// Evaluates `N` points.
#[inline]
pub(super) fn samples<F: Step, const N: usize>(
    p: &KernelParams,
    x: [f64; N],
    y: [f64; N],
    use_peri: bool,
) -> [FractalSample; N] {
    run::<F, N, _>(p, x, y, use_peri, |sample, _| sample)
}

/// Evaluates `N` points and also returns where their orbits ended.
#[inline]
pub(super) fn samples_with_aux<F: Step, const N: usize>(
    p: &KernelParams,
    x: [f64; N],
    y: [f64; N],
    use_peri: bool,
) -> [(FractalSample, AuxSample); N] {
    run::<F, N, _>(p, x, y, use_peri, |sample, orbit| {
        let (zr, zi) = F::last_z(orbit, p);
        (sample, pack_aux(zr, zi, orbit.pr, orbit.pi))
    })
}

/// Records the orbit of one point. It ends where the renderer ends it, except that this doesn't
/// look for cycles.
pub(super) fn trace<F: Step>(p: &KernelParams, x: f64, y: f64, max_steps: usize) -> OrbitTrace {
    let mut orbit = Orbit::<F>::start(p, x, y);
    let max_steps = if F::is_defined(&orbit) { max_steps } else { 0 };
    let mut steps = 0;
    OrbitTrace::record(
        (orbit.pr, orbit.pi),
        (orbit.zr, orbit.zi),
        max_steps,
        || {
            if !F::is_inside(&orbit, p) {
                return Err(if F::has_converged(&orbit, p) {
                    End::Converged
                } else {
                    End::Escaped
                });
            }
            if !orbit.step() {
                return Err(if F::failed(p, steps).is_interior() {
                    End::Inside
                } else {
                    End::Escaped
                });
            }
            steps += 1;
            Ok((orbit.zr, orbit.zi))
        },
    )
}

/// Steps all points together until the first one leaves, then finishes each alone.
#[inline(always)]
fn run<F: Step, const N: usize, R: Copy + Default>(
    p: &KernelParams,
    x: [f64; N],
    y: [f64; N],
    use_peri: bool,
    result: impl Fn(FractalSample, &Orbit<F>) -> R + Copy,
) -> [R; N] {
    // Loops with an index, because `map`, `from_fn` and `into_iter` pass each orbit through memory,
    // which is slower.
    let mut out = [R::default(); N];
    // Cycle detection has to look at each orbit alone.
    if N > 1 && !use_peri {
        let mut orbits: [Orbit<F>; N] =
            std::array::from_fn(|lane| Orbit::start(p, x[lane], y[lane]));
        if orbits.iter().all(F::is_defined) {
            let mut rem = p.max_iterations;
            if F::BY_VARIABLE {
                let mut group = Group([[0.0; N]; WORDS]);
                for (lane, orbit) in orbits.iter().enumerate() {
                    group.set(lane, *orbit);
                }
                while rem > 0
                    && (0..N).fold(true, |all, lane| all & F::is_inside(&group.get(lane), p))
                {
                    let mut next = group;
                    let mut ok = true;
                    for lane in 0..N {
                        let mut orbit: Orbit<F> = group.get(lane);
                        ok &= orbit.step();
                        next.set(lane, orbit);
                    }
                    if F::CAN_FAIL && !ok {
                        break;
                    }
                    group = next;
                    rem -= 1;
                }
                for (lane, out) in out.iter_mut().enumerate() {
                    *out = finish(p, group.get(lane), rem, false, result);
                }
                return out;
            }
            while rem > 0 && orbits.iter().all(|orbit| F::is_inside(orbit, p)) {
                if F::CAN_FAIL {
                    let mut next = orbits;
                    let mut ok = true;
                    for orbit in &mut next {
                        ok &= orbit.step();
                    }
                    if !ok {
                        break;
                    }
                    orbits = next;
                } else {
                    for orbit in &mut orbits {
                        orbit.step();
                    }
                }
                rem -= 1;
            }
            for lane in 0..N {
                out[lane] = finish(p, orbits[lane], rem, false, result);
            }
            return out;
        }
    }
    for lane in 0..N {
        let orbit = Orbit::start(p, x[lane], y[lane]);
        out[lane] = if F::is_defined(&orbit) {
            finish(p, orbit, p.max_iterations, use_peri, result)
        } else {
            result(FractalSample::interior(), &orbit)
        };
    }
    out
}

#[inline(always)]
fn finish<F: Step, R>(
    p: &KernelParams,
    mut orbit: Orbit<F>,
    mut rem: u32,
    use_peri: bool,
    result: impl Fn(FractalSample, &Orbit<F>) -> R,
) -> R {
    if use_peri {
        let mut tracker = PeriodTracker::new(orbit.zr, orbit.zi, p.periodicity_tolerance);
        while F::is_inside(&orbit, p) && rem > 0 {
            if !orbit.step() {
                return result(F::failed(p, p.max_iterations - rem), &orbit);
            }
            rem -= 1;
            if F::can_repeat(&orbit, p) && tracker.check_and_update(orbit.zr, orbit.zi) {
                return result(FractalSample::interior(), &orbit);
            }
        }
    } else {
        while F::is_inside(&orbit, p) && rem > 0 {
            if !orbit.step() {
                return result(F::failed(p, p.max_iterations - rem), &orbit);
            }
            rem -= 1;
        }
    }
    let sample = if rem == 0 {
        FractalSample::interior()
    } else {
        F::escaped(&orbit, p, p.max_iterations - rem)
    };
    result(sample, &orbit)
}
