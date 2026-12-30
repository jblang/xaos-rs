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

//! The formula gallery, which the popup menu for formulas shows, with a search, categories, and
//! the saved user formulas.

use std::collections::HashMap;

use egui::{Color32, TextEdit, TextureHandle, TextureOptions, Vec2};
use xaos_core::fractal::{Formula, FormulaCategory, FormulaId, FractalSpec, ThumbnailJob};
use xaos_core::nav::{PaletteSettings, SavedFormula, SessionController};
use xaos_core::palette::TrueColorPalette;
use xaos_core::time::{Duration, Instant};
use xaos_headless::i18n::Localizer;
use xaos_headless::rgba::pack_truecolor_to_rgba;

use super::saved_formulas::SavedFormulas;
use super::scene_gallery::preview_palette;
use crate::gui::icons::{self, IconButton};
use crate::gui::key_menu::row_key;

const THUMB_ITERATIONS: u32 = 64;
/// Time for thumbnails in each frame. The slowest user formula takes about 250 ms for a
/// 300×225 thumbnail, so it is spread over many frames.
const THUMB_BUDGET: Duration = Duration::from_millis(8);

pub(super) fn save_failed(loc: &Localizer, error: &str) -> String {
    loc.text_args(
        "formula-save-failed",
        "Couldn't save: { $error }",
        &[("error", error)],
    )
}

/// What a card selects.
#[derive(Clone, Debug, PartialEq)]
enum CardKind {
    BuiltIn,
    /// A saved formula, by position in the list.
    Saved(usize, SavedFormula),
    /// The active or last user formula, which isn't saved.
    Unsaved,
}

/// A formula that can be chosen.
#[derive(Clone, Debug, PartialEq)]
pub(crate) struct Card {
    /// Identifies the thumbnail. It changes with anything the thumbnail shows.
    pub(crate) id: String,
    pub(crate) name: String,
    pub(crate) selected: bool,
    /// The key that chooses it in the gallery. The last ones have none.
    pub(crate) key: Option<char>,
    formula: Formula,
    kind: CardKind,
}

impl Card {
    pub(crate) fn is_built_in(&self) -> bool {
        self.kind == CardKind::BuiltIn
    }

    /// The name, with a star for a user formula.
    pub(crate) fn label(&self) -> String {
        if self.is_built_in() {
            self.name.clone()
        } else {
            format!("{} *", self.name)
        }
    }

    /// The name, and the text of a user formula.
    pub(crate) fn tooltip(&self) -> String {
        match self.formula.as_user() {
            Some(user) => format!("{}\nz = {}", self.name, user.formula()),
            None => self.name.clone(),
        }
    }

    /// Selects the formula. As in XaoS, the active one goes back to its start view.
    pub(super) fn choose(&self, list: &SavedFormulas, session: &mut SessionController) {
        match &self.kind {
            CardKind::Saved(_, saved) => {
                list.set_chosen(saved);
                session.set_formula_at(
                    format!("Formula: {}", self.name),
                    self.formula.clone(),
                    saved.viewport(),
                    saved.mode(),
                    saved.bailout_sq,
                );
            }
            CardKind::BuiltIn | CardKind::Unsaved => session.set_formula(self.formula.clone()),
        }
    }

    fn matches(&self, category: Option<FormulaCategory>, query: &str) -> bool {
        let meta = self.formula.meta();
        let own_category = if self.is_built_in() {
            meta.category
        } else {
            FormulaCategory::User
        };
        let text = match self.formula.as_user() {
            Some(user) => user.formula(),
            None => meta.shortname,
        };
        category.is_none_or(|category| category == own_category)
            && [self.name.as_str(), text]
                .iter()
                .any(|text| text.to_lowercase().contains(query))
    }

    /// The thumbnail, not drawn yet. A saved formula is shown with its view and bailout.
    fn job(&self, width: usize, height: usize) -> ThumbnailJob {
        let mut spec = FractalSpec::for_formula(self.formula.clone());
        spec.max_iterations = THUMB_ITERATIONS;
        let viewport = match &self.kind {
            CardKind::Saved(_, saved) => {
                spec.bailout_sq = saved.bailout_sq;
                spec.mode = saved.mode();
                saved.viewport()
            }
            _ => self.formula.default_viewport(),
        };
        ThumbnailJob::new(spec, &viewport, width, height)
    }
}

