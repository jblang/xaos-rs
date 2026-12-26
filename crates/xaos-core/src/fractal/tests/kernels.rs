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

//! Samples at normal depth: one point against four, XaoS's steps, bailouts and cycles.

use super::*;

#[test]
fn cardioid_and_bulb_are_interior() {
    let eval = MandelbrotEvaluator::new(MandelbrotConfig::default(), 1e-3);

    for (re, im) in [(0.0, 0.0), (-1.0, 0.0), (-0.5, 0.2), (-1.1, 0.1)] {
        assert!(eval.evaluate_sample(re, im, false).is_interior());
        assert!(eval.evaluate_sample(re, im, true).is_interior());
    }
}

#[test]
fn unrolled_matches_naive_reference() {
    let palette = TrueColorPalette::xaos_default();
    let max_iter = 200;
    let eval = MandelbrotEvaluator::new(
        MandelbrotConfig {
            max_iterations: max_iter,
            bailout_radius_sq: 4.0,
            use_periodicity: false,
        },
        1e-4,
    );

    let naive = |c_re: f64, c_im: f64| -> u32 {
        let mut z_re = c_re;
        let mut z_im = c_im;
        let mut rem = max_iter;
        while z_re * z_re + z_im * z_im < 4.0 && rem > 0 {
            let next_im = 2.0 * z_re * z_im + c_im;
            let next_re = z_re * z_re - z_im * z_im + c_re;
            z_re = next_re;
            z_im = next_im;
            rem -= 1;
        }
        if rem == 0 {
            palette.interior()
        } else {
            palette.exterior(max_iter - rem)
        }
    };

    for iy in -20..=20 {
        for ix in -30..=15 {
            let re = ix as f64 * 0.06;
            let im = iy as f64 * 0.06;
            let color = palette.color_of(eval.evaluate_sample(re, im, false), false, 0.0);
            assert_eq!(color, naive(re, im), "mismatch at ({re}, {im})");
        }
    }
}

