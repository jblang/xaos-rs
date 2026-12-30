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

//! Pure-`std` persistent TOML user configuration, curated starter bookmarks and saved user
//! formulas.

use std::fs;
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};

use crate::bigfixed::BigFixed;
use crate::formula_compiler::UserFormula;
use crate::fractal::{Formula, FractalMode};
use crate::viewport::Viewport;

use super::position_url::encode_position_url;
use super::{NavigationSettings, SessionState};

/// Saved fractal location bookmark backed by a full-precision position URL.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Bookmark {
    pub name: String,
    pub url: String,
    pub formula_label: String,
    pub zoom_label: String,
}

/// A user formula saved in the gallery. Like a built-in formula, it has a view, a bailout and a
/// mode, with a seed in Julia mode, that selecting it brings.
#[derive(Clone, Debug, PartialEq)]
pub struct SavedFormula {
    pub name: String,
    pub expression: String,
    pub initial: String,
    /// Decimal coordinates of the center, which keep their precision.
    pub x: String,
    pub y: String,
    /// The width and height of the view.
    pub span: f64,
    pub span_y: f64,
    pub bailout_sq: f64,
    /// The seed, as decimals, in Julia mode.
    pub julia: Option<(String, String)>,
}

/// Name, formula, initial value, center and span of each example. They come from the "Formulas
/// to try" tables in the user guide, without the logistic map and Magnet type 1, which are the
/// built-in Lambda and Magnet 1.
const EXAMPLE_FORMULAS: [(&str, &str, &str, &str, f64); 16] = [
    ("McMullen rings", "z^2+c/z", "1", "0", 4.0),
    ("Five ring clusters", "z^4+c/z^2", "1", "0", 3.0),
    ("Glowing circle", "c*(z+1/z)", "1", "0", 5.0),
    ("Cosine map", "c*cos(z)", "0", "0", 12.0),
    ("Hyperbolic sine map", "c*sinh(z)", "1", "0", 8.0),
    ("Exponential map", "c*exp(z)", "0", "1", 10.0),
    ("Cubic multicorn", "(re(z)-i*im(z))^3+c", "0", "0", 4.0),
    ("Phoenix variant", "z^2+c+p*0.5", "0", "0", 4.0),
    ("Sine map", "c*sin(z)", "pi_2", "0", 8.0),
    ("Hearts and clovers", "cos(z)+c", "0", "0", 10.0),
    ("Hyperbolic cosine map", "c*cosh(z)", "0", "0", 6.0),
    ("Ricker map", "c*z*exp(-z)", "1", "9", 22.0),
    ("Spires", "sin(z)*cos(2*z)+c", "0.3", "0", 6.0),
    (
        "Perturbed Mandelbrot",
        "z^2+c+0.1*z^-2",
        "0.1^0.25",
        "0",
        4.0,
    ),
    ("Swollen Mandelbrot", "z^2*exp(z/(z+3))+c", "0", "0", 5.0),
    (
        "Celtic variant",
        "abs(re(z^2)-0.3)+i*im(z^2)+c",
        "0",
        "0",
        5.0,
    ),
];

/// The formulas of the example files that come with XaoS, with their names, views and bailouts²
/// as the importer reads them. The text is rewritten in the usual style, without capitals,
/// implicit products, `powd` or `logn`, and draws the same pixels. Each formula appears once:
/// `dark.xpf` and `skullfrm.xpf` share one, named Skull here with the view of `dark.xpf`,
/// `parjulia2.xpf` repeats `parjulia1.xpf`, and `burnship.xpf` is the built-in Burning Ship.
/// Rotations, planes, palettes and filters are left out, as for built-in formulas.
/// Julia seeds of the examples in Julia mode, by name.
const EXAMPLE_JULIA_SEEDS: [(&str, &str, &str); 1] = [(
    "Eyes",
    "-0.94280443112989110202",
    "-0.004527757333355704461",
)];

const XAOS_EXAMPLE_FORMULAS: [(&str, &str, &str, &str, &str, f64, f64); 11] = [
    ("Alien", "c*z*log(z)", "", "0.537", "0.1449", 4.178, 20.0),
    (
        "Butterfly",
        "z^2+c",
        "sin(re(c))-i*im(c)",
        "-1.747608",
        "-0.00004104505",
        0.009723883,
        4.0,
    ),
    (
        "Circle",
        "log(z^2)/log(5)+c",
        "",
        "-0.3714",
        "0.01315",
        1.778,
        4.0,
    ),
    (
        "Skull",
        "cosh(z^3+c)*sinh(z^1.2)+c",
        "",
        "0.1534",
        "-0.007112",
        2.195,
        4.0,
    ),
    ("Eyes", "exp(z)+c", "", "-0.2878", "-0.1179", 2.066, 4.0),
    (
        "Heart",
        "rtni(z,12,6)*(1-z)+c",
        "",
        "0.88195",
        "-0.012873",
        0.36361,
        4.0,
    ),
    (
        "Helloween",
        "sinh(z^1.2)^2.8+c",
        "",
        "0.1559",
        "0.1831",
        5.607,
        4.0,
    ),
    (
        "Pentafrac",
        "i*log10(z^6)^3+c",
        "",
        "0.1072",
        "0.02068",
        3.225,
        4.0,
    ),
    (
        "Warriormask",
        "sinh(z^1.2)^2.8+c-0.2*p^2",
        "",
        "0.1559",
        "0.1831",
        5.607,
        4.0,
    ),
    (
        "Parjulia",
        "z^5+(0.8+0.4i)*z^4+z",
        "",
        "-0.05729",
        "0.02013",
        4.104,
        4.0,
    ),
    (
        "Diamond Eye",
        "(abs(re(z))+(3-2i)*abs(im(z)))^2+c",
        "0",
        "-0.12908788196911104191723412503416",
        "-0.00213666807011380893770784952223",
        3.81628588915695,
        4.0,
    ),
];

