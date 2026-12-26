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

//! The scene dictionary: every setting that affects the image, under camelCase names.
//!
//! Position files, exported PNGs and `xaos.setScene` all use it. [`encode`] always writes every
//! setting. [`merge`] changes only the settings it is given and checks all of them first.

use super::{JsonValue, SceneMeta, SCENE_VERSION};
use crate::bigfixed::BigFixed;
use crate::filters::{AntialiasMode, EdgeMode, FilterConfig, FilterId, RotateMode};
use crate::formula_compiler::FormulaField;
use crate::fractal::{Formula, FractalMode, PlaneTransform};
use crate::nav::{
    JuliaExplorerMode, SessionState, MAX_ITERATION_LIMIT, MAX_ITER_MULTIPLIER, MIN_ITER_MULTIPLIER,
};
use crate::palette::{
    hex_rgb, GradientStop, InColorMode, InterpolationSpace, OutColorMode, PaletteAlgorithm,
    PaletteSpec, TrueColorMode,
};
use crate::viewport::Viewport;

/// Pairs each setting's value with its name in the dictionary.
pub(crate) type Names<T> = &'static [(&'static str, T)];

pub(crate) const OUTSIDE: Names<OutColorMode> = &[
    ("iter", OutColorMode::Iter),
    ("iter+real", OutColorMode::IterPlusReal),
    ("iter+imag", OutColorMode::IterPlusImag),
    ("iter+real/imag", OutColorMode::IterPlusRealDivImag),
    ("iter+real+imag+real/imag", OutColorMode::IterPlusAll),
    ("binary", OutColorMode::BinaryDecomposition),
    ("biomorphs", OutColorMode::Biomorphs),
    ("potential", OutColorMode::Potential),
    ("decomposition", OutColorMode::ColorDecomposition),
    ("smooth", OutColorMode::Smooth),
    ("smoothlog", OutColorMode::SmoothLog),
    ("truecolor", OutColorMode::TrueColor),
    ("distance", OutColorMode::DistanceEst),
];

pub(crate) const INSIDE: Names<InColorMode> = &[
    ("zero", InColorMode::Zero),
    ("zmag", InColorMode::ZMag),
    ("decomposition", InColorMode::DecompositionLike),
    ("real/imag", InColorMode::RealDivImag),
    ("absdiff", InColorMode::AbsDiff),
    ("cosmag", InColorMode::CosMag),
    ("magcosre2", InColorMode::MagCosRealSq),
    ("sinre2im2", InColorMode::SinRealSqMinusImagSq),
    ("atanprod", InColorMode::AtanProduct),
    ("squares", InColorMode::Squares),
    ("truecolor", InColorMode::TrueColor),
];

/// In the order of the numbers that XaoS uses.
pub(crate) const TRUE_COLOR: Names<TrueColorMode> = &[
    ("black", TrueColorMode::Black),
    ("product-sine-angle", TrueColorMode::ReImSinReSqAngle),
    ("sines", TrueColorMode::SinReSinImSinSq),
    ("hsv", TrueColorMode::Hsv),
    ("hsv2", TrueColorMode::Hsv2),
    ("cos-abs", TrueColorMode::CosAbs),
    ("squares", TrueColorMode::AbsSquares),
    ("magnitude-difference", TrueColorMode::ReImReSqImSq),
    ("products", TrueColorMode::AbsProducts),
    ("square-difference", TrueColorMode::AbsDiffCSqr),
    ("angles", TrueColorMode::Angles),
    ("disabled", TrueColorMode::Disabled),
    ("red", TrueColorMode::SimpleRed),
    ("blue", TrueColorMode::SimpleBlue),
];

/// In the order of `TrueColorPalette::presets`.
const PRESETS: Names<usize> = &[("xaos", 0), ("ocean-fire", 1), ("electric-ice", 2)];

const ALGORITHMS: Names<PaletteAlgorithm> = &[
    ("xaos-0", PaletteAlgorithm::Xaos0),
    ("xaos-1", PaletteAlgorithm::Xaos1),
    ("xaos-2", PaletteAlgorithm::Xaos2),
    ("oklch-harmonic", PaletteAlgorithm::OklchHarmonic),
];

const INTERPOLATIONS: Names<InterpolationSpace> = &[
    ("srgb", InterpolationSpace::Srgb),
    ("linear-srgb", InterpolationSpace::LinearSrgb),
    ("oklch", InterpolationSpace::Oklch),
];

