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

/// A rate for zooms as a share of the display's rate, for example `1/2 · 37.5 FPS`.
#[cfg(not(target_arch = "wasm32"))]
fn zoom_rate_label(refreshes: u32, refresh: std::time::Duration) -> String {
    // A common display at 59.94 Hz counts as 60, and the measured time varies a little.
    let display = (1.0 / refresh.as_secs_f64()).round();
    let rate = (display / f64::from(refreshes) * 10.0).round() / 10.0;
    let share = match refreshes {
        1 => "1×".to_string(),
        n => format!("1/{n}"),
    };
    format!("{share} · {rate} FPS")
}

/// Shows the settings for how zooms are drawn. A browser has no thread to keep awake and no frame
/// pacing, so they are left out there.
#[cfg(not(target_arch = "wasm32"))]
fn show_zoom_rendering(
    ui: &mut egui::Ui,
    config: &mut UserConfig,
    localizer: &Localizer,
    refresh: std::time::Duration,
) {
    use crate::gui::render_thread::RenderWorker;

    let (least, most) = UserConfig::ZOOM_REFRESHES.into_inner();
    // The fastest rate is on the right.
    let mut position = most - config.zoom_refreshes.clamp(least, most);
    ui.horizontal(|ui| {
        let hint = localizer.text_or(
            "prefs-zoom-rate-hint",
            "A lower rate can look steadier if the computer can't always keep up. It may still \
             fall further in difficult places.",
        );
        if ui
            .add(Slider::new(&mut position, 0..=most - least).show_value(false))
            .on_hover_text(&hint)
            .changed()
        {
            config.zoom_refreshes = most - position;
        }
        ui.label(zoom_rate_label(config.zoom_refreshes, refresh));
        ui.label(localizer.text_or("prefs-zoom-rate", "Zoom frame rate"))
            .on_hover_text(hint);
    });

    ui.add_enabled(
        RenderWorker::can_stay_awake(),
        egui::Checkbox::new(
            &mut config.stay_awake,
            localizer.text_or("prefs-stay-awake", "Keep the processor awake while zooming"),
        ),
    )
    .on_hover_text(localizer.text_or(
        "prefs-stay-awake-hint",
        "Can make zooms smoother on some computers, but uses more power.",
    ));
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
    refresh: std::time::Duration,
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

            #[cfg(target_arch = "wasm32")]
            let _ = refresh;
            #[cfg(not(target_arch = "wasm32"))]
            show_zoom_rendering(ui, config, localizer, refresh);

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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn zoom_rates_are_shares_of_the_rate_of_the_display() {
        let labels = |hertz: f64| {
            let refresh = std::time::Duration::from_secs_f64(1.0 / hertz);
            [1, 2, 3, 4].map(|refreshes| zoom_rate_label(refreshes, refresh))
        };
        assert_eq!(
            labels(59.94),
            [
                "1× · 60 FPS",
                "1/2 · 30 FPS",
                "1/3 · 20 FPS",
                "1/4 · 15 FPS"
            ]
        );
        assert_eq!(
            labels(75.0),
            [
                "1× · 75 FPS",
                "1/2 · 37.5 FPS",
                "1/3 · 25 FPS",
                "1/4 · 18.8 FPS"
            ]
        );
    }
}
