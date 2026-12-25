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

//! Deep zoom for user formulas made of polynomials, quotients, real parts and folds.
//!
//! The reference orbit stores, for each step, the coefficients that
//! [`TaylorProgram`] computes in high precision. Each pixel then follows its difference
//! from the reference in `f64`.

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

use crate::bigfixed::BigFixed;
use crate::formula_compiler::taylor::{
    Cut, Differences, TaylorMachine, TaylorProgram, Term, MAX_CUTS, MAX_C_DEGREE,
};
use crate::formula_compiler::{exp_rest, limited, sin_cos_rests, Complex, Lanes, UserFormula};
use crate::palette::{AuxSample, FractalSample};

use super::bla::PerturbFormula;
use super::kernels::distance_in_pixels;
use super::orbit::ReferenceOrbit;
use super::perturbation::{diffabs, PerturbationEvaluator};
use super::user_jumps::{FoldJump, JumpTable};

/// A formula that can have a reference orbit.
#[derive(Clone, Debug)]
pub enum OrbitFormula {
    BuiltIn(PerturbFormula),
    User(Arc<UserFormula>),
}

impl From<PerturbFormula> for OrbitFormula {
    fn from(formula: PerturbFormula) -> Self {
        Self::BuiltIn(formula)
    }
}

impl Default for OrbitFormula {
    fn default() -> Self {
        Self::BuiltIn(PerturbFormula::Mandel)
    }
}

/// If every step is `dz' = dz^2 + a dz + l dc` with the same `l`, returns `l`. That covers
/// `z^2+c` and its relatives, whose steps have a faster path.
fn simple_quadratic(terms: &[Term], coefficients: &[[f64; 2]]) -> Option<Complex> {
    if terms != [(2, 0, 0), (1, 0, 0), (0, 1, 0)] {
        return None;
    }
    let steps = coefficients.as_chunks::<3>().0;
    let &[_, _, by_c] = steps.first()?;
    let same = |step: &[[f64; 2]; 3]| step[0] == [1.0, 0.0] && step[2] == by_c;
    steps
        .iter()
        .all(same)
        .then(|| Complex::new(by_c[0], by_c[1]))
}

/// A polynomial of the formula, as the pixel loop uses it.
#[derive(Clone, Debug)]
pub(super) struct Piece {
    /// What the next pieces use of the result. `None` for the last piece.
    pub cut: Option<Cut>,
    /// The powers of each coefficient, with the highest power of `dz` first.
    pub terms: Vec<Term>,
    /// For each of `terms`, its place among the coefficients of the machine.
    order: Vec<usize>,
}

/// A term of a polynomial in the pixel loop.
#[derive(Clone, Copy, Debug)]
struct StepTerm {
    powers: Term,
    /// The place of the coefficient among those of a step.
    place: usize,
    /// The coefficient, if it is the same at every step.
    fixed: Option<Complex>,
}

/// A [`Piece`], prepared for the pixel loop. Many coefficients never change, such as that of
/// a `c` that is only added.
#[derive(Clone, Debug)]
struct StepPiece {
    cut: Option<Cut>,
    /// The place of the value inside the cut.
    value: usize,
    /// All that depend on `dz`, on cuts or on the step, with the highest power of `dz` first.
    terms: Vec<StepTerm>,
    /// Powers of `dc` with fixed coefficients. Their sum is calculated once for each pixel.
    constant: Vec<(u8, Complex)>,
    /// The polynomial is `dz` itself.
    is_dz: bool,
    /// One bit for each cut whose difference is complex.
    complex_cuts: u32,
}

/// The part of a [`ReferenceOrbit`] that only user formulas have.
#[derive(Clone, Debug)]
pub struct UserOrbit {
    pub(super) formula: Arc<UserFormula>,
    machine: TaylorMachine,
    z: (BigFixed, BigFixed),
    /// The first value, which re-centering subtracts.
    z0: (BigFixed, BigFixed),
    /// The cuts of the formula, and the result.
    pieces: Vec<Piece>,
    /// `stride` for each step. Each piece has the value inside its cut, if it has one, and
    /// then one for each of its terms.
    coefficients: Vec<[f64; 2]>,
    stride: usize,
    /// `pieces` for the pixel loop.
    steps: Vec<StepPiece>,
    pub jumps: JumpTable,
    /// Used instead of `jumps` if the formula has cuts.
    pub fold_jumps: JumpTable<FoldJump>,
    /// The result of [`simple_quadratic`].
    simple: Option<Complex>,
    /// How the first value changes with powers of `dc`, from the first power on.
    start: [Complex; MAX_C_DEGREE],
    /// The first value was too large for `BigFixed`, so every pixel is computed directly.
    start_overflowed: bool,
    /// The orbit ended because a value was too large for `BigFixed`. A longer reference
    /// can't be found then, so pixels don't ask for one.
    truncated: bool,
    /// Where the reference begins to repeat itself, if it does.
    cycle: Option<Cycle>,
}

impl UserOrbit {
    /// Prepares the orbit of `point`, and returns it with its first value. `None` if the
    /// formula has no deep zoom.
    pub(super) fn new(
        formula: Arc<UserFormula>,
        is_julia: bool,
        point: (&BigFixed, &BigFixed),
    ) -> Option<Self> {
        let frac = point.0.frac_limbs();
        let mut start = [Complex::ZERO; MAX_C_DEGREE];
        let mut z0 = (point.0.clone(), point.1.clone());
        let mut start_overflowed = false;
        if !is_julia {
            let differences = Differences { z: false, c: true };
            if let Some(ir) = formula.start_ir() {
                let program = TaylorProgram::for_start(ir, differences)?;
                let terms: Vec<Term> = program.pieces().flat_map(|p| p.terms.to_vec()).collect();
                let mut machine = TaylorMachine::new(program, frac);
                if machine.run(point, point) {
                    let value = machine.value();
                    z0 = (value.0.clone(), value.1.clone());
                    let coefficients = machine.coefficients().flatten();
                    for (term, [re, im]) in terms.iter().zip(coefficients).skip(1) {
                        start[usize::from(term.1) - 1] = Complex::new(re, im);
                    }
                } else {
                    start_overflowed = true;
                }
            } else {
                start[0] = Complex::ONE;
            }
        }
        let differences = Differences {
            z: true,
            c: !is_julia,
        };
        let program = TaylorProgram::new(formula.ir(), differences)?;
        let pieces: Vec<Piece> = program
            .pieces()
            .map(|piece| {
                let mut order: Vec<usize> = (1..piece.terms.len()).collect();
                order.sort_by_key(|&i| std::cmp::Reverse(piece.terms[i]));
                Piece {
                    cut: piece.cut,
                    terms: order.iter().map(|&i| piece.terms[i]).collect(),
                    order,
                }
            })
            .collect();
        let stride = pieces.iter().map(|p| p.terms.len()).sum::<usize>() + pieces.len() - 1;
        Some(Self {
            formula,
            machine: TaylorMachine::new(program, frac),
            z: z0.clone(),
            z0,
            pieces,
            coefficients: Vec::new(),
            stride,
            steps: Vec::new(),
            jumps: JumpTable::default(),
            fold_jumps: JumpTable::default(),
            simple: None,
            start,
            start_overflowed,
            truncated: false,
            cycle: None,
        })
    }

    /// Continues the orbit to `target` steps. Returns `false` if cancelled.
    pub(super) fn extend(
        orbit: &mut ReferenceOrbit,
        target: u32,
        bailout_sq: f64,
        cancel: Option<&AtomicBool>,
    ) -> bool {
        let user = orbit.user.as_mut().expect("orbit of a user formula");
        let seed = (&orbit.seed_re, &orbit.seed_im);
        orbit.bailout_sq = bailout_sq;
        if orbit.z_re_im.is_empty() {
            orbit.z_re_im.push([user.z0.0.to_f64(), user.z0.1.to_f64()]);
            orbit.z_minus_z0.push([0.0, 0.0]);
        }
        let mut unordered = Vec::with_capacity(user.stride);
        loop {
            let step = orbit.z_re_im.len() as u32 - 1;
            let [re, im] = orbit.z_re_im[step as usize];
            // Not a number counts as escaped. Without a first value there is nothing to test.
            let inside = user.start_overflowed || re * re + im * im < bailout_sq;
            if step >= target || !inside {
                orbit.escaped = !inside && step < target;
                break;
            }
            if step & 63 == 0 && cancel.is_some_and(|c| c.load(Ordering::Relaxed)) {
                orbit.max_iterations = step;
                return false;
            }
            if user.start_overflowed || !user.machine.run((&user.z.0, &user.z.1), seed) {
                user.truncated = true;
                orbit.escaped = true;
                break;
            }
            for (piece, coefficients) in user.pieces.iter().zip(user.machine.coefficients()) {
                unordered.clear();
                unordered.extend(coefficients);
                if piece.cut.is_some() {
                    user.coefficients.push(unordered[0]);
                }
                let ordered = piece.order.iter().map(|&i| unordered[i]);
                user.coefficients.extend(ordered);
            }
            let next = user.machine.value();
            user.z.0.copy_from(next.0);
            user.z.1.copy_from(next.1);
            orbit.z_re_im.push([next.0.to_f64(), next.1.to_f64()]);
            orbit
                .z_minus_z0
                .push([next.0.sub_to_f64(&user.z0.0), next.1.sub_to_f64(&user.z0.1)]);
        }
        orbit.max_iterations = target;
        user.steps = prepare_steps(&user.pieces, &user.coefficients, user.stride);
        user.cycle = (!orbit.escaped)
            .then(|| find_cycle(&orbit.z_re_im, &user.coefficients, user.stride))
            .flatten();
        // As for built-in formulas, the first step of a parameter orbit usually leaves a
        // critical point, so no jump contains it.
        let base = usize::from(!orbit.is_julia);
        let [result] = &user.pieces[..] else {
            user.fold_jumps = JumpTable::with_folds(
                &orbit.z_re_im,
                bailout_sq,
                &user.pieces,
                &user.coefficients,
                user.stride,
                base,
            );
            return true;
        };
        user.simple = simple_quadratic(&result.terms, &user.coefficients);
        user.jumps = JumpTable::new(
            &orbit.z_re_im,
            bailout_sq,
            &result.terms,
            &user.coefficients,
            base,
        );
        true
    }
}

/// The end of a reference orbit that settles on a few values. All values and coefficients
/// from `start` on return after `period` steps.
#[derive(Clone, Copy, Debug, PartialEq)]
struct Cycle {
    start: usize,
    period: usize,
}

/// Longest period that is looked for, and the least steps between two looks at a pixel.
const LONGEST_CYCLE: usize = 1000;
const STEPS_BETWEEN_CHECKS: usize = 32;

fn find_cycle(z_re_im: &[[f64; 2]], coefficients: &[[f64; 2]], stride: usize) -> Option<Cycle> {
    // The last value has no step, and so no coefficients.
    let steps = z_re_im.len() - 1;
    let same = |a: usize, b: usize| {
        let of = |i: usize| &coefficients[i * stride..][..stride];
        z_re_im[a] == z_re_im[b] && of(a) == of(b)
    };
    let last = steps.checked_sub(1)?;
    let period = (1..=LONGEST_CYCLE.min(last)).find(|p| same(last, last - p))?;
    let repeats = (period..=last).rev();
    let start = last + 1 - period - repeats.take_while(|&i| same(i, i - period)).count();
    // A short stretch isn't worth it.
    (steps - start > 2 * period + 2 * STEPS_BETWEEN_CHECKS).then_some(Cycle { start, period })
}

/// Sorts out which coefficients are the same at every step.
fn prepare_steps(pieces: &[Piece], coefficients: &[[f64; 2]], stride: usize) -> Vec<StepPiece> {
    let fixed = |place: usize| {
        let mut values = coefficients.iter().skip(place).step_by(stride);
        let &[re, im] = values.next()?;
        // Not a number is never equal.
        let same = |v: &[f64; 2]| v[0] == re && v[1] == im;
        values.all(same).then_some(Complex::new(re, im))
    };
    let mut complex_cuts = 0;
    for (i, piece) in pieces.iter().enumerate() {
        complex_cuts |= u32::from(piece.cut.is_some_and(|cut| !cut.is_real())) << i;
    }
    let mut place = 0;
    let mut prepare = |piece: &Piece| {
        let value = place;
        place += usize::from(piece.cut.is_some());
        let (mut terms, mut constant) = (Vec::new(), Vec::new());
        for &powers in &piece.terms {
            match (powers, fixed(place)) {
                ((0, power, 0), Some(by)) => constant.push((power, by)),
                (_, fixed) => terms.push(StepTerm {
                    powers,
                    place,
                    fixed,
                }),
            }
            place += 1;
        }
        let is_dz = constant.is_empty()
            && matches!(terms[..], [StepTerm { powers: (1, 0, 0), fixed: Some(by), .. }]
                if by == Complex::ONE);
        StepPiece {
            cut: piece.cut,
            value,
            terms,
            constant,
            is_dz,
            complex_cuts,
        }
    };
    pieces.iter().map(&mut prepare).collect()
}

