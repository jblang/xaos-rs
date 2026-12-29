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

// NaN-safe bailout checks throughout this module intentionally use `!(a < b)`
// so NaN lanes are treated as escaped rather than stalling until max_iter.
#![allow(clippy::neg_cmp_op_on_partial_ord)]

//! Fast standard `f64` Mandelbrot evaluator with XaoS-style loop unrolling, periodicity
//! checking, cardioid/period-2 bulb rejection, and 4-wide lockstep SIMD batching.

use crate::palette::FractalSample;

use super::MandelbrotConfig;

#[inline(always)]
fn mandel_step(
    z_re: &mut f64,
    z_im: &mut f64,
    re_sq: &mut f64,
    im_sq: &mut f64,
    c_re: f64,
    c_im: f64,
) {
    *z_im = (*z_im * *z_re) * 2.0 + c_im;
    *z_re = *re_sq - *im_sq + c_re;
    *im_sq = *z_im * *z_im;
    *re_sq = *z_re * *z_re;
}

#[allow(clippy::too_many_arguments)]
#[inline(always)]
fn run_exact_escape(
    z_re: &mut f64,
    z_im: &mut f64,
    re_sq: &mut f64,
    im_sq: &mut f64,
    c_re: f64,
    c_im: f64,
    bailout: f64,
    mut rem: u32,
) -> u32 {
    while *re_sq + *im_sq < bailout && rem > 0 {
        mandel_step(z_re, z_im, re_sq, im_sq, c_re, c_im);
        rem -= 1;
    }
    rem
}

/// Fast Mandelbrot set evaluator modeled on XaoS's unrolled calculation and periodicity
/// detection loops (`src/engine/docalc.h` and `src/engine/formulas.cpp`), plus a 4-wide
/// lockstep batch path that lets LLVM emit NEON/AVX2 SIMD instructions.
#[derive(Clone, Copy)]
pub struct MandelbrotEvaluator {
    pub max_iterations: u32,
    pub bailout_sq: f64,
    pub log_bailout: f64,
    pub periodicity_tolerance: f64,
}

impl MandelbrotEvaluator {
    #[inline]
    pub fn new(config: MandelbrotConfig, periodicity_tolerance: f64) -> Self {
        let bailout_sq = config.bailout_radius_sq.max(0.0);
        Self {
            max_iterations: config.max_iterations.max(1),
            bailout_sq,
            log_bailout: FractalSample::log_bailout(bailout_sq),
            periodicity_tolerance,
        }
    }

    /// Evaluates a single complex point `c = c_re + i * c_im` and returns its escape sample.
    #[inline]
    pub fn evaluate_sample(&self, c_re: f64, c_im: f64, check_periodicity: bool) -> FractalSample {
        self.evaluate([c_re], [c_im], check_periodicity)[0]
    }

    /// Evaluates 4 complex points in lockstep, returning continuous [`FractalSample`] values.
    /// Each sample equals the one from [`Self::evaluate_sample`].
    #[inline]
    pub fn evaluate_4_samples(
        &self,
        c_re: [f64; 4],
        c_im: [f64; 4],
        check_periodicity: bool,
    ) -> [FractalSample; 4] {
        self.evaluate(c_re, c_im, check_periodicity)
    }

    pub fn evaluate_8_samples(
        &self,
        c_re: [f64; 8],
        c_im: [f64; 8],
        check_periodicity: bool,
    ) -> [FractalSample; 8] {
        self.evaluate(c_re, c_im, check_periodicity)
    }

    #[inline(always)]
    fn evaluate<const L: usize>(
        &self,
        c_re: [f64; L],
        c_im: [f64; L],
        check_periodicity: bool,
    ) -> [FractalSample; L] {
        // An orbit can leave a circle of radius below 2 and come back, so the blocks of
        // steps in `run` would miss escapes. Test every step instead. This path has no
        // cycle detection, so points inside the set run to the limit.
        if self.bailout_sq < 4.0 {
            let max = self.max_iterations;
            return std::array::from_fn(|lane| {
                self.finish(c_re[lane], c_im[lane], c_re[lane], c_im[lane], max, max)
                    .0
            });
        }
        let mut active = [true; L];
        for lane in 0..L {
            active[lane] = !is_in_main_cardioid_or_period2_bulb(c_re[lane], c_im[lane]);
        }
        if active == [false; L] {
            return [FractalSample::interior(); L];
        }
        if check_periodicity {
            self.start::<L, true>(c_re, c_im, active)
        } else {
            self.start::<L, false>(c_re, c_im, active)
        }
    }

