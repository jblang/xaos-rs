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

//! Expands a polynomial formula around a high-precision value of `z` and `c`.
//!
//! Deep zoom follows the difference between a pixel's orbit and a reference orbit:
//! `dz' = sum of a[i, j] * dz^i * dc^j`. Near a critical point the slope `a[1, 0]` almost
//! cancels, so every coefficient is computed in [`BigFixed`] and rounded only at the end.
//!
//! Real parts, imaginary parts and absolute values aren't polynomials. They cut the formula
//! into [`Piece`]s: a cut takes a real number from the polynomial before it, and the
//! difference of that number is one more variable of the polynomials after it. Folds need
//! this too. Their distance from the reference must not be rounded before it is taken.

use crate::bigfixed::BigFixed;

use super::ir::{FormulaIr, Input, Op};
use super::math::Complex;

/// Highest power of `dc`, and most terms of any value. Larger formulas have no deep zoom.
pub const MAX_C_DEGREE: usize = 8;
const MAX_TERMS: usize = 48;
/// Values stay below this power of two, because `BigFixed` has one integer limb.
const MAX_INTEGER_BITS: u32 = 60;

/// Most cuts in a formula.
pub const MAX_CUTS: usize = 8;
/// Highest power of the difference of a cut.
const MAX_CUT_DEGREE: u32 = 8;

/// The powers of `dz` and `dc` in one term, and those of the cuts with four bits for each.
pub type Term = (u8, u8, u32);

/// The power of cut number `cut` in `term`.
pub fn cut_power(term: Term, cut: usize) -> u32 {
    term.2 >> (4 * cut) & 15
}

/// How a cut takes a real number from a complex one.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Cut {
    Re,
    Im,
    /// The absolute value of the real part.
    FoldRe,
    /// The absolute value of the imaginary part.
    FoldIm,
}

impl Cut {
    pub fn is_fold(self) -> bool {
        matches!(self, Self::FoldRe | Self::FoldIm)
    }

    /// The part that is taken, before any fold.
    #[inline(always)]
    pub fn part<T>(self, re: T, im: T) -> T {
        match self {
            Self::Re | Self::FoldRe => re,
            Self::Im | Self::FoldIm => im,
        }
    }
}

/// A polynomial of the formula.
#[derive(Clone, Copy, Debug)]
pub struct Piece<'a> {
    /// What the next pieces use of it. `None` for the last piece, the result.
    pub cut: Option<Cut>,
    /// The first is always the value itself, `(0, 0, 0)`.
    pub terms: &'a [Term],
}

/// Which differences to expand in. With neither, only the value itself is computed.
#[derive(Clone, Copy, Debug)]
pub struct Differences {
    pub z: bool,
    pub c: bool,
}

#[derive(Clone, Debug)]
struct BigComplex {
    re: BigFixed,
    im: BigFixed,
}

impl BigComplex {
    fn zero(frac: usize) -> Self {
        Self {
            re: BigFixed::zero(frac),
            im: BigFixed::zero(frac),
        }
    }

    fn from_f64(v: Complex, frac: usize) -> Self {
        Self {
            re: BigFixed::from_f64(v.re, frac),
            im: BigFixed::from_f64(v.im, frac),
        }
    }

    fn set(&mut self, re: &BigFixed, im: &BigFixed) {
        self.re.copy_from(re);
        self.im.copy_from(im);
    }

    fn set_zero(&mut self) {
        self.re.set_zero();
        self.im.set_zero();
    }

    fn in_range(&self) -> bool {
        self.re.integer_bits() <= MAX_INTEGER_BITS && self.im.integer_bits() <= MAX_INTEGER_BITS
    }
}

/// One product of two terms, added to a term of the result.
#[derive(Clone, Copy, Debug)]
struct Product {
    a: u16,
    b: u16,
    out: u16,
    /// A square's product of two different terms occurs twice.
    twice: bool,
}

#[derive(Clone, Debug)]
enum Step {
    /// Filled once, when the registers are created.
    Constant,
    Z,
    C,
    /// Operands, whether to subtract the second, and where each term of theirs goes.
    Add(usize, usize, bool, Vec<u16>, Vec<u16>),
    Neg(usize),
    Mul(usize, usize, Vec<Product>),
    Cut(Cut, usize),
}

/// A formula prepared for evaluation with all its derivatives.
#[derive(Clone, Debug)]
pub struct TaylorProgram {
    steps: Vec<Step>,
    terms: Vec<Vec<Term>>,
    /// Value and whether its reciprocal is wanted, by step.
    constants: Vec<(usize, Complex, bool)>,
    /// The cuts whose differences are variables, with the step that each takes a part of.
    cuts: Vec<(Cut, usize)>,
    result: usize,
}

