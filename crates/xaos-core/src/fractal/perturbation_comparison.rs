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

//! Compares the deep-zoom loops of `perturbation.rs` with the frozen copy of the old ones in
//! `perturbation_before.rs`. Every result must be the same to the last bit.
//!
//! A flat view would pass with almost any loop, so each view is centered on a point that has
//! detail around it at every depth: one whose orbit lands exactly on a cycle that repels its
//! neighbors. Such points can be calculated to any precision, so nothing has to be searched for.

use std::collections::HashSet;

use crate::bigfixed::BigFixed;
use crate::formula_compiler::UserFormula;
use crate::palette::{AuxSample, FractalSample};

use super::bla::PerturbFormula;
use super::orbit::ReferenceOrbit;
use super::perturbation::{ExhaustionTracker, PerturbationEvaluator};
use super::perturbation_before::PerturbationEvaluator as OldEvaluator;
use super::user_orbit::exact_iterations;
use super::FractalMode;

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

/// Bits to compare. The sign and payload of a NaN aren't a result.
fn bits(v: f32) -> u32 {
    if v.is_nan() {
        u32::MAX
    } else {
        v.to_bits()
    }
}

fn sample_bits(s: FractalSample) -> [u32; 2] {
    [s.iter, bits(s.smooth_frac)]
}

fn aux_bits((s, a): (FractalSample, AuxSample)) -> [u32; 7] {
    let [iter, frac] = sample_bits(s);
    [
        iter,
        frac,
        bits(a.z_re),
        bits(a.z_im),
        bits(a.c_re),
        bits(a.c_im),
        bits(a.dist_est),
    ]
}

struct Evaluators<'a> {
    label: String,
    orbit: &'a ReferenceOrbit,
    offset: Point,
    scale: f64,
    iterations: u32,
    bailout_sq: f64,
}

impl Evaluators<'_> {
    /// Runs `new` and `old` with a tracker each, and compares what they return and the point
    /// that each tracker saw outlive the reference.
    fn same<T: PartialEq + std::fmt::Debug>(
        &self,
        what: &str,
        at: impl std::fmt::Debug,
        new: impl Fn(&PerturbationEvaluator) -> T,
        old: impl Fn(&OldEvaluator) -> T,
    ) -> T {
        let trackers = [ExhaustionTracker::new(), ExhaustionTracker::new()];
        let new = new(&PerturbationEvaluator::new(
            self.orbit,
            self.offset.0,
            self.offset.1,
            self.scale,
            self.iterations,
            self.bailout_sq,
            Some(&trackers[0]),
        ));
        let old = old(&OldEvaluator::new(
            self.orbit,
            self.offset.0,
            self.offset.1,
            self.scale,
            self.iterations,
            self.bailout_sq,
            Some(&trackers[1]),
        ));
        assert_eq!(new, old, "{what} of {} at {at:?}, new and old", self.label);
        let [new_hit, old_hit] = trackers.map(|t| t.take());
        assert_eq!(
            new_hit, old_hit,
            "tracker, {what} of {} at {at:?}",
            self.label
        );
        new
    }

    /// Compares all outputs at `points` and returns how many iteration counts there are.
    fn compare(&self, points: &[Point], pixel_step: f64) -> usize {
        let mut counts = HashSet::new();
        for &(x, y) in points {
            let sample = self.same(
                "sample",
                (x, y),
                |e| sample_bits(e.evaluate_sample(x, y)),
                |e| sample_bits(e.evaluate_sample(x, y)),
            );
            counts.insert(sample[0]);
            // The end of the orbit in full precision. The samples keep only an `f32` of it.
            let full = |(iter, size, outlived): (u32, f64, bool)| (iter, size.to_bits(), outlived);
            self.same(
                "orbit",
                (x, y),
                |e| full(e.trace_iterations(x, y)),
                |e| full(e.trace_iterations(x, y)),
            );
            let bits = |v: f64| if v.is_nan() { u64::MAX } else { v.to_bits() };
            let full = |(iter, re, im, outlived)| (iter, bits(re), bits(im), outlived);
            self.same(
                "last z",
                (x, y),
                |e| full(e.end_of_orbit(x, y)),
                |e| full(e.end_of_orbit(x, y)),
            );
            self.same(
                "aux",
                (x, y),
                |e| aux_bits(e.evaluate_sample_with_aux(x, y)),
                |e| aux_bits(e.evaluate_sample_with_aux(x, y)),
            );
            self.same(
                "distance",
                (x, y),
                |e| aux_bits(e.evaluate_sample_with_de(x, y, pixel_step)),
                |e| aux_bits(e.evaluate_sample_with_de(x, y, pixel_step)),
            );
        }
        // Neighbors, which mostly stay together, and points from all over the view, which don't.
        // The last groups have a lane that isn't a number.
        let n = points.len();
        let group = |start: usize, stride: usize| {
            std::array::from_fn::<Point, 4, _>(|lane| points[(start + lane * stride) % n])
        };
        let mut groups: Vec<_> = (0..n).step_by(4).map(|at| group(at, 1)).collect();
        groups.extend((0..n).step_by(3).map(|at| group(at, 13)));
        groups.extend((0..4).map(|lane| {
            let mut points = group(lane * 5, 9);
            points[lane].0 = f64::NAN;
            points
        }));
        for points in groups {
            let (dx, dy) = (points.map(|p| p.0), points.map(|p| p.1));
            self.same(
                "group",
                points,
                |e| e.evaluate_4_samples(dx, dy).map(sample_bits),
                |e| e.evaluate_4_samples(dx, dy).map(sample_bits),
            );
        }
        counts.len()
    }
}

