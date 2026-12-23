// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Partly ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/fractal.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/ui-hlp/ui_helper.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/include/config.h
// The original says:
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// Thanks to everyone who worked on XaoS. See CREDITS.md.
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

use crate::bigfixed::BigFixed;

/// Axis-aligned rectangle in the complex plane with an arbitrary-precision origin
/// and fast `f64` relative half-extents (`[-half_width, +half_width]`, `[-half_height, +half_height]`).
#[derive(Clone, Debug)]
pub struct ComplexRect {
    pub origin_x: BigFixed,
    pub origin_y: BigFixed,
    pub half_width: f64,
    pub half_height: f64,
}

impl ComplexRect {
    #[inline(always)]
    pub fn width(&self) -> f64 {
        2.0 * self.half_width
    }

    #[inline(always)]
    pub fn height(&self) -> f64 {
        2.0 * self.half_height
    }

    #[inline(always)]
    pub fn pixel_step(&self, width: usize) -> f64 {
        self.width() / width.max(1) as f64
    }

    #[inline(always)]
    pub fn x_min_f64(&self) -> f64 {
        self.origin_x.to_f64() - self.half_width
    }

    #[inline(always)]
    pub fn x_max_f64(&self) -> f64 {
        self.origin_x.to_f64() + self.half_width
    }

    #[inline(always)]
    pub fn y_min_f64(&self) -> f64 {
        self.origin_y.to_f64() - self.half_height
    }

    #[inline(always)]
    pub fn y_max_f64(&self) -> f64 {
        self.origin_y.to_f64() + self.half_height
    }

    /// Convenience constructor from `f64` bounds (for shallow views and tests).
    pub fn from_f64_bounds(x_min: f64, x_max: f64, y_min: f64, y_max: f64) -> Self {
        let half_width = (x_max - x_min) * 0.5;
        let half_height = (y_max - y_min) * 0.5;
        let frac = BigFixed::required_frac_limbs((x_max - x_min).min(y_max - y_min));
        Self {
            origin_x: BigFixed::from_f64(0.5 * (x_min + x_max), frac),
            origin_y: BigFixed::from_f64(0.5 * (y_min + y_max), frac),
            half_width,
            half_height,
        }
    }
}

/// Parsed coordinate destination for either smooth auto-zoom or an instant jump.
#[derive(Clone, Debug)]
pub struct ZoomTarget {
    pub x: BigFixed,
    pub y: BigFixed,
    pub target_span: Option<f64>,
    pub jump: bool,
}

