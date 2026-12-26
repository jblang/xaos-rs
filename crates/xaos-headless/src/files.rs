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

use std::path::{Path, PathBuf};
use xaos_core::nav::SessionState;
use xaos_core::scene::{is_position, SceneFile, SceneMeta};
use xaos_core::xaos_files::{self, Content, Neighbors, NoNeighbors};

/// Extensions offered in file dialogs. `.xaos` files hold a position or a script, and `.xpf` and
/// `.xaf` files come from the original XaoS.
#[cfg(feature = "export")]
pub const OPEN_EXTENSIONS: &[&str] = &["xaos", "js", "json", "png", "xpf", "xaf"];
#[cfg(not(feature = "export"))]
pub const OPEN_EXTENSIONS: &[&str] = &["xaos", "js", "json", "xpf", "xaf"];

/// Extensions of files that can hold a script.
pub const SCRIPT_EXTENSIONS: &[&str] = &["xaos", "js", "xaf"];

const PNG_SIGNATURE: &[u8] = b"\x89PNG\r\n\x1a\n";

/// What a file contained.
#[derive(Clone, Debug)]
pub enum FractalFile {
    Position(Box<SceneFile>),
    Script(String),
}

/// An opened file, and the parts of it that couldn't be used.
#[derive(Clone, Debug)]
pub struct Opened<T = FractalFile> {
    pub content: T,
    pub warnings: Vec<String>,
}

impl<T> Opened<T> {
    /// Prints the warnings, for commands without a window.
    pub fn print_warnings(self) -> T {
        for warning in &self.warnings {
            eprintln!("warning: {warning}");
        }
        self.content
    }
}

impl From<FractalFile> for Opened {
    fn from(content: FractalFile) -> Self {
        Self {
            content,
            warnings: Vec::new(),
        }
    }
}

/// The folder of an opened XaoS animation.
struct Folder(PathBuf);

impl Neighbors for Folder {
    fn include(&mut self, name: &str) -> Result<Vec<u8>, String> {
        std::fs::read(self.0.join(name)).map_err(|e| e.to_string())
    }

    /// XaoS keeps its catalogs in a folder next to the tutorials.
    fn catalog(&mut self) -> Option<Vec<u8>> {
        ["", "catalogs", "../catalogs"].iter().find_map(|folder| {
            let folder = self.0.join(folder);
            ["en.cat", "english.cat"]
                .iter()
                .find_map(|name| std::fs::read(folder.join(name)).ok())
        })
    }
}

impl FractalFile {
    /// Reads a file from disk. Settings that a position leaves out keep their value from `base`.
    pub fn open(path: &Path, base: &SessionState) -> Result<Opened, String> {
        let bytes =
            std::fs::read(path).map_err(|e| format!("Can't read '{}': {e}", path.display()))?;
        let name = path.file_name().unwrap_or_default().to_string_lossy();
        let mut folder = Folder(path.parent().unwrap_or(Path::new("")).to_path_buf());
        Self::read(bytes, &name, base, &mut folder)
            .map_err(|e| format!("'{}': {e}", path.display()))
    }

    /// Reads a file that arrived without its folder.
    pub fn from_bytes(bytes: Vec<u8>, name: &str, base: &SessionState) -> Result<Opened, String> {
        Self::read(bytes, name, base, &mut NoNeighbors)
    }

    fn read(
        bytes: Vec<u8>,
        name: &str,
        base: &SessionState,
        neighbors: &mut dyn Neighbors,
    ) -> Result<Opened, String> {
        if bytes.starts_with(PNG_SIGNATURE) {
            #[cfg(feature = "export")]
            {
                use crate::export::png_io::{read_scene, Embedded};
                return match read_scene(std::io::Cursor::new(bytes))? {
                    Embedded::Json(json) => SceneFile::from_json_over(&json, base)
                        .map(|scene| Self::Position(Box::new(scene)).into()),
                    // An image has no business reading the files next to it.
                    Embedded::Xaos(text) => {
                        Self::import(text.as_bytes(), name, base, &mut NoNeighbors)
                    }
                };
            }
            #[cfg(not(feature = "export"))]
            return Err("This build can't read scenes from PNG images".into());
        }
        if xaos_files::is_xaos_file(&bytes) {
            return Self::import(&bytes, name, base, neighbors);
        }
        let text = String::from_utf8(bytes)
            .map_err(|_| "This isn't a XaoS position or script".to_string())?;
        if text.trim().is_empty() {
            Err("The file is empty".into())
        } else if is_position(&text) {
            SceneFile::from_json_over(&text, base)
                .map(|scene| Self::Position(Box::new(scene)).into())
        } else {
            Ok(Self::Script(text).into())
        }
    }

