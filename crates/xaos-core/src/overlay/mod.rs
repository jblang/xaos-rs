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

//! Non-destructive declarative overlay scene shared by the GPU desktop shell
//! (`egui`/`wgpu`) and the pure-`std` CPU rasterizer.
//!
//! Complex-space coordinates and Cartesian grid ticks are anchored in
//! [`BigFixed`] and projected relative to `rect.origin` via `sub_to_f64` so
//! overlays stay rock-steady down to `span = 1e-250`.

pub mod cpu_render;

pub use cpu_render::render_overlay_scene_cpu;

use crate::bigfixed::BigFixed;
use crate::palette::TrueColor;
use crate::viewport::ComplexRect;

/// Maximum number of simultaneous toast notifications retained in [`ToastQueue`].
pub const MAX_TOASTS: usize = 6;

/// Maximum grid lines emitted per axis to prevent pathological draws.
const MAX_GRID_LINES_PER_AXIS: usize = 64;

/// Backend-agnostic RGBA8 overlay color.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct OverlayColor {
    pub r: u8,
    pub g: u8,
    pub b: u8,
    pub a: u8,
}

impl OverlayColor {
    #[inline]
    pub const fn rgba(r: u8, g: u8, b: u8, a: u8) -> Self {
        Self { r, g, b, a }
    }

    #[inline]
    pub const fn rgb(r: u8, g: u8, b: u8) -> Self {
        Self { r, g, b, a: 255 }
    }

    #[inline]
    pub const fn with_alpha(self, a: u8) -> Self {
        Self { a, ..self }
    }

    #[inline]
    pub const fn to_truecolor(self) -> TrueColor {
        ((self.r as u32) << 16) | ((self.g as u32) << 8) | (self.b as u32)
    }
}

/// Coordinate space of a vector overlay vertex.
#[derive(Clone, Debug)]
pub enum OverlayPoint {
    /// Normalized screen coordinates `[0.0, 1.0]` (top-left origin).
    Screen { x: f64, y: f64 },
    /// Aspect-preserving centered square coordinates (`[0,1]×[0,1]` mapped by `min(w, h)`).
    Scaled { x: f64, y: f64 },
    /// Centered window coordinates `[-1.0, 1.0]` (`(0, 0)` at center).
    Window { x: f64, y: f64 },
    /// Arbitrary-precision complex-plane coordinates anchored in [`BigFixed`].
    Complex { re: BigFixed, im: BigFixed },
    /// On the way between two kinds of points, at a fraction of the distance on the screen.
    Between(Box<(OverlayPoint, OverlayPoint)>, f64),
}

impl OverlayPoint {
    /// Projects this point to pixel coordinates `(px, py)` on a `width × height` canvas.
    pub fn project(&self, rect: &ComplexRect, width: f64, height: f64) -> Option<(f64, f64)> {
        self.project_rotated(rect, width, height, 0.0)
    }

    /// Projects this point to pixel coordinates `(px, py)`, rotating `Complex` coordinates
    /// by `angle_rad` to match viewport rotation.
    pub fn project_rotated(
        &self,
        rect: &ComplexRect,
        width: f64,
        height: f64,
        angle_rad: f64,
    ) -> Option<(f64, f64)> {
        if !(width > 0.0 && height > 0.0 && width.is_finite() && height.is_finite()) {
            return None;
        }
        let (u, v) = match self {
            Self::Between(ends, fraction) => {
                let from = ends.0.project_rotated(rect, width, height, angle_rad)?;
                let to = ends.1.project_rotated(rect, width, height, angle_rad)?;
                let mix = |a: f64, b: f64| a + (b - a) * fraction;
                return Some((mix(from.0, to.0), mix(from.1, to.1)));
            }
            Self::Screen { x, y } => (*x, *y),
            Self::Scaled { x, y } => {
                if !(x.is_finite() && y.is_finite()) || x.abs() > 1e6 || y.abs() > 1e6 {
                    return None;
                }
                let scale = width.min(height);
                let px = width * 0.5 + (*x - 0.5) * scale;
                let py = height * 0.5 + (*y - 0.5) * scale;
                return Some((px, py));
            }
            Self::Window { x, y } => (*x * 0.5 + 0.5, *y * 0.5 + 0.5),
            Self::Complex { re, im } => {
                let span_x = 2.0 * rect.half_width;
                let span_y = 2.0 * rect.half_height;
                if !(span_x > 0.0 && span_y > 0.0 && span_x.is_finite() && span_y.is_finite()) {
                    return None;
                }
                let dx = re.sub_to_f64(&rect.origin_x);
                let dy = im.sub_to_f64(&rect.origin_y);
                let (vx, vy) = if angle_rad != 0.0 && angle_rad.is_finite() {
                    let (sin_a, cos_a) = angle_rad.sin_cos();
                    (dx * cos_a - dy * sin_a, dx * sin_a + dy * cos_a)
                } else {
                    (dx, dy)
                };
                (vx / span_x + 0.5, vy / span_y + 0.5)
            }
        };
        if !(u.is_finite() && v.is_finite()) || u.abs() > 1e6 || v.abs() > 1e6 {
            return None;
        }
        Some((u * width, v * height))
    }
}

