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

//! Shared `eframe`/`egui` studio shell for native `wgpu` and browser WebGL2.

#[cfg(target_arch = "wasm32")]
use std::sync::mpsc;
use std::hash::{BuildHasher, RandomState};
use std::sync::{Arc, Mutex};
use xaos_core::time::{Duration, Instant};

use egui::{
    Align2, Area, Color32, CornerRadius, FontId, Frame, Id, Margin, Order, Pos2, Rect, RichText,
    Sense, Stroke, StrokeKind, TextureHandle, TextureOptions, Vec2, ViewportCommand,
};
use xaos_core::bigfixed::BigFixed;
use xaos_core::fractal::{FractalMode, JuliaPreviewRenderer};
use xaos_core::nav::{
    decode_position_url, looks_like_position_url, AutopilotPhase, Bookmark, JuliaExplorerMode,
    SavedFormula, SessionController, SessionDirtyFlags, SessionState, UserConfig,
};
use xaos_core::overlay::{OverlayScene, StatusMode, StatusTelemetry};
use xaos_core::scene::{SceneFile, SceneMeta};
use xaos_core::scripting::SessionRecorder;
use xaos_core::viewport::{parse_zoom_target, ZoomTarget};

use xaos_headless::tutorials::find_tutorial;
use crate::commands::{
    adjust_running_speed, Command, CommandRegistry, KeyCode, Modifiers, Shortcut, UiEffect,
    REPOSITORY_URL,
};
use crate::menu_layout::MenuState;
use xaos_headless::bundled_assets::BUNDLED_EXAMPLES;
use xaos_headless::files::{FractalFile, Opened, OPEN_EXTENSIONS};
use crate::gui::depth_notice::{DepthNotice, DepthNotices};
use crate::gui::frame_pace::StepClock;
use crate::gui::hud::{self, HudAction};
use crate::gui::inspector::formula_gallery::choose_user_formula;
use crate::gui::inspector::settings::{
    apply_navigation, SettingsSaver, SettingsTab, SettingsTarget, UiScale,
};
use crate::gui::inspector::position_errors::{coordinates_error, link_error};
use crate::gui::inspector::{self, anchor, error_message, target_message, ScriptUiAction, ScriptUiState};
use crate::gui::js_console::{show_playback_bar, JsConsoleDrawer, PlaybackAction};
use crate::gui::key_menu::KeyMenuPopup;
use crate::gui::menus::{CommandPalette, MenuBarController};
use crate::gui::overlays::{
    julia_pip_card_rect, JuliaExplorerOverlay, JuliaOverlayState, OrbitInspectorOverlay,
    status_rows, OrbitOverlayState, OverlayRenderState, OverlaySceneOverlay, JULIA_PIP_HEADER_HEIGHT,
};
use crate::gui::platform;
use xaos_headless::scripting::ScriptRuntime;
use crate::gui::registry::{
    CanvasOverlayContext, CanvasRect, DropOutcome, DropRegistry, DroppedFile, InspectorRegistry,
    InspectorPart, InspectorTab, InspectorUiContext, OverlayRegistry,
};
use crate::gui::render_thread::{PlaybackRotation, RenderRequest, RenderWorker};
use xaos_headless::rgba::pack_truecolor_to_rgba;
use crate::gui::theme::{
    apply_studio_theme, note, see_through, set_transparency, StudioTheme, HEADING_SIZE,
};
use crate::gui::tools::CanvasTools;
use crate::gui::fonts::install_fallback_fonts;
use crate::gui::icons::{self, IconButton};
use xaos_headless::i18n::Localizer;

const INSPECTOR_MIN_WIDTH: f32 = 240.0;
/// The width at first. Every tab fits, and their names take three lines in most languages.
const INSPECTOR_WIDTH: f32 = 350.0;
const INSPECTOR_MARGIN: i8 = 10;
const ZEN_HINT_DURATION: Duration = Duration::from_millis(2500);
const TOAST_DURATION_SECS: f32 = 3.0;
/// Zooming on hides nothing of it, and it comes only once.
const DEPTH_TOAST_SECS: f32 = 6.0;
/// Long enough to read the parse error and backup notice shown at startup.
const CONFIG_ERROR_TOAST_SECS: f32 = 12.0;

/// A dropped file with its contents, or why the browser couldn't read it.
#[cfg(target_arch = "wasm32")]
type BrowserDrop = Result<DroppedFile, String>;

/// The keys pressed since the last frame.
///
/// Leaves out copying and pasting with Shift while a text field has the focus, so that they can't
/// replace the view from there.
fn pressed_keys(
    input: &egui::InputState,
    text_input_focused: bool,
) -> Vec<(egui::Key, egui::Modifiers)> {
    input
        .events
        .iter()
        .filter_map(|event| match event {
            egui::Event::Key {
                key,
                pressed: true,
                modifiers,
                ..
            } => Some((*key, *modifiers)),
            _ => None,
        })
        .filter(|(key, modifiers)| {
            let clipboard_key = matches!(key, egui::Key::C | egui::Key::V);
            !(text_input_focused && clipboard_key && modifiers.command)
        })
        .collect()
}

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
        egui::Key::Comma => KeyCode::Comma,
        egui::Key::Period => KeyCode::Period,
        egui::Key::Exclamationmark => KeyCode::Exclamation,
        egui::Key::OpenBracket => KeyCode::OpenBracket,
        egui::Key::CloseBracket => KeyCode::CloseBracket,
        egui::Key::F1 => KeyCode::F1,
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

/// Shows the Inspector at the right of `area`, over what is there already, and returns its place.
/// `last_rect` is its place in the last frame.
fn floating_inspector(
    ui: &mut egui::Ui,
    area: Rect,
    last_rect: Option<Rect>,
    transparency: u32,
    contents: impl FnOnce(&mut egui::Ui),
) -> Rect {
    let ui = &mut ui.new_child(egui::UiBuilder::new().max_rect(area));
    if let Some(rect) = last_rect {
        // Keeps clicks and the wheel between the controls away from the canvas.
        ui.interact(
            rect,
            Id::unique("inspector_background"),
            Sense::click_and_drag(),
        );
    }
    let mut frame = Frame::side_top_panel(ui.style()).inner_margin(Margin::same(INSPECTOR_MARGIN));
    frame.fill = see_through(frame.fill, transparency);
    egui::Panel::right("studio_inspector")
        .resizable(true)
        .default_size(INSPECTOR_WIDTH)
        .min_size(INSPECTOR_MIN_WIDTH)
        .frame(frame)
        .show(ui, contents)
        .response
        .rect
}

/// The part of `total` for the picture and the Julia pane. They end at the Inspector if they have
/// to make room for it, but stay wide enough to see something in a narrow window.
fn canvas_area(total: Rect, inspector: Option<Rect>, make_room: bool) -> Rect {
    let mut area = total;
    if let Some(inspector) = inspector.filter(|_| make_room) {
        let least = (total.min.x + 120.0).min(total.max.x);
        area.max.x = inspector.min.x.clamp(least, total.max.x);
    }
    area
}

