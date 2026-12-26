// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Partly ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/formulas.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/util/palette.cpp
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

//! Opt-in auxiliary orbit storage (`SampleAux`) and pure-`std` coloring transfer
//! functions implementing all 12 XaoS outcoloring modes, 11 incoloring modes,
//! 14 truecolor modes, and `Smooth` / `SmoothLog` curves.

use core::f64::consts::TAU;
use core::mem::size_of;
use core::ops::Range;

use super::lut::{pack_rgb, TrueColor, TrueColorPalette};
use super::FractalSample;

/// Compact per-pixel auxiliary orbit data returned only when `ColoringSpec::needs_aux()` is true.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct AuxSample {
    pub z_re: f32,
    pub z_im: f32,
    pub c_re: f32,
    pub c_im: f32,
    /// Pixel-normalized analytic distance estimate `d(c) / pixel_step`, or `-1.0` if unavailable.
    pub dist_est: f32,
}

impl Default for AuxSample {
    #[inline]
    fn default() -> Self {
        Self {
            z_re: 0.0,
            z_im: 0.0,
            c_re: 0.0,
            c_im: 0.0,
            dist_est: -1.0,
        }
    }
}

/// Structure-of-Arrays auxiliary sample buffer allocated strictly on demand.
///
/// When auxiliary coloring is inactive, all vectors remain completely empty
/// (`allocated_bytes() == 0`) so default rendering pays zero memory and zero cache cost.
#[derive(Clone, Debug, Default)]
pub struct SampleAux {
    pub z_re: Vec<f32>,
    pub z_im: Vec<f32>,
    pub c_re: Vec<f32>,
    pub c_im: Vec<f32>,
    /// Reserved for future distance-estimation shading (stays empty until enabled).
    pub dist_est: Vec<f32>,
}

impl SampleAux {
    /// Creates an empty, zero-allocation auxiliary buffer.
    #[inline]
    pub const fn new() -> Self {
        Self {
            z_re: Vec::new(),
            z_im: Vec::new(),
            c_re: Vec::new(),
            c_im: Vec::new(),
            dist_est: Vec::new(),
        }
    }

    #[inline(always)]
    pub fn is_active(&self) -> bool {
        !self.z_re.is_empty()
    }

    #[inline(always)]
    pub fn len(&self) -> usize {
        self.z_re.len()
    }

    #[inline(always)]
    pub fn is_empty(&self) -> bool {
        self.z_re.is_empty()
    }

    #[inline(always)]
    pub fn has_dist_est(&self) -> bool {
        !self.dist_est.is_empty()
    }

    /// Total heap capacity across all SoA planes in bytes.
    #[inline]
    pub fn allocated_bytes(&self) -> usize {
        (self.z_re.capacity()
            + self.z_im.capacity()
            + self.c_re.capacity()
            + self.c_im.capacity()
            + self.dist_est.capacity())
            * size_of::<f32>()
    }

    /// Ensures the active planes (`z_re`, `z_im`, `c_re`, `c_im`) have exact length `len`,
    /// keeping `dist_est` strictly unallocated (`0` bytes).
    pub fn ensure_len(&mut self, len: usize) {
        self.ensure_len_with_de(len, false);
    }

    /// Ensures active planes have length `len`, allocating `dist_est` only when `need_de` is true.
    pub fn ensure_len_with_de(&mut self, len: usize, need_de: bool) {
        if self.z_re.len() != len {
            self.z_re.resize(len, 0.0);
        }
        if self.z_im.len() != len {
            self.z_im.resize(len, 0.0);
        }
        if self.c_re.len() != len {
            self.c_re.resize(len, 0.0);
        }
        if self.c_im.len() != len {
            self.c_im.resize(len, 0.0);
        }
        if need_de {
            if self.dist_est.len() != len {
                self.dist_est.resize(len, -1.0);
            }
        } else if !self.dist_est.is_empty() || self.dist_est.capacity() > 0 {
            self.dist_est = Vec::new();
        }
    }

    /// Drops only the optional `dist_est` allocation immediately.
    pub fn deallocate_dist_est(&mut self) {
        self.dist_est = Vec::new();
    }

    /// Drops all backing allocations immediately so `allocated_bytes() == 0`.
    pub fn deallocate(&mut self) {
        self.z_re = Vec::new();
        self.z_im = Vec::new();
        self.c_re = Vec::new();
        self.c_im = Vec::new();
        self.dist_est = Vec::new();
    }

    #[inline(always)]
    pub fn get(&self, idx: usize) -> AuxSample {
        AuxSample {
            z_re: self.z_re[idx],
            z_im: self.z_im[idx],
            c_re: self.c_re[idx],
            c_im: self.c_im[idx],
            dist_est: if self.dist_est.is_empty() {
                -1.0
            } else {
                self.dist_est[idx]
            },
        }
    }

    #[inline(always)]
    pub fn set(&mut self, idx: usize, aux: AuxSample) {
        self.z_re[idx] = aux.z_re;
        self.z_im[idx] = aux.z_im;
        self.c_re[idx] = aux.c_re;
        self.c_im[idx] = aux.c_im;
        if !self.dist_est.is_empty() {
            self.dist_est[idx] = aux.dist_est;
        }
    }

