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
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/formulas.cpp
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Modular truecolor palette system with Oklab/Oklch perceptual interpolation,
//! exact XaoS legacy procedural generators, modern Oklch harmonic generator,
//! arbitrary positioned gradient stops, and pure-`std` XaoS/TOML I/O.

pub mod generate;
pub mod io;
pub mod lut;
pub mod oklab;
pub mod transfer;

pub use generate::{
    generate_procedural_palette, generate_procedural_palette_with_c256, PaletteAlgorithm,
    XAOS_LIMITED_ENTRIES,
};
pub use io::{
    export_palette_toml, export_xaos_31_stops, parse_palette_auto, parse_palette_toml,
    parse_xaos_palette,
};
pub(crate) use lut::scale_channels;
pub use lut::{
    hex_rgb, pack_rgb, unpack_rgb, GradientStop, PaletteSpec, TrueColor, TrueColorPalette,
    DEFAULT_SEGMENT_SIZE, DEFAULT_STOPS,
};
pub use oklab::{
    interpolate_rgb, linear_to_srgb, oklab_to_oklch, oklab_to_rgb, oklch_to_oklab, oklch_to_rgb,
    rgb_to_oklab, srgb_to_linear, InterpolationSpace,
};
pub use transfer::{
    color_sample, palette_continuous, palette_entry, palette_position, AuxRowMut, AuxSample, ColoringSpec, InColorMode,
    OutColorMode, SampleAux, TrueColorMode,
};

/// Continuous escape-time sample stored in zoom buffers so palette changes, smooth coloring,
/// and live color cycling happen instantaneously without recomputing the fractal.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
#[repr(C)]
pub struct FractalSample {
    /// Escape iteration count, or [`Self::INTERIOR`] for non-escaping points.
    pub iter: u32,
    /// Normalized fractional escape count in `[0.0, 1.0)` for C¹ smooth coloring. Values outside
    /// this range mark a sample that is still to be checked, see [`Self::is_unchecked`]. The field is
    /// private, so that other modules can't read a mark as a fraction or set one by accident.
    smooth_frac: f32,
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

    /// A finished point outside, with a `fraction` from 0 to below 1.
    #[inline(always)]
    pub const fn escaped(iter: u32, fraction: f32) -> Self {
        // Anything else would be a mark, and the refinement would never end.
        debug_assert!(0.0 <= fraction && fraction < 1.0);
        Self {
            iter,
            smooth_frac: fraction,
        }
    }

    /// The fraction of a point outside, without the mark of a preview.
    #[inline(always)]
    pub fn fraction(self) -> f32 {
        if self.smooth_frac >= 1.0 {
            self.smooth_frac - 1.0
        } else {
            self.smooth_frac
        }
    }

    /// The iterations of a point outside with the fraction, for coloring and filters. A preview
    /// has the value of the point it was copied from, if coloring is smooth.
    #[inline(always)]
    pub fn smooth_iterations(self) -> f64 {
        self.iter as f64 + self.smooth_frac as f64
    }

    /// Both fields as they are stored, to compare samples exactly.
    #[cfg(test)]
    pub(crate) fn to_bits(self) -> (u32, u32) {
        (self.iter, self.smooth_frac.to_bits())
    }

    #[inline(always)]
    pub const fn is_interior(self) -> bool {
        self.iter == Self::INTERIOR
    }

    /// A point that didn't escape below an earlier, lower iteration limit.
    pub const fn unchecked_interior() -> Self {
        Self {
            iter: Self::INTERIOR,
            smooth_frac: -1.0,
        }
    }

    /// Whether the sample was calculated with an earlier iteration limit, or is only a preview
    /// copied from a point nearby. The mark is part of the sample, so it moves along in a zoom.
    #[inline(always)]
    pub fn is_unchecked(self) -> bool {
        self.smooth_frac < 0.0 || self.smooth_frac >= 1.0
    }

