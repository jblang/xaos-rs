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
//! - [`BlaTable`]: conformal complex maps (`Mandel`, `Mandel3`, `Mandel4`, `Mandel5`, `Mandel6`, `Mandel9`)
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

/// Computes complex derivative `f'(Z) = p * Z^(p-1)` and conservative relative validity scale.
#[inline(always)]
fn conformal_deriv_and_scale(formula: PerturbFormula, zr: f64, zi: f64) -> (f64, f64, f64) {
    match formula {
        PerturbFormula::Mandel => (2.0 * zr, 2.0 * zi, 2.0),
        PerturbFormula::Mandel3 => {
            let z2r = zr * zr - zi * zi;
            let z2i = 2.0 * zr * zi;
            (3.0 * z2r, 3.0 * z2i, 3.0 / 4.0)
        }
        PerturbFormula::Mandel4 => {
            let zr2 = zr * zr;
            let zi2 = zi * zi;
            let z3r = zr * (zr2 - 3.0 * zi2);
            let z3i = zi * (3.0 * zr2 - zi2);
            (4.0 * z3r, 4.0 * z3i, 4.0 / 11.0)
        }
        PerturbFormula::Mandel5 => {
            let zr2 = zr * zr;
            let zi2 = zi * zi;
            let z4r = zr2 * zr2 - 6.0 * zr2 * zi2 + zi2 * zi2;
            let z4i = 4.0 * zr * zi * (zr2 - zi2);
            (5.0 * z4r, 5.0 * z4i, 5.0 / 26.0)
        }
        PerturbFormula::Mandel6 => {
            let zr2 = zr * zr;
            let zi2 = zi * zi;
            let z2r = zr2 - zi2;
            let z2i = 2.0 * zr * zi;
            let z3r = zr * (zr2 - 3.0 * zi2);
            let z3i = zi * (3.0 * zr2 - zi2);
            let z5r = z2r * z3r - z2i * z3i;
            let z5i = z2r * z3i + z2i * z3r;
            (6.0 * z5r, 6.0 * z5i, 6.0 / 57.0)
        }
        PerturbFormula::Mandel9 => {
            let zr2 = zr * zr;
            let zi2 = zi * zi;
            let z2r = zr2 - zi2;
            let z2i = 2.0 * zr * zi;
            let z4r = z2r * z2r - z2i * z2i;
            let z4i = 2.0 * z2r * z2i;
            let z8r = z4r * z4r - z4i * z4i;
            let z8i = 2.0 * z4r * z4i;
            (9.0 * z8r, 9.0 * z8i, 9.0 / 502.0)
        }
        PerturbFormula::Mbar | PerturbFormula::BurningShip => (2.0 * zr, 2.0 * zi, 2.0),
    }
}

/// Maximum binary-tree levels stored inline in [`BlaTable`] / [`RealBlaTable`]
/// (supports up to `2^24 = 16.7M` reference-orbit steps with zero heap indirection).
pub const MAX_BLA_LEVELS: usize = 24;

/// Single Bilinear Approximation (BLA) node representing a linearized multi-step jump
/// `dz_{n + skip} ≈ A * dz_n + B * dc` over a contiguous segment of a reference orbit.
///
/// Packed to 48 bytes (`6 × f64`); unscaled probes compute `r_z * r_z` inline.
#[derive(Clone, Copy, Debug)]
pub struct BlaNode {
    pub a_re: f64,
    pub a_im: f64,
    pub b_re: f64,
    pub b_im: f64,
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
        r_z: 0.0,
        r_c: 0.0,
    };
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
    const BLA_MERGE_SAFETY: f64 = 0.49;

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
        let b_re_init = if is_julia { 0.0 } else { 1.0 };

        let mut prev = Vec::with_capacity(num_leaves);
        for m in 0..num_leaves {
            let n = m + base_idx;
            let [zr, zi] = z_re_im[n];
            let z_mag = (zr * zr + zi * zi).sqrt();
            let (a_re, a_im, r_scale) = conformal_deriv_and_scale(formula, zr, zi);
            let r_z = if z_mag < bailout_r && a_re.is_finite() && a_im.is_finite() {
                (Self::BLA_EPS * r_scale * z_mag)
                    .min(bailout_r - z_mag)
                    .max(0.0)
            } else {
                0.0
            };
            prev.push(BlaNode {
                a_re,
                a_im,
                b_re: b_re_init,
                b_im: 0.0,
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

        let merge_safety = if is_julia {
            0.98
        } else {
            Self::BLA_MERGE_SAFETY
        };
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

                let ax_mag = super::perturbation::fast_hypot(x.a_re, x.a_im);
                let r_z = if ax_mag > 0.0 {
                    x.r_z.min((merge_safety * y.r_z) / ax_mag)
                } else {
                    0.0
                };
                let mut r_c = x.r_c.min(y.r_c);
                if !is_julia {
                    let bx_mag = super::perturbation::fast_hypot(x.b_re, x.b_im);
                    if bx_mag > 0.0 {
                        r_c = r_c.min((merge_safety * y.r_z) / bx_mag);
                    }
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
                    a_re,
                    a_im,
                    b_re,
                    b_im,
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
