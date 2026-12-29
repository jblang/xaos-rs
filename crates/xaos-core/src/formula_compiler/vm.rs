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

//! Register interpreter for [`FormulaIr`], running one point or four in lockstep.
//!
//! Registers live in a fixed array on the stack, so evaluation never allocates. Values
//! that don't change during an orbit are computed once before the loop.

use super::error::FormulaErrorKind;
use super::ir::{FormulaIr, Function, Input, Op, ValueId, ValueType};
use super::math::{self, random, Complex};

type Reg = u8;

/// One complex value per lane, with the parts stored separately for vectorization.
#[derive(Clone, Copy, Debug)]
pub struct Lanes<const L: usize> {
    pub re: [f64; L],
    pub im: [f64; L],
}

impl<const L: usize> Lanes<L> {
    pub const ZERO: Self = Self {
        re: [0.0; L],
        im: [0.0; L],
    };

    #[inline(always)]
    pub fn splat(v: Complex) -> Self {
        Self {
            re: [v.re; L],
            im: [v.im; L],
        }
    }

    #[inline(always)]
    pub fn get(&self, lane: usize) -> Complex {
        Complex::new(self.re[lane], self.im[lane])
    }

    #[inline(always)]
    pub fn set(&mut self, lane: usize, v: Complex) {
        self.re[lane] = v.re;
        self.im[lane] = v.im;
    }

    #[inline(always)]
    pub fn map(self, f: impl Fn(Complex) -> Complex) -> Self {
        let mut out = Self::ZERO;
        for lane in 0..L {
            out.set(lane, f(self.get(lane)));
        }
        out
    }

    #[inline(always)]
    pub(super) fn zip(self, b: Self, f: impl Fn(Complex, Complex) -> Complex) -> Self {
        let mut out = Self::ZERO;
        for lane in 0..L {
            out.set(lane, f(self.get(lane), b.get(lane)));
        }
        out
    }
}

/// An operation with its operand types already decided.
#[derive(Clone, Copy, Debug)]
enum Code {
    Add(Reg, Reg),
    Sub(Reg, Reg),
    Mul(Reg, Reg),
    /// The second operand is real.
    MulReal(Reg, Reg),
    Div(Reg, Reg),
    /// The second operand is real.
    DivReal(Reg, Reg),
    Neg(Reg),
    Square(Reg),
    PowerReciprocal(Reg),
    Pow(Reg, Reg),
    Call(Function, Reg),
    Re(Reg),
    Im(Reg),
    Abs(Reg),
    AbsRe(Reg),
    NthRoot(Reg, Reg, Reg),
    Random(Reg, u32),
    SquareAdd(Reg, Reg),
    MulAdd(Reg, Reg, Reg),
    /// The second operand is real.
    MulRealAdd(Reg, Reg, Reg),
    /// The second operand is real.
    AddTimesI(Reg, Reg),
}

#[derive(Clone, Copy, Debug)]
struct Instruction {
    code: Code,
    out: Reg,
    /// Clear the sign that arithmetic can leave on a zero imaginary part.
    real: bool,
}

/// Registers with a fixed meaning. Constants follow.
const REG_Z: Reg = 0;
const REG_C: Reg = 1;
const REG_P: Reg = 2;
const REG_N: Reg = 3;
const FIRST_FREE: usize = 4;

/// Executable form of one expression.
#[derive(Clone, Debug)]
pub(super) struct Program {
    constants: Vec<(Reg, Complex)>,
    /// Runs once per orbit.
    setup: Vec<Instruction>,
    /// Runs every iteration.
    body: Vec<Instruction>,
    result: Reg,
    registers: usize,
    seed: u64,
    /// Only arithmetic, so eight points take little longer than four.
    arithmetic: bool,
    reads_p: bool,
    reads_n: bool,
}

impl Program {
    pub fn new(ir: &FormulaIr, seed: u64) -> Result<Self, FormulaErrorKind> {
        Self::from_expanded(&ir.expand_powers().fuse(), seed)
    }

