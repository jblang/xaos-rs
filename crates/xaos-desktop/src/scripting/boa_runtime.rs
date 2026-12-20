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
use xaos_core::filters::FilterId;
use xaos_core::fractal::{FormulaId, PlaneTransform};
use xaos_core::nav::SessionController;
use xaos_core::overlay::{LineItem, OverlayColor, OverlayPoint, OverlayScene, TextAlignH, TextAlignV, TextItem};
use xaos_core::palette::{InColorMode, OutColorMode, TrueColorMode};
use xaos_core::scripting::{EasingKind, ScriptHost, SessionScriptHost, VirtualClock, WaitHandle};
use xaos_core::viewport::Viewport;

use crate::i18n::Localizer;

const MAX_LOG_ENTRIES: usize = 500;
const LOOP_ITERATION_LIMIT: u64 = 200_000;
const RECURSION_LIMIT: usize = 128;
const STACK_SIZE_LIMIT: usize = 4096;

enum HostOp {
    SetView {
        cx: BigFixed,
        cy: BigFixed,
        span_x: f64,
        span_y: f64,
    },
    SetFormula(FormulaId),
    SetPlane(PlaneTransform),
    SetParameterMode,
    SetJuliaSeed {
        re: BigFixed,
        im: BigFixed,
    },
    SetAngleRad(f64),
    SetMaxIterations(Option<u32>),
    SetColoring {
        out_mode: Option<OutColorMode>,
        in_mode: Option<InColorMode>,
        out_tcolor: Option<TrueColorMode>,
        in_tcolor: Option<TrueColorMode>,
        de_shading: Option<bool>,
    },
    SetPalette {
        preset: Option<usize>,
        phase: Option<f32>,
    },
    SetFilter {
        id: FilterId,
        enabled: bool,
    },
    LoadScene(String),
    ResetView,
    AddLine(LineItem),
    RemoveLine(u32),
    ClearLines,
    SetSubtitle(TextItem),
    ClearSubtitle,
    SetGrid(bool),
    Notify {
        msg: String,
        duration_secs: f32,
    },
}

struct BridgeState {
    clock: VirtualClock,
    pending_resolvers: HashMap<WaitHandle, ResolvingFunctions>,
    queued_ops: Vec<HostOp>,
    cached_viewport: Viewport,
    cached_angle_rad: f64,
    cached_julia_seed: Option<(BigFixed, BigFixed)>,
    cached_scene_json: String,
    cached_lines: HashMap<u32, LineItem>,
    next_line_id: u32,
    cancel_flag: Arc<AtomicBool>,
    logs: Vec<String>,
    cached_locale: String,
    i18n_lookup: Option<Rc<dyn Fn(&str) -> String>>,
}

impl BridgeState {
    fn new(cancel_flag: Arc<AtomicBool>) -> Self {
        Self {
            clock: VirtualClock::new(),
            pending_resolvers: HashMap::new(),
            queued_ops: Vec::new(),
            cached_viewport: Viewport::mandelbrot_default(),
            cached_angle_rad: 0.0,
            cached_julia_seed: None,
            cached_scene_json: String::new(),
            cached_lines: HashMap::new(),
            next_line_id: 1,
            cancel_flag,
            logs: Vec::new(),
            cached_locale: String::new(),
            i18n_lookup: None,
        }
    }