    fn import(
        bytes: &[u8],
        name: &str,
        base: &SessionState,
        neighbors: &mut dyn Neighbors,
    ) -> Result<Opened, String> {
        let imported = xaos_files::import(bytes, name, neighbors)
            .map_err(|e| format!("Can't import this XaoS file: {e}"))?;
        Ok(Opened {
            content: match imported.content {
                Content::Position(state) => {
                    // These aren't part of a position, so they stay as the user has them.
                    let state = SessionState {
                        navigation: base.navigation,
                        julia_explorer_mode: base.julia_explorer_mode,
                        orbit_inspector_enabled: base.orbit_inspector_enabled,
                        ..*state
                    };
                    Self::Position(Box::new(SceneFile::from_session_state(
                        state,
                        SceneMeta::default(),
                    )))
                }
                Content::Script(source) => Self::Script(source),
            },
            warnings: imported.warnings,
        })
    }

    /// Opens a position with the settings of a new session as its base, and refuses scripts.
    pub fn open_position(path: &Path) -> Result<Opened<SceneFile>, String> {
        let Opened { content, warnings } = Self::open(path, &SessionState::default())?;
        match content {
            Self::Position(scene) => Ok(Opened {
                content: *scene,
                warnings,
            }),
            Self::Script(_) => Err(format!(
                "'{}' is a script, not a position. To render it, use render-anim --script",
                path.display()
            )),
        }
    }

    /// Opens a script, and refuses positions.
    pub fn open_script(path: &Path) -> Result<Opened<String>, String> {
        let Opened { content, warnings } = Self::open(path, &SessionState::default())?;
        match content {
            Self::Script(content) => Ok(Opened { content, warnings }),
            Self::Position(_) => Err(format!(
                "'{}' is a position, not a script. To render it, use render-image --scene",
                path.display()
            )),
        }
    }

    /// The text of a `.xaos` file with this content.
    pub fn to_text(&self) -> String {
        match self {
            Self::Position(scene) => scene.to_json(),
            Self::Script(source) => source.clone(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use xaos_core::scene::SceneMeta;

    fn open(bytes: &[u8]) -> Result<FractalFile, String> {
        FractalFile::from_bytes(bytes.to_vec(), "test", &SessionState::default())
            .map(|opened| opened.content)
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

    #[test]
    fn xaos_files_open_as_positions_or_scripts() {
        let Ok(FractalFile::Position(scene)) = open(b"(initstate)\n(formula 'octo)\n") else {
            panic!("not a position");
        };
        assert_eq!(scene.state.formula.meta().shortname, "octo");
        assert!(matches!(
            open(b"; XaoS\n(view 0 0 1 1)\n(usleep 9)\n(maxiter 9)"),
            Ok(FractalFile::Script(_))
        ));
        let error = open(b"(formula 'mandel").unwrap_err();
        assert!(error.contains("Can't import"), "{error}");
        // Without its folder, the rest of an animation still opens.
        let opened = FractalFile::from_bytes(
            b"(load \"head.xhf\") (text \"a\") (textsleep)".to_vec(),
            "a.xaf",
            &SessionState::default(),
        )
        .unwrap();
        assert!(matches!(opened.content, FractalFile::Script(_)));
        assert!(opened.warnings[0].contains("head.xhf"));
    }

    #[test]
    fn animations_find_files_and_messages_in_their_folder() {
        let root = std::env::temp_dir().join(format!("xaos-import-{}", std::process::id()));
        let folder = root.join("tutorial");
        std::fs::create_dir_all(&folder).unwrap();
        std::fs::create_dir_all(root.join("catalogs")).unwrap();
        std::fs::write(folder.join("head.xhf"), "(message \"hello\")").unwrap();
        std::fs::write(folder.join("a.xaf"), "(load \"head.xhf\") (textsleep)").unwrap();
        std::fs::write(root.join("catalogs/en.cat"), "hello \"Good day\"").unwrap();
        let opened = FractalFile::open_script(&folder.join("a.xaf"));
        std::fs::remove_dir_all(&root).unwrap();
        let opened = opened.unwrap();
        assert!(opened.content.contains("Good day"), "{}", opened.content);
        assert!(opened.warnings.is_empty());
    }

    #[test]
    fn xaos_positions_keep_the_users_preferences() {
        let mut base = SessionState::default();
        base.navigation.fixed_step_zoom = !base.navigation.fixed_step_zoom;
        base.orbit_inspector_enabled = true;
        let opened =
            FractalFile::from_bytes(b"(initstate)\n(maxiter 300)\n".to_vec(), "a.xpf", &base)
                .unwrap();
        let FractalFile::Position(scene) = opened.content else {
            panic!("expected a position");
        };
        assert_eq!(scene.state.navigation, base.navigation);
        assert!(scene.state.orbit_inspector_enabled);
        assert_eq!(scene.state.calculation.manual_max_iterations, Some(300));
    }
}
