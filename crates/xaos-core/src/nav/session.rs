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
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/ui-hlp/ui_helper.cpp
// XaoS is licensed under the GNU General Public License, version 2 or later.

use core::f64::consts::{PI, TAU};

use crate::bigfixed::BigFixed;
use crate::filters::{FilterConfig, FilterId, RotateMode};
use crate::fractal::{Formula, FormulaId, FractalMode, FractalSpec, MandelbrotConfig, PlaneTransform};
use crate::palette::{
    ColoringSpec, InColorMode, InterpolationSpace, OutColorMode, PaletteAlgorithm,
    PaletteSpec, TrueColorMode, TrueColorPalette,
};
use crate::viewport::{Viewport, ZoomKinematics, ZoomTarget};
use crate::zoom::{FrameStats, ZoomEngine, DEFAULT_SOLID_GUESS_RANGE};

use super::autopilot::{Autopilot, AutopilotConfig, AutopilotPhase, AutopilotTileScore};
use super::history::HistoryStack;

pub const DEFAULT_BASE_MIN_ITER: u32 = 1000;
pub const DEFAULT_MAX_ITER_CAP: u32 = 50_000;
/// The highest iteration limit from any source. Deep zooms reserve memory for every iteration,
/// so a link or file with an absurd limit could otherwise exhaust it.
pub const MAX_ITERATION_LIMIT: u32 = 2_000_000;
/// As in XaoS. Position URLs have their own default.
pub const DEFAULT_BAILOUT_RADIUS_SQ: f64 = 4.0;
pub const DEFAULT_PALETTE_CYCLE_SPEED: f32 = 18.0;
pub const MIN_ITER_MULTIPLIER: f64 = 0.25;
pub const MAX_ITER_MULTIPLIER: f64 = 8.0;

const MIN_BAILOUT_RADIUS_SQ: f64 = 0.0;
const MIN_EFFECTIVE_ITERATIONS: u32 = 64;
const MIN_MANUAL_ITERATIONS: u32 = 1;

/// Parameters for committing a rotatable aspect-locked zoom box selection into the viewport.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct ZoomBoxCommit {
    pub center_dx: f64,
    pub center_dy: f64,
    pub span_x: f64,
    pub span_y: f64,
    pub angle_rad: f64,
}

impl ZoomBoxCommit {
    /// Converts a pixel-space zoom box into complex offsets relative to `viewport.center`.
    pub fn from_pixels(
        viewport: &Viewport,
        fb_width: usize,
        fb_height: usize,
        center_px: (f64, f64),
        box_width_px: f64,
        box_height_px: f64,
        angle_rad: f64,
    ) -> Option<Self> {
        if fb_width == 0
            || fb_height == 0
            || !center_px.0.is_finite()
            || !center_px.1.is_finite()
            || !box_width_px.is_finite()
            || !box_height_px.is_finite()
            || !angle_rad.is_finite()
            || box_width_px <= 0.0
            || box_height_px <= 0.0
        {
            return None;
        }
        let (center_dx, center_dy) =
            viewport.pixel_offset(center_px.0, center_px.1, fb_width, fb_height);
        let rect = viewport.complex_rect(fb_width, fb_height);
        let span_x =
            ((box_width_px / fb_width as f64) * rect.width()).clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN);
        let span_y =
            ((box_height_px / fb_height as f64) * rect.height()).clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN);
        Some(Self {
            center_dx,
            center_dy,
            span_x,
            span_y,
            angle_rad,
        })
    }
}

/// Calculation and precision settings stored in [`SessionState`].
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct CalculationSettings {
    pub base_min_iterations: u32,
    pub max_iterations_cap: u32,
    pub iter_multiplier: f64,
    pub manual_max_iterations: Option<u32>,
    pub bailout_radius_sq: f64,
    pub use_periodicity: bool,
    pub solid_guess_range: usize,
    pub adaptive_solid_guess: bool,
    pub force_perturbation: bool,
}

impl Default for CalculationSettings {
    fn default() -> Self {
        Self {
            base_min_iterations: DEFAULT_BASE_MIN_ITER,
            max_iterations_cap: DEFAULT_MAX_ITER_CAP,
            iter_multiplier: 1.0,
            manual_max_iterations: None,
            bailout_radius_sq: DEFAULT_BAILOUT_RADIUS_SQ,
            use_periodicity: true,
            solid_guess_range: DEFAULT_SOLID_GUESS_RANGE,
            adaptive_solid_guess: true,
            force_perturbation: false,
        }
    }
}

impl CalculationSettings {
    /// Resolves the active iteration limit, honoring manual override when set.
    pub fn effective_max_iterations(&self, viewport: &Viewport) -> u32 {
        let cap = self
            .max_iterations_cap
            .clamp(MIN_EFFECTIVE_ITERATIONS, MAX_ITERATION_LIMIT);
        if let Some(manual) = self.manual_max_iterations {
            return manual.clamp(MIN_MANUAL_ITERATIONS, MAX_ITERATION_LIMIT);
        }
        let adaptive = viewport.adaptive_max_iterations(self.base_min_iterations, cap);
        ((adaptive as f64) * self.iter_multiplier)
            .clamp(MIN_EFFECTIVE_ITERATIONS as f64, MAX_ITERATION_LIMIT as f64) as u32
    }

    /// The limit for pictures on the screen. The automatic limit rises in steps of 50% there, at
    /// the same depths every time, because each rise changes the picture that is shown.
    pub fn stepped_max_iterations(&self, viewport: &Viewport) -> u32 {
        let limit = self.effective_max_iterations(viewport);
        let cap = self.max_iterations_cap.max(limit).min(MAX_ITERATION_LIMIT);
        if self.manual_max_iterations.is_some() {
            return limit;
        }
        let first = (self.base_min_iterations.max(1) as f64 * self.iter_multiplier).max(1.0);
        let steps = (limit as f64 / first).log(1.5);
        // Without the margin, rounding could turn a limit exactly at a step into the next one.
        let step = first * 1.5_f64.powf((steps - 1e-6).ceil().max(0.0));
        (step.round() as u32).clamp(limit, cap)
    }

    /// Builds a [`MandelbrotConfig`] matching these settings for `viewport`.
    pub fn to_mandelbrot_config(&self, viewport: &Viewport) -> MandelbrotConfig {
        MandelbrotConfig {
            max_iterations: self.effective_max_iterations(viewport),
            bailout_radius_sq: self.bailout_radius_sq.max(MIN_BAILOUT_RADIUS_SQ),
            use_periodicity: self.use_periodicity,
        }
    }
}

/// Palette and coloring settings stored in [`SessionState`].
#[derive(Clone, Debug, PartialEq)]
pub struct PaletteSettings {
    pub preset_index: usize,
    pub interpolation: InterpolationSpace,
    pub procedural_seed: Option<(u32, PaletteAlgorithm)>,
    pub custom_spec: Option<PaletteSpec>,
    pub xaos_c256: bool,
    pub smooth_coloring: bool,
    pub coloring: ColoringSpec,
    pub cycle_enabled: bool,
    pub cycle_speed: f32,
    pub phase: f32,
}

impl PaletteSettings {
    /// Compares settings for undo. While the colors cycle, the phase changes on every frame, so
    /// it doesn't count as an edit.
    fn same_snapshot(&self, other: &Self) -> bool {
        // Naming every field makes the compiler ask about new ones.
        let Self {
            preset_index,
            interpolation,
            procedural_seed,
            custom_spec,
            xaos_c256,
            smooth_coloring,
            coloring,
            cycle_enabled,
            cycle_speed,
            phase,
        } = self;
        *preset_index == other.preset_index
            && *interpolation == other.interpolation
            && *procedural_seed == other.procedural_seed
            && *custom_spec == other.custom_spec
            && *xaos_c256 == other.xaos_c256
            && *smooth_coloring == other.smooth_coloring
            && *coloring == other.coloring
            && *cycle_enabled == other.cycle_enabled
            && *cycle_speed == other.cycle_speed
            && (*cycle_enabled || *phase == other.phase)
    }
}

impl Default for PaletteSettings {
    fn default() -> Self {
        Self {
            preset_index: 0,
            interpolation: InterpolationSpace::Srgb,
            procedural_seed: None,
            custom_spec: None,
            xaos_c256: false,
            smooth_coloring: false,
            coloring: ColoringSpec::legacy_iter(),
            cycle_enabled: false,
            cycle_speed: DEFAULT_PALETTE_CYCLE_SPEED,
            phase: 0.0,
        }
    }
}

/// Display mode for the live interactive Julia Explorer preview.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum JuliaExplorerMode {
    #[default]
    Off,
    Pip,
    SplitView,
}

/// How the mouse and the wheel navigate. These are preferences of the person and not part of a
/// position, so [`SessionController`] keeps them apart from [`SessionState`]. Undo, scenes, links
/// and bookmarks leave them alone.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct NavigationSettings {
    /// When `true`, dragging with the primary/left mouse button pans instead of zooming.
    pub left_drag_pan: bool,
    /// When `true`, hold-to-zoom uses a constant per-frame ratio independent of wall-clock `dt`.
    pub fixed_step_zoom: bool,
    /// Per-frame zoom ratio applied when `fixed_step_zoom` is enabled (`0.5..=0.995`).
    pub fixed_step_factor: f64,
    /// When `true`, the zoom goes as far as the mouse wheel turns. Otherwise the wheel works like
    /// a held button for a while, as in XaoS.
    pub wheel_follow: bool,
    /// How much closer each notch gets when `wheel_follow` is enabled (`0.001..=0.2`).
    pub wheel_step: f64,
}

impl NavigationSettings {
    pub const WHEEL_STEPS: std::ops::RangeInclusive<f64> = 0.001..=0.2;

    pub(crate) fn valid_wheel_step(step: f64) -> f64 {
        if step.is_finite() {
            step.clamp(*Self::WHEEL_STEPS.start(), *Self::WHEEL_STEPS.end())
        } else {
            Self::default().wheel_step
        }
    }
}

impl Default for NavigationSettings {
    fn default() -> Self {
        Self {
            left_drag_pan: false,
            fixed_step_zoom: false,
            fixed_step_factor: 0.96,
            wheel_follow: false,
            // macOS speeds up scrolling itself, so that a quick turn counts as many notches.
            wheel_step: if cfg!(target_os = "macos") { 0.005 } else { 0.03 },
        }
    }
}

/// Snapshot of user-facing fractal exploration state.
#[derive(Clone, Debug)]
pub struct SessionState {
    pub formula: Formula,
    pub mode: FractalMode,
    pub plane: PlaneTransform,
    pub z0_offset: (f64, f64),
    pub julia_explorer_mode: JuliaExplorerMode,
    pub scripted_julia_seed: Option<(f64, f64)>,
    pub orbit_inspector_enabled: bool,
    pub viewport: Viewport,
    pub angle_rad: f64,
    pub calculation: CalculationSettings,
    pub palette: PaletteSettings,
    pub filters: FilterConfig,
}

impl Default for SessionState {
    fn default() -> Self {
        Self {
            formula: FormulaId::Mandel.into(),
            mode: FractalMode::Parameter,
            plane: PlaneTransform::Mu,
            z0_offset: (0.0, 0.0),
            julia_explorer_mode: JuliaExplorerMode::Off,
            scripted_julia_seed: None,
            orbit_inspector_enabled: false,
            viewport: Viewport::mandelbrot_default(),
            angle_rad: 0.0,
            calculation: CalculationSettings::default(),
            palette: PaletteSettings::default(),
            filters: FilterConfig::default(),
        }
    }
}

impl SessionState {
    /// Some coloring modes depend on the iteration limit, see [`ColoringSpec::depends_on_limit`]. An
    /// automatic limit would change their colors in every zoom. This replaces it with a fixed one:
    /// `shown`, or what the depth asks for. Returns the new limit, or `None` if nothing had to
    /// change.
    fn fix_limit_for_coloring(&mut self, shown: Option<u32>) -> Option<u32> {
        let automatic = self.calculation.manual_max_iterations.is_none();
        if !automatic || !self.palette.coloring.depends_on_limit() {
            return None;
        }
        let limit = shown.unwrap_or_else(|| self.calculation.effective_max_iterations(&self.viewport));
        self.calculation.manual_max_iterations = Some(limit);
        Some(limit)
    }

    /// Structural snapshot equality used by `HistoryStack` for deduplication.
    pub fn same_snapshot(&self, other: &Self) -> bool {
        fn rel_close(a: f64, b: f64) -> bool {
            if a == b {
                return true;
            }
            (a - b).abs() <= 1e-12 * a.abs().max(b.abs())
        }
        self.formula == other.formula
            && self.mode.same_as(&other.mode)
            && self.plane == other.plane
            && self.z0_offset == other.z0_offset
            && self.viewport.center_x.exact_eq(&other.viewport.center_x)
            && self.viewport.center_y.exact_eq(&other.viewport.center_y)
            && rel_close(self.viewport.span_x, other.viewport.span_x)
            && rel_close(self.viewport.span_y, other.viewport.span_y)
            && (self.angle_rad - other.angle_rad).abs() <= 1e-12
            && self.calculation == other.calculation
            && self.palette.same_snapshot(&other.palette)
            && self.filters == other.filters
    }