/// All formulas, the built-in ones first.
pub(crate) fn formula_cards(saved: &SavedFormulas, session: &SessionController) -> Vec<Card> {
    let active = &session.state().formula;
    let built_in = FormulaId::ALL.into_iter().map(|id| {
        let formula = Formula::from(id);
        Card {
            id: id.meta().shortname.to_string(),
            name: id.meta().display_name.to_string(),
            selected: *active == formula,
            key: None,
            formula,
            kind: CardKind::BuiltIn,
        }
    });
    let mut cards: Vec<Card> = built_in.collect();

    let saved_list = saved.snapshot();
    // The default of XaoS is only offered if there is nothing else to start from.
    let last = if saved_list.is_empty() {
        Some(session.user_formula())
    } else {
        session.used_user_formula()
    };
    let unsaved = last.filter(|last| {
        let user = last.as_user().expect("a user formula");
        let is_saved = saved_list.iter().any(|entry| entry.shows(user));
        // A deleted formula is only offered while it is on screen, or if there is no other.
        let is_gone =
            active != last && !saved_list.is_empty() && saved.deleted_name(last).is_some();
        !is_saved && !is_gone
    });
    if let Some(last) = unsaved {
        let user = last.as_user().expect("a user formula");
        cards.push(Card {
            id: format!("user\u{1}{}\u{1}{}", user.formula(), user.initial()),
            name: saved.formula_name(&last),
            selected: *active == last,
            key: None,
            formula: last,
            kind: CardKind::Unsaved,
        });
    }
    let active_index = saved.active(active).map(|(index, _)| index);
    for (index, entry) in saved_list.into_iter().enumerate() {
        let Ok(formula) = entry.formula() else {
            continue;
        };
        // Everything the thumbnail shows, but not the name.
        let id = format!(
            "saved{:?}",
            (
                &entry.expression,
                &entry.initial,
                &entry.x,
                &entry.y,
                entry.span,
                entry.span_y,
                entry.bailout_sq,
                &entry.julia,
            )
        );
        cards.push(Card {
            id,
            name: entry.name.clone(),
            selected: active_index == Some(index),
            key: None,
            formula,
            kind: CardKind::Saved(index, entry),
        });
    }
    for (index, card) in cards.iter_mut().enumerate() {
        card.key = row_key(index);
    }
    cards
}

/// Chooses the active or last used user formula, or the first one if none was used. With `next`,
/// goes on to the one after the active one.
pub(crate) fn choose_user_formula(
    saved: &SavedFormulas,
    session: &mut SessionController,
    next: bool,
) {
    let mut cards = formula_cards(saved, session);
    cards.retain(|card| !card.is_built_in());
    let position = if let Some(active) = cards.iter().position(|card| card.selected) {
        (active + usize::from(next)) % cards.len()
    } else {
        let last = session.used_user_formula();
        let position = cards
            .iter()
            .position(|card| Some(&card.formula) == last.as_ref());
        position.unwrap_or(0)
    };
    if let Some(card) = cards.get(position) {
        card.choose(saved, session);
    }
}

/// Deletes a saved formula. If it is on screen, the next one takes its place, or the one before if
/// it was the last. The only one stays on screen.
pub(super) fn delete_formula(
    saved: &SavedFormulas,
    index: usize,
    entry: &SavedFormula,
    session: &mut SessionController,
) -> Result<(), String> {
    let active = saved.active(&session.state().formula);
    let result = saved.remove(index, entry);
    if active.is_some_and(|(active, _)| active == index) {
        let cards = formula_cards(saved, session);
        let position = |card: &&Card| match card.kind {
            CardKind::Saved(position, _) => Some(position),
            _ => None,
        };
        let left = || cards.iter().filter(|card| position(card).is_some());
        let next = left().find(|card| position(card) >= Some(index));
        if let Some(card) = next.or_else(|| left().next_back()) {
            card.choose(saved, session);
        }
    }
    result
}

/// Thumbnails of the cards, drawn a few rows at a time within a budget per frame, so that a
/// slow user formula doesn't hold up the interface.
#[derive(Default)]
struct Thumbnails {
    /// Each with the version of the palette it was drawn in.
    textures: HashMap<String, (TextureHandle, u32)>,
    /// The thumbnail being drawn, by key.
    pending: Option<(String, ThumbnailJob)>,
    rgba_scratch: Vec<u8>,
    /// The palette for all, and the settings it came from.
    palette: Option<(PaletteSettings, TrueColorPalette)>,
    palette_version: u32,
}

