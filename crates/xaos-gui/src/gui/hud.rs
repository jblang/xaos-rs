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

//! Floating translucent Telemetry HUD pill with clickable chips, Zen Mode
//! restore hint, and transient status toast overlay.

use crate::gui::inspector::SavedFormulas;
use xaos_core::time::Instant;

use egui::{
    Align, Area, Color32, CornerRadius, FontId, Frame, Id, Layout, Margin, Order, Pos2, Rect,
    RichText, Sense, Stroke, StrokeKind, Vec2,
};
use xaos_core::nav::SessionController;
use xaos_core::palette::TrueColorPalette;

use crate::gui::icons;
use crate::gui::registry::InspectorTab;
use crate::gui::theme::{surface_fill, CONTROL_HEIGHT, CONTROL_SIZE};
use crate::gui::tools::CanvasAction;
use xaos_headless::i18n::Localizer;

/// Action emitted when the user clicks a chip on the floating Telemetry HUD pill.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum HudAction {
    FocusTab(InspectorTab),
    CancelAutoZoom,
    StopAutopilot,
    ToggleStatus,
}

/// Formats zoom magnification cleanly (`1.00×`..`999.99×`, then scientific notation).
pub fn format_magnification(zoom: f64) -> String {
    if !zoom.is_finite() || zoom < 0.0 {
        return "—".to_string();
    }
    if zoom < 1_000.0 {
        format!("{zoom:.2}×")
    } else {
        format!("{zoom:.2e}×")
    }
}

/// Samples evenly spaced exterior colors from `palette` for a compact HUD swatch strip.
pub fn sample_palette_swatch(palette: &TrueColorPalette, steps: usize) -> Vec<Color32> {
    let count = steps.max(2);
    let cycle = palette.pattern_len().max(1);
    (0..count)
        .map(|i| {
            let idx = (i * (cycle.saturating_sub(1))) / (count - 1);
            let px = palette.exterior(idx as u32);
            Color32::from_rgb(
                ((px >> 16) & 0xFF) as u8,
                ((px >> 8) & 0xFF) as u8,
                (px & 0xFF) as u8,
            )
        })
        .collect()
}

/// Text of the HUD.
fn hud_text(text: &str, color: Color32) -> RichText {
    RichText::new(text).monospace().size(CONTROL_SIZE).color(color)
}

/// A chip with an icon before its label, and with a cross after it if a click ends something.
fn hud_chip(
    ui: &mut egui::Ui,
    icon: &str,
    label: &str,
    tooltip: &str,
    accent: Option<Color32>,
    closes: bool,
) -> bool {
    let text_color = accent.unwrap_or(Color32::WHITE);
    let mut atoms = egui::Atoms::new((hud_text(icon, text_color), hud_text(label, text_color)));
    if closes {
        atoms.push_right(hud_text(icons::CLOSE, text_color));
    }
    let button = egui::Button::new(atoms)
        .gap(4.0)
        .fill(Color32::TRANSPARENT)
        .corner_radius(CornerRadius::same(8))
        .min_size(Vec2::new(0.0, CONTROL_HEIGHT));
    let resp = ui.add(button).on_hover_text(tooltip);
    // Screen readers get the label without the icons.
    resp.widget_info(|| egui::WidgetInfo::labeled(egui::Role::Button, true, label));
    if resp.hovered() {
        ui.painter().rect_filled(
            resp.rect,
            CornerRadius::same(8),
            Color32::from_rgba_unmultiplied(255, 255, 255, 20),
        );
        ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
    }
    resp.clicked()
}