    /// A preview for a neighbor that is still to be checked. With `smooth` coloring it has the
    /// color of this sample, and the other modes use only `iter`.
    pub fn preview(self, smooth: bool) -> Self {
        if self.is_interior() {
            Self::unchecked_interior()
        } else {
            Self {
                iter: self.iter - u32::from(smooth && self.iter > 0),
                smooth_frac: self.smooth_frac + 1.0,
            }
        }
    }

    /// Guesses the sample between two that have the same `iter`.
    #[inline(always)]
    pub fn between(a: Self, b: Self) -> Self {
        if a.is_interior() || a.is_unchecked() || b.is_unchecked() {
            if b.is_unchecked() { b } else { a }
        } else {
            Self {
                iter: a.iter,
                smooth_frac: 0.5 * (a.smooth_frac + b.smooth_frac),
            }
        }
    }

    /// Goes from `a` to `b`, finished points outside with the same `iter`, as `t` goes from 0 to 1.
    #[inline(always)]
    pub fn fade(a: Self, b: Self, t: f32) -> Self {
        Self::escaped(a.iter, a.smooth_frac + (b.smooth_frac - a.smooth_frac) * t)
    }

    #[inline(always)]
    pub const fn exterior_discrete(iter: u32) -> Self {
        Self::escaped(iter, 0.0)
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
        Self::escaped(iter, frac)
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
        Self::escaped(iter, frac)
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
        Self::escaped(iter, frac)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn fractal_sample_is_strictly_8_bytes() {
        assert_eq!(core::mem::size_of::<FractalSample>(), 8);
    }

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
        assert_ne!(pal.color_of(s0, true, 0.0), pal.color_of(s1, true, 0.0));
        assert_eq!(
            pal.color_of(s0, true, 0.0),
            pal.color_of(
                FractalSample {
                    iter: base_iter + cycle,
                    smooth_frac: 0.25,
                },
                true,
                0.0
            )
        );
        assert_eq!(
            pal.color_of(s0, true, 0.0),
            pal.color_of(s0, true, cycle as f32)
        );
    }

    #[test]
    fn default_palette_has_the_size_of_xaos() {
        let pal = TrueColorPalette::xaos_default();
        assert_eq!(pal.len(), 65_534);
        assert!((0..65_527).step_by(101).all(|i| pal.exterior(i) == pal.exterior(i % 248)));
        // The last segment goes from the olive stop to black, so negative positions are olive.
        assert_eq!(unpack_rgb(pal.exterior(65_527)), DEFAULT_STOPS[7]);
        assert_eq!(unpack_rgb(pal.exterior(65_532)), [40, 38, 21]);
        assert_eq!(export_xaos_31_stops(&pal).lines().nth(1), Some("15 14 29"));
    }

    #[test]
    fn limited_palettes_have_256_colors_and_no_blending() {
        let (_, random) = generate_procedural_palette_with_c256(
            203,
            PaletteAlgorithm::Xaos0,
            InterpolationSpace::Srgb,
            true,
        );
        let default = TrueColorPalette::xaos_default_limited();
        for pal in [&random, &default] {
            assert_eq!(pal.len(), 254);
            assert!(pal.is_stepped());
            for iter in [0, 7, 252] {
                let sample = FractalSample { iter, smooth_frac: 0.9 };
                assert_eq!(pal.color_of(sample, true, 0.0), pal.exterior(iter));
                assert_eq!(pal.color_of(sample, true, 1.9), pal.exterior(iter + 1));
            }
        }
        // XaoS draws the inside with the first color of the palette.
        assert_ne!(random.interior(), 0);
    }

