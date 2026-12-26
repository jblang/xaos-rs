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
use std::{collections::HashMap, sync::OnceLock};
#[cfg(feature = "i18n")]
use unic_langid::LanguageIdentifier;
#[cfg(feature = "i18n")]
use xaos_core::scene::JsonValue;

/// Metadata for a supported studio locale.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct LocaleInfo {
    pub code: &'static str,
    pub native_name: &'static str,
    pub is_rtl: bool,
}

/// All 29 supported studio locales (English first, then sorted alphabetically).
pub const SUPPORTED_LOCALES: &[LocaleInfo] = &[
    LocaleInfo { code: "en-US", native_name: "English", is_rtl: false },
    LocaleInfo { code: "ar", native_name: "العربية", is_rtl: true },
    LocaleInfo { code: "bn", native_name: "বাংলা", is_rtl: false },
    LocaleInfo { code: "cs", native_name: "Čeština", is_rtl: false },
    LocaleInfo { code: "de", native_name: "Deutsch", is_rtl: false },
    LocaleInfo { code: "es", native_name: "Español", is_rtl: false },
    LocaleInfo { code: "fr", native_name: "Français", is_rtl: false },
    LocaleInfo { code: "he", native_name: "עברית", is_rtl: true },
    LocaleInfo { code: "hi", native_name: "हिन्दी", is_rtl: false },
    LocaleInfo { code: "hu", native_name: "Magyar", is_rtl: false },
    LocaleInfo { code: "hy", native_name: "Հայերեն", is_rtl: false },
    LocaleInfo { code: "id", native_name: "Bahasa Indonesia", is_rtl: false },
    LocaleInfo { code: "is", native_name: "Íslenska", is_rtl: false },
    LocaleInfo { code: "it", native_name: "Italiano", is_rtl: false },
    LocaleInfo { code: "ja", native_name: "日本語", is_rtl: false },
    LocaleInfo { code: "ko", native_name: "한국어", is_rtl: false },
    LocaleInfo { code: "nl", native_name: "Nederlands", is_rtl: false },
    LocaleInfo { code: "pl", native_name: "Polski", is_rtl: false },
    LocaleInfo { code: "pt", native_name: "Português", is_rtl: false },
    LocaleInfo { code: "ro", native_name: "Română", is_rtl: false },
    LocaleInfo { code: "ru", native_name: "Русский", is_rtl: false },
    LocaleInfo { code: "sk", native_name: "Slovenčina", is_rtl: false },
    LocaleInfo { code: "sr", native_name: "Српски", is_rtl: false },
    LocaleInfo { code: "sv", native_name: "Svenska", is_rtl: false },
    LocaleInfo { code: "tr", native_name: "Türkçe", is_rtl: false },
    LocaleInfo { code: "uk", native_name: "Українська", is_rtl: false },
    LocaleInfo { code: "vi", native_name: "Tiếng Việt", is_rtl: false },
    LocaleInfo { code: "zh", native_name: "简体中文", is_rtl: false },
    LocaleInfo { code: "zh-TW", native_name: "繁體中文", is_rtl: false },
];

#[cfg(feature = "i18n")]
fn ftl_source_for(code: &str) -> &'static str {
    match code {
        "ar" => include_str!("../../locales/ar/main.ftl"),
        "bn" => include_str!("../../locales/bn/main.ftl"),
        "cs" => include_str!("../../locales/cs/main.ftl"),
        "de" => include_str!("../../locales/de/main.ftl"),
        "es" => include_str!("../../locales/es/main.ftl"),
        "fr" => include_str!("../../locales/fr/main.ftl"),
        "he" => include_str!("../../locales/he/main.ftl"),
        "hi" => include_str!("../../locales/hi/main.ftl"),
        "hu" => include_str!("../../locales/hu/main.ftl"),
        "hy" => include_str!("../../locales/hy/main.ftl"),
        "id" => include_str!("../../locales/id/main.ftl"),
        "is" => include_str!("../../locales/is/main.ftl"),
        "it" => include_str!("../../locales/it/main.ftl"),
        "ja" => include_str!("../../locales/ja/main.ftl"),
        "ko" => include_str!("../../locales/ko/main.ftl"),
        "nl" => include_str!("../../locales/nl/main.ftl"),
        "pl" => include_str!("../../locales/pl/main.ftl"),
        "pt" => include_str!("../../locales/pt/main.ftl"),
        "ro" => include_str!("../../locales/ro/main.ftl"),
        "ru" => include_str!("../../locales/ru/main.ftl"),
        "sk" => include_str!("../../locales/sk/main.ftl"),
        "sr" => include_str!("../../locales/sr/main.ftl"),
        "sv" => include_str!("../../locales/sv/main.ftl"),
        "tr" => include_str!("../../locales/tr/main.ftl"),
        "uk" => include_str!("../../locales/uk/main.ftl"),
        "vi" => include_str!("../../locales/vi/main.ftl"),
        "zh" => include_str!("../../locales/zh/main.ftl"),
        "zh-TW" => include_str!("../../locales/zh-TW/main.ftl"),
        _ => include_str!("../../locales/en-US/main.ftl"),
    }
}