    #[inline(always)]
    pub fn copy_within_row(&mut self, src_start: usize, dst_start: usize, len: usize) {
        let src_end = src_start + len;
        self.z_re.copy_within(src_start..src_end, dst_start);
        self.z_im.copy_within(src_start..src_end, dst_start);
        self.c_re.copy_within(src_start..src_end, dst_start);
        self.c_im.copy_within(src_start..src_end, dst_start);
        if !self.dist_est.is_empty() {
            self.dist_est.copy_within(src_start..src_end, dst_start);
        }
    }

    /// Copies the active auxiliary planes from `other` (or deallocates if `other` is inactive).
    pub fn copy_from(&mut self, other: &Self) {
        if !other.is_active() {
            self.deallocate();
            return;
        }
        let n = other.len();
        let need_de = other.has_dist_est();
        self.ensure_len_with_de(n, need_de);
        self.z_re.copy_from_slice(&other.z_re);
        self.z_im.copy_from_slice(&other.z_im);
        self.c_re.copy_from_slice(&other.c_re);
        self.c_im.copy_from_slice(&other.c_im);
        if need_de {
            self.dist_est.copy_from_slice(&other.dist_est);
        }
    }
}

impl SampleAux {
    /// The active planes from `range.start` to `range.end`.
    pub fn row_mut(&mut self, range: Range<usize>) -> AuxRowMut<'_> {
        AuxRowMut {
            dist_est: (!self.dist_est.is_empty()).then(|| &mut self.dist_est[range.clone()]),
            z_re: &mut self.z_re[range.clone()],
            z_im: &mut self.z_im[range.clone()],
            c_re: &mut self.c_re[range.clone()],
            c_im: &mut self.c_im[range],
        }
    }

    /// Sets all of `range` to `aux`.
    pub fn fill(&mut self, range: Range<usize>, aux: AuxSample) {
        let row = self.row_mut(range);
        row.z_re.fill(aux.z_re);
        row.z_im.fill(aux.z_im);
        row.c_re.fill(aux.c_re);
        row.c_im.fill(aux.c_im);
        if let Some(dist_est) = row.dist_est {
            dist_est.fill(aux.dist_est);
        }
    }
}

/// Mutable view of one row across the active [`SampleAux`] SoA planes.
pub struct AuxRowMut<'a> {
    pub z_re: &'a mut [f32],
    pub z_im: &'a mut [f32],
    pub c_re: &'a mut [f32],
    pub c_im: &'a mut [f32],
    pub dist_est: Option<&'a mut [f32]>,
}

impl<'a> AuxRowMut<'a> {
    #[inline(always)]
    pub fn set(&mut self, x: usize, aux: AuxSample) {
        self.z_re[x] = aux.z_re;
        self.z_im[x] = aux.z_im;
        self.c_re[x] = aux.c_re;
        self.c_im[x] = aux.c_im;
        if let Some(ref mut de) = self.dist_est {
            de[x] = aux.dist_est;
        }
    }

    #[inline(always)]
    pub fn copy_span_from_scaled(
        &mut self,
        dst_x: usize,
        src: &SampleAux,
        src_idx: usize,
        len: usize,
        de_scale: f32,
    ) {
        let src_end = src_idx + len;
        let dst_end = dst_x + len;
        self.z_re[dst_x..dst_end].copy_from_slice(&src.z_re[src_idx..src_end]);
        self.z_im[dst_x..dst_end].copy_from_slice(&src.z_im[src_idx..src_end]);
        self.c_re[dst_x..dst_end].copy_from_slice(&src.c_re[src_idx..src_end]);
        self.c_im[dst_x..dst_end].copy_from_slice(&src.c_im[src_idx..src_end]);
        if let Some(ref mut dst_de) = self.dist_est {
            if src.has_dist_est() {
                if (de_scale - 1.0).abs() <= f32::EPSILON {
                    dst_de[dst_x..dst_end].copy_from_slice(&src.dist_est[src_idx..src_end]);
                } else {
                    for (d, &s) in dst_de[dst_x..dst_end]
                        .iter_mut()
                        .zip(src.dist_est[src_idx..src_end].iter())
                    {
                        *d = if s >= 0.0 && s.is_finite() {
                            (s * de_scale).clamp(0.0, 1e6)
                        } else {
                            s
                        };
                    }
                }
            }
        }
    }
}

/// All 12 XaoS exterior coloring modes plus modern analytic `DistanceEst`.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum OutColorMode {
    Iter,
    IterPlusReal,
    IterPlusImag,
    IterPlusRealDivImag,
    IterPlusAll,
    BinaryDecomposition,
    Biomorphs,
    Potential,
    ColorDecomposition,
    #[default]
    Smooth,
    SmoothLog,
    TrueColor,
    DistanceEst,
}

impl OutColorMode {
    pub const ALL: [Self; 13] = [
        Self::Iter,
        Self::IterPlusReal,
        Self::IterPlusImag,
        Self::IterPlusRealDivImag,
        Self::IterPlusAll,
        Self::BinaryDecomposition,
        Self::Biomorphs,
        Self::Potential,
        Self::ColorDecomposition,
        Self::Smooth,
        Self::SmoothLog,
        Self::TrueColor,
        Self::DistanceEst,
    ];

