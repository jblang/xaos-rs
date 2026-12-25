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
use crate::filters::{AntialiasMode, EdgeMode, RotateMode};
use crate::fractal::{Formula, FormulaId, FractalMode, PlaneTransform};
use crate::nav::SessionController;
use crate::palette::{
    GradientStop, InColorMode, InterpolationSpace, OutColorMode, PaletteAlgorithm, PaletteSpec,
    TrueColorMode,
};
use crate::viewport::Viewport;

struct SplitMix64(u64);

impl SplitMix64 {
    fn next_u64(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    fn next_f64(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) / ((1u64 << 53) as f64)
    }

    fn coordinate(&mut self, digits: usize, span: f64) -> BigFixed {
        let sign = if self.next_u64() & 1 == 1 { "-" } else { "" };
        let mut text = format!("{sign}{}.", self.next_u64() % 3);
        text.extend((0..digits).map(|_| char::from(b'0' + (self.next_u64() % 10) as u8)));
        BigFixed::from_decimal_str(&text, BigFixed::required_frac_limbs(span)).unwrap()
    }
}

fn json(state: &SessionState) -> String {
    SceneFile::from_session_state(state.clone(), SceneMeta::default()).to_json()
}

fn merge(text: &str, base: &SessionState) -> Result<SessionState, String> {
    SceneFile::from_value_over(&JsonValue::parse(text).unwrap(), base).map(|scene| scene.state)
}

type Change = fn(&mut SessionState);

/// One change for every setting that affects the image.
const CHANGES: &[Change] = &[
    |s| s.formula = FormulaId::Mandel3.into(),
    |s| s.formula = Formula::user("z^3+c", "").unwrap(),
    |s| {
        s.mode = FractalMode::Julia {
            seed_re: BigFixed::from_decimal_str("-0.75123456789", 4).unwrap(),
            seed_im: BigFixed::from_decimal_str("0.1123456789", 4).unwrap(),
        }
    },
    |s| s.plane = PlaneTransform::InvMu,
    |s| s.z0_offset.0 = 0.1,
    |s| s.z0_offset.1 = -0.2,
    |s| s.viewport.center_x = BigFixed::from_f64(0.25, 4),
    |s| s.viewport.center_y = BigFixed::from_f64(0.125, 4),
    |s| s.viewport.span_x = 0.01,
    |s| s.viewport.span_y = 0.02,
    |s| {
        s.angle_rad = 42.5_f64.to_radians();
        s.filters.rotate.angle_rad = s.angle_rad;
        s.filters.rotate.enabled = true;
    },
    |s| {
        s.filters.rotate.continuous_speed_rad = 0.5;
        s.filters.rotate.enabled = true;
    },
    |s| s.filters.rotate.mode = RotateMode::ExactAnalytic,
    |s| s.calculation.base_min_iterations = 300,
    |s| s.calculation.max_iterations_cap = 500_000,
    |s| s.calculation.iter_multiplier = 2.0,
    |s| s.calculation.manual_max_iterations = Some(4096),
    // More than the automatic limit can be.
    |s| s.calculation.manual_max_iterations = Some(1_000_000),
    |s| s.calculation.bailout_radius_sq = 0.4,
    |s| s.calculation.use_periodicity = false,
    |s| {
        s.calculation.adaptive_solid_guess = false;
        s.calculation.solid_guess_range = 5;
    },
    |s| s.calculation.force_perturbation = true,
    |s| s.palette.coloring.out_mode = OutColorMode::DistanceEst,
    |s| s.palette.coloring.in_mode = InColorMode::ZMag,
    |s| s.palette.coloring.out_tcolor = TrueColorMode::Hsv,
    |s| s.palette.coloring.in_tcolor = TrueColorMode::Angles,
    |s| s.palette.coloring.de_shading = true,
    |s| s.palette.preset_index = 2,
    |s| s.palette.procedural_seed = Some((99, PaletteAlgorithm::OklchHarmonic)),
    |s| {
        s.palette.custom_spec = Some(PaletteSpec {
            name: "Test \"quoted\"".to_string(),
            interior_rgb: [5, 10, 15],
            stops: vec![
                GradientStop {
                    pos: 0.0,
                    rgb: [1, 2, 3],
                },
                GradientStop {
                    pos: 0.55,
                    rgb: [200, 210, 220],
                },
            ],
            lut_size: 384,
            interpolation: s.palette.interpolation,
        })
    },
    |s| {
        s.palette.interpolation = InterpolationSpace::Oklch;
        if let Some(spec) = &mut s.palette.custom_spec {
            spec.interpolation = InterpolationSpace::Oklch;
        }
    },
    |s| s.palette.phase = 7.5,
    |s| {
        s.palette.cycle_enabled = true;
        s.palette.cycle_speed = -12.5;
    },
    |s| s.palette.xaos_c256 = true,
    |s| s.filters.edge.enabled = true,
    |s| s.filters.emboss.enabled = true,
    |s| s.filters.set_threed_enabled(true),
    |s| s.filters.set_stereogram_enabled(true),
    |s| s.filters.starfield.enabled = true,
    |s| s.filters.antialias.enabled = true,
    |s| s.filters.motion_blur.enabled = true,
    |s| s.filters.dynamic_res.enabled = true,
];

