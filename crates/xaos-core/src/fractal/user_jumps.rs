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

//! Jumps over many steps of a user formula at once.
//!
//! Like [`BlaTable`](super::BlaTable), but built from the coefficients of each step, and with
//! all terms up to the second degree. Keeping `dz * dc` and `dc^2` lets jumps stay valid at
//! shallow depths and in formulas that don't simply add `c`.
//!
//! Formulas with cuts use [`FoldJump`]s, which are linear maps of the real and imaginary
//! parts, and end before a pixel can cross a fold or come near a pole.

use crate::formula_compiler::taylor::{cut_power, Cut, Term, MAX_CUTS};
use crate::formula_compiler::Complex;

use super::bla::MAX_BLA_LEVELS;
use super::user_orbit::Piece;

/// Largest relative size of what a jump leaves out, as for built-in formulas. Looser values
/// change pixels in smooth areas and save little time.
const TOLERANCE: f64 = 1e-7;
const LARGEST_COEFFICIENT: f64 = 1e140;
/// Shares of the second half's radius that the first half may use up through `dz` and `dc`.
const SHARE_Z: f64 = 0.98;
const SHARE_C: f64 = 0.019;

/// `dz' = a dz + b dc + c dz^2 + d dz dc + e dc^2`, for `dz` below `r_z` and `dc` below `r_c`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Jump {
    a: Complex,
    b: Complex,
    c: Complex,
    d: Complex,
    e: Complex,
    r_z: f64,
    r_c: f64,
}

const KEPT: [Term; 5] = [(1, 0, 0), (0, 1, 0), (2, 0, 0), (1, 1, 0), (0, 2, 0)];

fn magnitude(v: Complex) -> f64 {
    v.re.hypot(v.im)
}

fn root(v: f64, n: u8) -> f64 {
    match n {
        1 => v,
        2 => v.sqrt(),
        n => v.powf(1.0 / f64::from(n)),
    }
}

/// What a [`JumpTable`] is made of.
pub trait Link: Copy {
    /// `x` and then `y`. Its radius is zero if there is no such jump.
    fn join(x: &Self, y: &Self) -> Self;
    /// Limits for `dz` and `dc`.
    fn radii(&self) -> [f64; 2];
}

impl Jump {
    const INVALID: Self = Self {
        a: Complex::ZERO,
        b: Complex::ZERO,
        c: Complex::ZERO,
        d: Complex::ZERO,
        e: Complex::ZERO,
        r_z: 0.0,
        r_c: 0.0,
    };

    /// One step from the reference value `z`, with a coefficient for each of `terms`.
    fn step(z: [f64; 2], bailout: f64, terms: &[Term], coefficients: &[[f64; 2]]) -> Self {
        let mut kept = [Complex::ZERO; KEPT.len()];
        let mut dropped = Vec::new();
        for (&term, &[re, im]) in terms.iter().zip(coefficients) {
            let v = Complex::new(re, im);
            match KEPT.iter().position(|&k| k == term) {
                Some(i) => kept[i] = v,
                None => dropped.push((term, magnitude(v))),
            }
        }
        let [a, b, c, d, e] = kept;
        let slope = magnitude(a);
        if !(slope > 0.0 && slope.is_finite()) {
            return Self::INVALID;
        }
        let share = TOLERANCE / dropped.len().max(1) as f64;
        // Stay inside the bailout, and well clear of the critical point at `dz = -a / 2c`.
        // There the slope vanishes and small errors become large.
        let mut r_z = (bailout - z[0].hypot(z[1])).min(0.25 * slope / magnitude(c));
        for &((j, k, _), v) in &dropped {
            if k == 0 {
                r_z = r_z.min(root(share * slope / v, j - 1));
            }
        }
        // `NaN` and negative values become zero, which marks the step as invalid.
        r_z = r_z.max(0.0);
        let mut r_c = 0.25 * slope / magnitude(d);
        if r_c.is_nan() {
            r_c = f64::INFINITY;
        }
        for &((j, k, _), v) in &dropped {
            let limit = if j > 0 {
                share * slope / (v * r_z.powi(i32::from(j) - 1))
            } else {
                share * magnitude(b) / v
            };
            if k > 0 {
                r_c = r_c.min(root(limit, if j > 0 { k } else { k - 1 }));
            }
        }
        Self {
            a,
            b,
            c,
            d,
            e,
            r_z,
            r_c,
        }
    }

