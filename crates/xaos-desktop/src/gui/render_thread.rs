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

//! Dedicated background render thread running [`ZoomEngine`] off the UI thread.
//!
//! Uses a latest-request mailbox with automatic settled refinement and recycled
//! RGBA frame buffers so the `egui` studio shell stays responsive at 60–120 Hz.

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Condvar, Mutex};
use std::thread::{self, JoinHandle};
use std::time::{Duration, Instant};

use xaos_core::filters::{CoordMapping, FilterConfig, FilterPipeline};
use xaos_core::fractal::{FormulaId, FractalMode, PlaneTransform};
use xaos_core::nav::{score_sample_grid, AutopilotTileScore, CalculationSettings};
use xaos_core::palette::{ColoringSpec, TrueColor, TrueColorPalette};
use xaos_core::viewport::Viewport;
use xaos_core::zoom::{FrameStats, ZoomEngine};

const INTERACTIVE_FRAME_BUDGET: Duration = Duration::from_millis(20);
const INTERACTIVE_SETTLE_DELAY: Duration = Duration::from_millis(45);
const BLUR_FRAME_DELAY: Duration = Duration::from_millis(16);

/// Snapshot of state sent from the UI thread to the background [`RenderWorker`].
#[derive(Clone, Debug)]
pub struct RenderRequest {
    pub generation: u64,
    pub width: usize,
    pub height: usize,
    pub viewport: Viewport,
    pub formula: FormulaId,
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

/// Completed RGBA8 frame produced by the background [`RenderWorker`].
#[derive(Clone, Debug)]
pub struct CompletedFrame {
    pub generation: u64,
    pub width: usize,
    pub height: usize,
    pub rgba: Vec<u8>,
    pub stats: FrameStats,
    pub frame_ms: f64,
    pub has_pending_work: bool,
    pub interrupted: bool,
    pub autopilot_score: Option<(Option<AutopilotTileScore>, f64)>,
}

/// Converts packed `0x00RRGGBB` truecolor pixels into unmultiplied RGBA8 bytes.
#[inline]
fn pack_truecolor_slice(pixels: &[TrueColor], out: &mut [u8]) {
    debug_assert_eq!(out.len(), pixels.len() * 4);
    let (src_chunks, src_rem) = pixels.as_chunks::<8>();
    let (dst_chunks, dst_rem) = out.as_chunks_mut::<32>();
    for (src, dst) in src_chunks.iter().zip(dst_chunks.iter_mut()) {
        for (i, &px) in src.iter().enumerate() {
            let bytes = ((px << 8) | 0xFF).to_be_bytes();
            let off = i * 4;
            dst[off..off + 4].copy_from_slice(&bytes);
        }
    }
    for (&px, dst) in src_rem.iter().zip(dst_rem.as_chunks_mut::<4>().0.iter_mut()) {
        *dst = ((px << 8) | 0xFF).to_be_bytes();
    }
}

/// Converts packed `0x00RRGGBB` truecolor pixels into unmultiplied RGBA8 bytes.
pub fn pack_truecolor_to_rgba(pixels: &[TrueColor], out: &mut Vec<u8>) {
    let needed = pixels.len().saturating_mul(4);
    out.resize(needed, 255);
    pack_truecolor_slice(pixels, &mut out[..needed]);
}

/// Parallel variant of [`pack_truecolor_to_rgba`] used for HiDPI/4K+ framebuffers.
pub fn pack_truecolor_to_rgba_parallel(
    pixels: &[TrueColor],
    out: &mut Vec<u8>,
    pool: &xaos_core::zoom::WorkerPool,
) {
    if pool.num_threads() <= 1 || pixels.len() < 1_000_000 {
        pack_truecolor_to_rgba(pixels, out);
        return;
    }
    let needed = pixels.len().saturating_mul(4);
    out.resize(needed, 255);
    let num_chunks = (pool.num_threads() * 2).max(1);
    let chunk_pixels = pixels.len().div_ceil(num_chunks).next_multiple_of(8);
    pool.par_chunks_mut(&mut out[..needed], chunk_pixels * 4, |chunk_idx, dst| {
        let start = chunk_idx * chunk_pixels;
        let count = dst.len() / 4;
        pack_truecolor_slice(&pixels[start..start + count], dst);
    });
}

/// Background worker owning a [`ZoomEngine`] and producing double-buffered RGBA frames.
pub struct RenderWorker {
    pending: Arc<(Mutex<Option<RenderRequest>>, Condvar)>,
    completed: Arc<Mutex<Option<CompletedFrame>>>,
    recycle_buf: Arc<Mutex<Option<Vec<u8>>>>,
    cancel_flag: Arc<AtomicBool>,
    shutdown: Arc<AtomicBool>,
    handle: Option<JoinHandle<()>>,
}

impl RenderWorker {
    /// Spawns a dedicated render thread. `on_frame_ready` is invoked after each
    /// completed frame (typically calling `egui::Context::request_repaint()`).
    pub fn spawn(
        initial_width: usize,
        initial_height: usize,
        on_frame_ready: Arc<dyn Fn() + Send + Sync>,
    ) -> Self {
        let pending = Arc::new((Mutex::new(None::<RenderRequest>), Condvar::new()));
        let completed = Arc::new(Mutex::new(None::<CompletedFrame>));
        let recycle_buf = Arc::new(Mutex::new(None::<Vec<u8>>));
        let cancel_flag = Arc::new(AtomicBool::new(false));
        let shutdown = Arc::new(AtomicBool::new(false));

        let pending_t = Arc::clone(&pending);
        let completed_t = Arc::clone(&completed);
        let recycle_t = Arc::clone(&recycle_buf);
        let cancel_t = Arc::clone(&cancel_flag);
        let shutdown_t = Arc::clone(&shutdown);

        let init_w = initial_width.max(1);
        let init_h = initial_height.max(1);

        let handle = thread::Builder::new()
            .name("xaos-render".to_string())
            .spawn(move || {
                worker_loop(
                    init_w,
                    init_h,
                    pending_t,
                    completed_t,
                    recycle_t,
                    cancel_t,
                    shutdown_t,
                    on_frame_ready,
                );
            })
            .expect("failed to spawn xaos-render thread");

        Self {
            pending,
            completed,
            recycle_buf,
            cancel_flag,
            shutdown,
            handle: Some(handle),
        }
    }

