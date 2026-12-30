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

//! Persistent bookmark gallery for the `Bookmarks` tab.

use std::sync::{Arc, Mutex};

use egui::{Color32, RichText, TextEdit};
use xaos_core::nav::{
    decode_position_url, encode_position_url, Bookmark, SessionController, UserConfig,
};

use super::saved_formulas::SavedFormulas;
use super::scene_gallery::{
    card_width, scene_card, thumbnail_size, SceneThumbnails, CARD_SPACING, COLUMNS,
};
use crate::gui::hud::format_magnification;
use crate::gui::icons::{self, IconButton};
use crate::gui::platform;
use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};
use xaos_headless::i18n::Localizer;

/// Callback invoked whenever the bookmarks list changes so the host shell can persist `config.toml`.
/// An error means the change lasts only for this session and is shown to the user.
pub type BookmarkPersistFn = Arc<dyn Fn(&[Bookmark]) -> Result<(), String> + Send + Sync>;

/// Saved locations rendered as a persistent thumbnail gallery.
pub struct BookmarksInspectorSection {
    bookmarks: Arc<Mutex<Vec<Bookmark>>>,
    bookmark_name_draft: String,
    feedback: Option<(String, bool)>,
    persist_cb: Option<BookmarkPersistFn>,
    thumbnails: SceneThumbnails,
    saved_formulas: SavedFormulas,
}

impl BookmarksInspectorSection {
    pub fn new(
        bookmarks: Arc<Mutex<Vec<Bookmark>>>,
        persist_cb: Option<BookmarkPersistFn>,
    ) -> Self {
        Self {
            bookmarks,
            bookmark_name_draft: String::new(),
            feedback: None,
            persist_cb,
            thumbnails: SceneThumbnails::default(),
            saved_formulas: SavedFormulas::default(),
        }
    }

    /// Names user formulas in new bookmarks after their saved entries.
    pub fn with_saved_formulas(mut self, saved_formulas: SavedFormulas) -> Self {
        self.saved_formulas = saved_formulas;
        self
    }

    pub fn new_default() -> Self {
        Self::new(Arc::new(Mutex::new(UserConfig::default_bookmarks())), None)
    }

    fn set_feedback(&mut self, msg: impl Into<String>, is_error: bool) {
        self.feedback = Some((msg.into(), is_error));
    }

    /// Persists `items`, then shows `success` or the localized save error.
    fn persist(&mut self, items: &[Bookmark], success: String, loc: &Localizer) {
        match self.persist_cb.as_ref().map_or(Ok(()), |cb| cb(items)) {
            Ok(()) => self.set_feedback(success, false),
            Err(e) => self.set_feedback(
                loc.text_args(
                    "prefs-save-failed-toast",
                    "Save failed: { $error }",
                    &[("error", &e)],
                ),
                true,
            ),
        }
    }
}

