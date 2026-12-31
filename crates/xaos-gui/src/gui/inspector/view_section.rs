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

//! `View` inspector section: exact `BigFixed` center/span entry, 1-click clipboard
//! copy/paste, jump/auto-zoom actions, zoom speed, and rotation angle.

use egui::{Color32, RichText, Slider, TextEdit};
use xaos_core::bigfixed::BigFixed;
use xaos_core::nav::{AutopilotPhase, SessionController};
#[cfg(not(target_arch = "wasm32"))]
use xaos_core::nav::{decode_position_url, encode_position_url, looks_like_position_url};
use xaos_core::position_error::{parse_coordinates, parse_span, PositionError};
use xaos_core::viewport::{ZoomKinematics, ZoomTarget};
#[cfg(not(target_arch = "wasm32"))]
use xaos_core::viewport::parse_zoom_target;
use xaos_headless::i18n::Localizer;

use super::position_errors::position_error_text;
#[cfg(not(target_arch = "wasm32"))]
use super::position_errors::{coordinates_error, link_error};
use crate::gui::hud::format_magnification;
use crate::gui::icons::{self, IconButton};
#[cfg(not(target_arch = "wasm32"))]
use crate::gui::platform;
use crate::gui::theme::note;
use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// A translated text around the details of an error, which stay in English.
pub fn error_message(localizer: &Localizer, error: &dyn std::fmt::Display) -> String {
    localizer.text_args(
        "toast-error",
        "Error: { $error }",
        &[("error", &error.to_string())],
    )
}

/// What to say when the view goes to `target`.
pub fn target_message(target: &ZoomTarget, localizer: &Localizer) -> String {
    if target.jump {
        localizer.text_or("view-feedback-jumped", "Jumped to coordinates")
    } else {
        localizer.text_or(
            "toast-auto-zoom",
            "Auto-zooming to target... Space to cancel",
        )
    }
}

/// Parses decimal `Center X`, `Center Y`, and `Span` strings into exact `BigFixed`
/// coordinates and a clamped span.
pub fn parse_view_inputs(
    x_str: &str,
    y_str: &str,
    span_str: &str,
) -> Result<(BigFixed, BigFixed, f64), PositionError> {
    let span = parse_span("span", span_str.trim());
    // Name the first field that is wrong, from the top.
    let (x, y) = parse_coordinates(
        ("x", x_str.trim()),
        ("y", y_str.trim()),
        span.as_ref().ok().copied(),
    )?;
    Ok((x, y, span?))
}

/// Inspector section for exact `BigFixed` coordinates, clipboard actions, and view controls.
#[derive(Default)]
pub struct ViewInspectorSection {
    x_draft: String,
    y_draft: String,
    span_draft: String,
    last_synced: (String, String, f64),
    initialized: bool,
    feedback: Option<(String, bool)>,
    edit_focus_prev_frame: bool,
}

impl ViewInspectorSection {
    pub fn new() -> Self {
        Self::default()
    }

    fn sync_from_session(&mut self, cx: &str, cy: &str, span: f64) {
        self.x_draft.clear();
        self.x_draft.push_str(cx);
        self.y_draft.clear();
        self.y_draft.push_str(cy);
        self.span_draft = format!("{span:.6e}");
        self.last_synced = (cx.to_string(), cy.to_string(), span);
        self.initialized = true;
    }

    fn set_feedback(&mut self, msg: impl Into<String>, is_error: bool) {
        self.feedback = Some((msg.into(), is_error));
    }
}

