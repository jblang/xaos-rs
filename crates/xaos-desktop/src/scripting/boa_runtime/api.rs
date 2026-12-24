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

//! The script API that `types/xaos.d.ts` declares.
//!
//! The older calls that the first tutorials used are still in the parent module. Some old and new
//! calls share a name, see [`add_beside_old`]. Nothing bundled uses the old ones any more.

use super::*;
use boa_engine::object::FunctionObjectBuilder;
use boa_engine::JsObject;

type Args<'a> = &'a [JsValue];

/// Adds the calls to the `xaos` and `overlay` objects.
pub(super) fn register(xaos: &JsObject, overlay: &JsObject, ctx: &mut Context) -> JsResult<()> {
    add(xaos, "setScene", 1, set_scene, ctx)?;
    add(xaos, "getScene", 0, get_scene, ctx)?;
    add(xaos, "reset", 0, reset, ctx)?;
    add(xaos, "selectFormula", 1, select_formula, ctx)?;
    add(xaos, "setView", 1, set_view, ctx)?;
    add(xaos, "setJulia", 1, |a, c| set_section("julia", a, c), ctx)?;
    add(xaos, "setPlane", 1, |a, c| set_section("plane", a, c), ctx)?;
    add(
        xaos,
        "setRotation",
        1,
        |a, c| set_section("rotation", a, c),
        ctx,
    )?;
    add(
        xaos,
        "setCalculation",
        1,
        |a, c| set_section("calculation", a, c),
        ctx,
    )?;
    add(
        xaos,
        "setFilters",
        1,
        |a, c| set_section("filters", a, c),
        ctx,
    )?;
    add_beside_old(
        xaos,
        "setZ0Offset",
        |args, _| Ok(args.get_or_undefined(0).is_number()),
        |a, c| set_section("z0Offset", a, c),
        ctx,
    )?;
    add_beside_old(
        xaos,
        "setColoring",
        |args, ctx| {
            has_any(
                args,
                &["out", "in", "outTrueColor", "inTrueColor", "deShading"],
                ctx,
            )
        },
        |a, c| set_section("coloring", a, c),
        ctx,
    )?;
    add_beside_old(
        xaos,
        "setPalette",
        |args, ctx| {
            let numbered = match args.get_or_undefined(0).as_object() {
                Some(palette) => palette.get(js_string!("preset"), ctx)?.is_number(),
                None => false,
            };
            Ok(numbered || has_any(args, &["algo", "seed", "cycleEnabled"], ctx)?)
        },
        |a, c| set_section("palette", a, c),
        ctx,
    )?;
    add(xaos, "setJuliaPreview", 1, set_julia_preview, ctx)?;
    add(xaos, "morphView", 2, morph_view, ctx)?;
    add(xaos, "morphJulia", 2, morph_julia, ctx)?;
    add(xaos, "morphRotation", 2, morph_rotation, ctx)?;
    add(xaos, "morphAngle", 2, morph_rotation, ctx)?;
    add(xaos, "startZoom", 1, start_zoom, ctx)?;
    add(xaos, "stopZoom", 0, stop_zoom, ctx)?;

    add(overlay, "showCaption", 2, show_caption, ctx)?;
    add(overlay, "setCaption", 2, set_caption, ctx)?;
    add(overlay, "readingTime", 2, reading_time, ctx)?;
    add_beside_old(
        overlay,
        "addLine",
        |a, c| has_any(a, OLD_LINE_KEYS, c),
        add_line,
        ctx,
    )?;
    add(overlay, "clear", 0, clear_overlay, ctx)?;
    add(overlay, "hideFractal", 0, |_, _| hide_fractal(true), ctx)?;
    add(overlay, "showFractal", 0, |_, _| hide_fractal(false), ctx)?;
    add_beside_old(
        overlay,
        "notify",
        |args, _| Ok(args.get_or_undefined(1).is_number()),
        notify,
        ctx,
    )?;

    let play_tutorial = NativeFunction::from_copy_closure(|_this, args, ctx| play_tutorial(args, ctx));
    ctx.register_global_builtin_callable(js_string!("playTutorial"), 1, play_tutorial)
}

