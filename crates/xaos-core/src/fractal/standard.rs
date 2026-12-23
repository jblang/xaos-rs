// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Partly ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/formulas.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/docalc.h
// The original says:
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// Thanks to everyone who worked on XaoS. See CREDITS.md.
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

// NaN-safe bailout checks throughout this module intentionally use `!(a < b)`
// so NaN lanes are treated as escaped rather than stalling until max_iter.
#![allow(clippy::neg_cmp_op_on_partial_ord)]
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

//! Fast standard `f64` Mandelbrot evaluator with XaoS-style loop unrolling, periodicity
//! checking, cardioid/period-2 bulb rejection, and 4-wide lockstep SIMD batching.

use crate::palette::FractalSample;

use super::MandelbrotConfig;

#[inline(always)]
fn mandel_step(
    z_re: &mut f64,
    z_im: &mut f64,
    re_sq: &mut f64,
    im_sq: &mut f64,
    c_re: f64,
    c_im: f64,
) {
    *z_im = (*z_im * *z_re) * 2.0 + c_im;
    *z_re = *re_sq - *im_sq + c_re;
    *im_sq = *z_im * *z_im;
    *re_sq = *z_re * *z_re;
}

#[allow(clippy::too_many_arguments)]
#[inline(always)]
fn run_exact_escape(
    z_re: &mut f64,
    z_im: &mut f64,
    re_sq: &mut f64,
    im_sq: &mut f64,
    c_re: f64,
    c_im: f64,
    bailout: f64,
    mut rem: u32,
) -> u32 {
    while *re_sq + *im_sq < bailout && rem > 0 {
        mandel_step(z_re, z_im, re_sq, im_sq, c_re, c_im);
        rem -= 1;
    }
    rem
}

/// Fast Mandelbrot set evaluator modeled on XaoS's unrolled calculation and periodicity
/// detection loops (`src/engine/docalc.h` and `src/engine/formulas.cpp`), plus a 4-wide
/// lockstep batch path that lets LLVM emit NEON/AVX2 SIMD instructions.
#[derive(Clone, Copy)]
pub struct MandelbrotEvaluator {
    pub max_iterations: u32,
    pub bailout_sq: f64,
    pub log_bailout: f64,
    pub periodicity_tolerance: f64,
}

impl MandelbrotEvaluator {
    #[inline]
    pub fn new(config: MandelbrotConfig, periodicity_tolerance: f64) -> Self {
        let bailout_sq = config.bailout_radius_sq.max(0.0);
        Self {
            max_iterations: config.max_iterations.max(1),
            bailout_sq,
            log_bailout: FractalSample::log_bailout(bailout_sq),
            periodicity_tolerance,
        }
    }

    /// Evaluates a single complex point `c = c_re + i * c_im` and returns its escape sample.
    #[inline]
    pub fn evaluate_sample(&self, c_re: f64, c_im: f64, check_periodicity: bool) -> FractalSample {
        if self.bailout_sq >= 4.0 && is_in_main_cardioid_or_period2_bulb(c_re, c_im) {
            return FractalSample::interior();
        }
        if check_periodicity {
            self.evaluate_with_periodicity(c_re, c_im)
        } else {
            self.evaluate_unrolled(c_re, c_im)
        }
    }