    fn join(x: &Self, y: &Self) -> Self {
        if x.r_z <= 0.0 || y.r_z <= 0.0 {
            return Self::INVALID;
        }
        let twice = |v: Complex| v.add(v);
        let a = y.a.mul(x.a);
        let b = y.a.mul(x.b).add(y.b);
        let c = y.a.mul(x.c).add(y.c.mul(x.a.mul(x.a)));
        let d =
            y.a.mul(x.d)
                .add(twice(y.c.mul(x.a.mul(x.b))))
                .add(y.d.mul(x.a));
        let e =
            y.a.mul(x.e)
                .add(y.c.mul(x.b.mul(x.b)))
                .add(y.d.mul(x.b))
                .add(y.e);
        let small =
            |v: Complex| v.re.abs() <= LARGEST_COEFFICIENT && v.im.abs() <= LARGEST_COEFFICIENT;
        let finite = |v: Complex| v.re.is_finite() && v.im.is_finite();
        if !(small(a) && small(b) && finite(c) && finite(d) && finite(e)) {
            return Self::INVALID;
        }

        let [xa, xb, xc, xd, xe] = [x.a, x.b, x.c, x.d, x.e].map(magnitude);
        let [ya, yc, yd] = [y.a, y.c, y.d].map(magnitude);
        // The largest `dz` that `x` surely maps into its share of the radius of `y`.
        let target = SHARE_Z * y.r_z;
        let reach = 2.0 * target / (xa + (xa * xa + 4.0 * xc * target).sqrt());
        // The product has terms of the third degree. Each must stay below its share of `a dz`,
        // or of `b dc` if it has no `dz`. Terms of the fourth degree are smaller still.
        let share = 0.2 * TOLERANCE;
        let slope = ya * xa;
        let r_z = x
            .r_z
            .min(reach)
            .min((share * slope / (2.0 * yc * xa * xc)).sqrt());
        let mut r_c = x.r_c.min(y.r_c);
        let mut limit = |v: f64| {
            // Without the term, 0 / 0 or a division by zero sets no limit.
            if v < r_c {
                r_c = v;
            }
        };
        limit(SHARE_C * y.r_z / (xb + xd * r_z));
        limit((SHARE_C * y.r_z / xe).sqrt());
        limit(share * slope / (r_z * (2.0 * yc * (xa * xd + xb * xc) + yd * xc)));
        limit((share * slope / (2.0 * yc * (xa * xe + xb * xd) + yd * xd)).sqrt());
        limit((share * magnitude(b) / (2.0 * yc * xb * xe + yd * xe)).sqrt());
        if !(r_z > 0.0 && r_z.is_finite() && r_c > 0.0) {
            return Self::INVALID;
        }
        Self {
            a,
            b,
            c,
            d,
            e,
            r_z,
            r_c,
        }
    }

    #[inline(always)]
    pub fn apply(&self, dz: Complex, dc: Complex) -> Complex {
        let by_z = self.a.add(self.c.mul(dz)).add(self.d.mul(dc));
        let by_c = self.b.add(self.e.mul(dc));
        by_z.mul(dz).add(by_c.mul(dc))
    }

    /// How the result changes when `dz` and `dc` change by `slope_z` and `slope_c`.
    pub fn slope(&self, dz: Complex, dc: Complex, slope_z: Complex, slope_c: Complex) -> Complex {
        let twice = |v: Complex| v.add(v);
        let by_z = self.a.add(twice(self.c.mul(dz))).add(self.d.mul(dc));
        let by_c = self.b.add(self.d.mul(dz)).add(twice(self.e.mul(dc)));
        by_z.mul(slope_z).add(by_c.mul(slope_c))
    }
}

impl Link for Jump {
    fn join(x: &Self, y: &Self) -> Self {
        Self::join(x, y)
    }

    #[inline(always)]
    fn radii(&self) -> [f64; 2] {
        [self.r_z, self.r_c]
    }
}

/// A real matrix of two rows.
type Matrix = [[f64; 2]; 2];

fn product(a: Matrix, b: Matrix) -> Matrix {
    a.map(|[p, q]| [p * b[0][0] + q * b[1][0], p * b[0][1] + q * b[1][1]])
}

