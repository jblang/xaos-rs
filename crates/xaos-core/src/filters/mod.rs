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

//! Two-stage composable image filter pipeline (`SampleFilter` → `resolve_pixels` → `ImageFilter`)
//! with bidirectional pointer coordinate mapping, overscanned/analytic rotation, and
//! dynamic interactive resolution scaling.

pub mod antialias;
pub mod dynamic_res;
pub mod edge;
pub mod emboss;
pub mod motion_blur;
pub mod rotate;
pub mod starfield;
pub mod stereogram;
pub mod threed;

use core::f64::consts::TAU;

use crate::palette::{
    color_sample, palette_continuous, palette_entry, palette_position, unpack_rgb, ColoringSpec,
    FractalSample, InColorMode, OutColorMode, SampleAux, TrueColor, TrueColorPalette,
};
use crate::viewport::ComplexRect;
use crate::zoom::{WorkerPool, ZoomEngine};

pub use antialias::AntialiasStats;
pub use dynamic_res::DynamicResController;
pub use edge::EdgeFilter;
pub use emboss::EmbossFilter;
pub use motion_blur::MotionBlurFilter;
pub use starfield::StarfieldFilter;
pub use stereogram::StereogramFilter;
pub use threed::ThreeDFilter;

/// Identifier for every filter in the pipeline.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum FilterId {
    Edge,
    Emboss,
    ThreeD,
    Stereogram,
    Starfield,
    Antialias,
    MotionBlur,
    Rotate,
    DynamicRes,
}

impl FilterId {
    pub const ALL: [Self; 9] = [
        Self::Edge,
        Self::Emboss,
        Self::ThreeD,
        Self::Stereogram,
        Self::Starfield,
        Self::Antialias,
        Self::MotionBlur,
        Self::Rotate,
        Self::DynamicRes,
    ];

    #[inline]
    pub const fn shortname(self) -> &'static str {
        match self {
            Self::Edge => "edge",
            Self::Emboss => "emboss",
            Self::ThreeD => "3d",
            Self::Stereogram => "stereogram",
            Self::Starfield => "starfield",
            Self::Antialias => "antialias",
            Self::MotionBlur => "blur",
            Self::Rotate => "rotate",
            Self::DynamicRes => "dynres",
        }
    }

    #[inline]
    pub const fn display_name(self) -> &'static str {
        match self {
            Self::Edge => "Edge Detection",
            Self::Emboss => "Emboss",
            Self::ThreeD => "Pseudo-3D",
            Self::Stereogram => "SIRDS Stereogram",
            Self::Starfield => "Starfield",
            Self::Antialias => "Antialiasing",
            Self::MotionBlur => "Motion Blur",
            Self::Rotate => "Rotation",
            Self::DynamicRes => "Dynamic Resolution",
        }
    }

    pub fn from_shortname(name: &str) -> Option<Self> {
        let lower = name.trim().to_ascii_lowercase();
        Self::ALL
            .iter()
            .copied()
            .find(|id| id.shortname() == lower)
    }
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum EdgeMode {
    Xaos1,
    Xaos2,
    #[default]
    Sobel,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct EdgeConfig {
    pub enabled: bool,
    pub mode: EdgeMode,
    pub strength: f32,
}

impl Default for EdgeConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            mode: EdgeMode::Sobel,
            strength: 1.0,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct EmbossConfig {
    pub enabled: bool,
    pub angle_deg: f32,
    pub strength: f32,
}

impl Default for EmbossConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            angle_deg: 45.0,
            strength: 1.0,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct ThreeDConfig {
    pub enabled: bool,
    pub height_scale: f32,
    pub elevation_deg: f32,
    pub light_azimuth_deg: f32,
    pub shininess: f32,
}

impl Default for ThreeDConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            height_scale: 0.35,
            elevation_deg: 35.0,
            light_azimuth_deg: 40.0,
            shininess: 24.0,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct StereogramConfig {
    pub enabled: bool,
    /// Shift between the images of both eyes for infinitely distant points. XaoS assumes 8.5 cm,
    /// which is 340 pixels at its default pixel size.
    pub eye_separation_px: f32,
    /// Scales the depth between palette entries. 1 is XaoS's depth.
    pub depth_scale: f32,
    pub seed: u32,
}

impl Default for StereogramConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            eye_separation_px: 340.0,
            depth_scale: 1.0,
            seed: 1,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct StarfieldConfig {
    pub enabled: bool,
    pub density: f32,
    pub seed: u32,
}

impl Default for StarfieldConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            density: 0.02,
            seed: 1,
        }
    }
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum AntialiasMode {
    #[default]
    Adaptive,
    Ssaa2x2,
    Ssaa4x4,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct AntialiasConfig {
    pub enabled: bool,
    pub mode: AntialiasMode,
    pub contrast_threshold: f32,
}

impl Default for AntialiasConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            mode: AntialiasMode::Adaptive,
            contrast_threshold: 0.08,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct MotionBlurConfig {
    pub enabled: bool,
    pub decay: f32,
}

impl Default for MotionBlurConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            decay: 0.55,
        }
    }
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum RotateMode {
    #[default]
    FastBilinear,
    FastBicubic,
    ExactAnalytic,
}

impl RotateMode {
    pub const ALL: [Self; 3] = [Self::FastBilinear, Self::FastBicubic, Self::ExactAnalytic];

    #[inline]
    pub const fn display_name(self) -> &'static str {
        match self {
            Self::FastBilinear => "Fast (Bilinear)",
            Self::FastBicubic => "Fast (Bicubic)",
            Self::ExactAnalytic => "Exact Analytic",
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct RotateConfig {
    pub enabled: bool,
    pub angle_rad: f64,
    pub mode: RotateMode,
    pub continuous_speed_rad: f64,
}

impl Default for RotateConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            angle_rad: 0.0,
            mode: RotateMode::FastBilinear,
            continuous_speed_rad: 0.0,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct DynamicResConfig {
    pub enabled: bool,
    pub max_divisor: usize,
    pub target_frame_ms: f64,
}

impl Default for DynamicResConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            max_divisor: 4,
            target_frame_ms: 16.0,
        }
    }
}

/// Complete declarative filter pipeline configuration.
///
/// Enforces mutual exclusion between full-frame heightfield projections
/// (`ThreeD` vs `Stereogram`) through [`Self::set_threed_enabled`],
/// [`Self::set_stereogram_enabled`], and [`Self::set_enabled`].
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct FilterConfig {
    pub edge: EdgeConfig,
    pub emboss: EmbossConfig,
    pub threed: ThreeDConfig,
    pub stereogram: StereogramConfig,
    pub starfield: StarfieldConfig,
    pub antialias: AntialiasConfig,
    pub motion_blur: MotionBlurConfig,
    pub rotate: RotateConfig,
    pub dynamic_res: DynamicResConfig,
}

impl FilterConfig {
    #[inline]
    pub fn set_threed_enabled(&mut self, enabled: bool) {
        self.threed.enabled = enabled;
        if enabled {
            self.stereogram.enabled = false;
        }
    }

    #[inline]
    pub fn set_stereogram_enabled(&mut self, enabled: bool) {
        self.stereogram.enabled = enabled;
        if enabled {
            self.threed.enabled = false;
        }
    }

    /// Returns `true` when the stereogram filter is effectively active (mutually exclusive
    /// with `threed`, which takes precedence if both booleans were set directly).
    #[inline]
    pub fn uses_stereogram(&self) -> bool {
        self.stereogram.enabled && !self.threed.enabled
    }

    /// Returns `true` when a sample filter replaces the fractal's colors, which makes
    /// antialiasing them pointless.
    #[inline]
    pub fn replaces_colors(&self) -> bool {
        self.uses_stereogram()
            || self.starfield.enabled
            || self.emboss.enabled
            || (self.edge.enabled && self.edge.mode != EdgeMode::Sobel)
    }

    pub fn set_enabled(&mut self, id: FilterId, enabled: bool) {
        match id {
            FilterId::Edge => self.edge.enabled = enabled,
            FilterId::Emboss => self.emboss.enabled = enabled,
            FilterId::ThreeD => self.set_threed_enabled(enabled),
            FilterId::Stereogram => self.set_stereogram_enabled(enabled),
            FilterId::Starfield => self.starfield.enabled = enabled,
            FilterId::Antialias => self.antialias.enabled = enabled,
            FilterId::MotionBlur => self.motion_blur.enabled = enabled,
            FilterId::Rotate => self.rotate.enabled = enabled,
            FilterId::DynamicRes => self.dynamic_res.enabled = enabled,
        }
    }

    #[inline]
    pub const fn is_enabled(&self, id: FilterId) -> bool {
        match id {
            FilterId::Edge => self.edge.enabled,
            FilterId::Emboss => self.emboss.enabled,
            FilterId::ThreeD => self.threed.enabled,
            FilterId::Stereogram => self.stereogram.enabled,
            FilterId::Starfield => self.starfield.enabled,
            FilterId::Antialias => self.antialias.enabled,
            FilterId::MotionBlur => self.motion_blur.enabled,
            FilterId::Rotate => self.rotate.enabled,
            FilterId::DynamicRes => self.dynamic_res.enabled,
        }
    }

    #[inline]
    pub fn has_any_active(&self) -> bool {
        FilterId::ALL.iter().any(|&id| self.is_enabled(id))
    }

    #[inline]
    pub fn effective_rotation_rad(&self) -> f64 {
        if self.rotate.enabled && self.rotate.angle_rad.is_finite() {
            self.rotate.angle_rad.rem_euclid(TAU)
        } else {
            0.0
        }
    }

