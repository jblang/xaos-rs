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
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/formulas.cpp
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Deep zoom. A few exact orbits serve as references, and every point is calculated as a small
//! difference from one of them in `f64`. Tables of skips take many steps of an orbit at once.
//!
//! - `reference_orbit.rs` calculates the reference orbit with [`BigFixed`](crate::bigfixed).
//! - `perturbation.rs` follows the points of the built-in formulas, with the skips of `bla.rs`.
//! - `user_orbit.rs` does the same for user formulas, with the skips of `user_jumps.rs`.

mod bla;
mod perturbation;
mod reference_orbit;
mod user_jumps;
mod user_orbit;

#[cfg(test)]
mod tests;

pub use bla::{BlaNode, BlaTable, PerturbFormula, RealBlaNode, RealBlaTable};
pub use perturbation::{ExhaustionTracker, PerturbationEvaluator};
pub use reference_orbit::{evaluate_bigfixed, evaluate_bigfixed_for_spec, ReferenceOrbit};
pub use user_orbit::OrbitFormula;
