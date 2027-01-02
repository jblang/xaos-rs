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

//! The cards of all galleries, and thumbnails that a background thread renders.

use std::collections::HashMap;
use std::sync::Arc;
use std::time::Duration;

use egui::{
    Align2, Color32, CornerRadius, FontId, Pos2, Rect, Response, Sense, TextureHandle,
    TextureOptions, Vec2,
};
use xaos_core::filters::RotateConfig;
use xaos_core::fractal::PlaneTransform;
use xaos_core::nav::{SessionController, SessionState};

use crate::gui::render_thread::{RenderRequest, RenderWorker};
use crate::gui::theme::{CONTROL_SIZE, NOTE_SIZE};

pub(crate) const ASPECT_RATIO: f32 = 4.0 / 3.0;
/// How often a gallery looks whether a movement has ended.
const MOVING_DELAY: Duration = Duration::from_millis(100);
/// Cards in a row, and the space between them.
pub(super) const COLUMNS: usize = 2;
pub(crate) const CARD_SPACING: Vec2 = Vec2::splat(6.0);

/// Previews of whole scenes, each with a key for its content.
#[derive(Default)]
pub(crate) struct SceneThumbnails {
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
                } else if !frame.rgba.pixels().is_empty() {
                    let image = frame.rgba;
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
    }

    /// Starts at most one visible preview at a time, decoding only uncached content. A preview of
    /// another size stays until the new one is ready.
    pub(super) fn request(
        &mut self,
        ctx: &egui::Context,
        key: &str,
        size: [usize; 2],
        load_state: impl FnOnce() -> Result<SessionState, String>,
    ) {
        let done = self.textures.get(key).is_some_and(|result| {
            result
                .as_ref()
                .map_or(true, |texture| texture.resolution() == size)
        });
        if self.is_pending() || done {
            return;
        }
        let [width, height] = size;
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
            width,
            height,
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
            RenderWorker::spawn(width, height, Arc::new(move || ctx.request_repaint()))
        });
        self.pending = Some((key.to_string(), self.generation));
        worker.submit(request);
    }
}

/// The space for the text below a thumbnail.
pub(crate) fn text_height(subtitle: bool) -> f32 {
    if subtitle {
        39.0
    } else {
        25.0
    }
}

/// The width of a card, so that a row fills `ui`.
pub(super) fn card_width(ui: &egui::Ui) -> f32 {
    let gaps = CARD_SPACING.x * (COLUMNS - 1) as f32;
    ((ui.available_width() - gaps) / COLUMNS as f32).max(1.0)
}

/// The pixels of a thumbnail that fills a card.
pub(crate) fn thumbnail_size(ui: &egui::Ui, card_width: f32) -> [usize; 2] {
    let width = (card_width * ui.ctx().pixels_per_point())
        .ceil()
        .clamp(48.0, 512.0);
    [width as usize, (width / ASPECT_RATIO).round() as usize]
}

fn paint_background(painter: &egui::Painter, rect: Rect, selected: bool, hovered: bool) {
    if selected || hovered {
        let fill = if selected {
            Color32::from_rgba_unmultiplied(64, 128, 220, 72)
        } else {
            Color32::from_rgba_unmultiplied(255, 255, 255, 22)
        };
        painter.rect_filled(rect, CornerRadius::same(6), fill);
    }
}

