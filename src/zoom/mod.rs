//! Core dynamic-programming fractal zooming engine ported from XaoS's `src/engine/zoom.cpp`
//! and `src/engine/zoomd.h`, enhanced with:
//!
//! - Structure-of-Arrays ([`AxisPlan`]) layout for cache-dense DP, copy-span, and neighbor scans
//! - Compact 8-byte DP nodes with inline retroactive-fresh bit flag
//! - O(1) clean-neighbor lookups and short-circuit cache-line-friendly solid guessing
//! - 4-wide SIMD-friendly lockstep pixel batching for both `f64` and perturbation theory
//! - Row-major multi-column sweeping to eliminate vertical framebuffer cache thrashing
//! - Race-free multithreading via `std::thread::scope` for heavy/deep/high-resolution passes
//! - Queue-based boundary tracing on full-screen initial/reset frames
//! - Zoom-out border-first ordering and a zoom-out keyframe snapshot cache
//! - Zero-copy identity fast path when the viewport has not moved
//! - Arbitrary-precision perturbation theory with Zhuoran rebasing, rescaling, BLA skipping,
//!   and a background reference-orbit worker

use std::time::{Duration, Instant};

use crate::bigfixed::BigFixed;
use crate::btrace::render_boundary_trace;
use crate::mandelbrot::{
    ExhaustionTracker, MandelbrotConfig, MandelbrotEvaluator, PerturbationEvaluator,
    PixelEvaluator, ReferenceOrbit,
};
use crate::palette::{TrueColor, TrueColorPalette};
use crate::viewport::ComplexRect;

mod cols;
mod dp;
mod keyframe;
mod orbit_worker;
mod refine;
mod rows;
mod scheduler;
mod transfer;

#[cfg(test)]
mod tests;

pub use dp::AxisPlan;

use dp::{plan_axis_approximation, DpWorkspace, InterpolationMode, NONE_SLOT};
use keyframe::KeyframeCache;
use orbit_worker::{compute_best_reference_orbit, OrbitWorker};
use refine::refine_interior_pixels;
use scheduler::{calculate_interleaved, calculate_prioritized, AxisTask};
use transfer::{
    apply_column_symmetry, apply_row_symmetry, build_horizontal_copy_spans, copy_reused_pixels,
    fill_uncalculated_gaps, CopySpan, GapFillSpan,
};

pub const DEFAULT_SOLID_GUESS_RANGE: usize = 3;

/// Switch automatically from standard `f64` to perturbation theory below this pixel step.
/// `1e-11` switches around `~4e8x` zoom, giving 4+ orders of magnitude of safety margin before
/// `f64` precision limits.
const PERTURBATION_PIXEL_STEP_THRESHOLD: f64 = 1e-11;

/// Switch perturbation theory from unscaled `dz` to rescaled `u = dz / scale` below this span.
const RESCALE_SPAN_THRESHOLD: f64 = 1e-130;

/// Lightweight immutable per-pass rendering parameters shared across row, column, scheduler,
/// and interior-refinement helpers.
#[derive(Clone, Copy)]
pub(super) struct RenderPassCtx<'a> {
    pub width: usize,
    pub height: usize,
    pub guess_range: usize,
    pub use_periodicity: bool,
    pub max_iterations: u32,
    pub num_threads: usize,
    pub evaluator: &'a PixelEvaluator<'a>,
}

/// Per-frame performance, reuse, and rendering-mode statistics.
#[derive(Clone, Copy, Debug, Default)]
pub struct FrameStats {
    pub width: usize,
    pub height: usize,
    pub rows_reused: usize,
    pub rows_calculated: usize,
    pub rows_mirrored: usize,
    pub cols_reused: usize,
    pub cols_calculated: usize,
    pub cols_mirrored: usize,
    pub pixels_evaluated: usize,
    pub pixels_solid_guessed: usize,
    pub incomplete: bool,
    pub used_perturbation: bool,
    pub used_btrace: bool,
    pub used_keyframe_cache: bool,
    pub zero_copy: bool,
    pub ref_orbit_len: usize,
    pub max_iterations: u32,
}

