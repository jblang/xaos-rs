// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Ported from XaoS, with changes:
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
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

//! Compares the shared loop with the runners it replaced. Delete once that is settled.
#![allow(clippy::too_many_arguments)]

use crate::palette::{AuxSample, FractalSample};

use super::classic::{Mbar, Mlambda, Trice};
use super::lanes::{samples, samples_with_aux, Orbit, Simple};
use super::{auxiliary::pack_aux, FormulaId, KernelParams, PeriodTracker};

// ---------------------------------------------------------------------------
// Generic simple (zr, zi, rp, ip) formulas: mbar, mlambda, trice
// ---------------------------------------------------------------------------

#[inline(always)]
fn step_mbar(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    *zi = (*zi * *zr) * -2.0 + pi;
    *zr = *rp - *ip + pr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_mlambda(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let a = *ip - *rp + *zr;
    let b = *zi - 2.0 * *zr * *zi;
    *zr = a * pr - b * pi;
    *zi = a * pi + b * pr;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn step_trice(zr: &mut f64, zi: &mut f64, rp: &mut f64, ip: &mut f64, pr: f64, pi: f64) {
    let nz = *zr * *zi + 0.5 * *zi + pi;
    *zr = 0.5 * (*rp - *ip + *zr) + pr;
    *zi = nz;
    *rp = *zr * *zr;
    *ip = *zi * *zi;
}

#[inline(always)]
fn finish_simple<F>(
    p: &KernelParams,
    mut zr: f64,
    mut zi: f64,
    mut rp: f64,
    mut ip: f64,
    mut prev_mag: f64,
    pr: f64,
    pi: f64,
    mut rem: u32,
    use_peri: bool,
    degree2_smooth: bool,
    step: F,
) -> FractalSample
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let bailout = p.bailout_sq;
    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
            if tracker.check_and_update(zr, zi) {
                return FractalSample::interior();
            }
        }
    } else {
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
        }
    }
    if rem == 0 {
        FractalSample::interior()
    } else if degree2_smooth {
        FractalSample::exterior_smooth_with_log(p.max_iterations - rem, rp + ip, p.log_bailout)
    } else {
        FractalSample::exterior_smooth_ratio(p.max_iterations - rem, prev_mag, rp + ip, bailout)
    }
}

#[inline(always)]
fn run_simple_4<F>(
    p: &KernelParams,
    x: [f64; 4],
    y: [f64; 4],
    swap_zp: bool,
    use_peri: bool,
    degree2_smooth: bool,
    step: F,
) -> [FractalSample; 4]
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64) + Copy,
{
    if use_peri {
        let mut out = [FractalSample::interior(); 4];
        for lane in 0..4 {
            let (mut zr, mut zi, mut pr, mut pi) = p.init_zp(x[lane], y[lane]);
            if swap_zp {
                core::mem::swap(&mut zr, &mut pr);
                core::mem::swap(&mut zi, &mut pi);
            }
            let rp = zr * zr;
            let ip = zi * zi;
            out[lane] = finish_simple(
                p,
                zr,
                zi,
                rp,
                ip,
                rp + ip,
                pr,
                pi,
                p.max_iterations,
                true,
                degree2_smooth,
                step,
            );
        }
        return out;
    }

    let (mut zr, mut zi, mut pr, mut pi) = p.init_zp_4(x, y);
    if swap_zp {
        core::mem::swap(&mut zr, &mut pr);
        core::mem::swap(&mut zi, &mut pi);
    }
    let mut rp = [zr[0] * zr[0], zr[1] * zr[1], zr[2] * zr[2], zr[3] * zr[3]];
    let mut ip = [zi[0] * zi[0], zi[1] * zi[1], zi[2] * zi[2], zi[3] * zi[3]];
    let mut prev_mag = [rp[0] + ip[0], rp[1] + ip[1], rp[2] + ip[2], rp[3] + ip[3]];
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    while rem > 0
        && rp[0] + ip[0] < bailout
        && rp[1] + ip[1] < bailout
        && rp[2] + ip[2] < bailout
        && rp[3] + ip[3] < bailout
    {
        for lane in 0..4 {
            prev_mag[lane] = rp[lane] + ip[lane];
            step(
                &mut zr[lane],
                &mut zi[lane],
                &mut rp[lane],
                &mut ip[lane],
                pr[lane],
                pi[lane],
            );
        }
        rem -= 1;
    }

    [
        finish_simple(
            p,
            zr[0],
            zi[0],
            rp[0],
            ip[0],
            prev_mag[0],
            pr[0],
            pi[0],
            rem,
            false,
            degree2_smooth,
            step,
        ),
        finish_simple(
            p,
            zr[1],
            zi[1],
            rp[1],
            ip[1],
            prev_mag[1],
            pr[1],
            pi[1],
            rem,
            false,
            degree2_smooth,
            step,
        ),
        finish_simple(
            p,
            zr[2],
            zi[2],
            rp[2],
            ip[2],
            prev_mag[2],
            pr[2],
            pi[2],
            rem,
            false,
            degree2_smooth,
            step,
        ),
        finish_simple(
            p,
            zr[3],
            zi[3],
            rp[3],
            ip[3],
            prev_mag[3],
            pr[3],
            pi[3],
            rem,
            false,
            degree2_smooth,
            step,
        ),
    ]
}

