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

//! CPU vector and Unicode text composition, including scanline-band output.
use cosmic_text::{Align, Attrs, Buffer, Color, FontSystem, Metrics, Shaping, SwashCache};
use tiny_skia::{FillRule, Paint, PathBuilder, Pixmap, Stroke, Transform};
use xaos_core::overlay::{OverlayScene, TextAlignH, TextAlignV};
use xaos_core::viewport::ComplexRect;

fn composite(pixels: &mut [u32], width: usize, band_y: usize, pixmap: &Pixmap, x: usize, y: usize) {
    let band_height = pixels.len() / width;
    let source_width = pixmap.width() as usize;
    let copy_width = source_width.min(width.saturating_sub(x));
    for row in y.max(band_y)..(y + pixmap.height() as usize).min(band_y + band_height) {
        let source = &pixmap.pixels()[(row - y) * source_width..][..copy_width];
        let destination = &mut pixels[(row - band_y) * width + x..][..copy_width];
        for (dst, c) in destination.iter_mut().zip(source) {
            let a = c.alpha() as u32;
            let blend = |shift: u32, premul: u8| {
                ((premul as u32 + (((*dst >> shift) & 255) * (255 - a) + 127) / 255).min(255))
                    << shift
            };
            *dst = blend(16, c.red()) | blend(8, c.green()) | blend(0, c.blue());
        }
    }
}

fn rounded_panel(x: f32, y: f32, width: f32, height: f32, radius: f32) -> Option<tiny_skia::Path> {
    let r = radius.min(width * 0.5).min(height * 0.5);
    let k = r * 0.552_284_8;
    let (right, bottom) = (x + width, y + height);
    let mut path = PathBuilder::new();
    path.move_to(x + r, y);
    path.line_to(right - r, y);
    path.cubic_to(right - r + k, y, right, y + r - k, right, y + r);
    path.line_to(right, bottom - r);
    path.cubic_to(
        right,
        bottom - r + k,
        right - r + k,
        bottom,
        right - r,
        bottom,
    );
    path.line_to(x + r, bottom);
    path.cubic_to(x + r - k, bottom, x, bottom - r + k, x, bottom - r);
    path.line_to(x, y + r);
    path.cubic_to(x, y + r - k, x + r - k, y, x + r, y);
    path.close();
    path.finish()
}

pub struct CpuOverlay {
    fonts: Option<FontSystem>,
    cache: SwashCache,
}
impl Default for CpuOverlay {
    fn default() -> Self {
        Self::new()
    }
}
impl CpuOverlay {
    pub fn new() -> Self {
        Self {
            fonts: None,
            cache: SwashCache::new(),
        }
    }