fn add(
    object: &JsObject,
    name: &'static str,
    length: usize,
    call: fn(Args, &mut Context) -> JsResult<JsValue>,
    ctx: &mut Context,
) -> JsResult<()> {
    let function = NativeFunction::from_copy_closure(move |_this, args, ctx| call(args, ctx));
    let function = FunctionObjectBuilder::new(ctx.realm(), function)
        .name(js_string!(name))
        .length(length)
        .build();
    object.create_data_property_or_throw(js_string!(name), function, ctx)?;
    Ok(())
}

/// Adds a call that has the name of an old one. `is_old` tells from the arguments which of them
/// the script means.
fn add_beside_old(
    object: &JsObject,
    name: &'static str,
    is_old: fn(Args, &mut Context) -> JsResult<bool>,
    call: fn(Args, &mut Context) -> JsResult<JsValue>,
    ctx: &mut Context,
) -> JsResult<()> {
    let old = object.get(js_string!(name), ctx)?;
    let Some(old) = old.as_object() else {
        return Err(type_error(format!("{name} has no old version")));
    };
    let function = NativeFunction::from_copy_closure_with_captures(
        move |this, args, old: &JsObject, ctx| {
            if is_old(args, ctx)? {
                old.call(this, args, ctx)
            } else {
                call(args, ctx)
            }
        },
        old.clone(),
    );
    let function = FunctionObjectBuilder::new(ctx.realm(), function)
        .name(js_string!(name))
        .build();
    object.create_data_property_or_throw(js_string!(name), function, ctx)?;
    Ok(())
}

fn has_any(args: Args, keys: &[&str], ctx: &mut Context) -> JsResult<bool> {
    let Some(object) = args.get_or_undefined(0).as_object() else {
        return Ok(false);
    };
    for key in keys {
        if object.has_property(js_string!(*key), ctx)? {
            return Ok(true);
        }
    }
    Ok(false)
}

// ---- Reading arguments ------------------------------------------------------------------

fn type_error(problem: impl Into<String>) -> JsError {
    JsNativeError::typ().with_message(problem.into()).into()
}

/// An object argument whose keys have been checked. `None` stands for an object without keys.
struct Options {
    name: &'static str,
    object: Option<JsObject>,
}

impl Options {
    fn read(
        name: &'static str,
        value: &JsValue,
        known: &[&str],
        ctx: &mut Context,
    ) -> JsResult<Self> {
        if value.is_undefined() {
            return Ok(Self { name, object: None });
        }
        let Some(object) = value.as_object() else {
            return Err(type_error(format!("{name}: must be an object")));
        };
        for key in object.own_property_keys(ctx)? {
            let key = key.to_string();
            if !known.contains(&key.as_str()) {
                return Err(type_error(format!(
                    "Unknown setting '{name}.{key}'. Known here: {}",
                    known.join(", ")
                )));
            }
        }
        Ok(Self {
            name,
            object: Some(object.clone()),
        })
    }

    fn error(&self, key: &str, problem: impl std::fmt::Display) -> JsError {
        type_error(format!("{}.{key}: {problem}", self.name))
    }

    fn get(&self, key: &str, ctx: &mut Context) -> JsResult<Option<JsValue>> {
        let Some(object) = &self.object else {
            return Ok(None);
        };
        let value = object.get(js_string!(key), ctx)?;
        Ok((!value.is_undefined()).then_some(value))
    }

    fn number(&self, key: &str, min: f64, max: f64, ctx: &mut Context) -> JsResult<Option<f64>> {
        let Some(value) = self.get(key, ctx)? else {
            return Ok(None);
        };
        match value.as_number() {
            Some(number) if (min..=max).contains(&number) => Ok(Some(number)),
            _ if max == f64::MAX => {
                Err(self.error(key, format!("must be a number that is at least {min}")))
            }
            _ => Err(self.error(key, format!("must be a number from {min} to {max}"))),
        }
    }