impl SavedFormula {
    /// The examples that ship with the app: those from the user guide, centered on the real
    /// axis and shown with a bailout² of 100, which the default of 4 would cut off, then those
    /// from the example files of XaoS.
    pub fn examples() -> Vec<Self> {
        let guide = EXAMPLE_FORMULAS
            .iter()
            .map(|&(name, expression, initial, x, span)| {
                (name, expression, initial, x, "0", span, 100.0)
            });
        guide
            .chain(XAOS_EXAMPLE_FORMULAS.iter().copied())
            .map(|(name, expression, initial, x, y, span, bailout_sq)| Self {
                name: name.to_string(),
                expression: expression.to_string(),
                initial: initial.to_string(),
                x: x.to_string(),
                y: y.to_string(),
                span,
                span_y: span,
                bailout_sq,
                julia: EXAMPLE_JULIA_SEEDS
                    .iter()
                    .find(|(example, ..)| *example == name)
                    .map(|(_, re, im)| (re.to_string(), im.to_string())),
            })
            .collect()
    }

    /// Saves the user formula of `state` with its view, bailout and mode. Returns `None` for a
    /// built-in formula.
    pub fn from_state(name: &str, state: &SessionState) -> Option<Self> {
        let user = state.formula.as_user()?;
        let (x, y) = state.viewport.format_center_coords();
        // A 64-bit limb holds a little more than 19 decimal digits, as in scenes.
        let decimal = |value: &BigFixed| value.to_decimal_string(value.frac_limbs() * 19);
        let julia = match &state.mode {
            FractalMode::Julia { seed_re, seed_im } => Some((decimal(seed_re), decimal(seed_im))),
            FractalMode::Parameter => None,
        };
        Some(Self {
            name: name.to_string(),
            expression: user.formula().to_string(),
            initial: user.initial().to_string(),
            x,
            y,
            span: state.viewport.span_x,
            span_y: state.viewport.span_y,
            bailout_sq: state.calculation.bailout_radius_sq,
            julia,
        })
    }

    pub fn formula(&self) -> Result<Formula, String> {
        Formula::from_text(&self.expression, Some(&self.initial)).map_err(|(_, problem)| problem)
    }

    /// The view, with the precision its coordinates need.
    pub fn viewport(&self) -> Viewport {
        let span_x = self.span.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN);
        let span_y = self.span_y.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN);
        let limbs = BigFixed::required_frac_limbs_for_decimal(&self.x)
            .max(BigFixed::required_frac_limbs_for_decimal(&self.y))
            .max(BigFixed::required_frac_limbs(span_x.min(span_y)));
        Viewport {
            center_x: decimal(&self.x, limbs),
            center_y: decimal(&self.y, limbs),
            span_x,
            span_y,
        }
    }

    /// Parameter mode, or Julia mode with the seed.
    pub fn mode(&self) -> FractalMode {
        match &self.julia {
            None => FractalMode::Parameter,
            Some((re, im)) => {
                let limbs = BigFixed::required_frac_limbs_for_decimal(re)
                    .max(BigFixed::required_frac_limbs_for_decimal(im))
                    .max(2);
                FractalMode::Julia {
                    seed_re: decimal(re, limbs),
                    seed_im: decimal(im, limbs),
                }
            }
        }
    }

    /// True if `user` has this text and initial value.
    pub fn shows(&self, user: &UserFormula) -> bool {
        self.expression == user.formula() && self.initial == user.initial()
    }

    /// Adds the examples that `saved` lacks, by text, at the end. Returns how many it added.
    pub fn restore_examples(saved: &mut Vec<Self>) -> usize {
        let before = saved.len();
        for example in Self::examples() {
            let present = saved
                .iter()
                .any(|s| s.expression == example.expression && s.initial == example.initial);
            if !present {
                saved.push(example);
            }
        }
        saved.len() - before
    }
}

/// A decimal read with `limbs` fractional limbs, or zero if it isn't one.
fn decimal(text: &str, limbs: usize) -> BigFixed {
    BigFixed::from_decimal_str(text, limbs).unwrap_or_else(|_| BigFixed::zero(limbs))
}

/// Persistent studio user configuration stored at [`default_config_path`].
#[derive(Clone, Debug, PartialEq)]
pub struct UserConfig {
    pub left_drag_pan: bool,
    pub fixed_step_zoom: bool,
    pub fixed_step_factor: f64,
    pub wheel_follow: bool,
    pub wheel_step: f64,
    pub autopilot_speed: f64,
    /// Whether the render thread stays awake between the frames of a zoom.
    pub stay_awake: bool,
    /// For how many refreshes of the display each picture of a zoom stays at least.
    pub zoom_refreshes: u32,
    pub theme: String,
    pub locale: String,
    pub show_hud: bool,
    pub show_grid: bool,
    pub hide_messages: bool,
    /// How much of the picture shows through the Inspector, the HUD and the menus that a key
    /// opens, in percent.
    pub transparency: u32,
    /// Whether the Inspector lies over the picture. Otherwise the picture makes room for it.
    pub transparent_inspector: bool,
    /// Whether the undo history shows a picture of each step.
    pub history_previews: bool,
    /// The scale of the GUI in percent.
    pub ui_scale: u32,
    pub bookmarks: Vec<Bookmark>,
    pub formulas: Vec<SavedFormula>,
}