    /// Runs the first steps, which make the number left a multiple of 8.
    #[inline]
    fn start<const L: usize, const CHECK: bool>(
        &self,
        c_re: [f64; L],
        c_im: [f64; L],
        mut active: [bool; L],
    ) -> [FractalSample; L] {
        let max = self.max_iterations;
        let mut out = [FractalSample::interior(); L];
        let first = if max <= 16 { max } else { 8 + (max & 7) };
        let mut orbits = Orbits::new(c_re, c_im);
        if L > 1 {
            for _ in 0..first {
                orbits.step();
            }
        }
        for lane in 0..L {
            if active[lane] && (L == 1 || !orbits.inside(lane, self.bailout_sq)) {
                let (sample, end) =
                    self.finish(c_re[lane], c_im[lane], c_re[lane], c_im[lane], max, first);
                out[lane] = sample;
                if L == 1 {
                    orbits.set(lane, end);
                }
                active[lane] = L == 1 && orbits.inside(lane, self.bailout_sq);
            }
        }
        let schedule = Schedule {
            remaining: max - first,
            save_mask: 7,
            widen_countdown: 10,
        };
        self.run::<L, CHECK>(
            orbits,
            (orbits.z_re, orbits.z_im),
            schedule,
            active,
            &mut out,
        );
        out
    }

    /// Continues in blocks of 8 steps. A point that escapes repeats its last block one step
    /// at a time to find where.
    #[inline]
    fn run<const L: usize, const CHECK: bool>(
        &self,
        mut orbits: Orbits<L>,
        mut reference: ([f64; L], [f64; L]),
        mut schedule: Schedule,
        mut active: [bool; L],
        out: &mut [FractalSample; L],
    ) {
        debug_assert_eq!(schedule.remaining % 8, 0);
        let tol = self.periodicity_tolerance;
        let mut count = active.iter().filter(|&&a| a).count();
        while schedule.remaining > 0 && count > 0 {
            if L > 1 && count == 1 {
                let lane = active.iter().position(|&a| a).unwrap_or(0);
                let mut sample = [out[lane]];
                self.run::<1, CHECK>(
                    orbits.lane(lane),
                    ([reference.0[lane]], [reference.1[lane]]),
                    schedule,
                    [true],
                    &mut sample,
                );
                out[lane] = sample[0];
                return;
            }
            let before = (orbits.z_re, orbits.z_im);
            let mut repeats = [false; L];
            for _ in 0..8 {
                orbits.step();
                if CHECK {
                    for lane in 0..L {
                        repeats[lane] |= (reference.0[lane] - orbits.z_re[lane]).abs() < tol
                            && (reference.1[lane] - orbits.z_im[lane]).abs() < tol;
                    }
                }
            }
            schedule.remaining -= 8;
            let mut done = false;
            for lane in 0..L {
                done |= active[lane] && (repeats[lane] || !orbits.inside(lane, self.bailout_sq));
            }
            if done {
                for lane in 0..L {
                    if !active[lane] {
                        continue;
                    }
                    // Escaping comes first, so that no escaping point counts as repeating.
                    if !orbits.inside(lane, self.bailout_sq) {
                        out[lane] = self
                            .finish(
                                orbits.c_re[lane],
                                orbits.c_im[lane],
                                before.0[lane],
                                before.1[lane],
                                schedule.remaining + 8,
                                8,
                            )
                            .0;
                    } else if !repeats[lane] {
                        continue;
                    }
                    active[lane] = false;
                    count -= 1;
                }
            }
            if CHECK && schedule.saves_reference() {
                reference = (orbits.z_re, orbits.z_im);
            }
        }
    }

