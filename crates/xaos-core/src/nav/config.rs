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

//! Pure-`std` persistent TOML user configuration and curated starter bookmarks.

use std::fs;
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};

use crate::bigfixed::BigFixed;
use crate::viewport::Viewport;

use super::position_url::encode_position_url;
use super::SessionState;

/// Saved fractal location bookmark backed by a full-precision position URL.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Bookmark {
    pub name: String,
    pub url: String,
    pub formula_label: String,
    pub zoom_label: String,
}

/// Persistent studio user configuration stored at [`default_config_path`].
#[derive(Clone, Debug, PartialEq)]
pub struct UserConfig {
    pub left_drag_pan: bool,
    pub fixed_step_zoom: bool,
    pub fixed_step_factor: f64,
    pub autopilot_speed: f64,
    pub theme: String,
    pub locale: String,
    pub show_hud: bool,
    pub show_grid: bool,
    pub hide_messages: bool,
    pub bookmarks: Vec<Bookmark>,
}

impl Default for UserConfig {
    fn default() -> Self {
        Self {
            left_drag_pan: false,
            fixed_step_zoom: false,
            fixed_step_factor: 0.96,
            autopilot_speed: 0.96,
            theme: "dark".to_string(),
            locale: String::new(),
            show_hud: true,
            show_grid: false,
            hide_messages: false,
            bookmarks: Self::default_bookmarks(),
        }
    }
}

fn make_starter_bookmark(name: &str, x_s: &str, y_s: &str, span: f64) -> Bookmark {
    let frac = BigFixed::required_frac_limbs_for_decimal(x_s)
        .max(BigFixed::required_frac_limbs_for_decimal(y_s))
        .max(BigFixed::required_frac_limbs(span));
    let state = SessionState {
        viewport: Viewport {
            center_x: BigFixed::from_decimal_str(x_s, frac)
                .unwrap_or_else(|_| BigFixed::zero(frac)),
            center_y: BigFixed::from_decimal_str(y_s, frac)
                .unwrap_or_else(|_| BigFixed::zero(frac)),
            span_x: span,
            span_y: span,
        },
        ..SessionState::default()
    };
    let zoom = state.viewport.zoom_factor();
    let zoom_label = if zoom < 1000.0 {
        format!("{zoom:.1}×")
    } else {
        format!("{zoom:.2e}×")
    };
    Bookmark {
        name: name.to_string(),
        url: encode_position_url(&state),
        formula_label: "Mandelbrot".to_string(),
        zoom_label,
    }
}

impl UserConfig {
    /// Returns four curated starter bookmarks encoded as exact position URLs.
    pub fn default_bookmarks() -> Vec<Bookmark> {
        vec![
            make_starter_bookmark(
                "Seahorse Valley",
                "-0.7436438870371587",
                "0.1318259042053120",
                1e-4,
            ),
            make_starter_bookmark(
                "Elephant Valley",
                "0.281717921930775",
                "0.5771052841488505",
                1e-3,
            ),
            make_starter_bookmark("Triple Spiral", "-0.088", "0.654", 5e-2),
            make_starter_bookmark(
                "Period-3 Needle (1e-40)",
                "-1.7499984109937408174900248316242839345282217233580853",
                "0.0",
                1e-40,
            ),
        ]
    }

    /// Resolves the platform-standard path for `config.toml`.
    pub fn default_path() -> Option<PathBuf> {
        default_config_path()
    }

