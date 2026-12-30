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

//! `Fractal` inspector section: list of formulas, user formula editor,
//! Parameter/Julia mode with `BigFixed` seeds, initial `z0_offset`, live
//! Julia Explorer / Orbit Inspector toggles, and complex plane selector.

use egui::{
    Color32, DragValue, RichText, TextEdit, Ui, Vec2,
};
use xaos_core::bigfixed::BigFixed;
use xaos_core::fractal::{Formula, FractalMode, PlaneTransform};
use xaos_core::nav::{JuliaExplorerMode, SessionController};

use super::anchor;
use super::choice_row::{browse_row, choice_row};
use super::formula_editor::FormulaEditor;
use super::formula_gallery::{delete_formula, formula_cards, save_failed};
use super::saved_formulas::SavedFormulas;
use crate::gui::icons::{self, IconButton};
use crate::gui::registry::{
    InspectorPart, InspectorSection, InspectorTab, InspectorUiContext, KeyMenu,
};
use xaos_headless::i18n::Localizer;

const JULIA_PRESETS: [(&str, f64, f64); 4] = [
    ("Dendrite", 0.0, 1.0),
    ("Rabbit", -0.123, 0.745),
    ("San Marco", -0.75, 0.0),
    ("Siegel", -0.391, -0.587),
];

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

/// Formula list, Julia seed editor, `z0_offset`, explorers, and plane controls
/// for the `Fractal` Inspector tab.
pub struct FormulaInspectorSection {
    saved: SavedFormulas,
    editor: FormulaEditor,
    save_name_draft: String,
    /// The formula that the name was filled in for, and the name of its entry.
    named: Option<(Formula, Option<String>)>,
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

impl FormulaInspectorSection {
    pub fn new(saved: SavedFormulas) -> Self {
        Self {
            saved,
            editor: FormulaEditor::default(),
            save_name_draft: String::new(),
            named: None,
            feedback: None,
            seed_re_draft: String::new(),
            seed_im_draft: String::new(),
            last_synced_seed: None,
            seed_focused_prev_frame: false,
            seed_feedback: None,
        }
    }

    /// The name to save the active formula as.
    fn save_name(&self, session: &SessionController) -> String {
        match self.save_name_draft.trim() {
            "" => self.saved.formula_name(&session.state().formula),
            name => name.to_string(),
        }
    }

    /// Fills in the name when another formula or entry is active. A formula `edited` here keeps
    /// the name, so that saving it updates its entry.
    fn sync_name(&mut self, session: &SessionController, edited: bool) {
        let formula = &session.state().formula;
        let name = self.saved.name_of(formula);
        let active = Some((formula.clone(), name.clone()));
        if self.named == active {
            return;
        }
        self.named = active;
        self.feedback = None;
        if name.is_none() && edited {
            return;
        }
        // An undo after deleting offers the old name again.
        let name = name.or_else(|| self.saved.deleted_name(formula));
        self.save_name_draft = name.unwrap_or_default();
    }

    /// Saves the active user formula with the view and bailout, in place of the entry with the
    /// same name if there is one. Text that isn't applied yet is applied first.
    fn save_active(&mut self, session: &mut SessionController, loc: &Localizer) {
        let applied = self.editor.apply_drafts(session);
        self.sync_name(session, true);
        if !applied {
            return;
        }
        let name = self.save_name(session);
        let result = self.saved.save(&name, session.state());
        self.sync_name(session, false);
        self.feedback = Some(match result {
            Ok(()) => (
                loc.text_args("formula-saved", "Saved as { $name }", &[("name", &name)]),
                false,
            ),
            Err(error) => (save_failed(loc, &error), true),
        });
    }

    /// Deletes the entry that has the name in the field.
    fn delete_named(&mut self, session: &mut SessionController, loc: &Localizer) {
        let name = self.save_name(session);
        let Some((index, entry)) = self.saved.named(&name, &session.state().formula) else {
            return;
        };
        let result = delete_formula(&self.saved, index, &entry, session);
        self.sync_name(session, false);
        self.feedback = result.err().map(|error| (save_failed(loc, &error), true));
    }

