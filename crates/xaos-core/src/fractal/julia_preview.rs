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
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/docalc.h
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/julia.cpp
// XaoS is licensed under the GNU General Public License, version 2 or later.

//! Fast 4-wide SIMD formula thumbnail rendering and cached live Julia preview
//! renderer sharing a compact persistent worker pool.

use crate::bigfixed::BigFixed;
use crate::palette::{FractalSample, TrueColor, TrueColorPalette};
use crate::viewport::Viewport;
use crate::zoom::WorkerPool;

use super::{Formula, FormulaEvaluator, FractalMode, FractalSpec, PixelEvaluator, PlaneTransform};

#[derive(Clone, Debug, PartialEq, Eq)]
struct PreviewKey {
    formula: Formula,
    seed_re_bits: u64,
    seed_im_bits: u64,
    plane: PlaneTransform,
    bailout_bits: u64,
    max_iterations: u32,
    width: usize,
    height: usize,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct ColorKey {
    palette_len: usize,
    interior: TrueColor,
    fingerprint: u64,
    smooth: bool,
    phase_bits: u32,
}

impl ColorKey {
    fn from_palette(palette: &TrueColorPalette, smooth: bool, phase: f32) -> Self {
        let len = palette.cycle_len();
        // FNV-1a stride sample across the LUT so any color edit invalidates the cache.
        let mut h: u64 = 0xcbf2_9ce4_8422_2325;
        let step = (len / 32).max(1);
        let mut i = 0usize;
        while i < len {
            h ^= palette.exterior(i as u32) as u64;
            h = h.wrapping_mul(0x0100_0000_01b3);
            i += step;
        }
        Self {
            palette_len: len,
            interior: palette.interior(),
            fingerprint: h,
            smooth,
            phase_bits: phase.to_bits(),
        }
    }
}

/// Renders a thumbnail with the formula's default view/mode and discrete iteration colors.
pub fn render_formula_thumbnail(
    formula: impl Into<Formula>,
    width: usize,
    height: usize,
    max_iterations: u32,
    palette: &TrueColorPalette,
) -> Vec<TrueColor> {
    let formula = formula.into();
    let viewport = formula.default_viewport();
    let mut spec = FractalSpec::for_formula(formula);
    spec.max_iterations = max_iterations;
    let mut job = ThumbnailJob::new(spec, &viewport, width, height);
    job.draw_rows(height, palette, 0.0);
    job.into_pixels()
}

/// A thumbnail drawn some rows at a time, so that a slow user formula can be spread over
/// several frames of the interface.
pub struct ThumbnailJob {
    spec: FractalSpec,
    left: f64,
    top: f64,
    step_x: f64,
    step_y: f64,
    width: usize,
    height: usize,
    next_row: usize,
    pixels: Vec<TrueColor>,
}

impl ThumbnailJob {
    /// Prepares a thumbnail of `spec` at `viewport` in discrete iteration colors, without
    /// periodicity checks.
    pub fn new(mut spec: FractalSpec, viewport: &Viewport, width: usize, height: usize) -> Self {
        spec.max_iterations = spec.max_iterations.max(16);
        spec.use_periodicity = false;
        let rect = viewport.complex_rect(width, height);
        Self {
            left: rect.origin_x.to_f64() - rect.half_width,
            top: rect.origin_y.to_f64() - rect.half_height,
            step_x: rect.width() / width.max(1) as f64,
            step_y: rect.height() / height.max(1) as f64,
            spec,
            width,
            height,
            next_row: 0,
            pixels: vec![0; width * height],
        }
    }

    pub fn is_done(&self) -> bool {
        self.width == 0 || self.next_row >= self.height
    }

    pub fn size(&self) -> (usize, usize) {
        (self.width, self.height)
    }

    /// Draws up to `rows` more rows, with the palette shifted by `phase`, which is less than its
    /// length. Returns true when the thumbnail is complete.
    pub fn draw_rows(&mut self, rows: usize, palette: &TrueColorPalette, phase: f32) -> bool {
        if self.is_done() {
            return true;
        }
        let evaluator = FormulaEvaluator::from_spec(&self.spec, 0.0);
        let (width, step_x) = (self.width, self.step_x);
        let end = self.height.min(self.next_row + rows.max(1));
        for y in self.next_row..end {
            let cy = self.top + y as f64 * self.step_y;
            let row = &mut self.pixels[y * width..(y + 1) * width];
            let mut x = 0usize;
            while x + 4 <= width {
                let x0 = self.left + x as f64 * step_x;
                let cx4 = [x0, x0 + step_x, x0 + 2.0 * step_x, x0 + 3.0 * step_x];
                let s4 = evaluator.evaluate_4_samples(cx4, [cy; 4], false);
                for lane in 0..4 {
                    row[x + lane] = palette.color_of_prewrapped(s4[lane], false, phase);
                }
                x += 4;
            }
            while x < width {
                let cx = self.left + x as f64 * step_x;
                let s = evaluator.evaluate_sample(cx, cy, false);
                row[x] = palette.color_of_prewrapped(s, false, phase);
                x += 1;
            }
        }
        self.next_row = end;
        self.is_done()
    }

