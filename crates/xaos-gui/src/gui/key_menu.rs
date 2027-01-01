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
//! menu. Formulas, planes and coloring modes are cards with previews, the other menus are lists.

use std::collections::HashMap;

use egui::{
    Align, Align2, Color32, CornerRadius, Event, FontId, Key, Layout, Rect, Response, Vec2,
};
use xaos_core::filters::EdgeMode;
use xaos_core::fractal::PlaneTransform;
use xaos_core::nav::SessionController;
use xaos_headless::bundled_assets::BUNDLED_EXAMPLES;
use xaos_headless::i18n::Localizer;

use crate::commands::{Command, CommandRegistry};
use crate::gui::coloring::ColoringChoice;
use crate::gui::inspector::example_gallery::ExampleGallery;
use crate::gui::inspector::formula_gallery::{Card, FormulaGallery};
use crate::gui::inspector::scene_gallery::{
    formula_scene, plane_scene, still_scene, text_height, thumbnail_card, thumbnail_size, ChoiceGallery,
    ASPECT_RATIO, CARD_SPACING,
};
use crate::gui::inspector::SavedFormulas;
use crate::gui::menus::checkmark;
use crate::gui::registry::KeyMenu;
use crate::gui::theme::CONTROL_SIZE;
use crate::menu_layout::{item_state, MenuState};

/// How wide a card is, unless not even two of them fit beside each other.
const CARD_WIDTH: f32 = 160.0;
/// Space around a popup.
const MARGIN: Vec2 = Vec2::splat(24.0);

#[derive(Clone, Debug, PartialEq)]
enum Action {
    Run(Command),
    Formula(Box<Card>),
    Edge(EdgeMode),
    Coloring(ColoringChoice),
    /// A bundled example, by position.
    Example(usize),
}

#[derive(Clone, Debug)]
struct Row {
    key: Option<char>,
    label: String,
    checked: bool,
    enabled: bool,
    action: Action,
}

impl Action {
    /// Makes the choice of a card in `session`, which is only for its thumbnail.
    fn preview(&self, session: &mut SessionController) {
        match self {
            Self::Run(Command::SetPlane(plane)) => session.set_plane(*plane),
            Self::Coloring(choice) => choice.choose(session),
            Self::Formula(card) => card.apply(session),
            Self::Run(_) | Self::Edge(_) | Self::Example(_) => {}
        }
    }
}

/// How the cards of a menu are laid out.
#[derive(Clone, Copy, Debug, PartialEq)]
struct CardLayout {
    columns: usize,
    /// Rows in sight. The others need scrolling.
    rows: usize,
    width: f32,
    /// The height of a card.
    height: f32,
}

impl CardLayout {
    /// Fits as many whole columns and rows as possible into `space`. If there is room for all
    /// cards, it balances the columns and rows instead. A `subtitle` needs another line of text.
    fn new(count: usize, space: Vec2, subtitle: bool) -> Self {
        let count = count.max(1);
        let gap = CARD_SPACING.x;
        let width = CARD_WIDTH.min((space.x - gap) / 2.0).floor().max(1.0);
        let most_columns = (((space.x + gap) / (width + gap)) as usize).max(1);
        let height = row_height(width, subtitle);
        let row = height + CARD_SPACING.y;
        let most_rows = (((space.y + CARD_SPACING.y) / row) as usize).max(1);
        let columns = (1..=most_columns.min(count))
            .filter(|columns| count.div_ceil(*columns) <= most_rows)
            .min_by(|a, b| imbalance(count, *a).total_cmp(&imbalance(count, *b)))
            .unwrap_or(most_columns);
        Self {
            columns,
            rows: count.div_ceil(columns).min(most_rows),
            width,
            height,
        }
    }

    /// The size of what is in sight.
    fn size(self) -> Vec2 {
        let (columns, rows) = (self.columns as f32, self.rows as f32);
        let card = Vec2::new(self.width, self.height);
        (card + CARD_SPACING) * Vec2::new(columns, rows) - CARD_SPACING
    }
}

/// How far a grid with all cards is from a good shape: four columns for three rows, and few empty
/// places in the last row.
fn imbalance(count: usize, columns: usize) -> f32 {
    let rows = count.div_ceil(columns);
    let shape = columns as f32 / rows as f32 / (4.0 / 3.0);
    let empty = (columns * rows - count) as f32 / count as f32;
    shape.ln().abs() + 2.0 * empty
}

fn row_height(card_width: f32, subtitle: bool) -> f32 {
    card_width / ASPECT_RATIO + text_height(subtitle)
}

/// The space for the cards of a popup: `free`, the part of the window that nothing covers, or in a
/// direction in which that is too small for two columns or a row, the `window`. `around` is what
/// the popup needs besides the cards.
fn card_space(free: Vec2, window: Vec2, around: Vec2) -> Vec2 {
    let least = Vec2::new(
        2.0 * CARD_WIDTH + CARD_SPACING.x,
        row_height(CARD_WIDTH, true),
    );
    let (free, window) = (free - around, window - around);
    Vec2::new(
        if free.x >= least.x { free.x } else { window.x },
        if free.y >= least.y { free.y } else { window.y },
    )
}

/// How far the popup has to move from the middle of the `window` to the middle of `free`, the part
/// that nothing covers. In a direction in which it doesn't fit there, it stays in the middle.
fn offset_into(free: Rect, window: Rect, popup: Vec2) -> Vec2 {
    let offset = free.center() - window.center();
    let fits = |popup: f32, free: f32| popup <= free;
    Vec2::new(
        if fits(popup.x, free.width()) {
            offset.x
        } else {
            0.0
        },
        if fits(popup.y, free.height()) {
            offset.y
        } else {
            0.0
        },
    )
}

/// The key of a row, as in XaoS. After `Z` there are none left.
pub(crate) fn row_key(index: usize) -> Option<char> {
    "1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ".chars().nth(index)
}

