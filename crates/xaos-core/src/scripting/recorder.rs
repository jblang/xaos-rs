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

//! Records a session as a script. Settings become [`JsonValue`] scene dictionaries passed to
//! `setScene`, and continuous motion becomes morphs.

use core::f64::consts::PI;
use core::fmt::Write as _;

use crate::nav::SessionState;
use crate::scene::{JsonValue, SceneFile, SceneMeta};

/// Shorter pauses and movements aren't worth a line of their own.
const SHORTEST_STEP: f64 = 0.05;

/// Writes the changes between [`SessionState`] snapshots as a script. Movement recorded over
/// many frames becomes a single morph.
#[derive(Clone, Debug, Default)]
pub struct SessionRecorder {
    recording: bool,
    script: String,
    last_state: Option<SessionState>,
    idle_dt: f64,
    motion_dt: f64,
    motion: Motion,
    /// Whole turns since the script last set the angle, because a playback counts them.
    turns: f64,
    event_count: usize,
}

/// What changed without a jump.
#[derive(Clone, Copy, Debug, Default)]
struct Motion {
    view: bool,
    angle: bool,
    julia: bool,
}

impl Motion {
    fn between(old: &SessionState, new: &SessionState) -> Self {
        let differs = |a: f64, b: f64| (a - b).abs() > a * 1e-12;
        let (from, to) = (&old.viewport, &new.viewport);
        Self {
            view: !from.center_x.exact_eq(&to.center_x)
                || !from.center_y.exact_eq(&to.center_y)
                || differs(from.span_x, to.span_x)
                || differs(from.span_y, to.span_y),
            angle: (old.angle_rad - new.angle_rad).abs() > 1e-6
                && !(turns_by_itself(old) && turns_by_itself(new)),
            julia: old.mode.is_julia() && new.mode.is_julia() && !old.mode.same_as(&new.mode),
        }
    }

    fn any(self) -> bool {
        self.view || self.angle || self.julia
    }
}

fn turns_by_itself(state: &SessionState) -> bool {
    state.filters.rotate.enabled && state.filters.rotate.continuous_speed_rad != 0.0
}

pub(crate) fn dictionary(state: &SessionState) -> JsonValue {
    SceneFile::from_session_state(state.clone(), SceneMeta::default()).to_value()
}

