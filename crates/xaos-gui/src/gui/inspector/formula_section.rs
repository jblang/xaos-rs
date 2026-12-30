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

//! `Fractal` inspector section: thumbnail-backed formula gallery, user formula editor,
//! Parameter/Julia mode with `BigFixed` seeds, initial `z0_offset`, live
//! Julia Explorer / Orbit Inspector toggles, and complex plane selector.

use std::collections::HashMap;

use egui::{
    Color32, CornerRadius, DragValue, RichText, Sense, TextEdit, TextureHandle, TextureOptions,
    Vec2,
};
use xaos_core::bigfixed::BigFixed;
use xaos_core::fractal::{
    Formula, FormulaCategory, FormulaId, FractalMode, FractalSpec, PlaneTransform, ThumbnailJob,
};
use xaos_core::nav::{JuliaExplorerMode, SavedFormula, SessionController};
use xaos_core::palette::TrueColorPalette;
use xaos_core::time::{Duration, Instant};

use super::anchor;
use super::formula_editor::FormulaEditor;
use super::saved_formulas::SavedFormulas;
use crate::gui::icons::{self, IconButton};
use crate::gui::registry::{InspectorPart, InspectorSection, InspectorTab, InspectorUiContext};
use xaos_headless::rgba::pack_truecolor_to_rgba;
use xaos_headless::i18n::Localizer;

const THUMB_ASPECT_RATIO: f32 = 4.0 / 3.0;
const THUMB_ITERATIONS: u32 = 64;
/// Time for thumbnails in each frame. The slowest user formula takes about 250 ms for a
/// 300×225 thumbnail, so it is spread over many frames.
const THUMB_BUDGET: Duration = Duration::from_millis(8);
const THUMB_ROWS_PER_STEP: usize = 1;

const JULIA_PRESETS: [(&str, f64, f64); 4] = [
    ("Dendrite", 0.0, 1.0),
    ("Rabbit", -0.123, 0.745),
    ("San Marco", -0.75, 0.0),
    ("Siegel", -0.391, -0.587),
];

fn save_failed(loc: &Localizer, error: &str) -> String {
    loc.text_args(
        "formula-save-failed",
        "Couldn't save: { $error }",
        &[("error", error)],
    )
}

/// Parses decimal Julia seed strings into exact high-precision [`BigFixed`] values.
pub fn parse_julia_seed_inputs(re_str: &str, im_str: &str) -> Result<(BigFixed, BigFixed), String> {
    let re_s = re_str.trim();
    let im_s = im_str.trim();
    if re_s.is_empty() || im_s.is_empty() {
        return Err("Seed Re and Im must both be provided".to_string());
    }
    let frac = BigFixed::required_frac_limbs_for_decimal(re_s)
        .max(BigFixed::required_frac_limbs_for_decimal(im_s));
    let re = BigFixed::from_decimal_str(re_s, frac)?;
    let im = BigFixed::from_decimal_str(im_s, frac)?;
    Ok((re, im))
}

/// Formula gallery, Julia seed editor, `z0_offset`, explorers, and plane controls
/// for the `Fractal` Inspector tab.
pub struct FormulaInspectorSection {
    saved: SavedFormulas,
    thumbnails: Thumbnails,
    editor: FormulaEditor,
    selected_category: Option<FormulaCategory>,
    search_query: String,
    save_name_draft: String,
    /// The saved formula being renamed, by position, and the draft of its name.
    rename: Option<(usize, String)>,
    feedback: Option<(String, bool)>,
    seed_re_draft: String,
    seed_im_draft: String,
    last_synced_seed: Option<(String, String)>,
    seed_focused_prev_frame: bool,
    seed_feedback: Option<(String, bool)>,
}

impl Default for FormulaInspectorSection {
    fn default() -> Self {
        Self::new(SavedFormulas::default())
    }
}