    /// The pixels, row by row. Rows not drawn yet are 0.
    pub fn pixels(&self) -> &[TrueColor] {
        &self.pixels
    }

    pub fn into_pixels(self) -> Vec<TrueColor> {
        self.pixels
    }
}

/// Draws the small Julia set of XaoS's fast Julia mode, `size` pixels wide and high.
///
/// Returns `None` for user formulas and others without XaoS's fast algorithm, where the original calculates the
/// preview like any other picture. The fast one covers |z| < 2, leaves the plane and the bailout
/// setting out, and always colors by iteration. Points outside the disc get the first color.
pub fn render_julia_disc(
    formula: &Formula,
    (seed_re, seed_im): (f64, f64),
    size: usize,
    palette: &TrueColorPalette,
    phase: f32,
) -> Option<Vec<TrueColor>> {
    use crate::fractal::FormulaId::*;
    let formula = formula.built_in()?;
    if !matches!(
        formula,
        Mandel
            | Mandel3
            | Mandel4
            | Mandel5
            | Mandel6
            | Mandel9
            | Mbar
            | Barnsley
            | Barnsley2
            | Barnsley3
            | Symbarn
    ) {
        return None;
    }
    // `docalc.h` compares |z|² with the radius, and stops after `QMAX` iterations.
    const RADIUS: f64 = 2.0;
    const ITERATIONS: u32 = 1000;
    // The original counts in a byte, starting over at the end of a palette of up to 256 colors.
    let cycle = palette.cycle_len().min(255) as u32;
    let spec = FractalSpec {
        mode: FractalMode::Julia {
            seed_re: BigFixed::from_f64(seed_re, 2),
            seed_im: BigFixed::from_f64(seed_im, 2),
        },
        z0_offset: (0.0, 0.0),
        bailout_sq: RADIUS,
        max_iterations: ITERATIONS,
        ..FractalSpec::for_formula(formula)
    };
    let evaluator = FormulaEvaluator::from_spec(&spec, 0.0);
    let step = 2.0 * RADIUS / size as f64;
    let wrapped_phase = phase.rem_euclid(palette.cycle_len() as f32);
    let mut pixels = Vec::with_capacity(size * size);
    for y in 0..size {
        let im = -RADIUS + (y as f64 + 0.5) * step;
        for x in 0..size {
            let re = -RADIUS + (x as f64 + 0.5) * step;
            let sample = if re * re + im * im >= RADIUS * RADIUS {
                FractalSample::exterior_discrete(0)
            } else {
                evaluator.evaluate_sample(re, im, false)
            };
            // The first iteration always runs, and the first color stands for it.
            let shown = if sample.is_interior() {
                sample
            } else {
                FractalSample::exterior_discrete(sample.iter.saturating_sub(1) % cycle)
            };
            pixels.push(palette.color_of_prewrapped(shown, false, wrapped_phase));
        }
    }
    Some(pixels)
}

/// Interactive truecolor Julia preview renderer with sample caching, 180° origin-symmetry
/// mirroring (zero seam at `x = 0`), and instant palette recoloring.
pub struct JuliaPreviewRenderer {
    pool: WorkerPool,
    samples: Vec<FractalSample>,
    pixels: Vec<TrueColor>,
    last_sample_key: Option<PreviewKey>,
    last_color_key: Option<ColorKey>,
}

impl Default for JuliaPreviewRenderer {
    fn default() -> Self {
        Self::new()
    }
}

impl JuliaPreviewRenderer {
    pub fn new() -> Self {
        let num_threads = std::thread::available_parallelism()
            .map(|n| n.get().clamp(1, 4))
            .unwrap_or(1);
        Self {
            pool: WorkerPool::new(num_threads),
            samples: Vec::new(),
            pixels: Vec::new(),
            last_sample_key: None,
            last_color_key: None,
        }
    }