impl Thumbnails {
    fn get(&self, key: &str) -> Option<&TextureHandle> {
        self.textures.get(key).map(|(texture, _)| texture)
    }

    /// Uses the active palette from now on.
    fn update_palette(&mut self, session: &SessionController) {
        let settings = preview_palette(session);
        if (self.palette.as_ref()).is_none_or(|(old, _)| *old != settings) {
            self.palette = Some((settings, session.active_palette().clone()));
            self.palette_version += 1;
            self.pending = None;
        }
    }

    /// Draws the missing thumbnails of `cards` in order, or those of another size or palette. An
    /// old texture stays until the new one is ready.
    fn warm_refs(&mut self, ctx: &egui::Context, cards: &[&Card], width: usize, height: usize) {
        let version = self.palette_version;
        let missing = |textures: &HashMap<String, (TextureHandle, u32)>, card: &Card| {
            textures.get(&card.id).is_none_or(|(texture, drawn_in)| {
                texture.resolution() != [width, height] || *drawn_in != version
            })
        };
        let wanted = |key: &str, job: &ThumbnailJob| {
            job.size() == (width, height) && cards.iter().any(|card| card.id == key)
        };
        if self
            .pending
            .as_ref()
            .is_some_and(|(key, job)| !wanted(key, job))
        {
            self.pending = None;
        }
        let start = Instant::now();
        let Some((settings, palette)) = &self.palette else {
            return;
        };
        loop {
            if self.pending.is_none() {
                let Some(card) = cards.iter().find(|card| missing(&self.textures, card)) else {
                    return;
                };
                self.pending = Some((card.id.clone(), card.job(width, height)));
            }
            let (key, job) = self.pending.as_mut().expect("a thumbnail is pending");
            while !job.draw_rows(1, palette, settings.phase) {
                if start.elapsed() > THUMB_BUDGET {
                    ctx.request_repaint();
                    return;
                }
            }
            pack_truecolor_to_rgba(job.pixels(), &mut self.rgba_scratch);
            let image =
                egui::ColorImage::from_rgba_unmultiplied([width, height], &self.rgba_scratch);
            let tex = ctx.load_texture(
                format!("formula_thumb_{key}"),
                image,
                TextureOptions::LINEAR,
            );
            self.textures.insert(key.clone(), (tex, version));
            self.pending = None;
            if start.elapsed() > THUMB_BUDGET {
                ctx.request_repaint();
                return;
            }
        }
    }
}

/// What happened in the header of the gallery.
#[derive(Default)]
pub(crate) struct HeaderResponse {
    /// Other cards are left now.
    pub(crate) changed: bool,
    /// Enter was pressed in the search field.
    pub(crate) entered: bool,
}

/// A search field as wide as `ui`, which gets the cursor if `focus` is set.
pub(super) fn search_field(
    ui: &mut egui::Ui,
    query: &mut String,
    hint: &str,
    focus: &mut bool,
) -> HeaderResponse {
    let search = ui.add(
        TextEdit::singleline(query)
            .hint_text(format!("{hint} (/)"))
            .desired_width(f32::INFINITY),
    );
    if std::mem::take(focus) {
        search.request_focus();
    }
    HeaderResponse {
        changed: search.changed(),
        entered: search.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter)),
    }
}

/// The formulas that the category and the search leave, and their thumbnails.
#[derive(Default)]
pub(crate) struct FormulaGallery {
    saved: SavedFormulas,
    thumbnails: Thumbnails,
    category: Option<FormulaCategory>,
    query: String,
    focus_search: bool,
    /// The saved formula being renamed, by position, and the draft of its name.
    rename: Option<(usize, String)>,
    error: Option<String>,
}

impl FormulaGallery {
    pub(crate) fn new(saved: SavedFormulas) -> Self {
        Self {
            saved,
            ..Default::default()
        }
    }

    /// Shows all formulas again.
    pub(crate) fn reset(&mut self) {
        self.category = None;
        self.query.clear();
        self.rename = None;
        self.error = None;
    }

    /// Puts the cursor into the search field.
    pub(crate) fn focus_search(&mut self) {
        self.focus_search = true;
    }