fn sum(a: Matrix, b: Matrix) -> Matrix {
    std::array::from_fn(|i| [a[i][0] + b[i][0], a[i][1] + b[i][1]])
}

/// Multiplication by a complex number.
fn turn(v: Complex) -> Matrix {
    [[v.re, -v.im], [v.im, v.re]]
}

/// The most and the least that a matrix stretches a vector.
fn stretch([[p, q], [r, s]]: Matrix) -> [f64; 2] {
    let a = 0.5 * (p + s).hypot(r - q);
    let b = 0.5 * (p - s).hypot(r + q);
    [a + b, (a - b).abs()]
}

/// `dz' = A dz + B dc` with real matrices, for `dz` below `r_z` and `dc` below `r_c`.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct FoldJump {
    a: Matrix,
    b: Matrix,
    r_z: f64,
    r_c: f64,
}

/// Upper limits for one step, for differences up to certain sizes.
struct Bounds {
    /// What a linear map leaves out.
    dropped: f64,
    /// The largest share of its distance that a pixel moves toward a fold. For a pole, half
    /// of the distance. For the operand of a function, its difference.
    toward_fold: f64,
}

/// The largest `x` up to `most` where `over(x)` isn't above 1. It must be a polynomial with
/// positive coefficients and without a constant term.
fn largest(most: f64, over: impl Fn(f64) -> f64) -> f64 {
    let first = over(most);
    if first <= 1.0 {
        return most;
    }
    // Such a polynomial shrinks at least as much as `x` does, so this is always valid.
    let mut x = most / first;
    // Higher powers shrink faster, which leaves room to grow.
    for _ in 0..4 {
        let wider = (x / over(x).sqrt()).min(most);
        if !(wider > x && over(wider) <= 1.0) {
            break;
        }
        x = wider;
    }
    x
}

impl FoldJump {
    const INVALID: Self = Self {
        a: [[0.0; 2]; 2],
        b: [[0.0; 2]; 2],
        r_z: 0.0,
        r_c: 0.0,
    };

    /// One step from the reference value `z`. `coefficients` holds those of all `pieces`.
    fn step(z: [f64; 2], bailout: f64, pieces: &[Piece], coefficients: &[[f64; 2]]) -> Self {
        let Some([a, b]) = Self::linear(pieces, coefficients) else {
            return Self::INVALID;
        };
        let (least_a, least_b) = (stretch(a)[1], stretch(b)[1]);
        let bounds = |r_z, r_c| Self::bounds(pieces, coefficients, r_z, r_c);
        let inside = bailout - z[0].hypot(z[1]);
        if !(least_a > 0.0 && least_a.is_finite() && inside > 0.0) {
            return Self::INVALID;
        }
        // Half of the error and of the distance to a fold is for `dz` alone.
        let r_z = largest(inside, |r| {
            let now = bounds(r, 0.0);
            (now.dropped / (0.5 * TOLERANCE * least_a * r)).max(2.0 * now.toward_fold)
        });
        let from_z = bounds(r_z, 0.0).dropped;
        // Views aren't larger than this.
        let r_c = largest(4.0, |r| {
            let (both, alone) = (bounds(r_z, r), bounds(0.0, r).dropped);
            let mixed = (both.dropped - from_z - alone) / (0.5 * TOLERANCE * least_a * r_z);
            let alone = if alone > 0.0 {
                alone / (TOLERANCE * least_b * r)
            } else {
                0.0
            };
            // What `dz` alone uses doesn't shrink with `dc`, and may be all of its half.
            let toward_fold = 2.0 * (both.toward_fold - bounds(r_z, 0.0).toward_fold);
            mixed.max(alone).max(toward_fold)
        });
        if !(r_z > 0.0 && r_c > 0.0) {
            return Self::INVALID;
        }
        Self { a, b, r_z, r_c }
    }

