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

//! Checks deep zooms against exact arithmetic, below the size where squares underflow `f64`.
//!
//! A flat view would pass with almost any loop, so each view is centered on a point that has
//! detail around it at every depth: one whose orbit lands exactly on a cycle that repels its
//! neighbors. Such points can be calculated to any precision, so nothing has to be searched for.

use std::collections::HashSet;

use crate::bigfixed::BigFixed;
use crate::formula_compiler::UserFormula;
use crate::palette::FractalSample;

use super::bla::PerturbFormula;
use super::reference_orbit::ReferenceOrbit;
use super::perturbation::PerturbationEvaluator;
use super::user_orbit::exact_iterations;
use crate::fractal::FractalMode;

const FORMULAS: [PerturbFormula; 8] = [
    PerturbFormula::Mandel,
    PerturbFormula::Mandel3,
    PerturbFormula::Mandel4,
    PerturbFormula::Mandel5,
    PerturbFormula::Mandel6,
    PerturbFormula::Mandel9,
    PerturbFormula::Mbar,
    PerturbFormula::BurningShip,
];

/// Enough for the points in the deepest view to leave the center and escape.
const ITERATIONS: u32 = 1200;
/// Points on each side of a view.
const SIDE: usize = 12;

type Point = (f64, f64);
type Big = [BigFixed; 2];

fn power(formula: PerturbFormula) -> u32 {
    match formula {
        PerturbFormula::Mandel | PerturbFormula::Mbar | PerturbFormula::BurningShip => 2,
        PerturbFormula::Mandel3 => 3,
        PerturbFormula::Mandel4 => 4,
        PerturbFormula::Mandel5 => 5,
        PerturbFormula::Mandel6 => 6,
        PerturbFormula::Mandel9 => 9,
    }
}

fn big(x: f64, y: f64) -> Big {
    [x, y].map(|v| BigFixed::from_f64(v, BigFixed::required_frac_limbs(1e-265)))
}

fn mul(a: &Big, b: &Big) -> Big {
    let product = |x: &BigFixed, y: &BigFixed| {
        let mut out = BigFixed::zero(x.frac_limbs());
        x.mul_into(y, &mut out);
        out
    };
    [
        product(&a[0], &b[0]).sub(&product(&a[1], &b[1])),
        product(&a[0], &b[1]).add(&product(&a[1], &b[0])),
    ]
}

fn pow(z: &Big, n: u32) -> Big {
    (1..n).fold(z.clone(), |out, _| mul(&out, z))
}

fn c_mul(a: Point, b: Point) -> Point {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}

fn c_pow(z: Point, n: u32) -> Point {
    (0..n).fold((1.0, 0.0), |out, _| c_mul(out, z))
}

/// A parameter whose orbit `c, wc, wc, ...` stops at a fixed point, for a `w` with `w^p = 1`.
/// That needs `c^(p-1) = w - 1`. Newton's method finds the root, with a slope in `f64`, so each
/// round adds about 15 digits.
fn parameter_center(formula: PerturbFormula) -> Big {
    let p = power(formula);
    if p == 2 {
        // `-2`, or `i` for the Mandelbrot set, which ends in a cycle of two and is off the axis.
        return if formula == PerturbFormula::Mandel {
            big(0.0, 1.0)
        } else {
            big(-2.0, 0.0)
        };
    }
    // The equation is solved as `z2^p = c^p` with `z2 = c^p + c`, which needs no `w` in full
    // precision.
    let turn = std::f64::consts::TAU * f64::from(p / 2) / f64::from(p);
    let (x, y) = (turn.cos() - 1.0, turn.sin());
    let (size, angle) = (
        x.hypot(y).powf(1.0 / f64::from(p - 1)),
        y.atan2(x) / f64::from(p - 1),
    );
    let start = (size * angle.cos(), size * angle.sin());
    let real_p = f64::from(p);
    let slope_at = |z: Point| {
        let (re, im) = c_pow(z, p - 1);
        (real_p * re, real_p * im)
    };
    let own = slope_at(start);
    let (re, im) = c_pow(start, p);
    let chain = c_mul(slope_at((re + start.0, im + start.1)), (own.0 + 1.0, own.1));
    let slope = (chain.0 - own.0, chain.1 - own.1);
    let norm = slope.0 * slope.0 + slope.1 * slope.1;
    let inverse = (slope.0 / norm, -slope.1 / norm);

    let mut c = big(start.0, start.1);
    let mut last = f64::INFINITY;
    for _ in 0..40 {
        let own = pow(&c, p);
        let second = pow(&[own[0].add(&c[0]), own[1].add(&c[1])], p);
        let error = (second[0].sub_to_f64(&own[0]), second[1].sub_to_f64(&own[1]));
        last = error.0.hypot(error.1);
        if last < 1e-264 {
            break;
        }
        let step = c_mul(error, inverse);
        c = [c[0].add_f64(-step.0), c[1].add_f64(-step.1)];
    }
    assert!(last < 1e-264, "{formula:?}: the center is off by {last:e}");
    c
}

