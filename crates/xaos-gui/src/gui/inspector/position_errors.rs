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
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/fractal.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/ui-hlp/ui_helper.cpp
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/include/config.h
//
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
// XaoS is licensed under the GNU General Public License, version 2 or later.
// Thanks to everyone who worked on XaoS. See CREDITS.md.

//! Translated messages for mistakes in coordinates and position links.

use xaos_core::position_error::PositionError;
use xaos_headless::i18n::Localizer;

use super::formula_editor::error_text;

/// Coordinates can have hundreds of digits, and messages don't wrap.
const SHOWN_CHARS: usize = 40;

fn shorten(text: &str) -> String {
    match text.char_indices().nth(SHOWN_CHARS) {
        Some((end, _)) => format!("{}…", &text[..end]),
        None => text.to_string(),
    }
}

/// What is wrong, as a sentence of its own.
pub fn position_error_text(loc: &Localizer, error: &PositionError) -> String {
    let shown_name = |name: &str| match name {
        "x" | "y" => name.to_uppercase(),
        "span" => loc.text_or("view-span", "Span"),
        _ => name.to_string(),
    };
    let unexpected = |text: &str| {
        loc.text_args(
            "formula-error-token",
            "Unexpected '{ $token }'.",
            &[("token", &shorten(text))],
        )
    };
    match error {
        PositionError::Empty => loc.text_or("position-error-empty", "There are no coordinates."),
        PositionError::Missing(name) => loc.text_args(
            "position-error-missing",
            "{ $name } is missing.",
            &[("name", &shown_name(name))],
        ),
        PositionError::Invalid { name, value } => loc.text_args(
            "position-error-value",
            "'{ $value }' is not a valid value for { $name }.",
            &[("name", &shown_name(name)), ("value", &shorten(value))],
        ),
        PositionError::NotPositive { name, value } => loc.text_args(
            "position-error-positive",
            "{ $name } must be greater than zero, not '{ $value }'.",
            &[("name", &shown_name(name)), ("value", &shorten(value))],
        ),
        PositionError::Unexpected(text) => unexpected(text),
        PositionError::OnlyForUserFormula(key) => unexpected(key),
        PositionError::UserFormula { error, .. } => error_text(loc, &error.kind),
        PositionError::DamagedLink => loc.text_or(
            "position-error-damaged",
            "The link is damaged or incomplete.",
        ),
    }
}

/// The message for pasted coordinates.
pub fn coordinates_error(loc: &Localizer, error: &PositionError) -> String {
    loc.text_args(
        "position-error-coordinates-invalid",
        "Invalid coordinates: { $error }",
        &[("error", &position_error_text(loc, error))],
    )
}

/// The message for a pasted link or a bookmark.
pub fn link_error(loc: &Localizer, error: &PositionError) -> String {
    loc.text_args(
        "position-error-link-invalid",
        "Invalid position link: { $error }",
        &[("error", &position_error_text(loc, error))],
    )
}

#[cfg(all(test, feature = "i18n"))]
mod tests {
    use super::*;
    use xaos_core::nav::decode_position_url;
    use xaos_core::viewport::parse_zoom_target;

    #[test]
    fn mistakes_are_explained_in_the_chosen_language() {
        let (en, de) = (Localizer::for_locale("en-US"), Localizer::for_locale("de"));
        let pasted = |loc, text| coordinates_error(loc, &parse_zoom_target(text).unwrap_err());
        assert_eq!(pasted(&en, "-0.75"), "Invalid coordinates: Y is missing.");
        assert_eq!(pasted(&de, "-0.75"), "Ungültige Koordinaten: Y fehlt.");
        assert_eq!(
            pasted(&de, "-0.75 0.1 abc"),
            "Ungültige Koordinaten: 'abc' ist kein gültiger Wert für Spanne."
        );
        assert_eq!(
            pasted(&de, "-0.75 0.1 -2"),
            "Ungültige Koordinaten: Spanne muss größer als null sein, nicht '-2'."
        );
        assert!(
            pasted(&en, &format!("{} 0", "z".repeat(300)))
                .chars()
                .count()
                < 120
        );

        let link = |text| link_error(&de, &decode_position_url(text).unwrap_err());
        assert_eq!(link("?x=0&span=1"), "Ungültiger Positionslink: Y fehlt.");
        assert_eq!(
            link("?x=%2"),
            "Ungültiger Positionslink: Der Link ist beschädigt oder unvollständig."
        );
        assert_eq!(
            link("?x=0&y=0&span=1&formula=user&expr="),
            "Ungültiger Positionslink: Die Formel ist leer."
        );
    }
}
