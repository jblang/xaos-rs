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

//! The built-in formulas: their names, groups, default views, bailouts and abilities.

use super::FractalMode;
use crate::bigfixed::BigFixed;
use crate::viewport::Viewport;

/// Logical grouping for the formula gallery.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum FormulaCategory {
    Multibrot,
    Newton,
    Barnsley,
    Classic,
    Geometric,
    /// Written by the user. Holds no built-in formula, so it is not in [`Self::ALL`].
    User,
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
            Self::User => "User",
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
                shortname: "mandel",
                display_name: "Mandelbrot",
                category: FormulaCategory::Multibrot,
                default_view: v(-0.75, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mandel3 => FormulaMeta {
                shortname: "mandel3",
                display_name: "Mandelbrot³",
                category: FormulaCategory::Multibrot,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mandel4 => FormulaMeta {
                shortname: "mandel4",
                display_name: "Mandelbrot⁴",
                category: FormulaCategory::Multibrot,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mandel5 => FormulaMeta {
                shortname: "mandel5",
                display_name: "Mandelbrot⁵",
                category: FormulaCategory::Multibrot,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mandel6 => FormulaMeta {
                shortname: "mandel6",
                display_name: "Mandelbrot⁶",
                category: FormulaCategory::Multibrot,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mandel9 => FormulaMeta {
                shortname: "mandel9",
                display_name: "Mandelbrot⁹",
                category: FormulaCategory::Multibrot,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::BurningShip => FormulaMeta {
                shortname: "burningship",
                display_name: "Burning Ship",
                category: FormulaCategory::Multibrot,
                default_view: v(-0.4, -0.5, 3.2, 3.2),
                default_bailout_sq: 4.0,
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Newton => FormulaMeta {
                shortname: "newton",
                display_name: "Newton (z³ - 1)",
                category: FormulaCategory::Newton,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: true,
                start_zero: true,
                default_is_julia: false,
                default_seed: (1.019950220204832, 0.0),
            },
            Self::Newton4 => FormulaMeta {
                shortname: "newton4",
                display_name: "Newton (z⁴ - 1)",
                category: FormulaCategory::Newton,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: true,
                start_zero: true,
                default_is_julia: false,
                default_seed: (1.019950220204832, 0.0),
            },
            Self::Barnsley => FormulaMeta {
                shortname: "barnsley",
                display_name: "Barnsley 1",
                category: FormulaCategory::Barnsley,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                start_zero: true,
                default_is_julia: true,
                default_seed: (-0.6, 1.1),
            },
            Self::Barnsley2 => FormulaMeta {
                shortname: "barnsley2",
                display_name: "Barnsley 2",
                category: FormulaCategory::Barnsley,
                default_view: v(0.0, 0.0, 2.5, 5.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                start_zero: true,
                default_is_julia: true,
                default_seed: (-0.6, 1.1),
            },
            Self::Barnsley3 => FormulaMeta {
                shortname: "barnsley3",
                display_name: "Barnsley 3",
                category: FormulaCategory::Barnsley,
                default_view: v(0.0, 0.0, 2.5, 3.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                start_zero: true,
                default_is_julia: true,
                default_seed: (0.0, 0.4),
            },
            Self::Symbarn => FormulaMeta {
                shortname: "symbarn",
                display_name: "Symmetric Barnsley",
                category: FormulaCategory::Barnsley,
                default_view: v(0.0, 0.0, 8.0, 1.0),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: true,
                default_seed: (1.3, 1.3),
            },
            Self::Octo => FormulaMeta {
                shortname: "octo",
                display_name: "Octo",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                start_zero: true,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Phoenix => FormulaMeta {
                shortname: "phoenix",
                display_name: "Phoenix",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: false,
                default_is_julia: true,
                default_seed: (0.56667, -0.5),
            },
            Self::Magnet => FormulaMeta {
                shortname: "magnet",
                display_name: "Magnet 1",
                category: FormulaCategory::Classic,
                default_view: v(1.5, 0.0, 3.0, 4.4),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: true,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Magnet2 => FormulaMeta {
                shortname: "magnet2",
                display_name: "Magnet 2",
                category: FormulaCategory::Classic,
                default_view: v(1.0, 0.0, 3.0, 3.2),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: true,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Trice => FormulaMeta {
                shortname: "trice",
                display_name: "Triceratops",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 4.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Catseye => FormulaMeta {
                shortname: "catseye",
                display_name: "Catseye",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 4.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mbar => FormulaMeta {
                shortname: "mbar",
                display_name: "Mandelbar",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 3.5),
                default_bailout_sq: 4.0,
                supports_perturbation: true,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: true,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Mlambda => FormulaMeta {
                shortname: "mlambda",
                display_name: "Lambda",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 5.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: true,
                default_seed: (0.5, 0.0),
            },
            Self::Manowar => FormulaMeta {
                shortname: "manowar",
                display_name: "Manowar",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Spider => FormulaMeta {
                shortname: "spider",
                display_name: "Spider",
                category: FormulaCategory::Classic,
                default_view: v(0.0, 0.0, 2.5, 4.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Beryl => FormulaMeta {
                shortname: "beryl",
                display_name: "Beryl",
                category: FormulaCategory::Classic,
                default_view: v(-0.6, 0.0, 2.0, 2.0),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: true,
                supports_julia: true,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: true,
                default_seed: (1.0, 0.0),
            },
            Self::Sier => FormulaMeta {
                shortname: "sier",
                display_name: "Sierpinski",
                category: FormulaCategory::Geometric,
                default_view: v(0.5, 0.43, 1.5, 1.0),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: true,
                default_seed: (0.5, 0.8660254),
            },
            Self::Goldsier => FormulaMeta {
                shortname: "goldsier",
                display_name: "Golden Sierpinski",
                category: FormulaCategory::Geometric,
                default_view: v(0.5, 0.43, 1.5, 1.0),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: true,
                default_seed: (0.5, 0.8660254),
            },
            Self::Carpet => FormulaMeta {
                shortname: "carpet",
                display_name: "Sierpinski Carpet",
                category: FormulaCategory::Geometric,
                default_view: v(0.5, 0.5, 1.5, 1.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: true,
                default_seed: (1.0, 1.0),
            },
            Self::Carpet4 => FormulaMeta {
                shortname: "carpet4",
                display_name: "Carpet 4",
                category: FormulaCategory::Geometric,
                default_view: v(0.5, 0.5, 1.5, 1.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: true,
                default_seed: (1.0, 1.0),
            },
            Self::Koch => FormulaMeta {
                shortname: "koch",
                display_name: "Koch Snowflake",
                category: FormulaCategory::Geometric,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Hornflake => FormulaMeta {
                shortname: "hornflake",
                display_name: "Hornflake",
                category: FormulaCategory::Geometric,
                default_view: v(-0.75, 0.0, 3.8756, 3.8756),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
            Self::Circle7 => FormulaMeta {
                shortname: "circle7",
                display_name: "Circle 7",
                category: FormulaCategory::Geometric,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
                start_zero: false,
                default_is_julia: true,
                default_seed: (0.0, 0.0),
            },
            Self::Clock => FormulaMeta {
                shortname: "clock",
                display_name: "Clock",
                category: FormulaCategory::Geometric,
                default_view: v(0.0, 0.0, 2.5, 2.5),
                default_bailout_sq: 4.0,
                supports_perturbation: false,
                supports_btrace: false,
                supports_julia: false,
                has_periodicity: false,
                is_convergent: false,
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

/// Static declarative metadata describing a fractal formula.
#[derive(Clone, Copy, Debug)]
pub struct FormulaMeta {
    pub shortname: &'static str,
    pub display_name: &'static str,
    pub category: FormulaCategory,
    pub default_view: DefaultView,
    pub default_bailout_sq: f64,
    pub supports_perturbation: bool,
    pub supports_btrace: bool,
    pub supports_julia: bool,
    pub has_periodicity: bool,
    pub is_convergent: bool,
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
