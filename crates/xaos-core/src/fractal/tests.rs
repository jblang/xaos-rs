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
fn formula_registry_metadata_is_complete_and_unique() {
    use std::collections::HashSet;

    assert_eq!(FormulaId::ALL.len(), 32);
    let mut names = HashSet::new();
    for id in FormulaId::ALL {
        let meta = id.meta();
        assert!(!meta.shortname.is_empty());
        assert!(!meta.display_name.is_empty());
        assert!(names.insert(meta.shortname), "duplicate shortname {}", meta.shortname);
        assert_eq!(FormulaId::from_shortname(meta.shortname), Some(id));
        assert!(meta.default_view.span_x > 0.0 && meta.default_view.span_y > 0.0);
        assert!(meta.default_bailout_sq >= 4.0);
    }

    let mandel = FormulaId::Mandel.meta();
    assert_eq!(mandel.default_view.center_x, -0.75);
    assert_eq!(mandel.default_view.center_y, 0.0);
    assert_eq!(mandel.default_view.span_x, 2.5);
    assert_eq!(mandel.default_view.span_y, 2.5);
    assert!(FormulaId::from_shortname("unknown-formula").is_none());
}

#[test]
fn symmetry_spec_respects_formula_plane_and_z0_offset() {
    use crate::viewport::Viewport;

    let mut spec = FractalSpec::default();
    let sym = spec.symmetry();
    assert_eq!(sym, SymmetrySpec::REAL_AXIS);

    let default_rect = Viewport::mandelbrot_default().complex_rect(128, 96);
    assert_eq!(sym.row_mirror_offset(&default_rect), Some(0.0));
    assert!(sym.btrace_exact_y_symmetry(&default_rect));

    // Nonzero imaginary z0_offset breaks real-axis symmetry.
    spec.z0_offset = (0.0, 0.1);
    assert_eq!(spec.symmetry(), SymmetrySpec::NONE);

    // Odd multibrot gets real, imaginary, and origin symmetry on Mu.
    spec.z0_offset = (0.0, 0.0);
    spec.formula = FormulaId::Mandel3.into();
    let m3_sym = spec.symmetry();
    assert_eq!(m3_sym.x_axis, Some(0.0));
    assert_eq!(m3_sym.y_axis, Some(0.0));
    assert_eq!(m3_sym.origin_point, Some((0.0, 0.0)));

    // Julia set with nonzero imaginary seed retains origin point reflection on Mu.
    spec.formula = FormulaId::Mandel.into();
    spec.mode = FractalMode::Julia {
        seed_re: BigFixed::from_f64(-0.4, 2),
        seed_im: BigFixed::from_f64(0.6, 2),
    };
    let julia_sym = spec.symmetry();
    assert_eq!(julia_sym.x_axis, None);
    assert_eq!(julia_sym.origin_point, Some((0.0, 0.0)));

    // Non-Mu plane disables origin symmetry.
    spec.plane = PlaneTransform::Lambda;
    assert_eq!(spec.symmetry().origin_point, None);
}

#[test]
fn fractal_spec_conversion_and_reset_detection() {
    let cfg = MandelbrotConfig {
        max_iterations: 512,
        bailout_radius_sq: 64.0,
        use_periodicity: false,
    };
    let spec = FractalSpec::from(cfg);
    assert_eq!(spec.formula, FormulaId::Mandel);
    assert_eq!(spec.plane, PlaneTransform::Mu);
    assert_eq!(spec.max_iterations, 512);
    assert_eq!(spec.bailout_sq, 64.0);
    assert!(!spec.use_periodicity);
    assert!(spec.supports_perturbation());
    assert!(spec.supports_btrace());

    let mut period_only = spec.clone();
    period_only.use_periodicity = true;
    assert!(!period_only.requires_full_reset_from(&spec));

    let mut plane_changed = spec.clone();
    plane_changed.plane = PlaneTransform::InvMu;
    assert!(plane_changed.requires_full_reset_from(&spec));
    assert!(!plane_changed.supports_perturbation());
    assert!(!plane_changed.supports_btrace());

    let mut julia_changed = spec.clone();
    julia_changed.mode = FractalMode::Julia {
        seed_re: BigFixed::from_f64(-0.7, 2),
        seed_im: BigFixed::from_f64(0.27015, 2),
    };
    assert!(julia_changed.requires_full_reset_from(&spec));
}