impl TaylorProgram {
    /// `None` if the formula doesn't consist of polynomials in `z` and `c`, or is too large.
    pub fn new(ir: &FormulaIr, differences: Differences) -> Option<Self> {
        Self::build(ir, differences, Step::Z)
    }

    /// For an initial value, where `z` stands for the point itself, as `c` does. It can't
    /// have cuts.
    pub fn for_start(ir: &FormulaIr, differences: Differences) -> Option<Self> {
        Self::build(ir, differences, Step::C).filter(|p| p.cuts.is_empty())
    }

    fn build(ir: &FormulaIr, differences: Differences, z: Step) -> Option<Self> {
        let ir = ir.expand_powers();
        let mut p = Self {
            steps: Vec::new(),
            terms: Vec::new(),
            constants: Vec::new(),
            cuts: Vec::new(),
            result: 0,
        };
        // `abs(im(z))` is one cut, so its `im` needs none of its own.
        let folds_im = |a: u32| match ir.values()[a as usize].op {
            Op::Im(whole) => Some(whole),
            _ => None,
        };
        let mut used = vec![false; ir.values().len()];
        used[ir.result() as usize] = true;
        for v in ir.values() {
            if !matches!(v.op, Op::AbsRe(a) if folds_im(a).is_some()) {
                v.op.operands().for_each(|o| used[o as usize] = true);
            }
        }
        let mut map: Vec<usize> = Vec::with_capacity(ir.values().len());
        for (v, used) in ir.values().iter().zip(used) {
            let at = |id: u32| map[id as usize];
            let id = match v.op {
                Op::Constant(c) => p.constant(c, false)?,
                Op::Input(Input::Z) => p.input(z.clone(), differences),
                Op::Input(Input::C) => p.input(Step::C, differences),
                Op::Add(a, b) => p.add(at(a), at(b), false),
                Op::Sub(a, b) => p.add(at(a), at(b), true),
                Op::Neg(a) => {
                    let terms = p.terms[at(a)].clone();
                    p.push(Step::Neg(at(a)), terms)
                }
                Op::Mul(a, b) => p.mul(at(a), at(b))?,
                Op::Square(a) => p.mul(at(a), at(a))?,
                Op::Div(a, b) => {
                    let Op::Constant(c) = ir.values()[b as usize].op else {
                        return None;
                    };
                    let reciprocal = p.constant(c, true)?;
                    p.mul(at(a), reciprocal)?
                }
                // Nothing refers to this place.
                Op::Im(_) if !used => usize::MAX,
                Op::Re(a) => p.cut(Cut::Re, at(a))?,
                Op::Im(a) => p.cut(Cut::Im, at(a))?,
                Op::AbsRe(a) => match folds_im(a) {
                    Some(whole) => p.cut(Cut::FoldIm, at(whole))?,
                    None => p.cut(Cut::FoldRe, at(a))?,
                },
                _ => return None,
            };
            map.push(id);
        }
        p.result = map[ir.result() as usize];
        Some(p)
    }

    fn push(&mut self, step: Step, terms: Vec<Term>) -> usize {
        self.steps.push(step);
        self.terms.push(terms);
        self.steps.len() - 1
    }

    fn constant(&mut self, c: Complex, reciprocal: bool) -> Option<usize> {
        let size = c.re.abs().max(c.im.abs());
        let limit = f64::from(MAX_INTEGER_BITS).exp2();
        let fits = if reciprocal {
            size > 2.0 / limit && size < limit
        } else {
            size < limit
        };
        if !fits || c.re.is_nan() || c.im.is_nan() {
            return None;
        }
        let id = self.push(Step::Constant, vec![(0, 0, 0)]);
        self.constants.push((id, c, reciprocal));
        Some(id)
    }

    fn input(&mut self, step: Step, differences: Differences) -> usize {
        let mut terms = vec![(0, 0, 0)];
        match step {
            Step::Z if differences.z => terms.push((1, 0, 0)),
            Step::C if differences.c => terms.push((0, 1, 0)),
            _ => {}
        }
        self.push(step, terms)
    }

    fn cut(&mut self, cut: Cut, a: usize) -> Option<usize> {
        let mut terms = vec![(0, 0, 0)];
        // The part of something that never differs is only a value.
        if self.terms[a].len() > 1 {
            let i = self.cuts.len();
            if i == MAX_CUTS {
                return None;
            }
            self.cuts.push((cut, a));
            terms.push((0, 0, 1 << (4 * i)));
        }
        Some(self.push(Step::Cut(cut, a), terms))
    }

