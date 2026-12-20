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

//! Bilinear Approximation (BLA) binary tree for multi-step perturbation iteration skipping.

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
    /// Maximum `r_z_sq` across all valid merged nodes for a single-compare fast-reject.
    pub max_r_z_sq: f64,
}

impl BlaTable {
    const BLA_EPS: f64 = 1e-7;
    const BLA_MAX_COEFF: f64 = 1e140;
    const BLA_MERGE_SAFETY: f64 = 0.49;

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
        let mut max_r_z_sq = 0.0_f64;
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
                if r_z_sq > max_r_z_sq {
                    max_r_z_sq = r_z_sq;
                }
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
            max_r_z_sq,
        }
    }

    #[inline(always)]
    pub fn num_levels(&self) -> usize {
        self.level_lens.len()
    }

    /// Computes `(m, start_lvl)` for 1-based BLA alignment (`m = ref_idx - 1`),
    /// returning `None` if no multi-step skip can start at `ref_idx` within `max_skip`.
    #[inline(always)]
    fn max_aligned_level(&self, ref_idx: usize, max_skip: usize) -> Option<(usize, usize)> {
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
        let (m, mut lvl) = self.max_aligned_level(ref_idx, max_skip)?;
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