#[test]
fn xaos_reference_parity_all_32_formulas() {
    let max_iter = 120u32;

    // Spot-check exact iteration counts computed directly from XaoS/src/engine/formulas.cpp.
    let ref_mandel3 = |cx: f64, cy: f64| -> u32 {
        let (mut zr, mut zi) = (cx, cy);
        let mut rem = max_iter;
        while zr * zr + zi * zi < 4.0 && rem > 0 {
            let rp = zr * zr;
            let ip = zi * zi;
            let nr = zr * (rp - 3.0 * ip) + cx;
            let ni = zi * (3.0 * rp - ip) + cy;
            zr = nr;
            zi = ni;
            rem -= 1;
        }
        if rem == 0 { u32::MAX } else { max_iter - rem }
    };

    let ref_burning_ship = |cx: f64, cy: f64| -> u32 {
        let (mut zr, mut zi) = (cx, cy);
        let mut rem = max_iter;
        while zr * zr + zi * zi < 4.0 && rem > 0 {
            let ar = zr.abs();
            let ai = zi.abs();
            let nr = ar * ar - ai * ai + cx;
            let ni = 2.0 * ar * ai + cy;
            zr = nr;
            zi = ni;
            rem -= 1;
        }
        if rem == 0 { u32::MAX } else { max_iter - rem }
    };

    let ref_mbar = |cx: f64, cy: f64| -> u32 {
        let (mut zr, mut zi) = (cx, cy);
        let mut rem = max_iter;
        while zr * zr + zi * zi < 4.0 && rem > 0 {
            let nr = zr * zr - zi * zi + cx;
            let ni = -2.0 * zr * zi + cy;
            zr = nr;
            zi = ni;
            rem -= 1;
        }
        if rem == 0 { u32::MAX } else { max_iter - rem }
    };

    let ref_newton3 = |x: f64, y: f64| -> u32 {
        // XaoS Newton INIT swaps z and p with STARTZERO (so z0 = (x, y), p = (0, 0)).
        let (mut zr, mut zi) = (x, y);
        let mut n = 1.0_f64;
        let mut rem = max_iter;
        while n > 1e-6 && rem > 0 {
            let zr2 = zr * zr;
            let zi2 = zi * zi;
            let sqrr = zr2 - zi2;
            let sqri = zr2 + zi2;
            let inv = (1.0 / 3.0) / (sqri * sqri);
            let nzi = (2.0 / 3.0) * zi - 2.0 * zr * zi * inv;
            let nzr = (2.0 / 3.0) * zr + sqrr * inv;
            let dzr = zr - nzr;
            let dzi = zi - nzi;
            n = dzr * dzr + dzi * dzi;
            zr = nzr;
            zi = nzi;
            rem -= 1;
        }
        if n > 1e-6 { u32::MAX } else { max_iter - rem }
    };

    let ref_phoenix_default = |x: f64, y: f64| -> u32 {
        let (mut zr, mut zi) = (x, y);
        let (pr, pi) = (0.56667, -0.5);
        let (mut zpr, mut zpi) = (0.0, 0.0);
        let mut rem = max_iter;
        while zr * zr + zi * zi < 4.0 && rem > 0 {
            let nr = zr * zr - zi * zi + pr + pi * zpr;
            let ni = 2.0 * zr * zi + pi * zpi;
            zpr = zr;
            zpi = zi;
            zr = nr;
            zi = ni;
            rem -= 1;
        }
        if rem == 0 { u32::MAX } else { max_iter - rem }
    };

    let ref_barnsley1_default = |x: f64, y: f64| -> u32 {
        let (mut zr, mut zi) = (x, y);
        let (pr, pi) = (-0.6, 1.1);
        let mut rem = max_iter;
        while zr * zr + zi * zi < 4.0 && rem > 0 {
            let rx = if zr < 0.0 { zr + 1.0 } else { zr - 1.0 };
            let nr = rx * pr - zi * pi;
            let ni = rx * pi + zi * pr;
            zr = nr;
            zi = ni;
            rem -= 1;
        }
        if rem == 0 { u32::MAX } else { max_iter - rem }
    };

    let ref_carpet_default = |x: f64, y: f64| -> u32 {
        let (mut zr, mut zi) = (x, y);
        let (pr, pi) = (1.0, 1.0);
        if zr < 0.0 || zr > pr || zi < 0.0 || zi > pi {
            zr = 0.5;
            zi = 0.5;
        }
        let mut rem = max_iter;
        while (zr < pr / 3.0 || zr > 2.0 * pr / 3.0 || zi < pi / 3.0 || zi > 2.0 * pi / 3.0)
            && rem > 0
        {
            zr *= 3.0;
            zi *= 3.0;
            if zr > 2.0 * pr {
                zr -= 2.0 * pr;
            } else if zr > pr {
                zr -= pr;
            }
            if zi > 2.0 * pi {
                zi -= 2.0 * pi;
            } else if zi > pi {
                zi -= pi;
            }
            rem -= 1;
        }
        if rem == 0 { u32::MAX } else { max_iter - rem }
    };

    let ref_circle7 = |x: f64, y: f64| -> u32 {
        let (mut zr, mut zi) = (x, y);
        let mut rem = max_iter;
        while zr * zr + zi * zi < 1.0 && rem > 0 {
            zr *= 3.0;
            zi *= 3.0;
            if (zi - 2.0) * (zi - 2.0) + zr * zr < 1.0 {
                zi -= 2.0;
            }
            if (zi + 2.0) * (zi + 2.0) + zr * zr < 1.0 {
                zi += 2.0;
            }
            if (zi - 1.0) * (zi - 1.0) + (zr - 1.732_050_8) * (zr - 1.732_050_8) < 1.0 {
                zi -= 1.0;
                zr -= 1.732_050_8;
            }
            if (zi + 1.0) * (zi + 1.0) + (zr - 1.732_050_8) * (zr - 1.732_050_8) < 1.0 {
                zi += 1.0;
                zr -= 1.732_050_8;
            }
            if (zi - 1.0) * (zi - 1.0) + (zr + 1.732_050_8) * (zr + 1.732_050_8) < 1.0 {
                zi -= 1.0;
                zr += 1.732_050_8;
            }
            if (zi + 1.0) * (zi + 1.0) + (zr + 1.732_050_8) * (zr + 1.732_050_8) < 1.0 {
                zi += 1.0;
                zr += 1.732_050_8;
            }
            rem -= 1;
        }
        if rem == 0 { u32::MAX } else { max_iter - rem }
    };

    let check_points = |id: FormulaId, pts: &[(f64, f64)], expected: &dyn Fn(f64, f64) -> u32| {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = max_iter;
        let eval = FormulaEvaluator::from_spec(&spec, 0.0);
        for &(x, y) in pts {
            assert_eq!(
                eval.evaluate_sample(x, y, false).iter,
                expected(x, y),
                "{id:?} parity mismatch at ({x}, {y})"
            );
        }
    };

    let pts = [
        (0.0, 0.0),
        (0.25, 0.35),
        (-0.5, 0.6),
        (0.8, -0.4),
        (1.1, 0.2),
        (0.45, 0.45),
        (0.12, 0.78),
    ];
    check_points(FormulaId::Mandel3, &pts, &ref_mandel3);
    check_points(FormulaId::BurningShip, &pts, &ref_burning_ship);
    check_points(FormulaId::Mbar, &pts, &ref_mbar);
    check_points(FormulaId::Newton, &[(0.5, 0.5), (-0.5, 0.8), (1.0, 0.0), (0.1, -0.2)], &ref_newton3);
    check_points(FormulaId::Phoenix, &pts, &ref_phoenix_default);
    check_points(FormulaId::Barnsley, &pts, &ref_barnsley1_default);
    check_points(FormulaId::Carpet, &pts, &ref_carpet_default);
    check_points(FormulaId::Circle7, &pts, &ref_circle7);

    // Every single one of the 32 formulas must produce non-trivial contrast (at least 2 distinct
    // iteration values) across its default viewport.
    for id in FormulaId::ALL {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = max_iter;
        let eval = FormulaEvaluator::from_spec(&spec, 0.0);
        let dv = id.meta().default_view;
        let mut seen = std::collections::HashSet::new();
        for iy in 0..16 {
            let y = dv.center_y - 0.48 * dv.span_y + (iy as f64 / 15.0) * 0.96 * dv.span_y;
            for ix in 0..16 {
                let x = dv.center_x - 0.48 * dv.span_x + (ix as f64 / 15.0) * 0.96 * dv.span_x;
                seen.insert(eval.evaluate_sample(x, y, false).iter);
            }
        }
        assert!(
            seen.len() >= 2,
            "{id:?} produced uniform output ({seen:?}) across default_view"
        );
    }
}

