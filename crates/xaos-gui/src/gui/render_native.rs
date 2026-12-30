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

//! Native render-thread scheduling.
use super::super::frame_pace::FramePace;
use super::*;
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::sync::atomic::AtomicU32;
use std::sync::{Condvar, Mutex, OnceLock};
use std::thread::{self, JoinHandle};

/// The time between two pictures on a common display, until the real one is known.
const USUAL_REFRESH: Duration = Duration::from_micros(16_667);
const INTERACTIVE_SETTLE_DELAY: Duration = Duration::from_millis(45);
/// A zoom step that comes this long after the last one starts a new zoom.
const ZOOM_PAUSE: Duration = Duration::from_millis(250);
const BLUR_FRAME_DELAY: Duration = Duration::from_millis(16);
/// How long after a zoom step the render thread stays awake at least, see [`stay_awake`].
const AWAKE_AFTER_STEP: Duration = Duration::from_millis(60);

/// Background worker owning a [`ZoomEngine`] and producing double-buffered RGBA frames.
pub struct RenderWorker {
    pending: Arc<(Mutex<Option<RenderRequest>>, Condvar)>,
    completed: Arc<Mutex<Option<CompletedFrame>>>,
    recycle_buf: Arc<Mutex<Option<ColorImage>>>,
    cancel_flag: Arc<AtomicBool>,
    zoom_waiting: Arc<AtomicBool>,
    /// Set while any request waits.
    request_waiting: Arc<AtomicBool>,
    display: Arc<DisplayPace>,
    shutdown: Arc<AtomicBool>,
    handle: Option<JoinHandle<()>>,
}

/// What the interface and the render thread tell each other about the rate of new pictures.
struct DisplayPace {
    refresh_us: AtomicU32,
    refreshes: AtomicU32,
    /// Set when showing the pictures takes too long for the current rate.
    late: AtomicBool,
    /// The preferences for zooms, see [`RenderWorker::set_zoom_preferences`].
    stay_awake: AtomicBool,
    fewest_refreshes: AtomicU32,
}

/// Waits for the next request without sleeping, for at most `limit`.
///
/// A zoom works in short bursts. On a Core i5-8400 with Linux, the clock often fell to 800 MHz in
/// between, which made frames take twice as long. `./dev bench clock` shows whether that happens
/// on other systems too.
fn stay_awake(limit: Duration, request_waiting: &AtomicBool, shutdown: &AtomicBool) {
    let start = Instant::now();
    while start.elapsed() < limit
        && !request_waiting.load(Ordering::Acquire)
        && !shutdown.load(Ordering::Acquire)
    {
        std::hint::spin_loop();
    }
}

fn stays_awake(display: &DisplayPace) -> bool {
    #[cfg(test)]
    if let Some(forced) = *clock_probe::STAYS_AWAKE.lock().unwrap() {
        return forced;
    }
    display.stay_awake.load(Ordering::Relaxed)
}

impl RenderWorker {
    /// Whether this computer has enough cores for a render thread that stays awake. One of few is
    /// needed for the interface.
    pub fn can_stay_awake() -> bool {
        static ENOUGH: OnceLock<bool> = OnceLock::new();
        *ENOUGH.get_or_init(|| thread::available_parallelism().is_ok_and(|n| n.get() >= 4))
    }

    /// Sets whether the render thread stays awake between the frames of a zoom, and for how many
    /// refreshes of the display each picture stays at least. A change takes effect in the next
    /// frame.
    pub fn set_zoom_preferences(&self, stay_awake: bool, fewest_refreshes: u32) {
        let stay_awake = stay_awake && Self::can_stay_awake();
        self.display.stay_awake.store(stay_awake, Ordering::Relaxed);
        (self.display.fewest_refreshes).store(fewest_refreshes.max(1), Ordering::Relaxed);
    }

    /// Tells the worker the time between two refreshes of the display, and whether showing the
    /// pictures takes too long. Returns for how many refreshes a picture of a moving view should
    /// stay.
    pub fn sync_to_display(&self, refresh: Duration, late: bool) -> u32 {
        if late {
            self.display.late.store(true, Ordering::Relaxed);
        }
        let micros = refresh.as_micros().clamp(1_000, 100_000) as u32;
        self.display.refresh_us.store(micros, Ordering::Relaxed);
        self.display.refreshes.load(Ordering::Relaxed)
    }

