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

//! Arbitrary-precision reference orbits and ground-truth evaluation helpers for
//! `Mandel`, `Mandel3..9`, `Mbar`, and `BurningShip` in both Parameter and Julia modes.

use std::sync::atomic::{AtomicBool, Ordering};

use crate::bigfixed::BigFixed;
use crate::palette::{TrueColor, TrueColorPalette};

use super::bla::{BlaTable, PerturbFormula, RealBlaTable};
use super::{FractalMode, FractalSpec};

/// Reusable zero-allocation scratch buffers for `BigFixed` complex arithmetic across
/// all perturbable formulas (`Mandel`, `Mandel3..9`, `Mbar`, `BurningShip`).
struct BigFixedComplexScratch {
    zr2: BigFixed,
    zi2: BigFixed,
    sum: BigFixed,
    sum2: BigFixed,
    tmp_re: BigFixed,
    tmp_im: BigFixed,
    abs_r: BigFixed,
    abs_i: BigFixed,
    p1: BigFixed,
    p2: BigFixed,
}

impl BigFixedComplexScratch {
    fn new(frac: usize) -> Self {
        Self {
            zr2: BigFixed::zero(frac),
            zi2: BigFixed::zero(frac),
            sum: BigFixed::zero(frac),
            sum2: BigFixed::zero(frac),
            tmp_re: BigFixed::zero(frac),
            tmp_im: BigFixed::zero(frac),
            abs_r: BigFixed::zero(frac),
            abs_i: BigFixed::zero(frac),
            p1: BigFixed::zero(frac),
            p2: BigFixed::zero(frac),
        }
    }

    /// 3-squaring complex square `(ar + i*ai)^2` into `(out_r, out_i)` (no aliasing with inputs).
    #[inline(always)]
    fn csqr_into(
        &mut self,
        ar: &BigFixed,
        ai: &BigFixed,
        out_r: &mut BigFixed,
        out_i: &mut BigFixed,
    ) {
        ar.square_into(&mut self.zr2);
        ai.square_into(&mut self.zi2);
        ar.add_into(ai, &mut self.sum);
        self.sum.square_into(&mut self.sum2);

        self.sum2.sub_into(&self.zr2, &mut self.p1);
        self.p1.sub_into(&self.zi2, out_i);
        self.zr2.sub_into(&self.zi2, out_r);
    }

    /// Complex multiply `(ar + i*ai) * (br + i*bi)` into `(out_r, out_i)` (no aliasing with inputs).
    #[inline(always)]
    fn cmul_into(
        &mut self,
        ar: &BigFixed,
        ai: &BigFixed,
        br: &BigFixed,
        bi: &BigFixed,
        out_r: &mut BigFixed,
        out_i: &mut BigFixed,
    ) {
        ar.mul_into(br, &mut self.p1);
        ai.mul_into(bi, &mut self.p2);
        self.p1.sub_into(&self.p2, out_r);

        ar.mul_into(bi, &mut self.p1);
        ai.mul_into(br, &mut self.p2);
        self.p1.add_into(&self.p2, out_i);
    }

    /// 3-squaring complex square identity with zero heap allocations:
    ///   `Re(z^2 + c) = zr^2 - zi^2 + cr`
    ///   `Im(z^2 + c) = (zr + zi)^2 - zr^2 - zi^2 + ci`
    #[inline(always)]
    fn step_mandel(&mut self, zr: &mut BigFixed, zi: &mut BigFixed, cr: &BigFixed, ci: &BigFixed) {
        zr.square_into(&mut self.zr2);
        zi.square_into(&mut self.zi2);
        zr.add_into(zi, &mut self.sum);
        self.sum.square_into(&mut self.sum2);

        self.sum2.sub_into(&self.zr2, &mut self.tmp_im);
        self.tmp_im.sub_into(&self.zi2, &mut self.sum);
        self.sum.add_into(ci, &mut self.tmp_im);
        core::mem::swap(zi, &mut self.tmp_im);

        self.zr2.sub_into(&self.zi2, &mut self.tmp_re);
        self.tmp_re.add_into(cr, zr);
    }

