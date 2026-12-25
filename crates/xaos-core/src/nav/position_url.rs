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

//! Pure-`std` Position URL encoder and decoder preserving full [`BigFixed`]
//! precision down to `span = 1e-250`.

use crate::bigfixed::BigFixed;
use crate::formula_compiler::FormulaField;
use crate::fractal::{Formula, FractalMode, PlaneTransform};
use crate::palette::{
    InColorMode, InterpolationSpace, OutColorMode, PaletteAlgorithm, TrueColorMode,
    TrueColorPalette,
};
use crate::viewport::Viewport;

use super::{SessionState, MAX_ITERATION_LIMIT};

/// The bailout of a URL that doesn't give one. It was the default of the studio when the first
/// links were made, and has to stay so that they keep their picture.
const URL_BAILOUT_RADIUS_SQ: f64 = 256.0;

/// Default base URL for encoded shareable fractal positions.
pub const DEFAULT_POSITION_URL_BASE: &str = "https://xaos.app/";

/// Percent-encodes a query component per RFC 3986 unreserved characters.
fn percent_encode(input: &str) -> String {
    const HEX: &[u8; 16] = b"0123456789ABCDEF";
    let mut out = String::with_capacity(input.len());
    for &b in input.as_bytes() {
        let unreserved = b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.' | b'~');
        if unreserved {
            out.push(b as char);
        } else {
            out.push('%');
            out.push(HEX[(b >> 4) as usize] as char);
            out.push(HEX[(b & 0x0F) as usize] as char);
        }
    }
    out
}

/// Decodes a percent-encoded query component (also converting `+` to space).
fn percent_decode(input: &str) -> Result<String, String> {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        match bytes[i] {
            b'+' => {
                out.push(b' ');
                i += 1;
            }
            b'%' => {
                if i + 2 >= bytes.len() {
                    return Err("truncated percent escape in URL".to_string());
                }
                let hi = from_hex(bytes[i + 1])
                    .ok_or_else(|| "invalid hex digit in URL escape".to_string())?;
                let lo = from_hex(bytes[i + 2])
                    .ok_or_else(|| "invalid hex digit in URL escape".to_string())?;
                out.push((hi << 4) | lo);
                i += 3;
            }
            b => {
                out.push(b);
                i += 1;
            }
        }
    }
    String::from_utf8(out).map_err(|_| "invalid UTF-8 in URL query".to_string())
}

#[inline]
fn from_hex(b: u8) -> Option<u8> {
    match b {
        b'0'..=b'9' => Some(b - b'0'),
        b'a'..=b'f' => Some(b - b'a' + 10),
        b'A'..=b'F' => Some(b - b'A' + 10),
        _ => None,
    }
}

/// Returns `true` if `input` appears to be a position URL or query string.
pub fn looks_like_position_url(input: &str) -> bool {
    let s = input.trim();
    s.starts_with("http://")
        || s.starts_with("https://")
        || s.starts_with("xaos://")
        || s.starts_with('?')
        || (s.contains("x=") && s.contains("y="))
}

/// Encodes `state` into a shareable position URL using [`DEFAULT_POSITION_URL_BASE`].
pub fn encode_position_url(state: &SessionState) -> String {
    encode_position_url_with_base(DEFAULT_POSITION_URL_BASE, state)
}

