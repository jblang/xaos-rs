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

use std::sync::Arc;
use std::time::{Duration, Instant};

use egui::{
    Align2, Color32, CornerRadius, FontId, Frame, Margin, PointerButton, Pos2, Rect, RichText,
    Sense, Stroke, TextureHandle, TextureOptions, Vec2, ViewportCommand,
};
use xaos_core::nav::SessionController;
use xaos_core::viewport::{parse_zoom_target, ZoomTarget};

use crate::commands::{CommandRegistry, KeyCode, Modifiers, Shortcut, UiEffect};
use crate::gui::platform;
use crate::gui::registry::{
    CanvasOverlayContext, CanvasRect, DropOutcome, DropRegistry, DroppedFile, InspectorRegistry,
    InspectorTab, InspectorUiContext, OverlayRegistry,
};
use crate::gui::render_thread::{RenderRequest, RenderWorker};
use crate::gui::theme::{apply_studio_theme, StudioTheme};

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
/// focus-gated command dispatcher, drag-and-drop hooks, and collapsible Inspector.
pub struct XaosApp {
    session: SessionController,
    commands: CommandRegistry,
    inspector_registry: InspectorRegistry,
    overlay_registry: OverlayRegistry,
    drop_registry: DropRegistry,
    render_worker: RenderWorker,
    canvas_texture: Option<TextureHandle>,
    last_fb_size: (usize, usize),
    request_gen: u64,
    zen_mode: bool,
    zen_hint_until: Option<Instant>,
    fullscreen: bool,
    inspector_open: bool,
    active_tab: InspectorTab,
    hud_visible: bool,
    theme: StudioTheme,
    show_about: bool,
    show_shortcuts: bool,
    command_palette_open: bool,
    palette_query: String,
    focus_palette_input: bool,
    status_toast: Option<(String, Instant)>,
    last_tick: Instant,
    dragging_pan: bool,
    zoom_in_held: bool,
    zoom_out_held: bool,
}

