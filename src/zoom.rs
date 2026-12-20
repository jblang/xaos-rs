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
//! - Arbitrary-precision perturbation theory with Zhuoran rebasing & automatic rescaling

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{mpsc, Arc};
use std::thread::{self, JoinHandle};
use std::time::{Duration, Instant};

use crate::bigfixed::BigFixed;
use crate::btrace::render_boundary_trace;
use crate::mandelbrot::{
    ExhaustionTracker, MandelbrotConfig, MandelbrotEvaluator, PerturbationEvaluator,
    PixelEvaluator, ReferenceOrbit,
};
use crate::palette::{TrueColor, TrueColorPalette};
use crate::viewport::ComplexRect;

// --- Dynamic programming fixed-point & cost constants ---

const FIXED_POINT_SCALE: i32 = 64;
const MAX_REUSE_OFFSET: i32 = 4;
const MAX_REUSE_FIXED: i32 = MAX_REUSE_OFFSET * FIXED_POINT_SCALE;

const RING_WIDTH: usize = (2 * MAX_REUSE_OFFSET) as usize;
const RING_MASK: usize = RING_WIDTH - 1;
const RING_SHIFT: usize = 3;

const FRESH_CALC_COST: u32 = (MAX_REUSE_FIXED as u32) * (MAX_REUSE_FIXED as u32);
const NONE_NODE: u32 = u32::MAX;
const RETROACTIVE_FRESH_BIT: u32 = 0x8000_0000;
const NODE_INDEX_MASK: u32 = !RETROACTIVE_FRESH_BIT;

const NONE_SLOT: u32 = u32::MAX;
pub const DEFAULT_SOLID_GUESS_RANGE: usize = 3;

/// Switch automatically from standard `f64` to perturbation theory below this pixel step.
/// `1e-11` switches around `~4e8x` zoom, giving 4+ orders of magnitude of safety margin before
/// `f64` precision limits.
const PERTURBATION_PIXEL_STEP_THRESHOLD: f64 = 1e-11;

/// Switch perturbation theory from unscaled `dz` to rescaled `u = dz / scale` below this span.
const RESCALE_SPAN_THRESHOLD: f64 = 1e-130;

/// Maximum number of zoom-in snapshots retained for instant zoom-out pixel reuse.
const MAX_KEYFRAMES: usize = 8;

/// How often (in tasks) `calculate_prioritized` polls `Instant::now()`.
const DEADLINE_CHECK_STRIDE: usize = 4;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(transparent)]
struct DpBacklink(u32);

impl DpBacklink {
    #[inline(always)]
    const fn normal(node_index: u32) -> Self {
        Self(node_index)
    }

    #[inline(always)]
    const fn retroactive_fresh(node_index: u32) -> Self {
        debug_assert!(node_index != NONE_NODE && (node_index & RETROACTIVE_FRESH_BIT) == 0);
        Self(node_index | RETROACTIVE_FRESH_BIT)
    }

    #[inline(always)]
    const fn is_retroactive_fresh(self) -> bool {
        self.0 != NONE_NODE && (self.0 & RETROACTIVE_FRESH_BIT) != 0
    }

    #[inline(always)]
    const fn node_index(self) -> u32 {
        if self.0 == NONE_NODE {
            NONE_NODE
        } else {
            self.0 & NODE_INDEX_MASK
        }
    }
}

/// Single dynamic programming state entry (8 bytes, half the size of C's 16-byte `dyn_data`).
#[derive(Clone, Copy, Debug)]
#[repr(C)]
struct DpNode {
    cost: u32,
    prev: DpBacklink,
}

impl Default for DpNode {
    fn default() -> Self {
        Self {
            cost: 0,
            prev: DpBacklink(NONE_NODE),
        }
    }
}

/// Structure-of-Arrays per-axis reallocation plan (`realloc_t` in `zoom.cpp`).
///
/// Storing each field contiguously dramatically reduces cache-line waste when scanning
/// `needs_pixels`, `coords`, or `source_index` in hot loops.
#[derive(Clone, Debug, Default)]
pub struct AxisPlan {
    pub coords: Vec<f64>,
    pub priorities: Vec<f64>,
    pub source_index: Vec<usize>,
    pub needs_calc: Vec<bool>,
    pub needs_pixels: Vec<bool>,
    pub mirror_source: Vec<u32>,
    pub mirror_target: Vec<u32>,
}

impl AxisPlan {
    pub fn with_len(size: usize) -> Self {
        Self {
            coords: vec![0.0; size],
            priorities: vec![0.0; size],
            source_index: vec![0; size],
            needs_calc: vec![false; size],
            needs_pixels: vec![false; size],
            mirror_source: vec![NONE_SLOT; size],
            mirror_target: vec![NONE_SLOT; size],
        }
    }

    pub fn resize(&mut self, size: usize) {
        self.coords.resize(size, 0.0);
        self.priorities.resize(size, 0.0);
        self.source_index.resize(size, 0);
        self.needs_calc.resize(size, false);
        self.needs_pixels.resize(size, false);
        self.mirror_source.resize(size, NONE_SLOT);
        self.mirror_target.resize(size, NONE_SLOT);
    }

    #[inline(always)]
    pub fn len(&self) -> usize {
        self.coords.len()
    }

    #[inline(always)]
    pub fn is_empty(&self) -> bool {
        self.coords.is_empty()
    }

    #[inline(always)]
    pub fn mirror_source_opt(&self, idx: usize) -> Option<usize> {
        let v = self.mirror_source[idx];
        if v == NONE_SLOT {
            None
        } else {
            Some(v as usize)
        }
    }

    #[inline(always)]
    pub fn has_mirror_target(&self, idx: usize) -> bool {
        self.mirror_target[idx] != NONE_SLOT
    }
}

#[derive(Default)]
struct DpWorkspace {
    fixed_old_pos: Vec<i32>,
    best_prev: Vec<u32>,
    best_curr: Vec<u32>,
    dp_nodes: Vec<DpNode>,
}