    fn sync_from_host(&mut self, host: &SessionScriptHost<'_>, localizer: &Localizer) {
        self.cached_viewport = host.get_viewport();
        self.cached_angle_rad = host.get_angle_rad();
        self.cached_julia_seed = host.get_julia_seed();
        self.cached_scene_json = host.to_scene_json();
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

    fn push_log(&mut self, msg: impl Into<String>) {
        if self.logs.len() >= MAX_LOG_ENTRIES {
            let overflow = self.logs.len() + 1 - MAX_LOG_ENTRIES;
            self.logs.drain(0..overflow);
        }
        self.logs.push(msg.into());
    }

    fn drain_ops(&mut self, host: &mut SessionScriptHost<'_>) {
        let ops = std::mem::take(&mut self.queued_ops);
        for op in ops {
            match op {
                HostOp::SetView {
                    cx,
                    cy,
                    span_x,
                    span_y,
                } => host.set_view(cx, cy, span_x, span_y),
                HostOp::SetFormula(id) => host.set_formula(id),
                HostOp::SetPlane(p) => host.set_plane(p),
                HostOp::SetParameterMode => host.set_parameter_mode(),
                HostOp::SetJuliaSeed { re, im } => host.set_julia_seed(re, im),
                HostOp::SetAngleRad(a) => host.set_angle_rad(a),
                HostOp::SetMaxIterations(m) => host.set_max_iterations(m),
                HostOp::SetColoring {
                    out_mode,
                    in_mode,
                    out_tcolor,
                    in_tcolor,
                    de_shading,
                } => {
                    let mut spec = host.session.state().palette.coloring;
                    if let Some(m) = out_mode {
                        spec.out_mode = m;
                    }
                    if let Some(m) = in_mode {
                        spec.in_mode = m;
                    }
                    if let Some(m) = out_tcolor {
                        spec.out_tcolor = m;
                    }
                    if let Some(m) = in_tcolor {
                        spec.in_tcolor = m;
                    }
                    if let Some(d) = de_shading {
                        spec.de_shading = d;
                    }
                    host.set_coloring(spec);
                }
                HostOp::SetPalette { preset, phase } => {
                    if let Some(idx) = preset {
                        host.set_palette_preset(idx);
                    }
                    if let Some(p) = phase {
                        host.set_palette_phase(p);
                    }
                }
                HostOp::SetFilter { id, enabled } => host.set_filter_enabled(id, enabled),
                HostOp::LoadScene(json) => {
                    if let Err(e) = host.load_scene_json(&json) {
                        self.push_log(format!("loadScene error: {e}"));
                    }
                }
                HostOp::ResetView => host.reset_view(),
                HostOp::AddLine(item) => {
                    let assigned = item.id;
                    host.overlay.add_line(item);
                    if assigned >= self.next_line_id {
                        self.next_line_id = assigned.saturating_add(1);
                    }
                }
                HostOp::RemoveLine(id) => {
                    host.remove_line(id);
                }
                HostOp::ClearLines => host.clear_lines(),
                HostOp::SetSubtitle(item) => host.set_subtitle(item),
                HostOp::ClearSubtitle => host.clear_subtitle(),
                HostOp::SetGrid(en) => host.set_grid(en),
                HostOp::Notify { msg, duration_secs } => host.notify(msg, duration_secs),
            }
        }
        self.cached_viewport = host.get_viewport();
        self.cached_angle_rad = host.get_angle_rad();
        self.cached_julia_seed = host.get_julia_seed();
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

fn make_line_handle(line_id: u32, ctx: &mut Context) -> JsResult<JsValue> {
    let morph_fn = NativeFunction::from_copy_closure_with_captures(
        |_this, args, id, ctx| {
            let target = args
                .get_or_undefined(0)
                .as_object()
                .ok_or_else(|| JsNativeError::typ().with_message("morphTo requires an object"))?;
            let opts = args.get_or_undefined(1).as_object();
            let duration = if let Some(ref o) = opts {
                o.get(js_string!("duration"), ctx)?.to_number(ctx).unwrap_or(1.0)
            } else {
                1.0
            };
            let easing = if let Some(ref o) = opts {
                let ev = o.get(js_string!("easing"), ctx)?;
                parse_easing(Some(&ev), ctx)
            } else {
                EasingKind::SmoothInOut
            };
            let (end_p0, end_p1) = parse_overlay_points(&target, ctx)?;
            let end_alpha_val = target.get(js_string!("alpha"), ctx)?;
            let end_alpha_opt = if end_alpha_val.is_undefined() {
                None
            } else {
                Some(end_alpha_val.to_number(ctx)? as f32)
            };

            let (promise, resolvers) = JsPromise::new_pending(ctx);
            with_bridge(|b| {
                let Some(cur) = b.cached_lines.get(id).cloned() else {
                    let _ = resolvers.resolve.call(&JsValue::undefined(), &[], ctx);
                    return Ok(());
                };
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
                b.pending_resolvers.insert(h, resolvers);
                Ok(())
            })?;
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

fn build_sandboxed_context() -> JsResult<Context> {
    let mut ctx = Context::default();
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
        let secs = args
            .get_or_undefined(0)
            .to_number(ctx)
            .unwrap_or(0.0)
            .max(0.0);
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
        let span_y_val = obj.get(js_string!("spanY"), ctx)?;
        let span_y = if span_y_val.is_undefined() {
            span
        } else {
            span_y_val.to_number(ctx)?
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
            o.get(js_string!("duration"), ctx)?.to_number(ctx).unwrap_or(2.0)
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
        let span_y_val = obj.get(js_string!("spanY"), ctx)?;
        let span_y = if span_y_val.is_undefined() {
            span
        } else {
            span_y_val.to_number(ctx)?
        };
        let frac = BigFixed::required_frac_limbs(span.min(span_y));
        let end_x = parse_bigfixed_arg(&obj.get(js_string!("x"), ctx)?, frac, ctx)?;
        let end_y = parse_bigfixed_arg(&obj.get(js_string!("y"), ctx)?, frac, ctx)?;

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
        let id = FormulaId::from_shortname(&name)
            .ok_or_else(|| JsNativeError::error().with_message(format!("unknown formula '{name}'")))?;
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetFormula(id));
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
            b.cached_julia_seed = None;
            b.queued_ops.push(HostOp::SetParameterMode);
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
            b.cached_julia_seed = Some((re.clone(), im.clone()));
            b.queued_ops.push(HostOp::SetJuliaSeed { re, im });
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
            o.get(js_string!("duration"), ctx)?.to_number(ctx).unwrap_or(2.0)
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
        let opts = args.get_or_undefined(1).as_object();
        let duration = if let Some(ref o) = opts {
            o.get(js_string!("duration"), ctx)?.to_number(ctx).unwrap_or(1.5)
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

    let set_max_iter = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let val = args.get_or_undefined(0);
        let manual = if val.is_null() || val.is_undefined() {
            None
        } else {
            Some(val.to_number(ctx)?.max(64.0) as u32)
        };
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetMaxIterations(manual));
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
        let phase_v = obj.get(js_string!("phase"), ctx)?;
        let phase = if phase_v.is_number() {
            Some(phase_v.to_number(ctx)? as f32)
        } else {
            None
        };
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetPalette { preset, phase });
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let set_filter = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let name = args
            .get_or_undefined(0)
            .to_string(ctx)?
            .to_std_string_escaped();
        let enabled = args.get_or_undefined(1).to_boolean();
        if let Some(id) = FilterId::from_shortname(&name) {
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
            b.queued_ops.push(HostOp::LoadScene(json));
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let to_scene_json = NativeFunction::from_copy_closure(|_this, _args, _ctx| {
        let s = with_bridge(|b| Ok(b.cached_scene_json.clone()))?;
        Ok(js_string!(s).into())
    });

    let wait_complete = NativeFunction::from_copy_closure(|_this, _args, ctx| {
        let (promise, resolvers) = JsPromise::new_pending(ctx);
        with_bridge(|b| {
            let h = b.clock.schedule_wait_complete();
            b.pending_resolvers.insert(h, resolvers);
            Ok(())
        })?;
        Ok(promise.into())
    });

    let reset = NativeFunction::from_copy_closure(|_this, _args, ctx| {
        with_bridge(|b| {
            b.cached_viewport = Viewport::mandelbrot_default();
            b.cached_angle_rad = 0.0;
            b.cached_julia_seed = None;
            b.queued_ops.push(HostOp::ResetView);
            Ok(())
        })?;
        resolved_void(ctx)
    });

    let xaos_obj = ObjectInitializer::new(&mut ctx)
        .function(set_view, js_string!("setView"), 1)
        .function(get_view, js_string!("getView"), 0)
        .function(morph_view, js_string!("morphView"), 2)
        .function(set_formula, js_string!("setFormula"), 1)
        .function(set_plane, js_string!("setPlane"), 1)
        .function(set_param_mode, js_string!("setParameterMode"), 0)
        .function(set_julia_seed, js_string!("setJuliaSeed"), 1)
        .function(morph_julia, js_string!("morphJulia"), 2)
        .function(set_angle, js_string!("setAngle"), 1)
        .function(morph_angle, js_string!("morphAngle"), 2)
        .function(set_max_iter, js_string!("setMaxIterations"), 1)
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

    let set_subtitle = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let text = args
            .get_or_undefined(0)
            .to_string(ctx)?
            .to_std_string_escaped();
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
            b.queued_ops.push(HostOp::SetSubtitle(item));
            Ok(JsValue::undefined())
        })
    });

    let clear_subtitle = NativeFunction::from_copy_closure(|_this, _args, _ctx| {
        with_bridge(|b| {
            b.queued_ops.push(HostOp::ClearSubtitle);
            Ok(JsValue::undefined())
        })
    });

    let set_grid = NativeFunction::from_copy_closure(|_this, args, _ctx| {
        let enabled = args.get_or_undefined(0).to_boolean();
        with_bridge(|b| {
            b.queued_ops.push(HostOp::SetGrid(enabled));
            Ok(JsValue::undefined())
        })
    });

    let notify = NativeFunction::from_copy_closure(|_this, args, ctx| {
        let msg = args
            .get_or_undefined(0)
            .to_string(ctx)?
            .to_std_string_escaped();
        let dur_v = args.get_or_undefined(1);
        let duration_secs = if dur_v.is_number() {
            dur_v.to_number(ctx)? as f32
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
    cancel_flag: Arc<AtomicBool>,
    active_script: Option<(String, String)>,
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
        let repl_ctx = build_sandboxed_context().expect("sandboxed Boa REPL context must build");
        Self {
            script_ctx: None,
            repl_ctx,
            bridge: Rc::new(RefCell::new(BridgeState::new(Arc::clone(&cancel_flag)))),
            cancel_flag,
            active_script: None,
            running: false,
            last_error: None,
        }
    }

    #[inline]
    pub fn is_running(&self) -> bool {
        self.running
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
        self.bridge.borrow().logs.clone()
    }

    pub fn clear_logs(&mut self) {
        self.bridge.borrow_mut().logs.clear();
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
        b.clock.reset();
        self.script_ctx = None;
        self.running = false;
        self.active_script = None;
        overlay.clear_subtitles();
        overlay.clear_lines();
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
        let title_s = title.into();
        let src_s = source.into();

        self.cancel_flag.store(false, Ordering::Release);
        self.last_error = None;
        overlay.clear_subtitles();
        overlay.clear_lines();

        let mut ctx = build_sandboxed_context().map_err(|e| e.to_string())?;
        {
            let mut b = self.bridge.borrow_mut();
            b.clock.reset();
            b.pending_resolvers.clear();
            b.queued_ops.clear();
            let host = SessionScriptHost::new(session, overlay);
            b.sync_from_host(&host, localizer);
        }

        let wrapped = format!("(async () => {{\n{src_s}\n}})();");
        let _guard = BridgeGuard::enter(&self.bridge);
        let eval_res = ctx.eval(Source::from_bytes(wrapped.as_bytes()));
        if let Err(err) = eval_res {
            let msg = format!("Script error: {err}");
            self.bridge.borrow_mut().push_log(msg.clone());
            self.last_error = Some(msg.clone());
            self.running = false;
            return Err(msg);
        }
        if let Err(err) = ctx.run_jobs() {
            let msg = format!("Script job error: {err}");
            self.bridge.borrow_mut().push_log(msg.clone());
            self.last_error = Some(msg.clone());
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
        self.active_script = Some((title_s, src_s));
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
        self.load_script(title, src, session, overlay, localizer)
    }

    /// Deterministic fast-forward seek from `t = 0` to `target_secs`.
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
        let dt = 1.0 / 30.0;
        let max_steps = ((target / dt).ceil() as usize).min(18_000);
        for _ in 0..max_steps {
            if !self.tick(dt, session, overlay, localizer, true) {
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
    pub fn tick(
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
            drop(_guard);

            let mut host = SessionScriptHost::new(session, overlay);
            self.bridge.borrow_mut().drain_ops(&mut host);
        }

        let has_work = {
            let b = self.bridge.borrow();
            b.clock.has_active_tracks() || !b.pending_resolvers.is_empty()
        };
        if !has_work {
            self.running = false;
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
            let mut b = self.bridge.borrow_mut();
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

        let _guard = BridgeGuard::enter(&self.bridge);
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
                                self.bridge.borrow_mut().push_log(full.clone());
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
                self.bridge.borrow_mut().push_log(msg.clone());
                return Err(msg);
            }
        };
        drop(_guard);

        let mut host = SessionScriptHost::new(session, overlay);
        self.bridge.borrow_mut().drain_ops(&mut host);
        self.bridge.borrow_mut().push_log(format!("<- {out_str}"));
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

        target.formula = FormulaId::BurningShip;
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
        assert_eq!(overlay.subtitles[0].text, "Inspector");
        assert_eq!(overlay.lines.len(), 1);

        rt.tick(0.5, &mut session, &mut overlay, &loc, true);
        assert!((overlay.lines[0].alpha - 0.5).abs() < 1e-4);
        rt.tick(0.5, &mut session, &mut overlay, &loc, true);
        assert!(!rt.is_running());
        assert!((overlay.lines[0].alpha - 0.0).abs() < 1e-4);
    }
}
