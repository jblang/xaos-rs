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

//! Lean native OS menu bar (`muda` on macOS, automatic `egui` fallback elsewhere)
//! and keyboard-navigable fuzzy Command Palette (`Cmd/Ctrl+K`).

use std::sync::mpsc;

use egui::{Align, Align2, Color32, CornerRadius, Key, Layout, RichText, Vec2};
#[cfg(not(target_arch = "wasm32"))]
use muda::accelerator::{Accelerator, Code, Modifiers as MudaMods};

use crate::commands::{Command, CommandRegistry, MenuBarGroup};
#[cfg(not(target_arch = "wasm32"))]
use crate::commands::{KeyCode, Shortcut};
use crate::i18n::Localizer;
use crate::tutorials::{Tutorial, TutorialMenuEntry, TUTORIAL_MENU_GROUPS};

/// Converts a [`Shortcut`] to a native `muda` accelerator.
///
/// Unmodified single-key shortcuts (except `F11`) intentionally return `None` so the OS
/// menu bar never intercepts plain letters, `Tab`, or `Space` while typing in text fields.
#[cfg(not(target_arch = "wasm32"))]
pub fn shortcut_to_muda_accelerator(sc: Shortcut) -> Option<Accelerator> {
    if sc.is_single_key() && sc.key != KeyCode::F11 {
        return None;
    }

    let code = match sc.key {
        KeyCode::Char('A') => Code::KeyA,
        KeyCode::Char('B') => Code::KeyB,
        KeyCode::Char('C') => Code::KeyC,
        KeyCode::Char('D') => Code::KeyD,
        KeyCode::Char('E') => Code::KeyE,
        KeyCode::Char('F') => Code::KeyF,
        KeyCode::Char('G') => Code::KeyG,
        KeyCode::Char('H') => Code::KeyH,
        KeyCode::Char('I') => Code::KeyI,
        KeyCode::Char('J') => Code::KeyJ,
        KeyCode::Char('K') => Code::KeyK,
        KeyCode::Char('L') => Code::KeyL,
        KeyCode::Char('M') => Code::KeyM,
        KeyCode::Char('N') => Code::KeyN,
        KeyCode::Char('O') => Code::KeyO,
        KeyCode::Char('P') => Code::KeyP,
        KeyCode::Char('Q') => Code::KeyQ,
        KeyCode::Char('R') => Code::KeyR,
        KeyCode::Char('S') => Code::KeyS,
        KeyCode::Char('T') => Code::KeyT,
        KeyCode::Char('U') => Code::KeyU,
        KeyCode::Char('V') => Code::KeyV,
        KeyCode::Char('W') => Code::KeyW,
        KeyCode::Char('X') => Code::KeyX,
        KeyCode::Char('Y') => Code::KeyY,
        KeyCode::Char('Z') => Code::KeyZ,
        KeyCode::Char('0') => Code::Digit0,
        KeyCode::Char('1') => Code::Digit1,
        KeyCode::Char('2') => Code::Digit2,
        KeyCode::Char('3') => Code::Digit3,
        KeyCode::Char('4') => Code::Digit4,
        KeyCode::Char('5') => Code::Digit5,
        KeyCode::Char('6') => Code::Digit6,
        KeyCode::Char('7') => Code::Digit7,
        KeyCode::Char('8') => Code::Digit8,
        KeyCode::Char('9') => Code::Digit9,
        KeyCode::Slash => Code::Slash,
        KeyCode::Comma => Code::Comma,
        KeyCode::Plus => Code::Equal,
        KeyCode::Minus => Code::Minus,
        KeyCode::F11 => Code::F11,
        _ => return None,
    };

    let mut mods = MudaMods::empty();
    if sc.modifiers.primary {
        #[cfg(target_os = "macos")]
        {
            mods |= MudaMods::SUPER;
        }
        #[cfg(not(target_os = "macos"))]
        {
            mods |= MudaMods::CONTROL;
        }
    }
    if sc.modifiers.shift {
        mods |= MudaMods::SHIFT;
    }
    if sc.modifiers.alt {
        mods |= MudaMods::ALT;
    }

    Some(Accelerator::new(Some(mods), code))
}