/// Everything in `new` that isn't in `old`, leaving out the settings listed in `skip`.
pub(crate) fn changed_settings(old: &JsonValue, new: &JsonValue, skip: &[(&str, &str)]) -> JsonValue {
    let mut changes = Vec::new();
    for (section, value) in new.as_object().unwrap_or_default() {
        let before = old.get(section);
        let skipped = |key: &str| skip.contains(&(section.as_str(), key));
        if before == Some(value) || skipped("") {
            continue;
        }
        // Sections merge when they are applied, except for these, which are always complete.
        let entries = value
            .as_object()
            .filter(|_| !matches!(section.as_str(), "formula" | "julia" | "z0Offset"));
        let value = match entries {
            Some(entries) => {
                let changed: Vec<_> = entries
                    .iter()
                    .filter(|(key, value)| {
                        !skipped(key) && before.and_then(|b| b.get(key)) != Some(value)
                    })
                    .cloned()
                    .collect();
                if changed.is_empty() {
                    continue;
                }
                JsonValue::Object(changed)
            }
            None => value.clone(),
        };
        changes.push((section.clone(), value));
    }
    JsonValue::Object(changes)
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

    /// Starts recording. The script begins with every setting of `initial`, so that it plays the
    /// same whatever was open before.
    pub fn start(&mut self, initial: &SessionState) {
        *self = Self {
            recording: true,
            last_state: Some(initial.clone()),
            ..Self::default()
        };
        let mut settings = dictionary(initial);
        if let JsonValue::Object(entries) = &mut settings {
            entries.retain(|(key, _)| key != "version");
        }
        let _ = writeln!(
            self.script,
            "// Recorded by xaos-rs\nxaos.setScene({});",
            settings.to_pretty_string().trim_end()
        );
    }

    /// Adds what changed during the last `dt_secs` seconds. `phase_set` tells whether something
    /// other than color cycling set the palette phase.
    pub fn record_snapshot(&mut self, dt_secs: f64, current: &SessionState, phase_set: bool) {
        if !self.recording {
            return;
        }
        let dt = if dt_secs.is_finite() {
            dt_secs.max(0.0)
        } else {
            0.0
        };
        let Some(old) = self.last_state.take() else {
            self.start(current);
            return;
        };
        let motion = Motion::between(&old, current);
        // A different fractal is a jump, even though its view changes too.
        let jump = old.formula != current.formula || old.mode.is_julia() != current.mode.is_julia();
        let changes = if jump || phase_set || Self::settings_differ(&old, current) {
            let mut skip = Vec::new();
            if !jump {
                skip.extend([("view", ""), ("rotation", "angle")]);
                if current.mode.is_julia() {
                    skip.push(("julia", ""));
                }
            }
            if turns_by_itself(&old) && turns_by_itself(current) {
                skip.push(("rotation", "angle"));
            }
            if old.palette.cycle_enabled && current.palette.cycle_enabled && !phase_set {
                skip.push(("palette", "phase"));
            }
            changed_settings(&dictionary(&old), &dictionary(current), &skip)
        } else {
            JsonValue::Object(Vec::new())
        };
        let any_change = changes.as_object().is_some_and(|c| !c.is_empty());

        if any_change || !motion.any() {
            self.flush_motion(&old);
        }
        let turned = current.angle_rad - old.angle_rad;
        if changes
            .get("rotation")
            .and_then(|r| r.get("angle"))
            .is_some()
        {
            self.turns = 0.0;
        } else if turned.abs() > PI {
            self.turns -= turned.signum();
        }
        if jump || !motion.any() {
            self.idle_dt += dt;
        }
        if any_change {
            self.flush_idle();
            self.command(format!("xaos.setScene({});", changes.to_script_string()));
        }
        if motion.any() && !jump {
            self.flush_idle();
            self.motion_dt += dt;
            self.motion.view |= motion.view;
            self.motion.angle |= motion.angle;
            self.motion.julia |= motion.julia;
        }
        self.last_state = Some(current.clone());
    }

    /// Stops recording and returns the script.
    pub fn stop(&mut self) -> String {
        self.recording = false;
        if let Some(state) = self.last_state.take() {
            self.flush_motion(&state);
        }
        self.flush_idle();
        self.script.clone()
    }

    /// A quick check that avoids building dictionaries in every frame. It may report settings
    /// that turn out to be the same.
    fn settings_differ(old: &SessionState, new: &SessionState) -> bool {
        let palette = |state: &SessionState| {
            let mut palette = state.palette.clone();
            if palette.cycle_enabled {
                palette.phase = 0.0;
            }
            palette
        };
        let filters = |state: &SessionState| {
            let mut filters = state.filters;
            filters.rotate.angle_rad = 0.0;
            filters
        };
        old.plane != new.plane
            || old.z0_offset != new.z0_offset
            || old.calculation != new.calculation
            || filters(old) != filters(new)
            || palette(old) != palette(new)
    }

    fn command(&mut self, line: String) {
        self.script.push_str(&line);
        self.script.push('\n');
        self.event_count += 1;
    }

    fn flush_idle(&mut self) {
        if self.idle_dt >= SHORTEST_STEP {
            let time = seconds(self.idle_dt);
            self.idle_dt = 0.0;
            self.command(format!("await sleep({time});"));
        }
    }

    /// Writes the movement that ended in `target`.
    fn flush_motion(&mut self, target: &SessionState) {
        let motion = std::mem::take(&mut self.motion);
        let time = std::mem::take(&mut self.motion_dt);
        if !motion.any() {
            return;
        }
        let scene = dictionary(target);
        let value = |section: &str| scene.get(section).map(JsonValue::to_script_string);
        let angle = scene.get("rotation").and_then(|r| r.get("angle"));
        let mut steps = Vec::new();
        if let Some(seed) = value("julia").filter(|_| motion.julia) {
            steps.push(("xaos.morphJulia", "xaos.setJulia", seed));
        }
        if let Some(view) = value("view").filter(|_| motion.view) {
            steps.push(("xaos.morphView", "xaos.setView", view));
        }
        if let Some(angle) = angle.and_then(JsonValue::as_f64).filter(|_| motion.angle) {
            let angle = JsonValue::Number(angle + 360.0 * self.turns);
            steps.push(("xaos.morphRotation", "", angle.to_script_string()));
        }
        if time < SHORTEST_STEP {
            for (_, setter, value) in steps {
                self.command(if setter.is_empty() {
                    format!("xaos.setRotation({{ angle: {value} }});")
                } else {
                    format!("{setter}({value});")
                });
            }
            return;
        }
        let time = seconds(time);
        let mut morphs: Vec<_> = steps
            .into_iter()
            .map(|(morph, _, value)| format!("{morph}({value}, {{ duration: {time} }})"))
            .collect();
        self.command(if morphs.len() == 1 {
            format!("await {};", morphs.remove(0))
        } else {
            format!("await Promise.all([\n  {},\n]);", morphs.join(",\n  "))
        });
    }
}

pub(crate) fn seconds(time: f64) -> f64 {
    (time * 1000.0).round() / 1000.0
}
