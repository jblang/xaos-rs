// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Inspired by XaoS:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/emboss.cpp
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

//! Smooth continuous-potential emboss / directional bump shading filter.

use crate::palette::{pack_rgb, TrueColor};
use crate::zoom::WorkerPool;

use super::{compute_log_height_plane, EmbossConfig, FilterId, SampleBufferView, SampleFilter};

pub struct EmbossFilter(pub EmbossConfig);

impl EmbossFilter {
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

        let rad = if self.0.angle_deg.is_finite() {
            self.0.angle_deg.to_radians()
        } else {
            45.0_f32.to_radians()
        };
        let lx = rad.cos();
        let ly = rad.sin();
        let lz = 0.7_f32;
        let l_inv = 1.0 / (lx * lx + ly * ly + lz * lz).sqrt();
        let (nlx, nly, nlz) = (lx * l_inv, ly * l_inv, lz * l_inv);
        let s = if self.0.strength.is_finite() {
            self.0.strength
        } else {
            1.0
        }
        .clamp(0.0, 2.0);
        let gain = 6.0_f32;

        pool.par_chunks_mut(&mut scratch[..len], w, |y, row_out| {
            let row_off = y * w;
            let up_row = &lh[y.saturating_sub(1) * w..][..w];
            let cur_row = &lh[row_off..][..w];
            let dn_row = &lh[(y + 1).min(h - 1) * w..][..w];
            let px_row = &pixels[row_off..][..w];
            for (x, out) in row_out.iter_mut().enumerate() {
                let l = x.saturating_sub(1);
                let r_idx = (x + 1).min(w - 1);
                let dh_dx = 0.5 * (cur_row[r_idx] - cur_row[l]);
                let dh_dy = 0.5 * (dn_row[x] - up_row[x]);
                let nx = -dh_dx * gain;
                let ny = -dh_dy * gain;
                let nz = 1.0_f32;
                let n_inv = 1.0 / (nx * nx + ny * ny + nz * nz).sqrt();
                let dot = ((nx * nlx + ny * nly + nz * nlz) * n_inv).max(0.0);
                let shade = (1.0 - s) + s * (0.25 + 1.15 * dot);

                let c = px_row[x];
                let r = (((c >> 16) & 0xFF) as f32 * shade).round().clamp(0.0, 255.0) as u8;
                let g = (((c >> 8) & 0xFF) as f32 * shade).round().clamp(0.0, 255.0) as u8;
                let b = ((c & 0xFF) as f32 * shade).round().clamp(0.0, 255.0) as u8;
                *out = pack_rgb(r, g, b);
            }
        });

        pixels[..w * h].copy_from_slice(&scratch[..w * h]);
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
        self.apply_samples_with_heights(src, None, pixels, scratch, pool);
    }
}