    #[test]
    fn potential_of_points_that_escape_at_once_matches_xaos() {
        let pal = TrueColorPalette::xaos_default();
        let spec = ColoringSpec {
            out_mode: OutColorMode::Potential,
            ..ColoringSpec::default()
        };
        let color = |z_re, iter| {
            let aux = AuxSample { z_re, ..AuxSample::default() };
            let sample = FractalSample::exterior_discrete(iter);
            color_sample(&pal, sample, Some(aux), &spec, 100, 0.0)
        };
        // Division by zero becomes the largest integer, in 1/256 of an entry.
        let largest = i32::MAX as f64 / 256.0;
        let position = largest.rem_euclid(pal.cycle_len() as f64) as f32;
        assert_eq!(color(3.0, 0), palette_continuous(&pal, position, 0.0));
        // The root of a negative number becomes 0.
        assert_eq!(color(0.5, 10), pal.exterior(0));
    }

    #[test]
    fn fast_mod_cycle_matches_exact_modulo() {
        for (name, pal) in TrueColorPalette::presets() {
            let cycle = pal.cycle_len();
            for iter in (0..50_000u32).step_by(37) {
                assert_eq!(
                    pal.fast_mod_cycle(iter),
                    iter as usize % cycle,
                    "{name}: fast_mod_cycle mismatch at {iter}"
                );
            }
        }
    }

    #[test]
    fn oklab_and_oklch_round_trip_within_1_lsb_across_rgb_cube() {
        let mut vals: Vec<u8> = (0..=255).step_by(15).collect();
        if *vals.last().unwrap() != 255 {
            vals.push(255);
        }
        for &r in &vals {
            for &g in &vals {
                for &b in &vals {
                    let src = [r, g, b];
                    let via_lab = oklab_to_rgb(rgb_to_oklab(src));
                    let via_lch = oklch_to_rgb(oklab_to_oklch(rgb_to_oklab(src)));
                    for c in 0..3 {
                        assert!(
                            (src[c] as i32 - via_lab[c] as i32).abs() <= 1,
                            "Oklab round-trip error for {src:?}: got {via_lab:?}"
                        );
                        assert!(
                            (src[c] as i32 - via_lch[c] as i32).abs() <= 1,
                            "Oklch round-trip error for {src:?}: got {via_lch:?}"
                        );
                    }
                }
            }
        }
    }

    #[test]
    fn arbitrary_gradient_stops_oklch_and_shift_wrap_cleanly() {
        let stops = [
            GradientStop {
                pos: 0.0,
                rgb: [10, 20, 120],
            },
            GradientStop {
                pos: 0.2,
                rgb: [240, 180, 40],
            },
            GradientStop {
                pos: 0.75,
                rgb: [30, 220, 170],
            },
        ];

        for space in InterpolationSpace::ALL {
            for lut_size in [17usize, 64, 248, 256, 512] {
                let pal = TrueColorPalette::from_gradient_stops([0, 0, 0], &stops, lut_size, space);
                assert_eq!(pal.interior(), 0x0000_0000);
                assert_eq!(pal.cycle_len(), lut_size);

                for iter in (0..5_000u32).step_by(29) {
                    assert_eq!(pal.fast_mod_cycle(iter), iter as usize % lut_size);
                }

                let fwd = pal.shifted(8);
                let back = fwd.shifted(-8);
                assert_eq!(fwd.interior(), 0x0000_0000);
                assert_eq!(back.exterior(0), pal.exterior(0));
                assert_eq!(back.exterior((lut_size - 1) as u32), pal.exterior((lut_size - 1) as u32));
            }
        }
    }