/// What stays the same for `L` pixels while they follow the reference.
struct PixelConstants<const L: usize> {
    /// `powers[j]` is `dc^j`.
    powers: [Lanes<L>; MAX_C_DEGREE + 1],
    /// The sum of [`StepPiece::constant`] for each piece.
    sums: [Lanes<L>; MAX_CUTS + 1],
}

impl<const L: usize> PixelConstants<L> {
    fn new(steps: &[StepPiece], powers_of: [&[Complex; MAX_C_DEGREE + 1]; L]) -> Self {
        let mut powers = [Lanes::ZERO; MAX_C_DEGREE + 1];
        let mut sums = [Lanes::ZERO; MAX_CUTS + 1];
        for (lane, own) in powers_of.iter().enumerate() {
            for (power, &v) in powers.iter_mut().zip(*own) {
                power.set(lane, v);
            }
            for (sum, piece) in sums.iter_mut().zip(steps) {
                let terms = piece.constant.iter();
                let total = terms.fold(Complex::ZERO, |total, &(power, by)| {
                    total.add(by.mul(own[usize::from(power)]))
                });
                sum.set(lane, total);
            }
        }
        Self { powers, sums }
    }
}

/// What the pixel loop is compiled for: formulas without cuts, with real cuts only, or with
/// any. The first is the fastest.
const NO_CUTS: u8 = 0;
const REAL_CUTS: u8 = 1;
const ANY_CUTS: u8 = 2;

/// Evaluates a polynomial for `L` pixels, each with its own `coefficients`. `cuts` has the
/// differences of the cuts, and `constant` is added.
#[inline(always)]
fn polynomial<const L: usize, const CUTS: u8>(
    piece: &StepPiece,
    coefficients: &[&[[f64; 2]]; L],
    dz: Lanes<L>,
    powers: &[Lanes<L>],
    cuts: &[Lanes<L>; MAX_CUTS],
    constant: Lanes<L>,
) -> Lanes<L> {
    let mut sum = Lanes::ZERO;
    let mut degree = piece.terms.first().map_or(0, |t| t.powers.0);
    for term in &piece.terms {
        let (z_power, c_power, mut cut_powers) = term.powers;
        while degree > z_power {
            sum = times(sum, dz);
            degree -= 1;
        }
        let mut k = Lanes::ZERO;
        if let Some(by) = term.fixed {
            k = Lanes::splat(by);
        } else {
            for lane in 0..L {
                [k.re[lane], k.im[lane]] = coefficients[lane][term.place];
            }
        }
        if c_power > 0 {
            k = times(k, powers[usize::from(c_power)]);
        }
        if CUTS != NO_CUTS {
            while cut_powers > 0 {
                let i = cut_powers.trailing_zeros() / 4;
                cut_powers -= 1 << (4 * i);
                let cut = &cuts[i as usize];
                if CUTS == ANY_CUTS && piece.complex_cuts >> i & 1 == 1 {
                    k = times(k, *cut);
                    continue;
                }
                for lane in 0..L {
                    k.re[lane] *= cut.re[lane];
                    k.im[lane] *= cut.re[lane];
                }
            }
        }
        sum = plus(sum, k);
    }
    for _ in 0..degree {
        sum = times(sum, dz);
    }
    plus(sum, constant)
}

impl UserOrbit {
    /// The differences of `L` pixels after one step, each from its own place in the orbit.
    #[inline(always)]
    fn next<const L: usize, const CUTS: u8>(
        &self,
        at: [usize; L],
        dz: Lanes<L>,
        constants: &PixelConstants<L>,
    ) -> Lanes<L> {
        let own = at.map(|at| &self.coefficients[at * self.stride..][..self.stride]);
        let mut cuts = [Lanes::ZERO; MAX_CUTS];
        let (result, before) = self.steps.split_last().expect("there is always a result");
        let powers = &constants.powers;
        if CUTS != NO_CUTS {
            for (i, piece) in before.iter().enumerate() {
                if CUTS == ANY_CUTS && piece.cut == Some(Cut::CosRest) {
                    // Calculated together with the sine.
                    continue;
                }
                let v = if piece.is_dz {
                    dz
                } else {
                    let constant = constants.sums[i];
                    polynomial::<L, CUTS>(piece, &own, dz, powers, &cuts, constant)
                };
                let cut = piece.cut.expect("only the result has no cut");
                match cut {
                    _ if CUTS == REAL_CUTS => {}
                    Cut::Denominator => {
                        cuts[i] = v;
                        continue;
                    }
                    Cut::ExpRest => {
                        cuts[i] = exp_rest(v);
                        continue;
                    }
                    Cut::SinRest => {
                        [cuts[i], cuts[i + 1]] = sin_cos_rests(v);
                        continue;
                    }
                    Cut::Quotient(d) | Cut::QuotientRest(d) => {
                        let d = usize::from(d);
                        let mut whole = cuts[d];
                        for lane in 0..L {
                            let [re, im] = own[lane][self.steps[d].value];
                            whole.re[lane] += re;
                            whole.im[lane] += im;
                        }
                        cuts[i] = if matches!(cut, Cut::Quotient(_)) {
                            over(v, whole)
                        } else {
                            let share = over(cuts[d], whole);
                            times(v, share).map(|v| Complex::new(-v.re, -v.im))
                        };
                        continue;
                    }
                    _ => {}
                }
                let mut v = cut.part(v.re, v.im);
                if cut.is_fold() {
                    for lane in 0..L {
                        let [re, im] = own[lane][piece.value];
                        v[lane] = diffabs(cut.part(re, im), v[lane]);
                    }
                }
                cuts[i].re = v;
            }
        }
        let constant = constants.sums[before.len()];
        polynomial::<L, CUTS>(result, &own, dz, powers, &cuts, constant)
    }

    /// How the result of one step changes when `dz` and `dc` change by the two slopes.
    fn step_slope(
        &self,
        coefficients: &[[f64; 2]],
        dz: Complex,
        dc_powers: &[Complex],
        slope_z: Complex,
        slope_c: Complex,
    ) -> Complex {
        let mut sum = Complex::ZERO;
        let mut by_z = Complex::ZERO;
        let mut by_c = Complex::ZERO;
        // Horner's rule, from the highest power of `dz` down.
        // Formulas with cuts have no slope, so there is one piece.
        let terms = &self.pieces[0].terms;
        let mut degree = terms.first().map_or(0, |t| t.0);
        let lower = |sum: &mut Complex, by_z: &mut Complex, by_c: &mut Complex| {
            *by_z = by_z.mul(dz).add(*sum);
            *by_c = by_c.mul(dz);
            *sum = sum.mul(dz);
        };
        for (&(j, k, _), &[re, im]) in terms.iter().zip(coefficients) {
            while degree > j {
                lower(&mut sum, &mut by_z, &mut by_c);
                degree -= 1;
            }
            let (v, k) = (Complex::new(re, im), usize::from(k));
            sum = sum.add(v.mul(dc_powers[k]));
            if k > 0 {
                let by_power = Complex::real(k as f64).mul(dc_powers[k - 1]);
                by_c = by_c.add(v.mul(by_power));
            }
        }
        for _ in 0..degree {
            lower(&mut sum, &mut by_z, &mut by_c);
        }
        by_z.mul(slope_z).add(by_c.mul(slope_c))
    }
}

/// The end of one pixel's orbit.
struct PixelEnd {
    iterations: u32,
    z: Complex,
    norm_sqr: f64,
    previous_norm_sqr: f64,
    /// A longer reference orbit would follow this pixel better.
    outlived: bool,
    /// How `z` changes when the point moves by one pixel, if that was asked for.
    slope: Complex,
}

/// Larger absolute part. Unlike the squared modulus, it can't underflow.
#[inline(always)]
fn size(v: Complex) -> f64 {
    v.re.abs().max(v.im.abs())
}

#[inline(always)]
fn larger(a: f64, b: f64) -> f64 {
    if a > b {
        a
    } else {
        b
    }
}

#[inline(always)]
fn times<const L: usize>(a: Lanes<L>, b: Lanes<L>) -> Lanes<L> {
    let mut out = Lanes::ZERO;
    for lane in 0..L {
        out.re[lane] = a.re[lane] * b.re[lane] - a.im[lane] * b.im[lane];
        out.im[lane] = a.re[lane] * b.im[lane] + a.im[lane] * b.re[lane];
    }
    out
}

#[inline(always)]
fn plus<const L: usize>(a: Lanes<L>, b: Lanes<L>) -> Lanes<L> {
    let mut out = Lanes::ZERO;
    for lane in 0..L {
        out.re[lane] = a.re[lane] + b.re[lane];
        out.im[lane] = a.im[lane] + b.im[lane];
    }
    out
}

#[inline(always)]
fn over<const L: usize>(a: Lanes<L>, b: Lanes<L>) -> Lanes<L> {
    let mut out = Lanes::ZERO;
    for lane in 0..L {
        // Denominators in a reference orbit are far from the limits of `f64`.
        let k = 1.0 / (b.re[lane] * b.re[lane] + b.im[lane] * b.im[lane]);
        out.re[lane] = (a.re[lane] * b.re[lane] + a.im[lane] * b.im[lane]) * k;
        out.im[lane] = (a.im[lane] * b.re[lane] - a.re[lane] * b.im[lane]) * k;
    }
    out
}

/// [`size`] of each lane.
#[inline(always)]
fn sizes(v: Lanes<4>) -> [f64; 4] {
    let mut out = [0.0; 4];
    for lane in 0..4 {
        out[lane] = larger(v.re[lane].abs(), v.im[lane].abs());
    }
    out
}

/// One pixel on its way.
struct Pixel {
    /// Difference from the reference at step `at`.
    dz: Complex,
    at: usize,
    iterations: u32,
    /// `|z|²` one step earlier, once there was one.
    previous: Option<f64>,
    slope: Complex,
    /// Difference of the point from that of the reference.
    d: Complex,
    /// `powers[j]` is `dc^j`.
    powers: [Complex; MAX_C_DEGREE + 1],
    dc_size: f64,
    /// Where to look next whether the pixel repeats along with the reference, and its
    /// difference when it was last looked at.
    check_at: usize,
    checked_dz: Option<Complex>,
    /// The difference after an earlier return to the start of the reference, the iterations
    /// until then, and how many more returns to compare with it.
    returned: (Complex, u32, u32),
    returns: u32,
}

