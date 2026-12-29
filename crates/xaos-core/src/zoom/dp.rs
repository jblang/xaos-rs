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
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/zoom.cpp
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Dynamic programming axis reallocation planner (`mkrealloc_table` in `src/engine/zoom.cpp`)
//! and symmetry slot pairing.

pub(super) const FIXED_POINT_SCALE: i32 = 64;
const MAX_REUSE_OFFSET: i32 = 2;
pub(super) const MAX_REUSE_FIXED: i32 = MAX_REUSE_OFFSET * FIXED_POINT_SCALE;

const RING_WIDTH: usize = (2 * MAX_REUSE_OFFSET) as usize;
const RING_MASK: usize = RING_WIDTH - 1;
const RING_SHIFT: usize = 2;

pub(super) const FRESH_CALC_COST: u32 = (MAX_REUSE_FIXED as u32) * (MAX_REUSE_FIXED as u32);
const NONE_NODE: u32 = u32::MAX;
const RETROACTIVE_FRESH_BIT: u32 = 0x8000_0000;
const NODE_INDEX_MASK: u32 = !RETROACTIVE_FRESH_BIT;

pub(super) const NONE_SLOT: u32 = u32::MAX;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(transparent)]
struct DpBacklink(u32);

impl DpBacklink {
    #[inline(always)]
    const fn normal(node_index: u32) -> Self {
        Self(node_index)
    }

    #[inline(always)]
    const fn retroactive_fresh(node_index: u32) -> Self {
        debug_assert!(node_index != NONE_NODE && (node_index & RETROACTIVE_FRESH_BIT) == 0);
        Self(node_index | RETROACTIVE_FRESH_BIT)
    }

    #[inline(always)]
    const fn is_retroactive_fresh(self) -> bool {
        self.0 != NONE_NODE && (self.0 & RETROACTIVE_FRESH_BIT) != 0
    }

    #[inline(always)]
    const fn node_index(self) -> u32 {
        if self.0 == NONE_NODE {
            NONE_NODE
        } else {
            self.0 & NODE_INDEX_MASK
        }
    }
}

/// Single dynamic programming state entry (8 bytes, half the size of C's 16-byte `dyn_data`).
#[derive(Clone, Copy, Debug)]
#[repr(C)]
pub(super) struct DpNode {
    cost: u32,
    prev: DpBacklink,
}

impl Default for DpNode {
    fn default() -> Self {
        Self {
            cost: 0,
            prev: DpBacklink(NONE_NODE),
        }
    }
}

/// Structure-of-Arrays per-axis reallocation plan (`realloc_t` in `zoom.cpp`).
///
/// Storing each field contiguously dramatically reduces cache-line waste when scanning
/// `needs_pixels`, `coords`, or `source_index` in hot loops.
#[derive(Clone, Debug, Default)]
pub struct AxisPlan {
    pub coords: Vec<f64>,
    pub source_index: Vec<usize>,
    pub needs_calc: Vec<bool>,
    pub needs_pixels: Vec<bool>,
    pub mirror_source: Vec<u32>,
    pub mirror_target: Vec<u32>,
}

impl AxisPlan {
    pub fn with_len(size: usize) -> Self {
        Self {
            coords: vec![0.0; size],
            source_index: vec![0; size],
            needs_calc: vec![false; size],
            needs_pixels: vec![false; size],
            mirror_source: vec![NONE_SLOT; size],
            mirror_target: vec![NONE_SLOT; size],
        }
    }

    pub fn resize(&mut self, size: usize) {
        self.coords.resize(size, 0.0);
        self.source_index.resize(size, 0);
        self.needs_calc.resize(size, false);
        self.needs_pixels.resize(size, false);
        self.mirror_source.resize(size, NONE_SLOT);
        self.mirror_target.resize(size, NONE_SLOT);
    }

    /// Spaces the coordinates evenly, with nothing left to calculate or to mirror.
    pub(super) fn start_over(&mut self, first: f64, step: f64) {
        for (i, coord) in self.coords.iter_mut().enumerate() {
            *coord = first + i as f64 * step;
            self.source_index[i] = i;
        }
        self.needs_calc.fill(false);
        self.needs_pixels.fill(false);
        self.mirror_source.fill(NONE_SLOT);
        self.mirror_target.fill(NONE_SLOT);
    }

    #[inline(always)]
    pub fn len(&self) -> usize {
        self.coords.len()
    }

