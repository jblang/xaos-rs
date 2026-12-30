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

//! Ultra Fractal-style visual Gradient Editor and coloring inspector for the `Color` tab,
//! plus a [`PaletteDropHandler`] for `.pal` / `.toml` drag-and-drop import.

use core::f32::consts::TAU;

use egui::{
    Color32, CornerRadius, DragValue, Pos2, Rect, RichText, Sense, Slider, Stroke, StrokeKind,
    Vec2,
};
use xaos_core::nav::{SessionController, DEFAULT_PALETTE_CYCLE_SPEED};
use xaos_core::palette::{
    oklab_to_oklch, oklch_to_rgb, parse_palette_auto,
    rgb_to_oklab, unpack_rgb, GradientStop, InColorMode, InterpolationSpace, OutColorMode,
    PaletteAlgorithm, PaletteSpec, TrueColorMode,
};

#[cfg(not(target_arch = "wasm32"))]
use xaos_core::palette::{export_palette_toml, export_xaos_31_stops};

use super::anchor;
use super::scene_gallery::ChoiceGallery;
use crate::gui::hud::sample_palette_swatch;
use crate::gui::icons::{self, IconButton};
use crate::gui::registry::{
    InspectorPart,
    DropHandler, DropOutcome, DroppedFile, InspectorSection, InspectorTab, InspectorUiContext,
};
use xaos_headless::i18n::Localizer;

/// Drag-and-drop handler importing `.pal` and `.toml` palette files directly into the session.
pub struct PaletteDropHandler;

impl DropHandler for PaletteDropHandler {
    fn id(&self) -> &'static str {
        "palette.file"
    }

    fn priority(&self) -> i32 {
        10
    }

    fn supported_extensions(&self) -> &'static [&'static str] {
        &["toml", "pal"]
    }

    fn handle_drop(
        &mut self,
        file: &DroppedFile,
        session: &mut SessionController,
    ) -> Result<DropOutcome, String> {
        let text = if let Some(ref bytes) = file.bytes {
            String::from_utf8(bytes.clone())
                .map_err(|e| format!("Palette file is not valid UTF-8: {e}"))?
        } else if let Some(ref path) = file.path {
            std::fs::read_to_string(path)
                .map_err(|e| format!("Failed to read {}: {e}", path.display()))?
        } else {
            return Ok(DropOutcome::Ignored);
        };
        let spec = parse_palette_auto(&text)?;
        let name = spec.name.clone();
        session.set_custom_palette(spec);
        Ok(DropOutcome::Handled(Some(format!("Loaded palette: {name}"))))
    }
}

/// Visual gradient editor, preset browser, procedural generator, file I/O, coloring modes,
/// analytic Distance Estimation toggle, and live cycling controls for the `Color` tab.
pub struct ColorEditorSection {
    selected_stop: usize,
    dragging_stop: Option<usize>,
    seed_draft: u32,
    algo_draft: PaletteAlgorithm,
    colorings: ChoiceGallery,
    #[cfg(not(target_arch = "wasm32"))]
    io_status: Option<(String, bool)>,
}

impl Default for ColorEditorSection {
    fn default() -> Self {
        Self {
            selected_stop: 0,
            dragging_stop: None,
            seed_draft: 1,
            algo_draft: PaletteAlgorithm::OklchHarmonic,
            colorings: ChoiceGallery::default(),
            #[cfg(not(target_arch = "wasm32"))]
            io_status: None,
        }
    }
}

/// The heading of a gallery with the name of the active choice, which may be out of sight.
fn show_choice(ui: &mut egui::Ui, heading: &str, active: &str) -> egui::Response {
    ui.horizontal_wrapped(|ui| {
        let label = ui.label(RichText::new(heading).strong());
        ui.label(active);
        label
    })
    .inner
}

impl ColorEditorSection {
    pub fn new() -> Self {
        Self::default()
    }

    fn sample_rgb_at(session: &SessionController, pos: f32) -> [u8; 3] {
        let pal = session.active_palette();
        let len = pal.pattern_len();
        if len == 0 {
            return [255, 255, 255];
        }
        let idx = ((pos.clamp(0.0, 1.0) * len as f32) as usize).min(len - 1);
        unpack_rgb(pal.exterior(idx as u32))
    }