    fn flag(&self, key: &str, ctx: &mut Context) -> JsResult<bool> {
        match self.get(key, ctx)? {
            None => Ok(false),
            Some(value) => value
                .as_boolean()
                .ok_or_else(|| self.error(key, "must be true or false")),
        }
    }

    fn choice<T: Copy>(
        &self,
        key: &str,
        choices: &[(&str, T)],
        ctx: &mut Context,
    ) -> JsResult<Option<T>> {
        let Some(value) = self.get(key, ctx)? else {
            return Ok(None);
        };
        let name = value.as_string().map(|name| name.to_std_string_escaped());
        let found = choices
            .iter()
            .find(|(known, _)| Some(*known) == name.as_deref());
        found.map(|(_, choice)| Some(*choice)).ok_or_else(|| {
            let known: Vec<_> = choices.iter().map(|(known, _)| *known).collect();
            self.error(key, format!("must be one of: {}", known.join(", ")))
        })
    }

    fn color(&self, ctx: &mut Context) -> JsResult<Option<OverlayColor>> {
        let Some(value) = self.get("color", ctx)? else {
            return Ok(None);
        };
        value
            .as_string()
            .map(|text| text.to_std_string_escaped())
            .filter(|text| {
                text.strip_prefix('#').is_some_and(|digits| {
                    digits.len() == 6 && digits.bytes().all(|b| b.is_ascii_hexdigit())
                })
            })
            .map(|text| Some(parse_hex_color(&text)))
            .ok_or_else(|| self.error("color", "must be a color such as \"#ff8000\""))
    }
}

/// Reads `{ re, im }`.
fn complex(name: &'static str, value: &JsValue, ctx: &mut Context) -> JsResult<Complex> {
    let point = Options::read(name, value, &["re", "im"], ctx)?;
    let mut read = |key| {
        let value = point.get(key, ctx)?.unwrap_or_default();
        if !value.is_number() && !value.is_string() {
            return Err(point.error(key, "must be a number, or text that contains one"));
        }
        parse_bigfixed_arg(&value, 4, ctx).map_err(|_| point.error(key, "isn't a finite number"))
    };
    Ok((read("re")?, read("im")?))
}

type Complex = (BigFixed, BigFixed);

const EASINGS: &[(&str, EasingKind)] = &[
    ("linear", EasingKind::Linear),
    ("smooth", EasingKind::SmoothInOut),
    ("cubic", EasingKind::CubicInOut),
    ("expo", EasingKind::ExpoInOut),
    // The old names.
    ("smoothInOut", EasingKind::SmoothInOut),
    ("cubicInOut", EasingKind::CubicInOut),
    ("expoInOut", EasingKind::ExpoInOut),
];

fn morph_options(
    value: &JsValue,
    default_duration: f64,
    ctx: &mut Context,
) -> JsResult<(f64, EasingKind)> {
    let options = Options::read("options", value, &["duration", "easing"], ctx)?;
    let duration = options
        .number("duration", 0.0, f64::MAX, ctx)?
        .unwrap_or(default_duration);
    let easing = match options.get("easing", ctx)? {
        Some(value) if value.is_object() => {
            let ramps = Options::read("options.easing", &value, &["rampIn", "rampOut"], ctx)?;
            let mut ramp = |key| ramps.number(key, 0.0, f64::MAX, ctx);
            EasingKind::ramps(
                ramp("rampIn")?.unwrap_or(0.0),
                ramp("rampOut")?.unwrap_or(0.0),
                duration,
            )
        }
        Some(_) => options
            .choice("easing", EASINGS, ctx)
            .map_err(|_| {
                options.error(
                    "easing",
                    "must be linear, smooth, cubic, expo or { rampIn, rampOut }",
                )
            })?
            .unwrap_or_default(),
        None => EasingKind::default(),
    };
    Ok((duration, easing))
}

