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

//! Shows the menus of [`crate::menu_layout`] (`muda` on macOS, drawn by `egui` elsewhere)
//! and the keyboard-navigable fuzzy Command Palette (`Cmd/Ctrl+K`).

use std::sync::mpsc;

use egui::{Align, Align2, Color32, CornerRadius, Key, Layout, RichText, Vec2};
#[cfg(target_os = "macos")]
use muda::accelerator::{Accelerator, Code, Modifiers as MudaMods};

use crate::commands::{Command, CommandRegistry};
#[cfg(target_os = "macos")]
use crate::commands::{KeyCode, Shortcut};
use crate::menu_layout::{item_state, menus, ItemState, MenuItem, MenuState};
#[cfg(target_os = "macos")]
use crate::menu_layout::{MenuRole, SystemItem};
use xaos_core::nav::SessionController;
use xaos_headless::i18n::Localizer;
use xaos_headless::tutorials::{Tutorial, TutorialMenuEntry, TUTORIAL_MENU_GROUPS};

/// Converts a [`Shortcut`] to a native `muda` accelerator.
///
/// Plain keys, also with Shift, return `None`, so that the menu bar never takes them away from a
/// text field.
#[cfg(target_os = "macos")]
pub fn shortcut_to_muda_accelerator(sc: Shortcut) -> Option<Accelerator> {
    if sc.could_be_typed() {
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
        KeyCode::F1 => Code::F1,
        KeyCode::F11 => Code::F11,
        _ => return None,
    };

    let mut mods = MudaMods::empty();
    if sc.modifiers.primary {
        mods |= MudaMods::SUPER;
    }
    if sc.modifiers.shift {
        mods |= MudaMods::SHIFT;
    }
    if sc.modifiers.alt {
        mods |= MudaMods::ALT;
    }

    Some(Accelerator::new(Some(mods), code))
}

/// Shows the menu bar, with `muda` on the Mac and with `egui` elsewhere.
pub struct MenuBarController {
    native_active: bool,
    rx: Option<mpsc::Receiver<String>>,
    #[cfg(target_os = "macos")]
    native: NativeMenu,
}

/// An item of the native menu that follows the state of the application.
#[cfg(target_os = "macos")]
enum NativeItem {
    Plain(muda::MenuItem),
    Switch(muda::CheckMenuItem),
}

#[cfg(target_os = "macos")]
impl NativeItem {
    fn set_state(&self, state: ItemState) {
        match self {
            Self::Plain(item) => {
                if item.is_enabled() != state.enabled {
                    item.set_enabled(state.enabled);
                }
            }
            Self::Switch(item) => {
                if item.is_enabled() != state.enabled {
                    item.set_enabled(state.enabled);
                }
                // A click also changes the checkmark, whether or not the command did anything.
                let checked = state.checked.unwrap_or(false);
                if item.is_checked() != checked {
                    item.set_checked(checked);
                }
            }
        }
    }
}

#[cfg(target_os = "macos")]
struct NativeMenu {
    menu: muda::Menu,
    items: Vec<(Command, NativeItem)>,
    help: Option<muda::Submenu>,
}

#[cfg(target_os = "macos")]
impl NativeMenu {
    /// Puts the menus into the menu bar of the Mac.
    fn install(&self) {
        self.menu.init_for_nsapp();
        // The Mac adds a search field to Help. The Window menu isn't registered in the same way: the
        // Mac would add "Remove Window from Set", which does nothing here, along with its items for
        // arranging windows.
        if let Some(help) = &self.help {
            help.set_as_help_menu_for_nsapp();
        }
    }
}

#[cfg(target_os = "macos")]
fn native_system_item(item: SystemItem, localizer: &Localizer) -> muda::PredefinedMenuItem {
    use muda::PredefinedMenuItem;
    let (key, text) = item.label();
    let label = localizer.text_or(key, text);
    let label = Some(label.as_str());
    match item {
        SystemItem::Hide => PredefinedMenuItem::hide(label),
        SystemItem::HideOthers => PredefinedMenuItem::hide_others(label),
        SystemItem::ShowAll => PredefinedMenuItem::show_all(label),
        SystemItem::Minimize => PredefinedMenuItem::minimize(label),
        SystemItem::Zoom => PredefinedMenuItem::maximize(label),
    }
}