#[test]
fn pole_and_singularity_safety_rational_and_newton_formulas() {
    let poles = [
        (0.0, 0.0),
        (-1.0, 0.0),
        (1.0, 0.0),
        (2.0, 0.0),
        (-2.0, 0.0),
    ];
    for id in [
        FormulaId::Newton,
        FormulaId::Newton4,
        FormulaId::Magnet,
        FormulaId::Magnet2,
        FormulaId::Catseye,
    ] {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 80;
        let eval = FormulaEvaluator::from_spec(&spec, 0.0);

        for &(x, y) in &poles {
            let s = eval.evaluate_sample(x, y, false);
            assert!(
                s.smooth_frac.is_finite() && (0.0..1.0).contains(&s.smooth_frac),
                "{id:?} scalar pole ({x}, {y}) produced bad smooth_frac {}",
                s.smooth_frac
            );
            let s4 = eval.evaluate_4_samples([x, x + 0.01, x, x - 0.01], [y; 4], false);
            for sample in s4 {
                assert!(
                    sample.smooth_frac.is_finite() && (0.0..1.0).contains(&sample.smooth_frac),
                    "{id:?} 4-wide pole ({x}, {y}) produced bad smooth_frac {}",
                    sample.smooth_frac
                );
            }
        }
    }
}

