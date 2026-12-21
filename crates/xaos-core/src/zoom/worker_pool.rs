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

//! Persistent pure-`std` work-stealing thread pool eliminating per-pass OS thread
//! creation overhead across interleaved frame passes.

use std::any::Any;
use std::panic::{catch_unwind, resume_unwind, AssertUnwindSafe};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Condvar, Mutex};
use std::thread::{self, JoinHandle};

use crate::palette::{AuxRowMut, FractalSample, SampleAux};

type TaskFn = dyn Fn(usize) + Sync;

struct ActiveJob {
    /// Erased pointer to the caller's stack-allocated closure. Sound because `par_for`
    /// blocks via `WaitGuard` until every worker finishes the job before returning.
    task_fn: *const TaskFn,
    total: usize,
    epoch: u64,
    panic: Option<Box<dyn Any + Send + 'static>>,
    shutdown: bool,
}

// Safety: `task_fn` is only dereferenced while `remaining > 0` during `par_for`, and `TaskFn`
// requires `Sync`. Access to `ActiveJob` itself is serialized by `Mutex`.
unsafe impl Send for ActiveJob {}

struct PoolState {
    next_idx: AtomicUsize,
    remaining: AtomicUsize,
    job: Mutex<ActiveJob>,
    work_cv: Condvar,
    done_cv: Condvar,
}

/// Persistent worker pool reusing OS threads across frames with dynamic index stealing.
pub struct WorkerPool {
    num_threads: usize,
    state: Arc<PoolState>,
    handles: Mutex<Vec<JoinHandle<()>>>,
    /// Serializes concurrent `par_for` submissions on `&WorkerPool` so `ActiveJob` is never overwritten.
    submit_lock: Mutex<()>,
}

struct WaitGuard<'a> {
    state: &'a PoolState,
}

impl<'a> WaitGuard<'a> {
    fn wait_and_clear(state: &PoolState) -> Option<Box<dyn Any + Send + 'static>> {
        for _ in 0..64 {
            if state.remaining.load(Ordering::Acquire) == 0 {
                break;
            }
            core::hint::spin_loop();
        }
        let mut job = state.job.lock().unwrap_or_else(|e| e.into_inner());
        while state.remaining.load(Ordering::Acquire) > 0 {
            job = state.done_cv.wait(job).unwrap_or_else(|e| e.into_inner());
        }
        job.task_fn = core::ptr::null::<fn(usize)>() as *const TaskFn;
        job.total = 0;
        job.panic.take()
    }

    fn finish(self) -> Option<Box<dyn Any + Send + 'static>> {
        let panic = Self::wait_and_clear(self.state);
        core::mem::forget(self);
        panic
    }
}

impl Drop for WaitGuard<'_> {
    fn drop(&mut self) {
        let _ = Self::wait_and_clear(self.state);
    }
}

struct ChunkDesc<T> {
    ptr: *mut T,
    len: usize,
}

// Safety: `par_chunks_mut` constructs strictly disjoint chunks from a uniquely borrowed `&mut [T]`
// and waits for all tasks to finish before returning.
unsafe impl<T: Send> Sync for ChunkDesc<T> {}
unsafe impl<T: Send> Send for ChunkDesc<T> {}

impl WorkerPool {
    /// Creates a reusable pool with at least one thread (the calling thread).
    pub fn new(num_threads: usize) -> Self {
        let num_threads = num_threads.max(1);
        let state = Arc::new(PoolState {
            next_idx: AtomicUsize::new(0),
            remaining: AtomicUsize::new(0),
            job: Mutex::new(ActiveJob {
                task_fn: core::ptr::null::<fn(usize)>() as *const TaskFn,
                total: 0,
                epoch: 0,
                panic: None,
                shutdown: false,
            }),
            work_cv: Condvar::new(),
            done_cv: Condvar::new(),
        });
        Self {
            num_threads,
            state,
            handles: Mutex::new(Vec::new()),
            submit_lock: Mutex::new(()),
        }
    }

    #[inline(always)]
    pub fn num_threads(&self) -> usize {
        self.num_threads
    }

    fn ensure_started(&self) -> usize {
        let worker_count = self.num_threads.saturating_sub(1);
        if worker_count == 0 {
            return 0;
        }
        let mut handles = self.handles.lock().unwrap_or_else(|e| e.into_inner());
        let missing = worker_count.saturating_sub(handles.len());
        let initial_epoch = if missing > 0 {
            self.state.job.lock().unwrap_or_else(|e| e.into_inner()).epoch
        } else {
            0
        };
        let base_idx = handles.len();
        handles.reserve(missing);
        for idx in 0..missing {
            let state = Arc::clone(&self.state);
            match thread::Builder::new()
                .name(format!("xaos-worker-{}", base_idx + idx))
                .spawn(move || worker_loop(state, initial_epoch))
            {
                Ok(handle) => handles.push(handle),
                Err(_) => break,
            }
        }
        handles.len()
    }

