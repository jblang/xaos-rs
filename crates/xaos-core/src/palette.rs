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

/// Packed 32-bit truecolor pixel in `0x00RRGGBB` format (compatible with `minifb`).
pub type TrueColor = u32;

/// Continuous escape-time sample stored in zoom buffers so palette changes, smooth coloring,
/// and live color cycling happen instantaneously without recomputing the fractal.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
#[repr(C)]
pub struct FractalSample {
    /// Escape iteration count, or [`Self::INTERIOR`] for non-escaping points.
    pub iter: u32,
    /// Normalized fractional escape count in `[0.0, 1.0)` for C¹ smooth coloring.
    pub smooth_frac: f32,
}

impl FractalSample {
    /// Sentinel value marking interior (non-escaping) points.
    pub const INTERIOR: u32 = u32::MAX;

    #[inline(always)]
    pub const fn interior() -> Self {
        Self {
            iter: Self::INTERIOR,
            smooth_frac: 0.0,
        }
    }

    #[inline(always)]
    pub const fn is_interior(self) -> bool {
        self.iter == Self::INTERIOR
    }

    #[inline(always)]
    pub const fn exterior_discrete(iter: u32) -> Self {
        Self {
            iter,
            smooth_frac: 0.0,
        }
    }

    /// Precomputes the bailout term used by [`Self::exterior_smooth_with_log`].
    #[inline(always)]
    pub fn log_bailout(bailout_sq: f64) -> f64 {
        (0.5 * bailout_sq.max(4.0).log2()).max(1.0).log2()
    }

    /// Computes a normalized fractional escape count using a precomputed `log_bailout`.
    #[inline(always)]
    pub fn exterior_smooth_with_log(iter: u32, z_mag2: f64, log_bailout: f64) -> Self {
        if !(z_mag2.is_finite() && z_mag2 > 1.0) {
            return Self::exterior_discrete(iter);
        }
        let log_z = (0.5 * z_mag2.log2()).max(1.0).log2();
        let frac = (1.0 + log_bailout - log_z).clamp(0.0, 0.999_999) as f32;
        Self {
            iter,
            smooth_frac: frac,
        }
    }

    /// Computes a normalized fractional escape count using continuous potential smoothing.
    #[inline(always)]
    pub fn exterior_smooth(iter: u32, z_mag2: f64, bailout_sq: f64) -> Self {
        Self::exterior_smooth_with_log(iter, z_mag2, Self::log_bailout(bailout_sq))
    }

    /// Computes a normalized fractional escape count for degree-`p` multibrot formulas
    /// using precomputed `log_bailout` and `inv_log2_degree = 1.0 / log2(p)`.
    #[inline(always)]
    pub fn exterior_smooth_degree(
        iter: u32,
        z_mag2: f64,
        log_bailout: f64,
        inv_log2_degree: f64,
    ) -> Self {
        if !(z_mag2.is_finite() && z_mag2 > 1.0) {
            return Self::exterior_discrete(iter);
        }
        let log_z = (0.5 * z_mag2.log2()).max(1.0).log2();
        let frac = (1.0 + (log_bailout - log_z) * inv_log2_degree).clamp(0.0, 0.999_999) as f32;
        Self {
            iter,
            smooth_frac: frac,
        }
    }

    /// Implements XaoS's general `SMOOTHOUTPUT` (`log(threshold / prev) / log(curr / prev)`),
    /// working for both escape (`prev < threshold <= curr`) and convergence
    /// (`prev > threshold >= curr`).
    #[inline(always)]
    pub fn exterior_smooth_ratio(
        iter: u32,
        prev_val: f64,
        curr_val: f64,
        threshold: f64,
    ) -> Self {
        let p = prev_val + 1e-12;
        let c = curr_val + 1e-12;
        let t = threshold + 1e-12;
        if !(p.is_finite() && c.is_finite() && t.is_finite() && p > 0.0 && c > 0.0 && t > 0.0) {
            return Self::exterior_discrete(iter);
        }
        let denom = (c / p).ln();
        if denom.abs() < 1e-12 || !denom.is_finite() {
            return Self::exterior_discrete(iter);
        }
        let frac = ((t / p).ln() / denom).clamp(0.0, 0.999_999) as f32;
        Self {
            iter,
            smooth_frac: frac,
        }
    }
}

/// Number of interpolation steps between consecutive color stops in XaoS's default palette.
const SEGMENT_SIZE: usize = 8;

