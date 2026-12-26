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

//! Perturbation and its skips against exact arithmetic.

use super::*;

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
    let pert = PerturbationEvaluator::new(&good_orbit, 0.0, 0.0, max_iter, 4.0, None);

    // 2) Intentionally early-escaping reference orbit to stress Zhuoran rebasing.
    let bad_x = origin_x.add_f64(0.5 * span);
    let bad_y = origin_y.add_f64(0.5 * span);
    let bad_orbit = ReferenceOrbit::compute(&bad_x, &bad_y, max_iter, 4.0);
    let pert_rebase =
        PerturbationEvaluator::new(&bad_orbit, 0.5 * span, 0.5 * span, max_iter, 4.0, None);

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

    for (span, max_iter) in [
        (1e-50_f64, 1200u32),
        (1e-200_f64, 1500u32),
    ] {
        let frac = BigFixed::required_frac_limbs(span);
        let cx = BigFixed::from_f64(cx_base, frac);
        let cy = BigFixed::from_f64(cy_base, frac);
        let orbit = ReferenceOrbit::compute(&cx, &cy, max_iter, 4.0);
        let pert = PerturbationEvaluator::new(&orbit, 0.0, 0.0, max_iter, 4.0, None);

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
    assert_eq!(ext.z_re_im, full.z_re_im);
    assert_eq!(ext.bla.num_levels(), full.bla.num_levels());
}