    /// Compiles an expression without integer powers.
    pub(super) fn from_expanded(ir: &FormulaIr, seed: u64) -> Result<Self, FormulaErrorKind> {
        let values = ir.values();
        let varies = ir.depending_on(&[Input::Z, Input::P, Input::N]);

        // The last body operation that reads each value. Values from outside the body
        // are never released, because the next iteration reads them again.
        let mut last_use = vec![usize::MAX; values.len()];
        for (i, v) in values.iter().enumerate() {
            if varies[i] {
                for o in v.op.operands() {
                    last_use[o as usize] = i;
                }
            }
        }
        last_use[ir.result() as usize] = usize::MAX;

        let mut program = Self {
            constants: Vec::new(),
            setup: Vec::new(),
            body: Vec::new(),
            result: 0,
            registers: FIRST_FREE,
            seed,
            arithmetic: false,
            reads_p: ir.reads(Input::P),
            reads_n: ir.reads(Input::N),
        };
        let mut regs: Vec<Reg> = vec![0; values.len()];

        // Permanent registers first: constants and values that stay fixed.
        for (i, v) in values.iter().enumerate() {
            match v.op {
                Op::Input(input) => {
                    regs[i] = match input {
                        Input::Z => REG_Z,
                        Input::C => REG_C,
                        Input::P => REG_P,
                        Input::N => REG_N,
                    };
                }
                Op::Constant(c) => {
                    regs[i] = program.new_register()?;
                    program.constants.push((regs[i], c));
                }
                _ if !varies[i] => {
                    let out = program.new_register()?;
                    let code = select(v.op, ir, &regs);
                    let real = v.ty == ValueType::Real;
                    program.setup.push(Instruction { code, out, real });
                    regs[i] = out;
                }
                _ => {}
            }
        }

        let mut free: Vec<Reg> = Vec::new();
        let mut last_computed = None;
        for (i, v) in values.iter().enumerate() {
            if !varies[i] || matches!(v.op, Op::Input(_)) {
                continue;
            }
            let code = select(v.op, ir, &regs);
            // Operands are read before the result is written, so their registers can be
            // reused at once.
            let mut released = [None; 3];
            for (slot, o) in released.iter_mut().zip(v.op.operands()) {
                let o = o as usize;
                let temporary = varies[o] && !matches!(values[o].op, Op::Input(_));
                if temporary && last_use[o] == i {
                    *slot = Some(regs[o]);
                }
            }
            for reg in released.into_iter().flatten() {
                if !free.contains(&reg) {
                    free.push(reg);
                }
            }
            let out = match free.pop() {
                Some(reg) => reg,
                None => program.new_register()?,
            };
            let real = v.ty == ValueType::Real;
            program.body.push(Instruction { code, out, real });
            regs[i] = out;
            last_computed = Some(i as ValueId);
        }
        program.result = regs[ir.result() as usize];
        // The last operation can replace `z` directly, unless the old `z` becomes `p`.
        if let Some(last) = program.body.last_mut() {
            if last_computed == Some(ir.result()) && !program.reads_p {
                last.out = REG_Z;
                program.result = REG_Z;
            }
        }
        program.arithmetic = !program.body.iter().any(|i| {
            matches!(
                i.code,
                Code::Call(..) | Code::Pow(..) | Code::NthRoot(..) | Code::Random(..)
            )
        });
        Ok(program)
    }

    fn new_register(&mut self) -> Result<Reg, FormulaErrorKind> {
        let reg = Reg::try_from(self.registers).map_err(|_| FormulaErrorKind::TooComplex)?;
        self.registers += 1;
        Ok(reg)
    }

    /// How many points to evaluate together. Functions run one point at a time, so
    /// formulas that use them only lose from waiting for more points to escape.
    pub fn lanes(&self) -> usize {
        if self.arithmetic {
            8
        } else {
            4
        }
    }

