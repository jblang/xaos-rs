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
//
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/zoom.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/zoomd.h
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Core dynamic-programming fractal zooming engine ported from XaoS's `src/engine/zoom.cpp`
//! and `src/engine/zoomd.h`, enhanced with:
//!
//! - Structure-of-Arrays ([`AxisPlan`]) layout for cache-dense DP, copy-span, and neighbor scans
//! - Compact 8-byte DP nodes with inline retroactive-fresh bit flag
//! - O(1) clean-neighbor lookups and short-circuit cache-line-friendly solid guessing
//! - 4-wide SIMD-friendly lockstep pixel batching for both `f64` and perturbation theory
//! - Row-major multi-column sweeping to eliminate vertical framebuffer cache thrashing
//! - Persistent work-stealing [`WorkerPool`] eliminating per-pass OS thread spawns
//! - Tighter ±2 px DP reuse tolerance and adaptive solid guessing (exact pixels when fast)
//! - Continuous [`FractalSample`] zoom buffers for smooth coloring & live palette cycling
//! - Queue-based boundary tracing on full-screen initial/reset frames
//! - Zoom-out border-first ordering and a zoom-out keyframe snapshot cache
//! - Zero-copy identity fast path when the viewport has not moved
//! - Arbitrary-precision perturbation theory with Zhuoran rebasing, BLA skipping,
//!   and a background reference-orbit worker

use crate::time::{Duration, Instant};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

use crate::bigfixed::BigFixed;
use crate::btrace::{render_boundary_trace_parallel, BtraceScratch};
use crate::fractal::{
    ExhaustionTracker, FormulaEvaluator, FractalSpec, MandelbrotConfig,
    PerturbationEvaluator, PixelEvaluator, PlaneTransform, ReferenceOrbit,
};
use crate::palette::{
    ColoringSpec, FractalSample, OutColorMode, SampleAux, TrueColor, TrueColorPalette,
};
use crate::viewport::ComplexRect;

mod coloring;
mod cols;
mod cooperative;
mod dp;
mod keyframe;
mod limit;
mod orbit_worker;
mod refine;
mod rows;
mod scheduler;
mod transfer;
#[cfg_attr(target_arch = "wasm32", path = "serial_pool.rs")]
mod worker_pool;

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "serial_pool.rs"]
mod serial_pool_tests;

#[cfg(test)]
mod tests;

pub use dp::AxisPlan;

use coloring::Colorizer;
use dp::{plan_axis_approximation, DpWorkspace, InterpolationMode, NONE_SLOT};
use keyframe::KeyframeCache;
pub use limit::{escaping_points, find_iteration_limit};
use orbit_worker::{compute_best_reference_orbit, OrbitJob, OrbitWorker};
use refine::{refine_interior_pixels, Refinement};
use rows::calculate_aux_rows;
use scheduler::{calculate_interleaved, AxisMotion, SchedulerScratch};
use transfer::{
    apply_column_symmetry, apply_row_symmetry, build_horizontal_copy_spans, copy_reused,
    copy_reused_with_aux, fill_uncalculated_gaps, CopySpan, GapFillSpan,
};
pub use worker_pool::WorkerPool;

pub const DEFAULT_SOLID_GUESS_RANGE: usize = 3;

/// Switch automatically from standard `f64` to perturbation theory below this pixel step.
/// `1e-13` keeps 4-wide `f64` SIMD active 100x deeper while retaining ~225 ULPs/pixel of
/// safety margin at `|c| <= 2`.
pub const PERTURBATION_PIXEL_STEP_THRESHOLD: f64 = 1e-13;

/// How long a first picture that is drawn in steps may take to appear. It gets more time than later
/// steps, because nothing can be reused yet.
const COARSE_PICTURE_TIME: Duration = Duration::from_millis(40);

/// What ends a pass early: a flag that another thread sets, a point in time, or both.
#[derive(Clone, Copy, Default)]
pub(crate) struct Stop<'a> {
    pub flag: Option<&'a AtomicBool>,
    pub deadline: Option<Instant>,
}

impl Stop<'_> {
    pub fn is_set(&self) -> bool {
        self.flag.is_some_and(|flag| flag.load(Ordering::Relaxed))
            || self.deadline.is_some_and(|deadline| Instant::now() >= deadline)
    }
}

/// Longest time that a budgeted frame spends on a [`Refinement`].
const MAX_REFINE_TIME: Duration = Duration::from_millis(10);

/// The part of a budgeted frame that a [`Refinement`] gets if there are too many new lines to
/// finish. Otherwise areas would stay black until the view has been at rest for a while.
const REFINE_SHARE: u32 = 3;

/// Lightweight immutable per-pass rendering parameters shared across row, column, scheduler,
/// and interior-refinement helpers.
#[derive(Clone, Copy)]
pub(super) struct RenderPassCtx<'a> {
    pub width: usize,
    pub height: usize,
    pub guess_range: usize,
    pub use_periodicity: bool,
    pub need_dist_est: bool,
    pub pixel_step: f64,
    pub max_iterations: u32,
    pub pool: &'a WorkerPool,
    pub evaluator: &'a PixelEvaluator<'a>,
    pub stop: Stop<'a>,
    /// Ends a pass with a deadline as if it had passed.
    pub time_up: Option<&'a AtomicBool>,
}

impl<'a> RenderPassCtx<'a> {
    #[inline(always)]
    pub fn is_cancelled(&self) -> bool {
        self.stop.is_set()
    }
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
    pub effective_guess_range: usize,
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

/// What [`ZoomEngine::render_full_with_retry`] did. `evaluated` counts all attempts.
#[derive(Default)]
struct FullPass {
    evaluated: usize,
    filled: usize,
    mirrored_rows: usize,
    cancelled: bool,
}

/// Core real-time fractal zooming engine managing double-buffered truecolor frames,
/// arbitrary-precision coordinates, perturbation orbits, keyframes, SoA DP plans,
/// SIMD-batched solid guessing, multithreading, symmetry mirroring, and gap filling.
pub struct ZoomEngine {
    width: usize,
    height: usize,
    curr_samples: Vec<FractalSample>,
    prev_samples: Vec<FractalSample>,
    curr_aux: SampleAux,
    prev_aux: SampleAux,
    curr_pixels: Vec<TrueColor>,
    prev_pixels: Vec<TrueColor>,
    dirty_rows: Vec<bool>,
    dirty_cols: Vec<bool>,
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
    btrace_scratch: BtraceScratch,
    scheduler_scratch: SchedulerScratch,
    keyframes: KeyframeCache,
    cached_orbit: Option<ReferenceOrbit>,
    orbit_worker: OrbitWorker,
    worker_pool: WorkerPool,
    palette: TrueColorPalette,
    coloring: ColoringSpec,
    palette_phase: f32,
    pixels_dirty: bool,
    spec: FractalSpec,
    solid_guess_range: usize,
    adaptive_solid_guess: bool,
    ema_frame_ms: f64,
    needs_full_reset: bool,
    cooperative_reset: Option<cooperative::ResetProgress>,
    needs_settled_reset: bool,
    has_valid_frame: bool,
    pending_iter_increase: bool,
    refinement: Refinement,
    refine_slice: Option<Duration>,
    time_up: Option<Arc<AtomicBool>>,
    first_picture_limit: Option<Duration>,
    newer_view_waiting: Option<Arc<AtomicBool>>,
    gave_way: bool,
    /// The first picture stopped for a newer view. That one starts with a few lines, because
    /// drawing it completely would keep the next view waiting as well.
    start_coarse: bool,
    prev_ref_exhausted: bool,
    /// How often in a row a cooperative reset was drawn again for a longer orbit.
    orbit_retries: u8,
    prev_orbit_degraded: bool,
    force_perturbation: bool,
    exact_rotation_rad: f64,
    pixel_generation: u64,
    /// Lets a test cancel just before this attempt of `render_full_with_retry`.
    #[cfg(test)]
    cancel_before_attempt: Option<usize>,
}

impl ZoomEngine {
    pub fn new(
        width: usize,
        height: usize,
        config: MandelbrotConfig,
        palette: TrueColorPalette,
    ) -> Self {
        Self::with_spec(width, height, FractalSpec::from(config), palette)
    }

    pub fn with_spec(
        width: usize,
        height: usize,
        spec: FractalSpec,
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
            curr_samples: vec![FractalSample::default(); pixel_count],
            prev_samples: vec![FractalSample::default(); pixel_count],
            curr_aux: SampleAux::new(),
            prev_aux: SampleAux::new(),
            curr_pixels: vec![0; pixel_count],
            prev_pixels: vec![0; pixel_count],
            dirty_rows: vec![false; height],
            dirty_cols: vec![false; width],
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
            btrace_scratch: BtraceScratch::default(),
            scheduler_scratch: SchedulerScratch::default(),
            keyframes: KeyframeCache::new(),
            cached_orbit: None,
            orbit_worker: OrbitWorker::new(),
            worker_pool: WorkerPool::new(num_threads),
            palette,
            coloring: ColoringSpec::legacy_iter(),
            palette_phase: 0.0,
            pixels_dirty: false,
            spec,
            solid_guess_range: DEFAULT_SOLID_GUESS_RANGE,
            adaptive_solid_guess: true,
            ema_frame_ms: 0.0,
            needs_full_reset: true,
            cooperative_reset: None,
            needs_settled_reset: false,
            has_valid_frame: false,
            pending_iter_increase: false,
            refinement: Refinement::default(),
            refine_slice: None,
            time_up: None,
            first_picture_limit: None,
            newer_view_waiting: None,
            gave_way: false,
            start_coarse: false,
            prev_ref_exhausted: false,
            orbit_retries: 0,
            prev_orbit_degraded: false,
            force_perturbation: false,
            exact_rotation_rad: 0.0,
            pixel_generation: 0,
            #[cfg(test)]
            cancel_before_attempt: None,
        }
    }

