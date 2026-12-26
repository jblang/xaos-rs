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

// NaN-safe bailout checks intentionally use `!(a < b)` so NaN orbits terminate.
#![allow(clippy::neg_cmp_op_on_partial_ord)]
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

//! Arbitrary-precision reference orbits and ground-truth evaluation helpers for
//! `Mandel`, `Mandel3..9`, `Mbar`, and `BurningShip` in both Parameter and Julia modes.

use std::sync::atomic::{AtomicBool, Ordering};

use crate::bigfixed::BigFixed;
use crate::palette::{TrueColor, TrueColorPalette};

use super::bla::{BlaTable, PerturbFormula, RealBlaTable};
use super::user_orbit::{exact_iterations, OrbitFormula, UserOrbit};
use crate::fractal::{FractalMode, FractalSpec};

/// Reusable zero-allocation scratch buffers for `BigFixed` complex arithmetic across
/// all perturbable formulas (`Mandel`, `Mandel3..9`, `Mbar`, `BurningShip`).
struct ComplexOps {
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

impl ComplexOps {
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
}

struct BigFixedComplexScratch {
    ops: ComplexOps,
    w1r: BigFixed,
    w1i: BigFixed,
    w2r: BigFixed,
    w2i: BigFixed,
    w3r: BigFixed,
    w3i: BigFixed,
    w4r: BigFixed,
    w4i: BigFixed,
}

impl BigFixedComplexScratch {
    fn new(frac: usize) -> Self {
        Self {
            ops: ComplexOps::new(frac),
            w1r: BigFixed::zero(frac),
            w1i: BigFixed::zero(frac),
            w2r: BigFixed::zero(frac),
            w2i: BigFixed::zero(frac),
            w3r: BigFixed::zero(frac),
            w3i: BigFixed::zero(frac),
            w4r: BigFixed::zero(frac),
            w4i: BigFixed::zero(frac),
        }
    }

