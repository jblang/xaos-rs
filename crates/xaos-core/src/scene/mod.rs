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

//! Versioned JSON position/scene files (`.xaos.json`) storing lossless
//! [`BigFixed`] coordinates as exact decimal strings down to `span = 1e-250`.

pub mod json;

pub use json::JsonValue;

use std::fs;
use std::path::Path;

use crate::bigfixed::BigFixed;
use crate::filters::{AntialiasMode, EdgeMode, FilterConfig, FilterId, RotateMode};
use crate::fractal::{Formula, FractalMode, PlaneTransform};
use crate::nav::SessionState;
use crate::palette::{
    InColorMode, InterpolationSpace, OutColorMode, PaletteAlgorithm, TrueColorMode,
    TrueColorPalette,
};
use crate::viewport::Viewport;

/// Current `.xaos.json` scene schema version.
pub const SCENE_SCHEMA_VERSION: u32 = 1;

/// Optional descriptive metadata stored inside a [`SceneFile`].
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct SceneMeta {
    pub title: Option<String>,
    pub author: Option<String>,
    pub description: Option<String>,
}

/// Complete versioned JSON scene snapshot wrapping [`SessionState`].
#[derive(Clone, Debug)]
pub struct SceneFile {
    pub schema_version: u32,
    pub meta: SceneMeta,
    pub state: SessionState,
}

impl SceneFile {
    pub fn from_session_state(state: SessionState, meta: SceneMeta) -> Self {
        Self {
            schema_version: SCENE_SCHEMA_VERSION,
            meta,
            state,
        }
    }

