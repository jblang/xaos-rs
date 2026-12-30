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
use xaos_core::fractal::Formula;
use xaos_core::nav::{SessionController, SessionState};

use crate::gui::render_thread::{RenderRequest, RenderWorker};

const ASPECT_RATIO: f32 = 4.0 / 3.0;
/// Cards in a row, and the space between them.
pub(super) const COLUMNS: usize = 2;
pub(super) const CARD_SPACING: Vec2 = Vec2::splat(6.0);
/// Rows in sight in a gallery that scrolls by itself.
const ROWS: usize = 2;

/// Previews of whole scenes, each with a key for its content.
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

/// A gallery that scrolls by itself and shows [`ROWS`] rows, or one if the tab is too low. It is
/// as high wherever it is in the tab. `ui` has to be directly in the scrolling part of the tab,
/// the cards have no subtitles, and `extra` is the height of a heading above them.
pub(super) fn gallery_area(ui: &egui::Ui, extra: f32) -> egui::ScrollArea {
    let card = card_width(ui) / ASPECT_RATIO + text_height(false);
    let height = |rows: usize| extra + (card + CARD_SPACING.y) * rows as f32 - CARD_SPACING.y;
    // Some of the tab has to stay free, to see what is around the gallery and to scroll the tab.
    let fits = height(ROWS) <= ui.clip_rect().height() * 0.7;
    let height = height(if fits { ROWS } else { 1 });
    egui::ScrollArea::vertical()
        .max_height(height)
        // Without this, `egui` squeezes the gallery into what is left below it in the tab.
        .min_scrolled_height(height)
        .auto_shrink([false, true])
}

/// The space for the text below a thumbnail.
fn text_height(subtitle: bool) -> f32 {
    if subtitle {
        37.0
    } else {
        24.0
    }
}

/// The width of a card, so that a row fills `ui`.
pub(super) fn card_width(ui: &egui::Ui) -> f32 {
    let gaps = CARD_SPACING.x * (COLUMNS - 1) as f32;
    ((ui.available_width() - gaps) / COLUMNS as f32).max(1.0)
}

/// The pixels of a thumbnail that fills a card.
pub(super) fn thumbnail_size(ui: &egui::Ui, card_width: f32) -> [usize; 2] {
    let width = (card_width * ui.ctx().pixels_per_point())
        .ceil()
        .clamp(48.0, 512.0);
    [width as usize, (width / ASPECT_RATIO).round() as usize]
}

