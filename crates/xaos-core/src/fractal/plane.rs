// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/plane.cpp
// The original says:
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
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

//! Complex plane transformations matching XaoS's `src/engine/plane.cpp`,
//! with singularity guards instead of legacy `INT_MAX` clamping.

/// Threshold below which complex denominators are treated as poles (returning `None`).
pub const SINGULARITY_EPS_SQ: f64 = 1e-30;

/// Feigenbaum constant approximation used by XaoS's `1/(mu - 1.40115)` plane.
pub const FEIGENBAUM_POINT: f64 = 1.401_15;

/// The 7 complex plane transformations from XaoS.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum PlaneTransform {
    #[default]
    Mu,
    InvMu,
    InvMuPlusQuarter,
    Lambda,
    InvLambda,
    InvLambdaMinusOne,
    InvMuMinusFeigenbaum,
}

impl PlaneTransform {
    pub const ALL: [PlaneTransform; 7] = [
        Self::Mu,
        Self::InvMu,
        Self::InvMuPlusQuarter,
        Self::Lambda,
        Self::InvLambda,
        Self::InvLambdaMinusOne,
        Self::InvMuMinusFeigenbaum,
    ];

    #[inline]
    pub const fn id(self) -> &'static str {
        match self {
            Self::Mu => "mu",
            Self::InvMu => "inv-mu",
            Self::InvMuPlusQuarter => "inv-mu-plus-quarter",
            Self::Lambda => "lambda",
            Self::InvLambda => "inv-lambda",
            Self::InvLambdaMinusOne => "inv-lambda-minus-one",
            Self::InvMuMinusFeigenbaum => "inv-mu-minus-feigenbaum",
        }
    }

    pub fn from_id(id: &str) -> Option<Self> {
        let lower = id.trim().to_ascii_lowercase();
        Self::ALL
            .iter()
            .copied()
            .find(|p| p.id().eq_ignore_ascii_case(&lower))
    }

    #[inline]
    pub const fn display_name(self) -> &'static str {
        match self {
            Self::Mu => "μ",
            Self::InvMu => "1/μ",
            Self::InvMuPlusQuarter => "1/(μ + 0.25)",
            Self::Lambda => "λ",
            Self::InvLambda => "1/λ",
            Self::InvLambdaMinusOne => "1/(λ - 1)",
            Self::InvMuMinusFeigenbaum => "1/(μ - 1.40115)",
        }
    }

    #[inline]
    pub const fn preserves_real_axis_symmetry(self) -> bool {
        true
    }

    #[inline]
    pub const fn preserves_imag_axis_symmetry(self) -> bool {
        matches!(self, Self::Mu | Self::InvMu)
    }

    #[inline]
    pub const fn preserves_origin_symmetry(self) -> bool {
        matches!(self, Self::Mu | Self::InvMu)
    }

    /// Maps complex coordinate `(x, y)` through this plane transform, returning `None`
    /// for non-finite inputs or at/near a pole (`|denom|^2 < SINGULARITY_EPS_SQ`).
    #[inline]
    pub fn apply(self, x: f64, y: f64) -> Option<(f64, f64)> {
        if !(x.is_finite() && y.is_finite()) {
            return None;
        }
        let out = match self {
            Self::Mu => (x, y),
            Self::InvMu => complex_recip(x, y)?,
            Self::InvMuPlusQuarter => {
                let (rx, ry) = complex_recip(x, y)?;
                (rx + 0.25, ry)
            }
            Self::Lambda => to_lambda(x, y),
            Self::InvLambda => {
                let (rx, ry) = complex_recip(x, y)?;
                to_lambda(rx, ry)
            }
            // Matches XaoS `src/engine/plane.cpp` case 5: `to_lambda((1 / z) + 1)`.
            Self::InvLambdaMinusOne => {
                let (rx, ry) = complex_recip(x, y)?;
                to_lambda(rx + 1.0, ry)
            }
            Self::InvMuMinusFeigenbaum => {
                let (rx, ry) = complex_recip(x, y)?;
                (rx - FEIGENBAUM_POINT, ry)
            }
        };
        (out.0.is_finite() && out.1.is_finite()).then_some(out)
    }

    /// Applies this plane transform to 4 lanes in lockstep.
    ///
    /// Invalid lanes (non-finite inputs or poles) yield `(0.0, 0.0)` with `valid[lane] = false`
    /// so downstream 4-wide SIMD kernels never process `NaN` or `Inf`.
    #[inline]
    pub fn apply_4(self, x: [f64; 4], y: [f64; 4]) -> ([f64; 4], [f64; 4], [bool; 4]) {
        let mut out_x = [0.0; 4];
        let mut out_y = [0.0; 4];
        let mut valid = [false; 4];

        match self {
            Self::Mu => {
                for i in 0..4 {
                    if x[i].is_finite() && y[i].is_finite() {
                        out_x[i] = x[i];
                        out_y[i] = y[i];
                        valid[i] = true;
                    }
                }
            }
            _ => {
                for i in 0..4 {
                    if let Some((px, py)) = self.apply(x[i], y[i]) {
                        out_x[i] = px;
                        out_y[i] = py;
                        valid[i] = true;
                    }
                }
            }
        }

        (out_x, out_y, valid)
    }
}