    /// The matrices for `dz` and `dc`. `None` if the reference lies on a fold.
    fn linear(pieces: &[Piece], mut coefficients: &[[f64; 2]]) -> Option<[Matrix; 2]> {
        // For each cut, how it changes with the parts of `dz` and `dc`.
        let mut cuts = [[[[0.0; 2]; 2]; 2]; MAX_CUTS];
        let mut values = [Complex::ZERO; MAX_CUTS];
        for (i, piece) in pieces.iter().enumerate() {
            let value = piece.cut.map(|_| coefficients[0]);
            let (own, rest) =
                coefficients[usize::from(value.is_some())..].split_at(piece.terms.len());
            coefficients = rest;
            let mut maps = [[[0.0; 2]; 2]; 2];
            for (&term, &[re, im]) in piece.terms.iter().zip(own) {
                match term {
                    (1, 0, 0) => maps[0] = sum(maps[0], turn(Complex::new(re, im))),
                    (0, 1, 0) => maps[1] = sum(maps[1], turn(Complex::new(re, im))),
                    (0, 0, powers) if powers.count_ones() == 1 && powers & 0x1111_1111 != 0 => {
                        let cut = cuts[powers.trailing_zeros() as usize / 4];
                        for (map, of_cut) in maps.iter_mut().zip(cut) {
                            *map = sum(*map, product(turn(Complex::new(re, im)), of_cut));
                        }
                    }
                    _ => {}
                }
            }
            let (Some(cut), Some([re, im])) = (piece.cut, value) else {
                return Some(maps);
            };
            values[i] = Complex::new(re, im);
            match cut {
                Cut::Denominator => {
                    cuts[i] = maps;
                    continue;
                }
                Cut::Quotient(d) => {
                    let v = values[usize::from(d)];
                    let k = 1.0 / v.norm_sqr();
                    let divide = turn(Complex::new(v.re * k, -v.im * k));
                    cuts[i] = maps.map(|m| product(divide, m));
                    continue;
                }
                // It has no linear part.
                Cut::QuotientRest(_) | Cut::ExpRest | Cut::SinRest | Cut::CosRest => continue,
                _ => {}
            }
            let inner = cut.part(re, im);
            if cut.is_fold() && inner == 0.0 {
                return None;
            }
            let sign = if cut.is_fold() && inner < 0.0 {
                -1.0
            } else {
                1.0
            };
            cuts[i] = maps.map(|[x, y]| [cut.part(x, y).map(|v| sign * v), [0.0; 2]]);
        }
        None
    }

    fn bounds(pieces: &[Piece], mut coefficients: &[[f64; 2]], r_z: f64, r_c: f64) -> Bounds {
        // For each cut, the size of its difference and of what the linear map leaves out.
        let mut cuts = [[0.0_f64; 2]; MAX_CUTS];
        let mut values = [0.0_f64; MAX_CUTS];
        let mut toward_fold = 0.0_f64;
        for (i, piece) in pieces.iter().enumerate() {
            let value = piece.cut.map(|_| coefficients[0]);
            let (own, rest) =
                coefficients[usize::from(value.is_some())..].split_at(piece.terms.len());
            coefficients = rest;
            let (mut size, mut dropped) = (0.0, 0.0);
            for (&term, &[re, im]) in piece.terms.iter().zip(own) {
                let (mut v, mut degree) = (re.hypot(im), u32::from(term.0) + u32::from(term.1));
                v *= r_z.powi(i32::from(term.0)) * r_c.powi(i32::from(term.1));
                let factor = v;
                let mut last = 0;
                for (c, cut) in cuts.iter().enumerate().take(i) {
                    let power = cut_power(term, c);
                    if power > 0 {
                        v *= cut[0].powi(power as i32);
                        degree += power;
                        last = c;
                    }
                }
                size += v;
                // A cut on its own only passes on what it left out itself.
                dropped += match degree {
                    1 if term.2 > 0 => factor * cuts[last][1],
                    1 => 0.0,
                    _ => v,
                };
            }
            let (Some(cut), Some([re, im])) = (piece.cut, value) else {
                return Bounds {
                    dropped,
                    toward_fold,
                };
            };
            values[i] = re.hypot(im);
            if let Cut::Quotient(d) | Cut::QuotientRest(d) = cut {
                // The pixel's denominator is at least half as large as that of the reference.
                let d = usize::from(d);
                let (inverse, change) = (1.0 / values[d], cuts[d][0]);
                toward_fold = toward_fold.max(2.0 * change * inverse);
                let rest = 2.0 * size * change * inverse;
                (size, dropped) = if matches!(cut, Cut::Quotient(_)) {
                    (2.0 * size * inverse, (dropped + rest) * inverse)
                } else {
                    (rest, rest)
                };
            }
            // Bounds for differences up to 1/2.
            let rest = match cut {
                Cut::ExpRest => Some(0.83 * size * size),
                Cut::SinRest => Some(0.19 * size * size * size),
                Cut::CosRest => Some(0.57 * size * size),
                _ => None,
            };
            if let Some(rest) = rest {
                toward_fold = toward_fold.max(size);
                (size, dropped) = (rest, rest);
            }
            if cut.is_fold() {
                toward_fold = toward_fold.max(size / cut.part(re, im).abs());
            }
            cuts[i] = [size, dropped];
        }
        unreachable!("the last piece has no cut")
    }

