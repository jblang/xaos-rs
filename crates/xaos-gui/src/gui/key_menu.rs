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
//! Menus that open in the middle of the window with a key, as in XaoS.
//!
//! The rows are numbered as there: `1` to `9`, then `0`, `A`, `B` and so on. Choosing one closes the
//! menu.

use egui::{Align, Align2, Event, Key, Layout, Vec2};
use xaos_core::filters::EdgeMode;
use xaos_core::fractal::PlaneTransform;
use xaos_core::nav::SessionController;
use xaos_core::palette::{InColorMode, OutColorMode, TrueColorMode};
use xaos_headless::i18n::Localizer;

use crate::commands::{Command, CommandRegistry};
use crate::gui::icons;
use crate::gui::menus::checkmark;
use crate::gui::registry::KeyMenu;
use crate::menu_layout::{item_state, MenuState};

/// What the popup shows: a menu, or one of the submenus for true color.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum Page {
    Menu(KeyMenu),
    OutsideTrueColor,
    InsideTrueColor,
}

#[derive(Clone, Debug, PartialEq)]
enum Action {
    Run(Command),
    Open(Page),
    Edge(EdgeMode),
    Outside(OutColorMode),
    OutsideTrueColor(TrueColorMode),
    Inside(InColorMode),
    InsideTrueColor(TrueColorMode),
}

#[derive(Clone, Debug)]
struct Row {
    label: String,
    checked: bool,
    enabled: bool,
    action: Action,
}

/// The key of a row, as in XaoS.
fn row_key(index: usize) -> char {
    match index {
        0..=8 => (b'1' + index as u8) as char,
        9 => '0',
        _ => (b'A' + (index - 10) as u8) as char,
    }
}

/// The row of a key, or `None` if it is neither a number nor a letter.
fn row_of_key(key: Key) -> Option<usize> {
    let mut name = key.name().chars();
    match (name.next()?, name.next()) {
        (digit @ '1'..='9', None) => Some(digit as usize - '1' as usize),
        ('0', None) => Some(9),
        (letter @ 'A'..='Z', None) => Some(letter as usize - 'A' as usize + 10),
        _ => None,
    }
}

impl Page {
    fn title(self, localizer: &Localizer) -> String {
        let (key, text) = match self {
            Self::Menu(menu) => menu.title(),
            Self::OutsideTrueColor => ("color-out-truecolor", "Out Truecolor"),
            Self::InsideTrueColor => ("color-in-truecolor", "In Truecolor"),
        };
        localizer.text_or(key, text)
    }

    fn parent(self) -> Option<Self> {
        match self {
            Self::Menu(_) => None,
            Self::OutsideTrueColor => Some(Self::Menu(KeyMenu::OutsideColoring)),
            Self::InsideTrueColor => Some(Self::Menu(KeyMenu::InsideColoring)),
        }
    }