    #[inline(always)]
    pub fn is_empty(&self) -> bool {
        self.coords.is_empty()
    }
}

#[derive(Default)]
pub(super) struct DpWorkspace {
    /// The old lines that can be reused, in order: one for each coordinate.
    distinct_old: Vec<usize>,
    fixed_old_pos: Vec<i32>,
    best_prev: Vec<u32>,
    best_curr: Vec<u32>,
    dp_nodes: Vec<DpNode>,
}

impl DpWorkspace {
    fn prepare(&mut self, size: usize) {
        self.fixed_old_pos.clear();
        self.fixed_old_pos.resize(size + 1, i32::MAX);

        self.best_prev.clear();
        self.best_prev.resize(size, NONE_NODE);

        self.best_curr.clear();
        self.best_curr.resize(size, NONE_NODE);

        let needed_nodes = size * (RING_WIDTH + 1);
        if self.dp_nodes.len() < needed_nodes {
            self.dp_nodes.resize(needed_nodes, DpNode::default());
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum InterpolationMode {
    PanOrMixed,
    ZoomIn,
    ZoomOut,
}

#[inline(always)]
fn squared_distance_cost(old_fixed: i32, new_fixed: i32) -> u32 {
    let diff = (old_fixed - new_fixed) as i64;
    (diff * diff) as u32
}

#[inline(always)]
fn reuse_node_idx(old_idx: usize, new_idx: usize) -> usize {
    (old_idx << RING_SHIFT) | (new_idx & RING_MASK)
}

#[inline(always)]
fn fresh_node_idx(size: usize, new_idx: usize) -> usize {
    (size << RING_SHIFT) + new_idx
}

/// Core dynamic programming algorithm (`mkrealloc_table` in `src/engine/zoom.cpp`).
///
/// Filling the gaps of an interrupted frame leaves lines that are copies of a neighbor and have
/// its coordinate. As in XaoS, only one of them can be reused. The others would pass for finished
/// lines and stay in the picture after the zoom stops.
pub(super) fn plan_axis_approximation(
    old_coords: &[f64],
    plan: &mut AxisPlan,
    new_begin: f64,
    new_end: f64,
    symmetry_axis: Option<f64>,
    workspace: &mut DpWorkspace,
) -> (InterpolationMode, usize) {
    let size = old_coords.len();
    debug_assert_eq!(plan.len(), size);
    if size == 0 {
        return (InterpolationMode::PanOrMixed, 0);
    }

    let span = new_end - new_begin;
    let step = span / size as f64;
    let to_fixed = (size as f64) * (FIXED_POINT_SCALE as f64) / span;

    workspace.prepare(size);

    let min_fixed = (i32::MIN + 1) as f64;
    let max_fixed = (i32::MAX - 1) as f64;
    workspace.distinct_old.clear();
    workspace
        .distinct_old
        .extend((0..size).filter(|&k| k == 0 || old_coords[k] != old_coords[k - 1]));
    let distinct_old = &workspace.distinct_old;
    let distinct = distinct_old.len();

    // Below, an old line is known by its place in `distinct_old`. The places left over keep the
    // `i32::MAX` of `prepare`, which is out of reach.
    for k in (0..distinct).rev() {
        let scaled = (old_coords[distinct_old[k]] - new_begin) * to_fixed;
        let mut fixed = if scaled.is_finite() {
            scaled.clamp(min_fixed, max_fixed) as i32
        } else if scaled.is_sign_negative() {
            i32::MIN + 1
        } else {
            i32::MAX - 1
        };
        if k + 1 < distinct && fixed > workspace.fixed_old_pos[k + 1] {
            fixed = workspace.fixed_old_pos[k + 1];
        }
        workspace.fixed_old_pos[k] = fixed;
    }

    let fixed_old = &workspace.fixed_old_pos;
    let nodes = &mut workspace.dp_nodes;
    let mut best_prev = core::mem::take(&mut workspace.best_prev);
    let mut best_curr = core::mem::take(&mut workspace.best_curr);

    let sym_index = symmetry_axis.and_then(|axis| {
        if axis < new_begin || axis > new_end || step <= 0.0 {
            None
        } else {
            let idx = ((axis - new_begin) / step) as isize;
            if idx >= 0 && (idx as usize) < size {
                Some(idx as usize)
            } else {
                None
            }
        }
    });

    // === FORWARD PASS ===
    let mut prev_start: usize = 0;
    let mut prev_end: usize = 0;
    let mut target_fixed: i32 = 0;
    let mut best_node: u32 = NONE_NODE;

    for new_idx in 0..size {
        core::mem::swap(&mut best_prev, &mut best_curr);

        let lower_bound = (target_fixed - MAX_REUSE_FIXED).max(-FIXED_POINT_SCALE);
        let mut old_idx = prev_start;
        while fixed_old[old_idx] <= lower_bound {
            old_idx += 1;
        }
        let curr_start = old_idx;
        let upper_bound = target_fixed + MAX_REUSE_FIXED;

        // Option 1: Calculate fresh.
        let (fresh_prev_node, fresh_prev_cost) = if prev_start != prev_end && old_idx > prev_start {
            let idx = best_prev[old_idx.min(prev_end) - 1];
            (idx, nodes[idx as usize].cost)
        } else if new_idx > 0 {
            let idx = fresh_node_idx(size, new_idx - 1) as u32;
            (idx, nodes[idx as usize].cost)
        } else {
            (NONE_NODE, 0)
        };

        let fresh_idx = fresh_node_idx(size, new_idx) as u32;
        let mut best_cost = fresh_prev_cost + FRESH_CALC_COST;
        best_node = fresh_idx;
        nodes[fresh_idx as usize] = DpNode {
            cost: best_cost,
            prev: DpBacklink::normal(fresh_prev_node),
        };

        // Option 2: Reuse old positions in range.
        if prev_start != prev_end {
            // Phase 1: first old position in i-1's range.
            if old_idx == prev_start {
                let prev_node = fresh_node_idx(size, new_idx - 1) as u32;
                let cand_cost = nodes[prev_node as usize].cost
                    + squared_distance_cost(fixed_old[old_idx], target_fixed);
                if cand_cost < best_cost {
                    best_cost = cand_cost;
                    best_node = reuse_node_idx(old_idx, new_idx) as u32;
                    nodes[best_node as usize] = DpNode {
                        cost: cand_cost,
                        prev: DpBacklink::normal(prev_node),
                    };
                }
                best_curr[old_idx] = best_node;
                old_idx += 1;
            }

            // Phase 2: full overlap scan (never skips prefix-min drops).
            let mut cached_prev = NONE_NODE;
            let mut cached_prev_cost = 0u32;
            while old_idx < prev_end {
                let prev_node = best_prev[old_idx - 1];
                if prev_node != cached_prev {
                    cached_prev = prev_node;
                    cached_prev_cost = nodes[prev_node as usize].cost;

                    let retro_cost = cached_prev_cost + FRESH_CALC_COST;
                    if retro_cost < best_cost {
                        best_cost = retro_cost;
                        best_node = reuse_node_idx(old_idx - 1, new_idx) as u32;
                        nodes[best_node as usize] = DpNode {
                            cost: retro_cost,
                            prev: DpBacklink::retroactive_fresh(prev_node),
                        };
                        best_curr[old_idx - 1] = best_node;
                    }
                }

                let cand_cost =
                    cached_prev_cost + squared_distance_cost(fixed_old[old_idx], target_fixed);
                if cand_cost < best_cost {
                    best_cost = cand_cost;
                    best_node = reuse_node_idx(old_idx, new_idx) as u32;
                    nodes[best_node as usize] = DpNode {
                        cost: cand_cost,
                        prev: DpBacklink::normal(cached_prev),
                    };
                }

                best_curr[old_idx] = best_node;
                old_idx += 1;
            }

            // Phase 3: beyond i-1's range; base cost is constant.
            let (base_prev_node, base_prev_cost) = if old_idx > prev_start {
                let idx = best_prev[old_idx - 1];
                (idx, nodes[idx as usize].cost)
            } else {
                let idx = fresh_node_idx(size, new_idx - 1) as u32;
                (idx, nodes[idx as usize].cost)
            };

            if old_idx > curr_start && base_prev_cost + FRESH_CALC_COST < best_cost {
                best_cost = base_prev_cost + FRESH_CALC_COST;
                best_node = reuse_node_idx(old_idx - 1, new_idx) as u32;
                nodes[best_node as usize] = DpNode {
                    cost: best_cost,
                    prev: DpBacklink::retroactive_fresh(base_prev_node),
                };
                best_curr[old_idx - 1] = best_node;
            }

            while fixed_old[old_idx] < upper_bound {
                let cand_cost =
                    base_prev_cost + squared_distance_cost(fixed_old[old_idx], target_fixed);
                if cand_cost < best_cost {
                    best_cost = cand_cost;
                    best_node = reuse_node_idx(old_idx, new_idx) as u32;
                    nodes[best_node as usize] = DpNode {
                        cost: cand_cost,
                        prev: DpBacklink::normal(base_prev_node),
                    };
                } else if fixed_old[old_idx] > target_fixed {
                    break;
                }
                best_curr[old_idx] = best_node;
                old_idx += 1;
            }

            while fixed_old[old_idx] < upper_bound {
                best_curr[old_idx] = best_node;
                old_idx += 1;
            }
        } else if fixed_old[old_idx] < upper_bound {
            let (base_prev_node, base_prev_cost) = if new_idx > 0 {
                let idx = fresh_node_idx(size, new_idx - 1) as u32;
                (idx, nodes[idx as usize].cost)
            } else {
                (NONE_NODE, 0)
            };

            while fixed_old[old_idx] < upper_bound {
                let cand_cost =
                    base_prev_cost + squared_distance_cost(fixed_old[old_idx], target_fixed);
                if cand_cost < best_cost {
                    best_cost = cand_cost;
                    best_node = reuse_node_idx(old_idx, new_idx) as u32;
                    nodes[best_node as usize] = DpNode {
                        cost: cand_cost,
                        prev: DpBacklink::normal(base_prev_node),
                    };
                } else if fixed_old[old_idx] > target_fixed {
                    break;
                }
                best_curr[old_idx] = best_node;
                old_idx += 1;
            }

            while fixed_old[old_idx] < upper_bound {
                best_curr[old_idx] = best_node;
                old_idx += 1;
            }
        }

        prev_start = curr_start;
        prev_end = old_idx;
        target_fixed += FIXED_POINT_SCALE;
    }

    // === BACKWARD PASS ===
    let fresh_threshold = (size << RING_SHIFT) as u32;
    let mode = if fixed_old[0] > 0 && fixed_old[distinct - 1] < (size as i32) * FIXED_POINT_SCALE {
        InterpolationMode::ZoomOut
    } else if new_begin > old_coords[0] && new_end < old_coords[size - 1] {
        InterpolationMode::ZoomIn
    } else {
        InterpolationMode::PanOrMixed
    };

    let mut curr_node = best_node;
    let mut last_source: usize = 0;

    for idx in (0..size).rev() {
        let backlink = nodes[curr_node as usize].prev;
        plan.mirror_source[idx] = NONE_SLOT;
        plan.mirror_target[idx] = NONE_SLOT;

        if backlink.is_retroactive_fresh() || curr_node >= fresh_threshold {
            last_source += 1;
            if last_source >= size {
                last_source = 0;
            }
            plan.source_index[idx] = last_source;
            plan.needs_calc[idx] = true;
            plan.needs_pixels[idx] = true;
        } else {
            let old_idx = distinct_old[(curr_node as usize) >> RING_SHIFT];
            plan.coords[idx] = old_coords[old_idx];
            plan.source_index[idx] = old_idx;
            plan.needs_calc[idx] = false;
            plan.needs_pixels[idx] = false;
            last_source = old_idx;
        }

        curr_node = backlink.node_index();
    }

    workspace.best_prev = best_prev;
    workspace.best_curr = best_curr;

    // === POST-PROCESSING ===
    interpolate_fresh_coords(plan, new_begin, new_end);

    let mirrored = if let Some(sym_i) = sym_index {
        pair_symmetric_slots(plan, sym_i, symmetry_axis.unwrap(), step)
    } else {
        0
    };

    (mode, mirrored)
}

fn interpolate_fresh_coords(plan: &mut AxisPlan, new_begin: f64, new_end: f64) {
    let size = plan.len();
    let step = (new_end - new_begin) / size as f64;
    let mut idx = 0;

    while idx < size {
        if !plan.needs_calc[idx] {
            idx += 1;
            continue;
        }

        let run_start = idx;
        while idx < size && plan.needs_calc[idx] {
            idx += 1;
        }
        let run_end = idx;

        let mut end_coord = if run_end == size {
            new_end
        } else {
            plan.coords[run_end]
        };
        let mut start_coord = if run_start == 0 {
            // One step before the first line, as `new_end` is one after the last. XaoS starts at the
            // first line, which moves new lines at this edge by up to a pixel.
            (new_begin - step).min(end_coord)
        } else {
            plan.coords[run_start - 1]
        };
        if run_end == size && start_coord > end_coord {
            end_coord = start_coord;
        }

        let gap_intervals = (run_end - run_start + 1) as f64;
        let delta = (end_coord - start_coord) / gap_intervals;

        for coord in &mut plan.coords[run_start..run_end] {
            start_coord += delta;
            *coord = start_coord;
        }
    }
}

pub(super) fn pair_symmetric_slots(plan: &mut AxisPlan, sym_idx: usize, axis: f64, step: f64) -> usize {
    let size = plan.len();
    if size < 2 {
        return 0;
    }

    let two_axis = axis * 2.0;
    let range = MAX_REUSE_OFFSET as isize;
    let start_i = (2 * sym_idx as isize - size as isize).max(0) as usize;
    let mut max_partner_bound: isize = size as isize;
    let mut mirrored_count = 0usize;

    for i in start_i..=sym_idx {
        if plan.mirror_source[i] != NONE_SLOT {
            continue;
        }

        let coord_i = plan.coords[i];
        let base_target = (2 * sym_idx as isize - i as isize).min(size as isize - 1);
        if base_target <= sym_idx as isize {
            continue;
        }

        let mut best_dist = (MAX_REUSE_OFFSET as f64) * step;
        let mut best_offset = range + 1;

        let left_limit = if i > 0 {
            Some(plan.coords[i - 1])
        } else {
            None
        };
        let right_limit = if i + 1 < size {
            Some(plan.coords[i + 1])
        } else {
            None
        };

        let min_gap = step * 1e-3;
        for j in -range..=range {
            let cand = base_target + j;
            if cand <= sym_idx as isize {
                continue;
            }
            if cand >= max_partner_bound || cand >= size as isize {
                break;
            }
            let cand_idx = cand as usize;

            if !plan.needs_calc[i] && !plan.needs_calc[cand_idx] {
                continue;
            }

            let mirrored_coord = two_axis - plan.coords[cand_idx];
            let dist = (mirrored_coord - coord_i).abs();
            if dist < best_dist {
                let above_left = left_limit.is_none_or(|l| mirrored_coord > l + min_gap);
                let below_right = right_limit.is_none_or(|r| mirrored_coord < r - min_gap);
                if above_left && below_right {
                    best_dist = dist;
                    best_offset = j;
                }
            } else if mirrored_coord < coord_i {
                break;
            }
        }

        let partner_isize = base_target + best_offset;
        if best_offset > range
            || partner_isize <= sym_idx as isize
            || partner_isize >= max_partner_bound
            || partner_isize >= size as isize
        {
            continue;
        }
        let partner = partner_isize as usize;
        if plan.mirror_source[partner] != NONE_SLOT || plan.mirror_target[partner] != NONE_SLOT {
            continue;
        }

        if !plan.needs_calc[i] {
            if !plan.needs_calc[partner] {
                continue;
            }
            let mirrored_partner_coord = two_axis - plan.coords[i];
            let p_left_ok = mirrored_partner_coord > plan.coords[partner - 1] + min_gap;
            let p_right_ok =
                partner + 1 == size || mirrored_partner_coord < plan.coords[partner + 1] - min_gap;
            if !p_left_ok || !p_right_ok {
                continue;
            }

            plan.source_index[partner] = plan.source_index[i];
            plan.mirror_source[partner] = i as u32;
            plan.needs_pixels[partner] = true;
            plan.needs_calc[partner] = false;
            plan.coords[partner] = mirrored_partner_coord;
            plan.mirror_target[i] = partner as u32;
            max_partner_bound = partner_isize;
            mirrored_count += 1;
        } else {
            let mirrored_i_coord = two_axis - plan.coords[partner];
            plan.source_index[i] = plan.source_index[partner];
            plan.mirror_source[i] = partner as u32;
            plan.needs_pixels[i] = true;
            plan.needs_calc[i] = false;
            plan.coords[i] = mirrored_i_coord;
            plan.mirror_target[partner] = i as u32;
            max_partner_bound = partner_isize;
            mirrored_count += 1;
        }
    }

    mirrored_count
}
