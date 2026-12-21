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

//! Edge detection sample-space filter supporting XaoS's discrete `edge` & `edge2`
//! modes plus a smooth continuous-potential Scharr gradient magnitude mode.

use crate::palette::{pack_rgb, FractalSample, TrueColor};
use crate::zoom::WorkerPool;

use super::{EdgeConfig, EdgeMode, FilterId, SampleBufferView, SampleFilter};

pub struct EdgeFilter(pub EdgeConfig);

/// Maps samples to XaoS's interior-is-zero ordering (`edge2d.h`) so interior pixels
/// compare less than all exterior pixels instead of `u32::MAX`.
#[inline(always)]
fn edge_key(s: FractalSample) -> u32 {
    if s.is_interior() {
        0
    } else {
        s.iter.saturating_add(1)
    }
}

#[inline(always)]
fn sample_log_height(src: &SampleBufferView<'_>, x: isize, y: isize) -> f32 {
    let cx = x.clamp(0, src.width as isize - 1) as usize;
    let cy = y.clamp(0, src.height as isize - 1) as usize;
    (src.continuous_height(cy * src.width + cx) + 1.0).ln()
}

impl SampleFilter for EdgeFilter {
    fn id(&self) -> FilterId {
        FilterId::Edge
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
        let len = match w.checked_mul(h) {
            Some(l) if l > 0 && src.samples.len() >= l && pixels.len() >= l => l,
            _ => return,
        };
        scratch.resize(len, 0);
        let samples = src.samples;
        let mode = self.0.mode;
        let raw_strength = if self.0.strength.is_finite() {
            self.0.strength
        } else {
            1.0
        };
        let strength = raw_strength.clamp(0.0, 4.0);
        let bg = src.interior_color;

        pool.par_chunks_mut(&mut scratch[..len], w, |y, row_out| {
            let row_off = y * w;
            let up_off = y.saturating_sub(1) * w;
            let dn_off = (y + 1).min(h - 1) * w;

            match mode {
                EdgeMode::Xaos1 => {
                    for x in 0..w {
                        if x == 0 || x + 1 == w {
                            row_out[x] = bg;
                            continue;
                        }
                        let cur = samples[row_off + x].iter;
                        let is_edge = samples[row_off + x + 1].iter != cur
                            || samples[row_off + x - 1].iter != cur
                            || samples[up_off + x].iter != cur
                            || samples[dn_off + x].iter != cur;
                        row_out[x] = if is_edge { pixels[row_off + x] } else { bg };
                    }
                }
                EdgeMode::Xaos2 => {
                    for x in 0..w {
                        if x == 0 || x + 1 == w {
                            row_out[x] = bg;
                            continue;
                        }
                        let cur = edge_key(samples[row_off + x]);
                        let is_edge = cur > edge_key(samples[up_off + x])
                            || cur > edge_key(samples[dn_off + x])
                            || cur > edge_key(samples[row_off + x + 1])
                            || cur > edge_key(samples[row_off + x - 1]);
                        row_out[x] = if is_edge { pixels[row_off + x] } else { bg };
                    }
                }
                EdgeMode::Sobel => {
                    let yi = y as isize;
                    for x in 0..w {
                        let xi = x as isize;
                        let h00 = sample_log_height(src, xi - 1, yi - 1);
                        let h10 = sample_log_height(src, xi, yi - 1);
                        let h20 = sample_log_height(src, xi + 1, yi - 1);
                        let h01 = sample_log_height(src, xi - 1, yi);
                        let h21 = sample_log_height(src, xi + 1, yi);
                        let h02 = sample_log_height(src, xi - 1, yi + 1);
                        let h12 = sample_log_height(src, xi, yi + 1);
                        let h22 = sample_log_height(src, xi + 1, yi + 1);

                        // Scharr 3x3 gradient for superior rotational isotropy.
                        let gx = (3.0 * h20 + 10.0 * h21 + 3.0 * h22)
                            - (3.0 * h00 + 10.0 * h01 + 3.0 * h02);
                        let gy = (3.0 * h02 + 10.0 * h12 + 3.0 * h22)
                            - (3.0 * h00 + 10.0 * h10 + 3.0 * h20);
                        let gain = (gx.hypot(gy) * strength * 0.45).clamp(0.0, 1.0);
                        let c = pixels[row_off + x];
                        let r = (((c >> 16) & 0xFF) as f32 * gain).round().clamp(0.0, 255.0) as u8;
                        let g = (((c >> 8) & 0xFF) as f32 * gain).round().clamp(0.0, 255.0) as u8;
                        let b = ((c & 0xFF) as f32 * gain).round().clamp(0.0, 255.0) as u8;
                        row_out[x] = pack_rgb(r, g, b);
                    }
                }
            }
        });

        pixels[..w * h].copy_from_slice(&scratch[..w * h]);
    }
}