    #[inline]
    pub fn uses_overscan_rotation(&self) -> bool {
        if !self.rotate.enabled || self.rotate.mode == RotateMode::ExactAnalytic {
            return false;
        }
        let a = self.effective_rotation_rad();
        a > 1e-9 && (TAU - a) > 1e-9
    }

    #[inline]
    pub fn uses_exact_rotation(&self) -> bool {
        if !self.rotate.enabled || self.rotate.mode != RotateMode::ExactAnalytic {
            return false;
        }
        let a = self.effective_rotation_rad();
        a > 1e-9 && (TAU - a) > 1e-9
    }

    pub fn reset_all(&mut self) {
        *self = Self::default();
    }
}

/// Read-only view of the continuous fractal sample buffer passed to sample-space filters.
pub struct SampleBufferView<'a> {
    pub width: usize,
    pub height: usize,
    pub samples: &'a [FractalSample],
    pub aux: Option<&'a SampleAux>,
    pub max_iterations: u32,
    pub coloring: ColoringSpec,
    pub palette: &'a TrueColorPalette,
    pub palette_phase: f32,
    /// Size of the view in the complex plane: the smaller of width and height.
    pub view_size: f64,
    /// Screen pixels per sample along each axis, above 1 while the resolution is reduced.
    pub pixel_scale: usize,
}

impl<'a> SampleBufferView<'a> {
    #[inline(always)]
    pub fn interior_color(&self) -> TrueColor {
        self.palette.interior()
    }

    /// See [`palette_entry`].
    #[inline(always)]
    pub(crate) fn entry(&self, idx: usize, cycle: u32, xaos_log: bool) -> u32 {
        palette_entry(
            self.samples[idx],
            self.aux.map(|aux| aux.get(idx)),
            &self.coloring,
            self.max_iterations,
            cycle,
            xaos_log,
        )
    }

    /// The gray level XaoS draws a point with in a gray palette whose entries are `step` apart.
    ///
    /// Entries blend, except between the last one and the inside. True color modes have no
    /// entries, so they give the brightness of their color.
    #[inline(always)]
    pub(crate) fn gray(&self, idx: usize, cycle: u32, step: u32) -> u32 {
        let sample = self.samples[idx];
        let aux = self.aux.map(|aux| aux.get(idx));
        let true_color = if sample.is_interior() {
            self.coloring.in_mode == InColorMode::TrueColor
        } else {
            self.coloring.out_mode == OutColorMode::TrueColor
        };
        if true_color {
            let color =
                color_sample(self.palette, sample, aux, &self.coloring, self.max_iterations, 0.0);
            let [r, g, b] = unpack_rgb(color);
            // XaoS exchanges red and blue here.
            return (b as u32 * 76 + g as u32 * 151 + r as u32 * 29) >> 8;
        }
        let position =
            palette_position(sample, aux, &self.coloring, self.max_iterations, cycle, true);
        let entry = position as u32;
        let next = if entry >= cycle { 1 } else { entry + 1 };
        let weight = ((position - entry as f64) * 256.0) as u32;
        (next * step * weight + entry * step * (256 - weight)) >> 8
    }

    /// The unblended color of an entry of the active palette, after color cycling.
    #[inline(always)]
    pub(crate) fn entry_color(&self, entry: u32) -> TrueColor {
        if entry == 0 {
            return self.interior_color();
        }
        let phase = self
            .palette_phase
            .rem_euclid(self.palette.cycle_len() as f32);
        palette_continuous(self.palette, (entry - 1) as f32, phase)
    }

    /// Returns a continuous scalar height/potential at linear pixel index `idx`
    /// (`max_iterations` for interior points matching XaoS `3d.cpp`/`stereogram.cpp`,
    /// and `iter + smooth_frac` for exterior points).
    #[inline(always)]
    pub fn continuous_height(&self, idx: usize) -> f32 {
        let s = self.samples[idx];
        if s.is_interior() {
            self.max_iterations as f32
        } else {
            s.iter as f32 + s.smooth_frac
        }
    }
}

/// Stage-1 filter operating directly on continuous [`FractalSample`] values before/during shading.
pub trait SampleFilter: Send + Sync {
    fn id(&self) -> FilterId;
    fn apply_samples(
        &self,
        src: &SampleBufferView<'_>,
        pixels: &mut [TrueColor],
        scratch: &mut Vec<TrueColor>,
        pool: &WorkerPool,
    );
}

/// Stage-2 filter operating on packed `0x00RRGGBB` truecolor framebuffers after `resolve_pixels`.
pub trait ImageFilter: Send {
    fn id(&self) -> FilterId;
    fn apply_image(
        &mut self,
        width: usize,
        height: usize,
        src: &[TrueColor],
        dst: &mut [TrueColor],
        pool: &WorkerPool,
    );
    fn reset(&mut self) {}
}

/// Exact bidirectional coordinate mapping describing active overscan rotation,
/// exact analytic rotation, and dynamic resolution scaling for the current frame.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct CoordMapping {
    pub screen_width: usize,
    pub screen_height: usize,
    pub base_render_width: usize,
    pub base_render_height: usize,
    pub render_width: usize,
    pub render_height: usize,
    pub overscan_rotation_rad: f64,
    pub exact_rotation_rad: f64,
    pub dyn_res_divisor: usize,
    pub threed_sin_elev: f64,
}

impl CoordMapping {
    #[inline]
    pub fn identity(width: usize, height: usize) -> Self {
        let w = width.max(1);
        let h = height.max(1);
        Self {
            screen_width: w,
            screen_height: h,
            base_render_width: w,
            base_render_height: h,
            render_width: w,
            render_height: h,
            overscan_rotation_rad: 0.0,
            exact_rotation_rad: 0.0,
            dyn_res_divisor: 1,
            threed_sin_elev: 1.0,
        }
    }

    pub fn from_config(
        screen_w: usize,
        screen_h: usize,
        config: &FilterConfig,
        dyn_res_divisor: usize,
    ) -> Self {
        let sw = screen_w.max(1);
        let sh = screen_h.max(1);
        // SIRDS requires strictly horizontal, unblurred scanlines.
        let force_sirds = config.uses_stereogram();
        let div = if force_sirds {
            1
        } else {
            dyn_res_divisor.clamp(1, 4)
        };
        let overscan_rot = if !force_sirds && config.uses_overscan_rotation() {
            config.effective_rotation_rad()
        } else {
            0.0
        };
        let exact_rot = if (force_sirds && config.rotate.enabled) || config.uses_exact_rotation() {
            config.effective_rotation_rad()
        } else {
            0.0
        };

        let (base_w, base_h) = if overscan_rot != 0.0 {
            let sq = rotate::overscan_size(sw, sh);
            (sq, sq)
        } else {
            (sw, sh)
        };
        let (rw, rh) = dynamic_res::render_dimensions(base_w, base_h, div);
        let threed_sin_elev = if config.threed.enabled {
            let elev = if config.threed.elevation_deg.is_finite() {
                config.threed.elevation_deg
            } else {
                35.0
            };
            elev.clamp(10.0, 80.0).to_radians().sin() as f64
        } else {
            1.0
        };

        Self {
            screen_width: sw,
            screen_height: sh,
            base_render_width: base_w,
            base_render_height: base_h,
            render_width: rw,
            render_height: rh,
            overscan_rotation_rad: overscan_rot,
            exact_rotation_rad: exact_rot,
            dyn_res_divisor: div,
            threed_sin_elev,
        }
    }

    /// Computes the overscan-scaled `ComplexRect` matching `base_render_width x base_render_height`.
    #[inline]
    pub fn render_complex_rect(&self, screen_rect: &ComplexRect) -> ComplexRect {
        let mut rect = screen_rect.clone();
        if self.base_render_width != self.screen_width
            || self.base_render_height != self.screen_height
        {
            rect.half_width *= self.base_render_width as f64 / self.screen_width.max(1) as f64;
            rect.half_height *= self.base_render_height as f64 / self.screen_height.max(1) as f64;
        }
        rect
    }

    /// Maps a screen pixel coordinate `(sx, sy)` into render-buffer pixel coordinates `(rx, ry)`.
    #[inline]
    pub fn screen_to_render(&self, sx: f64, sy: f64) -> (f64, f64) {
        let sy_adj = if self.threed_sin_elev < 1.0 && self.threed_sin_elev > 0.0 {
            let h_max = self.screen_height.saturating_sub(1) as f64;
            h_max - (h_max - sy) / self.threed_sin_elev
        } else {
            sy
        };
        let (bx, by) = rotate::screen_to_overscan(
            sx,
            sy_adj,
            self.screen_width,
            self.screen_height,
            self.base_render_width,
            self.base_render_height,
            self.overscan_rotation_rad,
        );
        let scale_x = self.render_width as f64 / self.base_render_width as f64;
        let scale_y = self.render_height as f64 / self.base_render_height as f64;
        (bx * scale_x, by * scale_y)
    }

    /// Exact inverse of [`Self::screen_to_render`].
    #[inline]
    pub fn render_to_screen(&self, rx: f64, ry: f64) -> (f64, f64) {
        let inv_x = self.base_render_width as f64 / self.render_width as f64;
        let inv_y = self.base_render_height as f64 / self.render_height as f64;
        let (sx, by) = rotate::overscan_to_screen(
            rx * inv_x,
            ry * inv_y,
            self.screen_width,
            self.screen_height,
            self.base_render_width,
            self.base_render_height,
            self.overscan_rotation_rad,
        );
        let sy = if self.threed_sin_elev < 1.0 {
            let h_max = self.screen_height.saturating_sub(1) as f64;
            h_max - (h_max - by) * self.threed_sin_elev
        } else {
            by
        };
        (sx, sy)
    }