/// Tutorial captions of one language as a JSON object from English text to translation.
/// English has none, because the tutorials themselves contain it.
#[cfg(feature = "i18n")]
fn captions_source_for(code: &str) -> Option<&'static str> {
    Some(match code {
        "ar" => include_str!("../../locales/ar/tutorials.json"),
        "bn" => include_str!("../../locales/bn/tutorials.json"),
        "cs" => include_str!("../../locales/cs/tutorials.json"),
        "de" => include_str!("../../locales/de/tutorials.json"),
        "es" => include_str!("../../locales/es/tutorials.json"),
        "fr" => include_str!("../../locales/fr/tutorials.json"),
        "he" => include_str!("../../locales/he/tutorials.json"),
        "hi" => include_str!("../../locales/hi/tutorials.json"),
        "hu" => include_str!("../../locales/hu/tutorials.json"),
        "hy" => include_str!("../../locales/hy/tutorials.json"),
        "id" => include_str!("../../locales/id/tutorials.json"),
        "is" => include_str!("../../locales/is/tutorials.json"),
        "it" => include_str!("../../locales/it/tutorials.json"),
        "ja" => include_str!("../../locales/ja/tutorials.json"),
        "ko" => include_str!("../../locales/ko/tutorials.json"),
        "nl" => include_str!("../../locales/nl/tutorials.json"),
        "pl" => include_str!("../../locales/pl/tutorials.json"),
        "pt" => include_str!("../../locales/pt/tutorials.json"),
        "ro" => include_str!("../../locales/ro/tutorials.json"),
        "ru" => include_str!("../../locales/ru/tutorials.json"),
        "sk" => include_str!("../../locales/sk/tutorials.json"),
        "sr" => include_str!("../../locales/sr/tutorials.json"),
        "sv" => include_str!("../../locales/sv/tutorials.json"),
        "tr" => include_str!("../../locales/tr/tutorials.json"),
        "uk" => include_str!("../../locales/uk/tutorials.json"),
        "vi" => include_str!("../../locales/vi/tutorials.json"),
        "zh" => include_str!("../../locales/zh/tutorials.json"),
        "zh-TW" => include_str!("../../locales/zh-TW/tutorials.json"),
        _ => return None,
    })
}

