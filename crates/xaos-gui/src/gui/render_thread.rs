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

//! Shared render state, frame types, and platform-selected render scheduling.
//!
//! Native builds use a background thread; browser builds advance cooperative passes
//! from the animation loop. Both reuse the same engine, filters, and RGBA packing.

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use xaos_core::time::{Duration, Instant};

use xaos_core::filters::{CoordMapping, FilterConfig, FilterPipeline, RotateMode};
use xaos_core::fractal::{Formula, FormulaId, FractalMode, PlaneTransform};
use xaos_core::nav::{
    score_sample_grid, AutopilotTileScore, CalculationSettings, MAX_ITERATION_LIMIT,
};
use xaos_core::palette::{ColoringSpec, TrueColor, TrueColorPalette};
use xaos_core::viewport::{ComplexRect, Viewport};
use xaos_core::zoom::{FrameStats, ZoomEngine};
use xaos_headless::rgba::pack_truecolor_into_rgba;

use eframe::egui::{Color32, ColorImage};

/// Immutable UI snapshot submitted to the platform-selected [`RenderWorker`].
#[derive(Clone, Debug)]
pub struct RenderRequest {
    pub generation: u64,
    pub width: usize,
    pub height: usize,
    pub viewport: Viewport,
    pub formula: Formula,
    pub mode: FractalMode,
    pub plane: PlaneTransform,
    pub z0_offset: (f64, f64),
    pub calculation: CalculationSettings,
    pub palette_version: u64,
    pub palette: TrueColorPalette,
    pub coloring: ColoringSpec,
    pub smooth_coloring: bool,
    pub palette_phase: f32,
    pub filters: FilterConfig,
    pub invalidate: bool,
    pub iter_biased_down: bool,
    pub iter_limit_changed: bool,
    pub interactive: bool,
    pub autopilot_enabled: bool,
}

/// Picks the rotation mode for script playback.
///
/// Exact rotation recalculates the whole picture whenever the angle changes, which is too
/// slow for smooth playback. Once a script turns the picture, the studio uses the fast mode
/// until the script ends. Switching back at every pause would recalculate the picture twice.
#[derive(Default)]
pub struct PlaybackRotation {
    fast: bool,
}

impl PlaybackRotation {
    /// Adjusts `filters` for the next frame. Returns `true` if the picture must be redrawn
    /// because the mode changed. The scene keeps its own mode.
    pub fn apply(&mut self, filters: &mut FilterConfig, running: bool, turning: bool) -> bool {
        let was_fast = self.fast;
        self.fast = running && (was_fast || turning);
        let exact = filters.uses_exact_rotation();
        if self.fast && exact {
            filters.rotate.mode = RotateMode::FastBilinear;
        }
        exact && self.fast != was_fast
    }
}

/// Completed RGBA8 frame produced by the platform-selected [`RenderWorker`].
#[derive(Clone, Debug)]
pub struct CompletedFrame {
    pub generation: u64,
    pub width: usize,
    pub height: usize,
    /// Empty during a partial cooperative reset or an interrupted pass. Consumers
    /// retain the last uploaded texture and return this buffer for reuse. It has the type that
    /// egui uploads, because converting a 4K picture takes too long for the interface thread.
    pub rgba: ColorImage,
    pub stats: FrameStats,
    pub frame_ms: f64,
    pub has_pending_work: bool,
    /// Samples are still being calculated. Unlike `has_pending_work`, this leaves out motion
    /// blur and passes that only sharpen the picture.
    pub calculation_pending: bool,
    pub interrupted: bool,
    pub autopilot_score: Option<(Option<AutopilotTileScore>, f64)>,
    /// Set if the calculation panicked. The frame is then also `interrupted`.
    pub error: Option<String>,
}

impl CompletedFrame {
    /// Ends `request` without a picture.
    fn interrupted(request: &RenderRequest, error: Option<String>) -> Self {
        Self {
            generation: request.generation,
            width: request.width,
            height: request.height,
            rgba: ColorImage::default(),
            stats: FrameStats::default(),
            frame_ms: 0.0,
            has_pending_work: false,
            calculation_pending: false,
            interrupted: true,
            autopilot_score: None,
            error,
        }
    }
}

/// A test request with this generation panics in the middle of its frame.
#[cfg(test)]
const PANICKING_GENERATION: u64 = u64::MAX;

/// How long a frame at rest refines the inside of the set before it is shown. Whatever changes the
/// picture has to wait for the frame, so this must stay short.
const SETTLED_REFINE_SLICE: Duration = Duration::from_millis(10);

/// How long a frame calculates if it only goes on with an earlier one. It ends early for any new
/// request. Showing a large picture takes 10 ms or more, during which most threads are idle, so
/// short frames would take much longer in all.
#[cfg(not(target_arch = "wasm32"))]
const CONTINUED_SLICE: Duration = Duration::from_millis(50);

/// How long a picture without an earlier one may take before it is drawn in steps. The coarse
/// picture takes about as long again, and up to 100 ms in all feel immediate.
#[cfg(not(target_arch = "wasm32"))]
const FIRST_PICTURE_LIMIT: Duration = Duration::from_millis(50);

/// Persistent render state shared by native threads and browser animation frames.
pub(super) struct RenderState {
    /// Set while a new zoom step waits for the frame being drawn. What draws a finished picture
    /// once more stops for it, and antialiasing. No calculated picture is lost.
    zoom_waiting: Option<Arc<AtomicBool>>,
    engine: ZoomEngine,
    active_palette_ver: u64,
    last_max_iter: u32,
    /// The limit that the picture was found to need, without the iteration bias.
    needed_iter: f64,
    limit_checked_at_rest: Option<Viewport>,
    limit_checked_span: f64,
    last_screen_size: (usize, usize),
    last_formula: Formula,
    last_mode: FractalMode,
    last_plane: PlaneTransform,
    pipeline: FilterPipeline,
    out_pixels: Vec<TrueColor>,
    ema_frame_ms: f64,
    last_blur_tick: Instant,
    cooperative_mapping: Option<(u64, CoordMapping)>,
    cooperative_compute_ms: f64,
}