impl Default for UserConfig {
    fn default() -> Self {
        Self {
            left_drag_pan: false,
            fixed_step_zoom: false,
            fixed_step_factor: 0.96,
            wheel_follow: false,
            wheel_step: NavigationSettings::default().wheel_step,
            autopilot_speed: 0.96,
            stay_awake: cfg!(target_os = "linux"),
            zoom_refreshes: 1,
            theme: "dark".to_string(),
            locale: String::new(),
            show_hud: true,
            show_grid: false,
            hide_messages: false,
            transparency: 25,
            transparent_inspector: true,
            history_previews: false,
            ui_scale: 100,
            bookmarks: Self::default_bookmarks(),
            formulas: SavedFormula::examples(),
        }
    }
}

fn make_starter_bookmark(name: &str, x_s: &str, y_s: &str, span: f64) -> Bookmark {
    let frac = BigFixed::required_frac_limbs_for_decimal(x_s)
        .max(BigFixed::required_frac_limbs_for_decimal(y_s))
        .max(BigFixed::required_frac_limbs(span));
    let state = SessionState {
        viewport: Viewport {
            center_x: BigFixed::from_decimal_str(x_s, frac)
                .unwrap_or_else(|_| BigFixed::zero(frac)),
            center_y: BigFixed::from_decimal_str(y_s, frac)
                .unwrap_or_else(|_| BigFixed::zero(frac)),
            span_x: span,
            span_y: span,
        },
        ..SessionState::default()
    };
    let zoom = state.viewport.zoom_factor();
    let zoom_label = if zoom < 1000.0 {
        format!("{zoom:.1}×")
    } else {
        format!("{zoom:.2e}×")
    };
    Bookmark {
        name: name.to_string(),
        url: encode_position_url(&state),
        formula_label: "Mandelbrot".to_string(),
        zoom_label,
    }
}

impl UserConfig {
    /// The choices for `zoom_refreshes`: the full rate of the display down to a quarter of it.
    pub const ZOOM_REFRESHES: std::ops::RangeInclusive<u32> = 1..=4;

    /// The choices for the transparency in percent. Text would be lost with more.
    pub const TRANSPARENCY: std::ops::RangeInclusive<u32> = 0..=80;

    /// The choices for the scale of the GUI in percent. The settings stay usable at both ends.
    pub const UI_SCALE: std::ops::RangeInclusive<u32> = 75..=200;

    fn valid_ui_scale(percent: f64) -> u32 {
        let (least, most) = Self::UI_SCALE.into_inner();
        // As below, any number is safe to cast.
        (percent as u32).clamp(least, most)
    }

    fn valid_transparency(percent: f64) -> u32 {
        let (least, most) = Self::TRANSPARENCY.into_inner();
        // As below, any number is safe to cast.
        (percent as u32).clamp(least, most)
    }

    fn valid_zoom_refreshes(refreshes: f64) -> u32 {
        let (least, most) = Self::ZOOM_REFRESHES.into_inner();
        // A cast saturates, so any number is safe here.
        (refreshes as u32).clamp(least, most)
    }

    /// Returns four curated starter bookmarks encoded as exact position URLs.
    pub fn default_bookmarks() -> Vec<Bookmark> {
        vec![
            make_starter_bookmark(
                "Seahorse Valley",
                "-0.7436438870371587",
                "0.1318259042053120",
                1e-4,
            ),
            make_starter_bookmark(
                "Elephant Valley",
                "0.281717921930775",
                "0.5771052841488505",
                1e-3,
            ),
            make_starter_bookmark("Triple Spiral", "-0.088", "0.654", 5e-2),
            make_starter_bookmark(
                "Period-3 Needle (1e-40)",
                "-1.7499984109937408174900248316242839345282217233580853",
                "0.0",
                1e-40,
            ),
        ]
    }