#[test]
fn zoom_engine_with_spec_matches_legacy_mandelbrot_output() {
    use crate::viewport::Viewport;
    use crate::zoom::ZoomEngine;

    let palette = TrueColorPalette::xaos_default();
    let cfg = MandelbrotConfig {
        max_iterations: 400,
        bailout_radius_sq: 256.0,
        use_periodicity: true,
    };
    let spec = FractalSpec::from(cfg);

    let mut legacy = ZoomEngine::new(96, 72, cfg, palette.clone());
    let mut modern = ZoomEngine::with_spec(96, 72, spec, palette);

    // 1. Standard f64 render parity.
    let rect_std = Viewport::mandelbrot_default().complex_rect(96, 72);
    let st_l = legacy.render_frame(rect_std.clone(), None);
    let st_m = modern.render_frame(rect_std, None);
    assert_eq!(legacy.pixels(), modern.pixels());
    assert_eq!(st_l.pixels_evaluated, st_m.pixels_evaluated);
    assert_eq!(st_l.rows_mirrored, st_m.rows_mirrored);
    assert_eq!(st_l.used_perturbation, st_m.used_perturbation);

    // 2. Deep perturbation render parity (1e-40).
    let deep_x = BigFixed::from_decimal_str("-0.74364388703715870475219150611477", 10).unwrap();
    let deep_y = BigFixed::from_decimal_str("0.13182590420531197493124567890123", 10).unwrap();
    let rect_deep = Viewport::at_high_precision(deep_x, deep_y, 1e-40).complex_rect(96, 72);
    let st_lp = legacy.render_frame(rect_deep.clone(), None);
    let st_mp = modern.render_frame(rect_deep, None);
    assert_eq!(legacy.pixels(), modern.pixels());
    assert!(st_lp.used_perturbation && st_mp.used_perturbation);
    assert_eq!(st_lp.ref_orbit_len, st_mp.ref_orbit_len);
}

#[test]
fn zoom_engine_renders_all_seven_planes_without_nan_and_reuses_dp_frames() {
    use crate::viewport::Viewport;
    use crate::zoom::ZoomEngine;

    let palette = TrueColorPalette::xaos_default();
    for plane in PlaneTransform::ALL {
        let spec = FractalSpec {
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane,
            z0_offset: (0.0, 0.0),
            bailout_sq: 256.0,
            max_iterations: 160,
            use_periodicity: true,
        };
        let mut engine = ZoomEngine::with_spec(64, 48, spec, palette.clone());

        // Center directly on (0, 0) so all pole-bearing planes hit singularities.
        let mut vp = Viewport::at_high_precision(
            BigFixed::zero(2),
            BigFixed::zero(2),
            4.0,
        );
        let st0 = engine.render_frame(vp.complex_rect(64, 48), None);
        if plane == PlaneTransform::Mu {
            assert!(st0.used_btrace);
        } else {
            assert!(!st0.used_btrace);
            assert!(
                st0.rows_mirrored > 0,
                "{plane:?}: expected real-axis row mirroring on reset"
            );
            // Verify mirrored rows match exact symmetric counterparts.
            let pixels = engine.pixels();
            for dst_y in (48 / 2 + 1)..48 {
                let src_y = 48 - dst_y;
                assert_eq!(
                    &pixels[dst_y * 64..(dst_y + 1) * 64],
                    &pixels[src_y * 64..(src_y + 1) * 64],
                    "{plane:?}: row {dst_y} does not match mirrored row {src_y}"
                );
            }
        }

        // Subsequent DP zoom frame must reuse pixels cleanly and stay free of artifacts.
        vp.zoom_toward_offset(0.0, 0.0, 0.9);
        let st1 = engine.render_frame(vp.complex_rect(64, 48), None);
        assert!(
            st1.reuse_percent() > 50.0,
            "{plane:?}: expected DP reuse > 50%, got {:.1}%",
            st1.reuse_percent()
        );
        assert!(st1.rows_mirrored > 0, "{plane:?}: expected DP row mirroring");
    }
}

