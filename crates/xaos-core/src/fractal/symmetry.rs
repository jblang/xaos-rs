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
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/fractal.cpp
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Declarative symmetry rules driving dynamic-programming row/column mirroring
//! and boundary-tracing symmetry halving.

use crate::fractal::{Formula, FormulaId, FractalMode, FractalSpec};
use crate::viewport::ComplexRect;

/// Active mirror and point-reflection symmetries for a given [`FractalSpec`].
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct SymmetrySpec {
    /// Horizontal reflection line `y = y0` (mirrors rows across `y0`).
    pub x_axis: Option<f64>,
    /// Vertical reflection line `x = x0` (mirrors columns across `x0`).
    pub y_axis: Option<f64>,
    /// 180° origin point reflection around `(x0, y0)`.
    pub origin_point: Option<(f64, f64)>,
}

impl SymmetrySpec {
    pub const NONE: Self = Self {
        x_axis: None,
        y_axis: None,
        origin_point: None,
    };

    pub const REAL_AXIS: Self = Self {
        x_axis: Some(0.0),
        y_axis: None,
        origin_point: None,
    };

    /// Computes valid geometric symmetries for `spec`.
    pub fn for_spec(spec: &FractalSpec) -> Self {
        let zero_z0_im = spec.z0_offset.1 == 0.0;
        let zero_z0 = spec.z0_offset == (0.0, 0.0);

        let formula = match &spec.formula {
            Formula::BuiltIn(id) => *id,
            Formula::User(f) => {
                let seed_is_real = match &spec.mode {
                    FractalMode::Parameter => true,
                    FractalMode::Julia { seed_im, .. } => seed_im.is_zero(),
                };
                let mirrors = f.mirrors()
                    && seed_is_real
                    && zero_z0_im
                    && spec.plane.preserves_real_axis_symmetry();
                return if mirrors { Self::REAL_AXIS } else { Self::NONE };
            }
        };

        match &spec.mode {
            FractalMode::Parameter => match formula {
                FormulaId::Mandel
                | FormulaId::Mandel4
                | FormulaId::Mandel6
                | FormulaId::Newton
                | FormulaId::Magnet
                | FormulaId::Magnet2
                | FormulaId::Trice
                | FormulaId::Mbar
                | FormulaId::Manowar
                | FormulaId::Spider
                | FormulaId::Hornflake => {
                    if zero_z0_im && spec.plane.preserves_real_axis_symmetry() {
                        Self::REAL_AXIS
                    } else {
                        Self::NONE
                    }
                }
                FormulaId::Mandel3
                | FormulaId::Mandel5
                | FormulaId::Mandel9
                | FormulaId::Newton4
                | FormulaId::Octo
                | FormulaId::Catseye => {
                    if !zero_z0_im {
                        Self::NONE
                    } else {
                        let x_axis = spec.plane.preserves_real_axis_symmetry().then_some(0.0);
                        let y_axis =
                            (zero_z0 && spec.plane.preserves_imag_axis_symmetry()).then_some(0.0);
                        let origin_point =
                            (zero_z0 && spec.plane.preserves_origin_symmetry()).then_some((0.0, 0.0));
                        Self {
                            x_axis,
                            y_axis,
                            origin_point,
                        }
                    }
                }
                _ => Self::NONE,
            },
            FractalMode::Julia { seed_re, seed_im } => {
                let seed_is_real = seed_im.is_zero();
                let seed_is_imag = seed_re.is_zero();
                match formula {
                    FormulaId::Mandel | FormulaId::Mandel4 | FormulaId::Mandel6 => {
                        let x_axis = (seed_is_real
                            && zero_z0_im
                            && spec.plane.preserves_real_axis_symmetry())
                        .then_some(0.0);
                        let origin_point = (zero_z0 && spec.plane.preserves_origin_symmetry())
                            .then_some((0.0, 0.0));
                        Self {
                            x_axis,
                            y_axis: None,
                            origin_point,
                        }
                    }
                    FormulaId::Mandel3 | FormulaId::Mandel5 | FormulaId::Mandel9 => {
                        let x_axis = (seed_is_real
                            && zero_z0_im
                            && spec.plane.preserves_real_axis_symmetry())
                        .then_some(0.0);
                        let y_axis = (seed_is_imag
                            && zero_z0
                            && spec.plane.preserves_imag_axis_symmetry())
                        .then_some(0.0);
                        let origin_point = (seed_is_real
                            && seed_is_imag
                            && zero_z0
                            && spec.plane.preserves_origin_symmetry())
                        .then_some((0.0, 0.0));
                        Self {
                            x_axis,
                            y_axis,
                            origin_point,
                        }
                    }
                    FormulaId::Phoenix => {
                        if spec.plane.preserves_real_axis_symmetry() {
                            Self::REAL_AXIS
                        } else {
                            Self::NONE
                        }
                    }
                    FormulaId::Mlambda
                    | FormulaId::Mbar
                    | FormulaId::Trice
                    | FormulaId::Manowar
                    | FormulaId::Spider
                    | FormulaId::Magnet
                    | FormulaId::Magnet2
                    | FormulaId::Newton
                    | FormulaId::Newton4 => {
                        if seed_is_real && spec.plane.preserves_real_axis_symmetry() {
                            Self::REAL_AXIS
                        } else {
                            Self::NONE
                        }
                    }
                    FormulaId::Circle7 | FormulaId::Clock => {
                        if spec.plane == crate::fractal::PlaneTransform::Mu {
                            Self {
                                x_axis: Some(0.0),
                                y_axis: Some(0.0),
                                origin_point: None,
                            }
                        } else {
                            Self::NONE
                        }
                    }
                    _ => Self::NONE,
                }
            }
        }
    }

    /// Returns the relative offset to the horizontal reflection line `y = y0` when
    /// within the DP search window, or `None` if disabled/out of range.
    #[inline]
    pub fn row_mirror_offset(&self, rect: &ComplexRect) -> Option<f64> {
        let sym_y = self.x_axis?;
        let delta = sym_y - rect.origin_y.to_f64();
        (delta.abs() <= rect.half_height * 2.0).then_some(delta)
    }

    /// Returns the relative offset to the vertical reflection line `x = x0` when
    /// within the DP search window, or `None` if disabled/out of range.
    #[inline]
    pub fn col_mirror_offset(&self, rect: &ComplexRect) -> Option<f64> {
        let sym_x = self.y_axis?;
        let delta = sym_x - rect.origin_x.to_f64();
        (delta.abs() <= rect.half_width * 2.0).then_some(delta)
    }

    /// Returns `true` when `rect` is centered exactly on the horizontal reflection line
    /// so boundary tracing can mirror the bottom half from the top half.
    #[inline]
    pub fn btrace_exact_y_symmetry(&self, rect: &ComplexRect) -> bool {
        self.x_axis.is_some_and(|sym_y| {
            if sym_y == 0.0 {
                rect.origin_y.is_zero()
            } else {
                rect.origin_y.to_f64() == sym_y
            }
        })
    }
}
