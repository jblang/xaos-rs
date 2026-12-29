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

//! Finds the iteration limit that a picture needs.
//!
//! The obvious way is a formula of the depth. But places at the same depth need very different
//! limits: near spirals and tips the need grows by a fixed amount with each doubling of the zoom,
//! between touching bulbs it doubles, and a small copy of the set multiplies it. So this tries
//! higher limits on a coarse grid of points, which costs far less than drawing the picture, and
//! goes on while enough of them still escape.

use crate::fractal::PixelEvaluator;

use super::WorkerPool;

/// The share of the picture that must change for a doubled limit to be worth it, in percent.
const WORTHWHILE_PERCENT: usize = 2;

/// Doubles `limit`, up to `cap`, while that lets enough points escape. `inside` are the points of
/// a grid of `total` that don't escape below `limit`. `escapes` tells which of the given points
/// escape below another limit. The search ends at the first limit that gains too little, unless
/// the whole picture is inside. That gives no hint of what it needs, so it is tried up to `cap`,
/// and any point that escapes is worth it.
pub fn find_iteration_limit(
    limit: u32,
    cap: u32,
    doublings: usize,
    total: usize,
    mut inside: Vec<(f64, f64)>,
    mut escapes: impl FnMut(u32, &[(f64, f64)]) -> Vec<bool>,
) -> u32 {
    let mut found = limit;
    let mut tried = limit;
    let mut blind = inside.len() == total;
    let mut gained = 0;
    for _ in 0..doublings {
        if inside.is_empty() || tried >= cap {
            break;
        }
        tried = tried.saturating_mul(2).min(cap);
        let mut escaped = escapes(tried, &inside).into_iter();
        let before = inside.len();
        inside.retain(|_| !escaped.next().unwrap_or(false));
        gained += before - inside.len();
        if gained * 100 >= WORTHWHILE_PERCENT * total || (blind && gained > 0) {
            found = tried;
            gained = 0;
            blind = false;
        } else if !blind {
            break;
        }
    }
    found
}

/// Tells which points escape, using all threads. The points are offsets from the center.
pub fn escaping_points(
    evaluator: &PixelEvaluator<'_>,
    periodicity: bool,
    points: &[(f64, f64)],
    pool: &WorkerPool,
) -> Vec<bool> {
    const SHARE: usize = 32;
    let mut escaped = vec![false; points.len()];
    pool.par_chunks_mut(&mut escaped, SHARE, |share, out| {
        for (group, out) in points[share * SHARE..].chunks(4).zip(out.chunks_mut(4)) {
            // A repeated point fills up the last group.
            let at = |lane: usize| group[lane.min(group.len() - 1)];
            let dx = std::array::from_fn(|lane| at(lane).0);
            let dy = std::array::from_fn(|lane| at(lane).1);
            let samples = evaluator.evaluate_4_samples(dx, dy, periodicity);
            for (out, sample) in out.iter_mut().zip(samples) {
                *out = !sample.is_interior();
            }
        }
    });
    escaped
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_limit_rises_only_while_enough_points_escape() {
        // Points escape after as many iterations as their first coordinate says.
        let find = |needs: &[(f64, usize)], cap: u32| {
            let total: usize = needs.iter().map(|n| n.1).sum();
            let points = needs.iter().flat_map(|&(need, n)| vec![(need, 0.0); n]);
            let inside = points.filter(|p| p.0 > 1000.0).collect();
            find_iteration_limit(1000, cap, 20, total, inside, |limit, points| {
                points.iter().map(|p| p.0 <= limit as f64).collect()
            })
        };
        let never = f64::INFINITY;
        assert_eq!(find(&[(10.0, 700), (never, 300)], 50_000), 1000);
        assert_eq!(find(&[(10.0, 700), (1500.0, 10), (never, 290)], 50_000), 1000);
        assert_eq!(find(&[(10.0, 700), (1500.0, 30), (never, 270)], 50_000), 2000);
        assert_eq!(find(&[(1500.0, 500), (3000.0, 300), (7000.0, 200)], 50_000), 8000);
        assert_eq!(find(&[(1500.0, 500), (3000.0, 300), (7000.0, 200)], 5_000), 4000);
        // All inside.
        assert_eq!(find(&[(7000.0, 1000)], 50_000), 8000);
        assert_eq!(find(&[(20_000.0, 1000)], 50_000), 32_000);
        assert_eq!(find(&[(20_000.0, 5), (never, 995)], 50_000), 32_000);
        assert_eq!(find(&[(never, 1000)], 50_000), 1000);
    }
}
