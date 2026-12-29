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
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/util/random.cpp
//
//   Copyright (c) 1983 Regents of the University of California.
//   All rights reserved.
//
//   Redistribution and use in source and binary forms are permitted
//   provided that the above copyright notice and this paragraph are
//   duplicated in all such forms and that any documentation,
//   advertising materials, and other materials related to such
//   distribution and use acknowledge that the software was developed
//   by the University of California, Berkeley.  The name of the
//   University may not be used to endorse or promote products derived
//   from this software without specific prior written permission.
//   THIS SOFTWARE IS PROVIDED ``AS IS'' AND WITHOUT ANY EXPRESS OR
//   IMPLIED WARRANTIES, INCLUDING, WITHOUT LIMITATION, THE IMPLIED
//   WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE.
//
//   The code is taken from GNU C library. Goal is to provide same
//   random numbers at all platforms to make possible save random
//   palette just by saving random seed
//
//   Very simplified because I don't need to have numbers "very random"
//
//   This is derived from the Berkeley source:
//        @(#)random.c    5.5 (Berkeley) 7/6/88
//   It was reworked for the GNU C Library by Roland McGrath.
//
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Seeded procedural palette generators: exact XaoS legacy algorithms `0`, `1`, `2`
//! (`XaoS/src/util/palette.cpp` + `random.cpp`) and a modern contrast-guaranteed
//! Oklch harmonic generator.

use core::f32::consts::TAU;

use super::lut::{push_ramp, GradientStop, PaletteSpec, TrueColor, TrueColorPalette};
use super::oklab::{oklch_to_rgb, InterpolationSpace};
use super::transfer::hsv_to_rgb;
use crate::random::SplitMix64;

/// Palette size XaoS asks for in true color.
pub const XAOS_TRUECOLOR_ENTRIES: usize = 65_536;
/// Palette size of XaoS's palette emulator, the `palette` filter.
pub const XAOS_LIMITED_ENTRIES: usize = 256;
const XAOS_MAX_NSEGMENTS: usize = 4_096;
const MYLONG_MAX: f64 = 0x00ff_ffff as f64;

/// Procedural palette generation algorithm.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum PaletteAlgorithm {
    Xaos0,
    Xaos1,
    Xaos2,
    #[default]
    OklchHarmonic,
}

impl PaletteAlgorithm {
    pub const ALL: [Self; 4] = [Self::Xaos0, Self::Xaos1, Self::Xaos2, Self::OklchHarmonic];

    pub const fn id(self) -> &'static str {
        match self {
            Self::Xaos0 => "xaos-0",
            Self::Xaos1 => "xaos-1",
            Self::Xaos2 => "xaos-2",
            Self::OklchHarmonic => "oklch-harmonic",
        }
    }

    pub const fn display_name(self) -> &'static str {
        match self {
            Self::Xaos0 => "XaoS Classic 0",
            Self::Xaos1 => "XaoS Classic 1",
            Self::Xaos2 => "XaoS Classic 2",
            Self::OklchHarmonic => "Oklch Harmonic",
        }
    }
}

/// Exact XaoS LCG PRNG (`XaoS/src/util/random.cpp`) for legacy seed parity.
struct XaosLcg {
    state: u32,
}

impl XaosLcg {
    #[inline]
    fn new(seed: u32) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next(&mut self) -> u32 {
        self.state = self.state.wrapping_mul(1_103_515_245).wrapping_add(12_345) & 0x00ff_ffff;
        self.state
    }
}

/// Exact `hsv_to_rgb` from `XaoS/src/util/palette.cpp` lines 608–655.
/// Bright colors exceed 255. Storing them in a byte wraps them around, as in XaoS, which gives
/// this palette its sudden color changes.
fn xaos_hsv_to_rgb(h: i32, s: i32, v: i32) -> [u8; 3] {
    hsv_to_rgb(h, s, v).map(|channel| channel as u8)
}