impl DpWorkspace {
    fn prepare(&mut self, size: usize) {
        self.fixed_old_pos.clear();
        self.fixed_old_pos.resize(size + 1, i32::MAX);

        self.best_prev.clear();
        self.best_prev.resize(size, NONE_NODE);

        self.best_curr.clear();
        self.best_curr.resize(size, NONE_NODE);

        let needed_nodes = size * (RING_WIDTH + 1);
        if self.dp_nodes.len() < needed_nodes {
            self.dp_nodes.resize(needed_nodes, DpNode::default());
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct CopySpan {
    src_start: usize,
    dst_start: usize,
    len: usize,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct GapFillSpan {
    src_x: usize,
    dst_start: usize,
    dst_end: usize,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum AxisKind {
    Column,
    Row,
}

#[derive(Clone, Copy, Debug)]
struct AxisTask {
    axis: AxisKind,
    index: usize,
    priority: f64,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum InterpolationMode {
    PanOrMixed,
    ZoomIn,
    ZoomOut,
}

/// Cached zoom-in snapshot used to reuse off-screen pixels when zooming back out.
#[derive(Clone)]
struct Keyframe {
    origin_x: BigFixed,
    origin_y: BigFixed,
    half_width: f64,
    half_height: f64,
    x_offsets: Vec<f64>,
    y_offsets: Vec<f64>,
    pixels: Vec<TrueColor>,
    max_iterations: u32,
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

enum OrbitJob {
    Compute {
        job_id: u64,
        c_re: BigFixed,
        c_im: BigFixed,
        max_iterations: u32,
        bailout_sq: f64,
        cancel: Arc<AtomicBool>,
    },
    Extend {
        job_id: u64,
        orbit: ReferenceOrbit,
        new_max_iterations: u32,
        bailout_sq: f64,
        cancel: Arc<AtomicBool>,
    },
    Shutdown,
}

/// Pure-`std` background worker for computing or incrementally extending perturbation
/// reference orbits without stalling the interactive zooming thread.
struct OrbitWorker {
    job_tx: Option<mpsc::Sender<OrbitJob>>,
    result_rx: Option<mpsc::Receiver<(u64, ReferenceOrbit)>>,
    active_cancel: Option<Arc<AtomicBool>>,
    latest_job_id: u64,
    in_flight: bool,
    handle: Option<JoinHandle<()>>,
}

impl Default for OrbitWorker {
    fn default() -> Self {
        Self::new()
    }
}

impl OrbitWorker {
    fn new() -> Self {
        Self {
            job_tx: None,
            result_rx: None,
            active_cancel: None,
            latest_job_id: 0,
            in_flight: false,
            handle: None,
        }
    }

    fn ensure_started(&mut self) {
        if self.job_tx.is_some() {
            return;
        }
        let (job_tx, job_rx) = mpsc::channel::<OrbitJob>();
        let (result_tx, result_rx) = mpsc::channel::<(u64, ReferenceOrbit)>();
        let handle = thread::spawn(move || {
            while let Ok(job) = job_rx.recv() {
                match job {
                    OrbitJob::Compute {
                        job_id,
                        c_re,
                        c_im,
                        max_iterations,
                        bailout_sq,
                        cancel,
                    } => {
                        if let Some(orbit) = ReferenceOrbit::compute_cancellable(
                            &c_re,
                            &c_im,
                            max_iterations,
                            bailout_sq,
                            Some(&cancel),
                        ) {
                            if !cancel.load(Ordering::Relaxed) {
                                let _ = result_tx.send((job_id, orbit));
                            }
                        }
                    }
                    OrbitJob::Extend {
                        job_id,
                        mut orbit,
                        new_max_iterations,
                        bailout_sq,
                        cancel,
                    } => {
                        if orbit.extend_cancellable(
                            new_max_iterations,
                            bailout_sq,
                            Some(&cancel),
                        ) && !cancel.load(Ordering::Relaxed)
                        {
                            let _ = result_tx.send((job_id, orbit));
                        }
                    }
                    OrbitJob::Shutdown => break,
                }
            }
        });
        self.job_tx = Some(job_tx);
        self.result_rx = Some(result_rx);
        self.handle = Some(handle);
    }

    fn submit_compute(&mut self, c_re: BigFixed, c_im: BigFixed, max_iterations: u32, bailout_sq: f64) {
        self.ensure_started();
        self.cancel_in_flight();
        self.latest_job_id += 1;
        let cancel = Arc::new(AtomicBool::new(false));
        let job_id = self.latest_job_id;
        if let Some(tx) = &self.job_tx {
            let _ = tx.send(OrbitJob::Compute {
                job_id,
                c_re,
                c_im,
                max_iterations,
                bailout_sq,
                cancel: Arc::clone(&cancel),
            });
            self.active_cancel = Some(cancel);
            self.in_flight = true;
        }
    }

    fn submit_extend(&mut self, orbit: ReferenceOrbit, new_max_iterations: u32, bailout_sq: f64) {
        self.ensure_started();
        self.cancel_in_flight();
        self.latest_job_id += 1;
        let cancel = Arc::new(AtomicBool::new(false));
        let job_id = self.latest_job_id;
        if let Some(tx) = &self.job_tx {
            let _ = tx.send(OrbitJob::Extend {
                job_id,
                orbit,
                new_max_iterations,
                bailout_sq,
                cancel: Arc::clone(&cancel),
            });
            self.active_cancel = Some(cancel);
            self.in_flight = true;
        }
    }

    fn cancel_in_flight(&mut self) {
        if let Some(flag) = self.active_cancel.take() {
            flag.store(true, Ordering::Relaxed);
        }
        self.latest_job_id += 1;
        self.in_flight = false;
    }

    fn try_recv(&mut self) -> Option<ReferenceOrbit> {
        let rx = self.result_rx.as_ref()?;
        let mut latest = None;
        while let Ok((job_id, orbit)) = rx.try_recv() {
            if job_id == self.latest_job_id {
                latest = Some(orbit);
                self.in_flight = false;
                self.active_cancel = None;
            }
        }
        latest
    }

    #[inline(always)]
    fn is_in_flight(&self) -> bool {
        self.in_flight
    }
}

impl Drop for OrbitWorker {
    fn drop(&mut self) {
        self.cancel_in_flight();
        if let Some(tx) = self.job_tx.take() {
            let _ = tx.send(OrbitJob::Shutdown);
        }
        if let Some(handle) = self.handle.take() {
            let _ = handle.join();
        }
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
    keyframes: Vec<Keyframe>,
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
            keyframes: Vec::with_capacity(MAX_KEYFRAMES),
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
            self.keyframes.clear();
        }
    }

    /// Updates `max_iterations` without discarding cached pixels or resetting the frame.
    ///
    /// When increasing `max_iterations` on an existing frame, schedules an inward BFS
    /// boundary refinement pass (`refine_interior_boundary`) so newly escaping interior
    /// boundary pixels resolve seamlessly during continuous zooming without blockiness.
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
        let mut best_orbit =
            ReferenceOrbit::compute(&rect.origin_x, &rect.origin_y, max_iter, bailout_sq);
        let mut best_dx = 0.0_f64;
        let mut best_dy = 0.0_f64;

        // If the center escaped, scan the FULL 9x9 grid (no early return!) to locate the
        // globally deepest point, then refine with a local 5x5 pass.
        if best_orbit.escaped {
            let probe = |orbit: &ReferenceOrbit,
                         odx: f64,
                         ody: f64,
                         cx_off: f64,
                         cy_off: f64,
                         rx: f64,
                         ry: f64,
                         grid_n: usize|
             -> Option<(f64, f64)> {
                let eval = PerturbationEvaluator {
                    orbit,
                    ref_offset_x: odx,
                    ref_offset_y: ody,
                    scale: pert_scale,
                    max_iterations: max_iter,
                    bailout_sq,
                    palette: &self.palette,
                    exhaustion: None,
                };
                let mut best_score: Option<(bool, u32, f64, f64, f64)> = None;
                let denom = (grid_n - 1) as f64;
                for iy in 0..grid_n {
                    let fy = -1.0 + 2.0 * (iy as f64 / denom);
                    let dy = cy_off + fy * ry;
                    for ix in 0..grid_n {
                        let fx = -1.0 + 2.0 * (ix as f64 / denom);
                        let dx = cx_off + fx * rx;
                        let (it, exhausted) = eval.evaluate_iterations(dx, dy);
                        let dist2 = dx * dx + dy * dy;
                        let better = match best_score {
                            None => true,
                            Some((prev_ex, prev_it, prev_d2, _, _)) => {
                                it > prev_it
                                    || (it == prev_it && exhausted && !prev_ex)
                                    || (it == prev_it && exhausted == prev_ex && dist2 < prev_d2)
                            }
                        };
                        if better {
                            best_score = Some((exhausted, it, dist2, dx, dy));
                        }
                    }
                }
                best_score.and_then(|(ex, it, _, dx, dy)| {
                    if ex || it as usize + 1 > orbit.len() {
                        Some((dx, dy))
                    } else {
                        None
                    }
                })
            };

            if let Some((gdx, gdy)) = probe(
                &best_orbit,
                best_dx,
                best_dy,
                0.0,
                0.0,
                0.85 * rect.half_width,
                0.85 * rect.half_height,
                9,
            ) {
                let cx = rect.origin_x.add_f64(gdx);
                let cy = rect.origin_y.add_f64(gdy);
                let cand = ReferenceOrbit::compute(&cx, &cy, max_iter, bailout_sq);
                if !cand.escaped || cand.len() > best_orbit.len() {
                    best_orbit = cand;
                    best_dx = gdx;
                    best_dy = gdy;
                }
            }

            if best_orbit.escaped {
                if let Some((gdx, gdy)) = probe(
                    &best_orbit,
                    best_dx,
                    best_dy,
                    best_dx,
                    best_dy,
                    0.2 * rect.half_width,
                    0.2 * rect.half_height,
                    5,
                ) {
                    let cx = rect.origin_x.add_f64(gdx);
                    let cy = rect.origin_y.add_f64(gdy);
                    let cand = ReferenceOrbit::compute(&cx, &cy, max_iter, bailout_sq);
                    if !cand.escaped || cand.len() > best_orbit.len() {
                        best_orbit = cand;
                        best_dx = gdx;
                        best_dy = gdy;
                    }
                }
            }
        }

        self.cached_orbit = Some(best_orbit);
        self.prev_ref_exhausted = false;
        (best_dx, best_dy)
    }

    /// Checks if a cached zoom-in keyframe matches the current zoom-out viewport better than
    /// the previous frame; if so, swaps it in as the DP source frame.
    fn try_restore_keyframe(&mut self, rect: &ComplexRect) -> bool {
        // Only jump to a keyframe on a large outward step (> 12%); smooth frame-to-frame
        // zoom-out already achieves ~97%+ reuse against the immediately preceding frame.
        if self.keyframes.is_empty() || rect.half_width <= self.prev_half_width * 1.12 {
            return false;
        }

        let mut best_idx: Option<usize> = None;
        let mut best_score = f64::INFINITY;

        for (idx, kf) in self.keyframes.iter().enumerate() {
            if kf.max_iterations != self.config.max_iterations {
                continue;
            }
            let ratio = kf.half_width / rect.half_width;
            if !(0.90..=1.10).contains(&ratio) {
                continue;
            }
            let dx = kf.origin_x.sub_to_f64(&rect.origin_x).abs();
            let dy = kf.origin_y.sub_to_f64(&rect.origin_y).abs();
            if dx > 0.25 * rect.half_width || dy > 0.25 * rect.half_height {
                continue;
            }
            let score = (ratio - 1.0).abs() + (dx / rect.half_width) + (dy / rect.half_height);
            if score < best_score {
                best_score = score;
                best_idx = Some(idx);
            }
        }

        let Some(idx) = best_idx else {
            return false;
        };

        let kf = &self.keyframes[idx];
        self.prev_pixels.copy_from_slice(&kf.pixels);
        self.prev_origin_x = kf.origin_x.clone();
        self.prev_origin_y = kf.origin_y.clone();
        self.prev_half_width = kf.half_width;
        self.prev_half_height = kf.half_height;
        self.prev_x_offsets.copy_from_slice(&kf.x_offsets);
        self.prev_y_offsets.copy_from_slice(&kf.y_offsets);
        true
    }

    fn maybe_record_keyframe(&mut self, rect: &ComplexRect) {
        let should_save = match self.keyframes.last() {
            None => true,
            Some(last) => {
                rect.half_width <= last.half_width * 0.55
                    || rect.max_mismatch_from(last) > 0.6
            }
        };
        if !should_save {
            return;
        }
        if self.keyframes.len() >= MAX_KEYFRAMES {
            self.keyframes.remove(0);
        }
        self.keyframes.push(Keyframe {
            origin_x: rect.origin_x.clone(),
            origin_y: rect.origin_y.clone(),
            half_width: rect.half_width,
            half_height: rect.half_height,
            x_offsets: self.x_plan.coords.clone(),
            y_offsets: self.y_plan.coords.clone(),
            pixels: self.curr_pixels.clone(),
            max_iterations: self.config.max_iterations,
        });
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

            let mut cur_ref_dx = ref_dx;
            let mut cur_ref_dy = ref_dy;
            let mut total_eval = 0usize;
            let mut total_fill = 0usize;
            let mut total_mirrored = 0usize;

            for attempt in 0..3 {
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
                    cur_ref_dx,
                    cur_ref_dy,
                    pert_scale,
                    exhaustion_opt,
                );

                let (evaluated, filled, mirrored) = render_boundary_trace(
                    width,
                    height,
                    &self.x_plan.coords,
                    &self.y_plan.coords,
                    exact_center_y,
                    &evaluator,
                    use_periodicity,
                    &mut self.curr_pixels,
                );
                total_eval += evaluated;
                total_fill = filled;
                total_mirrored = mirrored;

                if let Some((ex_dx, ex_dy)) = tracker.take() {
                    if attempt < 2 {
                        let new_cx = rect.origin_x.add_f64(ex_dx);
                        let new_cy = rect.origin_y.add_f64(ex_dy);
                        let deeper = ReferenceOrbit::compute(
                            &new_cx,
                            &new_cy,
                            self.config.max_iterations,
                            self.config.bailout_radius_sq,
                        );
                        stats.ref_orbit_len = deeper.len();
                        self.cached_orbit = Some(deeper);
                        cur_ref_dx = ex_dx;
                        cur_ref_dy = ex_dy;
                        self.prev_ref_exhausted = false;
                        continue;
                    } else {
                        self.prev_ref_exhausted = true;
                    }
                } else {
                    self.prev_ref_exhausted = false;
                }
                break;
            }

            stats.pixels_evaluated = total_eval;
            stats.pixels_solid_guessed = total_fill;
            stats.rows_mirrored = total_mirrored;
            stats.rows_calculated = height - total_mirrored;
            stats.cols_calculated = width;
            stats.used_btrace = true;

            self.prev_origin_x = rect.origin_x.clone();
            self.prev_origin_y = rect.origin_y.clone();
            self.prev_half_width = rect.half_width;
            self.prev_half_height = rect.half_height;
            self.prev_x_offsets.copy_from_slice(&self.x_plan.coords);
            self.prev_y_offsets.copy_from_slice(&self.y_plan.coords);
            self.needs_full_reset = false;
            self.has_valid_frame = true;
            self.maybe_record_keyframe(&rect);
            return stats;
        }

        // Flip double buffers so previous frame becomes read-only source.
        core::mem::swap(&mut self.curr_pixels, &mut self.prev_pixels);

        if self.needs_full_reset {
            self.curr_pixels.fill(0);
            self.prev_pixels.fill(0);
            let outside_x = rect.half_width * 3.0;
            let outside_y = rect.half_height * 3.0;
            self.prev_origin_x = rect.origin_x.clone();
            self.prev_origin_y = rect.origin_y.clone();
            self.prev_half_width = rect.half_width;
            self.prev_half_height = rect.half_height;
            self.prev_x_offsets.fill(outside_x);
            self.prev_y_offsets.fill(outside_y);
            self.needs_full_reset = false;
        } else if self.try_restore_keyframe(&rect) {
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

        let lines_to_calc = stats.rows_calculated + stats.cols_calculated;
        if let Some(budget) = time_budget {
            let deadline = Instant::now() + budget;
            if lines_to_calc <= 120 {
                // Normal continuous zoom: use fast multithreaded row-major interleaved pass.
                stats.incomplete = calculate_interleaved(
                    width,
                    height,
                    &mut self.curr_pixels,
                    &mut self.x_plan,
                    &mut self.y_plan,
                    &mut self.clean_xs,
                    &mut self.clean_ys,
                    self.solid_guess_range,
                    use_periodicity,
                    y_mode == InterpolationMode::ZoomOut,
                    self.config.max_iterations,
                    self.num_threads,
                    &evaluator,
                    Some(deadline),
                    &mut stats,
                );
            } else {
                stats.incomplete = calculate_prioritized(
                    width,
                    height,
                    &mut self.curr_pixels,
                    &mut self.x_plan,
                    &mut self.y_plan,
                    &mut self.task_queue,
                    &mut self.clean_xs,
                    &mut self.clean_ys,
                    self.solid_guess_range,
                    use_periodicity,
                    &evaluator,
                    deadline,
                    &mut stats,
                );
            }
        } else {
            stats.incomplete = calculate_interleaved(
                width,
                height,
                &mut self.curr_pixels,
                &mut self.x_plan,
                &mut self.y_plan,
                &mut self.clean_xs,
                &mut self.clean_ys,
                self.solid_guess_range,
                use_periodicity,
                y_mode == InterpolationMode::ZoomOut,
                self.config.max_iterations,
                self.num_threads,
                &evaluator,
                None,
                &mut stats,
            );
        }

        // === STEP 4: SYMMETRY MIRRORING ===
        if mirrored_rows > 0 {
            apply_row_symmetry(width, &mut self.curr_pixels, &mut self.y_plan);
        }
        if mirrored_cols > 0 {
            apply_column_symmetry(width, height, &mut self.curr_pixels, &mut self.x_plan);
        }

        // === STEP 4b: TIME-SLICED INTERIOR REFINEMENT AFTER ITERATION INCREASE ===
        let orbit_ready = !use_perturbation
            || self
                .cached_orbit
                .as_ref()
                .map_or(false, |o| o.max_iterations >= self.config.max_iterations || o.escaped);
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
                    width,
                    height,
                    self.refine_next_row,
                    &self.x_plan.coords,
                    &self.y_plan.coords,
                    &evaluator,
                    use_periodicity,
                    self.num_threads,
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
                    let mut cur_dx = ex_dx;
                    let mut cur_dy = ex_dy;
                    let mut still_exhausted = true;
                    for attempt in 0..3 {
                        let new_cx = rect.origin_x.add_f64(cur_dx);
                        let new_cy = rect.origin_y.add_f64(cur_dy);
                        let deeper = ReferenceOrbit::compute(
                            &new_cx,
                            &new_cy,
                            self.config.max_iterations,
                            self.config.bailout_radius_sq,
                        );
                        stats.ref_orbit_len = deeper.len();
                        let deeper_escaped = deeper.escaped;
                        self.cached_orbit = Some(deeper);

                        let retry_tracker = ExhaustionTracker::new();
                        let retry_eval = build_pixel_evaluator(
                            true,
                            self.config,
                            0.0,
                            &self.palette,
                            origin_x_f64,
                            origin_y_f64,
                            self.cached_orbit.as_ref(),
                            cur_dx,
                            cur_dy,
                            pert_scale,
                            if deeper_escaped {
                                Some(&retry_tracker)
                            } else {
                                None
                            },
                        );

                        let (ev, fill, mir) = render_boundary_trace(
                            width,
                            height,
                            &self.x_plan.coords,
                            &self.y_plan.coords,
                            exact_center_y,
                            &retry_eval,
                            false,
                            &mut self.curr_pixels,
                        );
                        stats.pixels_evaluated += ev;
                        stats.pixels_solid_guessed += fill;
                        stats.rows_mirrored = mir;
                        stats.used_btrace = true;

                        if let Some((next_dx, next_dy)) = retry_tracker.take() {
                            if attempt < 2 {
                                cur_dx = next_dx;
                                cur_dy = next_dy;
                                continue;
                            }
                            still_exhausted = true;
                        } else {
                            still_exhausted = false;
                        }
                        break;
                    }
                    self.prev_ref_exhausted = still_exhausted;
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
        self.prev_origin_x = rect.origin_x.clone();
        self.prev_origin_y = rect.origin_y.clone();
        self.prev_half_width = rect.half_width;
        self.prev_half_height = rect.half_height;
        self.prev_x_offsets.copy_from_slice(&self.x_plan.coords);
        self.prev_y_offsets.copy_from_slice(&self.y_plan.coords);
        self.has_valid_frame = true;

        if !stats.incomplete {
            self.maybe_record_keyframe(&rect);
        }

        stats
    }
}

impl ComplexRect {
    fn max_mismatch_from(&self, kf: &Keyframe) -> f64 {
        let scale_ratio = (self.half_width / kf.half_width).max(kf.half_width / self.half_width);
        let dx = self.origin_x.sub_to_f64(&kf.origin_x).abs() / kf.half_width.max(1e-260);
        let dy = self.origin_y.sub_to_f64(&kf.origin_y).abs() / kf.half_height.max(1e-260);
        (scale_ratio - 1.0).max(dx).max(dy)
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

#[inline(always)]
fn squared_distance_cost(old_fixed: i32, new_fixed: i32) -> u32 {
    let diff = (old_fixed - new_fixed) as i64;
    (diff * diff) as u32
}

#[inline(always)]
fn reuse_node_idx(old_idx: usize, new_idx: usize) -> usize {
    (old_idx << RING_SHIFT) | (new_idx & RING_MASK)
}

#[inline(always)]
fn fresh_node_idx(size: usize, new_idx: usize) -> usize {
    (size << RING_SHIFT) + new_idx
}

/// Core dynamic programming algorithm (`mkrealloc_table` in `src/engine/zoom.cpp`).
fn plan_axis_approximation(
    old_coords: &[f64],
    plan: &mut AxisPlan,
    new_begin: f64,
    new_end: f64,
    symmetry_axis: Option<f64>,
    workspace: &mut DpWorkspace,
) -> (InterpolationMode, usize) {
    let size = old_coords.len();
    debug_assert_eq!(plan.len(), size);
    if size == 0 {
        return (InterpolationMode::PanOrMixed, 0);
    }

    let span = new_end - new_begin;
    let step = span / size as f64;
    let to_fixed = (size as f64) * (FIXED_POINT_SCALE as f64) / span;

    workspace.prepare(size);

    let min_fixed = (i32::MIN + 1) as f64;
    let max_fixed = (i32::MAX - 1) as f64;
    for k in (0..size).rev() {
        let scaled = (old_coords[k] - new_begin) * to_fixed;
        let mut fixed = if scaled.is_finite() {
            scaled.clamp(min_fixed, max_fixed) as i32
        } else if scaled.is_sign_negative() {
            i32::MIN + 1
        } else {
            i32::MAX - 1
        };
        if k + 1 < size && fixed > workspace.fixed_old_pos[k + 1] {
            fixed = workspace.fixed_old_pos[k + 1];
        }
        workspace.fixed_old_pos[k] = fixed;
    }
    workspace.fixed_old_pos[size] = i32::MAX;

    let fixed_old = &workspace.fixed_old_pos;
    let nodes = &mut workspace.dp_nodes;
    let mut best_prev = core::mem::take(&mut workspace.best_prev);
    let mut best_curr = core::mem::take(&mut workspace.best_curr);

    let sym_index = symmetry_axis.and_then(|axis| {
        if axis < new_begin || axis > new_end || step <= 0.0 {
            None
        } else {
            let idx = ((axis - new_begin) / step) as isize;
            if idx >= 0 && (idx as usize) < size {
                Some(idx as usize)
            } else {
                None
            }
        }
    });

    // === FORWARD PASS ===
    let mut prev_start: usize = 0;
    let mut prev_end: usize = 0;
    let mut target_fixed: i32 = 0;
    let mut best_node: u32 = NONE_NODE;

    for new_idx in 0..size {
        core::mem::swap(&mut best_prev, &mut best_curr);

        let lower_bound = (target_fixed - MAX_REUSE_FIXED).max(-FIXED_POINT_SCALE);
        let mut old_idx = prev_start;
        while fixed_old[old_idx] <= lower_bound {
            old_idx += 1;
        }
        let curr_start = old_idx;
        let upper_bound = target_fixed + MAX_REUSE_FIXED;

        // Option 1: Calculate fresh.
        let (fresh_prev_node, fresh_prev_cost) = if prev_start != prev_end && old_idx > prev_start {
            let idx = best_prev[old_idx.min(prev_end) - 1];
            (idx, nodes[idx as usize].cost)
        } else if new_idx > 0 {
            let idx = fresh_node_idx(size, new_idx - 1) as u32;
            (idx, nodes[idx as usize].cost)
        } else {
            (NONE_NODE, 0)
        };

        let fresh_idx = fresh_node_idx(size, new_idx) as u32;
        let mut best_cost = fresh_prev_cost + FRESH_CALC_COST;
        best_node = fresh_idx;
        nodes[fresh_idx as usize] = DpNode {
            cost: best_cost,
            prev: DpBacklink::normal(fresh_prev_node),
        };

        // Option 2: Reuse old positions in range.
        if prev_start != prev_end {
            // Phase 1: first old position in i-1's range.
            if old_idx == prev_start {
                let prev_node = fresh_node_idx(size, new_idx - 1) as u32;
                let cand_cost = nodes[prev_node as usize].cost
                    + squared_distance_cost(fixed_old[old_idx], target_fixed);
                if cand_cost < best_cost {
                    best_cost = cand_cost;
                    best_node = reuse_node_idx(old_idx, new_idx) as u32;
                    nodes[best_node as usize] = DpNode {
                        cost: cand_cost,
                        prev: DpBacklink::normal(prev_node),
                    };
                }
                best_curr[old_idx] = best_node;
                old_idx += 1;
            }

            // Phase 2: full overlap scan (never skips prefix-min drops).
            let mut cached_prev = NONE_NODE;
            let mut cached_prev_cost = 0u32;
            while old_idx < prev_end {
                let prev_node = best_prev[old_idx - 1];
                if prev_node != cached_prev {
                    cached_prev = prev_node;
                    cached_prev_cost = nodes[prev_node as usize].cost;

                    let retro_cost = cached_prev_cost + FRESH_CALC_COST;
                    if retro_cost < best_cost {
                        best_cost = retro_cost;
                        best_node = reuse_node_idx(old_idx - 1, new_idx) as u32;
                        nodes[best_node as usize] = DpNode {
                            cost: retro_cost,
                            prev: DpBacklink::retroactive_fresh(prev_node),
                        };
                        best_curr[old_idx - 1] = best_node;
                    }
                }

                let cand_cost =
                    cached_prev_cost + squared_distance_cost(fixed_old[old_idx], target_fixed);
                if cand_cost < best_cost {
                    best_cost = cand_cost;
                    best_node = reuse_node_idx(old_idx, new_idx) as u32;
                    nodes[best_node as usize] = DpNode {
                        cost: cand_cost,
                        prev: DpBacklink::normal(cached_prev),
                    };
                }

                best_curr[old_idx] = best_node;
                old_idx += 1;
            }

            // Phase 3: beyond i-1's range; base cost is constant.
            let (base_prev_node, base_prev_cost) = if old_idx > prev_start {
                let idx = best_prev[old_idx - 1];
                (idx, nodes[idx as usize].cost)
            } else {
                let idx = fresh_node_idx(size, new_idx - 1) as u32;
                (idx, nodes[idx as usize].cost)
            };

            if old_idx > curr_start && base_prev_cost + FRESH_CALC_COST < best_cost {
                best_cost = base_prev_cost + FRESH_CALC_COST;
                best_node = reuse_node_idx(old_idx - 1, new_idx) as u32;
                nodes[best_node as usize] = DpNode {
                    cost: best_cost,
                    prev: DpBacklink::retroactive_fresh(base_prev_node),
                };
                best_curr[old_idx - 1] = best_node;
            }

            while fixed_old[old_idx] < upper_bound {
                let cand_cost =
                    base_prev_cost + squared_distance_cost(fixed_old[old_idx], target_fixed);
                if cand_cost < best_cost {
                    best_cost = cand_cost;
                    best_node = reuse_node_idx(old_idx, new_idx) as u32;
                    nodes[best_node as usize] = DpNode {
                        cost: cand_cost,
                        prev: DpBacklink::normal(base_prev_node),
                    };
                } else if fixed_old[old_idx] > target_fixed {
                    break;
                }
                best_curr[old_idx] = best_node;
                old_idx += 1;
            }

            while fixed_old[old_idx] < upper_bound {
                best_curr[old_idx] = best_node;
                old_idx += 1;
            }
        } else if fixed_old[old_idx] < upper_bound {
            let (base_prev_node, base_prev_cost) = if new_idx > 0 {
                let idx = fresh_node_idx(size, new_idx - 1) as u32;
                (idx, nodes[idx as usize].cost)
            } else {
                (NONE_NODE, 0)
            };

            while fixed_old[old_idx] < upper_bound {
                let cand_cost =
                    base_prev_cost + squared_distance_cost(fixed_old[old_idx], target_fixed);
                if cand_cost < best_cost {
                    best_cost = cand_cost;
                    best_node = reuse_node_idx(old_idx, new_idx) as u32;
                    nodes[best_node as usize] = DpNode {
                        cost: cand_cost,
                        prev: DpBacklink::normal(base_prev_node),
                    };
                } else if fixed_old[old_idx] > target_fixed {
                    break;
                }
                best_curr[old_idx] = best_node;
                old_idx += 1;
            }

            while fixed_old[old_idx] < upper_bound {
                best_curr[old_idx] = best_node;
                old_idx += 1;
            }
        }

        prev_start = curr_start;
        prev_end = old_idx;
        target_fixed += FIXED_POINT_SCALE;
    }

    // === BACKWARD PASS ===
    let fresh_threshold = (size << RING_SHIFT) as u32;
    let mode = if fixed_old[0] > 0 && fixed_old[size - 1] < (size as i32) * FIXED_POINT_SCALE {
        InterpolationMode::ZoomOut
    } else if new_begin > old_coords[0] && new_end < old_coords[size - 1] {
        InterpolationMode::ZoomIn
    } else {
        InterpolationMode::PanOrMixed
    };

    let mut curr_node = best_node;
    let mut last_source: usize = 0;

    for idx in (0..size).rev() {
        let backlink = nodes[curr_node as usize].prev;
        plan.mirror_source[idx] = NONE_SLOT;
        plan.mirror_target[idx] = NONE_SLOT;

        if backlink.is_retroactive_fresh() || curr_node >= fresh_threshold {
            last_source += 1;
            if last_source >= size {
                last_source = 0;
            }
            plan.source_index[idx] = last_source;
            plan.needs_calc[idx] = true;
            plan.needs_pixels[idx] = true;
        } else {
            let old_idx = (curr_node as usize) >> RING_SHIFT;
            debug_assert!(old_idx < size);
            plan.coords[idx] = old_coords[old_idx];
            plan.source_index[idx] = old_idx;
            plan.needs_calc[idx] = false;
            plan.needs_pixels[idx] = false;
            last_source = old_idx;
        }

        curr_node = backlink.node_index();
    }

    workspace.best_prev = best_prev;
    workspace.best_curr = best_curr;

    // === POST-PROCESSING ===
    interpolate_fresh_coords(plan, new_begin, new_end, old_coords, mode);

    let mirrored = if let Some(sym_i) = sym_index {
        pair_symmetric_slots(plan, sym_i, symmetry_axis.unwrap(), step)
    } else {
        0
    };

    (mode, mirrored)
}

fn interpolate_fresh_coords(
    plan: &mut AxisPlan,
    new_begin: f64,
    new_end: f64,
    old_coords: &[f64],
    mode: InterpolationMode,
) {
    let size = plan.len();
    let inv_step = size as f64 / (new_end - new_begin);
    let mut idx = 0;

    while idx < size {
        if !plan.needs_calc[idx] {
            idx += 1;
            continue;
        }

        let run_start = idx;
        while idx < size && plan.needs_calc[idx] {
            idx += 1;
        }
        let run_end = idx;

        let mut end_coord = if run_end == size {
            new_end
        } else {
            plan.coords[run_end]
        };
        let mut start_coord = if run_start == 0 {
            new_begin.min(end_coord)
        } else {
            plan.coords[run_start - 1]
        };
        if run_end == size && start_coord > end_coord {
            end_coord = start_coord;
        }

        let gap_intervals = (run_end - run_start + 1) as f64;
        let delta = (end_coord - start_coord) / gap_intervals;

        for k in run_start..run_end {
            start_coord += delta;
            plan.coords[k] = start_coord;
            plan.priorities[k] = match mode {
                InterpolationMode::ZoomIn => {
                    1.0 / (1.0 + (old_coords[k] - start_coord).abs() * inv_step)
                }
                InterpolationMode::ZoomOut => {
                    let mut p = (old_coords[k] - start_coord).abs() * inv_step;
                    if k == 0 || k == size - 1 {
                        p *= 500.0;
                    }
                    p
                }
                InterpolationMode::PanOrMixed => 1.0,
            };
        }
    }
}

fn pair_symmetric_slots(plan: &mut AxisPlan, sym_idx: usize, axis: f64, step: f64) -> usize {
    let size = plan.len();
    if size < 2 {
        return 0;
    }

    let two_axis = axis * 2.0;
    let range = MAX_REUSE_OFFSET as isize;
    let start_i = (2 * sym_idx as isize - size as isize).max(0) as usize;
    let mut min_partner_bound: isize = 0;
    let mut mirrored_count = 0usize;

    for i in start_i..=sym_idx {
        if plan.mirror_source[i] != NONE_SLOT {
            continue;
        }

        let coord_i = plan.coords[i];
        let base_target = ((2 * sym_idx) as isize - i as isize).min(size as isize - range - 1);
        if base_target < 0 {
            continue;
        }

        let mut best_dist = (MAX_REUSE_OFFSET as f64) * step;
        let mut best_offset = range;
        let j_start = if base_target - min_partner_bound > range {
            -range
        } else {
            min_partner_bound - base_target
        };

        let left_limit = if i > 0 { Some(plan.coords[i - 1]) } else { None };
        let right_limit = if i + 1 < size {
            Some(plan.coords[i + 1])
        } else {
            None
        };

        let min_gap = step * 1e-3;
        for j in j_start..range {
            let cand = base_target + j;
            if cand < 0 || cand >= (size as isize - 1) {
                break;
            }
            let cand_idx = cand as usize;

            if !plan.needs_calc[i] && !plan.needs_calc[cand_idx] {
                continue;
            }

            let mirrored_coord = two_axis - plan.coords[cand_idx];
            let dist = (mirrored_coord - coord_i).abs();
            if dist < best_dist {
                let above_left = left_limit.map_or(true, |l| mirrored_coord > l + min_gap);
                let below_right = right_limit.map_or(true, |r| mirrored_coord < r - min_gap);
                if above_left && below_right {
                    best_dist = dist;
                    best_offset = j;
                }
            } else if mirrored_coord < coord_i {
                break;
            }
        }

        let partner_isize = base_target + best_offset;
        if best_offset == range || partner_isize <= sym_idx as isize || partner_isize >= size as isize
        {
            continue;
        }
        let partner = partner_isize as usize;
        if plan.mirror_source[partner] != NONE_SLOT || plan.mirror_target[partner] != NONE_SLOT {
            continue;
        }

        if !plan.needs_calc[i] {
            if !plan.needs_calc[partner] {
                continue;
            }
            let mirrored_partner_coord = two_axis - plan.coords[i];
            let p_left_ok = mirrored_partner_coord > plan.coords[partner - 1] + min_gap;
            let p_right_ok =
                partner + 1 == size || mirrored_partner_coord < plan.coords[partner + 1] - min_gap;
            if !p_left_ok || !p_right_ok {
                continue;
            }

            plan.source_index[partner] = plan.source_index[i];
            plan.mirror_source[partner] = i as u32;
            plan.needs_pixels[partner] = true;
            plan.needs_calc[partner] = false;
            plan.coords[partner] = mirrored_partner_coord;
            plan.mirror_target[i] = partner as u32;
            min_partner_bound = partner_isize - 1;
            mirrored_count += 1;
        } else {
            let mirrored_i_coord = two_axis - plan.coords[partner];
            plan.source_index[i] = plan.source_index[partner];
            plan.mirror_source[i] = partner as u32;
            plan.needs_pixels[i] = true;
            plan.needs_calc[i] = false;
            plan.coords[i] = mirrored_i_coord;
            plan.mirror_target[partner] = i as u32;
            min_partner_bound = partner_isize - 1;
            mirrored_count += 1;
        }
    }

    mirrored_count
}

fn build_horizontal_copy_spans(x_plan: &AxisPlan, spans: &mut Vec<CopySpan>) {
    spans.clear();
    let width = x_plan.len();
    if width == 0 {
        return;
    }

    let first_clean = match x_plan.needs_pixels.iter().position(|&d| !d) {
        Some(idx) => idx,
        None => return,
    };
    let last_clean = x_plan.needs_pixels.iter().rposition(|&d| !d).unwrap();

    let mut cur_src = x_plan.source_index[first_clean];
    let mut cur_dst = first_clean;
    let mut cur_len = 1usize;

    let mut x = first_clean + 1;
    while x <= last_clean {
        if x_plan.needs_pixels[x] {
            let mut next_clean = x + 1;
            while next_clean <= last_clean && x_plan.needs_pixels[next_clean] {
                next_clean += 1;
            }
            let gap = next_clean - x;
            let next_src = x_plan.source_index[next_clean];
            if next_src == cur_src + cur_len + gap {
                cur_len += gap + 1;
                x = next_clean + 1;
            } else {
                spans.push(CopySpan {
                    src_start: cur_src,
                    dst_start: cur_dst,
                    len: cur_len,
                });
                cur_src = next_src;
                cur_dst = next_clean;
                cur_len = 1;
                x = next_clean + 1;
            }
        } else if x_plan.source_index[x] == cur_src + cur_len {
            cur_len += 1;
            x += 1;
        } else {
            spans.push(CopySpan {
                src_start: cur_src,
                dst_start: cur_dst,
                len: cur_len,
            });
            cur_src = x_plan.source_index[x];
            cur_dst = x;
            cur_len = 1;
            x += 1;
        }
    }

    spans.push(CopySpan {
        src_start: cur_src,
        dst_start: cur_dst,
        len: cur_len,
    });
}

fn copy_reused_pixels(
    width: usize,
    prev_pixels: &[TrueColor],
    curr_pixels: &mut [TrueColor],
    y_plan: &AxisPlan,
    spans: &[CopySpan],
    num_threads: usize,
) {
    if spans.is_empty() {
        return;
    }

    let height = y_plan.len();
    let total_pixels = width * height;
    // Only parallelize memcpy at high resolutions (>= 1.5M pixels) where bandwidth gains
    // outweigh `std::thread::scope` spawn overhead.
    if num_threads > 1 && total_pixels >= 1_500_000 && height >= 256 {
        let threads = num_threads.min(height / 32).max(1);
        let rows_per_band = (height + threads - 1) / threads;
        let band_pixels = rows_per_band * width;
        let y_dirty = &y_plan.needs_pixels;
        let y_src = &y_plan.source_index;

        std::thread::scope(|scope| {
            for (band_idx, dst_band) in curr_pixels.chunks_mut(band_pixels).enumerate() {
                let y_start = band_idx * rows_per_band;
                scope.spawn(move || {
                    for (local_y, dst_row) in dst_band.chunks_exact_mut(width).enumerate() {
                        let dst_y = y_start + local_y;
                        if y_dirty[dst_y] {
                            continue;
                        }
                        let src_off = y_src[dst_y] * width;
                        let src_row = &prev_pixels[src_off..src_off + width];
                        for span in spans {
                            dst_row[span.dst_start..span.dst_start + span.len]
                                .copy_from_slice(&src_row[span.src_start..span.src_start + span.len]);
                        }
                    }
                });
            }
        });
        return;
    }

    for dst_y in 0..height {
        if y_plan.needs_pixels[dst_y] {
            continue;
        }
        let src_off = y_plan.source_index[dst_y] * width;
        let dst_off = dst_y * width;
        let src_row = &prev_pixels[src_off..src_off + width];
        let dst_row = &mut curr_pixels[dst_off..dst_off + width];
        for span in spans {
            dst_row[span.dst_start..span.dst_start + span.len]
                .copy_from_slice(&src_row[span.src_start..span.src_start + span.len]);
        }
    }
}

/// Flushes a 1..=4 pixel batch into `row` using 4-wide SIMD when full.
#[inline(always)]
fn flush_row_batch(
    row: &mut [TrueColor],
    batch_x: &mut [usize; 4],
    batch_dx: &mut [f64; 4],
    batch_len: &mut usize,
    y_coord: f64,
    check_peri: bool,
    evaluator: &PixelEvaluator<'_>,
) -> usize {
    let n = *batch_len;
    if n == 0 {
        return 0;
    }
    if n == 4 {
        let colors = evaluator.evaluate_4_pixels(*batch_dx, [y_coord; 4], check_peri);
        for lane in 0..4 {
            row[batch_x[lane]] = colors[lane];
        }
    } else {
        for lane in 0..n {
            row[batch_x[lane]] = evaluator.evaluate_pixel(batch_dx[lane], y_coord, check_peri);
        }
    }
    *batch_len = 0;
    n
}

/// Evaluates a single row into `curr_row` using O(1) clean-neighbor lookups, short-circuit
/// cache-line-friendly solid guessing, and 4-wide SIMD batching.
///
/// Reads `up_row` and `down_row` immutably, making it directly parallelizable across rows!
#[allow(clippy::too_many_arguments)]
fn compute_row_pixels(
    y_coord: f64,
    x_coords: &[f64],
    clean_xs: &[usize],
    up_row: Option<&[TrueColor]>,
    down_row: Option<&[TrueColor]>,
    curr_row: &mut [TrueColor],
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
) -> (usize, usize) {
    let interior = evaluator.interior();
    let mut evaluated = 0usize;
    let mut guessed = 0usize;

    let mut batch_x = [0usize; 4];
    let mut batch_dx = [0.0_f64; 4];
    let mut batch_len = 0usize;

    let mut peri_x = [0usize; 4];
    let mut peri_dx = [0.0_f64; 4];
    let mut peri_len = 0usize;

    if let (Some(up), Some(down)) = (up_row, down_row) {
        let n_clean = clean_xs.len();
        for ci in 0..n_clean {
            let x = clean_xs[ci];
            let dx = x_coords[x];

            if ci > 0 && ci + 1 < n_clean {
                // Short-circuit: compare `up[x] == down[x]` before touching left/right neighbors.
                let p_u = up[x];
                let p_d = down[x];
                let lx = clean_xs[ci - 1];
                let rx = clean_xs[ci + 1];

                if p_u == p_d {
                    let p_ul = up[lx];
                    let p_ur = up[rx];
                    let p_dl = down[lx];
                    let p_dr = down[rx];

                    if p_d == p_ul && p_d == p_ur && p_d == p_dl && p_d == p_dr {
                        // Ensure `curr_row[lx]` has been written before reading it.
                        if batch_len > 0 && batch_x[batch_len - 1] == lx {
                            evaluated += flush_row_batch(
                                curr_row,
                                &mut batch_x,
                                &mut batch_dx,
                                &mut batch_len,
                                y_coord,
                                false,
                                evaluator,
                            );
                        }
                        if peri_len > 0 && peri_x[peri_len - 1] == lx {
                            evaluated += flush_row_batch(
                                curr_row,
                                &mut peri_x,
                                &mut peri_dx,
                                &mut peri_len,
                                y_coord,
                                use_periodicity,
                                evaluator,
                            );
                        }

                        if curr_row[lx] == p_d {
                            curr_row[x] = p_d;
                            guessed += 1;
                            continue;
                        }
                    }
                }

                // Periodicity check is only needed if a nearby neighbor is interior.
                let need_peri = use_periodicity
                    && (p_u == interior
                        || p_d == interior
                        || up[lx] == interior
                        || up[rx] == interior
                        || down[lx] == interior
                        || down[rx] == interior
                        || {
                            if batch_len > 0 && batch_x[batch_len - 1] == lx {
                                evaluated += flush_row_batch(
                                    curr_row,
                                    &mut batch_x,
                                    &mut batch_dx,
                                    &mut batch_len,
                                    y_coord,
                                    false,
                                    evaluator,
                                );
                            }
                            if peri_len > 0 && peri_x[peri_len - 1] == lx {
                                evaluated += flush_row_batch(
                                    curr_row,
                                    &mut peri_x,
                                    &mut peri_dx,
                                    &mut peri_len,
                                    y_coord,
                                    use_periodicity,
                                    evaluator,
                                );
                            }
                            curr_row[lx] == interior
                        });

                if need_peri {
                    peri_x[peri_len] = x;
                    peri_dx[peri_len] = dx;
                    peri_len += 1;
                    if peri_len == 4 {
                        evaluated += flush_row_batch(
                            curr_row,
                            &mut peri_x,
                            &mut peri_dx,
                            &mut peri_len,
                            y_coord,
                            true,
                            evaluator,
                        );
                    }
                } else {
                    batch_x[batch_len] = x;
                    batch_dx[batch_len] = dx;
                    batch_len += 1;
                    if batch_len == 4 {
                        evaluated += flush_row_batch(
                            curr_row,
                            &mut batch_x,
                            &mut batch_dx,
                            &mut batch_len,
                            y_coord,
                            false,
                            evaluator,
                        );
                    }
                }
            } else if use_periodicity {
                peri_x[peri_len] = x;
                peri_dx[peri_len] = dx;
                peri_len += 1;
                if peri_len == 4 {
                    evaluated += flush_row_batch(
                        curr_row,
                        &mut peri_x,
                        &mut peri_dx,
                        &mut peri_len,
                        y_coord,
                        true,
                        evaluator,
                    );
                }
            } else {
                batch_x[batch_len] = x;
                batch_dx[batch_len] = dx;
                batch_len += 1;
                if batch_len == 4 {
                    evaluated += flush_row_batch(
                        curr_row,
                        &mut batch_x,
                        &mut batch_dx,
                        &mut batch_len,
                        y_coord,
                        false,
                        evaluator,
                    );
                }
            }
        }
    } else {
        for &x in clean_xs {
            batch_x[batch_len] = x;
            batch_dx[batch_len] = x_coords[x];
            batch_len += 1;
            if batch_len == 4 {
                evaluated += flush_row_batch(
                    curr_row,
                    &mut batch_x,
                    &mut batch_dx,
                    &mut batch_len,
                    y_coord,
                    use_periodicity,
                    evaluator,
                );
            }
        }
    }

    if batch_len > 0 {
        evaluated += flush_row_batch(
            curr_row,
            &mut batch_x,
            &mut batch_dx,
            &mut batch_len,
            y_coord,
            up_row.is_none() && use_periodicity,
            evaluator,
        );
    }
    if peri_len > 0 {
        evaluated += flush_row_batch(
            curr_row,
            &mut peri_x,
            &mut peri_dx,
            &mut peri_len,
            y_coord,
            use_periodicity,
            evaluator,
        );
    }

    (evaluated, guessed)
}

/// Evaluates a horizontal slice `clean_xs[ci_start..ci_end]` of a single row into a compact
/// buffer of length `ci_end - ci_start`.
///
/// Solid guessing is guarded by `ci > ci_start` so each tile is independent of pixels to its
/// left, enabling multi-core parallelization even when only 1..num_threads rows are dirty.
#[allow(clippy::too_many_arguments)]
fn compute_row_pixels_tile(
    y_coord: f64,
    x_coords: &[f64],
    clean_xs: &[usize],
    ci_start: usize,
    ci_end: usize,
    up_row: Option<&[TrueColor]>,
    down_row: Option<&[TrueColor]>,
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
) -> (Vec<TrueColor>, usize, usize) {
    let tile_len = ci_end - ci_start;
    let mut out = vec![0u32; tile_len];
    let interior = evaluator.interior();
    let mut evaluated = 0usize;
    let mut guessed = 0usize;

    let mut batch_local = [0usize; 4];
    let mut batch_dx = [0.0_f64; 4];
    let mut batch_len = 0usize;

    let mut peri_local = [0usize; 4];
    let mut peri_dx = [0.0_f64; 4];
    let mut peri_len = 0usize;

    if let (Some(up), Some(down)) = (up_row, down_row) {
        let n_clean = clean_xs.len();
        for ci in ci_start..ci_end {
            let local_i = ci - ci_start;
            let x = clean_xs[ci];
            let dx = x_coords[x];

            if ci > ci_start && ci + 1 < n_clean {
                let p_u = up[x];
                let p_d = down[x];
                let lx = clean_xs[ci - 1];
                let rx = clean_xs[ci + 1];
                let prev_local = local_i - 1;

                if p_u == p_d {
                    let p_ul = up[lx];
                    let p_ur = up[rx];
                    let p_dl = down[lx];
                    let p_dr = down[rx];

                    if p_d == p_ul && p_d == p_ur && p_d == p_dl && p_d == p_dr {
                        if batch_len > 0 && batch_local[batch_len - 1] == prev_local {
                            evaluated += flush_row_batch(
                                &mut out,
                                &mut batch_local,
                                &mut batch_dx,
                                &mut batch_len,
                                y_coord,
                                false,
                                evaluator,
                            );
                        }
                        if peri_len > 0 && peri_local[peri_len - 1] == prev_local {
                            evaluated += flush_row_batch(
                                &mut out,
                                &mut peri_local,
                                &mut peri_dx,
                                &mut peri_len,
                                y_coord,
                                use_periodicity,
                                evaluator,
                            );
                        }

                        if out[prev_local] == p_d {
                            out[local_i] = p_d;
                            guessed += 1;
                            continue;
                        }
                    }
                }

                let need_peri = use_periodicity
                    && (p_u == interior
                        || p_d == interior
                        || up[lx] == interior
                        || up[rx] == interior
                        || down[lx] == interior
                        || down[rx] == interior
                        || {
                            if batch_len > 0 && batch_local[batch_len - 1] == prev_local {
                                evaluated += flush_row_batch(
                                    &mut out,
                                    &mut batch_local,
                                    &mut batch_dx,
                                    &mut batch_len,
                                    y_coord,
                                    false,
                                    evaluator,
                                );
                            }
                            if peri_len > 0 && peri_local[peri_len - 1] == prev_local {
                                evaluated += flush_row_batch(
                                    &mut out,
                                    &mut peri_local,
                                    &mut peri_dx,
                                    &mut peri_len,
                                    y_coord,
                                    use_periodicity,
                                    evaluator,
                                );
                            }
                            out[prev_local] == interior
                        });

                if need_peri {
                    peri_local[peri_len] = local_i;
                    peri_dx[peri_len] = dx;
                    peri_len += 1;
                    if peri_len == 4 {
                        evaluated += flush_row_batch(
                            &mut out,
                            &mut peri_local,
                            &mut peri_dx,
                            &mut peri_len,
                            y_coord,
                            true,
                            evaluator,
                        );
                    }
                } else {
                    batch_local[batch_len] = local_i;
                    batch_dx[batch_len] = dx;
                    batch_len += 1;
                    if batch_len == 4 {
                        evaluated += flush_row_batch(
                            &mut out,
                            &mut batch_local,
                            &mut batch_dx,
                            &mut batch_len,
                            y_coord,
                            false,
                            evaluator,
                        );
                    }
                }
            } else if use_periodicity {
                peri_local[peri_len] = local_i;
                peri_dx[peri_len] = dx;
                peri_len += 1;
                if peri_len == 4 {
                    evaluated += flush_row_batch(
                        &mut out,
                        &mut peri_local,
                        &mut peri_dx,
                        &mut peri_len,
                        y_coord,
                        true,
                        evaluator,
                    );
                }
            } else {
                batch_local[batch_len] = local_i;
                batch_dx[batch_len] = dx;
                batch_len += 1;
                if batch_len == 4 {
                    evaluated += flush_row_batch(
                        &mut out,
                        &mut batch_local,
                        &mut batch_dx,
                        &mut batch_len,
                        y_coord,
                        false,
                        evaluator,
                    );
                }
            }
        }
    } else {
        for ci in ci_start..ci_end {
            let local_i = ci - ci_start;
            batch_local[batch_len] = local_i;
            batch_dx[batch_len] = x_coords[clean_xs[ci]];
            batch_len += 1;
            if batch_len == 4 {
                evaluated += flush_row_batch(
                    &mut out,
                    &mut batch_local,
                    &mut batch_dx,
                    &mut batch_len,
                    y_coord,
                    use_periodicity,
                    evaluator,
                );
            }
        }
    }

    if batch_len > 0 {
        evaluated += flush_row_batch(
            &mut out,
            &mut batch_local,
            &mut batch_dx,
            &mut batch_len,
            y_coord,
            up_row.is_none() && use_periodicity,
            evaluator,
        );
    }
    if peri_len > 0 {
        evaluated += flush_row_batch(
            &mut out,
            &mut peri_local,
            &mut peri_dx,
            &mut peri_len,
            y_coord,
            use_periodicity,
            evaluator,
        );
    }

    (out, evaluated, guessed)
}

#[inline(always)]
fn find_symmetric_neighbors(
    idx: usize,
    limit: usize,
    needs_pixels: &[bool],
    guess_range: usize,
) -> (Option<usize>, Option<usize>) {
    let lo = idx.saturating_sub(guess_range);
    let prev = if idx == 0 {
        None
    } else {
        (lo..idx).rev().find(|&k| !needs_pixels[k])
    };
    let hi = (idx + guess_range + 1).min(limit);
    let next = ((idx + 1)..hi).find(|&k| !needs_pixels[k]);
    (prev, next)
}

fn rebuild_clean_indices(needs_pixels: &[bool], out: &mut Vec<usize>) {
    out.clear();
    for (idx, &dirty) in needs_pixels.iter().enumerate() {
        if !dirty {
            out.push(idx);
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn calculate_row(
    row_y: usize,
    width: usize,
    height: usize,
    pixels: &mut [TrueColor],
    x_plan: &AxisPlan,
    y_plan: &mut AxisPlan,
    clean_xs: &[usize],
    guess_range: usize,
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
    stats: &mut FrameStats,
) {
    let (up_y, down_y) = find_symmetric_neighbors(row_y, height, &y_plan.needs_pixels, guess_range);
    let y_coord = y_plan.coords[row_y];

    let (ev, gu) = if let (Some(uy), Some(dy)) = (up_y, down_y) {
        let curr_start = row_y * width;
        let down_start = (row_y + 1) * width;
        let (above_all, curr_and_below) = pixels.split_at_mut(curr_start);
        let (curr_row, below_all) = curr_and_below.split_at_mut(width);
        let up_row = &above_all[uy * width..(uy + 1) * width];
        let down_off = dy * width - down_start;
        let down_row = &below_all[down_off..down_off + width];
        compute_row_pixels(
            y_coord,
            &x_plan.coords,
            clean_xs,
            Some(up_row),
            Some(down_row),
            curr_row,
            use_periodicity,
            evaluator,
        )
    } else {
        let curr_row = &mut pixels[row_y * width..(row_y + 1) * width];
        compute_row_pixels(
            y_coord,
            &x_plan.coords,
            clean_xs,
            None,
            None,
            curr_row,
            use_periodicity,
            evaluator,
        )
    };

    stats.pixels_evaluated += ev;
    stats.pixels_solid_guessed += gu;
    y_plan.needs_calc[row_y] = false;
    y_plan.needs_pixels[row_y] = false;
}

/// Calculates a single column with symmetric 7-neighbor solid guessing, O(1) clean-row
/// lookup, and short-circuit `row[lx] == row[rx]` cache-line-friendly check.
#[allow(clippy::too_many_arguments)]
fn calculate_column(
    col_x: usize,
    width: usize,
    pixels: &mut [TrueColor],
    x_plan: &mut AxisPlan,
    y_plan: &AxisPlan,
    clean_ys: &[usize],
    guess_range: usize,
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
    stats: &mut FrameStats,
) {
    let x_coord = x_plan.coords[col_x];
    let interior = evaluator.interior();
    let (left_x, right_x) =
        find_symmetric_neighbors(col_x, width, &x_plan.needs_pixels, guess_range);

    if let (Some(lx), Some(rx)) = (left_x, right_x) {
        let n_clean = clean_ys.len();
        for ci in 0..n_clean {
            let y = clean_ys[ci];
            let row_off = y * width;

            if ci > 0 && ci + 1 < n_clean {
                // Short-circuit on same row (already in L1 cache line) before touching up/down rows.
                let p_l = pixels[row_off + lx];
                let p_r = pixels[row_off + rx];

                if p_l == p_r {
                    let up_off = clean_ys[ci - 1] * width;
                    let down_off = clean_ys[ci + 1] * width;
                    let p_ul = pixels[up_off + lx];
                    let p_ur = pixels[up_off + rx];
                    let p_u = pixels[up_off + col_x];
                    let p_dl = pixels[down_off + lx];
                    let p_dr = pixels[down_off + rx];

                    if p_r == p_ul && p_r == p_ur && p_r == p_u && p_r == p_dl && p_r == p_dr {
                        pixels[row_off + col_x] = p_r;
                        stats.pixels_solid_guessed += 1;
                        continue;
                    }

                    let check_peri = use_periodicity
                        && (p_r == interior
                            || p_ul == interior
                            || p_ur == interior
                            || p_u == interior
                            || p_dl == interior
                            || p_dr == interior);
                    pixels[row_off + col_x] =
                        evaluator.evaluate_pixel(x_coord, y_plan.coords[y], check_peri);
                    stats.pixels_evaluated += 1;
                } else {
                    let check_peri = use_periodicity && {
                        let up_off = clean_ys[ci - 1] * width;
                        let down_off = clean_ys[ci + 1] * width;
                        p_l == interior
                            || p_r == interior
                            || pixels[up_off + lx] == interior
                            || pixels[up_off + rx] == interior
                            || pixels[up_off + col_x] == interior
                            || pixels[down_off + lx] == interior
                            || pixels[down_off + rx] == interior
                    };
                    pixels[row_off + col_x] =
                        evaluator.evaluate_pixel(x_coord, y_plan.coords[y], check_peri);
                    stats.pixels_evaluated += 1;
                }
            } else {
                pixels[row_off + col_x] =
                    evaluator.evaluate_pixel(x_coord, y_plan.coords[y], use_periodicity);
                stats.pixels_evaluated += 1;
            }
        }
    } else {
        for &y in clean_ys {
            pixels[y * width + col_x] =
                evaluator.evaluate_pixel(x_coord, y_plan.coords[y], use_periodicity);
            stats.pixels_evaluated += 1;
        }
    }

    x_plan.needs_calc[col_x] = false;
    x_plan.needs_pixels[col_x] = false;
}

/// Column task descriptor precomputing symmetric horizontal neighbors once per sweep.
#[derive(Clone, Copy)]
struct ColSpec {
    col_x: usize,
    left_x: Option<usize>,
    right_x: Option<usize>,
}

/// Flushes a 1..=4 pixel cross-row column batch into `out` using 4-wide SIMD when full.
#[allow(clippy::too_many_arguments)]
#[inline(always)]
fn flush_col_batch(
    out: &mut [TrueColor],
    num_cols: usize,
    batch_local_ci: &[usize; 4],
    batch_c: &[usize; 4],
    batch_dx: &[f64; 4],
    batch_dy: &[f64; 4],
    batch_len: &mut usize,
    check_peri: bool,
    evaluator: &PixelEvaluator<'_>,
) -> usize {
    let n = *batch_len;
    if n == 0 {
        return 0;
    }
    if n == 4 {
        let colors = evaluator.evaluate_4_pixels(*batch_dx, *batch_dy, check_peri);
        for lane in 0..4 {
            out[batch_local_ci[lane] * num_cols + batch_c[lane]] = colors[lane];
        }
    } else {
        for lane in 0..n {
            out[batch_local_ci[lane] * num_cols + batch_c[lane]] =
                evaluator.evaluate_pixel(batch_dx[lane], batch_dy[lane], check_peri);
        }
    }
    *batch_len = 0;
    n
}

#[inline(always)]
fn batch_contains(
    batch_local_ci: &[usize; 4],
    batch_c: &[usize; 4],
    batch_len: usize,
    target_ci: usize,
    target_col: usize,
) -> bool {
    for lane in 0..batch_len {
        if batch_local_ci[lane] == target_ci && batch_c[lane] == target_col {
            return true;
        }
    }
    false
}

/// Sweeps `clean_ys` in **row-major** order to calculate one or more pending columns at once,
/// keeping `up_row`, `curr_row`, and `down_row` hot in L1 cache and batching unguessed pixels
/// 4-wide via SIMD (including across rows when `col_specs.len() < 4`).
#[allow(clippy::too_many_arguments)]
fn calculate_columns_row_major_band(
    band_start: usize,
    band_end: usize,
    width: usize,
    pixels: &[TrueColor],
    col_specs: &[ColSpec],
    x_coords: &[f64],
    y_coords: &[f64],
    clean_ys: &[usize],
    use_periodicity: bool,
    interior: TrueColor,
    evaluator: &PixelEvaluator<'_>,
) -> (Vec<TrueColor>, usize, usize) {
    let band_len = band_end - band_start;
    let num_cols = col_specs.len();
    let mut out = vec![0u32; band_len * num_cols];
    let mut evaluated = 0usize;
    let mut guessed = 0usize;
    let n_clean = clean_ys.len();

    let mut batch_local_ci = [0usize; 4];
    let mut batch_c = [0usize; 4];
    let mut batch_dx = [0.0_f64; 4];
    let mut batch_dy = [0.0_f64; 4];
    let mut batch_len = 0usize;

    let mut peri_local_ci = [0usize; 4];
    let mut peri_c = [0usize; 4];
    let mut peri_dx = [0.0_f64; 4];
    let mut peri_dy = [0.0_f64; 4];
    let mut peri_len = 0usize;

    for ci in band_start..band_end {
        let local_ci = ci - band_start;
        let row_out_base = local_ci * num_cols;
        let y = clean_ys[ci];
        let dy = y_coords[y];
        let row_off = y * width;
        let curr_row = &pixels[row_off..row_off + width];
        let has_vert = ci > 0 && ci + 1 < n_clean;
        let up_row = if has_vert {
            Some(&pixels[clean_ys[ci - 1] * width..clean_ys[ci - 1] * width + width])
        } else {
            None
        };
        let down_row = if has_vert {
            Some(&pixels[clean_ys[ci + 1] * width..clean_ys[ci + 1] * width + width])
        } else {
            None
        };

        for (col_idx, spec) in col_specs.iter().enumerate() {
            let x = spec.col_x;
            let dx = x_coords[x];

            if let (Some(lx), Some(rx), Some(up), Some(down)) =
                (spec.left_x, spec.right_x, up_row, down_row)
            {
                let p_l = curr_row[lx];
                let p_r = curr_row[rx];

                if p_l == p_r {
                    let p_ul = up[lx];
                    let p_ur = up[rx];
                    let p_dl = down[lx];
                    let p_dr = down[rx];
                    if p_r == p_ul && p_r == p_ur && p_r == p_dl && p_r == p_dr {
                        // Top neighbor `p_u` may already be computed (or buffered) if `local_ci > 0`.
                        let p_u = if local_ci > 0 {
                            let prev_ci = local_ci - 1;
                            if batch_contains(&batch_local_ci, &batch_c, batch_len, prev_ci, col_idx)
                            {
                                evaluated += flush_col_batch(
                                    &mut out,
                                    num_cols,
                                    &batch_local_ci,
                                    &batch_c,
                                    &batch_dx,
                                    &batch_dy,
                                    &mut batch_len,
                                    false,
                                    evaluator,
                                );
                            }
                            if batch_contains(&peri_local_ci, &peri_c, peri_len, prev_ci, col_idx) {
                                evaluated += flush_col_batch(
                                    &mut out,
                                    num_cols,
                                    &peri_local_ci,
                                    &peri_c,
                                    &peri_dx,
                                    &peri_dy,
                                    &mut peri_len,
                                    true,
                                    evaluator,
                                );
                            }
                            out[prev_ci * num_cols + col_idx]
                        } else {
                            up[x]
                        };
                        if p_u == p_r {
                            out[row_out_base + col_idx] = p_r;
                            guessed += 1;
                            continue;
                        }
                    }
                }

                let need_peri = use_periodicity && {
                    let p_u = if local_ci > 0 {
                        let prev_ci = local_ci - 1;
                        if batch_contains(&batch_local_ci, &batch_c, batch_len, prev_ci, col_idx) {
                            evaluated += flush_col_batch(
                                &mut out,
                                num_cols,
                                &batch_local_ci,
                                &batch_c,
                                &batch_dx,
                                &batch_dy,
                                &mut batch_len,
                                false,
                                evaluator,
                            );
                        }
                        if batch_contains(&peri_local_ci, &peri_c, peri_len, prev_ci, col_idx) {
                            evaluated += flush_col_batch(
                                &mut out,
                                num_cols,
                                &peri_local_ci,
                                &peri_c,
                                &peri_dx,
                                &peri_dy,
                                &mut peri_len,
                                true,
                                evaluator,
                            );
                        }
                        out[prev_ci * num_cols + col_idx]
                    } else {
                        up[x]
                    };
                    p_l == interior
                        || p_r == interior
                        || up[lx] == interior
                        || up[rx] == interior
                        || p_u == interior
                        || down[lx] == interior
                        || down[rx] == interior
                };

                if need_peri {
                    peri_local_ci[peri_len] = local_ci;
                    peri_c[peri_len] = col_idx;
                    peri_dx[peri_len] = dx;
                    peri_dy[peri_len] = dy;
                    peri_len += 1;
                    if peri_len == 4 {
                        evaluated += flush_col_batch(
                            &mut out,
                            num_cols,
                            &peri_local_ci,
                            &peri_c,
                            &peri_dx,
                            &peri_dy,
                            &mut peri_len,
                            true,
                            evaluator,
                        );
                    }
                } else {
                    batch_local_ci[batch_len] = local_ci;
                    batch_c[batch_len] = col_idx;
                    batch_dx[batch_len] = dx;
                    batch_dy[batch_len] = dy;
                    batch_len += 1;
                    if batch_len == 4 {
                        evaluated += flush_col_batch(
                            &mut out,
                            num_cols,
                            &batch_local_ci,
                            &batch_c,
                            &batch_dx,
                            &batch_dy,
                            &mut batch_len,
                            false,
                            evaluator,
                        );
                    }
                }
            } else if use_periodicity {
                peri_local_ci[peri_len] = local_ci;
                peri_c[peri_len] = col_idx;
                peri_dx[peri_len] = dx;
                peri_dy[peri_len] = dy;
                peri_len += 1;
                if peri_len == 4 {
                    evaluated += flush_col_batch(
                        &mut out,
                        num_cols,
                        &peri_local_ci,
                        &peri_c,
                        &peri_dx,
                        &peri_dy,
                        &mut peri_len,
                        true,
                        evaluator,
                    );
                }
            } else {
                batch_local_ci[batch_len] = local_ci;
                batch_c[batch_len] = col_idx;
                batch_dx[batch_len] = dx;
                batch_dy[batch_len] = dy;
                batch_len += 1;
                if batch_len == 4 {
                    evaluated += flush_col_batch(
                        &mut out,
                        num_cols,
                        &batch_local_ci,
                        &batch_c,
                        &batch_dx,
                        &batch_dy,
                        &mut batch_len,
                        false,
                        evaluator,
                    );
                }
            }
        }
    }

    if batch_len > 0 {
        evaluated += flush_col_batch(
            &mut out,
            num_cols,
            &batch_local_ci,
            &batch_c,
            &batch_dx,
            &batch_dy,
            &mut batch_len,
            false,
            evaluator,
        );
    }
    if peri_len > 0 {
        evaluated += flush_col_batch(
            &mut out,
            num_cols,
            &peri_local_ci,
            &peri_c,
            &peri_dx,
            &peri_dy,
            &mut peri_len,
            true,
            evaluator,
        );
    }

    (out, evaluated, guessed)
}

#[allow(clippy::too_many_arguments)]
fn calculate_columns_batch(
    col_indices: &[usize],
    width: usize,
    pixels: &mut [TrueColor],
    x_plan: &mut AxisPlan,
    y_plan: &AxisPlan,
    clean_ys: &[usize],
    guess_range: usize,
    use_periodicity: bool,
    max_iterations: u32,
    num_threads: usize,
    evaluator: &PixelEvaluator<'_>,
    stats: &mut FrameStats,
) {
    if col_indices.is_empty() {
        return;
    }

    if clean_ys.len() < 64 {
        for &col_x in col_indices {
            if x_plan.needs_calc[col_x] {
                x_plan.needs_pixels[col_x] = false;
                calculate_column(
                    col_x,
                    width,
                    pixels,
                    x_plan,
                    y_plan,
                    clean_ys,
                    guess_range,
                    use_periodicity,
                    evaluator,
                    stats,
                );
            }
        }
        return;
    }

    let specs: Vec<ColSpec> = col_indices
        .iter()
        .map(|&col_x| {
            let (left_x, right_x) =
                find_symmetric_neighbors(col_x, width, &x_plan.needs_pixels, guess_range);
            ColSpec {
                col_x,
                left_x,
                right_x,
            }
        })
        .collect();

    let n_clean = clean_ys.len();
    let interior = evaluator.interior();
    let use_parallel = num_threads > 1
        && n_clean >= 128
        && (specs.len() >= 8 || (!specs.is_empty() && max_iterations >= 1500));

    if use_parallel {
        let threads = num_threads.min(n_clean / 32).max(1);
        let band_size = (n_clean + threads - 1) / threads;
        let x_coords = &x_plan.coords;
        let y_coords = &y_plan.coords;
        let pixels_ro: &[TrueColor] = pixels;

        let results: Vec<(usize, usize, Vec<TrueColor>, usize, usize)> =
            std::thread::scope(|scope| {
                let mut handles = Vec::with_capacity(threads);
                let mut start = 0;
                while start < n_clean {
                    let end = (start + band_size).min(n_clean);
                    let specs_ref = &specs;
                    handles.push(scope.spawn(move || {
                        let (buf, ev, gu) = calculate_columns_row_major_band(
                            start,
                            end,
                            width,
                            pixels_ro,
                            specs_ref,
                            x_coords,
                            y_coords,
                            clean_ys,
                            use_periodicity,
                            interior,
                            evaluator,
                        );
                        (start, end, buf, ev, gu)
                    }));
                    start = end;
                }
                handles.into_iter().map(|h| h.join().unwrap()).collect()
            });

        let num_cols = specs.len();
        for (start, end, buf, ev, gu) in results {
            stats.pixels_evaluated += ev;
            stats.pixels_solid_guessed += gu;
            for ci in start..end {
                let y = clean_ys[ci];
                let row_off = y * width;
                let src_row = &buf[(ci - start) * num_cols..(ci - start + 1) * num_cols];
                for (col_idx, spec) in specs.iter().enumerate() {
                    pixels[row_off + spec.col_x] = src_row[col_idx];
                }
            }
        }
    } else {
        let (buf, ev, gu) = calculate_columns_row_major_band(
            0,
            n_clean,
            width,
            pixels,
            &specs,
            &x_plan.coords,
            &y_plan.coords,
            clean_ys,
            use_periodicity,
            interior,
            evaluator,
        );
        stats.pixels_evaluated += ev;
        stats.pixels_solid_guessed += gu;
        let num_cols = specs.len();
        for (ci, &y) in clean_ys.iter().enumerate() {
            let row_off = y * width;
            let src_row = &buf[ci * num_cols..(ci + 1) * num_cols];
            for (col_idx, spec) in specs.iter().enumerate() {
                pixels[row_off + spec.col_x] = src_row[col_idx];
            }
        }
    }

    for spec in specs {
        x_plan.needs_calc[spec.col_x] = false;
        x_plan.needs_pixels[spec.col_x] = false;
    }
}

/// Calculation in binary-subdivision stride order (`calculatenew`), upgraded with
/// zoom-out border-first seeding, parallel row/column passes, row-major multi-column sweeps,
/// 4-wide SIMD batching, and optional deadline checking between stride passes.
///
/// Returns `true` if `deadline` expired before finishing all rows and columns.
#[allow(clippy::too_many_arguments)]
fn calculate_interleaved(
    width: usize,
    height: usize,
    pixels: &mut [TrueColor],
    x_plan: &mut AxisPlan,
    y_plan: &mut AxisPlan,
    clean_xs: &mut Vec<usize>,
    clean_ys: &mut Vec<usize>,
    guess_range: usize,
    use_periodicity: bool,
    zoom_out_border_first: bool,
    max_iterations: u32,
    num_threads: usize,
    evaluator: &PixelEvaluator<'_>,
    deadline: Option<Instant>,
    stats: &mut FrameStats,
) -> bool {
    rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
    rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);

    // Zoom-out border-first pass: calculate outermost dirty rows/cols first so newly
    // exposed bands near the edges have clean neighbors on both sides for solid guessing.
    if zoom_out_border_first {
        let mut x_changed = false;
        let mut y_changed = false;
        for &edge_y in &[0usize, height.saturating_sub(1)] {
            if y_plan.needs_calc[edge_y] {
                y_plan.needs_pixels[edge_y] = false;
                calculate_row(
                    edge_y,
                    width,
                    height,
                    pixels,
                    x_plan,
                    y_plan,
                    clean_xs,
                    guess_range,
                    use_periodicity,
                    evaluator,
                    stats,
                );
                y_changed = true;
            }
        }
        if y_changed {
            rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);
        }
        for &edge_x in &[0usize, width.saturating_sub(1)] {
            if x_plan.needs_calc[edge_x] {
                x_plan.needs_pixels[edge_x] = false;
                calculate_column(
                    edge_x,
                    width,
                    pixels,
                    x_plan,
                    y_plan,
                    clean_ys,
                    guess_range,
                    use_periodicity,
                    evaluator,
                    stats,
                );
                x_changed = true;
            }
        }
        if x_changed {
            rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
        }
    }

    let stride = (guess_range * 2).clamp(1, 16);
    let mut visited = [false; 16];
    let mut order = [0usize; 16];
    order[0] = 0;
    visited[0] = true;
    let mut count = 1usize;

    while count < stride {
        for i in 0..stride {
            if !visited[i] {
                let mut end = i;
                while end < stride && !visited[end] {
                    end += 1;
                }
                let mid = (end + i) / 2;
                visited[mid] = true;
                order[count] = mid;
                count += 1;
            }
        }
    }

    let mut pending_rows = Vec::with_capacity(height / stride + 1);
    let mut pending_cols = Vec::with_capacity(width / stride + 1);

    for (pass_idx, &offset) in order[..stride].iter().enumerate() {
        if pass_idx > 0 {
            if let Some(dl) = deadline {
                if clean_xs.len() >= 2 && clean_ys.len() >= 2 && Instant::now() >= dl {
                    return true;
                }
            }
        }
        // --- Row pass ---
        pending_rows.clear();
        let mut y = offset;
        while y < height {
            if y_plan.needs_calc[y] {
                pending_rows.push(y);
            }
            y += stride;
        }

        if !pending_rows.is_empty() {
            let use_parallel = num_threads > 1
                && (pending_rows.len() >= 12
                    || (!pending_rows.is_empty() && max_iterations >= 1500));

            if use_parallel {
                let pixels_ro: &[TrueColor] = pixels;
                let x_coords = &x_plan.coords;
                let y_coords = &y_plan.coords;
                let clean_xs_ro: &[usize] = clean_xs;

                if pending_rows.len() < num_threads && clean_xs_ro.len() >= 128 {
                    let tiles_per_row =
                        (num_threads / pending_rows.len()).clamp(2, clean_xs_ro.len() / 64);
                    let tile_size = (clean_xs_ro.len() + tiles_per_row - 1) / tiles_per_row;
                    let mut tile_tasks = Vec::with_capacity(pending_rows.len() * tiles_per_row);
                    for &ry in &pending_rows {
                        let (uy, dy) =
                            find_symmetric_neighbors(ry, height, &y_plan.needs_pixels, guess_range);
                        let mut ci_start = 0;
                        while ci_start < clean_xs_ro.len() {
                            let ci_end = (ci_start + tile_size).min(clean_xs_ro.len());
                            tile_tasks.push((ry, uy, dy, ci_start, ci_end));
                            ci_start = ci_end;
                        }
                    }

                    let results: Vec<(usize, usize, usize, Vec<TrueColor>, usize, usize)> =
                        std::thread::scope(|scope| {
                            let handles: Vec<_> = tile_tasks
                                .iter()
                                .map(|&(ry, uy, dy, ci_start, ci_end)| {
                                    scope.spawn(move || {
                                        let up_row =
                                            uy.map(|u| &pixels_ro[u * width..(u + 1) * width]);
                                        let down_row =
                                            dy.map(|d| &pixels_ro[d * width..(d + 1) * width]);
                                        let (tile_buf, ev, gu) = compute_row_pixels_tile(
                                            y_coords[ry],
                                            x_coords,
                                            clean_xs_ro,
                                            ci_start,
                                            ci_end,
                                            up_row,
                                            down_row,
                                            use_periodicity,
                                            evaluator,
                                        );
                                        (ry, ci_start, ci_end, tile_buf, ev, gu)
                                    })
                                })
                                .collect();
                            handles.into_iter().map(|h| h.join().unwrap()).collect()
                        });

                    for (ry, ci_start, ci_end, tile_buf, ev, gu) in results {
                        let row_off = ry * width;
                        let dst = &mut pixels[row_off..row_off + width];
                        for (local_i, &x) in clean_xs[ci_start..ci_end].iter().enumerate() {
                            dst[x] = tile_buf[local_i];
                        }
                        stats.pixels_evaluated += ev;
                        stats.pixels_solid_guessed += gu;
                    }
                    for &ry in &pending_rows {
                        y_plan.needs_calc[ry] = false;
                        y_plan.needs_pixels[ry] = false;
                    }
                } else {
                    let row_tasks: Vec<(usize, Option<usize>, Option<usize>)> = pending_rows
                        .iter()
                        .map(|&ry| {
                            let (uy, dy) = find_symmetric_neighbors(
                                ry,
                                height,
                                &y_plan.needs_pixels,
                                guess_range,
                            );
                            (ry, uy, dy)
                        })
                        .collect();

                    let chunk_size = (row_tasks.len() + num_threads - 1) / num_threads;

                    let results: Vec<(usize, Vec<TrueColor>, usize, usize)> =
                        std::thread::scope(|scope| {
                            let mut handles = Vec::new();
                            for chunk in row_tasks.chunks(chunk_size) {
                                handles.push(scope.spawn(move || {
                                    let mut out = Vec::with_capacity(chunk.len());
                                    for &(ry, uy, dy) in chunk {
                                        let mut row_buf = vec![0u32; width];
                                        let up_row =
                                            uy.map(|u| &pixels_ro[u * width..(u + 1) * width]);
                                        let down_row =
                                            dy.map(|d| &pixels_ro[d * width..(d + 1) * width]);
                                        let (ev, gu) = compute_row_pixels(
                                            y_coords[ry],
                                            x_coords,
                                            clean_xs_ro,
                                            up_row,
                                            down_row,
                                            &mut row_buf,
                                            use_periodicity,
                                            evaluator,
                                        );
                                        out.push((ry, row_buf, ev, gu));
                                    }
                                    out
                                }));
                            }
                            handles
                                .into_iter()
                                .flat_map(|h| h.join().unwrap())
                                .collect()
                        });

                    for (ry, row_buf, ev, gu) in results {
                        let row_off = ry * width;
                        let dst = &mut pixels[row_off..row_off + width];
                        for &x in clean_xs.iter() {
                            dst[x] = row_buf[x];
                        }
                        stats.pixels_evaluated += ev;
                        stats.pixels_solid_guessed += gu;
                        y_plan.needs_calc[ry] = false;
                        y_plan.needs_pixels[ry] = false;
                    }
                }
            } else {
                for &ry in &pending_rows {
                    y_plan.needs_pixels[ry] = false;
                    calculate_row(
                        ry,
                        width,
                        height,
                        pixels,
                        x_plan,
                        y_plan,
                        clean_xs,
                        guess_range,
                        use_periodicity,
                        evaluator,
                        stats,
                    );
                }
            }

            rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);
        }

        // --- Column pass ---
        pending_cols.clear();
        let mut x = offset;
        while x < width {
            if x_plan.needs_calc[x] {
                pending_cols.push(x);
            }
            x += stride;
        }

        if !pending_cols.is_empty() {
            calculate_columns_batch(
                &pending_cols,
                width,
                pixels,
                x_plan,
                y_plan,
                clean_ys,
                guess_range,
                use_periodicity,
                max_iterations,
                num_threads,
                evaluator,
                stats,
            );
            rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
        }
    }
    false
}

fn assign_run_priorities(plan: &mut AxisPlan, start: usize, end: usize) {
    let mut lo = start;
    while lo < end {
        let mid = lo + ((end - lo) >> 1);
        plan.priorities[mid] *= plan.coords[end] - plan.coords[mid];
        if plan.mirror_target[mid] != NONE_SLOT {
            plan.priorities[mid] *= 0.5;
        }
        assign_run_priorities(plan, lo, mid);
        lo = mid + 1;
    }
}

/// Interruptible calculation ordered by descending gap priority with throttled deadline checks.
#[allow(clippy::too_many_arguments)]
fn calculate_prioritized(
    width: usize,
    height: usize,
    pixels: &mut [TrueColor],
    x_plan: &mut AxisPlan,
    y_plan: &mut AxisPlan,
    queue: &mut Vec<AxisTask>,
    clean_xs: &mut Vec<usize>,
    clean_ys: &mut Vec<usize>,
    guess_range: usize,
    use_periodicity: bool,
    evaluator: &PixelEvaluator<'_>,
    deadline: Instant,
    stats: &mut FrameStats,
) -> bool {
    queue.clear();

    let mut dirty_cols = x_plan.needs_pixels.iter().filter(|&&d| d).count();
    let mut dirty_rows = y_plan.needs_pixels.iter().filter(|&&d| d).count();

    let mut x = 0;
    while x < width {
        if x_plan.needs_calc[x] {
            let run_start = x;
            while x < width && x_plan.needs_calc[x] {
                x += 1;
            }
            let end_idx = if x == width { width - 1 } else { x };
            assign_run_priorities(x_plan, run_start, end_idx);
            for k in run_start..x {
                queue.push(AxisTask {
                    axis: AxisKind::Column,
                    index: k,
                    priority: x_plan.priorities[k],
                });
            }
        } else {
            x += 1;
        }
    }

    let mut y = 0;
    while y < height {
        if y_plan.needs_calc[y] {
            let run_start = y;
            while y < height && y_plan.needs_calc[y] {
                y += 1;
            }
            let end_idx = if y == height { height - 1 } else { y };
            assign_run_priorities(y_plan, run_start, end_idx);
            for k in run_start..y {
                queue.push(AxisTask {
                    axis: AxisKind::Row,
                    index: k,
                    priority: y_plan.priorities[k],
                });
            }
        } else {
            y += 1;
        }
    }

    if queue.is_empty() {
        return false;
    }

    queue.sort_unstable_by(|a, b| {
        b.priority
            .partial_cmp(&a.priority)
            .unwrap_or(core::cmp::Ordering::Equal)
    });

    rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
    rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);

    let max_dirty_cols = width.saturating_sub(2);
    let max_dirty_rows = height.saturating_sub(2);
    let mut incomplete = false;

    for (task_num, task) in queue.iter().copied().enumerate() {
        if task_num % DEADLINE_CHECK_STRIDE == 0
            && dirty_cols <= max_dirty_cols
            && dirty_rows <= max_dirty_rows
            && Instant::now() >= deadline
        {
            incomplete = true;
            break;
        }

        match task.axis {
            AxisKind::Column => {
                x_plan.needs_pixels[task.index] = false;
                dirty_cols = dirty_cols.saturating_sub(1);
                calculate_column(
                    task.index,
                    width,
                    pixels,
                    x_plan,
                    y_plan,
                    clean_ys,
                    guess_range,
                    use_periodicity,
                    evaluator,
                    stats,
                );
                let pos = clean_xs.partition_point(|&c| c < task.index);
                clean_xs.insert(pos, task.index);
            }
            AxisKind::Row => {
                y_plan.needs_pixels[task.index] = false;
                dirty_rows = dirty_rows.saturating_sub(1);
                calculate_row(
                    task.index,
                    width,
                    height,
                    pixels,
                    x_plan,
                    y_plan,
                    clean_xs,
                    guess_range,
                    use_periodicity,
                    evaluator,
                    stats,
                );
                let pos = clean_ys.partition_point(|&r| r < task.index);
                clean_ys.insert(pos, task.index);
            }
        }
    }

    incomplete
}

fn apply_row_symmetry(width: usize, pixels: &mut [TrueColor], y_plan: &mut AxisPlan) {
    for dst_y in 0..y_plan.len() {
        let src = y_plan.mirror_source[dst_y];
        if src != NONE_SLOT {
            let src_y = src as usize;
            if !y_plan.needs_pixels[src_y] {
                let src_off = src_y * width;
                let dst_off = dst_y * width;
                pixels.copy_within(src_off..src_off + width, dst_off);
                y_plan.needs_pixels[dst_y] = false;
            }
        }
    }
}

fn apply_column_symmetry(
    width: usize,
    height: usize,
    pixels: &mut [TrueColor],
    x_plan: &mut AxisPlan,
) {
    for dst_x in 0..x_plan.len() {
        let src = x_plan.mirror_source[dst_x];
        if src != NONE_SLOT {
            let src_x = src as usize;
            if !x_plan.needs_pixels[src_x] {
                for y in 0..height {
                    let row_off = y * width;
                    pixels[row_off + dst_x] = pixels[row_off + src_x];
                }
                x_plan.needs_pixels[dst_x] = false;
            }
        }
    }
}

fn fill_uncalculated_gaps(
    width: usize,
    height: usize,
    pixels: &mut [TrueColor],
    x_plan: &mut AxisPlan,
    y_plan: &mut AxisPlan,
    gap_spans: &mut Vec<GapFillSpan>,
) {
    gap_spans.clear();

    let mut x = 0;
    while x < width {
        if !x_plan.needs_pixels[x] {
            x += 1;
            continue;
        }
        let run_start = x;
        while x < width && x_plan.needs_pixels[x] {
            x += 1;
        }
        let run_end = x;

        let left_clean = if run_start > 0 {
            Some(run_start - 1)
        } else {
            None
        };
        let right_clean = if run_end < width { Some(run_end) } else { None };

        match (left_clean, right_clean) {
            (Some(lx), Some(rx)) => {
                let mid_coord = 0.5 * (x_plan.coords[lx] + x_plan.coords[rx]);
                let split = (run_start..run_end)
                    .find(|&k| x_plan.coords[k] > mid_coord)
                    .unwrap_or(run_end);
                if split > run_start {
                    gap_spans.push(GapFillSpan {
                        src_x: lx,
                        dst_start: run_start,
                        dst_end: split,
                    });
                    let src_coord = x_plan.coords[lx];
                    for k in run_start..split {
                        x_plan.coords[k] = src_coord;
                        x_plan.needs_pixels[k] = false;
                    }
                }
                if split < run_end {
                    gap_spans.push(GapFillSpan {
                        src_x: rx,
                        dst_start: split,
                        dst_end: run_end,
                    });
                    let src_coord = x_plan.coords[rx];
                    for k in split..run_end {
                        x_plan.coords[k] = src_coord;
                        x_plan.needs_pixels[k] = false;
                    }
                }
            }
            (Some(lx), None) => {
                gap_spans.push(GapFillSpan {
                    src_x: lx,
                    dst_start: run_start,
                    dst_end: run_end,
                });
                let src_coord = x_plan.coords[lx];
                for k in run_start..run_end {
                    x_plan.coords[k] = src_coord;
                    x_plan.needs_pixels[k] = false;
                }
            }
            (None, Some(rx)) => {
                gap_spans.push(GapFillSpan {
                    src_x: rx,
                    dst_start: run_start,
                    dst_end: run_end,
                });
                let src_coord = x_plan.coords[rx];
                for k in run_start..run_end {
                    x_plan.coords[k] = src_coord;
                    x_plan.needs_pixels[k] = false;
                }
            }
            (None, None) => return,
        }
    }

    if !gap_spans.is_empty() {
        for y in 0..height {
            if y_plan.needs_pixels[y] {
                continue;
            }
            let row = &mut pixels[y * width..(y + 1) * width];
            for span in gap_spans.iter() {
                let color = row[span.src_x];
                row[span.dst_start..span.dst_end].fill(color);
            }
        }
    }

    let mut y = 0;
    while y < height {
        if !y_plan.needs_pixels[y] {
            y += 1;
            continue;
        }
        let run_start = y;
        while y < height && y_plan.needs_pixels[y] {
            y += 1;
        }
        let run_end = y;

        let up_clean = if run_start > 0 {
            Some(run_start - 1)
        } else {
            None
        };
        let down_clean = if run_end < height {
            Some(run_end)
        } else {
            None
        };

        for dst_y in run_start..run_end {
            let src_y = match (up_clean, down_clean) {
                (Some(uy), Some(dy)) => {
                    let dist_up = y_plan.coords[dst_y] - y_plan.coords[uy];
                    let dist_down = y_plan.coords[dy] - y_plan.coords[dst_y];
                    if dist_up <= dist_down {
                        uy
                    } else {
                        dy
                    }
                }
                (Some(uy), None) => uy,
                (None, Some(dy)) => dy,
                (None, None) => return,
            };
            let src_off = src_y * width;
            let dst_off = dst_y * width;
            pixels.copy_within(src_off..src_off + width, dst_off);
            y_plan.coords[dst_y] = y_plan.coords[src_y];
            y_plan.needs_pixels[dst_y] = false;
        }
    }
}

/// Re-evaluates currently-interior pixels in-place starting at `start_row`, stopping
/// early if `deadline` is reached so interactive frames stay smooth.
///
/// Returns the next row index to refine (`>= height` when complete).
#[allow(clippy::too_many_arguments)]
fn refine_interior_pixels(
    width: usize,
    height: usize,
    start_row: usize,
    x_coords: &[f64],
    y_coords: &[f64],
    evaluator: &PixelEvaluator<'_>,
    use_periodicity: bool,
    num_threads: usize,
    deadline: Option<Instant>,
    pixels: &mut [TrueColor],
    stats: &mut FrameStats,
) -> usize {
    if width == 0 || height == 0 || start_row >= height {
        return height;
    }

    let interior = evaluator.interior();
    let refine_row_indexed = |row: &mut [TrueColor], dy: f64| -> usize {
        let mut evaluated = 0usize;
        let mut batch_x = [0usize; 4];
        let mut batch_dx = [0.0_f64; 4];
        let mut batch_len = 0usize;

        for x in 0..width {
            if row[x] != interior {
                continue;
            }
            batch_x[batch_len] = x;
            batch_dx[batch_len] = x_coords[x];
            batch_len += 1;

            if batch_len == 4 {
                let colors = evaluator.evaluate_4_pixels(batch_dx, [dy; 4], use_periodicity);
                for lane in 0..4 {
                    row[batch_x[lane]] = colors[lane];
                }
                evaluated += 4;
                batch_len = 0;
            }
        }
        for lane in 0..batch_len {
            row[batch_x[lane]] = evaluator.evaluate_pixel(batch_dx[lane], dy, use_periodicity);
        }
        evaluated + batch_len
    };

    let mut cur_y = start_row;
    let slice_rows = if deadline.is_some() { 16 } else { height };

    while cur_y < height {
        let end_y = (cur_y + slice_rows).min(height);
        let chunk_len = end_y - cur_y;
        let band_slice = &mut pixels[cur_y * width..end_y * width];

        let eval_count: usize = if num_threads > 1 && chunk_len >= 8 {
            let threads = num_threads.min(chunk_len / 2).max(1);
            let rows_per_band = (chunk_len + threads - 1) / threads;
            let band_pixels = rows_per_band * width;
            std::thread::scope(|scope| {
                let handles: Vec<_> = band_slice
                    .chunks_mut(band_pixels)
                    .enumerate()
                    .map(|(band_idx, band)| {
                        let y_base = cur_y + band_idx * rows_per_band;
                        scope.spawn(move || {
                            let mut count = 0usize;
                            for (local_y, row) in band.chunks_exact_mut(width).enumerate() {
                                count += refine_row_indexed(row, y_coords[y_base + local_y]);
                            }
                            count
                        })
                    })
                    .collect();
                handles.into_iter().map(|h| h.join().unwrap()).sum()
            })
        } else {
            let mut count = 0usize;
            for (local_y, row) in band_slice.chunks_exact_mut(width).enumerate() {
                count += refine_row_indexed(row, y_coords[cur_y + local_y]);
            }
            count
        };

        stats.pixels_evaluated += eval_count;
        cur_y = end_y;

        if let Some(dl) = deadline {
            if cur_y < height && Instant::now() >= dl {
                return cur_y;
            }
        }
    }

    height
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::viewport::Viewport;

    fn brute_force_optimal_cost(old_coords: &[f64], new_begin: f64, new_end: f64) -> u64 {
        let size = old_coords.len();
        let span = new_end - new_begin;
        let to_fixed = (size as f64) * (FIXED_POINT_SCALE as f64) / span;
        let mut old_fixed = vec![0i32; size];
        for k in (0..size).rev() {
            let mut v = ((old_coords[k] - new_begin) * to_fixed) as i32;
            if k + 1 < size && v > old_fixed[k + 1] {
                v = old_fixed[k + 1];
            }
            old_fixed[k] = v;
        }

        let mut dp = vec![vec![u64::MAX / 4; size + 1]; size + 1];
        dp[0].fill(0);
        for i in 0..size {
            let target = (i as i32) * FIXED_POINT_SCALE;
            let lower = (target - MAX_REUSE_FIXED).max(-FIXED_POINT_SCALE);
            let upper = target + MAX_REUSE_FIXED;
            for p_lim in 0..=size {
                let mut best = dp[i][p_lim] + FRESH_CALC_COST as u64;
                for p in 0..p_lim {
                    let cost = if old_fixed[p] > lower && old_fixed[p] < upper {
                        let diff = (old_fixed[p] - target) as i64;
                        dp[i][p] + (diff * diff) as u64
                    } else {
                        u64::MAX / 4
                    };
                    if cost < best {
                        best = cost;
                    }
                }
                if p_lim > 0 && dp[i + 1][p_lim - 1] < best {
                    best = dp[i + 1][p_lim - 1];
                }
                dp[i + 1][p_lim] = best;
            }
        }
        dp[size][size]
    }

    fn plan_cost(old_coords: &[f64], plan: &AxisPlan, new_begin: f64, new_end: f64) -> u64 {
        let size = old_coords.len();
        let span = new_end - new_begin;
        let to_fixed = (size as f64) * (FIXED_POINT_SCALE as f64) / span;
        let mut old_fixed = vec![0i32; size];
        for k in (0..size).rev() {
            let mut v = ((old_coords[k] - new_begin) * to_fixed) as i32;
            if k + 1 < size && v > old_fixed[k + 1] {
                v = old_fixed[k + 1];
            }
            old_fixed[k] = v;
        }
        let mut total = 0u64;
        let mut prev_src: Option<usize> = None;
        for i in 0..size {
            if plan.needs_calc[i] {
                total += FRESH_CALC_COST as u64;
            } else {
                let src = plan.source_index[i];
                if let Some(ps) = prev_src {
                    assert!(src > ps, "doubling/reordering: src {src} after {ps}");
                }
                prev_src = Some(src);
                let target = (i as i32) * FIXED_POINT_SCALE;
                let diff = (old_fixed[src] - target) as i64;
                total += (diff * diff) as u64;
            }
        }
        total
    }

    #[test]
    fn dp_node_is_8_bytes() {
        assert_eq!(core::mem::size_of::<DpNode>(), 8);
    }

    #[test]
    fn dp_matches_brute_force_optimal() {
        let n = 32;
        let old_coords: Vec<f64> = (0..n).map(|i| i as f64 / n as f64).collect();
        let cases = [
            ("static", 0.0, 1.0),
            ("zoom_in_small", 0.03, 0.97),
            ("zoom_in_medium", 0.12, 0.88),
            ("zoom_in_fast", 0.25, 0.75),
            ("zoom_out_small", -0.04, 1.04),
            ("zoom_out_medium", -0.15, 1.15),
            ("pan_right", 0.08, 1.08),
            ("pan_left", -0.09, 0.91),
            ("off_center_zoom", 0.1, 0.65),
        ];

        let mut ws = DpWorkspace::default();
        let mut plan = AxisPlan::with_len(n);

        for (label, begin, end) in cases {
            plan_axis_approximation(&old_coords, &mut plan, begin, end, None, &mut ws);
            let got = plan_cost(&old_coords, &plan, begin, end);
            let expected = brute_force_optimal_cost(&old_coords, begin, end);
            assert_eq!(got, expected, "case '{label}': got cost {got}, expected {expected}");
        }
    }

    #[test]
    fn zero_copy_fast_path_triggers_on_static_frame() {
        let palette = TrueColorPalette::xaos_default();
        let mut engine = ZoomEngine::new(160, 120, MandelbrotConfig::default(), palette);
        let rect = Viewport::mandelbrot_default().complex_rect(160, 120);
        let first = engine.render_frame(rect.clone(), None);
        assert!(first.used_btrace);
        let second = engine.render_frame(rect, None);
        assert!(second.zero_copy);
        assert_eq!(second.pixels_evaluated, 0);
    }

    #[test]
    fn multi_frame_zoom_preserves_monotonicity_and_uses_keyframes_on_zoom_out() {
        let palette = TrueColorPalette::xaos_default();
        let mut engine = ZoomEngine::new(160, 120, MandelbrotConfig::default(), palette);
        let mut viewport = Viewport::mandelbrot_default();

        for frame in 0..35 {
            let rect = viewport.complex_rect(engine.width(), engine.height());
            let stats = engine.render_frame(rect, None);
            assert!(!stats.incomplete);
            if frame > 0 {
                assert!(stats.reuse_percent() > 50.0, "zoom-in frame {frame}");
            }
            for w in engine.x_plan().coords.windows(2) {
                assert!(w[0] < w[1], "x monotonicity zoom-in {frame}");
            }
            for w in engine.y_plan().coords.windows(2) {
                assert!(w[0] < w[1], "y monotonicity zoom-in {frame}");
            }
            viewport.zoom_toward(-0.743643887037151, 0.13182590420533, 0.96);
        }
        assert!(engine.keyframe_count() >= 2, "expected zoom-in keyframes to be recorded");

        // Smooth zoom-out stays on frame-to-frame DP without thrashing keyframes.
        for frame in 0..35 {
            let rect = viewport.complex_rect(engine.width(), engine.height());
            let stats = engine.render_frame(rect.clone(), None);
            if frame > 0 {
                assert!(stats.reuse_percent() > 50.0, "zoom-out frame {frame}");
            }
            for w in engine.x_plan().coords.windows(2) {
                assert!(w[0] < w[1], "x monotonicity zoom-out {frame}");
            }
            for w in engine.y_plan().coords.windows(2) {
                assert!(w[0] < w[1], "y monotonicity zoom-out {frame}");
            }
            viewport.zoom_toward(-0.743643887037151, 0.13182590420533, 1.04);
        }

        // Large outward jump should hit the cached zoom-in keyframe!
        let mut jump_vp = Viewport::mandelbrot_default();
        jump_vp.zoom_toward(-0.743643887037151, 0.13182590420533, 0.25);
        engine.render_frame(jump_vp.complex_rect(engine.width(), engine.height()), None);
        jump_vp.zoom_toward(-0.743643887037151, 0.13182590420533, 4.0);
        let jump_stats =
            engine.render_frame(jump_vp.complex_rect(engine.width(), engine.height()), None);
        assert!(
            jump_stats.used_keyframe_cache,
            "expected keyframe hit on large outward jump"
        );
    }

    #[test]
    fn copy_spans_match_naive_pixel_copy() {
        let width = 32;
        let height = 24;
        let prev: Vec<TrueColor> = (0..(width * height) as u32).collect();

        let mut x_plan = AxisPlan::with_len(width);
        for x in 0..width {
            if x % 5 == 0 {
                x_plan.needs_pixels[x] = true;
                x_plan.source_index[x] = 0;
            } else {
                x_plan.needs_pixels[x] = false;
                x_plan.source_index[x] = (x - (x / 5)).min(width - 1);
            }
        }
        x_plan.needs_pixels[10] = true;
        x_plan.needs_pixels[9] = false;
        x_plan.source_index[9] = 8;
        x_plan.needs_pixels[11] = false;
        x_plan.source_index[11] = 10;

        let mut y_plan = AxisPlan::with_len(height);
        for y in 0..height {
            if y % 4 == 0 {
                y_plan.needs_pixels[y] = true;
            } else {
                y_plan.needs_pixels[y] = false;
                y_plan.source_index[y] = y - 1;
            }
        }

        let mut spans = Vec::new();
        build_horizontal_copy_spans(&x_plan, &mut spans);

        let mut fast = vec![0xDEAD_BEEF; width * height];
        copy_reused_pixels(width, &prev, &mut fast, &y_plan, &spans, 1);

        for y in 0..height {
            if y_plan.needs_pixels[y] {
                continue;
            }
            for x in 0..width {
                if x_plan.needs_pixels[x] {
                    continue;
                }
                let expected = prev[y_plan.source_index[y] * width + x_plan.source_index[x]];
                assert_eq!(fast[y * width + x], expected, "mismatch at ({x}, {y})");
            }
        }
    }

    #[test]
    fn perturbation_engine_renders_deep_zoom_1e40_and_1e160() {
        let palette = TrueColorPalette::xaos_default();
        let mut engine = ZoomEngine::new(
            120,
            90,
            MandelbrotConfig {
                max_iterations: 1500,
                bailout_radius_sq: 4.0,
                use_periodicity: false,
            },
            palette,
        );

        let cx_base = -0.7436438870371587;
        let cy_base = 0.13182590420531197;

        for span in [1e-40_f64, 1e-160_f64] {
            let frac = BigFixed::required_frac_limbs(span);
            let mut vp = Viewport::at_high_precision(
                BigFixed::from_f64(cx_base, frac),
                BigFixed::from_f64(cy_base, frac),
                span,
            );
            engine.invalidate();
            let s0 = engine.render_frame(vp.complex_rect(120, 90), None);
            assert!(s0.used_perturbation);
            assert!(s0.ref_orbit_len > 1);

            vp.zoom_toward_offset(0.0, 0.0, 0.97);
            let s1 = engine.render_frame(vp.complex_rect(120, 90), None);
            assert!(s1.used_perturbation);
            assert!(s1.reuse_percent() > 70.0, "span={span:e} reuse={:.1}%", s1.reuse_percent());
        }
    }

    #[test]
    fn interrupted_render_and_gap_fill_leave_no_dirty_slots() {
        let palette = TrueColorPalette::xaos_default();
        let mut engine = ZoomEngine::new(200, 150, MandelbrotConfig::default(), palette);
        let mut viewport = Viewport::mandelbrot_default();

        let rect0 = viewport.complex_rect(200, 150);
        engine.render_frame(rect0, None);

        viewport.zoom_toward(-0.75, 0.0, 0.8);
        let rect1 = viewport.complex_rect(200, 150);
        let stats = engine.render_frame(rect1, Some(Duration::ZERO));
        assert!(stats.incomplete);
        assert!(engine.x_plan().needs_pixels.iter().all(|&d| !d));
        assert!(engine.y_plan().needs_pixels.iter().all(|&d| !d));
        for w in engine.x_plan().coords.windows(2) {
            assert!(w[0] <= w[1]);
        }
        for w in engine.y_plan().coords.windows(2) {
            assert!(w[0] <= w[1]);
        }
    }

    #[test]
    #[ignore] // Run explicitly with `cargo test --release -- --ignored --nocapture`
    fn benchmark_800x600_zoom_and_perturbation() {
        let palette = TrueColorPalette::xaos_default();
        let mut engine = ZoomEngine::new(800, 600, MandelbrotConfig::default(), palette);
        let mut viewport = Viewport::mandelbrot_default();

        // 1. Initial frame (boundary tracing + SIMD + symmetry)
        let t0 = Instant::now();
        let init_stats = engine.render_frame(viewport.complex_rect(800, 600), None);
        println!(
            "Initial 800x600 frame: {:.2} ms (btrace={}, eval={}, filled={}, mirrored={} rows, guess {:.1}%)",
            t0.elapsed().as_secs_f64() * 1000.0,
            init_stats.used_btrace,
            init_stats.pixels_evaluated,
            init_stats.pixels_solid_guessed,
            init_stats.rows_mirrored,
            init_stats.solid_guess_percent()
        );

        let focus_x = -0.743643887037151;
        let focus_y = 0.13182590420533;

        // 2. Zoom-in (60 frames)
        let mut total_in = Duration::ZERO;
        let mut reuse_in = 0.0;
        let mut guess_in = 0.0;
        for _ in 0..60 {
            viewport.zoom_toward(focus_x, focus_y, 0.976);
            let t = Instant::now();
            let s = engine.render_frame(viewport.complex_rect(800, 600), None);
            total_in += t.elapsed();
            reuse_in += s.reuse_percent();
            guess_in += s.solid_guess_percent();
        }
        println!(
            "Zoom-in  (60 frames): avg {:.2} ms/frame, reuse {:.1}%, solid guess {:.1}%",
            total_in.as_secs_f64() * 1000.0 / 60.0,
            reuse_in / 60.0,
            guess_in / 60.0
        );

        // 3. Zoom-out (60 frames, with keyframe cache)
        let mut total_out = Duration::ZERO;
        let mut reuse_out = 0.0;
        let mut guess_out = 0.0;
        let mut kf_hits = 0usize;
        for _ in 0..60 {
            viewport.zoom_toward(focus_x, focus_y, 1.024);
            let t = Instant::now();
            let s = engine.render_frame(viewport.complex_rect(800, 600), None);
            total_out += t.elapsed();
            reuse_out += s.reuse_percent();
            guess_out += s.solid_guess_percent();
            if s.used_keyframe_cache {
                kf_hits += 1;
            }
        }
        println!(
            "Zoom-out (60 frames): avg {:.2} ms/frame, reuse {:.1}%, solid guess {:.1}%, keyframe hits={}",
            total_out.as_secs_f64() * 1000.0 / 60.0,
            reuse_out / 60.0,
            guess_out / 60.0,
            kf_hits
        );

        // 4. Deep perturbation zoom-in across e25x, e40x, e50x, and e160x
        for (span, max_iter) in [
            (2.5e-25_f64, 6000u32),
            (1e-40_f64, 2500u32),
            (2.5e-50_f64, 13000u32),
            (1e-160_f64, 3500u32),
        ] {
            let frac = BigFixed::required_frac_limbs(span);
            let mut deep_vp = Viewport::at_high_precision(
                BigFixed::from_f64(-0.7436438870371587, frac),
                BigFixed::from_f64(0.13182590420531197, frac),
                span,
            );
            engine.set_max_iterations(max_iter);
            engine.invalidate();
            let t_init = Instant::now();
            let s_init = engine.render_frame(deep_vp.complex_rect(800, 600), None);
            let init_ms = t_init.elapsed().as_secs_f64() * 1000.0;
            let bla_levels = engine
                .cached_orbit
                .as_ref()
                .map_or(0, |o| o.bla.num_levels());

            let mut total_deep = Duration::ZERO;
            let mut reuse_deep = 0.0;
            let mut guess_deep = 0.0;
            for _ in 0..30 {
                deep_vp.zoom_toward_offset(0.0, 0.0, 0.976);
                let t = Instant::now();
                let s = engine.render_frame(deep_vp.complex_rect(800, 600), None);
                total_deep += t.elapsed();
                reuse_deep += s.reuse_percent();
                guess_deep += s.solid_guess_percent();
            }
            println!(
                "Deep PERT span={span:.1e} (max_iter={max_iter}, orbit={}, bla_lvls={bla_levels}): init {:.2} ms, zoom avg {:.2} ms/frame, reuse {:.1}%, guess {:.1}%",
                s_init.ref_orbit_len,
                init_ms,
                total_deep.as_secs_f64() * 1000.0 / 30.0,
                reuse_deep / 30.0,
                guess_deep / 30.0
            );
        }
    }

    #[test]
    fn smooth_max_iterations_increase_preserves_reuse_and_refines_interior() {
        let width = 160;
        let height = 120;
        let palette = TrueColorPalette::xaos_default();
        let initial_config = MandelbrotConfig {
            max_iterations: 60,
            bailout_radius_sq: 4.0,
            use_periodicity: false,
        };
        let mut engine = ZoomEngine::new(width, height, initial_config, palette.clone());
        let mut viewport = Viewport::at_high_precision(
            BigFixed::from_f64(-0.745, 4),
            BigFixed::from_f64(0.11, 4),
            0.05,
        );

        let rect0 = viewport.complex_rect(width, height);
        let s0 = engine.render_frame(rect0, None);
        assert!(!s0.incomplete);

        // Smoothly raise max_iterations from 60 -> 300 while zooming in with a 20 ms budget.
        engine.update_max_iterations_smooth(300);
        viewport.zoom_toward_offset(0.0, 0.0, 0.976);
        let rect1 = viewport.complex_rect(width, height);
        let s1 = engine.render_frame(rect1.clone(), Some(Duration::from_millis(20)));

        assert!(!s1.incomplete, "expected smooth refinement without timeout");
        assert!(!s1.used_btrace, "smooth update must not trigger a full reset");
        assert!(
            s1.reuse_percent() > 75.0,
            "expected high pixel reuse on smooth iteration increase, got {:.1}%",
            s1.reuse_percent()
        );

        // Pump subsequent frames until time-sliced interior refinement completes (matching GUI).
        while engine.has_pending_work() {
            let s = engine.render_frame(rect1.clone(), Some(Duration::from_millis(20)));
            assert!(!s.incomplete);
            assert!(!s.used_btrace);
        }

        // Verify pixels resolved in the frame match direct evaluation at max_iterations = 300
        // and that at least some previously-interior pixels newly escaped.
        let eval_60 = MandelbrotEvaluator::new(initial_config, 0.0, &palette);
        let eval_300 = MandelbrotEvaluator::new(
            MandelbrotConfig {
                max_iterations: 300,
                bailout_radius_sq: 4.0,
                use_periodicity: false,
            },
            0.0,
            &palette,
        );
        let origin_x = rect1.origin_x.to_f64();
        let origin_y = rect1.origin_y.to_f64();
        let interior = palette.interior();
        let mut newly_escaped = 0usize;
        let mut exterior_mismatches = 0usize;

        for y in 0..height {
            let cy = origin_y + engine.y_plan().coords[y];
            for x in 0..width {
                let cx = origin_x + engine.x_plan().coords[x];
                let got = engine.pixels()[y * width + x];
                let at_60 = eval_60.evaluate_pixel(cx, cy, false);
                let at_300 = eval_300.evaluate_pixel(cx, cy, false);
                if at_60 == interior && at_300 != interior {
                    assert_eq!(
                        got, at_300,
                        "newly escaping pixel at ({x}, {y}) was not refined"
                    );
                    newly_escaped += 1;
                } else if got != at_300 {
                    exterior_mismatches += 1;
                }
            }
        }
        assert!(
            exterior_mismatches <= 5,
            "too many exterior mismatches: {exterior_mismatches}"
        );
        assert!(
            newly_escaped > 0,
            "test viewport should contain pixels escaping between 60 and 300 iterations"
        );
    }

    #[test]
    fn deep_zoom_past_3e12x_matches_bigfixed_ground_truth() {
        use crate::mandelbrot::evaluate_bigfixed;

        let width = 84;
        let height = 63;
        let palette = TrueColorPalette::xaos_default();
        let max_iter = 1200;
        let config = MandelbrotConfig {
            max_iterations: max_iter,
            bailout_radius_sq: 4.0,
            use_periodicity: false,
        };
        let mut engine = ZoomEngine::new(width, height, config, palette.clone());

        // An exterior spiral coordinate near Seahorse Valley where the center itself
        // escapes well before max_iter, stressing deep-zoom orbit probing and exhaustion recovery.
        let cx_base = -0.7436438870371587;
        let cy_base = 0.13182590420531197;

        for span in [5e-13_f64, 1e-25_f64] {
            let frac = BigFixed::required_frac_limbs(span);
            let mut vp = Viewport::at_high_precision(
                BigFixed::from_f64(cx_base, frac),
                BigFixed::from_f64(cy_base, frac),
                span,
            );
            engine.invalidate();
            let s0 = engine.render_frame(vp.complex_rect(width, height), None);
            assert!(s0.used_perturbation);

            vp.zoom_toward_offset(0.0, 0.0, 0.96);
            let rect1 = vp.complex_rect(width, height);
            let s1 = engine.render_frame(rect1.clone(), Some(Duration::from_millis(200)));
            assert!(s1.used_perturbation);
            assert!(!s1.incomplete);

            // Compare a 7x7 sample grid directly against arbitrary-precision BigFixed ground truth.
            let mut mismatches = 0usize;
            for gy in 0..7 {
                let y = 4 + gy * ((height - 8) / 6);
                let cy = rect1.origin_y.add_f64(engine.y_plan().coords[y]);
                for gx in 0..7 {
                    let x = 4 + gx * ((width - 8) / 6);
                    let cx = rect1.origin_x.add_f64(engine.x_plan().coords[x]);
                    let expected = evaluate_bigfixed(&cx, &cy, max_iter, 4.0, &palette);
                    let got = engine.pixels()[y * width + x];
                    if got != expected {
                        mismatches += 1;
                    }
                }
            }
            assert_eq!(
                mismatches, 0,
                "span={span:e}: {mismatches}/49 pixels mismatched BigFixed ground truth"
            );
        }
    }

    #[test]
    fn continuous_zoom_to_1e35x_matches_bigfixed_ground_truth() {
        use crate::mandelbrot::evaluate_bigfixed;

        let width = 84;
        let height = 63;
        let palette = TrueColorPalette::xaos_default();
        let target_x_str = -0.7436438870371587_f64;
        let target_y_str = 0.13182590420531197_f64;
        let mut vp = Viewport::mandelbrot_default();
        let mut engine = ZoomEngine::new(
            width,
            height,
            MandelbrotConfig {
                max_iterations: 1000,
                bailout_radius_sq: 4.0,
                use_periodicity: true,
            },
            palette.clone(),
        );

        let mut checked_1e30 = false;
        while vp.zoom_factor() < 1e35 {
            let adaptive = vp.adaptive_max_iterations(1000, 12_000);
            engine.update_max_iterations_smooth(adaptive);
            let rect = vp.complex_rect(width, height);
            let _ = engine.render_frame(rect.clone(), None);

            if !checked_1e30 && vp.zoom_factor() >= 1e30 {
                checked_1e30 = true;
                let max_iter = engine.config.max_iterations;
                let mut mismatches = 0usize;
                for gy in 0..5 {
                    let y = 6 + gy * ((height - 12) / 4);
                    let cy = rect.origin_y.add_f64(engine.y_plan().coords[y]);
                    for gx in 0..5 {
                        let x = 6 + gx * ((width - 12) / 4);
                        let cx = rect.origin_x.add_f64(engine.x_plan().coords[x]);
                        let expected = evaluate_bigfixed(&cx, &cy, max_iter, 4.0, &palette);
                        let got = engine.pixels()[y * width + x];
                        if got != expected {
                            mismatches += 1;
                        }
                    }
                }
                assert_eq!(
                    mismatches, 0,
                    "at zoom {:.2e}x: {mismatches}/25 pixels mismatched BigFixed ground truth",
                    vp.zoom_factor()
                );
            }

            let dx = target_x_str - vp.center_x.to_f64();
            let dy = target_y_str - vp.center_y.to_f64();
            vp.zoom_toward_offset(dx, dy, 0.72);
        }

        assert!(checked_1e30, "never crossed 1e30x zoom");
        assert!(vp.zoom_factor() >= 1e35, "expected to reach 1e35x zoom");
    }
}