fn palette_chip(
    ui: &mut egui::Ui,
    name: &str,
    swatch: &[Color32],
    tooltip: &str,
) -> bool {
    let swatch_w = 28.0_f32;
    let swatch_h = 10.0_f32;
    let gap = 5.0_f32;
    let text_galley = ui.painter().layout_no_wrap(
        name.to_string(),
        FontId::monospace(CONTROL_SIZE),
        Color32::WHITE,
    );
    let desired = Vec2::new(swatch_w + gap + text_galley.size().x + 12.0, CONTROL_HEIGHT);
    let (rect, resp) = ui.allocate_exact_size(desired, Sense::click());
    let resp = resp.on_hover_text(tooltip);

    if resp.hovered() {
        ui.painter().rect_filled(
            rect,
            CornerRadius::same(8),
            Color32::from_rgba_unmultiplied(255, 255, 255, 20),
        );
        ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
    }

    let swatch_rect = Rect::from_min_size(
        Pos2::new(rect.min.x + 6.0, rect.center().y - swatch_h * 0.5),
        Vec2::new(swatch_w, swatch_h),
    );
    if !swatch.is_empty() {
        let seg_w = swatch_w / swatch.len() as f32;
        for (i, &c) in swatch.iter().enumerate() {
            let r = Rect::from_min_size(
                Pos2::new(swatch_rect.min.x + i as f32 * seg_w, swatch_rect.min.y),
                Vec2::new(seg_w + 0.5, swatch_h),
            );
            ui.painter().rect_filled(r, CornerRadius::ZERO, c);
        }
    }
    ui.painter().rect_stroke(
        swatch_rect,
        CornerRadius::same(2),
        Stroke::new(0.75_f32, Color32::from_rgba_unmultiplied(255, 255, 255, 65)),
        StrokeKind::Inside,
    );

    let text_pos = Pos2::new(
        swatch_rect.max.x + gap,
        rect.center().y - text_galley.size().y * 0.5,
    );
    ui.painter()
        .galley(text_pos, text_galley, Color32::WHITE);

    resp.clicked()
}

fn chip_divider(ui: &mut egui::Ui) {
    let (rect, _) = ui.allocate_exact_size(Vec2::new(1.0, 12.0), Sense::hover());
    ui.painter().rect_filled(
        rect,
        CornerRadius::ZERO,
        Color32::from_rgba_unmultiplied(255, 255, 255, 36),
    );
}

fn hud_id() -> Id {
    Id::unique("telemetry_hud_pill")
}

/// Where the HUD was when it was last drawn.
pub fn telemetry_hud_rect(ctx: &egui::Context) -> Option<Rect> {
    ctx.memory(|memory| memory.area_rect(hud_id()))
}

