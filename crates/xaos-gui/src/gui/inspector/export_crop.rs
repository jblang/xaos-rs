// SPDX-License-Identifier: GPL-2.0-or-later
use super::export_section::ScriptUiState;
use crate::gui::registry::{CanvasOverlay, CanvasOverlayContext};
use std::sync::{Arc, Mutex};
use xaos_core::nav::SessionController;

pub struct ExportCropOverlay(pub Arc<Mutex<ScriptUiState>>);
impl CanvasOverlay for ExportCropOverlay {
    fn id(&self) -> &'static str {
        "export.crop"
    }
    fn z_order(&self) -> i32 {
        80
    }
    fn paint(&mut self, ctx: &mut CanvasOverlayContext<'_>, _session: &SessionController) {
        let g = self.0.lock().unwrap_or_else(|e| e.into_inner());
        if !g.export.crop_preview {
            return;
        }
        let Some(painter) = ctx.painter else {
            return;
        };
        let canvas = ctx.canvas_rect;
        let aspect = g.export.image.width.max(1) as f32 / g.export.image.height.max(1) as f32;
        let w = canvas.width.min(canvas.height * aspect);
        let h = canvas.height.min(canvas.width / aspect);
        let outer = egui::Rect::from_min_size(
            egui::pos2(canvas.x, canvas.y),
            egui::vec2(canvas.width, canvas.height),
        );
        let inner = egui::Rect::from_center_size(outer.center(), egui::vec2(w, h));
        let shade = egui::Color32::from_black_alpha(125);
        for rect in [
            egui::Rect::from_min_max(outer.min, egui::pos2(outer.max.x, inner.min.y)),
            egui::Rect::from_min_max(egui::pos2(outer.min.x, inner.max.y), outer.max),
            egui::Rect::from_min_max(
                egui::pos2(outer.min.x, inner.min.y),
                egui::pos2(inner.min.x, inner.max.y),
            ),
            egui::Rect::from_min_max(
                egui::pos2(inner.max.x, inner.min.y),
                egui::pos2(outer.max.x, inner.max.y),
            ),
        ] {
            painter.rect_filled(rect, 0.0, shade);
        }
        painter.rect_stroke(
            inner,
            0.0,
            egui::Stroke::new(1.5_f32, egui::Color32::WHITE),
            egui::StrokeKind::Inside,
        );
    }
}
