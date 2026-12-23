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

//! Session recorder diffing [`SessionState`] snapshots into clean, readable
//! `.js` animation scripts preserving full [`BigFixed`] decimal precision.

use core::fmt::Write as _;

use crate::bigfixed::BigFixed;
use crate::filters::{EdgeMode, FilterId};
use crate::fractal::{Formula, FractalMode};
use crate::nav::SessionState;
use crate::scene::JsonValue;

/// Records live [`SessionState`] deltas into a deterministic `.js` script,
/// coalescing 60/120 Hz continuous motion frames into smooth morph commands.
#[derive(Clone, Debug, Default)]
pub struct SessionRecorder {
    recording: bool,
    script: String,
    last_state: Option<SessionState>,
    idle_dt: f64,
    morph_dt: f64,
    morph_view: bool,
    morph_angle: bool,
    morph_julia: bool,
    morph_target: Option<SessionState>,
    event_count: usize,
}

impl SessionRecorder {
    pub fn new() -> Self {
        Self::default()
    }

    #[inline]
    pub fn is_recording(&self) -> bool {
        self.recording
    }

    #[inline]
    pub fn event_count(&self) -> usize {
        self.event_count
    }

    pub fn current_script(&self) -> String {
        self.script.clone()
    }

    /// Starts recording from `initial`, emitting the initial setup commands.
    pub fn start(&mut self, initial: &SessionState) {
        self.recording = true;
        self.idle_dt = 0.0;
        self.clear_morph();
        self.event_count = 0;
        self.script.clear();
        self.script.push_str("// Recorded by xaos-rs SessionRecorder\n");
        self.emit_full_setup(initial);
        self.last_state = Some(initial.clone());
    }

    fn clear_morph(&mut self) {
        self.morph_dt = 0.0;
        self.morph_view = false;
        self.morph_angle = false;
        self.morph_julia = false;
        self.morph_target = None;
    }

    fn flush_morph(&mut self) {
        let Some(target) = self.morph_target.take() else {
            self.clear_morph();
            return;
        };
        let dt = self.morph_dt;
        let do_view = self.morph_view;
        let do_angle = self.morph_angle;
        let do_julia = self.morph_julia;
        self.clear_morph();

        let mut morph_cmds: Vec<String> = Vec::new();
        if do_julia {
            if let FractalMode::Julia { seed_re, seed_im } = &target.mode {
                let re_s = seed_re.to_decimal_string(24.max(seed_re.frac_limbs() * 19));
                let im_s = seed_im.to_decimal_string(24.max(seed_im.frac_limbs() * 19));
                if dt >= 0.05 {
                    morph_cmds.push(format!(
                        "xaos.morphJulia({{ re: \"{re_s}\", im: \"{im_s}\" }}, {{ duration: {dt:.3} }})"
                    ));
                } else {
                    let _ = writeln!(
                        self.script,
                        "await xaos.setJuliaSeed({{ re: \"{re_s}\", im: \"{im_s}\" }});"
                    );
                }
                self.event_count += 1;
            }
        }
        if do_view && target.viewport.span_x.is_finite() {
            let min_span = target.viewport.span_x.min(target.viewport.span_y);
            let digits = BigFixed::decimal_digits_for_span(min_span);
            let x_s = target.viewport.center_x.to_decimal_string(digits);
            let y_s = target.viewport.center_y.to_decimal_string(digits);
            let spany_part =
                if (target.viewport.span_y - target.viewport.span_x).abs()
                    > target.viewport.span_x * 1e-12
                {
                    format!(", spanY: {:.12e}", target.viewport.span_y)
                } else {
                    String::new()
                };
            if dt >= 0.05 {
                morph_cmds.push(format!(
                    "xaos.morphView({{ x: \"{x_s}\", y: \"{y_s}\", span: {:.12e}{spany_part} }}, {{ duration: {dt:.3}, easing: ease.smoothInOut }})",
                    target.viewport.span_x
                ));
            } else {
                let _ = writeln!(
                    self.script,
                    "await xaos.setView({{ x: \"{x_s}\", y: \"{y_s}\", span: {:.12e}{spany_part} }});",
                    target.viewport.span_x
                );
            }
            self.event_count += 1;
        }
        if do_angle && target.angle_rad.is_finite() {
            let deg = target.angle_rad.to_degrees();
            if dt >= 0.05 {
                morph_cmds.push(format!("xaos.morphAngle({deg:.4}, {{ duration: {dt:.3} }})"));
            } else {
                let _ = writeln!(self.script, "await xaos.setAngle({deg:.4});");
            }
            self.event_count += 1;
        }

        if morph_cmds.len() == 1 {
            let _ = writeln!(self.script, "await {};", morph_cmds[0]);
        } else if morph_cmds.len() > 1 {
            let _ = writeln!(self.script, "await Promise.all([{}]);", morph_cmds.join(", "));
        }
    }