    #[inline(always)]
    pub fn pixel_generation(&self) -> u64 {
        self.pixel_generation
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

    /// Whether the current sample buffers can be presented as a full image.
    /// A cooperative reset leaves this false until all of its rows are ready.
    #[inline]
    pub fn has_valid_frame(&self) -> bool {
        self.has_valid_frame
    }

    #[inline(always)]
    pub fn samples(&self) -> &[FractalSample] {
        &self.curr_samples
    }

    #[inline(always)]
    pub fn aux(&self) -> Option<&SampleAux> {
        self.curr_aux.is_active().then_some(&self.curr_aux)
    }

    #[inline(always)]
    pub fn worker_pool(&self) -> &WorkerPool {
        &self.worker_pool
    }

    /// Supersamples high-contrast boundary pixels (`Adaptive`) or the full frame
    /// (`Ssaa2x2` / `Ssaa4x4`) in linear RGB using the engine's active formula,
    /// perturbation orbit, exact rotation, palette, and coloring specification.
    ///
    /// `mask_buf` holds the `Adaptive` edge mask and is reused across frames. `cancel` is checked
    /// cooperatively, so shutdown and hard invalidations abort promptly instead of blocking
    /// across full-frame SSAA.
    pub fn supersample_pixels_with_mask(
        &self,
        rect: &ComplexRect,
        config: &crate::filters::AntialiasConfig,
        out_pixels: &mut [TrueColor],
        mask_buf: &mut Vec<u8>,
        cancel: Option<&AtomicBool>,
    ) -> crate::filters::AntialiasStats {
        use crate::filters::antialias::{average_linear_rgb, detect_contrast_edges, AntialiasStats};
        use crate::filters::AntialiasMode;

        let width = self.width;
        let height = self.height;
        let len = width * height;
        out_pixels[..len].copy_from_slice(&self.curr_pixels[..len]);
        if !config.enabled || len == 0 || cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
            return AntialiasStats {
                pixels_supersampled: 0,
                total_pixels: len,
            };
        }

        let adaptive = config.mode == AntialiasMode::Adaptive;
        let pixels_supersampled = if adaptive {
            detect_contrast_edges(
                width,
                height,
                &self.curr_samples,
                &self.curr_pixels,
                config.contrast_threshold,
                mask_buf,
                &self.worker_pool,
            )
        } else {
            len
        };
        if cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
            return AntialiasStats {
                pixels_supersampled: 0,
                total_pixels: len,
            };
        }

        let pixel_step = rect.pixel_step(width);
        let use_perturbation = self.uses_perturbation(rect);
        let (use_periodicity, periodicity_tolerance) =
            self.effective_periodicity(rect, width, height, use_perturbation);
        let pf = self.spec.perturb_formula();
        let is_julia = self.spec.mode.is_julia();
        let orbit_compatible = use_perturbation
            && pf.is_some()
            && self.cached_orbit.as_ref().is_some_and(|o| {
                let dx = o.c_re.sub_to_f64(&rect.origin_x);
                let dy = o.c_im.sub_to_f64(&rect.origin_y);
                let target_frac = rect.origin_x.frac_limbs().max(rect.origin_y.frac_limbs());
                let in_range = dx.abs() <= 3.0 * rect.half_width && dy.abs() <= 3.0 * rect.half_height;
                let good_prec = o.c_re.frac_limbs() >= target_frac;
                o.is_for(pf.as_ref().unwrap())
                    && o.is_julia == is_julia
                    && in_range
                    && good_prec
                    && (o.max_iterations >= self.spec.max_iterations
                        || (o.escaped && !self.prev_ref_exhausted))
            });
        let (ref_dx, ref_dy) = if orbit_compatible {
            let orbit = self.cached_orbit.as_ref().unwrap();
            (
                orbit.c_re.sub_to_f64(&rect.origin_x),
                orbit.c_im.sub_to_f64(&rect.origin_y),
            )
        } else {
            (0.0, 0.0)
        };
        let evaluator = build_pixel_evaluator(
            orbit_compatible,
            &self.spec,
            periodicity_tolerance,
            rect,
            self.cached_orbit.as_ref(),
            (ref_dx, ref_dy),
            None,
            self.exact_rotation_rad,
        );

        let colorizer = Colorizer::new(
            &self.palette,
            self.coloring,
            self.palette_phase,
            self.spec.max_iterations,
        );
        let need_aux = self.coloring.needs_aux();
        let need_de = self.coloring.needs_dist_est();
        let x_step = rect.width() / width as f64;
        let y_step = rect.height() / height as f64;
        let scale_match = (rect.half_width - self.prev_half_width).abs() <= rect.half_width * 1e-6
            && (rect.half_height - self.prev_half_height).abs() <= rect.half_height * 1e-6;
        let use_prev_offsets = self.has_valid_frame
            && scale_match
            && self.prev_x_offsets.len() == width
            && self.prev_y_offsets.len() == height;
        let (shift_x, shift_y) = if use_prev_offsets {
            origin_shift(
                &self.prev_origin_x,
                &self.prev_origin_y,
                rect,
                self.exact_rotation_rad,
            )
        } else {
            (0.0, 0.0)
        };
        let prev_x = &self.prev_x_offsets;
        let prev_y = &self.prev_y_offsets;
        let sub_n = match config.mode {
            AntialiasMode::Adaptive | AntialiasMode::Ssaa2x2 => 2usize,
            AntialiasMode::Ssaa4x4 => 4usize,
        };
        let mask_ro: &[u8] = mask_buf;

