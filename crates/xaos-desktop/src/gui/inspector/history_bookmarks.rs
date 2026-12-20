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

//! `View` inspector section providing the Undo/Redo history filmstrip and
//! persistent location bookmarks / favorites shelf.

use std::sync::{Arc, Mutex};

use egui::{Color32, CornerRadius, Frame, Margin, RichText, ScrollArea, Sense, Stroke, TextEdit, Vec2};
use xaos_core::nav::{
    decode_position_url, encode_position_url, Bookmark, SessionController, UserConfig,
};

use crate::gui::hud::format_magnification;
use crate::gui::platform;
use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// Callback invoked whenever the bookmarks list changes so the host shell can persist `config.toml`.
pub type BookmarkPersistFn = Arc<dyn Fn(&[Bookmark]) + Send + Sync>;

/// Inspector section housing the Undo/Redo History Filmstrip and Bookmarks Shelf.
pub struct HistoryBookmarksSection {
    bookmarks: Arc<Mutex<Vec<Bookmark>>>,
    bookmark_name_draft: String,
    feedback: Option<(String, bool)>,
    persist_cb: Option<BookmarkPersistFn>,
}

impl HistoryBookmarksSection {
    pub fn new(
        bookmarks: Arc<Mutex<Vec<Bookmark>>>,
        persist_cb: Option<BookmarkPersistFn>,
    ) -> Self {
        Self {
            bookmarks,
            bookmark_name_draft: String::new(),
            feedback: None,
            persist_cb,
        }
    }

    pub fn new_default() -> Self {
        Self::new(Arc::new(Mutex::new(UserConfig::default_bookmarks())), None)
    }

    fn set_feedback(&mut self, msg: impl Into<String>, is_error: bool) {
        self.feedback = Some((msg.into(), is_error));
    }

    fn notify_persist(&self, items: &[Bookmark]) {
        if let Some(ref cb) = self.persist_cb {
            cb(items);
        }
    }
}

impl InspectorSection for HistoryBookmarksSection {
    fn id(&self) -> &'static str {
        "view.history_bookmarks"
    }

    fn tab(&self) -> InspectorTab {
        InspectorTab::View
    }

    fn title_key(&self) -> &'static str {
        "inspector-section-history-bookmarks"
    }

    fn default_title(&self) -> &'static str {
        "History & Bookmarks"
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
        ui.label(RichText::new(loc.text_or("history-heading", "Undo / Redo History")).strong());
        ui.add_space(4.0);

        let can_undo = session.can_undo();
        let can_redo = session.can_redo();
        let hist_len = session.history().len();
        let cursor = session.history().cursor();

        ui.horizontal(|ui| {
            if ui
                .add_enabled(can_undo, egui::Button::new(loc.text_or("cmd-edit-undo", "Undo")))
                .on_hover_text(loc.text_or("history-undo-tooltip", "Undo (Cmd/Ctrl+Z or u)"))
                .clicked()
            {
                session.undo();
            }
            if ui
                .add_enabled(can_redo, egui::Button::new(loc.text_or("cmd-edit-redo", "Redo")))
                .on_hover_text(
                    loc.text_or("history-redo-tooltip", "Redo (Cmd/Ctrl+Shift+Z or Shift+U)"),
                )
                .clicked()
            {
                session.redo();
            }
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                ui.colored_label(
                    ui.visuals().weak_text_color(),
                    RichText::new(format!("{} / {hist_len}", cursor + 1)).monospace().small(),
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
                    e.state.formula.meta().display_name.to_string(),
                    e.state.viewport.zoom_factor(),
                    idx == cursor,
                )
            })
            .collect();

        let mut jump_to_idx: Option<usize> = None;
        ScrollArea::vertical()
            .id_salt("history_filmstrip_scroll")
            .max_height(150.0)
            .show(ui, |ui| {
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
                                ui.label(RichText::new(format!("#{} {label}", idx + 1)).color(fg).small());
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
            });
        if let Some(idx) = jump_to_idx {
            session.jump_to_history(idx);
        }

        ui.add_space(10.0);
        ui.separator();
        ui.label(RichText::new(loc.text_or("bookmarks-heading", "Bookmarks & Favorites")).strong());
        ui.add_space(4.0);

        ui.horizontal(|ui| {
            let input_w = (ui.available_width() - 96.0).max(80.0);
            ui.add(
                TextEdit::singleline(&mut self.bookmark_name_draft)
                    .hint_text(loc.text_or("bookmarks-name-hint", "Bookmark name..."))
                    .desired_width(input_w),
            );
            if ui
                .button(loc.text_or("bookmarks-save", "+ Save"))
                .clicked()
            {
                let raw_name = self.bookmark_name_draft.trim();
                let formula_label = session.state().formula.meta().display_name.to_string();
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
                self.notify_persist(&snapshot);
                self.bookmark_name_draft.clear();
                self.set_feedback(
                    loc.text_args("bookmarks-saved", "Saved '{ $name }'", &[("name", &name)]),
                    false,
                );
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

        ScrollArea::vertical()
            .id_salt("bookmarks_shelf_scroll")
            .max_height(180.0)
            .show(ui, |ui| {
                for (idx, bm) in bookmarks_snapshot.iter().enumerate() {
                    Frame::NONE
                        .fill(Color32::from_rgba_unmultiplied(255, 255, 255, 12))
                        .corner_radius(CornerRadius::same(6))
                        .inner_margin(Margin::symmetric(8, 5))
                        .show(ui, |ui| {
                            ui.horizontal(|ui| {
                                let name_resp = ui
                                    .add(
                                        egui::Label::new(
                                            RichText::new(&bm.name).strong().small(),
                                        )
                                        .sense(Sense::click()),
                                    )
                                    .on_hover_text(
                                        loc.text_or(
                                            "bookmarks-jump-tooltip",
                                            "Click to jump to bookmark",
                                        ),
                                    );
                                if name_resp.hovered() {
                                    ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
                                }
                                if name_resp.clicked() {
                                    load_bm = Some(bm.clone());
                                }
                                ui.with_layout(
                                    egui::Layout::right_to_left(egui::Align::Center),
                                    |ui| {
                                        if ui
                                            .small_button("×")
                                            .on_hover_text(
                                                loc.text_or(
                                                    "bookmarks-remove-tooltip",
                                                    "Remove bookmark",
                                                ),
                                            )
                                            .clicked()
                                        {
                                            delete_idx = Some(idx);
                                        }
                                        if ui
                                            .small_button("URL")
                                            .on_hover_text(
                                                loc.text_or(
                                                    "cmd-edit-copy-position-url",
                                                    "Copy Position URL",
                                                ),
                                            )
                                            .clicked()
                                        {
                                            copy_url = Some(bm.url.clone());
                                        }
                                    },
                                );
                            });
                            ui.colored_label(
                                ui.visuals().weak_text_color(),
                                RichText::new(format!("{} · {}", bm.formula_label, bm.zoom_label))
                                    .monospace()
                                    .small(),
                            );
                        });
                    ui.add_space(3.0);
                }
            });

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
            self.notify_persist(&snapshot);
            self.set_feedback(
                loc.text_or("bookmarks-removed", "Removed bookmark"),
                false,
            );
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
