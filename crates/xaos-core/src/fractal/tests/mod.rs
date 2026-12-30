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

//! The rest: formula table, specs, previews and orbit traces.

mod deep_zoom;
mod kernels;
mod planes;

use super::*;
use crate::bigfixed::BigFixed;
use crate::palette::TrueColorPalette;
use crate::viewport::Viewport;

/// The plane and start value of the formula's definition, without cycle detection.
fn exact_spec(
    formula: FormulaId,
    mode: FractalMode,
    bailout_sq: f64,
    max_iterations: u32,
) -> FractalSpec {
    FractalSpec {
        formula: formula.into(),
        mode,
        plane: PlaneTransform::Mu,
        z0_offset: (0.0, 0.0),
        bailout_sq,
        max_iterations,
        use_periodicity: false,
    }
}

#[test]
fn formula_registry_metadata_is_complete_and_unique() {
    use std::collections::HashSet;

    assert_eq!(FormulaId::ALL.len(), 32);
    // By category, so that the gallery and the number keys have the same order.
    let mut categories: Vec<_> = FormulaId::ALL.map(|id| id.meta().category).to_vec();
    categories.dedup();
    assert_eq!(categories, FormulaCategory::ALL);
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
    while !job.draw_rows(5, &palette, 0.0) {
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
