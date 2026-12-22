// SPDX-License-Identifier: GPL-2.0-or-later
//! Cooperative reset rendering for event-loop-driven frontends.

use std::sync::atomic::{AtomicBool, Ordering};

use crate::fractal::{ExhaustionTracker, PerturbFormula};
use crate::palette::FractalSample;
use crate::time::{Duration, Instant};
use crate::viewport::ComplexRect;

use super::{
    build_pixel_evaluator, refine_interior_pixels, FrameStats, RenderPassCtx, ZoomEngine,
    NONE_SLOT, PERTURBATION_PIXEL_STEP_THRESHOLD, RESCALE_SPAN_THRESHOLD,
};

/// One reset pass owns its reference orbit until all rows have been evaluated.
pub(super) struct ResetProgress {
    pub(super) rect: ComplexRect,
    pub(super) next_row: usize,
    exhaustion: ExhaustionTracker,
}

impl ZoomEngine {
    /// Advances rendering with a cooperative deadline, including the initial/reset frame.
    ///
    /// Unlike the native fast reset (boundary tracing), this resumes exact sample rows
    /// between calls. Browser callers must yield to the event loop between passes.
    /// Reference-orbit setup, an individual row, recoloring, and filters may exceed the
    /// requested budget; this is a cooperative deadline rather than a hard time limit.
    pub fn render_frame_cooperative(
        &mut self,
        rect: ComplexRect,
        budget: Duration,
        cancel: Option<&AtomicBool>,
    ) -> FrameStats {
        if cancel.is_some_and(|flag| flag.load(Ordering::Relaxed)) {
            return FrameStats {
                width: self.width,
                height: self.height,
                max_iterations: self.spec.max_iterations,
                incomplete: true,
                ..Default::default()
            };
        }
        if self.needs_settled_reset && self.cooperative_reset.is_none() {
            self.needs_full_reset = true;
            self.has_valid_frame = false;
            self.needs_settled_reset = false;
        }
        if !self.needs_full_reset && self.cooperative_reset.is_none() {
            return self.render_frame_cancellable(rect, Some(budget), cancel);
        }
        let started = Instant::now();
        let width = self.width;
        let height = self.height;
        if self.coloring.needs_aux() {
            self.curr_aux
                .ensure_len_with_de(width * height, self.coloring.needs_dist_est());
            self.prev_aux
                .ensure_len_with_de(width * height, self.coloring.needs_dist_est());
        }
        let pixel_step = rect.pixel_step(width);
        let use_perturbation = self.spec.supports_perturbation()
            && (self.force_perturbation || pixel_step < PERTURBATION_PIXEL_STEP_THRESHOLD);
        let (use_periodicity, tolerance) =
            self.effective_periodicity(&rect, width, height, use_perturbation);
        let mut progress = self.cooperative_reset.take().filter(|previous| {
            previous.rect.origin_x.sub_to_f64(&rect.origin_x) == 0.0
                && previous.rect.origin_y.sub_to_f64(&rect.origin_y) == 0.0
                && previous.rect.half_width == rect.half_width
                && previous.rect.half_height == rect.half_height
        });
        let (ref_dx, ref_dy) = if use_perturbation {
            if progress.is_some() {
                // Adopting a new orbit here would throw away this pass's earlier rows.
                let orbit = self
                    .cached_orbit
                    .as_ref()
                    .expect("active perturbation reference");
                (
                    orbit.c_re.sub_to_f64(&rect.origin_x),
                    orbit.c_im.sub_to_f64(&rect.origin_y),
                )
            } else {
                self.ensure_reference_orbit(&rect, true)
            }
        } else {
            (0.0, 0.0)
        };
        if progress.is_none() {
            self.curr_samples.fill(FractalSample::interior());
            let x_step = rect.width() / width as f64;
            let y_step = rect.height() / height as f64;
            for x in 0..width {
                self.x_plan.coords[x] = -rect.half_width + x as f64 * x_step;
                self.x_plan.source_index[x] = x;
                self.x_plan.needs_calc[x] = false;
                self.x_plan.needs_pixels[x] = false;
                self.x_plan.mirror_source[x] = NONE_SLOT;
                self.x_plan.mirror_target[x] = NONE_SLOT;
            }
            for y in 0..height {
                self.y_plan.coords[y] = -rect.half_height + y as f64 * y_step;
                self.y_plan.source_index[y] = y;
                self.y_plan.needs_calc[y] = false;
                self.y_plan.needs_pixels[y] = false;
                self.y_plan.mirror_source[y] = NONE_SLOT;
                self.y_plan.mirror_target[y] = NONE_SLOT;
            }
            progress = Some(ResetProgress {
                rect: rect.clone(),
                next_row: 0,
                exhaustion: ExhaustionTracker::new(),
            });
        }
        let mut progress = progress.unwrap();
        let start_row = progress.next_row;
        let pert_scale = if rect.half_width < RESCALE_SPAN_THRESHOLD {
            rect.half_width.max(1e-260)
        } else {
            1.0
        };
        let evaluator = build_pixel_evaluator(
            use_perturbation,
            &self.spec,
            tolerance,
            rect.origin_x.to_f64(),
            rect.origin_y.to_f64(),
            self.cached_orbit.as_ref(),
            ref_dx,
            ref_dy,
            pert_scale,
            use_perturbation.then_some(&progress.exhaustion),
            self.exact_rotation_rad,
        );
        let mut stats = FrameStats {
            width,
            height,
            max_iterations: self.spec.max_iterations,
            used_perturbation: use_perturbation,
            ref_orbit_len: self.cached_orbit.as_ref().map_or(0, |orbit| orbit.len()),
            ..Default::default()
        };
        let next_row = refine_interior_pixels(
            RenderPassCtx {
                width,
                height,
                guess_range: 0,
                use_periodicity,
                need_dist_est: self.coloring.needs_dist_est(),
                pixel_step,
                max_iterations: self.spec.max_iterations,
                pool: &self.worker_pool,
                evaluator: &evaluator,
                cancel,
            },
            start_row,
            &self.x_plan.coords,
            &self.y_plan.coords,
            Some(started + budget),
            &mut self.curr_samples,
            &mut self.curr_aux,
            &mut stats,
        );
        stats.rows_calculated = next_row - start_row;
        stats.cols_calculated = width;
        stats.incomplete = next_row < height;
        if stats.incomplete {
            progress.next_row = next_row;
            self.cooperative_reset = Some(progress);
        } else {
            // Request a replacement only after finishing this pass. Otherwise every
            // arriving reference restarts a slow reset at its first row.
            if let Some((dx, dy)) = progress.exhaustion.take() {
                if !self.orbit_worker.is_in_flight() {
                    self.orbit_worker.submit_compute(
                        PerturbFormula::from_formula_id(self.spec.formula)
                            .unwrap_or(PerturbFormula::Mandel),
                        self.spec.mode.clone(),
                        rect.origin_x.add_f64(dx),
                        rect.origin_y.add_f64(dy),
                        self.spec.max_iterations,
                        self.spec.bailout_sq,
                    );
                }
                self.prev_ref_exhausted = true;
            }
            self.cooperative_reset = None;
            self.needs_full_reset = false;
            self.pending_iter_increase = false;
            self.refine_next_row = 0;
            self.resolve_pixels();
            self.save_frame_state(&rect);
            self.needs_settled_reset = self.prev_ref_exhausted || self.prev_orbit_degraded;
        }
        stats
    }
}
