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

//! The active formula: one of the built-in formulas or one written by the user.

use std::sync::{Arc, OnceLock};

use crate::formula_compiler::{FormulaError, FormulaField, UserFormula};
use crate::viewport::Viewport;

use super::{DefaultView, FormulaCategory, FormulaId, FormulaMeta};

/// Identifies what to iterate. Cloning is cheap.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Formula {
    BuiltIn(FormulaId),
    User(Arc<UserFormula>),
}

impl Formula {
    /// The name that marks a user formula in scenes, links and scripts.
    pub const USER_SHORTNAME: &'static str = "user";

    /// Compiles a user formula from its text.
    pub fn user(formula: &str, initial: &str) -> Result<Self, FormulaError> {
        UserFormula::compile(formula, initial).map(|f| Self::User(Arc::new(f)))
    }

    /// The default user formula, compiled once. Cloning it copies a pointer.
    pub fn default_user() -> Self {
        static DEFAULT: OnceLock<Formula> = OnceLock::new();
        DEFAULT
            .get_or_init(|| {
                Self::user(UserFormula::DEFAULT_FORMULA, UserFormula::DEFAULT_INITIAL)
                    .expect("the default formula compiles")
            })
            .clone()
    }

    /// A built-in formula by its short name. The user formula has no name here: it is stored
    /// by its text, with [`Formula::from_text`].
    pub fn built_in_named(name: &str) -> Result<Self, String> {
        FormulaId::from_shortname(name)
            .map(Self::BuiltIn)
            .ok_or_else(|| format!("unknown formula '{name}'"))
    }

    /// Compiles the stored text of a user formula. A missing initial value means `0`, as in
    /// XaoS. The error says which of the two texts failed, and where.
    pub fn from_text(
        expression: &str,
        initial: Option<&str>,
    ) -> Result<Self, (FormulaField, String)> {
        let initial = initial.unwrap_or(UserFormula::DEFAULT_INITIAL);
        Self::user(expression, initial).map_err(|problem| {
            let text = match problem.field {
                FormulaField::Formula => expression,
                FormulaField::Initial => initial,
            };
            (problem.field, problem.describe(text))
        })
    }

    #[inline]
    pub fn built_in(&self) -> Option<FormulaId> {
        match self {
            Self::BuiltIn(id) => Some(*id),
            Self::User(_) => None,
        }
    }

    #[inline]
    pub fn as_user(&self) -> Option<&UserFormula> {
        match self {
            Self::BuiltIn(_) => None,
            Self::User(f) => Some(f),
        }
    }

    pub fn meta(&self) -> FormulaMeta {
        match self {
            Self::BuiltIn(id) => id.meta(),
            Self::User(f) => FormulaMeta {
                shortname: Self::USER_SHORTNAME,
                display_name: "User Formula",
                category: FormulaCategory::User,
                default_view: DefaultView {
                    center_x: 0.0,
                    center_y: 0.0,
                    span_x: 5.0,
                    span_y: 5.0,
                },
                default_bailout_sq: 4.0,
                smooth_degree: None,
                supports_perturbation: f.supports_deep_zoom(),
                supports_btrace: false,
                supports_julia: true,
                has_periodicity: f.supports_periodicity(),
                is_convergent: false,
                is_implemented: true,
                start_zero: false,
                default_is_julia: false,
                default_seed: (0.0, 0.0),
            },
        }
    }

    pub fn supports_distance_estimation(&self) -> bool {
        match self {
            Self::BuiltIn(id) => id.supports_distance_estimation(),
            Self::User(f) => f.supports_distance_estimation(),
        }
    }

    pub fn default_viewport(&self) -> Viewport {
        self.meta().default_view.to_viewport()
    }
}

impl Default for Formula {
    fn default() -> Self {
        Self::BuiltIn(FormulaId::default())
    }
}

impl From<FormulaId> for Formula {
    fn from(id: FormulaId) -> Self {
        Self::BuiltIn(id)
    }
}

impl From<&Formula> for Formula {
    fn from(formula: &Formula) -> Self {
        formula.clone()
    }
}

