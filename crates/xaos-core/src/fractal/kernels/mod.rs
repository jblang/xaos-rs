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
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/docalc.h
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/calculate.h
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Zero-dyn-dispatch formula kernels implementing all 31 built-in XaoS formulas
//! plus bonus `BurningShip`, each with scalar and 4-wide lockstep SIMD loops.

mod barnsley;
mod classic;
mod geometric;
mod multibrot;
mod newton;
mod shared_loop;
mod user;

use crate::palette::{AuxSample, FractalSample};

pub(super) use user::distance_in_pixels;
pub use user::UserKernel;

use super::orbit_trace::OrbitTrace;
use super::{Formula, FormulaId, FractalMode, FractalSpec, MandelbrotEvaluator};

/// Evaluates `$run` with `$F` as the type of the formula `$id` in the shared loop (`shared_loop.rs`).
/// The formulas with loops of their own (`multibrot.rs`) run `$own` instead. This is the only list of
/// both.
macro_rules! shared_formula {
    ($id:expr, $F:ident => $run:expr, own => $own:expr) => {
        shared_formula!(@list $id, $F => $run, $own;
            barnsley: Barnsley Barnsley2 Barnsley3 Symbarn;
            classic: Beryl Catseye Magnet Magnet2 Manowar Mbar Mlambda Octo Phoenix Spider Trice;
            geometric: Carpet Carpet4 Circle7 Clock Goldsier Hornflake Koch Sier;
            newton: Newton Newton4;
        )
    };
    (@list $id:expr, $F:ident => $run:expr, $own:expr; $($family:ident: $($name:ident)+;)+) => {
        match $id {
            $($(FormulaId::$name => {
                type $F = $family::$name;
                $run
            })+)+
            FormulaId::Mandel
            | FormulaId::Mandel3
            | FormulaId::Mandel4
            | FormulaId::Mandel5
            | FormulaId::Mandel6
            | FormulaId::Mandel9
            | FormulaId::BurningShip => $own,
        }
    };
}

#[inline(always)]
pub(super) fn pack_aux(zr: f64, zi: f64, pr: f64, pi: f64) -> AuxSample {
    AuxSample {
        z_re: zr as f32,
        z_im: zi as f32,
        c_re: pr as f32,
        c_im: pi as f32,
        dist_est: -1.0,
    }
}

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

    #[inline(always)]
    fn uses_periodicity(&self, check_periodicity: bool) -> bool {
        check_periodicity && self.periodicity_tolerance > 0.0 && self.formula.meta().has_periodicity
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
                x.map(|x| x + self.z0_offset_re),
                y.map(|y| y + self.z0_offset_im),
                x,
                y,
            )
        }
    }
}

impl From<&MandelbrotEvaluator> for KernelParams {
    fn from(ev: &MandelbrotEvaluator) -> Self {
        Self {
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
        }
    }
}

/// Records the orbit of one point, for the orbit overlay.
pub(super) fn trace(p: &KernelParams, x: f64, y: f64, max_steps: usize) -> OrbitTrace {
    shared_formula!(p.formula,
        F => shared_loop::trace::<F>(p, x, y, max_steps),
        own => multibrot::trace(p, x, y, max_steps))
}

/// Adaptive XaoS-style periodicity detector used by formulas with `has_periodicity`, for `L`
/// orbits that step together.
// Fabrice Premel added periodicity checking to XaoS.
#[derive(Clone, Copy)]
pub(super) struct PeriodTracker<const L: usize = 1> {
    ref_re: [f64; L],
    ref_im: [f64; L],
    tol: f64,
    step_count: u32,
    save_mask: u32,
    widen_countdown: u32,
}

impl<const L: usize> PeriodTracker<L> {
    #[inline(always)]
    pub fn new(z_re: [f64; L], z_im: [f64; L], tol: f64) -> Self {
        Self {
            ref_re: z_re,
            ref_im: z_im,
            tol,
            step_count: 0,
            save_mask: 7,
            widen_countdown: 10,
        }
    }