    #[inline(always)]
    fn step_formula(
        &mut self,
        formula: PerturbFormula,
        zr: &mut BigFixed,
        zi: &mut BigFixed,
        cr: &BigFixed,
        ci: &BigFixed,
    ) {
        match formula {
            PerturbFormula::Mandel => self.step_mandel(zr, zi, cr, ci),
            PerturbFormula::Mbar => {
                zr.square_into(&mut self.zr2);
                zi.square_into(&mut self.zi2);
                zr.add_into(zi, &mut self.sum);
                self.sum.square_into(&mut self.sum2);

                self.sum2.sub_into(&self.zr2, &mut self.tmp_im);
                self.tmp_im.sub_into(&self.zi2, &mut self.sum);
                self.sum.neg_in_place();
                self.sum.add_into(ci, &mut self.tmp_im);
                core::mem::swap(zi, &mut self.tmp_im);

                self.zr2.sub_into(&self.zi2, &mut self.tmp_re);
                self.tmp_re.add_into(cr, zr);
            }
            PerturbFormula::BurningShip => {
                zr.abs_into(&mut self.abs_r);
                zi.abs_into(&mut self.abs_i);
                self.abs_r.square_into(&mut self.zr2);
                self.abs_i.square_into(&mut self.zi2);
                self.abs_r.add_into(&self.abs_i, &mut self.sum);
                self.sum.square_into(&mut self.sum2);

                self.sum2.sub_into(&self.zr2, &mut self.tmp_im);
                self.tmp_im.sub_into(&self.zi2, &mut self.sum);
                self.sum.add_into(ci, &mut self.tmp_im);
                core::mem::swap(zi, &mut self.tmp_im);

                self.zr2.sub_into(&self.zi2, &mut self.tmp_re);
                self.tmp_re.add_into(cr, zr);
            }
            PerturbFormula::Mandel3 => {
                let f = zr.frac_limbs();
                let mut z2r = BigFixed::zero(f);
                let mut z2i = BigFixed::zero(f);
                let mut out_r = BigFixed::zero(f);
                let mut out_i = BigFixed::zero(f);
                self.csqr_into(zr, zi, &mut z2r, &mut z2i);
                self.cmul_into(zr, zi, &z2r, &z2i, &mut out_r, &mut out_i);
                out_r.add_into(cr, zr);
                out_i.add_into(ci, zi);
            }
            PerturbFormula::Mandel4 => {
                let f = zr.frac_limbs();
                let mut tr = BigFixed::zero(f);
                let mut ti = BigFixed::zero(f);
                let mut w2r = BigFixed::zero(f);
                let mut w2i = BigFixed::zero(f);
                self.csqr_into(zr, zi, &mut tr, &mut ti);
                self.csqr_into(&tr, &ti, &mut w2r, &mut w2i);
                w2r.add_into(cr, zr);
                w2i.add_into(ci, zi);
            }
            PerturbFormula::Mandel5 => {
                let f = zr.frac_limbs();
                let mut z2r = BigFixed::zero(f);
                let mut z2i = BigFixed::zero(f);
                let mut z4r = BigFixed::zero(f);
                let mut z4i = BigFixed::zero(f);
                let mut out_r = BigFixed::zero(f);
                let mut out_i = BigFixed::zero(f);
                self.csqr_into(zr, zi, &mut z2r, &mut z2i);
                self.csqr_into(&z2r, &z2i, &mut z4r, &mut z4i);
                self.cmul_into(zr, zi, &z4r, &z4i, &mut out_r, &mut out_i);
                out_r.add_into(cr, zr);
                out_i.add_into(ci, zi);
            }
            PerturbFormula::Mandel6 => {
                let f = zr.frac_limbs();
                let mut z2r = BigFixed::zero(f);
                let mut z2i = BigFixed::zero(f);
                let mut z3r = BigFixed::zero(f);
                let mut z3i = BigFixed::zero(f);
                let mut z6r = BigFixed::zero(f);
                let mut z6i = BigFixed::zero(f);
                self.csqr_into(zr, zi, &mut z2r, &mut z2i);
                self.cmul_into(zr, zi, &z2r, &z2i, &mut z3r, &mut z3i);
                self.csqr_into(&z3r, &z3i, &mut z6r, &mut z6i);
                z6r.add_into(cr, zr);
                z6i.add_into(ci, zi);
            }
            PerturbFormula::Mandel9 => {
                let f = zr.frac_limbs();
                let mut z2r = BigFixed::zero(f);
                let mut z2i = BigFixed::zero(f);
                let mut z3r = BigFixed::zero(f);
                let mut z3i = BigFixed::zero(f);
                let mut z6r = BigFixed::zero(f);
                let mut z6i = BigFixed::zero(f);
                let mut out_r = BigFixed::zero(f);
                let mut out_i = BigFixed::zero(f);
                self.csqr_into(zr, zi, &mut z2r, &mut z2i);
                self.cmul_into(zr, zi, &z2r, &z2i, &mut z3r, &mut z3i);
                self.csqr_into(&z3r, &z3i, &mut z6r, &mut z6i);
                self.cmul_into(&z3r, &z3i, &z6r, &z6i, &mut out_r, &mut out_i);
                out_r.add_into(cr, zr);
                out_i.add_into(ci, zi);
            }
        }
    }
}