    #[test]
    fn xaos_procedural_palettes_are_deterministic_and_oklch_harmonic_has_contrast() {
        for algo in PaletteAlgorithm::ALL {
            let (s1, p1) = generate_procedural_palette(42, algo, InterpolationSpace::Oklch);
            let (s2, p2) = generate_procedural_palette(42, algo, InterpolationSpace::Oklch);
            let (_, p3) = generate_procedural_palette(43, algo, InterpolationSpace::Oklch);
            assert_eq!(s1, s2, "{algo:?} spec must be deterministic");
            assert_eq!(p1.cycle_len(), p2.cycle_len());
            for i in 0..p1.cycle_len() {
                assert_eq!(p1.exterior(i as u32), p2.exterior(i as u32));
            }
            let differs = (0..p1.cycle_len())
                .any(|i| p1.exterior(i as u32) != p3.exterior(i as u32));
            assert!(differs, "{algo:?} different seeds must differ");
        }

        for seed in 0..16u32 {
            let (spec, _) = generate_procedural_palette(
                seed,
                PaletteAlgorithm::OklchHarmonic,
                InterpolationSpace::Oklch,
            );
            let ls: Vec<f32> = spec.stops.iter().map(|s| rgb_to_oklab(s.rgb)[0]).collect();
            let has_dark = ls.iter().any(|&l| l < 0.35);
            let has_bright = ls.iter().any(|&l| l > 0.65);
            assert!(has_dark && has_bright, "seed {seed}: expected contrast, got L={ls:?}");
        }
    }

    #[test]
    fn palette_io_round_trips_xaos_31_and_toml_formats() {
        let pal = TrueColorPalette::xaos_default();
        let xaos_txt = export_xaos_31_stops(&pal);
        let parsed = parse_xaos_palette(&xaos_txt).expect("xaos 31-stop export must parse");
        assert_eq!(parsed.stops.len(), 30);
        assert_eq!(parsed.interior_rgb, [0, 0, 0]);

        // Non-black interior RGB on line 0 is preserved.
        let mut custom_lines = vec!["12 34 56".to_string()];
        for i in 0..30 {
            custom_lines.push(format!("{} {} {}", i * 8, 255 - i * 8, (i * 5) % 256));
        }
        let custom_parsed =
            parse_xaos_palette(&custom_lines.join("\n")).expect("31-stop with interior must parse");
        assert_eq!(custom_parsed.interior_rgb, [12, 34, 56]);
        assert_eq!(custom_parsed.stops.len(), 30);

        // SmoothLog has no 256x dynamic-range cliff between lut_size 512 and 1024.
        let spec512 = PaletteSpec::from_even_stops("s512", &[[255, 0, 0], [0, 0, 255]], 256, InterpolationSpace::Srgb);
        let spec1024 = PaletteSpec::from_even_stops("s1024", &[[255, 0, 0], [0, 0, 255]], 512, InterpolationSpace::Srgb);
        let p512 = spec512.build();
        let p1024 = spec1024.build();
        let sample = FractalSample {
            iter: 50,
            smooth_frac: 0.25,
        };
        let coloring = ColoringSpec {
            out_mode: OutColorMode::SmoothLog,
            ..ColoringSpec::default()
        };
        let c512 = color_sample(&p512, sample, None, &coloring, 100, 0.0);
        let c1024 = color_sample(&p1024, sample, None, &coloring, 100, 0.0);
        let dr = (((c512 >> 16) & 0xFF) as i32 - ((c1024 >> 16) & 0xFF) as i32).abs();
        let db = ((c512 & 0xFF) as i32 - (c1024 & 0xFF) as i32).abs();
        assert!(dr <= 4 && db <= 4, "SmoothLog cliff between 512 and 1024: {c512:#x} vs {c1024:#x}");

        let with_comments = "# header comment\n// second comment\n#112233\n255 0 128\n";
        let hex_parsed = parse_xaos_palette(with_comments).expect("hex + comments must parse");
        assert_eq!(hex_parsed.stops.len(), 2);
        assert_eq!(hex_parsed.stops[0].rgb, [0x11, 0x22, 0x33]);
        assert_eq!(hex_parsed.stops[1].rgb, [255, 0, 128]);
        assert!(parse_xaos_palette("255 0 0\n").is_err());

        let (orig_spec, _) =
            generate_procedural_palette(7, PaletteAlgorithm::OklchHarmonic, InterpolationSpace::Oklch);
        let toml_txt = export_palette_toml(&orig_spec);
        let rt = parse_palette_toml(&toml_txt).expect("toml round-trip must succeed");
        let rt_auto = parse_palette_auto(&toml_txt).expect("auto-detect toml must succeed");
        assert_eq!(rt.name, orig_spec.name);
        assert_eq!(rt.interpolation, orig_spec.interpolation);
        assert_eq!(rt.lut_size, orig_spec.lut_size);
        assert_eq!(rt.interior_rgb, orig_spec.interior_rgb);
        assert_eq!(rt.stops.len(), orig_spec.stops.len());
        assert_eq!(rt_auto, rt);
        assert!(parse_palette_toml("bad = field\n").is_err());
    }

