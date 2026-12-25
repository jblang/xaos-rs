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
use boa_engine::object::builtins::{JsArray, JsPromise};
use boa_engine::object::{JsObject, ObjectInitializer};
use boa_engine::property::Attribute;
use boa_engine::{js_string, Context, JsArgs, JsError, JsNativeError, JsResult, JsValue, NativeFunction, Source};
use xaos_core::bigfixed::BigFixed;
use xaos_core::fractal::FractalMode;
use xaos_core::nav::{JuliaExplorerMode, SessionController, SessionState};
use xaos_core::overlay::{LineItem, OverlayColor, OverlayPoint, OverlayScene, TextAlignH, TextAlignV, TextItem};
use xaos_core::scene::{JsonValue, SceneFile, SceneMeta};
use xaos_core::scripting::{
    EasingKind, ScriptHost, SessionScriptHost, VirtualClock, WaitHandle,
};
use xaos_core::viewport::Viewport;

use crate::i18n::{translate_caption, Localizer};

mod api;

const MAX_LOG_ENTRIES: usize = 500;
const LOOP_ITERATION_LIMIT: u64 = 200_000;
const RECURSION_LIMIT: usize = 128;
const STACK_SIZE_LIMIT: usize = 4096;
/// Limits for objects that scripts pass to `setScene`.
const MAX_DATA_DEPTH: usize = 16;
const MAX_DATA_ENTRIES: u64 = 4096;
const MAX_DRY_RUN_EVENTS: usize = 20_000;
const MAX_DRY_RUN_DURATION_SECS: f64 = 3600.0;
/// The longest tutorial takes about 50 ms, but far more in a debug build among other tests.
const MAX_DRY_RUN_MILLIS: u64 = if cfg!(test) { 20_000 } else { 500 };

/// Scripts run as the body of an async function, so that they can use `await` anywhere.
fn as_async_call(source: &str) -> String {
    format!("(async () => {{\n{source}\n}})();")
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
    bridge.borrow_mut().cached_locale = localizer.active_locale().to_string();

    let mut ctx = build_sandboxed_context_with_clock(offline.then(|| Rc::clone(&bridge))).ok()?;
    let wrapped = as_async_call(source);
    let _guard = BridgeGuard::enter(&bridge);
    ctx.eval(Source::from_bytes(wrapped.as_bytes())).ok()?;
    ctx.run_jobs().ok()?;

    // The script runs on a session of its own, so that `getView` and `getScene` answer as they
    // will during playback.
    let mut session = SessionController::new();
    let mut overlay = OverlayScene::new();
    let mut host = SessionScriptHost::new(&mut session, &mut overlay);
    bridge.borrow_mut().drain_ops(&mut host);
    let deadline = std::time::Instant::now() + std::time::Duration::from_millis(MAX_DRY_RUN_MILLIS);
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
        let completed = {
            let mut b = bridge.borrow_mut();
            let completed = b.clock.tick(dt, &mut host, true);
            b.cache_session(&host);
            completed
        };
        if completed.is_empty() {
            return None;
        }
        for handle in completed {
            let res_opt = bridge.borrow_mut().finish_wait(&handle);
            if let Some(resolvers) = res_opt {
                let _ = resolvers.resolve.call(&JsValue::undefined(), &[], &mut ctx);
            }
        }
        ctx.run_jobs().ok()?;
        bridge.borrow_mut().drain_ops(&mut host);
    }
    None
}

enum HostOp {
    SetViewSmooth {
        cx: BigFixed,
        cy: BigFixed,
        span_x: f64,
        span_y: f64,
    },
    SetJuliaPreview(Option<(BigFixed, BigFixed)>),
    SetScene {
        label: String,
        state: Box<SessionState>,
    },
    AddLine(LineItem),
    RemoveLine(u32),
    ClearLines,
    SetSubtitle(TextItem),
    ClearOverlay,
    HideFractal(bool),
    SetGrid(bool),
    Notify {
        msg: String,
        duration_secs: f32,
    },
}

struct BridgeState {
    clock: VirtualClock,
    pending_resolvers: HashMap<WaitHandle, ResolvingFunctions>,
    /// The number of the latest caption at each position.
    captions: [u64; 3],
    /// Captions to remove when their time is over, by position and number.
    caption_ends: HashMap<WaitHandle, (TextAlignV, u64)>,
    queued_ops: Vec<HostOp>,
    cached_viewport: Viewport,
    cached_angle_rad: f64,
    cached_is_julia: bool,
    cached_julia_seed: Option<(BigFixed, BigFixed)>,
    /// The session's settings, including the first `replayed_ops` entries of `queued_ops`.
    cached_session_state: SessionState,
    replayed_ops: usize,
    cached_lines: HashMap<u32, LineItem>,
    next_line_id: u32,
    cancel_flag: Arc<AtomicBool>,
    logs: Rc<RefCell<Vec<String>>>,
    cached_locale: String,
    is_repl: bool,
}

impl BridgeState {
    fn new(cancel_flag: Arc<AtomicBool>, logs: Rc<RefCell<Vec<String>>>, is_repl: bool) -> Self {
        Self {
            clock: VirtualClock::new(),
            pending_resolvers: HashMap::new(),
            captions: [0; 3],
            caption_ends: HashMap::new(),
            queued_ops: Vec::new(),
            cached_viewport: Viewport::mandelbrot_default(),
            cached_angle_rad: 0.0,
            cached_is_julia: false,
            cached_julia_seed: None,
            cached_session_state: SessionState::default(),
            replayed_ops: 0,
            cached_lines: HashMap::new(),
            next_line_id: 1,
            cancel_flag,
            logs,
            cached_locale: String::new(),
            is_repl,
        }
    }