#[inline]
fn eval_simple_aux<F>(
    p: &KernelParams,
    x: f64,
    y: f64,
    swap_zp: bool,
    use_peri: bool,
    degree2_smooth: bool,
    step: F,
) -> (FractalSample, AuxSample)
where
    F: Fn(&mut f64, &mut f64, &mut f64, &mut f64, f64, f64),
{
    let (mut zr, mut zi, mut pr, mut pi) = p.init_zp(x, y);
    if swap_zp {
        core::mem::swap(&mut zr, &mut pr);
        core::mem::swap(&mut zi, &mut pi);
    }
    let mut rp = zr * zr;
    let mut ip = zi * zi;
    let mut prev_mag = rp + ip;
    let bailout = p.bailout_sq;
    let mut rem = p.max_iterations;

    if use_peri {
        let mut tracker = PeriodTracker::new(zr, zi, p.periodicity_tolerance);
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
            if tracker.check_and_update(zr, zi) {
                return (FractalSample::interior(), pack_aux(zr, zi, pr, pi));
            }
        }
    } else {
        while rp + ip < bailout && rem > 0 {
            prev_mag = rp + ip;
            step(&mut zr, &mut zi, &mut rp, &mut ip, pr, pi);
            rem -= 1;
        }
    }

    let sample = if rem == 0 {
        FractalSample::interior()
    } else if degree2_smooth {
        FractalSample::exterior_smooth_with_log(p.max_iterations - rem, rp + ip, p.log_bailout)
    } else {
        FractalSample::exterior_smooth_ratio(p.max_iterations - rem, prev_mag, rp + ip, bailout)
    };
    (sample, pack_aux(zr, zi, pr, pi))
}

fn spec(id: FormulaId, julia: bool, limit: u32) -> super::FractalSpec {
    use crate::bigfixed::BigFixed;
    let mut spec = super::FractalSpec::for_formula(id);
    spec.max_iterations = limit;
    if julia {
        spec.mode = super::FractalMode::Julia {
            seed_re: BigFixed::from_f64(0.31, 2),
            seed_im: BigFixed::from_f64(-0.24, 2),
        };
    }
    spec
}

/// Neighbors from `rows` rows of the default view, 800 points wide.
fn groups(id: FormulaId, rows: usize) -> Vec<([f64; 4], [f64; 4])> {
    let v = id.meta().default_view;
    let at = |i: usize, n: usize| (i as f64 + 0.5) / n as f64 - 0.5;
    (0..rows * 200)
        .map(|i| {
            let x = std::array::from_fn(|l| v.center_x + v.span_x * at(i % 200 * 4 + l, 800));
            (x, [v.center_y + v.span_y * at(i / 200, rows); 4])
        })
        .collect()
}

/// Runs `$check` with the formula, its orbit type, and the arguments of its old runners.
macro_rules! for_each_formula {
    ($check:ident) => {
        $check!(FormulaId::Mbar, Simple<Mbar>, false, true, step_mbar);
        $check!(
            FormulaId::Mlambda,
            Simple<Mlambda>,
            true,
            false,
            step_mlambda
        );
        $check!(FormulaId::Trice, Simple<Trice>, false, false, step_trice);
    };
}

#[test]
fn shared_loop_matches_the_old_runners() {
    let bits = |(s, a): (FractalSample, AuxSample)| {
        let a = [a.z_re, a.z_im, a.c_re, a.c_im, a.dist_est].map(f32::to_bits);
        (s.iter, s.smooth_frac.to_bits(), a)
    };
    fn plain<O: Orbit>(
        p: &KernelParams,
        x: [f64; 4],
        y: [f64; 4],
        c: bool,
    ) -> [[FractalSample; 4]; 2] {
        let one = |l: usize| samples::<O, 1>(p, [x[l]], [y[l]], c)[0];
        [std::array::from_fn(one), samples::<O, 4>(p, x, y, c)]
    }
    macro_rules! check {
        ($id:expr, $orbit:ty, $swap:expr, $log:expr, $step:ident) => {
            for (julia, cycles) in [(false, false), (false, true), (true, false), (true, true)] {
                let spec = spec($id, julia, 300);
                let tolerance = $id.meta().default_view.span_x / 800.0;
                let p = KernelParams::new($id, &spec, tolerance);
                let mut groups = groups($id, 12);
                groups.push(([0.0, 1.0, -1.0, 0.5], [0.0; 4]));
                groups.push(([f64::NAN, 0.0, 1e200, 0.5], [0.0, f64::INFINITY, 0.0, 0.1]));
                for (x, y) in groups {
                    let old = run_simple_4(&p, x, y, $swap, cycles, $log, $step);
                    let new4 = samples_with_aux::<$orbit, 4>(&p, x, y, cycles);
                    let [plain1, plain4] = plain::<$orbit>(&p, x, y, cycles);
                    for l in 0..4 {
                        let old_aux = eval_simple_aux(&p, x[l], y[l], $swap, cycles, $log, $step);
                        let new = samples_with_aux::<$orbit, 1>(&p, [x[l]], [y[l]], cycles)[0];
                        let place = format!("{:?} {julia} {cycles} {} {}", $id, x[l], y[l]);
                        assert_eq!(bits(old_aux), bits(new), "{place}");
                        assert_eq!(bits(old_aux), bits(new4[l]), "{place}");
                        for sample in [plain1[l], plain4[l], old_aux.0] {
                            let aux = AuxSample::default();
                            assert_eq!(bits((old[l], aux)), bits((sample, aux)), "{place}");
                        }
                    }
                }
            }
        };
    }
    for_each_formula!(check);
}