impl FrameStats {
    pub fn reuse_percent(&self) -> f64 {
        let total = self.width + self.height;
        if total == 0 {
            return 0.0;
        }
        100.0 * (self.rows_reused + self.cols_reused) as f64 / total as f64
    }

    pub fn solid_guess_percent(&self) -> f64 {
        let total = self.pixels_evaluated + self.pixels_solid_guessed;
        if total == 0 {
            return 0.0;
        }
        100.0 * self.pixels_solid_guessed as f64 / total as f64
    }
}

/// Core real-time fractal zooming engine managing double-buffered truecolor frames,
/// arbitrary-precision coordinates, perturbation orbits, keyframes, SoA DP plans,
/// SIMD-batched solid guessing, multithreading, symmetry mirroring, and gap filling.
pub struct ZoomEngine {
    width: usize,
    height: usize,
    curr_pixels: Vec<TrueColor>,
    prev_pixels: Vec<TrueColor>,
    prev_origin_x: BigFixed,
    prev_origin_y: BigFixed,
    prev_half_width: f64,
    prev_half_height: f64,
    prev_x_offsets: Vec<f64>,
    prev_y_offsets: Vec<f64>,
    shifted_x_offsets: Vec<f64>,
    shifted_y_offsets: Vec<f64>,
    x_plan: AxisPlan,
    y_plan: AxisPlan,
    x_workspace: DpWorkspace,
    y_workspace: DpWorkspace,
    copy_spans: Vec<CopySpan>,
    gap_spans: Vec<GapFillSpan>,
    clean_xs: Vec<usize>,
    clean_ys: Vec<usize>,
    task_queue: Vec<AxisTask>,
    keyframes: KeyframeCache,
    cached_orbit: Option<ReferenceOrbit>,
    orbit_worker: OrbitWorker,
    palette: TrueColorPalette,
    config: MandelbrotConfig,
    solid_guess_range: usize,
    needs_full_reset: bool,
    has_valid_frame: bool,
    pending_iter_increase: bool,
    refine_next_row: usize,
    prev_ref_exhausted: bool,
    force_perturbation: bool,
    num_threads: usize,
}

impl ZoomEngine {
    pub fn new(
        width: usize,
        height: usize,
        config: MandelbrotConfig,
        palette: TrueColorPalette,
    ) -> Self {
        let width = width.max(1);
        let height = height.max(1);
        let pixel_count = width * height;
        let num_threads = std::thread::available_parallelism()
            .map(|n| n.get().clamp(1, 16))
            .unwrap_or(1);

        Self {
            width,
            height,
            curr_pixels: vec![0; pixel_count],
            prev_pixels: vec![0; pixel_count],
            prev_origin_x: BigFixed::zero(2),
            prev_origin_y: BigFixed::zero(2),
            prev_half_width: 1.0,
            prev_half_height: 1.0,
            prev_x_offsets: vec![0.0; width],
            prev_y_offsets: vec![0.0; height],
            shifted_x_offsets: vec![0.0; width],
            shifted_y_offsets: vec![0.0; height],
            x_plan: AxisPlan::with_len(width),
            y_plan: AxisPlan::with_len(height),
            x_workspace: DpWorkspace::default(),
            y_workspace: DpWorkspace::default(),
            copy_spans: Vec::with_capacity(width / 2 + 1),
            gap_spans: Vec::with_capacity(width / 2 + 1),
            clean_xs: Vec::with_capacity(width),
            clean_ys: Vec::with_capacity(height),
            task_queue: Vec::with_capacity(width + height),
            keyframes: KeyframeCache::new(),
            cached_orbit: None,
            orbit_worker: OrbitWorker::new(),
            palette,
            config,
            solid_guess_range: DEFAULT_SOLID_GUESS_RANGE,
            needs_full_reset: true,
            has_valid_frame: false,
            pending_iter_increase: false,
            refine_next_row: 0,
            prev_ref_exhausted: false,
            force_perturbation: false,
            num_threads,
        }
    }

