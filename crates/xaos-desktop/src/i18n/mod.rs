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

//! Fluent-based internationalization (`i18n`) loader with `en-US` fallback,
//! OS locale auto-detection, RTL awareness, and CJK/Devanagari/RTL font fallbacks.

#[cfg(feature = "i18n")]
use fluent_bundle::{concurrent::FluentBundle, FluentResource};
#[cfg(feature = "i18n")]
use unic_langid::LanguageIdentifier;

/// Metadata for a supported studio locale.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct LocaleInfo {
    pub code: &'static str,
    pub native_name: &'static str,
    pub is_rtl: bool,
}

/// All 20 locales imported from XaoS (`.ts` / `.cat`) plus `en-US`.
pub const SUPPORTED_LOCALES: &[LocaleInfo] = &[
    LocaleInfo { code: "en-US", native_name: "English", is_rtl: false },
    LocaleInfo { code: "cs", native_name: "Čeština", is_rtl: false },
    LocaleInfo { code: "de", native_name: "Deutsch", is_rtl: false },
    LocaleInfo { code: "es", native_name: "Español", is_rtl: false },
    LocaleInfo { code: "fr", native_name: "Français", is_rtl: false },
    LocaleInfo { code: "he", native_name: "עברית", is_rtl: true },
    LocaleInfo { code: "hi", native_name: "हिन्दी", is_rtl: false },
    LocaleInfo { code: "hu", native_name: "Magyar", is_rtl: false },
    LocaleInfo { code: "hy", native_name: "Հայերեն", is_rtl: false },
    LocaleInfo { code: "is", native_name: "Íslenska", is_rtl: false },
    LocaleInfo { code: "it", native_name: "Italiano", is_rtl: false },
    LocaleInfo { code: "pt", native_name: "Português", is_rtl: false },
    LocaleInfo { code: "ro", native_name: "Română", is_rtl: false },
    LocaleInfo { code: "ru", native_name: "Русский", is_rtl: false },
    LocaleInfo { code: "sk", native_name: "Slovenčina", is_rtl: false },
    LocaleInfo { code: "sr", native_name: "Српски", is_rtl: false },
    LocaleInfo { code: "sv", native_name: "Svenska", is_rtl: false },
    LocaleInfo { code: "tr", native_name: "Türkçe", is_rtl: false },
    LocaleInfo { code: "vi", native_name: "Tiếng Việt", is_rtl: false },
    LocaleInfo { code: "zh", native_name: "中文", is_rtl: false },
];

fn ftl_source_for(code: &str) -> &'static str {
    match code {
        "cs" => include_str!("../../locales/cs/main.ftl"),
        "de" => include_str!("../../locales/de/main.ftl"),
        "es" => include_str!("../../locales/es/main.ftl"),
        "fr" => include_str!("../../locales/fr/main.ftl"),
        "he" => include_str!("../../locales/he/main.ftl"),
        "hi" => include_str!("../../locales/hi/main.ftl"),
        "hu" => include_str!("../../locales/hu/main.ftl"),
        "hy" => include_str!("../../locales/hy/main.ftl"),
        "is" => include_str!("../../locales/is/main.ftl"),
        "it" => include_str!("../../locales/it/main.ftl"),
        "pt" => include_str!("../../locales/pt/main.ftl"),
        "ro" => include_str!("../../locales/ro/main.ftl"),
        "ru" => include_str!("../../locales/ru/main.ftl"),
        "sk" => include_str!("../../locales/sk/main.ftl"),
        "sr" => include_str!("../../locales/sr/main.ftl"),
        "sv" => include_str!("../../locales/sv/main.ftl"),
        "tr" => include_str!("../../locales/tr/main.ftl"),
        "vi" => include_str!("../../locales/vi/main.ftl"),
        "zh" => include_str!("../../locales/zh/main.ftl"),
        _ => include_str!("../../locales/en-US/main.ftl"),
    }
}

/// Normalizes an OS or user-supplied locale tag into one of [`SUPPORTED_LOCALES`].
pub fn normalize_locale(input: &str) -> &'static str {
    let trimmed = input.trim().replace('_', "-");
    if trimmed.is_empty() {
        return "en-US";
    }
    let lower = trimmed.to_ascii_lowercase();
    if lower == "rs" || lower.starts_with("rs-") {
        return "sr";
    }
    for info in SUPPORTED_LOCALES {
        if info.code.eq_ignore_ascii_case(&lower) {
            return info.code;
        }
    }
    let primary = lower.split('-').next().unwrap_or("en");
    if primary == "rs" {
        return "sr";
    }
    if primary == "en" {
        return "en-US";
    }
    for info in SUPPORTED_LOCALES {
        if info.code.eq_ignore_ascii_case(primary) {
            return info.code;
        }
    }
    "en-US"
}

