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

//! Pseudo-3D heightmap column renderer with smooth Lambert diffuse + Phong specular
//! directional lighting. Thread-deterministic via a transposed column buffer.

use crate::palette::{pack_rgb, TrueColor};
use crate::zoom::WorkerPool;

use super::{FilterId, SampleBufferView, SampleFilter, ThreeDConfig};

pub struct ThreeDFilter(pub ThreeDConfig);

#[inline(always)]
fn norm_height(src: &SampleBufferView<'_>, x: isize, y: isize, inv_log_max: f32) -> f32 {
    let cx = x.clamp(0, src.width as isize - 1) as usize;
    let cy = y.clamp(0, src.height as isize - 1) as usize;
    ((src.continuous_height(cy * src.width + cx) + 1.0).ln() * inv_log_max).clamp(0.0, 1.0)
}

impl SampleFilter for ThreeDFilter {
    fn id(&self) -> FilterId {
        FilterId::ThreeD
    }

    fn apply_samples(
        &self,
        src: &SampleBufferView<'_>,
        pixels: &mut [TrueColor],
        scratch: &mut Vec<TrueColor>,
        pool: &WorkerPool,
    ) {
        let w = src.width;
        let h = src.height;
        if w == 0 || h == 0 || pixels.len() < w * h {
            return;
        }
        scratch.resize(w * h, 0);

        let inv_log_max = 1.0 / (src.max_iterations.max(1) as f32 + 1.0).ln().max(1.0);
        let elev = self.0.elevation_deg.clamp(10.0, 80.0).to_radians();
        let sin_e = elev.sin();
        let cos_e = elev.cos();
        let height_scale = self.0.height_scale.clamp(0.0, 1.5) * h as f32 * cos_e;
        let az = self.0.light_azimuth_deg.to_radians();
        let lx = az.cos() * 0.7;
        let ly = az.sin() * 0.7;
        let lz = 0.75_f32;
        let l_inv = 1.0 / (lx * lx + ly * ly + lz * lz).sqrt();
        let (nlx, nly, nlz) = (lx * l_inv, ly * l_inv, lz * l_inv);
        // Halfway vector between light and viewer (0, 0, 1) for Blinn-Phong specular.
        let hx = nlx;
        let hy = nly;
        let hz = nlz + 1.0;
        let h_inv = 1.0 / (hx * hx + hy * hy + hz * hz).sqrt();
        let (nhx, nhy, nhz) = (hx * h_inv, hy * h_inv, hz * h_inv);
        let shininess = self.0.shininess.clamp(2.0, 128.0);
        let hf = h as f32;
        let y_bias = (1.0 - sin_e) * hf * 0.5;
        let pixels_ro: &[TrueColor] = pixels;

        // Render each column independently into transposed `scratch[x * h .. (x + 1) * h]`.
        pool.par_chunks_mut(&mut scratch[..w * h], h, |x, col_out| {
            col_out.fill(0);
            let xi = x as isize;
            let mut prev_sy = h as isize - 1;
            for y in (0..h).rev() {
                let yi = y as isize;
                let hc = norm_height(src, xi, yi, inv_log_max);
                let sy_f = y as f32 * sin_e + y_bias - hc * height_scale;
                let sy = sy_f.round() as isize;

                if sy <= prev_sy {
                    let dh_dx = 0.5
                        * (norm_height(src, xi + 1, yi, inv_log_max)
                            - norm_height(src, xi - 1, yi, inv_log_max));
                    let dh_dy = 0.5
                        * (norm_height(src, xi, yi + 1, inv_log_max)
                            - norm_height(src, xi, yi - 1, inv_log_max));
                    let nx = -dh_dx * 16.0;
                    let ny = -dh_dy * 16.0;
                    let nz = 1.0_f32;
                    let n_inv = 1.0 / (nx * nx + ny * ny + nz * nz).sqrt();
                    let ndotl = ((nx * nlx + ny * nly + nz * nlz) * n_inv).max(0.0);
                    let ndoth = ((nx * nhx + ny * nhy + nz * nhz) * n_inv).max(0.0);
                    let diff = 0.22 + 0.85 * ndotl;
                    let spec = 0.35 * ndoth.powf(shininess);

                    let base = pixels_ro[y * w + x];
                    let r = (((base >> 16) & 0xFF) as f32 * diff + 255.0 * spec)
                        .round()
                        .clamp(0.0, 255.0) as u8;
                    let g = (((base >> 8) & 0xFF) as f32 * diff + 255.0 * spec)
                        .round()
                        .clamp(0.0, 255.0) as u8;
                    let b = ((base & 0xFF) as f32 * diff + 255.0 * spec)
                        .round()
                        .clamp(0.0, 255.0) as u8;
                    let shaded = pack_rgb(r, g, b);

                    let top = sy.max(0) as usize;
                    let bot = prev_sy.min(h as isize - 1).max(0) as usize;
                    if top <= bot {
                        col_out[top..=bot].fill(shaded);
                    }
                    prev_sy = sy - 1;
                    if prev_sy < 0 {
                        break;
                    }
                }
            }
        });

        // Transpose column-major `scratch` back to row-major `pixels`.
        let scratch_ro: &[TrueColor] = &scratch[..w * h];
        pool.par_chunks_mut(&mut pixels[..w * h], w, |y, row_out| {
            for (x, out) in row_out.iter_mut().enumerate() {
                *out = scratch_ro[x * h + y];
            }
        });
    }
}