/// Shows the floating clickable Telemetry HUD pill anchored at the bottom-left of `canvas_rect`.
pub fn show_telemetry_hud(
    ctx: &egui::Context,
    canvas_rect: Rect,
    session: &SessionController,
    localizer: &Localizer,
    saved_formulas: &SavedFormulas,
    mouse: Option<CanvasAction>,
) -> Option<HudAction> {
    let stats = session.last_stats();
    let zoom_label = format_magnification(session.viewport().zoom_factor());

    let (engine_label, engine_accent) = if stats.used_perturbation {
        if stats.ref_orbit_len > 0 {
            (
                format!("PERT · {} ref", stats.ref_orbit_len),
                Some(Color32::from_rgb(125, 210, 255)),
            )
        } else {
            ("PERT".to_string(), Some(Color32::from_rgb(125, 210, 255)))
        }
    } else {
        ("f64".to_string(), Some(Color32::from_rgb(160, 230, 180)))
    };

    let frame_ms = session.last_frame_ms();
    let perf_label = if frame_ms > 0.0 && frame_ms.is_finite() {
        let fps = (1000.0 / frame_ms).min(999.0);
        format!("{frame_ms:.1} ms · {fps:.0} FPS")
    } else {
        "— ms".to_string()
    };

    let iter_s = stats.max_iterations.to_string();
    let iter_label = localizer.text_args("hud-iter-unit", "{ $count } iter", &[("count", &iter_s)]);
    let palette_name = session.active_palette_name();
    let swatch = sample_palette_swatch(session.active_palette(), 14);
    let auto_active = session.auto_zoom().is_some();

    let mut action = None;
    let anchor_pos = Pos2::new(canvas_rect.min.x + 14.0, canvas_rect.max.y - 44.0);

    let frame = Frame::NONE
        .fill(surface_fill(ctx, Color32::from_rgb(16, 18, 24)))
        .stroke(Stroke::new(
            1.0_f32,
            Color32::from_rgba_unmultiplied(255, 255, 255, 34),
        ))
        .corner_radius(CornerRadius::same(14))
        .inner_margin(Margin::symmetric(8, 4));

    Area::new(hud_id())
        .order(Order::Foreground)
        .fixed_pos(anchor_pos)
        .constrain_to(canvas_rect.shrink(6.0))
        .show(ctx, |ui| {
            frame.show(ui, |ui| {
                ui.with_layout(Layout::left_to_right(Align::Center), |ui| {
                    ui.spacing_mut().item_spacing.x = 4.0;
                    // Not with `Button::stroke`, which would make the chips narrower under the mouse.
                    let widgets = &mut ui.visuals_mut().widgets;
                    for state in [&mut widgets.inactive, &mut widgets.hovered, &mut widgets.active] {
                        state.bg_stroke = Stroke::NONE;
                    }

                    let formula = &session.state().formula;
                    let mut formula_label = if *formula == xaos_core::fractal::FormulaId::Mandel {
                        localizer.text_or("ui-formula-mandelbrot", "Mandelbrot")
                    } else {
                        saved_formulas.formula_name(formula)
                    };
                    if session.state().mode.is_julia() {
                        formula_label.push_str(" [Julia]");
                    }
                    if session.state().z0_offset != (0.0, 0.0) {
                        formula_label.push_str(" · z₀");
                    }
                    let plane = session.state().plane;
                    if plane != xaos_core::fractal::PlaneTransform::Mu {
                        formula_label.push_str(&format!(" · {}", plane.display_name()));
                    }
                    let formula_tip = localizer.text_or(
                        "hud-tooltip-formula",
                        "Open Fractal tab (formula & plane)",
                    );
                    if hud_chip(ui, icons::FRACTAL, &formula_label, &formula_tip, None, false) {
                        action = Some(HudAction::FocusTab(InspectorTab::Fractal));
                    }
                    chip_divider(ui);
                    let pal_tip = localizer.text_or(
                        "hud-tooltip-palette",
                        "Open Color tab (palette)",
                    );
                    if palette_chip(ui, palette_name, &swatch, &pal_tip) {
                        action = Some(HudAction::FocusTab(InspectorTab::Color));
                    }
                    chip_divider(ui);
                    let zoom_tip = localizer.text_or(
                        "hud-tooltip-zoom",
                        "Open Position tab (magnification)",
                    );
                    if hud_chip(ui, icons::ZOOM_IN, &zoom_label, &zoom_tip, None, false) {
                        action = Some(HudAction::FocusTab(InspectorTab::Position));
                    }
                    chip_divider(ui);
                    let iter_tip = localizer.text_or(
                        "hud-tooltip-iter",
                        "Open Calculation tab (max iterations)",
                    );
                    if hud_chip(ui, icons::ITERATIONS, &iter_label, &iter_tip, None, false) {
                        action = Some(HudAction::FocusTab(InspectorTab::Calculation));
                    }
                    chip_divider(ui);
                    let perf_tip = localizer
                        .text_or("cmd-view-toggle-status", "Toggle Status Overlay")
                        + " (/)";
                    if hud_chip(ui, icons::SPEED, &perf_label, &perf_tip, None, false) {
                        action = Some(HudAction::ToggleStatus);
                    }
                    chip_divider(ui);
                    let engine_tip = localizer.text_or(
                        "hud-tooltip-engine",
                        "Open Calculation tab (precision engine)",
                    );
                    let meaning = if stats.used_perturbation {
                        localizer.text_or(
                            "hud-engine-pert",
                            "PERT: perturbation. One point is calculated with as many digits as needed, and all others as differences from it.",
                        )
                    } else {
                        localizer.text_or(
                            "hud-engine-f64",
                            "f64: ordinary numbers with about 16 digits. They are fastest and enough up to a magnification of about 1e13.",
                        )
                    };
                    let engine_tip = format!("{meaning}\n{engine_tip}");
                    if hud_chip(ui, icons::ENGINE, &engine_label, &engine_tip, engine_accent, false) {
                        action = Some(HudAction::FocusTab(InspectorTab::Calculation));
                    }
                    if session.autopilot_enabled() {
                        chip_divider(ui);
                        let ap_label = localizer.text_or("hud-chip-autopilot", "AUTOPILOT");
                        let ap_tip = localizer.text_or("hud-autopilot-stop", "Stop autopilot (a)");
                        if hud_chip(
                            ui,
                            icons::AUTOPILOT,
                            &ap_label,
                            &ap_tip,
                            Some(Color32::from_rgb(130, 230, 175)),
                            true,
                        ) {
                            action = Some(HudAction::StopAutopilot);
                        }
                    }
                    if auto_active {
                        chip_divider(ui);
                        let auto_label = localizer.text_or("hud-chip-auto", "AUTO");
                        let auto_tip = localizer.text_or(
                            "hud-autozoom-cancel",
                            "Cancel auto-zoom (Space / Esc)",
                        );
                        if hud_chip(
                            ui,
                            icons::CENTER,
                            &auto_label,
                            &auto_tip,
                            Some(Color32::from_rgb(255, 200, 110)),
                            true,
                        ) {
                            action = Some(HudAction::CancelAutoZoom);
                        }
                    }
                    // Last, so that the rest stays in place when it comes and goes.
                    if let Some(mouse) = mouse {
                        chip_divider(ui);
                        let (icon, text) = match mouse {
                            CanvasAction::ZoomIn => (icons::ZOOM_IN, localizer.text_or("hud-mouse-zoom-in", "Zoom in")),
                            CanvasAction::ZoomOut => (icons::ZOOM_OUT, localizer.text_or("hud-mouse-zoom-out", "Zoom out")),
                            CanvasAction::Pan => (icons::PAN, localizer.text_or("hud-mouse-pan", "Pan")),
                            CanvasAction::Rotate => (icons::ROTATE, localizer.text_or("hud-mouse-rotate", "Rotate")),
                            CanvasAction::ZoomBox => (icons::ZOOM_BOX, localizer.text_or("hud-mouse-zoom-box", "Zoom box")),
                        };
                        let color = Color32::from_rgb(255, 225, 150);
                        ui.add_space(4.0);
                        ui.add(egui::Label::new(hud_text(icon, color)).selectable(false));
                        ui.add(egui::Label::new(hud_text(&text, color)).selectable(false));
                        ui.add_space(4.0);
                    }
                });
            });
        });

    action
}

