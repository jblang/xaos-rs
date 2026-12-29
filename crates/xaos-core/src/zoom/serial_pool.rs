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

//! Single-threaded executor for browsers without shared WebAssembly memory.
//! This deliberately contains no native thread or condition-variable operations.

use crate::palette::{AuxRowMut, FractalSample, SampleAux};

use super::transfer::{elements_of_rows, visit_aux_rows};

pub struct WorkerPool;

impl WorkerPool {
    pub fn new(_num_threads: usize) -> Self {
        Self
    }

    pub fn num_threads(&self) -> usize {
        1
    }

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
        for (idx, chunk) in slice.chunks_mut(chunk_len).enumerate() {
            f(idx, chunk);
        }
    }

    /// Splits two equal-length slices into aligned disjoint mutable chunks in parallel.
    pub(crate) fn par_zip_chunks_mut<A: Send, B: Send, F: Fn(usize, &mut [A], &mut [B]) + Sync>(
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
        for (idx, (ca, cb)) in a
            .chunks_mut(chunk_len)
            .zip(b.chunks_mut(chunk_len))
            .enumerate()
        {
            f(idx, ca, cb);
        }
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
        let elements = elements_of_rows(samples, aux, row_offset, row_count, width);
        if !aux.is_active() {
            self.par_chunks_mut(&mut samples[elements], width, |local_y, row| {
                f(local_y, row, None);
            });
            return;
        }

        visit_aux_rows(samples, aux, elements, width, f);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn serial_executor_handles_tails_empty_buffers_and_auxiliary_rows() {
        let pool = WorkerPool::new(16);
        assert_eq!(pool.num_threads(), 1);
        let mut values = [0_u32; 7];
        pool.par_chunks_mut(&mut values, 3, |i, data| data.fill(i as u32 + 1));
        assert_eq!(values, [1, 1, 1, 2, 2, 2, 3]);
        let mut other = [0_u32; 7];
        pool.par_zip_chunks_mut(&mut values, &mut other, 3, |_, a, b| b.copy_from_slice(a));
        assert_eq!(values, other);
        pool.par_chunks_mut::<u32, _>(&mut [], 0, |_, _| panic!("empty buffer"));
        let mut samples = vec![FractalSample::default(); 12];
        let mut aux = SampleAux::new();
        aux.ensure_len_with_de(12, true);
        pool.par_samples_and_aux_mut(&mut samples, &mut aux, 1, 2, 4, |y, row, aux| {
            row.fill(FractalSample::interior());
            let aux = aux.unwrap();
            aux.z_re.fill(y as f32 + 1.0);
            aux.dist_est.unwrap().fill(2.0);
        });
        assert_eq!(&aux.z_re[..4], &[0.0; 4]);
        assert_eq!(&aux.z_re[4..], &[1.0, 1.0, 1.0, 1.0, 2.0, 2.0, 2.0, 2.0]);
        assert_eq!(&aux.dist_est[4..], &[2.0; 8]);
    }
}