/// What a card in the gallery selects.
enum CardKind {
    BuiltIn,
    /// A saved formula, by position in the list.
    Saved(usize, SavedFormula),
    /// The active or last user formula, which isn't saved.
    Unsaved,
}

struct Card {
    /// Identifies the thumbnail. It changes with anything the thumbnail shows.
    key: String,
    name: String,
    formula: Formula,
    selected: bool,
    kind: CardKind,
}

impl Card {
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

/// Thumbnails of the cards, drawn a few rows at a time within a budget per frame, so that a
/// slow user formula doesn't hold up the interface.
#[derive(Default)]
struct Thumbnails {
    textures: HashMap<String, TextureHandle>,
    /// The thumbnail being drawn, by key.
    pending: Option<(String, ThumbnailJob)>,
    rgba_scratch: Vec<u8>,
    palette: Option<TrueColorPalette>,
}

impl Thumbnails {
    fn get(&self, key: &str) -> Option<&TextureHandle> {
        self.textures.get(key)
    }

    /// Draws the missing thumbnails of `cards` in order, or those of another size. A texture
    /// of the old size stays until the new one is ready.
    fn warm_refs(&mut self, ctx: &egui::Context, cards: &[&Card], width: usize, height: usize) {
        let missing = |textures: &HashMap<String, TextureHandle>, card: &Card| {
            textures
                .get(&card.key)
                .is_none_or(|tex| tex.resolution() != [width, height])
        };
        let wanted = |key: &str, job: &ThumbnailJob| {
            job.size() == (width, height) && cards.iter().any(|card| card.key == key)
        };
        if self
            .pending
            .as_ref()
            .is_some_and(|(key, job)| !wanted(key, job))
        {
            self.pending = None;
        }
        let start = Instant::now();
        let palette = self
            .palette
            .get_or_insert_with(TrueColorPalette::xaos_default);
        loop {
            if self.pending.is_none() {
                let Some(card) = cards.iter().find(|card| missing(&self.textures, card)) else {
                    return;
                };
                self.pending = Some((card.key.clone(), card.job(width, height)));
            }
            let (key, job) = self.pending.as_mut().expect("a thumbnail is pending");
            while !job.draw_rows(THUMB_ROWS_PER_STEP, palette) {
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
            self.textures.insert(key.clone(), tex);
            self.pending = None;
            if start.elapsed() > THUMB_BUDGET {
                ctx.request_repaint();
                return;
            }
        }
    }
}

impl FormulaInspectorSection {
    pub fn new(saved: SavedFormulas) -> Self {
        Self {
            saved,
            thumbnails: Thumbnails::default(),
            editor: FormulaEditor::default(),
            selected_category: None,
            search_query: String::new(),
            save_name_draft: String::new(),
            rename: None,
            feedback: None,
            seed_re_draft: String::new(),
            seed_im_draft: String::new(),
            last_synced_seed: None,
            seed_focused_prev_frame: false,
            seed_feedback: None,
        }
    }

