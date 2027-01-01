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

//! The view that a formula starts with on each complex plane.
//!
//! XaoS has one default view for each formula, which fits the `mu` plane. On the other planes the
//! set has another size and place. This looks for the edge of the set in the default view of the
//! formula and takes it back through the plane, so the result contains what the default view does.

use super::{FormulaEvaluator, FractalSpec, PlaneTransform};
use crate::bigfixed::BigFixed;
use crate::viewport::Viewport;

/// Points in each direction. It is odd, so that the middle row is on the real axis, where the
/// antenna of the Mandelbrot set is.
const GRID: usize = 129;
const ITERATIONS: u32 = 200;
/// How much larger than the default view the searched area is.
const SEARCHED: f64 = 1.2;
/// With fewer points on the edge, the set is too small or too scattered to frame.
const MIN_POINTS: usize = 100;
/// The part of the points that is left out at each end if the set reaches to infinity.
const LEFT_OUT: f64 = 0.05;
/// A set that is this many times larger than without [`LEFT_OUT`] reaches to infinity.
const REACHES_FAR: f64 = 4.0;
/// The space around the set.
const MARGIN: f64 = 1.1;

impl FractalSpec {
    /// The view to start with on this plane, in the current mode. A formula without a clear edge
    /// between inside and outside has its normal default view on every plane.
    pub fn default_view(&self) -> Viewport {
        let meta = self.meta();
        let normal = if self.mode.is_julia() && !meta.default_is_julia {
            Viewport {
                center_x: BigFixed::zero(2),
                center_y: BigFixed::zero(2),
                span_x: 3.2,
                span_y: 3.2,
            }
        } else {
            self.formula.default_viewport()
        };
        if self.plane == PlaneTransform::Mu {
            return normal;
        }
        let edge = self.edge_points(&normal);
        if edge.len() < MIN_POINTS {
            return normal;
        }
        let (mut xs, mut ys): (Vec<f64>, Vec<f64>) = edge
            .into_iter()
            .flat_map(|(x, y)| self.plane.sources(x, y))
            .flatten()
            .unzip();
        if xs.is_empty() {
            return normal;
        }
        xs.sort_by(f64::total_cmp);
        ys.sort_by(f64::total_cmp);
        let range = |values: &[f64], left_out: f64| {
            let first = (values.len() as f64 * left_out) as usize;
            (values[first], values[values.len() - 1 - first])
        };
        let size = |(low, high): (f64, f64)| high - low;
        let (mut x, mut y) = (range(&xs, 0.0), range(&ys, 0.0));
        let (near_x, near_y) = (range(&xs, LEFT_OUT), range(&ys, LEFT_OUT));
        if size(x) > REACHES_FAR * size(near_x) || size(y) > REACHES_FAR * size(near_y) {
            (x, y) = (near_x, near_y);
        }
        let largest = size(x).max(size(y)) * MARGIN;
        if !(largest > 0.0 && largest < Viewport::MAX_SPAN) {
            return normal;
        }
        // Round numbers, and a center exactly on the axis of a symmetric set, which is faster.
        let unit = 10f64.powf(largest.log10().floor() - 2.0);
        let round = |value: f64| (value / unit).round() * unit;
        let span = |range| round(size(range) * MARGIN).max(unit);
        Viewport {
            center_x: BigFixed::from_f64(round((x.0 + x.1) / 2.0), 2),
            center_y: BigFixed::from_f64(round((y.0 + y.1) / 2.0), 2),
            span_x: span(x),
            span_y: span(y),
        }
    }

