// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Inspired by XaoS:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/3d.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/3dd.h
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

use super::{compute_log_height_plane, FilterId, SampleBufferView, SampleFilter, ThreeDConfig};

pub struct ThreeDFilter(pub ThreeDConfig);

impl ThreeDFilter {
    pub(crate) fn apply_samples_with_heights(
        &self,
        src: &SampleBufferView<'_>,
        log_heights: Option<&[f32]>,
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

        let local_lh;
        let lh: &[f32] = if let Some(buf) = log_heights.filter(|b| b.len() >= len) {
            &buf[..len]
        } else {
            let mut tmp = Vec::new();
            compute_log_height_plane(src, &mut tmp, pool);
            local_lh = tmp;
            &local_lh[..len]
        };

        let inv_log_max = 1.0 / (src.max_iterations.max(1) as f32 + 1.0).ln().max(1.0);
        let elev = if self.0.elevation_deg.is_finite() {
            self.0.elevation_deg
        } else {
            35.0
        }
        .clamp(10.0, 80.0)
        .to_radians();
        let sin_e = elev.sin();
        let cos_e = elev.cos();
        let height_scale = if self.0.height_scale.is_finite() {
            self.0.height_scale
        } else {
            0.35
        }
        .clamp(0.0, 1.5)
            * h as f32
            * cos_e;
        let az = if self.0.light_azimuth_deg.is_finite() {
            self.0.light_azimuth_deg.to_radians()
        } else {
            35.0_f32.to_radians()
        };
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
        let shininess = if self.0.shininess.is_finite() {
            self.0.shininess
        } else {
            24.0
        }
        .clamp(2.0, 128.0);
        let h_max = (h - 1) as f32;
        let pixels_ro: &[TrueColor] = pixels;

        // Render each column independently into transposed `scratch[x * h .. (x + 1) * h]`.
        pool.par_chunks_mut(&mut scratch[..len], h, |x, col_out| {
            col_out.fill(0);
            let xl = x.saturating_sub(1);
            let xr = (x + 1).min(w - 1);
            let mut prev_sy = h as isize - 1;
            for y in (0..h).rev() {
                let row_off = y * w;
                let hc = (lh[row_off + x] * inv_log_max).clamp(0.0, 1.0);
                let sy_f = h_max - ((h_max - y as f32) * sin_e) - hc * height_scale;
                let sy = sy_f.round() as isize;

                if sy <= prev_sy {
                    let yu = y.saturating_sub(1);
                    let yd = (y + 1).min(h - 1);
                    let dh_dx = 0.5
                        * ((lh[row_off + xr] * inv_log_max).clamp(0.0, 1.0)
                            - (lh[row_off + xl] * inv_log_max).clamp(0.0, 1.0));
                    let dh_dy = 0.5
                        * ((lh[yd * w + x] * inv_log_max).clamp(0.0, 1.0)
                            - (lh[yu * w + x] * inv_log_max).clamp(0.0, 1.0));
                    let nx = -dh_dx * 16.0;
                    let ny = -dh_dy * 16.0;
                    let nz = 1.0_f32;
                    let n_inv = 1.0 / (nx * nx + ny * ny + nz * nz).sqrt();
                    let ndotl = ((nx * nlx + ny * nly + nz * nlz) * n_inv).max(0.0);
                    let ndoth = ((nx * nhx + ny * nhy + nz * nhz) * n_inv).max(0.0);
                    let diff = 0.22 + 0.85 * ndotl;
                    let spec = 0.35 * ndoth.powf(shininess);

                    let base = pixels_ro[row_off + x];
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

        // 16x16 tiled transpose from column-major `scratch` back to row-major `pixels`.
        let scratch_ro: &[TrueColor] = &scratch[..len];
        const TILE: usize = 16;
        pool.par_chunks_mut(&mut pixels[..len], w * TILE, |band_idx, band_out| {
            let y0 = band_idx * TILE;
            let band_h = band_out.len() / w;
            let mut x0 = 0usize;
            while x0 < w {
                let x_end = (x0 + TILE).min(w);
                for ty in 0..band_h {
                    let y = y0 + ty;
                    let dst_off = ty * w;
                    for x in x0..x_end {
                        band_out[dst_off + x] = scratch_ro[x * h + y];
                    }
                }
                x0 = x_end;
            }
        });
    }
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
        self.apply_samples_with_heights(src, None, pixels, scratch, pool);
    }
}
