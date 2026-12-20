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

//! Deterministic spatial-hash starfield overlay independent of thread scheduling.

use crate::palette::{pack_rgb, TrueColor};
use crate::zoom::WorkerPool;

use super::{FilterId, SampleBufferView, SampleFilter, StarfieldConfig};

pub struct StarfieldFilter(pub StarfieldConfig);

#[inline(always)]
fn splitmix64(mut z: u64) -> u64 {
    z = z.wrapping_add(0x9E37_79B9_7F4A_7C15);
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

impl SampleFilter for StarfieldFilter {
    fn id(&self) -> FilterId {
        FilterId::Starfield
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
        let samples = src.samples;
        let density = self.0.density.clamp(0.0005, 0.25);
        let seed_mix = (self.0.seed as u64).wrapping_mul(0xD6E8_FEB8_6659_FD93);
        let max_it = src.max_iterations.max(1) as f32;

        pool.par_chunks_mut(&mut pixels[..w * h], w, |y, row| {
            let row_off = y * w;
            for (x, px) in row.iter_mut().enumerate() {
                let s = samples[row_off + x];
                if s.is_interior() {
                    continue;
                }
                let hash = splitmix64(((x as u64) | ((y as u64) << 32)) ^ seed_mix);
                let prob = ((hash >> 40) as f32) / ((1u32 << 24) as f32);
                // Keep dense boundary filaments crisp; favor stars in outer smooth regions.
                let weight = (1.0 - (s.iter as f32 / max_it) * 2.5).clamp(0.25, 1.0);
                if prob < density * weight {
                    let bright = 175 + ((hash >> 8) & 0x50) as u32;
                    let tint = (hash & 3) as u32;
                    let (sr, sg, sb) = match tint {
                        0 => (bright, bright, (bright + 25).min(255)),          // cool white
                        1 => ((bright * 4) / 5, (bright * 9) / 10, 255),        // pale blue
                        2 => (255, (bright * 9) / 10, (bright * 7) / 10),       // warm gold
                        _ => (bright, bright, bright),                          // pure white
                    };
                    let c = *px;
                    let r = ((c >> 16) & 0xFF).max(sr) as u8;
                    let g = ((c >> 8) & 0xFF).max(sg) as u8;
                    let b = (c & 0xFF).max(sb) as u8;
                    *px = pack_rgb(r, g, b);
                }
            }
        });
    }
}