    /// Encodes this scene as pretty-printed `.xaos.json` preserving full `BigFixed` precision.
    pub fn to_json(&self) -> String {
        let s = &self.state;
        let min_span = s.viewport.span_x.min(s.viewport.span_y);
        let digits = BigFixed::decimal_digits_for_span(min_span);

        let mut meta_entries = Vec::new();
        if let Some(ref title) = self.meta.title {
            meta_entries.push(("title".to_string(), JsonValue::String(title.clone())));
        }
        if let Some(ref author) = self.meta.author {
            meta_entries.push(("author".to_string(), JsonValue::String(author.clone())));
        }
        if let Some(ref desc) = self.meta.description {
            meta_entries.push(("description".to_string(), JsonValue::String(desc.clone())));
        }

        let mut formula_entries = vec![
            (
                "id".to_string(),
                JsonValue::String(s.formula.meta().shortname.to_string()),
            ),
            (
                "mode".to_string(),
                JsonValue::String(
                    if s.mode.is_julia() {
                        "julia"
                    } else {
                        "parameter"
                    }
                    .to_string(),
                ),
            ),
        ];
        if let Some(user) = s.formula.as_user() {
            for (key, text) in [("expression", user.formula()), ("initial", user.initial())] {
                formula_entries.push((key.to_string(), JsonValue::String(text.to_string())));
            }
        }
        if let FractalMode::Julia { seed_re, seed_im } = &s.mode {
            let jdigits = digits
                .max(seed_re.frac_limbs().max(seed_im.frac_limbs()) * 20)
                .min(385);
            formula_entries.push((
                "julia_seed".to_string(),
                JsonValue::Array(vec![
                    JsonValue::String(seed_re.to_decimal_string(jdigits)),
                    JsonValue::String(seed_im.to_decimal_string(jdigits)),
                ]),
            ));
        }
        formula_entries.push((
            "plane".to_string(),
            JsonValue::String(s.plane.id().to_string()),
        ));
        formula_entries.push((
            "z0_offset".to_string(),
            JsonValue::Array(vec![
                JsonValue::Number(s.z0_offset.0),
                JsonValue::Number(s.z0_offset.1),
            ]),
        ));

        let mut view_entries = vec![
            (
                "x".to_string(),
                JsonValue::String(s.viewport.center_x.to_decimal_string(digits)),
            ),
            (
                "y".to_string(),
                JsonValue::String(s.viewport.center_y.to_decimal_string(digits)),
            ),
            ("span".to_string(), JsonValue::Number(s.viewport.span_x)),
        ];
        if (s.viewport.span_y - s.viewport.span_x).abs() > s.viewport.span_x * 1e-12 {
            view_entries.push(("span_y".to_string(), JsonValue::Number(s.viewport.span_y)));
        }
        view_entries.push((
            "angle".to_string(),
            JsonValue::Number(s.angle_rad.to_degrees()),
        ));

        let mut calc_entries = Vec::new();
        let default_calc = crate::nav::CalculationSettings::default();
        if s.calculation.base_min_iterations != default_calc.base_min_iterations {
            calc_entries.push((
                "base_min_iterations".to_string(),
                JsonValue::Number(s.calculation.base_min_iterations as f64),
            ));
        }
        if s.calculation.max_iterations_cap != default_calc.max_iterations_cap {
            calc_entries.push((
                "max_iterations_cap".to_string(),
                JsonValue::Number(s.calculation.max_iterations_cap as f64),
            ));
        }
        if let Some(manual) = s.calculation.manual_max_iterations {
            calc_entries.push((
                "max_iterations".to_string(),
                JsonValue::Number(manual as f64),
            ));
        }
        calc_entries.push((
            "iter_multiplier".to_string(),
            JsonValue::Number(s.calculation.iter_multiplier),
        ));
        calc_entries.push((
            "bailout_sq".to_string(),
            JsonValue::Number(s.calculation.bailout_radius_sq),
        ));
        calc_entries.push((
            "periodicity".to_string(),
            JsonValue::Bool(s.calculation.use_periodicity),
        ));
        calc_entries.push((
            "solid_guess_range".to_string(),
            JsonValue::Number(s.calculation.solid_guess_range as f64),
        ));
        calc_entries.push((
            "adaptive_solid_guess".to_string(),
            JsonValue::Bool(s.calculation.adaptive_solid_guess),
        ));
        calc_entries.push((
            "force_perturbation".to_string(),
            JsonValue::Bool(s.calculation.force_perturbation),
        ));

        let mut pal_entries = vec![(
            "preset".to_string(),
            JsonValue::Number(s.palette.preset_index as f64),
        )];
        if let Some((seed, algo)) = s.palette.procedural_seed {
            pal_entries.push(("procedural_seed".to_string(), JsonValue::Number(seed as f64)));
            pal_entries.push((
                "procedural_algo".to_string(),
                JsonValue::String(algo.id().to_string()),
            ));
        }
        if s.palette.xaos_c256 {
            pal_entries.push(("c256".to_string(), JsonValue::Bool(true)));
        }
        if let Some(ref custom) = s.palette.custom_spec {
            let stops_json = custom
                .stops
                .iter()
                .map(|st| {
                    JsonValue::Object(vec![
                        ("pos".to_string(), JsonValue::Number(st.pos as f64)),
                        (
                            "rgb".to_string(),
                            JsonValue::Array(vec![
                                JsonValue::Number(st.rgb[0] as f64),
                                JsonValue::Number(st.rgb[1] as f64),
                                JsonValue::Number(st.rgb[2] as f64),
                            ]),
                        ),
                    ])
                })
                .collect();
            pal_entries.push((
                "custom_spec".to_string(),
                JsonValue::Object(vec![
                    ("name".to_string(), JsonValue::String(custom.name.clone())),
                    (
                        "interior".to_string(),
                        JsonValue::Array(vec![
                            JsonValue::Number(custom.interior_rgb[0] as f64),
                            JsonValue::Number(custom.interior_rgb[1] as f64),
                            JsonValue::Number(custom.interior_rgb[2] as f64),
                        ]),
                    ),
                    ("lut_size".to_string(), JsonValue::Number(custom.lut_size as f64)),
                    (
                        "interpolation".to_string(),
                        JsonValue::String(custom.interpolation.id().to_string()),
                    ),
                    ("stops".to_string(), JsonValue::Array(stops_json)),
                ]),
            ));
        }
        pal_entries.push((
            "interpolation".to_string(),
            JsonValue::String(s.palette.interpolation.id().to_string()),
        ));
        pal_entries.push(("phase".to_string(), JsonValue::Number(s.palette.phase as f64)));
        pal_entries.push((
            "cycle_enabled".to_string(),
            JsonValue::Bool(s.palette.cycle_enabled),
        ));
        pal_entries.push((
            "cycle_speed".to_string(),
            JsonValue::Number(s.palette.cycle_speed as f64),
        ));

        let coloring_entries = vec![
            (
                "out".to_string(),
                JsonValue::String(s.palette.coloring.out_mode.shortname().to_string()),
            ),
            (
                "in".to_string(),
                JsonValue::String(s.palette.coloring.in_mode.shortname().to_string()),
            ),
            (
                "out_tcolor".to_string(),
                JsonValue::Number(s.palette.coloring.out_tcolor.index() as f64),
            ),
            (
                "in_tcolor".to_string(),
                JsonValue::Number(s.palette.coloring.in_tcolor.index() as f64),
            ),
            (
                "de_shading".to_string(),
                JsonValue::Bool(s.palette.coloring.de_shading),
            ),
            ("palette".to_string(), JsonValue::Object(pal_entries)),
        ];

        let root = JsonValue::Object(vec![
            (
                "schema_version".to_string(),
                JsonValue::Number(self.schema_version as f64),
            ),
            ("meta".to_string(), JsonValue::Object(meta_entries)),
            ("formula".to_string(), JsonValue::Object(formula_entries)),
            ("view".to_string(), JsonValue::Object(view_entries)),
            ("calculation".to_string(), JsonValue::Object(calc_entries)),
            ("coloring".to_string(), JsonValue::Object(coloring_entries)),
            ("filters".to_string(), encode_filters(&s.filters)),
        ]);

        root.to_pretty_string()
    }