/// Parses a coordinate target specification such as:
/// - `<x> <y> [span]` (smooth auto-zoom)
/// - `jump <x> <y> [span]` or `goto <x> <y> [span]` (instant jump)
/// - labeled/comma-separated copy-pastes like `x = -0.75, y = 0, span = 1e-40`
pub fn parse_zoom_target(input: &str) -> Result<ZoomTarget, String> {
    let normalized = input.replace([',', '='], " ");
    let raw_tokens: Vec<&str> = normalized.split_whitespace().collect();
    if raw_tokens.is_empty() {
        return Err("empty target".to_string());
    }

    let mut jump = false;
    let mut start = 0usize;
    if raw_tokens[0].eq_ignore_ascii_case("jump") || raw_tokens[0].eq_ignore_ascii_case("goto") {
        jump = true;
        start = 1;
    }

    let mut x_str: Option<&str> = None;
    let mut y_str: Option<&str> = None;
    let mut span_str: Option<&str> = None;
    let mut positional: Vec<&str> = Vec::with_capacity(3);

    let mut i = start;
    while i < raw_tokens.len() {
        let tok = raw_tokens[i];
        if tok.eq_ignore_ascii_case("x") && i + 1 < raw_tokens.len() {
            x_str = Some(raw_tokens[i + 1]);
            i += 2;
        } else if tok.eq_ignore_ascii_case("y") && i + 1 < raw_tokens.len() {
            y_str = Some(raw_tokens[i + 1]);
            i += 2;
        } else if (tok.eq_ignore_ascii_case("span") || tok.eq_ignore_ascii_case("s"))
            && i + 1 < raw_tokens.len()
        {
            span_str = Some(raw_tokens[i + 1]);
            i += 2;
        } else {
            positional.push(tok);
            i += 1;
        }
    }

    let mut pos_iter = positional.into_iter();
    let x_s = x_str
        .or_else(|| pos_iter.next())
        .ok_or_else(|| "missing x coordinate".to_string())?;
    let y_s = y_str
        .or_else(|| pos_iter.next())
        .ok_or_else(|| "missing y coordinate".to_string())?;
    let span_s = span_str.or_else(|| pos_iter.next());
    if let Some(extra) = pos_iter.next() {
        return Err(format!("unexpected extra token '{extra}'"));
    }

    let target_span = match span_s {
        Some(s) => {
            let v: f64 = s.parse().map_err(|_| format!("invalid span value '{s}'"))?;
            if !(v.is_finite() && v > 0.0) {
                return Err(format!("span must be a positive finite number, got '{s}'"));
            }
            Some(v.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN))
        }
        None => None,
    };

    let mut frac = BigFixed::required_frac_limbs_for_decimal(x_s)
        .max(BigFixed::required_frac_limbs_for_decimal(y_s));
    if let Some(sp) = target_span {
        frac = frac.max(BigFixed::required_frac_limbs(sp));
    }

    let x = BigFixed::from_decimal_str(x_s, frac)?;
    let y = BigFixed::from_decimal_str(y_s, frac)?;

    Ok(ZoomTarget {
        x,
        y,
        target_span,
        jump,
    })
}

/// Logical fractal viewport described by an arbitrary-precision center and requested spans.
#[derive(Clone, Debug)]
pub struct Viewport {
    pub center_x: BigFixed,
    pub center_y: BigFixed,
    pub span_x: f64,
    pub span_y: f64,
}

impl Viewport {
    /// Minimum complex span supported by perturbation theory (`~1e-250`, well past `f64`).
    pub const MIN_SPAN: f64 = 1e-250;
    /// Maximum complex span to keep zooming out bounded.
    pub const MAX_SPAN: f64 = 1e4;
    /// Default initial span used as the 1x magnification reference.
    pub const DEFAULT_SPAN: f64 = 2.5;

    /// Default Mandelbrot view from XaoS (`formulas[0].v` in `src/engine/formulas.cpp`).
    pub fn mandelbrot_default() -> Self {
        Self {
            center_x: BigFixed::from_f64(-0.75, 2),
            center_y: BigFixed::zero(2),
            span_x: Self::DEFAULT_SPAN,
            span_y: Self::DEFAULT_SPAN,
        }
    }

    /// Default viewport bounds for the given [`crate::fractal::FormulaId`].
    pub fn for_formula(formula: crate::fractal::FormulaId) -> Self {
        formula.meta().default_view.to_viewport()
    }

    /// Constructs a deep-zoom viewport centered at exact `BigFixed` coordinates.
    pub fn at_high_precision(center_x: BigFixed, center_y: BigFixed, span: f64) -> Self {
        let span = if span.is_finite() && span > 0.0 {
            span.clamp(Self::MIN_SPAN, Self::MAX_SPAN)
        } else {
            Self::DEFAULT_SPAN
        };
        let frac = BigFixed::required_frac_limbs(span);
        Self {
            center_x: center_x.with_precision(frac),
            center_y: center_y.with_precision(frac),
            span_x: span,
            span_y: span,
        }
    }

    /// Approximate zoom magnification relative to the default view.
    #[inline(always)]
    pub fn zoom_factor(&self) -> f64 {
        Self::DEFAULT_SPAN / self.span_x.max(Self::MIN_SPAN)
    }

