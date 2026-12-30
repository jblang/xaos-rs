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

//! The built-in formulas: their names, groups, default views, bailouts and abilities.

use super::FractalMode;
use crate::bigfixed::BigFixed;
use crate::viewport::Viewport;

/// The groups of formulas in the gallery. The number keys step through them.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum FormulaCategory {
    /// `z^n + c`.
    Powers,
    /// Other quadratic formulas.
    Variants,
    /// Each step also uses a value that an earlier one left, besides `z`.
    Memory,
    Magnet,
    Other,
    Newton,
    Sierpinski,
    Barnsley,
    /// Snowflakes and circles.
    Shapes,
    /// Written by the user. Holds no built-in formula, so it is not in [`Self::ALL`].
    User,
}

impl FormulaCategory {
    /// In the order of the number keys `1` to `9`.
    pub const ALL: [FormulaCategory; 9] = [
        Self::Powers,
        Self::Variants,
        Self::Memory,
        Self::Magnet,
        Self::Other,
        Self::Newton,
        Self::Sierpinski,
        Self::Barnsley,
        Self::Shapes,
    ];

    pub const fn id(self) -> &'static str {
        match self {
            Self::Powers => "powers",
            Self::Variants => "variants",
            Self::Memory => "memory",
            Self::Magnet => "magnet",
            Self::Other => "other",
            Self::Newton => "newton",
            Self::Sierpinski => "sierpinski",
            Self::Barnsley => "barnsley",
            Self::Shapes => "shapes",
            Self::User => "user",
        }
    }

    pub const fn display_name(self) -> &'static str {
        match self {
            Self::Powers => "Mandelbrot Powers",
            Self::Variants => "Mandelbrot Variants",
            Self::Memory => "Memory",
            Self::Magnet => "Magnet",
            Self::Other => "Other",
            Self::Newton => "Newton",
            Self::Sierpinski => "Sierpinski",
            Self::Barnsley => "Barnsley",
            Self::Shapes => "Snowflakes & Circles",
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
    /// By category, in the order of [`FormulaCategory::ALL`].
    pub const ALL: [FormulaId; 32] = [
        Self::Mandel,
        Self::Mandel3,
        Self::Mandel4,
        Self::Mandel5,
        Self::Mandel6,
        Self::Mandel9,
        Self::Mbar,
        Self::BurningShip,
        Self::Mlambda,
        Self::Trice,
        Self::Phoenix,
        Self::Manowar,
        Self::Spider,
        Self::Octo,
        Self::Magnet,
        Self::Magnet2,
        Self::Catseye,
        Self::Beryl,
        Self::Newton,
        Self::Newton4,
        Self::Sier,
        Self::Goldsier,
        Self::Carpet,
        Self::Carpet4,
        Self::Barnsley,
        Self::Barnsley2,
        Self::Barnsley3,
        Self::Symbarn,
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
        match self {
            Self::Mandel => FormulaMeta {
                default_view: v(-0.75, 0.0, 2.5, 2.5),
                ..MULTIBROT.named("mandel", "Mandelbrot")
            },
            Self::Mandel3 => MULTIBROT.named("mandel3", "Mandelbrot³"),
            Self::Mandel4 => MULTIBROT.named("mandel4", "Mandelbrot⁴"),
            Self::Mandel5 => MULTIBROT.named("mandel5", "Mandelbrot⁵"),
            Self::Mandel6 => MULTIBROT.named("mandel6", "Mandelbrot⁶"),
            // Added to XaoS by Zoltán Kovács.
            Self::Mandel9 => MULTIBROT.named("mandel9", "Mandelbrot⁹"),
            Self::BurningShip => FormulaMeta {
                category: FormulaCategory::Variants,
                default_view: v(-0.4, -0.5, 3.2, 3.2),
                ..MULTIBROT.named("burningship", "Burning Ship")
            },
            Self::Newton => NEWTON.named("newton", "Newton (z³ - 1)"),
            // Added to XaoS by Andreas Madritsch.
            Self::Newton4 => NEWTON.named("newton4", "Newton (z⁴ - 1)"),
            Self::Barnsley => FormulaMeta {
                default_seed: (-0.6, 1.1),
                ..BARNSLEY.named("barnsley", "Barnsley 1")
            },
            // Added to XaoS by Andreas Madritsch.
            Self::Barnsley2 => FormulaMeta {
                default_view: v(0.0, 0.0, 2.5, 5.5),
                default_seed: (-0.6, 1.1),
                ..BARNSLEY.named("barnsley2", "Barnsley 2")
            },
            // Added to XaoS by Árpád Fekete.
            Self::Barnsley3 => FormulaMeta {
                default_view: v(0.0, 0.0, 2.5, 3.5),
                default_seed: (0.0, 0.4),
                ..BARNSLEY.named("barnsley3", "Barnsley 3")
            },
            // Added to XaoS by Árpád Fekete.
            Self::Symbarn => FormulaMeta {
                default_view: v(0.0, 0.0, 8.0, 1.0),
                start_zero: false,
                default_seed: (1.3, 1.3),
                ..BARNSLEY.named("symbarn", "Symmetric Barnsley")
            },
            Self::Octo => FormulaMeta {
                category: FormulaCategory::Memory,
                start_zero: true,
                ..CLASSIC.named("octo", "Octo")
            },
            Self::Phoenix => FormulaMeta {
                category: FormulaCategory::Memory,
                has_periodicity: true,
                default_is_julia: true,
                default_seed: (0.56667, -0.5),
                ..CLASSIC.named("phoenix", "Phoenix")
            },
            Self::Magnet => FormulaMeta {
                category: FormulaCategory::Magnet,
                default_view: v(1.5, 0.0, 3.0, 4.4),
                has_periodicity: true,
                start_zero: true,
                ..CLASSIC.named("magnet", "Magnet 1")
            },
            // Added to XaoS by Andreas Madritsch.
            Self::Magnet2 => FormulaMeta {
                category: FormulaCategory::Magnet,
                default_view: v(1.0, 0.0, 3.0, 3.2),
                has_periodicity: true,
                start_zero: true,
                ..CLASSIC.named("magnet2", "Magnet 2")
            },
            // Added to XaoS by Árpád Fekete.
            Self::Trice => FormulaMeta {
                category: FormulaCategory::Variants,
                default_view: v(0.0, 0.0, 2.5, 4.5),
                has_periodicity: true,
                ..CLASSIC.named("trice", "Triceratops")
            },
            // Added to XaoS by Árpád Fekete.
            Self::Catseye => FormulaMeta {
                default_view: v(0.0, 0.0, 2.5, 4.5),
                has_periodicity: true,
                ..CLASSIC.named("catseye", "Catseye")
            },
            // Added to XaoS by Árpád Fekete.
            Self::Mbar => FormulaMeta {
                category: FormulaCategory::Variants,
                default_view: v(0.0, 0.0, 2.5, 3.5),
                supports_perturbation: true,
                has_periodicity: true,
                ..CLASSIC.named("mbar", "Mandelbar")
            },
            // Added to XaoS by Árpád Fekete, from Fractint.
            Self::Mlambda => FormulaMeta {
                category: FormulaCategory::Variants,
                default_view: v(0.0, 0.0, 2.5, 5.5),
                default_is_julia: true,
                default_seed: (0.5, 0.0),
                ..CLASSIC.named("mlambda", "Lambda")
            },
            // Added to XaoS by Árpád Fekete, from Fractint.
            Self::Manowar => FormulaMeta {
                category: FormulaCategory::Memory,
                ..CLASSIC.named("manowar", "Manowar")
            },
            // Added to XaoS by Árpád Fekete, from Fractint.
            Self::Spider => FormulaMeta {
                category: FormulaCategory::Memory,
                default_view: v(0.0, 0.0, 2.5, 4.5),
                ..CLASSIC.named("spider", "Spider")
            },
            // Added to XaoS by Samuel Bizien.
            Self::Beryl => FormulaMeta {
                default_view: v(-0.6, 0.0, 2.0, 2.0),
                default_is_julia: true,
                default_seed: (1.0, 0.0),
                ..CLASSIC.named("beryl", "Beryl")
            },
            // Added to XaoS by Árpád Fekete, with the method from Fractint.
            Self::Sier => FormulaMeta {
                category: FormulaCategory::Sierpinski,
                default_view: v(0.5, 0.43, 1.5, 1.0),
                default_seed: (0.5, 0.8660254),
                ..GEOMETRIC.named("sier", "Sierpinski")
            },
            // Added to XaoS by Árpád Fekete.
            Self::Goldsier => FormulaMeta {
                category: FormulaCategory::Sierpinski,
                default_view: v(0.5, 0.43, 1.5, 1.0),
                default_seed: (0.5, 0.8660254),
                ..GEOMETRIC.named("goldsier", "Golden Sierpinski")
            },
            // Added to XaoS by Árpád Fekete, with the method from Fractint.
            Self::Carpet => FormulaMeta {
                category: FormulaCategory::Sierpinski,
                default_view: v(0.5, 0.5, 1.5, 1.5),
                default_seed: (1.0, 1.0),
                ..GEOMETRIC.named("carpet", "Sierpinski Carpet")
            },
            // Added to XaoS by Zoltán Kovács, based on Árpád Fekete's carpet.
            Self::Carpet4 => FormulaMeta {
                category: FormulaCategory::Sierpinski,
                default_view: v(0.5, 0.5, 1.5, 1.5),
                default_seed: (1.0, 1.0),
                ..GEOMETRIC.named("carpet4", "Carpet 4")
            },
            // Added to XaoS by Árpád Fekete, with the method from Fractint.
            Self::Koch => FormulaMeta {
                default_is_julia: false,
                ..GEOMETRIC.named("koch", "Koch Snowflake")
            },
            // Added to XaoS by Zoltán Kovács.
            Self::Hornflake => FormulaMeta {
                default_view: v(-0.75, 0.0, 3.8756, 3.8756),
                default_is_julia: false,
                ..GEOMETRIC.named("hornflake", "Hornflake")
            },
            // Added to XaoS by Árpád Fekete.
            Self::Circle7 => GEOMETRIC.named("circle7", "Circle 7"),
            // Added to XaoS by prrt714.
            Self::Clock => GEOMETRIC.named("clock", "Clock"),
        }
    }
}

