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

//! Main `eframe`/`egui` studio application shell (`wgpu` backend).

use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use egui::{
    Align2, Area, Color32, CornerRadius, FontId, Frame, Id, Margin, Order, Pos2, Rect, RichText,
    Sense, Stroke, StrokeKind, TextureHandle, TextureOptions, Vec2, ViewportCommand,
};
use xaos_core::bigfixed::BigFixed;
use xaos_core::fractal::{FractalMode, JuliaPreviewRenderer};
use xaos_core::nav::{JuliaExplorerMode, SessionController};
use xaos_core::viewport::{parse_zoom_target, ZoomTarget};

use crate::commands::{CommandRegistry, KeyCode, Modifiers, Shortcut, UiEffect};
use crate::gui::hud::{self, HudAction};
use crate::gui::inspector;
use crate::gui::menus::{CommandPalette, MenuBarController};
use crate::gui::overlays::{
    julia_pip_card_rect, JuliaExplorerOverlay, JuliaOverlayState, OrbitInspectorOverlay,
    OrbitOverlayState, JULIA_PIP_HEADER_HEIGHT,
};
use crate::gui::platform;
use crate::gui::registry::{
    CanvasOverlayContext, CanvasRect, DropOutcome, DropRegistry, DroppedFile, InspectorRegistry,
    InspectorTab, InspectorUiContext, OverlayRegistry,
};
use crate::gui::render_thread::{pack_truecolor_to_rgba, RenderRequest, RenderWorker};
use crate::gui::theme::{apply_studio_theme, StudioTheme};
use crate::gui::tools::CanvasTools;
use crate::i18n::{install_fallback_fonts, Localizer, SUPPORTED_LOCALES};

const ZEN_HINT_DURATION: Duration = Duration::from_millis(2500);
const TOAST_DURATION: Duration = Duration::from_secs(3);

/// Translates an `egui` key press and modifier state into a platform-agnostic [`Shortcut`].
pub fn translate_egui_key(key: egui::Key, modifiers: egui::Modifiers) -> Option<Shortcut> {
    let key_code = match key {
        egui::Key::A => KeyCode::char('A'),
        egui::Key::B => KeyCode::char('B'),
        egui::Key::C => KeyCode::char('C'),
        egui::Key::D => KeyCode::char('D'),
        egui::Key::E => KeyCode::char('E'),
        egui::Key::F => KeyCode::char('F'),
        egui::Key::G => KeyCode::char('G'),
        egui::Key::H => KeyCode::char('H'),
        egui::Key::I => KeyCode::char('I'),
        egui::Key::J => KeyCode::char('J'),
        egui::Key::K => KeyCode::char('K'),
        egui::Key::L => KeyCode::char('L'),
        egui::Key::M => KeyCode::char('M'),
        egui::Key::N => KeyCode::char('N'),
        egui::Key::O => KeyCode::char('O'),
        egui::Key::P => KeyCode::char('P'),
        egui::Key::Q => KeyCode::char('Q'),
        egui::Key::R => KeyCode::char('R'),
        egui::Key::S => KeyCode::char('S'),
        egui::Key::T => KeyCode::char('T'),
        egui::Key::U => KeyCode::char('U'),
        egui::Key::V => KeyCode::char('V'),
        egui::Key::W => KeyCode::char('W'),
        egui::Key::X => KeyCode::char('X'),
        egui::Key::Y => KeyCode::char('Y'),
        egui::Key::Z => KeyCode::char('Z'),
        egui::Key::Num0 => KeyCode::Char('0'),
        egui::Key::Num1 => KeyCode::Char('1'),
        egui::Key::Num2 => KeyCode::Char('2'),
        egui::Key::Num3 => KeyCode::Char('3'),
        egui::Key::Num4 => KeyCode::Char('4'),
        egui::Key::Num5 => KeyCode::Char('5'),
        egui::Key::Num6 => KeyCode::Char('6'),
        egui::Key::Num7 => KeyCode::Char('7'),
        egui::Key::Num8 => KeyCode::Char('8'),
        egui::Key::Num9 => KeyCode::Char('9'),
        egui::Key::Tab => KeyCode::Tab,
        egui::Key::Space => KeyCode::Space,
        egui::Key::Escape => KeyCode::Escape,
        egui::Key::Enter => KeyCode::Enter,
        egui::Key::ArrowUp => KeyCode::Up,
        egui::Key::ArrowDown => KeyCode::Down,
        egui::Key::ArrowLeft => KeyCode::Left,
        egui::Key::ArrowRight => KeyCode::Right,
        egui::Key::Plus => KeyCode::Plus,
        egui::Key::Equals => KeyCode::Plus,
        egui::Key::Minus => KeyCode::Minus,
        egui::Key::Slash => KeyCode::Slash,
        egui::Key::F11 => KeyCode::F11,
        _ => return None,
    };

    let mods = Modifiers {
        primary: modifiers.command,
        shift: modifiers.shift,
        alt: modifiers.alt,
    };
    Some(Shortcut::new(mods, key_code))
}

