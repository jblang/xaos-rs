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

//! Studio GUI shell, HUD, canvas tools, menu bar, inspector and registries.

#[cfg(feature = "gui")]
pub mod app;
#[cfg(feature = "gui")]
pub mod fonts;
#[cfg(feature = "gui")]
pub mod icons;
#[cfg(feature = "gui")]
#[cfg_attr(target_arch = "wasm32", allow(dead_code))]
mod frame_pace;
#[cfg(feature = "gui")]
mod depth_notice;
#[cfg(feature = "gui")]
mod coloring;
#[cfg(feature = "gui")]
mod key_menu;
#[cfg(feature = "gui")]
pub mod hud;
#[cfg(feature = "gui")]
pub mod inspector;
#[cfg(feature = "gui")]
pub mod js_console;
#[cfg(feature = "gui")]
pub mod menus;
#[cfg(feature = "gui")]
pub mod overlays;
pub mod platform;
pub mod registry;
#[cfg(feature = "gui")]
pub mod render_thread;
#[cfg(feature = "gui")]
pub mod theme;
#[cfg(feature = "gui")]
pub mod tools;
#[cfg(all(test, feature = "gui", not(target_arch = "wasm32")))]
mod zoom_lag;

#[cfg(feature = "gui")]
pub use app::XaosApp;
#[cfg(feature = "gui")]
pub use hud::HudAction;
#[cfg(feature = "gui")]
pub use js_console::{show_playback_bar, JsConsoleDrawer, PlaybackAction};
#[cfg(feature = "gui")]
pub use menus::{CommandPalette, MenuBarController};
#[cfg(feature = "gui")]
pub use overlays::{
    julia_pip_card_rect, JuliaExplorerOverlay, JuliaOverlayState, OrbitInspectorOverlay,
    OrbitOverlayState, OverlayRenderState, OverlaySceneOverlay, JULIA_PIP_HEADER_HEIGHT,
};
pub use registry::{
    KeyMenu,
    CanvasOverlay, CanvasOverlayContext, CanvasRect, DropHandler, DropOutcome, DropRegistry,
    DroppedFile, InspectorRegistry, InspectorPart, InspectorSection, InspectorTab, InspectorUiContext,
    OverlayRegistry, RegistryError,
};
#[cfg(feature = "gui")]
pub use render_thread::{CompletedFrame, RenderRequest, RenderWorker};
#[cfg(feature = "gui")]
pub use theme::{apply_studio_theme, StudioTheme};
#[cfg(feature = "gui")]
pub use tools::{CanvasTools, ZoomBoxDrag, ZoomBoxState};

/// Runs one frame without a window and returns the textures it changed.
#[cfg(test)]
pub(crate) fn test_frame(
    ctx: &egui::Context,
    input: egui::RawInput,
    run_ui: impl FnMut(&mut egui::Ui),
) -> Vec<(egui::TextureId, egui::epaint::ImageDelta)> {
    let mut output = ctx.run_ui(input, run_ui);
    let changed = std::mem::take(&mut output.textures_delta.set);
    // `egui` panics if texture changes are dropped without being handled.
    output.textures_delta.clear();
    changed
        .into_iter()
        .flat_map(|(id, deltas)| deltas.into_iter().map(move |delta| (id, delta)))
        .collect()
}
