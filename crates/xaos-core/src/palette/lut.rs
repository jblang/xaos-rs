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
//
// Partly ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/util/palette.cpp
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Truecolor LUT palette construction with Lemire fastmod wrapping, arbitrary
//! gradient stops, interpolation space selection, and cyclic shifting.

use super::oklab::{interpolate_rgb, InterpolationSpace};
use super::FractalSample;

/// Packed 32-bit truecolor pixel in `0x00RRGGBB` format.
pub type TrueColor = u32;

#[inline(always)]
pub const fn pack_rgb(r: u8, g: u8, b: u8) -> TrueColor {
    ((r as u32) << 16) | ((g as u32) << 8) | (b as u32)
}

#[inline(always)]
pub const fn unpack_rgb(c: TrueColor) -> [u8; 3] {
    [
        ((c >> 16) & 0xFF) as u8,
        ((c >> 8) & 0xFF) as u8,
        (c & 0xFF) as u8,
    ]
}

/// Applies `scale` to each channel, from 0 to 255, and rounds the result.
#[inline(always)]
pub(crate) fn scale_channels(c: TrueColor, scale: impl Fn(f32) -> f32) -> TrueColor {
    let [r, g, b] = unpack_rgb(c).map(|v| scale(f32::from(v)).round().clamp(0.0, 255.0) as u8);
    pack_rgb(r, g, b)
}

/// The color of six hexadecimal digits.
pub fn hex_rgb(digits: &str) -> Option<[u8; 3]> {
    if digits.len() != 6 || !digits.bytes().all(|b| b.is_ascii_hexdigit()) {
        return None;
    }
    u32::from_str_radix(digits, 16).ok().map(unpack_rgb)
}

/// Appends `steps` colors from `start` towards `end`, which isn't one of them.
pub(super) fn push_ramp(
    colors: &mut Vec<TrueColor>,
    start: [u8; 3],
    end: [u8; 3],
    steps: usize,
    space: InterpolationSpace,
) {
    if space != InterpolationSpace::Srgb {
        colors.extend((0..steps).map(|step| {
            let [r, g, b] = interpolate_rgb(start, end, step as f32 / steps as f32, space);
            pack_rgb(r, g, b)
        }));
        return;
    }
    let mut rgb = start.map(f32::from);
    let delta: [f32; 3] = core::array::from_fn(|c| (end[c] as f32 - rgb[c]) / steps as f32);
    for _ in 0..steps {
        colors.push(pack_rgb(rgb[0] as u8, rgb[1] as u8, rgb[2] as u8));
        for (value, step) in rgb.iter_mut().zip(delta) {
            *value += step;
        }
    }
}

/// Number of interpolation steps between consecutive color stops in XaoS's default palette.
pub const DEFAULT_SEGMENT_SIZE: usize = 8;

/// XaoS's default 31-stop RGB palette (`colors1` from `src/util/palette.cpp`).
pub const DEFAULT_STOPS: [[u8; 3]; 31] = [
    [0, 0, 0],
    [120, 119, 238],
    [24, 7, 25],
    [197, 66, 28],
    [29, 18, 11],
    [135, 46, 71],
    [24, 27, 13],
    [241, 230, 128],
    [17, 31, 24],
    [240, 162, 139],
    [11, 4, 30],
    [106, 87, 189],
    [29, 21, 14],
    [12, 140, 118],
    [10, 6, 29],
    [50, 144, 77],
    [22, 0, 24],
    [148, 188, 243],
    [4, 32, 7],
    [231, 146, 14],
    [10, 13, 20],
    [184, 147, 68],
    [13, 28, 3],
    [169, 248, 152],
    [4, 0, 34],
    [62, 83, 48],
    [7, 21, 22],
    [152, 97, 184],
    [8, 3, 12],
    [247, 92, 235],
    [31, 32, 16],
];

const OCEAN_FIRE_STOPS: [[u8; 3]; 7] = [
    [0, 7, 100],
    [32, 107, 203],
    [237, 255, 255],
    [255, 170, 0],
    [200, 60, 10],
    [40, 8, 20],
    [8, 2, 48],
];

const ELECTRIC_ICE_STOPS: [[u8; 3]; 7] = [
    [6, 10, 28],
    [12, 64, 148],
    [28, 188, 232],
    [220, 250, 255],
    [142, 112, 255],
    [58, 16, 120],
    [14, 6, 44],
];

/// Single positioned RGB color stop inside a cyclic `[0.0, 1.0]` gradient.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct GradientStop {
    pub pos: f32,
    pub rgb: [u8; 3],
}

