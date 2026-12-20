use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::Mutex;

use crate::bigfixed::BigFixed;
use crate::palette::{TrueColor, TrueColorPalette};

/// Lock-free-fast-path tracker recording the **deepest** pixel offset that outlived an
/// escaped perturbation reference orbit (breaking ties closer to the viewport center).
pub struct ExhaustionTracker {
    best_iter: AtomicU32,
    hit: AtomicBool,
    coords: Mutex<Option<(f64, f64, u32)>>,
}

impl ExhaustionTracker {
    pub fn new() -> Self {
        Self {
            best_iter: AtomicU32::new(0),
            hit: AtomicBool::new(false),
            coords: Mutex::new(None),
        }
    }

    #[inline(always)]
    pub fn record(&self, dx: f64, dy: f64, iter: u32) {
        let prev = self.best_iter.load(Ordering::Relaxed);
        if self.hit.load(Ordering::Relaxed) && iter < prev {
            return;
        }
        if let Ok(mut guard) = self.coords.lock() {
            let replace = match *guard {
                None => true,
                Some((pdx, pdy, piter)) => {
                    iter > piter || (iter == piter && (dx * dx + dy * dy) < (pdx * pdx + pdy * pdy))
                }
            };
            if replace {
                *guard = Some((dx, dy, iter));
                self.best_iter.store(iter, Ordering::Relaxed);
                self.hit.store(true, Ordering::Relaxed);
            }
        }
    }

    pub fn take(&self) -> Option<(f64, f64)> {
        if !self.hit.load(Ordering::Relaxed) {
            return None;
        }
        self.coords
            .lock()
            .ok()
            .and_then(|mut g| g.take().map(|(dx, dy, _)| (dx, dy)))
    }
}

impl Default for ExhaustionTracker {
    fn default() -> Self {
        Self::new()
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
    let mut zr2 = BigFixed::zero(frac);
    let mut zi2 = BigFixed::zero(frac);
    let mut sum = BigFixed::zero(frac);
    let mut sum2 = BigFixed::zero(frac);
    let mut tmp_re = BigFixed::zero(frac);
    let mut tmp_im = BigFixed::zero(frac);
    let bailout = bailout_sq.max(4.0);

    for iter in 0..max_iterations {
        let zr_f = zr.to_f64();
        let zi_f = zi.to_f64();
        if !(zr_f * zr_f + zi_f * zi_f < bailout) {
            return palette.exterior(iter);
        }
        zr.square_into(&mut zr2);
        zi.square_into(&mut zi2);
        zr.add_into(&zi, &mut sum);
        sum.square_into(&mut sum2);
        sum2.sub_into(&zr2, &mut tmp_im);
        tmp_im.sub_into(&zi2, &mut sum);
        sum.add_into(&ci, &mut tmp_im);
        core::mem::swap(&mut zi, &mut tmp_im);
        zr2.sub_into(&zi2, &mut tmp_re);
        tmp_re.add_into(&cr, &mut zr);
    }
    palette.interior()
}

/// Parameters controlling Mandelbrot set evaluation.
#[derive(Clone, Copy, Debug)]
pub struct MandelbrotConfig {
    pub max_iterations: u32,
    pub bailout_radius_sq: f64,
    pub use_periodicity: bool,
}

impl Default for MandelbrotConfig {
    fn default() -> Self {
        Self {
            max_iterations: 1000,
            bailout_radius_sq: 4.0,
            use_periodicity: true,
        }
    }
}

/// Fast Mandelbrot set evaluator modeled on XaoS's unrolled calculation and periodicity
/// detection loops (`src/engine/docalc.h` and `src/engine/formulas.cpp`), plus a 4-wide
/// lockstep batch path that lets LLVM emit NEON/AVX2 SIMD instructions.
#[derive(Clone, Copy)]
pub struct MandelbrotEvaluator<'a> {
    pub max_iterations: u32,
    pub bailout_sq: f64,
    pub periodicity_tolerance: f64,
    pub palette: &'a TrueColorPalette,
}

impl<'a> MandelbrotEvaluator<'a> {
    #[inline]
    pub fn new(
        config: MandelbrotConfig,
        periodicity_tolerance: f64,
        palette: &'a TrueColorPalette,
    ) -> Self {
        Self {
            max_iterations: config.max_iterations.max(1),
            bailout_sq: config.bailout_radius_sq.max(0.0),
            periodicity_tolerance,
            palette,
        }
    }

    /// Evaluates a single complex point `c = c_re + i * c_im` and returns its packed truecolor.
    #[inline]
    pub fn evaluate_pixel(&self, c_re: f64, c_im: f64, check_periodicity: bool) -> TrueColor {
        if is_in_main_cardioid_or_period2_bulb(c_re, c_im) {
            return self.palette.interior();
        }
        if check_periodicity {
            self.evaluate_with_periodicity(c_re, c_im)
        } else {
            self.evaluate_unrolled(c_re, c_im)
        }
    }