    /// Maps a screen pixel `(sx, sy)` to an unrotated complex offset relative to the center
    /// given the **screen** `ComplexRect` half-extents (automatically scaling for overscan).
    #[inline]
    pub fn screen_to_complex_offset_from_screen_rect(
        &self,
        sx: f64,
        sy: f64,
        screen_half_width: f64,
        screen_half_height: f64,
    ) -> (f64, f64) {
        let hw = screen_half_width * (self.base_render_width as f64 / self.screen_width.max(1) as f64);
        let hh =
            screen_half_height * (self.base_render_height as f64 / self.screen_height.max(1) as f64);
        self.screen_to_complex_offset(sx, sy, hw, hh)
    }

    /// Maps a screen pixel `(sx, sy)` directly to an unrotated complex offset `(dx, dy)`
    /// relative to the viewport center, accounting for overscan, dynamic-res, AND exact rotation.
    #[inline]
    pub fn screen_to_complex_offset(
        &self,
        sx: f64,
        sy: f64,
        half_width: f64,
        half_height: f64,
    ) -> (f64, f64) {
        let (rx, ry) = self.screen_to_render(sx, sy);
        let nx = (rx / self.render_width as f64) * 2.0 - 1.0;
        let ny = (ry / self.render_height as f64) * 2.0 - 1.0;
        let vx = nx * half_width;
        let vy = ny * half_height;
        if self.exact_rotation_rad == 0.0 {
            (vx, vy)
        } else {
            let (sin_a, cos_a) = self.exact_rotation_rad.sin_cos();
            (vx * cos_a + vy * sin_a, -vx * sin_a + vy * cos_a)
        }
    }

    /// Exact inverse of [`Self::screen_to_complex_offset`].
    #[inline]
    pub fn complex_offset_to_screen(
        &self,
        dx: f64,
        dy: f64,
        half_width: f64,
        half_height: f64,
    ) -> (f64, f64) {
        let (vx, vy) = if self.exact_rotation_rad == 0.0 {
            (dx, dy)
        } else {
            let (sin_a, cos_a) = self.exact_rotation_rad.sin_cos();
            (dx * cos_a - dy * sin_a, dx * sin_a + dy * cos_a)
        };
        if half_width == 0.0 || half_height == 0.0 || !half_width.is_finite() || !half_height.is_finite() {
            return (self.screen_width as f64 * 0.5, self.screen_height as f64 * 0.5);
        }
        let nx = vx / half_width;
        let ny = vy / half_height;
        let rx = (nx + 1.0) * 0.5 * self.render_width as f64;
        let ry = (ny + 1.0) * 0.5 * self.render_height as f64;
        self.render_to_screen(rx, ry)
    }

    #[inline]
    pub fn is_identity_image_stage(&self) -> bool {
        self.overscan_rotation_rad == 0.0
            && self.render_width == self.screen_width
            && self.render_height == self.screen_height
    }
}

#[derive(Clone, Debug)]
struct PreBlurCacheKey {
    pixel_generation: u64,
    origin_x: crate::bigfixed::BigFixed,
    origin_y: crate::bigfixed::BigFixed,
    half_width_bits: u64,
    half_height_bits: u64,
    mapping: CoordMapping,
    pre_blur_config: FilterConfig,
    interactive: bool,
    max_iterations: u32,
    interior_color: TrueColor,
}

impl PreBlurCacheKey {
    fn matches(&self, other: &Self) -> bool {
        self.pixel_generation == other.pixel_generation
            && self.half_width_bits == other.half_width_bits
            && self.half_height_bits == other.half_height_bits
            && self.mapping == other.mapping
            && self.pre_blur_config == other.pre_blur_config
            && self.interactive == other.interactive
            && self.max_iterations == other.max_iterations
            && self.interior_color == other.interior_color
            && self.origin_x.exact_eq(&other.origin_x)
            && self.origin_y.exact_eq(&other.origin_y)
    }
}

struct PreBlurCache {
    key: PreBlurCacheKey,
    aa_stats: AntialiasStats,
}

/// Precomputes `(continuous_height + 1.0).ln()` once per pixel into `out` in parallel
/// so relief/edge filters share a single transcendental pass per frame.
pub(crate) fn compute_log_height_plane(
    src: &SampleBufferView<'_>,
    out: &mut Vec<f32>,
    pool: &WorkerPool,
) {
    let w = src.width;
    let h = src.height;
    let len = match w.checked_mul(h) {
        Some(l) if l > 0 && src.samples.len() >= l => l,
        _ => return,
    };
    if out.len() < len {
        out.resize(len, 0.0);
    }
    pool.par_chunks_mut(&mut out[..len], w, |y, row_out| {
        let row_off = y * w;
        for (x, slot) in row_out.iter_mut().enumerate() {
            *slot = (src.continuous_height(row_off + x) + 1.0).ln();
        }
    });
}

/// Stateful host orchestrating sample-space and image-space filters, dynamic resolution,
/// and exact bidirectional pointer coordinate transforms.
pub struct FilterPipeline {
    config: FilterConfig,
    dyn_res: DynamicResController,
    motion_blur: MotionBlurFilter,
    render_buf: Vec<TrueColor>,
    scratch: Vec<TrueColor>,
    blur_scratch: Vec<TrueColor>,
    aa_mask: Vec<u8>,
    log_height_buf: Vec<f32>,
    last_mapping: CoordMapping,
    pre_blur_cache: Option<PreBlurCache>,
}

impl Default for FilterPipeline {
    fn default() -> Self {
        Self::new()
    }
}

impl FilterPipeline {
    pub fn new() -> Self {
        Self {
            config: FilterConfig::default(),
            dyn_res: DynamicResController::new(),
            motion_blur: MotionBlurFilter::default(),
            render_buf: Vec::new(),
            scratch: Vec::new(),
            blur_scratch: Vec::new(),
            aa_mask: Vec::new(),
            log_height_buf: Vec::new(),
            last_mapping: CoordMapping::identity(1, 1),
            pre_blur_cache: None,
        }
    }

    #[inline]
    pub fn config(&self) -> &FilterConfig {
        &self.config
    }

    #[inline]
    pub fn config_mut(&mut self) -> &mut FilterConfig {
        &mut self.config
    }

    pub fn set_config(&mut self, mut config: FilterConfig) {
        if config.threed.enabled {
            config.stereogram.enabled = false;
        }
        if !config.motion_blur.enabled {
            self.motion_blur.reset();
            self.pre_blur_cache = None;
        }
        self.config = config;
    }

    pub fn reset_temporal(&mut self) {
        self.dyn_res.reset();
        self.motion_blur.reset();
        self.pre_blur_cache = None;
    }

    /// Computes the render-target [`CoordMapping`] for the upcoming frame, updating the
    /// dynamic-resolution hysteresis controller when `interactive` is true.
    pub fn prepare_mapping(
        &mut self,
        screen_w: usize,
        screen_h: usize,
        interactive: bool,
        ema_frame_ms: f64,
    ) -> CoordMapping {
        let div = self
            .dyn_res
            .update(&self.config.dynamic_res, interactive, ema_frame_ms);
        let mapping = CoordMapping::from_config(screen_w, screen_h, &self.config, div);
        self.last_mapping = mapping;
        mapping
    }

    #[inline]
    pub fn last_mapping(&self) -> CoordMapping {
        self.last_mapping
    }

    /// Maps screen coordinates to render-buffer fractal coordinates using the latest mapping.
    #[inline]
    pub fn screen_to_fractal(&self, sx: f64, sy: f64) -> (f64, f64) {
        self.last_mapping.screen_to_render(sx, sy)
    }

    /// Exact inverse of [`Self::screen_to_fractal`].
    #[inline]
    pub fn fractal_to_screen(&self, fx: f64, fy: f64) -> (f64, f64) {
        self.last_mapping.render_to_screen(fx, fy)
    }

    /// Runs enabled sample-space filters in canonical order:
    /// `Edge` → `Emboss` → `Starfield` → `ThreeD` (or `Stereogram`).
    pub fn apply_sample_stage(
        &mut self,
        view: &SampleBufferView<'_>,
        pixels: &mut [TrueColor],
        pool: &WorkerPool,
    ) {
        let overwrites_pixels = self.config.uses_stereogram() || self.config.starfield.enabled;
        let need_emboss = !overwrites_pixels && self.config.emboss.enabled;
        // Emboss draws the edges itself, because it replaces their colors.
        let need_edge = !overwrites_pixels && !need_emboss && self.config.edge.enabled;
        let need_threed = self.config.threed.enabled;
        let need_log_heights =
            (need_edge && self.config.edge.mode == EdgeMode::Sobel) || need_threed;
        let log_heights = if need_log_heights {
            if let Some(len) = view.width.checked_mul(view.height) {
                compute_log_height_plane(view, &mut self.log_height_buf, pool);
                (self.log_height_buf.len() >= len).then_some(&self.log_height_buf[..len])
            } else {
                None
            }
        } else {
            None
        };

        if need_edge {
            EdgeFilter(self.config.edge).apply_samples_with_heights(
                view,
                log_heights,
                pixels,
                &mut self.scratch,
                pool,
            );
        }
        if need_emboss {
            EmbossFilter(self.config.emboss).apply_with_edges(
                view,
                &self.config.edge,
                pixels,
                &mut self.scratch,
                pool,
            );
        }
        if self.config.starfield.enabled {
            StarfieldFilter(self.config.starfield).apply_samples(
                view,
                pixels,
                &mut self.scratch,
                pool,
            );
        }
        if need_threed {
            ThreeDFilter(self.config.threed).apply_samples_with_heights(
                view,
                log_heights,
                pixels,
                &mut self.scratch,
                pool,
            );
        } else if self.config.stereogram.enabled {
            StereogramFilter(self.config.stereogram).apply_samples(
                view,
                pixels,
                &mut self.scratch,
                pool,
            );
        }
    }

