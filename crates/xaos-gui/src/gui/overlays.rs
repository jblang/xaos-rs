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

//! Non-destructive canvas overlays for the interactive Orbit Inspector and live
//! Julia Explorer (crosshair seed reticle + floating PiP card).

use std::sync::{Arc, Mutex};

use egui::{
    Align2, Color32, CornerRadius, FontId, Pos2, Rect, Stroke, StrokeKind, TextureId, Vec2,
};
use xaos_core::fractal::trace_orbit;
use xaos_core::nav::{JuliaExplorerMode, SessionController};
use xaos_core::overlay::{
    OverlayColor, OverlayScene, StatusMode, StatusTelemetry, TextAlignH, TextAlignV,
};
use xaos_core::viewport::ComplexRect;
use xaos_headless::i18n::Localizer;

use crate::gui::hud::format_magnification;
use crate::gui::registry::{CanvasOverlay, CanvasOverlayContext, CanvasRect};
use crate::gui::theme::{surface_fill, CONTROL_SIZE, NOTE_SIZE};

#[inline]
fn to_color32(c: OverlayColor, alpha_scale: f32) -> Color32 {
    let a = (c.a as f32 * alpha_scale.clamp(0.0, 1.0))
        .round()
        .clamp(0.0, 255.0) as u8;
    Color32::from_rgba_unmultiplied(c.r, c.g, c.b, a)
}

/// The rows of the status overlay: a label and its value.
pub fn status_rows(telemetry: &StatusTelemetry, loc: &Localizer) -> Vec<(String, String)> {
    let short = |number: &str| match number.get(..28) {
        Some(start) if number.len() > 28 => format!("{start}…"),
        _ => number.to_owned(),
    };
    let engine = if telemetry.used_perturbation {
        format!("Perturbation+BLA ({} ref pts)", telemetry.ref_orbit_len)
    } else {
        "f64 SIMD".to_string()
    };
    let count = telemetry.max_iterations.to_string();
    let iterations = loc.text_args("hud-iter-unit", "{ $count } iter", &[("count", &count)]);
    let percent = format!("{:.1}", telemetry.reuse_percent);
    let reuse = loc.text_args("status-reuse", "reuse { $percent }%", &[("percent", &percent)]);
    vec![
        (
            loc.text_or("formula-heading", "Formula"),
            format!("{} [{}] · {}", telemetry.formula, telemetry.mode, telemetry.plane),
        ),
        (
            loc.text_or("status-center", "Center"),
            format!("({}, {})", short(&telemetry.center_x), short(&telemetry.center_y)),
        ),
        (
            loc.text_or("view-span", "Span"),
            format!("{:.3e}  ({})", telemetry.span, format_magnification(telemetry.zoom_factor)),
        ),
        (
            loc.text_or("calc-engine", "Engine"),
            format!("{engine} · {iterations}"),
        ),
        (
            loc.text_or("status-perf", "Perf"),
            format!("{:.2} ms · {reuse}", telemetry.frame_ms),
        ),
        (
            loc.text_or("status-state", "State"),
            format!(
                "{} {}/{} · {} {} · {} {}",
                loc.text_or("inspector-tab-history", "History"),
                telemetry.history_pos,
                telemetry.history_len,
                loc.text_or("inspector-tab-filters", "Filters"),
                telemetry.active_filters,
                loc.text_or("menu-autopilot", "Autopilot"),
                telemetry.autopilot_phase
            ),
        ),
    ]
}

/// Shared state driving [`OverlaySceneOverlay`].
#[derive(Clone, Debug, Default)]
pub struct OverlayRenderState {
    pub scene: OverlayScene,
    pub last_rect: Option<ComplexRect>,
    /// The labels and values of the status overlay, in the language of the GUI.
    pub status: Vec<(String, String)>,
}

/// Non-destructive GPU overlay rendering [`OverlayScene`]: `BigFixed`-anchored
/// Cartesian grid, vector lines, subtitles, Status overlay, and toast queue.
pub struct OverlaySceneOverlay {
    shared: Arc<Mutex<OverlayRenderState>>,
}

impl OverlaySceneOverlay {
    pub fn new(shared: Arc<Mutex<OverlayRenderState>>) -> Self {
        Self { shared }
    }
}

