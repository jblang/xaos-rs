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

use std::collections::HashSet;
use std::fmt;
use std::path::PathBuf;

use xaos_core::nav::SessionController;

use xaos_headless::i18n::Localizer;

/// Task-oriented tabs inside the collapsible Inspector sidebar.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub enum InspectorTab {
    Fractal,
    Calculation,
    Position,
    Color,
    Filters,
    History,
    Bookmarks,
    Render,
    /// Drawn by the application itself, because the settings aren't part of the session.
    Settings,
}

impl InspectorTab {
    pub const ALL: [InspectorTab; 9] = [
        Self::Fractal,
        Self::Calculation,
        Self::Position,
        Self::Color,
        Self::Filters,
        Self::History,
        Self::Bookmarks,
        Self::Render,
        Self::Settings,
    ];

    #[inline]
    pub const fn id(self) -> &'static str {
        match self {
            Self::Fractal => "fractal",
            Self::Calculation => "calculation",
            Self::Position => "position",
            Self::Color => "color",
            Self::Filters => "filters",
            Self::History => "history",
            Self::Bookmarks => "bookmarks",
            Self::Render => "render",
            Self::Settings => "settings",
        }
    }

    #[inline]
    pub const fn title_key(self) -> &'static str {
        match self {
            Self::Fractal => "inspector-tab-fractal",
            Self::Calculation => "inspector-tab-calculation",
            Self::Position => "inspector-tab-position",
            Self::Color => "inspector-tab-color",
            Self::Filters => "inspector-tab-filters",
            Self::History => "inspector-tab-history",
            Self::Bookmarks => "inspector-tab-bookmarks",
            Self::Render => "inspector-tab-render",
            Self::Settings => "inspector-tab-settings",
        }
    }

    #[inline]
    pub const fn default_title(self) -> &'static str {
        match self {
            Self::Fractal => "Fractal",
            Self::Calculation => "Calculation",
            Self::Position => "Position",
            Self::Color => "Color",
            Self::Filters => "Filters",
            Self::History => "History",
            Self::Bookmarks => "Bookmarks",
            Self::Render => "Render",
            Self::Settings => "Settings",
        }
    }
}

/// A part of an Inspector tab that a menu item can open.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum InspectorPart {
    UserFormula,
    Plane,
    InitialValue,
    OutsideColoring,
    InsideColoring,
    Iterations,
    Bailout,
    SolidGuessing,
    Periodicity,
    Rotation,
}

impl InspectorPart {
    pub const ALL: [InspectorPart; 10] = [
        Self::UserFormula,
        Self::Plane,
        Self::InitialValue,
        Self::OutsideColoring,
        Self::InsideColoring,
        Self::Iterations,
        Self::Bailout,
        Self::SolidGuessing,
        Self::Periodicity,
        Self::Rotation,
    ];

    pub const fn tab(self) -> InspectorTab {
        match self {
            Self::UserFormula | Self::Plane | Self::InitialValue => InspectorTab::Fractal,
            Self::OutsideColoring | Self::InsideColoring => InspectorTab::Color,
            Self::Iterations | Self::Bailout | Self::SolidGuessing | Self::Periodicity => {
                InspectorTab::Calculation
            }
            Self::Rotation => InspectorTab::Filters,
        }
    }
}

/// A menu that a key opens in the middle of the window, as in XaoS.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum KeyMenu {
    File,
    Filters,
    Formula,
    OutsideColoring,
    InsideColoring,
    Plane,
    Examples,
}

impl KeyMenu {
    pub const ALL: [Self; 7] = [
        Self::File,
        Self::Filters,
        Self::Formula,
        Self::OutsideColoring,
        Self::InsideColoring,
        Self::Plane,
        Self::Examples,
    ];