/// Declarative vector line primitive shared with tutorials and annotations.
#[derive(Clone, Debug)]
pub struct LineItem {
    pub id: u32,
    pub start: OverlayPoint,
    pub end: OverlayPoint,
    pub color: OverlayColor,
    pub width_px: f32,
    pub alpha: f32,
}

/// Horizontal text alignment for subtitle primitives.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum TextAlignH {
    Left,
    #[default]
    Center,
    Right,
}

/// Vertical text alignment for subtitle primitives.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum TextAlignV {
    Top,
    Center,
    #[default]
    Bottom,
}

/// Declarative positioned text/subtitle primitive.
#[derive(Clone, Debug, PartialEq)]
pub struct TextItem {
    pub text: String,
    pub h_align: TextAlignH,
    pub v_align: TextAlignV,
    pub color: OverlayColor,
    pub font_size: f32,
    pub alpha: f32,
}

impl TextItem {
    /// Font size in logical canvas points, including the larger tutorial title slot.
    pub fn display_font_size(&self) -> f32 {
        if self.v_align == TextAlignV::Center && (self.font_size - 18.0).abs() < 0.1 {
            22.0
        } else {
            self.font_size.max(12.0)
        }
    }

    pub fn subtitle(text: impl Into<String>) -> Self {
        Self {
            text: text.into(),
            h_align: TextAlignH::Center,
            v_align: TextAlignV::Bottom,
            color: OverlayColor::rgba(244, 246, 252, 245),
            font_size: 18.0,
            alpha: 1.0,
        }
    }
}

/// XaoS classic Status (`/`) overlay display modes.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum StatusMode {
    #[default]
    None,
    Full,
}

/// Telemetry snapshot rendered by the Status (`/`) overlay.
#[derive(Clone, Debug, Default)]
pub struct StatusTelemetry {
    pub formula: String,
    pub mode: String,
    pub plane: String,
    pub center_x: String,
    pub center_y: String,
    pub span: f64,
    pub zoom_factor: f64,
    pub max_iterations: u32,
    pub used_perturbation: bool,
    pub ref_orbit_len: usize,
    pub frame_ms: f64,
    pub reuse_percent: f64,
    pub autopilot_phase: String,
    pub active_filters: usize,
    pub history_pos: usize,
    pub history_len: usize,
}

/// Expiring notification message shown on the non-destructive overlay layer.
#[derive(Clone, Debug, PartialEq)]
pub struct ToastMessage {
    pub text: String,
    pub remaining_secs: f32,
    pub duration_secs: f32,
}

impl ToastMessage {
    /// Returns fade alpha in `[0.0, 1.0]`, fading smoothly over the final `0.5s`.
    pub fn alpha(&self) -> f32 {
        if self.remaining_secs <= 0.0 {
            0.0
        } else {
            (self.remaining_secs / 0.5).clamp(0.0, 1.0)
        }
    }
}

/// Bounded queue of expiring toast notifications.
#[derive(Clone, Debug, Default)]
pub struct ToastQueue {
    items: Vec<ToastMessage>,
}

impl ToastQueue {
    pub fn new() -> Self {
        Self::default()
    }

    /// Pushes a toast notification, dropping the oldest if at [`MAX_TOASTS`].
    pub fn push(&mut self, text: impl Into<String>, duration_secs: f32) {
        let dur = if duration_secs.is_finite() {
            duration_secs.clamp(0.1, 60.0)
        } else {
            3.0
        };
        if self.items.len() >= MAX_TOASTS {
            let overflow = self.items.len() + 1 - MAX_TOASTS;
            self.items.drain(0..overflow);
        }
        self.items.push(ToastMessage {
            text: text.into(),
            remaining_secs: dur,
            duration_secs: dur,
        });
    }