    /// Evaluates 4 complex points in lockstep, returning continuous [`FractalSample`] values.
    #[inline]
    pub fn evaluate_4_samples(
        &self,
        c_re: [f64; 4],
        c_im: [f64; 4],
        check_periodicity: bool,
    ) -> [FractalSample; 4] {
        let interior = FractalSample::interior();
        let mut inside_mask = [false; 4];
        let mut all_inside = true;
        if self.bailout_sq >= 4.0 {
            for lane in 0..4 {
                let inside = is_in_main_cardioid_or_period2_bulb(c_re[lane], c_im[lane]);
                inside_mask[lane] = inside;
                if !inside {
                    all_inside = false;
                }
            }
        } else {
            all_inside = false;
        }
        if all_inside {
            return [interior; 4];
        }

        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let mut out = [interior; 4];

        if inside_mask.iter().any(|&b| b) || max_iter < 16 {
            for lane in 0..4 {
                if !inside_mask[lane] {
                    out[lane] = if check_periodicity {
                        self.evaluate_with_periodicity(c_re[lane], c_im[lane])
                    } else {
                        self.evaluate_unrolled(c_re[lane], c_im[lane])
                    };
                }
            }
            return out;
        }

        let mut z_re = c_re;
        let mut z_im = c_im;
        let mut re_sq = [
            c_re[0] * c_re[0],
            c_re[1] * c_re[1],
            c_re[2] * c_re[2],
            c_re[3] * c_re[3],
        ];
        let mut im_sq = [
            c_im[0] * c_im[0],
            c_im[1] * c_im[1],
            c_im[2] * c_im[2],
            c_im[3] * c_im[3],
        ];

        if check_periodicity {
            let tol = self.periodicity_tolerance;
            let mut iter_done = 0u32;
            let mut saved_re = z_re;
            let mut saved_im = z_im;

            // Initial 8-step prologue before seeding periodicity reference.
            if iter_done + 8 <= max_iter
                && (re_sq[0] + im_sq[0] < bailout)
                && (re_sq[1] + im_sq[1] < bailout)
                && (re_sq[2] + im_sq[2] < bailout)
                && (re_sq[3] + im_sq[3] < bailout)
            {
                saved_re = z_re;
                saved_im = z_im;
                for _ in 0..8 {
                    for lane in 0..4 {
                        z_im[lane] = (z_im[lane] * z_re[lane]) * 2.0 + c_im[lane];
                        z_re[lane] = re_sq[lane] - im_sq[lane] + c_re[lane];
                        im_sq[lane] = z_im[lane] * z_im[lane];
                        re_sq[lane] = z_re[lane] * z_re[lane];
                    }
                }
                iter_done += 8;
            }

            let any_esc_init = !(re_sq[0] + im_sq[0] < bailout)
                || !(re_sq[1] + im_sq[1] < bailout)
                || !(re_sq[2] + im_sq[2] < bailout)
                || !(re_sq[3] + im_sq[3] < bailout);
            if any_esc_init {
                if iter_done >= 8 {
                    iter_done -= 8;
                    z_re = saved_re;
                    z_im = saved_im;
                }
                for lane in 0..4 {
                    out[lane] = self.finish_scalar_with_periodicity(
                        c_re[lane],
                        c_im[lane],
                        z_re[lane],
                        z_im[lane],
                        max_iter - iter_done,
                        z_re[lane],
                        z_im[lane],
                        7,
                        10,
                        false,
                    );
                }
                return out;
            }

            let mut ref_re = z_re;
            let mut ref_im = z_im;
            let mut save_mask: u32 = 7;
            let mut widen_countdown: u32 = 10;
            let mut peri_hit = [false; 4];

            while iter_done + 8 <= max_iter {
                let all_active = (re_sq[0] + im_sq[0] < bailout)
                    && (re_sq[1] + im_sq[1] < bailout)
                    && (re_sq[2] + im_sq[2] < bailout)
                    && (re_sq[3] + im_sq[3] < bailout);
                if !all_active {
                    break;
                }
                saved_re = z_re;
                saved_im = z_im;
                peri_hit = [false; 4];

                for _ in 0..8 {
                    for lane in 0..4 {
                        z_im[lane] = (z_im[lane] * z_re[lane]) * 2.0 + c_im[lane];
                        z_re[lane] = re_sq[lane] - im_sq[lane] + c_re[lane];
                        im_sq[lane] = z_im[lane] * z_im[lane];
                        re_sq[lane] = z_re[lane] * z_re[lane];
                        peri_hit[lane] |= (ref_re[lane] - z_re[lane]).abs() < tol
                            && (ref_im[lane] - z_im[lane]).abs() < tol;
                    }
                }
                iter_done += 8;

                // Always check bailout BEFORE periodicity so no escaping lane is misclassified.
                let any_escaped = !(re_sq[0] + im_sq[0] < bailout)
                    || !(re_sq[1] + im_sq[1] < bailout)
                    || !(re_sq[2] + im_sq[2] < bailout)
                    || !(re_sq[3] + im_sq[3] < bailout);
                if any_escaped {
                    iter_done -= 8;
                    z_re = saved_re;
                    z_im = saved_im;
                    peri_hit = [false; 4];
                    break;
                }

                if peri_hit[0] && peri_hit[1] && peri_hit[2] && peri_hit[3] {
                    return [interior; 4];
                }
                if peri_hit[0] || peri_hit[1] || peri_hit[2] || peri_hit[3] {
                    break;
                }

                if ((max_iter - iter_done) & save_mask) == 0 {
                    ref_re = z_re;
                    ref_im = z_im;
                    widen_countdown -= 1;
                    if widen_countdown == 0 {
                        save_mask = ((save_mask + 1) << 1) - 1;
                        widen_countdown = 10;
                    }
                }
            }

            let rem_after = max_iter - iter_done;
            for lane in 0..4 {
                out[lane] = if peri_hit[lane] {
                    interior
                } else {
                    self.finish_scalar_with_periodicity(
                        c_re[lane],
                        c_im[lane],
                        z_re[lane],
                        z_im[lane],
                        rem_after,
                        ref_re[lane],
                        ref_im[lane],
                        save_mask,
                        widen_countdown,
                        true,
                    )
                };
            }
            return out;
        }

        let mut iter_done = 0u32;
        let mut saved_re = z_re;
        let mut saved_im = z_im;

        while iter_done + 8 <= max_iter {
            let all_active = (re_sq[0] + im_sq[0] < bailout)
                && (re_sq[1] + im_sq[1] < bailout)
                && (re_sq[2] + im_sq[2] < bailout)
                && (re_sq[3] + im_sq[3] < bailout);
            if !all_active {
                break;
            }

            saved_re = z_re;
            saved_im = z_im;

            for _ in 0..8 {
                for lane in 0..4 {
                    z_im[lane] = (z_im[lane] * z_re[lane]) * 2.0 + c_im[lane];
                    z_re[lane] = re_sq[lane] - im_sq[lane] + c_re[lane];
                    im_sq[lane] = z_im[lane] * z_im[lane];
                    re_sq[lane] = z_re[lane] * z_re[lane];
                }
            }
            iter_done += 8;
        }

        let any_escaped = !(re_sq[0] + im_sq[0] < bailout)
            || !(re_sq[1] + im_sq[1] < bailout)
            || !(re_sq[2] + im_sq[2] < bailout)
            || !(re_sq[3] + im_sq[3] < bailout);

        if any_escaped && iter_done >= 8 {
            iter_done -= 8;
            z_re = saved_re;
            z_im = saved_im;
        }

        for lane in 0..4 {
            out[lane] = self.finish_scalar_unrolled(
                c_re[lane],
                c_im[lane],
                z_re[lane],
                z_im[lane],
                max_iter - iter_done,
            );
        }
        out
    }