    /// Builds an immutable [`FractalSpec`] describing this session's active fractal.
    pub fn fractal_spec(&self) -> FractalSpec {
        FractalSpec {
            formula: self.formula.clone(),
            mode: self.mode.clone(),
            plane: self.plane,
            z0_offset: self.z0_offset,
            bailout_sq: self.calculation.bailout_radius_sq.max(MIN_BAILOUT_RADIUS_SQ),
            max_iterations: self.calculation.effective_max_iterations(&self.viewport),
            use_periodicity: self.calculation.use_periodicity,
        }
    }
}

/// Dirty flags tracking which engine state needs synchronization.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct SessionDirtyFlags {
    pub needs_redraw: bool,
    pub invalidate_engine: bool,
    pub palette_changed: bool,
    pub smooth_changed: bool,
    pub phase_changed: bool,
    pub calc_settings_changed: bool,
    pub iter_biased_down: bool,
    pub iter_limit_changed: bool,
    /// Color cycling or continuous rotation moved on by itself.
    pub effects_advanced: bool,
}

impl SessionDirtyFlags {
    /// The engine knows nothing of the state yet.
    const NEW_STATE: Self = Self {
        needs_redraw: true,
        invalidate_engine: true,
        palette_changed: true,
        smooth_changed: true,
        phase_changed: true,
        calc_settings_changed: true,
        iter_biased_down: false,
        iter_limit_changed: false,
        effects_advanced: false,
    };

    #[inline]
    pub fn any(&self) -> bool {
        self.effects_advanced || self.any_besides_effects()
    }

    /// Whether anything changed other than what cycling and continuous rotation do in every frame.
    #[inline]
    pub fn any_besides_effects(&self) -> bool {
        self.needs_redraw
            || self.invalidate_engine
            || self.palette_changed
            || self.smooth_changed
            || self.phase_changed
            || self.calc_settings_changed
            || self.iter_biased_down
            || self.iter_limit_changed
    }

    #[inline]
    pub fn clear(&mut self) {
        *self = Self::default();
    }
}

/// Outcome of advancing [`SessionController::step_frame`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct TickResult {
    pub moved: bool,
    pub auto_zoom_finished: bool,
    pub palette_cycled: bool,
    pub needs_render: bool,
}

fn normalize_angle(angle_rad: f64) -> f64 {
    if !angle_rad.is_finite() {
        return 0.0;
    }
    let mut a = angle_rad.rem_euclid(TAU);
    if a > PI {
        a -= TAU;
    }
    a
}