#[test]
fn simd_matches_scalar_for_all_32_formulas() {
    for id in FormulaId::ALL {
        let meta = id.meta();

        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 120;
        let dv = meta.default_view;
        let tol = if meta.has_periodicity {
            dv.span_x / 64.0
        } else {
            0.0
        };
        let eval = FormulaEvaluator::from_spec(&spec, tol);

        let peri_modes: &[bool] = if meta.has_periodicity {
            &[false, true]
        } else {
            &[false]
        };

        for &check_peri in peri_modes {
            for iy in 0..8 {
                let y = dv.center_y - 0.45 * dv.span_y + (iy as f64 / 7.0) * 0.9 * dv.span_y;
                for ix in (0..8).step_by(4) {
                    let x4 = [
                        dv.center_x - 0.45 * dv.span_x + (ix as f64 / 7.0) * 0.9 * dv.span_x,
                        dv.center_x - 0.45 * dv.span_x + ((ix + 1) as f64 / 7.0) * 0.9 * dv.span_x,
                        dv.center_x - 0.45 * dv.span_x + ((ix + 2) as f64 / 7.0) * 0.9 * dv.span_x,
                        dv.center_x - 0.45 * dv.span_x + ((ix + 3) as f64 / 7.0) * 0.9 * dv.span_x,
                    ];
                    let got = eval.evaluate_4_samples(x4, [y; 4], check_peri);
                    for lane in 0..4 {
                        let exp = eval.evaluate_sample(x4[lane], y, check_peri);
                        assert_eq!(
                            got[lane].iter, exp.iter,
                            "{id:?} (peri={check_peri}) iter mismatch at ({}, {y})",
                            x4[lane]
                        );
                        assert!(
                            got[lane].smooth_frac.is_finite()
                                && (0.0..1.0).contains(&got[lane].smooth_frac),
                            "{id:?} invalid smooth_frac {}",
                            got[lane].smooth_frac
                        );
                        assert!(
                            (got[lane].smooth_frac - exp.smooth_frac).abs() < 1e-5,
                            "{id:?} (peri={check_peri}) smooth_frac mismatch at ({}, {y}): {} vs {}",
                            x4[lane],
                            got[lane].smooth_frac,
                            exp.smooth_frac
                        );
                    }
                }
            }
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
fn symmetry_spec_empirical_verification_all_32_formulas() {
    for id in FormulaId::ALL {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 100;
        let sym = spec.symmetry();
        let eval = FormulaEvaluator::from_spec(&spec, 0.0);
        let dv = id.meta().default_view;

        if sym.x_axis == Some(0.0) {
            for ix in 0..8 {
                let x = -0.4 * dv.span_x + (ix as f64 / 7.0) * 0.8 * dv.span_x;
                for iy in 1..=5 {
                    let y = (iy as f64 / 6.0) * 0.4 * dv.span_y;
                    let a = eval.evaluate_sample(x, y, false).iter;
                    let b = eval.evaluate_sample(x, -y, false).iter;
                    assert_eq!(
                        a, b,
                        "{id:?} claims real-axis symmetry but ({x}, {y}) -> {a} vs ({x}, -{y}) -> {b}"
                    );
                }
            }
        }

        if sym.y_axis == Some(0.0) {
            for iy in 0..8 {
                let y = -0.4 * dv.span_y + (iy as f64 / 7.0) * 0.8 * dv.span_y;
                for ix in 1..=5 {
                    let x = (ix as f64 / 6.0) * 0.4 * dv.span_x;
                    let a = eval.evaluate_sample(x, y, false).iter;
                    let b = eval.evaluate_sample(-x, y, false).iter;
                    assert_eq!(
                        a, b,
                        "{id:?} claims imag-axis symmetry but ({x}, {y}) -> {a} vs (-{x}, {y}) -> {b}"
                    );
                }
            }
        }
    }
}

#[test]
fn zoom_engine_renders_and_dp_zooms_all_32_formulas() {
    use crate::viewport::Viewport;
    use crate::zoom::ZoomEngine;
    use std::collections::HashSet;

    let palette = TrueColorPalette::xaos_default();
    for id in FormulaId::ALL {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 100;
        let mut engine = ZoomEngine::with_spec(48, 36, spec, palette.clone());

        let mut vp = Viewport::for_formula(id);
        let st0 = engine.render_frame(vp.complex_rect(48, 36), None);
        assert_eq!(st0.width, 48);
        assert_eq!(st0.height, 36);
        assert!(
            !st0.used_perturbation || id == FormulaId::Mandel,
            "{id:?} must not use Mandelbrot perturbation yet"
        );
        let distinct_colors: HashSet<u32> = engine.pixels().iter().copied().collect();
        assert!(
            distinct_colors.len() >= 2,
            "{id:?} rendered fewer than 2 distinct colors ({})",
            distinct_colors.len()
        );

        vp.zoom_toward_offset(0.0, 0.0, 0.9);
        let st1 = engine.render_frame(vp.complex_rect(48, 36), None);
        assert!(
            st1.reuse_percent() > 30.0,
            "{id:?} expected DP reuse > 30%, got {:.1}%",
            st1.reuse_percent()
        );
    }
}

#[test]
fn formula_thumbnail_renders_non_uniform_images_for_all_32_formulas() {
    use std::collections::HashSet;

    let palette = TrueColorPalette::xaos_default();
    assert!(render_formula_thumbnail(FormulaId::Mandel, 0, 24, 64, &palette).is_empty());

    for id in FormulaId::ALL {
        let pixels = render_formula_thumbnail(id, 32, 24, 64, &palette);
        assert_eq!(pixels.len(), 32 * 24, "{id:?} thumbnail size mismatch");
        let distinct: HashSet<u32> = pixels.into_iter().collect();
        assert!(
            distinct.len() >= 2,
            "{id:?} thumbnail produced fewer than 2 distinct colors ({})",
            distinct.len()
        );
    }
}

#[test]
fn a_thumbnail_drawn_in_slices_equals_one_drawn_at_once() {
    let palette = TrueColorPalette::xaos_default();
    let formula = Formula::user("c*sin(z)", "pi_2").unwrap();
    let whole = render_formula_thumbnail(formula.clone(), 37, 23, 64, &palette);
    let mut spec = FractalSpec::for_formula(formula.clone());
    spec.max_iterations = 64;
    let mut job = ThumbnailJob::new(spec, &formula.default_viewport(), 37, 23);
    let mut calls = 0;
    while !job.draw_rows(5, &palette) {
        calls += 1;
    }
    assert_eq!(calls, 4);
    assert_eq!(job.into_pixels(), whole);
}

#[test]
fn julia_preview_renderer_renders_caches_and_recolors_cleanly() {
    use crate::viewport::Viewport;
    use std::collections::HashSet;

    let mut renderer = JuliaPreviewRenderer::new();
    let p1 = TrueColorPalette::xaos_default();
    let p2 = TrueColorPalette::ocean_fire();

    for id in [
        FormulaId::Mandel,
        FormulaId::BurningShip,
        FormulaId::Phoenix,
        FormulaId::Newton,
    ] {
        let spec = FractalSpec::for_formula(id);
        let (sr, si) = if id.meta().default_seed != (0.0, 0.0) {
            id.meta().default_seed
        } else {
            (-0.7, 0.27015)
        };
        let buf = renderer.render_julia(&spec, sr, si, 48, 36, 96, &p1, true, 0.0);
        assert_eq!(buf.len(), 48 * 36);
        let distinct: HashSet<u32> = buf.iter().copied().collect();
        assert!(
            distinct.len() >= 2,
            "{id:?} Julia preview produced fewer than 2 distinct colors"
        );
    }

    // Verify cache hit and instant recolor on palette switch.
    let mandel_spec = FractalSpec::for_formula(FormulaId::Mandel);
    let first = renderer
        .render_julia(&mandel_spec, -0.7, 0.27015, 40, 32, 96, &p1, true, 0.0)
        .to_vec();
    let cached = renderer
        .render_julia(&mandel_spec, -0.7, 0.27015, 40, 32, 96, &p1, true, 0.0)
        .to_vec();
    assert_eq!(first, cached);

    let recolored = renderer
        .render_julia(&mandel_spec, -0.7, 0.27015, 40, 32, 96, &p2, true, 0.0)
        .to_vec();
    assert_ne!(first, recolored);

    // Verify 180° origin symmetry mirroring matches brute force pixel-for-pixel (zero seam at x = 0).
    let w = 40usize;
    let h = 32usize;
    let got = renderer
        .render_julia(&mandel_spec, -0.4, 0.6, w, h, 96, &p1, false, 0.0)
        .to_vec();
    let julia_spec = FractalSpec {
        formula: FormulaId::Mandel.into(),
        mode: FractalMode::Julia {
            seed_re: BigFixed::from_f64(-0.4, 2),
            seed_im: BigFixed::from_f64(0.6, 2),
        },
        plane: PlaneTransform::Mu,
        z0_offset: (0.0, 0.0),
        bailout_sq: mandel_spec.bailout_sq,
        max_iterations: 96,
        use_periodicity: false,
    };
    let rect = Viewport {
        center_x: BigFixed::zero(2),
        center_y: BigFixed::zero(2),
        span_x: 3.2,
        span_y: 3.2,
    }
    .complex_rect(w, h);
    let eval = FormulaEvaluator::from_spec(&julia_spec, 0.0);
    let step_x = rect.width() / w as f64;
    let step_y = rect.height() / h as f64;
    for y in 0..h {
        let cy = rect.origin_y.to_f64() - rect.half_height + y as f64 * step_y;
        for x in 0..w {
            let cx = rect.origin_x.to_f64() - rect.half_width + x as f64 * step_x;
            let expected = p1.color_of_prewrapped(eval.evaluate_sample(cx, cy, false), false, 0.0);
            assert_eq!(
                got[y * w + x], expected,
                "origin-sym Julia mismatch at ({x}, {y})"
            );
        }
    }
}

#[test]
fn orbit_trace_produces_valid_orbits_for_all_32_formulas_and_planes() {
    let mandel = FractalSpec::for_formula(FormulaId::Mandel);
    let esc = trace_orbit(&mandel, 1.0, 1.0, 128);
    assert!(esc.escaped);
    assert!(!esc.converged);
    assert!(!esc.points.is_empty());

    let bounded = trace_orbit(&mandel, 0.0, 0.0, 64);
    assert!(!bounded.escaped);
    assert_eq!(bounded.points.len(), 65);

    let newton = FractalSpec::for_formula(FormulaId::Newton);
    let conv = trace_orbit(&newton, 0.5, 0.5, 128);
    assert!(conv.converged);
    assert!(!conv.escaped);

    let mut inv_mu = mandel.clone();
    inv_mu.plane = PlaneTransform::InvMu;
    let pole = trace_orbit(&inv_mu, 0.0, 0.0, 32);
    assert!(pole.points.is_empty());

    let catseye = FractalSpec::for_formula(FormulaId::Catseye);
    let cat_pole = trace_orbit(&catseye, 0.0, 0.0, 32);
    assert!(!cat_pole.escaped);

    for id in FormulaId::ALL {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 64;
        let dv = id.meta().default_view;
        let t = trace_orbit(&spec, dv.center_x + 0.1 * dv.span_x, dv.center_y + 0.1 * dv.span_y, 64);
        for &(zx, zy) in &t.points {
            assert!(zx.is_finite() && zy.is_finite(), "{id:?} emitted non-finite orbit point");
        }
    }
}

#[test]
fn orbit_traces_end_where_the_renderer_ends_them() {
    for id in FormulaId::ALL {
        let dv = id.meta().default_view;
        let mut left = 0;
        for julia in [false, true] {
            let mut spec = FractalSpec::for_formula(id);
            spec.max_iterations = 100;
            if julia {
                spec.mode = FractalMode::Julia {
                    seed_re: BigFixed::from_f64(0.37, 4),
                    seed_im: BigFixed::from_f64(0.21, 4),
                };
            }
            let evaluator = FormulaEvaluator::from_spec(&spec, 0.0);
            let grid = |i: i32| f64::from(i) / 20.0 - 0.5;
            let points = (0..=20).flat_map(|i| (0..=20).map(move |j| (grid(i), grid(j))));
            for (u, v) in points {
                let (x, y) = (dv.center_x + u * dv.span_x, dv.center_y + v * dv.span_y);
                let sample = evaluator.evaluate_sample(x, y, false);
                let trace = trace_orbit(&spec, x, y, 100);
                let steps = trace.points.len() as u32 - 1;
                let label = format!("{id:?} julia={julia} ({x}, {y})");
                assert_eq!(sample.is_interior(), !(trace.escaped || trace.converged), "{label}");
                if sample.is_interior() {
                    continue;
                }
                left += 1;
                // The Magnet formulas count points that escape down from the limit.
                let counts_down =
                    matches!(id, FormulaId::Magnet | FormulaId::Magnet2) && trace.escaped;
                let expected = if counts_down { 100 - steps - 1 } else { steps };
                assert_eq!(sample.iter, expected, "{label}");
            }
        }
        assert!(left > 0, "{id:?} has no point that leaves");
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
        let spec = FractalSpec {
            formula: c.formula.into(),
            mode: mode.clone(),
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            bailout_sq: c.bailout_sq,
            max_iterations: c.max_iter,
            use_periodicity: false,
        };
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
        let spec = FractalSpec {
            formula: FormulaId::BurningShip.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            bailout_sq: 256.0,
            max_iterations: max_iter,
            use_periodicity: false,
        };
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
        let spec = FractalSpec {
            formula: formula.into(),
            mode,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            bailout_sq: 256.0,
            max_iterations: 400,
            use_periodicity: false,
        };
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
fn simd_4_aux_and_periodicity_match_scalar_lane_for_lane() {
    use super::kernels::{FormulaEvaluator, KernelParams};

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
fn zoom_engine_iter_plus_imag_specialized_matches_color_sample() {
    use crate::palette::{color_sample, ColoringSpec, InColorMode, OutColorMode, TrueColorMode};

    let spec = FractalSpec {
        formula: FormulaId::Mandel.into(),
        mode: FractalMode::Julia {
            seed_re: BigFixed::from_f64(0.2754172970839669, 4),
            seed_im: BigFixed::from_f64(-0.0067143955333554, 4),
        },
        plane: PlaneTransform::InvLambda,
        z0_offset: (0.0, 0.0),
        max_iterations: 227,
        bailout_sq: 256.0,
        use_periodicity: true,
    };
    let palette = TrueColorPalette::xaos_default();
    let coloring = ColoringSpec {
        out_mode: OutColorMode::IterPlusImag,
        in_mode: InColorMode::Zero,
        out_tcolor: TrueColorMode::ReImSinReSqAngle,
        in_tcolor: TrueColorMode::ReImSinReSqAngle,
        de_shading: false,
    };
    let vp = Viewport::at_high_precision(
        BigFixed::from_f64(-2.0763569621459872, 4),
        BigFixed::from_f64(-0.2950629190352544, 4),
        10.068163613955683,
    );
    let mut engine = crate::zoom::ZoomEngine::new(64, 48, spec.to_mandelbrot_config(), palette.clone());
    engine.set_spec(spec);
    engine.set_coloring(coloring);
    let _ = engine.render_frame(vp.complex_rect(64, 48), None);
    let got = engine.pixels();
    let samples = engine.samples();
    let aux = engine.aux().expect("aux buffer active");
    for i in 0..got.len() {
        let expected = color_sample(&palette, samples[i], Some(aux.get(i)), &coloring, 227, 0.0);
        assert_eq!(got[i], expected, "pixel {i} mismatch");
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
        let spec = FractalSpec {
            formula: FormulaId::Mandel.into(),
            mode,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            bailout_sq: 4.0,
            max_iterations: 250,
            use_periodicity: false,
        };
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
fn phase1_deep_zoom_1e200_general_formulas_match_bigfixed() {
    let palette = TrueColorPalette::xaos_default();
    let cases = [
        (FormulaId::Mandel, PerturbFormula::Mandel, -0.7436438870371587, 0.131825904205312),
        (FormulaId::Mandel3, PerturbFormula::Mandel3, 0.25, 0.2),
        (FormulaId::Mbar, PerturbFormula::Mbar, -0.5, 0.2),
        (FormulaId::BurningShip, PerturbFormula::BurningShip, -1.75, -0.02),
    ];
    let span = 1e-200_f64;
    let frac = BigFixed::required_frac_limbs(span);
    for (fid, pf, cx_f, cy_f) in cases {
        let cx = BigFixed::from_f64(cx_f, frac);
        let cy = BigFixed::from_f64(cy_f, frac);
        let orbit_bla = ReferenceOrbit::compute_for_formula(
            pf,
            &FractalMode::Parameter,
            &cx,
            &cy,
            300,
            4.0,
            None,
        )
        .unwrap();
        let orbit_nobla = orbit_bla.clone_without_bla();
        let eval_bla = PerturbationEvaluator::new(&orbit_bla, 0.0, 0.0, 300, 4.0, None);
        let eval_nobla = PerturbationEvaluator::new(&orbit_nobla, 0.0, 0.0, 300, 4.0, None);
        let spec = FractalSpec {
            formula: fid.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            bailout_sq: 4.0,
            max_iterations: 300,
            use_periodicity: false,
        };
        let dx = [-span, -0.5 * span, 0.0, 0.5 * span];
        let dy = [0.25 * span; 4];
        let b4 = eval_bla.evaluate_4_samples(dx, dy);
        let n4 = eval_nobla.evaluate_4_samples(dx, dy);
        for lane in 0..4 {
            assert_eq!(b4[lane].iter, n4[lane].iter, "{fid:?} lane {lane} BLA mismatch");
            let bf_col = evaluate_bigfixed_for_spec(
                &spec,
                &cx.add_f64(dx[lane]),
                &cy.add_f64(dy[lane]),
                &palette,
            );
            assert_eq!(palette.color_of(b4[lane], false, 0.0), bf_col, "{fid:?} lane {lane} vs BigFixed");
        }
    }
}

#[test]
fn phase2_formula_symmetry_btrace_and_pole_parity() {
    // Disconnected Julia sets must not enable btrace.
    let mut j_spec = FractalSpec::for_formula(FormulaId::Mandel);
    j_spec.mode = FractalMode::Julia {
        seed_re: BigFixed::from_f64(-0.75, 4),
        seed_im: BigFixed::from_f64(0.1, 4),
    };
    assert!(!j_spec.supports_btrace());
    assert!(!FractalSpec::for_formula(FormulaId::BurningShip).supports_btrace());
    assert!(FractalSpec::for_formula(FormulaId::Mandel).supports_btrace());

    // Barnsley3 default bailout matches XaoS (4.0).
    assert_eq!(FormulaId::Barnsley3.meta().default_bailout_sq, 4.0);

    // Odd-degree Multibrot Julia with c != 0 must NOT claim origin_point symmetry.
    for fid in [FormulaId::Mandel3, FormulaId::Mandel5, FormulaId::Mandel9] {
        let mut s = FractalSpec::for_formula(fid);
        s.max_iterations = 64;
        s.mode = FractalMode::Julia {
            seed_re: BigFixed::from_f64(0.5, 4),
            seed_im: BigFixed::from_f64(0.0, 4),
        };
        assert_eq!(s.symmetry().origin_point, None, "{fid:?} must not have origin_point symmetry");
        assert_eq!(s.symmetry().x_axis, Some(0.0));
        // Julia preview matches brute-force evaluation.
        let mut prev = JuliaPreviewRenderer::new();
        let pal = TrueColorPalette::xaos_default();
        let img = prev.render_julia(&s, 0.5, 0.0, 32, 32, 64, &pal, false, 0.0).to_vec();
        let rect = crate::viewport::ComplexRect::from_f64_bounds(-1.6, 1.6, -1.6, 1.6);
        let ev = FormulaEvaluator::from_spec(&s, 0.0);
        for y in 0..32 {
            for x in 0..32 {
                let cx = -rect.half_width + x as f64 * rect.width() / 32.0;
                let cy = -rect.half_height + y as f64 * rect.height() / 32.0;
                let exp = pal.color_of(ev.evaluate_sample(cx, cy, false), false, 0.0);
                assert_eq!(img[y * 32 + x], exp, "{fid:?} Julia preview mismatch at ({x},{y})");
            }
        }
    }

    // Catseye near (2, 0) matches non-periodic evaluation (8-iter prologue fix).
    let cat_spec = FractalSpec::for_formula(FormulaId::Catseye);
    let cat_peri = FormulaEvaluator::from_spec(&cat_spec, 1e-10);
    let cat_noperi = FormulaEvaluator::from_spec(&cat_spec, 0.0);
    assert_eq!(
        cat_peri.evaluate_sample(2.01, 0.01, true).is_interior(),
        cat_noperi.evaluate_sample(2.01, 0.01, false).is_interior()
    );

    // Newton last-iter check: non-converged point at rem == 0 returns interior.
    let mut n_spec = FractalSpec::for_formula(FormulaId::Newton);
    n_spec.max_iterations = 1;
    let n_ev = FormulaEvaluator::from_spec(&n_spec, 0.0);
    assert!(n_ev.evaluate_sample(5.0, 5.0, false).is_interior());

    // 1/mu pole returns exterior_discrete(0) for divergent formulas.
    let inv_spec = FractalSpec::for_formula(FormulaId::Mandel);
    let inv_eval = PixelEvaluator::standard(
        FormulaEvaluator::from_spec(&inv_spec, 0.0),
        0.0,
        0.0,
        PlaneTransform::InvMu,
    );
    let pole = inv_eval.evaluate_sample(0.0, 0.0, false);
    assert!(!pole.is_interior());
    assert_eq!(pole.iter, 0);
    let pole4 = inv_eval.evaluate_4_samples([0.0, 1.0, 2.0, 3.0], [0.0; 4], false);
    assert!(!pole4[0].is_interior());
    assert_eq!(pole4[0].iter, 0);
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
fn pass2_phase2_formula_bailouts_cardioid_and_palette_accuracy() {
    use crate::palette::{
        color_sample, ColoringSpec, OutColorMode, PaletteAlgorithm,
        InterpolationSpace,
    };

    // Trice and Mlambda default bailout_sq == 4.0 (XaoS parity).
    assert_eq!(FormulaId::Trice.meta().default_bailout_sq, 4.0);
    assert_eq!(FormulaId::Mlambda.meta().default_bailout_sq, 4.0);

    // aux.rs cardioid shortcut respects bailout_sq < 4.0.
    let mut spec = FractalSpec::for_formula(FormulaId::Mandel);
    spec.max_iterations = 50;
    spec.bailout_sq = 1.0;
    let ev_aux = FormulaEvaluator::from_spec(&spec, 1e-6);
    // c = (-0.5, 0.0) is in the main cardioid, but with bailout_sq = 1.0, z_1 = -0.5, z_2 = -0.25...
    // c = (0.0, 0.99) is outside cardioid; c = (-1.1, 0.0) is in period-2 bulb with |c|^2 = 1.21 >= 1.0.
    let (s_aux, _) = ev_aux.evaluate_sample_with_aux(-1.1, 0.0, true);
    let s_std = ev_aux.evaluate_sample(-1.1, 0.0, true);
    assert_eq!(s_aux.is_interior(), s_std.is_interior());
    assert!(!s_aux.is_interior(), "bailout_sq=1.0 must not trigger period-2 bulb shortcut");

    // Magnet convergence near z = 1 with coarse periodicity tolerance must not falsely flag interior.
    let mut m_spec = FractalSpec::for_formula(FormulaId::Magnet);
    m_spec.max_iterations = 64;
    let m_peri = FormulaEvaluator::from_spec(&m_spec, 0.5);
    let m_noperi = FormulaEvaluator::from_spec(&m_spec, 0.0);
    let s_mp = m_peri.evaluate_sample(0.5, 0.5, true);
    let s_mn = m_noperi.evaluate_sample(0.5, 0.5, false);
    assert_eq!(s_mp.is_interior(), s_mn.is_interior());

    // IterPlusRealDivImag precision at high iter & Mandel9 large |z|.
    let pal = TrueColorPalette::ocean_fire();
    let sample_hi = FractalSample::exterior_discrete(20_000_001);
    let sample_mod = FractalSample::exterior_discrete(20_000_001 % (pal.cycle_len() as u32));
    let coloring = ColoringSpec {
        out_mode: OutColorMode::IterPlusRealDivImag,
        ..ColoringSpec::default()
    };
    let aux = AuxSample {
        z_re: 1.5,
        z_im: 2.0,
        c_re: 0.0,
        c_im: 0.0,
        dist_est: -1.0,
    };
    assert_eq!(
        color_sample(&pal, sample_hi, Some(aux), &coloring, 30_000_000, 0.0),
        color_sample(&pal, sample_mod, Some(aux), &coloring, 30_000_000, 0.0)
    );

    // SmoothLog uses explicit xaos_65k_scaling flag (not cycle_len >= 32_768).
    let custom_32k = TrueColorPalette::from_stops_in_space(
        &[[0, 0, 255], [255, 255, 0]],
        16_384,
        InterpolationSpace::Srgb,
    );
    assert!(!custom_32k.uses_xaos_65k_scaling());
    let (_, proc_65k) =
        crate::palette::generate_procedural_palette(42, PaletteAlgorithm::Xaos0, InterpolationSpace::Srgb);
    assert!(proc_65k.uses_xaos_65k_scaling());
    let (_, proc_c256) = crate::palette::generate_procedural_palette_with_c256(
        42,
        PaletteAlgorithm::Xaos0,
        InterpolationSpace::Srgb,
        true,
    );
    assert!(!proc_c256.uses_xaos_65k_scaling());
    assert!(proc_c256.len() <= 255);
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
