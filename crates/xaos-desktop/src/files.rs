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

//! Opens fractal files. The contents decide how a file opens, never its name.

use std::path::Path;
use xaos_core::nav::SessionState;
use xaos_core::scene::{is_position, SceneFile};

/// Extensions offered in file dialogs. `.xaos` files hold a position or a script.
#[cfg(feature = "export")]
pub const OPEN_EXTENSIONS: &[&str] = &["xaos", "js", "json", "png"];
#[cfg(not(feature = "export"))]
pub const OPEN_EXTENSIONS: &[&str] = &["xaos", "js", "json"];

const PNG_SIGNATURE: &[u8] = b"\x89PNG\r\n\x1a\n";

/// What a file contained.
#[derive(Clone, Debug)]
pub enum FractalFile {
    Position(Box<SceneFile>),
    Script(String),
}

impl FractalFile {
    /// Reads a file from disk. Settings that a position leaves out keep their value from `base`.
    pub fn open(path: &Path, base: &SessionState) -> Result<Self, String> {
        let bytes =
            std::fs::read(path).map_err(|e| format!("Can't read '{}': {e}", path.display()))?;
        Self::from_bytes(bytes, base).map_err(|e| format!("'{}': {e}", path.display()))
    }

    pub fn from_bytes(bytes: Vec<u8>, base: &SessionState) -> Result<Self, String> {
        if bytes.starts_with(PNG_SIGNATURE) {
            #[cfg(feature = "export")]
            return crate::export::png_io::read_scene(std::io::Cursor::new(bytes), base)
                .map(|scene| Self::Position(Box::new(scene)));
            #[cfg(not(feature = "export"))]
            return Err("This build can't read scenes from PNG images".into());
        }
        let text = String::from_utf8(bytes)
            .map_err(|_| "This isn't a XaoS position or script".to_string())?;
        if text.trim().is_empty() {
            Err("The file is empty".into())
        } else if is_position(&text) {
            SceneFile::from_json_over(&text, base).map(|scene| Self::Position(Box::new(scene)))
        } else {
            Ok(Self::Script(text))
        }
    }

    /// Opens a position with the settings of a new session as its base, and refuses scripts.
    pub fn open_position(path: &Path) -> Result<SceneFile, String> {
        match Self::open(path, &SessionState::default())? {
            Self::Position(scene) => Ok(*scene),
            Self::Script(_) => Err(format!(
                "'{}' is a script, not a position. To render it, use render-anim --script",
                path.display()
            )),
        }
    }

    /// Opens a script, and refuses positions.
    pub fn open_script(path: &Path) -> Result<String, String> {
        match Self::open(path, &SessionState::default())? {
            Self::Script(source) => Ok(source),
            Self::Position(_) => Err(format!(
                "'{}' is a position, not a script. To render it, use render-image --scene",
                path.display()
            )),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use xaos_core::scene::SceneMeta;

    fn open(bytes: &[u8]) -> Result<FractalFile, String> {
        FractalFile::from_bytes(bytes.to_vec(), &SessionState::default())
    }

    #[test]
    fn contents_decide_what_a_file_is() {
        let position =
            SceneFile::from_session_state(SessionState::default(), SceneMeta::default()).to_json();
        for text in [
            position.clone(),
            format!("\u{feff}{position}"),
            format!(" \n\t{position}"),
        ] {
            assert!(matches!(
                open(text.as_bytes()),
                Ok(FractalFile::Position(_))
            ));
        }
        for text in [
            "xaos.reset();",
            "// {\"version\": 1}\n",
            "{ let a = 1; }",
            "await sleep(1)",
        ] {
            assert!(
                matches!(open(text.as_bytes()), Ok(FractalFile::Script(_))),
                "{text}"
            );
        }
    }

    #[test]
    fn damaged_files_explain_the_problem_and_never_run_as_scripts() {
        for (bytes, expected) in [
            (&b""[..], "empty"),
            (b" \n", "empty"),
            (b"{\"version\": 1, \"view\": {", "valid scene"),
            (b"{\"view\": {}}", "version"),
            (b"{\"schema_version\": 1}", "no longer supported"),
            (b"{\"version\": 2}", "version 2"),
            (b"\xff\xfe\x00", "position or script"),
        ] {
            let error = open(bytes).unwrap_err();
            assert!(error.contains(expected), "{error}");
        }
    }
}
