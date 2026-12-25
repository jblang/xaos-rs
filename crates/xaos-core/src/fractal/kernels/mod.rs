// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/formulas.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/docalc.h
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/calculate.h
// The original says:
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// Thanks to everyone who worked on XaoS. See CREDITS.md.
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

//! Zero-dyn-dispatch formula kernels implementing all 31 built-in XaoS formulas
//! plus bonus `BurningShip`, each with scalar and 4-wide lockstep SIMD loops.

mod auxiliary; // `aux` is a reserved file name on Windows.
mod barnsley;
mod classic;
mod geometric;
mod lanes;
#[cfg(test)]
mod lanes_tests;
mod multibrot;
mod newton;
mod user;

use crate::palette::{AuxSample, FractalSample};

pub(super) use user::distance_in_pixels;
pub use user::UserKernel;

use super::{Formula, FormulaId, FractalMode, FractalSpec, MandelbrotEvaluator};

/// Immutable parameters shared across scalar and 4-wide formula kernel loops.
#[derive(Clone, Copy, Debug)]
pub struct KernelParams {
    pub formula: FormulaId,
    pub is_julia: bool,
    pub seed_re: f64,
    pub seed_im: f64,
    pub z0_offset_re: f64,
    pub z0_offset_im: f64,
    pub start_zero: bool,
    pub max_iterations: u32,
    pub bailout_sq: f64,
    pub log_bailout: f64,
    pub periodicity_tolerance: f64,
}

impl KernelParams {
    /// Parameters for the built-in `formula`, with everything else taken from `spec`.
    #[inline]
    pub fn new(formula: FormulaId, spec: &FractalSpec, periodicity_tolerance: f64) -> Self {
        let meta = formula.meta();
        let (is_julia, seed_re, seed_im) = match &spec.mode {
            FractalMode::Parameter => (false, 0.0, 0.0),
            FractalMode::Julia { seed_re, seed_im } => (true, seed_re.to_f64(), seed_im.to_f64()),
        };
        let bailout_sq = spec.bailout_sq.max(0.0);
        Self {
            formula,
            is_julia,
            seed_re,
            seed_im,
            z0_offset_re: spec.z0_offset.0,
            z0_offset_im: spec.z0_offset.1,
            start_zero: meta.start_zero,
            max_iterations: spec.max_iterations.max(1),
            bailout_sq,
            log_bailout: FractalSample::log_bailout(bailout_sq),
            periodicity_tolerance,
        }
    }

    /// Initializes `(zre, zim, pre, pim)` matching `XaoS/src/engine/calculate.h`.
    #[inline(always)]
    pub fn init_zp(&self, x: f64, y: f64) -> (f64, f64, f64, f64) {
        if self.is_julia {
            (x, y, self.seed_re, self.seed_im)
        } else if self.start_zero {
            (self.z0_offset_re, self.z0_offset_im, x, y)
        } else {
            (x + self.z0_offset_re, y + self.z0_offset_im, x, y)
        }
    }

    /// Vectorized initialization of `(zre, zim, pre, pim)` for 4 lockstep lanes.
    #[inline(always)]
    pub fn init_zp_4(
        &self,
        x: [f64; 4],
        y: [f64; 4],
    ) -> ([f64; 4], [f64; 4], [f64; 4], [f64; 4]) {
        if self.is_julia {
            (x, y, [self.seed_re; 4], [self.seed_im; 4])
        } else if self.start_zero {
            (
                [self.z0_offset_re; 4],
                [self.z0_offset_im; 4],
                x,
                y,
            )
        } else {
            (
                [
                    x[0] + self.z0_offset_re,
                    x[1] + self.z0_offset_re,
                    x[2] + self.z0_offset_re,
                    x[3] + self.z0_offset_re,
                ],
                [
                    y[0] + self.z0_offset_im,
                    y[1] + self.z0_offset_im,
                    y[2] + self.z0_offset_im,
                    y[3] + self.z0_offset_im,
                ],
                x,
                y,
            )
        }
    }
}

/// Adaptive XaoS-style periodicity detector used by formulas with `has_periodicity`.
#[derive(Clone, Copy)]
pub(super) struct PeriodTracker {
    ref_re: f64,
    ref_im: f64,
    tol: f64,
    step_count: u32,
    save_mask: u32,
    widen_countdown: u32,
}

impl PeriodTracker {
    #[inline(always)]
    pub fn new(z_re: f64, z_im: f64, tol: f64) -> Self {
        Self {
            ref_re: z_re,
            ref_im: z_im,
            tol,
            step_count: 0,
            save_mask: 7,
            widen_countdown: 10,
        }
    }

    #[inline(always)]
    pub(super) fn from_state(
        ref_re: f64,
        ref_im: f64,
        tol: f64,
        step_count: u32,
        save_mask: u32,
        widen_countdown: u32,
    ) -> Self {
        Self {
            ref_re,
            ref_im,
            tol,
            step_count,
            save_mask,
            widen_countdown,
        }
    }