/// Starts something that takes time and returns a promise for its end.
fn wait_for(
    name: &str,
    ctx: &mut Context,
    schedule: impl FnOnce(&mut BridgeState) -> JsResult<WaitHandle>,
) -> JsResult<JsValue> {
    if is_repl_bridge()? {
        return rejected_promise(&format!("{name}() is not supported in the REPL"), ctx);
    }
    let (promise, resolvers) = JsPromise::new_pending(ctx);
    with_bridge(|b| {
        let handle = schedule(b)?;
        b.pending_resolvers.insert(handle, resolvers);
        Ok(())
    })?;
    Ok(promise.into())
}

/// Runs a bundled script as part of this one. The promise it returns settles when that script
/// ends, and passes on its errors.
fn play_tutorial(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    if is_repl_bridge()? {
        return rejected_promise("playTutorial() is not supported in the REPL", ctx);
    }
    let path = args.get_or_undefined(0).to_string(ctx)?;
    let path = path.to_std_string_escaped();
    let Some(script) = crate::tutorials::find_script(&path) else {
        return Err(type_error(format!("There is no tutorial \"{path}\"")));
    };
    ctx.eval(Source::from_bytes(as_async_call(script).as_bytes()))
}

fn queue(op: HostOp) -> JsResult<JsValue> {
    with_bridge(|b| {
        b.queued_ops.push(op);
        Ok(JsValue::undefined())
    })
}

// ---- The scene --------------------------------------------------------------------------

/// The current scene with the given settings applied.
fn merged(value: &JsonValue) -> JsResult<SceneFile> {
    with_bridge(|b| SceneFile::from_value_over(value, b.current_state()).map_err(type_error))
}

/// The current scene after a change to one part of the dictionary.
fn merged_section(key: &str, value: &JsValue, ctx: &mut Context) -> JsResult<SceneFile> {
    let value = js_to_json(value, 0, ctx)?
        .ok_or_else(|| type_error(format!("{key}: this call needs a value")))?;
    merged(&JsonValue::Object(vec![(key.to_string(), value)]))
}

fn show(scene: SceneFile) -> JsResult<JsValue> {
    with_bridge(|b| {
        b.set_scene(scene);
        Ok(JsValue::undefined())
    })
}

fn set_scene(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let value = js_to_json(args.get_or_undefined(0), 0, ctx)?.unwrap_or(JsonValue::Null);
    show(merged(&value)?)
}

fn set_section(key: &str, args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    show(merged_section(key, args.get_or_undefined(0), ctx)?)
}

fn get_scene(_args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let state = with_bridge(|b| Ok(b.current_state().clone()))?;
    let scene = SceneFile::from_session_state(state, SceneMeta::default());
    json_to_js(&scene.to_value(), ctx)
}

fn reset(_args: Args, _ctx: &mut Context) -> JsResult<JsValue> {
    let navigation = with_bridge(|b| {
        b.clock.halt_zoom();
        Ok(b.current_state().navigation)
    })?;
    let state = SessionState {
        navigation,
        ..SessionState::default()
    };
    show(SceneFile::from_session_state(state, SceneMeta::default()))
}

fn select_formula(args: Args, _ctx: &mut Context) -> JsResult<JsValue> {
    let value = args.get_or_undefined(0);
    if value.is_object() {
        return Err(type_error(
            "formula: this version supports only built-in formulas",
        ));
    }
    let name = value
        .as_string()
        .ok_or_else(|| type_error("formula: must be the name of a formula"))?
        .to_std_string_escaped();
    let formula = FormulaId::from_shortname(&name)
        .ok_or_else(|| type_error(format!("formula: unknown formula '{name}'")))?;
    let state = with_bridge(|b| Ok(b.current_state().clone()))?;
    let mut session = SessionController::with_state(state);
    session.set_formula(formula);
    session.set_bailout_radius_sq(formula.meta().default_bailout_sq);
    show(SceneFile::from_session_state(
        session.snapshot(),
        SceneMeta::default(),
    ))
}

fn set_view(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let options = Options::read("options", args.get_or_undefined(1), &["smooth"], ctx)?;
    let smooth = options.flag("smooth", ctx)?;
    let scene = merged_section("view", args.get_or_undefined(0), ctx)?;
    if !smooth {
        return show(scene);
    }
    let view = scene.state.viewport;
    with_bridge(|b| {
        b.cached_viewport = view.clone();
        b.queued_ops.push(HostOp::SetViewSmooth {
            cx: view.center_x,
            cy: view.center_y,
            span_x: view.span_x,
            span_y: view.span_y,
        });
        Ok(JsValue::undefined())
    })
}

