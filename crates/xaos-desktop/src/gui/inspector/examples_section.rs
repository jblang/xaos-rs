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

//! Searchable example scenes gallery with cached background-rendered thumbnails.

use std::sync::{Arc, Mutex};

use egui::{TextEdit, Vec2};
use xaos_core::nav::SessionController;
use xaos_core::scene::SceneFile;

use super::export_section::{ScriptUiAction, ScriptUiState};
use super::scene_gallery::{gallery_layout, thumbnail_card, SceneThumbnails};
use crate::bundled_assets::BUNDLED_EXAMPLES;
use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// Inspector section for browsing and loading bundled `.xaos.json` scenes.
pub struct ExamplesInspectorSection {
    shared: Arc<Mutex<ScriptUiState>>,
    ex_query: String,
    thumbnails: SceneThumbnails,
}

impl ExamplesInspectorSection {
    pub fn new(shared: Arc<Mutex<ScriptUiState>>) -> Self {
        Self {
            shared,
            ex_query: String::new(),
            thumbnails: SceneThumbnails::default(),
        }
    }
}

impl InspectorSection for ExamplesInspectorSection {
    fn id(&self) -> &'static str {
        "examples.gallery"
    }

    fn tab(&self) -> InspectorTab {
        InspectorTab::Examples
    }

    fn title_key(&self) -> &'static str {
        "inspector-tab-examples"
    }

    fn default_title(&self) -> &'static str {
        "Examples"
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, _session: &mut SessionController) {
        let loc = ctx.localizer;
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };
        self.thumbnails.poll(ui.ctx());
        let mut actions = Vec::new();

        let ex_count_s = BUNDLED_EXAMPLES.len().to_string();
        ui.heading(loc.text_args(
            "scripts-examples-heading",
            "Example Scenes ({ $count })",
            &[("count", &ex_count_s)],
        ));
        ui.add(
            TextEdit::singleline(&mut self.ex_query)
                .hint_text(loc.text_or(
                    "scripts-filter-hint",
                    "Filter examples by title or author...",
                ))
                .desired_width(f32::INFINITY),
        );
        ui.add_space(3.0);

        let eq = self.ex_query.trim().to_ascii_lowercase();
        let filtered: Vec<usize> = BUNDLED_EXAMPLES
            .iter()
            .enumerate()
            .filter(|(_, ex)| {
                eq.is_empty()
                    || ex.title.to_ascii_lowercase().contains(&eq)
                    || ex.category.to_ascii_lowercase().contains(&eq)
                    || ex.id.contains(&eq)
            })
            .map(|(index, _)| index)
            .collect();
        let (columns, card_width) = gallery_layout(ui);
        let mut visible = Vec::new();
        egui::Grid::new("examples_gallery_grid")
            .num_columns(columns)
            .spacing(Vec2::new(6.0, 6.0))
            .show(ui, |ui| {
                for (position, &index) in filtered.iter().enumerate() {
                    let ex = &BUNDLED_EXAMPLES[index];
                    let response = thumbnail_card(
                        ui,
                        &self.thumbnails,
                        ex.id,
                        ex.title,
                        ex.category,
                        card_width,
                    );
                    if ui.is_rect_visible(response.rect) {
                        visible.push(index);
                    }
                    if response.clicked() {
                        actions.push(ScriptUiAction::LoadExample {
                            title: ex.title.to_string(),
                            json: ex.content.to_string(),
                        });
                    }
                    if (position + 1) % columns == 0 {
                        ui.end_row();
                    }
                }
            });
        for index in visible {
            let ex = &BUNDLED_EXAMPLES[index];
            self.thumbnails.request(ui.ctx(), ex.id, || {
                SceneFile::from_json(ex.content).map(|scene| scene.state)
            });
        }

        if !actions.is_empty() {
            let mut g = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            g.pending_actions.extend(actions);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{Duration, Instant};

    use super::super::scene_gallery::{THUMB_H, THUMB_W};
    use crate::i18n::Localizer;
    use egui::{Pos2, Rect};

    fn show_gallery(
        ctx: &egui::Context,
        gallery: &mut ExamplesInspectorSection,
        session: &mut SessionController,
    ) -> egui::FullOutput {
        let localizer = Localizer::for_locale("en-US");
        ctx.run(
            egui::RawInput {
                screen_rect: Some(Rect::from_min_size(Pos2::ZERO, Vec2::new(300.0, 480.0))),
                ..Default::default()
            },
            |ctx| {
                egui::CentralPanel::default().show(ctx, |ui| {
                    egui::ScrollArea::vertical().show(ui, |ui| {
                        let mut inspector =
                            InspectorUiContext::with_egui(InspectorTab::Examples, &localizer, ui);
                        gallery.show(&mut inspector, session);
                    });
                });
            },
        )
    }

    #[test]
    fn gallery_renders_distinct_scene_previews_and_reuses_cached_textures() {
        let ctx = egui::Context::default();
        let shared = Arc::new(Mutex::new(ScriptUiState::default()));
        let mut gallery = ExamplesInspectorSection::new(Arc::clone(&shared));
        let mut session = SessionController::new();
        let original_coordinates = session.format_coordinates_compact();
        let mut previews = Vec::new();

        // Cover distinct Mandelbrot scenes, deep perturbation, and a filtered Julia scene.
        for id in [
            "hubicka_minibrot",
            "zskovacs_zsigapro",
            "langston_paisleypillow",
            "hubicka_3d3",
        ] {
            gallery.ex_query = id.to_string();
            let deadline = Instant::now() + Duration::from_secs(10);
            let mut pixels = Vec::new();
            loop {
                let output = show_gallery(&ctx, &mut gallery, &mut session);
                if let Some(texture) = gallery.thumbnails.texture(id) {
                    for (texture_id, delta) in output.textures_delta.set {
                        if texture_id == texture.id() {
                            let egui::ImageData::Color(image) = delta.image else {
                                panic!("scene preview must be a color image");
                            };
                            assert_eq!(image.size, [THUMB_W, THUMB_H]);
                            pixels = image.pixels.clone();
                        }
                    }
                    if !gallery.thumbnails.is_pending() {
                        break;
                    }
                }
                assert!(Instant::now() < deadline, "timed out rendering {id}");
                std::thread::sleep(Duration::from_millis(2));
            }
            assert!(pixels.windows(2).any(|pair| pair[0] != pair[1]));
            previews.push(pixels);

            let texture_id = gallery.thumbnails.texture(id).unwrap().id();
            let cached_frame = show_gallery(&ctx, &mut gallery, &mut session);
            assert!(cached_frame
                .textures_delta
                .set
                .iter()
                .all(|(id, _)| *id != texture_id));
            assert!(!gallery.thumbnails.is_pending());
        }
        assert_ne!(previews[0], previews[1]);
        assert_eq!(session.format_coordinates_compact(), original_coordinates);
        assert!(shared.lock().unwrap().pending_actions.is_empty());
    }
}