    fn flush_idle(&mut self) {
        if self.idle_dt >= 0.05 {
            let _ = writeln!(self.script, "await sleep({:.3});", self.idle_dt);
            self.event_count += 1;
            self.idle_dt = 0.0;
        }
    }

    fn emit_view_cmd(&mut self, s: &SessionState) {
        let min_span = s.viewport.span_x.min(s.viewport.span_y);
        let digits = BigFixed::decimal_digits_for_span(min_span);
        let x_s = s.viewport.center_x.to_decimal_string(digits);
        let y_s = s.viewport.center_y.to_decimal_string(digits);
        let spany_part = if (s.viewport.span_y - s.viewport.span_x).abs() > s.viewport.span_x * 1e-12
        {
            format!(", spanY: {:.12e}", s.viewport.span_y)
        } else {
            String::new()
        };
        let _ = writeln!(
            self.script,
            "await xaos.setView({{ x: \"{x_s}\", y: \"{y_s}\", span: {:.12e}{spany_part} }});",
            s.viewport.span_x
        );
    }

    fn emit_palette_cmd(&mut self, s: &SessionState) {
        if let Some((seed, algo)) = s.palette.procedural_seed {
            let _ = writeln!(
                self.script,
                "await xaos.setPalette({{ seed: {seed}, algo: \"{}\", phase: {:.3}, cycleEnabled: {}, cycleSpeed: {:.3} }});",
                algo.id(),
                s.palette.phase,
                s.palette.cycle_enabled,
                s.palette.cycle_speed
            );
        } else {
            let _ = writeln!(
                self.script,
                "await xaos.setPalette({{ preset: {}, phase: {:.3}, cycleEnabled: {}, cycleSpeed: {:.3} }});",
                s.palette.preset_index,
                s.palette.phase,
                s.palette.cycle_enabled,
                s.palette.cycle_speed
            );
        }
    }

    fn emit_coloring_cmd(&mut self, s: &SessionState) {
        let c = &s.palette.coloring;
        let _ = writeln!(
            self.script,
            "await xaos.setColoring({{ out: \"{}\", in: \"{}\", outTruecolor: {}, inTruecolor: {}, deShading: {} }});",
            c.out_mode.shortname(),
            c.in_mode.shortname(),
            c.out_tcolor.index(),
            c.in_tcolor.index(),
            c.de_shading
        );
    }

