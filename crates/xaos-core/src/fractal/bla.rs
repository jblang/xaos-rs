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

//! Bilinear Approximation (BLA) binary trees for multi-step perturbation iteration skipping:
//! - [`BlaTable`]: conformal complex maps with a quadratic term (`Mandel`, `Mandel3`, `Mandel4`, `Mandel5`, `Mandel6`, `Mandel9`)
//! - [`RealBlaTable`]: non-conformal 2×2 real Jacobian maps (`Mbar`, `BurningShip` with fold-axis guards)

use super::FormulaId;

/// Subset of built-in formulas supporting arbitrary-precision perturbation theory & BLA.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum PerturbFormula {
    #[default]
    Mandel,
    Mandel3,
    Mandel4,
    Mandel5,
    Mandel6,
    Mandel9,
    Mbar,
    BurningShip,
}

impl PerturbFormula {
    /// In the order of the numbers from `as u8`.
    pub const ALL: [Self; 8] = [
        Self::Mandel,
        Self::Mandel3,
        Self::Mandel4,
        Self::Mandel5,
        Self::Mandel6,
        Self::Mandel9,
        Self::Mbar,
        Self::BurningShip,
    ];

    #[inline]
    pub const fn from_formula_id(id: FormulaId) -> Option<Self> {
        match id {
            FormulaId::Mandel => Some(Self::Mandel),
            FormulaId::Mandel3 => Some(Self::Mandel3),
            FormulaId::Mandel4 => Some(Self::Mandel4),
            FormulaId::Mandel5 => Some(Self::Mandel5),
            FormulaId::Mandel6 => Some(Self::Mandel6),
            FormulaId::Mandel9 => Some(Self::Mandel9),
            FormulaId::Mbar => Some(Self::Mbar),
            FormulaId::BurningShip => Some(Self::BurningShip),
            _ => None,
        }
    }

    #[inline(always)]
    pub const fn smooth_inv_log2(self) -> f64 {
        match self {
            Self::Mandel | Self::Mbar | Self::BurningShip => 1.0,
            Self::Mandel3 => 0.630_929_753_571_457_5,
            Self::Mandel4 => 0.5,
            Self::Mandel5 => 0.430_676_558_073_393_06,
            Self::Mandel6 => 0.386_852_807_234_541_63,
            Self::Mandel9 => 0.315_464_876_785_728_77,
        }
    }

    #[inline(always)]
    pub const fn is_conformal(self) -> bool {
        !matches!(self, Self::Mbar | Self::BurningShip)
    }
}

/// Computes `f'(Z)`, `f''(Z) / 2` and the relative cubic error `K` of `f(Z) = Z^p`: for
/// `|dz| <= |Z|`, terms past `dz^2` stay below `K * (|dz| / |Z|)^2` of the linear term.
#[inline(always)]
fn conformal_leaf(formula: PerturbFormula, z: [f64; 2]) -> ([f64; 2], [f64; 2], f64) {
    let scaled = |k: f64, v: [f64; 2]| [k * v[0], k * v[1]];
    let from_power = |p: f64, z_pm2: [f64; 2], k: f64| {
        (
            scaled(p, cmul(z_pm2, z)),
            scaled(0.5 * p * (p - 1.0), z_pm2),
            k,
        )
    };
    let z2 = cmul(z, z);
    // K = (2^p - 1 - p - p(p - 1)/2) / p, the binomial coefficients past dz^2.
    match formula {
        PerturbFormula::Mandel | PerturbFormula::Mbar | PerturbFormula::BurningShip => {
            ([2.0 * z[0], 2.0 * z[1]], [1.0, 0.0], 0.0)
        }
        PerturbFormula::Mandel3 => from_power(3.0, z, 1.0 / 3.0),
        PerturbFormula::Mandel4 => from_power(4.0, z2, 5.0 / 4.0),
        PerturbFormula::Mandel5 => from_power(5.0, cmul(z2, z), 16.0 / 5.0),
        PerturbFormula::Mandel6 => from_power(6.0, cmul(z2, z2), 42.0 / 6.0),
        PerturbFormula::Mandel9 => {
            let z4 = cmul(z2, z2);
            from_power(9.0, cmul(cmul(z4, z2), z), 466.0 / 9.0)
        }
    }
}

