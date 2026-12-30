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
//
// Inspired by XaoS:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/ui-hlp/play.cpp
// XaoS is licensed under the GNU General Public License, version 2 or later.

//! Follows the state of XaoS through the commands of a file.
//!
//! XaoS draws nothing between two pauses, so the commands before a pause only have a combined
//! effect. At each pause, [`Importer::show`] writes the difference between what the script has
//! set so far and what XaoS would show now.

use std::collections::{BTreeMap, HashMap};

use super::commands::{read_catalog, Command, Commands};
use super::script::{self, Duration, Morph, MorphTarget, Step};
use super::{decode, Content, Imported, Neighbors};
use crate::bigfixed::BigFixed;
use crate::filters::{EdgeMode, RotateMode};
use crate::formula_compiler::UserFormula;
use crate::fractal::{Formula, FractalMode, PlaneTransform};
use crate::nav::{SessionState, MAX_ITERATION_LIMIT};
use crate::palette::{
    InColorMode, InterpolationSpace, OutColorMode, PaletteAlgorithm, PaletteSpec, TrueColorMode,
    DEFAULT_SEGMENT_SIZE,
};
use crate::scene::dictionary::{INSIDE, MAX_CYCLE_SPEED, MAX_Z0_OFFSET, OUTSIDE, TRUE_COLOR};
use crate::scene::JsonValue;
use crate::scripting::recorder::{changed_settings, dictionary, seconds};
use crate::viewport::Viewport;

/// XaoS allows this many files inside each other.
const DEEPEST_INCLUDE: usize = 10;
/// Stops files that include each other over and over.
const MOST_COMMANDS: usize = 200_000;
/// The greatest zoom step for each frame of 50 ms, `MAXSTEP` in XaoS.
const NORMAL_ZOOM_STEP: f64 = 0.024;
const NORMAL_LETTERS_PER_SECOND: f64 = 15.0;
/// Below this width, coordinates need more digits than a JavaScript number holds.
const NUMBER_PRECISION_SPAN: f64 = 1e-6;

const LINE_WHITE: &str = "#f5f7fc";
const LINE_BLACK: &str = "#101218";
const RED: &str = "#ff7070";

/// Commands whose failure refuses the file. A user formula that doesn't compile would leave
/// another formula in its place.
const REFUSED_ON_ERROR: &[&str] = &["usrform", "usrformInit"];

/// Commands that only control the program, or that don't change the picture.
const HARMLESS: &[&str] = &[
    "fastmode",
    "threads",
    "speedup",
    "fixedstep",
    "recalculate",
    "interrupt",
    "status",
    "ministatus",
    "cartesiangrid",
    "inhibittextoutput",
];

type Point = (BigFixed, BigFixed);

#[derive(Clone, Copy, Debug, Default, PartialEq)]
enum TextColor {
    #[default]
    White,
    Black,
    Red,
}

#[derive(Clone, Debug, PartialEq)]
struct Caption {
    text: String,
    align: &'static str,
    color: TextColor,
}

#[derive(Clone, Debug)]
struct Line {
    id: usize,
    ends: JsonValue,
    color: TextColor,
    /// Whether the script has added it.
    added: bool,
}

/// What moves by itself during a pause, so that the script can't know its value afterwards.
#[derive(Clone, Copy, Debug, Default)]
struct Parts {
    view: bool,
    angle: bool,
    phase: bool,
}

#[derive(Clone, Copy, Debug, PartialEq)]
struct Zoom {
    x: f64,
    y: f64,
    /// Negative speeds zoom out.
    speed: f64,
}

/// Where the next pause leads.
#[derive(Clone, Debug, Default)]
struct Destinations {
    view: Option<Viewport>,
    /// `moveview` keeps the size of the view.
    keeps_span: bool,
    julia: Option<Point>,
    angle: Option<f64>,
    lines: BTreeMap<i64, JsonValue>,
}

/// Start and stop times of `smoothmorph` in seconds.
#[derive(Clone, Copy, Debug, Default)]
struct Ramps {
    view: (f64, f64),
    julia: (f64, f64),
    angle: (f64, f64),
    line: (f64, f64),
}

struct Importer<'a> {
    neighbors: &'a mut dyn Neighbors,
    catalog: Option<HashMap<String, String>>,
    steps: Vec<Step>,
    warnings: Vec<String>,
    command_count: usize,

    // ---- What XaoS would show ----
    /// Its mode is only filled in by [`Self::show`].
    state: SessionState,
    seed: Point,
    is_julia: bool,
    preview: bool,
    edges: [bool; 2],
    turning: bool,
    fast_rotation: bool,
    /// Degrees per second, also while nothing turns.
    turning_speed: f64,
    /// 1 zooms in and -1 zooms out.
    zooming: f64,
    zoom_center: (f64, f64),
    zoom_step: f64,
    hidden: bool,
    /// At the top, middle and bottom.
    captions: [Option<Caption>; 3],
    lines: BTreeMap<i64, Line>,

    // ---- What later commands use ----
    line_key: i64,
    color: TextColor,
    text_row: usize,
    text_align: &'static str,
    unread: String,
    letters_per_second: f64,
    ramps: Ramps,
    next: Destinations,
    next_line_id: usize,
    /// The text and the initial value that `(formula 'user)` uses.
    user_formula: (String, String),

    // ---- What the script has shown ----
    shown: SessionState,
    shown_preview: Option<Point>,
    shown_zoom: Option<Zoom>,
    shown_hidden: bool,
    shown_captions: [Option<Caption>; 3],
    removed_lines: Vec<usize>,
    /// Has moved since the script set it.
    drifted: Parts,
    /// A command has set it since the last pause.
    set: Parts,
    /// The view was only changed by `animateview`.
    smooth: bool,
    /// A palette shift from a position that the script can't know.
    extra_shift: f32,
}

