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

//! Undo/redo history list for the `History` tab.

use std::collections::HashSet;
use std::sync::Arc;

use egui::{Color32, CornerRadius, Frame, Margin, RichText, Sense, Stroke, Vec2};
use xaos_core::nav::{SessionController, SessionState};
use xaos_headless::i18n::Localizer;

use super::saved_formulas::SavedFormulas;
use super::scene_gallery::{card_width, scene_row, thumbnail_size, SceneThumbnails};
use crate::gui::hud::format_magnification;
use crate::gui::icons::{self, IconButton};
use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// How soon to look again whether a movement is over.
const PREVIEW_DELAY: std::time::Duration = std::time::Duration::from_millis(200);

/// The undo history. A user formula is named by its saved entry or else by its text.
#[derive(Default)]
pub struct HistoryInspectorSection {
    saved: SavedFormulas,
    thumbnails: SceneThumbnails,
    /// The steps that have or may get a thumbnail. Their addresses are the keys, so they stay in
    /// memory until the thumbnails are gone. Otherwise a new step could get the address of an old
    /// one, and its picture.
    steps: Vec<Arc<SessionState>>,
}

/// The name of a step in the chosen language. The session names its steps in English. Other names,
/// such as those of formulas and scenes, stay as they are.
fn step_label(label: &str, loc: &Localizer) -> String {
    if loc.active_locale() == "en-US" {
        return label.to_string();
    }
    let kinds = [
        ("Formula: ", "formula-heading"),
        ("Scene: ", "menu-file"),
        ("Example: ", "examples-heading"),
        ("Bookmark: ", "inspector-tab-bookmarks"),
    ];
    for (prefix, key) in kinds {
        if let Some(name) = label.strip_prefix(prefix) {
            return format!(
                "{}: {name}",
                loc.text_or(key, prefix.trim_end_matches(": "))
            );
        }
    }
    let key = match label {
        "Initial" => "history-initial",
        "Edit" => "history-edit",
        "Zoom" | "Scroll Zoom" => "history-zoom",
        "Zoom Box" => "hud-mouse-zoom-box",
        "Pan" => "hud-mouse-pan",
        "Rotate" => "hud-mouse-rotate",
        "Jump to Target" => "view-jump",
        "Reset View" => "cmd-view-reset",
        "Edit Formula" => "formula-heading",
        "Parameter Mode" => "formula-mode-parameter",
        "Julia Mode" => "menu-julia-mode",
        "z0 Offset" => "formula-z0-heading",
        "Bailout" => "calc-bailout",
        "Default Palette" => "cmd-color-default-palette",
        "Random Palette" => "cmd-color-random-palette",
        "New" => "cmd-file-new",
        "Paste Position URL" => "view-paste-coords",
        _ => return label.to_string(),
    };
    loc.text_or(key, label)
}

fn preview_key(state: &Arc<SessionState>) -> String {
    format!("{:p}", Arc::as_ptr(state))
}

impl HistoryInspectorSection {
    pub fn new(saved: SavedFormulas) -> Self {
        Self {
            saved,
            ..Self::default()
        }
    }

    /// Forgets the thumbnails of all steps but these.
    fn keep_previews(&mut self, steps: Vec<Arc<SessionState>>) {
        let keys: HashSet<String> = steps.iter().map(preview_key).collect();
        self.thumbnails.retain(|key| keys.contains(key));
        self.steps = steps;
    }

    /// Shows the steps with thumbnails, one below the other, the newest one first. Returns the one that was clicked.
    fn show_previews(
        &mut self,
        ui: &mut egui::Ui,
        session: &SessionController,
        loc: &Localizer,
    ) -> Option<usize> {
        let history = session.history();
        let entries = history.entries();
        self.thumbnails.poll(ui.ctx());
        self.keep_previews(entries.iter().map(|e| Arc::clone(&e.state)).collect());

        let width = card_width(ui);
        let size = thumbnail_size(ui, width);
        let mut clicked = None;
        let mut visible = Vec::new();
        for (idx, entry) in entries.iter().enumerate().rev() {
            let formula = self.saved.formula_name(&entry.state.formula);
            let zoom = format_magnification(entry.state.viewport.zoom_factor());
            let response = scene_row(
                ui,
                &self.thumbnails,
                &preview_key(&entry.state),
                &format!("#{} {}", idx + 1, step_label(&entry.label, loc)),
                &format!("{formula} · {zoom}"),
                idx == history.cursor(),
                width,
            );
            if ui.is_rect_visible(response.rect) {
                visible.push(&entry.state);
            }
            if response.clicked() {
                clicked = Some(idx);
            }
        }

        // A zoom or drag changes its step in each frame, and needs the processor for itself.
        let moving = history.is_gesture_open()
            || session.kinematics().is_moving()
            || session.autopilot_enabled();
        if moving {
            ui.ctx().request_repaint_after(PREVIEW_DELAY);
        } else {
            for state in visible {
                self.thumbnails
                    .request(
                        ui.ctx(),
                        &preview_key(state),
                        size,
                        || Ok((**state).clone()),
                    );
            }
        }
        clicked
    }
}