    #[inline(always)]
    pub fn apply(&self, dz: Complex, dc: Complex) -> Complex {
        let part = |i: usize| {
            let ([ax, ay], [bx, by]) = (self.a[i], self.b[i]);
            ax * dz.re + ay * dz.im + (bx * dc.re + by * dc.im)
        };
        Complex::new(part(0), part(1))
    }
}

impl Link for FoldJump {
    fn join(x: &Self, y: &Self) -> Self {
        if x.r_z <= 0.0 || y.r_z <= 0.0 {
            return Self::INVALID;
        }
        let a = product(y.a, x.a);
        let b = sum(product(y.a, x.b), y.b);
        let small = |m: Matrix| {
            let mut entries = m.iter().flatten();
            entries.all(|v| v.abs() <= LARGEST_COEFFICIENT)
        };
        if !(small(a) && small(b)) {
            return Self::INVALID;
        }
        let r_z = x.r_z.min(SHARE_Z * y.r_z / stretch(x.a)[0]);
        // Without `dc` in `x`, a division by zero sets no limit.
        let r_c = x.r_c.min(y.r_c).min(SHARE_C * y.r_z / stretch(x.b)[0]);
        if !(r_z > 0.0 && r_c > 0.0) {
            return Self::INVALID;
        }
        Self { a, b, r_z, r_c }
    }

    #[inline(always)]
    fn radii(&self) -> [f64; 2] {
        [self.r_z, self.r_c]
    }
}

/// Jumps of 2, 4, 8 and more steps, each starting at a multiple of its length.
#[derive(Clone, Debug, PartialEq)]
pub struct JumpTable<J = Jump> {
    /// `levels[l]` holds the jumps of `2 << l` steps.
    levels: Vec<Vec<J>>,
    /// The step where counting starts.
    base: usize,
    /// No jump is valid for a larger `dz`.
    pub largest_dz: f64,
}

impl<J> Default for JumpTable<J> {
    fn default() -> Self {
        Self {
            levels: Vec::new(),
            base: 0,
            largest_dz: 0.0,
        }
    }
}

impl JumpTable {
    /// `coefficients` holds one for each of `terms`, for every step from one value of `z_re_im`
    /// to the next.
    pub fn new(
        z_re_im: &[[f64; 2]],
        bailout_sq: f64,
        terms: &[Term],
        coefficients: &[[f64; 2]],
        base: usize,
    ) -> Self {
        let bailout = bailout_sq.sqrt();
        let steps = z_re_im
            .iter()
            .zip(coefficients.chunks_exact(terms.len().max(1)));
        let steps = steps
            .skip(base)
            .map(|(&z, step)| Jump::step(z, bailout, terms, step));
        Self::join_all(steps.collect(), base)
    }
}

impl JumpTable<FoldJump> {
    /// For a formula with cuts, which has `stride` of the `coefficients` for each step.
    pub(super) fn with_folds(
        z_re_im: &[[f64; 2]],
        bailout_sq: f64,
        pieces: &[Piece],
        coefficients: &[[f64; 2]],
        stride: usize,
        base: usize,
    ) -> Self {
        let bailout = bailout_sq.sqrt();
        let steps = z_re_im.iter().zip(coefficients.chunks_exact(stride));
        let steps = steps
            .skip(base)
            .map(|(&z, step)| FoldJump::step(z, bailout, pieces, step));
        Self::join_all(steps.collect(), base)
    }
}

impl<J: Link> JumpTable<J> {
    /// `previous` holds the single steps from `base` on.
    fn join_all(mut previous: Vec<J>, base: usize) -> Self {
        let mut table = Self {
            base,
            ..Self::default()
        };
        while previous.len() > 1 && table.levels.len() < MAX_BLA_LEVELS {
            let level: Vec<J> = previous
                .as_chunks::<2>()
                .0
                .iter()
                .map(|[x, y]| J::join(x, y))
                .collect();
            let largest = level.iter().map(|jump| jump.radii()[0]).fold(0.0, f64::max);
            if largest <= 0.0 {
                break;
            }
            table.largest_dz = table.largest_dz.max(largest);
            previous.clone_from(&level);
            table.levels.push(level);
        }
        table
    }