#[inline(always)]
fn complex_recip(x: f64, y: f64) -> Option<(f64, f64)> {
    // Smith's formula avoids intermediate overflow when |x| or |y| > 1e154.
    let ax = x.abs();
    let ay = y.abs();
    if !(ax.is_finite() && ay.is_finite()) {
        return None;
    }
    let (rx, ry) = if ax >= ay {
        if ax < 1e-12 {
            return None;
        }
        let r = y / x;
        let denom = x + y * r;
        if !(denom.is_finite() && denom != 0.0) {
            return None;
        }
        (1.0 / denom, -r / denom)
    } else {
        if ay < 1e-12 {
            return None;
        }
        let r = x / y;
        let denom = y + x * r;
        if !(denom.is_finite() && denom != 0.0) {
            return None;
        }
        (r / denom, -1.0 / denom)
    };
    (rx.is_finite() && ry.is_finite()).then_some((rx, ry))
}

/// XaoS `lambda` plane (`src/engine/plane.cpp` case 3): `c = z/2 - z^2/4`.
#[inline(always)]
fn to_lambda(x: f64, y: f64) -> (f64, f64) {
    let r = 2.0 * x - x * x + y * y;
    let i = 2.0 * y - 2.0 * x * y;
    (r * 0.25, i * 0.25)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn approx(a: f64, b: f64, tol: f64) -> bool {
        (a - b).abs() <= tol
    }

    #[test]
    fn all_seven_planes_match_xaos_plane_cpp_reference() {
        assert_eq!(PlaneTransform::ALL.len(), 7);
        for p in PlaneTransform::ALL {
            assert_eq!(PlaneTransform::from_id(p.id()), Some(p));
        }

        // Mu: identity.
        assert_eq!(PlaneTransform::Mu.apply(0.5, -0.25), Some((0.5, -0.25)));

        // 1/mu: 1 / (2 + 0i) = 0.5; 1 / (1 + i) = 0.5 - 0.5i.
        let (x, y) = PlaneTransform::InvMu.apply(2.0, 0.0).unwrap();
        assert!(approx(x, 0.5, 1e-14) && approx(y, 0.0, 1e-14));
        let (x, y) = PlaneTransform::InvMu.apply(1.0, 1.0).unwrap();
        assert!(approx(x, 0.5, 1e-14) && approx(y, -0.5, 1e-14));

        // 1/(mu + 0.25) in XaoS plane.cpp is (1/z) + 0.25.
        let (x, y) = PlaneTransform::InvMuPlusQuarter.apply(2.0, 0.0).unwrap();
        assert!(approx(x, 0.75, 1e-14) && approx(y, 0.0, 1e-14));

        // Lambda: z/2 - z^2/4.
        let (x, y) = PlaneTransform::Lambda.apply(1.0, 0.0).unwrap();
        assert!(approx(x, 0.25, 1e-14) && approx(y, 0.0, 1e-14));
        let (x, y) = PlaneTransform::Lambda.apply(2.0, 1.0).unwrap();
        assert!(approx(x, 0.25, 1e-14) && approx(y, -0.5, 1e-14));

        // 1/lambda: to_lambda(1/z). At z = (1, 0), 1/z = (1, 0) -> (0.25, 0).
        let (x, y) = PlaneTransform::InvLambda.apply(1.0, 0.0).unwrap();
        assert!(approx(x, 0.25, 1e-14) && approx(y, 0.0, 1e-14));
        // At z = (0.5, 0), 1/z = (2, 0) -> (4 - 4)/4 = 0.
        let (x, y) = PlaneTransform::InvLambda.apply(0.5, 0.0).unwrap();
        assert!(approx(x, 0.0, 1e-14) && approx(y, 0.0, 1e-14));

        // 1/(lambda - 1) in XaoS plane.cpp case 5 is to_lambda((1/z) + 1).
        // At z = (1, 0), (1/z) + 1 = (2, 0) -> (0, 0).
        let (x, y) = PlaneTransform::InvLambdaMinusOne.apply(1.0, 0.0).unwrap();
        assert!(approx(x, 0.0, 1e-14) && approx(y, 0.0, 1e-14));
        // At z = (2, 0), (1/z) + 1 = (1.5, 0) -> (3 - 2.25)/4 = 0.1875.
        let (x, y) = PlaneTransform::InvLambdaMinusOne.apply(2.0, 0.0).unwrap();
        assert!(approx(x, 0.1875, 1e-14) && approx(y, 0.0, 1e-14));

        // 1/(mu - 1.40115) in XaoS plane.cpp case 6 is (1/z) - 1.40115.
        let (x, y) = PlaneTransform::InvMuMinusFeigenbaum.apply(1.0, 0.0).unwrap();
        assert!(approx(x, 1.0 - FEIGENBAUM_POINT, 1e-14) && approx(y, 0.0, 1e-14));
    }

    #[test]
    fn plane_apply_4_matches_scalar_apply_lane_for_lane() {
        let xs = [0.0, 1e-20, 0.5, -1.25];
        let ys = [0.0, -1e-20, 0.75, 0.25];
        for plane in PlaneTransform::ALL {
            let (ox, oy, valid) = plane.apply_4(xs, ys);
            for lane in 0..4 {
                match plane.apply(xs[lane], ys[lane]) {
                    Some((ex, ey)) => {
                        assert!(valid[lane], "{plane:?} lane {lane} expected valid");
                        assert_eq!(ox[lane], ex, "{plane:?} lane {lane} x mismatch");
                        assert_eq!(oy[lane], ey, "{plane:?} lane {lane} y mismatch");
                    }
                    None => {
                        assert!(!valid[lane], "{plane:?} lane {lane} expected invalid");
                        assert_eq!(ox[lane], 0.0);
                        assert_eq!(oy[lane], 0.0);
                    }
                }
            }
        }
    }

    #[test]
    fn plane_singularities_return_none_and_never_emit_nan_or_inf() {
        let bad_points = [
            (0.0, 0.0),
            (1e-20, -1e-20),
            (f64::NAN, 0.0),
            (0.0, f64::INFINITY),
            (f64::NEG_INFINITY, 1.0),
        ];
        for plane in PlaneTransform::ALL {
            for (x, y) in bad_points {
                let res = plane.apply(x, y);
                if let Some((px, py)) = res {
                    assert!(px.is_finite() && py.is_finite(), "{plane:?} produced non-finite for ({x}, {y})");
                } else if plane == PlaneTransform::Mu || plane == PlaneTransform::Lambda {
                    assert!(!(x.is_finite() && y.is_finite()));
                }
            }
            // Pole-bearing planes must reject (0, 0) and tiny values near origin.
            if !matches!(plane, PlaneTransform::Mu | PlaneTransform::Lambda) {
                assert!(plane.apply(0.0, 0.0).is_none(), "{plane:?} must guard (0,0)");
                assert!(
                    plane.apply(1e-20, -1e-20).is_none(),
                    "{plane:?} must guard near-zero pole"
                );
            }
        }
    }

    #[test]
    fn real_axis_conjugation_symmetry_holds_for_all_seven_planes() {
        let samples = [(-1.3, 0.4), (0.25, 0.8), (2.1, -0.35), (0.01, 0.02)];
        for plane in PlaneTransform::ALL {
            assert!(plane.preserves_real_axis_symmetry());
            for (x, y) in samples {
                let (px1, py1) = plane.apply(x, y).unwrap();
                let (px2, py2) = plane.apply(x, -y).unwrap();
                assert!(approx(px1, px2, 1e-14), "{plane:?} x mismatch for ({x}, {y})");
                assert!(approx(py1, -py2, 1e-14), "{plane:?} y mismatch for ({x}, {y})");
            }
        }
    }
}
