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

//! Real functions that the compiler can run on several lanes at once.
//!
//! They use only basic arithmetic, without branches or calls, so they become vector code,
//! and every platform gives the same bits. Each is accurate to a few units in
//! the last place inside its stated range. Outside it the result is meaningless, and the
//! caller must use the system library instead.
//!
//! Only the browser build uses them, but every build tests them.
//!
//! Polynomials are Taylor series, except for the arctangent.

use core::f64::consts::{FRAC_2_PI, FRAC_PI_2, FRAC_PI_4, LOG2_E, PI};

/// Largest argument of [`exp`] and [`sinh_cosh`], where results are neither infinite nor
/// subnormal.
pub(super) const EXP_LIMIT: f64 = 708.0;

/// Largest argument of [`sin_cos`]. The multiple of π/2 must have at most 20 bits.
pub(super) const ANGLE_LIMIT: f64 = 1_000_000.0;

/// `ln 2` in two parts. A small integer times the first is exact.
// These parts and those of π/2 are the same as in Sun's fdlibm.
const LN_2_PARTS: [f64; 2] = [0.6931471803691238, 1.9082149292705877e-10];

/// `π/2` in three parts, of which the first two have 33 bits.
const FRAC_PI_2_PARTS: [f64; 3] = [
    1.5707963267341256,
    6.077100506303966e-11,
    2.0222662487959506e-21,
];

/// Adding this rounds a small number to an integer and leaves it in the lowest bits.
const ROUND: f64 = 6_755_399_441_055_744.0;

/// `1/n!`
const fn inverse_factorial(n: u32) -> f64 {
    let (mut product, mut k) = (1.0, 2);
    while k <= n {
        product *= k as f64;
        k += 1;
    }
    1.0 / product
}

/// The coefficients `1/first!`, `1/(first + step)!` and so on.
const fn factorial_series<const N: usize>(first: u32, step: u32) -> [f64; N] {
    let (mut out, mut k) = ([0.0; N], 0);
    while k < N {
        out[k] = inverse_factorial(first + step * k as u32);
        k += 1;
    }
    out
}

const EXP: [f64; 12] = factorial_series(2, 1);
const SIN: [f64; 8] = alternate(factorial_series(3, 2));
const COS: [f64; 8] = alternate(factorial_series(2, 2));
const SINH: [f64; 8] = factorial_series(3, 2);

/// Changes the sign of every other coefficient, starting with the first.
const fn alternate(mut c: [f64; 8]) -> [f64; 8] {
    let mut k = 0;
    while k < c.len() {
        c[k] = -c[k];
        k += 2;
    }
    c
}

/// `atanh(f)/f = 1 + f²/3 + f⁴/5 + …`, without the first term.
const ATANH: [f64; 10] = {
    let (mut c, mut k) = ([0.0; 10], 0);
    while k < c.len() {
        c[k] = 1.0 / (2 * k + 3) as f64;
        k += 1;
    }
    c
};

/// `(atan(t)/t - 1)/t²` as a polynomial in `t²`, interpolated at the Chebyshev points of
/// `0 <= t <= √2 - 1` with 70 digits. The error of `atan(t)/t` is below 4e-18.
#[allow(clippy::excessive_precision)]
const ATAN: [f64; 12] = [
    -0.3333333333333333,
    0.19999999999999804,
    -0.14285714285659779,
    0.11111111105150588,
    -0.09090908753259112,
    0.07692296368042296,
    -0.0666642476020052,
    0.05878927554473807,
    -0.05230443640686948,
    0.045515447340221615,
    -0.03456931506332609,
    0.016284375050043393,
];

/// One number per lane. Each operation is its own short loop, which the compiler reliably
/// turns into vector instructions. One long loop over whole functions would stay scalar.
#[derive(Clone, Copy, Debug)]
pub(super) struct Reals<const L: usize>(pub [f64; L]);

/// All bits set where a condition holds, otherwise none.
#[derive(Clone, Copy)]
pub(super) struct Mask<const L: usize>([u64; L]);

impl<const L: usize> Reals<L> {
    #[inline(always)]
    pub fn splat(v: f64) -> Self {
        Self([v; L])
    }

    #[inline(always)]
    fn map(mut self, f: impl Fn(f64) -> f64) -> Self {
        for v in &mut self.0 {
            *v = f(*v);
        }
        self
    }

    #[inline(always)]
    fn zip(mut self, b: Self, f: impl Fn(f64, f64) -> f64) -> Self {
        for (v, b) in self.0.iter_mut().zip(b.0) {
            *v = f(*v, b);
        }
        self
    }

    #[inline(always)]
    fn compare(self, b: Self, f: impl Fn(f64, f64) -> bool) -> Mask<L> {
        let mut out = [0; L];
        for lane in 0..L {
            out[lane] = if f(self.0[lane], b.0[lane]) {
                u64::MAX
            } else {
                0
            };
        }
        Mask(out)
    }

