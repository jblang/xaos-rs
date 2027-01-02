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

//! Lists in the Inspector with a button that opens the same choices as cards with previews.

use egui::{ComboBox, Ui};
use xaos_headless::i18n::Localizer;

use crate::gui::icons::{self, IconButton};
use crate::gui::registry::KeyMenu;

/// The most height of an open list. The one of the formulas is longer.
const LIST_HEIGHT: f32 = 360.0;

/// A drop-down list with `items`, as wide as the Inspector, and beside it the button for `menu`.
pub(super) fn browse_row(
    ui: &mut Ui,
    loc: &Localizer,
    id: &str,
    active: &str,
    menu: KeyMenu,
    open_menu: &mut Option<KeyMenu>,
    items: impl FnOnce(&mut Ui),
) {
    ui.horizontal(|ui| {
        let button = IconButton::new(icons::PHOTOS, loc.text_or("ui-browse", "Browse"));
        let taken = button.width(ui) + ui.spacing().item_spacing.x;
        ComboBox::from_id_salt((id, "list"))
            .selected_text(active)
            .width((ui.available_width() - taken).max(80.0))
            .height(LIST_HEIGHT)
            .truncate()
            .show_ui(ui, items);
        if ui.add(button).clicked() {
            *open_menu = Some(menu);
        }
    });
}

/// A [`browse_row`] for a setting. Returns the choice that was clicked.
pub(super) fn choice_row<T: Copy + PartialEq, S: AsRef<str>>(
    ui: &mut Ui,
    loc: &Localizer,
    choices: &[(T, S)],
    active: T,
    menu: KeyMenu,
    open_menu: &mut Option<KeyMenu>,
) -> Option<T> {
    let name = choices.iter().find(|(choice, _)| *choice == active);
    let name = name.map_or("", |(_, name)| name.as_ref());
    let mut clicked = None;
    let (id, _) = menu.title();
    browse_row(ui, loc, id, name, menu, open_menu, |ui| {
        for (choice, name) in choices {
            if ui
                .selectable_label(*choice == active, name.as_ref())
                .clicked()
            {
                clicked = Some(*choice);
            }
        }
    });
    clicked.filter(|choice| *choice != active)
}