/// A Julia set with the fixed point `z`, from `c = z - f(z)`. The fixed point repels.
fn julia_center(formula: PerturbFormula) -> (Big, Big) {
    let z = big(-0.75, 0.625);
    let mut folded = z.clone();
    match formula {
        PerturbFormula::Mbar => folded[1].neg_in_place(),
        PerturbFormula::BurningShip => folded[0].neg_in_place(),
        _ => {}
    }
    let image = pow(&folded, power(formula));
    let seed = [z[0].sub(&image[0]), z[1].sub(&image[1])];
    (z, seed)
}

fn grid(size: f64) -> Vec<Point> {
    let at = |i: usize| (i as f64 / (SIDE / 2) as f64 - 1.0) * size;
    (0..SIDE * SIDE)
        .map(|i| (at(i % SIDE), at(i / SIDE)))
        .collect()
}

/// The number of steps until each point escapes, below the size where squares may underflow.
#[test]
fn the_deepest_views_match_exact_arithmetic() {
    std::thread::scope(|scope| {
        for formula in FORMULAS {
            for julia in [false, true] {
                scope.spawn(move || {
                    for size in [1e-131, 1e-180, 1e-259] {
                        compare_with_exact(formula, julia, size);
                    }
                });
            }
        }
    });
}

fn compare_with_exact(formula: PerturbFormula, julia: bool, size: f64) {
    const SIDE: usize = 8;
    let text = match formula {
        PerturbFormula::Mbar => "(re(z)-i*im(z))^2+c".to_string(),
        PerturbFormula::BurningShip => "(abs(re(z))+i*abs(im(z)))^2+c".to_string(),
        _ => format!("z^{}+c", power(formula)),
    };
    let user = UserFormula::compile(&text, "").unwrap();
    let (center, seed) = if julia {
        let (center, seed) = julia_center(formula);
        (center, Some(seed))
    } else {
        (parameter_center(formula), None)
    };
    let mode = match seed.clone() {
        Some([seed_re, seed_im]) => FractalMode::Julia { seed_re, seed_im },
        None => FractalMode::Parameter,
    };
    let exact = |x: f64, y: f64| {
        let point = (&center[0].add_f64(x), &center[1].add_f64(y));
        let seed = seed.as_ref().map(|[re, im]| (re, im));
        exact_iterations(&user, seed, point, ITERATIONS, 256.0).unwrap()
    };
    let step = 2.0 * size / SIDE as f64;
    let at = |i: usize, part: f64| (i as f64 - SIDE as f64 / 2.0 + part) * step;
    let points: Vec<Point> = (0..SIDE * SIDE)
        .map(|i| (at(i % SIDE, 0.37), at(i / SIDE, 0.41)))
        .collect();
    let counts: Vec<u32> = points.iter().map(|&(x, y)| exact(x, y)).collect();
    assert!(counts.iter().collect::<HashSet<_>>().len() >= 3);

    let (x, y) = (&center[0], &center[1]);
    let orbit = ReferenceOrbit::compute_for_formula(formula, &mode, x, y, ITERATIONS, 256.0, None);
    let orbit = orbit.unwrap();
    let new = PerturbationEvaluator::new(&orbit, 0.0, 0.0, ITERATIONS, 256.0, None);
    // Interior samples have a count of their own.
    let count = |s: FractalSample| if s.is_interior() { ITERATIONS } else { s.iter };
    for (points, exact_counts) in points
        .as_chunks::<4>()
        .0
        .iter()
        .zip(counts.as_chunks::<4>().0)
    {
        let four = new.evaluate_4_samples(points.map(|p| p.0), points.map(|p| p.1));
        for (lane, &(x, y)) in points.iter().enumerate() {
            for got in [new.evaluate_sample(x, y), four[lane]].map(count) {
                // Skips leave out so little that it only matters where the count is about to change.
                let close = [(1e-6, 0.0), (-1e-6, 0.0), (0.0, 1e-6), (0.0, -1e-6)];
                assert!(
                    got == exact_counts[lane]
                        || close
                            .iter()
                            .any(|m| exact(x + step * m.0, y + step * m.1) == got),
                    "{formula:?}, julia {julia}, {size:e} at {x:e}, {y:e}: {got} steps, not {}",
                    exact_counts[lane]
                );
            }
        }
    }
}