/// Encodes `state` into a shareable position URL prefixed with `base`.
pub fn encode_position_url_with_base(base: &str, state: &SessionState) -> String {
    let span_x = state.viewport.span_x;
    let span_y = state.viewport.span_y;
    let min_span = span_x.min(span_y);
    let digits = BigFixed::decimal_digits_for_span(min_span);

    let mut params: Vec<(&str, String)> = Vec::with_capacity(16);
    params.push(("formula", state.formula.meta().shortname.to_string()));
    if let Some(user) = state.formula.as_user() {
        params.push(("expr", user.formula().to_string()));
        params.push(("init", user.initial().to_string()));
    }

    if let FractalMode::Julia { seed_re, seed_im } = &state.mode {
        let jdigits = digits
            .max(seed_re.frac_limbs().max(seed_im.frac_limbs()) * 20)
            .min(385);
        params.push(("mode", "julia".to_string()));
        params.push(("jre", seed_re.to_decimal_string(jdigits)));
        params.push(("jim", seed_im.to_decimal_string(jdigits)));
    }

    params.push(("x", state.viewport.center_x.to_decimal_string(digits)));
    params.push(("y", state.viewport.center_y.to_decimal_string(digits)));
    params.push(("span", format!("{span_x:.16e}")));
    if (span_y - span_x).abs() > span_x * 1e-12 {
        params.push(("spany", format!("{span_y:.16e}")));
    }

    if state.angle_rad.abs() > 1e-9 {
        params.push(("angle", format!("{:.8}", state.angle_rad.to_degrees())));
    }
    if state.plane != PlaneTransform::Mu {
        params.push(("plane", state.plane.id().to_string()));
    }
    if state.z0_offset != (0.0, 0.0) {
        params.push(("z0r", format!("{:.12}", state.z0_offset.0)));
        params.push(("z0i", format!("{:.12}", state.z0_offset.1)));
    }

    if let Some(manual) = state.calculation.manual_max_iterations {
        params.push(("iter", manual.to_string()));
    } else if (state.calculation.iter_multiplier - 1.0).abs() > 1e-6 {
        params.push(("itermul", format!("{:.6}", state.calculation.iter_multiplier)));
    }
    if (state.calculation.bailout_radius_sq - URL_BAILOUT_RADIUS_SQ).abs() > 1e-9 {
        params.push(("bailout", format!("{:.8}", state.calculation.bailout_radius_sq)));
    }
    if !state.calculation.use_periodicity {
        params.push(("peri", "0".to_string()));
    }
    if state.calculation.force_perturbation {
        params.push(("pert", "1".to_string()));
    }

    if let Some(ref custom) = state.palette.custom_spec {
        let stops_enc = custom
            .stops
            .iter()
            .map(|s| format!("{:.4}@{:02x}{:02x}{:02x}", s.pos, s.rgb[0], s.rgb[1], s.rgb[2]))
            .collect::<Vec<_>>()
            .join(",");
        let int_hex = format!(
            "{:02x}{:02x}{:02x}",
            custom.interior_rgb[0], custom.interior_rgb[1], custom.interior_rgb[2]
        );
        params.push((
            "palette",
            format!("custom:{}:{int_hex}:{stops_enc}", custom.lut_size),
        ));
    } else if let Some((seed, algo)) = state.palette.procedural_seed {
        let algo_idx = PaletteAlgorithm::ALL
            .iter()
            .position(|&a| a == algo)
            .unwrap_or(3);
        params.push(("palette", format!("proc:{seed}:{algo_idx}")));
    } else {
        params.push(("palette", state.palette.preset_index.to_string()));
    }
    if state.palette.xaos_c256 {
        params.push(("c256", "1".to_string()));
    }
    if state.palette.cycle_enabled {
        params.push(("cycle", "1".to_string()));
    }
    if (state.palette.cycle_speed - crate::nav::DEFAULT_PALETTE_CYCLE_SPEED).abs() > 1e-4 {
        params.push(("cyclespd", format!("{:.4}", state.palette.cycle_speed)));
    }
    let mut active_filters = Vec::new();
    if state.filters.edge.enabled {
        let mode = match state.filters.edge.mode {
            crate::filters::EdgeMode::Sobel => "edge",
            crate::filters::EdgeMode::Xaos1 => "edge1",
            crate::filters::EdgeMode::Xaos2 => "edge2",
        };
        active_filters.push(format!("{mode}:{:.3}", state.filters.edge.strength));
    }
    if state.filters.emboss.enabled {
        active_filters.push(format!(
            "emboss:{:.2}:{:.3}",
            state.filters.emboss.angle_deg, state.filters.emboss.strength
        ));
    }
    if state.filters.threed.enabled {
        active_filters.push(format!(
            "3d:{:.2}:{:.3}",
            state.filters.threed.elevation_deg, state.filters.threed.height_scale
        ));
    } else if state.filters.stereogram.enabled {
        active_filters.push(format!(
            "sirds:{:.1}:{:.3}",
            state.filters.stereogram.eye_separation_px, state.filters.stereogram.depth_scale
        ));
    }
    if state.filters.starfield.enabled {
        active_filters.push(format!("starfield:{:.4}", state.filters.starfield.density));
    }
    if state.filters.antialias.enabled {
        let mode = match state.filters.antialias.mode {
            crate::filters::AntialiasMode::Adaptive => "adaptive",
            crate::filters::AntialiasMode::Ssaa2x2 => "ssaa2x2",
            crate::filters::AntialiasMode::Ssaa4x4 => "ssaa4x4",
        };
        active_filters.push(format!("aa:{mode}"));
    }
    if state.filters.motion_blur.enabled {
        active_filters.push(format!("blur:{:.3}", state.filters.motion_blur.decay));
    }
    if state.filters.dynamic_res.enabled {
        active_filters.push(format!("dynres:{}", state.filters.dynamic_res.max_divisor));
    }
    if !active_filters.is_empty() {
        params.push(("filters", active_filters.join(",")));
    }
    let effective_interp = state
        .palette
        .custom_spec
        .as_ref()
        .map(|c| c.interpolation)
        .unwrap_or(state.palette.interpolation);
    if effective_interp != InterpolationSpace::Srgb {
        params.push(("interp", effective_interp.id().to_string()));
    }
    if state.palette.coloring.out_mode != OutColorMode::Iter {
        params.push(("out", state.palette.coloring.out_mode.shortname().to_string()));
    }
    if state.palette.coloring.in_mode != InColorMode::Zero {
        params.push(("in", state.palette.coloring.in_mode.shortname().to_string()));
    }
    if state.palette.coloring.out_tcolor != TrueColorMode::ReImSinReSqAngle {
        params.push(("outtc", state.palette.coloring.out_tcolor.index().to_string()));
    }
    if state.palette.coloring.in_tcolor != TrueColorMode::ReImSinReSqAngle {
        params.push(("intc", state.palette.coloring.in_tcolor.index().to_string()));
    }
    if state.palette.coloring.de_shading {
        params.push(("de", "1".to_string()));
    }
    if state.palette.phase.abs() > 1e-5 {
        params.push(("phase", format!("{:.4}", state.palette.phase)));
    }

    let query = params
        .into_iter()
        .map(|(k, v)| format!("{k}={}", percent_encode(&v)))
        .collect::<Vec<_>>()
        .join("&");

    let sep = if base.contains('?') { '&' } else { '?' };
    format!("{base}{sep}{query}")
}