pub fn run(text: &str, name: &str, neighbors: &mut dyn Neighbors) -> Result<Imported, String> {
    let mut importer = Importer::new(neighbors);
    importer.initialize();
    importer.run_file(text, None, 0)?;
    importer.finish(name)
}

// ---- Arguments --------------------------------------------------------------------------

/// The arguments of a command. A problem is reported as a warning, and the command is skipped.
struct Arguments<'a> {
    command: &'a Command,
}

impl Arguments<'_> {
    fn text(&self, index: usize) -> Result<&str, String> {
        self.command
            .arguments
            .get(index)
            .map(String::as_str)
            .ok_or_else(|| "a value is missing".to_string())
    }

    fn number(&self, index: usize) -> Result<f64, String> {
        let text = self.text(index)?;
        text.parse::<f64>()
            .ok()
            .filter(|value| value.is_finite())
            .ok_or_else(|| format!("'{text}' isn't a number"))
    }

    fn integer(&self, index: usize) -> Result<i64, String> {
        Ok(self.number(index)? as i64)
    }

    fn seconds(&self, index: usize) -> Result<f64, String> {
        Ok((self.number(index)? / 1e6).max(0.0))
    }

    fn on(&self, index: usize) -> Result<bool, String> {
        match self.text(index)? {
            "#t" => Ok(true),
            "#f" => Ok(false),
            other => Err(format!("'{other}' should be #t or #f")),
        }
    }

    fn coordinate(&self, index: usize, limbs: usize) -> Result<BigFixed, String> {
        let text = self.text(index)?;
        let limbs = limbs.max(BigFixed::required_frac_limbs_for_decimal(text));
        BigFixed::from_decimal_str(text, limbs)
    }

    fn point(&self) -> Result<Point, String> {
        Ok((self.coordinate(0, 2)?, self.coordinate(1, 2)?))
    }

    fn view(&self) -> Result<Viewport, String> {
        let span = |index| {
            let span = self.number(index)?;
            if span > 0.0 {
                Ok(span.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN))
            } else {
                Err("the size of the view must be positive".to_string())
            }
        };
        let (span_x, span_y) = (span(2)?, span(3)?);
        let limbs = BigFixed::required_frac_limbs(span_x.min(span_y));
        let (x, y) = (self.coordinate(0, limbs)?, self.coordinate(1, limbs)?);
        let limbs = x.frac_limbs().max(y.frac_limbs());
        let mut view =
            Viewport::at_high_precision(x.with_precision(limbs), y.with_precision(limbs), span_x);
        // XaoS rounds the two sizes of a square view differently.
        if (span_y - span_x).abs() > span_x * 1e-12 {
            view.span_y = span_y;
        }
        Ok(view)
    }

    /// The two ends of a line.
    fn line(&self) -> Result<JsonValue, String> {
        let mode = self.text(0)?;
        let end = |first| {
            let (x, y) = (self.number(first)?, self.number(first + 1)?);
            let point = |x_name: &str, y_name: &str| {
                vec![
                    (x_name.to_string(), JsonValue::Number(x)),
                    (y_name.to_string(), JsonValue::Number(y)),
                ]
            };
            Ok::<_, String>(JsonValue::Object(match mode {
                "screen" => point("x", "y"),
                "scaled" => {
                    let mut point = point("x", "y");
                    point.push(("space".into(), JsonValue::String("square".into())));
                    point
                }
                "fractal" => point("re", "im"),
                _ => return Err(format!("unknown line position '{mode}'")),
            }))
        };
        Ok(JsonValue::Object(vec![
            ("from".into(), end(1)?),
            ("to".into(), end(3)?),
        ]))
    }

    fn choice<T: Copy>(&self, index: usize, choices: &[(&str, T)]) -> Result<T, String> {
        let text = self.text(index)?;
        choices
            .iter()
            .find(|(name, _)| *name == text)
            .map(|(_, value)| *value)
            .ok_or_else(|| format!("unknown value '{text}'"))
    }

    /// Looks up XaoS's number of a coloring mode.
    fn mode<T: Copy>(&self, modes: &[(&str, T)]) -> Result<T, String> {
        let number = self.integer(0)?;
        usize::try_from(number)
            .ok()
            .and_then(|number| modes.get(number))
            .map(|(_, mode)| *mode)
            .ok_or_else(|| format!("unknown mode {number}"))
    }
}

/// The user formula and its initial value at the start and after `(initstate)`. XaoS parses
/// the default formula again there. Its source also sets the initial value to `0`, but files
/// saved by XaoS 4.3 without `usrformInit` only draw as intended with a blank one.
fn initial_user_formula() -> (String, String) {
    (UserFormula::DEFAULT_FORMULA.into(), String::new())
}

/// Whether `outcoloring 10` means true color in this file. XaoS 4 gave the number to smooth log.
fn has_old_color_modes(text: &str) -> bool {
    let text = text.to_ascii_lowercase();
    // The version is at the top. Further down, a caption may mention another one.
    let header = text.split_once('(').map_or(text.as_str(), |(header, _)| header);
    if header.contains("xaos 4.") {
        return false;
    }
    if text.contains("xaos 3.") || text.contains("xaos pre-3.") {
        return true;
    }
    !text.contains("xaos 4.")
        && !text.contains("smoothlog")
        && ["(outtcoloring", "(intcoloring", "(incoloring 10)"]
            .iter()
            .any(|command| text.contains(command))
}

// ---- Values for the script --------------------------------------------------------------

/// Drops digits that don't matter, so that coordinates become plain numbers where possible.
fn plain_number(value: &JsonValue, rounded: bool) -> JsonValue {
    if let Some(text) = value.as_str() {
        if let Ok(number) = text.parse::<f64>() {
            if rounded || number.to_string() == text {
                return JsonValue::Number(number);
            }
        }
    }
    value.clone()
}

