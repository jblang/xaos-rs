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

//! Pratt parser for the XaoS formula language.
//!
//! The syntax tree is a flat list in which every node follows its operands, so later
//! stages walk it with a loop instead of recursion.

use core::ops::Range;

use super::error::{FormulaError, FormulaErrorKind};
use super::lexer::{tokenize, Token, TokenKind};
use super::math::Complex;
use super::{MAX_NESTING, MAX_SOURCE_LEN};

pub(super) type NodeId = usize;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum BinaryOp {
    Add,
    Sub,
    Mul,
    Div,
    Pow,
}

#[derive(Clone, Debug, PartialEq)]
pub(super) enum NodeKind {
    Constant(Complex),
    Name(String),
    Negate(NodeId),
    Binary(BinaryOp, NodeId, NodeId),
    Call(String, Vec<NodeId>),
}

#[derive(Clone, Debug)]
pub(super) struct Node {
    pub kind: NodeKind,
    pub span: Range<usize>,
}

/// A parsed expression. The last node is the root.
#[derive(Clone, Debug)]
pub(super) struct Ast {
    pub nodes: Vec<Node>,
}

/// Binding strengths. All operators group from the left, as in XaoS, so the right
/// operand is parsed with a strength one higher than the operator's own.
const ADDITIVE: u8 = 1;
const MULTIPLICATIVE: u8 = 3;
const POWER: u8 = 5;

struct Parser<'a> {
    text: &'a str,
    tokens: Vec<Token>,
    pos: usize,
    nodes: Vec<Node>,
    depth: usize,
}

pub(super) fn parse(text: &str) -> Result<Ast, FormulaError> {
    if text.len() > MAX_SOURCE_LEN {
        return Err(FormulaError::new(FormulaErrorKind::TooLong, 0..text.len()));
    }
    let tokens = tokenize(text)?;
    if tokens.len() == 1 {
        return Err(FormulaError::new(FormulaErrorKind::Empty, 0..text.len()));
    }
    let mut parser = Parser {
        text,
        tokens,
        pos: 0,
        nodes: Vec::new(),
        depth: 0,
    };
    parser.expression(0)?;
    match parser.kind() {
        TokenKind::End => Ok(Ast {
            nodes: parser.nodes,
        }),
        TokenKind::CloseParen => Err(parser.error(FormulaErrorKind::UnbalancedParentheses)),
        _ => Err(parser.unexpected()),
    }
}