#[test]
fn simd_4_aux_and_periodicity_match_scalar_lane_for_lane() {
    use crate::fractal::kernels::{FormulaEvaluator, KernelParams};

    let xs = [-2.1, -0.75, 0.25, 0.42];
    let ys = [0.15, -0.1, 0.0, 0.61];
    let formulas = [
        FormulaId::Mandel,
        FormulaId::Mandel3,
        FormulaId::Mandel4,
        FormulaId::Mandel5,
        FormulaId::Mandel6,
        FormulaId::Mandel9,
        FormulaId::BurningShip,
    ];

    for formula in formulas {
        for is_julia in [false, true] {
            for check_peri in [false, true] {
                let spec = FractalSpec {
                    formula: formula.into(),
                    mode: if is_julia {
                        FractalMode::Julia {
                            seed_re: BigFixed::from_f64(0.2754172970839669, 4),
                            seed_im: BigFixed::from_f64(-0.0067143955333554, 4),
                        }
                    } else {
                        FractalMode::Parameter
                    },
                    plane: PlaneTransform::InvLambda,
                    z0_offset: (0.0, 0.0),
                    max_iterations: 227,
                    bailout_sq: 256.0,
                    use_periodicity: check_peri,
                };
                let ev = FormulaEvaluator::Kernel(KernelParams::new(formula, &spec, 1e-4));
                let s4 = ev.evaluate_4_samples(xs, ys, check_peri);
                let a4 = ev.evaluate_4_samples_with_aux(xs, ys, check_peri);
                for lane in 0..4 {
                    let s1 = ev.evaluate_sample(xs[lane], ys[lane], check_peri);
                    let (a1s, a1) = ev.evaluate_sample_with_aux(xs[lane], ys[lane], check_peri);
                    assert_eq!(s4[lane].iter, s1.iter, "{formula:?} julia={is_julia} peri={check_peri} lane={lane}");
                    assert!((s4[lane].smooth_frac - s1.smooth_frac).abs() < 1e-5);
                    assert_eq!(a4[lane].0.iter, a1s.iter, "{formula:?} aux julia={is_julia} peri={check_peri} lane={lane}");
                    assert_eq!(a4[lane].1.z_re.to_bits(), a1.z_re.to_bits());
                    assert_eq!(a4[lane].1.z_im.to_bits(), a1.z_im.to_bits());
                }
            }
        }
    }
}

#[test]
fn magnet_postcalc_matches_xaos_for_escape_and_aux() {
    for id in [FormulaId::Magnet, FormulaId::Magnet2] {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 100;
        spec.bailout_sq = 4.0;
        let eval = FormulaEvaluator::from_spec(&spec, 0.0);

        // Escaping to infinity: (1.4, -1.3) escapes quickly in both Magnet and Magnet2,
        // so inverted iter = rem - 1 is > 80.
        let s_inf = eval.evaluate_sample(1.4, -1.3, false);
        let (s_inf_aux, a_inf) = eval.evaluate_sample_with_aux(1.4, -1.3, false);
        assert_eq!(s_inf.iter, s_inf_aux.iter, "{id:?} scalar vs aux iter mismatch");
        assert!((s_inf.smooth_frac - s_inf_aux.smooth_frac).abs() < 1e-6);
        let (exp_iter, exp_zr, exp_zi) = match id {
            FormulaId::Magnet => (86, -12.716_408_f32, 0.616_732_7_f32),
            FormulaId::Magnet2 => (89, 2.211_165_f32, 3.172_272_5_f32),
            _ => unreachable!(),
        };
        assert_eq!(s_inf.iter, exp_iter, "{id:?} should invert infinity-escape iter");
        assert!(
            (a_inf.z_re - exp_zr).abs() < 1e-4 && (a_inf.z_im - exp_zi).abs() < 1e-4,
            "{id:?} POSTCALC must scale z by 0.08/bailout, got ({}, {}), expected ({exp_zr}, {exp_zi})",
            a_inf.z_re,
            a_inf.z_im
        );

        // Converging to 1: (-2.0, 0.0) converges in very few steps (not inverted).
        let s_conv = eval.evaluate_sample(-2.0, 0.0, false);
        let (s_conv_aux, a_conv) = eval.evaluate_sample_with_aux(-2.0, 0.0, false);
        assert_eq!(s_conv.iter, s_conv_aux.iter);
        assert!(!s_conv.is_interior() && s_conv.iter < 20, "{id:?} converging iter should be small, got {}", s_conv.iter);
        assert!(
            (a_conv.z_re as f64 - 1.0).hypot(a_conv.z_im as f64) < 0.2,
            "{id:?} converging aux should stay near (1, 0), got ({}, {})",
            a_conv.z_re,
            a_conv.z_im
        );
    }

    assert!(!FormulaId::Beryl.meta().has_periodicity);
    assert!(!FormulaId::Mlambda.meta().has_periodicity);
}

