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

//! Sandboxed `boa_engine` (ES2023+) runtime bound to [`VirtualClock`] and
//! [`ScriptHost`] with deterministic Promises, loop/recursion/stack limits, and
//! `AtomicBool` cancellation.

use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

use boa_engine::builtins::promise::{PromiseState, ResolvingFunctions};
use boa_engine::object::builtins::JsPromise;
use boa_engine::object::ObjectInitializer;
use boa_engine::property::Attribute;
use boa_engine::{js_string, Context, JsArgs, JsNativeError, JsResult, JsValue, NativeFunction, Source};
use xaos_core::bigfixed::BigFixed;
use xaos_core::filters::{EdgeMode, FilterId};
use xaos_core::formula_compiler::UserFormula;
use xaos_core::fractal::{Formula, FormulaId, FractalMode, PlaneTransform};
use xaos_core::nav::{SessionController, SessionState};
use xaos_core::overlay::{LineItem, OverlayColor, OverlayPoint, OverlayScene, TextAlignH, TextAlignV, TextItem};
use xaos_core::palette::{ColoringSpec, InColorMode, OutColorMode, PaletteAlgorithm, TrueColorMode};
use xaos_core::scene::SceneFile;
use xaos_core::scripting::{
    EasingKind, ScriptHost, SessionScriptHost, ViewSnapshot, VirtualClock, WaitHandle,
};
use xaos_core::viewport::Viewport;

use crate::i18n::Localizer;

const MAX_LOG_ENTRIES: usize = 500;
const LOOP_ITERATION_LIMIT: u64 = 200_000;
const RECURSION_LIMIT: usize = 128;
const STACK_SIZE_LIMIT: usize = 4096;
const MAX_DRY_RUN_EVENTS: usize = 20_000;
const MAX_DRY_RUN_DURATION_SECS: f64 = 3600.0;

struct NoopScriptHost {
    viewport: Viewport,
    angle_rad: f64,
    formula: Formula,
    is_julia: bool,
    julia_seed: Option<(BigFixed, BigFixed)>,
}

impl Default for NoopScriptHost {
    fn default() -> Self {
        Self {
            viewport: Viewport::mandelbrot_default(),
            angle_rad: 0.0,
            formula: FormulaId::Mandel.into(),
            is_julia: false,
            julia_seed: None,
        }
    }
}

impl ScriptHost for NoopScriptHost {
    fn set_view(&mut self, cx: BigFixed, cy: BigFixed, span_x: f64, span_y: f64) {
        self.viewport = Viewport {
            center_x: cx,
            center_y: cy,
            span_x,
            span_y,
        };
    }
    fn set_view_smooth(&mut self, cx: BigFixed, cy: BigFixed, span_x: f64, span_y: f64) {
        self.set_view(cx, cy, span_x, span_y);
    }
    fn get_viewport(&self) -> Viewport {
        self.viewport.clone()
    }
    fn get_view_snapshot(&self) -> ViewSnapshot {
        ViewSnapshot {
            x: "0".to_string(),
            y: "0".to_string(),
            span_x: self.viewport.span_x,
            span_y: self.viewport.span_y,
            angle_deg: self.angle_rad.to_degrees(),
        }
    }
    fn set_formula(&mut self, formula: Formula) {
        let meta = formula.meta();
        self.viewport = formula.default_viewport();
        self.formula = formula;
        self.angle_rad = 0.0;
        self.is_julia = meta.default_is_julia;
        self.julia_seed = match meta.default_mode() {
            FractalMode::Julia { seed_re, seed_im } => Some((seed_re, seed_im)),
            _ => None,
        };
    }
    fn set_user_formula(&mut self, formula: Formula) {
        if self.formula.as_user().is_some() {
            self.formula = formula;
        } else {
            self.set_formula(formula);
        }
    }
    fn set_plane(&mut self, _plane: PlaneTransform) {}
    fn set_julia_mode(&mut self, enabled: bool) {
        if enabled && !self.is_julia && self.julia_seed.is_none() {
            let meta = self.formula.meta();
            self.julia_seed = Some(if self.viewport.zoom_factor() > 1.5 {
                (self.viewport.center_x.clone(), self.viewport.center_y.clone())
            } else if meta.default_seed != (0.0, 0.0) {
                (
                    BigFixed::from_f64(meta.default_seed.0, 2),
                    BigFixed::from_f64(meta.default_seed.1, 2),
                )
            } else {
                (BigFixed::from_f64(-0.7, 2), BigFixed::from_f64(0.27015, 2))
            });
        }
        self.is_julia = enabled;
    }
    fn set_fast_julia(&mut self, _enabled: bool) {}
    fn set_julia_seed(&mut self, re: BigFixed, im: BigFixed) {
        self.is_julia = true;
        self.julia_seed = Some((re, im));
    }
    fn set_scripted_julia_seed(&mut self, re: BigFixed, im: BigFixed) {
        self.julia_seed = Some((re, im));
    }
    fn get_julia_seed(&self) -> Option<(BigFixed, BigFixed)> {
        self.julia_seed.clone()
    }
    fn set_parameter_mode(&mut self) {
        if self.is_julia {
            self.viewport = self.formula.default_viewport();
            self.angle_rad = 0.0;
        }
        self.is_julia = false;
        self.julia_seed = None;
    }
    fn set_z0_offset(&mut self, _re: f64, _im: f64) {}
    fn set_angle_rad(&mut self, angle_rad: f64) {
        self.angle_rad = angle_rad;
    }
    fn get_angle_rad(&self) -> f64 {
        self.angle_rad
    }
    fn set_auto_rotate(&mut self, _enabled: bool, _speed_deg: Option<f64>) {}
    fn set_max_iterations(&mut self, _manual: Option<u32>) {}
    fn set_bailout_sq(&mut self, _bailout_sq: f64) {}
    fn set_periodicity(&mut self, _enabled: bool) {}
    fn set_solid_guess_range(&mut self, _range: usize) {}
    fn set_coloring(&mut self, _spec: ColoringSpec) {}
    fn set_palette_preset(&mut self, _idx: usize) {}
    fn set_palette_procedural(&mut self, _seed: u32, _algo: PaletteAlgorithm) {}
    fn set_palette_phase(&mut self, _phase: f32) {}
    fn set_palette_cycling(&mut self, _enabled: bool, _speed: Option<f32>) {}
    fn set_palette_c256(&mut self, _enabled: bool) {}
    fn set_filter_enabled(&mut self, _id: FilterId, _enabled: bool) {}
    fn set_edge_filter(&mut self, _enabled: bool, _mode: Option<EdgeMode>) {}
    fn load_scene_json(&mut self, json: &str) -> Result<(), String> {
        let scene = SceneFile::from_json(json)?;
        self.formula = scene.state.formula;
        self.viewport = scene.state.viewport;
        self.angle_rad = scene.state.angle_rad;
        self.is_julia = scene.state.mode.is_julia();
        self.julia_seed = match scene.state.mode {
            FractalMode::Julia { seed_re, seed_im } => Some((seed_re, seed_im)),
            FractalMode::Parameter => None,
        };
        Ok(())
    }
    fn to_scene_json(&self) -> String {
        String::new()
    }
    fn reset_view(&mut self) {
        self.viewport = self.formula.default_viewport();
        self.angle_rad = 0.0;
    }
    fn reset_full_state(&mut self) {
        *self = Self::default();
    }
    fn add_line(&mut self, _item: LineItem) -> u32 {
        0
    }
    fn update_line(&mut self, _id: u32, _start: OverlayPoint, _end: OverlayPoint, _alpha: f32) -> bool {
        true
    }
    fn get_line(&self, _id: u32) -> Option<LineItem> {
        None
    }
    fn remove_line(&mut self, _id: u32) -> bool {
        true
    }
    fn clear_lines(&mut self) {}
    fn set_subtitle(&mut self, _item: TextItem) {}
    fn set_subtitle_slot(&mut self, _item: TextItem) {}
    fn clear_subtitle(&mut self) {}
    fn clear_screen(&mut self) {}
    fn display(&mut self) {}
    fn set_grid(&mut self, _enabled: bool) {}
    fn notify(&mut self, _msg: String, _duration_secs: f32) {}
    fn log_message(&mut self, _msg: String) {}
}

/// Fast event-driven dry-run computing the exact virtual-clock duration of a finite script.
/// Returns `None` for open-ended/infinite scripts, errors, or scripts exceeding the event/time cap.
fn estimate_script_duration(source: &str, localizer: &Localizer, offline: bool) -> Option<f64> {
    let cancel_flag = Arc::new(AtomicBool::new(false));
    let bridge = Rc::new(RefCell::new(BridgeState::new(
        cancel_flag,
        Rc::new(RefCell::new(Vec::new())),
        false,
    )));
    {
        let mut b = bridge.borrow_mut();
        let owned = Localizer::for_locale(localizer.active_locale());
        b.cached_locale = localizer.active_locale().to_string();
        b.i18n_lookup = Some(Rc::new(move |key: &str| owned.text_or(key, key)));
    }

    let mut ctx = build_sandboxed_context_with_clock(offline.then(|| Rc::clone(&bridge))).ok()?;
    let wrapped = format!("(async () => {{\n{source}\n}})();");
    let _guard = BridgeGuard::enter(&bridge);
    ctx.eval(Source::from_bytes(wrapped.as_bytes())).ok()?;
    ctx.run_jobs().ok()?;
    bridge.borrow_mut().queued_ops.clear();

    let mut noop_host = NoopScriptHost::default();
    let deadline = std::time::Instant::now() + std::time::Duration::from_millis(500);
    for _ in 0..MAX_DRY_RUN_EVENTS {
        if std::time::Instant::now() >= deadline {
            return None;
        }
        let (has_work, next_dt, now) = {
            let b = bridge.borrow();
            (
                b.clock.has_active_tracks() || !b.pending_resolvers.is_empty(),
                b.clock.next_event_dt(),
                b.clock.now(),
            )
        };
        if !has_work {
            return Some(now);
        }
        let dt = next_dt?;
        if now + dt > MAX_DRY_RUN_DURATION_SECS {
            return None;
        }
        let completed = bridge.borrow_mut().clock.tick(dt, &mut noop_host, true);
        if completed.is_empty() {
            return None;
        }
        for handle in completed {
            let res_opt = bridge.borrow_mut().pending_resolvers.remove(&handle);
            if let Some(resolvers) = res_opt {
                let _ = resolvers.resolve.call(&JsValue::undefined(), &[], &mut ctx);
            }
        }
        ctx.run_jobs().ok()?;
        bridge.borrow_mut().queued_ops.clear();
    }
    None
}

enum HostOp {
    SetView {
        cx: BigFixed,
        cy: BigFixed,
        span_x: f64,
        span_y: f64,
    },
    SetViewSmooth {
        cx: BigFixed,
        cy: BigFixed,
        span_x: f64,
        span_y: f64,
    },
    SetFormula(Formula),
    SetUserFormula(Formula),
    SetPlane(PlaneTransform),
    SetJuliaMode(bool),
    SetFastJulia(bool),
    SetParameterMode,
    SetJuliaSeed {
        re: BigFixed,
        im: BigFixed,
    },
    SetScriptedJuliaSeed {
        re: BigFixed,
        im: BigFixed,
    },
    SetZ0Offset {
        re: f64,
        im: f64,
    },
    SetAngleRad(f64),
    SetAutoRotate {
        enabled: bool,
        speed_deg: Option<f64>,
    },
    SetMaxIterations(Option<u32>),
    SetBailout(f64),
    SetPeriodicity(bool),
    SetSolidGuessRange(usize),
    SetColoring {
        out_mode: Option<OutColorMode>,
        in_mode: Option<InColorMode>,
        out_tcolor: Option<TrueColorMode>,
        in_tcolor: Option<TrueColorMode>,
        de_shading: Option<bool>,
    },
    SetPalette {
        preset: Option<usize>,
        procedural: Option<(u32, PaletteAlgorithm)>,
        phase: Option<f32>,
        cycle_enabled: Option<bool>,
        cycle_speed: Option<f32>,
    },
    SetPaletteC256(bool),
    SetFilter {
        id: FilterId,
        enabled: bool,
    },
    SetEdgeFilter {
        enabled: bool,
        mode: Option<EdgeMode>,
    },
    LoadScene(String),
    ResetFullState,
    AddLine(LineItem),
    RemoveLine(u32),
    ClearLines,
    SetSubtitle(TextItem),
    ClearSubtitle,
    ClearScreen,
    Display,
    SetGrid(bool),
    Notify {
        msg: String,
        duration_secs: f32,
    },
}

type I18nLookupFn = Rc<dyn Fn(&str) -> String>;

struct BridgeState {
    clock: VirtualClock,
    pending_resolvers: HashMap<WaitHandle, ResolvingFunctions>,
    queued_ops: Vec<HostOp>,
    cached_viewport: Viewport,
    cached_angle_rad: f64,
    cached_formula: Formula,
    /// What `setFormula("user")` selects.
    cached_user_formula: Formula,
    cached_is_julia: bool,
    cached_julia_seed: Option<(BigFixed, BigFixed)>,
    cached_session_state: SessionState,
    cached_lines: HashMap<u32, LineItem>,
    next_line_id: u32,
    letters_per_sec: f64,
    last_text_chars: usize,
    cancel_flag: Arc<AtomicBool>,
    logs: Rc<RefCell<Vec<String>>>,
    cached_locale: String,
    i18n_lookup: Option<I18nLookupFn>,
    is_repl: bool,
}