    /// Adaptive iteration limit scaling smoothly with zoom depth.
    pub fn adaptive_max_iterations(&self, base_min: u32, max_cap: u32) -> u32 {
        let depth_bits = self.zoom_factor().max(1.0).log2();
        let target = base_min as f64 + depth_bits * 40.0 + depth_bits * depth_bits * 0.2;
        (target as u32).clamp(base_min, max_cap)
    }

    /// Computes the aspect-ratio-corrected complex rectangle matching XaoS's `recalc_view`
    /// (`src/engine/fractal.cpp`).
    pub fn complex_rect(&self, width: usize, height: usize) -> ComplexRect {
        let w = width.max(1) as f64;
        let h = height.max(1) as f64;
        let sx = if self.span_x.is_finite() && self.span_x != 0.0 {
            self.span_x.abs()
        } else {
            Self::DEFAULT_SPAN
        };
        let sy = if self.span_y.is_finite() && self.span_y != 0.0 {
            self.span_y.abs()
        } else {
            Self::DEFAULT_SPAN
        };
        let x_per_px = sx / w;
        let y_per_px = sy / h;
        let per_px = x_per_px.max(y_per_px);

        ComplexRect {
            origin_x: self.center_x.clone(),
            origin_y: self.center_y.clone(),
            half_width: per_px * w * 0.5,
            half_height: per_px * h * 0.5,
        }
    }

    /// Maps window pixel coordinates `(px, py)` to offsets `(dx, dy)` relative to the
    /// viewport center. This avoids `f64` cancellation at arbitrarily deep zooms.
    pub fn pixel_offset(&self, px: f64, py: f64, width: usize, height: usize) -> (f64, f64) {
        let rect = self.complex_rect(width, height);
        let w = width.max(1) as f64;
        let h = height.max(1) as f64;
        let dx = -rect.half_width + px * (rect.width() / w);
        let dy = -rect.half_height + py * (rect.height() / h);
        (dx, dy)
    }

    /// Maps window pixel coordinates `(px, py)` to absolute `f64` complex coordinates.
    pub fn pixel_to_complex(&self, px: f64, py: f64, width: usize, height: usize) -> (f64, f64) {
        let (dx, dy) = self.pixel_offset(px, py, width, height);
        (self.center_x.to_f64() + dx, self.center_y.to_f64() + dy)
    }

    /// Scales the viewport around relative offset `(focus_dx, focus_dy)` from the current
    /// center (`scale_factor < 1.0` zooms in, `scale_factor > 1.0` zooms out).
    ///
    /// Automatically grows `center_x`/`center_y` limb precision as the span shrinks.
    pub fn zoom_toward_offset(&mut self, focus_dx: f64, focus_dy: f64, scale_factor: f64) {
        if !(focus_dx.is_finite()
            && focus_dy.is_finite()
            && scale_factor.is_finite()
            && scale_factor > 0.0)
        {
            return;
        }
        let clamped_x = (self.span_x * scale_factor).clamp(Self::MIN_SPAN, Self::MAX_SPAN);
        let clamped_y = (self.span_y * scale_factor).clamp(Self::MIN_SPAN, Self::MAX_SPAN);

        let eff_scale = if self.span_x > 0.0 && self.span_y > 0.0 {
            let sx = clamped_x / self.span_x;
            let sy = clamped_y / self.span_y;
            if scale_factor < 1.0 {
                sx.max(sy)
            } else {
                sx.min(sy)
            }
        } else {
            scale_factor
        };

        let new_span_x = (self.span_x * eff_scale).clamp(Self::MIN_SPAN, Self::MAX_SPAN);
        let new_span_y = (self.span_y * eff_scale).clamp(Self::MIN_SPAN, Self::MAX_SPAN);

        let shift_x = focus_dx * (1.0 - eff_scale);
        let shift_y = focus_dy * (1.0 - eff_scale);

        let target_frac = BigFixed::required_frac_limbs(new_span_x.min(new_span_y));
        if self.center_x.frac_limbs() < target_frac {
            self.center_x = self.center_x.with_precision(target_frac);
        }
        if self.center_y.frac_limbs() < target_frac {
            self.center_y = self.center_y.with_precision(target_frac);
        }

        self.center_x = self.center_x.add_f64(shift_x);
        self.center_y = self.center_y.add_f64(shift_y);
        self.span_x = new_span_x;
        self.span_y = new_span_y;
    }