    /// Renders a live Julia preview for `(seed_re, seed_im)` using `base_spec`'s formula,
    /// plane, and bailout settings, returning the cached packed `0x00RRGGBB` buffer.
    #[allow(clippy::too_many_arguments)]
    pub fn render_julia(
        &mut self,
        base_spec: &FractalSpec,
        seed_re: f64,
        seed_im: f64,
        width: usize,
        height: usize,
        max_iterations: u32,
        palette: &TrueColorPalette,
        smooth: bool,
        palette_phase: f32,
    ) -> &[TrueColor] {
        if width == 0 || height == 0 {
            self.pixels.clear();
            return &self.pixels;
        }

        let bailout_sq = base_spec.bailout_sq.max(0.0);
        let max_iter = max_iterations.clamp(32, 256);
        let sample_key = PreviewKey {
            formula: base_spec.formula.clone(),
            seed_re_bits: seed_re.to_bits(),
            seed_im_bits: seed_im.to_bits(),
            plane: base_spec.plane,
            bailout_bits: bailout_sq.to_bits(),
            max_iterations: max_iter,
            width,
            height,
        };
        let color_key = ColorKey::from_palette(palette, smooth, palette_phase);

        let needs_samples = self.last_sample_key.as_ref() != Some(&sample_key)
            || self.samples.len() != width * height;
        let needs_color = needs_samples
            || self.last_color_key != Some(color_key)
            || self.pixels.len() != width * height;

        if needs_samples {
            let spec = FractalSpec {
                formula: base_spec.formula.clone(),
                mode: FractalMode::Julia {
                    seed_re: BigFixed::from_f64(seed_re, 2),
                    seed_im: BigFixed::from_f64(seed_im, 2),
                },
                plane: base_spec.plane,
                z0_offset: (0.0, 0.0),
                bailout_sq,
                max_iterations: max_iter,
                use_periodicity: false,
            };

            let vp = if base_spec.formula.meta().default_is_julia {
                base_spec.formula.default_viewport()
            } else {
                Viewport {
                    center_x: BigFixed::zero(2),
                    center_y: BigFixed::zero(2),
                    span_x: 3.2,
                    span_y: 3.2,
                }
            };
            let rect = vp.complex_rect(width, height);
            let origin_x = rect.origin_x.to_f64();
            let origin_y = rect.origin_y.to_f64();
            let half_w = rect.half_width;
            let half_h = rect.half_height;
            let step_x = rect.width() / width as f64;
            let step_y = rect.height() / height as f64;

            let evaluator = PixelEvaluator::standard(
                FormulaEvaluator::from_spec(&spec, 0.0),
                origin_x,
                origin_y,
                spec.plane,
            );

            self.samples.resize(width * height, FractalSample::default());
            let origin_sym = spec.symmetry().origin_point == Some((0.0, 0.0))
                && origin_x == 0.0
                && origin_y == 0.0
                && height >= 4;
            let calc_rows = if origin_sym { height / 2 + 1 } else { height };

            let target = &mut self.samples[..calc_rows * width];
            self.pool.par_chunks_mut(target, width, |row_idx, row_out| {
                let dy = -half_h + row_idx as f64 * step_y;
                let mut x = 0usize;
                while x + 4 <= width {
                    let dx0 = -half_w + x as f64 * step_x;
                    let dx4 = [dx0, dx0 + step_x, dx0 + 2.0 * step_x, dx0 + 3.0 * step_x];
                    let s4 = evaluator.evaluate_4_samples(dx4, [dy; 4], false);
                    row_out[x..x + 4].copy_from_slice(&s4);
                    x += 4;
                }
                while x < width {
                    let dx = -half_w + x as f64 * step_x;
                    row_out[x] = evaluator.evaluate_sample(dx, dy, false);
                    x += 1;
                }
            });

            if origin_sym {
                // Exact 180° origin reflection:
                // dx[w - x] == -dx[x] for 1 <= x < w, while x = 0 has dx[0] = -half_w
                // (no exact partner in 0..w), so evaluate column 0 directly to avoid a seam.
                for dst_y in calc_rows..height {
                    let src_y = height - dst_y;
                    let dy = -half_h + dst_y as f64 * step_y;
                    let src_off = src_y * width;
                    let dst_off = dst_y * width;
                    self.samples[dst_off] = evaluator.evaluate_sample(-half_w, dy, false);
                    for x in 1..width {
                        self.samples[dst_off + x] = self.samples[src_off + (width - x)];
                    }
                }
            }

            self.last_sample_key = Some(sample_key);
            self.last_color_key = None;
        }

        if needs_color {
            self.pixels.resize(width * height, 0);
            let wrapped_phase = palette_phase.rem_euclid(palette.cycle_len() as f32);
            for (dst, &sample) in self.pixels.iter_mut().zip(self.samples.iter()) {
                *dst = palette.color_of_prewrapped(sample, smooth, wrapped_phase);
            }
            self.last_color_key = Some(color_key);
        }

        &self.pixels
    }
}
