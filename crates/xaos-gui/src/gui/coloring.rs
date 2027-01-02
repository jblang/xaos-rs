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

//! The coloring modes as one list for each side of the set.
//!
//! XaoS has a palette mode that switches on a separate true-color mode. Here both are choices of
//! the same list, so nothing has to switch true color off: choosing a palette mode does.

use xaos_core::nav::SessionController;
use xaos_core::palette::{ColoringSpec, InColorMode, OutColorMode, TrueColorMode};

/// A coloring mode of the outside or the inside.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum ColoringChoice {
    Outside(OutColorMode),
    OutsideTrueColor(TrueColorMode),
    Inside(InColorMode),
    InsideTrueColor(TrueColorMode),
}

/// The true-color modes. `Disabled` is only for the files of XaoS.
fn true_color_modes() -> impl Iterator<Item = TrueColorMode> {
    (TrueColorMode::ALL.into_iter()).filter(|mode| *mode != TrueColorMode::Disabled)
}

impl ColoringChoice {
    /// The modes for the outside, in the order of XaoS. Those for true color come last.
    pub(crate) fn outside() -> Vec<Self> {
        let palette = OutColorMode::ALL.into_iter();
        palette
            .filter(|mode| *mode != OutColorMode::TrueColor)
            .map(Self::Outside)
            .chain(true_color_modes().map(Self::OutsideTrueColor))
            .collect()
    }

    /// The modes for the inside, in the same order.
    pub(crate) fn inside() -> Vec<Self> {
        let palette = InColorMode::ALL.into_iter();
        palette
            .filter(|mode| *mode != InColorMode::TrueColor)
            .map(Self::Inside)
            .chain(true_color_modes().map(Self::InsideTrueColor))
            .collect()
    }

    /// The active mode of the outside. A file of XaoS may have true color switched on without a
    /// mode for it, which looks like the first palette mode.
    pub(crate) fn active_outside(coloring: &ColoringSpec) -> Self {
        match (coloring.out_mode, coloring.out_tcolor) {
            (OutColorMode::TrueColor, TrueColorMode::Disabled) => Self::Outside(OutColorMode::Iter),
            (OutColorMode::TrueColor, mode) => Self::OutsideTrueColor(mode),
            (mode, _) => Self::Outside(mode),
        }
    }

    /// The active mode of the inside, like [`Self::active_outside`].
    pub(crate) fn active_inside(coloring: &ColoringSpec) -> Self {
        match (coloring.in_mode, coloring.in_tcolor) {
            (InColorMode::TrueColor, TrueColorMode::Disabled) => Self::Inside(InColorMode::Zero),
            (InColorMode::TrueColor, mode) => Self::InsideTrueColor(mode),
            (mode, _) => Self::Inside(mode),
        }
    }

    pub(crate) fn is_true_color(self) -> bool {
        matches!(self, Self::OutsideTrueColor(_) | Self::InsideTrueColor(_))
    }

    /// The name, with a star for true color.
    pub(crate) fn label(self) -> String {
        match self {
            Self::Outside(mode) => mode.display_name().to_string(),
            Self::Inside(mode) => mode.display_name().to_string(),
            Self::OutsideTrueColor(mode) | Self::InsideTrueColor(mode) => {
                format!("{} *", mode.display_name())
            }
        }
    }

    pub(crate) fn choose(self, session: &mut SessionController) {
        let mut coloring = session.state().palette.coloring;
        match self {
            Self::Outside(mode) => coloring.out_mode = mode,
            Self::Inside(mode) => coloring.in_mode = mode,
            Self::OutsideTrueColor(mode) => {
                coloring.out_mode = OutColorMode::TrueColor;
                coloring.out_tcolor = mode;
            }
            Self::InsideTrueColor(mode) => {
                coloring.in_mode = InColorMode::TrueColor;
                coloring.in_tcolor = mode;
            }
        }
        session.set_coloring(coloring);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_choice_becomes_the_active_one() {
        let mut session = SessionController::new();
        for (choices, active) in [
            (
                ColoringChoice::outside(),
                ColoringChoice::active_outside as fn(&ColoringSpec) -> _,
            ),
            (ColoringChoice::inside(), ColoringChoice::active_inside),
        ] {
            // Forwards and back, so that palette modes also follow true color.
            for choice in choices.iter().chain(choices.iter().rev()) {
                choice.choose(&mut session);
                assert_eq!(active(&session.state().palette.coloring), *choice);
                assert_eq!(choice.label().ends_with(" *"), choice.is_true_color());
                assert!(!choice.label().contains("Disabled"));
            }
        }
    }

    #[test]
    fn disabled_true_color_shows_the_palette_mode_that_it_looks_like() {
        let coloring = ColoringSpec {
            out_mode: OutColorMode::TrueColor,
            out_tcolor: TrueColorMode::Disabled,
            in_mode: InColorMode::TrueColor,
            in_tcolor: TrueColorMode::Disabled,
            ..Default::default()
        };
        let outside = ColoringChoice::active_outside(&coloring);
        assert_eq!(outside, ColoringChoice::Outside(OutColorMode::Iter));
        let inside = ColoringChoice::active_inside(&coloring);
        assert_eq!(inside, ColoringChoice::Inside(InColorMode::Zero));
    }
}