/// Primary `eframe` studio shell hosting the full-bleed canvas, render worker,
/// clickable HUD pill, direct-manipulation canvas tools, lean menu bar,
/// Command Palette, drag-and-drop hooks, and collapsible Inspector.
pub struct XaosApp {
    session: SessionController,
    commands: CommandRegistry,
    inspector_registry: InspectorRegistry,
    overlay_registry: OverlayRegistry,
    drop_registry: DropRegistry,
    render_worker: RenderWorker,
    menu_bar: MenuBarController,
    command_palette: CommandPalette,
    tools: CanvasTools,
    canvas_texture: Option<TextureHandle>,
    julia_renderer: JuliaPreviewRenderer,
    julia_texture: Option<TextureHandle>,
    julia_rgba_scratch: Vec<u8>,
    orbit_overlay_state: Arc<Mutex<OrbitOverlayState>>,
    julia_overlay_state: Arc<Mutex<JuliaOverlayState>>,
    last_hover_complex: Option<(BigFixed, BigFixed)>,
    last_fb_size: (usize, usize),
    request_gen: u64,
    zen_mode: bool,
    zen_hint_until: Option<Instant>,
    fullscreen: bool,
    inspector_open: bool,
    active_tab: InspectorTab,
    hud_visible: bool,
    theme: StudioTheme,
    localizer: Localizer,
    show_about: bool,
    show_shortcuts: bool,
    status_toast: Option<(String, Instant)>,
    last_tick: Instant,
}

impl XaosApp {
    pub fn new(cc: &eframe::CreationContext<'_>, initial_target: Option<ZoomTarget>) -> Self {
        let theme = StudioTheme::Dark;
        apply_studio_theme(&cc.egui_ctx, theme);
        let _loaded_fonts = install_fallback_fonts(&cc.egui_ctx);
        let localizer = Localizer::detect_system();

        let commands = CommandRegistry::with_defaults();
        let menu_bar = MenuBarController::new(&commands, &cc.egui_ctx);

        let egui_ctx = cc.egui_ctx.clone();
        let render_worker = RenderWorker::spawn(
            1280,
            800,
            Arc::new(move || {
                egui_ctx.request_repaint();
            }),
        );

        let mut session = SessionController::new();
        let mut status_toast = None;
        if let Some(target) = initial_target {
            let msg = session.apply_target(target);
            status_toast = Some((msg, Instant::now() + TOAST_DURATION));
        }

        let mut inspector_registry = InspectorRegistry::new();
        inspector::register_default_sections(&mut inspector_registry)
            .expect("default inspector sections must register cleanly");

        let orbit_overlay_state = Arc::new(Mutex::new(OrbitOverlayState::default()));
        let julia_overlay_state = Arc::new(Mutex::new(JuliaOverlayState {
            seed: (-0.7, 0.27015),
            locked: false,
            last_rect: None,
            pip_texture_id: None,
            pip_rect: None,
        }));
        let mut overlay_registry = OverlayRegistry::new();
        overlay_registry
            .register_overlay(Box::new(OrbitInspectorOverlay::new(Arc::clone(
                &orbit_overlay_state,
            ))))
            .expect("orbit inspector overlay must register cleanly");
        overlay_registry
            .register_overlay(Box::new(JuliaExplorerOverlay::new(Arc::clone(
                &julia_overlay_state,
            ))))
            .expect("julia explorer overlay must register cleanly");

        let mut drop_registry = DropRegistry::new();
        drop_registry
            .register_handler(Box::new(crate::gui::inspector::PaletteDropHandler))
            .expect("palette drop handler must register cleanly");

        Self {
            session,
            commands,
            inspector_registry,
            overlay_registry,
            drop_registry,
            render_worker,
            menu_bar,
            command_palette: CommandPalette::new(),
            tools: CanvasTools::new(),
            canvas_texture: None,
            julia_renderer: JuliaPreviewRenderer::new(),
            julia_texture: None,
            julia_rgba_scratch: Vec::new(),
            orbit_overlay_state,
            julia_overlay_state,
            last_hover_complex: None,
            last_fb_size: (0, 0),
            request_gen: 0,
            zen_mode: false,
            zen_hint_until: None,
            fullscreen: false,
            inspector_open: false,
            active_tab: InspectorTab::View,
            hud_visible: true,
            theme,
            localizer,
            show_about: false,
            show_shortcuts: false,
            status_toast,
            last_tick: Instant::now(),
        }
    }

    fn show_toast(&mut self, msg: impl Into<String>) {
        self.status_toast = Some((msg.into(), Instant::now() + TOAST_DURATION));
    }