    /// The rows in the order of XaoS. What it doesn't have comes last, or takes the place of
    /// something that is missing here, so that the others keep their keys.
    fn rows(
        self,
        commands: &CommandRegistry,
        localizer: &Localizer,
        session: &SessionController,
        state: &MenuState,
    ) -> Vec<Row> {
        let coloring = &session.state().palette.coloring;
        let row = |label: String, checked, action| Row {
            label,
            checked,
            enabled: true,
            action,
        };
        // Leaves out what this build or platform doesn't have.
        let command = |id: &str, name: Option<(&str, &str)>| {
            let spec = commands.get_by_id(id)?;
            let (key, text) = name.unwrap_or((&spec.label_key, &spec.default_label));
            let item = item_state(&spec.command, session, state);
            Some(Row {
                label: localizer.text_or(key, text).replace("...", "…"),
                checked: item.checked == Some(true),
                enabled: item.enabled,
                action: Action::Run(spec.command.clone()),
            })
        };
        match self {
            Self::Menu(KeyMenu::File) => [
                command("file.new", None),
                command("file.open", None),
                command("file.save-position", None),
                command("file.save-image", None),
                command("file.toggle-recording", Some(("menu-record", "Record"))),
                // XaoS has Replay here, which is part of Open.
                command("edit.copy-position-url", None),
                command("file.render-animation", None),
                command("file.render-image", None),
                command("file.random-example", None),
                command("file.quit", Some(("ui-quit-app", "Quit xaos-rs"))),
            ]
            .into_iter()
            .flatten()
            .collect(),
            Self::Menu(KeyMenu::Filters) => {
                let edge = |mode, suffix: &str| {
                    let config = &session.state().filters.edge;
                    let name = localizer.text_or("effects-edge", "Edge Detection");
                    Some(row(
                        name + suffix,
                        config.enabled && config.mode == mode,
                        Action::Edge(mode),
                    ))
                };
                [
                    edge(EdgeMode::Xaos1, ""),
                    edge(EdgeMode::Xaos2, " 2"),
                    command(
                        "filter.toggle-3d",
                        Some(("effects-threed", "Pseudo-3D Heightmap")),
                    ),
                    command(
                        "filter.toggle-starfield",
                        Some(("effects-starfield", "Starfield")),
                    ),
                    command(
                        "filter.toggle-stereogram",
                        Some(("effects-stereogram", "SIRDS Stereogram")),
                    ),
                    // In place of the interlace filter.
                    edge(EdgeMode::Sobel, " (Sobel)"),
                    command(
                        "filter.toggle-blur",
                        Some(("effects-motion-blur", "Motion Blur (Linear RGB)")),
                    ),
                    command("filter.toggle-emboss", Some(("effects-emboss", "Emboss"))),
                    // In place of the palette emulator.
                    command(
                        "filter.toggle-rotate",
                        Some(("effects-rotation", "Rotation")),
                    ),
                    command(
                        "filter.toggle-antialias",
                        Some(("effects-antialias", "Antialiasing (Settled)")),
                    ),
                    command(
                        "filter.reset-all",
                        Some(("menu-filters-off", "Turn Off All")),
                    ),
                ]
                .into_iter()
                .flatten()
                .collect()
            }
            Self::Menu(KeyMenu::OutsideColoring) => OutColorMode::ALL
                .into_iter()
                .map(|mode| {
                    let checked = coloring.out_mode == mode;
                    if mode == OutColorMode::TrueColor {
                        let page = Self::OutsideTrueColor;
                        row(page.title(localizer), checked, Action::Open(page))
                    } else {
                        row(mode.display_name().into(), checked, Action::Outside(mode))
                    }
                })
                .collect(),
            Self::Menu(KeyMenu::InsideColoring) => InColorMode::ALL
                .into_iter()
                .map(|mode| {
                    let checked = coloring.in_mode == mode;
                    if mode == InColorMode::TrueColor {
                        let page = Self::InsideTrueColor;
                        row(page.title(localizer), checked, Action::Open(page))
                    } else {
                        row(mode.display_name().into(), checked, Action::Inside(mode))
                    }
                })
                .collect(),
            Self::Menu(KeyMenu::Plane) => PlaneTransform::ALL
                .into_iter()
                .map(|plane| {
                    let checked = session.state().plane == plane;
                    let action = Action::Run(Command::SetPlane(plane));
                    row(plane.display_name().into(), checked, action)
                })
                .collect(),
            Self::OutsideTrueColor | Self::InsideTrueColor => TrueColorMode::ALL
                .into_iter()
                .map(|mode| {
                    let (active, action) = if self == Self::OutsideTrueColor {
                        let active = coloring.out_mode == OutColorMode::TrueColor
                            && coloring.out_tcolor == mode;
                        (active, Action::OutsideTrueColor(mode))
                    } else {
                        let active = coloring.in_mode == InColorMode::TrueColor
                            && coloring.in_tcolor == mode;
                        (active, Action::InsideTrueColor(mode))
                    };
                    row(mode.display_name().into(), active, action)
                })
                .collect(),
        }
    }
}

/// The popup, which shows one menu at a time.
#[derive(Default)]
pub struct KeyMenuPopup {
    page: Option<Page>,
    selected: Option<usize>,
    /// Keeps the click that opened the menu from closing it.
    just_opened: bool,
}

