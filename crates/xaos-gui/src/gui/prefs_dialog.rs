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
use xaos_core::nav::{default_config_path, NavigationSettings, SessionController, UserConfig};
use xaos_core::overlay::OverlayScene;

use crate::gui::theme::{apply_studio_theme, StudioTheme};
use xaos_headless::i18n::Localizer;
#[cfg(feature = "i18n")]
use xaos_headless::i18n::SUPPORTED_LOCALES;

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
            ui.label(
                RichText::new(localizer.text_or("prefs-section-navigation", "Navigation")).strong(),
            );
            ui.add_space(2.0);
            let mut left_pan = session.state().navigation.left_drag_pan;
            if ui
                .checkbox(
                    &mut left_pan,
                    localizer.text_or("prefs-left-drag-pan", "Left-drag pans (trackpad mode)"),
                )
                .on_hover_text(localizer.text_or(
                    "prefs-left-drag-pan-hint",
                    "When disabled, left-hold zooms in and middle-drag pans.",
                ))
                .changed()
            {
                session.set_left_drag_pan(left_pan);
                config.left_drag_pan = left_pan;
            }

            let mut fixed_zoom = session.state().navigation.fixed_step_zoom;
            if ui
                .checkbox(
                    &mut fixed_zoom,
                    localizer.text_or("prefs-fixed-step-zoom", "Fixed-step zoom per frame"),
                )
                .changed()
            {
                session.set_fixed_step_zoom(fixed_zoom);
                config.fixed_step_zoom = fixed_zoom;
            }

            if fixed_zoom {
                let mut factor = session.state().navigation.fixed_step_factor;
                if ui
                    .add(
                        Slider::new(&mut factor, 0.85_f64..=0.99_f64)
                            .text(localizer.text_or("prefs-step-ratio", "Step ratio")),
                    )
                    .changed()
                {
                    session.set_fixed_step_factor(factor);
                    config.fixed_step_factor = factor;
                }
            }

            let mut wheel_follow = session.state().navigation.wheel_follow;
            if ui
                .checkbox(
                    &mut wheel_follow,
                    localizer.text_or("prefs-wheel-follow", "Zoom follows the mouse wheel"),
                )
                .on_hover_text(localizer.text_or(
                    "prefs-wheel-follow-hint",
                    "Turning the wheel faster zooms faster. When disabled, each turn keeps zooming \
                     at a steady speed for a second, as in the original XaoS.",
                ))
                .changed()
            {
                session.set_wheel_follow(wheel_follow);
                config.wheel_follow = wheel_follow;
            }

            if wheel_follow {
                let mut percent = session.state().navigation.wheel_step * 100.0;
                let steps = NavigationSettings::WHEEL_STEPS;
                if ui
                    .add(
                        Slider::new(&mut percent, steps.start() * 100.0..=steps.end() * 100.0)
                            .text(localizer.text_or("prefs-wheel-step", "Zoom per notch"))
                            .suffix(" %")
                            .logarithmic(true)
                            .fixed_decimals(1),
                    )
                    .changed()
                {
                    session.set_wheel_step(percent / 100.0);
                    config.wheel_step = percent / 100.0;
                }
            }

            let mut ap_speed = session.autopilot_config().zoom_speed;
            if ui
                .add(
                    Slider::new(&mut ap_speed, 0.88_f64..=0.99_f64)
                        .text(localizer.text_or("prefs-autopilot-speed", "Autopilot zoom speed")),
                )
                .changed()
            {
                session.set_autopilot_speed(ap_speed);
                config.autopilot_speed = ap_speed;
            }

            ui.add_space(8.0);
            ui.separator();
            ui.label(
                RichText::new(localizer.text_or("prefs-section-display", "Display & Overlays"))
                    .strong(),
            );
            ui.add_space(2.0);

            if ui
                .checkbox(
                    hud_visible,
                    localizer.text_or("prefs-show-hud", "Show telemetry HUD pill"),
                )
                .changed()
            {
                config.show_hud = *hud_visible;
            }
            if ui
                .checkbox(
                    &mut overlay_scene.grid.enabled,
                    localizer.text_or("prefs-show-grid", "Show Cartesian grid (g)"),
                )
                .changed()
            {
                config.show_grid = overlay_scene.grid.enabled;
            }
            if ui
                .checkbox(
                    &mut overlay_scene.hide_messages,
                    localizer.text_or("prefs-hide-messages", "Hide toast messages (v)"),
                )
                .changed()
            {
                config.hide_messages = overlay_scene.hide_messages;
            }

            ui.add_space(6.0);
            ui.horizontal(|ui| {
                ui.label(localizer.text_or("prefs-theme", "Theme"));
                let selected_theme_label = localizer.text_or(theme.label_key(), theme.label());
                egui::ComboBox::from_id_salt("prefs_theme_picker")
                    .selected_text(selected_theme_label)
                    .show_ui(ui, |ui| {
                        for t in StudioTheme::ALL {
                            let lbl = localizer.text_or(t.label_key(), t.label());
                            if ui.selectable_value(theme, t, lbl).changed() {
                                apply_studio_theme(ctx, *theme);
                                config.theme = t.label().to_ascii_lowercase();
                                out.theme_changed = Some(t);
                            }
                        }
                    });

                #[cfg(feature = "i18n")]
                {
                    ui.add_space(10.0);
                    ui.label(localizer.text_or("prefs-locale", "Locale"));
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
                }
            });

            ui.add_space(8.0);
            ui.separator();
            if let Some(path) = default_config_path() {
                let path_s = path.display().to_string();
                ui.colored_label(
                    ui.visuals().weak_text_color(),
                    RichText::new(localizer.text_args(
                        "prefs-config-path",
                        "Config: { $path }",
                        &[("path", &path_s)],
                    ))
                    .small()
                    .monospace(),
                );
            }
            ui.add_space(6.0);
            ui.horizontal(|ui| {
                #[cfg(not(target_arch = "wasm32"))]
                if ui
                    .button(localizer.text_or("prefs-save", "Save Preferences"))
                    .clicked()
                {
                    match config.save_default() {
                        Ok(path) => {
                            let path_s = path.display().to_string();
                            out.saved = true;
                            out.toast = Some(localizer.text_args(
                                "prefs-saved-toast",
                                "Saved preferences to { $path }",
                                &[("path", &path_s)],
                            ));
                        }
                        Err(e) => {
                            let err_s = e.to_string();
                            out.toast = Some(localizer.text_args(
                                "prefs-save-failed-toast",
                                "Save failed: { $error }",
                                &[("error", &err_s)],
                            ));
                        }
                    }
                }
                if ui
                    .button(localizer.text_or("prefs-reset", "Reset Defaults"))
                    .clicked()
                {
                    let defaults = UserConfig {
                        bookmarks: config.bookmarks.clone(),
                        formulas: config.formulas.clone(),
                        ..UserConfig::default()
                    };
                    *config = defaults;
                    session.set_left_drag_pan(config.left_drag_pan);
                    session.set_fixed_step_zoom(config.fixed_step_zoom);
                    session.set_fixed_step_factor(config.fixed_step_factor);
                    session.set_wheel_follow(config.wheel_follow);
                    session.set_wheel_step(config.wheel_step);
                    session.set_autopilot_speed(config.autopilot_speed);
                    *hud_visible = config.show_hud;
                    overlay_scene.grid.enabled = config.show_grid;
                    overlay_scene.hide_messages = config.hide_messages;
                    *theme = StudioTheme::Dark;
                    apply_studio_theme(ctx, *theme);
                    localizer.set_locale(&config.locale);
                    out.locale_changed = Some(config.locale.clone());
                    out.reset = true;
                    out.theme_changed = Some(StudioTheme::Dark);
                    out.toast = Some(localizer.text_or(
                        "prefs-reset-toast",
                        "Preferences reset to defaults",
                    ));
                }
            });
        });

    *open = win_open;
    out
}