impl InspectorSection for ViewInspectorSection {
    fn id(&self) -> &'static str {
        "view.coordinates"
    }

    fn tab(&self) -> InspectorTab {
        InspectorTab::Position
    }

    fn title_key(&self) -> &'static str {
        "inspector-section-position"
    }

    fn default_title(&self) -> &'static str {
        "Position & Coordinates"
    }

    fn order(&self) -> i32 {
        0
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, session: &mut SessionController) {
        let loc = ctx.localizer;
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };

        let (cx, cy) = session.viewport().format_center_coords();
        let span = session.viewport().span_x.min(session.viewport().span_y);
        let external_changed = !self.initialized
            || self.last_synced.0 != cx
            || self.last_synced.1 != cy
            || (self.last_synced.2 - span).abs() > span * 1e-12;
        if external_changed && !self.edit_focus_prev_frame {
            self.sync_from_session(&cx, &cy, span);
        }

        ui.horizontal(|ui| {
            let zoom_s = format_magnification(session.viewport().zoom_factor());
            ui.label(
                RichText::new(loc.text_args(
                    "view-zoom-label",
                    "Zoom: { $zoom }",
                    &[("zoom", &zoom_s)],
                ))
                .monospace()
                .strong(),
            );
            ui.separator();
            let limbs_s = session.viewport().center_x.frac_limbs().to_string();
            note(
                ui,
                loc.text_args("view-limbs", "{ $count } limbs", &[("count", &limbs_s)]),
            );
        });

        ui.add_space(6.0);
        let mut commit_enter = false;
        let mut any_focused = false;

        ui.label(loc.text_or("view-center-x", "Center X"));
        let rx = ui.add(
            TextEdit::singleline(&mut self.x_draft)
                .font(egui::TextStyle::Monospace)
                .desired_width(f32::INFINITY),
        );
        any_focused |= rx.has_focus();
        if rx.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter)) {
            commit_enter = true;
        }

        ui.add_space(3.0);
        ui.label(loc.text_or("view-center-y", "Center Y"));
        let ry = ui.add(
            TextEdit::singleline(&mut self.y_draft)
                .font(egui::TextStyle::Monospace)
                .desired_width(f32::INFINITY),
        );
        any_focused |= ry.has_focus();
        if ry.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter)) {
            commit_enter = true;
        }

        ui.add_space(3.0);
        ui.label(loc.text_or("view-span", "Span"));
        let rs = ui.add(
            TextEdit::singleline(&mut self.span_draft)
                .font(egui::TextStyle::Monospace)
                .desired_width(f32::INFINITY),
        );
        any_focused |= rs.has_focus();
        if rs.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter)) {
            commit_enter = true;
        }

        self.edit_focus_prev_frame = any_focused;

        ui.add_space(6.0);
        ui.horizontal_wrapped(|ui| {
            let button = IconButton::new(icons::GO, loc.text_or("view-jump", "Jump"));
            if ui.add(button).clicked() || commit_enter {
                match parse_view_inputs(&self.x_draft, &self.y_draft, &self.span_draft) {
                    Ok((x, y, sp)) => {
                        session.set_view(x, y, sp, sp);
                        let (ncx, ncy) = session.viewport().format_center_coords();
                        self.sync_from_session(&ncx, &ncy, sp);
                        self.set_feedback(
                            loc.text_or("view-feedback-jumped", "Jumped to coordinates"),
                            false,
                        );
                    }
                    Err(e) => self.set_feedback(position_error_text(loc, &e), true),
                }
            }
            if ui
                .button(loc.text_or("view-auto-zoom", "Auto-Zoom"))
                .clicked()
            {
                match parse_view_inputs(&self.x_draft, &self.y_draft, &self.span_draft) {
                    Ok((x, y, sp)) => {
                        let target = ZoomTarget {
                            x,
                            y,
                            target_span: Some(sp),
                            jump: false,
                        };
                        let msg = target_message(&target, loc);
                        session.apply_target(target);
                        self.set_feedback(msg, false);
                    }
                    Err(e) => self.set_feedback(position_error_text(loc, &e), true),
                }
            }
            if ui.add(IconButton::new(icons::RESTART, loc.text_or("ui-reset", "Reset"))).clicked() {
                session.reset_view();
                let (ncx, ncy) = session.viewport().format_center_coords();
                let nsp = session.viewport().span_x.min(session.viewport().span_y);
                self.sync_from_session(&ncx, &ncy, nsp);
                self.set_feedback(
                    loc.text_or("view-feedback-reset", "Reset to default view"),
                    false,
                );
            }
        });

        #[cfg(not(target_arch = "wasm32"))]
        {
            ui.add_space(4.0);
            ui.horizontal_wrapped(|ui| {
                if ui
                    .add(IconButton::new(
                        icons::COPY,
                        loc.text_or("view-copy-coords", "Copy Coords"),
                    ))
                    .clicked()
                {
                    let compact = session.format_coordinates_compact();
                    match platform::copy_to_clipboard(&compact) {
                        Ok(()) => self.set_feedback(
                            loc.text_or("view-feedback-copied", "Copied to clipboard"),
                            false,
                        ),
                        Err(e) => self.set_feedback(e, true),
                    }
                }
                if ui
                    .add(IconButton::new(icons::COPY, loc.text_or("view-copy-url", "Copy URL")))
                    .clicked()
                {
                    let url = encode_position_url(session.state());
                    match platform::copy_to_clipboard(&url) {
                        Ok(()) => self.set_feedback(
                            loc.text_or("view-feedback-url-copied", "Position URL copied"),
                            false,
                        ),
                        Err(e) => self.set_feedback(e, true),
                    }
                }
                if ui
                    .add(IconButton::new(
                        icons::PASTE,
                        loc.text_or("view-paste-coords", "Paste Coords"),
                    ))
                    .clicked()
                {
                    match platform::paste_from_clipboard() {
                        Ok(text) => {
                            let trimmed = text.trim();
                            if looks_like_position_url(trimmed) {
                                match decode_position_url(trimmed) {
                                    Ok(state) => {
                                        session.restore_state_with_history("Paste Position URL", state);
                                        let (ncx, ncy) = session.viewport().format_center_coords();
                                        let nsp = session.viewport().span_x.min(session.viewport().span_y);
                                        self.sync_from_session(&ncx, &ncy, nsp);
                                        self.set_feedback(
                                            loc.text_or(
                                                "view-feedback-url-loaded",
                                                "Loaded position URL",
                                            ),
                                            false,
                                        );
                                    }
                                    Err(e) => self.set_feedback(link_error(loc, &e), true),
                                }
                            } else {
                                match parse_zoom_target(trimmed) {
                                    Ok(target) => {
                                        let msg = target_message(&target, loc);
                                        session.apply_target(target);
                                        let (ncx, ncy) = session.viewport().format_center_coords();
                                        let nsp = session.viewport().span_x.min(session.viewport().span_y);
                                        self.sync_from_session(&ncx, &ncy, nsp);
                                        self.set_feedback(msg, false);
                                    }
                                    Err(e) => self.set_feedback(coordinates_error(loc, &e), true),
                                }
                            }
                        }
                        Err(e) => self.set_feedback(e, true),
                    }
                }
            });
        }

        if let Some((ref msg, is_err)) = self.feedback {
            ui.add_space(4.0);
            let color = if is_err {
                Color32::from_rgb(255, 130, 130)
            } else {
                Color32::from_rgb(150, 225, 170)
            };
            ui.colored_label(color, RichText::new(msg).small());
        }

        ui.add_space(8.0);
        ui.separator();
        ui.heading(loc.text_or("prefs-section-navigation", "Navigation"));
        ui.add_space(4.0);

        ui.horizontal_wrapped(|ui| {
            let ap_active = session.autopilot_enabled();
            let ap_icon = if ap_active { icons::STOP } else { icons::AUTOPILOT };
            let ap_btn_label = if ap_active {
                loc.text_or("view-autopilot-stop", "Stop Autopilot (a)")
            } else {
                loc.text_or("view-autopilot-start", "Autopilot (a)")
            };
            if ui.add(IconButton::new(ap_icon, ap_btn_label)).clicked() {
                session.toggle_autopilot();
            }
            let phase_str = match session.autopilot_phase() {
                AutopilotPhase::Idle => loc.text_or("view-autopilot-idle", "Idle"),
                AutopilotPhase::HuntingZoomIn => loc.text_or("view-autopilot-hunting", "Hunting"),
                AutopilotPhase::BackingOut => {
                    loc.text_or("view-autopilot-backing-out", "Backing Out")
                }
            };
            ui.colored_label(
                if ap_active {
                    Color32::from_rgb(130, 225, 175)
                } else {
                    ui.visuals().weak_text_color()
                },
                RichText::new(phase_str).monospace().small(),
            );
        });
        ui.add_space(4.0);

        let mut speed = session.kinematics().speed_multiplier();
        ui.horizontal(|ui| {
            ui.label(loc.text_or("view-zoom-speed", "Zoom Speed"));
            if ui.small_button("1×").clicked() {
                session.reset_zoom_speed();
                speed = session.kinematics().speed_multiplier();
            }
        });
        if ui
            .add(
                Slider::new(
                    &mut speed,
                    ZoomKinematics::MIN_SPEED_MULTIPLIER..=ZoomKinematics::MAX_SPEED_MULTIPLIER,
                )
                .logarithmic(true)
                .suffix("×"),
            )
            .changed()
        {
            session.set_zoom_speed(speed);
        }

        ui.add_space(6.0);
        let mut angle_deg = session.state().angle_rad.to_degrees();
        ui.horizontal(|ui| {
            ui.label(loc.text_or("view-rotation", "Rotation"));
            if ui.small_button("0°").clicked() {
                session.set_angle_rad(0.0);
                angle_deg = 0.0;
            }
        });
        if ui
            .add(Slider::new(&mut angle_deg, -180.0..=180.0).suffix("°"))
            .changed()
        {
            session.set_angle_rad(angle_deg.to_radians());
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_view_inputs_handles_deep_bigfixed_and_rejects_invalid() {
        let (x, y, span) = parse_view_inputs(
            " -0.74364388703715870475219150611477 ",
            " 0.13182590420531197493124567890123 ",
            "1e-40",
        )
        .expect("deep coords should parse");
        assert!((span - 1e-40).abs() < 1e-52);
        assert!(x.frac_limbs() >= 4);
        assert!(y.frac_limbs() >= 4);

        assert!(parse_view_inputs("", "0.0", "2.5").is_err());
        assert!(parse_view_inputs("-0.75", "0.0", "-1.0").is_err());
        assert!(parse_view_inputs("-0.75", "0.0", "nan").is_err());
        assert!(parse_view_inputs("not-a-number", "0.0", "2.5").is_err());
    }
}