    /// Advances toast timers by `dt_secs` and removes expired items.
    pub fn tick(&mut self, dt_secs: f32) {
        if !(dt_secs.is_finite() && dt_secs > 0.0) {
            return;
        }
        for item in &mut self.items {
            item.remaining_secs -= dt_secs;
        }
        self.items.retain(|item| item.remaining_secs > 0.0);
    }

    pub fn clear(&mut self) {
        self.items.clear();
    }

    #[inline]
    pub fn is_empty(&self) -> bool {
        self.items.is_empty()
    }

    #[inline]
    pub fn len(&self) -> usize {
        self.items.len()
    }

    #[inline]
    pub fn all(&self) -> &[ToastMessage] {
        &self.items
    }

    /// Returns visible messages (empty slice when `hide_messages` is enabled).
    #[inline]
    pub fn visible(&self, hide_messages: bool) -> &[ToastMessage] {
        if hide_messages {
            &[]
        } else {
            &self.items
        }
    }
}

/// Single projected Cartesian grid line ready for GPU or CPU rendering.
#[derive(Clone, Debug, PartialEq)]
pub struct ProjectedGridLine {
    pub is_vertical: bool,
    pub is_axis: bool,
    pub pos_px: f64,
    pub start_px: (f64, f64),
    pub end_px: (f64, f64),
    pub label: String,
}

/// Complex-space Cartesian coordinate grid overlay anchored in [`BigFixed`].
#[derive(Clone, Debug, PartialEq)]
pub struct GridOverlay {
    pub enabled: bool,
    pub target_divisions: usize,
    pub line_color: OverlayColor,
    pub axis_color: OverlayColor,
    pub label_color: OverlayColor,
    pub show_labels: bool,
}

impl Default for GridOverlay {
    fn default() -> Self {
        Self {
            enabled: false,
            target_divisions: 8,
            line_color: OverlayColor::rgba(255, 255, 255, 42),
            axis_color: OverlayColor::rgba(165, 210, 255, 118),
            label_color: OverlayColor::rgba(225, 232, 245, 200),
            show_labels: true,
        }
    }
}

/// Chooses a human-friendly 1/2/5 × 10^exp grid step for `span`.
fn nice_grid_step(span: f64, target_divisions: usize) -> (f64, i64, i32) {
    let divs = target_divisions.max(2) as f64;
    let raw = (span / divs).max(1e-306);
    let exp = raw.log10().floor() as i32;
    let scale = 10.0_f64.powi(exp);
    let normalized = raw / scale;
    let mant = if normalized <= 1.5 {
        1
    } else if normalized <= 3.5 {
        2
    } else if normalized <= 7.5 {
        5
    } else {
        10
    };
    let (final_mant, final_exp) = if mant == 10 { (1, exp + 1) } else { (mant, exp) };
    let step = final_mant as f64 * 10.0_f64.powi(final_exp);
    (step, final_mant, final_exp)
}

/// Subtracts a small remainder `rem` from a big-endian ASCII digit vector (`0..=9`).
fn sub_small_from_digits(digits: &mut [u8], mut rem: i64) {
    let mut i = digits.len();
    while i > 0 && rem > 0 {
        i -= 1;
        let sub = rem % 10;
        rem /= 10;
        let cur = digits[i] as i64 - sub;
        if cur < 0 {
            digits[i] = (cur + 10) as u8;
            rem += 1;
        } else {
            digits[i] = cur as u8;
        }
    }
}

/// Adds a small integer `add` to a big-endian ASCII digit vector (`0..=9`).
fn add_small_to_digits(digits: &mut Vec<u8>, mut add: i64) {
    let mut i = digits.len();
    while i > 0 && add > 0 {
        i -= 1;
        let sum = digits[i] as i64 + add;
        digits[i] = (sum % 10) as u8;
        add = sum / 10;
    }
    while add > 0 {
        digits.insert(0, (add % 10) as u8);
        add /= 10;
    }
}