impl BridgeState {
    fn new(cancel_flag: Arc<AtomicBool>, logs: Rc<RefCell<Vec<String>>>, is_repl: bool) -> Self {
        Self {
            clock: VirtualClock::new(),
            pending_resolvers: HashMap::new(),
            queued_ops: Vec::new(),
            cached_viewport: Viewport::mandelbrot_default(),
            cached_angle_rad: 0.0,
            cached_formula: FormulaId::Mandel.into(),
            cached_user_formula: SessionController::new().user_formula(),
            cached_is_julia: false,
            cached_julia_seed: None,
            cached_session_state: SessionState::default(),
            cached_lines: HashMap::new(),
            next_line_id: 1,
            letters_per_sec: 15.0,
            last_text_chars: 0,
            cancel_flag,
            logs,
            cached_locale: String::new(),
            i18n_lookup: None,
            is_repl,
        }
    }

    fn text_sleep_duration(&self) -> f64 {
        let rate = self.letters_per_sec.clamp(1.0, 200.0);
        (0.5 + (self.last_text_chars as f64) / rate).clamp(0.5, 30.0)
    }

    fn sync_from_host(&mut self, host: &SessionScriptHost<'_>, localizer: &Localizer) {
        self.cached_viewport = host.get_viewport();
        self.cached_angle_rad = host.get_angle_rad();
        self.cached_formula = host.session.state().formula.clone();
        self.cached_user_formula = host.session.user_formula();
        self.cached_is_julia = host.session.state().mode.is_julia();
        self.cached_julia_seed = host.get_julia_seed();
        self.cached_session_state = host.session.state().clone();
        self.cached_lines.clear();
        let mut max_id = 0u32;
        for line in &host.overlay.lines {
            self.cached_lines.insert(line.id, line.clone());
            max_id = max_id.max(line.id);
        }
        if max_id >= self.next_line_id {
            self.next_line_id = max_id.saturating_add(1);
        }
        let code = localizer.active_locale();
        if self.cached_locale != code || self.i18n_lookup.is_none() {
            let owned = Localizer::for_locale(code);
            self.cached_locale = code.to_string();
            self.i18n_lookup = Some(Rc::new(move |key: &str| owned.text_or(key, key)));
        }
    }

    /// Mirrors [`ScriptHost::set_formula`] in the cached state.
    fn select_formula(&mut self, formula: Formula) {
        let meta = formula.meta();
        self.cached_viewport = formula.default_viewport();
        self.cached_angle_rad = 0.0;
        self.cached_is_julia = meta.default_is_julia;
        self.cached_julia_seed = match meta.default_mode() {
            FractalMode::Julia { seed_re, seed_im } => Some((seed_re, seed_im)),
            FractalMode::Parameter => None,
        };
        self.cached_formula = formula;
    }

    fn push_log(&mut self, msg: impl Into<String>) {
        let mut logs = self.logs.borrow_mut();
        if logs.len() >= MAX_LOG_ENTRIES {
            let overflow = logs.len() + 1 - MAX_LOG_ENTRIES;
            logs.drain(0..overflow);
        }
        logs.push(msg.into());
    }

    fn apply_op(
        op: &HostOp,
        host: &mut SessionScriptHost<'_>,
        next_line_id: &mut u32,
        logs: Option<&Rc<RefCell<Vec<String>>>>,
    ) {
        match op {
            HostOp::SetView {
                cx,
                cy,
                span_x,
                span_y,
            } => host.set_view(cx.clone(), cy.clone(), *span_x, *span_y),
            HostOp::SetViewSmooth {
                cx,
                cy,
                span_x,
                span_y,
            } => host.set_view_smooth(cx.clone(), cy.clone(), *span_x, *span_y),
            HostOp::SetFormula(formula) => host.set_formula(formula.clone()),
            HostOp::SetUserFormula(formula) => host.set_user_formula(formula.clone()),
            HostOp::SetPlane(p) => host.set_plane(*p),
            HostOp::SetJuliaMode(en) => host.set_julia_mode(*en),
            HostOp::SetFastJulia(en) => host.set_fast_julia(*en),
            HostOp::SetParameterMode => host.set_parameter_mode(),
            HostOp::SetJuliaSeed { re, im } => host.set_julia_seed(re.clone(), im.clone()),
            HostOp::SetScriptedJuliaSeed { re, im } => {
                host.set_scripted_julia_seed(re.clone(), im.clone())
            }
            HostOp::SetZ0Offset { re, im } => host.set_z0_offset(*re, *im),
            HostOp::SetAngleRad(a) => host.set_angle_rad(*a),
            HostOp::SetAutoRotate { enabled, speed_deg } => {
                host.set_auto_rotate(*enabled, *speed_deg);
            }
            HostOp::SetMaxIterations(m) => host.set_max_iterations(*m),
            HostOp::SetBailout(b) => host.set_bailout_sq(*b),
            HostOp::SetPeriodicity(p) => host.set_periodicity(*p),
            HostOp::SetSolidGuessRange(r) => host.set_solid_guess_range(*r),
            HostOp::SetColoring {
                out_mode,
                in_mode,
                out_tcolor,
                in_tcolor,
                de_shading,
            } => {
                let mut spec = host.session.state().palette.coloring;
                if let Some(m) = out_mode {
                    spec.out_mode = *m;
                }
                if let Some(m) = in_mode {
                    spec.in_mode = *m;
                }
                if let Some(m) = out_tcolor {
                    spec.out_tcolor = *m;
                }
                if let Some(m) = in_tcolor {
                    spec.in_tcolor = *m;
                }
                if let Some(d) = de_shading {
                    spec.de_shading = *d;
                }
                host.set_coloring(spec);
            }
            HostOp::SetPalette {
                preset,
                procedural,
                phase,
                cycle_enabled,
                cycle_speed,
            } => {
                if let Some((seed, algo)) = procedural {
                    host.set_palette_procedural(*seed, *algo);
                } else if let Some(idx) = preset {
                    host.set_palette_preset(*idx);
                }
                if let Some(p) = phase {
                    host.set_palette_phase(*p);
                }
                if let Some(en) = cycle_enabled {
                    host.set_palette_cycling(*en, *cycle_speed);
                } else if let Some(spd) = cycle_speed {
                    host.session.set_palette_cycle_speed(*spd);
                }
            }
            HostOp::SetPaletteC256(en) => host.set_palette_c256(*en),
            HostOp::SetFilter { id, enabled } => host.set_filter_enabled(*id, *enabled),
            HostOp::SetEdgeFilter { enabled, mode } => host.set_edge_filter(*enabled, *mode),
            HostOp::LoadScene(json) => {
                if let Err(e) = host.load_scene_json(json) {
                    if let Some(logs) = logs {
                        let mut l = logs.borrow_mut();
                        if l.len() >= MAX_LOG_ENTRIES {
                            let overflow = l.len() + 1 - MAX_LOG_ENTRIES;
                            l.drain(0..overflow);
                        }
                        l.push(format!("loadScene error: {e}"));
                    }
                }
            }
            HostOp::ResetFullState => host.reset_full_state(),
            HostOp::AddLine(item) => {
                let assigned = item.id;
                host.overlay.add_line(item.clone());
                if assigned >= *next_line_id {
                    *next_line_id = assigned.saturating_add(1);
                }
            }
            HostOp::RemoveLine(id) => {
                host.remove_line(*id);
            }
            HostOp::ClearLines => host.clear_lines(),
            HostOp::SetSubtitle(item) => host.set_subtitle_slot(item.clone()),
            HostOp::ClearSubtitle => host.clear_subtitle(),
            HostOp::ClearScreen => host.clear_screen(),
            HostOp::Display => host.display(),
            HostOp::SetGrid(en) => host.set_grid(*en),
            HostOp::Notify { msg, duration_secs } => host.notify(msg.clone(), *duration_secs),
        }
    }

    fn drain_ops(&mut self, host: &mut SessionScriptHost<'_>) {
        let ops = std::mem::take(&mut self.queued_ops);
        let logs = Rc::clone(&self.logs);
        for op in &ops {
            Self::apply_op(op, host, &mut self.next_line_id, Some(&logs));
        }
        self.cached_viewport = host.get_viewport();
        self.cached_angle_rad = host.get_angle_rad();
        self.cached_formula = host.session.state().formula.clone();
        self.cached_user_formula = host.session.user_formula();
        self.cached_is_julia = host.session.state().mode.is_julia();
        self.cached_julia_seed = host.get_julia_seed();
        self.cached_session_state = host.session.state().clone();
    }
}

thread_local! {
    static ACTIVE_BRIDGE: RefCell<Option<Rc<RefCell<BridgeState>>>> = const { RefCell::new(None) };
}

struct BridgeGuard {
    prev: Option<Rc<RefCell<BridgeState>>>,
}

impl BridgeGuard {
    fn enter(bridge: &Rc<RefCell<BridgeState>>) -> Self {
        let prev = ACTIVE_BRIDGE.with(|slot| slot.borrow_mut().replace(Rc::clone(bridge)));
        Self { prev }
    }
}

impl Drop for BridgeGuard {
    fn drop(&mut self) {
        ACTIVE_BRIDGE.with(|slot| {
            *slot.borrow_mut() = self.prev.take();
        });
    }
}

fn with_bridge<R>(f: impl FnOnce(&mut BridgeState) -> JsResult<R>) -> JsResult<R> {
    let rc = ACTIVE_BRIDGE.with(|slot| slot.borrow().clone()).ok_or_else(|| {
        JsNativeError::error().with_message("no active xaos-rs scripting bridge")
    })?;
    let mut b = rc.borrow_mut();
    if b.cancel_flag.load(Ordering::Acquire) {
        return Err(JsNativeError::error().with_message("script cancelled").into());
    }
    f(&mut b)
}

fn parse_bigfixed_arg(val: &JsValue, frac_limbs: usize, ctx: &mut Context) -> JsResult<BigFixed> {
    if val.is_number() {
        let n = val.to_number(ctx)?;
        if !n.is_finite() {
            return Err(JsNativeError::typ()
                .with_message("coordinate must be finite")
                .into());
        }
        return Ok(BigFixed::from_f64(n, frac_limbs));
    }
    let s = val.to_string(ctx)?.to_std_string_escaped();
    let needed = BigFixed::required_frac_limbs_for_decimal(&s).max(frac_limbs);
    BigFixed::from_decimal_str(&s, needed)
        .map_err(|e| JsNativeError::syntax().with_message(e).into())
}

fn parse_easing(val: Option<&JsValue>, ctx: &mut Context) -> EasingKind {
    let Some(v) = val else {
        return EasingKind::SmoothInOut;
    };
    if v.is_undefined() || v.is_null() {
        return EasingKind::SmoothInOut;
    }
    let s = v
        .to_string(ctx)
        .map(|js| js.to_std_string_escaped())
        .unwrap_or_default();
    match s.to_ascii_lowercase().as_str() {
        "linear" => EasingKind::Linear,
        "cubicinout" | "cubic_in_out" => EasingKind::CubicInOut,
        "expoinout" | "expo_in_out" => EasingKind::ExpoInOut,
        _ => EasingKind::SmoothInOut,
    }
}

fn parse_hex_color(s: &str) -> OverlayColor {
    let trimmed = s.trim().trim_start_matches('#');
    if trimmed.len() == 6 {
        if let (Ok(r), Ok(g), Ok(b)) = (
            u8::from_str_radix(&trimmed[0..2], 16),
            u8::from_str_radix(&trimmed[2..4], 16),
            u8::from_str_radix(&trimmed[4..6], 16),
        ) {
            return OverlayColor::rgba(r, g, b, 235);
        }
    }
    OverlayColor::rgba(255, 225, 130, 230)
}

fn parse_overlay_points(
    obj: &boa_engine::JsObject,
    ctx: &mut Context,
) -> JsResult<(OverlayPoint, OverlayPoint)> {
    let mode = obj
        .get(js_string!("mode"), ctx)?
        .to_string(ctx)
        .map(|s| s.to_std_string_escaped())
        .unwrap_or_else(|_| "screen".to_string());
    let x1 = obj.get(js_string!("x1"), ctx)?;
    let y1 = obj.get(js_string!("y1"), ctx)?;
    let x2 = obj.get(js_string!("x2"), ctx)?;
    let y2 = obj.get(js_string!("y2"), ctx)?;
    match mode.to_ascii_lowercase().as_str() {
        "complex" => {
            let p0 = OverlayPoint::Complex {
                re: parse_bigfixed_arg(&x1, 4, ctx)?,
                im: parse_bigfixed_arg(&y1, 4, ctx)?,
            };
            let p1 = OverlayPoint::Complex {
                re: parse_bigfixed_arg(&x2, 4, ctx)?,
                im: parse_bigfixed_arg(&y2, 4, ctx)?,
            };
            Ok((p0, p1))
        }
        "scaled" => Ok((
            OverlayPoint::Scaled {
                x: x1.to_number(ctx).unwrap_or(0.0),
                y: y1.to_number(ctx).unwrap_or(0.0),
            },
            OverlayPoint::Scaled {
                x: x2.to_number(ctx).unwrap_or(0.0),
                y: y2.to_number(ctx).unwrap_or(0.0),
            },
        )),
        "window" => Ok((
            OverlayPoint::Window {
                x: x1.to_number(ctx).unwrap_or(0.0),
                y: y1.to_number(ctx).unwrap_or(0.0),
            },
            OverlayPoint::Window {
                x: x2.to_number(ctx).unwrap_or(0.0),
                y: y2.to_number(ctx).unwrap_or(0.0),
            },
        )),
        _ => Ok((
            OverlayPoint::Screen {
                x: x1.to_number(ctx).unwrap_or(0.0),
                y: y1.to_number(ctx).unwrap_or(0.0),
            },
            OverlayPoint::Screen {
                x: x2.to_number(ctx).unwrap_or(0.0),
                y: y2.to_number(ctx).unwrap_or(0.0),
            },
        )),
    }
}

fn resolved_void(ctx: &mut Context) -> JsResult<JsValue> {
    let (p, res) = JsPromise::new_pending(ctx);
    let _ = res.resolve.call(&JsValue::undefined(), &[], ctx);
    Ok(p.into())
}

