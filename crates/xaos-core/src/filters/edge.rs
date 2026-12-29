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
// Partly ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/edged.h
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/edge2d.h
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Edge detection sample-space filter supporting XaoS's discrete `edge` & `edge2`
//! modes plus a smooth continuous-potential Scharr gradient magnitude mode.

use crate::palette::{scale_channels, TrueColor};
use crate::zoom::WorkerPool;

use super::{finite_or, EdgeConfig, EdgeMode, SampleBufferView};

pub struct EdgeFilter(pub EdgeConfig);

/// Whether XaoS draws an edge at `(x, y)` of a plane of palette entries. `up` and `down` are the
/// offsets of the rows above and below. The first and last column never have edges.
#[inline(always)]
pub(crate) fn is_xaos_edge(
    mode: EdgeMode,
    entries: &[u32],
    w: usize,
    (up, row, down): (usize, usize, usize),
    x: usize,
) -> bool {
    if x == 0 || x + 1 == w {
        return false;
    }
    let cur = entries[row + x];
    let neighbors = [
        entries[up + x],
        entries[down + x],
        entries[row + x - 1],
        entries[row + x + 1],
    ];
    if mode == EdgeMode::Xaos2 {
        neighbors.iter().any(|&n| cur > n)
    } else {
        neighbors.iter().any(|&n| cur != n)
    }
}

impl EdgeFilter {
    /// `log_heights` is the result of [`compute_log_height_plane`](super::compute_log_height_plane)
    /// if the caller has it.
    pub fn apply_samples(
        &self,
        src: &SampleBufferView<'_>,
        log_heights: Option<&[f32]>,
        pixels: &mut [TrueColor],
        scratch: &mut Vec<TrueColor>,
        pool: &WorkerPool,
    ) {
        let Some(len) = src.len_within(pixels) else {
            return;
        };
        let (w, h) = (src.width, src.height);
        scratch.resize(len, 0);
        let mode = self.0.mode;
        if mode != EdgeMode::Sobel {
            // XaoS looks for edges in the picture that the coloring mode gives.
            let cycle = src.palette.cycle_len() as u32;
            let xaos_log = src.palette.uses_xaos_65k_scaling();
            pool.par_chunks_mut(&mut scratch[..len], w, |y, row| {
                for (x, entry) in row.iter_mut().enumerate() {
                    *entry = src.entry(y * w + x, cycle, xaos_log);
                }
            });
            let entries = &scratch[..len];
            pool.par_chunks_mut(&mut pixels[..len], w, |y, row| {
                let rows = (y.saturating_sub(1) * w, y * w, (y + 1).min(h - 1) * w);
                for (x, out) in row.iter_mut().enumerate() {
                    *out = if is_xaos_edge(mode, entries, w, rows, x) {
                        src.entry_color(entries[y * w + x])
                    } else {
                        src.interior_color()
                    };
                }
            });
            return;
        }
        let strength = finite_or(self.0.strength, 1.0).clamp(0.0, 4.0);

        let mut own_heights = Vec::new();
        let lh = src.log_heights(log_heights, &mut own_heights, pool);

        pool.par_chunks_mut(&mut scratch[..len], w, |y, row_out| {
            let row_off = y * w;
            let up_off = y.saturating_sub(1) * w;
            let dn_off = (y + 1).min(h - 1) * w;

            let up_row = &lh[up_off..up_off + w];
            let cur_row = &lh[row_off..row_off + w];
            let dn_row = &lh[dn_off..dn_off + w];
            let px_row = &pixels[row_off..row_off + w];
            let scale = strength * 0.45;
            for (x, out) in row_out.iter_mut().enumerate() {
                let lx = x.saturating_sub(1);
                let rx = (x + 1).min(w - 1);
                let h00 = up_row[lx];
                let h10 = up_row[x];
                let h20 = up_row[rx];
                let h01 = cur_row[lx];
                let h21 = cur_row[rx];
                let h02 = dn_row[lx];
                let h12 = dn_row[x];
                let h22 = dn_row[rx];

                // Scharr 3x3 gradient for superior rotational isotropy.
                let gx = (3.0 * h20 + 10.0 * h21 + 3.0 * h22)
                    - (3.0 * h00 + 10.0 * h01 + 3.0 * h02);
                let gy = (3.0 * h02 + 10.0 * h12 + 3.0 * h22)
                    - (3.0 * h00 + 10.0 * h10 + 3.0 * h20);
                let gain = (gx.hypot(gy) * scale).clamp(0.0, 1.0);
                *out = scale_channels(px_row[x], |v| v * gain);
            }
        });

        pixels[..w * h].copy_from_slice(&scratch[..w * h]);
    }
}
