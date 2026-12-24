// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Partly ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/stereogram.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/stereod.h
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

//! Deterministic Magic-Eye single-image random-dot stereogram (SIRDS) filter.
//!
//! Each scanline copies dots from its left and is seeded strictly from `(seed, row_index)`,
//! guaranteeing byte-identical output across any thread count.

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
        let _ = scratch;
        let cycle = depth_cycle(src.max_iterations);
        let count = src.width.saturating_mul(src.height).min(src.samples.len());
        let nearest = (0..count)
            .map(|idx| src.entry(idx, cycle, true))
            .filter(|&entry| entry != 0)
            .min()
            .unwrap_or(0);
        self.apply_rows(src, pixels, pool, 0, nearest);
    }
}

/// XaoS draws the depth with up to 256 palette entries.
const DEPTH_ENTRIES: u32 = 256;
/// Distances in cm, from `stereogram.cpp`.
const USER_DISTANCE: f64 = 60.0;
const ENTRY_DISTANCE: f64 = 0.3;
const MIN_DISTANCE: f64 = 25.0;

/// Number of outside entries in the palette that XaoS draws the depth with.
pub fn depth_cycle(max_iterations: u32) -> u32 {
    max_iterations.clamp(2, DEPTH_ENTRIES) - 1
}

impl StereogramFilter {
    /// Pixels between equal dots for each palette entry. The inside is the farthest.
    fn separations(&self, view_size: f64, max_iterations: u32, nearest: u32) -> Vec<usize> {
        let eyes = if self.0.eye_separation_px.is_finite() {
            self.0.eye_separation_px as f64
        } else {
            340.0
        }
        .clamp(16.0, 4096.0);
        let depth = if self.0.depth_scale.is_finite() {
            self.0.depth_scale as f64
        } else {
            1.0
        }
        .clamp(0.0, 10.0);
        let step = ENTRY_DISTANCE * depth;

        // The picture moves closer while zooming in, and starts over at a distance.
        let half = view_size / 2.0;
        let mut scale = ENTRY_DISTANCE * max_iterations as f64 + USER_DISTANCE;
        let mut closest = half * scale;
        while closest < MIN_DISTANCE && closest > 0.0 && scale.is_finite() {
            scale *= 5.0;
            closest = half * scale;
        }
        if !closest.is_finite() || closest < MIN_DISTANCE {
            closest = MIN_DISTANCE;
        }
        let start = closest - step * nearest as f64;

        (0..DEPTH_ENTRIES)
            .map(|entry| {
                let entry = if entry == 0 { DEPTH_ENTRIES - 1 } else { entry };
                let distance = (step * entry as f64 + start).max(0.0);
                ((eyes * distance / (distance + USER_DISTANCE)) as usize).max(2)
            })
            .collect()
    }

    /// Draws whole rows of a picture, starting at the even row `origin_y`. `nearest` is the
    /// smallest outside entry in the picture. Rows don't depend on each other, so exports can
    /// draw them in parts.
    pub fn apply_rows(
        &self,
        src: &SampleBufferView<'_>,
        pixels: &mut [TrueColor],
        pool: &WorkerPool,
        origin_y: usize,
        nearest: u32,
    ) {
        let w = src.width;
        let h = src.height;
        let len = match w.checked_mul(h) {
            Some(l) if l > 0 && src.samples.len() >= l && pixels.len() >= l => l,
            _ => return,
        };
        let cycle = depth_cycle(src.max_iterations);
        let separations = self.separations(src.view_size, src.max_iterations, nearest);
        let seed_base = (self.0.seed as u64).wrapping_mul(0xA24B_AED4_963E_E407);

        pool.par_chunks_mut(&mut pixels[..len], w, |y, row| {
            let mut rng = SplitMix64::new(
                seed_base ^ ((y + origin_y) as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15),
            );
            // Dots are 2 pixels wide. Both rows of a pair show the same depth.
            let samples = (y & !1) * w;
            let mut last_entry = u32::MAX;
            // Where the dot is copied from. It's left of the picture while negative.
            let mut from = 0_isize;
            let mut last_from = 0_isize;
            for x in (0..w).step_by(2) {
                let entry = src.entry(samples + x, cycle, true);
                if entry == last_entry {
                    from += 2;
                } else {
                    last_entry = entry;
                    from = x as isize - separations[entry as usize] as isize;
                }
                // A source left of the last one belongs to a point that only one eye sees.
                let hidden = from < last_from;
                if !hidden {
                    last_from = from;
                }
                for i in x..(x + 2).min(w) {
                    row[i] = if hidden || from <= 0 {
                        let shade = (rng.next_u64() >> 60) as u8;
                        pack_rgb(shade * 4, shade * 4, shade * 16)
                    } else {
                        row[from as usize + i - x]
                    };
                }
            }
        });
    }
}

#[cfg(test)]
mod phase0_tests {
    use super::*;
    use crate::palette::{ColoringSpec, FractalSample};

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
            coloring: ColoringSpec::legacy_iter(),
            palette: &crate::palette::TrueColorPalette::xaos_default(),
            palette_phase: 0.0,
            view_size: 2.0,
            pixel_scale: 1,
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