    /// Formats the center coordinates with enough decimal digits to preserve precision at the
    /// current zoom depth.
    pub fn format_center_coords(&self) -> (String, String) {
        let digits = BigFixed::decimal_digits_for_span(self.span_x.min(self.span_y));
        (
            self.center_x.to_decimal_string(digits),
            self.center_y.to_decimal_string(digits),
        )
    }

    /// Smoothly zooms toward an arbitrary-precision target `(target_x, target_y)` while
    /// gliding it toward the viewport center so pixel reuse remains high.
    pub fn zoom_toward_target(
        &mut self,
        target_x: &BigFixed,
        target_y: &BigFixed,
        scale_factor: f64,
    ) {
        if !(scale_factor.is_finite() && scale_factor > 0.0) {
            return;
        }
        let dx = target_x.sub_to_f64(&self.center_x);
        let dy = target_y.sub_to_f64(&self.center_y);

        let clamped_x = (self.span_x * scale_factor).clamp(Self::MIN_SPAN, Self::MAX_SPAN);
        let clamped_y = (self.span_y * scale_factor).clamp(Self::MIN_SPAN, Self::MAX_SPAN);

        let eff_scale = if self.span_x > 0.0 && self.span_y > 0.0 {
            let sx = clamped_x / self.span_x;
            let sy = clamped_y / self.span_y;
            if scale_factor < 1.0 {
                sx.max(sy)
            } else {
                sx.min(sy)
            }
        } else {
            scale_factor
        };

        let new_span_x = (self.span_x * eff_scale).clamp(Self::MIN_SPAN, Self::MAX_SPAN);
        let new_span_y = (self.span_y * eff_scale).clamp(Self::MIN_SPAN, Self::MAX_SPAN);

        let blend_scale = if scale_factor < 1.0 && eff_scale == 1.0 {
            scale_factor
        } else {
            eff_scale
        };
        let recenter_blend = (1.0 - blend_scale.powf(2.5)).clamp(0.0, 1.0);
        let target_frac = BigFixed::required_frac_limbs(new_span_x.min(new_span_y));
        if self.center_x.frac_limbs() < target_frac {
            self.center_x = self.center_x.with_precision(target_frac);
        }
        if self.center_y.frac_limbs() < target_frac {
            self.center_y = self.center_y.with_precision(target_frac);
        }

        let rem = 1.0 - recenter_blend;
        if rem < 0.5 {
            let px_frac = target_frac
                .max(self.center_x.frac_limbs())
                .max(target_x.frac_limbs());
            let py_frac = target_frac
                .max(self.center_y.frac_limbs())
                .max(target_y.frac_limbs());
            self.center_x = target_x.with_precision(px_frac).add_f64(-dx * rem);
            self.center_y = target_y.with_precision(py_frac).add_f64(-dy * rem);
        } else {
            self.center_x = self.center_x.add_f64(dx * recenter_blend);
            self.center_y = self.center_y.add_f64(dy * recenter_blend);
        }
        self.span_x = new_span_x;
        self.span_y = new_span_y;
    }

    /// Shifts the viewport center by complex offset `(dx, dy)` relative to the current center,
    /// upgrading `BigFixed` precision as needed for the current span.
    pub fn pan_by_offset(&mut self, dx: f64, dy: f64) {
        if !(dx.is_finite() && dy.is_finite()) {
            return;
        }
        let target_frac = BigFixed::required_frac_limbs(self.span_x.min(self.span_y));
        if self.center_x.frac_limbs() < target_frac {
            self.center_x = self.center_x.with_precision(target_frac);
        }
        if self.center_y.frac_limbs() < target_frac {
            self.center_y = self.center_y.with_precision(target_frac);
        }
        self.center_x = self.center_x.add_f64(dx);
        self.center_y = self.center_y.add_f64(dy);
    }