/// Changes to the settings of filters, which only matter while the filter is on.
const FILTER_CHANGES: &[Change] = &[
    |s| s.filters.edge.mode = EdgeMode::Xaos2,
    |s| s.filters.edge.strength = 0.35,
    |s| s.filters.emboss.angle_deg = 12.5,
    |s| s.filters.emboss.strength = 0.35,
    |s| s.filters.threed.height_scale = 0.7,
    |s| s.filters.threed.elevation_deg = 12.5,
    |s| s.filters.threed.light_azimuth_deg = 12.5,
    |s| s.filters.threed.shininess = 3.5,
    |s| s.filters.starfield.density = 0.35,
    |s| s.filters.starfield.seed = 77,
    |s| s.filters.antialias.mode = AntialiasMode::Ssaa2x2,
    |s| s.filters.antialias.contrast_threshold = 0.35,
    |s| s.filters.motion_blur.decay = 0.35,
    |s| s.filters.dynamic_res.max_divisor = 3,
    |s| s.filters.dynamic_res.target_frame_ms = 12.5,
];

const STEREOGRAM_CHANGES: &[Change] = &[
    |s| s.filters.stereogram.eye_separation_px = 64.0,
    |s| s.filters.stereogram.depth_scale = 0.7,
    |s| s.filters.stereogram.seed = 77,
];

/// A state in which every setting differs from the defaults.
fn everything_changed() -> SessionState {
    let mut state = SessionState::default();
    for change in CHANGES.iter().chain(FILTER_CHANGES) {
        change(&mut state);
    }
    // Turning on the stereogram turned this off.
    state.filters.set_threed_enabled(true);
    state
}

#[test]
fn every_setting_is_saved_and_restored() {
    let everything = everything_changed();
    let mut with_stereogram = SessionState::default();
    with_stereogram.filters.set_stereogram_enabled(true);
    for (base, changes) in [
        (SessionState::default(), CHANGES),
        (filters_on(), FILTER_CHANGES),
        (with_stereogram, STEREOGRAM_CHANGES),
    ] {
        let unchanged = json(&base);
        for (index, change) in changes.iter().enumerate() {
            let mut state = base.clone();
            change(&mut state);
            let saved = json(&state);
            assert_ne!(saved, unchanged, "change {index} isn't saved");
            for start in [&SessionState::default(), &everything] {
                let loaded = SceneFile::from_json_over(&saved, start).unwrap().state;
                assert_eq!(json(&loaded), saved, "change {index}");
            }
        }
    }
}

fn filters_on() -> SessionState {
    let mut state = SessionState::default();
    state.filters.edge.enabled = true;
    state.filters.emboss.enabled = true;
    state.filters.starfield.enabled = true;
    state.filters.antialias.enabled = true;
    state.filters.motion_blur.enabled = true;
    state.filters.dynamic_res.enabled = true;
    state.filters.set_threed_enabled(true);
    state
}

#[test]
fn a_saved_scene_does_not_depend_on_the_session_that_opens_it() {
    let mut changed = everything_changed();
    // The custom gradient hides these, so they aren't saved.
    changed.palette.preset_index = 0;
    changed.palette.procedural_seed = None;
    let plain = SessionState::default();
    let saved = json(&changed);
    let loaded = SceneFile::from_json(&saved).unwrap().state;
    assert_eq!(loaded.filters, changed.filters);
    assert_eq!(loaded.calculation, changed.calculation);
    assert_eq!(loaded.palette, changed.palette);
    assert_eq!(json(&loaded), saved);

    let restored = SceneFile::from_json_over(&json(&plain), &changed)
        .unwrap()
        .state;
    assert_eq!(json(&restored), json(&plain));
}