    /// Parses a `.xaos.json` string, enforcing `schema_version == 1`.
    pub fn from_json(text: &str) -> Result<Self, String> {
        let root = JsonValue::parse(text)?;
        let version = root
            .get("schema_version")
            .and_then(|v| v.as_u64())
            .ok_or_else(|| "missing or invalid 'schema_version'".to_string())?;
        if version != SCENE_SCHEMA_VERSION as u64 {
            return Err(format!(
                "unsupported scene schema_version {version} (expected {SCENE_SCHEMA_VERSION})"
            ));
        }

        let mut meta = SceneMeta::default();
        if let Some(m) = root.get("meta") {
            meta.title = m.get("title").and_then(|v| v.as_str()).map(str::to_string);
            meta.author = m.get("author").and_then(|v| v.as_str()).map(str::to_string);
            meta.description = m
                .get("description")
                .and_then(|v| v.as_str())
                .map(str::to_string);
        }

        let mut state = SessionState::default();

        // View (required x, y, span).
        let view = root
            .get("view")
            .ok_or_else(|| "missing required 'view' object".to_string())?;
        let x_s = view
            .get("x")
            .and_then(|v| v.as_str())
            .ok_or_else(|| "missing required string 'view.x'".to_string())?;
        let y_s = view
            .get("y")
            .and_then(|v| v.as_str())
            .ok_or_else(|| "missing required string 'view.y'".to_string())?;
        let raw_span = view
            .get("span")
            .and_then(|v| v.as_f64())
            .ok_or_else(|| "missing required numeric 'view.span'".to_string())?;
        if !(raw_span.is_finite() && raw_span > 0.0) {
            return Err(format!("invalid 'view.span': {raw_span}"));
        }
        let span_x = raw_span.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN);
        let span_y = match view.get("span_y").and_then(|v| v.as_f64()) {
            Some(sy) if sy.is_finite() && sy > 0.0 => sy.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN),
            Some(sy) => return Err(format!("invalid 'view.span_y': {sy}")),
            None => span_x,
        };
        let min_span = span_x.min(span_y);
        let frac = BigFixed::required_frac_limbs_for_decimal(x_s)
            .max(BigFixed::required_frac_limbs_for_decimal(y_s))
            .max(BigFixed::required_frac_limbs(min_span));
        state.viewport = Viewport {
            center_x: BigFixed::from_decimal_str(x_s, frac)?,
            center_y: BigFixed::from_decimal_str(y_s, frac)?,
            span_x,
            span_y,
        };
        if let Some(deg) = view.get("angle").and_then(|v| v.as_f64()) {
            if deg.is_finite() {
                state.angle_rad = deg.to_radians();
            }
        }

        // Formula & mode.
        if let Some(f) = root.get("formula") {
            if let Some(id_s) = f.get("id").and_then(|v| v.as_str()) {
                state.formula = Formula::from_stored(
                    id_s,
                    f.get("expression").and_then(|v| v.as_str()),
                    f.get("initial").and_then(|v| v.as_str()),
                )?;
            }
            if let Some(plane_s) = f.get("plane").and_then(|v| v.as_str()) {
                state.plane = PlaneTransform::from_id(plane_s)
                    .ok_or_else(|| format!("unknown plane '{plane_s}'"))?;
            }
            if let Some(mode_s) = f.get("mode").and_then(|v| v.as_str()) {
                if mode_s.eq_ignore_ascii_case("julia") {
                    let seed_arr = f
                        .get("julia_seed")
                        .and_then(|v| v.as_array())
                        .ok_or_else(|| "julia mode missing 'formula.julia_seed'".to_string())?;
                    let re_s = seed_arr
                        .first()
                        .and_then(|v| v.as_str())
                        .ok_or_else(|| "invalid julia_seed[0]".to_string())?;
                    let im_s = seed_arr
                        .get(1)
                        .and_then(|v| v.as_str())
                        .ok_or_else(|| "invalid julia_seed[1]".to_string())?;
                    let jfrac = BigFixed::required_frac_limbs_for_decimal(re_s)
                        .max(BigFixed::required_frac_limbs_for_decimal(im_s))
                        .max(2);
                    state.mode = FractalMode::Julia {
                        seed_re: BigFixed::from_decimal_str(re_s, jfrac)?,
                        seed_im: BigFixed::from_decimal_str(im_s, jfrac)?,
                    };
                }
            }
            if let Some(z0) = f.get("z0_offset").and_then(|v| v.as_array()) {
                if let (Some(re), Some(im)) = (
                    z0.first().and_then(|v| v.as_f64()),
                    z0.get(1).and_then(|v| v.as_f64()),
                ) {
                    state.z0_offset = (re.clamp(-10.0, 10.0), im.clamp(-10.0, 10.0));
                }
            }
        }

        // Calculation (parse min/cap before clamping manual max_iterations).
        if let Some(calc) = root.get("calculation") {
            if let Some(bmin) = calc.get("base_min_iterations").and_then(|v| v.as_u64()) {
                state.calculation.base_min_iterations = (bmin as u32).max(1);
            }
            if let Some(mcap) = calc.get("max_iterations_cap").and_then(|v| v.as_u64()) {
                state.calculation.max_iterations_cap =
                    (mcap as u32).max(state.calculation.base_min_iterations);
            }
            if let Some(mi) = calc.get("max_iterations").and_then(|v| v.as_u64()) {
                state.calculation.manual_max_iterations =
                    Some((mi as u32).clamp(1, state.calculation.max_iterations_cap));
            }
            if let Some(im) = calc.get("iter_multiplier").and_then(|v| v.as_f64()) {
                state.calculation.iter_multiplier = im.clamp(0.25, 8.0);
            }
            if let Some(b) = calc.get("bailout_sq").and_then(|v| v.as_f64()) {
                if b.is_finite() && b >= 0.0 {
                    state.calculation.bailout_radius_sq = b;
                }
            }
            if let Some(p) = calc.get("periodicity").and_then(|v| v.as_bool()) {
                state.calculation.use_periodicity = p;
            }
            if let Some(sg) = calc.get("solid_guess_range").and_then(|v| v.as_u64()) {
                state.calculation.solid_guess_range = (sg as usize).min(8);
            }
            if let Some(asg) = calc.get("adaptive_solid_guess").and_then(|v| v.as_bool()) {
                state.calculation.adaptive_solid_guess = asg;
            }
            if let Some(fp) = calc.get("force_perturbation").and_then(|v| v.as_bool()) {
                state.calculation.force_perturbation = fp;
            }
        }

        // Coloring & palette.
        if let Some(col) = root.get("coloring") {
            if let Some(os) = col.get("out").and_then(|v| v.as_str()) {
                if let Some(m) = OutColorMode::from_shortname(os) {
                    state.palette.coloring.out_mode = m;
                    state.palette.smooth_coloring = m == OutColorMode::Smooth;
                }
            }
            if let Some(ins) = col.get("in").and_then(|v| v.as_str()) {
                if let Some(m) = InColorMode::from_shortname(ins) {
                    state.palette.coloring.in_mode = m;
                }
            }
            if let Some(idx) = col.get("out_tcolor").and_then(|v| v.as_u64()) {
                if let Some(m) = TrueColorMode::from_index(idx as usize) {
                    state.palette.coloring.out_tcolor = m;
                }
            }
            if let Some(idx) = col.get("in_tcolor").and_then(|v| v.as_u64()) {
                if let Some(m) = TrueColorMode::from_index(idx as usize) {
                    state.palette.coloring.in_tcolor = m;
                }
            }
            if let Some(de) = col.get("de_shading").and_then(|v| v.as_bool()) {
                state.palette.coloring.de_shading = de;
            }
            if let Some(pal) = col.get("palette") {
                let preset_count = TrueColorPalette::presets().len().max(1);
                if let Some(idx) = pal.get("preset").and_then(|v| v.as_u64()) {
                    state.palette.preset_index = (idx as usize) % preset_count;
                }
                if let Some(seed) = pal.get("procedural_seed").and_then(|v| v.as_u64()) {
                    let algo_s = pal
                        .get("procedural_algo")
                        .and_then(|v| v.as_str())
                        .unwrap_or("oklch-harmonic");
                    let algo = PaletteAlgorithm::ALL
                        .iter()
                        .copied()
                        .find(|a| a.id().eq_ignore_ascii_case(algo_s))
                        .unwrap_or(PaletteAlgorithm::OklchHarmonic);
                    state.palette.procedural_seed = Some((seed as u32, algo));
                }
                if let Some(c256) = pal.get("c256").and_then(|v| v.as_bool()) {
                    state.palette.xaos_c256 = c256;
                }
                if let Some(cspec) = pal.get("custom_spec") {
                    if let Some(stops_arr) = cspec.get("stops").and_then(|v| v.as_array()) {
                        let mut stops = Vec::with_capacity(stops_arr.len());
                        for st in stops_arr {
                            let pos = st.get("pos").and_then(|v| v.as_f64()).unwrap_or(0.0) as f32;
                            if let Some(rgb_arr) = st.get("rgb").and_then(|v| v.as_array()) {
                                let r = rgb_arr.first().and_then(|v| v.as_u64()).unwrap_or(0).min(255) as u8;
                                let g = rgb_arr.get(1).and_then(|v| v.as_u64()).unwrap_or(0).min(255) as u8;
                                let b = rgb_arr.get(2).and_then(|v| v.as_u64()).unwrap_or(0).min(255) as u8;
                                stops.push(crate::palette::GradientStop { pos, rgb: [r, g, b] });
                            }
                        }
                        if !stops.is_empty() {
                            let name = cspec
                                .get("name")
                                .and_then(|v| v.as_str())
                                .unwrap_or("Custom")
                                .to_string();
                            let interior_rgb = cspec
                                .get("interior")
                                .and_then(|v| v.as_array())
                                .map(|a| {
                                    [
                                        a.first().and_then(|v| v.as_u64()).unwrap_or(0).min(255) as u8,
                                        a.get(1).and_then(|v| v.as_u64()).unwrap_or(0).min(255) as u8,
                                        a.get(2).and_then(|v| v.as_u64()).unwrap_or(0).min(255) as u8,
                                    ]
                                })
                                .unwrap_or([0, 0, 0]);
                            let lut_size = cspec
                                .get("lut_size")
                                .and_then(|v| v.as_u64())
                                .unwrap_or(256)
                                .clamp(1, 65_536) as usize;
                            let interpolation = cspec
                                .get("interpolation")
                                .and_then(|v| v.as_str())
                                .and_then(InterpolationSpace::from_id)
                                .unwrap_or(state.palette.interpolation);
                            state.palette.custom_spec = Some(crate::palette::PaletteSpec {
                                name,
                                interior_rgb,
                                stops,
                                lut_size,
                                interpolation,
                            });
                        }
                    }
                }
                if let Some(interp_s) = pal.get("interpolation").and_then(|v| v.as_str()) {
                    if let Some(sp) = InterpolationSpace::from_id(interp_s) {
                        state.palette.interpolation = sp;
                    }
                }
                if let Some(phase) = pal.get("phase").and_then(|v| v.as_f64()) {
                    state.palette.phase = phase as f32;
                }
                if let Some(ce) = pal.get("cycle_enabled").and_then(|v| v.as_bool()) {
                    state.palette.cycle_enabled = ce;
                }
                if let Some(cs) = pal.get("cycle_speed").and_then(|v| v.as_f64()) {
                    state.palette.cycle_speed = (cs as f32).clamp(-240.0, 240.0);
                }
            }
        }

        // Filters.
        if let Some(filters) = root.get("filters").and_then(|v| v.as_array()) {
            state.filters = decode_filters(filters)?;
        }
        if state.filters.rotate.enabled {
            let norm = state.filters.rotate.angle_rad.rem_euclid(core::f64::consts::TAU);
            let wrapped = if norm > core::f64::consts::PI {
                norm - core::f64::consts::TAU
            } else {
                norm
            };
            state.filters.rotate.angle_rad = wrapped;
            state.angle_rad = wrapped;
        } else if state.angle_rad.is_finite() {
            let wrapped = state.angle_rad.rem_euclid(core::f64::consts::TAU);
            if wrapped > 1e-9 && (core::f64::consts::TAU - wrapped) > 1e-9 {
                state.filters.rotate.enabled = true;
                state.filters.rotate.angle_rad = state.angle_rad;
                state.filters.rotate.mode = RotateMode::ExactAnalytic;
            }
        }

        Ok(Self {
            schema_version: SCENE_SCHEMA_VERSION,
            meta,
            state,
        })
    }
}