/// Computes `floor(origin / (mant * 10^exp)) * (mant * 10^exp)` in exact [`BigFixed`]
/// decimal arithmetic so grid lines never snap or cancel at deep zooms (`1e-250`).
fn floor_multiple_bigfixed(origin: &BigFixed, mant: i64, exp: i32) -> (BigFixed, bool) {
    let step = mant as f64 * 10.0_f64.powi(exp);
    let target_frac = origin.frac_limbs().max(BigFixed::required_frac_limbs(step));
    if exp >= 1 {
        let base_f = (origin.to_f64() / step).floor() * step;
        let is_zero = base_f == 0.0;
        return (BigFixed::from_f64(base_f, target_frac), is_zero);
    }

    let d = (-exp) as usize;
    let dec = origin.to_decimal_string(d + 8);
    let (is_neg, mag) = if let Some(rest) = dec.strip_prefix('-') {
        (true, rest)
    } else {
        (false, dec.as_str())
    };
    let (int_part, frac_part) = mag.split_once('.').unwrap_or((mag, ""));

    let mut digits: Vec<u8> = Vec::with_capacity(int_part.len() + d + 2);
    for b in int_part.bytes() {
        if b.is_ascii_digit() {
            digits.push(b - b'0');
        }
    }
    let frac_bytes = frac_part.as_bytes();
    for i in 0..d {
        let digit = frac_bytes.get(i).copied().unwrap_or(b'0');
        digits.push(digit.saturating_sub(b'0'));
    }
    let has_nonzero_rem = frac_bytes
        .iter()
        .skip(d)
        .any(|&b| b > b'0' && b <= b'9');

    let mut q_rem = 0i64;
    for &dig in &digits {
        q_rem = (q_rem * 10 + dig as i64) % mant;
    }

    if !is_neg {
        if q_rem > 0 {
            sub_small_from_digits(&mut digits, q_rem);
        }
    } else if q_rem > 0 || has_nonzero_rem {
        let add = mant - q_rem;
        add_small_to_digits(&mut digits, add);
    }

    if digits.iter().all(|&x| x == 0) {
        return (BigFixed::zero(target_frac), true);
    }

    if digits.len() <= d {
        let pad = d + 1 - digits.len();
        let mut padded = Vec::with_capacity(d + 1);
        padded.resize(pad, 0);
        padded.extend_from_slice(&digits);
        digits = padded;
    }

    let split = digits.len() - d;
    let mut s = String::with_capacity(digits.len() + 2);
    if is_neg {
        s.push('-');
    }
    for &dig in &digits[..split] {
        s.push((b'0' + dig) as char);
    }
    if d > 0 {
        s.push('.');
        for &dig in &digits[split..] {
            s.push((b'0' + dig) as char);
        }
    }

    let bf = BigFixed::from_decimal_str(&s, target_frac)
        .unwrap_or_else(|_| BigFixed::zero(target_frac));
    (bf, false)
}

fn format_shallow_tick(val: f64, exp: i32) -> String {
    if val.abs() <= 10.0_f64.powi(exp - 6) {
        return "0".to_string();
    }
    let places = (-exp).max(0) as usize;
    let s = format!("{val:.places$}");
    if s.contains('.') {
        let trimmed = s.trim_end_matches('0').trim_end_matches('.');
        if trimmed == "-0" {
            "0".to_string()
        } else {
            trimmed.to_string()
        }
    } else {
        s
    }
}

fn format_grid_label(origin: &BigFixed, dx: f64, k: i64, mant: i64, exp: i32, base_is_zero: bool) -> String {
    if base_is_zero && k == 0 {
        return "0".to_string();
    }
    if exp >= -6 {
        format_shallow_tick(origin.to_f64() + dx, exp)
    } else if k == 0 {
        "0Δ".to_string()
    } else {
        format!("{:+}e{exp}", k * mant)
    }
}

fn clip_segment_to_rect(
    x0: f64,
    y0: f64,
    x1: f64,
    y1: f64,
    width: f64,
    height: f64,
) -> Option<((f64, f64), (f64, f64))> {
    let dx = x1 - x0;
    let dy = y1 - y0;
    let mut t0 = 0.0_f64;
    let mut t1 = 1.0_f64;
    for (p, q) in [(-dx, x0), (dx, width - x0), (-dy, y0), (dy, height - y0)] {
        if p == 0.0 {
            if q < 0.0 {
                return None;
            }
        } else {
            let t = q / p;
            if p < 0.0 {
                if t > t1 {
                    return None;
                }
                if t > t0 {
                    t0 = t;
                }
            } else {
                if t < t0 {
                    return None;
                }
                if t < t1 {
                    t1 = t;
                }
            }
        }
    }
    Some(((x0 + t0 * dx, y0 + t0 * dy), (x0 + t1 * dx, y0 + t1 * dy)))
}