/// Simplifies the coordinates in `section`, such as a view or a Julia seed.
fn simplify_point(section: &JsonValue, rounded: bool) -> JsonValue {
    match section.as_object() {
        Some(entries) => JsonValue::Object(
            entries
                .iter()
                .map(|(key, value)| (key.clone(), plain_number(value, rounded)))
                .collect(),
        ),
        None => section.clone(),
    }
}

fn number(value: f64) -> JsonValue {
    JsonValue::Number(value)
}

/// Removes a setting, so that it counts as changed. An empty `key` removes the whole section.
fn forget(scene: &mut JsonValue, section: &str, key: &str) {
    let JsonValue::Object(sections) = scene else {
        return;
    };
    if key.is_empty() {
        sections.retain(|(name, _)| name != section);
    } else if let Some((_, JsonValue::Object(entries))) =
        sections.iter_mut().find(|(name, _)| name == section)
    {
        entries.retain(|(name, _)| name != key);
    }
}

fn same_point(a: &Option<Point>, b: &Option<Point>) -> bool {
    match (a, b) {
        (Some(a), Some(b)) => a.0.exact_eq(&b.0) && a.1.exact_eq(&b.1),
        (None, None) => true,
        _ => false,
    }
}

impl<'a> Importer<'a> {
    fn new(neighbors: &'a mut dyn Neighbors) -> Self {
        let zero = || BigFixed::zero(2);
        Self {
            neighbors,
            catalog: None,
            steps: Vec::new(),
            warnings: Vec::new(),
            command_count: 0,
            state: SessionState::default(),
            seed: (zero(), zero()),
            is_julia: false,
            preview: false,
            edges: [false; 2],
            turning: false,
            fast_rotation: false,
            turning_speed: 10.0,
            zooming: 0.0,
            zoom_center: (0.0, 0.0),
            zoom_step: NORMAL_ZOOM_STEP,
            hidden: false,
            captions: [None, None, None],
            lines: BTreeMap::new(),
            line_key: 0,
            color: TextColor::White,
            text_row: 1,
            text_align: "center",
            unread: String::new(),
            letters_per_second: NORMAL_LETTERS_PER_SECOND,
            ramps: Ramps::default(),
            next: Destinations::default(),
            next_line_id: 1,
            user_formula: initial_user_formula(),
            shown: SessionState::default(),
            shown_preview: None,
            shown_zoom: None,
            shown_hidden: false,
            shown_captions: [None, None, None],
            removed_lines: Vec::new(),
            drifted: Parts::default(),
            set: Parts::default(),
            smooth: false,
            extra_shift: 0.0,
        }
    }

    // ---- Commands -----------------------------------------------------------------------

    fn run_file(&mut self, text: &str, file: Option<&str>, depth: usize) -> Result<(), String> {
        let old_modes = has_old_color_modes(text);
        let place = |problem: String| match file {
            Some(file) => format!("{file}, {problem}"),
            None => problem,
        };
        for command in Commands::new(text) {
            let command = command.map_err(place)?;
            self.command_count += 1;
            if self.command_count > MOST_COMMANDS {
                return Err(format!("it has more than {MOST_COMMANDS} commands"));
            }
            let arguments = Arguments { command: &command };
            let result = if command.name == "load" {
                match self.include(&arguments, depth) {
                    // A damaged file ends the import, but a missing one doesn't.
                    Ok(Some((name, text))) => {
                        self.run_file(&text, Some(&name), depth + 1)?;
                        Ok(())
                    }
                    Ok(None) => {
                        return Err(place(format!(
                            "line {}: files are included more than {DEEPEST_INCLUDE} levels deep",
                            command.line
                        )));
                    }
                    Err(problem) => Err(problem),
                }
            } else {
                self.execute(&command.name, &arguments, old_modes)
            };
            if let Err(problem) = result {
                // Another formula would be a different picture, so the file is refused.
                if REFUSED_ON_ERROR.contains(&command.name.as_str()) {
                    return Err(place(format!(
                        "line {}: {}: {problem}",
                        command.line, command.name
                    )));
                }
                self.warnings.push(place(format!(
                    "line {}: {}: {problem}",
                    command.line, command.name
                )));
            }
        }
        Ok(())
    }

    /// Returns nothing if the files are nested too deeply.
    fn include(
        &mut self,
        arguments: &Arguments,
        depth: usize,
    ) -> Result<Option<(String, String)>, String> {
        let name = arguments.text(0)?;
        if name.is_empty() || name.starts_with('.') || name.contains(['/', '\\', ':']) {
            return Err(format!("'{name}' isn't in the same folder"));
        }
        if depth == DEEPEST_INCLUDE {
            return Ok(None);
        }
        let bytes = self
            .neighbors
            .include(name)
            .map_err(|problem| format!("can't open '{name}': {problem}"))?;
        Ok(Some((name.to_string(), decode(&bytes).into_owned())))
    }