        self.worker_pool
            .par_chunks_mut(&mut out_pixels[..len], width, |y, row| {
                if cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
                    return;
                }
                let row_off = y * width;
                let base_dy = if use_prev_offsets {
                    prev_y[y] + shift_y
                } else {
                    -rect.half_height + y as f64 * y_step
                };
                let mut taps = [0u32; 16];
                for (x, out) in row.iter_mut().enumerate() {
                    if (x & 15) == 0 && cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
                        return;
                    }
                    if adaptive && mask_ro[row_off + x] == 0 {
                        continue;
                    }
                    let base_dx = if use_prev_offsets {
                        prev_x[x] + shift_x
                    } else {
                        -rect.half_width + x as f64 * x_step
                    };
                    let mut count = 0usize;
                    for sy in 0..sub_n {
                        let oy = ((sy as f64 + 0.5) / sub_n as f64 - 0.5) * y_step;
                        let dy = base_dy + oy;
                        for sx in 0..sub_n {
                            let ox = ((sx as f64 + 0.5) / sub_n as f64 - 0.5) * x_step;
                            let dx = base_dx + ox;
                            let (sample, aux_opt) = if need_de {
                                let (s, a) = evaluator.evaluate_sample_with_de(
                                    dx,
                                    dy,
                                    use_periodicity,
                                    pixel_step,
                                );
                                (s, Some(a))
                            } else if need_aux {
                                let (s, a) = evaluator.evaluate_sample_with_aux(
                                    dx,
                                    dy,
                                    use_periodicity,
                                );
                                (s, Some(a))
                            } else {
                                (evaluator.evaluate_sample(dx, dy, use_periodicity), None)
                            };
                            taps[count] = colorizer.color(sample, aux_opt);
                            count += 1;
                        }
                    }
                    *out = average_linear_rgb(&taps[..count]);
                }
            });

        AntialiasStats {
            pixels_supersampled,
            total_pixels: len,
        }
    }

    /// Sets exact analytic rotation (in radians) applied inside [`PixelEvaluator`] before
    /// formula/plane evaluation. Setting `0.0` restores the unrotated symmetry fast path.
    pub fn set_exact_rotation_rad(&mut self, angle_rad: f64) {
        let normalized = if angle_rad.is_finite() {
            angle_rad.rem_euclid(core::f64::consts::TAU)
        } else {
            0.0
        };
        let clamped = if normalized < 1e-9 || (core::f64::consts::TAU - normalized) < 1e-9 {
            0.0
        } else {
            normalized
        };
        if (self.exact_rotation_rad - clamped).abs() > 1e-9 {
            self.exact_rotation_rad = clamped;
            self.restart_frame();
            self.keyframes.clear();
        }
    }

    #[inline(always)]
    pub fn palette(&self) -> &TrueColorPalette {
        &self.palette
    }

    #[inline(always)]
    pub fn spec(&self) -> &FractalSpec {
        &self.spec
    }

    #[inline(always)]
    pub fn config(&self) -> MandelbrotConfig {
        self.spec.to_mandelbrot_config()
    }

    #[inline(always)]
    pub fn solid_guess_range(&self) -> usize {
        self.solid_guess_range
    }

    #[inline(always)]
    pub fn adaptive_solid_guess(&self) -> bool {
        self.adaptive_solid_guess
    }

    #[inline(always)]
    pub fn force_perturbation(&self) -> bool {
        self.force_perturbation
    }

    /// Sets a fixed solid-guess radius (`0` disables guessing) and turns off adaptive mode.
    pub fn set_solid_guess_range(&mut self, range: usize) {
        self.solid_guess_range = range.min(8);
        self.adaptive_solid_guess = false;
    }

    /// Enables or disables adaptive solid guessing (exact `range = 0` when frames are `< 5 ms`).
    pub fn set_adaptive_solid_guess(&mut self, enabled: bool) {
        self.adaptive_solid_guess = enabled;
    }

    #[inline(always)]
    pub fn smooth_coloring(&self) -> bool {
        self.coloring.out_mode == OutColorMode::Smooth
    }

    /// Toggles continuous smooth coloring and recolors the current framebuffer immediately.
    pub fn set_smooth_coloring(&mut self, smooth: bool) {
        let mut next = self.coloring;
        next.out_mode = if smooth {
            OutColorMode::Smooth
        } else {
            OutColorMode::Iter
        };
        self.set_coloring(next);
    }

    #[inline(always)]
    pub fn coloring(&self) -> ColoringSpec {
        self.coloring
    }

    /// Total heap bytes currently allocated for opt-in auxiliary coloring buffers
    /// across active double buffers and zoom-out keyframes (`0` when disabled).
    pub fn aux_allocated_bytes(&self) -> usize {
        self.curr_aux.allocated_bytes()
            + self.prev_aux.allocated_bytes()
            + self.keyframes.aux_allocated_bytes()
    }

    /// Updates the active exterior/interior/truecolor specification.
    ///
    /// Switching among compatible modes recolors immediately with zero fractal work.
    /// Enabling auxiliary coloring allocates [`SampleAux`] on demand and schedules a
    /// full frame pass; disabling it drops all auxiliary buffers immediately.
    pub fn set_coloring(&mut self, coloring: ColoringSpec) {
        self.set_coloring_inner(coloring, false);
    }

    /// Like [`Self::set_coloring`], deferring pixel resolution until the next `render_frame` call.
    pub fn set_coloring_deferred(&mut self, coloring: ColoringSpec) {
        self.set_coloring_inner(coloring, true);
    }

    fn set_coloring_inner(&mut self, coloring: ColoringSpec, defer_resolve: bool) {
        if self.coloring == coloring {
            return;
        }
        let old = self.coloring;
        self.coloring = coloring;

        let n = self.width * self.height;
        let mut need_reset = false;

        if !old.needs_aux() && coloring.needs_aux() {
            self.curr_aux.ensure_len_with_de(n, coloring.needs_dist_est());
            self.prev_aux.ensure_len_with_de(n, coloring.needs_dist_est());
            self.keyframes.clear();
            need_reset = true;
        } else if old.needs_aux() && !coloring.needs_aux() {
            self.curr_aux.deallocate();
            self.prev_aux.deallocate();
            self.keyframes.clear();
        } else if !old.needs_dist_est() && coloring.needs_dist_est() {
            self.curr_aux.ensure_len_with_de(n, true);
            self.prev_aux.ensure_len_with_de(n, true);
            self.keyframes.clear();
            need_reset = true;
        } else if old.needs_dist_est() && !coloring.needs_dist_est() {
            self.curr_aux.deallocate_dist_est();
            self.prev_aux.deallocate_dist_est();
            self.keyframes.clear();
        }

        if coloring.needs_aux() && !old.disables_periodicity() && coloring.disables_periodicity() {
            // Switching from solid interior (`Zero`) to an interior coloring mode requires
            // non-shortcut final orbit coordinates for interior pixels.
            self.keyframes.clear();
            need_reset = true;
        }

        if need_reset {
            self.restart_frame();
        } else if !defer_resolve && self.has_valid_frame && !self.needs_full_reset {
            self.resolve_pixels();
        } else {
            self.pixels_dirty = true;
        }
    }

    #[inline(always)]
    pub fn palette_phase(&self) -> f32 {
        self.palette_phase
    }

    /// Updates the live palette cycling phase and recolors immediately (zero fractal work).
    pub fn set_palette_phase(&mut self, phase: f32) {
        if self.palette_phase != phase {
            self.palette_phase = phase;
            if self.has_valid_frame && !self.needs_full_reset {
                self.resolve_pixels();
            } else {
                self.pixels_dirty = true;
            }
        }
    }

    /// Updates the palette cycling phase without recoloring immediately; the next
    /// `render_frame` call (including the zero-copy fast path) applies it once.
    pub fn set_palette_phase_deferred(&mut self, phase: f32) {
        if self.palette_phase != phase {
            self.palette_phase = phase;
            self.pixels_dirty = true;
        }
    }

    /// Replaces the active palette and recolors immediately (zero fractal work).
    pub fn set_palette(&mut self, palette: TrueColorPalette) {
        self.palette = palette;
        if self.has_valid_frame && !self.needs_full_reset {
            self.resolve_pixels();
        } else {
            self.pixels_dirty = true;
        }
    }

    /// Replaces the active palette without recoloring immediately; the next
    /// `render_frame` call (including the zero-copy fast path) applies it once.
    pub fn set_palette_deferred(&mut self, palette: TrueColorPalette) {
        self.palette = palette;
        self.pixels_dirty = true;
    }

    fn resolve_pixels(&mut self) {
        self.pixel_generation = self.pixel_generation.wrapping_add(1);
        Colorizer::new(
            &self.palette,
            self.coloring,
            self.palette_phase,
            self.spec.max_iterations,
        )
        .color_all(
            &self.curr_samples,
            &self.curr_aux,
            0,
            &mut self.curr_pixels,
            &self.worker_pool,
        );
        self.pixels_dirty = false;
    }

    fn choose_guess_range(&self, use_perturbation: bool) -> usize {
        if !self.adaptive_solid_guess || use_perturbation || self.spec.max_iterations > 1200 {
            return self.solid_guess_range;
        }
        if self.ema_frame_ms < 5.0 {
            0
        } else if self.ema_frame_ms < 12.0 {
            1
        } else {
            self.solid_guess_range
        }
    }

    /// Forces perturbation theory even on shallow zooms (useful for testing/verification).
    pub fn set_force_perturbation(&mut self, force: bool) {
        if self.force_perturbation != force && self.cooperative_reset.is_some() {
            self.invalidate();
        }
        self.force_perturbation = force;
    }

    pub fn set_spec(&mut self, spec: FractalSpec) {
        if spec.requires_full_reset_from(&self.spec) {
            self.forget_orbit_and_frames();
        }
        self.spec = spec;
    }

    pub fn set_config(&mut self, config: MandelbrotConfig) {
        if self.spec.max_iterations != config.max_iterations
            || self.spec.bailout_sq != config.bailout_radius_sq
        {
            self.forget_orbit_and_frames();
        }
        self.spec.max_iterations = config.max_iterations;
        self.spec.bailout_sq = config.bailout_radius_sq;
        self.spec.use_periodicity = config.use_periodicity;
    }

    pub fn set_max_iterations(&mut self, max_iterations: u32) {
        let clamped = max_iterations.max(1);
        if self.spec.max_iterations != clamped {
            self.spec.max_iterations = clamped;
            self.forget_frames();
            self.orbit_worker.cancel_in_flight();
        }
    }

    /// Updates `max_iterations` without discarding cached pixels or resetting the frame.
    ///
    /// When increasing `max_iterations` on an existing frame, schedules a time-sliced
    /// interior refinement pass ([`Refinement`]) so newly escaping interior
    /// pixels resolve seamlessly during continuous zooming without blockiness.
    ///
    /// Not for inside coloring modes, where the colors of all inside points depend on the limit.
    pub fn update_max_iterations_smooth(&mut self, max_iterations: u32) {
        let clamped = max_iterations.max(1);
        let old = self.spec.max_iterations;
        if clamped == old {
            return;
        }
        self.spec.max_iterations = clamped;
        self.cooperative_reset = None;
        if self.has_valid_frame && !self.needs_full_reset && clamped > old {
            self.pending_iter_increase = true;
            self.refinement = Refinement::default();
            self.worker_pool
                .par_chunks_mut(&mut self.curr_samples, 1 << 16, |_, samples| {
                    for s in samples.iter_mut().filter(|s| s.is_interior()) {
                        *s = FractalSample::unchecked_interior();
                    }
                });
        } else if self.has_valid_frame && !self.needs_full_reset && clamped < old {
            for s in &mut self.curr_samples {
                if !s.is_interior() && s.iter >= clamped {
                    *s = if s.is_unchecked() {
                        FractalSample::unchecked_interior()
                    } else {
                        FractalSample::interior()
                    };
                }
            }
            self.pixels_dirty = true;
        }
    }

    /// Finds the iteration limit that the last frame, a complete picture of `rect`, needs. Tries
    /// at most `doublings` higher limits up to `cap`. With `may_fall`, it can also return half the
    /// present limit, if almost no point needs more than a quarter.
    pub fn find_iteration_limit(
        &self,
        rect: &ComplexRect,
        cap: u32,
        doublings: usize,
        may_fall: bool,
    ) -> u32 {
        let limit = self.spec.max_iterations;
        if !self.has_valid_frame {
            return limit;
        }
        // A zoom would stutter if this took long, as it can with user formulas.
        let coarse = may_fall || self.worker_pool.num_threads() == 1;
        let columns = if coarse { 32 } else { 64 };
        let step = (self.width / columns).max(1);
        let (mut total, mut late, mut inside) = (0, 0, Vec::new());
        let mut unchecked = false;
        for y in (step / 2..self.height).step_by(step) {
            for x in (step / 2..self.width).step_by(step) {
                let sample = self.curr_samples[y * self.width + x];
                total += 1;
                if sample.is_interior() || sample.is_unchecked() {
                    unchecked |= sample.is_unchecked();
                    inside.push((self.x_plan.coords[x], self.y_plan.coords[y]));
                } else if sample.iter > limit / 4 {
                    late += 1;
                }
            }
        }

        let use_perturbation = self.uses_perturbation(rect);
        let (periodicity, tolerance) =
            self.effective_periodicity(rect, self.width, self.height, use_perturbation);
        // The reference orbit may be shorter than the limit that is tried. Points then start over
        // on it, which is exact enough to see whether they escape.
        let orbit = self.cached_orbit.as_ref();
        if use_perturbation && orbit.is_none() {
            return limit;
        }
        let offset = orbit.map_or((0.0, 0.0), |orbit| {
            (
                orbit.c_re.sub_to_f64(&rect.origin_x),
                orbit.c_im.sub_to_f64(&rect.origin_y),
            )
        });
        let escapes = |limit: u32, points: &[(f64, f64)]| {
            let mut spec = self.spec.clone();
            spec.max_iterations = limit;
            let evaluator = build_pixel_evaluator(
                use_perturbation, &spec, tolerance, rect, orbit, offset, None,
                self.exact_rotation_rad,
            );
            escaping_points(&evaluator, periodicity, points, &self.worker_pool)
        };
        if unchecked {
            // Points that escape below the present limit don't speak for a higher one.
            let mut escaped = escapes(limit, &inside).into_iter();
            inside.retain(|_| !escaped.next().unwrap_or(false));
        }
        let found = find_iteration_limit(limit, cap, doublings, total, inside, escapes);
        if may_fall && found == limit && late * 200 < total {
            limit / 2
        } else {
            found
        }
    }

    /// Lets an unbudgeted frame stop refining after `slice`, so that a caller can show it and
    /// react to input before the next one. [`Self::has_pending_work`] says whether rows are left.
    /// With `None`, the default, such a frame refines them all.
    pub fn set_refine_slice(&mut self, slice: Option<Duration>) {
        self.refine_slice = slice;
    }

    /// Lets a caller end the time of a frame early by setting the flag, both a budget and the slice
    /// of [`Self::set_refine_slice`]. Unlike a cancelled frame, it is still a picture to show, and
    /// the next one goes on from there.
    pub fn set_time_up_flag(&mut self, time_up: Option<Arc<AtomicBool>>) {
        self.time_up = time_up;
    }

    /// If a picture that can't reuse an earlier one takes longer than `limit`, draws it in steps
    /// instead. The frame then returns a coarse picture and counts as incomplete. Frames with a
    /// budget add the rest. With `None`, the default, every such picture is drawn completely.
    pub fn set_first_picture_limit(&mut self, limit: Option<Duration>) {
        self.first_picture_limit = limit;
    }

    /// Lets a caller that wants another view stop an unbudgeted frame while it draws the whole
    /// picture again. The engine then goes back to the picture it had, so that the other view can
    /// reuse it, and draws this one again at the next unbudgeted frame. If it had none, the next
    /// frame with a budget draws what it can in that time. The flag must also be set whenever the
    /// frame is cancelled.
    pub fn set_newer_view_flag(&mut self, waiting: Option<Arc<AtomicBool>>) {
        self.newer_view_waiting = waiting;
    }

    /// Whether the last frame stopped for a newer view and has nothing new to show.
    pub fn gave_way(&self) -> bool {
        self.gave_way
    }

    /// Returns true if background orbit calculation or time-sliced interior refinement is
    /// still in progress and the GUI should continue polling/redrawing.
    pub fn has_pending_work(&self) -> bool {
        self.cooperative_reset.is_some()
            || self.orbit_worker.is_in_flight()
            || self.needs_better_frame()
    }

    /// Whether the last frame has pixels that a later pass should improve, because the iteration
    /// limit rose or the reference orbit was too short or too far away.
    fn needs_better_frame(&self) -> bool {
        self.pending_iter_increase
            || self.prev_ref_exhausted
            || self.prev_orbit_degraded
            || self.needs_settled_reset
    }

    /// Makes the next pass draw every pixel again.
    fn drop_frame(&mut self) {
        self.needs_full_reset = true;
        self.cooperative_reset = None;
        self.has_valid_frame = false;
    }

    /// Drops the frame, and with it the refinement that was running on it.
    fn restart_frame(&mut self) {
        self.drop_frame();
        self.start_coarse = false;
        self.pending_iter_increase = false;
        self.refinement = Refinement::default();
    }

    /// Restarts and drops everything known about earlier frames. The reference orbit stays.
    fn forget_frames(&mut self) {
        self.restart_frame();
        self.needs_settled_reset = false;
        self.prev_ref_exhausted = false;
        self.prev_orbit_degraded = false;
        self.ema_frame_ms = 0.0;
        self.keyframes.clear();
    }

    fn forget_orbit_and_frames(&mut self) {
        self.forget_frames();
        self.cached_orbit = None;
        self.orbit_worker.cancel_in_flight();
    }

    /// Call when the reference orbit was replaced or isn't needed anymore. If the last frame
    /// suffered from it, it is drawn again by the next frame without a budget, which may be this one.
    fn redraw_after_weak_orbit(&mut self) {
        if self.prev_ref_exhausted || self.prev_orbit_degraded {
            self.needs_settled_reset = true;
        }
        self.prev_ref_exhausted = false;
        self.prev_orbit_degraded = false;
    }

    /// Call when a view doesn't need a reference orbit. Nobody would collect one that is still being
    /// calculated, so the engine would report pending work forever.
    fn leave_perturbation(&mut self) {
        self.orbit_worker.cancel_in_flight();
        self.redraw_after_weak_orbit();
    }

    /// Keeps a finished frame for jumping back out. Only call it when the view doesn't move, because
    /// copying a 4K picture takes longer than a frame of a zoom has.
    fn record_keyframe(&mut self, rect: &ComplexRect, incomplete: bool) {
        if !incomplete && !self.needs_better_frame() {
            self.keyframes.maybe_record(
                rect,
                &self.x_plan.coords,
                &self.y_plan.coords,
                &self.curr_samples,
                &self.curr_aux,
                self.spec.max_iterations,
            );
        }
    }

    /// Updates the average frame time.
    fn finish_frame(&mut self, started: Instant) {
        let elapsed_ms = started.elapsed().as_secs_f64() * 1000.0;
        self.ema_frame_ms = if self.ema_frame_ms == 0.0 {
            elapsed_ms
        } else {
            self.ema_frame_ms * 0.75 + elapsed_ms * 0.25
        };
    }

    pub fn invalidate(&mut self) {
        self.pixel_generation = self.pixel_generation.wrapping_add(1);
        self.forget_orbit_and_frames();
    }

    pub fn resize(&mut self, width: usize, height: usize) {
        let width = width.max(1);
        let height = height.max(1);
        if self.width == width && self.height == height {
            return;
        }
        self.pixel_generation = self.pixel_generation.wrapping_add(1);
        self.width = width;
        self.height = height;
        let pixel_count = width * height;
        self.curr_samples
            .resize(pixel_count, FractalSample::default());
        self.prev_samples
            .resize(pixel_count, FractalSample::default());
        if self.coloring.needs_aux() {
            let need_de = self.coloring.needs_dist_est();
            self.curr_aux.ensure_len_with_de(pixel_count, need_de);
            self.prev_aux.ensure_len_with_de(pixel_count, need_de);
        } else {
            self.curr_aux.deallocate();
            self.prev_aux.deallocate();
        }
        self.curr_pixels.resize(pixel_count, 0);
        self.prev_pixels.resize(pixel_count, 0);
        self.dirty_rows.resize(height, false);
        self.dirty_cols.resize(width, false);
        self.prev_x_offsets.resize(width, 0.0);
        self.prev_y_offsets.resize(height, 0.0);
        self.shifted_x_offsets.resize(width, 0.0);
        self.shifted_y_offsets.resize(height, 0.0);
        self.x_plan.resize(width);
        self.y_plan.resize(height);
        self.forget_frames();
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
    ///
    /// Returns `None` if `give_way` was set while a settled frame calculated an orbit. The old one
    /// is still there then.
    fn ensure_reference_orbit(
        &mut self,
        rect: &ComplexRect,
        interactive: bool,
        give_way: Option<&AtomicBool>,
    ) -> Option<(f64, f64)> {
        if let Some(new_orbit) = self.orbit_worker.try_recv() {
            self.cooperative_reset = None;
            self.cached_orbit = Some(new_orbit);
            self.redraw_after_weak_orbit();
        }

        let max_iter = self.spec.max_iterations;
        let target_frac = rect.origin_x.frac_limbs().max(rect.origin_y.frac_limbs());
        let bailout_sq = self.spec.bailout_sq;
        let pf = self.spec.perturb_formula()
            .unwrap_or_default();
        let is_julia = self.spec.mode.is_julia();

        if let Some(ref mut orbit) = self.cached_orbit {
            let dx = orbit.c_re.sub_to_f64(&rect.origin_x);
            let dy = orbit.c_im.sub_to_f64(&rect.origin_y);
            let same_kind = orbit.is_for(&pf) && orbit.is_julia == is_julia;
            let in_range =
                same_kind && dx.abs() <= 3.0 * rect.half_width && dy.abs() <= 3.0 * rect.half_height;
            let good_prec = orbit.c_re.frac_limbs() >= target_frac;
            let good_iter = orbit.max_iterations >= max_iter;
            let survived = !orbit.escaped || !self.prev_ref_exhausted;

            if in_range && good_prec && good_iter && survived {
                self.prev_orbit_degraded = false;
                return Some((dx, dy));
            }

            if interactive {
                if !same_kind
                    || !good_prec
                    || dx.abs() > 16.0 * rect.half_width
                    || dy.abs() > 16.0 * rect.half_height
                {
                    self.prev_orbit_degraded = true;
                }
                if !self.orbit_worker.is_in_flight() {
                    if in_range && good_prec && !good_iter && !orbit.escaped {
                        let clone = orbit.clone_without_bla();
                        self.orbit_worker.submit(OrbitJob::Extend {
                            orbit: Box::new(clone),
                            max_iterations: max_iter,
                            bailout_sq,
                        });
                    } else if !in_range || !good_prec || !survived {
                        self.orbit_worker.submit(OrbitJob::ComputeBest {
                            formula: pf,
                            mode: self.spec.mode.clone(),
                            rect: Box::new(rect.clone()),
                            max_iterations: max_iter,
                            bailout_sq,
                            rotation_rad: self.exact_rotation_rad,
                        });
                    }
                }
                return Some((dx, dy));
            }

            // Non-interactive (settled) frame: cancel stale async job before sync extension.
            if in_range && good_prec && !good_iter && !orbit.escaped {
                self.orbit_worker.cancel_in_flight();
                if let Some(orbit) = self.cached_orbit.as_mut() {
                    if !orbit.extend_cancellable(max_iter, bailout_sq, give_way) {
                        return None;
                    }
                }
                self.redraw_after_weak_orbit();
                return Some((dx, dy));
            }
        }

        // Compute synchronously (first entry into perturbation mode or settled frame).
        self.orbit_worker.cancel_in_flight();
        let (best_orbit, best_dx, best_dy) = compute_best_reference_orbit(
            pf,
            &self.spec.mode,
            rect,
            max_iter,
            bailout_sq,
            self.exact_rotation_rad,
            give_way,
        )?;
        self.cached_orbit = Some(best_orbit);
        self.redraw_after_weak_orbit();
        Some((best_dx, best_dy))
    }

    /// Asks for the orbit of the pixel that needed most of it, unless another is on its way.
    fn request_deeper_orbit(&mut self, rect: &ComplexRect, (dx, dy): (f64, f64)) {
        if !self.orbit_worker.is_in_flight() {
            self.orbit_worker.submit(OrbitJob::Compute {
                formula: self.spec.perturb_formula().unwrap_or_default(),
                mode: self.spec.mode.clone(),
                c_re: rect.origin_x.add_f64(dx),
                c_im: rect.origin_y.add_f64(dy),
                max_iterations: self.spec.max_iterations,
                bailout_sq: self.spec.bailout_sq,
            });
        }
        self.prev_ref_exhausted = true;
    }

    fn swap_sample_buffers(&mut self) {
        core::mem::swap(&mut self.curr_samples, &mut self.prev_samples);
        core::mem::swap(&mut self.curr_aux, &mut self.prev_aux);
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

    /// Calculates every pixel, by tracing boundaries or, if the coloring needs auxiliary data
    /// or the formula has islands that tracing would fill over, one by one. If the reference
    /// orbit was too short for a pixel, starts over with an orbit at that pixel, up to twice.
    /// The last picture stands, whether that was enough or not.
    /// With `recompute_first`, the first orbit is replaced too.
    #[allow(clippy::too_many_arguments)]
    fn render_full_with_retry(
        &mut self,
        rect: &ComplexRect,
        use_perturbation: bool,
        use_periodicity: bool,
        periodicity_tolerance: f64,
        exact_center_y: bool,
        mut orbit_offset: (f64, f64),
        recompute_first: bool,
        stop: Stop<'_>,
        stats: &mut FrameStats,
    ) -> FullPass {
        let (width, height) = (self.width, self.height);
        let mut pass = FullPass::default();

        for attempt in 0..3 {
            #[cfg(test)]
            if self.cancel_before_attempt == Some(attempt) {
                stop.flag
                    .expect("the test passes a flag")
                    .store(true, Ordering::Relaxed);
            }
            if recompute_first || attempt > 0 {
                self.orbit_worker.cancel_in_flight();
                let Some(deeper) = ReferenceOrbit::compute_for_formula(
                    self.spec.perturb_formula().unwrap_or_default(),
                    &self.spec.mode,
                    &rect.origin_x.add_f64(orbit_offset.0),
                    &rect.origin_y.add_f64(orbit_offset.1),
                    self.spec.max_iterations,
                    self.spec.bailout_sq,
                    stop.flag,
                ) else {
                    pass.cancelled = true;
                    break;
                };
                stats.ref_orbit_len = deeper.len();
                self.cached_orbit = Some(deeper);
            }

            let orbit_escaped = self.cached_orbit.as_ref().is_some_and(|o| o.escaped);
            let tracker = ExhaustionTracker::new();
            let evaluator = build_pixel_evaluator(
                use_perturbation,
                &self.spec,
                periodicity_tolerance,
                rect,
                self.cached_orbit.as_ref(),
                orbit_offset,
                (use_perturbation && orbit_escaped).then_some(&tracker),
                self.exact_rotation_rad,
            );

            if self.coloring.needs_aux() {
                let ctx = RenderPassCtx {
                    width,
                    height,
                    guess_range: 0,
                    use_periodicity,
                    need_dist_est: self.coloring.needs_dist_est(),
                    pixel_step: rect.pixel_step(width),
                    max_iterations: self.spec.max_iterations,
                    pool: &self.worker_pool,
                    evaluator: &evaluator,
                    stop,
                    time_up: None,
                };
                let all_columns: Vec<usize> = (0..width).collect();
                calculate_aux_rows(
                    ctx,
                    0..height,
                    |_| !ctx.is_cancelled(),
                    &all_columns,
                    &self.x_plan.coords,
                    &self.y_plan.coords,
                    &mut self.curr_samples,
                    &mut self.curr_aux,
                );
                pass.evaluated += width * height;
                pass.cancelled = stop.is_set();
            } else if !self.spec.supports_btrace() {
                let (evaluated, mirrored, cancelled) = calculate_all_rows(
                    width,
                    height,
                    &self.x_plan.coords,
                    &self.y_plan.coords,
                    exact_center_y,
                    &evaluator,
                    use_periodicity,
                    &mut self.curr_samples,
                    &self.worker_pool,
                    stop,
                );
                pass.evaluated += evaluated;
                pass.mirrored_rows = mirrored;
                pass.cancelled = cancelled;
            } else {
                let (evaluated, filled, mirrored, cancelled) = render_boundary_trace_parallel(
                    width,
                    height,
                    &self.x_plan.coords,
                    &self.y_plan.coords,
                    exact_center_y,
                    &evaluator,
                    use_periodicity,
                    &mut self.curr_samples,
                    &mut self.btrace_scratch,
                    &self.worker_pool,
                    stop,
                );
                pass.evaluated += evaluated;
                pass.filled = filled;
                pass.mirrored_rows = mirrored;
                pass.cancelled = cancelled;
            }
            if pass.cancelled {
                break;
            }

            match tracker.take() {
                Some(offset) if attempt < 2 => orbit_offset = offset,
                _ => {
                    // If a pixel still needs a longer orbit, another redraw of this view would
                    // end the same way, so keep the picture. A later view tries again.
                    self.prev_ref_exhausted = false;
                    break;
                }
            }
        }

        pass
    }

    /// Whether a view is too deep for `f64`, or perturbation was asked for.
    fn uses_perturbation(&self, rect: &ComplexRect) -> bool {
        self.spec.supports_perturbation()
            && (self.force_perturbation
                || rect.pixel_step(self.width) < PERTURBATION_PIXEL_STEP_THRESHOLD)
    }

    fn effective_periodicity(
        &self,
        rect: &ComplexRect,
        width: usize,
        height: usize,
        use_perturbation: bool,
    ) -> (bool, f64) {
        if !self.spec.use_periodicity
            || !self.spec.meta().has_periodicity
            || use_perturbation
            || self.coloring.disables_periodicity()
        {
            return (false, 0.0);
        }
        // User formulas look for exact repetition, which is safe everywhere.
        if self.spec.formula.as_user().is_some() {
            return (true, 0.0);
        }
        if self.spec.mode.is_julia() {
            return (false, 0.0);
        }
        let pixel_step = rect.pixel_step(width);
        if self.spec.plane == PlaneTransform::Mu {
            return (true, pixel_step);
        }

        let xstep = rect.width() / width.max(1) as f64;
        let ystep = rect.height() / height.max(1) as f64;
        let ox = rect.origin_x.to_f64();
        let oy = rect.origin_y.to_f64();
        let (sin_a, cos_a) = if self.exact_rotation_rad != 0.0 {
            self.exact_rotation_rad.sin_cos()
        } else {
            (0.0, 1.0)
        };
        let to_world = |dx: f64, dy: f64| -> (f64, f64) {
            if self.exact_rotation_rad != 0.0 {
                (ox + dx * cos_a + dy * sin_a, oy - dx * sin_a + dy * cos_a)
            } else {
                (ox + dx, oy + dy)
            }
        };

        let mut min_step = pixel_step;
        let mut found = false;
        for iy in 0..5 {
            let gy = -rect.half_height + rect.height() * (iy as f64 + 0.5) / 5.0;
            for ix in 0..5 {
                let gx = -rect.half_width + rect.width() * (ix as f64 + 0.5) / 5.0;
                let (wx0, wy0) = to_world(gx, gy);
                let Some((px0, py0)) = self.spec.plane.apply(wx0, wy0) else {
                    continue;
                };
                let (wxh, wyh) = to_world(gx + xstep, gy);
                if let Some((pxh, pyh)) = self.spec.plane.apply(wxh, wyh) {
                    let d = (pxh - px0).hypot(pyh - py0);
                    if d.is_finite() && d > 0.0 {
                        min_step = min_step.min(d);
                        found = true;
                    }
                }
                let (wxv, wyv) = to_world(gx, gy + ystep);
                if let Some((pxv, pyv)) = self.spec.plane.apply(wxv, wyv) {
                    let d = (pxv - px0).hypot(pyv - py0);
                    if d.is_finite() && d > 0.0 {
                        min_step = min_step.min(d);
                        found = true;
                    }
                }
            }
        }

        if found && min_step.is_finite() && min_step > 0.0 {
            (true, min_step)
        } else {
            (false, 0.0)
        }
    }

    /// Renders a frame for `rect`, reusing pixels whenever optimal.
    pub fn render_frame(&mut self, rect: ComplexRect, time_budget: Option<Duration>) -> FrameStats {
        self.render_frame_cancellable(rect, time_budget, None)
    }

    /// Renders a frame for `rect` with cooperative mid-frame cancellation (`cancel`).
    pub fn render_frame_cancellable(
        &mut self,
        rect: ComplexRect,
        time_budget: Option<Duration>,
        cancel: Option<&AtomicBool>,
    ) -> FrameStats {
        // This entry point owns its entire pass; a prior cooperative reset cannot
        // be resumed after it has replaced the sample buffers.
        self.cooperative_reset = None;
        self.gave_way = false;
        let frame_start = Instant::now();
        let time_up = self.time_up.clone();
        let width = self.width;
        let height = self.height;

        let aux_active = self.coloring.needs_aux();
        let need_de = self.coloring.needs_dist_est();
        if aux_active
            && (self.curr_aux.len() != width * height || self.curr_aux.has_dist_est() != need_de)
        {
            self.curr_aux.ensure_len_with_de(width * height, need_de);
            self.prev_aux.ensure_len_with_de(width * height, need_de);
        }

        let pixel_step = rect.pixel_step(width);
        let use_perturbation = self.uses_perturbation(&rect);
        let (use_periodicity, periodicity_tolerance) =
            self.effective_periodicity(&rect, width, height, use_perturbation);

        let mut stats = FrameStats {
            width,
            height,
            used_perturbation: use_perturbation,
            max_iterations: self.spec.max_iterations,
            ..FrameStats::default()
        };

        if cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
            stats.incomplete = true;
            return stats;
        }

        // Ensure reference orbit is ready (or scheduled on background worker when interactive).
        let waiting = self
            .newer_view_waiting
            .clone()
            .filter(|_| time_budget.is_none());
        let has_picture = self.has_valid_frame && !self.needs_full_reset;
        let newer_view = waiting.clone().filter(|_| has_picture);
        let (ref_dx, ref_dy) = if use_perturbation {
            let give_way = newer_view.as_deref().filter(|_| self.cached_orbit.is_some());
            let Some(off) = self.ensure_reference_orbit(&rect, time_budget.is_some(), give_way)
            else {
                self.gave_way = true;
                stats.incomplete = true;
                return stats;
            };
            stats.ref_orbit_len = self.cached_orbit.as_ref().map_or(0, |o| o.len());
            off
        } else {
            self.leave_perturbation();
            (0.0, 0.0)
        };
        let mut keeps_old_picture = false;
        if time_budget.is_none() && self.needs_settled_reset {
            keeps_old_picture = newer_view.is_some();
            self.drop_frame();
            self.needs_settled_reset = false;
        }

        // Declarative geometric symmetry rules from FractalSpec.
        // Disabled whenever auxiliary coloring or exact analytic rotation is active because
        // signed `(z_re, z_im)` and rotated axes break axis-aligned symmetry mirroring.
        let sym = self.spec.symmetry();
        let sym_disabled = aux_active || self.exact_rotation_rad != 0.0;
        let x_sym_offset = if sym_disabled {
            None
        } else {
            sym.col_mirror_offset(&rect)
        };
        let y_sym_offset = if sym_disabled {
            None
        } else {
            sym.row_mirror_offset(&rect)
        };
        let exact_center_y = if sym_disabled {
            false
        } else {
            sym.btrace_exact_y_symmetry(&rect)
        };

        // === FAST FULL-FRAME RESET (BOUNDARY TRACE OR PARALLEL 4-WIDE SIMD) ===
        let starts_coarse = self.needs_full_reset && self.start_coarse && time_budget.is_some();
        if self.needs_full_reset && !starts_coarse {
            // Until this picture is complete, the old one stays in the other buffer. Its
            // coordinates and colors are replaced at the end.
            let stop = if keeps_old_picture {
                self.swap_sample_buffers();
                Stop {
                    flag: newer_view.as_deref(),
                    deadline: None,
                }
            } else {
                Stop {
                    flag: waiting.as_deref().or(cancel),
                    deadline: self.first_picture_limit.map(|limit| Instant::now() + limit),
                }
            };
            self.x_plan
                .start_over(-rect.half_width, rect.width() / width as f64);
            self.y_plan
                .start_over(-rect.half_height, rect.height() / height as f64);

            let reset_cancelled;
            if aux_active || self.spec.supports_btrace() {
                let pass = self.render_full_with_retry(
                    &rect,
                    use_perturbation,
                    use_periodicity,
                    periodicity_tolerance,
                    exact_center_y,
                    (ref_dx, ref_dy),
                    false,
                    stop,
                    &mut stats,
                );
                stats.pixels_evaluated = pass.evaluated;
                stats.pixels_solid_guessed = pass.filled;
                stats.rows_mirrored = pass.mirrored_rows;
                stats.rows_calculated = height - pass.mirrored_rows;
                stats.cols_calculated = width;
                stats.used_btrace = !aux_active;
                reset_cancelled = pass.cancelled;
            } else {
                let evaluator = build_pixel_evaluator(
                    use_perturbation,
                    &self.spec,
                    periodicity_tolerance,
                    &rect,
                    self.cached_orbit.as_ref(),
                    (ref_dx, ref_dy),
                    None,
                    self.exact_rotation_rad,
                );
                let (evaluated, mirrored, cancelled) = calculate_all_rows(
                    width,
                    height,
                    &self.x_plan.coords,
                    &self.y_plan.coords,
                    exact_center_y,
                    &evaluator,
                    use_periodicity,
                    &mut self.curr_samples,
                    &self.worker_pool,
                    stop,
                );
                reset_cancelled = cancelled;
                stats.pixels_evaluated = evaluated;
                stats.pixels_solid_guessed = 0;
                stats.rows_mirrored = mirrored;
                stats.rows_calculated = height - mirrored;
                stats.cols_calculated = width;
                stats.used_btrace = false;
            }

            if reset_cancelled {
                self.drop_frame();
                stats.incomplete = true;
                if !cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
                    self.gave_way = true;
                    if keeps_old_picture {
                        self.swap_sample_buffers();
                        self.needs_full_reset = false;
                        self.has_valid_frame = true;
                        self.needs_settled_reset = true;
                    } else {
                        self.start_coarse = true;
                        if !waiting.is_some_and(|w| w.load(Ordering::Relaxed)) {
                            // It took too long, but nobody waits for another view.
                            return self.render_frame_cancellable(
                                rect,
                                Some(COARSE_PICTURE_TIME),
                                cancel,
                            );
                        }
                    }
                }
                return stats;
            }
            self.start_coarse = false;
            self.needs_full_reset = false;
            self.needs_settled_reset = false;
            self.save_frame_state(&rect);
            self.resolve_pixels();
            self.record_keyframe(&rect, stats.incomplete);
            self.finish_frame(frame_start);
            return stats;
        }

        let at_rest = self.has_valid_frame
            && rect.half_width == self.prev_half_width
            && rect.half_height == self.prev_half_height
            && rect.origin_x.sub_to_f64(&self.prev_origin_x) == 0.0
            && rect.origin_y.sub_to_f64(&self.prev_origin_y) == 0.0;

        // Flip double buffers so previous frame becomes read-only source.
        core::mem::swap(&mut self.curr_samples, &mut self.prev_samples);
        if aux_active {
            core::mem::swap(&mut self.curr_aux, &mut self.prev_aux);
        }

        if !starts_coarse && self.keyframes.try_restore(
            &rect,
            self.spec.max_iterations,
            self.exact_rotation_rad,
            &mut self.prev_samples,
            &mut self.prev_aux,
            &mut self.prev_origin_x,
            &mut self.prev_origin_y,
            &mut self.prev_half_width,
            &mut self.prev_half_height,
            &mut self.prev_x_offsets,
            &mut self.prev_y_offsets,
        ) {
            stats.used_keyframe_cache = true;
        }

        // Express previous frame coordinates relative to the new frame's exact origin
        // (rotated into screen axes when exact analytic rotation is active).
        let (shift_x, shift_y) = origin_shift(
            &self.prev_origin_x,
            &self.prev_origin_y,
            &rect,
            self.exact_rotation_rad,
        );
        for (dst, &src) in self
            .shifted_x_offsets
            .iter_mut()
            .zip(self.prev_x_offsets.iter())
        {
            *dst = src + shift_x;
        }
        for (dst, &src) in self
            .shifted_y_offsets
            .iter_mut()
            .zip(self.prev_y_offsets.iter())
        {
            *dst = src + shift_y;
        }

        // === STEP 1: PER-AXIS DYNAMIC PROGRAMMING ===
        let (y_mode, mirrored_rows, mirrored_cols);
        if starts_coarse {
            for (plan, half, size) in [
                (&mut self.x_plan, rect.half_width, width),
                (&mut self.y_plan, rect.half_height, height),
            ] {
                plan.start_over(-half, 2.0 * half / size as f64);
                plan.needs_calc.fill(true);
                plan.needs_pixels.fill(true);
            }
            (y_mode, mirrored_rows, mirrored_cols) = (InterpolationMode::ZoomIn, 0, 0);
        } else {
            (_, mirrored_cols) = plan_axis_approximation(
                &self.shifted_x_offsets,
                &mut self.x_plan,
                -rect.half_width,
                rect.half_width,
                x_sym_offset,
                &mut self.x_workspace,
            );
            (y_mode, mirrored_rows) = plan_axis_approximation(
                &self.shifted_y_offsets,
                &mut self.y_plan,
                -rect.half_height,
                rect.half_height,
                y_sym_offset,
                &mut self.y_workspace,
            );
        }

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
            && !self.needs_better_frame()
            && stats.rows_calculated == 0
            && stats.cols_calculated == 0
            && mirrored_rows == 0
            && mirrored_cols == 0
            && (0..width).all(|x| self.x_plan.source_index[x] == x)
            && (0..height).all(|y| self.y_plan.source_index[y] == y)
        {
            core::mem::swap(&mut self.curr_samples, &mut self.prev_samples);
            if aux_active {
                core::mem::swap(&mut self.curr_aux, &mut self.prev_aux);
            }
            if self.pixels_dirty {
                self.resolve_pixels();
            }
            // The frame may have been finished while the view still moved.
            self.record_keyframe(&rect, false);
            stats.zero_copy = true;
            return stats;
        }

        // === STEP 2: COALESCED HORIZONTAL BLOCK COPY ===
        build_horizontal_copy_spans(&self.x_plan, &mut self.copy_spans);
        // For single-LUT discrete coloring at zero phase, sequential parallel resolve_pixels()
        // is faster than span-copying prev_pixels -> curr_pixels across 4K rows. Smooth,
        // phase-cycled, and non-fast-path coloring save 3-5 ms/frame via incremental reuse.
        let colorizer = Colorizer::new(
            &self.palette,
            self.coloring,
            self.palette_phase,
            self.spec.max_iterations,
        );
        let mut incremental_pixels = self.has_valid_frame
            && !self.pixels_dirty
            && !stats.used_keyframe_cache
            && !self.copy_spans.is_empty()
            && !colorizer.is_lookup()
            && !(aux_active && self.coloring.needs_dist_est())
            && !self.y_plan.needs_calc.iter().all(|&d| d)
            && !self.x_plan.needs_calc.iter().all(|&d| d);
        if incremental_pixels {
            core::mem::swap(&mut self.curr_pixels, &mut self.prev_pixels);
            self.dirty_rows.copy_from_slice(&self.y_plan.needs_calc);
            self.dirty_cols.copy_from_slice(&self.x_plan.needs_calc);
        }
        let de_scale = if aux_active && self.curr_aux.has_dist_est() && self.prev_aux.has_dist_est()
        {
            (self.prev_half_width / rect.half_width.max(1e-300)) as f32
        } else {
            1.0
        };
        if self.curr_aux.is_active() && self.prev_aux.is_active() {
            copy_reused_with_aux(
                width,
                &self.prev_samples,
                &mut self.curr_samples,
                &self.prev_aux,
                &mut self.curr_aux,
                de_scale,
                &self.y_plan,
                &self.copy_spans,
                &self.worker_pool,
            );
        } else {
            copy_reused(
                width,
                &self.prev_samples,
                &mut self.curr_samples,
                &self.y_plan,
                &self.copy_spans,
                &self.worker_pool,
            );
        }
        if incremental_pixels {
            copy_reused(
                width,
                &self.prev_pixels,
                &mut self.curr_pixels,
                &self.y_plan,
                &self.copy_spans,
                &self.worker_pool,
            );
        }

        // === STEP 3: EVALUATE NEW ROWS & COLUMNS (SIMD + MULTITHREADED) ===
        let orbit_escaped = self.cached_orbit.as_ref().is_some_and(|o| o.escaped);
        let tracker = ExhaustionTracker::new();
        let exhaustion_opt = if use_perturbation && orbit_escaped {
            Some(&tracker)
        } else {
            None
        };

        let evaluator = build_pixel_evaluator(
            use_perturbation,
            &self.spec,
            periodicity_tolerance,
            &rect,
            self.cached_orbit.as_ref(),
            (ref_dx, ref_dy),
            exhaustion_opt,
            self.exact_rotation_rad,
        );

        let effective_guess_range = if aux_active {
            0
        } else {
            self.choose_guess_range(use_perturbation)
        };
        stats.effective_guess_range = effective_guess_range;
        let ctx = RenderPassCtx {
            width,
            height,
            guess_range: effective_guess_range,
            use_periodicity,
            need_dist_est: need_de,
            pixel_step,
            max_iterations: self.spec.max_iterations,
            pool: &self.worker_pool,
            evaluator: &evaluator,
            stop: Stop {
                flag: cancel,
                deadline: None,
            },
            time_up: time_up.as_deref(),
        };
        // There is no old view that this one could have moved from.
        let motion = |old_center, zoom| AxisMotion {
            old_center: if starts_coarse { 0.0 } else { old_center },
            zoom: if starts_coarse { 1.0 } else { zoom },
        };
        let orbit_ready = !use_perturbation
            || self
                .cached_orbit
                .as_ref()
                .is_some_and(|o| o.max_iterations >= self.spec.max_iterations || o.escaped);
        let refines = self.pending_iter_increase && orbit_ready;
        let deadline = time_budget.map(|budget| {
            let reserved = if refines { budget / REFINE_SHARE } else { Duration::ZERO };
            Instant::now() + budget - reserved
        });
        stats.incomplete = calculate_interleaved(
            ctx,
            &mut self.curr_samples,
            &mut self.curr_aux,
            &mut self.x_plan,
            &mut self.y_plan,
            &mut self.clean_xs,
            &mut self.clean_ys,
            y_mode == InterpolationMode::ZoomOut,
            motion(shift_x, self.prev_half_width / rect.half_width),
            motion(shift_y, self.prev_half_height / rect.half_height),
            deadline,
            &mut self.scheduler_scratch,
            &mut stats,
        );

        if stats.incomplete && cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
            self.drop_frame();
            return stats;
        }

        if incremental_pixels {
            colorizer.color_new_lines(
                &self.curr_samples,
                &self.curr_aux,
                &self.dirty_rows,
                &self.dirty_cols,
                &self.y_plan.needs_pixels,
                &self.x_plan.needs_pixels,
                &mut self.curr_pixels,
                &self.worker_pool,
            );
        }

        // === STEP 4: SYMMETRY MIRRORING ===
        // Mirroring copies no aux data, because active aux coloring turns symmetry off above.
        debug_assert!(!aux_active || (mirrored_rows == 0 && mirrored_cols == 0));
        if mirrored_rows > 0 {
            apply_row_symmetry(
                width,
                &mut self.curr_samples,
                incremental_pixels.then_some(self.curr_pixels.as_mut_slice()),
                &mut self.y_plan,
            );
        }
        if mirrored_cols > 0 {
            apply_column_symmetry(
                width,
                height,
                &mut self.curr_samples,
                incremental_pixels.then_some(self.curr_pixels.as_mut_slice()),
                &mut self.x_plan,
            );
        }

        // === STEP 4b: GAP FILL ON INTERRUPTED FRAMES ===
        if stats.incomplete
            && !fill_uncalculated_gaps(
                width,
                height,
                &mut self.curr_samples,
                &mut self.curr_aux,
                incremental_pixels.then_some(self.curr_pixels.as_mut_slice()),
                &mut self.x_plan,
                &mut self.y_plan,
                &mut self.gap_spans,
                &self.worker_pool,
            )
        {
            self.drop_frame();
            return stats;
        }

        // === STEP 4c: TIME-SLICED INTERIOR REFINEMENT AFTER ITERATION INCREASE ===
        if refines {
            let row_deadline = if let Some(budget) = time_budget.filter(|_| stats.incomplete) {
                // From now on, because the last lines often take longer than planned.
                Some(Instant::now() + budget / REFINE_SHARE)
            } else if at_rest && time_budget.is_some() {
                // Nothing else needs the time, and each frame must get some rows done.
                Some(Instant::now() + MAX_REFINE_TIME)
            } else if let Some(b) = time_budget {
                let frame_dl = frame_start + b;
                let cap = frame_dl.min(frame_start + MAX_REFINE_TIME);
                let now = Instant::now();
                if now + Duration::from_millis(2) < cap {
                    Some(cap)
                } else {
                    None
                }
            } else {
                self.refine_slice.map(|slice| Instant::now() + slice)
            };
            if time_budget.is_none() || row_deadline.is_some() {
                if !at_rest {
                    self.refinement.view_moved();
                }
                let stop = Stop {
                    flag: ctx.time_up.filter(|_| row_deadline.is_some()),
                    deadline: row_deadline,
                };
                self.pending_iter_increase = !self.refinement.run(
                    ctx,
                    (&self.x_plan.coords, &self.y_plan.coords),
                    stop,
                    &mut self.curr_samples,
                    &mut self.curr_aux,
                    &colorizer,
                    incremental_pixels.then_some(self.curr_pixels.as_mut_slice()),
                    &mut stats,
                );
            }
        }

        // === STEP 4d: PERTURBATION EXHAUSTION RECOVERY ===
        // On interactive frames, dispatch the deepest exhausted pixel to the background
        // orbit worker even if the frame hit its time budget so heavy/Retina frames never
        // stay starved on a shallow orbit. On settled frames (`time_budget.is_none()`),
        // retry synchronously (up to 3 attempts) so the settled image is 100% glitch-free.
        if use_perturbation {
            if time_budget.is_some() {
                if let Some(deepest) = tracker.take() {
                    self.request_deeper_orbit(&rect, deepest);
                } else if !stats.incomplete {
                    self.prev_ref_exhausted = false;
                }
            } else if !stats.incomplete {
                if let Some((ex_dx, ex_dy)) = tracker.take() {
                    // This frame is good enough to show and to zoom from, so keep it as well.
                    if newer_view.is_some() {
                        self.swap_sample_buffers();
                    }
                    let pass = self.render_full_with_retry(
                        &rect,
                        true,
                        false,
                        0.0,
                        exact_center_y,
                        (ex_dx, ex_dy),
                        true,
                        Stop {
                            flag: newer_view.as_deref().or(cancel),
                            deadline: None,
                        },
                        &mut stats,
                    );
                    stats.pixels_evaluated += pass.evaluated;
                    if pass.cancelled {
                        if newer_view.is_none() || cancel.is_some_and(|c| c.load(Ordering::Relaxed))
                        {
                            self.drop_frame();
                            stats.incomplete = true;
                            return stats;
                        }
                        self.swap_sample_buffers();
                        self.needs_settled_reset = true;
                    } else {
                        incremental_pixels = false;
                        stats.pixels_solid_guessed += pass.filled;
                        stats.rows_mirrored = pass.mirrored_rows;
                        stats.used_btrace = !aux_active && self.spec.supports_btrace();
                    }
                } else {
                    self.prev_ref_exhausted = false;
                }
            }
        }

        // Save coordinates for next frame and resolve samples to packed RGB.
        self.needs_full_reset = false;
        self.start_coarse = false;
        self.save_frame_state(&rect);
        if incremental_pixels {
            self.pixel_generation = self.pixel_generation.wrapping_add(1);
            self.pixels_dirty = false;
        } else {
            self.resolve_pixels();
        }

        if at_rest || time_budget.is_none() {
            self.record_keyframe(&rect, stats.incomplete);
        }
        self.finish_frame(frame_start);

        stats
    }
}