impl GridOverlay {
    /// Projects visible Cartesian grid lines into pixel coordinates for `rect`.
    pub fn project(&self, rect: &ComplexRect, width: f64, height: f64) -> Vec<ProjectedGridLine> {
        self.project_rotated(rect, width, height, 0.0)
    }

    /// Projects visible Cartesian grid lines rotated by `angle_rad` into clipped pixel segments.
    pub fn project_rotated(
        &self,
        rect: &ComplexRect,
        width: f64,
        height: f64,
        angle_rad: f64,
    ) -> Vec<ProjectedGridLine> {
        if !self.enabled
            || !(width > 0.0 && height > 0.0 && width.is_finite() && height.is_finite())
        {
            return Vec::new();
        }
        let span_x = 2.0 * rect.half_width;
        let span_y = 2.0 * rect.half_height;
        if !(span_x > 0.0 && span_y > 0.0 && span_x.is_finite() && span_y.is_finite()) {
            return Vec::new();
        }

        let (step, mant, exp) = nice_grid_step(span_x.min(span_y), self.target_divisions);
        if !(step > 0.0 && step.is_finite()) {
            return Vec::new();
        }

        let eff_angle = if angle_rad.is_finite() { angle_rad } else { 0.0 };
        let half_bound = if eff_angle != 0.0 {
            rect.half_width.hypot(rect.half_height)
        } else {
            0.0
        };
        let hx = if eff_angle != 0.0 { half_bound } else { rect.half_width };
        let hy = if eff_angle != 0.0 { half_bound } else { rect.half_height };

        let mut lines = Vec::new();
        self.project_axis(
            true,
            &rect.origin_x,
            hx,
            hy,
            rect.half_width,
            rect.half_height,
            width,
            height,
            eff_angle,
            step,
            mant,
            exp,
            &mut lines,
        );
        self.project_axis(
            false,
            &rect.origin_y,
            hy,
            hx,
            rect.half_width,
            rect.half_height,
            width,
            height,
            eff_angle,
            step,
            mant,
            exp,
            &mut lines,
        );
        lines
    }

    #[allow(clippy::too_many_arguments)]
    fn project_axis(
        &self,
        is_vertical: bool,
        origin: &BigFixed,
        half: f64,
        other_half: f64,
        rect_hw: f64,
        rect_hh: f64,
        width: f64,
        height: f64,
        angle_rad: f64,
        step: f64,
        mant: i64,
        exp: i32,
        out: &mut Vec<ProjectedGridLine>,
    ) {
        let mut eff_step = step;
        let mut eff_mant = mant;
        let mut eff_exp = exp;
        let (mut base_bf, mut base_is_zero) = floor_multiple_bigfixed(origin, eff_mant, eff_exp);
        let mut base_offset = base_bf.sub_to_f64(origin);
        let mut k_start = ((-half - base_offset) / eff_step).floor() as i64;
        let mut k_end = ((half - base_offset) / eff_step).ceil() as i64;
        let count = k_end.saturating_sub(k_start).saturating_add(1).max(0) as usize;
        if count > MAX_GRID_LINES_PER_AXIS {
            let (ns, nm, ne) = nice_grid_step(2.0 * half, self.target_divisions);
            if ns > 0.0 && ns.is_finite() {
                eff_step = ns;
                eff_mant = nm;
                eff_exp = ne;
                let (b, z) = floor_multiple_bigfixed(origin, eff_mant, eff_exp);
                base_bf = b;
                base_is_zero = z;
                base_offset = base_bf.sub_to_f64(origin);
                k_start = ((-half - base_offset) / eff_step).floor() as i64;
                k_end = ((half - base_offset) / eff_step).ceil() as i64;
            }
            let recount = k_end.saturating_sub(k_start).saturating_add(1).max(0) as usize;
            if recount > MAX_GRID_LINES_PER_AXIS * 2 {
                return;
            }
        }

        let span_x = 2.0 * rect_hw;
        let span_y = 2.0 * rect_hh;
        let (sin_a, cos_a) = angle_rad.sin_cos();
        let to_screen = |dx: f64, dy: f64| -> (f64, f64) {
            let (vx, vy) = if angle_rad != 0.0 {
                (dx * cos_a - dy * sin_a, dx * sin_a + dy * cos_a)
            } else {
                (dx, dy)
            };
            ((vx / span_x + 0.5) * width, (vy / span_y + 0.5) * height)
        };

        let mut emitted = 0usize;
        for k in k_start..=k_end {
            if emitted >= MAX_GRID_LINES_PER_AXIS {
                break;
            }
            let offset = base_offset + k as f64 * eff_step;
            let (raw_start, raw_end, pos_px) = if is_vertical {
                let p0 = to_screen(offset, -other_half);
                let p1 = to_screen(offset, other_half);
                let pos = (offset / span_x + 0.5) * width;
                (p0, p1, pos)
            } else {
                let p0 = to_screen(-other_half, offset);
                let p1 = to_screen(other_half, offset);
                let pos = (offset / span_y + 0.5) * height;
                (p0, p1, pos)
            };
            let Some((start_px, end_px)) =
                clip_segment_to_rect(raw_start.0, raw_start.1, raw_end.0, raw_end.1, width, height)
            else {
                continue;
            };
            let is_axis = (base_is_zero && k == 0)
                || (eff_exp >= -12 && (origin.to_f64() + offset).abs() <= eff_step * 1e-6);
            let label = if self.show_labels {
                if is_axis {
                    "0".to_string()
                } else {
                    format_grid_label(origin, offset, k, eff_mant, eff_exp, base_is_zero)
                }
            } else {
                String::new()
            };
            out.push(ProjectedGridLine {
                is_vertical,
                is_axis,
                pos_px,
                start_px,
                end_px,
                label,
            });
            emitted += 1;
        }
    }
}