    fn execute(&mut self, name: &str, args: &Arguments, old_modes: bool) -> Result<(), String> {
        let state = &mut self.state;
        match name {
            // ---- The fractal ----
            "initstate" => self.initialize(),
            "formula" => self.set_formula(args.text(0)?)?,
            "usrform" => self.set_user_formula(args.text(0)?.into(), self.user_formula.1.clone())?,
            "usrformInit" => {
                self.set_user_formula(self.user_formula.0.clone(), args.text(0)?.into())?;
            }
            "plane" => {
                let number = args.integer(0)?;
                state.plane = *usize::try_from(number)
                    .ok()
                    .and_then(|number| PlaneTransform::ALL.get(number))
                    .ok_or_else(|| format!("unknown plane {number}"))?;
            }
            "julia" => {
                self.is_julia = args.on(0)?;
                self.preview &= !self.is_julia;
            }
            "fastjulia" => self.preview = args.on(0)? && !self.is_julia,
            "juliaseed" => self.seed = args.point()?,
            "perturbation" => {
                let offset = (args.number(0)?, args.number(1)?);
                let limit = |value: f64| value.clamp(-MAX_Z0_OFFSET, MAX_Z0_OFFSET);
                state.z0_offset = (limit(offset.0), limit(offset.1));
                if state.z0_offset != offset {
                    return Err(format!(
                        "reduced to {MAX_Z0_OFFSET}, the most that works here"
                    ));
                }
            }
            "view" | "animateview" => {
                state.viewport = args.view()?;
                self.smooth = name == "animateview" && (self.smooth || !self.set.view);
                self.set.view = true;
            }
            "angle" => {
                state.angle_rad = args.number(0)?.to_radians();
                self.set.angle = true;
            }
            "maxiter" => {
                let limit = args.number(0)?.clamp(1.0, f64::from(MAX_ITERATION_LIMIT));
                state.calculation.manual_max_iterations = Some(limit as u32);
            }
            "bailout" => state.calculation.bailout_radius_sq = args.number(0)?.max(0.0),
            "periodicity" => state.calculation.use_periodicity = args.on(0)?,
            "range" => {
                // XaoS uses large numbers for no limit.
                let range = args.integer(0)?;
                state.calculation.adaptive_solid_guess = range > 8;
                if range <= 8 {
                    let range = if range <= 1 { 0 } else { range as usize };
                    state.calculation.solid_guess_range = range;
                }
            }

            // ---- Colors ----
            "outcoloring" => {
                let mut mode = args.mode(OUTSIDE)?;
                if mode == OutColorMode::DistanceEst {
                    return Err("unknown mode 12".into());
                }
                if mode == OutColorMode::SmoothLog && old_modes {
                    mode = OutColorMode::TrueColor;
                }
                state.palette.coloring.out_mode = mode;
                state.palette.smooth_coloring = mode == OutColorMode::Smooth;
            }
            "incoloring" => state.palette.coloring.in_mode = args.mode(INSIDE)?,
            "outtcoloring" => state.palette.coloring.out_tcolor = args.mode(TRUE_COLOR)?,
            "intcoloring" => state.palette.coloring.in_tcolor = args.mode(TRUE_COLOR)?,
            "palette" => {
                let algorithm = match args.integer(0)? {
                    0 => None,
                    1 => Some(PaletteAlgorithm::Xaos0),
                    2 => Some(PaletteAlgorithm::Xaos1),
                    3 => Some(PaletteAlgorithm::Xaos2),
                    other => return Err(format!("unknown palette type {other}")),
                };
                // Negative seeds wrap around like XaoS's 32-bit numbers.
                let seed = args.integer(1)? as u32;
                let shift = args.number(2).unwrap_or(0.0);
                self.set_palette(algorithm.map(|algorithm| (seed, algorithm)), None, shift);
            }
            "defaultpalette" => self.set_palette(None, None, args.number(0)?),
            "palettecolors" => {
                let mut stops = Vec::with_capacity(31);
                for index in 0..31 {
                    let text = args.text(index)?;
                    let hex = text.trim_start_matches('#');
                    let color = u32::from_str_radix(hex, 16)
                        .ok()
                        .filter(|_| hex.len() == 6)
                        .ok_or_else(|| format!("'{text}' isn't a color"))?;
                    stops.push([(color >> 16) as u8, (color >> 8) as u8, color as u8]);
                }
                let mut colors = PaletteSpec::from_even_stops(
                    "XaoS",
                    &stops,
                    DEFAULT_SEGMENT_SIZE,
                    InterpolationSpace::Srgb,
                );
                colors.interior_rgb = stops[0];
                self.set_palette(None, Some(colors), 0.0);
            }
            "shiftpalette" => {
                let shift = args.number(0)? as f32;
                if self.drifted.phase && !self.set.phase {
                    self.extra_shift += shift;
                } else {
                    state.palette.phase += shift;
                    self.set.phase = true;
                }
            }
            "cycling" => state.palette.cycle_enabled = args.on(0)?,
            "cyclingspeed" => {
                let speed = args.number(0)?;
                let limited = speed.clamp(-MAX_CYCLE_SPEED, MAX_CYCLE_SPEED);
                state.palette.cycle_speed = limited as f32;
                if limited != speed {
                    return Err(format!("reduced to {limited}, the most that works here"));
                }
            }
            "filter" => self.set_filter(args.text(0)?, args.on(1)?)?,

            // ---- Movement ----
            "morphview" => {
                self.next.view = Some(args.view()?);
                self.next.keeps_span = false;
            }
            "moveview" => {
                let mut view = state.viewport.clone();
                let limbs = view.center_x.frac_limbs();
                let (x, y) = (args.coordinate(0, limbs)?, args.coordinate(1, limbs)?);
                let limbs = x.frac_limbs().max(y.frac_limbs());
                (view.center_x, view.center_y) = (x.with_precision(limbs), y.with_precision(limbs));
                self.next.view = Some(view);
                self.next.keeps_span = true;
            }
            "morphjulia" => self.next.julia = Some(args.point()?),
            "morphangle" => self.next.angle = Some(args.number(0)?.to_radians()),
            "smoothmorph" => {
                let ramps = (args.seconds(1)?, args.seconds(2)?);
                match args.text(0)? {
                    "view" => self.ramps.view = ramps,
                    "julia" => self.ramps.julia = ramps,
                    "angle" => self.ramps.angle = ramps,
                    "line" => self.ramps.line = ramps,
                    other => return Err(format!("unknown value '{other}'")),
                }
            }
            "autorotate" => {
                self.turning = args.on(0)?;
                self.update_rotation();
            }
            "fastrotate" => {
                self.fast_rotation = args.on(0)?;
                // XaoS can only turn a picture in this mode.
                self.turning &= self.fast_rotation;
                self.update_rotation();
            }
            "rotationspeed" => {
                let speed = args.number(0)?;
                self.turning_speed = speed.clamp(-360.0, 360.0);
                self.update_rotation();
                if self.turning_speed != speed {
                    return Err("reduced to 360 degrees per second".into());
                }
            }
            "zoom" => self.zooming = 1.0,
            "unzoom" => self.zooming = -1.0,
            "stop" => self.zooming = 0.0,
            "zoomcenter" => self.zoom_center = (args.number(0)?, args.number(1)?),
            "maxstep" => self.zoom_step = args.number(0)?,
            "speed" => {
                let speed = args.number(0)?.max(0.0);
                self.zoom_step = NORMAL_ZOOM_STEP * if speed >= 100.0 { 1.0 } else { speed };
            }

            // ---- Text and lines ----
            "text" => self.set_text(args.text(0)?.to_string()),
            "message" => {
                let key = args.text(0)?.to_string();
                if self.catalog.is_none() {
                    let text = self.neighbors.catalog();
                    let messages = text.map(|text| read_catalog(&decode(&text)));
                    self.catalog = Some(messages.unwrap_or_default());
                }
                let catalog = self.catalog.as_ref().filter(|catalog| !catalog.is_empty());
                let message = catalog.and_then(|catalog| catalog.get(&key)).cloned();
                let missing = catalog.is_none();
                self.set_text(message.clone().unwrap_or(key.clone()));
                if missing {
                    return Err(format!("no message catalog, so '{key}' is shown instead"));
                } else if message.is_none() {
                    return Err(format!("'{key}' isn't in the message catalog"));
                }
            }
            "textposition" => {
                let align =
                    args.choice(0, &["left", "center", "right"].map(|name| (name, name)))?;
                let row = args.choice(1, &[("top", 0), ("middle", 1), ("bottom", 2)])?;
                (self.text_align, self.text_row) = (align, row);
            }
            "color" => {
                self.color = args.choice(
                    0,
                    &[
                        ("white", TextColor::White),
                        ("black", TextColor::Black),
                        ("red", TextColor::Red),
                    ],
                )?;
            }
            "letterspersec" | "letters" => self.letters_per_second = args.number(0)?.max(1.0),
            "clearscreen" => {
                self.clear_overlay();
                self.hidden = true;
            }
            "display" => {
                self.clear_overlay();
                self.hidden = false;
            }
            "line" => {
                let ends = args.line()?;
                self.remove_line(self.line_key);
                let line = Line {
                    id: self.next_line_id,
                    ends,
                    color: self.color,
                    added: false,
                };
                self.next_line_id += 1;
                self.lines.insert(self.line_key, line);
                self.line_key += 1;
            }
            "morphline" | "morphlastline" => {
                let ends = args.line()?;
                if name == "morphlastline" {
                    self.line_key -= 1;
                }
                if !self.lines.contains_key(&self.line_key) {
                    return Err(format!("line {} doesn't exist", self.line_key));
                }
                self.next.lines.insert(self.line_key, ends);
                self.line_key += 1;
            }
            "linekey" => self.line_key = args.integer(0)?,
            "clearline" => {
                self.remove_line(self.line_key);
                self.line_key += 1;
            }
            "clearlines" => self.clear_lines(),

            // ---- Time ----
            "usleep" => self.pause(Duration::Seconds(args.seconds(0)?)),
            "textsleep" => {
                let text = std::mem::take(&mut self.unread);
                let rate = self.letters_per_second;
                self.pause(if text.is_empty() {
                    Duration::Seconds(0.5)
                } else {
                    Duration::Reading {
                        text,
                        letters_per_second: (rate != NORMAL_LETTERS_PER_SECOND).then_some(rate),
                    }
                });
            }
            "wait" => {
                self.arrive();
                self.show();
                if !matches!(self.steps.last(), Some(Step::WaitComplete)) {
                    self.steps.push(Step::WaitComplete);
                }
                self.drift();
            }
            _ if HARMLESS.contains(&name) => {}
            _ => return Err("this command isn't supported".into()),
        }
        Ok(())
    }