    /// Resets temporal state and returns `true` when no filters or image-stage transforms
    /// are active, letting callers pack directly from `engine.pixels()` with zero copy.
    #[inline]
    pub fn passthrough_if_identity(&mut self, mapping: CoordMapping) -> bool {
        if !self.config.has_any_active() && mapping.is_identity_image_stage() {
            self.motion_blur.reset();
            self.pre_blur_cache = None;
            true
        } else {
            false
        }
    }

    /// Returns `true` when temporal filters (motion blur) have finished converging.
    #[inline]
    pub fn is_temporal_settled(&self) -> bool {
        !self.config.motion_blur.enabled || self.motion_blur.is_settled()
    }

    /// Executes the full two-stage filter pipeline against `engine`'s latest frame:
    /// 1. Settled AA (`Adaptive` / `Ssaa2x2` / `Ssaa4x4`) or raw `engine.pixels()`
    /// 2. Sample-space filters (`Edge`, `Emboss`, `Starfield`, `ThreeD`/`Stereogram`)
    /// 3. Geometric image stage (`Rotate` bilinear/bicubic + `DynamicRes` upscale)
    /// 4. Temporal `MotionBlur`
    pub fn apply_full_frame(
        &mut self,
        engine: &ZoomEngine,
        rect: &ComplexRect,
        interactive: bool,
        mapping: CoordMapping,
        out_pixels: &mut [TrueColor],
    ) -> AntialiasStats {
        self.apply_full_frame_dt(engine, rect, interactive, mapping, 1.0 / 30.0, out_pixels)
    }

    /// Executes the full two-stage filter pipeline with explicit elapsed `dt_secs`
    /// for time-based temporal motion blur convergence.
    pub fn apply_full_frame_dt(
        &mut self,
        engine: &ZoomEngine,
        rect: &ComplexRect,
        interactive: bool,
        mapping: CoordMapping,
        dt_secs: f64,
        out_pixels: &mut [TrueColor],
    ) -> AntialiasStats {
        self.apply_full_frame_dt_cancellable(
            engine,
            rect,
            interactive,
            mapping,
            dt_secs,
            out_pixels,
            None,
        )
    }

    /// Like [`Self::apply_full_frame_dt`], cooperatively forwarding `cancel` into
    /// supersampling and skipping post-processing if aborted.
    #[allow(clippy::too_many_arguments)]
    pub fn apply_full_frame_dt_cancellable(
        &mut self,
        engine: &ZoomEngine,
        rect: &ComplexRect,
        interactive: bool,
        mapping: CoordMapping,
        dt_secs: f64,
        out_pixels: &mut [TrueColor],
        cancel: Option<&std::sync::atomic::AtomicBool>,
    ) -> AntialiasStats {
        let out_len = match mapping.screen_width.checked_mul(mapping.screen_height) {
            Some(l) if l == out_pixels.len() => l,
            _ => return AntialiasStats::default(),
        };
        let rw = engine.width();
        let rh = engine.height();
        let r_len = match rw.checked_mul(rh) {
            Some(l) if rw == mapping.render_width && rh == mapping.render_height && engine.pixels().len() >= l => l,
            _ => return AntialiasStats::default(),
        };

        if !self.config.has_any_active() && mapping.is_identity_image_stage() {
            self.motion_blur.reset();
            self.pre_blur_cache = None;
            out_pixels[..out_len].copy_from_slice(&engine.pixels()[..out_len]);
            return AntialiasStats::default();
        }

        let pool = engine.worker_pool();
        let mut pre_blur_config = self.config;
        pre_blur_config.motion_blur = MotionBlurConfig::default();
        let cache_key = PreBlurCacheKey {
            pixel_generation: engine.pixel_generation(),
            origin_x: rect.origin_x.clone(),
            origin_y: rect.origin_y.clone(),
            half_width_bits: rect.half_width.to_bits(),
            half_height_bits: rect.half_height.to_bits(),
            mapping,
            pre_blur_config,
            interactive,
            max_iterations: engine.spec().max_iterations,
            interior_color: engine.palette().interior(),
        };
        if self.config.motion_blur.enabled && !self.motion_blur.is_settled() {
            if let Some(ref cached) = self.pre_blur_cache {
                if cached.key.matches(&cache_key) {
                    self.motion_blur.config = self.config.motion_blur;
                    if self.motion_blur.step_toward_last_src(
                        mapping.screen_width,
                        mapping.screen_height,
                        out_pixels,
                        dt_secs,
                        pool,
                    ) {
                        return cached.aa_stats;
                    }
                }
            }
        }

        self.render_buf.resize(r_len, 0);

        let aa_stats = if self.config.antialias.enabled
            && !interactive
            && !self.config.replaces_colors()
        {
            engine.supersample_pixels_with_mask(
                rect,
                &self.config.antialias,
                &mut self.render_buf,
                &mut self.aa_mask,
                cancel,
            )
        } else {
            self.render_buf[..r_len].copy_from_slice(&engine.pixels()[..r_len]);
            AntialiasStats::default()
        };
        if cancel.is_some_and(|c| c.load(std::sync::atomic::Ordering::Relaxed)) {
            self.pre_blur_cache = None;
            return aa_stats;
        }

        let view = SampleBufferView {
            width: rw,
            height: rh,
            samples: engine.samples(),
            aux: engine.aux(),
            max_iterations: engine.spec().max_iterations,
            coloring: engine.coloring(),
            palette: engine.palette(),
            palette_phase: engine.palette_phase(),
            view_size: 2.0 * rect.half_width.min(rect.half_height),
            pixel_scale: mapping.dyn_res_divisor.max(1),
        };
        let mut render_buf = core::mem::take(&mut self.render_buf);
        self.apply_sample_stage(&view, &mut render_buf, pool);
        self.apply_image_stage(mapping, &render_buf, out_pixels, pool);
        render_buf.truncate(r_len);
        self.render_buf = render_buf;

        if self.config.motion_blur.enabled {
            self.motion_blur.config = self.config.motion_blur;
            self.blur_scratch.resize(out_len, 0);
            self.blur_scratch.copy_from_slice(out_pixels);
            self.motion_blur.apply_image_dt(
                mapping.screen_width,
                mapping.screen_height,
                &self.blur_scratch,
                out_pixels,
                dt_secs,
                pool,
            );
            self.pre_blur_cache = Some(PreBlurCache {
                key: cache_key,
                aa_stats,
            });
        } else {
            self.motion_blur.reset();
            self.pre_blur_cache = None;
        }

        aa_stats
    }

    /// Runs the image-space stage (fast bilinear/bicubic rotation and/or dynamic-resolution
    /// upsampling) writing `mapping.screen_width * mapping.screen_height` pixels into `out_pixels`.
    pub fn apply_image_stage(
        &mut self,
        mapping: CoordMapping,
        render_pixels: &[TrueColor],
        out_pixels: &mut [TrueColor],
        pool: &WorkerPool,
    ) {
        let expected_out = match mapping.screen_width.checked_mul(mapping.screen_height) {
            Some(l) if l == out_pixels.len() => l,
            _ => return,
        };
        let expected_render = match mapping.render_width.checked_mul(mapping.render_height) {
            Some(l) if render_pixels.len() >= l => l,
            _ => return,
        };
        let render_pixels = &render_pixels[..expected_render];
        let out_pixels = &mut out_pixels[..expected_out];

        if mapping.overscan_rotation_rad != 0.0 {
            let need_upscale = mapping.render_width != mapping.base_render_width
                || mapping.render_height != mapping.base_render_height;
            if need_upscale {
                let base_len = mapping.base_render_width * mapping.base_render_height;
                self.scratch.resize(base_len, 0);
                dynamic_res::upscale_bilinear(
                    mapping.render_width,
                    mapping.render_height,
                    render_pixels,
                    mapping.base_render_width,
                    mapping.base_render_height,
                    &mut self.scratch,
                    pool,
                );
                match self.config.rotate.mode {
                    RotateMode::FastBicubic => rotate::rotate_image_bicubic(
                        mapping.base_render_width,
                        mapping.base_render_height,
                        &self.scratch,
                        mapping.screen_width,
                        mapping.screen_height,
                        out_pixels,
                        mapping.overscan_rotation_rad,
                        pool,
                    ),
                    _ => rotate::rotate_image_bilinear(
                        mapping.base_render_width,
                        mapping.base_render_height,
                        &self.scratch,
                        mapping.screen_width,
                        mapping.screen_height,
                        out_pixels,
                        mapping.overscan_rotation_rad,
                        pool,
                    ),
                }
            } else {
                match self.config.rotate.mode {
                    RotateMode::FastBicubic => rotate::rotate_image_bicubic(
                        mapping.render_width,
                        mapping.render_height,
                        render_pixels,
                        mapping.screen_width,
                        mapping.screen_height,
                        out_pixels,
                        mapping.overscan_rotation_rad,
                        pool,
                    ),
                    _ => rotate::rotate_image_bilinear(
                        mapping.render_width,
                        mapping.render_height,
                        render_pixels,
                        mapping.screen_width,
                        mapping.screen_height,
                        out_pixels,
                        mapping.overscan_rotation_rad,
                        pool,
                    ),
                }
            }
        } else if mapping.render_width != mapping.screen_width
            || mapping.render_height != mapping.screen_height
        {
            dynamic_res::upscale_bilinear(
                mapping.render_width,
                mapping.render_height,
                render_pixels,
                mapping.screen_width,
                mapping.screen_height,
                out_pixels,
                pool,
            );
        } else if render_pixels.len() == out_pixels.len() {
            out_pixels.copy_from_slice(render_pixels);
        }
    }
}