pub(super) struct RenderedFrame {
    frame: CompletedFrame,
    needs_immediate_refine: bool,
}

impl RenderState {
    fn new(width: usize, height: usize) -> Self {
        let calc = CalculationSettings::default();
        let vp = Viewport::mandelbrot_default();
        let mut engine = ZoomEngine::new(
            width,
            height,
            calc.to_mandelbrot_config(&vp),
            TrueColorPalette::presets()[0].1.clone(),
        );
        engine.set_refine_slice(Some(SETTLED_REFINE_SLICE));
        Self {
            zoom_waiting: None,
            engine,
            active_palette_ver: 0,
            last_max_iter: calc.stepped_max_iterations(&vp),
            needed_iter: 0.0,
            limit_checked_at_rest: None,
            limit_checked_span: 0.0,
            last_screen_size: (width, height),
            last_formula: FormulaId::Mandel.into(),
            last_mode: FractalMode::Parameter,
            last_plane: PlaneTransform::Mu,
            pipeline: FilterPipeline::new(),
            out_pixels: vec![0; width * height],
            ema_frame_ms: 0.0,
            last_blur_tick: Instant::now(),
            cooperative_mapping: None,
            cooperative_compute_ms: 0.0,
        }
    }

    #[cfg(not(target_arch = "wasm32"))]
    fn set_zoom_waiting(&mut self, waiting: Arc<AtomicBool>) {
        self.engine.set_first_picture_limit(Some(FIRST_PICTURE_LIMIT));
        self.engine.set_newer_view_flag(Some(Arc::clone(&waiting)));
        self.zoom_waiting = Some(waiting);
    }

    /// Lets the next frame go on with an earlier one until a request waits, or with `None` draws a
    /// new one in the usual time.
    #[cfg(not(target_arch = "wasm32"))]
    fn set_continues(&mut self, request_waiting: Option<&Arc<AtomicBool>>) {
        self.engine.set_time_up_flag(request_waiting.cloned());
        self.engine.set_refine_slice(Some(if request_waiting.is_some() {
            CONTINUED_SLICE
        } else {
            SETTLED_REFINE_SLICE
        }));
    }

    /// Tests whether the picture needs another automatic limit, and remembers the result for the
    /// next frames. Returns whether the limit should rise. Each view at rest is tested once, and a
    /// zoom at intervals.
    fn check_iteration_limit(&mut self, req: &RenderRequest, rect: &ComplexRect) -> bool {
        let view = &req.viewport;
        if req.interactive {
            let zoomed = (view.span_x / self.limit_checked_span).ln().abs();
            if zoomed < 1.25_f64.ln() {
                return false;
            }
        } else {
            let checked = self.limit_checked_at_rest.as_ref().is_some_and(|checked| {
                checked.center_x.exact_eq(&view.center_x)
                    && checked.center_y.exact_eq(&view.center_y)
                    && checked.span_x == view.span_x
            });
            if checked {
                return false;
            }
            self.limit_checked_at_rest = Some(view.clone());
        }
        self.limit_checked_span = view.span_x;
        let limit = self.engine.spec().max_iterations;
        // A zoom can't wait long, and gets another chance soon.
        let doublings = if req.interactive { 1 } else { 16 };
        let cap = req.calculation.max_iterations_cap;
        let found = self
            .engine
            .find_iteration_limit(rect, cap, doublings, req.interactive);
        self.needed_iter = found as f64 / req.calculation.iter_multiplier;
        found > limit
    }

