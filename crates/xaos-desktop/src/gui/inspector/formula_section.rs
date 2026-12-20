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

//! `Fractal` inspector section: active formula summary and complex plane selector.
//!
//! Expanded in Plan 02 Phases 3–4 with the full 32-formula gallery, `z0_offset`,
//! and Julia Explorer controls.

use egui::RichText;
use xaos_core::fractal::PlaneTransform;
use xaos_core::nav::SessionController;

use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// Formula and complex plane controls for the `Fractal` Inspector tab.
#[derive(Default)]
pub struct FormulaInspectorSection;

impl FormulaInspectorSection {
    pub fn new() -> Self {
        Self
    }
}

impl InspectorSection for FormulaInspectorSection {
    fn id(&self) -> &'static str {
        "fractal.formula"
    }

    fn tab(&self) -> InspectorTab {
        InspectorTab::Fractal
    }

    fn title_key(&self) -> &'static str {
        "inspector-section-fractal"
    }

    fn default_title(&self) -> &'static str {
        "Formula & Plane"
    }

    fn order(&self) -> i32 {
        0
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, session: &mut SessionController) {
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };

        ui.heading("Formula & Plane");
        ui.add_space(4.0);

        let formula_meta = session.state().formula.meta();
        ui.horizontal(|ui| {
            ui.label(RichText::new("Formula:").strong());
            ui.label(formula_meta.display_name);
        });

        ui.add_space(8.0);
        ui.separator();

        let active_plane = session.state().plane;
        ui.horizontal(|ui| {
            ui.label(RichText::new("Complex Plane").strong());
            if active_plane != PlaneTransform::Mu && ui.small_button("Reset (μ)").clicked() {
                session.set_plane(PlaneTransform::Mu);
            }
        });
        ui.colored_label(
            ui.visuals().weak_text_color(),
            "Shortcut: I cycles planes • Cmd/Ctrl+K to search",
        );
        ui.add_space(4.0);

        for plane in PlaneTransform::ALL {
            let selected = plane == active_plane;
            if ui
                .selectable_label(selected, format!("  {}", plane.display_name()))
                .clicked()
                && !selected
            {
                session.set_plane(plane);
            }
        }

        ui.add_space(6.0);
        if active_plane == PlaneTransform::Mu {
            ui.colored_label(
                ui.visuals().weak_text_color(),
                "Deep-zoom perturbation & boundary tracing are active on μ.",
            );
        } else {
            ui.colored_label(
                ui.visuals().weak_text_color(),
                "Non-μ planes use fast 4-wide f64 SIMD with pole guards and real-axis symmetry.",
            );
        }
    }
}
