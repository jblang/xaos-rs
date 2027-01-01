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
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Zero-global-state fractal formula metadata, plane transforms, symmetry rules,
//! `f64` SIMD evaluators, arbitrary-precision reference orbits, BLA trees, and
//! deep-zoom perturbation theory.

mod builtin;
mod deep;
mod default_view;
mod formula;
mod groups;
pub mod julia_preview;
pub mod kernels;
pub mod orbit_trace;
pub mod plane;
mod standard;
pub mod symmetry;

#[cfg(test)]
mod tests;

pub use builtin::{DefaultView, FormulaCategory, FormulaId, FormulaMeta};
pub use deep::{
    evaluate_bigfixed, evaluate_bigfixed_for_spec, BlaNode, BlaTable, ExhaustionTracker,
    OrbitFormula, PerturbFormula, PerturbationEvaluator, RealBlaNode, RealBlaTable, ReferenceOrbit,
};
pub use formula::Formula;
pub use julia_preview::{
    render_formula_thumbnail, render_julia_disc, JuliaPreviewRenderer, ThumbnailJob,
};
pub use kernels::{FormulaEvaluator, KernelParams};
pub use orbit_trace::{trace_orbit, OrbitTrace};
pub use plane::PlaneTransform;
pub use standard::{is_in_main_cardioid_or_period2_bulb, MandelbrotEvaluator};
pub use symmetry::SymmetrySpec;

use crate::bigfixed::BigFixed;
use crate::palette::{AuxSample, FractalSample};

/// Parameter-space (`c` varies) vs. Julia-space (`z0` varies, fixed `c` seed).
#[derive(Clone, Debug, Default)]
pub enum FractalMode {
    #[default]
    Parameter,
    Julia {
        seed_re: BigFixed,
        seed_im: BigFixed,
    },
}

impl FractalMode {
    #[inline]
    pub fn is_julia(&self) -> bool {
        matches!(self, Self::Julia { .. })
    }

    /// Exact comparison including high-precision `BigFixed` Julia seeds.
    pub fn same_as(&self, other: &Self) -> bool {
        match (self, other) {
            (Self::Parameter, Self::Parameter) => true,
            (
                Self::Julia {
                    seed_re: ar,
                    seed_im: ai,
                },
                Self::Julia {
                    seed_re: br,
                    seed_im: bi,
                },
            ) => ar.exact_eq(br) && ai.exact_eq(bi),
            _ => false,
        }
    }
}

/// Legacy configuration struct preserved for Mandelbrot callers and tests.
#[derive(Clone, Copy, Debug)]
pub struct MandelbrotConfig {
    pub max_iterations: u32,
    pub bailout_radius_sq: f64,
    pub use_periodicity: bool,
}

impl Default for MandelbrotConfig {
    fn default() -> Self {
        Self {
            max_iterations: 1000,
            bailout_radius_sq: 4.0,
            use_periodicity: true,
        }
    }
}

/// Immutable per-frame specification describing what fractal to compute.
#[derive(Clone, Debug)]
pub struct FractalSpec {
    pub formula: Formula,
    pub mode: FractalMode,
    pub plane: PlaneTransform,
    pub z0_offset: (f64, f64),
    // Andreas Madritsch made the bailout adjustable in XaoS.
    pub bailout_sq: f64,
    pub max_iterations: u32,
    pub use_periodicity: bool,
}

impl Default for FractalSpec {
    fn default() -> Self {
        Self {
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            bailout_sq: 256.0,
            max_iterations: 1000,
            use_periodicity: true,
        }
    }
}

impl From<MandelbrotConfig> for FractalSpec {
    fn from(cfg: MandelbrotConfig) -> Self {
        Self {
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            bailout_sq: cfg.bailout_radius_sq,
            max_iterations: cfg.max_iterations,
            use_periodicity: cfg.use_periodicity,
        }
    }
}

impl FractalSpec {
    /// Builds a default specification for `formula` using XaoS's default mode and bailout.
    pub fn for_formula(formula: impl Into<Formula>) -> Self {
        let formula = formula.into();
        let meta = formula.meta();
        Self {
            formula,
            mode: meta.default_mode(),
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            bailout_sq: meta.default_bailout_sq,
            max_iterations: 1000,
            use_periodicity: meta.has_periodicity,
        }
    }

    #[inline]
    pub fn to_mandelbrot_config(&self) -> MandelbrotConfig {
        MandelbrotConfig {
            max_iterations: self.max_iterations,
            bailout_radius_sq: self.bailout_sq,
            use_periodicity: self.use_periodicity,
        }
    }

    #[inline]
    pub fn meta(&self) -> FormulaMeta {
        self.formula.meta()
    }

    #[inline]
    pub fn symmetry(&self) -> SymmetrySpec {
        SymmetrySpec::for_spec(self)
    }

    /// How to compute the formula's reference orbit, if it has deep zoom.
    #[inline]
    pub fn perturb_formula(&self) -> Option<OrbitFormula> {
        match &self.formula {
            Formula::BuiltIn(id) => PerturbFormula::from_formula_id(*id).map(OrbitFormula::BuiltIn),
            Formula::User(f) => f
                .supports_deep_zoom()
                .then(|| OrbitFormula::User(f.clone())),
        }
    }

