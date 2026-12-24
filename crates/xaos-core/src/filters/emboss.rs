// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Partly ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/emboss.cpp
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

//! Gray emboss filter.

use crate::palette::{pack_rgb, TrueColor};
use crate::zoom::WorkerPool;

use super::edge::is_xaos_edge;
use super::{EdgeConfig, EdgeMode, EmbossConfig, FilterId, SampleBufferView, SampleFilter};

/// XaoS draws the fractal with a palette of 8 entries, so there are 7 outside heights.
const HEIGHTS: u32 = 7;
/// Height difference between entries, in gray levels.
const HEIGHT_STEP: u32 = 32;
/// XaoS compares points 0.1 cm apart, horizontally and vertically. That is 4 of its default pixels.
const DISTANCE: f32 = 4.0;

/// Gray relief of the picture, as in `emboss.cpp`. It ignores the palette.
pub struct EmbossFilter(pub EmbossConfig);

impl EmbossFilter {
    /// Pixels around a tile that the filter reads, with edge detection included.
    pub const HALO: usize = 8;

    /// Where the compared point is. 45 degrees gives XaoS's direction, down and to the right.
    fn offset(&self, pixel_scale: usize) -> (isize, isize) {
        let angle = if self.0.angle_deg.is_finite() {
            self.0.angle_deg
        } else {
            45.0
        };
        let (sin, cos) = angle.to_radians().sin_cos();
        let distance = (DISTANCE / pixel_scale.max(1) as f32).max(1.0) * core::f32::consts::SQRT_2;
        (
            (distance * cos).round() as isize,
            (distance * sin).round() as isize,
        )
    }

    /// Applies the filter, to the edges only if edge detection is on.
    pub fn apply_with_edges(
        &self,
        src: &SampleBufferView<'_>,
        edge: &EdgeConfig,
        pixels: &mut [TrueColor],
        scratch: &mut Vec<TrueColor>,
        pool: &WorkerPool,
    ) {
        let w = src.width;
        let h = src.height;
        let len = match w.checked_mul(h) {
            Some(l) if l > 0 && src.samples.len() >= l && pixels.len() >= l => l,
            _ => return,
        };
        scratch.resize(len, 0);
        let edge_mode = edge.enabled.then_some(match edge.mode {
            EdgeMode::Xaos2 => EdgeMode::Xaos2,
            EdgeMode::Xaos1 | EdgeMode::Sobel => EdgeMode::Xaos1,
        });
        pool.par_chunks_mut(&mut scratch[..len], w, |y, row| {
            for (x, height) in row.iter_mut().enumerate() {
                // Blended heights would make every point an edge.
                *height = if edge_mode.is_some() {
                    src.entry(y * w + x, HEIGHTS, true) * HEIGHT_STEP
                } else {
                    src.gray(y * w + x, HEIGHTS, HEIGHT_STEP)
                };
            }
        });
        let heights = &scratch[..len];
        let height = |x: usize, y: usize| -> i32 {
            if let Some(mode) = edge_mode {
                let rows = (y.saturating_sub(1) * w, y * w, (y + 1).min(h - 1) * w);
                if !is_xaos_edge(mode, heights, w, rows, x) {
                    return 0;
                }
            }
            heights[y * w + x] as i32
        };

        let (dx, dy) = self.offset(src.pixel_scale);
        let strength = if self.0.strength.is_finite() {
            self.0.strength.clamp(0.0, 2.0)
        } else {
            1.0
        };
        // XaoS calculates a wider picture for the points beyond the border. This repeats the last
        // points that have a partner instead.
        let first = |d: isize| d.min(0).unsigned_abs();
        let last = |size: usize, d: isize| (size - 1).saturating_sub(d.max(0) as usize);
        let fits = w > dx.unsigned_abs() && h > dy.unsigned_abs();

        pool.par_chunks_mut(&mut pixels[..len], w, |y, row| {
            if !fits {
                row.fill(pack_rgb(128, 128, 128));
                return;
            }
            let sy = y.clamp(first(dy), last(h, dy));
            for (x, out) in row.iter_mut().enumerate() {
                let sx = x.clamp(first(dx), last(w, dx));
                let difference = height(sx.wrapping_add_signed(dx), sy.wrapping_add_signed(dy))
                    - height(sx, sy);
                let gray = (128.0 + difference as f32 * strength).clamp(0.0, 255.0) as u8;
                *out = pack_rgb(gray, gray, gray);
            }
        });
    }
}

impl SampleFilter for EmbossFilter {
    fn id(&self) -> FilterId {
        FilterId::Emboss
    }

    fn apply_samples(
        &self,
        src: &SampleBufferView<'_>,
        pixels: &mut [TrueColor],
        scratch: &mut Vec<TrueColor>,
        pool: &WorkerPool,
    ) {
        self.apply_with_edges(src, &EdgeConfig::default(), pixels, scratch, pool);
    }
}
