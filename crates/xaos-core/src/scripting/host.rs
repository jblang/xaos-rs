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

//! Sandboxed `ScriptHost` abstraction binding scripting runtimes (desktop
//! `boa_engine`, future browser WASM JS via `wasm-bindgen`) to
//! [`SessionController`] and [`OverlayScene`].

use crate::bigfixed::BigFixed;
use crate::filters::{EdgeMode, FilterId};
use crate::fractal::{Formula, FractalMode, PlaneTransform};
use crate::nav::{JuliaExplorerMode, SessionController};
use crate::overlay::{LineItem, OverlayPoint, OverlayScene, TextItem};
use crate::palette::{ColoringSpec, PaletteAlgorithm};
use crate::scene::{SceneFile, SceneMeta};
use crate::viewport::Viewport;

/// String-encoded snapshot of the current camera view for script inspection.
#[derive(Clone, Debug, PartialEq)]
pub struct ViewSnapshot {
    pub x: String,
    pub y: String,
    pub span_x: f64,
    pub span_y: f64,
    pub angle_deg: f64,
}

/// Platform-agnostic sandboxed host interface exposed to JS scripts as `xaos` and `overlay`.
pub trait ScriptHost {
    fn set_view(&mut self, cx: BigFixed, cy: BigFixed, span_x: f64, span_y: f64);
    fn set_view_smooth(&mut self, cx: BigFixed, cy: BigFixed, span_x: f64, span_y: f64);
    fn get_viewport(&self) -> Viewport;
    fn get_view_snapshot(&self) -> ViewSnapshot;
    /// Selects a formula and its default view and mode.
    fn set_formula(&mut self, formula: Formula);
    /// Like [`Self::set_formula`], but keeps the view if a user formula is already active.
    fn set_user_formula(&mut self, formula: Formula);
    fn set_plane(&mut self, plane: PlaneTransform);
    fn set_julia_mode(&mut self, enabled: bool);
    fn set_fast_julia(&mut self, enabled: bool);
    fn set_julia_seed(&mut self, re: BigFixed, im: BigFixed);
    fn set_scripted_julia_seed(&mut self, re: BigFixed, im: BigFixed);
    fn get_julia_seed(&self) -> Option<(BigFixed, BigFixed)>;
    fn set_parameter_mode(&mut self);
    fn set_z0_offset(&mut self, re: f64, im: f64);
    fn set_angle_rad(&mut self, angle_rad: f64);
    fn get_angle_rad(&self) -> f64;
    fn set_auto_rotate(&mut self, enabled: bool, speed_deg: Option<f64>);
    fn set_max_iterations(&mut self, manual: Option<u32>);
    fn set_bailout_sq(&mut self, bailout_sq: f64);
    fn set_periodicity(&mut self, enabled: bool);
    fn set_solid_guess_range(&mut self, range: usize);
    fn set_coloring(&mut self, spec: ColoringSpec);
    fn set_palette_preset(&mut self, idx: usize);
    fn set_palette_procedural(&mut self, seed: u32, algo: PaletteAlgorithm);
    fn set_palette_phase(&mut self, phase: f32);
    fn set_palette_cycling(&mut self, enabled: bool, speed: Option<f32>);
    fn set_palette_c256(&mut self, enabled: bool);
    fn set_filter_enabled(&mut self, id: FilterId, enabled: bool);
    fn set_edge_filter(&mut self, enabled: bool, mode: Option<EdgeMode>);
    fn load_scene_json(&mut self, json: &str) -> Result<(), String>;
    fn to_scene_json(&self) -> String;
    fn reset_view(&mut self);
    fn reset_full_state(&mut self);

    fn add_line(&mut self, item: LineItem) -> u32;
    fn update_line(&mut self, id: u32, start: OverlayPoint, end: OverlayPoint, alpha: f32) -> bool;
    fn get_line(&self, id: u32) -> Option<LineItem>;
    fn remove_line(&mut self, id: u32) -> bool;
    fn clear_lines(&mut self);
    fn set_subtitle(&mut self, item: TextItem);
    fn set_subtitle_slot(&mut self, item: TextItem);
    fn clear_subtitle(&mut self);
    fn clear_screen(&mut self);
    fn display(&mut self);
    fn set_grid(&mut self, enabled: bool);
    fn notify(&mut self, msg: String, duration_secs: f32);
    fn log_message(&mut self, msg: String);
}

/// Concrete [`ScriptHost`] operating directly on a live [`SessionController`]
/// and non-destructive [`OverlayScene`].
pub struct SessionScriptHost<'a> {
    pub session: &'a mut SessionController,
    pub overlay: &'a mut OverlayScene,
    pub logs: Vec<String>,
    next_line_id: u32,
}