#[inline(always)]
fn cmul(a: [f64; 2], b: [f64; 2]) -> [f64; 2] {
    [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}

#[inline(always)]
fn cadd(a: [f64; 2], b: [f64; 2]) -> [f64; 2] {
    [a[0] + b[0], a[1] + b[1]]
}

#[inline(always)]
fn cabs(a: [f64; 2]) -> f64 {
    super::perturbation::fast_hypot(a[0], a[1])
}

/// Maximum binary-tree levels stored inline in [`BlaTable`] / [`RealBlaTable`]
/// (supports up to `2^24 = 16.7M` reference-orbit steps with zero heap indirection).
pub const MAX_BLA_LEVELS: usize = 24;

/// One multi-step jump `dz_{n + skip} ≈ A * dz_n + C * dz_n^2 + B * dc` over a contiguous
/// segment of a reference orbit. The quadratic term keeps the jump valid for a much larger
/// `|dz|` than a linear one at the same tolerance.
///
/// 64 bytes (`8 × f64`); unscaled probes compute `r_z * r_z` inline.
#[derive(Clone, Copy, Debug)]
pub struct BlaNode {
    pub a_re: f64,
    pub a_im: f64,
    pub b_re: f64,
    pub b_im: f64,
    pub c_re: f64,
    pub c_im: f64,
    /// Linear `|dz|` validity radius (`0.0` if invalid; squared inline for unscaled probes).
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
        c_re: 0.0,
        c_im: 0.0,
        r_z: 0.0,
        r_c: 0.0,
    };

    /// Advances `dz` by this node's steps.
    #[inline(always)]
    pub fn skip(&self, dz_re: f64, dz_im: f64, dc_re: f64, dc_im: f64) -> (f64, f64) {
        self.skip_rescaled(dz_re, dz_im, dc_re, dc_im, 1.0)
    }

    /// How this node's end point changes with `dz`: `A + 2 * C * dz`.
    #[inline(always)]
    pub fn derivative(&self, dz_re: f64, dz_im: f64) -> (f64, f64) {
        (
            self.a_re + 2.0 * (self.c_re * dz_re - self.c_im * dz_im),
            self.a_im + 2.0 * (self.c_re * dz_im + self.c_im * dz_re),
        )
    }

    /// Advances `u = dz / scale` by this node's steps, where `delta = dc / scale`.
    #[inline(always)]
    pub fn skip_rescaled(
        &self,
        u_re: f64,
        u_im: f64,
        delta_re: f64,
        delta_im: f64,
        scale: f64,
    ) -> (f64, f64) {
        let dr = scale * u_re;
        let di = scale * u_im;
        let ar = self.a_re + (self.c_re * dr - self.c_im * di);
        let ai = self.a_im + (self.c_re * di + self.c_im * dr);
        (
            ar * u_re - ai * u_im + (self.b_re * delta_re - self.b_im * delta_im),
            ar * u_im + ai * u_re + (self.b_re * delta_im + self.b_im * delta_re),
        )
    }
}

/// Flat binary tree of Bilinear Approximation (BLA) maps built over a conformal [`ReferenceOrbit`].
///
/// For Parameter mode (`base_idx = 1`), alignment is shifted by 1 (`m = ref_idx - 1`) so
/// level-0 leaves skip `Z_0 = 0`, aligning `ref_idx = 1` (and post-rebase landing) to every
/// power-of-2 skip level. For Julia mode (`base_idx = 0`), `Z_0` is the reference pixel itself.
#[derive(Clone, Debug)]
pub struct BlaTable {
    nodes: Vec<BlaNode>,
    /// `levels[lvl - 1]` stores `(offset, len)` in `nodes` for `skip_len = 1 << lvl`.
    levels: [(u32, u32); MAX_BLA_LEVELS],
    num_levels: u8,
    base_idx: usize,
    /// Maximum `r_z_sq` across all valid merged nodes for a single-compare fast-reject.
    pub max_r_z_sq: f64,
    /// Maximum linear `r_z` across all valid merged nodes for rescaled fast-reject.
    pub max_r_z: f64,
}