    #[inline(always)]
    pub fn width(&self) -> usize {
        self.width
    }

    #[inline(always)]
    pub fn height(&self) -> usize {
        self.height
    }

    #[inline(always)]
    pub fn pixels(&self) -> &[TrueColor] {
        &self.curr_pixels
    }

    #[inline(always)]
    pub fn palette(&self) -> &TrueColorPalette {
        &self.palette
    }

    pub fn set_solid_guess_range(&mut self, range: usize) {
        self.solid_guess_range = range.clamp(1, 8);
    }

    /// Forces perturbation theory even on shallow zooms (useful for testing/verification).
    pub fn set_force_perturbation(&mut self, force: bool) {
        self.force_perturbation = force;
    }

    pub fn set_config(&mut self, config: MandelbrotConfig) {
        if self.config.max_iterations != config.max_iterations
            || self.config.bailout_radius_sq != config.bailout_radius_sq
        {
            self.needs_full_reset = true;
            self.pending_iter_increase = false;
            self.refine_next_row = 0;
            self.prev_ref_exhausted = false;
            self.keyframes.clear();
            self.cached_orbit = None;
            self.orbit_worker.cancel_in_flight();
        }
        self.config = config;
    }

    pub fn set_max_iterations(&mut self, max_iterations: u32) {
        let clamped = max_iterations.max(1);
        if self.config.max_iterations != clamped {
            self.config.max_iterations = clamped;
            self.needs_full_reset = true;
            self.pending_iter_increase = false;
            self.refine_next_row = 0;
            self.prev_ref_exhausted = false;
            self.keyframes.clear();
            self.orbit_worker.cancel_in_flight();
        }
    }

    /// Updates `max_iterations` without discarding cached pixels or resetting the frame.
    ///
    /// When increasing `max_iterations` on an existing frame, schedules a time-sliced
    /// interior refinement pass (`refine_interior_pixels`) so newly escaping interior
    /// pixels resolve seamlessly during continuous zooming without blockiness.
    pub fn update_max_iterations_smooth(&mut self, max_iterations: u32) {
        let clamped = max_iterations.max(1);
        let old = self.config.max_iterations;
        if clamped == old {
            return;
        }
        self.config.max_iterations = clamped;
        if self.has_valid_frame && clamped > old {
            self.pending_iter_increase = true;
            self.refine_next_row = 0;
        }
    }

    /// Returns true if background orbit calculation or time-sliced interior refinement is
    /// still in progress and the GUI should continue polling/redrawing.
    pub fn has_pending_work(&self) -> bool {
        self.orbit_worker.is_in_flight() || self.pending_iter_increase || self.prev_ref_exhausted
    }

    pub fn invalidate(&mut self) {
        self.needs_full_reset = true;
        self.has_valid_frame = false;
        self.pending_iter_increase = false;
        self.refine_next_row = 0;
        self.prev_ref_exhausted = false;
        self.keyframes.clear();
        self.cached_orbit = None;
        self.orbit_worker.cancel_in_flight();
    }

    pub fn resize(&mut self, width: usize, height: usize) {
        let width = width.max(1);
        let height = height.max(1);
        if self.width == width && self.height == height {
            return;
        }
        self.width = width;
        self.height = height;
        let pixel_count = width * height;
        self.curr_pixels.resize(pixel_count, 0);
        self.prev_pixels.resize(pixel_count, 0);
        self.prev_x_offsets.resize(width, 0.0);
        self.prev_y_offsets.resize(height, 0.0);
        self.shifted_x_offsets.resize(width, 0.0);
        self.shifted_y_offsets.resize(height, 0.0);
        self.x_plan.resize(width);
        self.y_plan.resize(height);
        self.keyframes.clear();
        self.needs_full_reset = true;
        self.has_valid_frame = false;
        self.pending_iter_increase = false;
        self.refine_next_row = 0;
        self.prev_ref_exhausted = false;
    }