impl Parser<'_> {
    fn kind(&self) -> TokenKind {
        self.tokens[self.pos].kind
    }

    fn span(&self) -> Range<usize> {
        self.tokens[self.pos].span.clone()
    }

    /// Moves to the next token and returns the span of the one passed over.
    fn advance(&mut self) -> Range<usize> {
        let span = self.span();
        if self.kind() != TokenKind::End {
            self.pos += 1;
        }
        span
    }

    fn error(&self, kind: FormulaErrorKind) -> FormulaError {
        FormulaError::new(kind, self.span())
    }

    fn unexpected(&self) -> FormulaError {
        match self.kind() {
            TokenKind::End => self.error(FormulaErrorKind::UnexpectedEnd),
            _ => self.error(FormulaErrorKind::UnexpectedToken(
                self.text[self.span()].to_string(),
            )),
        }
    }

    fn push(&mut self, kind: NodeKind, span: Range<usize>) -> NodeId {
        self.nodes.push(Node { kind, span });
        self.nodes.len() - 1
    }

    fn expression(&mut self, min_strength: u8) -> Result<NodeId, FormulaError> {
        self.depth += 1;
        if self.depth > MAX_NESTING {
            return Err(self.error(FormulaErrorKind::TooDeep));
        }
        let mut left = self.operand()?;
        loop {
            let (op, strength, written) = match self.kind() {
                TokenKind::Plus => (BinaryOp::Add, ADDITIVE, true),
                TokenKind::Minus => (BinaryOp::Sub, ADDITIVE, true),
                TokenKind::Star => (BinaryOp::Mul, MULTIPLICATIVE, true),
                TokenKind::Slash => (BinaryOp::Div, MULTIPLICATIVE, true),
                TokenKind::Caret => (BinaryOp::Pow, POWER, true),
                // A value right after a value is an implied multiplication.
                TokenKind::Number(_)
                | TokenKind::Name
                | TokenKind::OpenParen
                | TokenKind::OpenPair => (BinaryOp::Mul, MULTIPLICATIVE, false),
                _ => break,
            };
            if strength < min_strength {
                break;
            }
            if written {
                let first = self.kind();
                let start = self.advance().start;
                if self.kind() == first {
                    if let Some(c) = doubled(first) {
                        let span = start..self.span().end;
                        return Err(FormulaError::new(
                            FormulaErrorKind::DoubledOperator(c),
                            span,
                        ));
                    }
                }
            } else if matches!(self.kind(), TokenKind::Number(_))
                && matches!(self.tokens[self.pos - 1].kind, TokenKind::Number(_))
            {
                return Err(self.error(FormulaErrorKind::AdjacentNumbers));
            }
            let right = self.expression(strength + 1)?;
            let span = self.nodes[left].span.start..self.nodes[right].span.end;
            left = self.push(NodeKind::Binary(op, left, right), span);
        }
        self.depth -= 1;
        Ok(left)
    }

    fn operand(&mut self) -> Result<NodeId, FormulaError> {
        match self.kind() {
            TokenKind::Number(value) => {
                let span = self.advance();
                Ok(self.push(NodeKind::Constant(Complex::real(value)), span))
            }
            TokenKind::Plus | TokenKind::Minus => self.signed(),
            TokenKind::Name => self.name(),
            TokenKind::OpenPair => self.pair(),
            TokenKind::OpenParen => {
                let open = self.advance();
                let inner = self.expression(0)?;
                let close = self.close_paren(&open)?;
                // Errors about the group should underline its parentheses too.
                self.nodes[inner].span = open.start..close.end;
                Ok(inner)
            }
            _ => Err(self.unexpected()),
        }
    }

    /// A sign before an operand.
    ///
    /// XaoS makes a sign part of the number that follows, except after `+` or `-`, so
    /// `-2^2` is 4 but `1--2^2` is 5. Before anything else, a sign applies after powers,
    /// so `-z^2` is `-(z^2)`. Directly after `^` it takes only the next value.
    fn signed(&mut self) -> Result<NodeId, FormulaError> {
        let previous = self.pos.checked_sub(1).map(|p| self.tokens[p].kind);
        let negative = self.kind() == TokenKind::Minus;
        let start = self.advance().start;
        let after_sum = matches!(previous, Some(TokenKind::Plus | TokenKind::Minus));
        if let (TokenKind::Number(value), false) = (self.kind(), after_sum) {
            let end = self.advance().end;
            let value = if negative { -value } else { value };
            return Ok(self.push(NodeKind::Constant(Complex::real(value)), start..end));
        }
        let strength = if previous == Some(TokenKind::Caret) {
            POWER + 1
        } else {
            POWER
        };
        let inner = self.expression(strength)?;
        if !negative {
            return Ok(inner);
        }
        let end = self.nodes[inner].span.end;
        Ok(self.push(NodeKind::Negate(inner), start..end))
    }

    fn name(&mut self) -> Result<NodeId, FormulaError> {
        let span = self.advance();
        let name = self.text[span.clone()].to_ascii_lowercase();
        // `z(1-z)` multiplies. Any other name before a parenthesis is a function.
        if self.kind() != TokenKind::OpenParen || super::lower::is_value_name(&name) {
            return Ok(self.push(NodeKind::Name(name), span));
        }
        let open = self.advance();
        let mut arguments = Vec::new();
        if self.kind() != TokenKind::CloseParen {
            loop {
                arguments.push(self.expression(0)?);
                if self.kind() != TokenKind::Separator {
                    break;
                }
                self.advance();
            }
        }
        let close = self.close_paren(&open)?;
        Ok(self.push(NodeKind::Call(name, arguments), span.start..close.end))
    }

    fn close_paren(&mut self, open: &Range<usize>) -> Result<Range<usize>, FormulaError> {
        match self.kind() {
            TokenKind::CloseParen => Ok(self.advance()),
            TokenKind::End => Err(FormulaError::new(
                FormulaErrorKind::UnbalancedParentheses,
                open.clone(),
            )),
            _ => Err(self.unexpected()),
        }
    }

    /// `{re,im}` with constant parts.
    fn pair(&mut self) -> Result<NodeId, FormulaError> {
        let start = self.advance().start;
        let re = self.pair_number(start)?;
        if self.kind() != TokenKind::Separator {
            return Err(self.invalid_pair(start));
        }
        self.advance();
        let im = self.pair_number(start)?;
        if self.kind() != TokenKind::ClosePair {
            return Err(self.invalid_pair(start));
        }
        let end = self.advance().end;
        Ok(self.push(NodeKind::Constant(Complex::new(re, im)), start..end))
    }

    fn pair_number(&mut self, start: usize) -> Result<f64, FormulaError> {
        let sign = match self.kind() {
            TokenKind::Minus => -1.0,
            _ => 1.0,
        };
        if matches!(self.kind(), TokenKind::Minus | TokenKind::Plus) {
            self.advance();
        }
        match self.kind() {
            TokenKind::Number(value) => {
                self.advance();
                Ok(sign * value)
            }
            _ => Err(self.invalid_pair(start)),
        }
    }

    fn invalid_pair(&self, start: usize) -> FormulaError {
        FormulaError::new(FormulaErrorKind::InvalidPair, start..self.span().end)
    }
}

fn doubled(kind: TokenKind) -> Option<char> {
    match kind {
        TokenKind::Star => Some('*'),
        TokenKind::Slash => Some('/'),
        TokenKind::Caret => Some('^'),
        _ => None,
    }
}
