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

use super::kernels::FormulaEvaluator;
use super::plane::PlaneTransform;
use super::{EvaluatorKind, PixelEvaluator, StandardEvaluator};

impl<'a> PixelEvaluator<'a> {
    /// The formula in `f64`, unless the view uses perturbation.
    #[inline(always)]
    fn formula(&self) -> Option<(&StandardEvaluator<'a>, &FormulaEvaluator<'a>)> {
        match &self.kind {
            EvaluatorKind::Standard(s) => Some((s, &s.evaluator)),
            EvaluatorKind::Perturbation(_) => None,
        }
    }

    /// The fast Mandelbrot kernel, if the points only need the origin added.
    #[inline(always)]
    fn is_plain_mandel(&self) -> bool {
        self.rotation.is_none()
            && matches!(self.formula(), Some((s, FormulaEvaluator::MandelFast(_)))
                if s.plane == PlaneTransform::Mu)
    }

    /// The most points worth evaluating together: four or eight.
    #[inline]
    pub fn lanes(&self) -> usize {
        match self.formula() {
            Some((_, FormulaEvaluator::User(kernel))) => kernel.lanes(),
            _ if cfg!(target_arch = "aarch64") && self.is_plain_mandel() => 8,
            _ => 4,
        }
    }

    /// True for user formulas. Their samples never depend on `check_periodicity` or on the
    /// points evaluated with them, so callers can group points freely.
    #[inline]
    pub fn is_user_formula(&self) -> bool {
        matches!(self.formula(), Some((_, FormulaEvaluator::User(_))))
    }

    /// Evaluates eight points. Faster than two groups of four only if [`Self::lanes`] is 8.
    pub fn evaluate_8_samples(
        &self,
        dx: [f64; 8],
        dy: [f64; 8],
        check_periodicity: bool,
    ) -> [FractalSample; 8] {
        match self.formula() {
            Some((s, FormulaEvaluator::MandelFast(kernel))) if self.is_plain_mandel() => s.group(
                dx,
                dy,
                |x, y| kernel.evaluate_8_samples(x, y, check_periodicity),
                |pole| pole,
            ),
            Some((s, FormulaEvaluator::User(kernel))) => self.rotate_group(dx, dy, |dx, dy| {
                s.group(
                    dx,
                    dy,
                    |x, y| kernel.evaluate(x, y, check_periodicity),
                    |pole| pole,
                )
            }),
            _ => in_fours(dx, dy, |x, y| {
                self.evaluate_4_samples(x, y, check_periodicity)
            }),
        }
    }

    pub fn evaluate_8_samples_with_aux(
        &self,
        dx: [f64; 8],
        dy: [f64; 8],
        check_periodicity: bool,
    ) -> [(FractalSample, AuxSample); 8] {
        match self.formula() {
            Some((s, FormulaEvaluator::User(kernel))) => self.rotate_group(dx, dy, |dx, dy| {
                s.group(
                    dx,
                    dy,
                    |x, y| kernel.evaluate_with_aux(x, y, check_periodicity),
                    |pole| (pole, AuxSample::default()),
                )
            }),
            _ => in_fours(dx, dy, |x, y| {
                self.evaluate_4_samples_with_aux(x, y, check_periodicity)
            }),
        }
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