impl CanvasOverlay for OverlaySceneOverlay {
    fn id(&self) -> &'static str {
        "nav.overlay_scene"
    }

    fn z_order(&self) -> i32 {
        5
    }

    fn visible_in_zen_mode(&self) -> bool {
        true
    }

    fn is_enabled(&self, _session: &SessionController) -> bool {
        true
    }

    fn paint(&mut self, ctx: &mut CanvasOverlayContext<'_>, session: &SessionController) {
        let Some(painter) = ctx.painter else {
            return;
        };
        let (scene, rect_opt, status) = {
            let guard = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            (
                guard.scene.clone(),
                guard.last_rect.clone(),
                guard.status.clone(),
            )
        };

        let cr = ctx.canvas_rect;
        let free = ctx.free_rect;
        let wf = cr.width as f64;
        let hf = cr.height as f64;
        let angle_rad = session.state().filters.effective_rotation_rad();

        // 0. Screen blanking (exact XaoS `clearscreen` semantics).
        if scene.screen_blanked {
            painter.rect_filled(
                Rect::from_min_size(Pos2::new(cr.x, cr.y), Vec2::new(cr.width, cr.height)),
                CornerRadius::ZERO,
                Color32::BLACK,
            );
        }

        // 1. Cartesian coordinate grid (BigFixed-anchored, rock-steady at 1e-250).
        if scene.grid.enabled && !scene.screen_blanked {
            if let Some(ref rect) = rect_opt {
                let lines = scene.grid.project_rotated(rect, wf, hf, angle_rad);
                let label_font = FontId::monospace(NOTE_SIZE);
                let label_color = to_color32(scene.grid.label_color, 1.0);
                for line in lines {
                    let color = if line.is_axis {
                        to_color32(scene.grid.axis_color, 1.0)
                    } else {
                        to_color32(scene.grid.line_color, 1.0)
                    };
                    let width = if line.is_axis { 1.4_f32 } else { 1.0_f32 };
                    let stroke = Stroke::new(width, color);
                    let p0 = Pos2::new(cr.x + line.start_px.0 as f32, cr.y + line.start_px.1 as f32);
                    let p1 = Pos2::new(cr.x + line.end_px.0 as f32, cr.y + line.end_px.1 as f32);
                    painter.line_segment([p0, p1], stroke);
                    if scene.grid.show_labels && !line.label.is_empty() {
                        let lp = if line.is_vertical {
                            Pos2::new(p0.x + 3.0, p0.y.clamp(cr.y + 4.0, cr.y + cr.height - 14.0))
                        } else {
                            Pos2::new(p0.x.clamp(cr.x + 5.0, cr.x + cr.width - 40.0), p0.y + 2.0)
                        };
                        painter.text(
                            lp,
                            Align2::LEFT_TOP,
                            &line.label,
                            label_font.clone(),
                            label_color,
                        );
                    }
                }
            }
        }

        // 2. Declarative vector lines.
        if let Some(ref rect) = rect_opt {
            for item in &scene.lines {
                if item.alpha <= 0.001 {
                    continue;
                }
                let (Some((x0, y0)), Some((x1, y1))) = (
                    item.start.project_rotated(rect, wf, hf, angle_rad),
                    item.end.project_rotated(rect, wf, hf, angle_rad),
                ) else {
                    continue;
                };
                let p0 = Pos2::new(cr.x + x0 as f32, cr.y + y0 as f32);
                let p1 = Pos2::new(cr.x + x1 as f32, cr.y + y1 as f32);
                painter.line_segment(
                    [p0, p1],
                    Stroke::new(item.width_px.max(0.5_f32), to_color32(item.color, item.alpha)),
                );
            }
        }

        // 3. Status (/) overlay.
        match scene.status_mode {
            StatusMode::None => {}
            StatusMode::Full => {
                let font = FontId::monospace(CONTROL_SIZE);
                let layout =
                    |text: &str| painter.layout_no_wrap(text.to_owned(), font.clone(), Color32::WHITE);
                let rows: Vec<_> = status
                    .iter()
                    .map(|(label, value)| (layout(label), layout(value)))
                    .collect();
                // The labels are as wide as the longest one, which depends on the language.
                let width = |galley: &egui::Galley| galley.size().x;
                let values_x = rows.iter().map(|row| width(&row.0)).fold(0.0, f32::max) + 14.0;
                let values_width = rows.iter().map(|row| width(&row.1)).fold(0.0, f32::max);
                let row_height = rows
                    .iter()
                    .map(|row| row.0.size().y.max(row.1.size().y))
                    .fold(0.0, f32::max);
                let size = Vec2::new(values_x + values_width, row_height * rows.len() as f32);
                let pad = Vec2::new(12.0, 8.0);
                let box_rect = Rect::from_min_size(
                    Pos2::new(cr.x + 14.0, cr.y + 14.0),
                    size + pad * 2.0,
                );
                painter.rect_filled(
                    box_rect,
                    CornerRadius::same(10),
                    surface_fill(painter.ctx(), Color32::from_rgb(14, 16, 22)),
                );
                painter.rect_stroke(
                    box_rect,
                    CornerRadius::same(10),
                    Stroke::new(1.0_f32, Color32::from_rgba_unmultiplied(255, 255, 255, 42)),
                    StrokeKind::Inside,
                );
                for (line, (label, value)) in rows.into_iter().enumerate() {
                    let start = box_rect.min + pad + Vec2::new(0.0, line as f32 * row_height);
                    painter.galley(start, label, Color32::WHITE);
                    painter.galley(start + Vec2::new(values_x, 0.0), value, Color32::WHITE);
                }
            }
        }

        // 4. Positioned subtitles (3 independent vertical slots, per-line horizontal alignment).
        for sub in &scene.subtitles {
            if sub.alpha <= 0.001 || sub.text.is_empty() {
                continue;
            }
            let fg = to_color32(sub.color, sub.alpha);
            let text_lines: Vec<&str> = sub.text.split('\n').collect();
            let mut font_size = sub.display_font_size();
            let widest = text_lines
                .iter()
                .map(|line| {
                    let font = FontId::proportional(font_size);
                    let galley = painter.layout_no_wrap((*line).to_string(), font, fg);
                    galley.size().x
                })
                .fold(1.0_f32, f32::max);
            // With a large UI scale, a long line would not fit.
            let room = (free.width - 52.0).max(1.0);
            font_size = (font_size * (room / widest).min(1.0)).max(NOTE_SIZE);
            let font = FontId::proportional(font_size);
            let galleys: Vec<_> = text_lines
                .iter()
                .map(|line| painter.layout_no_wrap((*line).to_string(), font.clone(), fg))
                .collect();
            let max_w = galleys
                .iter()
                .map(|g| g.size().x)
                .fold(0.0_f32, f32::max);
            let line_h = (font_size * 1.32).max(
                galleys
                    .iter()
                    .map(|g| g.size().y)
                    .fold(0.0_f32, f32::max),
            );
            let total_h = line_h * text_lines.len().max(1) as f32;
            let pad = Vec2::new(18.0, 10.0);
            let size = Vec2::new(max_w, total_h) + pad * 2.0;

            let raw_x = match sub.h_align {
                TextAlignH::Left => free.x + 24.0,
                TextAlignH::Center => free.x + (free.width - size.x) * 0.5,
                TextAlignH::Right => free.x + free.width - size.x - 24.0,
            };
            let raw_y = match sub.v_align {
                TextAlignV::Top => cr.y + 32.0,
                TextAlignV::Center => free.y + (free.height - size.y) * 0.5,
                TextAlignV::Bottom => free.y + free.height - size.y - 84.0,
            };
            let max_x = (free.x + free.width - size.x - 8.0).max(free.x + 8.0);
            let max_y = (free.y + free.height - size.y - 8.0).max(cr.y + 8.0);
            let x = raw_x.clamp(free.x + 8.0, max_x);
            let y = raw_y.clamp(cr.y + 8.0, max_y);

            let pill = Rect::from_min_size(Pos2::new(x, y), size);
            if !scene.screen_blanked {
                let bg = surface_fill(painter.ctx(), Color32::from_rgb(12, 14, 20))
                    .gamma_multiply(sub.alpha.clamp(0.0, 1.0));
                painter.rect_filled(pill, CornerRadius::same(10), bg);
            }
            let origin = pill.min + pad;
            for (i, galley) in galleys.into_iter().enumerate() {
                let line_w = galley.size().x;
                let dx = match sub.h_align {
                    TextAlignH::Left => 0.0,
                    TextAlignH::Center => (max_w - line_w) * 0.5,
                    TextAlignH::Right => max_w - line_w,
                };
                let pos = Pos2::new(origin.x + dx, origin.y + i as f32 * line_h);
                painter.galley(pos, galley, fg);
            }
        }

        // 5. Expiring toast message queue (respects hide_messages).
        let visible_toasts = scene.toasts.visible(scene.hide_messages);
        let mut toast_y = free.y + free.height - 68.0;
        for toast in visible_toasts.iter().rev() {
            let alpha = toast.alpha();
            let bg = surface_fill(painter.ctx(), Color32::from_rgb(22, 24, 30)).gamma_multiply(alpha);
            let fg = Color32::from_white_alpha((255.0 * alpha) as u8);
            let galley =
                painter.layout_no_wrap(toast.text.clone(), FontId::proportional(CONTROL_SIZE), fg);
            let pad = Vec2::new(12.0, 6.0);
            let size = galley.size() + pad * 2.0;
            let pill = Rect::from_center_size(Pos2::new(free.x + free.width * 0.5, toast_y), size);
            painter.rect_filled(pill, CornerRadius::same(8), bg);
            painter.galley(pill.min + pad, galley, fg);
            toast_y -= size.y + 6.0;
        }
    }
}

