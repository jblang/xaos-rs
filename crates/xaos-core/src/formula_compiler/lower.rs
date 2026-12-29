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
// Accepts the formula language of sffe, the XaoS formula parser by Mateusz Malczak.
// The implementation is new. The original:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/sffe/sffe.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/sffe/sffe_cmplx_gsl.cpp
// XaoS is licensed under the GNU General Public License, version 2 or later.

//! Resolves names, checks arguments and turns the syntax tree into [`FormulaIr`].

use core::f64::consts::{E, FRAC_PI_2, PI, TAU};

use super::error::{FormulaError, FormulaErrorKind};
use super::ir::{Builder, FormulaIr, Function, Input, Op, ValueId};
use super::math::Complex;
use super::parser::{Ast, BinaryOp, NodeKind};
use super::MAX_OPERATIONS;
use crate::random::mix;

/// Constant integer exponents up to this size become multiplications.
const MAX_EXPANDED_POWER: f64 = 64.0;

const INPUTS: [(&str, Input); 4] = [
    ("z", Input::Z),
    ("c", Input::C),
    ("p", Input::P),
    ("n", Input::N),
];

const CONSTANTS: [(&str, Complex); 5] = [
    ("i", Complex::new(0.0, 1.0)),
    ("e", Complex::real(E)),
    ("pi", Complex::real(PI)),
    ("pi_2", Complex::real(FRAC_PI_2)),
    ("pi2", Complex::real(TAU)),
];

/// A constant that differs between formulas but never changes for the same text.
const RANDOM_CONSTANT: &str = "rnd";

#[derive(Clone, Copy)]
enum Builtin {
    Unary(Function),
    Re,
    Im,
    Abs,
    AbsRe,
    Square,
    Inverse,
    Pow,
    /// Only the real part of the exponent counts.
    PowReal,
    /// Logarithm with the base first.
    LogBase,
    NthRoot,
    Random,
}

const FUNCTIONS: [(&str, usize, Builtin); 32] = [
    ("abs", 1, Builtin::Abs),
    ("acos", 1, Builtin::Unary(Function::Acos)),
    ("acot", 1, Builtin::Unary(Function::Acot)),
    ("asin", 1, Builtin::Unary(Function::Asin)),
    ("atan", 1, Builtin::Unary(Function::Atan)),
    ("cos", 1, Builtin::Unary(Function::Cos)),
    ("cosh", 1, Builtin::Unary(Function::Cosh)),
    ("cot", 1, Builtin::Unary(Function::Cot)),
    ("coth", 1, Builtin::Unary(Function::Coth)),
    ("exp", 1, Builtin::Unary(Function::Exp)),
    ("im", 1, Builtin::Im),
    ("inv", 1, Builtin::Inverse),
    ("log", 1, Builtin::Unary(Function::Ln)),
    ("log10", 1, Builtin::Unary(Function::Log10)),
    ("log2", 1, Builtin::Unary(Function::Log2)),
    ("logcn", 2, Builtin::LogBase),
    ("logn", 2, Builtin::LogBase),
    ("pow", 2, Builtin::Pow),
    ("powd", 2, Builtin::PowReal),
    ("powdc", 2, Builtin::Pow),
    ("powi", 2, Builtin::Pow),
    ("rabs", 1, Builtin::AbsRe),
    ("rand", 1, Builtin::Random),
    ("re", 1, Builtin::Re),
    ("rtni", 3, Builtin::NthRoot),
    ("sin", 1, Builtin::Unary(Function::Sin)),
    ("sinh", 1, Builtin::Unary(Function::Sinh)),
    ("sqr", 1, Builtin::Square),
    ("sqrt", 1, Builtin::Unary(Function::Sqrt)),
    ("tan", 1, Builtin::Unary(Function::Tan)),
    ("tanh", 1, Builtin::Unary(Function::Tanh)),
    // Accepted spelling of the natural logarithm outside XaoS.
    ("ln", 1, Builtin::Unary(Function::Ln)),
];

