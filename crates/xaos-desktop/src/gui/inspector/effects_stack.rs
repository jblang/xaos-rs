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

//! Modifier-style Effects Stack inspector section inside `Effects & Quality`,
//! covering all 9 filters with visibility toggles, mutual exclusion for
//! `Pseudo-3D` vs `SIRDS Stereogram`, inline parameter sliders, rotation,
//! antialiasing, and dynamic interactive resolution controls.

use core::f64::consts::TAU;

use egui::{CornerRadius, DragValue, RichText, Slider, Stroke, StrokeKind};
use xaos_core::filters::{AntialiasMode, EdgeMode, FilterConfig, RotateMode};
use xaos_core::nav::SessionController;

use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// Blender/Photoshop-style modifier stack for the `Effects & Quality` tab.
pub struct EffectsStackSection;

impl Default for EffectsStackSection {
    fn default() -> Self {
        Self
    }
}

impl EffectsStackSection {
    pub fn new() -> Self {
        Self
    }

    fn card<R>(ui: &mut egui::Ui, enabled: bool, add_contents: impl FnOnce(&mut egui::Ui) -> R) -> R {
        let bg = if enabled {
            ui.visuals().selection.bg_fill.linear_multiply(0.14)
        } else {
            ui.visuals().faint_bg_color
        };
        let border = if enabled {
            Stroke::new(1.0_f32, ui.visuals().selection.bg_fill.linear_multiply(0.75))
        } else {
            Stroke::new(1.0_f32, egui::Color32::from_rgba_unmultiplied(255, 255, 255, 20))
        };
        let frame = egui::Frame::NONE
            .fill(bg)
            .stroke(border)
            .corner_radius(CornerRadius::same(6))
            .inner_margin(egui::Margin::same(8));
        let _ = StrokeKind::Inside;
        frame.show(ui, add_contents).inner
    }
}