/// Declarative, serializable specification of a fractal color palette.
#[derive(Clone, Debug, PartialEq)]
pub struct PaletteSpec {
    pub name: String,
    pub interior_rgb: [u8; 3],
    pub stops: Vec<GradientStop>,
    pub lut_size: usize,
    pub interpolation: InterpolationSpace,
}

impl PaletteSpec {
    /// Builds a cyclic `PaletteSpec` from evenly spaced RGB stops.
    pub fn from_even_stops(
        name: impl Into<String>,
        stops: &[[u8; 3]],
        segment_size: usize,
        interpolation: InterpolationSpace,
    ) -> Self {
        let seg = segment_size.max(1);
        let n = stops.len();
        if n == 0 {
            return Self {
                name: name.into(),
                interior_rgb: [0, 0, 0],
                stops: vec![GradientStop {
                    pos: 0.0,
                    rgb: [255, 255, 255],
                }],
                lut_size: 1,
                interpolation,
            };
        }
        let interior_rgb = [0, 0, 0];
        let lut_size = n * seg;
        let grad_stops = stops
            .iter()
            .enumerate()
            .map(|(i, &rgb)| GradientStop {
                pos: i as f32 / n as f32,
                rgb,
            })
            .collect();
        Self {
            name: name.into(),
            interior_rgb,
            stops: grad_stops,
            lut_size,
            interpolation,
        }
    }

    /// Builds a compiled [`TrueColorPalette`] LUT from this specification.
    pub fn build(&self) -> TrueColorPalette {
        TrueColorPalette::from_gradient_stops(
            self.interior_rgb,
            &self.stops,
            self.lut_size,
            self.interpolation,
        )
    }

    /// Builds a palette of at most 256 colors, inside color included, without blending.
    pub fn build_limited(&self) -> TrueColorPalette {
        TrueColorPalette::from_gradient_stops(
            self.interior_rgb,
            &self.stops,
            self.lut_size.min(super::generate::XAOS_LIMITED_ENTRIES - 1),
            self.interpolation,
        )
        .with_steps(true)
    }
}

/// Precomputed truecolor lookup table mapping iteration counts to packed `0x00RRGGBB` values.
///
/// Index `0` is reserved for points inside the fractal set.
/// Indices `1..colors.len()` cycle smoothly through exterior escape colors.
#[derive(Clone, Debug)]
pub struct TrueColorPalette {
    colors: Vec<TrueColor>,
    cycle_len: u32,
    /// Entries after which the colors repeat. Smaller than `cycle_len` only in the default palette.
    pattern_len: u32,
    /// Lemire fastmod multiplier `ceil(2^64 / cycle_len)` for division-free `% cycle_len`.
    fastmod_m: u64,
    /// `true` only on XaoS's palettes of about 65k entries, which use `>> 8` scaling in `SmoothLog`.
    xaos_65k_scaling: bool,
    /// `true` when colors never blend between entries, as in XaoS's 256-color palettes.
    stepped: bool,
}

impl TrueColorPalette {
    #[inline(always)]
    fn compute_fastmod(cycle_len: u32) -> u64 {
        (u64::MAX / cycle_len as u64).wrapping_add(1)
    }

    /// Builds a smooth cyclic palette by linearly interpolating between RGB `stops` in sRGB.
    pub fn from_stops(stops: &[[u8; 3]], segment_size: usize) -> Self {
        Self::from_stops_in_space(stops, segment_size, InterpolationSpace::Srgb)
    }

    /// Builds a smooth cyclic palette interpolating between evenly spaced RGB `stops` in `space`.
    pub fn from_stops_in_space(
        stops: &[[u8; 3]],
        segment_size: usize,
        space: InterpolationSpace,
    ) -> Self {
        let stop_count = stops.len();
        if stop_count == 0 {
            let colors = vec![0x0000_0000, 0x00FF_FFFF];
            return Self::from_raw_colors(colors);
        }

        let seg = segment_size.max(1);
        let mut colors = Vec::with_capacity(stop_count * seg + 1);
        colors.push(0x0000_0000);

        for i in 0..stop_count {
            push_ramp(
                &mut colors,
                stops[i],
                stops[(i + 1) % stop_count],
                seg,
                space,
            );
        }

        // Ensure interior color is strictly black regardless of rounding, and guarantee
        // at least one exterior entry so indexing `colors[1]` never panics.
        if colors.len() < 2 {
            colors.push(0x0000_0000);
        }
        colors[0] = 0x0000_0000;
        Self::from_raw_colors(colors)
    }