    #[inline]
    pub const fn shortname(self) -> &'static str {
        match self {
            Self::Iter => "iter",
            Self::IterPlusReal => "iter+real",
            Self::IterPlusImag => "iter+imag",
            Self::IterPlusRealDivImag => "iter+real/imag",
            Self::IterPlusAll => "iter+real+imag+real/imag",
            Self::BinaryDecomposition => "binary",
            Self::Biomorphs => "biomorphs",
            Self::Potential => "potential",
            Self::ColorDecomposition => "decomp",
            Self::Smooth => "smooth",
            Self::SmoothLog => "smoothlog",
            Self::TrueColor => "truecolor",
            Self::DistanceEst => "de",
        }
    }

    #[inline]
    pub const fn display_name(self) -> &'static str {
        match self {
            Self::Iter => "Iter",
            Self::IterPlusReal => "Iter + Real",
            Self::IterPlusImag => "Iter + Imag",
            Self::IterPlusRealDivImag => "Iter + Real/Imag",
            Self::IterPlusAll => "Iter + All",
            Self::BinaryDecomposition => "Binary Decomposition",
            Self::Biomorphs => "Biomorphs",
            Self::Potential => "Potential",
            Self::ColorDecomposition => "Color Decomposition",
            Self::Smooth => "Smooth",
            Self::SmoothLog => "Smooth Log",
            Self::TrueColor => "Truecolor",
            Self::DistanceEst => "Distance Estimation",
        }
    }

    pub fn from_shortname(name: &str) -> Option<Self> {
        let lower = name.trim().to_ascii_lowercase();
        Self::ALL
            .iter()
            .copied()
            .find(|m| m.shortname() == lower)
    }

    /// Returns `true` if this mode requires per-pixel final orbit coordinates in [`SampleAux`].
    #[inline(always)]
    pub const fn needs_aux(self) -> bool {
        !matches!(self, Self::Iter | Self::Smooth | Self::SmoothLog)
    }

    #[inline]
    pub fn next(self) -> Self {
        let idx = Self::ALL.iter().position(|&m| m == self).unwrap_or(0);
        Self::ALL[(idx + 1) % Self::ALL.len()]
    }
}

/// All 11 interior coloring modes matching `XaoS/src/engine/formulas.cpp`.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum InColorMode {
    #[default]
    Zero,
    ZMag,
    DecompositionLike,
    RealDivImag,
    AbsDiff,
    CosMag,
    MagCosRealSq,
    SinRealSqMinusImagSq,
    AtanProduct,
    Squares,
    TrueColor,
}

impl InColorMode {
    pub const ALL: [Self; 11] = [
        Self::Zero,
        Self::ZMag,
        Self::DecompositionLike,
        Self::RealDivImag,
        Self::AbsDiff,
        Self::CosMag,
        Self::MagCosRealSq,
        Self::SinRealSqMinusImagSq,
        Self::AtanProduct,
        Self::Squares,
        Self::TrueColor,
    ];

    #[inline]
    pub const fn shortname(self) -> &'static str {
        match self {
            Self::Zero => "zero",
            Self::ZMag => "zmag",
            Self::DecompositionLike => "decomp",
            Self::RealDivImag => "real/imag",
            Self::AbsDiff => "absdiff",
            Self::CosMag => "cosmag",
            Self::MagCosRealSq => "magcosre2",
            Self::SinRealSqMinusImagSq => "sinre2im2",
            Self::AtanProduct => "atanprod",
            Self::Squares => "squares",
            Self::TrueColor => "truecolor",
        }
    }

    #[inline]
    pub const fn display_name(self) -> &'static str {
        match self {
            Self::Zero => "Zero (Solid)",
            Self::ZMag => "zmag",
            Self::DecompositionLike => "Decomposition-like",
            Self::RealDivImag => "Real / Imag",
            Self::AbsDiff => "abs(|c| - |z|)",
            Self::CosMag => "cos(mag)",
            Self::MagCosRealSq => "mag · cos(real²)",
            Self::SinRealSqMinusImagSq => "sin(real² - imag²)",
            Self::AtanProduct => "atan(re · im · cre · cim)",
            Self::Squares => "Squares",
            Self::TrueColor => "Truecolor",
        }
    }

    pub fn from_shortname(name: &str) -> Option<Self> {
        let lower = name.trim().to_ascii_lowercase();
        Self::ALL
            .iter()
            .copied()
            .find(|m| m.shortname() == lower)
    }

    #[inline(always)]
    pub const fn needs_aux(self) -> bool {
        !matches!(self, Self::Zero)
    }

    #[inline]
    pub fn next(self) -> Self {
        let idx = Self::ALL.iter().position(|&m| m == self).unwrap_or(0);
        Self::ALL[(idx + 1) % Self::ALL.len()]
    }
}