    /// The cards that the category and the search leave, built-in formulas first.
    fn cards(&self, session: &SessionController) -> (Vec<Card>, Vec<Card>) {
        let query = self.search_query.trim().to_lowercase();
        let found = |texts: &[&str]| {
            query.is_empty()
                || texts
                    .iter()
                    .any(|text| text.to_lowercase().contains(&query))
        };
        let active = &session.state().formula;
        let built_in = FormulaId::ALL
            .into_iter()
            .filter(|id| {
                self.selected_category
                    .is_none_or(|cat| id.meta().category == cat)
            })
            .map(Formula::from)
            .filter(|formula| {
                let meta = formula.meta();
                found(&[meta.display_name, meta.shortname])
            })
            .map(|formula| Card {
                key: formula.meta().shortname.to_string(),
                name: formula.meta().display_name.to_string(),
                selected: *active == formula,
                formula,
                kind: CardKind::BuiltIn,
            })
            .collect();
        if self
            .selected_category
            .is_some_and(|cat| cat != FormulaCategory::User)
        {
            return (built_in, Vec::new());
        }

        let saved = self.saved.snapshot();
        let mut user = Vec::new();
        let unsaved = session.user_formula();
        let unsaved_user = unsaved.as_user().expect("a user formula");
        if !saved.iter().any(|entry| entry.shows(unsaved_user)) {
            let text = unsaved_user.formula();
            if found(&[text]) {
                user.push(Card {
                    key: format!("user\u{1}{text}\u{1}{}", unsaved_user.initial()),
                    name: self.saved.formula_name(&unsaved),
                    selected: *active == unsaved,
                    formula: unsaved.clone(),
                    kind: CardKind::Unsaved,
                });
            }
        }
        for (index, entry) in saved.into_iter().enumerate() {
            if !found(&[&entry.name, &entry.expression]) {
                continue;
            }
            let Ok(formula) = entry.formula() else {
                continue;
            };
            // Everything the thumbnail shows, but not the name.
            let key = format!(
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
            user.push(Card {
                key,
                name: entry.name.clone(),
                selected: active.as_user().is_some_and(|user| entry.shows(user)),
                formula,
                kind: CardKind::Saved(index, entry),
            });
        }
        (built_in, user)
    }

    /// Saves the active user formula with the view and bailout, or updates its entry.
    fn save_active(&mut self, session: &SessionController, loc: &Localizer) {
        let state = session.state();
        let draft = self.save_name_draft.trim().to_string();
        let Some(user) = state.formula.as_user() else {
            return;
        };
        let name = if draft.is_empty() {
            self.saved.formula_name(&state.formula)
        } else {
            draft
        };
        let Some(entry) = SavedFormula::from_state(&name, state) else {
            return;
        };
        let result = self
            .saved
            .update(|list| match list.iter_mut().find(|e| e.shows(user)) {
                Some(existing) => *existing = entry,
                None => list.push(entry),
            });
        self.save_name_draft.clear();
        self.feedback = Some(match result {
            Ok(()) => (
                loc.text_args("formula-saved", "Saved as { $name }", &[("name", &name)]),
                false,
            ),
            Err(error) => (save_failed(loc, &error), true),
        });
    }

    /// Applies a change to the saved list and reports a failure to save it.
    fn change_saved(&mut self, loc: &Localizer, change: impl FnOnce(&mut Vec<SavedFormula>)) {
        if let Err(error) = self.saved.update(change) {
            self.feedback = Some((save_failed(loc, &error), true));
        }
    }

    /// Shows a group of cards in two columns.
    fn show_cards(
        &mut self,
        ui: &mut egui::Ui,
        loc: &Localizer,
        session: &mut SessionController,
        cards: Vec<Card>,
        card_w: f32,
    ) {
        let thumb_size = Vec2::new(card_w, card_w / THUMB_ASPECT_RATIO);
        egui::Grid::new(ui.next_auto_id())
            .num_columns(2)
            .spacing(Vec2::new(6.0, 6.0))
            .show(ui, |ui| {
                for (idx, card) in cards.into_iter().enumerate() {
                    let card_size = Vec2::new(card_w, thumb_size.y + 24.0);
                    let (rect, resp) = ui.allocate_exact_size(card_size, Sense::click());
                    let painter = ui.painter().with_clip_rect(ui.clip_rect().intersect(rect));
                    if card.selected || resp.hovered() {
                        let bg = if card.selected {
                            Color32::from_rgba_unmultiplied(64, 128, 220, 72)
                        } else {
                            Color32::from_rgba_unmultiplied(255, 255, 255, 22)
                        };
                        painter.rect_filled(rect, CornerRadius::same(6), bg);
                    }
                    let thumb_rect = egui::Rect::from_min_size(rect.min, thumb_size);
                    if let Some(tex) = self.thumbnails.get(&card.key) {
                        let uv =
                            egui::Rect::from_min_max(egui::Pos2::ZERO, egui::Pos2::new(1.0, 1.0));
                        painter.image(tex.id(), thumb_rect, uv, Color32::WHITE);
                    } else {
                        painter.rect_filled(
                            thumb_rect,
                            CornerRadius::same(2),
                            Color32::from_rgb(24, 28, 36),
                        );
                    }
                    painter.text(
                        egui::Pos2::new(rect.center().x, rect.max.y - 10.0),
                        egui::Align2::CENTER_CENTER,
                        &card.name,
                        egui::FontId::proportional(11.5),
                        if card.selected {
                            ui.visuals().selection.stroke.color
                        } else {
                            ui.visuals().text_color()
                        },
                    );

                    let hover = match &card.formula.as_user() {
                        Some(user) => format!("{}\nz = {}", card.name, user.formula()),
                        None => card.name.clone(),
                    };
                    let resp = resp
                        .on_hover_text(hover)
                        .on_hover_cursor(egui::CursorIcon::PointingHand);
                    // As in XaoS, the active formula goes back to its start view.
                    if resp.clicked() {
                        match &card.kind {
                            CardKind::Saved(_, saved) => session.set_formula_at(
                                format!("Formula: {}", card.name),
                                card.formula.clone(),
                                saved.viewport(),
                                saved.mode(),
                                saved.bailout_sq,
                            ),
                            CardKind::BuiltIn | CardKind::Unsaved => {
                                session.set_formula(card.formula.clone());
                            }
                        }
                    }
                    if let CardKind::Saved(index, saved) = &card.kind {
                        self.saved_card_menu(&resp, loc, *index, saved);
                    }
                    if idx % 2 == 1 {
                        ui.end_row();
                    }
                }
            });
    }

    /// Renames or deletes a saved formula from its context menu.
    fn saved_card_menu(
        &mut self,
        resp: &egui::Response,
        loc: &Localizer,
        index: usize,
        saved: &SavedFormula,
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
        let expected = saved.clone();
        // The list may have changed since the cards were built, so the entry is checked.
        match change {
            Some(Some(name)) if !name.is_empty() => {
                self.change_saved(loc, |list| {
                    if list.get(index) == Some(&expected) {
                        list[index].name = name;
                    }
                });
                self.rename = None;
            }
            Some(None) => {
                self.change_saved(loc, |list| {
                    if list.get(index) == Some(&expected) {
                        list.remove(index);
                    }
                });
                self.rename = None;
            }
            _ => {}
        }
    }

    fn sync_seed_drafts(&mut self, re: &BigFixed, im: &BigFixed) {
        let re_s = re.to_decimal_string(16);
        let im_s = im.to_decimal_string(16);
        self.seed_re_draft = re_s.clone();
        self.seed_im_draft = im_s.clone();
        self.last_synced_seed = Some((re_s, im_s));
    }
}

impl InspectorSection for FormulaInspectorSection {
    fn id(&self) -> &'static str {
        "fractal.formula"
    }