#[cfg(test)]
mod tests {
    use core::f64::consts::PI;

    use super::*;
    use crate::bigfixed::BigFixed;
    use crate::fractal::MandelbrotConfig;
    use crate::palette::{pack_rgb, TrueColorPalette};
    use crate::viewport::Viewport;
    use crate::zoom::ZoomEngine;

    #[test]
    fn coordinate_mapping_round_trips_under_rotation_overscan_and_dynres() {
        let angles_deg = [0.0_f64, 15.0, 37.0, 90.0, 135.0, 180.0, 245.0, 359.0];
        let sizes = [(800usize, 600usize), (1920, 1080), (320, 500)];
        let modes = [
            RotateMode::FastBilinear,
            RotateMode::FastBicubic,
            RotateMode::ExactAnalytic,
        ];
        let divs = [1usize, 2, 4];

        for &(sw, sh) in &sizes {
            for &angle_deg in &angles_deg {
                for &mode in &modes {
                    for &div in &divs {
                        let mut cfg = FilterConfig::default();
                        cfg.rotate.enabled = true;
                        cfg.rotate.mode = mode;
                        cfg.rotate.angle_rad = angle_deg.to_radians();
                        let m = CoordMapping::from_config(sw, sh, &cfg, div);

                        for &(sx, sy) in &[
                            (0.0, 0.0),
                            (sw as f64 * 0.5, sh as f64 * 0.5),
                            (sw as f64 * 0.23, sh as f64 * 0.71),
                            (sw as f64 - 1.0, sh as f64 - 1.0),
                        ] {
                            let (rx, ry) = m.screen_to_render(sx, sy);
                            let (bx, by) = m.render_to_screen(rx, ry);
                            assert!(
                                (bx - sx).abs() < 1e-9 && (by - sy).abs() < 1e-9,
                                "screen<->render failed for ({sw}x{sh}, {angle_deg}°, {mode:?}, div={div}): ({sx},{sy}) -> ({bx},{by})"
                            );

                            let (dx, dy) = m.screen_to_complex_offset(sx, sy, 1.5, 1.1);
                            let (cx, cy) = m.complex_offset_to_screen(dx, dy, 1.5, 1.1);
                            assert!(
                                (cx - sx).abs() < 1e-9 && (cy - sy).abs() < 1e-9,
                                "screen<->complex failed for ({sw}x{sh}, {angle_deg}°, {mode:?}, div={div}): ({sx},{sy}) -> ({cx},{cy})"
                            );
                        }
                    }
                }

                // Overscan FastBilinear and ExactAnalytic must agree on screen -> complex offset.
                let mut cfg_bi = FilterConfig::default();
                cfg_bi.rotate.enabled = true;
                cfg_bi.rotate.mode = RotateMode::FastBilinear;
                cfg_bi.rotate.angle_rad = angle_deg.to_radians();
                let m_bi = CoordMapping::from_config(sw, sh, &cfg_bi, 1);

                let mut cfg_ex = cfg_bi;
                cfg_ex.rotate.mode = RotateMode::ExactAnalytic;
                let m_ex = CoordMapping::from_config(sw, sh, &cfg_ex, 1);

                let hw = 1.5_f64;
                let hh = hw * sh as f64 / sw as f64;
                let bi_hw = hw * m_bi.base_render_width as f64 / sw as f64;
                let bi_hh = hh * m_bi.base_render_height as f64 / sh as f64;
                for &(sx, sy) in &[
                    (0.0, 0.0),
                    (sw as f64 * 0.5, sh as f64 * 0.5),
                    (sw as f64 * 0.23, sh as f64 * 0.71),
                    (sw as f64 - 1.0, sh as f64 - 1.0),
                ] {
                    let (bx, by) = m_bi.screen_to_complex_offset(sx, sy, bi_hw, bi_hh);
                    let (ex, ey) = m_ex.screen_to_complex_offset(sx, sy, hw, hh);
                    assert!(
                        (bx - ex).abs() < 1e-6 && (by - ey).abs() < 1e-6,
                        "FastBilinear vs ExactAnalytic mismatch for ({sw}x{sh}, {angle_deg}°) at ({sx},{sy}): ({bx},{by}) vs ({ex},{ey})"
                    );
                }
            }
        }
    }

    #[test]
    fn filter_config_enforces_threed_stereogram_mutual_exclusion() {
        let mut cfg = FilterConfig::default();
        assert!(!cfg.has_any_active());

        cfg.set_threed_enabled(true);
        assert!(cfg.threed.enabled && !cfg.stereogram.enabled);

        cfg.set_stereogram_enabled(true);
        assert!(cfg.stereogram.enabled && !cfg.threed.enabled);

        cfg.set_enabled(FilterId::ThreeD, true);
        assert!(cfg.threed.enabled && !cfg.stereogram.enabled);

        cfg.reset_all();
        assert!(!cfg.has_any_active());
    }

    #[test]
    fn rotate_bilinear_and_bicubic_identity_90_180_and_thread_determinism() {
        let (w, h) = (64usize, 64usize);
        let mut src = vec![0u32; w * h];
        for y in 0..h {
            for x in 0..w {
                let c = match (x < w / 2, y < h / 2) {
                    (true, true) => pack_rgb(255, 0, 0),   // top-left: red
                    (false, true) => pack_rgb(0, 255, 0),  // top-right: green
                    (true, false) => pack_rgb(0, 0, 255),  // bottom-left: blue
                    (false, false) => pack_rgb(255, 255, 0), // bottom-right: yellow
                };
                src[y * w + x] = c;
            }
        }

        let pool1 = WorkerPool::new(1);
        let pool4 = WorkerPool::new(4);
        let mut dst1 = vec![0u32; w * h];
        let mut dst4 = vec![0u32; w * h];

        // Identity angle is exact.
        rotate::rotate_image_bilinear(w, h, &src, w, h, &mut dst1, 0.0, &pool1);
        assert_eq!(dst1, src);

        rotate::rotate_image_bicubic(w, h, &src, w, h, &mut dst1, 0.0, &pool1);
        assert_eq!(dst1, src);

        // 180-degree rotation maps top-left red to bottom-right and is thread-deterministic.
        rotate::rotate_image_bilinear(w, h, &src, w, h, &mut dst1, PI, &pool1);
        rotate::rotate_image_bilinear(w, h, &src, w, h, &mut dst4, PI, &pool4);
        assert_eq!(dst1, dst4);
        assert_eq!(dst1[(h - 8) * w + (w - 8)], pack_rgb(255, 0, 0));
        assert_eq!(dst1[8 * w + 8], pack_rgb(255, 255, 0));

        rotate::rotate_image_bicubic(w, h, &src, w, h, &mut dst1, PI * 0.5, &pool1);
        rotate::rotate_image_bicubic(w, h, &src, w, h, &mut dst4, PI * 0.5, &pool4);
        assert_eq!(dst1, dst4);
        assert!(dst1.iter().all(|&p| p <= 0x00FF_FFFF));
    }

    #[test]
    fn exact_analytic_rotation_180_in_zoom_engine_matches_flipped_mandelbrot() {
        let cfg = MandelbrotConfig {
            max_iterations: 120,
            bailout_radius_sq: 256.0,
            use_periodicity: false,
        };
        let pal = TrueColorPalette::ocean_fire();
        let (w, h) = (64usize, 48usize);
        let rect = Viewport::at_high_precision(
            BigFixed::from_f64(-0.75, 2),
            BigFixed::from_f64(0.1, 2),
            2.5,
        )
        .complex_rect(w, h);

        for force_pert in [false, true] {
            let mut engine = ZoomEngine::new(w, h, cfg, pal.clone());
            engine.set_force_perturbation(force_pert);
            engine.set_exact_rotation_rad(0.0);
            let _ = engine.render_frame(rect.clone(), None);
            let s0 = engine.samples().to_vec();

            engine.set_exact_rotation_rad(PI);
            let _ = engine.render_frame(rect.clone(), None);
            let s180 = engine.samples().to_vec();

            // Verify sample at pixel-center-symmetric positions agrees closely (allow ±1px edge).
            let mut matches = 0usize;
            for y in 2..h - 2 {
                for x in 2..w - 2 {
                    let a = s0[y * w + x].iter;
                    let b = s180[(h - 1 - y) * w + (w - 1 - x)].iter;
                    let c = s180[(h - y) * w + (w - x)].iter;
                    if a == b || a == c {
                        matches += 1;
                    }
                }
            }
            let total = (h - 4) * (w - 4);
            assert!(
                matches as f64 / total as f64 > 0.90,
                "force_pert={force_pert}: expected 180° analytic mirror match, got {matches}/{total}"
            );
        }
    }