    /// Serializes this configuration to clean TOML.
    pub fn to_toml(&self) -> String {
        let mut out = String::new();
        out.push_str("[navigation]\n");
        out.push_str(&format!("left_drag_pan = {}\n", self.left_drag_pan));
        out.push_str(&format!("fixed_step_zoom = {}\n", self.fixed_step_zoom));
        let safe_step = if self.fixed_step_factor.is_finite() {
            self.fixed_step_factor
        } else {
            0.9
        }
        .clamp(0.5, 0.995);
        let safe_ap = if self.autopilot_speed.is_finite() {
            self.autopilot_speed
        } else {
            0.975
        }
        .clamp(0.75, 0.995);
        out.push_str(&format!("fixed_step_factor = {:.6}\n", safe_step));
        out.push_str(&format!("wheel_follow = {}\n", self.wheel_follow));
        let wheel_step = NavigationSettings::valid_wheel_step(self.wheel_step);
        out.push_str(&format!("wheel_step = {wheel_step:.6}\n"));
        out.push_str(&format!("autopilot_speed = {:.6}\n", safe_ap));

        out.push_str("\n[rendering]\n");
        out.push_str(&format!("stay_awake = {}\n", self.stay_awake));
        let refreshes = Self::valid_zoom_refreshes(self.zoom_refreshes.into());
        out.push_str(&format!("zoom_refreshes = {refreshes}\n"));

        out.push_str("\n[ui]\n");
        out.push_str(&format!("theme = \"{}\"\n", escape_toml(&self.theme)));
        out.push_str(&format!("locale = \"{}\"\n", escape_toml(&self.locale)));
        out.push_str(&format!("show_hud = {}\n", self.show_hud));
        let transparency = Self::valid_transparency(self.transparency.into());
        out.push_str(&format!("transparency = {transparency}\n"));
        let transparent = self.transparent_inspector;
        out.push_str(&format!("transparent_inspector = {transparent}\n"));
        let previews = self.history_previews;
        out.push_str(&format!("history_previews = {previews}\n"));
        let ui_scale = Self::valid_ui_scale(self.ui_scale.into());
        out.push_str(&format!("ui_scale = {ui_scale}\n"));
        out.push_str(&format!("show_grid = {}\n", self.show_grid));
        out.push_str(&format!("hide_messages = {}\n", self.hide_messages));
        // Before the tables, where it would belong to the last one.
        if self.formulas.is_empty() {
            out.push_str("formulas = []\n");
        }

        if self.bookmarks.is_empty() {
            out.push_str("\nbookmarks = []\n");
        } else {
            for bm in &self.bookmarks {
                out.push_str("\n[[bookmarks]]\n");
                out.push_str(&format!("name = \"{}\"\n", escape_toml(&bm.name)));
                out.push_str(&format!("url = \"{}\"\n", escape_toml(&bm.url)));
                out.push_str(&format!(
                    "formula_label = \"{}\"\n",
                    escape_toml(&bm.formula_label)
                ));
                out.push_str(&format!(
                    "zoom_label = \"{}\"\n",
                    escape_toml(&bm.zoom_label)
                ));
            }
        }

        for formula in &self.formulas {
            out.push_str("\n[[formulas]]\n");
            for (key, value) in [
                ("name", &formula.name),
                ("expression", &formula.expression),
                ("initial", &formula.initial),
                ("x", &formula.x),
                ("y", &formula.y),
            ] {
                out.push_str(&format!("{key} = \"{}\"\n", escape_toml(value)));
            }
            out.push_str(&format!("span = {:e}\n", formula.span));
            out.push_str(&format!("span_y = {:e}\n", formula.span_y));
            out.push_str(&format!("bailout_sq = {}\n", formula.bailout_sq));
            if let Some((re, im)) = &formula.julia {
                out.push_str(&format!("julia_re = \"{}\"\n", escape_toml(re)));
                out.push_str(&format!("julia_im = \"{}\"\n", escape_toml(im)));
            }
        }
        out
    }

