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

//! Compiler for formulas typed by the user, in the language of the original XaoS.
//!
//! Text becomes tokens ([`lexer`]), a syntax tree ([`parser`]), a typed intermediate
//! representation ([`ir`]) and finally a program for the interpreter ([`vm`]). The
//! [plan](../../../../docs/plans/complete/user-formula-compiler.md) describes the language and
//! how it differs from upstream.

mod error;
pub mod ir;
mod lexer;
mod lower;
mod math;
mod parser;
mod real;
pub mod taylor;
#[cfg(test)]
mod tests;
mod vm;

pub use error::{FormulaError, FormulaErrorKind, FormulaField};
pub use lower::DEEP_ZOOM_FUNCTIONS;
pub use math::Complex;
pub(crate) use math::{exp_rest, sin_cos_rests};
pub(crate) use vm::limited;
pub use vm::{Lanes, OrbitEnd};

use ir::{FormulaIr, Input, Op};
use taylor::{Differences, TaylorProgram};
use vm::{Program, Slopes};

/// Longest accepted expression, in bytes.
pub const MAX_SOURCE_LEN: usize = 1024;
/// Deepest accepted nesting of parentheses and signs.
pub const MAX_NESTING: usize = 64;
/// Most operations in the intermediate representation.
pub const MAX_OPERATIONS: usize = 256;

/// Source and compiled form of a user formula.
///
/// Two formulas are equal when their text is equal.
#[derive(Clone, Debug)]
pub struct UserFormula {
    formula: String,
    initial: String,
    ir: FormulaIr,
    step: Program,
    /// `None` if the orbit begins at the default starting value.
    start: Option<Program>,
    /// `None` if there is no `start`.
    start_ir: Option<FormulaIr>,
    /// The value of `start` if it is a constant, which saves running it for every group.
    start_constant: Option<Complex>,
    deep_zoom: bool,
    /// Only polynomials have it.
    slopes: Option<Slopes>,
    /// The same for `start`.
    start_slopes: Option<Slopes>,
    mirrors: bool,
    periodicity: bool,
}

impl PartialEq for UserFormula {
    fn eq(&self, other: &Self) -> bool {
        self.formula == other.formula && self.initial == other.initial
    }
}

impl Eq for UserFormula {}

impl UserFormula {
    pub const DEFAULT_FORMULA: &'static str = "(abs(re(z))+i*abs(im(z)))^2+c";
    pub const DEFAULT_INITIAL: &'static str = "0";

    /// Compiles a formula and its initial value. A blank `initial` starts the orbit at
    /// the default starting value, as does the expression `z`.
    pub fn compile(formula: &str, initial: &str) -> Result<Self, FormulaError> {
        let (ir, step) = compile_expression(formula)?;
        let mut mirrors = ir.mirrors();
        let (start_ir, start) = if initial.trim().is_empty() {
            (None, None)
        } else {
            let (start_ir, program) = compile_expression(initial).map_err(|e| FormulaError {
                field: FormulaField::Initial,
                ..e
            })?;
            mirrors &= start_ir.mirrors();
            (Some(start_ir), Some(program))
        };
        let differences = Differences { z: true, c: true };
        // Zero to a negative power is zero here, which has no useful difference. If orbits
        // begin there, all pixels would have to be computed directly.
        let start_constant = start_ir.as_ref().and_then(|ir| {
            let Op::Constant(c) = ir.values()[ir.result() as usize].op else {
                return None;
            };
            Some(c)
        });
        let begins_at_zero = start_constant == Some(Complex::ZERO);
        let negative_power = |v: &ir::Value| matches!(v.op, Op::Powi(_, power) if power < 0);
        let deep_zoom = !(begins_at_zero && ir.values().iter().any(negative_power))
            && TaylorProgram::new(&ir, differences).is_some()
            && start_ir
                .as_ref()
                .is_none_or(|ir| TaylorProgram::for_start(ir, differences).is_some());
        let slopes = deep_zoom.then(|| slopes(&ir)).flatten();
        let start_slopes = start_ir.as_ref().and_then(self::slopes);
        let periodicity = !(ir.reads(Input::P) || ir.reads(Input::N) || ir.is_random());
        Ok(Self {
            formula: formula.to_string(),
            initial: initial.to_string(),
            ir,
            step,
            start,
            start_ir,
            start_constant,
            deep_zoom,
            slopes,
            start_slopes,
            mirrors,
            periodicity,
        })
    }

    pub fn formula(&self) -> &str {
        &self.formula
    }

    pub fn initial(&self) -> &str {
        &self.initial
    }

    /// The iterated expression, for analysis and native code.
    pub fn ir(&self) -> &FormulaIr {
        &self.ir
    }

    /// The expression for the first value, unless the orbit begins at the default one.
    pub fn start_ir(&self) -> Option<&FormulaIr> {
        self.start_ir.as_ref()
    }

    /// True if perturbation can draw the formula beyond the depth of `f64`. It must be a
    /// polynomial in `z` and `c`, but can also take real parts and their absolute values,
    /// divide, and use `exp`, `sin`, `cos`, `sinh` and `cosh`.
    pub fn supports_deep_zoom(&self) -> bool {
        self.deep_zoom
    }