    #[test]
    fn exact_analytic_rotation_matches_fast_bilinear_at_oblique_angle() {
        let (w, h) = (200usize, 150usize);
        let vp = Viewport::mandelbrot_default();
        let cfg = MandelbrotConfig {
            max_iterations: 100,
            bailout_radius_sq: 256.0,
            use_periodicity: false,
        };
        let pal = TrueColorPalette::ocean_fire();
        let angle = -30.559_f64.to_radians();

        let mut fcfg = FilterConfig::default();
        fcfg.rotate.enabled = true;
        fcfg.rotate.mode = RotateMode::FastBilinear;
        fcfg.rotate.angle_rad = angle;
        let mut pipe = FilterPipeline::new();
        pipe.set_config(fcfg);
        let m = pipe.prepare_mapping(w, h, false, 0.0);

        let mut e_bi = ZoomEngine::new(m.render_width, m.render_height, cfg, pal.clone());
        let mut r_bi = vp.complex_rect(w, h);
        r_bi.half_width *= m.base_render_width as f64 / w as f64;
        r_bi.half_height *= m.base_render_height as f64 / h as f64;
        let _ = e_bi.render_frame(r_bi.clone(), None);
        let mut out_bi = vec![0u32; w * h];
        pipe.apply_full_frame(&e_bi, &r_bi, false, m, &mut out_bi);

        let rect = vp.complex_rect(w, h);
        let mut e_ex = ZoomEngine::new(w, h, cfg, pal);
        e_ex.set_exact_rotation_rad(angle);
        let _ = e_ex.render_frame(rect, None);

        let sum: f64 = out_bi
            .iter()
            .zip(e_ex.pixels().iter())
            .map(|(&x, &y)| {
                let dr = (((x >> 16) & 255) as f64 - ((y >> 16) & 255) as f64).abs();
                let dg = (((x >> 8) & 255) as f64 - ((y >> 8) & 255) as f64).abs();
                let db = ((x & 255) as f64 - (y & 255) as f64).abs();
                (dr + dg + db) / 3.0
            })
            .sum();
        let mean_diff = sum / (w * h) as f64;
        assert!(
            mean_diff < 6.0,
            "ExactAnalytic vs FastBilinear mean RGB diff too high at -30.559°: {mean_diff:.2}"
        );
    }

    #[test]
    fn dynamic_res_controller_hysteresis_and_bilinear_upscale() {
        let mut ctrl = DynamicResController::new();
        let cfg = DynamicResConfig {
            enabled: true,
            max_divisor: 4,
            target_frame_ms: 16.0,
        };

        assert_eq!(ctrl.update(&cfg, true, 10.0), 1);
        assert_eq!(ctrl.update(&cfg, true, 25.0), 2);
        assert_eq!(ctrl.update(&cfg, true, 25.0), 4);
        assert_eq!(ctrl.update(&cfg, true, 25.0), 4);

        // 4 consecutive fast frames step down 4 -> 2 -> 1.
        for _ in 0..3 {
            assert_eq!(ctrl.update(&cfg, true, 4.0), 4);
        }
        assert_eq!(ctrl.update(&cfg, true, 4.0), 2);
        // Settled frame snaps immediately to 1.
        assert_eq!(ctrl.update(&cfg, false, 30.0), 1);

        let pool = WorkerPool::new(4);
        let solid = pack_rgb(42, 173, 229);
        let src = vec![solid; 26 * 19];
        let mut dst = vec![0u32; 101 * 73];
        dynamic_res::upscale_bilinear(26, 19, &src, 101, 73, &mut dst, &pool);
        assert!(dst.iter().all(|&p| p == solid));
    }

    #[test]
    fn sample_space_filters_are_thread_deterministic_and_transform_mandelbrot() {
        let (w, h) = (96usize, 72usize);
        let mut engine = ZoomEngine::new(
            w,
            h,
            MandelbrotConfig {
                max_iterations: 200,
                bailout_radius_sq: 256.0,
                use_periodicity: true,
            },
            TrueColorPalette::ocean_fire(),
        );
        let rect = Viewport::mandelbrot_default().complex_rect(w, h);
        let _ = engine.render_frame(rect, None);

        let view = SampleBufferView {
            width: w,
            height: h,
            samples: engine.samples(),
            aux: engine.aux(),
            max_iterations: 200,
            coloring: engine.coloring(),
            palette: engine.palette(),
            palette_phase: 0.0,
            view_size: 2.0,
            pixel_scale: 1,
        };
        let base_px = engine.pixels().to_vec();

        let p1 = WorkerPool::new(1);
        let p4 = WorkerPool::new(4);
        let p8 = WorkerPool::new(8);

        let mut cases: Vec<(&str, Box<dyn SampleFilter>)> = vec![
            (
                "edge_xaos1",
                Box::new(EdgeFilter(EdgeConfig {
                    enabled: true,
                    mode: EdgeMode::Xaos1,
                    strength: 1.0,
                })),
            ),
            (
                "edge_xaos2",
                Box::new(EdgeFilter(EdgeConfig {
                    enabled: true,
                    mode: EdgeMode::Xaos2,
                    strength: 1.0,
                })),
            ),
            (
                "edge_sobel",
                Box::new(EdgeFilter(EdgeConfig {
                    enabled: true,
                    mode: EdgeMode::Sobel,
                    strength: 1.2,
                })),
            ),
            (
                "emboss",
                Box::new(EmbossFilter(EmbossConfig {
                    enabled: true,
                    angle_deg: 45.0,
                    strength: 1.0,
                })),
            ),
            (
                "starfield",
                Box::new(StarfieldFilter(StarfieldConfig {
                    enabled: true,
                    density: 0.05,
                    seed: 42,
                })),
            ),
            (
                "threed",
                Box::new(ThreeDFilter(ThreeDConfig {
                    enabled: true,
                    ..ThreeDConfig::default()
                })),
            ),
            (
                "stereogram",
                Box::new(StereogramFilter(StereogramConfig {
                    enabled: true,
                    eye_separation_px: 36.0,
                    depth_scale: 0.4,
                    seed: 7,
                })),
            ),
        ];

        for (name, filter) in &mut cases {
            let mut o1 = base_px.clone();
            let mut o4 = base_px.clone();
            let mut o8 = base_px.clone();
            let mut s1 = Vec::new();
            let mut s4 = Vec::new();
            let mut s8 = Vec::new();
            filter.apply_samples(&view, &mut o1, &mut s1, &p1);
            filter.apply_samples(&view, &mut o4, &mut s4, &p4);
            filter.apply_samples(&view, &mut o8, &mut s8, &p8);

            assert_eq!(o1, o4, "{name}: 1 vs 4 threads diverged");
            assert_eq!(o1, o8, "{name}: 1 vs 8 threads diverged");
            assert!(o1.iter().all(|&c| c <= 0x00FF_FFFF), "{name}: invalid RGB");
            assert_ne!(o1, base_px, "{name}: filter produced no change");
        }
    }

    #[test]
    fn motion_blur_blends_stored_colors_converges_and_resets_cleanly() {
        let (w, h) = (32usize, 24usize);
        let pool = WorkerPool::new(4);
        let frame_a = vec![pack_rgb(20, 40, 220); w * h];
        let frame_b = vec![pack_rgb(240, 200, 60); w * h];
        let mut out = vec![0u32; w * h];

        let mut blur = MotionBlurFilter::new(MotionBlurConfig {
            enabled: true,
            decay: 0.5,
        });
        blur.apply_image(w, h, &frame_a, &mut out, &pool);
        assert_eq!(out[0], frame_a[0]);

        // Like XaoS, it blends the stored values, so every channel covers the same share.
        blur.apply_image(w, h, &frame_b, &mut out, &pool);
        let share = |c: usize| {
            let [a, b, got] = [frame_a[0], frame_b[0], out[0]].map(|p| unpack_rgb(p)[c] as f32);
            (got - a) / (b - a)
        };
        assert!(share(0) > 0.1 && share(0) < 0.9, "got {}", share(0));
        assert!((share(0) - share(1)).abs() < 0.01 && (share(0) - share(2)).abs() < 0.01);

        for _ in 0..24 {
            blur.apply_image(w, h, &frame_b, &mut out, &pool);
        }
        let target = frame_b[0];
        let got = out[0];
        for shift in [16, 8, 0] {
            let diff = (((target >> shift) & 0xFF) as i32 - ((got >> shift) & 0xFF) as i32).abs();
            assert!(diff <= 1, "expected convergence to {target:#x}, got {got:#x}");
        }

        blur.reset();
        blur.apply_image(w, h, &frame_a, &mut out, &pool);
        assert_eq!(out[0], frame_a[0]);
    }

    #[test]
    fn motion_blur_temporal_settles_and_clears_edge_ghosting() {
        let (w, h) = (16usize, 16usize);
        let pool = WorkerPool::new(2);
        let mut edge_frame = vec![0u32; w * h];
        edge_frame[w * 4 + 4] = pack_rgb(255, 255, 255);
        let solid_frame = vec![pack_rgb(40, 80, 160); w * h];
        let mut out = vec![0u32; w * h];

        let mut blur = MotionBlurFilter::new(MotionBlurConfig {
            enabled: true,
            decay: 0.55,
        });
        // First frame initializes and settles immediately.
        blur.apply_image_dt(w, h, &edge_frame, &mut out, 1.0 / 60.0, &pool);
        assert!(blur.is_settled());
        assert_eq!(out[w * 4 + 4], edge_frame[w * 4 + 4]);

        // Switching to solid_frame starts temporal crossfade and stays unsettled mid-fade.
        for _ in 0..30 {
            blur.apply_image_dt(w, h, &solid_frame, &mut out, 1.0 / 60.0, &pool);
        }
        assert!(!blur.is_settled(), "blur must remain unsettled at 0.5s");
        assert_ne!(
            out[w * 4 + 4],
            solid_frame[w * 4 + 4],
            "edge pixel should still be fading at 0.5s"
        );

        // After ~0.85s total, blur snaps cleanly to solid_frame with zero ghosting.
        for _ in 0..22 {
            blur.apply_image_dt(w, h, &solid_frame, &mut out, 1.0 / 60.0, &pool);
        }
        assert!(blur.is_settled(), "blur must settle by ~0.85s");
        assert_eq!(out, solid_frame, "zero leftover brighter edges after settling");
    }