#[test]
fn mandel_4wide_periodicity_matches_scalar_and_nan_safe() {
    let eval = MandelbrotEvaluator::new(
        MandelbrotConfig {
            max_iterations: 500,
            bailout_radius_sq: 256.0,
            use_periodicity: true,
        },
        1e-4,
    );

    // Mixed exterior, boundary, period-2/3/5 bulbs, and interior.
    let packets: [([f64; 4], [f64; 4]); 4] = [
        ([-1.25, -0.125, -0.75, 0.35], [0.0, 0.744, 0.05, 0.35]),
        ([-0.7436, -0.7435, -0.7437, -0.7438], [0.1318, 0.1318, 0.1318, 0.1318]),
        ([-1.755, -0.5, -0.15, 0.5], [0.0, 0.56, 1.03, 0.0]),
        ([-0.1568, -0.1568, -0.1568, -0.1568], [1.0322, 1.0323, 1.0324, 1.0325]),
    ];
    for (cx, cy) in packets {
        let got = eval.evaluate_4_samples(cx, cy, true);
        for lane in 0..4 {
            let exp = eval.evaluate_sample(cx[lane], cy[lane], true);
            assert_eq!(got[lane].iter, exp.iter, "peri 4wide mismatch at ({}, {})", cx[lane], cy[lane]);
            assert_eq!(got[lane].is_interior(), exp.is_interior());
        }
    }

    // NaN lane escapes at iter 0 without corrupting sibling lanes.
    for nan_lane in 0..4 {
        let mut cx = [-0.7436, -1.25, 0.5, -0.12];
        let cy = [0.1318, 0.01, 0.0, 0.74];
        cx[nan_lane] = f64::NAN;
        let got = eval.evaluate_4_samples(cx, cy, true);
        assert_eq!(got[nan_lane].iter, 0, "NaN lane {nan_lane} must escape at iter 0");
        for lane in 0..4 {
            if lane != nan_lane {
                let exp = eval.evaluate_sample(cx[lane], cy[lane], true);
                assert_eq!(got[lane].iter, exp.iter);
            }
        }
    }
}

#[test]
fn single_points_match_groups_at_any_iteration_limit() {
    for id in FormulaId::ALL {
        for mode in [
            FractalMode::Parameter,
            FractalMode::Julia {
                seed_re: BigFixed::from_f64(-0.12, 2),
                seed_im: BigFixed::from_f64(0.74, 2),
            },
        ] {
            // Limits that are not multiples of 8 used to break cycle detection in groups.
            for limit in [7, 16, 17, 248, 250, 251] {
                let mut spec = FractalSpec::for_formula(id);
                spec.mode = mode.clone();
                spec.max_iterations = limit;
                let eval = FormulaEvaluator::from_spec(&spec, 1e-4);
                let view = id.meta().default_view;
                for i in 0..800 {
                    let (column, row) = (i % 25 * 4, i / 25);
                    let x = std::array::from_fn(|lane| {
                        let across = (column + lane) as f64 / 100.0 - 0.5;
                        view.center_x + view.span_x * across
                    });
                    let y = view.center_y + view.span_y * (row as f64 / 32.0 - 0.5);
                    for check in [false, true] {
                        let four = eval.evaluate_4_samples(x, [y; 4], check);
                        let one = x.map(|x| eval.evaluate_sample(x, y, check));
                        assert_eq!(one, four, "{id:?} {limit} {check} at {x:?}, {y}");
                        for s in one {
                            assert!((0.0..1.0).contains(&s.smooth_frac), "{id:?} {limit} {s:?}");
                        }
                    }
                }
            }
        }
    }
}

