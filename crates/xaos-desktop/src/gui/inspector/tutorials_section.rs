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

//! `Animate & Export` inspector section hosting session recording, bundled
//! XaoS tutorials (`.js`), and the converted example scenes gallery (`.xaos.json`).

use std::sync::{Arc, Mutex};

use egui::{Color32, CornerRadius, Frame, Margin, RichText, ScrollArea, Sense, TextEdit};
use xaos_core::nav::SessionController;

use crate::bundled_assets::{BUNDLED_EXAMPLES, BUNDLED_TUTORIALS};
use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// Action emitted by [`TutorialsInspectorSection`] and handled on the main app loop.
#[derive(Clone, Debug)]
pub enum ScriptUiAction {
    PlayTutorial { title: String, source: String },
    LoadExample { title: String, json: String },
    StartRecording,
    StopAndSaveRecording,
    PlayRecorded,
    ToggleConsole,
    OpenScriptDialog,
}

/// Shared state synchronizing [`TutorialsInspectorSection`] with `XaosApp`.
#[derive(Clone, Debug, Default)]
pub struct ScriptUiState {
    pub is_recording: bool,
    pub recorded_events: usize,
    pub has_recorded_script: bool,
    pub active_script: Option<String>,
    pub pending_actions: Vec<ScriptUiAction>,
}

/// Inspector section for Tutorials, Example Scenes, and `.js` Session Recording.
pub struct TutorialsInspectorSection {
    shared: Arc<Mutex<ScriptUiState>>,
    tut_query: String,
    ex_query: String,
}

impl TutorialsInspectorSection {
    pub fn new(shared: Arc<Mutex<ScriptUiState>>) -> Self {
        Self {
            shared,
            tut_query: String::new(),
            ex_query: String::new(),
        }
    }

    pub fn new_default() -> Self {
        Self::new(Arc::new(Mutex::new(ScriptUiState::default())))
    }
}

impl InspectorSection for TutorialsInspectorSection {
    fn id(&self) -> &'static str {
        "animate.tutorials"
    }

    fn tab(&self) -> InspectorTab {
        InspectorTab::AnimateExport
    }

    fn title_key(&self) -> &'static str {
        "inspector-section-tutorials"
    }

    fn default_title(&self) -> &'static str {
        "Tutorials & Scripts"
    }

    fn order(&self) -> i32 {
        0
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, _session: &mut SessionController) {
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };

        let (is_rec, rec_events, has_rec, active_name) = {
            let g = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            (
                g.is_recording,
                g.recorded_events,
                g.has_recorded_script,
                g.active_script.clone(),
            )
        };

        let mut actions = Vec::new();

        ui.heading("Tutorials & Scripts");
        ui.add_space(4.0);
        ui.label(RichText::new("JavaScript Recording & Console").strong());
        ui.add_space(3.0);

        ui.horizontal_wrapped(|ui| {
            if is_rec {
                if ui
                    .button(
                        RichText::new(format!("■ Stop & Save ({rec_events})"))
                            .color(Color32::from_rgb(255, 130, 130)),
                    )
                    .clicked()
                {
                    actions.push(ScriptUiAction::StopAndSaveRecording);
                }
            } else if ui.button("● Record .js").clicked() {
                actions.push(ScriptUiAction::StartRecording);
            }
            if ui
                .add_enabled(has_rec && !is_rec, egui::Button::new("Play Recorded"))
                .clicked()
            {
                actions.push(ScriptUiAction::PlayRecorded);
            }
            if ui.button("Open .js...").clicked() {
                actions.push(ScriptUiAction::OpenScriptDialog);
            }
            if ui
                .button("JS Console")
                .on_hover_text("Toggle JS Console (Cmd/Ctrl+Shift+J)")
                .clicked()
            {
                actions.push(ScriptUiAction::ToggleConsole);
            }
        });

        if let Some(ref name) = active_name {
            ui.add_space(2.0);
            ui.colored_label(
                Color32::from_rgb(130, 225, 175),
                RichText::new(format!("Playing: {name}")).small(),
            );
        }

        ui.add_space(8.0);
        ui.separator();
        ui.label(
            RichText::new(format!("Interactive Tutorials ({})", BUNDLED_TUTORIALS.len())).strong(),
        );
        ui.add(
            TextEdit::singleline(&mut self.tut_query)
                .hint_text("Filter tutorials...")
                .desired_width(f32::INFINITY),
        );
        ui.add_space(3.0);

        let tq = self.tut_query.trim().to_ascii_lowercase();
        ScrollArea::vertical()
            .id_salt("tutorials_list_scroll")
            .max_height(180.0)
            .show(ui, |ui| {
                for tut in BUNDLED_TUTORIALS {
                    if !tq.is_empty()
                        && !tut.title.to_ascii_lowercase().contains(&tq)
                        && !tut.id.contains(&tq)
                    {
                        continue;
                    }
                    let resp = Frame::NONE
                        .fill(Color32::from_rgba_unmultiplied(255, 255, 255, 10))
                        .corner_radius(CornerRadius::same(5))
                        .inner_margin(Margin::symmetric(8, 4))
                        .show(ui, |ui| {
                            ui.horizontal(|ui| {
                                ui.label(RichText::new("▶").small().color(Color32::from_rgb(135, 200, 255)));
                                ui.label(RichText::new(tut.title).small());
                            });
                        })
                        .response
                        .interact(Sense::click());
                    if resp.hovered() {
                        ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
                    }
                    if resp.clicked() {
                        actions.push(ScriptUiAction::PlayTutorial {
                            title: tut.title.to_string(),
                            source: tut.content.to_string(),
                        });
                    }
                }
            });

        ui.add_space(8.0);
        ui.separator();
        ui.label(
            RichText::new(format!("Example Scenes ({})", BUNDLED_EXAMPLES.len())).strong(),
        );
        ui.add(
            TextEdit::singleline(&mut self.ex_query)
                .hint_text("Filter examples by title or author...")
                .desired_width(f32::INFINITY),
        );
        ui.add_space(3.0);

        let eq = self.ex_query.trim().to_ascii_lowercase();
        ScrollArea::vertical()
            .id_salt("examples_gallery_scroll")
            .max_height(220.0)
            .show(ui, |ui| {
                for ex in BUNDLED_EXAMPLES {
                    if !eq.is_empty()
                        && !ex.title.to_ascii_lowercase().contains(&eq)
                        && !ex.category.to_ascii_lowercase().contains(&eq)
                        && !ex.id.contains(&eq)
                    {
                        continue;
                    }
                    let resp = Frame::NONE
                        .fill(Color32::from_rgba_unmultiplied(255, 255, 255, 10))
                        .corner_radius(CornerRadius::same(5))
                        .inner_margin(Margin::symmetric(8, 4))
                        .show(ui, |ui| {
                            ui.horizontal(|ui| {
                                ui.label(RichText::new(ex.title).small());
                                ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                    ui.colored_label(
                                        ui.visuals().weak_text_color(),
                                        RichText::new(ex.category).monospace().small(),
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
                        actions.push(ScriptUiAction::LoadExample {
                            title: ex.title.to_string(),
                            json: ex.content.to_string(),
                        });
                    }
                }
            });

        if !actions.is_empty() {
            let mut g = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            g.pending_actions.extend(actions);
        }
    }
}
