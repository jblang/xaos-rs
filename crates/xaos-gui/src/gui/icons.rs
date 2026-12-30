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

//! Icons for buttons and tabs, from Google's Material Symbols.
//!
//! The program contains a small font with only the icons listed here. After adding one, run
//! `tools/subset_icons.py`, which reads the codes from this file. Icons are filled, except those
//! marked `outlined`.

use egui::{Color32, FontFamily, Response, RichText, Role, Ui, Vec2, WidgetInfo};

use crate::gui::registry::InspectorTab;

pub const ADD: &str = "\u{e145}";
pub const AUTOPILOT: &str = "\u{e539}"; // flight
pub const BOOKMARK: &str = "\u{e8e7}";
pub const CALCULATE: &str = "\u{e24a}"; // functions
pub const CENTER: &str = "\u{e3b4}"; // center_focus_strong
pub const CHECK: &str = "\u{e668}";
pub const CLOSE: &str = "\u{e5cd}";
pub const COPY: &str = "\u{e14d}"; // content_copy
pub const DELETE: &str = "\u{e92e}";
pub const ENGINE: &str = "\u{e322}"; // memory
pub const FILTERS: &str = "\u{e663}"; // auto_fix_high
pub const FRACTAL: &str = "\u{f866}"; // function
pub const GO: &str = "\u{e5c8}"; // arrow_forward
pub const IMAGE: &str = "\u{e3f4}";
pub const ITERATIONS: &str = "\u{e040}"; // repeat
pub const LOCK: &str = "\u{e899}";
pub const LOCK_OPEN: &str = "\u{e898}";
pub const MOVIE: &str = "\u{e404}"; // outlined
pub const OPEN: &str = "\u{e2c8}"; // folder_open
pub const PALETTE: &str = "\u{e40a}";
pub const PAN: &str = "\u{e89f}"; // open_with
pub const PASTE: &str = "\u{e14f}"; // content_paste
pub const PAUSE: &str = "\u{e034}";
pub const PHOTOS: &str = "\u{e413}"; // photo_library
pub const PLAY: &str = "\u{e037}"; // play_arrow
pub const POSITION: &str = "\u{e55c}"; // my_location
pub const RANDOM: &str = "\u{eb40}"; // casino
pub const RECORD: &str = "\u{e061}"; // fiber_manual_record
pub const REDO: &str = "\u{e15a}";
pub const REFRESH: &str = "\u{e5d5}";
pub const RESTART: &str = "\u{f053}"; // restart_alt
pub const REVERSE: &str = "\u{e8d4}"; // swap_horiz
pub const ROTATE: &str = "\u{e41a}"; // rotate_right
pub const SAVE: &str = "\u{e161}";
pub const SETTINGS: &str = "\u{e8b8}";
pub const SPEED: &str = "\u{e9e4}";
pub const STOP: &str = "\u{e047}";
pub const SUBMENU: &str = "\u{e5cc}"; // chevron_right
pub const TERMINAL: &str = "\u{eb8e}";
pub const UNDO: &str = "\u{e166}";
pub const VIDEO_CAMERA: &str = "\u{e04b}"; // videocam
pub const ZOOM_BOX: &str = "\u{e3c2}"; // crop_free
pub const ZOOM_IN: &str = "\u{e8ff}";
pub const ZOOM_OUT: &str = "\u{e900}";

pub const fn of_tab(tab: InspectorTab) -> &'static str {
    match tab {
        InspectorTab::Fractal => FRACTAL,
        InspectorTab::Calculation => CALCULATE,
        InspectorTab::Position => POSITION,
        InspectorTab::Color => PALETTE,
        InspectorTab::Filters => FILTERS,
        InspectorTab::Examples => PHOTOS,
        InspectorTab::Bookmarks => BOOKMARK,
        InspectorTab::Render => VIDEO_CAMERA,
        InspectorTab::Settings => SETTINGS,
    }
}

/// Adds the icons to the fonts. They come second, so that they win over other fonts with the same
/// private codes, while the first font still decides how high a line is.
pub fn add_font(fonts: &mut egui::FontDefinitions) {
    const NAME: &str = "material-symbols";
    let bytes = include_bytes!("../../assets/fonts/MaterialSymbols-subset.ttf");
    let data = egui::FontData::from_static(bytes).tweak(egui::FontTweak {
        scale: 1.2,
        y_offset_factor: 0.19,
        ..Default::default()
    });
    fonts.font_data.insert(NAME.into(), data.into());
    for family in [FontFamily::Proportional, FontFamily::Monospace] {
        let names = fonts.families.entry(family).or_default();
        names.insert(names.len().min(1), NAME.into());
    }
}

/// The space between an icon and its label.
const ICON_GAP: f32 = 3.0;

/// A button with an icon, and with a label unless it is [`only`](Self::only) the icon. Screen
/// readers get the label or name without the icon.
pub struct IconButton {
    icon: &'static str,
    name: String,
    labeled: bool,
    small: bool,
    color: Option<Color32>,
}