    /// Executes `f(0..count)` across the pool and calling thread with dynamic work stealing.
    pub(crate) fn par_for<F: Fn(usize) + Sync>(&self, count: usize, f: F) {
        if count == 0 {
            return;
        }
        assert!(
            count <= usize::MAX - self.num_threads,
            "par_for count {count} risks next_idx wraparound with {} threads",
            self.num_threads
        );
        if count == 1 || self.num_threads <= 1 {
            for idx in 0..count {
                f(idx);
            }
            return;
        }

        let _submit = self.submit_lock.lock().unwrap_or_else(|e| e.into_inner());
        let active_workers = self.ensure_started();
        if active_workers == 0 {
            for idx in 0..count {
                f(idx);
            }
            return;
        }
        let task_ref: &(dyn Fn(usize) + Sync) = &f;
        // Safety: Erase the local stack lifetime only for the duration of this call; `WaitGuard`
        // guarantees every worker completes before `par_for` returns or unwinds.
        let erased_ptr: *const TaskFn = unsafe {
            core::mem::transmute::<*const (dyn Fn(usize) + Sync), *const TaskFn>(task_ref)
        };

        self.state.next_idx.store(0, Ordering::Release);
        let guard = WaitGuard { state: &self.state };
        {
            let mut job = self.state.job.lock().unwrap_or_else(|e| e.into_inner());
            job.task_fn = erased_ptr;
            job.total = count;
            job.epoch = job.epoch.wrapping_add(1);
            job.panic = None;
            self.state.remaining.store(active_workers, Ordering::Release);
        }
        self.state.work_cv.notify_all();

        let caller_res = catch_unwind(AssertUnwindSafe(|| loop {
            let idx = self.state.next_idx.fetch_add(1, Ordering::AcqRel);
            if idx >= count {
                break;
            }
            f(idx);
        }));

        // Block until all worker threads finish, clear `task_fn`, and retrieve any panic under one lock.
        let worker_panic = guard.finish();
        if let Err(payload) = caller_res {
            resume_unwind(payload);
        }
        if let Some(payload) = worker_panic {
            resume_unwind(payload);
        }
    }

    /// Splits `slice` into disjoint mutable chunks of length `chunk_len` and invokes
    /// `f(chunk_idx, chunk)` in parallel across the pool.
    pub fn par_chunks_mut<T: Send, F: Fn(usize, &mut [T]) + Sync>(
        &self,
        slice: &mut [T],
        chunk_len: usize,
        f: F,
    ) {
        if slice.is_empty() {
            return;
        }
        let chunk_len = chunk_len.max(1);
        if self.num_threads <= 1 || slice.len() <= chunk_len {
            for (idx, chunk) in slice.chunks_mut(chunk_len).enumerate() {
                f(idx, chunk);
            }
            return;
        }

        let total_len = slice.len();
        let num_chunks = total_len.div_ceil(chunk_len);
        let desc = ChunkDesc {
            ptr: slice.as_mut_ptr(),
            len: total_len,
        };

        self.par_for(num_chunks, |idx| {
            let d = &desc;
            let off = idx * chunk_len;
            let len = (d.len - off).min(chunk_len);
            // Safety: Each `idx` in `0..num_chunks` is claimed at most once by
            // `next_idx.fetch_add(1, ...)`, so `[off, off + len)` ranges are strictly disjoint.
            // `slice` remains uniquely borrowed for the entire duration of `par_for`.
            let chunk = unsafe { core::slice::from_raw_parts_mut(d.ptr.add(off), len) };
            f(idx, chunk);
        });
    }