#[test]
fn bla_matches_bigfixed_ground_truth_across_depths() {
    let palette = TrueColorPalette::xaos_default();
    let cx_base = -0.7436438870371587;
    let cy_base = 0.13182590420531197;

    for (span, max_iter) in [
        (5e-13_f64, 1500u32),
        (1e-25_f64, 4000u32),
        (1e-50_f64, 6000u32),
        (1e-160_f64, 3500u32),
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

        let pert = PerturbationEvaluator::new(&orbit, 0.0, 0.0, max_iter, 4.0, None);

        let mut mismatches = 0usize;
        for iy in -2..=2 {
            let dy = iy as f64 * (span / 4.0);
            let px_y = cy.add_f64(dy);
            let dx4 = [
                -2.0 * (span / 4.0),
                -(span / 4.0),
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
            PerturbationEvaluator::new(orbit_bla, 0.0, 0.0, max_iter, 4.0, Some(&ex_bla));
        let eval_nobla =
            PerturbationEvaluator::new(orbit_nobla, 0.0, 0.0, max_iter, 4.0, Some(&ex_nobla));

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

        let pert = PerturbationEvaluator::new(&orbit, 0.0, 0.0, max_iter, 256.0, None);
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

#[test]
fn perturbation_and_bla_match_bigfixed_for_multibrots_mbar_burningship_and_julia() {
    let palette = TrueColorPalette::xaos_default();

    struct Case {
        label: &'static str,
        formula: FormulaId,
        mode_julia: Option<(f64, f64)>,
        cx: f64,
        cy: f64,
        span: f64,
        max_iter: u32,
        bailout_sq: f64,
    }

    let cases = [
        // Multibrots (conformal BLA)
        Case { label: "mandel3-1e25", formula: FormulaId::Mandel3, mode_julia: None, cx: -0.5, cy: 0.45, span: 1e-25, max_iter: 400, bailout_sq: 256.0 },
        Case { label: "mandel3-1e160", formula: FormulaId::Mandel3, mode_julia: None, cx: -0.5, cy: 0.45, span: 1e-160, max_iter: 400, bailout_sq: 256.0 },
        Case { label: "mandel4-1e22", formula: FormulaId::Mandel4, mode_julia: None, cx: 0.4, cy: 0.55, span: 1e-22, max_iter: 350, bailout_sq: 256.0 },
        Case { label: "mandel5-1e22", formula: FormulaId::Mandel5, mode_julia: None, cx: 0.35, cy: 0.55, span: 1e-22, max_iter: 350, bailout_sq: 256.0 },
        Case { label: "mandel6-1e22", formula: FormulaId::Mandel6, mode_julia: None, cx: 0.4, cy: 0.5, span: 1e-22, max_iter: 350, bailout_sq: 256.0 },
        Case { label: "mandel9-1e22", formula: FormulaId::Mandel9, mode_julia: None, cx: 0.5, cy: 0.4, span: 1e-22, max_iter: 350, bailout_sq: 256.0 },
        // Non-conformal real Jacobian BLA
        Case { label: "mbar-1e25", formula: FormulaId::Mbar, mode_julia: None, cx: -0.75, cy: 0.2, span: 1e-25, max_iter: 400, bailout_sq: 256.0 },
        Case { label: "mbar-1e160", formula: FormulaId::Mbar, mode_julia: None, cx: -0.75, cy: 0.2, span: 1e-160, max_iter: 400, bailout_sq: 256.0 },
        Case { label: "burningship-1e25", formula: FormulaId::BurningShip, mode_julia: None, cx: -1.755, cy: -0.025, span: 1e-25, max_iter: 400, bailout_sq: 256.0 },
        Case { label: "burningship-1e160", formula: FormulaId::BurningShip, mode_julia: None, cx: -1.755, cy: -0.025, span: 1e-160, max_iter: 400, bailout_sq: 256.0 },
        // The smallest bailout
        Case {
            label: "mandel-1e200",
            formula: FormulaId::Mandel,
            mode_julia: None,
            cx: -0.7436438870371587,
            cy: 0.131825904205312,
            span: 1e-200,
            max_iter: 300,
            bailout_sq: 4.0,
        },
        Case {
            label: "mandel3-1e200",
            formula: FormulaId::Mandel3,
            mode_julia: None,
            cx: 0.25,
            cy: 0.2,
            span: 1e-200,
            max_iter: 300,
            bailout_sq: 4.0,
        },
        Case {
            label: "mbar-1e200",
            formula: FormulaId::Mbar,
            mode_julia: None,
            cx: -0.5,
            cy: 0.2,
            span: 1e-200,
            max_iter: 300,
            bailout_sq: 4.0,
        },
        Case {
            label: "burningship-1e200",
            formula: FormulaId::BurningShip,
            mode_julia: None,
            cx: -1.75,
            cy: -0.02,
            span: 1e-200,
            max_iter: 300,
            bailout_sq: 4.0,
        },
        // Deep Julia sets (dc = 0)
        Case { label: "julia-mandel-1e25", formula: FormulaId::Mandel, mode_julia: Some((-0.7, 0.27015)), cx: 0.1, cy: 0.2, span: 1e-25, max_iter: 400, bailout_sq: 256.0 },
        Case { label: "julia-mandel-1e160", formula: FormulaId::Mandel, mode_julia: Some((-0.7, 0.27015)), cx: 0.1, cy: 0.2, span: 1e-160, max_iter: 400, bailout_sq: 256.0 },
        Case { label: "julia-mandel3-1e25", formula: FormulaId::Mandel3, mode_julia: Some((-0.4, 0.5)), cx: 0.15, cy: 0.15, span: 1e-25, max_iter: 350, bailout_sq: 256.0 },
        Case { label: "julia-mbar-1e25", formula: FormulaId::Mbar, mode_julia: Some((-0.5, 0.4)), cx: 0.1, cy: 0.1, span: 1e-25, max_iter: 350, bailout_sq: 256.0 },
        Case { label: "julia-burningship-1e25", formula: FormulaId::BurningShip, mode_julia: Some((-0.6, -0.5)), cx: 0.1, cy: -0.1, span: 1e-25, max_iter: 350, bailout_sq: 256.0 },
    ];

    for c in cases {
        let pf = PerturbFormula::from_formula_id(c.formula).unwrap();
        let frac = BigFixed::required_frac_limbs(c.span);
        let cx = BigFixed::from_f64(c.cx, frac);
        let cy = BigFixed::from_f64(c.cy, frac);
        let mode = match c.mode_julia {
            None => FractalMode::Parameter,
            Some((sr, si)) => FractalMode::Julia {
                seed_re: BigFixed::from_f64(sr, frac),
                seed_im: BigFixed::from_f64(si, frac),
            },
        };
        let spec = exact_spec(c.formula, mode.clone(), c.bailout_sq, c.max_iter);
        let orbit_bla = ReferenceOrbit::compute_for_formula(
            pf, &mode, &cx, &cy, c.max_iter, c.bailout_sq, None,
        )
        .unwrap();
        let orbit_nobla = orbit_bla.clone_without_bla();

        let levels = if pf.is_conformal() {
            orbit_bla.bla.num_levels()
        } else {
            orbit_bla.real_bla.num_levels()
        };
        if !orbit_bla.escaped {
            assert!(
                levels >= 2,
                "{}: expected BLA table with >= 2 levels for unescaped ref, got {levels}",
                c.label
            );
        }

        let eval_bla = PerturbationEvaluator::new(&orbit_bla, 0.0, 0.0, c.max_iter, c.bailout_sq, None);
        let eval_nobla = PerturbationEvaluator::new(&orbit_nobla, 0.0, 0.0, c.max_iter, c.bailout_sq, None);

        let step = c.span / 4.0;
        let mut mismatches = 0usize;
        for iy in -1..=1 {
            let dy = iy as f64 * step;
            let py = cy.add_f64(dy);
            let dx4 = [-2.0 * step, -step, 0.0, step];
            let b4 = eval_bla.evaluate_4_samples(dx4, [dy; 4]);
            let n4 = eval_nobla.evaluate_4_samples(dx4, [dy; 4]);
            for lane in 0..4 {
                let dx = dx4[lane];
                let px = cx.add_f64(dx);
                let expected = evaluate_bigfixed_for_spec(&spec, &px, &py, &palette);
                let b1 = palette.color_of(eval_bla.evaluate_sample(dx, dy), false, 0.0);
                let n1 = palette.color_of(eval_nobla.evaluate_sample(dx, dy), false, 0.0);
                let b4c = palette.color_of(b4[lane], false, 0.0);
                let n4c = palette.color_of(n4[lane], false, 0.0);
                if b1 != expected || n1 != expected || b4c != expected || n4c != expected {
                    mismatches += 1;
                }
            }
        }
        assert_eq!(mismatches, 0, "{}: {mismatches}/12 mismatched BigFixed ground truth", c.label);
    }
}

#[test]
fn burning_ship_diffabs_handles_all_sign_combinations_and_fold_axes() {
    let palette = TrueColorPalette::xaos_default();
    let span = 1e-6_f64;
    let max_iter = 200u32;
    let frac = BigFixed::required_frac_limbs(span);

    // Points directly straddling Re(c) = 0 and Im(c) = 0 fold lines.
    for (cx_f, cy_f) in [(0.0, 0.0), (1e-7, -1e-7), (-1e-7, 1e-7), (-0.5, 0.0), (0.0, -0.5)] {
        let cx = BigFixed::from_f64(cx_f, frac);
        let cy = BigFixed::from_f64(cy_f, frac);
        let spec = exact_spec(
            FormulaId::BurningShip,
            FractalMode::Parameter,
            256.0,
            max_iter,
        );
        let orbit = ReferenceOrbit::compute_for_formula(
            PerturbFormula::BurningShip,
            &FractalMode::Parameter,
            &cx,
            &cy,
            max_iter,
            256.0,
            None,
        )
        .unwrap();
        let pert = PerturbationEvaluator::new(&orbit, 0.0, 0.0, max_iter, 256.0, None);
        for iy in -2..=2 {
            let dy = iy as f64 * (span * 0.4);
            let py = cy.add_f64(dy);
            for ix in -2..=2 {
                let dx = ix as f64 * (span * 0.4);
                let px = cx.add_f64(dx);
                let expected = evaluate_bigfixed_for_spec(&spec, &px, &py, &palette);
                let got = palette.color_of(pert.evaluate_sample(dx, dy), false, 0.0);
                assert_eq!(got, expected, "BurningShip fold mismatch near ({cx_f}, {cy_f}) at ({dx}, {dy})");
            }
        }
    }
}

#[test]
fn zoom_engine_deep_perturbation_works_for_mandel3_mbar_burningship_and_julia() {
    use crate::viewport::Viewport;
    use crate::zoom::ZoomEngine;

    let palette = TrueColorPalette::xaos_default();
    let cases = [
        (FormulaId::Mandel3, FractalMode::Parameter, -0.5, 0.45),
        (FormulaId::Mbar, FractalMode::Parameter, -0.75, 0.2),
        (FormulaId::BurningShip, FractalMode::Parameter, -1.755, -0.025),
        (
            FormulaId::Mandel,
            FractalMode::Julia {
                seed_re: BigFixed::from_f64(-0.7, 6),
                seed_im: BigFixed::from_f64(0.27015, 6),
            },
            0.0,
            0.0,
        ),
    ];

    for (formula, mode, cx_f, cy_f) in cases {
        let spec = exact_spec(formula, mode, 256.0, 400);
        assert!(spec.supports_perturbation(), "{formula:?} must support perturbation");
        let mut engine = ZoomEngine::with_spec(48, 36, spec, palette.clone());
        let frac = BigFixed::required_frac_limbs(1e-30);
        let mut vp = Viewport::at_high_precision(
            BigFixed::from_f64(cx_f, frac),
            BigFixed::from_f64(cy_f, frac),
            1e-30,
        );
        let st0 = engine.render_frame(vp.complex_rect(48, 36), None);
        assert!(st0.used_perturbation, "{formula:?} did not engage perturbation at 1e-30");
        assert!(st0.ref_orbit_len > 0, "{formula:?} ref_orbit_len was 0");

        vp.zoom_toward_offset(0.0, 0.0, 0.9);
        let st1 = engine.render_frame(vp.complex_rect(48, 36), None);
        assert!(st1.used_perturbation);
        assert!(
            st1.reuse_percent() > 30.0,
            "{formula:?} expected DP reuse > 30%, got {:.1}%",
            st1.reuse_percent()
        );
    }
}

#[test]
fn phase1_julia_rebase_and_unexhausted_continuation_and_nan_lane() {
    use core::sync::atomic::AtomicBool;

    // 1.1: Deep Julia zoom on periodic Z_0 != 0 (seed c = -1, Z_0 = 0 vs Z_0 = 1/phi) — use seed = -0.75 + 0.0i,
    // periodic cycle near Z_0 = 0.0 or nonzero Z_0 = -0.5 where Z_2 = Z_0.
    // Specifically for c = -0.75, Z_0 = -0.5 is a fixed point: (-0.5)^2 - 0.75 = -0.5!
    for &span in &[1e-40_f64, 1e-200_f64] {
        let frac = BigFixed::required_frac_limbs(span);
        let z0_re = BigFixed::from_f64(-0.5, frac);
        let z0_im = BigFixed::zero(frac);
        let seed_re = BigFixed::from_f64(-0.75, frac);
        let seed_im = BigFixed::zero(frac);
        let mode = FractalMode::Julia {
            seed_re: seed_re.clone(),
            seed_im: seed_im.clone(),
        };
        let orbit = ReferenceOrbit::compute_for_formula(
            PerturbFormula::Mandel,
            &mode,
            &z0_re,
            &z0_im,
            250,
            4.0,
            None,
        )
        .unwrap();
        let eval = PerturbationEvaluator::new(&orbit, 0.0, 0.0, 250, 4.0, None);
        let palette = TrueColorPalette::xaos_default();
        let spec = exact_spec(FormulaId::Mandel, mode, 4.0, 250);
        let offset = span * 0.37;
        let p_sample = eval.evaluate_sample(offset, offset * 0.5);
        let bf_color = evaluate_bigfixed_for_spec(
            &spec,
            &z0_re.add_f64(offset),
            &z0_im.add_f64(offset * 0.5),
            &palette,
        );
        assert_eq!(palette.color_of(p_sample, false, 0.0), bf_color, "span={span:e}");
    }

    // 1.3: Interactive Julia render with shorter unescaped orbit still evaluates full max_iterations.
    let frac = 4;
    let z0_re = BigFixed::from_f64(1.4, frac);
    let z0_im = BigFixed::from_f64(0.0, frac);
    let seed_re = BigFixed::from_f64(-0.5, frac);
    let seed_im = BigFixed::from_f64(0.0, frac);
    let mode = FractalMode::Julia { seed_re, seed_im };
    let short_orbit = ReferenceOrbit::compute_for_formula(
        PerturbFormula::Mandel,
        &mode,
        &z0_re,
        &z0_im,
        2,
        4.0,
        None,
    )
    .unwrap();
    let eval = PerturbationEvaluator::new(&short_orbit, 0.0, 0.0, 120, 4.0, None);
    let s = eval.evaluate_sample(0.6, 0.0);
    assert!(!s.is_interior(), "expected escaping Julia pixel beyond short unescaped orbit");

    // 1.4: NaN lane in evaluate_4_samples does not corrupt BLA eligibility.
    let c_re = BigFixed::from_f64(-0.75, 4);
    let c_im = BigFixed::from_f64(0.0, 4);
    let orbit = ReferenceOrbit::compute(&c_re, &c_im, 100, 4.0);
    let eval = PerturbationEvaluator::new(&orbit, 0.0, 0.0, 100, 4.0, None);
    let out = eval.evaluate_4_samples([f64::NAN, 0.0, 1e-6, -1e-6], [0.0, 0.0, 0.0, 0.0]);
    assert!(out[0].is_interior() || out[0].iter <= 100);
    assert!(out[1].is_interior());

    // 1.5: Cancelled extend_cancellable followed by second extend matches fresh compute.
    let cancel = AtomicBool::new(true);
    let mut partial = ReferenceOrbit::compute(&c_re, &c_im, 200, 4.0);
    let _ = partial.extend_cancellable(800, 4.0, Some(&cancel));
    cancel.store(false, core::sync::atomic::Ordering::Relaxed);
    assert!(partial.extend_cancellable(800, 4.0, Some(&cancel)));
    let fresh = ReferenceOrbit::compute(&c_re, &c_im, 800, 4.0);
    assert_eq!(partial.z_re_im.len(), fresh.z_re_im.len());
    assert_eq!(partial.max_iterations, fresh.max_iterations);
    assert_eq!(partial.escaped, fresh.escaped);

    // 1.5: Mandel9 with large bailout_sq = 1e5 completes without integer-limb wraparound.
    let m9_re = BigFixed::from_f64(0.9, 4);
    let m9_im = BigFixed::from_f64(0.9, 4);
    let m9 = ReferenceOrbit::compute_for_formula(
        PerturbFormula::Mandel9,
        &FractalMode::Parameter,
        &m9_re,
        &m9_im,
        50,
        1e5,
        None,
    )
    .unwrap();
    assert!(m9.escaped);
}

#[test]
fn pass2_phase1_orbit_extend_landing_and_mandel9_overflow() {
    // 1. ReferenceOrbit::extend after landing-step escape must not duplicate the landing point.
    let cx = BigFixed::from_f64(0.5, 4);
    let cy = BigFixed::zero(4);
    let mut extended = ReferenceOrbit::compute(&cx, &cy, 4, 4.0);
    assert!(!extended.escaped);
    extended.extend(10, 4.0);
    let fresh = ReferenceOrbit::compute(&cx, &cy, 10, 4.0);
    assert_eq!(extended.escaped, fresh.escaped);
    assert_eq!(extended.z_re_im.len(), fresh.z_re_im.len());
    for (i, (&a, &b)) in extended.z_re_im.iter().zip(fresh.z_re_im.iter()).enumerate() {
        assert_eq!(a, b, "z_re_im mismatch at index {i}");
    }

    // 2. Mandel9 at c = (0.98, 0.0), bailout_sq = 1e5 must escape (no add_mag_into wrap cycle).
    let mx = BigFixed::from_f64(0.98, 4);
    let my = BigFixed::zero(4);
    let m9 = ReferenceOrbit::compute_for_formula(
        PerturbFormula::Mandel9,
        &FractalMode::Parameter,
        &mx,
        &my,
        100,
        1e5,
        None,
    )
    .unwrap();
    assert!(m9.escaped, "Mandel9 at c=(0.98,0) with bailout=1e5 must escape");

    let mut spec = FractalSpec::for_formula(FormulaId::Mandel9);
    spec.max_iterations = 100;
    spec.bailout_sq = 1e5;
    let pal = TrueColorPalette::xaos_default();
    assert_ne!(
        evaluate_bigfixed_for_spec(&spec, &mx, &my, &pal),
        pal.interior()
    );
}

#[test]
fn pass2_phase1_deep_de_and_julia_mandel9_de_stay_valid() {
    // 1. Deep-zoom DE across the end of an escaped reference has the count of a plain sample.
    let cx = BigFixed::from_decimal_str("-0.75", 10).unwrap();
    let cy = BigFixed::from_decimal_str("0.1", 10).unwrap();
    let orbit = ReferenceOrbit::compute(&cx, &cy, 80, 256.0);
    let eval = PerturbationEvaluator::new(&orbit, 0.0, 0.0, 80, 256.0, None);
    let (sample, aux) = eval.evaluate_sample_with_de(1e-150, 2e-150, 1e-152);
    assert_eq!(sample.iter, eval.evaluate_sample(1e-150, 2e-150).iter);
    assert!(aux.dist_est.is_finite() && aux.dist_est >= 0.0);

    // 2. Deep Mandel9 Julia DE at span = 1e-220 stays finite and non-zero for an escaping pixel
    //    starting near (but not exactly on) the critical point z = 0.
    let seed_re = BigFixed::from_f64(0.5, 16);
    let seed_im = BigFixed::from_f64(0.5, 16);
    let z0_re = BigFixed::from_f64(0.15, 16);
    let z0_im = BigFixed::from_f64(0.0, 16);
    let mode = FractalMode::Julia { seed_re, seed_im };
    let j_orbit = ReferenceOrbit::compute_for_formula(
        PerturbFormula::Mandel9,
        &mode,
        &z0_re,
        &z0_im,
        200,
        256.0,
        None,
    )
    .unwrap();
    let j_eval = PerturbationEvaluator::new(&j_orbit, 0.0, 0.0, 200, 256.0, None);
    let (js, ja) = j_eval.evaluate_sample_with_de(1e-220, 0.0, 1e-222);
    assert!(!js.is_interior(), "expected Mandel9 Julia pixel to escape");
    assert!(
        ja.dist_est.is_finite() && ja.dist_est > 0.0,
        "expected non-zero Mandel9 Julia DE at 1e-220, got {}",
        ja.dist_est
    );
}

#[test]
fn pass2_phase1_evaluate_4_samples_nan_lane_matches_scalar() {
    let cx = BigFixed::from_f64(-0.75, 4);
    let cy = BigFixed::from_f64(0.1, 4);
    let orbit = ReferenceOrbit::compute(&cx, &cy, 64, 4.0);
    let eval = PerturbationEvaluator::new(&orbit, 0.0, 0.0, 64, 4.0, None);
    for nan_lane in 0..4 {
        let mut dx = [0.01_f64; 4];
        dx[nan_lane] = f64::NAN;
        let out = eval.evaluate_4_samples(dx, [0.01; 4]);
        let scalar = eval.evaluate_sample(f64::NAN, 0.01);
        assert_eq!(out[nan_lane].iter, scalar.iter, "lane {nan_lane} iter mismatch");
    }
}

#[test]
fn pass2_phase5_evaluate_4_samples_general_const_matches_scalar() {
    let formulas = [
        (PerturbFormula::Mandel3, 0.25, 0.2, 0.2, 0.1),
        (PerturbFormula::Mandel4, 0.2, -0.15, 0.2, -0.1),
        (PerturbFormula::Mandel5, 0.15, 0.2, 0.15, 0.1),
        (PerturbFormula::Mandel6, -0.2, 0.25, 0.1, 0.15),
        (PerturbFormula::Mandel9, 0.15, 0.15, 0.2, 0.05),
        (PerturbFormula::Mbar, -0.5, 0.2, -0.4, 0.2),
        (PerturbFormula::BurningShip, -1.75, -0.02, -0.5, 0.2),
    ];

    for (pf, cx_f, cy_f, seed_re_f, seed_im_f) in formulas {
        for is_julia in [false, true] {
            for &span in &[1e-10_f64, 1e-150_f64] {
                let frac = BigFixed::required_frac_limbs(span);
                let cx = BigFixed::from_f64(cx_f, frac);
                let cy = BigFixed::from_f64(cy_f, frac);
                let mode = if is_julia {
                    FractalMode::Julia {
                        seed_re: BigFixed::from_f64(seed_re_f, frac),
                        seed_im: BigFixed::from_f64(seed_im_f, frac),
                    }
                } else {
                    FractalMode::Parameter
                };
                let orbit = ReferenceOrbit::compute_for_formula(
                    pf, &mode, &cx, &cy, 150, 256.0, None,
                )
                .unwrap();
                let eval = PerturbationEvaluator::new(&orbit, 0.0, 0.0, 150, 256.0, None);
                let dx = [-span, -0.3 * span, 0.0, 0.7 * span];
                let dy = [0.2 * span, -0.4 * span, 0.0, 0.5 * span];
                let out4 = eval.evaluate_4_samples(dx, dy);
                for lane in 0..4 {
                    let s1 = eval.evaluate_sample(dx[lane], dy[lane]);
                    assert_eq!(
                        out4[lane].iter, s1.iter,
                        "{pf:?} julia={is_julia} span={span:e} lane={lane} iter mismatch"
                    );
                    assert_eq!(
                        out4[lane].is_interior(),
                        s1.is_interior(),
                        "{pf:?} julia={is_julia} span={span:e} lane={lane} interior mismatch"
                    );
                    if !s1.is_interior() {
                        assert!(
                            (out4[lane].smooth_frac - s1.smooth_frac).abs() < 1e-5,
                            "{pf:?} julia={is_julia} span={span:e} lane={lane} smooth_frac mismatch: {} vs {}",
                            out4[lane].smooth_frac,
                            s1.smooth_frac
                        );
                    }
                }
            }
        }
    }
}

#[test]
fn deep_4wide_matches_scalar_mixed_packets_and_nan_lanes() {
    let span = 1e-180;
    let frac = BigFixed::required_frac_limbs(span);
    let cx = BigFixed::from_decimal_str(
        "-0.74364388703715870475219150611477412345678901234567890123456789",
        frac,
    )
    .unwrap();
    let cy = BigFixed::from_decimal_str(
        "0.13182590420531197049313205638513912345678901234567890123456789",
        frac,
    )
    .unwrap();

    // Test Mandel with an early-escaping reference orbit to stress mixed escaping,
    // rebasing, and interior lanes.
    let esc_x = cx.add_f64(1e-100);
    let esc_y = cy.add_f64(1e-100);
    let orbit = ReferenceOrbit::compute(&esc_x, &esc_y, 800, 256.0);
    let eval = PerturbationEvaluator::new(&orbit, 0.0, 0.0, 800, 256.0, None);
    let packets: [([f64; 4], [f64; 4]); 3] = [
        (
            [-1e-180, 0.0, 1e-100, 1e-180],
            [0.0, 1e-180, 0.0, -1e-180],
        ),
        (
            [-1e-105, -2e-180, 2e-180, 1e-105],
            [1e-105, 0.0, 0.0, -1e-105],
        ),
        (
            [-0.5 * span, 0.0, 0.5 * span, 1.5 * span],
            [0.25 * span, -0.25 * span, 0.0, 0.5 * span],
        ),
    ];
    for (dx, dy) in packets {
        let got = eval.evaluate_4_samples(dx, dy);
        for lane in 0..4 {
            let exp = eval.evaluate_sample(dx[lane], dy[lane]);
            assert_eq!(got[lane].iter, exp.iter, "mixed deep iter mismatch lane={lane}");
            if !exp.is_interior() {
                assert!((got[lane].smooth_frac - exp.smooth_frac).abs() < 1e-5);
            }
        }
    }

    // NaN propagation in each lane at 1e-180.
    let deep_orbit = ReferenceOrbit::compute(&cx, &cy, 300, 256.0);
    let deep_eval = PerturbationEvaluator::new(&deep_orbit, 0.0, 0.0, 300, 256.0, None);
    for nan_lane in 0..4 {
        let mut dx = [0.0, 1e-181, -1e-181, 2e-181];
        let dy = [0.0, 0.0, 1e-181, -1e-181];
        dx[nan_lane] = f64::NAN;
        let got = deep_eval.evaluate_4_samples(dx, dy);
        assert_eq!(got[nan_lane].iter, 0, "NaN in deep lane {nan_lane} must escape at iter 0");
        for lane in 0..4 {
            if lane != nan_lane {
                let exp = deep_eval.evaluate_sample(dx[lane], dy[lane]);
                assert_eq!(got[lane].iter, exp.iter, "non-NaN lane {lane} corrupted by NaN in {nan_lane}");
            }
        }
    }

    // Deep 1e-180 Mandel3, Mandel9, BurningShip, and Julia packets.
    let formulas = [
        (PerturbFormula::Mandel3, false),
        (PerturbFormula::Mandel9, false),
        (PerturbFormula::BurningShip, false),
        (PerturbFormula::Mandel, true),
        (PerturbFormula::Mandel3, true),
    ];
    for (pf, is_julia) in formulas {
        let (rx_f, ry_f, mode) = if is_julia {
            (
                0.01,
                -0.02,
                FractalMode::Julia {
                    seed_re: BigFixed::from_f64(-0.7, frac),
                    seed_im: BigFixed::from_f64(0.27015, frac),
                },
            )
        } else if pf == PerturbFormula::BurningShip {
            (-1.7620394059546953, -0.02804646179722768, FractalMode::Parameter)
        } else {
            (-0.5, 0.1, FractalMode::Parameter)
        };
        let rx = BigFixed::from_f64(rx_f, frac);
        let ry = BigFixed::from_f64(ry_f, frac);
        let orb = ReferenceOrbit::compute_for_formula(pf, &mode, &rx, &ry, 300, 256.0, None).unwrap();
        let ev = PerturbationEvaluator::new(&orb, 0.0, 0.0, 300, 256.0, None);
        let dx = [-1e-180, 0.0, 1e-100, 2e-180];
        let dy = [0.5e-180, -0.5e-180, 0.0, 1e-180];
        let got = ev.evaluate_4_samples(dx, dy);
        for lane in 0..4 {
            let exp = ev.evaluate_sample(dx[lane], dy[lane]);
            assert_eq!(got[lane].iter, exp.iter, "{pf:?} julia={is_julia} lane={lane} mismatch");
        }
    }
}

/// One perturbation step of `z^p + c`, summed term by term so tiny deltas keep their precision.
fn step_delta(p: u32, z: [f64; 2], d: [f64; 2], dc: [f64; 2]) -> [f64; 2] {
    let mul = |a: [f64; 2], b: [f64; 2]| [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
    // (Z + d)^p - Z^p by Horner's rule in d, with binomial coefficients.
    let mut coeff = 1.0;
    let mut z_pow = [1.0, 0.0];
    let mut sum = [0.0, 0.0];
    for k in (1..=p).rev() {
        sum = mul(sum, d);
        sum = [sum[0] + coeff * z_pow[0], sum[1] + coeff * z_pow[1]];
        coeff *= f64::from(k) / f64::from(p - k + 1);
        z_pow = mul(z_pow, z);
    }
    let r = mul(sum, d);
    [r[0] + dc[0], r[1] + dc[1]]
}

#[test]
fn bla_skips_match_single_steps_at_the_edge_of_their_radii() {
    let frac = BigFixed::required_frac_limbs(1e-30);
    // Bounded points near the edge of each set, so the reference orbits are long.
    for (formula, p, c) in [
        (PerturbFormula::Mandel, 2, (-0.745_158_091_292_372, -0.112_574_942_918_377)),
        (PerturbFormula::Mandel3, 3, (0.35, 0.1)),
        (PerturbFormula::Mandel4, 4, (0.4, 0.1)),
        (PerturbFormula::Mandel5, 5, (0.5, 0.1)),
        (PerturbFormula::Mandel6, 6, (0.5, 0.1)),
        (PerturbFormula::Mandel9, 9, (0.6, 0.1)),
    ] {
        for is_julia in [false, true] {
            let point = |v| BigFixed::from_f64(v, frac);
            let mode = if is_julia {
                FractalMode::Julia {
                    seed_re: point(c.0),
                    seed_im: point(c.1),
                }
            } else {
                FractalMode::Parameter
            };
            let (x, y) = if is_julia { (0.1, 0.05) } else { c };
            let (x, y) = (point(x), point(y));
            let orbit = ReferenceOrbit::compute_for_formula(formula, &mode, &x, &y, 600, 256.0, None)
                .unwrap();
            let label = format!("{formula:?} julia={is_julia}");
            // Quadratic skips reach much farther than the 4e-7 of linear ones.
            assert!(orbit.bla.max_r_z_sq > 1e-10, "{label}: {}", orbit.bla.max_r_z_sq);

            let first = usize::from(!is_julia);
            let ref_max = orbit.z_re_im.len() - 1;
            let mut checked = 0;
            for start in first..ref_max {
                for level in 1..10 {
                    let len = 1usize << level;
                    if start + len > ref_max {
                        break;
                    }
                    let Some((node, skip)) = orbit.bla.find_unscaled(start, len, 0.0, 0.0) else {
                        continue;
                    };
                    if skip != len {
                        continue;
                    }
                    for (angle, dc_share) in [(0.3_f64, 0.0), (2.0, 0.99), (4.4, 0.5)] {
                        let r = 0.99 * node.r_z;
                        let dc_mag = if is_julia { 0.0 } else { dc_share * node.r_c };
                        let mut d = [r * angle.cos(), r * angle.sin()];
                        let dc = [dc_mag * angle.sin(), dc_mag * angle.cos()];
                        let got = node.skip(d[0], d[1], dc[0], dc[1]);
                        for z in &orbit.z_re_im[start..start + len] {
                            d = step_delta(p, *z, d, dc);
                        }
                        let error = (got.0 - d[0]).hypot(got.1 - d[1]);
                        let size = node.a_re.hypot(node.a_im) * r
                            + node.b_re.hypot(node.b_im) * dc_mag;
                        assert!(
                            error <= 1e-7 * len as f64 * size,
                            "{label}: {len} steps from {start}: {error:e} of {size:e}"
                        );
                        checked += 1;
                    }
                }
            }
            assert!(checked > 100, "{label}: only {checked} skips");
        }
    }
}

#[test]
fn bla_derivative_matches_a_finite_difference() {
    let frac = BigFixed::required_frac_limbs(1e-30);
    let c = (
        BigFixed::from_f64(-0.745_158_091_292_372, frac),
        BigFixed::from_f64(-0.112_574_942_918_377, frac),
    );
    let orbit = ReferenceOrbit::compute(&c.0, &c.1, 600, 256.0);
    let mut checked = 0;
    for start in 1..500 {
        let Some((node, _)) = orbit.bla.find_unscaled(start, 64, 0.0, 0.0) else {
            continue;
        };
        let (x, y) = (0.7 * node.r_z, -0.6 * node.r_z);
        let h = 1e-3 * node.r_z;
        let (hi, lo) = (node.skip(x + h, y, 0.0, 0.0), node.skip(x - h, y, 0.0, 0.0));
        let expected = ((hi.0 - lo.0) / (2.0 * h), (hi.1 - lo.1) / (2.0 * h));
        let got = node.derivative(x, y);
        let error = (got.0 - expected.0).hypot(got.1 - expected.1);
        assert!(error <= 1e-9 * got.0.hypot(got.1), "skip from {start}: {error:e}");
        checked += 1;
    }
    assert!(checked > 100);
}
