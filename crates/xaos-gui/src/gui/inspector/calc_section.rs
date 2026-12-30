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

//! `Calculation` section: iterations, bailout, periodicity,
//! solid guessing, perturbation toggle, and live engine telemetry.

use egui::{Grid, RichText, Slider};
use xaos_core::nav::{
    SessionController, MAX_ITERATION_LIMIT, MAX_ITER_MULTIPLIER, MIN_ITER_MULTIPLIER,
};

use super::anchor;
use crate::gui::icons::{self, IconButton};
use crate::gui::registry::{InspectorPart, InspectorSection, InspectorTab, InspectorUiContext};

/// The limit of the picture on the screen, which the renderer may have raised.
fn shown_limit(session: &SessionController) -> u32 {
    session
        .last_stats()
        .max_iterations
        .max(session.effective_max_iterations())
}

/// Calculation and precision controls.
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
        InspectorTab::Calculation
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
        let loc = ctx.localizer;
        let Some(ui) = ctx.ui.as_deref_mut() else {
            return;
        };

        let calc = session.state().calculation;
        let stats = session.last_stats();

        ui.heading(loc.text_or("inspector-section-calc-quality", "Calculation & Precision"));
        ui.add_space(4.0);
        let heading =
            ui.label(RichText::new(loc.text_or("calc-iterations", "Iterations")).strong());
        anchor::mark_part(ui, InspectorPart::Iterations, &heading);

        let is_manual = calc.manual_max_iterations.is_some();
        ui.horizontal_wrapped(|ui| {
            let auto = egui::Button::selectable(
                !is_manual,
                loc.text_or("calc-auto-adaptive", "Auto (Adaptive)"),
            );
            if ui
                .add_enabled(!session.needs_fixed_limit(), auto)
                .on_disabled_hover_text(loc.text_or(
                    "calc-auto-fixed-limit",
                    "This coloring needs a fixed iteration limit",
                ))
                .clicked()
                && is_manual
            {
                session.set_manual_max_iterations(None);
            }
            if ui
                .selectable_label(is_manual, loc.text_or("calc-manual", "Manual"))
                .clicked()
                && !is_manual
            {
                let current = shown_limit(session);
                session.set_manual_max_iterations(Some(current));
            }
        });

        if let Some(manual_val) = session.state().calculation.manual_max_iterations {
            let mut iters = manual_val;
            if ui
                .add(
                    Slider::new(&mut iters, 1..=MAX_ITERATION_LIMIT)
                        .clamping(egui::SliderClamping::Never)
                        .logarithmic(true)
                        .text(loc.text_or("calc-max", "Max")),
                )
                .changed()
            {
                session.set_manual_max_iterations(Some(iters));
            }
        } else {
            let effective_s = shown_limit(session).to_string();
            ui.label(
                RichText::new(loc.text_args(
                    "calc-effective-limit",
                    "Effective limit: { $count } iter",
                    &[("count", &effective_s)],
                ))
                .monospace()
                .small()
                .color(ui.visuals().weak_text_color()),
            );
            let mut mult = session.state().calculation.iter_multiplier;
            ui.horizontal_wrapped(|ui| {
                ui.label(loc.text_or("calc-iteration-bias", "Iteration Bias"));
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
        ui.label(
            RichText::new(loc.text_or("calc-escape-heading", "Escape & Acceleration")).strong(),
        );
        ui.add_space(4.0);

        let mut bailout = session.state().calculation.bailout_radius_sq;
        ui.horizontal_wrapped(|ui| {
            let label = ui.label(loc.text_or("calc-bailout", "Bailout²"));
            anchor::mark_part(ui, InspectorPart::Bailout, &label);
            for preset in [4.0, 256.0, 1024.0] {
                if ui.small_button(format!("{preset:.0}")).clicked() {
                    bailout = preset;
                    session.set_bailout_radius_sq(preset);
                }
            }
        });
        if ui
            .add(Slider::new(&mut bailout, 0.0..=4096.0).logarithmic(true))
            .changed()
        {
            session.set_bailout_radius_sq(bailout);
        }

        let mut periodicity = session.state().calculation.use_periodicity;
        let switch = ui.checkbox(
            &mut periodicity,
            loc.text_or("calc-periodicity", "Periodicity Checking"),
        );
        anchor::mark_part(ui, InspectorPart::Periodicity, &switch);
        if switch.changed() {
            session.set_use_periodicity(periodicity);
        }

        let mut adaptive_guess = session.state().calculation.adaptive_solid_guess;
        let switch = ui.checkbox(
            &mut adaptive_guess,
            loc.text_or("calc-adaptive-guess", "Adaptive Solid Guessing"),
        );
        anchor::mark_part(ui, InspectorPart::SolidGuessing, &switch);
        if switch.changed() {
            session.set_adaptive_solid_guess(adaptive_guess);
        }

        if !adaptive_guess {
            let mut range = session.state().calculation.solid_guess_range;
            let suffix = if range == 0 {
                format!(" {}", loc.text_or("calc-exact", "(exact)"))
            } else {
                " px".to_string()
            };
            if ui
                .add(
                    Slider::new(&mut range, 0..=8)
                        .text(loc.text_or("calc-guess-range", "Guess Range"))
                        .suffix(suffix),
                )
                .changed()
            {
                session.set_solid_guess_range(range);
            }
        }

        ui.add_space(8.0);
        ui.separator();
        ui.label(
            RichText::new(loc.text_or("calc-perturbation-heading", "Perturbation & Telemetry"))
                .strong(),
        );
        ui.add_space(4.0);

        let mut force_pert = session.state().calculation.force_perturbation;
        if ui
            .checkbox(
                &mut force_pert,
                loc.text_or("calc-force-perturbation", "Force Perturbation"),
            )
            .changed()
        {
            session.set_force_perturbation(force_pert);
        }

        ui.add_space(4.0);
        // A table of its own for each language, or the widths of the last language would make the
        // Inspector wider when the language changes.
        Grid::new(("calc_telemetry_grid", loc.active_locale()))
            .num_columns(2)
            .spacing([12.0, 4.0])
            .striped(true)
            .show(ui, |ui| {
                ui.label(loc.text_or("calc-engine", "Engine"));
                let engine = RichText::new(if stats.used_perturbation {
                    loc.text_or("calc-engine-pert", "PERT (arbitrary)")
                } else {
                    loc.text_or("calc-engine-simd", "f64 (4-wide SIMD)")
                });
                // Too long for the column in some languages.
                ui.add(egui::Label::new(engine.monospace()).wrap());
                ui.end_row();

                if stats.used_perturbation {
                    ui.label(loc.text_or("calc-ref-orbit", "Ref Orbit"));
                    ui.label(RichText::new(format!("{} pts", stats.ref_orbit_len)).monospace());
                    ui.end_row();
                }

                ui.label(loc.text_or("calc-guess-range", "Guess Range"));
                ui.label(RichText::new(format!("{}", stats.effective_guess_range)).monospace());
                ui.end_row();

                ui.label(loc.text_or("calc-dp-reuse", "DP Reuse"));
                ui.label(RichText::new(format!("{:.1}%", stats.reuse_percent())).monospace());
                ui.end_row();

                ui.label(loc.text_or("calc-solid-guessed", "Solid Guessed"));
                ui.label(
                    RichText::new(format!("{:.1}%", stats.solid_guess_percent())).monospace(),
                );
                ui.end_row();

                ui.label(loc.text_or("calc-frame-time", "Frame Time"));
                ui.label(RichText::new(format!("{:.2} ms", session.last_frame_ms())).monospace());
                ui.end_row();
            });

        ui.add_space(8.0);
        if ui
            .add(IconButton::new(
                icons::REFRESH,
                loc.text_or("calc-force-recalculate", "Force Recalculate"),
            ))
            .clicked()
        {
            session.force_recalculate();
        }
    }
}
