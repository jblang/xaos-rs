// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Inspired by XaoS:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/rotate.cpp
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

//! Overscanned bilinear and Catmull-Rom bicubic image rotation with exact bidirectional
//! screen↔overscan coordinate mapping.

use core::f64::consts::TAU;

use crate::palette::{pack_rgb, TrueColor};
use crate::zoom::WorkerPool;

/// Even-aligned overscanned square dimension guaranteeing corner coverage at any angle.
#[inline]
pub fn overscan_size(width: usize, height: usize) -> usize {
    let w = width.max(1) as f64;
    let h = height.max(1) as f64;
    let diag = w.hypot(h).ceil() as usize + 2;
    (diag + 1) & !1
}

/// Maps a screen pixel `(sx, sy)` into overscan/source coordinates `(rx, ry)`.
#[inline]
pub fn screen_to_overscan(
    sx: f64,
    sy: f64,
    dst_w: usize,
    dst_h: usize,
    src_w: usize,
    src_h: usize,
    angle_rad: f64,
) -> (f64, f64) {
    let dcx = dst_w as f64 * 0.5;
    let dcy = dst_h as f64 * 0.5;
    let scx = src_w as f64 * 0.5;
    let scy = src_h as f64 * 0.5;
    let dx = sx - dcx;
    let dy = sy - dcy;
    if angle_rad == 0.0 {
        return (scx + dx, scy + dy);
    }
    let (sin_a, cos_a) = angle_rad.sin_cos();
    (scx + dx * cos_a + dy * sin_a, scy - dx * sin_a + dy * cos_a)
}

/// Exact inverse of [`screen_to_overscan`].
#[inline]
pub fn overscan_to_screen(
    rx: f64,
    ry: f64,
    dst_w: usize,
    dst_h: usize,
    src_w: usize,
    src_h: usize,
    angle_rad: f64,
) -> (f64, f64) {
    let dcx = dst_w as f64 * 0.5;
    let dcy = dst_h as f64 * 0.5;
    let scx = src_w as f64 * 0.5;
    let scy = src_h as f64 * 0.5;
    let dx = rx - scx;
    let dy = ry - scy;
    if angle_rad == 0.0 {
        return (dcx + dx, dcy + dy);
    }
    let (sin_a, cos_a) = angle_rad.sin_cos();
    (dcx + dx * cos_a - dy * sin_a, dcy + dx * sin_a + dy * cos_a)
}

#[inline(always)]
fn sample_bilinear(src: &[TrueColor], src_w: usize, src_h: usize, fx: f64, fy: f64) -> TrueColor {
    let max_x = (src_w - 1) as f64;
    let max_y = (src_h - 1) as f64;
    let cx = fx.clamp(0.0, max_x);
    let cy = fy.clamp(0.0, max_y);
    let x0 = cx as usize;
    let y0 = cy as usize;
    let x1 = (x0 + 1).min(src_w - 1);
    let y1 = (y0 + 1).min(src_h - 1);

    let tx = ((cx - x0 as f64) * 256.0) as u32;
    let ty = ((cy - y0 as f64) * 256.0) as u32;
    let ix = 256 - tx;
    let iy = 256 - ty;

    let row0 = y0 * src_w;
    let row1 = y1 * src_w;
    let c00 = src[row0 + x0];
    let c10 = src[row0 + x1];
    let c01 = src[row1 + x0];
    let c11 = src[row1 + x1];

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
    pack_rgb(r, g, b)
}

#[inline(always)]
fn catmull_rom_weights(t: f32) -> [f32; 4] {
    let t2 = t * t;
    let t3 = t2 * t;
    [
        0.5 * (-t + 2.0 * t2 - t3),
        0.5 * (2.0 - 5.0 * t2 + 3.0 * t3),
        0.5 * (t + 4.0 * t2 - 3.0 * t3),
        0.5 * (-t2 + t3),
    ]
}