/// Paints the auto-fading Zen Mode restore hint. Returns `true` while still visible.
pub fn paint_zen_hint(
    painter: &egui::Painter,
    rect: Rect,
    until: Instant,
    localizer: &Localizer,
) -> bool {
    let now = Instant::now();
    if now >= until {
        return false;
    }
    let rem = until.duration_since(now).as_secs_f32();
    let alpha = (rem / 0.6).clamp(0.0, 1.0);
    let bg = surface_fill(painter.ctx(), Color32::from_rgb(18, 19, 24)).gamma_multiply(alpha);
    let fg = Color32::from_white_alpha((255.0 * alpha) as u8);
    let text = localizer.text_or("ui-zen-hint", "Zen Mode — press Tab to restore UI");
    let galley = painter.layout_no_wrap(text, FontId::proportional(CONTROL_SIZE), fg);
    let pad = Vec2::new(14.0, 7.0);
    let pill_size = galley.size() + pad * 2.0;
    let pill_rect = Rect::from_center_size(
        Pos2::new(rect.center().x, rect.min.y + 34.0),
        pill_size,
    );
    painter.rect_filled(pill_rect, CornerRadius::same(16), bg);
    painter.galley(pill_rect.min + pad, galley, fg);
    true
}

/// Paints a transient bottom-center status toast pill. Returns `true` while still visible.
pub fn paint_status_toast(
    painter: &egui::Painter,
    rect: Rect,
    msg: &str,
    until: Instant,
) -> bool {
    let now = Instant::now();
    if now >= until {
        return false;
    }
    let rem = until.duration_since(now).as_secs_f32();
    let alpha = (rem / 0.5).clamp(0.0, 1.0);
    let bg = surface_fill(painter.ctx(), Color32::from_rgb(22, 24, 30)).gamma_multiply(alpha);
    let fg = Color32::from_white_alpha((255.0 * alpha) as u8);
    let galley = painter.layout_no_wrap(msg.to_string(), FontId::proportional(CONTROL_SIZE), fg);
    let pad = Vec2::new(12.0, 6.0);
    let pill_size = galley.size() + pad * 2.0;
    let pill_rect = Rect::from_center_size(
        Pos2::new(rect.center().x, rect.max.y - 68.0),
        pill_size,
    );
    painter.rect_filled(pill_rect, CornerRadius::same(8), bg);
    painter.galley(pill_rect.min + pad, galley, fg);
    true
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_speed_chip_toggles_the_status() {
        let ctx = egui::Context::default();
        let _ = crate::gui::fonts::install_fallback_fonts(&ctx);
        let session = SessionController::new();
        let localizer = Localizer::for_locale("en-US");
        let saved = SavedFormulas::default();
        let mut time = 0.0;
        let mut frame = |events: Vec<egui::Event>| {
            // A longer press is no click.
            time += 0.1;
            let input = egui::RawInput {
                screen_rect: Some(Rect::from_min_size(Pos2::ZERO, Vec2::new(1200.0, 300.0))),
                time: Some(time),
                events,
                ..Default::default()
            };
            let mut action = None;
            let mut output = ctx.run_ui(input, |ui| {
                let rect = ui.max_rect();
                action = show_telemetry_hud(ui.ctx(), rect, &session, &localizer, &saved, None);
            });
            output.textures_delta.clear();
            let icon = output.shapes.iter().find_map(|shape| match &shape.shape {
                egui::Shape::Text(text) if text.galley.text() == icons::SPEED => Some(text.pos),
                _ => None,
            });
            (action, icon)
        };
        frame(vec![]);
        let pos = frame(vec![]).1.unwrap() + Vec2::splat(4.0);
        let button = |pressed| egui::Event::PointerButton {
            pos,
            button: egui::PointerButton::Primary,
            pressed,
            modifiers: Default::default(),
        };
        frame(vec![egui::Event::PointerMoved(pos)]);
        assert_eq!(frame(vec![button(true)]).0, None);
        assert_eq!(frame(vec![button(false)]).0, Some(HudAction::ToggleStatus));
    }

    #[test]
    fn chips_stay_in_place_under_the_mouse() {
        let ctx = egui::Context::default();
        let _ = crate::gui::fonts::install_fallback_fonts(&ctx);
        crate::gui::theme::apply_studio_theme(&ctx, crate::gui::theme::StudioTheme::default());
        let session = SessionController::new();
        let localizer = Localizer::for_locale("en-US");
        let saved = SavedFormulas::default();
        let mut time = 0.0;
        // Where all texts are, with the mouse at `mouse`.
        let mut places = |mouse: Pos2| {
            let mut places = Vec::new();
            for _ in 0..3 {
                time += 1.0;
                let input = egui::RawInput {
                    screen_rect: Some(Rect::from_min_size(Pos2::ZERO, Vec2::new(1200.0, 300.0))),
                    time: Some(time),
                    events: vec![egui::Event::PointerMoved(mouse)],
                    ..Default::default()
                };
                let mut output = ctx.run_ui(input, |ui| {
                    let rect = ui.max_rect();
                    show_telemetry_hud(ui.ctx(), rect, &session, &localizer, &saved, None);
                });
                output.textures_delta.clear();
                // Tooltips lie above the HUD.
                places = output
                    .shapes
                    .iter()
                    .filter_map(|shape| match &shape.shape {
                        egui::Shape::Text(text) if text.pos.y > 256.0 => Some(text.pos),
                        _ => None,
                    })
                    .collect();
            }
            places
        };
        let before = places(Pos2::new(600.0, 20.0));
        let hud = telemetry_hud_rect(&ctx).expect("the HUD was drawn");
        assert!(hud.min.y > 200.0 && hud.max.y < 300.0, "{hud:?}");
        assert!(before.iter().all(|place| hud.contains(*place)), "{hud:?}");
        assert!(before.len() >= 11, "{before:?}");
        for place in &before {
            assert_eq!(places(*place + Vec2::splat(3.0)), before);
        }
    }

    #[test]
    fn format_magnification_formats_shallow_and_deep_zooms() {
        assert_eq!(format_magnification(1.0), "1.00×");
        assert_eq!(format_magnification(42.5), "42.50×");
        assert_eq!(format_magnification(999.9), "999.90×");
        assert_eq!(format_magnification(1_000.0), "1.00e3×");
        assert_eq!(format_magnification(1.42e48), "1.42e48×");
        assert_eq!(format_magnification(f64::NAN), "—");
        assert_eq!(format_magnification(-1.0), "—");
    }

    #[test]
    fn sample_palette_swatch_produces_requested_stops() {
        let pal = TrueColorPalette::ocean_fire();
        let stops = sample_palette_swatch(&pal, 14);
        assert_eq!(stops.len(), 14);
        assert_ne!(stops.first(), stops.get(stops.len() / 2));

        let min_stops = sample_palette_swatch(&pal, 0);
        assert_eq!(min_stops.len(), 2);
    }
}