impl IconButton {
    pub fn new(icon: &'static str, label: impl Into<String>) -> Self {
        Self {
            icon,
            name: label.into(),
            labeled: true,
            small: false,
            color: None,
        }
    }

    /// A square button without a label. Its name appears when the mouse is over it.
    pub fn only(icon: &'static str, name: impl Into<String>) -> Self {
        Self {
            labeled: false,
            ..Self::new(icon, name)
        }
    }

    /// How wide the button will be with its label, to leave room for it.
    pub fn width(&self, ui: &Ui) -> f32 {
        let font = egui::TextStyle::Button.resolve(ui.style());
        let width = |text: &str| {
            let galley =
                ui.painter()
                    .layout_no_wrap(text.into(), font.clone(), Color32::PLACEHOLDER);
            galley.size().x
        };
        width(self.icon) + ICON_GAP + width(&self.name) + 2.0 * ui.spacing().button_padding.x
    }

    pub fn small(mut self) -> Self {
        self.small = true;
        self
    }

    pub fn color(mut self, color: Color32) -> Self {
        self.color = Some(color);
        self
    }
}

impl egui::Widget for IconButton {
    fn ui(self, ui: &mut Ui) -> Response {
        let text = |text: &str| {
            let text = RichText::new(text);
            match self.color {
                Some(color) => text.color(color),
                None => text,
            }
        };
        let mut button = if self.labeled {
            egui::Button::new((text(self.icon), text(&self.name))).gap(ICON_GAP)
        } else {
            egui::Button::new(text(self.icon))
        };
        if self.small {
            button = button.small();
        }
        let response = if self.labeled {
            ui.add(button)
        } else {
            // As high as other controls, and as wide as high.
            let side = ui.spacing().interact_size.y;
            let padding = std::mem::take(&mut ui.spacing_mut().button_padding);
            let response = ui.add(button.min_size(Vec2::splat(side)));
            ui.spacing_mut().button_padding = padding;
            response
        };
        let enabled = ui.is_enabled();
        response.widget_info(|| WidgetInfo::labeled(Role::Button, enabled, &self.name));
        if self.labeled {
            response
        } else {
            response.on_hover_text(self.name)
        }
    }
}

/// A tab with its icon before its name.
pub fn tab_button(ui: &mut Ui, selected: bool, icon: &str, label: &str) -> Response {
    let response = ui.add(egui::Button::selectable(selected, (icon, label)).gap(ICON_GAP));
    let enabled = ui.is_enabled();
    response.widget_info(|| WidgetInfo::selected(Role::Button, enabled, selected, label));
    response
}

#[cfg(test)]
mod tests {
    use super::*;
    use egui::FontId;

    /// All icons of this file, as in `tools/subset_icons.py`.
    fn codes() -> Vec<char> {
        include_str!("icons.rs")
            .lines()
            .filter(|line| line.starts_with("pub const ") && line.contains("\\u{"))
            .map(|line| {
                let code = line
                    .split("\\u{")
                    .nth(1)
                    .unwrap()
                    .split('}')
                    .next()
                    .unwrap();
                char::from_u32(u32::from_str_radix(code, 16).unwrap()).unwrap()
            })
            .collect()
    }

    #[test]
    fn buttons_with_only_an_icon_are_square() {
        let ctx = egui::Context::default();
        let _ = crate::gui::fonts::install_fallback_fonts(&ctx);
        crate::gui::theme::apply_studio_theme(&ctx, crate::gui::theme::StudioTheme::default());
        let mut button = egui::Rect::NOTHING;
        let mut output = ctx.run_ui(egui::RawInput::default(), |ui| {
            ui.horizontal(|ui| button = ui.add(IconButton::only(PAUSE, "Pause")).rect);
        });
        output.textures_delta.clear();
        assert!((button.width() - button.height()).abs() < 0.1, "{button:?}");
        let icon = output.shapes.iter().find_map(|shape| match &shape.shape {
            egui::Shape::Text(text) => Some(text.galley.rect.translate(text.pos.to_vec2())),
            _ => None,
        });
        let distance = icon.unwrap().center() - button.center();
        assert!(distance.abs().max_elem() <= 1.0, "off by {distance:?}");
    }

    #[test]
    fn the_font_has_every_icon() {
        let codes = codes();
        assert!(codes.len() > 30);
        // Without the other fonts, which could have the same codes.
        let mut fonts = egui::FontDefinitions::empty();
        add_font(&mut fonts);
        let ctx = egui::Context::default();
        ctx.set_fonts(fonts);
        crate::gui::test_frame(&ctx, egui::RawInput::default(), |ui| {
            for family in [FontFamily::Proportional, FontFamily::Monospace] {
                let font = FontId::new(14.0, family);
                for &code in &codes {
                    let has = ui.fonts_mut(|fonts| fonts.has_glyph(&font, code));
                    assert!(
                        has,
                        "U+{:X} is missing: run tools/subset_icons.py",
                        code as u32
                    );
                }
            }
        });
    }
}
