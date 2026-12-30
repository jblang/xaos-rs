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

//! Native OS icon, clipboard (`arboard`), and file dialog (`rfd`) integration.

#[cfg(feature = "gui")]
use std::path::PathBuf;

/// Applies the application icon to the macOS Dock, where window icons are ignored.
#[cfg(all(feature = "gui", target_os = "macos"))]
pub fn set_application_icon(png_bytes: &[u8]) {
    use objc2::{AnyThread, MainThreadMarker};
    use objc2_app_kit::{NSApplication, NSImage};
    use objc2_foundation::NSData;

    let main_thread = MainThreadMarker::new().expect("application setup runs on the main thread");
    let data = NSData::with_bytes(png_bytes);
    let image = NSImage::initWithData(NSImage::alloc(), &data).expect("valid bundled icon");
    let app = NSApplication::sharedApplication(main_thread);
    // SAFETY: This is the main thread and the decoded icon is always Some.
    unsafe { app.setApplicationIconImage(Some(&image)) };
}

/// Keeps macOS from adding its items for window tabs to the menus. The program has one window, so
/// they would do nothing useful. Call this before the window is created.
#[cfg(all(feature = "gui", target_os = "macos"))]
pub fn disable_window_tabs() {
    let main_thread = objc2::MainThreadMarker::new().expect("setup runs on the main thread");
    objc2_app_kit::NSWindow::setAllowsAutomaticWindowTabbing(false, main_thread);
}

/// Copies `text` to the OS clipboard when the `clipboard` feature is enabled.
pub fn copy_to_clipboard(text: &str) -> Result<(), String> {
    #[cfg(all(feature = "clipboard", not(target_arch = "wasm32")))]
    {
        let mut clipboard =
            arboard::Clipboard::new().map_err(|e| format!("clipboard unavailable: {e}"))?;
        clipboard
            .set_text(text.to_string())
            .map_err(|e| format!("failed to copy to clipboard: {e}"))
    }
    #[cfg(not(all(feature = "clipboard", not(target_arch = "wasm32"))))]
    {
        let _ = text;
        Err("clipboard feature is disabled in this build".to_string())
    }
}

/// Reads plain text from the OS clipboard when the `clipboard` feature is enabled.
pub fn paste_from_clipboard() -> Result<String, String> {
    #[cfg(all(feature = "clipboard", not(target_arch = "wasm32")))]
    {
        let mut clipboard =
            arboard::Clipboard::new().map_err(|e| format!("clipboard unavailable: {e}"))?;
        clipboard
            .get_text()
            .map_err(|e| format!("failed to read clipboard: {e}"))
    }
    #[cfg(not(all(feature = "clipboard", not(target_arch = "wasm32"))))]
    {
        Err("clipboard feature is disabled in this build".to_string())
    }
}

/// Opens a native OS file picker dialog for fractal scenes, scripts, or palettes.
#[cfg(all(feature = "gui", not(target_arch = "wasm32")))]
pub fn open_file_dialog() -> Option<PathBuf> {
    rfd::FileDialog::new()
        .set_title("Open Fractal File")
        .add_filter(
            "XaoS Files",
            &[xaos_headless::files::OPEN_EXTENSIONS, &["toml", "pal"]].concat(),
        )
        .add_filter("Positions and Scripts", &["xaos", "js", "json"])
        .add_filter("Original XaoS Files", &["xpf", "xaf"])
        .add_filter("Exported Images", &["png"])
        .add_filter("Palettes", &["toml", "pal"])
        .pick_file()
}

/// Opens a native OS save dialog for saving recorded scripts.
#[cfg(all(feature = "gui", not(target_arch = "wasm32")))]
pub fn save_script_dialog() -> Option<PathBuf> {
    rfd::FileDialog::new()
        .set_title("Save Recorded Script")
        .set_file_name("recording.xaos")
        .add_filter("XaoS Script", &["xaos", "js"])
        .save_file()
}

/// Opens a native OS save dialog for saving positions or coordinate dumps.
#[cfg(all(feature = "gui", not(target_arch = "wasm32")))]
pub fn save_position_dialog() -> Option<PathBuf> {
    rfd::FileDialog::new()
        .set_title("Save Position")
        .set_file_name("position.xaos")
        .add_filter("XaoS Position", &["xaos", "json"])
        .add_filter("Text Coordinates", &["txt"])
        .save_file()
}

// File import remains available through egui's browser drag-and-drop support.
#[cfg(all(feature = "gui", target_arch = "wasm32"))]
pub fn open_file_dialog() -> Option<PathBuf> { None }
#[cfg(all(feature = "gui", target_arch = "wasm32"))]
pub fn save_script_dialog() -> Option<PathBuf> { None }
#[cfg(all(feature = "gui", target_arch = "wasm32"))]
pub fn save_position_dialog() -> Option<PathBuf> { None }