    fn apply_ui_effect(&mut self, effect: UiEffect, ctx: &egui::Context) {
        match effect {
            UiEffect::None => {}
            UiEffect::ToggleZenMode => {
                self.zen_mode = !self.zen_mode;
                if self.zen_mode {
                    self.zen_hint_until = Some(Instant::now() + ZEN_HINT_DURATION);
                } else {
                    self.zen_hint_until = None;
                }
            }
            UiEffect::ToggleFullscreen => {
                self.fullscreen = !self.fullscreen;
                ctx.send_viewport_cmd(ViewportCommand::Fullscreen(self.fullscreen));
            }
            UiEffect::ToggleInspector => {
                self.inspector_open = !self.inspector_open;
                if self.inspector_open {
                    self.zen_mode = false;
                    self.zen_hint_until = None;
                }
            }
            UiEffect::ToggleHud => {
                self.hud_visible = !self.hud_visible;
            }
            UiEffect::FocusInspectorTab(tab) => {
                self.active_tab = tab;
                self.inspector_open = true;
                self.zen_mode = false;
                self.zen_hint_until = None;
            }
            UiEffect::OpenCommandPalette => {
                self.command_palette.toggle();
            }
            UiEffect::OpenFileDialog => {
                if let Some(path) = platform::open_file_dialog() {
                    let dropped = DroppedFile::from_path(path);
                    self.dispatch_dropped_file(&dropped);
                }
            }
            UiEffect::SaveSnapshotDialog => {
                if let Some(path) = platform::save_snapshot_dialog() {
                    let dump = self.session.format_coordinates_dump();
                    match std::fs::write(&path, dump) {
                        Ok(()) => self.show_toast(format!("Saved {}", path.display())),
                        Err(e) => self.show_toast(format!("Save failed: {e}")),
                    }
                }
            }
            UiEffect::CopyCoordinates(text) => match platform::copy_to_clipboard(&text) {
                Ok(()) => self.show_toast("Coordinates copied to clipboard"),
                Err(e) => self.show_toast(format!("Copy failed: {e}")),
            },
            UiEffect::RequestPasteCoordinates => match platform::paste_from_clipboard() {
                Ok(text) => match parse_zoom_target(text.trim()) {
                    Ok(target) => {
                        let msg = self.session.apply_target(target);
                        self.show_toast(msg);
                    }
                    Err(e) => self.show_toast(format!("Invalid clipboard coords: {e}")),
                },
                Err(e) => self.show_toast(format!("Paste failed: {e}")),
            },
            UiEffect::DumpCoordinates(text) => {
                println!("{text}");
                self.show_toast("Center coordinates printed to stdout");
            }
            UiEffect::ShowAbout => {
                self.show_about = !self.show_about;
            }
            UiEffect::ShowShortcuts => {
                self.show_shortcuts = !self.show_shortcuts;
            }
            UiEffect::ToggleJuliaMode => {
                self.session
                    .toggle_julia_mode(self.last_hover_complex.clone());
                let msg = match &self.session.state().mode {
                    FractalMode::Parameter => "Switched to Parameter mode".to_string(),
                    FractalMode::Julia { seed_re, seed_im } => format!(
                        "Switched to Julia mode (c = {:.4} {:+.4}i)",
                        seed_re.to_f64(),
                        seed_im.to_f64()
                    ),
                };
                self.show_toast(msg);
            }
            UiEffect::Quit => {
                ctx.send_viewport_cmd(ViewportCommand::Close);
            }
            UiEffect::CustomAction { id } => {
                self.show_toast(format!("Executed '{id}'"));
            }
        }
    }

    fn dispatch_dropped_file(&mut self, file: &DroppedFile) {
        match self.drop_registry.dispatch_drop(file, &mut self.session) {
            Ok(DropOutcome::Handled(Some(msg))) => self.show_toast(msg),
            Ok(DropOutcome::Handled(None)) => self.show_toast(format!("Opened {}", file.name)),
            Ok(DropOutcome::Ignored) => {
                self.show_toast(format!("Unsupported file type: {}", file.name));
            }
            Err(e) => self.show_toast(format!("Drop error: {e}")),
        }
    }

    fn poll_render_worker(&mut self, ctx: &egui::Context) {
        if let Some(frame) = self.render_worker.take_latest_frame() {
            self.session.record_frame_stats(frame.stats, frame.frame_ms);
            let image =
                egui::ColorImage::from_rgba_unmultiplied([frame.width, frame.height], &frame.rgba);
            if let Some(tex) = self.canvas_texture.as_mut() {
                tex.set(image, TextureOptions::LINEAR);
            } else {
                self.canvas_texture = Some(ctx.load_texture(
                    "fractal_canvas",
                    image,
                    TextureOptions::LINEAR,
                ));
            }
            self.render_worker.recycle_rgba(frame.rgba);
        }
    }

    fn poll_native_menus(&mut self, ctx: &egui::Context) {
        for id in self.menu_bar.poll_native_events() {
            match self.commands.dispatch_by_id(&id, &mut self.session) {
                Ok(effect) => self.apply_ui_effect(effect, ctx),
                Err(e) => self.show_toast(format!("Menu command error: {e}")),
            }
        }
    }

    fn handle_dropped_files(&mut self, ctx: &egui::Context) {
        let dropped = ctx.input(|i| i.raw.dropped_files.clone());
        for raw in dropped {
            let file = if let Some(path) = raw.path {
                DroppedFile::from_path(path)
            } else if let Some(bytes) = raw.bytes {
                DroppedFile::from_bytes(raw.name, bytes.to_vec())
            } else {
                DroppedFile {
                    path: None,
                    name: raw.name,
                    bytes: None,
                }
            };
            self.dispatch_dropped_file(&file);
        }
    }

