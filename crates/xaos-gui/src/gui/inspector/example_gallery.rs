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

//! The bundled example scenes, which a popup menu shows as cards in their own colors.

use egui::{TextureHandle, Vec2};
use xaos_core::scene::SceneFile;
use xaos_headless::bundled_assets::BUNDLED_EXAMPLES;
use xaos_headless::i18n::Localizer;

use super::formula_gallery::{search_field, HeaderResponse};
use super::scene_gallery::SceneThumbnails;

/// The examples that the author and the search leave, and their thumbnails.
#[derive(Default)]
pub(crate) struct ExampleGallery {
    thumbnails: SceneThumbnails,
    /// Shows only the examples of this author.
    author: Option<&'static str>,
    query: String,
    focus_search: bool,
}

/// Everyone with an example, sorted by name.
fn authors() -> Vec<&'static str> {
    let mut authors: Vec<_> = BUNDLED_EXAMPLES.iter().map(|e| e.category).collect();
    authors.sort_unstable_by_key(|author| author.to_lowercase());
    authors.dedup();
    authors
}

impl ExampleGallery {
    /// Shows all examples again.
    pub(crate) fn reset(&mut self) {
        self.author = None;
        self.query.clear();
    }

    /// Puts the cursor into the search field.
    pub(crate) fn focus_search(&mut self) {
        self.focus_search = true;
    }

    /// The positions in [`BUNDLED_EXAMPLES`] of the examples to show.
    pub(crate) fn matches(&self) -> impl Iterator<Item = usize> {
        let author = self.author;
        let query = self.query.trim().to_lowercase();
        let matches = move |example: &xaos_headless::bundled_assets::BundledAsset| {
            author.is_none_or(|author| author == example.category)
                && [example.title, example.category, example.id]
                    .iter()
                    .any(|text| text.to_lowercase().contains(&query))
        };
        (BUNDLED_EXAMPLES.iter().enumerate())
            .filter(move |(_, example)| matches(example))
            .map(|(index, _)| index)
    }

    pub(crate) fn show_header(&mut self, ui: &mut egui::Ui, loc: &Localizer) -> HeaderResponse {
        let hint = loc.text_or(
            "scripts-filter-hint",
            "Filter examples by title or author...",
        );
        let mut out = search_field(ui, &mut self.query, &hint, &mut self.focus_search);
        ui.horizontal_wrapped(|ui| {
            ui.spacing_mut().item_spacing = Vec2::new(4.0, 3.0);
            let all = (None, loc.text_or("formula-category-all", "All"));
            let authors = authors().into_iter().map(|name| (Some(name), name.into()));
            for (author, name) in std::iter::once(all).chain(authors) {
                out.changed |= ui
                    .selectable_value(&mut self.author, author, name)
                    .changed();
            }
        });
        out
    }

    /// Takes over finished thumbnails. Call it once in each frame.
    pub(crate) fn poll(&mut self, ctx: &egui::Context) {
        self.thumbnails.poll(ctx);
    }

    pub(crate) fn texture(&self, index: usize) -> Option<&TextureHandle> {
        self.thumbnails.texture(BUNDLED_EXAMPLES[index].id)
    }

    /// Asks for the thumbnail of an example. Only one is drawn at a time, so call it in each frame
    /// for those in sight.
    pub(crate) fn request(&mut self, ctx: &egui::Context, index: usize, size: [usize; 2]) {
        let example = &BUNDLED_EXAMPLES[index];
        self.thumbnails.request(ctx, example.id, size, || {
            SceneFile::from_json(example.content).map(|scene| scene.state)
        });
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{Duration, Instant};

    #[test]
    fn the_authors_divide_the_examples() {
        let mut gallery = ExampleGallery::default();
        let mut found = 0;
        for author in authors() {
            gallery.author = Some(author);
            let examples: Vec<_> = gallery.matches().map(|i| &BUNDLED_EXAMPLES[i]).collect();
            assert!(!examples.is_empty());
            assert!(examples.iter().all(|example| example.category == author));
            found += examples.len();
        }
        assert_eq!(found, BUNDLED_EXAMPLES.len());
        // Together with the search.
        gallery.author = Some("Langston");
        gallery.query = "minibrot".into();
        assert_eq!(gallery.matches().count(), 0);
        gallery.reset();
        assert_eq!(gallery.matches().count(), BUNDLED_EXAMPLES.len());
    }

    #[test]
    fn examples_have_distinct_previews_that_are_drawn_once() {
        let ctx = egui::Context::default();
        let mut gallery = ExampleGallery::default();
        let mut previews = Vec::new();
        // Distinct Mandelbrot scenes, one of them deep, and a Julia scene with a filter.
        for id in [
            "hubicka_minibrot",
            "zskovacs_zsigapro",
            "langston_paisleypillow",
            "hubicka_3d3",
        ] {
            gallery.query = id.to_string();
            let found: Vec<usize> = gallery.matches().collect();
            assert_eq!(found.len(), 1, "{id}");
            let frame = |gallery: &mut ExampleGallery| {
                crate::gui::test_frame(&ctx, egui::RawInput::default(), |ui| {
                    gallery.poll(ui.ctx());
                    gallery.request(ui.ctx(), found[0], [320, 240]);
                })
            };
            let deadline = Instant::now() + Duration::from_secs(10);
            let mut pixels = Vec::new();
            loop {
                let changed = frame(&mut gallery);
                if let Some(texture) = gallery.texture(found[0]) {
                    for (texture_id, delta) in changed {
                        if texture_id == texture.id() {
                            let egui::ImageData::Color(image) = &delta.image;
                            pixels = image.pixels().to_vec();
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
            assert!(!previews.contains(&pixels), "{id}");
            previews.push(pixels);

            let texture = gallery.texture(found[0]).unwrap().id();
            assert!(frame(&mut gallery).iter().all(|(id, _)| *id != texture));
            assert!(!gallery.thumbnails.is_pending());
        }
    }
}