#[test]
fn mandelbrot_groups_match_single_points_at_low_bailouts() {
    for (bailout_sq, max_iterations) in [(0.9, 251), (0.9, 200), (2.0, 251), (3.9, 500)] {
        let eval = MandelbrotEvaluator::new(
            MandelbrotConfig {
                max_iterations,
                bailout_radius_sq: bailout_sq,
                use_periodicity: true,
            },
            1e-4,
        );
        for i in 0..2400 {
            let (column, row) = (i % 20 * 8, i / 20);
            let x: [f64; 8] =
                std::array::from_fn(|lane| -2.0 + (column + lane) as f64 * (2.6 / 160.0));
            let y = -1.2 + row as f64 * 0.02;
            for check in [false, true] {
                let one = x.map(|x| eval.evaluate_sample(x, y, check));
                let eight = eval.evaluate_8_samples(x, [y; 8], check);
                let four = [0, 4].map(|at| {
                    eval.evaluate_4_samples(std::array::from_fn(|l| x[at + l]), [y; 4], check)
                });
                let ctx = format!("{bailout_sq} {max_iterations} {check} at {x:?}, {y}");
                assert_eq!(one, eight, "{ctx}");
                assert_eq!(one[..4], four[0], "{ctx}");
                assert_eq!(one[4..], four[1], "{ctx}");
            }
        }
    }
    // -1 starts outside a circle of radius 0.95, then alternates between 0 and -1.
    let mut spec = FractalSpec::for_formula(FormulaId::Mandel);
    spec.bailout_sq = 0.9;
    spec.max_iterations = 251;
    let eval = FormulaEvaluator::from_spec(&spec, 1e-4);
    assert!(!eval.evaluate_sample(-1.0, 0.0, false).is_interior());
    assert!(!eval.evaluate_4_samples([-1.0; 4], [0.0; 4], false)[0].is_interior());
}

#[test]
fn mandelbrot_groups_detect_cycles_like_single_points() {
    // Points near the boundary, where cycles take long to settle.
    let step = 3.0 / 400.0;
    for max_iterations in [248, 250, 1003] {
        let config = MandelbrotConfig {
            max_iterations,
            ..MandelbrotConfig::default()
        };
        let eval = MandelbrotEvaluator::new(config, step * 0.1);
        for i in 0..30_000 {
            let (column, row) = (i % 100 * 4, i / 100);
            let x = std::array::from_fn(|lane| -2.25 + (column + lane) as f64 * step);
            let y = -1.125 + row as f64 * step;
            let four = eval.evaluate_4_samples(x, [y; 4], true);
            let one = x.map(|x| eval.evaluate_sample(x, y, true));
            assert_eq!(one, four, "{max_iterations} at {x:?}, {y}");
        }
    }
}

/// With a bailout below 4 an orbit can leave and come back, so a loop that only looks after
/// every few steps misses it.
#[test]
fn four_points_match_one_with_low_bailouts() {
    for id in FormulaId::ALL {
        for (bailout, cycles) in [(0.5, false), (0.5, true), (1.5, false), (1.5, true)] {
            let mut spec = FractalSpec::for_formula(id);
            spec.bailout_sq = bailout;
            spec.max_iterations = 300;
            let ev = FormulaEvaluator::from_spec(&spec, 1e-9);
            for i in 0..50 * 25 {
                let x = std::array::from_fn(|l| (i % 25 * 4 + l) as f64 * 0.04 - 2.0);
                let y = [(i / 25) as f64 * 0.08 - 1.97; 4];
                let four = ev.evaluate_4_samples(x, y, cycles);
                let one = x.map(|x| ev.evaluate_sample(x, y[0], cycles));
                assert_eq!(four, one, "{id:?} bailout {bailout} at {x:?}, {y:?}");
                let aux = ev.evaluate_4_samples_with_aux(x, y, cycles).map(|(s, _)| s);
                assert_eq!(aux, one, "{id:?} auxiliary, bailout {bailout} at {x:?}, {y:?}");
            }
        }
    }
}