    /// The cards to show, and the number of all.
    pub(crate) fn cards(&self, session: &SessionController) -> (Vec<Card>, usize) {
        let mut cards = formula_cards(&self.saved, session);
        let count = cards.len();
        let query = self.query.trim().to_lowercase();
        cards.retain(|card| card.matches(self.category, &query));
        (cards, count)
    }

    pub(crate) fn choose(&self, card: &Card, session: &mut SessionController) {
        card.choose(&self.saved, session);
    }

    pub(crate) fn texture(&self, card: &Card) -> Option<&TextureHandle> {
        self.thumbnails.get(&card.id)
    }

    /// Draws thumbnails for a while. Call it in each frame.
    pub(crate) fn warm(
        &mut self,
        ctx: &egui::Context,
        cards: &[&Card],
        size: [usize; 2],
        session: &SessionController,
    ) {
        self.thumbnails.update_palette(session);
        self.thumbnails.warm_refs(ctx, cards, size[0], size[1]);
    }

    /// The search field and the categories.
    pub(crate) fn show_header(&mut self, ui: &mut egui::Ui, loc: &Localizer) -> HeaderResponse {
        let hint = loc.text_or("formula-search-hint", "Search formulas...");
        let mut out = search_field(ui, &mut self.query, &hint, &mut self.focus_search);

        ui.horizontal_wrapped(|ui| {
            ui.spacing_mut().item_spacing = Vec2::new(4.0, 3.0);
            let all = (None, loc.text_or("formula-category-all", "All"));
            let categories = FormulaCategory::ALL.map(|category| {
                let key = format!("formula-category-{}", category.id());
                (Some(category), loc.text_or(&key, category.display_name()))
            });
            let user = loc.text_or("formula-group-user", "User formulas");
            let user = (Some(FormulaCategory::User), user);
            for (category, name) in std::iter::once(all).chain(categories).chain([user]) {
                let chip = ui.selectable_label(self.category == category, name);
                if chip.clicked() {
                    self.category = category;
                    out.changed = true;
                }
            }
        });
        if let Some(error) = &self.error {
            let error = egui::RichText::new(error).small();
            ui.colored_label(Color32::from_rgb(255, 130, 120), error);
        }
        out
    }

    /// Below the user formulas, a button that brings back deleted examples.
    pub(crate) fn show_footer(&mut self, ui: &mut egui::Ui, loc: &Localizer) {
        if self.category != Some(FormulaCategory::User) {
            return;
        }
        if SavedFormula::restore_examples(&mut self.saved.snapshot()) == 0 {
            return;
        }
        let label = loc.text_or("formula-restore-examples", "Restore examples");
        if ui
            .add(IconButton::new(icons::RESTART, label).small())
            .clicked()
        {
            let result = self.saved.update(|list| {
                SavedFormula::restore_examples(list);
            });
            self.report(loc, result);
        }
    }

    /// Shows a failure to save the list.
    fn report(&mut self, loc: &Localizer, result: Result<(), String>) {
        self.error = result.err().map(|error| save_failed(loc, &error));
    }

    /// The context menu of a card, if it has one.
    pub(crate) fn show_card_menu(
        &mut self,
        resp: &egui::Response,
        loc: &Localizer,
        card: &Card,
        session: &mut SessionController,
    ) {
        if let CardKind::Saved(index, saved) = &card.kind {
            self.saved_card_menu(resp, loc, *index, saved, session);
        }
    }