fn info_for(code: &'static str) -> &'static LocaleInfo {
    SUPPORTED_LOCALES
        .iter()
        .find(|i| i.code == code)
        .unwrap_or(&SUPPORTED_LOCALES[0])
}

#[cfg(feature = "i18n")]
type ConcurrentBundle = FluentBundle<FluentResource>;

#[cfg(feature = "i18n")]
fn build_bundle(code: &'static str) -> ConcurrentBundle {
    let langid: LanguageIdentifier = code
        .parse()
        .unwrap_or_else(|_| "en-US".parse().expect("valid en-US langid"));
    let mut bundle = FluentBundle::new_concurrent(vec![langid]);
    bundle.set_use_isolating(false);
    let src = ftl_source_for(code);
    let (res, _parse_errors) = match FluentResource::try_new(src.to_string()) {
        Ok(r) => (r, Vec::new()),
        Err((r, errs)) => (r, errs),
    };
    let _ = bundle.add_resource(res);
    bundle
}

#[cfg(feature = "i18n")]
fn format_from_bundle(bundle: &ConcurrentBundle, key: &str) -> Option<String> {
    let msg = bundle.get_message(key)?;
    let pattern = msg.value()?;
    let mut errors = Vec::new();
    let value = bundle.format_pattern(pattern, None, &mut errors);
    Some(value.into_owned())
}

/// Runtime localizer providing active locale lookups with automatic `en-US` fallback.
pub struct Localizer {
    active_code: &'static str,
    #[cfg(feature = "i18n")]
    active_bundle: ConcurrentBundle,
    #[cfg(feature = "i18n")]
    fallback_bundle: ConcurrentBundle,
}

impl Default for Localizer {
    fn default() -> Self {
        Self::for_locale("en-US")
    }
}

impl Localizer {
    /// Detects the OS locale via `sys-locale` (falling back to `en-US`).
    pub fn detect_system() -> Self {
        #[cfg(feature = "i18n")]
        let detected = sys_locale::get_locale().unwrap_or_else(|| "en-US".to_string());
        #[cfg(not(feature = "i18n"))]
        let detected = "en-US".to_string();
        Self::for_locale(&detected)
    }

    pub fn for_locale(code: &str) -> Self {
        let active_code = normalize_locale(code);
        Self {
            active_code,
            #[cfg(feature = "i18n")]
            active_bundle: build_bundle(active_code),
            #[cfg(feature = "i18n")]
            fallback_bundle: build_bundle("en-US"),
        }
    }

    pub fn set_locale(&mut self, code: &str) {
        let next = normalize_locale(code);
        if next == self.active_code {
            return;
        }
        self.active_code = next;
        #[cfg(feature = "i18n")]
        {
            self.active_bundle = build_bundle(next);
        }
    }

    #[inline]
    pub fn active_locale(&self) -> &'static str {
        self.active_code
    }

    #[inline]
    pub fn active_info(&self) -> &'static LocaleInfo {
        info_for(self.active_code)
    }

    #[inline]
    pub fn is_rtl(&self) -> bool {
        self.active_info().is_rtl
    }

    /// Looks up `key` in the active locale, falling back to `en-US`, then `key`.
    pub fn text(&self, key: &str) -> String {
        self.text_or(key, key)
    }

    /// Looks up `key` in the active locale, falling back to `en-US`, then `fallback`.
    pub fn text_or(&self, key: &str, fallback: &str) -> String {
        #[cfg(feature = "i18n")]
        {
            if let Some(val) = format_from_bundle(&self.active_bundle, key) {
                return val;
            }
            if self.active_code != "en-US" {
                if let Some(val) = format_from_bundle(&self.fallback_bundle, key) {
                    return val;
                }
            }
        }
        fallback.to_string()
    }

    /// Returns `true` if `key` is defined in the embedded `en-US` Fluent resource.
    pub fn has_key_in_english(&self, key: &str) -> bool {
        #[cfg(feature = "i18n")]
        {
            self.fallback_bundle.get_message(key).is_some()
        }
        #[cfg(not(feature = "i18n"))]
        {
            let _ = key;
            false
        }
    }
}

