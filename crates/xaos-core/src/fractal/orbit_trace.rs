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

//! Diagnostic complex orbit tracer for the interactive Orbit Inspector overlay.
//!
//! The steps and the tests that end an orbit are those of the renderer (`kernels/`).

use super::kernels::{self, UserKernel};
use super::{Formula, FractalSpec, KernelParams};

/// Recorded sequence of complex iterates `(z_re, z_im)` for a single starting coordinate.
#[derive(Clone, Debug)]
pub struct OrbitTrace {
    pub points: Vec<(f64, f64)>,
    pub initial_c: (f64, f64),
    pub escaped: bool,
    pub converged: bool,
}

/// Why an orbit takes no further step.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum End {
    Escaped,
    Converged,
    /// A pole in a formula that draws such points as inside.
    Inside,
}

impl OrbitTrace {
    /// Records `z` and up to `max_steps` further points from `next`. A point that isn't finite
    /// counts as escaped and is left out.
    pub(super) fn record(
        initial_c: (f64, f64),
        z: (f64, f64),
        max_steps: usize,
        mut next: impl FnMut() -> Result<(f64, f64), End>,
    ) -> Self {
        let is_finite = |z: (f64, f64)| z.0.is_finite() && z.1.is_finite();
        let mut points = Vec::with_capacity(max_steps.min(256) + 1);
        let mut end = End::Inside;
        if is_finite(z) {
            points.push(z);
            for _ in 0..max_steps {
                match next() {
                    Ok(z) if is_finite(z) => points.push(z),
                    Ok(_) => {
                        end = End::Escaped;
                        break;
                    }
                    Err(reason) => {
                        end = reason;
                        break;
                    }
                }
            }
        }
        Self {
            points,
            initial_c,
            escaped: end == End::Escaped,
            converged: end == End::Converged,
        }
    }
}

/// Traces up to `max_steps` iterates for pixel coordinate `(x, y)` under `spec`.
pub fn trace_orbit(spec: &FractalSpec, x: f64, y: f64, max_steps: usize) -> OrbitTrace {
    let Some((px, py)) = spec.plane.apply(x, y) else {
        return OrbitTrace {
            points: Vec::new(),
            initial_c: (x, y),
            escaped: false,
            converged: false,
        };
    };

    let limit = max_steps.min(spec.max_iterations as usize).min(2048);
    match &spec.formula {
        Formula::BuiltIn(id) => kernels::trace(&KernelParams::new(*id, spec, 0.0), px, py, limit),
        Formula::User(user) => {
            let (c, points, escaped) = UserKernel::new(user, spec).trace(px, py, limit);
            OrbitTrace {
                points,
                initial_c: (c.re, c.im),
                escaped,
                converged: false,
            }
        }
    }
}