impl PerturbationEvaluator<'_> {
    /// `SLOPE` also follows how `z` changes when the point moves by `pixel_step`.
    fn trace_user<const SLOPE: bool>(
        &self,
        user: &UserOrbit,
        dx: f64,
        dy: f64,
        pixel_step: f64,
    ) -> PixelEnd {
        if user.start_overflowed {
            return self.trace_user_directly::<SLOPE>(user, dx, dy, pixel_step);
        }
        let pixel = self.first_pixel::<SLOPE>(user, dx, dy, pixel_step);
        self.finish_pixel::<SLOPE>(user, pixel, pixel_step)
    }

    fn slope_c(&self, pixel_step: f64) -> Complex {
        Complex::real(if self.orbit.is_julia { 0.0 } else { pixel_step })
    }

    #[cold]
    fn trace_user_directly<const SLOPE: bool>(
        &self,
        user: &UserOrbit,
        dx: f64,
        dy: f64,
        pixel_step: f64,
    ) -> PixelEnd {
        let d = Complex::new(dx - self.ref_offset_x, dy - self.ref_offset_y);
        let slopes = [Complex::real(pixel_step), self.slope_c(pixel_step)];
        self.finish_user_directly::<SLOPE>(user, None, d, 0, None, slopes)
    }

    #[inline(always)]
    fn first_pixel<const SLOPE: bool>(
        &self,
        user: &UserOrbit,
        dx: f64,
        dy: f64,
        pixel_step: f64,
    ) -> Pixel {
        let d = Complex::new(dx - self.ref_offset_x, dy - self.ref_offset_y);
        let mut pixel = Pixel {
            dz: d,
            at: 0,
            iterations: 0,
            previous: None,
            slope: Complex::real(pixel_step),
            d,
            powers: [Complex::ZERO; MAX_C_DEGREE + 1],
            dc_size: 0.0,
            check_at: user.cycle.map_or(usize::MAX, |cycle| cycle.start),
            checked_dz: None,
            returned: (Complex::real(f64::NAN), 0, 1),
            returns: 0,
        };
        pixel.powers[0] = Complex::ONE;
        if self.orbit.is_julia {
            return pixel;
        }
        let powers = &mut pixel.powers;
        let mut dz = Complex::ZERO;
        let mut by_c = Complex::ZERO;
        for j in 1..=MAX_C_DEGREE {
            powers[j] = powers[j - 1].mul(d);
            dz = dz.add(user.start[j - 1].mul(powers[j]));
            if SLOPE {
                let by_power = Complex::real(j as f64).mul(powers[j - 1]);
                by_c = by_c.add(user.start[j - 1].mul(by_power));
            }
        }
        pixel.dz = dz;
        pixel.dc_size = d.re.hypot(d.im);
        pixel.slope = by_c.mul(self.slope_c(pixel_step));
        pixel
    }

    /// Moves `pixel` on until it needs a single step, and returns its `|z|²` there. Or
    /// returns the end of its orbit.
    #[inline(always)]
    fn settle<const SLOPE: bool>(
        &self,
        user: &UserOrbit,
        pixel: &mut Pixel,
        pixel_step: f64,
    ) -> Result<f64, PixelEnd> {
        let orbit = self.orbit;
        let last = orbit.z_re_im.len() - 1;
        let largest_dz = self.largest_jump(user);
        loop {
            let [re, im] = orbit.z_re_im[pixel.at];
            let z = Complex::new(re + pixel.dz.re, im + pixel.dz.im);
            let norm_sqr = z.norm_sqr();
            // Not a number counts as escaped.
            let inside = norm_sqr < self.bailout_sq;
            if pixel.iterations >= self.max_iterations || !inside {
                return Err(PixelEnd {
                    iterations: pixel.iterations,
                    z,
                    norm_sqr,
                    previous_norm_sqr: pixel.previous.unwrap_or(norm_sqr),
                    outlived: orbit.escaped
                        && !user.truncated
                        && self.needs_longer_reference(last, pixel.iterations),
                    slope: pixel.slope,
                });
            }
            // Continue from the start of the reference when the pixel is closer to it, or
            // when the reference ends.
            let [re, im] = orbit.z_minus_z0[pixel.at];
            let from_start = Complex::new(re + pixel.dz.re, im + pixel.dz.im);
            if pixel.at == last || size(from_start) < size(pixel.dz) {
                pixel.dz = from_start;
                pixel.at = 0;
                pixel.check_at = user.cycle.map_or(usize::MAX, |cycle| cycle.start);
                pixel.checked_dz = None;
                if self.returned_before(pixel) {
                    continue;
                }
                if last == 0 {
                    // There are no steps to follow. Only a formula with huge values gets here.
                    return Err(self.finish_user_directly::<SLOPE>(
                        user,
                        Some(z),
                        pixel.d,
                        pixel.iterations,
                        pixel.previous,
                        [pixel.slope, self.slope_c(pixel_step)],
                    ));
                }
            }
            if pixel.at >= pixel.check_at && self.repeats(user, pixel) {
                continue;
            }
            let bound = size(pixel.dz) * std::f64::consts::SQRT_2;
            if bound >= largest_dz {
                return Ok(norm_sqr);
            }
            let limit = (last - pixel.at).min((self.max_iterations - pixel.iterations) as usize);
            let dc = pixel.powers[1];
            let (at, dc_size) = (pixel.at, pixel.dc_size);
            // Only one of the tables has jumps.
            let by_fold = user.fold_jumps.find(at, limit, bound, dc_size);
            let jump = user.jumps.find(at, limit, bound, dc_size);
            let (next, steps) = match (jump, by_fold) {
                (Some((jump, steps)), _) => (jump.apply(pixel.dz, dc), steps),
                (_, Some((jump, steps))) => (jump.apply(pixel.dz, dc), steps),
                _ => return Ok(norm_sqr),
            };
            let [re, im] = orbit.z_re_im[pixel.at + steps];
            // Colors need the last value inside, so don't jump to an escape.
            let inside = Complex::new(re + next.re, im + next.im).norm_sqr() < self.bailout_sq;
            if !inside {
                return Ok(norm_sqr);
            }
            // Formulas with folds have no slope.
            if let (true, Some((jump, _))) = (SLOPE, jump) {
                let slope_c = self.slope_c(pixel_step);
                pixel.slope = limited(jump.slope(pixel.dz, dc, pixel.slope, slope_c));
            }
            pixel.dz = next;
            pixel.at += steps;
            pixel.iterations += steps as u32;
        }
    }

    /// Leaves out all whole cycles of `period` steps that fit into the remaining iterations.
    /// Returns whether there were any.
    fn skip_cycles(&self, pixel: &mut Pixel, period: u32) -> bool {
        let left = self.max_iterations - pixel.iterations;
        pixel.iterations += left - left % period;
        left >= period
    }

    /// Looks for a pixel that comes back to the start of the reference with a difference it
    /// had there before. Everything after that repeats, so it never escapes.
    #[cold]
    fn returned_before(&self, pixel: &mut Pixel) -> bool {
        let (dz, iterations, compare) = pixel.returned;
        if pixel.dz == dz {
            return self.skip_cycles(pixel, pixel.iterations - iterations);
        }
        // Compare with a later return after 1, 2, 4 and more of them, to find any cycle.
        pixel.returns += 1;
        if pixel.returns == compare {
            pixel.returned = (pixel.dz, pixel.iterations, 2 * compare);
            pixel.returns = 0;
        }
        false
    }

    /// Looks for a pixel whose difference repeats along with a settled reference.
    #[cold]
    fn repeats(&self, user: &UserOrbit, pixel: &mut Pixel) -> bool {
        let Some(Cycle { start, period }) = user.cycle else {
            return false;
        };
        let between = STEPS_BETWEEN_CHECKS.next_multiple_of(period);
        // A jump can miss the place.
        let on_time = pixel.at == pixel.check_at;
        if on_time && pixel.checked_dz == Some(pixel.dz) {
            pixel.check_at = usize::MAX;
            return self.skip_cycles(pixel, between as u32);
        }
        pixel.checked_dz = on_time.then_some(pixel.dz);
        pixel.check_at = start + (pixel.at + 1 - start).next_multiple_of(between);
        false
    }

    /// Whether a pixel is worth drawing the frame again with another reference, after this one
    /// escaped. Going on from the start of the reference changes a pixel no more than a tiny
    /// move does, so this is only about speed. In chaotic views some pixels always outlive
    /// the reference, whichever it is. A pixel that never escapes makes one that lasts.
    fn needs_longer_reference(&self, last: usize, iterations: u32) -> bool {
        let last = last as u32;
        let factor = if iterations >= self.max_iterations {
            1
        } else {
            4
        };
        iterations >= last.saturating_add(32).saturating_mul(factor)
    }

    /// No jump works for a difference of this size or more.
    #[inline(always)]
    fn largest_jump(&self, user: &UserOrbit) -> f64 {
        // A table made for a larger bailout could jump over an escape.
        if self.bailout_sq >= self.orbit.bailout_sq {
            user.jumps.largest_dz.max(user.fold_jumps.largest_dz)
        } else {
            0.0
        }
    }

    #[inline(always)]
    fn finish_pixel<const SLOPE: bool>(
        &self,
        user: &UserOrbit,
        mut pixel: Pixel,
        pixel_step: f64,
    ) -> PixelEnd {
        let count = user.stride;
        let constants = PixelConstants::new(&user.steps, [&pixel.powers]);
        let has_cuts = user.pieces.len() > 1;
        loop {
            let norm_sqr = match self.settle::<SLOPE>(user, &mut pixel, pixel_step) {
                Ok(norm_sqr) => norm_sqr,
                Err(end) => return end,
            };
            let (dz, powers) = (pixel.dz, &pixel.powers);
            let from = Lanes::splat(dz);
            let next = if has_cuts {
                user.next::<1, ANY_CUTS>([pixel.at], from, &constants)
            } else {
                user.next::<1, NO_CUTS>([pixel.at], from, &constants)
            };
            if SLOPE {
                let step = &user.coefficients[pixel.at * count..][..count];
                let slope_c = self.slope_c(pixel_step);
                pixel.slope = limited(user.step_slope(step, dz, powers, pixel.slope, slope_c));
            }
            pixel.dz = next.get(0);
            pixel.previous = Some(norm_sqr);
            pixel.at += 1;
            pixel.iterations += 1;
        }
    }

    /// Follows four pixels at once. Each has its own place in the reference orbit.
    fn trace_user_4(&self, user: &UserOrbit, dx: [f64; 4], dy: [f64; 4]) -> [PixelEnd; 4] {
        if user.start_overflowed {
            return std::array::from_fn(|i| self.trace_user::<false>(user, dx[i], dy[i], 0.0));
        }
        if user.simple.is_some() {
            self.trace_4::<true, NO_CUTS>(user, dx, dy)
        } else if user.steps.iter().any(|piece| piece.complex_cuts != 0) {
            self.trace_4::<false, ANY_CUTS>(user, dx, dy)
        } else if user.pieces.len() > 1 {
            self.trace_4::<false, REAL_CUTS>(user, dx, dy)
        } else {
            self.trace_4::<false, NO_CUTS>(user, dx, dy)
        }
    }

    #[inline(never)]
    fn trace_4<const SIMPLE: bool, const CUTS: u8>(
        &self,
        user: &UserOrbit,
        dx: [f64; 4],
        dy: [f64; 4],
    ) -> [PixelEnd; 4] {
        let orbit = self.orbit;
        let last = orbit.z_re_im.len() - 1;
        let largest_dz = self.largest_jump(user) * std::f64::consts::FRAC_1_SQRT_2;
        let (zs, from_z0) = (&orbit.z_re_im[..=last], &orbit.z_minus_z0[..=last]);
        let mut pixels: [Pixel; 4] =
            std::array::from_fn(|i| self.first_pixel::<false>(user, dx[i], dy[i], 0.0));
        let mut ends: [Option<PixelEnd>; 4] = [const { None }; 4];

        let mut dz = Lanes::ZERO;
        for (lane, p) in pixels.iter().enumerate() {
            dz.set(lane, p.dz);
        }
        let mut offset = Lanes::ZERO;
        if let Some(by_c) = user.simple {
            for (lane, p) in pixels.iter().enumerate() {
                offset.set(lane, by_c.mul(p.powers[1]));
            }
        }
        let constants = PixelConstants::new(&user.steps, pixels.each_ref().map(|p| &p.powers));
        let mut at = [0usize; 4];
        let mut previous = [f64::NAN; 4];
        // All lanes take a step in each round. This is where each was last settled, and
        // where it must be again because its reference or the iterations end.
        let mut round = 0;
        let mut settled = [0u32; 4];
        let mut due = [0u32; 4];
        let mut next_due = 0;
        // Finished lanes keep calculating, but stay where they are and are ignored.
        let mut advance = [1usize; 4];
        let mut active = 4;

        loop {
            let (mut z, mut from_start) = (Lanes::ZERO, Lanes::ZERO);
            for lane in 0..4 {
                [z.re[lane], z.im[lane]] = zs[at[lane]];
                [from_start.re[lane], from_start.im[lane]] = from_z0[at[lane]];
            }
            let (z, from_start) = (plus(z, dz), plus(from_start, dz));
            let mut norm = [0.0; 4];
            for lane in 0..4 {
                norm[lane] = z.re[lane] * z.re[lane] + z.im[lane] * z.im[lane];
            }
            let (here, there) = (sizes(dz), sizes(from_start));
            let mut stop = [false; 4];
            for lane in 0..4 {
                // Not a number counts as escaped.
                let inside = norm[lane] < self.bailout_sq;
                stop[lane] = !inside | (there[lane] < here[lane]) | (here[lane] < largest_dz);
            }
            if stop[0] | stop[1] | stop[2] | stop[3] | (round == next_due) {
                next_due = u32::MAX;
                for lane in 0..4 {
                    if advance[lane] == 0 {
                        continue;
                    }
                    if stop[lane] | (round == due[lane]) {
                        let p = &mut pixels[lane];
                        p.dz = dz.get(lane);
                        p.at = at[lane];
                        if round > settled[lane] {
                            p.iterations += round - settled[lane];
                            p.previous = Some(previous[lane]);
                        }
                        match self.settle::<false>(user, p, 0.0) {
                            Ok(value) => {
                                norm[lane] = value;
                                dz.set(lane, p.dz);
                                at[lane] = p.at;
                                settled[lane] = round;
                                // At least one step, because it isn't at an end.
                                let left = self.max_iterations - p.iterations;
                                let steps = (last - p.at).min(p.check_at - p.at);
                                due[lane] = round + left.min(steps as u32);
                            }
                            Err(end) => {
                                ends[lane] = Some(end);
                                advance[lane] = 0;
                                // The last value of the reference has no step.
                                at[lane] = 0;
                                active -= 1;
                                continue;
                            }
                        }
                    }
                    next_due = next_due.min(due[lane]);
                }
                if active == 0 {
                    return ends.map(|end| end.unwrap());
                }
            }
            let next = if SIMPLE {
                let mut slope = Lanes::ZERO;
                for lane in 0..4 {
                    [slope.re[lane], slope.im[lane]] = user.coefficients[at[lane] * 3 + 1];
                }
                plus(times(plus(dz, slope), dz), offset)
            } else {
                user.next::<4, CUTS>(at, dz, &constants)
            };
            dz = next;
            for lane in 0..4 {
                at[lane] += advance[lane];
            }
            round += 1;
            previous = norm;
        }
    }

    /// Continues from `z`, or from the first value without it, in `f64`.
    #[cold]
    fn finish_user_directly<const SLOPE: bool>(
        &self,
        user: &UserOrbit,
        z: Option<Complex>,
        d: Complex,
        iterations: u32,
        previous: Option<f64>,
        [mut slope, slope_c]: [Complex; 2],
    ) -> PixelEnd {
        let c = if self.orbit.is_julia {
            Complex::new(self.orbit.seed_re.to_f64(), self.orbit.seed_im.to_f64())
        } else {
            Complex::new(
                self.orbit.c_re.to_f64() + d.re,
                self.orbit.c_im.to_f64() + d.im,
            )
        };
        // Only parameter mode has an initial value, whose default is the point.
        let formula = &user.formula;
        let z = z.unwrap_or_else(|| {
            slope = formula.start_slope(c, c, slope);
            formula.start(Lanes::<1>::splat(c), Lanes::splat(c)).get(0)
        });
        let (remaining, bailout_sq) = (self.max_iterations - iterations, self.bailout_sq);
        let (end, slope) = if SLOPE {
            formula.iterate_with_slope(z, c, slope, slope_c, remaining, bailout_sq, false)
        } else {
            let (z, c) = (Lanes::splat(z), Lanes::splat(c));
            let [end] = formula.iterate(z, c, remaining, bailout_sq, false);
            (end, slope)
        };
        PixelEnd {
            iterations: iterations + end.iterations,
            z: end.z,
            norm_sqr: end.norm_sqr,
            previous_norm_sqr: if end.iterations == 0 {
                previous.unwrap_or(end.norm_sqr)
            } else {
                end.previous_norm_sqr
            },
            outlived: false,
            slope,
        }
    }

    pub(super) fn user_iterations(&self, user: &UserOrbit, dx: f64, dy: f64) -> (u32, bool) {
        let end = self.trace_user::<false>(user, dx, dy, 0.0);
        (end.iterations, end.outlived)
    }

    pub(super) fn user_sample(
        &self,
        user: &UserOrbit,
        dx: f64,
        dy: f64,
    ) -> (FractalSample, AuxSample) {
        let end = self.trace_user::<false>(user, dx, dy, 0.0);
        self.finish_user_sample(&end, dx, dy)
    }

    /// The same for four pixels, which is faster.
    pub(super) fn user_samples(
        &self,
        user: &UserOrbit,
        dx: [f64; 4],
        dy: [f64; 4],
    ) -> [(FractalSample, AuxSample); 4] {
        let ends = self.trace_user_4(user, dx, dy);
        std::array::from_fn(|i| self.finish_user_sample(&ends[i], dx[i], dy[i]))
    }

    /// Also estimates the distance to the edge of the set in pixels.
    pub(super) fn user_sample_with_distance(
        &self,
        user: &UserOrbit,
        dx: f64,
        dy: f64,
        pixel_step: f64,
    ) -> (FractalSample, AuxSample) {
        if !user.formula.supports_distance_estimation() {
            return self.user_sample(user, dx, dy);
        }
        let end = self.trace_user::<true>(user, dx, dy, pixel_step.max(1e-300));
        let (sample, mut aux) = self.finish_user_sample(&end, dx, dy);
        aux.dist_est = distance_in_pixels(sample.is_interior(), end.norm_sqr, end.slope);
        (sample, aux)
    }

    fn finish_user_sample(&self, end: &PixelEnd, dx: f64, dy: f64) -> (FractalSample, AuxSample) {
        if end.outlived {
            if let Some(tracker) = self.exhaustion {
                tracker.record(dx, dy, end.iterations);
            }
        }
        // As in `UserKernel`, escaping in the last step does not count.
        let sample = if end.iterations >= self.max_iterations {
            FractalSample::interior()
        } else {
            FractalSample::exterior_smooth_ratio(
                end.iterations,
                end.previous_norm_sqr,
                end.norm_sqr,
                self.bailout_sq,
            )
        };
        let (c_re, c_im) = if self.orbit.is_julia {
            (self.orbit.seed_re.to_f64(), self.orbit.seed_im.to_f64())
        } else {
            (
                self.orbit.c_re.to_f64() + dx - self.ref_offset_x,
                self.orbit.c_im.to_f64() + dy - self.ref_offset_y,
            )
        };
        let aux = AuxSample {
            z_re: end.z.re as f32,
            z_im: end.z.im as f32,
            c_re: c_re as f32,
            c_im: c_im as f32,
            ..AuxSample::default()
        };
        (sample, aux)
    }
}