fn set_julia_preview(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let value = args.get_or_undefined(0);
    let seed = if value.is_null() {
        None
    } else {
        Some(complex("seed", value, ctx)?)
    };
    with_bridge(|b| {
        if b.cached_is_julia {
            return Err(type_error(
                "setJuliaPreview needs the ordinary fractal. Call setJulia(null) first",
            ));
        }
        b.cached_julia_seed = seed.clone();
        b.queued_ops.push(HostOp::SetJuliaPreview(seed));
        Ok(JsValue::undefined())
    })
}

// ---- Movement ---------------------------------------------------------------------------

fn morph_view(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let (duration, easing) = morph_options(args.get_or_undefined(1), 2.0, ctx)?;
    let end = merged_section("view", args.get_or_undefined(0), ctx)?
        .state
        .viewport;
    wait_for("morphView", ctx, |b| {
        let start = std::mem::replace(&mut b.cached_viewport, end.clone());
        Ok(b.clock.schedule_view_morph(
            &start,
            end.center_x,
            end.center_y,
            end.span_x,
            end.span_y,
            duration,
            easing,
        ))
    })
}

fn morph_julia(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let (duration, easing) = morph_options(args.get_or_undefined(1), 2.0, ctx)?;
    let end = complex("seed", args.get_or_undefined(0), ctx)?;
    wait_for("morphJulia", ctx, |b| {
        let start = b.cached_julia_seed.replace(end.clone()).ok_or_else(|| {
            b.cached_julia_seed = None;
            type_error("morphJulia needs a seed to start from. Call setJulia or setJuliaPreview")
        })?;
        Ok(b.clock
            .schedule_julia_morph(start.0, start.1, end.0, end.1, duration, easing))
    })
}

fn morph_rotation(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let (duration, easing) = morph_options(args.get_or_undefined(1), 1.5, ctx)?;
    let angle = args
        .get_or_undefined(0)
        .as_number()
        .filter(|angle| angle.is_finite())
        .ok_or_else(|| type_error("morphRotation: the angle must be a finite number"))?;
    wait_for("morphRotation", ctx, |b| {
        let end = angle.to_radians();
        let start = std::mem::replace(&mut b.cached_angle_rad, end);
        Ok(b.clock.schedule_angle_morph(start, end, duration, easing))
    })
}

fn start_zoom(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let keys = ["toward", "direction", "speed"];
    let options = Options::read("options", args.get_or_undefined(0), &keys, ctx)?;
    let toward = options
        .get("toward", ctx)?
        .map(|point| complex("options.toward", &point, ctx))
        .transpose()?;
    let direction = options
        .choice("direction", &[("in", 1.0), ("out", -1.0)], ctx)?
        .unwrap_or(1.0);
    let speed = options.number("speed", 0.05, 16.0, ctx)?.unwrap_or(1.0);
    if is_repl_bridge()? {
        return Err(type_error("startZoom() is not supported in the REPL"));
    }
    with_bridge(|b| {
        b.clock.start_zoom(direction * speed, toward);
        Ok(JsValue::undefined())
    })
}

fn stop_zoom(_args: Args, _ctx: &mut Context) -> JsResult<JsValue> {
    with_bridge(|b| {
        b.clock.stop_zoom();
        Ok(JsValue::undefined())
    })
}

// ---- Text and lines ---------------------------------------------------------------------

const POSITIONS: &[(&str, TextAlignV)] = &[
    ("top", TextAlignV::Top),
    ("center", TextAlignV::Center),
    ("bottom", TextAlignV::Bottom),
];

const ALIGNMENTS: &[(&str, TextAlignH)] = &[
    ("left", TextAlignH::Left),
    ("center", TextAlignH::Center),
    ("right", TextAlignH::Right),
];