    #[inline(always)]
    pub fn abs(self) -> Self {
        self.map(f64::abs)
    }

    #[inline(always)]
    pub fn sqrt(self) -> Self {
        self.map(f64::sqrt)
    }

    #[inline(always)]
    pub fn copysign(self, sign: Self) -> Self {
        self.zip(sign, f64::copysign)
    }

    #[inline(always)]
    pub fn less(self, b: Self) -> Mask<L> {
        self.compare(b, |a, b| a < b)
    }

    #[inline(always)]
    pub fn at_most(self, b: f64) -> Mask<L> {
        self.compare(Self::splat(b), |a, b| a <= b)
    }

    #[inline(always)]
    pub fn equals(self, b: f64) -> Mask<L> {
        self.compare(Self::splat(b), |a, b| a == b)
    }

    /// Evaluates the even and odd terms separately, so that the processor can overlap them.
    /// `N` must be even.
    #[inline(always)]
    fn polynomial<const N: usize>(self, c: &[f64; N]) -> Self {
        const { assert!(N.is_multiple_of(2)) };
        let square = self * self;
        let (mut even, mut odd) = (Self::splat(c[N - 2]), Self::splat(c[N - 1]));
        for k in (0..N / 2 - 1).rev() {
            even = even * square + c[2 * k];
            odd = odd * square + c[2 * k + 1];
        }
        even + odd * self
    }
}

impl<const L: usize> Mask<L> {
    #[inline(always)]
    pub fn and(mut self, b: Self) -> Self {
        for (v, b) in self.0.iter_mut().zip(b.0) {
            *v &= b;
        }
        self
    }

    #[inline(always)]
    pub fn not(mut self) -> Self {
        for v in &mut self.0 {
            *v = !*v;
        }
        self
    }

    /// `a` where the condition holds, otherwise `b`.
    #[inline(always)]
    pub fn select(self, a: Reals<L>, b: Reals<L>) -> Reals<L> {
        let mut out = [0.0; L];
        for lane in 0..L {
            let (a, b) = (a.0[lane].to_bits(), b.0[lane].to_bits());
            out[lane] = f64::from_bits(b ^ ((a ^ b) & self.0[lane]));
        }
        Reals(out)
    }

    #[inline(always)]
    pub fn all(self) -> bool {
        self.0.into_iter().fold(u64::MAX, |all, v| all & v) == u64::MAX
    }

    #[inline(always)]
    pub fn get(self, lane: usize) -> bool {
        self.0[lane] != 0
    }
}

macro_rules! operator {
    ($trait:ident, $method:ident, $op:tt) => {
        impl<const L: usize> core::ops::$trait for Reals<L> {
            type Output = Self;
            #[inline(always)]
            fn $method(self, b: Self) -> Self {
                self.zip(b, |a, b| a $op b)
            }
        }

        impl<const L: usize> core::ops::$trait<f64> for Reals<L> {
            type Output = Self;
            #[inline(always)]
            fn $method(self, b: f64) -> Self {
                self.map(|a| a $op b)
            }
        }
    };
}
operator!(Add, add, +);
operator!(Sub, sub, -);
operator!(Mul, mul, *);
operator!(Div, div, /);

impl<const L: usize> core::ops::Neg for Reals<L> {
    type Output = Self;
    #[inline(always)]
    fn neg(self) -> Self {
        self.map(|a| -a)
    }
}

/// `e^x` for `|x| <= EXP_LIMIT`.
#[inline(always)]
pub(super) fn exp<const L: usize>(x: Reals<L>) -> Reals<L> {
    let shifted = x * LOG2_E + ROUND;
    let n = shifted - ROUND;
    let r = (x - n * LN_2_PARTS[0]) - n * LN_2_PARTS[1];
    let power = shifted.map(|v| f64::from_bits(v.to_bits().wrapping_add(1023) << 52));
    (r + r * r * r.polynomial(&EXP) + 1.0) * power
}

/// Hyperbolic sine and cosine for `|x| <= EXP_LIMIT`.
#[inline(always)]
pub(super) fn sinh_cosh<const L: usize>(x: Reals<L>) -> (Reals<L>, Reals<L>) {
    let a = x.abs();
    let e = exp(a) * 0.5;
    let inverse = Reals::splat(0.25) / e;
    let square = a * a;
    // Near zero the difference would lose digits.
    let near = a + a * square * square.polynomial(&SINH);
    let sinh = a.less(Reals::splat(1.0)).select(near, e - inverse);
    (sinh.copysign(x), e + inverse)
}

