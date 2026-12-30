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

//! The `Settings` tab: mouse, zoom, display, theme and language. They belong to the person and not
//! to a position. Every change is saved at once, but a slider only when it is released.

use egui::Slider;
use xaos_core::nav::{NavigationSettings, SessionController, UserConfig};
use xaos_core::overlay::OverlayScene;

use crate::gui::icons::{self, IconButton};
use crate::gui::theme::{apply_studio_theme, StudioTheme};
use xaos_headless::i18n::Localizer;
#[cfg(feature = "i18n")]
use xaos_headless::i18n::SUPPORTED_LOCALES;

/// What [`SettingsTab::show`] changed.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct SettingsOutput {
    pub changed: bool,
    pub locale_changed: bool,
    pub reset: bool,
}

/// Everything that a setting takes effect on.
pub struct SettingsTarget<'a> {
    pub config: &'a mut UserConfig,
    pub session: &'a mut SessionController,
    pub overlay_scene: &'a mut OverlayScene,
    pub hud_visible: &'a mut bool,
    pub theme: &'a mut StudioTheme,
    pub localizer: &'a mut Localizer,
}

/// Passes the settings for the mouse, the wheel and the autopilot on to the session.
pub fn apply_navigation(config: &UserConfig, session: &mut SessionController) {
    session.set_left_drag_pan(config.left_drag_pan);
    session.set_fixed_step_zoom(config.fixed_step_zoom);
    session.set_fixed_step_factor(config.fixed_step_factor);
    session.set_wheel_follow(config.wheel_follow);
    session.set_wheel_step(config.wheel_step);
    session.set_autopilot_speed(config.autopilot_speed);
}

/// Decides when changed settings are written.
#[derive(Debug, Default)]
pub struct SettingsSaver {
    unsaved: bool,
    /// The last attempt failed, and the message about it has been shown.
    failed: bool,
}

impl SettingsSaver {
    pub fn changed(&mut self) {
        self.unsaved = true;
    }

    /// Saves changes with `save`, unless a mouse button is still down, as on a slider. Returns the
    /// error of the first of several failures in a row.
    pub fn save_if_due(
        &mut self,
        pointer_down: bool,
        save: impl FnOnce() -> Result<(), String>,
    ) -> Option<String> {
        if pointer_down || !std::mem::take(&mut self.unsaved) {
            return None;
        }
        match save() {
            Ok(()) => {
                self.failed = false;
                None
            }
            Err(error) => (!std::mem::replace(&mut self.failed, true)).then_some(error),
        }
    }

    /// Whether there is something to save before the program ends.
    pub fn is_unsaved(&self) -> bool {
        self.unsaved || self.failed
    }
}

/// Keeps the scale of the GUI and the setting for it the same.
#[derive(Debug)]
pub struct UiScale {
    /// The scale in percent that was last set or seen.
    known: u32,
}

impl UiScale {
    /// Starts with the scale from `config`.
    pub fn new(ctx: &egui::Context, config: &UserConfig) -> Self {
        // A browser has its own zoom with these keys.
        #[cfg(target_arch = "wasm32")]
        ctx.options_mut(|options| options.zoom_with_keyboard = false);
        ctx.set_zoom_factor(config.ui_scale as f32 / 100.0);
        Self {
            known: config.ui_scale,
        }
    }