    fn apply_spec_edit(session: &mut SessionController, mut spec: PaletteSpec) {
        spec.stops
            .sort_by(|a, b| a.pos.partial_cmp(&b.pos).unwrap_or(core::cmp::Ordering::Equal));
        for s in &mut spec.stops {
            s.pos = s.pos.clamp(0.0, 1.0);
        }
        session.set_custom_palette(spec);
    }

    fn draw_gradient_editor(
        &mut self,
        ui: &mut egui::Ui,
        session: &mut SessionController,
        loc: &Localizer,
    ) {
        ui.label(RichText::new(loc.text_or("color-gradient-editor", "Gradient Editor")).strong());
        ui.add_space(4.0);

        let mut spec = session.active_palette_spec().clone();
        if spec.stops.is_empty() {
            spec.stops.push(GradientStop {
                pos: 0.0,
                rgb: [0, 0, 0],
            });
            spec.stops.push(GradientStop {
                pos: 1.0,
                rgb: [255, 255, 255],
            });
        }
        if self.selected_stop >= spec.stops.len() {
            self.selected_stop = spec.stops.len() - 1;
        }

        let bar_h = 34.0_f32;
        let handle_band = 16.0_f32;
        let width = ui.available_width().max(120.0);
        let (full_rect, resp) =
            ui.allocate_exact_size(Vec2::new(width, bar_h + handle_band), Sense::click_and_drag());
        let bar_rect = Rect::from_min_max(
            full_rect.min,
            Pos2::new(full_rect.max.x, full_rect.min.y + bar_h),
        );

        // Paint live gradient LUT preview.
        let swatch = sample_palette_swatch(session.active_palette(), 96);
        let seg_w = bar_rect.width() / swatch.len().max(1) as f32;
        for (i, &c) in swatch.iter().enumerate() {
            let r = Rect::from_min_size(
                Pos2::new(bar_rect.min.x + i as f32 * seg_w, bar_rect.min.y),
                Vec2::new(seg_w + 0.5, bar_rect.height()),
            );
            ui.painter().rect_filled(r, CornerRadius::ZERO, c);
        }
        ui.painter().rect_stroke(
            bar_rect,
            CornerRadius::same(3),
            Stroke::new(
                1.0_f32,
                Color32::from_rgba_unmultiplied(255, 255, 255, 64),
            ),
            StrokeKind::Inside,
        );

        // Handle pointer interaction (click/drag stops, double-click to insert stop).
        let mut modified = false;
        let handle_y = bar_rect.max.y + handle_band * 0.5;
        let pick_radius = 9.0_f32;

        if resp.double_clicked() {
            if let Some(pos) = resp.interact_pointer_pos() {
                let norm = ((pos.x - bar_rect.min.x) / bar_rect.width().max(1.0)).clamp(0.0, 1.0);
                let rgb = Self::sample_rgb_at(session, norm);
                spec.stops.push(GradientStop { pos: norm, rgb });
                spec.stops
                    .sort_by(|a, b| a.pos.partial_cmp(&b.pos).unwrap_or(core::cmp::Ordering::Equal));
                self.selected_stop = spec
                    .stops
                    .iter()
                    .position(|s| (s.pos - norm).abs() < 1e-5)
                    .unwrap_or(0);
                modified = true;
            }
        } else if resp.drag_started() || resp.clicked() {
            if let Some(pointer) = resp.interact_pointer_pos() {
                let nearest = spec
                    .stops
                    .iter()
                    .enumerate()
                    .map(|(i, s)| {
                        let hx = bar_rect.min.x + s.pos.clamp(0.0, 1.0) * bar_rect.width();
                        (i, (pointer.x - hx).abs())
                    })
                    .min_by(|a, b| a.1.partial_cmp(&b.1).unwrap_or(core::cmp::Ordering::Equal));
                if let Some((idx, dist)) = nearest {
                    if dist <= pick_radius || resp.clicked() {
                        self.selected_stop = idx;
                        if resp.drag_started() {
                            self.dragging_stop = Some(idx);
                        }
                    }
                }
            }
        }

        if resp.dragged() {
            if let (Some(idx), Some(pointer)) = (self.dragging_stop, resp.interact_pointer_pos()) {
                if idx < spec.stops.len() {
                    let norm =
                        ((pointer.x - bar_rect.min.x) / bar_rect.width().max(1.0)).clamp(0.0, 1.0);
                    let old_pos = spec.stops[idx].pos;
                    if (norm - old_pos).abs() > 1e-4 {
                        let moved = spec.stops[idx];
                        spec.stops[idx].pos = norm;
                        spec.stops.sort_by(|a, b| {
                            a.pos.partial_cmp(&b.pos).unwrap_or(core::cmp::Ordering::Equal)
                        });
                        // Keep dragging the same stop after sorting.
                        if let Some(new_idx) = spec
                            .stops
                            .iter()
                            .position(|s| (s.pos - norm).abs() < 1e-6 && s.rgb == moved.rgb)
                        {
                            self.selected_stop = new_idx;
                            self.dragging_stop = Some(new_idx);
                        }
                        modified = true;
                    }
                }
            }
        }
        if resp.drag_stopped() {
            self.dragging_stop = None;
        }

        // Draw diamond handles for all stops.
        for (i, stop) in spec.stops.iter().enumerate() {
            let hx = bar_rect.min.x + stop.pos.clamp(0.0, 1.0) * bar_rect.width();
            let selected = i == self.selected_stop;
            let r = if selected { 6.5_f32 } else { 5.0_f32 };
            let pts = vec![
                Pos2::new(hx, handle_y - r),
                Pos2::new(hx + r, handle_y),
                Pos2::new(hx, handle_y + r),
                Pos2::new(hx - r, handle_y),
            ];
            let fill = Color32::from_rgb(stop.rgb[0], stop.rgb[1], stop.rgb[2]);
            let stroke = if selected {
                Stroke::new(2.0_f32, Color32::WHITE)
            } else {
                Stroke::new(1.0_f32, Color32::from_gray(200))
            };
            ui.painter().add(egui::Shape::convex_polygon(pts, fill, stroke));
            ui.painter().line_segment(
                [Pos2::new(hx, bar_rect.min.y), Pos2::new(hx, bar_rect.max.y)],
                Stroke::new(
                    if selected { 1.5_f32 } else { 0.75_f32 },
                    Color32::from_rgba_unmultiplied(255, 255, 255, if selected { 180 } else { 70 }),
                ),
            );
        }

        if resp.hovered() {
            ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
        }

        // Stop action buttons.
        ui.horizontal_wrapped(|ui| {
            if ui
                .add(IconButton::new(icons::ADD, loc.text_or("color-add-stop", "Add Stop")).small())
                .clicked()
            {
                let p = spec
                    .stops
                    .get(self.selected_stop)
                    .map(|s| s.pos)
                    .unwrap_or(0.5);
                let next_p = (p + 0.1).min(1.0);
                let rgb = Self::sample_rgb_at(session, next_p);
                spec.stops.push(GradientStop { pos: next_p, rgb });
                spec.stops
                    .sort_by(|a, b| a.pos.partial_cmp(&b.pos).unwrap_or(core::cmp::Ordering::Equal));
                self.selected_stop = spec
                    .stops
                    .iter()
                    .position(|s| (s.pos - next_p).abs() < 1e-5)
                    .unwrap_or(0);
                modified = true;
            }
            let can_delete = spec.stops.len() > 2;
            if ui
                .add_enabled(
                    can_delete,
                    IconButton::new(icons::DELETE, loc.text_or("color-delete", "Delete")).small(),
                )
                .clicked()
            {
                spec.stops.remove(self.selected_stop);
                self.selected_stop = self.selected_stop.min(spec.stops.len() - 1);
                modified = true;
            }
            if ui
                .add(
                    IconButton::new(icons::REVERSE, loc.text_or("color-reverse", "Reverse"))
                        .small(),
                )
                .clicked()
            {
                for s in &mut spec.stops {
                    s.pos = (1.0 - s.pos).clamp(0.0, 1.0);
                }
                spec.stops.reverse();
                self.selected_stop = spec.stops.len().saturating_sub(1 + self.selected_stop);
                modified = true;
            }
            if ui
                .small_button(loc.text_or("color-evenly-space", "Evenly Space"))
                .clicked()
            {
                let n = spec.stops.len();
                for (i, s) in spec.stops.iter_mut().enumerate() {
                    s.pos = i as f32 / n.max(1) as f32;
                }
                modified = true;
            }
        });

        // Selected stop sRGB + bidirectional Oklch editor.
        ui.add_space(4.0);
        if let Some(stop) = spec.stops.get_mut(self.selected_stop) {
            ui.horizontal(|ui| {
                let idx_s = (self.selected_stop + 1).to_string();
                ui.label(loc.text_args("color-stop-label", "Stop #{ $index }", &[("index", &idx_s)]));
                let mut srgb = stop.rgb;
                if ui.color_edit_button_srgb(&mut srgb).changed() {
                    stop.rgb = srgb;
                    modified = true;
                }
                ui.label(loc.text_or("color-pos", "Pos"));
                let mut p = stop.pos;
                if ui
                    .add(
                        DragValue::new(&mut p)
                            .speed(0.005)
                            .range(0.0_f32..=1.0_f32)
                            .fixed_decimals(3),
                    )
                    .changed()
                {
                    stop.pos = p;
                    modified = true;
                }
            });

            let lch = oklab_to_oklch(rgb_to_oklab(stop.rgb));
            let mut l = lch[0];
            let mut c = lch[1];
            let mut h_deg = lch[2].to_degrees().rem_euclid(360.0);
            let mut lch_changed = false;
            ui.horizontal(|ui| {
                ui.label("L");
                lch_changed |= ui
                    .add(Slider::new(&mut l, 0.0_f32..=1.0_f32).show_value(true))
                    .changed();
            });
            ui.horizontal(|ui| {
                ui.label("C");
                lch_changed |= ui
                    .add(Slider::new(&mut c, 0.0_f32..=0.37_f32).show_value(true))
                    .changed();
            });
            ui.horizontal(|ui| {
                ui.label("H");
                lch_changed |= ui
                    .add(Slider::new(&mut h_deg, 0.0_f32..=360.0_f32).suffix("°"))
                    .changed();
            });
            if lch_changed {
                let h_rad = h_deg.to_radians().rem_euclid(TAU);
                stop.rgb = oklch_to_rgb([l, c, h_rad]);
                modified = true;
            }
        }

        // Interior color & LUT density.
        ui.add_space(4.0);
        ui.horizontal(|ui| {
            ui.label(loc.text_or("color-interior", "Interior"));
            let mut intr = spec.interior_rgb;
            if ui.color_edit_button_srgb(&mut intr).changed() {
                spec.interior_rgb = intr;
                modified = true;
            }
        });
        ui.horizontal(|ui| {
            ui.label(loc.text_or("color-density", "Density"));
            let mut lut_size = spec.lut_size as u32;
            let suffix = format!(" {}", loc.text_or("color-steps-unit", "steps"));
            if ui
                .add(Slider::new(&mut lut_size, 16..=1024).suffix(suffix))
                .changed()
            {
                spec.lut_size = lut_size as usize;
                modified = true;
            }
        });

        if modified {
            Self::apply_spec_edit(session, spec);
        }
    }