    pub fn x_plan(&self) -> &AxisPlan {
        &self.x_plan
    }

    pub fn y_plan(&self) -> &AxisPlan {
        &self.y_plan
    }

    pub fn keyframe_count(&self) -> usize {
        self.keyframes.len()
    }

    /// Selects, extends, or dispatches a background reference orbit covering `rect`.
    ///
    /// During interactive zooming (`interactive == true`), if a usable cached orbit already
    /// exists, new computations and incremental extensions are offloaded to [`OrbitWorker`]
    /// so the UI thread never stalls.
    fn ensure_reference_orbit(&mut self, rect: &ComplexRect, interactive: bool) -> (f64, f64) {
        if let Some(new_orbit) = self.orbit_worker.try_recv() {
            self.cached_orbit = Some(new_orbit);
            self.prev_ref_exhausted = false;
        }

        let max_iter = self.config.max_iterations;
        let target_frac = rect.origin_x.frac_limbs().max(rect.origin_y.frac_limbs());
        let bailout_sq = self.config.bailout_radius_sq;
        let pert_scale = if rect.half_width < RESCALE_SPAN_THRESHOLD {
            rect.half_width.max(1e-260)
        } else {
            1.0
        };

        if let Some(ref mut orbit) = self.cached_orbit {
            let dx = orbit.c_re.sub_to_f64(&rect.origin_x);
            let dy = orbit.c_im.sub_to_f64(&rect.origin_y);
            let in_range = dx.abs() <= 1.5 * rect.half_width && dy.abs() <= 1.5 * rect.half_height;
            let good_prec = orbit.c_re.frac_limbs() >= target_frac;
            let good_iter = orbit.max_iterations >= max_iter;
            let survived = !orbit.escaped || !self.prev_ref_exhausted;

            if in_range && good_prec && good_iter && survived {
                return (dx, dy);
            }

            if interactive {
                if !self.orbit_worker.is_in_flight() {
                    if in_range && good_prec && !good_iter && !orbit.escaped {
                        let clone = orbit.clone_without_bla();
                        self.orbit_worker.submit_extend(clone, max_iter, bailout_sq);
                    } else if !in_range || !good_prec || !survived {
                        self.orbit_worker.submit_compute(
                            rect.origin_x.clone(),
                            rect.origin_y.clone(),
                            max_iter,
                            bailout_sq,
                        );
                    }
                }
                return (dx, dy);
            }

            // Non-interactive (settled) frame: extend unescaped orbit incrementally in place!
            if in_range && good_prec && !good_iter && !orbit.escaped {
                orbit.extend(max_iter, bailout_sq);
                return (dx, dy);
            }
        }

        // Compute synchronously (first entry into perturbation mode or settled frame).
        let (best_orbit, best_dx, best_dy) =
            compute_best_reference_orbit(rect, max_iter, bailout_sq, pert_scale, &self.palette);
        self.cached_orbit = Some(best_orbit);
        self.prev_ref_exhausted = false;
        (best_dx, best_dy)
    }

    fn save_frame_state(&mut self, rect: &ComplexRect) {
        self.prev_origin_x = rect.origin_x.clone();
        self.prev_origin_y = rect.origin_y.clone();
        self.prev_half_width = rect.half_width;
        self.prev_half_height = rect.half_height;
        self.prev_x_offsets.copy_from_slice(&self.x_plan.coords);
        self.prev_y_offsets.copy_from_slice(&self.y_plan.coords);
        self.has_valid_frame = true;
    }

