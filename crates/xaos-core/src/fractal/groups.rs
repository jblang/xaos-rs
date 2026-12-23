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

//! Evaluation in groups of up to eight points.
//!
//! The built-in kernels work on four points. User formulas made of arithmetic run faster on
//! eight, because the interpreter then spreads its overhead over more points. The group size
//! never changes a sample of a user formula.

use crate::palette::{AuxSample, FractalSample};

use super::kernels::{FormulaEvaluator, UserKernel};
use super::plane::PlaneTransform;
use super::PixelEvaluator;

/// A user formula, its input for eight points, and whether each point is valid.
type UserPoints<'e, 'a> = (&'e UserKernel<'a>, [f64; 8], [f64; 8], [bool; 8]);

impl<'a> PixelEvaluator<'a> {
    /// The most points worth evaluating together: four or eight.
    #[inline]
    pub fn lanes(&self) -> usize {
        match self {
            Self::Standard {
                evaluator: FormulaEvaluator::User(kernel),
                ..
            }
            | Self::RotatedStandard {
                evaluator: FormulaEvaluator::User(kernel),
                ..
            } => kernel.lanes(),
            Self::Standard {
                evaluator: FormulaEvaluator::MandelFast(_),
                plane: PlaneTransform::Mu,
                ..
            } if cfg!(target_arch = "aarch64") => 8,
            _ => 4,
        }
    }

    /// True for user formulas. Their samples never depend on `check_periodicity` or on the
    /// points evaluated with them, so callers can group points freely.
    #[inline]
    pub fn is_user_formula(&self) -> bool {
        matches!(
            self,
            Self::Standard {
                evaluator: FormulaEvaluator::User(_),
                ..
            } | Self::RotatedStandard {
                evaluator: FormulaEvaluator::User(_),
                ..
            }
        )
    }

    #[inline]
    fn user_points(&self, dx: [f64; 8], dy: [f64; 8]) -> Option<UserPoints<'_, 'a>> {
        let (kernel, origin_x, origin_y, plane, rotation) = match self {
            Self::Standard {
                evaluator: FormulaEvaluator::User(kernel),
                origin_x,
                origin_y,
                plane,
            } => (kernel, origin_x, origin_y, plane, None),
            Self::RotatedStandard {
                evaluator: FormulaEvaluator::User(kernel),
                origin_x,
                origin_y,
                plane,
                cos_a,
                sin_a,
            } => (kernel, origin_x, origin_y, plane, Some((*cos_a, *sin_a))),
            _ => return None,
        };
        let (mut x, mut y, mut valid) = (dx, dy, [true; 8]);
        for lane in 0..8 {
            if let Some((cos_a, sin_a)) = rotation {
                (x[lane], y[lane]) = Self::rotate_xy(x[lane], y[lane], cos_a, sin_a);
            }
            x[lane] += origin_x;
            y[lane] += origin_y;
            if *plane != PlaneTransform::Mu {
                let point = plane.apply(x[lane], y[lane]);
                valid[lane] = point.is_some();
                (x[lane], y[lane]) = point.unwrap_or_default();
            }
        }
        Some((kernel, x, y, valid))
    }

    /// Evaluates eight points. Faster than two groups of four only if [`Self::lanes`] is 8.
    pub fn evaluate_8_samples(
        &self,
        dx: [f64; 8],
        dy: [f64; 8],
        check_periodicity: bool,
    ) -> [FractalSample; 8] {
        if let Self::Standard {
            evaluator: FormulaEvaluator::MandelFast(kernel),
            origin_x,
            origin_y,
            plane: PlaneTransform::Mu,
        } = self
        {
            return kernel.evaluate_8_samples(
                dx.map(|x| origin_x + x),
                dy.map(|y| origin_y + y),
                check_periodicity,
            );
        }
        let Some((kernel, x, y, valid)) = self.user_points(dx, dy) else {
            return in_fours(dx, dy, |x, y| {
                self.evaluate_4_samples(x, y, check_periodicity)
            });
        };
        let mut out = kernel.evaluate(x, y, check_periodicity);
        for lane in 0..8 {
            if !valid[lane] {
                out[lane] = FractalSample::exterior_discrete(0);
            }
        }
        out
    }