    /// What XaoS starts with, and returns to with `(initstate)`.
    fn initialize(&mut self) {
        let mut state = SessionState::default();
        state.calculation.manual_max_iterations = Some(170);
        state.calculation.bailout_radius_sq = 4.0;
        state.palette.smooth_coloring = false;
        state.palette.cycle_speed = 30.0;
        let coloring = &mut state.palette.coloring;
        coloring.out_mode = OutColorMode::Iter;
        coloring.in_mode = InColorMode::Zero;
        coloring.out_tcolor = TrueColorMode::Black;
        coloring.in_tcolor = TrueColorMode::Black;
        self.state = state;
        self.edges = [false; 2];
        self.turning = false;
        self.fast_rotation = false;
        self.turning_speed = 10.0;
        self.zoom_step = NORMAL_ZOOM_STEP;
        self.preview = false;
        self.color = TextColor::White;
        self.text_row = 1;
        self.text_align = "center";
        self.ramps = Ramps::default();
        self.clear_overlay();
        self.hidden = false;
        self.set.phase = true;
        self.extra_shift = 0.0;
        self.user_formula = initial_user_formula();
        let _ = self.set_formula("mandel");
    }

    /// Resets the view, mode, seed and rotation, but keeps the bailout. XaoS only resets the
    /// perturbation if both of its parts are set.
    fn set_formula(&mut self, name: &str) -> Result<(), String> {
        let formula = if name.trim().eq_ignore_ascii_case(Formula::USER_SHORTNAME) {
            let (text, initial) = &self.user_formula;
            Formula::from_text(text, Some(initial)).map_err(|(_, problem)| problem)?
        } else {
            Formula::built_in_named(name)?
        };
        let meta = formula.meta();
        let state = &mut self.state;
        state.viewport = formula.default_viewport();
        state.formula = formula;
        state.angle_rad = 0.0;
        if state.z0_offset.0 != 0.0 && state.z0_offset.1 != 0.0 {
            state.z0_offset = (0.0, 0.0);
        }
        self.is_julia = meta.default_mode().is_julia();
        self.preview &= !self.is_julia;
        self.seed = (
            BigFixed::from_f64(meta.default_seed.0, 2),
            BigFixed::from_f64(meta.default_seed.1, 2),
        );
        self.set.view = true;
        self.set.angle = true;
        self.smooth = false;
        Ok(())
    }

