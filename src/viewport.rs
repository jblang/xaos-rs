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

    /// Constructs a deep-zoom viewport centered at exact `BigFixed` coordinates.
    pub fn at_high_precision(center_x: BigFixed, center_y: BigFixed, span: f64) -> Self {
        let span = span.clamp(Self::MIN_SPAN, Self::MAX_SPAN);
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
        let aspect = w / h;

        let adjusted_x = self.span_x.abs();
        let adjusted_y = (self.span_y * aspect).abs();
        let size = adjusted_x.max(adjusted_y);

        ComplexRect {
            origin_x: self.center_x.clone(),
            origin_y: self.center_y.clone(),
            half_width: size * 0.5,
            half_height: size * (h / w) * 0.5,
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
        let new_span_x = (self.span_x * scale_factor).clamp(Self::MIN_SPAN, Self::MAX_SPAN);
        let new_span_y = (self.span_y * scale_factor).clamp(Self::MIN_SPAN, Self::MAX_SPAN);

        let eff_scale = if self.span_x > 0.0 && self.span_y > 0.0 {
            let sx = new_span_x / self.span_x;
            let sy = new_span_y / self.span_y;
            if scale_factor < 1.0 {
                sx.max(sy)
            } else {
                sx.min(sy)
            }
        } else {
            scale_factor
        };

        let shift_x = focus_dx * (1.0 - eff_scale);
        let shift_y = focus_dy * (1.0 - eff_scale);

        let target_frac = BigFixed::required_frac_limbs(new_span_x.min(new_span_y));
        if self.center_x.frac_limbs() < target_frac {
            self.center_x = self.center_x.with_precision(target_frac);
            self.center_y = self.center_y.with_precision(target_frac);
        }

        self.center_x = self.center_x.add_f64(shift_x);
        self.center_y = self.center_y.add_f64(shift_y);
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
        assert_eq!(fast.speed_multiplier(), ZoomKinematics::MAX_SPEED_MULTIPLIER);
        fast.scale_speed(1e-6);
        assert_eq!(fast.speed_multiplier(), ZoomKinematics::MIN_SPEED_MULTIPLIER);
        fast.set_speed_multiplier(f64::NAN);
        assert_eq!(fast.speed_multiplier(), ZoomKinematics::MIN_SPEED_MULTIPLIER);
        fast.reset_speed();
        assert_eq!(fast.speed_multiplier(), 1.0);
    }
}