    /// Deep-zoom perturbation theory is enabled for `Mandel`, `Mandel3..9`, `Mbar`,
    /// `BurningShip` and user formulas that can have it, in both Parameter and Julia modes on the `Mu` plane without `z0_offset`.
    #[inline]
    pub fn supports_perturbation(&self) -> bool {
        self.perturb_formula().is_some()
            && self.plane == PlaneTransform::Mu
            && self.z0_offset == (0.0, 0.0)
    }

    /// Boundary tracing is enabled only for simply-connected parameter-plane formulas on `Mu`
    /// so enclosed islands and disconnected Julia components are never erased.
    #[inline]
    pub fn supports_btrace(&self) -> bool {
        !self.mode.is_julia()
            && self.plane == PlaneTransform::Mu
            && matches!(
                self.formula.built_in(),
                Some(
                    FormulaId::Mandel
                        | FormulaId::Mandel3
                        | FormulaId::Mandel4
                        | FormulaId::Mandel5
                        | FormulaId::Mandel6
                        | FormulaId::Mandel9
                )
            )
    }

    /// Returns `true` when transitioning from `other` requires discarding cached frames/orbits.
    pub fn requires_full_reset_from(&self, other: &Self) -> bool {
        self.formula != other.formula
            || !self.mode.same_as(&other.mode)
            || self.plane != other.plane
            || self.z0_offset != other.z0_offset
            || self.max_iterations != other.max_iterations
            || self.bailout_sq != other.bailout_sq
    }
}

/// Evaluates pixels by their offset from the origin of the view, so `zoom` and `btrace` need not
/// know whether the current depth uses standard `f64` or perturbation, or whether the view is
/// rotated.
#[derive(Clone, Copy)]
pub struct PixelEvaluator<'a> {
    kind: EvaluatorKind<'a>,
    /// Cosine and sine of the angle. An upright view has `None` and not an angle of 0, because
    /// multiplying by 0 can change the sign of a zero.
    rotation: Option<(f64, f64)>,
}

#[derive(Clone, Copy)]
enum EvaluatorKind<'a> {
    Standard(StandardEvaluator<'a>),
    Perturbation(PerturbationEvaluator<'a>),
}

/// A formula in `f64`, with the origin and the plane of the view.
#[derive(Clone, Copy)]
struct StandardEvaluator<'a> {
    evaluator: FormulaEvaluator<'a>,
    origin_x: f64,
    origin_y: f64,
    plane: PlaneTransform,
}

impl StandardEvaluator<'_> {
    /// The point of the formula at an offset, or `None` where the plane has a pole.
    #[inline(always)]
    fn point(&self, dx: f64, dy: f64) -> Option<(f64, f64)> {
        let (x, y) = (self.origin_x + dx, self.origin_y + dy);
        if self.plane == PlaneTransform::Mu {
            Some((x, y))
        } else {
            self.plane.apply(x, y)
        }
    }

    /// Evaluates several points with `eval`, and puts `pole` where the plane has a pole.
    #[inline(always)]
    fn group<const N: usize, T>(
        &self,
        mut x: [f64; N],
        mut y: [f64; N],
        eval: impl Fn([f64; N], [f64; N]) -> [T; N],
        pole: impl Fn(FractalSample) -> T,
    ) -> [T; N] {
        // Returned at once, because keeping the samples to look for poles copies them, which
        // takes about 1 ns per point.
        if self.plane == PlaneTransform::Mu {
            return eval(x.map(|x| self.origin_x + x), y.map(|y| self.origin_y + y));
        }
        let mut valid = [true; N];
        for lane in 0..N {
            let point = self.point(x[lane], y[lane]);
            valid[lane] = point.is_some();
            (x[lane], y[lane]) = point.unwrap_or_default();
        }
        let mut out = eval(x, y);
        for lane in 0..N {
            if !valid[lane] {
                out[lane] = pole(self.pole());
            }
        }
        out
    }

    #[inline(always)]
    fn pole(&self) -> FractalSample {
        if self.evaluator.is_convergent() {
            FractalSample::interior()
        } else {
            FractalSample::exterior_discrete(0)
        }
    }

    /// The size of a pixel after the plane transform.
    #[inline(always)]
    fn pixel_step(&self, dx: f64, dy: f64, base_step: f64) -> f64 {
        if self.plane == PlaneTransform::Mu {
            return base_step;
        }
        let (cx, cy) = (self.origin_x + dx, self.origin_y + dy);
        let eps = (base_step * 0.25).max(1e-7);
        if let (Some((p0x, p0y)), Some((p1x, p1y))) = (
            self.plane.apply(cx - eps, cy),
            self.plane.apply(cx + eps, cy),
        ) {
            let jac = ((p1x - p0x).hypot(p1y - p0y)) / (2.0 * eps);
            if jac.is_finite() && jac > 0.0 {
                return base_step * jac;
            }
        }
        base_step
    }
}

