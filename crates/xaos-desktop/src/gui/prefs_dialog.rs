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

//! Studio Preferences dialog persisting navigation, overlay, theme, and locale
//! settings to `config.toml`.

use egui::{Align2, RichText, Slider, Vec2};
use xaos_core::nav::{default_config_path, SessionController, UserConfig};
use xaos_core::overlay::OverlayScene;

use crate::gui::theme::{apply_studio_theme, StudioTheme};
use crate::i18n::{Localizer, SUPPORTED_LOCALES};

/// Outcome flags emitted by [`show_preferences_dialog`].
#[derive(Clone, Debug, Default)]
pub struct PrefsDialogOutput {
    pub saved: bool,
    pub reset: bool,
    pub theme_changed: Option<StudioTheme>,
    pub locale_changed: Option<String>,
    pub toast: Option<String>,
}

/// Renders the modal Preferences dialog (`Cmd/Ctrl+,`).
#[allow(clippy::too_many_arguments)]
pub fn show_preferences_dialog(
    ctx: &egui::Context,
    open: &mut bool,
    config: &mut UserConfig,
    session: &mut SessionController,
    overlay_scene: &mut OverlayScene,
    hud_visible: &mut bool,
    theme: &mut StudioTheme,
    localizer: &mut Localizer,
) -> PrefsDialogOutput {
    let mut out = PrefsDialogOutput::default();
    if !*open {
        return out;
    }

    let title = localizer.text_or("ui-preferences-title", "Preferences");
    let mut win_open = *open;
    egui::Window::new(title)
        .open(&mut win_open)
        .collapsible(false)
        .resizable(false)
        .default_width(380.0)
        .anchor(Align2::CENTER_CENTER, Vec2::ZERO)
        .show(ctx, |ui| {
            ui.label(RichText::new("Navigation").strong());
            ui.add_space(2.0);
            let mut left_pan = session.state().navigation.left_drag_pan;
            if ui
                .checkbox(&mut left_pan, "Left-drag pans (trackpad mode)")
                .on_hover_text("When disabled, left-hold zooms in and middle-drag pans.")
                .changed()
            {
                session.set_left_drag_pan(left_pan);
                config.left_drag_pan = left_pan;
            }

            let mut fixed_zoom = session.state().navigation.fixed_step_zoom;
            if ui
                .checkbox(&mut fixed_zoom, "Fixed-step zoom per frame")
                .changed()
            {
                session.set_fixed_step_zoom(fixed_zoom);
                config.fixed_step_zoom = fixed_zoom;
            }

            if fixed_zoom {
                let mut factor = session.state().navigation.fixed_step_factor;
                if ui
                    .add(Slider::new(&mut factor, 0.85_f64..=0.99_f64).text("Step ratio"))
                    .changed()
                {
                    session.set_fixed_step_factor(factor);
                    config.fixed_step_factor = factor;
                }
            }

            let mut ap_speed = session.autopilot_config().zoom_speed;
            if ui
                .add(Slider::new(&mut ap_speed, 0.88_f64..=0.99_f64).text("Autopilot zoom speed"))
                .changed()
            {
                session.set_autopilot_speed(ap_speed);
                config.autopilot_speed = ap_speed;
            }

            ui.add_space(8.0);
            ui.separator();
            ui.label(RichText::new("Display & Overlays").strong());
            ui.add_space(2.0);

            if ui.checkbox(hud_visible, "Show telemetry HUD pill").changed() {
                config.show_hud = *hud_visible;
            }
            if ui
                .checkbox(&mut overlay_scene.grid.enabled, "Show Cartesian grid (g)")
                .changed()
            {
                config.show_grid = overlay_scene.grid.enabled;
            }
            if ui
                .checkbox(&mut overlay_scene.hide_messages, "Hide toast messages (v)")
                .changed()
            {
                config.hide_messages = overlay_scene.hide_messages;
            }

            ui.add_space(6.0);
            ui.horizontal(|ui| {
                ui.label("Theme");
                egui::ComboBox::from_id_salt("prefs_theme_picker")
                    .selected_text(theme.label())
                    .show_ui(ui, |ui| {
                        for t in StudioTheme::ALL {
                            if ui.selectable_value(theme, t, t.label()).changed() {
                                apply_studio_theme(ctx, *theme);
                                config.theme = t.label().to_ascii_lowercase();
                                out.theme_changed = Some(t);
                            }
                        }
                    });

                ui.add_space(10.0);
                ui.label("Locale");
                let active_code = localizer.active_locale().to_string();
                let active_name = localizer.active_info().native_name;
                egui::ComboBox::from_id_salt("prefs_locale_picker")
                    .width(120.0)
                    .selected_text(active_name)
                    .show_ui(ui, |ui| {
                        for loc in SUPPORTED_LOCALES {
                            if ui
                                .selectable_label(loc.code == active_code, loc.native_name)
                                .clicked()
                            {
                                localizer.set_locale(loc.code);
                                config.locale = loc.code.to_string();
                                out.locale_changed = Some(loc.code.to_string());
                            }
                        }
                    });
            });

            ui.add_space(8.0);
            ui.separator();
            if let Some(path) = default_config_path() {
                ui.colored_label(
                    ui.visuals().weak_text_color(),
                    RichText::new(format!("Config: {}", path.display()))
                        .small()
                        .monospace(),
                );
            }
            ui.add_space(6.0);
            ui.horizontal(|ui| {
                if ui.button("Save Preferences").clicked() {
                    match config.save_default() {
                        Ok(path) => {
                            out.saved = true;
                            out.toast = Some(format!("Saved preferences to {}", path.display()));
                        }
                        Err(e) => {
                            out.toast = Some(format!("Save failed: {e}"));
                        }
                    }
                }
                if ui.button("Reset Defaults").clicked() {
                    let keep_bookmarks = config.bookmarks.clone();
                    let mut defaults = UserConfig::default();
                    defaults.bookmarks = keep_bookmarks;
                    *config = defaults;
                    session.set_left_drag_pan(config.left_drag_pan);
                    session.set_fixed_step_zoom(config.fixed_step_zoom);
                    session.set_fixed_step_factor(config.fixed_step_factor);
                    session.set_autopilot_speed(config.autopilot_speed);
                    *hud_visible = config.show_hud;
                    overlay_scene.grid.enabled = config.show_grid;
                    overlay_scene.hide_messages = config.hide_messages;
                    *theme = StudioTheme::Dark;
                    apply_studio_theme(ctx, *theme);
                    out.reset = true;
                    out.theme_changed = Some(StudioTheme::Dark);
                    out.toast = Some("Preferences reset to defaults".to_string());
                }
            });
        });

    *open = win_open;
    out
}