impl Default for BlaTable {
    fn default() -> Self {
        Self {
            nodes: Vec::new(),
            levels: [(0, 0); MAX_BLA_LEVELS],
            num_levels: 0,
            base_idx: 0,
            max_r_z_sq: 0.0,
            max_r_z: 0.0,
        }
    }
}

impl BlaTable {
    const BLA_EPS: f64 = 1e-7;
    const BLA_MAX_COEFF: f64 = 1e140;
    /// Shares of the second node's `r_z` that the first may use up through `dz` and `dc`. They
    /// must sum to less than one. `dc` needs little, because it is tiny next to its radius.
    const BLA_MERGE_SAFETY_Z: f64 = 0.98;
    const BLA_MERGE_SAFETY_C: f64 = 0.019;

    /// Builds a standard Mandelbrot parameter-space BLA table in `O(N)` time.
    pub fn build(z_re_im: &[[f64; 2]], bailout_sq: f64) -> Self {
        Self::build_conformal(z_re_im, bailout_sq, PerturbFormula::Mandel, false)
    }

    /// Builds a conformal BLA table for `formula` in either Parameter or Julia mode.
    pub fn build_conformal(
        z_re_im: &[[f64; 2]],
        bailout_sq: f64,
        formula: PerturbFormula,
        is_julia: bool,
    ) -> Self {
        let base_idx = usize::from(!is_julia);
        let ref_max = z_re_im.len().saturating_sub(1);
        let num_leaves = ref_max.saturating_sub(base_idx);
        if num_leaves < 2 {
            return Self::default();
        }

        let bailout_r = bailout_sq.max(4.0).sqrt();
        let b_re = if is_julia { 0.0 } else { 1.0 };

        let mut prev = Vec::with_capacity(num_leaves);
        for &z in &z_re_im[base_idx..base_idx + num_leaves] {
            let z_mag = cabs(z);
            let (a, c, cubic) = conformal_leaf(formula, z);
            let r_z = if z_mag < bailout_r && a[0].is_finite() && a[1].is_finite() {
                // Half of |Z| rules out a rebase inside the step.
                let r_rel = (Self::BLA_EPS / cubic).sqrt().min(0.5);
                (r_rel * z_mag).min(bailout_r - z_mag).max(0.0)
            } else {
                0.0
            };
            prev.push(BlaNode {
                a_re: a[0],
                a_im: a[1],
                b_re,
                b_im: 0.0,
                c_re: c[0],
                c_im: c[1],
                r_z,
                r_c: f64::INFINITY,
            });
        }

        let mut nodes = Vec::with_capacity(num_leaves);
        let mut levels = [(0u32, 0u32); MAX_BLA_LEVELS];
        let mut num_levels = 0usize;
        let mut max_r_z_sq = 0.0_f64;
        let mut max_r_z = 0.0_f64;
        let mut next = Vec::with_capacity(num_leaves / 2);

        while prev.len() >= 2 && num_levels < MAX_BLA_LEVELS {
            let next_len = prev.len() / 2;
            let offset = nodes.len();
            if offset.saturating_add(next_len) > u32::MAX as usize {
                break;
            }
            next.clear();
            let mut any_valid = false;

            for i in 0..next_len {
                let x = prev[2 * i];
                let y = prev[2 * i + 1];

                if x.r_z <= 0.0 || y.r_z <= 0.0 {
                    next.push(BlaNode::INVALID);
                    continue;
                }

                let (xa, xb, xc) = ([x.a_re, x.a_im], [x.b_re, x.b_im], [x.c_re, x.c_im]);
                let (ya, yb, yc) = ([y.a_re, y.a_im], [y.b_re, y.b_im], [y.c_re, y.c_im]);
                let a = cmul(ya, xa);
                let b = cadd(cmul(ya, xb), yb);
                let c = cadd(cmul(ya, xc), cmul(yc, cmul(xa, xa)));

                // `C` grows like the square of `A`, so it needs no limit beyond being finite.
                let in_range = |v: [f64; 2]| {
                    v[0].abs() <= Self::BLA_MAX_COEFF && v[1].abs() <= Self::BLA_MAX_COEFF
                };
                if !(in_range(a) && in_range(b) && c[0].is_finite() && c[1].is_finite()) {
                    next.push(BlaNode::INVALID);
                    continue;
                }

                // The largest |dz| that `x` surely maps into its share of `y`'s radius:
                // |A_x| r + |C_x| r^2 = target.
                let (xa_mag, xb_mag, xc_mag) = (cabs(xa), cabs(xb), cabs(xc));
                let (ya_mag, yc_mag) = (cabs(ya), cabs(yc));
                let target = Self::BLA_MERGE_SAFETY_Z * y.r_z;
                let reach =
                    2.0 * target / (xa_mag + (xa_mag * xa_mag + 4.0 * xc_mag * target).sqrt());
                // Merging drops 2 C_y A_x C_x dz^3 and 2 C_y A_x B_x dz dc, which must stay
                // below `BLA_EPS` of the linear term A_y A_x dz.
                let tolerance = 0.25 * Self::BLA_EPS * ya_mag / yc_mag;
                let r_z = x.r_z.min(reach).min(tolerance.sqrt() / xc_mag.sqrt());
                let mut r_c = x.r_c.min(y.r_c);
                if xb_mag > 0.0 {
                    r_c = r_c
                        .min(Self::BLA_MERGE_SAFETY_C * y.r_z / xb_mag)
                        .min(tolerance / xb_mag);
                }

                if !(r_z.is_finite() && r_z > 0.0 && r_c > 0.0) {
                    next.push(BlaNode::INVALID);
                    continue;
                }

                let r_z_sq = if r_z >= 1e-150 { r_z * r_z } else { 0.0 };
                if r_z_sq > max_r_z_sq {
                    max_r_z_sq = r_z_sq;
                }
                if r_z > max_r_z {
                    max_r_z = r_z;
                }
                any_valid = true;
                next.push(BlaNode {
                    a_re: a[0],
                    a_im: a[1],
                    b_re: b[0],
                    b_im: b[1],
                    c_re: c[0],
                    c_im: c[1],
                    r_z,
                    r_c,
                });
            }

            if !any_valid {
                break;
            }

            nodes.extend_from_slice(&next);
            levels[num_levels] = (offset as u32, next_len as u32);
            num_levels += 1;
            core::mem::swap(&mut prev, &mut next);
        }

        Self {
            nodes,
            levels,
            num_levels: num_levels as u8,
            base_idx,
            max_r_z_sq,
            max_r_z,
        }
    }