    /// Copies the settings of a session that has no operations waiting.
    fn cache_session(&mut self, host: &SessionScriptHost<'_>) {
        self.cached_viewport = host.get_viewport();
        self.cached_angle_rad = host.get_angle_rad();
        self.cached_is_julia = host.session.state().mode.is_julia();
        self.cached_julia_seed = host.get_julia_seed();
        self.cached_session_state = host.session.snapshot_with_turns();
        self.replayed_ops = 0;
    }

    /// The settings as the script sees them, after everything it has asked for so far.
    fn current_state(&mut self) -> &SessionState {
        if self.replayed_ops < self.queued_ops.len() {
            let mut session = SessionController::with_state(self.cached_session_state.clone());
            let mut overlay = OverlayScene::new();
            let mut next_line_id = self.next_line_id;
            let mut host = SessionScriptHost::new(&mut session, &mut overlay);
            for op in &self.queued_ops[self.replayed_ops..] {
                Self::apply_op(op, &mut host, &mut next_line_id);
            }
            self.cached_session_state = session.snapshot_with_turns();
            self.replayed_ops = self.queued_ops.len();
        }
        &self.cached_session_state
    }

    /// Shows a caption and returns its number. An empty one clears its position.
    fn show_caption(&mut self, item: TextItem) -> u64 {
        let latest = &mut self.captions[item.v_align as usize];
        *latest += 1;
        let number = *latest;
        self.queued_ops.push(HostOp::SetSubtitle(item));
        number
    }

    /// Ends a wait. The caller then continues the part of the script that waited.
    fn finish_wait(&mut self, handle: &WaitHandle) -> Option<ResolvingFunctions> {
        if let Some((position, number)) = self.caption_ends.remove(handle) {
            if self.captions[position as usize] == number {
                let mut nothing = TextItem::subtitle("");
                nothing.v_align = position;
                self.show_caption(nothing);
            }
        }
        self.pending_resolvers.remove(handle)
    }

    fn set_scene(&mut self, scene: SceneFile) {
        let state = scene.state;
        self.cached_viewport = state.viewport.clone();
        self.cached_angle_rad = state.angle_rad;
        self.cached_is_julia = state.mode.is_julia();
        self.cached_julia_seed = match &state.mode {
            FractalMode::Julia { seed_re, seed_im } => Some((seed_re.clone(), seed_im.clone())),
            FractalMode::Parameter => state
                .scripted_julia_seed
                .map(|(re, im)| (BigFixed::from_f64(re, 4), BigFixed::from_f64(im, 4))),
        };
        self.cached_session_state = state.clone();
        // A scene holds every setting, so it replaces one from just before.
        if matches!(self.queued_ops.last(), Some(HostOp::SetScene { .. })) {
            self.queued_ops.pop();
        }
        self.queued_ops.push(HostOp::SetScene {
            label: scene.meta.title.unwrap_or_else(|| "Set scene".to_string()),
            state: Box::new(state),
        });
        self.replayed_ops = self.queued_ops.len();
    }

    fn sync_from_host(&mut self, host: &SessionScriptHost<'_>, localizer: &Localizer) {
        self.cache_session(host);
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
        if self.cached_locale != code {
            self.cached_locale = code.to_string();
        }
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
    ) {
        match op {
            HostOp::SetViewSmooth {
                cx,
                cy,
                span_x,
                span_y,
            } => host.set_view_smooth(cx.clone(), cy.clone(), *span_x, *span_y),
            HostOp::SetScene { label, state } => {
                host.session.apply_scene(label.clone(), (**state).clone());
            }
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
            HostOp::ClearOverlay => {
                host.overlay.clear_lines();
                host.overlay.clear_subtitles();
            }
            HostOp::HideFractal(hidden) => host.overlay.screen_blanked = *hidden,
            HostOp::SetJuliaPreview(seed) => {
                host.session.set_julia_explorer_mode(if seed.is_some() {
                    JuliaExplorerMode::Pip
                } else {
                    JuliaExplorerMode::Off
                });
                let seed = seed.as_ref().map(|(re, im)| (re.to_f64(), im.to_f64()));
                host.session.set_scripted_julia_seed(seed);
            }
            HostOp::SetGrid(en) => host.set_grid(*en),
            HostOp::Notify { msg, duration_secs } => host.notify(msg.clone(), *duration_secs),
        }
    }