/// Complete declarative non-destructive overlay layer rendered above the fractal canvas.
#[derive(Clone, Debug, Default)]
pub struct OverlayScene {
    pub grid: GridOverlay,
    pub status_mode: StatusMode,
    pub hide_messages: bool,
    pub screen_blanked: bool,
    pub toasts: ToastQueue,
    pub lines: Vec<LineItem>,
    pub subtitles: Vec<TextItem>,
}

impl OverlayScene {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn toggle_grid(&mut self) -> bool {
        self.grid.enabled = !self.grid.enabled;
        self.grid.enabled
    }

    pub fn toggle_status(&mut self) -> StatusMode {
        self.status_mode = match self.status_mode {
            StatusMode::Full => StatusMode::None,
            StatusMode::None => StatusMode::Full,
        };
        self.status_mode
    }

    pub fn toggle_hide_messages(&mut self) -> bool {
        self.hide_messages = !self.hide_messages;
        self.hide_messages
    }

    pub fn push_toast(&mut self, text: impl Into<String>, duration_secs: f32) {
        self.toasts.push(text, duration_secs);
    }

    pub fn tick(&mut self, dt_secs: f32) {
        self.toasts.tick(dt_secs);
    }

    pub fn add_line(&mut self, item: LineItem) {
        self.lines.push(item);
    }

    pub fn clear_lines(&mut self) {
        self.lines.clear();
    }

    pub fn set_subtitle(&mut self, text: impl Into<String>) {
        self.set_subtitle_slot(TextItem::subtitle(text));
    }

    /// Updates one of XaoS's 3 independent vertical text slots (`Top`, `Center`, `Bottom`).
    /// An empty `item.text` removes only that slot without affecting `screen_blanked` or lines.
    pub fn set_subtitle_slot(&mut self, item: TextItem) {
        self.subtitles.retain(|s| s.v_align != item.v_align);
        if !item.text.is_empty() {
            self.subtitles.push(item);
        }
    }

    pub fn clear_subtitles(&mut self) {
        self.subtitles.clear();
    }

    /// Exact XaoS `(clearscreen)` semantics: blanks the canvas black and clears text and lines.
    pub fn clear_screen(&mut self) {
        self.screen_blanked = true;
        self.subtitles.clear();
        self.lines.clear();
    }