#[cfg(target_os = "macos")]
fn native_tutorials_menu(localizer: &Localizer) -> muda::Submenu {
    use muda::{MenuItem, PredefinedMenuItem, Submenu};
    let tutorials = Submenu::new(localizer.text_or("menu-tutorials", "Tutorials"), true);
    for group in TUTORIAL_MENU_GROUPS {
        let key = format!("tutorial-group-{}", group.id);
        let submenu = Submenu::new(localizer.text_or(&key, group.title), true);
        for entry in group.items {
            match *entry {
                TutorialMenuEntry::Separator => {
                    let _ = submenu.append(&PredefinedMenuItem::separator());
                }
                TutorialMenuEntry::Item(Tutorial { id, title, .. }) => {
                    let label = localizer.text_or(&format!("tutorial-item-{id}"), title);
                    let id = format!("help.tutorial.{id}");
                    let _ = submenu.append(&MenuItem::with_id(id, label, true, None));
                }
            }
        }
        let _ = tutorials.append(&submenu);
    }
    tutorials
}

#[cfg(target_os = "macos")]
fn build_native_menu(commands: &CommandRegistry, localizer: &Localizer) -> NativeMenu {
    use muda::{CheckMenuItem, PredefinedMenuItem, Submenu};

    // Only switches have a checkmark, and which commands are switches never changes.
    let (session, state) = (SessionController::new(), MenuState::default());
    let mut native = NativeMenu {
        menu: muda::Menu::new(),
        items: Vec::new(),
        help: None,
    };
    for menu in menus(commands.platform()) {
        let submenu = Submenu::new(menu.localized_title(localizer), true);
        for item in menu.available(commands, localizer) {
            let _ = match item {
                MenuItem::Command { spec, label } => {
                    let accelerator = spec.shortcut.and_then(shortcut_to_muda_accelerator);
                    let state = item_state(&spec.command, &session, &state);
                    let (added, item) = if let Some(checked) = state.checked {
                        let item = CheckMenuItem::with_id(
                            &spec.id,
                            label,
                            state.enabled,
                            checked,
                            accelerator,
                        );
                        (submenu.append(&item), NativeItem::Switch(item))
                    } else {
                        let item =
                            muda::MenuItem::with_id(&spec.id, label, state.enabled, accelerator);
                        (submenu.append(&item), NativeItem::Plain(item))
                    };
                    native.items.push((spec.command.clone(), item));
                    added
                }
                MenuItem::Separator => submenu.append(&PredefinedMenuItem::separator()),
                MenuItem::Tutorials => submenu.append(&native_tutorials_menu(localizer)),
                MenuItem::System(item) => submenu.append(&native_system_item(item, localizer)),
            };
        }
        let _ = native.menu.append(&submenu);
        match menu.role {
            MenuRole::Help => native.help = Some(submenu),
            MenuRole::Application | MenuRole::Other => {}
        }
    }
    native
}

/// Space at the left of a drawn menu item, with a checkmark if `checked`.
pub(crate) fn checkmark(checked: bool) -> egui::Atom<'static> {
    egui::Atom::paint(Vec2::splat(12.0), move |ui, args| {
        if checked {
            let rect = args.rect.shrink(2.0);
            let points = [(0.0, 0.55), (0.35, 0.9), (1.0, 0.1)]
                .map(|(x, y)| rect.min + rect.size() * Vec2::new(x, y));
            let stroke = egui::Stroke::new(1.5, args.fallback_text_color);
            ui.painter().line(points.to_vec(), stroke);
        }
    })
}