/// `./dev cargo test --release -p xaos-core --lib shared_loop_speed -- --ignored --nocapture`
#[test]
#[ignore = "measures speed"]
fn shared_loop_speed() {
    use std::{hint::black_box, time::Instant};
    println!(
        "Old time divided by new. {:>7}{:>7}{:>9}{:>9}{:>9}",
        "one", "four", "one aux", "four aux", "cycles"
    );
    macro_rules! check {
        ($id:expr, $orbit:ty, $swap:expr, $log:expr, $step:ident) => {
            for julia in [false, true] {
                let spec = spec($id, julia, 1000);
                let p = black_box(KernelParams::new(
                    $id,
                    &spec,
                    $id.meta().default_view.span_x / 800.0,
                ));
                let points = groups($id, 24);
                let mut best = [[f64::MAX; 2]; 5];
                macro_rules! time {
                    ($row:expr, $new:expr, $x:ident, $y:ident, $e:expr) => {
                        let start = Instant::now();
                        for &($x, $y) in &points {
                            let ($x, $y) = (black_box($x), black_box($y));
                            black_box($e);
                        }
                        let best = &mut best[$row][$new];
                        *best = best.min(start.elapsed().as_secs_f64());
                    };
                }
                let old_one = |x: f64, y: f64| {
                    let (mut zr, mut zi, mut pr, mut pi) = p.init_zp(x, y);
                    if $swap {
                        (zr, zi, pr, pi) = (pr, pi, zr, zi);
                    }
                    let (rp, ip) = (zr * zr, zi * zi);
                    finish_simple(
                        &p,
                        zr,
                        zi,
                        rp,
                        ip,
                        rp + ip,
                        pr,
                        pi,
                        p.max_iterations,
                        false,
                        $log,
                        $step,
                    )
                };
                for _ in 0..15 {
                    time!(0, 0, x, y, [old_one(x[0], y[0]), old_one(x[1], y[1])]);
                    time!(
                        0,
                        1,
                        x,
                        y,
                        [0, 1].map(|l| samples::<$orbit, 1>(&p, [x[l]], [y[l]], false))
                    );
                    time!(
                        1,
                        0,
                        x,
                        y,
                        run_simple_4(&p, x, y, $swap, false, $log, $step)
                    );
                    time!(1, 1, x, y, samples::<$orbit, 4>(&p, x, y, false));
                    time!(
                        2,
                        0,
                        x,
                        y,
                        [0, 1].map(|l| eval_simple_aux(&p, x[l], y[l], $swap, false, $log, $step))
                    );
                    time!(
                        2,
                        1,
                        x,
                        y,
                        [0, 1].map(|l| samples_with_aux::<$orbit, 1>(&p, [x[l]], [y[l]], false))
                    );
                    time!(
                        3,
                        0,
                        x,
                        y,
                        [0, 1, 2, 3]
                            .map(|l| eval_simple_aux(&p, x[l], y[l], $swap, false, $log, $step))
                    );
                    time!(3, 1, x, y, samples_with_aux::<$orbit, 4>(&p, x, y, false));
                    time!(4, 0, x, y, run_simple_4(&p, x, y, $swap, true, $log, $step));
                    time!(4, 1, x, y, samples::<$orbit, 4>(&p, x, y, true));
                }
                let r = best.map(|[old, new]| old / new);
                println!(
                    "{:16}{:8} {:7.2}{:7.2}{:9.2}{:9.2}{:9.2}",
                    $id.shortname(),
                    if julia { "Julia" } else { "" },
                    r[0],
                    r[1],
                    r[2],
                    r[3],
                    r[4]
                );
            }
        };
    }
    for_each_formula!(check);
}