    fn tab(&self) -> InspectorTab {
        InspectorTab::Fractal
    }

    fn title_key(&self) -> &'static str {
        "inspector-section-fractal"
    }

    fn default_title(&self) -> &'static str {
        "Formula & Plane"
    }

    fn order(&self) -> i32 {
        0
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, session: &mut SessionController) {
        let loc = ctx.localizer;
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };

        let active_formula = session.state().formula.clone();

        ui.heading(loc.text_or("formula-gallery-heading", "Formula Gallery"));
        ui.horizontal(|ui| {
            ui.label(RichText::new(loc.text_or("formula-active", "Active:")).strong());
            ui.label(self.saved.formula_name(&active_formula));
        });
        ui.add_space(4.0);

        ui.add(
            TextEdit::singleline(&mut self.search_query)
                .hint_text(loc.text_or("formula-search-hint", "Search formulas..."))
                .desired_width(f32::INFINITY),
        );
        ui.add_space(3.0);

        ui.horizontal_wrapped(|ui| {
            ui.spacing_mut().item_spacing = Vec2::new(4.0, 3.0);
            if ui
                .selectable_label(
                    self.selected_category.is_none(),
                    loc.text_or("formula-category-all", "All"),
                )
                .clicked()
            {
                self.selected_category = None;
            }
            for cat in FormulaCategory::ALL.into_iter().chain([FormulaCategory::User]) {
                let short = match cat {
                    FormulaCategory::Geometric => "IFS",
                    other => other.display_name(),
                };
                if ui
                    .selectable_label(self.selected_category == Some(cat), short)
                    .clicked()
                {
                    self.selected_category = Some(cat);
                }
            }
        });
        ui.add_space(4.0);

