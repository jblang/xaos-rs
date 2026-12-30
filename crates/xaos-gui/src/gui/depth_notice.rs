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
//! Tells once why a zoom ends or why the picture turns blocky.

use xaos_core::nav::SessionState;
use xaos_core::viewport::Viewport;

/// A limit of the depth.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum DepthNotice {
    /// The zoom has reached the smallest view that there is.
    End,
    /// The formula has no deep zoom, and neighboring pixels get the same coordinates.
    Blocky,
}

/// How far to zoom out again before the same limit is mentioned another time.
const REARM_FACTOR: f64 = 10.0;

/// Remembers which limits have been mentioned.
#[derive(Debug, Default)]
pub struct DepthNotices {
    end_told: bool,
    blocky_told: bool,
}

impl DepthNotices {
    /// Returns the limit that the view has just reached, if any. `width` is that of the picture
    /// in pixels.
    pub fn check(&mut self, state: &SessionState, width: usize) -> Option<DepthNotice> {
        let view = &state.viewport;
        let span = view.span_x.min(view.span_y);
        let end = crossed(&mut self.end_told, span, Viewport::MIN_SPAN, true);
        // Numbers near 1 are this far apart. With 1300 pixels it is a magnification of about 1e13.
        let blocky_span = f64::EPSILON * width.max(1) as f64;
        let limited = !state.fractal_spec().supports_perturbation();
        let blocky = crossed(&mut self.blocky_told, view.span_x, blocky_span, limited);
        if end {
            Some(DepthNotice::End)
        } else {
            blocky.then_some(DepthNotice::Blocky)
        }
    }
}

/// Whether `span` has just reached `limit`.
fn crossed(told: &mut bool, span: f64, limit: f64, applies: bool) -> bool {
    if !applies || span > limit * REARM_FACTOR {
        *told = false;
        return false;
    }
    span <= limit && !std::mem::replace(told, true)
}

#[cfg(test)]
mod tests {
    use super::*;
    use xaos_core::bigfixed::BigFixed;
    use xaos_core::fractal::FormulaId;
    use xaos_core::nav::SessionController;

    fn session_at(formula: FormulaId, span: f64) -> SessionController {
        let mut session = SessionController::new();
        session.set_formula(formula);
        session.set_view(BigFixed::zero(2), BigFixed::zero(2), span, span);
        session
    }

    #[test]
    fn each_limit_is_told_once_until_the_view_is_well_away_from_it() {
        let mut notices = DepthNotices::default();
        let mut check = |formula, span| notices.check(session_at(formula, span).state(), 1300);
        let end = Viewport::MIN_SPAN;
        assert_eq!(check(FormulaId::Mandel, 1.0), None);
        assert_eq!(check(FormulaId::Mandel, 1e-20), None);
        assert_eq!(check(FormulaId::Mandel, end), Some(DepthNotice::End));
        assert_eq!(check(FormulaId::Mandel, end), None);
        assert_eq!(check(FormulaId::Mandel, end * 5.0), None);
        assert_eq!(check(FormulaId::Mandel, end), None);
        assert_eq!(check(FormulaId::Mandel, end * 50.0), None);
        assert_eq!(check(FormulaId::Mandel, end), Some(DepthNotice::End));

        assert_eq!(check(FormulaId::Carpet, 1e-11), None);
        assert_eq!(check(FormulaId::Carpet, 1e-14), Some(DepthNotice::Blocky));
        assert_eq!(check(FormulaId::Carpet, 1e-15), None);
    }

    #[test]
    fn a_change_to_a_formula_without_deep_zoom_is_told() {
        let mut notices = DepthNotices::default();
        let deep = session_at(FormulaId::Mandel, 1e-20);
        assert_eq!(notices.check(deep.state(), 1300), None);
        let mut other = deep;
        other.set_z0_offset(0.1, 0.0);
        assert_eq!(
            notices.check(other.state(), 1300),
            Some(DepthNotice::Blocky)
        );
    }
}