    /// The key and the English text of the title.
    pub const fn title(self) -> (&'static str, &'static str) {
        match self {
            Self::File => ("menu-file", "File"),
            Self::Filters => ("inspector-tab-filters", "Filters"),
            Self::OutsideColoring => ("color-outcoloring", "Outside Coloring"),
            Self::InsideColoring => ("color-incoloring", "Inside Coloring"),
            Self::Plane => ("formula-plane-heading", "Complex Plane"),
            Self::Formula => ("formula-gallery-heading", "Formula Gallery"),
            Self::Examples => ("examples-heading", "Examples"),
        }
    }
}

/// Errors produced when registering inspector sections, canvas overlays, or drop handlers.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum RegistryError {
    EmptyId,
    DuplicateSectionId(String),
    DuplicateOverlayId(String),
    DuplicateDropHandlerId(String),
}

impl fmt::Display for RegistryError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::EmptyId => f.write_str("registry entry id must not be empty"),
            Self::DuplicateSectionId(id) => write!(f, "duplicate inspector section id '{id}'"),
            Self::DuplicateOverlayId(id) => write!(f, "duplicate canvas overlay id '{id}'"),
            Self::DuplicateDropHandlerId(id) => write!(f, "duplicate drop handler id '{id}'"),
        }
    }
}

impl std::error::Error for RegistryError {}

/// Context passed to [`InspectorSection::show`].
pub struct InspectorUiContext<'a> {
    pub active_tab: InspectorTab,
    pub locale: &'a str,
    pub localizer: &'a Localizer,
    /// A section sets it to open a menu.
    pub open_menu: Option<KeyMenu>,
    /// The setting of that name, which the history changes.
    pub history_previews: bool,
    #[cfg(feature = "gui")]
    pub ui: Option<&'a mut egui::Ui>,
}

impl<'a> InspectorUiContext<'a> {
    /// Creates a headless context for unit tests or non-GUI callers.
    pub fn headless(active_tab: InspectorTab, localizer: &'a Localizer) -> Self {
        Self {
            active_tab,
            locale: localizer.active_locale(),
            localizer,
            open_menu: None,
            history_previews: false,
            #[cfg(feature = "gui")]
            ui: None,
        }
    }

    /// Creates a context backed by a live `egui::Ui`.
    #[cfg(feature = "gui")]
    pub fn with_egui(
        active_tab: InspectorTab,
        localizer: &'a Localizer,
        ui: &'a mut egui::Ui,
    ) -> Self {
        Self {
            active_tab,
            locale: localizer.active_locale(),
            localizer,
            open_menu: None,
            history_previews: false,
            ui: Some(ui),
        }
    }

    #[inline]
    pub fn t(&self, key: &str, fallback: &str) -> String {
        self.localizer.text_or(key, fallback)
    }

    #[inline]
    pub fn t_args(&self, key: &str, fallback: &str, args: &[(&str, &str)]) -> String {
        self.localizer.text_args(key, fallback, args)
    }
}

/// Pluggable section rendered inside one of the [`InspectorTab`] panels.
pub trait InspectorSection: Send {
    fn id(&self) -> &'static str;
    fn tab(&self) -> InspectorTab;
    fn title_key(&self) -> &'static str;
    fn default_title(&self) -> &'static str {
        self.title_key()
    }
    fn order(&self) -> i32 {
        0
    }
    fn show(&mut self, ctx: &mut InspectorUiContext<'_>, session: &mut SessionController);
}

/// Registry holding Inspector sections ordered deterministically by `(tab, order, id)`.
#[derive(Default)]
pub struct InspectorRegistry {
    sections: Vec<Box<dyn InspectorSection>>,
    ids: HashSet<&'static str>,
}

impl InspectorRegistry {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn register_section(
        &mut self,
        section: Box<dyn InspectorSection>,
    ) -> Result<(), RegistryError> {
        let id = section.id();
        if id.trim().is_empty() {
            return Err(RegistryError::EmptyId);
        }
        if !self.ids.insert(id) {
            return Err(RegistryError::DuplicateSectionId(id.to_string()));
        }
        self.sections.push(section);
        self.sections.sort_by_key(|s| (s.tab(), s.order(), s.id()));
        Ok(())
    }