/// All 14 XaoS truecolor transfer modes (`tcolorname`, indices `0..=13`).
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum TrueColorMode {
    Black,
    #[default]
    ReImSinReSqAngle,
    SinReSinImSinSq,
    Hsv,
    Hsv2,
    CosAbs,
    AbsSquares,
    ReImReSqImSq,
    AbsProducts,
    AbsDiffCSqr,
    Angles,
    Disabled,
    SimpleRed,
    SimpleBlue,
}

impl TrueColorMode {
    pub const ALL: [Self; 14] = [
        Self::Black,
        Self::ReImSinReSqAngle,
        Self::SinReSinImSinSq,
        Self::Hsv,
        Self::Hsv2,
        Self::CosAbs,
        Self::AbsSquares,
        Self::ReImReSqImSq,
        Self::AbsProducts,
        Self::AbsDiffCSqr,
        Self::Angles,
        Self::Disabled,
        Self::SimpleRed,
        Self::SimpleBlue,
    ];

    #[inline]
    pub const fn index(self) -> usize {
        match self {
            Self::Black => 0,
            Self::ReImSinReSqAngle => 1,
            Self::SinReSinImSinSq => 2,
            Self::Hsv => 3,
            Self::Hsv2 => 4,
            Self::CosAbs => 5,
            Self::AbsSquares => 6,
            Self::ReImReSqImSq => 7,
            Self::AbsProducts => 8,
            Self::AbsDiffCSqr => 9,
            Self::Angles => 10,
            Self::Disabled => 11,
            Self::SimpleRed => 12,
            Self::SimpleBlue => 13,
        }
    }

    #[inline]
    pub const fn from_index(idx: usize) -> Option<Self> {
        if idx < Self::ALL.len() {
            Some(Self::ALL[idx])
        } else {
            None
        }
    }

    #[inline]
    pub const fn display_name(self) -> &'static str {
        match self {
            Self::Black => "Black",
            Self::ReImSinReSqAngle => "re·im / sin(re²) / angle",
            Self::SinReSinImSinSq => "sin(re) / sin(im) / sin(|z|²)",
            Self::Hsv => "HSV",
            Self::Hsv2 => "HSV 2",
            Self::CosAbs => "cos(|z|)",
            Self::AbsSquares => "Squares (re·im, re², im²)",
            Self::ReImReSqImSq => "|z|² - |c|²",
            Self::AbsProducts => "|z·c| Products",
            Self::AbsDiffCSqr => "|z² - |c|²|",
            Self::Angles => "Angles",
            Self::Disabled => "Disabled (Palette)",
            Self::SimpleRed => "Simple Red",
            Self::SimpleBlue => "Simple Blue",
        }
    }

    #[inline]
    pub fn next(self) -> Self {
        Self::ALL[(self.index() + 1) % Self::ALL.len()]
    }
}

/// Complete active coloring specification controlling exterior, interior, truecolor,
/// and optional analytic Distance Estimation (DE) shading.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct ColoringSpec {
    pub out_mode: OutColorMode,
    pub in_mode: InColorMode,
    pub out_tcolor: TrueColorMode,
    pub in_tcolor: TrueColorMode,
    /// When enabled, multiplies exterior colors by an anti-aliased DE filament edge falloff.
    pub de_shading: bool,
}

impl Default for ColoringSpec {
    fn default() -> Self {
        Self {
            out_mode: OutColorMode::Smooth,
            in_mode: InColorMode::Zero,
            out_tcolor: TrueColorMode::ReImSinReSqAngle,
            in_tcolor: TrueColorMode::ReImSinReSqAngle,
            de_shading: false,
        }
    }
}

impl ColoringSpec {
    /// Legacy discrete iteration coloring (used as `ZoomEngine`'s default so existing
    /// fast-path tests preserve `smooth_coloring() == false`).
    #[inline]
    pub const fn legacy_iter() -> Self {
        Self {
            out_mode: OutColorMode::Iter,
            in_mode: InColorMode::Zero,
            out_tcolor: TrueColorMode::ReImSinReSqAngle,
            in_tcolor: TrueColorMode::ReImSinReSqAngle,
            de_shading: false,
        }
    }

    /// Returns `true` when analytic Distance Estimation (`SampleAux::dist_est`) is required.
    #[inline(always)]
    pub const fn needs_dist_est(&self) -> bool {
        matches!(self.out_mode, OutColorMode::DistanceEst) || self.de_shading
    }

    /// Returns `true` when either exterior or interior coloring requires [`SampleAux`].
    #[inline(always)]
    pub const fn needs_aux(&self) -> bool {
        self.out_mode.needs_aux() || self.in_mode.needs_aux() || self.needs_dist_est()
    }

    /// Returns `true` when periodicity and cardioid/bulb shortcuts must be disabled so
    /// interior points retain their true final orbit coordinates.
    #[inline(always)]
    pub const fn disables_periodicity(&self) -> bool {
        self.in_mode.needs_aux()
    }

    /// Returns `true` when the fast zero-aux path (`Iter` / `Smooth` + `Zero`, no DE) applies.
    #[inline(always)]
    pub const fn is_fast_path(&self) -> bool {
        !self.needs_aux() && matches!(self.out_mode, OutColorMode::Iter | OutColorMode::Smooth)
    }
}

