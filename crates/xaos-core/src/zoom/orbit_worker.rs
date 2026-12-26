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

//! Native background and browser-deferred perturbation reference-orbit computation.

use std::sync::atomic::{AtomicBool, Ordering};
#[cfg(not(target_arch = "wasm32"))]
use std::sync::Arc;

use crate::bigfixed::BigFixed;
use crate::fractal::{FractalMode, OrbitFormula, PerturbationEvaluator, ReferenceOrbit};
use crate::viewport::ComplexRect;

/// A reference orbit to calculate while the view keeps moving.
pub(super) enum OrbitJob {
    /// The orbit of one point.
    Compute {
        formula: OrbitFormula,
        mode: FractalMode,
        c_re: BigFixed,
        c_im: BigFixed,
        max_iterations: u32,
        bailout_sq: f64,
    },
    /// The longest orbit found in a view.
    ComputeBest {
        formula: OrbitFormula,
        mode: FractalMode,
        rect: Box<ComplexRect>,
        max_iterations: u32,
        bailout_sq: f64,
        rotation_rad: f64,
    },
    /// More iterations of a known orbit.
    Extend {
        orbit: Box<ReferenceOrbit>,
        max_iterations: u32,
        bailout_sq: f64,
    },
}

/// Returns `None` if the job was cancelled.
fn run_job(job: OrbitJob, cancel: &AtomicBool) -> Option<ReferenceOrbit> {
    if cancel.load(Ordering::Relaxed) {
        return None;
    }
    let orbit = match job {
        OrbitJob::Compute {
            formula,
            mode,
            c_re,
            c_im,
            max_iterations,
            bailout_sq,
        } => ReferenceOrbit::compute_for_formula(
            formula,
            &mode,
            &c_re,
            &c_im,
            max_iterations,
            bailout_sq,
            Some(cancel),
        )?,
        OrbitJob::ComputeBest {
            formula,
            mode,
            rect,
            max_iterations,
            bailout_sq,
            rotation_rad,
        } => {
            compute_best_reference_orbit(
                formula,
                &mode,
                &rect,
                max_iterations,
                bailout_sq,
                rotation_rad,
                Some(cancel),
            )?
            .0
        }
        OrbitJob::Extend {
            mut orbit,
            max_iterations,
            bailout_sq,
        } => {
            if !orbit.extend_cancellable(max_iterations, bailout_sq, Some(cancel)) {
                return None;
            }
            *orbit
        }
    };
    (!cancel.load(Ordering::Relaxed)).then_some(orbit)
}

#[cfg(not(target_arch = "wasm32"))]
mod native {
    use super::*;
    use std::sync::mpsc;
    use std::thread::{self, JoinHandle};
    /// Pure-`std` background worker for computing or incrementally extending perturbation
    /// reference orbits without stalling the interactive zooming thread.
    pub(in crate::zoom) struct OrbitWorker {
        job_tx: Option<mpsc::Sender<(u64, Arc<AtomicBool>, OrbitJob)>>,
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
        #[cfg(test)]
        pub(in crate::zoom) fn with_ready_result(orbit: ReferenceOrbit) -> Self {
            let mut worker = Self::new();
            let (tx, rx) = mpsc::channel();
            tx.send((worker.latest_job_id, orbit)).unwrap();
            worker.result_rx = Some(rx);
            worker.in_flight = true;
            worker
        }

        pub(in crate::zoom) fn new() -> Self {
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
            let (job_tx, job_rx) = mpsc::channel::<(u64, Arc<AtomicBool>, OrbitJob)>();
            let (result_tx, result_rx) = mpsc::channel();
            let handle = thread::spawn(move || {
                // Ends when the worker drops its sender.
                while let Ok((job_id, cancel, job)) = job_rx.recv() {
                    if let Some(orbit) = run_job(job, &cancel) {
                        let _ = result_tx.send((job_id, orbit));
                    }
                }
            });
            self.job_tx = Some(job_tx);
            self.result_rx = Some(result_rx);
            self.handle = Some(handle);
        }

        /// Starts `job` and cancels the one before it.
        pub(in crate::zoom) fn submit(&mut self, job: OrbitJob) {
            self.ensure_started();
            self.cancel_in_flight();
            self.latest_job_id += 1;
            let cancel = Arc::new(AtomicBool::new(false));
            if let Some(tx) = &self.job_tx {
                if tx
                    .send((self.latest_job_id, Arc::clone(&cancel), job))
                    .is_ok()
                {
                    self.active_cancel = Some(cancel);
                    self.in_flight = true;
                }
            }
        }

        pub(in crate::zoom) fn cancel_in_flight(&mut self) {
            if let Some(flag) = self.active_cancel.take() {
                flag.store(true, Ordering::Relaxed);
            }
            self.latest_job_id += 1;
            self.in_flight = false;
        }

        pub(in crate::zoom) fn try_recv(&mut self) -> Option<ReferenceOrbit> {
            let rx = self.result_rx.as_ref()?;
            let mut latest = None;
            loop {
                match rx.try_recv() {
                    Ok((job_id, orbit)) => {
                        if job_id == self.latest_job_id {
                            latest = Some(orbit);
                            self.in_flight = false;
                            self.active_cancel = None;
                        }
                    }
                    Err(mpsc::TryRecvError::Empty) => break,
                    Err(mpsc::TryRecvError::Disconnected) => {
                        self.in_flight = false;
                        self.active_cancel = None;
                        self.job_tx = None;
                        self.result_rx = None;
                        break;
                    }
                }
            }
            latest
        }

