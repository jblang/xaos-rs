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

//! Seeded procedural palette generators: exact XaoS legacy algorithms `0`, `1`, `2`
//! (`XaoS/src/util/palette.cpp` + `random.cpp`) and a modern contrast-guaranteed
//! Oklch harmonic generator.

use core::f32::consts::TAU;

use super::lut::{GradientStop, PaletteSpec, TrueColorPalette, DEFAULT_SEGMENT_SIZE};
use super::oklab::{oklch_to_rgb, InterpolationSpace};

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

/// Exact `SplitMix64` PRNG for deterministic modern Oklch harmonic palettes.
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    #[inline]
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_f32(&mut self) -> f32 {
        ((self.next_u64() >> 40) as f32) / ((1u32 << 24) as f32)
    }
}

/// Exact `hsv_to_rgb` from `XaoS/src/util/palette.cpp` lines 608–655.
fn xaos_hsv_to_rgb(h: i32, s: i32, v: i32) -> [u8; 3] {
    if s == 0 {
        let vc = v.clamp(0, 255) as u8;
        return [vc, vc, vc];
    }
    let h = ((h + 256) % 256 + 256) % 256;
    let hue = h * 6;
    let f = hue & 255;
    let p = v * (256 - s) / 256;
    let q = (v * (256 - (s * f) / 256)) >> 8;
    let t = (v * (256 * 256 - s * (256 - f))) >> 16;

    let (r, g, b) = match hue / 256 {
        0 => (v, t, p),
        1 => (q, v, p),
        2 => (p, v, t),
        3 => (p, q, v),
        4 => (t, p, v),
        _ => (v, p, q),
    };
    [
        r.clamp(0, 255) as u8,
        g.clamp(0, 255) as u8,
        b.clamp(0, 255) as u8,
    ]
}

fn generate_xaos_stops(seed: u32, algorithm: PaletteAlgorithm) -> Vec<[u8; 3]> {
    const N: usize = 31;
    let mut rng = XaosLcg::new(seed);
    let seed2 = rng.next();
    let whitemode = (rng.next() % 2) != 0;
    let mut rng = XaosLcg::new(seed2);

    let mut colors = vec![[0u8; 3]; N];
    match algorithm {
        PaletteAlgorithm::Xaos0 => {
            if whitemode {
                colors[0] = [255, 255, 255];
                let mut i = 0;
                while i < N {
                    if i != 0 {
                        colors[i] = [
                            (rng.next() % 256) as u8,
                            (rng.next() % 256) as u8,
                            (rng.next() % 256) as u8,
                        ];
                    }
                    if i + 1 < N {
                        colors[i + 1] = [
                            (rng.next() % 35) as u8,
                            (rng.next() % 35) as u8,
                            (rng.next() % 35) as u8,
                        ];
                    }
                    i += 2;
                }
            } else {
                let mut i = 0;
                while i < N {
                    colors[i] = [
                        (rng.next() % 35) as u8,
                        (rng.next() % 35) as u8,
                        (rng.next() % 35) as u8,
                    ];
                    if i + 1 < N {
                        colors[i + 1] = [
                            (rng.next() % 256) as u8,
                            (rng.next() % 256) as u8,
                            (rng.next() % 256) as u8,
                        ];
                    }
                    i += 2;
                }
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
                    *slot = [
                        (rng.next() % 256) as u8,
                        (rng.next() % 256) as u8,
                        (rng.next() % 256) as u8,
                    ];
                }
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
        }
    }
    colors[N - 1] = colors[0];
    colors
}

fn generate_oklch_harmonic_spec(seed: u32, interpolation: InterpolationSpace) -> PaletteSpec {
    let mut rng = SplitMix64::new(seed as u64 ^ 0x9E37_79B9_7F4A_7C15);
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
    match algorithm {
        PaletteAlgorithm::OklchHarmonic => {
            let spec = generate_oklch_harmonic_spec(seed, interpolation);
            let lut = spec.build();
            (spec, lut)
        }
        PaletteAlgorithm::Xaos0 | PaletteAlgorithm::Xaos1 | PaletteAlgorithm::Xaos2 => {
            let raw = generate_xaos_stops(seed, algorithm);
            let name = format!("{} #{seed}", algorithm.display_name());
            let spec = PaletteSpec::from_even_stops(name, &raw, DEFAULT_SEGMENT_SIZE, interpolation);
            let lut = spec.build();
            (spec, lut)
        }
    }
}