    pub fn sections_for_tab(&self, tab: InspectorTab) -> Vec<&dyn InspectorSection> {
        self.sections
            .iter()
            .filter(|s| s.tab() == tab)
            .map(|s| s.as_ref())
            .collect()
    }

    pub fn show_tab(
        &mut self,
        tab: InspectorTab,
        ctx: &mut InspectorUiContext<'_>,
        session: &mut SessionController,
    ) {
        ctx.active_tab = tab;
        for section in &mut self.sections {
            if section.tab() == tab {
                section.show(ctx, session);
            }
        }
    }

    pub fn has_sections(&self, tab: InspectorTab) -> bool {
        self.sections.iter().any(|s| s.tab() == tab)
    }

    pub fn section_ids(&self) -> Vec<&'static str> {
        self.sections.iter().map(|s| s.id()).collect()
    }

    #[inline]
    pub fn len(&self) -> usize {
        self.sections.len()
    }

    #[inline]
    pub fn is_empty(&self) -> bool {
        self.sections.is_empty()
    }
}

/// Logical canvas bounds in UI points.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct CanvasRect {
    pub x: f32,
    pub y: f32,
    pub width: f32,
    pub height: f32,
}

impl CanvasRect {
    #[inline]
    pub const fn new(x: f32, y: f32, width: f32, height: f32) -> Self {
        Self {
            x,
            y,
            width,
            height,
        }
    }
}

/// Context passed to [`CanvasOverlay::paint`] with HiDPI logical/physical coordinate helpers.
pub struct CanvasOverlayContext<'a> {
    pub canvas_rect: CanvasRect,
    /// The part of the canvas that the Inspector doesn't cover, for what must stay visible.
    pub free_rect: CanvasRect,
    pub framebuffer_size: (usize, usize),
    pub pixels_per_point: f32,
    pub zen_mode: bool,
    pub locale: &'a str,
    /// For overlays that show text. English without it.
    pub localizer: Option<&'a Localizer>,
    #[cfg(feature = "gui")]
    pub painter: Option<&'a egui::Painter>,
}

impl<'a> CanvasOverlayContext<'a> {
    /// Creates a headless overlay context for unit tests or non-GUI callers.
    pub fn headless(
        canvas_rect: CanvasRect,
        framebuffer_size: (usize, usize),
        pixels_per_point: f32,
        zen_mode: bool,
        locale: &'a str,
    ) -> Self {
        Self {
            canvas_rect,
            free_rect: canvas_rect,
            framebuffer_size,
            pixels_per_point,
            zen_mode,
            locale,
            localizer: None,
            #[cfg(feature = "gui")]
            painter: None,
        }
    }

    /// Creates an overlay context backed by a live `egui::Painter`.
    #[cfg(feature = "gui")]
    pub fn with_egui(
        canvas_rect: CanvasRect,
        framebuffer_size: (usize, usize),
        pixels_per_point: f32,
        zen_mode: bool,
        locale: &'a str,
        painter: &'a egui::Painter,
    ) -> Self {
        Self {
            canvas_rect,
            free_rect: canvas_rect,
            framebuffer_size,
            pixels_per_point,
            zen_mode,
            locale,
            localizer: None,
            painter: Some(painter),
        }
    }

    /// Maps a logical UI coordinate `(logical_x, logical_y)` inside `canvas_rect`
    /// to physical framebuffer pixel coordinates `(px_x, px_y)`.
    pub fn logical_to_physical(&self, logical_x: f32, logical_y: f32) -> (f64, f64) {
        if self.canvas_rect.width <= 0.0 || self.canvas_rect.height <= 0.0 {
            let ppp = if self.pixels_per_point.is_finite() && self.pixels_per_point > 0.0 {
                self.pixels_per_point as f64
            } else {
                1.0
            };
            return (
                (logical_x - self.canvas_rect.x) as f64 * ppp,
                (logical_y - self.canvas_rect.y) as f64 * ppp,
            );
        }
        let u = (logical_x - self.canvas_rect.x) as f64 / self.canvas_rect.width as f64;
        let v = (logical_y - self.canvas_rect.y) as f64 / self.canvas_rect.height as f64;
        (
            u * self.framebuffer_size.0 as f64,
            v * self.framebuffer_size.1 as f64,
        )
    }