    #[inline]
    fn finish_scalar_unrolled(
        &self,
        c_re: f64,
        c_im: f64,
        mut z_re: f64,
        mut z_im: f64,
        mut remaining: u32,
    ) -> FractalSample {
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let mut re_sq = z_re * z_re;
        let mut im_sq = z_im * z_im;

        if remaining >= 16 {
            let prologue = 8 + (remaining & 7);
            let rem = run_exact_escape(
                &mut z_re, &mut z_im, &mut re_sq, &mut im_sq, c_re, c_im, bailout, prologue,
            );
            if re_sq + im_sq < bailout {
                let mut chunks = ((remaining - prologue) & !7) >> 3;
                let mut saved_re = z_re;
                let mut saved_im = z_im;
                while chunks > 0 {
                    saved_re = z_re;
                    saved_im = z_im;
                    for _ in 0..8 {
                        mandel_step(&mut z_re, &mut z_im, &mut re_sq, &mut im_sq, c_re, c_im);
                    }
                    chunks -= 1;
                    if !(re_sq + im_sq < bailout) {
                        break;
                    }
                }
                if !(re_sq + im_sq < bailout) {
                    z_re = saved_re;
                    z_im = saved_im;
                    re_sq = z_re * z_re;
                    im_sq = z_im * z_im;
                    remaining = run_exact_escape(
                        &mut z_re,
                        &mut z_im,
                        &mut re_sq,
                        &mut im_sq,
                        c_re,
                        c_im,
                        bailout,
                        (chunks << 3) + 8,
                    );
                } else {
                    remaining = 0;
                }
            } else {
                remaining = rem + (remaining - prologue);
            }
        } else {
            remaining = run_exact_escape(
                &mut z_re, &mut z_im, &mut re_sq, &mut im_sq, c_re, c_im, bailout, remaining,
            );
        }

        if remaining == 0 {
            FractalSample::interior()
        } else {
            FractalSample::exterior_smooth_with_log(
                max_iter - remaining,
                re_sq + im_sq,
                self.log_bailout,
            )
        }
    }

    #[inline]
    fn evaluate_unrolled(&self, c_re: f64, c_im: f64) -> FractalSample {
        self.finish_scalar_unrolled(c_re, c_im, c_re, c_im, self.max_iterations)
    }