    /// Evaluates 4 complex points in lockstep to break loop-carried FP dependency chains
    /// and enable auto-vectorization (NEON/AVX2) without `unsafe` intrinsics.
    #[inline]
    pub fn evaluate_4_pixels(
        &self,
        c_re: [f64; 4],
        c_im: [f64; 4],
        check_periodicity: bool,
    ) -> [TrueColor; 4] {
        let interior = self.palette.interior();
        let mut inside_mask = [false; 4];
        let mut all_inside = true;
        for lane in 0..4 {
            let inside = is_in_main_cardioid_or_period2_bulb(c_re[lane], c_im[lane]);
            inside_mask[lane] = inside;
            if !inside {
                all_inside = false;
            }
        }
        if all_inside {
            return [interior; 4];
        }

        if check_periodicity {
            // Lanes inside periodicity-checked zones often diverge into early cycle hits,
            // so evaluate active lanes cleanly while still avoiding cardioid/bulb work.
            let mut out = [interior; 4];
            for lane in 0..4 {
                if !inside_mask[lane] {
                    out[lane] = self.evaluate_with_periodicity(c_re[lane], c_im[lane]);
                }
            }
            return out;
        }

        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let mut out = [interior; 4];

        // If any lane is in the cardioid/bulb, fall back per active lane so the lockstep
        // batch stays 100% full-width without wasting work on already-known interior lanes.
        if inside_mask.iter().any(|&b| b) || max_iter < 16 {
            for lane in 0..4 {
                if !inside_mask[lane] {
                    out[lane] = self.evaluate_unrolled(c_re[lane], c_im[lane]);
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

        // Run lockstep 8-iteration chunks while all 4 lanes remain bounded.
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

        // Check if any lane escaped during the last chunk; if so, rewind all 4 lanes
        // to the saved checkpoint so every lane finds its exact escape iteration.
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
    ) -> TrueColor {
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let mut re_sq = z_re * z_re;
        let mut im_sq = z_im * z_im;

        if remaining >= 16 {
            let prologue = 8 + (remaining & 7);
            let mut rem = prologue;
            while re_sq + im_sq < bailout && rem > 0 {
                z_im = (z_im * z_re) * 2.0 + c_im;
                z_re = re_sq - im_sq + c_re;
                im_sq = z_im * z_im;
                re_sq = z_re * z_re;
                rem -= 1;
            }
            if re_sq + im_sq < bailout {
                let mut chunks = ((remaining - prologue) & !7) >> 3;
                let mut saved_re = z_re;
                let mut saved_im = z_im;
                while chunks > 0 {
                    saved_re = z_re;
                    saved_im = z_im;
                    for _ in 0..8 {
                        z_im = (z_im * z_re) * 2.0 + c_im;
                        z_re = re_sq - im_sq + c_re;
                        im_sq = z_im * z_im;
                        re_sq = z_re * z_re;
                    }
                    chunks -= 1;
                    if !(re_sq + im_sq < bailout) {
                        break;
                    }
                }
                if !(re_sq + im_sq < bailout) {
                    let mut exact_rem = (chunks << 3) + 8;
                    z_re = saved_re;
                    z_im = saved_im;
                    re_sq = z_re * z_re;
                    im_sq = z_im * z_im;
                    while re_sq + im_sq < bailout && exact_rem > 0 {
                        z_im = (z_im * z_re) * 2.0 + c_im;
                        z_re = re_sq - im_sq + c_re;
                        im_sq = z_im * z_im;
                        re_sq = z_re * z_re;
                        exact_rem -= 1;
                    }
                    remaining = exact_rem;
                } else {
                    remaining = 0;
                }
            } else {
                remaining = rem + (remaining - prologue);
            }
        } else {
            while re_sq + im_sq < bailout && remaining > 0 {
                z_im = (z_im * z_re) * 2.0 + c_im;
                z_re = re_sq - im_sq + c_re;
                im_sq = z_im * z_im;
                re_sq = z_re * z_re;
                remaining -= 1;
            }
        }

        if remaining == 0 {
            self.palette.interior()
        } else {
            self.palette.exterior(max_iter - remaining)
        }
    }

    #[inline]
    fn evaluate_unrolled(&self, c_re: f64, c_im: f64) -> TrueColor {
        self.finish_scalar_unrolled(c_re, c_im, c_re, c_im, self.max_iterations)
    }

    /// Unrolled escape-time loop with XaoS's adaptive periodicity checking (`mand_peri`).
    #[inline]
    fn evaluate_with_periodicity(&self, c_re: f64, c_im: f64) -> TrueColor {
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let tol = self.periodicity_tolerance;

        let mut z_re = c_re;
        let mut z_im = c_im;
        let mut re_sq = z_re * z_re;
        let mut im_sq = z_im * z_im;

        let remaining = if max_iter <= 16 {
            let mut rem = max_iter;
            while re_sq + im_sq < bailout && rem > 0 {
                z_im = (z_im * z_re) * 2.0 + c_im;
                z_re = re_sq - im_sq + c_re;
                im_sq = z_im * z_im;
                re_sq = z_re * z_re;
                rem -= 1;
            }
            rem
        } else {
            let prologue = 8 + (max_iter & 7);
            let mut rem = prologue;
            while re_sq + im_sq < bailout && rem > 0 {
                z_im = (z_im * z_re) * 2.0 + c_im;
                z_re = re_sq - im_sq + c_re;
                im_sq = z_im * z_im;
                re_sq = z_re * z_re;
                rem -= 1;
            }

            if re_sq + im_sq < bailout {
                let mut ref_re = z_re;
                let mut ref_im = z_im;
                let mut save_mask: u32 = 7;
                let mut widen_countdown: u32 = 10;
                let mut iter = (max_iter - 8) & !7;
                let mut saved_re = z_re;
                let mut saved_im = z_im;

                while iter > 0 {
                    saved_re = z_re;
                    saved_im = z_im;

                    for _ in 0..8 {
                        z_im = (z_im * z_re) * 2.0 + c_im;
                        z_re = re_sq - im_sq + c_re;
                        im_sq = z_im * z_im;
                        re_sq = z_re * z_re;
                        if (ref_re - z_re).abs() < tol && (ref_im - z_im).abs() < tol {
                            return self.palette.interior();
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
                    let mut exact_rem = iter + 8;
                    z_re = saved_re;
                    z_im = saved_im;
                    re_sq = z_re * z_re;
                    im_sq = z_im * z_im;
                    while re_sq + im_sq < bailout && exact_rem > 0 {
                        z_im = (z_im * z_re) * 2.0 + c_im;
                        z_re = re_sq - im_sq + c_re;
                        im_sq = z_im * z_im;
                        re_sq = z_re * z_re;
                        exact_rem -= 1;
                    }
                    exact_rem
                } else {
                    0
                }
            } else {
                rem + (max_iter - prologue)
            }
        };

        if remaining == 0 {
            self.palette.interior()
        } else {
            self.palette.exterior(max_iter - remaining)
        }
    }
}

/// Single Bilinear Approximation (BLA) node representing a linearized multi-step jump
/// `dz_{n + skip} ≈ A * dz_n + B * dc` over a contiguous segment of a reference orbit.
#[derive(Clone, Copy, Debug)]
pub struct BlaNode {
    pub a_re: f64,
    pub a_im: f64,
    pub b_re: f64,
    pub b_im: f64,
    /// `r_z * r_z` for fast unscaled checks (`0.0` if invalid or `r_z < 1e-150`).
    pub r_z_sq: f64,
    /// Linear `|dz|` validity radius (`0.0` if invalid; used in rescaled mode).
    pub r_z: f64,
    /// Linear `|dc|` validity radius (`0.0` if invalid).
    pub r_c: f64,
}

impl BlaNode {
    const INVALID: Self = Self {
        a_re: 0.0,
        a_im: 0.0,
        b_re: 0.0,
        b_im: 0.0,
        r_z_sq: 0.0,
        r_z: 0.0,
        r_c: 0.0,
    };
}

/// Flat binary tree of Bilinear Approximation (BLA) maps built over a [`ReferenceOrbit`].
///
/// Alignment is shifted by 1 (`m = ref_idx - 1`) so level-0 leaves cover `ref_idx = 1..ref_max`
/// (skipping `Z_0 = 0`, whose validity radius is always 0). Thus `ref_idx = 1` (`m = 0`), where
/// every pixel starts and where every pixel lands after a Zhuoran rebase, is aligned to every
/// power-of-2 skip level.
#[derive(Clone, Debug, Default)]
pub struct BlaTable {
    nodes: Vec<BlaNode>,
    /// `level_offsets[lvl - 1]` is the starting index in `nodes` for `skip_len = 1 << lvl`.
    level_offsets: Vec<usize>,
    /// `level_lens[lvl - 1]` is the number of nodes at `skip_len = 1 << lvl`.
    level_lens: Vec<usize>,
}

impl BlaTable {
    const BLA_EPS: f64 = 1e-9;
    const BLA_MAX_COEFF: f64 = 1e140;
    const BLA_MERGE_SAFETY: f64 = 0.45;

    /// Builds a BLA table from reference orbit arrays in `O(N)` time using pure `f64` math.
    pub fn build(z_re: &[f64], z_im: &[f64], bailout_sq: f64) -> Self {
        let ref_max = z_re.len().saturating_sub(1);
        if ref_max <= 2 {
            return Self::default();
        }

        let num_leaves = ref_max - 1;
        let bailout_r = bailout_sq.max(4.0).sqrt();

        let mut prev = Vec::with_capacity(num_leaves);
        for m in 0..num_leaves {
            let n = m + 1;
            let zr = z_re[n];
            let zi = z_im[n];
            let z_mag = (zr * zr + zi * zi).sqrt();
            let r_z = if z_mag < bailout_r {
                (Self::BLA_EPS * 2.0 * z_mag)
                    .min(bailout_r - z_mag)
                    .max(0.0)
            } else {
                0.0
            };
            let r_z_sq = if r_z >= 1e-150 { r_z * r_z } else { 0.0 };
            prev.push(BlaNode {
                a_re: 2.0 * zr,
                a_im: 2.0 * zi,
                b_re: 1.0,
                b_im: 0.0,
                r_z_sq,
                r_z,
                r_c: f64::INFINITY,
            });
        }

        let mut nodes = Vec::with_capacity(num_leaves);
        let mut level_offsets = Vec::new();
        let mut level_lens = Vec::new();
        let mut next = Vec::with_capacity(num_leaves / 2);

        while prev.len() >= 2 {
            let next_len = prev.len() / 2;
            let offset = nodes.len();
            next.clear();
            let mut any_valid = false;

            for i in 0..next_len {
                let x = prev[2 * i];
                let y = prev[2 * i + 1];

                if x.r_z <= 0.0 || y.r_z <= 0.0 {
                    next.push(BlaNode::INVALID);
                    continue;
                }

                let a_re = y.a_re * x.a_re - y.a_im * x.a_im;
                let a_im = y.a_re * x.a_im + y.a_im * x.a_re;
                let b_re = y.a_re * x.b_re - y.a_im * x.b_im + y.b_re;
                let b_im = y.a_re * x.b_im + y.a_im * x.b_re + y.b_im;

                if !a_re.is_finite()
                    || !a_im.is_finite()
                    || !b_re.is_finite()
                    || !b_im.is_finite()
                    || a_re.abs().max(a_im.abs()) > Self::BLA_MAX_COEFF
                    || b_re.abs().max(b_im.abs()) > Self::BLA_MAX_COEFF
                {
                    next.push(BlaNode::INVALID);
                    continue;
                }

                let ax_mag = (x.a_re * x.a_re + x.a_im * x.a_im).sqrt();
                let bx_mag = (x.b_re * x.b_re + x.b_im * x.b_im).sqrt();

                let r_z = if ax_mag > 0.0 {
                    x.r_z.min((Self::BLA_MERGE_SAFETY * y.r_z) / ax_mag)
                } else {
                    0.0
                };
                let mut r_c = x.r_c.min(y.r_c);
                if bx_mag > 0.0 {
                    r_c = r_c.min((Self::BLA_MERGE_SAFETY * y.r_z) / bx_mag);
                }

                if !(r_z.is_finite() && r_z > 0.0 && r_c > 0.0) {
                    next.push(BlaNode::INVALID);
                    continue;
                }

                let r_z_sq = if r_z >= 1e-150 { r_z * r_z } else { 0.0 };
                any_valid = true;
                next.push(BlaNode {
                    a_re,
                    a_im,
                    b_re,
                    b_im,
                    r_z_sq,
                    r_z,
                    r_c,
                });
            }

            if !any_valid {
                break;
            }

            nodes.extend_from_slice(&next);
            level_offsets.push(offset);
            level_lens.push(next_len);
            core::mem::swap(&mut prev, &mut next);
        }

        Self {
            nodes,
            level_offsets,
            level_lens,
        }
    }

    #[inline(always)]
    pub fn num_levels(&self) -> usize {
        self.level_lens.len()
    }

    /// Finds the largest valid BLA skip at `ref_idx` (<= `max_skip`) for unscaled perturbation.
    #[inline(always)]
    pub fn find_unscaled(
        &self,
        ref_idx: usize,
        max_skip: usize,
        dz_mag2: f64,
        dc_mag: f64,
    ) -> Option<(&BlaNode, usize)> {
        if ref_idx == 0 || max_skip < 2 || self.level_lens.is_empty() {
            return None;
        }
        let m = ref_idx - 1;
        let num_levels = self.level_lens.len();
        let align_lvl = if m == 0 {
            num_levels
        } else {
            (m.trailing_zeros() as usize).min(num_levels)
        };
        if align_lvl == 0 {
            return None;
        }
        let max_skip_lvl = (usize::BITS - 1 - max_skip.leading_zeros()) as usize;
        let mut lvl = align_lvl.min(max_skip_lvl);
        while lvl >= 1 {
            let idx = m >> lvl;
            if idx < self.level_lens[lvl - 1] {
                let node = &self.nodes[self.level_offsets[lvl - 1] + idx];
                if dz_mag2 < node.r_z_sq && dc_mag < node.r_c {
                    return Some((node, 1usize << lvl));
                }
            }
            lvl -= 1;
        }
        None
    }

    /// Finds the largest valid BLA skip at `ref_idx` (<= `max_skip`) for rescaled perturbation
    /// where `dz = u * scale` and `inv_s = 1.0 / scale`.
    #[inline(always)]
    pub fn find_rescaled(
        &self,
        ref_idx: usize,
        max_skip: usize,
        u_mag2: f64,
        inv_s: f64,
        dc_mag: f64,
    ) -> Option<(&BlaNode, usize)> {
        if ref_idx == 0 || max_skip < 2 || self.level_lens.is_empty() {
            return None;
        }
        let m = ref_idx - 1;
        let num_levels = self.level_lens.len();
        let align_lvl = if m == 0 {
            num_levels
        } else {
            (m.trailing_zeros() as usize).min(num_levels)
        };
        if align_lvl == 0 {
            return None;
        }
        let max_skip_lvl = (usize::BITS - 1 - max_skip.leading_zeros()) as usize;
        let mut lvl = align_lvl.min(max_skip_lvl);
        while lvl >= 1 {
            let idx = m >> lvl;
            if idx < self.level_lens[lvl - 1] {
                let node = &self.nodes[self.level_offsets[lvl - 1] + idx];
                if node.r_z > 0.0 && dc_mag < node.r_c {
                    let rz_u = node.r_z * inv_s;
                    if u_mag2 < rz_u * rz_u {
                        return Some((node, 1usize << lvl));
                    }
                }
            }
            lvl -= 1;
        }
        None
    }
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
        let start_iter = if is_fresh {
            0
        } else {
            self.max_iterations + 1
        };
        if start_iter > target_max_iter {
            return true;
        }

        let extra = (target_max_iter - start_iter + 1) as usize;
        self.z_re.reserve(extra);
        self.z_im.reserve(extra);

        let mut zr2 = BigFixed::zero(frac);
        let mut zi2 = BigFixed::zero(frac);
        let mut sum = BigFixed::zero(frac);
        let mut sum2 = BigFixed::zero(frac);
        let mut tmp_re = BigFixed::zero(frac);
        let mut tmp_im = BigFixed::zero(frac);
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

            // 3-squaring complex square identity with zero heap allocations:
            //   Re(z^2 + c) = zr^2 - zi^2 + cr
            //   Im(z^2 + c) = (zr + zi)^2 - zr^2 - zi^2 + ci
            self.last_zr.square_into(&mut zr2);
            self.last_zi.square_into(&mut zi2);
            self.last_zr.add_into(&self.last_zi, &mut sum);
            sum.square_into(&mut sum2);

            sum2.sub_into(&zr2, &mut tmp_im);
            tmp_im.sub_into(&zi2, &mut sum);
            sum.add_into(&self.c_im, &mut tmp_im);
            core::mem::swap(&mut self.last_zi, &mut tmp_im);

            zr2.sub_into(&zi2, &mut tmp_re);
            tmp_re.add_into(&self.c_re, &mut self.last_zr);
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

/// Perturbation-theory Mandelbrot evaluator with Zhuoran rebasing and automatic rescaling
/// for zooms down to `~1e-250` (far past `f64`'s `~1e-13` precision wall).
#[derive(Clone, Copy)]
pub struct PerturbationEvaluator<'a> {
    pub orbit: &'a ReferenceOrbit,
    pub ref_offset_x: f64,
    pub ref_offset_y: f64,
    /// `1.0` for spans >= `1e-130`; otherwise set to the viewport scale to avoid `f64` underflow.
    pub scale: f64,
    pub max_iterations: u32,
    pub bailout_sq: f64,
    pub palette: &'a TrueColorPalette,
    /// Optional tracker invoked only when `orbit.escaped` and a pixel hits `ref_idx == ref_max`.
    pub exhaustion: Option<&'a ExhaustionTracker>,
}

impl<'a> PerturbationEvaluator<'a> {
    /// Transition threshold where rescaled `|u * scale| >= 1e-110` can safely hand off to
    /// the fast unscaled loop without risking `dz^2` underflow.
    const UNSCALE_MAG_THRESHOLD: f64 = 1e-110;

    #[inline]
    pub fn evaluate_pixel(&self, dx_from_origin: f64, dy_from_origin: f64) -> TrueColor {
        let dc_re = dx_from_origin - self.ref_offset_x;
        let dc_im = dy_from_origin - self.ref_offset_y;

        if self.scale == 1.0 {
            self.evaluate_unscaled(
                dx_from_origin,
                dy_from_origin,
                dc_re,
                dc_im,
                dc_re,
                dc_im,
                1,
                0,
            )
        } else {
            self.evaluate_rescaled(dx_from_origin, dy_from_origin, dc_re, dc_im)
        }
    }

    /// Evaluates `(escape_iter, exhausted_escaped_ref)` for reference-orbit probing.
    #[inline]
    pub fn evaluate_iterations(&self, dx_from_origin: f64, dy_from_origin: f64) -> (u32, bool) {
        let dc_re = dx_from_origin - self.ref_offset_x;
        let dc_im = dy_from_origin - self.ref_offset_y;

        if self.scale == 1.0 {
            self.evaluate_iterations_unscaled_from(dc_re, dc_im, dc_re, dc_im, 1, 0, false)
        } else {
            let ref_re = &self.orbit.z_re;
            let ref_im = &self.orbit.z_im;
            let ref_max = ref_re.len() - 1;
            let max_iter = self.max_iterations;
            let bailout = self.bailout_sq;
            let ref_escaped = self.orbit.escaped;
            let use_bla = self.orbit.bla.num_levels() > 0 && bailout >= self.orbit.bailout_sq;

            let s = self.scale;
            let inv_s = 1.0 / s;
            let delta_re = dc_re * inv_s;
            let delta_im = dc_im * inv_s;
            let dc_mag = s * (delta_re * delta_re + delta_im * delta_im).sqrt();
            let mut u_re = delta_re;
            let mut u_im = delta_im;
            let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

            let mut ref_idx = 1usize;
            let mut iter = 0u32;
            let mut hit_exhausted = false;

            while iter < max_iter {
                if use_bla && ref_idx >= 1 {
                    let max_skip = ((max_iter - iter) as usize).min(ref_max.saturating_sub(ref_idx));
                    let u_mag2 = u_re * u_re + u_im * u_im;
                    if let Some((node, skip)) =
                        self.orbit
                            .bla
                            .find_rescaled(ref_idx, max_skip, u_mag2, inv_s, dc_mag)
                    {
                        let next_u_re = node.a_re * u_re - node.a_im * u_im
                            + node.b_re * delta_re
                            - node.b_im * delta_im;
                        let next_u_im = node.a_re * u_im + node.a_im * u_re
                            + node.b_re * delta_im
                            + node.b_im * delta_re;
                        u_re = next_u_re;
                        u_im = next_u_im;
                        ref_idx += skip;
                        iter += skip as u32;
                        let new_u_mag2 = u_re * u_re + u_im * u_im;
                        if new_u_mag2 >= transition_u_sq || !new_u_mag2.is_finite() {
                            return self.evaluate_iterations_unscaled_from(
                                dc_re,
                                dc_im,
                                s * u_re,
                                s * u_im,
                                ref_idx,
                                iter,
                                hit_exhausted,
                            );
                        }
                        continue;
                    }
                }

                let mut zr = ref_re[ref_idx];
                let mut zi = ref_im[ref_idx];
                let dz_r = s * u_re;
                let dz_i = s * u_im;
                let z_r = zr + dz_r;
                let z_i = zi + dz_i;
                let z_mag2 = z_r * z_r + z_i * z_i;
                if !(z_mag2 < bailout) {
                    return (iter, hit_exhausted);
                }
                let dz_mag2 = dz_r * dz_r + dz_i * dz_i;
                if z_mag2 < dz_mag2 || ref_idx == ref_max {
                    if ref_idx == ref_max && ref_escaped {
                        hit_exhausted = true;
                    }
                    if z_mag2 >= Self::UNSCALE_MAG_THRESHOLD * Self::UNSCALE_MAG_THRESHOLD
                        || !z_mag2.is_finite()
                    {
                        return self.evaluate_iterations_unscaled_from(
                            dc_re,
                            dc_im,
                            z_r,
                            z_i,
                            0,
                            iter,
                            hit_exhausted,
                        );
                    }
                    u_re = z_r * inv_s;
                    u_im = z_i * inv_s;
                    ref_idx = 0;
                    zr = 0.0;
                    zi = 0.0;
                }
                let next_u_re =
                    2.0 * (zr * u_re - zi * u_im) + s * (u_re * u_re - u_im * u_im) + delta_re;
                let next_u_im = 2.0 * (zr * u_im + zi * u_re + s * u_re * u_im) + delta_im;
                u_re = next_u_re;
                u_im = next_u_im;
                ref_idx += 1;
                iter += 1;
                let u_mag2 = u_re * u_re + u_im * u_im;
                if u_mag2 >= transition_u_sq || !u_mag2.is_finite() {
                    return self.evaluate_iterations_unscaled_from(
                        dc_re,
                        dc_im,
                        s * u_re,
                        s * u_im,
                        ref_idx,
                        iter,
                        hit_exhausted,
                    );
                }
            }
            (max_iter, hit_exhausted)
        }
    }

    #[allow(clippy::too_many_arguments)]
    #[inline]
    fn evaluate_iterations_unscaled_from(
        &self,
        dc_re: f64,
        dc_im: f64,
        mut dz_re: f64,
        mut dz_im: f64,
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
    ) -> (u32, bool) {
        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len() - 1;
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let use_bla = self.orbit.bla.num_levels() > 0 && bailout >= self.orbit.bailout_sq;
        let dc_mag = (dc_re * dc_re + dc_im * dc_im).sqrt();

        while iter < max_iter {
            if use_bla && ref_idx >= 1 {
                let max_skip = ((max_iter - iter) as usize).min(ref_max.saturating_sub(ref_idx));
                let dz_mag2 = dz_re * dz_re + dz_im * dz_im;
                if let Some((node, skip)) =
                    self.orbit
                        .bla
                        .find_unscaled(ref_idx, max_skip, dz_mag2, dc_mag)
                {
                    let next_re = node.a_re * dz_re - node.a_im * dz_im
                        + node.b_re * dc_re
                        - node.b_im * dc_im;
                    let next_im = node.a_re * dz_im + node.a_im * dz_re
                        + node.b_re * dc_im
                        + node.b_im * dc_re;
                    dz_re = next_re;
                    dz_im = next_im;
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
            let z_r = zr + dz_re;
            let z_i = zi + dz_im;
            let z_mag2 = z_r * z_r + z_i * z_i;
            if !(z_mag2 < bailout) {
                return (iter, hit_exhausted);
            }
            let dz_mag2 = dz_re * dz_re + dz_im * dz_im;
            if z_mag2 < dz_mag2 || ref_idx == ref_max {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                dz_re = z_r;
                dz_im = z_i;
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            }
            let next_re = (2.0 * zr + dz_re) * dz_re - (2.0 * zi + dz_im) * dz_im + dc_re;
            let next_im = 2.0 * (zr * dz_im + zi * dz_re + dz_re * dz_im) + dc_im;
            dz_re = next_re;
            dz_im = next_im;
            ref_idx += 1;
            iter += 1;
        }
        (max_iter, hit_exhausted)
    }

    /// Evaluates 4 pixels in lockstep using BLA skipping when valid, diverging cleanly to
    /// scalar completion once any lane escapes, rebases, or transitions to unscaled mode.
    #[inline]
    pub fn evaluate_4_pixels(&self, dx: [f64; 4], dy: [f64; 4]) -> [TrueColor; 4] {
        let dc_re = [
            dx[0] - self.ref_offset_x,
            dx[1] - self.ref_offset_x,
            dx[2] - self.ref_offset_x,
            dx[3] - self.ref_offset_x,
        ];
        let dc_im = [
            dy[0] - self.ref_offset_y,
            dy[1] - self.ref_offset_y,
            dy[2] - self.ref_offset_y,
            dy[3] - self.ref_offset_y,
        ];

        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len() - 1;
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let use_bla = self.orbit.bla.num_levels() > 0 && bailout >= self.orbit.bailout_sq;

        if self.scale != 1.0 {
            let s = self.scale;
            let inv_s = 1.0 / s;
            let delta_re = [
                dc_re[0] * inv_s,
                dc_re[1] * inv_s,
                dc_re[2] * inv_s,
                dc_re[3] * inv_s,
            ];
            let delta_im = [
                dc_im[0] * inv_s,
                dc_im[1] * inv_s,
                dc_im[2] * inv_s,
                dc_im[3] * inv_s,
            ];
            let mut u_re = delta_re;
            let mut u_im = delta_im;
            let mut dc_mag_max = 0.0_f64;
            for lane in 0..4 {
                let d2 = delta_re[lane] * delta_re[lane] + delta_im[lane] * delta_im[lane];
                if d2 > dc_mag_max {
                    dc_mag_max = d2;
                }
            }
            dc_mag_max = s * dc_mag_max.sqrt();
            let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

            let mut ref_idx = 1usize;
            let mut iter = 0u32;

            while iter < max_iter && ref_idx < ref_max {
                if use_bla && ref_idx >= 1 {
                    let mut max_u2 = 0.0_f64;
                    for lane in 0..4 {
                        let u2 = u_re[lane] * u_re[lane] + u_im[lane] * u_im[lane];
                        if u2 > max_u2 {
                            max_u2 = u2;
                        }
                    }
                    let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                    if let Some((node, skip)) =
                        self.orbit
                            .bla
                            .find_rescaled(ref_idx, max_skip, max_u2, inv_s, dc_mag_max)
                    {
                        let mut any_transition = false;
                        for lane in 0..4 {
                            let ur = u_re[lane];
                            let ui = u_im[lane];
                            let nr = node.a_re * ur - node.a_im * ui
                                + node.b_re * delta_re[lane]
                                - node.b_im * delta_im[lane];
                            let ni = node.a_re * ui + node.a_im * ur
                                + node.b_re * delta_im[lane]
                                + node.b_im * delta_re[lane];
                            u_re[lane] = nr;
                            u_im[lane] = ni;
                            let nm2 = nr * nr + ni * ni;
                            if nm2 >= transition_u_sq || !nm2.is_finite() {
                                any_transition = true;
                            }
                        }
                        ref_idx += skip;
                        iter += skip as u32;
                        if any_transition {
                            break;
                        }
                        continue;
                    }
                }

                let zr = ref_re[ref_idx];
                let zi = ref_im[ref_idx];
                let mut any_diverge = false;
                let mut next_u_re = [0.0; 4];
                let mut next_u_im = [0.0; 4];

                for lane in 0..4 {
                    let ur = u_re[lane];
                    let ui = u_im[lane];
                    let dz_r = s * ur;
                    let dz_i = s * ui;
                    let z_r = zr + dz_r;
                    let z_i = zi + dz_i;
                    let z_mag2 = z_r * z_r + z_i * z_i;
                    let dz_mag2 = dz_r * dz_r + dz_i * dz_i;
                    if !(z_mag2 < bailout) || z_mag2 < dz_mag2 {
                        any_diverge = true;
                    }
                    let nr =
                        2.0 * (zr * ur - zi * ui) + s * (ur * ur - ui * ui) + delta_re[lane];
                    let ni = 2.0 * (zr * ui + zi * ur + s * ur * ui) + delta_im[lane];
                    next_u_re[lane] = nr;
                    next_u_im[lane] = ni;
                    let nm2 = nr * nr + ni * ni;
                    if nm2 >= transition_u_sq || !nm2.is_finite() {
                        any_diverge = true;
                    }
                }

                if any_diverge {
                    break;
                }

                u_re = next_u_re;
                u_im = next_u_im;
                ref_idx += 1;
                iter += 1;
            }

            return [
                self.evaluate_rescaled_from(
                    dx[0], dy[0], dc_re[0], dc_im[0], delta_re[0], delta_im[0], u_re[0], u_im[0],
                    ref_idx, iter,
                ),
                self.evaluate_rescaled_from(
                    dx[1], dy[1], dc_re[1], dc_im[1], delta_re[1], delta_im[1], u_re[1], u_im[1],
                    ref_idx, iter,
                ),
                self.evaluate_rescaled_from(
                    dx[2], dy[2], dc_re[2], dc_im[2], delta_re[2], delta_im[2], u_re[2], u_im[2],
                    ref_idx, iter,
                ),
                self.evaluate_rescaled_from(
                    dx[3], dy[3], dc_re[3], dc_im[3], delta_re[3], delta_im[3], u_re[3], u_im[3],
                    ref_idx, iter,
                ),
            ];
        }

        let mut dz_re = dc_re;
        let mut dz_im = dc_im;
        let mut dc_mag_max = 0.0_f64;
        for lane in 0..4 {
            let d2 = dc_re[lane] * dc_re[lane] + dc_im[lane] * dc_im[lane];
            if d2 > dc_mag_max {
                dc_mag_max = d2;
            }
        }
        dc_mag_max = dc_mag_max.sqrt();

        let mut ref_idx = 1usize;
        let mut iter = 0u32;

        while iter < max_iter && ref_idx < ref_max {
            if use_bla && ref_idx >= 1 {
                let mut max_dz2 = 0.0_f64;
                for lane in 0..4 {
                    let d2 = dz_re[lane] * dz_re[lane] + dz_im[lane] * dz_im[lane];
                    if d2 > max_dz2 {
                        max_dz2 = d2;
                    }
                }
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if let Some((node, skip)) =
                    self.orbit
                        .bla
                        .find_unscaled(ref_idx, max_skip, max_dz2, dc_mag_max)
                {
                    for lane in 0..4 {
                        let dr = dz_re[lane];
                        let di = dz_im[lane];
                        dz_re[lane] = node.a_re * dr - node.a_im * di
                            + node.b_re * dc_re[lane]
                            - node.b_im * dc_im[lane];
                        dz_im[lane] = node.a_re * di + node.a_im * dr
                            + node.b_re * dc_im[lane]
                            + node.b_im * dc_re[lane];
                    }
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let zr = ref_re[ref_idx];
            let zi = ref_im[ref_idx];

            let mut any_diverge = false;
            let mut next_re = [0.0; 4];
            let mut next_im = [0.0; 4];

            for lane in 0..4 {
                let d_r = dz_re[lane];
                let d_i = dz_im[lane];
                let z_r = zr + d_r;
                let z_i = zi + d_i;
                let z_mag2 = z_r * z_r + z_i * z_i;
                let dz_mag2 = d_r * d_r + d_i * d_i;
                if !(z_mag2 < bailout) || z_mag2 < dz_mag2 {
                    any_diverge = true;
                }
                next_re[lane] = (2.0 * zr + d_r) * d_r - (2.0 * zi + d_i) * d_i + dc_re[lane];
                next_im[lane] = 2.0 * (zr * d_i + zi * d_r + d_r * d_i) + dc_im[lane];
            }

            if any_diverge {
                break;
            }

            dz_re = next_re;
            dz_im = next_im;
            ref_idx += 1;
            iter += 1;
        }

        [
            self.evaluate_unscaled(dx[0], dy[0], dc_re[0], dc_im[0], dz_re[0], dz_im[0], ref_idx, iter),
            self.evaluate_unscaled(dx[1], dy[1], dc_re[1], dc_im[1], dz_re[1], dz_im[1], ref_idx, iter),
            self.evaluate_unscaled(dx[2], dy[2], dc_re[2], dc_im[2], dz_re[2], dz_im[2], ref_idx, iter),
            self.evaluate_unscaled(dx[3], dy[3], dc_re[3], dc_im[3], dz_re[3], dz_im[3], ref_idx, iter),
        ]
    }

    #[allow(clippy::too_many_arguments)]
    #[inline]
    fn evaluate_unscaled(
        &self,
        dx_from_origin: f64,
        dy_from_origin: f64,
        dc_re: f64,
        dc_im: f64,
        mut dz_re: f64,
        mut dz_im: f64,
        mut ref_idx: usize,
        mut iter: u32,
    ) -> TrueColor {
        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len() - 1;
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let use_bla = self.orbit.bla.num_levels() > 0 && bailout >= self.orbit.bailout_sq;
        let dc_mag = (dc_re * dc_re + dc_im * dc_im).sqrt();
        let mut hit_exhausted = false;

        while iter < max_iter {
            if use_bla && ref_idx >= 1 {
                let max_skip = ((max_iter - iter) as usize).min(ref_max.saturating_sub(ref_idx));
                let dz_mag2 = dz_re * dz_re + dz_im * dz_im;
                if let Some((node, skip)) =
                    self.orbit
                        .bla
                        .find_unscaled(ref_idx, max_skip, dz_mag2, dc_mag)
                {
                    let next_re = node.a_re * dz_re - node.a_im * dz_im
                        + node.b_re * dc_re
                        - node.b_im * dc_im;
                    let next_im = node.a_re * dz_im + node.a_im * dz_re
                        + node.b_re * dc_im
                        + node.b_im * dc_re;
                    dz_re = next_re;
                    dz_im = next_im;
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
            let z_r = zr + dz_re;
            let z_i = zi + dz_im;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                if hit_exhausted {
                    if let Some(tracker) = self.exhaustion {
                        tracker.record(dx_from_origin, dy_from_origin, iter);
                    }
                }
                return self.palette.exterior(iter);
            }

            let dz_mag2 = dz_re * dz_re + dz_im * dz_im;
            if z_mag2 < dz_mag2 || ref_idx == ref_max {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                // Zhuoran rebase: restart delta from Z_0 = 0 so `|dz|` stays tiny.
                dz_re = z_r;
                dz_im = z_i;
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            }

            let next_re = (2.0 * zr + dz_re) * dz_re - (2.0 * zi + dz_im) * dz_im + dc_re;
            let next_im = 2.0 * (zr * dz_im + zi * dz_re + dz_re * dz_im) + dc_im;
            dz_re = next_re;
            dz_im = next_im;
            ref_idx += 1;
            iter += 1;
        }

        if hit_exhausted {
            if let Some(tracker) = self.exhaustion {
                tracker.record(dx_from_origin, dy_from_origin, max_iter);
            }
        }
        self.palette.interior()
    }

    #[inline]
    fn evaluate_rescaled(
        &self,
        dx_from_origin: f64,
        dy_from_origin: f64,
        dc_re: f64,
        dc_im: f64,
    ) -> TrueColor {
        let inv_s = 1.0 / self.scale;
        let delta_re = dc_re * inv_s;
        let delta_im = dc_im * inv_s;
        self.evaluate_rescaled_from(
            dx_from_origin,
            dy_from_origin,
            dc_re,
            dc_im,
            delta_re,
            delta_im,
            delta_re,
            delta_im,
            1,
            0,
        )
    }

    #[allow(clippy::too_many_arguments)]
    #[inline]
    fn evaluate_rescaled_from(
        &self,
        dx_from_origin: f64,
        dy_from_origin: f64,
        dc_re: f64,
        dc_im: f64,
        delta_re: f64,
        delta_im: f64,
        mut u_re: f64,
        mut u_im: f64,
        mut ref_idx: usize,
        mut iter: u32,
    ) -> TrueColor {
        let s = self.scale;
        let inv_s = 1.0 / s;

        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len() - 1;
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let use_bla = self.orbit.bla.num_levels() > 0 && bailout >= self.orbit.bailout_sq;
        let dc_mag = s * (delta_re * delta_re + delta_im * delta_im).sqrt();
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

        let mut hit_exhausted = false;

        let initial_u_mag2 = u_re * u_re + u_im * u_im;
        if iter < max_iter && (initial_u_mag2 >= transition_u_sq || !initial_u_mag2.is_finite()) {
            return self.evaluate_unscaled(
                dx_from_origin,
                dy_from_origin,
                dc_re,
                dc_im,
                s * u_re,
                s * u_im,
                ref_idx,
                iter,
            );
        }

        while iter < max_iter {
            if use_bla && ref_idx >= 1 {
                let max_skip = ((max_iter - iter) as usize).min(ref_max.saturating_sub(ref_idx));
                let u_mag2 = u_re * u_re + u_im * u_im;
                if let Some((node, skip)) =
                    self.orbit
                        .bla
                        .find_rescaled(ref_idx, max_skip, u_mag2, inv_s, dc_mag)
                {
                    let next_u_re = node.a_re * u_re - node.a_im * u_im
                        + node.b_re * delta_re
                        - node.b_im * delta_im;
                    let next_u_im = node.a_re * u_im + node.a_im * u_re
                        + node.b_re * delta_im
                        + node.b_im * delta_re;
                    u_re = next_u_re;
                    u_im = next_u_im;
                    ref_idx += skip;
                    iter += skip as u32;
                    let new_u_mag2 = u_re * u_re + u_im * u_im;
                    if iter < max_iter && (new_u_mag2 >= transition_u_sq || !new_u_mag2.is_finite())
                    {
                        if hit_exhausted {
                            if let Some(tracker) = self.exhaustion {
                                tracker.record(dx_from_origin, dy_from_origin, iter);
                            }
                        }
                        return self.evaluate_unscaled(
                            dx_from_origin,
                            dy_from_origin,
                            dc_re,
                            dc_im,
                            s * u_re,
                            s * u_im,
                            ref_idx,
                            iter,
                        );
                    }
                    continue;
                }
            }

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
            let dz_r = s * u_re;
            let dz_i = s * u_im;
            let z_r = zr + dz_r;
            let z_i = zi + dz_i;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                if hit_exhausted {
                    if let Some(tracker) = self.exhaustion {
                        tracker.record(dx_from_origin, dy_from_origin, iter);
                    }
                }
                return self.palette.exterior(iter);
            }

            let dz_mag2 = dz_r * dz_r + dz_i * dz_i;
            if z_mag2 < dz_mag2 || ref_idx == ref_max {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                if z_mag2 >= Self::UNSCALE_MAG_THRESHOLD * Self::UNSCALE_MAG_THRESHOLD
                    || !z_mag2.is_finite()
                {
                    if hit_exhausted {
                        if let Some(tracker) = self.exhaustion {
                            tracker.record(dx_from_origin, dy_from_origin, iter);
                        }
                    }
                    // Hand off seamlessly to fast unscaled loop.
                    return self.evaluate_unscaled(
                        dx_from_origin,
                        dy_from_origin,
                        dc_re,
                        dc_im,
                        z_r,
                        z_i,
                        0,
                        iter,
                    );
                }
                u_re = z_r * inv_s;
                u_im = z_i * inv_s;
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            }

            let next_u_re =
                2.0 * (zr * u_re - zi * u_im) + s * (u_re * u_re - u_im * u_im) + delta_re;
            let next_u_im = 2.0 * (zr * u_im + zi * u_re + s * u_re * u_im) + delta_im;
            u_re = next_u_re;
            u_im = next_u_im;
            ref_idx += 1;
            iter += 1;

            let u_mag2 = u_re * u_re + u_im * u_im;
            if u_mag2 >= transition_u_sq || !u_mag2.is_finite() {
                if hit_exhausted {
                    if let Some(tracker) = self.exhaustion {
                        tracker.record(dx_from_origin, dy_from_origin, iter);
                    }
                }
                return self.evaluate_unscaled(
                    dx_from_origin,
                    dy_from_origin,
                    dc_re,
                    dc_im,
                    s * u_re,
                    s * u_im,
                    ref_idx,
                    iter,
                );
            }
        }

        if hit_exhausted {
            if let Some(tracker) = self.exhaustion {
                tracker.record(dx_from_origin, dy_from_origin, max_iter);
            }
        }
        self.palette.interior()
    }
}

/// Unified pixel evaluator allowing `zoom.rs` and `btrace.rs` to stay agnostic to whether
/// the current zoom depth uses standard `f64` or arbitrary-precision perturbation theory.
#[derive(Clone, Copy)]
pub enum PixelEvaluator<'a> {
    Standard {
        evaluator: MandelbrotEvaluator<'a>,
        origin_x: f64,
        origin_y: f64,
    },
    Perturbation(PerturbationEvaluator<'a>),
}

impl<'a> PixelEvaluator<'a> {
    #[inline(always)]
    pub fn interior(&self) -> TrueColor {
        match self {
            PixelEvaluator::Standard { evaluator, .. } => evaluator.palette.interior(),
            PixelEvaluator::Perturbation(p) => p.palette.interior(),
        }
    }

    #[inline]
    pub fn evaluate_pixel(&self, dx: f64, dy: f64, check_periodicity: bool) -> TrueColor {
        match self {
            PixelEvaluator::Standard {
                evaluator,
                origin_x,
                origin_y,
            } => evaluator.evaluate_pixel(origin_x + dx, origin_y + dy, check_periodicity),
            PixelEvaluator::Perturbation(p) => p.evaluate_pixel(dx, dy),
        }
    }

    #[inline]
    pub fn evaluate_4_pixels(
        &self,
        dx: [f64; 4],
        dy: [f64; 4],
        check_periodicity: bool,
    ) -> [TrueColor; 4] {
        match self {
            PixelEvaluator::Standard {
                evaluator,
                origin_x,
                origin_y,
            } => evaluator.evaluate_4_pixels(
                [
                    origin_x + dx[0],
                    origin_x + dx[1],
                    origin_x + dx[2],
                    origin_x + dx[3],
                ],
                [
                    origin_y + dy[0],
                    origin_y + dy[1],
                    origin_y + dy[2],
                    origin_y + dy[3],
                ],
                check_periodicity,
            ),
            PixelEvaluator::Perturbation(p) => p.evaluate_4_pixels(dx, dy),
        }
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cardioid_and_bulb_are_interior() {
        let palette = TrueColorPalette::xaos_default();
        let eval = MandelbrotEvaluator::new(MandelbrotConfig::default(), 1e-3, &palette);

        for (re, im) in [(0.0, 0.0), (-1.0, 0.0), (-0.5, 0.2), (-1.1, 0.1)] {
            assert_eq!(eval.evaluate_pixel(re, im, false), palette.interior());
            assert_eq!(eval.evaluate_pixel(re, im, true), palette.interior());
        }
    }

    #[test]
    fn simd_4_pixels_matches_scalar_grid() {
        let palette = TrueColorPalette::xaos_default();
        let eval = MandelbrotEvaluator::new(
            MandelbrotConfig {
                max_iterations: 300,
                bailout_radius_sq: 4.0,
                use_periodicity: true,
            },
            1e-4,
            &palette,
        );

        for check_peri in [false, true] {
            for iy in -20..=20 {
                let im = iy as f64 * 0.06;
                for ix in (-28..12).step_by(4) {
                    let re4 = [
                        ix as f64 * 0.06,
                        (ix + 1) as f64 * 0.06,
                        (ix + 2) as f64 * 0.06,
                        (ix + 3) as f64 * 0.06,
                    ];
                    let im4 = [im; 4];
                    let got = eval.evaluate_4_pixels(re4, im4, check_peri);
                    for lane in 0..4 {
                        let expected = eval.evaluate_pixel(re4[lane], im4[lane], check_peri);
                        assert_eq!(
                            got[lane], expected,
                            "mismatch peri={check_peri} at ({}, {im})",
                            re4[lane]
                        );
                    }
                }
            }
        }
    }

    #[test]
    fn unrolled_matches_naive_reference() {
        let palette = TrueColorPalette::xaos_default();
        let max_iter = 200;
        let eval = MandelbrotEvaluator::new(
            MandelbrotConfig {
                max_iterations: max_iter,
                bailout_radius_sq: 4.0,
                use_periodicity: false,
            },
            1e-4,
            &palette,
        );

        let naive = |c_re: f64, c_im: f64| -> TrueColor {
            let mut z_re = c_re;
            let mut z_im = c_im;
            let mut rem = max_iter;
            while z_re * z_re + z_im * z_im < 4.0 && rem > 0 {
                let next_im = 2.0 * z_re * z_im + c_im;
                let next_re = z_re * z_re - z_im * z_im + c_re;
                z_re = next_re;
                z_im = next_im;
                rem -= 1;
            }
            if rem == 0 {
                palette.interior()
            } else {
                palette.exterior(max_iter - rem)
            }
        };

        for iy in -20..=20 {
            for ix in -30..=15 {
                let re = ix as f64 * 0.06;
                let im = iy as f64 * 0.06;
                assert_eq!(
                    eval.evaluate_pixel(re, im, false),
                    naive(re, im),
                    "mismatch at ({re}, {im})"
                );
            }
        }
    }

    #[test]
    fn perturbation_matches_standard_f64_with_and_without_rebase() {
        let palette = TrueColorPalette::xaos_default();
        let max_iter = 400;
        let config = MandelbrotConfig {
            max_iterations: max_iter,
            bailout_radius_sq: 4.0,
            use_periodicity: false,
        };
        let std_eval = MandelbrotEvaluator::new(config, 0.0, &palette);

        let origin_x_f = -0.743643887037151;
        let origin_y_f = 0.13182590420533;
        let span = 1e-6;
        let frac = BigFixed::required_frac_limbs(span);
        let origin_x = BigFixed::from_f64(origin_x_f, frac);
        let origin_y = BigFixed::from_f64(origin_y_f, frac);

        // 1) Long-lived reference orbit at center.
        let good_orbit = ReferenceOrbit::compute(&origin_x, &origin_y, max_iter, 4.0);
        let pert = PerturbationEvaluator {
            orbit: &good_orbit,
            ref_offset_x: 0.0,
            ref_offset_y: 0.0,
            scale: 1.0,
            max_iterations: max_iter,
            bailout_sq: 4.0,
            palette: &palette,
            exhaustion: None,
        };

        // 2) Intentionally early-escaping reference orbit to stress Zhuoran rebasing.
        let bad_x = origin_x.add_f64(0.5 * span);
        let bad_y = origin_y.add_f64(0.5 * span);
        let bad_orbit = ReferenceOrbit::compute(&bad_x, &bad_y, max_iter, 4.0);
        let pert_rebase = PerturbationEvaluator {
            orbit: &bad_orbit,
            ref_offset_x: 0.5 * span,
            ref_offset_y: 0.5 * span,
            scale: 1.0,
            max_iterations: max_iter,
            bailout_sq: 4.0,
            palette: &palette,
            exhaustion: None,
        };

        for iy in -8..=8 {
            let dy = iy as f64 * (span / 16.0);
            for ix in (-8..8).step_by(4) {
                let dx4 = [
                    ix as f64 * (span / 16.0),
                    (ix + 1) as f64 * (span / 16.0),
                    (ix + 2) as f64 * (span / 16.0),
                    (ix + 3) as f64 * (span / 16.0),
                ];
                let dy4 = [dy; 4];
                let p4 = pert.evaluate_4_pixels(dx4, dy4);
                for lane in 0..4 {
                    let expected =
                        std_eval.evaluate_pixel(origin_x_f + dx4[lane], origin_y_f + dy, false);
                    assert_eq!(p4[lane], expected, "good orbit mismatch at ({}, {dy})", dx4[lane]);
                    let rebased = pert_rebase.evaluate_pixel(dx4[lane], dy);
                    assert_eq!(
                        rebased, expected,
                        "rebased orbit mismatch at ({}, {dy})",
                        dx4[lane]
                    );
                }
            }
        }
    }

    #[test]
    fn deep_perturbation_at_1e50_and_1e200_produces_detail() {
        let palette = TrueColorPalette::xaos_default();
        // Seahorse valley mini-region coordinate.
        let cx_base = -0.7436438870371587;
        let cy_base = 0.13182590420531197;

        for (span, scale, max_iter) in [
            (1e-50_f64, 1.0_f64, 1200u32),
            (1e-200_f64, 1e-200_f64, 1500u32),
        ] {
            let frac = BigFixed::required_frac_limbs(span);
            let cx = BigFixed::from_f64(cx_base, frac);
            let cy = BigFixed::from_f64(cy_base, frac);
            let orbit = ReferenceOrbit::compute(&cx, &cy, max_iter, 4.0);
            let pert = PerturbationEvaluator {
                orbit: &orbit,
                ref_offset_x: 0.0,
                ref_offset_y: 0.0,
                scale,
                max_iterations: max_iter,
                bailout_sq: 4.0,
                palette: &palette,
                exhaustion: None,
            };

            let mut distinct = std::collections::HashSet::new();
            for iy in -4..=4 {
                for ix in -4..=4 {
                    let dx = ix as f64 * (span / 8.0);
                    let dy = iy as f64 * (span / 8.0);
                    distinct.insert(pert.evaluate_pixel(dx, dy));
                }
            }
            assert!(
                !distinct.is_empty(),
                "no pixels rendered at span={span:e}"
            );
        }
    }

    #[test]
    fn reference_orbit_extend_matches_fresh_compute() {
        let frac = BigFixed::required_frac_limbs(1e-40);
        let cx = BigFixed::from_f64(-0.7436438870371587, frac);
        let cy = BigFixed::from_f64(0.13182590420531197, frac);

        let full = ReferenceOrbit::compute(&cx, &cy, 500, 4.0);
        let mut ext = ReferenceOrbit::compute(&cx, &cy, 120, 4.0);
        ext.extend(500, 4.0);

        assert_eq!(ext.escaped, full.escaped);
        assert_eq!(ext.z_re, full.z_re);
        assert_eq!(ext.z_im, full.z_im);
        assert_eq!(ext.bla.num_levels(), full.bla.num_levels());
    }

    #[test]
    fn bla_matches_bigfixed_ground_truth_across_depths() {
        let palette = TrueColorPalette::xaos_default();
        let cx_base = -0.7436438870371587;
        let cy_base = 0.13182590420531197;

        for (span, scale, max_iter) in [
            (5e-13_f64, 1.0_f64, 1500u32),
            (1e-25_f64, 1.0_f64, 4000u32),
            (1e-50_f64, 1.0_f64, 6000u32),
            (1e-160_f64, 1e-160_f64, 3500u32),
        ] {
            let frac = BigFixed::required_frac_limbs(span);
            let cx = BigFixed::from_f64(cx_base, frac);
            let cy = BigFixed::from_f64(cy_base, frac);
            let orbit = ReferenceOrbit::compute(&cx, &cy, max_iter, 4.0);
            assert!(
                orbit.bla.num_levels() >= 4,
                "expected BLA tree with >= 4 levels at span={span:e}, got {}",
                orbit.bla.num_levels()
            );

            let pert = PerturbationEvaluator {
                orbit: &orbit,
                ref_offset_x: 0.0,
                ref_offset_y: 0.0,
                scale,
                max_iterations: max_iter,
                bailout_sq: 4.0,
                palette: &palette,
                exhaustion: None,
            };

            let mut mismatches = 0usize;
            for iy in -2..=2 {
                let dy = iy as f64 * (span / 4.0);
                let px_y = cy.add_f64(dy);
                let dx4 = [
                    -2.0 * (span / 4.0),
                    -1.0 * (span / 4.0),
                    0.0,
                    1.0 * (span / 4.0),
                ];
                let got4 = pert.evaluate_4_pixels(dx4, [dy; 4]);
                for lane in 0..4 {
                    let dx = dx4[lane];
                    let px_x = cx.add_f64(dx);
                    let expected = evaluate_bigfixed(&px_x, &px_y, max_iter, 4.0, &palette);
                    let got1 = pert.evaluate_pixel(dx, dy);
                    let (got_it, _) = pert.evaluate_iterations(dx, dy);
                    let got_it_color = if got_it >= max_iter {
                        palette.interior()
                    } else {
                        palette.exterior(got_it)
                    };
                    if got1 != expected || got4[lane] != expected || got_it_color != expected {
                        mismatches += 1;
                    }
                }
            }
            assert_eq!(
                mismatches, 0,
                "span={span:e} (max_iter={max_iter}): {mismatches}/20 mismatched BigFixed ground truth"
            );
        }
    }

    #[test]
    fn bla_matches_non_bla_perturbation_near_minibrot_and_escaped_ref() {
        let palette = TrueColorPalette::xaos_default();
        let span = 1e-20_f64;
        let frac = BigFixed::required_frac_limbs(span);

        // 1) Long-lived unescaped reference orbit near Seahorse valley boundary.
        let cx1 = BigFixed::from_f64(-0.7436438870371587, frac);
        let cy1 = BigFixed::from_f64(0.13182590420531197, frac);
        let orbit_bla_1 = ReferenceOrbit::compute(&cx1, &cy1, 3000, 4.0);
        let orbit_nobla_1 = orbit_bla_1.clone_without_bla();

        // 2) Escaped reference orbit (well outside boundary) to stress rebasing + exhaustion.
        let cx2 = BigFixed::from_f64(-0.7436438870371587 + 1e-3, frac);
        let cy2 = BigFixed::from_f64(0.13182590420531197 + 1e-3, frac);
        let orbit_bla_2 = ReferenceOrbit::compute(&cx2, &cy2, 1200, 4.0);
        let orbit_nobla_2 = orbit_bla_2.clone_without_bla();
        assert!(orbit_bla_2.escaped);

        for (label, orbit_bla, orbit_nobla, max_iter) in [
            ("unescaped", &orbit_bla_1, &orbit_nobla_1, 3000u32),
            ("escaped", &orbit_bla_2, &orbit_nobla_2, 1200u32),
        ] {
            let ex_bla = ExhaustionTracker::new();
            let ex_nobla = ExhaustionTracker::new();
            let eval_bla = PerturbationEvaluator {
                orbit: orbit_bla,
                ref_offset_x: 0.0,
                ref_offset_y: 0.0,
                scale: 1.0,
                max_iterations: max_iter,
                bailout_sq: 4.0,
                palette: &palette,
                exhaustion: Some(&ex_bla),
            };
            let eval_nobla = PerturbationEvaluator {
                orbit: orbit_nobla,
                ref_offset_x: 0.0,
                ref_offset_y: 0.0,
                scale: 1.0,
                max_iterations: max_iter,
                bailout_sq: 4.0,
                palette: &palette,
                exhaustion: Some(&ex_nobla),
            };

            for iy in -4..=4 {
                let dy = iy as f64 * (span / 8.0);
                for ix in (-4..4).step_by(4) {
                    let dx4 = [
                        ix as f64 * (span / 8.0),
                        (ix + 1) as f64 * (span / 8.0),
                        (ix + 2) as f64 * (span / 8.0),
                        (ix + 3) as f64 * (span / 8.0),
                    ];
                    let b4 = eval_bla.evaluate_4_pixels(dx4, [dy; 4]);
                    let n4 = eval_nobla.evaluate_4_pixels(dx4, [dy; 4]);
                    for lane in 0..4 {
                        let b1 = eval_bla.evaluate_pixel(dx4[lane], dy);
                        let n1 = eval_nobla.evaluate_pixel(dx4[lane], dy);
                        assert_eq!(b1, n1, "{label}: scalar mismatch at ({}, {dy})", dx4[lane]);
                        assert_eq!(b4[lane], n4[lane], "{label}: 4-wide mismatch at ({}, {dy})", dx4[lane]);
                    }
                }
            }
            assert_eq!(
                ex_bla.take().is_some(),
                ex_nobla.take().is_some(),
                "{label}: exhaustion detection mismatch"
            );
        }
    }
}