/// Picks one of `count` examples by chance, but not `last`.
fn random_example(count: usize, last: Option<usize>) -> usize {
    // The hasher's keys are random on desktop. In the browser they aren't, but the time differs.
    let random = RandomState::new().hash_one(Instant::now()) as usize;
    match last.filter(|last| *last < count && count > 1) {
        Some(last) => (last + 1 + random % (count - 1)) % count,
        None => random % count.max(1),
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
struct JuliaPreviewCacheKey {
    formula: xaos_core::fractal::Formula,
    plane: xaos_core::fractal::PlaneTransform,
    z0_re_bits: u64,
    z0_im_bits: u64,
    seed_re_bits: u64,
    seed_im_bits: u64,
    bailout_bits: u64,
    use_periodicity: bool,
    preview_dim: usize,
    palette_version: u64,
    smooth_coloring: bool,
    phase_bits: u32,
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
    /// Dropped files whose contents the browser has finished reading.
    #[cfg(target_arch = "wasm32")]
    browser_drops: (mpsc::Sender<BrowserDrop>, mpsc::Receiver<BrowserDrop>),
    render_worker: RenderWorker,
    playback_rotation: PlaybackRotation,
    menu_bar: MenuBarController,
    command_palette: CommandPalette,
    key_menu: KeyMenuPopup,
    tools: CanvasTools,
    canvas_texture: Option<TextureHandle>,
    /// The last picture given to egui, for reuse.
    canvas_image: Option<Arc<egui::ColorImage>>,
    julia_renderer: JuliaPreviewRenderer,
    julia_texture: Option<TextureHandle>,
    julia_rgba_scratch: Vec<u8>,
    julia_cache_key: Option<JuliaPreviewCacheKey>,
    orbit_overlay_state: Arc<Mutex<OrbitOverlayState>>,
    julia_overlay_state: Arc<Mutex<JuliaOverlayState>>,
    overlay_render_state: Arc<Mutex<OverlayRenderState>>,
    overlay_scene: OverlayScene,
    script_runtime: ScriptRuntime,
    recorder: SessionRecorder,
    last_recorded_script: Option<String>,
    js_console: JsConsoleDrawer,
    script_ui_state: Arc<Mutex<ScriptUiState>>,
    user_config: UserConfig,
    bookmarks: Arc<Mutex<Vec<Bookmark>>>,
    saved_formulas: inspector::SavedFormulas,
    last_hover_complex: Option<(BigFixed, BigFixed)>,
    last_fb_size: (usize, usize),
    request_gen: u64,
    last_completed_gen: u64,
    /// The latest frame panicked. Zooming on would otherwise repeat the message at every step.
    render_failed: bool,
    canvas_reveal: CanvasReveal,
    last_frame_has_pending_work: bool,
    last_frame_calculating: bool,
    /// The latest request with a change that cycling or continuous rotation didn't make.
    last_changed_gen: u64,
    zen_mode: bool,
    zen_hint_until: Option<Instant>,
    fullscreen: bool,
    inspector_open: bool,
    /// Where the Inspector was in the last frame, if it was there. It floats over the canvas.
    inspector_rect: Option<Rect>,
    active_tab: InspectorTab,
    hud_visible: bool,
    theme: StudioTheme,
    localizer: Localizer,
    show_about: bool,
    show_shortcuts: bool,
    settings_tab: SettingsTab,
    settings_saver: SettingsSaver,
    ui_scale: UiScale,
    depth_notices: DepthNotices,
    last_example: Option<usize>,
    last_tick: Instant,
    step_clock: StepClock,
}

/// Saves preferences on desktop. Browser sessions are deliberately in-memory only.
fn save_config(config: &UserConfig) -> Result<(), String> {
    #[cfg(not(target_arch = "wasm32"))]
    config.save_default()?;
    #[cfg(target_arch = "wasm32")]
    let _ = config;
    Ok(())
}

impl XaosApp {
    pub fn new(
        cc: &eframe::CreationContext<'_>,
        initial_target: Option<ZoomTarget>,
        initial_state: Option<SessionState>,
        initial_script: Option<(String, String)>,
    ) -> Self {
        let (user_config, config_error) = UserConfig::load_default_with_error();
        let theme = if user_config.theme.eq_ignore_ascii_case("light") {
            StudioTheme::Light
        } else if user_config.theme.eq_ignore_ascii_case("system") {
            StudioTheme::System
        } else {
            StudioTheme::Dark
        };
        apply_studio_theme(&cc.egui_ctx, theme);
        let _loaded_fonts = install_fallback_fonts(&cc.egui_ctx);
        let mut localizer = Localizer::detect_system();
        if !user_config.locale.is_empty() {
            localizer.set_locale(&user_config.locale);
        }

        let commands = CommandRegistry::with_defaults();
        let menu_bar = MenuBarController::new(&commands, &localizer, &cc.egui_ctx);

        let egui_ctx = cc.egui_ctx.clone();
        let render_worker = RenderWorker::spawn(
            1280,
            800,
            Arc::new(move || {
                egui_ctx.request_repaint();
            }),
        );

        let mut session = match initial_state {
            Some(st) => SessionController::with_state(st),
            None => SessionController::new(),
        };
        apply_navigation(&user_config, &mut session);
        let ui_scale = UiScale::new(&cc.egui_ctx, &user_config);

        let mut overlay_scene = OverlayScene::new();
        overlay_scene.grid.enabled = user_config.show_grid;
        overlay_scene.hide_messages = user_config.hide_messages;

        if let Some(error) = config_error {
            let notice = localizer.text_or(
                "prefs-load-failed-toast",
                "Using default settings. Your config file will be backed up before it is replaced.",
            );
            // Toasts do not wrap, so keep the parse error on its own line.
            overlay_scene.push_toast(format!("{notice}\n{error}"), CONFIG_ERROR_TOAST_SECS);
        }

        if let Some(target) = initial_target {
            let msg = target_message(&target, &localizer);
            session.apply_target(target);
            overlay_scene.push_toast(msg, TOAST_DURATION_SECS);
        }

        let bookmarks = Arc::new(Mutex::new(user_config.bookmarks.clone()));
        let persist_cb: inspector::BookmarkPersistFn = Arc::new(move |items: &[Bookmark]| {
            let mut cfg = UserConfig::load_default();
            cfg.bookmarks = items.to_vec();
            save_config(&cfg)
        });

        let save_formulas: inspector::SavedFormulasPersistFn =
            Arc::new(move |items: &[SavedFormula]| {
                let mut cfg = UserConfig::load_default();
                cfg.formulas = items.to_vec();
                save_config(&cfg)
            });
        let saved_formulas =
            inspector::SavedFormulas::new(user_config.formulas.clone(), Some(save_formulas));

        let script_ui_state = Arc::new(Mutex::new(ScriptUiState::default()));
        let mut inspector_registry = InspectorRegistry::new();
        inspector::register_default_sections_with_state(
            &mut inspector_registry,
            Arc::clone(&bookmarks),
            Some(persist_cb),
            saved_formulas.clone(),
            Arc::clone(&script_ui_state),
        )
        .expect("default inspector sections must register cleanly");

        let orbit_overlay_state = Arc::new(Mutex::new(OrbitOverlayState::default()));
        let julia_overlay_state = Arc::new(Mutex::new(JuliaOverlayState {
            seed: (-0.7, 0.27015),
            locked: false,
            pip_top_left: false,
            last_rect: None,
            pip_texture_id: None,
            pip_rect: None,
        }));
        let overlay_render_state = Arc::new(Mutex::new(OverlayRenderState {
            scene: overlay_scene.clone(),
            last_rect: None,
            status: Vec::new(),
        }));
        let mut overlay_registry = OverlayRegistry::new();
        overlay_registry
            .register_overlay(Box::new(OverlaySceneOverlay::new(Arc::clone(
                &overlay_render_state,
            ))))
            .expect("overlay scene overlay must register cleanly");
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

        #[cfg(feature = "export")]
        overlay_registry.register_overlay(Box::new(inspector::export_crop::ExportCropOverlay(Arc::clone(&script_ui_state))))
            .expect("export crop overlay must register cleanly");

        let mut drop_registry = DropRegistry::new();
        drop_registry
            .register_handler(Box::new(crate::gui::inspector::PaletteDropHandler))
            .expect("palette drop handler must register cleanly");

        let mut script_runtime = ScriptRuntime::new();
        if let Some((title, src)) = initial_script {
            session.cancel_auto_zoom();
            session.set_autopilot(false);
            if let Err(e) = script_runtime.load_script(
                title.clone(),
                src,
                &mut session,
                &mut overlay_scene,
                localizer.active_locale(),
            ) {
                overlay_scene.push_toast(error_message(&localizer, &e), TOAST_DURATION_SECS);
            } else {
                let message =
                    localizer.text_args("scripts-playing", "Playing: { $name }", &[("name", &title)]);
                overlay_scene.push_toast(message, TOAST_DURATION_SECS);
            }
        }

        let hud_visible = user_config.show_hud;
        Self {
            session,
            commands,
            inspector_registry,
            overlay_registry,
            drop_registry,
            #[cfg(target_arch = "wasm32")]
            browser_drops: mpsc::channel(),
            render_worker,
            playback_rotation: PlaybackRotation::default(),
            menu_bar,
            command_palette: CommandPalette::new(),
            key_menu: KeyMenuPopup::new(saved_formulas.clone()),
            tools: CanvasTools::new(),
            canvas_texture: None,
            canvas_image: None,
            julia_renderer: JuliaPreviewRenderer::new(),
            julia_texture: None,
            julia_rgba_scratch: Vec::new(),
            julia_cache_key: None,
            orbit_overlay_state,
            julia_overlay_state,
            overlay_render_state,
            overlay_scene,
            script_runtime,
            recorder: SessionRecorder::new(),
            last_recorded_script: None,
            js_console: JsConsoleDrawer::new(),
            script_ui_state,
            user_config,
            bookmarks,
            saved_formulas,
            last_hover_complex: None,
            last_fb_size: (0, 0),
            request_gen: 0,
            last_completed_gen: 0,
            render_failed: false,
            canvas_reveal: CanvasReveal::default(),
            last_frame_has_pending_work: false,
            last_frame_calculating: false,
            last_changed_gen: 0,
            zen_mode: false,
            zen_hint_until: None,
            fullscreen: false,
            inspector_open: false,
            inspector_rect: None,
            active_tab: InspectorTab::Position,
            hud_visible,
            theme,
            localizer,
            show_about: false,
            show_shortcuts: false,
            settings_tab: SettingsTab::default(),
            settings_saver: SettingsSaver::default(),
            ui_scale,
            depth_notices: DepthNotices::default(),
            last_example: None,
            last_tick: Instant::now(),
            step_clock: StepClock::new(),
        }
    }

    fn show_toast(&mut self, msg: impl Into<String>) {
        self.overlay_scene.push_toast(msg, TOAST_DURATION_SECS);
    }

    /// Shows the translation of a message without arguments.
    fn show_text(&mut self, key: &str, english: &str) {
        self.show_toast(self.localizer.text_or(key, english));
    }

    /// The details of an error stay in English.
    fn show_error(&mut self, error: impl std::fmt::Display) {
        self.show_toast(error_message(&self.localizer, &error));
    }

    fn show_loaded(&mut self, name: &str) {
        self.show_toast(self.localizer.text_args(
            "bookmarks-loaded",
            "Loaded '{ $name }'",
            &[("name", name)],
        ));
    }

    fn show_saved(&mut self, path: &std::path::Path) {
        self.show_toast(self.localizer.text_args(
            "bookmarks-saved",
            "Saved '{ $name }'",
            &[("name", &path.display().to_string())],
        ));
    }

    fn show_save_failed(&mut self, error: impl std::fmt::Display) {
        self.show_toast(self.localizer.text_args(
            "prefs-save-failed-toast",
            "Save failed: { $error }",
            &[("error", &error.to_string())],
        ));
    }

    fn show_open_failed(&mut self, error: &str) {
        self.show_toast(self.localizer.text_args(
            "toast-open-failed",
            "Can't open file: { $error }",
            &[("error", error)],
        ));
    }

    fn show_playing(&mut self, name: &str) {
        self.show_toast(self.localizer.text_args(
            "scripts-playing",
            "Playing: { $name }",
            &[("name", name)],
        ));
    }

    /// Lists what an imported file lost in the console, and shows the first of it.
    fn report_warnings(&mut self, warnings: &[String]) {
        for warning in warnings {
            self.script_runtime.log(format!("Warning: {warning}"));
        }
        match warnings {
            [] => {}
            [only] => self.show_toast(only.clone()),
            [first, rest @ ..] => {
                let count = rest.len().to_string();
                let more = if cfg!(feature = "scripting") {
                    self.localizer.text_args(
                        "toast-more-warnings",
                        "{ $count } more in the JavaScript console",
                        &[("count", &count)],
                    )
                } else {
                    format!("+{count}")
                };
                self.show_toast(format!("{first}\n({more})"));
            }
        }
    }

    fn stop_interactive_zoom_for_playback(&mut self) {
        self.tools.cancel_zoom_box();
        self.session.cancel_auto_zoom();
        self.session.set_autopilot(false);
    }

    fn dispatch_command(&mut self, cmd: &Command, ctx: &egui::Context) {
        if self.script_runtime.is_running() && cmd.is_blocked_by_script() {
            return;
        }
        match self.commands.dispatch(cmd, &mut self.session) {
            Ok(effect) => self.apply_ui_effect(effect, ctx),
            Err(e) => self.show_error(e),
        }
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
                // Zen Mode hides an open Inspector too.
                if self.zen_mode || !self.inspector_open {
                    self.open_inspector(self.active_tab);
                } else {
                    self.inspector_open = false;
                }
            }
            UiEffect::ToggleHud => {
                self.hud_visible = !self.hud_visible;
                self.user_config.show_hud = self.hud_visible;
                self.settings_saver.changed();
            }
            UiEffect::ToggleJsConsole => {
                self.js_console.toggle();
            }
            UiEffect::ToggleRecording => {
                self.toggle_recording();
            }
            UiEffect::ToggleScriptPause => {
                if self.script_runtime.is_running() {
                    self.script_runtime.toggle_pause();
                }
            }
            UiEffect::StopScript => {
                if self.script_runtime.is_running() {
                    self.script_runtime.cancel(&mut self.overlay_scene);
                    self.session.set_scripted_julia_seed(None);
                    self.show_text("toast-script-stopped", "Script stopped");
                }
            }
            UiEffect::FocusInspectorTab(tab) => {
                self.open_inspector(tab);
                anchor::request(ctx, anchor::Target::Tab(tab));
            }
            UiEffect::ShowInspectorPart(part) => {
                if part == InspectorPart::UserFormula
                    && self.session.state().formula.as_user().is_none()
                {
                    // The editor is only there while a user formula is active.
                    choose_user_formula(&self.saved_formulas, &mut self.session, false);
                }
                self.open_inspector(part.tab());
                anchor::request(ctx, anchor::Target::Part(part));
            }
            UiEffect::ShowKeyMenu(menu) => self.key_menu.open(ctx, menu),
            UiEffect::UserFormula { next } => {
                choose_user_formula(&self.saved_formulas, &mut self.session, next);
            }
            UiEffect::OpenUrl(url) => ctx.open_url(egui::OpenUrl::new_tab(url)),
            UiEffect::New => {
                self.show_position("New".to_string(), SessionState::default());
                self.session.reset_zoom_speed();
            }
            UiEffect::OpenRandomExample => {
                self.load_example(random_example(BUNDLED_EXAMPLES.len(), self.last_example));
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
            UiEffect::SavePositionDialog => {
                if let Some(path) = platform::save_position_dialog() {
                    let is_text = path
                        .extension()
                        .is_some_and(|e| e.eq_ignore_ascii_case("txt"));
                    let contents = if is_text {
                        self.session.format_coordinates_dump()
                    } else {
                        let title = path.file_stem().map(|s| s.to_string_lossy().into_owned());
                        SceneFile::from_session_state(
                            self.session.state().clone(),
                            SceneMeta { title, ..Default::default() },
                        )
                        .to_json()
                    };
                    match std::fs::write(&path, contents) {
                        Ok(()) => self.show_saved(&path),
                        Err(e) => self.show_save_failed(e),
                    }
                }
            }
            UiEffect::UndoResult(ok) => {
                if ok {
                    self.show_text("cmd-edit-undo", "Undo");
                } else {
                    self.show_text("toast-undo-empty", "Nothing to undo");
                }
            }
            UiEffect::RedoResult(ok) => {
                if ok {
                    self.show_text("cmd-edit-redo", "Redo");
                } else {
                    self.show_text("toast-redo-empty", "Nothing to redo");
                }
            }
            UiEffect::CopyCoordinates(text) => match platform::copy_to_clipboard(&text) {
                Ok(()) => self.show_text("view-feedback-copied", "Copied to clipboard"),
                Err(e) => self.show_error(e),
            },
            UiEffect::CopyPositionUrl(url) => match platform::copy_to_clipboard(&url) {
                Ok(()) => self.show_text("view-feedback-url-copied", "Position URL copied"),
                Err(e) => self.show_error(e),
            },
            UiEffect::RequestPasteCoordinates => match platform::paste_from_clipboard() {
                Ok(text) => {
                    let trimmed = text.trim();
                    if looks_like_position_url(trimmed) {
                        match decode_position_url(trimmed) {
                            Ok(state) => {
                                self.session
                                    .restore_state_with_history("Paste Position URL", state);
                                self.show_text("view-feedback-url-loaded", "Loaded position URL");
                            }
                            Err(e) => self.show_toast(link_error(&self.localizer, &e)),
                        }
                    } else {
                        match parse_zoom_target(trimmed) {
                            Ok(target) => {
                                let msg = target_message(&target, &self.localizer);
                                self.session.apply_target(target);
                                self.show_toast(msg);
                            }
                            Err(e) => self.show_toast(coordinates_error(&self.localizer, &e)),
                        }
                    }
                }
                Err(e) => self.show_error(e),
            },
            UiEffect::InterruptCalculation => {
                if !self.script_runtime.is_running() {
                    self.render_worker.interrupt();
                    self.show_text("toast-interrupted", "Calculation interrupted");
                }
            }
            UiEffect::ToggleAutopilot(enabled) => {
                if enabled {
                    self.show_text("toast-autopilot-enabled", "Autopilot enabled");
                } else {
                    self.show_text("toast-autopilot-stopped", "Autopilot stopped");
                }
            }
            UiEffect::ToggleGrid => {
                let on = self.overlay_scene.toggle_grid();
                self.user_config.show_grid = on;
                self.settings_saver.changed();
                if on {
                    self.show_text("toast-grid-on", "Cartesian grid enabled");
                } else {
                    self.show_text("toast-grid-off", "Cartesian grid hidden");
                }
            }
            UiEffect::ToggleStatus => {
                let mode = self.overlay_scene.toggle_status();
                match mode {
                    StatusMode::Full => {
                        self.show_text("toast-status-on", "Status overlay enabled");
                    }
                    _ => self.show_text("toast-status-off", "Status overlay hidden"),
                }
            }
            UiEffect::ToggleHideMessages => {
                let hidden = self.overlay_scene.toggle_hide_messages();
                self.user_config.hide_messages = hidden;
                self.settings_saver.changed();
                if !hidden {
                    self.show_text("toast-messages-on", "Messages shown");
                }
            }
            UiEffect::DumpCoordinates(text) => {
                println!("{text}");
                self.show_text("toast-coordinates-printed", "Center coordinates printed to stdout");
            }
            UiEffect::ShowAbout => {
                self.show_about = !self.show_about;
            }
            UiEffect::ShowShortcuts => {
                self.show_shortcuts = !self.show_shortcuts;
            }
            UiEffect::PlayTutorial(id) => {
                if let Some(tutorial) = find_tutorial(&id) {
                    let title =
                        (self.localizer).text_or(&format!("tutorial-item-{id}"), tutorial.title);
                    self.stop_interactive_zoom_for_playback();
                    match self.script_runtime.load_script(
                        title.clone(),
                        tutorial.script,
                        &mut self.session,
                        &mut self.overlay_scene,
                        self.localizer.active_locale(),
                    ) {
                        Ok(()) => self.show_playing(&title),
                        Err(e) => self.show_error(e),
                    }
                } else {
                    self.show_toast(format!("Unknown tutorial '{id}'"));
                }
            }
            UiEffect::ToggleJuliaMode => {
                self.session
                    .toggle_julia_mode(self.last_hover_complex.clone());
                let msg = match &self.session.state().mode {
                    FractalMode::Parameter => self
                        .localizer
                        .text_or("toast-parameter-mode", "Switched to Parameter mode"),
                    FractalMode::Julia { seed_re, seed_im } => {
                        let seed = format!("{:.4} {:+.4}i", seed_re.to_f64(), seed_im.to_f64());
                        self.localizer.text_args(
                            "toast-julia-mode",
                            "Switched to Julia mode (c = { $seed })",
                            &[("seed", &seed)],
                        )
                    }
                };
                self.show_toast(msg);
            }
            UiEffect::Quit => {
                ctx.send_viewport_cmd(ViewportCommand::Close);
            }
            UiEffect::CustomAction { id } => {
                #[cfg(feature = "export")]
                if matches!(id.as_str(), "file.render-image" | "file.render-animation" | "file.save-image") {
                    self.active_tab = InspectorTab::Render;
                    self.inspector_open = true;
                    self.start_offline_export(ctx, id == "file.render-animation", id == "file.save-image");
                    return;
                }
                self.show_toast(format!("Executed '{id}'"));
            }
        }
    }

    #[cfg(feature = "export")]
    fn start_offline_export(&mut self, ctx: &egui::Context, animation: bool, quick: bool) {
        use xaos_headless::export::{
            anim::{export_animation, AnimExportOptions},
            export_image, ProgressUpdate,
        };
        let settings = self
            .script_ui_state
            .lock()
            .unwrap_or_else(|e| e.into_inner())
            .export
            .clone();
        if settings.running {
            self.show_text("toast-render-running", "A render is already running");
            return;
        }
        let mut image = settings.image.clone();
        if quick {
            image.width = self.last_fb_size.0.max(1);
            image.height = self.last_fb_size.1.max(1);
            image.aa = 1;
        }
        if let Err(error) = image.validate() {
            self.show_toast(error);
            return;
        }
        let script = if animation {
            let Some(path) = rfd::FileDialog::new()
                .set_title("Choose animation script")
                .add_filter("Script", xaos_headless::files::SCRIPT_EXTENSIONS)
                .pick_file()
            else {
                return;
            };
            match FractalFile::open_script(&path) {
                Ok(Opened { content, warnings }) => {
                    self.report_warnings(&warnings);
                    Some(content)
                }
                Err(error) => {
                    self.show_open_failed(&error);
                    return;
                }
            }
        } else {
            None
        };
        let output = if animation && !settings.video {
            rfd::FileDialog::new()
                .set_title("Choose frame output directory")
                .pick_folder()
        } else {
            rfd::FileDialog::new()
                .set_title(if animation { "Save Video" } else { "Save Image" })
                .set_file_name(if animation {
                    "xaos-animation.mp4"
                } else {
                    "xaos-image.png"
                })
                .add_filter(
                    if animation { "MP4" } else { "PNG" },
                    if animation { &["mp4"] } else { &["png"] },
                )
                .save_file()
        };
        let Some(output) = output else {
            return;
        };
        let mut state = self.session.state().clone();
        // Crop inside the visible complex rectangle using the same aspect ratio
        // as ExportCropOverlay, including when the window has a different shape.
        let rect = state
            .viewport
            .complex_rect(self.last_fb_size.0.max(1), self.last_fb_size.1.max(1));
        let aspect = image.width as f64 / image.height as f64;
        state.viewport.span_x = rect.width().min(rect.height() * aspect);
        state.viewport.span_y = rect.height().min(rect.width() / aspect);
        let scene = SceneFile::from_session_state(state, SceneMeta::default());
        let overlay = self.overlay_scene.clone();
        let locale = self.localizer.active_locale().to_string();
        let shared = Arc::clone(&self.script_ui_state);
        let cancel = Arc::new(std::sync::atomic::AtomicBool::new(false));
        {
            let mut g = shared.lock().unwrap_or_else(|e| e.into_inner());
            g.export.running = true;
            g.export.progress = 0.0;
            g.export.message = self
                .localizer
                .text_or("toast-render-starting", "Starting render...");
            g.export.cancel = Arc::clone(&cancel);
        }
        let saved = self.localizer.text_args(
            "bookmarks-saved",
            "Saved '{ $name }'",
            &[("name", &output.display().to_string())],
        );
        let repaint = ctx.clone();
        let worker_shared = Arc::clone(&shared);
        let spawned = std::thread::Builder::new()
            .name("xaos-export".into())
            .spawn(move || {
                let progress = |p: ProgressUpdate| {
                    let mut g = worker_shared.lock().unwrap_or_else(|e| e.into_inner());
                    g.export.progress = p
                        .total
                        .map_or(0.0, |total| p.completed as f32 / total.max(1) as f32);
                    g.export.message = match p.total {
                        Some(total) => format!("{} / {total}", p.completed),
                        None => p.completed.to_string(),
                    };
                    repaint.request_repaint();
                };
                let result = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                    if let Some(source) = script {
                        let options = AnimExportOptions {
                            image,
                            fps: settings.fps,
                            resume: settings.resume && !settings.video,
                            video: if settings.video {
                                Some(output.clone())
                            } else {
                                None
                            },
                            locale,
                            ..Default::default()
                        };
                        export_animation(&output, &scene, &source, &options, &cancel, &progress)
                            .map(|_| ())
                    } else {
                        export_image(&output, &scene, &image, Some(&overlay), &cancel, &progress)
                    }
                }))
                .unwrap_or_else(|_| Err("Render worker failed".into()));
                let mut g = worker_shared.lock().unwrap_or_else(|e| e.into_inner());
                g.export.running = false;
                g.export.message = match result {
                    Ok(()) => {
                        g.export.progress = 1.0;
                        saved
                    }
                    Err(error) => error,
                };
                repaint.request_repaint();
            });
        if let Err(error) = spawned {
            let mut g = shared.lock().unwrap_or_else(|e| e.into_inner());
            g.export.running = false;
            g.export.message = error_message(&self.localizer, &error);
        }
    }

    fn toggle_recording(&mut self) {
        if self.recorder.is_recording() {
            let script = self.recorder.stop();
            self.last_recorded_script = Some(script.clone());
            if let Some(path) = platform::save_script_dialog() {
                match std::fs::write(&path, &script) {
                    Ok(()) => self.show_saved(&path),
                    Err(e) => self.show_save_failed(e),
                }
            } else {
                self.show_text("toast-recording-stopped", "Recording stopped (ready to play)");
            }
        } else {
            self.recorder.start(self.session.state());
            self.show_text("toast-recording", "Recording session...");
        }
    }

    fn process_script_ui_actions(&mut self, _ctx: &egui::Context) {
        let actions: Vec<ScriptUiAction> = {
            let mut g = self
                .script_ui_state
                .lock()
                .unwrap_or_else(|e| e.into_inner());
            std::mem::take(&mut g.pending_actions)
        };
        for action in actions {
            match action {
                ScriptUiAction::StartRecording | ScriptUiAction::StopAndSaveRecording => {
                    self.toggle_recording();
                }
                ScriptUiAction::PlayRecorded => {
                    if let Some(src) = self.last_recorded_script.clone() {
                        self.stop_interactive_zoom_for_playback();
                        let title = self.localizer.text_or("playback-default-title", "Script");
                        match self.script_runtime.load_script(
                            title.clone(),
                            src,
                            &mut self.session,
                            &mut self.overlay_scene,
                            self.localizer.active_locale(),
                        ) {
                            Ok(()) => self.show_playing(&title),
                            Err(e) => self.show_error(e),
                        }
                    }
                }
                ScriptUiAction::ToggleConsole => {
                    self.js_console.toggle();
                }
                #[cfg(feature = "export")]
                ScriptUiAction::ExportImage => self.start_offline_export(_ctx, false, false),
                #[cfg(feature = "export")]
                ScriptUiAction::ExportAnimation => self.start_offline_export(_ctx, true, false),
                ScriptUiAction::OpenScriptDialog => {
                    if let Some(path) = platform::open_file_dialog() {
                        let dropped = DroppedFile::from_path(path);
                        self.dispatch_dropped_file(&dropped);
                    }
                }
            }
        }
        let mut g = self
            .script_ui_state
            .lock()
            .unwrap_or_else(|e| e.into_inner());
        g.is_recording = self.recorder.is_recording();
        g.recorded_events = self.recorder.event_count();
        g.has_recorded_script = self.last_recorded_script.is_some();
        g.active_script = if self.script_runtime.is_running() {
            self.script_runtime.active_title().map(str::to_string)
        } else {
            None
        };
    }

    fn dispatch_dropped_file(&mut self, file: &DroppedFile) {
        if OPEN_EXTENSIONS.iter().any(|ext| file.matches_extension(ext)) {
            self.open_fractal_file(file);
            return;
        }
        match self.drop_registry.dispatch_drop(file, &mut self.session) {
            Ok(DropOutcome::Handled(name)) => {
                self.show_loaded(name.as_deref().unwrap_or(&file.name));
            }
            Ok(DropOutcome::Ignored) => {
                self.show_toast(self.localizer.text_args(
                    "toast-unsupported",
                    "Unsupported file type: { $name }",
                    &[("name", &file.name)],
                ));
            }
            Err(e) => self.show_open_failed(&e),
        }
    }

    fn open_fractal_file(&mut self, file: &DroppedFile) {
        let base = self.session.state();
        let opened = match (&file.bytes, &file.path) {
            (Some(bytes), _) => FractalFile::from_bytes(bytes.clone(), &file.name, base),
            (None, Some(path)) => FractalFile::open(path, base),
            (None, None) => return,
        };
        let opened = opened.map(|Opened { content, warnings }| {
            self.report_warnings(&warnings);
            content
        });
        match opened {
            Ok(FractalFile::Position(scene)) => {
                let title = scene.meta.title.unwrap_or_else(|| file.name.clone());
                self.show_position(format!("Scene: {title}"), scene.state);
                self.show_loaded(&title);
            }
            Ok(FractalFile::Script(source)) => {
                self.stop_interactive_zoom_for_playback();
                match self.script_runtime.load_script(
                    file.name.clone(),
                    source,
                    &mut self.session,
                    &mut self.overlay_scene,
                    self.localizer.active_locale(),
                ) {
                    Ok(()) => self.show_playing(&file.name),
                    Err(e) => self.show_error(e),
                }
            }
            Err(e) => self.show_open_failed(&e),
        }
    }

    fn load_example(&mut self, index: usize) {
        let Some(example) = BUNDLED_EXAMPLES.get(index) else {
            return;
        };
        self.last_example = Some(index);
        let title = example.title;
        match SceneFile::from_json_over(example.content, self.session.state()) {
            Ok(scene) => {
                self.show_position(format!("Example: {title}"), scene.state);
                self.show_loaded(title);
            }
            Err(e) => self.show_error(e),
        }
    }

    fn open_inspector(&mut self, tab: InspectorTab) {
        self.active_tab = tab;
        self.inspector_open = true;
        self.zen_mode = false;
        self.zen_hint_until = None;
    }

    fn menu_state(&self) -> MenuState {
        MenuState {
            script_running: self.script_runtime.is_running(),
            calculating: self.last_frame_calculating,
            recording: self.recorder.is_recording(),
            status: self.overlay_scene.status_mode == StatusMode::Full,
            hud: self.hud_visible,
            grid: self.overlay_scene.grid.enabled,
            hide_messages: self.overlay_scene.hide_messages,
            inspector: self.inspector_open && !self.zen_mode,
            zen: self.zen_mode,
            fullscreen: self.fullscreen,
            js_console: self.js_console.open,
        }
    }

    /// Writes changed settings, with the current bookmarks and formulas.
    fn save_settings(&mut self, pointer_down: bool) {
        let config = &mut self.user_config;
        let (bookmarks, formulas) = (&self.bookmarks, &self.saved_formulas);
        let error = self.settings_saver.save_if_due(pointer_down, || {
            if let Ok(bookmarks) = bookmarks.lock() {
                config.bookmarks = bookmarks.clone();
            }
            config.formulas = formulas.snapshot();
            save_config(config)
        });
        if let Some(error) = error {
            self.show_toast(self.localizer.text_args(
                "prefs-save-failed-toast",
                "Save failed: { $error }",
                &[("error", &error)],
            ));
        }
    }

    /// Explains the end of the zoom, and why the picture of some formulas turns blocky.
    fn check_depth(&mut self, width: usize) {
        if self.script_runtime.is_running() {
            return;
        }
        let message = match self.depth_notices.check(self.session.state(), width) {
            Some(DepthNotice::End) => self.localizer.text_or(
                "toast-zoom-end",
                "This is as deep as the zoom goes",
            ),
            Some(DepthNotice::Blocky) => self.localizer.text_or(
                "toast-zoom-blocky",
                "This formula turns blocky from here on",
            ),
            None => return,
        };
        self.overlay_scene.push_toast(message, DEPTH_TOAST_SECS);
    }

    /// Ends whatever is moving and shows a saved position.
    fn show_position(&mut self, label: String, mut state: SessionState) {
        self.script_runtime.cancel(&mut self.overlay_scene);
        state.scripted_julia_seed = None;
        self.tools.cancel_zoom_box();
        self.session.set_autopilot(false);
        self.session.apply_scene(label, state);
    }

    fn poll_render_worker(&mut self, ctx: &egui::Context) {
        if !self.step_clock.may_show() {
            // Come back even if the zoom ends now.
            ctx.request_repaint();
            return;
        }
        if let Some(frame) = self.render_worker.take_latest_frame() {
            self.step_clock.shown();
            self.last_completed_gen = self.last_completed_gen.max(frame.generation);
            self.last_frame_has_pending_work = frame.has_pending_work;
            self.last_frame_calculating = frame.calculation_pending;
            let failed_before = std::mem::replace(&mut self.render_failed, frame.error.is_some());
            if let (Some(error), false) = (&frame.error, failed_before) {
                self.show_toast(self.localizer.text_args(
                    "toast-render-failed",
                    "Drawing failed: { $error }",
                    &[("error", error.as_str())],
                ));
            }
            if frame.interrupted {
                // No picture is coming, so don't keep the canvas black for it.
                self.canvas_reveal.frame_shown(frame.generation);
                let mut clean_stats = self.session.last_stats();
                clean_stats.incomplete = false;
                self.session.record_frame_stats(clean_stats, frame.frame_ms);
                return;
            }
            self.session.record_frame_stats(frame.stats, frame.frame_ms);
            if let Some((best, score)) = frame.autopilot_score {
                self.session.observe_autopilot_score(best, score);
            }
            let resolution = [frame.width, frame.height];
            if frame.rgba.pixels().is_empty() || frame.rgba.resolution() != resolution {
                self.render_worker.recycle_rgba(frame.rgba);
            } else {
                let image = Arc::new(frame.rgba);
                let last = self.canvas_image.replace(Arc::clone(&image));
                // Once egui has uploaded an image, nothing else holds it.
                let uploaded = last.and_then(|last| Arc::try_unwrap(last).ok());
                if let Some(tex) = self.canvas_texture.as_mut() {
                    // Replacing the whole texture would create a new one each time. But updates of
                    // a part pile up while the window isn't drawn.
                    if uploaded.is_some() && tex.resolution() == resolution {
                        tex.set_partial([0, 0], image, TextureOptions::LINEAR);
                    } else {
                        tex.set(image, TextureOptions::LINEAR);
                    }
                } else {
                    self.canvas_texture = Some(ctx.load_texture(
                        "fractal_canvas",
                        image,
                        TextureOptions::LINEAR,
                    ));
                }
                self.canvas_reveal.frame_shown(frame.generation);
                if let Some(uploaded) = uploaded {
                    self.render_worker.recycle_rgba(uploaded);
                }
            }
        }
    }

    fn poll_native_menus(&mut self, ctx: &egui::Context) {
        for id in self.menu_bar.poll_native_events() {
            if let Some(cmd) = self
                .commands
                .specs()
                .iter()
                .find(|s| s.id == id)
                .map(|s| s.command.clone())
            {
                self.dispatch_command(&cmd, ctx);
            } else {
                match self.commands.dispatch_by_id(&id, &mut self.session) {
                    Ok(effect) => self.apply_ui_effect(effect, ctx),
                    Err(e) => self.show_error(e),
                }
            }
        }
    }

    fn handle_dropped_files(&mut self, ctx: &egui::Context) {
        let dropped = ctx.input(|i| i.raw.dropped_files.clone());
        #[cfg(not(target_arch = "wasm32"))]
        for file in dropped {
            self.dispatch_dropped_file(&DroppedFile::from_path(file.path()));
        }
        // Browsers read files asynchronously, so the contents arrive in a later frame.
        #[cfg(target_arch = "wasm32")]
        {
            for file in dropped {
                let (sender, ctx) = (self.browser_drops.0.clone(), ctx.clone());
                wasm_bindgen_futures::spawn_local(async move {
                    let name = file.path().to_string_lossy().into_owned();
                    let read = file.bytes_async().await;
                    let read = read.map(|bytes| DroppedFile::from_bytes(name, bytes));
                    let _ = sender.send(read);
                    ctx.request_repaint();
                });
            }
            while let Ok(read) = self.browser_drops.1.try_recv() {
                match read {
                    Ok(file) => self.dispatch_dropped_file(&file),
                    Err(error) => self.show_open_failed(&error.to_string()),
                }
            }
        }
    }

    fn handle_keyboard_shortcuts(&mut self, ctx: &egui::Context) {
        if self.key_menu.is_open() {
            // Shortcuts such as Cmd+K leave the menu and do what they always do.
            // In its search field they edit the text.
            if ctx.input(|i| i.modifiers.command) && !ctx.text_edit_focused() {
                self.key_menu.close();
            } else {
                let state = self.menu_state();
                if let Some(cmd) = self.key_menu.handle_keys(
                    ctx,
                    &self.commands,
                    &self.localizer,
                    &mut self.session,
                    &state,
                ) {
                    self.dispatch_command(&cmd, ctx);
                }
                if let Some(index) = self.key_menu.take_example() {
                    self.load_example(index);
                }
                return;
            }
        }

        let text_input_focused = ctx.egui_wants_keyboard_input();

        // Consume Tab before egui uses it for widget focus traversal when no text input is focused.
        if !text_input_focused
            && ctx.input_mut(|i| i.consume_key(egui::Modifiers::NONE, egui::Key::Tab))
        {
            let tab_sc = Shortcut::single(KeyCode::Tab);
            if let Some(spec) = self.commands.lookup_shortcut(tab_sc, false) {
                let cmd = spec.command.clone();
                self.dispatch_command(&cmd, ctx);
            }
        }

        let key_events = ctx.input(|i| pressed_keys(i, text_input_focused));

        for (key, modifiers) in key_events {
            if key == egui::Key::Escape {
                if self.command_palette.is_open() {
                    self.command_palette.close();
                } else if self.show_about {
                    self.show_about = false;
                } else if self.show_shortcuts {
                    self.show_shortcuts = false;
                } else if self.tools.cancel_zoom_box() {
                    self.show_text("toast-zoom-box-cancelled", "Zoom box cancelled");
                } else if self.zen_mode {
                    self.zen_mode = false;
                    self.zen_hint_until = None;
                } else if self.session.cancel_auto_zoom() {
                    self.show_text("toast-auto-zoom-cancelled", "Auto-zoom cancelled");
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
            let faster = shortcut.key == KeyCode::Right;
            if (faster || shortcut.key == KeyCode::Left)
                && adjust_running_speed(&mut self.session, faster)
            {
                continue;
            }
            self.dispatch_command(&cmd, ctx);
        }
    }

    /// Shows the Inspector over the canvas, at the right of `area`. It must come after the canvas.
    fn render_inspector_sidebar(&mut self, ui: &mut egui::Ui, area: Rect) {
        if self.zen_mode || !self.inspector_open {
            if self.inspector_rect.take().is_some() {
                // The canvas was laid out for an open Inspector.
                ui.ctx().request_repaint();
            }
            return;
        }

        let ctx = &ui.ctx().clone();
        // Beside the picture there is nothing to show through.
        let transparency = if self.user_config.transparent_inspector {
            self.user_config.transparency
        } else {
            0
        };
        let rect = floating_inspector(ui, area, self.inspector_rect, transparency, |ui| {
                ui.horizontal(|ui| {
                    ui.heading(self.localizer.text_or("ui-inspector", "Inspector"));
                    ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                        if ui
                            .add(IconButton::only(
                                icons::CLOSE,
                                self.localizer.text_or("ui-inspector-close", "Close Inspector"),
                            ))
                            .clicked()
                        {
                            self.inspector_open = false;
                        }
                    });
                });

                ui.add_space(6.0);
                let mut to_start = false;
                ui.horizontal_wrapped(|ui| {
                    ui.spacing_mut().item_spacing = Vec2::new(4.0, 4.0);
                    for tab in InspectorTab::ALL {
                        if tab != InspectorTab::Settings
                            && !self.inspector_registry.has_sections(tab)
                        {
                            continue;
                        }
                        let selected = self.active_tab == tab;
                        let label = self.localizer.text_or(tab.title_key(), tab.default_title());
                        let button = icons::tab_button(ui, selected, icons::of_tab(tab), &label);
                        if button.clicked() {
                            self.active_tab = tab;
                        }
                        if selected {
                            to_start = anchor::wants_start_of(ctx, tab);
                            anchor::mark(ui, anchor::Target::Tab(tab), &button);
                        }
                    }
                });
                ui.separator();

                // Each tab keeps its own place.
                let mut area = egui::ScrollArea::vertical().id_salt(self.active_tab.id());
                if to_start {
                    area = area.vertical_scroll_offset(0.0);
                }
                area.show(ui, |ui| {
                    if self.active_tab == InspectorTab::Settings {
                        let target = SettingsTarget {
                            config: &mut self.user_config,
                            session: &mut self.session,
                            overlay_scene: &mut self.overlay_scene,
                            hud_visible: &mut self.hud_visible,
                            theme: &mut self.theme,
                            localizer: &mut self.localizer,
                        };
                        let out = self.settings_tab.show(ui, target, self.step_clock.refresh());
                        if out.changed {
                            self.settings_saver.changed();
                        }
                        if out.locale_changed {
                            self.menu_bar.rebuild(&self.commands, &self.localizer);
                        }
                        if out.reset {
                            let message = self
                                .localizer
                                .text_or("prefs-reset-toast", "Settings reset to defaults");
                            self.overlay_scene.push_toast(message, TOAST_DURATION_SECS);
                        }
                    } else if self.inspector_registry.has_sections(self.active_tab) {
                        let mut ui_ctx = InspectorUiContext::with_egui(
                            self.active_tab,
                            &self.localizer,
                            ui,
                        );
                        ui_ctx.history_previews = self.user_config.history_previews;
                        self.inspector_registry
                            .show_tab(self.active_tab, &mut ui_ctx, &mut self.session);
                        if self.user_config.history_previews != ui_ctx.history_previews {
                            self.user_config.history_previews = ui_ctx.history_previews;
                            self.settings_saver.changed();
                        }
                        if let Some(menu) = ui_ctx.open_menu {
                            self.key_menu.open(ctx, menu);
                        }
                    } else {
                        let tab_label = self
                            .localizer
                            .text_or(self.active_tab.title_key(), self.active_tab.default_title());
                        ui.add_space(12.0);
                        note(
                            ui,
                            self.localizer.text_args(
                                "ui-inspector-empty-tab",
                                "{ $tab } controls will be added in upcoming phases.",
                                &[("tab", &tab_label)],
                            ),
                        );
                    }
                });
        });
        let rect = Some(rect);
        if self.inspector_rect != rect {
            // What stays clear of the Inspector has to move.
            self.inspector_rect = rect;
            ctx.request_repaint();
        }
    }

    fn render_canvas_panel(
        &mut self,
        ui: &mut egui::Ui,
        dt: f64,
    ) -> ((usize, usize), Rect, bool, bool) {
        let mut fb_size = self.last_fb_size.max((1, 1));
        let ctx = &ui.ctx().clone();
        let mut main_canvas_rect = ctx.content_rect();
        let mut moved = false;
        let mut interactive = false;
        let mut hud_action = None;
        let mut toast_msg = None;
        let modal_open = self.command_palette.is_open()
            || self.key_menu.is_open()
            || self.show_about
            || self.show_shortcuts;

        egui::CentralPanel::default()
            .frame(Frame::NONE.fill(Color32::BLACK))
            .show(ui, |ui| {
                let make_room = !self.user_config.transparent_inspector;
                let total_rect = canvas_area(ui.max_rect(), self.inspector_rect, make_room);
                let free_right = (self.inspector_rect)
                    .map_or(total_rect.max.x, |inspector| inspector.min.x);
                let free_bottom = (self.js_console.rect())
                    .map_or(total_rect.max.y, |console| console.min.y);
                let split_active = !self.zen_mode
                    && self.session.state().julia_explorer_mode == JuliaExplorerMode::SplitView;
                let (rect, split_rect_opt) = if split_active && total_rect.width() >= 480.0 {
                    let split_w = (total_rect.width() * 0.42).clamp(220.0, 520.0);
                    // The Inspector covers a part of the Julia pane. The picture gives way only if
                    // too little of the pane is left.
                    let split_x = (total_rect.max.x - split_w)
                        .min(free_right - 220.0)
                        .max(total_rect.min.x + 120.0);
                    let main_rect = Rect::from_min_max(
                        total_rect.min,
                        Pos2::new(split_x, total_rect.max.y),
                    );
                    let split_rect = Rect::from_min_max(
                        Pos2::new(split_x, total_rect.min.y),
                        Pos2::new(free_right.max(split_x + 1.0), free_bottom),
                    );
                    (main_rect, Some(split_rect))
                } else {
                    (total_rect, None)
                };

                let response = ui.interact(rect, Id::unique("fractal_main_canvas"), Sense::click_and_drag());
                let mut free_rect = rect;
                free_rect.max.x = rect.max.x.min(free_right);
                free_rect.max.y = rect.max.y.min(free_bottom);
                main_canvas_rect = free_rect;
                let ppp = ctx.pixels_per_point().max(0.5);
                // Keep the fractal at CSS resolution on high-DPI browsers; UI stays sharp. A larger
                // UI scale makes a point larger than a CSS pixel.
                #[cfg(target_arch = "wasm32")]
                let ppp = ppp.min(ctx.zoom_factor());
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

                overlay_ctx.localizer = Some(&self.localizer);
                overlay_ctx.free_rect = CanvasRect::new(
                    free_rect.min.x,
                    free_rect.min.y,
                    free_rect.width(),
                    free_rect.height(),
                );

                // Track hovered complex coordinate for Julia mode toggle, Julia Explorer, and Orbit Inspector.
                let complex_rect = self.session.viewport().complex_rect(fb_w, fb_h);
                let pointer_pos = ctx.input(|i| i.pointer.hover_pos());
                let pip_mode = !self.zen_mode
                    && self.session.state().julia_explorer_mode == JuliaExplorerMode::Pip;
                let pip_card_rect = pip_mode.then(|| {
                    let state = self.julia_overlay_state.lock().unwrap_or_else(|e| e.into_inner());
                    julia_pip_card_rect(overlay_ctx.free_rect, state.pip_top_left)
                });
                let pip_hovered = pip_card_rect
                    .zip(pointer_pos)
                    .is_some_and(|(pr, p)| pr.contains(p));

                let mut hovered_f64 = None;
                if let Some(pos) = pointer_pos {
                    if free_rect.contains(pos) && !pip_hovered {
                        let (px, py) = overlay_ctx.logical_to_physical(pos.x, pos.y);
                        let (vx, vy) = self.session.viewport().pixel_offset(px, py, fb_w, fb_h);
                        let angle = self.session.state().filters.effective_rotation_rad();
                        let (dx, dy) = if angle == 0.0 {
                            (vx, vy)
                        } else {
                            let (sin_a, cos_a) = angle.sin_cos();
                            (vx * cos_a + vy * sin_a, -vx * sin_a + vy * cos_a)
                        };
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
                let julia_click_enabled = explorer_active
                    && !self.session.state().mode.is_julia()
                    && self.session.state().scripted_julia_seed.is_none()
                    && !modal_open
                    && !self.script_runtime.is_running();
                let toggle_julia_lock = julia_click_enabled
                    && !pip_hovered
                    && !self.tools.has_active_zoom_box()
                    && ctx.input(|i| i.modifiers.is_none())
                    && response.clicked_by(egui::PointerButton::Primary);
                let (julia_seed, julia_locked) = {
                    let mut jg = self
                        .julia_overlay_state
                        .lock()
                        .unwrap_or_else(|e| e.into_inner());
                    jg.last_rect = Some(complex_rect.clone());
                    if let FractalMode::Julia { seed_re, seed_im } = &self.session.state().mode {
                        jg.seed = (seed_re.to_f64(), seed_im.to_f64());
                    } else if let Some(s) = self.session.state().scripted_julia_seed {
                        jg.seed = s;
                    } else {
                        let hovered = if julia_click_enabled && response.hovered() && !pip_hovered {
                            hovered_f64
                        } else {
                            None
                        };
                        jg.update_hover_seed(hovered, toggle_julia_lock);
                    }
                    (jg.seed, jg.locked)
                };

                if explorer_active {
                    let preview_dim = if split_rect_opt.is_some() { 256 } else { 224 };
                    let spec = self.session.state().fractal_spec();
                    let cache_key = JuliaPreviewCacheKey {
                        formula: spec.formula.clone(),
                        plane: spec.plane,
                        z0_re_bits: spec.z0_offset.0.to_bits(),
                        z0_im_bits: spec.z0_offset.1.to_bits(),
                        seed_re_bits: julia_seed.0.to_bits(),
                        seed_im_bits: julia_seed.1.to_bits(),
                        bailout_bits: spec.bailout_sq.to_bits(),
                        use_periodicity: spec.use_periodicity,
                        preview_dim,
                        palette_version: self.session.palette_version(),
                        smooth_coloring: self.session.state().palette.smooth_coloring,
                        phase_bits: self.session.state().palette.phase.to_bits(),
                    };
                    let tex_id = match self.julia_texture.as_ref() {
                        Some(tex) if self.julia_cache_key.as_ref() == Some(&cache_key) => tex.id(),
                        _ => {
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
                        self.julia_cache_key = Some(cache_key);
                        if let Some(tex) = self.julia_texture.as_mut() {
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
                        }
                        }
                    };
                    let mut jg = self
                        .julia_overlay_state
                        .lock()
                        .unwrap_or_else(|e| e.into_inner());
                    jg.pip_texture_id = Some(tex_id);
                }

                let speed = if !self.script_runtime.is_running() {
                    1.0
                } else if self.script_runtime.is_paused() {
                    0.0
                } else {
                    self.script_runtime.speed()
                };
                // Allow 1 active render + at most 1 pre-stepped queued frame so worker threads
                // start frame N+1 immediately while the UI uploads/presents frame N.
                const MAX_IN_FLIGHT_ZOOM_GENS: u64 = 2;
                let render_in_flight =
                    self.request_gen.saturating_sub(self.last_completed_gen) >= MAX_IN_FLIGHT_ZOOM_GENS;
                #[cfg(not(target_arch = "wasm32"))]
                (self.render_worker).set_zoom_preferences(
                    self.user_config.stay_awake,
                    self.user_config.zoom_refreshes,
                );
                let late = self.step_clock.take_display_late();
                let refreshes =
                    (self.render_worker).sync_to_display(self.step_clock.refresh(), late);
                self.step_clock.set_stay(refreshes);
                let covered = self
                    .step_clock
                    .step_time(refreshes)
                    .filter(|_| !render_in_flight);
                let step_time = covered.map(|time| time * speed);
                let tool_res = self.tools.handle_input(
                    ctx,
                    rect,
                    &response,
                    &overlay_ctx,
                    &mut self.session,
                    dt * speed,
                    modal_open || pip_hovered || self.script_runtime.is_running(),
                    julia_click_enabled,
                    step_time,
                );
                if let Some(covered) = covered {
                    let effects = self.session.effects_running();
                    self.step_clock.stepped(tool_res.moved, effects, covered);
                }
                moved = tool_res.moved;
                interactive = tool_res.interactive;
                if tool_res.zoom_box_used {
                    toast_msg = Some(
                        self.localizer
                            .text_or("toast-zoomed-selection", "Zoomed to selection"),
                    );
                } else if tool_res.auto_zoom_finished {
                    let zoom_s = format!("{:.2e}×", self.session.viewport().zoom_factor());
                    toast_msg = Some(self.localizer.text_args(
                        "toast-reached-target",
                        "Reached target ({ $zoom })",
                        &[("zoom", &zoom_s)],
                    ));
                }

                {
                    let mut og = self
                        .overlay_render_state
                        .lock()
                        .unwrap_or_else(|e| e.into_inner());
                    og.scene = self.overlay_scene.clone();
                    og.scene.screen_blanked |= self.canvas_reveal.is_waiting();
                    og.last_rect = Some(complex_rect.clone());
                    if self.overlay_scene.status_mode == StatusMode::Full {
                        let stats = self.session.last_stats();
                        let (cx, cy) = self.session.viewport().format_center_coords();
                        let ap_phase = match self.session.autopilot_phase() {
                            AutopilotPhase::Idle => ("view-autopilot-idle", "Idle"),
                            AutopilotPhase::HuntingZoomIn => ("view-autopilot-hunting", "Hunting"),
                            AutopilotPhase::BackingOut => {
                                ("view-autopilot-backing-out", "Backing Out")
                            }
                        };
                        let telemetry = StatusTelemetry {
                            formula: self
                                .saved_formulas
                                .formula_name(&self.session.state().formula),
                            mode: if self.session.state().mode.is_julia() {
                                "Julia".to_string()
                            } else {
                                self.localizer.text_or("formula-mode-parameter", "Parameter")
                            },
                            plane: self.session.state().plane.display_name().to_string(),
                            center_x: cx,
                            center_y: cy,
                            span: self.session.viewport().span_x.min(self.session.viewport().span_y),
                            zoom_factor: self.session.viewport().zoom_factor(),
                            max_iterations: stats.max_iterations,
                            used_perturbation: stats.used_perturbation,
                            ref_orbit_len: stats.ref_orbit_len,
                            frame_ms: self.session.last_frame_ms(),
                            reuse_percent: stats.reuse_percent(),
                            autopilot_phase: self.localizer.text_or(ap_phase.0, ap_phase.1),
                            active_filters: xaos_core::filters::FilterId::ALL
                                .iter()
                                .filter(|&&id| self.session.state().filters.is_enabled(id))
                                .count(),
                            history_pos: self.session.history().cursor() + 1,
                            history_len: self.session.history().len(),
                        };
                        og.status = status_rows(&telemetry, &self.localizer);
                    }
                }

                self.overlay_registry
                    .paint_all(&mut overlay_ctx, &self.session);
                self.tools
                    .paint(&painter, rect, &self.session, &self.localizer);

                // Floating PiP header controls.
                if let Some(card_rect) = pip_card_rect {
                    let hdr_pos = card_rect.min;
                    let hdr_w = card_rect.width();
                    Area::new(Id::unique("julia_pip_header"))
                        .order(Order::Foreground)
                        .fixed_pos(hdr_pos)
                        .show(ctx, |ui| {
                            ui.set_width(hdr_w);
                            ui.set_height(JULIA_PIP_HEADER_HEIGHT);
                            ui.vertical(|ui| {
                                ui.horizontal(|ui| {
                                    ui.add_space(6.0);
                                    ui.label(
                                        RichText::new(format!(
                                            "{:.2}{:+.2}i",
                                            julia_seed.0, julia_seed.1
                                        ))
                                        .monospace()
                                        .small()
                                        .color(Color32::WHITE),
                                    );
                                    ui.with_layout(
                                        egui::Layout::right_to_left(egui::Align::Center),
                                        |ui| {
                                            ui.spacing_mut().item_spacing.x = 2.0;
                                            ui.add_space(4.0);
                                            if ui
                                                .add(IconButton::only(
                                                    icons::CLOSE,
                                                    self.localizer.text_or(
                                                        "ui-julia-close",
                                                        "Close Julia Explorer",
                                                    ),
                                                ))
                                                .clicked()
                                            {
                                                self.session.set_julia_explorer_mode(
                                                    JuliaExplorerMode::Off,
                                                );
                                            }
                                            if ui
                                                .small_button(
                                                    self.localizer.text_or("ui-julia-move", "Move"),
                                                )
                                                .on_hover_text(self.localizer.text_or(
                                                    "ui-julia-move-tooltip",
                                                    "Move to the opposite corner",
                                                ))
                                                .clicked()
                                            {
                                                let mut state = self
                                                    .julia_overlay_state
                                                    .lock()
                                                    .unwrap_or_else(|e| e.into_inner());
                                                state.pip_top_left = !state.pip_top_left;
                                                ctx.request_repaint();
                                            }
                                        },
                                    );
                                });
                                ui.with_layout(
                                    egui::Layout::right_to_left(egui::Align::Center),
                                    |ui| {
                                        ui.spacing_mut().item_spacing.x = 2.0;
                                        ui.add_space(4.0);
                                        if ui
                                            .small_button(
                                                self.localizer.text_or("ui-julia-split", "Split"),
                                            )
                                            .on_hover_text(self.localizer.text_or(
                                                "ui-julia-split-tooltip",
                                                "Switch to Split View",
                                            ))
                                            .clicked()
                                        {
                                            self.session.set_julia_explorer_mode(
                                                JuliaExplorerMode::SplitView,
                                            );
                                        }
                                        if ui
                                            .small_button(
                                                self.localizer.text_or("ui-julia-adopt", "Adopt"),
                                            )
                                            .on_hover_text(self.localizer.text_or(
                                                "ui-julia-adopt-tooltip",
                                                "Switch main canvas to this Julia seed",
                                            ))
                                            .clicked()
                                        {
                                            self.session.set_mode(FractalMode::Julia {
                                                seed_re: BigFixed::from_f64(julia_seed.0, 2),
                                                seed_im: BigFixed::from_f64(julia_seed.1, 2),
                                            });
                                            let re_s = format!("{:.4}", julia_seed.0);
                                            let im_s = format!("{:.4}", julia_seed.1);
                                            toast_msg = Some(self.localizer.text_args(
                                                "toast-julia-adopted",
                                                "Adopted Julia seed ({ $re }, { $im })",
                                                &[("re", &re_s), ("im", &im_s)],
                                            ));
                                        }
                                        let lock_label = if julia_locked {
                                            self.localizer.text_or("ui-julia-unlock", "Unlock")
                                        } else {
                                            self.localizer.text_or("ui-julia-lock", "Lock")
                                        };
                                        if ui.small_button(lock_label).clicked() {
                                            let mut jg = self
                                                .julia_overlay_state
                                                .lock()
                                                .unwrap_or_else(|e| e.into_inner());
                                            jg.locked = !jg.locked;
                                        }
                                    },
                                );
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
                    Area::new(Id::unique("julia_split_toolbar"))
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
                                    .color(Color32::WHITE),
                                );
                                ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                    ui.add_space(6.0);
                                    let close = self
                                        .localizer
                                        .text_or("ui-julia-close", "Close Julia Explorer");
                                    if ui.add(IconButton::only(icons::CLOSE, close)).clicked() {
                                        self.session.set_julia_explorer_mode(JuliaExplorerMode::Off);
                                    }
                                    if ui
                                        .small_button(self.localizer.text_or("ui-julia-pip", "PiP"))
                                        .clicked()
                                    {
                                        self.session.set_julia_explorer_mode(JuliaExplorerMode::Pip);
                                    }
                                    if ui
                                        .small_button(self.localizer.text_or("ui-julia-adopt", "Adopt"))
                                        .clicked()
                                    {
                                        self.session.set_mode(FractalMode::Julia {
                                            seed_re: BigFixed::from_f64(julia_seed.0, 2),
                                            seed_im: BigFixed::from_f64(julia_seed.1, 2),
                                        });
                                        let re_s = format!("{:.4}", julia_seed.0);
                                        let im_s = format!("{:.4}", julia_seed.1);
                                        toast_msg = Some(self.localizer.text_args(
                                            "toast-julia-adopted",
                                            "Adopted Julia seed ({ $re }, { $im })",
                                            &[("re", &re_s), ("im", &im_s)],
                                        ));
                                    }
                                    let lock_label = if julia_locked {
                                        self.localizer.text_or("ui-julia-unlock", "Unlock")
                                    } else {
                                        self.localizer.text_or("ui-julia-lock", "Lock")
                                    };
                                    let lock_icon = if julia_locked { icons::LOCK_OPEN } else { icons::LOCK };
                                    let lock = IconButton::new(lock_icon, lock_label).small();
                                    if ui.add(lock).clicked() {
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
                    hud_action = hud::show_telemetry_hud(
                        ctx,
                        free_rect,
                        &self.session,
                        &self.localizer,
                        &self.saved_formulas,
                        self.tools.action(),
                    );
                }

                // Auto-fading Zen Mode restore hint.
                if self.zen_mode {
                    if let Some(until) = self.zen_hint_until {
                        if !hud::paint_zen_hint(&painter, free_rect, until, &self.localizer) {
                            self.zen_hint_until = None;
                        }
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
                        FontId::proportional(HEADING_SIZE),
                        Color32::WHITE,
                    );
                }
            });

        if let Some(msg) = toast_msg {
            self.show_toast(msg);
        }
        if let Some(action) = hud_action {
            match action {
                HudAction::FocusTab(tab) => self.open_inspector(tab),
                HudAction::CancelAutoZoom => {
                    if self.session.cancel_auto_zoom() {
                        let msg = self
                            .localizer
                            .text_or("toast-auto-zoom-cancelled", "Auto-zoom cancelled");
                        self.show_toast(msg);
                    }
                }
                HudAction::ToggleStatus => {
                    self.dispatch_command(&Command::ToggleStatus, ctx);
                }
                HudAction::StopAutopilot => {
                    self.session.set_autopilot(false);
                    let msg = self
                        .localizer
                        .text_or("toast-autopilot-stopped", "Autopilot stopped");
                    self.show_toast(msg);
                }
            }
        }

        (fb_size, main_canvas_rect, moved, interactive)
    }

    /// `picture` is where the picture is, also below the Inspector, the JS Console and the HUD.
    fn render_modals(&mut self, ctx: &egui::Context, picture: Rect) {
        if let Some(cmd) = self
            .command_palette
            .show(ctx, &self.commands, &self.localizer)
        {
            self.dispatch_command(&cmd, ctx);
        }

        let state = self.menu_state();
        let mut free = picture;
        if let Some(inspector) = self.inspector_rect {
            free.max.x = free.max.x.min(inspector.min.x);
        }
        if let Some(console) = self.js_console.rect() {
            free.max.y = free.max.y.min(console.min.y);
        }
        if self.hud_visible && !self.zen_mode {
            if let Some(hud) = hud::telemetry_hud_rect(ctx) {
                free.max.y = free.max.y.min(hud.min.y);
            }
        }
        if let Some(cmd) = self.key_menu.show(
            ctx,
            &self.commands,
            &self.localizer,
            &mut self.session,
            &state,
            free,
        ) {
            self.dispatch_command(&cmd, ctx);
        }
        if let Some(index) = self.key_menu.take_example() {
            self.load_example(index);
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
                    ui.label(self.localizer.text_args(
                        "ui-about-version",
                        "Version { $version }",
                        &[("version", env!("CARGO_PKG_VERSION"))],
                    ));
                    ui.label(self.localizer.text_or(
                        "ui-about-subtitle",
                        "Real-time interactive fractal zoomer in Rust",
                    ));
                    ui.add_space(6.0);
                    ui.label(self.localizer.text_or(
                        "ui-about-controls-1",
                        "Controls: Left-hold zoom in, Right-hold zoom out, Middle-drag pan, Scroll zoom.",
                    ));
                    ui.label(self.localizer.text_or(
                        "ui-about-controls-2",
                        "Shift+Drag draws a rotatable Zoom Box (Enter/double-click to zoom); Alt+Drag rotates.",
                    ));
                    ui.label(self.localizer.text_or(
                        "ui-about-controls-3",
                        "Press Cmd/Ctrl+K for the Command Palette or Tab for Zen Mode.",
                    ));
                    ui.add_space(6.0);
                    ui.hyperlink(REPOSITORY_URL);
                    ui.small(
                        self.localizer
                            .text_or("ui-about-license", "Licensed under GPL-2.0-or-later."),
                    );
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
                                        let label = self
                                            .localizer
                                            .text_or(&spec.label_key, &spec.default_label);
                                        ui.label(label);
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
        let mut filters = self.session.state().filters;
        let rotation_changed = self.playback_rotation.apply(
            &mut filters,
            self.script_runtime.is_running(),
            self.script_runtime.is_turning(),
        );
        if !resized && !moved && !rotation_changed && !dirty.any() {
            return;
        }

        let consumed = self.session.take_dirty_flags();
        self.last_fb_size = fb_size;
        self.request_gen = self.request_gen.wrapping_add(1);
        if resized || rotation_changed || dirty.any_besides_effects() {
            self.last_changed_gen = self.request_gen;
        }

        let state = self.session.state();
        self.render_worker.submit(RenderRequest {
            generation: self.request_gen,
            width: fb_size.0.max(1),
            height: fb_size.1.max(1),
            viewport: state.viewport.clone(),
            formula: state.formula.clone(),
            mode: state.mode.clone(),
            plane: state.plane,
            z0_offset: state.z0_offset,
            calculation: state.calculation,
            palette_version: self.session.palette_version(),
            palette: self.session.active_palette().clone(),
            coloring: state.palette.coloring,
            smooth_coloring: state.palette.smooth_coloring,
            palette_phase: state.palette.phase,
            filters,
            invalidate: consumed.invalidate_engine,
            iter_biased_down: consumed.iter_biased_down,
            iter_limit_changed: consumed.iter_limit_changed,
            interactive,
            autopilot_enabled: self.session.autopilot_enabled(),
        });
    }
}

/// How far the render thread has come, for scripts that wait for the picture.
#[derive(Clone, Copy)]
struct FrameProgress {
    requested_gen: u64,
    changed_gen: u64,
    completed_gen: u64,
    has_pending_work: bool,
    calculating: bool,
}

impl FrameProgress {
    /// Color cycling and continuous rotation ask for a new picture in every frame and never let
    /// motion blur settle. While they run, a calculated picture is enough, as in XaoS.
    fn is_complete(&self, dirty: SessionDirtyFlags, effects_running: bool) -> bool {
        if effects_running {
            self.completed_gen >= self.changed_gen
                && !dirty.any_besides_effects()
                && !self.calculating
        } else {
            self.completed_gen >= self.requested_gen && !dirty.any() && !self.has_pending_work
        }
    }
}

/// Keeps a blanked canvas black until the scene revealed behind it has been drawn. Otherwise
/// the picture from before the blanking would show until the render thread catches up.
#[derive(Default)]
struct CanvasReveal {
    was_blanked: bool,
    shown_gen: u64,
    wait_for: Option<u64>,
}

impl CanvasReveal {
    fn frame_shown(&mut self, generation: u64) {
        self.shown_gen = self.shown_gen.max(generation);
        if self.wait_for.is_some_and(|wanted| self.shown_gen >= wanted) {
            self.wait_for = None;
        }
    }

    /// Call after submitting a render, with the latest requested generation.
    fn update(&mut self, blanked: bool, requested_gen: u64) {
        if self.was_blanked && !blanked && requested_gen > self.shown_gen {
            self.wait_for = Some(requested_gen);
        }
        self.was_blanked = blanked;
    }

    fn is_waiting(&self) -> bool {
        self.wait_for.is_some()
    }
}

impl eframe::App for XaosApp {
    #[cfg(not(target_arch = "wasm32"))]
    fn on_exit(&mut self) {
        #[cfg(feature = "export")]
        self.script_ui_state.lock().unwrap_or_else(|e|e.into_inner()).export.cancel
            .store(true, std::sync::atomic::Ordering::Release);
        if self.settings_saver.is_unsaved() {
            self.settings_saver.changed();
            self.save_settings(false);
        }
    }

    fn ui(&mut self, ui: &mut egui::Ui, _frame: &mut eframe::Frame) {
        let ctx = &ui.ctx().clone();
        let now = Instant::now();
        let dt = now.duration_since(self.last_tick).as_secs_f64().min(0.1);
        self.last_tick = now;
        self.step_clock.tick(dt);
        self.overlay_scene.tick(dt as f32);
        // The window may also have changed without the command, as with the green button on a Mac.
        if let Some(fullscreen) = ctx.input(|i| i.viewport().fullscreen) {
            self.fullscreen = fullscreen;
        }

        if self.ui_scale.sync(ctx, &mut self.user_config) {
            self.settings_saver.changed();
        }
        set_transparency(ctx, self.theme, self.user_config.transparency);
        self.poll_render_worker(ctx);
        self.poll_native_menus(ctx);
        self.handle_dropped_files(ctx);
        self.handle_keyboard_shortcuts(ctx);

        let menu_state = self.menu_state();
        if let Some(cmd) = self.menu_bar.show_fallback_menu_bar(
            ui,
            &self.commands,
            &self.localizer,
            &self.session,
            &menu_state,
        ) {
            self.dispatch_command(&cmd, ctx);
        }

        let canvas_area = ui.available_rect_before_wrap();
        let (fb_size, main_canvas_rect, moved, interactive) = self.render_canvas_panel(ui, dt);
        if self.js_console.open {
            let logs = self.script_runtime.logs();
            let (submitted, clear_logs) =
                self.js_console.show(ui, canvas_area, &logs, &self.localizer);
            if clear_logs {
                self.script_runtime.clear_logs();
            }
            if let Some(code) = submitted {
                let _ = self.script_runtime.eval_repl(
                    &code,
                    &mut self.session,
                    &mut self.overlay_scene,
                    self.localizer.active_locale(),
                );
            }
        }
        let mut inspector_area = canvas_area;
        if let Some(console) = self.js_console.rect() {
            inspector_area.max.y = console.min.y.max(canvas_area.min.y);
        }
        self.render_inspector_sidebar(ui, inspector_area);
        if self.script_runtime.is_running() {
            let title = self
                .script_runtime
                .active_title()
                .map(|s| s.to_string())
                .unwrap_or_else(|| self.localizer.text_or("playback-default-title", "Script"));
            if let Some(act) = show_playback_bar(
                ctx,
                main_canvas_rect,
                &title,
                self.script_runtime.elapsed_secs(),
                self.script_runtime.total_duration_secs(),
                self.script_runtime.is_paused(),
                self.script_runtime.speed(),
                &self.localizer,
            ) {
                match act {
                    PlaybackAction::TogglePause => self.script_runtime.toggle_pause(),
                    PlaybackAction::Restart => {
                        if let Err(e) = self.script_runtime.restart(
                            &mut self.session,
                            &mut self.overlay_scene,
                            self.localizer.active_locale(),
                        ) {
                            self.show_toast(e);
                        }
                    }
                    PlaybackAction::SetSpeed(spd) => self.script_runtime.set_speed(spd),
                    PlaybackAction::Seek(t) => {
                        if let Err(e) = self.script_runtime.seek(
                            t,
                            &mut self.session,
                            &mut self.overlay_scene,
                            self.localizer.active_locale(),
                        ) {
                            self.show_toast(e);
                        }
                    }
                    PlaybackAction::Stop => {
                        self.script_runtime.cancel(&mut self.overlay_scene);
                        self.session.set_scripted_julia_seed(None);
                        let msg = self
                            .localizer
                            .text_or("toast-script-stopped", "Script stopped");
                        self.show_toast(msg);
                    }
                }
            }
        }
        self.process_script_ui_actions(ctx);
        let render_complete = FrameProgress {
            requested_gen: self.request_gen,
            changed_gen: self.last_changed_gen,
            completed_gen: self.last_completed_gen,
            has_pending_work: self.last_frame_has_pending_work
                || self.session.last_stats().incomplete,
            calculating: self.last_frame_calculating,
        }
        .is_complete(self.session.dirty_flags(), self.session.effects_running());
        let was_running = self.script_runtime.is_running();
        let script_active = self.script_runtime.tick(
            dt,
            &mut self.session,
            &mut self.overlay_scene,
            self.localizer.active_locale(),
            render_complete,
        );
        if was_running && !script_active {
            self.session.set_scripted_julia_seed(None);
        }
        if self.recorder.is_recording() {
            // `maybe_submit_render` clears the flags, so they cover the same time as the snapshot.
            let phase_set = self.session.dirty_flags().phase_changed;
            self.recorder
                .record_snapshot(dt, self.session.state(), phase_set);
        }
        self.render_modals(ctx, canvas_area);
        self.check_depth(fb_size.0);
        self.save_settings(ctx.input(|i| i.pointer.any_down()));
        self.menu_bar.update_native(&self.session, &self.menu_state());
        let interactive_render = interactive || self.script_runtime.is_animating_view();
        self.maybe_submit_render(fb_size, moved, interactive_render);
        self.canvas_reveal
            .update(self.overlay_scene.screen_blanked, self.request_gen);

        let cont_rot = self.session.state().filters.rotate.enabled
            && self.session.state().filters.rotate.continuous_speed_rad.abs() > 1e-6;
        if self.tools.is_animating()
            || self.session.kinematics().is_moving()
            || self.session.auto_zoom().is_some()
            || self.session.autopilot_enabled()
            || script_active
            || self.session.state().palette.cycle_enabled
            || cont_rot
            || self.zen_hint_until.is_some()
            || !self.overlay_scene.toasts.is_empty()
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

        let shift_z = translate_egui_key(egui::Key::Z, shift).unwrap();
        assert_eq!(
            reg.lookup_shortcut(shift_z, false).map(|s| s.id.as_str()),
            Some("view.reset")
        );

        for (key, id) in [
            (egui::Key::OpenBracket, "color.prev-palette"),
            (egui::Key::CloseBracket, "color.next-palette"),
        ] {
            let bracket = translate_egui_key(key, none).unwrap();
            let spec = reg.lookup_shortcut(bracket, false).unwrap();
            assert_eq!(spec.id, id);
            assert!(reg.lookup_shortcut(bracket, true).is_none());
        }

        let eq = translate_egui_key(egui::Key::Equals, none).unwrap();
        assert_eq!(
            reg.lookup_shortcut(eq, false).map(|s| s.id.as_str()),
            Some("color.shift-forward")
        );

        let plus = translate_egui_key(egui::Key::Plus, none).unwrap();
        assert_eq!(plus, eq);

        let minus = translate_egui_key(egui::Key::Minus, none).unwrap();
        assert_eq!(
            reg.lookup_shortcut(minus, false).map(|s| s.id.as_str()),
            Some("color.shift-backward")
        );
    }

    #[test]
    fn the_inspector_covers_the_canvas_without_moving_it() {
        let ctx = egui::Context::default();
        let window = Rect::from_min_size(Pos2::ZERO, Vec2::new(800.0, 600.0));
        let mut inspector: Option<Rect> = None;
        // Where the canvas is, and whether it has the pointer.
        let mut frame = |open: bool, pointer: Pos2| {
            let input = egui::RawInput {
                screen_rect: Some(window),
                events: vec![egui::Event::PointerMoved(pointer)],
                ..Default::default()
            };
            let mut canvas = None;
            crate::gui::test_frame(&ctx, input, |ui| {
                let area = ui.available_rect_before_wrap();
                egui::CentralPanel::default()
                    .frame(Frame::NONE)
                    .show(ui, |ui| {
                        let rect = ui.max_rect();
                        let id = Id::unique("test_canvas");
                        let response = ui.interact(rect, id, Sense::click_and_drag());
                        canvas = Some((rect, response.hovered()));
                    });
                inspector = open.then(|| {
                    floating_inspector(ui, area, inspector, 25, |ui| {
                        ui.label("Text");
                    })
                });
            });
            (canvas.unwrap(), inspector)
        };
        let (left, right) = (Pos2::new(100.0, 400.0), Pos2::new(700.0, 400.0));
        frame(false, right);
        let ((closed, hovered), _) = frame(false, right);
        assert!(hovered);
        for _ in 0..3 {
            frame(true, right);
        }
        let ((open, hovered), rect) = frame(true, right);
        assert_eq!(open, closed);
        assert!(rect.unwrap().contains(right), "{rect:?}");
        assert!(!hovered, "the canvas must not react under the Inspector");
        frame(true, left);
        let ((_, hovered), _) = frame(true, left);
        assert!(hovered);
    }

    #[test]
    fn the_picture_makes_room_for_the_inspector_only_if_told_to() {
        let window = Rect::from_min_size(Pos2::ZERO, Vec2::new(800.0, 600.0));
        let inspector = |left| Some(Rect::from_min_max(Pos2::new(left, 0.0), window.max));
        assert_eq!(canvas_area(window, inspector(500.0), false), window);
        assert_eq!(canvas_area(window, None, true), window);
        let beside = canvas_area(window, inspector(500.0), true);
        assert_eq!(beside, window.with_max_x(500.0));
        // An Inspector as wide as the window leaves a strip.
        let strip = canvas_area(window, inspector(0.0), true);
        assert_eq!(strip.width(), 120.0);
    }

    #[test]
    fn copy_and_paste_with_shift_reach_the_coordinate_commands() {
        let command = egui::Modifiers {
            ctrl: true,
            command: true,
            ..Default::default()
        };
        let with_shift = egui::Modifiers {
            shift: true,
            ..command
        };
        let registry = CommandRegistry::with_defaults();
        let command_for = |event: egui::Event, focused| {
            let ctx = egui::Context::default();
            let input = egui::RawInput {
                events: vec![event],
                ..Default::default()
            };
            let mut keys = Vec::new();
            crate::gui::test_frame(&ctx, input, |ui| keys = ui.input(|i| pressed_keys(i, focused)));
            keys.into_iter()
                .filter_map(|(key, modifiers)| translate_egui_key(key, modifiers))
                .find_map(|shortcut| registry.lookup_shortcut(shortcut, focused))
                .map(|spec| spec.command.clone())
        };
        let press = |key| egui::Event::Key {
            key,
            physical_key: None,
            pressed: true,
            repeat: false,
            modifiers: with_shift,
        };
        let (copy, paste) = (press(egui::Key::C), press(egui::Key::V));
        assert_eq!(
            command_for(copy.clone(), false),
            Some(Command::CopyCoordinates)
        );
        assert_eq!(
            command_for(paste.clone(), false),
            Some(Command::PasteCoordinates)
        );
        // In a text field, and without Shift, they never touch the view.
        assert_eq!(command_for(copy, true), None);
        assert_eq!(command_for(paste, true), None);
        assert_eq!(command_for(egui::Event::Copy, false), None);
        assert_eq!(command_for(egui::Event::Paste("0 0 4".into()), false), None);
    }

    #[test]
    fn a_plus_typed_with_shift_shifts_the_palette() {
        let registry = CommandRegistry::with_defaults();
        for key in [egui::Key::Plus, egui::Key::Equals] {
            let shortcut = translate_egui_key(key, egui::Modifiers::SHIFT).unwrap();
            let spec = registry.lookup_shortcut(shortcut, false).unwrap();
            assert_eq!(spec.command, Command::ShiftPaletteForward);
            assert!(registry.lookup_shortcut(shortcut, true).is_none());
        }
    }

    #[test]
    fn focus_gating_blocks_zen_and_single_keys_when_typing() {
        let none = egui::Modifiers::NONE;
        let cmd = egui::Modifiers {
            command: true,
            ..Default::default()
        };
        let reg = CommandRegistry::with_defaults();

        for key in [egui::Key::Tab, egui::Key::R, egui::Key::P] {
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

    #[test]
    fn waiting_for_the_picture_ignores_what_moves_by_itself() {
        let progress = FrameProgress {
            requested_gen: 9,
            changed_gen: 7,
            completed_gen: 7,
            has_pending_work: true,
            calculating: false,
        };
        let effects = SessionDirtyFlags {
            effects_advanced: true,
            ..Default::default()
        };
        assert!(progress.is_complete(effects, true));
        assert!(!progress.is_complete(effects, false));
        let changed = SessionDirtyFlags {
            needs_redraw: true,
            ..effects
        };
        assert!(!progress.is_complete(changed, true));
        assert!(!FrameProgress {
            completed_gen: 6,
            ..progress
        }
        .is_complete(effects, true));
        assert!(!FrameProgress {
            calculating: true,
            ..progress
        }
        .is_complete(effects, true));
    }

    #[test]
    fn blanked_canvas_stays_black_until_the_new_scene_is_drawn() {
        let mut reveal = CanvasReveal::default();
        reveal.frame_shown(3);
        reveal.update(true, 3);
        assert!(!reveal.is_waiting());
        // The script lifts the blanking and changes the formula in one step.
        reveal.update(false, 4);
        assert!(reveal.is_waiting());
        reveal.update(false, 5);
        reveal.frame_shown(3);
        assert!(reveal.is_waiting(), "an older frame must not reveal the canvas");
        reveal.frame_shown(5);
        assert!(!reveal.is_waiting());
        // Nothing changed behind the blanking, so there is no frame to wait for.
        reveal.update(true, 5);
        reveal.update(false, 5);
        assert!(!reveal.is_waiting());
    }

    #[test]
    fn a_random_example_is_never_the_last_one() {
        for last in 0..3 {
            for _ in 0..50 {
                let next = random_example(3, Some(last));
                assert!(next < 3 && next != last);
            }
        }
        assert_eq!(random_example(1, Some(0)), 0);
        assert!(random_example(5, None) < 5);
    }

    #[cfg(feature = "i18n")]
    #[test]
    fn the_tab_names_fit_into_the_narrowest_inspector() {
        let ctx = egui::Context::default();
        let _ = install_fallback_fonts(&ctx);
        apply_studio_theme(&ctx, StudioTheme::Dark);
        crate::gui::test_frame(&ctx, egui::RawInput::default(), |ui| {
            let room = INSPECTOR_MIN_WIDTH - 2.0 * f32::from(INSPECTOR_MARGIN);
            for info in xaos_headless::i18n::SUPPORTED_LOCALES {
                let localizer = Localizer::for_locale(info.code);
                for tab in InspectorTab::ALL {
                    let label = localizer.text_or(tab.title_key(), tab.default_title());
                    let width = icons::tab_button(ui, false, icons::of_tab(tab), &label).rect.width();
                    assert!(width <= room, "{}: '{label}' takes {width}", info.code);
                }
            }
        });
    }

    /// Every tab in every language, with the longest numbers and as many controls as possible.
    #[cfg(feature = "i18n")]
    #[test]
    fn every_tab_fits_into_the_inspector_as_it_opens() {
        use xaos_core::palette::{InColorMode, OutColorMode};

        let ctx = egui::Context::default();
        let _ = install_fallback_fonts(&ctx);
        apply_studio_theme(&ctx, StudioTheme::Dark);
        let room = INSPECTOR_WIDTH - 2.0 * f32::from(INSPECTOR_MARGIN);
        let mut too_wide = Vec::new();
        for info in xaos_headless::i18n::SUPPORTED_LOCALES {
            let mut localizer = Localizer::for_locale(info.code);
            let mut session = SessionController::new();
            let mut spec = session.active_palette_spec().clone();
            spec.lut_size = 1024;
            session.set_custom_palette(spec);
            session.set_out_color_mode(OutColorMode::TrueColor);
            session.set_in_color_mode(InColorMode::TrueColor);
            session.set_mode(FractalMode::Julia {
                seed_re: BigFixed::from_f64(-0.7, 2),
                seed_im: BigFixed::from_f64(0.27, 2),
            });
            session.set_z0_offset(0.1, 0.1);
            session.set_autopilot(true);
            let mut registry = InspectorRegistry::new();
            crate::gui::inspector::register_default_sections(&mut registry).unwrap();
            let mut settings = SettingsTab::default();
            let mut config = UserConfig::default();
            let mut overlay_scene = OverlayScene::new();
            let mut theme = StudioTheme::Dark;
            for tab in InspectorTab::ALL {
                let mut width = 0.0;
                // Tables know their widths in the second frame.
                for _ in 0..2 {
                    crate::gui::test_frame(&ctx, egui::RawInput::default(), |ui| {
                        ui.set_max_width(room);
                        let shown = ui.scope(|ui| {
                            if tab == InspectorTab::Settings {
                                let target = SettingsTarget {
                                    config: &mut config,
                                    session: &mut session,
                                    overlay_scene: &mut overlay_scene,
                                    hud_visible: &mut true,
                                    theme: &mut theme,
                                    localizer: &mut localizer,
                                };
                                settings.show(ui, target, Duration::from_millis(16));
                            } else {
                                let mut ui_ctx = InspectorUiContext::with_egui(tab, &localizer, ui);
                                registry.show_tab(tab, &mut ui_ctx, &mut session);
                            }
                        });
                        width = shown.response.rect.width();
                    });
                }
                if width > room + 0.5 {
                    too_wide.push(format!("{} {} {width}", tab.id(), info.code));
                }
            }
        }
        assert!(too_wide.is_empty(), "wider than {room}: {too_wide:#?}");
    }

    #[cfg(feature = "i18n")]
    #[test]
    fn the_tabs_take_three_lines_in_most_languages_in_the_inspector_as_it_opens() {
        let ctx = egui::Context::default();
        let _ = install_fallback_fonts(&ctx);
        apply_studio_theme(&ctx, StudioTheme::Dark);
        crate::gui::test_frame(&ctx, egui::RawInput::default(), |ui| {
            let font = egui::TextStyle::Button.resolve(ui.style());
            let mut measured = Vec::new();
            for info in xaos_headless::i18n::SUPPORTED_LOCALES {
                let localizer = Localizer::for_locale(info.code);
                let labels = InspectorTab::ALL
                    .map(|tab| localizer.text_or(tab.title_key(), tab.default_title()));
                // Without a font for the language, as on CI, this would measure the boxes that
                // stand for missing letters.
                let has_font = labels.iter().flat_map(|label| label.chars()).all(|letter| {
                    letter.is_whitespace() || ui.fonts_mut(|fonts| fonts.has_glyph(&font, letter))
                });
                if !has_font {
                    continue;
                }
                measured.push(info.code);
                let widths = InspectorTab::ALL.map(|tab| {
                    let label = localizer.text_or(tab.title_key(), tab.default_title());
                    icons::tab_button(ui, false, icons::of_tab(tab), &label).rect.width()
                });
                let lines = |room: f32| {
                    let mut lines = 1;
                    let mut x = 0.0;
                    for width in widths {
                        if x > 0.0 && x + width > room {
                            lines += 1;
                            x = 0.0;
                        }
                        x += width + 4.0;
                    }
                    lines
                };
                let room = INSPECTOR_WIDTH - 2.0 * f32::from(INSPECTOR_MARGIN);
                // Long names need one line more in these languages.
                let most = if ["hy", "sr", "uk"].contains(&info.code) { 4 } else { 3 };
                assert!(lines(room) <= most, "{}: {widths:?}", info.code);
            }
            // The fonts of the interface itself have these letters.
            for code in ["en-US", "de", "hu", "uk"] {
                assert!(measured.contains(&code), "{code} was not measured: {measured:?}");
            }
        });
    }

    #[test]
    fn zoom_control_commands_are_classified_for_playback_gating() {
        for cmd in [
            Command::ResetView,
            Command::SpeedUp,
            Command::SpeedDown,
            Command::ToggleAutopilot,
            Command::CancelAutoZoom,
        ] {
            assert!(cmd.is_blocked_by_script(), "{cmd:?} should be gated during playback");
        }
        for cmd in [
            Command::ToggleZenMode,
            Command::ToggleInspector,
            Command::ToggleFullscreen,
            Command::PlayTutorial("intro".to_string()),
        ] {
            assert!(!cmd.is_blocked_by_script(), "{cmd:?} should remain available during playback");
        }
    }
}