    /// Serializes this configuration to clean TOML.
    pub fn to_toml(&self) -> String {
        let mut out = String::new();
        out.push_str("[navigation]\n");
        out.push_str(&format!("left_drag_pan = {}\n", self.left_drag_pan));
        out.push_str(&format!("fixed_step_zoom = {}\n", self.fixed_step_zoom));
        let safe_step = if self.fixed_step_factor.is_finite() {
            self.fixed_step_factor
        } else {
            0.9
        }
        .clamp(0.5, 0.995);
        let safe_ap = if self.autopilot_speed.is_finite() {
            self.autopilot_speed
        } else {
            0.975
        }
        .clamp(0.75, 0.995);
        out.push_str(&format!("fixed_step_factor = {:.6}\n", safe_step));
        out.push_str(&format!("autopilot_speed = {:.6}\n", safe_ap));

        out.push_str("\n[ui]\n");
        out.push_str(&format!("theme = \"{}\"\n", escape_toml(&self.theme)));
        out.push_str(&format!("locale = \"{}\"\n", escape_toml(&self.locale)));
        out.push_str(&format!("show_hud = {}\n", self.show_hud));
        out.push_str(&format!("show_grid = {}\n", self.show_grid));
        out.push_str(&format!("hide_messages = {}\n", self.hide_messages));

        if self.bookmarks.is_empty() {
            out.push_str("\nbookmarks = []\n");
        } else {
            for bm in &self.bookmarks {
                out.push_str("\n[[bookmarks]]\n");
                out.push_str(&format!("name = \"{}\"\n", escape_toml(&bm.name)));
                out.push_str(&format!("url = \"{}\"\n", escape_toml(&bm.url)));
                out.push_str(&format!(
                    "formula_label = \"{}\"\n",
                    escape_toml(&bm.formula_label)
                ));
                out.push_str(&format!(
                    "zoom_label = \"{}\"\n",
                    escape_toml(&bm.zoom_label)
                ));
            }
        }
        out
    }

    /// Parses a TOML configuration written by [`Self::to_toml`].
    pub fn from_toml(text: &str) -> Result<Self, String> {
        let mut cfg = Self::default();
        let mut saw_bookmarks = false;
        let mut section = String::new();
        let mut current_bm: Option<Bookmark> = None;

        for (lineno, raw_line) in text.lines().enumerate() {
            let line = strip_toml_comment(raw_line).trim();
            if line.is_empty() {
                continue;
            }
            if line == "[[bookmarks]]" {
                if let Some(bm) = current_bm.take() {
                    if !bm.name.is_empty() && !bm.url.is_empty() {
                        cfg.bookmarks.push(bm);
                    }
                }
                if !saw_bookmarks {
                    cfg.bookmarks.clear();
                    saw_bookmarks = true;
                }
                current_bm = Some(Bookmark {
                    name: String::new(),
                    url: String::new(),
                    formula_label: String::new(),
                    zoom_label: String::new(),
                });
                section = "bookmarks".to_string();
                continue;
            }
            if line.starts_with('[') && line.ends_with(']') {
                if let Some(bm) = current_bm.take() {
                    if !bm.name.is_empty() && !bm.url.is_empty() {
                        cfg.bookmarks.push(bm);
                    }
                }
                section = line[1..line.len() - 1].trim().to_ascii_lowercase();
                continue;
            }

            let Some((raw_k, raw_v)) = line.split_once('=') else {
                return Err(format!("line {}: expected key = value", lineno + 1));
            };
            let key = raw_k.trim();
            let val = raw_v.trim();
            match section.as_str() {
                "" => {
                    if key == "bookmarks" && val.replace(' ', "") == "[]" {
                        cfg.bookmarks.clear();
                        saw_bookmarks = true;
                    }
                }
                "navigation" => match key {
                    "left_drag_pan" => cfg.left_drag_pan = parse_bool(val, lineno)?,
                    "fixed_step_zoom" => cfg.fixed_step_zoom = parse_bool(val, lineno)?,
                    "fixed_step_factor" => {
                        let f = parse_f64(val, lineno)?;
                        cfg.fixed_step_factor = f.clamp(0.5, 0.995);
                    }
                    "autopilot_speed" => {
                        let f = parse_f64(val, lineno)?;
                        cfg.autopilot_speed = f.clamp(0.75, 0.995);
                    }
                    _ => {}
                },
                "ui" => match key {
                    "theme" => cfg.theme = parse_string(val, lineno)?,
                    "locale" => cfg.locale = parse_string(val, lineno)?,
                    "show_hud" => cfg.show_hud = parse_bool(val, lineno)?,
                    "show_grid" => cfg.show_grid = parse_bool(val, lineno)?,
                    "hide_messages" => cfg.hide_messages = parse_bool(val, lineno)?,
                    "bookmarks" if val.replace(' ', "") == "[]" => {
                        cfg.bookmarks.clear();
                        saw_bookmarks = true;
                    }
                    _ => {}
                },
                "bookmarks" => {
                    if let Some(bm) = current_bm.as_mut() {
                        match key {
                            "name" => bm.name = parse_string(val, lineno)?,
                            "url" => bm.url = parse_string(val, lineno)?,
                            "formula_label" => bm.formula_label = parse_string(val, lineno)?,
                            "zoom_label" => bm.zoom_label = parse_string(val, lineno)?,
                            _ => {}
                        }
                    }
                }
                _ => {}
            }
        }

        if let Some(bm) = current_bm.take() {
            if !bm.name.is_empty() && !bm.url.is_empty() {
                cfg.bookmarks.push(bm);
            }
        }

        Ok(cfg)
    }