    /// Exact XaoS `(display)` semantics: unblanks the canvas and clears text and lines.
    pub fn display(&mut self) {
        self.screen_blanked = false;
        self.subtitles.clear();
        self.lines.clear();
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::fractal::MandelbrotConfig;
    use crate::nav::SessionController;
    use crate::palette::TrueColorPalette;
    use crate::viewport::Viewport;
    use crate::zoom::ZoomEngine;

    #[test]
    fn deep_zoom_grid_stays_evenly_spaced_at_1e_250() {
        let cx_str = "-0.743643887037158704752191506114774524109601234567890123456789\
                      012345678901234567890123456789012345678901234567890123456789\
                      012345678901234567890123456789012345678901234567890123456789\
                      012345678901234567890123456789012345678901234567890123456789\
                      0123456789012345678901234567890123456789";
        let cy_str = "0.1318259042053119749312456789012345678901234567890123456789\
                      012345678901234567890123456789012345678901234567890123456789\
                      012345678901234567890123456789012345678901234567890123456789\
                      012345678901234567890123456789012345678901234567890123456789\
                      0123456789012345678901234567890123456789";
        let span = 1e-250;
        let frac = BigFixed::required_frac_limbs(span)
            .max(BigFixed::required_frac_limbs_for_decimal(cx_str));
        let cx = BigFixed::from_decimal_str(cx_str, frac).expect("cx parses");
        let cy = BigFixed::from_decimal_str(cy_str, frac).expect("cy parses");

        let rect1 = ComplexRect {
            origin_x: cx.clone(),
            origin_y: cy.clone(),
            half_width: span * 0.5,
            half_height: span * 0.5 * 0.75,
        };
        let grid = GridOverlay {
            enabled: true,
            ..GridOverlay::default()
        };
        let lines1 = grid.project(&rect1, 800.0, 600.0);
        let vx1: Vec<f64> = lines1
            .iter()
            .filter(|l| l.is_vertical)
            .map(|l| l.pos_px)
            .collect();
        assert!(vx1.len() >= 4, "expected at least 4 vertical grid lines, got {}", vx1.len());

        let (step, _, _) = nice_grid_step(span * 0.75, grid.target_divisions);
        let step_px = (step / span) * 800.0;
        for pair in vx1.windows(2) {
            let spacing = pair[1] - pair[0];
            assert!(
                (spacing - step_px).abs() < 1e-3,
                "uneven spacing at 1e-250: {spacing} vs {step_px}"
            );
        }

        // Pan center by +0.25 * step in exact BigFixed arithmetic: lines shift smoothly by -0.25 * step_px.
        let rect2 = ComplexRect {
            origin_x: cx.add_f64(0.25 * step),
            origin_y: cy,
            half_width: rect1.half_width,
            half_height: rect1.half_height,
        };
        let lines2 = grid.project(&rect2, 800.0, 600.0);
        let vx2: Vec<f64> = lines2
            .iter()
            .filter(|l| l.is_vertical)
            .map(|l| l.pos_px)
            .collect();

        let expected_shift = -0.25 * step_px;
        let mut matched = 0usize;
        for &p1 in &vx1 {
            let shifted = p1 + expected_shift;
            if shifted > 1.0 && shifted < 799.0 {
                let nearest = vx2
                    .iter()
                    .map(|&p2| (p2 - shifted).abs())
                    .fold(f64::INFINITY, f64::min);
                assert!(
                    nearest < 1e-3,
                    "grid line snapped at 1e-250: expected near {shifted}, nearest diff {nearest}"
                );
                matched += 1;
            }
        }
        assert!(matched >= 3, "expected >=3 matched shifted lines, got {matched}");
    }

    #[test]
    fn overlay_toggles_are_nondestructive_to_engine_samples_and_session() {
        let vp = Viewport::mandelbrot_default();
        let rect = vp.complex_rect(64, 48);
        let mut engine = ZoomEngine::new(
            64,
            48,
            MandelbrotConfig {
                max_iterations: 100,
                bailout_radius_sq: 256.0,
                use_periodicity: true,
            },
            TrueColorPalette::xaos_default(),
        );
        engine.render_frame(rect.clone(), None);
        let before_samples = engine.samples().to_vec();

        let mut session = SessionController::new();
        let _ = session.take_dirty_flags();

        let mut scene = OverlayScene::new();
        scene.toggle_grid();
        scene.toggle_status();
        scene.push_toast("Hello overlay", 3.0);
        scene.add_line(LineItem {
            id: 1,
            start: OverlayPoint::Screen { x: 0.1, y: 0.1 },
            end: OverlayPoint::Screen { x: 0.9, y: 0.9 },
            color: OverlayColor::rgba(255, 220, 100, 200),
            width_px: 1.5,
            alpha: 1.0,
        });

        let mut fb = engine.pixels().to_vec();
        render_overlay_scene_cpu(&scene, &rect, 64, 48, &mut fb);

        assert_eq!(engine.samples(), before_samples.as_slice());
        assert!(!session.dirty_flags().any());
        assert_ne!(fb, engine.pixels());
    }

    #[test]
    fn toast_queue_expires_and_respects_hide_messages() {
        let mut scene = OverlayScene::new();
        scene.push_toast("First", 1.0);
        scene.push_toast("Second", 2.5);
        assert_eq!(scene.toasts.visible(false).len(), 2);
        assert!(scene.toasts.visible(true).is_empty());

        scene.tick(1.2);
        assert_eq!(scene.toasts.len(), 1);
        assert_eq!(scene.toasts.all()[0].text, "Second");

        scene.tick(2.0);
        assert!(scene.toasts.is_empty());
    }

    #[test]
    fn scaled_point_clear_screen_display_and_subtitle_slots() {
        let vp = Viewport::mandelbrot_default();
        let rect = vp.complex_rect(1600, 900);
        let center = OverlayPoint::Scaled { x: 0.5, y: 0.5 }
            .project(&rect, 1600.0, 900.0)
            .expect("center projects");
        assert!((center.0 - 800.0).abs() < 1e-6);
        assert!((center.1 - 450.0).abs() < 1e-6);

        let left = OverlayPoint::Scaled { x: 0.0, y: 0.5 }
            .project(&rect, 1600.0, 900.0)
            .expect("left projects");
        assert!((left.0 - 350.0).abs() < 1e-6);
        assert!((left.1 - 450.0).abs() < 1e-6);

        let mut scene = OverlayScene::new();
        scene.clear_screen();
        assert!(scene.screen_blanked);
        let mut top = TextItem::subtitle("Top");
        top.v_align = TextAlignV::Top;
        let mut mid = TextItem::subtitle("Center");
        mid.v_align = TextAlignV::Center;
        let mut bot = TextItem::subtitle("Bottom");
        bot.v_align = TextAlignV::Bottom;
        scene.set_subtitle_slot(top);
        scene.set_subtitle_slot(mid);
        scene.set_subtitle_slot(bot);
        assert_eq!(scene.subtitles.len(), 3);

        let mut clear_mid = TextItem::subtitle("");
        clear_mid.v_align = TextAlignV::Center;
        scene.set_subtitle_slot(clear_mid);
        assert_eq!(scene.subtitles.len(), 2);
        assert!(scene.screen_blanked);

        let mut fb = vec![0x00FF_0000_u32; 8 * 6];
        render_overlay_scene_cpu(&scene, &rect, 8, 6, &mut fb);
        assert!(fb.iter().all(|&p| p == 0), "screen_blanked must clear canvas to black");

        scene.display();
        assert!(!scene.screen_blanked);
        assert!(scene.subtitles.is_empty());
        assert!(scene.lines.is_empty());
    }

    #[test]
    fn toast_queue_sanitizes_non_finite_duration() {
        let mut q = ToastQueue::new();
        q.push("inf", f32::INFINITY);
        q.push("nan", f32::NAN);
        assert_eq!(q.items.len(), 2);
        for item in &q.items {
            assert!(item.duration_secs.is_finite() && item.remaining_secs.is_finite());
        }
    }

    #[test]
    fn pass2_phase3_rotated_grid_and_complex_point_projection() {
        let rect = ComplexRect::from_f64_bounds(-1.0, 1.0, -1.0, 1.0);
        let pt = OverlayPoint::Complex {
            re: BigFixed::from_f64(1.0, 4),
            im: BigFixed::from_f64(0.0, 4),
        };
        let (x, y) = pt
            .project_rotated(&rect, 200.0, 200.0, core::f64::consts::FRAC_PI_2)
            .unwrap();
        assert!((x - 100.0).abs() < 1e-6);
        assert!((y - 200.0).abs() < 1e-6);

        let grid = GridOverlay {
            enabled: true,
            ..Default::default()
        };
        let lines = grid.project_rotated(&rect, 200.0, 200.0, core::f64::consts::FRAC_PI_4);
        assert!(!lines.is_empty());
        for l in &lines {
            assert!(l.start_px.0.is_finite() && l.end_px.1.is_finite());
        }
    }
}