fn paint_thumbnail(painter: &egui::Painter, texture: Option<&TextureHandle>, thumb_rect: Rect) {
    if let Some(texture) = texture {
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
}

/// A card with a thumbnail as wide as itself, and a title and maybe a subtitle below it.
pub(crate) fn thumbnail_card(
    ui: &mut egui::Ui,
    texture: Option<&TextureHandle>,
    title: &str,
    subtitle: Option<&str>,
    selected: bool,
    width: f32,
) -> Response {
    let thumb_size = Vec2::new(width, width / ASPECT_RATIO);
    let size = thumb_size + Vec2::new(0.0, text_height(subtitle.is_some()));
    let (rect, response) = ui.allocate_exact_size(size, Sense::click());
    if ui.is_rect_visible(rect) {
        let painter = ui.painter().with_clip_rect(ui.clip_rect().intersect(rect));
        paint_background(&painter, rect, selected, response.hovered());
        let thumb_rect = Rect::from_min_size(rect.min, thumb_size);
        paint_thumbnail(&painter, texture, thumb_rect);
        let title_color = if selected {
            ui.visuals().selection.stroke.color
        } else {
            ui.visuals().text_color()
        };
        painter.text(
            Pos2::new(rect.center().x, thumb_rect.max.y + 13.0),
            Align2::CENTER_CENTER,
            title,
            FontId::proportional(CONTROL_SIZE),
            title_color,
        );
        if let Some(subtitle) = subtitle {
            painter.text(
                Pos2::new(rect.center().x, rect.max.y - 9.0),
                Align2::CENTER_CENTER,
                subtitle,
                FontId::monospace(NOTE_SIZE),
                ui.visuals().weak_text_color(),
            );
        }
    }
    response.widget_info(|| {
        egui::WidgetInfo::selected(egui::Role::Button, ui.is_enabled(), selected, title)
    });
    response.on_hover_cursor(egui::CursorIcon::PointingHand)
}

/// The card of a whole scene from [`SceneThumbnails`].
pub(super) fn scene_card(
    ui: &mut egui::Ui,
    thumbnails: &SceneThumbnails,
    key: &str,
    title: &str,
    subtitle: &str,
    width: f32,
) -> Response {
    let texture = thumbnails.texture(key);
    let response = thumbnail_card(ui, texture, title, Some(subtitle), false, width);
    let tooltip = match thumbnails.textures.get(key) {
        Some(Err(error)) => format!("{title} · {subtitle}\n{error}"),
        _ => format!("{title} · {subtitle}"),
    };
    response.on_hover_text(tooltip)
}

/// A scene from [`SceneThumbnails`] in a row of its own, with the text beside the thumbnail, which
/// is `width` wide.
pub(super) fn scene_row(
    ui: &mut egui::Ui,
    thumbnails: &SceneThumbnails,
    key: &str,
    title: &str,
    subtitle: &str,
    selected: bool,
    width: f32,
) -> Response {
    const MARGIN: f32 = 4.0;
    let thumb_size = Vec2::new(width, width / ASPECT_RATIO);
    let size = Vec2::new(ui.available_width(), thumb_size.y + 2.0 * MARGIN);
    let (rect, response) = ui.allocate_exact_size(size, Sense::click());
    if ui.is_rect_visible(rect) {
        let painter = ui.painter().with_clip_rect(ui.clip_rect().intersect(rect));
        paint_background(&painter, rect, selected, response.hovered());
        let thumb_rect = Rect::from_min_size(rect.min + Vec2::splat(MARGIN), thumb_size);
        paint_thumbnail(&painter, thumbnails.texture(key), thumb_rect);

        let left = thumb_rect.max.x + 2.0 * MARGIN;
        let room = (rect.max.x - MARGIN - left).max(1.0);
        let color = ui.visuals().text_color();
        let title = painter.layout(
            title.to_owned(),
            FontId::proportional(CONTROL_SIZE),
            if selected {
                ui.visuals().selection.stroke.color
            } else {
                color
            },
            room,
        );
        let subtitle = painter.layout(
            subtitle.to_owned(),
            FontId::monospace(NOTE_SIZE),
            ui.visuals().weak_text_color(),
            room,
        );
        // In the middle, or from the top if a long formula doesn't fit.
        let height = title.size().y + MARGIN + subtitle.size().y;
        let top = (rect.center().y - height / 2.0).max(thumb_rect.min.y);
        let below = top + title.size().y + MARGIN;
        painter.galley(Pos2::new(left, top), title, color);
        painter.galley(Pos2::new(left, below), subtitle, color);
    }
    response.widget_info(|| {
        egui::WidgetInfo::selected(egui::Role::Button, ui.is_enabled(), selected, title)
    });
    let tooltip = match thumbnails.textures.get(key) {
        Some(Err(error)) => format!("{title} · {subtitle}\n{error}"),
        _ => format!("{title} · {subtitle}"),
    };
    response
        .on_hover_cursor(egui::CursorIcon::PointingHand)
        .on_hover_text(tooltip)
}

/// Thumbnails of the current scene, each with another choice, such as a coloring mode.
#[derive(Default)]
pub(crate) struct ChoiceGallery {
    thumbnails: SceneThumbnails,
    scene: Option<SessionState>,
    /// The iteration limit on screen.
    shown_limit: u32,
    opened: bool,
}

/// The current scene with everything that moves by itself standing still, because following it
/// would never end.
pub(crate) fn still_scene(session: &SessionController) -> SessionState {
    let mut scene = session.state().clone();
    if scene.palette.cycle_enabled {
        scene.palette.cycle_enabled = false;
        scene.palette.phase = 0.0;
    }
    // Another coloring mode may make the limit automatic again.
    if session.limit_is_for_coloring() {
        scene.calculation.manual_max_iterations = None;
    }
    let rotate = &mut scene.filters.rotate;
    if rotate.enabled && rotate.continuous_speed_rad != 0.0 {
        rotate.continuous_speed_rad = 0.0;
        rotate.angle_rad = 0.0;
        scene.angle_rad = 0.0;
    }
    scene
}

/// The scene for the thumbnails of the complex planes. Each has its own default view, so they don't
/// change with every zoom.
pub(crate) fn plane_scene(session: &SessionController) -> SessionState {
    let mut scene = still_scene(session);
    scene.plane = PlaneTransform::Mu;
    scene.viewport = scene.fractal_spec().default_view();
    scene
}

/// The scene for the thumbnails of the formulas. It leaves out what choosing one replaces, so they
/// don't change with it.
pub(crate) fn formula_scene(session: &SessionController) -> SessionState {
    let mut scene = still_scene(session);
    let default = SessionState::default();
    scene.formula = default.formula;
    scene.mode = default.mode;
    scene.viewport = default.viewport;
    scene.z0_offset = default.z0_offset;
    scene.angle_rad = default.angle_rad;
    scene.filters.rotate = RotateConfig {
        mode: scene.filters.rotate.mode,
        ..default.filters.rotate
    };
    scene.calculation.bailout_radius_sq = default.calculation.bailout_radius_sq;
    scene
}

impl ChoiceGallery {
    /// Call it when the gallery opens. It shows the scene of this moment then, even in a zoom.
    pub(crate) fn open(&mut self) {
        self.opened = true;
    }

    /// Call it once in each frame before anything else. During a zoom or another movement, the
    /// thumbnails keep the scene that they have.
    pub(crate) fn update(
        &mut self,
        ctx: &egui::Context,
        session: &SessionController,
        scene: SessionState,
    ) {
        let moving = session.history().is_gesture_open()
            || session.kinematics().is_moving()
            || session.autopilot_enabled();
        let follow = std::mem::take(&mut self.opened) || self.scene.is_none() || !moving;
        let changed = !(self.scene.as_ref()).is_some_and(|last| last.same_snapshot(&scene));
        if follow && changed {
            self.scene = Some(scene);
            self.thumbnails.retain(|_| false);
        } else if changed {
            // To notice the end of the movement.
            ctx.request_repaint_after(MOVING_DELAY);
        }
        self.shown_limit = shown_limit(session);
        self.thumbnails.poll(ctx);
    }

    pub(crate) fn texture(&self, key: &str) -> Option<&TextureHandle> {
        self.thumbnails.texture(key)
    }

    #[cfg(test)]
    pub(crate) fn is_pending(&self) -> bool {
        self.thumbnails.is_pending()
    }

    /// Asks for the thumbnail of a choice, which `choose` makes. Only one is drawn at a time, so
    /// call it in each frame.
    pub(crate) fn request(
        &mut self,
        ctx: &egui::Context,
        key: &str,
        size: [usize; 2],
        choose: impl FnOnce(&mut SessionController),
    ) {
        let (scene, shown_limit) = (&self.scene, self.shown_limit);
        self.thumbnails.request(ctx, key, size, || {
            let scene = scene.clone().unwrap_or_default();
            Ok(chosen_scene(scene, shown_limit, choose))
        });
    }
}

/// The iteration limit on screen, or 0 before the first picture.
pub(crate) fn shown_limit(session: &SessionController) -> u32 {
    let fixed = session.state().calculation.manual_max_iterations;
    fixed.unwrap_or(session.last_stats().max_iterations)
}

/// What `choose` makes of `scene`. `shown_limit` is the iteration limit on screen, or 0.
pub(crate) fn chosen_scene(
    scene: SessionState,
    shown_limit: u32,
    choose: impl FnOnce(&mut SessionController),
) -> SessionState {
    let automatic = scene.calculation.manual_max_iterations.is_none();
    let mut session = SessionController::with_state(scene);
    choose(&mut session);
    // Choosing such a coloring mode fixes the limit that is on screen.
    let depends_on_limit = session.state().palette.coloring.depends_on_limit();
    if automatic && depends_on_limit && shown_limit > 0 {
        session.set_manual_max_iterations(Some(shown_limit));
    }
    session.state().clone()
}