pub const JULIA_PIP_SIZE: f32 = 224.0;
pub const JULIA_PIP_HEADER_HEIGHT: f32 = 52.0;
pub const JULIA_PIP_MARGIN: f32 = 14.0;

/// Shared state driving [`OrbitInspectorOverlay`].
#[derive(Clone, Debug, Default)]
pub struct OrbitOverlayState {
    pub cursor_complex: Option<(f64, f64)>,
    pub last_rect: Option<ComplexRect>,
}

/// The length of an orbit and what becomes of it.
fn orbit_label(localizer: &Localizer, steps: usize, escaped: bool, converged: bool) -> String {
    let steps = localizer.text_args(
        "orbit-steps",
        "Orbit: { $count } steps",
        &[("count", &steps.to_string())],
    );
    let end = if escaped {
        localizer.text_or("orbit-escaped", "escaped")
    } else if converged {
        localizer.text_or("orbit-converged", "converged")
    } else {
        localizer.text_or("orbit-bounded", "bounded")
    };
    format!("{steps} · {end}")
}

/// Interactive overlay tracing the hovered pixel's complex orbit over the canvas.
pub struct OrbitInspectorOverlay {
    shared: Arc<Mutex<OrbitOverlayState>>,
}

impl OrbitInspectorOverlay {
    pub fn new(shared: Arc<Mutex<OrbitOverlayState>>) -> Self {
        Self { shared }
    }
}