/// XaoS's default 31-stop RGB palette (`colors1` from `src/util/palette.cpp`).
const DEFAULT_STOPS: [[u8; 3]; 31] = [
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

/// Precomputed truecolor lookup table mapping iteration counts to packed `0x00RRGGBB` values.
///
/// Index `0` is reserved for points inside the Mandelbrot set (black).
/// Indices `1..colors.len()` cycle smoothly through exterior escape colors.
#[derive(Clone, Debug)]
pub struct TrueColorPalette {
    colors: Vec<TrueColor>,
    cycle_len: u32,
    /// Lemire fastmod multiplier `ceil(2^64 / cycle_len)` for division-free `% cycle_len`.
    fastmod_m: u64,
}

impl TrueColorPalette {
    #[inline(always)]
    fn compute_fastmod(cycle_len: u32) -> u64 {
        (u64::MAX / cycle_len as u64).wrapping_add(1)
    }

    /// Builds a smooth cyclic palette by linearly interpolating between RGB `stops`.
    pub fn from_stops(stops: &[[u8; 3]], segment_size: usize) -> Self {
        let stop_count = stops.len();
        if stop_count == 0 {
            let colors = vec![0x0000_0000, 0x00FF_FFFF];
            return Self {
                colors,
                cycle_len: 1,
                fastmod_m: Self::compute_fastmod(1),
            };
        }

        let seg = segment_size.max(1);
        let prepend_interior = stops[0] != [0, 0, 0];
        let mut colors = Vec::with_capacity(stop_count * seg + usize::from(prepend_interior));
        if prepend_interior {
            colors.push(0x0000_0000);
        }

        for i in 0..stop_count {
            let start = stops[i];
            let end = stops[(i + 1) % stop_count];

            let mut r = start[0] as f32;
            let mut g = start[1] as f32;
            let mut b = start[2] as f32;

            let dr = (end[0] as f32 - r) / seg as f32;
            let dg = (end[1] as f32 - g) / seg as f32;
            let db = (end[2] as f32 - b) / seg as f32;

            for _ in 0..seg {
                colors.push(pack_rgb(r as u8, g as u8, b as u8));
                r += dr;
                g += dg;
                b += db;
            }
        }

        // Ensure interior color is strictly black regardless of rounding.
        colors[0] = 0x0000_0000;
        let cycle_len = (colors.len().saturating_sub(1).max(1)) as u32;
        Self {
            colors,
            cycle_len,
            fastmod_m: Self::compute_fastmod(cycle_len),
        }
    }

    /// Builds XaoS's default smooth palette (`mkdefaultpalette` / `mksmooth` in `palette.cpp`).
    pub fn xaos_default() -> Self {
        Self::from_stops(&DEFAULT_STOPS, SEGMENT_SIZE)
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

    /// Number of exterior color entries in the cycle (excluding interior index `0`).
    #[inline(always)]
    pub fn cycle_len(&self) -> usize {
        self.cycle_len as usize
    }

    /// Division-free Lemire fastmod computing `iter as usize % self.cycle_len()`.
    #[inline(always)]
    fn fast_mod_cycle(&self, iter: u32) -> usize {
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
        let cycle_u = self.cycle_len as usize;
        let cycle_f = self.cycle_len as f32;
        let base_idx = self.fast_mod_cycle(sample.iter);
        let frac = if smooth { sample.smooth_frac } else { 0.0 };
        let mut pos = base_idx as f32 + frac + wrapped_phase;
        if pos >= cycle_f {
            pos -= cycle_f;
            if pos >= cycle_f {
                pos -= cycle_f;
            }
        }

        let i0 = (pos as usize).min(cycle_u - 1);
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

#[inline(always)]
pub const fn pack_rgb(r: u8, g: u8, b: u8) -> TrueColor {
    ((r as u32) << 16) | ((g as u32) << 8) | (b as u32)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn preset_palettes_have_black_interior_and_no_flat_wrap_stall() {
        assert_eq!(TrueColorPalette::from_stops(&[], 8).interior(), 0x0000_0000);

        for (name, pal) in TrueColorPalette::presets() {
            assert_eq!(
                pal.interior(),
                0x0000_0000,
                "{name}: interior must be black"
            );
            if name == "Ocean Fire" || name == "Electric Ice" {
                assert_eq!(pal.cycle_len(), 7 * 24, "{name}: unexpected cycle length");
                // Ensure the end-to-start transition does not stall on 24 identical colors.
                let tail_start = pal.cycle_len() - 24;
                let tail_all_equal = (tail_start..pal.cycle_len())
                    .all(|i| pal.exterior(i as u32) == pal.exterior(tail_start as u32));
                assert!(!tail_all_equal, "{name}: tail segment is flat/duplicated");
            }
        }
    }

    #[test]
    fn color_of_preserves_precision_at_high_iterations_and_wraps_by_cycle_len() {
        let pal = TrueColorPalette::ocean_fire();
        let cycle = pal.cycle_len() as u32;
        let base_iter = 50_000u32;
        let s0 = FractalSample {
            iter: base_iter,
            smooth_frac: 0.25,
        };
        let s1 = FractalSample {
            iter: base_iter,
            smooth_frac: 0.75,
        };
        assert_ne!(
            pal.color_of(s0, true, 0.0),
            pal.color_of(s1, true, 0.0),
            "smooth_frac must remain distinguishable at iter={base_iter}"
        );

        let wrapped = pal.color_of(
            FractalSample {
                iter: base_iter + cycle,
                smooth_frac: 0.25,
            },
            true,
            0.0,
        );
        assert_eq!(pal.color_of(s0, true, 0.0), wrapped);
        assert_eq!(
            pal.color_of(s0, true, 0.0),
            pal.color_of(s0, true, cycle as f32)
        );
    }

    #[test]
    fn fast_mod_cycle_matches_exact_modulo() {
        for pal in [
            TrueColorPalette::from_stops(&[], 1),
            TrueColorPalette::xaos_default(),
            TrueColorPalette::ocean_fire(),
            TrueColorPalette::electric_ice(),
        ] {
            let cycle = pal.cycle_len();
            for iter in [
                0u32,
                1,
                cycle as u32 - 1,
                cycle as u32,
                cycle as u32 + 1,
                50_000,
                u32::MAX - 1,
                u32::MAX,
            ] {
                assert_eq!(
                    pal.fast_mod_cycle(iter),
                    iter as usize % cycle,
                    "fast_mod_cycle mismatch for cycle={cycle}, iter={iter}"
                );
                assert_eq!(pal.exterior(iter), pal.colors[(iter as usize % cycle) + 1]);
            }
        }
    }
}
