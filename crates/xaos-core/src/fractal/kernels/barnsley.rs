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
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/formulas.cpp
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Barnsley escape-time kernels (`barnsley`, `barnsley2`, `barnsley3`, `symbarn`)
//! matching `XaoS/src/engine/formulas.cpp` verbatim.

use super::shared_loop::{Orbit, Step};

/// `-1` for negative values, otherwise `1`.
#[inline(always)]
fn side(value: f64) -> f64 {
    if value < 0.0 {
        -1.0
    } else {
        1.0
    }
}

#[derive(Clone, Copy)]
pub(super) struct Barnsley;

impl Step for Barnsley {
    const BY_VARIABLE: bool = true;

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let rx = o.zr - side(o.zr);
        Some((rx * o.pr - o.zi * o.pi, rx * o.pi + o.zi * o.pr))
    }
}

#[derive(Clone, Copy)]
pub(super) struct Barnsley2;

impl Step for Barnsley2 {
    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let rx = o.zr - side(o.zr * o.pi + o.zi * o.pr);
        Some((rx * o.pr - o.zi * o.pi, rx * o.pi + o.zi * o.pr))
    }
}

#[derive(Clone, Copy)]
pub(super) struct Barnsley3;

impl Step for Barnsley3 {
    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        // XaoS: if (!less_than_0(-zre)) => zre <= 0.0
        let (zr, zi) = (o.rp - o.ip - 1.0, 2.0 * o.zr * o.zi);
        Some(if o.zr <= 0.0 {
            (zr + o.pr * o.zr, zi + o.pi * o.zr)
        } else {
            (zr, zi)
        })
    }
}

#[derive(Clone, Copy)]
pub(super) struct Symbarn;

impl Step for Symbarn {
    const BY_VARIABLE: bool = true;

    #[inline(always)]
    fn mag(o: &Orbit<Self>) -> f64 {
        (o.rp + o.ip) * 0.25
    }

    #[inline(always)]
    fn next(o: &mut Orbit<Self>) -> Option<(f64, f64)> {
        let rx = o.zr - side(o.zr);
        let ry = o.zi - side(o.zi);
        Some((rx * o.pr - ry * o.pi, rx * o.pi + ry * o.pr))
    }
}