fn rejected_promise(msg: &str, ctx: &mut Context) -> JsResult<JsValue> {
    let (p, res) = JsPromise::new_pending(ctx);
    let err = JsNativeError::error()
        .with_message(msg.to_owned())
        .to_opaque(ctx);
    let _ = res.reject.call(&JsValue::undefined(), &[err.into()], ctx);
    Ok(p.into())
}

fn is_repl_bridge() -> JsResult<bool> {
    with_bridge(|b| Ok(b.is_repl))
}

fn extract_rejection_reason(promise: &JsPromise, ctx: &mut Context) -> Option<String> {
    if let PromiseState::Rejected(reason) = promise.state() {
        let msg = reason
            .to_string(ctx)
            .map(|s| s.to_std_string_escaped())
            .unwrap_or_else(|_| "rejected promise".to_string());
        Some(msg)
    } else {
        None
    }
}

fn make_line_handle(line_id: u32, ctx: &mut Context) -> JsResult<JsValue> {
    let morph_fn = NativeFunction::from_copy_closure_with_captures(
        |_this, args, id, ctx| {
            let target = args
                .get_or_undefined(0)
                .as_object()
                .ok_or_else(|| JsNativeError::typ().with_message("morphTo requires an object"))?;
            let opts = args.get_or_undefined(1).as_object();
            let duration = if let Some(ref o) = opts {
                let dv = o.get(js_string!("duration"), ctx)?;
                if dv.is_undefined() {
                    1.0
                } else {
                    let d = dv.to_number(ctx)?;
                    if !d.is_finite() || d < 0.0 {
                        return Err(JsNativeError::range()
                            .with_message("duration must be a non-negative finite number")
                            .into());
                    }
                    d
                }
            } else {
                1.0
            };
            let easing = if let Some(ref o) = opts {
                let ev = o.get(js_string!("easing"), ctx)?;
                parse_easing(Some(&ev), ctx)
            } else {
                EasingKind::SmoothInOut
            };
            let has_coords = !target.get(js_string!("x1"), ctx)?.is_undefined()
                || !target.get(js_string!("y1"), ctx)?.is_undefined()
                || !target.get(js_string!("x2"), ctx)?.is_undefined()
                || !target.get(js_string!("y2"), ctx)?.is_undefined();
            let end_pts_opt = if has_coords {
                Some(parse_overlay_points(&target, ctx)?)
            } else {
                None
            };
            let end_alpha_val = target.get(js_string!("alpha"), ctx)?;
            let end_alpha_opt = if end_alpha_val.is_undefined() {
                None
            } else {
                let a = end_alpha_val.to_number(ctx)? as f32;
                Some(if a.is_finite() { a.clamp(0.0, 1.0) } else { 1.0 })
            };

            if is_repl_bridge()? {
                return rejected_promise(
                    "Async clock animations are not supported in the REPL",
                    ctx,
                );
            }

            let (promise, resolvers) = JsPromise::new_pending(ctx);
            let found = with_bridge(|b| {
                let Some(cur) = b.cached_lines.get(id).cloned() else {
                    return Ok(false);
                };
                let (end_p0, end_p1) = end_pts_opt
                    .clone()
                    .unwrap_or_else(|| (cur.start.clone(), cur.end.clone()));
                let end_alpha = end_alpha_opt.unwrap_or(cur.alpha);
                let h = b.clock.schedule_line_morph(
                    *id,
                    cur.start.clone(),
                    cur.end.clone(),
                    cur.alpha,
                    end_p0.clone(),
                    end_p1.clone(),
                    end_alpha,
                    duration,
                    easing,
                );
                if let Some(cached) = b.cached_lines.get_mut(id) {
                    cached.start = end_p0;
                    cached.end = end_p1;
                    cached.alpha = end_alpha;
                }
                b.pending_resolvers.insert(h, resolvers.clone());
                Ok(true)
            })?;
            if !found {
                let _ = resolvers.resolve.call(&JsValue::undefined(), &[], ctx);
            }
            Ok(promise.into())
        },
        line_id,
    );

    let remove_fn = NativeFunction::from_copy_closure_with_captures(
        |_this, _args, id, _ctx| {
            with_bridge(|b| {
                b.cached_lines.remove(id);
                b.queued_ops.push(HostOp::RemoveLine(*id));
                Ok(JsValue::undefined())
            })
        },
        line_id,
    );

    let obj = ObjectInitializer::new(ctx)
        .property(js_string!("id"), JsValue::new(line_id as f64), Attribute::READONLY)
        .function(morph_fn, js_string!("morphTo"), 2)
        .function(remove_fn, js_string!("remove"), 0)
        .build();
    Ok(obj.into())
}

/// Offline Date/Date.now use the same virtual time as sleep and morph tracks.
struct ScriptVirtualClock(Rc<RefCell<BridgeState>>);
impl boa_engine::context::Clock for ScriptVirtualClock {
    fn now(&self) -> boa_engine::context::time::JsInstant {
        let seconds = self.0.borrow().clock.now().max(0.0);
        let duration = std::time::Duration::from_secs_f64(seconds);
        boa_engine::context::time::JsInstant::new(duration.as_secs(), duration.subsec_nanos())
    }
}

fn build_sandboxed_context() -> JsResult<Context> {
    build_sandboxed_context_with_clock(None)
}