impl CanvasOverlay for OrbitInspectorOverlay {
    fn id(&self) -> &'static str {
        "fractal.orbit_inspector"
    }

    fn z_order(&self) -> i32 {
        10
    }

    fn visible_in_zen_mode(&self) -> bool {
        false
    }

    fn is_enabled(&self, session: &SessionController) -> bool {
        session.state().orbit_inspector_enabled
    }

    fn paint(&mut self, ctx: &mut CanvasOverlayContext<'_>, session: &SessionController) {
        let Some(painter) = ctx.painter else {
            return;
        };
        let (cursor_opt, rect_opt) = {
            let guard = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            (guard.cursor_complex, guard.last_rect.clone())
        };
        let (Some((cx, cy)), Some(complex_rect)) = (cursor_opt, rect_opt) else {
            return;
        };

        let spec = session.state().fractal_spec();
        let trace = trace_orbit(&spec, cx, cy, 256);
        if trace.points.is_empty() {
            return;
        }

        let origin_x = complex_rect.origin_x.to_f64();
        let origin_y = complex_rect.origin_y.to_f64();
        let span_x = 2.0 * complex_rect.half_width;
        let span_y = 2.0 * complex_rect.half_height;
        if !(span_x > 0.0 && span_y > 0.0 && span_x.is_finite() && span_y.is_finite()) {
            return;
        }

        let angle_rad = session.state().filters.effective_rotation_rad();
        let (sin_a, cos_a) = angle_rad.sin_cos();
        let project = |zx: f64, zy: f64| -> Option<Pos2> {
            let dx = zx - origin_x;
            let dy = zy - origin_y;
            let (vx, vy) = if angle_rad != 0.0 {
                (dx * cos_a - dy * sin_a, dx * sin_a + dy * cos_a)
            } else {
                (dx, dy)
            };
            let u = vx / span_x + 0.5;
            let v = vy / span_y + 0.5;
            if !(u.is_finite() && v.is_finite()) || u < -4.0 || u > 5.0 || v < -4.0 || v > 5.0 {
                return None;
            }
            Some(Pos2::new(
                ctx.canvas_rect.x + u as f32 * ctx.canvas_rect.width,
                ctx.canvas_rect.y + v as f32 * ctx.canvas_rect.height,
            ))
        };

        let line_color = if trace.escaped {
            Color32::from_rgba_unmultiplied(255, 190, 90, 175)
        } else if trace.converged {
            Color32::from_rgba_unmultiplied(120, 235, 170, 190)
        } else {
            Color32::from_rgba_unmultiplied(110, 210, 255, 190)
        };
        let stroke = Stroke::new(1.5_f32, line_color);

        let mut prev_pos: Option<Pos2> = None;
        for (i, &(zx, zy)) in trace.points.iter().enumerate() {
            let curr_pos = project(zx, zy);
            if let (Some(p0), Some(p1)) = (prev_pos, curr_pos) {
                painter.line_segment([p0, p1], stroke);
            }
            if i < 64 {
                if let Some(p) = curr_pos {
                    let radius = if i == 0 { 4.5_f32 } else { 2.2_f32 };
                    painter.circle_filled(p, radius, line_color);
                }
            }
            prev_pos = curr_pos;
        }

        if let Some(p0) = project(trace.points[0].0, trace.points[0].1) {
            painter.circle_stroke(
                p0,
                6.5_f32,
                Stroke::new(1.5_f32, Color32::WHITE),
            );
        }

        let steps = trace.points.len().saturating_sub(1);
        let label = match ctx.localizer {
            Some(localizer) => orbit_label(localizer, steps, trace.escaped, trace.converged),
            None => format!("Orbit: {steps}"),
        };
        let badge = format!("{label} · ({cx:.4}, {cy:.4})");
        let font = FontId::monospace(CONTROL_SIZE);
        let galley = painter.layout_no_wrap(badge, font, Color32::WHITE);
        let pad = Vec2::new(10.0, 5.0);
        let size = galley.size() + pad * 2.0;
        let pill_rect = Rect::from_min_size(
            Pos2::new(
                ctx.free_rect.x + ctx.free_rect.width - size.x - 14.0,
                ctx.canvas_rect.y + 14.0,
            ),
            size,
        );
        painter.rect_filled(
            pill_rect,
            CornerRadius::same(10),
            surface_fill(painter.ctx(), Color32::from_rgb(16, 18, 24)),
        );
        painter.rect_stroke(
            pill_rect,
            CornerRadius::same(10),
            Stroke::new(1.0_f32, Color32::from_rgba_unmultiplied(255, 255, 255, 40)),
            StrokeKind::Inside,
        );
        painter.galley(pill_rect.min + pad, galley, Color32::WHITE);
    }
}

