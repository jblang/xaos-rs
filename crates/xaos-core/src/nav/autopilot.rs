// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Inspired by XaoS:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/ui-hlp/autopilot.cpp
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

//! Palette-independent sample-space entropy Autopilot that steers continuously
//! toward high-entropy fractal boundaries and bounces out smoothly from barren
//! or depth-limited regions.

use crate::palette::FractalSample;
use crate::viewport::Viewport;

/// Current autopilot navigation state.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum AutopilotPhase {
    #[default]
    Idle,
    HuntingZoomIn,
    BackingOut,
}

/// Tunable configuration for [`Autopilot`].
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct AutopilotConfig {
    pub enabled: bool,
    pub grid_cols: usize,
    pub grid_rows: usize,
    pub zoom_speed: f64,
    pub min_span: f64,
    pub max_span: f64,
    pub min_entropy_threshold: f64,
    pub seed: u64,
}

impl Default for AutopilotConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            grid_cols: 12,
            grid_rows: 12,
            zoom_speed: 0.96,
            min_span: 1e-240,
            max_span: 4.0,
            min_entropy_threshold: 0.25,
            seed: 1,
        }
    }
}

/// Interest score computed for a single coarse tile of the `FractalSample` grid.
#[derive(Clone, Copy, Debug, Default)]
pub struct AutopilotTileScore {
    pub col: usize,
    pub row: usize,
    pub norm_x: f64,
    pub norm_y: f64,
    pub entropy: f64,
    pub boundary_density: f64,
    pub smooth_variance: f64,
    pub score: f64,
}

