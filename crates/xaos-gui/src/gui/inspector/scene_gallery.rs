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

use egui::{
    Align2, Color32, CornerRadius, FontId, Pos2, Rect, Response, Sense, TextureHandle,
    TextureOptions, Vec2,
};
use xaos_core::fractal::{Formula, PlaneTransform};
use xaos_core::nav::{PaletteSettings, SessionController, SessionState};

use crate::gui::render_thread::{RenderRequest, RenderWorker};
use crate::gui::theme::{CONTROL_SIZE, NOTE_SIZE};

pub(crate) const ASPECT_RATIO: f32 = 4.0 / 3.0;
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

/// Thumbnails of the active formula with each choice of a setting, such as the plane. They show
/// the start view of the formula in the [`preview_palette`], as the formula gallery does, so they
/// don't change with every zoom.
#[derive(Default)]
pub(crate) struct ChoiceGallery {
    thumbnails: SceneThumbnails,
    formula: Option<Formula>,
    palette: PaletteSettings,
}

/// The colors for previews: the active palette, but the default coloring mode. While the colors
/// cycle, they start at the first one, because following them would never end.
pub(crate) fn preview_palette(session: &SessionController) -> PaletteSettings {
    let active = &session.state().palette;
    let default = PaletteSettings::default();
    PaletteSettings {
        smooth_coloring: default.smooth_coloring,
        coloring: default.coloring,
        cycle_enabled: default.cycle_enabled,
        cycle_speed: default.cycle_speed,
        phase: if active.cycle_enabled {
            default.phase
        } else {
            active.phase
        },
        ..active.clone()
    }
}

/// Thumbnails of the complex planes. They show the current scene with everything but the view, which
/// is the default one of each plane, so they don't change with every zoom.
#[derive(Default)]
pub(crate) struct PlaneGallery {
    thumbnails: SceneThumbnails,
    scene: Option<SessionState>,
}

impl PlaneGallery {
    /// Call it once in each frame before anything else.
    pub(crate) fn update(&mut self, ctx: &egui::Context, session: &SessionController) {
        let mut scene = session.state().clone();
        scene.plane = PlaneTransform::Mu;
        scene.viewport = scene.formula.default_viewport();
        // Following what moves by itself would never end.
        if scene.palette.cycle_enabled {
            scene.palette.cycle_enabled = false;
            scene.palette.phase = 0.0;
        }
        let rotate = &mut scene.filters.rotate;
        if rotate.enabled && rotate.continuous_speed_rad != 0.0 {
            rotate.continuous_speed_rad = 0.0;
            rotate.angle_rad = 0.0;
            scene.angle_rad = 0.0;
        }
        if !(self.scene.as_ref()).is_some_and(|last| last.same_snapshot(&scene)) {
            self.scene = Some(scene);
            self.thumbnails.retain(|_| false);
        }
        self.thumbnails.poll(ctx);
    }

    pub(crate) fn texture(&self, key: &str) -> Option<&TextureHandle> {
        self.thumbnails.texture(key)
    }

    #[cfg(test)]
    pub(crate) fn is_pending(&self) -> bool {
        self.thumbnails.is_pending()
    }

    /// Asks for the thumbnail of `plane`. Only one is drawn at a time, so call it in each frame.
    pub(crate) fn request(
        &mut self,
        ctx: &egui::Context,
        key: &str,
        size: [usize; 2],
        plane: PlaneTransform,
    ) {
        let scene = &self.scene;
        self.thumbnails.request(ctx, key, size, || {
            let mut state = scene.clone().unwrap_or_default();
            state.plane = plane;
            state.viewport = state.fractal_spec().default_view();
            Ok(state)
        });
    }
}

impl ChoiceGallery {
    /// Call it once in each frame before anything else.
    pub(crate) fn update(&mut self, ctx: &egui::Context, session: &SessionController) {
        let formula = &session.state().formula;
        let palette = preview_palette(session);
        if self.formula.as_ref() != Some(formula) || self.palette != palette {
            self.formula = Some(formula.clone());
            self.palette = palette;
            self.thumbnails.retain(|_| false);
        }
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
        let formula = self.formula.clone().unwrap_or_default();
        let palette = self.palette.clone();
        self.thumbnails.request(ctx, key, size, || {
            let mut session = SessionController::with_state(SessionState {
                palette,
                ..Default::default()
            });
            session.set_formula(formula);
            choose(&mut session);
            Ok(session.state().clone())
        });
    }
}