fn grid(size: f64) -> Vec<Point> {
    let at = |i: usize| (i as f64 / (SIDE / 2) as f64 - 1.0) * size;
    (0..SIDE * SIDE)
        .map(|i| (at(i % SIDE), at(i / SIDE)))
        .collect()
}

fn compare_view(formula: PerturbFormula, julia: bool, center: &Big, mode: &FractalMode, size: f64) {
    // As in the engine, which rescales views below this size.
    let scale = if size < 1e-130 { size } else { 1.0 };
    let grid = grid(size);
    let orbit = |offset: Point, iterations| {
        ReferenceOrbit::compute_for_formula(
            formula,
            mode,
            &center[0].add_f64(offset.0),
            &center[1].add_f64(offset.1),
            iterations,
            256.0,
            None,
        )
        .unwrap()
    };
    let here = (0.0, 0.0);
    // One reference that stays inside, one that escapes like the points around it, and the same
    // one stopped just before it escapes, which is too short for most points.
    let inside = orbit(here, ITERATIONS);
    let (beside, escaping) = [(0.4, -0.3), (-0.4, 0.3), (0.3, 0.4), (-0.3, -0.4)]
        .map(|(x, y)| (x * size, y * size))
        .into_iter()
        .map(|offset| (offset, orbit(offset, ITERATIONS)))
        .find(|(_, orbit)| orbit.escaped)
        .unwrap_or_else(|| panic!("{formula:?}, julia {julia}, {size:e}: nothing escapes"));
    let short = orbit(beside, escaping.len() as u32 - 6);
    assert!(!short.escaped);
    // This one ends while the points are still next to it, so the views have no detail.
    let very_short = orbit(here, 20);
    // Points close enough to the escaping reference to stay with it until it ends, and a few
    // exactly on it, whose distance to it never grows out of the rescaled range.
    let mut close: Vec<Point> = grid
        .iter()
        .map(|p| (beside.0 + p.0 * 1e-3, beside.1 + p.1 * 1e-3))
        .collect();
    close[..SIDE].fill(beside);
    for (name, orbit, offset, iterations, bailout_sq) in [
        ("inside", &inside, here, ITERATIONS, 256.0),
        // The tables were made for a larger bailout, so this one never skips.
        ("inside, no skips", &inside, here, ITERATIONS, 100.0),
        ("inside, few iterations", &inside, here, 97, 256.0),
        ("escaping", &escaping, beside, ITERATIONS, 256.0),
        // With a larger bailout, points next to the reference outlive it by a step or two.
        ("escaping, close", &escaping, beside, ITERATIONS, 1e6),
        ("short", &short, beside, ITERATIONS, 256.0),
        ("very short", &very_short, here, ITERATIONS, 256.0),
    ] {
        let evaluators = Evaluators {
            label: format!("{formula:?}, julia {julia}, {size:e}, {name} reference"),
            orbit,
            offset,
            scale,
            iterations,
            bailout_sq,
        };
        let points = if name == "escaping, close" {
            &close
        } else {
            &grid
        };
        let counts = evaluators.compare(points, size / 4.0);
        let flat = ["inside, few iterations", "escaping, close", "very short"].contains(&name);
        assert!(
            flat || counts >= 3,
            "{}: only {counts} iteration counts",
            evaluators.label
        );
    }
}