    /// Points halfway between one inside the set and one outside, on the `mu` plane.
    fn edge_points(&self, view: &Viewport) -> Vec<(f64, f64)> {
        let spec = Self {
            plane: PlaneTransform::Mu,
            max_iterations: ITERATIONS,
            use_periodicity: false,
            ..self.clone()
        };
        let evaluator = FormulaEvaluator::from_spec(&spec, 0.0);
        let rect = view.complex_rect(GRID, GRID);
        let middle = (GRID / 2) as f64;
        let step = SEARCHED * rect.half_width / middle;
        let (center_x, center_y) = (rect.origin_x.to_f64(), rect.origin_y.to_f64());
        let at = |index: usize, center: f64| center + (index as f64 - middle) * step;
        let mut inside = vec![false; GRID * GRID];
        for row in 0..GRID {
            let y = at(row, center_y);
            for column in (0..GRID).step_by(4) {
                let x = std::array::from_fn(|lane| at(column + lane, center_x));
                let samples = evaluator.evaluate_4_samples(x, [y; 4], false);
                for (lane, sample) in samples.iter().enumerate().take(GRID - column) {
                    inside[row * GRID + column + lane] = sample.is_interior();
                }
            }
        }
        let mut points = Vec::new();
        for row in 1..GRID - 1 {
            for column in 1..GRID - 1 {
                let i = row * GRID + column;
                let (x, y) = (at(column, center_x), at(row, center_y));
                let half = step / 2.0;
                let neighbors = [
                    (i - 1, x - half, y),
                    (i + 1, x + half, y),
                    (i - GRID, x, y - half),
                    (i + GRID, x, y + half),
                ];
                for (neighbor, x, y) in neighbors {
                    if inside[i] && !inside[neighbor] {
                        points.push((x, y));
                    }
                }
            }
        }
        points
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::fractal::{FormulaId, FractalMode};

    fn spec(formula: FormulaId, plane: PlaneTransform) -> FractalSpec {
        FractalSpec {
            plane,
            ..FractalSpec::for_formula(formula)
        }
    }

    /// The left, right and upper end.
    fn ends(view: &Viewport) -> [f64; 3] {
        let (x, y) = (view.center_x.to_f64(), view.center_y.to_f64());
        [
            x - view.span_x / 2.0,
            x + view.span_x / 2.0,
            y + view.span_y / 2.0,
        ]
    }

    #[test]
    fn the_mandelbrot_set_fits_into_the_view_of_each_plane() {
        use PlaneTransform::*;
        // Where the set ends, or most of it if it reaches to infinity.
        let expected = [
            (InvMu, [-1.34, 4.0, 1.63]),
            (Lambda, [-2.0, 4.0, 1.24]),
            (InvLambda, [-1.0, 1.0, 1.0]),
            (InvMuPlusQuarter, [-1.1, 3.0, 2.8]),
            (InvLambdaMinusOne, [-0.5, 0.5, 0.75]),
            (InvMuMinusFeigenbaum, [-3.5, 4.3, 2.1]),
        ];
        for (plane, expected) in expected {
            let view = spec(FormulaId::Mandel, plane).default_view();
            let found = ends(&view);
            let size = expected[1] - expected[0];
            for (found, expected) in found.iter().zip(expected) {
                assert!(
                    (found - expected).abs() < 0.15 * size,
                    "{plane:?}: {view:?}"
                );
            }
            assert!(view.center_y.is_zero(), "{plane:?}: {view:?}");
        }
    }

    #[test]
    fn the_mu_plane_keeps_the_default_view_of_every_formula() {
        for formula in FormulaId::ALL {
            let view = spec(formula, PlaneTransform::Mu).default_view();
            assert_eq!(
                ends(&view),
                ends(&formula.meta().default_view.to_viewport())
            );
        }
    }

    #[test]
    fn every_formula_has_a_usable_view_on_every_plane() {
        for formula in FormulaId::ALL {
            for plane in PlaneTransform::ALL {
                let view = spec(formula, plane).default_view();
                for span in [view.span_x, view.span_y] {
                    assert!(
                        span > 0.0 && span < 1000.0,
                        "{formula:?} {plane:?}: {view:?}"
                    );
                }
            }
        }
    }

    #[test]
    #[ignore = "prints the views and the time they take"]
    fn views_of_all_planes() {
        for formula in FormulaId::ALL {
            for plane in PlaneTransform::ALL {
                let start = std::time::Instant::now();
                let view = spec(formula, plane).default_view();
                let [left, right, top] = ends(&view);
                println!(
                    "{formula:?} {plane:?}: {left:.3} to {right:.3}, {:.3} ± {:.3}, {:?}",
                    view.center_y.to_f64(),
                    top - view.center_y.to_f64(),
                    start.elapsed()
                );
            }
        }
    }

    #[test]
    fn a_set_without_an_edge_keeps_the_normal_view() {
        // A Julia set of separate points has no inside.
        let dust = FractalSpec {
            mode: FractalMode::Julia {
                seed_re: BigFixed::from_f64(1.0, 2),
                seed_im: BigFixed::from_f64(1.0, 2),
            },
            ..spec(FormulaId::Mandel, PlaneTransform::Lambda)
        };
        assert_eq!(dust.default_view().span_x, 3.2);
    }
}
