// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/zoom.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/zoomd.h
// The original says:
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// Thanks to everyone who worked on XaoS. See CREDITS.md.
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
//! - Arbitrary-precision perturbation theory with Zhuoran rebasing, rescaling, BLA skipping,
//!   and a background reference-orbit worker

use crate::time::{Duration, Instant};
use std::sync::atomic::{AtomicBool, Ordering};

use crate::bigfixed::BigFixed;
use crate::btrace::{render_boundary_trace_parallel, BtraceScratch};
use crate::fractal::{
    ExhaustionTracker, FormulaEvaluator, FractalSpec, MandelbrotConfig, PerturbFormula,
    PerturbationEvaluator, PixelEvaluator, PlaneTransform, ReferenceOrbit,
};
use crate::palette::{
    color_sample, palette_continuous, ColoringSpec, FractalSample, InColorMode, OutColorMode,
    SampleAux, TrueColor, TrueColorPalette,
};
use crate::viewport::ComplexRect;

mod cols;
mod cooperative;
mod dp;
mod keyframe;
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

use dp::{plan_axis_approximation, DpWorkspace, InterpolationMode, NONE_SLOT};
use keyframe::KeyframeCache;
use orbit_worker::{compute_best_reference_orbit, OrbitWorker};
use refine::refine_interior_pixels;
use scheduler::{calculate_interleaved, SchedulerScratch};
use transfer::{
    apply_column_symmetry, apply_row_symmetry, build_horizontal_copy_spans, copy_reused_samples,
    fill_uncalculated_gaps, CopySpan, GapFillSpan,
};
pub use worker_pool::WorkerPool;

pub const DEFAULT_SOLID_GUESS_RANGE: usize = 3;

/// Switch automatically from standard `f64` to perturbation theory below this pixel step.
/// `1e-13` keeps 4-wide `f64` SIMD active 100x deeper while retaining ~225 ULPs/pixel of
/// safety margin at `|c| <= 2`.
pub const PERTURBATION_PIXEL_STEP_THRESHOLD: f64 = 1e-13;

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
    pub need_dist_est: bool,
    pub pixel_step: f64,
    pub max_iterations: u32,
    pub pool: &'a WorkerPool,
    pub evaluator: &'a PixelEvaluator<'a>,
    pub cancel: Option<&'a AtomicBool>,
}

impl<'a> RenderPassCtx<'a> {
    #[inline(always)]
    pub fn is_cancelled(&self) -> bool {
        self.cancel.is_some_and(|c| c.load(Ordering::Relaxed))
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
    refine_next_row: usize,
    prev_ref_exhausted: bool,
    prev_orbit_degraded: bool,
    force_perturbation: bool,
    exact_rotation_rad: f64,
    pixel_generation: u64,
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
            refine_next_row: 0,
            prev_ref_exhausted: false,
            prev_orbit_degraded: false,
            force_perturbation: false,
            exact_rotation_rad: 0.0,
            pixel_generation: 0,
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
    pub fn supersample_pixels(
        &self,
        rect: &ComplexRect,
        config: &crate::filters::AntialiasConfig,
        out_pixels: &mut [TrueColor],
    ) -> crate::filters::AntialiasStats {
        self.supersample_pixels_cancellable(rect, config, out_pixels, None)
    }

    /// Like [`Self::supersample_pixels`], checking `cancel` cooperatively so shutdown
    /// and hard invalidations abort promptly instead of blocking across full-frame SSAA.
    pub fn supersample_pixels_cancellable(
        &self,
        rect: &ComplexRect,
        config: &crate::filters::AntialiasConfig,
        out_pixels: &mut [TrueColor],
        cancel: Option<&AtomicBool>,
    ) -> crate::filters::AntialiasStats {
        let mut mask = Vec::new();
        self.supersample_pixels_with_mask(rect, config, out_pixels, &mut mask, cancel)
    }

    /// Like [`Self::supersample_pixels_cancellable`], reusing `mask_buf` for the Adaptive AA
    /// edge mask across frames.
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
        let use_perturbation = self.spec.supports_perturbation()
            && (self.force_perturbation || pixel_step < PERTURBATION_PIXEL_STEP_THRESHOLD);
        let (use_periodicity, periodicity_tolerance) =
            self.effective_periodicity(rect, width, height, use_perturbation);
        let pert_scale = if rect.half_width < RESCALE_SPAN_THRESHOLD {
            rect.half_width.max(1e-260)
        } else {
            1.0
        };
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
                o.formula == pf.unwrap()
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
            rect.origin_x.to_f64(),
            rect.origin_y.to_f64(),
            self.cached_orbit.as_ref(),
            ref_dx,
            ref_dy,
            pert_scale,
            None,
            self.exact_rotation_rad,
        );