    #[allow(clippy::too_many_arguments)]
    fn render_btrace_with_retry(
        &mut self,
        rect: &ComplexRect,
        use_perturbation: bool,
        use_periodicity: bool,
        periodicity_tolerance: f64,
        exact_center_y: bool,
        pert_scale: f64,
        start_dx: f64,
        start_dy: f64,
        recompute_first: bool,
        stats: &mut FrameStats,
    ) -> (usize, usize, usize) {
        let origin_x_f64 = rect.origin_x.to_f64();
        let origin_y_f64 = rect.origin_y.to_f64();
        let mut cur_dx = start_dx;
        let mut cur_dy = start_dy;
        let mut total_eval = 0usize;
        let mut last_fill = 0usize;
        let mut last_mirrored = 0usize;

        for attempt in 0..3 {
            if recompute_first || attempt > 0 {
                let new_cx = rect.origin_x.add_f64(cur_dx);
                let new_cy = rect.origin_y.add_f64(cur_dy);
                let deeper = ReferenceOrbit::compute(
                    &new_cx,
                    &new_cy,
                    self.config.max_iterations,
                    self.config.bailout_radius_sq,
                );
                stats.ref_orbit_len = deeper.len();
                self.cached_orbit = Some(deeper);
            }

            let orbit_escaped = self.cached_orbit.as_ref().map_or(false, |o| o.escaped);
            let tracker = ExhaustionTracker::new();
            let exhaustion_opt = (use_perturbation && orbit_escaped).then_some(&tracker);
            let evaluator = build_pixel_evaluator(
                use_perturbation,
                self.config,
                periodicity_tolerance,
                &self.palette,
                origin_x_f64,
                origin_y_f64,
                self.cached_orbit.as_ref(),
                cur_dx,
                cur_dy,
                pert_scale,
                exhaustion_opt,
            );

            let (ev, fill, mir) = render_boundary_trace(
                self.width,
                self.height,
                &self.x_plan.coords,
                &self.y_plan.coords,
                exact_center_y,
                &evaluator,
                use_periodicity,
                &mut self.curr_pixels,
            );
            total_eval += ev;
            last_fill = fill;
            last_mirrored = mir;

            if let Some((next_dx, next_dy)) = tracker.take() {
                if attempt < 2 {
                    cur_dx = next_dx;
                    cur_dy = next_dy;
                    continue;
                }
                self.prev_ref_exhausted = true;
            } else {
                self.prev_ref_exhausted = false;
            }
            break;
        }

        (total_eval, last_fill, last_mirrored)
    }