    /// Maps a physical framebuffer pixel coordinate `(px_x, px_y)` back to logical UI points.
    pub fn physical_to_logical(&self, px_x: f64, px_y: f64) -> (f32, f32) {
        if self.framebuffer_size.0 == 0 || self.framebuffer_size.1 == 0 {
            let ppp = if self.pixels_per_point.is_finite() && self.pixels_per_point > 0.0 {
                self.pixels_per_point as f64
            } else {
                1.0
            };
            return (
                self.canvas_rect.x + (px_x / ppp) as f32,
                self.canvas_rect.y + (px_y / ppp) as f32,
            );
        }
        let u = px_x / self.framebuffer_size.0 as f64;
        let v = px_y / self.framebuffer_size.1 as f64;
        (
            self.canvas_rect.x + (u * self.canvas_rect.width as f64) as f32,
            self.canvas_rect.y + (v * self.canvas_rect.height as f64) as f32,
        )
    }
}

/// Non-destructive overlay layer painted over the fractal canvas (HUD, zoom box, crop frame, grid).
pub trait CanvasOverlay: Send {
    fn id(&self) -> &'static str;
    fn z_order(&self) -> i32 {
        0
    }
    fn visible_in_zen_mode(&self) -> bool {
        false
    }
    fn is_enabled(&self, _session: &SessionController) -> bool {
        true
    }
    fn paint(&mut self, ctx: &mut CanvasOverlayContext<'_>, session: &SessionController);
}

/// Registry holding [`CanvasOverlay`] layers sorted by ascending `(z_order, id)`.
#[derive(Default)]
pub struct OverlayRegistry {
    overlays: Vec<Box<dyn CanvasOverlay>>,
    ids: HashSet<&'static str>,
}

impl OverlayRegistry {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn register_overlay(
        &mut self,
        overlay: Box<dyn CanvasOverlay>,
    ) -> Result<(), RegistryError> {
        let id = overlay.id();
        if id.trim().is_empty() {
            return Err(RegistryError::EmptyId);
        }
        if !self.ids.insert(id) {
            return Err(RegistryError::DuplicateOverlayId(id.to_string()));
        }
        self.overlays.push(overlay);
        self.overlays.sort_by_key(|o| (o.z_order(), o.id()));
        Ok(())
    }

    pub fn paint_all(&mut self, ctx: &mut CanvasOverlayContext<'_>, session: &SessionController) {
        for overlay in &mut self.overlays {
            if !overlay.is_enabled(session) {
                continue;
            }
            if ctx.zen_mode && !overlay.visible_in_zen_mode() {
                continue;
            }
            overlay.paint(ctx, session);
        }
    }

    pub fn overlay_ids(&self) -> Vec<&'static str> {
        self.overlays.iter().map(|o| o.id()).collect()
    }

    #[inline]
    pub fn len(&self) -> usize {
        self.overlays.len()
    }

    #[inline]
    pub fn is_empty(&self) -> bool {
        self.overlays.is_empty()
    }
}

/// Metadata and optional in-memory bytes for a file dropped onto the studio window.
#[derive(Clone, Debug)]
pub struct DroppedFile {
    pub path: Option<PathBuf>,
    pub name: String,
    pub bytes: Option<Vec<u8>>,
}

impl DroppedFile {
    pub fn from_path(path: impl Into<PathBuf>) -> Self {
        let path = path.into();
        let name = path
            .file_name()
            .map(|n| n.to_string_lossy().into_owned())
            .unwrap_or_default();
        Self {
            path: Some(path),
            name,
            bytes: None,
        }
    }

    pub fn from_bytes(name: impl Into<String>, bytes: Vec<u8>) -> Self {
        Self {
            path: None,
            name: name.into(),
            bytes: Some(bytes),
        }
    }

