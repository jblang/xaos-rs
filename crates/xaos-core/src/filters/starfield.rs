// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/star.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/stard.h
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/util/palette.cpp
// Thanks to everyone who worked on XaoS. See CREDITS.md.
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

//! Deterministic starfield filter matching XaoS (`star.cpp`, `stard.h`,
//! and `mkstarfieldpalette`): black sky with a 16-entry blue/white star palette,
//! starry interiors, and cubic exterior density `iter^3 / 2^24`.

use crate::palette::{pack_rgb, TrueColor};
use crate::zoom::WorkerPool;

use super::{FilterId, SampleBufferView, SampleFilter, StarfieldConfig};

/// Exact 16-entry `mkstarfieldpalette` LUT from `XaoS/src/util/palette.cpp`:
/// odd indices are `(i*4, i*4, i*16)` (blue tint), even indices are `(i*16, i*16, i*16)` (white/gray),
/// and index `0` is pure black.
pub const STAR_PALETTE: [TrueColor; 16] = [
    pack_rgb(0, 0, 0),
    pack_rgb(4, 4, 16),
    pack_rgb(32, 32, 32),
    pack_rgb(12, 12, 48),
    pack_rgb(64, 64, 64),
    pack_rgb(20, 20, 80),
    pack_rgb(96, 96, 96),
    pack_rgb(28, 28, 112),
    pack_rgb(128, 128, 128),
    pack_rgb(36, 36, 144),
    pack_rgb(160, 160, 160),
    pack_rgb(44, 44, 176),
    pack_rgb(192, 192, 192),
    pack_rgb(52, 52, 208),
    pack_rgb(224, 224, 224),
    pack_rgb(60, 60, 240),
];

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
        self.apply_samples_at(src, pixels, _scratch, pool, 0, 0);
    }
}

impl StarfieldFilter {
    /// Applies the filter using absolute image coordinates for reproducible tiled exports.
    pub fn apply_samples_at(
        &self,
        src: &SampleBufferView<'_>,
        pixels: &mut [TrueColor],
        _scratch: &mut Vec<TrueColor>,
        pool: &WorkerPool,
        origin_x: usize,
        origin_y: usize,
    ) {
        let w = src.width;
        let h = src.height;
        let len = match w.checked_mul(h) {
            Some(l) if l > 0 && src.samples.len() >= l && pixels.len() >= l => l,
            _ => return,
        };
        let samples = src.samples;
        let seed_mix = (self.0.seed as u64).wrapping_mul(0xD6E8_FEB8_6659_FD93);
        let raw_density = if self.0.density.is_finite() {
            self.0.density
        } else {
            0.02
        };
        let density_scale = (raw_density / 0.02).clamp(0.025, 12.5) as f64;

        pool.par_chunks_mut(&mut pixels[..len], w, |y, row| {
            let row_off = y * w;
            for (x, px) in row.iter_mut().enumerate() {
                let s = samples[row_off + x];
                let hash = splitmix64(
                    (((x + origin_x) as u64) | (((y + origin_y) as u64) << 32)) ^ seed_mix,
                );
                let c_idx = ((hash >> 7) & 15) as usize;
                let rand24 = (hash >> 24) & 0x00ff_ffff;
                if s.is_interior() {
                    *px = STAR_PALETTE[c_idx];
                } else {
                    // Match XaoS `SMALLITER` wrapping so deep-zoom exteriors never saturate to solid static.
                    let iter_u = ((s.iter % 255) + 1) as u64;
                    let prob_num = ((iter_u * iter_u * iter_u) as f64 * density_scale) as u64;
                    *px = if prob_num > rand24 {
                        STAR_PALETTE[c_idx]
                    } else {
                        0x0000_0000
                    };
                }
            }
        });
    }
}