fn encode_filters(cfg: &FilterConfig) -> JsonValue {
    let mut list = Vec::new();
    if cfg.edge.enabled {
        let mode = match cfg.edge.mode {
            EdgeMode::Xaos1 => "xaos1",
            EdgeMode::Xaos2 => "xaos2",
            EdgeMode::Sobel => "sobel",
        };
        list.push(JsonValue::Object(vec![
            ("id".to_string(), JsonValue::String("edge".to_string())),
            ("mode".to_string(), JsonValue::String(mode.to_string())),
            ("strength".to_string(), JsonValue::Number(cfg.edge.strength as f64)),
        ]));
    }
    if cfg.emboss.enabled {
        list.push(JsonValue::Object(vec![
            ("id".to_string(), JsonValue::String("emboss".to_string())),
            (
                "angle_deg".to_string(),
                JsonValue::Number(cfg.emboss.angle_deg as f64),
            ),
            (
                "strength".to_string(),
                JsonValue::Number(cfg.emboss.strength as f64),
            ),
        ]));
    }
    if cfg.threed.enabled {
        list.push(JsonValue::Object(vec![
            ("id".to_string(), JsonValue::String("3d".to_string())),
            (
                "height_scale".to_string(),
                JsonValue::Number(cfg.threed.height_scale as f64),
            ),
            (
                "elevation_deg".to_string(),
                JsonValue::Number(cfg.threed.elevation_deg as f64),
            ),
            (
                "light_azimuth_deg".to_string(),
                JsonValue::Number(cfg.threed.light_azimuth_deg as f64),
            ),
            (
                "shininess".to_string(),
                JsonValue::Number(cfg.threed.shininess as f64),
            ),
        ]));
    }
    if cfg.stereogram.enabled {
        list.push(JsonValue::Object(vec![
            ("id".to_string(), JsonValue::String("stereogram".to_string())),
            (
                "eye_separation_px".to_string(),
                JsonValue::Number(cfg.stereogram.eye_separation_px as f64),
            ),
            (
                "depth_scale".to_string(),
                JsonValue::Number(cfg.stereogram.depth_scale as f64),
            ),
            (
                "seed".to_string(),
                JsonValue::Number(cfg.stereogram.seed as f64),
            ),
        ]));
    }
    if cfg.starfield.enabled {
        list.push(JsonValue::Object(vec![
            ("id".to_string(), JsonValue::String("starfield".to_string())),
            (
                "density".to_string(),
                JsonValue::Number(cfg.starfield.density as f64),
            ),
            (
                "seed".to_string(),
                JsonValue::Number(cfg.starfield.seed as f64),
            ),
        ]));
    }
    if cfg.antialias.enabled {
        let mode = match cfg.antialias.mode {
            AntialiasMode::Adaptive => "adaptive",
            AntialiasMode::Ssaa2x2 => "ssaa2x2",
            AntialiasMode::Ssaa4x4 => "ssaa4x4",
        };
        list.push(JsonValue::Object(vec![
            ("id".to_string(), JsonValue::String("antialias".to_string())),
            ("mode".to_string(), JsonValue::String(mode.to_string())),
            (
                "contrast_threshold".to_string(),
                JsonValue::Number(cfg.antialias.contrast_threshold as f64),
            ),
        ]));
    }
    if cfg.motion_blur.enabled {
        list.push(JsonValue::Object(vec![
            ("id".to_string(), JsonValue::String("blur".to_string())),
            (
                "decay".to_string(),
                JsonValue::Number(cfg.motion_blur.decay as f64),
            ),
        ]));
    }
    if cfg.rotate.enabled {
        let mode = match cfg.rotate.mode {
            RotateMode::FastBilinear => "bilinear",
            RotateMode::FastBicubic => "bicubic",
            RotateMode::ExactAnalytic => "exact",
        };
        list.push(JsonValue::Object(vec![
            ("id".to_string(), JsonValue::String("rotate".to_string())),
            ("mode".to_string(), JsonValue::String(mode.to_string())),
            ("angle_rad".to_string(), JsonValue::Number(cfg.rotate.angle_rad)),
            (
                "continuous_speed_rad".to_string(),
                JsonValue::Number(cfg.rotate.continuous_speed_rad),
            ),
        ]));
    }
    if cfg.dynamic_res.enabled {
        list.push(JsonValue::Object(vec![
            ("id".to_string(), JsonValue::String("dynres".to_string())),
            (
                "max_divisor".to_string(),
                JsonValue::Number(cfg.dynamic_res.max_divisor as f64),
            ),
            (
                "target_frame_ms".to_string(),
                JsonValue::Number(cfg.dynamic_res.target_frame_ms),
            ),
        ]));
    }
    JsonValue::Array(list)
}