/// Orbits near a cycle through zero, which come back to their start while they are still very
/// close to the reference, so that both sides of the comparison for a rebase are tiny. The
/// points never escape, so the last `z` after a few steps is what counts.
#[test]
fn deep_returns_to_the_start_match_exact_arithmetic() {
    let limbs = BigFixed::required_frac_limbs(1e-300);
    let exact = |v: f64| BigFixed::from_f64(v, limbs);
    for formula in FORMULAS {
        // The orbit of zero is `0, c, 0, ...` if `c^(p-1) = -1`.
        let (re, im) = match formula {
            PerturbFormula::Mandel3 => (0.0, 1.0),
            PerturbFormula::Mandel5 | PerturbFormula::Mandel9 => continue,
            _ => (-1.0, 0.0),
        };
        let julia = FractalMode::Julia {
            seed_re: exact(re),
            seed_im: exact(im),
        };
        for (mode, center, size, offset) in [
            (FractalMode::Parameter, (re, im), 1e-140, (4e-141, -3e-141)),
            // The orbits come back to about `size^2`, so the reference has to be closer still.
            (julia.clone(), (0.0, 0.0), 1e-140, (-1e-285, -1e-285)),
            (julia, (0.0, 0.0), 1e-66, (-1e-140, -1e-140)),
        ] {
            let (x, y) = (exact(center.0), exact(center.1));
            let orbit = ReferenceOrbit::compute_for_formula(
                formula,
                &mode,
                &x.add_f64(offset.0),
                &y.add_f64(offset.1),
                100,
                256.0,
                None,
            )
            .unwrap();
            // Left when a point close to zero is the difference of two distances like this one.
            let rounding = 1e-13 * offset.0.hypot(offset.1);
            for (dx, dy) in grid(size) {
                let start = [x.add_f64(dx), y.add_f64(dy)];
                let c = match mode {
                    FractalMode::Parameter => start.clone(),
                    _ => [exact(re), exact(im)],
                };
                let mut z = start;
                for iterations in 1..=8 {
                    let mut folded = z.clone();
                    match formula {
                        PerturbFormula::Mbar => folded[1].neg_in_place(),
                        PerturbFormula::BurningShip => {
                            for (v, out) in z.iter().zip(&mut folded) {
                                v.abs_into(out);
                            }
                        }
                        _ => {}
                    }
                    let image = pow(&folded, power(formula));
                    z = [image[0].add(&c[0]), image[1].add(&c[1])];
                    let (offset_x, offset_y) = offset;
                    let new = PerturbationEvaluator::new(
                        &orbit, offset_x, offset_y, iterations, 256.0, None,
                    );
                    let (_, z_re, z_im, _) = new.end_of_orbit(dx, dy);
                    let (want_re, want_im) = (z[0].to_f64(), z[1].to_f64());
                    let error = (z_re - want_re).hypot(z_im - want_im);
                    assert!(
                        error <= 1e-7 * want_re.hypot(want_im) + rounding,
                        "{formula:?}, {size:e}, {iterations} iterations at {dx:e}, {dy:e}: \
                         {z_re:e}, {z_im:e}, not {want_re:e}, {want_im:e}"
                    );
                }
            }
        }
    }
}
