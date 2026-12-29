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
// Accepts the formula language of sffe, the XaoS formula parser by Mateusz Malczak.
// The implementation is new. The original:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/sffe/sffe.cpp
// XaoS is licensed under the GNU General Public License, version 2 or later.

//! Splits formula text into tokens that remember their position.

use core::ops::Range;

use super::error::{FormulaError, FormulaErrorKind};

#[derive(Clone, Copy, Debug, PartialEq)]
pub(super) enum TokenKind {
    Number(f64),
    /// The text is the token's span, compared without regard to case.
    Name,
    Plus,
    Minus,
    Star,
    Slash,
    Caret,
    OpenParen,
    CloseParen,
    /// `{` or `[`, which start a constant pair.
    OpenPair,
    ClosePair,
    /// `,` or `;`.
    Separator,
    End,
}

#[derive(Clone, Debug)]
pub(super) struct Token {
    pub kind: TokenKind,
    pub span: Range<usize>,
}

/// Length of the number at the start of `s`: digits, a decimal point and an
/// exponent. The `e` in `2e` is left for the constant of that name.
fn number_len(s: &[u8]) -> usize {
    let digits = |from: usize| s[from..].iter().take_while(|b| b.is_ascii_digit()).count();
    let mut len = digits(0);
    if s.get(len) == Some(&b'.') {
        len += 1 + digits(len + 1);
    }
    if matches!(s.get(len), Some(b'e' | b'E')) {
        let sign = usize::from(matches!(s.get(len + 1), Some(b'+' | b'-')));
        let exponent = digits((len + 1 + sign).min(s.len()));
        if exponent > 0 {
            len += 1 + sign + exponent;
        }
    }
    len
}

/// Tokenizes `text`. The result always ends with [`TokenKind::End`].
pub(super) fn tokenize(text: &str) -> Result<Vec<Token>, FormulaError> {
    let bytes = text.as_bytes();
    let mut tokens = Vec::new();
    let mut pos = 0;
    while let Some(c) = text[pos..].chars().next() {
        if c.is_whitespace() {
            pos += c.len_utf8();
            continue;
        }
        let starts_number =
            c.is_ascii_digit() || (c == '.' && bytes.get(pos + 1).is_some_and(u8::is_ascii_digit));
        let (kind, len) = if starts_number {
            let len = number_len(&bytes[pos..]);
            let value = text[pos..pos + len].parse().map_err(|_| {
                FormulaError::new(FormulaErrorKind::UnexpectedCharacter(c), pos..pos + len)
            })?;
            (TokenKind::Number(value), len)
        } else if c.is_ascii_alphabetic() {
            let len = bytes[pos..]
                .iter()
                .take_while(|b| b.is_ascii_alphanumeric() || **b == b'_')
                .count();
            (TokenKind::Name, len)
        } else {
            let kind = match c {
                '+' => TokenKind::Plus,
                '-' => TokenKind::Minus,
                '*' => TokenKind::Star,
                '/' => TokenKind::Slash,
                '^' => TokenKind::Caret,
                '(' => TokenKind::OpenParen,
                ')' => TokenKind::CloseParen,
                '{' | '[' => TokenKind::OpenPair,
                '}' | ']' => TokenKind::ClosePair,
                ',' | ';' => TokenKind::Separator,
                _ => {
                    return Err(FormulaError::new(
                        FormulaErrorKind::UnexpectedCharacter(c),
                        pos..pos + c.len_utf8(),
                    ))
                }
            };
            (kind, 1)
        };
        tokens.push(Token {
            kind,
            span: pos..pos + len,
        });
        pos += len;
    }
    tokens.push(Token {
        kind: TokenKind::End,
        span: text.len()..text.len(),
    });
    Ok(tokens)
}
