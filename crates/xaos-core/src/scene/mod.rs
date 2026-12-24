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

//! Position files: a [scene dictionary](dictionary) as JSON, with exact decimal coordinates down
//! to `span = 1e-250`. `.xaos` files hold either a position or a script, see [`is_position`].

pub(crate) mod dictionary;
pub mod json;

pub use json::JsonValue;

use std::fs;
use std::path::Path;

use crate::nav::SessionState;

/// Current version of the scene dictionary.
pub const SCENE_VERSION: u32 = 1;

/// Optional descriptive metadata stored inside a [`SceneFile`].
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct SceneMeta {
    pub title: Option<String>,
    pub author: Option<String>,
    pub description: Option<String>,
}

/// A scene and its description, as stored in position files and exported PNGs.
#[derive(Clone, Debug)]
pub struct SceneFile {
    pub meta: SceneMeta,
    pub state: SessionState,
}

impl SceneFile {
    pub fn from_session_state(state: SessionState, meta: SceneMeta) -> Self {
        Self { meta, state }
    }

    /// Writes every setting that affects the image, with full coordinate precision.
    pub fn to_json(&self) -> String {
        self.to_value().to_pretty_string()
    }

    pub fn to_value(&self) -> JsonValue {
        dictionary::encode(&self.state, &self.meta)
    }

    /// Reads a position file, starting from the settings of a new session.
    pub fn from_json(text: &str) -> Result<Self, String> {
        Self::from_json_over(text, &SessionState::default())
    }

    /// Reads a position file. Settings that it leaves out keep their value from `base`.
    pub fn from_json_over(text: &str, base: &SessionState) -> Result<Self, String> {
        let value = JsonValue::parse(strip_byte_order_mark(text))
            .map_err(|problem| format!("This isn't a valid scene: {problem}"))?;
        if value.get("schema_version").is_some() {
            return Err("This scene uses an old .xaos.json format that is no longer supported".into());
        }
        if value.as_object().is_some() && value.get("version").is_none() {
            return Err("This isn't a scene file: it has no \"version\"".into());
        }
        Self::from_value_over(&value, base)
    }

    /// Applies a scene dictionary, which doesn't need a version, to `base`.
    pub fn from_value_over(value: &JsonValue, base: &SessionState) -> Result<Self, String> {
        let (meta, state) = dictionary::merge(value, base)?;
        Ok(Self { meta, state })
    }
}

fn strip_byte_order_mark(text: &str) -> &str {
    text.strip_prefix('\u{feff}').unwrap_or(text)
}

/// Tells positions and scripts apart by their contents. Positions are JSON objects, so they
/// start with `{` and then a quoted name or `}`. Everything else is a script.
pub fn is_position(text: &str) -> bool {
    strip_byte_order_mark(text)
        .trim_start()
        .strip_prefix('{')
        .is_some_and(|rest| rest.trim_start().starts_with(['"', '}']))
}

/// Saves a [`SceneFile`] as JSON.
pub fn save_scene(path: &Path, scene: &SceneFile) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent)
                .map_err(|e| format!("failed to create directory '{}': {e}", parent.display()))?;
        }
    }
    fs::write(path, scene.to_json())
        .map_err(|e| format!("failed to write scene '{}': {e}", path.display()))
}

#[cfg(test)]
mod tests;