    #[allow(clippy::too_many_arguments)]
    pub fn paint_band(
        &mut self,
        scene: &OverlayScene,
        rect: &ComplexRect,
        angle: f64,
        width: usize,
        height: usize,
        y0: usize,
        pixels: &mut [u32],
    ) {
        if width == 0 || height == 0 || pixels.is_empty() {
            return;
        }
        let band_h = pixels.len() / width;
        if scene.screen_blanked {
            pixels.fill(0);
        }
        if scene.lines.is_empty() && !scene.grid.enabled && scene.subtitles.is_empty() {
            return;
        }
        let Some(mut pixmap) = Pixmap::new(width as u32, band_h as u32) else {
            return;
        };
        let mut line = |start: (f64, f64),
                        end: (f64, f64),
                        c: xaos_core::overlay::OverlayColor,
                        alpha: f32,
                        thickness: f32| {
            let mut path = PathBuilder::new();
            path.move_to(start.0 as f32, start.1 as f32 - y0 as f32);
            path.line_to(end.0 as f32, end.1 as f32 - y0 as f32);
            if let Some(path) = path.finish() {
                let mut paint = Paint::default();
                paint.set_color_rgba8(c.r, c.g, c.b, (c.a as f32 * alpha.clamp(0.0, 1.0)) as u8);
                paint.anti_alias = true;
                pixmap.stroke_path(
                    &path,
                    &paint,
                    &Stroke {
                        width: thickness.max(0.1),
                        ..Stroke::default()
                    },
                    Transform::identity(),
                    None,
                );
            }
        };
        if scene.grid.enabled && !scene.screen_blanked {
            for grid in scene
                .grid
                .project_rotated(rect, width as f64, height as f64, angle)
            {
                line(
                    grid.start_px,
                    grid.end_px,
                    if grid.is_axis {
                        scene.grid.axis_color
                    } else {
                        scene.grid.line_color
                    },
                    1.0,
                    1.0,
                );
            }
        }
        for item in &scene.lines {
            if let (Some(start), Some(end)) = (
                item.start
                    .project_rotated(rect, width as f64, height as f64, angle),
                item.end
                    .project_rotated(rect, width as f64, height as f64, angle),
            ) {
                line(start, end, item.color, item.alpha, item.width_px);
            }
        }
        composite(pixels, width, y0, &pixmap, 0, y0);
        // As in the UI, hide_messages applies to notifications, not subtitles.
        for item in &scene.subtitles {
            if item.alpha <= 0.001 || item.text.is_empty() {
                continue;
            }
            // UI sizes are logical points, not output pixels. Scale a 720p canvas
            // to HD/4K exports while keeping small previews readable.
            let scale = (width as f32 / 1280.0).min(height as f32 / 720.0).max(1.0);
            let pad_x = 18.0 * scale;
            let pad_y = 10.0 * scale;
            let margin = 8.0 * scale;
            let fonts = self.fonts.get_or_insert_with(FontSystem::new);
            let size = item.display_font_size().min(512.0) * scale;
            let mut buffer = Buffer::new(fonts, Metrics::new(size, size * 1.32));
            buffer.set_size(
                fonts,
                Some((width as f32 - 2.0 * (margin + pad_x)).max(1.0)),
                None,
            );
            let alignment = match item.h_align {
                TextAlignH::Left => Align::Left,
                TextAlignH::Center => Align::Center,
                TextAlignH::Right => Align::Right,
            };
            buffer.set_text(
                fonts,
                &item.text,
                &Attrs::new(),
                Shaping::Advanced,
                Some(alignment),
            );
            buffer.shape_until_scroll(fonts, false);
            let text_w = buffer
                .layout_runs()
                .map(|run| run.line_w)
                .fold(0.0_f32, f32::max)
                .ceil()
                .max(1.0);
            // Fit the panel to the text and align each line inside that panel.
            buffer.set_size(fonts, Some(text_w), None);
            buffer.shape_until_scroll(fonts, false);
            let text_h = buffer
                .layout_runs()
                .map(|run| run.line_top + run.line_height)
                .fold(0.0_f32, f32::max);
            let panel_w = text_w + 2.0 * pad_x;
            let panel_h = text_h + 2.0 * pad_y;
            let raw_x = match item.h_align {
                TextAlignH::Left => 24.0 * scale,
                TextAlignH::Center => (width as f32 - panel_w) * 0.5,
                TextAlignH::Right => width as f32 - panel_w - 24.0 * scale,
            };
            let raw_y = match item.v_align {
                TextAlignV::Top => 32.0 * scale,
                TextAlignV::Center => (height as f32 - panel_h) * 0.5,
                TextAlignV::Bottom => height as f32 - panel_h - 84.0 * scale,
            };
            let left = raw_x.clamp(margin, (width as f32 - panel_w - margin).max(margin));
            let top = raw_y.clamp(margin, (height as f32 - panel_h - margin).max(margin));
            if !scene.screen_blanked {
                // Rasterize in panel coordinates before clipping to the band.
                // Translating/clipping Bezier curves separately for each band can
                // otherwise change edge coverage by one pixel.
                let x = left.floor() as usize;
                let y = top.floor() as usize;
                let panel = rounded_panel(
                    left - x as f32,
                    top - y as f32,
                    panel_w,
                    panel_h,
                    10.0 * scale,
                );
                let background = Pixmap::new(
                    (panel_w.ceil() as usize + 1).min(width.saturating_sub(x)) as u32,
                    (panel_h.ceil() as usize + 1).min(height.saturating_sub(y)) as u32,
                );
                if let (Some(panel), Some(mut background)) = (panel, background) {
                    let mut paint = Paint::default();
                    paint.set_color_rgba8(12, 14, 20, (205.0 * item.alpha.clamp(0.0, 1.0)) as u8);
                    paint.anti_alias = true;
                    background.fill_path(
                        &panel,
                        &paint,
                        FillRule::Winding,
                        Transform::identity(),
                        None,
                    );
                    composite(pixels, width, y0, &background, x, y);
                }
            }
            let c = item.color;
            buffer.draw(
                fonts,
                &mut self.cache,
                Color::rgba(
                    c.r,
                    c.g,
                    c.b,
                    (c.a as f32 * item.alpha.clamp(0.0, 1.0)) as u8,
                ),
                |x, y, w, h, c| {
                    for dy in 0..h {
                        for dx in 0..w {
                            let px = x + dx as i32 + (left + pad_x) as i32;
                            let py = y + dy as i32 + (top + pad_y) as i32 - y0 as i32;
                            if px < 0 || py < 0 || px >= width as i32 || py >= band_h as i32 {
                                continue;
                            }
                            let dst = &mut pixels[py as usize * width + px as usize];
                            let a = c.a() as u32;
                            let mix =
                                |old: u32, new: u8| (old * (255 - a) + new as u32 * a + 127) / 255;
                            *dst = (mix((*dst >> 16) & 255, c.r()) << 16)
                                | (mix((*dst >> 8) & 255, c.g()) << 8)
                                | mix(*dst & 255, c.b());
                        }
                    }
                },
            );
        }
    }
}