impl<'a> SessionScriptHost<'a> {
    pub fn new(session: &'a mut SessionController, overlay: &'a mut OverlayScene) -> Self {
        let next_line_id = overlay
            .lines
            .iter()
            .map(|l| l.id)
            .max()
            .map_or(1, |m| m.saturating_add(1));
        Self {
            session,
            overlay,
            logs: Vec::new(),
            next_line_id,
        }
    }
}

impl ScriptHost for SessionScriptHost<'_> {
    fn set_view(&mut self, cx: BigFixed, cy: BigFixed, span_x: f64, span_y: f64) {
        self.session.set_view(cx, cy, span_x, span_y);
    }

    fn set_view_smooth(&mut self, cx: BigFixed, cy: BigFixed, span_x: f64, span_y: f64) {
        self.session.set_view_smooth(cx, cy, span_x, span_y);
    }

    fn get_viewport(&self) -> Viewport {
        self.session.viewport().clone()
    }

    fn get_view_snapshot(&self) -> ViewSnapshot {
        let (x, y) = self.session.viewport().format_center_coords();
        ViewSnapshot {
            x,
            y,
            span_x: self.session.viewport().span_x,
            span_y: self.session.viewport().span_y,
            angle_deg: self.session.state().angle_rad.to_degrees(),
        }
    }

    fn set_formula(&mut self, formula: Formula) {
        self.session.set_formula_preserving_bailout(formula);
    }

    fn set_user_formula(&mut self, formula: Formula) {
        if !self.session.edit_user_formula(formula.clone()) {
            // The bailout of a built-in formula can hide all of a slowly growing one.
            self.session.set_formula_with_default_bailout(formula);
        }
    }

    fn set_plane(&mut self, plane: PlaneTransform) {
        self.session.set_plane(plane);
    }

    fn set_julia_mode(&mut self, enabled: bool) {
        if enabled {
            if !self.session.state().mode.is_julia() {
                let meta = self.session.state().formula.meta();
                let (seed_re, seed_im) = if let Some((re, im)) =
                    self.session.state().scripted_julia_seed
                {
                    (BigFixed::from_f64(re, 4), BigFixed::from_f64(im, 4))
                } else if self.session.viewport().zoom_factor() > 1.5 {
                    (
                        self.session.viewport().center_x.clone(),
                        self.session.viewport().center_y.clone(),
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
                self.session
                    .set_mode_preserving_viewport(FractalMode::Julia { seed_re, seed_im });
            }
        } else {
            self.session
                .set_mode_preserving_viewport(FractalMode::Parameter);
        }
    }

    fn set_fast_julia(&mut self, enabled: bool) {
        let mode = if enabled {
            JuliaExplorerMode::Pip
        } else {
            JuliaExplorerMode::Off
        };
        self.session.set_julia_explorer_mode(mode);
    }

    fn set_julia_seed(&mut self, re: BigFixed, im: BigFixed) {
        self.session
            .set_scripted_julia_seed(Some((re.to_f64(), im.to_f64())));
        self.session.set_julia_seed(re, im);
    }

    fn set_scripted_julia_seed(&mut self, re: BigFixed, im: BigFixed) {
        self.session
            .set_scripted_julia_seed(Some((re.to_f64(), im.to_f64())));
        if self.session.state().mode.is_julia() {
            self.session.set_julia_seed(re, im);
        }
    }

    fn get_julia_seed(&self) -> Option<(BigFixed, BigFixed)> {
        match &self.session.state().mode {
            FractalMode::Julia { seed_re, seed_im } => Some((seed_re.clone(), seed_im.clone())),
            FractalMode::Parameter => self
                .session
                .state()
                .scripted_julia_seed
                .map(|(re, im)| (BigFixed::from_f64(re, 4), BigFixed::from_f64(im, 4))),
        }
    }

    fn set_parameter_mode(&mut self) {
        self.session.set_mode(FractalMode::Parameter);
    }

    fn set_z0_offset(&mut self, re: f64, im: f64) {
        self.session.set_z0_offset(re, im);
    }

    fn set_angle_rad(&mut self, angle_rad: f64) {
        self.session.set_angle_rad(angle_rad);
    }

    fn get_angle_rad(&self) -> f64 {
        self.session.state().angle_rad
    }

    fn set_auto_rotate(&mut self, enabled: bool, speed_deg: Option<f64>) {
        self.session.set_auto_rotate(enabled, speed_deg);
    }

    fn set_max_iterations(&mut self, manual: Option<u32>) {
        self.session.set_manual_max_iterations(manual);
    }

    fn set_bailout_sq(&mut self, bailout_sq: f64) {
        self.session.set_bailout_radius_sq(bailout_sq);
    }

    fn set_periodicity(&mut self, enabled: bool) {
        self.session.set_use_periodicity(enabled);
    }

    fn set_solid_guess_range(&mut self, range: usize) {
        if range > 8 {
            self.session.set_adaptive_solid_guess(true);
        } else {
            self.session.set_solid_guess_range(range);
        }
    }

    fn set_coloring(&mut self, spec: ColoringSpec) {
        self.session.set_out_color_mode(spec.out_mode);
        self.session.set_in_color_mode(spec.in_mode);
        self.session.set_out_tcolor_mode(spec.out_tcolor);
        self.session.set_in_tcolor_mode(spec.in_tcolor);
        self.session.set_de_shading(spec.de_shading);
    }

    fn set_palette_preset(&mut self, idx: usize) {
        self.session.set_palette_preset(idx);
    }

    fn set_palette_procedural(&mut self, seed: u32, algo: PaletteAlgorithm) {
        self.session.generate_random_palette(seed, algo);
    }

    fn set_palette_phase(&mut self, phase: f32) {
        self.session.set_palette_phase(phase);
    }

    fn set_palette_cycling(&mut self, enabled: bool, speed: Option<f32>) {
        self.session.set_palette_cycling(enabled);
        if let Some(s) = speed {
            self.session.set_palette_cycle_speed(s);
        }
    }

    fn set_palette_c256(&mut self, enabled: bool) {
        self.session.set_xaos_c256(enabled);
    }

    fn set_filter_enabled(&mut self, id: FilterId, enabled: bool) {
        let mut cfg = self.session.state().filters;
        cfg.set_enabled(id, enabled);
        self.session.set_filters(cfg);
    }

    fn set_edge_filter(&mut self, enabled: bool, mode: Option<EdgeMode>) {
        self.session.set_edge_filter(enabled, mode);
    }

    fn load_scene_json(&mut self, json: &str) -> Result<(), String> {
        let scene = SceneFile::from_json(json)?;
        self.session.restore_state_with_history(
            scene
                .meta
                .title
                .unwrap_or_else(|| "Load Scene".to_string()),
            scene.state,
        );
        Ok(())
    }

    fn to_scene_json(&self) -> String {
        SceneFile::from_session_state(self.session.state().clone(), SceneMeta::default()).to_json()
    }

    fn reset_view(&mut self) {
        self.session.reset_view();
    }

    fn reset_full_state(&mut self) {
        self.session.reset_full_state();
        self.overlay.display();
    }

    fn add_line(&mut self, mut item: LineItem) -> u32 {
        let id = self.next_line_id;
        self.next_line_id = self.next_line_id.saturating_add(1);
        item.id = id;
        self.overlay.add_line(item);
        id
    }

    fn update_line(&mut self, id: u32, start: OverlayPoint, end: OverlayPoint, alpha: f32) -> bool {
        if let Some(line) = self.overlay.lines.iter_mut().find(|l| l.id == id) {
            line.start = start;
            line.end = end;
            line.alpha = alpha.clamp(0.0, 1.0);
            true
        } else {
            false
        }
    }

    fn get_line(&self, id: u32) -> Option<LineItem> {
        self.overlay.lines.iter().find(|l| l.id == id).cloned()
    }

    fn remove_line(&mut self, id: u32) -> bool {
        let before = self.overlay.lines.len();
        self.overlay.lines.retain(|l| l.id != id);
        self.overlay.lines.len() != before
    }

    fn clear_lines(&mut self) {
        self.overlay.clear_lines();
    }

    fn set_subtitle(&mut self, item: TextItem) {
        self.overlay.set_subtitle_slot(item);
    }

    fn set_subtitle_slot(&mut self, item: TextItem) {
        self.overlay.set_subtitle_slot(item);
    }

    fn clear_subtitle(&mut self) {
        self.overlay.clear_subtitles();
    }

    fn clear_screen(&mut self) {
        self.overlay.clear_screen();
    }

    fn display(&mut self) {
        self.overlay.display();
    }

    fn set_grid(&mut self, enabled: bool) {
        self.overlay.grid.enabled = enabled;
    }

    fn notify(&mut self, msg: String, duration_secs: f32) {
        self.overlay.push_toast(msg, duration_secs);
    }

    fn log_message(&mut self, msg: String) {
        self.logs.push(msg);
    }
}
