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

//! Pure-`std` sRGB / Linear sRGB / Oklab / Oklch color math and gradient interpolation
//! (Björn Ottosson's exact Oklab formulation).

use core::f32::consts::{PI, TAU};

/// Color space used when interpolating between palette gradient stops.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum InterpolationSpace {
    #[default]
    Srgb,
    LinearSrgb,
    Oklch,
}

impl InterpolationSpace {
    pub const ALL: [Self; 3] = [Self::Srgb, Self::LinearSrgb, Self::Oklch];

    pub const fn id(self) -> &'static str {
        match self {
            Self::Srgb => "srgb",
            Self::LinearSrgb => "linear-srgb",
            Self::Oklch => "oklch",
        }
    }

    pub const fn display_name(self) -> &'static str {
        match self {
            Self::Srgb => "sRGB",
            Self::LinearSrgb => "Linear sRGB",
            Self::Oklch => "Oklch",
        }
    }

    pub fn from_id(s: &str) -> Option<Self> {
        match s.trim().to_ascii_lowercase().as_str() {
            "srgb" => Some(Self::Srgb),
            "linear-srgb" | "linear_srgb" | "linear" => Some(Self::LinearSrgb),
            "oklch" => Some(Self::Oklch),
            _ => None,
        }
    }
}

/// Converts an 8-bit sRGB channel `[0, 255]` to linear-light `[0.0, 1.0]` using a cached
/// 256-entry lookup table (exact replacement for per-pixel `powf(2.4)`).
#[inline(always)]
pub fn srgb_to_linear(c: u8) -> f32 {
    static LUT: std::sync::OnceLock<[f32; 256]> = std::sync::OnceLock::new();
    let tbl = LUT.get_or_init(|| {
        core::array::from_fn(|i| {
            let s = i as f32 / 255.0;
            if s <= 0.040_45 {
                s / 12.92
            } else {
                ((s + 0.055) / 1.055).powf(2.4)
            }
        })
    });
    tbl[c as usize]
}

/// Converts a linear-light channel `[0.0, 1.0]` to rounded 8-bit sRGB `[0, 255]`.
#[inline(always)]
pub fn linear_to_srgb(v: f32) -> u8 {
    let clamped = v.clamp(0.0, 1.0);
    let s = if clamped <= 0.003_130_8 {
        12.92 * clamped
    } else {
        1.055 * clamped.powf(1.0 / 2.4) - 0.055
    };
    (s * 255.0 + 0.5).clamp(0.0, 255.0) as u8
}

/// Converts an sRGB triple to Oklab `[L, a, b]`.
#[inline]
pub fn rgb_to_oklab(rgb: [u8; 3]) -> [f32; 3] {
    let r = srgb_to_linear(rgb[0]);
    let g = srgb_to_linear(rgb[1]);
    let b = srgb_to_linear(rgb[2]);

    let l = 0.412_221_46 * r + 0.536_332_55 * g + 0.051_445_995 * b;
    let m = 0.211_903_5 * r + 0.680_699_5 * g + 0.107_396_96 * b;
    let s = 0.088_302_46 * r + 0.281_718_85 * g + 0.629_978_7 * b;

    let l_ = l.cbrt();
    let m_ = m.cbrt();
    let s_ = s.cbrt();

    [
        0.210_454_26 * l_ + 0.793_617_8 * m_ - 0.004_072_047 * s_,
        1.977_998_5 * l_ - 2.428_592_2 * m_ + 0.450_593_7 * s_,
        0.025_904_037 * l_ + 0.782_771_77 * m_ - 0.808_675_77 * s_,
    ]
}

/// Converts Oklab `[L, a, b]` back to clamped 8-bit sRGB.
#[inline]
pub fn oklab_to_rgb(lab: [f32; 3]) -> [u8; 3] {
    let [cap_l, a, b] = lab;
    let l_ = cap_l + 0.396_337_78 * a + 0.215_803_76 * b;
    let m_ = cap_l - 0.105_561_346 * a - 0.063_854_17 * b;
    let s_ = cap_l - 0.089_484_18 * a - 1.291_485_5 * b;

    let l = l_ * l_ * l_;
    let m = m_ * m_ * m_;
    let s = s_ * s_ * s_;

    let r = 4.076_741_7 * l - 3.307_711_6 * m + 0.230_969_94 * s;
    let g = -1.268_438 * l + 2.609_757_4 * m - 0.341_319_38 * s;
    let bl = -0.004_196_086_3 * l - 0.703_418_6 * m + 1.707_614_7 * s;

    [linear_to_srgb(r), linear_to_srgb(g), linear_to_srgb(bl)]
}

/// Converts Oklab `[L, a, b]` to polar Oklch `[L, C, h_rad]`.
#[inline(always)]
pub fn oklab_to_oklch(lab: [f32; 3]) -> [f32; 3] {
    let [l, a, b] = lab;
    let c = (a * a + b * b).sqrt();
    let h = b.atan2(a).rem_euclid(TAU);
    [l, c, h]
}

/// Converts polar Oklch `[L, C, h_rad]` to Oklab `[L, a, b]`.
#[inline(always)]
pub fn oklch_to_oklab(lch: [f32; 3]) -> [f32; 3] {
    let [l, c, h] = lch;
    [l, c * h.cos(), c * h.sin()]
}

/// Converts polar Oklch `[L, C, h_rad]` directly to clamped 8-bit sRGB.
#[inline]
pub fn oklch_to_rgb(lch: [f32; 3]) -> [u8; 3] {
    oklab_to_rgb(oklch_to_oklab(lch))
}

/// Interpolates between sRGB colors `a` and `b` at factor `t ∈ [0.0, 1.0]` in `space`.
#[inline]
pub fn interpolate_rgb(a: [u8; 3], b: [u8; 3], t: f32, space: InterpolationSpace) -> [u8; 3] {
    let t = t.clamp(0.0, 1.0);
    match space {
        InterpolationSpace::Srgb => [
            (a[0] as f32 + (b[0] as f32 - a[0] as f32) * t + 0.5).clamp(0.0, 255.0) as u8,
            (a[1] as f32 + (b[1] as f32 - a[1] as f32) * t + 0.5).clamp(0.0, 255.0) as u8,
            (a[2] as f32 + (b[2] as f32 - a[2] as f32) * t + 0.5).clamp(0.0, 255.0) as u8,
        ],
        InterpolationSpace::LinearSrgb => {
            let ar = srgb_to_linear(a[0]);
            let ag = srgb_to_linear(a[1]);
            let ab = srgb_to_linear(a[2]);
            let br = srgb_to_linear(b[0]);
            let bg = srgb_to_linear(b[1]);
            let bb = srgb_to_linear(b[2]);
            [
                linear_to_srgb(ar + (br - ar) * t),
                linear_to_srgb(ag + (bg - ag) * t),
                linear_to_srgb(ab + (bb - ab) * t),
            ]
        }
        InterpolationSpace::Oklch => {
            let [l0, c0, h0_raw] = oklab_to_oklch(rgb_to_oklab(a));
            let [l1, c1, h1_raw] = oklab_to_oklch(rgb_to_oklab(b));
            let h0 = if c0 < 1e-4 { h1_raw } else { h0_raw };
            let h1 = if c1 < 1e-4 { h0_raw } else { h1_raw };
            let dh = (h1 - h0 + PI).rem_euclid(TAU) - PI;
            let l = l0 + (l1 - l0) * t;
            let c = c0 + (c1 - c0) * t;
            let h = (h0 + dh * t).rem_euclid(TAU);
            oklch_to_rgb([l, c, h])
        }
    }
}