    /// Evaluates the expression once. `start` is where the orbit began, and `step` counts
    /// from 1, or is 0 for an initial value.
    pub fn evaluate<const L: usize>(
        &self,
        start: Lanes<L>,
        z: Lanes<L>,
        c: Lanes<L>,
        p: Lanes<L>,
        step: u32,
    ) -> Lanes<L> {
        // As in `iterate`: clearing 256 registers for every group of points costs more
        // than evaluating a short initial value.
        match self.registers {
            0..=16 => self.evaluate_with::<L, 16>(start, z, c, p, step),
            17..=64 => self.evaluate_with::<L, 64>(start, z, c, p, step),
            _ => self.evaluate_with::<L, 256>(start, z, c, p, step),
        }
    }

    pub(super) fn evaluate_with<const L: usize, const R: usize>(
        &self,
        start: Lanes<L>,
        z: Lanes<L>,
        c: Lanes<L>,
        p: Lanes<L>,
        step: u32,
    ) -> Lanes<L> {
        let mut m = Machine::<L, R>::new(self, start, c);
        m.regs[usize::from(REG_Z)] = z;
        m.regs[usize::from(REG_P)] = p;
        m.set_step(step);
        m.run(&self.setup);
        m.run(&self.body);
        m.regs[usize::from(self.result) & (R - 1)]
    }

    #[cfg(test)]
    pub(super) fn registers(&self) -> usize {
        self.registers
    }

    /// Iterates from `z` until every lane escapes or `max_iterations` is reached.
    ///
    /// With `detect_cycles`, a lane also stops when it returns to exactly the same `z`.
    /// It can then never escape, so this only saves time.
    pub fn iterate<const L: usize>(
        &self,
        z: Lanes<L>,
        c: Lanes<L>,
        max_iterations: u32,
        bailout_sq: f64,
        detect_cycles: bool,
    ) -> [OrbitEnd; L] {
        // Clearing registers costs time on short orbits, so use a small file if it fits.
        match self.registers {
            0..=16 => self.iterate_with::<L, 16>(z, c, max_iterations, bailout_sq, detect_cycles),
            17..=64 => self.iterate_with::<L, 64>(z, c, max_iterations, bailout_sq, detect_cycles),
            _ => self.iterate_with::<L, 256>(z, c, max_iterations, bailout_sq, detect_cycles),
        }
    }

