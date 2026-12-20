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

//! Native OS clipboard (`arboard`) and file dialog (`rfd`) integration.

#[cfg(feature = "gui")]
use std::path::PathBuf;

/// Copies `text` to the OS clipboard when the `clipboard` feature is enabled.
pub fn copy_to_clipboard(text: &str) -> Result<(), String> {
    #[cfg(feature = "clipboard")]
    {
        let mut clipboard =
            arboard::Clipboard::new().map_err(|e| format!("clipboard unavailable: {e}"))?;
        clipboard
            .set_text(text.to_string())
            .map_err(|e| format!("failed to copy to clipboard: {e}"))
    }
    #[cfg(not(feature = "clipboard"))]
    {
        let _ = text;
        Err("clipboard feature is disabled in this build".to_string())
    }
}

/// Reads plain text from the OS clipboard when the `clipboard` feature is enabled.
pub fn paste_from_clipboard() -> Result<String, String> {
    #[cfg(feature = "clipboard")]
    {
        let mut clipboard =
            arboard::Clipboard::new().map_err(|e| format!("clipboard unavailable: {e}"))?;
        clipboard
            .get_text()
            .map_err(|e| format!("failed to read clipboard: {e}"))
    }
    #[cfg(not(feature = "clipboard"))]
    {
        Err("clipboard feature is disabled in this build".to_string())
    }
}

/// Opens a native OS file picker dialog for fractal scenes, scripts, or palettes.
#[cfg(feature = "gui")]
pub fn open_file_dialog() -> Option<PathBuf> {
    rfd::FileDialog::new()
        .set_title("Open Fractal File")
        .add_filter("XaoS Files", &["json", "js", "toml", "pal"])
        .add_filter("JSON Scenes", &["json"])
        .add_filter("Palettes", &["toml", "pal"])
        .pick_file()
}

/// Opens a native OS save dialog for exporting recorded `.js` scripts.
#[cfg(feature = "gui")]
pub fn save_script_dialog() -> Option<PathBuf> {
    rfd::FileDialog::new()
        .set_title("Save Recorded Script")
        .set_file_name("xaos-recording.js")
        .add_filter("JavaScript", &["js"])
        .save_file()
}

/// Opens a native OS save dialog for exporting `.xaos.json` scenes or coordinate dumps.
#[cfg(feature = "gui")]
pub fn save_snapshot_dialog() -> Option<PathBuf> {
    rfd::FileDialog::new()
        .set_title("Save Fractal Scene")
        .set_file_name("xaos-scene.xaos.json")
        .add_filter("XaoS JSON Scene", &["json"])
        .add_filter("Text Coordinates", &["txt"])
        .save_file()
}