/// The values that most formulas of a group share. [`FormulaId::meta`] lists only what differs.
const CLASSIC: FormulaMeta = FormulaMeta {
    shortname: "",
    display_name: "",
    category: FormulaCategory::Other,
    default_view: v(0.0, 0.0, 2.5, 2.5),
    default_bailout_sq: 4.0,
    supports_perturbation: false,
    supports_julia: true,
    has_periodicity: false,
    is_convergent: false,
    start_zero: false,
    default_is_julia: false,
    default_seed: (0.0, 0.0),
};

const MULTIBROT: FormulaMeta = FormulaMeta {
    category: FormulaCategory::Powers,
    supports_perturbation: true,
    has_periodicity: true,
    ..CLASSIC
};

const NEWTON: FormulaMeta = FormulaMeta {
    category: FormulaCategory::Newton,
    supports_julia: false,
    is_convergent: true,
    start_zero: true,
    default_seed: (1.019950220204832, 0.0),
    ..CLASSIC
};

const BARNSLEY: FormulaMeta = FormulaMeta {
    category: FormulaCategory::Barnsley,
    start_zero: true,
    default_is_julia: true,
    ..CLASSIC
};

const GEOMETRIC: FormulaMeta = FormulaMeta {
    category: FormulaCategory::Shapes,
    supports_julia: false,
    default_is_julia: true,
    ..CLASSIC
};

const fn v(center_x: f64, center_y: f64, span_x: f64, span_y: f64) -> DefaultView {
    DefaultView {
        center_x,
        center_y,
        span_x,
        span_y,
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
    pub supports_julia: bool,
    pub has_periodicity: bool,
    pub is_convergent: bool,
    pub start_zero: bool,
    pub default_is_julia: bool,
    pub default_seed: (f64, f64),
}

impl FormulaMeta {
    const fn named(self, shortname: &'static str, display_name: &'static str) -> Self {
        Self {
            shortname,
            display_name,
            ..self
        }
    }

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