    fn handle_keyboard_shortcuts(&mut self, ctx: &egui::Context) {
        let text_input_focused = ctx.wants_keyboard_input();

        // Consume Tab before egui uses it for widget focus traversal when no text input is focused.
        if !text_input_focused
            && ctx.input_mut(|i| i.consume_key(egui::Modifiers::NONE, egui::Key::Tab))
        {
            let tab_sc = Shortcut::single(KeyCode::Tab);
            if let Some(spec) = self.commands.lookup_shortcut(tab_sc, false) {
                let cmd = spec.command.clone();
                if let Ok(effect) = self.commands.dispatch(&cmd, &mut self.session) {
                    self.apply_ui_effect(effect, ctx);
                }
            }
        }

        let key_events: Vec<(egui::Key, egui::Modifiers)> = ctx.input(|i| {
            i.events
                .iter()
                .filter_map(|ev| match ev {
                    egui::Event::Key {
                        key,
                        pressed: true,
                        modifiers,
                        ..
                    } => Some((*key, *modifiers)),
                    _ => None,
                })
                .collect()
        });

        for (key, modifiers) in key_events {
            if key == egui::Key::Escape {
                if self.command_palette.is_open() {
                    self.command_palette.close();
                } else if self.show_about {
                    self.show_about = false;
                } else if self.show_shortcuts {
                    self.show_shortcuts = false;
                } else if self.tools.cancel_zoom_box() {
                    self.show_toast("Zoom box cancelled");
                } else if self.zen_mode {
                    self.zen_mode = false;
                    self.zen_hint_until = None;
                } else if self.session.cancel_auto_zoom() {
                    self.show_toast("Auto-zoom cancelled");
                }
                continue;
            }

            if key == egui::Key::Tab && !text_input_focused {
                continue;
            }

            let Some(shortcut) = translate_egui_key(key, modifiers) else {
                continue;
            };
            let Some(spec) = self.commands.lookup_shortcut(shortcut, text_input_focused) else {
                continue;
            };
            let cmd = spec.command.clone();
            match self.commands.dispatch(&cmd, &mut self.session) {
                Ok(effect) => self.apply_ui_effect(effect, ctx),
                Err(e) => self.show_toast(format!("Command error: {e}")),
            }
        }
    }