/// Manages the lean native `muda` OS menu bar (or falls back to an `egui` top bar).
pub struct MenuBarController {
    native_active: bool,
    rx: Option<mpsc::Receiver<String>>,
    #[cfg(target_os = "macos")]
    _menu: Option<muda::Menu>,
}

#[cfg(target_os = "macos")]
fn build_native_menu(commands: &CommandRegistry, localizer: &Localizer) -> muda::Menu {
    use muda::{Menu, MenuItem, PredefinedMenuItem, Submenu};

    let menu = Menu::new();

    // Idiomatic macOS Application menu.
    let app_menu = Submenu::new("xaos-rs", true);
    let about_accel = commands
        .get_by_id("help.about")
        .and_then(|s| s.shortcut)
        .and_then(shortcut_to_muda_accelerator);
    let quit_accel = commands
        .get_by_id("file.quit")
        .and_then(|s| s.shortcut)
        .and_then(shortcut_to_muda_accelerator);
    let about_label = localizer.text_or("cmd-help-about", "About xaos-rs");
    let quit_label = localizer.text_or("ui-quit-app", "Quit xaos-rs");
    let _ = app_menu.append(&MenuItem::with_id("help.about", about_label, true, about_accel));
    let _ = app_menu.append(&PredefinedMenuItem::separator());
    let _ = app_menu.append(&PredefinedMenuItem::hide(None));
    let _ = app_menu.append(&PredefinedMenuItem::hide_others(None));
    let _ = app_menu.append(&PredefinedMenuItem::show_all(None));
    let _ = app_menu.append(&PredefinedMenuItem::separator());
    let _ = app_menu.append(&MenuItem::with_id("file.quit", quit_label, true, quit_accel));
    let _ = menu.append(&app_menu);

    // Lean OS menu bar groups derived directly from CommandRegistry.
    for group in MenuBarGroup::ALL {
        let group_key = format!("menu-{}", group.label().to_ascii_lowercase());
        let group_label = localizer.text_or(&group_key, group.label());
        let submenu = Submenu::new(group_label, true);
        let mut added = false;
        if cfg!(feature = "scripting") && group == MenuBarGroup::Help {
            let tutorials_label = localizer.text_or("menu-tutorials", "Tutorials");
            let tutorials_menu = Submenu::new(tutorials_label, true);
            for tgroup in TUTORIAL_MENU_GROUPS {
                let tgroup_key = format!("tutorial-group-{}", tgroup.id);
                let tgroup_title = localizer.text_or(&tgroup_key, tgroup.title);
                let tsub = Submenu::new(tgroup_title, true);
                for entry in tgroup.items {
                    match *entry {
                        TutorialMenuEntry::Separator => {
                            let _ = tsub.append(&PredefinedMenuItem::separator());
                        }
                        TutorialMenuEntry::Item(Tutorial { id, title, .. }) => {
                            let item_key = format!("tutorial-item-{id}");
                            let item_title = localizer.text_or(&item_key, title);
                            let item = MenuItem::with_id(
                                format!("help.tutorial.{id}"),
                                item_title,
                                true,
                                None,
                            );
                            let _ = tsub.append(&item);
                        }
                    }
                }
                let _ = tutorials_menu.append(&tsub);
            }
            let _ = submenu.append(&tutorials_menu);
            let _ = submenu.append(&PredefinedMenuItem::separator());
            added = true;
        }
        for spec in commands.menu_items(group) {
            if spec.id == "file.quit" || spec.id == "help.about" {
                continue;
            }
            let accel = spec.shortcut.and_then(shortcut_to_muda_accelerator);
            let label = localizer.text_or(&spec.label_key, &spec.default_label);
            let item = MenuItem::with_id(&spec.id, label, true, accel);
            let _ = submenu.append(&item);
            added = true;
        }
        if added {
            let _ = menu.append(&submenu);
        }
    }

    menu
}