/// Shared state driving [`JuliaExplorerOverlay`].
#[derive(Clone, Debug, Default)]
pub struct JuliaOverlayState {
    pub seed: (f64, f64),
    pub locked: bool,
    pub pip_top_left: bool,
    pub last_rect: Option<ComplexRect>,
    pub pip_texture_id: Option<TextureId>,
    pub pip_rect: Option<Rect>,
}

impl JuliaOverlayState {
    /// Tracks the pointer until locked; a lock click captures the clicked coordinates.
    pub fn update_hover_seed(&mut self, hovered: Option<(f64, f64)>, toggle_lock: bool) {
        if toggle_lock {
            self.locked = !self.locked;
        }
        if toggle_lock || !self.locked {
            if let Some(seed) = hovered {
                self.seed = seed;
            }
        }
    }
}

/// Computes floating PiP bounds in either the bottom-right or opposite top-left corner.
pub fn julia_pip_card_rect(canvas_rect: CanvasRect, top_left: bool) -> Rect {
    let max_w = (canvas_rect.width - JULIA_PIP_MARGIN * 2.0).max(120.0);
    let max_h = (canvas_rect.height - JULIA_PIP_MARGIN * 2.0 - JULIA_PIP_HEADER_HEIGHT).max(120.0);
    let img_size = JULIA_PIP_SIZE.min(max_w).min(max_h);
    let total_h = img_size + JULIA_PIP_HEADER_HEIGHT;
    let position = if top_left {
        Pos2::new(canvas_rect.x + JULIA_PIP_MARGIN, canvas_rect.y + JULIA_PIP_MARGIN)
    } else {
        Pos2::new(
            canvas_rect.x + canvas_rect.width - img_size - JULIA_PIP_MARGIN,
            canvas_rect.y + canvas_rect.height - total_h - JULIA_PIP_MARGIN,
        )
    };
    Rect::from_min_size(position, Vec2::new(img_size, total_h))
}