/// Steps until the exact orbit of a point escapes, computed only in high precision. Slow,
/// for tests. `None` if the formula has no deep zoom.
pub(super) fn exact_iterations(
    formula: &UserFormula,
    seed: Option<(&BigFixed, &BigFixed)>,
    point: (&BigFixed, &BigFixed),
    max_iterations: u32,
    bailout_sq: f64,
) -> Option<u32> {
    let value_only = Differences { z: false, c: false };
    let frac = point.0.frac_limbs();
    let mut z = (point.0.clone(), point.1.clone());
    if let (None, Some(ir)) = (seed, formula.start_ir()) {
        let mut start = TaylorMachine::new(TaylorProgram::for_start(ir, value_only)?, frac);
        start.run(point, point).then_some(())?;
        z = (start.value().0.clone(), start.value().1.clone());
    }
    let c = seed.unwrap_or(point);
    let mut machine = TaylorMachine::new(TaylorProgram::new(formula.ir(), value_only)?, frac);
    for step in 0..max_iterations {
        let (re, im) = (z.0.to_f64(), z.1.to_f64());
        let inside = re * re + im * im < bailout_sq;
        if !inside {
            return Some(step);
        }
        if !machine.run((&z.0, &z.1), c) {
            // Such large values escape.
            return Some(step + 1);
        }
        z.0.copy_from(machine.value().0);
        z.1.copy_from(machine.value().1);
    }
    Some(max_iterations)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::fractal::{Formula, FractalMode, FractalSpec};
    use crate::palette::{ColoringSpec, OutColorMode, TrueColorPalette};
    use crate::time::Duration;
    use crate::viewport::Viewport;
    use crate::zoom::ZoomEngine;

    /// Depends on the last `z` of each orbit.
    fn orbit_coloring() -> ColoringSpec {
        ColoringSpec {
            out_mode: OutColorMode::IterPlusImag,
            ..ColoringSpec::default()
        }
    }

    fn compile(formula: &str, initial: &str) -> Arc<UserFormula> {
        Arc::new(UserFormula::compile(formula, initial).unwrap())
    }

    fn view(x: f64, y: f64, span: f64) -> Viewport {
        Viewport::at_high_precision(BigFixed::from_f64(x, 4), BigFixed::from_f64(y, 4), span)
    }

    /// Compares a grid of pixels around `center` with exact arithmetic. Returns how many
    /// differ, how many were compared and how many different counts there were.
    ///
    /// Single steps must be right except where the count changes when a pixel moves by a
    /// trillionth of its size. Jumps leave out more, so for them it moves by larger parts in
    /// both directions.
    fn compare(
        formula: &str,
        initial: &str,
        seed: Option<[&str; 2]>,
        center: [&str; 2],
        span: f64,
        max_iterations: u32,
        bailout_sq: f64,
    ) -> (usize, usize, usize) {
        const SIDE: usize = 8;
        let formula = compile(formula, initial);
        let frac = BigFixed::required_frac_limbs(span);
        let parse = |t: &str| BigFixed::from_decimal_str(t, frac).unwrap();
        let (x, y) = (parse(center[0]), parse(center[1]));
        let seed = seed.map(|[re, im]| (parse(re), parse(im)));
        let step = span / SIDE as f64;
        let exact = |dx: f64, dy: f64| {
            exact_iterations(
                &formula,
                seed.as_ref().map(|(re, im)| (re, im)),
                (&x.add_f64(dx), &y.add_f64(dy)),
                max_iterations,
                bailout_sq,
            )
            .unwrap()
        };
        let mode = match &seed {
            None => FractalMode::Parameter,
            Some((re, im)) => FractalMode::Julia {
                seed_re: re.clone(),
                seed_im: im.clone(),
            },
        };
        let grid: Vec<(f64, f64, u32)> = (0..SIDE * SIDE)
            .map(|i| {
                let at = |k: usize, part: f64| (k as f64 - SIDE as f64 / 2.0 + part) * step;
                let (dx, dy) = (at(i % SIDE, 0.37), at(i / SIDE, 0.41));
                (dx, dy, exact(dx, dy))
            })
            .collect();
        // The longest orbit in view, as the engine tries to find.
        let &(rx, ry, _) = grid.iter().max_by_key(|p| p.2).unwrap();
        let orbit = ReferenceOrbit::compute_for_formula(
            OrbitFormula::User(formula.clone()),
            &mode,
            &x.add_f64(rx),
            &y.add_f64(ry),
            max_iterations,
            bailout_sq,
            None,
        )
        .unwrap();
        let scale = if span < 1e-130 { span } else { 1.0 };
        let user = orbit.user.as_ref().unwrap();
        let largest = user.jumps.largest_dz.max(user.fold_jumps.largest_dz);
        assert!(span > 1e-10 || largest > span, "{formula:?} has no jumps");
        let mut without_jumps = orbit.clone();
        let user = without_jumps.user.as_mut().unwrap();
        user.jumps = JumpTable::default();
        user.fold_jumps = JumpTable::default();
        let [jumps, steps] = [&orbit, &without_jumps].map(|orbit| {
            PerturbationEvaluator::new(orbit, rx, ry, scale, max_iterations, bailout_sq, None)
        });
        let mut kinds: Vec<u32> = grid.iter().map(|p| p.2).collect();
        kinds.sort_unstable();
        kinds.dedup();
        let (mut wrong, mut compared) = (0, 0);
        for &(dx, dy, expected) in &grid {
            if exact(dx + step * 1e-12, dy) != expected {
                continue;
            }
            compared += 1;
            wrong += usize::from(steps.evaluate_iterations(dx, dy).0 != expected);
            // In chaotic spots, one move alone can lead to the same count by chance. The
            // smallest is what jumps may leave out.
            let moves = [1e-3, -1e-3, 1e-6, -1e-6, 1e-7, -1e-7];
            wrong += usize::from(
                jumps.evaluate_iterations(dx, dy).0 != expected
                    && moves.iter().all(|m| exact(dx + step * m, dy) == expected),
            );
        }
        (wrong, compared, kinds.len())
    }

    #[test]
    fn deep_views_match_exact_arithmetic() {
        // Tiny copies of the set. All but the last have a critical point away from zero.
        let views = [
            (
                "c*z*(1-z)",
                "0.5",
                "1.163144056485146381033885417371740620219474581009907167369500758078218691715",
                "0.632263487372720213218857864178541520342377546646009650650734719693151084318",
                1.7e-25,
                3000,
            ),
            (
                "c*z*(1-z)",
                "0.5",
                "0.552355151456077808566762543665037104807887856657979532863129468324902075071",
                "-0.843395570486090274884546195965550397116882976524279676135275631178152681076",
                3.4e-59,
                6000,
            ),
            (
                "(z-1)^2+c",
                "1",
                "0.324438361172353661684364234468059238337679893099569044387994832107962715042",
                "0.464303452899189570138696478530046081056185686028406510544166243987800989266",
                1.7e-25,
                3000,
            ),
            (
                "z*z-2*z+c",
                "1",
                "1.324440903938998871699911435467007130382973466959426269364128801514329903804",
                "0.464299618284979424706061497084226433847454361668653409164914154247721000907",
                1.9e-8,
                3000,
            ),
            (
                "z^3+z^2+c",
                "0",
                "-0.200420629111683621800631404868709440052638450902250075781349356102924001333",
                "0.947678169490200379891620278562537709290829348449087562881569633570656622467",
                2.7e-24,
                3000,
            ),
        ];
        std::thread::scope(|scope| {
            for (formula, initial, x, y, span, max) in views {
                scope.spawn(move || {
                    let (wrong, compared, kinds) =
                        compare(formula, initial, None, [x, y], span, max, 100.0);
                    assert_eq!(wrong, 0, "{formula} at {span:e}");
                    assert!(compared > 56 && kinds > 15, "{formula}: {compared} {kinds}");
                });
            }
        });
    }

    #[test]
    fn the_deepest_views_match_exact_arithmetic() {
        // `c = i` is in the set but has no inside around it, so there is detail at any depth.
        std::thread::scope(|scope| {
            for span in [1e-40, 1e-128, 1e-131, 1e-180, 1e-250] {
                scope.spawn(move || {
                    for (formula, initial, x, y) in [
                        ("z^2+c", "0", "0", "1"),
                        ("z^2+c", "", "0", "1"),
                        ("(z-1)^2+c+1", "1", "0", "1"),
                        ("z^2+z/4-z/4+c", "c", "0", "1"),
                    ] {
                        let (wrong, compared, kinds) =
                            compare(formula, initial, None, [x, y], span, 5000, 4.0);
                        assert_eq!(wrong, 0, "{formula} at {span:e}");
                        assert!(compared > 56 && kinds > 3, "{formula}: {compared} {kinds}");
                    }
                    // The fixed point of `z^2 + i` farther from zero repels all points near it.
                    let (wrong, compared, kinds) =
                        compare("z^2+c", "0", Some(["0", "1"]), ["0", "1"], span, 5000, 4.0);
                    assert_eq!(wrong, 0, "Julia set at {span:e}");
                    assert!(compared > 56 && kinds > 3, "Julia set: {compared} {kinds}");
                });
            }
        });
    }

    #[test]
    fn other_starting_values_and_low_bailouts_match_exact_arithmetic() {
        for (formula, initial, center, span, bailout) in [
            ("z^2+c", "0.3", ["-1.2", "0.1"], 1e-3, 4.0),
            ("z^3-z+c", "0", ["0.4", "0.7"], 1e-2, 100.0),
            ("c*z*(1-z)", "0.2", ["3.1", "0.3"], 1e-2, 100.0),
            ("z^2+c^3/3-c", "c^2/2", ["0.2", "1"], 1e-1, 4.0),
            ("z^2+c", "0", ["-0.75", "0.1"], 1e-1, 1.0),
        ] {
            let (wrong, compared, _) = compare(formula, initial, None, center, span, 500, bailout);
            // Orbits this close to chaos can still differ in a few pixels.
            assert!(
                wrong * 100 <= compared * 2,
                "{formula}: {wrong} of {compared}"
            );
            assert!(compared > 44, "{formula}: {compared}");
        }
    }

    #[test]
    fn folds_match_exact_arithmetic() {
        // A fold runs through each view: some pixels are on one side when they get to it,
        // and some on the other. The last formula takes real parts without a fold.
        let views = [
            (
                "(abs(re(z))+i*abs(im(z)))^2+c",
                "0",
                [
                    "0.9135263957501285833004807430858086761855247941989426637953239888",
                    "-1.2673502762667224691714326925825092542314694668813506200319913344",
                ],
                1.0e-18,
            ),
            (
                "(abs(re(z))+i*abs(im(z)))^2+c",
                "0",
                [
                    "-0.7541437269315902876122299551257835650670824306295501208504980712799",
                    "-1.1275557478695537190595192960319153828793534687924177099967099753508",
                ],
                2.8e-45,
            ),
            (
                "(abs(re(z)-1)+i*abs(im(z)+0.5))^2+c",
                "1-0.5*i",
                [
                    "-0.9415645165150990161320733795660683746495400851460690373106292982",
                    "-0.5011363921408132109515617504578334398572206014322982306834748031",
                ],
                1.0e-18,
            ),
            (
                "(abs(re(z)-0.3)+i*abs(im(z)-0.7))^2+c",
                "0.3+0.7*i",
                [
                    "-0.6870267692848438449331918150137569292692088609818436842123187045854",
                    "-0.1531359253062761226459354371219392318528490594562336706690287386136",
                ],
                2.8e-45,
            ),
            (
                "abs(re(z^2))+i*im(z^2)+c",
                "0",
                [
                    "-1.1996850302761252716906941724657115823622274806499083842637250960185",
                    "0.6824179843042576131756389934794880402637268873533505941342779543495",
                ],
                2.8e-45,
            ),
            (
                "rabs(z^2)+i*abs(im(z^2))+c",
                "0",
                [
                    "-1.2668260508112711403686388984854169101399103927643378606407442340",
                    "0.1156954903455499394936629999106788462335935494966591373873607544",
                ],
                1.0e-18,
            ),
            (
                "abs(re(z^2)-0.3)+i*im(z^2)+c",
                "0",
                [
                    "-1.1691576927763748526009719474035822846210603587947044649554732924251",
                    "0.0123090190139781522074852254642870302846587650474297924811020790137",
                ],
                2.8e-45,
            ),
            (
                "(abs(abs(re(z))-0.3)+i*im(z))^2+c",
                "0",
                [
                    "0.5638289331878411467980471667171644533636135379447688032471955222583",
                    "0.6237177624123646161276453683557511132222482904210664897331045984524",
                ],
                2.8e-45,
            ),
            (
                "(re(z)-i*im(z))^2+c",
                "0",
                [
                    "0.3699263548167535741529099150843437828082379474949221239009936002553",
                    "0.4700870553961773634518687385328578078598468282275629295876119058538",
                ],
                2.8e-45,
            ),
        ];
        std::thread::scope(|scope| {
            for (formula, initial, center, span) in views {
                scope.spawn(move || {
                    let (wrong, compared, kinds) =
                        compare(formula, initial, None, center, span, 1500, 100.0);
                    // Folds can bring a pixel closer to a tie than the check can tell.
                    assert!(wrong <= 1, "{formula} at {span:e}: {wrong}");
                    assert!(compared > 56 && kinds > 10, "{formula}: {compared} {kinds}");
                });
            }
        });
    }

    #[test]
    fn quotients_match_exact_arithmetic() {
        // The first view has a tiny copy, whose orbits pass a critical point away from zero.
        let views = [
            (
                "((z^2+c-1)/(2z+c-2))^2",
                "0",
                [
                    "2.36863722964452930958349748261598075987082391868782497207954826709750",
                    "0.83638371485568341359515602057392674978113358480734437474420675139250",
                ],
                1.4e-20,
            ),
            (
                "z^2+c/z",
                "1",
                [
                    "-0.4024843404320199015554760272547770669250931636676344163265109388925",
                    "-0.0791709310236369530835924818081887731086305999773310944111488606444",
                ],
                1.4e-20,
            ),
            (
                "z^2+c/z",
                "1",
                [
                    "-0.5463869601256951623208407009235748427156902273519776517237042662454",
                    "0.24003295867583467466097702797417982500454120182179590482257618767401",
                ],
                1.2e-50,
            ),
            (
                "z^2+c+0.1*z^-2",
                "0.5623413251903491",
                [
                    "-1.2980485334703047577857660445397847144955326701901901920447655278809",
                    "0.25631275845440982091446695995069220299335519289088894148711212079185",
                ],
                1.4e-20,
            ),
            (
                "z^2+c+0.1*z^-2",
                "0.5623413251903491",
                [
                    "0.09256072572707147191258254833041412131422880068676468675467612528786",
                    "-0.1313937157439285029910008453110904510841260681817965436930527325983",
                ],
                1.2e-50,
            ),
            (
                "z^2+abs(re(c/z))+c",
                "1",
                [
                    "-1.5786903997016313720952610182272522573930141502094006041326707483518",
                    "-0.0000000000000000000022479684474240311827241877014391115927200321099",
                ],
                1.4e-20,
            ),
            (
                "z^2/(z+2)+c/(z-3)+c*z",
                "1",
                [
                    "-1.0082433798514903853654577350311612189481284198732348960875310361597",
                    "-1.0057837165330476635832401001433212704705628191292912633938415721877",
                ],
                1.4e-20,
            ),
            (
                "z^2/(z+2)+c/(z-3)+c*z",
                "1",
                [
                    "-1.8589153790090926645650076062787251993544941983723276536808750278025",
                    "0.62819496761876568619418295497370951200239845319121504944696229969617",
                ],
                1.2e-50,
            ),
        ];
        std::thread::scope(|scope| {
            for (formula, initial, center, span) in views {
                scope.spawn(move || {
                    let (wrong, compared, kinds) =
                        compare(formula, initial, None, center, span, 1500, 100.0);
                    assert_eq!(wrong, 0, "{formula} at {span:e}");
                    assert!(compared > 60 && kinds > 5, "{formula}: {compared} {kinds}");
                });
            }
        });
    }

    #[test]
    fn functions_match_exact_arithmetic() {
        // The view of `cos(z)+c` has a tiny copy.
        let views = [
            (
                "c*z*exp(-z)",
                "1",
                [
                    "-0.3886334553472117322925239950309775",
                    "1.5956031660962412115579543435940054",
                ],
                6.8e-21,
            ),
            (
                "z^2*exp(z/(z+3))+c",
                "0",
                [
                    "0.351670630468151438912059869622964",
                    "0.0655503920291480654389802395461633",
                ],
                6.8e-21,
            ),
            (
                "z^2+exp(c/(z-3))/2",
                "0.1",
                [
                    "0.0282039841323097493170774585849226598541744969597356024774807543",
                    "-1.1840903880385648238913381493913214951307658621747503448500336567",
                ],
                5.3e-51,
            ),
            (
                "z^2+cos(z)/z+c",
                "1",
                [
                    "-0.8626714529311381689120555535965301",
                    "0.0934009792540221057274000222484012",
                ],
                6.8e-21,
            ),
            (
                "cos(z)+c",
                "0",
                [
                    "-1.5602856743912817150659543689484634",
                    "0.7246391531538766955044169548587552",
                ],
                6.8e-21,
            ),
            (
                "sin(z)*cos(2*z)+c",
                "0.3",
                [
                    "-0.6574348102923929398219665072166755",
                    "0.2410147538743789554007350376273169",
                ],
                6.8e-21,
            ),
            (
                "z^2+sinh(c*z)/4+c",
                "0.1",
                [
                    "0.3848664351220860308368258298298125",
                    "0.2964196267680968707134523944473959",
                ],
                6.8e-21,
            ),
            (
                "c*exp(z)",
                "0",
                [
                    "1.405599534059824851595613802636303866604255796765900896661038713",
                    "-1.1114843292877404892474371660457878741532370758034734124850859808",
                ],
                5.3e-51,
            ),
            (
                "c*sin(z)",
                "1.5707963267948966",
                [
                    "-0.6280257808894172066938481457231813747165077252626163921690022584",
                    "0.9121663060034997656613016742145987817008064469314035149280901322",
                ],
                5.3e-51,
            ),
            (
                "c*cosh(z)",
                "0",
                [
                    "1.08721166571444748261211394693987889244768220426155807306381653",
                    "0.4584168266669139226535389854936262226011145406226521280975568214",
                ],
                5.3e-51,
            ),
        ];
        std::thread::scope(|scope| {
            for (formula, initial, center, span) in views {
                scope.spawn(move || {
                    let (wrong, compared, kinds) =
                        compare(formula, initial, None, center, span, 800, 100.0);
                    assert_eq!(wrong, 0, "{formula} at {span:e}");
                    assert!(compared > 60 && kinds > 5, "{formula}: {compared} {kinds}");
                });
            }
        });
    }

    #[test]
    fn deep_julia_sets_match_exact_arithmetic() {
        // Formulas with folds, division and functions. Views have the seed first.
        let views = [
            (
                "((z^2+c-1)/(2z+c-2))^2",
                ["1.988", "-1.680"],
                [
                    "-0.6065517057605844197115167108321019",
                    "0.3280154114508682314328446928727847",
                ],
                6.8e-21,
            ),
            (
                "(abs(re(z))+i*abs(im(z)))^2+c",
                ["-0.980", "-1.355"],
                [
                    "-1.0512492935611451771194773893992794",
                    "-0.9483685674515265351266256667171667",
                ],
                6.8e-21,
            ),
            (
                "(abs(re(z)-1)+i*abs(im(z)+0.5))^2+c",
                ["-0.584", "-0.848"],
                [
                    "-0.7581606037295909099930807748622195",
                    "-0.5673717641074763292025285797977519",
                ],
                6.8e-21,
            ),
            (
                "abs(re(z^2)-0.3)+i*im(z^2)+c",
                ["-1.393", "1.081"],
                [
                    "0.3642025522229236862579636717238069",
                    "0.8658619767994909726086767089350639",
                ],
                6.8e-21,
            ),
            (
                "c*exp(z)",
                ["1.138", "0.868"],
                [
                    "-0.2425103358176451497672301674804151",
                    "0.6659355251133024615553217605689308",
                ],
                6.8e-21,
            ),
            (
                "c*sin(z)",
                ["-1.315", "0.731"],
                [
                    "-1.6028790605021890224536727773653476",
                    "0.9629575236441444827276614720898324",
                ],
                6.8e-21,
            ),
            (
                "cosh(z)+c+abs(re(z))/9",
                ["1.200", "-1.177"],
                [
                    "-1.0187975603181071928610391416784213",
                    "1.0694977503341744327140354332890459",
                ],
                6.8e-21,
            ),
            (
                "z^2+abs(re(c/z))+c",
                ["-0.586", "0.416"],
                [
                    "-0.4398611002269898231600529429920018",
                    "0.9313901246001740827053127303703435",
                ],
                6.8e-21,
            ),
            (
                "z^2+c/z",
                ["0.316", "0.320"],
                [
                    "-0.7643866995769463859678632327927116",
                    "0.1300538155299476628511557810266825",
                ],
                6.8e-21,
            ),
            (
                "z^2+exp(c/(z-3))/2",
                ["0.564", "0.589"],
                [
                    "0.3507976712708294789157035695911305",
                    "1.0294322740626855757598553030441483",
                ],
                6.8e-21,
            ),
            (
                "(abs(re(z))+i*abs(im(z)))^2+c",
                ["-0.123", "-1.288"],
                [
                    "0.9348638281123922379597380540434450386797621941451939566283341353",
                    "-1.003965371596635933290624580213050058954858870961278688561125096",
                ],
                5.3e-51,
            ),
            (
                "(abs(re(z)-1)+i*abs(im(z)+0.5))^2+c",
                ["-1.003", "-1.322"],
                [
                    "0.4415249958659636951127934595997343626669334233269320821145545379",
                    "-1.003338237714344409879096106050230177918339774092602186888209848",
                ],
                5.3e-51,
            ),
            (
                "abs(re(z^2)-0.3)+i*im(z^2)+c",
                ["-0.999", "0.689"],
                [
                    "0.7910443325039187248974979393417972806118015343493348344479794909",
                    "-0.2036233423496077010073946697913945557202149051097750045493183226",
                ],
                5.3e-51,
            ),
            (
                "c*exp(z)",
                ["1.102", "-1.065"],
                [
                    "0.4530295874875242122447426801347556802589304272504736945347994141",
                    "-0.1873517519196638312400943677725806574832842238125274495503121987",
                ],
                5.3e-51,
            ),
            (
                "c*sin(z)",
                ["1.028", "0.291"],
                [
                    "0.7895338048531564708521238904537536243856886474647094828604568773",
                    "1.2546406122834918555630820612025029849084560231846693215344361028",
                ],
                5.3e-51,
            ),
            (
                "cosh(z)+c+abs(re(z))/9",
                ["0.891", "-1.196"],
                [
                    "-0.6243560941044161433335403353731768291416724959973360319878360382",
                    "0.7776380026796871953853155474572328862776477635400400847500363179",
                ],
                5.3e-51,
            ),
            (
                "z^2+abs(re(c/z))+c",
                ["-0.266", "0.412"],
                [
                    "-0.9624756502732373527386331613737881915699834938875998904406065665",
                    "0.4126804937608484572048342200892790615844368829355254826855372625",
                ],
                5.3e-51,
            ),
            (
                "z^2+c/z",
                ["0.075", "0.422"],
                [
                    "0.5697786146687022775014278108366993372532352218927097732426969102",
                    "-0.1476647830308796667930544379152241942896327195618290638519912609",
                ],
                5.3e-51,
            ),
            (
                "z^2+exp(c/(z-3))/2",
                ["0.361", "0.621"],
                [
                    "-0.5011585231105747237943474382525173387855712441631317695490882529",
                    "0.986110754869444373347619553925426463932683949069457389267477151",
                ],
                5.3e-51,
            ),
        ];
        std::thread::scope(|scope| {
            for (formula, seed, center, span) in views {
                scope.spawn(move || {
                    let (wrong, compared, kinds) =
                        compare(formula, "1", Some(seed), center, span, 800, 100.0);
                    assert_eq!(wrong, 0, "{formula} at {span:e}");
                    assert!(compared > 60 && kinds > 5, "{formula}: {compared} {kinds}");
                });
            }
        });
    }

    #[test]
    fn pixels_can_outlive_the_reference() {
        // Pixels that reach the end of a reference which escapes go on from its start.
        let views = [
            (
                "c*z*(1-z)",
                "0.5",
                [
                    "1.163144056485146381033885417371740620219474581009907167369500758",
                    "0.632263487372720213218857864178541520342377546646009650650734719",
                ],
                1.7e-25,
            ),
            (
                "z^2+c+0.1*z^-2",
                "0.5623413251903491",
                [
                    "-1.2980485334703047577857660445397847144955326701901901920447655",
                    "0.25631275845440982091446695995069220299335519289088894148711212",
                ],
                1.4e-20,
            ),
            (
                "cos(z)+c",
                "0",
                [
                    "-1.5602856743912817150659543689484634",
                    "0.7246391531538766955044169548587552",
                ],
                6.8e-21,
            ),
            (
                "c*exp(z)",
                "0",
                [
                    "1.405599534059824851595613802636303866604255796765900896661038713",
                    "-1.1114843292877404892474371660457878741532370758034734124850859808",
                ],
                5.3e-51,
            ),
            (
                "c*sin(z)",
                "1.5707963267948966",
                [
                    "-0.8848455053714435334067940630592479",
                    "-0.6157910280047346716636889663851595",
                ],
                6.8e-21,
            ),
        ];
        const SIDE: usize = 8;
        const MAX: u32 = 3000;
        std::thread::scope(|scope| {
            for (text, initial, center, span) in views {
                scope.spawn(move || {
                    let formula = compile(text, initial);
                    let frac = BigFixed::required_frac_limbs(span);
                    let [x, y] = center.map(|t| BigFixed::from_decimal_str(t, frac).unwrap());
                    let step = span / SIDE as f64;
                    let exact = |dx: f64, dy: f64| {
                        exact_iterations(
                            &formula,
                            None,
                            (&x.add_f64(dx), &y.add_f64(dy)),
                            MAX,
                            100.0,
                        )
                        .unwrap()
                    };
                    let mut grid: Vec<(f64, f64, u32)> = (0..SIDE * SIDE)
                        .map(|i| {
                            let at =
                                |k: usize, part: f64| (k as f64 - SIDE as f64 / 2.0 + part) * step;
                            let (dx, dy) = (at(i % SIDE, 0.37), at(i / SIDE, 0.41));
                            (dx, dy, exact(dx, dy))
                        })
                        .collect();
                    grid.sort_by_key(|p| p.2);
                    // Most pixels stay inside longer than this one.
                    let (rx, ry, count) = grid[8];
                    let orbit = ReferenceOrbit::compute_for_formula(
                        OrbitFormula::User(formula.clone()),
                        &FractalMode::Parameter,
                        &x.add_f64(rx),
                        &y.add_f64(ry),
                        MAX,
                        100.0,
                        None,
                    )
                    .unwrap();
                    let pixels = PerturbationEvaluator::new(&orbit, rx, ry, 1.0, MAX, 100.0, None);
                    let (mut wrong, mut longer) = (0, 0);
                    for &(dx, dy, expected) in &grid {
                        if expected > count {
                            longer += 1;
                            let moves = [1e-3, -1e-3, 1e-6, -1e-6];
                            wrong += usize::from(
                                pixels.evaluate_iterations(dx, dy).0 != expected
                                    && moves.iter().all(|m| exact(dx + step * m, dy) == expected),
                            );
                        }
                    }
                    assert_eq!(wrong, 0, "{text}: {wrong} of {longer}");
                    assert!(longer > 15, "{text}: {longer}");
                });
            }
        });
    }

    #[test]
    fn stopping_on_cycles_does_not_change_pixels() {
        let magnet = "((z^2+c-1)/(2z+c-2))^2";
        // The reference settles on one value, on a cycle of three, or escapes. In the last
        // case, pixels keep returning to the start of the reference.
        for (formula, initial, center, span, reference, period) in [
            (magnet, "0", [1.3, 0.2], 2.0, [0.0, 0.0], Some(1)),
            ("z^2+c", "0", [-0.1226, 0.7449], 0.5, [0.0, 0.0], Some(3)),
            ("z^2+c", "0", [-0.5, 0.0], 3.0, [0.4, 0.6], None),
        ] {
            const MAX: u32 = 601;
            let formula = compile(formula, initial);
            let [x, y] = center.map(|v| BigFixed::from_f64(v, 4));
            let [rx, ry] = reference;
            let orbit = ReferenceOrbit::compute_for_formula(
                OrbitFormula::User(formula.clone()),
                &FractalMode::Parameter,
                &x.add_f64(rx),
                &y.add_f64(ry),
                MAX,
                100.0,
                None,
            )
            .unwrap();
            let user = orbit.user.as_ref().unwrap();
            assert_eq!(user.cycle.map(|cycle| cycle.period), period);
            let pixels = PerturbationEvaluator::new(&orbit, rx, ry, 1.0, MAX, 100.0, None);
            let at = |k: i32| (f64::from(k) - 7.63) / 16.0 * span;
            let (mut inside, mut stable) = (0, 0);
            for row in 0..16 {
                let exact = |dx: f64| {
                    let point = (&x.add_f64(dx), &y.add_f64(at(row)));
                    exact_iterations(&formula, None, point, MAX, 100.0).unwrap()
                };
                for first in [0, 4, 8, 12] {
                    let dx: [f64; 4] = std::array::from_fn(|lane| at(first + lane as i32));
                    let ends = pixels.trace_user_4(user, dx, [at(row); 4]);
                    for (lane, end) in ends.iter().enumerate() {
                        let one = pixels.trace_user::<false>(user, dx[lane], at(row), 0.0);
                        assert_eq!(end.iterations, one.iterations);
                        assert_eq!([end.z.re, end.z.im], [one.z.re, one.z.im]);
                        let expected = exact(dx[lane]);
                        if exact(dx[lane] + 1e-9) == expected {
                            assert_eq!(end.iterations, expected);
                            stable += 1;
                            inside += usize::from(expected == MAX);
                        }
                    }
                }
            }
            assert!(stable > 240 && inside > 30, "{stable} {inside}");
        }
    }

    #[test]
    fn steps_near_critical_points_keep_their_digits() {
        // The slope is zero at the given point, often because parts of the formula cancel.
        for (formula, critical) in [
            ("c*z*(1-z)", [0.5, 0.0]),
            ("((z^2+c-1)/(2z+c-2))^2", [1.0, 0.0]),
            ("c*(z+1/z)", [1.0, 0.0]),
            ("z^2/2+8/z+c", [2.0, 0.0]),
            ("(z^2+3)/(z+1)+c", [1.0, 0.0]),
            ("1/z+1/(2-z)+c", [1.0, 0.0]),
            ("exp(z)-z+c", [0.0, 0.0]),
            ("c*z*exp(-z)", [1.0, 0.0]),
            ("c*exp(1/z+z)", [1.0, 0.0]),
            ("cos(z)+c", [0.0, 0.0]),
            ("z-sin(z)+c", [0.0, 0.0]),
            ("cosh(z)*c", [0.0, 0.0]),
            ("(sinh(z)-z)*c", [0.0, 0.0]),
            ("sin(z)^2+c*cos(z)^2", [0.0, 0.0]),
            (
                "z^2+(1/z^2)*(z-c)*z^-1*(z+c)-z^2/z-1/z^2*z+c+2*z+(z-1)^2",
                [1.0, 0.0],
            ),
        ] {
            let formula = compile(formula, "");
            let real = |v: f64| BigFixed::from_f64(v, 6);
            let (c_re, c_im) = (real(0.3), real(0.4));
            for near in [1e-6, 1e-12, 1e-18] {
                let x = real(critical[0]).add_f64(near);
                let y = real(critical[1]).add_f64(near * 0.7);
                let mode = FractalMode::Julia {
                    seed_re: c_re.clone(),
                    seed_im: c_im.clone(),
                };
                let orbit = ReferenceOrbit::compute_for_formula(
                    OrbitFormula::User(formula.clone()),
                    &mode,
                    &x,
                    &y,
                    1,
                    1e6,
                    None,
                )
                .unwrap();
                let user = orbit.user.as_ref().unwrap();
                let value = |x: &BigFixed, y: &BigFixed| {
                    let only = Differences { z: false, c: false };
                    let program = TaylorProgram::new(formula.ir(), only).unwrap();
                    let mut machine = TaylorMachine::new(program, 6);
                    assert!(machine.run((x, y), (&c_re, &c_im)));
                    (machine.value().0.clone(), machine.value().1.clone())
                };
                let dz = Complex::new(near * 3e-4, near * -5e-4);
                let mut powers = [Complex::ZERO; MAX_C_DEGREE + 1];
                powers[0] = Complex::ONE;
                let constants = PixelConstants::new(&user.steps, [&powers]);
                let next = user.next::<1, ANY_CUTS>([0], Lanes::splat(dz), &constants);
                let (before, after) = (value(&x, &y), value(&x.add_f64(dz.re), &y.add_f64(dz.im)));
                let exact =
                    Complex::new(after.0.sub_to_f64(&before.0), after.1.sub_to_f64(&before.1));
                let error = size(Complex::new(next.re[0] - exact.re, next.im[0] - exact.im));
                assert!(
                    error < 1e-14 * size(exact),
                    "{} at {near:e}: {:e}",
                    formula.formula(),
                    error / size(exact)
                );
            }
        }
    }

    #[test]
    fn steps_near_critical_parameters_keep_their_digits() {
        // The slope of `c + 1 / c` is zero at 1.
        for text in [
            "z^2+c+1/c",
            "z^2+(c^2+1)/c",
            "z^2+c*(1+c^-2)",
            "z^2+c*exp(-c)",
            "z^2+cos(c-1)",
            "z*cosh(c-1)",
        ] {
            let formula = compile(text, "0.5");
            for near in [1e-6, 1e-12, 1e-18] {
                let real = |v: f64| BigFixed::from_f64(v, 6);
                let (z, zero) = (real(0.5), real(0.0));
                let (x, y) = (real(1.0).add_f64(near), real(near * 0.7));
                let orbit = ReferenceOrbit::compute_for_formula(
                    OrbitFormula::User(formula.clone()),
                    &FractalMode::Parameter,
                    &x,
                    &y,
                    1,
                    1e6,
                    None,
                )
                .unwrap();
                let user = orbit.user.as_ref().unwrap();
                let value = |x: &BigFixed, y: &BigFixed| {
                    let only = Differences { z: false, c: false };
                    let program = TaylorProgram::new(formula.ir(), only).unwrap();
                    let mut machine = TaylorMachine::new(program, 6);
                    assert!(machine.run((&z, &zero), (x, y)));
                    (machine.value().0.clone(), machine.value().1.clone())
                };
                let dc = Complex::new(near * 3e-4, near * -5e-4);
                let mut powers = [Complex::ONE; MAX_C_DEGREE + 1];
                for k in 1..powers.len() {
                    let p = powers[k - 1];
                    powers[k] =
                        Complex::new(p.re * dc.re - p.im * dc.im, p.re * dc.im + p.im * dc.re);
                }
                let constants = PixelConstants::new(&user.steps, [&powers]);
                let next = user.next::<1, ANY_CUTS>([0], Lanes::ZERO, &constants);
                let (before, after) = (value(&x, &y), value(&x.add_f64(dc.re), &y.add_f64(dc.im)));
                let exact =
                    Complex::new(after.0.sub_to_f64(&before.0), after.1.sub_to_f64(&before.1));
                let error = size(Complex::new(next.re[0] - exact.re, next.im[0] - exact.im));
                assert!(
                    error < 1e-14 * size(exact),
                    "{text} at {near:e}: {:e}",
                    error / size(exact)
                );
            }
        }
    }

    #[test]
    fn four_pixels_with_folds_match_one() {
        for (formula, initial, seed) in [
            ("(abs(re(z)-1)+i*abs(im(z)+0.5))^2+c", "1-0.5*i", None),
            ("abs(re(z^2)-0.3)*z+rabs(c*i)*re(z)^2+c", "", None),
            ("abs(im(z^2)*re(c))+z^2+c", "0", Some([-0.4, 0.3])),
            ("z^2/(z+2)+c/(z-3)+c*z", "1", None),
            ("z^2+c/z+abs(re(1/z))/9", "", Some([-0.4, 0.3])),
            ("z^2+exp(z)*c+sin(z*c)/3", "", None),
            ("cosh(z)+c+abs(re(cos(z)))/9", "0", Some([-0.4, 0.3])),
        ] {
            let real = |v| BigFixed::from_f64(v, 4);
            let mode = match seed {
                None => FractalMode::Parameter,
                Some([re, im]) => FractalMode::Julia {
                    seed_re: real(re),
                    seed_im: real(im),
                },
            };
            let orbit = ReferenceOrbit::compute_for_formula(
                OrbitFormula::User(compile(formula, initial)),
                &mode,
                &real(-0.2),
                &real(0.1),
                300,
                16.0,
                None,
            )
            .unwrap();
            let user = orbit.user.as_ref().unwrap();
            let evaluator = PerturbationEvaluator::new(&orbit, 0.0, 0.0, 1.0, 300, 16.0, None);
            let mut counts = std::collections::BTreeSet::new();
            // In the small view most pixels jump, each lane from its own place.
            for i in 0..512 {
                let size = if i < 256 { 1.0 } else { 1e-11 };
                let at = |k: i32| (f64::from(k % 32) - 15.63) / 16.0 * size;
                let dx = std::array::from_fn(|lane| at(i % 8 * 4 + lane as i32));
                let dy = [at(i / 8); 4];
                let ends = evaluator.trace_user_4(user, dx, dy);
                for (lane, four) in ends.iter().enumerate() {
                    let one = evaluator.trace_user::<false>(user, dx[lane], dy[lane], 0.0);
                    let bits = |end: &PixelEnd| {
                        let values = [end.z.re, end.z.im, end.norm_sqr, end.previous_norm_sqr];
                        (end.iterations, end.outlived, values.map(f64::to_bits))
                    };
                    assert_eq!(bits(four), bits(&one), "{formula}");
                    counts.insert(one.iterations);
                }
            }
            assert!(counts.len() > 5, "{formula}: {counts:?}");
        }
    }

    #[test]
    fn jumps_past_folds_stay_accurate_up_to_their_limits() {
        use super::super::user_jumps::Link;
        for (formula, initial, center) in [
            ("(abs(re(z))+i*abs(im(z)))^2+c", "0", [-0.5, -0.3]),
            (
                "(abs(re(z)-1)+i*abs(im(z)+0.5))^2+c",
                "1-0.5*i",
                [0.5, -0.8],
            ),
            // Not every direction of `dz` grows equally here.
            ("abs(re(z^2)-0.3)+0.6*i*im(z^2)+c", "0", [-0.6, 0.1]),
            ("z^2/(z+2)+c/(z-3)+c*z", "1", [0.3, 0.2]),
            ("0.3*z^2/(z^2+3)^2+rabs(1/(z-4))+c/9", "1", [0.3, 0.2]),
            ("re(z)^3/2+rabs(c*z)+0.3*z*im(c*z)+c^2", "c", [-0.3, 0.4]),
            ("c*exp(z)+exp(c*z)/3", "0.2", [0.2, 0.3]),
            ("sin(z)*cos(2*z)/2+c", "0.3", [0.2, 0.3]),
            ("sinh(c*z)/2+rabs(cosh(z))/3+c", "0.3", [0.2, 0.3]),
        ] {
            let [x, y] = center.map(|v| BigFixed::from_f64(v, 4));
            let orbit = ReferenceOrbit::compute_for_formula(
                OrbitFormula::User(compile(formula, initial)),
                &FractalMode::Parameter,
                &x,
                &y,
                200,
                100.0,
                None,
            )
            .unwrap();
            let user = orbit.user.as_ref().unwrap();
            let last = orbit.z_re_im.len() - 1;
            let mut tested = 0;
            for at in 0..last {
                for level in 1..8 {
                    let found = user.fold_jumps.find(at, 1 << level, 0.0, 0.0);
                    let Some((jump, steps)) = found.filter(|f| f.1 == 1 << level) else {
                        continue;
                    };
                    let [r_z, r_c] = jump.radii();
                    for turn in 0..8 {
                        let (sin, cos) = f64::from(turn).sin_cos();
                        let dz = Complex::new(0.99 * r_z * cos, 0.99 * r_z * sin);
                        let dc = Complex::new(0.99 * r_c * sin, 0.99 * r_c * cos);
                        let mut powers = [Complex::ONE; MAX_C_DEGREE + 1];
                        for j in 1..=MAX_C_DEGREE {
                            powers[j] = powers[j - 1].mul(dc);
                        }
                        let constants = PixelConstants::new(&user.steps, [&powers]);
                        let exact = (at..at + steps)
                            .fold(Lanes::splat(dz), |dz, k| {
                                user.next::<1, ANY_CUTS>([k], dz, &constants)
                            })
                            .get(0);
                        // The largest change that `dz` and `dc` could cause. Each step may
                        // add its own error.
                        let [one, i] = [Complex::ONE, Complex::new(0.0, 1.0)];
                        let by_z = [one, i].map(|v| size(jump.apply(v, Complex::ZERO)));
                        let by_c = [one, i].map(|v| size(jump.apply(Complex::ZERO, v)));
                        let change = r_z * (by_z[0] + by_z[1]) + r_c * (by_c[0] + by_c[1]);
                        let allowed = 4.0 * steps as f64 * 1e-7 * change;
                        let jumped = jump.apply(dz, dc);
                        let error = size(Complex::new(jumped.re - exact.re, jumped.im - exact.im));
                        assert!(
                            error <= allowed,
                            "{formula}, {steps} from {at}: {error:e} {allowed:e}"
                        );
                        tested += 1;
                    }
                }
            }
            assert!(tested > 50, "{formula}: {tested}");
        }
    }

    #[test]
    fn a_user_formula_burning_ship_matches_the_built_in_one() {
        // Without an initial value, as the built-in formula.
        let by_user = OrbitFormula::User(compile("(abs(re(z))+i*abs(im(z)))^2+c", ""));
        let x = "-0.7541437269315902876122299551257835650670824306295501208504980712799";
        let y = "-1.1275557478695537190595192960319153828793534687924177099967099753508";
        for span in [1e-14, 1e-30, 2.8e-45] {
            let orbit = |formula: OrbitFormula| {
                let frac = BigFixed::required_frac_limbs(span);
                let parse = |t: &str| BigFixed::from_decimal_str(t, frac).unwrap();
                let mode = FractalMode::Parameter;
                let (x, y) = (parse(x), parse(y));
                ReferenceOrbit::compute_for_formula(formula, &mode, &x, &y, 1000, 100.0, None)
                    .unwrap()
            };
            let (mut by_user, mut built_in) = (
                orbit(by_user.clone()),
                orbit(PerturbFormula::BurningShip.into()),
            );
            // The view is so chaotic that the small errors of skips change some counts.
            by_user.user.as_mut().unwrap().fold_jumps = Default::default();
            built_in.real_bla = Default::default();
            let [by_user, built_in] = [&by_user, &built_in].map(|orbit| {
                let pixels = PerturbationEvaluator::new(orbit, 0.0, 0.0, 1.0, 1000, 100.0, None);
                let at = |k: i32| (f64::from(k) - 15.7) / 32.0 * span;
                (0..1024)
                    .map(|i| pixels.evaluate_iterations(at(i % 32), at(i / 32)).0)
                    .collect::<Vec<_>>()
            });
            assert!(by_user.iter().any(|&i| i != by_user[0]), "{span:e}");
            let same = by_user
                .iter()
                .zip(&built_in)
                .filter(|(a, b)| a == b)
                .count();
            assert!(same >= 1014, "{span:e}: {same}");
        }
    }

    #[test]
    fn only_some_formulas_have_deep_zoom() {
        for (formula, initial) in [
            ("z^2+c", "0"),
            ("z^9+c", ""),
            ("sqr(z)-(0.7+0.3*i)*z/3+c^2", "c"),
            ("c*z*(1-z)", "0.5"),
            ("(abs(re(z))+i*abs(im(z)))^2+c", "0"),
            ("re(z)*im(z)+rabs(z*c)+c", "0"),
            ("((z^2+c-1)/(2z+c-2))^2", "0"),
            ("z^2+c/z", "1"),
            ("z^-2+c", "1"),
            ("z^-2+c", ""),
            ("z^2+c/(c+1)", "0"),
            ("re(z)^8+im(z)^8+c", "0"),
            ("sin(z)+c", "0"),
            ("exp(-1/z)*c+z^2", "1"),
            // Sine and cosine of the same value share their cuts.
            ("sin(z)*cos(z)+exp(z)+cosh(z)*sinh(z)+cos(c)+sin(c)+c", "0"),
        ] {
            assert!(compile(formula, initial).supports_deep_zoom(), "{formula}");
        }
        for (formula, initial) in [
            ("tan(z)+c", "0"),
            ("sin(z)+sin(2*z)+sin(3*z)+sin(4*z)+sin(5*z)+c", "0"),
            ("z^-2+c", "0"),
            ("z^2+c", "1/c"),
            ("1/z+1/(z+1)+1/(z+2)+1/(z+3)+1/(z+4)+c", "0"),
            ("z^2.5+c", "0"),
            ("z^2+c+p", "0"),
            ("z^2+c+n", "0"),
            ("abs(z)+c", "0"),
            ("re(z)^9+c", "0"),
            // Two powers of 8 multiplied.
            ("re(z)^16+c", "0"),
            ("im(z)*re(z)^16+c", "0"),
            ("z^2+c", "sin(c)"),
            ("z^2+c", "re(c)"),
            ("z^60+c", "0"),
            ("z^2+1e19*c", "0"),
        ] {
            assert!(!compile(formula, initial).supports_deep_zoom(), "{formula}");
        }
    }

    #[test]
    fn extending_an_orbit_matches_computing_it_at_once() {
        for center in [["0", "1"], ["0.26", "0"]] {
            let formula = OrbitFormula::User(compile("z^2+c", "0"));
            let x = BigFixed::from_decimal_str(center[0], 4).unwrap();
            let y = BigFixed::from_decimal_str(center[1], 4).unwrap();
            let compute = |max| {
                let mode = FractalMode::Parameter;
                ReferenceOrbit::compute_for_formula(formula.clone(), &mode, &x, &y, max, 4.0, None)
                    .unwrap()
            };
            let whole = compute(500);
            for first in [0, 1, 28, 29, 30, 31, 32, 200] {
                let mut grown = compute(first);
                grown.extend(500, 4.0);
                assert_eq!(grown.z_re_im, whole.z_re_im, "{first}");
                assert_eq!(grown.escaped, whole.escaped, "{first}");
                let coefficients =
                    |o: &ReferenceOrbit| o.user.as_ref().unwrap().coefficients.clone();
                assert_eq!(coefficients(&grown), coefficients(&whole), "{first}");
                let jumps = |o: &ReferenceOrbit| o.user.as_ref().unwrap().jumps.clone();
                assert_eq!(jumps(&grown), jumps(&whole), "{first}");
            }
        }
    }

    #[test]
    fn jumps_match_single_steps() {
        for (formula, initial, seed, center, span) in [
            ("z^2+c", "0", None, ["0", "1"], 1e-20),
            ("z^2+c", "0", None, ["0", "1"], 1e-250),
            // `c` multiplies `z`, and has powers of its own.
            ("c*z*(1-z)", "0.5", None, ["4", "0"], 1e-20),
            ("z^2+c^3+c^2-c", "0", None, ["-2", "0"], 1e-20),
            ("z^3+c", "0", None, ["0", "1.4142135623730951"], 1e-12),
            ("z^2+c", "0", Some(["0", "1"]), ["0", "1"], 1e-20),
        ] {
            let frac = BigFixed::required_frac_limbs(span);
            let parse = |t: &str| BigFixed::from_decimal_str(t, frac).unwrap();
            let mode = match seed {
                None => FractalMode::Parameter,
                Some([re, im]) => FractalMode::Julia {
                    seed_re: parse(re),
                    seed_im: parse(im),
                },
            };
            let mut orbit = ReferenceOrbit::compute_for_formula(
                OrbitFormula::User(compile(formula, initial)),
                &mode,
                &parse(center[0]),
                &parse(center[1]),
                5000,
                16.0,
                None,
            )
            .unwrap();
            let trace = |orbit: &ReferenceOrbit, bailout_sq| {
                let evaluator =
                    PerturbationEvaluator::new(orbit, 0.0, 0.0, 1.0, 5000, bailout_sq, None);
                let user = orbit.user.as_ref().unwrap();
                (0..256)
                    .map(|i| {
                        let at = |k: i32| (f64::from(k) - 7.63) / 16.0 * span;
                        evaluator.trace_user::<true>(user, at(i % 16), at(i / 16), span)
                    })
                    .collect::<Vec<_>>()
            };
            // Four pixels at once must give the same bits.
            for (bailout_sq, max) in [(16.0, 5000), (5.0, 5000), (16.0, 90)] {
                let evaluator =
                    PerturbationEvaluator::new(&orbit, 0.0, 0.0, 1.0, max, bailout_sq, None);
                let user = orbit.user.as_ref().unwrap();
                for i in 0..64 {
                    let at = |k: i32| (f64::from(k) - 7.63) / 16.0 * span;
                    let dx = std::array::from_fn(|lane| at(i % 4 * 4 + lane as i32));
                    let dy = [at(i / 4); 4];
                    let ends = evaluator.trace_user_4(user, dx, dy);
                    for (lane, four) in ends.iter().enumerate() {
                        let one = evaluator.trace_user::<false>(user, dx[lane], dy[lane], 0.0);
                        let bits = |end: &PixelEnd| {
                            let values = [end.z.re, end.z.im, end.norm_sqr, end.previous_norm_sqr];
                            (end.iterations, end.outlived, values.map(f64::to_bits))
                        };
                        assert_eq!(bits(four), bits(&one), "{formula} at {span:e}");
                    }
                }
            }
            // The smaller bailout must not use jumps made for the larger one.
            let (jumped, small) = (trace(&orbit, 16.0), trace(&orbit, 5.0));
            let user = orbit.user.as_mut().unwrap();
            assert!(user.jumps.largest_dz > span, "{formula} has no jumps");
            user.jumps = JumpTable::default();
            for (ends, bailout_sq) in [(jumped, 16.0), (small, 5.0)] {
                for (a, b) in ends.iter().zip(trace(&orbit, bailout_sq)) {
                    assert_eq!(a.iterations, b.iterations, "{formula} at {span:e}");
                    let near = |x: f64, y: f64| (x - y).abs() < 1e-4 * y.abs().max(1.0);
                    assert!(near(a.norm_sqr, b.norm_sqr), "{formula} at {span:e}");
                    assert!(near(a.previous_norm_sqr, b.previous_norm_sqr), "{formula}");
                    let slope = |end: &PixelEnd| end.slope.re.hypot(end.slope.im);
                    let (a, b) = (slope(a), slope(&b));
                    assert!((a - b).abs() <= 1e-4 * b, "{formula}: {a:e} {b:e}");
                }
            }
        }
    }

    /// Distances in pixels on a grid of 16 by 16 pixels. `None` for points inside.
    fn distances(spec: &FractalSpec, viewport: &Viewport, force: bool) -> Vec<Option<f32>> {
        let mut engine =
            ZoomEngine::with_spec(16, 16, spec.clone(), TrueColorPalette::xaos_default());
        engine.set_solid_guess_range(0);
        engine.set_force_perturbation(force);
        engine.set_coloring(ColoringSpec {
            out_mode: OutColorMode::DistanceEst,
            ..ColoringSpec::default()
        });
        let stats = engine.render_frame(viewport.complex_rect(16, 16), None);
        assert_eq!(stats.used_perturbation, force);
        let aux = engine.aux().unwrap();
        let samples = engine.samples().iter().enumerate();
        samples
            .map(|(i, s)| (!s.is_interior()).then(|| aux.get(i).dist_est))
            .collect()
    }

    fn assert_close(a: &[Option<f32>], b: &[Option<f32>], tolerance: f32, name: &str) {
        let mut compared = 0;
        for (a, b) in a.iter().zip(b) {
            let (Some(a), Some(b)) = (a, b) else {
                assert_eq!(a, b, "{name}");
                continue;
            };
            assert!((a - b).abs() <= tolerance * b.max(1e-3), "{name}: {a} {b}");
            compared += u32::from(*b > 0.0);
        }
        assert!(compared > 100, "{name}: {compared}");
    }

    #[test]
    fn distances_match_the_built_in_formulas() {
        use crate::fractal::FormulaId;
        for (id, text) in [(FormulaId::Mandel, "z^2+c"), (FormulaId::Mandel3, "z^3+c")] {
            for (julia, x, y, span, force) in [
                (false, -0.5, 0.0, 3.0, false),
                (false, -0.75, 0.1, 0.02, true),
                // Not centered on zero, where the slope vanishes and there is no estimate.
                (true, 0.01, 0.02, 3.0, false),
                (true, 0.01, 0.02, 3.0, true),
                // Only for `z^2+c`, whose set has `c = i` on its edge.
                (false, 0.0, 1.0, 1e-40, true),
            ] {
                let spec = |formula: Formula| {
                    let mut spec = FractalSpec::for_formula(formula);
                    spec.max_iterations = 300;
                    spec.bailout_sq = 256.0;
                    // The built-in test for repeats has a tolerance.
                    spec.use_periodicity = false;
                    if julia {
                        spec.mode = FractalMode::Julia {
                            seed_re: BigFixed::from_f64(-0.7, 4),
                            seed_im: BigFixed::from_f64(0.27, 4),
                        };
                    }
                    spec
                };
                if id == FormulaId::Mandel3 && span < 1e-30 {
                    continue;
                }
                let frac = BigFixed::required_frac_limbs(span);
                let at = |v| BigFixed::from_f64(v, frac);
                let viewport = Viewport::at_high_precision(at(x), at(y), span);
                let by_user = spec(Formula::user(text, "0").unwrap());
                let by_user = distances(&by_user, &viewport, force);
                let built_in = distances(&spec(id.into()), &viewport, force);
                let name = format!("{text} at {span:e}, Julia {julia}, deep {force}");
                assert_close(&by_user, &built_in, 1e-2, &name);
            }
        }
    }

    #[test]
    fn deep_and_shallow_distances_are_equal() {
        // `c` multiplies `z`, starts the orbit, or has powers.
        for (formula, initial) in [
            ("c*z*(1-z)", "0.5"),
            ("z^2+c", "c^2/2"),
            ("z^3-z+c^2-c", ""),
        ] {
            let mut spec = FractalSpec::for_formula(Formula::user(formula, initial).unwrap());
            spec.max_iterations = 200;
            spec.bailout_sq = 1000.0;
            let viewport = view(0.3, 0.8, 4.0);
            let (deep, shallow) = (
                distances(&spec, &viewport, true),
                distances(&spec, &viewport, false),
            );
            assert_close(&deep, &shallow, 1e-3, formula);
        }
    }

    #[test]
    fn values_too_large_for_the_reference_are_still_drawn() {
        for (formula, initial, span) in [
            ("5e17*z^2+c", "0", 5.0),
            // The first value fits, but not the steps to it.
            ("z^2+c", "5e17*(c+2)*(c+2)/5e17-4", 1.0),
        ] {
            let spec = FractalSpec {
                max_iterations: 200,
                ..FractalSpec::for_formula(Formula::user(formula, initial).unwrap())
            };
            assert!(spec.supports_perturbation());
            let frame = |force| {
                let palette = TrueColorPalette::xaos_default();
                let mut engine = ZoomEngine::with_spec(64, 48, spec.clone(), palette);
                engine.set_solid_guess_range(0);
                engine.set_force_perturbation(force);
                let viewport = view(0.0, 0.0, span);
                let stats = engine.render_frame(viewport.complex_rect(64, 48), None);
                assert_eq!(stats.used_perturbation, force);
                engine.samples().iter().map(|s| s.iter).collect::<Vec<_>>()
            };
            let (deep, shallow) = (frame(true), frame(false));
            assert!(shallow.iter().any(|&i| i != shallow[0]), "{formula}");
            let same = deep.iter().zip(&shallow).filter(|(a, b)| a == b).count();
            assert!(same * 100 >= deep.len() * 99, "{formula}: {same}");
        }
    }

    #[test]
    fn perturbation_and_f64_draw_the_same_picture() {
        for (formula, initial, julia, max) in [
            ("z^2+c", "0", false, 200),
            ("z^3-z+c", "0", false, 200),
            ("c*z*(1-z)", "0.5", false, 200),
            ("z^2+c", "0", true, 200),
            // Longer orbits are too chaotic: the smallest change of the view changes them too.
            ("(abs(re(z)-1)+i*abs(im(z)+0.5))^2+c", "1-0.5*i", false, 50),
            ("abs(re(z^2)-0.3)+i*im(z^2)+c", "0", true, 50),
            ("((z^2+c-1)/(2z+c-2))^2", "0", false, 50),
            ("z^2+c/z", "1", false, 50),
            ("z^2+c/z", "1", true, 50),
            ("c*exp(z)", "0", false, 50),
            ("c*sin(z)", "1.5707963267948966", false, 50),
            ("cosh(z)+c", "0", true, 50),
        ] {
            let mut spec = FractalSpec::for_formula(Formula::user(formula, initial).unwrap());
            spec.max_iterations = max;
            if julia {
                spec.mode = FractalMode::Julia {
                    seed_re: BigFixed::from_f64(-0.7, 4),
                    seed_im: BigFixed::from_f64(0.27, 4),
                };
            }
            let frame = |force: bool, angle: f64| {
                let palette = TrueColorPalette::xaos_default();
                let mut engine = ZoomEngine::with_spec(160, 120, spec.clone(), palette);
                engine.set_force_perturbation(force);
                engine.set_solid_guess_range(0);
                engine.set_coloring(orbit_coloring());
                engine.set_exact_rotation_rad(angle);
                let mut viewport = view(0.1, 0.2, 4.0);
                let mut stats = Default::default();
                for _ in 0..3 {
                    stats = engine.render_frame(viewport.complex_rect(160, 120), None);
                    viewport.zoom_toward(0.2, 0.1, 0.95);
                }
                assert_eq!(stats.used_perturbation, force);
                let aux = engine.aux().unwrap();
                let samples = engine.samples().iter().enumerate();
                samples.map(|(i, s)| (*s, aux.get(i))).collect::<Vec<_>>()
            };
            for angle in [0.0, 0.4] {
                let (deep, shallow) = (frame(true, angle), frame(false, angle));
                let close = |a: f32, b: f32| (a - b).abs() < 1e-3 * a.abs().max(1.0);
                let near = |a: &(FractalSample, AuxSample), b: &(FractalSample, AuxSample)| {
                    a.0.iter == b.0.iter
                        && close(a.0.smooth_frac, b.0.smooth_frac)
                        && close(a.1.z_re, b.1.z_re)
                        && close(a.1.z_im, b.1.z_im)
                        && close(a.1.c_re, b.1.c_re)
                        && close(a.1.c_im, b.1.c_im)
                };
                let same = deep
                    .iter()
                    .zip(&shallow)
                    .filter(|(a, b)| near(a, b))
                    .count();
                assert!(same * 100 >= deep.len() * 99, "{formula}: {same}");
            }
        }
    }

    #[test]
    fn a_deep_frame_drawn_in_slices_matches_one_drawn_at_once() {
        let mut spec = FractalSpec::for_formula(Formula::user("(z-1)^2+c+1", "1").unwrap());
        spec.max_iterations = 500;
        let rect = view(0.0, 1.0, 1e-20).complex_rect(48, 36);
        let engine = || {
            let palette = TrueColorPalette::xaos_default();
            let mut engine = ZoomEngine::with_spec(48, 36, spec.clone(), palette);
            engine.set_solid_guess_range(0);
            engine.set_coloring(orbit_coloring());
            engine
        };
        let (mut whole, mut sliced) = (engine(), engine());
        assert!(whole.render_frame(rect.clone(), None).used_perturbation);
        let mut passes = 0;
        while passes == 0 || sliced.has_pending_work() {
            let stats = sliced.render_frame_cooperative(rect.clone(), Duration::ZERO, None);
            assert!(stats.used_perturbation);
            passes += 1;
            assert!(passes < 100);
        }
        assert!(passes > 1);
        assert!(whole.pixels().iter().any(|&p| p != whole.pixels()[0]));
        assert_eq!(sliced.pixels(), whole.pixels());
    }
}