    fn add(&mut self, a: usize, b: usize, subtract: bool) -> usize {
        let mut terms = self.terms[a].clone();
        for t in &self.terms[b] {
            if !terms.contains(t) {
                terms.push(*t);
            }
        }
        let places = |id: usize| {
            self.terms[id]
                .iter()
                .map(|t| index_of(&terms, *t))
                .collect()
        };
        let step = Step::Add(a, b, subtract, places(a), places(b));
        self.push(step, terms)
    }

    fn mul(&mut self, a: usize, b: usize) -> Option<usize> {
        let mut terms: Vec<Term> = Vec::new();
        let mut products = Vec::new();
        for (i, ta) in self.terms[a].iter().enumerate() {
            for (j, tb) in self.terms[b].iter().enumerate() {
                if a == b && j < i {
                    continue;
                }
                // Checked before adding, because a higher power doesn't fit in its four bits.
                let cut = |i| cut_power(*ta, i) + cut_power(*tb, i);
                if (0..MAX_CUTS).any(|i| cut(i) > MAX_CUT_DEGREE) {
                    return None;
                }
                let t = (ta.0 + tb.0, ta.1 + tb.1, ta.2 + tb.2);
                if usize::from(t.1) > MAX_C_DEGREE {
                    return None;
                }
                if !terms.contains(&t) {
                    terms.push(t);
                }
                if terms.len() > MAX_TERMS {
                    return None;
                }
                products.push(Product {
                    a: i as u16,
                    b: j as u16,
                    out: index_of(&terms, t),
                    twice: a == b && i != j,
                });
            }
        }
        Some(self.push(Step::Mul(a, b, products), terms))
    }

    /// The polynomials, in the order in which they depend on each other. Cut number `i` is
    /// piece number `i`, and the result comes last.
    pub fn pieces(&self) -> impl Iterator<Item = Piece<'_>> {
        self.sources().map(|(cut, step)| Piece {
            cut,
            terms: &self.terms[step],
        })
    }

    fn sources(&self) -> impl Iterator<Item = (Option<Cut>, usize)> + '_ {
        let cuts = self.cuts.iter().map(|&(cut, step)| (Some(cut), step));
        cuts.chain([(None, self.result)])
    }
}

fn index_of(terms: &[Term], t: Term) -> u16 {
    terms.iter().position(|&x| x == t).expect("term was added") as u16
}

/// Reusable high-precision registers for one [`TaylorProgram`].
#[derive(Clone, Debug)]
pub struct TaylorMachine {
    program: TaylorProgram,
    registers: Vec<Vec<BigComplex>>,
    products: [BigFixed; 3],
    sum: BigFixed,
}

impl TaylorMachine {
    pub fn new(program: TaylorProgram, frac: usize) -> Self {
        let mut registers: Vec<Vec<BigComplex>> = program
            .terms
            .iter()
            .map(|terms| vec![BigComplex::zero(frac); terms.len()])
            .collect();
        for &(id, c, reciprocal) in &program.constants {
            registers[id][0] = if reciprocal {
                reciprocal_of(c, frac)
            } else {
                BigComplex::from_f64(c, frac)
            };
        }
        for (step, r) in program.steps.iter().zip(&mut registers) {
            if matches!(step, Step::Z | Step::C | Step::Cut(..)) && r.len() > 1 {
                r[1] = BigComplex::from_f64(Complex::ONE, frac);
            }
        }
        Self {
            program,
            registers,
            products: std::array::from_fn(|_| BigFixed::zero(frac)),
            sum: BigFixed::zero(frac),
        }
    }