    fn drain_ops(&mut self, host: &mut SessionScriptHost<'_>) {
        let ops = std::mem::take(&mut self.queued_ops);
        for op in &ops {
            Self::apply_op(op, host, &mut self.next_line_id);
        }
        self.cache_session(host);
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

/// Converts plain data from a script. Properties that are `undefined` count as left out.
fn js_to_json(value: &JsValue, depth: usize, ctx: &mut Context) -> JsResult<Option<JsonValue>> {
    let fail = |problem: &str| Err(JsNativeError::typ().with_message(problem.to_string()).into());
    if depth > MAX_DATA_DEPTH {
        return fail("The scene is nested too deeply");
    }
    if value.is_undefined() {
        return Ok(None);
    }
    if value.is_null() {
        return Ok(Some(JsonValue::Null));
    }
    if let Some(flag) = value.as_boolean() {
        return Ok(Some(JsonValue::Bool(flag)));
    }
    if let Some(number) = value.as_number() {
        return Ok(Some(JsonValue::Number(number)));
    }
    if let Some(text) = value.as_string() {
        return Ok(Some(JsonValue::String(text.to_std_string_escaped())));
    }
    let Some(object) = value.as_object().filter(|object| !object.is_callable()) else {
        return fail("A scene can only contain plain values, lists and objects");
    };
    if object.is_array() {
        let length = object.get(js_string!("length"), ctx)?.to_length(ctx)?;
        if length > MAX_DATA_ENTRIES {
            return fail("A list in the scene is too long");
        }
        let mut items = Vec::new();
        for index in 0..length {
            let item = object.get(index, ctx)?;
            items.push(js_to_json(&item, depth + 1, ctx)?.unwrap_or(JsonValue::Null));
        }
        return Ok(Some(JsonValue::Array(items)));
    }
    let keys = object.own_property_keys(ctx)?;
    if keys.len() as u64 > MAX_DATA_ENTRIES {
        return fail("The scene has too many settings");
    }
    let mut entries = Vec::new();
    for key in keys {
        let item = object.get(key.clone(), ctx)?;
        if let Some(item) = js_to_json(&item, depth + 1, ctx)? {
            entries.push((key.to_string(), item));
        }
    }
    Ok(Some(JsonValue::Object(entries)))
}

fn json_to_js(value: &JsonValue, ctx: &mut Context) -> JsResult<JsValue> {
    Ok(match value {
        JsonValue::Null => JsValue::null(),
        JsonValue::Bool(flag) => JsValue::from(*flag),
        JsonValue::Number(number) => JsValue::from(*number),
        JsonValue::String(text) => js_string!(text.as_str()).into(),
        JsonValue::Array(items) => {
            let array = JsArray::new(ctx);
            for item in items {
                let item = json_to_js(item, ctx)?;
                array.push(item, ctx)?;
            }
            array.into()
        }
        JsonValue::Object(entries) => {
            let object = JsObject::with_object_proto(ctx.intrinsics());
            for (key, item) in entries {
                let item = json_to_js(item, ctx)?;
                object.create_data_property_or_throw(js_string!(key.as_str()), item, ctx)?;
            }
            object.into()
        }
    })
}

/// The white that imported XaoS lines use too.
const DEFAULT_LINE_COLOR: OverlayColor = OverlayColor::rgba(245, 247, 252, 235);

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
    DEFAULT_LINE_COLOR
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

/// Text for the reader, in their language if there is a translation.
fn localized_text(val: &JsValue, ctx: &mut Context) -> JsResult<String> {
    if val.is_string() {
        let text = val.to_string(ctx)?.to_std_string_escaped();
        return with_bridge(|b| Ok(translate_caption(&b.cached_locale, &text).to_string()));
    }
    if let Some(obj) = val.as_object().filter(|obj| !obj.is_callable()) {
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
    Err(JsNativeError::typ()
        .with_message("The text must be a string or an object such as { en: \"Hello\" }")
        .into())
}

fn make_line_handle(line_id: u32, ctx: &mut Context) -> JsResult<JsValue> {
    let morph_fn = NativeFunction::from_copy_closure_with_captures(
        |_this, args, id, ctx| api::morph_line(*id, args, ctx),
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

    api::register(&mut ctx)?;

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
    pub fn is_turning(&self) -> bool {
        self.running && self.bridge.borrow().clock.is_turning()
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

    /// Adds a line to the console.
    pub fn log(&mut self, message: String) {
        self.bridge.borrow_mut().push_log(message);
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
        b.caption_ends.clear();
        b.queued_ops.clear();
        b.replayed_ops = 0;
        b.cached_lines.clear();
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
            b.caption_ends.clear();
            b.queued_ops.clear();
            b.replayed_ops = 0;
            b.cached_lines.clear();
            // Turns from before the script aren't its business.
            session.forget_turns();
            let host = SessionScriptHost::new(session, overlay);
            b.sync_from_host(&host, localizer);
        }

        let wrapped = as_async_call(&src_s);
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
            // Continuing the script has to see where this step's morphs ended.
            let completed = b.clock.tick(dt_secs, &mut host, render_complete);
            b.sync_from_host(&host, localizer);
            completed
        };

        if !completed.is_empty() {
            let _guard = BridgeGuard::enter(&self.bridge);
            for handle in completed {
                let res_opt = self.bridge.borrow_mut().finish_wait(&handle);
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
                b.caption_ends.clear();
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
    use xaos_core::fractal::{Formula, FormulaId};
    use xaos_core::nav::SessionState;
    use xaos_core::palette::{OutColorMode, TrueColorMode};
    use xaos_core::scripting::SessionRecorder;

    #[test]
    fn boa_async_morph_view_pause_speed_and_determinism() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");

        let script = r#"
            xaos.selectFormula("mandel");
            xaos.setView({ x: "-0.75", y: "0", span: 2.0 });
            await xaos.morphView(
                { x: "-0.7436438870371587", y: "0.13182590420531197", span: 1e-12 },
                { duration: 4.0, easing: "linear" }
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
        rec.record_snapshot(1.0, &target, false);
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

        // Played over a session with other settings, the recording ends the same.
        target.filters.set_threed_enabled(true);
        let mut rec = SessionRecorder::new();
        rec.start(&target);
        target.filters.set_threed_enabled(false);
        target.palette.coloring.out_tcolor = TrueColorMode::Hsv;
        target.calculation.iter_multiplier = 2.0;
        rec.record_snapshot(0.2, &target, false);
        let mut session = SessionController::new();
        session.set_formula(FormulaId::Newton);
        session.set_julia_seed(BigFixed::from_f64(0.5, 4), BigFixed::from_f64(0.5, 4));
        session.set_palette_cycling(true);
        run(&rec.stop(), &mut session).unwrap();
        let json = |state: &SessionState| {
            SceneFile::from_session_state(state.clone(), SceneMeta::default()).to_json()
        };
        assert_eq!(json(session.state()), json(&target));
    }

    #[test]
    fn boa_localized_subtitles_and_line_morph() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("es");

        let script = r#"
            overlay.setCaption("Undoubtedly the most famous fractal is..");
            const ln = overlay.addLine({ from: { x: 0.1, y: 0.1 }, to: { x: 0.3, y: 0.3 }, alpha: 1.0 });
            await ln.morphTo({ from: { x: 0.5, y: 0.5 }, to: { x: 0.9, y: 0.9 }, alpha: 0.0 }, { duration: 1.0, easing: "linear" });
        "#;
        rt.load_script("sub_line", script, &mut session, &mut overlay, &loc)
            .expect("loads");
        assert_eq!(overlay.subtitles.len(), 1);
        assert_eq!(overlay.subtitles[0].text, "Sin lugar a dudas el fractal\nmás famoso es...");
        assert_eq!(overlay.lines.len(), 1);
        assert_eq!(overlay.lines[0].color, parse_hex_color("#f5f7fc"), "white by default");

        rt.tick(0.5, &mut session, &mut overlay, &loc, true);
        assert!((overlay.lines[0].alpha - 0.5).abs() < 1e-4);
        rt.tick(0.5, &mut session, &mut overlay, &loc, true);
        assert!(!rt.is_running());
        assert!((overlay.lines[0].alpha - 0.0).abs() < 1e-4);
    }

    #[test]
    fn boa_screen_blanking_low_iters_wait_complete_parallel_morph_and_caption() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");

        let script = r#"
            overlay.hideFractal();
            xaos.setCalculation({ maxIterations: 7 });
            await xaos.waitComplete();
            xaos.setCalculation({ maxIterations: 9 });
            xaos.setCalculation({ maxIterations: 14 });
            overlay.showFractal();
            const at = (x, y) => ({ x, y, space: "square" });
            const a = overlay.addLine({ from: at(0, 0.5), to: at(0.5, 0.5) });
            const b = overlay.addLine({ from: at(0.5, 0.5), to: at(1, 0.5) });
            await Promise.all([
                a.morphTo({ from: at(0, 0), to: at(0.5, 0) }, { duration: 1.0, easing: "linear" }),
                b.morphTo({ from: at(0.5, 1), to: at(1, 1) }, { duration: 1.0, easing: "linear" }),
            ]);
            await overlay.showCaption("123456789012345", { position: "center" });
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

        // Complete the morph -> shows the caption for 0.5 + 15 / 15 = 1.5s.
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
            xaos.setView({ x: "-0.563733", y: "-0.642253", span: 0.0193372 });
            xaos.setJulia({ re: "-0.563733", im: "-0.642253" });
            await xaos.morphView({ x: "0", y: "0", span: 2.5 }, { duration: 2.0, easing: "linear" });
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

        // 2.0 + max(1.5, 3.0) + (0.5 + 15/15) = 6.5s
        let finite_script = r#"
            await sleep(2.0);
            await Promise.all([
                xaos.morphView({ x: "0", y: "0", span: 1.0 }, { duration: 1.5, easing: "linear" }),
                sleep(3.0),
            ]);
            await overlay.showCaption("123456789012345");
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
        let intro = crate::tutorials::find_tutorial("intro").expect("intro");
        rt.load_script(intro.title, intro.script, &mut session, &mut overlay, &loc)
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

        let mset = crate::tutorials::find_tutorial("mset").expect("mset");
        rt.load_script(mset.title, mset.script, &mut session, &mut overlay, &loc)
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
            overlay.setCaption({ en: "Hello", es: "Hola" });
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
            overlay.setCaption({ "en-US": "US", en: "Generic" });
        "#;
        rt.load_script("exact_en_us", exact_script, &mut session, &mut overlay, &en_loc)
            .expect("exact en-US loads");
        assert_eq!(overlay.subtitles[0].text, "US");

        let no_en_script = r#"
            overlay.setCaption({ hu: "Szia" });
        "#;
        rt.load_script("no_en", no_en_script, &mut session, &mut overlay, &en_loc)
            .expect("no-en dict loads");
        assert_eq!(overlay.subtitles[0].text, "Szia");

        let sleep_script = r#"
            await overlay.showCaption({ en: "Hi", es: "Hola mucho gusto amigo" });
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

        let mset = crate::tutorials::find_tutorial("mset").expect("mset");
        rt.load_script(mset.title, mset.script, &mut session, &mut overlay, &en_loc)
            .expect("mset loads in en-US");
        assert_eq!(
            overlay.subtitles[0].text,
            "Undoubtedly the most famous fractal is.."
        );
        rt.load_script(mset.title, mset.script, &mut session, &mut overlay, &es_loc)
            .expect("mset loads in es");
        assert_eq!(
            overlay.subtitles[0].text,
            "Sin lugar a dudas el fractal\nmás famoso es..."
        );
    }

    /// Plays a script to its end, pausing wherever it waits. Returns the captions it showed.
    fn play_to_end(name: &str, script: &str) -> std::collections::BTreeSet<String> {
        let loc = Localizer::for_locale("en-US");
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let mut rt = BoaScriptRuntime::new();
        rt.load_script(name, script, &mut session, &mut overlay, &loc)
            .unwrap_or_else(|problem| panic!("{name}: {problem}"));
        let mut captions = std::collections::BTreeSet::new();
        loop {
            captions.extend(overlay.subtitles.iter().map(|caption| caption.text.clone()));
            let step = rt.bridge.borrow().clock.next_event_dt().unwrap_or(0.0);
            if !rt.tick(step, &mut session, &mut overlay, &loc, true) {
                break;
            }
        }
        assert_eq!(rt.last_error(), None, "{name}");
        captions
    }

    #[test]
    fn tutorials_play_to_the_end_with_captions_in_every_language() {
        use crate::i18n::{captions_for, SUPPORTED_LOCALES};
        use std::collections::BTreeSet;

        // Formulas and command listings read the same in every language.
        let is_code = |text: &str| {
            text.is_empty()
                || text.starts_with("z=")
                || text.starts_with("\nxaos.")
                || (text.starts_with("z^") && !text.contains(' '))
        };
        let players: Vec<_> = crate::tutorials::tutorials()
            .map(|tutorial| {
                std::thread::spawn(|| play_to_end(tutorial.path, tutorial.script))
            })
            .collect();
        let mut captions = BTreeSet::new();
        for player in players {
            captions.extend(player.join().unwrap());
        }
        captions.retain(|text| !is_code(text));
        assert!(captions.len() > 350, "only {} captions found", captions.len());

        for info in SUPPORTED_LOCALES.iter().filter(|info| info.code != "en-US") {
            let translated: BTreeSet<_> = captions_for(info.code).keys().cloned().collect();
            let missing: Vec<_> = captions.difference(&translated).collect();
            assert!(missing.is_empty(), "{} lacks captions: {missing:?}", info.code);
            let unused: Vec<_> = translated.difference(&captions).collect();
            assert!(unused.is_empty(), "{} has unused captions: {unused:?}", info.code);
        }

        let mset = crate::tutorials::find_tutorial("mset").expect("mset");
        let en_text = "Undoubtedly the most famous fractal is..";
        for code in [
            "ar", "bn", "he", "hi", "hy", "id", "is", "ja", "ko", "nl", "pl", "sk", "sr", "sv",
            "tr", "uk", "vi", "zh", "zh-TW",
        ] {
            let mut rt = BoaScriptRuntime::new();
            let mut session = SessionController::new();
            let mut overlay = OverlayScene::new();
            let loc = Localizer::for_locale(code);
            rt.load_script(mset.title, mset.script, &mut session, &mut overlay, &loc)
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
            mset.script,
            &mut session,
            &mut overlay_zh,
            &Localizer::for_locale("zh"),
        )
        .expect("mset loads in zh");
        rt.load_script(
            mset.title,
            mset.script,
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

        // Advance active script to the deferred throw.
        let still = rt.tick(0.25, &mut session, &mut overlay, &loc, true);
        assert!(!still);
        assert!(rt.last_error().is_some_and(|e| e.contains("later boom")));

        // Partial line.morphTo({ alpha: 0 }) preserves existing coordinates.
        rt.load_script(
            "line-partial",
            "const l = overlay.addLine({ from: { x: 0.2, y: 0.3 }, to: { x: 0.8, y: 0.7 } }); await l.morphTo({ alpha: 0 }, { duration: 0.2 });",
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
            xaos.selectFormula("burningship");
            const { formula, view } = xaos.getScene();
            if (formula !== "burningship") throw new Error("getScene missed the formula: " + formula);
            if (view.span < 1) throw new Error("bad burningship span: " + view.span);
            xaos.setPalette({ limitColors: true, cycleSpeed: 60 });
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

    fn run(script: &str, session: &mut SessionController) -> Result<(), String> {
        let loc = Localizer::for_locale("en-US");
        let mut overlay = OverlayScene::new();
        let mut rt = BoaScriptRuntime::new();
        rt.load_script("test", script, session, &mut overlay, &loc)?;
        while rt.tick(0.05, session, &mut overlay, &loc, true) {}
        rt.last_error().map_or(Ok(()), |problem| Err(problem.to_string()))
    }

    #[test]
    fn set_scene_changes_everything_in_one_undo_step() {
        let mut session = SessionController::new();
        let before = session.snapshot();
        run(
            r##"
            const scene = {
                formula: "mandel3",
                julia: { re: "0.25", im: -0.5 },
                view: { x: "-0.75123456789012345678901234567890", y: 0, span: 1e-20 },
                palette: { gradient: { stops: [
                    { position: 0, color: "#000000" }, { position: 1, color: "#ff8000" } ] } },
                filters: { edge: { strength: 1 }, emboss: undefined },
            };
            if (xaos.setScene(scene) !== undefined) throw new Error("setScene returned a value");
            "##,
            &mut session,
        )
        .unwrap();
        let state = session.state();
        assert_eq!(state.formula, FormulaId::Mandel3);
        assert!(state.mode.is_julia() && state.filters.edge.enabled);
        assert_eq!(state.palette.custom_spec.as_ref().unwrap().stops.len(), 2);
        assert_eq!(state.viewport.span_x, 1e-20);
        assert!(session.undo());
        assert!(session.state().same_snapshot(&before));
    }

    #[test]
    fn get_scene_sees_earlier_calls_and_finished_morphs() {
        let mut session = SessionController::new();
        run(
            r#"
            const check = (found, expected) => {
                if (found !== expected) throw new Error(`${found} instead of ${expected}`);
            };
            xaos.selectFormula("burningship");
            check(xaos.getScene().formula, "burningship");
            xaos.setScene({ coloring: { outside: "smooth" } });
            xaos.setCalculation({ maxIterations: 300 });
            xaos.setScene({ rotation: { angle: 30 } });
            const scene = xaos.getScene();
            check(scene.formula, "burningship");
            check(scene.coloring.outside, "smooth");
            check(scene.calculation.maxIterations, 300);
            check(Array.isArray(scene.filters), false);
            await xaos.morphView({ x: "0.5", y: "0.25", span: 0.5 }, { duration: 1.03 });
            check(xaos.getScene().view.span, 0.5);
            check(Number(xaos.getScene().view.x), 0.5);

            const saved = JSON.stringify(xaos.getScene());
            xaos.reset();
            xaos.setScene(JSON.parse(saved));
            check(JSON.stringify(xaos.getScene()), saved);
            "#,
            &mut session,
        )
        .unwrap();
        assert_eq!(session.state().formula, FormulaId::BurningShip);
        assert_eq!(session.state().calculation.manual_max_iterations, Some(300));
    }

    #[test]
    fn set_scene_explains_mistakes_and_then_changes_nothing() {
        for (scene, expected) in [
            ("{ formula: 'mandel3', view: { spam: 1 } }", "view.spam"),
            ("{ formula: 'mandel3', view: { span: NaN } }", "view.span"),
            ("{ formula: 'mandel3', view: () => 1 }", "plain values"),
            ("'{}'", "must be an object"),
            ("undefined", "must be an object"),
            ("(() => { const a = {}; a.view = a; return a; })()", "too deeply"),
            ("{ palette: { gradient: { stops: new Array(4e9) } } }", "too long"),
            (
                "{ formula: { expression: 'z^2+c', initial: 'c/' } }",
                "formula.initial: the formula is incomplete, at character 3",
            ),
        ] {
            let mut session = SessionController::new();
            let before = session.snapshot();
            let error = run(&format!("xaos.setScene({scene});"), &mut session).unwrap_err();
            assert!(error.contains("TypeError") && error.contains(expected), "{error}");
            assert!(session.state().same_snapshot(&before));
        }
    }

    #[test]
    fn a_saved_position_gives_the_same_state_in_a_script() {
        let mut session = SessionController::new();
        for example in crate::bundled_assets::BUNDLED_EXAMPLES.iter().step_by(20) {
            let position = SceneFile::from_json(example.content).unwrap();
            run(&format!("xaos.setScene({});", example.content), &mut session).unwrap();
            let found = SceneFile::from_session_state(session.snapshot(), position.meta.clone());
            assert_eq!(found.to_json(), position.to_json(), "{}", example.id);
        }
    }

    /// Runs `script` with a `check(found, expected)` function.
    fn run_checks(script: &str) -> SessionController {
        let mut session = SessionController::new();
        let check = r#"
            const check = (found, expected) => {
                const [a, b] = [JSON.stringify(found), JSON.stringify(expected)];
                if (a !== b) throw new Error(`${a} instead of ${b}`);
            };
        "#;
        run(&format!("{check}{script}"), &mut session).unwrap();
        session
    }

    #[test]
    fn setters_take_their_part_of_the_scene() {
        run_checks(
            r##"
            xaos.setPlane("inv-mu");
            xaos.setZ0Offset({ re: 0.5, im: -0.25 });
            xaos.setView({ span: 0.5 });
            xaos.setRotation({ angle: 30 });
            xaos.setCalculation({ maxIterations: 200, solidGuess: 4 });
            xaos.setColoring({ outside: "truecolor", outsideTrueColor: "hsv" });
            xaos.setPalette({ preset: "ocean-fire", cycleSpeed: 20 });
            check(xaos.setFilters({ motionBlur: { decay: 0.25 }, edge: true }), undefined);
            const scene = xaos.getScene();
            check(scene.plane, "inv-mu");
            check(scene.z0Offset, { re: 0.5, im: -0.25 });
            check(scene.view, { x: "-0.75", y: "0", span: 0.5 });
            check(scene.calculation.maxIterations, 200);
            check(scene.calculation.solidGuess, 4);
            check(scene.coloring.outsideTrueColor, "hsv");
            check([scene.palette.preset, scene.palette.cycleSpeed], ["ocean-fire", 20]);
            check(scene.filters.motionBlur, { decay: 0.25 });
            check(scene.filters.edge.strength, 1);

            xaos.setJulia({ re: 0.25, im: 0 });
            check(Number(xaos.getScene().julia.re), 0.25);
            check(xaos.getScene().view.span, 0.5);
            xaos.setJulia(null);
            check(xaos.getScene().julia, null);

            xaos.reset();
            const first = xaos.getScene();
            check(first.calculation.maxIterations, null);
            check(first.filters.edge, false);
            xaos.setCalculation({ bailoutSquared: 9 });
            xaos.selectFormula("newton");
            check(xaos.getScene().formula, "newton");
            check(xaos.getScene().calculation.bailoutSquared, 4);
            "##,
        );
    }

    #[test]
    fn short_waits_take_equally_long_at_any_frame_rate() {
        for fps in [10.0, 30.0, 60.0] {
            let mut session = SessionController::new();
            let mut overlay = OverlayScene::new();
            let loc = Localizer::for_locale("en-US");
            let mut rt = BoaScriptRuntime::new();
            let script = "for (let i = 0; i < 100; i++) await sleep(0.02);";
            rt.load_script("waits", script, &mut session, &mut overlay, &loc)
                .unwrap();
            let mut frames = 1;
            while rt.tick(1.0 / fps, &mut session, &mut overlay, &loc, true) {
                frames += 1;
            }
            let time = f64::from(frames) / fps;
            assert!((time - 2.0).abs() <= 1.01 / fps, "{fps} fps: {time} s");
        }
    }

    #[test]
    fn scripts_can_type_formulas() {
        let mut session = SessionController::new();
        run(
            r#"
            const check = (found, expected) => {
                if (found !== expected) throw new Error(`${found} instead of ${expected}`);
            };
            xaos.selectFormula({ expression: "z^3+c" });
            const { formula, view, calculation } = xaos.getScene();
            check(formula.expression, "z^3+c");
            check(formula.initial, "0");
            check(view.span, 5);
            check(calculation.bailoutSquared, 4);

            // Changing the text alone keeps everything else.
            xaos.setScene({ view: { span: 1 }, calculation: { bailoutSquared: 9 } });
            xaos.setScene({ formula: { expression: "z^4+c", initial: "c/2" } });
            check(xaos.getScene().view.span, 1);
            check(xaos.getScene().calculation.bailoutSquared, 9);
            "#,
            &mut session,
        )
        .unwrap();
        assert_eq!(
            session.state().formula,
            Formula::user("z^4+c", "c/2").unwrap()
        );
    }

    #[test]
    fn new_calls_reject_mistakes() {
        for (call, expected) in [
            ("xaos.setView({ span: -1 })", "view.span"),
            ("xaos.setView({}, { smoth: true })", "options.smoth"),
            ("xaos.setColoring({ outsid: 'iter' })", "coloring.outsid"),
            ("xaos.setFilters({ blur: true })", "filters.blur"),
            ("xaos.setPalette({ algo: 'xaos-2', seed: 1 })", "palette.algo"),
            ("xaos.setPlane()", "plane"),
            ("xaos.selectFormula('nope')", "'nope'"),
            (
                "xaos.selectFormula({ expression: 'z^^2' })",
                "formula.expression: ",
            ),
            ("xaos.selectFormula({ initial: '0' })", "formula.expression"),
            ("xaos.morphView({ span: 1 }, { easing: 'fast' })", "options.easing"),
            ("xaos.morphView({ span: 1 }, { easing: { rampIn: -1 } })", "options.easing.rampIn"),
            ("xaos.morphJulia({ re: 0, im: 0 })", "seed to start from"),
            ("xaos.setJuliaPreview({ re: 0 })", "seed.im"),
            ("xaos.startZoom({ direction: 'up' })", "in, out"),
            ("overlay.setCaption('a', { position: 'middle' })", "options.position"),
            ("overlay.setCaption('a', { color: 'red' })", "options.color"),
            ("overlay.setCaption(undefined)", "text"),
            ("overlay.setGrid(1)", "setGrid"),
            ("overlay.addLine({ from: { x: 0, y: 0 } })", "line.to"),
            ("overlay.addLine({ from: { x: 0 }, to: { x: 0, y: 0 } })", "point.y"),
        ] {
            let error = run(&format!("await {call};"), &mut SessionController::new());
            let error = error.expect_err(call);
            assert!(error.contains("TypeError") && error.contains(expected), "{call}: {error}");
        }
    }

    #[test]
    fn captions_leave_when_they_have_been_read_unless_replaced() {
        let loc = Localizer::for_locale("en-US");
        let (mut session, mut overlay) = (SessionController::new(), OverlayScene::new());
        let mut rt = BoaScriptRuntime::new();
        rt.load_script(
            "captions",
            r##"
            overlay.setCaption("Title", { position: "top" });
            await overlay.showCaption("0123456789", { color: "#ff8000" });
            overlay.showCaption("old", { duration: 1 });
            await sleep(0.5);
            overlay.setCaption("new");
            await sleep(1);
            overlay.setCaption(null);
            await sleep(1);
            "##,
            &mut session,
            &mut overlay,
            &loc,
        )
        .unwrap();
        let mut seen: Vec<Vec<String>> = Vec::new();
        loop {
            let now: Vec<_> = overlay.subtitles.iter().map(|item| item.text.clone()).collect();
            if seen.last() != Some(&now) {
                seen.push(now);
            }
            if !rt.tick(0.1, &mut session, &mut overlay, &loc, true) {
                break;
            }
        }
        let expected = [vec!["Title", "0123456789"], vec!["Title", "old"], vec!["Title", "new"], vec!["Title"]];
        assert_eq!(seen, expected);
        assert_eq!(rt.last_error(), None);
        // 0.5 seconds and 15 letters per second.
        let length = rt.total_duration_secs().unwrap();
        assert!((length - (0.5 + 10.0 / 15.0 + 2.5)).abs() < 1e-9, "{length}");
    }

    #[test]
    fn zoom_and_rotation_calls_move_the_view() {
        let session = run_checks(
            r#"
            xaos.startZoom({ toward: { re: 0.25, im: 0 }, speed: 2 });
            await sleep(3);
            xaos.stopZoom();
            const { span } = xaos.getScene().view;
            check(span < 0.3 && span > 0.05, true);
            await sleep(2);
            const coasted = xaos.getScene().view.span;
            check(coasted < span, true);
            await sleep(1);
            check(xaos.getScene().view.span, coasted);
            await xaos.morphRotation(45, { duration: 1, easing: { rampIn: 0.2 } });
            check(Math.round(xaos.getScene().rotation.angle), 45);
            xaos.setView({ x: 0 }, { smooth: true });
            check(xaos.getScene().view.x, "0");
            "#,
        );
        assert!(session.state().filters.rotate.enabled);
    }

    #[test]
    fn a_script_can_play_a_tutorial() {
        let mut session = SessionController::new();
        run(
            r#"
            await playTutorial("shared/incoloring");
            if (xaos.getScene().coloring.inside !== "sinre2im2") throw new Error("too early");
            xaos.setPlane("lambda");
            "#,
            &mut session,
        )
        .unwrap();
        assert_eq!(session.state().plane, xaos_core::fractal::PlaneTransform::Lambda);

        let problem = run("await playTutorial('missing');", &mut session).unwrap_err();
        assert!(problem.contains("There is no tutorial \"missing\""), "{problem}");
    }

    #[test]
    fn playlists_have_a_length_and_can_seek() {
        let loc = Localizer::for_locale("en-US");
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let mut rt = BoaScriptRuntime::new();
        let list = crate::tutorials::find_tutorial("fmath").unwrap();
        rt.load_script(list.title, list.script, &mut session, &mut overlay, &loc)
            .unwrap();
        let length = rt.total_duration_secs().unwrap();
        rt.seek(length - 1.0, &mut session, &mut overlay, &loc)
            .unwrap();
        assert!((rt.elapsed_secs() - (length - 1.0)).abs() < 1e-6);
        assert!(overlay.subtitles[0].text.starts_with("So many calculations"));
    }

    #[test]
    fn rotations_turn_as_far_as_in_xaos() {
        let loc = Localizer::for_locale("en-US");
        // The start angle, the target and the angle halfway there.
        for (start, end, halfway) in [
            (200.0, 230.0, 215.0),
            (-170.0, 170.0, 0.0),
            (0.0, 720.0, 360.0),
        ] {
            let mut rt = BoaScriptRuntime::new();
            let mut session = SessionController::new();
            let mut overlay = OverlayScene::new();
            let script = format!(
                "xaos.setRotation({{ angle: {start} }});
                 await sleep(1);
                 xaos.setPalette({{ phase: 5 }});
                 await xaos.morphRotation({end}, {{ duration: 1, easing: 'linear' }});
                 console.log(Math.round(xaos.getScene().rotation.angle));
                 await xaos.morphRotation({end} + 10, {{ duration: 1, easing: 'linear' }});"
            );
            rt.load_script("turn", script, &mut session, &mut overlay, &loc)
                .unwrap();
            rt.tick(1.0, &mut session, &mut overlay, &loc, true);
            let mut angle_after = |dt| {
                rt.tick(dt, &mut session, &mut overlay, &loc, true);
                session.unwrapped_angle_rad().to_degrees()
            };
            assert!(
                (angle_after(0.5) - halfway).abs() < 1e-6,
                "{start} to {end}"
            );
            assert!((angle_after(0.5) - end).abs() < 1e-6);
            assert!((angle_after(0.5) - end - 5.0).abs() < 1e-6);
        }
    }

    #[test]
    fn a_preview_ends_when_a_script_switches_to_a_julia_set() {
        let mut rt = BoaScriptRuntime::new();
        let mut session = SessionController::new();
        let mut overlay = OverlayScene::new();
        let loc = Localizer::for_locale("en-US");
        let script = "xaos.setJuliaPreview({ re: 0, im: 1 });
            await sleep(1);
            xaos.setScene({ julia: { re: 0, im: 1 } });
            await sleep(1);
            xaos.setScene({ julia: null });
            await sleep(1);";
        rt.load_script("preview", script, &mut session, &mut overlay, &loc)
            .unwrap();
        assert_eq!(session.state().julia_explorer_mode, JuliaExplorerMode::Pip);
        for _ in 0..2 {
            rt.tick(1.0, &mut session, &mut overlay, &loc, true);
            assert_eq!(session.state().julia_explorer_mode, JuliaExplorerMode::Off);
        }
    }
}