/// Draws the tutorials and returns the command of the one that was clicked.
fn show_tutorials_menu(ui: &mut egui::Ui, localizer: &Localizer) -> Option<Command> {
    let mut triggered = None;
    for group in TUTORIAL_MENU_GROUPS {
        let key = format!("tutorial-group-{}", group.id);
        ui.menu_button(localizer.text_or(&key, group.title), |ui| {
            for entry in group.items {
                match *entry {
                    TutorialMenuEntry::Separator => {
                        ui.separator();
                    }
                    TutorialMenuEntry::Item(Tutorial { id, title, .. }) => {
                        let label = localizer.text_or(&format!("tutorial-item-{id}"), title);
                        if ui.button(label).clicked() {
                            triggered = Some(Command::PlayTutorial(id.to_string()));
                            ui.close();
                        }
                    }
                }
            }
        });
    }
    triggered
}

impl MenuBarController {
    pub fn new(commands: &CommandRegistry, localizer: &Localizer, egui_ctx: &egui::Context) -> Self {
        #[cfg(target_os = "macos")]
        {
            use muda::MenuEvent;

            let native = build_native_menu(commands, localizer);
            native.install();

            let (tx, rx) = mpsc::channel::<String>();
            let ctx_cb = egui_ctx.clone();
            MenuEvent::set_event_handler(Some(move |event: muda::MenuEvent| {
                let _ = tx.send(event.id().0.clone());
                ctx_cb.request_repaint();
            }));

            Self {
                native_active: true,
                rx: Some(rx),
                native,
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
            self.native = build_native_menu(commands, localizer);
            self.native.install();
        }
        #[cfg(not(target_os = "macos"))]
        {
            let _ = (commands, localizer);
        }
    }

    /// Updates the checkmarks and disabled items of the native menu. The drawn one looks at the
    /// state while it is open.
    pub fn update_native(&self, session: &SessionController, state: &MenuState) {
        #[cfg(target_os = "macos")]
        for (command, item) in &self.native.items {
            item.set_state(item_state(command, session, state));
        }
        #[cfg(not(target_os = "macos"))]
        {
            let _ = (session, state);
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

    /// Draws the menu bar where there is no native one, except in Zen Mode.
    pub fn show_fallback_menu_bar(
        &self,
        ui: &mut egui::Ui,
        commands: &CommandRegistry,
        localizer: &Localizer,
        session: &SessionController,
        state: &MenuState,
    ) -> Option<Command> {
        if self.native_active || state.zen {
            return None;
        }
        let mut triggered = None;
        egui::Panel::top("studio_fallback_menu").show(ui, |ui| {
            egui::MenuBar::new().ui(ui, |ui| {
                triggered = show_drawn_menus(ui, commands, localizer, session, state);
            });
        });
        triggered
    }
}

fn show_drawn_menus(
    ui: &mut egui::Ui,
    commands: &CommandRegistry,
    localizer: &Localizer,
    session: &SessionController,
    state: &MenuState,
) -> Option<Command> {
    let mut triggered = None;
    for menu in menus(commands.platform()) {
        ui.menu_button(menu.localized_title(localizer), |ui| {
            let items = menu.available(commands, localizer);
            let state_of = |command: &Command| item_state(command, session, state);
            // The labels line up if any of them can have a checkmark.
            let has_switches = items.iter().any(|item| {
                matches!(item, MenuItem::Command { spec, .. }
                    if state_of(&spec.command).checked.is_some())
            });
            for item in items {
                match item {
                    MenuItem::Command { spec, label } => {
                        let ItemState { enabled, checked } = state_of(&spec.command);
                        let button = if has_switches {
                            egui::Button::new((checkmark(checked == Some(true)), label))
                        } else {
                            egui::Button::new(label)
                        };
                        let shortcut = spec.shortcut.map(|s| s.display_label());
                        let button = button.shortcut_text(shortcut.unwrap_or_default());
                        if ui.add_enabled(enabled, button).clicked() {
                            triggered = Some(spec.command.clone());
                            ui.close();
                        }
                    }
                    MenuItem::Separator => {
                        ui.separator();
                    }
                    MenuItem::Tutorials => {
                        let title = localizer.text_or("menu-tutorials", "Tutorials");
                        ui.menu_button(title, |ui| {
                            if let Some(command) = show_tutorials_menu(ui, localizer) {
                                triggered = Some(command);
                            }
                        });
                    }
                    // The Mac has a native menu.
                    MenuItem::System(_) => {}
                }
            }
        });
    }
    triggered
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

    #[cfg(target_os = "macos")]
    #[test]
    fn muda_accelerator_excludes_single_key_shortcuts_and_maps_modifiers() {
        assert!(shortcut_to_muda_accelerator(Shortcut::single(KeyCode::Tab)).is_none());
        assert!(shortcut_to_muda_accelerator(Shortcut::single(KeyCode::char('R'))).is_none());
        assert!(shortcut_to_muda_accelerator(Shortcut::single(KeyCode::char('F'))).is_none());
        assert!(shortcut_to_muda_accelerator(Shortcut::single(KeyCode::Space)).is_none());
        // Otherwise the menu would take a capital letter away from a text field.
        assert!(shortcut_to_muda_accelerator(Shortcut::shift(KeyCode::char('C'))).is_none());

        assert!(shortcut_to_muda_accelerator(Shortcut::single(KeyCode::F11)).is_some());
        assert!(shortcut_to_muda_accelerator(Shortcut::primary(KeyCode::char('K'))).is_some());
        assert!(
            shortcut_to_muda_accelerator(Shortcut::primary_shift(KeyCode::char('C'))).is_some()
        );
        assert!(shortcut_to_muda_accelerator(Shortcut::primary(KeyCode::Slash)).is_some());
    }

    /// The menus of Windows and Linux are drawn the same way on every system.
    #[test]
    fn drawn_menus_open_and_return_the_clicked_command() {
        use crate::commands::Platform;
        let commands = CommandRegistry::for_platform(Platform::WindowsLinux);
        let localizer = Localizer::for_locale("en-US");
        let click = |script_running| {
            let ctx = egui::Context::default();
            let session = SessionController::new();
            let state = MenuState {
                script_running,
                ..Default::default()
            };
            let mut seen = Vec::new();
            let mut time = 0.0;
            let mut frame = |events| {
                time += 0.1;
                let input = egui::RawInput {
                    screen_rect: Some(egui::Rect::from_min_size(
                        egui::Pos2::ZERO,
                        egui::vec2(900.0, 700.0),
                    )),
                    time: Some(time),
                    events,
                    ..Default::default()
                };
                let mut clicked = None;
                crate::gui::test_frame(&ctx, input, |ui| {
                    egui::MenuBar::new().ui(ui, |ui| {
                        clicked =
                            show_drawn_menus(ui, &commands, &localizer, &session, &state);
                    });
                });
                seen.extend(clicked);
            };
            let mut click = |x, y| {
                let pos = egui::pos2(x, y);
                let press = |pressed| egui::Event::PointerButton {
                    pos,
                    button: egui::PointerButton::Primary,
                    pressed,
                    modifiers: egui::Modifiers::NONE,
                };
                frame(vec![egui::Event::PointerMoved(pos)]);
                frame(vec![press(true)]);
                frame(vec![press(false)]);
                frame(vec![]);
            };
            // Opens the View menu, looks for an item at each height, and closes the menu again.
            for y in (30..400).step_by(8) {
                click(100.0, 10.0);
                click(130.0, y as f32);
                click(880.0, 690.0);
            }
            seen
        };
        let at_rest = click(false);
        assert!(at_rest.contains(&Command::ResetView), "{at_rest:?}");
        assert!(at_rest.contains(&Command::ToggleHud), "{at_rest:?}");
        let with_script = click(true);
        assert!(!with_script.contains(&Command::ResetView));
        assert!(with_script.contains(&Command::ToggleHud));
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