        let (built_in, user) = self.cards(session);
        let show_user = self
            .selected_category
            .is_none_or(|cat| cat == FormulaCategory::User);
        let mut missing_examples = self.saved.snapshot();
        let can_restore = SavedFormula::restore_examples(&mut missing_examples) > 0;

        egui::ScrollArea::vertical()
            .id_salt("formula_gallery_scroll")
            .max_height(260.0)
            .auto_shrink([false, true])
            .show(ui, |ui| {
                let card_w = ((ui.available_width() - 6.0) * 0.5).max(1.0);
                let render_w = (card_w * ui.ctx().pixels_per_point())
                    .ceil()
                    .clamp(48.0, 512.0) as usize;
                let render_h = (render_w as f32 / THUMB_ASPECT_RATIO).round() as usize;
                // Built-in thumbnails are quick, so they come first.
                let wanted: Vec<&Card> = built_in.iter().chain(&user).collect();
                self.thumbnails
                    .warm_refs(ui.ctx(), &wanted, render_w, render_h);

                if !built_in.is_empty() {
                    ui.label(
                        RichText::new(loc.text_or("formula-group-built-in", "Built-in")).strong(),
                    );
                    self.show_cards(ui, loc, session, built_in, card_w);
                }
                if show_user {
                    ui.add_space(6.0);
                    ui.label(
                        RichText::new(loc.text_or("formula-group-user", "User formulas")).strong(),
                    );
                    self.show_cards(ui, loc, session, user, card_w);
                    if can_restore
                        && ui
                            .add(
                                IconButton::new(icons::RESTART, loc.text_or("formula-restore-examples", "Restore examples"))
                                    .small(),
                            )
                            .clicked()
                    {
                        self.change_saved(loc, |list| {
                            SavedFormula::restore_examples(list);
                        });
                    }
                }
            });

        ui.add_space(6.0);
        // A click in the gallery may have changed the formula in this frame.
        if session.state().formula.as_user().is_some() {
            let editor = ui.scope(|ui| self.editor.show(ui, loc, session)).response;
            anchor::mark_part(ui, InspectorPart::UserFormula, &editor);
            ui.horizontal(|ui| {
                let button = IconButton::new(icons::SAVE, loc.text_or("formula-save", "Save"));
                let taken = button.width(ui) + ui.spacing().item_spacing.x;
                let input_w = (ui.available_width() - taken).max(80.0);
                ui.add(
                    TextEdit::singleline(&mut self.save_name_draft)
                        .hint_text(loc.text_or("formula-save-name-hint", "Name..."))
                        .desired_width(input_w),
                );
                if ui.add(button).clicked() {
                    self.save_active(session, loc);
                }
            });
        }
        if let Some((message, error)) = &self.feedback {
            if *error {
                ui.colored_label(Color32::from_rgb(255, 130, 120), message);
            } else {
                ui.weak(message);
            }
        }

        ui.add_space(8.0);
        ui.separator();

