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
// Inspired by XaoS:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/ui-hlp/play.cpp
// XaoS is licensed under the GNU General Public License, version 2 or later.

//! Splits XaoS files into commands and message catalogs into messages.

use std::collections::HashMap;

/// XaoS refuses longer words and texts.
const LONGEST_TOKEN: usize = 1024;

/// One `(name argument …)`.
#[derive(Clone, Debug, PartialEq)]
pub struct Command {
    pub name: String,
    pub arguments: Vec<String>,
    pub line: usize,
}

struct Reader<'a> {
    rest: std::iter::Peekable<std::str::Chars<'a>>,
    line: usize,
}

impl Reader<'_> {
    fn next(&mut self) -> Option<char> {
        let c = self.rest.next();
        if c == Some('\n') {
            self.line += 1;
        }
        c
    }

    /// Skips spaces, and comments that start with `comment`.
    fn skip_blank(&mut self, comment: char) {
        while let Some(&c) = self.rest.peek() {
            if c == comment {
                while self.next().is_some_and(|c| c != '\n') {}
            } else if c.is_whitespace() {
                self.next();
            } else {
                break;
            }
        }
    }

    /// Reads the text up to the closing quote. A backslash keeps the next character as it is.
    fn quoted(&mut self) -> Result<String, String> {
        let start = self.line;
        let mut text = String::new();
        loop {
            match self.next() {
                Some('"') => return Ok(text),
                Some('\r') => {}
                Some('\\') => text.extend(self.next()),
                Some(c) => text.push(c),
                None => return Err(format!("line {start}: the text has no closing quote")),
            }
        }
    }

    fn word(&mut self) -> String {
        let mut word = String::new();
        while let Some(&c) = self.rest.peek() {
            if c.is_whitespace() || matches!(c, '(' | ')' | '"' | ';') {
                break;
            }
            word.push(c);
            self.next();
        }
        word
    }

    fn argument(&mut self) -> Result<String, String> {
        let line = self.line;
        let token = if self.rest.peek() == Some(&'"') {
            self.next();
            self.quoted()?
        } else {
            let word = self.word();
            word.strip_prefix('\'').map_or(word.clone(), str::to_string)
        };
        if token.len() > LONGEST_TOKEN {
            return Err(format!("line {line}: a word or text is too long"));
        }
        Ok(token)
    }
}

/// Reads commands one after another. After an error there are no more.
pub struct Commands<'a> {
    reader: Reader<'a>,
}

impl<'a> Commands<'a> {
    pub fn new(text: &'a str) -> Self {
        Self {
            reader: Reader {
                rest: text.chars().peekable(),
                line: 1,
            },
        }
    }

    fn read(&mut self) -> Result<Option<Command>, String> {
        let reader = &mut self.reader;
        reader.skip_blank(';');
        let line = reader.line;
        match reader.next() {
            None => return Ok(None),
            Some('(') => {}
            Some(c) => return Err(format!("line {line}: expected a command, but found '{c}'")),
        }
        reader.skip_blank(';');
        let name = reader.word();
        if name.is_empty() {
            return Err(format!("line {line}: a command has no name"));
        }
        let mut arguments = Vec::new();
        loop {
            reader.skip_blank(';');
            match reader.rest.peek() {
                Some(')') => {
                    reader.next();
                    return Ok(Some(Command {
                        name,
                        arguments,
                        line,
                    }));
                }
                Some('(') => {
                    return Err(format!("line {line}: '({name}' has no closing parenthesis"));
                }
                Some(_) => arguments.push(reader.argument()?),
                None => {
                    return Err(format!(
                        "line {line}: the file ends in the middle of '({name}'"
                    ));
                }
            }
        }
    }
}

impl Iterator for Commands<'_> {
    type Item = Result<Command, String>;

    fn next(&mut self) -> Option<Self::Item> {
        let item = self.read().transpose();
        if matches!(item, Some(Err(_))) {
            self.reader.rest = "".chars().peekable();
        }
        item
    }
}

/// JavaScript can also start with a parenthesis, so the first command must be one that starts
/// real files, or have an argument that isn't valid JavaScript after a name.
pub fn starts_with_command(text: &str) -> bool {
    let mut reader = Reader {
        rest: text.chars().peekable(),
        line: 1,
    };
    reader.skip_blank(';');
    if reader.next() != Some('(') {
        return false;
    }
    let name = reader.word();
    if name.is_empty() || !name.bytes().all(|b| b.is_ascii_alphanumeric()) {
        return false;
    }
    reader.skip_blank(';');
    let next = reader.rest.peek().copied();
    match next {
        Some(')') => matches!(
            name.as_str(),
            "initstate" | "display" | "clearscreen" | "clearlines" | "textsleep" | "wait"
        ),
        Some(c) => {
            c.is_ascii_digit() || matches!(c, '\'' | '"' | '#') || {
                // `(view -1 …` but not the subtraction in `(a - b)`.
                let word = reader.word();
                word.len() > 1 && word.parse::<f64>().is_ok()
            }
        }
        None => false,
    }
}

/// Reads a message catalog: a key and a quoted text on each entry, with `#` for comments.
pub fn read_catalog(text: &str) -> HashMap<String, String> {
    let mut reader = Reader {
        rest: text.chars().peekable(),
        line: 1,
    };
    let mut messages = HashMap::new();
    loop {
        reader.skip_blank('#');
        let key = reader.word();
        reader.skip_blank('#');
        if reader.next() != Some('"') {
            return messages;
        }
        let Ok(message) = reader.quoted() else {
            return messages;
        };
        if !key.is_empty() {
            messages.insert(key, message);
        }
    }
}