fn build_sandboxed_context_with_clock(bridge: Option<Rc<RefCell<BridgeState>>>) -> JsResult<Context> {
    let mut ctx = if let Some(bridge) = bridge {
        let mut ctx = Context::builder().clock(Rc::new(ScriptVirtualClock(bridge))).build()?;
        // Fixed, non-cryptographic PRNG for reproducible animation replay.
        ctx.eval(Source::from_bytes(br#"Math.random = (() => {
            let seed = 0x58414f53;
            return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
        })();"#))?;
        ctx
    } else { Context::default() };
    ctx.runtime_limits_mut()
        .set_loop_iteration_limit(LOOP_ITERATION_LIMIT);
    ctx.runtime_limits_mut()
        .set_recursion_limit(RECURSION_LIMIT);
    ctx.runtime_limits_mut()
        .set_stack_size_limit(STACK_SIZE_LIMIT);

    // ease.*
    let ease_obj = ObjectInitializer::new(&mut ctx)
        .property(js_string!("linear"), js_string!("linear"), Attribute::READONLY)
        .property(
            js_string!("smoothInOut"),
            js_string!("smoothInOut"),
            Attribute::READONLY,
        )
        .property(
            js_string!("cubicInOut"),
            js_string!("cubicInOut"),
            Attribute::READONLY,
        )
        .property(
            js_string!("expoInOut"),
            js_string!("expoInOut"),
            Attribute::READONLY,
        )
        .build();
    ctx.register_global_property(js_string!("ease"), ease_obj, Attribute::READONLY)?;

    // sleep(seconds)
    let sleep_fn = NativeFunction::from_copy_closure(|_this, args, ctx| {
        if is_repl_bridge()? {
            return rejected_promise("sleep() is not supported in the REPL", ctx);
        }
        let raw_secs = args.get_or_undefined(0).to_number(ctx)?;
        if !raw_secs.is_finite() || raw_secs < 0.0 {
            return Err(JsNativeError::range()
                .with_message("sleep requires a non-negative finite number")
                .into());
        }
        let secs = raw_secs.max(0.0);
        let (promise, resolvers) = JsPromise::new_pending(ctx);
        with_bridge(|b| {
            let h = b.clock.schedule_sleep(secs);
            b.pending_resolvers.insert(h, resolvers);
            Ok(())
        })?;
        Ok(promise.into())
    });
    ctx.register_global_builtin_callable(js_string!("sleep"), 1, sleep_fn)?;

    // t(key)
    let t_fn = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let key = args
            .get_or_undefined(0)
            .to_string(ctx)?
            .to_std_string_escaped();
        let resolved = with_bridge(|b| {
            Ok(match b.i18n_lookup {
                Some(ref lookup) => lookup(&key),
                None => key.clone(),
            })
        })?;
        Ok(js_string!(resolved).into())
    });
    ctx.register_global_builtin_callable(js_string!("t"), 1, t_fn)?;

    // console.{log,warn,error}
    let make_log_fn = |prefix: &'static str| {
        NativeFunction::from_copy_closure_with_captures(
            |_this, args, pfx, ctx| {
                let mut parts = Vec::with_capacity(args.len());
                for arg in args {
                    parts.push(
                        arg.to_string(ctx)
                            .map(|s| s.to_std_string_escaped())
                            .unwrap_or_else(|_| "<unprintable>".to_string()),
                    );
                }
                let line = if pfx.is_empty() {
                    parts.join(" ")
                } else {
                    format!("{pfx}: {}", parts.join(" "))
                };
                with_bridge(|b| {
                    b.push_log(line);
                    Ok(JsValue::undefined())
                })
            },
            prefix,
        )
    };
    let console_obj = ObjectInitializer::new(&mut ctx)
        .function(make_log_fn(""), js_string!("log"), 1)
        .function(make_log_fn("WARN"), js_string!("warn"), 1)
        .function(make_log_fn("ERR"), js_string!("error"), 1)
        .build();
    ctx.register_global_property(js_string!("console"), console_obj, Attribute::READONLY)?;

    // xaos.*
    let set_view = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let obj = args
            .get_or_undefined(0)
            .as_object()
            .ok_or_else(|| JsNativeError::typ().with_message("setView requires an object"))?;
        let span = obj.get(js_string!("span"), ctx)?.to_number(ctx)?;
        if !span.is_finite() || span <= 0.0 {
            return Err(JsNativeError::range()
                .with_message("setView span must be a positive finite number")
                .into());
        }
        let span_y_val = obj.get(js_string!("spanY"), ctx)?;
        let span_y = if span_y_val.is_undefined() {
            span
        } else {
            let sy = span_y_val.to_number(ctx)?;
            if !sy.is_finite() || sy <= 0.0 {
                return Err(JsNativeError::range()
                    .with_message("setView spanY must be a positive finite number")
                    .into());
            }
            sy
        };
        let frac = BigFixed::required_frac_limbs(span.min(span_y));
        let cx = parse_bigfixed_arg(&obj.get(js_string!("x"), ctx)?, frac, ctx)?;
        let cy = parse_bigfixed_arg(&obj.get(js_string!("y"), ctx)?, frac, ctx)?;
        with_bridge(|b| {
            b.cached_viewport = Viewport {
                center_x: cx.clone(),
                center_y: cy.clone(),
                span_x: span.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN),
                span_y: span_y.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN),
            };
            b.queued_ops.push(HostOp::SetView {
                cx,
                cy,
                span_x: span,
                span_y,
            });
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let animate_view = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let obj = args
            .get_or_undefined(0)
            .as_object()
            .ok_or_else(|| JsNativeError::typ().with_message("animateView requires an object"))?;
        let span = obj.get(js_string!("span"), ctx)?.to_number(ctx)?;
        if !span.is_finite() || span <= 0.0 {
            return Err(JsNativeError::range()
                .with_message("animateView span must be a positive finite number")
                .into());
        }
        let span_y_val = obj.get(js_string!("spanY"), ctx)?;
        let span_y = if span_y_val.is_undefined() {
            span
        } else {
            let sy = span_y_val.to_number(ctx)?;
            if !sy.is_finite() || sy <= 0.0 {
                return Err(JsNativeError::range()
                    .with_message("animateView spanY must be a positive finite number")
                    .into());
            }
            sy
        };
        let frac = BigFixed::required_frac_limbs(span.min(span_y));
        let cx = parse_bigfixed_arg(&obj.get(js_string!("x"), ctx)?, frac, ctx)?;
        let cy = parse_bigfixed_arg(&obj.get(js_string!("y"), ctx)?, frac, ctx)?;
        with_bridge(|b| {
            b.cached_viewport = Viewport {
                center_x: cx.clone(),
                center_y: cy.clone(),
                span_x: span.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN),
                span_y: span_y.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN),
            };
            b.queued_ops.push(HostOp::SetViewSmooth {
                cx,
                cy,
                span_x: span,
                span_y,
            });
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let get_view = NativeFunction::from_copy_closure(|_this, _args, ctx| {
        let (x, y, span_x, span_y, angle_deg) = with_bridge(|b| {
            let (xs, ys) = b.cached_viewport.format_center_coords();
            Ok((
                xs,
                ys,
                b.cached_viewport.span_x,
                b.cached_viewport.span_y,
                b.cached_angle_rad.to_degrees(),
            ))
        })?;
        let obj = ObjectInitializer::new(ctx)
            .property(js_string!("x"), js_string!(x), Attribute::all())
            .property(js_string!("y"), js_string!(y), Attribute::all())
            .property(js_string!("spanX"), JsValue::new(span_x), Attribute::all())
            .property(js_string!("spanY"), JsValue::new(span_y), Attribute::all())
            .property(js_string!("angleDeg"), JsValue::new(angle_deg), Attribute::all())
            .build();
        Ok(obj.into())
    });

    let morph_view = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let obj = args
            .get_or_undefined(0)
            .as_object()
            .ok_or_else(|| JsNativeError::typ().with_message("morphView requires a target object"))?;
        let opts = args.get_or_undefined(1).as_object();
        let duration = if let Some(ref o) = opts {
            let dv = o.get(js_string!("duration"), ctx)?;
            if dv.is_undefined() {
                2.0
            } else {
                let d = dv.to_number(ctx)?;
                if !d.is_finite() || d < 0.0 {
                    return Err(JsNativeError::range()
                        .with_message("morphView duration must be a non-negative finite number")
                        .into());
                }
                d
            }
        } else {
            2.0
        };
        let easing = if let Some(ref o) = opts {
            let ev = o.get(js_string!("easing"), ctx)?;
            parse_easing(Some(&ev), ctx)
        } else {
            EasingKind::SmoothInOut
        };
        let span = obj.get(js_string!("span"), ctx)?.to_number(ctx)?;
        if !span.is_finite() || span <= 0.0 {
            return Err(JsNativeError::range()
                .with_message("morphView span must be a positive finite number")
                .into());
        }
        let span_y_val = obj.get(js_string!("spanY"), ctx)?;
        let span_y = if span_y_val.is_undefined() {
            span
        } else {
            let sy = span_y_val.to_number(ctx)?;
            if !sy.is_finite() || sy <= 0.0 {
                return Err(JsNativeError::range()
                    .with_message("morphView spanY must be a positive finite number")
                    .into());
            }
            sy
        };
        let frac = BigFixed::required_frac_limbs(span.min(span_y));
        let end_x = parse_bigfixed_arg(&obj.get(js_string!("x"), ctx)?, frac, ctx)?;
        let end_y = parse_bigfixed_arg(&obj.get(js_string!("y"), ctx)?, frac, ctx)?;

        if is_repl_bridge()? {
            return rejected_promise("morphView() is not supported in the REPL", ctx);
        }
        let (promise, resolvers) = JsPromise::new_pending(ctx);
        with_bridge(|b| {
            let start = b.cached_viewport.clone();
            let h = b.clock.schedule_view_morph(
                &start,
                end_x.clone(),
                end_y.clone(),
                span,
                span_y,
                duration,
                easing,
            );
            b.cached_viewport = Viewport {
                center_x: end_x,
                center_y: end_y,
                span_x: span.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN),
                span_y: span_y.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN),
            };
            b.pending_resolvers.insert(h, resolvers);
            Ok(())
        })?;
        Ok(promise.into())
    });

    let set_formula = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let name = args
            .get_or_undefined(0)
            .to_string(ctx)?
            .to_std_string_escaped();
        with_bridge(|b| {
            let formula = if name.trim().eq_ignore_ascii_case(Formula::USER_SHORTNAME) {
                b.cached_user_formula.clone()
            } else {
                Formula::from_stored(&name, None, None)
                    .map_err(|e| JsNativeError::error().with_message(e))?
            };
            b.select_formula(formula.clone());
            b.queued_ops.push(HostOp::SetFormula(formula));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_plane = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let name = args
            .get_or_undefined(0)
            .to_string(ctx)?
            .to_std_string_escaped();
        let plane = PlaneTransform::from_id(&name)
            .ok_or_else(|| JsNativeError::error().with_message(format!("unknown plane '{name}'")))?;
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetPlane(plane));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_param_mode = NativeFunction::from_copy_closure(|_this, _args, ctx| {
        with_bridge(|b| {
            if b.cached_is_julia {
                b.cached_viewport = b.cached_formula.default_viewport();
                b.cached_angle_rad = 0.0;
            }
            b.cached_is_julia = false;
            b.cached_julia_seed = None;
            b.queued_ops.push(HostOp::SetParameterMode);
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_julia_mode = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let enabled = args.get_or_undefined(0).to_boolean();
        with_bridge(|b| {
            let was_julia = b.cached_is_julia;
            b.cached_is_julia = enabled;
            if enabled && !was_julia && b.cached_julia_seed.is_none() {
                let meta = b.cached_formula.meta();
                b.cached_julia_seed = Some(if b.cached_viewport.zoom_factor() > 1.5 {
                    (
                        b.cached_viewport.center_x.clone(),
                        b.cached_viewport.center_y.clone(),
                    )
                } else if meta.default_seed != (0.0, 0.0) {
                    (
                        BigFixed::from_f64(meta.default_seed.0, 2),
                        BigFixed::from_f64(meta.default_seed.1, 2),
                    )
                } else {
                    (BigFixed::from_f64(-0.7, 2), BigFixed::from_f64(0.27015, 2))
                });
            }
            b.queued_ops.push(HostOp::SetJuliaMode(enabled));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_fast_julia = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let enabled = args.get_or_undefined(0).to_boolean();
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetFastJulia(enabled));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_julia_seed = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let obj = args
            .get_or_undefined(0)
            .as_object()
            .ok_or_else(|| JsNativeError::typ().with_message("setJuliaSeed requires { re, im }"))?;
        let re = parse_bigfixed_arg(&obj.get(js_string!("re"), ctx)?, 4, ctx)?;
        let im = parse_bigfixed_arg(&obj.get(js_string!("im"), ctx)?, 4, ctx)?;
        with_bridge(|b| {
            b.cached_is_julia = true;
            b.cached_julia_seed = Some((re.clone(), im.clone()));
            b.queued_ops.push(HostOp::SetJuliaSeed { re, im });
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_julia_preview_seed = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let obj = args
            .get_or_undefined(0)
            .as_object()
            .ok_or_else(|| JsNativeError::typ().with_message("setJuliaPreviewSeed requires { re, im }"))?;
        let re = parse_bigfixed_arg(&obj.get(js_string!("re"), ctx)?, 4, ctx)?;
        let im = parse_bigfixed_arg(&obj.get(js_string!("im"), ctx)?, 4, ctx)?;
        with_bridge(|b| {
            b.cached_julia_seed = Some((re.clone(), im.clone()));
            b.queued_ops.push(HostOp::SetScriptedJuliaSeed { re, im });
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_z0_offset = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let re = args.get_or_undefined(0).to_number(ctx)?;
        let im = args.get_or_undefined(1).to_number(ctx)?;
        if !re.is_finite() || !im.is_finite() {
            return Err(JsNativeError::range()
                .with_message("setZ0Offset requires finite numbers")
                .into());
        }
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetZ0Offset { re, im });
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let morph_julia = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let obj = args
            .get_or_undefined(0)
            .as_object()
            .ok_or_else(|| JsNativeError::typ().with_message("morphJulia requires { re, im }"))?;
        let opts = args.get_or_undefined(1).as_object();
        let duration = if let Some(ref o) = opts {
            let dv = o.get(js_string!("duration"), ctx)?;
            if dv.is_undefined() {
                2.0
            } else {
                let d = dv.to_number(ctx)?;
                if !d.is_finite() || d < 0.0 {
                    return Err(JsNativeError::range()
                        .with_message("morphJulia duration must be a non-negative finite number")
                        .into());
                }
                d
            }
        } else {
            2.0
        };
        let easing = if let Some(ref o) = opts {
            let ev = o.get(js_string!("easing"), ctx)?;
            parse_easing(Some(&ev), ctx)
        } else {
            EasingKind::SmoothInOut
        };
        let end_re = parse_bigfixed_arg(&obj.get(js_string!("re"), ctx)?, 4, ctx)?;
        let end_im = parse_bigfixed_arg(&obj.get(js_string!("im"), ctx)?, 4, ctx)?;
        if is_repl_bridge()? {
            return rejected_promise("morphJulia() is not supported in the REPL", ctx);
        }
        let (promise, resolvers) = JsPromise::new_pending(ctx);
        with_bridge(|b| {
            let (sr, si) = b
                .cached_julia_seed
                .clone()
                .unwrap_or_else(|| (BigFixed::zero(4), BigFixed::zero(4)));
            let h = b
                .clock
                .schedule_julia_morph(sr, si, end_re.clone(), end_im.clone(), duration, easing);
            b.cached_julia_seed = Some((end_re, end_im));
            b.pending_resolvers.insert(h, resolvers);
            Ok(())
        })?;
        Ok(promise.into())
    });

    let set_angle = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let deg = args.get_or_undefined(0).to_number(ctx)?;
        if !deg.is_finite() {
            return Err(JsNativeError::range()
                .with_message("setAngle requires a finite number")
                .into());
        }
        let rad = deg.to_radians();
        with_bridge(|b| {
            b.cached_angle_rad = rad;
            b.queued_ops.push(HostOp::SetAngleRad(rad));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let morph_angle = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let deg = args.get_or_undefined(0).to_number(ctx)?;
        if !deg.is_finite() {
            return Err(JsNativeError::range()
                .with_message("morphAngle requires a finite angle")
                .into());
        }
        let opts = args.get_or_undefined(1).as_object();
        let duration = if let Some(ref o) = opts {
            let dv = o.get(js_string!("duration"), ctx)?;
            if dv.is_undefined() {
                1.5
            } else {
                let d = dv.to_number(ctx)?;
                if !d.is_finite() || d < 0.0 {
                    return Err(JsNativeError::range()
                        .with_message("morphAngle duration must be a non-negative finite number")
                        .into());
                }
                d
            }
        } else {
            1.5
        };
        let easing = if let Some(ref o) = opts {
            let ev = o.get(js_string!("easing"), ctx)?;
            parse_easing(Some(&ev), ctx)
        } else {
            EasingKind::SmoothInOut
        };
        let end_rad = deg.to_radians();
        if is_repl_bridge()? {
            return rejected_promise("morphAngle() is not supported in the REPL", ctx);
        }
        let (promise, resolvers) = JsPromise::new_pending(ctx);
        with_bridge(|b| {
            let start = b.cached_angle_rad;
            let h = b.clock.schedule_angle_morph(start, end_rad, duration, easing);
            b.cached_angle_rad = end_rad;
            b.pending_resolvers.insert(h, resolvers);
            Ok(())
        })?;
        Ok(promise.into())
    });

    let set_auto_rotate = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let enabled = args.get_or_undefined(0).to_boolean();
        let speed_v = args.get_or_undefined(1);
        let speed_deg = if speed_v.is_number() {
            let s = speed_v.to_number(ctx)?;
            if !s.is_finite() {
                return Err(JsNativeError::range()
                    .with_message("setAutoRotate speed must be a finite number")
                    .into());
            }
            Some(s)
        } else {
            None
        };
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetAutoRotate { enabled, speed_deg });
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_max_iter = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let val = args.get_or_undefined(0);
        let manual = if val.is_null() || val.is_undefined() {
            None
        } else {
            let n = val.to_number(ctx)?;
            if !n.is_finite() {
                return Err(JsNativeError::range()
                    .with_message("setMaxIterations requires a finite number")
                    .into());
            }
            Some(n.clamp(1.0, 1_000_000.0) as u32)
        };
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetMaxIterations(manual));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_bailout = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let raw = args.get_or_undefined(0).to_number(ctx)?;
        if !raw.is_finite() {
            return Err(JsNativeError::range()
                .with_message("setBailout requires a finite number")
                .into());
        }
        let b_sq = raw.max(0.0);
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetBailout(b_sq));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_periodicity = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let enabled = args.get_or_undefined(0).to_boolean();
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetPeriodicity(enabled));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_solid_guess_range = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let r = args.get_or_undefined(0).to_number(ctx)?.max(0.0) as usize;
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetSolidGuessRange(r));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_zoom_center = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let x_val = args.get_or_undefined(0);
        let y_val = args.get_or_undefined(1);
        let cx = parse_bigfixed_arg(x_val, 8, ctx)?;
        let cy = parse_bigfixed_arg(y_val, 8, ctx)?;
        with_bridge(|b| {
            b.clock.set_zoom_center(Some((cx, cy)));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_continuous_zoom = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let dir = args.get_or_undefined(0).to_number(ctx).unwrap_or(0.0).clamp(-1.0, 1.0) as i8;
        with_bridge(|b| {
            b.clock.set_continuous_zoom(dir);
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_zoom_speed = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let mult = args.get_or_undefined(0).to_number(ctx)?;
        if !mult.is_finite() || mult < 0.0 {
            return Err(JsNativeError::range()
                .with_message("setZoomSpeed requires a non-negative finite number")
                .into());
        }
        with_bridge(|b| {
            b.clock.set_zoom_speed(mult);
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_coloring = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let obj = args
            .get_or_undefined(0)
            .as_object()
            .ok_or_else(|| JsNativeError::typ().with_message("setColoring requires an object"))?;
        let out_v = obj.get(js_string!("out"), ctx)?;
        let out_mode = if out_v.is_string() {
            OutColorMode::from_shortname(&out_v.to_string(ctx)?.to_std_string_escaped())
        } else {
            None
        };
        let in_v = obj.get(js_string!("in"), ctx)?;
        let in_mode = if in_v.is_string() {
            InColorMode::from_shortname(&in_v.to_string(ctx)?.to_std_string_escaped())
        } else {
            None
        };
        let ot_v = obj.get(js_string!("outTrueColor"), ctx)?;
        let out_tcolor = if ot_v.is_number() {
            TrueColorMode::from_index(ot_v.to_number(ctx)? as usize)
        } else {
            None
        };
        let it_v = obj.get(js_string!("inTrueColor"), ctx)?;
        let in_tcolor = if it_v.is_number() {
            TrueColorMode::from_index(it_v.to_number(ctx)? as usize)
        } else {
            None
        };
        let de_v = obj.get(js_string!("deShading"), ctx)?;
        let de_shading = if de_v.is_boolean() {
            Some(de_v.to_boolean())
        } else {
            None
        };
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetColoring {
                out_mode,
                in_mode,
                out_tcolor,
                in_tcolor,
                de_shading,
            });
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_palette = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let obj = args
            .get_or_undefined(0)
            .as_object()
            .ok_or_else(|| JsNativeError::typ().with_message("setPalette requires an object"))?;
        let preset_v = obj.get(js_string!("preset"), ctx)?;
        let preset = if preset_v.is_number() {
            Some(preset_v.to_number(ctx)?.max(0.0) as usize)
        } else {
            None
        };
        let algo_v = obj.get(js_string!("algo"), ctx)?;
        let seed_v = obj.get(js_string!("seed"), ctx)?;
        let procedural = if algo_v.is_string() || seed_v.is_number() {
            let algo_str = if algo_v.is_string() {
                algo_v.to_string(ctx)?.to_std_string_escaped()
            } else {
                "xaos-0".to_string()
            };
            let algo = match algo_str.to_ascii_lowercase().as_str() {
                "xaos-1" => PaletteAlgorithm::Xaos1,
                "xaos-2" => PaletteAlgorithm::Xaos2,
                "oklch-harmonic" => PaletteAlgorithm::OklchHarmonic,
                _ => PaletteAlgorithm::Xaos0,
            };
            let seed = if seed_v.is_number() {
                seed_v.to_number(ctx)? as i64 as u32
            } else {
                1
            };
            Some((seed, algo))
        } else {
            None
        };
        let phase_v = obj.get(js_string!("phase"), ctx)?;
        let phase = if phase_v.is_number() {
            Some(phase_v.to_number(ctx)? as f32)
        } else {
            None
        };
        let cycle_en_v = obj.get(js_string!("cycleEnabled"), ctx)?;
        let cycle_enabled = if cycle_en_v.is_boolean() {
            Some(cycle_en_v.to_boolean())
        } else {
            None
        };
        let cycle_spd_v = obj.get(js_string!("cycleSpeed"), ctx)?;
        let cycle_speed = if cycle_spd_v.is_number() {
            Some(cycle_spd_v.to_number(ctx)? as f32)
        } else {
            None
        };
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetPalette {
                preset,
                procedural,
                phase,
                cycle_enabled,
                cycle_speed,
            });
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_filter = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let name = args
            .get_or_undefined(0)
            .to_string(ctx)?
            .to_std_string_escaped()
            .to_ascii_lowercase();
        let enabled = args.get_or_undefined(1).to_boolean();
        if name == "palette" {
            with_bridge(|b| {
                b.queued_ops.push(HostOp::SetPaletteC256(enabled));
                Ok(())
            })?;
        } else if name == "edge2" {
            with_bridge(|b| {
                b.queued_ops.push(HostOp::SetEdgeFilter {
                    enabled,
                    mode: Some(EdgeMode::Xaos2),
                });
                Ok(())
            })?;
        } else if name == "edge" {
            with_bridge(|b| {
                b.queued_ops.push(HostOp::SetEdgeFilter {
                    enabled,
                    mode: Some(EdgeMode::Xaos1),
                });
                Ok(())
            })?;
        } else if let Some(id) = FilterId::from_shortname(&name) {
            with_bridge(|b| {
                b.queued_ops.push(HostOp::SetFilter { id, enabled });
                Ok(())
            })?;
        }
        resolved_void(ctx)
    });

    let load_scene = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let json = args
            .get_or_undefined(0)
            .to_string(ctx)?
            .to_std_string_escaped();
        with_bridge(|b| {
            if let Ok(scene) = xaos_core::scene::SceneFile::from_json(&json) {
                b.cached_viewport = scene.state.viewport;
                b.cached_angle_rad = scene.state.angle_rad;
                b.cached_formula = scene.state.formula;
                b.cached_is_julia = scene.state.mode.is_julia();
                b.cached_julia_seed = match scene.state.mode {
                    FractalMode::Julia { seed_re, seed_im } => Some((seed_re, seed_im)),
                    FractalMode::Parameter => None,
                };
            }
            b.queued_ops.push(HostOp::LoadScene(json));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let to_scene_json = NativeFunction::from_copy_closure(|_this, _args, _ctx| {
        let s = with_bridge(|b| {
            let mut tmp_session = SessionController::with_state(b.cached_session_state.clone());
            let mut tmp_overlay = OverlayScene::new();
            let mut tmp_next_id = b.next_line_id;
            let mut host = SessionScriptHost::new(&mut tmp_session, &mut tmp_overlay);
            for op in &b.queued_ops {
                BridgeState::apply_op(op, &mut host, &mut tmp_next_id, None);
            }
            Ok(host.to_scene_json())
        })?;
        Ok(js_string!(s).into())
    });

    let wait_complete = NativeFunction::from_copy_closure(|_this, _args, ctx| {
        if is_repl_bridge()? {
            return rejected_promise("waitComplete() is not supported in the REPL", ctx);
        }
        let (promise, resolvers) = JsPromise::new_pending(ctx);
        with_bridge(|b| {
            let h = b.clock.schedule_wait_complete();
            b.pending_resolvers.insert(h, resolvers);
            Ok(())
        })?;
        Ok(promise.into())
    });

    let set_user_formula = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let text = args
            .get_or_undefined(0)
            .to_string(ctx)?
            .to_std_string_escaped();
        let mut initial = UserFormula::DEFAULT_INITIAL.to_string();
        if let Some(options) = args.get_or_undefined(1).as_object() {
            let value = options.get(js_string!("initial"), ctx)?;
            if !value.is_undefined() {
                initial = value.to_string(ctx)?.to_std_string_escaped();
            }
        }
        let formula = match Formula::user(&text, &initial) {
            Ok(formula) => formula,
            Err(e) => return rejected_promise(&format!("invalid user formula: {e}"), ctx),
        };
        with_bridge(|b| {
            if b.cached_formula.as_user().is_some() {
                b.cached_formula = formula.clone();
            } else {
                b.select_formula(formula.clone());
            }
            b.cached_user_formula = formula.clone();
            b.queued_ops.push(HostOp::SetUserFormula(formula));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let reset = NativeFunction::from_copy_closure(|_this, _args, ctx| {
        with_bridge(|b| {
            b.cached_viewport = Viewport::mandelbrot_default();
            b.cached_formula = FormulaId::Mandel.into();
            b.cached_angle_rad = 0.0;
            b.cached_julia_seed = None;
            b.cached_lines.clear();
            b.last_text_chars = 0;
            b.clock.reset_zoom();
            b.queued_ops.push(HostOp::ResetFullState);
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let xaos_obj = ObjectInitializer::new(&mut ctx)
        .function(set_view, js_string!("setView"), 1)
        .function(animate_view, js_string!("animateView"), 1)
        .function(get_view, js_string!("getView"), 0)
        .function(morph_view, js_string!("morphView"), 2)
        .function(set_formula, js_string!("setFormula"), 1)
        .function(set_user_formula, js_string!("setUserFormula"), 1)
        .function(set_plane, js_string!("setPlane"), 1)
        .function(set_julia_mode, js_string!("setJuliaMode"), 1)
        .function(set_fast_julia, js_string!("setFastJulia"), 1)
        .function(set_param_mode, js_string!("setParameterMode"), 0)
        .function(set_julia_seed, js_string!("setJuliaSeed"), 1)
        .function(set_julia_preview_seed, js_string!("setJuliaPreviewSeed"), 1)
        .function(morph_julia, js_string!("morphJulia"), 2)
        .function(set_z0_offset, js_string!("setZ0Offset"), 2)
        .function(set_angle, js_string!("setAngle"), 1)
        .function(morph_angle, js_string!("morphAngle"), 2)
        .function(set_auto_rotate, js_string!("setAutoRotate"), 2)
        .function(set_max_iter, js_string!("setMaxIterations"), 1)
        .function(set_bailout, js_string!("setBailout"), 1)
        .function(set_periodicity, js_string!("setPeriodicity"), 1)
        .function(set_solid_guess_range, js_string!("setSolidGuessRange"), 1)
        .function(set_zoom_center, js_string!("setZoomCenter"), 2)
        .function(set_continuous_zoom, js_string!("setContinuousZoom"), 1)
        .function(set_zoom_speed, js_string!("setZoomSpeed"), 1)
        .function(set_coloring, js_string!("setColoring"), 1)
        .function(set_palette, js_string!("setPalette"), 1)
        .function(set_filter, js_string!("setFilter"), 2)
        .function(load_scene, js_string!("loadScene"), 1)
        .function(to_scene_json, js_string!("toSceneJson"), 0)
        .function(wait_complete, js_string!("waitComplete"), 0)
        .function(reset, js_string!("reset"), 0)
        .build();
    ctx.register_global_property(js_string!("xaos"), xaos_obj, Attribute::READONLY)?;

    // overlay.*
    let add_line = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let obj = args
            .get_or_undefined(0)
            .as_object()
            .ok_or_else(|| JsNativeError::typ().with_message("addLine requires an object"))?;
        let (start, end) = parse_overlay_points(&obj, ctx)?;
        let color_v = obj.get(js_string!("color"), ctx)?;
        let color = if color_v.is_string() {
            parse_hex_color(&color_v.to_string(ctx)?.to_std_string_escaped())
        } else {
            OverlayColor::rgba(255, 225, 130, 230)
        };
        let width_v = obj.get(js_string!("width"), ctx)?;
        let width_px = if width_v.is_number() {
            width_v.to_number(ctx)? as f32
        } else {
            2.0
        };
        let alpha_v = obj.get(js_string!("alpha"), ctx)?;
        let alpha = if alpha_v.is_number() {
            alpha_v.to_number(ctx)? as f32
        } else {
            1.0
        };
        let id = with_bridge(|b| {
            let id = b.next_line_id;
            b.next_line_id = b.next_line_id.saturating_add(1);
            let item = LineItem {
                id,
                start,
                end,
                color,
                width_px,
                alpha,
            };
            b.cached_lines.insert(id, item.clone());
            b.queued_ops.push(HostOp::AddLine(item));
            Ok(id)
        })?;
        make_line_handle(id, ctx)
    });

    let clear_lines = NativeFunction::from_copy_closure(|_this, _args, _ctx| {
        with_bridge(|b| {
            b.cached_lines.clear();
            b.queued_ops.push(HostOp::ClearLines);
            Ok(JsValue::undefined())
        })
    });

    fn lookup_dict_string(
        obj: &boa_engine::JsObject,
        key: &str,
        ctx: &mut Context,
    ) -> JsResult<Option<String>> {
        let v = obj.get(js_string!(key), ctx)?;
        if v.is_string() {
            Ok(Some(v.to_string(ctx)?.to_std_string_escaped()))
        } else {
            Ok(None)
        }
    }

    fn resolve_localized_text(val: &JsValue, ctx: &mut Context) -> JsResult<String> {
        if val.is_string() {
            return Ok(val.to_string(ctx)?.to_std_string_escaped());
        }
        if let Some(obj) = val.as_object() {
            let locale = with_bridge(|b| Ok(b.cached_locale.clone()))?;
            let trimmed = locale.trim().replace('_', "-");
            let lower = trimmed.to_ascii_lowercase();
            let primary = lower.split('-').next().unwrap_or("en");

            let mut candidates: Vec<&str> = Vec::with_capacity(5);
            for cand in [trimmed.as_str(), lower.as_str(), primary, "en", "en-US"] {
                if !cand.is_empty() && !candidates.contains(&cand) {
                    candidates.push(cand);
                }
            }
            for cand in candidates {
                if let Some(found) = lookup_dict_string(&obj, cand, ctx)? {
                    return Ok(found);
                }
            }
            for prop_key in obj.own_property_keys(ctx)? {
                let v = obj.get(prop_key, ctx)?;
                if v.is_string() {
                    return Ok(v.to_string(ctx)?.to_std_string_escaped());
                }
            }
            return Ok(String::new());
        }
        Ok(val.to_string(ctx)?.to_std_string_escaped())
    }

    let set_subtitle = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let text = resolve_localized_text(args.get_or_undefined(0), ctx)?;
        let char_count = text.chars().count();
        let mut item = TextItem::subtitle(text);
        if let Some(opts) = args.get_or_undefined(1).as_object() {
            let pos = opts.get(js_string!("pos"), ctx)?;
            if pos.is_string() {
                item.v_align = match pos
                    .to_string(ctx)?
                    .to_std_string_escaped()
                    .to_ascii_lowercase()
                    .as_str()
                {
                    "top" => TextAlignV::Top,
                    "center" | "middle" => TextAlignV::Center,
                    _ => TextAlignV::Bottom,
                };
            }
            let align = opts.get(js_string!("align"), ctx)?;
            if align.is_string() {
                item.h_align = match align
                    .to_string(ctx)?
                    .to_std_string_escaped()
                    .to_ascii_lowercase()
                    .as_str()
                {
                    "left" => TextAlignH::Left,
                    "right" => TextAlignH::Right,
                    _ => TextAlignH::Center,
                };
            }
            let color_v = opts.get(js_string!("color"), ctx)?;
            if color_v.is_string() {
                item.color = parse_hex_color(&color_v.to_string(ctx)?.to_std_string_escaped());
            }
            let size = opts.get(js_string!("size"), ctx)?;
            if size.is_number() {
                item.font_size = size.to_number(ctx)? as f32;
            }
            let alpha = opts.get(js_string!("alpha"), ctx)?;
            if alpha.is_number() {
                item.alpha = alpha.to_number(ctx)? as f32;
            }
        }
        with_bridge(|b| {
            b.last_text_chars = char_count;
            b.queued_ops.push(HostOp::SetSubtitle(item));
            Ok(JsValue::undefined())
        })
    });

    let clear_subtitle = NativeFunction::from_copy_closure(|_this, _args, _ctx| {
        with_bridge(|b| {
            b.last_text_chars = 0;
            b.queued_ops.push(HostOp::ClearSubtitle);
            Ok(JsValue::undefined())
        })
    });

    let clear_screen = NativeFunction::from_copy_closure(|_this, _args, _ctx| {
        with_bridge(|b| {
            b.cached_lines.clear();
            b.last_text_chars = 0;
            b.queued_ops.push(HostOp::ClearScreen);
            Ok(JsValue::undefined())
        })
    });

    let display = NativeFunction::from_copy_closure(|_this, _args, _ctx| {
        with_bridge(|b| {
            b.cached_lines.clear();
            b.last_text_chars = 0;
            b.queued_ops.push(HostOp::Display);
            Ok(JsValue::undefined())
        })
    });

    let set_letters_per_sec = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let rate = args.get_or_undefined(0).to_number(ctx).unwrap_or(15.0);
        with_bridge(|b| {
            if rate.is_finite() {
                b.letters_per_sec = rate.clamp(1.0, 200.0);
            }
            Ok(JsValue::undefined())
        })
    });

    let text_sleep_duration = NativeFunction::from_copy_closure(|_this, _args, _ctx| {
        let dur = with_bridge(|b| Ok(b.text_sleep_duration()))?;
        Ok(JsValue::new(dur))
    });

    let text_sleep = NativeFunction::from_copy_closure(|_this, _args, ctx| {
        if is_repl_bridge()? {
            return rejected_promise("textSleep() is not supported in the REPL", ctx);
        }
        let (promise, resolvers) = JsPromise::new_pending(ctx);
        with_bridge(|b| {
            let dur = b.text_sleep_duration();
            let h = b.clock.schedule_sleep(dur);
            b.pending_resolvers.insert(h, resolvers);
            Ok(())
        })?;
        Ok(promise.into())
    });

    let set_grid = NativeFunction::from_copy_closure(|_this, args, _ctx| {
        let enabled = args.get_or_undefined(0).to_boolean();
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetGrid(enabled));
            Ok(JsValue::undefined())
        })
    });

    let notify = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let msg = resolve_localized_text(args.get_or_undefined(0), ctx)?;
        let dur_v = args.get_or_undefined(1);
        let duration_secs = if dur_v.is_number() {
            let d = dur_v.to_number(ctx)? as f32;
            if d.is_finite() {
                d.clamp(0.1, 60.0)
            } else {
                3.0
            }
        } else {
            3.0
        };
        with_bridge(|b| {
            b.queued_ops.push(HostOp::Notify { msg, duration_secs });
            Ok(JsValue::undefined())
        })
    });

    let overlay_obj = ObjectInitializer::new(&mut ctx)
        .function(add_line, js_string!("addLine"), 1)
        .function(clear_lines, js_string!("clearLines"), 0)
        .function(set_subtitle, js_string!("setSubtitle"), 2)
        .function(clear_subtitle, js_string!("clearSubtitle"), 0)
        .function(clear_screen, js_string!("clearScreen"), 0)
        .function(display, js_string!("display"), 0)
        .function(set_letters_per_sec, js_string!("setLettersPerSec"), 1)
        .function(text_sleep_duration, js_string!("textSleepDuration"), 0)
        .function(text_sleep, js_string!("textSleep"), 0)
        .function(set_grid, js_string!("setGrid"), 1)
        .function(notify, js_string!("notify"), 2)
        .build();
    ctx.register_global_property(js_string!("overlay"), overlay_obj, Attribute::READONLY)?;

    Ok(ctx)
}

