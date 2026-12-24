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

//! Reads the `.xpf` positions and `.xaf` animations of the original XaoS.
//!
//! Both are lists of commands such as `(formula 'mandel)`. A file whose picture never changes
//! becomes a position, and everything else becomes a script. See [`import`].

mod commands;
mod import;
mod script;
#[cfg(test)]
mod tests;

use std::borrow::Cow;

use crate::nav::SessionState;

/// What a XaoS file contained.
#[derive(Clone, Debug)]
pub struct Imported {
    pub content: Content,
    /// Commands that were left out and why, with their line numbers.
    pub warnings: Vec<String>,
}

#[derive(Clone, Debug)]
pub enum Content {
    Position(Box<SessionState>),
    /// JavaScript for the script engine.
    Script(String),
}

/// Finds the other files that an animation uses. This crate never reads files by itself.
pub trait Neighbors {
    /// Reads a file that `(load "name")` includes. `name` never contains a folder.
    fn include(&mut self, name: &str) -> Result<Vec<u8>, String>;

    /// Reads the English message catalog that `(message key)` takes its texts from.
    fn catalog(&mut self) -> Option<Vec<u8>>;
}

/// For a file that arrives without its folder, as in a browser.
pub struct NoNeighbors;

impl Neighbors for NoNeighbors {
    fn include(&mut self, _name: &str) -> Result<Vec<u8>, String> {
        Err("files next to this one can't be read here".into())
    }

    fn catalog(&mut self) -> Option<Vec<u8>> {
        None
    }
}

/// Whether this looks like a XaoS file. Those start with a command, after any comments.
pub fn is_xaos_file(bytes: &[u8]) -> bool {
    commands::starts_with_command(&decode(bytes))
}

/// Reads a XaoS file. `name` is mentioned at the top of a script.
///
/// Commands that can't be used are left out with a warning. A file that is damaged is an error.
pub fn import(bytes: &[u8], name: &str, neighbors: &mut dyn Neighbors) -> Result<Imported, String> {
    import::run(&decode(bytes), name, neighbors)
}

/// Old files are in Latin-1, whose bytes are the first 256 Unicode characters.
fn decode(bytes: &[u8]) -> Cow<'_, str> {
    match std::str::from_utf8(bytes) {
        Ok(text) => Cow::Borrowed(text.strip_prefix('\u{feff}').unwrap_or(text)),
        Err(_) => Cow::Owned(bytes.iter().map(|&byte| byte as char).collect()),
    }
}
