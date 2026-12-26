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

//! Planes and symmetry.

use super::*;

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