/// Sandboxed `boa_engine` script runner supporting async/await virtual-clock
/// animations, live REPL evaluation, pause/resume, speed control, and seeking.
pub struct BoaScriptRuntime {
    script_ctx: Option<Context>,
    repl_ctx: Context,
    bridge: Rc<RefCell<BridgeState>>,
    repl_bridge: Rc<RefCell<BridgeState>>,
    logs: Rc<RefCell<Vec<String>>>,
    top_promise: Option<JsPromise>,
    cancel_flag: Arc<AtomicBool>,
    active_script: Option<(String, String)>,
    initial_state: Option<SessionState>,
    total_duration_secs: Option<f64>,
    offline: bool,
    running: bool,
    last_error: Option<String>,
}

impl Default for BoaScriptRuntime {
    fn default() -> Self {
        Self::new()
    }
}

impl BoaScriptRuntime {
    pub fn new() -> Self {
        let cancel_flag = Arc::new(AtomicBool::new(false));
        let logs = Rc::new(RefCell::new(Vec::new()));
        let repl_ctx = build_sandboxed_context().expect("sandboxed Boa REPL context must build");
        Self {
            script_ctx: None,
            repl_ctx,
            bridge: Rc::new(RefCell::new(BridgeState::new(
                Arc::clone(&cancel_flag),
                Rc::clone(&logs),
                false,
            ))),
            repl_bridge: Rc::new(RefCell::new(BridgeState::new(
                Arc::clone(&cancel_flag),
                Rc::clone(&logs),
                true,
            ))),
            logs,
            top_promise: None,
            cancel_flag,
            active_script: None,
            initial_state: None,
            total_duration_secs: None,
            offline: false,
            running: false,
            last_error: None,
        }
    }

