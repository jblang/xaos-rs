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

//! Pure-`std` anti-aliased CPU rasterizer for [`OverlayScene`] vector geometry
//! and Cartesian grids.

use crate::palette::TrueColor;
use crate::viewport::ComplexRect;

use super::{OverlayColor, OverlayScene};

#[inline]
fn blend_pixel(
    pixels: &mut [TrueColor],
    width: usize,
    height: usize,
    x: i32,
    y: i32,
    color: OverlayColor,
    coverage: f64,
) {
    if x < 0 || y < 0 || x as usize >= width || y as usize >= height {
        return;
    }
    let alpha = ((color.a as f64 / 255.0) * coverage).clamp(0.0, 1.0);
    if alpha <= 0.001 {
        return;
    }
    let inv = 1.0 - alpha;
    let idx = y as usize * width + x as usize;
    let dst = pixels[idx];
    let dr = ((dst >> 16) & 0xFF) as f64;
    let dg = ((dst >> 8) & 0xFF) as f64;
    let db = (dst & 0xFF) as f64;
    let r = (color.r as f64 * alpha + dr * inv).round().clamp(0.0, 255.0) as u32;
    let g = (color.g as f64 * alpha + dg * inv).round().clamp(0.0, 255.0) as u32;
    let b = (color.b as f64 * alpha + db * inv).round().clamp(0.0, 255.0) as u32;
    pixels[idx] = (r << 16) | (g << 8) | b;
}

#[inline]
fn frac(x: f64) -> f64 {
    x - x.floor()
}

/// Liang-Barsky line clipping against `[0, w - 1] × [0, h - 1]` so off-screen endpoints
/// are clipped cleanly before converting to `i32`.
fn clip_line_to_viewport(
    mut x0: f64,
    mut y0: f64,
    mut x1: f64,
    mut y1: f64,
    width: usize,
    height: usize,
) -> Option<(f64, f64, f64, f64)> {
    if !(x0.is_finite() && y0.is_finite() && x1.is_finite() && y1.is_finite()) {
        return None;
    }
    let max_x = (width as f64 - 1.0).max(0.0);
    let max_y = (height as f64 - 1.0).max(0.0);
    // Preserve `Screen { x: 1.0, y: 1.0 }` border lines projecting to `width` / `height`.
    if (x0 - width as f64).abs() <= 1e-6 {
        x0 = max_x;
    }
    if (x1 - width as f64).abs() <= 1e-6 {
        x1 = max_x;
    }
    if (y0 - height as f64).abs() <= 1e-6 {
        y0 = max_y;
    }
    if (y1 - height as f64).abs() <= 1e-6 {
        y1 = max_y;
    }
    let dx = x1 - x0;
    let dy = y1 - y0;
    let mut t0 = 0.0_f64;
    let mut t1 = 1.0_f64;
    let checks = [(-dx, x0), (dx, max_x - x0), (-dy, y0), (dy, max_y - y0)];
    for (p, q) in checks {
        if p == 0.0 {
            if q < 0.0 {
                return None;
            }
        } else {
            let t = q / p;
            if p < 0.0 {
                if t > t1 {
                    return None;
                }
                if t > t0 {
                    t0 = t;
                }
            } else {
                if t < t0 {
                    return None;
                }
                if t < t1 {
                    t1 = t;
                }
            }
        }
    }
    let ox0 = x0;
    let oy0 = y0;
    x0 = ox0 + t0 * dx;
    y0 = oy0 + t0 * dy;
    x1 = ox0 + t1 * dx;
    y1 = oy0 + t1 * dy;
    Some((x0, y0, x1, y1))
}

/// Draws an anti-aliased line using Xiaolin Wu's algorithm with Liang-Barsky viewport clipping.
#[allow(clippy::too_many_arguments)]
fn draw_line_aa(
    pixels: &mut [TrueColor],
    width: usize,
    height: usize,
    mut x0: f64,
    mut y0: f64,
    mut x1: f64,
    mut y1: f64,
    color: OverlayColor,
) {
    if color.a == 0 || width == 0 || height == 0 {
        return;
    }
    let Some((cx0, cy0, cx1, cy1)) = clip_line_to_viewport(x0, y0, x1, y1, width, height) else {
        return;
    };
    x0 = cx0;
    y0 = cy0;
    x1 = cx1;
    y1 = cy1;
    let steep = (y1 - y0).abs() > (x1 - x0).abs();
    if steep {
        core::mem::swap(&mut x0, &mut y0);
        core::mem::swap(&mut x1, &mut y1);
    }
    if x0 > x1 {
        core::mem::swap(&mut x0, &mut x1);
        core::mem::swap(&mut y0, &mut y1);
    }
    let dx = x1 - x0;
    let dy = y1 - y0;
    let gradient = if dx.abs() < 1e-12 { 0.0 } else { dy / dx };

    let x_start = x0.round() as i32;
    let x_end = x1.round() as i32;

    let mut intery = y0 + gradient * (x_start as f64 - x0);
    for x in x_start..=x_end {
        let yi = intery.floor() as i32;
        let f = frac(intery);
        if steep {
            blend_pixel(pixels, width, height, yi, x, color, 1.0 - f);
            blend_pixel(pixels, width, height, yi + 1, x, color, f);
        } else {
            blend_pixel(pixels, width, height, x, yi, color, 1.0 - f);
            blend_pixel(pixels, width, height, x, yi + 1, color, f);
        }
        intery += gradient;
    }
}

/// Composites `scene`'s Cartesian grid and vector line primitives onto `pixels`
/// without touching any `ZoomEngine` sample buffer.
pub fn render_overlay_scene_cpu(
    scene: &OverlayScene,
    rect: &ComplexRect,
    width: usize,
    height: usize,
    pixels: &mut [TrueColor],
) {
    render_overlay_scene_cpu_rotated(scene, rect, width, height, 0.0, pixels);
}

/// Like [`render_overlay_scene_cpu`], rotating complex-space grid and line primitives by `angle_rad`.
pub fn render_overlay_scene_cpu_rotated(
    scene: &OverlayScene,
    rect: &ComplexRect,
    width: usize,
    height: usize,
    angle_rad: f64,
    pixels: &mut [TrueColor],
) {
    if width == 0 || height == 0 {
        return;
    }
    let Some(len) = width.checked_mul(height) else {
        return;
    };
    if pixels.len() < len {
        return;
    }
    let wf = width as f64;
    let hf = height as f64;

    if scene.screen_blanked {
        pixels[..len].fill(0);
    }

    if scene.grid.enabled && !scene.screen_blanked {
        for line in scene.grid.project_rotated(rect, wf, hf, angle_rad) {
            let color = if line.is_axis {
                scene.grid.axis_color
            } else {
                scene.grid.line_color
            };
            draw_line_aa(
                pixels,
                width,
                height,
                line.start_px.0,
                line.start_px.1,
                line.end_px.0,
                line.end_px.1,
                color,
            );
        }
    }

    for item in &scene.lines {
        if item.alpha <= 0.001 {
            continue;
        }
        let (Some((x0, y0)), Some((x1, y1))) = (
            item.start.project_rotated(rect, wf, hf, angle_rad),
            item.end.project_rotated(rect, wf, hf, angle_rad),
        ) else {
            continue;
        };
        let eff_alpha = (item.color.a as f32 * item.alpha.clamp(0.0, 1.0))
            .round()
            .clamp(0.0, 255.0) as u8;
        let color = item.color.with_alpha(eff_alpha);
        draw_line_aa(pixels, width, height, x0, y0, x1, y1, color);
    }
}