#[test]
fn round_trips_coordinates_down_to_1e_250() {
    let mut rng = SplitMix64(0x51A0_5CCE_0001_0002);
    for case in 0..200 {
        let exponent = -((rng.next_u64() % 251) as i32);
        let span = (1.0 + rng.next_f64() * 8.0) * 10.0_f64.powi(exponent);
        let digits = (-exponent) as usize + 12;
        let state = SessionState {
            viewport: Viewport {
                center_x: rng.coordinate(digits, span),
                center_y: rng.coordinate(digits, span),
                span_x: span,
                span_y: span,
            },
            mode: FractalMode::Julia {
                seed_re: rng.coordinate(digits, span),
                seed_im: rng.coordinate(digits, span),
            },
            ..SessionState::default()
        };
        let loaded = SceneFile::from_json(&json(&state)).unwrap().state;
        let error = |a: &BigFixed, b: &BigFixed| a.sub_to_f64(b).abs() / span;
        assert_eq!(loaded.viewport.span_x, span);
        assert!(
            error(&loaded.viewport.center_x, &state.viewport.center_x) < 1e-12
                && error(&loaded.viewport.center_y, &state.viewport.center_y) < 1e-12,
            "case {case}: 1e{exponent}"
        );
        let (
            FractalMode::Julia {
                seed_re: a,
                seed_im: b,
            },
            FractalMode::Julia {
                seed_re: c,
                seed_im: d,
            },
        ) = (&loaded.mode, &state.mode)
        else {
            panic!("the Julia seed is lost");
        };
        assert!(
            error(a, c) < 1e-12 && error(b, d) < 1e-12,
            "case {case}: seed"
        );
    }
}

#[test]
fn a_setting_changes_only_itself() {
    let base = everything_changed();
    for (scene, change) in [
        (
            r#"{"formula": "mandel"}"#,
            (|s| s.formula = FormulaId::Mandel.into()) as Change,
        ),
        (
            r#"{"formula": {"expression": "z^2+c"}}"#,
            |s| s.formula = Formula::user("z^2+c", "0").unwrap(),
        ),
        (r#"{"julia": null}"#, |s| s.mode = FractalMode::Parameter),
        (r#"{"view": {"x": 0.5}}"#, |s| {
            s.viewport.center_x = BigFixed::from_f64(0.5, s.viewport.center_x.frac_limbs())
        }),
        (r#"{"view": {"span": 2}}"#, |s| {
            s.viewport.span_x = 2.0;
            s.viewport.span_y = 2.0;
        }),
        (r#"{"calculation": {"maxIterations": null}}"#, |s| {
            s.calculation.manual_max_iterations = None
        }),
        (r#"{"palette": {"cycleSpeed": 0}}"#, |s| {
            s.palette.cycle_enabled = false
        }),
        (r#"{"palette": {"phase": 1}}"#, |s| s.palette.phase = 1.0),
        (r#"{"filters": {"edge": false}}"#, |s| {
            s.filters.edge.enabled = false
        }),
        (r#"{"filters": {"edge": {"strength": 2}}}"#, |s| {
            s.filters.edge.strength = 2.0
        }),
        (r#"{"filters": {"stereogram": {}}}"#, |s| {
            s.filters.set_stereogram_enabled(true)
        }),
        ("{}", |_| {}),
    ] {
        let mut expected = base.clone();
        change(&mut expected);
        let found = merge(scene, &base).unwrap();
        assert_eq!(json(&found), json(&expected), "{scene}");
    }
}

