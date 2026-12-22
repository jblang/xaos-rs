// SPDX-License-Identifier: GPL-2.0-or-later
//! Single-threaded executor for browsers without shared WebAssembly memory.
//! This deliberately contains no native thread or condition-variable operations.

use crate::palette::{AuxRowMut, FractalSample, SampleAux};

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
        for (idx, chunk) in slice.chunks_mut(chunk_len).enumerate() {
            let s_off = idx * scratch_chunk_len;
            f(idx, chunk, &mut scratch[s_off..s_off + scratch_chunk_len]);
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
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn serial_executor_handles_tails_scratch_empty_buffers_and_auxiliary_rows() {
        let pool = WorkerPool::new(16);
        assert_eq!(pool.num_threads(), 1);
        let mut values = [0_u32; 7];
        let mut scratch = [0_u32; 6];
        pool.par_chunks_with_scratch_mut(&mut values, 3, &mut scratch, 2, |i, data, scratch| {
            scratch.fill(i as u32 + 1);
            data.fill(scratch[0]);
        });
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
