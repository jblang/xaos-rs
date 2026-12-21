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

//! JavaScript session recording and script controls for the `Export` tab.

use std::sync::{Arc, Mutex};

use egui::{Color32, RichText};
use xaos_core::nav::SessionController;

use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// Action emitted by the Examples and Export sections and handled on the main app loop.
#[derive(Clone, Debug)]
pub enum ScriptUiAction {
    LoadExample { title: String, json: String },
    StartRecording,
    StopAndSaveRecording,
    PlayRecorded,
    ToggleConsole,
    OpenScriptDialog,
}

/// Shared state synchronizing the Examples and Export sections with `XaosApp`.
#[derive(Clone, Debug, Default)]
pub struct ScriptUiState {
    pub is_recording: bool,
    pub recorded_events: usize,
    pub has_recorded_script: bool,
    pub active_script: Option<String>,
    pub pending_actions: Vec<ScriptUiAction>,
}

/// Inspector section for recording and saving `.js` sessions and running scripts.
pub struct ExportInspectorSection {
    shared: Arc<Mutex<ScriptUiState>>,
}

impl ExportInspectorSection {
    pub fn new(shared: Arc<Mutex<ScriptUiState>>) -> Self {
        Self { shared }
    }
}

impl InspectorSection for ExportInspectorSection {
    fn id(&self) -> &'static str {
        "export.recording"
    }

    fn tab(&self) -> InspectorTab {
        InspectorTab::Export
    }

    fn title_key(&self) -> &'static str {
        "scripts-recording-heading"
    }

    fn default_title(&self) -> &'static str {
        "JavaScript Recording & Console"
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, _session: &mut SessionController) {
        let loc = ctx.localizer;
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

        ui.heading(loc.text_or(
            "scripts-recording-heading",
            "JavaScript Recording & Console",
        ));
        ui.add_space(4.0);

        ui.horizontal_wrapped(|ui| {
            if is_rec {
                let count_s = rec_events.to_string();
                let stop_lbl = loc.text_args(
                    "scripts-stop-save",
                    "■ Stop & Save ({ $count })",
                    &[("count", &count_s)],
                );
                if ui
                    .button(RichText::new(stop_lbl).color(Color32::from_rgb(255, 130, 130)))
                    .clicked()
                {
                    actions.push(ScriptUiAction::StopAndSaveRecording);
                }
            } else if ui
                .button(loc.text_or("scripts-record", "● Record .js"))
                .clicked()
            {
                actions.push(ScriptUiAction::StartRecording);
            }
            if ui
                .add_enabled(
                    has_rec && !is_rec,
                    egui::Button::new(loc.text_or("scripts-play-recorded", "Play Recorded")),
                )
                .clicked()
            {
                actions.push(ScriptUiAction::PlayRecorded);
            }
            if ui
                .button(loc.text_or("scripts-open-js", "Open .js..."))
                .clicked()
            {
                actions.push(ScriptUiAction::OpenScriptDialog);
            }
            if ui
                .button(loc.text_or("cmd-window-js-console", "JS Console"))
                .on_hover_text(loc.text_or(
                    "scripts-console-tooltip",
                    "Toggle JS Console (Cmd/Ctrl+Shift+J)",
                ))
                .clicked()
            {
                actions.push(ScriptUiAction::ToggleConsole);
            }
        });

        if let Some(ref name) = active_name {
            ui.add_space(2.0);
            ui.colored_label(
                Color32::from_rgb(130, 225, 175),
                RichText::new(loc.text_args(
                    "scripts-playing",
                    "Playing: { $name }",
                    &[("name", name)],
                ))
                .small(),
            );
        }

        if !actions.is_empty() {
            let mut g = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            g.pending_actions.extend(actions);
        }
    }
}
