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

use egui::{Color32, CornerRadius, Id, Shadow, Stroke, Theme, Visuals};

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

/// Applies the neutral charcoal dark-first or crisp neutral light theme to `ctx`.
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
}

#[cfg(test)]
mod tests {
    use super::*;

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
