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

//! JavaScript session recording and script controls for the `Render` tab.

use std::sync::{Arc, Mutex};

use egui::{Color32, RichText};
use xaos_core::nav::SessionController;

use crate::gui::icons::{self, IconButton};
use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// Action emitted by the Examples and Render tabs and handled on the main app loop.
#[derive(Clone, Debug)]
pub enum ScriptUiAction {
    LoadExample {
        title: String,
        json: String,
    },
    StartRecording,
    StopAndSaveRecording,
    PlayRecorded,
    ToggleConsole,
    OpenScriptDialog,
    #[cfg(feature = "export")]
    ExportImage,
    #[cfg(feature = "export")]
    ExportAnimation,
}

/// Shared state synchronizing the Examples and Render tabs with `XaosApp`.
#[derive(Clone, Debug, Default)]
pub struct ScriptUiState {
    pub is_recording: bool,
    pub recorded_events: usize,
    pub has_recorded_script: bool,
    pub active_script: Option<String>,
    pub pending_actions: Vec<ScriptUiAction>,
    #[cfg(feature = "export")]
    pub export: OfflineExportUi,
}

#[cfg(feature = "export")]
#[derive(Clone, Debug)]
pub struct OfflineExportUi {
    pub image: xaos_headless::export::ImageExportOptions,
    pub fps: f64,
    pub video: bool,
    pub resume: bool,
    pub crop_preview: bool,
    pub running: bool,
    pub progress: f32,
    pub message: String,
    pub cancel: Arc<std::sync::atomic::AtomicBool>,
}
#[cfg(feature = "export")]
impl Default for OfflineExportUi {
    fn default() -> Self {
        Self {
            image: Default::default(),
            fps: 60.0,
            video: false,
            resume: false,
            crop_preview: false,
            running: false,
            progress: 0.0,
            message: String::new(),
            cancel: Arc::new(std::sync::atomic::AtomicBool::new(false)),
        }
    }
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
        InspectorTab::Render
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
                    "Stop & Save ({ $count })",
                    &[("count", &count_s)],
                );
                if ui
                    .add(
                        IconButton::new(icons::STOP, stop_lbl)
                            .color(Color32::from_rgb(255, 130, 130)),
                    )
                    .clicked()
                {
                    actions.push(ScriptUiAction::StopAndSaveRecording);
                }
            } else if ui
                .add(IconButton::new(icons::RECORD, loc.text_or("scripts-record", "Record .xaos")))
                .clicked()
            {
                actions.push(ScriptUiAction::StartRecording);
            }
            if ui
                .add_enabled(
                    has_rec && !is_rec,
                    IconButton::new(
                        icons::PLAY,
                        loc.text_or("scripts-play-recorded", "Play Recorded"),
                    ),
                )
                .clicked()
            {
                actions.push(ScriptUiAction::PlayRecorded);
            }
            if ui
                .add(IconButton::new(icons::OPEN, loc.text_or("scripts-open-js", "Open .xaos...")))
                .clicked()
            {
                actions.push(ScriptUiAction::OpenScriptDialog);
            }
            if ui
                .add(IconButton::new(
                    icons::TERMINAL,
                    loc.text_or("cmd-window-js-console", "JS Console"),
                ))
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

        #[cfg(feature = "export")]
        {
            let mut g = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            let export = &mut g.export;
            ui.separator();
            ui.heading(loc.text_or("export-heading", "Offline Rendering"));
            ui.add_enabled_ui(!export.running, |ui| {
                ui.horizontal(|ui| {
                    ui.label(loc.text_or("export-resolution", "Resolution"));
                    ui.add(egui::DragValue::new(&mut export.image.width).range(1..=65536));
                    ui.label("×");
                    ui.add(egui::DragValue::new(&mut export.image.height).range(1..=65536));
                });
                egui::ComboBox::from_id_salt("export-aa")
                    .selected_text(format!("{}×{} SSAA", export.image.aa, export.image.aa))
                    .show_ui(ui, |ui| {
                        for aa in [1, 2, 4] {
                            ui.selectable_value(&mut export.image.aa, aa, format!("{aa}×{aa}"));
                        }
                    });
                ui.checkbox(
                    &mut export.image.sixteen_bit,
                    loc.text_or("export-16-bit", "16-bit PNG channels"),
                );
                ui.checkbox(
                    &mut export.image.slowmode,
                    loc.text_or("export-exact", "Exact mode (no periodicity shortcuts)"),
                );
                ui.checkbox(
                    &mut export.crop_preview,
                    loc.text_or("export-crop", "Show render crop"),
                );
                ui.horizontal(|ui| {
                    ui.label("FPS");
                    ui.add(egui::DragValue::new(&mut export.fps).range(1.0..=240.0));
                });
                ui.checkbox(
                    &mut export.video,
                    loc.text_or("export-video", "Encode MP4 with ffmpeg"),
                );
                ui.add_enabled_ui(!export.video, |ui| {
                    ui.checkbox(
                        &mut export.resume,
                        loc.text_or("export-resume", "Resume PNG sequence"),
                    );
                });
                if ui
                    .add(IconButton::new(
                        icons::IMAGE,
                        loc.text_or("cmd-file-render-image", "Render Image..."),
                    ))
                    .clicked()
                {
                    actions.push(ScriptUiAction::ExportImage);
                }
                if ui
                    .add(IconButton::new(
                        icons::MOVIE,
                        loc.text_or("cmd-file-render-animation", "Render Animation..."),
                    ))
                    .clicked()
                {
                    actions.push(ScriptUiAction::ExportAnimation);
                }
            });
            if export.running {
                ui.add(egui::ProgressBar::new(export.progress).animate(true));
                if ui
                    .add(IconButton::new(
                        icons::CLOSE,
                        loc.text_or("export-cancel", "Cancel render"),
                    ))
                    .clicked()
                {
                    export
                        .cancel
                        .store(true, std::sync::atomic::Ordering::Release);
                }
            }
            if !export.message.is_empty() {
                ui.label(&export.message);
            }
        }

        if !actions.is_empty() {
            let mut g = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            g.pending_actions.extend(actions);
        }
    }
}
