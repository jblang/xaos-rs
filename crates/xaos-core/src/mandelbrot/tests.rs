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

use super::*;
use crate::bigfixed::BigFixed;
use crate::palette::TrueColorPalette;

#[test]
fn cardioid_and_bulb_are_interior() {
    let eval = MandelbrotEvaluator::new(MandelbrotConfig::default(), 1e-3);

    for (re, im) in [(0.0, 0.0), (-1.0, 0.0), (-0.5, 0.2), (-1.1, 0.1)] {
        assert!(eval.evaluate_sample(re, im, false).is_interior());
        assert!(eval.evaluate_sample(re, im, true).is_interior());
    }
}

#[test]
fn simd_4_pixels_matches_scalar_grid() {
    let eval = MandelbrotEvaluator::new(
        MandelbrotConfig {
            max_iterations: 300,
            bailout_radius_sq: 4.0,
            use_periodicity: true,
        },
        1e-4,
    );

    for check_peri in [false, true] {
        for iy in -20..=20 {
            let im = iy as f64 * 0.06;
            for ix in (-28..12).step_by(4) {
                let re4 = [
                    ix as f64 * 0.06,
                    (ix + 1) as f64 * 0.06,
                    (ix + 2) as f64 * 0.06,
                    (ix + 3) as f64 * 0.06,
                ];
                let im4 = [im; 4];
                let got = eval.evaluate_4_samples(re4, im4, check_peri);
                for lane in 0..4 {
                    let expected = eval.evaluate_sample(re4[lane], im4[lane], check_peri);
                    assert_eq!(
                        got[lane].iter, expected.iter,
                        "mismatch peri={check_peri} at ({}, {im})",
                        re4[lane]
                    );
                }
            }
        }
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
fn perturbation_matches_standard_f64_with_and_without_rebase() {
    let max_iter = 400;
    let config = MandelbrotConfig {
        max_iterations: max_iter,
        bailout_radius_sq: 4.0,
        use_periodicity: false,
    };
    let std_eval = MandelbrotEvaluator::new(config, 0.0);

    let origin_x_f = -0.743643887037151;
    let origin_y_f = 0.13182590420533;
    let span = 1e-6;
    let frac = BigFixed::required_frac_limbs(span);
    let origin_x = BigFixed::from_f64(origin_x_f, frac);
    let origin_y = BigFixed::from_f64(origin_y_f, frac);

    // 1) Long-lived reference orbit at center.
    let good_orbit = ReferenceOrbit::compute(&origin_x, &origin_y, max_iter, 4.0);
    let pert = PerturbationEvaluator::new(&good_orbit, 0.0, 0.0, 1.0, max_iter, 4.0, None);

    // 2) Intentionally early-escaping reference orbit to stress Zhuoran rebasing.
    let bad_x = origin_x.add_f64(0.5 * span);
    let bad_y = origin_y.add_f64(0.5 * span);
    let bad_orbit = ReferenceOrbit::compute(&bad_x, &bad_y, max_iter, 4.0);
    let pert_rebase =
        PerturbationEvaluator::new(&bad_orbit, 0.5 * span, 0.5 * span, 1.0, max_iter, 4.0, None);

    for iy in -8..=8 {
        let dy = iy as f64 * (span / 16.0);
        for ix in (-8..8).step_by(4) {
            let dx4 = [
                ix as f64 * (span / 16.0),
                (ix + 1) as f64 * (span / 16.0),
                (ix + 2) as f64 * (span / 16.0),
                (ix + 3) as f64 * (span / 16.0),
            ];
            let dy4 = [dy; 4];
            let p4 = pert.evaluate_4_samples(dx4, dy4);
            for lane in 0..4 {
                let expected =
                    std_eval.evaluate_sample(origin_x_f + dx4[lane], origin_y_f + dy, false);
                assert_eq!(
                    p4[lane].iter, expected.iter,
                    "good orbit mismatch at ({}, {dy})",
                    dx4[lane]
                );
                let rebased = pert_rebase.evaluate_sample(dx4[lane], dy);
                assert_eq!(
                    rebased.iter, expected.iter,
                    "rebased orbit mismatch at ({}, {dy})",
                    dx4[lane]
                );
            }
        }
    }
}

#[test]
fn deep_perturbation_at_1e50_and_1e200_produces_detail() {
    // Seahorse valley mini-region coordinate.
    let cx_base = -0.7436438870371587;
    let cy_base = 0.13182590420531197;

    for (span, scale, max_iter) in [
        (1e-50_f64, 1.0_f64, 1200u32),
        (1e-200_f64, 1e-200_f64, 1500u32),
    ] {
        let frac = BigFixed::required_frac_limbs(span);
        let cx = BigFixed::from_f64(cx_base, frac);
        let cy = BigFixed::from_f64(cy_base, frac);
        let orbit = ReferenceOrbit::compute(&cx, &cy, max_iter, 4.0);
        let pert = PerturbationEvaluator::new(&orbit, 0.0, 0.0, scale, max_iter, 4.0, None);

        let mut distinct = std::collections::HashSet::new();
        for iy in -4..=4 {
            for ix in -4..=4 {
                let dx = ix as f64 * (span / 8.0);
                let dy = iy as f64 * (span / 8.0);
                distinct.insert(pert.evaluate_sample(dx, dy).iter);
            }
        }
        assert!(!distinct.is_empty(), "no pixels rendered at span={span:e}");
    }
}

#[test]
fn reference_orbit_extend_matches_fresh_compute() {
    let frac = BigFixed::required_frac_limbs(1e-40);
    let cx = BigFixed::from_f64(-0.7436438870371587, frac);
    let cy = BigFixed::from_f64(0.13182590420531197, frac);

    let full = ReferenceOrbit::compute(&cx, &cy, 500, 4.0);
    let mut ext = ReferenceOrbit::compute(&cx, &cy, 120, 4.0);
    ext.extend(500, 4.0);

    assert_eq!(ext.escaped, full.escaped);
    assert_eq!(ext.z_re, full.z_re);
    assert_eq!(ext.z_im, full.z_im);
    assert_eq!(ext.bla.num_levels(), full.bla.num_levels());
}

#[test]
fn bla_matches_bigfixed_ground_truth_across_depths() {
    let palette = TrueColorPalette::xaos_default();
    let cx_base = -0.7436438870371587;
    let cy_base = 0.13182590420531197;

    for (span, scale, max_iter) in [
        (5e-13_f64, 1.0_f64, 1500u32),
        (1e-25_f64, 1.0_f64, 4000u32),
        (1e-50_f64, 1.0_f64, 6000u32),
        (1e-160_f64, 1e-160_f64, 3500u32),
    ] {
        let frac = BigFixed::required_frac_limbs(span);
        let cx = BigFixed::from_f64(cx_base, frac);
        let cy = BigFixed::from_f64(cy_base, frac);
        let orbit = ReferenceOrbit::compute(&cx, &cy, max_iter, 4.0);
        assert!(
            orbit.bla.num_levels() >= 4,
            "expected BLA tree with >= 4 levels at span={span:e}, got {}",
            orbit.bla.num_levels()
        );

        let pert = PerturbationEvaluator::new(&orbit, 0.0, 0.0, scale, max_iter, 4.0, None);

        let mut mismatches = 0usize;
        for iy in -2..=2 {
            let dy = iy as f64 * (span / 4.0);
            let px_y = cy.add_f64(dy);
            let dx4 = [
                -2.0 * (span / 4.0),
                -1.0 * (span / 4.0),
                0.0,
                1.0 * (span / 4.0),
            ];
            let got4 = pert.evaluate_4_samples(dx4, [dy; 4]);
            for lane in 0..4 {
                let dx = dx4[lane];
                let px_x = cx.add_f64(dx);
                let expected = evaluate_bigfixed(&px_x, &px_y, max_iter, 4.0, &palette);
                let got1 = palette.color_of(pert.evaluate_sample(dx, dy), false, 0.0);
                let got4_c = palette.color_of(got4[lane], false, 0.0);
                let (got_it, _) = pert.evaluate_iterations(dx, dy);
                let got_it_color = if got_it >= max_iter {
                    palette.interior()
                } else {
                    palette.exterior(got_it)
                };
                if got1 != expected || got4_c != expected || got_it_color != expected {
                    mismatches += 1;
                }
            }
        }
        assert_eq!(
            mismatches, 0,
            "span={span:e} (max_iter={max_iter}): {mismatches}/20 mismatched BigFixed ground truth"
        );
    }
}

#[test]
fn bla_matches_non_bla_perturbation_near_minibrot_and_escaped_ref() {
    let span = 1e-20_f64;
    let frac = BigFixed::required_frac_limbs(span);

    // 1) Long-lived unescaped reference orbit near Seahorse valley boundary.
    let cx1 = BigFixed::from_f64(-0.7436438870371587, frac);
    let cy1 = BigFixed::from_f64(0.13182590420531197, frac);
    let orbit_bla_1 = ReferenceOrbit::compute(&cx1, &cy1, 3000, 4.0);
    let orbit_nobla_1 = orbit_bla_1.clone_without_bla();

    // 2) Escaped reference orbit (well outside boundary) to stress rebasing + exhaustion.
    let cx2 = BigFixed::from_f64(-0.7436438870371587 + 1e-3, frac);
    let cy2 = BigFixed::from_f64(0.13182590420531197 + 1e-3, frac);
    let orbit_bla_2 = ReferenceOrbit::compute(&cx2, &cy2, 1200, 4.0);
    let orbit_nobla_2 = orbit_bla_2.clone_without_bla();
    assert!(orbit_bla_2.escaped);

    for (label, orbit_bla, orbit_nobla, max_iter) in [
        ("unescaped", &orbit_bla_1, &orbit_nobla_1, 3000u32),
        ("escaped", &orbit_bla_2, &orbit_nobla_2, 1200u32),
    ] {
        let ex_bla = ExhaustionTracker::new();
        let ex_nobla = ExhaustionTracker::new();
        let eval_bla =
            PerturbationEvaluator::new(orbit_bla, 0.0, 0.0, 1.0, max_iter, 4.0, Some(&ex_bla));
        let eval_nobla =
            PerturbationEvaluator::new(orbit_nobla, 0.0, 0.0, 1.0, max_iter, 4.0, Some(&ex_nobla));

        for iy in -4..=4 {
            let dy = iy as f64 * (span / 8.0);
            for ix in (-4..4).step_by(4) {
                let dx4 = [
                    ix as f64 * (span / 8.0),
                    (ix + 1) as f64 * (span / 8.0),
                    (ix + 2) as f64 * (span / 8.0),
                    (ix + 3) as f64 * (span / 8.0),
                ];
                let b4 = eval_bla.evaluate_4_samples(dx4, [dy; 4]);
                let n4 = eval_nobla.evaluate_4_samples(dx4, [dy; 4]);
                for lane in 0..4 {
                    let b1 = eval_bla.evaluate_sample(dx4[lane], dy);
                    let n1 = eval_nobla.evaluate_sample(dx4[lane], dy);
                    assert_eq!(
                        b1.iter, n1.iter,
                        "{label}: scalar mismatch at ({}, {dy})",
                        dx4[lane]
                    );
                    assert_eq!(
                        b4[lane].iter, n4[lane].iter,
                        "{label}: 4-wide mismatch at ({}, {dy})",
                        dx4[lane]
                    );
                }
            }
        }
        assert_eq!(
            ex_bla.take().is_some(),
            ex_nobla.take().is_some(),
            "{label}: exhaustion detection mismatch"
        );
    }
}

#[test]
fn bla_and_partial_rebase_match_bigfixed_on_period3_needle() {
    let palette = TrueColorPalette::xaos_default();
    let cx_str = "-1.749537683632485566575574276330602499422104432836416014507880676442368964044700991059703329846040084247558587165154074765120196";
    let cy_str = "-0.000000027258065366883578991225136724747072101139991917290800878812830941482806934148604531517504545905329402302181293935151585";

    for (span, max_iter) in [(2.24e-24_f64, 4802u32), (3.23e-49_f64, 11763u32)] {
        let frac = BigFixed::required_frac_limbs(span)
            .max(BigFixed::required_frac_limbs_for_decimal(cx_str))
            .max(BigFixed::required_frac_limbs_for_decimal(cy_str));
        let cx = BigFixed::from_decimal_str(cx_str, frac).unwrap();
        let cy = BigFixed::from_decimal_str(cy_str, frac).unwrap();
        let orbit = ReferenceOrbit::compute(&cx, &cy, max_iter, 256.0);
        assert!(
            orbit.bla.num_levels() >= 4,
            "expected BLA tree with >= 4 levels at span={span:e}"
        );

        let pert = PerturbationEvaluator::new(&orbit, 0.0, 0.0, 1.0, max_iter, 256.0, None);
        let step = span / 4.0;
        let mut mismatches = 0usize;

        // 1) Coherent horizontal batches against BigFixed ground truth.
        for iy in -2..=2 {
            let dy = iy as f64 * step;
            let px_y = cy.add_f64(dy);
            let dx4 = [-2.0 * step, -step, 0.0, step];
            let got4 = pert.evaluate_4_samples(dx4, [dy; 4]);
            for lane in 0..4 {
                let dx = dx4[lane];
                let px_x = cx.add_f64(dx);
                let expected = evaluate_bigfixed(&px_x, &px_y, max_iter, 256.0, &palette);
                let got1 = palette.color_of(pert.evaluate_sample(dx, dy), false, 0.0);
                let got4_c = palette.color_of(got4[lane], false, 0.0);
                if got1 != expected || got4_c != expected {
                    mismatches += 1;
                }
            }
        }

        // 2) Staggered offsets to stress partial-rebase stashing across lanes.
        let stag_dx = [-0.45 * span, -0.15 * span, 0.05 * span, 0.42 * span];
        let stag_dy = [-0.35 * span, 0.02 * span, -0.01 * span, 0.38 * span];
        let got_stag = pert.evaluate_4_samples(stag_dx, stag_dy);
        for lane in 0..4 {
            let px_x = cx.add_f64(stag_dx[lane]);
            let px_y = cy.add_f64(stag_dy[lane]);
            let expected = evaluate_bigfixed(&px_x, &px_y, max_iter, 256.0, &palette);
            let got1 = palette.color_of(
                pert.evaluate_sample(stag_dx[lane], stag_dy[lane]),
                false,
                0.0,
            );
            let got4_c = palette.color_of(got_stag[lane], false, 0.0);
            if got1 != expected || got4_c != expected {
                mismatches += 1;
            }
        }

        assert_eq!(
            mismatches, 0,
            "period-3 needle span={span:e} (max_iter={max_iter}): {mismatches} mismatches vs BigFixed"
        );
    }
}