#[test]
fn mistakes_name_the_setting() {
    let base = SessionState::default();
    for (scene, expected) in [
        ("[]", "must be an object"),
        (r#"{"colour": 1}"#, "'colour'"),
        (r#"{"version": 2}"#, "version 2"),
        (r#"{"formula": "nope"}"#, "'nope'"),
        (r#"{"formula": {"iterate": "z^2+c"}}"#, "formula.iterate"),
        (r#"{"formula": {"initial": "0"}}"#, "formula.expression"),
        (
            r#"{"formula": {"expression": "z^^2"}}"#,
            "formula.expression: ",
        ),
        (
            r#"{"formula": {"expression": "z", "initial": "("}}"#,
            "formula.initial: ",
        ),
        (r#"{"julia": {"re": 0}}"#, "julia.im"),
        (r#"{"view": {"span": 0}}"#, "view.span"),
        (r#"{"view": {"x": "abc"}}"#, "view.x"),
        (r#"{"plane": "nope"}"#, "plane"),
        (r#"{"coloring": {"outside": "nope"}}"#, "coloring.outside"),
        (
            r#"{"calculation": {"maxIterations": 1.5}}"#,
            "calculation.maxIterations",
        ),
        (
            r#"{"palette": {"preset": "x", "random": {}}}"#,
            "only one of",
        ),
        (
            r##"{"palette": {"gradient": {"stops": [{"position": 0, "color": "#12"}]}}}"##,
            "stops[0].color",
        ),
        (
            r#"{"filters": {"relief": {}, "stereogram": {}}}"#,
            "can't both be on",
        ),
        (r#"{"filters": {"edge": null}}"#, "filters.edge"),
    ] {
        let error = merge(scene, &base).unwrap_err();
        assert!(error.contains(expected), "{scene}: {error}");
    }
}

#[test]
fn an_angle_turns_on_exact_rotation() {
    let state = merge(
        r#"{"rotation": {"angle": -30.5}}"#,
        &SessionState::default(),
    )
    .unwrap();
    assert!(state.filters.rotate.enabled);
    assert_eq!(state.filters.rotate.mode, RotateMode::ExactAnalytic);
    assert!((state.angle_rad - (-30.5_f64).to_radians()).abs() < 1e-12);
    assert_eq!(state.filters.rotate.angle_rad, state.angle_rad);
}

#[test]
fn saved_files_keep_their_description() {
    let meta = SceneMeta {
        title: Some("Deep \"seahorse\"".to_string()),
        author: Some("Tester".to_string()),
        description: Some("žluťoučký\nkůň".to_string()),
    };
    let path = std::env::temp_dir().join(format!("xaos-rs-scene-{}.xaos", std::process::id()));
    save_scene(
        &path,
        &SceneFile::from_session_state(everything_changed(), meta.clone()),
    )
    .unwrap();
    let text = std::fs::read_to_string(&path).unwrap();
    std::fs::remove_file(&path).unwrap();
    assert!(is_position(&text));
    assert_eq!(SceneFile::from_json(&text).unwrap().meta, meta);
}

#[test]
fn positions_are_told_apart_from_scripts() {
    for text in [
        "{\"version\": 1}",
        "\u{feff} \r\n\t{\n \"view\": {",
        "{}",
        "{ }",
    ] {
        assert!(is_position(text), "{text}");
    }
    for text in [
        "",
        "{",
        "[1]",
        "{ let a; }",
        "{ 'a': 1 }",
        "/* {} */ {\"a\": 1}",
        "xaos.reset()",
    ] {
        assert!(!is_position(text), "{text}");
    }
}

#[test]
fn opening_a_file_needs_a_supported_version() {
    let error = |text: &str| SceneFile::from_json(text).unwrap_err();
    assert!(error("{\"schema_version\": 1}").contains("no longer supported"));
    assert!(error("{\"view\": {}}").contains("no \"version\""));
    assert!(error("{\"version\": 1, ").contains("valid scene"));
    assert!(SceneFile::from_json("\u{feff}{\"version\": 1}").is_ok());
}

#[test]
fn a_scene_is_one_undo_step_and_a_new_palette_keeps_the_samples() {
    let mut session = SessionController::new();
    let before = session.snapshot();
    session.take_dirty_flags();
    let state = merge(r#"{"palette": {"preset": "ocean-fire"}}"#, &before).unwrap();
    session.apply_scene("palette", state);
    let dirty = session.take_dirty_flags();
    assert!(dirty.palette_changed && !dirty.invalidate_engine && !dirty.calc_settings_changed);

    session.apply_scene("everything", everything_changed());
    assert!(session.take_dirty_flags().invalidate_engine);
    assert_eq!(json(session.state()), json(&everything_changed()));
    assert!(session.undo() && session.undo());
    assert_eq!(json(session.state()), json(&before));
}

#[test]
fn switching_to_a_julia_set_ends_a_scripted_preview() {
    let value = JsonValue::parse(r#"{"julia":{"re":0.1,"im":0.2}}"#).unwrap();
    let mut state = SessionState {
        julia_explorer_mode: crate::nav::JuliaExplorerMode::Pip,
        scripted_julia_seed: Some((0.1, 0.2)),
        ..SessionState::default()
    };
    let shown = SceneFile::from_value_over(&value, &state).unwrap().state;
    assert_eq!(
        shown.julia_explorer_mode,
        crate::nav::JuliaExplorerMode::Off
    );

    // One that the user opened stays.
    state.scripted_julia_seed = None;
    let shown = SceneFile::from_value_over(&value, &state).unwrap().state;
    assert_eq!(
        shown.julia_explorer_mode,
        crate::nav::JuliaExplorerMode::Pip
    );
}

#[test]
fn iteration_limits_in_scenes_are_bounded() {
    for calculation in [
        r#"{"maxIterations":4000000000}"#,
        r#"{"automaticIterations":{"max":4000000000}}"#,
    ] {
        let scene = format!(r#"{{"version":1,"calculation":{calculation}}}"#);
        let problem = SceneFile::from_json(&scene).unwrap_err();
        assert!(problem.contains("2000000"), "{problem}");
    }
}