    /// Splits `slice` into disjoint mutable chunks of length `chunk_len` paired with
    /// disjoint mutable scratch buffers of length `scratch_chunk_len`.
    pub(crate) fn par_chunks_with_scratch_mut<
        T: Send,
        S: Send,
        F: Fn(usize, &mut [T], &mut [S]) + Sync,
    >(
        &self,
        slice: &mut [T],
        chunk_len: usize,
        scratch: &mut [S],
        scratch_chunk_len: usize,
        f: F,
    ) {
        if slice.is_empty() {
            return;
        }
        let chunk_len = chunk_len.max(1);
        let num_chunks = slice.len().div_ceil(chunk_len);
        let needed_scratch = num_chunks
            .checked_mul(scratch_chunk_len)
            .expect("par_chunks_with_scratch_mut scratch size overflow");
        assert!(
            scratch.len() >= needed_scratch,
            "par_chunks_with_scratch_mut scratch buffer too small: {} < {needed_scratch}",
            scratch.len()
        );
        if self.num_threads <= 1 || num_chunks <= 1 {
            for (idx, chunk) in slice.chunks_mut(chunk_len).enumerate() {
                let s_off = idx * scratch_chunk_len;
                f(idx, chunk, &mut scratch[s_off..s_off + scratch_chunk_len]);
            }
            return;
        }
        let total_len = slice.len();
        let data_desc = ChunkDesc {
            ptr: slice.as_mut_ptr(),
            len: total_len,
        };
        let scratch_desc = ChunkDesc {
            ptr: scratch.as_mut_ptr(),
            len: needed_scratch,
        };
        self.par_for(num_chunks, |idx| {
            let dd = &data_desc;
            let sd = &scratch_desc;
            let off = idx * chunk_len;
            let len = (dd.len - off).min(chunk_len);
            let s_off = idx * scratch_chunk_len;
            // Safety: Each `idx` in `0..num_chunks` is claimed at most once by
            // `next_idx.fetch_add(1, ...)`, so both data and scratch ranges are strictly
            // disjoint and both buffers remain uniquely borrowed for the duration of `par_for`.
            unsafe {
                let chunk = core::slice::from_raw_parts_mut(dd.ptr.add(off), len);
                let s_chunk =
                    core::slice::from_raw_parts_mut(sd.ptr.add(s_off), scratch_chunk_len);
                f(idx, chunk, s_chunk);
            }
        });
    }

    /// Splits two equal-length slices into aligned disjoint mutable chunks in parallel.
    pub(crate) fn par_zip_chunks_mut<
        A: Send,
        B: Send,
        F: Fn(usize, &mut [A], &mut [B]) + Sync,
    >(
        &self,
        a: &mut [A],
        b: &mut [B],
        chunk_len: usize,
        f: F,
    ) {
        assert_eq!(a.len(), b.len(), "par_zip_chunks_mut length mismatch");
        if a.is_empty() {
            return;
        }
        let chunk_len = chunk_len.max(1);
        if self.num_threads <= 1 || a.len() <= chunk_len {
            for (idx, (ca, cb)) in a.chunks_mut(chunk_len).zip(b.chunks_mut(chunk_len)).enumerate()
            {
                f(idx, ca, cb);
            }
            return;
        }
        let total_len = a.len();
        let num_chunks = total_len.div_ceil(chunk_len);
        let da = ChunkDesc {
            ptr: a.as_mut_ptr(),
            len: total_len,
        };
        let db = ChunkDesc {
            ptr: b.as_mut_ptr(),
            len: total_len,
        };
        self.par_for(num_chunks, |idx| {
            let dap = &da;
            let dbp = &db;
            let off = idx * chunk_len;
            let len = (dap.len - off).min(chunk_len);
            // Safety: Each `idx` is claimed at most once, ranges `[off, off + len)` are disjoint,
            // and both `a` and `b` are uniquely borrowed for the duration of `par_for`.
            unsafe {
                let ca = core::slice::from_raw_parts_mut(dap.ptr.add(off), len);
                let cb = core::slice::from_raw_parts_mut(dbp.ptr.add(off), len);
                f(idx, ca, cb);
            }
        });
    }

