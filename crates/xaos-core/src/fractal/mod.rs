// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Partly ported from XaoS, with changes:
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

//! Zero-global-state fractal formula metadata, plane transforms, symmetry rules,
//! `f64` SIMD evaluators, arbitrary-precision reference orbits, BLA trees, and
//! deep-zoom perturbation theory.

mod bla;
pub mod julia_preview;
pub mod kernels;
mod orbit;
pub mod orbit_trace;
mod perturbation;
pub mod plane;
mod standard;
pub mod symmetry;

#[cfg(test)]
mod tests;

pub use bla::{BlaNode, BlaTable, PerturbFormula, RealBlaNode, RealBlaTable};
pub use julia_preview::{render_formula_thumbnail, render_julia_disc, JuliaPreviewRenderer};
pub use kernels::{FormulaEvaluator, KernelParams};
pub use orbit::{evaluate_bigfixed, evaluate_bigfixed_for_spec, ReferenceOrbit};
pub use orbit_trace::{trace_orbit, OrbitTrace};
pub use perturbation::{ExhaustionTracker, PerturbationEvaluator};
pub use plane::PlaneTransform;
pub use standard::{is_in_main_cardioid_or_period2_bulb, MandelbrotEvaluator};
pub use symmetry::SymmetrySpec;

use crate::bigfixed::BigFixed;
use crate::palette::{AuxSample, FractalSample};
use crate::viewport::Viewport;

/// Logical grouping for the formula gallery.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum FormulaCategory {
    Multibrot,
    Newton,
    Barnsley,
    Classic,
    Geometric,
}

impl FormulaCategory {
    pub const ALL: [FormulaCategory; 5] = [
        Self::Multibrot,
        Self::Newton,
        Self::Barnsley,
        Self::Classic,
        Self::Geometric,
    ];

    pub const fn display_name(self) -> &'static str {
        match self {
            Self::Multibrot => "Multibrot",
            Self::Newton => "Newton",
            Self::Barnsley => "Barnsley",
            Self::Classic => "Classic",
            Self::Geometric => "Geometric / IFS",
        }
    }
}

/// All 31 built-in XaoS formulas plus bonus `BurningShip`.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum FormulaId {
    #[default]
    Mandel,
    Mandel3,
    Mandel4,
    Mandel5,
    Mandel6,
    Mandel9,
    BurningShip,
    Newton,
    Newton4,
    Barnsley,
    Barnsley2,
    Barnsley3,
    Symbarn,
    Octo,
    Phoenix,
    Magnet,
    Magnet2,
    Trice,
    Catseye,
    Mbar,
    Mlambda,
    Manowar,
    Spider,
    Beryl,
    Sier,
    Goldsier,
    Carpet,
    Carpet4,
    Koch,
    Hornflake,
    Circle7,
    Clock,
}

impl FormulaId {
    pub const ALL: [FormulaId; 32] = [
        Self::Mandel,
        Self::Mandel3,
        Self::Mandel4,
        Self::Mandel5,
        Self::Mandel6,
        Self::Mandel9,
        Self::BurningShip,
        Self::Newton,
        Self::Newton4,
        Self::Barnsley,
        Self::Barnsley2,
        Self::Barnsley3,
        Self::Symbarn,
        Self::Octo,
        Self::Phoenix,
        Self::Magnet,
        Self::Magnet2,
        Self::Trice,
        Self::Catseye,
        Self::Mbar,
        Self::Mlambda,
        Self::Manowar,
        Self::Spider,
        Self::Beryl,
        Self::Sier,
        Self::Goldsier,
        Self::Carpet,
        Self::Carpet4,
        Self::Koch,
        Self::Hornflake,
        Self::Circle7,
        Self::Clock,
    ];