    #[cfg(target_arch = "wasm32")]
    fn draw_file_io(&mut self, ui: &mut egui::Ui, _session: &mut SessionController, _loc: &Localizer) {
        ui.weak("Drop a .pal or .toml palette onto the canvas to load it.");
    }

    #[cfg(not(target_arch = "wasm32"))]
    fn draw_file_io(
        &mut self,
        ui: &mut egui::Ui,
        session: &mut SessionController,
        loc: &Localizer,
    ) {
        ui.horizontal_wrapped(|ui| {
            if ui
                .add(IconButton::new(icons::OPEN, loc.text_or("color-load", "Load...")).small())
                .clicked()
            {
                if let Some(path) = rfd::FileDialog::new()
                    .add_filter("Palette", &["toml", "pal"])
                    .pick_file()
                {
                    match std::fs::read_to_string(&path)
                        .map_err(|e| format!("Read failed: {e}"))
                        .and_then(|txt| parse_palette_auto(&txt))
                    {
                        Ok(spec) => {
                            let name = spec.name.clone();
                            session.set_custom_palette(spec);
                            self.selected_stop = 0;
                            self.io_status = Some((
                                loc.text_args(
                                    "color-loaded-palette",
                                    "Loaded { $name }",
                                    &[("name", &name)],
                                ),
                                false,
                            ));
                        }
                        Err(err) => {
                            self.io_status = Some((err, true));
                        }
                    }
                }
            }
            if ui
                .add(
                    IconButton::new(icons::SAVE, loc.text_or("color-save-toml", "Save TOML..."))
                        .small(),
                )
                .clicked()
            {
                if let Some(path) = rfd::FileDialog::new()
                    .add_filter("TOML Palette", &["toml"])
                    .set_file_name("palette.toml")
                    .save_file()
                {
                    let txt = export_palette_toml(session.active_palette_spec());
                    match std::fs::write(&path, txt) {
                        Ok(()) => {
                            self.io_status = Some((
                                loc.text_or("color-saved-toml", "Saved TOML palette"),
                                false,
                            ));
                        }
                        Err(e) => {
                            self.io_status = Some((format!("Save failed: {e}"), true));
                        }
                    }
                }
            }
            if ui
                .small_button(loc.text_or("color-export-xaos", "Export XaoS 31..."))
                .clicked()
            {
                if let Some(path) = rfd::FileDialog::new()
                    .add_filter("XaoS Palette", &["pal"])
                    .set_file_name("xaos_palette.pal")
                    .save_file()
                {
                    let txt = export_xaos_31_stops(session.active_palette());
                    match std::fs::write(&path, txt) {
                        Ok(()) => {
                            self.io_status = Some((
                                loc.text_or("color-exported-pal", "Exported 31-stop .pal"),
                                false,
                            ));
                        }
                        Err(e) => {
                            self.io_status = Some((format!("Export failed: {e}"), true));
                        }
                    }
                }
            }
        });
        if let Some((ref msg, is_err)) = self.io_status {
            let color = if is_err {
                Color32::from_rgb(240, 110, 110)
            } else {
                Color32::from_rgb(130, 210, 150)
            };
            ui.label(RichText::new(msg).small().color(color));
        }
    }
}

