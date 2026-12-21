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
    last_src: Vec<TrueColor>,
    width: usize,
    height: usize,
    initialized: bool,
    settled: bool,
    settled_elapsed_secs: f64,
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
            last_src: Vec::new(),
            width: 0,
            height: 0,
            initialized: false,
            settled: true,
            settled_elapsed_secs: 0.0,
        }
    }

    /// Returns `true` when the temporal accumulator has fully converged to the latest frame.
    #[inline]
    pub fn is_settled(&self) -> bool {
        !self.initialized || self.settled
    }

    /// Advances temporal convergence directly toward the cached `last_src` buffer
    /// without re-running upstream supersampling or sample/image filters.
    /// Returns `true` if the cached frame was valid and stepped.
    pub fn step_toward_last_src(
        &mut self,
        width: usize,
        height: usize,
        dst: &mut [TrueColor],
        dt_secs: f64,
        pool: &WorkerPool,
    ) -> bool {
        let Some(len) = width.checked_mul(height) else {
            return false;
        };
        if !self.initialized
            || self.width != width
            || self.height != height
            || self.last_src.len() < len
            || dst.len() < len
        {
            return false;
        }
        if self.settled {
            dst[..len].copy_from_slice(&self.last_src[..len]);
            return true;
        }
        let raw_decay = if self.config.decay.is_finite() {
            self.config.decay
        } else {
            0.0
        };
        let decay = raw_decay.clamp(0.0, 0.95);
        if decay <= 1e-4 {
            let src = &self.last_src;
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
            dst[..len].copy_from_slice(&self.last_src[..len]);
            self.settled = true;
            return true;
        }
        let safe_dt = if dt_secs.is_finite() {
            dt_secs
        } else {
            1.0 / 60.0
        };
        let tau_secs = (0.20 * (decay as f64 / 0.55)).clamp(0.04, 0.60);
        let settle_secs = 4.0 * tau_secs;
        let step_dt = safe_dt.clamp(0.001, 0.1);
        self.settled_elapsed_secs += step_dt;
        if self.settled_elapsed_secs >= settle_secs {
            let src = &self.last_src;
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
            dst[..len].copy_from_slice(&self.last_src[..len]);
            self.settled = true;
            return true;
        }
        let alpha = (1.0 - (-step_dt / tau_secs).exp()).clamp(0.01, 1.0) as f32;
        let keep = 1.0 - alpha;
        let src = &self.last_src;
        pool.par_zip_chunks_mut(&mut self.accum[..len], &mut dst[..len], width, |y, acc_row, dst_row| {
            let src_row = &src[y * width..][..width];
            for ((acc, out), &c) in acc_row.iter_mut().zip(dst_row.iter_mut()).zip(src_row.iter()) {
                let nr = acc[0] * keep + srgb_to_linear(((c >> 16) & 0xFF) as u8) * alpha;
                let ng = acc[1] * keep + srgb_to_linear(((c >> 8) & 0xFF) as u8) * alpha;
                let nb = acc[2] * keep + srgb_to_linear((c & 0xFF) as u8) * alpha;
                *acc = [nr, ng, nb];
                *out = pack_rgb(linear_to_srgb(nr), linear_to_srgb(ng), linear_to_srgb(nb));
            }
        });
        true
    }

    /// Applies time-based linear-RGB EMA convergence matching XaoS `blur.cpp`
    /// (`tau ≈ 0.20s`, full settle snap at `4 * tau ≈ 0.80s` for default `decay = 0.55`).
    pub fn apply_image_dt(
        &mut self,
        width: usize,
        height: usize,
        src: &[TrueColor],
        dst: &mut [TrueColor],
        dt_secs: f64,
        pool: &WorkerPool,
    ) {
        let Some(len) = width.checked_mul(height) else {
            return;
        };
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
            self.last_src.resize(len, 0);
            self.last_src.copy_from_slice(&src[..len]);
            dst[..len].copy_from_slice(&src[..len]);
            self.initialized = true;
            self.settled = true;
            self.settled_elapsed_secs = 0.0;
            return;
        }

        let changed = self.last_src.len() != len || self.last_src.as_slice() != &src[..len];
        if changed {
            self.last_src.resize(len, 0);
            self.last_src.copy_from_slice(&src[..len]);
            self.settled = false;
            self.settled_elapsed_secs = 0.0;
        }

        if self.settled {
            dst[..len].copy_from_slice(&src[..len]);
            return;
        }

        let raw_decay = if self.config.decay.is_finite() {
            self.config.decay
        } else {
            0.0
        };
        let decay = raw_decay.clamp(0.0, 0.95);
        if decay <= 1e-4 {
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
            self.settled = true;
            return;
        }

        let safe_dt = if dt_secs.is_finite() {
            dt_secs
        } else {
            1.0 / 60.0
        };
        let tau_secs = (0.20 * (decay as f64 / 0.55)).clamp(0.04, 0.60);
        let settle_secs = 4.0 * tau_secs;
        let step_dt = if changed {
            safe_dt.clamp(0.004, 0.05)
        } else {
            safe_dt.clamp(0.001, 0.1)
        };
        self.settled_elapsed_secs += step_dt;

        if self.settled_elapsed_secs >= settle_secs {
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
            self.settled = true;
            return;
        }

        let alpha = (1.0 - (-step_dt / tau_secs).exp()).clamp(0.01, 1.0) as f32;
        let keep = 1.0 - alpha;
        // Single fused pass over `accum` and `dst` cuts memory bandwidth and sync barriers in half.
        pool.par_zip_chunks_mut(&mut self.accum[..len], &mut dst[..len], width, |y, acc_row, dst_row| {
            let src_row = &src[y * width..][..width];
            for ((acc, out), &c) in acc_row.iter_mut().zip(dst_row.iter_mut()).zip(src_row.iter()) {
                let nr = acc[0] * keep + srgb_to_linear(((c >> 16) & 0xFF) as u8) * alpha;
                let ng = acc[1] * keep + srgb_to_linear(((c >> 8) & 0xFF) as u8) * alpha;
                let nb = acc[2] * keep + srgb_to_linear((c & 0xFF) as u8) * alpha;
                *acc = [nr, ng, nb];
                *out = pack_rgb(linear_to_srgb(nr), linear_to_srgb(ng), linear_to_srgb(nb));
            }
        });
    }
}

impl ImageFilter for MotionBlurFilter {
    fn id(&self) -> FilterId {
        FilterId::MotionBlur
    }

    fn reset(&mut self) {
        self.initialized = false;
        self.last_src.clear();
        self.settled = true;
        self.settled_elapsed_secs = 0.0;
    }

    fn apply_image(
        &mut self,
        width: usize,
        height: usize,
        src: &[TrueColor],
        dst: &mut [TrueColor],
        pool: &WorkerPool,
    ) {
        self.apply_image_dt(width, height, src, dst, 1.0 / 30.0, pool);
    }
}