/// Sine and cosine for `|x| <= ANGLE_LIMIT`.
#[inline(always)]
pub(super) fn sin_cos<const L: usize>(x: Reals<L>) -> (Reals<L>, Reals<L>) {
    const SIGN: u64 = 1 << 63;
    let a = x.abs();
    let shifted = a * FRAC_2_PI + ROUND;
    let n = shifted - ROUND;
    let [high, middle, low] = FRAC_PI_2_PARTS;
    let r = ((a - n * high) - n * middle) - n * low;
    let square = r * r;
    let sin = r + r * square * square.polynomial(&SIN);
    let cos = square * square.polynomial(&COS) + 1.0;

    // Odd quadrants exchange the two, and the lowest bits of `shifted` are the quadrant.
    let mut odd = Mask([0; L]);
    for lane in 0..L {
        odd.0[lane] = 0u64.wrapping_sub(shifted.0[lane].to_bits() & 1);
    }
    let sin_sign = shifted.zip(x, |q, x| {
        f64::from_bits(((q.to_bits() << 62) ^ x.to_bits()) & SIGN)
    });
    let cos_sign = shifted.map(|q| f64::from_bits((q.to_bits().wrapping_add(1) << 62) & SIGN));
    let flip = |v: f64, sign: f64| f64::from_bits(v.to_bits() ^ sign.to_bits());
    (
        odd.select(cos, sin).zip(sin_sign, flip),
        odd.select(sin, cos).zip(cos_sign, flip),
    )
}

/// Natural logarithm of a positive, finite number that is not subnormal.
#[inline(always)]
pub(super) fn ln<const L: usize>(x: Reals<L>) -> Reals<L> {
    const SQRT_HALF: u64 = 0x3FE6_A09E_667F_3BCD;
    const BIAS: u64 = 1024 << 52;
    const EXPONENT: u64 = 0xFFF << 52;
    const TWO_52: f64 = 4_503_599_627_370_496.0;
    // x = m * 2^k with m between √½ and √2. The bias keeps k positive.
    let biased = |x: f64| x.to_bits().wrapping_sub(SQRT_HALF).wrapping_add(BIAS);
    let m = x.map(|x| {
        let k = biased(x) & EXPONENT;
        f64::from_bits(x.to_bits().wrapping_sub(k).wrapping_add(BIAS))
    });
    let k = x.map(|x| f64::from_bits(TWO_52.to_bits() | (biased(x) >> 52))) - (TWO_52 + 1024.0);
    let f = (m - 1.0) / (m + 1.0);
    let square = f * f;
    let twice = f + f;
    let tail = twice * square * square.polynomial(&ATANH);
    k * LN_2_PARTS[0] + (twice + (tail + k * LN_2_PARTS[1]))
}

/// Angle of the point `(x, y)`, which must be finite and not the origin.
#[inline(always)]
pub(super) fn atan2<const L: usize>(y: Reals<L>, x: Reals<L>) -> Reals<L> {
    let (ax, ay) = (x.abs(), y.abs());
    let steep = ax.less(ay);
    let (long, short) = (steep.select(ay, ax), steep.select(ax, ay));
    // Above 22.5°, measure from 45° instead: atan(q) = π/4 + atan((q - 1)/(q + 1)).
    let past = (long * (core::f64::consts::SQRT_2 - 1.0)).less(short);
    let t = past.select(short - long, short) / past.select(short + long, long);
    let square = t * t;
    let angle = t + t * square * square.polynomial(&ATAN);
    let angle = past.select(angle + FRAC_PI_4, angle);
    let angle = steep.select(-angle + FRAC_PI_2, angle);
    let angle = x.less(Reals::splat(0.0)).select(-angle + PI, angle);
    angle.copysign(y)
}

#[cfg(test)]
mod tests {
    use super::*;

    // Different values in the other lanes must not matter.
    fn one(f: impl Fn(Reals<4>) -> Reals<4>, x: f64) -> f64 {
        f(Reals([0.5, x, 2.0, 1.0])).0[1]
    }

    fn exp(x: f64) -> f64 {
        one(super::exp, x)
    }

    fn ln(x: f64) -> f64 {
        one(super::ln, x)
    }

    fn sinh_cosh(x: f64) -> (f64, f64) {
        (
            one(|x| super::sinh_cosh(x).0, x),
            one(|x| super::sinh_cosh(x).1, x),
        )
    }

    fn sin_cos(x: f64) -> (f64, f64) {
        (
            one(|x| super::sin_cos(x).0, x),
            one(|x| super::sin_cos(x).1, x),
        )
    }

    fn atan2(y: f64, x: f64) -> f64 {
        one(|y| super::atan2(y, Reals([1.0, x, -1.0, 3.0])), y)
    }