    /// The name of the active user formula, and the buttons to save and delete it.
    fn show_name_row(&mut self, ui: &mut Ui, loc: &Localizer, session: &mut SessionController) {
        ui.horizontal(|ui| {
            let button = IconButton::new(icons::SAVE, loc.text_or("formula-save", "Save"));
            // The delete button is square.
            let delete_width = ui.spacing().interact_size.y;
            let gaps = 2.0 * ui.spacing().item_spacing.x;
            let taken = button.width(ui) + delete_width + gaps;
            let input_w = (ui.available_width() - taken).max(80.0);
            let hint = match session.state().formula.as_user() {
                // The name it gets without one.
                Some(user) if !user.formula().trim().is_empty() => {
                    self.saved.formula_name(&session.state().formula)
                }
                _ => loc.text_or("formula-save-name-hint", "Name..."),
            };
            ui.add(
                TextEdit::singleline(&mut self.save_name_draft)
                    .hint_text(hint)
                    .desired_width(input_w),
            );
            if ui.add(button).clicked() {
                self.save_active(session, loc);
            }
            let name = self.save_name(session);
            let saved = self.saved.named(&name, &session.state().formula).is_some();
            let label = loc.text_or("formula-delete", "Delete");
            let delete = IconButton::only(icons::DELETE, label);
            if ui.add_enabled(saved, delete).clicked() {
                self.delete_named(session, loc);
            }
        });
        if let Some((message, error)) = &self.feedback {
            if *error {
                ui.colored_label(Color32::from_rgb(255, 130, 120), message);
            } else {
                ui.weak(message);
            }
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
        let open_menu = &mut ctx.open_menu;
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };

        let cards = formula_cards(&self.saved, session);
        let mut chosen = None;
        let id = "formula-heading";
        ui.label(RichText::new(loc.text_or(id, "Formula")).strong());
        let active = cards.iter().find(|card| card.selected);
        let active = active.map(|card| card.label()).unwrap_or_default();
        browse_row(ui, loc, id, &active, KeyMenu::Formula, open_menu, |ui| {
            for card in &cards {
                if ui.selectable_label(card.selected, card.label()).clicked() {
                    chosen = Some(card);
                }
            }
        });
        if let Some(card) = chosen {
            card.choose(&self.saved, session);
        }
        // A click in the list may have changed the formula in this frame.
        self.sync_name(session, false);
        if session.state().formula.as_user().is_some() {
            self.show_name_row(ui, loc, session);
            ui.add_space(6.0);
            let editor = ui.scope(|ui| self.editor.show(ui, loc, session)).response;
            anchor::mark_part(ui, InspectorPart::UserFormula, &editor);
            self.sync_name(session, true);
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
                ui.label(RichText::new("Re").monospace());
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
                ui.label(RichText::new("Im").monospace());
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
        ui.horizontal_wrapped(|ui| {
            let heading = ui.label(RichText::new(loc.text_or("formula-z0-heading", "Initial Value (z₀)")).strong());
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
        ui.label(RichText::new(loc.text_or("formula-explorers-heading", "Interactive Explorers")).strong());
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
        ui.horizontal_wrapped(|ui| {
            let heading = ui.label(RichText::new(loc.text_or("formula-plane-heading", "Complex Plane")).strong());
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
        let planes = PlaneTransform::ALL.map(|plane| (plane, plane.display_name()));
        let menu = KeyMenu::Plane;
        if let Some(plane) = choice_row(ui, loc, &planes, active_plane, menu, open_menu) {
            session.set_plane(plane);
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

    struct Fixture {
        saved: SavedFormulas,
        section: FormulaInspectorSection,
        session: SessionController,
        localizer: Localizer,
    }

    impl Fixture {
        /// Has the examples, and the one at `index` on screen.
        fn new(index: usize) -> Self {
            let saved = SavedFormulas::default();
            let mut fixture = Self {
                section: FormulaInspectorSection::new(saved.clone()),
                saved,
                session: SessionController::new(),
                localizer: Localizer::for_locale("en-US"),
            };
            let name = fixture.names()[index].clone();
            fixture.choose(&name);
            fixture
        }

        fn names(&self) -> Vec<String> {
            let list = self.saved.snapshot().into_iter();
            list.map(|entry| entry.name).collect()
        }

        fn choose(&mut self, name: &str) {
            let cards = formula_cards(&self.saved, &self.session);
            let card = cards.iter().find(|card| card.name == name).unwrap();
            card.choose(&self.saved, &mut self.session);
            self.section.sync_name(&self.session, false);
        }

        /// The name in the list. Only one entry may be selected.
        fn selected(&self) -> String {
            let mut cards = formula_cards(&self.saved, &self.session);
            cards.retain(|card| card.selected);
            assert_eq!(cards.len(), 1);
            cards.remove(0).name
        }

        fn edit(&mut self, text: &str) {
            let formula = Formula::user(text, "0").unwrap();
            assert!(self.session.edit_user_formula(formula));
            self.section.sync_name(&self.session, true);
        }

        fn save(&mut self) {
            self.section.save_active(&mut self.session, &self.localizer);
        }

        fn delete(&mut self) {
            self.section.delete_named(&mut self.session, &self.localizer);
        }
    }

    #[test]
    fn saving_under_the_same_name_overwrites_and_under_a_new_one_adds() {
        let mut fixture = Fixture::new(1);
        let names = fixture.names();
        assert_eq!(fixture.section.save_name_draft, names[1]);

        // An edited formula keeps its name.
        fixture.edit("z^3+c+1");
        assert_eq!(fixture.section.save_name_draft, names[1]);
        fixture.save();
        assert_eq!(fixture.names(), names);
        assert_eq!(fixture.saved.snapshot()[1].expression, "z^3+c+1");
        assert_eq!(fixture.selected(), names[1]);

        // The same formula under another name is a copy, and the active one.
        fixture.section.save_name_draft = " Copy ".into();
        fixture.save();
        assert_eq!(fixture.names().len(), names.len() + 1);
        assert_eq!(fixture.names().last().unwrap(), "Copy");
        assert_eq!(fixture.selected(), "Copy");
        assert_eq!(fixture.section.save_name_draft, "Copy");
        // Both can be chosen, although they have the same text.
        fixture.choose(&names[1]);
        assert_eq!(fixture.selected(), names[1]);
        assert_eq!(fixture.section.save_name_draft, names[1]);

        // Another formula has nothing to do with the name that was there.
        fixture.session.set_formula(Formula::user("z^5+c", "0").unwrap());
        fixture.section.sync_name(&fixture.session, false);
        assert_eq!(fixture.section.save_name_draft, "");
        fixture.save();
        assert_eq!(fixture.names().last().unwrap(), "z^5+c");
    }

    #[test]
    fn deleting_goes_on_to_the_next_formula_and_can_be_undone() {
        let mut fixture = Fixture::new(1);
        let names = fixture.names();
        fixture.delete();
        assert!(!fixture.names().contains(&names[1]));
        assert_eq!(fixture.selected(), names[2]);
        assert_eq!(fixture.section.save_name_draft, names[2]);

        // Undo shows it again, and saving brings it back under its name.
        assert!(fixture.session.undo());
        fixture.section.sync_name(&fixture.session, false);
        assert_eq!(fixture.section.save_name_draft, names[1]);
        fixture.save();
        assert_eq!(fixture.selected(), names[1]);
        assert_eq!(fixture.names().len(), names.len());

        // It is the last one in the list now, so the one before it follows.
        fixture.delete();
        assert_eq!(&fixture.selected(), names.last().unwrap());

        // A deleted formula isn't offered again after a built-in one.
        fixture.session.set_formula(xaos_core::fractal::FormulaId::Mandel);
        let user = |fixture: &Fixture| {
            let cards = formula_cards(&fixture.saved, &fixture.session);
            cards.iter().filter(|card| !card.is_built_in()).count()
        };
        let count = user(&fixture);
        let (index, entry) = (0, fixture.saved.snapshot().remove(0));
        fixture.session.set_formula(entry.formula().unwrap());
        fixture.session.set_formula(xaos_core::fractal::FormulaId::Mandel);
        delete_formula(&fixture.saved, index, &entry, &mut fixture.session).unwrap();
        assert_eq!(user(&fixture), count - 1);
    }

    #[test]
    fn deleting_leaves_an_edited_or_the_only_formula_on_screen() {
        let mut fixture = Fixture::new(1);
        let names = fixture.names();
        fixture.edit("z^3+c+1");
        let edited = fixture.session.state().formula.clone();
        fixture.delete();
        assert!(!fixture.names().contains(&names[1]));
        assert_eq!(fixture.session.state().formula, edited);

        fixture.choose(&names[0]);
        fixture.saved.update(|list| list.truncate(1)).unwrap();
        let only = fixture.session.state().formula.clone();
        fixture.delete();
        assert!(fixture.names().is_empty());
        assert_eq!(fixture.session.state().formula, only);
        assert_eq!(fixture.section.save_name_draft, names[0]);
        // There is nothing left to delete.
        fixture.delete();
        fixture.save();
        assert_eq!(fixture.names(), [names[0].clone()]);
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
