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

//! Basic `Color` inspector section: preset swatch switcher, smooth coloring toggle,
//! and live palette cycling controls (upgraded to the visual Gradient Editor in Plan 03).

use egui::{Color32, CornerRadius, Pos2, Rect, RichText, Sense, Slider, Stroke, StrokeKind, Vec2};
use xaos_core::nav::{SessionController, DEFAULT_PALETTE_CYCLE_SPEED};

use crate::gui::hud::sample_palette_swatch;
use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// Initial palette & coloring controls for Plan 01.
#[derive(Default)]
pub struct ColorBasicSection;

impl ColorBasicSection {
    pub fn new() -> Self {
        Self
    }
}

impl InspectorSection for ColorBasicSection {
    fn id(&self) -> &'static str {
        "color.basic"
    }

    fn tab(&self) -> InspectorTab {
        InspectorTab::Color
    }

    fn title_key(&self) -> &'static str {
        "inspector-section-color-basic"
    }

    fn default_title(&self) -> &'static str {
        "Palette & Coloring"
    }

    fn order(&self) -> i32 {
        0
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, session: &mut SessionController) {
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };

        ui.heading("Palette & Coloring");
        ui.add_space(4.0);
        ui.label(RichText::new("Presets").strong());
        ui.add_space(4.0);

        let active_idx = session.state().palette.preset_index;
        let mut chosen_idx = None;
        let presets: Vec<(&'static str, Vec<Color32>)> = session
            .presets()
            .iter()
            .map(|(name, pal)| (*name, sample_palette_swatch(pal, 48)))
            .collect();

        for (idx, (name, swatch)) in presets.iter().enumerate() {
            let selected = idx == active_idx;
            let bar_height = 18.0_f32;
            let card_height = bar_height + 24.0;
            let width = ui.available_width().max(80.0);
            let (rect, resp) = ui.allocate_exact_size(Vec2::new(width, card_height), Sense::click());

            let bg = if selected {
                ui.visuals().selection.bg_fill.linear_multiply(0.28)
            } else if resp.hovered() {
                ui.visuals().widgets.hovered.bg_fill
            } else {
                ui.visuals().faint_bg_color
            };
            let border = if selected {
                Stroke::new(2.0_f32, ui.visuals().selection.bg_fill)
            } else {
                Stroke::new(
                    1.0_f32,
                    Color32::from_rgba_unmultiplied(255, 255, 255, 24),
                )
            };

            ui.painter()
                .rect_filled(rect, CornerRadius::same(6), bg);
            ui.painter()
                .rect_stroke(rect, CornerRadius::same(6), border, StrokeKind::Inside);

            let bar_rect = Rect::from_min_max(
                Pos2::new(rect.min.x + 8.0, rect.min.y + 6.0),
                Pos2::new(rect.max.x - 8.0, rect.min.y + 6.0 + bar_height),
            );
            let seg_w = bar_rect.width() / swatch.len().max(1) as f32;
            for (i, &c) in swatch.iter().enumerate() {
                let r = Rect::from_min_size(
                    Pos2::new(bar_rect.min.x + i as f32 * seg_w, bar_rect.min.y),
                    Vec2::new(seg_w + 0.5, bar_height),
                );
                ui.painter().rect_filled(r, CornerRadius::ZERO, c);
            }
            ui.painter().rect_stroke(
                bar_rect,
                CornerRadius::same(2),
                Stroke::new(
                    0.75_f32,
                    Color32::from_rgba_unmultiplied(255, 255, 255, 48),
                ),
                StrokeKind::Inside,
            );

            ui.painter().text(
                Pos2::new(rect.min.x + 8.0, bar_rect.max.y + 3.0),
                egui::Align2::LEFT_TOP,
                *name,
                egui::FontId::proportional(12.0),
                ui.visuals().text_color(),
            );
            if selected {
                ui.painter().text(
                    Pos2::new(rect.max.x - 8.0, bar_rect.max.y + 3.0),
                    egui::Align2::RIGHT_TOP,
                    "Active",
                    egui::FontId::proportional(11.0),
                    ui.visuals().selection.stroke.color,
                );
            }

            if resp.hovered() {
                ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
            }
            if resp.clicked() {
                chosen_idx = Some(idx);
            }
            ui.add_space(4.0);
        }

        if let Some(idx) = chosen_idx {
            session.set_palette_preset(idx);
        }

        ui.add_space(6.0);
        ui.separator();
        ui.label(RichText::new("Coloring & Cycling").strong());
        ui.add_space(4.0);

        let mut smooth = session.state().palette.smooth_coloring;
        if ui.checkbox(&mut smooth, "Smooth Coloring").changed() {
            session.set_smooth_coloring(smooth);
        }

        let mut cycle_enabled = session.state().palette.cycle_enabled;
        if ui
            .checkbox(&mut cycle_enabled, "Live Palette Cycling")
            .changed()
        {
            session.set_palette_cycling(cycle_enabled);
        }

        ui.add_space(4.0);
        let mut cycle_speed = session.state().palette.cycle_speed;
        ui.horizontal(|ui| {
            ui.label("Cycle Speed");
            if ui.small_button("Reverse").clicked() {
                cycle_speed = -cycle_speed;
                session.set_palette_cycle_speed(cycle_speed);
            }
            if ui.small_button("Default").clicked() {
                cycle_speed = DEFAULT_PALETTE_CYCLE_SPEED;
                session.set_palette_cycle_speed(cycle_speed);
            }
        });
        if ui
            .add(Slider::new(&mut cycle_speed, -120.0_f32..=120.0_f32).suffix(" st/s"))
            .changed()
        {
            session.set_palette_cycle_speed(cycle_speed);
        }

        ui.add_space(4.0);
        let cycle_len = session.active_palette().cycle_len() as f32;
        let mut phase = session.state().palette.phase;
        ui.horizontal(|ui| {
            ui.label("Phase Offset");
            if ui.small_button("Reset").clicked() {
                phase = 0.0;
                session.set_palette_phase(0.0);
            }
        });
        if ui
            .add(Slider::new(&mut phase, 0.0_f32..=cycle_len))
            .changed()
        {
            session.set_palette_phase(phase);
        }
    }
}