    /// Spawns a dedicated render thread. `on_frame_ready` is invoked after each
    /// completed frame (typically calling `egui::Context::request_repaint()`).
    pub fn spawn(
        initial_width: usize,
        initial_height: usize,
        on_frame_ready: Arc<dyn Fn() + Send + Sync>,
    ) -> Self {
        let pending = Arc::new((Mutex::new(None::<RenderRequest>), Condvar::new()));
        let completed = Arc::new(Mutex::new(None::<CompletedFrame>));
        let recycle_buf = Arc::new(Mutex::new(None::<ColorImage>));
        let cancel_flag = Arc::new(AtomicBool::new(false));
        let zoom_waiting = Arc::new(AtomicBool::new(false));
        let request_waiting = Arc::new(AtomicBool::new(false));
        let shutdown = Arc::new(AtomicBool::new(false));
        let display = Arc::new(DisplayPace {
            refresh_us: AtomicU32::new(USUAL_REFRESH.as_micros() as u32),
            refreshes: AtomicU32::new(1),
            late: AtomicBool::new(false),
            stay_awake: AtomicBool::new(false),
            fewest_refreshes: AtomicU32::new(1),
        });

        let display_t = Arc::clone(&display);
        let pending_t = Arc::clone(&pending);
        let completed_t = Arc::clone(&completed);
        let recycle_t = Arc::clone(&recycle_buf);
        let cancel_t = Arc::clone(&cancel_flag);
        let zoom_waiting_t = Arc::clone(&zoom_waiting);
        let request_waiting_t = Arc::clone(&request_waiting);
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
                    zoom_waiting_t,
                    request_waiting_t,
                    display_t,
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
            zoom_waiting,
            request_waiting,
            display,
            shutdown,
            handle: Some(handle),
        }
    }

    /// Requests cooperative mid-frame cancellation of any in-flight render pass.
    pub fn interrupt(&self) {
        self.cancel_flag.store(true, Ordering::Release);
        self.zoom_waiting.store(true, Ordering::Release);
    }

    /// Submits a render request, cancelling an in-flight pass only on hard invalidation
    /// (`req.invalidate == true`) so smooth zoom streams never starve themselves. A zoom step also
    /// stops the antialiasing or redrawing of a finished picture, which would keep it waiting.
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
        if req.invalidate || req.interactive {
            self.zoom_waiting.store(true, Ordering::Release);
        }
        self.request_waiting.store(true, Ordering::Release);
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
    pub fn recycle_rgba(&self, buf: ColorImage) {
        let mut slot = self.recycle_buf.lock().unwrap_or_else(|e| e.into_inner());
        *slot = Some(buf);
    }
}

impl Drop for RenderWorker {
    fn drop(&mut self) {
        self.interrupt();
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
    recycle_buf: Arc<Mutex<Option<ColorImage>>>,
    cancel_flag: Arc<AtomicBool>,
    zoom_waiting: Arc<AtomicBool>,
    request_waiting: Arc<AtomicBool>,
    display: Arc<DisplayPace>,
    shutdown: Arc<AtomicBool>,
    on_frame_ready: Arc<dyn Fn() + Send + Sync>,
) {
    let new_renderer = |width, height| {
        let mut renderer = RenderState::new(width, height);
        renderer.set_zoom_waiting(Arc::clone(&zoom_waiting));
        renderer
    };
    let mut renderer = new_renderer(init_w, init_h);
    let mut continue_req: Option<(RenderRequest, Duration)> = None;
    let mut starting_over = false;
    let mut pace = FramePace::new();
    let mut last_step: Option<Instant> = None;
    let mut last_size = (init_w, init_h);

    loop {
        if shutdown.load(Ordering::Acquire) {
            break;
        }
        let refresh = f64::from(display.refresh_us.load(Ordering::Relaxed)) * 1e-6;
        if let Some(last) = last_step.filter(|_| stays_awake(&display)) {
            let start = Instant::now();
            let limit = AWAKE_AFTER_STEP
                .max(pace.next_step_within(refresh))
                .saturating_sub(last.elapsed());
            let delay = continue_req.as_mut().map(|(_, delay)| delay);
            stay_awake(
                delay.as_ref().map_or(limit, |delay| limit.min(**delay)),
                &request_waiting,
                &shutdown,
            );
            if let Some(delay) = delay {
                *delay = delay.saturating_sub(start.elapsed());
            }
        }

        // `continues` tells that the frame goes on with an earlier one.
        let (mut req, continues) = {
            let (lock, cvar) = &*pending;
            let mut slot = lock.lock().unwrap_or_else(|e| e.into_inner());
            loop {
                if shutdown.load(Ordering::Acquire) {
                    return;
                }
                if let Some(next) = slot.take() {
                    continue_req = None;
                    cancel_flag.store(false, Ordering::Release);
                    zoom_waiting.store(false, Ordering::Release);
                    request_waiting.store(false, Ordering::Release);
                    break (next, false);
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
                            zoom_waiting.store(false, Ordering::Release);
                            request_waiting.store(false, Ordering::Release);
                            break (next, false);
                        }
                    }
                    cancel_flag.store(false, Ordering::Release);
                    zoom_waiting.store(false, Ordering::Release);
                    request_waiting.store(false, Ordering::Release);
                    break (refine, true);
                }
                slot = cvar.wait(slot).unwrap_or_else(|e| e.into_inner());
            }
        };