/// Extracts the query string portion of a full URL or bare query string.
fn extract_query(input: &str) -> &str {
    let trimmed = input.trim();
    let without_frag = trimmed.split('#').next().unwrap_or(trimmed);
    if let Some((_, q)) = without_frag.split_once('?') {
        q
    } else {
        without_frag
    }
}

/// Reads `formula`, `expr` and `init`. Scenes follow the same rule: a user formula needs its
/// text, a built-in formula takes none, and a missing initial value means `0`.
fn decode_formula(
    name: Option<&str>,
    expression: Option<&str>,
    initial: Option<&str>,
) -> Result<Formula, String> {
    let is_user =
        name.is_some_and(|name| name.trim().eq_ignore_ascii_case(Formula::USER_SHORTNAME));
    if !is_user {
        if let Some(key) = [(expression, "expr"), (initial, "init")]
            .iter()
            .find_map(|(value, key)| value.map(|_| key))
        {
            return Err(format!("'{key}' is only for formula=user"));
        }
        return name.map_or(Ok(Formula::default()), Formula::built_in_named);
    }
    let expression = expression.ok_or("formula=user needs the formula in 'expr'")?;
    Formula::from_text(expression, initial).map_err(|(field, problem)| {
        let key = match field {
            FormulaField::Formula => "expr",
            FormulaField::Initial => "init",
        };
        format!("invalid user formula in '{key}': {problem}")
    })
}