    /// The longest valid jump from step `at`, up to `limit` steps, and its length.
    #[inline(always)]
    pub fn find(&self, at: usize, limit: usize, dz: f64, dc: f64) -> Option<(&J, usize)> {
        let from = at.checked_sub(self.base)?;
        // Zero is a multiple of every length.
        let aligned = (from.trailing_zeros() as usize).min(self.levels.len());
        let top = aligned.min(limit.checked_ilog2()? as usize);
        (1..=top).rev().find_map(|l| {
            let jump = self.levels[l - 1].get(from >> l)?;
            let [r_z, r_c] = jump.radii();
            (dz < r_z && dc < r_c).then_some((jump, 1 << l))
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// `z^3 - c z^2 + c^2`, which has every term up to the third degree.
    const TERMS: [Term; 7] = [
        (3, 0, 0),
        (2, 0, 0),
        (2, 1, 0),
        (1, 0, 0),
        (1, 1, 0),
        (0, 1, 0),
        (0, 2, 0),
    ];

    fn real(v: f64) -> Complex {
        Complex::new(v, 0.0)
    }

    fn minus(a: Complex, b: Complex) -> Complex {
        a.add(b.mul(real(-1.0)))
    }

    fn coefficients([x, y]: [f64; 2], c: Complex) -> [Complex; 7] {
        let z = Complex::new(x, y);
        let twice = |v: Complex| v.add(v);
        [
            Complex::ONE,
            minus(z.mul(real(3.0)), c),
            real(-1.0),
            minus(z.mul(z).mul(real(3.0)), twice(c.mul(z))),
            z.mul(real(-2.0)),
            minus(twice(c), z.mul(z)),
            Complex::ONE,
        ]
    }

    fn step(k: &[Complex], dz: Complex, dc: Complex) -> Complex {
        let power = |v: Complex, n: u8| (0..n).fold(Complex::ONE, |p, _| p.mul(v));
        TERMS.iter().zip(k).fold(Complex::ZERO, |sum, (t, &k)| {
            sum.add(k.mul(power(dz, t.0)).mul(power(dc, t.1)))
        })
    }

    #[test]
    fn jumps_stay_accurate_up_to_their_limits() {
        // The values don't need to be a real orbit.
        let c = Complex::new(0.3, -0.4);
        let orbit: Vec<[f64; 2]> = (0..65)
            .map(|i| [0.7 + 0.2 * f64::from(i).sin(), 0.3 * f64::from(i * i).cos()])
            .collect();
        let steps: Vec<_> = orbit[1..].iter().map(|&z| coefficients(z, c)).collect();
        let flat: Vec<[f64; 2]> = steps.iter().flatten().map(|v| [v.re, v.im]).collect();
        let table = JumpTable::new(&orbit[1..], 16.0, &TERMS, &flat, 0);
        let mut tested = 0;
        for (l, level) in table.levels.iter().enumerate() {
            for (i, jump) in level.iter().enumerate().filter(|(_, jump)| jump.r_z > 0.0) {
                let length = 2 << l;
                for turn in 0..8 {
                    let (sin, cos) = f64::from(turn).sin_cos();
                    let dz = Complex::new(cos, sin).mul(real(0.99 * jump.r_z));
                    let dc = Complex::new(sin, cos).mul(real(0.99 * jump.r_c.min(1.0)));
                    let exact = steps[i * length..][..length]
                        .iter()
                        .fold(dz, |dz, k| step(k, dz, dc));
                    let error = magnitude(minus(jump.apply(dz, dc), exact));
                    let sizes = magnitude(jump.a.mul(dz)) + magnitude(jump.b.mul(dc));
                    // Each step adds its own error. The rest is rounding.
                    let allowed = length as f64 * (TOLERANCE + 1e-15) * sizes;
                    assert!(error <= 4.0 * allowed, "{length}: {error:e} {allowed:e}");
                    tested += 1;
                }
            }
        }
        assert!(tested > 100, "{tested}");
    }
}