#[inline(always)]
fn safe_div(num: f64, den: f64) -> f64 {
    if den.is_finite() && den.abs() > 1e-12 {
        (num / den).clamp(-1e6, 1e6)
    } else {
        0.0
    }
}

#[inline(always)]
fn finite_to_i32(v: f64) -> i32 {
    if v.is_finite() {
        v.clamp(i32::MIN as f64 + 1.0, i32::MAX as f64 - 1.0) as i32
    } else {
        0
    }
}

#[inline(always)]
fn finite_sin(v: f64) -> f64 {
    if v.is_finite() {
        v.sin()
    } else {
        0.0
    }
}

#[inline(always)]
fn finite_cos(v: f64) -> f64 {
    if v.is_finite() {
        v.cos()
    } else {
        0.0
    }
}

#[inline(always)]
fn hsv_to_rgb_i32(h: i32, s: i32, v: i32) -> (i32, i32, i32) {
    let s = s.clamp(0, 256);
    let v = v.clamp(0, 255);
    if s == 0 {
        return (v, v, v);
    }
    let h = h.rem_euclid(256);
    let hue = h * 6;
    let f = hue & 255;
    let p = v * (256 - s) / 256;
    let q = (v * (256 - (s * f) / 256)) >> 8;
    let t = (v * (256 * 256 - s * (256 - f))) >> 16;

    match hue / 256 {
        0 => (v, t, p),
        1 => (q, v, p),
        2 => (p, v, t),
        3 => (p, q, v),
        4 => (t, p, v),
        _ => (v, p, q),
    }
}

#[inline(always)]
pub fn palette_continuous(palette: &TrueColorPalette, pos: f32, wrapped_phase: f32) -> TrueColor {
    if !pos.is_finite() {
        return palette.exterior(0);
    }
    let cycle_f = palette.cycle_len() as f32;
    let shifted = if palette.is_stepped() {
        pos.floor() + wrapped_phase.floor()
    } else {
        pos + wrapped_phase
    };
    palette.blend_wrapped(shifted.rem_euclid(cycle_f))
}

#[inline(always)]
fn palette_discrete(palette: &TrueColorPalette, idx: i64, wrapped_phase: f32) -> TrueColor {
    let cycle = palette.cycle_len() as i64;
    let wrapped_idx = idx.rem_euclid(cycle) as u32;
    if wrapped_phase == 0.0 {
        palette.exterior(wrapped_idx)
    } else {
        palette_continuous(palette, wrapped_idx as f32, wrapped_phase)
    }
}

