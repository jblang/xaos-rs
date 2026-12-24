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

//! Deterministic scripting host, virtual clock morph scheduler, and `.js`
//! session recorder shared between desktop runtimes and future browser WASM.

pub mod clock;
pub mod host;
pub mod recorder;

pub use clock::{EasingKind, MorphTrack, VirtualClock, WaitHandle};
pub use host::{ScriptHost, SessionScriptHost};
pub use recorder::SessionRecorder;

#[cfg(test)]
mod tests {
    use super::*;
    use crate::bigfixed::BigFixed;
    use crate::filters::FilterId;
    use crate::fractal::FormulaId;
    use crate::nav::{SessionController, SessionState};
    use crate::overlay::{LineItem, OverlayColor, OverlayPoint, OverlayScene};
    use crate::viewport::Viewport;

    #[test]
    fn virtual_clock_morph_view_logarithmic_pause_resume_and_speed() {
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let start_vp = session.viewport().clone();
        let end_x = BigFixed::from_decimal_str(
            "-0.74364388703715870475219150611477452410960123456789",
            8,
        )
        .unwrap();
        let end_y = BigFixed::from_decimal_str(
            "0.13182590420531197493124567890123456789012345678901",
            8,
        )
        .unwrap();
        let end_span = 1e-40;

        let mut clock = VirtualClock::new();
        let h = {
            let host = SessionScriptHost::new(&mut session, &mut overlay);
            let vp = host.get_viewport();
            clock.schedule_view_morph(
                &vp,
                end_x.clone(),
                end_y.clone(),
                end_span,
                end_span,
                4.0,
                EasingKind::Linear,
            )
        };

        // Advance to exact midpoint (t = 2.0 / 4.0 = 0.5) using 1/60s steps.
        {
            let mut host = SessionScriptHost::new(&mut session, &mut overlay);
            for _ in 0..120 {
                let done = clock.tick(1.0 / 60.0, &mut host, false);
                assert!(done.is_empty());
            }
        }
        let expected_mid_span = start_vp.span_x * (end_span / start_vp.span_x).sqrt();
        let rel_err = (session.viewport().span_x - expected_mid_span).abs() / expected_mid_span;
        assert!(rel_err < 1e-9, "mid span mismatch: rel_err={rel_err:e}");

        // Pause freezes virtual time and viewport.
        let frozen_span = session.viewport().span_x;
        clock.pause();
        {
            let mut host = SessionScriptHost::new(&mut session, &mut overlay);
            clock.tick(1.0, &mut host, false);
        }
        assert_eq!(session.viewport().span_x, frozen_span);
        assert!((clock.now() - 2.0).abs() < 1e-9);

        // Resume at 2x speed: 1.0s real dt finishes the remaining 2.0s track.
        clock.resume();
        clock.set_speed(2.0);
        let resolved = {
            let mut host = SessionScriptHost::new(&mut session, &mut overlay);
            clock.tick(1.0, &mut host, false)
        };
        assert_eq!(resolved, vec![h]);
        assert!((session.viewport().span_x - end_span).abs() <= end_span * 1e-12);
        assert!(session.viewport().center_x.sub_to_f64(&end_x).abs() <= end_span * 1e-9);
        assert!(session.viewport().center_y.sub_to_f64(&end_y).abs() <= end_span * 1e-9);

        // 0.5x speed scales sleep duration cleanly.
        clock.set_speed(0.5);
        let hs = clock.schedule_sleep(2.0);
        let mut host = SessionScriptHost::new(&mut session, &mut overlay);
        assert!(clock.tick(3.0, &mut host, false).is_empty());
        assert_eq!(clock.tick(1.0, &mut host, false), vec![hs]);
    }