/// The functions that keep a formula able to zoom deep, for messages. `sqr`, `inv` and `rabs`
/// also do, but messages name them as whole powers, division and the absolute value of a real
/// number. A test checks this list against [`UserFormula::supports_deep_zoom`].
///
/// [`UserFormula::supports_deep_zoom`]: super::UserFormula::supports_deep_zoom
pub const DEEP_ZOOM_FUNCTIONS: [&str; 7] = ["exp", "sin", "cos", "sinh", "cosh", "re", "im"];

/// Names XaoS accepts but that never worked there.
const UNSUPPORTED: [&str; 7] = ["atan2", "ceil", "deg", "floor", "rad", "sign", "trunc"];

/// The name and number of arguments of each function.
#[cfg(test)]
pub(super) fn functions() -> impl Iterator<Item = (&'static str, usize)> {
    FUNCTIONS
        .iter()
        .map(|(name, arguments, _)| (*name, *arguments))
}

/// True for variables and constants, which multiply when a parenthesis follows.
pub(super) fn is_value_name(name: &str) -> bool {
    INPUTS.iter().any(|(n, _)| *n == name)
        || CONSTANTS.iter().any(|(n, _)| *n == name)
        || name == RANDOM_CONSTANT
}

/// Lowers `ast`. `seed` identifies the formula text for `rnd`.
pub(super) fn lower(ast: &Ast, seed: u64) -> Result<FormulaIr, FormulaError> {
    let mut b = Builder::default();
    let mut ids: Vec<ValueId> = Vec::with_capacity(ast.nodes.len());
    let mut random_calls = 0;
    for node in &ast.nodes {
        let fail = |kind| FormulaError::new(kind, node.span.clone());
        let id = match &node.kind {
            NodeKind::Constant(c) => b.constant(*c),
            NodeKind::Name(name) => lower_name(&mut b, name, seed).map_err(fail)?,
            NodeKind::Negate(a) => b.push(Op::Neg(ids[*a])),
            NodeKind::Binary(op, x, y) => {
                let (x, y) = (ids[*x], ids[*y]);
                match op {
                    BinaryOp::Add => b.push(Op::Add(x, y)),
                    BinaryOp::Sub => b.push(Op::Sub(x, y)),
                    BinaryOp::Mul => b.push(Op::Mul(x, y)),
                    BinaryOp::Div => b.push(Op::Div(x, y)),
                    BinaryOp::Pow => power(&mut b, x, y),
                }
            }
            NodeKind::Call(name, args) => {
                let builtin = find_function(name, args.len()).map_err(fail)?;
                let arg = |i: usize| ids[args[i]];
                match builtin {
                    Builtin::Unary(f) => b.push(Op::Call(f, arg(0))),
                    Builtin::Re => b.push(Op::Re(arg(0))),
                    Builtin::Im => b.push(Op::Im(arg(0))),
                    Builtin::Abs => b.push(Op::Abs(arg(0))),
                    Builtin::AbsRe => b.push(Op::AbsRe(arg(0))),
                    Builtin::Square => b.push(Op::Powi(arg(0), 2)),
                    Builtin::Inverse => {
                        let one = b.constant(Complex::ONE);
                        b.push(Op::Div(one, arg(0)))
                    }
                    Builtin::Pow => power(&mut b, arg(0), arg(1)),
                    Builtin::PowReal => {
                        let exponent = b.push(Op::Re(arg(1)));
                        power(&mut b, arg(0), exponent)
                    }
                    Builtin::LogBase => {
                        let base = b.push(Op::Call(Function::Ln, arg(0)));
                        let value = b.push(Op::Call(Function::Ln, arg(1)));
                        b.push(Op::Div(value, base))
                    }
                    Builtin::NthRoot => b.push(Op::NthRoot(arg(0), arg(1), arg(2))),
                    Builtin::Random => {
                        random_calls += 1;
                        b.push(Op::Random(arg(0), random_calls))
                    }
                }
            }
        };
        if b.len() > MAX_OPERATIONS {
            return Err(fail(FormulaErrorKind::TooComplex));
        }
        ids.push(id);
    }
    // The parser never returns an empty tree.
    Ok(b.finish(ids[ids.len() - 1]))
}