    #[inline]
    pub const fn shortname(self) -> &'static str {
        self.meta().shortname
    }

    /// Returns `true` for conformal multibrot formulas supporting analytic Distance Estimation.
    #[inline]
    pub const fn supports_distance_estimation(self) -> bool {
        matches!(
            self,
            Self::Mandel
                | Self::Mandel3
                | Self::Mandel4
                | Self::Mandel5
                | Self::Mandel6
                | Self::Mandel9
        )
    }

    pub fn from_shortname(name: &str) -> Option<Self> {
        let lower = name.trim().to_ascii_lowercase();
        Self::ALL
            .iter()
            .copied()
            .find(|id| id.meta().shortname.eq_ignore_ascii_case(&lower))
    }

    /// Declarative metadata for this formula.
    pub const fn meta(self) -> FormulaMeta {
        const fn v(center_x: f64, center_y: f64, span_x: f64, span_y: f64) -> DefaultView {
            DefaultView {
                center_x,
                center_y,
                span_x,
                span_y,
            }
        }

        match self {
            Self::Mandel => FormulaMeta {
                id: self,
                shortname: "mandel",
                display_name: "Mandelbrot",
                category: FormulaCategory::Multibrot,
                default_view: v(-0.75, 0.0, 2.5, 2.5),
                default_bailout_sq: 256.0,
                smooth_degree: Some(2.0),
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mandel3 => FormulaMeta {
                id: self,
                shortname: "mandel3",
                display_name: "Mandelbrot³",
                category: FormulaCategory::Multibrot,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 256.0,
                smooth_degree: Some(3.0),
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mandel4 => FormulaMeta {
                id: self,
                shortname: "mandel4",
                display_name: "Mandelbrot⁴",
                category: FormulaCategory::Multibrot,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 256.0,
                smooth_degree: Some(4.0),
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mandel5 => FormulaMeta {
                id: self,
                shortname: "mandel5",
                display_name: "Mandelbrot⁵",
                category: FormulaCategory::Multibrot,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 256.0,
                smooth_degree: Some(5.0),
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mandel6 => FormulaMeta {
                id: self,
                shortname: "mandel6",
                display_name: "Mandelbrot⁶",
                category: FormulaCategory::Multibrot,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 256.0,
                smooth_degree: Some(6.0),
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mandel9 => FormulaMeta {
                id: self,
                shortname: "mandel9",
                display_name: "Mandelbrot⁹",
                category: FormulaCategory::Multibrot,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 256.0,
                smooth_degree: Some(9.0),
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::BurningShip => FormulaMeta {
                id: self,
                shortname: "burningship",
                display_name: "Burning Ship",
                category: FormulaCategory::Multibrot,
                default_view: v(-0.4, -0.5, 3.2, 3.2),
                default_bailout_sq: 256.0,
                smooth_degree: Some(2.0),
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Newton => FormulaMeta {
                id: self,
                shortname: "newton",
                display_name: "Newton (z³ - 1)",
                category: FormulaCategory::Newton,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: true,
                is_implemented: true,
                start_zero: true,
                default_is_julia: false,
                default_seed: (1.019950220204832, 0.0),
            },
            Self::Newton4 => FormulaMeta {
                id: self,
                shortname: "newton4",
                display_name: "Newton (z⁴ - 1)",
                category: FormulaCategory::Newton,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: true,
                is_implemented: true,
                start_zero: true,
                default_is_julia: false,
                default_seed: (1.019950220204832, 0.0),
            },
            Self::Barnsley => FormulaMeta {
                id: self,
                shortname: "barnsley",
                display_name: "Barnsley 1",
                category: FormulaCategory::Barnsley,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: true,
                default_is_julia: true,
                default_seed: (-0.6, 1.1),
            },
            Self::Barnsley2 => FormulaMeta {
                id: self,
                shortname: "barnsley2",
                display_name: "Barnsley 2",
                category: FormulaCategory::Barnsley,
                default_view: v(0.0, 0.0, 2.5, 5.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: true,
                default_is_julia: true,
                default_seed: (-0.6, 1.1),
            },
            Self::Barnsley3 => FormulaMeta {
                id: self,
                shortname: "barnsley3",
                display_name: "Barnsley 3",
                category: FormulaCategory::Barnsley,
                default_view: v(0.0, 0.0, 2.5, 3.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: true,
                default_is_julia: true,
                default_seed: (0.0, 0.4),
            },
            Self::Symbarn => FormulaMeta {
                id: self,
                shortname: "symbarn",
                display_name: "Symmetric Barnsley",
                category: FormulaCategory::Barnsley,
                default_view: v(0.0, 0.0, 8.0, 1.0),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: true,
                default_seed: (1.3, 1.3),
            },
            Self::Octo => FormulaMeta {
                id: self,
                shortname: "octo",
                display_name: "Octo",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 256.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: true,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Phoenix => FormulaMeta {
                id: self,
                shortname: "phoenix",
                display_name: "Phoenix",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 256.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: true,
                default_seed: (0.56667, -0.5),
            },
            Self::Magnet => FormulaMeta {
                id: self,
                shortname: "magnet",
                display_name: "Magnet 1",
                category: FormulaCategory::Classic,
                default_view: v(1.5, 0.0, 3.0, 4.4),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: true,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Magnet2 => FormulaMeta {
                id: self,
                shortname: "magnet2",
                display_name: "Magnet 2",
                category: FormulaCategory::Classic,
                default_view: v(1.0, 0.0, 3.0, 3.2),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: true,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Trice => FormulaMeta {
                id: self,
                shortname: "trice",
                display_name: "Triceratops",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 4.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Catseye => FormulaMeta {
                id: self,
                shortname: "catseye",
                display_name: "Catseye",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 4.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mbar => FormulaMeta {
                id: self,
                shortname: "mbar",
                display_name: "Mandelbar",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 3.5),
                default_bailout_sq: 256.0,
                smooth_degree: Some(2.0),
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mlambda => FormulaMeta {
                id: self,
                shortname: "mlambda",
                display_name: "Lambda",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 5.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: true,
                default_seed: (0.5, 0.0),
            },
            Self::Manowar => FormulaMeta {
                id: self,
                shortname: "manowar",
                display_name: "Manowar",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 256.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Spider => FormulaMeta {
                id: self,
                shortname: "spider",
                display_name: "Spider",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 4.5),
                default_bailout_sq: 256.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Beryl => FormulaMeta {
                id: self,
                shortname: "beryl",
                display_name: "Beryl",
                category: FormulaCategory::Classic,
                default_view: v(-0.6, 0.0, 2.0, 2.0),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: true,
                default_seed: (1.0, 0.0),
            },
            Self::Sier => FormulaMeta {
                id: self,
                shortname: "sier",
                display_name: "Sierpinski",
                category: FormulaCategory::Geometric,
                default_view: v(0.5, 0.43, 1.5, 1.0),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: true,
                default_seed: (0.5, 0.8660254),
            },
            Self::Goldsier => FormulaMeta {
                id: self,
                shortname: "goldsier",
                display_name: "Golden Sierpinski",
                category: FormulaCategory::Geometric,
                default_view: v(0.5, 0.43, 1.5, 1.0),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: true,
                default_seed: (0.5, 0.8660254),
            },
            Self::Carpet => FormulaMeta {
                id: self,
                shortname: "carpet",
                display_name: "Sierpinski Carpet",
                category: FormulaCategory::Geometric,
                default_view: v(0.5, 0.5, 1.5, 1.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: true,
                default_seed: (1.0, 1.0),
            },
            Self::Carpet4 => FormulaMeta {
                id: self,
                shortname: "carpet4",
                display_name: "Carpet 4",
                category: FormulaCategory::Geometric,
                default_view: v(0.5, 0.5, 1.5, 1.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: true,
                default_seed: (1.0, 1.0),
            },
            Self::Koch => FormulaMeta {
                id: self,
                shortname: "koch",
                display_name: "Koch Snowflake",
                category: FormulaCategory::Geometric,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Hornflake => FormulaMeta {
                id: self,
                shortname: "hornflake",
                display_name: "Hornflake",
                category: FormulaCategory::Geometric,
                default_view: v(-0.75, 0.0, 3.8756, 3.8756),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Circle7 => FormulaMeta {
                id: self,
                shortname: "circle7",
                display_name: "Circle 7",
                category: FormulaCategory::Geometric,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: true,
                default_seed: (0.0, 0.0),
            },
            Self::Clock => FormulaMeta {
                id: self,
                shortname: "clock",
                display_name: "Clock",
                category: FormulaCategory::Geometric,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: true,
                default_seed: (0.0, 0.0),
            },
        }
    }
}

/// Default viewport bounds for a formula.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct DefaultView {
    pub center_x: f64,
    pub center_y: f64,
    pub span_x: f64,
    pub span_y: f64,
}

impl DefaultView {
    pub fn to_viewport(self) -> Viewport {
        Viewport {
            center_x: BigFixed::from_f64(self.center_x, 2),
            center_y: BigFixed::from_f64(self.center_y, 2),
            span_x: self.span_x,
            span_y: self.span_y,
        }
    }
}

/// Static declarative metadata describing a built-in fractal formula.
#[derive(Clone, Copy, Debug)]
pub struct FormulaMeta {
    pub id: FormulaId,
    pub shortname: &'static str,
    pub display_name: &'static str,
    pub category: FormulaCategory,
    pub default_view: DefaultView,
    pub default_bailout_sq: f64,
    pub smooth_degree: Option<f64>,
    pub supports_perturbation: bool,
    pub supports_btrace: bool,
    pub supports_julia: bool,
    pub has_periodicity: bool,
    pub is_convergent: bool,
    pub is_implemented: bool,
    pub start_zero: bool,
    pub default_is_julia: bool,
    pub default_seed: (f64, f64),
}

impl FormulaMeta {
    /// Constructs the formula's default [`FractalMode`] matching XaoS's `formulas[]`.
    pub fn default_mode(self) -> FractalMode {
        if self.default_is_julia {
            FractalMode::Julia {
                seed_re: BigFixed::from_f64(self.default_seed.0, 2),
                seed_im: BigFixed::from_f64(self.default_seed.1, 2),
            }
        } else {
            FractalMode::Parameter
        }
    }
}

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
    pub formula: FormulaId,
    pub mode: FractalMode,
    pub plane: PlaneTransform,
    pub z0_offset: (f64, f64),
    pub bailout_sq: f64,
    pub max_iterations: u32,
    pub use_periodicity: bool,
}

impl Default for FractalSpec {
    fn default() -> Self {
        Self {
            formula: FormulaId::Mandel,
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
            formula: FormulaId::Mandel,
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
    pub fn for_formula(formula: FormulaId) -> Self {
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
    pub const fn meta(&self) -> FormulaMeta {
        self.formula.meta()
    }

    #[inline]
    pub fn symmetry(&self) -> SymmetrySpec {
        SymmetrySpec::for_spec(self)
    }

    /// Deep-zoom perturbation theory is enabled for `Mandel`, `Mandel3..9`, `Mbar`,
    /// and `BurningShip` in both Parameter and Julia modes on the `Mu` plane without `z0_offset`.
    #[inline]
    pub fn supports_perturbation(&self) -> bool {
        PerturbFormula::from_formula_id(self.formula).is_some()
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
                self.formula,
                FormulaId::Mandel
                    | FormulaId::Mandel3
                    | FormulaId::Mandel4
                    | FormulaId::Mandel5
                    | FormulaId::Mandel6
                    | FormulaId::Mandel9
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

/// Unified pixel evaluator allowing `zoom` and `btrace` to stay agnostic to whether
/// the current zoom depth uses standard `f64`, arbitrary-precision perturbation theory,
/// or exact analytic viewport rotation.
#[derive(Clone, Copy)]
pub enum PixelEvaluator<'a> {
    Standard {
        evaluator: FormulaEvaluator,
        origin_x: f64,
        origin_y: f64,
        plane: PlaneTransform,
    },
    Perturbation(PerturbationEvaluator<'a>),
    RotatedStandard {
        evaluator: FormulaEvaluator,
        origin_x: f64,
        origin_y: f64,
        plane: PlaneTransform,
        cos_a: f64,
        sin_a: f64,
    },
    RotatedPerturbation {
        inner: PerturbationEvaluator<'a>,
        cos_a: f64,
        sin_a: f64,
    },
}

impl<'a> PixelEvaluator<'a> {
    /// Wraps this evaluator with exact analytic rotation by `angle_rad` (composing if already rotated).
    #[inline]
    pub fn rotated(self, angle_rad: f64) -> Self {
        let (sin_a, cos_a) = angle_rad.sin_cos();
        match self {
            PixelEvaluator::Standard {
                evaluator,
                origin_x,
                origin_y,
                plane,
            } => PixelEvaluator::RotatedStandard {
                evaluator,
                origin_x,
                origin_y,
                plane,
                cos_a,
                sin_a,
            },
            PixelEvaluator::Perturbation(inner) => PixelEvaluator::RotatedPerturbation {
                inner,
                cos_a,
                sin_a,
            },
            PixelEvaluator::RotatedStandard {
                evaluator,
                origin_x,
                origin_y,
                plane,
                cos_a: c0,
                sin_a: s0,
            } => PixelEvaluator::RotatedStandard {
                evaluator,
                origin_x,
                origin_y,
                plane,
                cos_a: c0 * cos_a - s0 * sin_a,
                sin_a: s0 * cos_a + c0 * sin_a,
            },
            PixelEvaluator::RotatedPerturbation {
                inner,
                cos_a: c0,
                sin_a: s0,
            } => PixelEvaluator::RotatedPerturbation {
                inner,
                cos_a: c0 * cos_a - s0 * sin_a,
                sin_a: s0 * cos_a + c0 * sin_a,
            },
        }
    }

    #[inline(always)]
    fn pole_sample(evaluator: &FormulaEvaluator) -> FractalSample {
        if evaluator.is_convergent() {
            FractalSample::interior()
        } else {
            FractalSample::exterior_discrete(0)
        }
    }

    #[inline(always)]
    fn plane_jacobian_step(plane: PlaneTransform, cx: f64, cy: f64, base_step: f64) -> f64 {
        let eps = (base_step * 0.25).max(1e-7);
        if let (Some((p0x, p0y)), Some((p1x, p1y))) =
            (plane.apply(cx - eps, cy), plane.apply(cx + eps, cy))
        {
            let jac = ((p1x - p0x).hypot(p1y - p0y)) / (2.0 * eps);
            if jac.is_finite() && jac > 0.0 {
                return base_step * jac;
            }
        }
        base_step
    }

    #[inline(always)]
    fn rotate_xy(dx: f64, dy: f64, cos_a: f64, sin_a: f64) -> (f64, f64) {
        (dx * cos_a + dy * sin_a, -dx * sin_a + dy * cos_a)
    }

    #[inline]
    pub fn evaluate_sample(&self, dx: f64, dy: f64, check_periodicity: bool) -> FractalSample {
        match self {
            PixelEvaluator::Standard {
                evaluator,
                origin_x,
                origin_y,
                plane,
            } => {
                let cx = origin_x + dx;
                let cy = origin_y + dy;
                if *plane == PlaneTransform::Mu {
                    evaluator.evaluate_sample(cx, cy, check_periodicity)
                } else {
                    match plane.apply(cx, cy) {
                        Some((px, py)) => evaluator.evaluate_sample(px, py, check_periodicity),
                        None => Self::pole_sample(evaluator),
                    }
                }
            }
            PixelEvaluator::Perturbation(p) => p.evaluate_sample(dx, dy),
            PixelEvaluator::RotatedStandard {
                evaluator,
                origin_x,
                origin_y,
                plane,
                cos_a,
                sin_a,
            } => {
                let (rdx, rdy) = Self::rotate_xy(dx, dy, *cos_a, *sin_a);
                let cx = origin_x + rdx;
                let cy = origin_y + rdy;
                if *plane == PlaneTransform::Mu {
                    evaluator.evaluate_sample(cx, cy, check_periodicity)
                } else {
                    match plane.apply(cx, cy) {
                        Some((px, py)) => evaluator.evaluate_sample(px, py, check_periodicity),
                        None => Self::pole_sample(evaluator),
                    }
                }
            }
            PixelEvaluator::RotatedPerturbation { inner, cos_a, sin_a } => {
                let (rdx, rdy) = Self::rotate_xy(dx, dy, *cos_a, *sin_a);
                inner.evaluate_sample(rdx, rdy)
            }
        }
    }

    #[inline]
    pub fn evaluate_sample_with_aux(
        &self,
        dx: f64,
        dy: f64,
        check_periodicity: bool,
    ) -> (FractalSample, AuxSample) {
        match self {
            PixelEvaluator::Standard {
                evaluator,
                origin_x,
                origin_y,
                plane,
            } => {
                let cx = origin_x + dx;
                let cy = origin_y + dy;
                if *plane == PlaneTransform::Mu {
                    evaluator.evaluate_sample_with_aux(cx, cy, check_periodicity)
                } else {
                    match plane.apply(cx, cy) {
                        Some((px, py)) => {
                            evaluator.evaluate_sample_with_aux(px, py, check_periodicity)
                        }
                        None => (Self::pole_sample(evaluator), AuxSample::default()),
                    }
                }
            }
            PixelEvaluator::Perturbation(p) => p.evaluate_sample_with_aux(dx, dy),
            PixelEvaluator::RotatedStandard {
                evaluator,
                origin_x,
                origin_y,
                plane,
                cos_a,
                sin_a,
            } => {
                let (rdx, rdy) = Self::rotate_xy(dx, dy, *cos_a, *sin_a);
                let cx = origin_x + rdx;
                let cy = origin_y + rdy;
                if *plane == PlaneTransform::Mu {
                    evaluator.evaluate_sample_with_aux(cx, cy, check_periodicity)
                } else {
                    match plane.apply(cx, cy) {
                        Some((px, py)) => {
                            evaluator.evaluate_sample_with_aux(px, py, check_periodicity)
                        }
                        None => (Self::pole_sample(evaluator), AuxSample::default()),
                    }
                }
            }
            PixelEvaluator::RotatedPerturbation { inner, cos_a, sin_a } => {
                let (rdx, rdy) = Self::rotate_xy(dx, dy, *cos_a, *sin_a);
                inner.evaluate_sample_with_aux(rdx, rdy)
            }
        }
    }

    #[inline]
    pub fn evaluate_4_samples_with_aux(
        &self,
        dx: [f64; 4],
        dy: [f64; 4],
        check_periodicity: bool,
    ) -> [(FractalSample, AuxSample); 4] {
        match self {
            PixelEvaluator::Standard {
                evaluator,
                origin_x,
                origin_y,
                plane,
            } => {
                let cx = [
                    origin_x + dx[0],
                    origin_x + dx[1],
                    origin_x + dx[2],
                    origin_x + dx[3],
                ];
                let cy = [
                    origin_y + dy[0],
                    origin_y + dy[1],
                    origin_y + dy[2],
                    origin_y + dy[3],
                ];
                if *plane == PlaneTransform::Mu {
                    evaluator.evaluate_4_samples_with_aux(cx, cy, check_periodicity)
                } else {
                    let (px, py, valid) = plane.apply_4(cx, cy);
                    let mut out = evaluator.evaluate_4_samples_with_aux(px, py, check_periodicity);
                    for lane in 0..4 {
                        if !valid[lane] {
                            out[lane] = (Self::pole_sample(evaluator), AuxSample::default());
                        }
                    }
                    out
                }
            }
            PixelEvaluator::RotatedStandard {
                evaluator,
                origin_x,
                origin_y,
                plane,
                cos_a,
                sin_a,
            } => {
                let mut cx = [0.0; 4];
                let mut cy = [0.0; 4];
                for lane in 0..4 {
                    let (rdx, rdy) = Self::rotate_xy(dx[lane], dy[lane], *cos_a, *sin_a);
                    cx[lane] = origin_x + rdx;
                    cy[lane] = origin_y + rdy;
                }
                if *plane == PlaneTransform::Mu {
                    evaluator.evaluate_4_samples_with_aux(cx, cy, check_periodicity)
                } else {
                    let (px, py, valid) = plane.apply_4(cx, cy);
                    let mut out = evaluator.evaluate_4_samples_with_aux(px, py, check_periodicity);
                    for lane in 0..4 {
                        if !valid[lane] {
                            out[lane] = (Self::pole_sample(evaluator), AuxSample::default());
                        }
                    }
                    out
                }
            }
            PixelEvaluator::Perturbation(p) => [
                p.evaluate_sample_with_aux(dx[0], dy[0]),
                p.evaluate_sample_with_aux(dx[1], dy[1]),
                p.evaluate_sample_with_aux(dx[2], dy[2]),
                p.evaluate_sample_with_aux(dx[3], dy[3]),
            ],
            PixelEvaluator::RotatedPerturbation { inner, cos_a, sin_a } => {
                let mut out = [(FractalSample::interior(), AuxSample::default()); 4];
                for lane in 0..4 {
                    let (rdx, rdy) = Self::rotate_xy(dx[lane], dy[lane], *cos_a, *sin_a);
                    out[lane] = inner.evaluate_sample_with_aux(rdx, rdy);
                }
                out
            }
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
        match self {
            PixelEvaluator::Standard {
                evaluator,
                origin_x,
                origin_y,
                plane,
            } => {
                let cx = origin_x + dx;
                let cy = origin_y + dy;
                if *plane == PlaneTransform::Mu {
                    evaluator.evaluate_sample_with_de(cx, cy, check_periodicity, pixel_step)
                } else {
                    match plane.apply(cx, cy) {
                        Some((px, py)) => {
                            let step = Self::plane_jacobian_step(*plane, cx, cy, pixel_step);
                            evaluator.evaluate_sample_with_de(px, py, check_periodicity, step)
                        }
                        None => (Self::pole_sample(evaluator), AuxSample::default()),
                    }
                }
            }
            PixelEvaluator::Perturbation(p) => p.evaluate_sample_with_de(dx, dy, pixel_step),
            PixelEvaluator::RotatedStandard {
                evaluator,
                origin_x,
                origin_y,
                plane,
                cos_a,
                sin_a,
            } => {
                let (rdx, rdy) = Self::rotate_xy(dx, dy, *cos_a, *sin_a);
                let cx = origin_x + rdx;
                let cy = origin_y + rdy;
                if *plane == PlaneTransform::Mu {
                    evaluator.evaluate_sample_with_de(cx, cy, check_periodicity, pixel_step)
                } else {
                    match plane.apply(cx, cy) {
                        Some((px, py)) => {
                            let step = Self::plane_jacobian_step(*plane, cx, cy, pixel_step);
                            evaluator.evaluate_sample_with_de(px, py, check_periodicity, step)
                        }
                        None => (Self::pole_sample(evaluator), AuxSample::default()),
                    }
                }
            }
            PixelEvaluator::RotatedPerturbation { inner, cos_a, sin_a } => {
                let (rdx, rdy) = Self::rotate_xy(dx, dy, *cos_a, *sin_a);
                inner.evaluate_sample_with_de(rdx, rdy, pixel_step)
            }
        }
    }

    #[inline]
    pub fn evaluate_4_samples(
        &self,
        dx: [f64; 4],
        dy: [f64; 4],
        check_periodicity: bool,
    ) -> [FractalSample; 4] {
        match self {
            PixelEvaluator::Standard {
                evaluator,
                origin_x,
                origin_y,
                plane,
            } => {
                let cx = [
                    origin_x + dx[0],
                    origin_x + dx[1],
                    origin_x + dx[2],
                    origin_x + dx[3],
                ];
                let cy = [
                    origin_y + dy[0],
                    origin_y + dy[1],
                    origin_y + dy[2],
                    origin_y + dy[3],
                ];
                if *plane == PlaneTransform::Mu {
                    evaluator.evaluate_4_samples(cx, cy, check_periodicity)
                } else {
                    let (px, py, valid) = plane.apply_4(cx, cy);
                    let mut out = evaluator.evaluate_4_samples(px, py, check_periodicity);
                    for lane in 0..4 {
                        if !valid[lane] {
                            out[lane] = Self::pole_sample(evaluator);
                        }
                    }
                    out
                }
            }
            PixelEvaluator::Perturbation(p) => p.evaluate_4_samples(dx, dy),
            PixelEvaluator::RotatedStandard {
                evaluator,
                origin_x,
                origin_y,
                plane,
                cos_a,
                sin_a,
            } => {
                let mut cx = [0.0; 4];
                let mut cy = [0.0; 4];
                for lane in 0..4 {
                    let (rdx, rdy) = Self::rotate_xy(dx[lane], dy[lane], *cos_a, *sin_a);
                    cx[lane] = origin_x + rdx;
                    cy[lane] = origin_y + rdy;
                }
                if *plane == PlaneTransform::Mu {
                    evaluator.evaluate_4_samples(cx, cy, check_periodicity)
                } else {
                    let (px, py, valid) = plane.apply_4(cx, cy);
                    let mut out = evaluator.evaluate_4_samples(px, py, check_periodicity);
                    for lane in 0..4 {
                        if !valid[lane] {
                            out[lane] = Self::pole_sample(evaluator);
                        }
                    }
                    out
                }
            }
            PixelEvaluator::RotatedPerturbation { inner, cos_a, sin_a } => {
                let mut rdx = [0.0; 4];
                let mut rdy = [0.0; 4];
                for lane in 0..4 {
                    let (rx, ry) = Self::rotate_xy(dx[lane], dy[lane], *cos_a, *sin_a);
                    rdx[lane] = rx;
                    rdy[lane] = ry;
                }
                inner.evaluate_4_samples(rdx, rdy)
            }
        }
    }
}