    /// 3-squaring complex square identity with zero heap allocations:
    ///   `Re(z^2 + c) = zr^2 - zi^2 + cr`
    ///   `Im(z^2 + c) = (zr + zi)^2 - zr^2 - zi^2 + ci`
    #[inline(always)]
    fn step_mandel(&mut self, zr: &mut BigFixed, zi: &mut BigFixed, cr: &BigFixed, ci: &BigFixed) {
        let o = &mut self.ops;
        zr.square_into(&mut o.zr2);
        zi.square_into(&mut o.zi2);
        zr.add_into(zi, &mut o.sum);
        o.sum.square_into(&mut o.sum2);

        o.sum2.sub_into(&o.zr2, &mut o.tmp_im);
        o.tmp_im.sub_into(&o.zi2, &mut o.sum);
        o.sum.add_into(ci, &mut o.tmp_im);
        core::mem::swap(zi, &mut o.tmp_im);

        o.zr2.sub_into(&o.zi2, &mut o.tmp_re);
        o.tmp_re.add_into(cr, zr);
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
                let o = &mut self.ops;
                zr.square_into(&mut o.zr2);
                zi.square_into(&mut o.zi2);
                zr.add_into(zi, &mut o.sum);
                o.sum.square_into(&mut o.sum2);

                o.sum2.sub_into(&o.zr2, &mut o.tmp_im);
                o.tmp_im.sub_into(&o.zi2, &mut o.sum);
                o.sum.neg_in_place();
                o.sum.add_into(ci, &mut o.tmp_im);
                core::mem::swap(zi, &mut o.tmp_im);

                o.zr2.sub_into(&o.zi2, &mut o.tmp_re);
                o.tmp_re.add_into(cr, zr);
            }
            PerturbFormula::BurningShip => {
                let o = &mut self.ops;
                zr.abs_into(&mut o.abs_r);
                zi.abs_into(&mut o.abs_i);
                o.abs_r.square_into(&mut o.zr2);
                o.abs_i.square_into(&mut o.zi2);
                o.abs_r.add_into(&o.abs_i, &mut o.sum);
                o.sum.square_into(&mut o.sum2);

                o.sum2.sub_into(&o.zr2, &mut o.tmp_im);
                o.tmp_im.sub_into(&o.zi2, &mut o.sum);
                o.sum.add_into(ci, &mut o.tmp_im);
                core::mem::swap(zi, &mut o.tmp_im);

                o.zr2.sub_into(&o.zi2, &mut o.tmp_re);
                o.tmp_re.add_into(cr, zr);
            }
            PerturbFormula::Mandel3 => {
                self.ops.csqr_into(zr, zi, &mut self.w1r, &mut self.w1i);
                self.ops
                    .cmul_into(zr, zi, &self.w1r, &self.w1i, &mut self.w2r, &mut self.w2i);
                self.w2r.add_into(cr, zr);
                self.w2i.add_into(ci, zi);
            }
            PerturbFormula::Mandel4 => {
                self.ops.csqr_into(zr, zi, &mut self.w1r, &mut self.w1i);
                self.ops
                    .csqr_into(&self.w1r, &self.w1i, &mut self.w2r, &mut self.w2i);
                self.w2r.add_into(cr, zr);
                self.w2i.add_into(ci, zi);
            }
            PerturbFormula::Mandel5 => {
                self.ops.csqr_into(zr, zi, &mut self.w1r, &mut self.w1i);
                self.ops
                    .csqr_into(&self.w1r, &self.w1i, &mut self.w2r, &mut self.w2i);
                self.ops
                    .cmul_into(zr, zi, &self.w2r, &self.w2i, &mut self.w3r, &mut self.w3i);
                self.w3r.add_into(cr, zr);
                self.w3i.add_into(ci, zi);
            }
            PerturbFormula::Mandel6 => {
                self.ops.csqr_into(zr, zi, &mut self.w1r, &mut self.w1i);
                self.ops
                    .cmul_into(zr, zi, &self.w1r, &self.w1i, &mut self.w2r, &mut self.w2i);
                self.ops
                    .csqr_into(&self.w2r, &self.w2i, &mut self.w3r, &mut self.w3i);
                self.w3r.add_into(cr, zr);
                self.w3i.add_into(ci, zi);
            }
            PerturbFormula::Mandel9 => {
                self.ops.csqr_into(zr, zi, &mut self.w1r, &mut self.w1i);
                self.ops
                    .cmul_into(zr, zi, &self.w1r, &self.w1i, &mut self.w2r, &mut self.w2i);
                self.ops
                    .csqr_into(&self.w2r, &self.w2i, &mut self.w3r, &mut self.w3i);
                self.ops.cmul_into(
                    &self.w2r,
                    &self.w2i,
                    &self.w3r,
                    &self.w3i,
                    &mut self.w4r,
                    &mut self.w4i,
                );
                self.w4r.add_into(cr, zr);
                self.w4i.add_into(ci, zi);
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

fn safe_bigfixed_limit_sq(formula: PerturbFormula) -> f64 {
    match formula {
        PerturbFormula::Mandel | PerturbFormula::Mbar | PerturbFormula::BurningShip => 1e18,
        PerturbFormula::Mandel3 => 1e12,
        PerturbFormula::Mandel4 => 1e9,
        PerturbFormula::Mandel5 => 1e7,
        PerturbFormula::Mandel6 => 1e6,
        PerturbFormula::Mandel9 => 8192.0,
    }
}

/// Evaluates a pixel purely in arbitrary precision (`BigFixed`) for any perturbable formula
/// in either Parameter or Julia mode.
pub fn evaluate_bigfixed_for_spec(
    spec: &FractalSpec,
    x: &BigFixed,
    y: &BigFixed,
    palette: &TrueColorPalette,
) -> TrueColor {
    let Some(formula) = spec.perturb_formula() else {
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
    let formula = match formula {
        OrbitFormula::BuiltIn(formula) => formula,
        OrbitFormula::User(user) => {
            let point = (&x.with_precision(frac), &y.with_precision(frac));
            let seed = match &spec.mode {
                FractalMode::Parameter => None,
                FractalMode::Julia { seed_re, seed_im } => {
                    Some((seed_re.with_precision(frac), seed_im.with_precision(frac)))
                }
            };
            let seed = seed.as_ref().map(|(re, im)| (re, im));
            let (max, bailout) = (spec.max_iterations, spec.bailout_sq);
            return match exact_iterations(&user, seed, point, max, bailout) {
                Some(iter) if iter < max => palette.exterior(iter),
                _ => palette.interior(),
            };
        }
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
    let safe_limit_sq = safe_bigfixed_limit_sq(formula);
    let mut overflow_f64: Option<(f64, f64)> = None;
    let cr_f = cr.to_f64();
    let ci_f = ci.to_f64();

    for iter in 0..spec.max_iterations {
        let (zr_f, zi_f) = if let Some(pair) = overflow_f64 {
            pair
        } else {
            (zr.to_f64(), zi.to_f64())
        };
        let mag2 = zr_f * zr_f + zi_f * zi_f;
        if !(mag2 < bailout) {
            return palette.exterior(iter);
        }
        if overflow_f64.is_some() || mag2 >= safe_limit_sq {
            let next = super::perturbation::step_direct_f64(formula, zr_f, zi_f, cr_f, ci_f);
            overflow_f64 = Some(next);
        } else {
            scratch.step_formula(formula, &mut zr, &mut zi, &cr, &ci);
        }
    }
    palette.interior()
}

/// High-precision reference orbit computed once per frame (or reused/extended incrementally)
/// for perturbation-theory deep zooming across all perturbable formulas and Julia sets.
#[derive(Clone, Debug)]
pub struct ReferenceOrbit {
    /// The built-in formula. Unused if `user` is set.
    pub formula: PerturbFormula,
    /// Set for user formulas.
    pub user: Option<Box<UserOrbit>>,
    pub is_julia: bool,
    /// Reference pixel coordinate (`C` in Parameter mode, `Z_0` in Julia mode).
    pub c_re: BigFixed,
    pub c_im: BigFixed,
    /// Fixed iteration constant (`C == c_re/c_im` in Parameter mode, Julia seed in Julia mode).
    pub seed_re: BigFixed,
    pub seed_im: BigFixed,
    pub z_re_im: Vec<[f64; 2]>,
    /// Precomputed `(Z_n - Z_0).to_f64()` for Julia mode to eliminate catastrophic
    /// cancellation during Zhuoran rebasing. Empty in Parameter mode of built-in formulas,
    /// where `Z_0` is zero.
    pub z_minus_z0: Vec<[f64; 2]>,
    last_zr: BigFixed,
    last_zi: BigFixed,
    landing_escaped: bool,
    overflow_f64: Option<(f64, f64)>,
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
        formula: impl Into<OrbitFormula>,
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

        let (formula, user) = match formula.into() {
            OrbitFormula::BuiltIn(formula) => (formula, None),
            OrbitFormula::User(user) => {
                let user = UserOrbit::new(user, is_julia, (&rx, &ry))?;
                (PerturbFormula::Mandel, Some(Box::new(user)))
            }
        };

        let cap = max_iterations as usize + 2;
        let mut z_re_im = Vec::with_capacity(cap);
        let z_minus_z0 = if is_julia || user.is_some() {
            Vec::with_capacity(cap)
        } else {
            Vec::new()
        };
        if !is_julia && user.is_none() {
            // Parameter mode: Z_0 = 0, Z_1 = C.
            z_re_im.push([0.0, 0.0]);
        }

        let bailout = if user.is_some() { bailout_sq } else { bailout_sq.max(4.0) };
        let mut orbit = Self {
            formula,
            user,
            is_julia,
            last_zr: rx.clone(),
            last_zi: ry.clone(),
            landing_escaped: false,
            overflow_f64: None,
            c_re: rx,
            c_im: ry,
            seed_re,
            seed_im,
            z_re_im,
            z_minus_z0,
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
            user: self.user.clone(),
            is_julia: self.is_julia,
            c_re: self.c_re.clone(),
            c_im: self.c_im.clone(),
            seed_re: self.seed_re.clone(),
            seed_im: self.seed_im.clone(),
            z_re_im: self.z_re_im.clone(),
            z_minus_z0: self.z_minus_z0.clone(),
            last_zr: self.last_zr.clone(),
            last_zi: self.last_zi.clone(),
            landing_escaped: self.landing_escaped,
            overflow_f64: self.overflow_f64,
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
                &self.z_re_im,
                bailout,
                self.formula,
                self.is_julia,
            );
            self.real_bla = RealBlaTable::default();
        } else {
            self.real_bla = RealBlaTable::build(
                &self.z_re_im,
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
        if self.user.is_some() {
            return UserOrbit::extend(self, target_max_iter, bailout_sq, cancel);
        }
        let frac = self.c_re.frac_limbs();
        let start_iter = if is_fresh {
            0
        } else {
            match self.max_iterations.checked_add(1) {
                Some(v) => v,
                None => return true,
            }
        };
        if start_iter > target_max_iter {
            return true;
        }

        let extra = (target_max_iter - start_iter) as usize + 1;
        self.z_re_im.reserve(extra);
        if self.is_julia {
            self.z_minus_z0.reserve(extra);
        }

        let mut scratch = BigFixedComplexScratch::new(frac);
        let bailout = if is_fresh {
            bailout_sq.max(4.0)
        } else {
            self.bailout_sq.max(bailout_sq.max(4.0))
        };
        let safe_limit_sq = safe_bigfixed_limit_sq(self.formula);
        let seed_re_f = self.seed_re.to_f64();
        let seed_im_f = self.seed_im.to_f64();
        let c_re_f = self.c_re.to_f64();
        let c_im_f = self.c_im.to_f64();
        let mut diff_tmp = BigFixed::zero(frac);

        if !is_fresh && self.landing_escaped {
            let [zr_last, zi_last] = self.z_re_im.last().copied().unwrap_or([0.0, 0.0]);
            if !(zr_last * zr_last + zi_last * zi_last < bailout) {
                self.escaped = true;
                self.landing_escaped = false;
                self.max_iterations = target_max_iter;
                if bailout != self.bailout_sq {
                    self.bailout_sq = bailout;
                    self.rebuild_bla(bailout);
                }
                return true;
            }
            self.landing_escaped = false;
            let mag2_last = zr_last * zr_last + zi_last * zi_last;
            if let Some((fr, fi)) = self.overflow_f64 {
                let next =
                    super::perturbation::step_direct_f64(self.formula, fr, fi, seed_re_f, seed_im_f);
                self.overflow_f64 = Some(next);
            } else if mag2_last >= safe_limit_sq {
                let next = super::perturbation::step_direct_f64(
                    self.formula,
                    zr_last,
                    zi_last,
                    seed_re_f,
                    seed_im_f,
                );
                self.overflow_f64 = Some(next);
            } else {
                scratch.step_formula(
                    self.formula,
                    &mut self.last_zr,
                    &mut self.last_zi,
                    &self.seed_re,
                    &self.seed_im,
                );
            }
        }

        for iter in start_iter..=target_max_iter {
            if let Some(flag) = cancel {
                if (iter & 255) == 0 && flag.load(Ordering::Relaxed) {
                    if iter > start_iter {
                        self.max_iterations = iter - 1;
                        self.bailout_sq = bailout;
                        self.rebuild_bla(bailout);
                    }
                    return false;
                }
            }

            let (zr_f, zi_f) = if let Some(pair) = self.overflow_f64 {
                pair
            } else {
                (self.last_zr.to_f64(), self.last_zi.to_f64())
            };
            self.z_re_im.push([zr_f, zi_f]);
            if self.is_julia {
                if iter == 0 {
                    self.z_minus_z0.push([0.0, 0.0]);
                } else if self.overflow_f64.is_some() {
                    self.z_minus_z0.push([zr_f - c_re_f, zi_f - c_im_f]);
                } else {
                    self.last_zr.sub_into(&self.c_re, &mut diff_tmp);
                    let dr = diff_tmp.to_f64();
                    self.last_zi.sub_into(&self.c_im, &mut diff_tmp);
                    let di = diff_tmp.to_f64();
                    self.z_minus_z0.push([dr, di]);
                }
            }

            let mag2 = zr_f * zr_f + zi_f * zi_f;
            if !(mag2 < bailout) {
                if iter < target_max_iter {
                    self.escaped = true;
                } else {
                    self.landing_escaped = true;
                }
                self.max_iterations = target_max_iter;
                self.bailout_sq = bailout;
                self.rebuild_bla(bailout);
                return true;
            }

            if self.overflow_f64.is_some() || mag2 >= safe_limit_sq {
                let next = super::perturbation::step_direct_f64(
                    self.formula,
                    zr_f,
                    zi_f,
                    seed_re_f,
                    seed_im_f,
                );
                self.overflow_f64 = Some(next);
            } else {
                scratch.step_formula(
                    self.formula,
                    &mut self.last_zr,
                    &mut self.last_zi,
                    &self.seed_re,
                    &self.seed_im,
                );
            }
        }

        self.max_iterations = target_max_iter;
        self.bailout_sq = bailout;
        self.rebuild_bla(bailout);
        true
    }

    /// Whether this is an orbit of `formula`.
    pub fn is_for(&self, formula: &OrbitFormula) -> bool {
        match (formula, &self.user) {
            (OrbitFormula::BuiltIn(formula), None) => self.formula == *formula,
            (OrbitFormula::User(formula), Some(user)) => user.formula == *formula,
            _ => false,
        }
    }

    #[inline(always)]
    pub fn len(&self) -> usize {
        self.z_re_im.len()
    }

    #[inline(always)]
    pub fn is_empty(&self) -> bool {
        self.z_re_im.is_empty()
    }
}
