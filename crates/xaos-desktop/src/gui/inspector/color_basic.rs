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

//! `Color` inspector section: preset swatch switcher, interpolation space
//! (sRGB / Linear / Oklch), seeded procedural palette generators, smooth coloring,
//! discrete phase shifts, and live forward/reverse palette cycling.

use egui::{
    Color32, CornerRadius, DragValue, Pos2, Rect, RichText, Sense, Slider, Stroke, StrokeKind,
    Vec2,
};
use xaos_core::nav::{SessionController, DEFAULT_PALETTE_CYCLE_SPEED};
use xaos_core::palette::{
    InColorMode, InterpolationSpace, OutColorMode, PaletteAlgorithm, TrueColorMode,
};

use crate::gui::hud::sample_palette_swatch;
use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// Palette & coloring controls for the `Color` Inspector tab.
pub struct ColorBasicSection {
    seed_draft: u32,
    algo_draft: PaletteAlgorithm,
}

impl Default for ColorBasicSection {
    fn default() -> Self {
        Self {
            seed_draft: 1,
            algo_draft: PaletteAlgorithm::OklchHarmonic,
        }
    }
}

impl ColorBasicSection {
    pub fn new() -> Self {
        Self::default()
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

        let active_is_procedural = session.state().palette.procedural_seed.is_some();
        let active_idx = session.state().palette.preset_index;
        let mut chosen_idx = None;
        let presets: Vec<(&'static str, Vec<Color32>)> = session
            .presets()
            .iter()
            .map(|(name, pal)| (*name, sample_palette_swatch(pal, 48)))
            .collect();

        for (idx, (name, swatch)) in presets.iter().enumerate() {
            let selected = !active_is_procedural && idx == active_idx;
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
        ui.label(RichText::new("Interpolation Space").strong());
        let active_space = session.state().palette.interpolation;
        ui.horizontal_wrapped(|ui| {
            for space in InterpolationSpace::ALL {
                if ui
                    .selectable_label(active_space == space, space.display_name())
                    .clicked()
                    && active_space != space
                {
                    session.set_palette_interpolation(space);
                }
            }
        });

        ui.add_space(6.0);
        ui.separator();
        ui.label(RichText::new("Procedural Generator").strong());
        ui.horizontal_wrapped(|ui| {
            for algo in PaletteAlgorithm::ALL {
                if ui
                    .selectable_label(self.algo_draft == algo, algo.display_name())
                    .clicked()
                {
                    self.algo_draft = algo;
                }
            }
        });
        ui.horizontal(|ui| {
            ui.label("Seed");
            ui.add(DragValue::new(&mut self.seed_draft).range(0..=u32::MAX));
            if ui.small_button("Generate").clicked() {
                session.generate_random_palette(self.seed_draft, self.algo_draft);
            }
            if ui.small_button("Randomize").clicked() {
                self.seed_draft = self.seed_draft.wrapping_add(1).max(1);
                session.generate_random_palette(self.seed_draft, self.algo_draft);
            }
        });

        ui.add_space(6.0);
        ui.separator();
        ui.label(RichText::new("Coloring & Cycling").strong());
        ui.add_space(4.0);

        let mut smooth = session.state().palette.smooth_coloring;
        if ui.checkbox(&mut smooth, "Smooth Coloring").changed() {
            session.set_smooth_coloring(smooth);
        }

        ui.add_space(4.0);
        let coloring = session.state().palette.coloring;
        let mut selected_out = coloring.out_mode;
        ui.horizontal(|ui| {
            ui.label("Outcoloring");
            egui::ComboBox::from_id_salt("out_color_mode")
                .selected_text(selected_out.display_name())
                .show_ui(ui, |ui| {
                    for mode in OutColorMode::ALL {
                        ui.selectable_value(&mut selected_out, mode, mode.display_name());
                    }
                });
        });
        if selected_out != coloring.out_mode {
            session.set_out_color_mode(selected_out);
        }

        if selected_out == OutColorMode::TrueColor {
            let mut selected_otc = coloring.out_tcolor;
            ui.horizontal(|ui| {
                ui.label("Out Truecolor");
                egui::ComboBox::from_id_salt("out_tcolor_mode")
                    .selected_text(selected_otc.display_name())
                    .show_ui(ui, |ui| {
                        for mode in TrueColorMode::ALL {
                            ui.selectable_value(&mut selected_otc, mode, mode.display_name());
                        }
                    });
            });
            if selected_otc != coloring.out_tcolor {
                session.set_out_tcolor_mode(selected_otc);
            }
        }

        let mut selected_in = coloring.in_mode;
        ui.horizontal(|ui| {
            ui.label("Incoloring");
            egui::ComboBox::from_id_salt("in_color_mode")
                .selected_text(selected_in.display_name())
                .show_ui(ui, |ui| {
                    for mode in InColorMode::ALL {
                        ui.selectable_value(&mut selected_in, mode, mode.display_name());
                    }
                });
        });
        if selected_in != coloring.in_mode {
            session.set_in_color_mode(selected_in);
        }

        if selected_in == InColorMode::TrueColor {
            let mut selected_itc = coloring.in_tcolor;
            ui.horizontal(|ui| {
                ui.label("In Truecolor");
                egui::ComboBox::from_id_salt("in_tcolor_mode")
                    .selected_text(selected_itc.display_name())
                    .show_ui(ui, |ui| {
                        for mode in TrueColorMode::ALL {
                            ui.selectable_value(&mut selected_itc, mode, mode.display_name());
                        }
                    });
            });
            if selected_itc != coloring.in_tcolor {
                session.set_in_tcolor_mode(selected_itc);
            }
        }
        ui.add_space(4.0);

        let mut cycle_enabled = session.state().palette.cycle_enabled;
        if ui
            .checkbox(&mut cycle_enabled, "Live Palette Cycling (C / Shift+C)")
            .changed()
        {
            session.set_palette_cycling(cycle_enabled);
        }

        ui.add_space(4.0);
        let mut cycle_speed = session.state().palette.cycle_speed;
        ui.horizontal(|ui| {
            ui.label("Cycle Speed");
            if ui.small_button("Reverse").clicked() {
                session.reverse_palette_cycling();
                cycle_speed = session.state().palette.cycle_speed;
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
            if ui.small_button("-8").clicked() {
                session.shift_palette_steps(-8);
                phase = session.state().palette.phase;
            }
            if ui.small_button("+8").clicked() {
                session.shift_palette_steps(8);
                phase = session.state().palette.phase;
            }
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