    /// Appends a snapshot delta after `dt_secs` seconds have elapsed.
    pub fn record_snapshot(&mut self, dt_secs: f64, current: &SessionState) {
        if !self.recording {
            return;
        }
        let dt = if dt_secs.is_finite() && dt_secs > 0.0 {
            dt_secs
        } else {
            0.0
        };
        let Some(prev) = self.last_state.clone() else {
            self.emit_full_setup(current);
            self.last_state = Some(current.clone());
            return;
        };

        let formula_changed = prev.formula != current.formula;
        let plane_changed = prev.plane != current.plane;
        let mode_changed = !prev.mode.same_as(&current.mode);
        let entering_julia = mode_changed && !prev.mode.is_julia() && current.mode.is_julia();
        let leaving_julia = mode_changed && prev.mode.is_julia() && !current.mode.is_julia();
        let julia_seed_changed = mode_changed && !entering_julia && !leaving_julia;
        let z0_changed = prev.z0_offset != current.z0_offset;
        let view_changed = !prev.viewport.center_x.exact_eq(&current.viewport.center_x)
            || !prev.viewport.center_y.exact_eq(&current.viewport.center_y)
            || (prev.viewport.span_x - current.viewport.span_x).abs()
                > prev.viewport.span_x * 1e-12
            || (prev.viewport.span_y - current.viewport.span_y).abs()
                > prev.viewport.span_y * 1e-12;
        let angle_changed = (prev.angle_rad - current.angle_rad).abs() > 1e-6;
        let auto_rot_changed = (prev.filters.rotate.continuous_speed_rad
            - current.filters.rotate.continuous_speed_rad)
            .abs()
            > 1e-6
            || (prev.filters.rotate.enabled != current.filters.rotate.enabled
                && current.filters.rotate.continuous_speed_rad.abs() > 1e-6);
        let calc_changed = prev.calculation != current.calculation;
        let coloring_changed = prev.palette.coloring != current.palette.coloring;
        let palette_changed = prev.palette.preset_index != current.palette.preset_index
            || prev.palette.procedural_seed != current.palette.procedural_seed
            || prev.palette.cycle_enabled != current.palette.cycle_enabled
            || (prev.palette.cycle_speed - current.palette.cycle_speed).abs() > 1e-4
            || (prev.palette.phase - current.palette.phase).abs() > 1e-4;
        let c256_changed = prev.palette.xaos_c256 != current.palette.xaos_c256;
        let filters_changed = prev.filters != current.filters;

        let any_discrete = formula_changed
            || plane_changed
            || entering_julia
            || leaving_julia
            || z0_changed
            || auto_rot_changed
            || calc_changed
            || coloring_changed
            || palette_changed
            || c256_changed
            || filters_changed;
        let any_continuous = view_changed || angle_changed || julia_seed_changed;

        if !any_discrete && !any_continuous {
            if self.morph_target.is_some() {
                self.flush_morph();
            }
            self.idle_dt += dt;
            return;
        }

        if !any_discrete && any_continuous {
            self.flush_idle();
            self.morph_dt += dt;
            self.morph_view |= view_changed;
            self.morph_angle |= angle_changed;
            self.morph_julia |= julia_seed_changed;
            self.morph_target = Some(current.clone());
            self.last_state = Some(current.clone());
            return;
        }

        // Discrete change occurred: flush any open continuous morph first.
        if self.morph_target.is_some() {
            self.flush_morph();
        }
        let had_prior_idle = self.idle_dt > 0.0;
        if had_prior_idle {
            self.flush_idle();
        }
        let single_shot_morph = !had_prior_idle && any_continuous && dt >= 0.05;
        if !single_shot_morph && !had_prior_idle && dt >= 0.05 {
            let _ = writeln!(self.script, "await sleep({dt:.3});");
            self.event_count += 1;
        } else if !had_prior_idle && !any_continuous {
            self.idle_dt += dt;
            self.flush_idle();
        }

        if formula_changed {
            self.emit_formula(&current.formula);
            self.event_count += 1;
        }
        if plane_changed {
            let _ = writeln!(
                self.script,
                "await xaos.setPlane(\"{}\");",
                current.plane.id()
            );
            self.event_count += 1;
        }
        if z0_changed {
            let _ = writeln!(
                self.script,
                "await xaos.setZ0Offset({:.8}, {:.8});",
                current.z0_offset.0, current.z0_offset.1
            );
            self.event_count += 1;
        }
        if entering_julia {
            if let FractalMode::Julia { seed_re, seed_im } = &current.mode {
                let re_s = seed_re.to_decimal_string(24.max(seed_re.frac_limbs() * 19));
                let im_s = seed_im.to_decimal_string(24.max(seed_im.frac_limbs() * 19));
                let _ = writeln!(
                    self.script,
                    "await xaos.setJuliaSeed({{ re: \"{re_s}\", im: \"{im_s}\" }});"
                );
                self.event_count += 1;
            }
        } else if leaving_julia {
            self.script.push_str("await xaos.setParameterMode();\n");
            self.event_count += 1;
        }
        // `setUserFormula` changes the bailout when it replaces a built-in formula.
        let to_user_formula =
            prev.formula.as_user().is_none() && current.formula.as_user().is_some();
        if to_user_formula
            || (prev.calculation.bailout_radius_sq - current.calculation.bailout_radius_sq).abs()
                > 1e-12
        {
            let _ = writeln!(
                self.script,
                "await xaos.setBailout({:.8});",
                current.calculation.bailout_radius_sq
            );
            self.event_count += 1;
        }
        if calc_changed {
            if prev.calculation.manual_max_iterations != current.calculation.manual_max_iterations {
                match current.calculation.manual_max_iterations {
                    Some(m) => {
                        let _ = writeln!(self.script, "await xaos.setMaxIterations({m});");
                    }
                    None => {
                        let _ = writeln!(self.script, "await xaos.setMaxIterations(null);");
                    }
                }
                self.event_count += 1;
            }
            if prev.calculation.use_periodicity != current.calculation.use_periodicity {
                let _ = writeln!(
                    self.script,
                    "await xaos.setPeriodicity({});",
                    current.calculation.use_periodicity
                );
                self.event_count += 1;
            }
            if prev.calculation.solid_guess_range != current.calculation.solid_guess_range
                || prev.calculation.adaptive_solid_guess
                    != current.calculation.adaptive_solid_guess
            {
                let r = if current.calculation.adaptive_solid_guess {
                    9
                } else {
                    current.calculation.solid_guess_range
                };
                let _ = writeln!(self.script, "await xaos.setSolidGuessRange({r});");
                self.event_count += 1;
            }
        }
        if coloring_changed {
            self.emit_coloring_cmd(current);
            self.event_count += 1;
        }
        if palette_changed {
            self.emit_palette_cmd(current);
            self.event_count += 1;
        }
        if c256_changed {
            let _ = writeln!(
                self.script,
                "await xaos.setFilter(\"palette\", {});",
                current.palette.xaos_c256
            );
            self.event_count += 1;
        }
        if filters_changed {
            for id in FilterId::ALL {
                if id == FilterId::Edge {
                    let was_on = prev.filters.edge.enabled;
                    let now_on = current.filters.edge.enabled;
                    if was_on != now_on
                        || (now_on && prev.filters.edge.mode != current.filters.edge.mode)
                    {
                        let name = match current.filters.edge.mode {
                            EdgeMode::Xaos2 => "edge2",
                            _ => "edge",
                        };
                        let _ = writeln!(self.script, "await xaos.setFilter(\"{name}\", {now_on});");
                        self.event_count += 1;
                    }
                    continue;
                }
                let was = prev.filters.is_enabled(id);
                let now = current.filters.is_enabled(id);
                if was != now {
                    let _ = writeln!(
                        self.script,
                        "await xaos.setFilter(\"{}\", {});",
                        id.shortname(),
                        now
                    );
                    self.event_count += 1;
                }
            }
        }
        if auto_rot_changed {
            let spd_deg = current.filters.rotate.continuous_speed_rad.to_degrees();
            let _ = writeln!(
                self.script,
                "await xaos.setAutoRotate({}, {:.4});",
                current.filters.rotate.enabled && spd_deg.abs() > 1e-4,
                spd_deg
            );
            self.event_count += 1;
        }

        if any_continuous {
            if single_shot_morph {
                self.morph_dt = dt;
                self.morph_view = view_changed;
                self.morph_angle = angle_changed;
                self.morph_julia = julia_seed_changed;
                self.morph_target = Some(current.clone());
                self.flush_morph();
            } else {
                self.morph_dt = dt;
                self.morph_view = view_changed;
                self.morph_angle = angle_changed;
                self.morph_julia = julia_seed_changed;
                self.morph_target = Some(current.clone());
            }
        }

        self.last_state = Some(current.clone());
    }