/// Evaluates XaoS's 14 `truecolor_output` modes.
///
/// Note: XaoS's original `truecolor_output` intentionally swapped its local `r` and `b`
/// variables when packing RGB. We preserve the visual output so `SimpleRed` produces
/// `(255, 50, 50)` and `SimpleBlue` produces `(0, 0, 255)`.
fn eval_truecolor(
    mode: TrueColorMode,
    aux: AuxSample,
    inset: bool,
    fallback: TrueColor,
) -> TrueColor {
    if mode == TrueColorMode::Disabled {
        return fallback;
    }

    let zre = aux.z_re as f64;
    let zim = aux.z_im as f64;
    let pre = aux.c_re as f64;
    let pim = aux.c_im as f64;

    let (mut r, mut g, mut b, mut w) = (0_i32, 0_i32, 0_i32, 0_i32);

    match mode {
        TrueColorMode::Black => {}
        TrueColorMode::ReImSinReSqAngle => {
            b = finite_to_i32((finite_sin(zre.atan2(zim) * 20.0) + 1.0) * 127.0);
            w = finite_to_i32(finite_sin(safe_div(zim, zre)) * 127.0);
            r = finite_to_i32(zre * zim);
            g = finite_to_i32((finite_sin((zre * zre) * 0.5) + 1.0) * 127.0);
        }
        TrueColorMode::SinReSinImSinSq => {
            let (s_lin, s_sq) = if inset { (50.0, 50.0) } else { (2.0, 0.5) };
            r = finite_to_i32((finite_sin(zre * s_lin) + 1.0) * 127.0);
            g = finite_to_i32((finite_sin(zim * s_lin) + 1.0) * 127.0);
            b = finite_to_i32((finite_sin((zim * zim + zre * zre) * s_sq) + 1.0) * 127.0);
            w = finite_to_i32(finite_sin(safe_div(zim, zre)) * 127.0);
        }
        TrueColorMode::Hsv => {
            let freq = if inset { 50.0 } else { 1.0 };
            let (hr, hg, hb) = hsv_to_rgb_i32(
                finite_to_i32(zre.atan2(zim) * 256.0 / core::f64::consts::PI),
                finite_to_i32((finite_sin(zre * freq) + 1.0) * 128.0),
                finite_to_i32((finite_sin(zim * freq) + 1.0) * 128.0),
            );
            r = hr;
            g = hg;
            b = hb;
        }
        TrueColorMode::Hsv2 => {
            let (f1, f2) = if inset { (0.1, 10.0) } else { (0.01, 0.3) };
            let (hr, hg, hb) = hsv_to_rgb_i32(
                finite_to_i32(finite_sin((zre * zre + zim * zim) * f1) * 256.0),
                finite_to_i32(finite_sin(zre.atan2(zim) * 10.0) * 128.0 + 128.0),
                finite_to_i32(finite_sin((zre + zim) * f2) * 65.0 + 128.0),
            );
            r = hr;
            g = hg;
            b = hb;
        }
        TrueColorMode::CosAbs => {
            let freq = if inset { 10.0 } else { 1.0 };
            r = finite_to_i32(finite_cos((zre * zre).abs() * freq) * 128.0) + 128;
            g = finite_to_i32(finite_cos((zre * zim).abs() * freq) * 128.0) + 128;
            b = finite_to_i32(finite_cos((zim * zim + zre * zre).abs() * freq) * 128.0) + 128;
        }
        TrueColorMode::AbsSquares => {
            let scale = if inset { 256.0 } else { 64.0 };
            r = finite_to_i32(zre * zim * scale);
            g = finite_to_i32(zre * zre * scale);
            b = finite_to_i32(zim * zim * scale);
        }
        TrueColorMode::ReImReSqImSq => {
            let scale = if inset { 256.0 } else { 16.0 };
            let c2 = pre * pre + pim * pim;
            r = finite_to_i32((zre * zre + zim * zim - c2) * scale);
            g = finite_to_i32((zre * zre * 2.0 - c2) * scale);
            b = finite_to_i32((zim * zim * 2.0 - c2) * scale);
        }
        TrueColorMode::AbsProducts => {
            let scale = if inset { 256.0 } else { 64.0 };
            r = finite_to_i32((zim * pim).abs() * scale);
            g = finite_to_i32((zre * pre).abs() * scale);
            b = finite_to_i32((zre * pim).abs() * scale);
        }
        TrueColorMode::AbsDiffCSqr => {
            let scale = if inset { 256.0 } else { 64.0 };
            let c2 = pre * pre + pim * pim;
            r = finite_to_i32((zre * zim - c2).abs() * scale);
            g = finite_to_i32((zre * zre - c2).abs() * scale);
            b = finite_to_i32((zim * zim - c2).abs() * scale);
        }
        TrueColorMode::Angles => {
            let a1 = finite_to_i32(zre.atan2(zim) * 128.0 / core::f64::consts::PI) + 128;
            let a2 = finite_to_i32(zim.atan2(zre) * 128.0 / core::f64::consts::PI) + 128;
            r = a1;
            g = a1;
            b = a2;
        }
        TrueColorMode::Disabled => return fallback,
        TrueColorMode::SimpleRed => {
            b = 255;
            g = 0;
            r = 0;
            w = 50;
        }
        TrueColorMode::SimpleBlue => {
            r = 255;
            g = 0;
            b = 0;
            w = 0;
        }
    }

    // Apply XaoS's historical r <-> b swap so visual colors match XaoS directly.
    let out_r = b.saturating_add(w).clamp(0, 255) as u8;
    let out_g = g.saturating_add(w).clamp(0, 255) as u8;
    let out_b = r.saturating_add(w).clamp(0, 255) as u8;
    pack_rgb(out_r, out_g, out_b)
}

/// Palette position of an inside point, in entries. It can be negative or beyond the last entry.
#[inline(always)]
fn interior_position(mode: InColorMode, a: AuxSample, max_iterations: u32) -> f64 {
    let zre = a.z_re as f64;
    let zim = a.z_im as f64;
    let pre = a.c_re as f64;
    let pim = a.c_im as f64;
    let z2 = zre * zre + zim * zim;
    match mode {
        InColorMode::Zero | InColorMode::TrueColor => 0.0,
        InColorMode::ZMag => {
            z2 * (max_iterations >> 1) as f64 + 1.0
        }
        InColorMode::DecompositionLike => {
            (zre.atan2(zim) / TAU + 0.75) * (20_000.0 / 256.0)
        }
        InColorMode::RealDivImag => {
            100.0 / 256.0 + safe_div(zre, zim) * 10.0
        }
        InColorMode::AbsDiff => {
            // XaoS overwrites the real part of `c` with |c_im| by mistake, and keeps the sign of
            // the imaginary part. Its pictures depend on that, so this does the same.
            let diff = (pim.abs() - zre.abs()).abs() + (pim - zim.abs()).abs();
            (max_iterations as f64 / 256.0) + diff * 64.0
        }
        InColorMode::CosMag => {
            let prod = zre * zim * pre * pim;
            let bucket = finite_to_i32(z2 * 10.0);
            if bucket & 1 != 0 {
                finite_cos(prod) * 256.0
            } else {
                finite_sin(prod) * 256.0
            }
        }
        InColorMode::MagCosRealSq => {
            z2 * finite_cos(zre * zre) * 256.0
        }
        InColorMode::SinRealSqMinusImagSq => {
            finite_sin(zre * zre - zim * zim) * 256.0
        }
        InColorMode::AtanProduct => {
            let prod = zre * zim * pre * pim;
            if prod.is_finite() {
                prod.atan() * 64.0
            } else {
                0.0
            }
        }
        InColorMode::Squares => {
            let sx = finite_to_i32(zre * 40.0).unsigned_abs() & 1;
            let sy = finite_to_i32(zim * 40.0).unsigned_abs() & 1;
            let angle = if (sx ^ sy) != 0 {
                zre.atan2(zim)
            } else {
                zim.atan2(zre)
            };
            (angle / TAU + 0.75) * (20_000.0 / 256.0)
        }
    }
}