    /// Parses a TOML configuration written by [`Self::to_toml`].
    pub fn from_toml(text: &str) -> Result<Self, String> {
        let mut cfg = Self::default();
        let mut saw_bookmarks = false;
        let mut section = String::new();
        let mut current_bm: Option<Bookmark> = None;
        let mut saw_formulas = false;
        let mut current_formula: Option<SavedFormula> = None;
        // Entries without a name or with an unusable formula are dropped.
        let finish_entry = |bm: &mut Option<Bookmark>,
                            f: &mut Option<SavedFormula>,
                            cfg: &mut Self| {
            let bookmark = bm.take();
            cfg.bookmarks
                .extend(bookmark.filter(|bm| !bm.name.is_empty() && !bm.url.is_empty()));
            let formula = f.take();
            if let Some(mut formula) = formula.filter(|f| !f.name.is_empty() && f.formula().is_ok())
            {
                // Without a height, the view is square.
                if formula.span_y.is_nan() {
                    formula.span_y = formula.span;
                }
                cfg.formulas.push(formula);
            }
        };

        for (lineno, raw_line) in text.lines().enumerate() {
            let line = strip_toml_comment(raw_line).trim();
            if line.is_empty() {
                continue;
            }
            if line.starts_with('[') && line.ends_with(']') {
                finish_entry(&mut current_bm, &mut current_formula, &mut cfg);
            }
            if line == "[[formulas]]" {
                if !saw_formulas {
                    cfg.formulas.clear();
                    saw_formulas = true;
                }
                current_formula = Some(SavedFormula {
                    name: String::new(),
                    expression: String::new(),
                    initial: String::new(),
                    x: "0".to_string(),
                    y: "0".to_string(),
                    span: 5.0,
                    span_y: f64::NAN,
                    bailout_sq: 4.0,
                    julia: None,
                });
                section = "formulas".to_string();
                continue;
            }
            if line == "[[bookmarks]]" {
                if !saw_bookmarks {
                    cfg.bookmarks.clear();
                    saw_bookmarks = true;
                }
                current_bm = Some(Bookmark {
                    name: String::new(),
                    url: String::new(),
                    formula_label: String::new(),
                    zoom_label: String::new(),
                });
                section = "bookmarks".to_string();
                continue;
            }
            if line.starts_with('[') && line.ends_with(']') {
                section = line[1..line.len() - 1].trim().to_ascii_lowercase();
                continue;
            }

            let Some((raw_k, raw_v)) = line.split_once('=') else {
                return Err(format!("line {}: expected key = value", lineno + 1));
            };
            let key = raw_k.trim();
            let val = raw_v.trim();
            if matches!(section.as_str(), "" | "ui") && val.replace(' ', "") == "[]" {
                match key {
                    "bookmarks" => {
                        cfg.bookmarks.clear();
                        saw_bookmarks = true;
                    }
                    "formulas" => {
                        cfg.formulas.clear();
                        saw_formulas = true;
                    }
                    _ => {}
                }
            }
            match section.as_str() {
                "navigation" => match key {
                    "left_drag_pan" => cfg.left_drag_pan = parse_bool(val, lineno)?,
                    "fixed_step_zoom" => cfg.fixed_step_zoom = parse_bool(val, lineno)?,
                    "fixed_step_factor" => {
                        let f = parse_f64(val, lineno)?;
                        cfg.fixed_step_factor = f.clamp(0.5, 0.995);
                    }
                    "wheel_follow" => cfg.wheel_follow = parse_bool(val, lineno)?,
                    "wheel_step" => {
                        let step = parse_f64(val, lineno)?;
                        cfg.wheel_step = NavigationSettings::valid_wheel_step(step);
                    }
                    "autopilot_speed" => {
                        let f = parse_f64(val, lineno)?;
                        cfg.autopilot_speed = f.clamp(0.75, 0.995);
                    }
                    _ => {}
                },
                "rendering" => match key {
                    "stay_awake" => cfg.stay_awake = parse_bool(val, lineno)?,
                    "zoom_refreshes" => {
                        cfg.zoom_refreshes = Self::valid_zoom_refreshes(parse_f64(val, lineno)?);
                    }
                    _ => {}
                },
                "ui" => match key {
                    "theme" => cfg.theme = parse_string(val, lineno)?,
                    "locale" => cfg.locale = parse_string(val, lineno)?,
                    "show_hud" => cfg.show_hud = parse_bool(val, lineno)?,
                    "transparency" => {
                        cfg.transparency = Self::valid_transparency(parse_f64(val, lineno)?);
                    }
                    "ui_scale" => {
                        cfg.ui_scale = Self::valid_ui_scale(parse_f64(val, lineno)?);
                    }
                    "transparent_inspector" => {
                        cfg.transparent_inspector = parse_bool(val, lineno)?;
                    }
                    "history_previews" => cfg.history_previews = parse_bool(val, lineno)?,
                    "show_grid" => cfg.show_grid = parse_bool(val, lineno)?,
                    "hide_messages" => cfg.hide_messages = parse_bool(val, lineno)?,
                    _ => {}
                },
                "bookmarks" => {
                    if let Some(bm) = current_bm.as_mut() {
                        match key {
                            "name" => bm.name = parse_string(val, lineno)?,
                            "url" => bm.url = parse_string(val, lineno)?,
                            "formula_label" => bm.formula_label = parse_string(val, lineno)?,
                            "zoom_label" => bm.zoom_label = parse_string(val, lineno)?,
                            _ => {}
                        }
                    }
                }
                "formulas" => {
                    if let Some(formula) = current_formula.as_mut() {
                        match key {
                            "name" => formula.name = parse_string(val, lineno)?,
                            "expression" => formula.expression = parse_string(val, lineno)?,
                            "initial" => formula.initial = parse_string(val, lineno)?,
                            "x" => formula.x = parse_string(val, lineno)?,
                            "y" => formula.y = parse_string(val, lineno)?,
                            "span" => formula.span = parse_f64(val, lineno)?,
                            "span_y" => formula.span_y = parse_f64(val, lineno)?,
                            "julia_re" => {
                                let re = parse_string(val, lineno)?;
                                let im = formula.julia.take().map(|(_, im)| im);
                                formula.julia = Some((re, im.unwrap_or_else(|| "0".into())));
                            }
                            "julia_im" => {
                                let im = parse_string(val, lineno)?;
                                let re = formula.julia.take().map(|(re, _)| re);
                                formula.julia = Some((re.unwrap_or_else(|| "0".into()), im));
                            }
                            "bailout_sq" => formula.bailout_sq = parse_f64(val, lineno)?,
                            _ => {}
                        }
                    }
                }
                _ => {}
            }
        }

        finish_entry(&mut current_bm, &mut current_formula, &mut cfg);

        Ok(cfg)
    }

    /// Loads `path`, returning defaults plus the reason when an existing file is unusable.
    /// A missing file is normal and carries no error.
    pub fn load_or_default(path: &Path) -> (Self, Option<String>) {
        match fs::read_to_string(path) {
            Ok(text) => match Self::from_toml(&text) {
                Ok(cfg) => (cfg, None),
                Err(e) => (Self::default(), Some(e)),
            },
            Err(e) if e.kind() == ErrorKind::NotFound => (Self::default(), None),
            Err(e) => (
                Self::default(),
                Some(format!("failed to read config '{}': {e}", path.display())),
            ),
        }
    }

    /// Atomically replaces `path`, first copying an existing file that does not parse to an
    /// unused `<name>.invalid[-N]` sibling so falling back to defaults never destroys user data.
    pub fn save_to_path(&self, path: &Path) -> Result<(), String> {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).map_err(|e| {
                    format!("failed to create config dir '{}': {e}", parent.display())
                })?;
            }
        }
        // Renaming over a symlink would replace the link, so write beside its target.
        let target = fs::canonicalize(path).unwrap_or_else(|_| path.to_path_buf());
        match fs::read(&target) {
            Ok(old) => {
                let valid = std::str::from_utf8(&old).is_ok_and(|t| Self::from_toml(t).is_ok());
                if !valid {
                    back_up_invalid(&target, &old).map_err(|e| {
                        format!("failed to back up config '{}': {e}", target.display())
                    })?;
                }
            }
            Err(e) if e.kind() == ErrorKind::NotFound => {}
            Err(e) => {
                return Err(format!(
                    "refusing to replace unreadable config '{}': {e}",
                    target.display()
                ));
            }
        }
        write_atomically(&target, self.to_toml().as_bytes())
            .map_err(|e| format!("failed to write config '{}': {e}", target.display()))
    }

    /// Loads config from [`default_config_path`], gracefully falling back to defaults.
    pub fn load_default() -> Self {
        Self::load_default_with_error().0
    }

    /// Like [`Self::load_default`], but also reports why an existing file was ignored.
    pub fn load_default_with_error() -> (Self, Option<String>) {
        match default_config_path() {
            Some(path) => Self::load_or_default(&path),
            None => (Self::default(), None),
        }
    }

    /// Saves config to [`default_config_path`].
    pub fn save_default(&self) -> Result<PathBuf, String> {
        let path = default_config_path()
            .ok_or_else(|| "could not determine OS configuration directory".to_string())?;
        self.save_to_path(&path)?;
        Ok(path)
    }
}

