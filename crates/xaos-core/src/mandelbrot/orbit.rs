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

//! Arbitrary-precision Mandelbrot reference orbits and ground-truth evaluation helper.

use std::sync::atomic::{AtomicBool, Ordering};

use crate::bigfixed::BigFixed;
use crate::palette::{TrueColor, TrueColorPalette};

use super::bla::BlaTable;

/// Reusable scratch buffers for the 3-squaring `BigFixed` Mandelbrot step `z <- z^2 + c`.
struct BigFixedComplexScratch {
    zr2: BigFixed,
    zi2: BigFixed,
    sum: BigFixed,
    sum2: BigFixed,
    tmp_re: BigFixed,
    tmp_im: BigFixed,
}

impl BigFixedComplexScratch {
    fn new(frac: usize) -> Self {
        Self {
            zr2: BigFixed::zero(frac),
            zi2: BigFixed::zero(frac),
            sum: BigFixed::zero(frac),
            sum2: BigFixed::zero(frac),
            tmp_re: BigFixed::zero(frac),
            tmp_im: BigFixed::zero(frac),
        }
    }

    /// 3-squaring complex square identity with zero heap allocations:
    ///   `Re(z^2 + c) = zr^2 - zi^2 + cr`
    ///   `Im(z^2 + c) = (zr + zi)^2 - zr^2 - zi^2 + ci`
    #[inline(always)]
    fn step(&mut self, zr: &mut BigFixed, zi: &mut BigFixed, cr: &BigFixed, ci: &BigFixed) {
        zr.square_into(&mut self.zr2);
        zi.square_into(&mut self.zi2);
        zr.add_into(zi, &mut self.sum);
        self.sum.square_into(&mut self.sum2);

        self.sum2.sub_into(&self.zr2, &mut self.tmp_im);
        self.tmp_im.sub_into(&self.zi2, &mut self.sum);
        self.sum.add_into(ci, &mut self.tmp_im);
        core::mem::swap(zi, &mut self.tmp_im);

        self.zr2.sub_into(&self.zi2, &mut self.tmp_re);
        self.tmp_re.add_into(cr, zr);
    }
}

/// Evaluates a Mandelbrot pixel purely in arbitrary precision (`BigFixed`).
/// Used as ground truth in deep-zoom regression tests.
pub fn evaluate_bigfixed(
    c_re: &BigFixed,
    c_im: &BigFixed,
    max_iterations: u32,
    bailout_sq: f64,
    palette: &TrueColorPalette,
) -> TrueColor {
    let frac = c_re.frac_limbs().max(c_im.frac_limbs());
    let cr = c_re.with_precision(frac);
    let ci = c_im.with_precision(frac);
    let mut zr = cr.clone();
    let mut zi = ci.clone();
    let mut scratch = BigFixedComplexScratch::new(frac);
    let bailout = bailout_sq.max(4.0);

    for iter in 0..max_iterations {
        let zr_f = zr.to_f64();
        let zi_f = zi.to_f64();
        if !(zr_f * zr_f + zi_f * zi_f < bailout) {
            return palette.exterior(iter);
        }
        scratch.step(&mut zr, &mut zi, &cr, &ci);
    }
    palette.interior()
}

/// High-precision reference orbit computed once per frame (or reused/extended incrementally)
/// for perturbation-theory deep zooming.
///
/// Stores `Z_0 = 0`, `Z_1 = C`, `Z_{n+1} = Z_n^2 + C` rounded to `f64`, plus `(last_zr, last_zi)`
/// so increasing `max_iterations` extends the existing orbit without restarting from 0, and a
/// precomputed [`BlaTable`] for multi-step iteration skipping.
#[derive(Clone, Debug)]
pub struct ReferenceOrbit {
    pub c_re: BigFixed,
    pub c_im: BigFixed,
    pub z_re: Vec<f64>,
    pub z_im: Vec<f64>,
    last_zr: BigFixed,
    last_zi: BigFixed,
    pub max_iterations: u32,
    pub bailout_sq: f64,
    pub escaped: bool,
    pub bla: BlaTable,
}

impl ReferenceOrbit {
    /// Computes a reference orbit at `(c_re, c_im)` with zero heap allocations inside the
    /// iteration loop using symmetric squaring and the 3-squaring complex square identity.
    pub fn compute(c_re: &BigFixed, c_im: &BigFixed, max_iterations: u32, bailout_sq: f64) -> Self {
        Self::compute_cancellable(c_re, c_im, max_iterations, bailout_sq, None).unwrap()
    }