/// Decodes a position URL or bare query string into a [`SessionState`],
/// preserving arbitrary-precision [`BigFixed`] coordinates down to `1e-250`.
pub fn decode_position_url(input: &str) -> Result<SessionState, String> {
    let query = extract_query(input);
    if query.is_empty() {
        return Err("position URL query string is empty".to_string());
    }

    let mut x_str: Option<String> = None;
    let mut y_str: Option<String> = None;
    let mut span_str: Option<String> = None;
    let mut spany_str: Option<String> = None;
    let mut formula_str: Option<String> = None;
    let mut expr_str: Option<String> = None;
    let mut init_str: Option<String> = None;
    let mut mode_str: Option<String> = None;
    let mut jre_str: Option<String> = None;
    let mut jim_str: Option<String> = None;
    let mut angle_deg: Option<f64> = None;
    let mut plane_str: Option<String> = None;
    let mut z0r: Option<f64> = None;
    let mut z0i: Option<f64> = None;
    let mut manual_iter: Option<u32> = None;
    let mut iter_mul: Option<f64> = None;
    let mut bailout: Option<f64> = None;
    let mut palette_str: Option<String> = None;
    let mut interp_str: Option<String> = None;
    let mut out_str: Option<String> = None;
    let mut in_str: Option<String> = None;
    let mut outtc: Option<usize> = None;
    let mut intc: Option<usize> = None;
    let mut de_flag = false;
    let mut phase: Option<f32> = None;
    let mut peri_flag: Option<bool> = None;
    let mut pert_flag: Option<bool> = None;
    let mut c256_flag = false;
    let mut cycle_flag = false;
    let mut cycle_spd: Option<f32> = None;
    let mut filters_str: Option<String> = None;

    for pair in query.split('&') {
        if pair.is_empty() {
            continue;
        }
        let (raw_k, raw_v) = pair.split_once('=').unwrap_or((pair, ""));
        let k = percent_decode(raw_k)?.to_ascii_lowercase();
        let v = percent_decode(raw_v)?;
        match k.as_str() {
            "x" => x_str = Some(v),
            "y" => y_str = Some(v),
            "span" => span_str = Some(v),
            "spany" => spany_str = Some(v),
            "formula" => formula_str = Some(v),
            "expr" => expr_str = Some(v),
            "init" => init_str = Some(v),
            "mode" => mode_str = Some(v),
            "jre" => jre_str = Some(v),
            "jim" => jim_str = Some(v),
            "angle" => {
                angle_deg = Some(
                    v.parse::<f64>()
                        .map_err(|_| format!("invalid angle '{v}'"))?,
                );
            }
            "plane" => plane_str = Some(v),
            "z0r" => {
                z0r = Some(v.parse::<f64>().map_err(|_| format!("invalid z0r '{v}'"))?);
            }
            "z0i" => {
                z0i = Some(v.parse::<f64>().map_err(|_| format!("invalid z0i '{v}'"))?);
            }
            "iter" => {
                manual_iter = Some(
                    v.parse::<u32>()
                        .map_err(|_| format!("invalid iter '{v}'"))?,
                );
            }
            "itermul" => {
                iter_mul = Some(
                    v.parse::<f64>()
                        .map_err(|_| format!("invalid itermul '{v}'"))?,
                );
            }
            "bailout" => {
                bailout = Some(
                    v.parse::<f64>()
                        .map_err(|_| format!("invalid bailout '{v}'"))?,
                );
            }
            "palette" => palette_str = Some(v),
            "interp" => interp_str = Some(v),
            "out" => out_str = Some(v),
            "in" => in_str = Some(v),
            "outtc" => {
                outtc = Some(
                    v.parse::<usize>()
                        .map_err(|_| format!("invalid outtc '{v}'"))?,
                );
            }
            "intc" => {
                intc = Some(
                    v.parse::<usize>()
                        .map_err(|_| format!("invalid intc '{v}'"))?,
                );
            }
            "de" => {
                de_flag = matches!(v.as_str(), "1" | "true" | "yes" | "on");
            }
            "phase" => {
                phase = Some(
                    v.parse::<f32>()
                        .map_err(|_| format!("invalid phase '{v}'"))?,
                );
            }
            "peri" => {
                peri_flag = Some(!matches!(v.as_str(), "0" | "false" | "no" | "off"));
            }
            "pert" => {
                pert_flag = Some(matches!(v.as_str(), "1" | "true" | "yes" | "on"));
            }
            "c256" => {
                c256_flag = matches!(v.as_str(), "1" | "true" | "yes" | "on");
            }
            "cycle" => {
                cycle_flag = matches!(v.as_str(), "1" | "true" | "yes" | "on");
            }
            "cyclespd" => {
                cycle_spd = v.parse::<f32>().ok().filter(|f| f.is_finite());
            }
            "filters" => {
                filters_str = Some(v);
            }
            _ => {
                // Unknown keys are ignored for forward compatibility.
            }
        }
    }

    let x_s = x_str.ok_or_else(|| "missing required 'x' parameter".to_string())?;
    let y_s = y_str.ok_or_else(|| "missing required 'y' parameter".to_string())?;
    let span_s = span_str.ok_or_else(|| "missing required 'span' parameter".to_string())?;

    let raw_span: f64 = span_s
        .parse()
        .map_err(|_| format!("invalid span '{span_s}'"))?;
    if !(raw_span.is_finite() && raw_span > 0.0) {
        return Err(format!("span must be positive and finite, got '{span_s}'"));
    }
    let span_x = raw_span.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN);
    let span_y = if let Some(sy_s) = spany_str {
        let sy: f64 = sy_s
            .parse()
            .map_err(|_| format!("invalid spany '{sy_s}'"))?;
        if !(sy.is_finite() && sy > 0.0) {
            return Err(format!("spany must be positive and finite, got '{sy_s}'"));
        }
        sy.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN)
    } else {
        span_x
    };

    let min_span = span_x.min(span_y);
    let frac = BigFixed::required_frac_limbs_for_decimal(&x_s)
        .max(BigFixed::required_frac_limbs_for_decimal(&y_s))
        .max(BigFixed::required_frac_limbs(min_span));
    let center_x = BigFixed::from_decimal_str(&x_s, frac)?;
    let center_y = BigFixed::from_decimal_str(&y_s, frac)?;

    let mut state = SessionState {
        viewport: Viewport {
            center_x,
            center_y,
            span_x,
            span_y,
        },
        ..SessionState::default()
    };

    state.formula = decode_formula(
        formula_str.as_deref(),
        expr_str.as_deref(),
        init_str.as_deref(),
    )?;

    if let Some(ms) = mode_str {
        if ms.eq_ignore_ascii_case("julia") {
            let re_s = jre_str.ok_or_else(|| "julia mode missing 'jre'".to_string())?;
            let im_s = jim_str.ok_or_else(|| "julia mode missing 'jim'".to_string())?;
            let jfrac = BigFixed::required_frac_limbs_for_decimal(&re_s)
                .max(BigFixed::required_frac_limbs_for_decimal(&im_s))
                .max(2);
            state.mode = FractalMode::Julia {
                seed_re: BigFixed::from_decimal_str(&re_s, jfrac)?,
                seed_im: BigFixed::from_decimal_str(&im_s, jfrac)?,
            };
        }
    }

    if let Some(ps) = plane_str {
        state.plane = PlaneTransform::from_id(&ps)
            .ok_or_else(|| format!("unknown plane '{ps}'"))?;
    }

    if let Some(deg) = angle_deg {
        if deg.is_finite() {
            let rad = deg.to_radians();
            let wrapped = rad.rem_euclid(core::f64::consts::TAU);
            state.angle_rad = rad;
            state.filters.rotate.angle_rad = rad;
            if wrapped > 1e-9 && (core::f64::consts::TAU - wrapped) > 1e-9 {
                state.filters.rotate.enabled = true;
                state.filters.rotate.mode = crate::filters::RotateMode::ExactAnalytic;
            }
        }
    }

    if z0r.is_some() || z0i.is_some() {
        let r = z0r.unwrap_or(0.0);
        let im = z0i.unwrap_or(0.0);
        if r.is_finite() && im.is_finite() {
            state.z0_offset = (r.clamp(-10.0, 10.0), im.clamp(-10.0, 10.0));
        }
    }

    if let Some(mi) = manual_iter {
        state.calculation.manual_max_iterations = Some(mi.clamp(1, MAX_ITERATION_LIMIT));
    } else if let Some(im) = iter_mul {
        if im.is_finite() && im > 0.0 {
            state.calculation.iter_multiplier = im.clamp(0.25, 8.0);
        }
    }
    state.calculation.bailout_radius_sq = bailout
        .filter(|b| b.is_finite() && *b >= 0.0)
        .unwrap_or(URL_BAILOUT_RADIUS_SQ);

    let preset_count = TrueColorPalette::presets().len().max(1);
    if let Some(pal) = palette_str {
        if let Some(rest) = pal.strip_prefix("custom:") {
            let mut parts = rest.splitn(3, ':');
            let lut_size = parts
                .next()
                .and_then(|s| s.parse::<usize>().ok())
                .unwrap_or(256)
                .clamp(1, 65_536);
            let int_hex = parts.next().unwrap_or("000000");
            let parse_hex = |h: &str| -> Option<[u8; 3]> {
                if h.len() != 6 {
                    return None;
                }
                Some([
                    u8::from_str_radix(&h[0..2], 16).ok()?,
                    u8::from_str_radix(&h[2..4], 16).ok()?,
                    u8::from_str_radix(&h[4..6], 16).ok()?,
                ])
            };
            let interior_rgb = parse_hex(int_hex).unwrap_or([0, 0, 0]);
            let mut stops = Vec::new();
            if let Some(stops_s) = parts.next() {
                for tok in stops_s.split(',') {
                    if let Some((pos_s, hex)) = tok.split_once('@') {
                        if let (Ok(pos), Some(rgb)) = (pos_s.parse::<f32>(), parse_hex(hex)) {
                            if pos.is_finite() {
                                stops.push(crate::palette::GradientStop {
                                    pos: pos.clamp(0.0, 1.0),
                                    rgb,
                                });
                            }
                        }
                    }
                }
            }
            if !stops.is_empty() {
                state.palette.custom_spec = Some(crate::palette::PaletteSpec {
                    name: "Custom".to_string(),
                    interior_rgb,
                    stops,
                    lut_size,
                    interpolation: InterpolationSpace::Srgb,
                });
            }
        } else if let Some(rest) = pal.strip_prefix("proc:") {
            let mut parts = rest.split(':');
            let seed = parts
                .next()
                .ok_or_else(|| "missing procedural palette seed".to_string())?
                .parse::<u32>()
                .map_err(|_| "invalid procedural palette seed".to_string())?;
            let algo_idx = parts
                .next()
                .and_then(|s| s.parse::<usize>().ok())
                .unwrap_or(3);
            let algo = PaletteAlgorithm::ALL
                .get(algo_idx)
                .copied()
                .unwrap_or(PaletteAlgorithm::OklchHarmonic);
            state.palette.procedural_seed = Some((seed, algo));
        } else if let Ok(idx) = pal.parse::<usize>() {
            state.palette.preset_index = idx % preset_count;
        }
    }

    if let Some(is) = interp_str {
        if let Some(space) = InterpolationSpace::from_id(&is) {
            state.palette.interpolation = space;
            if let Some(custom) = state.palette.custom_spec.as_mut() {
                custom.interpolation = space;
            }
        }
    }
    if let Some(os) = out_str {
        if let Some(mode) = OutColorMode::from_shortname(&os) {
            state.palette.coloring.out_mode = mode;
            state.palette.smooth_coloring = mode == OutColorMode::Smooth;
        }
    }
    if let Some(ins) = in_str {
        if let Some(mode) = InColorMode::from_shortname(&ins) {
            state.palette.coloring.in_mode = mode;
        }
    }
    if let Some(idx) = outtc {
        if let Some(m) = TrueColorMode::from_index(idx) {
            state.palette.coloring.out_tcolor = m;
        }
    }
    if let Some(idx) = intc {
        if let Some(m) = TrueColorMode::from_index(idx) {
            state.palette.coloring.in_tcolor = m;
        }
    }
    state.palette.coloring.de_shading = de_flag;
    if let Some(p) = peri_flag {
        state.calculation.use_periodicity = p;
    }
    if let Some(p) = pert_flag {
        state.calculation.force_perturbation = p;
    }
    state.palette.xaos_c256 = c256_flag;
    state.palette.cycle_enabled = cycle_flag;
    if let Some(cs) = cycle_spd {
        state.palette.cycle_speed = cs.clamp(-240.0, 240.0);
    }
    if let Some(fs) = filters_str {
        for tok in fs.split(',') {
            let mut parts = tok.split(':');
            let Some(name) = parts.next() else {
                continue;
            };
            match name {
                "edge" => {
                    state.filters.edge.enabled = true;
                    state.filters.edge.mode = crate::filters::EdgeMode::Sobel;
                    if let Some(s) = parts.next().and_then(|v| v.parse::<f32>().ok()) {
                        state.filters.edge.strength = s;
                    }
                }
                "edge1" => {
                    state.filters.edge.enabled = true;
                    state.filters.edge.mode = crate::filters::EdgeMode::Xaos1;
                    if let Some(s) = parts.next().and_then(|v| v.parse::<f32>().ok()) {
                        state.filters.edge.strength = s;
                    }
                }
                "edge2" => {
                    state.filters.edge.enabled = true;
                    state.filters.edge.mode = crate::filters::EdgeMode::Xaos2;
                    if let Some(s) = parts.next().and_then(|v| v.parse::<f32>().ok()) {
                        state.filters.edge.strength = s;
                    }
                }
                "emboss" => {
                    state.filters.emboss.enabled = true;
                    if let Some(a) = parts.next().and_then(|v| v.parse::<f32>().ok()) {
                        state.filters.emboss.angle_deg = a;
                    }
                    if let Some(s) = parts.next().and_then(|v| v.parse::<f32>().ok()) {
                        state.filters.emboss.strength = s;
                    }
                }
                "3d" => {
                    state.filters.set_threed_enabled(true);
                    if let Some(e) = parts.next().and_then(|v| v.parse::<f32>().ok()) {
                        state.filters.threed.elevation_deg = e;
                    }
                    if let Some(h) = parts.next().and_then(|v| v.parse::<f32>().ok()) {
                        state.filters.threed.height_scale = h;
                    }
                }
                "sirds" => {
                    state.filters.set_stereogram_enabled(true);
                    if let Some(e) = parts.next().and_then(|v| v.parse::<f32>().ok()) {
                        state.filters.stereogram.eye_separation_px = e;
                    }
                    if let Some(d) = parts.next().and_then(|v| v.parse::<f32>().ok()) {
                        state.filters.stereogram.depth_scale = d;
                    }
                }
                "starfield" => {
                    state.filters.starfield.enabled = true;
                    if let Some(d) = parts.next().and_then(|v| v.parse::<f32>().ok()) {
                        state.filters.starfield.density = d;
                    }
                }
                "aa" => {
                    state.filters.antialias.enabled = true;
                    if let Some(m) = parts.next() {
                        state.filters.antialias.mode = match m {
                            "ssaa2x2" => crate::filters::AntialiasMode::Ssaa2x2,
                            "ssaa4x4" => crate::filters::AntialiasMode::Ssaa4x4,
                            _ => crate::filters::AntialiasMode::Adaptive,
                        };
                    }
                }
                "blur" => {
                    state.filters.motion_blur.enabled = true;
                    if let Some(d) = parts.next().and_then(|v| v.parse::<f32>().ok()) {
                        state.filters.motion_blur.decay = d;
                    }
                }
                "dynres" => {
                    state.filters.dynamic_res.enabled = true;
                    if let Some(d) = parts.next().and_then(|v| v.parse::<usize>().ok()) {
                        state.filters.dynamic_res.max_divisor = d.clamp(1, 4);
                    }
                }
                _ => {}
            }
        }
    }
    if let Some(p) = phase {
        if p.is_finite() {
            state.palette.phase = p;
        }
    }

    Ok(state)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::fractal::FormulaId;

    #[test]
    fn position_urls_default_to_discrete_colors_and_preserve_explicit_smooth() {
        let decoded = decode_position_url("https://xaos.app/?x=-0.75&y=0&span=2.5").unwrap();
        assert_eq!(decoded.palette.coloring.out_mode, OutColorMode::Iter);
        assert!(!decoded.palette.smooth_coloring);
        let fresh = SessionState::default();
        assert!(!fresh.palette.smooth_coloring);
        let url = encode_position_url(&fresh);
        assert!(!url.contains("&out="));
        let round_trip = decode_position_url(&url).unwrap();
        assert_eq!(round_trip.palette.coloring, fresh.palette.coloring);
        assert!(!round_trip.palette.smooth_coloring);

        let mut smooth = fresh;
        smooth.palette.coloring.out_mode = OutColorMode::Smooth;
        smooth.palette.smooth_coloring = true;
        let url = encode_position_url(&smooth);
        assert!(url.contains("out=smooth"));
        let round_trip = decode_position_url(&url).unwrap();
        assert_eq!(round_trip.palette.coloring, smooth.palette.coloring);
        assert!(round_trip.palette.smooth_coloring);
    }

    #[test]
    fn links_without_a_bailout_keep_the_one_they_were_made_with() {
        let old = decode_position_url("https://xaos.app/?x=-0.75&y=0&span=2.5").unwrap();
        assert_eq!(old.calculation.bailout_radius_sq, 256.0);
        for bailout in [SessionState::default().calculation.bailout_radius_sq, 256.0] {
            let mut state = SessionState::default();
            state.calculation.bailout_radius_sq = bailout;
            let copy = decode_position_url(&encode_position_url(&state)).unwrap();
            assert_eq!(copy.calculation.bailout_radius_sq, bailout);
        }
    }

    struct SplitMix64(u64);
    impl SplitMix64 {
        fn next_u64(&mut self) -> u64 {
            self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = self.0;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^ (z >> 31)
        }
        fn next_f64(&mut self) -> f64 {
            ((self.next_u64() >> 11) as f64) / ((1u64 << 53) as f64)
        }
    }

    fn random_decimal_coord(rng: &mut SplitMix64, frac_digits: usize) -> String {
        let neg = (rng.next_u64() & 1) == 1;
        let int_digit = (rng.next_u64() % 3) as u8;
        let mut s = String::with_capacity(frac_digits + 4);
        if neg {
            s.push('-');
        }
        s.push((b'0' + int_digit) as char);
        s.push('.');
        for _ in 0..frac_digits {
            let d = (rng.next_u64() % 10) as u8;
            s.push((b'0' + d) as char);
        }
        s
    }

    #[test]
    fn round_trips_explicit_deep_julia_and_coloring_state() {
        let mut orig = SessionState::default();
        let x_s = "-0.743643887037158704752191506114774524109601234567890123456789\
                   012345678901234567890123456789012345678901234567890123456789\
                   012345678901234567890123456789012345678901234567890123456789\
                   012345678901234567890123456789012345678901234567890123456789\
                   0123456789012345678901234567890123456789";
        let y_s = "0.1318259042053119749312456789012345678901234567890123456789\
                   012345678901234567890123456789012345678901234567890123456789\
                   012345678901234567890123456789012345678901234567890123456789\
                   012345678901234567890123456789012345678901234567890123456789\
                   0123456789012345678901234567890123456789";
        let span = 2e-250;
        let frac = BigFixed::required_frac_limbs(span);
        orig.viewport = Viewport {
            center_x: BigFixed::from_decimal_str(x_s, frac).unwrap(),
            center_y: BigFixed::from_decimal_str(y_s, frac).unwrap(),
            span_x: span,
            span_y: span * 0.75,
        };
        orig.formula = FormulaId::Mandel3.into();
        orig.plane = PlaneTransform::InvMu;
        orig.mode = FractalMode::Julia {
            seed_re: BigFixed::from_decimal_str("-0.7512345678901234", 4).unwrap(),
            seed_im: BigFixed::from_decimal_str("0.1123456789012345", 4).unwrap(),
        };
        orig.angle_rad = 37.5_f64.to_radians();
        orig.z0_offset = (0.125, -0.25);
        orig.calculation.manual_max_iterations = Some(4096);
        orig.calculation.bailout_radius_sq = 1024.0;
        orig.palette.procedural_seed = Some((42, PaletteAlgorithm::OklchHarmonic));
        orig.palette.interpolation = InterpolationSpace::Oklch;
        orig.palette.coloring.out_mode = OutColorMode::DistanceEst;
        orig.palette.coloring.in_mode = InColorMode::ZMag;
        orig.palette.coloring.out_tcolor = TrueColorMode::Hsv;
        orig.palette.coloring.in_tcolor = TrueColorMode::Angles;
        orig.palette.coloring.de_shading = true;
        orig.palette.phase = 12.5;

        let url = encode_position_url(&orig);
        assert!(looks_like_position_url(&url));
        let dec = decode_position_url(&format!("{url}&future_param=ignored")).expect("decodes");

        assert_eq!(dec.formula, orig.formula);
        assert_eq!(dec.plane, orig.plane);
        assert!(dec.mode.same_as(&orig.mode) || {
            match (&dec.mode, &orig.mode) {
                (
                    FractalMode::Julia {
                        seed_re: a1,
                        seed_im: b1,
                    },
                    FractalMode::Julia {
                        seed_re: a2,
                        seed_im: b2,
                    },
                ) => a1.sub_to_f64(a2).abs() < 1e-12 && b1.sub_to_f64(b2).abs() < 1e-12,
                _ => false,
            }
        });
        assert!(dec.viewport.center_x.sub_to_f64(&orig.viewport.center_x).abs() <= span * 1e-6);
        assert!(dec.viewport.center_y.sub_to_f64(&orig.viewport.center_y).abs() <= span * 1e-6);
        assert!((dec.viewport.span_x - orig.viewport.span_x).abs() <= span * 1e-12);
        assert!((dec.viewport.span_y - orig.viewport.span_y).abs() <= span * 1e-12);
        assert!((dec.angle_rad - orig.angle_rad).abs() < 1e-6);
        assert_eq!(dec.z0_offset, orig.z0_offset);
        assert_eq!(dec.calculation.manual_max_iterations, Some(4096));
        assert_eq!(dec.calculation.bailout_radius_sq, 1024.0);
        assert_eq!(dec.palette.procedural_seed, Some((42, PaletteAlgorithm::OklchHarmonic)));
        assert_eq!(dec.palette.interpolation, InterpolationSpace::Oklch);
        assert_eq!(dec.palette.coloring, orig.palette.coloring);
        assert!((dec.palette.phase - 12.5).abs() < 1e-3);
    }

    #[test]
    fn property_round_trip_200_cases_down_to_1e_250() {
        let mut rng = SplitMix64(0xCAFE_BABE_1234_5678);
        for case in 0..200 {
            let exp = -((rng.next_u64() % 251) as i32); // 1e0 .. 1e-250
            let span = (1.0 + rng.next_f64() * 8.0) * 10.0_f64.powi(exp);
            let frac_digits = ((-exp).max(0) as usize + 12).min(270);
            let frac = BigFixed::required_frac_limbs(span);

            let cx_s = random_decimal_coord(&mut rng, frac_digits);
            let cy_s = random_decimal_coord(&mut rng, frac_digits);

            let mut orig = SessionState {
                viewport: Viewport {
                    center_x: BigFixed::from_decimal_str(&cx_s, frac).unwrap(),
                    center_y: BigFixed::from_decimal_str(&cy_s, frac).unwrap(),
                    span_x: span,
                    span_y: span,
                },
                formula: FormulaId::ALL[(rng.next_u64() as usize) % FormulaId::ALL.len()].into(),
                plane: PlaneTransform::ALL[(rng.next_u64() as usize) % PlaneTransform::ALL.len()],
                angle_rad: ((rng.next_f64() * 360.0) - 180.0).to_radians(),
                ..SessionState::default()
            };
            orig.palette.coloring.out_mode =
                OutColorMode::ALL[(rng.next_u64() as usize) % OutColorMode::ALL.len()];
            orig.palette.coloring.in_mode =
                InColorMode::ALL[(rng.next_u64() as usize) % InColorMode::ALL.len()];
            if (case & 3) == 0 {
                orig.mode = FractalMode::Julia {
                    seed_re: BigFixed::from_f64((rng.next_f64() * 2.0) - 1.0, 2),
                    seed_im: BigFixed::from_f64((rng.next_f64() * 2.0) - 1.0, 2),
                };
            }

            let url = encode_position_url(&orig);
            let dec = decode_position_url(&url)
                .unwrap_or_else(|e| panic!("case {case} (exp={exp}) failed to decode: {e}"));

            let dx = dec.viewport.center_x.sub_to_f64(&orig.viewport.center_x).abs();
            let dy = dec.viewport.center_y.sub_to_f64(&orig.viewport.center_y).abs();
            assert!(
                dx <= span * 1e-6,
                "case {case} (exp={exp}) x mismatch: {dx:e} > {:e}",
                span * 1e-6
            );
            assert!(
                dy <= span * 1e-6,
                "case {case} (exp={exp}) y mismatch: {dy:e} > {:e}",
                span * 1e-6
            );
            assert!((dec.viewport.span_x - orig.viewport.span_x).abs() <= span * 1e-12);
            assert_eq!(dec.formula, orig.formula);
            assert_eq!(dec.plane, orig.plane);
            assert_eq!(dec.palette.coloring, orig.palette.coloring);
            assert!((dec.angle_rad - orig.angle_rad).abs() < 1e-5);
        }
    }

    #[test]
    fn decode_rejects_missing_coords_and_invalid_span() {
        assert!(decode_position_url("").is_err());
        assert!(decode_position_url("https://xaos.app/?x=0.5&span=2.0").is_err());
        assert!(decode_position_url("https://xaos.app/?x=0.5&y=0.0&span=-1.0").is_err());
    }

    #[test]
    fn pass2_phase3_url_round_trips_custom_palette_filters_peri_cycle_and_deep_julia() {
        use crate::palette::{GradientStop, PaletteSpec};

        let mut st = SessionState::default();
        let deep_re = "-0.7436438870371587047521915061147745241896123456789012345678901234567890123456789012345678901234567890123456789012345678901234";
        let frac = BigFixed::required_frac_limbs_for_decimal(deep_re);
        st.mode = FractalMode::Julia {
            seed_re: BigFixed::from_decimal_str(deep_re, frac).unwrap(),
            seed_im: BigFixed::from_f64(0.1, frac),
        };
        st.calculation.use_periodicity = false;
        st.calculation.force_perturbation = true;
        st.palette.xaos_c256 = true;
        st.palette.cycle_enabled = true;
        st.palette.cycle_speed = 42.5;
        st.palette.custom_spec = Some(PaletteSpec {
            name: "Custom".to_string(),
            interior_rgb: [12, 34, 56],
            stops: vec![
                GradientStop { pos: 0.0, rgb: [255, 0, 128] },
                GradientStop { pos: 1.0, rgb: [0, 255, 64] },
            ],
            lut_size: 200,
            interpolation: InterpolationSpace::Oklch,
        });
        st.filters.edge.enabled = true;
        st.filters.edge.mode = crate::filters::EdgeMode::Xaos2;
        st.filters.emboss.enabled = true;
        st.filters.antialias.enabled = true;
        st.filters.antialias.mode = crate::filters::AntialiasMode::Ssaa2x2;

        let url = encode_position_url(&st);
        let dec = decode_position_url(&url).expect("decodes full URL");
        assert!(!dec.calculation.use_periodicity);
        assert!(dec.calculation.force_perturbation);
        assert!(dec.palette.xaos_c256);
        assert!(dec.palette.cycle_enabled);
        assert!((dec.palette.cycle_speed - 42.5).abs() < 1e-3);
        assert_eq!(dec.palette.custom_spec, st.palette.custom_spec);
        assert!(dec.filters.edge.enabled);
        assert_eq!(dec.filters.edge.mode, crate::filters::EdgeMode::Xaos2);
        assert!(dec.filters.emboss.enabled);
        assert!(dec.filters.antialias.enabled);
        assert_eq!(dec.filters.antialias.mode, crate::filters::AntialiasMode::Ssaa2x2);
    }
}