fn compare_formulas(sizes: &[f64]) {
    std::thread::scope(|scope| {
        for formula in FORMULAS {
            for julia in [false, true] {
                scope.spawn(move || {
                    let (center, mode) = if julia {
                        let (center, [seed_re, seed_im]) = julia_center(formula);
                        (center, FractalMode::Julia { seed_re, seed_im })
                    } else {
                        (parameter_center(formula), FractalMode::Parameter)
                    };
                    for &size in sizes {
                        compare_view(formula, julia, &center, &mode, size);
                    }
                });
            }
        }
    });
}

#[test]
fn unscaled_loops_match_the_old_ones() {
    compare_formulas(&[1e-12, 1e-20, 1e-60, 1e-100, 1e-125]);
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
    let new = PerturbationEvaluator::new(&orbit, 0.0, 0.0, size, ITERATIONS, 256.0, None);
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
                        &orbit, offset_x, offset_y, 1e-140, iterations, 256.0, None,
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

/// Prints how long the old and the new loops take. Run it with
/// `./dev test --release -p xaos-core --lib loop_times -- --ignored --nocapture`.
#[test]
#[ignore = "benchmark"]
fn loop_times() {
    println!("ns per point, old and new: one point, last z, distance, four points");
    for size in [1e-40, 1e-180] {
        for formula in FORMULAS {
            let (center, [seed_re, seed_im]) = julia_center(formula);
            let julia = FractalMode::Julia { seed_re, seed_im };
            time_view("julia", formula, &center, &julia, size);
            let center = parameter_center(formula);
            time_view("parameter", formula, &center, &FractalMode::Parameter, size);
        }
        // All points escape in about 23 steps, so this shows the fixed cost of each orbit. It is
        // the view of `./dev bench full`.
        let center = big(-1.7620394059546953, -0.02804646179722768);
        let formula = PerturbFormula::BurningShip;
        time_view("short", formula, &center, &FractalMode::Parameter, size);
    }
}

fn time_view(name: &str, formula: PerturbFormula, center: &Big, mode: &FractalMode, size: f64) {
    use std::hint::black_box;
    use std::time::Instant;

    /// Nanoseconds per point for `run`, which gets each `step`th point of each row.
    fn time<T>(step: usize, run: impl Fn(usize, usize) -> T) -> f64 {
        let start = Instant::now();
        for y in 0..SIDE {
            for x in (0..SIDE).step_by(step) {
                black_box(run(x, y));
            }
        }
        start.elapsed().as_secs_f64() * 1e9 / (SIDE * SIDE) as f64
    }
    const SIDE: usize = 32;

    let [x, y] = center;
    let orbit = ReferenceOrbit::compute_for_formula(formula, mode, x, y, ITERATIONS, 256.0, None);
    let orbit = orbit.unwrap();
    let scale = if size < 1e-130 { size } else { 1.0 };
    let new = PerturbationEvaluator::new(&orbit, 0.0, 0.0, scale, ITERATIONS, 256.0, None);
    let old = OldEvaluator::new(&orbit, 0.0, 0.0, scale, ITERATIONS, 256.0, None);
    let at = |i: usize| (i as f64 / (SIDE / 2) as f64 - 0.99) * size;
    let four = |x: usize| std::array::from_fn(|lane| at(x + lane));
    // The fastest of many short runs, taken in turns, so that a busy machine or a change of
    // clock speed doesn't favor either.
    let mut best = [f64::INFINITY; 8];
    for _ in 0..40 {
        let times = [
            time(1, |x, y| old.evaluate_sample(at(x), at(y))),
            time(1, |x, y| new.evaluate_sample(at(x), at(y))),
            time(1, |x, y| old.evaluate_sample_with_aux(at(x), at(y))),
            time(1, |x, y| new.evaluate_sample_with_aux(at(x), at(y))),
            time(1, |x, y| old.evaluate_sample_with_de(at(x), at(y), size)),
            time(1, |x, y| new.evaluate_sample_with_de(at(x), at(y), size)),
            time(4, |x, y| old.evaluate_4_samples(four(x), [at(y); 4])),
            time(4, |x, y| new.evaluate_4_samples(four(x), [at(y); 4])),
        ];
        for (best, time) in best.iter_mut().zip(times) {
            *best = best.min(time);
        }
    }
    print!("{size:e} {formula:?} {name}");
    for [old, new] in best.as_chunks::<2>().0 {
        print!("  {old:.1} {new:.1} ({:.2})", new / old);
    }
    println!();
}