impl MenuBarController {
    pub fn new(commands: &CommandRegistry, localizer: &Localizer, egui_ctx: &egui::Context) -> Self {
        #[cfg(target_os = "macos")]
        {
            use muda::MenuEvent;

            let menu = build_native_menu(commands, localizer);
            menu.init_for_nsapp();

            let (tx, rx) = mpsc::channel::<String>();
            let ctx_cb = egui_ctx.clone();
            MenuEvent::set_event_handler(Some(move |event: muda::MenuEvent| {
                let _ = tx.send(event.id().0.clone());
                ctx_cb.request_repaint();
            }));

            Self {
                native_active: true,
                rx: Some(rx),
                _menu: Some(menu),
            }
        }
        #[cfg(not(target_os = "macos"))]
        {
            let _ = (commands, localizer, egui_ctx);
            Self {
                native_active: false,
                rx: None,
            }
        }
    }

    /// Rebuilds the native OS menu bar to reflect an updated UI locale.
    pub fn rebuild(&mut self, commands: &CommandRegistry, localizer: &Localizer) {
        #[cfg(target_os = "macos")]
        {
            let menu = build_native_menu(commands, localizer);
            menu.init_for_nsapp();
            self._menu = Some(menu);
        }
        #[cfg(not(target_os = "macos"))]
        {
            let _ = (commands, localizer);
        }
    }

    #[inline]
    pub fn uses_native_menu(&self) -> bool {
        self.native_active
    }

    /// Drains any pending native menu command IDs clicked since the previous frame.
    pub fn poll_native_events(&self) -> Vec<String> {
        let mut ids = Vec::new();
        if let Some(ref rx) = self.rx {
            while let Ok(id) = rx.try_recv() {
                ids.push(id);
            }
        }
        ids
    }

    /// Renders a compact `egui` fallback menu bar when native menus are unavailable
    /// (and hidden during Zen Mode).
    pub fn show_fallback_menu_bar(
        &self,
        ctx: &egui::Context,
        commands: &CommandRegistry,
        localizer: &Localizer,
        zen_mode: bool,
    ) -> Option<Command> {
        if self.native_active || zen_mode {
            return None;
        }
        let mut triggered = None;
        egui::TopBottomPanel::top("studio_fallback_menu").show(ctx, |ui| {
            egui::menu::bar(ui, |ui| {
                for group in MenuBarGroup::ALL {
                    let group_key = format!("menu-{}", group.label().to_ascii_lowercase());
                    let group_label = localizer.text_or(&group_key, group.label());
                    ui.menu_button(group_label, |ui| {
                        if cfg!(feature = "scripting") && group == MenuBarGroup::Help {
                            let tutorials_label = localizer.text_or("menu-tutorials", "Tutorials");
                            ui.menu_button(tutorials_label, |ui| {
                                for tgroup in TUTORIAL_MENU_GROUPS {
                                    let tgroup_key = format!("tutorial-group-{}", tgroup.id);
                                    let tgroup_title = localizer.text_or(&tgroup_key, tgroup.title);
                                    ui.menu_button(tgroup_title, |ui| {
                                        for entry in tgroup.items {
                                            match *entry {
                                                TutorialMenuEntry::Separator => {
                                                    ui.separator();
                                                }
                                                TutorialMenuEntry::Item(Tutorial { id, title, .. }) => {
                                                    let item_key = format!("tutorial-item-{id}");
                                                    let item_title =
                                                        localizer.text_or(&item_key, title);
                                                    if ui.button(item_title).clicked() {
                                                        triggered = Some(Command::PlayTutorial(
                                                            id.to_string(),
                                                        ));
                                                        ui.close_menu();
                                                    }
                                                }
                                            }
                                        }
                                    });
                                }
                            });
                            ui.separator();
                        }
                        for spec in commands.menu_items(group) {
                            let label = localizer.text_or(&spec.label_key, &spec.default_label);
                            let shortcut = spec
                                .shortcut
                                .map(|s| s.display_label())
                                .unwrap_or_default();
                            let btn = egui::Button::new(label).shortcut_text(shortcut);
                            if ui.add(btn).clicked() {
                                triggered = Some(spec.command.clone());
                                ui.close_menu();
                            }
                        }
                    });
                }
            });
        });
        triggered
    }
}