fn decode_filters(items: &[JsonValue]) -> Result<FilterConfig, String> {
    let mut cfg = FilterConfig::default();
    for item in items {
        let Some(id_s) = item.get("id").and_then(|v| v.as_str()) else {
            continue;
        };
        let Some(id) = FilterId::from_shortname(id_s) else {
            continue; // Forward-compatible ignore for unknown filters.
        };
        match id {
            FilterId::Edge => {
                cfg.edge.enabled = true;
                if let Some(m) = item.get("mode").and_then(|v| v.as_str()) {
                    cfg.edge.mode = match m {
                        "xaos1" => EdgeMode::Xaos1,
                        "xaos2" => EdgeMode::Xaos2,
                        _ => EdgeMode::Sobel,
                    };
                }
                if let Some(s) = item.get("strength").and_then(|v| v.as_f64()) {
                    cfg.edge.strength = s as f32;
                }
            }
            FilterId::Emboss => {
                cfg.emboss.enabled = true;
                if let Some(a) = item.get("angle_deg").and_then(|v| v.as_f64()) {
                    cfg.emboss.angle_deg = a as f32;
                }
                if let Some(s) = item.get("strength").and_then(|v| v.as_f64()) {
                    cfg.emboss.strength = s as f32;
                }
            }
            FilterId::ThreeD => {
                cfg.set_threed_enabled(true);
                if let Some(h) = item.get("height_scale").and_then(|v| v.as_f64()) {
                    cfg.threed.height_scale = h as f32;
                }
                if let Some(e) = item.get("elevation_deg").and_then(|v| v.as_f64()) {
                    cfg.threed.elevation_deg = e as f32;
                }
                if let Some(l) = item.get("light_azimuth_deg").and_then(|v| v.as_f64()) {
                    cfg.threed.light_azimuth_deg = l as f32;
                }
                if let Some(sh) = item.get("shininess").and_then(|v| v.as_f64()) {
                    cfg.threed.shininess = sh as f32;
                }
            }
            FilterId::Stereogram => {
                cfg.set_stereogram_enabled(true);
                if let Some(e) = item.get("eye_separation_px").and_then(|v| v.as_f64()) {
                    cfg.stereogram.eye_separation_px = e as f32;
                }
                if let Some(d) = item.get("depth_scale").and_then(|v| v.as_f64()) {
                    cfg.stereogram.depth_scale = d as f32;
                }
                if let Some(seed) = item.get("seed").and_then(|v| v.as_u64()) {
                    cfg.stereogram.seed = seed as u32;
                }
            }
            FilterId::Starfield => {
                cfg.starfield.enabled = true;
                if let Some(d) = item.get("density").and_then(|v| v.as_f64()) {
                    cfg.starfield.density = d as f32;
                }
                if let Some(seed) = item.get("seed").and_then(|v| v.as_u64()) {
                    cfg.starfield.seed = seed as u32;
                }
            }
            FilterId::Antialias => {
                cfg.antialias.enabled = true;
                if let Some(m) = item.get("mode").and_then(|v| v.as_str()) {
                    cfg.antialias.mode = match m {
                        "ssaa2x2" => AntialiasMode::Ssaa2x2,
                        "ssaa4x4" => AntialiasMode::Ssaa4x4,
                        _ => AntialiasMode::Adaptive,
                    };
                }
                if let Some(ct) = item.get("contrast_threshold").and_then(|v| v.as_f64()) {
                    cfg.antialias.contrast_threshold = ct as f32;
                }
            }
            FilterId::MotionBlur => {
                cfg.motion_blur.enabled = true;
                if let Some(d) = item.get("decay").and_then(|v| v.as_f64()) {
                    cfg.motion_blur.decay = d as f32;
                }
            }
            FilterId::Rotate => {
                cfg.rotate.enabled = true;
                if let Some(m) = item.get("mode").and_then(|v| v.as_str()) {
                    cfg.rotate.mode = match m {
                        "bicubic" => RotateMode::FastBicubic,
                        "exact" => RotateMode::ExactAnalytic,
                        _ => RotateMode::FastBilinear,
                    };
                }
                if let Some(a) = item.get("angle_rad").and_then(|v| v.as_f64()) {
                    cfg.rotate.angle_rad = a;
                }
                if let Some(cs) = item.get("continuous_speed_rad").and_then(|v| v.as_f64()) {
                    cfg.rotate.continuous_speed_rad = cs;
                }
            }
            FilterId::DynamicRes => {
                cfg.dynamic_res.enabled = true;
                if let Some(md) = item.get("max_divisor").and_then(|v| v.as_u64()) {
                    cfg.dynamic_res.max_divisor = (md as usize).max(1);
                }
                if let Some(tf) = item.get("target_frame_ms").and_then(|v| v.as_f64()) {
                    cfg.dynamic_res.target_frame_ms = tf;
                }
            }
        }
    }
    Ok(cfg)
}