        let rgba = recycle_buf
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .take()
            .unwrap_or_default();
        req.invalidate |= std::mem::take(&mut starting_over);
        let refresh = f64::from(display.refresh_us.load(Ordering::Relaxed)) * 1e-6;
        if std::mem::replace(&mut last_size, (req.width, req.height)) != last_size {
            pace.forget_display();
        }
        if req.interactive && !continues {
            pace.set_fewest_refreshes(display.fewest_refreshes.load(Ordering::Relaxed));
            if last_step.is_some_and(|last| last.elapsed() > ZOOM_PAUSE) {
                pace.start_zoom();
            }
            display.refreshes.store(pace.refreshes(), Ordering::Relaxed);
            last_step = Some(Instant::now());
        }
        let budget = req.interactive.then(|| {
            if continues {
                CONTINUED_SLICE
            } else {
                pace.budget(refresh)
            }
        });
        renderer.set_continues(continues.then_some(&request_waiting));
        #[cfg(test)]
        if req.interactive && clock_probe::STAYS_AWAKE.lock().unwrap().is_some() {
            clock_probe::sample();
        }
        let started = Instant::now();
        let rendered = catch_unwind(AssertUnwindSafe(|| {
            renderer.render(&req, budget, &cancel_flag, rgba, false)
        }));
        let RenderedFrame {
            mut frame,
            needs_immediate_refine,
        } = match rendered {
            Ok(rendered) => rendered,
            Err(panic) => {
                // The buffers may be half written, so start with new ones. Report the frame as
                // ended without repeating it, because it would probably panic again.
                renderer = new_renderer(req.width.max(1), req.height.max(1));
                starting_over = true;
                let error = panic
                    .downcast_ref::<String>()
                    .map(String::as_str)
                    .or_else(|| panic.downcast_ref::<&str>().copied())
                    .unwrap_or("unknown error");
                let failed = CompletedFrame::interrupted(&req, Some(error.to_string()));
                *completed.lock().unwrap_or_else(|e| e.into_inner()) = Some(failed);
                on_frame_ready();
                continue;
            }
        };
        let stats = frame.stats;
        if let Some(budget) = budget.filter(|_| !frame.interrupted && !continues) {
            let total = started.elapsed().as_secs_f64();
            pace.record(refresh, total, budget.as_secs_f64(), stats.incomplete);
            if display.late.swap(false, Ordering::Relaxed) {
                pace.display_is_late(refresh);
            }
            display.refreshes.store(pace.refreshes(), Ordering::Relaxed);
        }
        if frame.interrupted {
            let (lock, _) = &*pending;
            let slot = lock.lock().unwrap_or_else(|e| e.into_inner());
            if slot.is_some() || shutdown.load(Ordering::Acquire) {
                *recycle_buf.lock().unwrap_or_else(|e| e.into_inner()) = Some(frame.rgba);
                continue;
            }
            // Keep the native cancellation contract: interrupted frames are not uploaded.
            frame.rgba = ColorImage::default();
        }
        let blur_pending = frame.has_pending_work && !needs_immediate_refine;
        let frame_interrupted = frame.interrupted;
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
        if !frame_interrupted && (needs_immediate_refine || blur_pending) {
            let was_interactive = req.interactive;
            let mut next = req;
            next.invalidate = false;
            next.iter_biased_down = false;
            next.iter_limit_changed = false;
            if stats.incomplete {
                // Keep refining incomplete frames in budgeted slices so the UI
                // stays responsive instead of blocking on a full unbudgeted pass.
                next.interactive = true;
                // A zoom that goes on sends its next step soon, which must not wait for this.
                let delay = if was_interactive && !continues {
                    pace.next_step_within(refresh)
                        .saturating_sub(started.elapsed())
                } else {
                    Duration::ZERO
                };
                continue_req = Some((next, delay));
            } else if needs_immediate_refine {
                next.interactive = false;
                let delay = if was_interactive {
                    // Give the UI thread one-to-two vsync ticks to submit the next zoom frame
                    // before launching an unbudgeted settled refinement pass.
                    INTERACTIVE_SETTLE_DELAY.max(pace.next_step_within(refresh))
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

/// For `./dev bench clock`, which compares both ways of waiting on any system.
#[cfg(test)]
pub(in crate::gui) mod clock_probe {
    use super::*;

    pub static STAYS_AWAKE: Mutex<Option<bool>> = Mutex::new(None);
    /// The clock at the start of each frame of a zoom, in GHz.
    pub static CLOCKS: Mutex<Vec<f64>> = Mutex::new(Vec::new());

    /// Finds the clock from the time of steps that wait for each other. A multiplication takes 3
    /// cycles and an exclusive or 1 on common processors.
    pub fn sample() {
        const STEPS: u32 = 5_000;
        let factor = std::hint::black_box(0x9E37_79B9_7F4A_7C15_u64);
        let start = Instant::now();
        let mut x = factor;
        for _ in 0..STEPS {
            x = x.wrapping_mul(factor) ^ 0x55;
        }
        std::hint::black_box(x);
        let ghz = f64::from(STEPS * 4) / start.elapsed().as_nanos() as f64;
        CLOCKS.lock().unwrap().push(ghz);
    }
}