/// The number or letter of a key.
fn char_of_key(key: Key) -> Option<char> {
    let mut name = key.name().chars();
    match (name.next()?, name.next()) {
        (char @ ('0'..='9' | 'A'..='Z'), None) => Some(char),
        _ => None,
    }
}

fn menu_title(menu: KeyMenu, localizer: &Localizer) -> String {
    let (key, text) = menu.title();
    localizer.text_or(key, text)
}

impl KeyMenu {
    /// Whether the choices are cards with previews.
    fn has_previews(self) -> bool {
        !matches!(self, KeyMenu::File | KeyMenu::Filters)
    }

    /// Whether the menu has a search field.
    fn has_search(self) -> bool {
        matches!(self, KeyMenu::Formula | KeyMenu::Examples)
    }

    /// Whether the choices are the coloring modes of one side.
    fn is_coloring(self) -> bool {
        matches!(self, KeyMenu::OutsideColoring | KeyMenu::InsideColoring)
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
            key: None,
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
                key: None,
                label: localizer.text_or(key, text).replace("...", "…"),
                checked: item.checked == Some(true),
                enabled: item.enabled,
                action: Action::Run(spec.command.clone()),
            })
        };
        let mut rows: Vec<Row> = match self {
            // Their galleries have them.
            Self::Formula | Self::Examples => Vec::new(),
            KeyMenu::File => [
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
            KeyMenu::Filters => {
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
            KeyMenu::OutsideColoring | KeyMenu::InsideColoring => {
                let (choices, active) = if self == Self::OutsideColoring {
                    let active = ColoringChoice::active_outside(coloring);
                    (ColoringChoice::outside(), active)
                } else {
                    let active = ColoringChoice::active_inside(coloring);
                    (ColoringChoice::inside(), active)
                };
                choices
                    .into_iter()
                    .map(|choice| {
                        let action = Action::Coloring(choice);
                        row(choice.label(), choice == active, action)
                    })
                    .collect()
            }
            KeyMenu::Plane => PlaneTransform::ALL
                .into_iter()
                .map(|plane| {
                    let checked = session.state().plane == plane;
                    let action = Action::Run(Command::SetPlane(plane));
                    row(plane.display_name().into(), checked, action)
                })
                .collect(),
        };
        for (index, row) in rows.iter_mut().enumerate() {
            row.key = row_key(index);
        }
        rows
    }
}

/// Identifies the thumbnail of a choice, whatever the filter leaves out.
fn preview_id(page: KeyMenu, label: &str) -> String {
    format!("{page:?} {label}")
}

/// Draws the key of a card into the corner of its thumbnail.
fn draw_key(ui: &egui::Ui, card: &Response, key: char) {
    let badge = Rect::from_min_size(card.rect.min + Vec2::splat(4.0), Vec2::splat(18.0));
    let painter = ui.painter();
    painter.rect_filled(badge, CornerRadius::same(3), Color32::from_black_alpha(190));
    painter.text(
        badge.center(),
        Align2::CENTER_CENTER,
        key,
        FontId::proportional(CONTROL_SIZE),
        Color32::WHITE,
    );
}

/// The popup, which shows one menu at a time.
#[derive(Default)]
pub struct KeyMenuPopup {
    page: Option<KeyMenu>,
    formulas: FormulaGallery,
    examples: ExampleGallery,
    /// The example that was chosen, until the application takes it.
    chosen_example: Option<usize>,
    /// Shows only the coloring modes with true color, or only the others.
    true_color: Option<bool>,
    selected: Option<usize>,
    /// The arrow keys moved the selection, which may be out of sight.
    moved: bool,
    /// Cards in a row, or 1 in a list. The arrow keys need it.
    columns: usize,
    previews: ChoiceGallery,
    planes: ChoiceGallery,
    formula_previews: ChoiceGallery,
    /// The height of what is above the cards of each menu, when it was last drawn.
    header_heights: HashMap<KeyMenu, f32>,
    /// Keeps the click that opened the menu from closing it.
    just_opened: bool,
}