    fn iterate_with<const L: usize, const R: usize>(
        &self,
        start: Lanes<L>,
        c: Lanes<L>,
        max_iterations: u32,
        bailout_sq: f64,
        detect_cycles: bool,
    ) -> [OrbitEnd; L] {
        let mut m = Machine::<L, R>::new(self, start, c);
        m.run(&self.setup);

        let mut norm = [0.0; L];
        let mut ends = [OrbitEnd::default(); L];
        let mut active = [true; L];
        let mut remaining = L;
        for lane in 0..L {
            norm[lane] = start.get(lane).norm_sqr();
            ends[lane] = OrbitEnd {
                iterations: 0,
                z: start.get(lane),
                norm_sqr: norm[lane],
                previous_norm_sqr: norm[lane],
            };
            // Test for being inside, never for being outside: NaN must count as escaped.
            let inside = norm[lane] < bailout_sq;
            if !inside {
                active[lane] = false;
                remaining -= 1;
            }
        }

        // R. P. Brent's method: compare with a saved value, and save again at powers of two.
        let mut saved = start;
        let mut next_save = 8;
        let mut iteration = 0;
        while remaining > 0 && iteration < max_iterations {
            iteration += 1;
            m.step = iteration;
            if self.reads_n {
                m.set_step(iteration);
            }
            m.run(&self.body);
            let z = m.regs[usize::from(self.result) & (R - 1)];
            if self.reads_p {
                m.regs[usize::from(REG_P)] = m.regs[usize::from(REG_Z)];
            }
            if self.result != REG_Z {
                m.regs[usize::from(REG_Z)] = z;
            }

            let previous = norm;
            let mut inside = true;
            for lane in 0..L {
                norm[lane] = z.re[lane] * z.re[lane] + z.im[lane] * z.im[lane];
                inside &= norm[lane] < bailout_sq;
            }
            if detect_cycles {
                for lane in 0..L {
                    let repeats = z.re[lane].to_bits() == saved.re[lane].to_bits()
                        && z.im[lane].to_bits() == saved.im[lane].to_bits();
                    if repeats && active[lane] && norm[lane] < bailout_sq {
                        active[lane] = false;
                        remaining -= 1;
                        ends[lane] = OrbitEnd {
                            iterations: max_iterations,
                            z: z.get(lane),
                            norm_sqr: norm[lane],
                            previous_norm_sqr: norm[lane],
                        };
                    }
                }
                if iteration == next_save {
                    saved = z;
                    next_save = next_save.saturating_mul(2);
                }
            }
            if inside {
                continue;
            }
            for lane in 0..L {
                let inside = norm[lane] < bailout_sq;
                if math::USE_FAST_FUNCTIONS && !self.arithmetic && !inside {
                    // The other lanes still run. An ordinary value keeps this one from
                    // needing the slow functions for extreme values.
                    m.regs[usize::from(REG_Z)].set(lane, Complex::ONE);
                }
                if active[lane] && !inside {
                    active[lane] = false;
                    remaining -= 1;
                    ends[lane] = OrbitEnd {
                        iterations: iteration,
                        z: z.get(lane),
                        norm_sqr: norm[lane],
                        previous_norm_sqr: previous[lane],
                    };
                }
            }
        }
        for lane in 0..L {
            if active[lane] {
                ends[lane] = OrbitEnd {
                    iterations: max_iterations,
                    z: m.regs[usize::from(REG_Z)].get(lane),
                    norm_sqr: norm[lane],
                    previous_norm_sqr: norm[lane],
                };
            }
        }
        ends
    }
}

/// The derivatives of a formula by `z` and `c`.
#[derive(Clone, Debug)]
pub(super) struct Slopes {
    pub by_z: Program,
    pub by_c: Program,
}

impl Program {
    /// Iterates one point like [`Self::iterate`], and also returns how `z` changes when the
    /// point moves, given how the first `z` and `c` change. A slope that grows too large
    /// becomes infinite.
    #[allow(clippy::too_many_arguments)]
    pub fn iterate_with_slope(
        &self,
        slopes: &Slopes,
        z: Complex,
        c: Complex,
        dz: Complex,
        dc: Complex,
        max_iterations: u32,
        bailout_sq: f64,
        detect_cycles: bool,
    ) -> (OrbitEnd, Complex) {
        let registers = self
            .registers
            .max(slopes.by_z.registers)
            .max(slopes.by_c.registers);
        let limits = (max_iterations, bailout_sq, detect_cycles);
        match registers {
            0..=16 => self.slope_loop::<16>(slopes, z, c, dz, dc, limits),
            17..=64 => self.slope_loop::<64>(slopes, z, c, dz, dc, limits),
            _ => self.slope_loop::<256>(slopes, z, c, dz, dc, limits),
        }
    }