        // --- Mode & Julia Seed ---
        ui.label(RichText::new(loc.text_or("formula-mode-heading", "Mode & Julia Seed")).strong());
        ui.colored_label(
            ui.visuals().weak_text_color(),
            loc.text_or("formula-mode-shortcut", "Shortcut: M toggles Parameter / Julia"),
        );
        let is_julia = session.state().mode.is_julia();
        ui.horizontal(|ui| {
            if ui
                .selectable_label(!is_julia, loc.text_or("formula-mode-parameter", "Parameter"))
                .clicked()
                && is_julia
            {
                session.set_mode(FractalMode::Parameter);
            }
            if ui
                .selectable_label(is_julia, loc.text_or("formula-mode-julia", "Julia"))
                .clicked()
                && !is_julia
            {
                session.toggle_julia_mode(None);
            }
        });

        if let FractalMode::Julia { seed_re, seed_im } = session.state().mode.clone() {
            let cur_re = seed_re.to_decimal_string(16);
            let cur_im = seed_im.to_decimal_string(16);
            let external_changed = self
                .last_synced_seed
                .as_ref()
                .is_none_or(|(r, i)| *r != cur_re || *i != cur_im);
            if external_changed && !self.seed_focused_prev_frame {
                self.sync_seed_drafts(&seed_re, &seed_im);
            }

            let mut commit_enter = false;
            let mut focused = false;
            ui.add_space(4.0);
            ui.horizontal(|ui| {
                ui.label(RichText::new("Re").small().monospace());
                let r_re = ui.add(
                    TextEdit::singleline(&mut self.seed_re_draft)
                        .font(egui::TextStyle::Monospace)
                        .desired_width(f32::INFINITY),
                );
                focused |= r_re.has_focus();
                if r_re.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter)) {
                    commit_enter = true;
                }
            });
            ui.horizontal(|ui| {
                ui.label(RichText::new("Im").small().monospace());
                let r_im = ui.add(
                    TextEdit::singleline(&mut self.seed_im_draft)
                        .font(egui::TextStyle::Monospace)
                        .desired_width(f32::INFINITY),
                );
                focused |= r_im.has_focus();
                if r_im.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter)) {
                    commit_enter = true;
                }
            });
            self.seed_focused_prev_frame = focused;

            ui.horizontal(|ui| {
                if ui
                    .small_button(loc.text_or("formula-apply-seed", "Apply Seed"))
                    .clicked()
                    || commit_enter
                {
                    match parse_julia_seed_inputs(&self.seed_re_draft, &self.seed_im_draft) {
                        Ok((re, im)) => {
                            self.sync_seed_drafts(&re, &im);
                            session.set_julia_seed(re, im);
                            self.seed_feedback = Some((
                                loc.text_or("formula-seed-applied", "Applied seed"),
                                false,
                            ));
                        }
                        Err(e) => self.seed_feedback = Some((e, true)),
                    }
                }
            });
            if let Some((ref msg, is_err)) = self.seed_feedback {
                ui.colored_label(
                    if is_err {
                        Color32::from_rgb(255, 130, 120)
                    } else {
                        ui.visuals().weak_text_color()
                    },
                    msg,
                );
            }

            ui.horizontal_wrapped(|ui| {
                ui.spacing_mut().item_spacing = Vec2::new(4.0, 3.0);
                for (label, re, im) in JULIA_PRESETS {
                    if ui.small_button(label).clicked() {
                        let br = BigFixed::from_f64(re, 2);
                        let bi = BigFixed::from_f64(im, 2);
                        self.sync_seed_drafts(&br, &bi);
                        session.set_julia_seed(br, bi);
                        self.seed_feedback = None;
                    }
                }
            });
        }

        ui.add_space(8.0);
        ui.separator();

        // --- Initial z0 offset (bre, bim) ---
        let (mut z0_re, mut z0_im) = session.state().z0_offset;
        ui.horizontal(|ui| {
            let heading = ui
                .label(RichText::new(loc.text_or("formula-z0-heading", "Initial Value (z₀)")).strong());
            anchor::mark_part(ui, InspectorPart::InitialValue, &heading);
            if (z0_re != 0.0 || z0_im != 0.0)
                && ui.add(IconButton::new(icons::RESTART, loc.text_or("ui-reset", "Reset")).small()).clicked()
            {
                session.reset_z0_offset();
                z0_re = 0.0;
                z0_im = 0.0;
            }
        });
        let mut z0_changed = false;
        ui.horizontal(|ui| {
            ui.label("Re");
            z0_changed |= ui
                .add(
                    DragValue::new(&mut z0_re)
                        .speed(0.005)
                        .range(-2.0..=2.0)
                        .fixed_decimals(4),
                )
                .changed();
            ui.add_space(8.0);
            ui.label("Im");
            z0_changed |= ui
                .add(
                    DragValue::new(&mut z0_im)
                        .speed(0.005)
                        .range(-2.0..=2.0)
                        .fixed_decimals(4),
                )
                .changed();
        });
        if z0_changed {
            session.set_z0_offset(z0_re, z0_im);
        }

        ui.add_space(8.0);
        ui.separator();

        // --- Interactive Explorers ---
        ui.label(
            RichText::new(loc.text_or("formula-explorers-heading", "Interactive Explorers"))
                .strong(),
        );
        let explorer_mode = session.state().julia_explorer_mode;
        ui.horizontal(|ui| {
            ui.label(loc.text_or("formula-explorer-julia", "Julia:"));
            if ui
                .selectable_label(
                    explorer_mode == JuliaExplorerMode::Off,
                    loc.text_or("formula-explorer-off", "Off"),
                )
                .clicked()
            {
                session.set_julia_explorer_mode(JuliaExplorerMode::Off);
            }
            if ui
                .selectable_label(
                    explorer_mode == JuliaExplorerMode::Pip,
                    loc.text_or("formula-explorer-pip", "PiP (J)"),
                )
                .clicked()
            {
                session.set_julia_explorer_mode(JuliaExplorerMode::Pip);
            }
            if ui
                .selectable_label(
                    explorer_mode == JuliaExplorerMode::SplitView,
                    loc.text_or("formula-explorer-split", "Split"),
                )
                .clicked()
            {
                session.set_julia_explorer_mode(JuliaExplorerMode::SplitView);
            }
        });
        let mut orbit_on = session.state().orbit_inspector_enabled;
        if ui
            .checkbox(
                &mut orbit_on,
                loc.text_or("formula-orbit-inspector", "Orbit Inspector (O)"),
            )
            .changed()
        {
            session.set_orbit_inspector(orbit_on);
        }

        ui.add_space(8.0);
        ui.separator();

        // --- Complex Plane ---
        let active_plane = session.state().plane;
        ui.horizontal(|ui| {
            let heading = ui
                .label(RichText::new(loc.text_or("formula-plane-heading", "Complex Plane")).strong());
            anchor::mark_part(ui, InspectorPart::Plane, &heading);
            if active_plane != PlaneTransform::Mu
                && ui
                    .add(
                        IconButton::new(icons::RESTART, loc.text_or("formula-plane-reset", "Reset (μ)"))
                            .small(),
                    )
                    .clicked()
            {
                session.set_plane(PlaneTransform::Mu);
            }
        });
        ui.colored_label(
            ui.visuals().weak_text_color(),
            loc.text_or(
                "formula-plane-shortcut",
                "Shortcut: I cycles planes • Cmd/Ctrl+K to search",
            ),
        );
        ui.add_space(4.0);

        for plane in PlaneTransform::ALL {
            let selected = plane == active_plane;
            if ui
                .selectable_label(selected, format!("  {}", plane.display_name()))
                .clicked()
                && !selected
            {
                session.set_plane(plane);
            }
        }

        ui.add_space(6.0);
        if session.state().fractal_spec().supports_perturbation() {
            ui.colored_label(
                ui.visuals().weak_text_color(),
                loc.text_or(
                    "formula-note-perturbation",
                    "Deep-zoom perturbation & BLA active on μ (auto-engages past 1e13×).",
                ),
            );
        } else {
            ui.colored_label(
                ui.visuals().weak_text_color(),
                loc.text_or(
                    "formula-note-simd",
                    "Uses fast 4-wide f64 SIMD with pole guards and exact symmetry mirroring.",
                ),
            );
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn clicking_the_name_field_keeps_the_rename_menu_open() {
        let ctx = egui::Context::default();
        let localizer = Localizer::for_locale("en-US");
        let mut section = FormulaInspectorSection::new(SavedFormulas::default());
        let saved = SavedFormula::examples().remove(0);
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
                section.saved_card_menu(&card, &localizer, 0, &saved);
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
        assert!(!click(egui::pos2(390.0, 290.0), egui::PointerButton::Primary));
    }

    #[test]
    fn clicking_the_active_card_goes_back_to_its_start_view() {
        let localizer = Localizer::for_locale("en-US");
        let saved = SavedFormula::examples().remove(0);
        let mut section =
            FormulaInspectorSection::new(SavedFormulas::new(vec![saved.clone()], None));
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
            let ctx = egui::Context::default();
            let mut click = |session: &mut SessionController| {
                let pos = egui::pos2(50.0, 40.0);
                let press = |pressed| egui::Event::PointerButton {
                    pos,
                    button: egui::PointerButton::Primary,
                    pressed,
                    modifiers: egui::Modifiers::NONE,
                };
                for event in [
                    egui::Event::PointerMoved(pos),
                    press(true),
                    press(false),
                ] {
                    let input = egui::RawInput {
                        screen_rect: Some(egui::Rect::from_min_size(
                            egui::Pos2::ZERO,
                            egui::vec2(400.0, 300.0),
                        )),
                        events: vec![event],
                        ..Default::default()
                    };
                    crate::gui::test_frame(&ctx, input, |ui| {
                        let (built_in_cards, user) = section.cards(session);
                        let cards = built_in_cards.into_iter().chain(user);
                        let active: Vec<Card> = cards.filter(|card| card.selected).collect();
                        assert_eq!(active.len(), 1);
                        let is_built_in = matches!(active[0].kind, CardKind::BuiltIn);
                        assert_eq!(is_built_in, built_in);
                        section.show_cards(ui, &localizer, session, active, 150.0);
                    });
                }
            };
            let start = session.state().clone();
            let steps = session.history().len();
            click(&mut session);
            assert_eq!(session.history().len(), steps, "already at the start view");

            session.set_view(BigFixed::zero(2), BigFixed::zero(2), 0.01, 0.01);
            session.record_history("Zoom");
            click(&mut session);
            assert_eq!(session.viewport().span_x, start.viewport.span_x);
            assert_eq!(session.history().len(), steps + 2);
            assert!(session.undo());
            assert_eq!(session.viewport().span_x, 0.01);
        }
    }

    #[test]
    fn parse_julia_seed_inputs_handles_high_precision_and_errors() {
        let (re, im) = parse_julia_seed_inputs(
            "-0.74364388703715870475219150611477",
            "0.13182590420531197493124567890123",
        )
        .expect("high-precision seed must parse");
        assert!(re.frac_limbs() >= 2);
        assert!(im.frac_limbs() >= 2);
        assert!((re.to_f64() - (-0.7436438870371587)).abs() < 1e-15);
        assert!((im.to_f64() - 0.13182590420531197).abs() < 1e-15);

        assert!(parse_julia_seed_inputs("", "0.5").is_err());
        assert!(parse_julia_seed_inputs("0.5", "not-a-number").is_err());
    }
}