    #[test]
    fn xaos_procedural_palette_matches_xaos_palette_cpp_reference() {
        let (_spec, lut) = generate_procedural_palette(
            1_034_201_341,
            PaletteAlgorithm::Xaos0,
            InterpolationSpace::Srgb,
        );
        assert_eq!(lut.interior(), pack_rgb(255, 255, 255));
        assert_eq!(lut.cycle_len(), 65_533);

        // Segment 0 runs from white (255,255,255) over segmentsize = 46 steps to a dark stop (< 35).
        let end_seg0 = unpack_rgb(lut.exterior(45));
        assert!(
            end_seg0[0] < 35 && end_seg0[1] < 35 && end_seg0[2] < 35,
            "expected dark stop at exterior(45), got {end_seg0:?}"
        );
        let first_step = unpack_rgb(lut.exterior(0));
        assert!(first_step[0] > 240 && first_step[1] > 240 && first_step[2] > 240);

        let def = TrueColorPalette::xaos_default();
        assert_eq!(def.interior(), 0x0000_0000);
        assert_eq!(def.cycle_len(), 65_533);
        assert_eq!(def.pattern_len(), 248);
        assert_eq!(def.exterior(247), 0x0000_0000);

        // Potential coloring matches XaoS scale factor `sqrt(ln(z2) / iter) * 16.0`.
        let sample = FractalSample::exterior_discrete(10);
        let aux = AuxSample {
            z_re: 3.0,
            z_im: 4.0,
            c_re: 0.0,
            c_im: 0.0,
            dist_est: -1.0,
        };
        let pot_spec = ColoringSpec {
            out_mode: OutColorMode::Potential,
            ..ColoringSpec::default()
        };
        let got = color_sample(&def, sample, Some(aux), &pot_spec, 170, 0.0);
        let z2 = 25.0_f64;
        let expected_pos = ((z2.ln() / 10.0).sqrt() * 16.0) as f32;
        assert_eq!(got, palette_continuous(&def, expected_pos, 0.0));
    }

    #[test]
    fn absdiff_ignores_the_real_part_of_c_like_xaos() {
        let pal = TrueColorPalette::xaos_default();
        let spec = ColoringSpec {
            in_mode: InColorMode::AbsDiff,
            ..ColoringSpec::default()
        };
        for c_re in [-1.0, 3.0] {
            let aux = AuxSample {
                z_re: 0.25,
                z_im: 0.75,
                c_re,
                c_im: -0.5,
                ..AuxSample::default()
            };
            let got = color_sample(&pal, FractalSample::interior(), Some(aux), &spec, 256, 0.0);
            // 256 / 256 + (||c_im| - |z_re|| + |c_im - |z_im||) * 64
            let expected = 1.0 + (0.25 + 1.25) * 64.0;
            assert_eq!(got, palette_continuous(&pal, expected, 0.0));
        }
    }