    fn slope_loop<const R: usize>(
        &self,
        slopes: &Slopes,
        start: Complex,
        c: Complex,
        mut dz: Complex,
        dc: Complex,
        (max_iterations, bailout_sq, detect_cycles): (u32, f64, bool),
    ) -> (OrbitEnd, Complex) {
        let programs = [self, &slopes.by_z, &slopes.by_c];
        let mut machines = programs.map(|program| {
            let mut m = Machine::<1, R>::new(program, Lanes::splat(start), Lanes::splat(c));
            m.run(&program.setup);
            m
        });
        let mut end = OrbitEnd {
            iterations: 0,
            z: start,
            norm_sqr: start.norm_sqr(),
            previous_norm_sqr: start.norm_sqr(),
        };
        let mut saved = start;
        let mut next_save = 8;
        while end.norm_sqr < bailout_sq && end.iterations < max_iterations {
            let [z, by_z, by_c] = std::array::from_fn(|i| {
                let m = &mut machines[i];
                m.regs[usize::from(REG_Z)] = Lanes::splat(end.z);
                m.run(&programs[i].body);
                m.regs[usize::from(programs[i].result) & (R - 1)].get(0)
            });
            dz = limited(by_z.mul(dz).add(by_c.mul(dc)));
            end = OrbitEnd {
                iterations: end.iterations + 1,
                z,
                norm_sqr: z.norm_sqr(),
                previous_norm_sqr: end.norm_sqr,
            };
            if detect_cycles && end.norm_sqr < bailout_sq {
                if z.re.to_bits() == saved.re.to_bits() && z.im.to_bits() == saved.im.to_bits() {
                    end.iterations = max_iterations;
                }
                if end.iterations == next_save {
                    saved = z;
                    next_save = next_save.saturating_mul(2);
                }
            }
        }
        (end, dz)
    }
}

/// `slope`, or infinity once it is too large to follow.
#[inline(always)]
pub(crate) fn limited(slope: Complex) -> Complex {
    if slope.re.abs() < 1e150 && slope.im.abs() < 1e150 {
        slope
    } else {
        Complex::real(f64::INFINITY)
    }
}

/// The value of `n` in each step, counted from 1. XaoS updates `n` after it computes a
/// step and before it counts that step, so the first two steps both see 1.
fn formula_n(step: u32) -> f64 {
    f64::from(step.saturating_sub(1).max(1))
}

/// Where an orbit stopped.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct OrbitEnd {
    /// Steps taken. Equal to the limit if the orbit never escaped.
    pub iterations: u32,
    pub z: Complex,
    pub norm_sqr: f64,
    /// `|z|²` one step earlier, for smooth coloring.
    pub previous_norm_sqr: f64,
}

/// Chooses the cheapest instruction for the operand types.
fn select(op: Op, ir: &FormulaIr, regs: &[Reg]) -> Code {
    let r = |id: u32| regs[id as usize];
    let real = |id: u32| ir.values()[id as usize].ty == ValueType::Real;
    match op {
        Op::Add(a, b) => Code::Add(r(a), r(b)),
        Op::Sub(a, b) => Code::Sub(r(a), r(b)),
        Op::Mul(a, b) if real(b) => Code::MulReal(r(a), r(b)),
        Op::Mul(a, b) if real(a) => Code::MulReal(r(b), r(a)),
        Op::Mul(a, b) => Code::Mul(r(a), r(b)),
        Op::Div(a, b) if real(b) => Code::DivReal(r(a), r(b)),
        Op::Div(a, b) => Code::Div(r(a), r(b)),
        Op::Neg(a) => Code::Neg(r(a)),
        Op::Square(a) => Code::Square(r(a)),
        Op::PowerReciprocal(a) => Code::PowerReciprocal(r(a)),
        Op::Pow(a, b) => Code::Pow(r(a), r(b)),
        Op::Call(f, a) => Code::Call(f, r(a)),
        Op::Re(a) => Code::Re(r(a)),
        Op::Im(a) => Code::Im(r(a)),
        Op::Abs(a) => Code::Abs(r(a)),
        Op::AbsRe(a) => Code::AbsRe(r(a)),
        Op::NthRoot(a, b, c) => Code::NthRoot(r(a), r(b), r(c)),
        Op::Random(a, site) => Code::Random(r(a), site),
        Op::SquareAdd(a, b) => Code::SquareAdd(r(a), r(b)),
        Op::MulAdd(a, b, c) if real(b) => Code::MulRealAdd(r(a), r(b), r(c)),
        Op::MulAdd(a, b, c) if real(a) => Code::MulRealAdd(r(b), r(a), r(c)),
        Op::MulAdd(a, b, c) => Code::MulAdd(r(a), r(b), r(c)),
        Op::AddTimesI(a, b) => Code::AddTimesI(r(a), r(b)),
        Op::Constant(_) | Op::Input(_) | Op::Powi(..) => {
            unreachable!("not an executable operation")
        }
    }
}