    /// Renders a frame for `rect`, reusing pixels whenever optimal.
    pub fn render_frame(&mut self, rect: ComplexRect, time_budget: Option<Duration>) -> FrameStats {
        let frame_start = Instant::now();
        let width = self.width;
        let height = self.height;

        let pixel_step = rect.pixel_step(width);
        let use_perturbation =
            self.force_perturbation || pixel_step < PERTURBATION_PIXEL_STEP_THRESHOLD;
        let use_periodicity = self.config.use_periodicity && !use_perturbation;
        let periodicity_tolerance = if use_periodicity { pixel_step } else { 0.0 };

        let mut stats = FrameStats {
            width,
            height,
            used_perturbation: use_perturbation,
            max_iterations: self.config.max_iterations,
            ..FrameStats::default()
        };

        // Ensure reference orbit is ready (or scheduled on background worker when interactive).
        let (ref_dx, ref_dy) = if use_perturbation {
            let off = self.ensure_reference_orbit(&rect, time_budget.is_some());
            stats.ref_orbit_len = self.cached_orbit.as_ref().map_or(0, |o| o.len());
            off
        } else {
            (0.0, 0.0)
        };

        let pert_scale = if rect.half_width < RESCALE_SPAN_THRESHOLD {
            rect.half_width.max(1e-260)
        } else {
            1.0
        };

        // Exact y = 0 symmetry check (standard Mandelbrot is symmetric across real axis).
        let origin_y_f64 = rect.origin_y.to_f64();
        let origin_x_f64 = rect.origin_x.to_f64();
        let y_sym_offset = if origin_y_f64.abs() <= rect.half_height * 2.0 {
            Some(-origin_y_f64)
        } else {
            None
        };
        let exact_center_y = origin_y_f64 == 0.0;

        // === FAST FULL-FRAME BOUNDARY TRACE ON INITIAL/RESET FRAMES ===
        // Boundary tracing takes ~4 ms at 800x600 (well under the 20 ms interactive budget),
        // so always use it on full resets instead of wiping to black and hitting timeout gaps.
        if self.needs_full_reset {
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

            let (total_eval, total_fill, total_mirrored) = self.render_btrace_with_retry(
                &rect,
                use_perturbation,
                use_periodicity,
                periodicity_tolerance,
                exact_center_y,
                pert_scale,
                ref_dx,
                ref_dy,
                false,
                &mut stats,
            );

            stats.pixels_evaluated = total_eval;
            stats.pixels_solid_guessed = total_fill;
            stats.rows_mirrored = total_mirrored;
            stats.rows_calculated = height - total_mirrored;
            stats.cols_calculated = width;
            stats.used_btrace = true;

            self.needs_full_reset = false;
            self.save_frame_state(&rect);
            self.keyframes.maybe_record(
                &rect,
                &self.x_plan.coords,
                &self.y_plan.coords,
                &self.curr_pixels,
                self.config.max_iterations,
            );
            return stats;
        }

        // Flip double buffers so previous frame becomes read-only source.
        core::mem::swap(&mut self.curr_pixels, &mut self.prev_pixels);

        if self.keyframes.try_restore(
            &rect,
            self.config.max_iterations,
            &mut self.prev_pixels,
            &mut self.prev_origin_x,
            &mut self.prev_origin_y,
            &mut self.prev_half_width,
            &mut self.prev_half_height,
            &mut self.prev_x_offsets,
            &mut self.prev_y_offsets,
        ) {
            stats.used_keyframe_cache = true;
        }

        // Express previous frame coordinates relative to the new frame's exact origin.
        let origin_shift_x = self.prev_origin_x.sub_to_f64(&rect.origin_x);
        let origin_shift_y = self.prev_origin_y.sub_to_f64(&rect.origin_y);
        for (dst, &src) in self
            .shifted_x_offsets
            .iter_mut()
            .zip(self.prev_x_offsets.iter())
        {
            *dst = src + origin_shift_x;
        }
        for (dst, &src) in self
            .shifted_y_offsets
            .iter_mut()
            .zip(self.prev_y_offsets.iter())
        {
            *dst = src + origin_shift_y;
        }

        // === STEP 1: PER-AXIS DYNAMIC PROGRAMMING ===
        let (_x_mode, mirrored_cols) = plan_axis_approximation(
            &self.shifted_x_offsets,
            &mut self.x_plan,
            -rect.half_width,
            rect.half_width,
            None,
            &mut self.x_workspace,
        );
        let (y_mode, mirrored_rows) = plan_axis_approximation(
            &self.shifted_y_offsets,
            &mut self.y_plan,
            -rect.half_height,
            rect.half_height,
            y_sym_offset,
            &mut self.y_workspace,
        );

        stats.rows_mirrored = mirrored_rows;
        stats.cols_mirrored = mirrored_cols;
        for i in 0..height {
            if self.y_plan.needs_calc[i] {
                stats.rows_calculated += 1;
            } else if self.y_plan.mirror_source[i] == NONE_SLOT {
                stats.rows_reused += 1;
            }
        }
        for i in 0..width {
            if self.x_plan.needs_calc[i] {
                stats.cols_calculated += 1;
            } else if self.x_plan.mirror_source[i] == NONE_SLOT {
                stats.cols_reused += 1;
            }
        }

        // === ZERO-COPY IDENTITY FAST PATH ===
        if self.has_valid_frame
            && !stats.used_keyframe_cache
            && !self.pending_iter_increase
            && !self.prev_ref_exhausted
            && stats.rows_calculated == 0
            && stats.cols_calculated == 0
            && mirrored_rows == 0
            && mirrored_cols == 0
            && (0..width).all(|x| self.x_plan.source_index[x] == x)
            && (0..height).all(|y| self.y_plan.source_index[y] == y)
        {
            core::mem::swap(&mut self.curr_pixels, &mut self.prev_pixels);
            stats.zero_copy = true;
            return stats;
        }

        // === STEP 2: COALESCED HORIZONTAL BLOCK COPY ===
        build_horizontal_copy_spans(&self.x_plan, &mut self.copy_spans);
        copy_reused_pixels(
            width,
            &self.prev_pixels,
            &mut self.curr_pixels,
            &self.y_plan,
            &self.copy_spans,
            self.num_threads,
        );

        // === STEP 3: EVALUATE NEW ROWS & COLUMNS (SIMD + MULTITHREADED) ===
        let orbit_escaped = self.cached_orbit.as_ref().map_or(false, |o| o.escaped);
        let tracker = ExhaustionTracker::new();
        let exhaustion_opt = if use_perturbation && orbit_escaped {
            Some(&tracker)
        } else {
            None
        };

        let evaluator = build_pixel_evaluator(
            use_perturbation,
            self.config,
            periodicity_tolerance,
            &self.palette,
            origin_x_f64,
            origin_y_f64,
            self.cached_orbit.as_ref(),
            ref_dx,
            ref_dy,
            pert_scale,
            exhaustion_opt,
        );

        let ctx = RenderPassCtx {
            width,
            height,
            guess_range: self.solid_guess_range,
            use_periodicity,
            max_iterations: self.config.max_iterations,
            num_threads: self.num_threads,
            evaluator: &evaluator,
        };
        let zoom_out_border_first = y_mode == InterpolationMode::ZoomOut;

        let lines_to_calc = stats.rows_calculated + stats.cols_calculated;
        stats.incomplete = if let Some(budget) = time_budget {
            let deadline = Instant::now() + budget;
            if lines_to_calc <= 120 {
                // Normal continuous zoom: use fast multithreaded row-major interleaved pass.
                calculate_interleaved(
                    ctx,
                    &mut self.curr_pixels,
                    &mut self.x_plan,
                    &mut self.y_plan,
                    &mut self.clean_xs,
                    &mut self.clean_ys,
                    zoom_out_border_first,
                    Some(deadline),
                    &mut stats,
                )
            } else {
                calculate_prioritized(
                    ctx,
                    &mut self.curr_pixels,
                    &mut self.x_plan,
                    &mut self.y_plan,
                    &mut self.task_queue,
                    &mut self.clean_xs,
                    &mut self.clean_ys,
                    deadline,
                    &mut stats,
                )
            }
        } else {
            calculate_interleaved(
                ctx,
                &mut self.curr_pixels,
                &mut self.x_plan,
                &mut self.y_plan,
                &mut self.clean_xs,
                &mut self.clean_ys,
                zoom_out_border_first,
                None,
                &mut stats,
            )
        };

        // === STEP 4: SYMMETRY MIRRORING ===
        if mirrored_rows > 0 {
            apply_row_symmetry(width, &mut self.curr_pixels, &mut self.y_plan);
        }
        if mirrored_cols > 0 {
            apply_column_symmetry(width, height, &mut self.curr_pixels, &mut self.x_plan);
        }

        // === STEP 4b: TIME-SLICED INTERIOR REFINEMENT AFTER ITERATION INCREASE ===
        let orbit_ready = !use_perturbation
            || self.cached_orbit.as_ref().map_or(false, |o| {
                o.max_iterations >= self.config.max_iterations || o.escaped
            });
        if self.pending_iter_increase && !stats.incomplete && orbit_ready {
            let row_deadline = if let Some(b) = time_budget {
                let frame_dl = frame_start + b;
                let now = Instant::now();
                if now + Duration::from_millis(2) < frame_dl {
                    Some(frame_dl.min(now + Duration::from_millis(6)))
                } else {
                    None
                }
            } else {
                None
            };
            if time_budget.is_none() || row_deadline.is_some() {
                self.refine_next_row = refine_interior_pixels(
                    ctx,
                    self.refine_next_row,
                    &self.x_plan.coords,
                    &self.y_plan.coords,
                    row_deadline,
                    &mut self.curr_pixels,
                    &mut stats,
                );
                if self.refine_next_row >= height {
                    self.pending_iter_increase = false;
                    self.refine_next_row = 0;
                }
            }
        }

        // === STEP 4c: PERTURBATION EXHAUSTION RECOVERY ===
        // On interactive frames, dispatch the deepest exhausted pixel to the background
        // orbit worker so the UI never freezes. On settled frames (`time_budget.is_none()`),
        // retry synchronously (up to 3 attempts) so the settled image is 100% glitch-free.
        if use_perturbation && !stats.incomplete {
            if let Some((ex_dx, ex_dy)) = tracker.take() {
                if time_budget.is_some() {
                    if !self.orbit_worker.is_in_flight() {
                        let new_cx = rect.origin_x.add_f64(ex_dx);
                        let new_cy = rect.origin_y.add_f64(ex_dy);
                        self.orbit_worker.submit_compute(
                            new_cx,
                            new_cy,
                            self.config.max_iterations,
                            self.config.bailout_radius_sq,
                        );
                    }
                    self.prev_ref_exhausted = true;
                } else {
                    let (ev, fill, mir) = self.render_btrace_with_retry(
                        &rect,
                        true,
                        false,
                        0.0,
                        exact_center_y,
                        pert_scale,
                        ex_dx,
                        ex_dy,
                        true,
                        &mut stats,
                    );
                    stats.pixels_evaluated += ev;
                    stats.pixels_solid_guessed += fill;
                    stats.rows_mirrored = mir;
                    stats.used_btrace = true;
                }
            } else {
                self.prev_ref_exhausted = false;
            }
        }

        // === STEP 5: GAP FILL ON INTERRUPTED FRAMES ===
        if stats.incomplete {
            fill_uncalculated_gaps(
                width,
                height,
                &mut self.curr_pixels,
                &mut self.x_plan,
                &mut self.y_plan,
                &mut self.gap_spans,
            );
        }

        // Save coordinates for next frame.
        self.save_frame_state(&rect);

        if !stats.incomplete {
            self.keyframes.maybe_record(
                &rect,
                &self.x_plan.coords,
                &self.y_plan.coords,
                &self.curr_pixels,
                self.config.max_iterations,
            );
        }

        stats
    }
}

#[allow(clippy::too_many_arguments)]
#[inline]
fn build_pixel_evaluator<'a>(
    use_perturbation: bool,
    config: MandelbrotConfig,
    periodicity_tolerance: f64,
    palette: &'a TrueColorPalette,
    origin_x: f64,
    origin_y: f64,
    orbit: Option<&'a ReferenceOrbit>,
    ref_dx: f64,
    ref_dy: f64,
    pert_scale: f64,
    exhaustion: Option<&'a ExhaustionTracker>,
) -> PixelEvaluator<'a> {
    if use_perturbation {
        if let Some(orbit) = orbit {
            return PixelEvaluator::Perturbation(PerturbationEvaluator {
                orbit,
                ref_offset_x: ref_dx,
                ref_offset_y: ref_dy,
                scale: pert_scale,
                max_iterations: config.max_iterations.max(1),
                bailout_sq: config.bailout_radius_sq.max(4.0),
                palette,
                exhaustion,
            });
        }
    }
    PixelEvaluator::Standard {
        evaluator: MandelbrotEvaluator::new(config, periodicity_tolerance, palette),
        origin_x,
        origin_y,
    }
}