    /// Zooms to a box centered at offset `(center_dx, center_dy)` with complex spans
    /// `(span_x, span_y)`, clamping spans and upgrading `BigFixed` precision as needed.
    pub fn zoom_to_box(&mut self, center_dx: f64, center_dy: f64, span_x: f64, span_y: f64) {
        if !(center_dx.is_finite()
            && center_dy.is_finite()
            && span_x.is_finite()
            && span_y.is_finite())
        {
            return;
        }
        let new_span_x = span_x.abs().clamp(Self::MIN_SPAN, Self::MAX_SPAN);
        let new_span_y = span_y.abs().clamp(Self::MIN_SPAN, Self::MAX_SPAN);
        let target_frac = BigFixed::required_frac_limbs(new_span_x.min(new_span_y));
        if self.center_x.frac_limbs() < target_frac {
            self.center_x = self.center_x.with_precision(target_frac);
        }
        if self.center_y.frac_limbs() < target_frac {
            self.center_y = self.center_y.with_precision(target_frac);
        }
        self.center_x = self.center_x.add_f64(center_dx);
        self.center_y = self.center_y.add_f64(center_dy);
        self.span_x = new_span_x;
        self.span_y = new_span_y;
    }

    /// Convenience wrapper scaling around an absolute `f64` coordinate (for shallow zooms).
    pub fn zoom_toward(&mut self, focus_x: f64, focus_y: f64, scale_factor: f64) {
        let dx = focus_x - self.center_x.to_f64();
        let dy = focus_y - self.center_y.to_f64();
        self.zoom_toward_offset(dx, dy, scale_factor);
    }
}

impl Default for Viewport {
    fn default() -> Self {
        Self::mandelbrot_default()
    }
}

/// Smooth zoom acceleration/deceleration matching XaoS's `uih_zoom`, `uih_unzoom`,
/// and `uih_slowdown` (`src/include/config.h` and `src/ui-hlp/ui_helper.cpp`).
#[derive(Clone, Copy, Debug)]
pub struct ZoomKinematics {
    velocity: f64,
    max_step: f64,
    accel: f64,
    reference_frame_secs: f64,
    speed_multiplier: f64,
}

impl ZoomKinematics {
    /// Default XaoS `MAXSTEP = 0.008 * 3`.
    pub const MAX_ZOOM_STEP: f64 = 0.008 * 3.0;
    /// Default XaoS `STEP = 0.0006 * 3`.
    pub const ZOOM_ACCEL: f64 = 0.0006 * 3.0;
    /// Default XaoS reference frame time (`FRAMERATE = 20`).
    pub const REFERENCE_FRAME_SECS: f64 = 1.0 / 20.0;
    /// Minimum allowed interactive zoom speed multiplier.
    pub const MIN_SPEED_MULTIPLIER: f64 = 0.25;
    /// Maximum allowed interactive zoom speed multiplier.
    pub const MAX_SPEED_MULTIPLIER: f64 = 16.0;

    pub const fn new() -> Self {
        Self {
            velocity: 0.0,
            max_step: Self::MAX_ZOOM_STEP,
            accel: Self::ZOOM_ACCEL,
            reference_frame_secs: Self::REFERENCE_FRAME_SECS,
            speed_multiplier: 1.0,
        }
    }

    pub fn stop(&mut self) {
        self.velocity = 0.0;
    }

    pub fn is_moving(&self) -> bool {
        self.velocity != 0.0
    }

    #[inline(always)]
    pub fn speed_multiplier(&self) -> f64 {
        self.speed_multiplier
    }

    pub fn set_speed_multiplier(&mut self, mult: f64) {
        if mult.is_finite() {
            self.speed_multiplier =
                mult.clamp(Self::MIN_SPEED_MULTIPLIER, Self::MAX_SPEED_MULTIPLIER);
        }
    }