/// Interactive overlay painting the live Julia seed crosshair and floating PiP card.
pub struct JuliaExplorerOverlay {
    shared: Arc<Mutex<JuliaOverlayState>>,
}

impl JuliaExplorerOverlay {
    pub fn new(shared: Arc<Mutex<JuliaOverlayState>>) -> Self {
        Self { shared }
    }
}

impl CanvasOverlay for JuliaExplorerOverlay {
    fn id(&self) -> &'static str {
        "fractal.julia_explorer"
    }

    fn z_order(&self) -> i32 {
        20
    }

    fn visible_in_zen_mode(&self) -> bool {
        false
    }

    fn is_enabled(&self, session: &SessionController) -> bool {
        session.state().julia_explorer_mode != JuliaExplorerMode::Off
    }

    fn paint(&mut self, ctx: &mut CanvasOverlayContext<'_>, session: &SessionController) {
        let Some(painter) = ctx.painter else {
            return;
        };

        let (seed, locked, top_left, rect_opt, tex_opt) = {
            let guard = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            (guard.seed, guard.locked, guard.pip_top_left, guard.last_rect.clone(), guard.pip_texture_id)
        };

        // Paint crisp crosshair reticle at the sampled seed on the main canvas (Parameter mode).
        if !session.state().mode.is_julia() {
            if let Some(complex_rect) = rect_opt {
                let span_x = 2.0 * complex_rect.half_width;
                let span_y = 2.0 * complex_rect.half_height;
                if span_x > 0.0 && span_y > 0.0 {
                    let dx = seed.0 - complex_rect.origin_x.to_f64();
                    let dy = seed.1 - complex_rect.origin_y.to_f64();
                    let angle_rad = session.state().filters.effective_rotation_rad();
                    let (vx, vy) = if angle_rad != 0.0 {
                        let (sin_a, cos_a) = angle_rad.sin_cos();
                        (dx * cos_a - dy * sin_a, dx * sin_a + dy * cos_a)
                    } else {
                        (dx, dy)
                    };
                    let u = vx / span_x + 0.5;
                    let v = vy / span_y + 0.5;
                    if (0.0..=1.0).contains(&u) && (0.0..=1.0).contains(&v) {
                        let p = Pos2::new(
                            ctx.canvas_rect.x + u as f32 * ctx.canvas_rect.width,
                            ctx.canvas_rect.y + v as f32 * ctx.canvas_rect.height,
                        );
                        let color = if locked {
                            Color32::from_rgb(255, 205, 110)
                        } else {
                            Color32::from_rgba_unmultiplied(240, 245, 255, 220)
                        };
                        let stroke = Stroke::new(1.25_f32, color);
                        painter.line_segment([p + Vec2::new(-9.0, 0.0), p + Vec2::new(-3.0, 0.0)], stroke);
                        painter.line_segment([p + Vec2::new(3.0, 0.0), p + Vec2::new(9.0, 0.0)], stroke);
                        painter.line_segment([p + Vec2::new(0.0, -9.0), p + Vec2::new(0.0, -3.0)], stroke);
                        painter.line_segment([p + Vec2::new(0.0, 3.0), p + Vec2::new(0.0, 9.0)], stroke);
                        painter.circle_stroke(p, 3.0_f32, stroke);
                    }
                }
            }
        }

        if session.state().julia_explorer_mode != JuliaExplorerMode::Pip {
            let mut guard = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            guard.pip_rect = None;
            return;
        }

        let card_rect = julia_pip_card_rect(ctx.free_rect, top_left);
        let img_rect = Rect::from_min_max(
            Pos2::new(card_rect.min.x, card_rect.min.y + JULIA_PIP_HEADER_HEIGHT),
            card_rect.max,
        );
        {
            let mut guard = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            guard.pip_rect = Some(card_rect);
        }

        painter.rect_filled(
            card_rect,
            CornerRadius::same(10),
            surface_fill(painter.ctx(), Color32::from_rgb(16, 18, 24)),
        );
        if let Some(tex_id) = tex_opt {
            painter.image(
                tex_id,
                img_rect.shrink(1.0),
                Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)),
                Color32::WHITE,
            );
        } else {
            painter.text(
                img_rect.center(),
                Align2::CENTER_CENTER,
                "Julia",
                FontId::proportional(CONTROL_SIZE),
                Color32::WHITE,
            );
        }
        painter.rect_stroke(
            card_rect,
            CornerRadius::same(10),
            Stroke::new(
                1.25_f32,
                if locked {
                    Color32::from_rgba_unmultiplied(255, 205, 110, 180)
                } else {
                    Color32::from_rgba_unmultiplied(255, 255, 255, 65)
                },
            ),
            StrokeKind::Inside,
        );
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::gui::registry::OverlayRegistry;

    #[cfg(feature = "i18n")]
    #[test]
    fn the_status_overlay_is_translated() {
        let telemetry = StatusTelemetry {
            center_x: "-0.75".to_string(),
            center_y: "0.1234567890123456789012345678901234567890".to_string(),
            ..Default::default()
        };
        let rows = |code| status_rows(&telemetry, &Localizer::for_locale(code));
        let labels = |code| rows(code).into_iter().map(|row| row.0).collect::<Vec<_>>();
        let english = ["Formula", "Center", "Span", "Engine", "Perf", "State"];
        assert_eq!(labels("en-US"), english);
        let hungarian = [
            "Képlet",
            "Középpont",
            "Tartomány",
            "Motor",
            "Teljesítmény",
            "Állapot",
        ];
        assert_eq!(labels("hu"), hungarian);
        assert!(rows("hu")[5].1.starts_with("Előzmények 0/0 · Szűrők 0"));
        assert_eq!(rows("hu")[1].1, "(-0.75, 0.12345678901234567890123456…)");
    }

    #[test]
    fn julia_click_lock_freezes_coordinates_until_the_next_click() {
        let mut state = JuliaOverlayState::default();
        state.update_hover_seed(Some((-0.7, 0.27)), false);
        assert_eq!(state.seed, (-0.7, 0.27));
        state.update_hover_seed(Some((-0.75, 0.1)), true);
        assert!(state.locked);
        state.update_hover_seed(Some((0.3, 0.5)), false);
        assert_eq!(state.seed, (-0.75, 0.1));
        state.update_hover_seed(None, false);
        assert_eq!(state.seed, (-0.75, 0.1));
        state.update_hover_seed(Some((0.3, 0.5)), true);
        assert!(!state.locked);
        assert_eq!(state.seed, (0.3, 0.5));
        state.update_hover_seed(Some((0.1, 0.2)), false);
        assert_eq!(state.seed, (0.1, 0.2));
    }

    #[cfg(feature = "i18n")]
    #[test]
    fn the_orbit_label_is_translated() {
        let label = |locale| orbit_label(&Localizer::for_locale(locale), 12, true, false);
        assert_eq!(label("en-US"), "Orbit: 12 steps · escaped");
        assert_eq!(label("de"), "Orbit: 12 Schritte · entkommen");
    }

    #[test]
    fn overlays_register_cleanly_and_respect_session_flags() {
        let orbit_state = Arc::new(Mutex::new(OrbitOverlayState::default()));
        let julia_state = Arc::new(Mutex::new(JuliaOverlayState::default()));

        let mut reg = OverlayRegistry::new();
        reg.register_overlay(Box::new(OrbitInspectorOverlay::new(Arc::clone(
            &orbit_state,
        ))))
        .expect("orbit overlay must register");
        reg.register_overlay(Box::new(JuliaExplorerOverlay::new(Arc::clone(
            &julia_state,
        ))))
        .expect("julia overlay must register");
        assert_eq!(reg.len(), 2);
        assert_eq!(
            reg.overlay_ids(),
            vec!["fractal.orbit_inspector", "fractal.julia_explorer"]
        );

        let mut session = SessionController::new();
        let mut ctx = CanvasOverlayContext::headless(
            CanvasRect::new(0.0, 0.0, 800.0, 600.0),
            (800, 600),
            1.0,
            false,
            "en-US",
        );
        reg.paint_all(&mut ctx, &session);

        session.set_orbit_inspector(true);
        session.set_julia_explorer_mode(JuliaExplorerMode::Pip);
        reg.paint_all(&mut ctx, &session);
    }
}