    fn render_inspector_sidebar(&mut self, ctx: &egui::Context) {
        if self.zen_mode || !self.inspector_open {
            return;
        }

        egui::SidePanel::right("studio_inspector")
            .resizable(true)
            .default_width(300.0)
            .min_width(240.0)
            .frame(Frame::side_top_panel(&ctx.style()).inner_margin(Margin::same(10)))
            .show(ctx, |ui| {
                ui.horizontal(|ui| {
                    ui.strong(self.localizer.text_or("ui-inspector", "Inspector"));
                    ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                        if ui
                            .small_button("X")
                            .on_hover_text("Close Inspector")
                            .clicked()
                        {
                            self.inspector_open = false;
                        }
                        egui::ComboBox::from_id_salt("studio_theme_picker")
                            .width(68.0)
                            .selected_text(self.theme.label())
                            .show_ui(ui, |ui| {
                                for theme in StudioTheme::ALL {
                                    if ui
                                        .selectable_value(&mut self.theme, theme, theme.label())
                                        .changed()
                                    {
                                        apply_studio_theme(ctx, self.theme);
                                    }
                                }
                            });
                        let active_code = self.localizer.active_locale();
                        let active_name = self.localizer.active_info().native_name;
                        egui::ComboBox::from_id_salt("studio_locale_picker")
                            .width(86.0)
                            .selected_text(active_name)
                            .show_ui(ui, |ui| {
                                for loc in SUPPORTED_LOCALES {
                                    if ui
                                        .selectable_label(loc.code == active_code, loc.native_name)
                                        .clicked()
                                    {
                                        self.localizer.set_locale(loc.code);
                                    }
                                }
                            });
                    });
                });

                ui.add_space(6.0);
                ui.horizontal_wrapped(|ui| {
                    ui.spacing_mut().item_spacing = Vec2::new(4.0, 4.0);
                    for tab in InspectorTab::ALL {
                        let selected = self.active_tab == tab;
                        let label = self.localizer.text_or(tab.title_key(), tab.default_title());
                        if ui.selectable_label(selected, label).clicked() {
                            self.active_tab = tab;
                        }
                    }
                });
                ui.separator();

                egui::ScrollArea::vertical().show(ui, |ui| {
                    if self.inspector_registry.has_sections(self.active_tab) {
                        let mut ui_ctx = InspectorUiContext::with_egui(
                            self.active_tab,
                            self.localizer.active_locale(),
                            ui,
                        );
                        self.inspector_registry
                            .show_tab(self.active_tab, &mut ui_ctx, &mut self.session);
                    } else {
                        ui.add_space(12.0);
                        ui.colored_label(
                            ui.visuals().weak_text_color(),
                            format!(
                                "{} controls will be added in upcoming phases.",
                                self.active_tab.default_title()
                            ),
                        );
                    }
                });
            });
    }

    fn render_canvas_panel(
        &mut self,
        ctx: &egui::Context,
        dt: f64,
    ) -> ((usize, usize), bool, bool) {
        let mut fb_size = self.last_fb_size.max((1, 1));
        let mut moved = false;
        let mut interactive = false;
        let mut hud_action = None;
        let mut toast_msg = None;
        let modal_open = self.command_palette.is_open() || self.show_about || self.show_shortcuts;

        egui::CentralPanel::default()
            .frame(Frame::NONE.fill(Color32::BLACK))
            .show(ctx, |ui| {
                let total_rect = ui.max_rect();
                let split_active = !self.zen_mode
                    && self.session.state().julia_explorer_mode == JuliaExplorerMode::SplitView;
                let (rect, split_rect_opt) = if split_active && total_rect.width() >= 480.0 {
                    let split_w = (total_rect.width() * 0.42).clamp(220.0, 520.0);
                    let main_rect = Rect::from_min_max(
                        total_rect.min,
                        Pos2::new(total_rect.max.x - split_w, total_rect.max.y),
                    );
                    let split_rect = Rect::from_min_max(
                        Pos2::new(main_rect.max.x, total_rect.min.y),
                        total_rect.max,
                    );
                    (main_rect, Some(split_rect))
                } else {
                    (total_rect, None)
                };

                let response = ui.interact(rect, Id::new("fractal_main_canvas"), Sense::click_and_drag());
                let ppp = ctx.pixels_per_point().max(0.5);
                let fb_w = (rect.width() * ppp).round().max(1.0) as usize;
                let fb_h = (rect.height() * ppp).round().max(1.0) as usize;
                fb_size = (fb_w, fb_h);

                let painter = ui.painter_at(rect);
                if let Some(tex) = &self.canvas_texture {
                    painter.image(
                        tex.id(),
                        rect,
                        Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)),
                        Color32::WHITE,
                    );
                } else {
                    painter.rect_filled(rect, CornerRadius::ZERO, Color32::BLACK);
                }

                let canvas_rect =
                    CanvasRect::new(rect.min.x, rect.min.y, rect.width(), rect.height());
                let mut overlay_ctx = CanvasOverlayContext::with_egui(
                    canvas_rect,
                    fb_size,
                    ppp,
                    self.zen_mode,
                    self.localizer.active_locale(),
                    &painter,
                );

                // Track hovered complex coordinate for Julia mode toggle, Julia Explorer, and Orbit Inspector.
                let complex_rect = self.session.viewport().complex_rect(fb_w, fb_h);
                let pointer_pos = ctx.input(|i| i.pointer.hover_pos());
                let pip_mode = !self.zen_mode
                    && self.session.state().julia_explorer_mode == JuliaExplorerMode::Pip;
                let pip_card_rect = pip_mode.then(|| julia_pip_card_rect(canvas_rect));
                let pip_hovered = pip_card_rect
                    .zip(pointer_pos)
                    .map_or(false, |(pr, p)| pr.contains(p));

                let mut hovered_f64 = None;
                if let Some(pos) = pointer_pos {
                    if rect.contains(pos) && !pip_hovered {
                        let (px, py) = overlay_ctx.logical_to_physical(pos.x, pos.y);
                        let (dx, dy) = self.session.viewport().pixel_offset(px, py, fb_w, fb_h);
                        let bx = self.session.viewport().center_x.add_f64(dx);
                        let by = self.session.viewport().center_y.add_f64(dy);
                        hovered_f64 = Some((bx.to_f64(), by.to_f64()));
                        self.last_hover_complex = Some((bx, by));
                    }
                }

                {
                    let mut orbit_guard = self
                        .orbit_overlay_state
                        .lock()
                        .unwrap_or_else(|e| e.into_inner());
                    orbit_guard.cursor_complex = hovered_f64.or_else(|| {
                        self.last_hover_complex
                            .as_ref()
                            .map(|(x, y)| (x.to_f64(), y.to_f64()))
                    });
                    orbit_guard.last_rect = Some(complex_rect.clone());
                }

                let explorer_active = !self.zen_mode
                    && self.session.state().julia_explorer_mode != JuliaExplorerMode::Off;
                let (julia_seed, julia_locked) = {
                    let mut jg = self
                        .julia_overlay_state
                        .lock()
                        .unwrap_or_else(|e| e.into_inner());
                    jg.last_rect = Some(complex_rect.clone());
                    if let FractalMode::Julia { seed_re, seed_im } = &self.session.state().mode {
                        jg.seed = (seed_re.to_f64(), seed_im.to_f64());
                    } else if !jg.locked {
                        if let Some(s) = hovered_f64 {
                            jg.seed = s;
                        }
                    }
                    (jg.seed, jg.locked)
                };

                if explorer_active {
                    let preview_dim = if split_rect_opt.is_some() { 256 } else { 224 };
                    let spec = self.session.state().fractal_spec();
                    let pixels = self.julia_renderer.render_julia(
                        &spec,
                        julia_seed.0,
                        julia_seed.1,
                        preview_dim,
                        preview_dim,
                        128,
                        self.session.active_palette(),
                        self.session.state().palette.smooth_coloring,
                        self.session.state().palette.phase,
                    );
                    pack_truecolor_to_rgba(pixels, &mut self.julia_rgba_scratch);
                    let image = egui::ColorImage::from_rgba_unmultiplied(
                        [preview_dim, preview_dim],
                        &self.julia_rgba_scratch,
                    );
                    let tex_id = if let Some(tex) = self.julia_texture.as_mut() {
                        tex.set(image, TextureOptions::LINEAR);
                        tex.id()
                    } else {
                        let tex = ctx.load_texture(
                            "julia_explorer_tex",
                            image,
                            TextureOptions::LINEAR,
                        );
                        let id = tex.id();
                        self.julia_texture = Some(tex);
                        id
                    };
                    let mut jg = self
                        .julia_overlay_state
                        .lock()
                        .unwrap_or_else(|e| e.into_inner());
                    jg.pip_texture_id = Some(tex_id);
                }

                let tool_res = self.tools.handle_input(
                    ctx,
                    rect,
                    &response,
                    &overlay_ctx,
                    &mut self.session,
                    dt,
                    modal_open || pip_hovered,
                );
                moved = tool_res.moved;
                interactive = tool_res.interactive;
                if let Some(t) = tool_res.toast {
                    toast_msg = Some(t);
                } else if tool_res.auto_zoom_finished {
                    toast_msg = Some(format!(
                        "Reached target ({:.2e}x)",
                        self.session.viewport().zoom_factor()
                    ));
                }

                self.overlay_registry
                    .paint_all(&mut overlay_ctx, &self.session);
                self.tools.paint(&painter, rect, &self.session);

                // Floating PiP header controls.
                if let Some(card_rect) = pip_card_rect {
                    let hdr_pos = card_rect.min;
                    let hdr_w = card_rect.width();
                    Area::new(Id::new("julia_pip_header"))
                        .order(Order::Foreground)
                        .fixed_pos(hdr_pos)
                        .show(ctx, |ui| {
                            ui.set_width(hdr_w);
                            ui.set_height(JULIA_PIP_HEADER_HEIGHT);
                            ui.horizontal(|ui| {
                                ui.add_space(6.0);
                                ui.label(
                                    RichText::new(format!(
                                        "{:.2}{:+.2}i",
                                        julia_seed.0, julia_seed.1
                                    ))
                                    .monospace()
                                    .small()
                                    .color(Color32::from_rgb(220, 226, 238)),
                                );
                                ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                    ui.spacing_mut().item_spacing.x = 2.0;
                                    ui.add_space(4.0);
                                    if ui.small_button("×").on_hover_text("Close Julia Explorer").clicked() {
                                        self.session.set_julia_explorer_mode(JuliaExplorerMode::Off);
                                    }
                                    if ui.small_button("Split").on_hover_text("Switch to Split View").clicked() {
                                        self.session.set_julia_explorer_mode(JuliaExplorerMode::SplitView);
                                    }
                                    if ui.small_button("Adopt").on_hover_text("Switch main canvas to this Julia seed").clicked() {
                                        self.session.set_mode(FractalMode::Julia {
                                            seed_re: BigFixed::from_f64(julia_seed.0, 2),
                                            seed_im: BigFixed::from_f64(julia_seed.1, 2),
                                        });
                                        toast_msg = Some(format!(
                                            "Adopted Julia seed ({:.4}, {:.4})",
                                            julia_seed.0, julia_seed.1
                                        ));
                                    }
                                    let lock_label = if julia_locked { "Unlock" } else { "Lock" };
                                    if ui.small_button(lock_label).clicked() {
                                        let mut jg = self
                                            .julia_overlay_state
                                            .lock()
                                            .unwrap_or_else(|e| e.into_inner());
                                        jg.locked = !jg.locked;
                                    }
                                });
                            });
                        });
                }

                // Split-View right-hand Julia Explorer pane.
                if let Some(split_rect) = split_rect_opt {
                    let split_painter = ui.painter_at(split_rect);
                    split_painter.rect_filled(split_rect, CornerRadius::ZERO, Color32::from_rgb(12, 14, 18));
                    let bar_h = 30.0_f32;
                    let img_area = Rect::from_min_max(
                        Pos2::new(split_rect.min.x + 1.0, split_rect.min.y + bar_h),
                        split_rect.max,
                    );
                    if let Some(tex) = &self.julia_texture {
                        let side = img_area.width().min(img_area.height()).max(1.0);
                        let fitted = Rect::from_center_size(img_area.center(), Vec2::splat(side));
                        split_painter.image(
                            tex.id(),
                            fitted,
                            Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)),
                            Color32::WHITE,
                        );
                    }
                    split_painter.line_segment(
                        [split_rect.min, Pos2::new(split_rect.min.x, split_rect.max.y)],
                        Stroke::new(1.0_f32, Color32::from_rgba_unmultiplied(255, 255, 255, 42)),
                    );
                    Area::new(Id::new("julia_split_toolbar"))
                        .order(Order::Foreground)
                        .fixed_pos(split_rect.min)
                        .show(ctx, |ui| {
                            ui.set_width(split_rect.width());
                            ui.set_height(bar_h);
                            ui.horizontal(|ui| {
                                ui.add_space(8.0);
                                ui.label(
                                    RichText::new(format!(
                                        "Julia · c = {:.4} {:+.4}i",
                                        julia_seed.0, julia_seed.1
                                    ))
                                    .monospace()
                                    .small()
                                    .color(Color32::from_rgb(230, 234, 244)),
                                );
                                ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                    ui.add_space(6.0);
                                    if ui.small_button("×").clicked() {
                                        self.session.set_julia_explorer_mode(JuliaExplorerMode::Off);
                                    }
                                    if ui.small_button("PiP").clicked() {
                                        self.session.set_julia_explorer_mode(JuliaExplorerMode::Pip);
                                    }
                                    if ui.small_button("Adopt").clicked() {
                                        self.session.set_mode(FractalMode::Julia {
                                            seed_re: BigFixed::from_f64(julia_seed.0, 2),
                                            seed_im: BigFixed::from_f64(julia_seed.1, 2),
                                        });
                                        toast_msg = Some(format!(
                                            "Adopted Julia seed ({:.4}, {:.4})",
                                            julia_seed.0, julia_seed.1
                                        ));
                                    }
                                    let lock_label = if julia_locked { "Unlock" } else { "Lock" };
                                    if ui.small_button(lock_label).clicked() {
                                        let mut jg = self
                                            .julia_overlay_state
                                            .lock()
                                            .unwrap_or_else(|e| e.into_inner());
                                        jg.locked = !jg.locked;
                                    }
                                });
                            });
                        });
                    let _ = StrokeKind::Inside;
                }

                // Floating clickable Telemetry HUD Pill.
                if !self.zen_mode && self.hud_visible {
                    hud_action =
                        hud::show_telemetry_hud(ctx, rect, &self.session, &self.localizer);
                }

                // Auto-fading Zen Mode restore hint.
                if self.zen_mode {
                    if let Some(until) = self.zen_hint_until {
                        if !hud::paint_zen_hint(&painter, rect, until, &self.localizer) {
                            self.zen_hint_until = None;
                        }
                    }
                }

                // Transient status toast pill.
                if let Some((ref msg, until)) = self.status_toast {
                    if !hud::paint_status_toast(&painter, rect, msg, until) {
                        self.status_toast = None;
                    }
                }

                // Translucent drop-target border while dragging files over the window.
                if ctx.input(|i| !i.raw.hovered_files.is_empty()) {
                    let stroke = Stroke::new(3.0_f32, Color32::from_rgb(90, 165, 255));
                    painter.rect_filled(
                        rect,
                        CornerRadius::ZERO,
                        Color32::from_rgba_unmultiplied(40, 95, 180, 48),
                    );
                    painter.rect_stroke(
                        rect.shrink(6.0),
                        CornerRadius::same(8),
                        stroke,
                        egui::StrokeKind::Inside,
                    );
                    painter.text(
                        rect.center(),
                        Align2::CENTER_CENTER,
                        self.localizer.text_or("ui-drop-hint", "Drop file to open"),
                        FontId::proportional(20.0),
                        Color32::WHITE,
                    );
                }
            });

        if let Some(msg) = toast_msg {
            self.show_toast(msg);
        }
        if let Some(action) = hud_action {
            match action {
                HudAction::FocusTab(tab) => {
                    self.active_tab = tab;
                    self.inspector_open = true;
                    self.zen_mode = false;
                    self.zen_hint_until = None;
                }
                HudAction::CancelAutoZoom => {
                    if self.session.cancel_auto_zoom() {
                        self.show_toast("Auto-zoom cancelled");
                    }
                }
            }
        }

        (fb_size, moved, interactive)
    }

    fn render_modals(&mut self, ctx: &egui::Context) {
        if let Some(cmd) = self
            .command_palette
            .show(ctx, &self.commands, &self.localizer)
        {
            match self.commands.dispatch(&cmd, &mut self.session) {
                Ok(effect) => self.apply_ui_effect(effect, ctx),
                Err(e) => self.show_toast(format!("Command error: {e}")),
            }
        }

        if self.show_about {
            let mut open = self.show_about;
            let about_title = self.localizer.text_or("ui-about-title", "About xaos-rs");
            egui::Window::new(about_title)
                .open(&mut open)
                .collapsible(false)
                .resizable(false)
                .anchor(Align2::CENTER_CENTER, Vec2::ZERO)
                .show(ctx, |ui| {
                    ui.heading("xaos-rs");
                    ui.label("Real-time interactive fractal zoomer in Rust");
                    ui.add_space(6.0);
                    ui.label("Controls: Left-hold zoom in, Right-hold zoom out, Middle-drag pan, Scroll zoom.");
                    ui.label("Shift+Drag draws a rotatable Zoom Box (Enter/double-click to zoom); Alt+Drag rotates.");
                    ui.label("Press Cmd/Ctrl+K for the Command Palette or Tab/F for Zen Mode.");
                    ui.add_space(6.0);
                    ui.small("Licensed under GPL-2.0-or-later.");
                });
            self.show_about = open;
        }

        if self.show_shortcuts {
            let mut open = self.show_shortcuts;
            let shortcuts_title = self
                .localizer
                .text_or("ui-shortcuts-title", "Keyboard Shortcuts");
            egui::Window::new(shortcuts_title)
                .open(&mut open)
                .collapsible(false)
                .resizable(true)
                .default_width(360.0)
                .anchor(Align2::CENTER_CENTER, Vec2::ZERO)
                .show(ctx, |ui| {
                    egui::ScrollArea::vertical().max_height(360.0).show(ui, |ui| {
                        egui::Grid::new("shortcuts_grid")
                            .striped(true)
                            .num_columns(2)
                            .show(ui, |ui| {
                                for spec in self.commands.specs() {
                                    if let Some(sc) = spec.shortcut {
                                        ui.label(&spec.default_label);
                                        ui.label(RichText::new(sc.display_label()).monospace());
                                        ui.end_row();
                                    }
                                }
                            });
                    });
                });
            self.show_shortcuts = open;
        }
    }

    fn maybe_submit_render(&mut self, fb_size: (usize, usize), moved: bool, interactive: bool) {
        let resized = fb_size != self.last_fb_size;
        let dirty = self.session.dirty_flags();
        if !resized && !moved && !dirty.any() {
            return;
        }

        let consumed = self.session.take_dirty_flags();
        self.last_fb_size = fb_size;
        self.request_gen = self.request_gen.wrapping_add(1);

        let state = self.session.state();
        self.render_worker.submit(RenderRequest {
            generation: self.request_gen,
            width: fb_size.0.max(1),
            height: fb_size.1.max(1),
            viewport: state.viewport.clone(),
            formula: state.formula,
            mode: state.mode.clone(),
            plane: state.plane,
            z0_offset: state.z0_offset,
            calculation: state.calculation,
            palette_version: self.session.palette_version(),
            palette: self.session.active_palette().clone(),
            coloring: state.palette.coloring,
            smooth_coloring: state.palette.smooth_coloring,
            palette_phase: state.palette.phase,
            filters: state.filters,
            invalidate: consumed.invalidate_engine,
            iter_biased_down: consumed.iter_biased_down,
            interactive,
        });
    }
}