/// Stateful controller managing viewport navigation, kinematics, auto-zoom,
/// calculation/palette settings, and synchronization with [`ZoomEngine`].
pub struct SessionController {
    state: SessionState,
    navigation: NavigationSettings,
    /// See [`Self::unwrapped_angle_rad`], which checks that it still matches `state`.
    unwrapped_angle_rad: f64,
    history: HistoryStack,
    /// The open undo step ends when the zoom has come to rest.
    gesture_coasts: bool,
    autopilot: Autopilot,
    kinematics: ZoomKinematics,
    auto_zoom: Option<ZoomTarget>,
    dirty: SessionDirtyFlags,
    presets: Vec<(&'static str, TrueColorPalette)>,
    active_palette_cache: TrueColorPalette,
    active_palette_spec: PaletteSpec,
    active_palette_name: String,
    palette_version: u64,
    last_stats: FrameStats,
    /// The limit that replaced the automatic one for a coloring mode that depends on it.
    limit_for_coloring: Option<u32>,
    last_frame_ms: f64,
    /// Most recent user formula that is no longer active.
    last_user_formula: Option<Formula>,
}

impl Default for SessionController {
    fn default() -> Self {
        Self::new()
    }
}

fn rebuild_palette_from_settings(
    palette: &PaletteSettings,
    presets: &[(&'static str, TrueColorPalette)],
) -> (PaletteSpec, TrueColorPalette) {
    if let Some(ref custom) = palette.custom_spec {
        let mut spec = custom.clone();
        spec.interpolation = palette.interpolation;
        let lut = if palette.xaos_c256 {
            spec.build_limited()
        } else {
            spec.build()
        };
        (spec, lut)
    } else if let Some((seed, algo)) = palette.procedural_seed {
        crate::palette::generate_procedural_palette_with_c256(
            seed,
            algo,
            palette.interpolation,
            palette.xaos_c256,
        )
    } else {
        let specs = TrueColorPalette::preset_specs(palette.interpolation);
        let idx = palette.preset_index % presets.len().max(1);
        let spec = specs[idx].clone();
        let srgb = palette.interpolation == InterpolationSpace::Srgb;
        let lut = if srgb && palette.xaos_c256 && idx == 0 {
            TrueColorPalette::xaos_default_limited()
        } else if srgb {
            // The other presets have fewer than 256 colors, so a limit only turns off blending.
            presets[idx].1.clone().with_steps(palette.xaos_c256)
        } else if palette.xaos_c256 {
            spec.build_limited()
        } else {
            spec.build()
        };
        (spec, lut)
    }
}

/// Normalizes the angle and returns it as it was, including whole turns.
fn sync_rotation_fields(state: &mut SessionState) -> f64 {
    let angle = if state.filters.rotate.enabled {
        state.filters.rotate.angle_rad
    } else {
        state.angle_rad
    };
    if state.filters.rotate.enabled {
        let norm = normalize_angle(state.filters.rotate.angle_rad);
        state.filters.rotate.angle_rad = norm;
        state.angle_rad = norm;
    } else {
        let norm = normalize_angle(state.angle_rad);
        state.angle_rad = norm;
        if norm.abs() > 1e-9 && (TAU - norm.abs()) > 1e-9 {
            state.filters.rotate.enabled = true;
            state.filters.rotate.angle_rad = norm;
            state.filters.rotate.mode = RotateMode::ExactAnalytic;
        } else {
            state.filters.rotate.angle_rad = norm;
        }
    }
    angle
}

impl SessionController {
    pub fn new() -> Self {
        Self::with_state(SessionState::default())
    }

    pub fn with_state(mut state: SessionState) -> Self {
        let presets = TrueColorPalette::presets();
        let preset_count = presets.len().max(1);
        state.palette.preset_index %= preset_count;
        let unwrapped_angle_rad = sync_rotation_fields(&mut state);
        let limit_for_coloring = state.fix_limit_for_coloring(None);

        let (active_palette_spec, active_palette_cache) =
            rebuild_palette_from_settings(&state.palette, &presets);
        let active_palette_name = active_palette_spec.name.clone();
        let cycle_len = active_palette_cache.cycle_len() as f32;
        state.palette.phase = state.palette.phase.rem_euclid(cycle_len);

        let history = HistoryStack::new(state.clone());
        Self {
            state,
            navigation: NavigationSettings::default(),
            unwrapped_angle_rad,
            history,
            gesture_coasts: false,
            autopilot: Autopilot::new(),
            kinematics: ZoomKinematics::new(),
            auto_zoom: None,
            dirty: SessionDirtyFlags::NEW_STATE,
            presets,
            active_palette_cache,
            active_palette_spec,
            active_palette_name,
            palette_version: 1,
            last_stats: FrameStats::default(),
            limit_for_coloring,
            last_frame_ms: 0.0,
            last_user_formula: None,
        }
    }

    #[inline]
    pub fn state(&self) -> &SessionState {
        &self.state
    }

    #[inline]
    pub fn viewport(&self) -> &Viewport {
        &self.state.viewport
    }

    #[inline]
    pub fn kinematics(&self) -> &ZoomKinematics {
        &self.kinematics
    }

    #[inline]
    pub fn auto_zoom(&self) -> Option<&ZoomTarget> {
        self.auto_zoom.as_ref()
    }

    #[inline]
    pub fn dirty_flags(&self) -> SessionDirtyFlags {
        self.dirty
    }

    /// Returns pending dirty flags and clears them (for async render-thread dispatch).
    #[inline]
    pub fn take_dirty_flags(&mut self) -> SessionDirtyFlags {
        let flags = self.dirty;
        self.dirty.clear();
        flags
    }

    #[inline]
    pub fn presets(&self) -> &[(&'static str, TrueColorPalette)] {
        &self.presets
    }

    #[inline]
    pub fn active_palette_name(&self) -> &str {
        &self.active_palette_name
    }

    #[inline]
    pub fn active_palette(&self) -> &TrueColorPalette {
        &self.active_palette_cache
    }

    #[inline]
    pub fn active_palette_spec(&self) -> &PaletteSpec {
        &self.active_palette_spec
    }

    #[inline]
    pub fn palette_version(&self) -> u64 {
        self.palette_version
    }

    #[inline]
    pub fn last_stats(&self) -> FrameStats {
        self.last_stats
    }

    #[inline]
    pub fn last_frame_ms(&self) -> f64 {
        self.last_frame_ms
    }

    #[inline]
    pub fn effective_max_iterations(&self) -> u32 {
        self.state
            .calculation
            .effective_max_iterations(&self.state.viewport)
    }

    #[inline]
    pub fn needs_render(&self, engine_has_pending_work: bool) -> bool {
        self.dirty.any()
            || self.last_stats.incomplete
            || engine_has_pending_work
    }

    /// Advances continuous zoom, auto-zoom targeting, and palette cycling for one tick.
    pub fn step_frame(
        &mut self,
        zoom_in: bool,
        zoom_out: bool,
        focus_px: Option<(f64, f64)>,
        width: usize,
        height: usize,
        dt_secs: f64,
    ) -> TickResult {
        if (zoom_in || zoom_out) && (self.auto_zoom.is_some() || self.autopilot.is_enabled()) {
            self.auto_zoom = None;
            self.autopilot.set_enabled(false);
        }

        // As in XaoS, a zoom keeps its speed if frames take long. A very long one doesn't jump.
        let step_dt = dt_secs.clamp(0.0, 0.1);
        let mut auto_zoom_finished = false;
        // An unfinished frame must not hold up the zoom. The caller limits how many frames wait.
        let mut moved = if let Some(target) = self.auto_zoom.clone() {
            if let Some(scale_factor) = self.kinematics.step(true, false, step_dt) {
                if let Some(target_span) = target.target_span {
                    if self.state.viewport.span_x * scale_factor <= target_span {
                        let clamped_scale =
                            (target_span / self.state.viewport.span_x).clamp(0.01, 1.0);
                        self.state
                            .viewport
                            .zoom_toward_target(&target.x, &target.y, clamped_scale);
                        let target_frac = BigFixed::required_frac_limbs(target_span);
                        self.state.viewport.center_x = target.x.with_precision(target_frac);
                        self.state.viewport.center_y = target.y.with_precision(target_frac);
                        self.kinematics.stop();
                        auto_zoom_finished = true;
                        true
                    } else {
                        self.state.viewport.zoom_toward_target(
                            &target.x,
                            &target.y,
                            scale_factor,
                        );
                        true
                    }
                } else if self.state.viewport.span_x <= Viewport::MIN_SPAN {
                    self.kinematics.stop();
                    auto_zoom_finished = true;
                    false
                } else {
                    self.state
                        .viewport
                        .zoom_toward_target(&target.x, &target.y, scale_factor);
                    true
                }
            } else {
                false
            }
        } else if self.navigation.fixed_step_zoom && (zoom_in ^ zoom_out) {
            let f = self.navigation.fixed_step_factor.clamp(0.5, 0.995);
            let scale_factor = if zoom_in { f } else { 1.0 / f };
            let (dx, dy) = focus_px
                .filter(|_| width > 0 && height > 0)
                .map(|(mx, my)| {
                    let (vx, vy) = self.state.viewport.pixel_offset(mx, my, width, height);
                    self.rotate_screen_offset(vx, vy)
                })
                .unwrap_or((0.0, 0.0));
            self.state.viewport.zoom_toward_offset(dx, dy, scale_factor);
            true
        } else if let Some(scale_factor) = self.kinematics.step(zoom_in, zoom_out, step_dt) {
            let (dx, dy) = focus_px
                .filter(|_| width > 0 && height > 0)
                .map(|(mx, my)| {
                    let (vx, vy) = self.state.viewport.pixel_offset(mx, my, width, height);
                    self.rotate_screen_offset(vx, vy)
                })
                .unwrap_or((0.0, 0.0));
            self.state.viewport.zoom_toward_offset(dx, dy, scale_factor);
            true
        } else if self.autopilot.is_enabled() {
            let rot_angle = if self.state.filters.uses_exact_rotation() {
                self.state.filters.effective_rotation_rad()
            } else {
                0.0
            };
            self.autopilot.step_viewport_rotated(
                &mut self.state.viewport,
                width,
                height,
                step_dt,
                rot_angle,
            )
        } else {
            false
        };

        if auto_zoom_finished {
            self.auto_zoom = None;
        }
        let clamped_dt = if dt_secs.is_finite() {
            dt_secs.clamp(0.0, 0.1)
        } else {
            0.0
        };
        if moved {
            self.dirty.needs_redraw = true;
        }
        if self.turns_continuously() && clamped_dt > 0.0 {
            self.advance_rotation(clamped_dt);
            moved = true;
        }
        if moved && self.history.is_gesture_open() {
            let mut state = self.state.clone();
            if self.gesture_coasts {
                // Whatever else changed since the zoom was released isn't part of its undo step.
                state = (*self.history.current().state).clone();
                state.viewport = self.state.viewport.clone();
            }
            self.history.update_gesture(state);
        }
        if self.gesture_coasts && !self.kinematics.is_moving() {
            self.gesture_coasts = false;
            self.history.end_gesture();
        }

        let palette_cycled = clamped_dt > 0.0 && self.advance_palette(clamped_dt);

        TickResult {
            moved,
            auto_zoom_finished,
            palette_cycled,
            needs_render: moved || self.dirty.any() || self.last_stats.incomplete,
        }
    }

    pub fn turns_continuously(&self) -> bool {
        let rotate = &self.state.filters.rotate;
        rotate.enabled && rotate.continuous_speed_rad.abs() > 1e-6
    }

    /// Whether the picture changes in every frame without anyone touching it.
    pub fn effects_running(&self) -> bool {
        let palette = &self.state.palette;
        self.turns_continuously() || (palette.cycle_enabled && palette.cycle_speed != 0.0)
    }

    fn advance_rotation(&mut self, dt_secs: f64) {
        let turned = dt_secs * self.state.filters.rotate.continuous_speed_rad;
        self.unwrapped_angle_rad = self.unwrapped_angle_rad() + turned;
        let angle = normalize_angle(self.unwrapped_angle_rad);
        self.state.angle_rad = angle;
        self.state.filters.rotate.angle_rad = angle;
        self.dirty.effects_advanced = true;
    }

    /// Moves the colors if cycling is on. Returns whether they changed.
    fn advance_palette(&mut self, dt_secs: f64) -> bool {
        let cycle_len = self.active_palette().cycle_len() as f32;
        let palette = &mut self.state.palette;
        let phase = (palette.phase + dt_secs as f32 * palette.cycle_speed).rem_euclid(cycle_len);
        if !palette.cycle_enabled || phase == palette.phase {
            return false;
        }
        palette.phase = phase;
        self.dirty.effects_advanced = true;
        true
    }

    /// The angle including whole turns, which scripts need to turn as far as XaoS does.
    pub fn unwrapped_angle_rad(&self) -> f64 {
        let angle = self.state.angle_rad;
        // Anything that sets the angle in another way starts again without turns.
        if normalize_angle(self.unwrapped_angle_rad - angle).abs() < 1e-9 {
            self.unwrapped_angle_rad
        } else {
            angle
        }
    }

    /// Counts turns from the current angle again.
    pub fn forget_turns(&mut self) {
        self.unwrapped_angle_rad = self.state.angle_rad;
    }

    /// A snapshot whose angle includes whole turns. Applying it to a session keeps them.
    pub fn snapshot_with_turns(&self) -> SessionState {
        let mut state = self.state.clone();
        state.angle_rad = self.unwrapped_angle_rad();
        state.filters.rotate.angle_rad = state.angle_rad;
        state
    }

    /// Advances continuous auto-rotation and palette cycling by `dt_secs` without the
    /// interactive `0.1s` frame clamp (used by deterministic script `seek()`).
    pub fn advance_continuous_effects(&mut self, dt_secs: f64) {
        if !(dt_secs.is_finite() && dt_secs > 0.0) {
            return;
        }
        if self.turns_continuously() {
            self.advance_rotation(dt_secs);
        }
        self.advance_palette(dt_secs);
    }

    #[inline]
    fn rotate_screen_offset(&self, vx: f64, vy: f64) -> (f64, f64) {
        let angle = self.state.filters.effective_rotation_rad();
        if angle == 0.0 {
            (vx, vy)
        } else {
            let (sin_a, cos_a) = angle.sin_cos();
            (vx * cos_a + vy * sin_a, -vx * sin_a + vy * cos_a)
        }
    }

    /// Pans the viewport by a pixel drag delta `(delta_px_x, delta_px_y)`.
    /// Dragging right/down moves the fractal image with the cursor, shifting the center left/up.
    pub fn pan_by_pixels(
        &mut self,
        delta_px_x: f64,
        delta_px_y: f64,
        width: usize,
        height: usize,
    ) {
        if width == 0 || height == 0 || !delta_px_x.is_finite() || !delta_px_y.is_finite() {
            return;
        }
        self.auto_zoom = None;
        self.autopilot.set_enabled(false);
        self.kinematics.stop();
        let rect = self.state.viewport.complex_rect(width, height);
        let vx = -delta_px_x * (rect.width() / width as f64);
        let vy = -delta_px_y * (rect.height() / height as f64);
        let (dx, dy) = self.rotate_screen_offset(vx, vy);
        self.state.viewport.pan_by_offset(dx, dy);
        self.dirty.needs_redraw = true;
        self.update_open_gesture();
    }

    /// Performs a discrete/smooth scroll-wheel zoom centered on `focus_px`.
    pub fn zoom_scroll(
        &mut self,
        focus_px: (f64, f64),
        width: usize,
        height: usize,
        scale_factor: f64,
    ) {
        if width == 0
            || height == 0
            || !scale_factor.is_finite()
            || scale_factor <= 0.0
            || !focus_px.0.is_finite()
            || !focus_px.1.is_finite()
        {
            return;
        }
        self.auto_zoom = None;
        self.autopilot.set_enabled(false);
        let (vx, vy) = self
            .state
            .viewport
            .pixel_offset(focus_px.0, focus_px.1, width, height);
        let (dx, dy) = self.rotate_screen_offset(vx, vy);
        self.state.viewport.zoom_toward_offset(dx, dy, scale_factor);
        self.dirty.needs_redraw = true;
        self.update_open_gesture();
    }

    pub fn rotate_by_radians(&mut self, delta_rad: f64) {
        if delta_rad.is_finite() {
            self.set_angle_rad(self.state.angle_rad + delta_rad);
        }
    }

    pub fn set_angle_rad(&mut self, angle_rad: f64) {
        if !angle_rad.is_finite() {
            return;
        }
        self.unwrapped_angle_rad = angle_rad;
        let normalized = normalize_angle(angle_rad);
        if (normalized - self.state.angle_rad).abs() > f64::EPSILON {
            let was_enabled = self.state.filters.rotate.enabled;
            self.state.angle_rad = normalized;
            self.state.filters.rotate.angle_rad = normalized;
            if normalized.abs() > 1e-9 && (TAU - normalized).abs() > 1e-9 {
                self.state.filters.rotate.enabled = true;
                if !was_enabled && self.state.filters.rotate.continuous_speed_rad.abs() <= 1e-9 {
                    self.state.filters.rotate.mode = RotateMode::ExactAnalytic;
                }
            }
            self.dirty.needs_redraw = true;
            self.update_open_gesture();
        }
    }

    pub fn set_filters(&mut self, mut filters: FilterConfig) {
        if filters.rotate.angle_rad.is_finite() {
            let norm = normalize_angle(filters.rotate.angle_rad);
            filters.rotate.angle_rad = norm;
            self.state.angle_rad = norm;
        }
        if self.state.filters != filters {
            self.state.filters = filters;
            self.dirty.needs_redraw = true;
            self.update_open_gesture();
        }
    }

    pub fn set_filter_enabled(&mut self, id: FilterId, enabled: bool) {
        self.state.filters.set_enabled(id, enabled);
        self.dirty.needs_redraw = true;
    }

    pub fn toggle_filter(&mut self, id: FilterId) {
        let cur = self.state.filters.is_enabled(id);
        self.set_filter_enabled(id, !cur);
    }

    pub fn reset_filters(&mut self) {
        self.state.filters.reset_all();
        self.state.angle_rad = 0.0;
        self.dirty.needs_redraw = true;
    }

    pub fn set_rotate_mode(&mut self, mode: RotateMode) {
        if self.state.filters.rotate.mode != mode {
            self.state.filters.rotate.mode = mode;
            self.dirty.needs_redraw = true;
            self.update_open_gesture();
        }
    }

    #[inline]
    pub fn navigation(&self) -> NavigationSettings {
        self.navigation
    }

    pub fn set_left_drag_pan(&mut self, enabled: bool) {
        self.navigation.left_drag_pan = enabled;
    }

    pub fn set_fixed_step_zoom(&mut self, enabled: bool) {
        self.navigation.fixed_step_zoom = enabled;
    }

    pub fn set_wheel_follow(&mut self, enabled: bool) {
        self.navigation.wheel_follow = enabled;
    }

    pub fn set_wheel_step(&mut self, step: f64) {
        self.navigation.wheel_step = NavigationSettings::valid_wheel_step(step);
    }

    pub fn set_fixed_step_factor(&mut self, factor: f64) {
        if factor.is_finite() {
            self.navigation.fixed_step_factor = factor.clamp(0.5, 0.995);
        }
    }

    // === History (256-entry Arc-backed Undo/Redo) ===

    #[inline]
    pub fn history(&self) -> &HistoryStack {
        &self.history
    }

    #[inline]
    pub fn can_undo(&self) -> bool {
        self.history.can_undo() || !self.state.same_snapshot(&self.history.current().state)
    }

    #[inline]
    pub fn can_redo(&self) -> bool {
        self.history.can_redo()
    }

    fn update_open_gesture(&mut self) {
        if std::mem::take(&mut self.gesture_coasts) {
            // This change has nothing to do with the zoom that still coasts.
            self.history.end_gesture();
        }
        if self.history.is_gesture_open() {
            self.history.update_gesture(self.state.clone());
        }
    }

    pub fn begin_gesture(&mut self, label: impl Into<String>) {
        self.gesture_coasts = false;
        self.history.begin_gesture(label);
    }

    /// Ends an undo step. If the zoom still coasts, what it covers until it rests is part of it.
    pub fn end_gesture(&mut self) {
        self.gesture_coasts = self.history.is_gesture_open() && self.kinematics.is_moving();
        if !self.gesture_coasts {
            self.history.end_gesture();
        }
    }

    pub fn record_history(&mut self, label: impl Into<String>) {
        self.history.push(label, self.state.clone());
    }

    pub fn undo(&mut self) -> bool {
        if !self.state.same_snapshot(&self.history.current().state) {
            self.history.push("Edit", self.state.clone());
        }
        if let Some(prev) = self.history.undo() {
            self.autopilot.set_enabled(false);
            self.restore_state((*prev).clone());
            true
        } else {
            false
        }
    }

    pub fn redo(&mut self) -> bool {
        if let Some(next) = self.history.redo() {
            self.autopilot.set_enabled(false);
            self.restore_state((*next).clone());
            true
        } else {
            false
        }
    }

    pub fn jump_to_history(&mut self, index: usize) -> bool {
        if let Some(target) = self.history.jump_to(index) {
            self.autopilot.set_enabled(false);
            self.restore_state((*target).clone());
            true
        } else {
            false
        }
    }

    // === Sample-Space Entropy Autopilot ===

    #[inline]
    pub fn autopilot_enabled(&self) -> bool {
        self.autopilot.is_enabled()
    }

    #[inline]
    pub fn autopilot_phase(&self) -> AutopilotPhase {
        self.autopilot.phase()
    }

    pub fn set_autopilot(&mut self, enabled: bool) {
        if enabled {
            self.auto_zoom = None;
            self.kinematics.stop();
        }
        self.autopilot.set_enabled(enabled);
        self.dirty.needs_redraw |= enabled;
    }

    pub fn toggle_autopilot(&mut self) {
        self.set_autopilot(!self.autopilot.is_enabled());
    }

    #[inline]
    pub fn autopilot_config(&self) -> &AutopilotConfig {
        self.autopilot.config()
    }

    pub fn set_autopilot_speed(&mut self, speed: f64) {
        self.autopilot.set_zoom_speed(speed);
    }

    pub fn observe_autopilot_score(
        &mut self,
        best_opt: Option<AutopilotTileScore>,
        max_score: f64,
    ) {
        self.autopilot
            .observe_tile_score(best_opt, max_score, self.state.viewport.span_x);
    }

    /// Commits a zoom-box selection into the viewport center, span, and rotation angle.
    pub fn commit_zoom_box(&mut self, zoom_box: ZoomBoxCommit) {
        self.kinematics.stop();
        self.auto_zoom = None;
        let (rdx, rdy) = self.rotate_screen_offset(zoom_box.center_dx, zoom_box.center_dy);
        self.state.viewport.zoom_to_box(
            rdx,
            rdy,
            zoom_box.span_x,
            zoom_box.span_y,
        );
        self.set_angle_rad(zoom_box.angle_rad);
        self.dirty.needs_redraw = true;
        if self.history.is_gesture_open() {
            self.history.update_gesture(self.state.clone());
        } else {
            self.history.push("Zoom Box", self.state.clone());
        }
    }

    /// Applies a jump or animated auto-zoom target and returns a status message.
    pub fn apply_target(&mut self, target: ZoomTarget) -> String {
        if target.jump {
            let span = target.target_span.unwrap_or(self.state.viewport.span_x);
            self.state.viewport = Viewport::at_high_precision(target.x, target.y, span);
            self.kinematics.stop();
            self.auto_zoom = None;
            self.dirty.invalidate_engine = true;
            self.dirty.needs_redraw = true;
            self.history.push("Jump to Target", self.state.clone());
            format!(
                "Jumped to span {span:.3e} (zoom {:.3e}x)",
                self.state.viewport.zoom_factor()
            )
        } else {
            let dx = target.x.sub_to_f64(&self.state.viewport.center_x).abs();
            let dy = target.y.sub_to_f64(&self.state.viewport.center_y).abs();
            let target_wider = target
                .target_span
                .is_some_and(|sp| sp > self.state.viewport.span_x);
            if dx > self.state.viewport.span_x
                || dy > self.state.viewport.span_y
                || target_wider
            {
                self.state.viewport = self.state.formula.default_viewport();
                self.dirty.invalidate_engine = true;
                self.dirty.needs_redraw = true;
            }
            let message = if let Some(sp) = target.target_span {
                format!("Auto-zooming to target (target span {sp:.3e})... Space to cancel")
            } else {
                "Auto-zooming to target continuously... Space to cancel".to_string()
            };
            self.auto_zoom = Some(target);
            message
        }
    }

    /// Cancels an active auto-zoom target. Returns `true` if one was active.
    pub fn cancel_auto_zoom(&mut self) -> bool {
        if self.auto_zoom.take().is_some() {
            self.kinematics.stop();
            true
        } else {
            false
        }
    }

    /// Replaces the viewport with exact `BigFixed` coordinates and spans.
    pub fn set_view(
        &mut self,
        center_x: BigFixed,
        center_y: BigFixed,
        span_x: f64,
        span_y: f64,
    ) {
        if self.move_view(center_x, center_y, span_x, span_y) {
            self.dirty.invalidate_engine = true;
        }
    }

    /// Smoothly updates the viewport without invalidating cached DP samples.
    ///
    /// Matches XaoS `(animateview ...)` semantics and preserves frame reuse
    /// during scripted `morphView` and continuous zoom playback.
    pub fn set_view_smooth(
        &mut self,
        center_x: BigFixed,
        center_y: BigFixed,
        span_x: f64,
        span_y: f64,
    ) {
        self.move_view(center_x, center_y, span_x, span_y);
    }

    /// Returns `false` and keeps the view if a span isn't a positive number.
    fn move_view(
        &mut self,
        center_x: BigFixed,
        center_y: BigFixed,
        span_x: f64,
        span_y: f64,
    ) -> bool {
        if !(span_x.is_finite() && span_x > 0.0 && span_y.is_finite() && span_y > 0.0) {
            return false;
        }
        let clamped_x = span_x.abs().clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN);
        let clamped_y = span_y.abs().clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN);
        let frac = BigFixed::required_frac_limbs(clamped_x.min(clamped_y));
        self.kinematics.stop();
        self.auto_zoom = None;
        self.state.viewport = Viewport {
            center_x: center_x.with_precision(frac),
            center_y: center_y.with_precision(frac),
            span_x: clamped_x,
            span_y: clamped_y,
        };
        self.dirty.needs_redraw = true;
        true
    }

    fn reset_rotation(&mut self) {
        self.state.angle_rad = 0.0;
        self.state.filters.rotate.angle_rad = 0.0;
        self.state.filters.rotate.enabled = false;
        self.state.filters.rotate.continuous_speed_rad = 0.0;
    }

    /// Resets view, zoom speed, iteration bias, and palette cycling to defaults. The view is the
    /// one of the current plane, see [`FractalSpec::default_view`].
    pub fn reset_view(&mut self) {
        self.state.viewport = if self.state.plane == PlaneTransform::Mu {
            self.state.formula.default_viewport()
        } else {
            self.state.fractal_spec().default_view()
        };
        self.state.scripted_julia_seed = None;
        self.reset_rotation();
        self.kinematics.stop();
        self.kinematics.reset_speed();
        self.auto_zoom = None;
        self.state.calculation.iter_multiplier = 1.0;
        self.state.calculation.manual_max_iterations = None;
        let fixed_limit = self.state.fix_limit_for_coloring(None);
        self.limit_for_coloring = fixed_limit.or(self.limit_for_coloring);
        self.state.palette.phase = 0.0;
        self.state.palette.cycle_enabled = false;
        self.dirty.invalidate_engine = true;
        self.dirty.needs_redraw = true;
        self.dirty.phase_changed = true;
        self.dirty.calc_settings_changed = true;
        self.dirty.iter_limit_changed = true;
        self.history.push("Reset View", self.state.clone());
    }

    pub fn force_recalculate(&mut self) {
        self.dirty.invalidate_engine = true;
        self.dirty.needs_redraw = true;
    }

    fn remember_user_formula(&mut self) {
        if self.state.formula.as_user().is_some() {
            self.last_user_formula = Some(self.state.formula.clone());
        }
    }

    /// The active user formula, or else the last one used, or else the default.
    pub fn user_formula(&self) -> Formula {
        self.used_user_formula().unwrap_or_else(Formula::default_user)
    }

    /// The active user formula, or else the last one used, if there was one.
    pub fn used_user_formula(&self) -> Option<Formula> {
        if self.state.formula.as_user().is_some() {
            return Some(self.state.formula.clone());
        }
        self.last_user_formula.clone()
    }

    /// Replaces the text of the active user formula and keeps the view, mode and all other
    /// settings. Returns `false` if no user formula is active.
    pub fn edit_user_formula(&mut self, formula: Formula) -> bool {
        if self.state.formula.as_user().is_none() || formula.as_user().is_none() {
            return false;
        }
        if self.state.formula != formula {
            self.state.formula = formula;
            self.auto_zoom = None;
            self.dirty.invalidate_engine = true;
            self.dirty.calc_settings_changed = true;
            self.dirty.needs_redraw = true;
            self.history.push("Edit Formula", self.state.clone());
        }
        true
    }

    /// Selects the active fractal formula with its own viewport, mode and bailout. The plane stays,
    /// and the viewport is the one for it, see [`FractalSpec::default_view`].
    ///
    /// XaoS keeps the bailout. Older links and scenes often have 256, where Barnsley 1 is black,
    /// so here every formula starts with its own.
    pub fn set_formula(&mut self, formula: impl Into<Formula>) {
        let formula = formula.into();
        let meta = formula.meta();
        let viewport = FractalSpec {
            plane: self.state.plane,
            ..FractalSpec::for_formula(formula.clone())
        }
        .default_view();
        let label = format!("Formula: {}", meta.display_name);
        let bailout_sq = Some(meta.default_bailout_sq);
        self.switch_formula(formula, viewport, meta.default_mode(), bailout_sq, label);
    }

    /// Selects `formula` with the view, mode and bailout it was saved with, as a built-in
    /// formula brings its own, and otherwise like [`Self::set_formula`]. One undo step, named
    /// `label`.
    pub fn set_formula_at(
        &mut self,
        label: impl Into<String>,
        formula: Formula,
        viewport: Viewport,
        mode: FractalMode,
        bailout_sq: f64,
    ) {
        self.switch_formula(formula, viewport, mode, Some(bailout_sq), label.into());
    }

    fn switch_formula(
        &mut self,
        formula: Formula,
        viewport: Viewport,
        mode: FractalMode,
        bailout_sq: Option<f64>,
        label: String,
    ) {
        // Whatever isn't in the history yet stays an undo step of its own.
        self.history.push("Edit", self.state.clone());
        self.remember_user_formula();
        self.state.viewport = viewport;
        self.state.formula = formula;
        self.state.mode = mode;
        self.state.z0_offset = (0.0, 0.0);
        self.state.scripted_julia_seed = None;
        self.reset_rotation();
        if let Some(bailout_sq) = bailout_sq.filter(|b| b.is_finite()) {
            self.state.calculation.bailout_radius_sq = bailout_sq.max(MIN_BAILOUT_RADIUS_SQ);
        }
        self.kinematics.stop();
        self.auto_zoom = None;
        self.autopilot.set_enabled(false);
        self.dirty.invalidate_engine = true;
        self.dirty.calc_settings_changed = true;
        self.dirty.needs_redraw = true;
        self.history.push(label, self.state.clone());
    }

    /// Selects the active complex plane transform and schedules a full recalculation.
    ///
    /// XaoS keeps the coordinates, which are a different place on another plane. Here the view
    /// becomes the default one of the plane, see [`FractalSpec::default_view`], also if the plane
    /// is already active, like that of a formula.
    pub fn set_plane(&mut self, plane: PlaneTransform) {
        // Whatever isn't in the history yet stays an undo step of its own.
        self.history.push("Edit", self.state.clone());
        self.state.plane = plane;
        self.state.viewport = self.state.fractal_spec().default_view();
        self.kinematics.stop();
        self.auto_zoom = None;
        self.autopilot.set_enabled(false);
        self.dirty.invalidate_engine = true;
        self.dirty.calc_settings_changed = true;
        self.dirty.needs_redraw = true;
        self.history
            .push(format!("Plane: {}", plane.display_name()), self.state.clone());
    }

    /// Cycles to the next complex plane transform in [`PlaneTransform::ALL`].
    pub fn next_plane(&mut self) {
        let cur = PlaneTransform::ALL
            .iter()
            .position(|&p| p == self.state.plane)
            .unwrap_or(0);
        let next = PlaneTransform::ALL[(cur + 1) % PlaneTransform::ALL.len()];
        self.set_plane(next);
    }

    /// Switches between Parameter and Julia modes, resetting the viewport cleanly when
    /// crossing mode boundaries.
    pub fn set_mode(&mut self, mode: FractalMode) {
        let was_julia = self.state.mode.is_julia();
        let is_julia = mode.is_julia();
        if self.state.mode.same_as(&mode) {
            return;
        }
        self.state.mode = mode;
        if was_julia != is_julia {
            self.state.viewport = self.state.fractal_spec().default_view();
            self.reset_rotation();
        }
        self.kinematics.stop();
        self.auto_zoom = None;
        self.dirty.invalidate_engine = true;
        self.dirty.calc_settings_changed = true;
        self.dirty.needs_redraw = true;
    }

    /// Toggles between Parameter and Julia modes. When entering Julia mode, selects
    /// `cursor_complex` if provided, else the current zoomed center, else the formula's
    /// default seed (or `(-0.7, 0.27015)` for Mandelbrot).
    pub fn toggle_julia_mode(&mut self, cursor_complex: Option<(BigFixed, BigFixed)>) {
        if self.state.mode.is_julia() {
            self.set_mode(FractalMode::Parameter);
            self.history.push("Parameter Mode", self.state.clone());
            return;
        }
        let meta = self.state.formula.meta();
        let (seed_re, seed_im) = if let Some((re, im)) = cursor_complex {
            (re, im)
        } else if self.state.viewport.zoom_factor() > 1.5 {
            (
                self.state.viewport.center_x.clone(),
                self.state.viewport.center_y.clone(),
            )
        } else if meta.default_seed != (0.0, 0.0) {
            (
                BigFixed::from_f64(meta.default_seed.0, 2),
                BigFixed::from_f64(meta.default_seed.1, 2),
            )
        } else {
            (
                BigFixed::from_f64(-0.7, 2),
                BigFixed::from_f64(0.27015, 2),
            )
        };
        self.set_mode(FractalMode::Julia { seed_re, seed_im });
        self.history.push("Julia Mode", self.state.clone());
    }

    /// Updates the Julia seed in place without resetting the viewport so live seed
    /// editing stays framed.
    pub fn set_julia_seed(&mut self, seed_re: BigFixed, seed_im: BigFixed) {
        let next = FractalMode::Julia { seed_re, seed_im };
        if self.state.mode.same_as(&next) {
            return;
        }
        self.state.mode = next;
        self.dirty.invalidate_engine = true;
        self.dirty.calc_settings_changed = true;
        self.dirty.needs_redraw = true;
    }

    /// Updates the initial `z0` offset (`bre, bim`), clamped to `[-10.0, 10.0]`.
    pub fn set_z0_offset(&mut self, re: f64, im: f64) {
        if !re.is_finite() || !im.is_finite() {
            return;
        }
        let next = (re.clamp(-10.0, 10.0), im.clamp(-10.0, 10.0));
        if next != self.state.z0_offset {
            self.state.z0_offset = next;
            self.dirty.invalidate_engine = true;
            self.dirty.calc_settings_changed = true;
            self.dirty.needs_redraw = true;
            self.history.push("z0 Offset", self.state.clone());
        }
    }

    pub fn reset_z0_offset(&mut self) {
        self.set_z0_offset(0.0, 0.0);
    }

    pub fn set_julia_explorer_mode(&mut self, mode: JuliaExplorerMode) {
        self.state.julia_explorer_mode = mode;
    }

    /// Overrides the Julia Explorer PiP preview seed from scripted tutorials (`fastjulia` + `juliaseed`).
    pub fn set_scripted_julia_seed(&mut self, seed: Option<(f64, f64)>) {
        self.state.scripted_julia_seed = seed;
    }

    pub fn toggle_julia_explorer(&mut self) {
        self.state.scripted_julia_seed = None;
        self.state.julia_explorer_mode = match self.state.julia_explorer_mode {
            JuliaExplorerMode::Off => JuliaExplorerMode::Pip,
            JuliaExplorerMode::Pip | JuliaExplorerMode::SplitView => JuliaExplorerMode::Off,
        };
    }

    pub fn toggle_julia_split_view(&mut self) {
        self.state.scripted_julia_seed = None;
        self.state.julia_explorer_mode = match self.state.julia_explorer_mode {
            JuliaExplorerMode::Off | JuliaExplorerMode::Pip => JuliaExplorerMode::SplitView,
            JuliaExplorerMode::SplitView => JuliaExplorerMode::Off,
        };
    }

    pub fn set_orbit_inspector(&mut self, enabled: bool) {
        self.state.orbit_inspector_enabled = enabled;
    }

    pub fn toggle_orbit_inspector(&mut self) {
        self.state.orbit_inspector_enabled = !self.state.orbit_inspector_enabled;
    }

    pub fn scale_zoom_speed(&mut self, factor: f64) {
        self.kinematics.scale_speed(factor);
    }

    pub fn set_zoom_speed(&mut self, mult: f64) {
        self.kinematics.set_speed_multiplier(mult);
    }

    pub fn reset_zoom_speed(&mut self) {
        self.kinematics.reset_speed();
    }

    /// Scales the adaptive iteration multiplier and clears any manual iteration override. With an
    /// inside coloring mode, which needs a fixed limit, it scales that limit instead.
    pub fn scale_iter_multiplier(&mut self, factor: f64) {
        if !factor.is_finite() || factor <= 0.0 {
            return;
        }
        if self.needs_fixed_limit() {
            let limit = (self.effective_max_iterations() as f64 * factor).round();
            self.set_manual_max_iterations(Some(limit as u32));
            return;
        }
        self.change_iterations(|calculation| {
            calculation.manual_max_iterations = None;
            calculation.iter_multiplier = (calculation.iter_multiplier * factor)
                .clamp(MIN_ITER_MULTIPLIER, MAX_ITER_MULTIPLIER);
        });
    }

    /// Sets the adaptive iteration multiplier directly and clears any manual override.
    pub fn set_iter_multiplier(&mut self, mult: f64) {
        if !mult.is_finite() || mult <= 0.0 {
            return;
        }
        self.change_iterations(|calculation| {
            calculation.manual_max_iterations = None;
            calculation.iter_multiplier = mult.clamp(MIN_ITER_MULTIPLIER, MAX_ITER_MULTIPLIER);
        });
    }

    pub fn set_manual_max_iterations(&mut self, iters: Option<u32>) {
        self.change_iterations(|calculation| {
            calculation.manual_max_iterations =
                iters.map(|v| v.clamp(MIN_MANUAL_ITERATIONS, MAX_ITERATION_LIMIT));
        });
    }

    fn change_iterations(&mut self, change: impl FnOnce(&mut CalculationSettings)) {
        let prev = self.effective_max_iterations();
        change(&mut self.state.calculation);
        if let Some(limit) = self.state.fix_limit_for_coloring(None) {
            self.limit_for_coloring = Some(limit);
        }
        let next = self.effective_max_iterations();
        self.dirty.iter_biased_down |= next < prev;
        self.dirty.iter_limit_changed |= next != prev;
        self.dirty.needs_redraw = true;
        self.dirty.calc_settings_changed = true;
    }

    pub fn set_bailout_radius_sq(&mut self, bailout_sq: f64) {
        if !bailout_sq.is_finite() {
            return;
        }
        let clamped = bailout_sq.max(MIN_BAILOUT_RADIUS_SQ);
        if (clamped - self.state.calculation.bailout_radius_sq).abs() > f64::EPSILON {
            self.state.calculation.bailout_radius_sq = clamped;
            self.dirty.invalidate_engine = true;
            self.dirty.calc_settings_changed = true;
            self.dirty.needs_redraw = true;
            self.history.push("Bailout", self.state.clone());
        }
    }

    pub fn set_use_periodicity(&mut self, enabled: bool) {
        if self.state.calculation.use_periodicity != enabled {
            self.state.calculation.use_periodicity = enabled;
            self.dirty.invalidate_engine = true;
            self.dirty.calc_settings_changed = true;
            self.dirty.needs_redraw = true;
            self.update_open_gesture();
        }
    }

    pub fn toggle_periodicity(&mut self) {
        self.set_use_periodicity(!self.state.calculation.use_periodicity);
    }

    pub fn set_solid_guess_range(&mut self, range: usize) {
        let clamped = range.min(8);
        let prev_range = self.state.calculation.solid_guess_range;
        let prev_adaptive = self.state.calculation.adaptive_solid_guess;
        let changed = prev_range != clamped || prev_adaptive;
        let lowered = clamped < prev_range || (prev_adaptive && clamped == 0);
        self.state.calculation.solid_guess_range = clamped;
        self.state.calculation.adaptive_solid_guess = false;
        self.dirty.calc_settings_changed = true;
        if changed {
            self.dirty.needs_redraw = true;
        }
        if lowered {
            self.dirty.invalidate_engine = true;
        }
    }

    pub fn set_adaptive_solid_guess(&mut self, enabled: bool) {
        if self.state.calculation.adaptive_solid_guess != enabled {
            self.state.calculation.adaptive_solid_guess = enabled;
            self.dirty.calc_settings_changed = true;
        }
    }

    pub fn set_force_perturbation(&mut self, force: bool) {
        if self.state.calculation.force_perturbation != force {
            self.state.calculation.force_perturbation = force;
            self.dirty.invalidate_engine = true;
            self.dirty.calc_settings_changed = true;
            self.dirty.needs_redraw = true;
            self.update_open_gesture();
        }
    }

    pub fn toggle_force_perturbation(&mut self) {
        self.set_force_perturbation(!self.state.calculation.force_perturbation);
    }

    pub fn next_palette(&mut self) {
        let next = (self.state.palette.preset_index + 1) % self.presets.len();
        self.set_palette_preset(next);
    }

    pub fn prev_palette(&mut self) {
        let len = self.presets.len();
        let prev = (self.state.palette.preset_index + len - 1) % len;
        self.set_palette_preset(prev);
    }

    /// Rebuilds the colors after the palette settings changed.
    fn rebuild_active_palette(&mut self) {
        let (spec, lut) = rebuild_palette_from_settings(&self.state.palette, &self.presets);
        self.active_palette_name = spec.name.clone();
        self.active_palette_spec = spec;
        self.active_palette_cache = lut;
        self.palette_version = self.palette_version.wrapping_add(1);
        self.wrap_palette_phase();
        self.dirty.palette_changed = true;
        self.dirty.phase_changed = true;
    }

    fn wrap_palette_phase(&mut self) {
        let cycle_len = self.active_palette_cache.cycle_len() as f32;
        self.state.palette.phase = self.state.palette.phase.rem_euclid(cycle_len);
    }

    pub fn set_palette_preset(&mut self, idx: usize) {
        let wrapped = idx % self.presets.len();
        self.state.palette.preset_index = wrapped;
        self.state.palette.procedural_seed = None;
        self.state.palette.custom_spec = None;
        self.rebuild_active_palette();
    }

    /// Rebuilds the active palette using `space` interpolation.
    pub fn set_palette_interpolation(&mut self, space: InterpolationSpace) {
        if self.state.palette.interpolation == space {
            return;
        }
        self.state.palette.interpolation = space;
        if let Some(custom) = self.state.palette.custom_spec.as_mut() {
            custom.interpolation = space;
        }
        self.rebuild_active_palette();
    }

    /// Generates and activates a deterministic procedural palette.
    pub fn generate_random_palette(&mut self, seed: u32, algorithm: PaletteAlgorithm) {
        self.state.palette.procedural_seed = Some((seed, algorithm));
        self.state.palette.custom_spec = None;
        self.rebuild_active_palette();
    }

    /// Activates a custom user-defined or imported [`PaletteSpec`].
    pub fn set_custom_palette(&mut self, spec: PaletteSpec) {
        self.state.palette.procedural_seed = None;
        self.state.palette.interpolation = spec.interpolation;
        self.state.palette.custom_spec = Some(spec);
        self.rebuild_active_palette();
    }

    /// Shifts the palette phase by a discrete number of LUT steps (positive or negative).
    pub fn shift_palette_steps(&mut self, steps: i32) {
        let cycle_len = self.active_palette_cache.cycle_len() as f32;
        self.state.palette.phase = (self.state.palette.phase + steps as f32).rem_euclid(cycle_len);
        self.dirty.phase_changed = true;
    }

    /// Flips live palette cycling direction and ensures cycling is enabled.
    pub fn reverse_palette_cycling(&mut self) {
        if self.state.palette.cycle_speed.abs() < 0.01 {
            self.state.palette.cycle_speed = -DEFAULT_PALETTE_CYCLE_SPEED;
        } else {
            self.state.palette.cycle_speed = -self.state.palette.cycle_speed;
        }
        self.state.palette.cycle_enabled = true;
    }

    pub fn set_smooth_coloring(&mut self, smooth: bool) {
        let mut next = self.state.palette.coloring;
        next.out_mode = if smooth {
            OutColorMode::Smooth
        } else {
            OutColorMode::Iter
        };
        self.set_coloring(next);
    }

    pub fn set_coloring(&mut self, coloring: ColoringSpec) {
        let smooth = coloring.out_mode == OutColorMode::Smooth;
        if self.state.palette.coloring != coloring || self.state.palette.smooth_coloring != smooth {
            self.state.palette.coloring = coloring;
            self.state.palette.smooth_coloring = smooth;
            self.fix_or_free_limit();
            self.dirty.smooth_changed = true;
            self.dirty.needs_redraw = true;
            self.update_open_gesture();
        }
    }

    /// Whether the fixed limit only replaces the automatic one for the coloring mode. Another mode
    /// makes it automatic again.
    pub fn limit_is_for_coloring(&self) -> bool {
        self.limit_for_coloring.is_some()
            && self.limit_for_coloring == self.state.calculation.manual_max_iterations
    }

    /// Whether the coloring rules out an automatic iteration limit.
    pub fn needs_fixed_limit(&self) -> bool {
        self.state.palette.coloring.depends_on_limit()
    }

    /// Fixes the limit at its present value if the new coloring needs that. Otherwise, the limit
    /// becomes automatic again, unless somebody changed it since it was fixed.
    fn fix_or_free_limit(&mut self) {
        let shown = self.last_stats.max_iterations;
        let shown = (shown > 0 && !self.dirty.invalidate_engine).then_some(shown);
        if let Some(limit) = self.state.fix_limit_for_coloring(shown) {
            self.limit_for_coloring = Some(limit);
        } else if !self.needs_fixed_limit() {
            let fixed = self.limit_for_coloring.take();
            if fixed.is_some() && fixed == self.state.calculation.manual_max_iterations {
                self.state.calculation.manual_max_iterations = None;
                self.dirty.calc_settings_changed = true;
            }
        }
    }

    pub fn set_out_color_mode(&mut self, mode: OutColorMode) {
        let mut next = self.state.palette.coloring;
        next.out_mode = mode;
        self.set_coloring(next);
    }

    pub fn set_in_color_mode(&mut self, mode: InColorMode) {
        let mut next = self.state.palette.coloring;
        next.in_mode = mode;
        self.set_coloring(next);
    }

    pub fn set_out_tcolor_mode(&mut self, mode: TrueColorMode) {
        let mut next = self.state.palette.coloring;
        next.out_tcolor = mode;
        self.set_coloring(next);
    }

    pub fn set_in_tcolor_mode(&mut self, mode: TrueColorMode) {
        let mut next = self.state.palette.coloring;
        next.in_tcolor = mode;
        self.set_coloring(next);
    }

    pub fn next_out_color_mode(&mut self) {
        self.set_out_color_mode(self.state.palette.coloring.out_mode.next());
    }

    pub fn next_in_color_mode(&mut self) {
        self.set_in_color_mode(self.state.palette.coloring.in_mode.next());
    }

    pub fn set_de_shading(&mut self, enabled: bool) {
        let mut next = self.state.palette.coloring;
        next.de_shading = enabled;
        self.set_coloring(next);
    }

    pub fn toggle_de_shading(&mut self) {
        self.set_de_shading(!self.state.palette.coloring.de_shading);
    }

    pub fn toggle_smooth_coloring(&mut self) {
        self.set_smooth_coloring(!self.state.palette.smooth_coloring);
    }

    pub fn set_palette_cycling(&mut self, enabled: bool) {
        self.state.palette.cycle_enabled = enabled;
    }

    pub fn toggle_palette_cycling(&mut self) {
        self.state.palette.cycle_enabled = !self.state.palette.cycle_enabled;
    }

    pub fn set_palette_cycle_speed(&mut self, speed: f32) {
        if speed.is_finite() {
            self.state.palette.cycle_speed = speed.clamp(-240.0, 240.0);
        }
    }

    pub fn set_palette_phase(&mut self, phase: f32) {
        if phase.is_finite() {
            let cycle_len = self.active_palette().cycle_len() as f32;
            self.state.palette.phase = phase.rem_euclid(cycle_len);
            self.dirty.phase_changed = true;
        }
    }

    pub fn snapshot(&self) -> SessionState {
        self.state.clone()
    }

    /// Restores a previously captured [`SessionState`] snapshot and marks engine state dirty.
    pub fn restore_state(&mut self, mut state: SessionState) {
        state.palette.preset_index %= self.presets.len();
        self.unwrapped_angle_rad = sync_rotation_fields(&mut state);
        let fixed_limit = state.fix_limit_for_coloring(None);
        self.limit_for_coloring = fixed_limit.or(self.limit_for_coloring);
        self.remember_user_formula();
        self.state = state;
        self.rebuild_active_palette();
        self.kinematics.stop();
        self.auto_zoom = None;
        self.dirty = SessionDirtyFlags {
            iter_limit_changed: true,
            ..SessionDirtyFlags::NEW_STATE
        };
    }

    /// Restores a snapshot and records it as a discrete entry in the Undo/Redo history stack.
    pub fn restore_state_with_history(&mut self, label: impl Into<String>, state: SessionState) {
        self.restore_state(state);
        self.history.push(label, self.state.clone());
    }

    /// Switches to `state` as one undo step, recalculating only what the changes need. A new
    /// palette, for example, keeps the calculated samples.
    pub fn apply_scene(&mut self, label: impl Into<String>, mut state: SessionState) {
        let old_limit = self.effective_max_iterations();
        state.palette.preset_index %= self.presets.len();
        self.unwrapped_angle_rad = sync_rotation_fields(&mut state);
        let fixed_limit = state.fix_limit_for_coloring(None);
        self.limit_for_coloring = fixed_limit.or(self.limit_for_coloring);
        self.remember_user_formula();
        let old = std::mem::replace(&mut self.state, state);
        let new = &self.state;

        let palette_changed = old.palette.preset_index != new.palette.preset_index
            || old.palette.interpolation != new.palette.interpolation
            || old.palette.procedural_seed != new.palette.procedural_seed
            || old.palette.custom_spec != new.palette.custom_spec
            || old.palette.xaos_c256 != new.palette.xaos_c256;
        if palette_changed {
            self.rebuild_active_palette();
        } else {
            self.wrap_palette_phase();
        }
        let new = &self.state;

        let view_changed = !old.viewport.center_x.exact_eq(&new.viewport.center_x)
            || !old.viewport.center_y.exact_eq(&new.viewport.center_y)
            || old.viewport.span_x != new.viewport.span_x
            || old.viewport.span_y != new.viewport.span_y;
        let fractal_changed = old.formula != new.formula
            || !old.mode.same_as(&new.mode)
            || old.plane != new.plane
            || old.z0_offset != new.z0_offset;
        // A changed iteration limit doesn't need a full recalculation, as in
        // `set_manual_max_iterations`. The other calculation settings do.
        let limits_only = CalculationSettings {
            base_min_iterations: old.calculation.base_min_iterations,
            max_iterations_cap: old.calculation.max_iterations_cap,
            iter_multiplier: old.calculation.iter_multiplier,
            manual_max_iterations: old.calculation.manual_max_iterations,
            ..new.calculation
        } == old.calculation;
        let calculation_changed = old.calculation != new.calculation;
        let coloring_changed = old.palette.coloring != new.palette.coloring
            || old.palette.smooth_coloring != new.palette.smooth_coloring;
        let phase_changed = old.palette.phase != new.palette.phase;

        if view_changed || fractal_changed {
            self.kinematics.stop();
            self.auto_zoom = None;
        }
        let new_limit = self.effective_max_iterations();
        self.dirty.needs_redraw = true;
        self.dirty.invalidate_engine |= view_changed || fractal_changed || !limits_only;
        self.dirty.calc_settings_changed |= fractal_changed || calculation_changed;
        self.dirty.phase_changed |= phase_changed;
        self.dirty.smooth_changed |= coloring_changed;
        self.dirty.iter_biased_down |= new_limit < old_limit;
        self.dirty.iter_limit_changed |= new_limit != old_limit;
        self.history.push(label, self.state.clone());
    }

    pub fn record_frame_stats(&mut self, stats: FrameStats, frame_ms: f64) {
        self.last_stats = stats;
        self.last_frame_ms = frame_ms;
    }

    /// Synchronizes pending session state changes into `engine` and clears dirty flags.
    pub fn sync_to_engine(&mut self, engine: &mut ZoomEngine, will_render: bool) {
        if self.dirty.invalidate_engine {
            engine.invalidate();
        }

        if self.dirty.calc_settings_changed {
            let mut spec = engine.spec().clone();
            spec.formula = self.state.formula.clone();
            spec.mode = self.state.mode.clone();
            spec.plane = self.state.plane;
            spec.z0_offset = self.state.z0_offset;
            spec.bailout_sq = self
                .state
                .calculation
                .bailout_radius_sq
                .max(MIN_BAILOUT_RADIUS_SQ);
            spec.use_periodicity = self.state.calculation.use_periodicity;
            engine.set_spec(spec);

            if self.state.calculation.adaptive_solid_guess {
                engine.set_adaptive_solid_guess(true);
            } else {
                engine.set_solid_guess_range(self.state.calculation.solid_guess_range);
            }
            engine.set_force_perturbation(self.state.calculation.force_perturbation);
        }

        if self.dirty.smooth_changed {
            if will_render {
                engine.set_coloring_deferred(self.state.palette.coloring);
            } else {
                engine.set_coloring(self.state.palette.coloring);
            }
        }

        if self.dirty.palette_changed {
            engine.set_palette_phase_deferred(self.state.palette.phase);
            if will_render {
                engine.set_palette_deferred(self.active_palette().clone());
            } else {
                engine.set_palette(self.active_palette().clone());
            }
        } else if self.dirty.phase_changed || self.dirty.effects_advanced {
            if will_render {
                engine.set_palette_phase_deferred(self.state.palette.phase);
            } else {
                engine.set_palette_phase(self.state.palette.phase);
            }
        }

        engine.set_exact_rotation_rad(if self.state.filters.uses_exact_rotation() {
            self.state.filters.effective_rotation_rad()
        } else {
            0.0
        });

        if will_render || self.dirty.invalidate_engine || self.dirty.calc_settings_changed {
            let target_iter = self.effective_max_iterations();
            let current_iter = if self.last_stats.max_iterations > 0 {
                self.last_stats.max_iterations
            } else {
                engine.config().max_iterations.max(1)
            };

            if self.dirty.invalidate_engine
                || self.dirty.iter_biased_down
                || self.dirty.iter_limit_changed
                || (self.state.calculation.manual_max_iterations.is_some()
                    && target_iter != current_iter)
            {
                engine.set_max_iterations(target_iter);
            } else if target_iter > current_iter.saturating_add(current_iter / 4)
                || target_iter < current_iter.saturating_sub(current_iter / 3)
            {
                engine.update_max_iterations_smooth(target_iter);
            }
        }

        self.dirty.clear();
    }

    /// Formats a multi-line human-readable coordinate dump for stdout/logs.
    pub fn format_coordinates_dump(&self) -> String {
        let (cx, cy) = self.state.viewport.format_center_coords();
        let span = self.state.viewport.span_x.min(self.state.viewport.span_y);
        format!(
            "--- center coordinates ---\n\
             x    = {cx}\n\
             y    = {cy}\n\
             span = {span:.6e} (zoom = {:.3e}x)\n\
             G    : {cx} {cy} {span:.6e}\n\
             CLI  : xaos-rs --zoom-to {cx} {cy} {span:.6e}\n\
             Jump : xaos-rs --goto {cx} {cy} {span:.6e}",
            self.state.viewport.zoom_factor(),
        )
    }

    /// Formats a compact single-line coordinate string suitable for clipboard copy.
    pub fn format_coordinates_compact(&self) -> String {
        let (cx, cy) = self.state.viewport.format_center_coords();
        let span = self.state.viewport.span_x.min(self.state.viewport.span_y);
        format!("{cx} {cy} {span:.6e}")
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::viewport::parse_zoom_target;

    #[test]
    fn a_zoom_keeps_its_speed_at_a_lower_frame_rate() {
        let zoomed = |rate: u32| {
            let mut session = SessionController::new();
            let start = session.viewport().span_x;
            for _ in 0..2 * rate {
                session.step_frame(true, false, None, 800, 600, 1.0 / f64::from(rate));
            }
            (start / session.viewport().span_x).ln()
        };
        let ratio = zoomed(20) / zoomed(60);
        assert!((0.95..1.05).contains(&ratio), "{ratio}");
    }

    #[test]
    fn a_zoom_is_one_undo_step_with_what_it_coasts() {
        let mut session = SessionController::new();
        let start = session.viewport().span_x;
        let run = |session: &mut SessionController, held: bool, frames: usize| {
            for _ in 0..frames {
                session.step_frame(held, false, None, 800, 600, 1.0 / 60.0);
            }
            session.viewport().span_x
        };
        session.begin_gesture("Zoom");
        let released = run(&mut session, true, 30);
        session.end_gesture();
        let rested = run(&mut session, false, 120);
        assert!(rested < released && !session.kinematics().is_moving());
        assert!(session.undo());
        assert_eq!(session.viewport().span_x, start);
        assert!(!session.can_undo() && session.redo());
        assert_eq!(session.viewport().span_x, rested);

        // Undoing while it coasts takes back the zoom, and stops it.
        session.begin_gesture("Zoom");
        run(&mut session, true, 30);
        session.end_gesture();
        run(&mut session, false, 2);
        assert!(session.undo());
        assert_eq!(run(&mut session, false, 10), rested);

        // Another change while it coasts isn't part of the zoom.
        session.begin_gesture("Zoom");
        run(&mut session, true, 30);
        session.end_gesture();
        run(&mut session, false, 2);
        session.set_use_periodicity(false);
        run(&mut session, false, 120);
        assert!(session.undo());
        assert!(session.state().calculation.use_periodicity);
        assert!(session.viewport().span_x < rested);
    }

    #[test]
    fn undo_separates_a_change_from_the_zoom_that_still_coasts() {
        type Change = fn(&mut SessionController);
        let changes: [Change; 4] = [
            |session| session.set_filter_enabled(FilterId::Edge, true),
            |session| session.state.palette.cycle_enabled = true,
            |session| session.set_adaptive_solid_guess(false),
            |session| session.shift_palette_steps(5),
        ];
        for (index, change) in changes.into_iter().enumerate() {
            let mut session = SessionController::new();
            let start = session.viewport().span_x;
            let run = |session: &mut SessionController, held: bool, frames: usize| {
                for _ in 0..frames {
                    session.step_frame(held, false, None, 800, 600, 1.0 / 60.0);
                }
            };
            session.begin_gesture("Zoom");
            run(&mut session, true, 30);
            session.end_gesture();
            run(&mut session, false, 2);
            let before = session.state().clone();
            change(&mut session);
            let changed = !session.state().same_snapshot(&before);
            run(&mut session, false, 120);
            let rested = session.viewport().span_x;
            assert!(rested < before.viewport.span_x);
            if changed {
                assert!(session.undo());
                assert_eq!(session.viewport().span_x, rested, "change {index}");
                assert!(session.state().filters == before.filters);
                assert!(session.state().calculation == before.calculation);
            }
            assert!(session.undo());
            assert_eq!(session.viewport().span_x, start, "change {index}");
        }
    }

    #[test]
    fn an_unfinished_frame_does_not_hold_up_the_zoom() {
        let mut session = SessionController::new();
        let unfinished = FrameStats {
            incomplete: true,
            ..FrameStats::default()
        };
        session.record_frame_stats(unfinished, 20.0);
        let span = session.viewport().span_x;
        // The zoom needs a moment to pick up speed.
        for _ in 0..5 {
            session.step_frame(true, false, Some((50.0, 50.0)), 100, 100, 1.0 / 60.0);
        }
        assert!(session.viewport().span_x < span);
    }

    #[test]
    fn session_pan_and_scroll_zoom_preserve_deep_bigfixed_precision() {
        let deep_x =
            BigFixed::from_decimal_str("-0.74364388703715870475219150611477", 10).unwrap();
        let deep_y =
            BigFixed::from_decimal_str("0.13182590420531197493124567890123", 10).unwrap();
        let span = 1e-40;
        let mut session = SessionController::new();
        session.set_view(deep_x.clone(), deep_y.clone(), span, span);

        // Pan 80 pixels right and 60 pixels down on an 800x600 canvas.
        let rect_before = session.viewport().complex_rect(800, 600);
        session.pan_by_pixels(80.0, 60.0, 800, 600);
        let expected_dx = -80.0 * (rect_before.width() / 800.0);
        let expected_dy = -60.0 * (rect_before.height() / 600.0);
        let actual_dx = session.viewport().center_x.sub_to_f64(&deep_x);
        let actual_dy = session.viewport().center_y.sub_to_f64(&deep_y);
        assert!(
            (actual_dx - expected_dx).abs() < span * 1e-9,
            "pan dx mismatch: got {actual_dx:e}, expected {expected_dx:e}"
        );
        assert!(
            (actual_dy - expected_dy).abs() < span * 1e-9,
            "pan dy mismatch: got {actual_dy:e}, expected {expected_dy:e}"
        );

        // Scroll zoom keeping the point under pixel (250, 180) fixed.
        let (focus_dx_before, focus_dy_before) =
            session.viewport().pixel_offset(250.0, 180.0, 800, 600);
        let center_x_before = session.viewport().center_x.clone();
        let center_y_before = session.viewport().center_y.clone();

        session.zoom_scroll((250.0, 180.0), 800, 600, 0.5);
        assert!((session.viewport().span_x - span * 0.5).abs() < span * 1e-12);

        let (focus_dx_after, focus_dy_after) =
            session.viewport().pixel_offset(250.0, 180.0, 800, 600);
        let shift_x = session.viewport().center_x.sub_to_f64(&center_x_before);
        let shift_y = session.viewport().center_y.sub_to_f64(&center_y_before);
        assert!(
            ((shift_x + focus_dx_after) - focus_dx_before).abs() < span * 1e-9,
            "scroll zoom did not anchor focus x"
        );
        assert!(
            ((shift_y + focus_dy_after) - focus_dy_before).abs() < span * 1e-9,
            "scroll zoom did not anchor focus y"
        );
    }

    #[test]
    fn session_zoom_box_commit_updates_center_span_and_angle() {
        let mut session = SessionController::new();
        assert!(
            ZoomBoxCommit::from_pixels(session.viewport(), 0, 600, (100.0, 100.0), 50.0, 50.0, 0.0)
                .is_none()
        );
        assert!(
            ZoomBoxCommit::from_pixels(session.viewport(), 800, 600, (100.0, 100.0), 0.0, 50.0, 0.0)
                .is_none()
        );

        let start_center_x = session.viewport().center_x.clone();
        let start_center_y = session.viewport().center_y.clone();
        let rect = session.viewport().complex_rect(800, 600);
        let zb = ZoomBoxCommit::from_pixels(
            session.viewport(),
            800,
            600,
            (600.0, 150.0),
            200.0,
            150.0,
            0.5,
        )
        .expect("valid zoom box");

        session.commit_zoom_box(zb);

        let expected_dx = -rect.half_width + 600.0 * (rect.width() / 800.0);
        let expected_dy = -rect.half_height + 150.0 * (rect.height() / 600.0);
        assert!((session.viewport().center_x.sub_to_f64(&start_center_x) - expected_dx).abs() < 1e-12);
        assert!((session.viewport().center_y.sub_to_f64(&start_center_y) - expected_dy).abs() < 1e-12);
        assert!((session.viewport().span_x - rect.width() * 0.25).abs() < 1e-12);
        assert!((session.viewport().span_y - rect.height() * 0.25).abs() < 1e-12);
        assert!((session.state().angle_rad - 0.5).abs() < 1e-12);
        assert!(session.auto_zoom().is_none());
    }

    #[test]
    fn session_sync_to_engine_applies_calc_and_palette_settings() {
        let mut session = SessionController::new();
        let mut engine = ZoomEngine::new(
            64,
            48,
            MandelbrotConfig::default(),
            TrueColorPalette::xaos_default(),
        );

        session.set_bailout_radius_sq(512.0);
        session.set_use_periodicity(false);
        session.set_solid_guess_range(2);
        session.set_force_perturbation(true);
        session.set_manual_max_iterations(Some(320));
        session.set_smooth_coloring(false);
        session.next_palette();
        session.set_palette_phase(12.5);

        session.sync_to_engine(&mut engine, true);

        assert_eq!(engine.config().bailout_radius_sq, 512.0);
        assert!(!engine.config().use_periodicity);
        assert_eq!(engine.config().max_iterations, 320);
        assert_eq!(engine.solid_guess_range(), 2);
        assert!(!engine.adaptive_solid_guess());
        assert!(engine.force_perturbation());
        assert!(!engine.smooth_coloring());
        assert_eq!(engine.palette().cycle_len(), session.active_palette().cycle_len());
        assert!((engine.palette_phase() - 12.5).abs() < 1e-5);
        assert!(!session.dirty_flags().any());
    }

    #[test]
    fn session_snapshot_and_restore_round_trip() {
        let mut session = SessionController::new();
        session.zoom_scroll((300.0, 200.0), 800, 600, 0.25);
        session.set_angle_rad(1.2);
        session.set_bailout_radius_sq(1024.0);
        session.set_use_periodicity(false);
        session.next_palette();
        session.set_palette_phase(7.0);
        session.set_smooth_coloring(false);
        session.set_manual_max_iterations(Some(2048));

        let snap = session.snapshot();

        session.reset_view();
        assert_eq!(session.state().angle_rad, 0.0);
        assert!(session.state().calculation.manual_max_iterations.is_none());

        session.restore_state(snap.clone());
        assert_eq!(session.viewport().span_x, snap.viewport.span_x);
        assert_eq!(
            session.viewport().center_x.sub_to_f64(&snap.viewport.center_x),
            0.0
        );
        assert_eq!(
            session.viewport().center_y.sub_to_f64(&snap.viewport.center_y),
            0.0
        );
        assert!((session.state().angle_rad - 1.2).abs() < 1e-12);
        assert_eq!(session.state().calculation, snap.calculation);
        assert_eq!(session.state().palette, snap.palette);
        assert!(session.dirty_flags().invalidate_engine);
    }

    #[test]
    fn session_auto_zoom_converges_and_cancels_on_manual_input() {
        let mut session = SessionController::new();
        let target = parse_zoom_target("-0.75 0.1 0.5").unwrap();
        let msg = session.apply_target(target);
        assert!(msg.contains("Auto-zooming"));
        assert!(session.auto_zoom().is_some());

        let mut finished = false;
        for _ in 0..2000 {
            let tick = session.step_frame(false, false, None, 800, 600, 1.0 / 60.0);
            if tick.auto_zoom_finished {
                finished = true;
                break;
            }
        }
        assert!(finished, "auto-zoom did not reach target span");
        assert!(session.auto_zoom().is_none());
        assert!((session.viewport().span_x - 0.5).abs() < 1e-9);

        let target2 = parse_zoom_target("-0.5 0.0 0.05").unwrap();
        session.apply_target(target2);
        assert!(session.auto_zoom().is_some());
        session.step_frame(true, false, Some((400.0, 300.0)), 800, 600, 1.0 / 60.0);
        assert!(session.auto_zoom().is_none(), "manual zoom must cancel auto-zoom");
    }

    #[test]
    fn session_julia_mode_seed_z0_and_explorers() {
        let mut session = SessionController::new();
        assert!(!session.state().mode.is_julia());

        // Toggle into Julia with high-precision cursor seed.
        let deep_re = BigFixed::from_decimal_str("-0.74364388703715870475219150611477", 4).unwrap();
        let deep_im = BigFixed::from_decimal_str("0.13182590420531197493124567890123", 4).unwrap();
        session.toggle_julia_mode(Some((deep_re.clone(), deep_im.clone())));
        assert!(session.state().mode.is_julia());
        match &session.state().mode {
            FractalMode::Julia { seed_re, seed_im } => {
                assert!(seed_re.exact_eq(&deep_re));
                assert!(seed_im.exact_eq(&deep_im));
            }
            _ => panic!("expected Julia mode"),
        }

        // set_julia_seed preserves viewport while updating high-precision seed.
        session.zoom_scroll((400.0, 300.0), 800, 600, 0.5);
        let span_before = session.viewport().span_x;
        let next_re = BigFixed::from_decimal_str("-0.123456789012345678901234567890", 4).unwrap();
        let next_im = BigFixed::from_decimal_str("0.745", 4).unwrap();
        session.set_julia_seed(next_re.clone(), next_im.clone());
        assert_eq!(session.viewport().span_x, span_before);
        assert!(session.state().mode.is_julia());

        // Toggle back to Parameter mode.
        session.toggle_julia_mode(None);
        assert!(!session.state().mode.is_julia());

        // z0_offset clamping and reset.
        session.set_z0_offset(12.0, -0.25);
        assert_eq!(session.state().z0_offset, (10.0, -0.25));
        session.reset_z0_offset();
        assert_eq!(session.state().z0_offset, (0.0, 0.0));

        // Explorer toggles.
        assert_eq!(session.state().julia_explorer_mode, JuliaExplorerMode::Off);
        session.toggle_julia_explorer();
        assert_eq!(session.state().julia_explorer_mode, JuliaExplorerMode::Pip);
        session.toggle_julia_split_view();
        assert_eq!(
            session.state().julia_explorer_mode,
            JuliaExplorerMode::SplitView
        );
        session.toggle_julia_explorer();
        assert_eq!(session.state().julia_explorer_mode, JuliaExplorerMode::Off);

        assert!(!session.state().orbit_inspector_enabled);
        session.toggle_orbit_inspector();
        assert!(session.state().orbit_inspector_enabled);
    }

    #[test]
    fn session_palette_shift_reverse_interpolation_and_procedural() {
        let mut session = SessionController::new();
        let v0 = session.palette_version();

        session.shift_palette_steps(8);
        assert!((session.state().palette.phase - 8.0).abs() < 1e-5);
        session.shift_palette_steps(-8);
        assert!(session.state().palette.phase.abs() < 1e-5);

        session.reverse_palette_cycling();
        assert!(session.state().palette.cycle_enabled);
        assert!(session.state().palette.cycle_speed < 0.0);

        session.set_palette_interpolation(InterpolationSpace::Oklch);
        assert_eq!(session.state().palette.interpolation, InterpolationSpace::Oklch);
        assert!(session.palette_version() > v0);

        let v1 = session.palette_version();
        session.generate_random_palette(123, PaletteAlgorithm::OklchHarmonic);
        assert_eq!(
            session.state().palette.procedural_seed,
            Some((123, PaletteAlgorithm::OklchHarmonic))
        );
        assert!(session.palette_version() > v1);
        assert!(session.active_palette_name().contains("Oklch #123"));

        let snap = session.snapshot();
        session.set_palette_preset(0);
        assert!(session.state().palette.procedural_seed.is_none());
        session.restore_state(snap);
        assert_eq!(
            session.state().palette.procedural_seed,
            Some((123, PaletteAlgorithm::OklchHarmonic))
        );
    }

    #[test]
    fn session_set_iter_multiplier_clamps_and_tracks_downward_bias() {
        let mut session = SessionController::new();
        session.set_manual_max_iterations(Some(500));
        let _ = session.take_dirty_flags();

        session.set_iter_multiplier(100.0);
        assert_eq!(session.state().calculation.iter_multiplier, MAX_ITER_MULTIPLIER);
        assert!(session.state().calculation.manual_max_iterations.is_none());
        let flags = session.take_dirty_flags();
        assert!(flags.calc_settings_changed && flags.needs_redraw);
        assert!(!flags.iter_biased_down);

        session.set_iter_multiplier(0.01);
        assert_eq!(session.state().calculation.iter_multiplier, MIN_ITER_MULTIPLIER);
        let flags = session.take_dirty_flags();
        assert!(flags.iter_biased_down && flags.calc_settings_changed);

        // Non-finite and non-positive values are ignored.
        session.set_iter_multiplier(f64::NAN);
        session.set_iter_multiplier(-2.0);
        assert_eq!(session.state().calculation.iter_multiplier, MIN_ITER_MULTIPLIER);
    }

    #[test]
    fn fixed_step_zoom_and_session_undo_redo_work() {
        let mut s1 = SessionController::new();
        let mut s2 = SessionController::new();
        s1.set_fixed_step_zoom(true);
        s1.set_fixed_step_factor(0.95);
        s2.set_fixed_step_zoom(true);
        s2.set_fixed_step_factor(0.95);

        let _ = s1.step_frame(true, false, Some((400.0, 300.0)), 800, 600, 0.008);
        let _ = s2.step_frame(true, false, Some((400.0, 300.0)), 800, 600, 0.050);
        assert!((s1.viewport().span_x - s2.viewport().span_x).abs() < 1e-12);

        s1.set_formula(FormulaId::Mandel3);
        s1.set_plane(PlaneTransform::InvMu);
        assert!(s1.can_undo());
        assert!(s1.undo());
        assert_eq!(s1.state().plane, PlaneTransform::Mu);
        assert_eq!(s1.state().formula, FormulaId::Mandel3);
        assert!(s1.undo());
        assert_eq!(s1.state().formula, FormulaId::Mandel);
        assert!(s1.redo());
        assert_eq!(s1.state().formula, FormulaId::Mandel3);
    }

    #[test]
    fn a_plane_starts_with_its_own_default_view() {
        let view = |session: &SessionController| {
            let view = session.viewport();
            (view.center_x.to_f64(), view.center_y.to_f64(), view.span_x)
        };
        let mut session = SessionController::new();
        let normal = view(&session);
        session.set_plane(PlaneTransform::Lambda);
        let lambda = view(&session);
        assert_eq!((lambda.0, lambda.1), (1.0, 0.0));
        assert!(lambda.2 > 6.0, "{lambda:?}");
        assert!(session.undo());
        assert_eq!(view(&session), normal);
        assert!(session.redo());
        assert_eq!(view(&session), lambda);
        session.set_plane(PlaneTransform::Mu);
        assert_eq!(view(&session), normal);

        // After a zoom too, and undo leads back to it.
        session.state.viewport.zoom_toward_offset(0.1, 0.1, 0.5);
        let zoomed = view(&session);
        session.set_plane(PlaneTransform::Lambda);
        assert_eq!(view(&session), lambda);
        assert!(session.undo());
        assert_eq!(view(&session), zoomed);
        assert!(session.redo());

        session.state.viewport.zoom_toward_offset(0.1, 0.1, 0.5);
        session.reset_view();
        assert_eq!(view(&session), lambda);

        session.set_formula(FormulaId::Mandel3);
        assert_eq!(
            view(&session).2,
            session.state.fractal_spec().default_view().span_x
        );
    }

    #[test]
    fn navigation_preferences_survive_undo_and_other_positions() {
        let mut session = SessionController::new();
        session.set_view(BigFixed::zero(2), BigFixed::zero(2), 0.5, 0.5);
        session.record_history("Zoom");
        session.set_wheel_follow(true);
        session.set_left_drag_pan(true);
        let wanted = session.navigation();
        assert!(session.undo());
        assert_eq!(session.navigation(), wanted);
        session.restore_state_with_history("Bookmark", SessionState::default());
        session.apply_scene("Scene", SessionState::default());
        assert_eq!(session.navigation(), wanted);
    }

    #[test]
    fn choosing_the_active_formula_again_is_one_undo_step() {
        let mut session = SessionController::new();
        session.set_formula(FormulaId::Newton);
        let steps = session.history().len();
        session.set_formula(FormulaId::Newton);
        assert_eq!(session.history().len(), steps, "nothing had changed");

        session.set_view(BigFixed::zero(2), BigFixed::zero(2), 0.5, 0.5);
        session.record_history("Zoom");
        // Not in the history yet.
        session.set_bailout_radius_sq(100.0);
        session.set_formula(FormulaId::Newton);
        assert!(session.viewport().span_x > 1.0);
        assert!(session.undo());
        assert_eq!(session.viewport().span_x, 0.5);
        assert_eq!(session.state().calculation.bailout_radius_sq, 100.0);
    }

    #[test]
    fn manual_low_iterations_sync_immediately_without_hysteresis() {
        let mut session = SessionController::new();
        let vp = session.viewport().clone();
        let mut engine = ZoomEngine::new(
            16,
            16,
            session.state().calculation.to_mandelbrot_config(&vp),
            TrueColorPalette::xaos_default(),
        );

        session.set_manual_max_iterations(Some(1));
        assert_eq!(session.effective_max_iterations(), 1);
        session.sync_to_engine(&mut engine, true);
        assert_eq!(engine.config().max_iterations, 1);

        for target in [7_u32, 9, 11, 12, 13, 14, 15, 17, 20, 25] {
            session.set_manual_max_iterations(Some(target));
            assert_eq!(session.effective_max_iterations(), target);
            session.sync_to_engine(&mut engine, true);
            assert_eq!(engine.config().max_iterations, target);
        }
    }

    #[test]
    fn rotated_pan_and_zoom_respect_rotation_angle() {
        let mut session = SessionController::new();
        session.set_view(
            BigFixed::zero(2),
            BigFixed::zero(2),
            4.0,
            4.0,
        );
        session.set_angle_rad(core::f64::consts::FRAC_PI_2);
        session.pan_by_pixels(100.0, 0.0, 400, 400);

        let cx = session.viewport().center_x.to_f64();
        let cy = session.viewport().center_y.to_f64();
        assert!(
            cx.abs() < 1e-6,
            "at 90° rotation, horizontal pan should leave center_x near 0, got {cx}"
        );
        assert!(
            (cy - 1.0).abs() < 1e-6,
            "at 90° rotation, dragging +100 px right should shift center_y by +1.0 (rotateback), got {cy}"
        );
    }

    #[test]
    fn phase4_same_snapshot_distinguishes_deep_centered_zooms() {
        let mut a = SessionState::default();
        a.viewport.span_x = 1e-20;
        a.viewport.span_y = 1e-20;
        let mut b = a.clone();
        b.viewport.span_x = 1e-40;
        b.viewport.span_y = 1e-40;
        assert!(!a.same_snapshot(&b));
        assert!(a.same_snapshot(&a));
    }

    #[test]
    fn pass2_phase3_custom_palette_rotation_iter_sync_and_undo() {
        use crate::palette::GradientStop;

        let mut s = SessionController::new();
        // Custom palette survives Undo/Redo.
        let custom = PaletteSpec {
            name: "MyCustom".to_string(),
            interior_rgb: [10, 20, 30],
            stops: vec![
                GradientStop { pos: 0.0, rgb: [255, 0, 0] },
                GradientStop { pos: 1.0, rgb: [0, 0, 255] },
            ],
            lut_size: 128,
            interpolation: InterpolationSpace::Oklch,
        };
        s.set_custom_palette(custom.clone());
        s.record_history("Custom Palette");
        s.set_palette_preset(1);
        s.record_history("Preset 1");
        assert!(s.undo());
        assert_eq!(s.state().palette.custom_spec.as_ref().unwrap().name, "MyCustom");
        assert_eq!(s.active_palette_name(), "MyCustom");

        // scale_iter_multiplier(1.25) sets iter_limit_changed and syncs engine immediately.
        let mut s2 = SessionController::new();
        s2.set_manual_max_iterations(Some(1000));
        let _ = s2.take_dirty_flags();
        s2.set_manual_max_iterations(Some(1250));
        assert!(s2.dirty_flags().iter_limit_changed);
        let mut eng = ZoomEngine::new(32, 24, MandelbrotConfig { max_iterations: 1000, ..Default::default() }, TrueColorPalette::xaos_default());
        s2.sync_to_engine(&mut eng, true);
        assert_eq!(eng.spec().max_iterations, 1250);

        // set_solid_guess_range(0) marks redraw & invalidate.
        let _ = s2.take_dirty_flags();
        s2.set_solid_guess_range(0);
        assert!(s2.dirty_flags().needs_redraw && s2.dirty_flags().invalidate_engine);

        // set_mode resets filters.rotate as well as angle_rad.
        s2.set_angle_rad(0.75);
        assert!(s2.state().filters.rotate.enabled);
        s2.set_mode(FractalMode::Julia {
            seed_re: BigFixed::from_f64(-0.7, 2),
            seed_im: BigFixed::from_f64(0.27, 2),
        });
        assert!(!s2.state().filters.rotate.enabled);
        assert_eq!(s2.state().angle_rad, 0.0);

        // scripted_julia_seed clears on formula switch & reset_view.
        s2.set_scripted_julia_seed(Some((-0.4, 0.6)));
        s2.reset_view();
        assert_eq!(s2.state().scripted_julia_seed, None);
        s2.set_scripted_julia_seed(Some((-0.4, 0.6)));
        s2.set_formula(FormulaId::BurningShip);
        assert_eq!(s2.state().scripted_julia_seed, None);

        // Undo after uncommitted rotation restores prior view.
        let mut s3 = SessionController::new();
        let orig_angle = s3.state().angle_rad;
        s3.set_angle_rad(0.5);
        assert!(s3.can_undo());
        assert!(s3.undo());
        assert!((s3.state().angle_rad - orig_angle).abs() < 1e-12);
    }

    #[test]
    fn inside_coloring_fixes_the_automatic_limit() {
        let manual = |session: &SessionController| session.state().calculation.manual_max_iterations;
        let mut session = SessionController::new();
        session.dirty.clear();
        let shown = FrameStats {
            max_iterations: 6_000,
            ..FrameStats::default()
        };
        session.record_frame_stats(shown, 1.0);

        // The limit on the screen stays, and is automatic again afterwards.
        session.set_in_color_mode(InColorMode::ZMag);
        assert_eq!(manual(&session), Some(6_000));
        assert!(!session.dirty.iter_limit_changed);
        session.set_in_color_mode(InColorMode::CosMag);
        assert_eq!(manual(&session), Some(6_000));
        session.set_in_color_mode(InColorMode::Zero);
        assert_eq!(manual(&session), None);

        // Nothing makes it automatic in between, and a changed limit stays.
        session.set_in_color_mode(InColorMode::ZMag);
        session.scale_iter_multiplier(1.5);
        assert_eq!(manual(&session), Some(9_000));
        session.set_in_color_mode(InColorMode::Zero);
        assert_eq!(manual(&session), Some(9_000));
        session.set_in_color_mode(InColorMode::ZMag);
        session.set_manual_max_iterations(None);
        assert!(manual(&session).is_some());
        session.reset_view();
        assert!(manual(&session).is_some());

        // Scenes and links without a fixed limit get the same one everywhere.
        let mut state = SessionState::default();
        state.palette.coloring.in_mode = InColorMode::ZMag;
        let loaded = SessionController::with_state(state.clone());
        assert_eq!(manual(&loaded), Some(loaded.effective_max_iterations()));
        session.restore_state(state.clone());
        assert_eq!(manual(&session), manual(&loaded));
        session.apply_scene("Scene", state);
        assert_eq!(manual(&session), manual(&loaded));
    }

    #[test]
    fn outside_coloring_that_depends_on_the_limit_fixes_it_too() {
        use OutColorMode::{BinaryDecomposition, Biomorphs, SmoothLog};
        for mode in OutColorMode::ALL {
            let mut session = SessionController::new();
            session.set_out_color_mode(mode);
            let fixed = session.state().calculation.manual_max_iterations.is_some();
            let expected = matches!(mode, SmoothLog | BinaryDecomposition | Biomorphs);
            assert_eq!(fixed, expected, "{mode:?}");
            assert_eq!(session.needs_fixed_limit(), expected, "{mode:?}");
        }
        // It stays fixed as long as one of the two colorings needs that.
        let mut session = SessionController::new();
        session.set_out_color_mode(SmoothLog);
        session.set_in_color_mode(InColorMode::ZMag);
        session.set_out_color_mode(OutColorMode::Smooth);
        assert!(session.state().calculation.manual_max_iterations.is_some());
        session.set_in_color_mode(InColorMode::Zero);
        assert_eq!(session.state().calculation.manual_max_iterations, None);
    }

    #[test]
    fn the_automatic_limit_on_the_screen_rises_in_few_steps() {
        let limits = |calculation: CalculationSettings| -> Vec<u32> {
            let mut limits: Vec<u32> = (0..=400)
                .map(|step| {
                    let limbs = BigFixed::required_frac_limbs(1e-45);
                    let zero = BigFixed::from_f64(0.0, limbs);
                    let span = Viewport::DEFAULT_SPAN * 0.8_f64.powi(step);
                    let view = Viewport::at_high_precision(zero.clone(), zero, span);
                    let exact = calculation.effective_max_iterations(&view);
                    let limit = calculation.stepped_max_iterations(&view);
                    assert!(limit >= exact && limit as f64 <= exact as f64 * 1.5 + 1.0);
                    limit
                })
                .collect();
            assert!(limits.is_sorted());
            limits.dedup();
            limits
        };
        let mut calculation = CalculationSettings::default();
        assert_eq!(limits(calculation)[..4], [1000, 1500, 2250, 3375]);
        assert!(limits(calculation).len() <= 10);

        // The cap is for the automatic limit. The iteration bias goes beyond it.
        assert!(limits(calculation).last().unwrap() <= &DEFAULT_MAX_ITER_CAP);
        calculation.iter_multiplier = 8.0;
        assert!(limits(calculation).last().unwrap() > &DEFAULT_MAX_ITER_CAP);
        calculation.manual_max_iterations = Some(1_000_000);
        assert_eq!(limits(calculation), [1_000_000]);
    }

    #[test]
    fn iteration_limits_from_any_source_are_bounded() {
        let mut session = SessionController::new();
        session.set_manual_max_iterations(Some(u32::MAX));
        assert_eq!(session.effective_max_iterations(), MAX_ITERATION_LIMIT);
        let mut calculation = session.state().calculation;
        calculation.manual_max_iterations = Some(u32::MAX);
        assert_eq!(
            calculation.effective_max_iterations(session.viewport()),
            MAX_ITERATION_LIMIT
        );

        session.set_manual_max_iterations(Some(1_000_000));
        let url = crate::nav::encode_position_url(session.state());
        assert!(url.contains("1000000"), "{url}");
        let state = crate::nav::decode_position_url(&url.replace("1000000", "4000000000")).unwrap();
        assert_eq!(
            state.calculation.manual_max_iterations,
            Some(MAX_ITERATION_LIMIT)
        );
    }

    #[test]
    fn effects_are_told_apart_from_other_changes() {
        let mut session = SessionController::new();
        session.toggle_palette_cycling();
        let mut filters = session.state().filters;
        filters.rotate.enabled = true;
        filters.rotate.continuous_speed_rad = 1.0;
        session.set_filters(filters);
        assert!(session.effects_running());
        session.take_dirty_flags();

        assert!(session.step_frame(false, false, None, 800, 600, 0.05).moved);
        let dirty = session.dirty_flags();
        assert!(dirty.any() && !dirty.any_besides_effects());

        session.set_palette_phase(3.0);
        assert!(session.dirty_flags().any_besides_effects());
    }

    #[test]
    fn whole_turns_are_kept_until_the_angle_is_set_again() {
        let mut session = SessionController::new();
        session.set_angle_rad(200f64.to_radians());
        assert!((session.state().angle_rad.to_degrees() + 160.0).abs() < 1e-9);
        assert!((session.unwrapped_angle_rad().to_degrees() - 200.0).abs() < 1e-9);

        let turned = session.snapshot_with_turns();
        session.set_angle_rad(0.0);
        assert_eq!(session.unwrapped_angle_rad(), 0.0);
        session.apply_scene("Set scene", turned);
        assert!((session.unwrapped_angle_rad().to_degrees() - 200.0).abs() < 1e-9);

        session.forget_turns();
        assert!((session.unwrapped_angle_rad().to_degrees() + 160.0).abs() < 1e-9);
    }
}
