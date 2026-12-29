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

//! Cooperative rendering on the browser animation loop, without threads or atomics waits.

use super::*;
use std::cell::RefCell;

const FRAME_BUDGET: Duration = Duration::from_millis(12);

struct BrowserState {
    renderer: RenderState,
    pending: Option<RenderRequest>,
    continuation: Option<RenderRequest>,
    continuation_incomplete: bool,
    recycled: ColorImage,
    interrupted: Option<RenderRequest>,
}

/// Same mailbox interface as the desktop renderer, advanced once per UI frame.
pub struct RenderWorker {
    state: RefCell<BrowserState>,
    on_frame_ready: Arc<dyn Fn() + Send + Sync>,
    frame_budget: Duration,
}

impl RenderWorker {
    pub fn spawn(width: usize, height: usize, on_frame_ready: Arc<dyn Fn() + Send + Sync>) -> Self {
        Self {
            state: RefCell::new(BrowserState {
                renderer: RenderState::new(width.max(1), height.max(1)),
                pending: None,
                continuation: None,
                continuation_incomplete: false,
                recycled: ColorImage::default(),
                interrupted: None,
            }),
            on_frame_ready,
            frame_budget: FRAME_BUDGET,
        }
    }

    pub fn submit(&self, mut request: RenderRequest) {
        let mut state = self.state.borrow_mut();
        if let Some(previous) = state.pending.take() {
            request.invalidate |= previous.invalidate;
            request.iter_biased_down |= previous.iter_biased_down;
            request.iter_limit_changed |= previous.iter_limit_changed;
        }
        let hard_change = request.invalidate
            || request.iter_limit_changed
            || state.continuation.as_ref().is_some_and(|active| {
                (active.width, active.height) != (request.width, request.height)
            });
        if hard_change || !state.continuation_incomplete {
            state.continuation = None;
            state.continuation_incomplete = false;
        }
        state.pending = Some(request);
        state.interrupted = None;
        drop(state);
        (self.on_frame_ready)();
    }

    pub fn interrupt(&self) {
        let mut state = self.state.borrow_mut();
        state.interrupted = state.pending.take().or_else(|| state.continuation.take());
        state.continuation = None;
        state.continuation_incomplete = false;
        drop(state);
        (self.on_frame_ready)();
    }

    pub fn take_latest_frame(&self) -> Option<CompletedFrame> {
        let mut state = self.state.borrow_mut();
        if let Some(request) = state.interrupted.take() {
            return Some(CompletedFrame::interrupted(&request, None));
        }
        // Finish a time-sliced frame before accepting another soft camera update.
        // The latest camera request remains coalesced in `pending` meanwhile.
        let mut request = if state.continuation_incomplete {
            state.continuation.take().or_else(|| state.pending.take())
        } else {
            state.pending.take().or_else(|| state.continuation.take())
        }?;
        state.continuation_incomplete = false;
        let rgba = std::mem::take(&mut state.recycled);
        let cancel = AtomicBool::new(false);
        let rendered =
            state
                .renderer
                .render(&request, Some(self.frame_budget), &cancel, rgba, true);
        if rendered.frame.has_pending_work {
            request.invalidate = false;
            request.iter_biased_down = false;
            request.iter_limit_changed = false;
            // Interactive passes use dynamic resolution; idle passes restore full detail.
            request.interactive &=
                rendered.frame.stats.incomplete && rendered.needs_immediate_refine;
            state.continuation = Some(request);
            state.continuation_incomplete = rendered.frame.stats.incomplete;
        }
        let mut frame = rendered.frame;
        frame.has_pending_work |= state.pending.is_some();
        drop(state);
        if frame.has_pending_work {
            (self.on_frame_ready)();
        }
        Some(frame)
    }

    /// A browser calculates in the time between two pictures, so there is nothing to adjust.
    #[cfg(target_arch = "wasm32")]
    pub fn sync_to_display(&self, _refresh: std::time::Duration, _late: bool) -> u32 {
        1
    }

