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

//! Typed intermediate representation shared by the interpreter, native code and
//! perturbation.
//!
//! [`FormulaIr`] is a flat list in static single assignment form: each operation defines
//! one value and refers only to earlier ones. Operations stay mathematical, such as
//! "integer power", until [`FormulaIr::expand_powers`] prepares them for execution.

use std::collections::HashMap;

use super::math::{call, Complex};
use super::vm::Lanes;

/// Index of the operation that defines a value.
pub type ValueId = u32;

/// Values an expression can read.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum Input {
    /// The current orbit value.
    Z,
    /// The plane point, or the seed in Julia mode.
    C,
    /// The previous orbit value.
    P,
    /// The iteration number: 1, 1, 2, 3 and so on. Always real.
    N,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum Function {
    Exp,
    Ln,
    Log2,
    Log10,
    Sqrt,
    Sin,
    Cos,
    Tan,
    Cot,
    Sinh,
    Cosh,
    Tanh,
    Coth,
    Asin,
    Acos,
    Atan,
    Acot,
}

impl Function {
    pub(super) fn apply(self, z: Complex) -> Complex {
        call(self, Lanes::<1>::splat(z)).get(0)
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Op {
    Constant(Complex),
    Input(Input),
    Add(ValueId, ValueId),
    Sub(ValueId, ValueId),
    Mul(ValueId, ValueId),
    Div(ValueId, ValueId),
    Neg(ValueId),
    /// Power with a constant integer exponent. Removed by [`FormulaIr::expand_powers`].
    Powi(ValueId, i32),
    Pow(ValueId, ValueId),
    Call(Function, ValueId),
    Re(ValueId),
    Im(ValueId),
    /// The modulus.
    Abs(ValueId),
    /// The absolute value of the real part.
    AbsRe(ValueId),
    /// The `k`-th `n`-th root: operands are the value, `n` and `k`.
    NthRoot(ValueId, ValueId, ValueId),
    /// The real part times a repeatable random number. The second field is unique to
    /// each call.
    Random(ValueId, u32),
    /// Square. Only present after [`FormulaIr::expand_powers`].
    Square(ValueId),
    /// Reciprocal of a power, zero for zero. Only present after
    /// [`FormulaIr::expand_powers`].
    PowerReciprocal(ValueId),
    /// `a^2 + b`. Only present after [`FormulaIr::fuse`], like the two below.
    SquareAdd(ValueId, ValueId),
    /// `a*b + c`, rounded after both operations.
    MulAdd(ValueId, ValueId, ValueId),
    /// `a + i*b`, where `b` is real.
    AddTimesI(ValueId, ValueId),
}

impl Op {
    pub(super) fn operands(self) -> impl Iterator<Item = ValueId> {
        let ids = match self {
            Self::Constant(_) | Self::Input(_) => [None; 3],
            Self::Add(a, b)
            | Self::Sub(a, b)
            | Self::Mul(a, b)
            | Self::Div(a, b)
            | Self::Pow(a, b)
            | Self::SquareAdd(a, b)
            | Self::AddTimesI(a, b) => [Some(a), Some(b), None],
            Self::Neg(a)
            | Self::Powi(a, _)
            | Self::Call(_, a)
            | Self::Re(a)
            | Self::Im(a)
            | Self::Abs(a)
            | Self::AbsRe(a)
            | Self::Random(a, _)
            | Self::Square(a)
            | Self::PowerReciprocal(a) => [Some(a), None, None],
            Self::NthRoot(a, b, c) | Self::MulAdd(a, b, c) => [Some(a), Some(b), Some(c)],
        };
        ids.into_iter().flatten()
    }

    fn map_operands(self, f: impl Fn(ValueId) -> ValueId) -> Self {
        match self {
            Self::Constant(_) | Self::Input(_) => self,
            Self::Add(a, b) => Self::Add(f(a), f(b)),
            Self::Sub(a, b) => Self::Sub(f(a), f(b)),
            Self::Mul(a, b) => Self::Mul(f(a), f(b)),
            Self::Div(a, b) => Self::Div(f(a), f(b)),
            Self::Pow(a, b) => Self::Pow(f(a), f(b)),
            Self::Neg(a) => Self::Neg(f(a)),
            Self::Powi(a, k) => Self::Powi(f(a), k),
            Self::Call(func, a) => Self::Call(func, f(a)),
            Self::Re(a) => Self::Re(f(a)),
            Self::Im(a) => Self::Im(f(a)),
            Self::Abs(a) => Self::Abs(f(a)),
            Self::AbsRe(a) => Self::AbsRe(f(a)),
            Self::NthRoot(a, b, c) => Self::NthRoot(f(a), f(b), f(c)),
            Self::Random(a, site) => Self::Random(f(a), site),
            Self::Square(a) => Self::Square(f(a)),
            Self::PowerReciprocal(a) => Self::PowerReciprocal(f(a)),
            Self::SquareAdd(a, b) => Self::SquareAdd(f(a), f(b)),
            Self::MulAdd(a, b, c) => Self::MulAdd(f(a), f(b), f(c)),
            Self::AddTimesI(a, b) => Self::AddTimesI(f(a), f(b)),
        }
    }
}

/// Whether the imaginary part of a value is always zero.
///
/// It must then be `+0`, never `-0`, or a negative number would sit on the wrong side of
/// the branch cuts of functions such as the logarithm.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ValueType {
    Real,
    Complex,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Value {
    pub op: Op,
    pub ty: ValueType,
}

/// A compiled expression in static single assignment form.
#[derive(Clone, Debug, PartialEq)]
pub struct FormulaIr {
    values: Vec<Value>,
    result: ValueId,
}

impl FormulaIr {
    pub fn values(&self) -> &[Value] {
        &self.values
    }

    pub fn result(&self) -> ValueId {
        self.result
    }

    pub fn reads(&self, input: Input) -> bool {
        self.values.iter().any(|v| v.op == Op::Input(input))
    }

    pub fn is_random(&self) -> bool {
        self.values.iter().any(|v| matches!(v.op, Op::Random(..)))
    }

    /// Marks the values that depend on any of `inputs`. Random numbers change with every
    /// iteration, so they always count.
    pub(super) fn depending_on(&self, inputs: &[Input]) -> Vec<bool> {
        let mut depends = Vec::with_capacity(self.values.len());
        for v in &self.values {
            let own = match v.op {
                Op::Input(i) => inputs.contains(&i),
                Op::Random(..) => true,
                _ => false,
            };
            depends.push(own || v.op.operands().any(|o| depends[o as usize]));
        }
        depends
    }

    /// True if the expression is complex-differentiable in `z`, `c` and `p` wherever its
    /// functions are.
    pub fn is_holomorphic(&self) -> bool {
        let depends = self.depending_on(&[Input::Z, Input::C, Input::P]);
        self.values.iter().zip(depends).all(|(v, depends)| {
            !(depends
                && matches!(
                    v.op,
                    Op::Re(_) | Op::Im(_) | Op::Abs(_) | Op::AbsRe(_) | Op::Random(..)
                ))
        })
    }

    /// True if conjugating `z`, `c` and `p` conjugates the result exactly, apart from the
    /// signs of zeros. The image then mirrors across the real axis.
    ///
    /// Some formulas are refused although they mirror. The sign of an imaginary part
    /// (`im`) isn't followed, and functions with branch cuts depend on the signs of zeros.
    pub fn mirrors(&self) -> bool {
        let mut mirrors: Vec<bool> = Vec::with_capacity(self.values.len());
        for v in &self.values {
            let own = match v.op {
                Op::Input(_) => true,
                Op::Constant(c) => c.im == 0.0,
                Op::Add(..)
                | Op::Sub(..)
                | Op::Mul(..)
                | Op::Div(..)
                | Op::Neg(_)
                | Op::Powi(..)
                | Op::Re(_)
                | Op::Abs(_)
                | Op::AbsRe(_)
                | Op::Square(_)
                | Op::PowerReciprocal(_)
                | Op::SquareAdd(..)
                | Op::MulAdd(..) => true,
                Op::Call(function, _) => match function {
                    Function::Exp
                    | Function::Sin
                    | Function::Cos
                    | Function::Tan
                    | Function::Cot
                    | Function::Sinh
                    | Function::Cosh
                    | Function::Tanh
                    | Function::Coth => true,
                    Function::Ln
                    | Function::Log2
                    | Function::Log10
                    | Function::Sqrt
                    | Function::Asin
                    | Function::Acos
                    | Function::Atan
                    | Function::Acot => false,
                },
                Op::Im(_) | Op::Pow(..) | Op::NthRoot(..) | Op::Random(..) | Op::AddTimesI(..) => {
                    false
                }
            };
            mirrors.push(own && v.op.operands().all(|o| mirrors[o as usize]));
        }
        mirrors[self.result as usize]
    }

    /// The derivative with respect to `input`, holding the others fixed. `None` unless the
    /// expression is a polynomial in it.
    pub fn derivative(&self, input: Input) -> Option<Self> {
        let depends = self.depending_on(&[input]);
        let mut b = Builder::default();
        // Each value, and its derivative if that isn't zero.
        let mut map: Vec<(ValueId, Option<ValueId>)> = Vec::with_capacity(self.values.len());
        for (v, depends) in self.values.iter().zip(depends) {
            let value = b.push(v.op.map_operands(|o| map[o as usize].0));
            let at = |o: ValueId| map[o as usize];
            let slope = match v.op {
                _ if !depends => None,
                Op::Input(_) => Some(b.constant(Complex::ONE)),
                Op::Add(x, y) => match (at(x).1, at(y).1) {
                    (Some(dx), Some(dy)) => Some(b.push(Op::Add(dx, dy))),
                    (dx, dy) => dx.or(dy),
                },
                Op::Sub(x, y) => match (at(x).1, at(y).1) {
                    (Some(dx), Some(dy)) => Some(b.push(Op::Sub(dx, dy))),
                    (dx, dy) => dx.or_else(|| dy.map(|dy| b.push(Op::Neg(dy)))),
                },
                Op::Neg(x) => at(x).1.map(|dx| b.push(Op::Neg(dx))),
                Op::Mul(x, y) => {
                    let ((x, dx), (y, dy)) = (at(x), at(y));
                    let left = dx.map(|dx| b.times(dx, y));
                    let right = dy.map(|dy| b.times(dy, x));
                    match (left, right) {
                        (Some(l), Some(r)) => Some(b.push(Op::Add(l, r))),
                        (l, r) => l.or(r),
                    }
                }
                Op::Div(x, y) if at(y).1.is_none() => {
                    let y = at(y).0;
                    at(x).1.map(|dx| b.push(Op::Div(dx, y)))
                }
                Op::Powi(x, 0) => at(x).1.and(None),
                Op::Powi(x, k) if k > 0 => {
                    let (x, dx) = at(x);
                    let k_id = b.constant(Complex::real(f64::from(k)));
                    let power = b.push(Op::Powi(x, k - 1));
                    let outer = if k == 1 { k_id } else { b.times(k_id, power) };
                    dx.map(|dx| b.times(dx, outer))
                }
                _ => return None,
            };
            map.push((value, slope));
        }
        let result = map[self.result as usize].1;
        let result = result.unwrap_or_else(|| b.constant(Complex::ZERO));
        Some(b.finish(result))
    }

    /// Replaces integer powers with squarings and multiplications.
    pub fn expand_powers(&self) -> Self {
        let mut b = Builder::default();
        let mut map: Vec<ValueId> = Vec::with_capacity(self.values.len());
        for v in &self.values {
            let op = v.op.map_operands(|o| map[o as usize]);
            let id = match op {
                Op::Powi(base, exponent) => b.power(base, exponent),
                _ => b.push(op),
            };
            map.push(id);
        }
        b.finish(map[self.result as usize])
    }

    /// Merges pairs of operations into one, so that the interpreter dispatches less often.
    /// Every result keeps the same bits.
    pub fn fuse(&self) -> Self {
        let mut uses = vec![0u32; self.values.len()];
        uses[self.result as usize] = 1;
        for o in self.values.iter().flat_map(|v| v.op.operands()) {
            uses[o as usize] += 1;
        }
        let varies = self.depending_on(&[Input::Z, Input::P, Input::N]);
        // The sum of `term` and `other` as one operation. A shared term has to be computed
        // anyway, a fixed one belongs before the loop, and a real one needs its imaginary
        // part cleared.
        let merge = |term: ValueId, other: ValueId| {
            let i = term as usize;
            if uses[i] != 1 || !varies[i] || self.values[i].ty == ValueType::Real {
                return None;
            }
            let times_i = |k: ValueId, v: ValueId| {
                // Not `-0 + i`, which can give a zero of the other sign.
                let is_i = matches!(self.values[k as usize].op,
                    Op::Constant(k) if k.re.to_bits() == 0 && k.im == 1.0);
                is_i && self.values[v as usize].ty == ValueType::Real
            };
            match self.values[i].op {
                Op::Square(a) => Some(Op::SquareAdd(a, other)),
                Op::Mul(a, b) if times_i(a, b) => Some(Op::AddTimesI(other, b)),
                Op::Mul(a, b) if times_i(b, a) => Some(Op::AddTimesI(other, a)),
                Op::Mul(a, b) => Some(Op::MulAdd(a, b, other)),
                _ => None,
            }
        };
        let mut b = Builder::default();
        let mut map: Vec<ValueId> = Vec::with_capacity(self.values.len());
        for v in &self.values {
            let op = match v.op {
                Op::Add(x, y) => merge(x, y).or_else(|| merge(y, x)).unwrap_or(v.op),
                op => op,
            };
            map.push(b.push(op.map_operands(|o| map[o as usize])));
        }
        b.finish(map[self.result as usize])
    }
}

/// Key that identifies equal operations. Constants compare by bits, so that `0` and `-0`
/// stay distinct.
#[derive(PartialEq, Eq, Hash)]
struct OpKey(u8, u64, u64, u64);

fn op_key(op: Op) -> OpKey {
    let two = |tag, a: ValueId, b: ValueId| OpKey(tag, a.into(), b.into(), 0);
    match op {
        Op::Constant(c) => OpKey(0, c.re.to_bits(), c.im.to_bits(), 0),
        Op::Input(i) => OpKey(1, i as u64, 0, 0),
        // Addition and multiplication give the same bits in either order.
        Op::Add(a, b) => two(2, a.min(b), a.max(b)),
        Op::Mul(a, b) => two(3, a.min(b), a.max(b)),
        Op::Sub(a, b) => two(4, a, b),
        Op::Div(a, b) => two(5, a, b),
        Op::Neg(a) => two(6, a, 0),
        Op::Powi(a, k) => OpKey(7, a.into(), k as u64, 0),
        Op::Pow(a, b) => two(8, a, b),
        Op::Call(f, a) => OpKey(9, f as u64, a.into(), 0),
        Op::Re(a) => two(10, a, 0),
        Op::Im(a) => two(11, a, 0),
        Op::Abs(a) => two(12, a, 0),
        Op::AbsRe(a) => two(13, a, 0),
        Op::NthRoot(a, b, c) => OpKey(14, a.into(), b.into(), c.into()),
        Op::Random(a, site) => two(15, a, site),
        Op::Square(a) => two(16, a, 0),
        Op::PowerReciprocal(a) => two(17, a, 0),
        Op::SquareAdd(a, b) => two(18, a, b),
        Op::MulAdd(a, b, c) => OpKey(19, a.into(), b.into(), c.into()),
        Op::AddTimesI(a, b) => two(20, a, b),
    }
}

/// Appends operations while folding constants and sharing repeated ones.
#[derive(Default)]
pub(super) struct Builder {
    values: Vec<Value>,
    known: HashMap<OpKey, ValueId>,
}

impl Builder {
    pub fn len(&self) -> usize {
        self.values.len()
    }

    pub fn constant(&mut self, c: Complex) -> ValueId {
        self.push(Op::Constant(c))
    }

    pub fn as_constant(&self, id: ValueId) -> Option<Complex> {
        match self.values[id as usize].op {
            Op::Constant(c) => Some(c),
            _ => None,
        }
    }

    fn is_real(&self, id: ValueId) -> bool {
        self.values[id as usize].ty == ValueType::Real
    }

    pub fn push(&mut self, op: Op) -> ValueId {
        // The parts of a real value need no work.
        let op = match op {
            Op::Re(a) if self.is_real(a) => return a,
            Op::Im(a) if self.is_real(a) => Op::Constant(Complex::ZERO),
            Op::Abs(a) if self.is_real(a) => Op::AbsRe(a),
            _ => op,
        };
        let op = match op {
            Op::AbsRe(a) => match self.values[a as usize].op {
                Op::Re(whole) => Op::AbsRe(whole),
                _ => op,
            },
            _ => op,
        };
        let op = match (op, self.fold(op)) {
            (Op::Constant(c), _) | (_, Some(c)) if c.im == 0.0 => Op::Constant(Complex::real(c.re)),
            (_, Some(c)) => Op::Constant(c),
            _ => op,
        };
        let key = op_key(op);
        if let Some(&id) = self.known.get(&key) {
            return id;
        }
        let ty = self.type_of(op);
        let id = self.values.len() as ValueId;
        self.values.push(Value { op, ty });
        self.known.insert(key, id);
        id
    }

    /// The product, without multiplying by one.
    fn times(&mut self, a: ValueId, b: ValueId) -> ValueId {
        if self.as_constant(a) == Some(Complex::ONE) {
            b
        } else if self.as_constant(b) == Some(Complex::ONE) {
            a
        } else {
            self.push(Op::Mul(a, b))
        }
    }

    fn type_of(&self, op: Op) -> ValueType {
        let real = match op {
            Op::Constant(c) => c.im == 0.0,
            Op::Input(i) => i == Input::N,
            Op::Add(..)
            | Op::Sub(..)
            | Op::Mul(..)
            | Op::Div(..)
            | Op::Neg(_)
            | Op::Powi(..)
            | Op::Square(_)
            | Op::PowerReciprocal(_)
            | Op::SquareAdd(..)
            | Op::MulAdd(..) => op.operands().all(|o| self.is_real(o)),
            Op::Re(_) | Op::Im(_) | Op::Abs(_) | Op::AbsRe(_) | Op::Random(..) => true,
            Op::Pow(..) | Op::Call(..) | Op::NthRoot(..) | Op::AddTimesI(..) => false,
        };
        if real {
            ValueType::Real
        } else {
            ValueType::Complex
        }
    }

    /// Computes `op` now if all its operands are constant.
    fn fold(&self, op: Op) -> Option<Complex> {
        if matches!(op, Op::Constant(_) | Op::Input(_) | Op::Random(..)) {
            return None;
        }
        let mut args = [Complex::ZERO; 3];
        for (arg, o) in args.iter_mut().zip(op.operands()) {
            *arg = self.as_constant(o)?;
        }
        let [a, b, c] = args;
        Some(match op {
            Op::Constant(_) | Op::Input(_) | Op::Random(..) => return None,
            Op::Add(..) => a.add(b),
            Op::Sub(..) => a.sub(b),
            Op::Mul(..) => a.mul(b),
            Op::Div(..) => a.div(b),
            Op::Neg(_) => a.neg(),
            Op::Powi(_, k) => fold_power(a, k),
            Op::Pow(..) => a.pow(b),
            Op::Call(f, _) => f.apply(a),
            Op::Re(_) => Complex::real(a.re),
            Op::Im(_) => Complex::real(a.im),
            Op::Abs(_) => Complex::real(a.modulus()),
            Op::AbsRe(_) => Complex::real(a.re.abs()),
            Op::NthRoot(..) => a.nth_root(b, c),
            Op::Square(_) => a.square(),
            Op::PowerReciprocal(_) => a.power_reciprocal(),
            Op::SquareAdd(..) => a.square().add(b),
            Op::MulAdd(..) => a.mul(b).add(c),
            Op::AddTimesI(..) => a.add_times_i(b),
        })
    }

    /// Multiplies out `base ^ exponent` from the highest bit down.
    fn power(&mut self, base: ValueId, exponent: i32) -> ValueId {
        let magnitude = exponent.unsigned_abs();
        if magnitude == 0 {
            return self.constant(Complex::ONE);
        }
        let mut acc = base;
        for bit in (0..magnitude.ilog2()).rev() {
            acc = self.push(Op::Square(acc));
            if magnitude >> bit & 1 == 1 {
                acc = self.push(Op::Mul(acc, base));
            }
        }
        if exponent < 0 {
            acc = self.push(Op::PowerReciprocal(acc));
        }
        acc
    }

    /// Drops operations that `result` does not use.
    pub fn finish(self, result: ValueId) -> FormulaIr {
        let mut used = vec![false; self.values.len()];
        used[result as usize] = true;
        for i in (0..self.values.len()).rev() {
            if used[i] {
                for o in self.values[i].op.operands() {
                    used[o as usize] = true;
                }
            }
        }
        let mut map = vec![0; self.values.len()];
        let mut values = Vec::new();
        for (i, v) in self.values.iter().enumerate() {
            if used[i] {
                map[i] = values.len() as ValueId;
                values.push(Value {
                    op: v.op.map_operands(|o| map[o as usize]),
                    ty: v.ty,
                });
            }
        }
        FormulaIr {
            values,
            result: map[result as usize],
        }
    }
}

fn fold_power(a: Complex, k: i32) -> Complex {
    let mut b = Builder::default();
    let base = b.constant(a);
    let id = b.power(base, k);
    b.as_constant(id).unwrap_or(Complex::ONE)
}
