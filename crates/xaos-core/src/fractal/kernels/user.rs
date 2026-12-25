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

//! Evaluates user formulas with the interfaces of the built-in kernels.

use crate::formula_compiler::{Complex, Lanes, OrbitEnd, UserFormula};
use crate::palette::{AuxSample, FractalSample};

use super::super::{FractalMode, FractalSpec};

/// A user formula with the parameters of one frame.
#[derive(Clone, Copy)]
pub struct UserKernel<'a> {
    formula: &'a UserFormula,
    seed: Option<Complex>,
    z0_offset: (f64, f64),
    max_iterations: u32,
    bailout_sq: f64,
    can_repeat: bool,
}

impl<'a> UserKernel<'a> {
    pub fn new(formula: &'a UserFormula, spec: &FractalSpec) -> Self {
        Self {
            formula,
            seed: match &spec.mode {
                FractalMode::Parameter => None,
                FractalMode::Julia { seed_re, seed_im } => {
                    Some(Complex::new(seed_re.to_f64(), seed_im.to_f64()))
                }
            },
            z0_offset: spec.z0_offset,
            max_iterations: spec.max_iterations.max(1),
            bailout_sq: spec.bailout_sq.max(0.0),
            can_repeat: formula.supports_periodicity(),
        }
    }

    /// The fastest number of points to evaluate together: four or eight.
    #[inline]
    pub fn lanes(&self) -> usize {
        self.formula.lanes()
    }

    /// Returns the first orbit value and `c` for each point.
    #[inline]
    pub fn start<const L: usize>(&self, x: [f64; L], y: [f64; L]) -> (Lanes<L>, Lanes<L>) {
        let point = Lanes { re: x, im: y };
        if let Some(seed) = self.seed {
            return (point, Lanes::splat(seed));
        }
        let default = Lanes {
            re: x.map(|x| x + self.z0_offset.0),
            im: y.map(|y| y + self.z0_offset.1),
        };
        (self.formula.start(default, point), point)
    }

    #[inline]
    fn sample(&self, end: &OrbitEnd) -> FractalSample {
        // As in the built-in kernels, escaping in the last step does not count.
        if end.iterations >= self.max_iterations {
            FractalSample::interior()
        } else {
            FractalSample::exterior_smooth_ratio(
                end.iterations,
                end.previous_norm_sqr,
                end.norm_sqr,
                self.bailout_sq,
            )
        }
    }

    /// The orbit of one point: `c`, each finite value of `z`, and whether it escaped.
    pub fn trace(&self, x: f64, y: f64, max_steps: usize) -> (Complex, Vec<(f64, f64)>, bool) {
        let (start, c) = self.start([x], [y]);
        let mut z = start;
        let mut previous = Lanes::ZERO;
        let mut points = Vec::with_capacity(max_steps.min(256) + 1);
        for step in 0..=max_steps {
            let value = z.get(0);
            if !(value.re.is_finite() && value.im.is_finite()) {
                return (c.get(0), points, true);
            }
            points.push((value.re, value.im));
            let inside = value.norm_sqr() < self.bailout_sq;
            if !inside {
                return (c.get(0), points, true);
            }
            if step < max_steps {
                let next = self.formula.step(start, z, c, previous, step as u32 + 1);
                previous = z;
                z = next;
            }
        }
        (c.get(0), points, false)
    }

    /// Periodicity detection needs no tolerance here, because it requires exact repetition.
    #[inline]
    pub fn evaluate<const L: usize>(
        &self,
        x: [f64; L],
        y: [f64; L],
        check_periodicity: bool,
    ) -> [FractalSample; L] {
        self.evaluate_with_aux(x, y, check_periodicity)
            .map(|(sample, _)| sample)
    }

    pub fn evaluate_with_aux<const L: usize>(
        &self,
        x: [f64; L],
        y: [f64; L],
        check_periodicity: bool,
    ) -> [(FractalSample, AuxSample); L] {
        let (z, c) = self.start(x, y);
        let ends = self.formula.iterate(
            z,
            c,
            self.max_iterations,
            self.bailout_sq,
            check_periodicity && self.can_repeat,
        );
        std::array::from_fn(|lane| {
            let end = &ends[lane];
            let aux = AuxSample {
                z_re: end.z.re as f32,
                z_im: end.z.im as f32,
                c_re: c.re[lane] as f32,
                c_im: c.im[lane] as f32,
                ..AuxSample::default()
            };
            (self.sample(end), aux)
        })
    }

    /// Also estimates the distance to the edge of the set, in pixels of size `pixel_step`.
    /// It is -1 for formulas that have no estimate.
    pub fn evaluate_with_distance(
        &self,
        x: f64,
        y: f64,
        check_periodicity: bool,
        pixel_step: f64,
    ) -> (FractalSample, AuxSample) {
        if !self.formula.supports_distance_estimation() {
            return self.evaluate_with_aux([x], [y], check_periodicity)[0];
        }
        let (z, c) = self.start([x], [y]);
        let (z, c) = (z.get(0), c.get(0));
        // Moving the point by a pixel moves `z` by the slope.
        let pixel = Complex::real(pixel_step.max(1e-300));
        let (dz, dc) = if self.seed.is_some() {
            (pixel, Complex::ZERO)
        } else {
            let default = Complex::new(x + self.z0_offset.0, y + self.z0_offset.1);
            (self.formula.start_slope(default, c, pixel), pixel)
        };
        let (end, slope) = self.formula.iterate_with_slope(
            z,
            c,
            dz,
            dc,
            self.max_iterations,
            self.bailout_sq,
            check_periodicity && self.can_repeat,
        );
        let sample = self.sample(&end);
        let aux = AuxSample {
            z_re: end.z.re as f32,
            z_im: end.z.im as f32,
            c_re: c.re as f32,
            c_im: c.im as f32,
            dist_est: distance_in_pixels(sample.is_interior(), end.norm_sqr, slope),
        };
        (sample, aux)
    }
}

/// Distance to the edge of the set, for a last value that moves by `slope` when the point
/// moves by one pixel. Zero inside the set and where the slope can't be used.
pub(in crate::fractal) fn distance_in_pixels(inside: bool, norm_sqr: f64, slope: Complex) -> f32 {
    let distance = 0.5 * norm_sqr.sqrt() * norm_sqr.ln() / slope.re.hypot(slope.im);
    if inside || !(norm_sqr.is_finite() && norm_sqr > 1.0 && distance.is_finite()) {
        0.0
    } else {
        distance.clamp(0.0, 1e6) as f32
    }
}