    /// Uses seeded randomness and virtual Date time for repeatable offline renders.
    pub fn for_offline() -> Self {
        Self { offline: true, ..Self::new() }
    }

    #[inline]
    pub fn is_running(&self) -> bool {
        self.running
    }

    #[inline]
    pub fn is_animating_view(&self) -> bool {
        self.running && self.bridge.borrow().clock.is_animating_view()
    }

    #[inline]
    pub fn is_paused(&self) -> bool {
        self.bridge.borrow().clock.is_paused()
    }

    #[inline]
    pub fn elapsed_secs(&self) -> f64 {
        self.bridge.borrow().clock.now()
    }

    #[inline]
    pub fn total_duration_secs(&self) -> Option<f64> {
        self.total_duration_secs
    }

    #[inline]
    pub fn speed(&self) -> f64 {
        self.bridge.borrow().clock.speed()
    }

    pub fn active_title(&self) -> Option<&str> {
        self.active_script.as_ref().map(|(t, _)| t.as_str())
    }

    pub fn last_error(&self) -> Option<&str> {
        self.last_error.as_deref()
    }

    pub fn logs(&self) -> Vec<String> {
        self.logs.borrow().clone()
    }

    pub fn clear_logs(&mut self) {
        self.logs.borrow_mut().clear();
    }

    pub fn pause(&mut self) {
        self.bridge.borrow_mut().clock.pause();
    }

    pub fn resume(&mut self) {
        self.bridge.borrow_mut().clock.resume();
    }

    pub fn toggle_pause(&mut self) {
        let mut b = self.bridge.borrow_mut();
        let next = !b.clock.is_paused();
        b.clock.set_paused(next);
    }

    pub fn set_speed(&mut self, speed: f64) {
        self.bridge.borrow_mut().clock.set_speed(speed);
    }

    pub fn cancel(&mut self, overlay: &mut OverlayScene) {
        self.cancel_flag.store(true, Ordering::Release);
        let mut b = self.bridge.borrow_mut();
        b.pending_resolvers.clear();
        b.queued_ops.clear();
        b.cached_lines.clear();
        b.last_text_chars = 0;
        b.letters_per_sec = 15.0;
        b.clock.reset();
        self.top_promise = None;
        self.script_ctx = None;
        self.running = false;
        self.active_script = None;
        self.total_duration_secs = None;
        overlay.display();
    }

    /// Loads and begins executing an async `.js` script from `t = 0`.
    pub fn load_script(
        &mut self,
        title: impl Into<String>,
        source: impl Into<String>,
        session: &mut SessionController,
        overlay: &mut OverlayScene,
        localizer: &Localizer,
    ) -> Result<(), String> {
        self.initial_state = Some(session.snapshot());
        self.load_script_inner(title, source, session, overlay, localizer, true)
    }

    fn load_script_inner(
        &mut self,
        title: impl Into<String>,
        source: impl Into<String>,
        session: &mut SessionController,
        overlay: &mut OverlayScene,
        localizer: &Localizer,
        recompute_duration: bool,
    ) -> Result<(), String> {
        let title_s = title.into();
        let src_s = source.into();

        self.cancel_flag.store(false, Ordering::Release);
        self.last_error = None;
        overlay.display();

        let mut ctx = build_sandboxed_context_with_clock(self.offline.then(|| Rc::clone(&self.bridge)))
            .map_err(|e| e.to_string())?;
        {
            let mut b = self.bridge.borrow_mut();
            b.clock.reset();
            b.pending_resolvers.clear();
            b.queued_ops.clear();
            b.cached_lines.clear();
            b.last_text_chars = 0;
            b.letters_per_sec = 15.0;
            let host = SessionScriptHost::new(session, overlay);
            b.sync_from_host(&host, localizer);
        }

        let wrapped = format!("(async () => {{\n{src_s}\n}})();");
        let _guard = BridgeGuard::enter(&self.bridge);
        let eval_res = ctx.eval(Source::from_bytes(wrapped.as_bytes()));
        let top_promise = match eval_res {
            Ok(val) => val
                .as_object()
                .and_then(|obj| JsPromise::from_object(obj.clone()).ok()),
            Err(err) => {
                drop(_guard);
                let msg = format!("Script error: {err}");
                self.bridge.borrow_mut().push_log(msg.clone());
                self.last_error = Some(msg.clone());
                self.top_promise = None;
                self.running = false;
                self.total_duration_secs = None;
                return Err(msg);
            }
        };
        if let Err(err) = ctx.run_jobs() {
            let msg = format!("Script job error: {err}");
            self.bridge.borrow_mut().push_log(msg.clone());
            self.last_error = Some(msg);
        }
        if let Some(ref p) = top_promise {
            if let Some(reason) = extract_rejection_reason(p, &mut ctx) {
                drop(_guard);
                let msg = format!("Script error: {reason}");
                self.bridge.borrow_mut().push_log(msg.clone());
                self.last_error = Some(msg.clone());
                overlay.push_toast(msg.clone(), 5.0);
                self.top_promise = None;
                self.script_ctx = None;
                self.running = false;
                self.total_duration_secs = None;
                return Err(msg);
            }
        }
        drop(_guard);

        {
            let mut host = SessionScriptHost::new(session, overlay);
            self.bridge.borrow_mut().drain_ops(&mut host);
        }

        let has_work = {
            let b = self.bridge.borrow();
            b.clock.has_active_tracks() || !b.pending_resolvers.is_empty()
        };
        if recompute_duration {
            self.total_duration_secs = if has_work {
                estimate_script_duration(&src_s, localizer, self.offline)
            } else {
                Some(0.0)
            };
        }
        self.active_script = Some((title_s, src_s));
        self.top_promise = if has_work { top_promise } else { None };
        self.script_ctx = if has_work { Some(ctx) } else { None };
        self.running = has_work;
        Ok(())
    }

    /// Restarts the currently loaded script from `t = 0`.
    pub fn restart(
        &mut self,
        session: &mut SessionController,
        overlay: &mut OverlayScene,
        localizer: &Localizer,
    ) -> Result<(), String> {
        let Some((title, src)) = self.active_script.clone() else {
            return Ok(());
        };
        if let Some(ref st) = self.initial_state {
            session.restore_state(st.clone());
        }
        self.load_script_inner(title, src, session, overlay, localizer, false)
    }

    /// Deterministic fast-forward event-driven seek from `t = 0` to `target_secs`.
    pub fn seek(
        &mut self,
        target_secs: f64,
        session: &mut SessionController,
        overlay: &mut OverlayScene,
        localizer: &Localizer,
    ) -> Result<(), String> {
        let target = target_secs.max(0.0);
        let speed = self.speed();
        let paused = self.is_paused();
        self.restart(session, overlay, localizer)?;
        self.set_speed(1.0);
        let mut zero_dt_streak = 0usize;
        for _ in 0..MAX_DRY_RUN_EVENTS {
            if !self.running || self.elapsed_secs() + 1e-9 >= target {
                break;
            }
            let remaining = (target - self.elapsed_secs()).max(0.0);
            let next_dt = self
                .bridge
                .borrow()
                .clock
                .next_event_dt()
                .unwrap_or(remaining);
            let step = if next_dt <= 0.0 {
                zero_dt_streak += 1;
                if zero_dt_streak > 64 {
                    break;
                }
                0.0
            } else {
                zero_dt_streak = 0;
                next_dt.min(remaining)
            };
            if step > 0.0 {
                session.advance_continuous_effects(step);
            }
            if !self.tick(step, session, overlay, localizer, true) {
                break;
            }
        }
        self.set_speed(speed);
        if paused {
            self.pause();
        }
        Ok(())
    }

    /// Advances the virtual clock, resolves completed Promises, runs Boa microtasks,
    /// and drains queued host operations. Returns `true` while the script remains active.
    ///
    /// A wait that ends within `dt_secs` hands the rest of the time to what follows it, so a
    /// script takes equally long at any frame rate.
    pub fn tick(
        &mut self,
        dt_secs: f64,
        session: &mut SessionController,
        overlay: &mut OverlayScene,
        localizer: &Localizer,
        mut render_complete: bool,
    ) -> bool {
        /// Keeps a script that never waits from blocking the frame.
        const MAX_EVENTS_PER_TICK: usize = 256;
        let mut left = dt_secs;
        for _ in 0..MAX_EVENTS_PER_TICK {
            let next = {
                let b = self.bridge.borrow();
                if b.clock.is_paused() {
                    None
                } else {
                    b.clock.next_event_dt().map(|dt| dt / b.clock.speed())
                }
            };
            // An event at zero is a wait for rendering or an empty sleep.
            let Some(step) = next.filter(|&dt| dt > 0.0 && dt < left) else {
                break;
            };
            if !self.advance(step, session, overlay, localizer, render_complete) {
                return false;
            }
            // Rendering hasn't caught up with what the script did since.
            render_complete = false;
            left -= step;
        }
        self.advance(left, session, overlay, localizer, render_complete)
    }