fn with_name_suffix(path: &Path, suffix: &str) -> PathBuf {
    let mut name = path.file_name().unwrap_or_default().to_os_string();
    name.push(suffix);
    path.with_file_name(name)
}

fn back_up_invalid(path: &Path, contents: &[u8]) -> std::io::Result<()> {
    let mut attempt = 0u32;
    loop {
        let backup = if attempt == 0 {
            with_name_suffix(path, ".invalid")
        } else {
            with_name_suffix(path, &format!(".invalid-{attempt}"))
        };
        match fs::OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&backup)
        {
            Ok(mut file) => {
                file.write_all(contents)?;
                return file.sync_all();
            }
            Err(e) if e.kind() == ErrorKind::AlreadyExists => attempt += 1,
            Err(e) => return Err(e),
        }
    }
}

fn write_atomically(path: &Path, contents: &[u8]) -> std::io::Result<()> {
    let tmp = with_name_suffix(path, &format!(".{}.tmp", std::process::id()));
    let result = (|| {
        {
            // Close the handle before renaming, as Windows requires.
            let mut file = fs::File::create(&tmp)?;
            if let Ok(meta) = fs::metadata(path) {
                file.set_permissions(meta.permissions())?;
            }
            file.write_all(contents)?;
            file.sync_all()?;
        }
        fs::rename(&tmp, path)
    })();
    if result.is_err() {
        let _ = fs::remove_file(&tmp);
    }
    result
}

/// Resolves the platform-standard path for `xaos-rs/config.toml`.
pub fn default_config_path() -> Option<PathBuf> {
    #[cfg(target_os = "macos")]
    {
        let home = std::env::var_os("HOME")?;
        Some(
            PathBuf::from(home)
                .join("Library")
                .join("Application Support")
                .join("xaos-rs")
                .join("config.toml"),
        )
    }
    #[cfg(target_os = "windows")]
    {
        let appdata = std::env::var_os("APPDATA")?;
        Some(PathBuf::from(appdata).join("xaos-rs").join("config.toml"))
    }
    #[cfg(not(any(target_os = "macos", target_os = "windows")))]
    {
        if let Some(xdg) = std::env::var_os("XDG_CONFIG_HOME") {
            Some(PathBuf::from(xdg).join("xaos-rs").join("config.toml"))
        } else {
            let home = std::env::var_os("HOME")?;
            Some(
                PathBuf::from(home)
                    .join(".config")
                    .join("xaos-rs")
                    .join("config.toml"),
            )
        }
    }
}

fn escape_toml(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for c in s.chars() {
        match c {
            '\\' => out.push_str("\\\\"),
            '"' => out.push_str("\\\""),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if (c as u32) < 0x20 || (c as u32) == 0x7F => {
                out.push_str(&format!("\\u{:04x}", c as u32));
            }
            other => out.push(other),
        }
    }
    out
}

fn strip_toml_comment(line: &str) -> &str {
    let mut in_quotes = false;
    let mut escaped = false;
    for (idx, c) in line.char_indices() {
        if in_quotes {
            if escaped {
                escaped = false;
            } else if c == '\\' {
                escaped = true;
            } else if c == '"' {
                in_quotes = false;
            }
        } else if c == '"' {
            in_quotes = true;
        } else if c == '#' {
            return &line[..idx];
        }
    }
    line
}

fn parse_bool(val: &str, lineno: usize) -> Result<bool, String> {
    match val {
        "true" => Ok(true),
        "false" => Ok(false),
        _ => Err(format!("line {}: expected bool, got '{val}'", lineno + 1)),
    }
}

fn parse_f64(val: &str, lineno: usize) -> Result<f64, String> {
    let f = val
        .parse::<f64>()
        .map_err(|_| format!("line {}: expected number, got '{val}'", lineno + 1))?;
    if !f.is_finite() {
        return Err(format!("line {}: non-finite number '{val}'", lineno + 1));
    }
    Ok(f)
}

