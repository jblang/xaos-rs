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

//! Deep zoom for polynomial user formulas.
//!
//! The reference orbit stores, for each step, the coefficients that
//! [`TaylorProgram`] computes in high precision. Each pixel then follows its difference
//! from the reference in `f64`.

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

use crate::bigfixed::BigFixed;
use crate::formula_compiler::taylor::{
    Differences, TaylorMachine, TaylorProgram, Term, MAX_C_DEGREE,
};
use crate::formula_compiler::{limited, Complex, UserFormula};
use crate::palette::{AuxSample, FractalSample};

use super::bla::PerturbFormula;
use super::kernels::distance_in_pixels;
use super::orbit::ReferenceOrbit;
use super::perturbation::{outlived_escaped_ref, PerturbationEvaluator};
use super::user_jumps::JumpTable;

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

/// The part of a [`ReferenceOrbit`] that only user formulas have.
#[derive(Clone, Debug)]
pub struct UserOrbit {
    pub(super) formula: Arc<UserFormula>,
    machine: TaylorMachine,
    z: (BigFixed, BigFixed),
    /// The first value, which re-centering subtracts.
    z0: (BigFixed, BigFixed),
    /// The powers of each coefficient, with the highest power of `dz` first.
    terms: Vec<Term>,
    /// For each of `terms`, its place among the coefficients of the machine.
    order: Vec<usize>,
    /// `terms.len()` coefficients for each step.
    coefficients: Vec<[f64; 2]>,
    pub jumps: JumpTable,
    /// How the first value changes with powers of `dc`, from the first power on.
    start: [Complex; MAX_C_DEGREE],
    /// The first value was too large for `BigFixed`, so every pixel is computed directly.
    start_overflowed: bool,
    /// The orbit ended because a value was too large for `BigFixed`. A longer reference
    /// can't be found then, so pixels don't ask for one.
    truncated: bool,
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
                let terms = program.result_terms().to_vec();
                let mut machine = TaylorMachine::new(program, frac);
                if machine.run(point, point) {
                    let value = machine.value();
                    z0 = (value.0.clone(), value.1.clone());
                    for (term, [re, im]) in terms[1..].iter().zip(machine.coefficients()) {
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
        let all = &program.result_terms()[1..];
        let mut order: Vec<usize> = (0..all.len()).collect();
        order.sort_by_key(|&i| std::cmp::Reverse(all[i]));
        let terms = order.iter().map(|&i| all[i]).collect();
        Some(Self {
            formula,
            machine: TaylorMachine::new(program, frac),
            z: z0.clone(),
            z0,
            terms,
            order,
            coefficients: Vec::new(),
            jumps: JumpTable::default(),
            start,
            start_overflowed,
            truncated: false,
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
        let mut unordered = Vec::with_capacity(user.terms.len());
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
            unordered.clear();
            unordered.extend(user.machine.coefficients());
            user.coefficients
                .extend(user.order.iter().map(|&i| unordered[i]));
            let next = user.machine.value();
            user.z.0.copy_from(next.0);
            user.z.1.copy_from(next.1);
            orbit.z_re_im.push([next.0.to_f64(), next.1.to_f64()]);
            orbit
                .z_minus_z0
                .push([next.0.sub_to_f64(&user.z0.0), next.1.sub_to_f64(&user.z0.1)]);
        }
        orbit.max_iterations = target;
        // As for built-in formulas, the first step of a parameter orbit usually leaves a
        // critical point, so no jump contains it.
        let base = usize::from(!orbit.is_julia);
        user.jumps = JumpTable::new(
            &orbit.z_re_im,
            bailout_sq,
            &user.terms,
            &user.coefficients,
            base,
        );
        true
    }
}

impl UserOrbit {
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
        let mut degree = self.terms.first().map_or(0, |t| t.0);
        let lower = |sum: &mut Complex, by_z: &mut Complex, by_c: &mut Complex| {
            *by_z = by_z.mul(dz).add(*sum);
            *by_c = by_c.mul(dz);
            *sum = sum.mul(dz);
        };
        for (&(j, k), &[re, im]) in self.terms.iter().zip(coefficients) {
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

impl PerturbationEvaluator<'_> {
    /// `SLOPE` also follows how `z` changes when the point moves by `pixel_step`.
    fn trace_user<const SLOPE: bool>(
        &self,
        user: &UserOrbit,
        dx: f64,
        dy: f64,
        pixel_step: f64,
    ) -> PixelEnd {
        let orbit = self.orbit;
        let d = Complex::new(dx - self.ref_offset_x, dy - self.ref_offset_y);
        let slope_c = Complex::real(if orbit.is_julia { 0.0 } else { pixel_step });
        let mut slope = Complex::real(pixel_step);
        if user.start_overflowed {
            return self.finish_user_directly::<SLOPE>(user, None, d, 0, None, [slope, slope_c]);
        }
        // `powers[j]` is `dc^j`.
        let mut powers = [Complex::ZERO; MAX_C_DEGREE + 1];
        powers[0] = Complex::ONE;
        let mut dz = d;
        if !orbit.is_julia {
            dz = Complex::ZERO;
            let mut by_c = Complex::ZERO;
            for j in 1..=MAX_C_DEGREE {
                powers[j] = powers[j - 1].mul(d);
                dz = dz.add(user.start[j - 1].mul(powers[j]));
                let by_power = Complex::real(j as f64).mul(powers[j - 1]);
                by_c = by_c.add(user.start[j - 1].mul(by_power));
            }
            slope = by_c.mul(slope_c);
        }
        let last = orbit.z_re_im.len() - 1;
        let count = user.terms.len();
        // A table made for a larger bailout could jump over an escape.
        let largest_dz = if self.bailout_sq >= orbit.bailout_sq {
            user.jumps.largest_dz
        } else {
            0.0
        };
        let dc = if orbit.is_julia {
            0.0
        } else {
            d.re.hypot(d.im)
        };
        let mut at = 0;
        let mut hit_end = false;
        let mut previous = None;
        let mut iterations = 0;
        loop {
            let [re, im] = orbit.z_re_im[at];
            let z = Complex::new(re + dz.re, im + dz.im);
            let norm_sqr = z.norm_sqr();
            // Not a number counts as escaped.
            let inside = norm_sqr < self.bailout_sq;
            if iterations >= self.max_iterations || !inside {
                return PixelEnd {
                    iterations,
                    z,
                    norm_sqr,
                    previous_norm_sqr: previous.unwrap_or(norm_sqr),
                    outlived: !user.truncated
                        && outlived_escaped_ref(orbit.escaped, last, iterations, hit_end),
                    slope,
                };
            }
            // Continue from the start of the reference when the pixel is closer to it, or
            // when the reference ends.
            let [re, im] = orbit.z_minus_z0[at];
            let from_start = Complex::new(re + dz.re, im + dz.im);
            if at == last || size(from_start) < size(dz) {
                hit_end |= at == last && orbit.escaped;
                dz = from_start;
                at = 0;
                if last == 0 {
                    // There are no steps to follow. Only a formula with huge values gets here.
                    let slopes = [slope, slope_c];
                    return self.finish_user_directly::<SLOPE>(
                        user,
                        Some(z),
                        d,
                        iterations,
                        previous,
                        slopes,
                    );
                }
            }
            let bound = size(dz) * std::f64::consts::SQRT_2;
            if bound < largest_dz {
                let limit = (last - at).min((self.max_iterations - iterations) as usize);
                if let Some((jump, steps)) = user.jumps.find(at, limit, bound, dc) {
                    let next = jump.apply(dz, powers[1]);
                    let [z_re, z_im] = orbit.z_re_im[at + steps];
                    // Colors need the last value inside, so don't jump to an escape.
                    if Complex::new(z_re + next.re, z_im + next.im).norm_sqr() < self.bailout_sq {
                        if SLOPE {
                            slope = limited(jump.slope(dz, powers[1], slope, slope_c));
                        }
                        dz = next;
                        at += steps;
                        iterations += steps as u32;
                        continue;
                    }
                }
            }
            let mut next = Complex::ZERO;
            let mut degree = user.terms.first().map_or(0, |t| t.0);
            let step = &user.coefficients[at * count..][..count];
            for (term, &[re, im]) in user.terms.iter().zip(step) {
                while degree > term.0 {
                    next = next.mul(dz);
                    degree -= 1;
                }
                next = next.add(Complex::new(re, im).mul(powers[usize::from(term.1)]));
            }
            for _ in 0..degree {
                next = next.mul(dz);
            }
            if SLOPE {
                slope = limited(user.step_slope(step, dz, &powers, slope, slope_c));
            }
            dz = next;
            previous = Some(norm_sqr);
            at += 1;
            iterations += 1;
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
        use crate::formula_compiler::Lanes;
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
        machine.run((&z.0, &z.1), c).then_some(())?;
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
    /// differ, how many were compared and how many different counts there were. Leaves out
    /// pixels whose count changes when they move by a trillionth of a pixel.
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
        let evaluator =
            PerturbationEvaluator::new(&orbit, rx, ry, scale, max_iterations, bailout_sq, None);
        let mut kinds: Vec<u32> = grid.iter().map(|p| p.2).collect();
        kinds.sort_unstable();
        kinds.dedup();
        let (mut wrong, mut compared) = (0, 0);
        for &(dx, dy, expected) in &grid {
            if exact(dx + step * 1e-12, dy) != expected {
                continue;
            }
            compared += 1;
            wrong += usize::from(evaluator.evaluate_iterations(dx, dy).0 != expected);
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
    fn only_polynomials_have_deep_zoom() {
        for (formula, initial) in [
            ("z^2+c", "0"),
            ("z^9+c", ""),
            ("sqr(z)-(0.7+0.3*i)*z/3+c^2", "c"),
            ("c*z*(1-z)", "0.5"),
        ] {
            assert!(compile(formula, initial).supports_deep_zoom(), "{formula}");
        }
        for (formula, initial) in [
            ("sin(z)+c", "0"),
            ("z^2+c/z", "0"),
            ("z^-2+c", "0"),
            ("z^2.5+c", "0"),
            ("z^2+c+p", "0"),
            ("z^2+c+n", "0"),
            ("(abs(re(z))+i*abs(im(z)))^2+c", "0"),
            ("z^2+c", "sin(c)"),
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
            // The smaller bailout must not use jumps made for the larger one.
            let (jumped, small) = (trace(&orbit, 16.0), trace(&orbit, 5.0));
            let user = orbit.user.as_mut().unwrap();
            assert!(user.jumps.largest_dz > span, "{formula} has no jumps");
            user.jumps = JumpTable::default();
            for (ends, bailout_sq) in [(jumped, 16.0), (small, 5.0)] {
                for (a, b) in ends.iter().zip(trace(&orbit, bailout_sq)) {
                    assert_eq!(a.iterations, b.iterations, "{formula} at {span:e}");
                    let near = |x: f64, y: f64| (x - y).abs() < 1e-6 * y.abs().max(1.0);
                    assert!(near(a.norm_sqr, b.norm_sqr), "{formula} at {span:e}");
                    assert!(near(a.previous_norm_sqr, b.previous_norm_sqr), "{formula}");
                    let slope = |end: &PixelEnd| end.slope.re.hypot(end.slope.im);
                    let (a, b) = (slope(a), slope(&b));
                    assert!((a - b).abs() <= 1e-6 * b, "{formula}: {a:e} {b:e}");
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
                let typed = spec(Formula::user(text, "0").unwrap());
                let typed = distances(&typed, &viewport, force);
                let built_in = distances(&spec(id.into()), &viewport, force);
                let name = format!("{text} at {span:e}, Julia {julia}, deep {force}");
                assert_close(&typed, &built_in, 1e-2, &name);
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
        for (formula, initial, julia) in [
            ("z^2+c", "0", false),
            ("z^3-z+c", "0", false),
            ("c*z*(1-z)", "0.5", false),
            ("z^2+c", "0", true),
        ] {
            let mut spec = FractalSpec::for_formula(Formula::user(formula, initial).unwrap());
            spec.max_iterations = 200;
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