    fn render(
        &mut self,
        req: &RenderRequest,
        budget: Option<Duration>,
        cancel_flag: &AtomicBool,
        mut rgba: ColorImage,
        cooperative: bool,
    ) -> RenderedFrame {
        let w = req.width.max(1);
        let h = req.height.max(1);
        if (w, h) != self.last_screen_size
            || req.formula != self.last_formula
            || !req.mode.same_as(&self.last_mode)
            || req.plane != self.last_plane
            || req.invalidate
        {
            self.pipeline.reset_temporal();
            self.cooperative_mapping = None;
            self.last_screen_size = (w, h);
            self.last_formula = req.formula.clone();
            self.last_mode = req.mode.clone();
            self.last_plane = req.plane;
        }
        if req.invalidate {
            self.engine.invalidate();
        }

        self.pipeline.set_config(req.filters);
        let resume_mapping = if cooperative && !self.engine.has_valid_frame() {
            self.cooperative_mapping
                .filter(|(generation, _)| *generation == req.generation)
        } else {
            None
        };
        let mapping = resume_mapping
            .map(|(_, mapping)| mapping)
            .unwrap_or_else(|| {
                self.pipeline
                    .prepare_mapping(w, h, req.interactive, self.ema_frame_ms)
            });
        if cooperative {
            if resume_mapping.is_none() {
                self.cooperative_compute_ms = 0.0;
            }
            self.cooperative_mapping = Some((req.generation, mapping));
        }
        if mapping.render_width != self.engine.width()
            || mapping.render_height != self.engine.height()
        {
            self.engine
                .resize(mapping.render_width, mapping.render_height);
        }
        self.engine
            .set_exact_rotation_rad(mapping.exact_rotation_rad);

        // Sync fractal spec / calculation config (excluding max_iterations handled below).
        let mut spec = self.engine.spec().clone();
        spec.formula = req.formula.clone();
        spec.mode = req.mode.clone();
        spec.plane = req.plane;
        spec.z0_offset = req.z0_offset;
        spec.bailout_sq = req.calculation.bailout_radius_sq.max(0.0);
        spec.use_periodicity = req.calculation.use_periodicity;
        self.engine.set_spec(spec);

        if req.calculation.adaptive_solid_guess {
            self.engine.set_adaptive_solid_guess(true);
        } else {
            self.engine
                .set_solid_guess_range(req.calculation.solid_guess_range);
        }
        self.engine
            .set_force_perturbation(req.calculation.force_perturbation);

        // Sync iteration limit smoothly unless invalidated, biased downward, or explicitly manual.
        let automatic = req.calculation.manual_max_iterations.is_none();
        let bias = req.calculation.iter_multiplier;
        if req.invalidate {
            self.needed_iter = 0.0;
        }
        if req.invalidate || req.iter_limit_changed {
            self.limit_checked_at_rest = None;
        }
        let mut target_iter = req.calculation.stepped_max_iterations(&req.viewport);
        if automatic {
            let needed = (self.needed_iter * bias).round() as u32;
            target_iter = target_iter.max(needed.min(MAX_ITERATION_LIMIT));
        }
        let current_iter = self.last_max_iter.max(1);
        if req.invalidate
            || req.iter_biased_down
            || req.iter_limit_changed
            || (req.calculation.manual_max_iterations.is_some() && target_iter != current_iter)
        {
            self.engine.set_max_iterations(target_iter);
        } else if target_iter > current_iter.saturating_add(current_iter / 4)
            || target_iter < current_iter.saturating_sub(current_iter / 3)
            // The margins keep the limit steady in motion. A picture at rest needs all of it.
            || (!req.interactive && target_iter > current_iter)
        {
            self.engine.update_max_iterations_smooth(target_iter);
        }

        // Sync palette, coloring mode, and phase (deferred until `render_frame_cancellable`).
        self.engine.set_coloring_deferred(req.coloring);
        if req.palette_version != self.active_palette_ver {
            self.active_palette_ver = req.palette_version;
            self.engine.set_palette_phase_deferred(req.palette_phase);
            self.engine.set_palette_deferred(req.palette.clone());
        } else {
            self.engine.set_palette_phase_deferred(req.palette_phase);
        }

        let mut rect = req.viewport.complex_rect(w, h);
        if mapping.base_render_width != w || mapping.base_render_height != h {
            rect.half_width *= mapping.base_render_width as f64 / w as f64;
            rect.half_height *= mapping.base_render_height as f64 / h as f64;
        }

        let t0 = Instant::now();
        let stats = if cooperative {
            self.engine.render_frame_cooperative(
                rect.clone(),
                budget.expect("cooperative passes are always budgeted"),
                Some(cancel_flag),
            )
        } else {
            self.engine
                .render_frame_cancellable(rect.clone(), budget, Some(cancel_flag))
        };
        #[cfg(test)]
        assert_ne!(req.generation, PANICKING_GENERATION, "test panic");
        let mut was_cancelled = cancel_flag.load(Ordering::Acquire) || self.engine.gave_way();
        if cooperative && !self.engine.has_valid_frame() && !was_cancelled {
            // Keep the previously uploaded texture visible. Image filters must not
            // inspect the partially reset sample buffers either.
            self.last_max_iter = stats.max_iterations;
            self.cooperative_compute_ms += t0.elapsed().as_secs_f64() * 1000.0;
            rgba = ColorImage::default();
            return RenderedFrame {
                needs_immediate_refine: true,
                frame: CompletedFrame {
                    generation: req.generation,
                    width: w,
                    height: h,
                    rgba,
                    stats: FrameStats {
                        incomplete: true,
                        ..stats
                    },
                    frame_ms: self.cooperative_compute_ms,
                    has_pending_work: true,
                    calculation_pending: true,
                    interrupted: false,
                    autopilot_score: None,
                    error: None,
                },
            };
        }
        // A lower bias asks for less detail, so don't work against it.
        let mut limit_rises = false;
        if automatic && bias >= 1.0 && !was_cancelled && (req.interactive || !stats.incomplete) {
            limit_rises = self.check_iteration_limit(req, &rect) && !req.interactive;
        }
        let mut autopilot_score = None;
        let mut used_identity_passthrough = false;
        if !was_cancelled {
            let now_blur = Instant::now();
            let blur_dt = now_blur.duration_since(self.last_blur_tick).as_secs_f64();
            self.last_blur_tick = now_blur;
            if self.pipeline.passthrough_if_identity(mapping) {
                used_identity_passthrough = true;
            } else {
                self.out_pixels.resize(w * h, 0);
                // Antialiasing can wait until the samples are final.
                let unfinished =
                    req.interactive || stats.incomplete || limit_rises || self.engine.has_pending_work();
                let stop = match &self.zoom_waiting {
                    Some(waiting) if !unfinished && req.filters.antialias.enabled => waiting,
                    _ => cancel_flag,
                };
                let _aa_stats = self.pipeline.apply_full_frame_dt_cancellable(
                    &self.engine,
                    &rect,
                    unfinished,
                    mapping,
                    blur_dt,
                    &mut self.out_pixels,
                    Some(stop),
                );
                was_cancelled = stop.load(Ordering::Acquire) || cancel_flag.load(Ordering::Acquire);
            }
        }
        if was_cancelled {
            self.last_max_iter = stats.max_iterations;
            return RenderedFrame {
                needs_immediate_refine: false,
                frame: CompletedFrame {
                    generation: req.generation,
                    width: w,
                    height: h,
                    rgba,
                    stats: FrameStats {
                        width: w,
                        height: h,
                        max_iterations: stats.max_iterations,
                        incomplete: false,
                        ..Default::default()
                    },
                    frame_ms: t0.elapsed().as_secs_f64() * 1000.0,
                    has_pending_work: false,
                    calculation_pending: false,
                    interrupted: true,
                    autopilot_score: None,
                    error: None,
                },
            };
        }
        if req.autopilot_enabled {
            autopilot_score = Some(score_sample_grid(
                self.engine.width(),
                self.engine.height(),
                self.engine.samples(),
                12,
                12,
            ));
        }
        let frame_ms = t0.elapsed().as_secs_f64() * 1000.0
            + if cooperative {
                std::mem::take(&mut self.cooperative_compute_ms)
            } else {
                0.0
            };
        self.ema_frame_ms = if self.ema_frame_ms == 0.0 {
            frame_ms
        } else {
            self.ema_frame_ms * 0.75 + frame_ms * 0.25
        };
        self.last_max_iter = stats.max_iterations;

        let pack_src = if used_identity_passthrough {
            self.engine.pixels()
        } else {
            &self.out_pixels
        };
        if rgba.resolution() != [w, h] {
            rgba = ColorImage::filled([w, h], Color32::BLACK);
        }
        pack_truecolor_into_rgba(pack_src, rgba.as_raw_mut(), self.engine.worker_pool());

        let engine_pending = limit_rises || self.engine.has_pending_work();
        let blur_pending = !self.pipeline.is_temporal_settled();
        let needs_immediate_refine =
            req.interactive || stats.incomplete || engine_pending || mapping.dyn_res_divisor > 1;
        let has_pending_work = needs_immediate_refine || blur_pending;
        let frame = CompletedFrame {
            generation: req.generation,
            width: w,
            height: h,
            rgba,
            stats,
            frame_ms,
            has_pending_work,
            calculation_pending: stats.incomplete || engine_pending,
            interrupted: false,
            autopilot_score,
            error: None,
        };

        RenderedFrame {
            frame,
            needs_immediate_refine,
        }
    }
}

