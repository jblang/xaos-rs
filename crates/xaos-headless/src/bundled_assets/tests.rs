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
use xaos_core::scene::SceneFile;

#[test]
fn all_bundled_examples_decode_cleanly() {
    assert!(!BUNDLED_EXAMPLES.is_empty());
    for ex in BUNDLED_EXAMPLES {
        SceneFile::from_json(ex.content)
            .unwrap_or_else(|e| panic!("example {} failed: {e}", ex.id));
    }
}

#[test]
fn bundled_examples_preserve_xaos_palette_and_coloring_defaults() {
    use xaos_core::palette::{OutColorMode, PaletteAlgorithm};
    let zsig = BUNDLED_EXAMPLES
        .iter()
        .find(|e| e.id == "zskovacs_zsigapro")
        .expect("zsigapro exists");
    let scene = SceneFile::from_json(zsig.content).expect("zsigapro parses");
    assert_eq!(scene.state.calculation.bailout_radius_sq, 4.0);
    assert_eq!(
        scene.state.palette.coloring.out_mode,
        OutColorMode::IterPlusImag
    );
    assert_eq!(
        scene.state.palette.procedural_seed,
        Some((1034201341, PaletteAlgorithm::Xaos0))
    );
    assert!(scene.state.filters.rotate.enabled);
    let spiral = BUNDLED_EXAMPLES
        .iter()
        .find(|e| e.id == "hubicka_spiral")
        .expect("spiral exists");
    let sp = SceneFile::from_json(spiral.content).expect("spiral parses");
    assert_eq!(sp.state.palette.coloring.out_mode, OutColorMode::Iter);
    assert_eq!(sp.state.calculation.manual_max_iterations, Some(590));
    let o0 = BUNDLED_EXAMPLES
        .iter()
        .find(|e| e.id == "0rfelyus_0rfel1")
        .expect("0rfel1 exists");
    let s0 = SceneFile::from_json(o0.content).expect("0rfel1 parses");
    assert_eq!(s0.state.palette.coloring.out_mode, OutColorMode::Iter);
    assert_eq!(s0.state.calculation.manual_max_iterations, Some(170));
}

#[test]
fn legacy_outcoloring_10_is_truecolor() {
    use xaos_core::palette::OutColorMode;
    let tc1 = BUNDLED_EXAMPLES
        .iter()
        .find(|e| e.id == "hubicka_truecol1")
        .expect("hubicka_truecol1 exists");
    let tc1_scene = SceneFile::from_json(tc1.content).expect("hubicka_truecol1 parses");
    assert_eq!(
        tc1_scene.state.palette.coloring.out_mode,
        OutColorMode::TrueColor
    );
}

#[test]
fn bundled_examples_honor_xaos_formula_default_julia_mode_and_seeds() {
    use xaos_core::fractal::{FormulaId, FractalMode, PlaneTransform};
    use xaos_core::palette::OutColorMode;
    let lk = BUNDLED_EXAMPLES
        .iter()
        .find(|e| e.id == "zskovacs_light_kovzsi")
        .expect("light_kovzsi exists");
    let lk_scene = SceneFile::from_json(lk.content).expect("light_kovzsi parses");
    assert_eq!(lk_scene.state.formula, FormulaId::Barnsley);
    assert_eq!(lk_scene.state.plane, PlaneTransform::InvMu);
    assert_eq!(
        lk_scene.state.palette.coloring.out_mode,
        OutColorMode::IterPlusReal
    );
    assert_eq!(lk_scene.state.calculation.bailout_radius_sq, 4.0);
    match &lk_scene.state.mode {
        FractalMode::Julia { seed_re, seed_im } => {
            assert!((seed_re.to_f64() - 1.0485101744186047).abs() < 1e-12);
            assert!((seed_im.to_f64() - (-0.04166666666666667)).abs() < 1e-12);
        }
        FractalMode::Parameter => panic!("light_kovzsi must be Julia mode"),
    }
    let b9 = BUNDLED_EXAMPLES
        .iter()
        .find(|e| e.id == "hubicka_barnsl9")
        .expect("barnsl9 exists");
    let b9_scene = SceneFile::from_json(b9.content).expect("barnsl9 parses");
    assert!(
        !b9_scene.state.mode.is_julia(),
        "barnsl9 has explicit (julia #f)"
    );
    let d7 = BUNDLED_EXAMPLES
        .iter()
        .find(|e| e.id == "hubicka_3d7")
        .expect("3d7 exists");
    let d7_scene = SceneFile::from_json(d7.content).expect("3d7 parses");
    match &d7_scene.state.mode {
        FractalMode::Julia { seed_re, seed_im } => {
            assert!((seed_re.to_f64() - 0.56667).abs() < 1e-6);
            assert!((seed_im.to_f64() - (-0.5)).abs() < 1e-6);
        }
        FractalMode::Parameter => panic!("3d7 (phoenix) must default to Julia mode"),
    }
    let cig = BUNDLED_EXAMPLES
        .iter()
        .find(|e| e.id == "rezocrypt_cigarettes")
        .expect("cigarettes exists");
    let cig_scene = SceneFile::from_json(cig.content).expect("cigarettes parses");
    match &cig_scene.state.mode {
        FractalMode::Julia { seed_re, seed_im } => {
            assert!((seed_re.to_f64() - 1.0).abs() < 1e-9);
            assert!((seed_im.to_f64() - 0.0).abs() < 1e-9);
        }
        FractalMode::Parameter => panic!("cigarettes (beryl) must default to Julia mode"),
    }
}

#[test]
fn bundled_user_formulas_compile_and_draw_something() {
    use xaos_core::fractal::FormulaEvaluator;
    let mut found = 0;
    for example in BUNDLED_EXAMPLES {
        let state = SceneFile::from_json(example.content).unwrap().state;
        if state.formula.as_user().is_none() {
            continue;
        }
        found += 1;
        let mut spec = state.fractal_spec();
        spec.max_iterations = spec.max_iterations.min(100);
        let evaluator = FormulaEvaluator::from_spec(&spec, 0.0);
        let rect = state.viewport.complex_rect(16, 16);
        let (x, y) = (rect.origin_x.to_f64(), rect.origin_y.to_f64());
        let mut counts: Vec<u32> = (0..256)
            .filter_map(|i| {
                let x = x + rect.half_width * (f64::from(i % 16) / 8.0 - 1.0);
                let y = y + rect.half_height * (f64::from(i / 16) / 8.0 - 1.0);
                let (x, y) = spec.plane.apply(x, y)?;
                Some(evaluator.evaluate_sample(x, y, false).iter)
            })
            .collect();
        counts.sort_unstable();
        counts.dedup();
        assert!(
            counts.len() >= 4,
            "{} is almost blank: {counts:?}",
            example.id
        );
    }
    assert_eq!(found, 14);
}