impl<'a> PixelEvaluator<'a> {
    #[inline]
    pub fn standard(
        evaluator: FormulaEvaluator<'a>,
        origin_x: f64,
        origin_y: f64,
        plane: PlaneTransform,
    ) -> Self {
        Self {
            kind: EvaluatorKind::Standard(StandardEvaluator {
                evaluator,
                origin_x,
                origin_y,
                plane,
            }),
            rotation: None,
        }
    }

    #[inline]
    pub fn perturbation(evaluator: PerturbationEvaluator<'a>) -> Self {
        Self {
            kind: EvaluatorKind::Perturbation(evaluator),
            rotation: None,
        }
    }

    /// Rotates the view by `angle_rad`, in addition to any rotation it already has.
    #[inline]
    pub fn rotated(self, angle_rad: f64) -> Self {
        let (sin_a, cos_a) = angle_rad.sin_cos();
        let rotation = Some(match self.rotation {
            None => (cos_a, sin_a),
            Some((c0, s0)) => (c0 * cos_a - s0 * sin_a, s0 * cos_a + c0 * sin_a),
        });
        Self { rotation, ..self }
    }

    #[inline(always)]
    fn rotate(&self, dx: f64, dy: f64) -> (f64, f64) {
        match self.rotation {
            None => (dx, dy),
            Some((cos_a, sin_a)) => (dx * cos_a + dy * sin_a, -dx * sin_a + dy * cos_a),
        }
    }

    /// Passes the rotated offsets to `eval`. It is called in two places so that upright views
    /// don't pay for the choice.
    #[inline(always)]
    fn rotate_group<const N: usize, R>(
        &self,
        mut dx: [f64; N],
        mut dy: [f64; N],
        eval: impl Fn([f64; N], [f64; N]) -> R,
    ) -> R {
        if self.rotation.is_none() {
            return eval(dx, dy);
        }
        for lane in 0..N {
            (dx[lane], dy[lane]) = self.rotate(dx[lane], dy[lane]);
        }
        eval(dx, dy)
    }

    #[inline]
    pub fn evaluate_sample(&self, dx: f64, dy: f64, check_periodicity: bool) -> FractalSample {
        let (dx, dy) = self.rotate(dx, dy);
        match &self.kind {
            EvaluatorKind::Standard(s) => match s.point(dx, dy) {
                Some((x, y)) => s.evaluator.evaluate_sample(x, y, check_periodicity),
                None => s.pole(),
            },
            EvaluatorKind::Perturbation(p) => p.evaluate_sample(dx, dy),
        }
    }

    #[inline]
    pub fn evaluate_sample_with_aux(
        &self,
        dx: f64,
        dy: f64,
        check_periodicity: bool,
    ) -> (FractalSample, AuxSample) {
        let (dx, dy) = self.rotate(dx, dy);
        match &self.kind {
            EvaluatorKind::Standard(s) => match s.point(dx, dy) {
                Some((x, y)) => s
                    .evaluator
                    .evaluate_sample_with_aux(x, y, check_periodicity),
                None => (s.pole(), AuxSample::default()),
            },
            EvaluatorKind::Perturbation(p) => p.evaluate_sample_with_aux(dx, dy),
        }
    }

    #[inline]
    pub fn evaluate_sample_with_de(
        &self,
        dx: f64,
        dy: f64,
        check_periodicity: bool,
        pixel_step: f64,
    ) -> (FractalSample, AuxSample) {
        let (dx, dy) = self.rotate(dx, dy);
        match &self.kind {
            EvaluatorKind::Standard(s) => match s.point(dx, dy) {
                Some((x, y)) => {
                    let step = s.pixel_step(dx, dy, pixel_step);
                    s.evaluator
                        .evaluate_sample_with_de(x, y, check_periodicity, step)
                }
                None => (s.pole(), AuxSample::default()),
            },
            EvaluatorKind::Perturbation(p) => p.evaluate_sample_with_de(dx, dy, pixel_step),
        }
    }

    #[inline]
    pub fn evaluate_4_samples(
        &self,
        dx: [f64; 4],
        dy: [f64; 4],
        check_periodicity: bool,
    ) -> [FractalSample; 4] {
        self.rotate_group(dx, dy, |dx, dy| match &self.kind {
            EvaluatorKind::Standard(s) => s.group(
                dx,
                dy,
                |x, y| s.evaluator.evaluate_4_samples(x, y, check_periodicity),
                |pole| pole,
            ),
            EvaluatorKind::Perturbation(p) => p.evaluate_4_samples(dx, dy),
        })
    }

    #[inline]
    pub fn evaluate_4_samples_with_aux(
        &self,
        dx: [f64; 4],
        dy: [f64; 4],
        check_periodicity: bool,
    ) -> [(FractalSample, AuxSample); 4] {
        self.rotate_group(dx, dy, |dx, dy| match &self.kind {
            EvaluatorKind::Standard(s) => s.group(
                dx,
                dy,
                |x, y| {
                    s.evaluator
                        .evaluate_4_samples_with_aux(x, y, check_periodicity)
                },
                |pole| (pole, AuxSample::default()),
            ),
            EvaluatorKind::Perturbation(p) => p.evaluate_4_samples_with_aux(dx, dy),
        })
    }
}