fn caption(text: &JsValue, options: &Options, ctx: &mut Context) -> JsResult<TextItem> {
    let text = if text.is_null() {
        String::new()
    } else {
        localized_text(text, ctx)?
    };
    let mut item = TextItem::subtitle(text);
    if let Some(position) = options.choice("position", POSITIONS, ctx)? {
        item.v_align = position;
    }
    if let Some(align) = options.choice("align", ALIGNMENTS, ctx)? {
        item.h_align = align;
    }
    if let Some(color) = options.color(ctx)? {
        item.color = color;
    }
    if let Some(size) = options.number("size", 1.0, 1000.0, ctx)? {
        item.font_size = size as f32;
    }
    if let Some(alpha) = options.number("alpha", 0.0, 1.0, ctx)? {
        item.alpha = alpha as f32;
    }
    Ok(item)
}

/// Text for the reader, in their language if there is a translation.
fn localized_text(value: &JsValue, ctx: &mut Context) -> JsResult<String> {
    if value.is_string() || (value.is_object() && !value.is_callable()) {
        resolve_localized_text(value, ctx)
    } else {
        Err(type_error(
            "The text must be a string or an object such as { en: \"Hello\" }",
        ))
    }
}

/// Counts letters like XaoS: spaces and punctuation don't count, but dashes and full stops make
/// the reader pause. It counts bytes, which gives Chinese more time for each character.
fn seconds_to_read(text: &str, letters_per_second: f64) -> f64 {
    let letters: usize = text
        .bytes()
        .map(|byte| match byte {
            b'-' => 3,
            b'.' => 2,
            _ if byte.is_ascii_whitespace() || byte.is_ascii_punctuation() => 0,
            _ => 1,
        })
        .sum();
    0.5 + letters as f64 / letters_per_second
}

const LETTERS_PER_SECOND: f64 = 15.0;

const CAPTION_KEYS: [&str; 5] = ["position", "align", "color", "size", "alpha"];

fn show_caption(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let mut keys = CAPTION_KEYS.to_vec();
    keys.push("duration");
    let options = Options::read("options", args.get_or_undefined(1), &keys, ctx)?;
    let duration = options.number("duration", 0.0, f64::MAX, ctx)?;
    let item = caption(args.get_or_undefined(0), &options, ctx)?;
    let duration = duration.unwrap_or_else(|| seconds_to_read(&item.text, LETTERS_PER_SECOND));
    wait_for("showCaption", ctx, |b| {
        let handle = b.clock.schedule_sleep(duration);
        let slot = item.v_align;
        let shown = b.show_caption(item);
        b.caption_ends.insert(handle, (slot, shown));
        Ok(handle)
    })
}

fn set_caption(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let options = Options::read("options", args.get_or_undefined(1), &CAPTION_KEYS, ctx)?;
    let item = caption(args.get_or_undefined(0), &options, ctx)?;
    with_bridge(|b| {
        b.show_caption(item);
        Ok(JsValue::undefined())
    })
}

fn reading_time(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let options = Options::read(
        "options",
        args.get_or_undefined(1),
        &["lettersPerSecond"],
        ctx,
    )?;
    let rate = options
        .number("lettersPerSecond", 1.0, 1000.0, ctx)?
        .unwrap_or(LETTERS_PER_SECOND);
    let text = localized_text(args.get_or_undefined(0), ctx)?;
    Ok(JsValue::new(seconds_to_read(&text, rate)))
}

fn clear_overlay(_args: Args, _ctx: &mut Context) -> JsResult<JsValue> {
    with_bridge(|b| {
        b.cached_lines.clear();
        b.caption_ends.clear();
        Ok(())
    })?;
    queue(HostOp::ClearOverlay)
}

fn hide_fractal(hidden: bool) -> JsResult<JsValue> {
    queue(HostOp::HideFractal(hidden))
}

fn notify(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let options = Options::read("options", args.get_or_undefined(1), &["duration"], ctx)?;
    let duration_secs = options.number("duration", 0.1, 60.0, ctx)?.unwrap_or(3.0) as f32;
    let msg = localized_text(args.get_or_undefined(0), ctx)?;
    queue(HostOp::Notify { msg, duration_secs })
}