#[inline]
fn splitmix64(state: &mut u64) -> u64 {
    *state = state.wrapping_add(0x9E37_79B9_7F4A_7C15);
    let mut z = *state;
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

/// Scores every coarse tile in `samples` using escape-iteration Shannon entropy,
/// interior/exterior boundary density, and `smooth_frac` variance.
///
/// Completely independent of the active color palette.
pub fn score_sample_grid(
    width: usize,
    height: usize,
    samples: &[FractalSample],
    grid_cols: usize,
    grid_rows: usize,
) -> (Option<AutopilotTileScore>, f64) {
    if width == 0 || height == 0 || samples.len() < width * height {
        return (None, 0.0);
    }
    let cols = grid_cols.clamp(2, 32).min(width);
    let rows = grid_rows.clamp(2, 32).min(height);
    let mut best: Option<AutopilotTileScore> = None;

    for gr in 0..rows {
        let y0 = gr * height / rows;
        let y1 = ((gr + 1) * height / rows).max(y0 + 1).min(height);
        for gc in 0..cols {
            let x0 = gc * width / cols;
            let x1 = ((gc + 1) * width / cols).max(x0 + 1).min(width);

            let mut hist = [0u32; 65]; // 0..64 exterior buckets, 64 = interior
            let mut count = 0u32;
            let mut ext_count = 0u32;
            let mut smooth_sum = 0.0_f64;
            let mut smooth_sq_sum = 0.0_f64;
            let mut edges = 0u32;
            let mut int_ext_edges = 0u32;
            let mut pairs = 0u32;

            for y in y0..y1 {
                let row_off = y * width;
                for x in x0..x1 {
                    let s = samples[row_off + x];
                    count += 1;
                    if s.is_interior() {
                        hist[64] += 1;
                    } else {
                        hist[(s.iter & 63) as usize] += 1;
                        let f = s.smooth_frac as f64;
                        smooth_sum += f;
                        smooth_sq_sum += f * f;
                        ext_count += 1;
                    }

                    if x + 1 < x1 {
                        let r = samples[row_off + x + 1];
                        pairs += 1;
                        if r.iter != s.iter {
                            edges += 1;
                            if r.is_interior() != s.is_interior() {
                                int_ext_edges += 1;
                            }
                        }
                    }
                    if y + 1 < y1 {
                        let d = samples[(y + 1) * width + x];
                        pairs += 1;
                        if d.iter != s.iter {
                            edges += 1;
                            if d.is_interior() != s.is_interior() {
                                int_ext_edges += 1;
                            }
                        }
                    }
                }
            }

            if count == 0 {
                continue;
            }
            let total_f = count as f64;
            let interior_frac = hist[64] as f64 / total_f;
            let boundary_density = if pairs > 0 {
                (edges as f64 + int_ext_edges as f64 * 2.0) / pairs as f64
            } else {
                0.0
            };

            if interior_frac > 0.92 || boundary_density <= 0.0 {
                continue;
            }

            let mut entropy = 0.0_f64;
            for &bin in &hist {
                if bin > 0 {
                    let p = bin as f64 / total_f;
                    entropy -= p * p.ln();
                }
            }

            let smooth_variance = if ext_count > 1 {
                let mean = smooth_sum / ext_count as f64;
                (smooth_sq_sum / ext_count as f64 - mean * mean).max(0.0)
            } else {
                0.0
            };

            let norm_x = (0.5 * (x0 + x1) as f64) / width as f64;
            let norm_y = (0.5 * (y0 + y1) as f64) / height as f64;
            let dx = norm_x - 0.5;
            let dy = norm_y - 0.5;
            let center_weight = (1.0 - 0.25 * (dx * dx + dy * dy)).clamp(0.7, 1.0);
            let mixed_bonus = if (0.02..=0.65).contains(&interior_frac) {
                1.45
            } else {
                1.0
            };

            let score = (entropy * 0.55 + boundary_density * 2.4 + smooth_variance.sqrt() * 0.6)
                * mixed_bonus
                * center_weight;

            let candidate = AutopilotTileScore {
                col: gc,
                row: gr,
                norm_x,
                norm_y,
                entropy,
                boundary_density,
                smooth_variance,
                score,
            };
            if best.is_none_or(|b| candidate.score > b.score) {
                best = Some(candidate);
            }
        }
    }

    let max_score = best.map_or(0.0, |b| b.score);
    (best, max_score)
}

/// Stateful sample-space entropy Autopilot controller.
pub struct Autopilot {
    config: AutopilotConfig,
    phase: AutopilotPhase,
    target_norm: (f64, f64),
    low_entropy_frames: u32,
    backout_frames: u32,
    rng: u64,
}

impl Default for Autopilot {
    fn default() -> Self {
        Self::new()
    }
}

impl Autopilot {
    pub fn new() -> Self {
        Self::with_config(AutopilotConfig::default())
    }

    pub fn with_config(config: AutopilotConfig) -> Self {
        Self {
            rng: config.seed.max(1),
            config,
            phase: AutopilotPhase::Idle,
            target_norm: (0.5, 0.5),
            low_entropy_frames: 0,
            backout_frames: 0,
        }
    }

    #[inline]
    pub fn config(&self) -> &AutopilotConfig {
        &self.config
    }

    pub fn set_config(&mut self, config: AutopilotConfig) {
        let was_enabled = self.config.enabled;
        self.config = config;
        if config.enabled && !was_enabled {
            self.phase = AutopilotPhase::HuntingZoomIn;
            self.low_entropy_frames = 0;
            self.backout_frames = 0;
        } else if !config.enabled {
            self.phase = AutopilotPhase::Idle;
        }
    }

    pub fn set_enabled(&mut self, enabled: bool) {
        self.config.enabled = enabled;
        if enabled {
            if self.phase == AutopilotPhase::Idle {
                self.phase = AutopilotPhase::HuntingZoomIn;
                self.low_entropy_frames = 0;
                self.backout_frames = 0;
            }
        } else {
            self.phase = AutopilotPhase::Idle;
        }
    }

    #[inline]
    pub fn is_enabled(&self) -> bool {
        self.config.enabled
    }

    #[inline]
    pub fn phase(&self) -> AutopilotPhase {
        self.phase
    }

    #[inline]
    pub fn target_norm(&self) -> (f64, f64) {
        self.target_norm
    }

    pub fn set_zoom_speed(&mut self, speed: f64) {
        if speed.is_finite() {
            self.config.zoom_speed = speed.clamp(0.75, 0.995);
        }
    }

    /// Evaluates the latest rendered `FractalSample` grid and updates steering/phase.
    pub fn observe_samples(
        &mut self,
        width: usize,
        height: usize,
        samples: &[FractalSample],
        current_span: f64,
    ) {
        if !self.config.enabled {
            return;
        }
        let (best_opt, max_score) = score_sample_grid(
            width,
            height,
            samples,
            self.config.grid_cols,
            self.config.grid_rows,
        );
        self.observe_tile_score(best_opt, max_score, current_span);
    }

    /// Updates autopilot steering/phase from a precomputed [`score_sample_grid`] result.
    pub fn observe_tile_score(
        &mut self,
        best_opt: Option<AutopilotTileScore>,
        max_score: f64,
        current_span: f64,
    ) {
        if !self.config.enabled {
            return;
        }

        if current_span <= self.config.min_span {
            self.phase = AutopilotPhase::BackingOut;
            self.backout_frames = 24;
            return;
        }

        match self.phase {
            AutopilotPhase::Idle => {
                self.phase = AutopilotPhase::HuntingZoomIn;
            }
            AutopilotPhase::BackingOut => {
                self.backout_frames = self.backout_frames.saturating_sub(1);
                if (self.backout_frames == 0 || current_span >= self.config.max_span * 0.8)
                    && max_score >= self.config.min_entropy_threshold
                {
                    self.phase = AutopilotPhase::HuntingZoomIn;
                    self.low_entropy_frames = 0;
                    if let Some(best) = best_opt {
                        let jitter_x =
                            ((splitmix64(&mut self.rng) >> 40) as f64 / (1u64 << 24) as f64 - 0.5)
                                * 0.04;
                        let jitter_y =
                            ((splitmix64(&mut self.rng) >> 40) as f64 / (1u64 << 24) as f64 - 0.5)
                                * 0.04;
                        self.target_norm = (
                            (best.norm_x + jitter_x).clamp(0.1, 0.9),
                            (best.norm_y + jitter_y).clamp(0.1, 0.9),
                        );
                    }
                }
            }
            AutopilotPhase::HuntingZoomIn => {
                if max_score < self.config.min_entropy_threshold {
                    self.low_entropy_frames += 1;
                    if self.low_entropy_frames >= 6 {
                        self.phase = AutopilotPhase::BackingOut;
                        self.backout_frames = 18;
                        self.low_entropy_frames = 0;
                    }
                } else {
                    self.low_entropy_frames = 0;
                    if let Some(best) = best_opt {
                        self.target_norm.0 = self.target_norm.0 * 0.65 + best.norm_x * 0.35;
                        self.target_norm.1 = self.target_norm.1 * 0.65 + best.norm_y * 0.35;
                    }
                }
            }
        }
    }

    /// Advances `viewport` smoothly toward the steered target (or backs out).
    pub fn step_viewport(
        &mut self,
        viewport: &mut Viewport,
        width: usize,
        height: usize,
        dt_secs: f64,
    ) -> bool {
        self.step_viewport_rotated(viewport, width, height, dt_secs, 0.0)
    }

    /// Like [`Self::step_viewport`], rotating the steered screen target offset by `angle_rad`
    /// when exact analytic rotation is active.
    pub fn step_viewport_rotated(
        &mut self,
        viewport: &mut Viewport,
        width: usize,
        height: usize,
        dt_secs: f64,
        angle_rad: f64,
    ) -> bool {
        if !self.config.enabled || width == 0 || height == 0 || !dt_secs.is_finite() || dt_secs <= 0.0
        {
            return false;
        }
        let steps = (dt_secs * 60.0).clamp(0.1, 4.0);
        let speed = self.config.zoom_speed.clamp(0.75, 0.995);

        match self.phase {
            AutopilotPhase::Idle => {
                self.phase = AutopilotPhase::HuntingZoomIn;
                false
            }
            AutopilotPhase::HuntingZoomIn => {
                let factor = speed.powf(steps);
                let mx = self.target_norm.0 * width as f64;
                let my = self.target_norm.1 * height as f64;
                let (vx, vy) = viewport.pixel_offset(mx, my, width, height);
                let (dx, dy) = if angle_rad != 0.0 && angle_rad.is_finite() {
                    let (sin_a, cos_a) = angle_rad.sin_cos();
                    (vx * cos_a + vy * sin_a, -vx * sin_a + vy * cos_a)
                } else {
                    (vx, vy)
                };
                viewport.zoom_toward_offset(dx, dy, factor);
                true
            }
            AutopilotPhase::BackingOut => {
                let factor = (1.0 / speed).powf(steps);
                let max_allowed = self.config.max_span.max(viewport.span_x);
                let next_span = (viewport.span_x * factor).min(max_allowed);
                let ratio = if viewport.span_x > 0.0 {
                    next_span / viewport.span_x
                } else {
                    1.0
                };
                viewport.zoom_toward_offset(0.0, 0.0, ratio);
                true
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::fractal::MandelbrotConfig;
    use crate::palette::TrueColorPalette;
    use crate::zoom::ZoomEngine;

    #[test]
    fn autopilot_500_frames_reaches_deep_boundary_without_nan() {
        let (w, h) = (64usize, 48usize);
        let mut engine = ZoomEngine::new(
            w,
            h,
            MandelbrotConfig {
                max_iterations: 400,
                bailout_radius_sq: 256.0,
                use_periodicity: true,
            },
            TrueColorPalette::ocean_fire(),
        );
        let mut vp = Viewport::mandelbrot_default();
        let mut ap = Autopilot::with_config(AutopilotConfig {
            enabled: true,
            zoom_speed: 0.94,
            ..AutopilotConfig::default()
        });

        let mut min_span = vp.span_x;
        for _ in 0..500 {
            let rect = vp.complex_rect(w, h);
            let _ = engine.render_frame(rect, None);
            ap.observe_samples(w, h, engine.samples(), vp.span_x);
            let _ = ap.step_viewport(&mut vp, w, h, 1.0 / 60.0);
            assert!(vp.span_x.is_finite() && vp.span_x > 0.0);
            assert!(vp.center_x.to_f64().is_finite() && vp.center_y.to_f64().is_finite());
            if vp.span_x < min_span {
                min_span = vp.span_x;
            }
        }
        assert!(
            min_span < 1e-10,
            "expected autopilot to reach span < 1e-10 in 500 frames, got {min_span:.3e}"
        );
    }

    #[test]
    fn autopilot_bounces_out_on_barren_interior_and_is_palette_independent() {
        let (w, h) = (64usize, 48usize);
        let solid = vec![FractalSample::interior(); w * h];
        let mut ap = Autopilot::new();
        ap.set_enabled(true);
        for _ in 0..6 {
            ap.observe_samples(w, h, &solid, 1e-5);
        }
        assert_eq!(ap.phase(), AutopilotPhase::BackingOut);

        let mut vp = Viewport::mandelbrot_default();
        vp.span_x = 1e-5;
        vp.span_y = 1e-5;
        ap.step_viewport(&mut vp, w, h, 1.0 / 30.0);
        assert!(vp.span_x > 1e-5);

        let mut engine = ZoomEngine::new(
            w,
            h,
            MandelbrotConfig::default(),
            TrueColorPalette::xaos_default(),
        );
        let rect = Viewport::mandelbrot_default().complex_rect(w, h);
        let _ = engine.render_frame(rect, None);
        let (t1, s1) = score_sample_grid(w, h, engine.samples(), 12, 12);
        engine.set_palette(TrueColorPalette::electric_ice());
        let (t2, s2) = score_sample_grid(w, h, engine.samples(), 12, 12);
        assert_eq!(t1.map(|t| (t.col, t.row)), t2.map(|t| (t.col, t.row)));
        assert!((s1 - s2).abs() < 1e-12);
    }
}