/// Saves a [`SceneFile`] as pretty-printed `.xaos.json`.
pub fn save_scene(path: &Path, scene: &SceneFile) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent)
                .map_err(|e| format!("failed to create directory '{}': {e}", parent.display()))?;
        }
    }
    fs::write(path, scene.to_json())
        .map_err(|e| format!("failed to write scene '{}': {e}", path.display()))
}

/// Loads and validates a `.xaos.json` [`SceneFile`].
pub fn load_scene(path: &Path) -> Result<SceneFile, String> {
    let text = fs::read_to_string(path)
        .map_err(|e| format!("failed to read scene '{}': {e}", path.display()))?;
    SceneFile::from_json(&text)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::fractal::FormulaId;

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
            s.push((b'0' + (rng.next_u64() % 10) as u8) as char);
        }
        s
    }

    #[test]
    fn scene_round_trips_deep_julia_filters_and_metadata() {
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

        let mut st = SessionState {
            viewport: Viewport {
                center_x: BigFixed::from_decimal_str(x_s, frac).unwrap(),
                center_y: BigFixed::from_decimal_str(y_s, frac).unwrap(),
                span_x: span,
                span_y: span * 0.75,
            },
            formula: FormulaId::Mandel3.into(),
            plane: PlaneTransform::InvMu,
            mode: FractalMode::Julia {
                seed_re: BigFixed::from_decimal_str("-0.75123456789", 4).unwrap(),
                seed_im: BigFixed::from_decimal_str("0.1123456789", 4).unwrap(),
            },
            z0_offset: (0.1, -0.2),
            angle_rad: 42.5_f64.to_radians(),
            ..SessionState::default()
        };
        st.calculation.manual_max_iterations = Some(4096);
        st.calculation.bailout_radius_sq = 512.0;
        st.palette.procedural_seed = Some((99, PaletteAlgorithm::OklchHarmonic));
        st.palette.interpolation = InterpolationSpace::Oklch;
        st.palette.coloring.out_mode = OutColorMode::DistanceEst;
        st.palette.coloring.in_mode = InColorMode::ZMag;
        st.palette.coloring.de_shading = true;
        st.palette.phase = 7.5;
        st.filters.edge.enabled = true;
        st.filters.edge.mode = EdgeMode::Xaos2;
        st.filters.set_threed_enabled(true);
        st.filters.rotate.enabled = true;
        st.filters.rotate.mode = RotateMode::ExactAnalytic;
        st.filters.rotate.angle_rad = 0.5;
        st.filters.antialias.enabled = true;
        st.filters.antialias.mode = AntialiasMode::Ssaa2x2;

        let scene = SceneFile::from_session_state(
            st.clone(),
            SceneMeta {
                title: Some("Deep Seahorse".to_string()),
                author: Some("tester".to_string()),
                description: Some("2e-250 round-trip".to_string()),
            },
        );
        let tmp = std::env::temp_dir().join(format!(
            "xaos_rs_scene_test_{}.xaos.json",
            std::process::id()
        ));
        save_scene(&tmp, &scene).expect("saves scene");
        let loaded = load_scene(&tmp).expect("loads scene");
        let _ = fs::remove_file(&tmp);

        assert_eq!(loaded.schema_version, SCENE_SCHEMA_VERSION);
        assert_eq!(loaded.meta, scene.meta);
        assert_eq!(loaded.state.formula, st.formula);
        assert_eq!(loaded.state.plane, st.plane);
        assert!(loaded.state.viewport.center_x.sub_to_f64(&st.viewport.center_x).abs() <= span * 1e-6);
        assert!(loaded.state.viewport.center_y.sub_to_f64(&st.viewport.center_y).abs() <= span * 1e-6);
        assert!((loaded.state.viewport.span_x - st.viewport.span_x).abs() <= span * 1e-12);
        assert!((loaded.state.viewport.span_y - st.viewport.span_y).abs() <= span * 1e-12);
        assert_eq!(loaded.state.calculation.manual_max_iterations, Some(4096));
        assert_eq!(loaded.state.palette.procedural_seed, Some((99, PaletteAlgorithm::OklchHarmonic)));
        assert_eq!(loaded.state.palette.coloring, st.palette.coloring);
        assert_eq!(loaded.state.filters, st.filters);
    }

    #[test]
    fn property_scene_round_trip_200_cases_down_to_1e_250() {
        let mut rng = SplitMix64(0x51A0_5CCE_0001_0002);
        for case in 0..200 {
            let exp = -((rng.next_u64() % 251) as i32);
            let span = (1.0 + rng.next_f64() * 8.0) * 10.0_f64.powi(exp);
            let frac_digits = ((-exp).max(0) as usize + 12).min(270);
            let frac = BigFixed::required_frac_limbs(span);

            let st = SessionState {
                viewport: Viewport {
                    center_x: BigFixed::from_decimal_str(&random_decimal_coord(&mut rng, frac_digits), frac).unwrap(),
                    center_y: BigFixed::from_decimal_str(&random_decimal_coord(&mut rng, frac_digits), frac).unwrap(),
                    span_x: span,
                    span_y: span,
                },
                formula: FormulaId::ALL[(rng.next_u64() as usize) % FormulaId::ALL.len()].into(),
                plane: PlaneTransform::ALL[(rng.next_u64() as usize) % PlaneTransform::ALL.len()],
                angle_rad: ((rng.next_f64() * 360.0) - 180.0).to_radians(),
                ..SessionState::default()
            };

            let json = SceneFile::from_session_state(st.clone(), SceneMeta::default()).to_json();
            let dec = SceneFile::from_json(&json)
                .unwrap_or_else(|e| panic!("case {case} (exp={exp}) decode error: {e}"));
            let dx = dec.state.viewport.center_x.sub_to_f64(&st.viewport.center_x).abs();
            let dy = dec.state.viewport.center_y.sub_to_f64(&st.viewport.center_y).abs();
            assert!(dx <= span * 1e-6, "case {case}: dx={dx:e}");
            assert!(dy <= span * 1e-6, "case {case}: dy={dy:e}");
            assert_eq!(dec.state.formula, st.formula);
            assert_eq!(dec.state.plane, st.plane);
            assert!((dec.state.angle_rad - st.angle_rad).abs() < 1e-6);
        }
    }

    #[test]
    fn rejects_unsupported_schema_version_and_missing_coords() {
        assert!(SceneFile::from_json(r#"{"schema_version": 2, "view": {"x":"0","y":"0","span":2}}"#).is_err());
        assert!(SceneFile::from_json(r#"{"schema_version": 99, "view": {"x":"0","y":"0","span":2}}"#).is_err());
        assert!(SceneFile::from_json(r#"{"schema_version": 1, "view": {"x":"0","span":2}}"#).is_err());
        // Unknown extra keys are ignored forward-compatibly.
        let ok = SceneFile::from_json(
            r#"{"schema_version": 1, "future_field": 123, "view": {"x":"-0.75","y":"0","span":2.5,"extra":true}}"#,
        );
        assert!(ok.is_ok());
    }

    #[test]
    fn view_angle_enables_exact_rotation_when_no_rotate_filter_specified() {
        let scene = SceneFile::from_json(
            r#"{"schema_version": 1, "view": {"x":"0.396","y":"0.209","span":19.1,"angle":-30.559}, "filters": []}"#,
        )
        .expect("scene should parse");
        assert!(scene.state.filters.rotate.enabled);
        assert_eq!(scene.state.filters.rotate.mode, RotateMode::ExactAnalytic);
        assert!((scene.state.filters.rotate.angle_rad - (-30.559_f64.to_radians())).abs() < 1e-9);
    }

    #[test]
    fn scene_json_preserves_sub_four_bailout() {
        let scene = SceneFile::from_json(
            r#"{"schema_version": 1, "view": {"x":"-0.75","y":"0","span":2.5}, "calculation": {"bailout_sq": 0.4}}"#,
        )
        .expect("scene should parse");
        assert!((scene.state.calculation.bailout_radius_sq - 0.4).abs() < 1e-12);
    }

    #[test]
    fn pass2_phase3_scene_round_trips_custom_palette_c256_deep_julia_and_iter_cap() {
        use crate::palette::{GradientStop, PaletteSpec};

        let mut st = SessionState::default();
        let deep_re_s = "-0.7436438870371587047521915061147745241896123456789012345678901234567890123456789012345678901234567890123456789012345678901234";
        let deep_im_s = "0.131825904205311974931245678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567";
        let frac = BigFixed::required_frac_limbs_for_decimal(deep_re_s);
        st.mode = FractalMode::Julia {
            seed_re: BigFixed::from_decimal_str(deep_re_s, frac).unwrap(),
            seed_im: BigFixed::from_decimal_str(deep_im_s, frac).unwrap(),
        };
        st.palette.xaos_c256 = true;
        st.palette.custom_spec = Some(PaletteSpec {
            name: "DeepCustom".to_string(),
            interior_rgb: [5, 10, 15],
            stops: vec![
                GradientStop { pos: 0.0, rgb: [1, 2, 3] },
                GradientStop { pos: 1.0, rgb: [200, 210, 220] },
            ],
            lut_size: 384,
            interpolation: InterpolationSpace::Oklch,
        });
        st.calculation.base_min_iterations = 300;
        st.calculation.max_iterations_cap = 500_000;
        st.calculation.manual_max_iterations = Some(250_000);

        let json = SceneFile::from_session_state(st.clone(), SceneMeta::default()).to_json();
        let loaded = SceneFile::from_json(&json).expect("round-trips scene");
        assert!(loaded.state.palette.xaos_c256);
        assert_eq!(loaded.state.palette.custom_spec, st.palette.custom_spec);
        assert_eq!(loaded.state.calculation.base_min_iterations, 300);
        assert_eq!(loaded.state.calculation.max_iterations_cap, 500_000);
        assert_eq!(loaded.state.calculation.manual_max_iterations, Some(250_000));
        if let (
            FractalMode::Julia { seed_re: r0, seed_im: i0 },
            FractalMode::Julia { seed_re: r1, seed_im: i1 },
        ) = (&st.mode, &loaded.state.mode)
        {
            assert!(r0.sub_to_f64(r1).abs() < 1e-100);
            assert!(i0.sub_to_f64(i1).abs() < 1e-100);
        } else {
            panic!("expected Julia mode");
        }
    }
}