/// Keyboard-navigable fuzzy Command Palette (`Cmd/Ctrl+K`).
#[derive(Default)]
pub struct CommandPalette {
    open: bool,
    query: String,
    selected: usize,
    focus_input: bool,
}

impl CommandPalette {
    pub fn new() -> Self {
        Self::default()
    }

    #[inline]
    pub fn is_open(&self) -> bool {
        self.open
    }

    pub fn open(&mut self) {
        self.open = true;
        self.query.clear();
        self.selected = 0;
        self.focus_input = true;
    }

    pub fn close(&mut self) {
        self.open = false;
    }

    pub fn toggle(&mut self) {
        if self.open {
            self.close();
        } else {
            self.open();
        }
    }

    /// Moves the active row selection by `delta`, wrapping around `count`.
    pub fn move_selection(&mut self, delta: isize, count: usize) {
        if count == 0 {
            self.selected = 0;
            return;
        }
        let cur = (self.selected.min(count - 1)) as isize;
        let next = (cur + delta).rem_euclid(count as isize) as usize;
        self.selected = next;
    }

    /// Renders the floating Command Palette and returns any executed [`Command`].
    pub fn show(
        &mut self,
        ctx: &egui::Context,
        commands: &CommandRegistry,
        localizer: &Localizer,
    ) -> Option<Command> {
        if !self.open {
            return None;
        }

        let mut matches = commands.search_localized(&self.query, localizer);
        matches.truncate(20);
        let count = matches.len();
        if count == 0 {
            self.selected = 0;
        } else if self.selected >= count {
            self.selected = count - 1;
        }

        let mut chosen = None;
        if ctx.input_mut(|i| i.consume_key(egui::Modifiers::NONE, Key::ArrowDown)) {
            self.move_selection(1, count);
        }
        if ctx.input_mut(|i| i.consume_key(egui::Modifiers::NONE, Key::ArrowUp)) {
            self.move_selection(-1, count);
        }
        if ctx.input_mut(|i| i.consume_key(egui::Modifiers::NONE, Key::Enter)) {
            if let Some(spec) = matches.get(self.selected) {
                chosen = Some(spec.command.clone());
            }
        }

        let mut open = self.open;
        let prev_query_len = self.query.len();

        let title = localizer.text_or("ui-command-palette", "Command Palette");
        egui::Window::new(title)
            .open(&mut open)
            .collapsible(false)
            .resizable(false)
            .anchor(Align2::CENTER_TOP, Vec2::new(0.0, 72.0))
            .default_width(460.0)
            .min_width(460.0)
            .max_width(460.0)
            .show(ctx, |ui| {
                let resp = ui.add(
                    egui::TextEdit::singleline(&mut self.query)
                        .desired_width(f32::INFINITY)
                        .hint_text(localizer.text_or(
                            "ui-command-palette-hint",
                            "Search commands... (↑/↓ navigate, Enter run, Esc close)",
                        )),
                );
                if self.focus_input {
                    resp.request_focus();
                    self.focus_input = false;
                }
                if resp.changed() || self.query.len() != prev_query_len {
                    self.selected = 0;
                }

                ui.add_space(4.0);
                ui.separator();

                if matches.is_empty() {
                    ui.add_space(8.0);
                    ui.colored_label(
                        ui.visuals().weak_text_color(),
                        localizer.text_or("ui-command-palette-empty", "No matching commands."),
                    );
                } else {
                    egui::ScrollArea::vertical().max_height(300.0).show(ui, |ui| {
                        for (idx, spec) in matches.iter().enumerate() {
                            let is_selected = idx == self.selected;
                            let row_fill = if is_selected {
                                ui.visuals().selection.bg_fill
                            } else {
                                Color32::TRANSPARENT
                            };
                            let text_color = if is_selected {
                                Color32::WHITE
                            } else {
                                ui.visuals().text_color()
                            };
                            let weak_color = if is_selected {
                                Color32::from_rgba_unmultiplied(235, 240, 255, 200)
                            } else {
                                ui.visuals().weak_text_color()
                            };

                            let frame = egui::Frame::NONE
                                .fill(row_fill)
                                .corner_radius(CornerRadius::same(6))
                                .inner_margin(egui::Margin::symmetric(8, 5));

                            let resp = frame
                                .show(ui, |ui| {
                                    ui.with_layout(Layout::left_to_right(Align::Center), |ui| {
                                        ui.label(
                                            RichText::new(localizer.text_or(
                                                spec.category.label_key(),
                                                spec.category.label(),
                                            ))
                                            .small()
                                            .color(weak_color),
                                        );
                                        ui.add_space(6.0);
                                        let label = localizer
                                            .text_or(&spec.label_key, &spec.default_label);
                                        ui.label(RichText::new(label).color(text_color));
                                        ui.with_layout(
                                            Layout::right_to_left(Align::Center),
                                            |ui| {
                                                if let Some(sc) = spec.shortcut {
                                                    ui.label(
                                                        RichText::new(sc.display_label())
                                                            .monospace()
                                                            .small()
                                                            .color(weak_color),
                                                    );
                                                }
                                            },
                                        );
                                    });
                                })
                                .response
                                .interact(egui::Sense::click());

                            if resp.hovered() {
                                self.selected = idx;
                                ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
                            }
                            if resp.clicked() {
                                chosen = Some(spec.command.clone());
                            }
                        }
                    });
                }
            });

        self.open = open;
        if chosen.is_some() {
            self.close();
        }
        chosen
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn muda_accelerator_excludes_single_key_shortcuts_and_maps_modifiers() {
        assert!(shortcut_to_muda_accelerator(Shortcut::single(KeyCode::Tab)).is_none());
        assert!(shortcut_to_muda_accelerator(Shortcut::single(KeyCode::char('R'))).is_none());
        assert!(shortcut_to_muda_accelerator(Shortcut::single(KeyCode::char('F'))).is_none());
        assert!(shortcut_to_muda_accelerator(Shortcut::single(KeyCode::Space)).is_none());

        assert!(shortcut_to_muda_accelerator(Shortcut::single(KeyCode::F11)).is_some());
        assert!(shortcut_to_muda_accelerator(Shortcut::primary(KeyCode::char('K'))).is_some());
        assert!(
            shortcut_to_muda_accelerator(Shortcut::primary_shift(KeyCode::char('C'))).is_some()
        );
        assert!(shortcut_to_muda_accelerator(Shortcut::primary(KeyCode::Slash)).is_some());
    }

    #[test]
    fn command_palette_keyboard_selection_wraps_and_clamps() {
        let mut pal = CommandPalette::new();
        pal.open();
        assert!(pal.is_open());
        assert_eq!(pal.selected, 0);

        pal.move_selection(-1, 5);
        assert_eq!(pal.selected, 4);

        pal.move_selection(1, 5);
        assert_eq!(pal.selected, 0);

        pal.move_selection(2, 5);
        assert_eq!(pal.selected, 2);

        pal.move_selection(1, 0);
        assert_eq!(pal.selected, 0);

        pal.close();
        assert!(!pal.is_open());
    }
}
