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

//! Zoom-out keyframe snapshot cache storing continuous [`FractalSample`] frames for
//! reusing off-screen regions on large outward jumps.

use crate::bigfixed::BigFixed;
use crate::palette::{FractalSample, SampleAux};
use crate::viewport::ComplexRect;

/// Maximum number of zoom-in snapshots retained for instant zoom-out pixel reuse.
const MAX_KEYFRAMES: usize = 8;
/// Soft byte budget across cached keyframes (caps 4K + aux memory usage).
const MAX_KEYFRAME_BYTES: usize = 192 * 1024 * 1024;

/// Cached zoom-in snapshot used to reuse off-screen samples when zooming back out.
#[derive(Clone)]
struct Keyframe {
    origin_x: BigFixed,
    origin_y: BigFixed,
    half_width: f64,
    half_height: f64,
    x_offsets: Vec<f64>,
    y_offsets: Vec<f64>,
    samples: Vec<FractalSample>,
    aux: SampleAux,
    max_iterations: u32,
}

fn max_mismatch_from(rect: &ComplexRect, kf: &Keyframe) -> f64 {
    let scale_ratio = (rect.half_width / kf.half_width).max(kf.half_width / rect.half_width);
    let dx = rect.origin_x.sub_to_f64(&kf.origin_x).abs() / kf.half_width.max(1e-260);
    let dy = rect.origin_y.sub_to_f64(&kf.origin_y).abs() / kf.half_height.max(1e-260);
    (scale_ratio - 1.0).max(dx).max(dy)
}

pub(super) struct KeyframeCache {
    keyframes: Vec<Keyframe>,
}

impl KeyframeCache {
    pub(super) fn new() -> Self {
        Self {
            keyframes: Vec::with_capacity(MAX_KEYFRAMES),
        }
    }

    pub(super) fn len(&self) -> usize {
        self.keyframes.len()
    }

    pub(super) fn clear(&mut self) {
        self.keyframes.clear();
    }

    pub(super) fn aux_allocated_bytes(&self) -> usize {
        self.keyframes
            .iter()
            .map(|kf| kf.aux.allocated_bytes())
            .sum()
    }

    /// Checks if a cached zoom-in keyframe matches the current zoom-out viewport better than
    /// the previous frame; if so, swaps it in as the DP source frame.
    #[allow(clippy::too_many_arguments)]
    pub(super) fn try_restore(
        &self,
        rect: &ComplexRect,
        max_iterations: u32,
        exact_rotation_rad: f64,
        prev_samples: &mut [FractalSample],
        prev_aux: &mut SampleAux,
        prev_origin_x: &mut BigFixed,
        prev_origin_y: &mut BigFixed,
        prev_half_width: &mut f64,
        prev_half_height: &mut f64,
        prev_x_offsets: &mut [f64],
        prev_y_offsets: &mut [f64],
    ) -> bool {
        // Only jump to a keyframe on a large outward step (> 12%); smooth frame-to-frame
        // zoom-out already achieves ~95%+ reuse against the immediately preceding frame.
        if self.keyframes.is_empty() || rect.half_width <= *prev_half_width * 1.12 {
            return false;
        }

        let want_aux = prev_aux.is_active();
        let want_de = prev_aux.has_dist_est();
        let mut best_idx: Option<usize> = None;
        let mut best_score = f64::INFINITY;

        for (idx, kf) in self.keyframes.iter().enumerate() {
            if kf.max_iterations != max_iterations
                || kf.aux.is_active() != want_aux
                || kf.aux.has_dist_est() != want_de
            {
                continue;
            }
            let ratio = kf.half_width / rect.half_width;
            if !(0.90..=1.10).contains(&ratio) {
                continue;
            }
            let raw_dx = kf.origin_x.sub_to_f64(&rect.origin_x);
            let raw_dy = kf.origin_y.sub_to_f64(&rect.origin_y);
            let (rot_dx, rot_dy) = if exact_rotation_rad != 0.0 {
                let (sin_a, cos_a) = exact_rotation_rad.sin_cos();
                (
                    raw_dx * cos_a - raw_dy * sin_a,
                    raw_dx * sin_a + raw_dy * cos_a,
                )
            } else {
                (raw_dx, raw_dy)
            };
            let dx = rot_dx.abs();
            let dy = rot_dy.abs();
            if dx > 0.25 * rect.half_width || dy > 0.25 * rect.half_height {
                continue;
            }
            let score = (ratio - 1.0).abs() + (dx / rect.half_width) + (dy / rect.half_height);
            if score < best_score {
                best_score = score;
                best_idx = Some(idx);
            }
        }

        let Some(idx) = best_idx else {
            return false;
        };

        let kf = &self.keyframes[idx];
        prev_samples.copy_from_slice(&kf.samples);
        if want_aux {
            prev_aux.copy_from(&kf.aux);
        }
        *prev_origin_x = kf.origin_x.clone();
        *prev_origin_y = kf.origin_y.clone();
        *prev_half_width = kf.half_width;
        *prev_half_height = kf.half_height;
        prev_x_offsets.copy_from_slice(&kf.x_offsets);
        prev_y_offsets.copy_from_slice(&kf.y_offsets);
        true
    }

    pub(super) fn maybe_record(
        &mut self,
        rect: &ComplexRect,
        x_offsets: &[f64],
        y_offsets: &[f64],
        samples: &[FractalSample],
        aux: &SampleAux,
        max_iterations: u32,
    ) {
        let should_save = match self.keyframes.last() {
            None => true,
            Some(last) => {
                rect.half_width <= last.half_width * 0.55 || max_mismatch_from(rect, last) > 0.6
            }
        };
        if !should_save {
            return;
        }
        let mut aux_clone = SampleAux::new();
        if aux.is_active() {
            aux_clone.copy_from(aux);
        }
        let kf_bytes = |kf: &Keyframe| {
            kf.samples.capacity() * core::mem::size_of::<FractalSample>()
                + kf.aux.allocated_bytes()
        };
        let new_bytes = core::mem::size_of_val(samples) + aux_clone.allocated_bytes();
        let mut total_bytes: usize = self.keyframes.iter().map(kf_bytes).sum();
        while !self.keyframes.is_empty()
            && (self.keyframes.len() >= MAX_KEYFRAMES
                || total_bytes.saturating_add(new_bytes) > MAX_KEYFRAME_BYTES)
        {
            let evicted = self.keyframes.remove(0);
            total_bytes = total_bytes.saturating_sub(kf_bytes(&evicted));
        }
        self.keyframes.push(Keyframe {
            origin_x: rect.origin_x.clone(),
            origin_y: rect.origin_y.clone(),
            half_width: rect.half_width,
            half_height: rect.half_height,
            x_offsets: x_offsets.to_vec(),
            y_offsets: y_offsets.to_vec(),
            samples: samples.to_vec(),
            aux: aux_clone,
            max_iterations,
        });
    }
}