const OLD_LINE_KEYS: &[&str] = &["mode", "x1", "y1", "x2", "y2"];

fn overlay_point(
    options: &Options,
    key: &str,
    ctx: &mut Context,
) -> JsResult<Option<OverlayPoint>> {
    let Some(value) = options.get(key, ctx)? else {
        return Ok(None);
    };
    let Some(object) = value.as_object() else {
        return Err(options.error(key, "must be { re, im } or { x, y }"));
    };
    if object.has_property(js_string!("re"), ctx)? || object.has_property(js_string!("im"), ctx)? {
        let (re, im) = complex("point", &value, ctx)?;
        return Ok(Some(OverlayPoint::Complex { re, im }));
    }
    let point = Options::read("point", &value, &["x", "y", "space"], ctx)?;
    let mut read = |key| {
        point
            .number(key, -1e6, 1e6, ctx)?
            .ok_or_else(|| point.error(key, "is missing"))
    };
    let (x, y) = (read("x")?, read("y")?);
    let square = point
        .choice("space", &[("screen", false), ("square", true)], ctx)?
        .unwrap_or(false);
    Ok(Some(if square {
        OverlayPoint::Scaled { x, y }
    } else {
        OverlayPoint::Screen { x, y }
    }))
}

fn add_line(args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let keys = ["from", "to", "color", "width", "alpha"];
    let line = Options::read("line", args.get_or_undefined(0), &keys, ctx)?;
    let start = overlay_point(&line, "from", ctx)?;
    let start = start.ok_or_else(|| line.error("from", "is missing"))?;
    let end = overlay_point(&line, "to", ctx)?;
    let end = end.ok_or_else(|| line.error("to", "is missing"))?;
    let color = line
        .color(ctx)?
        .unwrap_or(OverlayColor::rgba(255, 225, 130, 230));
    let width_px = line.number("width", 0.0, 1000.0, ctx)?.unwrap_or(2.0) as f32;
    let alpha = line.number("alpha", 0.0, 1.0, ctx)?.unwrap_or(1.0) as f32;
    let id = with_bridge(|b| {
        let id = b.next_line_id;
        b.next_line_id = id.saturating_add(1);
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
}

/// `line.morphTo`, for lines from either version of `addLine`.
pub(super) fn morph_line(id: u32, args: Args, ctx: &mut Context) -> JsResult<JsValue> {
    let (duration, easing) = morph_options(args.get_or_undefined(1), 1.0, ctx)?;
    let target = args.get_or_undefined(0);
    let (start, end, alpha);
    if has_any(args, OLD_LINE_KEYS, ctx)? {
        let object = target
            .as_object()
            .ok_or_else(|| type_error("morphTo needs an object"))?;
        let points = parse_overlay_points(&object, ctx)?;
        let faded = object.get(js_string!("alpha"), ctx)?;
        alpha = faded.as_number().map(|alpha| alpha.clamp(0.0, 1.0));
        (start, end) = (Some(points.0), Some(points.1));
    } else {
        let line = Options::read("line", target, &["from", "to", "alpha"], ctx)?;
        start = overlay_point(&line, "from", ctx)?;
        end = overlay_point(&line, "to", ctx)?;
        alpha = line.number("alpha", 0.0, 1.0, ctx)?;
    }
    wait_for("morphTo", ctx, |b| {
        let Some(line) = b.cached_lines.get_mut(&id) else {
            // The line has been removed.
            return Ok(b.clock.schedule_sleep(0.0));
        };
        let old = line.clone();
        line.start = start.unwrap_or(line.start.clone());
        line.end = end.unwrap_or(line.end.clone());
        line.alpha = alpha.map_or(line.alpha, |alpha| alpha as f32);
        Ok(b.clock.schedule_line_morph(
            id,
            old.start,
            old.end,
            old.alpha,
            line.start.clone(),
            line.end.clone(),
            line.alpha,
            duration,
            easing,
        ))
    })
}