    /// Computes a reference orbit, aborting promptly if `cancel` is set (checked every 256 steps).
    pub fn compute_cancellable(
        c_re: &BigFixed,
        c_im: &BigFixed,
        max_iterations: u32,
        bailout_sq: f64,
        cancel: Option<&AtomicBool>,
    ) -> Option<Self> {
        let frac = c_re.frac_limbs().max(c_im.frac_limbs());
        let cr = c_re.with_precision(frac);
        let ci = c_im.with_precision(frac);

        let cap = max_iterations as usize + 2;
        let mut z_re = Vec::with_capacity(cap);
        let mut z_im = Vec::with_capacity(cap);

        // Z_0 = 0
        z_re.push(0.0);
        z_im.push(0.0);

        let bailout = bailout_sq.max(4.0);
        let mut orbit = Self {
            last_zr: cr.clone(),
            last_zi: ci.clone(),
            c_re: cr,
            c_im: ci,
            z_re,
            z_im,
            max_iterations: 0,
            bailout_sq: bailout,
            escaped: false,
            bla: BlaTable::default(),
        };

        if orbit.extend_inner(max_iterations, bailout, cancel, true) {
            Some(orbit)
        } else {
            None
        }
    }

    /// Clones orbit state without copying the [`BlaTable`] (useful before calling `extend`).
    pub fn clone_without_bla(&self) -> Self {
        Self {
            c_re: self.c_re.clone(),
            c_im: self.c_im.clone(),
            z_re: self.z_re.clone(),
            z_im: self.z_im.clone(),
            last_zr: self.last_zr.clone(),
            last_zi: self.last_zi.clone(),
            max_iterations: self.max_iterations,
            bailout_sq: self.bailout_sq,
            escaped: self.escaped,
            bla: BlaTable::default(),
        }
    }

    /// Extends an existing unescaped orbit to `new_max_iterations` without recomputing from 0.
    pub fn extend(&mut self, new_max_iterations: u32, bailout_sq: f64) {
        self.extend_cancellable(new_max_iterations, bailout_sq, None);
    }

    /// Extends an existing unescaped orbit with cooperative cancellation.
    /// Returns `true` if completed, `false` if cancelled.
    pub fn extend_cancellable(
        &mut self,
        new_max_iterations: u32,
        bailout_sq: f64,
        cancel: Option<&AtomicBool>,
    ) -> bool {
        if self.escaped || new_max_iterations <= self.max_iterations {
            return true;
        }
        self.extend_inner(new_max_iterations, bailout_sq, cancel, false)
    }

    fn extend_inner(
        &mut self,
        target_max_iter: u32,
        bailout_sq: f64,
        cancel: Option<&AtomicBool>,
        is_fresh: bool,
    ) -> bool {
        let frac = self.c_re.frac_limbs();
        let start_iter = if is_fresh { 0 } else { self.max_iterations + 1 };
        if start_iter > target_max_iter {
            return true;
        }

        let extra = (target_max_iter - start_iter + 1) as usize;
        self.z_re.reserve(extra);
        self.z_im.reserve(extra);

        let mut scratch = BigFixedComplexScratch::new(frac);
        let bailout = bailout_sq.max(4.0);

        for iter in start_iter..=target_max_iter {
            if let Some(flag) = cancel {
                if (iter & 255) == 0 && flag.load(Ordering::Relaxed) {
                    return false;
                }
            }

            let zr_f = self.last_zr.to_f64();
            let zi_f = self.last_zi.to_f64();
            self.z_re.push(zr_f);
            self.z_im.push(zi_f);

            if !(zr_f * zr_f + zi_f * zi_f < bailout) {
                self.escaped = true;
                self.max_iterations = target_max_iter;
                self.bailout_sq = bailout;
                self.bla = BlaTable::build(&self.z_re, &self.z_im, bailout);
                return true;
            }

            scratch.step(&mut self.last_zr, &mut self.last_zi, &self.c_re, &self.c_im);
        }

        self.max_iterations = target_max_iter;
        self.bailout_sq = bailout;
        self.bla = BlaTable::build(&self.z_re, &self.z_im, bailout);
        true
    }

    #[inline(always)]
    pub fn len(&self) -> usize {
        self.z_re.len()
    }

    #[inline(always)]
    pub fn is_empty(&self) -> bool {
        self.z_re.is_empty()
    }
}