    /// Returns `true` when `(z_re, z_im)` matches the saved reference point within `tol`.
    /// Defers periodicity detection until after XaoS's 8-iteration prologue (`docalc.h:318-334`).
    #[inline(always)]
    pub fn check_and_update(&mut self, z_re: f64, z_im: f64) -> bool {
        self.step_count += 1;
        if self.step_count < 8 {
            if self.step_count == 7 {
                self.ref_re = z_re;
                self.ref_im = z_im;
            }
            return false;
        }
        if (self.ref_re - z_re).abs() < self.tol && (self.ref_im - z_im).abs() < self.tol {
            return true;
        }
        if (self.step_count & self.save_mask) == 0 {
            self.ref_re = z_re;
            self.ref_im = z_im;
            self.widen_countdown -= 1;
            if self.widen_countdown == 0 {
                self.save_mask = ((self.save_mask + 1) << 1) - 1;
                self.widen_countdown = 10;
            }
        }
        false
    }
}

/// Enum-dispatched evaluator keeping the standard Mandelbrot hot path completely
/// untouched while supporting every other formula without trait objects.
#[derive(Clone, Copy)]
pub enum FormulaEvaluator<'a> {
    MandelFast(MandelbrotEvaluator),
    Kernel(KernelParams),
    User(UserKernel<'a>),
}

impl<'a> FormulaEvaluator<'a> {
    #[inline]
    pub fn from_spec(spec: &'a FractalSpec, periodicity_tolerance: f64) -> Self {
        let id = match &spec.formula {
            Formula::BuiltIn(id) => *id,
            Formula::User(formula) => return Self::User(UserKernel::new(formula, spec)),
        };
        if id == FormulaId::Mandel
            && !spec.mode.is_julia()
            && spec.z0_offset == (0.0, 0.0)
        {
            Self::MandelFast(MandelbrotEvaluator::new(
                spec.to_mandelbrot_config(),
                periodicity_tolerance,
            ))
        } else {
            Self::Kernel(KernelParams::new(id, spec, periodicity_tolerance))
        }
    }

    #[inline(always)]
    pub fn is_convergent(&self) -> bool {
        match self {
            Self::MandelFast(_) | Self::User(_) => false,
            Self::Kernel(p) => p.formula.meta().is_convergent,
        }
    }

    #[inline]
    pub fn evaluate_sample(&self, x: f64, y: f64, check_periodicity: bool) -> FractalSample {
        match self {
            Self::MandelFast(ev) => ev.evaluate_sample(x, y, check_periodicity),
            Self::User(k) => k.evaluate([x], [y], check_periodicity)[0],
            Self::Kernel(p) => {
                let use_peri = check_periodicity
                    && p.periodicity_tolerance > 0.0
                    && p.formula.meta().has_periodicity;
                match p.formula {
                    // Multibrot + Burning Ship
                    FormulaId::Mandel
                    | FormulaId::Mandel3
                    | FormulaId::Mandel4
                    | FormulaId::Mandel5
                    | FormulaId::Mandel6
                    | FormulaId::Mandel9
                    | FormulaId::BurningShip => multibrot::eval_scalar(p, x, y, use_peri),
                    // Newton
                    FormulaId::Newton | FormulaId::Newton4 => newton::eval_scalar(p, x, y),
                    // Barnsley
                    FormulaId::Barnsley
                    | FormulaId::Barnsley2
                    | FormulaId::Barnsley3
                    | FormulaId::Symbarn => barnsley::eval_scalar(p, x, y),
                    // Classic / Rational
                    FormulaId::Octo
                    | FormulaId::Phoenix
                    | FormulaId::Magnet
                    | FormulaId::Magnet2
                    | FormulaId::Trice
                    | FormulaId::Catseye
                    | FormulaId::Mbar
                    | FormulaId::Mlambda
                    | FormulaId::Manowar
                    | FormulaId::Spider
                    | FormulaId::Beryl => classic::eval_scalar(p, x, y, use_peri),
                    // Geometric / IFS
                    FormulaId::Sier
                    | FormulaId::Goldsier
                    | FormulaId::Carpet
                    | FormulaId::Carpet4
                    | FormulaId::Koch
                    | FormulaId::Hornflake
                    | FormulaId::Circle7
                    | FormulaId::Clock => geometric::eval_scalar(p, x, y),
                }
            }
        }
    }

