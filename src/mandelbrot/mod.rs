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

//! Mandelbrot set evaluators covering fast `f64` rendering, arbitrary-precision reference
//! orbits, Bilinear Approximation (BLA) trees, and deep-zoom perturbation theory.

mod bla;
mod orbit;
mod perturbation;
mod standard;

#[cfg(test)]
mod tests;

pub use bla::{BlaNode, BlaTable};
pub use orbit::{evaluate_bigfixed, ReferenceOrbit};
pub use perturbation::{ExhaustionTracker, PerturbationEvaluator};
pub use standard::{is_in_main_cardioid_or_period2_bulb, MandelbrotEvaluator};

use crate::palette::FractalSample;

/// Parameters controlling Mandelbrot set evaluation.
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

/// Unified pixel evaluator allowing `zoom` and `btrace` to stay agnostic to whether
/// the current zoom depth uses standard `f64` or arbitrary-precision perturbation theory.
#[derive(Clone, Copy)]
pub enum PixelEvaluator<'a> {
    Standard {
        evaluator: MandelbrotEvaluator,
        origin_x: f64,
        origin_y: f64,
    },
    Perturbation(PerturbationEvaluator<'a>),
}

impl<'a> PixelEvaluator<'a> {
    #[inline]
    pub fn evaluate_sample(&self, dx: f64, dy: f64, check_periodicity: bool) -> FractalSample {
        match self {
            PixelEvaluator::Standard {
                evaluator,
                origin_x,
                origin_y,
            } => evaluator.evaluate_sample(origin_x + dx, origin_y + dy, check_periodicity),
            PixelEvaluator::Perturbation(p) => p.evaluate_sample(dx, dy),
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
            } => evaluator.evaluate_4_samples(
                [
                    origin_x + dx[0],
                    origin_x + dx[1],
                    origin_x + dx[2],
                    origin_x + dx[3],
                ],
                [
                    origin_y + dy[0],
                    origin_y + dy[1],
                    origin_y + dy[2],
                    origin_y + dy[3],
                ],
                check_periodicity,
            ),
            PixelEvaluator::Perturbation(p) => p.evaluate_4_samples(dx, dy),
        }
    }
}
