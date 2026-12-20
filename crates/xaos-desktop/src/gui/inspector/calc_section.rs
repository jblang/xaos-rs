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

//! `Effects & Quality` calculation section: iterations, bailout, periodicity,
//! solid guessing, perturbation toggle, and live engine telemetry.

use egui::{Grid, RichText, Slider};
use xaos_core::nav::{SessionController, MAX_ITER_MULTIPLIER, MIN_ITER_MULTIPLIER};

use crate::gui::registry::{InspectorSection, InspectorTab, InspectorUiContext};

/// Calculation and precision controls for Plan 01.
#[derive(Default)]
pub struct CalcInspectorSection;

impl CalcInspectorSection {
    pub fn new() -> Self {
        Self
    }
}

impl InspectorSection for CalcInspectorSection {
    fn id(&self) -> &'static str {
        "calc.quality"
    }

    fn tab(&self) -> InspectorTab {
        InspectorTab::EffectsQuality
    }

    fn title_key(&self) -> &'static str {
        "inspector-section-calc-quality"
    }

    fn default_title(&self) -> &'static str {
        "Calculation & Precision"
    }

    fn order(&self) -> i32 {
        10
    }

    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, session: &mut SessionController) {
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };

        let calc = session.state().calculation;
        let stats = session.last_stats();

        ui.heading("Calculation & Precision");
        ui.add_space(4.0);
        ui.label(RichText::new("Iterations").strong());

        let is_manual = calc.manual_max_iterations.is_some();
        ui.horizontal(|ui| {
            if ui.selectable_label(!is_manual, "Auto (Adaptive)").clicked() && is_manual {
                session.set_manual_max_iterations(None);
            }
            if ui.selectable_label(is_manual, "Manual").clicked() && !is_manual {
                let current = session.effective_max_iterations();
                session.set_manual_max_iterations(Some(current));
            }
        });

        if let Some(manual_val) = session.state().calculation.manual_max_iterations {
            let mut iters = manual_val;
            let cap = session.state().calculation.max_iterations_cap.max(64);
            if ui
                .add(Slider::new(&mut iters, 64..=cap).logarithmic(true).text("Max"))
                .changed()
            {
                session.set_manual_max_iterations(Some(iters));
            }
        } else {
            let effective = session.effective_max_iterations();
            ui.label(
                RichText::new(format!("Effective limit: {effective} iter"))
                    .monospace()
                    .small()
                    .color(ui.visuals().weak_text_color()),
            );
            let mut mult = session.state().calculation.iter_multiplier;
            ui.horizontal(|ui| {
                ui.label("Iteration Bias");
                if ui.small_button("1×").clicked() {
                    mult = 1.0;
                    session.set_iter_multiplier(1.0);
                }
            });
            if ui
                .add(
                    Slider::new(&mut mult, MIN_ITER_MULTIPLIER..=MAX_ITER_MULTIPLIER)
                        .logarithmic(true)
                        .suffix("×"),
                )
                .changed()
            {
                session.set_iter_multiplier(mult);
            }
        }

        ui.add_space(8.0);
        ui.separator();
        ui.label(RichText::new("Escape & Acceleration").strong());
        ui.add_space(4.0);

        let mut bailout = session.state().calculation.bailout_radius_sq;
        ui.horizontal(|ui| {
            ui.label("Bailout²");
            for preset in [4.0, 256.0, 1024.0] {
                if ui.small_button(format!("{preset:.0}")).clicked() {
                    bailout = preset;
                    session.set_bailout_radius_sq(preset);
                }
            }
        });
        if ui
            .add(Slider::new(&mut bailout, 4.0..=4096.0).logarithmic(true))
            .changed()
        {
            session.set_bailout_radius_sq(bailout);
        }

        let mut periodicity = session.state().calculation.use_periodicity;
        if ui
            .checkbox(&mut periodicity, "Periodicity Checking")
            .changed()
        {
            session.set_use_periodicity(periodicity);
        }

        let mut adaptive_guess = session.state().calculation.adaptive_solid_guess;
        if ui
            .checkbox(&mut adaptive_guess, "Adaptive Solid Guessing")
            .changed()
        {
            session.set_adaptive_solid_guess(adaptive_guess);
        }

        if !adaptive_guess {
            let mut range = session.state().calculation.solid_guess_range;
            let suffix = if range == 0 { " (exact)" } else { " px" };
            if ui
                .add(Slider::new(&mut range, 0..=8).text("Guess Range").suffix(suffix))
                .changed()
            {
                session.set_solid_guess_range(range);
            }
        }

        ui.add_space(8.0);
        ui.separator();
        ui.label(RichText::new("Perturbation & Telemetry").strong());
        ui.add_space(4.0);

        let mut force_pert = session.state().calculation.force_perturbation;
        if ui.checkbox(&mut force_pert, "Force Perturbation").changed() {
            session.set_force_perturbation(force_pert);
        }

        ui.add_space(4.0);
        Grid::new("calc_telemetry_grid")
            .num_columns(2)
            .spacing([12.0, 4.0])
            .striped(true)
            .show(ui, |ui| {
                ui.label("Engine");
                ui.label(
                    RichText::new(if stats.used_perturbation {
                        "PERT (arbitrary)"
                    } else {
                        "f64 (4-wide SIMD)"
                    })
                    .monospace(),
                );
                ui.end_row();

                if stats.used_perturbation {
                    ui.label("Ref Orbit");
                    ui.label(RichText::new(format!("{} pts", stats.ref_orbit_len)).monospace());
                    ui.end_row();
                }

                ui.label("Guess Range");
                ui.label(RichText::new(format!("{}", stats.effective_guess_range)).monospace());
                ui.end_row();

                ui.label("DP Reuse");
                ui.label(RichText::new(format!("{:.1}%", stats.reuse_percent())).monospace());
                ui.end_row();

                ui.label("Solid Guessed");
                ui.label(
                    RichText::new(format!("{:.1}%", stats.solid_guess_percent())).monospace(),
                );
                ui.end_row();

                ui.label("Frame Time");
                ui.label(RichText::new(format!("{:.2} ms", session.last_frame_ms())).monospace());
                ui.end_row();
            });

        ui.add_space(8.0);
        if ui.button("Force Recalculate").clicked() {
            session.force_recalculate();
        }
    }
}
