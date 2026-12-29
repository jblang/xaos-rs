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
//
// Inspired by XaoS:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/anti.cpp
// XaoS is licensed under the GNU General Public License, version 2 or later.

//! Adaptive edge-only and full 2×2 / 4×4 supersampling antialiasing helpers
//! blending subpixel samples in exact linear RGB.

use crate::palette::oklab::{linear_to_srgb, srgb_to_linear};
use crate::palette::{pack_rgb, FractalSample, TrueColor};
use crate::zoom::WorkerPool;

use super::finite_or;

/// Statistics describing how many pixels were supersampled in the last AA pass.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct AntialiasStats {
    pub pixels_supersampled: usize,
    pub total_pixels: usize,
}

impl AntialiasStats {
    pub fn coverage_percent(&self) -> f64 {
        if self.total_pixels == 0 {
            0.0
        } else {
            100.0 * self.pixels_supersampled as f64 / self.total_pixels as f64
        }
    }
}

#[inline(always)]
fn max_channel_diff(a: TrueColor, b: TrueColor) -> f32 {
    let dr = (((a >> 16) & 0xFF) as i32 - ((b >> 16) & 0xFF) as i32).abs();
    let dg = (((a >> 8) & 0xFF) as i32 - ((b >> 8) & 0xFF) as i32).abs();
    let db = ((a & 0xFF) as i32 - (b & 0xFF) as i32).abs();
    dr.max(dg).max(db) as f32 / 255.0
}

/// Builds a binary contrast mask (`1` = supersample, `0` = keep) over `width × height`.
///
/// Marks a pixel only when a 4-neighbor differs in RGB contrast beyond `threshold`
/// (or crosses between interior and exterior), keeping flat interior/exterior bands fast.
pub fn detect_contrast_edges(
    width: usize,
    height: usize,
    samples: &[FractalSample],
    pixels: &[TrueColor],
    threshold: f32,
    out_mask: &mut Vec<u8>,
    pool: &WorkerPool,
) -> usize {
    let len = match width.checked_mul(height) {
        Some(l) if l > 0 && samples.len() >= l && pixels.len() >= l => l,
        _ => return 0,
    };
    out_mask.resize(len, 0);
    let thresh = finite_or(threshold, 0.08).clamp(0.01, 1.0);

    pool.par_chunks_mut(&mut out_mask[..len], width, |y, row| {
        let row_off = y * width;
        let up_off = y.saturating_sub(1) * width;
        let dn_off = (y + 1).min(height - 1) * width;
        for (x, m) in row.iter_mut().enumerate() {
            let idx = row_off + x;
            let c = pixels[idx];
            let intr = samples[idx].is_interior();
            let lx = x.saturating_sub(1);
            let rx = (x + 1).min(width - 1);

            let n_idxs = [row_off + lx, row_off + rx, up_off + x, dn_off + x];
            let mut hit = false;
            for &ni in &n_idxs {
                if samples[ni].is_interior() != intr || max_channel_diff(c, pixels[ni]) > thresh {
                    hit = true;
                    break;
                }
            }
            *m = u8::from(hit);
        }
    });

    out_mask[..len].iter().map(|&v| v as usize).sum()
}

/// Averages packed truecolor samples in exact linear RGB space.
#[inline]
pub fn average_linear_rgb(colors: &[TrueColor]) -> TrueColor {
    if colors.is_empty() {
        return 0;
    }
    let mut r = 0.0_f32;
    let mut g = 0.0_f32;
    let mut b = 0.0_f32;
    for &c in colors {
        r += srgb_to_linear(((c >> 16) & 0xFF) as u8);
        g += srgb_to_linear(((c >> 8) & 0xFF) as u8);
        b += srgb_to_linear((c & 0xFF) as u8);
    }
    let inv = 1.0 / colors.len() as f32;
    pack_rgb(
        linear_to_srgb(r * inv),
        linear_to_srgb(g * inv),
        linear_to_srgb(b * inv),
    )
}