impl PartialEq<FormulaId> for Formula {
    fn eq(&self, other: &FormulaId) -> bool {
        self.built_in() == Some(*other)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::bigfixed::BigFixed;
    use crate::fractal::{
        trace_orbit, FormulaEvaluator, FractalMode, FractalSpec, PixelEvaluator, PlaneTransform,
    };
    use crate::nav::{decode_position_url, encode_position_url, SessionController, SessionState};
    use crate::palette::{AuxSample, FractalSample, TrueColorPalette};
    use crate::scene::{SceneFile, SceneMeta};
    use crate::scripting::SessionRecorder;
    use crate::zoom::ZoomEngine;

    /// Formulas that use each input, functions, random numbers and poles.
    const FORMULAS: [(&str, &str); 7] = [
        ("z^2+c", ""),
        (UserFormula::DEFAULT_FORMULA, UserFormula::DEFAULT_INITIAL),
        ("z^2+c*0.7+p*0.3", "c/2"),
        ("sin(z)*c+1/n", "1"),
        ("(z^3-1)/(3*z^2)+c", "0"),
        ("z^2+c+rand(0.01)", "0"),
        ("log(z)*c", "0"),
    ];

    fn user(formula: &str, initial: &str) -> Formula {
        Formula::user(formula, initial).unwrap()
    }

    fn julia(re: f64, im: f64) -> FractalMode {
        FractalMode::Julia {
            seed_re: BigFixed::from_f64(re, 2),
            seed_im: BigFixed::from_f64(im, 2),
        }
    }

    fn spec(formula: Formula, mode: FractalMode) -> FractalSpec {
        FractalSpec {
            mode,
            max_iterations: 200,
            use_periodicity: true,
            ..FractalSpec::for_formula(formula)
        }
    }

    fn points() -> impl Iterator<Item = ([f64; 4], [f64; 4])> {
        (0..24).flat_map(|y| {
            (0..6).map(move |x| {
                let at = |lane: usize| f64::from(x * 4 + lane as i32) * 0.2 - 2.4;
                (std::array::from_fn(at), [f64::from(y) * 0.2 - 2.4; 4])
            })
        })
    }

    fn same(a: FractalSample, b: FractalSample) -> bool {
        a.iter == b.iter && a.smooth_frac.to_bits() == b.smooth_frac.to_bits()
    }

    #[test]
    fn four_lanes_and_cycle_detection_do_not_change_user_formula_samples() {
        for (formula, initial) in FORMULAS {
            for mode in [FractalMode::Parameter, julia(-0.7, 0.27)] {
                let spec = spec(user(formula, initial), mode);
                let evaluator = FormulaEvaluator::from_spec(&spec, 0.0);
                for (x, y) in points() {
                    let four = evaluator.evaluate_4_samples(x, y, true);
                    let four_aux = evaluator.evaluate_4_samples_with_aux(x, y, false);
                    for lane in 0..4 {
                        let one = evaluator.evaluate_sample(x[lane], y[lane], false);
                        let one_aux = evaluator.evaluate_sample_with_aux(x[lane], y[lane], false);
                        assert!(
                            same(one, four[lane]),
                            "{formula} at {},{}",
                            x[lane],
                            y[lane]
                        );
                        assert!(same(one, four_aux[lane].0) && same(one, one_aux.0));
                        let bits = |v: f32| v.to_bits();
                        assert_eq!(bits(one_aux.1.z_re), bits(four_aux[lane].1.z_re));
                        assert_eq!(bits(one_aux.1.z_im), bits(four_aux[lane].1.z_im));
                        assert_eq!(one_aux.1.dist_est, -1.0);
                    }
                }
            }
        }
    }

    #[test]
    fn rows_do_not_depend_on_the_group_size() {
        for (formula, initial) in FORMULAS {
            for plane in [PlaneTransform::Mu, PlaneTransform::InvMu] {
                for angle in [0.0, 0.3] {
                    let spec = spec(user(formula, initial), FractalMode::Parameter);
                    let evaluator = PixelEvaluator::Standard {
                        evaluator: FormulaEvaluator::from_spec(&spec, 0.0),
                        origin_x: 0.0,
                        origin_y: 0.0,
                        plane,
                    }
                    .rotated(angle);
                    // Row 0 contains the pole of the inverted plane.
                    for (row, len) in (0..12).zip([31, 8, 9, 12, 13, 3].into_iter().cycle()) {
                        let (x, y) = (|i| i as f64 * 0.125 - 2.0, f64::from(row) * 0.2);
                        let mut seen = 0;
                        evaluator.evaluate_row(len, x, y, true, |i, s| {
                            assert_eq!(i, seen);
                            seen += 1;
                            let one = evaluator.evaluate_sample(x(i), y, false);
                            assert!(
                                same(s, one),
                                "{formula} {plane:?} {angle} at {},{y}: {s:?} {one:?}",
                                x(i)
                            );
                        });
                        evaluator.evaluate_row_with_aux(len, x, y, true, |i, (s, a)| {
                            let (s1, a1) = evaluator.evaluate_sample_with_aux(x(i), y, true);
                            assert!(same(s, s1), "{formula} at {},{y}", x(i));
                            let bits =
                                |a: AuxSample| [a.z_re, a.z_im, a.c_re, a.c_im].map(f32::to_bits);
                            assert_eq!(bits(a), bits(a1), "{formula} at {},{y}", x(i));
                        });
                        assert_eq!(seen, len);
                    }
                }
            }
        }
    }

    #[test]
    #[ignore = "benchmark"]
    fn user_formula_frame_speed() {
        use std::time::Instant;
        let ms = |t: Instant| t.elapsed().as_secs_f64() * 1e3;
        for (initial, formula, x, y) in [
            ("z^2+c", -0.7436, 0.1318),
            ("z^3+c", 0.4, 0.6),
            (UserFormula::DEFAULT_FORMULA, -1.755, -0.03),
            ("(z^5)+((0.8+0.4i)*(z^4))+z+c", 0.3, 0.4),
            ("sin(z)+c", 0.8, 0.7),
        ]
        .into_iter()
        // A blank initial value and `0`, the default, take different paths.
        .flat_map(|(formula, x, y)| [("", formula, x, y), ("0", formula, x, y)])
        {
            let mut spec = spec(user(formula, initial), FractalMode::Parameter);
            spec.max_iterations = 500;
            let mut viewport = spec.formula.default_viewport();
            let palette = TrueColorPalette::xaos_default();
            let mut engine = ZoomEngine::with_spec(800, 600, spec, palette);
            let mut full = f64::MAX;
            for _ in 0..8 {
                engine.invalidate();
                let t = Instant::now();
                engine.render_frame(viewport.complex_rect(800, 600), None);
                full = full.min(ms(t));
            }
            let (mut zoom, mut evaluated) = (0.0, 0);
            for _ in 0..90 {
                viewport.zoom_toward(x, y, 0.976);
                let t = Instant::now();
                evaluated += engine
                    .render_frame(viewport.complex_rect(800, 600), None)
                    .pixels_evaluated;
                zoom += ms(t);
            }
            println!(
                "{formula:32} {initial:1} full {full:6.2} ms  zoom {:6.2} ms/frame  {} pixels/frame",
                zoom / 90.0,
                evaluated / 90
            );
        }
    }

    #[test]
    fn a_user_formula_matches_the_same_built_in_formula() {
        for mode in [FractalMode::Parameter, julia(-0.7, 0.27)] {
            let mut ours = spec(user("z^2+c", ""), mode.clone());
            ours.z0_offset = (0.1, -0.2);
            let mut theirs = spec(FormulaId::Mandel.into(), mode);
            theirs.z0_offset = ours.z0_offset;
            theirs.bailout_sq = ours.bailout_sq;
            let a = FormulaEvaluator::from_spec(&ours, 0.0);
            let b = FormulaEvaluator::from_spec(&theirs, 0.0);
            for (x, y) in points() {
                let (a, b) = (
                    a.evaluate_4_samples(x, y, false),
                    b.evaluate_4_samples(x, y, false),
                );
                assert_eq!(a.map(|s| s.iter), b.map(|s| s.iter));
            }
        }
    }

    #[test]
    fn a_user_formula_mirrors_like_the_same_built_in_formula() {
        for mode in [FractalMode::Parameter, julia(-0.7, 0.0), julia(-0.7, 0.27)] {
            for plane in PlaneTransform::ALL {
                for z0_offset in [(0.0, 0.0), (0.1, 0.0), (0.1, -0.2)] {
                    let of = |formula: Formula| {
                        let mut spec = spec(formula, mode.clone());
                        spec.plane = plane;
                        spec.z0_offset = z0_offset;
                        spec.symmetry().x_axis
                    };
                    assert_eq!(of(user("z^2+c", "")), of(FormulaId::Mandel.into()));
                    assert_eq!(of(user(UserFormula::DEFAULT_FORMULA, "0")), None);
                }
            }
        }
    }

    #[test]
    fn mirrored_frames_match_direct_evaluation() {
        for (formula, initial) in [
            ("z^2+c", ""),
            ("sin(z)*c+z/n", "1"),
            ("(z^3-1)/(3*z^2)+c", "0"),
        ] {
            for plane in [PlaneTransform::Mu, PlaneTransform::InvMu] {
                let mut spec = spec(user(formula, initial), FractalMode::Parameter);
                spec.plane = plane;
                assert!(spec.symmetry().x_axis.is_some());
                let palette = TrueColorPalette::xaos_default();
                let mut engine = ZoomEngine::with_spec(64, 48, spec.clone(), palette);
                engine.set_solid_guess_range(0);
                let rect = spec.formula.default_viewport().complex_rect(64, 48);
                let stats = engine.render_frame(rect.clone(), None);
                assert!(stats.rows_mirrored > 0, "{formula}");
                let evaluator = PixelEvaluator::Standard {
                    evaluator: FormulaEvaluator::from_spec(&spec, 0.0),
                    origin_x: 0.0,
                    origin_y: 0.0,
                    plane,
                };
                for (i, sample) in engine.samples().iter().enumerate() {
                    let x = -rect.half_width + (i % 64) as f64 * (rect.width() / 64.0);
                    // The lower rows are copies, so they stand for exactly opposite points.
                    let y = |row| -rect.half_height + row as f64 * (rect.height() / 48.0);
                    let row = i / 64;
                    let y = if row > 24 { -y(48 - row) } else { y(row) };
                    let direct = evaluator.evaluate_sample(x, y, false);
                    assert!(same(*sample, direct), "{formula} {plane:?} at {x},{y}");
                }
            }
        }
    }

    #[test]
    fn the_engine_renders_a_user_formula_and_reacts_to_edits() {
        let first = spec(user("z^2+c", "0"), FractalMode::Parameter);
        let second = spec(user("z^3+c", "0"), FractalMode::Parameter);
        assert!(!first.supports_btrace() && first.supports_perturbation());
        assert!(second.requires_full_reset_from(&first));

        let palette = TrueColorPalette::xaos_default();
        let mut engine = ZoomEngine::with_spec(64, 48, first.clone(), palette);
        engine.set_solid_guess_range(1);
        let rect = first.formula.default_viewport().complex_rect(64, 48);
        for spec in [first, second] {
            engine.set_spec(spec.clone());
            engine.render_frame(rect.clone(), None);
            let evaluator = FormulaEvaluator::from_spec(&spec, 0.0);
            for (i, sample) in engine.samples().iter().enumerate() {
                let x = -rect.half_width + (i % 64) as f64 * (rect.width() / 64.0);
                let y = -rect.half_height + (i / 64) as f64 * (rect.height() / 48.0);
                let expected = evaluator.evaluate_sample(x, y, false);
                assert!(same(*sample, expected), "pixel {i}");
            }
        }
    }

    #[test]
    fn scenes_and_links_keep_the_text_of_a_user_formula() {
        for (formula, initial) in FORMULAS {
            let state = SessionState {
                formula: user(formula, initial),
                viewport: user(formula, initial).default_viewport(),
                ..SessionState::default()
            };
            let json = SceneFile::from_session_state(state.clone(), SceneMeta::default()).to_json();
            let scene = SceneFile::from_json(&json).unwrap();
            assert_eq!(scene.state.formula, state.formula);
            let link = encode_position_url(&state);
            assert!(!link.contains([' ', '+', '^']), "{link}");
            assert_eq!(decode_position_url(&link).unwrap().formula, state.formula);
        }
    }

    #[test]
    fn links_and_scenes_follow_one_rule_for_user_formulas() {
        let link = |query: &str| decode_position_url(&format!("?x=0&y=0&span=4&{query}"));
        let error = |query: &str| link(query).unwrap_err();
        // A missing initial value means `0`, as in XaoS.
        let formula = link("formula=user&expr=z%5E3%2Bc").unwrap().formula;
        assert_eq!(formula, user("z^3+c", UserFormula::DEFAULT_INITIAL));
        // The text is needed, and only a user formula takes it.
        assert!(error("formula=USER").contains("'expr'"));
        assert!(error("expr=z%5E3%2Bc").contains("'expr' is only for formula=user"));
        assert!(error("formula=mandel&init=1").contains("'init' is only for formula=user"));
        assert!(error("formula=nonsense").contains("unknown formula 'nonsense'"));
        // A plain `+` is a space in links, so it must be written `%2B`. Unwritten, the space
        // multiplies.
        let formula = link("formula=user&expr=z^2+c").unwrap().formula;
        assert_eq!(formula.as_user().unwrap().formula(), "z^2 c");
        // The error names the text that failed, and where.
        let problem = error("formula=user&expr=z%5E2%2Bc&init=c%2F");
        assert_eq!(
            problem,
            "invalid user formula in 'init': the formula is incomplete, at character 3"
        );
        // Scenes say the same about their own fields.
        let scene = |formula: &str| {
            SceneFile::from_json(&format!("{{\"version\": 1, \"formula\": {formula}}}"))
        };
        let problem = scene(r#"{"expression": "z^2+c", "initial": "c/"}"#).unwrap_err();
        assert!(problem.starts_with("formula.initial: "), "{problem}");
        assert!(problem.ends_with("at character 3"), "{problem}");
        let problem = scene(r#"{"expression": "z^2+#"}"#).unwrap_err();
        assert!(problem.starts_with("formula.expression: "), "{problem}");
        assert!(problem.ends_with("at character 5"), "{problem}");
        assert!(scene(r#""user""#).is_err());
    }

    #[test]
    fn a_saved_formula_brings_its_view_mode_and_bailout_in_one_undo_step() {
        use crate::nav::SavedFormula;
        let mut session = SessionController::new();
        let before = session.snapshot();
        let saved = &SavedFormula::examples()[0];
        session.set_formula_at(
            "Formula: McMullen rings",
            saved.formula().unwrap(),
            saved.viewport(),
            saved.mode(),
            100.0,
        );
        let state = session.state();
        assert!(saved.shows(state.formula.as_user().unwrap()));
        assert_eq!(state.viewport.span_x, saved.span);
        assert_eq!(state.calculation.bailout_radius_sq, 100.0);
        assert_eq!(
            session.history().entries().last().unwrap().label,
            "Formula: McMullen rings"
        );
        assert!(session.undo());
        assert!(session.state().same_snapshot(&before));
        // A formula saved in Julia mode comes back in Julia mode with its seed.
        let eyes = SavedFormula::examples()
            .into_iter()
            .find(|e| e.name == "Eyes")
            .unwrap();
        session.set_formula_at(
            "Formula: Eyes",
            eyes.formula().unwrap(),
            eyes.viewport(),
            eyes.mode(),
            4.0,
        );
        let FractalMode::Julia { seed_re, .. } = &session.state().mode else {
            panic!("not a Julia set");
        };
        assert!((seed_re.to_f64() + 0.9428044311298911).abs() < 1e-15);
    }

    #[test]
    fn editing_a_user_formula_keeps_the_view_and_is_one_undo_step() {
        let mut session = SessionController::new();
        assert!(!session.edit_user_formula(user("z^2+c", "0")));
        session.set_formula(user("z^2+c", "0"));
        session.set_mode(julia(0.1, 0.2));
        let mut view = session.state().viewport.clone();
        view.span_x = 0.5;
        view.span_y = 0.5;
        session.restore_state_with_history(
            "Zoom",
            SessionState {
                viewport: view.clone(),
                ..session.state().clone()
            },
        );
        assert!(session.edit_user_formula(user("z^3+c", "0")));
        assert_eq!(session.state().viewport.span_x, view.span_x);
        assert!(session.state().mode.is_julia());
        assert!(session.undo());
        assert_eq!(session.state().formula, user("z^2+c", "0"));
        assert_eq!(session.state().viewport.span_x, view.span_x);
        assert!(session.redo());
        assert_eq!(session.state().formula, user("z^3+c", "0"));

        session.set_formula(FormulaId::Newton);
        assert_eq!(session.user_formula(), user("z^3+c", "0"));
        session.set_formula(session.user_formula());
        session.next_formula();
        assert_eq!(session.state().formula, FormulaId::Mandel);
    }

    #[test]
    fn opening_a_scene_remembers_the_user_formula() {
        let mut session = SessionController::new();
        session.set_formula(user("z^3+c", "0"));
        // The default state has a built-in formula.
        session.apply_scene("Open", SessionState::default());
        assert!(session.state().formula.as_user().is_none());
        assert_eq!(session.user_formula(), user("z^3+c", "0"));
    }

    #[test]
    fn the_default_user_formula_is_compiled_once() {
        let a = SessionController::new().user_formula();
        let b = SessionController::new().user_formula();
        let (Formula::User(a), Formula::User(b)) = (a, b) else {
            panic!("the default is a user formula");
        };
        assert!(Arc::ptr_eq(&a, &b));
    }

    #[test]
    fn recordings_contain_the_text_of_a_user_formula() {
        let mut state = SessionState {
            formula: user("z^2+c", "0"),
            ..SessionState::default()
        };
        let mut recorder = SessionRecorder::new();
        recorder.start(&state);
        state.formula = user("exp(z)\n+c", "");
        recorder.record_snapshot(0.1, &state, false);
        let script = recorder.stop();
        let (start, change) = script.split_once("});").unwrap();
        assert!(start.contains(r#""expression": "z^2+c""#), "{script}");
        assert!(change.contains(r#""exp(z)\n+c""#), "{script}");
        assert!(change.contains(r#"initial: """#), "{script}");

        // A change of one part still records both, because the formula is replaced as a whole.
        let mut recorder = SessionRecorder::new();
        recorder.start(&state);
        state.formula = user("exp(z)\n+c", "1");
        recorder.record_snapshot(0.1, &state, false);
        let script = recorder.stop();
        assert_eq!(script.matches("exp(z)").count(), 2, "{script}");
    }

    #[test]
    fn orbit_traces_agree_with_escape_times() {
        for (formula, initial) in FORMULAS {
            let spec = spec(user(formula, initial), FractalMode::Parameter);
            let evaluator = FormulaEvaluator::from_spec(&spec, 0.0);
            for (x, y) in points() {
                let sample = evaluator.evaluate_sample(x[0], y[0], false);
                let trace = trace_orbit(&spec, x[0], y[0], 200);
                if sample.is_interior() {
                    continue; // Escaping in the last step also counts as inside.
                }
                assert!(trace.escaped);
                let finite = trace.points.len() as u32;
                assert!(
                    finite == sample.iter + 1 || finite == sample.iter,
                    "{formula}"
                );
            }
        }
        let spec = FractalSpec {
            bailout_sq: 4.0,
            ..FractalSpec::for_formula(user("z^2+c", "0"))
        };
        assert_eq!(
            trace_orbit(&spec, 1.0, 0.0, 10).points,
            [(0.0, 0.0), (1.0, 0.0), (2.0, 0.0)]
        );
    }
}