/// Asking for the last `z` or the distance must not change the picture.
#[test]
fn auxiliary_output_keeps_the_plain_samples() {
    let bits = |s: FractalSample| (s.iter, s.smooth_frac.to_bits());
    let mut failures = Vec::new();
    for id in FormulaId::ALL {
        let view = id.meta().default_view;
        for (julia, cycles) in [(false, false), (false, true), (true, false), (true, true)] {
            let mut spec = FractalSpec::for_formula(id);
            spec.max_iterations = 300;
            spec.mode = if julia {
                FractalMode::Julia {
                    seed_re: BigFixed::from_f64(0.31, 2),
                    seed_im: BigFixed::from_f64(-0.24, 2),
                }
            } else {
                FractalMode::Parameter
            };
            let ev = FormulaEvaluator::from_spec(&spec, view.span_x / 800.0);
            // A grid, then the points where formulas divide by zero or change sides.
            let grid = |i: usize, n: usize| i as f64 / (n - 1) as f64 - 0.5;
            let mut groups: Vec<([f64; 4], [f64; 4])> = (0..24 * 6)
                .map(|i| {
                    let x = std::array::from_fn(|l| {
                        view.center_x + 1.2 * view.span_x * grid(i % 6 * 4 + l, 24)
                    });
                    (x, [view.center_y + 1.2 * view.span_y * grid(i / 6, 24); 4])
                })
                .collect();
            groups.push(([0.0, 1.0, -1.0, 0.5], [0.0; 4]));
            groups.push(([0.0, 1.0, -1.0, 1e-9], [0.0, 1.0, -1.0, 1e-9]));

            let (mut count, mut smooth, mut example) = (0, 0, String::new());
            for (x, y) in groups {
                let four = ev.evaluate_4_samples_with_aux(x, y, cycles);
                for l in 0..4 {
                    let plain = ev.evaluate_sample(x[l], y[l], cycles);
                    for (name, other) in [
                        ("one", ev.evaluate_sample_with_aux(x[l], y[l], cycles).0),
                        ("four", four[l].0),
                        (
                            "distance",
                            ev.evaluate_sample_with_de(x[l], y[l], cycles, 0.01).0,
                        ),
                    ] {
                        if bits(other) != bits(plain) {
                            count += usize::from(other.iter != plain.iter);
                            smooth += usize::from(other.iter == plain.iter);
                            if example.is_empty() || other.iter != plain.iter {
                                example =
                                    format!("{name} ({}, {}): {plain:?} {other:?}", x[l], y[l]);
                            }
                        }
                    }
                }
            }
            if count + smooth > 0 {
                failures.push(format!(
                    "{id:?} julia={julia} cycles={cycles}: {count} counts, {smooth} fractions. {example}"
                ));
            }
        }
    }
    assert!(failures.is_empty(), "{}", failures.join("\n"));
}