impl InspectorSection for HistoryInspectorSection {
    fn id(&self) -> &'static str {
        "history.list"
    }
    fn tab(&self) -> InspectorTab {
        InspectorTab::History
    }
    fn title_key(&self) -> &'static str {
        "inspector-tab-history"
    }
    fn default_title(&self) -> &'static str {
        "History"
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, session: &mut SessionController) {
        let loc = ctx.localizer;
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };
        let can_undo = session.can_undo();
        let can_redo = session.can_redo();
        let hist_len = session.history().len();
        let cursor = session.history().cursor();

        ui.horizontal(|ui| {
            if ui
                .add_enabled(
                    can_undo,
                    IconButton::new(icons::UNDO, loc.text_or("cmd-edit-undo", "Undo")),
                )
                .on_hover_text(loc.text_or("history-undo-tooltip", "Undo (Cmd/Ctrl+Z or u)"))
                .clicked()
            {
                session.undo();
            }
            if ui
                .add_enabled(
                    can_redo,
                    IconButton::new(icons::REDO, loc.text_or("cmd-edit-redo", "Redo")),
                )
                .on_hover_text(loc.text_or("history-redo-tooltip", "Redo (Cmd/Ctrl+Shift+Z)"))
                .clicked()
            {
                session.redo();
            }
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                ui.colored_label(
                    ui.visuals().weak_text_color(),
                    RichText::new(format!("{} / {hist_len}", cursor + 1))
                        .monospace()
                        .small(),
                );
            });
        });

        let label = loc.text_or("history-show-previews", "Show previews");
        ui.checkbox(&mut ctx.history_previews, label);
        ui.add_space(4.0);
        if ctx.history_previews {
            if let Some(idx) = self.show_previews(ui, session, loc) {
                session.jump_to_history(idx);
            }
            return;
        }
        self.keep_previews(Vec::new());

        let entries_snapshot: Vec<(usize, String, String, f64, bool)> = session
            .history()
            .entries()
            .iter()
            .enumerate()
            .rev()
            .map(|(idx, e)| {
                (
                    idx,
                    step_label(&e.label, loc),
                    self.saved.formula_name(&e.state.formula),
                    e.state.viewport.zoom_factor(),
                    idx == cursor,
                )
            })
            .collect();

        let mut jump_to_idx: Option<usize> = None;
        for (idx, label, formula, zoom, active) in entries_snapshot {
            let bg = if active {
                ui.visuals().selection.bg_fill
            } else {
                Color32::from_rgba_unmultiplied(255, 255, 255, 10)
            };
            let fg = if active {
                Color32::WHITE
            } else {
                ui.visuals().text_color()
            };
            let stroke = if active {
                Stroke::new(1.0_f32, Color32::from_rgba_unmultiplied(255, 255, 255, 90))
            } else {
                Stroke::NONE
            };
            let resp = Frame::NONE
                .fill(bg)
                .stroke(stroke)
                .corner_radius(CornerRadius::same(5))
                .inner_margin(Margin::symmetric(7, 4))
                .show(ui, |ui| {
                    ui.horizontal(|ui| {
                        let (dot_rect, _) =
                            ui.allocate_exact_size(Vec2::new(8.0, 8.0), Sense::hover());
                        let dot_color = if active {
                            Color32::from_rgb(130, 210, 255)
                        } else {
                            Color32::from_rgba_unmultiplied(180, 190, 210, 110)
                        };
                        ui.painter()
                            .circle_filled(dot_rect.center(), 3.5_f32, dot_color);
                        ui.label(RichText::new(format!("#{} {label}", idx + 1)).color(fg));
                        ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                            ui.label(
                                RichText::new(format!(
                                    "{formula} · {}",
                                    format_magnification(zoom)
                                ))
                                .monospace()
                                .small()
                                .color(if active {
                                    Color32::WHITE
                                } else {
                                    ui.visuals().weak_text_color()
                                }),
                            );
                        });
                    });
                })
                .response
                .interact(Sense::click());
            if resp.hovered() {
                ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
            }
            if resp.clicked() {
                jump_to_idx = Some(idx);
            }
        }
        if let Some(idx) = jump_to_idx {
            session.jump_to_history(idx);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{Duration, Instant};

    fn show(
        ctx: &egui::Context,
        section: &mut HistoryInspectorSection,
        session: &mut SessionController,
        previews: bool,
    ) {
        let localizer = Localizer::for_locale("en-US");
        crate::gui::test_frame(
            ctx,
            egui::RawInput {
                screen_rect: Some(egui::Rect::from_min_size(
                    egui::Pos2::ZERO,
                    Vec2::new(350.0, 900.0),
                )),
                ..Default::default()
            },
            |ui| {
                let mut inspector =
                    InspectorUiContext::with_egui(InspectorTab::History, &localizer, ui);
                inspector.history_previews = previews;
                section.show(&mut inspector, session);
            },
        );
    }

    /// The textures of all steps, the oldest one first, once they are drawn.
    fn previews(
        ctx: &egui::Context,
        section: &mut HistoryInspectorSection,
        session: &mut SessionController,
    ) -> Vec<egui::TextureId> {
        let deadline = Instant::now() + Duration::from_secs(10);
        loop {
            show(ctx, section, session, true);
            let textures: Option<Vec<_>> = (session.history().entries().iter())
                .map(|e| section.thumbnails.texture(&preview_key(&e.state)))
                .map(|texture| texture.map(|t| t.id()))
                .collect();
            match textures {
                Some(textures) if !section.thumbnails.is_pending() => return textures,
                _ => assert!(Instant::now() < deadline, "timed out"),
            }
            std::thread::sleep(Duration::from_millis(2));
        }
    }

    #[cfg(feature = "i18n")]
    #[test]
    fn steps_have_names_in_the_chosen_language() {
        let (en, hu) = (Localizer::for_locale("en-US"), Localizer::for_locale("hu"));
        assert_eq!(step_label("Scroll Zoom", &en), "Scroll Zoom");
        assert_eq!(step_label("Scroll Zoom", &hu), "Nagyítás");
        assert_eq!(step_label("Formula: Octo", &hu), "Képlet: Octo");
        assert_eq!(step_label("Something new", &hu), "Something new");

        // The names that the session gives by itself.
        let mut session = SessionController::new();
        session.begin_gesture("Pan");
        session.end_gesture();
        session.toggle_julia_mode(None);
        session.toggle_julia_mode(None);
        session.reset_view();
        for entry in session.history().entries() {
            assert_ne!(step_label(&entry.label, &hu), entry.label);
        }
    }

    #[test]
    fn each_step_keeps_its_preview_until_it_leaves_the_history() {
        let ctx = egui::Context::default();
        let mut section = HistoryInspectorSection::default();
        let mut session = SessionController::new();
        let step = |session: &mut SessionController, iterations| {
            let mut state = session.state().clone();
            state.calculation.max_iterations_cap = iterations;
            session.restore_state_with_history("Step", state);
        };
        step(&mut session, 2000);
        step(&mut session, 3000);

        // Nothing is drawn without the checkbox.
        show(&ctx, &mut section, &mut session, false);
        assert!(!section.thumbnails.is_pending() && section.steps.is_empty());

        let first = previews(&ctx, &mut section, &mut session);
        assert_eq!(first.len(), 3);
        // Going back draws nothing again, and the undone steps keep their pictures.
        assert!(session.jump_to_history(0));
        assert_eq!(previews(&ctx, &mut section, &mut session), first);

        // A new step replaces the undone ones.
        step(&mut session, 4000);
        let after = previews(&ctx, &mut section, &mut session);
        assert_eq!(after.len(), 2);
        assert_eq!(after[0], first[0]);
        assert!(!first.contains(&after[1]));

        show(&ctx, &mut section, &mut session, false);
        for entry in session.history().entries() {
            let key = preview_key(&entry.state);
            assert!(section.thumbnails.texture(&key).is_none());
        }
    }

    #[test]
    fn previews_wait_for_the_end_of_a_gesture() {
        let ctx = egui::Context::default();
        let mut section = HistoryInspectorSection::default();
        let mut session = SessionController::new();
        session.begin_gesture("Pan");
        show(&ctx, &mut section, &mut session, true);
        assert!(!section.thumbnails.is_pending());
        session.end_gesture();
        show(&ctx, &mut section, &mut session, true);
        assert!(section.thumbnails.is_pending());
    }
}