fn parse_string(val: &str, lineno: usize) -> Result<String, String> {
    let inner = val
        .strip_prefix('"')
        .and_then(|s| s.strip_suffix('"'))
        .ok_or_else(|| format!("line {}: expected quoted string, got '{val}'", lineno + 1))?;
    let mut out = String::with_capacity(inner.len());
    let mut chars = inner.chars();
    while let Some(c) = chars.next() {
        if c == '\\' {
            match chars.next() {
                Some('\\') => out.push('\\'),
                Some('"') => out.push('"'),
                Some('n') => out.push('\n'),
                Some('r') => out.push('\r'),
                Some('t') => out.push('\t'),
                Some('b') => out.push('\u{0008}'),
                Some('f') => out.push('\u{000C}'),
                Some('u') => {
                    let mut hex = String::with_capacity(4);
                    for _ in 0..4 {
                        match chars.next() {
                            Some(h) => hex.push(h),
                            None => {
                                return Err(format!("line {}: truncated \\u escape", lineno + 1));
                            }
                        }
                    }
                    let code = u32::from_str_radix(&hex, 16).map_err(|_| {
                        format!("line {}: invalid \\u escape '\\u{hex}'", lineno + 1)
                    })?;
                    let ch = char::from_u32(code).ok_or_else(|| {
                        format!("line {}: invalid unicode scalar U+{code:04X}", lineno + 1)
                    })?;
                    out.push(ch);
                }
                Some(other) => out.push(other),
                None => return Err(format!("line {}: trailing backslash", lineno + 1)),
            }
        } else {
            out.push(c);
        }
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn user_config_round_trips_toml_with_escaped_bookmarks() {
        let mut cfg = UserConfig {
            left_drag_pan: true,
            fixed_step_zoom: true,
            fixed_step_factor: 0.92,
            wheel_follow: true,
            wheel_step: 0.02,
            autopilot_speed: 0.94,
            stay_awake: !UserConfig::default().stay_awake,
            zoom_refreshes: 3,
            theme: "light".to_string(),
            locale: "ja".to_string(),
            show_hud: false,
            transparency: 40,
            transparent_inspector: false,
            history_previews: true,
            ui_scale: 130,
            show_grid: true,
            hide_messages: true,
            ..UserConfig::default()
        };
        cfg.bookmarks.push(Bookmark {
            name: "Quote \"Test\" \\ Spot".to_string(),
            url: "https://xaos.app/?x=-0.75&y=0.0&span=2.0".to_string(),
            formula_label: "Mandelbrot".to_string(),
            zoom_label: "1.3×".to_string(),
        });

        let toml = cfg.to_toml();
        let decoded = UserConfig::from_toml(&toml).expect("round-trips TOML");
        assert_eq!(decoded, cfg);

        for (text, expected) in [("0", 1), ("-3", 1), ("2", 2), ("99", 4)] {
            let toml = format!("[rendering]\nzoom_refreshes = {text}\n");
            let refreshes = UserConfig::from_toml(&toml).unwrap().zoom_refreshes;
            assert_eq!(refreshes, expected, "{text}");
        }
    }

    #[test]
    fn user_config_save_and_load_temp_file_and_handle_malformed() {
        let tmp =
            std::env::temp_dir().join(format!("xaos_rs_config_test_{}.toml", std::process::id()));
        let cfg = UserConfig::default();
        cfg.save_to_path(&tmp).expect("saves temp config");
        let (loaded, error) = UserConfig::load_or_default(&tmp);
        assert_eq!(error, None);
        assert_eq!(loaded.bookmarks.len(), 4);
        assert_eq!(loaded.theme, "dark");

        fs::write(&tmp, "not valid toml line without equals").unwrap();
        assert!(UserConfig::load_or_default(&tmp).1.is_some());
        let _ = fs::remove_file(&tmp);
    }

    /// Fresh directory per test, removed on drop.
    struct TempDir(PathBuf);

    impl TempDir {
        fn new(name: &str) -> Self {
            let dir =
                std::env::temp_dir().join(format!("xaos_rs_config_{name}_{}", std::process::id()));
            let _ = fs::remove_dir_all(&dir);
            fs::create_dir_all(&dir).unwrap();
            Self(dir)
        }

        fn file_names(&self) -> Vec<String> {
            let mut names: Vec<String> = fs::read_dir(&self.0)
                .unwrap()
                .map(|e| e.unwrap().file_name().into_string().unwrap())
                .collect();
            names.sort();
            names
        }
    }

    impl Drop for TempDir {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    #[test]
    fn saving_over_an_invalid_config_keeps_every_original_as_a_backup() {
        let dir = TempDir::new("invalid");
        let path = dir.0.join("config.toml");
        assert_eq!(
            UserConfig::load_or_default(&path),
            (UserConfig::default(), None)
        );

        let mut mine = UserConfig::default();
        mine.bookmarks[0].name = "Irreplaceable".to_string();
        let broken = mine.to_toml().replace("show_hud = true", "show_hud = yes");
        fs::write(&path, &broken).unwrap();

        let (loaded, error) = UserConfig::load_or_default(&path);
        assert_eq!(loaded, UserConfig::default());
        assert!(error.unwrap().contains("expected bool"));

        loaded.save_to_path(&path).unwrap();
        assert_eq!(UserConfig::load_or_default(&path), (loaded.clone(), None));
        assert_eq!(
            fs::read_to_string(dir.0.join("config.toml.invalid")).unwrap(),
            broken
        );

        // A second bad file, here not even UTF-8, must not overwrite the first backup.
        fs::write(&path, b"\xff\xfe").unwrap();
        assert!(UserConfig::load_or_default(&path).1.is_some());
        loaded.save_to_path(&path).unwrap();
        assert_eq!(
            fs::read_to_string(dir.0.join("config.toml.invalid")).unwrap(),
            broken
        );
        assert_eq!(
            fs::read(dir.0.join("config.toml.invalid-1")).unwrap(),
            b"\xff\xfe"
        );

        // Replacing a valid file leaves neither another backup nor a temporary file.
        mine.save_to_path(&path).unwrap();
        assert_eq!(UserConfig::load_or_default(&path), (mine, None));
        assert_eq!(
            dir.file_names(),
            [
                "config.toml",
                "config.toml.invalid",
                "config.toml.invalid-1"
            ]
        );
    }

    #[test]
    fn saving_refuses_to_replace_an_unreadable_config() {
        let dir = TempDir::new("unreadable");
        let path = dir.0.join("config.toml");
        fs::create_dir(&path).unwrap();
        assert!(UserConfig::load_or_default(&path).1.is_some());
        assert!(UserConfig::default().save_to_path(&path).is_err());
        assert_eq!(dir.file_names(), ["config.toml"]);
    }

    #[cfg(unix)]
    #[test]
    fn saving_preserves_symlinks_and_permissions() {
        use std::os::unix::fs::{symlink, PermissionsExt};
        let dir = TempDir::new("symlink");
        let real = dir.0.join("real.toml");
        let link = dir.0.join("config.toml");
        UserConfig::default().save_to_path(&real).unwrap();
        fs::set_permissions(&real, fs::Permissions::from_mode(0o600)).unwrap();
        symlink(&real, &link).unwrap();

        let cfg = UserConfig {
            theme: "light".to_string(),
            ..UserConfig::default()
        };
        cfg.save_to_path(&link).unwrap();
        assert!(fs::symlink_metadata(&link)
            .unwrap()
            .file_type()
            .is_symlink());
        assert_eq!(UserConfig::load_or_default(&real), (cfg, None));
        assert_eq!(
            fs::metadata(&real).unwrap().permissions().mode() & 0o777,
            0o600
        );
    }

    #[test]
    fn phase4_empty_bookmarks_round_trip_stays_empty() {
        let mut cfg = UserConfig::default();
        cfg.bookmarks.clear();
        let toml = cfg.to_toml();
        let decoded = UserConfig::from_toml(&toml).expect("parses empty bookmarks");
        assert!(
            decoded.bookmarks.is_empty(),
            "empty bookmarks must not resurrect defaults"
        );
    }

    #[test]
    fn pass2_phase3_top_level_empty_bookmarks_and_control_char_escape() {
        let dec = UserConfig::from_toml("bookmarks = []\n").expect("top-level empty bookmarks");
        assert!(dec.bookmarks.is_empty());

        let mut cfg = UserConfig::default();
        cfg.bookmarks[0].name = "Ctrl\u{0007}End\u{007F}!".to_string();
        let toml = cfg.to_toml();
        let rt = UserConfig::from_toml(&toml).expect("control char round-trip");
        assert_eq!(rt.bookmarks[0].name, "Ctrl\u{0007}End\u{007F}!");
    }

    #[test]
    fn saved_formulas_round_trip_and_start_with_the_examples() {
        // A file from before saved formulas gets the examples.
        let old = UserConfig::from_toml("[ui]\ntheme = \"dark\"\n").unwrap();
        assert_eq!(old.formulas, SavedFormula::examples());
        let mut cfg = UserConfig::default();
        let mut state = SessionState {
            formula: Formula::user("z^3+c", "c/2").unwrap(),
            ..SessionState::default()
        };
        state.viewport.center_x =
            BigFixed::from_decimal_str("-0.12345678901234567890123", 3).unwrap();
        state.viewport.span_x = 1e-20;
        state.viewport.span_y = 1e-20;
        state.calculation.bailout_radius_sq = 64.0;
        state.viewport.span_y = 2e-20;
        state.mode = FractalMode::Julia {
            seed_re: BigFixed::from_decimal_str("-0.12345678901234567890123", 3).unwrap(),
            seed_im: BigFixed::from_decimal_str("0.5", 3).unwrap(),
        };
        let saved = SavedFormula::from_state("My \"cubic\"", &state).unwrap();
        assert_eq!(saved.viewport().span_y, 2e-20);
        let FractalMode::Julia { seed_re, .. } = saved.mode() else {
            panic!("not a Julia set");
        };
        assert_eq!(seed_re.to_decimal_string(23), "-0.12345678901234567890123");
        assert!(saved.shows(state.formula.as_user().unwrap()));
        assert_eq!(
            saved.viewport().format_center_coords(),
            state.viewport.format_center_coords()
        );
        cfg.formulas = vec![saved];
        assert_eq!(UserConfig::from_toml(&cfg.to_toml()).unwrap(), cfg);
        // Deleting them all stays deleted.
        cfg.formulas.clear();
        assert!(UserConfig::from_toml(&cfg.to_toml())
            .unwrap()
            .formulas
            .is_empty());
        // An entry from before heights and seeds has a square view in Parameter mode.
        let old = "[[formulas]]\nname = \"x\"\nexpression = \"z^3+c\"\nspan = 3\n";
        let old = &UserConfig::from_toml(old).unwrap().formulas[0];
        assert_eq!((old.span_y, &old.julia), (3.0, &None));
        // An entry that doesn't compile is dropped.
        let bad = "[[formulas]]\nname = \"x\"\nexpression = \"z^^2\"\n";
        assert!(UserConfig::from_toml(bad).unwrap().formulas.is_empty());
        assert_eq!(
            SavedFormula::from_state("x", &SessionState::default()),
            None
        );
    }

    #[test]
    fn the_examples_compile_and_come_back_when_restored() {
        let mut saved = SavedFormula::examples();
        assert_eq!(saved.len(), 27);
        for example in &saved {
            example
                .formula()
                .unwrap_or_else(|e| panic!("{}: {e}", example.name));
        }
        // Each formula appears once.
        let mut texts: Vec<_> = saved.iter().map(|e| (&e.expression, &e.initial)).collect();
        texts.sort();
        texts.dedup();
        assert_eq!(texts.len(), saved.len());
        let first = saved.remove(0);
        saved[0].name = "Renamed".into();
        assert_eq!(SavedFormula::restore_examples(&mut saved), 1);
        assert_eq!(saved.last(), Some(&first));
        assert_eq!(saved[0].name, "Renamed");
        assert_eq!(SavedFormula::restore_examples(&mut saved), 0);
    }
}