        #[inline(always)]
        pub(in crate::zoom) fn is_in_flight(&self) -> bool {
            self.in_flight
        }
    }

    impl Drop for OrbitWorker {
        fn drop(&mut self) {
            self.cancel_in_flight();
            self.job_tx = None;
            if let Some(handle) = self.handle.take() {
                let _ = handle.join();
            }
        }
    }
}
#[cfg(not(target_arch = "wasm32"))]
pub(super) use native::OrbitWorker;

#[cfg(target_arch = "wasm32")]
mod browser {
    use super::*;

    /// Deferred reference-orbit work on the browser's single thread.
    pub(in crate::zoom) struct OrbitWorker {
        pending: Option<OrbitJob>,
    }

    impl OrbitWorker {
        pub(in crate::zoom) fn new() -> Self {
            Self { pending: None }
        }
        pub(in crate::zoom) fn cancel_in_flight(&mut self) {
            self.pending = None;
        }
        pub(in crate::zoom) fn is_in_flight(&self) -> bool {
            self.pending.is_some()
        }
        pub(in crate::zoom) fn try_recv(&mut self) -> Option<ReferenceOrbit> {
            self.pending
                .take()
                .and_then(|job| run_job(job, &AtomicBool::new(false)))
        }
        pub(in crate::zoom) fn submit(&mut self, job: OrbitJob) {
            self.pending = Some(job);
        }
    }
}
#[cfg(target_arch = "wasm32")]
pub(super) use browser::OrbitWorker;

/// Computes a reference orbit covering `rect`. If the center escapes, scans a full 9x9 grid
/// to find the globally deepest point and refines with a local 5x5 pass. Returns `None` only if
/// it was cancelled.
#[allow(clippy::too_many_arguments)]
pub(super) fn compute_best_reference_orbit(
    formula: OrbitFormula,
    mode: &FractalMode,
    rect: &ComplexRect,
    max_iter: u32,
    bailout_sq: f64,
    rotation_rad: f64,
    cancel: Option<&AtomicBool>,
) -> Option<(ReferenceOrbit, f64, f64)> {
    let mut best_orbit = ReferenceOrbit::compute_for_formula(
        formula.clone(),
        mode,
        &rect.origin_x,
        &rect.origin_y,
        max_iter,
        bailout_sq,
        cancel,
    )?;
    let mut best_dx = 0.0_f64;
    let mut best_dy = 0.0_f64;
    let (sin_r, cos_r) = rotation_rad.sin_cos();

    if best_orbit.escaped {
        let probe_and_update = |best_orbit: &mut ReferenceOrbit,
                                best_dx: &mut f64,
                                best_dy: &mut f64,
                                cx_off: f64,
                                cy_off: f64,
                                rx: f64,
                                ry: f64,
                                grid_n: usize|
         -> bool {
            if cancel.is_some_and(|f| f.load(Ordering::Relaxed)) {
                return false;
            }
            let eval = PerturbationEvaluator::new(
                best_orbit, *best_dx, *best_dy, max_iter, bailout_sq, None,
            );
            let mut best_score: Option<(bool, u32, f64, f64, f64)> = None;
            let denom = (grid_n - 1) as f64;
            for iy in 0..grid_n {
                if cancel.is_some_and(|f| f.load(Ordering::Relaxed)) {
                    return false;
                }
                let fy = -1.0 + 2.0 * (iy as f64 / denom);
                let udy = fy * ry;
                for ix in 0..grid_n {
                    let fx = -1.0 + 2.0 * (ix as f64 / denom);
                    let udx = fx * rx;
                    let dx = cx_off + (udx * cos_r + udy * sin_r);
                    let dy = cy_off + (-udx * sin_r + udy * cos_r);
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
            if let Some((ex, it, _, gdx, gdy)) = best_score {
                if ex || it as usize + 1 > best_orbit.len() {
                    let cx = rect.origin_x.add_f64(gdx);
                    let cy = rect.origin_y.add_f64(gdy);
                    let Some(cand) = ReferenceOrbit::compute_for_formula(
                        formula.clone(), mode, &cx, &cy, max_iter, bailout_sq, cancel,
                    ) else {
                        return false;
                    };
                    if !cand.escaped || cand.len() > best_orbit.len() {
                        *best_orbit = cand;
                        *best_dx = gdx;
                        *best_dy = gdy;
                    }
                }
            }
            true
        };

        if !probe_and_update(
            &mut best_orbit,
            &mut best_dx,
            &mut best_dy,
            0.0,
            0.0,
            0.85 * rect.half_width,
            0.85 * rect.half_height,
            9,
        ) {
            return None;
        }

        if best_orbit.escaped {
            let cx_off = best_dx;
            let cy_off = best_dy;
            if !probe_and_update(
                &mut best_orbit,
                &mut best_dx,
                &mut best_dy,
                cx_off,
                cy_off,
                0.2 * rect.half_width,
                0.2 * rect.half_height,
                5,
            ) {
                return None;
            }
        }
    }

    Some((best_orbit, best_dx, best_dy))
}