    /// Evaluates the formula and its derivatives. Returns `false` if a value is too large
    /// for `BigFixed`, and the results are then meaningless.
    pub fn run(&mut self, z: (&BigFixed, &BigFixed), c: (&BigFixed, &BigFixed)) -> bool {
        for (id, step) in self.program.steps.iter().enumerate() {
            let (before, rest) = self.registers.split_at_mut(id);
            let out = &mut rest[0];
            match step {
                Step::Constant => continue,
                Step::Z => out[0].set(z.0, z.1),
                Step::C => out[0].set(c.0, c.1),
                Step::Cut(cut, a) => {
                    let whole = &before[*a][0];
                    let part = cut.part(&whole.re, &whole.im);
                    if cut.is_fold() {
                        part.abs_into(&mut out[0].re);
                    } else {
                        out[0].re.copy_from(part);
                    }
                }
                Step::Neg(a) => {
                    for (o, x) in out.iter_mut().zip(&before[*a]) {
                        o.set(&x.re, &x.im);
                        o.re.neg_in_place();
                        o.im.neg_in_place();
                    }
                }
                Step::Add(a, b, subtract, to_a, to_b) => {
                    out.iter_mut().for_each(BigComplex::set_zero);
                    for (x, &to) in before[*a].iter().zip(to_a) {
                        out[usize::from(to)].set(&x.re, &x.im);
                    }
                    for (x, &to) in before[*b].iter().zip(to_b) {
                        let o = &mut out[usize::from(to)];
                        add_to(&mut o.re, &x.re, *subtract, &mut self.sum);
                        add_to(&mut o.im, &x.im, *subtract, &mut self.sum);
                    }
                }
                Step::Mul(a, b, products) => {
                    out.iter_mut().for_each(BigComplex::set_zero);
                    let [p, q, r] = &mut self.products;
                    for product in products {
                        let x = &before[*a][usize::from(product.a)];
                        let y = &before[*b][usize::from(product.b)];
                        let o = &mut out[usize::from(product.out)];
                        if a == b && product.a == product.b {
                            x.re.square_into(p);
                            x.im.square_into(q);
                            x.re.mul_into(&x.im, r);
                            if r.integer_bits() > MAX_INTEGER_BITS {
                                return false;
                            }
                            r.shl1_in_place();
                            add_to(&mut o.im, r, false, &mut self.sum);
                        } else {
                            x.re.mul_into(&y.im, p);
                            x.im.mul_into(&y.re, q);
                            for part in [&*p, &*q] {
                                add_to(&mut o.im, part, false, &mut self.sum);
                                if product.twice {
                                    add_to(&mut o.im, part, false, &mut self.sum);
                                }
                                if o.im.integer_bits() > MAX_INTEGER_BITS {
                                    return false;
                                }
                            }
                            x.re.mul_into(&y.re, p);
                            x.im.mul_into(&y.im, q);
                        }
                        // Checking every part first keeps the sums below from overflowing.
                        if p.integer_bits() > MAX_INTEGER_BITS
                            || q.integer_bits() > MAX_INTEGER_BITS
                        {
                            return false;
                        }
                        for _ in 0..=u8::from(product.twice) {
                            add_to(&mut o.re, p, false, &mut self.sum);
                            add_to(&mut o.re, q, true, &mut self.sum);
                        }
                        if !o.in_range() {
                            return false;
                        }
                    }
                }
            }
            if !out.iter().all(BigComplex::in_range) {
                return false;
            }
        }
        true
    }

    /// The value computed by the last [`Self::run`].
    pub fn value(&self) -> (&BigFixed, &BigFixed) {
        let v = &self.registers[self.program.result][0];
        (&v.re, &v.im)
    }

    /// The coefficients of each piece after the last [`Self::run`], in the order of its
    /// terms. The first is the value itself.
    pub fn coefficients(&self) -> impl Iterator<Item = impl Iterator<Item = [f64; 2]> + '_> + '_ {
        self.program.sources().map(|(_, step)| {
            let values = self.registers[step].iter();
            values.map(|v| [v.re.to_f64(), v.im.to_f64()])
        })
    }
}

/// `target += x`, or `target -= x`.
fn add_to(target: &mut BigFixed, x: &BigFixed, subtract: bool, scratch: &mut BigFixed) {
    if x.is_zero() {
        return;
    }
    if subtract {
        target.sub_into(x, scratch);
    } else {
        target.add_into(x, scratch);
    }
    std::mem::swap(target, scratch);
}

/// `1 / c` to full precision, for `c` within the limits of [`TaylorProgram::constant`].
fn reciprocal_of(c: Complex, frac: usize) -> BigComplex {
    // Divide out a power of two, so that the larger part is between 1 and 2.
    let scale = (-c.re.abs().max(c.im.abs()).log2().floor()).exp2();
    let scaled = BigComplex::from_f64(Complex::new(c.re * scale, c.im * scale), frac);
    let multiply = |a: &BigFixed, b: &BigFixed| {
        let mut out = BigFixed::zero(frac);
        a.mul_into(b, &mut out);
        out
    };
    let norm = multiply(&scaled.re, &scaled.re).add(&multiply(&scaled.im, &scaled.im));
    // Newton's method doubles the correct digits each time, from 50 bits to 1,600.
    let two = BigFixed::from_f64(2.0, frac);
    let mut inverse = BigFixed::from_f64(1.0 / norm.to_f64(), frac);
    for _ in 0..5 {
        inverse = multiply(&inverse, &two.sub(&multiply(&norm, &inverse)));
    }
    let factor = multiply(&inverse, &BigFixed::from_f64(scale, frac));
    BigComplex {
        re: multiply(&scaled.re, &factor),
        im: multiply(&scaled.im, &factor).neg(),
    }
}