    #[test]
    fn virtual_clock_julia_angle_line_and_wait_complete() {
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let mut clock = VirtualClock::new();

        let (line_id, h_wait, h_angle, h_line, h_julia) = {
            let mut host = SessionScriptHost::new(&mut session, &mut overlay);
            let id = host.add_line(LineItem {
                id: 0,
                start: OverlayPoint::Screen { x: 0.0, y: 0.0 },
                end: OverlayPoint::Screen { x: 0.2, y: 0.2 },
                color: OverlayColor::rgb(255, 255, 255),
                width_px: 2.0,
                alpha: 1.0,
            });
            let hw = clock.schedule_wait_complete();
            // Like XaoS, -170° to 170° turns 340° through 0, not 20° the short way.
            let ha = clock.schedule_angle_morph(
                (-170.0_f64).to_radians(),
                170.0_f64.to_radians(),
                1.0,
                EasingKind::Linear,
            );
            let hl = clock.schedule_line_morph(
                id,
                OverlayPoint::Screen { x: 0.0, y: 0.0 },
                OverlayPoint::Screen { x: 0.2, y: 0.2 },
                1.0,
                OverlayPoint::Screen { x: 0.5, y: 0.5 },
                OverlayPoint::Screen { x: 0.8, y: 0.8 },
                0.0,
                1.0,
                EasingKind::Linear,
            );
            let hj = clock.schedule_julia_morph(
                BigFixed::from_f64(-0.5, 2),
                BigFixed::from_f64(0.0, 2),
                BigFixed::from_f64(0.5, 2),
                BigFixed::from_f64(0.4, 2),
                1.0,
                EasingKind::SmoothInOut,
            );
            (id, hw, ha, hl, hj)
        };

        let mut host = SessionScriptHost::new(&mut session, &mut overlay);
        let done_mid = clock.tick(0.5, &mut host, false);
        assert!(done_mid.is_empty());
        assert!(host.get_angle_rad().abs() < 1e-6);
        let line_mid = host.get_line(line_id).unwrap();
        assert!((line_mid.alpha - 0.5).abs() < 1e-5);

        let done_end = clock.tick(0.5, &mut host, true);
        assert!(done_end.contains(&h_wait));
        assert!(done_end.contains(&h_angle));
        assert!(done_end.contains(&h_line));
        assert!(done_end.contains(&h_julia));
        let (jr, ji) = host.get_julia_seed().unwrap();
        assert!((jr.to_f64() - 0.5).abs() < 1e-9);
        assert!((ji.to_f64() - 0.4).abs() < 1e-9);
    }