    pub fn load_from_path(path: &Path) -> Result<Self, String> {
        let text = fs::read_to_string(path).map_err(|e| format!("failed to read config: {e}"))?;
        Self::from_toml(&text)
    }

    /// Loads `path`, returning defaults plus the reason when an existing file is unusable.
    /// A missing file is normal and carries no error.
    pub fn load_or_default(path: &Path) -> (Self, Option<String>) {
        match fs::read_to_string(path) {
            Ok(text) => match Self::from_toml(&text) {
                Ok(cfg) => (cfg, None),
                Err(e) => (Self::default(), Some(e)),
            },
            Err(e) if e.kind() == ErrorKind::NotFound => (Self::default(), None),
            Err(e) => (
                Self::default(),
                Some(format!("failed to read config '{}': {e}", path.display())),
            ),
        }
    }

    /// Atomically replaces `path`, first copying an existing file that does not parse to an
    /// unused `<name>.invalid[-N]` sibling so falling back to defaults never destroys user data.
    pub fn save_to_path(&self, path: &Path) -> Result<(), String> {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).map_err(|e| {
                    format!("failed to create config dir '{}': {e}", parent.display())
                })?;
            }
        }
        // Renaming over a symlink would replace the link, so write beside its target.
        let target = fs::canonicalize(path).unwrap_or_else(|_| path.to_path_buf());
        match fs::read(&target) {
            Ok(old) => {
                let valid = std::str::from_utf8(&old).is_ok_and(|t| Self::from_toml(t).is_ok());
                if !valid {
                    back_up_invalid(&target, &old).map_err(|e| {
                        format!("failed to back up config '{}': {e}", target.display())
                    })?;
                }
            }
            Err(e) if e.kind() == ErrorKind::NotFound => {}
            Err(e) => {
                return Err(format!(
                    "refusing to replace unreadable config '{}': {e}",
                    target.display()
                ));
            }
        }
        write_atomically(&target, self.to_toml().as_bytes())
            .map_err(|e| format!("failed to write config '{}': {e}", target.display()))
    }

    /// Loads config from [`default_config_path`], gracefully falling back to defaults.
    pub fn load_default() -> Self {
        Self::load_default_with_error().0
    }

    /// Like [`Self::load_default`], but also reports why an existing file was ignored.
    pub fn load_default_with_error() -> (Self, Option<String>) {
        match default_config_path() {
            Some(path) => Self::load_or_default(&path),
            None => (Self::default(), None),
        }
    }

    /// Saves config to [`default_config_path`].
    pub fn save_default(&self) -> Result<PathBuf, String> {
        let path = default_config_path()
            .ok_or_else(|| "could not determine OS configuration directory".to_string())?;
        self.save_to_path(&path)?;
        Ok(path)
    }
}

fn with_name_suffix(path: &Path, suffix: &str) -> PathBuf {
    let mut name = path.file_name().unwrap_or_default().to_os_string();
    name.push(suffix);
    path.with_file_name(name)
}