    /// Changes the text of the user formula and selects it. The view stays if a user formula is
    /// already active. Text with a mistake changes nothing.
    fn set_user_formula(&mut self, text: String, initial: String) -> Result<(), String> {
        let formula = Formula::from_text(&text, Some(&initial)).map_err(|(_, problem)| problem)?;
        self.user_formula = (text, initial);
        if self.state.formula.as_user().is_some() {
            self.state.formula = formula;
            Ok(())
        } else {
            self.set_formula(Formula::USER_SHORTNAME)
        }
    }

    fn set_palette(
        &mut self,
        random: Option<(u32, PaletteAlgorithm)>,
        colors: Option<PaletteSpec>,
        shift: f64,
    ) {
        let palette = &mut self.state.palette;
        palette.preset_index = 0;
        palette.procedural_seed = random;
        palette.custom_spec = colors;
        palette.phase = shift as f32;
        self.set.phase = true;
        self.extra_shift = 0.0;
    }

    fn set_filter(&mut self, name: &str, on: bool) -> Result<(), String> {
        let filters = &mut self.state.filters;
        match name {
            "edge" | "edge2" => {
                self.edges[usize::from(name == "edge2")] = on;
                filters.edge.enabled = self.edges[0] || self.edges[1];
                filters.edge.mode = if self.edges[0] {
                    EdgeMode::Xaos1
                } else {
                    EdgeMode::Xaos2
                };
                if self.edges[0] && self.edges[1] {
                    return Err("only one of the two edge filters can be on, so 'edge' is".into());
                }
            }
            "emboss" => filters.emboss.enabled = on,
            "threed" | "3d" => filters.set_threed_enabled(on),
            "stereogram" => filters.set_stereogram_enabled(on),
            "starfield" => filters.starfield.enabled = on,
            "anti" => filters.antialias.enabled = on,
            "blur" => filters.motion_blur.enabled = on,
            "palette" => self.state.palette.xaos_c256 = on,
            // It only made slow computers draw faster.
            "interlace" => {}
            // XaoS ignores it too, since it is always on now.
            "truecolor" => {}
            _ => return Err(format!("unknown filter '{name}'")),
        }
        Ok(())
    }

    fn update_rotation(&mut self) {
        let speed = if self.turning {
            self.turning_speed
        } else {
            0.0
        };
        self.state.filters.rotate.continuous_speed_rad = speed.to_radians();
    }

    fn set_text(&mut self, text: String) {
        self.captions[self.text_row] = (!text.is_empty()).then(|| Caption {
            text: text.clone(),
            align: self.text_align,
            color: self.color,
        });
        self.unread = text;
    }

    fn remove_line(&mut self, key: i64) {
        self.next.lines.remove(&key);
        if let Some(line) = self.lines.remove(&key).filter(|line| line.added) {
            self.removed_lines.push(line.id);
        }
    }

    fn clear_lines(&mut self) {
        for key in self.lines.keys().copied().collect::<Vec<_>>() {
            self.remove_line(key);
        }
        self.line_key = 0;
    }

    fn clear_overlay(&mut self) {
        self.captions = [None, None, None];
        self.clear_lines();
    }

    // ---- Pauses -------------------------------------------------------------------------

    /// Shows what the commands so far have set, then waits or moves for some time.
    fn pause(&mut self, duration: Duration) {
        let duration = match duration {
            Duration::Seconds(time) => Duration::Seconds(seconds(time)),
            reading => reading,
        };
        if duration == Duration::Seconds(0.0) {
            self.show();
            self.arrive();
            return;
        }
        self.show();
        let morphs = self.take_morphs();
        self.steps.push(if morphs.is_empty() {
            Step::Sleep(duration)
        } else {
            Step::Morph { morphs, duration }
        });
        self.drift();
    }

    /// Notes what moved by itself during a pause.
    fn drift(&mut self) {
        self.drifted.view |= self.shown_zoom.is_some();
        let rotate = &self.state.filters.rotate;
        self.drifted.angle |= rotate.continuous_speed_rad != 0.0;
        let palette = &self.state.palette;
        self.drifted.phase |= palette.cycle_enabled && palette.cycle_speed != 0.0;
    }

    /// Jumps to the destinations of the pending movements without taking time.
    fn arrive(&mut self) {
        let next = std::mem::take(&mut self.next);
        if let Some(view) = next.view {
            if next.keeps_span && self.drifted.view && !self.set.view {
                self.show_center(&view);
            } else {
                self.smooth = !self.set.view || self.smooth;
                self.state.viewport = view;
                self.set.view = true;
            }
        }
        if let Some(seed) = next.julia {
            self.seed = seed;
        }
        if let Some(angle) = next.angle {
            self.state.angle_rad = angle;
            self.set.angle = true;
        }
        for (key, ends) in next.lines {
            let Some(line) = self.lines.get_mut(&key) else {
                continue;
            };
            line.ends = ends.clone();
            if line.added {
                self.steps.push(Step::MoveLine { id: line.id, ends });
            }
        }
    }

    /// Moves the center of a view whose size isn't known.
    fn show_center(&mut self, view: &Viewport) {
        self.state.viewport = view.clone();
        self.shown.viewport = view.clone();
        self.steps
            .push(Step::SetViewSmoothly(self.view_value(true)));
    }

    /// The current view as an argument for the script.
    fn view_value(&self, without_span: bool) -> JsonValue {
        let mut scene = dictionary(&self.state);
        if without_span {
            forget(&mut scene, "view", "span");
            forget(&mut scene, "view", "spanY");
        }
        let view = scene.get("view").cloned().unwrap_or(JsonValue::Null);
        simplify_point(&view, self.rounds_coordinates())
    }

