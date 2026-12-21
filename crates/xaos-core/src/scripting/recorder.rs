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
use crate::filters::FilterId;
use crate::fractal::FractalMode;
use crate::nav::SessionState;

/// Records live [`SessionState`] deltas into a deterministic `.js` script.
#[derive(Clone, Debug, Default)]
pub struct SessionRecorder {
    recording: bool,
    script: String,
    last_state: Option<SessionState>,
    pending_dt: f64,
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
        self.pending_dt = 0.0;
        self.event_count = 0;
        self.script.clear();
        self.script.push_str("// Recorded by xaos-rs SessionRecorder\n");
        self.emit_full_setup(initial);
        self.last_state = Some(initial.clone());
    }

    /// Appends a snapshot delta after `dt_secs` seconds have elapsed.
    pub fn record_snapshot(&mut self, dt_secs: f64, current: &SessionState) {
        if !self.recording {
            return;
        }
        if dt_secs.is_finite() && dt_secs > 0.0 {
            self.pending_dt += dt_secs;
        }
        let Some(prev) = self.last_state.clone() else {
            self.emit_full_setup(current);
            self.last_state = Some(current.clone());
            return;
        };

        let formula_changed = prev.formula != current.formula;
        let plane_changed = prev.plane != current.plane;
        let mode_changed = !prev.mode.same_as(&current.mode);
        let view_changed = !prev.viewport.center_x.exact_eq(&current.viewport.center_x)
            || !prev.viewport.center_y.exact_eq(&current.viewport.center_y)
            || (prev.viewport.span_x - current.viewport.span_x).abs()
                > prev.viewport.span_x * 1e-12
            || (prev.viewport.span_y - current.viewport.span_y).abs()
                > prev.viewport.span_y * 1e-12;
        let angle_changed = (prev.angle_rad - current.angle_rad).abs() > 1e-6;
        let coloring_changed = prev.palette.coloring != current.palette.coloring;
        let palette_changed = prev.palette.preset_index != current.palette.preset_index
            || (prev.palette.phase - current.palette.phase).abs() > 1e-4;
        let filters_changed = prev.filters != current.filters;

        if !(formula_changed
            || plane_changed
            || mode_changed
            || view_changed
            || angle_changed
            || coloring_changed
            || palette_changed
            || filters_changed)
        {
            return;
        }

        let dt = self.pending_dt;
        self.pending_dt = 0.0;
        let entering_julia = mode_changed && !prev.mode.is_julia() && current.mode.is_julia();
        let leaving_julia = mode_changed && prev.mode.is_julia() && !current.mode.is_julia();
        let mut morph_cmds: Vec<String> = Vec::new();
        let used_dt_for_morph =
            (view_changed || angle_changed || (mode_changed && !entering_julia && !leaving_julia))
                && dt >= 0.05;
        if !used_dt_for_morph && dt >= 0.05 {
            let _ = writeln!(self.script, "await sleep({dt:.3});");
            self.event_count += 1;
        }

        if formula_changed {
            let _ = writeln!(
                self.script,
                "await xaos.setFormula(\"{}\");",
                current.formula.meta().shortname
            );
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
        if mode_changed {
            match &current.mode {
                FractalMode::Parameter => {
                    self.script.push_str("await xaos.setParameterMode();\n");
                }
                FractalMode::Julia { seed_re, seed_im } => {
                    let re_s = seed_re.to_decimal_string(24.max(seed_re.frac_limbs() * 19));
                    let im_s = seed_im.to_decimal_string(24.max(seed_im.frac_limbs() * 19));
                    if dt >= 0.05 && !entering_julia {
                        morph_cmds.push(format!(
                            "xaos.morphJulia({{ re: \"{re_s}\", im: \"{im_s}\" }}, {{ duration: {dt:.3} }})"
                        ));
                    } else {
                        let _ = writeln!(
                            self.script,
                            "await xaos.setJuliaSeed({{ re: \"{re_s}\", im: \"{im_s}\" }});"
                        );
                    }
                }
            }
            self.event_count += 1;
        }
        if view_changed {
            let min_span = current.viewport.span_x.min(current.viewport.span_y);
            let digits = BigFixed::decimal_digits_for_span(min_span);
            let x_s = current.viewport.center_x.to_decimal_string(digits);
            let y_s = current.viewport.center_y.to_decimal_string(digits);
            if dt >= 0.05 && current.viewport.span_x.is_finite() {
                morph_cmds.push(format!(
                    "xaos.morphView({{ x: \"{x_s}\", y: \"{y_s}\", span: {:.12e} }}, {{ duration: {dt:.3}, easing: ease.smoothInOut }})",
                    current.viewport.span_x
                ));
            } else if current.viewport.span_x.is_finite() {
                let _ = writeln!(
                    self.script,
                    "await xaos.setView({{ x: \"{x_s}\", y: \"{y_s}\", span: {:.12e} }});",
                    current.viewport.span_x
                );
            }
            self.event_count += 1;
        }
        if angle_changed && current.angle_rad.is_finite() {
            let deg = current.angle_rad.to_degrees();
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
        if coloring_changed {
            let _ = writeln!(
                self.script,
                "await xaos.setColoring({{ out: \"{}\", in: \"{}\" }});",
                current.palette.coloring.out_mode.shortname(),
                current.palette.coloring.in_mode.shortname()
            );
            self.event_count += 1;
        }
        if palette_changed {
            let _ = writeln!(
                self.script,
                "await xaos.setPalette({{ preset: {}, phase: {:.3} }});",
                current.palette.preset_index, current.palette.phase
            );
            self.event_count += 1;
        }
        if filters_changed {
            for id in FilterId::ALL {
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

        self.last_state = Some(current.clone());
    }

    /// Stops recording and returns the completed `.js` script.
    pub fn stop(&mut self) -> String {
        self.recording = false;
        if self.pending_dt >= 0.05 {
            let _ = writeln!(self.script, "await sleep({:.3});", self.pending_dt);
            self.pending_dt = 0.0;
        }
        self.script.clone()
    }

    fn emit_full_setup(&mut self, s: &SessionState) {
        let min_span = s.viewport.span_x.min(s.viewport.span_y);
        let digits = BigFixed::decimal_digits_for_span(min_span);
        let x_s = s.viewport.center_x.to_decimal_string(digits);
        let y_s = s.viewport.center_y.to_decimal_string(digits);

        let _ = writeln!(
            self.script,
            "await xaos.setFormula(\"{}\");",
            s.formula.meta().shortname
        );
        let _ = writeln!(
            self.script,
            "await xaos.setPlane(\"{}\");",
            s.plane.id()
        );
        let _ = writeln!(
            self.script,
            "await xaos.setView({{ x: \"{x_s}\", y: \"{y_s}\", span: {:.12e} }});",
            s.viewport.span_x
        );
        let _ = writeln!(
            self.script,
            "await xaos.setColoring({{ out: \"{}\", in: \"{}\" }});",
            s.palette.coloring.out_mode.shortname(),
            s.palette.coloring.in_mode.shortname()
        );
        let _ = writeln!(
            self.script,
            "await xaos.setPalette({{ preset: {}, phase: {:.3} }});",
            s.palette.preset_index, s.palette.phase
        );
    }
}