    /// Builds a smooth cyclic palette from arbitrary positioned [`GradientStop`]s.
    pub fn from_gradient_stops(
        interior_rgb: [u8; 3],
        stops: &[GradientStop],
        lut_size: usize,
        space: InterpolationSpace,
    ) -> Self {
        let interior = pack_rgb(interior_rgb[0], interior_rgb[1], interior_rgb[2]);
        if stops.is_empty() || lut_size == 0 {
            let colors = vec![interior, 0x00FF_FFFF];
            return Self::from_raw_colors(colors);
        }

        let size = lut_size.clamp(1, 65_536);
        if stops.len() == 1 {
            let ext = pack_rgb(stops[0].rgb[0], stops[0].rgb[1], stops[0].rgb[2]);
            let mut colors = Vec::with_capacity(size + 1);
            colors.push(interior);
            colors.resize(size + 1, ext);
            return Self::from_raw_colors(colors);
        }

        let mut sorted: Vec<GradientStop> = stops
            .iter()
            .map(|s| GradientStop {
                pos: if s.pos.is_finite() {
                    s.pos.clamp(0.0, 1.0)
                } else {
                    0.0
                },
                rgb: s.rgb,
            })
            .collect();
        sorted.sort_by(|a, b| a.pos.total_cmp(&b.pos));

        let n = sorted.len();
        let mut colors = Vec::with_capacity(size + 1);
        colors.push(interior);

        let mut seg = 0usize;
        for i in 0..size {
            let u = i as f32 / size as f32;
            let (s0, s1, span, rel) = if u < sorted[0].pos {
                let last = sorted[n - 1];
                let first = sorted[0];
                let wrap_span = (1.0 - last.pos) + first.pos;
                (last, first, wrap_span, u + (1.0 - last.pos))
            } else {
                while seg + 1 < n && u >= sorted[seg + 1].pos {
                    seg += 1;
                }
                if seg + 1 < n {
                    let s0 = sorted[seg];
                    let s1 = sorted[seg + 1];
                    (s0, s1, s1.pos - s0.pos, u - s0.pos)
                } else {
                    let last = sorted[n - 1];
                    let first = sorted[0];
                    let wrap_span = (1.0 - last.pos) + first.pos;
                    (last, first, wrap_span, u - last.pos)
                }
            };

            let t = if span > 1e-6 {
                (rel / span).clamp(0.0, 1.0)
            } else {
                0.0
            };
            let [r, g, b] = interpolate_rgb(s0.rgb, s1.rgb, t, space);
            colors.push(pack_rgb(r, g, b));
        }

        Self::from_raw_colors(colors)
    }

    /// Circularly shifts exterior palette entries by `steps` (keeping interior fixed at index `0`).
    pub fn shifted(&self, steps: i32) -> Self {
        let len = self.cycle_len as usize;
        if len <= 1 {
            return self.clone();
        }
        let rot = steps.rem_euclid(len as i32) as usize;
        if rot == 0 {
            return self.clone();
        }
        let mut colors = Vec::with_capacity(self.colors.len());
        colors.push(self.colors[0]);
        for i in 0..len {
            let src = (i + rot) % len;
            colors.push(self.colors[src + 1]);
        }
        Self {
            colors,
            cycle_len: self.cycle_len,
            pattern_len: self.pattern_len,
            fastmod_m: self.fastmod_m,
            xaos_65k_scaling: self.xaos_65k_scaling,
            stepped: self.stepped,
        }
    }

    /// Returns whether this palette uses legacy XaoS 65k `>> 8` scaling in `SmoothLog`.
    #[inline(always)]
    pub fn uses_xaos_65k_scaling(&self) -> bool {
        self.xaos_65k_scaling
    }

    /// Marks this palette as a legacy XaoS 65k procedural LUT (or clears the flag).
    #[inline]
    pub(crate) fn with_xaos_65k_scaling(mut self, enabled: bool) -> Self {
        self.xaos_65k_scaling = enabled;
        self
    }

    /// Returns whether positions between two entries take the lower one instead of a blend.
    #[inline(always)]
    pub fn is_stepped(&self) -> bool {
        self.stepped
    }

    #[inline]
    pub(crate) fn with_steps(mut self, stepped: bool) -> Self {
        self.stepped = stepped;
        self
    }