fn lower_name(b: &mut Builder, name: &str, seed: u64) -> Result<ValueId, FormulaErrorKind> {
    if let Some((_, input)) = INPUTS.iter().find(|(n, _)| *n == name) {
        return Ok(b.push(Op::Input(*input)));
    }
    if let Some((_, value)) = CONSTANTS.iter().find(|(n, _)| *n == name) {
        return Ok(b.constant(*value));
    }
    if name == RANDOM_CONSTANT {
        return Ok(b.constant(Complex::real((mix(seed) >> 33) as f64)));
    }
    if FUNCTIONS.iter().any(|(n, ..)| *n == name) {
        return Err(FormulaErrorKind::MissingArguments(name.to_string()));
    }
    if UNSUPPORTED.contains(&name) {
        return Err(FormulaErrorKind::UnsupportedFunction(name.to_string()));
    }
    let names = CONSTANTS.iter().map(|(n, _)| *n);
    let functions = FUNCTIONS.iter().map(|(n, ..)| *n);
    Err(FormulaErrorKind::UnknownVariable {
        name: name.to_string(),
        suggestion: closest(name, names.chain(functions)),
    })
}

fn find_function(name: &str, found: usize) -> Result<Builtin, FormulaErrorKind> {
    let Some((_, expected, builtin)) = FUNCTIONS.iter().find(|(n, ..)| *n == name) else {
        if UNSUPPORTED.contains(&name) {
            return Err(FormulaErrorKind::UnsupportedFunction(name.to_string()));
        }
        return Err(FormulaErrorKind::UnknownFunction {
            name: name.to_string(),
            suggestion: closest(name, FUNCTIONS.iter().map(|(n, ..)| *n)),
        });
    };
    if *expected != found {
        return Err(FormulaErrorKind::WrongArgumentCount {
            name: name.to_string(),
            expected: *expected,
            found,
        });
    }
    Ok(*builtin)
}

fn power(b: &mut Builder, base: ValueId, exponent: ValueId) -> ValueId {
    if let Some(k) = b.as_constant(exponent) {
        if k.im == 0.0 && k.re.fract() == 0.0 && k.re.abs() <= MAX_EXPANDED_POWER {
            return match k.re as i32 {
                0 => b.constant(Complex::ONE),
                1 => base,
                k => b.push(Op::Powi(base, k)),
            };
        }
    }
    b.push(Op::Pow(base, exponent))
}

/// The most similar name, if it is close enough to be a likely typing error.
fn closest(name: &str, candidates: impl Iterator<Item = &'static str>) -> Option<&'static str> {
    let limit = if name.len() <= 3 { 1 } else { 2 };
    candidates
        .filter(|c| c.len() > 1)
        .map(|c| (edit_distance(name, c), c))
        .filter(|(distance, _)| *distance <= limit)
        .min_by_key(|(distance, _)| *distance)
        .map(|(_, c)| c)
}

/// Levenshtein distance.
fn edit_distance(a: &str, b: &str) -> usize {
    let mut row: Vec<usize> = (0..=b.len()).collect();
    for (i, ca) in a.bytes().enumerate() {
        let mut diagonal = row[0];
        row[0] = i + 1;
        for (j, cb) in b.bytes().enumerate() {
            let substitute = diagonal + usize::from(ca != cb);
            diagonal = row[j + 1];
            row[j + 1] = substitute.min(diagonal + 1).min(row[j] + 1);
        }
    }
    row[b.len()]
}
