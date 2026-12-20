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

//! Linear-RGB temporal exponential moving average (EMA) motion blur filter.
//!
//! Accumulates frames in exact linear sRGB rather than gamma-encoded sRGB so
//! trails blend smoothly without darkening or banding.

use crate::palette::oklab::{linear_to_srgb, srgb_to_linear};
use crate::palette::{pack_rgb, TrueColor};
use crate::zoom::WorkerPool;

use super::{FilterId, ImageFilter, MotionBlurConfig};

pub struct MotionBlurFilter {
    pub config: MotionBlurConfig,
    accum: Vec<[f32; 3]>,
    width: usize,
    height: usize,
    initialized: bool,
}

impl Default for MotionBlurFilter {
    fn default() -> Self {
        Self::new(MotionBlurConfig::default())
    }
}

impl MotionBlurFilter {
    pub fn new(config: MotionBlurConfig) -> Self {
        Self {
            config,
            accum: Vec::new(),
            width: 0,
            height: 0,
            initialized: false,
        }
    }
}

impl ImageFilter for MotionBlurFilter {
    fn id(&self) -> FilterId {
        FilterId::MotionBlur
    }

    fn reset(&mut self) {
        self.initialized = false;
    }

    fn apply_image(
        &mut self,
        width: usize,
        height: usize,
        src: &[TrueColor],
        dst: &mut [TrueColor],
        pool: &WorkerPool,
    ) {
        let len = width * height;
        if len == 0 || src.len() < len || dst.len() < len {
            return;
        }

        if !self.initialized || self.width != width || self.height != height {
            self.width = width;
            self.height = height;
            self.accum.resize(len, [0.0; 3]);
            pool.par_chunks_mut(&mut self.accum[..len], width, |y, row| {
                let src_row = &src[y * width..][..width];
                for (acc, &c) in row.iter_mut().zip(src_row.iter()) {
                    *acc = [
                        srgb_to_linear(((c >> 16) & 0xFF) as u8),
                        srgb_to_linear(((c >> 8) & 0xFF) as u8),
                        srgb_to_linear((c & 0xFF) as u8),
                    ];
                }
            });
            dst[..len].copy_from_slice(&src[..len]);
            self.initialized = true;
            return;
        }

        let decay = self.config.decay.clamp(0.0, 0.95);
        let alpha = 1.0 - decay;
        pool.par_chunks_mut(&mut self.accum[..len], width, |y, row| {
            let src_row = &src[y * width..][..width];
            for (acc, &c) in row.iter_mut().zip(src_row.iter()) {
                acc[0] = acc[0] * decay + srgb_to_linear(((c >> 16) & 0xFF) as u8) * alpha;
                acc[1] = acc[1] * decay + srgb_to_linear(((c >> 8) & 0xFF) as u8) * alpha;
                acc[2] = acc[2] * decay + srgb_to_linear((c & 0xFF) as u8) * alpha;
            }
        });

        let accum_ro: &[[f32; 3]] = &self.accum[..len];
        pool.par_chunks_mut(&mut dst[..len], width, |y, row| {
            let acc_row = &accum_ro[y * width..][..width];
            for (out, acc) in row.iter_mut().zip(acc_row.iter()) {
                *out = pack_rgb(
                    linear_to_srgb(acc[0]),
                    linear_to_srgb(acc[1]),
                    linear_to_srgb(acc[2]),
                );
            }
        });
    }
}
