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

use crate::palette::TrueColor;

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
        evaluator: MandelbrotEvaluator<'a>,
        origin_x: f64,
        origin_y: f64,
    },
    Perturbation(PerturbationEvaluator<'a>),
}

impl<'a> PixelEvaluator<'a> {
    #[inline(always)]
    pub fn interior(&self) -> TrueColor {
        match self {
            PixelEvaluator::Standard { evaluator, .. } => evaluator.palette.interior(),
            PixelEvaluator::Perturbation(p) => p.palette.interior(),
        }
    }

    #[inline]
    pub fn evaluate_pixel(&self, dx: f64, dy: f64, check_periodicity: bool) -> TrueColor {
        match self {
            PixelEvaluator::Standard {
                evaluator,
                origin_x,
                origin_y,
            } => evaluator.evaluate_pixel(origin_x + dx, origin_y + dy, check_periodicity),
            PixelEvaluator::Perturbation(p) => p.evaluate_pixel(dx, dy),
        }
    }

    #[inline]
    pub fn evaluate_4_pixels(
        &self,
        dx: [f64; 4],
        dy: [f64; 4],
        check_periodicity: bool,
    ) -> [TrueColor; 4] {
        match self {
            PixelEvaluator::Standard {
                evaluator,
                origin_x,
                origin_y,
            } => evaluator.evaluate_4_pixels(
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
            PixelEvaluator::Perturbation(p) => p.evaluate_4_pixels(dx, dy),
        }
    }
}
