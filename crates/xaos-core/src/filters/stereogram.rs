// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Inspired by XaoS:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/stereogram.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/stereod.h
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

//! Deterministic Magic-Eye single-image random-dot stereogram (SIRDS) filter.
//!
//! Each scanline runs an independent constraint solver seeded strictly from
//! `(seed, row_index)`, guaranteeing byte-identical output across any thread count.

use crate::palette::{pack_rgb, TrueColor};
use crate::zoom::WorkerPool;

use super::{FilterId, SampleBufferView, SampleFilter, StereogramConfig};

pub struct StereogramFilter(pub StereogramConfig);

struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    #[inline]
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }
}

impl SampleFilter for StereogramFilter {
    fn id(&self) -> FilterId {
        FilterId::Stereogram
    }

    fn apply_samples(
        &self,
        src: &SampleBufferView<'_>,
        pixels: &mut [TrueColor],
        scratch: &mut Vec<TrueColor>,
        pool: &WorkerPool,
    ) {
        self.apply_samples_at(src, pixels, scratch, pool, 0, 0);
    }
}

impl StereogramFilter {
    /// Applies the filter using absolute image coordinates for reproducible tiled exports.
    pub fn apply_samples_at(
        &self,
        src: &SampleBufferView<'_>,
        pixels: &mut [TrueColor],
        scratch: &mut Vec<TrueColor>,
        pool: &WorkerPool,
        _origin_x: usize,
        origin_y: usize,
    ) {
        let w = src.width;
        let h = src.height;
        if w > u32::MAX as usize {
            return;
        }
        let len = match w.checked_mul(h) {
            Some(l) if l > 0 && src.samples.len() >= l && pixels.len() >= l => l,
            _ => return,
        };
        let raw_eye = if self.0.eye_separation_px.is_finite() {
            self.0.eye_separation_px
        } else {
            140.0
        };
        let eye_sep = raw_eye.clamp(24.0, (w as f32 * 0.5).max(24.0));
        let raw_depth = if self.0.depth_scale.is_finite() {
            self.0.depth_scale
        } else {
            0.35
        };
        let depth_scale = raw_depth.clamp(0.05, 0.9);
        let inv_log_max = 1.0 / (src.max_iterations.max(1) as f32 + 1.0).ln().max(1.0);
        let seed_base = (self.0.seed as u64).wrapping_mul(0xA24B_AED4_963E_E407);

        let num_bands = (pool.num_threads() * 2).min(h).max(1);
        let rows_per_band = h.div_ceil(num_bands);
        let actual_bands = h.div_ceil(rows_per_band);
        let scratch_len = match actual_bands.checked_mul(w) {
            Some(l) => l,
            None => return,
        };
        if scratch.len() < scratch_len {
            scratch.resize(scratch_len, 0);
        }

        pool.par_chunks_with_scratch_mut(
            &mut pixels[..len],
            rows_per_band * w,
            &mut scratch[..scratch_len],
            w,
            |band_idx, band_pixels, same| {
                let y0 = band_idx * rows_per_band;
                for (local_y, row) in band_pixels.chunks_exact_mut(w).enumerate() {
                    let y = y0 + local_y;
                    let row_off = y * w;
                    for (i, slot) in same.iter_mut().enumerate() {
                        *slot = i as u32;
                    }

                    for x in 0..w {
                        let raw_h = src.continuous_height(row_off + x);
                        let z = if raw_h.is_finite() && raw_h >= 0.0 {
                            ((raw_h + 1.0).ln() * inv_log_max).clamp(0.0, 1.0)
                        } else {
                            0.0
                        };
                        let sep = (eye_sep * (1.0 - 0.5 * depth_scale * z))
                            .round()
                            .clamp(12.0, eye_sep) as usize;
                        let half = sep / 2;
                        if x < half {
                            continue;
                        }
                        let mut left = x - half;
                        let mut right = left + sep;
                        if right >= w {
                            continue;
                        }
                        while same[left] as usize != left {
                            left = same[left] as usize;
                        }
                        while same[right] as usize != right {
                            right = same[right] as usize;
                        }
                        if left < right {
                            same[left] = right as u32;
                        } else if right < left {
                            same[right] = left as u32;
                        }
                    }

                    let mut rng = SplitMix64::new(
                        seed_base ^ ((y + origin_y) as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15),
                    );
                    // `same[x] >= x` always holds, so resolving right-to-left in place is exact and zero-alloc.
                    for x in (0..w).rev() {
                        let s = same[x] as usize;
                        if s == x {
                            let v = rng.next_u64();
                            let lum = (v & 0xFF) as u8;
                            let r = lum;
                            let g = lum.saturating_add(((v >> 8) & 0x1F) as u8);
                            let b = lum.saturating_add(((v >> 16) & 0x2F) as u8);
                            row[x] = pack_rgb(r, g, b);
                        } else {
                            row[x] = row[s];
                        }
                    }
                }
            },
        );
    }
}

#[cfg(test)]
mod phase0_tests {
    use super::*;
    use crate::palette::FractalSample;

    #[test]
    fn stereogram_handles_nan_config_without_panic() {
        let pool = WorkerPool::new(2);
        let samples = vec![FractalSample::exterior_discrete(5); 64 * 16];
        let mut pixels = vec![0u32; 64 * 16];
        let mut scratch = Vec::new();
        let view = SampleBufferView {
            width: 64,
            height: 16,
            samples: &samples,
            aux: None,
            max_iterations: 100,
            interior_color: 0,
        };
        let filter = StereogramFilter(StereogramConfig {
            enabled: true,
            eye_separation_px: f32::NAN,
            depth_scale: f32::NAN,
            seed: 42,
        });
        filter.apply_samples(&view, &mut pixels, &mut scratch, &pool);
    }
}