    /// Renames or deletes a saved formula from its context menu.
    fn saved_card_menu(
        &mut self,
        resp: &egui::Response,
        loc: &Localizer,
        index: usize,
        saved: &SavedFormula,
        session: &mut SessionController,
    ) {
        let mut change: Option<Option<String>> = None;
        // By default, any click closes a menu, including one in the name field.
        let menu = egui::Popup::context_menu(resp)
            .close_behavior(egui::PopupCloseBehavior::CloseOnClickOutside);
        menu.show(|ui| {
            if self.rename.as_ref().is_none_or(|(i, _)| *i != index) {
                self.rename = Some((index, saved.name.clone()));
            }
            if let Some((_, draft)) = self.rename.as_mut() {
                let edit = ui.add(TextEdit::singleline(draft).desired_width(160.0));
                let entered = edit.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter));
                if ui.button(loc.text_or("formula-rename", "Rename")).clicked() || entered {
                    change = Some(Some(draft.trim().to_string()));
                    ui.close();
                }
            }
            if ui.button(loc.text_or("formula-delete", "Delete")).clicked() {
                change = Some(None);
                ui.close();
            }
        });
        // The list may have changed since the cards were built, so the entry is checked.
        match change {
            Some(Some(name)) if !name.is_empty() => {
                let result = self.saved.rename(index, saved, name);
                self.report(loc, result);
                self.rename = None;
            }
            Some(None) => {
                let result = delete_formula(&self.saved, index, saved, session);
                self.report(loc, result);
                self.rename = None;
            }
            _ => {}
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use egui::Sense;
    use xaos_core::bigfixed::BigFixed;

    #[test]
    fn clicking_the_name_field_keeps_the_rename_menu_open() {
        let ctx = egui::Context::default();
        let localizer = Localizer::for_locale("en-US");
        let mut gallery = FormulaGallery::default();
        let saved = SavedFormula::examples().remove(0);
        let mut session = SessionController::new();
        let area = egui::Rect::from_min_size(egui::Pos2::ZERO, egui::vec2(400.0, 300.0));
        let card = egui::Rect::from_min_size(egui::pos2(20.0, 20.0), egui::vec2(100.0, 40.0));
        let mut frame = |events: Vec<egui::Event>| {
            let input = egui::RawInput {
                screen_rect: Some(area),
                events,
                ..Default::default()
            };
            let mut open = false;
            crate::gui::test_frame(&ctx, input, |ui| {
                let card = ui.interact(card, egui::Id::unique("card"), Sense::click());
                gallery.saved_card_menu(&card, &localizer, 0, &saved, &mut session);
                open = card.context_menu_opened();
            });
            open
        };
        let mut click = |pos, button| {
            let press = |pressed| egui::Event::PointerButton {
                pos,
                button,
                pressed,
                modifiers: egui::Modifiers::NONE,
            };
            frame(vec![egui::Event::PointerMoved(pos)]);
            frame(vec![press(true)]);
            frame(vec![press(false)]);
            frame(vec![])
        };
        let corner = egui::pos2(60.0, 40.0);
        assert!(click(corner, egui::PointerButton::Secondary));
        let name_field = corner + egui::vec2(40.0, 16.0);
        assert!(click(name_field, egui::PointerButton::Primary));
        assert!(ctx.egui_wants_keyboard_input());
        assert!(!click(
            egui::pos2(390.0, 290.0),
            egui::PointerButton::Primary
        ));
    }

    #[test]
    fn choosing_the_active_card_goes_back_to_its_start_view() {
        let saved = SavedFormula::examples().remove(0);
        let list = SavedFormulas::new(vec![saved.clone()], None);
        for built_in in [true, false] {
            let mut session = SessionController::new();
            if built_in {
                session.set_formula(FormulaId::Newton);
            } else {
                session.set_formula_at(
                    "Saved",
                    saved.formula().unwrap(),
                    saved.viewport(),
                    saved.mode(),
                    saved.bailout_sq,
                );
            }
            let choose = |session: &mut SessionController| {
                let mut cards = formula_cards(&list, session);
                cards.retain(|card| card.selected);
                assert_eq!(cards.len(), 1);
                assert_eq!(cards[0].is_built_in(), built_in);
                cards[0].choose(&list, session);
            };
            let start = session.state().clone();
            let steps = session.history().len();
            choose(&mut session);
            assert_eq!(session.history().len(), steps, "already at the start view");

            session.set_view(BigFixed::zero(2), BigFixed::zero(2), 0.01, 0.01);
            session.record_history("Zoom");
            choose(&mut session);
            assert_eq!(session.viewport().span_x, start.viewport.span_x);
            assert_eq!(session.history().len(), steps + 2);
            assert!(session.undo());
            assert_eq!(session.viewport().span_x, 0.01);
        }
    }

    #[test]
    fn category_and_search_leave_the_matching_cards() {
        let session = SessionController::new();
        let mut gallery = FormulaGallery::default();
        let (cards, count) = gallery.cards(&session);
        assert_eq!(cards.len(), count);
        let keys: String = cards.iter().filter_map(|card| card.key).collect();
        assert_eq!(keys, "1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ");

        gallery.query = " newt".into();
        let names = |gallery: &FormulaGallery| -> Vec<String> {
            let (cards, all) = gallery.cards(&session);
            assert_eq!(all, count);
            cards.into_iter().map(|card| card.name).collect()
        };
        let newton = names(&gallery);
        assert!(
            newton.contains(&"Newton (z³ - 1)".to_string()),
            "{newton:?}"
        );
        assert!(newton.len() < 6);
        gallery.query.clear();
        gallery.category = Some(FormulaCategory::User);
        assert!(names(&gallery).contains(&"McMullen rings".to_string()));
        assert!(!names(&gallery).contains(&"Mandelbrot".to_string()));
        assert!((gallery.cards(&session).0.iter()).all(|card| card.label().ends_with(" *")));
        gallery.reset();
        assert_eq!(names(&gallery).len(), count);
    }

    #[test]
    fn thumbnails_follow_the_palette_but_not_its_cycling() {
        let ctx = egui::Context::default();
        let mut gallery = FormulaGallery::default();
        let mut session = SessionController::new();
        let cards = formula_cards(&SavedFormulas::default(), &session);
        let mandel = &cards[0];
        // Returns whether the thumbnail was drawn again, and its colors.
        let mut draw = |session: &SessionController| {
            let mut pictures = Vec::new();
            for _ in 0..200 {
                let input = egui::RawInput::default();
                let changes = crate::gui::test_frame(&ctx, input, |ui| {
                    gallery.warm(ui.ctx(), &[mandel], [48, 36], session);
                });
                let id = gallery.texture(mandel).map(|texture| texture.id());
                pictures.extend(
                    changes
                        .into_iter()
                        .filter(|(change, _)| Some(*change) == id),
                );
                if gallery.thumbnails.pending.is_none() {
                    break;
                }
            }
            pictures.pop().map(|(_, delta)| {
                let egui::ImageData::Color(image) = &delta.image;
                image.pixels().to_vec()
            })
        };
        let first = draw(&session).expect("a picture");
        assert_eq!(draw(&session), None, "nothing changed");
        session.next_palette();
        let second = draw(&session).expect("a new palette");
        assert_ne!(first, second);
        session.set_palette_phase(5.0);
        assert_ne!(draw(&session).expect("a shifted palette"), second);

        session.set_palette_cycling(true);
        assert_eq!(draw(&session), Some(second));
        session.set_palette_phase(9.0);
        assert_eq!(draw(&session), None, "the colors cycle");
    }

    #[test]
    fn the_default_of_xaos_is_only_offered_without_other_formulas() {
        let default = Formula::default_user();
        let offered = |saved: &SavedFormulas, session: &SessionController| {
            let cards = formula_cards(saved, session);
            cards.iter().any(|card| card.formula == default)
        };
        let saved = SavedFormulas::default();
        let mut session = SessionController::new();
        assert!(!offered(&saved, &session));
        choose_user_formula(&saved, &mut session, false);
        let first = saved.snapshot()[0].formula().unwrap();
        assert_eq!(session.state().formula, first);

        let none = SavedFormulas::new(Vec::new(), None);
        let mut session = SessionController::new();
        assert!(offered(&none, &session));
        choose_user_formula(&none, &mut session, false);
        assert_eq!(session.state().formula, default);
        // Someone who used it, as in a file of XaoS, keeps it.
        assert!(offered(&saved, &session));
    }

    #[test]
    fn the_key_for_user_formulas_steps_through_all() {
        let saved = SavedFormulas::default();
        let mut session = SessionController::new();
        let count = saved.snapshot().len();
        let mut seen = std::collections::HashSet::new();
        for _ in 0..=count {
            choose_user_formula(&saved, &mut session, true);
            let user = session.state().formula.as_user().expect("a user formula");
            seen.insert((user.formula().to_string(), user.initial().to_string()));
        }
        let texts = saved.snapshot().into_iter();
        for entry in texts.map(|entry| (entry.expression, entry.initial)) {
            assert!(seen.contains(&entry), "{entry:?}");
        }
        // It comes back to the last one after a built-in formula.
        let last = session.state().formula.clone();
        session.set_formula(FormulaId::Newton);
        choose_user_formula(&saved, &mut session, true);
        assert_eq!(session.state().formula, last);
    }
}