const ROTATION_QUALITIES: Names<RotateMode> = &[
    ("exact", RotateMode::ExactAnalytic),
    ("bicubic", RotateMode::FastBicubic),
    ("bilinear", RotateMode::FastBilinear),
];

const EDGE_MODES: Names<EdgeMode> = &[
    ("xaos1", EdgeMode::Xaos1),
    ("xaos2", EdgeMode::Xaos2),
    ("sobel", EdgeMode::Sobel),
];

const ANTIALIAS_MODES: Names<AntialiasMode> = &[
    ("adaptive", AntialiasMode::Adaptive),
    ("2x2", AntialiasMode::Ssaa2x2),
    ("4x4", AntialiasMode::Ssaa4x4),
];

pub(crate) const MAX_Z0_OFFSET: f64 = 10.0;
pub(crate) const MAX_CYCLE_SPEED: f64 = 240.0;
const MAX_PALETTE_SIZE: u32 = 65_536;
const MAX_GRADIENT_STOPS: usize = 4_096;
/// Angles and speeds below this count as no rotation.
const ROTATION_EPSILON: f64 = 1e-9;

// ---- Encoding ---------------------------------------------------------------------------

/// Writes every setting of `state`, including those at their defaults, so that a saved scene
/// looks the same whatever was open before.
pub fn encode(state: &SessionState, meta: &SceneMeta) -> JsonValue {
    let mut root = vec![("version", number(SCENE_VERSION as f64))];

    let meta: Vec<_> = [
        ("title", &meta.title),
        ("author", &meta.author),
        ("description", &meta.description),
    ]
    .into_iter()
    .filter_map(|(key, value)| Some((key, text(value.as_ref()?))))
    .collect();
    if !meta.is_empty() {
        root.push(("meta", object(meta)));
    }

    root.push((
        "formula",
        match state.formula.as_user() {
            None => text(state.formula.meta().shortname),
            Some(user) => object(vec![
                ("expression", text(user.formula())),
                ("initial", text(user.initial())),
            ]),
        },
    ));
    root.push((
        "julia",
        match &state.mode {
            FractalMode::Parameter => JsonValue::Null,
            FractalMode::Julia { seed_re, seed_im } => object(vec![
                ("re", coordinate(seed_re, None)),
                ("im", coordinate(seed_im, None)),
            ]),
        },
    ));
    root.push(("plane", text(state.plane.id())));
    root.push((
        "z0Offset",
        object(vec![
            ("re", number(state.z0_offset.0)),
            ("im", number(state.z0_offset.1)),
        ]),
    ));

    let view = &state.viewport;
    let span = view.span_x.min(view.span_y);
    let mut entries = vec![
        ("x", coordinate(&view.center_x, Some(span))),
        ("y", coordinate(&view.center_y, Some(span))),
        ("span", number(view.span_x)),
    ];
    if view.span_y != view.span_x {
        entries.push(("spanY", number(view.span_y)));
    }
    root.push(("view", object(entries)));

    let rotate = &state.filters.rotate;
    root.push((
        "rotation",
        object(vec![
            ("angle", number(state.angle_rad.to_degrees())),
            (
                "speed",
                number(if rotate.enabled {
                    rotate.continuous_speed_rad.to_degrees()
                } else {
                    0.0
                }),
            ),
            ("quality", name_of(ROTATION_QUALITIES, rotate.mode)),
        ]),
    ));

    let calc = &state.calculation;
    root.push((
        "calculation",
        object(vec![
            (
                "maxIterations",
                calc.manual_max_iterations
                    .map_or(JsonValue::Null, |limit| number(limit as f64)),
            ),
            ("iterationMultiplier", number(calc.iter_multiplier)),
            (
                "automaticIterations",
                object(vec![
                    ("min", number(calc.base_min_iterations as f64)),
                    ("max", number(calc.max_iterations_cap as f64)),
                ]),
            ),
            ("bailoutSquared", number(calc.bailout_radius_sq)),
            ("periodicity", JsonValue::Bool(calc.use_periodicity)),
            (
                "solidGuess",
                if calc.adaptive_solid_guess {
                    text("adaptive")
                } else {
                    number(calc.solid_guess_range as f64)
                },
            ),
            (
                "forcePerturbation",
                JsonValue::Bool(calc.force_perturbation),
            ),
        ]),
    ));

    let coloring = &state.palette.coloring;
    root.push((
        "coloring",
        object(vec![
            ("outside", name_of(OUTSIDE, coloring.out_mode)),
            ("inside", name_of(INSIDE, coloring.in_mode)),
            ("outsideTrueColor", name_of(TRUE_COLOR, coloring.out_tcolor)),
            ("insideTrueColor", name_of(TRUE_COLOR, coloring.in_tcolor)),
            ("distanceShading", JsonValue::Bool(coloring.de_shading)),
        ]),
    ));

    let palette = &state.palette;
    let source = if let Some(spec) = &palette.custom_spec {
        ("gradient", encode_gradient(spec))
    } else if let Some((seed, algorithm)) = palette.procedural_seed {
        (
            "random",
            object(vec![
                ("algorithm", name_of(ALGORITHMS, algorithm)),
                ("seed", number(seed as f64)),
            ]),
        )
    } else {
        (
            "preset",
            name_of(PRESETS, palette.preset_index % PRESETS.len()),
        )
    };
    root.push((
        "palette",
        object(vec![
            source,
            (
                "interpolation",
                name_of(INTERPOLATIONS, palette.interpolation),
            ),
            ("phase", number32(palette.phase)),
            (
                "cycleSpeed",
                number32(if palette.cycle_enabled {
                    palette.cycle_speed
                } else {
                    0.0
                }),
            ),
            ("limitColors", JsonValue::Bool(palette.xaos_c256)),
        ]),
    ));

    root.push(("filters", encode_filters(&state.filters)));
    object(root)
}