struct Machine<const L: usize, const R: usize> {
    regs: [Lanes<L>; R],
    start: Lanes<L>,
    seed: u64,
    step: u32,
}

impl<const L: usize, const R: usize> Machine<L, R> {
    #[inline(always)]
    fn new(program: &Program, z: Lanes<L>, c: Lanes<L>) -> Self {
        const { assert!(R.is_power_of_two() && R >= FIRST_FREE) };
        let mut regs = [Lanes::ZERO; R];
        regs[usize::from(REG_Z)] = z;
        regs[usize::from(REG_C)] = c;
        for &(reg, value) in &program.constants {
            regs[usize::from(reg)] = Lanes::splat(value);
        }
        Self {
            regs,
            start: z,
            seed: program.seed,
            step: 0,
        }
    }

    #[inline(always)]
    fn set_step(&mut self, step: u32) {
        self.step = step;
        self.regs[usize::from(REG_N)].re = [formula_n(step); L];
    }

    #[inline(always)]
    fn run(&mut self, code: &[Instruction]) {
        for i in code {
            // Masking proves to the compiler that the index is in range.
            let r = |reg: Reg| self.regs[usize::from(reg) & (R - 1)];
            let mut value = match i.code {
                Code::Add(a, b) => r(a).zip(r(b), Complex::add),
                Code::Sub(a, b) => r(a).zip(r(b), Complex::sub),
                Code::Mul(a, b) => r(a).zip(r(b), Complex::mul),
                Code::MulReal(a, b) => r(a).zip(r(b), Complex::mul_real),
                Code::Div(a, b) => r(a).zip(r(b), Complex::div),
                Code::DivReal(a, b) => r(a).zip(r(b), Complex::div_real),
                Code::Neg(a) => r(a).map(Complex::neg),
                Code::Square(a) => r(a).map(Complex::square),
                Code::PowerReciprocal(a) => r(a).map(Complex::power_reciprocal),
                Code::Pow(a, b) => math::pow(r(a), r(b)),
                Code::Call(f, a) => math::call(f, r(a)),
                Code::Re(a) => r(a).map(|z| Complex::real(z.re)),
                Code::Im(a) => r(a).map(|z| Complex::real(z.im)),
                Code::Abs(a) => r(a).map(|z| Complex::real(z.modulus())),
                Code::AbsRe(a) => r(a).map(|z| Complex::real(z.re.abs())),
                Code::NthRoot(a, n, k) => {
                    let (a, n, k) = (r(a), r(n), r(k));
                    let mut out = Lanes::ZERO;
                    for lane in 0..L {
                        out.set(lane, a.get(lane).nth_root(n.get(lane), k.get(lane)));
                    }
                    out
                }
                Code::SquareAdd(a, b) => r(a).zip(r(b), |a, b| a.square().add(b)),
                Code::MulAdd(a, b, c) => r(a).zip(r(b), Complex::mul).zip(r(c), Complex::add),
                Code::MulRealAdd(a, b, c) => {
                    r(a).zip(r(b), Complex::mul_real).zip(r(c), Complex::add)
                }
                Code::AddTimesI(a, b) => r(a).zip(r(b), Complex::add_times_i),
                Code::Random(a, site) => {
                    let (a, c) = (r(a), r(REG_C));
                    let seed = self.seed ^ u64::from(site);
                    let re = std::array::from_fn(|lane| {
                        a.re[lane] * random(seed, self.start.get(lane), c.get(lane), self.step)
                    });
                    Lanes { re, im: [0.0; L] }
                }
            };
            if i.real {
                value.im = [0.0; L];
            }
            self.regs[usize::from(i.out) & (R - 1)] = value;
        }
    }
}