    fn advance(
        &mut self,
        dt_secs: f64,
        session: &mut SessionController,
        overlay: &mut OverlayScene,
        localizer: &Localizer,
        render_complete: bool,
    ) -> bool {
        if !self.running {
            return false;
        }
        let Some(ref mut ctx) = self.script_ctx else {
            self.running = false;
            return false;
        };

        let completed = {
            let mut b = self.bridge.borrow_mut();
            let mut host = SessionScriptHost::new(session, overlay);
            b.sync_from_host(&host, localizer);
            b.clock.tick(dt_secs, &mut host, render_complete)
        };

        if !completed.is_empty() {
            let _guard = BridgeGuard::enter(&self.bridge);
            for handle in completed {
                let res_opt = self.bridge.borrow_mut().pending_resolvers.remove(&handle);
                if let Some(resolvers) = res_opt {
                    let _ = resolvers.resolve.call(&JsValue::undefined(), &[], ctx);
                }
            }
            if let Err(err) = ctx.run_jobs() {
                let msg = format!("Script error: {err}");
                self.bridge.borrow_mut().push_log(msg.clone());
                self.last_error = Some(msg);
            }
            let rejected = self
                .top_promise
                .as_ref()
                .and_then(|p| extract_rejection_reason(p, ctx));
            drop(_guard);

            let mut host = SessionScriptHost::new(session, overlay);
            self.bridge.borrow_mut().drain_ops(&mut host);

            if let Some(reason) = rejected {
                let msg = format!("Script error: {reason}");
                self.bridge.borrow_mut().push_log(msg.clone());
                self.last_error = Some(msg.clone());
                overlay.push_toast(msg, 5.0);
                let mut b = self.bridge.borrow_mut();
                b.pending_resolvers.clear();
                b.clock.reset();
                self.top_promise = None;
                self.script_ctx = None;
                self.running = false;
                return false;
            }
        }

        let has_work = {
            let b = self.bridge.borrow();
            b.clock.has_active_tracks() || !b.pending_resolvers.is_empty()
        };
        if !has_work {
            self.running = false;
            self.top_promise = None;
            self.script_ctx = None;
        }
        has_work
    }

    /// Evaluates a snippet inside the live REPL context (supports `await`).
    pub fn eval_repl(
        &mut self,
        code: &str,
        session: &mut SessionController,
        overlay: &mut OverlayScene,
        localizer: &Localizer,
    ) -> Result<String, String> {
        self.cancel_flag.store(false, Ordering::Release);
        {
            let mut b = self.repl_bridge.borrow_mut();
            let host = SessionScriptHost::new(session, overlay);
            b.sync_from_host(&host, localizer);
            b.push_log(format!("> {code}"));
        }

        let trimmed = code.trim();
        let src_text = if trimmed.contains("await ") && !trimmed.starts_with("(async") {
            let body = if !trimmed.contains(';') && !trimmed.starts_with("return ") {
                format!("return ({trimmed});")
            } else if let Some((prefix, last)) = trimmed.trim_end_matches(';').rsplit_once(';') {
                let last_t = last.trim();
                let is_stmt = ["const ", "let ", "var ", "return ", "if ", "for ", "while ", "throw ", "try ", "{" ]
                    .iter()
                    .any(|kw| last_t.starts_with(kw));
                if is_stmt || last_t.is_empty() {
                    trimmed.to_string()
                } else {
                    format!("{prefix}; return ({last_t});")
                }
            } else {
                trimmed.to_string()
            };
            format!("(async () => {{ {body} }})()")
        } else {
            trimmed.to_string()
        };

        let _guard = BridgeGuard::enter(&self.repl_bridge);
        let res = self.repl_ctx.eval(Source::from_bytes(src_text.as_bytes()));
        let _ = self.repl_ctx.run_jobs();
        let out_str = match res {
            Ok(raw_val) => {
                let val = if let Some(obj) = raw_val.as_object() {
                    if let Ok(promise) = JsPromise::from_object(obj.clone()) {
                        match promise.state() {
                            PromiseState::Fulfilled(inner) => inner,
                            PromiseState::Rejected(reason) => {
                                let msg = reason
                                    .to_string(&mut self.repl_ctx)
                                    .map(|s| s.to_std_string_escaped())
                                    .unwrap_or_else(|_| "rejected promise".to_string());
                                drop(_guard);
                                let full = format!("Error: {msg}");
                                self.repl_bridge.borrow_mut().push_log(full.clone());
                                return Err(full);
                            }
                            PromiseState::Pending => raw_val,
                        }
                    } else {
                        raw_val
                    }
                } else {
                    raw_val
                };
                if val.is_undefined() {
                    "undefined".to_string()
                } else {
                    val.to_string(&mut self.repl_ctx)
                        .map(|s| s.to_std_string_escaped())
                        .unwrap_or_else(|_| "<object>".to_string())
                }
            }
            Err(err) => {
                drop(_guard);
                let msg = format!("Error: {err}");
                self.repl_bridge.borrow_mut().push_log(msg.clone());
                return Err(msg);
            }
        };
        drop(_guard);

        let mut host = SessionScriptHost::new(session, overlay);
        self.repl_bridge.borrow_mut().drain_ops(&mut host);
        self.repl_bridge.borrow_mut().push_log(format!("<- {out_str}"));
        Ok(out_str)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use xaos_core::nav::SessionState;
    use xaos_core::scripting::SessionRecorder;

    #[test]
    fn boa_async_morph_view_pause_speed_and_determinism() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");

        let script = r#"
            await xaos.setFormula("mandel");
            await xaos.setView({ x: "-0.75", y: "0", span: 2.0 });
            await xaos.morphView(
                { x: "-0.7436438870371587", y: "0.13182590420531197", span: 1e-12 },
                { duration: 4.0, easing: ease.linear }
            );
            console.log("morph done");
        "#;

        rt.load_script("morph_test", script, &mut session, &mut overlay, &loc)
            .expect("script loads");
        assert!(rt.is_running());

        for _ in 0..120 {
            assert!(rt.tick(1.0 / 60.0, &mut session, &mut overlay, &loc, true));
        }
        let expected_mid = 2.0_f64 * (1e-12_f64 / 2.0_f64).sqrt();
        assert!((session.viewport().span_x - expected_mid).abs() / expected_mid < 1e-6);

        rt.pause();
        let frozen = session.viewport().span_x;
        rt.tick(1.0, &mut session, &mut overlay, &loc, true);
        assert_eq!(session.viewport().span_x, frozen);

        rt.resume();
        rt.set_speed(2.0);
        let still_running = rt.tick(1.0, &mut session, &mut overlay, &loc, true);
        assert!(!still_running);
        assert!((session.viewport().span_x - 1e-12).abs() < 1e-22);
        assert!(rt.logs().iter().any(|l| l.contains("morph done")));
    }

    #[test]
    fn boa_sandbox_blocks_infinite_loop_and_host_io() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");

        let err = rt.eval_repl("while (true) {}", &mut session, &mut overlay, &loc);
        assert!(err.is_err(), "infinite loop must be aborted by runtime limit");