/// Calculates every pixel, in parallel rows. With `symmetric_y`, the rows below the real axis
/// are copies of those above it.
///
/// Returns `(pixels_evaluated, rows_mirrored, cancelled)`.
#[allow(clippy::too_many_arguments)]
fn calculate_all_rows(
    width: usize,
    height: usize,
    x_offsets: &[f64],
    y_offsets: &[f64],
    symmetric_y: bool,
    evaluator: &PixelEvaluator<'_>,
    use_periodicity: bool,
    samples: &mut [FractalSample],
    pool: &WorkerPool,
    stop: Stop<'_>,
) -> (usize, usize, bool) {
    let calc_rows = if symmetric_y && height >= 4 {
        height / 2 + 1
    } else {
        height
    };
    let hit_cancel = AtomicBool::new(false);
    pool.par_chunks_mut(&mut samples[..calc_rows * width], width, |y, row| {
        if stop.is_set() {
            hit_cancel.store(true, Ordering::Relaxed);
            return;
        }
        evaluator.evaluate_row(
            width,
            |x| x_offsets[x],
            y_offsets[y],
            use_periodicity,
            |x, s| row[x] = s,
        );
    });
    // Match `btrace.rs`: `y_offsets[dst_y] == -y_offsets[height - dst_y]`.
    for dst_y in calc_rows..height {
        let src = (height - dst_y) * width;
        samples.copy_within(src..src + width, dst_y * width);
    }
    (
        calc_rows * width,
        height - calc_rows,
        hit_cancel.into_inner(),
    )
}