fn back_up_invalid(path: &Path, contents: &[u8]) -> std::io::Result<()> {
    let mut attempt = 0u32;
    loop {
        let backup = if attempt == 0 {
            with_name_suffix(path, ".invalid")
        } else {
            with_name_suffix(path, &format!(".invalid-{attempt}"))
        };
        match fs::OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&backup)
        {
            Ok(mut file) => {
                file.write_all(contents)?;
                return file.sync_all();
            }
            Err(e) if e.kind() == ErrorKind::AlreadyExists => attempt += 1,
            Err(e) => return Err(e),
        }
    }
}

fn write_atomically(path: &Path, contents: &[u8]) -> std::io::Result<()> {
    let tmp = with_name_suffix(path, &format!(".{}.tmp", std::process::id()));
    let result = (|| {
        {
            // Close the handle before renaming, as Windows requires.
            let mut file = fs::File::create(&tmp)?;
            if let Ok(meta) = fs::metadata(path) {
                file.set_permissions(meta.permissions())?;
            }
            file.write_all(contents)?;
            file.sync_all()?;
        }
        fs::rename(&tmp, path)
    })();
    if result.is_err() {
        let _ = fs::remove_file(&tmp);
    }
    result
}

/// Resolves the platform-standard path for `xaos-rs/config.toml`.
pub fn default_config_path() -> Option<PathBuf> {
    #[cfg(target_os = "macos")]
    {
        let home = std::env::var_os("HOME")?;
        Some(
            PathBuf::from(home)
                .join("Library")
                .join("Application Support")
                .join("xaos-rs")
                .join("config.toml"),
        )
    }
    #[cfg(target_os = "windows")]
    {
        let appdata = std::env::var_os("APPDATA")?;
        Some(PathBuf::from(appdata).join("xaos-rs").join("config.toml"))
    }
    #[cfg(not(any(target_os = "macos", target_os = "windows")))]
    {
        if let Some(xdg) = std::env::var_os("XDG_CONFIG_HOME") {
            Some(PathBuf::from(xdg).join("xaos-rs").join("config.toml"))
        } else {
            let home = std::env::var_os("HOME")?;
            Some(
                PathBuf::from(home)
                    .join(".config")
                    .join("xaos-rs")
                    .join("config.toml"),
            )
        }
    }
}

fn escape_toml(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for c in s.chars() {
        match c {
            '\\' => out.push_str("\\\\"),
            '"' => out.push_str("\\\""),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if (c as u32) < 0x20 || (c as u32) == 0x7F => {
                out.push_str(&format!("\\u{:04x}", c as u32));
            }
            other => out.push(other),
        }
    }
    out
}

fn strip_toml_comment(line: &str) -> &str {
    let mut in_quotes = false;
    let mut escaped = false;
    for (idx, c) in line.char_indices() {
        if in_quotes {
            if escaped {
                escaped = false;
            } else if c == '\\' {
                escaped = true;
            } else if c == '"' {
                in_quotes = false;
            }
        } else if c == '"' {
            in_quotes = true;
        } else if c == '#' {
            return &line[..idx];
        }
    }
    line
}

fn parse_bool(val: &str, lineno: usize) -> Result<bool, String> {
    match val {
        "true" => Ok(true),
        "false" => Ok(false),
        _ => Err(format!("line {}: expected bool, got '{val}'", lineno + 1)),
    }
}

fn parse_f64(val: &str, lineno: usize) -> Result<f64, String> {
    let f = val
        .parse::<f64>()
        .map_err(|_| format!("line {}: expected number, got '{val}'", lineno + 1))?;
    if !f.is_finite() {
        return Err(format!("line {}: non-finite number '{val}'", lineno + 1));
    }
    Ok(f)
}