    pub fn scale_speed(&mut self, factor: f64) {
        if factor.is_finite() {
            self.set_speed_multiplier(self.speed_multiplier * factor);
        }
    }

    pub fn reset_speed(&mut self) {
        self.speed_multiplier = 1.0;
    }

    /// Advances zoom velocity for elapsed frame time `dt_secs`.
    /// Returns `Some(scale_factor)` when zooming is active, or `None` when stationary.
    pub fn step(&mut self, zoom_in: bool, zoom_out: bool, dt_secs: f64) -> Option<f64> {
        let clamped_dt = dt_secs.clamp(1e-6, 0.25);
        let frame_units = clamped_dt / self.reference_frame_secs;

        let scale = if self.velocity != 0.0 {
            Some((1.0 - self.velocity).powf(frame_units * self.speed_multiplier))
        } else {
            None
        };

        if zoom_in && !zoom_out {
            self.velocity = (self.velocity + self.accel * 2.0 * frame_units)
                .clamp(-self.max_step, self.max_step);
        } else if zoom_out && !zoom_in {
            self.velocity = (self.velocity - self.accel * 2.0 * frame_units)
                .clamp(-self.max_step, self.max_step);
        } else if self.velocity > 0.0 {
            let delta = self.accel * frame_units;
            if self.velocity < delta {
                self.velocity = 0.0;
            } else {
                self.velocity -= delta;
            }
        } else if self.velocity < 0.0 {
            let delta = self.accel * frame_units;
            if self.velocity > -delta {
                self.velocity = 0.0;
            } else {
                self.velocity += delta;
            }
        }

        scale
    }
}

impl Default for ZoomKinematics {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn zoom_kinematics_speed_multiplier_scales_exponentially_and_clamps() {
        let dt = ZoomKinematics::REFERENCE_FRAME_SECS;

        let mut base = ZoomKinematics::new();
        let mut fast = ZoomKinematics::new();
        fast.set_speed_multiplier(2.0);

        // Ramp up velocity identically for one step.
        assert!(base.step(true, false, dt).is_none());
        assert!(fast.step(true, false, dt).is_none());

        let s_base = base.step(true, false, dt).unwrap();
        let s_fast = fast.step(true, false, dt).unwrap();
        assert!(
            (s_fast - s_base * s_base).abs() < 1e-12,
            "expected 2x speed ({s_fast}) to square base scale ({s_base})"
        );

        // Bounds clamping and non-finite guards.
        fast.scale_speed(1000.0);
        assert_eq!(
            fast.speed_multiplier(),
            ZoomKinematics::MAX_SPEED_MULTIPLIER
        );
        fast.scale_speed(1e-6);
        assert_eq!(
            fast.speed_multiplier(),
            ZoomKinematics::MIN_SPEED_MULTIPLIER
        );
        fast.set_speed_multiplier(f64::NAN);
        assert_eq!(
            fast.speed_multiplier(),
            ZoomKinematics::MIN_SPEED_MULTIPLIER
        );
        fast.reset_speed();
        assert_eq!(fast.speed_multiplier(), 1.0);
    }

    #[test]
    fn parse_zoom_target_accepts_flexible_forms_and_rejects_bad_input() {
        let t1 = parse_zoom_target("-0.7436438870371587 0.13182590420531197").unwrap();
        assert!(!t1.jump);
        assert!(t1.target_span.is_none());

        let t2 = parse_zoom_target("goto -0.75, 0.1, 1e-40").unwrap();
        assert!(t2.jump);
        assert_eq!(t2.target_span, Some(1e-40));

        let t3 = parse_zoom_target("x = -0.75, y = 0.125, span = 2.5e-20").unwrap();
        assert!(!t3.jump);
        assert_eq!(t3.target_span, Some(2.5e-20));
        assert!((t3.x.to_f64() - (-0.75)).abs() < 1e-15);
        assert!((t3.y.to_f64() - 0.125).abs() < 1e-15);

        let t4 = parse_zoom_target("jump -0.5 0.0 1e-5").unwrap();
        assert!(t4.jump);
        assert_eq!(t4.target_span, Some(1e-5));

        for bad in ["", "only_x", "x=1 y=2 3 4", "0 0 -1", "0 0 abc"] {
            assert!(
                parse_zoom_target(bad).is_err(),
                "expected error for '{bad}'"
            );
        }
    }

