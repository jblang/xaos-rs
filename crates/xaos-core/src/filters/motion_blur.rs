// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Inspired by XaoS:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/blur.cpp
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

#[derive(Clone, Copy)]
enum FrameTime {
    Realtime(f64),
    Offline(f64),
}

impl FrameTime {
    fn elapsed(self, changed: bool) -> f64 {
        let (Self::Realtime(dt) | Self::Offline(dt)) = self;
        let dt = if dt.is_finite() { dt } else { 1.0 / 60.0 };
        match self {
            Self::Realtime(_) if changed => dt.clamp(0.004, 0.05),
            Self::Realtime(_) => dt.clamp(0.001, 0.1),
            Self::Offline(_) => dt.max(0.0),
        }
    }

    fn alpha(self, elapsed: f64, tau: f64) -> f32 {
        let minimum = if matches!(self, Self::Realtime(_)) {
            0.01
        } else {
            0.0
        };
        (1.0 - (-elapsed / tau).exp()).clamp(minimum, 1.0) as f32
    }
}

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
        self.step_toward_last_src_timed(width, height, dst, FrameTime::Realtime(dt_secs), pool)
    }

    /// Advances the cached source by the full virtual-clock frame duration.
    /// Unlike interactive playback, offline frames must not clamp elapsed time.
    pub fn step_toward_last_src_offline(
        &mut self,
        width: usize,
        height: usize,
        dst: &mut [TrueColor],
        dt_secs: f64,
        pool: &WorkerPool,
    ) -> bool {
        self.step_toward_last_src_timed(width, height, dst, FrameTime::Offline(dt_secs), pool)
    }

    fn step_toward_last_src_timed(
        &mut self,
        width: usize,
        height: usize,
        dst: &mut [TrueColor],
        time: FrameTime,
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
        let tau_secs = (0.20 * (decay as f64 / 0.55)).clamp(0.04, 0.60);
        let settle_secs = 4.0 * tau_secs;
        let step_dt = time.elapsed(false);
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
        let alpha = time.alpha(step_dt, tau_secs);
        let keep = 1.0 - alpha;
        let src = &self.last_src;
        pool.par_zip_chunks_mut(
            &mut self.accum[..len],
            &mut dst[..len],
            width,
            |y, acc_row, dst_row| {
                let src_row = &src[y * width..][..width];
                for ((acc, out), &c) in acc_row
                    .iter_mut()
                    .zip(dst_row.iter_mut())
                    .zip(src_row.iter())
                {
                    let nr = acc[0] * keep + srgb_to_linear(((c >> 16) & 0xFF) as u8) * alpha;
                    let ng = acc[1] * keep + srgb_to_linear(((c >> 8) & 0xFF) as u8) * alpha;
                    let nb = acc[2] * keep + srgb_to_linear((c & 0xFF) as u8) * alpha;
                    *acc = [nr, ng, nb];
                    *out = pack_rgb(linear_to_srgb(nr), linear_to_srgb(ng), linear_to_srgb(nb));
                }
            },
        );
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
        self.apply_image_timed(width, height, src, dst, FrameTime::Realtime(dt_secs), pool);
    }

    /// Applies EMA using the exact virtual frame duration, including slow movie
    /// frame rates and submillisecond frames, without interactive time/alpha floors.
    pub fn apply_image_offline_dt(
        &mut self,
        width: usize,
        height: usize,
        src: &[TrueColor],
        dst: &mut [TrueColor],
        dt_secs: f64,
        pool: &WorkerPool,
    ) {
        self.apply_image_timed(width, height, src, dst, FrameTime::Offline(dt_secs), pool);
    }

    fn apply_image_timed(
        &mut self,
        width: usize,
        height: usize,
        src: &[TrueColor],
        dst: &mut [TrueColor],
        time: FrameTime,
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

        let tau_secs = (0.20 * (decay as f64 / 0.55)).clamp(0.04, 0.60);
        let settle_secs = 4.0 * tau_secs;
        let step_dt = time.elapsed(changed);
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

        let alpha = time.alpha(step_dt, tau_secs);
        let keep = 1.0 - alpha;
        // Single fused pass over `accum` and `dst` cuts memory bandwidth and sync barriers in half.
        pool.par_zip_chunks_mut(
            &mut self.accum[..len],
            &mut dst[..len],
            width,
            |y, acc_row, dst_row| {
                let src_row = &src[y * width..][..width];
                for ((acc, out), &c) in acc_row
                    .iter_mut()
                    .zip(dst_row.iter_mut())
                    .zip(src_row.iter())
                {
                    let nr = acc[0] * keep + srgb_to_linear(((c >> 16) & 0xFF) as u8) * alpha;
                    let ng = acc[1] * keep + srgb_to_linear(((c >> 8) & 0xFF) as u8) * alpha;
                    let nb = acc[2] * keep + srgb_to_linear((c & 0xFF) as u8) * alpha;
                    *acc = [nr, ng, nb];
                    *out = pack_rgb(linear_to_srgb(nr), linear_to_srgb(ng), linear_to_srgb(nb));
                }
            },
        );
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

#[cfg(test)]
mod offline_tests {
    use super::*;

    #[test]
    fn offline_blur_consumes_full_time_independently_of_frame_rate() {
        let pool = WorkerPool::new(1);
        let mut single_step = MotionBlurFilter::default();
        let mut reference = [0];
        single_step.apply_image_offline_dt(1, 1, &[0], &mut reference, 0.0, &pool);
        single_step.apply_image_offline_dt(1, 1, &[0xffffff], &mut reference, 0.5, &pool);
        assert!(!single_step.is_settled());

        // The same half-second split into 1000fps frames must have the same fade.
        let mut many_steps = MotionBlurFilter::default();
        let mut output = [0];
        many_steps.apply_image_offline_dt(1, 1, &[0], &mut output, 0.0, &pool);
        many_steps.apply_image_offline_dt(1, 1, &[0xffffff], &mut output, 0.001, &pool);
        for _ in 1..500 {
            assert!(many_steps.step_toward_last_src_offline(1, 1, &mut output, 0.001, &pool));
        }
        assert!(!many_steps.is_settled());
        for shift in [0, 8, 16] {
            let expected = ((reference[0] >> shift) & 255) as i32;
            let actual = ((output[0] >> shift) & 255) as i32;
            assert!((actual - expected).abs() <= 1);
        }

        assert!(single_step.step_toward_last_src_offline(1, 1, &mut reference, 0.5, &pool));
        assert!(single_step.is_settled());
        assert_eq!(reference, [0xffffff]);

        // At 1fps, even the first changed source frame has a full second to settle.
        many_steps.apply_image_offline_dt(1, 1, &[0], &mut output, 1.0, &pool);
        assert!(many_steps.is_settled());
        assert_eq!(output, [0]);
    }
}
