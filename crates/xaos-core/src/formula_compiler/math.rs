// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Inspired by sffe, the XaoS formula parser by Mateusz Malczak:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/sffe/sffe_cmplx_gsl.cpp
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
//! arithmetic for speed in one place only. The browser build uses its own faster versions
//! of most functions, which agree with the others to about 15 digits.

use core::f64::consts::{FRAC_PI_2, LN_10, LN_2, TAU};

use super::ir::Function;
use super::real::{self, Mask, Reals};
use super::vm::Lanes;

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
    pub(crate) fn add(self, b: Self) -> Self {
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
    pub(crate) fn mul(self, b: Self) -> Self {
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

    pub(super) fn pow(self, b: Self) -> Self {
        pow(Lanes::<1>::splat(self), Lanes::splat(b)).get(0)
    }

    fn system_exp(self) -> Self {
        Self::polar(self.re.exp(), self.im)
    }

    fn system_ln(self) -> Self {
        Self::new(self.re.hypot(self.im).ln(), self.arg())
    }

    fn system_pow(self, b: Self) -> Self {
        if self.is_zero() {
            return if b.is_zero() { Self::ONE } else { Self::ZERO };
        }
        if b == Self::ONE {
            return self;
        }
        let log = self.system_ln();
        Self::polar(
            (log.re * b.re - b.im * log.im).exp(),
            log.im * b.re + b.im * log.re,
        )
    }

    fn system_sqrt(self) -> Self {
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

    fn system_sin(self) -> Self {
        Self::new(
            self.re.sin() * self.im.cosh(),
            self.re.cos() * self.im.sinh(),
        )
    }

    fn system_cos(self) -> Self {
        Self::new(
            self.re.cos() * self.im.cosh(),
            -(self.re.sin() * self.im.sinh()),
        )
    }

    fn system_sinh(self) -> Self {
        Self::new(
            self.re.sinh() * self.im.cos(),
            self.re.cosh() * self.im.sin(),
        )
    }

    fn system_cosh(self) -> Self {
        Self::new(
            self.re.cosh() * self.im.cos(),
            self.re.sinh() * self.im.sin(),
        )
    }

    /// Beyond this imaginary part, tangent and cotangent equal ±i to full precision, and
    /// the hyperbolic functions would eventually overflow.
    const TAN_LIMIT: f64 = 300.0;

    fn system_tan(self) -> Self {
        if self.im.abs() > Self::TAN_LIMIT {
            return Self::new(0.0, self.im.signum());
        }
        let (s, c, sh) = (self.re.sin(), self.re.cos(), self.im.sinh());
        let d = c * c + sh * sh;
        Self::new(s * c / d, sh * self.im.cosh() / d)
    }

    fn system_cot(self) -> Self {
        if self.im.abs() > Self::TAN_LIMIT {
            return Self::new(0.0, -self.im.signum());
        }
        let (s, c, sh) = (self.re.sin(), self.re.cos(), self.im.sinh());
        let d = s * s + sh * sh;
        Self::new(s * c / d, -sh * self.im.cosh() / d)
    }

    fn system_tanh(self) -> Self {
        let t = Self::new(-self.im, self.re).system_tan();
        Self::new(t.im, -t.re)
    }

    fn system_coth(self) -> Self {
        let t = Self::new(-self.im, self.re).system_cot();
        Self::new(-t.im, t.re)
    }

    // The inverse functions use Kahan's formulas, which stay accurate near the branch
    // points at ±1.

    pub(super) fn asin(self) -> Self {
        let a = Self::ONE.sub(self).system_sqrt();
        let b = Self::ONE.add(self).system_sqrt();
        Self::new(
            self.re.atan2(a.re * b.re - a.im * b.im),
            (a.re * b.im - a.im * b.re).asinh(),
        )
    }

    pub(super) fn acos(self) -> Self {
        let a = Self::ONE.sub(self).system_sqrt();
        let b = Self::ONE.add(self).system_sqrt();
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

    fn system_log2(self) -> Self {
        self.system_ln().div_real(Self::real(LN_2))
    }

    fn system_log10(self) -> Self {
        self.system_ln().div_real(Self::real(LN_10))
    }
}

/// Results for ordinary values, and which of them are valid. The others need the `system`
/// function.
type Fast<const L: usize> = (Lanes<L>, Mask<L>);

/// Fast versions of the functions, for all lanes at once.
impl<const L: usize> Lanes<L> {
    #[inline(always)]
    fn parts(self) -> (Reals<L>, Reals<L>) {
        (Reals(self.re), Reals(self.im))
    }

    #[inline(always)]
    fn from_parts(re: Reals<L>, im: Reals<L>) -> Self {
        Self { re: re.0, im: im.0 }
    }

    /// The squared modulus, and whether it neither overflowed nor lost digits.
    #[inline(always)]
    fn checked_norm(self) -> (Reals<L>, Mask<L>) {
        let (x, y) = self.parts();
        let norm = x * x + y * y;
        let valid = Reals::splat(1e-290).less(norm).and(norm.at_most(1e290));
        (norm, valid)
    }

    #[inline(always)]
    fn fast_polar(log_radius: Reals<L>, angle: Reals<L>) -> Fast<L> {
        let radius = real::exp(log_radius);
        let (sin, cos) = real::sin_cos(angle);
        let valid = log_radius.abs().at_most(real::EXP_LIMIT);
        (
            Self::from_parts(radius * cos, radius * sin),
            valid.and(angle.abs().at_most(real::ANGLE_LIMIT)),
        )
    }

    #[inline(always)]
    fn fast_exp(self) -> Fast<L> {
        let (x, y) = self.parts();
        Self::fast_polar(x, y)
    }

    /// The logarithm divided by `base`, the natural logarithm of the wanted base.
    #[inline(always)]
    fn fast_log(self, base: f64) -> Fast<L> {
        let (x, y) = self.parts();
        let (norm, valid) = self.checked_norm();
        let (re, im) = (real::ln(norm) * 0.5, real::atan2(y, x));
        (Self::from_parts(re / base, im / base), valid)
    }

    #[inline(always)]
    fn fast_pow(self, b: Self) -> Fast<L> {
        let (log, valid) = self.fast_log(1.0);
        let ((log_re, log_im), (re, im)) = (log.parts(), b.parts());
        let (power, in_range) =
            Self::fast_polar(log_re * re - im * log_im, log_im * re + im * log_re);
        // The first power has to be exact.
        let is_one = re.equals(1.0).and(im.equals(0.0));
        (power, valid.and(in_range).and(is_one.not()))
    }

    #[inline(always)]
    fn fast_sqrt(self) -> Fast<L> {
        let (x, y) = self.parts();
        let (norm, valid) = self.checked_norm();
        let long = ((x.abs() + norm.sqrt()) * 0.5).sqrt();
        let short = y.abs() / (long + long);
        let left = x.less(Reals::splat(0.0));
        let (re, im) = (left.select(short, long), left.select(long, short));
        // On the branch cut, a negative zero counts as positive.
        let below = y.less(Reals::splat(0.0));
        (Self::from_parts(re, below.select(-im, im)), valid)
    }

    /// Sine and cosine of `x`, hyperbolic sine and cosine of `y`, and whether they are
    /// valid.
    #[inline(always)]
    fn waves(x: Reals<L>, y: Reals<L>) -> ([Reals<L>; 4], Mask<L>) {
        let ((sin, cos), (sinh, cosh)) = (real::sin_cos(x), real::sinh_cosh(y));
        let valid = x.abs().at_most(real::ANGLE_LIMIT);
        (
            [sin, cos, sinh, cosh],
            valid.and(y.abs().at_most(real::EXP_LIMIT)),
        )
    }

    #[inline(always)]
    fn fast_sin(self) -> Fast<L> {
        let (x, y) = self.parts();
        let ([sin, cos, sinh, cosh], valid) = Self::waves(x, y);
        (Self::from_parts(sin * cosh, cos * sinh), valid)
    }

    #[inline(always)]
    fn fast_cos(self) -> Fast<L> {
        let (x, y) = self.parts();
        let ([sin, cos, sinh, cosh], valid) = Self::waves(x, y);
        (Self::from_parts(cos * cosh, -(sin * sinh)), valid)
    }

    #[inline(always)]
    fn fast_sinh(self) -> Fast<L> {
        let (x, y) = self.parts();
        let ([sin, cos, sinh, cosh], valid) = Self::waves(y, x);
        (Self::from_parts(sinh * cos, cosh * sin), valid)
    }

    #[inline(always)]
    fn fast_cosh(self) -> Fast<L> {
        let (x, y) = self.parts();
        let ([sin, cos, sinh, cosh], valid) = Self::waves(y, x);
        (Self::from_parts(cosh * cos, sinh * sin), valid)
    }

    /// The tangent, or the cotangent if `inverse`.
    #[inline(always)]
    fn fast_tan(x: Reals<L>, y: Reals<L>, inverse: bool) -> ([Reals<L>; 2], Mask<L>) {
        let ([sin, cos, sinh, cosh], valid) = Self::waves(x, y);
        let (long, im) = if inverse { (sin, -sinh) } else { (cos, sinh) };
        let d = long * long + sinh * sinh;
        (
            [sin * cos / d, im * cosh / d],
            valid.and(y.abs().at_most(Complex::TAN_LIMIT)),
        )
    }
}

/// Uses the system function for the lanes where the fast result is not valid.
#[inline(always)]
fn finish<const L: usize>(fast: Fast<L>, system: impl Fn(usize) -> Complex) -> Lanes<L> {
    let (mut out, valid) = fast;
    if !valid.all() {
        for lane in 0..L {
            if !valid.get(lane) {
                out.set(lane, system(lane));
            }
        }
    }
    out
}

/// Whether to use the fast functions. In WebAssembly they take a quarter to two thirds of
/// the time of the bundled library. The system library of an Apple M3 is about as fast by
/// itself, and faster in whole frames, because escaped points cost it little.
pub(super) const USE_FAST_FUNCTIONS: bool = cfg!(target_arch = "wasm32");

#[inline(always)]
pub(super) fn pow<const L: usize>(a: Lanes<L>, b: Lanes<L>) -> Lanes<L> {
    if USE_FAST_FUNCTIONS {
        fast_pow(a, b)
    } else {
        a.zip(b, Complex::system_pow)
    }
}

#[inline(always)]
pub(super) fn call<const L: usize>(function: Function, z: Lanes<L>) -> Lanes<L> {
    if USE_FAST_FUNCTIONS {
        fast_call(function, z)
    } else {
        z.map(|z| system_call(function, z))
    }
}

fn system_call(function: Function, z: Complex) -> Complex {
    match function {
        Function::Exp => z.system_exp(),
        Function::Ln => z.system_ln(),
        Function::Log2 => z.system_log2(),
        Function::Log10 => z.system_log10(),
        Function::Sqrt => z.system_sqrt(),
        Function::Sin => z.system_sin(),
        Function::Cos => z.system_cos(),
        Function::Tan => z.system_tan(),
        Function::Cot => z.system_cot(),
        Function::Sinh => z.system_sinh(),
        Function::Cosh => z.system_cosh(),
        Function::Tanh => z.system_tanh(),
        Function::Coth => z.system_coth(),
        Function::Asin => z.asin(),
        Function::Acos => z.acos(),
        Function::Atan => z.atan(),
        Function::Acot => z.acot(),
    }
}

/// Below this size the series of [`exp_rest`] and [`sin_cos_rests`] are exact to the last
/// digits.
const SERIES_LIMIT: f64 = 1.0 / 64.0;

#[inline(always)]
fn are_small<const L: usize>(w: Lanes<L>) -> bool {
    // Not a number isn't small.
    (0..L).all(|i| w.re[i].abs() < SERIES_LIMIT && w.im[i].abs() < SERIES_LIMIT)
}

/// `1 + k0 w (1 + k1 w (1 + ...))`.
#[inline(always)]
fn series<const L: usize>(w: Lanes<L>, factors: &[f64]) -> Lanes<L> {
    let mut sum = Lanes::splat(Complex::ONE);
    for &k in factors.iter().rev() {
        sum = sum.zip(w, |sum, w| Complex::ONE.add(sum.mul(w).scale(k)));
    }
    sum
}

/// `e^w - 1 - w`, which keeps its digits near zero.
#[inline(always)]
pub(crate) fn exp_rest<const L: usize>(w: Lanes<L>) -> Lanes<L> {
    if !are_small(w) {
        return large_exp_rest(w);
    }
    let sum = series(w, &[1.0 / 3.0, 0.25, 0.2, 1.0 / 6.0, 1.0 / 7.0, 0.125]);
    w.zip(sum, |w, sum| w.square().scale(0.5).mul(sum))
}

/// Each lane gives the same result as on its own.
#[inline(never)]
fn large_exp_rest<const L: usize>(w: Lanes<L>) -> Lanes<L> {
    w.map(|w| {
        if are_small(Lanes::<1>::splat(w)) {
            return exp_rest(Lanes::<1>::splat(w)).get(0);
        }
        // `e^x - 1`, and sine and cosine of `y / 2`.
        let (more, (sin, cos)) = (w.re.exp_m1(), (0.5 * w.im).sin_cos());
        let less = 2.0 * sin * sin;
        Complex::new(
            more - more * less - less - w.re,
            (more + 1.0) * (2.0 * sin * cos) - w.im,
        )
    })
}

/// `sin(w) - w` and `1 - cos(w)`, which keep their digits near zero.
#[inline(always)]
pub(crate) fn sin_cos_rests<const L: usize>(w: Lanes<L>) -> [Lanes<L>; 2] {
    if !are_small(w) {
        return large_sin_cos_rests(w);
    }
    let square = w.map(Complex::square);
    let sin = series(square, &[-1.0 / 20.0, -1.0 / 42.0, -1.0 / 72.0]);
    let cos = series(
        square,
        &[-1.0 / 12.0, -1.0 / 30.0, -1.0 / 56.0, -1.0 / 90.0],
    );
    let cube = w.zip(square, |w, square| w.mul(square).scale(-1.0 / 6.0));
    [
        cube.zip(sin, Complex::mul),
        square.zip(cos, |square, cos| square.scale(0.5).mul(cos)),
    ]
}

#[inline(never)]
fn large_sin_cos_rests<const L: usize>(w: Lanes<L>) -> [Lanes<L>; 2] {
    let mut out = [Lanes::ZERO; 2];
    for lane in 0..L {
        let w = w.get(lane);
        let rests = if are_small(Lanes::<1>::splat(w)) {
            sin_cos_rests(Lanes::<1>::splat(w)).map(|v| v.get(0))
        } else {
            let half = w.scale(0.5);
            let ((sin, cos), sinh) = (half.re.sin_cos(), half.im.sinh());
            let cosh = half.im.cosh();
            let (s, c) = (
                Complex::new(sin * cosh, cos * sinh),
                Complex::new(cos * cosh, -(sin * sinh)),
            );
            [s.mul(c).scale(2.0).sub(w), s.square().scale(2.0)]
        };
        for (out, v) in out.iter_mut().zip(rests) {
            out.set(lane, v);
        }
    }
    out
}

/// Not inlined, so that each interpreter variant shares one copy.
#[inline(never)]
fn fast_pow<const L: usize>(a: Lanes<L>, b: Lanes<L>) -> Lanes<L> {
    finish(a.fast_pow(b), |lane| a.get(lane).system_pow(b.get(lane)))
}

/// Not inlined, so that each interpreter variant shares one copy.
#[inline(never)]
fn fast_call<const L: usize>(function: Function, z: Lanes<L>) -> Lanes<L> {
    let run = |fast: Fast<L>| finish(fast, |lane| system_call(function, z.get(lane)));
    let (x, y) = z.parts();
    match function {
        Function::Exp => run(z.fast_exp()),
        Function::Ln => run(z.fast_log(1.0)),
        Function::Log2 => run(z.fast_log(LN_2)),
        Function::Log10 => run(z.fast_log(LN_10)),
        Function::Sqrt => run(z.fast_sqrt()),
        Function::Sin => run(z.fast_sin()),
        Function::Cos => run(z.fast_cos()),
        Function::Sinh => run(z.fast_sinh()),
        Function::Cosh => run(z.fast_cosh()),
        Function::Tan | Function::Cot => {
            let inverse = function == Function::Cot;
            let ([re, im], valid) = Lanes::fast_tan(x, y, inverse);
            run((Lanes::from_parts(re, im), valid))
        }
        // tanh(z) = -i tan(iz), and coth(z) = i cot(iz).
        Function::Tanh => {
            let ([re, im], valid) = Lanes::fast_tan(-y, x, false);
            run((Lanes::from_parts(im, -re), valid))
        }
        Function::Coth => {
            let ([re, im], valid) = Lanes::fast_tan(-y, x, true);
            run((Lanes::from_parts(-im, re), valid))
        }
        Function::Asin | Function::Acos | Function::Atan | Function::Acot => {
            z.map(|z| system_call(function, z))
        }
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

#[cfg(test)]
mod tests {
    use super::*;

    const FUNCTIONS: [Function; 17] = [
        Function::Exp,
        Function::Ln,
        Function::Log2,
        Function::Log10,
        Function::Sqrt,
        Function::Sin,
        Function::Cos,
        Function::Tan,
        Function::Cot,
        Function::Sinh,
        Function::Cosh,
        Function::Tanh,
        Function::Coth,
        Function::Asin,
        Function::Acos,
        Function::Atan,
        Function::Acot,
    ];

    #[test]
    fn small_differences_of_functions_keep_their_digits() {
        // The whole series, which is accurate up to about 1.
        let sum = |w: Complex, first: u32, every: usize, signs: bool| {
            let mut term = Complex::ONE;
            (1..first).for_each(|n| term = term.mul(w).scale(1.0 / f64::from(n)));
            let mut terms = Vec::new();
            for n in first..first + 30 {
                term = term.mul(w).scale(1.0 / f64::from(n));
                terms.push(term);
            }
            let terms = terms.iter().step_by(every).enumerate().rev();
            terms.fold(Complex::ZERO, |sum, (i, t)| {
                sum.add(t.scale(if signs && i % 2 == 1 { -1.0 } else { 1.0 }))
            })
        };
        for size in [1e-30, 1e-9, 1e-3, 0.0156, 0.0157, 0.1, 1.0] {
            for turn in 0..12 {
                let (sin, cos) = f64::from(turn).sin_cos();
                let w = Complex::new(size * cos, size * sin);
                let [s, c] = sin_cos_rests(Lanes::<1>::splat(w)).map(|v| v.get(0));
                for (got, expected) in [
                    (exp_rest(Lanes::<1>::splat(w)).get(0), sum(w, 2, 1, false)),
                    (s, sum(w, 3, 2, true).neg()),
                    (c, sum(w, 2, 2, true)),
                ] {
                    let error = got.sub(expected).norm_sqr().sqrt();
                    // Close to the limit of the series, subtracting `w` costs a few digits.
                    let allowed = if size < 0.0157 { 1e-15 } else { 1e-11 };
                    let relative = error / expected.norm_sqr().sqrt();
                    assert!(relative < allowed, "{size} {turn}: {relative:e}");
                }
            }
        }
    }

    /// Every combination of parts, four at a time.
    fn points() -> impl Iterator<Item = Lanes<4>> {
        let mut parts = vec![
            0.0,
            1e-200,
            1e-9,
            1.0,
            299.0,
            301.0,
            709.0,
            1e7,
            1e200,
            f64::INFINITY,
        ];
        parts.extend((1..40).map(|i| f64::from(i) * 0.137));
        let signed: Vec<f64> = parts
            .iter()
            .flat_map(|&v| [v, -v])
            .chain([f64::NAN])
            .collect();
        let all: Vec<Complex> = signed
            .iter()
            .flat_map(|&re| signed.iter().map(move |&im| Complex::new(re, im)))
            .collect();
        (0..all.len()).map(move |i| {
            let mut z = Lanes::ZERO;
            for lane in 0..4 {
                z.set(lane, all[(i + lane * 997) % all.len()]);
            }
            z
        })
    }

    fn assert_close(a: Complex, b: Complex, tolerance: f64, what: impl Fn() -> String) {
        let same = |a: f64, b: f64| a.to_bits() == b.to_bits() || (a.is_nan() && b.is_nan());
        let near = (a.re - b.re).hypot(a.im - b.im) <= tolerance * b.re.hypot(b.im);
        assert!(
            (same(a.re, b.re) && same(a.im, b.im)) || near,
            "{}: {a:?}, not {b:?}",
            what()
        );
    }

    #[test]
    fn fast_functions_match_the_system_library() {
        for z in points() {
            for function in FUNCTIONS {
                let fast = fast_call(function, z);
                for lane in 0..4 {
                    let z = z.get(lane);
                    assert_close(fast.get(lane), system_call(function, z), 1e-13, || {
                        format!("{function:?} of {z:?}")
                    });
                    let one = fast_call(function, Lanes::<1>::splat(z)).get(0);
                    let bits = |v: f64| if v.is_nan() { 0 } else { v.to_bits() };
                    assert_eq!(bits(one.re), bits(fast.get(lane).re));
                    assert_eq!(bits(one.im), bits(fast.get(lane).im));
                }
            }
        }
    }

    #[test]
    fn functions_without_branch_cuts_keep_conjugates_exactly() {
        use Function::*;
        let same = |a: f64, b: f64| a == b || (a.is_nan() && b.is_nan());
        for function in [Exp, Sin, Cos, Tan, Cot, Sinh, Cosh, Tanh, Coth] {
            for z in points() {
                let mirrored = Lanes {
                    re: z.re,
                    im: z.im.map(|v| -v),
                };
                let (a, b) = (fast_call(function, z), fast_call(function, mirrored));
                for lane in 0..4 {
                    let (a, b) = (a.get(lane), b.get(lane));
                    assert!(
                        same(a.re, b.re) && same(a.im, -b.im),
                        "{function:?} at {:?}: {a:?} {b:?}",
                        z.get(lane)
                    );
                }
            }
        }
    }

    #[test]
    fn fast_powers_match_the_system_library() {
        for exponent in [[0.0, 0.0], [1.0, 0.0], [1.2, 0.0], [-2.5, 0.3], [40.0, 1.0]] {
            let b = Complex::new(exponent[0], exponent[1]);
            for z in points() {
                let fast = fast_pow(z, Lanes::splat(b));
                for lane in 0..4 {
                    let z = z.get(lane);
                    // A power multiplies the rounding error of the logarithm.
                    assert_close(fast.get(lane), z.system_pow(b), 1e-12, || {
                        format!("{z:?}^{b:?}")
                    });
                }
            }
        }
    }
}