        let palette = &self.palette;
        let coloring = self.coloring;
        let need_aux = coloring.needs_aux();
        let need_de = coloring.needs_dist_est();
        let max_iter = self.spec.max_iterations;
        let wrapped_phase = self.palette_phase.rem_euclid(palette.cycle_len() as f32);
        let x_step = rect.width() / width as f64;
        let y_step = rect.height() / height as f64;
        let scale_match = (rect.half_width - self.prev_half_width).abs() <= rect.half_width * 1e-6
            && (rect.half_height - self.prev_half_height).abs() <= rect.half_height * 1e-6;
        let use_prev_offsets = self.has_valid_frame
            && scale_match
            && self.prev_x_offsets.len() == width
            && self.prev_y_offsets.len() == height;
        let (shift_x, shift_y) = if use_prev_offsets {
            let ox = self.prev_origin_x.sub_to_f64(&rect.origin_x);
            let oy = self.prev_origin_y.sub_to_f64(&rect.origin_y);
            if self.exact_rotation_rad != 0.0 {
                let (sin_a, cos_a) = self.exact_rotation_rad.sin_cos();
                (ox * cos_a - oy * sin_a, ox * sin_a + oy * cos_a)
            } else {
                (ox, oy)
            }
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
                            taps[count] = if coloring.is_fast_path() {
                                palette.color_of_prewrapped(
                                    sample,
                                    coloring.out_mode == OutColorMode::Smooth,
                                    wrapped_phase,
                                )
                            } else {
                                color_sample(
                                    palette,
                                    sample,
                                    aux_opt,
                                    &coloring,
                                    max_iter,
                                    wrapped_phase,
                                )
                            };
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

    #[inline(always)]
    pub fn exact_rotation_rad(&self) -> f64 {
        self.exact_rotation_rad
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
            self.needs_full_reset = true;
            self.cooperative_reset = None;
            self.has_valid_frame = false;
            self.pending_iter_increase = false;
            self.refine_next_row = 0;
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
        let mut need_recolor = false;

        if !old.needs_aux() && coloring.needs_aux() {
            self.curr_aux.ensure_len_with_de(n, coloring.needs_dist_est());
            self.prev_aux.ensure_len_with_de(n, coloring.needs_dist_est());
            self.keyframes.clear();
            need_reset = true;
        } else if old.needs_aux() && !coloring.needs_aux() {
            self.curr_aux.deallocate();
            self.prev_aux.deallocate();
            self.keyframes.clear();
            need_recolor = true;
        } else if !old.needs_dist_est() && coloring.needs_dist_est() {
            self.curr_aux.ensure_len_with_de(n, true);
            self.prev_aux.ensure_len_with_de(n, true);
            self.keyframes.clear();
            need_reset = true;
        } else if old.needs_dist_est() && !coloring.needs_dist_est() {
            self.curr_aux.deallocate_dist_est();
            self.prev_aux.deallocate_dist_est();
            self.keyframes.clear();
            need_recolor = true;
        }

        if coloring.needs_aux() && !old.disables_periodicity() && coloring.disables_periodicity() {
            // Switching from solid interior (`Zero`) to an interior coloring mode requires
            // non-shortcut final orbit coordinates for interior pixels.
            self.keyframes.clear();
            need_reset = true;
        }

        if need_reset {
            self.needs_full_reset = true;
            self.cooperative_reset = None;
            self.has_valid_frame = false;
            self.pending_iter_increase = false;
            self.refine_next_row = 0;
        } else if !defer_resolve
            && (need_recolor || self.has_valid_frame)
            && self.has_valid_frame
            && !self.needs_full_reset
        {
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
        let samples = &self.curr_samples;
        let palette = &self.palette;
        let coloring = self.coloring;
        let wrapped_phase = self.palette_phase.rem_euclid(palette.cycle_len() as f32);
        let total = self.curr_pixels.len();

        if coloring.is_fast_path() {
            let smooth = coloring.out_mode == OutColorMode::Smooth;
            let discrete_zero_phase = !smooth && wrapped_phase == 0.0;
            let color_slice = |dst: &mut [TrueColor], src: &[FractalSample]| {
                if discrete_zero_phase {
                    for (out, &sample) in dst.iter_mut().zip(src.iter()) {
                        *out = if sample.is_interior() {
                            palette.interior()
                        } else {
                            palette.exterior(sample.iter)
                        };
                    }
                } else {
                    for (out, &sample) in dst.iter_mut().zip(src.iter()) {
                        *out = palette.color_of_prewrapped(sample, smooth, wrapped_phase);
                    }
                }
            };

            if self.worker_pool.num_threads() > 1 && total >= 100_000 {
                let chunk = (total / self.worker_pool.num_threads()).max(16_384);
                self.worker_pool
                    .par_chunks_mut(&mut self.curr_pixels, chunk, |chunk_idx, dst| {
                        let base = chunk_idx * chunk;
                        color_slice(dst, &samples[base..base + dst.len()]);
                    });
            } else {
                color_slice(&mut self.curr_pixels, samples);
            }
            self.pixels_dirty = false;
            return;
        }

        let aux = &self.curr_aux;
        let aux_active = aux.is_active();
        let max_iterations = self.spec.max_iterations;

        if aux_active && coloring.in_mode == InColorMode::Zero && !coloring.de_shading {
            match coloring.out_mode {
                OutColorMode::IterPlusImag => {
                    let zim_slice = &aux.z_im;
                    let cycle = palette.cycle_len() as f64;
                    let color_slice = |dst: &mut [TrueColor], base: usize| {
                        for (i, out) in dst.iter_mut().enumerate() {
                            let idx = base + i;
                            let sample = samples[idx];
                            *out = if sample.is_interior() {
                                palette.interior()
                            } else {
                                let term = zim_slice[idx] as f64;
                                let pos = if term.is_finite() {
                                    (palette.fast_mod_cycle(sample.iter) as f64 + term)
                                        .rem_euclid(cycle) as f32
                                } else {
                                    palette.fast_mod_cycle(sample.iter) as f32
                                };
                                palette_continuous(palette, pos, wrapped_phase)
                            };
                        }
                    };
                    if self.worker_pool.num_threads() > 1 && total >= 100_000 {
                        let chunk = (total / self.worker_pool.num_threads()).max(16_384);
                        self.worker_pool
                            .par_chunks_mut(&mut self.curr_pixels, chunk, |chunk_idx, dst| {
                                color_slice(dst, chunk_idx * chunk);
                            });
                    } else {
                        color_slice(&mut self.curr_pixels, 0);
                    }
                    self.pixels_dirty = false;
                    return;
                }
                OutColorMode::IterPlusReal => {
                    let zre_slice = &aux.z_re;
                    let cycle = palette.cycle_len() as f64;
                    let color_slice = |dst: &mut [TrueColor], base: usize| {
                        for (i, out) in dst.iter_mut().enumerate() {
                            let idx = base + i;
                            let sample = samples[idx];
                            *out = if sample.is_interior() {
                                palette.interior()
                            } else {
                                let term = zre_slice[idx] as f64;
                                let pos = if term.is_finite() {
                                    (palette.fast_mod_cycle(sample.iter) as f64 + term)
                                        .rem_euclid(cycle) as f32
                                } else {
                                    palette.fast_mod_cycle(sample.iter) as f32
                                };
                                palette_continuous(palette, pos, wrapped_phase)
                            };
                        }
                    };
                    if self.worker_pool.num_threads() > 1 && total >= 100_000 {
                        let chunk = (total / self.worker_pool.num_threads()).max(16_384);
                        self.worker_pool
                            .par_chunks_mut(&mut self.curr_pixels, chunk, |chunk_idx, dst| {
                                color_slice(dst, chunk_idx * chunk);
                            });
                    } else {
                        color_slice(&mut self.curr_pixels, 0);
                    }
                    self.pixels_dirty = false;
                    return;
                }
                _ => {}
            }
        }

        let color_slice = |dst: &mut [TrueColor], base: usize| {
            for (i, out) in dst.iter_mut().enumerate() {
                let idx = base + i;
                let a = aux_active.then(|| aux.get(idx));
                *out = color_sample(palette, samples[idx], a, &coloring, max_iterations, wrapped_phase);
            }
        };

        if self.worker_pool.num_threads() > 1 && total >= 100_000 {
            let chunk = (total / self.worker_pool.num_threads()).max(16_384);
            self.worker_pool
                .par_chunks_mut(&mut self.curr_pixels, chunk, |chunk_idx, dst| {
                    color_slice(dst, chunk_idx * chunk);
                });
        } else {
            color_slice(&mut self.curr_pixels, 0);
        }
        self.pixels_dirty = false;
    }

    #[allow(clippy::too_many_arguments)]
    fn resolve_dirty_lines_inner(
        width: usize,
        height: usize,
        samples: &[FractalSample],
        aux: &SampleAux,
        palette: &TrueColorPalette,
        coloring: ColoringSpec,
        palette_phase: f32,
        max_iterations: u32,
        dirty_rows: &[bool],
        dirty_cols: &[bool],
        x_needs: &[bool],
        y_needs: &[bool],
        curr_pixels: &mut [TrueColor],
        worker_pool: &WorkerPool,
    ) {
        let aux_active = aux.is_active();
        let wrapped_phase = palette_phase.rem_euclid(palette.cycle_len() as f32);
        let fast = coloring.is_fast_path();
        let smooth = coloring.out_mode == OutColorMode::Smooth;
        let discrete_zero_phase = fast && !smooth && wrapped_phase == 0.0;

        let color_one = |idx: usize| -> TrueColor {
            if discrete_zero_phase {
                let s = samples[idx];
                if s.is_interior() {
                    palette.interior()
                } else {
                    palette.exterior(s.iter)
                }
            } else if fast {
                palette.color_of_prewrapped(samples[idx], smooth, wrapped_phase)
            } else {
                let a = aux_active.then(|| aux.get(idx));
                color_sample(palette, samples[idx], a, &coloring, max_iterations, wrapped_phase)
            }
        };

        let dirty_col_indices: Vec<usize> = (0..width)
            .filter(|&x| dirty_cols[x] && !x_needs[x])
            .collect();

        if worker_pool.num_threads() > 1 && width * height >= 200_000 {
            let num_bands = (worker_pool.num_threads() * 2).min(height).max(1);
            let rows_per_band = height.div_ceil(num_bands);
            let band_len = rows_per_band * width;
            worker_pool.par_chunks_mut(curr_pixels, band_len, |band_idx, dst_band| {
                let y_start = band_idx * rows_per_band;
                for (local_y, dst_row) in dst_band.chunks_exact_mut(width).enumerate() {
                    let y = y_start + local_y;
                    if y_needs[y] {
                        continue;
                    }
                    let row_off = y * width;
                    if dirty_rows[y] {
                        for (x, out) in dst_row.iter_mut().enumerate() {
                            if !x_needs[x] {
                                *out = color_one(row_off + x);
                            }
                        }
                    } else {
                        for &x in &dirty_col_indices {
                            dst_row[x] = color_one(row_off + x);
                        }
                    }
                }
            });
        } else {
            for y in 0..height {
                if y_needs[y] {
                    continue;
                }
                let row_off = y * width;
                let dst_row = &mut curr_pixels[row_off..row_off + width];
                if dirty_rows[y] {
                    for (x, out) in dst_row.iter_mut().enumerate() {
                        if !x_needs[x] {
                            *out = color_one(row_off + x);
                        }
                    }
                } else {
                    for &x in &dirty_col_indices {
                        dst_row[x] = color_one(row_off + x);
                    }
                }
            }
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn resolve_row_range_inner(
        width: usize,
        height: usize,
        start_row: usize,
        end_row: usize,
        samples: &[FractalSample],
        aux: &SampleAux,
        palette: &TrueColorPalette,
        coloring: ColoringSpec,
        palette_phase: f32,
        max_iterations: u32,
        curr_pixels: &mut [TrueColor],
        worker_pool: &WorkerPool,
    ) {
        let end_row = end_row.min(height);
        if start_row >= end_row {
            return;
        }
        let aux_active = aux.is_active();
        let wrapped_phase = palette_phase.rem_euclid(palette.cycle_len() as f32);
        let fast = coloring.is_fast_path();
        let smooth = coloring.out_mode == OutColorMode::Smooth;
        let discrete_zero_phase = fast && !smooth && wrapped_phase == 0.0;
        let slice = &mut curr_pixels[start_row * width..end_row * width];
        let base_off = start_row * width;

        let color_slice = |dst: &mut [TrueColor], off: usize| {
            if discrete_zero_phase {
                for (i, out) in dst.iter_mut().enumerate() {
                    let s = samples[off + i];
                    *out = if s.is_interior() {
                        palette.interior()
                    } else {
                        palette.exterior(s.iter)
                    };
                }
            } else if fast {
                for (i, out) in dst.iter_mut().enumerate() {
                    *out = palette.color_of_prewrapped(samples[off + i], smooth, wrapped_phase);
                }
            } else {
                for (i, out) in dst.iter_mut().enumerate() {
                    let idx = off + i;
                    let a = aux_active.then(|| aux.get(idx));
                    *out = color_sample(
                        palette,
                        samples[idx],
                        a,
                        &coloring,
                        max_iterations,
                        wrapped_phase,
                    );
                }
            }
        };

        if worker_pool.num_threads() > 1 && slice.len() >= 100_000 {
            let chunk = (slice.len() / worker_pool.num_threads()).max(16_384);
            worker_pool.par_chunks_mut(slice, chunk, |chunk_idx, dst| {
                color_slice(dst, base_off + chunk_idx * chunk);
            });
        } else {
            color_slice(slice, base_off);
        }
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
            self.needs_full_reset = true;
            self.cooperative_reset = None;
            self.needs_settled_reset = false;
            self.has_valid_frame = false;
            self.pending_iter_increase = false;
            self.refine_next_row = 0;
            self.prev_ref_exhausted = false;
            self.prev_orbit_degraded = false;
            self.ema_frame_ms = 0.0;
            self.keyframes.clear();
            self.cached_orbit = None;
            self.orbit_worker.cancel_in_flight();
        }
        self.spec = spec;
    }

    pub fn set_config(&mut self, config: MandelbrotConfig) {
        if self.spec.max_iterations != config.max_iterations
            || self.spec.bailout_sq != config.bailout_radius_sq
        {
            self.needs_full_reset = true;
            self.cooperative_reset = None;
            self.needs_settled_reset = false;
            self.has_valid_frame = false;
            self.pending_iter_increase = false;
            self.refine_next_row = 0;
            self.prev_ref_exhausted = false;
            self.prev_orbit_degraded = false;
            self.ema_frame_ms = 0.0;
            self.keyframes.clear();
            self.cached_orbit = None;
            self.orbit_worker.cancel_in_flight();
        }
        self.spec.max_iterations = config.max_iterations;
        self.spec.bailout_sq = config.bailout_radius_sq;
        self.spec.use_periodicity = config.use_periodicity;
    }

    pub fn set_max_iterations(&mut self, max_iterations: u32) {
        let clamped = max_iterations.max(1);
        if self.spec.max_iterations != clamped {
            self.spec.max_iterations = clamped;
            self.needs_full_reset = true;
            self.cooperative_reset = None;
            self.needs_settled_reset = false;
            self.has_valid_frame = false;
            self.pending_iter_increase = false;
            self.refine_next_row = 0;
            self.prev_ref_exhausted = false;
            self.prev_orbit_degraded = false;
            self.ema_frame_ms = 0.0;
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
        let old = self.spec.max_iterations;
        if clamped == old {
            return;
        }
        self.spec.max_iterations = clamped;
        self.cooperative_reset = None;
        if self.has_valid_frame && !self.needs_full_reset && clamped > old {
            self.pending_iter_increase = true;
            self.refine_next_row = 0;
        } else if self.has_valid_frame && !self.needs_full_reset && clamped < old {
            for s in &mut self.curr_samples {
                if !s.is_interior() && s.iter >= clamped {
                    *s = FractalSample::interior();
                }
            }
            self.pending_iter_increase = false;
            self.refine_next_row = 0;
            self.pixels_dirty = true;
        }
    }

    /// Returns true if background orbit calculation or time-sliced interior refinement is
    /// still in progress and the GUI should continue polling/redrawing.
    pub fn has_pending_work(&self) -> bool {
        self.cooperative_reset.is_some()
            || self.orbit_worker.is_in_flight()
            || self.pending_iter_increase
            || self.prev_ref_exhausted
            || self.prev_orbit_degraded
            || self.needs_settled_reset
    }

    pub fn invalidate(&mut self) {
        self.pixel_generation = self.pixel_generation.wrapping_add(1);
        self.needs_full_reset = true;
        self.cooperative_reset = None;
        self.needs_settled_reset = false;
        self.has_valid_frame = false;
        self.pending_iter_increase = false;
        self.refine_next_row = 0;
        self.prev_ref_exhausted = false;
        self.prev_orbit_degraded = false;
        self.ema_frame_ms = 0.0;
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
        self.keyframes.clear();
        self.needs_full_reset = true;
        self.cooperative_reset = None;
        self.needs_settled_reset = false;
        self.has_valid_frame = false;
        self.pending_iter_increase = false;
        self.refine_next_row = 0;
        self.prev_ref_exhausted = false;
        self.prev_orbit_degraded = false;
        self.ema_frame_ms = 0.0;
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
            self.cooperative_reset = None;
            self.cached_orbit = Some(new_orbit);
            if self.prev_ref_exhausted || self.prev_orbit_degraded {
                if interactive {
                    self.needs_settled_reset = true;
                } else {
                    self.needs_full_reset = true;
                    self.cooperative_reset = None;
                    self.has_valid_frame = false;
                    self.needs_settled_reset = false;
                }
                self.prev_ref_exhausted = false;
                self.prev_orbit_degraded = false;
            }
        }

        let max_iter = self.spec.max_iterations;
        let target_frac = rect.origin_x.frac_limbs().max(rect.origin_y.frac_limbs());
        let bailout_sq = self.spec.bailout_sq;
        let pf = self.spec.perturb_formula()
            .unwrap_or(PerturbFormula::Mandel);
        let is_julia = self.spec.mode.is_julia();
        let pert_scale = if rect.half_width < RESCALE_SPAN_THRESHOLD {
            rect.half_width.max(1e-260)
        } else {
            1.0
        };

        if let Some(ref mut orbit) = self.cached_orbit {
            let dx = orbit.c_re.sub_to_f64(&rect.origin_x);
            let dy = orbit.c_im.sub_to_f64(&rect.origin_y);
            let same_kind = orbit.formula == pf && orbit.is_julia == is_julia;
            let in_range =
                same_kind && dx.abs() <= 3.0 * rect.half_width && dy.abs() <= 3.0 * rect.half_height;
            let good_prec = orbit.c_re.frac_limbs() >= target_frac;
            let good_iter = orbit.max_iterations >= max_iter;
            let survived = !orbit.escaped || !self.prev_ref_exhausted;

            if in_range && good_prec && good_iter && survived {
                self.prev_orbit_degraded = false;
                return (dx, dy);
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
                        self.orbit_worker.submit_extend(clone, max_iter, bailout_sq);
                    } else if !in_range || !good_prec || !survived {
                        self.orbit_worker.submit_compute_best(
                            pf,
                            self.spec.mode.clone(),
                            rect.clone(),
                            max_iter,
                            bailout_sq,
                            pert_scale,
                            self.exact_rotation_rad,
                        );
                    }
                }
                return (dx, dy);
            }

            // Non-interactive (settled) frame: cancel stale async job before sync extension.
            if in_range && good_prec && !good_iter && !orbit.escaped {
                self.orbit_worker.cancel_in_flight();
                if let Some(orbit) = self.cached_orbit.as_mut() {
                    orbit.extend(max_iter, bailout_sq);
                }
                if self.prev_ref_exhausted || self.prev_orbit_degraded {
                    self.needs_full_reset = true;
                    self.cooperative_reset = None;
                    self.has_valid_frame = false;
                    self.prev_ref_exhausted = false;
                    self.prev_orbit_degraded = false;
                }
                return (dx, dy);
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
            pert_scale,
            self.exact_rotation_rad,
        );
        self.cached_orbit = Some(best_orbit);
        if self.prev_ref_exhausted || self.prev_orbit_degraded {
            if interactive {
                self.needs_settled_reset = true;
            } else {
                self.needs_full_reset = true;
                self.cooperative_reset = None;
                self.has_valid_frame = false;
                self.needs_settled_reset = false;
            }
        }
        self.prev_ref_exhausted = false;
        self.prev_orbit_degraded = false;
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
        cancel: Option<&AtomicBool>,
        stats: &mut FrameStats,
    ) -> (usize, usize, usize, bool) {
        let origin_x_f64 = rect.origin_x.to_f64();
        let origin_y_f64 = rect.origin_y.to_f64();
        let mut cur_dx = start_dx;
        let mut cur_dy = start_dy;
        let mut total_eval = 0usize;
        let mut last_fill = 0usize;
        let mut last_mirrored = 0usize;
        let mut was_cancelled = false;

        for attempt in 0..3 {
            if recompute_first || attempt > 0 {
                let new_cx = rect.origin_x.add_f64(cur_dx);
                let new_cy = rect.origin_y.add_f64(cur_dy);
                let pf = self.spec.perturb_formula()
                    .unwrap_or(PerturbFormula::Mandel);
                self.orbit_worker.cancel_in_flight();
                let Some(deeper) = ReferenceOrbit::compute_for_formula(
                    pf,
                    &self.spec.mode,
                    &new_cx,
                    &new_cy,
                    self.spec.max_iterations,
                    self.spec.bailout_sq,
                    cancel,
                ) else {
                    was_cancelled = true;
                    break;
                };
                stats.ref_orbit_len = deeper.len();
                self.cached_orbit = Some(deeper);
            }

            let orbit_escaped = self.cached_orbit.as_ref().is_some_and(|o| o.escaped);
            let tracker = ExhaustionTracker::new();
            let exhaustion_opt = (use_perturbation && orbit_escaped).then_some(&tracker);
            let evaluator = build_pixel_evaluator(
                use_perturbation,
                &self.spec,
                periodicity_tolerance,
                origin_x_f64,
                origin_y_f64,
                self.cached_orbit.as_ref(),
                cur_dx,
                cur_dy,
                pert_scale,
                exhaustion_opt,
                self.exact_rotation_rad,
            );

            let (ev, fill, mir, cxl) = render_boundary_trace_parallel(
                self.width,
                self.height,
                &self.x_plan.coords,
                &self.y_plan.coords,
                exact_center_y,
                &evaluator,
                use_periodicity,
                &mut self.curr_samples,
                &mut self.btrace_scratch,
                &self.worker_pool,
                cancel,
            );
            total_eval += ev;
            last_fill = fill;
            last_mirrored = mir;
            if cxl {
                was_cancelled = true;
                break;
            }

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

        (total_eval, last_fill, last_mirrored, was_cancelled)
    }

    #[allow(clippy::too_many_arguments)]
    fn render_full_aux_with_retry(
        &mut self,
        rect: &ComplexRect,
        use_perturbation: bool,
        use_periodicity: bool,
        periodicity_tolerance: f64,
        pert_scale: f64,
        start_dx: f64,
        start_dy: f64,
        recompute_first: bool,
        cancel: Option<&AtomicBool>,
        stats: &mut FrameStats,
    ) -> (usize, bool) {
        let origin_x_f64 = rect.origin_x.to_f64();
        let origin_y_f64 = rect.origin_y.to_f64();
        let width = self.width;
        let height = self.height;
        let mut cur_dx = start_dx;
        let mut cur_dy = start_dy;
        let mut total_eval = 0usize;
        let mut was_cancelled = false;

        let need_de = self.coloring.needs_dist_est();
        let pixel_step = rect.pixel_step(self.width);
        for attempt in 0..3 {
            if recompute_first || attempt > 0 {
                let new_cx = rect.origin_x.add_f64(cur_dx);
                let new_cy = rect.origin_y.add_f64(cur_dy);
                let pf = self.spec.perturb_formula()
                    .unwrap_or(PerturbFormula::Mandel);
                self.orbit_worker.cancel_in_flight();
                let Some(deeper) = ReferenceOrbit::compute_for_formula(
                    pf,
                    &self.spec.mode,
                    &new_cx,
                    &new_cy,
                    self.spec.max_iterations,
                    self.spec.bailout_sq,
                    cancel,
                ) else {
                    was_cancelled = true;
                    break;
                };
                stats.ref_orbit_len = deeper.len();
                self.cached_orbit = Some(deeper);
            }

            let orbit_escaped = self.cached_orbit.as_ref().is_some_and(|o| o.escaped);
            let tracker = ExhaustionTracker::new();
            let exhaustion_opt = (use_perturbation && orbit_escaped).then_some(&tracker);
            let evaluator = build_pixel_evaluator(
                use_perturbation,
                &self.spec,
                periodicity_tolerance,
                origin_x_f64,
                origin_y_f64,
                self.cached_orbit.as_ref(),
                cur_dx,
                cur_dy,
                pert_scale,
                exhaustion_opt,
                self.exact_rotation_rad,
            );

            let x_coords = &self.x_plan.coords;
            let y_coords = &self.y_plan.coords;
            self.worker_pool.par_samples_and_aux_mut(
                &mut self.curr_samples,
                &mut self.curr_aux,
                0,
                height,
                width,
                |row_idx, row_out, aux_row_opt| {
                    if cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
                        return;
                    }
                    let dy = y_coords[row_idx];
                    if let Some(mut aux_row) = aux_row_opt {
                        if need_de {
                            for x in 0..width {
                                let (s, a) = evaluator.evaluate_sample_with_de(
                                    x_coords[x],
                                    dy,
                                    use_periodicity,
                                    pixel_step,
                                );
                                row_out[x] = s;
                                aux_row.set(x, a);
                            }
                        } else {
                            let mut x = 0usize;
                            while x + 4 <= width {
                                let out4 = evaluator.evaluate_4_samples_with_aux(
                                    [
                                        x_coords[x],
                                        x_coords[x + 1],
                                        x_coords[x + 2],
                                        x_coords[x + 3],
                                    ],
                                    [dy, dy, dy, dy],
                                    use_periodicity,
                                );
                                for lane in 0..4 {
                                    row_out[x + lane] = out4[lane].0;
                                    aux_row.set(x + lane, out4[lane].1);
                                }
                                x += 4;
                            }
                            while x < width {
                                let (s, a) = evaluator.evaluate_sample_with_aux(
                                    x_coords[x],
                                    dy,
                                    use_periodicity,
                                );
                                row_out[x] = s;
                                aux_row.set(x, a);
                                x += 1;
                            }
                        }
                    } else {
                        for x in 0..width {
                            row_out[x] =
                                evaluator.evaluate_sample(x_coords[x], dy, use_periodicity);
                        }
                    }
                },
            );
            total_eval += width * height;
            if cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
                was_cancelled = true;
                break;
            }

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

        (total_eval, was_cancelled)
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
        let frame_start = Instant::now();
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
        let use_perturbation = self.spec.supports_perturbation()
            && (self.force_perturbation || pixel_step < PERTURBATION_PIXEL_STEP_THRESHOLD);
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
        let (ref_dx, ref_dy) = if use_perturbation {
            let off = self.ensure_reference_orbit(&rect, time_budget.is_some());
            stats.ref_orbit_len = self.cached_orbit.as_ref().map_or(0, |o| o.len());
            off
        } else {
            (0.0, 0.0)
        };
        if time_budget.is_none() && self.needs_settled_reset {
            self.needs_full_reset = true;
            self.cooperative_reset = None;
            self.has_valid_frame = false;
            self.needs_settled_reset = false;
        }

        let pert_scale = if rect.half_width < RESCALE_SPAN_THRESHOLD {
            rect.half_width.max(1e-260)
        } else {
            1.0
        };

        // Declarative geometric symmetry rules from FractalSpec.
        // Disabled whenever auxiliary coloring or exact analytic rotation is active because
        // signed `(z_re, z_im)` and rotated axes break axis-aligned symmetry mirroring.
        let origin_x_f64 = rect.origin_x.to_f64();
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

            let reset_cancelled;
            if aux_active {
                let (total_eval, cxl) = self.render_full_aux_with_retry(
                    &rect,
                    use_perturbation,
                    use_periodicity,
                    periodicity_tolerance,
                    pert_scale,
                    ref_dx,
                    ref_dy,
                    false,
                    cancel,
                    &mut stats,
                );
                stats.pixels_evaluated = total_eval;
                stats.pixels_solid_guessed = 0;
                stats.rows_mirrored = 0;
                stats.rows_calculated = height;
                stats.cols_calculated = width;
                stats.used_btrace = false;
                reset_cancelled = cxl;
            } else if self.spec.supports_btrace() {
                let (total_eval, total_fill, total_mirrored, cxl) = self.render_btrace_with_retry(
                    &rect,
                    use_perturbation,
                    use_periodicity,
                    periodicity_tolerance,
                    exact_center_y,
                    pert_scale,
                    ref_dx,
                    ref_dy,
                    false,
                    cancel,
                    &mut stats,
                );

                stats.pixels_evaluated = total_eval;
                stats.pixels_solid_guessed = total_fill;
                stats.rows_mirrored = total_mirrored;
                stats.rows_calculated = height - total_mirrored;
                stats.cols_calculated = width;
                stats.used_btrace = true;
                reset_cancelled = cxl;
            } else {
                let origin_y_f64 = rect.origin_y.to_f64();
                let evaluator = build_pixel_evaluator(
                    use_perturbation,
                    &self.spec,
                    periodicity_tolerance,
                    origin_x_f64,
                    origin_y_f64,
                    self.cached_orbit.as_ref(),
                    ref_dx,
                    ref_dy,
                    pert_scale,
                    None,
                    self.exact_rotation_rad,
                );
                let sym_rows = exact_center_y && height >= 4;
                let calc_rows = if sym_rows { height / 2 + 1 } else { height };
                let x_coords = &self.x_plan.coords;
                let y_coords = &self.y_plan.coords;
                let target_slice = &mut self.curr_samples[..calc_rows * width];
                let cancelled_flag = AtomicBool::new(false);
                self.worker_pool
                    .par_chunks_mut(target_slice, width, |row_idx, row_out| {
                        if cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
                            cancelled_flag.store(true, Ordering::Relaxed);
                            return;
                        }
                        let dy = y_coords[row_idx];
                        let mut x = 0usize;
                        while x + 4 <= width {
                            let dx4 = [
                                x_coords[x],
                                x_coords[x + 1],
                                x_coords[x + 2],
                                x_coords[x + 3],
                            ];
                            let s4 = evaluator.evaluate_4_samples(
                                dx4,
                                [dy, dy, dy, dy],
                                use_periodicity,
                            );
                            row_out[x..x + 4].copy_from_slice(&s4);
                            x += 4;
                        }
                        while x < width {
                            row_out[x] =
                                evaluator.evaluate_sample(x_coords[x], dy, use_periodicity);
                            x += 1;
                        }
                    });
                reset_cancelled = cancelled_flag.load(Ordering::Relaxed);

                let mut mirrored_rows = 0usize;
                if sym_rows {
                    // Match `btrace.rs`: `y_coords[dst_y] == -y_coords[height - dst_y]`.
                    for dst_y in calc_rows..height {
                        let src_y = height - dst_y;
                        let src_off = src_y * width;
                        let dst_off = dst_y * width;
                        self.curr_samples
                            .copy_within(src_off..src_off + width, dst_off);
                        mirrored_rows += 1;
                    }
                }

                stats.pixels_evaluated = calc_rows * width;
                stats.pixels_solid_guessed = 0;
                stats.rows_mirrored = mirrored_rows;
                stats.rows_calculated = calc_rows;
                stats.cols_calculated = width;
                stats.used_btrace = false;
            }

            if reset_cancelled {
                self.needs_full_reset = true;
                self.cooperative_reset = None;
                self.has_valid_frame = false;
                stats.incomplete = true;
                return stats;
            }
            self.needs_full_reset = false;
            self.needs_settled_reset = false;
            self.save_frame_state(&rect);
            self.resolve_pixels();
            if !stats.incomplete
                && !self.pending_iter_increase
                && !self.prev_ref_exhausted
                && !self.prev_orbit_degraded
                && !self.needs_settled_reset
            {
                self.keyframes.maybe_record(
                    &rect,
                    &self.x_plan.coords,
                    &self.y_plan.coords,
                    &self.curr_samples,
                    &self.curr_aux,
                    self.spec.max_iterations,
                );
            }
            let elapsed_ms = frame_start.elapsed().as_secs_f64() * 1000.0;
            self.ema_frame_ms = if self.ema_frame_ms == 0.0 {
                elapsed_ms
            } else {
                self.ema_frame_ms * 0.75 + elapsed_ms * 0.25
            };
            return stats;
        }

        // Flip double buffers so previous frame becomes read-only source.
        core::mem::swap(&mut self.curr_samples, &mut self.prev_samples);
        if aux_active {
            core::mem::swap(&mut self.curr_aux, &mut self.prev_aux);
        }

        if self.keyframes.try_restore(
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
        let origin_shift_x = self.prev_origin_x.sub_to_f64(&rect.origin_x);
        let origin_shift_y = self.prev_origin_y.sub_to_f64(&rect.origin_y);
        let (shift_x, shift_y) = if self.exact_rotation_rad != 0.0 {
            let (sin_a, cos_a) = self.exact_rotation_rad.sin_cos();
            (
                origin_shift_x * cos_a - origin_shift_y * sin_a,
                origin_shift_x * sin_a + origin_shift_y * cos_a,
            )
        } else {
            (origin_shift_x, origin_shift_y)
        };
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
        let (_x_mode, mirrored_cols) = plan_axis_approximation(
            &self.shifted_x_offsets,
            &mut self.x_plan,
            -rect.half_width,
            rect.half_width,
            x_sym_offset,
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
            && !self.prev_orbit_degraded
            && !self.needs_settled_reset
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
            stats.zero_copy = true;
            return stats;
        }

        // === STEP 2: COALESCED HORIZONTAL BLOCK COPY ===
        build_horizontal_copy_spans(&self.x_plan, &mut self.copy_spans);
        // For single-LUT discrete coloring at zero phase, sequential parallel resolve_pixels()
        // is faster than span-copying prev_pixels -> curr_pixels across 4K rows. Smooth,
        // phase-cycled, and non-fast-path coloring save 3-5 ms/frame via incremental reuse.
        let wrapped_phase = self.palette_phase.rem_euclid(self.palette.cycle_len() as f32);
        let discrete_zero_phase = self.coloring.is_fast_path()
            && self.coloring.out_mode != OutColorMode::Smooth
            && wrapped_phase == 0.0;
        let mut incremental_pixels = self.has_valid_frame
            && !self.pixels_dirty
            && !stats.used_keyframe_cache
            && !self.copy_spans.is_empty()
            && !discrete_zero_phase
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
        copy_reused_samples(
            width,
            &self.prev_samples,
            &mut self.curr_samples,
            &self.prev_aux,
            &mut self.curr_aux,
            incremental_pixels.then_some(self.prev_pixels.as_slice()),
            incremental_pixels.then_some(self.curr_pixels.as_mut_slice()),
            de_scale,
            &self.y_plan,
            &self.copy_spans,
            &self.worker_pool,
        );

        // === STEP 3: EVALUATE NEW ROWS & COLUMNS (SIMD + MULTITHREADED) ===
        let orbit_escaped = self.cached_orbit.as_ref().is_some_and(|o| o.escaped);
        let tracker = ExhaustionTracker::new();
        let exhaustion_opt = if use_perturbation && orbit_escaped {
            Some(&tracker)
        } else {
            None
        };

        let origin_y_f64 = rect.origin_y.to_f64();
        let evaluator = build_pixel_evaluator(
            use_perturbation,
            &self.spec,
            periodicity_tolerance,
            origin_x_f64,
            origin_y_f64,
            self.cached_orbit.as_ref(),
            ref_dx,
            ref_dy,
            pert_scale,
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
            cancel,
        };
        let zoom_out_border_first = y_mode == InterpolationMode::ZoomOut;

        let deadline = time_budget.map(|b| Instant::now() + b);
        stats.incomplete = calculate_interleaved(
            ctx,
            &mut self.curr_samples,
            &mut self.curr_aux,
            &mut self.x_plan,
            &mut self.y_plan,
            &mut self.clean_xs,
            &mut self.clean_ys,
            zoom_out_border_first,
            deadline,
            &mut self.scheduler_scratch,
            &mut stats,
        );

        if stats.incomplete && cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
            self.needs_full_reset = true;
            self.cooperative_reset = None;
            self.has_valid_frame = false;
            return stats;
        }

        if incremental_pixels {
            Self::resolve_dirty_lines_inner(
                width,
                height,
                &self.curr_samples,
                &self.curr_aux,
                &self.palette,
                self.coloring,
                self.palette_phase,
                self.spec.max_iterations,
                &self.dirty_rows,
                &self.dirty_cols,
                &self.x_plan.needs_pixels,
                &self.y_plan.needs_pixels,
                &mut self.curr_pixels,
                &self.worker_pool,
            );
        }

        // === STEP 4: SYMMETRY MIRRORING ===
        if mirrored_rows > 0 {
            apply_row_symmetry(
                width,
                &mut self.curr_samples,
                &mut self.curr_aux,
                incremental_pixels.then_some(self.curr_pixels.as_mut_slice()),
                &mut self.y_plan,
            );
        }
        if mirrored_cols > 0 {
            apply_column_symmetry(
                width,
                height,
                &mut self.curr_samples,
                &mut self.curr_aux,
                incremental_pixels.then_some(self.curr_pixels.as_mut_slice()),
                &mut self.x_plan,
            );
        }

        // === STEP 4b: TIME-SLICED INTERIOR REFINEMENT AFTER ITERATION INCREASE ===
        let orbit_ready = !use_perturbation
            || self
                .cached_orbit
                .as_ref()
                .is_some_and(|o| o.max_iterations >= self.spec.max_iterations || o.escaped);
        if self.pending_iter_increase && !stats.incomplete && orbit_ready {
            let row_deadline = if let Some(b) = time_budget {
                let frame_dl = frame_start + b;
                let cap = frame_dl.min(frame_start + Duration::from_millis(10));
                let now = Instant::now();
                if now + Duration::from_millis(2) < cap {
                    Some(cap)
                } else {
                    None
                }
            } else {
                None
            };
            if time_budget.is_none() || row_deadline.is_some() {
                let refine_start = self.refine_next_row;
                self.refine_next_row = refine_interior_pixels(
                    ctx,
                    refine_start,
                    &self.x_plan.coords,
                    &self.y_plan.coords,
                    row_deadline,
                    &mut self.curr_samples,
                    &mut self.curr_aux,
                    &mut stats,
                );
                let refine_end = self.refine_next_row.min(height);
                if incremental_pixels && refine_end > refine_start {
                    Self::resolve_row_range_inner(
                        width,
                        height,
                        refine_start,
                        refine_end,
                        &self.curr_samples,
                        &self.curr_aux,
                        &self.palette,
                        self.coloring,
                        self.palette_phase,
                        self.spec.max_iterations,
                        &mut self.curr_pixels,
                        &self.worker_pool,
                    );
                }
                if self.refine_next_row >= height {
                    self.pending_iter_increase = false;
                    self.refine_next_row = 0;
                }
            }
        }

        // === STEP 4c: PERTURBATION EXHAUSTION RECOVERY ===
        // On interactive frames, dispatch the deepest exhausted pixel to the background
        // orbit worker even if the frame hit its time budget so heavy/Retina frames never
        // stay starved on a shallow orbit. On settled frames (`time_budget.is_none()`),
        // retry synchronously (up to 3 attempts) so the settled image is 100% glitch-free.
        if use_perturbation {
            if time_budget.is_some() {
                if let Some((ex_dx, ex_dy)) = tracker.take() {
                    if !self.orbit_worker.is_in_flight() {
                        let new_cx = rect.origin_x.add_f64(ex_dx);
                        let new_cy = rect.origin_y.add_f64(ex_dy);
                        let pf = self.spec.perturb_formula()
                            .unwrap_or(PerturbFormula::Mandel);
                        self.orbit_worker.submit_compute(
                            pf,
                            self.spec.mode.clone(),
                            new_cx,
                            new_cy,
                            self.spec.max_iterations,
                            self.spec.bailout_sq,
                        );
                    }
                    self.prev_ref_exhausted = true;
                } else if !stats.incomplete {
                    self.prev_ref_exhausted = false;
                }
            } else if !stats.incomplete {
                if let Some((ex_dx, ex_dy)) = tracker.take() {
                    incremental_pixels = false;
                    if aux_active {
                        let (ev, cxl) = self.render_full_aux_with_retry(
                            &rect,
                            true,
                            false,
                            0.0,
                            pert_scale,
                            ex_dx,
                            ex_dy,
                            true,
                            cancel,
                            &mut stats,
                        );
                        stats.pixels_evaluated += ev;
                        stats.used_btrace = false;
                        if cxl {
                            self.needs_full_reset = true;
                            self.cooperative_reset = None;
                            self.has_valid_frame = false;
                            stats.incomplete = true;
                            return stats;
                        }
                    } else {
                        let (ev, fill, mir, cxl) = self.render_btrace_with_retry(
                            &rect,
                            true,
                            false,
                            0.0,
                            exact_center_y,
                            pert_scale,
                            ex_dx,
                            ex_dy,
                            true,
                            cancel,
                            &mut stats,
                        );
                        stats.pixels_evaluated += ev;
                        stats.pixels_solid_guessed += fill;
                        stats.rows_mirrored = mir;
                        stats.used_btrace = true;
                        if cxl {
                            self.needs_full_reset = true;
                            self.cooperative_reset = None;
                            self.has_valid_frame = false;
                            stats.incomplete = true;
                            return stats;
                        }
                    }
                } else {
                    self.prev_ref_exhausted = false;
                }
            }
        }

        // === STEP 5: GAP FILL ON INTERRUPTED FRAMES ===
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
            )
        {
            self.needs_full_reset = true;
            self.cooperative_reset = None;
            self.has_valid_frame = false;
            return stats;
        }

