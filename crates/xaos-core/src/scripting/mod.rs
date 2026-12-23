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
pub use host::{ScriptHost, SessionScriptHost, ViewSnapshot};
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
            // Shortest path from +170° to -170° should be +20° (passing 180°), not -340°.
            let ha = clock.schedule_angle_morph(
                170.0_f64.to_radians(),
                (-170.0_f64).to_radians(),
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
        // Midpoint angle should be ~180° (π radians, normalized to ±π).
        assert!((host.get_angle_rad().abs() - core::f64::consts::PI).abs() < 1e-6);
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

    #[test]
    fn session_recorder_emits_idiomatic_js_with_exact_bigfixed_coords() {
        let mut rec = SessionRecorder::new();
        let mut st = SessionState::default();
        rec.start(&st);
        assert!(rec.is_recording());

        st.formula = FormulaId::BurningShip.into();
        st.viewport = Viewport::at_high_precision(
            BigFixed::from_decimal_str("-1.74999841099374081749002483162428", 8).unwrap(),
            BigFixed::from_decimal_str("0.000000000123456789", 8).unwrap(),
            1e-25,
        );
        st.angle_rad = 30.0_f64.to_radians();
        st.palette.preset_index = 2;
        st.filters.set_enabled(FilterId::Edge, true);
        rec.record_snapshot(2.5, &st);

        let js = rec.stop();
        assert!(!rec.is_recording());
        assert!(js.contains("xaos.setFormula(\"burningship\")"));
        assert!(js.contains("xaos.morphView("));
        assert!(js.contains("-1.74999841099374081749002483162428"));
        assert!(js.contains("xaos.morphAngle(30.0000"));
        assert!(js.contains("xaos.setPalette({ preset: 2"));
        assert!(js.contains("xaos.setFilter(\"edge\", true)"));
    }

    #[test]
    fn script_host_set_formula_preserves_bailout_and_allows_sub_four() {
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let mut host = SessionScriptHost::new(&mut session, &mut overlay);

        host.reset_full_state();
        assert_eq!(host.session.state().calculation.bailout_radius_sq, 4.0);

        host.set_formula(FormulaId::Mandel.into());
        assert_eq!(
            host.session.state().calculation.bailout_radius_sq,
            4.0,
            "scripted setFormula must preserve reset bailout=4.0"
        );

        host.set_bailout_sq(0.4);
        assert!((host.session.state().calculation.bailout_radius_sq - 0.4).abs() < 1e-12);

        host.set_formula(FormulaId::Newton.into());
        assert!(
            (host.session.state().calculation.bailout_radius_sq - 0.4).abs() < 1e-12,
            "scripted setFormula must preserve explicit sub-4 bailout"
        );
    }

    #[test]
    fn script_host_set_user_formula_uses_its_bailout_only_when_switching() {
        let user = |text| crate::fractal::Formula::user(text, "").unwrap();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let mut host = SessionScriptHost::new(&mut session, &mut overlay);
        let bailout =
            |host: &SessionScriptHost<'_>| host.session.state().calculation.bailout_radius_sq;
        assert_eq!(bailout(&host), 256.0);
        host.set_user_formula(user("z^2+c"));
        assert_eq!(bailout(&host), 4.0);
        host.set_bailout_sq(100.0);
        host.set_user_formula(user("z^3+c"));
        assert_eq!(bailout(&host), 100.0);
    }

    #[test]
    fn recordings_set_the_bailout_of_user_formulas() {
        let mut state = SessionState::default();
        let mut switched = SessionRecorder::new();
        switched.start(&state);
        assert_eq!(state.calculation.bailout_radius_sq, 256.0);
        state.formula = crate::fractal::Formula::user("z^2+c", "").unwrap();
        switched.record_snapshot(1.0, &state);
        let mut started = SessionRecorder::new();
        started.start(&state);
        for script in [switched.stop(), started.stop()] {
            let formula = script.find("xaos.setUserFormula(").unwrap();
            let bailout = script.find("xaos.setBailout(256.0").expect(&script);
            assert!(formula < bailout, "{script}");
        }
    }

    #[test]
    fn phase4_recorder_emits_sleep_and_set_julia_seed_on_param_to_julia() {
        let mut s = SessionState::default();
        let mut rec = SessionRecorder::new();
        rec.start(&s);
        s.mode = crate::fractal::FractalMode::Julia {
            seed_re: BigFixed::from_f64(-0.75, 4),
            seed_im: BigFixed::from_f64(0.1, 4),
        };
        rec.record_snapshot(0.5, &s);
        let js = rec.stop();
        assert!(js.contains("await sleep(0.500);"), "js={js}");
        assert!(js.contains("await xaos.setJuliaSeed("), "js={js}");
    }

    #[test]
    fn pass2_phase4_recorder_coalesces_60hz_motion_and_emits_idle_before_switch() {
        let mut s = SessionState::default();
        let mut rec = SessionRecorder::new();
        rec.start(&s);
        for _ in 0..300 {
            s.viewport.zoom_toward_offset(0.0, 0.0, 0.99);
            rec.record_snapshot(1.0 / 60.0, &s);
        }
        // Idle 1.0s before switching formula.
        rec.record_snapshot(1.0, &s);
        s.formula = FormulaId::BurningShip.into();
        rec.record_snapshot(0.016, &s);
        let js = rec.stop();
        assert!(js.contains("xaos.morphView("), "expected coalesced morphView: {js}");
        assert!(js.contains("duration: 5.000"), "expected ~5.0s morph: {js}");
        assert!(js.contains("await sleep(1.000);"), "expected pre-switch sleep: {js}");
        let sleep_pos = js.find("await sleep(1.000);").unwrap();
        let switch_pos = js.find("await xaos.setFormula(\"burningship\");").unwrap();
        assert!(sleep_pos < switch_pos);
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
}
