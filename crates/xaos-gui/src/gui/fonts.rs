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

//! The icons, and fonts for scripts that the interface's own fonts don't cover.

/// Installs available system/local fallback fonts for CJK, Devanagari, Hebrew,
/// Armenian, Cyrillic, and Vietnamese scripts into `egui`, and the icons.
#[cfg(not(target_arch = "wasm32"))]
pub fn install_fallback_fonts(ctx: &egui::Context) -> Vec<String> {
    use std::path::Path;
    use std::sync::Arc;

    let mut fonts = egui::FontDefinitions::default();
    crate::gui::icons::add_font(&mut fonts);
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

    ctx.set_fonts(fonts);
    loaded
}

#[cfg(target_arch = "wasm32")]
pub fn install_fallback_fonts(ctx: &egui::Context) -> Vec<String> {
    let mut fonts = egui::FontDefinitions::default();
    crate::gui::icons::add_font(&mut fonts);
    ctx.set_fonts(fonts);
    Vec::new()
}
