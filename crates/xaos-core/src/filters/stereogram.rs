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
        _scratch: &mut Vec<TrueColor>,
        pool: &WorkerPool,
    ) {
        let w = src.width;
        let h = src.height;
        if w == 0 || h == 0 || pixels.len() < w * h {
            return;
        }
        let eye_sep = self.0.eye_separation_px.clamp(24.0, (w as f32 * 0.5).max(24.0));
        let depth_scale = self.0.depth_scale.clamp(0.05, 0.9);
        let inv_log_max = 1.0 / (src.max_iterations.max(1) as f32 + 1.0).ln().max(1.0);
        let seed_base = (self.0.seed as u64).wrapping_mul(0xA24B_AED4_963E_E407);

        pool.par_chunks_mut(&mut pixels[..w * h], w, |y, row| {
            let row_off = y * w;
            let mut same: Vec<usize> = (0..w).collect();

            for x in 0..w {
                let z = ((src.continuous_height(row_off + x) + 1.0).ln() * inv_log_max)
                    .clamp(0.0, 1.0);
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
                while same[left] != left {
                    left = same[left];
                }
                while same[right] != right {
                    right = same[right];
                }
                if left < right {
                    same[left] = right;
                } else if right < left {
                    same[right] = left;
                }
            }

            let mut rng = SplitMix64::new(seed_base ^ (y as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15));
            let mut colors = vec![0u32; w];
            for x in (0..w).rev() {
                if same[x] == x {
                    let v = rng.next_u64();
                    let lum = (v & 0xFF) as u8;
                    let r = lum;
                    let g = lum.saturating_add(((v >> 8) & 0x1F) as u8);
                    let b = lum.saturating_add(((v >> 16) & 0x2F) as u8);
                    colors[x] = pack_rgb(r, g, b);
                } else {
                    colors[x] = colors[same[x]];
                }
            }
            row.copy_from_slice(&colors);
        });
    }
}