    /// Requests cooperative mid-frame cancellation of any in-flight render pass.
    pub fn interrupt(&self) {
        self.cancel_flag.store(true, Ordering::Release);
    }

    /// Submits a render request, cancelling an in-flight pass only on hard invalidation
    /// (`req.invalidate == true`) so smooth zoom streams never starve themselves.
    /// Coalesces with any unconsumed pending request while preserving `invalidate`
    /// and `iter_biased_down`.
    pub fn submit(&self, mut req: RenderRequest) {
        if req.invalidate {
            self.cancel_flag.store(true, Ordering::Release);
        }
        let (lock, cvar) = &*self.pending;
        let mut slot = lock.lock().unwrap_or_else(|e| e.into_inner());
        if let Some(prev) = slot.take() {
            req.invalidate |= prev.invalidate;
            req.iter_biased_down |= prev.iter_biased_down;
            req.iter_limit_changed |= prev.iter_limit_changed;
        }
        *slot = Some(req);
        cvar.notify_one();
    }

    /// Takes the most recently completed frame, if any.
    pub fn take_latest_frame(&self) -> Option<CompletedFrame> {
        self.completed
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .take()
    }

    /// Returns a previously uploaded RGBA buffer to the worker for reuse.
    pub fn recycle_rgba(&self, buf: Vec<u8>) {
        let mut slot = self.recycle_buf.lock().unwrap_or_else(|e| e.into_inner());
        *slot = Some(buf);
    }
}

impl Drop for RenderWorker {
    fn drop(&mut self) {
        self.cancel_flag.store(true, Ordering::Release);
        {
            let (lock, cvar) = &*self.pending;
            let _guard = lock.lock().unwrap_or_else(|e| e.into_inner());
            self.shutdown.store(true, Ordering::Release);
            cvar.notify_all();
        }
        if let Some(handle) = self.handle.take() {
            let _ = handle.join();
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn worker_loop(
    init_w: usize,
    init_h: usize,
    pending: Arc<(Mutex<Option<RenderRequest>>, Condvar)>,
    completed: Arc<Mutex<Option<CompletedFrame>>>,
    recycle_buf: Arc<Mutex<Option<Vec<u8>>>>,
    cancel_flag: Arc<AtomicBool>,
    shutdown: Arc<AtomicBool>,
    on_frame_ready: Arc<dyn Fn() + Send + Sync>,
) {
    let presets = TrueColorPalette::presets();
    let default_calc = CalculationSettings::default();
    let default_vp = Viewport::mandelbrot_default();
    let mut engine = ZoomEngine::new(
        init_w,
        init_h,
        default_calc.to_mandelbrot_config(&default_vp),
        presets[0].1.clone(),
    );
    let mut active_palette_ver: u64 = 0;
    let mut last_max_iter: u32 = default_calc.effective_max_iterations(&default_vp);
    let mut last_screen_size = (init_w, init_h);
    let mut last_formula = FormulaId::Mandel;
    let mut last_mode = FractalMode::Parameter;
    let mut last_plane = PlaneTransform::Mu;
    let mut pipeline = FilterPipeline::new();
    let mut out_pixels: Vec<TrueColor> = vec![0; init_w * init_h];
    let mut ema_frame_ms = 0.0_f64;
    let mut continue_req: Option<(RenderRequest, Duration)> = None;
    let mut last_blur_tick = Instant::now();

    loop {
        if shutdown.load(Ordering::Acquire) {
            break;
        }

        let req = {
            let (lock, cvar) = &*pending;
            let mut slot = lock.lock().unwrap_or_else(|e| e.into_inner());
            loop {
                if shutdown.load(Ordering::Acquire) {
                    return;
                }
                if let Some(next) = slot.take() {
                    continue_req = None;
                    cancel_flag.store(false, Ordering::Release);
                    break next;
                }
                if let Some((refine, delay)) = continue_req.take() {
                    if !delay.is_zero() {
                        let (next_slot, _) = cvar
                            .wait_timeout(slot, delay)
                            .unwrap_or_else(|e| e.into_inner());
                        slot = next_slot;
                        if shutdown.load(Ordering::Acquire) {
                            return;
                        }
                        if let Some(next) = slot.take() {
                            cancel_flag.store(false, Ordering::Release);
                            break next;
                        }
                    }
                    cancel_flag.store(false, Ordering::Release);
                    break refine;
                }
                slot = cvar.wait(slot).unwrap_or_else(|e| e.into_inner());
            }
        };

        let w = req.width.max(1);
        let h = req.height.max(1);
        if (w, h) != last_screen_size
            || req.formula != last_formula
            || !req.mode.same_as(&last_mode)
            || req.plane != last_plane
            || req.invalidate
        {
            pipeline.reset_temporal();
            last_screen_size = (w, h);
            last_formula = req.formula;
            last_mode = req.mode.clone();
            last_plane = req.plane;
        }
        if req.invalidate {
            engine.invalidate();
        }

        pipeline.set_config(req.filters);
        let mapping: CoordMapping = pipeline.prepare_mapping(w, h, req.interactive, ema_frame_ms);
        if mapping.render_width != engine.width() || mapping.render_height != engine.height() {
            engine.resize(mapping.render_width, mapping.render_height);
        }
        engine.set_exact_rotation_rad(mapping.exact_rotation_rad);

        // Sync fractal spec / calculation config (excluding max_iterations handled below).
        let mut spec = engine.spec().clone();
        spec.formula = req.formula;
        spec.mode = req.mode.clone();
        spec.plane = req.plane;
        spec.z0_offset = req.z0_offset;
        spec.bailout_sq = req.calculation.bailout_radius_sq.max(0.0);
        spec.use_periodicity = req.calculation.use_periodicity;
        engine.set_spec(spec);

        if req.calculation.adaptive_solid_guess {
            engine.set_adaptive_solid_guess(true);
        } else {
            engine.set_solid_guess_range(req.calculation.solid_guess_range);
        }
        engine.set_force_perturbation(req.calculation.force_perturbation);

        // Sync iteration limit smoothly unless invalidated, biased downward, or explicitly manual.
        let target_iter = req.calculation.effective_max_iterations(&req.viewport);
        let current_iter = last_max_iter.max(1);
        if req.invalidate
            || req.iter_biased_down
            || req.iter_limit_changed
            || (req.calculation.manual_max_iterations.is_some() && target_iter != current_iter)
        {
            engine.set_max_iterations(target_iter);
        } else if target_iter > current_iter.saturating_add(current_iter / 4)
            || target_iter < current_iter.saturating_sub(current_iter / 3)
        {
            engine.update_max_iterations_smooth(target_iter);
        }

        // Sync palette, coloring mode, and phase (deferred until `render_frame_cancellable`).
        engine.set_coloring_deferred(req.coloring);
        if req.palette_version != active_palette_ver {
            active_palette_ver = req.palette_version;
            engine.set_palette_phase_deferred(req.palette_phase);
            engine.set_palette_deferred(req.palette.clone());
        } else {
            engine.set_palette_phase_deferred(req.palette_phase);
        }

        let mut rect = req.viewport.complex_rect(w, h);
        if mapping.base_render_width != w || mapping.base_render_height != h {
            rect.half_width *= mapping.base_render_width as f64 / w as f64;
            rect.half_height *= mapping.base_render_height as f64 / h as f64;
        }
        let budget = if req.interactive {
            Some(INTERACTIVE_FRAME_BUDGET)
        } else {
            None
        };

        let t0 = Instant::now();
        let stats = engine.render_frame_cancellable(rect.clone(), budget, Some(&cancel_flag));
        let mut was_cancelled = cancel_flag.load(Ordering::Acquire);
        let mut autopilot_score = None;
        let mut used_identity_passthrough = false;
        if !was_cancelled {
            let now_blur = Instant::now();
            let blur_dt = now_blur.duration_since(last_blur_tick).as_secs_f64();
            last_blur_tick = now_blur;
            if pipeline.passthrough_if_identity(mapping) {
                used_identity_passthrough = true;
            } else {
                out_pixels.resize(w * h, 0);
                let _aa_stats = pipeline.apply_full_frame_dt_cancellable(
                    &engine,
                    &rect,
                    req.interactive,
                    mapping,
                    blur_dt,
                    &mut out_pixels,
                    Some(&cancel_flag),
                );
                was_cancelled = cancel_flag.load(Ordering::Acquire);
            }
        }
        if was_cancelled {
            let no_newer_pending = {
                let (lock, _) = &*pending;
                let slot = lock.lock().unwrap_or_else(|e| e.into_inner());
                slot.is_none() && !shutdown.load(Ordering::Acquire)
            };
            if no_newer_pending {
                let frame = CompletedFrame {
                    generation: req.generation,
                    width: w,
                    height: h,
                    rgba: Vec::new(),
                    stats: FrameStats {
                        width: w,
                        height: h,
                        max_iterations: stats.max_iterations,
                        incomplete: false,
                        ..Default::default()
                    },
                    frame_ms: t0.elapsed().as_secs_f64() * 1000.0,
                    has_pending_work: false,
                    interrupted: true,
                    autopilot_score: None,
                };
                let old_frame = {
                    let mut slot = completed.lock().unwrap_or_else(|e| e.into_inner());
                    slot.replace(frame)
                };
                if let Some(old) = old_frame {
                    if !old.rgba.is_empty() {
                        let mut rslot = recycle_buf.lock().unwrap_or_else(|e| e.into_inner());
                        *rslot = Some(old.rgba);
                    }
                }
                on_frame_ready();
            }
            continue;
        }
        if req.autopilot_enabled {
            autopilot_score = Some(score_sample_grid(
                engine.width(),
                engine.height(),
                engine.samples(),
                12,
                12,
            ));
        }
        let frame_ms = t0.elapsed().as_secs_f64() * 1000.0;
        ema_frame_ms = if ema_frame_ms == 0.0 {
            frame_ms
        } else {
            ema_frame_ms * 0.75 + frame_ms * 0.25
        };
        last_max_iter = stats.max_iterations;

        let mut rgba = recycle_buf
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .take()
            .unwrap_or_default();
        let pack_src = if used_identity_passthrough {
            engine.pixels()
        } else {
            &out_pixels
        };
        pack_truecolor_to_rgba_parallel(pack_src, &mut rgba, engine.worker_pool());

        let engine_pending = engine.has_pending_work();
        let blur_pending = !pipeline.is_temporal_settled();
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
            interrupted: false,
            autopilot_score,
        };

        let old_frame = {
            let mut slot = completed.lock().unwrap_or_else(|e| e.into_inner());
            slot.replace(frame)
        };
        if let Some(old) = old_frame {
            let mut rslot = recycle_buf.lock().unwrap_or_else(|e| e.into_inner());
            *rslot = Some(old.rgba);
        }

        on_frame_ready();

        // Automatically run a settled refinement pass if this frame was interactive,
        // downsampled, timed out, or still has background orbit/interior/blur refinement pending.
        if needs_immediate_refine || blur_pending {
            let was_interactive = req.interactive;
            let mut next = req;
            next.invalidate = false;
            next.iter_biased_down = false;
            next.iter_limit_changed = false;
            if was_interactive && stats.incomplete {
                // Keep refining incomplete interactive frames in budgeted slices so the UI
                // stays responsive instead of blocking on a full unbudgeted pass.
                next.interactive = true;
                continue_req = Some((next, Duration::ZERO));
            } else if needs_immediate_refine {
                next.interactive = false;
                let delay = if was_interactive {
                    // Give the UI thread one-to-two vsync ticks to submit the next zoom frame
                    // before launching an unbudgeted settled refinement pass.
                    INTERACTIVE_SETTLE_DELAY
                } else {
                    Duration::ZERO
                };
                continue_req = Some((next, delay));
            } else {
                next.interactive = false;
                continue_req = Some((next, BLUR_FRAME_DELAY));
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::AtomicUsize;

    #[test]
    fn pack_truecolor_to_rgba_preserves_rgb_and_opaque_alpha() {
        let pixels = [0x0012_3456, 0x00AB_CDEF, 0x0000_0000];
        let mut rgba = Vec::new();
        pack_truecolor_to_rgba(&pixels, &mut rgba);
        assert_eq!(
            rgba,
            vec![0x12, 0x34, 0x56, 0xFF, 0xAB, 0xCD, 0xEF, 0xFF, 0x00, 0x00, 0x00, 0xFF]
        );
    }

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
            formula: FormulaId::Mandel,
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
        assert_eq!(frame.rgba.len(), 64 * 48 * 4);
        assert!(frame.stats.max_iterations > 0);
        assert!(hits.load(Ordering::Relaxed) >= 1);
        worker.recycle_rgba(frame.rgba);
        drop(worker);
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
            formula: FormulaId::Mandel,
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
    fn render_worker_pipelined_2_deep_stream_advances_and_settles_cleanly() {
        let worker = RenderWorker::spawn(128, 96, Arc::new(|| {}));
        let base_vp = Viewport::mandelbrot_default();
        let mut req = RenderRequest {
            generation: 1,
            width: 128,
            height: 96,
            viewport: base_vp.clone(),
            formula: FormulaId::Mandel,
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
        let mut prev_rgba = Vec::new();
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
    fn render_worker_smooth_zoom_stream_produces_updated_frames_without_starvation() {
        let worker = RenderWorker::spawn(128, 96, Arc::new(|| {}));
        let base_vp = Viewport::mandelbrot_default();
        let mut req = RenderRequest {
            generation: 1,
            width: 128,
            height: 96,
            viewport: base_vp.clone(),
            formula: FormulaId::Mandel,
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
                formula: FormulaId::Mandel,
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
    fn pack_truecolor_parallel_matches_scalar_and_handles_tail() {
        let len = 1_000_005;
        let pixels: Vec<TrueColor> = (0..len)
            .map(|i| (((i * 37) & 0xFF) << 16 | ((i * 91) & 0xFF) << 8 | ((i * 13) & 0xFF)) as u32)
            .collect();
        let mut seq = Vec::new();
        let mut par = Vec::new();
        pack_truecolor_to_rgba(&pixels, &mut seq);
        let engine = ZoomEngine::new(
            16,
            16,
            CalculationSettings::default().to_mandelbrot_config(&Viewport::mandelbrot_default()),
            TrueColorPalette::xaos_default(),
        );
        pack_truecolor_to_rgba_parallel(&pixels, &mut par, engine.worker_pool());
        assert_eq!(seq, par);
        assert_eq!(&seq[..4], &[0, 0, 0, 255]);
        let mut tail_seq = Vec::new();
        pack_truecolor_to_rgba(&pixels[..11], &mut tail_seq);
        assert_eq!(tail_seq, seq[..44]);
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
            formula: FormulaId::Mandel,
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
    fn render_worker_interactive_stream_defers_settled_pass_until_idle() {
        let worker = RenderWorker::spawn(128, 96, Arc::new(|| {}));
        let base_vp = Viewport::mandelbrot_default();
        let mut req = RenderRequest {
            generation: 1,
            width: 128,
            height: 96,
            viewport: base_vp.clone(),
            formula: FormulaId::Mandel,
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