    pub fn evaluate_8_samples_with_aux(
        &self,
        dx: [f64; 8],
        dy: [f64; 8],
        check_periodicity: bool,
    ) -> [(FractalSample, AuxSample); 8] {
        let Some((kernel, x, y, valid)) = self.user_points(dx, dy) else {
            return in_fours(dx, dy, |x, y| {
                self.evaluate_4_samples_with_aux(x, y, check_periodicity)
            });
        };
        let mut out = kernel.evaluate_with_aux(x, y, check_periodicity);
        for lane in 0..8 {
            if !valid[lane] {
                out[lane] = (FractalSample::exterior_discrete(0), AuxSample::default());
            }
        }
        out
    }

    /// Evaluates `len` points of a row, where `dx` gives the position of each, and passes
    /// each index and result to `emit`.
    #[inline]
    pub fn evaluate_row(
        &self,
        len: usize,
        dx: impl Fn(usize) -> f64,
        dy: f64,
        check_periodicity: bool,
        emit: impl FnMut(usize, FractalSample),
    ) {
        in_groups(
            len,
            self.lanes(),
            dx,
            |x| self.evaluate_8_samples(x, [dy; 8], check_periodicity),
            |x| self.evaluate_4_samples(x, [dy; 4], check_periodicity),
            |x| self.evaluate_sample(x, dy, check_periodicity),
            emit,
        );
    }

    /// [`Self::evaluate_row`] with auxiliary data.
    #[inline]
    pub fn evaluate_row_with_aux(
        &self,
        len: usize,
        dx: impl Fn(usize) -> f64,
        dy: f64,
        check_periodicity: bool,
        emit: impl FnMut(usize, (FractalSample, AuxSample)),
    ) {
        in_groups(
            len,
            self.lanes(),
            dx,
            |x| self.evaluate_8_samples_with_aux(x, [dy; 8], check_periodicity),
            |x| self.evaluate_4_samples_with_aux(x, [dy; 4], check_periodicity),
            |x| self.evaluate_sample_with_aux(x, dy, check_periodicity),
            emit,
        );
    }
}

#[inline]
fn in_fours<T: Copy>(
    dx: [f64; 8],
    dy: [f64; 8],
    four: impl Fn([f64; 4], [f64; 4]) -> [T; 4],
) -> [T; 8] {
    let part = |v: [f64; 8], from: usize| std::array::from_fn(|lane| v[from + lane]);
    let low = four(part(dx, 0), part(dy, 0));
    let high = four(part(dx, 4), part(dy, 4));
    std::array::from_fn(|lane| if lane < 4 { low[lane] } else { high[lane - 4] })
}

#[inline(always)]
fn in_groups<T>(
    len: usize,
    lanes: usize,
    dx: impl Fn(usize) -> f64,
    eight: impl Fn([f64; 8]) -> [T; 8],
    four: impl Fn([f64; 4]) -> [T; 4],
    one: impl Fn(f64) -> T,
    mut emit: impl FnMut(usize, T),
) {
    let mut i = 0;
    while lanes == 8 && i + 8 <= len {
        let out = eight(std::array::from_fn(|lane| dx(i + lane)));
        for (lane, sample) in out.into_iter().enumerate() {
            emit(i + lane, sample);
        }
        i += 8;
    }
    // One point costs almost as much as a group here, so fill up the last group instead of
    // evaluating its points one at a time. A repeated point never changes the others.
    let left = len - i;
    if lanes == 8 && left >= 2 {
        let at = |lane: usize| dx(if lane < left { i + lane } else { i });
        if left > 4 {
            let out = eight(std::array::from_fn(at));
            for (lane, sample) in out.into_iter().enumerate().take(left) {
                emit(i + lane, sample);
            }
        } else {
            let out = four(std::array::from_fn(at));
            for (lane, sample) in out.into_iter().enumerate().take(left) {
                emit(i + lane, sample);
            }
        }
        return;
    }
    while i + 4 <= len {
        let out = four(std::array::from_fn(|lane| dx(i + lane)));
        for (lane, sample) in out.into_iter().enumerate() {
            emit(i + lane, sample);
        }
        i += 4;
    }
    while i < len {
        emit(i, one(dx(i)));
        i += 1;
    }
}
