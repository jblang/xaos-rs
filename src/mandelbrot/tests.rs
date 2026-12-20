use super::*;
use crate::bigfixed::BigFixed;
use crate::palette::TrueColorPalette;

#[test]
fn cardioid_and_bulb_are_interior() {
    let palette = TrueColorPalette::xaos_default();
    let eval = MandelbrotEvaluator::new(MandelbrotConfig::default(), 1e-3, &palette);

    for (re, im) in [(0.0, 0.0), (-1.0, 0.0), (-0.5, 0.2), (-1.1, 0.1)] {
        assert_eq!(eval.evaluate_pixel(re, im, false), palette.interior());
        assert_eq!(eval.evaluate_pixel(re, im, true), palette.interior());
    }
}

#[test]
fn simd_4_pixels_matches_scalar_grid() {
    let palette = TrueColorPalette::xaos_default();
    let eval = MandelbrotEvaluator::new(
        MandelbrotConfig {
            max_iterations: 300,
            bailout_radius_sq: 4.0,
            use_periodicity: true,
        },
        1e-4,
        &palette,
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
                let got = eval.evaluate_4_pixels(re4, im4, check_peri);
                for lane in 0..4 {
                    let expected = eval.evaluate_pixel(re4[lane], im4[lane], check_peri);
                    assert_eq!(
                        got[lane], expected,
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
        &palette,
    );

    let naive = |c_re: f64, c_im: f64| -> TrueColor {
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
            assert_eq!(
                eval.evaluate_pixel(re, im, false),
                naive(re, im),
                "mismatch at ({re}, {im})"
            );
        }
    }
}

#[test]
fn perturbation_matches_standard_f64_with_and_without_rebase() {
    let palette = TrueColorPalette::xaos_default();
    let max_iter = 400;
    let config = MandelbrotConfig {
        max_iterations: max_iter,
        bailout_radius_sq: 4.0,
        use_periodicity: false,
    };
    let std_eval = MandelbrotEvaluator::new(config, 0.0, &palette);

    let origin_x_f = -0.743643887037151;
    let origin_y_f = 0.13182590420533;
    let span = 1e-6;
    let frac = BigFixed::required_frac_limbs(span);
    let origin_x = BigFixed::from_f64(origin_x_f, frac);
    let origin_y = BigFixed::from_f64(origin_y_f, frac);

    // 1) Long-lived reference orbit at center.
    let good_orbit = ReferenceOrbit::compute(&origin_x, &origin_y, max_iter, 4.0);
    let pert = PerturbationEvaluator {
        orbit: &good_orbit,
        ref_offset_x: 0.0,
        ref_offset_y: 0.0,
        scale: 1.0,
        max_iterations: max_iter,
        bailout_sq: 4.0,
        palette: &palette,
        exhaustion: None,
    };

    // 2) Intentionally early-escaping reference orbit to stress Zhuoran rebasing.
    let bad_x = origin_x.add_f64(0.5 * span);
    let bad_y = origin_y.add_f64(0.5 * span);
    let bad_orbit = ReferenceOrbit::compute(&bad_x, &bad_y, max_iter, 4.0);
    let pert_rebase = PerturbationEvaluator {
        orbit: &bad_orbit,
        ref_offset_x: 0.5 * span,
        ref_offset_y: 0.5 * span,
        scale: 1.0,
        max_iterations: max_iter,
        bailout_sq: 4.0,
        palette: &palette,
        exhaustion: None,
    };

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
            let p4 = pert.evaluate_4_pixels(dx4, dy4);
            for lane in 0..4 {
                let expected =
                    std_eval.evaluate_pixel(origin_x_f + dx4[lane], origin_y_f + dy, false);
                assert_eq!(
                    p4[lane], expected,
                    "good orbit mismatch at ({}, {dy})",
                    dx4[lane]
                );
                let rebased = pert_rebase.evaluate_pixel(dx4[lane], dy);
                assert_eq!(
                    rebased, expected,
                    "rebased orbit mismatch at ({}, {dy})",
                    dx4[lane]
                );
            }
        }
    }
}

#[test]
fn deep_perturbation_at_1e50_and_1e200_produces_detail() {
    let palette = TrueColorPalette::xaos_default();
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
        let pert = PerturbationEvaluator {
            orbit: &orbit,
            ref_offset_x: 0.0,
            ref_offset_y: 0.0,
            scale,
            max_iterations: max_iter,
            bailout_sq: 4.0,
            palette: &palette,
            exhaustion: None,
        };

        let mut distinct = std::collections::HashSet::new();
        for iy in -4..=4 {
            for ix in -4..=4 {
                let dx = ix as f64 * (span / 8.0);
                let dy = iy as f64 * (span / 8.0);
                distinct.insert(pert.evaluate_pixel(dx, dy));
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

        let pert = PerturbationEvaluator {
            orbit: &orbit,
            ref_offset_x: 0.0,
            ref_offset_y: 0.0,
            scale,
            max_iterations: max_iter,
            bailout_sq: 4.0,
            palette: &palette,
            exhaustion: None,
        };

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
            let got4 = pert.evaluate_4_pixels(dx4, [dy; 4]);
            for lane in 0..4 {
                let dx = dx4[lane];
                let px_x = cx.add_f64(dx);
                let expected = evaluate_bigfixed(&px_x, &px_y, max_iter, 4.0, &palette);
                let got1 = pert.evaluate_pixel(dx, dy);
                let (got_it, _) = pert.evaluate_iterations(dx, dy);
                let got_it_color = if got_it >= max_iter {
                    palette.interior()
                } else {
                    palette.exterior(got_it)
                };
                if got1 != expected || got4[lane] != expected || got_it_color != expected {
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
    let palette = TrueColorPalette::xaos_default();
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
        let eval_bla = PerturbationEvaluator {
            orbit: orbit_bla,
            ref_offset_x: 0.0,
            ref_offset_y: 0.0,
            scale: 1.0,
            max_iterations: max_iter,
            bailout_sq: 4.0,
            palette: &palette,
            exhaustion: Some(&ex_bla),
        };
        let eval_nobla = PerturbationEvaluator {
            orbit: orbit_nobla,
            ref_offset_x: 0.0,
            ref_offset_y: 0.0,
            scale: 1.0,
            max_iterations: max_iter,
            bailout_sq: 4.0,
            palette: &palette,
            exhaustion: Some(&ex_nobla),
        };

        for iy in -4..=4 {
            let dy = iy as f64 * (span / 8.0);
            for ix in (-4..4).step_by(4) {
                let dx4 = [
                    ix as f64 * (span / 8.0),
                    (ix + 1) as f64 * (span / 8.0),
                    (ix + 2) as f64 * (span / 8.0),
                    (ix + 3) as f64 * (span / 8.0),
                ];
                let b4 = eval_bla.evaluate_4_pixels(dx4, [dy; 4]);
                let n4 = eval_nobla.evaluate_4_pixels(dx4, [dy; 4]);
                for lane in 0..4 {
                    let b1 = eval_bla.evaluate_pixel(dx4[lane], dy);
                    let n1 = eval_nobla.evaluate_pixel(dx4[lane], dy);
                    assert_eq!(b1, n1, "{label}: scalar mismatch at ({}, {dy})", dx4[lane]);
                    assert_eq!(
                        b4[lane], n4[lane],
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
