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

//! Complex arithmetic and functions for user formulas.
//!
//! This is the only definition of each operation. The interpreter, constant folding and
//! any native code generator must produce exactly these results, so don't reorder the
//! arithmetic for speed in one place only.

use core::f64::consts::{FRAC_PI_2, LN_10, LN_2, TAU};

#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct Complex {
    pub re: f64,
    pub im: f64,
}

impl Complex {
    pub const ZERO: Self = Self::new(0.0, 0.0);
    pub const ONE: Self = Self::new(1.0, 0.0);

    #[inline(always)]
    pub const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline(always)]
    pub const fn real(re: f64) -> Self {
        Self { re, im: 0.0 }
    }

    #[inline(always)]
    pub fn norm_sqr(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline(always)]
    fn is_zero(self) -> bool {
        self.re == 0.0 && self.im == 0.0
    }

    #[inline(always)]
    fn scale(self, k: f64) -> Self {
        Self::new(self.re * k, self.im * k)
    }

    #[inline(always)]
    pub(super) fn add(self, b: Self) -> Self {
        Self::new(self.re + b.re, self.im + b.im)
    }

    #[inline(always)]
    pub(super) fn sub(self, b: Self) -> Self {
        Self::new(self.re - b.re, self.im - b.im)
    }

    #[inline(always)]
    pub(super) fn neg(self) -> Self {
        Self::new(-self.re, -self.im)
    }

    #[inline(always)]
    pub(super) fn mul(self, b: Self) -> Self {
        Self::new(
            self.re * b.re - self.im * b.im,
            self.re * b.im + self.im * b.re,
        )
    }

    /// `k * self`, where the other factor is known to be real.
    #[inline(always)]
    pub(super) fn mul_real(self, k: Self) -> Self {
        self.scale(k.re)
    }

    #[inline(always)]
    pub(super) fn square(self) -> Self {
        let cross = self.re * self.im;
        Self::new(self.re * self.re - self.im * self.im, cross + cross)
    }

    /// `self + i*k`, where `k` is known to be real. The product with zero gives the same
    /// signed zeros and `NaN`s as [`Self::mul_real`] and [`Self::add`].
    #[inline(always)]
    pub(super) fn add_times_i(self, k: Self) -> Self {
        Self::new(self.re + 0.0 * k.re, self.im + k.re)
    }

    /// Division scaled by the larger part of `b`, so that `|b|²` cannot overflow.
    #[inline(always)]
    pub(super) fn div(self, b: Self) -> Self {
        let (abs_re, abs_im) = (b.re.abs(), b.im.abs());
        let scale = 1.0 / if abs_re > abs_im { abs_re } else { abs_im };
        let (br, bi) = (b.re * scale, b.im * scale);
        let k = scale / (br * br + bi * bi);
        Self::new(
            (self.re * br + self.im * bi) * k,
            (self.im * br - self.re * bi) * k,
        )
    }

    #[inline(always)]
    pub(super) fn div_real(self, k: Self) -> Self {
        Self::new(self.re / k.re, self.im / k.re)
    }

    /// `1 / self`, but zero for zero. XaoS defines every nonzero power of zero as zero.
    #[inline(always)]
    pub(super) fn power_reciprocal(self) -> Self {
        let r = Self::ONE.div(self);
        if self.is_zero() {
            Self::ZERO
        } else {
            r
        }
    }

    #[inline(always)]
    pub(super) fn modulus(self) -> f64 {
        self.norm_sqr().sqrt()
    }

    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }

    fn polar(radius: f64, angle: f64) -> Self {
        Self::new(radius * angle.cos(), radius * angle.sin())
    }

    pub(super) fn exp(self) -> Self {
        Self::polar(self.re.exp(), self.im)
    }

    pub(super) fn ln(self) -> Self {
        Self::new(self.re.hypot(self.im).ln(), self.arg())
    }

    pub(super) fn pow(self, b: Self) -> Self {
        if self.is_zero() {
            return if b.is_zero() { Self::ONE } else { Self::ZERO };
        }
        if b == Self::ONE {
            return self;
        }
        let log = self.ln();
        Self::polar(
            (log.re * b.re - b.im * log.im).exp(),
            log.im * b.re + b.im * log.re,
        )
    }

    /// Principal square root. Negative real numbers have a positive imaginary root.
    pub(super) fn sqrt(self) -> Self {
        if self.is_zero() {
            return Self::ZERO;
        }
        let w = ((self.re.abs() + self.re.hypot(self.im)) * 0.5).sqrt();
        if self.re >= 0.0 {
            Self::new(w, self.im / (2.0 * w))
        } else {
            let im = if self.im >= 0.0 { w } else { -w };
            Self::new(self.im / (2.0 * im), im)
        }
    }

    /// The `k`-th of the `n` roots of `self`. Both counts are truncated to integers.
    pub(super) fn nth_root(self, n: Self, k: Self) -> Self {
        let (n, k) = (n.re.trunc(), k.re.trunc());
        Self::polar(
            self.re.hypot(self.im).powf(1.0 / n),
            (self.arg() + TAU * k) / n,
        )
    }

    pub(super) fn sin(self) -> Self {
        Self::new(
            self.re.sin() * self.im.cosh(),
            self.re.cos() * self.im.sinh(),
        )
    }

    pub(super) fn cos(self) -> Self {
        Self::new(
            self.re.cos() * self.im.cosh(),
            -(self.re.sin() * self.im.sinh()),
        )
    }

    pub(super) fn sinh(self) -> Self {
        Self::new(
            self.re.sinh() * self.im.cos(),
            self.re.cosh() * self.im.sin(),
        )
    }

    pub(super) fn cosh(self) -> Self {
        Self::new(
            self.re.cosh() * self.im.cos(),
            self.re.sinh() * self.im.sin(),
        )
    }

    /// Beyond this imaginary part, tangent and cotangent equal ±i to full precision, and
    /// the hyperbolic functions would eventually overflow.
    const TAN_LIMIT: f64 = 300.0;

    pub(super) fn tan(self) -> Self {
        if self.im.abs() > Self::TAN_LIMIT {
            return Self::new(0.0, self.im.signum());
        }
        let (s, c, sh) = (self.re.sin(), self.re.cos(), self.im.sinh());
        let d = c * c + sh * sh;
        Self::new(s * c / d, sh * self.im.cosh() / d)
    }

    pub(super) fn cot(self) -> Self {
        if self.im.abs() > Self::TAN_LIMIT {
            return Self::new(0.0, -self.im.signum());
        }
        let (s, c, sh) = (self.re.sin(), self.re.cos(), self.im.sinh());
        let d = s * s + sh * sh;
        Self::new(s * c / d, -sh * self.im.cosh() / d)
    }

    pub(super) fn tanh(self) -> Self {
        let t = Self::new(-self.im, self.re).tan();
        Self::new(t.im, -t.re)
    }

    pub(super) fn coth(self) -> Self {
        let t = Self::new(-self.im, self.re).cot();
        Self::new(-t.im, t.re)
    }

    // The inverse functions use Kahan's formulas, which stay accurate near the branch
    // points at ±1.

    pub(super) fn asin(self) -> Self {
        let a = Self::ONE.sub(self).sqrt();
        let b = Self::ONE.add(self).sqrt();
        Self::new(
            self.re.atan2(a.re * b.re - a.im * b.im),
            (a.re * b.im - a.im * b.re).asinh(),
        )
    }

    pub(super) fn acos(self) -> Self {
        let a = Self::ONE.sub(self).sqrt();
        let b = Self::ONE.add(self).sqrt();
        Self::new(2.0 * a.re.atan2(b.re), (b.re * a.im - b.im * a.re).asinh())
    }

    pub(super) fn atan(self) -> Self {
        let (x, y) = (self.re, self.im);
        let below = y - 1.0;
        Self::new(
            0.5 * (2.0 * x).atan2((1.0 - y) * (1.0 + y) - x * x),
            0.25 * (4.0 * y / (x * x + below * below)).ln_1p(),
        )
    }

    pub(super) fn acot(self) -> Self {
        if self.is_zero() {
            return Self::real(FRAC_PI_2);
        }
        Self::ONE.div(self).atan()
    }

    pub(super) fn log2(self) -> Self {
        self.ln().div_real(Self::real(LN_2))
    }

    pub(super) fn log10(self) -> Self {
        self.ln().div_real(Self::real(LN_10))
    }
}

/// Repeatable stand-in for a random number in `[0, 1)`, derived from the orbit's
/// starting values, the step and the call site.
pub(super) fn random(seed: u64, start: Complex, c: Complex, step: u32) -> f64 {
    let mut h = seed;
    for v in [start.re, start.im, c.re, c.im, f64::from(step)] {
        h = mix(h ^ v.to_bits());
    }
    (h >> 11) as f64 / (1u64 << 53) as f64
}

/// The SplitMix64 output function.
pub(super) fn mix(v: u64) -> u64 {
    let v = v.wrapping_add(0x9E37_79B9_7F4A_7C15);
    let v = (v ^ (v >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    let v = (v ^ (v >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    v ^ (v >> 31)
}