    /// Blends entries at a position already wrapped into `[0, cycle_len)`.
    #[inline(always)]
    pub(crate) fn blend_wrapped(&self, pos: f32) -> TrueColor {
        let cycle_u = self.cycle_len as usize;
        let i0 = (pos as usize).min(cycle_u - 1);
        if self.stepped {
            return self.colors[i0 + 1];
        }
        let i1 = if i0 + 1 < cycle_u { i0 + 1 } else { 0 };
        let t = (pos - i0 as f32).clamp(0.0, 1.0);
        let w = (t * 256.0) as u32;
        let inv = 256 - w;

        let c0 = self.colors[i0 + 1];
        let c1 = self.colors[i1 + 1];
        let r = ((((c0 >> 16) & 0xff) * inv + ((c1 >> 16) & 0xff) * w) >> 8) as u8;
        let g = ((((c0 >> 8) & 0xff) * inv + ((c1 >> 8) & 0xff) * w) >> 8) as u8;
        let b = (((c0 & 0xff) * inv + (c1 & 0xff) * w) >> 8) as u8;
        pack_rgb(r, g, b)
    }

    /// Returns the RGB triple of exterior entry `idx` (wrapping modulo `cycle_len`).
    #[inline]
    pub fn exterior_rgb(&self, idx: usize) -> [u8; 3] {
        let wrapped = idx % (self.cycle_len as usize);
        unpack_rgb(self.colors[wrapped + 1])
    }

    /// Builds a [`TrueColorPalette`] directly from a precomputed table whose entry `0`
    /// is the interior color and entries `1..` form the cyclic exterior LUT.
    pub fn from_raw_colors(mut colors: Vec<TrueColor>) -> Self {
        if colors.len() < 2 {
            colors = vec![colors.first().copied().unwrap_or(0x0000_0000), 0x00FF_FFFF];
        }
        let cycle_len = (colors.len() - 1) as u32;
        Self {
            colors,
            cycle_len,
            pattern_len: cycle_len,
            fastmod_m: Self::compute_fastmod(cycle_len),
            xaos_65k_scaling: false,
            stepped: false,
        }
    }

    /// Builds XaoS's default palette (`mkdefaultpalette` in `palette.cpp`) for true color.
    ///
    /// The 31 stops repeat until all 65,534 entries are used, so the colors repeat after 248
    /// entries. The size still matters: `smooth log` depends on it, and negative positions count
    /// back from the end.
    pub fn xaos_default() -> Self {
        Self::xaos_default_with_entries(super::generate::XAOS_TRUECOLOR_ENTRIES)
            .with_xaos_65k_scaling(true)
    }

    /// The default palette in 256 colors, without blending.
    pub fn xaos_default_limited() -> Self {
        Self::xaos_default_with_entries(super::generate::XAOS_LIMITED_ENTRIES).with_steps(true)
    }

    fn xaos_default_with_entries(max_entries: usize) -> Self {
        let n = DEFAULT_STOPS.len();
        let segments = (max_entries + 3) / DEFAULT_SEGMENT_SIZE;
        let mut colors = Vec::with_capacity(max_entries);
        for i in 0..segments {
            // The last segment returns to the first stop and leaves two entries unused.
            let last = i + 1 == segments;
            let steps = if last { max_entries - colors.len() - 2 } else { DEFAULT_SEGMENT_SIZE };
            let start = DEFAULT_STOPS[i % n];
            let end = DEFAULT_STOPS[if last { 0 } else { (i + 1) % n }];
            push_ramp(&mut colors, start, end, steps, InterpolationSpace::Srgb);
        }
        let mut palette = Self::from_raw_colors(colors);
        palette.pattern_len = palette.cycle_len.min((n * DEFAULT_SEGMENT_SIZE) as u32);
        palette
    }

    /// High-contrast blue-white-amber cyclic palette.
    pub fn ocean_fire() -> Self {
        Self::from_stops(&OCEAN_FIRE_STOPS, 24)
    }

    /// Cool cyan-white-violet cyclic palette.
    pub fn electric_ice() -> Self {
        Self::from_stops(&ELECTRIC_ICE_STOPS, 24)
    }

    /// Named built-in palette presets for interactive cycling.
    pub fn presets() -> Vec<(&'static str, Self)> {
        vec![
            ("XaoS", Self::xaos_default()),
            ("Ocean Fire", Self::ocean_fire()),
            ("Electric Ice", Self::electric_ice()),
        ]
    }

