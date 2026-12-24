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
use crate::fractal::FractalMode;
use crate::nav::SessionController;
use crate::overlay::{LineItem, OverlayPoint, OverlayScene, TextItem};
use crate::viewport::Viewport;

/// Platform-agnostic sandboxed host interface exposed to JS scripts as `xaos` and `overlay`.
pub trait ScriptHost {
    fn set_view_smooth(&mut self, cx: BigFixed, cy: BigFixed, span_x: f64, span_y: f64);
    fn get_viewport(&self) -> Viewport;
    fn set_scripted_julia_seed(&mut self, re: BigFixed, im: BigFixed);
    fn get_julia_seed(&self) -> Option<(BigFixed, BigFixed)>;
    fn set_angle_rad(&mut self, angle_rad: f64);
    /// The angle including whole turns.
    fn get_angle_rad(&self) -> f64;

    fn add_line(&mut self, item: LineItem) -> u32;
    fn update_line(&mut self, id: u32, start: OverlayPoint, end: OverlayPoint, alpha: f32) -> bool;
    fn get_line(&self, id: u32) -> Option<LineItem>;
    fn remove_line(&mut self, id: u32) -> bool;
    fn clear_lines(&mut self);
    fn set_subtitle_slot(&mut self, item: TextItem);
    fn set_grid(&mut self, enabled: bool);
    fn notify(&mut self, msg: String, duration_secs: f32);
}

/// Concrete [`ScriptHost`] operating directly on a live [`SessionController`]
/// and non-destructive [`OverlayScene`].
pub struct SessionScriptHost<'a> {
    pub session: &'a mut SessionController,
    pub overlay: &'a mut OverlayScene,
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
            next_line_id,
        }
    }
}

impl ScriptHost for SessionScriptHost<'_> {
    fn set_view_smooth(&mut self, cx: BigFixed, cy: BigFixed, span_x: f64, span_y: f64) {
        self.session.set_view_smooth(cx, cy, span_x, span_y);
    }

    fn get_viewport(&self) -> Viewport {
        self.session.viewport().clone()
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

    fn set_angle_rad(&mut self, angle_rad: f64) {
        self.session.set_angle_rad(angle_rad);
    }

    fn get_angle_rad(&self) -> f64 {
        self.session.unwrapped_angle_rad()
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

    fn set_subtitle_slot(&mut self, item: TextItem) {
        self.overlay.set_subtitle_slot(item);
    }

    fn set_grid(&mut self, enabled: bool) {
        self.overlay.grid.enabled = enabled;
    }

    fn notify(&mut self, msg: String, duration_secs: f32) {
        self.overlay.push_toast(msg, duration_secs);
    }
}