    pub fn recycle_rgba(&self, rgba: ColorImage) {
        self.state.borrow_mut().recycled = rgba;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn request(generation: u64) -> RenderRequest {
        RenderRequest {
            generation,
            width: 48,
            height: 36,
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
        }
    }

    #[test]
    fn browser_mailbox_coalesces_repaints_settles_and_recycles() {
        use std::sync::atomic::AtomicUsize;
        let repaints = Arc::new(AtomicUsize::new(0));
        let counter = Arc::clone(&repaints);
        let worker = RenderWorker::spawn(
            48,
            36,
            Arc::new(move || {
                counter.fetch_add(1, Ordering::Relaxed);
            }),
        );
        worker.submit(request(1));
        let mut newer = request(2);
        newer.invalidate = false;
        worker.submit(newer);
        assert!(worker.state.borrow().pending.as_ref().unwrap().invalidate);
        let mut settled = false;
        for _ in 0..100 {
            let frame = worker.take_latest_frame().expect("scheduled frame");
            assert_eq!(frame.generation, 2);
            if frame.rgba.as_raw().is_empty() {
                assert!(frame.stats.incomplete && frame.has_pending_work);
            } else {
                assert_eq!(frame.rgba.as_raw().len(), 48 * 36 * 4);
                assert!(frame
                    .rgba
                    .as_raw()
                    .as_chunks::<4>()
                    .0
                    .iter()
                    .all(|pixel| pixel[3] == 255));
            }
            settled = !frame.has_pending_work;
            worker.recycle_rgba(frame.rgba);
            if settled {
                break;
            }
        }
        assert!(settled);
        assert!(worker.take_latest_frame().is_none());
        assert!(repaints.load(Ordering::Relaxed) >= 2);
        worker.submit(request(3));
        worker.interrupt();
        let interrupted = worker.take_latest_frame().unwrap();
        assert!(interrupted.interrupted);
        assert!(!interrupted.has_pending_work);
        assert!(worker.take_latest_frame().is_none());
        worker.submit(request(4));
        assert_eq!(worker.take_latest_frame().unwrap().generation, 4);
    }
    #[test]
    fn slow_browser_reset_finishes_while_new_zoom_requests_arrive() {
        use std::sync::atomic::AtomicUsize;
        let repaints = Arc::new(AtomicUsize::new(0));
        let counter = Arc::clone(&repaints);
        let mut worker = RenderWorker::spawn(
            64,
            96,
            Arc::new(move || {
                counter.fetch_add(1, Ordering::Relaxed);
            }),
        );
        worker.frame_budget = Duration::ZERO;
        let mut initial = request(1);
        initial.width = 64;
        initial.height = 96;
        initial.interactive = false;
        worker.submit(initial.clone());
        let first = worker.take_latest_frame().unwrap();
        assert!(first.stats.incomplete);
        let mut completed = None;
        for generation in 2..10 {
            let mut next = initial.clone();
            next.generation = generation;
            next.invalidate = false;
            next.viewport.span_x *= 0.95_f64.powi(generation as i32);
            next.viewport.span_y *= 0.95_f64.powi(generation as i32);
            worker.submit(next);
            let before = repaints.load(Ordering::Relaxed);
            let frame = worker.take_latest_frame().unwrap();
            if !frame.stats.incomplete {
                assert!(
                    frame.has_pending_work,
                    "queued camera update must keep rendering alive"
                );
                assert!(repaints.load(Ordering::Relaxed) > before);
                completed = Some(frame);
                break;
            }
        }
        let completed = completed.expect("zoom updates starved the active frame");
        assert_eq!(completed.generation, 1);
        assert_eq!(completed.rgba.as_raw().len(), 64 * 96 * 4);
        assert!(worker.state.borrow().pending.as_ref().unwrap().generation > 1);
        let newest_generation = worker.state.borrow().pending.as_ref().unwrap().generation;
        assert_eq!(
            worker.take_latest_frame().unwrap().generation,
            newest_generation
        );
    }

    #[test]
    fn slow_browser_resets_do_not_publish_top_only_images() {
        let mut worker = RenderWorker::spawn(64, 96, Arc::new(|| {}));
        worker.frame_budget = Duration::ZERO;
        let mut req = request(1);
        req.width = 64;
        req.height = 96;
        req.interactive = false;
        req.filters.edge.enabled = true;
        worker.submit(req);
        let first = worker.take_latest_frame().unwrap();
        assert!(first.stats.incomplete);
        assert!(
            first.rgba.as_raw().is_empty(),
            "an incomplete reset replaced the visible image"
        );
        for _ in 0..10 {
            let frame = worker.take_latest_frame().unwrap();
            if !frame.stats.incomplete {
                assert_eq!(frame.rgba.as_raw().len(), 64 * 96 * 4);
                return;
            }
            assert!(frame.rgba.as_raw().is_empty());
        }
        panic!("reset never completed");
    }

    #[test]
    fn slow_browser_reset_keeps_its_dynamic_resolution_mapping_until_complete() {
        let mut worker = RenderWorker::spawn(64, 256, Arc::new(|| {}));
        worker.frame_budget = Duration::ZERO;
        let mut req = request(1);
        req.width = 64;
        req.height = 256;
        req.filters.dynamic_res.enabled = true;
        worker.state.borrow_mut().renderer.ema_frame_ms = 100.0;
        worker.submit(req);
        let first = worker.take_latest_frame().unwrap();
        assert!(first.stats.incomplete);
        let render_size = {
            let state = worker.state.borrow();
            (
                state.renderer.engine.width(),
                state.renderer.engine.height(),
            )
        };
        for _ in 0..20 {
            // Sustained load must not change dimensions halfway through a reset.
            worker.state.borrow_mut().renderer.ema_frame_ms = 100.0;
            let frame = worker.take_latest_frame().unwrap();
            let state = worker.state.borrow();
            assert_eq!(
                (
                    state.renderer.engine.width(),
                    state.renderer.engine.height()
                ),
                render_size
            );
            if !frame.stats.incomplete {
                assert_eq!(frame.rgba.as_raw().len(), 64 * 256 * 4);
                return;
            }
        }
        panic!("dynamic resolution kept restarting the reset");
    }

    #[test]
    fn slow_browser_reset_yields_to_hard_changes_and_interrupt_clears_queued_zoom() {
        let mut worker = RenderWorker::spawn(64, 128, Arc::new(|| {}));
        worker.frame_budget = Duration::ZERO;
        let mut req = request(1);
        req.width = 64;
        req.height = 128;
        req.interactive = false;
        worker.submit(req.clone());
        assert!(worker.take_latest_frame().unwrap().stats.incomplete);
        let mut soft = req.clone();
        soft.generation = 2;
        soft.invalidate = false;
        worker.submit(soft);
        assert!(worker.state.borrow().continuation_incomplete);
        let mut hard = req.clone();
        hard.generation = 3;
        hard.formula = FormulaId::Mandel3.into();
        worker.submit(hard);
        assert_eq!(worker.take_latest_frame().unwrap().generation, 3);
        let mut soft = req;
        soft.generation = 4;
        soft.invalidate = false;
        worker.submit(soft);
        worker.interrupt();
        let stopped = worker.take_latest_frame().unwrap();
        assert!(stopped.interrupted);
        assert!(!stopped.has_pending_work);
        assert!(worker.take_latest_frame().is_none());
    }
    #[test]
    fn cooperative_frame_timing_includes_prior_reset_slices() {
        let mut worker = RenderWorker::spawn(64, 96, Arc::new(|| {}));
        worker.frame_budget = Duration::ZERO;
        let mut req = request(1);
        req.width = 64;
        req.height = 96;
        req.interactive = false;
        worker.submit(req);
        assert!(worker.take_latest_frame().unwrap().stats.incomplete);
        // Model work already consumed by earlier slices without a wall-clock threshold.
        worker.state.borrow_mut().renderer.cooperative_compute_ms = 50.0;
        for _ in 0..10 {
            let frame = worker.take_latest_frame().unwrap();
            assert!(frame.frame_ms >= 50.0);
            if !frame.stats.incomplete {
                let state = worker.state.borrow();
                assert!(state.renderer.ema_frame_ms >= 50.0);
                assert_eq!(state.renderer.cooperative_compute_ms, 0.0);
                return;
            }
        }
        panic!("reset failed to finish");
    }
}