impl KeyMenuPopup {
    pub fn new(saved: SavedFormulas) -> Self {
        Self {
            formulas: FormulaGallery::new(saved),
            ..Default::default()
        }
    }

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
        self.formulas.reset();
        self.examples.reset();
        self.previews.open();
        self.planes.open();
        self.formula_previews.open();
        self.true_color = None;
        self.go_to(menu);
        self.just_opened = true;
    }

    /// The example that was chosen in this frame, by position.
    pub fn take_example(&mut self) -> Option<usize> {
        self.chosen_example.take()
    }

    pub fn close(&mut self) {
        self.page = None;
        self.selected = None;
    }

    fn go_to(&mut self, page: KeyMenu) {
        self.page = Some(page);
        self.selected = None;
        self.columns = 1;
    }

    /// The row that an arrow key selects among `count`. The ends are connected.
    fn neighbor(&self, key: Key, count: usize) -> Option<usize> {
        let columns = self.columns.max(1);
        let last = count.checked_sub(1)?;
        let Some(row) = self.selected else {
            return Some(match key {
                Key::ArrowDown | Key::ArrowRight => 0,
                _ => last,
            });
        };
        Some(match key {
            Key::ArrowDown if row + columns <= last => row + columns,
            Key::ArrowDown => row % columns,
            Key::ArrowUp if row >= columns => row - columns,
            Key::ArrowUp => row + (last - row) / columns * columns,
            Key::ArrowRight if columns > 1 => (row + 1) % count,
            Key::ArrowLeft if columns > 1 => row.checked_sub(1).unwrap_or(last),
            _ => row,
        })
    }

    /// The rows of a menu, and how many there are without a search or filter.
    fn rows(
        &self,
        page: KeyMenu,
        commands: &CommandRegistry,
        localizer: &Localizer,
        session: &SessionController,
        state: &MenuState,
    ) -> (Vec<Row>, usize) {
        if page == KeyMenu::Examples {
            let enabled = item_state(&Command::OpenRandomExample, session, state).enabled;
            // There are too many for keys.
            let row = |index: usize| Row {
                key: None,
                label: BUNDLED_EXAMPLES[index].title.to_string(),
                checked: false,
                enabled,
                action: Action::Example(index),
            };
            let rows = self.examples.matches().map(row).collect();
            return (rows, BUNDLED_EXAMPLES.len());
        }
        if page != KeyMenu::Formula {
            let mut rows = page.rows(commands, localizer, session, state);
            let count = rows.len();
            if let Some(true_color) = self.true_color {
                rows.retain(|row| match row.action {
                    Action::Coloring(choice) => choice.is_true_color() == true_color,
                    _ => true,
                });
            }
            return (rows, count);
        }
        let enabled = item_state(&Command::SetUserFormula, session, state).enabled;
        let (cards, count) = self.formulas.cards(session);
        let row = |card: Card| Row {
            key: card.key,
            label: card.label(),
            checked: card.selected,
            enabled,
            action: Action::Formula(Box::new(card)),
        };
        (cards.into_iter().map(row).collect(), count)
    }

    /// Does what the row says and closes the menu. A command is returned, to be run by the caller.
    fn choose(&mut self, row: &Row, session: &mut SessionController) -> Option<Command> {
        if !row.enabled {
            return None;
        }
        self.close();
        match &row.action {
            Action::Run(command) => return Some(command.clone()),
            Action::Formula(card) => self.formulas.choose(card, session),
            Action::Edge(mode) => {
                let mut filters = session.state().filters;
                filters.edge.enabled = !row.checked;
                filters.edge.mode = *mode;
                session.set_filters(filters);
            }
            Action::Coloring(choice) => choice.choose(session),
            Action::Example(index) => self.chosen_example = Some(*index),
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
        // The keys are for the search field or the menu of a card.
        if ctx.text_edit_focused() || egui::Popup::is_any_open(ctx) {
            return None;
        }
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
            let (rows, _) = self.rows(page, commands, localizer, session, state);
            let chosen = match key {
                Key::ArrowDown | Key::ArrowUp | Key::ArrowLeft | Key::ArrowRight => {
                    self.selected = self.neighbor(key, rows.len());
                    self.moved = true;
                    None
                }
                // The key that opened the menu may still be held, and must not choose a row.
                _ if repeat => None,
                Key::Escape => {
                    self.close();
                    None
                }
                Key::Enter => self.selected,
                Key::Slash if page.has_search() => {
                    if page == KeyMenu::Formula {
                        self.formulas.focus_search();
                    } else {
                        self.examples.focus_search();
                    }
                    None
                }
                _ => char_of_key(key)
                    .and_then(|key| rows.iter().position(|row| row.key == Some(key))),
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

    /// The buttons that leave only some of the coloring modes. Returns whether one was clicked.
    fn show_color_filter(&mut self, ui: &mut egui::Ui, localizer: &Localizer) -> bool {
        let mut changed = false;
        ui.horizontal_wrapped(|ui| {
            for (filter, key, text) in [
                (None, "formula-category-all", "All"),
                (Some(false), "menu-palette", "Palette"),
                (Some(true), "color-truecolor", "Truecolor"),
            ] {
                let text = localizer.text_or(key, text);
                changed |= ui
                    .selectable_value(&mut self.true_color, filter, text)
                    .changed();
            }
        });
        changed
    }

    /// Draws the rows as a list and returns the one that was clicked.
    fn show_list(&mut self, ui: &mut egui::Ui, rows: &[Row]) -> Option<usize> {
        self.columns = 1;
        let mut clicked = None;
        ui.with_layout(Layout::top_down_justified(Align::Min), |ui| {
            for (index, row) in rows.iter().enumerate() {
                let selected = self.selected == Some(index);
                let key = row.key.map(String::from).unwrap_or_default();
                let text = (key, checkmark(row.checked), row.label.as_str());
                let button = egui::Button::selectable(selected, text);
                let response = ui.add_enabled(row.enabled, button);
                if selected && self.moved {
                    response.scroll_to_me(None);
                }
                if response.clicked() {
                    clicked = Some(index);
                }
            }
        });
        clicked
    }

    /// Draws the rows as cards with previews and returns the one that was clicked.
    fn show_cards(
        &mut self,
        ui: &mut egui::Ui,
        page: KeyMenu,
        localizer: &Localizer,
        rows: &[Row],
        layout: CardLayout,
        session: &mut SessionController,
    ) -> Option<usize> {
        let CardLayout { columns, width, .. } = layout;
        self.columns = columns;
        let size = thumbnail_size(ui, width);
        let mut clicked = None;
        ui.spacing_mut().item_spacing = CARD_SPACING;
        for (line, cards) in rows.chunks(columns).enumerate() {
            ui.horizontal(|ui| {
                for (column, row) in cards.iter().enumerate() {
                    let index = line * columns + column;
                    let id = preview_id(page, &row.label);
                    let texture = match &row.action {
                        Action::Formula(card) => self.formula_previews.texture(&card.id),
                        Action::Example(index) => self.examples.texture(*index),
                        Action::Run(Command::SetPlane(_)) => self.planes.texture(&id),
                        _ => self.previews.texture(&id),
                    };
                    let author = match &row.action {
                        Action::Example(index) => Some(BUNDLED_EXAMPLES[*index].category),
                        _ => None,
                    };
                    let card = ui
                        .add_enabled_ui(row.enabled, |ui| {
                            thumbnail_card(ui, texture, &row.label, author, row.checked, width)
                        })
                        .inner;
                    if let Some(key) = row.key {
                        draw_key(ui, &card, key);
                    }
                    if self.selected == Some(index) {
                        let stroke = ui.visuals().selection.stroke;
                        let stroke = egui::Stroke::new(2.0, stroke.color);
                        let corners = CornerRadius::same(6);
                        let inside = egui::StrokeKind::Inside;
                        ui.painter().rect_stroke(card.rect, corners, stroke, inside);
                        if self.moved {
                            card.scroll_to_me(None);
                        }
                    }
                    if card.clicked() {
                        clicked = Some(index);
                    }
                    match &row.action {
                        Action::Formula(formula) => {
                            if ui.is_rect_visible(card.rect) {
                                let preview = |session: &mut _| row.action.preview(session);
                                (self.formula_previews)
                                    .request(ui.ctx(), &formula.id, size, preview);
                            }
                            let card = card.on_hover_text(formula.tooltip());
                            self.formulas
                                .show_card_menu(&card, localizer, formula, session);
                        }
                        Action::Example(index) => {
                            if ui.is_rect_visible(card.rect) {
                                self.examples.request(ui.ctx(), *index, size);
                            }
                            // A long title doesn't fit into the card.
                            let author = author.unwrap_or_default();
                            card.on_hover_text(format!("{} · {author}", row.label));
                        }
                        action => {
                            let preview = |session: &mut _| action.preview(session);
                            let previews = match page {
                                KeyMenu::Plane => &mut self.planes,
                                _ => &mut self.previews,
                            };
                            previews.request(ui.ctx(), &id, size, preview);
                        }
                    }
                }
            });
        }
        clicked
    }

    /// Draws the popup in the middle of `free`, the part of the picture that nothing covers, or of
    /// the window if there is too little space. Returns a command that was clicked.
    pub fn show(
        &mut self,
        ctx: &egui::Context,
        commands: &CommandRegistry,
        localizer: &Localizer,
        session: &mut SessionController,
        state: &MenuState,
        free: Rect,
    ) -> Option<Command> {
        let page = self.page?;
        let (rows, count) = self.rows(page, commands, localizer, session, state);
        // The menu of a card may reach out of the popup.
        let card_menu = egui::Popup::is_any_open(ctx);
        let mut clicked = None;
        let mut entered = None;
        let title = menu_title(page, localizer);
        let header_height = self.header_heights.get(&page).copied().unwrap_or(0.0);
        let frame = ctx.global_style().spacing.window_margin.sum() + Vec2::splat(2.0);
        let around = MARGIN + frame + Vec2::new(0.0, header_height);
        let window_size = ctx.content_rect().size();
        let space = card_space(free.size(), window_size, around);
        let subtitle = page == KeyMenu::Examples;
        let layout = (page.has_previews()).then(|| CardLayout::new(count, space, subtitle));
        match page {
            KeyMenu::Examples => self.examples.poll(ctx),
            KeyMenu::Plane => self.planes.update(ctx, session, plane_scene(session)),
            KeyMenu::Formula => {
                (self.formula_previews).update(ctx, session, formula_scene(session));
            }
            _ if layout.is_some() => {
                self.previews.update(ctx, session, still_scene(session));
            }
            _ => {}
        }
        let id = egui::Id::unique(("key_menu", layout.is_some()));
        // Its size in the last frame. `egui` doesn't show it in the first one, without a size.
        let size = ctx.memory(|memory| memory.area_rect(id));
        let size = size.map_or(Vec2::ZERO, |rect| rect.size());
        let offset = offset_into(free, ctx.content_rect(), size);
        let window = egui::Window::new(&title)
            .title_bar(false)
            .id(id)
            .collapsible(false)
            .resizable(false)
            .anchor(Align2::CENTER_CENTER, offset)
            .show(ctx, |ui| {
                if let Some(layout) = layout {
                    ui.set_width(layout.size().x);
                }
                let top = ui.cursor().top();
                ui.vertical_centered(|ui| ui.heading(&title));
                ui.separator();
                if page.has_search() {
                    let header = if page == KeyMenu::Formula {
                        self.formulas.show_header(ui, localizer)
                    } else {
                        self.examples.show_header(ui, localizer)
                    };
                    if header.changed {
                        self.selected = None;
                        ctx.request_repaint();
                    }
                    if header.entered && !rows.is_empty() {
                        entered = Some(0);
                    }
                } else if page.is_coloring() && self.show_color_filter(ui, localizer) {
                    self.selected = None;
                    ctx.request_repaint();
                }
                let new_height = ui.cursor().top() - top;
                if (new_height - header_height).abs() > 0.5 {
                    self.header_heights.insert(page, new_height);
                    ctx.request_repaint();
                }
                // A list may be as high as the window.
                let list_height = (window_size.y - around.y).max(120.0);
                let height = layout.map_or(list_height, |layout| layout.size().y);
                egui::ScrollArea::vertical()
                    .max_height(height)
                    // Otherwise it only gets the default height of an `egui` window.
                    .min_scrolled_height(height)
                    .show(ui, |ui| {
                        clicked = match layout {
                            Some(layout) => {
                                // A search doesn't make the popup smaller.
                                ui.set_min_height(height);
                                self.show_cards(ui, page, localizer, &rows, layout, session)
                            }
                            None => self.show_list(ui, &rows),
                        };
                        if page == KeyMenu::Formula {
                            self.formulas.show_footer(ui, localizer);
                        }
                    });
            });
        self.moved = false;
        let just_opened = std::mem::take(&mut self.just_opened);
        if let Some(row) = clicked.or(entered).and_then(|index| rows.get(index)) {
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
        if outside && !just_opened && !card_menu {
            self.close();
        }
        None
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::gui::test_frame;
    use xaos_core::fractal::FormulaId;
    use xaos_core::palette::{InColorMode, OutColorMode, TrueColorMode};

    impl KeyMenuPopup {
        fn is_pending(&self) -> bool {
            [&self.previews, &self.planes, &self.formula_previews]
                .iter()
                .any(|gallery| gallery.is_pending())
        }

        /// The preview of a plane or a coloring mode.
        fn picture(&self, page: KeyMenu, label: &str) -> Option<&egui::TextureHandle> {
            let id = preview_id(page, label);
            match page {
                KeyMenu::Plane => self.planes.texture(&id),
                _ => self.previews.texture(&id),
            }
        }
    }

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
                    ui.ctx().content_rect(),
                );
            });
            command
        }

        fn choose(&mut self, menu: KeyMenu, keys: &[Key]) -> Option<Command> {
            self.popup.open(&self.ctx.clone(), menu);
            keys.iter().fold(None, |_, key| self.press(*key, false))
        }

        fn type_text(&mut self, text: &str) {
            let input = egui::RawInput {
                events: vec![Event::Text(text.into())],
                ..Default::default()
            };
            let window = self.ctx.content_rect();
            test_frame(&self.ctx.clone(), input, |ui| {
                let state = MenuState::default();
                let (commands, localizer) = (&self.commands, &self.localizer);
                let session = &mut self.session;
                let _ = (self.popup).show(ui.ctx(), commands, localizer, session, &state, window);
            });
        }

        fn count(&self, page: KeyMenu) -> usize {
            let state = MenuState::default();
            let (commands, localizer) = (&self.commands, &self.localizer);
            (self.popup)
                .rows(page, commands, localizer, &self.session, &state)
                .1
        }

        fn labels(&self, page: KeyMenu) -> Vec<String> {
            let state = MenuState::default();
            page.rows(&self.commands, &self.localizer, &self.session, &state)
                .into_iter()
                .enumerate()
                .map(|(index, row)| format!("{} {}", row_key(index).unwrap(), row.label))
                .collect()
        }
    }

    #[test]
    fn rows_have_the_keys_of_xaos() {
        let fixture = Fixture::new();
        let keys: String = (0..14).filter_map(row_key).collect();
        assert_eq!(keys, "1234567890ABCD");
        for (char, key) in [('1', Key::Num1), ('0', Key::Num0), ('D', Key::D)] {
            assert_eq!(char_of_key(key), Some(char));
        }
        assert_eq!(char_of_key(Key::F1), None);

        assert_eq!(
            fixture.labels(KeyMenu::Filters),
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
        let outside = fixture.labels(KeyMenu::OutsideColoring);
        assert_eq!(outside[9], "0 Smooth");
        assert_eq!(outside[12], "C Black *");
        assert_eq!(fixture.labels(KeyMenu::InsideColoring)[10], "A Black *");
        assert_eq!(
            fixture.labels(KeyMenu::Plane).len(),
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
        fixture.choose(KeyMenu::InsideColoring, &[Key::D]);
        assert_eq!(coloring(&fixture).in_mode, InColorMode::TrueColor);
        assert_eq!(coloring(&fixture).in_tcolor, TrueColorMode::Hsv);
        // A palette mode switches true color off.
        fixture.choose(KeyMenu::InsideColoring, &[Key::Num2]);
        assert_eq!(coloring(&fixture).in_mode, InColorMode::ZMag);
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
    fn held_keys_choose_nothing_and_escape_closes() {
        let mut fixture = Fixture::new();
        // C opens the menu and is still down.
        fixture.press(Key::C, true);
        fixture.choose(KeyMenu::OutsideColoring, &[]);
        fixture.press(Key::C, true);
        assert!(fixture.popup.is_open());
        // A key without a row leaves it open.
        fixture.press(Key::Z, false);
        assert!(fixture.popup.is_open());
        fixture.press(Key::Escape, false);
        assert!(!fixture.popup.is_open());
    }

    #[test]
    fn the_filter_of_the_coloring_modes_keeps_their_keys() {
        let mut fixture = Fixture::new();
        let rows = |fixture: &Fixture| {
            let state = MenuState::default();
            let (commands, localizer) = (&fixture.commands, &fixture.localizer);
            let page = KeyMenu::OutsideColoring;
            (fixture.popup).rows(page, commands, localizer, &fixture.session, &state)
        };
        fixture.choose(KeyMenu::OutsideColoring, &[]);
        let (all, count) = rows(&fixture);
        assert_eq!(all.len(), count);
        let mut kinds = Vec::new();
        for true_color in [false, true] {
            fixture.popup.true_color = Some(true_color);
            let (rows, full) = rows(&fixture);
            assert_eq!(full, count, "the popup keeps its size");
            assert!((rows.iter()).all(|row| row.label.ends_with(" *") == true_color));
            kinds.extend(rows.into_iter().map(|row| (row.key, row.label)));
        }
        let all: Vec<_> = (all.into_iter()).map(|row| (row.key, row.label)).collect();
        assert_eq!(kinds, all);

        // The key of a hidden card does nothing.
        fixture.press(Key::Num7, false);
        assert!(fixture.popup.is_open());
        fixture.press(Key::C, false);
        let coloring = fixture.session.state().palette.coloring;
        assert_eq!(coloring.out_tcolor, TrueColorMode::Black);
        fixture.choose(KeyMenu::OutsideColoring, &[]);
        assert_eq!(fixture.popup.true_color, None);
    }

    const GALLERIES: [KeyMenu; 3] = [
        KeyMenu::OutsideColoring,
        KeyMenu::InsideColoring,
        KeyMenu::Plane,
    ];

    impl Fixture {
        /// Draws a frame in a window of this size and returns the changed textures.
        fn draw(&mut self, window: Vec2) -> Vec<(egui::TextureId, egui::epaint::ImageDelta)> {
            self.draw_in(window, Rect::from_min_size(egui::Pos2::ZERO, window))
        }

        fn draw_in(
            &mut self,
            window: Vec2,
            free: Rect,
        ) -> Vec<(egui::TextureId, egui::epaint::ImageDelta)> {
            let input = egui::RawInput {
                screen_rect: Some(Rect::from_min_size(egui::Pos2::ZERO, window)),
                ..Default::default()
            };
            test_frame(&self.ctx.clone(), input, |ui| {
                let state = MenuState::default();
                let (commands, localizer) = (&self.commands, &self.localizer);
                let session = &mut self.session;
                let _ = (self.popup).show(ui.ctx(), commands, localizer, session, &state, free);
            })
        }
    }

    #[test]
    fn menus_with_previews_fit_into_the_window() {
        let mut fixture = Fixture::new();
        // One popup for all, because `egui` remembers the size of a window.
        for size in [
            (1280.0, 800.0),
            (800.0, 600.0),
            (420.0, 700.0),
            (1280.0, 360.0),
        ] {
            let window = Vec2::new(size.0, size.1);
            for page in GALLERIES
                .into_iter()
                .chain([KeyMenu::Formula, KeyMenu::Examples])
            {
                fixture.popup.go_to(page);
                for _ in 0..3 {
                    fixture.draw(window);
                }
                let id = egui::Id::unique(("key_menu", true));
                let rect = (fixture.ctx.memory(|memory| memory.area_rect(id))).expect("a popup");
                let screen = Rect::from_min_size(egui::Pos2::ZERO, window);
                assert!(screen.contains_rect(rect), "{page:?} in {size:?}: {rect:?}");
                let columns = fixture.popup.columns as f32;
                let cards = rect.width() - CARD_SPACING.x * (columns - 1.0);
                assert!(cards / columns < CARD_WIDTH + 20.0, "{page:?} is too wide");
            }
        }
        for locale in xaos_headless::i18n::SUPPORTED_LOCALES {
            fixture.localizer = Localizer::for_locale(locale.code);
            for (width, height) in [(1280.0, 800.0), (800.0, 600.0)] {
                fixture.popup.go_to(KeyMenu::Formula);
                for _ in 0..3 {
                    fixture.draw(Vec2::new(width, height));
                }
                let id = egui::Id::unique(("key_menu", true));
                let rect = (fixture.ctx.memory(|memory| memory.area_rect(id))).expect("a popup");
                assert!(rect.height() <= height, "{}: {rect:?}", locale.code);
            }
        }
    }

    #[test]
    fn as_many_whole_columns_and_rows_as_fit_are_in_sight() {
        let layout = |count, x, y| {
            let layout = CardLayout::new(count, Vec2::new(x, y), false);
            let size = layout.size();
            assert!(size.x <= x && size.y <= y, "{layout:?}");
            (layout.columns, layout.rows, layout.width)
        };
        assert_eq!(layout(36, 870.0, 610.0), (5, 4, 160.0));
        assert_eq!(layout(36, 1220.0, 610.0), (7, 4, 160.0));
        // If all fit, the columns and rows are balanced, in any window.
        for x in [870.0, 2000.0] {
            assert_eq!(layout(12, x, 900.0), (4, 3, 160.0));
            assert_eq!(layout(11, x, 900.0), (4, 3, 160.0));
            assert_eq!(layout(14, x, 900.0), (5, 3, 160.0));
            assert_eq!(layout(7, x, 900.0), (4, 2, 160.0));
        }
        assert_eq!(layout(36, 2000.0, 900.0), (6, 6, 160.0));
        assert_eq!(layout(12, 2000.0, 310.0), (6, 2, 160.0));
        assert_eq!(layout(12, 306.0, 500.0), (2, 3, 150.0));

        // Beside the Inspector, unless that leaves too little.
        let window = Vec2::new(1280.0, 800.0);
        let around = Vec2::new(40.0, 100.0);
        let beside = Vec2::new(930.0, 800.0);
        assert_eq!(card_space(beside, window, around), beside - around);
        let narrow = Vec2::new(300.0, 800.0);
        assert_eq!(card_space(narrow, window, around), window - around);
    }

    #[test]
    fn the_popups_show_all_cards_or_fill_the_free_part() {
        let mut fixture = Fixture::new();
        let window = Vec2::new(1700.0, 1100.0);
        let id = egui::Id::unique(("key_menu", true));
        for locale in ["en-US", "de", "ja", "ru"] {
            fixture.localizer = Localizer::for_locale(locale);
            for free in [
                (1350.0, 1100.0),
                (1350.0, 760.0),
                (930.0, 800.0),
                (700.0, 600.0),
            ] {
                let free = Rect::from_min_size(egui::Pos2::ZERO, Vec2::new(free.0, free.1));
                for page in GALLERIES
                    .into_iter()
                    .chain([KeyMenu::Formula, KeyMenu::Examples])
                {
                    fixture.popup.go_to(page);
                    for _ in 0..4 {
                        fixture.draw_in(window, free);
                    }
                    let rect = fixture.ctx.memory(|memory| memory.area_rect(id)).unwrap();
                    assert!(
                        free.contains_rect(rect),
                        "{locale} {page:?} {free:?}: {rect:?}"
                    );
                    let height = row_height(CARD_WIDTH, page == KeyMenu::Examples);
                    let card = Vec2::new(CARD_WIDTH, height) + CARD_SPACING;
                    let left = free.size() - MARGIN - rect.size();
                    let count = fixture.count(page);
                    let columns = fixture.popup.columns;
                    let what = format!("{locale} {page:?} {free:?}: {rect:?}");
                    // The rows in sight, from the height without what is above them.
                    let header = fixture.popup.header_heights[&page];
                    let rows = ((rect.height() - header) / card.y).floor() as usize;
                    let all = count.div_ceil(columns);
                    let full = left.x < card.x + 2.0 && left.y < card.y + 2.0;
                    assert!(rows == all || full, "{what}");
                }
            }
        }
    }

    #[test]
    fn the_popup_is_in_the_middle_of_the_free_part_if_it_fits() {
        let mut fixture = Fixture::new();
        let window = Vec2::new(1280.0, 800.0);
        // Beside the Inspector, beside a very wide one, and above the JS Console too.
        let cases = [
            ((930.0, 800.0), (465.0, 400.0)),
            ((300.0, 800.0), (640.0, 400.0)),
            ((930.0, 300.0), (465.0, 150.0)),
            ((930.0, 200.0), (465.0, 400.0)),
        ];
        for (free, middle) in cases {
            let free = Rect::from_min_size(egui::Pos2::ZERO, Vec2::new(free.0, free.1));
            fixture.popup.go_to(KeyMenu::OutsideColoring);
            for _ in 0..3 {
                fixture.draw_in(window, free);
            }
            let id = egui::Id::unique(("key_menu", true));
            let rect = (fixture.ctx.memory(|memory| memory.area_rect(id))).expect("a popup");
            let distance = rect.center() - egui::pos2(middle.0, middle.1);
            assert!(distance.length() < 2.0, "{free:?}: {rect:?}");
        }
    }

    #[test]
    fn every_card_has_its_own_preview() {
        use std::collections::{HashMap, HashSet};
        use std::time::{Duration, Instant};
        let mut fixture = Fixture::new();
        let deadline = Instant::now() + Duration::from_secs(30);
        for page in GALLERIES {
            fixture.popup.go_to(page);
            let count = fixture.labels(page).len();
            let mut pictures = HashMap::new();
            let mut names = HashSet::new();
            while names.len() < count || fixture.popup.is_pending() {
                assert!(Instant::now() < deadline, "{page:?}: {names:?}");
                for (id, delta) in fixture.draw(Vec2::new(800.0, 600.0)) {
                    let egui::ImageData::Color(image) = &delta.image;
                    pictures.insert(id, image.pixels().to_vec());
                }
                let popup = &fixture.popup;
                names = (fixture.labels(page).iter())
                    .filter_map(|label| popup.picture(page, &label[2..]))
                    .map(|texture| texture.id())
                    .collect();
                std::thread::sleep(Duration::from_millis(2));
            }
            // By label, so that a failure tells which are the same.
            let mut seen: HashMap<&Vec<Color32>, String> = HashMap::new();
            for label in fixture.labels(page) {
                let texture = fixture.popup.picture(page, &label[2..]);
                let picture = &pictures[&texture.unwrap().id()];
                if let Some(same) = seen.insert(picture, label.clone()) {
                    // The inside color of the default palette is black too.
                    let found = (page, same.as_str(), label.as_str());
                    let black = (KeyMenu::InsideColoring, "1 Zero (Solid)", "A Black *");
                    assert_eq!(found, black, "these look the same");
                }
            }
        }
    }

    /// A scene that differs from a new one in everything that a choice may keep or reset.
    fn changed_session() -> SessionController {
        let mut session = SessionController::new();
        session.set_formula(FormulaId::Mandel3);
        session.set_plane(PlaneTransform::Lambda);
        session.toggle_julia_mode(None);
        session.next_palette();
        session.set_palette_phase(5.0);
        session.set_bailout_radius_sq(64.0);
        session.set_angle_rad(0.5);
        let mut filters = session.state().filters;
        filters.edge.mode = EdgeMode::Sobel;
        session.set_filters(filters);
        let mut state = session.state().clone();
        state.z0_offset = (0.1, 0.2);
        state.palette.coloring.out_mode = OutColorMode::BinaryDecomposition;
        state.viewport.zoom_toward_offset(0.1, 0.1, 0.25);
        SessionController::with_state(state)
    }

    #[test]
    fn previews_show_what_a_click_leads_to() {
        use crate::gui::inspector::scene_gallery::{chosen_scene, shown_limit};
        let mut fixture = Fixture::new();
        let state = MenuState::default();
        for page in GALLERIES.into_iter().chain([KeyMenu::Formula]) {
            fixture.session = changed_session();
            let (commands, localizer) = (&fixture.commands, &fixture.localizer);
            let (rows, _) = (fixture.popup).rows(page, commands, localizer, &fixture.session, &state);
            assert!(rows.len() > 5, "{page:?}");
            for row in rows {
                let mut session = changed_session();
                let scene = match page {
                    KeyMenu::Plane => plane_scene(&session),
                    KeyMenu::Formula => formula_scene(&session),
                    _ => still_scene(&session),
                };
                let preview = chosen_scene(scene, shown_limit(&session), |session| {
                    row.action.preview(session);
                });
                if let Some(command) = fixture.popup.choose(&row, &mut session) {
                    let Command::SetPlane(plane) = command else {
                        panic!("{command:?}");
                    };
                    session.set_plane(plane);
                }
                let clicked = session.state();
                assert!(preview.same_snapshot(clicked), "{page:?}, {}", row.label);
            }
        }
    }

    #[test]
    fn formulas_in_sight_have_previews_that_follow_the_palette() {
        use std::time::{Duration, Instant};
        let mut fixture = Fixture::new();
        fixture.popup.go_to(KeyMenu::Formula);
        let mut draw_all = |session: SessionController| {
            fixture.session = session;
            let deadline = Instant::now() + Duration::from_secs(60);
            let mut drawn = 0;
            let mut idle = 0;
            // Between two previews nothing is pending for a frame.
            while idle < 5 {
                assert!(Instant::now() < deadline, "{drawn} previews");
                drawn += fixture.draw(Vec2::new(800.0, 600.0)).len();
                idle = if fixture.popup.is_pending() { 0 } else { idle + 1 };
                std::thread::sleep(Duration::from_millis(1));
            }
            let (cards, _) = fixture.popup.formulas.cards(&fixture.session);
            let gallery = &fixture.popup.formula_previews;
            let ready = cards.iter().filter(|card| gallery.texture(&card.id).is_some());
            (ready.count(), drawn)
        };
        let start = Instant::now();
        let (ready, drawn) = draw_all(SessionController::new());
        println!("{ready} previews in {:?}", start.elapsed());
        assert!(ready >= 8 && drawn >= ready, "{ready}");
        assert_eq!(draw_all(SessionController::new()), (ready, 0), "nothing changed");
        let mut session = SessionController::new();
        session.set_palette_cycling(true);
        session.set_palette_phase(9.0);
        assert_eq!(draw_all(session), (ready, 0), "the colors cycle");
        let mut session = SessionController::new();
        session.next_palette();
        let (again, drawn) = draw_all(session);
        assert!(again == ready && drawn >= ready, "another palette");
    }

    #[test]
    fn previews_follow_the_scene() {
        use std::time::{Duration, Instant};
        let mut fixture = Fixture::new();
        // Draws all previews of a menu.
        let draw_all = |fixture: &mut Fixture, page| {
            fixture.popup.go_to(page);
            let deadline = Instant::now() + Duration::from_secs(30);
            let count = fixture.labels(page).len();
            loop {
                fixture.draw(Vec2::new(800.0, 600.0));
                let labels = fixture.labels(page);
                let drawn = (labels.iter())
                    .filter(|label| fixture.popup.picture(page, &label[2..]).is_some())
                    .count();
                if drawn == count && !fixture.popup.is_pending() {
                    return;
                }
                assert!(Instant::now() < deadline, "{page:?}: {drawn} of {count}");
                std::thread::sleep(Duration::from_millis(2));
            }
        };
        // Whether the previews stay in the next frame.
        let kept = |fixture: &mut Fixture, page| {
            let (popup, session) = (&mut fixture.popup, &fixture.session);
            match page {
                KeyMenu::Plane => (popup.planes).update(&fixture.ctx, session, plane_scene(session)),
                _ => (popup.previews).update(&fixture.ctx, session, still_scene(session)),
            }
            let first = fixture.labels(page)[0][2..].to_string();
            fixture.popup.picture(page, &first).is_some()
        };
        let zoom = |session: &mut SessionController| {
            session.zoom_scroll((100.0, 100.0), 800, 600, 0.5);
            session.end_gesture();
        };

        draw_all(&mut fixture, KeyMenu::Plane);
        zoom(&mut fixture.session);
        assert!(kept(&mut fixture, KeyMenu::Plane), "they have their own view");
        fixture.session.set_plane(PlaneTransform::Lambda);
        assert!(kept(&mut fixture, KeyMenu::Plane), "they have their own plane");

        let changes: [fn(&mut SessionController); 4] = [
            |session| session.set_angle_rad(0.5),
            |session| session.set_bailout_radius_sq(64.0),
            |session| session.toggle_julia_mode(None),
            |session| session.set_formula(FormulaId::Mandel3),
        ];
        for page in [KeyMenu::Plane, KeyMenu::OutsideColoring] {
            for (index, change) in changes.into_iter().enumerate() {
                fixture.session = SessionController::new();
                draw_all(&mut fixture, page);
                assert!(kept(&mut fixture, page));
                change(&mut fixture.session);
                assert!(!kept(&mut fixture, page), "{page:?}: change {index}");
            }
        }

        // The coloring modes show the current view, but wait for the end of a movement.
        let page = KeyMenu::OutsideColoring;
        draw_all(&mut fixture, page);
        fixture.session.begin_gesture("Zoom");
        fixture.session.zoom_scroll((100.0, 100.0), 800, 600, 0.5);
        assert!(kept(&mut fixture, page), "during a zoom");
        fixture.session.end_gesture();
        assert!(!fixture.session.kinematics().is_moving());
        assert!(!kept(&mut fixture, page), "after a zoom");
    }

    #[test]
    fn arrow_keys_follow_the_cards() {
        let mut popup = KeyMenuPopup {
            columns: 4,
            ..Default::default()
        };
        let mut go = |from: Option<usize>, key, count| {
            popup.selected = from;
            popup.neighbor(key, count).unwrap()
        };
        assert_eq!(go(None, Key::ArrowRight, 11), 0);
        assert_eq!(go(Some(1), Key::ArrowDown, 11), 5);
        assert_eq!(go(Some(9), Key::ArrowDown, 11), 1);
        assert_eq!(go(Some(7), Key::ArrowDown, 11), 3);
        assert_eq!(go(Some(1), Key::ArrowUp, 11), 9);
        assert_eq!(go(Some(3), Key::ArrowUp, 11), 7);
        assert_eq!(go(Some(0), Key::ArrowLeft, 11), 10);
        assert_eq!(go(Some(10), Key::ArrowRight, 11), 0);
    }

    #[test]
    fn examples_are_chosen_by_click_arrows_or_search() {
        let mut fixture = Fixture::new();
        let page = KeyMenu::Examples;
        assert_eq!(fixture.count(page), BUNDLED_EXAMPLES.len());
        // Letters choose nothing, because there are more examples than letters.
        fixture.choose(page, &[Key::X]);
        assert!(fixture.popup.is_open());
        assert_eq!(fixture.popup.take_example(), None);
        fixture.choose(page, &[Key::ArrowRight, Key::ArrowRight, Key::Enter]);
        assert!(!fixture.popup.is_open());
        assert_eq!(fixture.popup.take_example(), Some(1));
        assert_eq!(fixture.popup.take_example(), None);

        fixture.choose(page, &[Key::Slash]);
        fixture.press(Key::S, false);
        assert!(fixture.ctx.text_edit_focused());
        fixture.type_text("paisleypillow");
        fixture.press(Key::Enter, false);
        let index = fixture.popup.take_example().expect("an example");
        assert_eq!(BUNDLED_EXAMPLES[index].id, "langston_paisleypillow");
    }

    #[test]
    fn formulas_have_keys_and_a_search() {
        let mut fixture = Fixture::new();
        let formula = |fixture: &Fixture| fixture.session.state().formula.clone();
        fixture.choose(KeyMenu::Formula, &[Key::Num6]);
        assert_eq!(formula(&fixture), FormulaId::Mandel9);
        fixture.choose(KeyMenu::Formula, &[Key::A]);
        assert_eq!(formula(&fixture), FormulaId::Phoenix);
        assert!(!fixture.popup.is_open());

        // In the search field, the letters are text.
        fixture.choose(KeyMenu::Formula, &[Key::Slash]);
        fixture.press(Key::S, false);
        assert!(fixture.ctx.text_edit_focused());
        assert!(fixture.popup.is_open());
        fixture.type_text("spider");
        fixture.press(Key::Enter, false);
        assert_eq!(formula(&fixture), FormulaId::Spider);
        assert!(!fixture.popup.is_open());
    }
}