    /// Applies a changed setting, but only after the mouse button is released: otherwise the
    /// slider would move away under the mouse. If `egui` changed the scale, on Cmd/Ctrl with `+`,
    /// `-` or `0`, the setting follows. Returns whether it did.
    pub fn sync(&mut self, ctx: &egui::Context, config: &mut UserConfig) -> bool {
        let shown = (ctx.zoom_factor() * 100.0).round() as u32;
        let by_key = shown != self.known;
        if by_key {
            self.known = shown;
            let (least, most) = UserConfig::UI_SCALE.into_inner();
            config.ui_scale = shown.clamp(least, most);
        }
        if config.ui_scale != self.known && !ctx.input(|i| i.pointer.any_down()) {
            self.known = config.ui_scale;
            ctx.set_zoom_factor(config.ui_scale as f32 / 100.0);
        }
        by_key
    }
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
) -> bool {
    use crate::gui::render_thread::RenderWorker;

    let (least, most) = UserConfig::ZOOM_REFRESHES.into_inner();
    // The fastest rate is on the right.
    let mut position = most - config.zoom_refreshes.clamp(least, most);
    let mut changed = false;
    let hint = localizer.text_or(
        "prefs-zoom-rate-hint",
        "A lower rate can look steadier if the computer can't always keep up. It may still \
         fall further in difficult places.",
    );
    ui.label(localizer.text_or("prefs-zoom-rate", "Zoom frame rate"))
        .on_hover_text(&hint);
    ui.horizontal(|ui| {
        if ui
            .add(Slider::new(&mut position, 0..=most - least).show_value(false))
            .on_hover_text(&hint)
            .changed()
        {
            config.zoom_refreshes = most - position;
            changed = true;
        }
        ui.label(zoom_rate_label(config.zoom_refreshes, refresh));
    });

    changed |= ui
        .add_enabled(
            RenderWorker::can_stay_awake(),
            egui::Checkbox::new(
                &mut config.stay_awake,
                localizer.text_or("prefs-stay-awake", "Keep the processor awake while zooming"),
            ),
        )
        .on_hover_text(localizer.text_or(
            "prefs-stay-awake-hint",
            "Can make zooms smoother on some computers, but uses more power.",
        ))
        .changed();
    changed
}

/// A slider below its label, so that both fit into a narrow Inspector.
fn labeled_slider(ui: &mut egui::Ui, label: String, slider: Slider<'_>) -> bool {
    ui.label(label);
    ui.add(slider).changed()
}

/// The `Settings` tab of the Inspector.
#[derive(Debug, Default)]
pub struct SettingsTab {
    /// Asks whether to reset everything.
    confirm_reset: bool,
}

impl SettingsTab {
    pub fn show(
        &mut self,
        ui: &mut egui::Ui,
        target: SettingsTarget<'_>,
        refresh: std::time::Duration,
    ) -> SettingsOutput {
        let SettingsTarget {
            config,
            session,
            overlay_scene,
            hud_visible,
            theme,
            localizer,
        } = target;
        let mut out = SettingsOutput::default();

        ui.heading(localizer.text_or("inspector-tab-settings", "Settings"));
        ui.add_space(4.0);

        ui.label(localizer.text_or("prefs-theme", "Theme"));
        let selected_theme = localizer.text_or(theme.label_key(), theme.label());
        egui::ComboBox::from_id_salt("settings_theme")
            .selected_text(selected_theme)
            .show_ui(ui, |ui| {
                for choice in StudioTheme::ALL {
                    let label = localizer.text_or(choice.label_key(), choice.label());
                    if ui.selectable_value(theme, choice, label).changed() {
                        apply_studio_theme(ui.ctx(), *theme);
                        config.theme = choice.label().to_ascii_lowercase();
                        out.changed = true;
                    }
                }
            });

        #[cfg(feature = "i18n")]
        {
            ui.label(localizer.text_or("prefs-locale", "Language"));
            let active = localizer.active_locale().to_string();
            egui::ComboBox::from_id_salt("settings_locale")
                .selected_text(localizer.active_info().native_name)
                .show_ui(ui, |ui| {
                    for info in SUPPORTED_LOCALES {
                        let label = ui.selectable_label(info.code == active, info.native_name);
                        if label.clicked() {
                            localizer.set_locale(info.code);
                            config.locale = info.code.to_string();
                            out.changed = true;
                            out.locale_changed = true;
                        }
                    }
                });
        }

        ui.add_space(8.0);
        ui.separator();
        ui.strong(localizer.text_or("prefs-section-navigation", "Navigation"));
        ui.add_space(2.0);
        out.changed |= show_navigation(ui, config, localizer);
        #[cfg(target_arch = "wasm32")]
        let _ = refresh;
        #[cfg(not(target_arch = "wasm32"))]
        {
            out.changed |= show_zoom_rendering(ui, config, localizer, refresh);
        }

        ui.add_space(8.0);
        ui.separator();
        ui.strong(localizer.text_or("prefs-section-display", "Display & Overlays"));
        ui.add_space(2.0);
        let hud = localizer.text_or("prefs-show-hud", "Show telemetry HUD pill");
        if ui.checkbox(hud_visible, hud).changed() {
            config.show_hud = *hud_visible;
            out.changed = true;
        }
        let grid = localizer.text_or("prefs-show-grid", "Show Cartesian grid (g)");
        if ui.checkbox(&mut overlay_scene.grid.enabled, grid).changed() {
            config.show_grid = overlay_scene.grid.enabled;
            out.changed = true;
        }
        let messages = localizer.text_or("prefs-hide-messages", "Hide toast messages (v)");
        if ui
            .checkbox(&mut overlay_scene.hide_messages, messages)
            .changed()
        {
            config.hide_messages = overlay_scene.hide_messages;
            out.changed = true;
        }
        out.changed |= labeled_slider(
            ui,
            localizer.text_or("prefs-ui-scale", "UI scale"),
            Slider::new(&mut config.ui_scale, UserConfig::UI_SCALE)
                .suffix(" %")
                // While somebody types 150, the 1 must not count.
                .update_while_editing(false),
        );
        out.changed |= labeled_slider(
            ui,
            localizer.text_or("prefs-transparency", "Transparency"),
            Slider::new(&mut config.transparency, UserConfig::TRANSPARENCY).suffix(" %"),
        );
        let transparent = localizer.text_or("prefs-transparent-inspector", "Transparent inspector");
        out.changed |= ui
            .checkbox(&mut config.transparent_inspector, transparent)
            .changed();

        ui.add_space(8.0);
        ui.separator();
        if self.show_reset(ui, localizer) {
            *config = UserConfig {
                bookmarks: std::mem::take(&mut config.bookmarks),
                formulas: std::mem::take(&mut config.formulas),
                ..UserConfig::default()
            };
            *hud_visible = config.show_hud;
            overlay_scene.grid.enabled = config.show_grid;
            overlay_scene.hide_messages = config.hide_messages;
            *theme = StudioTheme::Dark;
            apply_studio_theme(ui.ctx(), *theme);
            // No language is saved by default, so it is that of the system.
            *localizer = Localizer::detect_system();
            out = SettingsOutput {
                changed: true,
                locale_changed: true,
                reset: true,
            };
        }
        #[cfg(not(target_arch = "wasm32"))]
        if let Some(path) = xaos_core::nav::default_config_path() {
            let path = path.display().to_string();
            let text =
                localizer.text_args("prefs-config-path", "Config: { $path }", &[("path", &path)]);
            ui.add_space(6.0);
            ui.add(egui::Label::new(egui::RichText::new(text).small().weak()).wrap());
        }

        if out.changed {
            apply_navigation(config, session);
        }
        out
    }