impl KeyMenuPopup {
    pub fn is_open(&self) -> bool {
        self.page.is_some()
    }

    pub fn open(&mut self, ctx: &egui::Context, menu: KeyMenu) {
        // The keys are for the menu now, not for a text field.
        ctx.memory_mut(|memory| {
            if let Some(focused) = memory.focused() {
                memory.surrender_focus(focused);
            }
        });
        self.go_to(Page::Menu(menu));
        self.just_opened = true;
    }

    pub fn close(&mut self) {
        self.page = None;
        self.selected = None;
    }

    fn go_to(&mut self, page: Page) {
        self.page = Some(page);
        self.selected = None;
    }

    /// Goes back to the menu of a submenu, or closes the popup.
    fn back(&mut self) {
        match self.page.and_then(Page::parent) {
            Some(parent) => self.go_to(parent),
            None => self.close(),
        }
    }

    /// Does what the row says and closes the menu. A command is returned, to be run by the caller.
    fn choose(&mut self, row: &Row, session: &mut SessionController) -> Option<Command> {
        if !row.enabled {
            return None;
        }
        if let Action::Open(page) = row.action {
            self.go_to(page);
            return None;
        }
        self.close();
        match &row.action {
            Action::Run(command) => return Some(command.clone()),
            Action::Open(_) => {}
            Action::Edge(mode) => {
                let mut filters = session.state().filters;
                filters.edge.enabled = !row.checked;
                filters.edge.mode = *mode;
                session.set_filters(filters);
            }
            Action::Outside(mode) => session.set_out_color_mode(*mode),
            Action::Inside(mode) => session.set_in_color_mode(*mode),
            Action::OutsideTrueColor(mode) => {
                let mut coloring = session.state().palette.coloring;
                coloring.out_mode = OutColorMode::TrueColor;
                coloring.out_tcolor = *mode;
                session.set_coloring(coloring);
            }
            Action::InsideTrueColor(mode) => {
                let mut coloring = session.state().palette.coloring;
                coloring.in_mode = InColorMode::TrueColor;
                coloring.in_tcolor = *mode;
                session.set_coloring(coloring);
            }
        }
        None
    }

    /// Handles the keys of this frame while the popup is open. The caller must not use them for
    /// anything else if it is still open or was before.
    pub fn handle_keys(
        &mut self,
        ctx: &egui::Context,
        commands: &CommandRegistry,
        localizer: &Localizer,
        session: &mut SessionController,
        state: &MenuState,
    ) -> Option<Command> {
        let pressed: Vec<(Key, bool)> = ctx.input_mut(|input| {
            let mut keys = Vec::new();
            input.events.retain(|event| match event {
                Event::Key {
                    key,
                    pressed: true,
                    repeat,
                    ..
                } => {
                    keys.push((*key, *repeat));
                    false
                }
                _ => true,
            });
            keys
        });
        for (key, repeat) in pressed {
            let Some(page) = self.page else { break };
            let rows = page.rows(commands, localizer, session, state);
            let chosen = match key {
                Key::ArrowDown => {
                    self.selected = Some(self.selected.map_or(0, |row| (row + 1) % rows.len()));
                    None
                }
                Key::ArrowUp => {
                    let last = rows.len() - 1;
                    let above = |row: usize| row.checked_sub(1).unwrap_or(last);
                    self.selected = Some(self.selected.map_or(last, above));
                    None
                }
                // The key that opened the menu may still be held, and must not choose a row.
                _ if repeat => None,
                Key::Escape => {
                    self.back();
                    None
                }
                Key::Enter => self.selected,
                _ => row_of_key(key),
            };
            if let Some(row) = chosen.and_then(|index| rows.get(index)) {
                let command = self.choose(row, session);
                if command.is_some() {
                    return command;
                }
            }
        }
        None
    }

