// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Inspired by XaoS:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/interlace.cpp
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

//! Coarse-to-fine dynamic interactive resolution controller replacing XaoS's
//! CRT-era `interlace.cpp`, with parallel bilinear upscaling.

use crate::palette::{pack_rgb, TrueColor};
use crate::zoom::WorkerPool;

use super::DynamicResConfig;

/// Adaptive hysteresis controller selecting `1×`, `2×`, or `4×` downsampling during
/// interactive motion and snapping immediately to `1×` when settled.
#[derive(Clone, Copy, Debug)]
pub struct DynamicResController {
    current_div: usize,
    fast_streak: u32,
}

impl Default for DynamicResController {
    fn default() -> Self {
        Self::new()
    }
}

impl DynamicResController {
    #[inline]
    pub const fn new() -> Self {
        Self {
            current_div: 1,
            fast_streak: 0,
        }
    }

    #[inline]
    pub const fn current_divisor(&self) -> usize {
        self.current_div
    }

    #[inline]
    pub fn reset(&mut self) {
        self.current_div = 1;
        self.fast_streak = 0;
    }

    /// Updates and returns the recommended divisor (`1`, `2`, or `4`).
    pub fn update(
        &mut self,
        config: &DynamicResConfig,
        interactive: bool,
        ema_frame_ms: f64,
    ) -> usize {
        if !config.enabled || !interactive {
            self.current_div = 1;
            self.fast_streak = 0;
            return 1;
        }
        let max_div = match config.max_divisor {
            0..=1 => 1,
            2..=3 => 2,
            _ => 4,
        };
        let target = config.target_frame_ms.max(1.0);
        if ema_frame_ms > target * 1.15 {
            self.fast_streak = 0;
            self.current_div = (self.current_div * 2).min(max_div);
        } else if ema_frame_ms > 0.0 && ema_frame_ms < target * 0.55 {
            self.fast_streak += 1;
            if self.fast_streak >= 4 && self.current_div > 1 {
                self.current_div = (self.current_div / 2).max(1);
                self.fast_streak = 0;
            }
        } else {
            self.fast_streak = 0;
        }
        self.current_div = self.current_div.min(max_div);
        self.current_div
    }
}

/// Computes ceiling-aligned render dimensions for downsampling divisor `divisor`.
#[inline]
pub fn render_dimensions(screen_w: usize, screen_h: usize, divisor: usize) -> (usize, usize) {
    let d = divisor.max(1);
    (
        screen_w.max(1).div_ceil(d).max(1),
        screen_h.max(1).div_ceil(d).max(1),
    )
}

/// Upscales `src` (`src_w × src_h`) to `dst` (`dst_w × dst_h`) via parallel bilinear filtering.
pub fn upscale_bilinear(
    src_w: usize,
    src_h: usize,
    src: &[TrueColor],
    dst_w: usize,
    dst_h: usize,
    dst: &mut [TrueColor],
    pool: &WorkerPool,
) {
    let (src_len, dst_len) = match (src_w.checked_mul(src_h), dst_w.checked_mul(dst_h)) {
        (Some(sl), Some(dl)) if sl > 0 && dl > 0 && src.len() >= sl && dst.len() >= dl => (sl, dl),
        _ => return,
    };
    if src_w == dst_w && src_h == dst_h {
        dst[..dst_len].copy_from_slice(&src[..src_len]);
        return;
    }

    let scale_x = src_w as f64 / dst_w as f64;
    let scale_y = src_h as f64 / dst_h as f64;
    let max_x = (src_w - 1) as f64;
    let max_y = (src_h - 1) as f64;

    // Precompute X column sampling parameters once instead of `dst_h` times per column.
    let x_table: Vec<(usize, usize, u32, u32)> = (0..dst_w)
        .map(|x| {
            let sx = ((x as f64 + 0.5) * scale_x - 0.5).clamp(0.0, max_x);
            let x0 = sx as usize;
            let x1 = (x0 + 1).min(src_w - 1);
            let tx = ((sx - x0 as f64) * 256.0) as u32;
            (x0, x1, tx, 256 - tx)
        })
        .collect();

    pool.par_chunks_mut(&mut dst[..dst_len], dst_w, |y, row| {
        let sy = ((y as f64 + 0.5) * scale_y - 0.5).clamp(0.0, max_y);
        let y0 = sy as usize;
        let y1 = (y0 + 1).min(src_h - 1);
        let ty = ((sy - y0 as f64) * 256.0) as u32;
        let iy = 256 - ty;
        let row0 = &src[y0 * src_w..][..src_w];
        let row1 = &src[y1 * src_w..][..src_w];

        for (out, &(x0, x1, tx, ix)) in row.iter_mut().zip(x_table.iter()) {

            let c00 = row0[x0];
            let c10 = row0[x1];
            let c01 = row1[x0];
            let c11 = row1[x1];
            let w00 = ix * iy;
            let w10 = tx * iy;
            let w01 = ix * ty;
            let w11 = tx * ty;

            let r = ((((c00 >> 16) & 0xFF) * w00
                + ((c10 >> 16) & 0xFF) * w10
                + ((c01 >> 16) & 0xFF) * w01
                + ((c11 >> 16) & 0xFF) * w11)
                >> 16) as u8;
            let g = ((((c00 >> 8) & 0xFF) * w00
                + ((c10 >> 8) & 0xFF) * w10
                + ((c01 >> 8) & 0xFF) * w01
                + ((c11 >> 8) & 0xFF) * w11)
                >> 16) as u8;
            let b = (((c00 & 0xFF) * w00
                + (c10 & 0xFF) * w10
                + (c01 & 0xFF) * w01
                + (c11 & 0xFF) * w11)
                >> 16) as u8;
            *out = pack_rgb(r, g, b);
        }
    });
}