impl XaosApp {
    pub fn new(cc: &eframe::CreationContext<'_>, initial_target: Option<ZoomTarget>) -> Self {
        let theme = StudioTheme::Dark;
        apply_studio_theme(&cc.egui_ctx, theme);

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

        Self {
            session,
            commands: CommandRegistry::with_defaults(),
            inspector_registry: InspectorRegistry::new(),
            overlay_registry: OverlayRegistry::new(),
            drop_registry: DropRegistry::new(),
            render_worker,
            canvas_texture: None,
            last_fb_size: (0, 0),
            request_gen: 0,
            zen_mode: false,
            zen_hint_until: None,
            fullscreen: false,
            inspector_open: false,
            active_tab: InspectorTab::View,
            hud_visible: true,
            theme,
            show_about: false,
            show_shortcuts: false,
            command_palette_open: false,
            palette_query: String::new(),
            focus_palette_input: false,
            status_toast,
            last_tick: Instant::now(),
            dragging_pan: false,
            zoom_in_held: false,
            zoom_out_held: false,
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
                self.command_palette_open = !self.command_palette_open;
                if self.command_palette_open {
                    self.palette_query.clear();
                    self.focus_palette_input = true;
                }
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
        if !text_input_focused && ctx.input_mut(|i| i.consume_key(egui::Modifiers::NONE, egui::Key::Tab)) {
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
                if self.command_palette_open {
                    self.command_palette_open = false;
                } else if self.show_about {
                    self.show_about = false;
                } else if self.show_shortcuts {
                    self.show_shortcuts = false;
                } else if self.zen_mode {
                    self.zen_mode = false;
                    self.zen_hint_until = None;
                } else if self.session.cancel_auto_zoom() {
                    self.show_toast("Auto-zoom cancelled");
                }
                continue;
            }

            if key == egui::Key::Tab && !text_input_focused {
                // Already handled above via consume_key.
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
                    ui.strong("Inspector");
                    ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                        if ui.small_button("X").on_hover_text("Close Inspector").clicked() {
                            self.inspector_open = false;
                        }
                        egui::ComboBox::from_id_salt("studio_theme_picker")
                            .width(74.0)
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
                    });
                });

                ui.add_space(6.0);
                ui.horizontal_wrapped(|ui| {
                    ui.spacing_mut().item_spacing = Vec2::new(4.0, 4.0);
                    for tab in InspectorTab::ALL {
                        let selected = self.active_tab == tab;
                        if ui.selectable_label(selected, tab.default_title()).clicked() {
                            self.active_tab = tab;
                        }
                    }
                });
                ui.separator();

                egui::ScrollArea::vertical().show(ui, |ui| {
                    if self.inspector_registry.has_sections(self.active_tab) {
                        let mut ui_ctx =
                            InspectorUiContext::with_egui(self.active_tab, "en-US", ui);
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
        let modal_open = self.command_palette_open || self.show_about || self.show_shortcuts;

        egui::CentralPanel::default()
            .frame(Frame::NONE.fill(Color32::BLACK))
            .show(ctx, |ui| {
                let avail = ui.available_size();
                let (rect, response) = ui.allocate_exact_size(avail, Sense::click_and_drag());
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
                    "en-US",
                    &painter,
                );

                // Route pointer interactions when no modal is blocking the canvas.
                let mut focus_px = None;
                if !modal_open {
                    let pointer_pos = ctx.input(|i| i.pointer.hover_pos().or(i.pointer.interact_pos()));
                    if let Some(pos) = pointer_pos {
                        if rect.contains(pos) {
                            focus_px = Some(overlay_ctx.logical_to_physical(pos.x, pos.y));
                        }
                    }

                    // Middle-drag pan.
                    let middle_down = ctx.input(|i| i.pointer.button_down(PointerButton::Middle));
                    let middle_pressed =
                        ctx.input(|i| i.pointer.button_pressed(PointerButton::Middle));
                    if middle_pressed && response.hovered() {
                        self.dragging_pan = true;
                    }
                    if !middle_down {
                        self.dragging_pan = false;
                    }
                    if self.dragging_pan {
                        let delta = ctx.input(|i| i.pointer.delta());
                        if delta != Vec2::ZERO {
                            self.session.pan_by_pixels(
                                delta.x as f64 * ppp as f64,
                                delta.y as f64 * ppp as f64,
                                fb_w,
                                fb_h,
                            );
                            moved = true;
                            interactive = true;
                        }
                    }

                    // Scroll-wheel zoom toward cursor.
                    if response.hovered() {
                        let scroll_y = ctx.input(|i| i.raw_scroll_delta.y);
                        if scroll_y.abs() > 0.01 {
                            let anchor = focus_px.unwrap_or((fb_w as f64 * 0.5, fb_h as f64 * 0.5));
                            let scale = (0.9985_f64).powf(scroll_y as f64);
                            self.session.zoom_scroll(anchor, fb_w, fb_h, scale);
                            moved = true;
                            interactive = true;
                        }
                    }

                    // XaoS classic continuous hold-to-zoom (left = in, right = out).
                    if ctx.input(|i| i.pointer.button_pressed(PointerButton::Primary))
                        && response.hovered()
                    {
                        self.zoom_in_held = true;
                    }
                    if !ctx.input(|i| i.pointer.button_down(PointerButton::Primary)) {
                        self.zoom_in_held = false;
                    }
                    if ctx.input(|i| i.pointer.button_pressed(PointerButton::Secondary))
                        && response.hovered()
                    {
                        self.zoom_out_held = true;
                    }
                    if !ctx.input(|i| i.pointer.button_down(PointerButton::Secondary)) {
                        self.zoom_out_held = false;
                    }
                } else {
                    self.dragging_pan = false;
                    self.zoom_in_held = false;
                    self.zoom_out_held = false;
                }

                let tick = self.session.step_frame(
                    self.zoom_in_held,
                    self.zoom_out_held,
                    focus_px,
                    fb_w,
                    fb_h,
                    dt,
                );
                if tick.moved {
                    moved = true;
                    interactive = true;
                }
                if tick.auto_zoom_finished {
                    self.show_toast(format!(
                        "Reached target ({:.2e}x)",
                        self.session.viewport().zoom_factor()
                    ));
                }

                self.overlay_registry.paint_all(&mut overlay_ctx, &self.session);

                // Minimal bottom-left telemetry pill (clickable chip bar arrives in Phase 3).
                if !self.zen_mode && self.hud_visible {
                    self.paint_minimal_hud(&painter, rect);
                }

                // Auto-fading Zen Mode restore hint.
                if self.zen_mode {
                    if let Some(until) = self.zen_hint_until {
                        let now = Instant::now();
                        if now < until {
                            let rem = until.duration_since(now).as_secs_f32();
                            let alpha = (rem / 0.6).clamp(0.0, 1.0);
                            let bg = Color32::from_rgba_unmultiplied(18, 19, 24, (190.0 * alpha) as u8);
                            let fg = Color32::from_rgba_unmultiplied(235, 238, 245, (235.0 * alpha) as u8);
                            let text = "Zen Mode — press Tab or F to restore UI";
                            let galley = painter.layout_no_wrap(
                                text.to_string(),
                                FontId::proportional(13.0),
                                fg,
                            );
                            let pad = Vec2::new(14.0, 7.0);
                            let pill_size = galley.size() + pad * 2.0;
                            let pill_rect = Rect::from_center_size(
                                Pos2::new(rect.center().x, rect.min.y + 34.0),
                                pill_size,
                            );
                            painter.rect_filled(pill_rect, CornerRadius::same(16), bg);
                            painter.galley(pill_rect.min + pad, galley, fg);
                        } else {
                            self.zen_hint_until = None;
                        }
                    }
                }

                // Transient status toast.
                if let Some((ref msg, until)) = self.status_toast {
                    let now = Instant::now();
                    if now < until {
                        let rem = until.duration_since(now).as_secs_f32();
                        let alpha = (rem / 0.5).clamp(0.0, 1.0);
                        let bg = Color32::from_rgba_unmultiplied(22, 24, 30, (215.0 * alpha) as u8);
                        let fg = Color32::from_rgba_unmultiplied(240, 243, 250, (245.0 * alpha) as u8);
                        let galley =
                            painter.layout_no_wrap(msg.clone(), FontId::proportional(12.5), fg);
                        let pad = Vec2::new(12.0, 6.0);
                        let pill_size = galley.size() + pad * 2.0;
                        let pill_rect = Rect::from_center_size(
                            Pos2::new(rect.center().x, rect.max.y - 32.0),
                            pill_size,
                        );
                        painter.rect_filled(pill_rect, CornerRadius::same(8), bg);
                        painter.galley(pill_rect.min + pad, galley, fg);
                    } else {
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
                        "Drop file to open",
                        FontId::proportional(20.0),
                        Color32::WHITE,
                    );
                }
            });

        (fb_size, moved, interactive)
    }

    fn paint_minimal_hud(&self, painter: &egui::Painter, rect: Rect) {
        let stats = self.session.last_stats();
        let mode = if stats.used_perturbation { "PERT" } else { "f64" };
        let auto = if self.session.auto_zoom().is_some() {
            "  •  AUTO"
        } else {
            ""
        };
        let text = format!(
            "{:.2e}×  •  {}  •  {:.1} ms  •  {} iter  •  {}{}",
            self.session.viewport().zoom_factor(),
            mode,
            self.session.last_frame_ms(),
            stats.max_iterations,
            self.session.active_palette_name(),
            auto,
        );
        let fg = Color32::from_rgba_unmultiplied(235, 238, 245, 235);
        let bg = Color32::from_rgba_unmultiplied(16, 18, 24, 195);
        let border = Stroke::new(1.0_f32, Color32::from_rgba_unmultiplied(255, 255, 255, 32));
        let galley = painter.layout_no_wrap(text, FontId::monospace(11.5), fg);
        let pad = Vec2::new(12.0, 6.0);
        let size = galley.size() + pad * 2.0;
        let pill_rect = Rect::from_min_size(
            Pos2::new(rect.min.x + 14.0, rect.max.y - size.y - 14.0),
            size,
        );
        painter.rect_filled(pill_rect, CornerRadius::same(14), bg);
        painter.rect_stroke(pill_rect, CornerRadius::same(14), border, egui::StrokeKind::Inside);
        painter.galley(pill_rect.min + pad, galley, fg);
    }

    fn render_modals(&mut self, ctx: &egui::Context) {
        if self.command_palette_open {
            let mut open = self.command_palette_open;
            let mut chosen_cmd = None;
            egui::Window::new("Command Palette")
                .open(&mut open)
                .collapsible(false)
                .resizable(false)
                .anchor(Align2::CENTER_TOP, Vec2::new(0.0, 80.0))
                .default_width(420.0)
                .min_width(420.0)
                .max_width(420.0)
                .show(ctx, |ui| {
                    let resp = ui.add(
                        egui::TextEdit::singleline(&mut self.palette_query)
                            .desired_width(f32::INFINITY)
                            .hint_text("Type a command..."),
                    );
                    if self.focus_palette_input {
                        resp.request_focus();
                        self.focus_palette_input = false;
                    }
                    ui.separator();
                    let matches = self.commands.search(&self.palette_query);
                    egui::ScrollArea::vertical().max_height(280.0).show(ui, |ui| {
                        for spec in matches.into_iter().take(16) {
                            let shortcut = spec
                                .shortcut
                                .map(|s| s.display_label())
                                .unwrap_or_default();
                            ui.horizontal(|ui| {
                                if ui.selectable_label(false, &spec.default_label).clicked() {
                                    chosen_cmd = Some(spec.command.clone());
                                }
                                ui.with_layout(
                                    egui::Layout::right_to_left(egui::Align::Center),
                                    |ui| {
                                        if !shortcut.is_empty() {
                                            ui.label(
                                                RichText::new(shortcut)
                                                    .monospace()
                                                    .small()
                                                    .color(ui.visuals().weak_text_color()),
                                            );
                                        }
                                    },
                                );
                            });
                        }
                    });
                });
            self.command_palette_open = open;
            if let Some(cmd) = chosen_cmd {
                self.command_palette_open = false;
                if let Ok(effect) = self.commands.dispatch(&cmd, &mut self.session) {
                    self.apply_ui_effect(effect, ctx);
                }
            }
        }

        if self.show_about {
            let mut open = self.show_about;
            egui::Window::new("About xaos-rs")
                .open(&mut open)
                .collapsible(false)
                .resizable(false)
                .anchor(Align2::CENTER_CENTER, Vec2::ZERO)
                .show(ctx, |ui| {
                    ui.heading("xaos-rs");
                    ui.label("Real-time interactive fractal zoomer in Rust");
                    ui.add_space(6.0);
                    ui.label("Controls: Left-hold zoom in, Right-hold zoom out, Middle-drag pan, Scroll zoom.");
                    ui.label("Press Cmd/Ctrl+K for the Command Palette or Tab/F for Zen Mode.");
                    ui.add_space(6.0);
                    ui.small("Licensed under GPL-2.0-or-later.");
                });
            self.show_about = open;
        }

        if self.show_shortcuts {
            let mut open = self.show_shortcuts;
            egui::Window::new("Keyboard Shortcuts")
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
            calculation: state.calculation,
            palette_preset_index: state.palette.preset_index,
            smooth_coloring: state.palette.smooth_coloring,
            palette_phase: state.palette.phase,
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
        self.handle_dropped_files(ctx);
        self.handle_keyboard_shortcuts(ctx);
        self.render_inspector_sidebar(ctx);
        let (fb_size, moved, interactive) = self.render_canvas_panel(ctx, dt);
        self.render_modals(ctx);
        self.maybe_submit_render(fb_size, moved, interactive);

        if self.zoom_in_held
            || self.zoom_out_held
            || self.session.kinematics().is_moving()
            || self.session.auto_zoom().is_some()
            || self.session.state().palette.cycle_enabled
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