    fn rounds_coordinates(&self) -> bool {
        let view = &self.state.viewport;
        view.span_x.min(view.span_y) > NUMBER_PRECISION_SPAN
    }

    fn seed_value(&self) -> JsonValue {
        let limit = |part: &BigFixed| {
            plain_number(
                &JsonValue::String(part.to_decimal_string(part.frac_limbs() * 19)),
                false,
            )
        };
        JsonValue::Object(vec![
            ("re".into(), limit(&self.seed.0)),
            ("im".into(), limit(&self.seed.1)),
        ])
    }

    /// Turns the pending destinations into morphs, and moves on to them.
    fn take_morphs(&mut self) -> Vec<Morph> {
        let next = std::mem::take(&mut self.next);
        let ramps = self.ramps;
        let mut morphs = Vec::new();
        let mut add = |target, (rise, fall): (f64, f64)| {
            let ramps = (rise > 0.0 || fall > 0.0).then_some((rise, fall));
            morphs.push(Morph { target, ramps });
        };
        if let Some(view) = next.view {
            let without_span = next.keeps_span && self.drifted.view;
            self.state.viewport = view.clone();
            self.shown.viewport = view;
            self.drifted.view = without_span;
            add(MorphTarget::View(self.view_value(without_span)), ramps.view);
        }
        if let Some(seed) = next.julia {
            self.seed = seed;
            if self.is_julia || self.preview {
                add(MorphTarget::Julia(self.seed_value()), ramps.julia);
            }
            if self.is_julia {
                self.shown.mode = self.mode();
            }
            self.shown_preview = self.wanted_preview();
        }
        if let Some(angle) = next.angle {
            self.state.angle_rad = angle;
            self.shown.angle_rad = angle;
            let rotate = &mut self.shown.filters.rotate;
            if !rotate.enabled && angle != 0.0 {
                // The studio does the same when a rotation starts.
                rotate.mode = RotateMode::ExactAnalytic;
                rotate.enabled = true;
            }
            self.drifted.angle = false;
            add(MorphTarget::Rotation(angle.to_degrees()), ramps.angle);
        }
        for (key, ends) in next.lines {
            if let Some(line) = self.lines.get_mut(&key) {
                line.ends = ends.clone();
                add(MorphTarget::Line { id: line.id, ends }, ramps.line);
            }
        }
        morphs
    }

    fn mode(&self) -> FractalMode {
        if self.is_julia {
            FractalMode::Julia {
                seed_re: self.seed.0.clone(),
                seed_im: self.seed.1.clone(),
            }
        } else {
            FractalMode::Parameter
        }
    }

    fn wanted_preview(&self) -> Option<Point> {
        self.preview.then(|| self.seed.clone())
    }

    fn wanted_zoom(&self) -> Option<Zoom> {
        // Our speed 1 is XaoS's normal step.
        let rate = (1.0 - self.zoom_step.clamp(0.0, 0.9)).ln() / (1.0 - NORMAL_ZOOM_STEP).ln();
        let (x, y) = self.zoom_center;
        (self.zooming != 0.0 && rate > 0.0).then(|| Zoom {
            x,
            y,
            speed: self.zooming * seconds(rate).clamp(0.05, 16.0),
        })
    }

    /// Writes what has changed since the last pause.
    fn show(&mut self) {
        self.finish_reading();
        self.show_scene();

        let preview = self.wanted_preview();
        if !same_point(&preview, &self.shown_preview) {
            let seed = match preview {
                Some(_) => self.seed_value().to_script_string(),
                None => "null".into(),
            };
            self.call(format!("xaos.setJuliaPreview({seed});"));
            self.shown_preview = preview;
        }

        let zoom = self.wanted_zoom();
        if zoom != self.shown_zoom {
            self.call(match zoom {
                Some(Zoom { x, y, speed }) => {
                    let toward =
                        JsonValue::Object(vec![("re".into(), number(x)), ("im".into(), number(y))]);
                    let mut options = vec![("toward".to_string(), toward)];
                    if speed < 0.0 {
                        options.push(("direction".into(), JsonValue::String("out".into())));
                    }
                    if speed.abs() != 1.0 {
                        options.push(("speed".into(), number(speed.abs())));
                    }
                    let options = JsonValue::Object(options).to_script_string();
                    format!("xaos.startZoom({options});")
                }
                None => "xaos.stopZoom();".into(),
            });
            self.shown_zoom = zoom;
        }

        self.show_overlay();
    }

    fn call(&mut self, statement: String) {
        self.steps.push(Step::Call(statement));
    }

    fn show_scene(&mut self) {
        self.state.mode = self.mode();
        let turning = self.state.filters.rotate.continuous_speed_rad != 0.0;
        let angle = self.state.angle_rad;
        let rotate = &mut self.state.filters.rotate;
        rotate.angle_rad = angle;
        rotate.enabled = turning || angle != 0.0;
        if turning || self.fast_rotation {
            rotate.mode = RotateMode::FastBilinear;
        } else if angle != 0.0 || self.drifted.angle {
            rotate.mode = RotateMode::ExactAnalytic;
        }

        let now = dictionary(&self.state);
        let mut before = dictionary(&self.shown);
        let set = std::mem::take(&mut self.set);
        // A new view is always written in full, which is easier to read and edit.
        let moved = before.get("view") != now.get("view");
        if moved || (set.view && self.drifted.view) {
            forget(&mut before, "view", "");
            self.drifted.view = false;
        }
        if set.angle && self.drifted.angle {
            forget(&mut before, "rotation", "angle");
            self.drifted.angle = false;
        }
        if set.phase && self.drifted.phase {
            forget(&mut before, "palette", "phase");
            self.drifted.phase = false;
        }
        if self.fast_rotation
            && self.state.filters.rotate.enabled
            && !self.shown.filters.rotate.enabled
        {
            // Turning starts with the best quality for its kind, unless a quality is given.
            forget(&mut before, "rotation", "quality");
        }
        let mut changes = changed_settings(&before, &now, &[]);
        let smooth = std::mem::take(&mut self.smooth);
        let rounded = self.rounds_coordinates();
        if let JsonValue::Object(sections) = &mut changes {
            for (section, value) in sections.iter_mut() {
                match section.as_str() {
                    "view" => *value = simplify_point(value, rounded),
                    "julia" => *value = simplify_point(value, false),
                    _ => {}
                }
            }
            let started = !self.steps.is_empty();
            match sections.as_slice() {
                [] => {}
                [(section, view)] if section == "view" && smooth && started => {
                    self.steps.push(Step::SetViewSmoothly(view.clone()));
                }
                _ => {
                    if sections.iter().any(|(section, _)| section == "julia") {
                        self.shown_preview = None;
                    }
                    self.steps.push(Step::SetScene(changes));
                }
            }
        }
        self.shown = self.state.clone();

        let shift = std::mem::take(&mut self.extra_shift);
        if shift != 0.0 {
            self.call(format!(
                "xaos.setPalette({{ phase: xaos.getScene().palette.phase + {shift} }});"
            ));
        }
    }

