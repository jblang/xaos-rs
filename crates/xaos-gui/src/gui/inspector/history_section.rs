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

//! Undo/redo history filmstrip for the `Position` tab.

use egui::{Color32, CornerRadius, Frame, Margin, RichText, Sense, Stroke, Vec2};
use xaos_core::nav::SessionController;

use super::anchor;
use super::saved_formulas::SavedFormulas;
use crate::gui::hud::format_magnification;
use crate::gui::icons::{self, IconButton};
use crate::gui::registry::{InspectorPart, InspectorSection, InspectorTab, InspectorUiContext};

/// The undo history. A user formula is named by its saved entry or else by its text.
#[derive(Default)]
pub struct HistoryInspectorSection {
    saved: SavedFormulas,
}

impl HistoryInspectorSection {
    pub fn new(saved: SavedFormulas) -> Self {
        Self { saved }
    }
}

impl InspectorSection for HistoryInspectorSection {
    fn id(&self) -> &'static str {
        "position.history"
    }
    fn tab(&self) -> InspectorTab {
        InspectorTab::Position
    }
    fn title_key(&self) -> &'static str {
        "history-heading"
    }
    fn default_title(&self) -> &'static str {
        "Undo / Redo History"
    }
    fn order(&self) -> i32 {
        10
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, session: &mut SessionController) {
        let loc = ctx.localizer;
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };
        ui.add_space(10.0);
        ui.separator();
        let heading =
            ui.label(RichText::new(loc.text_or("history-heading", "Undo / Redo History")).strong());
        anchor::mark_part(ui, InspectorPart::History, &heading);
        ui.add_space(4.0);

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
                .on_hover_text(
                    loc.text_or("history-redo-tooltip", "Redo (Cmd/Ctrl+Shift+Z)"),
                )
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

        ui.add_space(4.0);
        let entries_snapshot: Vec<(usize, String, String, f64, bool)> = session
            .history()
            .entries()
            .iter()
            .enumerate()
            .rev()
            .map(|(idx, e)| {
                (
                    idx,
                    e.label.clone(),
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
                        ui.label(
                            RichText::new(format!("#{} {label}", idx + 1))
                                .color(fg)
                                .small(),
                        );
                        ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                            ui.label(
                                RichText::new(format!(
                                    "{formula} · {}",
                                    format_magnification(zoom)
                                ))
                                .monospace()
                                .small()
                                .color(if active {
                                    Color32::from_rgba_unmultiplied(230, 240, 255, 220)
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