/// Prints how many times faster one group of four points is than four single points.
///
/// `./dev cargo test --release -p xaos-core --lib four_lane_speed -- --ignored --nocapture`
#[test]
#[ignore = "measures speed"]
fn four_lane_speed() {
    use std::hint::black_box;
    use std::time::Instant;

    /// Groups of neighbors, `columns` to the full width, from `rows` rows of a view.
    fn groups(v: DefaultView, columns: usize, rows: usize) -> Vec<([f64; 4], [f64; 4])> {
        let at = |i: usize, n: usize| (i as f64 + 0.5) / n as f64 - 0.5;
        (0..rows * columns / 4)
            .map(|i| {
                let (row, first) = (i / (columns / 4), i % (columns / 4) * 4);
                let x = std::array::from_fn(|l| v.center_x + v.span_x * at(first + l, columns));
                (x, [v.center_y + v.span_y * at(row, rows); 4])
            })
            .collect()
    }

    /// Time of four single points divided by the time of one group. Best of several runs.
    fn ratio(
        ev: &FormulaEvaluator,
        points: &[([f64; 4], [f64; 4])],
        cycles: bool,
        aux: bool,
    ) -> f64 {
        let mut best = [f64::MAX; 2];
        for _ in 0..5 {
            for (four, best) in best.iter_mut().enumerate() {
                let start = Instant::now();
                for &(x, y) in points {
                    let (x, y) = (black_box(x), black_box(y));
                    match (four == 1, aux) {
                        (true, false) => _ = black_box(ev.evaluate_4_samples(x, y, cycles)),
                        (true, true) => _ = black_box(ev.evaluate_4_samples_with_aux(x, y, cycles)),
                        (false, false) => {
                            _ = black_box(std::array::from_fn::<_, 4, _>(|l| {
                                ev.evaluate_sample(x[l], y[l], cycles)
                            }))
                        }
                        (false, true) => {
                            _ = black_box(std::array::from_fn::<_, 4, _>(|l| {
                                ev.evaluate_sample_with_aux(x[l], y[l], cycles)
                            }))
                        }
                    }
                }
                *best = best.min(start.elapsed().as_secs_f64());
            }
        }
        best[0] / best[1]
    }

    println!("whole: default view. out: 3 times as wide. edge, in: the tile, 1/16 as wide, where");
    println!(
        "neighbors differ most, and with most points at the limit (share in %). 1,000 iterations,"
    );
    println!("or 10,000 for edge10k. cycle: whole with cycle detection. aux: with the last z.");
    println!(
        "{:12}{:>7}{:>7}{:>7}{:>7}{:>5}{:>9}{:>7} |{:>10}{:>7}{:>7}{:>7}",
        "", "whole", "out", "edge", "in", "%", "edge10k", "cycle", "aux whole", "out", "edge", "in"
    );
    for id in FormulaId::ALL {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 1000;
        let whole = id.meta().default_view;
        let ev = FormulaEvaluator::from_spec(&spec, whole.span_x / 800.0);

        let (mut edge, mut inside) = ((-1.0, whole), (-1.0, whole));
        for tile in 0..256 {
            let at = |i: i32| (f64::from(i) + 0.5) / 16.0 - 0.5;
            let view = DefaultView {
                center_x: whole.center_x + whole.span_x * at(tile % 16),
                center_y: whole.center_y + whole.span_y * at(tile / 16),
                span_x: whole.span_x / 16.0,
                span_y: whole.span_y / 16.0,
            };
            let (mut wasted, mut full) = (0.0, 0.0);
            for (x, y) in groups(view, 800, 4).into_iter().step_by(13) {
                let steps = ev.evaluate_4_samples(x, y, false).map(|s| {
                    full += f64::from(s.is_interior());
                    if s.is_interior() {
                        1000.0
                    } else {
                        f64::from(s.iter)
                    }
                });
                wasted += 4.0 * steps.into_iter().fold(0.0, f64::max) - steps.iter().sum::<f64>();
            }
            if wasted > edge.0 {
                edge = (wasted, view);
            }
            if full > inside.0 {
                inside = (full, view);
            }
        }

        let out = DefaultView {
            span_x: whole.span_x * 3.0,
            span_y: whole.span_y * 3.0,
            ..whole
        };
        let [whole, out, edge, inside] = [whole, out, edge.1, inside.1].map(|v| groups(v, 800, 12));
        let full = inside
            .iter()
            .flat_map(|&(x, y)| ev.evaluate_4_samples(x, y, false))
            .filter(|s| s.is_interior())
            .count();
        let mut deep = spec.clone();
        deep.max_iterations = 10_000;
        let deep = FormulaEvaluator::from_spec(&deep, 0.0);
        let plain = [&whole, &out, &edge, &inside].map(|v| ratio(&ev, v, false, false));
        let aux = [&whole, &out, &edge, &inside].map(|v| ratio(&ev, v, false, true));
        let edge10k = ratio(&deep, &edge, false, false);
        let cycle = if id.meta().has_periodicity {
            format!("{:.2}", ratio(&ev, &whole, true, false))
        } else {
            "-".into()
        };
        println!(
            "{:12}{:7.2}{:7.2}{:7.2}{:7.2}{:5.0}{:9.2}{:>7} |{:10.2}{:7.2}{:7.2}{:7.2}",
            id.shortname(),
            plain[0],
            plain[1],
            plain[2],
            plain[3],
            full as f64 / 96.0,
            edge10k,
            cycle,
            aux[0],
            aux[1],
            aux[2],
            aux[3]
        );
    }
}