    #[allow(clippy::too_many_arguments)]
    #[inline]
    fn finish_scalar_with_periodicity(
        &self,
        c_re: f64,
        c_im: f64,
        mut z_re: f64,
        mut z_im: f64,
        remaining: u32,
        mut ref_re: f64,
        mut ref_im: f64,
        mut save_mask: u32,
        mut widen_countdown: u32,
        ref_seeded: bool,
    ) -> FractalSample {
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let tol = self.periodicity_tolerance;
        let mut re_sq = z_re * z_re;
        let mut im_sq = z_im * z_im;

        if remaining == 0 {
            return FractalSample::interior();
        }

        let rem_final = if !ref_seeded {
            if remaining <= 16 {
                run_exact_escape(
                    &mut z_re, &mut z_im, &mut re_sq, &mut im_sq, c_re, c_im, bailout, remaining,
                )
            } else {
                let prologue = 8 + (remaining & 7);
                let rem = run_exact_escape(
                    &mut z_re, &mut z_im, &mut re_sq, &mut im_sq, c_re, c_im, bailout, prologue,
                );
                if !(re_sq + im_sq < bailout) {
                    rem + (remaining - prologue)
                } else {
                    ref_re = z_re;
                    ref_im = z_im;
                    save_mask = 7;
                    widen_countdown = 10;
                    let mut iter = (remaining - prologue) & !7;
                    let mut saved_re = z_re;
                    let mut saved_im = z_im;
                    while iter > 0 {
                        saved_re = z_re;
                        saved_im = z_im;
                        for _ in 0..8 {
                            mandel_step(&mut z_re, &mut z_im, &mut re_sq, &mut im_sq, c_re, c_im);
                            if (ref_re - z_re).abs() < tol && (ref_im - z_im).abs() < tol {
                                return FractalSample::interior();
                            }
                        }
                        iter -= 8;
                        if (iter & save_mask) == 0 {
                            ref_re = z_re;
                            ref_im = z_im;
                            widen_countdown -= 1;
                            if widen_countdown == 0 {
                                save_mask = ((save_mask + 1) << 1) - 1;
                                widen_countdown = 10;
                            }
                        }
                        if !(re_sq + im_sq < bailout) {
                            break;
                        }
                    }
                    if !(re_sq + im_sq < bailout) {
                        z_re = saved_re;
                        z_im = saved_im;
                        re_sq = z_re * z_re;
                        im_sq = z_im * z_im;
                        run_exact_escape(
                            &mut z_re,
                            &mut z_im,
                            &mut re_sq,
                            &mut im_sq,
                            c_re,
                            c_im,
                            bailout,
                            iter + 8,
                        )
                    } else {
                        0
                    }
                }
            }
        } else if remaining < 8 {
            run_exact_escape(
                &mut z_re, &mut z_im, &mut re_sq, &mut im_sq, c_re, c_im, bailout, remaining,
            )
        } else {
            let mut iter = remaining;
            let mut saved_re = z_re;
            let mut saved_im = z_im;
            let mut escaped_chunk = false;
            while iter >= 8 {
                saved_re = z_re;
                saved_im = z_im;
                for _ in 0..8 {
                    mandel_step(&mut z_re, &mut z_im, &mut re_sq, &mut im_sq, c_re, c_im);
                    if (ref_re - z_re).abs() < tol && (ref_im - z_im).abs() < tol {
                        return FractalSample::interior();
                    }
                }
                iter -= 8;
                if (iter & save_mask) == 0 {
                    ref_re = z_re;
                    ref_im = z_im;
                    widen_countdown -= 1;
                    if widen_countdown == 0 {
                        save_mask = ((save_mask + 1) << 1) - 1;
                        widen_countdown = 10;
                    }
                }
                if !(re_sq + im_sq < bailout) {
                    escaped_chunk = true;
                    break;
                }
            }
            if escaped_chunk {
                z_re = saved_re;
                z_im = saved_im;
                re_sq = z_re * z_re;
                im_sq = z_im * z_im;
                run_exact_escape(
                    &mut z_re,
                    &mut z_im,
                    &mut re_sq,
                    &mut im_sq,
                    c_re,
                    c_im,
                    bailout,
                    iter + 8,
                )
            } else if iter > 0 {
                run_exact_escape(
                    &mut z_re, &mut z_im, &mut re_sq, &mut im_sq, c_re, c_im, bailout, iter,
                )
            } else {
                0
            }
        };

        if rem_final == 0 {
            FractalSample::interior()
        } else {
            FractalSample::exterior_smooth_with_log(
                max_iter - rem_final,
                re_sq + im_sq,
                self.log_bailout,
            )
        }
    }

    /// Unrolled escape-time loop with XaoS's adaptive periodicity checking (`mand_peri`).
    #[inline]
    fn evaluate_with_periodicity(&self, c_re: f64, c_im: f64) -> FractalSample {
        self.finish_scalar_with_periodicity(
            c_re,
            c_im,
            c_re,
            c_im,
            self.max_iterations,
            c_re,
            c_im,
            7,
            10,
            false,
        )
    }
}

/// Analytical rejection for the Mandelbrot main cardioid and period-2 bulb.
#[inline(always)]
pub fn is_in_main_cardioid_or_period2_bulb(c_re: f64, c_im: f64) -> bool {
    let im_sq = c_im * c_im;
    let xm = c_re - 0.25;
    let q = xm * xm + im_sq;
    if q * (q + xm) <= 0.25 * im_sq {
        return true;
    }
    let xp1 = c_re + 1.0;
    xp1 * xp1 + im_sq <= 0.0625
}