    /// Shows the button that resets everything, or the question whether to. Returns whether the
    /// answer was yes.
    fn show_reset(&mut self, ui: &mut egui::Ui, localizer: &Localizer) -> bool {
        let reset = localizer.text_or("prefs-reset", "Reset to Defaults");
        if !self.confirm_reset {
            self.confirm_reset = ui.add(IconButton::new(icons::RESTART, reset)).clicked();
            return false;
        }
        ui.label(localizer.text_or(
            "prefs-reset-confirm",
            "Reset all settings? Bookmarks and saved formulas stay.",
        ));
        let mut confirmed = false;
        ui.horizontal_wrapped(|ui| {
            confirmed = ui.add(IconButton::new(icons::RESTART, reset)).clicked();
            let cancelled = ui
                .button(localizer.text_or("ui-cancel", "Cancel"))
                .clicked();
            self.confirm_reset = !confirmed && !cancelled;
        });
        confirmed
    }
}

/// Shows the settings for the mouse, the wheel and the autopilot. Returns whether one changed.
fn show_navigation(ui: &mut egui::Ui, config: &mut UserConfig, localizer: &Localizer) -> bool {
    let mut changed = ui
        .checkbox(
            &mut config.left_drag_pan,
            localizer.text_or("prefs-left-drag-pan", "Left-drag pans (trackpad mode)"),
        )
        .on_hover_text(localizer.text_or(
            "prefs-left-drag-pan-hint",
            "When disabled, left-hold zooms in and middle-drag pans.",
        ))
        .changed();
    changed |= ui
        .checkbox(
            &mut config.fixed_step_zoom,
            localizer.text_or("prefs-fixed-step-zoom", "Fixed-step zoom per frame"),
        )
        .changed();
    if config.fixed_step_zoom {
        changed |= labeled_slider(
            ui,
            localizer.text_or("prefs-step-ratio", "Step ratio"),
            Slider::new(&mut config.fixed_step_factor, 0.85_f64..=0.99_f64),
        );
    }

    changed |= ui
        .checkbox(
            &mut config.wheel_follow,
            localizer.text_or("prefs-wheel-follow", "Zoom follows the mouse wheel"),
        )
        .on_hover_text(localizer.text_or(
            "prefs-wheel-follow-hint",
            "Turning the wheel faster zooms faster. When disabled, each turn keeps zooming \
             at a steady speed for a second, as in the original XaoS.",
        ))
        .changed();
    if config.wheel_follow {
        let steps = NavigationSettings::WHEEL_STEPS;
        let mut percent = config.wheel_step * 100.0;
        if labeled_slider(
            ui,
            localizer.text_or("prefs-wheel-step", "Zoom per notch"),
            Slider::new(&mut percent, steps.start() * 100.0..=steps.end() * 100.0)
                .suffix(" %")
                .logarithmic(true)
                .fixed_decimals(1),
        ) {
            config.wheel_step = percent / 100.0;
            changed = true;
        }
    }

    changed |= labeled_slider(
        ui,
        localizer.text_or("prefs-autopilot-speed", "Autopilot zoom speed"),
        Slider::new(&mut config.autopilot_speed, 0.88_f64..=0.99_f64),
    );
    changed
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn settings_are_saved_once_after_a_slider_is_released() {
        let mut saver = SettingsSaver::default();
        let mut saves = 0;
        let mut frame = |saver: &mut SettingsSaver, changed: bool, pointer_down: bool| {
            if changed {
                saver.changed();
            }
            let error = saver.save_if_due(pointer_down, || {
                saves += 1;
                Ok(())
            });
            assert_eq!(error, None);
            saves
        };
        assert_eq!(frame(&mut saver, false, false), 0);
        assert_eq!(frame(&mut saver, true, true), 0);
        assert_eq!(frame(&mut saver, true, true), 0);
        assert_eq!(frame(&mut saver, false, false), 1);
        assert_eq!(frame(&mut saver, false, false), 1);
        assert!(!saver.is_unsaved());
    }

    #[test]
    fn a_failure_to_save_is_told_once_until_saving_works_again() {
        let mut saver = SettingsSaver::default();
        let mut change = |result: Result<(), &str>| {
            saver.changed();
            let error = saver.save_if_due(false, || result.map_err(str::to_string));
            (error, saver.is_unsaved())
        };
        assert_eq!(change(Err("full")), (Some("full".to_string()), true));
        assert_eq!(change(Err("full")), (None, true));
        assert_eq!(change(Ok(())), (None, false));
        assert_eq!(change(Err("full")), (Some("full".to_string()), true));
    }

    #[test]
    fn the_ui_scale_follows_the_slider_on_release_and_the_keys_at_once() {
        let ctx = egui::Context::default();
        let mut config = UserConfig {
            ui_scale: 120,
            ..UserConfig::default()
        };
        let mut size = UiScale::new(&ctx, &config);
        let mut frame = |config: &mut UserConfig, events: Vec<egui::Event>| {
            let input = egui::RawInput {
                events,
                ..Default::default()
            };
            let mut by_key = false;
            crate::gui::test_frame(&ctx, input, |ui| by_key = size.sync(ui.ctx(), config));
            (by_key, (ctx.zoom_factor() * 100.0).round() as u32)
        };
        let button = |pressed| egui::Event::PointerButton {
            pos: egui::pos2(10.0, 10.0),
            button: egui::PointerButton::Primary,
            pressed,
            modifiers: egui::Modifiers::NONE,
        };
        let key = |key| egui::Event::Key {
            key,
            physical_key: None,
            pressed: true,
            repeat: false,
            modifiers: egui::Modifiers::COMMAND,
        };
        assert_eq!(frame(&mut config, vec![]), (false, 120));

        frame(&mut config, vec![button(true)]);
        config.ui_scale = 173;
        assert_eq!(frame(&mut config, vec![]), (false, 120));
        frame(&mut config, vec![button(false)]);
        assert_eq!(frame(&mut config, vec![]), (false, 173));

        frame(&mut config, vec![key(egui::Key::Num0)]);
        assert_eq!(frame(&mut config, vec![]), (true, 100));
        assert_eq!(config.ui_scale, 100);

        // The keys stop where the slider does.
        for _ in 0..10 {
            frame(&mut config, vec![key(egui::Key::Minus)]);
            frame(&mut config, vec![]);
        }
        assert_eq!(frame(&mut config, vec![]), (false, 75));
        assert_eq!(config.ui_scale, 75);
    }

    /// Shows the tab in one frame, after clicking at `click` if given.
    struct Harness {
        ctx: egui::Context,
        tab: SettingsTab,
        config: UserConfig,
        session: SessionController,
        overlay: OverlayScene,
        hud: bool,
        theme: StudioTheme,
        localizer: Localizer,
    }

    impl Harness {
        fn new(config: UserConfig) -> Self {
            Self {
                ctx: egui::Context::default(),
                tab: SettingsTab::default(),
                hud: config.show_hud,
                config,
                session: SessionController::new(),
                overlay: OverlayScene::new(),
                theme: StudioTheme::Dark,
                localizer: Localizer::for_locale("en-US"),
            }
        }

        fn click(&mut self, pos: egui::Pos2) -> SettingsOutput {
            let press = |pressed| egui::Event::PointerButton {
                pos,
                button: egui::PointerButton::Primary,
                pressed,
                modifiers: egui::Modifiers::NONE,
            };
            self.frame(vec![egui::Event::PointerMoved(pos)]);
            self.frame(vec![press(true)]);
            self.frame(vec![press(false)])
        }

        fn frame(&mut self, events: Vec<egui::Event>) -> SettingsOutput {
            let mut out = SettingsOutput::default();
            let ctx = self.ctx.clone();
            let refresh = std::time::Duration::from_millis(16);
            let input = egui::RawInput {
                screen_rect: Some(egui::Rect::from_min_size(
                    egui::Pos2::ZERO,
                    egui::vec2(220.0, 900.0),
                )),
                events,
                ..Default::default()
            };
            crate::gui::test_frame(&ctx, input, |ui| {
                let target = SettingsTarget {
                    config: &mut self.config,
                    session: &mut self.session,
                    overlay_scene: &mut self.overlay,
                    hud_visible: &mut self.hud,
                    theme: &mut self.theme,
                    localizer: &mut self.localizer,
                };
                out = self.tab.show(ui, target, refresh);
            });
            out
        }
    }

    #[test]
    fn showing_the_settings_changes_nothing() {
        let config = UserConfig {
            wheel_follow: true,
            fixed_step_zoom: true,
            ..UserConfig::default()
        };
        let mut harness = Harness::new(config.clone());
        for _ in 0..3 {
            assert_eq!(harness.frame(Vec::new()), SettingsOutput::default());
        }
        assert_eq!(harness.config, config);
    }

    #[test]
    fn a_changed_setting_acts_at_once_and_survives_a_restart() {
        let mut harness = Harness::new(UserConfig::default());
        // The switches are somewhere below the two pickers.
        let changed = (100..900).step_by(6).any(|y| {
            harness.click(egui::pos2(15.0, y as f32));
            harness.config.wheel_follow
        });
        assert!(changed, "no switch for the wheel");
        assert!(harness.session.navigation().wheel_follow);

        let name = format!("xaos-settings-{}.toml", std::process::id());
        let path = std::env::temp_dir().join(name);
        harness.config.save_to_path(&path).unwrap();
        let (restarted, error) = UserConfig::load_or_default(&path);
        std::fs::remove_file(&path).unwrap();
        assert_eq!(error, None);
        assert_eq!(restarted, harness.config);
    }

    #[test]
    fn a_reset_asks_first_and_keeps_bookmarks_and_formulas() {
        let mut mine = UserConfig {
            wheel_follow: true,
            show_hud: false,
            theme: "light".to_string(),
            ..UserConfig::default()
        };
        mine.bookmarks.truncate(1);
        mine.formulas.truncate(1);
        let mut harness = Harness::new(mine.clone());
        harness.tab.confirm_reset = true;
        // The question replaces the button, and saying nothing changes nothing.
        assert_eq!(harness.frame(Vec::new()), SettingsOutput::default());
        assert_eq!(harness.config, mine);
        let target = UserConfig {
            bookmarks: mine.bookmarks.clone(),
            formulas: mine.formulas.clone(),
            ..UserConfig::default()
        };
        let out = (0..150)
            .rev()
            .map(|step| harness.click(egui::pos2(15.0, step as f32 * 6.0)))
            .find(|out| out.reset)
            .expect("a button to confirm");
        assert!(out.changed && out.locale_changed);
        assert_eq!(harness.config, target);
        assert!(harness.hud && !harness.session.navigation().wheel_follow);
        assert!(!harness.tab.confirm_reset);
    }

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