        // Save coordinates for next frame and resolve samples to packed RGB.
        self.save_frame_state(&rect);
        if incremental_pixels {
            self.pixel_generation = self.pixel_generation.wrapping_add(1);
            self.pixels_dirty = false;
        } else {
            self.resolve_pixels();
        }

        if !stats.incomplete
            && !self.pending_iter_increase
            && !self.prev_ref_exhausted
            && !self.prev_orbit_degraded
            && !self.needs_settled_reset
        {
            self.keyframes.maybe_record(
                &rect,
                &self.x_plan.coords,
                &self.y_plan.coords,
                &self.curr_samples,
                &self.curr_aux,
                self.spec.max_iterations,
            );
        }

        let elapsed_ms = frame_start.elapsed().as_secs_f64() * 1000.0;
        self.ema_frame_ms = if self.ema_frame_ms == 0.0 {
            elapsed_ms
        } else {
            self.ema_frame_ms * 0.75 + elapsed_ms * 0.25
        };

        stats
    }
}

#[allow(clippy::too_many_arguments)]
#[inline]
fn build_pixel_evaluator<'a>(
    use_perturbation: bool,
    spec: &'a FractalSpec,
    periodicity_tolerance: f64,
    origin_x: f64,
    origin_y: f64,
    orbit: Option<&'a ReferenceOrbit>,
    ref_dx: f64,
    ref_dy: f64,
    pert_scale: f64,
    exhaustion: Option<&'a ExhaustionTracker>,
    exact_rotation_rad: f64,
) -> PixelEvaluator<'a> {
    let base = if use_perturbation {
        if let Some(orbit) = orbit {
            PixelEvaluator::Perturbation(PerturbationEvaluator::new(
                orbit,
                ref_dx,
                ref_dy,
                pert_scale,
                spec.max_iterations,
                spec.bailout_sq,
                exhaustion,
            ))
        } else {
            PixelEvaluator::Standard {
                evaluator: FormulaEvaluator::from_spec(spec, periodicity_tolerance),
                origin_x,
                origin_y,
                plane: spec.plane,
            }
        }
    } else {
        PixelEvaluator::Standard {
            evaluator: FormulaEvaluator::from_spec(spec, periodicity_tolerance),
            origin_x,
            origin_y,
            plane: spec.plane,
        }
    };
    if exact_rotation_rad != 0.0 {
        base.rotated(exact_rotation_rad)
    } else {
        base
    }
}
