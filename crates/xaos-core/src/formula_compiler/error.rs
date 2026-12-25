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

//! Structured, source-located compile errors that the interface can translate.

use core::fmt;
use core::ops::Range;

/// Which of the two expressions an error refers to.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum FormulaField {
    Formula,
    Initial,
}

/// What went wrong, without its position.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum FormulaErrorKind {
    Empty,
    TooLong,
    TooDeep,
    TooComplex,
    UnexpectedCharacter(char),
    /// The text stops where a value was expected.
    UnexpectedEnd,
    /// An operator, separator or bracket where a value was expected, or the reverse.
    UnexpectedToken(String),
    /// Two numbers with nothing but space between them.
    AdjacentNumbers,
    /// `**`, `//` or `^^`.
    DoubledOperator(char),
    UnbalancedParentheses,
    /// A `{re,im}` pair that does not hold exactly two numbers.
    InvalidPair,
    UnknownVariable {
        name: String,
        suggestion: Option<&'static str>,
    },
    UnknownFunction {
        name: String,
        suggestion: Option<&'static str>,
    },
    /// A name XaoS accepts but never implemented.
    UnsupportedFunction(String),
    /// A function name without parentheses.
    MissingArguments(String),
    WrongArgumentCount {
        name: String,
        expected: usize,
        found: usize,
    },
}

/// A compile error with the byte range it refers to.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct FormulaError {
    pub field: FormulaField,
    pub kind: FormulaErrorKind,
    pub span: Range<usize>,
}

impl FormulaError {
    pub(super) fn new(kind: FormulaErrorKind, span: Range<usize>) -> Self {
        Self {
            field: FormulaField::Formula,
            kind,
            span,
        }
    }
}

impl FormulaError {
    /// The message, with the place in `text` where the problem is when the kind of problem
    /// doesn't concern the whole text. `text` is the expression the error came from.
    pub fn describe(&self, text: &str) -> String {
        use FormulaErrorKind::*;
        let whole = matches!(
            self.kind,
            Empty | TooLong | TooDeep | TooComplex | UnbalancedParentheses
        );
        match text.get(..self.span.start) {
            Some(before) if !whole => {
                format!("{}, at character {}", self.kind, before.chars().count() + 1)
            }
            _ => self.kind.to_string(),
        }
    }
}

impl fmt::Display for FormulaErrorKind {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Empty => write!(f, "the formula is empty"),
            Self::TooLong => write!(f, "the formula is too long"),
            Self::TooDeep => write!(f, "the formula has too many nested parentheses"),
            Self::TooComplex => write!(f, "the formula is too complex"),
            Self::UnexpectedCharacter(c) => write!(f, "unexpected '{c}'"),
            Self::UnexpectedEnd => write!(f, "the formula is incomplete"),
            Self::UnexpectedToken(t) => write!(f, "unexpected '{t}'"),
            Self::AdjacentNumbers => write!(f, "an operator is missing between two numbers"),
            Self::DoubledOperator('*') => write!(f, "'**' is not an operator, use '^' for powers"),
            Self::DoubledOperator(c) => write!(f, "doubled operator '{c}{c}'"),
            Self::UnbalancedParentheses => write!(f, "unbalanced parentheses"),
            Self::InvalidPair => write!(f, "a complex number needs two numbers, as in [3;2]"),
            Self::UnknownVariable { name, suggestion } => {
                write!(f, "unknown variable '{name}'")?;
                write_suggestion(f, *suggestion)
            }
            Self::UnknownFunction { name, suggestion } => {
                write!(f, "unknown function '{name}'")?;
                write_suggestion(f, *suggestion)
            }
            Self::UnsupportedFunction(name) => write!(f, "function '{name}' is not supported"),
            Self::MissingArguments(name) => write!(f, "'{name}' needs arguments in parentheses"),
            Self::WrongArgumentCount {
                name,
                expected,
                found,
            } => write!(
                f,
                "wrong number of arguments for '{name}': {found} instead of {expected}"
            ),
        }
    }
}

fn write_suggestion(f: &mut fmt::Formatter<'_>, suggestion: Option<&str>) -> fmt::Result {
    match suggestion {
        Some(s) => write!(f, ", did you mean '{s}'?"),
        None => Ok(()),
    }
}

impl fmt::Display for FormulaError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        self.kind.fmt(f)
    }
}

impl std::error::Error for FormulaError {}