    /// True if the distance to the edge of the set can be estimated, which needs a
    /// polynomial.
    pub fn supports_distance_estimation(&self) -> bool {
        self.slopes.is_some() && (self.start.is_none() || self.start_slopes.is_some())
    }

    /// True if returning to an earlier `z` means that the orbit repeats.
    pub fn supports_periodicity(&self) -> bool {
        self.periodicity
    }

    /// True if conjugating the point, `c` and the default starting value conjugates the
    /// whole orbit. The image then mirrors across the real axis.
    pub fn mirrors(&self) -> bool {
        self.mirrors
    }

    /// The fastest number of points to iterate together: four or eight.
    pub fn lanes(&self) -> usize {
        self.step.lanes()
    }

    /// The first value of each orbit, given the default starting value and `c`.
    pub fn start<const L: usize>(&self, default: Lanes<L>, c: Lanes<L>) -> Lanes<L> {
        match (&self.start, self.start_constant) {
            (_, Some(value)) => Lanes::splat(value),
            (Some(program), None) => program.evaluate(default, default, c, Lanes::ZERO, 0),
            (None, None) => default,
        }
    }

    /// Computes one step of the orbit that began at `start`, where `step` counts from 1.
    /// In the formula, `n` is 1, 1, 2, 3 and so on, as in XaoS.
    pub fn step<const L: usize>(
        &self,
        start: Lanes<L>,
        z: Lanes<L>,
        c: Lanes<L>,
        p: Lanes<L>,
        step: u32,
    ) -> Lanes<L> {
        self.step.evaluate(start, z, c, p, step)
    }

    /// Iterates from `z` until `|z|²` reaches `bailout_sq` or is no longer a number, or
    /// the limit is reached. `detect_cycles` stops early when `z` repeats exactly, and is
    /// valid only if [`Self::supports_periodicity`] is true.
    pub fn iterate<const L: usize>(
        &self,
        z: Lanes<L>,
        c: Lanes<L>,
        max_iterations: u32,
        bailout_sq: f64,
        detect_cycles: bool,
    ) -> [OrbitEnd; L] {
        self.step
            .iterate(z, c, max_iterations, bailout_sq, detect_cycles)
    }
}

impl UserFormula {
    /// How the first value changes when the default one and `c` both move by `d`.
    pub(crate) fn start_slope(&self, default: Complex, c: Complex, d: Complex) -> Complex {
        let Some(slopes) = &self.start_slopes else {
            return d;
        };
        let at = |program: &Program| {
            let (default, c) = (Lanes::<1>::splat(default), Lanes::splat(c));
            program.evaluate(default, default, c, Lanes::ZERO, 0).get(0)
        };
        at(&slopes.by_z).add(at(&slopes.by_c)).mul(d)
    }

    /// Like [`Self::iterate`] for one point, and also returns how `z` changes when the first
    /// value moves by `dz` and `c` by `dc`. The slope is infinite if it can't be computed.
    #[allow(clippy::too_many_arguments)]
    pub(crate) fn iterate_with_slope(
        &self,
        z: Complex,
        c: Complex,
        dz: Complex,
        dc: Complex,
        max_iterations: u32,
        bailout_sq: f64,
        detect_cycles: bool,
    ) -> (OrbitEnd, Complex) {
        match &self.slopes {
            Some(slopes) => self.step.iterate_with_slope(
                slopes,
                z,
                c,
                dz,
                dc,
                max_iterations,
                bailout_sq,
                detect_cycles,
            ),
            None => {
                let (z, c) = (Lanes::splat(z), Lanes::splat(c));
                let [end] = self.iterate(z, c, max_iterations, bailout_sq, detect_cycles);
                (end, Complex::real(f64::INFINITY))
            }
        }
    }
}

/// `None` unless the expression is a polynomial.
fn slopes(ir: &FormulaIr) -> Option<Slopes> {
    // Only random numbers use the seed, and polynomials have none.
    let program = |input| Program::new(&ir.derivative(input)?, 0).ok();
    Some(Slopes {
        by_z: program(Input::Z)?,
        by_c: program(Input::C)?,
    })
}

fn compile_expression(text: &str) -> Result<(FormulaIr, Program), FormulaError> {
    let ast = parser::parse(text)?;
    let seed = text_seed(text);
    let ir = lower::lower(&ast, seed)?;
    let program = Program::new(&ir, seed).map_err(|kind| FormulaError::new(kind, 0..text.len()))?;
    Ok((ir, program))
}

/// FNV-1a hash of the text without case or spaces, so that both forms of a formula get
/// the same random numbers.
fn text_seed(text: &str) -> u64 {
    text.bytes()
        .filter(|b| !b.is_ascii_whitespace())
        .fold(0xCBF2_9CE4_8422_2325, |h, b| {
            (h ^ u64::from(b.to_ascii_lowercase())).wrapping_mul(0x0100_0000_01B3)
        })
}