/// Parses each language's captions the first time they are needed.
#[cfg(feature = "i18n")]
pub(crate) fn captions_for(code: &'static str) -> &'static HashMap<String, String> {
    static CAPTIONS: [OnceLock<HashMap<String, String>>; SUPPORTED_LOCALES.len()] =
        [const { OnceLock::new() }; SUPPORTED_LOCALES.len()];
    let index = SUPPORTED_LOCALES
        .iter()
        .position(|info| info.code == code)
        .unwrap_or(0);
    CAPTIONS[index].get_or_init(|| {
        let parsed = captions_source_for(code).and_then(|text| JsonValue::parse(text).ok());
        let Some(JsonValue::Object(entries)) = parsed else {
            return HashMap::new();
        };
        entries
            .into_iter()
            .filter_map(|(english, translation)| match translation {
                JsonValue::String(text) => Some((english, text)),
                _ => None,
            })
            .collect()
    })
}

/// Translates a tutorial caption, found by its English text. Unknown text stays as it is.
pub fn translate_caption<'a>(locale: &str, english: &'a str) -> &'a str {
    #[cfg(feature = "i18n")]
    if let Some(translation) = captions_for(normalize_locale(locale)).get(english) {
        return translation;
    }
    #[cfg(not(feature = "i18n"))]
    let _ = locale;
    english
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
    if lower == "in" || lower.starts_with("in-") {
        return "id";
    }
    if lower == "iw" || lower.starts_with("iw-") {
        return "he";
    }
    if matches!(lower.as_str(), "zh-tw" | "zh-hk" | "zh-mo" | "zh-hant")
        || lower.starts_with("zh-hant-")
        || lower.starts_with("zh-tw-")
        || lower.starts_with("zh-hk-")
        || lower.starts_with("zh-mo-")
    {
        return "zh-TW";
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
fn format_from_bundle_with_args(
    bundle: &ConcurrentBundle,
    key: &str,
    args: Option<&fluent_bundle::FluentArgs<'_>>,
) -> Option<String> {
    let msg = bundle.get_message(key)?;
    let pattern = msg.value()?;
    let mut errors = Vec::new();
    let value = bundle.format_pattern(pattern, args, &mut errors);
    Some(value.into_owned())
}

#[cfg(feature = "i18n")]
fn format_from_bundle(bundle: &ConcurrentBundle, key: &str) -> Option<String> {
    format_from_bundle_with_args(bundle, key, None)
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
        #[cfg(not(feature = "i18n"))]
        let _ = key;
        fallback.to_string()
    }

    /// Looks up `key` with named Fluent arguments, falling back to `en-US`, then `fallback`.
    pub fn text_args(&self, key: &str, fallback: &str, args: &[(&str, &str)]) -> String {
        #[cfg(feature = "i18n")]
        {
            let mut fargs = fluent_bundle::FluentArgs::new();
            for &(k, v) in args {
                fargs.set(k, v);
            }
            if let Some(val) = format_from_bundle_with_args(&self.active_bundle, key, Some(&fargs)) {
                return val;
            }
            if self.active_code != "en-US" {
                if let Some(val) =
                    format_from_bundle_with_args(&self.fallback_bundle, key, Some(&fargs))
                {
                    return val;
                }
            }
        }
        #[cfg(not(feature = "i18n"))]
        let _ = key;
        let mut out = fallback.to_string();
        for &(k, v) in args {
            out = out.replace(&format!("{{ ${k} }}"), v);
            out = out.replace(&format!("{{${k}}}"), v);
        }
        out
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
#[cfg(all(feature = "gui", not(target_arch = "wasm32")))]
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
            "system-arabic",
            &[
                "/System/Library/Fonts/SFArabic.ttf",
                "/System/Library/Fonts/GeezaPro.ttc",
                "/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf",
                "/usr/share/fonts/noto/NotoSansArabic-Regular.ttf",
                r"C:\Windows\Fonts\segoeui.ttf",
            ],
        ),
        (
            "system-bengali",
            &[
                "/System/Library/Fonts/KohinoorBangla.ttc",
                "/System/Library/Fonts/Supplemental/Bangla Sangam MN.ttc",
                "/usr/share/fonts/truetype/noto/NotoSansBengali-Regular.ttf",
                "/usr/share/fonts/noto/NotoSansBengali-Regular.ttf",
                r"C:\Windows\Fonts\Nirmala.ttf",
            ],
        ),
        (
            "system-hebrew",
            &[
                "/System/Library/Fonts/SFHebrew.ttf",
                "/usr/share/fonts/truetype/noto/NotoSansHebrew-Regular.ttf",
                "/usr/share/fonts/noto/NotoSansHebrew-Regular.ttf",
            ],
        ),
        (
            "system-korean",
            &[
                "/System/Library/Fonts/AppleSDGothicNeo.ttc",
                "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
                r"C:\Windows\Fonts\malgun.ttf",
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

#[cfg(all(feature = "gui", target_arch = "wasm32"))]
pub fn install_fallback_fonts(_ctx: &egui::Context) -> Vec<String> { Vec::new() }

#[cfg(all(test, feature = "i18n"))]
mod tests {
    use super::*;
    use crate::commands::{CommandRegistry, MenuBarGroup};
    use crate::gui::registry::InspectorTab;

    fn extract_message_ids(src: &str) -> Vec<String> {
        let mut ids = Vec::new();
        for line in src.lines() {
            if line.starts_with('#') || line.starts_with(' ') || line.starts_with('\t') {
                continue;
            }
            if let Some((lhs, _)) = line.split_once('=') {
                let key = lhs.trim();
                if !key.is_empty()
                    && key
                        .chars()
                        .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
                {
                    ids.push(key.to_string());
                }
            }
        }
        ids
    }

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
            assert!(
                !src.lines().any(|l| l.starts_with("cat-")),
                "locale {} must not contain tutorial cat-* keys",
                info.code
            );
            assert!(
                !src.lines().any(|l| l.starts_with("xaos-ui-")),
                "locale {} must not contain unused xaos-ui-* keys",
                info.code
            );
        }
    }

    #[test]
    fn all_locales_match_english_key_set_with_no_missing_or_extra_keys() {
        use std::collections::BTreeSet;
        let en_keys: BTreeSet<String> = extract_message_ids(ftl_source_for("en-US"))
            .into_iter()
            .collect();
        assert!(!en_keys.is_empty());

        for info in SUPPORTED_LOCALES {
            if info.code == "en-US" {
                continue;
            }
            let keys: BTreeSet<String> = extract_message_ids(ftl_source_for(info.code))
                .into_iter()
                .collect();
            let missing: Vec<&String> = en_keys.difference(&keys).collect();
            let extra: Vec<&String> = keys.difference(&en_keys).collect();
            assert!(
                missing.is_empty() && extra.is_empty(),
                "locale {} key mismatch: missing={missing:?}, extra={extra:?}",
                info.code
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
            "inspector-section-position",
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
        assert_eq!(normalize_locale("zh_TW"), "zh-TW");
        assert_eq!(normalize_locale("zh-Hant"), "zh-TW");
        assert_eq!(normalize_locale("zh-HK"), "zh-TW");
        assert_eq!(normalize_locale("zh_CN"), "zh");
        assert_eq!(normalize_locale("ar_SA"), "ar");
        assert_eq!(normalize_locale("ja_JP"), "ja");
        assert_eq!(normalize_locale("ko_KR"), "ko");
        assert_eq!(normalize_locale("pl_PL"), "pl");
        assert_eq!(normalize_locale("uk_UA"), "uk");
        assert_eq!(normalize_locale("nl_NL"), "nl");
        assert_eq!(normalize_locale("id_ID"), "id");
        assert_eq!(normalize_locale("in_ID"), "id");
        assert_eq!(normalize_locale("bn_BD"), "bn");
        assert_eq!(normalize_locale("iw_IL"), "he");

        let ar = Localizer::for_locale("ar");
        assert!(ar.is_rtl());
        assert_ne!(ar.text("cmd-window-command-palette"), "Command Palette...");

        let he = Localizer::for_locale("he");
        assert!(he.is_rtl());
        assert_ne!(he.text("cmd-window-command-palette"), "Command Palette...");

        let de = Localizer::for_locale("de");
        assert!(!de.is_rtl());
        assert_ne!(de.text("cmd-window-command-palette"), "Command Palette...");
        assert_ne!(de.text("menu-file"), "File");

        let en = Localizer::for_locale("en-US");
        assert_eq!(
            en.text_args("scripts-playing", "Playing: { $name }", &[("name", "mset")]),
            "Playing: mset"
        );
        let es = Localizer::for_locale("es");
        let es_playing = es.text_args("scripts-playing", "Playing: { $name }", &[("name", "mset")]);
        assert!(es_playing.contains("mset"), "unexpected es interpolation: {es_playing}");
        assert_ne!(es_playing, "Playing: mset");

        let unknown_fallback = de.text_or("nonexistent.key", "Fallback Label");
        assert_eq!(unknown_fallback, "Fallback Label");
    }
}
