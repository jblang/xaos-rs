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

//! Dark-canvas-first studio theme with OS light/dark support.

use egui::{
    Color32, CornerRadius, Id, Response, RichText, Shadow, Stroke, TextStyle, Theme, Ui, Visuals,
};

/// The fill of a surface over the picture. `transparency` is in percent.
pub fn see_through(fill: Color32, transparency: u32) -> Color32 {
    fill.gamma_multiply(1.0 - transparency.min(100) as f32 / 100.0)
}

fn transparency_id() -> Id {
    Id::unique("ui_transparency")
}

/// Sets how much of the picture shows through everything that lies over it, in percent.
pub fn set_transparency(ctx: &egui::Context, theme: StudioTheme, percent: u32) {
    let last = ctx.data(|data| data.get_temp::<u32>(transparency_id()));
    if last != Some(percent) {
        ctx.data_mut(|data| data.insert_temp(transparency_id(), percent));
        apply_studio_theme(ctx, theme);
    }
}

/// The fill of a surface over the picture, with the transparency from the settings. Windows, menus
/// and tooltips have it from the theme already.
pub fn surface_fill(ctx: &egui::Context, fill: Color32) -> Color32 {
    let percent = ctx.data(|data| data.get_temp(transparency_id()));
    see_through(fill, percent.unwrap_or(0))
}

/// The color of notes and hints on a dark surface.
pub const NOTE_ON_DARK: Color32 = Color32::from_gray(180);
const NOTE_ON_LIGHT: Color32 = Color32::from_gray(80);

/// A note: smaller and fainter than the rest.
pub fn note(ui: &mut Ui, text: impl Into<String>) -> Response {
    ui.label(RichText::new(text).small().weak())
}

/// Theme mode for the studio chrome.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum StudioTheme {
    #[default]
    Dark,
    Light,
    System,
}

impl StudioTheme {
    pub const ALL: [StudioTheme; 3] = [Self::Dark, Self::Light, Self::System];

    pub const fn label(self) -> &'static str {
        match self {
            Self::Dark => "Dark",
            Self::Light => "Light",
            Self::System => "System",
        }
    }

    pub const fn label_key(self) -> &'static str {
        match self {
            Self::Dark => "ui-theme-dark",
            Self::Light => "ui-theme-light",
            Self::System => "ui-theme-system",
        }
    }
}

/// The height of buttons and other controls, also in the HUD.
pub const CONTROL_HEIGHT: f32 = 21.0;

/// The size of notes in points, and of other side information. No text is smaller.
pub const NOTE_SIZE: f32 = 12.0;
/// The size of controls, their labels and everything else.
pub const CONTROL_SIZE: f32 = 14.0;
pub const HEADING_SIZE: f32 = 16.0;

/// Only these sizes are used, except in the texts of scripts, which choose their own.
const TEXT_SIZES: [(TextStyle, f32); 5] = [
    (TextStyle::Small, NOTE_SIZE),
    (TextStyle::Body, CONTROL_SIZE),
    (TextStyle::Button, CONTROL_SIZE),
    (TextStyle::Monospace, CONTROL_SIZE),
    (TextStyle::Heading, HEADING_SIZE),
];