    /// Draws the popup. Returns a command that was clicked.
    pub fn show(
        &mut self,
        ctx: &egui::Context,
        commands: &CommandRegistry,
        localizer: &Localizer,
        session: &mut SessionController,
        state: &MenuState,
    ) -> Option<Command> {
        let page = self.page?;
        let rows = page.rows(commands, localizer, session, state);
        let mut clicked = None;
        let title = page.title(localizer);
        let window = egui::Window::new(&title)
            .title_bar(false)
            .id(egui::Id::unique("key_menu"))
            .collapsible(false)
            .resizable(false)
            .anchor(Align2::CENTER_CENTER, Vec2::ZERO)
            .show(ctx, |ui| {
                ui.vertical_centered(|ui| ui.strong(&title));
                ui.separator();
                let height = (ctx.content_rect().height() - 80.0).max(120.0);
                egui::ScrollArea::vertical()
                    .max_height(height)
                    .show(ui, |ui| {
                        ui.with_layout(Layout::top_down_justified(Align::Min), |ui| {
                            for (index, row) in rows.iter().enumerate() {
                                let selected = self.selected == Some(index);
                                let key = row_key(index).to_string();
                                let text = (key, checkmark(row.checked), row.label.as_str());
                                let mut button = egui::Button::selectable(selected, text);
                                if matches!(row.action, Action::Open(_)) {
                                    button = button.right_text(icons::SUBMENU);
                                }
                                let response = ui.add_enabled(row.enabled, button);
                                if response.clicked() {
                                    clicked = Some(index);
                                }
                            }
                        });
                    });
            });
        let just_opened = std::mem::take(&mut self.just_opened);
        if let Some(row) = clicked.and_then(|index| rows.get(index)) {
            return self.choose(row, session);
        }
        // Closes when the button comes up, so that the same click can't zoom.
        let outside = window.is_some_and(|window| {
            ctx.input(|input| {
                input.pointer.any_released()
                    && input
                        .pointer
                        .interact_pos()
                        .is_some_and(|pos| !window.response.rect.contains(pos))
            })
        });
        if outside && !just_opened {
            self.close();
        }
        None
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::gui::test_frame;

    struct Fixture {
        ctx: egui::Context,
        popup: KeyMenuPopup,
        session: SessionController,
        commands: CommandRegistry,
        localizer: Localizer,
    }

    impl Fixture {
        fn new() -> Self {
            Self {
                ctx: egui::Context::default(),
                popup: KeyMenuPopup::default(),
                session: SessionController::new(),
                commands: CommandRegistry::with_defaults(),
                localizer: Localizer::for_locale("en-US"),
            }
        }

        /// Sends a key press, and its release unless the key is held. `egui` recognizes the
        /// repetitions of a held key by the missing release.
        fn press(&mut self, key: Key, hold: bool) -> Option<Command> {
            let event = |pressed| Event::Key {
                key,
                physical_key: None,
                pressed,
                repeat: false,
                modifiers: egui::Modifiers::NONE,
            };
            let mut events = vec![event(true)];
            if !hold {
                events.push(event(false));
            }
            let input = egui::RawInput {
                events,
                ..Default::default()
            };
            let mut command = None;
            let state = MenuState::default();
            test_frame(&self.ctx.clone(), input, |ui| {
                command = command.take().or(self.popup.handle_keys(
                    ui.ctx(),
                    &self.commands,
                    &self.localizer,
                    &mut self.session,
                    &state,
                ));
                let _ = self.popup.show(
                    ui.ctx(),
                    &self.commands,
                    &self.localizer,
                    &mut self.session,
                    &state,
                );
            });
            command
        }

        fn choose(&mut self, menu: KeyMenu, keys: &[Key]) -> Option<Command> {
            self.popup.open(&self.ctx.clone(), menu);
            keys.iter().fold(None, |_, key| self.press(*key, false))
        }

        fn labels(&self, page: Page) -> Vec<String> {
            let state = MenuState::default();
            page.rows(&self.commands, &self.localizer, &self.session, &state)
                .into_iter()
                .enumerate()
                .map(|(index, row)| format!("{} {}", row_key(index), row.label))
                .collect()
        }
    }

    #[test]
    fn rows_have_the_keys_of_xaos() {
        let fixture = Fixture::new();
        let keys: String = (0..14).map(row_key).collect();
        assert_eq!(keys, "1234567890ABCD");
        for (index, key) in [(0, Key::Num1), (9, Key::Num0), (10, Key::A), (13, Key::D)] {
            assert_eq!(row_of_key(key), Some(index));
        }
        assert_eq!(row_of_key(Key::F1), None);

        assert_eq!(
            fixture.labels(Page::Menu(KeyMenu::Filters)),
            [
                "1 Edge Detection",
                "2 Edge Detection 2",
                "3 Pseudo-3D Heightmap",
                "4 Starfield",
                "5 SIRDS Stereogram",
                "6 Edge Detection (Sobel)",
                "7 Motion Blur (Linear RGB)",
                "8 Emboss",
                "9 Rotation",
                "0 Antialiasing (Settled)",
                "A Turn Off All",
            ]
        );
        let outside = fixture.labels(Page::Menu(KeyMenu::OutsideColoring));
        assert_eq!(outside[9], "0 Smooth");
        assert_eq!(outside[11], "B Out Truecolor");
        assert_eq!(
            fixture.labels(Page::Menu(KeyMenu::InsideColoring))[10],
            "A In Truecolor"
        );
        assert_eq!(
            fixture.labels(Page::Menu(KeyMenu::Plane)).len(),
            PlaneTransform::ALL.len()
        );
    }

    #[test]
    fn keys_choose_and_close() {
        let mut fixture = Fixture::new();
        assert_eq!(
            fixture.choose(KeyMenu::Plane, &[Key::Num4]),
            Some(Command::SetPlane(PlaneTransform::Lambda))
        );
        assert!(!fixture.popup.is_open());
        assert_eq!(
            fixture.choose(KeyMenu::File, &[Key::ArrowDown, Key::Enter]),
            Some(Command::New)
        );

        fixture.choose(KeyMenu::OutsideColoring, &[Key::Num7]);
        let coloring = |fixture: &Fixture| fixture.session.state().palette.coloring;
        assert_eq!(coloring(&fixture).out_mode, OutColorMode::Biomorphs);
        fixture.choose(KeyMenu::InsideColoring, &[Key::A, Key::Num4]);
        assert_eq!(coloring(&fixture).in_mode, InColorMode::TrueColor);
        assert_eq!(coloring(&fixture).in_tcolor, TrueColorMode::Hsv);
        assert!(!fixture.popup.is_open());
    }

    #[test]
    fn the_edge_filters_replace_each_other() {
        let mut fixture = Fixture::new();
        let edge = |fixture: &Fixture| {
            let edge = fixture.session.state().filters.edge;
            (edge.enabled, edge.mode)
        };
        fixture.choose(KeyMenu::Filters, &[Key::Num1]);
        assert_eq!(edge(&fixture), (true, EdgeMode::Xaos1));
        fixture.choose(KeyMenu::Filters, &[Key::Num2]);
        assert_eq!(edge(&fixture), (true, EdgeMode::Xaos2));
        fixture.choose(KeyMenu::Filters, &[Key::Num2]);
        assert!(!edge(&fixture).0);
    }

    #[test]
    fn held_keys_choose_nothing_and_escape_goes_back() {
        let mut fixture = Fixture::new();
        // C opens the menu and is still down.
        fixture.press(Key::C, true);
        fixture.choose(KeyMenu::OutsideColoring, &[]);
        fixture.press(Key::C, true);
        assert!(fixture.popup.is_open());
        fixture.press(Key::B, false);
        assert_eq!(fixture.popup.page, Some(Page::OutsideTrueColor));
        fixture.press(Key::Escape, false);
        assert_eq!(
            fixture.popup.page,
            Some(Page::Menu(KeyMenu::OutsideColoring))
        );
        // A key without a row leaves it open.
        fixture.press(Key::Z, false);
        assert!(fixture.popup.is_open());
        fixture.press(Key::Escape, false);
        assert!(!fixture.popup.is_open());
    }
}