/// What the `iter+...` modes add to the iteration count.
#[inline(always)]
fn orbit_term(mode: OutColorMode, a: AuxSample) -> f64 {
    let zre = a.z_re as f64;
    let zim = a.z_im as f64;
    match mode {
        OutColorMode::IterPlusReal => zre,
        OutColorMode::IterPlusImag => zim,
        OutColorMode::IterPlusRealDivImag => safe_div(zre, zim),
        OutColorMode::IterPlusAll => zre + zim + safe_div(zre, zim),
        _ => 0.0,
    }
}

/// Palette position of the `potential` mode, `sqrt(ln|z|^2 / iter) * 16`.
///
/// XaoS converts it to an integer in 1/256 of an entry. A point that escapes at once divides by
/// zero, which becomes the largest integer, and the root of a negative number becomes 0. That is
/// what the original does on ARM processors such as Apple's. x86 converts these differently.
#[inline(always)]
fn potential_position(a: AuxSample, iter: u32) -> f64 {
    let z2 = a.z_re as f64 * a.z_re as f64 + a.z_im as f64 * a.z_im as f64;
    let fixed = (z2.ln() / (iter as f64 * 256.0)).sqrt() * 65_536.0;
    if fixed.is_nan() {
        0.0
    } else {
        fixed.min(i32::MAX as f64) / 256.0
    }
}

#[inline(always)]
fn decomposition_position(a: AuxSample) -> f64 {
    ((a.z_re as f64).atan2(a.z_im as f64) / TAU + 0.75) * (20_000.0 / 256.0)
}

/// Matches XaoS 4.x `SMOOTHOUTPUT`: `log(iter) * (size - 1) / log(maxiter * 256) + 1`, with both
/// counts in 1/256, then `>> 8`, so a palette of 65,533 entries spans about 256 of them.
#[inline(always)]
fn xaos_smooth_log_position(raw: f64, max_iterations: f64, cycle: f64) -> f64 {
    let raw_fp = (raw * 256.0).max(1.0);
    let max_fp = (max_iterations * 256.0).max(2.0);
    (raw_fp.ln() * cycle / max_fp.ln() + 1.0) / 256.0
}

/// The palette entry XaoS draws a point with, for filters that work on entries, not on colors.
///
/// 0 is the inside color. Entries `1..=cycle` are the outside colors before color cycling. A
/// filter chooses `cycle` to get the entry of a palette with that size. `xaos_log` is the scale of
/// the `smooth log` mode, see [`TrueColorPalette::uses_xaos_65k_scaling`].
#[inline]
pub fn palette_entry(
    sample: FractalSample,
    aux: Option<AuxSample>,
    coloring: &ColoringSpec,
    max_iterations: u32,
    cycle: u32,
    xaos_log: bool,
) -> u32 {
    palette_position(sample, aux, coloring, max_iterations, cycle, xaos_log) as u32
}

/// Like [`palette_entry`], with the distance to the next entry as the fraction.
#[inline]
pub fn palette_position(
    sample: FractalSample,
    aux: Option<AuxSample>,
    coloring: &ColoringSpec,
    max_iterations: u32,
    cycle: u32,
    xaos_log: bool,
) -> f64 {
    let cycle = cycle.max(1);
    let a = aux.unwrap_or_default();
    let wrap = |pos: f64| {
        if pos.is_finite() {
            let wrapped = pos.rem_euclid(cycle as f64);
            // Rounding can make a tiny negative number equal to `cycle`.
            1.0 + if wrapped < cycle as f64 { wrapped } else { 0.0 }
        } else {
            1.0
        }
    };
    if sample.is_interior() {
        return match coloring.in_mode {
            InColorMode::Zero => 0.0,
            // True color has no entries. XaoS uses 1 for the inside and 0 for the outside.
            InColorMode::TrueColor => 1.0,
            mode => wrap(interior_position(mode, a, max_iterations)),
        };
    }
    let iter = sample.iter;
    let reflected = max_iterations as f64 - iter as f64;
    match coloring.out_mode {
        OutColorMode::Iter | OutColorMode::DistanceEst => (1 + iter % cycle) as f64,
        OutColorMode::Smooth => wrap(iter as f64 + sample.smooth_frac as f64),
        OutColorMode::SmoothLog => {
            let raw = (iter as f64 + sample.smooth_frac as f64).max(0.0);
            let max_it = max_iterations.max(1) as f64;
            wrap(if xaos_log {
                xaos_smooth_log_position(raw, max_it, cycle as f64)
            } else {
                (raw + 1.0).ln() * cycle as f64 / (max_it + 1.0).ln().max(1e-6)
            })
        }
        OutColorMode::BinaryDecomposition if a.z_im > 0.0 => wrap(reflected),
        OutColorMode::Biomorphs if a.z_im.abs() < 2.0 || a.z_re.abs() < 2.0 => wrap(reflected),
        OutColorMode::BinaryDecomposition | OutColorMode::Biomorphs => (1 + iter % cycle) as f64,
        OutColorMode::Potential => wrap(potential_position(a, iter)),
        OutColorMode::ColorDecomposition => wrap(decomposition_position(a)),
        OutColorMode::TrueColor => 0.0,
        mode => {
            let term = orbit_term(mode, a);
            wrap(iter as f64 + if term.is_finite() { term } else { 0.0 })
        }
    }
}