/// A card with a thumbnail as wide as itself, and a title and maybe a subtitle below it.
pub(super) fn thumbnail_card(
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
        if selected || response.hovered() {
            let fill = if selected {
                Color32::from_rgba_unmultiplied(64, 128, 220, 72)
            } else {
                Color32::from_rgba_unmultiplied(255, 255, 255, 22)
            };
            painter.rect_filled(rect, CornerRadius::same(6), fill);
        }
        let thumb_rect = Rect::from_min_size(rect.min, thumb_size);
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
        let title_color = if selected {
            ui.visuals().selection.stroke.color
        } else {
            ui.visuals().text_color()
        };
        painter.text(
            Pos2::new(rect.center().x, thumb_rect.max.y + 14.0),
            Align2::CENTER_CENTER,
            title,
            FontId::proportional(11.5),
            title_color,
        );
        if let Some(subtitle) = subtitle {
            painter.text(
                Pos2::new(rect.center().x, rect.max.y - 9.0),
                Align2::CENTER_CENTER,
                subtitle,
                FontId::monospace(10.5),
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

/// Thumbnails of the active formula with each choice of a setting, such as the plane. They show
/// the start view of the formula in the default palette, as the formula gallery does, so they
/// don't change with every zoom.
#[derive(Default)]
pub(super) struct ChoiceGallery {
    thumbnails: SceneThumbnails,
    formula: Option<Formula>,
}

impl ChoiceGallery {
    /// Call it once in each frame before [`Self::show`].
    pub(super) fn update(&mut self, ctx: &egui::Context, formula: &Formula) {
        if self.formula.as_ref() != Some(formula) {
            self.formula = Some(formula.clone());
            self.thumbnails.retain(|_| false);
        }
        self.thumbnails.poll(ctx);
    }

    /// Shows a card for each of `choices` and returns the one that was clicked. `id` tells the
    /// galleries of a tab apart, and `choose` makes the choice for the thumbnail.
    pub(super) fn show<T: Copy + PartialEq>(
        &mut self,
        ui: &mut egui::Ui,
        id: &str,
        choices: &[(T, &str)],
        selected: T,
        choose: impl Fn(&mut SessionController, T),
    ) -> Option<T> {
        let mut clicked = None;
        let key = |name: &str| format!("{id}\u{1}{name}");
        gallery_area(ui, 0.0)
            .id_salt((id, "scroll"))
            .show(ui, |ui| {
                let width = card_width(ui);
                let size = thumbnail_size(ui, width);
                let mut visible = Vec::new();
                egui::Grid::new((id, "grid"))
                    .num_columns(COLUMNS)
                    .spacing(CARD_SPACING)
                    .show(ui, |ui| {
                        for (position, &(choice, name)) in choices.iter().enumerate() {
                            let texture = self.thumbnails.texture(&key(name));
                            let active = choice == selected;
                            let card = thumbnail_card(ui, texture, name, None, active, width);
                            if ui.is_rect_visible(card.rect) {
                                visible.push((choice, name));
                            }
                            if card.on_hover_text(name).clicked() {
                                clicked = Some(choice);
                            }
                            if (position + 1) % COLUMNS == 0 {
                                ui.end_row();
                            }
                        }
                    });
                for (choice, name) in visible {
                    let formula = self.formula.clone().unwrap_or_default();
                    self.thumbnails.request(ui.ctx(), &key(name), size, || {
                        let mut session = SessionController::new();
                        session.set_formula(formula);
                        choose(&mut session, choice);
                        Ok(session.state().clone())
                    });
                }
            });
        clicked
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;
    use std::time::{Duration, Instant};
    use xaos_core::fractal::{FormulaId, PlaneTransform};
    use xaos_core::palette::{InColorMode, OutColorMode};

    /// Draws all cards and returns how many different pictures they show.
    fn pictures<T: Copy + PartialEq>(
        choices: &[(T, &str)],
        choose: impl Fn(&mut SessionController, T) + Copy,
    ) -> usize {
        let ctx = egui::Context::default();
        let mut gallery = ChoiceGallery::default();
        let mut pixels = HashMap::new();
        // One at a time, so that every card is in sight.
        for choice in choices {
            let deadline = Instant::now() + Duration::from_secs(10);
            loop {
                let changed = crate::gui::test_frame(&ctx, egui::RawInput::default(), |ui| {
                    ui.set_max_width(200.0);
                    gallery.update(ui.ctx(), &FormulaId::Mandel.into());
                    gallery.show(ui, "test", &[*choice], choice.0, choose);
                });
                let texture = gallery
                    .thumbnails
                    .texture(&format!("test\u{1}{}", choice.1));
                if let Some(texture) = texture {
                    for (id, delta) in changed {
                        if id == texture.id() {
                            let egui::ImageData::Color(image) = &delta.image;
                            assert_eq!(image.resolution(), [97, 73]);
                            pixels.insert(choice.1, image.pixels().to_vec());
                        }
                    }
                    if !gallery.thumbnails.is_pending() {
                        break;
                    }
                }
                assert!(Instant::now() < deadline, "no picture of {}", choice.1);
                std::thread::sleep(Duration::from_millis(2));
            }
        }
        assert_eq!(pixels.len(), choices.len());
        pixels.into_values().collect::<HashSet<_>>().len()
    }

    /// The height of a gallery and of a card in it, `above` points down in a tab.
    fn heights(window: f32, above: f32) -> (f32, f32) {
        let ctx = egui::Context::default();
        let planes = PlaneTransform::ALL.map(|plane| (plane, plane.display_name()));
        let mut gallery = ChoiceGallery::default();
        let mut heights = (0.0, 0.0);
        for _ in 0..2 {
            let input = egui::RawInput {
                screen_rect: Some(Rect::from_min_size(Pos2::ZERO, Vec2::new(350.0, window))),
                ..Default::default()
            };
            crate::gui::test_frame(&ctx, input, |ui| {
                egui::ScrollArea::vertical().show(ui, |ui| {
                    ui.add_space(above);
                    gallery.update(ui.ctx(), &FormulaId::Mandel.into());
                    let plane = PlaneTransform::Mu;
                    let choose = SessionController::set_plane;
                    let shown = ui.scope(|ui| gallery.show(ui, "test", &planes, plane, choose));
                    let card = card_width(ui) / ASPECT_RATIO + text_height(false);
                    heights = (shown.response.rect.height(), card);
                });
            });
        }
        heights
    }

    #[test]
    fn a_gallery_shows_two_whole_rows_or_one_in_a_low_window() {
        // Also far down in the tab, where little or nothing is left of the window.
        for above in [0.0, 600.0, 780.0, 2000.0] {
            let (height, card) = heights(800.0, above);
            let rows = 2.0 * card + CARD_SPACING.y;
            assert!((height - rows).abs() < 1.5, "{above}: {height}, not {rows}");
            let (height, card) = heights(350.0, above);
            assert!((height - card).abs() < 1.5, "{above}: {height}, not {card}");
        }
    }

    #[test]
    fn every_plane_and_coloring_has_its_own_picture() {
        let planes = PlaneTransform::ALL.map(|plane| (plane, plane.display_name()));
        assert_eq!(
            pictures(&planes, |s, plane| s.set_plane(plane)),
            planes.len()
        );
        let outside = OutColorMode::ALL.map(|mode| (mode, mode.display_name()));
        assert_eq!(
            pictures(&outside, |s, mode| s.set_out_color_mode(mode)),
            outside.len()
        );
        let inside = InColorMode::ALL.map(|mode| (mode, mode.display_name()));
        assert_eq!(
            pictures(&inside, |s, mode| s.set_in_color_mode(mode)),
            inside.len()
        );
    }
}