#[inline(always)]
fn sample_bicubic(src: &[TrueColor], src_w: usize, src_h: usize, fx: f64, fy: f64) -> TrueColor {
    let max_x = (src_w - 1) as isize;
    let max_y = (src_h - 1) as isize;
    let cx = fx.clamp(0.0, max_x as f64);
    let cy = fy.clamp(0.0, max_y as f64);
    let ix = cx.floor() as isize;
    let iy = cy.floor() as isize;
    let wx = catmull_rom_weights((cx - ix as f64) as f32);
    let wy = catmull_rom_weights((cy - iy as f64) as f32);

    let mut acc_r = 0.0_f32;
    let mut acc_g = 0.0_f32;
    let mut acc_b = 0.0_f32;

    for (j, &w_y) in wy.iter().enumerate() {
        let sy = (iy + j as isize - 1).clamp(0, max_y) as usize;
        let row_off = sy * src_w;
        let mut rr = 0.0_f32;
        let mut rg = 0.0_f32;
        let mut rb = 0.0_f32;
        for (i, &w_x) in wx.iter().enumerate() {
            let sx = (ix + i as isize - 1).clamp(0, max_x) as usize;
            let c = src[row_off + sx];
            rr += ((c >> 16) & 0xFF) as f32 * w_x;
            rg += ((c >> 8) & 0xFF) as f32 * w_x;
            rb += (c & 0xFF) as f32 * w_x;
        }
        acc_r += rr * w_y;
        acc_g += rg * w_y;
        acc_b += rb * w_y;
    }

    pack_rgb(
        acc_r.round().clamp(0.0, 255.0) as u8,
        acc_g.round().clamp(0.0, 255.0) as u8,
        acc_b.round().clamp(0.0, 255.0) as u8,
    )
}

/// Rotates `src` (`src_w × src_h`) into `dst` (`dst_w × dst_h`) using bilinear resampling.
#[allow(clippy::too_many_arguments)]
pub fn rotate_image_bilinear(
    src_w: usize,
    src_h: usize,
    src: &[TrueColor],
    dst_w: usize,
    dst_h: usize,
    dst: &mut [TrueColor],
    angle_rad: f64,
    pool: &WorkerPool,
) {
    let (src_len, dst_len) = match (src_w.checked_mul(src_h), dst_w.checked_mul(dst_h)) {
        (Some(sl), Some(dl)) if sl > 0 && dl > 0 && src.len() >= sl && dst.len() >= dl => (sl, dl),
        _ => return,
    };
    let wrapped = if angle_rad.is_finite() {
        angle_rad.rem_euclid(TAU)
    } else {
        0.0
    };
    if (wrapped < 1e-9 || (TAU - wrapped) < 1e-9) && src_w == dst_w && src_h == dst_h {
        dst[..dst_len].copy_from_slice(&src[..src_len]);
        return;
    }

    let (sin_a, cos_a) = wrapped.sin_cos();
    let dcx = dst_w as f64 * 0.5;
    let dcy = dst_h as f64 * 0.5;
    let scx = src_w as f64 * 0.5;
    let scy = src_h as f64 * 0.5;

    pool.par_chunks_mut(&mut dst[..dst_len], dst_w, |y, row| {
        let dy = y as f64 + 0.5 - dcy;
        let dx0 = 0.5 - dcx;
        let mut rx = scx + dx0 * cos_a + dy * sin_a - 0.5;
        let mut ry = scy - dx0 * sin_a + dy * cos_a - 0.5;
        for out in row.iter_mut() {
            *out = sample_bilinear(&src[..src_len], src_w, src_h, rx, ry);
            rx += cos_a;
            ry -= sin_a;
        }
    });
}

/// Rotates `src` (`src_w × src_h`) into `dst` (`dst_w × dst_h`) using 4×4 Catmull-Rom bicubic resampling.
#[allow(clippy::too_many_arguments)]
pub fn rotate_image_bicubic(
    src_w: usize,
    src_h: usize,
    src: &[TrueColor],
    dst_w: usize,
    dst_h: usize,
    dst: &mut [TrueColor],
    angle_rad: f64,
    pool: &WorkerPool,
) {
    let (src_len, dst_len) = match (src_w.checked_mul(src_h), dst_w.checked_mul(dst_h)) {
        (Some(sl), Some(dl)) if sl > 0 && dl > 0 && src.len() >= sl && dst.len() >= dl => (sl, dl),
        _ => return,
    };
    let wrapped = if angle_rad.is_finite() {
        angle_rad.rem_euclid(TAU)
    } else {
        0.0
    };
    if (wrapped < 1e-9 || (TAU - wrapped) < 1e-9) && src_w == dst_w && src_h == dst_h {
        dst[..dst_len].copy_from_slice(&src[..src_len]);
        return;
    }

    let (sin_a, cos_a) = wrapped.sin_cos();
    let dcx = dst_w as f64 * 0.5;
    let dcy = dst_h as f64 * 0.5;
    let scx = src_w as f64 * 0.5;
    let scy = src_h as f64 * 0.5;

    pool.par_chunks_mut(&mut dst[..dst_len], dst_w, |y, row| {
        let dy = y as f64 + 0.5 - dcy;
        let dx0 = 0.5 - dcx;
        let mut rx = scx + dx0 * cos_a + dy * sin_a - 0.5;
        let mut ry = scy - dx0 * sin_a + dy * cos_a - 0.5;
        for out in row.iter_mut() {
            *out = sample_bicubic(&src[..src_len], src_w, src_h, rx, ry);
            rx += cos_a;
            ry -= sin_a;
        }
    });
}