    /// Stops recording and returns the completed `.js` script.
    pub fn stop(&mut self) -> String {
        self.recording = false;
        if self.morph_target.is_some() {
            self.flush_morph();
        }
        self.flush_idle();
        self.script.clone()
    }

    fn emit_formula(&mut self, formula: &Formula) {
        // A JSON string is also a valid JavaScript string.
        let quote = |text: &str| JsonValue::String(text.to_string()).to_pretty_string();
        let _ = match formula {
            Formula::BuiltIn(id) => writeln!(
                self.script,
                "await xaos.setFormula(\"{}\");",
                id.shortname()
            ),
            Formula::User(user) => writeln!(
                self.script,
                "await xaos.setUserFormula({}, {{ initial: {} }});",
                quote(user.formula()).trim(),
                quote(user.initial()).trim()
            ),
        };
    }

    fn emit_full_setup(&mut self, s: &SessionState) {
        self.emit_formula(&s.formula);
        if s.formula.as_user().is_some() {
            // `setUserFormula` keeps the view and mode if a user formula is active during
            // playback. Select it again to start from the defaults.
            let _ = writeln!(self.script, "await xaos.setFormula(\"user\");");
        }
        let _ = writeln!(
            self.script,
            "await xaos.setPlane(\"{}\");",
            s.plane.id()
        );
        if s.z0_offset != (0.0, 0.0) {
            let _ = writeln!(
                self.script,
                "await xaos.setZ0Offset({:.8}, {:.8});",
                s.z0_offset.0, s.z0_offset.1
            );
        }
        if let FractalMode::Julia { seed_re, seed_im } = &s.mode {
            let re_s = seed_re.to_decimal_string(24.max(seed_re.frac_limbs() * 19));
            let im_s = seed_im.to_decimal_string(24.max(seed_im.frac_limbs() * 19));
            let _ = writeln!(
                self.script,
                "await xaos.setJuliaSeed({{ re: \"{re_s}\", im: \"{im_s}\" }});"
            );
        }
        self.emit_view_cmd(s);
        if s.angle_rad.abs() > 1e-6 {
            let _ = writeln!(self.script, "await xaos.setAngle({:.4});", s.angle_rad.to_degrees());
        }
        if s.filters.rotate.enabled && s.filters.rotate.continuous_speed_rad.abs() > 1e-6 {
            let _ = writeln!(
                self.script,
                "await xaos.setAutoRotate(true, {:.4});",
                s.filters.rotate.continuous_speed_rad.to_degrees()
            );
        }
        if let Some(m) = s.calculation.manual_max_iterations {
            let _ = writeln!(self.script, "await xaos.setMaxIterations({m});");
        }
        // `setUserFormula` may change the bailout during playback, so always set it again.
        if s.formula.as_user().is_some()
            || (s.calculation.bailout_radius_sq - crate::nav::DEFAULT_BAILOUT_RADIUS_SQ).abs()
                > 1e-9
        {
            let _ = writeln!(
                self.script,
                "await xaos.setBailout({:.8});",
                s.calculation.bailout_radius_sq
            );
        }
        if !s.calculation.use_periodicity {
            let _ = writeln!(self.script, "await xaos.setPeriodicity(false);");
        }
        if !s.calculation.adaptive_solid_guess {
            let _ = writeln!(
                self.script,
                "await xaos.setSolidGuessRange({});",
                s.calculation.solid_guess_range
            );
        }
        self.emit_coloring_cmd(s);
        self.emit_palette_cmd(s);
        if s.palette.xaos_c256 {
            let _ = writeln!(self.script, "await xaos.setFilter(\"palette\", true);");
        }
        for id in FilterId::ALL {
            if s.filters.is_enabled(id) {
                let name = if id == FilterId::Edge && s.filters.edge.mode == EdgeMode::Xaos2 {
                    "edge2"
                } else {
                    id.shortname()
                };
                let _ = writeln!(self.script, "await xaos.setFilter(\"{name}\", true);");
            }
        }
    }
}