#[cfg(not(target_arch = "wasm32"))]
#[path = "render_native.rs"]
mod backend;
#[cfg(target_arch = "wasm32")]
#[path = "render_browser.rs"]
mod backend;
#[cfg(all(test, not(target_arch = "wasm32")))]
pub(super) use backend::clock_probe;
pub use backend::RenderWorker;

#[cfg(all(test, not(target_arch = "wasm32")))]
#[path = "render_browser.rs"]
mod browser_tests;

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use super::*;
    use std::sync::atomic::AtomicUsize;
    use std::thread;

    #[test]
    fn render_worker_renders_frame_coalesces_requests_and_shuts_down_cleanly() {
        let hits = Arc::new(AtomicUsize::new(0));
        let hits_cb = Arc::clone(&hits);
        let worker = RenderWorker::spawn(
            64,
            48,
            Arc::new(move || {
                hits_cb.fetch_add(1, Ordering::Relaxed);
            }),
        );

        let base = RenderRequest {
            generation: 1,
            width: 64,
            height: 48,
            viewport: Viewport::mandelbrot_default(),
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            calculation: CalculationSettings::default(),
            palette_version: 1,
            palette: TrueColorPalette::xaos_default(),
            coloring: ColoringSpec::default(),
            smooth_coloring: true,
            palette_phase: 0.0,
            filters: FilterConfig::default(),
            invalidate: true,
            iter_biased_down: false,
            iter_limit_changed: false,
            interactive: false,
            autopilot_enabled: false,
        };
        let mut newer = base.clone();
        newer.generation = 2;
        newer.invalidate = false;

        worker.submit(base);
        worker.submit(newer);

        let deadline = Instant::now() + Duration::from_secs(5);
        let frame = loop {
            if let Some(f) = worker.take_latest_frame() {
                if f.generation == 2 {
                    break f;
                }
                worker.recycle_rgba(f.rgba);
            }
            assert!(
                Instant::now() < deadline,
                "timed out waiting for RenderWorker frame"
            );
            thread::sleep(Duration::from_millis(5));
        };

        assert_eq!(frame.width, 64);
        assert_eq!(frame.height, 48);
        assert_eq!(frame.rgba.as_raw().len(), 64 * 48 * 4);
        assert!(frame.stats.max_iterations > 0);
        assert!(hits.load(Ordering::Relaxed) >= 1);
        worker.recycle_rgba(frame.rgba);
        drop(worker);
    }

    #[test]
    fn a_zoom_uses_the_chosen_rate_at_once() {
        let worker = RenderWorker::spawn(64, 48, Arc::new(|| {}));
        let refresh = Duration::from_micros(16_667);
        for (generation, fewest) in [(1, 3), (2, 1), (3, 2)] {
            worker.set_zoom_preferences(true, fewest);
            worker.submit(RenderRequest {
                generation,
                width: 64,
                height: 48,
                viewport: Viewport::default(),
                formula: FormulaId::Mandel.into(),
                mode: FractalMode::Parameter,
                plane: PlaneTransform::Mu,
                z0_offset: (0.0, 0.0),
                calculation: CalculationSettings::default(),
                palette_version: 1,
                palette: TrueColorPalette::xaos_default(),
                coloring: ColoringSpec::default(),
                smooth_coloring: true,
                palette_phase: 0.0,
                filters: FilterConfig::default(),
                invalidate: false,
                iter_biased_down: false,
                iter_limit_changed: false,
                interactive: true,
                autopilot_enabled: false,
            });
            let deadline = Instant::now() + Duration::from_secs(5);
            while worker.sync_to_display(refresh, false) != fewest {
                assert!(Instant::now() < deadline, "still not {fewest} refreshes");
                thread::sleep(Duration::from_millis(1));
            }
        }
    }

    #[test]
    fn a_panicking_frame_is_reported_and_the_next_one_is_drawn() {
        let request = |generation, invalidate| RenderRequest {
            generation,
            width: 64,
            height: 48,
            viewport: Viewport::mandelbrot_default(),
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            calculation: CalculationSettings::default(),
            palette_version: 1,
            palette: TrueColorPalette::xaos_default(),
            coloring: ColoringSpec::default(),
            smooth_coloring: true,
            palette_phase: 0.0,
            filters: FilterConfig::default(),
            invalidate,
            iter_biased_down: false,
            iter_limit_changed: false,
            interactive: false,
            autopilot_enabled: false,
        };
        let wait_for = |worker: &RenderWorker, generation| {
            let deadline = Instant::now() + Duration::from_secs(10);
            loop {
                match worker.take_latest_frame() {
                    Some(f) if f.generation == generation && !f.has_pending_work => return f,
                    _ => assert!(Instant::now() < deadline, "no frame {generation}"),
                }
                thread::sleep(Duration::from_millis(2));
            }
        };
        let fresh = RenderWorker::spawn(64, 48, Arc::new(|| {}));
        fresh.submit(request(1, true));
        let expected = wait_for(&fresh, 1);
        assert_eq!(expected.error, None);

        let worker = RenderWorker::spawn(64, 48, Arc::new(|| {}));
        worker.submit(request(1, true));
        wait_for(&worker, 1);
        worker.submit(request(PANICKING_GENERATION, false));
        let failed = wait_for(&worker, PANICKING_GENERATION);
        assert!(failed.interrupted && failed.rgba.as_raw().is_empty());
        assert!(failed.error.unwrap().contains("test panic"));

        // The worker doesn't repeat the frame that failed.
        thread::sleep(Duration::from_millis(100));
        assert!(worker.take_latest_frame().is_none());

        worker.submit(request(2, false));
        let next = wait_for(&worker, 2);
        assert_eq!(next.error, None);
        assert_eq!(next.stats.max_iterations, expected.stats.max_iterations);
        assert!(next.rgba == expected.rgba);
    }

    #[test]
    fn render_worker_blur_paces_and_settles_after_disabling_edge() {
        let worker = RenderWorker::spawn(64, 48, Arc::new(|| {}));
        let mut filters = FilterConfig::default();
        filters.motion_blur.enabled = true;
        filters.edge.enabled = true;

        let req1 = RenderRequest {
            generation: 1,
            width: 64,
            height: 48,
            viewport: Viewport::mandelbrot_default(),
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            calculation: CalculationSettings::default(),
            palette_version: 1,
            palette: TrueColorPalette::xaos_default(),
            coloring: ColoringSpec::default(),
            smooth_coloring: true,
            palette_phase: 0.0,
            filters,
            invalidate: true,
            iter_biased_down: false,
            iter_limit_changed: false,
            interactive: false,
            autopilot_enabled: false,
        };
        worker.submit(req1.clone());

        let deadline = Instant::now() + Duration::from_secs(3);
        loop {
            if let Some(f) = worker.take_latest_frame() {
                let done = f.generation == 1 && !f.has_pending_work;
                worker.recycle_rgba(f.rgba);
                if done {
                    break;
                }
            }
            assert!(Instant::now() < deadline, "timed out waiting for initial edge+blur frame");
            thread::sleep(Duration::from_millis(5));
        }

        let mut req2 = req1;
        req2.generation = 2;
        req2.invalidate = false;
        req2.filters.edge.enabled = false;
        worker.submit(req2);

        let mut saw_pending = false;
        let deadline2 = Instant::now() + Duration::from_secs(3);
        loop {
            if let Some(f) = worker.take_latest_frame() {
                if f.generation == 2 {
                    if f.has_pending_work {
                        saw_pending = true;
                    } else {
                        worker.recycle_rgba(f.rgba);
                        break;
                    }
                }
                worker.recycle_rgba(f.rgba);
            }
            assert!(Instant::now() < deadline2, "timed out waiting for blur to settle");
            thread::sleep(Duration::from_millis(5));
        }
        assert!(
            saw_pending,
            "disabling edge filter with motion blur enabled must report has_pending_work while fading"
        );
        drop(worker);
    }

    #[test]
    fn a_turning_script_plays_with_fast_rotation_until_it_ends() {
        use RotateMode::{ExactAnalytic, FastBicubic, FastBilinear};
        let mut playback = PlaybackRotation::default();
        let mut next = |mode, running, turning| {
            let mut filters = FilterConfig::default();
            filters.rotate.enabled = true;
            filters.rotate.angle_rad = 0.5;
            filters.rotate.mode = mode;
            let redraw = playback.apply(&mut filters, running, turning);
            (filters.rotate.mode, redraw)
        };
        assert_eq!(
            next(ExactAnalytic, true, false),
            (ExactAnalytic, false),
            "a fixed angle"
        );
        assert_eq!(
            next(ExactAnalytic, true, true),
            (FastBilinear, true),
            "turning starts"
        );
        assert_eq!(
            next(ExactAnalytic, true, false),
            (FastBilinear, false),
            "a pause"
        );
        assert_eq!(
            next(ExactAnalytic, false, false),
            (ExactAnalytic, true),
            "the script ends"
        );
        assert_eq!(next(ExactAnalytic, false, false), (ExactAnalytic, false));
        assert_eq!(
            next(FastBicubic, true, true),
            (FastBicubic, false),
            "a chosen fast mode"
        );
    }

    #[test]
    fn render_worker_pipelined_2_deep_stream_advances_and_settles_cleanly() {
        let worker = RenderWorker::spawn(128, 96, Arc::new(|| {}));
        let base_vp = Viewport::mandelbrot_default();
        let mut req = RenderRequest {
            generation: 1,
            width: 128,
            height: 96,
            viewport: base_vp.clone(),
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            calculation: CalculationSettings::default(),
            palette_version: 1,
            palette: TrueColorPalette::xaos_default(),
            coloring: ColoringSpec::default(),
            smooth_coloring: true,
            palette_phase: 0.0,
            filters: FilterConfig::default(),
            invalidate: true,
            iter_biased_down: false,
            iter_limit_changed: false,
            interactive: true,
            autopilot_enabled: false,
        };
        worker.submit(req.clone());
        let init_dl = Instant::now() + Duration::from_secs(3);
        let mut last_gen = loop {
            if let Some(f) = worker.take_latest_frame() {
                let g = f.generation;
                worker.recycle_rgba(f.rgba);
                break g;
            }
            assert!(Instant::now() < init_dl, "timed out waiting for gen 1");
            thread::sleep(Duration::from_millis(2));
        };

        let mut next_gen = 2u64;
        let mut distinct = 0usize;
        let mut prev_rgba = ColorImage::default();
        while next_gen <= 10 || last_gen < 10 {
            if next_gen <= 10 && next_gen.saturating_sub(last_gen) <= 2 {
                let scale = 0.90_f64.powi((next_gen - 1) as i32);
                req.generation = next_gen;
                req.invalidate = false;
                req.interactive = true;
                req.viewport = Viewport {
                    center_x: base_vp.center_x.clone(),
                    center_y: base_vp.center_y.clone(),
                    span_x: base_vp.span_x * scale,
                    span_y: base_vp.span_y * scale,
                };
                worker.submit(req.clone());
                next_gen += 1;
            }
            if let Some(f) = worker.take_latest_frame() {
                last_gen = last_gen.max(f.generation);
                if f.rgba != prev_rgba {
                    distinct += 1;
                    prev_rgba = f.rgba.clone();
                }
                worker.recycle_rgba(f.rgba);
            } else {
                thread::sleep(Duration::from_millis(2));
            }
            assert!(Instant::now() < init_dl, "2-deep pipeline stalled at last_gen={last_gen}");
        }
        assert!(distinct >= 3, "expected distinct pipelined frames, got {distinct}");

        let settle_dl = Instant::now() + Duration::from_secs(3);
        loop {
            if let Some(f) = worker.take_latest_frame() {
                let done = f.generation == 10 && !f.has_pending_work;
                worker.recycle_rgba(f.rgba);
                if done {
                    break;
                }
            }
            assert!(Instant::now() < settle_dl, "timed out waiting for pipelined settle");
            thread::sleep(Duration::from_millis(5));
        }
        drop(worker);
    }

    #[test]
    fn a_picture_at_rest_reaches_the_automatic_iteration_limit() {
        use xaos_core::bigfixed::BigFixed;
        use xaos_core::fractal::{MandelbrotConfig, MandelbrotEvaluator};

        let (x, y) = (-0.743643887037151, 0.13182590420533);
        let (width, height) = (160, 120);
        let cancel = AtomicBool::new(false);
        // The formula's limit reaches its next step in each of these zooms. The second one is deep enough
        // for perturbation. The browser draws in slices.
        for (first_span, cooperative) in
            [(1e-7, false), (1e-7, true), (5e-14, false), (5e-14, true)]
        {
            let view = |frame: i32| {
                let limbs = BigFixed::required_frac_limbs(1e-20);
                let span = first_span * 0.93_f64.powi(frame);
                let (x, y) = (BigFixed::from_f64(x, limbs), BigFixed::from_f64(y, limbs));
                Viewport::at_high_precision(x, y, span)
            };
            let mut state = RenderState::new(width, height);
            let mut request = RenderRequest {
                generation: 1,
                width,
                height,
                viewport: view(0),
                formula: FormulaId::Mandel.into(),
                mode: FractalMode::Parameter,
                plane: PlaneTransform::Mu,
                z0_offset: (0.0, 0.0),
                calculation: CalculationSettings::default(),
                palette_version: 1,
                palette: TrueColorPalette::xaos_default(),
                coloring: ColoringSpec::default(),
                smooth_coloring: true,
                palette_phase: 0.0,
                filters: FilterConfig::default(),
                invalidate: true,
                iter_biased_down: false,
                iter_limit_changed: false,
                interactive: false,
                autopilot_enabled: false,
            };
            let finish = |state: &mut RenderState, request: &mut RenderRequest| {
                let deadline = Instant::now() + Duration::from_secs(20);
                let budget = cooperative.then_some(Duration::from_millis(12));
                loop {
                    let frame = state
                        .render(request, budget, &cancel, ColorImage::default(), cooperative)
                        .frame;
                    request.invalidate = false;
                    if !frame.has_pending_work {
                        return frame.stats.max_iterations;
                    }
                    assert!(Instant::now() < deadline, "the picture never finishes");
                }
            };
            let first_limit = finish(&mut state, &mut request);

            request.interactive = true;
            for frame in 1..=35 {
                request.generation += 1;
                request.viewport = view(frame);
                let budget = Some(Duration::from_millis(20));
                state.render(&request, budget, &cancel, ColorImage::default(), cooperative);
            }
            request.interactive = false;
            let limit = finish(&mut state, &mut request);

            let wanted = request
                .calculation
                .stepped_max_iterations(&request.viewport);
            assert!(
                limit >= wanted,
                "from {first_span}, cooperative: {cooperative}: {limit}"
            );

            if first_span > 1e-13 {
                let exact = MandelbrotEvaluator::new(
                    MandelbrotConfig {
                        max_iterations: limit,
                        use_periodicity: false,
                        ..MandelbrotConfig::default()
                    },
                    0.0,
                );
                let engine = &state.engine;
                for (i, sample) in engine.samples().iter().enumerate() {
                    if sample.is_interior() {
                        let x = x + engine.x_plan().coords[i % width];
                        let y = y + engine.y_plan().coords[i / width];
                        let exact = exact.evaluate_sample(x, y, false);
                        assert!(
                            exact.is_interior() || exact.iter < first_limit,
                            "point {i} still has the old limit"
                        );
                    }
                }
            }
        }
    }

    #[test]
    fn the_automatic_limit_follows_the_picture() {
        use xaos_core::bigfixed::BigFixed;

        let cancel = AtomicBool::new(false);
        // The limit found at rest, how often it changed on the way, and the formula's limit.
        let settle = |x: f64, y: f64, span: f64, budget: Option<Duration>| {
            let mut state = RenderState::new(160, 120);
            let calculation = CalculationSettings::default();
            let mut request = RenderRequest {
                generation: 1,
                width: 160,
                height: 120,
                viewport: Viewport::at_high_precision(
                    BigFixed::from_f64(x, 4),
                    BigFixed::from_f64(y, 4),
                    span,
                ),
                formula: FormulaId::Mandel.into(),
                mode: FractalMode::Parameter,
                plane: PlaneTransform::Mu,
                z0_offset: (0.0, 0.0),
                calculation,
                palette_version: 1,
                palette: TrueColorPalette::xaos_default(),
                coloring: ColoringSpec::default(),
                smooth_coloring: true,
                palette_phase: 0.0,
                filters: FilterConfig::default(),
                invalidate: true,
                iter_biased_down: false,
                iter_limit_changed: false,
                interactive: false,
                autopilot_enabled: false,
            };
            let deadline = Instant::now() + Duration::from_secs(20);
            let mut limits = Vec::new();
            loop {
                let frame = state
                    .render(&request, budget, &cancel, ColorImage::default(), budget.is_some())
                    .frame;
                request.invalidate = false;
                limits.push(frame.stats.max_iterations);
                if !frame.has_pending_work {
                    break;
                }
                assert!(Instant::now() < deadline, "the picture never finishes");
            }
            limits.dedup();
            let formula = calculation.stepped_max_iterations(&request.viewport);
            (*limits.last().unwrap(), limits.len(), formula)
        };
        for budget in [None, Some(Duration::from_millis(12))] {
            // Between touching bulbs the picture needs far more than the formula gives.
            let (limit, steps, formula) = settle(-0.7500001, 1e-4, 1e-6, budget);
            assert!(limit >= 4 * formula, "{limit} from {formula}");
            assert!(steps <= 2, "one jump, not {steps} limits");
            // The whole set, and the inside of it, gain nothing.
            let (limit, _, formula) = settle(-0.5, 0.0, 3.0, budget);
            assert_eq!(limit, formula);
            let (limit, _, formula) = settle(-0.1, 0.1, 1e-3, budget);
            assert_eq!(limit, formula);
        }
    }

    #[test]
    fn render_worker_smooth_zoom_stream_produces_updated_frames_without_starvation() {
        let worker = RenderWorker::spawn(128, 96, Arc::new(|| {}));
        let base_vp = Viewport::mandelbrot_default();
        let mut req = RenderRequest {
            generation: 1,
            width: 128,
            height: 96,
            viewport: base_vp.clone(),
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            calculation: CalculationSettings::default(),
            palette_version: 1,
            palette: TrueColorPalette::xaos_default(),
            coloring: ColoringSpec::default(),
            smooth_coloring: true,
            palette_phase: 0.0,
            filters: FilterConfig::default(),
            invalidate: true,
            iter_biased_down: false,
            iter_limit_changed: false,
            interactive: true,
            autopilot_enabled: false,
        };
        worker.submit(req.clone());

        let deadline = Instant::now() + Duration::from_secs(3);
        let mut prev_rgba = loop {
            if let Some(f) = worker.take_latest_frame() {
                let bytes = f.rgba.clone();
                worker.recycle_rgba(f.rgba);
                break bytes;
            }
            assert!(Instant::now() < deadline, "timed out waiting for initial frame");
            thread::sleep(Duration::from_millis(5));
        };

        let mut distinct_frames = 0usize;
        for step in 2..=25u64 {
            let scale = 0.88_f64.powi((step - 1) as i32);
            req.generation = step;
            req.invalidate = false;
            req.interactive = true;
            req.viewport = Viewport {
                center_x: base_vp.center_x.clone(),
                center_y: base_vp.center_y.clone(),
                span_x: base_vp.span_x * scale,
                span_y: base_vp.span_y * scale,
            };
            worker.submit(req.clone());
            thread::sleep(Duration::from_millis(4));
            if let Some(f) = worker.take_latest_frame() {
                if f.rgba != prev_rgba {
                    distinct_frames += 1;
                    prev_rgba = f.rgba.clone();
                }
                worker.recycle_rgba(f.rgba);
            }
        }
        let drain_deadline = Instant::now() + Duration::from_secs(2);
        while distinct_frames < 2 && Instant::now() < drain_deadline {
            if let Some(f) = worker.take_latest_frame() {
                if f.rgba != prev_rgba {
                    distinct_frames += 1;
                    prev_rgba = f.rgba.clone();
                }
                worker.recycle_rgba(f.rgba);
            }
            thread::sleep(Duration::from_millis(5));
        }
        assert!(
            distinct_frames >= 2,
            "expected smooth zoom stream to emit multiple distinct frames, got {distinct_frames}"
        );
        drop(worker);
    }

    #[test]
    fn render_worker_rapid_create_submit_drop_no_deadlock() {
        for _ in 0..100 {
            let worker = RenderWorker::spawn(64, 48, Arc::new(|| {}));
            worker.submit(RenderRequest {
                generation: 1,
                width: 64,
                height: 48,
                viewport: Viewport::mandelbrot_default(),
                formula: FormulaId::Mandel.into(),
                mode: FractalMode::Parameter,
                plane: PlaneTransform::Mu,
                z0_offset: (0.0, 0.0),
                calculation: CalculationSettings::default(),
                palette_version: 1,
                palette: TrueColorPalette::xaos_default(),
                coloring: ColoringSpec::default(),
                smooth_coloring: true,
                palette_phase: 0.0,
                filters: FilterConfig::default(),
                invalidate: true,
                iter_biased_down: false,
                iter_limit_changed: false,
                interactive: true,
                autopilot_enabled: false,
            });
            drop(worker);
        }
    }

    #[test]
    fn render_worker_interrupt_publishes_interrupted_frame_without_deadlock() {
        let worker = RenderWorker::spawn(256, 256, Arc::new(|| {}));
        let calc = CalculationSettings {
            manual_max_iterations: Some(4000),
            ..Default::default()
        };
        let req = RenderRequest {
            generation: 7,
            width: 256,
            height: 256,
            viewport: Viewport::mandelbrot_default(),
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            calculation: calc,
            palette_version: 1,
            palette: TrueColorPalette::xaos_default(),
            coloring: ColoringSpec::default(),
            smooth_coloring: true,
            palette_phase: 0.0,
            filters: FilterConfig::default(),
            invalidate: true,
            iter_biased_down: false,
            iter_limit_changed: false,
            interactive: false,
            autopilot_enabled: false,
        };
        worker.submit(req);
        worker.interrupt();
        let deadline = Instant::now() + Duration::from_secs(3);
        let frame = loop {
            if let Some(f) = worker.take_latest_frame() {
                break f;
            }
            assert!(Instant::now() < deadline, "interrupt deadlocked completed generation");
            thread::sleep(Duration::from_millis(5));
        };
        assert_eq!(frame.generation, 7);
        assert!(!frame.has_pending_work);
        assert!(!frame.stats.incomplete);
    }

    #[test]
    fn a_zoom_step_stops_antialiasing_but_not_the_calculation() {
        let mut state = RenderState::new(96, 72);
        let waiting = Arc::new(AtomicBool::new(false));
        state.set_zoom_waiting(Arc::clone(&waiting));
        let mut request = RenderRequest {
            generation: 1,
            width: 96,
            height: 72,
            viewport: Viewport::mandelbrot_default(),
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            calculation: CalculationSettings::default(),
            palette_version: 1,
            palette: TrueColorPalette::xaos_default(),
            coloring: ColoringSpec::default(),
            smooth_coloring: false,
            palette_phase: 0.0,
            filters: FilterConfig::default(),
            invalidate: true,
            iter_biased_down: false,
            iter_limit_changed: false,
            interactive: false,
            autopilot_enabled: false,
        };
        let cancel = AtomicBool::new(false);
        let mut draw = |request: &RenderRequest| {
            let frame = state.render(request, None, &cancel, ColorImage::default(), false).frame;
            (frame.interrupted, state.engine.samples().to_vec())
        };

        // A picture to zoom from. Without one, the zoom step would stop the calculation as well.
        assert!(!draw(&request).0);
        request.invalidate = false;
        request.viewport.zoom_toward_offset(0.0, 0.0, 1.1);
        request.filters.antialias.enabled = true;
        waiting.store(true, Ordering::Release);

        let (interrupted, samples) = draw(&request);
        assert!(interrupted, "the zoom step has to wait for antialiasing");
        waiting.store(false, Ordering::Release);
        let (interrupted, finished) = draw(&request);
        assert!(!interrupted);
        assert!(samples == finished, "the calculation was cut short");

        // Steps that follow each other must not stop one another.
        waiting.store(true, Ordering::Release);
        request.interactive = true;
        assert!(!draw(&request).0);
    }

    #[test]
    fn render_worker_interactive_stream_defers_settled_pass_until_idle() {
        let worker = RenderWorker::spawn(128, 96, Arc::new(|| {}));
        let base_vp = Viewport::mandelbrot_default();
        let mut req = RenderRequest {
            generation: 1,
            width: 128,
            height: 96,
            viewport: base_vp.clone(),
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            calculation: CalculationSettings::default(),
            palette_version: 1,
            palette: TrueColorPalette::xaos_default(),
            coloring: ColoringSpec::default(),
            smooth_coloring: true,
            palette_phase: 0.0,
            filters: FilterConfig::default(),
            invalidate: true,
            iter_biased_down: false,
            iter_limit_changed: false,
            interactive: true,
            autopilot_enabled: false,
        };
        worker.submit(req.clone());

        let deadline = Instant::now() + Duration::from_secs(3);
        loop {
            if let Some(f) = worker.take_latest_frame() {
                let done = f.generation == 1;
                worker.recycle_rgba(f.rgba);
                if done {
                    break;
                }
            }
            assert!(Instant::now() < deadline, "timed out waiting for gen 1");
            thread::sleep(Duration::from_millis(2));
        }

        // Submit interactive requests spaced 12 ms apart (< INTERACTIVE_SETTLE_DELAY):
        // none of them should be forced to wait on a settled btrace pass.
        for step in 2..=6u64 {
            thread::sleep(Duration::from_millis(12));
            let scale = 0.90_f64.powi((step - 1) as i32);
            req.generation = step;
            req.invalidate = false;
            req.interactive = true;
            req.viewport = Viewport {
                center_x: base_vp.center_x.clone(),
                center_y: base_vp.center_y.clone(),
                span_x: base_vp.span_x * scale,
                span_y: base_vp.span_y * scale,
            };
            worker.submit(req.clone());
            let step_dl = Instant::now() + Duration::from_secs(2);
            loop {
                if let Some(f) = worker.take_latest_frame() {
                    if f.generation == step {
                        assert!(
                            !f.stats.used_btrace,
                            "interactive frame {step} should not stall on a settled btrace pass"
                        );
                        worker.recycle_rgba(f.rgba);
                        break;
                    }
                    worker.recycle_rgba(f.rgba);
                }
                assert!(Instant::now() < step_dl, "timed out waiting for gen {step}");
                thread::sleep(Duration::from_millis(2));
            }
        }

        // Once interactive requests stop, the settled refinement pass runs automatically
        // and clears `has_pending_work`.
        let settle_dl = Instant::now() + Duration::from_secs(3);
        loop {
            if let Some(f) = worker.take_latest_frame() {
                let settled = f.generation == 6 && !f.has_pending_work;
                worker.recycle_rgba(f.rgba);
                if settled {
                    break;
                }
            }
            assert!(
                Instant::now() < settle_dl,
                "timed out waiting for deferred settled pass to clear has_pending_work"
            );
            thread::sleep(Duration::from_millis(5));
        }
        drop(worker);
    }
}