/// How far an older origin lies from that of `rect`, along the axes of the screen.
fn origin_shift(x: &BigFixed, y: &BigFixed, rect: &ComplexRect, rotation_rad: f64) -> (f64, f64) {
    let (dx, dy) = (x.sub_to_f64(&rect.origin_x), y.sub_to_f64(&rect.origin_y));
    if rotation_rad == 0.0 {
        return (dx, dy);
    }
    let (sin_a, cos_a) = rotation_rad.sin_cos();
    (dx * cos_a - dy * sin_a, dx * sin_a + dy * cos_a)
}

/// Uses `orbit`, which lies at `orbit_offset` from the center of `rect`, only for perturbation.
#[allow(clippy::too_many_arguments)]
#[inline]
fn build_pixel_evaluator<'a>(
    use_perturbation: bool,
    spec: &'a FractalSpec,
    periodicity_tolerance: f64,
    rect: &ComplexRect,
    orbit: Option<&'a ReferenceOrbit>,
    orbit_offset: (f64, f64),
    exhaustion: Option<&'a ExhaustionTracker>,
    exact_rotation_rad: f64,
) -> PixelEvaluator<'a> {
    let base = match orbit {
        Some(orbit) if use_perturbation => {
            PixelEvaluator::perturbation(PerturbationEvaluator::new(
                orbit,
                orbit_offset.0,
                orbit_offset.1,
                spec.max_iterations,
                spec.bailout_sq,
                exhaustion,
            ))
        }
        _ => PixelEvaluator::standard(
            FormulaEvaluator::from_spec(spec, periodicity_tolerance),
            rect.origin_x.to_f64(),
            rect.origin_y.to_f64(),
            spec.plane,
        ),
    };
    if exact_rotation_rad != 0.0 {
        base.rotated(exact_rotation_rad)
    } else {
        base
    }
}