    /// Checks `f` against the system library, in units in the last place.
    fn compare(
        name: &str,
        limit: f64,
        range: (f64, f64),
        f: fn(f64) -> f64,
        exact: fn(f64) -> f64,
    ) {
        let mut worst = (0.0, 0.0);
        for i in 0..20_000u32 {
            // The golden ratio spreads the points evenly.
            let x = range.0 + (range.1 - range.0) * (f64::from(i) * 0.618_033_988_749_895).fract();
            let (a, b) = (f(x), exact(x));
            let ulp = f64::from_bits(b.abs().to_bits() + 1) - b.abs();
            let error = (a - b).abs() / ulp;
            assert!(error.is_finite(), "{name}({x}) = {a}, expected {b}");
            if error > worst.0 {
                worst = (error, x);
            }
        }
        println!("{name:5} {range:?}: {:.1} ulp at {}", worst.0, worst.1);
        assert!(
            worst.0 <= limit,
            "{name} is off by {} ulp at {}",
            worst.0,
            worst.1
        );
    }

    #[test]
    fn functions_match_the_system_library() {
        for range in [(-1.0, 1.0), (-30.0, 30.0), (-EXP_LIMIT, EXP_LIMIT)] {
            compare("exp", 2.0, range, exp, f64::exp);
            compare("sinh", 4.0, range, |x| sinh_cosh(x).0, f64::sinh);
            compare("cosh", 4.0, range, |x| sinh_cosh(x).1, f64::cosh);
        }
        for range in [(-4.0, 4.0), (-1e3, 1e3), (-ANGLE_LIMIT, ANGLE_LIMIT)] {
            compare("sin", 2.0, range, |x| sin_cos(x).0, f64::sin);
            compare("cos", 2.0, range, |x| sin_cos(x).1, f64::cos);
        }
        for range in [(0.5, 2.0), (1e-3, 1e3), (1e-300, 1e300)] {
            compare("ln", 4.0, range, ln, f64::ln);
        }
        compare(
            "ln",
            4.0,
            (-690.0, 690.0),
            |x| ln(x.exp()),
            |x| x.exp().ln(),
        );
        compare(
            "atan2",
            3.0,
            (-3.2, 3.2),
            |a| atan2(a.sin(), a.cos()),
            |a| a.sin().atan2(a.cos()),
        );
    }

    #[test]
    fn zeros_and_axes_are_exact() {
        for zero in [0.0, -0.0_f64] {
            let bits = zero.to_bits();
            assert_eq!(sin_cos(zero).0.to_bits(), bits);
            assert_eq!(sinh_cosh(zero).0.to_bits(), bits);
            assert_eq!(atan2(zero, 2.0).to_bits(), bits);
            assert_eq!(atan2(zero, -2.0), PI.copysign(zero));
            assert_eq!(atan2(3.0, zero), FRAC_PI_2);
        }
        assert_eq!((exp(0.0), ln(1.0)), (1.0, 0.0));
        assert_eq!((sin_cos(0.0).1, sinh_cosh(0.0).1), (1.0, 1.0));
        assert_eq!(atan2(-1.0, -1.0), -3.0 * FRAC_PI_4);
    }

    #[test]
    #[ignore = "benchmark"]
    fn function_speed() {
        use std::{hint::black_box, time::Instant};
        fn time<const L: usize>(name: &str, f: impl Fn(Reals<L>) -> Reals<L>) {
            let inputs: Vec<Reals<L>> = (0..512)
                .map(|i| {
                    Reals(std::array::from_fn(|l| {
                        0.1 + (i * L + l) as f64 % 97.0 / 40.0
                    }))
                })
                .collect();
            let mut best = f64::MAX;
            for _ in 0..200 {
                let t = Instant::now();
                for &x in &inputs {
                    black_box(f(black_box(x)));
                }
                best = best.min(t.elapsed().as_secs_f64());
            }
            println!(
                "{name:12} {L} lanes {:6.2} ns per value",
                best * 1e9 / (512 * L) as f64
            );
        }
        fn both<const L: usize>() {
            time::<L>("exp", super::exp);
            time::<L>("exp std", |x| x.map(f64::exp));
            time::<L>("ln", super::ln);
            time::<L>("ln std", |x| x.map(f64::ln));
            time::<L>("sin+cos", |x| {
                let (s, c) = super::sin_cos(x);
                s + c
            });
            time::<L>("sin+cos std", |x| x.map(|x| x.sin() + x.cos()));
            time::<L>("sinh+cosh", |x| {
                let (s, c) = super::sinh_cosh(x);
                s + c
            });
            time::<L>("sinh+cosh std", |x| x.map(|x| x.sinh() + x.cosh()));
            time::<L>("atan2", |x| super::atan2(x, Reals::splat(0.7)));
            time::<L>("atan2 std", |x| x.map(|x| x.atan2(0.7)));
        }
        both::<4>();
        both::<8>();
    }
}
