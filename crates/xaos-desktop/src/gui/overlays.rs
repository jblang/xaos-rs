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
use xaos_core::viewport::ComplexRect;

use crate::gui::registry::{CanvasOverlay, CanvasOverlayContext, CanvasRect};

pub const JULIA_PIP_SIZE: f32 = 224.0;
pub const JULIA_PIP_HEADER_HEIGHT: f32 = 26.0;
pub const JULIA_PIP_MARGIN: f32 = 14.0;

/// Shared state driving [`OrbitInspectorOverlay`].
#[derive(Clone, Debug, Default)]
pub struct OrbitOverlayState {
    pub cursor_complex: Option<(f64, f64)>,
    pub last_rect: Option<ComplexRect>,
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

        let project = |zx: f64, zy: f64| -> Option<Pos2> {
            let u = (zx - origin_x) / span_x + 0.5;
            let v = (zy - origin_y) / span_y + 0.5;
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

        let status = if trace.escaped {
            "escaped"
        } else if trace.converged {
            "converged"
        } else {
            "bounded"
        };
        let badge = format!(
            "Orbit: {} steps · {status} · ({cx:.4}, {cy:.4})",
            trace.points.len().saturating_sub(1)
        );
        let font = FontId::monospace(11.0);
        let galley = painter.layout_no_wrap(badge, font, Color32::from_rgb(235, 240, 248));
        let pad = Vec2::new(10.0, 5.0);
        let size = galley.size() + pad * 2.0;
        let pill_rect = Rect::from_min_size(
            Pos2::new(
                ctx.canvas_rect.x + ctx.canvas_rect.width - size.x - 14.0,
                ctx.canvas_rect.y + 14.0,
            ),
            size,
        );
        painter.rect_filled(
            pill_rect,
            CornerRadius::same(10),
            Color32::from_rgba_unmultiplied(16, 18, 24, 215),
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
    pub last_rect: Option<ComplexRect>,
    pub pip_texture_id: Option<TextureId>,
    pub pip_rect: Option<Rect>,
}

/// Computes the bottom-right floating PiP card bounds inside `canvas_rect`.
pub fn julia_pip_card_rect(canvas_rect: CanvasRect) -> Rect {
    let max_w = (canvas_rect.width - JULIA_PIP_MARGIN * 2.0).max(120.0);
    let max_h = (canvas_rect.height - JULIA_PIP_MARGIN * 2.0 - JULIA_PIP_HEADER_HEIGHT).max(120.0);
    let img_size = JULIA_PIP_SIZE.min(max_w).min(max_h);
    let total_h = img_size + JULIA_PIP_HEADER_HEIGHT;
    Rect::from_min_size(
        Pos2::new(
            canvas_rect.x + canvas_rect.width - img_size - JULIA_PIP_MARGIN,
            canvas_rect.y + canvas_rect.height - total_h - JULIA_PIP_MARGIN,
        ),
        Vec2::new(img_size, total_h),
    )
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

        let (seed, locked, rect_opt, tex_opt) = {
            let guard = self.shared.lock().unwrap_or_else(|e| e.into_inner());
            (guard.seed, guard.locked, guard.last_rect.clone(), guard.pip_texture_id)
        };

        // Paint crisp crosshair reticle at the sampled seed on the main canvas (Parameter mode).
        if !session.state().mode.is_julia() {
            if let Some(complex_rect) = rect_opt {
                let span_x = 2.0 * complex_rect.half_width;
                let span_y = 2.0 * complex_rect.half_height;
                if span_x > 0.0 && span_y > 0.0 {
                    let u = (seed.0 - complex_rect.origin_x.to_f64()) / span_x + 0.5;
                    let v = (seed.1 - complex_rect.origin_y.to_f64()) / span_y + 0.5;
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

        let card_rect = julia_pip_card_rect(ctx.canvas_rect);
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
            Color32::from_rgba_unmultiplied(16, 18, 24, 232),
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
                FontId::proportional(13.0),
                Color32::from_rgb(180, 190, 210),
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