impl InspectorSection for ColorEditorSection {
    fn id(&self) -> &'static str {
        "color.editor"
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
        let loc = ctx.localizer;
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };

        ui.heading(loc.text_or("inspector-section-color-basic", "Palette & Coloring"));
        ui.add_space(4.0);

        // === Visual Gradient Editor ===
        self.draw_gradient_editor(ui, session, loc);

        ui.add_space(6.0);
        ui.separator();
        ui.label(
            RichText::new(loc.text_or("color-interpolation-space", "Interpolation Space")).strong(),
        );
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
        ui.label(RichText::new(loc.text_or("color-presets", "Presets")).strong());
        ui.add_space(4.0);

        let active_is_procedural = session.state().palette.procedural_seed.is_some();
        let active_is_custom = session.state().palette.custom_spec.is_some();
        let active_idx = session.state().palette.preset_index;
        let mut chosen_idx = None;
        let presets: Vec<(&'static str, Vec<Color32>)> = session
            .presets()
            .iter()
            .map(|(name, pal)| (*name, sample_palette_swatch(pal, 48)))
            .collect();

        for (idx, (name, swatch)) in presets.iter().enumerate() {
            let selected = !active_is_procedural && !active_is_custom && idx == active_idx;
            let bar_height = 16.0_f32;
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
                Pos2::new(rect.min.x + 8.0, rect.min.y + 5.0),
                Pos2::new(rect.max.x - 8.0, rect.min.y + 5.0 + bar_height),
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
                Pos2::new(rect.min.x + 8.0, bar_rect.max.y + 2.0),
                egui::Align2::LEFT_TOP,
                *name,
                egui::FontId::proportional(13.0),
                ui.visuals().text_color(),
            );
            if selected {
                ui.painter().text(
                    Pos2::new(rect.max.x - 8.0, bar_rect.max.y + 2.0),
                    egui::Align2::RIGHT_TOP,
                    loc.text_or("color-active", "Active"),
                    egui::FontId::proportional(11.5),
                    ui.visuals().selection.stroke.color,
                );
            }

            if resp.hovered() {
                ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
            }
            if resp.clicked() {
                chosen_idx = Some(idx);
            }
            ui.add_space(3.0);
        }

        if let Some(idx) = chosen_idx {
            session.set_palette_preset(idx);
        }

        ui.add_space(6.0);
        ui.separator();
        ui.label(
            RichText::new(loc.text_or("color-procedural-heading", "Procedural Generator & File I/O"))
                .strong(),
        );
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
        ui.horizontal_wrapped(|ui| {
            ui.label(loc.text_or("color-seed", "Seed"));
            ui.add(DragValue::new(&mut self.seed_draft).range(0..=u32::MAX));
            if ui
                .small_button(loc.text_or("color-generate", "Generate"))
                .clicked()
            {
                session.generate_random_palette(self.seed_draft, self.algo_draft);
                self.selected_stop = 0;
            }
            if ui
                .add(
                    IconButton::new(icons::RANDOM, loc.text_or("color-randomize", "Randomize"))
                        .small(),
                )
                .clicked()
            {
                self.seed_draft = self.seed_draft.wrapping_add(1).max(1);
                session.generate_random_palette(self.seed_draft, self.algo_draft);
                self.selected_stop = 0;
            }
        });
        ui.add_space(3.0);
        self.draw_file_io(ui, session, loc);

        ui.add_space(6.0);
        ui.separator();
        ui.label(
            RichText::new(
                loc.text_or("color-coloring-heading", "Coloring & Distance Estimation"),
            )
            .strong(),
        );
        ui.add_space(4.0);

        let mut smooth = session.state().palette.smooth_coloring;
        if ui
            .checkbox(
                &mut smooth,
                loc.text_or("color-smooth-coloring", "Smooth Coloring"),
            )
            .changed()
        {
            session.set_smooth_coloring(smooth);
        }

        let coloring = session.state().palette.coloring;
        let formula_supports_de = session.state().formula.supports_distance_estimation();
        let mut de_shading = coloring.de_shading;
        if ui
            .checkbox(
                &mut de_shading,
                loc.text_or("color-de-shading", "Distance Estimation Shading"),
            )
            .changed()
        {
            session.set_de_shading(de_shading);
        }
        if (de_shading || coloring.out_mode == OutColorMode::DistanceEst) && !formula_supports_de {
            ui.label(
                RichText::new(loc.text_or(
                    "color-de-note",
                    "Analytic DE applies to Mandelbrot and Multibrots (fallback active).",
                ))
                .small()
                .color(ui.visuals().weak_text_color()),
            );
        }

        ui.add_space(4.0);
        self.colorings.update(ui.ctx(), &session.state().formula);
        let true_color = TrueColorMode::ALL.map(|mode| (mode, mode.display_name()));

        let heading = loc.text_or("color-outcoloring", "Outside Coloring");
        let label = show_choice(ui, &heading, coloring.out_mode.display_name());
        anchor::mark_part(ui, InspectorPart::OutsideColoring, &label);
        let modes = OutColorMode::ALL.map(|mode| (mode, mode.display_name()));
        let choose = SessionController::set_out_color_mode;
        let clicked = (self.colorings).show(ui, "outside", &modes, coloring.out_mode, choose);
        if let Some(mode) = clicked {
            session.set_out_color_mode(mode);
        }
        if coloring.out_mode == OutColorMode::TrueColor {
            let heading = loc.text_or("color-out-truecolor", "Out Truecolor");
            show_choice(ui, &heading, coloring.out_tcolor.display_name());
            let choose = |session: &mut SessionController, mode| {
                session.set_out_color_mode(OutColorMode::TrueColor);
                session.set_out_tcolor_mode(mode);
            };
            let id = "outside-true-color";
            let clicked = (self.colorings).show(ui, id, &true_color, coloring.out_tcolor, choose);
            if let Some(mode) = clicked {
                session.set_out_tcolor_mode(mode);
            }
        }

        ui.add_space(4.0);
        let heading = loc.text_or("color-incoloring", "Inside Coloring");
        let label = show_choice(ui, &heading, coloring.in_mode.display_name());
        anchor::mark_part(ui, InspectorPart::InsideColoring, &label);
        let modes = InColorMode::ALL.map(|mode| (mode, mode.display_name()));
        let choose = SessionController::set_in_color_mode;
        let clicked = (self.colorings).show(ui, "inside", &modes, coloring.in_mode, choose);
        if let Some(mode) = clicked {
            session.set_in_color_mode(mode);
        }
        if coloring.in_mode == InColorMode::TrueColor {
            let heading = loc.text_or("color-in-truecolor", "In Truecolor");
            show_choice(ui, &heading, coloring.in_tcolor.display_name());
            let choose = |session: &mut SessionController, mode| {
                session.set_in_color_mode(InColorMode::TrueColor);
                session.set_in_tcolor_mode(mode);
            };
            let id = "inside-true-color";
            let clicked = (self.colorings).show(ui, id, &true_color, coloring.in_tcolor, choose);
            if let Some(mode) = clicked {
                session.set_in_tcolor_mode(mode);
            }
        }

        ui.add_space(6.0);
        ui.separator();
        ui.label(RichText::new(loc.text_or("color-cycling-heading", "Cycling & Phase")).strong());
        let mut cycle_enabled = session.state().palette.cycle_enabled;
        if ui
            .checkbox(
                &mut cycle_enabled,
                loc.text_or("color-live-cycling", "Live Palette Cycling (Y / Shift+Y)"),
            )
            .changed()
        {
            session.set_palette_cycling(cycle_enabled);
        }

        ui.add_space(4.0);
        let mut cycle_speed = session.state().palette.cycle_speed;
        ui.horizontal_wrapped(|ui| {
            ui.label(loc.text_or("color-cycle-speed", "Cycle Speed"));
            if ui
                .add(
                    IconButton::new(icons::REVERSE, loc.text_or("color-reverse", "Reverse"))
                        .small(),
                )
                .clicked()
            {
                session.reverse_palette_cycling();
                cycle_speed = session.state().palette.cycle_speed;
            }
            if ui
                .add(
                    IconButton::new(icons::RESTART, loc.text_or("color-default", "Default"))
                        .small(),
                )
                .clicked()
            {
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
        let pattern_len = session.active_palette().pattern_len() as f32;
        let mut phase = session.state().palette.phase;
        ui.horizontal_wrapped(|ui| {
            ui.label(loc.text_or("color-phase-offset", "Phase Offset"));
            if ui.small_button("-8").clicked() {
                session.shift_palette_steps(-8);
                phase = session.state().palette.phase;
            }
            if ui.small_button("+8").clicked() {
                session.shift_palette_steps(8);
                phase = session.state().palette.phase;
            }
            let button = IconButton::new(icons::RESTART, loc.text_or("ui-reset", "Reset")).small();
            if ui.add(button).clicked() {
                phase = 0.0;
                session.set_palette_phase(0.0);
            }
        });
        phase = phase.rem_euclid(pattern_len);
        if ui
            .add(Slider::new(&mut phase, 0.0_f32..=pattern_len))
            .changed()
        {
            session.set_palette_phase(phase);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use xaos_core::palette::{export_palette_toml, export_xaos_31_stops, TrueColorPalette};

    #[test]
    fn palette_drop_handler_imports_toml_and_xaos_pal() {
        let mut session = SessionController::new();
        let mut handler = PaletteDropHandler;

        let spec = PaletteSpec::from_even_stops(
            "DropTest",
            &[[10, 20, 30], [200, 150, 50], [30, 220, 180]],
            16,
            InterpolationSpace::Oklch,
        );
        let toml_bytes = export_palette_toml(&spec).into_bytes();
        let out = handler
            .handle_drop(&DroppedFile::from_bytes("custom.toml", toml_bytes), &mut session)
            .expect("toml drop must succeed");
        assert!(matches!(out, DropOutcome::Handled(Some(_))));
        assert_eq!(session.active_palette_spec().name, "DropTest");
        assert_eq!(session.state().palette.interpolation, InterpolationSpace::Oklch);

        let pal_bytes = export_xaos_31_stops(&TrueColorPalette::xaos_default()).into_bytes();
        let out2 = handler
            .handle_drop(&DroppedFile::from_bytes("legacy.pal", pal_bytes), &mut session)
            .expect("pal drop must succeed");
        assert!(matches!(out2, DropOutcome::Handled(Some(_))));
        assert_eq!(session.active_palette_spec().stops.len(), 30);
    }
}