/// Maps a single [`FractalSample`] (and optional [`AuxSample`]) to packed RGB under `coloring`.
pub fn color_sample(
    palette: &TrueColorPalette,
    sample: FractalSample,
    aux: Option<AuxSample>,
    coloring: &ColoringSpec,
    max_iterations: u32,
    wrapped_phase: f32,
) -> TrueColor {
    if sample.is_interior() {
        if coloring.in_mode == InColorMode::Zero {
            return palette.interior();
        }
        let a = aux.unwrap_or_default();
        if coloring.in_mode == InColorMode::TrueColor {
            return eval_truecolor(coloring.in_tcolor, a, true, palette.interior());
        }
        let pos = interior_position(coloring.in_mode, a, max_iterations);
        return palette_continuous(palette, pos as f32, wrapped_phase);
    }

    // Exterior sample
    let iter = sample.iter;
    let base_rgb = match coloring.out_mode {
        OutColorMode::DistanceEst => {
            let a = aux.unwrap_or_default();
            if a.dist_est >= 0.0 && a.dist_est.is_finite() {
                let shade = ((a.dist_est * 0.75).clamp(0.0, 1.0).powf(0.45) * 255.0).round() as u8;
                return pack_rgb(shade, shade, shade);
            }
            palette.color_of_prewrapped(sample, true, wrapped_phase)
        }
        OutColorMode::Iter => palette_discrete(palette, iter as i64, wrapped_phase),
        OutColorMode::Smooth => palette.color_of_prewrapped(sample, true, wrapped_phase),
        OutColorMode::SmoothLog => {
            let max_it = max_iterations.max(1) as f64;
            let raw = (iter as f64 + sample.smooth_frac as f64).max(0.0);
            let cycle = palette.cycle_len() as f64;
            let pos = if palette.uses_xaos_65k_scaling() {
                xaos_smooth_log_position(raw, max_it, cycle) as f32
            } else {
                let denom = (max_it + 1.0).ln().max(1e-6);
                ((raw + 1.0).ln() * cycle / denom) as f32
            };
            palette_continuous(palette, pos, wrapped_phase)
        }
        OutColorMode::IterPlusReal
        | OutColorMode::IterPlusImag
        | OutColorMode::IterPlusRealDivImag
        | OutColorMode::IterPlusAll => {
            let cycle = palette.cycle_len() as f64;
            let term = orbit_term(coloring.out_mode, aux.unwrap_or_default());
            let pos = if term.is_finite() {
                (palette.fast_mod_cycle(iter) as f64 + term).rem_euclid(cycle) as f32
            } else {
                palette.fast_mod_cycle(iter) as f32
            };
            palette_continuous(palette, pos, wrapped_phase)
        }
        OutColorMode::BinaryDecomposition => {
            let a = aux.unwrap_or_default();
            let idx = if a.z_im > 0.0 {
                max_iterations as i64 - iter as i64
            } else {
                iter as i64
            };
            palette_discrete(palette, idx, wrapped_phase)
        }
        OutColorMode::Biomorphs => {
            let a = aux.unwrap_or_default();
            let idx = if a.z_im.abs() < 2.0 || a.z_re.abs() < 2.0 {
                max_iterations as i64 - iter as i64
            } else {
                iter as i64
            };
            palette_discrete(palette, idx, wrapped_phase)
        }
        OutColorMode::Potential => {
            let a = aux.unwrap_or_default();
            let pos = potential_position(a, iter).rem_euclid(palette.cycle_len() as f64);
            palette_continuous(palette, pos as f32, wrapped_phase)
        }
        OutColorMode::ColorDecomposition => {
            let a = aux.unwrap_or_default();
            let pos = decomposition_position(a);
            palette_continuous(palette, pos as f32, wrapped_phase)
        }
        OutColorMode::TrueColor => {
            let a = aux.unwrap_or_default();
            let fallback = palette.color_of_prewrapped(sample, true, wrapped_phase);
            eval_truecolor(coloring.out_tcolor, a, false, fallback)
        }
    };

    if coloring.de_shading {
        if let Some(a) = aux {
            if a.dist_est >= 0.0 && a.dist_est.is_finite() {
                let edge = 0.12 + 0.88 * (a.dist_est * 0.65).clamp(0.0, 1.0).powf(0.45);
                let r = (((base_rgb >> 16) & 0xFF) as f32 * edge).round().clamp(0.0, 255.0) as u8;
                let g = (((base_rgb >> 8) & 0xFF) as f32 * edge).round().clamp(0.0, 255.0) as u8;
                let b = ((base_rgb & 0xFF) as f32 * edge).round().clamp(0.0, 255.0) as u8;
                return pack_rgb(r, g, b);
            }
        }
    }
    base_rgb
}