    /// The tracker of one orbit, which goes on alone.
    #[inline(always)]
    fn lane(&self, lane: usize) -> PeriodTracker {
        PeriodTracker {
            ref_re: [self.ref_re[lane]],
            ref_im: [self.ref_im[lane]],
            tol: self.tol,
            step_count: self.step_count,
            save_mask: self.save_mask,
            widen_countdown: self.widen_countdown,
        }
    }

    /// Returns `true` where `(z_re, z_im)` matches the saved reference point within `tol`.
    /// Defers periodicity detection until after XaoS's 8-iteration prologue (`docalc.h:318-334`).
    #[inline(always)]
    pub fn check_and_update(&mut self, z_re: [f64; L], z_im: [f64; L]) -> [bool; L] {
        let mut repeats = [false; L];
        self.step_count += 1;
        if self.step_count < 8 {
            if self.step_count == 7 {
                self.ref_re = z_re;
                self.ref_im = z_im;
            }
            return repeats;
        }
        for lane in 0..L {
            repeats[lane] = (self.ref_re[lane] - z_re[lane]).abs() < self.tol
                && (self.ref_im[lane] - z_im[lane]).abs() < self.tol;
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
        repeats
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
                let use_peri = p.uses_periodicity(check_periodicity);
                shared_formula!(p.formula,
                    F => shared_loop::samples::<F, 1>(p, [x], [y], use_peri)[0],
                    own => multibrot::sample(p, x, y, use_peri))
            }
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
                let use_peri = p.uses_periodicity(check_periodicity);
                shared_formula!(p.formula,
                    F => shared_loop::samples::<F, 4>(p, x, y, use_peri),
                    own => multibrot::samples_4(p, x, y, use_peri))
            }
        }
    }

    pub fn evaluate_sample_with_aux(
        &self,
        x: f64,
        y: f64,
        check_periodicity: bool,
    ) -> (FractalSample, AuxSample) {
        let p = match self {
            Self::MandelFast(ev) => &KernelParams::from(ev),
            Self::Kernel(p) => p,
            Self::User(k) => return k.evaluate_with_aux([x], [y], check_periodicity)[0],
        };
        let use_peri = p.uses_periodicity(check_periodicity);
        shared_formula!(p.formula,
            F => shared_loop::samples_with_aux::<F, 1>(p, [x], [y], use_peri)[0],
            own => multibrot::sample_with_aux(p, x, y, use_peri))
    }

    pub fn evaluate_4_samples_with_aux(
        &self,
        x: [f64; 4],
        y: [f64; 4],
        check_periodicity: bool,
    ) -> [(FractalSample, AuxSample); 4] {
        let p = match self {
            Self::MandelFast(ev) => &KernelParams::from(ev),
            Self::Kernel(p) => p,
            Self::User(k) => return k.evaluate_with_aux(x, y, check_periodicity),
        };
        let use_peri = p.uses_periodicity(check_periodicity);
        shared_formula!(p.formula,
            F => shared_loop::samples_with_aux::<F, 4>(p, x, y, use_peri),
            own => multibrot::samples_4_with_aux(p, x, y, use_peri))
    }

    /// With the distance to the set in pixels, for the powers of `z` and user formulas. For the
    /// others `dist_est` is -1.
    pub fn evaluate_sample_with_de(
        &self,
        x: f64,
        y: f64,
        check_periodicity: bool,
        pixel_step: f64,
    ) -> (FractalSample, AuxSample) {
        let p = match self {
            Self::MandelFast(ev) => &KernelParams::from(ev),
            Self::Kernel(p) => p,
            Self::User(k) => return k.evaluate_with_distance(x, y, check_periodicity, pixel_step),
        };
        let use_peri = p.uses_periodicity(check_periodicity);
        shared_formula!(p.formula,
        F => shared_loop::samples_with_aux::<F, 1>(p, [x], [y], use_peri)[0],
        own => if p.formula == FormulaId::BurningShip {
            multibrot::sample_with_aux(p, x, y, use_peri)
        } else {
            multibrot::sample_with_de(p, x, y, use_peri, pixel_step)
        })
    }
}