        let no_fs = rt.eval_repl(
            "typeof require === 'undefined' && typeof process === 'undefined' && typeof Deno === 'undefined'",
            &mut session,
            &mut overlay,
            &loc,
        );
        assert_eq!(no_fs.as_deref(), Ok("true"));
    }

    #[test]
    fn boa_recorder_round_trip() {
        let mut rec = SessionRecorder::new();
        let mut target = SessionState::default();
        rec.start(&target);

        target.formula = FormulaId::BurningShip.into();
        target.viewport = Viewport::at_high_precision(
            BigFixed::from_decimal_str("-1.7499984109937408174900248316", 8).unwrap(),
            BigFixed::from_decimal_str("0.000000123456789", 8).unwrap(),
            1e-20,
        );
        target.angle_rad = 25.0_f64.to_radians();
        target.palette.preset_index = 2;
        rec.record_snapshot(1.0, &target);
        let js = rec.stop();

        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");
        rt.load_script("recorded", &js, &mut session, &mut overlay, &loc)
            .expect("recorded JS loads");
        for _ in 0..300 {
            if !rt.tick(1.0 / 30.0, &mut session, &mut overlay, &loc, true) {
                break;
            }
        }
        assert!(!rt.is_running());
        assert_eq!(session.state().formula, FormulaId::BurningShip);
        assert!((session.viewport().span_x - 1e-20).abs() < 1e-29);
        assert!((session.state().angle_rad.to_degrees() - 25.0).abs() < 1e-2);
        assert_eq!(session.state().palette.preset_index, 2);
    }

    #[test]
    fn boa_localized_subtitles_and_line_morph() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");

        let script = r#"
            overlay.setSubtitle(t("ui-inspector"), { pos: "bottom" });
            const ln = overlay.addLine({ mode: "screen", x1: 0.1, y1: 0.1, x2: 0.3, y2: 0.3, alpha: 1.0 });
            await ln.morphTo({ mode: "screen", x1: 0.5, y1: 0.5, x2: 0.9, y2: 0.9, alpha: 0.0 }, { duration: 1.0, easing: ease.linear });
        "#;
        rt.load_script("sub_line", script, &mut session, &mut overlay, &loc)
            .expect("loads");
        assert_eq!(overlay.subtitles.len(), 1);
        assert_eq!(overlay.subtitles[0].text, loc.text("ui-inspector"));
        assert_eq!(overlay.lines.len(), 1);

        rt.tick(0.5, &mut session, &mut overlay, &loc, true);
        assert!((overlay.lines[0].alpha - 0.5).abs() < 1e-4);
        rt.tick(0.5, &mut session, &mut overlay, &loc, true);
        assert!(!rt.is_running());
        assert!((overlay.lines[0].alpha - 0.0).abs() < 1e-4);
    }

    #[test]
    fn boa_screen_blanking_low_iters_wait_complete_parallel_morph_and_text_sleep() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");

        let script = r#"
            overlay.clearScreen();
            await xaos.setMaxIterations(7);
            await xaos.waitComplete();
            await xaos.setMaxIterations(9);
            await xaos.setMaxIterations(13);
            await xaos.setMaxIterations(14);
            overlay.display();
            const a = overlay.addLine({ mode: "scaled", x1: 0.0, y1: 0.5, x2: 0.5, y2: 0.5 });
            const b = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 1.0, y2: 0.5 });
            await Promise.all([
                a.morphTo({ mode: "scaled", x1: 0.0, y1: 0.0, x2: 0.5, y2: 0.0 }, { duration: 1.0, easing: ease.linear }),
                b.morphTo({ mode: "scaled", x1: 0.5, y1: 1.0, x2: 1.0, y2: 1.0 }, { duration: 1.0, easing: ease.linear }),
            ]);
            overlay.setLettersPerSec(10);
            overlay.setSubtitle("1234567890", { pos: "center", align: "center" });
            await overlay.textSleep();
        "#;

        rt.load_script("parity", script, &mut session, &mut overlay, &loc)
            .expect("loads");
        assert!(overlay.screen_blanked);
        assert_eq!(session.effective_max_iterations(), 7);

        // waitComplete must stay blocked while render_complete is false.
        assert!(rt.tick(0.2, &mut session, &mut overlay, &loc, false));
        assert!(overlay.screen_blanked);
        assert_eq!(session.effective_max_iterations(), 7);

        // Once render completes, script advances past waitComplete and starts parallel morph.
        assert!(rt.tick(0.1, &mut session, &mut overlay, &loc, true));
        assert!(!overlay.screen_blanked);
        assert_eq!(session.effective_max_iterations(), 14);
        assert_eq!(overlay.lines.len(), 2);

        // At t = 0.5s into parallel morph, both lines are halfway simultaneously.
        assert!(rt.tick(0.5, &mut session, &mut overlay, &loc, true));
        match (&overlay.lines[0].start, &overlay.lines[1].start) {
            (OverlayPoint::Scaled { y: y0, .. }, OverlayPoint::Scaled { y: y1, .. }) => {
                assert!((y0 - 0.25).abs() < 1e-4, "expected line a y=0.25, got {y0}");
                assert!((y1 - 0.75).abs() < 1e-4, "expected line b y=0.75, got {y1}");
            }
            other => panic!("expected Scaled points, got {other:?}"),
        }

        // Complete the morph -> enters textSleep(0.5 + 10 / 10 = 1.5s).
        assert!(rt.tick(0.5, &mut session, &mut overlay, &loc, true));
        assert!(rt.tick(1.0, &mut session, &mut overlay, &loc, true));
        assert!(!rt.tick(0.5, &mut session, &mut overlay, &loc, true));
    }

    #[test]
    fn boa_julia_mode_preserves_viewport_and_reports_animating_view() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");

        let script = r#"
            await xaos.setView({ x: "-0.563733", y: "-0.642253", span: 0.0193372 });
            await xaos.setJuliaMode(true);
            await xaos.setJuliaPreviewSeed({ re: "-0.563733", im: "-0.642253" });
            await xaos.morphView({ x: "0", y: "0", span: 2.5 }, { duration: 2.0, easing: ease.linear });
        "#;
        rt.load_script("julia_preserve", script, &mut session, &mut overlay, &loc)
            .expect("loads");
        assert!(session.state().mode.is_julia());
        assert!((session.viewport().span_x - 0.0193372).abs() < 1e-7);
        assert!(rt.is_animating_view(), "must report animating during morphView");

        rt.tick(1.0, &mut session, &mut overlay, &loc, true);
        assert!(rt.is_animating_view());
        assert!(session.viewport().span_x > 0.05 && session.viewport().span_x < 2.0);

        assert!(!rt.tick(1.0, &mut session, &mut overlay, &loc, true));
        assert!(!rt.is_animating_view());
        assert!((session.viewport().span_x - 2.5).abs() < 1e-6);
    }

    #[test]
    fn boa_total_duration_and_event_driven_seek() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");

        // 2.0 + max(1.5, 3.0) + (0.5 + 10/10) = 6.5s
        let finite_script = r#"
            await sleep(2.0);
            await Promise.all([
                xaos.morphView({ x: "0", y: "0", span: 1.0 }, { duration: 1.5, easing: ease.linear }),
                sleep(3.0),
            ]);
            overlay.setLettersPerSec(10);
            overlay.setSubtitle("1234567890", { pos: "bottom" });
            await overlay.textSleep();
        "#;
        rt.load_script("dur_test", finite_script, &mut session, &mut overlay, &loc)
            .expect("loads");
        let dur = rt.total_duration_secs().expect("finite duration");
        assert!((dur - 6.5).abs() < 1e-6, "expected 6.5s, got {dur}");

        // Seek to exact midpoint of the morph (t = 2.75s -> halfway through 1.5s morph).
        rt.seek(2.75, &mut session, &mut overlay, &loc)
            .expect("seek succeeds");
        assert!((rt.elapsed_secs() - 2.75).abs() < 1e-6);

        // Open-ended loop must report None duration.
        let inf_script = "while (true) { await sleep(1.0); }";
        rt.load_script("inf_test", inf_script, &mut session, &mut overlay, &loc)
            .expect("loads");
        assert_eq!(rt.total_duration_secs(), None);

        // Bundled intro tutorial must report a finite positive duration and seek cleanly.
        let intro = crate::bundled_assets::find_bundled_tutorial("intro").expect("intro");
        rt.load_script(intro.title, intro.content, &mut session, &mut overlay, &loc)
            .expect("intro loads");
        let intro_dur = rt.total_duration_secs().expect("intro has finite duration");
        assert!(intro_dur > 30.0, "expected intro duration > 30s, got {intro_dur}");
        let mid = intro_dur * 0.5;
        rt.seek(mid, &mut session, &mut overlay, &loc)
            .expect("intro seek succeeds");
        assert!((rt.elapsed_secs() - mid).abs() < 1e-6);
    }

    #[test]
    fn mset_scene_after_nat7_keeps_bailout_four_and_iter_plus_real() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");

        let mset = crate::bundled_assets::find_bundled_tutorial("mset").expect("mset");
        rt.load_script(mset.title, mset.content, &mut session, &mut overlay, &loc)
            .expect("mset loads");
        // Advance through the tutorial looking for the exact scene right after cat-nat7
        // (view centered at 0.294490997, -0.0163372737 with max_iter = 144).
        let mut saw_scene = false;
        for _ in 0..400 {
            rt.tick(0.5, &mut session, &mut overlay, &loc, true);
            let st = session.state();
            if st.calculation.manual_max_iterations == Some(144)
                && (st.viewport.center_x.to_f64() - 0.294490997).abs() < 1e-6
            {
                assert_eq!(
                    st.calculation.bailout_radius_sq, 4.0,
                    "mset 1:51 scene must keep bailout=4.0"
                );
                assert_eq!(
                    st.palette.coloring.out_mode,
                    OutColorMode::IterPlusReal,
                    "mset 1:51 scene must use iter+real"
                );
                saw_scene = true;
                break;
            }
        }
        assert!(saw_scene, "did not reach the mset scene after cat-nat7");
    }

    #[test]
    fn boa_localized_subtitle_dict_resolution_and_fallback() {
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();

        let dict_script = r#"
            overlay.setSubtitle({ en: "Hello", es: "Hola" }, { pos: "bottom" });
        "#;
        let en_loc = Localizer::for_locale("en-US");
        let es_loc = Localizer::for_locale("es");
        let tr_loc = Localizer::for_locale("tr");

        let mut rt = BoaScriptRuntime::new();
        rt.load_script("dict_en", dict_script, &mut session, &mut overlay, &en_loc)
            .expect("en loads");
        assert_eq!(overlay.subtitles[0].text, "Hello");

        rt.load_script("dict_es", dict_script, &mut session, &mut overlay, &es_loc)
            .expect("es loads");
        assert_eq!(overlay.subtitles[0].text, "Hola");

        rt.load_script("dict_tr", dict_script, &mut session, &mut overlay, &tr_loc)
            .expect("tr loads");
        assert_eq!(overlay.subtitles[0].text, "Hello");

        let exact_script = r#"
            overlay.setSubtitle({ "en-US": "US", en: "Generic" }, { pos: "bottom" });
        "#;
        rt.load_script("exact_en_us", exact_script, &mut session, &mut overlay, &en_loc)
            .expect("exact en-US loads");
        assert_eq!(overlay.subtitles[0].text, "US");

        let no_en_script = r#"
            overlay.setSubtitle({ hu: "Szia" }, { pos: "bottom" });
        "#;
        rt.load_script("no_en", no_en_script, &mut session, &mut overlay, &en_loc)
            .expect("no-en dict loads");
        assert_eq!(overlay.subtitles[0].text, "Szia");

        let sleep_script = r#"
            overlay.setLettersPerSec(10);
            overlay.setSubtitle({ en: "Hi", es: "Hola mucho gusto amigo" }, { pos: "bottom" });
            await overlay.textSleep();
        "#;
        rt.load_script("sleep_en", sleep_script, &mut session, &mut overlay, &en_loc)
            .expect("sleep en loads");
        let en_dur = rt.total_duration_secs().expect("en finite duration");

        rt.load_script("sleep_es", sleep_script, &mut session, &mut overlay, &es_loc)
            .expect("sleep es loads");
        let es_dur = rt.total_duration_secs().expect("es finite duration");
        assert!(
            es_dur > en_dur,
            "expected longer duration in es ({es_dur}) than en ({en_dur})"
        );

        let mset = crate::bundled_assets::find_bundled_tutorial("mset").expect("mset");
        assert!(
            !mset.content.contains("t(\"cat-"),
            "mset tutorial must not contain t(\"cat- lookups"
        );
        rt.load_script(mset.title, mset.content, &mut session, &mut overlay, &en_loc)
            .expect("mset loads in en-US");
        assert_eq!(
            overlay.subtitles[0].text,
            "Undoubtedly the most famous fractal is.."
        );
        rt.load_script(mset.title, mset.content, &mut session, &mut overlay, &es_loc)
            .expect("mset loads in es");
        assert_eq!(
            overlay.subtitles[0].text,
            "Sin lugar a dudas el fractal\nmás famoso es..."
        );
    }

    #[test]
    fn all_tutorial_subtitle_dicts_cover_all_supported_languages() {
        use crate::bundled_assets::BUNDLED_TUTORIALS;
        use crate::i18n::SUPPORTED_LOCALES;

        let expected_langs: Vec<&str> = SUPPORTED_LOCALES
            .iter()
            .map(|info| if info.code == "en-US" { "en" } else { info.code })
            .collect();

        let mut total_dicts = 0usize;
        for tut in BUNDLED_TUTORIALS {
            let mut rest = tut.content;
            while let Some(idx) = rest.find("overlay.setSubtitle({\n") {
                let after = &rest[idx + "overlay.setSubtitle({\n".len()..];
                let end = after
                    .find("\n}, ")
                    .unwrap_or_else(|| panic!("unterminated subtitle dict in {}", tut.id));
                let body = &after[..end];
                let mut found_keys = std::collections::BTreeSet::new();
                for line in body.lines() {
                    let trimmed = line.trim();
                    if let Some(after_q) = trimmed.strip_prefix('"') {
                        if let Some((lang, _)) = after_q.split_once("\": ") {
                            found_keys.insert(lang);
                        }
                    }
                }
                for lang in &expected_langs {
                    assert!(
                        found_keys.contains(lang),
                        "tutorial {} subtitle #{} missing language '{}'",
                        tut.id,
                        total_dicts,
                        lang
                    );
                }
                total_dicts += 1;
                rest = &after[end..];
            }
        }
        assert!(
            total_dicts > 750,
            "expected >750 subtitle dicts after pruning unlinked tutorials, got {total_dicts}"
        );

        let mset = crate::bundled_assets::find_bundled_tutorial("mset").expect("mset");
        let en_text = "Undoubtedly the most famous fractal is..";
        for code in [
            "ar", "bn", "he", "hi", "hy", "id", "is", "ja", "ko", "nl", "pl", "sk", "sr", "sv",
            "tr", "uk", "vi", "zh", "zh-TW",
        ] {
            let mut rt = BoaScriptRuntime::new();
            let mut session = SessionController::new();
            let mut overlay = OverlayScene::new();
            let loc = Localizer::for_locale(code);
            rt.load_script(mset.title, mset.content, &mut session, &mut overlay, &loc)
                .unwrap_or_else(|e| panic!("mset failed in {code}: {e}"));
            assert_eq!(overlay.subtitles.len(), 1);
            assert_ne!(
                overlay.subtitles[0].text, en_text,
                "mset first subtitle stayed English in locale {code}"
            );
        }

        // Verify Traditional Chinese resolves distinctly from Simplified Chinese.
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay_zh = OverlayScene::new();
        let mut overlay_tw = OverlayScene::new();
        rt.load_script(
            mset.title,
            mset.content,
            &mut session,
            &mut overlay_zh,
            &Localizer::for_locale("zh"),
        )
        .expect("mset loads in zh");
        rt.load_script(
            mset.title,
            mset.content,
            &mut session,
            &mut overlay_tw,
            &Localizer::for_locale("zh-TW"),
        )
        .expect("mset loads in zh-TW");
        assert_ne!(overlay_zh.subtitles[0].text, overlay_tw.subtitles[0].text);
    }

    #[test]
    fn boa_repl_isolated_from_script_and_async_errors_reported() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");

        // Async script throw on startup returns Err and populates last_error.
        let err = rt.load_script(
            "bad-start",
            "throw new Error('startup boom');",
            &mut session,
            &mut overlay,
            &loc,
        );
        assert!(err.is_err());
        assert!(rt.last_error().is_some_and(|e| e.contains("startup boom")));

        // Async script throw after await sets last_error and stops cleanly.
        rt.load_script(
            "bad-later",
            "await sleep(0.2); throw new Error('later boom');",
            &mut session,
            &mut overlay,
            &loc,
        )
        .expect("loads before deferred throw");
        assert!(rt.is_running());

        // REPL await sleep(0.1) while script is active must not corrupt/leak into script bridge.
        let repl_res = rt.eval_repl("await sleep(0.1)", &mut session, &mut overlay, &loc);
        assert!(repl_res.is_err());
        assert!(rt.is_running());

        // setUserFormula reports errors in the text as a rejected promise.
        let uf_res = rt.eval_repl(
            "await xaos.setUserFormula('z^^2')",
            &mut session,
            &mut overlay,
            &loc,
        );
        assert!(uf_res.is_err_and(|e| e.contains("invalid user formula")));

        // Advance active script to the deferred throw.
        let still = rt.tick(0.25, &mut session, &mut overlay, &loc, true);
        assert!(!still);
        assert!(rt.last_error().is_some_and(|e| e.contains("later boom")));

        // Partial line.morphTo({ alpha: 0 }) preserves existing coordinates.
        rt.load_script(
            "line-partial",
            "const l = overlay.addLine({ x1: 0.2, y1: 0.3, x2: 0.8, y2: 0.7 }); await l.morphTo({ alpha: 0 }, { duration: 0.2 });",
            &mut session,
            &mut overlay,
            &loc,
        )
        .expect("loads partial morph");
        rt.tick(0.2, &mut session, &mut overlay, &loc, true);
        assert_eq!(overlay.lines.len(), 1);
        assert!((overlay.lines[0].alpha).abs() < 1e-5);
        match (&overlay.lines[0].start, &overlay.lines[0].end) {
            (
                OverlayPoint::Screen { x: x1, y: y1 },
                OverlayPoint::Screen { x: x2, y: y2 },
            ) => {
                assert!((*x1 - 0.2).abs() < 1e-6 && (*y1 - 0.3).abs() < 1e-6);
                assert!((*x2 - 0.8).abs() < 1e-6 && (*y2 - 0.7).abs() < 1e-6);
            }
            _ => panic!("expected screen coordinates preserved"),
        }
    }

    #[test]
    fn pass2_phase4_intraturn_cache_lazy_scene_json_seek_restore_and_c256() {
        let mut session = SessionController::new();
        session.set_palette_preset(2);
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");
        let mut rt = BoaScriptRuntime::new();

        rt.load_script(
            "intraturn-and-seek",
            r#"
            await xaos.setFormula("burningship");
            const v = xaos.getView();
            const j = xaos.toSceneJson();
            if (!j.includes("burningship")) { throw new Error("lazy toSceneJson missed burningship: " + j); }
            if (Math.abs(v.spanX - 3.5) > 1e-6 && v.spanX < 1.0) { throw new Error("bad burningship span: " + v.spanX); }
            await xaos.setFilter("palette", true);
            await xaos.setPalette({ cycleEnabled: true, cycleSpeed: 60 });
            await sleep(2.0);
            "#,
            &mut session,
            &mut overlay,
            &loc,
        )
        .expect("loads script");
        assert!(session.state().palette.xaos_c256);
        assert!(session.state().palette.cycle_enabled);
        let p0 = session.state().palette.phase;

        rt.seek(1.5, &mut session, &mut overlay, &loc).expect("seeks cleanly");
        assert!(session.state().palette.xaos_c256);
        assert_ne!(session.state().palette.phase, p0, "seek must advance palette cycling");
    }

    #[test]
    fn user_formulas_can_be_set_edited_and_selected_again() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");
        let mut run = |code: &str, session: &mut SessionController| {
            rt.eval_repl(code, session, &mut overlay, &loc).unwrap()
        };
        let user = |f: &str, initial: &str| Formula::user(f, initial).unwrap();

        run("await xaos.setUserFormula('z^2+c')", &mut session);
        assert_eq!(session.state().formula, user("z^2+c", "0"));
        assert_eq!(session.state().viewport.span_x, 5.0);

        run(
            "await xaos.setView({ x: 0.25, y: 0, span: 0.5 }); \
             await xaos.setUserFormula('z^3+c', { initial: 'c' })",
            &mut session,
        );
        assert_eq!(session.state().formula, user("z^3+c", "c"));
        assert_eq!(session.state().viewport.span_x, 0.5);

        run("await xaos.setFormula('newton')", &mut session);
        assert_eq!(session.state().formula, FormulaId::Newton);
        run("await xaos.setFormula('user')", &mut session);
        assert_eq!(session.state().formula, user("z^3+c", "c"));
        assert_eq!(session.state().viewport.span_x, 5.0);
    }
}