fn parse_string(val: &str, lineno: usize) -> Result<String, String> {
    let inner = val
        .strip_prefix('"')
        .and_then(|s| s.strip_suffix('"'))
        .ok_or_else(|| format!("line {}: expected quoted string, got '{val}'", lineno + 1))?;
    let mut out = String::with_capacity(inner.len());
    let mut chars = inner.chars();
    while let Some(c) = chars.next() {
        if c == '\\' {
            match chars.next() {
                Some('\\') => out.push('\\'),
                Some('"') => out.push('"'),
                Some('n') => out.push('\n'),
                Some('r') => out.push('\r'),
                Some('t') => out.push('\t'),
                Some('b') => out.push('\u{0008}'),
                Some('f') => out.push('\u{000C}'),
                Some('u') => {
                    let mut hex = String::with_capacity(4);
                    for _ in 0..4 {
                        match chars.next() {
                            Some(h) => hex.push(h),
                            None => {
                                return Err(format!("line {}: truncated \\u escape", lineno + 1));
                            }
                        }
                    }
                    let code = u32::from_str_radix(&hex, 16).map_err(|_| {
                        format!("line {}: invalid \\u escape '\\u{hex}'", lineno + 1)
                    })?;
                    let ch = char::from_u32(code).ok_or_else(|| {
                        format!("line {}: invalid unicode scalar U+{code:04X}", lineno + 1)
                    })?;
                    out.push(ch);
                }
                Some(other) => out.push(other),
                None => return Err(format!("line {}: trailing backslash", lineno + 1)),
            }
        } else {
            out.push(c);
        }
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn user_config_round_trips_toml_with_escaped_bookmarks() {
        let mut cfg = UserConfig {
            left_drag_pan: true,
            fixed_step_zoom: true,
            fixed_step_factor: 0.92,
            autopilot_speed: 0.94,
            theme: "light".to_string(),
            locale: "ja".to_string(),
            show_hud: false,
            show_grid: true,
            hide_messages: true,
            ..UserConfig::default()
        };
        cfg.bookmarks.push(Bookmark {
            name: "Quote \"Test\" \\ Spot".to_string(),
            url: "https://xaos.app/?x=-0.75&y=0.0&span=2.0".to_string(),
            formula_label: "Mandelbrot".to_string(),
            zoom_label: "1.3×".to_string(),
        });

        let toml = cfg.to_toml();
        let decoded = UserConfig::from_toml(&toml).expect("round-trips TOML");
        assert_eq!(decoded, cfg);
    }

    #[test]
    fn user_config_save_and_load_temp_file_and_handle_malformed() {
        let tmp =
            std::env::temp_dir().join(format!("xaos_rs_config_test_{}.toml", std::process::id()));
        let cfg = UserConfig::default();
        cfg.save_to_path(&tmp).expect("saves temp config");
        let loaded = UserConfig::load_from_path(&tmp).expect("loads temp config");
        assert_eq!(loaded.bookmarks.len(), 4);
        assert_eq!(loaded.theme, "dark");

        fs::write(&tmp, "not valid toml line without equals").unwrap();
        assert!(UserConfig::load_from_path(&tmp).is_err());
        let _ = fs::remove_file(&tmp);
    }

    /// Fresh directory per test, removed on drop.
    struct TempDir(PathBuf);

    impl TempDir {
        fn new(name: &str) -> Self {
            let dir =
                std::env::temp_dir().join(format!("xaos_rs_config_{name}_{}", std::process::id()));
            let _ = fs::remove_dir_all(&dir);
            fs::create_dir_all(&dir).unwrap();
            Self(dir)
        }

        fn file_names(&self) -> Vec<String> {
            let mut names: Vec<String> = fs::read_dir(&self.0)
                .unwrap()
                .map(|e| e.unwrap().file_name().into_string().unwrap())
                .collect();
            names.sort();
            names
        }
    }

    impl Drop for TempDir {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    #[test]
    fn saving_over_an_invalid_config_keeps_every_original_as_a_backup() {
        let dir = TempDir::new("invalid");
        let path = dir.0.join("config.toml");
        assert_eq!(
            UserConfig::load_or_default(&path),
            (UserConfig::default(), None)
        );

        let mut mine = UserConfig::default();
        mine.bookmarks[0].name = "Irreplaceable".to_string();
        let broken = mine.to_toml().replace("show_hud = true", "show_hud = yes");
        fs::write(&path, &broken).unwrap();

        let (loaded, error) = UserConfig::load_or_default(&path);
        assert_eq!(loaded, UserConfig::default());
        assert!(error.unwrap().contains("expected bool"));

        loaded.save_to_path(&path).unwrap();
        assert_eq!(UserConfig::load_from_path(&path).unwrap(), loaded);
        assert_eq!(
            fs::read_to_string(dir.0.join("config.toml.invalid")).unwrap(),
            broken
        );

        // A second bad file, here not even UTF-8, must not overwrite the first backup.
        fs::write(&path, b"\xff\xfe").unwrap();
        assert!(UserConfig::load_or_default(&path).1.is_some());
        loaded.save_to_path(&path).unwrap();
        assert_eq!(
            fs::read_to_string(dir.0.join("config.toml.invalid")).unwrap(),
            broken
        );
        assert_eq!(
            fs::read(dir.0.join("config.toml.invalid-1")).unwrap(),
            b"\xff\xfe"
        );

        // Replacing a valid file leaves neither another backup nor a temporary file.
        mine.save_to_path(&path).unwrap();
        assert_eq!(UserConfig::load_from_path(&path).unwrap(), mine);
        assert_eq!(
            dir.file_names(),
            [
                "config.toml",
                "config.toml.invalid",
                "config.toml.invalid-1"
            ]
        );
    }

    #[test]
    fn saving_refuses_to_replace_an_unreadable_config() {
        let dir = TempDir::new("unreadable");
        let path = dir.0.join("config.toml");
        fs::create_dir(&path).unwrap();
        assert!(UserConfig::load_or_default(&path).1.is_some());
        assert!(UserConfig::default().save_to_path(&path).is_err());
        assert_eq!(dir.file_names(), ["config.toml"]);
    }

    #[cfg(unix)]
    #[test]
    fn saving_preserves_symlinks_and_permissions() {
        use std::os::unix::fs::{symlink, PermissionsExt};
        let dir = TempDir::new("symlink");
        let real = dir.0.join("real.toml");
        let link = dir.0.join("config.toml");
        UserConfig::default().save_to_path(&real).unwrap();
        fs::set_permissions(&real, fs::Permissions::from_mode(0o600)).unwrap();
        symlink(&real, &link).unwrap();

        let cfg = UserConfig {
            theme: "light".to_string(),
            ..UserConfig::default()
        };
        cfg.save_to_path(&link).unwrap();
        assert!(fs::symlink_metadata(&link)
            .unwrap()
            .file_type()
            .is_symlink());
        assert_eq!(UserConfig::load_from_path(&real).unwrap(), cfg);
        assert_eq!(
            fs::metadata(&real).unwrap().permissions().mode() & 0o777,
            0o600
        );
    }

    #[test]
    fn phase4_empty_bookmarks_round_trip_stays_empty() {
        let mut cfg = UserConfig::default();
        cfg.bookmarks.clear();
        let toml = cfg.to_toml();
        let decoded = UserConfig::from_toml(&toml).expect("parses empty bookmarks");
        assert!(
            decoded.bookmarks.is_empty(),
            "empty bookmarks must not resurrect defaults"
        );
    }

    #[test]
    fn pass2_phase3_top_level_empty_bookmarks_and_control_char_escape() {
        let dec = UserConfig::from_toml("bookmarks = []\n").expect("top-level empty bookmarks");
        assert!(dec.bookmarks.is_empty());

        let mut cfg = UserConfig::default();
        cfg.bookmarks[0].name = "Ctrl\u{0007}End\u{007F}!".to_string();
        let toml = cfg.to_toml();
        let rt = UserConfig::from_toml(&toml).expect("control char round-trip");
        assert_eq!(rt.bookmarks[0].name, "Ctrl\u{0007}End\u{007F}!");
    }
}