    /// Splits `samples` (and, when `aux.is_active()`, the 4 `f32` planes of `aux`) into
    /// strictly disjoint per-row mutable slices covering `row_offset..row_offset + row_count`.
    ///
    /// When `aux` is inactive (`!aux.is_active()`), delegates directly to `par_chunks_mut`
    /// with zero extra allocations.
    pub(crate) fn par_samples_and_aux_mut<
        F: Fn(usize, &mut [FractalSample], Option<AuxRowMut<'_>>) + Sync,
    >(
        &self,
        samples: &mut [FractalSample],
        aux: &mut SampleAux,
        row_offset: usize,
        row_count: usize,
        width: usize,
        f: F,
    ) {
        if row_count == 0 || width == 0 {
            return;
        }
        let start_elem = row_offset
            .checked_mul(width)
            .expect("par_samples_and_aux_mut start_elem overflow");
        let span = row_count
            .checked_mul(width)
            .expect("par_samples_and_aux_mut span overflow");
        let end_elem = start_elem
            .checked_add(span)
            .expect("par_samples_and_aux_mut end_elem overflow");
        assert!(
            end_elem <= samples.len(),
            "par_samples_and_aux_mut samples out of bounds: {end_elem} > {}",
            samples.len()
        );
        if !aux.is_active() {
            self.par_chunks_mut(&mut samples[start_elem..end_elem], width, |local_y, row| {
                f(local_y, row, None);
            });
            return;
        }

        let has_de = aux.has_dist_est();
        assert!(
            end_elem <= aux.z_re.len()
                && end_elem <= aux.z_im.len()
                && end_elem <= aux.c_re.len()
                && end_elem <= aux.c_im.len(),
            "par_samples_and_aux_mut aux planes out of bounds for end_elem={end_elem}"
        );
        if has_de {
            assert!(
                end_elem <= aux.dist_est.len(),
                "par_samples_and_aux_mut aux.dist_est out of bounds: {end_elem} > {}",
                aux.dist_est.len()
            );
        }
        if self.num_threads <= 1 || row_count == 1 {
            for local_y in 0..row_count {
                let s = start_elem + local_y * width;
                let e = s + width;
                let aux_row = AuxRowMut {
                    z_re: &mut aux.z_re[s..e],
                    z_im: &mut aux.z_im[s..e],
                    c_re: &mut aux.c_re[s..e],
                    c_im: &mut aux.c_im[s..e],
                    dist_est: has_de.then(|| &mut aux.dist_est[s..e]),
                };
                f(local_y, &mut samples[s..e], Some(aux_row));
            }
            return;
        }

        let s_desc = ChunkDesc {
            ptr: unsafe { samples.as_mut_ptr().add(start_elem) },
            len: width,
        };
        let zr_desc = ChunkDesc {
            ptr: unsafe { aux.z_re.as_mut_ptr().add(start_elem) },
            len: width,
        };
        let zi_desc = ChunkDesc {
            ptr: unsafe { aux.z_im.as_mut_ptr().add(start_elem) },
            len: width,
        };
        let cr_desc = ChunkDesc {
            ptr: unsafe { aux.c_re.as_mut_ptr().add(start_elem) },
            len: width,
        };
        let ci_desc = ChunkDesc {
            ptr: unsafe { aux.c_im.as_mut_ptr().add(start_elem) },
            len: width,
        };
        let de_desc = has_de.then(|| ChunkDesc {
            ptr: unsafe { aux.dist_est.as_mut_ptr().add(start_elem) },
            len: width,
        });

        self.par_for(row_count, |local_y| {
            let s_d = &s_desc;
            let zr_d = &zr_desc;
            let zi_d = &zi_desc;
            let cr_d = &cr_desc;
            let ci_d = &ci_desc;
            let de_d = &de_desc;
            let off = local_y * width;
            // Safety: Each `local_y` in `0..row_count` is claimed at most once by
            // `next_idx.fetch_add(1, ...)`. Every slice spans `[off, off + width)`,
            // which is strictly disjoint from all other rows, and all buffers remain
            // exclusively borrowed for the entire duration of `par_for`.
            unsafe {
                let s_row = core::slice::from_raw_parts_mut(s_d.ptr.add(off), s_d.len);
                let dist_est = de_d
                    .as_ref()
                    .map(|d| core::slice::from_raw_parts_mut(d.ptr.add(off), d.len));
                let aux_row = AuxRowMut {
                    z_re: core::slice::from_raw_parts_mut(zr_d.ptr.add(off), zr_d.len),
                    z_im: core::slice::from_raw_parts_mut(zi_d.ptr.add(off), zi_d.len),
                    c_re: core::slice::from_raw_parts_mut(cr_d.ptr.add(off), cr_d.len),
                    c_im: core::slice::from_raw_parts_mut(ci_d.ptr.add(off), ci_d.len),
                    dist_est,
                };
                f(local_y, s_row, Some(aux_row));
            }
        });
    }
}

impl Drop for WorkerPool {
    fn drop(&mut self) {
        {
            let mut job = self.state.job.lock().unwrap_or_else(|e| e.into_inner());
            job.shutdown = true;
            job.epoch = job.epoch.wrapping_add(1);
        }
        self.state.work_cv.notify_all();
        if let Ok(mut handles) = self.handles.lock() {
            for handle in handles.drain(..) {
                let _ = handle.join();
            }
        }
    }
}

fn worker_loop(state: Arc<PoolState>, initial_epoch: u64) {
    let mut last_epoch = initial_epoch;
    loop {
        let (task_ptr, total) = {
            let mut job = state.job.lock().unwrap_or_else(|e| e.into_inner());
            while !job.shutdown && (job.epoch == last_epoch || job.task_fn.is_null()) {
                job = state.work_cv.wait(job).unwrap_or_else(|e| e.into_inner());
            }
            if job.shutdown {
                return;
            }
            last_epoch = job.epoch;
            (job.task_fn, job.total)
        };

        let res = catch_unwind(AssertUnwindSafe(|| {
            // Safety: `task_ptr` remains valid until `remaining` drops to 0.
            let task = unsafe { &*task_ptr };
            loop {
                let idx = state.next_idx.fetch_add(1, Ordering::AcqRel);
                if idx >= total {
                    break;
                }
                task(idx);
            }
        }));

        if let Err(payload) = res {
            let mut job = state.job.lock().unwrap_or_else(|e| e.into_inner());
            if job.panic.is_none() {
                job.panic = Some(payload);
            }
        }
        if state.remaining.fetch_sub(1, Ordering::AcqRel) == 1 {
            // Lock `job` before notifying so `WaitGuard` can never miss this wakeup.
            let _job = state.job.lock().unwrap_or_else(|e| e.into_inner());
            state.done_cv.notify_all();
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn worker_pool_propagates_panics_and_remains_reusable() {
        let pool = WorkerPool::new(4);

        // Worker/caller panic propagation.
        let res = catch_unwind(AssertUnwindSafe(|| {
            pool.par_for(16, |idx| {
                if idx == 0 {
                    panic!("caller boom");
                }
                if idx == 9 {
                    panic!("worker boom");
                }
            });
        }));
        assert!(res.is_err());

        // Pool stays usable after panic.
        let mut out = vec![0usize; 32];
        pool.par_chunks_mut(&mut out, 4, |ci, chunk| {
            for (i, v) in chunk.iter_mut().enumerate() {
                *v = ci * 4 + i + 1;
            }
        });
        assert_eq!(out[0], 1);
        assert_eq!(out[31], 32);
    }

    #[test]
    #[should_panic(expected = "out of bounds")]
    fn par_samples_and_aux_mut_rejects_short_aux_buffers() {
        let pool = WorkerPool::new(4);
        let mut samples = vec![FractalSample::interior(); 16];
        let mut aux = SampleAux::default();
        aux.ensure_len(16);
        aux.z_re.truncate(8);
        pool.par_samples_and_aux_mut(&mut samples, &mut aux, 0, 4, 4, |_y, _s, _a| {});
    }

    #[test]
    fn par_chunks_with_scratch_mut_handles_tail_chunks() {
        let pool = WorkerPool::new(4);
        let mut data = vec![0usize; 19];
        let chunk_len = 5;
        let num_chunks = data.len().div_ceil(chunk_len);
        let mut scratch = vec![0usize; num_chunks * 3];
        pool.par_chunks_with_scratch_mut(&mut data, chunk_len, &mut scratch, 3, |ci, chunk, sc| {
            sc[0] = ci + 1;
            sc[1] = chunk.len();
            sc[2] = sc[0] * 10 + sc[1];
            for (i, v) in chunk.iter_mut().enumerate() {
                *v = ci * chunk_len + i + sc[0] * 100;
            }
        });
        assert_eq!(data[0], 100);
        assert_eq!(data[18], 18 + 400);
        assert_eq!(&scratch[..12], &[1, 5, 15, 2, 5, 25, 3, 5, 35, 4, 4, 44]);
    }

    #[test]
    fn worker_pool_late_spawn_seeds_epoch_and_ignores_null_task() {
        let state = Arc::new(PoolState {
            job: Mutex::new(ActiveJob {
                task_fn: core::ptr::null::<fn(usize)>() as *const TaskFn,
                total: 0,
                epoch: 1,
                panic: None,
                shutdown: false,
            }),
            next_idx: AtomicUsize::new(0),
            remaining: AtomicUsize::new(0),
            work_cv: Condvar::new(),
            done_cv: Condvar::new(),
        });

        // Spawn one worker seeded at current epoch (1) and one stale at epoch (0);
        // neither may dereference null `task_fn` or underflow `remaining`.
        let s1 = Arc::clone(&state);
        let t1 = thread::spawn(move || worker_loop(s1, 1));
        let s2 = Arc::clone(&state);
        let t2 = thread::spawn(move || worker_loop(s2, 0));

        thread::sleep(std::time::Duration::from_millis(10));
        assert_eq!(state.remaining.load(Ordering::Acquire), 0);

        {
            let mut job = state.job.lock().unwrap();
            job.shutdown = true;
            state.work_cv.notify_all();
        }
        t1.join().unwrap();
        t2.join().unwrap();
        assert_eq!(state.remaining.load(Ordering::Acquire), 0);
    }
}
