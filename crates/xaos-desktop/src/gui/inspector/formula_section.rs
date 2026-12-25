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
    render_formula_thumbnail, Formula, FormulaCategory, FormulaId, FractalMode, PlaneTransform,
};
use xaos_core::nav::{JuliaExplorerMode, SessionController};
use xaos_core::palette::TrueColorPalette;

use super::formula_editor::FormulaEditor;
use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};
use crate::gui::render_thread::pack_truecolor_to_rgba;
use crate::i18n::Localizer;

const THUMB_ASPECT_RATIO: f32 = 4.0 / 3.0;
const THUMB_WARMUP_PER_FRAME: usize = 1;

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

/// Formula gallery, Julia seed editor, `z0_offset`, explorers, and plane controls
/// for the `Fractal` Inspector tab.
#[derive(Default)]
pub struct FormulaInspectorSection {
    /// By short name. A user formula's thumbnail is replaced when its text changes.
    thumbnails: HashMap<&'static str, (Formula, TextureHandle)>,
    editor: FormulaEditor,
    rgba_scratch: Vec<u8>,
    selected_category: Option<FormulaCategory>,
    search_query: String,
    seed_re_draft: String,
    seed_im_draft: String,
    last_synced_seed: Option<(String, String)>,
    seed_focused_prev_frame: bool,
    seed_feedback: Option<(String, bool)>,
}

/// The name shown in the interface. Names of built-in formulas are not translated.
fn display_name(formula: &Formula, loc: &Localizer) -> String {
    let name = formula.meta().display_name;
    match formula {
        Formula::BuiltIn(_) => name.to_string(),
        Formula::User(_) => loc.text_or("formula-user-name", name),
    }
}

impl FormulaInspectorSection {
    pub fn new() -> Self {
        Self::default()
    }

    fn warm_thumbnails(
        &mut self,
        ctx: &egui::Context,
        user_formula: Formula,
        width: usize,
        height: usize,
    ) {
        let mut built = 0usize;
        let mut missing_more = false;
        // Built only when a thumbnail is missing, which is rare after the first frames.
        let mut palette = None;

        let formulas = FormulaId::ALL.map(Formula::from).into_iter();
        for formula in formulas.chain([user_formula]) {
            let name = formula.meta().shortname;
            if self
                .thumbnails
                .get(name)
                .is_some_and(|(shown, tex)| *shown == formula && tex.size() == [width, height])
            {
                continue;
            }
            if built >= THUMB_WARMUP_PER_FRAME {
                missing_more = true;
                break;
            }
            let pixels = render_formula_thumbnail(
                &formula,
                width,
                height,
                64,
                palette.get_or_insert_with(TrueColorPalette::xaos_default),
            );
            pack_truecolor_to_rgba(&pixels, &mut self.rgba_scratch);
            let image = egui::ColorImage::from_rgba_unmultiplied(
                [width, height],
                &self.rgba_scratch,
            );
            let tex = ctx.load_texture(
                format!("formula_thumb_{}", name),
                image,
                TextureOptions::LINEAR,
            );
            self.thumbnails.insert(name, (formula, tex));
            built += 1;
        }

        if missing_more {
            ctx.request_repaint();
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
            ui.label(display_name(&active_formula, loc));
        });
        if active_formula.as_user().is_some() {
            self.editor.show(ui, loc, session);
        }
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

        let query = self.search_query.trim().to_ascii_lowercase();
        let user_formula = session.user_formula();
        let filtered: Vec<Formula> = FormulaId::ALL
            .into_iter()
            .map(Formula::from)
            .chain([user_formula.clone()])
            .filter(|formula| {
                let meta = formula.meta();
                if let Some(cat) = self.selected_category {
                    if meta.category != cat {
                        return false;
                    }
                }
                if query.is_empty() {
                    return true;
                }
                meta.display_name.to_ascii_lowercase().contains(&query)
                    || display_name(formula, loc).to_lowercase().contains(&query)
                    || meta.shortname.contains(&query)
            })
            .collect();

        egui::ScrollArea::vertical()
            .id_salt("formula_gallery_scroll")
            .max_height(260.0)
            .auto_shrink([false, true])
            .show(ui, |ui| {
                let card_w = ((ui.available_width() - 6.0) * 0.5).max(1.0);
                let thumb_size = Vec2::new(card_w, card_w / THUMB_ASPECT_RATIO);
                let render_w = (card_w * ui.ctx().pixels_per_point())
                    .ceil()
                    .clamp(48.0, 512.0) as usize;
                let render_h = (render_w as f32 / THUMB_ASPECT_RATIO).round() as usize;
                self.warm_thumbnails(ui.ctx(), user_formula, render_w, render_h);
                egui::Grid::new("formula_gallery_grid")
                    .num_columns(2)
                    .spacing(Vec2::new(6.0, 6.0))
                    .show(ui, |ui| {
                        for (idx, formula) in filtered.into_iter().enumerate() {
                            let name = display_name(&formula, loc);
                            let selected = session.state().formula == formula;
                            let card_size = Vec2::new(card_w, thumb_size.y + 22.0);
                            let (rect, resp) = ui.allocate_exact_size(card_size, Sense::click());

                            let painter = ui
                                .painter()
                                .with_clip_rect(ui.clip_rect().intersect(rect));
                            if selected || resp.hovered() {
                                let bg = if selected {
                                    Color32::from_rgba_unmultiplied(64, 128, 220, 72)
                                } else {
                                    Color32::from_rgba_unmultiplied(255, 255, 255, 22)
                                };
                                painter.rect_filled(rect, CornerRadius::same(6), bg);
                            }

                            let thumb_rect = egui::Rect::from_min_size(rect.min, thumb_size);
                            if let Some((_, tex)) = self.thumbnails.get(formula.meta().shortname) {
                                painter.image(
                                    tex.id(),
                                    thumb_rect,
                                    egui::Rect::from_min_max(egui::Pos2::ZERO, egui::Pos2::new(1.0, 1.0)),
                                    Color32::WHITE,
                                );
                            } else {
                                painter.rect_filled(
                                    thumb_rect,
                                    CornerRadius::same(2),
                                    Color32::from_rgb(24, 28, 36),
                                );
                            }

                            painter.text(
                                egui::Pos2::new(rect.center().x, rect.max.y - 9.0),
                                egui::Align2::CENTER_CENTER,
                                &name,
                                egui::FontId::proportional(10.5),
                                if selected {
                                    ui.visuals().selection.stroke.color
                                } else {
                                    ui.visuals().text_color()
                                },
                            );

                            let resp = resp
                                .on_hover_text(name)
                                .on_hover_cursor(egui::CursorIcon::PointingHand);
                            if resp.clicked() && !selected {
                                session.set_formula(formula);
                            }
                            if idx % 2 == 1 {
                                ui.end_row();
                            }
                        }
                    });
            });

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
            ui.label(RichText::new(loc.text_or("formula-z0-heading", "Initial z₀ Offset")).strong());
            if (z0_re != 0.0 || z0_im != 0.0)
                && ui.small_button(loc.text_or("ui-reset", "Reset")).clicked()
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
            ui.label(RichText::new(loc.text_or("formula-plane-heading", "Complex Plane")).strong());
            if active_plane != PlaneTransform::Mu
                && ui
                    .small_button(loc.text_or("formula-plane-reset", "Reset (μ)"))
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