    #[test]
    fn adaptive_aa_supersamples_under_30_percent_and_full_pipeline_runs() {
        let (w, h) = (96usize, 72usize);
        let mut engine = ZoomEngine::new(
            w,
            h,
            MandelbrotConfig {
                max_iterations: 200,
                bailout_radius_sq: 256.0,
                use_periodicity: true,
            },
            TrueColorPalette::ocean_fire(),
        );
        engine.set_smooth_coloring(true);
        let rect = Viewport::mandelbrot_default().complex_rect(w, h);
        let _ = engine.render_frame(rect.clone(), None);

        let mut pipe = FilterPipeline::new();
        let id_map = pipe.prepare_mapping(w, h, false, 0.0);
        let mut out = vec![0u32; w * h];
        let _ = pipe.apply_full_frame(&engine, &rect, false, id_map, &mut out);
        assert_eq!(out, engine.pixels());

        let mut aa_buf = vec![0u32; w * h];
        let aa_stats = engine.supersample_pixels(
            &rect,
            &AntialiasConfig {
                enabled: true,
                mode: AntialiasMode::Adaptive,
                contrast_threshold: 0.12,
            },
            &mut aa_buf,
        );
        assert!(
            aa_stats.coverage_percent() > 0.0 && aa_stats.coverage_percent() < 40.0,
            "unexpected adaptive AA coverage: {:.1}%",
            aa_stats.coverage_percent()
        );

        let mut ssaa4 = vec![0u32; w * h];
        let st4 = engine.supersample_pixels(
            &rect,
            &AntialiasConfig {
                enabled: true,
                mode: AntialiasMode::Ssaa4x4,
                contrast_threshold: 0.08,
            },
            &mut ssaa4,
        );
        assert_eq!(st4.pixels_supersampled, w * h);
        assert!(ssaa4.iter().all(|&c| c <= 0x00FF_FFFF));

        // Stacked pipeline: Emboss + MotionBlur + Fast Rotation.
        let mut cfg = FilterConfig::default();
        cfg.emboss.enabled = true;
        cfg.motion_blur.enabled = true;
        cfg.rotate.enabled = true;
        cfg.rotate.angle_rad = 0.35;
        cfg.rotate.mode = RotateMode::FastBilinear;
        pipe.set_config(cfg);
        let rot_map = pipe.prepare_mapping(w, h, false, 0.0);
        engine.resize(rot_map.render_width, rot_map.render_height);
        let mut rot_rect = rect;
        rot_rect.half_width *= rot_map.base_render_width as f64 / w as f64;
        rot_rect.half_height *= rot_map.base_render_height as f64 / h as f64;
        let _ = engine.render_frame(rot_rect.clone(), None);
        let _ = pipe.apply_full_frame(&engine, &rot_rect, false, rot_map, &mut out);
        assert!(out.iter().all(|&c| c <= 0x00FF_FFFF));
        assert!(out.iter().any(|&c| c != 0));
    }

    #[test]
    fn motion_blur_handles_overflowing_dimensions_and_ssaa_cancels() {
        let pool = WorkerPool::new(2);
        let mut blur = MotionBlurFilter::new(MotionBlurConfig::default());
        let dummy_src = [0u32; 4];
        let mut dummy_dst = [0u32; 4];
        blur.apply_image_dt(usize::MAX, 2, &dummy_src, &mut dummy_dst, 0.016, &pool);

        let mut engine = ZoomEngine::new(
            64,
            64,
            MandelbrotConfig::default(),
            TrueColorPalette::xaos_default(),
        );
        let rect = Viewport::mandelbrot_default().complex_rect(64, 64);
        let _ = engine.render_frame(rect.clone(), None);
        let cancel = std::sync::atomic::AtomicBool::new(true);
        let mut out = vec![0u32; 64 * 64];
        let stats = engine.supersample_pixels_cancellable(
            &rect,
            &AntialiasConfig {
                enabled: true,
                mode: AntialiasMode::Ssaa4x4,
                contrast_threshold: 0.08,
            },
            &mut out,
            Some(&cancel),
        );
        assert_eq!(stats.pixels_supersampled, 0);
    }

    #[test]
    fn starfield_matches_xaos_black_sky_and_palette() {
        use crate::filters::starfield::STAR_PALETTE;
        use crate::palette::FractalSample;

        let w = 64;
        let h = 64;
        let mut samples = vec![FractalSample::exterior_discrete(1); w * h];
        // Bottom half is interior.
        for y in (h / 2)..h {
            for x in 0..w {
                samples[y * w + x] = FractalSample::interior();
            }
        }
        let view = SampleBufferView {
            width: w,
            height: h,
            samples: &samples,
            aux: None,
            max_iterations: 100,
            coloring: ColoringSpec::legacy_iter(),
            palette: &TrueColorPalette::xaos_default(),
            palette_phase: 0.0,
            view_size: 2.0,
            pixel_scale: 1,
        };
        // Start from bright magenta so any preserved background pixels fail clearly.
        let mut pixels = vec![0x00FF_00FF; w * h];
        let mut scratch = Vec::new();
        let pool = WorkerPool::new(1);
        let filter = StarfieldFilter(StarfieldConfig {
            enabled: true,
            density: 0.02,
            seed: 1,
        });
        filter.apply_samples(&view, &mut pixels, &mut scratch, &pool);

        // Low-iteration exterior pixels (iter=1, p=1/2^24) should be pure black sky.
        let ext_black = pixels[..(h / 2) * w].iter().filter(|&&c| c == 0).count();
        assert_eq!(ext_black, (h / 2) * w);

        // Interior pixels must come strictly from XaoS's 16-entry star palette and contain stars.
        let interior = &pixels[(h / 2) * w..];
        assert!(interior.iter().all(|c| STAR_PALETTE.contains(c)));
        assert!(interior.iter().any(|&c| c != 0));
    }

    #[test]
    fn edge_xaos2_treats_interior_as_zero_and_uses_interior_background() {
        use crate::palette::FractalSample;

        let w = 5;
        let h = 5;
        let mut samples = vec![FractalSample::exterior_discrete(5); w * h];
        // Center pixel is interior.
        samples[2 * w + 2] = FractalSample::interior();

        let bg = 0x00FF_FFFF;
        let ext_color = 0x0011_88CC;
        let palette = TrueColorPalette::from_raw_colors(vec![bg, ext_color]);
        let view = SampleBufferView {
            width: w,
            height: h,
            samples: &samples,
            aux: None,
            max_iterations: 100,
            coloring: ColoringSpec::legacy_iter(),
            palette: &palette,
            palette_phase: 0.0,
            view_size: 2.0,
            pixel_scale: 1,
        };
        let mut pixels = vec![ext_color; w * h];
        let mut scratch = Vec::new();
        let pool = WorkerPool::new(1);

        EdgeFilter(EdgeConfig {
            enabled: true,
            mode: EdgeMode::Xaos2,
            strength: 1.0,
        })
        .apply_samples(&view, &mut pixels, &mut scratch, &pool);

        // Interior pixel must NOT be treated as an edge (key 0 < 6) and must get interior_color.
        assert_eq!(pixels[2 * w + 2], bg);
        // Its 4 cardinal exterior neighbors (key 6 > 0) must keep their exterior color.
        assert_eq!(pixels[w + 2], ext_color);
        assert_eq!(pixels[3 * w + 2], ext_color);
        assert_eq!(pixels[2 * w + 1], ext_color);
        assert_eq!(pixels[2 * w + 3], ext_color);
        // Flat exterior pixel away from the boundary gets interior_color background.
        assert_eq!(pixels[w + 1], bg);
    }

    #[test]
    fn phase3_threed_interior_height_and_no_bottom_smear() {
        let w = 16;
        let h = 40;
        let mut samples = vec![FractalSample::exterior_discrete(0); w * h];
        // Put an interior pixel in the center.
        samples[(h / 2) * w + w / 2] = FractalSample::interior();
        let view = SampleBufferView {
            width: w,
            height: h,
            samples: &samples,
            aux: None,
            max_iterations: 100,
            coloring: ColoringSpec::legacy_iter(),
            palette: &TrueColorPalette::xaos_default(),
            palette_phase: 0.0,
            view_size: 2.0,
            pixel_scale: 1,
        };
        assert!(
            view.continuous_height((h / 2) * w + w / 2) > view.continuous_height(0),
            "interior must have higher elevation than exterior"
        );
        // Bottom row must render non-black pixels when elevation_deg = 35 and bottom row is colored.
        let mut pixels = vec![0x0080_4020u32; w * h];
        let mut scratch = Vec::new();
        let pool = WorkerPool::new(1);
        ThreeDFilter(ThreeDConfig {
            enabled: true,
            elevation_deg: 35.0,
            height_scale: 0.35,
            light_azimuth_deg: 35.0,
            shininess: 24.0,
        })
        .apply_samples(&view, &mut pixels, &mut scratch, &pool);
        // Top row should be empty sky (0) while bottom row stays anchored (non-zero).
        assert_eq!(pixels[0], 0);
        assert_ne!(pixels[(h - 1) * w], 0);
    }