/// Applies the text sizes and the neutral charcoal dark-first or crisp neutral light theme to `ctx`.
pub fn apply_studio_theme(ctx: &egui::Context, theme: StudioTheme) {
    let is_dark = match theme {
        StudioTheme::Dark => true,
        StudioTheme::Light => false,
        StudioTheme::System => !matches!(ctx.system_theme(), Some(Theme::Light)),
    };

    let mut visuals = if is_dark {
        let mut v = Visuals::dark();
        v.panel_fill = Color32::from_rgb(20, 21, 25);
        v.window_fill = Color32::from_rgb(24, 26, 31);
        v.extreme_bg_color = Color32::from_rgb(12, 13, 16);
        v.faint_bg_color = Color32::from_rgb(28, 30, 36);
        v.window_stroke = Stroke::new(1.0_f32, Color32::from_rgba_unmultiplied(255, 255, 255, 28));
        v.widgets.noninteractive.bg_stroke =
            Stroke::new(1.0_f32, Color32::from_rgba_unmultiplied(255, 255, 255, 18));
        v.widgets.inactive.bg_fill = Color32::from_rgb(34, 37, 44);
        v.widgets.hovered.bg_fill = Color32::from_rgb(46, 50, 60);
        v.widgets.active.bg_fill = Color32::from_rgb(58, 66, 82);
        v.selection.bg_fill = Color32::from_rgb(66, 128, 224);
        v.selection.stroke = Stroke::new(1.0_f32, Color32::from_rgb(160, 200, 255));
        v.window_corner_radius = CornerRadius::same(10);
        v
    } else {
        let mut v = Visuals::light();
        v.panel_fill = Color32::from_rgb(242, 243, 246);
        v.window_fill = Color32::from_rgb(249, 250, 252);
        v.extreme_bg_color = Color32::from_rgb(228, 230, 235);
        v.window_stroke = Stroke::new(1.0_f32, Color32::from_rgba_unmultiplied(0, 0, 0, 28));
        v.window_corner_radius = CornerRadius::same(10);
        v
    };

    // Text has the full contrast, instead of the grays of `egui`. Notes and hints are a little
    // fainter, but not as faint as there.
    let (text, note) = if is_dark {
        (Color32::WHITE, NOTE_ON_DARK)
    } else {
        (Color32::BLACK, NOTE_ON_LIGHT)
    };
    visuals.weak_text_color = Some(note);

    // Half as round as `egui` makes them.
    let widgets = &mut visuals.widgets;
    for state in [
        &mut widgets.noninteractive,
        &mut widgets.inactive,
        &mut widgets.hovered,
        &mut widgets.active,
        &mut widgets.open,
    ] {
        state.corner_radius = CornerRadius::same(state.corner_radius.nw.div_ceil(2));
        state.fg_stroke.color = text;
    }

    let opaque = visuals.window_fill;
    visuals.window_fill = surface_fill(ctx, opaque);
    // This is also the title bar of a window.
    let title = &mut visuals.widgets.open.weak_bg_fill;
    *title = surface_fill(ctx, *title);
    if visuals.window_fill != opaque {
        // A shadow would show through and darken the window.
        visuals.window_shadow = Shadow::NONE;
        visuals.popup_shadow = Shadow::NONE;
    }

    ctx.set_visuals(visuals);
    ctx.all_styles_mut(|style| {
        for (name, size) in TEXT_SIZES {
            if let Some(font) = style.text_styles.get_mut(&name) {
                font.size = size;
            }
        }
        // Controls grow with their text.
        style.spacing.interact_size.y = CONTROL_HEIGHT;
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn text_is_white_or_black_and_notes_are_light_gray() {
        let ctx = egui::Context::default();
        for (theme, color, note) in [
            (StudioTheme::Dark, Color32::WHITE, NOTE_ON_DARK),
            (StudioTheme::Light, Color32::BLACK, NOTE_ON_LIGHT),
        ] {
            apply_studio_theme(&ctx, theme);
            let visuals = ctx.global_style().visuals.clone();
            let widgets = &visuals.widgets;
            for state in [&widgets.noninteractive, &widgets.inactive, &widgets.hovered] {
                assert_eq!(state.text_color(), color);
            }
            assert_eq!(visuals.text_color(), color);
            assert_eq!(visuals.weak_text_color(), note);
            assert_eq!(visuals.strong_text_color(), color);
        }
    }

    #[test]
    fn all_text_has_one_of_the_three_sizes() {
        let ctx = egui::Context::default();
        apply_studio_theme(&ctx, StudioTheme::Dark);
        for (name, font) in &ctx.global_style().text_styles {
            let known = [NOTE_SIZE, CONTROL_SIZE, HEADING_SIZE].contains(&font.size);
            assert!(known, "{name:?} has {}", font.size);
        }
        // Nor does the code have sizes of its own.
        let mut folders = vec![std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("src")];
        while let Some(folder) = folders.pop() {
            for entry in std::fs::read_dir(folder).unwrap() {
                let path = entry.unwrap().path();
                if path.is_dir() {
                    folders.push(path);
                    continue;
                }
                for line in std::fs::read_to_string(&path).unwrap().lines() {
                    for call in ["FontId::proportional(", "FontId::monospace(", ".size("] {
                        let size = line.split(call).nth(1).unwrap_or_default();
                        let fixed = size.starts_with(|first: char| first.is_ascii_digit());
                        assert!(!fixed, "{}: {line}", path.display());
                    }
                }
            }
        }
    }

    #[test]
    fn windows_menus_and_other_surfaces_follow_the_transparency() {
        let ctx = egui::Context::default();
        let theme = StudioTheme::Dark;
        let alphas = |percent| {
            set_transparency(&ctx, theme, percent);
            let visuals = ctx.global_style().visuals.clone();
            [
                visuals.window_fill,
                visuals.widgets.open.weak_bg_fill,
                surface_fill(&ctx, Color32::from_rgb(16, 18, 24)),
            ]
            .map(|fill| fill.a())
        };
        assert_eq!(alphas(0), [255; 3]);
        assert!(alphas(80).iter().all(|alpha| (50..=52).contains(alpha)));
        // The fill doesn't fade more with every change.
        apply_studio_theme(&ctx, theme);
        assert!(alphas(25).iter().all(|alpha| (190..=192).contains(alpha)));
        assert_eq!(alphas(0), [255; 3]);
    }
}