    #[test]
    fn all_coloring_and_truecolor_modes_handle_edge_values_safely() {
        let pal = TrueColorPalette::ocean_fire();
        let samples = [
            FractalSample::interior(),
            FractalSample::exterior_discrete(0),
            FractalSample::exterior_smooth_with_log(15, 300.0, FractalSample::log_bailout(256.0)),
            FractalSample {
                iter: 999,
                smooth_frac: 0.999,
            },
        ];
        let aux_cases = [
            None,
            Some(AuxSample::default()),
            Some(AuxSample {
                z_re: 1.25,
                z_im: 0.0,
                c_re: -0.75,
                c_im: 0.25,
                dist_est: 0.5,
            }),
            Some(AuxSample {
                z_re: -3.5,
                z_im: 18.2,
                c_re: -1.1,
                c_im: 0.3,
                dist_est: 12.0,
            }),
            Some(AuxSample {
                z_re: f32::NAN,
                z_im: f32::INFINITY,
                c_re: f32::NEG_INFINITY,
                c_im: 1e20,
                dist_est: f32::NAN,
            }),
        ];

        for out_mode in OutColorMode::ALL {
            for in_mode in InColorMode::ALL {
                let spec = ColoringSpec {
                    out_mode,
                    in_mode,
                    out_tcolor: TrueColorMode::ReImSinReSqAngle,
                    in_tcolor: TrueColorMode::Hsv,
                    de_shading: false,
                };
                for &sample in &samples {
                    for &aux in &aux_cases {
                        let px = color_sample(&pal, sample, aux, &spec, 1000, 0.0);
                        assert!(px <= 0x00FF_FFFF, "invalid RGB {px:#x} for {spec:?}");
                        let px_shifted = color_sample(&pal, sample, aux, &spec, 1000, 12.5);
                        assert!(px_shifted <= 0x00FF_FFFF);
                    }
                }
            }
        }

        let aux_pos = AuxSample {
            z_re: 2.0,
            z_im: 3.0,
            c_re: -0.5,
            c_im: 0.1,
            dist_est: 1.0,
        };
        let aux_neg = AuxSample {
            z_re: 2.0,
            z_im: -3.0,
            c_re: -0.5,
            c_im: 0.1,
            dist_est: 1.0,
        };
        let ext = FractalSample::exterior_discrete(10);

        let red = color_sample(
            &pal,
            ext,
            Some(aux_pos),
            &ColoringSpec {
                out_mode: OutColorMode::TrueColor,
                out_tcolor: TrueColorMode::SimpleRed,
                ..ColoringSpec::default()
            },
            1000,
            0.0,
        );
        let blue = color_sample(
            &pal,
            ext,
            Some(aux_pos),
            &ColoringSpec {
                out_mode: OutColorMode::TrueColor,
                out_tcolor: TrueColorMode::SimpleBlue,
                ..ColoringSpec::default()
            },
            1000,
            0.0,
        );
        assert_eq!(red, pack_rgb(255, 50, 50));
        assert_eq!(blue, pack_rgb(0, 0, 255));

        for tmode in TrueColorMode::ALL {
            for &aux in &aux_cases {
                let c_out = color_sample(
                    &pal,
                    ext,
                    aux,
                    &ColoringSpec {
                        out_mode: OutColorMode::TrueColor,
                        out_tcolor: tmode,
                        ..ColoringSpec::default()
                    },
                    1000,
                    0.0,
                );
                let c_in = color_sample(
                    &pal,
                    FractalSample::interior(),
                    aux,
                    &ColoringSpec {
                        in_mode: InColorMode::TrueColor,
                        in_tcolor: tmode,
                        ..ColoringSpec::default()
                    },
                    1000,
                    0.0,
                );
                assert!(c_out <= 0x00FF_FFFF && c_in <= 0x00FF_FFFF);
            }
        }

        let bin_spec = ColoringSpec {
            out_mode: OutColorMode::BinaryDecomposition,
            ..ColoringSpec::default()
        };
        assert_ne!(
            color_sample(&pal, ext, Some(aux_pos), &bin_spec, 1000, 0.0),
            color_sample(&pal, ext, Some(aux_neg), &bin_spec, 1000, 0.0)
        );
    }
}