fn generate_xaos_palette(
    seed: u32,
    algorithm: PaletteAlgorithm,
    interpolation: InterpolationSpace,
    max_entries: usize,
) -> (PaletteSpec, TrueColorPalette) {
    let mut rng = XaosLcg::new(seed);
    let seed2 = rng.next();
    let whitemode = !rng.next().is_multiple_of(2);

    let mut rrandom = |bound: i32| -> i32 {
        ((rng.next() as f64 / MYLONG_MAX) * (bound as f64)) as i32
    };
    let qq = 255_i32;
    let mut seg = rrandom(qq / 3 + 4);
    seg += rrandom(qq / 3 + 4);
    seg += rrandom(qq / 3 + 4);
    seg += rrandom(qq / 3 + 4);
    let mut segmentsize = (seg / 2 - qq / 3 + 3).abs();
    if segmentsize < 8 {
        segmentsize = 8;
    }
    if segmentsize > (max_entries as i32) / 3 {
        segmentsize = (max_entries as i32) / 3;
    }
    let setsegments = ((max_entries as i32 + segmentsize - 5) / segmentsize).max(1) as usize;
    let nsegments = setsegments.min(XAOS_MAX_NSEGMENTS);

    let mut rng = XaosLcg::new(seed2);
    let mut colors = vec![[0u8; 3]; nsegments];
    let random_color = |rng: &mut XaosLcg, bound: u32| [0; 3].map(|_| (rng.next() % bound) as u8);
    match algorithm {
        PaletteAlgorithm::Xaos0 => {
            // Bright and dark colors take turns. The first one is white in white mode.
            for (i, color) in colors.iter_mut().enumerate() {
                *color = if whitemode && i == 0 {
                    [255, 255, 255]
                } else if i.is_multiple_of(2) == whitemode {
                    random_color(&mut rng, 256)
                } else {
                    random_color(&mut rng, 35)
                };
            }
            // Matches XaoS `randomize_segments`: `for (i = 0; i < nsegments; i += 2)` ends with
            // `i == nsegments` when even (so `colors[i - 1]` is `colors[nsegments - 1]`).
            if nsegments > 0 && nsegments.is_multiple_of(2) {
                colors[nsegments - 1] = colors[0];
            }
        }
        PaletteAlgorithm::Xaos1 => {
            let wm = u8::from(whitemode) * 255;
            let inv_wm = u8::from(!whitemode) * 255;
            for (i, slot) in colors.iter_mut().enumerate() {
                if i % 3 == 2 {
                    *slot = [wm, wm, wm];
                } else if i % 3 == 0 {
                    *slot = [inv_wm, inv_wm, inv_wm];
                } else {
                    *slot = random_color(&mut rng, 256);
                }
            }
            if nsegments > 0 {
                colors[nsegments - 1] = colors[0];
            }
        }
        PaletteAlgorithm::Xaos2 | PaletteAlgorithm::OklchHarmonic => {
            for (i, slot) in colors.iter_mut().enumerate() {
                if i % 3 == 0 {
                    *slot = if i % 6 != 0 {
                        [255, 255, 255]
                    } else {
                        [0, 0, 0]
                    };
                } else {
                    let s = (rng.next() % 256) as i32;
                    let mut h = (rng.next() % (128 - 32)) as i32;
                    let mut v = (rng.next() % 128) as i32;
                    if (i % 6 > 3) ^ (i % 3 == 1) {
                        h += 42 + 16;
                    } else {
                        h += 42 + 128 + 16;
                        v += 128 + 64;
                    }
                    *slot = xaos_hsv_to_rgb(h, s, v);
                }
            }
            if nsegments > 0 {
                colors[nsegments - 1] = colors[0];
            }
        }
    }

    let mut pixels: Vec<TrueColor> = Vec::with_capacity(max_entries);
    let seg_usize = segmentsize as usize;
    for i in 0..setsegments {
        let seg_len = if i == setsegments - 1 {
            max_entries
                .saturating_sub(pixels.len())
                .saturating_sub(2)
        } else {
            seg_usize
        };
        let start = colors[i % nsegments];
        let end = colors[((i + 1) % setsegments) % nsegments];
        push_ramp(&mut pixels, start, end, seg_len, interpolation);
    }
    let lut = TrueColorPalette::from_raw_colors(pixels)
        .with_xaos_65k_scaling(max_entries >= 32_768)
        .with_steps(max_entries <= XAOS_LIMITED_ENTRIES);

    let preview_count = nsegments.min(31);
    let stops = colors[..preview_count]
        .iter()
        .enumerate()
        .map(|(idx, &rgb)| GradientStop {
            pos: idx as f32 / preview_count as f32,
            rgb,
        })
        .collect();
    let spec = PaletteSpec {
        name: format!("{} #{seed}", algorithm.display_name()),
        interior_rgb: colors[0],
        stops,
        lut_size: (preview_count * seg_usize).clamp(1, 2048),
        interpolation,
    };
    (spec, lut)
}