impl InspectorSection for BookmarksInspectorSection {
    fn id(&self) -> &'static str {
        "bookmarks.gallery"
    }
    fn tab(&self) -> InspectorTab {
        InspectorTab::Bookmarks
    }
    fn title_key(&self) -> &'static str {
        "bookmarks-heading"
    }
    fn default_title(&self) -> &'static str {
        "Bookmarks & Favorites"
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, session: &mut SessionController) {
        let loc = ctx.localizer;
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };
        self.thumbnails.poll(ui.ctx());

        ui.heading(loc.text_or("bookmarks-heading", "Bookmarks & Favorites"));
        ui.add_space(4.0);

        ui.horizontal(|ui| {
            let button = IconButton::new(icons::SAVE, loc.text_or("bookmarks-save", "Save"));
            let taken = button.width(ui) + ui.spacing().item_spacing.x;
            let input_w = (ui.available_width() - taken).max(80.0);
            ui.add(
                TextEdit::singleline(&mut self.bookmark_name_draft)
                    .hint_text(loc.text_or("bookmarks-name-hint", "Bookmark name..."))
                    .desired_width(input_w),
            );
            if ui.add(button).clicked() {
                let raw_name = self.bookmark_name_draft.trim();
                let formula_label = self.saved_formulas.formula_name(&session.state().formula);
                let zoom_label = format_magnification(session.viewport().zoom_factor());
                let name = if raw_name.is_empty() {
                    format!("{formula_label} {zoom_label}")
                } else {
                    raw_name.to_string()
                };
                let url = encode_position_url(session.state());
                let bm = Bookmark {
                    name: name.clone(),
                    url,
                    formula_label,
                    zoom_label,
                };
                let snapshot = {
                    let mut guard = self.bookmarks.lock().unwrap_or_else(|e| e.into_inner());
                    guard.push(bm);
                    guard.clone()
                };
                self.bookmark_name_draft.clear();
                let saved =
                    loc.text_args("bookmarks-saved", "Saved '{ $name }'", &[("name", &name)]);
                self.persist(&snapshot, saved, loc);
            }
        });

        ui.add_space(4.0);
        let bookmarks_snapshot = {
            self.bookmarks
                .lock()
                .unwrap_or_else(|e| e.into_inner())
                .clone()
        };

        let mut load_bm: Option<Bookmark> = None;
        let mut copy_url: Option<String> = None;
        let mut delete_idx: Option<usize> = None;

        let keys: std::collections::HashSet<&str> = bookmarks_snapshot
            .iter()
            .map(|bm| bm.url.as_str())
            .collect();
        self.thumbnails.retain(|key| keys.contains(key));
        let width = card_width(ui);
        let size = thumbnail_size(ui, width);
        let mut visible = Vec::new();
        egui::Grid::new("bookmarks_gallery_grid")
            .num_columns(COLUMNS)
            .spacing(CARD_SPACING)
            .show(ui, |ui| {
                for (idx, bm) in bookmarks_snapshot.iter().enumerate() {
                    let subtitle = format!("{} · {}", bm.formula_label, bm.zoom_label);
                    let response = scene_card(
                        ui,
                        &self.thumbnails,
                        &bm.url,
                        &bm.name,
                        &subtitle,
                        width,
                    );
                    if ui.is_rect_visible(response.rect) {
                        visible.push(idx);
                    }
                    if response.clicked() {
                        load_bm = Some(bm.clone());
                    }
                    response.context_menu(|ui| {
                        if ui
                            .button(loc.text_or("cmd-edit-copy-position-url", "Copy Position URL"))
                            .clicked()
                        {
                            copy_url = Some(bm.url.clone());
                            ui.close();
                        }
                        if ui
                            .button(loc.text_or("bookmarks-remove-tooltip", "Remove bookmark"))
                            .clicked()
                        {
                            delete_idx = Some(idx);
                            ui.close();
                        }
                    });
                    if (idx + 1) % COLUMNS == 0 {
                        ui.end_row();
                    }
                }
            });
        for idx in visible {
            let bm = &bookmarks_snapshot[idx];
            self.thumbnails
                .request(ui.ctx(), &bm.url, size, || decode_position_url(&bm.url));
        }

        if let Some(bm) = load_bm {
            match decode_position_url(&bm.url) {
                Ok(state) => {
                    session.restore_state_with_history(format!("Bookmark: {}", bm.name), state);
                    self.set_feedback(
                        loc.text_args(
                            "bookmarks-loaded",
                            "Loaded '{ $name }'",
                            &[("name", &bm.name)],
                        ),
                        false,
                    );
                }
                Err(e) => self.set_feedback(format!("Invalid bookmark URL: {e}"), true),
            }
        }
        if let Some(url) = copy_url {
            match platform::copy_to_clipboard(&url) {
                Ok(()) => self.set_feedback(
                    loc.text_or("bookmarks-url-copied", "Copied bookmark URL"),
                    false,
                ),
                Err(e) => self.set_feedback(e, true),
            }
        }
        if let Some(idx) = delete_idx {
            let snapshot = {
                let mut guard = self.bookmarks.lock().unwrap_or_else(|e| e.into_inner());
                if idx < guard.len() {
                    guard.remove(idx);
                }
                guard.clone()
            };
            let removed = loc.text_or("bookmarks-removed", "Removed bookmark");
            self.persist(&snapshot, removed, loc);
        }

        if let Some((ref msg, is_err)) = self.feedback {
            ui.add_space(4.0);
            let color = if is_err {
                Color32::from_rgb(255, 130, 130)
            } else {
                Color32::from_rgb(150, 225, 170)
            };
            ui.colored_label(color, RichText::new(msg).small());
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use egui::Vec2;
    use std::time::{Duration, Instant};

    fn show_bookmarks(
        ctx: &egui::Context,
        gallery: &mut BookmarksInspectorSection,
        session: &mut SessionController,
    ) {
        let localizer = Localizer::for_locale("en-US");
        crate::gui::test_frame(
            ctx,
            egui::RawInput {
                screen_rect: Some(egui::Rect::from_min_size(
                    egui::Pos2::ZERO,
                    Vec2::new(300.0, 480.0),
                )),
                ..Default::default()
            },
            |ui| {
                egui::CentralPanel::default().show(ui, |ui| {
                    egui::ScrollArea::vertical().show(ui, |ui| {
                        let mut inspector =
                            InspectorUiContext::with_egui(InspectorTab::Bookmarks, &localizer, ui);
                        gallery.show(&mut inspector, session);
                    });
                });
            },
        );
    }

    #[test]
    fn failed_bookmark_save_reports_an_error_instead_of_success() {
        let localizer = Localizer::for_locale("en-US");
        let shared = Arc::new(Mutex::new(Vec::new()));
        let fail: BookmarkPersistFn = Arc::new(|_| Err("disk full".to_string()));
        let mut gallery = BookmarksInspectorSection::new(Arc::clone(&shared), Some(fail));
        gallery.persist(&[], "Saved".to_string(), &localizer);
        let (message, is_error) = gallery.feedback.take().unwrap();
        assert!(is_error && message.contains("disk full"), "{message}");

        let mut gallery = BookmarksInspectorSection::new(shared, Some(Arc::new(|_| Ok(()))));
        gallery.persist(&[], "Saved".to_string(), &localizer);
        assert_eq!(gallery.feedback, Some(("Saved".to_string(), false)));
    }

    #[test]
    fn bookmark_previews_survive_removal_without_shifting_or_loading_the_session() {
        let ctx = egui::Context::default();
        let defaults = UserConfig::default_bookmarks();
        let shared = Arc::new(Mutex::new(defaults[..2].to_vec()));
        let mut gallery = BookmarksInspectorSection::new(Arc::clone(&shared), None);
        let mut session = SessionController::new();
        let coordinates = session.format_coordinates_compact();
        let deadline = Instant::now() + Duration::from_secs(10);
        loop {
            show_bookmarks(&ctx, &mut gallery, &mut session);
            if defaults[..2]
                .iter()
                .all(|bm| gallery.thumbnails.texture(&bm.url).is_some())
                && !gallery.thumbnails.is_pending()
            {
                break;
            }
            assert!(
                Instant::now() < deadline,
                "bookmark previews did not finish"
            );
            std::thread::sleep(Duration::from_millis(2));
        }
        let remaining_texture = gallery.thumbnails.texture(&defaults[1].url).unwrap().id();
        shared.lock().unwrap().remove(0);
        show_bookmarks(&ctx, &mut gallery, &mut session);
        assert!(gallery.thumbnails.texture(&defaults[0].url).is_none());
        assert_eq!(
            gallery.thumbnails.texture(&defaults[1].url).unwrap().id(),
            remaining_texture
        );
        assert!(!gallery.thumbnails.is_pending());

        // Removing an entry while its preview is rendering must discard late frames.
        shared.lock().unwrap().push(defaults[2].clone());
        show_bookmarks(&ctx, &mut gallery, &mut session);
        shared.lock().unwrap().pop();
        show_bookmarks(&ctx, &mut gallery, &mut session);
        std::thread::sleep(Duration::from_millis(10));
        show_bookmarks(&ctx, &mut gallery, &mut session);
        assert!(gallery.thumbnails.texture(&defaults[2].url).is_none());
        assert_eq!(session.format_coordinates_compact(), coordinates);
    }
}