    /// Seconds since the last frame, and what the user did in it.
    type Step<'a> = (f64, &'a dyn Fn(&mut SessionState));

    /// The lines that recording `steps` adds after the opening `setScene`.
    fn recorded(steps: &[Step]) -> String {
        let mut recorder = SessionRecorder::new();
        let mut state = SessionState::default();
        recorder.start(&state);
        let opening = recorder.current_script().len();
        for (dt, change) in steps {
            change(&mut state);
            recorder.record_snapshot(*dt, &state, false);
        }
        recorder.stop().split_off(opening)
    }

    #[test]
    fn recordings_open_with_every_setting() {
        let mut recorder = SessionRecorder::new();
        recorder.start(&SessionState::default());
        let script = recorder.stop();
        assert!(!crate::scene::is_position(&script));
        for section in ["formula", "julia", "calculation", "coloring", "palette", "filters"] {
            assert!(script.contains(&format!("\"{section}\"")), "{section}");
        }
    }

    #[test]
    fn recordings_write_only_what_changed() {
        let script = recorded(&[
            (1.0, &|_| {}),
            (0.016, &|s| {
                s.palette.preset_index = 2;
                s.filters.set_enabled(FilterId::Edge, true);
                s.calculation.iter_multiplier = 2.0;
            }),
            (0.5, &|s| s.filters.set_enabled(FilterId::Edge, false)),
        ]);
        assert_eq!(
            script,
            "await sleep(1.016);\n\
             xaos.setScene({ calculation: { iterationMultiplier: 2 }, \
             palette: { preset: \"electric-ice\" }, \
             filters: { edge: { mode: \"sobel\", strength: 1 } } });\n\
             await sleep(0.5);\n\
             xaos.setScene({ filters: { edge: false } });\n"
        );
    }

    #[test]
    fn recordings_turn_motion_into_one_morph() {
        let mut steps: Vec<Step> = Vec::new();
        for _ in 0..300 {
            steps.push((1.0 / 60.0, &|s| {
                s.viewport.zoom_toward_offset(0.0, 0.0, 0.99);
                s.angle_rad += 0.001;
            }));
        }
        steps.push((1.0, &|_| {}));
        steps.push((0.0, &|s| {
            s.formula = FormulaId::BurningShip.into();
            s.viewport = s.formula.default_viewport();
        }));
        let script = recorded(&steps);
        assert_eq!(script.matches("morphView").count(), 1, "{script}");
        assert_eq!(script.matches("morphRotation").count(), 1, "{script}");
        assert!(script.contains("{ duration: 5 }"), "{script}");
        let pause = script.find("await sleep(1);").unwrap();
        let switch = script
            .find("xaos.setScene({ formula: \"burningship\", view: {")
            .unwrap();
        assert!(pause < switch, "{script}");
    }

    #[test]
    fn recordings_leave_out_what_moves_by_itself() {
        let script = recorded(&[
            (0.0, &|s| {
                s.palette.cycle_enabled = true;
                s.filters.rotate.enabled = true;
                s.filters.rotate.continuous_speed_rad = 0.5;
            }),
            (1.0, &|s| {
                s.palette.phase = 30.0;
                s.angle_rad = 0.5;
                s.filters.rotate.angle_rad = 0.5;
            }),
            (1.0, &|s| {
                s.palette.phase = 60.0;
                s.palette.cycle_enabled = false;
            }),
        ]);
        let lines: Vec<_> = script.lines().collect();
        assert_eq!(lines.len(), 3, "{script}");
        assert!(lines[0].contains("cycleSpeed") && lines[0].contains("speed: 28.6"), "{script}");
        assert_eq!(lines[1], "await sleep(2);");
        assert_eq!(lines[2], "xaos.setScene({ palette: { phase: 60, cycleSpeed: 0 } });");
    }

    #[test]
    fn recordings_switch_to_a_julia_set_at_once() {
        let script = recorded(&[(0.5, &|s| {
            s.mode = crate::fractal::FractalMode::Julia {
                seed_re: BigFixed::from_f64(-0.75, 4),
                seed_im: BigFixed::from_f64(0.125, 4),
            }
        })]);
        assert!(script.starts_with("await sleep(0.5);\nxaos.setScene({ julia: { re: \"-0.75"), "{script}");
    }

    #[test]
    fn pass2_phase4_multi_turn_angle_morph_and_anisotropic_view_morph() {
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let mut clock = VirtualClock::new();

        // Multi-turn 0 -> 4*PI must move +4*PI (not 0).
        let h_ang = clock.schedule_angle_morph(0.0, 4.0 * core::f64::consts::PI, 1.0, EasingKind::Linear);
        {
            let mut host = SessionScriptHost::new(&mut session, &mut overlay);
            assert!(clock.tick(0.25, &mut host, false).is_empty());
            assert!(
                (host.get_angle_rad() - core::f64::consts::PI).abs() < 1e-6,
                "quarter turn of 4*PI should be PI, got {}",
                host.get_angle_rad()
            );
            assert_eq!(clock.tick(0.75, &mut host, false), vec![h_ang]);
        }

        // Anisotropic ViewMorph keeps (cx, cy) collinear on the same dominant-span blend weight.
        let start = Viewport {
            center_x: BigFixed::from_f64(0.0, 4),
            center_y: BigFixed::from_f64(0.0, 4),
            span_x: 10.0,
            span_y: 2.0,
        };
        clock.schedule_view_morph(
            &start,
            BigFixed::from_f64(2.0, 4),
            BigFixed::from_f64(2.0, 4),
            0.1,
            1.0,
            1.0,
            EasingKind::Linear,
        );
        let mut host = SessionScriptHost::new(&mut session, &mut overlay);
        let _ = clock.tick(0.5, &mut host, false);
        let vp = host.get_viewport();
        assert!(
            (vp.center_x.to_f64() - vp.center_y.to_f64()).abs() < 1e-9,
            "anisotropic ViewMorph drifted off diagonal: ({}, {})",
            vp.center_x.to_f64(),
            vp.center_y.to_f64()
        );
    }

    #[test]
    fn recordings_keep_a_phase_that_was_set_while_colors_cycle() {
        let mut recorder = SessionRecorder::new();
        let mut state = SessionState::default();
        state.palette.cycle_enabled = true;
        recorder.start(&state);
        let opening = recorder.current_script().len();
        state.palette.phase = 150.0;
        recorder.record_snapshot(5.0, &state, false);
        state.palette.procedural_seed = Some((5, crate::palette::PaletteAlgorithm::ALL[0]));
        state.palette.phase = 0.0;
        recorder.record_snapshot(0.0, &state, true);
        let script = recorder.stop().split_off(opening);
        assert!(
            script.starts_with("await sleep(5);\nxaos.setScene({ palette: {"),
            "{script}"
        );
        assert!(script.contains("phase: 0"), "{script}");
    }

    #[test]
    fn recorded_rotations_continue_past_half_a_turn() {
        let mut steps: Vec<Step> = Vec::new();
        for _ in 0..100 {
            steps.push((0.1, &|s| {
                let degrees = s.angle_rad.to_degrees() + 4.0;
                let wrapped = if degrees > 180.0 {
                    degrees - 360.0
                } else {
                    degrees
                };
                s.angle_rad = wrapped.to_radians();
                s.filters.rotate.angle_rad = s.angle_rad;
                s.filters.rotate.enabled = true;
            }));
        }
        let script = recorded(&steps);
        assert!(script.contains("xaos.morphRotation(400"), "{script}");
    }
}