    #[inline(always)]
    pub fn num_levels(&self) -> usize {
        self.num_levels as usize
    }

    #[inline(always)]
    fn max_aligned_level(&self, ref_idx: usize, max_skip: usize) -> Option<(usize, usize)> {
        let num_levels = self.num_levels as usize;
        if ref_idx < self.base_idx || max_skip < 2 || num_levels == 0 {
            return None;
        }
        let m = ref_idx - self.base_idx;
        let align_lvl = if m == 0 {
            num_levels
        } else {
            (m.trailing_zeros() as usize).min(num_levels)
        };
        if align_lvl == 0 {
            return None;
        }
        let max_skip_lvl = (usize::BITS - 1 - max_skip.leading_zeros()) as usize;
        Some((m, align_lvl.min(max_skip_lvl)))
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
        let (m, mut lvl) = self.max_aligned_level(ref_idx, max_skip)?;
        while lvl >= 1 {
            let idx = m >> lvl;
            let (offset, len) = self.levels[lvl - 1];
            if idx < len as usize {
                let node = &self.nodes[offset as usize + idx];
                let rz_sq = node.r_z * node.r_z;
                if dz_mag2 < rz_sq && dc_mag < node.r_c {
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
        let (m, mut lvl) = self.max_aligned_level(ref_idx, max_skip)?;
        while lvl >= 1 {
            let idx = m >> lvl;
            let (offset, len) = self.levels[lvl - 1];
            if idx < len as usize {
                let node = &self.nodes[offset as usize + idx];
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

/// Non-conformal 2×2 real Jacobian BLA node for `Mbar` and `BurningShip`:
/// `dz_{n + skip} ≈ A * dz_n + B * dc`.
#[derive(Clone, Copy, Debug)]
pub struct RealBlaNode {
    pub a00: f64,
    pub a01: f64,
    pub a10: f64,
    pub a11: f64,
    pub b00: f64,
    pub b01: f64,
    pub b10: f64,
    pub b11: f64,
    pub r_z_sq: f64,
    pub r_z: f64,
    pub r_c: f64,
}

impl RealBlaNode {
    const INVALID: Self = Self {
        a00: 0.0,
        a01: 0.0,
        a10: 0.0,
        a11: 0.0,
        b00: 0.0,
        b01: 0.0,
        b10: 0.0,
        b11: 0.0,
        r_z_sq: 0.0,
        r_z: 0.0,
        r_c: 0.0,
    };

    /// Advances `dz` by this node's steps. Works for `dz / scale` too, with `dc / scale`.
    #[inline(always)]
    pub fn skip(&self, dz_re: f64, dz_im: f64, dc_re: f64, dc_im: f64) -> (f64, f64) {
        (
            self.a00 * dz_re + self.a01 * dz_im + self.b00 * dc_re + self.b01 * dc_im,
            self.a10 * dz_re + self.a11 * dz_im + self.b10 * dc_re + self.b11 * dc_im,
        )
    }
}

/// Flat binary tree of 2×2 real Jacobian BLA maps for non-conformal formulas
/// (`Mbar` and fold-guarded `BurningShip`).
#[derive(Clone, Debug)]
pub struct RealBlaTable {
    nodes: Vec<RealBlaNode>,
    levels: [(u32, u32); MAX_BLA_LEVELS],
    num_levels: u8,
    base_idx: usize,
    pub max_r_z_sq: f64,
    pub max_r_z: f64,
}

impl Default for RealBlaTable {
    fn default() -> Self {
        Self {
            nodes: Vec::new(),
            levels: [(0, 0); MAX_BLA_LEVELS],
            num_levels: 0,
            base_idx: 0,
            max_r_z_sq: 0.0,
            max_r_z: 0.0,
        }
    }
}

impl RealBlaTable {
    const BLA_EPS: f64 = 1e-7;
    const BLA_MAX_COEFF: f64 = 1e140;
    const BLA_MERGE_SAFETY: f64 = 0.49;

    pub fn build(
        z_re_im: &[[f64; 2]],
        bailout_sq: f64,
        formula: PerturbFormula,
        is_julia: bool,
    ) -> Self {
        let base_idx = usize::from(!is_julia);
        let ref_max = z_re_im.len().saturating_sub(1);
        let num_leaves = ref_max.saturating_sub(base_idx);
        if num_leaves < 2 {
            return Self::default();
        }

        let bailout_r = bailout_sq.max(4.0).sqrt();
        let b_diag = if is_julia { 0.0 } else { 1.0 };

        let mut prev = Vec::with_capacity(num_leaves);
        for m in 0..num_leaves {
            let n = m + base_idx;
            let [zr, zi] = z_re_im[n];
            let z_mag = (zr * zr + zi * zi).sqrt();

            let (a00, a01, a10, a11, r_z) = match formula {
                PerturbFormula::Mbar => {
                    let r = if z_mag < bailout_r {
                        (Self::BLA_EPS * 2.0 * z_mag)
                            .min(bailout_r - z_mag)
                            .max(0.0)
                    } else {
                        0.0
                    };
                    (2.0 * zr, -2.0 * zi, -2.0 * zi, -2.0 * zr, r)
                }
                PerturbFormula::BurningShip => {
                    let s = if (zr >= 0.0) == (zi >= 0.0) {
                        1.0
                    } else {
                        -1.0
                    };
                    // Fold-axis guard: never allow BLA to skip across Re(z)=0 or Im(z)=0.
                    let r = if z_mag < bailout_r {
                        (Self::BLA_EPS * 2.0 * z_mag)
                            .min(zr.abs())
                            .min(zi.abs())
                            .min(bailout_r - z_mag)
                            .max(0.0)
                    } else {
                        0.0
                    };
                    (2.0 * zr, -2.0 * zi, 2.0 * s * zi, 2.0 * s * zr, r)
                }
                _ => (2.0 * zr, -2.0 * zi, 2.0 * zi, 2.0 * zr, 0.0),
            };
            let r_z_sq = if r_z >= 1e-150 { r_z * r_z } else { 0.0 };
            prev.push(RealBlaNode {
                a00,
                a01,
                a10,
                a11,
                b00: b_diag,
                b01: 0.0,
                b10: 0.0,
                b11: b_diag,
                r_z_sq,
                r_z,
                r_c: f64::INFINITY,
            });
        }

        let mut nodes = Vec::with_capacity(num_leaves);
        let mut levels = [(0u32, 0u32); MAX_BLA_LEVELS];
        let mut num_levels = 0usize;
        let mut max_r_z_sq = 0.0_f64;
        let mut max_r_z = 0.0_f64;
        let mut next = Vec::with_capacity(num_leaves / 2);

        while prev.len() >= 2 && num_levels < MAX_BLA_LEVELS {
            let next_len = prev.len() / 2;
            let offset = nodes.len();
            if offset.saturating_add(next_len) > u32::MAX as usize {
                break;
            }
            next.clear();
            let mut any_valid = false;

            for i in 0..next_len {
                let x = prev[2 * i];
                let y = prev[2 * i + 1];

                if x.r_z <= 0.0 || y.r_z <= 0.0 {
                    next.push(RealBlaNode::INVALID);
                    continue;
                }

                let a00 = y.a00 * x.a00 + y.a01 * x.a10;
                let a01 = y.a00 * x.a01 + y.a01 * x.a11;
                let a10 = y.a10 * x.a00 + y.a11 * x.a10;
                let a11 = y.a10 * x.a01 + y.a11 * x.a11;

                let b00 = y.a00 * x.b00 + y.a01 * x.b10 + y.b00;
                let b01 = y.a00 * x.b01 + y.a01 * x.b11 + y.b01;
                let b10 = y.a10 * x.b00 + y.a11 * x.b10 + y.b10;
                let b11 = y.a10 * x.b01 + y.a11 * x.b11 + y.b11;

                let a_max = a00.abs().max(a01.abs()).max(a10.abs()).max(a11.abs());
                let b_max = b00.abs().max(b01.abs()).max(b10.abs()).max(b11.abs());
                if !a_max.is_finite()
                    || !b_max.is_finite()
                    || a_max > Self::BLA_MAX_COEFF
                    || b_max > Self::BLA_MAX_COEFF
                {
                    next.push(RealBlaNode::INVALID);
                    continue;
                }

                // Scaled Frobenius norm upper-bounds the 2x2 spectral norm without underflow.
                let ax_scale = x.a00.abs().max(x.a01.abs()).max(x.a10.abs()).max(x.a11.abs());
                let ax_norm = if ax_scale > 0.0 {
                    let s00 = x.a00 / ax_scale;
                    let s01 = x.a01 / ax_scale;
                    let s10 = x.a10 / ax_scale;
                    let s11 = x.a11 / ax_scale;
                    ax_scale * (s00 * s00 + s01 * s01 + s10 * s10 + s11 * s11).sqrt()
                } else {
                    0.0
                };
                let bx_scale = x.b00.abs().max(x.b01.abs()).max(x.b10.abs()).max(x.b11.abs());
                let bx_norm = if bx_scale > 0.0 {
                    let s00 = x.b00 / bx_scale;
                    let s01 = x.b01 / bx_scale;
                    let s10 = x.b10 / bx_scale;
                    let s11 = x.b11 / bx_scale;
                    bx_scale * (s00 * s00 + s01 * s01 + s10 * s10 + s11 * s11).sqrt()
                } else {
                    0.0
                };
                let merge_safety = if is_julia {
                    0.98
                } else {
                    Self::BLA_MERGE_SAFETY
                };

                let r_z = if ax_norm > 0.0 {
                    x.r_z.min((merge_safety * y.r_z) / ax_norm)
                } else {
                    0.0
                };
                let mut r_c = x.r_c.min(y.r_c);
                if bx_norm > 0.0 {
                    r_c = r_c.min((merge_safety * y.r_z) / bx_norm);
                }

                if !(r_z.is_finite() && r_z > 0.0 && r_c > 0.0) {
                    next.push(RealBlaNode::INVALID);
                    continue;
                }

                let r_z_sq = if r_z >= 1e-150 { r_z * r_z } else { 0.0 };
                if r_z_sq > max_r_z_sq {
                    max_r_z_sq = r_z_sq;
                }
                if r_z > max_r_z {
                    max_r_z = r_z;
                }
                any_valid = true;
                next.push(RealBlaNode {
                    a00,
                    a01,
                    a10,
                    a11,
                    b00,
                    b01,
                    b10,
                    b11,
                    r_z_sq,
                    r_z,
                    r_c,
                });
            }

            if !any_valid {
                break;
            }

            nodes.extend_from_slice(&next);
            levels[num_levels] = (offset as u32, next_len as u32);
            num_levels += 1;
            core::mem::swap(&mut prev, &mut next);
        }

        Self {
            nodes,
            levels,
            num_levels: num_levels as u8,
            base_idx,
            max_r_z_sq,
            max_r_z,
        }
    }

    #[inline(always)]
    pub fn num_levels(&self) -> usize {
        self.num_levels as usize
    }

    #[inline(always)]
    fn max_aligned_level(&self, ref_idx: usize, max_skip: usize) -> Option<(usize, usize)> {
        let num_levels = self.num_levels as usize;
        if ref_idx < self.base_idx || max_skip < 2 || num_levels == 0 {
            return None;
        }
        let m = ref_idx - self.base_idx;
        let align_lvl = if m == 0 {
            num_levels
        } else {
            (m.trailing_zeros() as usize).min(num_levels)
        };
        if align_lvl == 0 {
            return None;
        }
        let max_skip_lvl = (usize::BITS - 1 - max_skip.leading_zeros()) as usize;
        Some((m, align_lvl.min(max_skip_lvl)))
    }

    #[inline(always)]
    pub fn find_unscaled(
        &self,
        ref_idx: usize,
        max_skip: usize,
        dz_mag2: f64,
        dc_mag: f64,
    ) -> Option<(&RealBlaNode, usize)> {
        let (m, mut lvl) = self.max_aligned_level(ref_idx, max_skip)?;
        while lvl >= 1 {
            let idx = m >> lvl;
            let (offset, len) = self.levels[lvl - 1];
            if idx < len as usize {
                let node = &self.nodes[offset as usize + idx];
                if dz_mag2 < node.r_z_sq && dc_mag < node.r_c {
                    return Some((node, 1usize << lvl));
                }
            }
            lvl -= 1;
        }
        None
    }

    #[inline(always)]
    pub fn find_rescaled(
        &self,
        ref_idx: usize,
        max_skip: usize,
        u_mag2: f64,
        inv_s: f64,
        dc_mag: f64,
    ) -> Option<(&RealBlaNode, usize)> {
        let (m, mut lvl) = self.max_aligned_level(ref_idx, max_skip)?;
        while lvl >= 1 {
            let idx = m >> lvl;
            let (offset, len) = self.levels[lvl - 1];
            if idx < len as usize {
                let node = &self.nodes[offset as usize + idx];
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
