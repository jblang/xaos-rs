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

//! Shared thumbnail rendering and borderless cards for saved-scene galleries.

use std::collections::HashMap;
use std::sync::Arc;

use egui::{
    Align2, Color32, CornerRadius, FontId, Pos2, Rect, Response, Sense, TextureHandle,
    TextureOptions, Vec2,
};
use xaos_core::nav::{SessionController, SessionState};

use crate::gui::render_thread::{RenderRequest, RenderWorker};

pub(super) const THUMB_W: usize = 96;
pub(super) const THUMB_H: usize = 72;

/// Content-keyed previews shared by the Examples and Bookmarks gallery implementations.
#[derive(Default)]
pub(super) struct SceneThumbnails {
    textures: HashMap<String, Result<TextureHandle, String>>,
    worker: Option<RenderWorker>,
    pending: Option<(String, u64)>,
    generation: u64,
}

impl SceneThumbnails {
    pub(super) fn texture(&self, key: &str) -> Option<&TextureHandle> {
        self.textures
            .get(key)
            .and_then(|result| result.as_ref().ok())
    }

    pub(super) fn is_pending(&self) -> bool {
        self.pending.is_some()
    }

    pub(super) fn retain(&mut self, mut keep: impl FnMut(&str) -> bool) {
        self.textures.retain(|key, _| keep(key));
        if self.pending.as_ref().is_some_and(|(key, _)| !keep(key)) {
            self.pending = None;
            if let Some(worker) = &self.worker {
                worker.interrupt();
            }
        }
    }

    pub(super) fn poll(&mut self, ctx: &egui::Context) {
        let Some(worker) = self.worker.as_ref() else {
            return;
        };
        let Some(frame) = worker.take_latest_frame() else {
            return;
        };
        if let Some((key, generation)) = &self.pending {
            if frame.generation == *generation {
                if let Some(error) = &frame.error {
                    self.textures.insert(key.clone(), Err(error.clone()));
                } else if !frame.rgba.is_empty() {
                    let image = egui::ColorImage::from_rgba_unmultiplied(
                        [frame.width, frame.height],
                        &frame.rgba,
                    );
                    if let Some(Ok(texture)) = self.textures.get_mut(key) {
                        texture.set(image, TextureOptions::LINEAR);
                    } else {
                        let texture = ctx.load_texture(
                            format!("scene_thumb_{}", frame.generation),
                            image,
                            TextureOptions::LINEAR,
                        );
                        self.textures.insert(key.clone(), Ok(texture));
                    }
                }
                if !frame.has_pending_work {
                    self.pending = None;
                }
            }
        }
        worker.recycle_rgba(frame.rgba);
    }

    /// Starts at most one visible preview at a time, decoding only uncached content.
    pub(super) fn request(
        &mut self,
        ctx: &egui::Context,
        key: &str,
        load_state: impl FnOnce() -> Result<SessionState, String>,
    ) {
        if self.is_pending() || self.textures.contains_key(key) {
            return;
        }
        let state = match load_state() {
            Ok(state) => state,
            Err(error) => {
                self.textures.insert(key.to_string(), Err(error));
                return;
            }
        };
        let session = SessionController::with_state(state);
        let state = session.state();
        self.generation = self.generation.wrapping_add(1);
        let request = RenderRequest {
            generation: self.generation,
            width: THUMB_W,
            height: THUMB_H,
            viewport: state.viewport.clone(),
            formula: state.formula.clone(),
            mode: state.mode.clone(),
            plane: state.plane,
            z0_offset: state.z0_offset,
            calculation: state.calculation,
            palette_version: self.generation,
            palette: session.active_palette().clone(),
            coloring: state.palette.coloring,
            smooth_coloring: state.palette.smooth_coloring,
            palette_phase: state.palette.phase,
            filters: state.filters,
            invalidate: true,
            iter_biased_down: false,
            iter_limit_changed: false,
            interactive: false,
            autopilot_enabled: false,
        };
        let worker = self.worker.get_or_insert_with(|| {
            let ctx = ctx.clone();
            RenderWorker::spawn(THUMB_W, THUMB_H, Arc::new(move || ctx.request_repaint()))
        });
        self.pending = Some((key.to_string(), self.generation));
        worker.submit(request);
    }
}

pub(super) fn gallery_layout(ui: &egui::Ui) -> (usize, f32) {
    let columns = if ui.available_width() >= (THUMB_W as f32 + 8.0) * 2.0 + 6.0 {
        2
    } else {
        1
    };
    let width = (ui.available_width() - 6.0 * (columns - 1) as f32) / columns as f32;
    (columns, width)
}

pub(super) fn thumbnail_card(
    ui: &mut egui::Ui,
    thumbnails: &SceneThumbnails,
    key: &str,
    title: &str,
    subtitle: &str,
    width: f32,
) -> Response {
    let (rect, response) =
        ui.allocate_exact_size(Vec2::new(width, THUMB_H as f32 + 34.0), Sense::click());
    if ui.is_rect_visible(rect) {
        let painter = ui.painter().with_clip_rect(ui.clip_rect().intersect(rect));
        if response.hovered() {
            painter.rect_filled(
                rect,
                CornerRadius::same(6),
                Color32::from_rgba_unmultiplied(255, 255, 255, 22),
            );
        }
        let thumb_rect = Rect::from_center_size(
            Pos2::new(rect.center().x, rect.min.y + 4.0 + THUMB_H as f32 * 0.5),
            Vec2::new(THUMB_W as f32, THUMB_H as f32),
        );
        if let Some(texture) = thumbnails.texture(key) {
            painter.image(
                texture.id(),
                thumb_rect,
                Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)),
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
            Pos2::new(rect.center().x, rect.max.y - 20.0),
            Align2::CENTER_CENTER,
            title,
            FontId::proportional(10.5),
            ui.visuals().text_color(),
        );
        painter.text(
            Pos2::new(rect.center().x, rect.max.y - 8.0),
            Align2::CENTER_CENTER,
            subtitle,
            FontId::monospace(9.5),
            ui.visuals().weak_text_color(),
        );
    }
    let tooltip = match thumbnails.textures.get(key) {
        Some(Err(error)) => format!("{title} · {subtitle}\n{error}"),
        _ => format!("{title} · {subtitle}"),
    };
    response
        .on_hover_text(tooltip)
        .on_hover_cursor(egui::CursorIcon::PointingHand)
}