/// Evaluates a Mandelbrot pixel purely in arbitrary precision (`BigFixed`).
/// Used as ground truth in deep-zoom regression tests.
pub fn evaluate_bigfixed(
    c_re: &BigFixed,
    c_im: &BigFixed,
    max_iterations: u32,
    bailout_sq: f64,
    palette: &TrueColorPalette,
) -> TrueColor {
    let frac = c_re.frac_limbs().max(c_im.frac_limbs());
    let cr = c_re.with_precision(frac);
    let ci = c_im.with_precision(frac);
    let mut zr = cr.clone();
    let mut zi = ci.clone();
    let mut scratch = BigFixedComplexScratch::new(frac);
    let bailout = bailout_sq.max(4.0);

    for iter in 0..max_iterations {
        let zr_f = zr.to_f64();
        let zi_f = zi.to_f64();
        if !(zr_f * zr_f + zi_f * zi_f < bailout) {
            return palette.exterior(iter);
        }
        scratch.step_mandel(&mut zr, &mut zi, &cr, &ci);
    }
    palette.interior()
}

/// Evaluates a pixel purely in arbitrary precision (`BigFixed`) for any perturbable formula
/// in either Parameter or Julia mode.
pub fn evaluate_bigfixed_for_spec(
    spec: &FractalSpec,
    x: &BigFixed,
    y: &BigFixed,
    palette: &TrueColorPalette,
) -> TrueColor {
    let Some(formula) = PerturbFormula::from_formula_id(spec.formula) else {
        return palette.interior();
    };
    let frac = match &spec.mode {
        FractalMode::Parameter => x.frac_limbs().max(y.frac_limbs()),
        FractalMode::Julia { seed_re, seed_im } => x
            .frac_limbs()
            .max(y.frac_limbs())
            .max(seed_re.frac_limbs())
            .max(seed_im.frac_limbs()),
    };
    let mut zr = x.with_precision(frac);
    let mut zi = y.with_precision(frac);
    let (cr, ci) = match &spec.mode {
        FractalMode::Parameter => (zr.clone(), zi.clone()),
        FractalMode::Julia { seed_re, seed_im } => {
            (seed_re.with_precision(frac), seed_im.with_precision(frac))
        }
    };
    let mut scratch = BigFixedComplexScratch::new(frac);
    let bailout = spec.bailout_sq.max(4.0);

    for iter in 0..spec.max_iterations {
        let zr_f = zr.to_f64();
        let zi_f = zi.to_f64();
        if !(zr_f * zr_f + zi_f * zi_f < bailout) {
            return palette.exterior(iter);
        }
        scratch.step_formula(formula, &mut zr, &mut zi, &cr, &ci);
    }
    palette.interior()
}