    /// Case-insensitive extension check that also accepts compound extensions.
    pub fn matches_extension(&self, ext: &str) -> bool {
        let needle = ext.trim().trim_start_matches('.').to_ascii_lowercase();
        if needle.is_empty() {
            return false;
        }
        let target = if !self.name.is_empty() {
            self.name.as_str()
        } else if let Some(ref path) = self.path {
            path.to_str().unwrap_or("")
        } else {
            ""
        };
        let lower = target.to_ascii_lowercase();
        let suffix = format!(".{needle}");
        lower.ends_with(&suffix) && lower.len() > suffix.len()
    }
}

/// Result returned by a [`DropHandler`] when processing a dropped file.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum DropOutcome {
    /// The name of what was loaded, if it isn't that of the file.
    Handled(Option<String>),
    Ignored,
}

/// Pluggable drag-and-drop file handler (scenes, scripts, PNG metadata, formulas).
pub trait DropHandler: Send {
    fn id(&self) -> &'static str;
    fn priority(&self) -> i32 {
        0
    }
    fn supported_extensions(&self) -> &'static [&'static str];
    fn can_handle(&self, file: &DroppedFile) -> bool {
        self.supported_extensions()
            .iter()
            .any(|ext| file.matches_extension(ext))
    }
    fn handle_drop(
        &mut self,
        file: &DroppedFile,
        session: &mut SessionController,
    ) -> Result<DropOutcome, String>;
}

/// Registry dispatching dropped files to handlers ordered by descending priority, then id.
#[derive(Default)]
pub struct DropRegistry {
    handlers: Vec<Box<dyn DropHandler>>,
    ids: HashSet<&'static str>,
}

impl DropRegistry {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn register_handler(&mut self, handler: Box<dyn DropHandler>) -> Result<(), RegistryError> {
        let id = handler.id();
        if id.trim().is_empty() {
            return Err(RegistryError::EmptyId);
        }
        if !self.ids.insert(id) {
            return Err(RegistryError::DuplicateDropHandlerId(id.to_string()));
        }
        self.handlers.push(handler);
        self.handlers.sort_by(|a, b| {
            b.priority()
                .cmp(&a.priority())
                .then_with(|| a.id().cmp(b.id()))
        });
        Ok(())
    }

    pub fn dispatch_drop(
        &mut self,
        file: &DroppedFile,
        session: &mut SessionController,
    ) -> Result<DropOutcome, String> {
        for handler in &mut self.handlers {
            if !handler.can_handle(file) {
                continue;
            }
            if let DropOutcome::Handled(msg) = handler.handle_drop(file, session)? {
                return Ok(DropOutcome::Handled(msg));
            }
        }
        Ok(DropOutcome::Ignored)
    }