    fn show_overlay(&mut self) {
        // Lines and captions usually disappear together.
        let removed = std::mem::take(&mut self.removed_lines);
        let none_left = !self.lines.values().any(|line| line.added);
        let texts = self.shown_captions.iter().flatten().count();
        let captions_gone = self
            .shown_captions
            .iter()
            .zip(&self.captions)
            .all(|(shown, wanted)| shown.is_none() || shown != wanted);
        if none_left
            && captions_gone
            && texts + removed.len() > 0
            && (texts != 1 || !removed.is_empty())
        {
            self.call("overlay.clear();".into());
            self.shown_captions = [None, None, None];
        } else if none_left && !removed.is_empty() {
            self.call("overlay.clearLines();".into());
        } else {
            self.steps.extend(removed.into_iter().map(Step::RemoveLine));
        }

        if self.hidden != self.shown_hidden {
            self.shown_hidden = self.hidden;
            let name = if self.hidden { "hide" } else { "show" };
            self.call(format!("overlay.{name}Fractal();"));
        }

        let mut added: Vec<_> = self.lines.values_mut().filter(|line| !line.added).collect();
        added.sort_by_key(|line| line.id);
        for line in added {
            line.added = true;
            let color = match line.color {
                TextColor::White => LINE_WHITE,
                TextColor::Black => LINE_BLACK,
                TextColor::Red => RED,
            };
            let mut entries = line.ends.as_object().unwrap_or_default().to_vec();
            entries.push(("color".into(), JsonValue::String(color.into())));
            self.steps.push(Step::AddLine {
                id: line.id,
                line: JsonValue::Object(entries),
            });
        }

        for row in 0..self.captions.len() {
            if self.shown_captions[row] == self.captions[row] {
                continue;
            }
            let caption = self.captions[row].clone();
            self.steps.push(Step::SetCaption {
                text: caption.as_ref().map(|caption| caption.text.clone()),
                options: caption_options(row, caption.as_ref()),
            });
            self.shown_captions[row] = caption;
        }
    }

    /// `showCaption` says in one line that a caption is shown, read and removed.
    fn finish_reading(&mut self) {
        let [.., Step::SetCaption {
            text: Some(shown),
            options,
        }, Step::Sleep(Duration::Reading {
            text,
            letters_per_second: None,
        })] = self.steps.as_slice()
        else {
            return;
        };
        let Some(row) = self.shown_captions.iter().position(|caption| {
            caption
                .as_ref()
                .is_some_and(|caption| caption.text == *shown)
        }) else {
            return;
        };
        if shown != text || self.captions[row] == self.shown_captions[row] {
            return;
        }
        let step = Step::ShowCaption {
            text: text.clone(),
            options: options.clone(),
        };
        self.steps.truncate(self.steps.len() - 2);
        self.steps.push(step);
        self.shown_captions[row] = None;
    }

    // ---- The end ------------------------------------------------------------------------

    fn finish(mut self, name: &str) -> Result<Imported, String> {
        if self.command_count == 0 {
            return Err("it has no commands".into());
        }
        self.zooming = 0.0;
        self.show();
        let is_position = self.steps.iter().all(|step| {
            matches!(
                step,
                Step::SetScene(_) | Step::Sleep(_) | Step::WaitComplete
            )
        }) && self
            .steps
            .iter()
            .filter(|step| matches!(step, Step::SetScene(_)))
            .count()
            <= 1;
        if is_position {
            // Whole turns only matter to a movement.
            let half_turn = std::f64::consts::PI;
            if self.state.angle_rad.abs() > half_turn {
                let angle = (self.state.angle_rad + half_turn).rem_euclid(2.0 * half_turn);
                self.state.angle_rad = angle - half_turn;
                self.state.filters.rotate.angle_rad = self.state.angle_rad;
            }
            return Ok(Imported {
                content: Content::Position(Box::new(self.state)),
                warnings: self.warnings,
            });
        }
        // XaoS leaves the last caption on the screen, but not the lines.
        self.clear_lines();
        self.hidden = false;
        self.show();
        Ok(Imported {
            content: Content::Script(script::write(name, &self.steps)),
            warnings: self.warnings,
        })
    }
}

fn caption_options(row: usize, caption: Option<&Caption>) -> JsonValue {
    let mut options = Vec::new();
    let mut add = |name: &str, value: &str| {
        options.push((name.to_string(), JsonValue::String(value.to_string())));
    };
    // The bottom and the center are the defaults.
    if row < 2 {
        add("position", ["top", "center"][row]);
    }
    if let Some(caption) = caption {
        if caption.align != "center" {
            add("align", caption.align);
        }
        // Captions have a dark background here, so black text stays white.
        if caption.color == TextColor::Red {
            add("color", RED);
        }
    }
    JsonValue::Object(options)
}