/// High-precision reference orbit computed once per frame (or reused/extended incrementally)
/// for perturbation-theory deep zooming across all perturbable formulas and Julia sets.
#[derive(Clone, Debug)]
pub struct ReferenceOrbit {
    pub formula: PerturbFormula,
    pub is_julia: bool,
    /// Reference pixel coordinate (`C` in Parameter mode, `Z_0` in Julia mode).
    pub c_re: BigFixed,
    pub c_im: BigFixed,
    /// Fixed iteration constant (`C == c_re/c_im` in Parameter mode, Julia seed in Julia mode).
    pub seed_re: BigFixed,
    pub seed_im: BigFixed,
    pub z_re: Vec<f64>,
    pub z_im: Vec<f64>,
    last_zr: BigFixed,
    last_zi: BigFixed,
    pub max_iterations: u32,
    pub bailout_sq: f64,
    pub escaped: bool,
    pub bla: BlaTable,
    pub real_bla: RealBlaTable,
}

impl ReferenceOrbit {
    /// Computes a Mandelbrot parameter-space reference orbit at `(c_re, c_im)`.
    pub fn compute(c_re: &BigFixed, c_im: &BigFixed, max_iterations: u32, bailout_sq: f64) -> Self {
        Self::compute_cancellable(c_re, c_im, max_iterations, bailout_sq, None).unwrap()
    }

    /// Computes a Mandelbrot parameter-space reference orbit, aborting if `cancel` is set.
    pub fn compute_cancellable(
        c_re: &BigFixed,
        c_im: &BigFixed,
        max_iterations: u32,
        bailout_sq: f64,
        cancel: Option<&AtomicBool>,
    ) -> Option<Self> {
        Self::compute_for_formula(
            PerturbFormula::Mandel,
            &FractalMode::Parameter,
            c_re,
            c_im,
            max_iterations,
            bailout_sq,
            cancel,
        )
    }

    /// Computes a reference orbit for any [`PerturbFormula`] in Parameter or Julia mode.
    pub fn compute_for_formula(
        formula: PerturbFormula,
        mode: &FractalMode,
        ref_x: &BigFixed,
        ref_y: &BigFixed,
        max_iterations: u32,
        bailout_sq: f64,
        cancel: Option<&AtomicBool>,
    ) -> Option<Self> {
        let (is_julia, frac) = match mode {
            FractalMode::Parameter => (false, ref_x.frac_limbs().max(ref_y.frac_limbs())),
            FractalMode::Julia { seed_re, seed_im } => (
                true,
                ref_x
                    .frac_limbs()
                    .max(ref_y.frac_limbs())
                    .max(seed_re.frac_limbs())
                    .max(seed_im.frac_limbs()),
            ),
        };
        let rx = ref_x.with_precision(frac);
        let ry = ref_y.with_precision(frac);
        let (seed_re, seed_im) = match mode {
            FractalMode::Parameter => (rx.clone(), ry.clone()),
            FractalMode::Julia { seed_re, seed_im } => {
                (seed_re.with_precision(frac), seed_im.with_precision(frac))
            }
        };

        let cap = max_iterations as usize + 2;
        let mut z_re = Vec::with_capacity(cap);
        let mut z_im = Vec::with_capacity(cap);
        if !is_julia {
            // Parameter mode: Z_0 = 0, Z_1 = C.
            z_re.push(0.0);
            z_im.push(0.0);
        }

        let bailout = bailout_sq.max(4.0);
        let mut orbit = Self {
            formula,
            is_julia,
            last_zr: rx.clone(),
            last_zi: ry.clone(),
            c_re: rx,
            c_im: ry,
            seed_re,
            seed_im,
            z_re,
            z_im,
            max_iterations: 0,
            bailout_sq: bailout,
            escaped: false,
            bla: BlaTable::default(),
            real_bla: RealBlaTable::default(),
        };

        if orbit.extend_inner(max_iterations, bailout, cancel, true) {
            Some(orbit)
        } else {
            None
        }
    }