/// Installs available system/local fallback fonts for CJK, Devanagari, Hebrew,
/// Armenian, Cyrillic, and Vietnamese scripts into `egui`.
#[cfg(feature = "gui")]
pub fn install_fallback_fonts(ctx: &egui::Context) -> Vec<String> {
    use std::path::Path;
    use std::sync::Arc;

    let mut fonts = egui::FontDefinitions::default();
    let mut loaded = Vec::new();

    // Ordered so fast targeted / OS Unicode fonts load first, keeping startup snappy.
    let candidates: &[(&str, &[&str])] = &[
        (
            "noto-devanagari",
            &[
                "XaoS/i18n/NotoSansDevanagari-Regular.ttf",
                "assets/fonts/NotoSansDevanagari-Regular.ttf",
                "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf",
                "/usr/share/fonts/noto/NotoSansDevanagari-Regular.ttf",
                r"C:\Windows\Fonts\Nirmala.ttf",
            ],
        ),
        (
            "system-armenian",
            &[
                "/System/Library/Fonts/NotoSansArmenian.ttc",
                "/usr/share/fonts/truetype/noto/NotoSansArmenian-Regular.ttf",
            ],
        ),
        (
            "system-hebrew",
            &[
                "/usr/share/fonts/truetype/noto/NotoSansHebrew-Regular.ttf",
                "/usr/share/fonts/noto/NotoSansHebrew-Regular.ttf",
            ],
        ),
        (
            "system-unicode-cjk",
            &[
                "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
                "/System/Library/Fonts/Hiragino Sans GB.ttc",
                "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
                "/usr/share/fonts/noto-cjk/NotoSansCJK-Regular.ttc",
                r"C:\Windows\Fonts\msyh.ttc",
                "XaoS/i18n/NotoSansCJKtc-Regular.ttf",
            ],
        ),
    ];

    for (font_name, paths) in candidates {
        for path_str in *paths {
            let path = Path::new(path_str);
            if !path.is_file() {
                continue;
            }
            if let Ok(bytes) = std::fs::read(path) {
                fonts.font_data.insert(
                    (*font_name).to_string(),
                    Arc::new(egui::FontData::from_owned(bytes)),
                );
                fonts
                    .families
                    .entry(egui::FontFamily::Proportional)
                    .or_default()
                    .push((*font_name).to_string());
                fonts
                    .families
                    .entry(egui::FontFamily::Monospace)
                    .or_default()
                    .push((*font_name).to_string());
                loaded.push((*font_name).to_string());
                break;
            }
        }
    }

    if !loaded.is_empty() {
        ctx.set_fonts(fonts);
    }
    loaded
}

#[cfg(all(test, feature = "i18n"))]
mod tests {
    use super::*;
    use crate::commands::{CommandRegistry, MenuBarGroup};
    use crate::gui::registry::InspectorTab;

    #[test]
    fn all_supported_locales_parse_without_fluent_errors() {
        for info in SUPPORTED_LOCALES {
            let src = ftl_source_for(info.code);
            let res = FluentResource::try_new(src.to_string());
            assert!(
                res.is_ok(),
                "locale {} failed to parse cleanly: {:?}",
                info.code,
                res.err().map(|(_, errs)| errs)
            );
        }
    }

    #[test]
    fn all_command_and_tab_keys_resolve_in_english() {
        let loc = Localizer::for_locale("en-US");
        let reg = CommandRegistry::with_defaults();

        for spec in reg.specs() {
            assert!(
                loc.has_key_in_english(&spec.label_key),
                "missing en-US key '{}' for command '{}'",
                spec.label_key,
                spec.id
            );
        }
        for tab in InspectorTab::ALL {
            assert!(
                loc.has_key_in_english(tab.title_key()),
                "missing en-US key '{}' for tab {:?}",
                tab.title_key(),
                tab
            );
        }
        for group in MenuBarGroup::ALL {
            let key = format!("menu-{}", group.label().to_ascii_lowercase());
            assert!(
                loc.has_key_in_english(&key),
                "missing en-US key '{key}' for menu group {group:?}"
            );
        }
        for key in [
            "inspector-section-fractal",
            "inspector-section-view",
            "inspector-section-color-basic",
            "inspector-section-calc-quality",
            "ui-inspector",
            "ui-zen-hint",
            "ui-drop-hint",
            "ui-formula-mandelbrot",
            "ui-command-palette",
            "ui-about-title",
            "ui-shortcuts-title",
        ] {
            assert!(loc.has_key_in_english(key), "missing en-US UI key '{key}'");
        }
    }

    #[test]
    fn missing_key_falls_back_to_english_and_rtl_and_aliases_work() {
        assert_eq!(normalize_locale("rs"), "sr");
        assert_eq!(normalize_locale("rs_RS"), "sr");
        assert_eq!(normalize_locale("de_DE"), "de");
        assert_eq!(normalize_locale("en_GB"), "en-US");
        assert_eq!(normalize_locale("zz-ZZ"), "en-US");

        let he = Localizer::for_locale("he");
        assert!(he.is_rtl());
        assert_eq!(he.text("cmd-window-command-palette"), "Command Palette...");

        let de = Localizer::for_locale("de");
        assert!(!de.is_rtl());
        assert_eq!(de.text("cmd-window-command-palette"), "Command Palette...");
        assert_ne!(de.text("menu-file"), "File");

        let unknown_fallback = de.text_or("nonexistent.key", "Fallback Label");
        assert_eq!(unknown_fallback, "Fallback Label");
    }
}