    #[test]
    fn zoom_toward_target_converges_onto_deep_coordinate() {
        let target_x =
            BigFixed::from_decimal_str("-0.74364388703715870475219150611477", 8).unwrap();
        let target_y = BigFixed::from_decimal_str("0.13182590420531197493124567890123", 8).unwrap();
        let mut vp = Viewport::mandelbrot_default();

        while vp.span_x > 1e-40 {
            let step = (1e-40 / vp.span_x).max(0.95);
            vp.zoom_toward_target(&target_x, &target_y, step);
        }

        let err_x = target_x.sub_to_f64(&vp.center_x).abs();
        let err_y = target_y.sub_to_f64(&vp.center_y).abs();
        assert!(
            err_x < vp.span_x * 0.01 && err_y < vp.span_y * 0.01,
            "did not converge: err=({err_x:e}, {err_y:e}), span={:e}",
            vp.span_x
        );
    }

    #[test]
    fn viewport_hardens_non_finite_asymmetric_limbs_and_huge_zoom_step() {
        // Non-finite span in at_high_precision falls back cleanly.
        let vp_nan = Viewport::at_high_precision(BigFixed::zero(2), BigFixed::zero(2), f64::NAN);
        assert_eq!(vp_nan.span_x, Viewport::DEFAULT_SPAN);
        assert_eq!(vp_nan.span_y, Viewport::DEFAULT_SPAN);

        // NaN/Inf/zero scale rejected in zoom_toward_offset and zoom_toward_target.
        let mut vp = Viewport::mandelbrot_default();
        let orig_x = vp.center_x.to_f64();
        let orig_span = vp.span_x;
        vp.zoom_toward_offset(f64::NAN, 0.0, 0.5);
        vp.zoom_toward_offset(0.1, 0.1, f64::NAN);
        vp.zoom_toward_offset(0.1, 0.1, -1.0);
        vp.zoom_toward_target(&BigFixed::zero(2), &BigFixed::zero(2), f64::INFINITY);
        assert_eq!(vp.center_x.to_f64(), orig_x);
        assert_eq!(vp.span_x, orig_span);

        // Asymmetric center_y limb upgrade when center_x already has more limbs.
        let mut asym = Viewport {
            center_x: BigFixed::from_f64(-0.5, 8),
            center_y: BigFixed::from_f64(0.1, 2),
            span_x: 1e-40,
            span_y: 1e-40,
        };
        asym.pan_by_offset(1e-41, 1e-41);
        assert!(asym.center_y.frac_limbs() >= BigFixed::required_frac_limbs(1e-40));

        // complex_rect does not overflow to Inf near f64::MAX.
        let huge = Viewport {
            center_x: BigFixed::zero(2),
            center_y: BigFixed::zero(2),
            span_x: f64::MAX * 0.5,
            span_y: f64::MAX * 0.5,
        };
        let rect = huge.complex_rect(1600, 900);
        assert!(rect.half_width.is_finite() && rect.half_height.is_finite());

        // Huge single zoom step anchors from destination instead of stalling ~5.5e-17 away.
        let tx = BigFixed::from_decimal_str("-0.74364388703715870475219150611477", 8).unwrap();
        let ty = BigFixed::from_decimal_str("0.13182590420531197493124567890123", 8).unwrap();
        let mut vp_step = Viewport::mandelbrot_default();
        vp_step.zoom_toward_target(&tx, &ty, 1e-30);
        assert!(tx.sub_to_f64(&vp_step.center_x).abs() < 1e-25);
        assert!(ty.sub_to_f64(&vp_step.center_y).abs() < 1e-25);
    }
}