    /// Clones orbit state without copying BLA tables (useful before calling `extend` or testing).
    pub fn clone_without_bla(&self) -> Self {
        Self {
            formula: self.formula,
            is_julia: self.is_julia,
            c_re: self.c_re.clone(),
            c_im: self.c_im.clone(),
            seed_re: self.seed_re.clone(),
            seed_im: self.seed_im.clone(),
            z_re: self.z_re.clone(),
            z_im: self.z_im.clone(),
            last_zr: self.last_zr.clone(),
            last_zi: self.last_zi.clone(),
            max_iterations: self.max_iterations,
            bailout_sq: self.bailout_sq,
            escaped: self.escaped,
            bla: BlaTable::default(),
            real_bla: RealBlaTable::default(),
        }
    }

    /// Extends an existing unescaped orbit to `new_max_iterations` without recomputing from 0.
    pub fn extend(&mut self, new_max_iterations: u32, bailout_sq: f64) {
        self.extend_cancellable(new_max_iterations, bailout_sq, None);
    }

    /// Extends an existing unescaped orbit with cooperative cancellation.
    /// Returns `true` if completed, `false` if cancelled.
    pub fn extend_cancellable(
        &mut self,
        new_max_iterations: u32,
        bailout_sq: f64,
        cancel: Option<&AtomicBool>,
    ) -> bool {
        if self.escaped || new_max_iterations <= self.max_iterations {
            return true;
        }
        self.extend_inner(new_max_iterations, bailout_sq, cancel, false)
    }

    fn rebuild_bla(&mut self, bailout: f64) {
        if self.formula.is_conformal() {
            self.bla = BlaTable::build_conformal(
                &self.z_re,
                &self.z_im,
                bailout,
                self.formula,
                self.is_julia,
            );
            self.real_bla = RealBlaTable::default();
        } else {
            self.real_bla = RealBlaTable::build(
                &self.z_re,
                &self.z_im,
                bailout,
                self.formula,
                self.is_julia,
            );
            self.bla = BlaTable::default();
        }
    }

    fn extend_inner(
        &mut self,
        target_max_iter: u32,
        bailout_sq: f64,
        cancel: Option<&AtomicBool>,
        is_fresh: bool,
    ) -> bool {
        let frac = self.c_re.frac_limbs();
        let start_iter = if is_fresh { 0 } else { self.max_iterations + 1 };
        if start_iter > target_max_iter {
            return true;
        }

        let extra = (target_max_iter - start_iter + 1) as usize;
        self.z_re.reserve(extra);
        self.z_im.reserve(extra);

        let mut scratch = BigFixedComplexScratch::new(frac);
        let bailout = bailout_sq.max(4.0);

        for iter in start_iter..=target_max_iter {
            if let Some(flag) = cancel {
                if (iter & 255) == 0 && flag.load(Ordering::Relaxed) {
                    return false;
                }
            }

            let zr_f = self.last_zr.to_f64();
            let zi_f = self.last_zi.to_f64();
            self.z_re.push(zr_f);
            self.z_im.push(zi_f);

            if !(zr_f * zr_f + zi_f * zi_f < bailout) {
                self.escaped = true;
                self.max_iterations = target_max_iter;
                self.bailout_sq = bailout;
                self.rebuild_bla(bailout);
                return true;
            }

            scratch.step_formula(
                self.formula,
                &mut self.last_zr,
                &mut self.last_zi,
                &self.seed_re,
                &self.seed_im,
            );
        }

        self.max_iterations = target_max_iter;
        self.bailout_sq = bailout;
        self.rebuild_bla(bailout);
        true
    }

    #[inline(always)]
    pub fn len(&self) -> usize {
        self.z_re.len()
    }

    #[inline(always)]
    pub fn is_empty(&self) -> bool {
        self.z_re.is_empty()
    }
}