    /// Runs up to `steps` single steps with `remaining` left before the limit. Returns the
    /// sample if the orbit ends there, and the last `z`.
    #[inline]
    fn finish(
        &self,
        c_re: f64,
        c_im: f64,
        mut z_re: f64,
        mut z_im: f64,
        remaining: u32,
        steps: u32,
    ) -> (FractalSample, (f64, f64)) {
        let (mut re_sq, mut im_sq) = (z_re * z_re, z_im * z_im);
        let left = run_exact_escape(
            &mut z_re,
            &mut z_im,
            &mut re_sq,
            &mut im_sq,
            c_re,
            c_im,
            self.bailout_sq,
            steps,
        );
        let left = left + (remaining - steps);
        // Escaping in the very last step does not count.
        let sample = if left == 0 || re_sq + im_sq < self.bailout_sq {
            FractalSample::interior()
        } else {
            FractalSample::exterior_smooth_with_log(
                self.max_iterations - left,
                re_sq + im_sq,
                self.log_bailout,
            )
        };
        (sample, (z_re, z_im))
    }
}

/// Orbits that advance together.
#[derive(Clone, Copy)]
struct Orbits<const L: usize> {
    c_re: [f64; L],
    c_im: [f64; L],
    z_re: [f64; L],
    z_im: [f64; L],
    re_sq: [f64; L],
    im_sq: [f64; L],
}

impl<const L: usize> Orbits<L> {
    #[inline(always)]
    fn new(c_re: [f64; L], c_im: [f64; L]) -> Self {
        Self {
            c_re,
            c_im,
            z_re: c_re,
            z_im: c_im,
            re_sq: c_re.map(|v| v * v),
            im_sq: c_im.map(|v| v * v),
        }
    }

    #[inline(always)]
    fn step(&mut self) {
        for lane in 0..L {
            mandel_step(
                &mut self.z_re[lane],
                &mut self.z_im[lane],
                &mut self.re_sq[lane],
                &mut self.im_sq[lane],
                self.c_re[lane],
                self.c_im[lane],
            );
        }
    }

    /// False for NaN, which counts as escaped.
    #[inline(always)]
    fn inside(&self, lane: usize, bailout_sq: f64) -> bool {
        self.re_sq[lane] + self.im_sq[lane] < bailout_sq
    }

    #[inline(always)]
    fn set(&mut self, lane: usize, (z_re, z_im): (f64, f64)) {
        self.z_re[lane] = z_re;
        self.z_im[lane] = z_im;
        self.re_sq[lane] = z_re * z_re;
        self.im_sq[lane] = z_im * z_im;
    }

    #[inline(always)]
    fn lane(&self, lane: usize) -> Orbits<1> {
        Orbits {
            c_re: [self.c_re[lane]],
            c_im: [self.c_im[lane]],
            z_re: [self.z_re[lane]],
            z_im: [self.z_im[lane]],
            re_sq: [self.re_sq[lane]],
            im_sq: [self.im_sq[lane]],
        }
    }
}

/// When to save a new reference value for periodicity checking (XaoS's `mand_peri`).
#[derive(Clone, Copy)]
struct Schedule {
    /// Steps left before the limit, always a multiple of 8. Otherwise the mask would never
    /// match, and an orbit that hasn't settled at first would run to the limit.
    remaining: u32,
    save_mask: u32,
    widen_countdown: u32,
}

impl Schedule {
    #[inline(always)]
    fn saves_reference(&mut self) -> bool {
        if self.remaining & self.save_mask != 0 {
            return false;
        }
        self.widen_countdown -= 1;
        if self.widen_countdown == 0 {
            self.save_mask = ((self.save_mask + 1) << 1) - 1;
            self.widen_countdown = 10;
        }
        true
    }
}

/// Analytical rejection for the Mandelbrot main cardioid and period-2 bulb.
#[inline(always)]
pub fn is_in_main_cardioid_or_period2_bulb(c_re: f64, c_im: f64) -> bool {
    let im_sq = c_im * c_im;
    let xm = c_re - 0.25;
    let q = xm * xm + im_sq;
    if q * (q + xm) <= 0.25 * im_sq {
        return true;
    }
    let xp1 = c_re + 1.0;
    xp1 * xp1 + im_sq <= 0.0625
}