    /// Named built-in [`PaletteSpec`] presets built for `space`.
    pub fn preset_specs(space: InterpolationSpace) -> Vec<PaletteSpec> {
        vec![
            PaletteSpec::from_even_stops("XaoS", &DEFAULT_STOPS, DEFAULT_SEGMENT_SIZE, space),
            PaletteSpec::from_even_stops("Ocean Fire", &OCEAN_FIRE_STOPS, 24, space),
            PaletteSpec::from_even_stops("Electric Ice", &ELECTRIC_ICE_STOPS, 24, space),
        ]
    }

    /// Number of exterior color entries in the cycle (excluding interior index `0`).
    #[inline(always)]
    pub fn cycle_len(&self) -> usize {
        self.cycle_len as usize
    }

    /// Number of outside entries to show in a preview. The default palette repeats after 248.
    #[inline]
    pub fn pattern_len(&self) -> usize {
        self.pattern_len as usize
    }

    /// Division-free Lemire fastmod computing `iter as usize % self.cycle_len()`.
    #[inline(always)]
    pub(crate) fn fast_mod_cycle(&self, iter: u32) -> usize {
        if self.cycle_len == 1 {
            return 0;
        }
        let low = self.fastmod_m.wrapping_mul(iter as u64);
        ((low as u128 * self.cycle_len as u128) >> 64) as usize
    }

    /// Returns the packed color used for interior (non-escaping) points.
    #[inline(always)]
    pub fn interior(&self) -> TrueColor {
        self.colors[0]
    }

    /// Maps an exterior escape iteration count to a packed truecolor pixel.
    #[inline(always)]
    pub fn exterior(&self, iterations: u32) -> TrueColor {
        self.colors[self.fast_mod_cycle(iterations) + 1]
    }

    /// Maps a [`FractalSample`] to packed RGB with a phase already wrapped into `[0, cycle_len)`.
    #[inline(always)]
    pub fn color_of_prewrapped(
        &self,
        sample: FractalSample,
        smooth: bool,
        wrapped_phase: f32,
    ) -> TrueColor {
        if sample.is_interior() {
            return self.colors[0];
        }
        let cycle_f = self.cycle_len as f32;
        let base_idx = self.fast_mod_cycle(sample.iter);
        let frac = if smooth { sample.smooth_frac } else { 0.0 };
        // Stepped palettes rotate by whole entries.
        let phase = if self.stepped { wrapped_phase.floor() } else { wrapped_phase };
        let mut pos = base_idx as f32 + frac + phase;
        if pos >= cycle_f {
            pos -= cycle_f;
            if pos >= cycle_f {
                pos -= cycle_f;
            }
        }

        self.blend_wrapped(pos)
    }

    /// Maps a [`FractalSample`] to packed RGB with optional continuous smoothing and phase shift.
    #[inline]
    pub fn color_of(&self, sample: FractalSample, smooth: bool, phase: f32) -> TrueColor {
        if sample.is_interior() {
            return self.colors[0];
        }
        if !smooth && phase == 0.0 {
            return self.exterior(sample.iter);
        }
        let cycle_f = self.cycle_len as f32;
        let wrapped_phase = if phase >= 0.0 && phase < cycle_f {
            phase
        } else {
            phase.rem_euclid(cycle_f)
        };
        self.color_of_prewrapped(sample, smooth, wrapped_phase)
    }

    /// Total number of palette entries including the interior entry at index 0.
    #[inline(always)]
    pub fn len(&self) -> usize {
        self.colors.len()
    }

    #[inline(always)]
    pub fn is_empty(&self) -> bool {
        self.colors.is_empty()
    }
}

impl Default for TrueColorPalette {
    fn default() -> Self {
        Self::xaos_default()
    }
}

#[cfg(test)]
mod phase0_tests {
    use super::*;

    #[test]
    fn single_black_stop_palette_does_not_panic() {
        let pal = TrueColorPalette::from_stops_in_space(&[[0, 0, 0]], 1, InterpolationSpace::Srgb);
        assert!(pal.len() >= 2);
        let _ = pal.exterior(0);
        let _ = pal.exterior(5);
    }

    #[test]
    fn from_stops_preserves_black_first_stop_in_exterior_cycle() {
        let pal =
            TrueColorPalette::from_stops_in_space(&[[0, 0, 0], [255, 0, 0]], 1, InterpolationSpace::Srgb);
        assert_eq!(pal.cycle_len(), 2);
        assert_eq!(pal.interior(), 0x0000_0000);
        assert_eq!(pal.exterior(0), 0x0000_0000);
        assert_eq!(pal.exterior(1), 0x00FF_0000);
    }
}