impl eframe::App for XaosApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        let now = Instant::now();
        let dt = now.duration_since(self.last_tick).as_secs_f64();
        self.last_tick = now;

        self.poll_render_worker(ctx);
        self.poll_native_menus(ctx);
        self.handle_dropped_files(ctx);
        self.handle_keyboard_shortcuts(ctx);

        if let Some(cmd) = self.menu_bar.show_fallback_menu_bar(
            ctx,
            &self.commands,
            &self.localizer,
            self.zen_mode,
        ) {
            match self.commands.dispatch(&cmd, &mut self.session) {
                Ok(effect) => self.apply_ui_effect(effect, ctx),
                Err(e) => self.show_toast(format!("Menu command error: {e}")),
            }
        }

        self.render_inspector_sidebar(ctx);
        let (fb_size, moved, interactive) = self.render_canvas_panel(ctx, dt);
        self.render_modals(ctx);
        self.maybe_submit_render(fb_size, moved, interactive);

        let cont_rot = self.session.state().filters.rotate.enabled
            && self.session.state().filters.rotate.continuous_speed_rad.abs() > 1e-6;
        if self.tools.is_animating()
            || self.session.kinematics().is_moving()
            || self.session.auto_zoom().is_some()
            || self.session.state().palette.cycle_enabled
            || cont_rot
            || self.zen_hint_until.is_some()
            || self.status_toast.is_some()
        {
            ctx.request_repaint();
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn translate_egui_key_maps_zen_palette_and_modifier_shortcuts() {
        let none = egui::Modifiers::NONE;
        let cmd = egui::Modifiers {
            command: true,
            ..Default::default()
        };
        let shift = egui::Modifiers {
            shift: true,
            ..Default::default()
        };

        let reg = CommandRegistry::with_defaults();

        let tab = translate_egui_key(egui::Key::Tab, none).unwrap();
        assert_eq!(
            reg.lookup_shortcut(tab, false).map(|s| s.id.as_str()),
            Some("view.toggle-zen")
        );

        let f_key = translate_egui_key(egui::Key::F, none).unwrap();
        assert_eq!(
            reg.lookup_shortcut(f_key, false).map(|s| s.id.as_str()),
            Some("view.toggle-zen")
        );

        let f11 = translate_egui_key(egui::Key::F11, none).unwrap();
        assert_eq!(
            reg.lookup_shortcut(f11, false).map(|s| s.id.as_str()),
            Some("window.toggle-fullscreen")
        );

        let cmd_k = translate_egui_key(egui::Key::K, cmd).unwrap();
        assert_eq!(
            reg.lookup_shortcut(cmd_k, false).map(|s| s.id.as_str()),
            Some("window.command-palette")
        );

        let cmd_b = translate_egui_key(egui::Key::B, cmd).unwrap();
        assert_eq!(
            reg.lookup_shortcut(cmd_b, false).map(|s| s.id.as_str()),
            Some("view.toggle-inspector")
        );

        let shift_p = translate_egui_key(egui::Key::P, shift).unwrap();
        assert_eq!(
            reg.lookup_shortcut(shift_p, false).map(|s| s.id.as_str()),
            Some("color.prev-palette")
        );

        let eq = translate_egui_key(egui::Key::Equals, none).unwrap();
        assert_eq!(
            reg.lookup_shortcut(eq, false).map(|s| s.id.as_str()),
            Some("calc.iter-up")
        );

        let plus = translate_egui_key(egui::Key::Plus, none).unwrap();
        assert_eq!(plus, eq);

        let minus = translate_egui_key(egui::Key::Minus, none).unwrap();
        assert_eq!(
            reg.lookup_shortcut(minus, false).map(|s| s.id.as_str()),
            Some("calc.iter-down")
        );
    }

    #[test]
    fn focus_gating_blocks_zen_and_single_keys_when_typing() {
        let none = egui::Modifiers::NONE;
        let cmd = egui::Modifiers {
            command: true,
            ..Default::default()
        };
        let reg = CommandRegistry::with_defaults();

        for key in [egui::Key::Tab, egui::Key::F, egui::Key::R, egui::Key::P] {
            let sc = translate_egui_key(key, none).unwrap();
            assert!(
                reg.lookup_shortcut(sc, true).is_none(),
                "{key:?} must be blocked while text input has focus"
            );
        }

        let cmd_k = translate_egui_key(egui::Key::K, cmd).unwrap();
        assert_eq!(
            reg.lookup_shortcut(cmd_k, true).map(|s| s.id.as_str()),
            Some("window.command-palette")
        );
    }
}