    fn filter_view<'a>(
        samples: &'a [FractalSample],
        aux: Option<&'a SampleAux>,
        palette: &'a TrueColorPalette,
        out_mode: OutColorMode,
        width: usize,
    ) -> SampleBufferView<'a> {
        SampleBufferView {
            width,
            height: samples.len() / width,
            samples,
            aux,
            max_iterations: 100,
            coloring: ColoringSpec {
                out_mode,
                ..ColoringSpec::legacy_iter()
            },
            palette,
            palette_phase: 0.0,
            view_size: 2.0,
            pixel_scale: 1,
        }
    }

    #[test]
    fn emboss_blends_the_gray_heights_of_xaos() {
        let palette = TrueColorPalette::xaos_default();
        let sample = |iter, smooth_frac| FractalSample { iter, smooth_frac };
        let samples = [
            FractalSample::interior(),
            sample(0, 0.0),
            sample(2, 0.5),
            sample(6, 0.5),
            sample(7, 0.0),
        ];
        let gray = |mode| {
            let view = filter_view(&samples, None, &palette, mode, samples.len());
            (0..samples.len()).map(|i| view.gray(i, 7, 32)).collect::<Vec<_>>()
        };
        // Entry 7 blends with entry 1, and eight iterations are one round.
        assert_eq!(gray(OutColorMode::Smooth), [0, 32, 112, 128, 32]);
        assert_eq!(gray(OutColorMode::Iter), [0, 32, 96, 224, 32]);

        // A step down and to the right is darker by the height difference, everything else is 128.
        let (w, h) = (16, 16);
        let mut samples = vec![sample(2, 0.0); w * h];
        for row in samples.chunks_exact_mut(w).skip(8) {
            row.fill(sample(1, 0.0));
        }
        let view = filter_view(&samples, None, &palette, OutColorMode::Smooth, w);
        let mut pixels = vec![0; w * h];
        EmbossFilter(EmbossConfig {
            enabled: true,
            ..EmbossConfig::default()
        })
        .apply_samples(&view, &mut pixels, &mut Vec::new(), &WorkerPool::new(2));
        for (y, row) in pixels.chunks_exact(w).enumerate() {
            let level = if (4..8).contains(&y) { 96 } else { 128 };
            assert!(row.iter().all(|&c| c == pack_rgb(level, level, level)), "row {y}");
        }
    }

    #[test]
    fn xaos_edges_follow_the_coloring_mode() {
        let palette = TrueColorPalette::xaos_default();
        let (w, h) = (8, 8);
        // Equal iterations, with the orbit above the axis on the right half.
        let samples = vec![FractalSample::exterior_discrete(5); w * h];
        let mut aux = SampleAux::new();
        aux.ensure_len(w * h);
        for (idx, z_im) in aux.z_im.iter_mut().enumerate() {
            *z_im = if idx % w < 4 { -3.0 } else { 3.0 };
        }
        let edges = |mode| {
            let view = filter_view(&samples, Some(&aux), &palette, mode, w);
            let mut pixels = vec![0; w * h];
            EdgeFilter(EdgeConfig {
                enabled: true,
                mode: EdgeMode::Xaos1,
                strength: 1.0,
            })
            .apply_samples(&view, &mut pixels, &mut Vec::new(), &WorkerPool::new(1));
            pixels[3 * w..4 * w].to_vec()
        };
        assert_eq!(edges(OutColorMode::Iter), [palette.interior(); 8]);
        let mut expected = [palette.interior(); 8];
        expected[3] = palette.exterior(5);
        expected[4] = palette.exterior(95);
        assert_eq!(edges(OutColorMode::BinaryDecomposition), expected);
    }

    #[test]
    fn phase3_edge_xaos1_symmetric_and_starfield_wrap() {
        let w = 5;
        let h = 5;
        let mut samples = vec![FractalSample::exterior_discrete(5); w * h];
        samples[2 * w + 2] = FractalSample::exterior_discrete(10);
        let view = SampleBufferView {
            width: w,
            height: h,
            samples: &samples,
            aux: None,
            max_iterations: 100,
            coloring: ColoringSpec::legacy_iter(),
            palette: &TrueColorPalette::xaos_default(),
            palette_phase: 0.0,
            view_size: 2.0,
            pixel_scale: 1,
        };
        let mut pixels = vec![0x00FF_FFFFu32; w * h];
        let mut scratch = Vec::new();
        let pool = WorkerPool::new(1);
        let edge_color = view.palette.exterior(5);
        assert_ne!(edge_color, view.interior_color());
        EdgeFilter(EdgeConfig {
            enabled: true,
            mode: EdgeMode::Xaos1,
            strength: 1.0,
        })
        .apply_samples(&view, &mut pixels, &mut scratch, &pool);
        // Vertical neighbors (2,1) and (2,3) MUST now be detected as edges symmetrically.
        assert_eq!(pixels[w + 2], edge_color);
        assert_eq!(pixels[3 * w + 2], edge_color);

        // Starfield wraps high exterior iterations instead of saturating to ~99% static.
        let deep_samples = vec![FractalSample::exterior_discrete(255 * 100); 64 * 64];
        let deep_view = SampleBufferView {
            width: 64,
            height: 64,
            samples: &deep_samples,
            aux: None,
            max_iterations: 50_000,
            coloring: ColoringSpec::legacy_iter(),
            palette: &TrueColorPalette::xaos_default(),
            palette_phase: 0.0,
            view_size: 2.0,
            pixel_scale: 1,
        };
        let mut sf_pixels = vec![0u32; 64 * 64];
        StarfieldFilter(StarfieldConfig {
            enabled: true,
            density: 0.02,
            seed: 1,
        })
        .apply_samples(&deep_view, &mut sf_pixels, &mut scratch, &pool);
        let lit = sf_pixels.iter().filter(|&&c| c != 0).count();
        assert!(lit < 100, "deep exterior wrapped iter=1 should be sparse sky, got {lit} lit");
    }

    #[test]
    fn pass2_phase2_threed_bottom_row_has_no_black_void() {
        let w = 16;
        let h = 16;
        let mut samples = vec![FractalSample::exterior_discrete(1); w * h];
        // Raise bottom row interior terrain above y = h - 1.
        for x in 0..w {
            samples[(h - 1) * w + x] = FractalSample::interior();
        }
        let view = SampleBufferView {
            width: w,
            height: h,
            samples: &samples,
            aux: None,
            max_iterations: 100,
            coloring: ColoringSpec::legacy_iter(),
            palette: &TrueColorPalette::xaos_default(),
            palette_phase: 0.0,
            view_size: 2.0,
            pixel_scale: 1,
        };
        let mut pixels = vec![0x00C0_8040u32; w * h];
        let mut scratch = Vec::new();
        let pool = WorkerPool::new(1);
        ThreeDFilter(ThreeDConfig {
            enabled: true,
            elevation_deg: 35.0,
            height_scale: 0.4,
            light_azimuth_deg: 35.0,
            shininess: 24.0,
        })
        .apply_samples(&view, &mut pixels, &mut scratch, &pool);
        assert_ne!(
            pixels[(h - 1) * w + w / 2],
            0,
            "bottom-row raised terrain must extrude down to h-1 without black void"
        );
    }

    #[test]
    fn pass2_phase5_motion_blur_reuses_pre_blur_cache_and_converges() {
        let (w, h) = (32usize, 24usize);
        let mut engine = ZoomEngine::new(
            w,
            h,
            MandelbrotConfig {
                max_iterations: 80,
                bailout_radius_sq: 256.0,
                use_periodicity: false,
            },
            TrueColorPalette::ocean_fire(),
        );
        let rect_a = Viewport::mandelbrot_default().complex_rect(w, h);
        let _ = engine.render_frame(rect_a.clone(), None);
        let gen_a = engine.pixel_generation();

        let mut cfg = FilterConfig::default();
        cfg.antialias.enabled = true;
        cfg.antialias.mode = AntialiasMode::Ssaa2x2;
        cfg.motion_blur.enabled = true;
        cfg.motion_blur.decay = 0.55;
        let mut pipe = FilterPipeline::new();
        pipe.set_config(cfg);
        let mapping = pipe.prepare_mapping(w, h, false, 0.0);
        let mut out = vec![0u32; w * h];

        // Seed motion blur with frame A.
        let _ = pipe.apply_full_frame_dt(&engine, &rect_a, false, mapping, 1.0 / 60.0, &mut out);
        assert!(pipe.is_temporal_settled());

        // Move to frame B so motion blur is actively crossfading.
        let mut vp_b = Viewport::mandelbrot_default();
        vp_b.zoom_toward_offset(0.1, 0.0, 0.5);
        let rect_b = vp_b.complex_rect(w, h);
        let _ = engine.render_frame(rect_b.clone(), None);
        let gen_b = engine.pixel_generation();
        assert_ne!(gen_a, gen_b, "pixel_generation must advance on new frame");

        // First frame B tick computes SSAA + pre-blur cache.
        let stats_first =
            pipe.apply_full_frame_dt(&engine, &rect_b, false, mapping, 1.0 / 60.0, &mut out);
        assert!(!pipe.is_temporal_settled());
        assert!(pipe.pre_blur_cache.is_some());

        // Subsequent static ticks must reuse the cached pre-blur pixels and return identical stats.
        let mut converged_out = out.clone();
        for _ in 0..60 {
            if pipe.is_temporal_settled() {
                break;
            }
            let stats_cached = pipe.apply_full_frame_dt(
                &engine,
                &rect_b,
                false,
                mapping,
                1.0 / 60.0,
                &mut converged_out,
            );
            assert_eq!(stats_cached, stats_first);
            assert_eq!(engine.pixel_generation(), gen_b);
        }
        assert!(pipe.is_temporal_settled(), "motion blur must settle via cached path");

        // Reference non-blurred frame B must match the settled output pixel-for-pixel.
        let mut ref_cfg = cfg;
        ref_cfg.motion_blur.enabled = false;
        let mut ref_pipe = FilterPipeline::new();
        ref_pipe.set_config(ref_cfg);
        let mut ref_out = vec![0u32; w * h];
        let _ = ref_pipe.apply_full_frame_dt(&engine, &rect_b, false, mapping, 1.0 / 60.0, &mut ref_out);
        assert_eq!(converged_out, ref_out);
    }
}