    pub fn handler_ids(&self) -> Vec<&'static str> {
        self.handlers.iter().map(|h| h.id()).collect()
    }

    #[inline]
    pub fn len(&self) -> usize {
        self.handlers.len()
    }

    #[inline]
    pub fn is_empty(&self) -> bool {
        self.handlers.is_empty()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::{Arc, Mutex};

    struct StubSection {
        id: &'static str,
        tab: InspectorTab,
        order: i32,
        log: Arc<Mutex<Vec<&'static str>>>,
    }

    impl InspectorSection for StubSection {
        fn id(&self) -> &'static str {
            self.id
        }
        fn tab(&self) -> InspectorTab {
            self.tab
        }
        fn title_key(&self) -> &'static str {
            self.id
        }
        fn order(&self) -> i32 {
            self.order
        }
        fn show(&mut self, _ctx: &mut InspectorUiContext<'_>, _session: &mut SessionController) {
            self.log.lock().unwrap().push(self.id);
        }
    }

    struct StubOverlay {
        id: &'static str,
        z_order: i32,
        zen: bool,
        enabled: bool,
        log: Arc<Mutex<Vec<&'static str>>>,
    }

    impl CanvasOverlay for StubOverlay {
        fn id(&self) -> &'static str {
            self.id
        }
        fn z_order(&self) -> i32 {
            self.z_order
        }
        fn visible_in_zen_mode(&self) -> bool {
            self.zen
        }
        fn is_enabled(&self, _session: &SessionController) -> bool {
            self.enabled
        }
        fn paint(&mut self, _ctx: &mut CanvasOverlayContext<'_>, _session: &SessionController) {
            self.log.lock().unwrap().push(self.id);
        }
    }

    struct StubDropHandler {
        id: &'static str,
        priority: i32,
        exts: &'static [&'static str],
        handle: bool,
    }

    impl DropHandler for StubDropHandler {
        fn id(&self) -> &'static str {
            self.id
        }
        fn priority(&self) -> i32 {
            self.priority
        }
        fn supported_extensions(&self) -> &'static [&'static str] {
            self.exts
        }
        fn handle_drop(
            &mut self,
            _file: &DroppedFile,
            _session: &mut SessionController,
        ) -> Result<DropOutcome, String> {
            if self.handle {
                Ok(DropOutcome::Handled(Some(self.id.to_string())))
            } else {
                Ok(DropOutcome::Ignored)
            }
        }
    }

    #[test]
    fn inspector_registry_orders_by_tab_and_rejects_duplicate_ids() {
        let log = Arc::new(Mutex::new(Vec::new()));
        let mut reg = InspectorRegistry::new();
        assert!(reg.is_empty());

        reg.register_section(Box::new(StubSection {
            id: "view.b",
            tab: InspectorTab::Position,
            order: 10,
            log: Arc::clone(&log),
        }))
        .unwrap();
        reg.register_section(Box::new(StubSection {
            id: "view.a",
            tab: InspectorTab::Position,
            order: -5,
            log: Arc::clone(&log),
        }))
        .unwrap();
        reg.register_section(Box::new(StubSection {
            id: "color.main",
            tab: InspectorTab::Color,
            order: 0,
            log: Arc::clone(&log),
        }))
        .unwrap();

        assert_eq!(
            reg.register_section(Box::new(StubSection {
                id: "view.a",
                tab: InspectorTab::Position,
                order: 0,
                log: Arc::clone(&log),
            })),
            Err(RegistryError::DuplicateSectionId("view.a".to_string()))
        );
        assert_eq!(
            reg.register_section(Box::new(StubSection {
                id: "",
                tab: InspectorTab::Fractal,
                order: 0,
                log: Arc::clone(&log),
            })),
            Err(RegistryError::EmptyId)
        );

        assert!(reg.has_sections(InspectorTab::Position));
        assert!(reg.has_sections(InspectorTab::Color));
        assert!(!reg.has_sections(InspectorTab::Fractal));
        assert_eq!(reg.section_ids(), vec!["view.a", "view.b", "color.main"]);

        let mut session = SessionController::new();
        let loc = Localizer::for_locale("en-US");
        let mut ctx = InspectorUiContext::headless(InspectorTab::Fractal, &loc);
        reg.show_tab(InspectorTab::Position, &mut ctx, &mut session);
        assert_eq!(*log.lock().unwrap(), vec!["view.a", "view.b"]);
    }

    #[test]
    fn overlay_registry_z_order_zen_visibility_and_duplicate_rejection() {
        let log = Arc::new(Mutex::new(Vec::new()));
        let mut reg = OverlayRegistry::new();

        reg.register_overlay(Box::new(StubOverlay {
            id: "hud",
            z_order: 20,
            zen: false,
            enabled: true,
            log: Arc::clone(&log),
        }))
        .unwrap();
        reg.register_overlay(Box::new(StubOverlay {
            id: "zoom-box",
            z_order: 10,
            zen: true,
            enabled: true,
            log: Arc::clone(&log),
        }))
        .unwrap();
        reg.register_overlay(Box::new(StubOverlay {
            id: "disabled",
            z_order: 5,
            zen: true,
            enabled: false,
            log: Arc::clone(&log),
        }))
        .unwrap();

        assert_eq!(
            reg.register_overlay(Box::new(StubOverlay {
                id: "hud",
                z_order: 0,
                zen: false,
                enabled: true,
                log: Arc::clone(&log),
            })),
            Err(RegistryError::DuplicateOverlayId("hud".to_string()))
        );
        assert_eq!(reg.overlay_ids(), vec!["disabled", "zoom-box", "hud"]);

        let session = SessionController::new();
        let mut normal_ctx = CanvasOverlayContext::headless(
            CanvasRect::new(0.0, 0.0, 800.0, 600.0),
            (800, 600),
            1.0,
            false,
            "en-US",
        );
        reg.paint_all(&mut normal_ctx, &session);
        assert_eq!(*log.lock().unwrap(), vec!["zoom-box", "hud"]);

        log.lock().unwrap().clear();
        let mut zen_ctx = CanvasOverlayContext::headless(
            CanvasRect::new(0.0, 0.0, 800.0, 600.0),
            (800, 600),
            1.0,
            true,
            "en-US",
        );
        reg.paint_all(&mut zen_ctx, &session);
        assert_eq!(*log.lock().unwrap(), vec!["zoom-box"]);
    }

    #[test]
    fn canvas_overlay_context_hidpi_mapping_round_trips() {
        for scale in [1.0_f32, 1.5, 2.0] {
            let logical_w = 800.0_f32;
            let logical_h = 600.0_f32;
            let fb_w = (logical_w * scale) as usize;
            let fb_h = (logical_h * scale) as usize;
            let ctx = CanvasOverlayContext::headless(
                CanvasRect::new(24.0, 12.0, logical_w, logical_h),
                (fb_w, fb_h),
                scale,
                false,
                "en-US",
            );

            let (px, py) = ctx.logical_to_physical(224.0, 162.0);
            assert!((px - 200.0 * scale as f64).abs() < 1e-4);
            assert!((py - 150.0 * scale as f64).abs() < 1e-4);

            let (lx, ly) = ctx.physical_to_logical(px, py);
            assert!((lx - 224.0).abs() < 1e-3);
            assert!((ly - 162.0).abs() < 1e-3);
        }
    }

    #[test]
    fn drop_registry_priority_compound_extensions_and_duplicate_rejection() {
        let mut reg = DropRegistry::new();
        reg.register_handler(Box::new(StubDropHandler {
            id: "json-generic",
            priority: 1,
            exts: &["json"],
            handle: true,
        }))
        .unwrap();
        reg.register_handler(Box::new(StubDropHandler {
            id: "compound",
            priority: 10,
            exts: &[".scene.json"],
            handle: true,
        }))
        .unwrap();
        reg.register_handler(Box::new(StubDropHandler {
            id: "script-js",
            priority: 5,
            exts: &["js"],
            handle: true,
        }))
        .unwrap();
        reg.register_handler(Box::new(StubDropHandler {
            id: "skip-png",
            priority: 20,
            exts: &["png"],
            handle: false,
        }))
        .unwrap();

        assert_eq!(
            reg.register_handler(Box::new(StubDropHandler {
                id: "script-js",
                priority: 0,
                exts: &["js"],
                handle: true,
            })),
            Err(RegistryError::DuplicateDropHandlerId(
                "script-js".to_string()
            ))
        );
        assert_eq!(
            reg.handler_ids(),
            vec!["skip-png", "compound", "script-js", "json-generic"]
        );

        let mut session = SessionController::new();
        let scene = DroppedFile::from_path("/tmp/deep.SCENE.JSON");
        assert_eq!(
            reg.dispatch_drop(&scene, &mut session).unwrap(),
            DropOutcome::Handled(Some("compound".to_string()))
        );

        let no_dot = DroppedFile::from_bytes("myjs", vec![]);
        assert!(!no_dot.matches_extension("js"));
        assert_eq!(
            reg.dispatch_drop(&no_dot, &mut session).unwrap(),
            DropOutcome::Ignored
        );

        let ignored_png = DroppedFile::from_path("/tmp/test.png");
        assert_eq!(
            reg.dispatch_drop(&ignored_png, &mut session).unwrap(),
            DropOutcome::Ignored
        );
    }
}