impl InspectorSection for EffectsStackSection {
    fn id(&self) -> &'static str {
        "effects.stack"
    }

    fn tab(&self) -> InspectorTab {
        InspectorTab::EffectsQuality
    }

    fn title_key(&self) -> &'static str {
        "inspector-section-effects-stack"
    }

    fn default_title(&self) -> &'static str {
        "Effects Stack"
    }

    fn order(&self) -> i32 {
        0
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, session: &mut SessionController) {
        let loc = ctx.localizer;
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };

        let mut cfg: FilterConfig = session.state().filters;
        let orig = cfg;

        ui.horizontal(|ui| {
            ui.heading(loc.text_or("inspector-section-effects-stack", "Effects Stack"));
            ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                if ui
                    .add_enabled(
                        cfg.has_any_active(),
                        egui::Button::new(loc.text_or("effects-reset-all", "Reset All")).small(),
                    )
                    .clicked()
                {
                    cfg.reset_all();
                }
            });
        });
        ui.label(
            RichText::new(loc.text_or(
                "effects-description",
                "Sample-space effects run on continuous potential before shading; image-space filters run after.",
            ))
            .small()
            .color(ui.visuals().weak_text_color()),
        );
        ui.add_space(6.0);

        // === Edge Detection ===
        Self::card(ui, cfg.edge.enabled, |ui| {
            ui.checkbox(
                &mut cfg.edge.enabled,
                RichText::new(loc.text_or("effects-edge", "Edge Detection")).strong(),
            );
            if cfg.edge.enabled {
                ui.horizontal(|ui| {
                    ui.label(loc.text_or("effects-mode", "Mode"));
                    for (mode, label) in [
                        (EdgeMode::Xaos1, "XaoS 1"),
                        (EdgeMode::Xaos2, "XaoS 2"),
                        (EdgeMode::Sobel, "Scharr"),
                    ] {
                        ui.selectable_value(&mut cfg.edge.mode, mode, label);
                    }
                });
                if cfg.edge.mode == EdgeMode::Sobel {
                    ui.add(
                        Slider::new(&mut cfg.edge.strength, 0.1_f32..=3.0_f32)
                            .text(loc.text_or("effects-strength", "Strength")),
                    );
                }
            }
        });
        ui.add_space(4.0);

        // === Emboss ===
        Self::card(ui, cfg.emboss.enabled, |ui| {
            ui.checkbox(
                &mut cfg.emboss.enabled,
                RichText::new(loc.text_or("effects-emboss", "Emboss")).strong(),
            );
            if cfg.emboss.enabled {
                ui.add(
                    Slider::new(&mut cfg.emboss.angle_deg, 0.0_f32..=360.0_f32)
                        .text(loc.text_or("effects-light-angle", "Light Angle"))
                        .suffix("°"),
                );
                ui.add(
                    Slider::new(&mut cfg.emboss.strength, 0.0_f32..=2.0_f32)
                        .text(loc.text_or("effects-strength", "Strength")),
                );
            }
        });
        ui.add_space(4.0);

        // === Starfield ===
        Self::card(ui, cfg.starfield.enabled, |ui| {
            ui.checkbox(
                &mut cfg.starfield.enabled,
                RichText::new(loc.text_or("effects-starfield", "Starfield")).strong(),
            );
            if cfg.starfield.enabled {
                ui.add(
                    Slider::new(&mut cfg.starfield.density, 0.002_f32..=0.15_f32)
                        .text(loc.text_or("effects-density", "Density"))
                        .logarithmic(true),
                );
                ui.horizontal(|ui| {
                    ui.label(loc.text_or("color-seed", "Seed"));
                    ui.add(DragValue::new(&mut cfg.starfield.seed).range(0..=u32::MAX));
                });
            }
        });
        ui.add_space(4.0);

        // === Pseudo-3D (mutually exclusive with Stereogram) ===
        Self::card(ui, cfg.threed.enabled, |ui| {
            let mut on = cfg.threed.enabled;
            if ui
                .checkbox(
                    &mut on,
                    RichText::new(loc.text_or("effects-threed", "Pseudo-3D Heightmap")).strong(),
                )
                .changed()
            {
                cfg.set_threed_enabled(on);
            }
            if cfg.threed.enabled {
                ui.add(
                    Slider::new(&mut cfg.threed.height_scale, 0.05_f32..=1.0_f32)
                        .text(loc.text_or("effects-height", "Height")),
                );
                ui.add(
                    Slider::new(&mut cfg.threed.elevation_deg, 12.0_f32..=75.0_f32)
                        .text(loc.text_or("effects-elevation", "Elevation"))
                        .suffix("°"),
                );
                ui.add(
                    Slider::new(&mut cfg.threed.light_azimuth_deg, 0.0_f32..=360.0_f32)
                        .text(loc.text_or("effects-light", "Light"))
                        .suffix("°"),
                );
                ui.add(
                    Slider::new(&mut cfg.threed.shininess, 4.0_f32..=96.0_f32)
                        .text(loc.text_or("effects-shininess", "Shininess")),
                );
            }
        });
        ui.add_space(4.0);

        // === SIRDS Stereogram (mutually exclusive with Pseudo-3D) ===
        Self::card(ui, cfg.stereogram.enabled, |ui| {
            let mut on = cfg.stereogram.enabled;
            if ui
                .checkbox(
                    &mut on,
                    RichText::new(loc.text_or("effects-stereogram", "SIRDS Stereogram")).strong(),
                )
                .changed()
            {
                cfg.set_stereogram_enabled(on);
            }
            if cfg.stereogram.enabled {
                ui.add(
                    Slider::new(&mut cfg.stereogram.eye_separation_px, 40.0_f32..=240.0_f32)
                        .text(loc.text_or("effects-eye-sep", "Eye Sep"))
                        .suffix(" px"),
                );
                ui.add(
                    Slider::new(&mut cfg.stereogram.depth_scale, 0.05_f32..=0.85_f32)
                        .text(loc.text_or("effects-depth", "Depth")),
                );
                ui.horizontal(|ui| {
                    ui.label(loc.text_or("color-seed", "Seed"));
                    ui.add(DragValue::new(&mut cfg.stereogram.seed).range(0..=u32::MAX));
                });
            }
        });
        ui.add_space(6.0);
        ui.separator();
        ui.add_space(4.0);

        // === Antialiasing (settled frames) ===
        Self::card(ui, cfg.antialias.enabled, |ui| {
            ui.checkbox(
                &mut cfg.antialias.enabled,
                RichText::new(loc.text_or("effects-antialias", "Antialiasing (Settled)")).strong(),
            );
            if cfg.antialias.enabled {
                let adaptive_lbl = loc.text_or("effects-adaptive", "Adaptive");
                ui.horizontal(|ui| {
                    for (mode, label) in [
                        (AntialiasMode::Adaptive, adaptive_lbl.as_str()),
                        (AntialiasMode::Ssaa2x2, "2×2 SSAA"),
                        (AntialiasMode::Ssaa4x4, "4×4 SSAA"),
                    ] {
                        ui.selectable_value(&mut cfg.antialias.mode, mode, label);
                    }
                });
                if cfg.antialias.mode == AntialiasMode::Adaptive {
                    ui.add(
                        Slider::new(&mut cfg.antialias.contrast_threshold, 0.02_f32..=0.4_f32)
                            .text(loc.text_or("effects-threshold", "Threshold")),
                    );
                }
            }
        });
        ui.add_space(4.0);

        // === Motion Blur ===
        Self::card(ui, cfg.motion_blur.enabled, |ui| {
            ui.checkbox(
                &mut cfg.motion_blur.enabled,
                RichText::new(loc.text_or("effects-motion-blur", "Motion Blur (Linear RGB)"))
                    .strong(),
            );
            if cfg.motion_blur.enabled {
                ui.add(
                    Slider::new(&mut cfg.motion_blur.decay, 0.1_f32..=0.92_f32)
                        .text(loc.text_or("effects-decay", "Decay")),
                );
            }
        });
        ui.add_space(4.0);

        // === Rotation ===
        Self::card(ui, cfg.rotate.enabled, |ui| {
            ui.checkbox(
                &mut cfg.rotate.enabled,
                RichText::new(loc.text_or("effects-rotation", "Rotation")).strong(),
            );
            if cfg.rotate.enabled {
                ui.horizontal_wrapped(|ui| {
                    for mode in RotateMode::ALL {
                        ui.selectable_value(&mut cfg.rotate.mode, mode, mode.display_name());
                    }
                });
                let mut deg = cfg.rotate.angle_rad.rem_euclid(TAU).to_degrees() as f32;
                if ui
                    .add(
                        Slider::new(&mut deg, 0.0_f32..=360.0_f32)
                            .text(loc.text_or("effects-angle", "Angle"))
                            .suffix("°"),
                    )
                    .changed()
                {
                    cfg.rotate.angle_rad = (deg as f64).to_radians();
                }
                let mut speed_deg = cfg.rotate.continuous_speed_rad.to_degrees() as f32;
                if ui
                    .add(
                        Slider::new(&mut speed_deg, -90.0_f32..=90.0_f32)
                            .text(loc.text_or("effects-spin", "Spin"))
                            .suffix(" °/s"),
                    )
                    .changed()
                {
                    cfg.rotate.continuous_speed_rad = (speed_deg as f64).to_radians();
                }
                ui.horizontal(|ui| {
                    if ui
                        .small_button(loc.text_or("effects-reset-angle", "Reset Angle"))
                        .clicked()
                    {
                        cfg.rotate.angle_rad = 0.0;
                    }
                    if ui
                        .small_button(loc.text_or("effects-stop-spin", "Stop Spin"))
                        .clicked()
                    {
                        cfg.rotate.continuous_speed_rad = 0.0;
                    }
                });
            }
        });
        ui.add_space(4.0);

        // === Dynamic Resolution ===
        Self::card(ui, cfg.dynamic_res.enabled, |ui| {
            ui.checkbox(
                &mut cfg.dynamic_res.enabled,
                RichText::new(loc.text_or("effects-dynres", "Dynamic Resolution")).strong(),
            );
            if cfg.dynamic_res.enabled {
                ui.horizontal(|ui| {
                    ui.label(loc.text_or("effects-max-scale", "Max Scale"));
                    ui.selectable_value(&mut cfg.dynamic_res.max_divisor, 2, "1/2×");
                    ui.selectable_value(&mut cfg.dynamic_res.max_divisor, 4, "1/4×");
                });
                ui.add(
                    Slider::new(&mut cfg.dynamic_res.target_frame_ms, 8.0_f64..=50.0_f64)
                        .text(loc.text_or("effects-budget", "Budget"))
                        .suffix(" ms"),
                );
            }
        });

        ui.add_space(8.0);
        ui.separator();

        if cfg != orig {
            session.set_filters(cfg);
        }
    }
}