    #[inline]
    pub fn evaluate_sample_with_aux(
        &self,
        x: f64,
        y: f64,
        check_periodicity: bool,
    ) -> (FractalSample, AuxSample) {
        match self {
            Self::MandelFast(ev) => {
                let p = KernelParams {
                    formula: FormulaId::Mandel,
                    is_julia: false,
                    seed_re: 0.0,
                    seed_im: 0.0,
                    z0_offset_re: 0.0,
                    z0_offset_im: 0.0,
                    start_zero: false,
                    max_iterations: ev.max_iterations,
                    bailout_sq: ev.bailout_sq,
                    log_bailout: ev.log_bailout,
                    periodicity_tolerance: ev.periodicity_tolerance,
                };
                auxiliary::eval_scalar_with_aux(&p, x, y, check_periodicity)
            }
            Self::Kernel(p) => auxiliary::eval_scalar_with_aux(p, x, y, check_periodicity),
            Self::User(k) => k.evaluate_with_aux([x], [y], check_periodicity)[0],
        }
    }

    #[inline]
    pub fn evaluate_4_samples_with_aux(
        &self,
        x: [f64; 4],
        y: [f64; 4],
        check_periodicity: bool,
    ) -> [(FractalSample, AuxSample); 4] {
        match self {
            Self::MandelFast(ev) => {
                let p = KernelParams {
                    formula: FormulaId::Mandel,
                    is_julia: false,
                    seed_re: 0.0,
                    seed_im: 0.0,
                    z0_offset_re: 0.0,
                    z0_offset_im: 0.0,
                    start_zero: false,
                    max_iterations: ev.max_iterations,
                    bailout_sq: ev.bailout_sq,
                    log_bailout: ev.log_bailout,
                    periodicity_tolerance: ev.periodicity_tolerance,
                };
                auxiliary::eval_4_with_aux(&p, x, y, check_periodicity)
            }
            Self::Kernel(p) => auxiliary::eval_4_with_aux(p, x, y, check_periodicity),
            Self::User(k) => k.evaluate_with_aux(x, y, check_periodicity),
        }
    }

    #[inline]
    pub fn evaluate_sample_with_de(
        &self,
        x: f64,
        y: f64,
        check_periodicity: bool,
        pixel_step: f64,
    ) -> (FractalSample, AuxSample) {
        match self {
            Self::MandelFast(ev) => {
                let p = KernelParams {
                    formula: FormulaId::Mandel,
                    is_julia: false,
                    seed_re: 0.0,
                    seed_im: 0.0,
                    z0_offset_re: 0.0,
                    z0_offset_im: 0.0,
                    start_zero: false,
                    max_iterations: ev.max_iterations,
                    bailout_sq: ev.bailout_sq,
                    log_bailout: ev.log_bailout,
                    periodicity_tolerance: ev.periodicity_tolerance,
                };
                auxiliary::eval_scalar_with_de(&p, x, y, check_periodicity, pixel_step)
            }
            Self::Kernel(p) => auxiliary::eval_scalar_with_de(p, x, y, check_periodicity, pixel_step),
            Self::User(k) => k.evaluate_with_distance(x, y, check_periodicity, pixel_step),
        }
    }

    #[inline]
    pub fn evaluate_4_samples(
        &self,
        x: [f64; 4],
        y: [f64; 4],
        check_periodicity: bool,
    ) -> [FractalSample; 4] {
        match self {
            Self::MandelFast(ev) => ev.evaluate_4_samples(x, y, check_periodicity),
            Self::User(k) => k.evaluate(x, y, check_periodicity),
            Self::Kernel(p) => {
                let use_peri = check_periodicity
                    && p.periodicity_tolerance > 0.0
                    && p.formula.meta().has_periodicity;
                match p.formula {
                    // Multibrot + Burning Ship
                    FormulaId::Mandel
                    | FormulaId::Mandel3
                    | FormulaId::Mandel4
                    | FormulaId::Mandel5
                    | FormulaId::Mandel6
                    | FormulaId::Mandel9
                    | FormulaId::BurningShip => multibrot::eval_4(p, x, y, use_peri),
                    // Newton
                    FormulaId::Newton | FormulaId::Newton4 => newton::eval_4(p, x, y),
                    // Barnsley
                    FormulaId::Barnsley
                    | FormulaId::Barnsley2
                    | FormulaId::Barnsley3
                    | FormulaId::Symbarn => barnsley::eval_4(p, x, y),
                    // Classic / Rational
                    FormulaId::Octo
                    | FormulaId::Phoenix
                    | FormulaId::Magnet
                    | FormulaId::Magnet2
                    | FormulaId::Trice
                    | FormulaId::Catseye
                    | FormulaId::Mbar
                    | FormulaId::Mlambda
                    | FormulaId::Manowar
                    | FormulaId::Spider
                    | FormulaId::Beryl => classic::eval_4(p, x, y, use_peri),
                    // Geometric / IFS
                    FormulaId::Sier
                    | FormulaId::Goldsier
                    | FormulaId::Carpet
                    | FormulaId::Carpet4
                    | FormulaId::Koch
                    | FormulaId::Hornflake
                    | FormulaId::Circle7
                    | FormulaId::Clock => geometric::eval_4(p, x, y),
                }
            }
        }
    }
}
