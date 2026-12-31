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

//! What can be wrong with coordinates and position links, so that the interface can translate it.

use core::fmt;

use crate::bigfixed::BigFixed;
use crate::formula_compiler::FormulaError;
use crate::viewport::Viewport;

/// `Display` gives the English text for the command line.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum PositionError {
    Empty,
    /// The named value isn't there.
    Missing(String),
    Invalid {
        name: String,
        value: String,
    },
    /// The value must be a number above zero.
    NotPositive {
        name: String,
        value: String,
    },
    /// Text after the last value.
    Unexpected(String),
    /// A link gives this setting, but no user formula.
    OnlyForUserFormula(&'static str),
    UserFormula {
        key: &'static str,
        error: FormulaError,
        /// The English message with the place in the text.
        description: String,
    },
    /// A link with broken escapes, such as `%2`.
    DamagedLink,
}

impl PositionError {
    pub fn missing(name: &str) -> Self {
        Self::Missing(name.to_string())
    }

    pub fn invalid(name: &str, value: &str) -> Self {
        Self::Invalid {
            name: name.to_string(),
            value: value.to_string(),
        }
    }
}

impl fmt::Display for PositionError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Empty => write!(f, "there are no coordinates"),
            Self::Missing(name) => write!(f, "missing '{name}'"),
            Self::Invalid { name, value } => write!(f, "invalid {name} '{value}'"),
            Self::NotPositive { name, value } => {
                write!(f, "{name} must be positive and finite, got '{value}'")
            }
            Self::Unexpected(text) => write!(f, "unexpected '{text}'"),
            Self::OnlyForUserFormula(key) => write!(f, "'{key}' is only for formula=user"),
            Self::UserFormula {
                key, description, ..
            } => write!(f, "invalid user formula in '{key}': {description}"),
            Self::DamagedLink => write!(f, "the link is damaged"),
        }
    }
}

impl std::error::Error for PositionError {}

impl From<PositionError> for String {
    fn from(error: PositionError) -> Self {
        error.to_string()
    }
}

/// Reads two coordinates, each given by its name and text, with the digits that they and `span`
/// need.
pub fn parse_coordinates(
    first: (&str, &str),
    second: (&str, &str),
    span: Option<f64>,
) -> Result<(BigFixed, BigFixed), PositionError> {
    for (name, text) in [first, second] {
        if text.trim().is_empty() {
            return Err(PositionError::missing(name));
        }
    }
    let limbs = BigFixed::required_frac_limbs_for_decimal(first.1)
        .max(BigFixed::required_frac_limbs_for_decimal(second.1))
        .max(span.map_or(0, BigFixed::required_frac_limbs));
    let read = |(name, text)| {
        BigFixed::from_decimal_str(text, limbs).map_err(|_| PositionError::invalid(name, text))
    };
    Ok((read(first)?, read(second)?))
}

/// Reads a span and limits it to what a view can show.
pub fn parse_span(name: &str, text: &str) -> Result<f64, PositionError> {
    if text.trim().is_empty() {
        return Err(PositionError::missing(name));
    }
    let span: f64 = (text.trim().parse()).map_err(|_| PositionError::invalid(name, text))?;
    if !(span.is_finite() && span > 0.0) {
        return Err(PositionError::NotPositive {
            name: name.to_string(),
            value: text.to_string(),
        });
    }
    Ok(span.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN))
}