fn generate_oklch_harmonic_spec(seed: u32, interpolation: InterpolationSpace) -> PaletteSpec {
    let mut rng = SplitMix64(seed as u64 ^ 0x9E37_79B9_7F4A_7C15);
    let base_hue = rng.next_f32() * TAU;
    let pattern = (rng.next_u64() % 4) as usize;

    let hue_offsets: &[f32] = match pattern {
        0 => &[0.0, TAU * 0.5],                              // Complementary
        1 => &[0.0, TAU * 0.42, TAU * 0.58],                 // Split-complementary
        2 => &[0.0, TAU / 3.0, TAU * (2.0 / 3.0)],           // Triadic
        _ => &[0.0, TAU * 0.08, TAU * 0.16, TAU * (-0.08)],  // Analogous
    };

    const NUM_STOPS: usize = 10;
    let mut stops = Vec::with_capacity(NUM_STOPS);
    for i in 0..NUM_STOPS {
        let is_peak = i % 2 == 1;
        let offset = hue_offsets[i % hue_offsets.len()];
        let jitter = (rng.next_f32() - 0.5) * 0.18;
        let h = (base_hue + offset + jitter).rem_euclid(TAU);
        let (l, c) = if is_peak {
            (0.68 + rng.next_f32() * 0.20, 0.14 + rng.next_f32() * 0.08)
        } else {
            (0.16 + rng.next_f32() * 0.14, 0.06 + rng.next_f32() * 0.08)
        };
        let rgb = oklch_to_rgb([l, c, h]);
        stops.push(GradientStop {
            pos: i as f32 / NUM_STOPS as f32,
            rgb,
        });
    }

    PaletteSpec {
        name: format!("Oklch #{seed}"),
        interior_rgb: [0, 0, 0],
        stops,
        lut_size: 256,
        interpolation,
    }
}

/// Deterministically generates a procedural palette specification and compiled LUT.
pub fn generate_procedural_palette(
    seed: u32,
    algorithm: PaletteAlgorithm,
    interpolation: InterpolationSpace,
) -> (PaletteSpec, TrueColorPalette) {
    generate_procedural_palette_with_c256(seed, algorithm, interpolation, false)
}

/// Generates a procedural palette, optionally limited to 256 colors like XaoS's palette emulator.
pub fn generate_procedural_palette_with_c256(
    seed: u32,
    algorithm: PaletteAlgorithm,
    interpolation: InterpolationSpace,
    c256: bool,
) -> (PaletteSpec, TrueColorPalette) {
    match algorithm {
        PaletteAlgorithm::OklchHarmonic => {
            let spec = generate_oklch_harmonic_spec(seed, interpolation);
            let lut = if c256 { spec.build_limited() } else { spec.build() };
            (spec, lut)
        }
        PaletteAlgorithm::Xaos0 | PaletteAlgorithm::Xaos1 | PaletteAlgorithm::Xaos2 => {
            let max_entries = if c256 {
                XAOS_LIMITED_ENTRIES
            } else {
                XAOS_TRUECOLOR_ENTRIES
            };
            generate_xaos_palette(seed, algorithm, interpolation, max_entries)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bright_colors_wrap_like_xaos() {
        // Computed with `hsv_to_rgb` from XaoS.
        let expected = [
            ((186, 0, 319), [63, 63, 63]),
            ((186, 255, 319), [115, 1, 63]),
            ((100, 128, 100), [50, 100, 67]),
            ((250, 200, 300), [44, 65, 99]),
            ((281, 90, 260), [4, 222, 168]),
            ((20, 60, 310), [54, 15, 237]),
        ];
        for ((h, s, v), rgb) in expected {
            assert_eq!(xaos_hsv_to_rgb(h, s, v), rgb, "hsv {h} {s} {v}");
        }
    }
}