fn encode_gradient(spec: &PaletteSpec) -> JsonValue {
    let stops = spec
        .stops
        .iter()
        .map(|stop| {
            object(vec![
                ("position", number32(stop.pos)),
                ("color", hex_color(stop.rgb)),
            ])
        })
        .collect();
    object(vec![
        ("name", text(&spec.name)),
        ("inside", hex_color(spec.interior_rgb)),
        ("stops", JsonValue::Array(stops)),
        ("size", number(spec.lut_size as f64)),
    ])
}

/// The filters in the order in which they are written.
const FILTERS: [(&str, FilterId); 8] = [
    ("edge", FilterId::Edge),
    ("emboss", FilterId::Emboss),
    ("relief", FilterId::ThreeD),
    ("stereogram", FilterId::Stereogram),
    ("starfield", FilterId::Starfield),
    ("antialias", FilterId::Antialias),
    ("motionBlur", FilterId::MotionBlur),
    ("dynamicResolution", FilterId::DynamicRes),
];

/// Where a setting of a filter is stored.
enum FilterSetting<'a> {
    Float(&'a mut f32),
    Seed(&'a mut u32),
    EdgeMode(&'a mut EdgeMode),
    AntialiasMode(&'a mut AntialiasMode),
    Divisor(&'a mut usize),
    Milliseconds(&'a mut f64),
}

impl FilterSetting<'_> {
    fn encode(self) -> JsonValue {
        match self {
            Self::Float(value) => number32(*value),
            Self::Seed(value) => number(*value as f64),
            Self::EdgeMode(value) => name_of(EDGE_MODES, *value),
            Self::AntialiasMode(value) => name_of(ANTIALIAS_MODES, *value),
            Self::Divisor(value) => number(*value as f64),
            Self::Milliseconds(value) => number(*value),
        }
    }

    fn merge(self, node: &Node) -> Result<(), String> {
        match self {
            Self::Float(value) => *value = node.number(-1e9, 1e9)? as f32,
            Self::Seed(value) => *value = node.integer(0, u32::MAX)?,
            Self::EdgeMode(value) => *value = node.choice(EDGE_MODES)?,
            Self::AntialiasMode(value) => *value = node.choice(ANTIALIAS_MODES)?,
            Self::Divisor(value) => *value = node.integer(1, 64)? as usize,
            Self::Milliseconds(value) => *value = node.number(0.1, 10_000.0)?,
        }
        Ok(())
    }
}

/// The settings of a filter in the order in which they are written.
fn filter_settings(f: &mut FilterConfig, id: FilterId) -> Vec<(&'static str, FilterSetting<'_>)> {
    use FilterSetting::*;
    match id {
        FilterId::Edge => vec![
            ("mode", EdgeMode(&mut f.edge.mode)),
            ("strength", Float(&mut f.edge.strength)),
        ],
        FilterId::Emboss => vec![
            ("angle", Float(&mut f.emboss.angle_deg)),
            ("strength", Float(&mut f.emboss.strength)),
        ],
        FilterId::ThreeD => vec![
            ("height", Float(&mut f.threed.height_scale)),
            ("elevation", Float(&mut f.threed.elevation_deg)),
            ("azimuth", Float(&mut f.threed.light_azimuth_deg)),
            ("shininess", Float(&mut f.threed.shininess)),
        ],
        FilterId::Stereogram => vec![
            ("eyeSeparation", Float(&mut f.stereogram.eye_separation_px)),
            ("depth", Float(&mut f.stereogram.depth_scale)),
            ("seed", Seed(&mut f.stereogram.seed)),
        ],
        FilterId::Starfield => vec![
            ("density", Float(&mut f.starfield.density)),
            ("seed", Seed(&mut f.starfield.seed)),
        ],
        FilterId::Antialias => vec![
            ("mode", AntialiasMode(&mut f.antialias.mode)),
            (
                "contrastThreshold",
                Float(&mut f.antialias.contrast_threshold),
            ),
        ],
        FilterId::MotionBlur => vec![("decay", Float(&mut f.motion_blur.decay))],
        FilterId::DynamicRes => vec![
            ("maxDivisor", Divisor(&mut f.dynamic_res.max_divisor)),
            (
                "targetFrameMs",
                Milliseconds(&mut f.dynamic_res.target_frame_ms),
            ),
        ],
        // Rotation is a setting of the view.
        FilterId::Rotate => Vec::new(),
    }
}

fn encode_filters(filters: &FilterConfig) -> JsonValue {
    let mut filters = *filters;
    let encoded = FILTERS.map(|(name, id)| {
        let enabled = match id {
            FilterId::Stereogram => filters.uses_stereogram(),
            _ => filters.is_enabled(id),
        };
        // A filter that is off doesn't affect the image, so its settings aren't needed.
        if !enabled {
            return (name, JsonValue::Bool(false));
        }
        let settings = filter_settings(&mut filters, id);
        let settings = settings.into_iter().map(|(key, s)| (key, s.encode()));
        (name, object(settings.collect()))
    });
    object(encoded.into())
}

/// Writes all the digits that a coordinate holds, or enough to zoom 24 digits past `span`.
fn coordinate(value: &BigFixed, span: Option<f64>) -> JsonValue {
    // A 64-bit limb holds a little more than 19 decimal digits.
    let held = value.frac_limbs() * 19;
    let useful = span.map_or(held, |span| BigFixed::decimal_digits_for_span(span) + 16);
    text(value.to_decimal_string(held.min(useful)))
}

fn object(entries: Vec<(&str, JsonValue)>) -> JsonValue {
    JsonValue::Object(
        entries
            .into_iter()
            .map(|(key, value)| (key.to_string(), value))
            .collect(),
    )
}

fn text(value: impl Into<String>) -> JsonValue {
    JsonValue::String(value.into())
}

fn number(value: f64) -> JsonValue {
    JsonValue::Number(value)
}

/// Writes 0.55, not the 0.550000011920929 that a direct conversion from `f32` gives.
fn number32(value: f32) -> JsonValue {
    JsonValue::Number(value.to_string().parse().unwrap_or(value as f64))
}

fn hex_color([r, g, b]: [u8; 3]) -> JsonValue {
    text(format!("#{r:02x}{g:02x}{b:02x}"))
}

fn name_of<T: PartialEq + Copy>(names: Names<T>, value: T) -> JsonValue {
    let found = names.iter().find(|(_, candidate)| *candidate == value);
    debug_assert!(found.is_some(), "a setting has no name in the dictionary");
    text(found.map_or("", |(name, _)| name))
}

// ---- Decoding ---------------------------------------------------------------------------

/// Applies `scene` to `base` and returns the result. Settings that `scene` leaves out keep their
/// value from `base`. Any mistake is an error that names the setting, and nothing is applied.
pub fn merge(scene: &JsonValue, base: &SessionState) -> Result<(SceneMeta, SessionState), String> {
    let mut state = base.clone();
    let mut meta = SceneMeta::default();
    let root = Node {
        value: scene,
        path: String::new(),
    };
    let fields = root.fields(&[
        "version",
        "meta",
        "formula",
        "julia",
        "plane",
        "z0Offset",
        "view",
        "rotation",
        "calculation",
        "coloring",
        "palette",
        "filters",
    ])?;

    if let Some(version) = fields.get("version") {
        let found = version.integer(0, u32::MAX)?;
        if found != SCENE_VERSION {
            return Err(format!(
                "This scene uses format version {found}, but this program supports version {SCENE_VERSION}"
            ));
        }
    }
    if let Some(node) = fields.get("meta") {
        let entries = node.fields(&["title", "author", "description"])?;
        let read = |key| {
            entries
                .get(key)
                .map(|n| n.string().map(str::to_string))
                .transpose()
        };
        meta.title = read("title")?;
        meta.author = read("author")?;
        meta.description = read("description")?;
    }
    if let Some(node) = fields.get("formula") {
        state.formula = decode_formula(&node)?;
    }
    if let Some(node) = fields.get("julia") {
        state.mode = if *node.value == JsonValue::Null {
            FractalMode::Parameter
        } else {
            let (seed_re, seed_im) = node.point(2)?;
            FractalMode::Julia { seed_re, seed_im }
        };
        // Like XaoS, switching to a Julia set or back ends a preview that a script opened.
        if state.scripted_julia_seed.take().is_some() {
            state.julia_explorer_mode = JuliaExplorerMode::Off;
        }
    }
    if let Some(node) = fields.get("plane") {
        let name = node.string()?;
        state.plane = PlaneTransform::from_id(name).ok_or_else(|| {
            let known = PlaneTransform::ALL.map(|plane| plane.id()).join(", ");
            node.error(format!("unknown value '{name}'. Use one of: {known}"))
        })?;
    }
    if let Some(node) = fields.get("z0Offset") {
        let entries = node.fields(&["re", "im"])?;
        let read = |key| {
            let node = entries.require(key)?;
            let value = node.coordinate(2)?.to_f64();
            node.check_range(value, -MAX_Z0_OFFSET, MAX_Z0_OFFSET)
        };
        state.z0_offset = (read("re")?, read("im")?);
    }
    if let Some(node) = fields.get("view") {
        merge_view(&node, &mut state.viewport)?;
    }
    if let Some(node) = fields.get("rotation") {
        merge_rotation(&node, &mut state)?;
    }
    if let Some(node) = fields.get("calculation") {
        merge_calculation(&node, &mut state)?;
    }
    if let Some(node) = fields.get("coloring") {
        let entries = node.fields(&[
            "outside",
            "inside",
            "outsideTrueColor",
            "insideTrueColor",
            "distanceShading",
        ])?;
        let coloring = &mut state.palette.coloring;
        entries.choice("outside", OUTSIDE, &mut coloring.out_mode)?;
        entries.choice("inside", INSIDE, &mut coloring.in_mode)?;
        entries.choice("outsideTrueColor", TRUE_COLOR, &mut coloring.out_tcolor)?;
        entries.choice("insideTrueColor", TRUE_COLOR, &mut coloring.in_tcolor)?;
        entries.boolean("distanceShading", &mut coloring.de_shading)?;
        state.palette.smooth_coloring = coloring.out_mode == OutColorMode::Smooth;
    }
    if let Some(node) = fields.get("palette") {
        merge_palette(&node, &mut state)?;
    }
    if let Some(node) = fields.get("filters") {
        merge_filters(&node, &mut state.filters)?;
    }
    Ok((meta, state))
}

/// Reads the name of a built-in formula or the text of a user formula.
fn decode_formula(node: &Node) -> Result<Formula, String> {
    if !matches!(node.value, JsonValue::Object(_)) {
        return Formula::built_in_named(node.string()?).map_err(|problem| node.error(problem));
    }
    let entries = node.fields(&["expression", "initial"])?;
    let expression = entries.require("expression")?;
    let initial = entries.get("initial");
    let initial_text = initial.as_ref().map(Node::string).transpose()?;
    Formula::from_text(expression.string()?, initial_text).map_err(|(field, problem)| {
        match (field, &initial) {
            (FormulaField::Initial, Some(initial)) => initial.error(problem),
            _ => expression.error(problem),
        }
    })
}

fn merge_view(node: &Node, view: &mut Viewport) -> Result<(), String> {
    let entries = node.fields(&["x", "y", "span", "spanY"])?;
    if let Some(span) = entries.get("span") {
        view.span_x = span.number(Viewport::MIN_SPAN, Viewport::MAX_SPAN)?;
        view.span_y = view.span_x;
    }
    if let Some(span) = entries.get("spanY") {
        view.span_y = span.number(Viewport::MIN_SPAN, Viewport::MAX_SPAN)?;
    }
    let limbs = BigFixed::required_frac_limbs(view.span_x.min(view.span_y));
    if let Some(x) = entries.get("x") {
        view.center_x = x.coordinate(limbs)?;
    }
    if let Some(y) = entries.get("y") {
        view.center_y = y.coordinate(limbs)?;
    }
    let limbs = limbs
        .max(view.center_x.frac_limbs())
        .max(view.center_y.frac_limbs());
    view.center_x = view.center_x.with_precision(limbs);
    view.center_y = view.center_y.with_precision(limbs);
    Ok(())
}

fn merge_rotation(node: &Node, state: &mut SessionState) -> Result<(), String> {
    let entries = node.fields(&["angle", "speed", "quality"])?;
    let was_rotated = state.filters.rotate.enabled;
    let rotate = &mut state.filters.rotate;
    if let Some(angle) = entries.get("angle") {
        rotate.angle_rad = angle.number(f64::MIN, f64::MAX)?.to_radians();
        state.angle_rad = rotate.angle_rad;
    }
    if let Some(speed) = entries.get("speed") {
        rotate.continuous_speed_rad = speed.number(-360.0, 360.0)?.to_radians();
    }
    let turning = rotate.continuous_speed_rad.abs() > ROTATION_EPSILON;
    rotate.enabled = turning || state.angle_rad.abs() > ROTATION_EPSILON;
    if entries.get("quality").is_some() {
        entries.choice("quality", ROTATION_QUALITIES, &mut rotate.mode)?;
    } else if rotate.enabled && !was_rotated {
        // The same choice the studio makes when a rotation starts.
        rotate.mode = if turning {
            RotateMode::FastBilinear
        } else {
            RotateMode::ExactAnalytic
        };
    }
    Ok(())
}

fn merge_calculation(node: &Node, state: &mut SessionState) -> Result<(), String> {
    let entries = node.fields(&[
        "maxIterations",
        "iterationMultiplier",
        "automaticIterations",
        "bailoutSquared",
        "periodicity",
        "solidGuess",
        "forcePerturbation",
    ])?;
    let calc = &mut state.calculation;
    if let Some(bounds) = entries.get("automaticIterations") {
        let limits = bounds.fields(&["min", "max"])?;
        if let Some(min) = limits.get("min") {
            calc.base_min_iterations = min.integer(1, MAX_ITERATION_LIMIT)?;
        }
        if let Some(max) = limits.get("max") {
            calc.max_iterations_cap = max.integer(1, MAX_ITERATION_LIMIT)?;
        }
        if calc.base_min_iterations > calc.max_iterations_cap {
            return Err(bounds.error(format!(
                "min ({}) is greater than max ({})",
                calc.base_min_iterations, calc.max_iterations_cap
            )));
        }
    }
    if let Some(limit) = entries.get("maxIterations") {
        calc.manual_max_iterations = if *limit.value == JsonValue::Null {
            None
        } else {
            Some(limit.integer(1, MAX_ITERATION_LIMIT)?)
        };
    }
    if let Some(multiplier) = entries.get("iterationMultiplier") {
        calc.iter_multiplier = multiplier.number(MIN_ITER_MULTIPLIER, MAX_ITER_MULTIPLIER)?;
    }
    if let Some(bailout) = entries.get("bailoutSquared") {
        calc.bailout_radius_sq = bailout.number(0.0, f64::MAX)?;
    }
    entries.boolean("periodicity", &mut calc.use_periodicity)?;
    if let Some(guess) = entries.get("solidGuess") {
        calc.adaptive_solid_guess = guess.value.as_str() == Some("adaptive");
        if !calc.adaptive_solid_guess {
            calc.solid_guess_range = guess
                .integer(0, 8)
                .map_err(|_| guess.error("must be \"adaptive\" or a whole number from 0 to 8"))?
                as usize;
        }
    }
    entries.boolean("forcePerturbation", &mut calc.force_perturbation)
}

fn merge_palette(node: &Node, state: &mut SessionState) -> Result<(), String> {
    let entries = node.fields(&[
        "preset",
        "random",
        "gradient",
        "interpolation",
        "phase",
        "cycleSpeed",
        "limitColors",
    ])?;
    let palette = &mut state.palette;
    let sources = ["preset", "random", "gradient"];
    if sources
        .iter()
        .filter(|key| entries.get(key).is_some())
        .count()
        > 1
    {
        return Err(node.error("give only one of preset, random and gradient"));
    }
    entries.choice("interpolation", INTERPOLATIONS, &mut palette.interpolation)?;
    if entries.get("preset").is_some() {
        entries.choice("preset", PRESETS, &mut palette.preset_index)?;
        palette.procedural_seed = None;
        palette.custom_spec = None;
    }
    if let Some(random) = entries.get("random") {
        let settings = random.fields(&["algorithm", "seed"])?;
        let algorithm = settings.require("algorithm")?.choice(ALGORITHMS)?;
        let seed = settings.require("seed")?.integer(0, u32::MAX)?;
        palette.procedural_seed = Some((seed, algorithm));
        palette.custom_spec = None;
    }
    if let Some(gradient) = entries.get("gradient") {
        palette.custom_spec = Some(decode_gradient(&gradient)?);
        palette.procedural_seed = None;
    }
    if let Some(spec) = palette.custom_spec.as_mut() {
        spec.interpolation = palette.interpolation;
    }
    if let Some(phase) = entries.get("phase") {
        palette.phase = phase.number(-1e9, 1e9)? as f32;
    }
    if let Some(speed) = entries.get("cycleSpeed") {
        let value = speed.number(-MAX_CYCLE_SPEED, MAX_CYCLE_SPEED)? as f32;
        palette.cycle_enabled = value != 0.0;
        if palette.cycle_enabled {
            palette.cycle_speed = value;
        }
    }
    entries.boolean("limitColors", &mut palette.xaos_c256)
}

fn decode_gradient(node: &Node) -> Result<PaletteSpec, String> {
    let entries = node.fields(&["name", "inside", "stops", "size"])?;
    let list = entries.require("stops")?;
    let items = list
        .value
        .as_array()
        .filter(|items| (1..=MAX_GRADIENT_STOPS).contains(&items.len()))
        .ok_or_else(|| list.error(format!("must be a list of 1 to {MAX_GRADIENT_STOPS} stops")))?;
    let mut stops = Vec::with_capacity(items.len());
    for (index, value) in items.iter().enumerate() {
        let stop = Node {
            value,
            path: format!("{}[{index}]", list.path),
        };
        let settings = stop.fields(&["position", "color"])?;
        stops.push(GradientStop {
            pos: settings.require("position")?.number(0.0, 1.0)? as f32,
            rgb: settings.require("color")?.color()?,
        });
    }
    Ok(PaletteSpec {
        name: match entries.get("name") {
            Some(name) => name.string()?.to_string(),
            None => "Custom".to_string(),
        },
        interior_rgb: match entries.get("inside") {
            Some(color) => color.color()?,
            None => [0, 0, 0],
        },
        stops,
        lut_size: match entries.get("size") {
            Some(size) => size.integer(1, MAX_PALETTE_SIZE)? as usize,
            None => 256,
        },
        interpolation: InterpolationSpace::default(),
    })
}

fn merge_filters(node: &Node, filters: &mut FilterConfig) -> Result<(), String> {
    let entries = node.fields(&FILTERS.map(|(name, _)| name))?;
    let turns_on = |key| {
        entries
            .get(key)
            .is_some_and(|n| *n.value != JsonValue::Bool(false))
    };
    if turns_on("relief") && turns_on("stereogram") {
        return Err(node.error("relief and stereogram can't both be on"));
    }

    for (name, id) in FILTERS {
        let Some(filter) = entries.get(name) else {
            continue;
        };
        let settings = filter_settings(filters, id);
        let known: Vec<_> = settings.iter().map(|(key, _)| *key).collect();
        let enabled = filter.filter(&known, |given| {
            for (key, setting) in settings {
                if let Some(value) = given.get(key) {
                    setting.merge(&value)?;
                }
            }
            Ok(())
        })?;
        filters.set_enabled(id, enabled);
    }
    Ok(())
}

/// A value and its path in the dictionary, such as `coloring.outside`, for error messages.
struct Node<'a> {
    value: &'a JsonValue,
    path: String,
}

/// The entries of an object whose keys have been checked.
struct Fields<'a> {
    node: Node<'a>,
}

impl<'a> Node<'a> {
    fn error(&self, problem: impl std::fmt::Display) -> String {
        if self.path.is_empty() {
            format!("Scene: {problem}")
        } else {
            format!("{}: {problem}", self.path)
        }
    }

    fn child(&self, key: &str) -> String {
        if self.path.is_empty() {
            key.to_string()
        } else {
            format!("{}.{key}", self.path)
        }
    }

    fn fields(&self, known: &[&str]) -> Result<Fields<'a>, String> {
        let entries = self
            .value
            .as_object()
            .ok_or_else(|| self.error("must be an object"))?;
        if let Some((key, _)) = entries
            .iter()
            .find(|(key, _)| !known.contains(&key.as_str()))
        {
            return Err(format!(
                "Unknown setting '{}'. Known here: {}",
                self.child(key),
                known.join(", ")
            ));
        }
        Ok(Fields {
            node: Node {
                value: self.value,
                path: self.path.clone(),
            },
        })
    }

    fn string(&self) -> Result<&'a str, String> {
        self.value
            .as_str()
            .ok_or_else(|| self.error("must be text"))
    }

    fn check_range(&self, value: f64, min: f64, max: f64) -> Result<f64, String> {
        if (min..=max).contains(&value) {
            Ok(value)
        } else {
            Err(self.error(format!("{value} is out of range. Use {min} to {max}")))
        }
    }

    fn number(&self, min: f64, max: f64) -> Result<f64, String> {
        let value = self
            .value
            .as_f64()
            .ok_or_else(|| self.error("must be a number"))?;
        self.check_range(value, min, max)
    }

    fn integer(&self, min: u32, max: u32) -> Result<u32, String> {
        self.value
            .as_u64()
            .and_then(|value| u32::try_from(value).ok())
            .filter(|value| (min..=max).contains(value))
            .ok_or_else(|| self.error(format!("must be a whole number from {min} to {max}")))
    }

    /// Text keeps all its digits. A number has at most the 17 digits of an `f64`.
    fn coordinate(&self, min_limbs: usize) -> Result<BigFixed, String> {
        let digits = match self.value {
            JsonValue::String(digits) => digits.clone(),
            JsonValue::Number(value) if value.is_finite() => value.to_string(),
            _ => return Err(self.error("must be a number, or text that contains one")),
        };
        let limbs = BigFixed::required_frac_limbs_for_decimal(&digits).max(min_limbs);
        BigFixed::from_decimal_str(&digits, limbs).map_err(|problem| self.error(problem))
    }

    fn point(&self, min_limbs: usize) -> Result<(BigFixed, BigFixed), String> {
        let entries = self.fields(&["re", "im"])?;
        Ok((
            entries.require("re")?.coordinate(min_limbs)?,
            entries.require("im")?.coordinate(min_limbs)?,
        ))
    }

    fn color(&self) -> Result<[u8; 3], String> {
        let value = self.string()?;
        value
            .strip_prefix('#')
            .and_then(hex_rgb)
            .ok_or_else(|| self.error(format!("'{value}' isn't a color such as \"#ff8000\"")))
    }

    fn choice<T: Copy>(&self, names: Names<T>) -> Result<T, String> {
        let name = self.string()?;
        names
            .iter()
            .find(|(candidate, _)| *candidate == name)
            .map(|(_, value)| *value)
            .ok_or_else(|| {
                let known: Vec<_> = names.iter().map(|(name, _)| *name).collect();
                self.error(format!(
                    "unknown value '{name}'. Use one of: {}",
                    known.join(", ")
                ))
            })
    }

    /// Reads `true`, `false` or an object with settings, and returns whether the filter is on.
    fn filter(
        &self,
        known: &[&str],
        read: impl FnOnce(&Fields<'a>) -> Result<(), String>,
    ) -> Result<bool, String> {
        match self.value {
            JsonValue::Bool(enabled) => Ok(*enabled),
            JsonValue::Object(_) => read(&self.fields(known)?).map(|()| true),
            _ => Err(self.error("must be true, false or an object with settings")),
        }
    }
}

impl<'a> Fields<'a> {
    fn get(&self, key: &str) -> Option<Node<'a>> {
        let value = self.node.value.get(key)?;
        Some(Node {
            value,
            path: self.node.child(key),
        })
    }

    fn require(&self, key: &str) -> Result<Node<'a>, String> {
        self.get(key)
            .ok_or_else(|| format!("{} is missing", self.node.child(key)))
    }

    fn boolean(&self, key: &str, target: &mut bool) -> Result<(), String> {
        if let Some(node) = self.get(key) {
            *target = node
                .value
                .as_bool()
                .ok_or_else(|| node.error("must be true or false"))?;
        }
        Ok(())
    }

    fn choice<T: Copy>(&self, key: &str, names: Names<T>, target: &mut T) -> Result<(), String> {
        if let Some(node) = self.get(key) {
            *target = node.choice(names)?;
        }
        Ok(())
    }
}
