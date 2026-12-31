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

//! Direct-manipulation canvas tools: XaoS classic continuous hold-to-zoom,
//! middle-drag pan, scroll-wheel zoom toward cursor, `Alt+Drag` rotation hook,
//! and a rotatable aspect-locked `Shift+Drag` Zoom Box.

use std::f32::consts::FRAC_PI_2;

use egui::{
    Color32, CornerRadius, FontId, Key, PointerButton, Pos2, Rect, Stroke, StrokeKind, Vec2,
};
use xaos_core::nav::{SessionController, ZoomBoxCommit};
use xaos_core::viewport::Viewport;
use xaos_headless::i18n::Localizer;

use crate::gui::registry::CanvasOverlayContext;
use crate::gui::theme::{surface_fill, CONTROL_SIZE};

/// How long the zoom goes on after the last notch of a mouse wheel, as in XaoS. It bridges the
/// pauses between turns of the wheel, so that they add up to one smooth zoom.
const WHEEL_ZOOM_SECS: f64 = 1.0;

/// How quickly the zoom catches up with a wheel that it follows. The rest of the way shrinks to a
/// third in this time. That turns the jumps between notches into motion, but still feels direct.
const WHEEL_FOLLOW_SECS: f64 = 0.06;

/// Vertical movement of the wheel or trackpad since the last frame.
#[derive(Clone, Copy, Debug, Default, PartialEq)]
struct Scroll {
    /// Notches of a mouse wheel. High-resolution wheels report fractions.
    wheel: f32,
    /// What a trackpad moved, in points. The steps are small enough to follow directly.
    ///
    /// `egui` itself only offers an amount smoothed over several frames, which keeps moving after
    /// the fingers stop.
    trackpad: f32,
}

impl Scroll {
    fn read(input: &egui::InputState) -> Self {
        let mut total = Self::default();
        for event in &input.events {
            if let egui::Event::MouseWheel { unit, delta, modifiers, .. } = event {
                // With Shift held, the wheel scrolls sideways.
                if !modifiers.shift {
                    match unit {
                        egui::MouseWheelUnit::Point => total.trackpad += delta.y,
                        egui::MouseWheelUnit::Line | egui::MouseWheelUnit::Page => {
                            total.wheel += delta.y;
                        }
                    }
                }
            }
        }
        total
    }
}

/// A zoom that a mouse wheel started. It works like a held button.
#[derive(Clone, Copy, Debug)]
struct WheelZoom {
    zoom_in: bool,
    secs_left: f64,
}

/// Current drag gesture on an active [`ZoomBoxState`].
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum ZoomBoxDrag {
    Idle,
    Creating { anchor: Pos2 },
    Moving { grab_offset: Vec2 },
    Resizing,
    Rotating,
}

/// Interactive aspect-locked, rotatable Zoom Box in logical canvas coordinates.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct ZoomBoxState {
    pub center: Pos2,
    pub half_width: f32,
    pub angle_rad: f32,
    pub drag: ZoomBoxDrag,
}

impl ZoomBoxState {
    pub const MIN_HALF_WIDTH: f32 = 12.0;
    pub const ROTATE_HANDLE_OFFSET: f32 = 26.0;
    pub const HANDLE_HIT_RADIUS: f32 = 10.0;

    #[inline]
    pub fn half_height(&self, aspect: f32) -> f32 {
        self.half_width / aspect.max(1e-4)
    }

    fn rotate_local(&self, local: Vec2) -> Pos2 {
        let (sin, cos) = self.angle_rad.sin_cos();
        Pos2::new(
            self.center.x + local.x * cos - local.y * sin,
            self.center.y + local.x * sin + local.y * cos,
        )
    }

    fn to_local(self, point: Pos2) -> Vec2 {
        let d = point - self.center;
        let (sin, cos) = (-self.angle_rad).sin_cos();
        Vec2::new(d.x * cos - d.y * sin, d.x * sin + d.y * cos)
    }

    /// Returns the four corners in clockwise order: TL, TR, BR, BL.
    pub fn corners(&self, aspect: f32) -> [Pos2; 4] {
        let hw = self.half_width;
        let hh = self.half_height(aspect);
        [
            self.rotate_local(Vec2::new(-hw, -hh)),
            self.rotate_local(Vec2::new(hw, -hh)),
            self.rotate_local(Vec2::new(hw, hh)),
            self.rotate_local(Vec2::new(-hw, hh)),
        ]
    }

    /// Midpoint of the top edge (used as anchor for the rotation handle stem).
    pub fn top_mid(&self, aspect: f32) -> Pos2 {
        let hh = self.half_height(aspect);
        self.rotate_local(Vec2::new(0.0, -hh))
    }

    /// Position of the circular rotation handle above the top edge.
    pub fn rotation_handle_pos(&self, aspect: f32) -> Pos2 {
        let hh = self.half_height(aspect);
        self.rotate_local(Vec2::new(0.0, -(hh + Self::ROTATE_HANDLE_OFFSET)))
    }

    /// Hit-tests whether `point` lies inside the rotated box.
    pub fn contains_point(&self, point: Pos2, aspect: f32) -> bool {
        let local = self.to_local(point);
        let hh = self.half_height(aspect);
        local.x.abs() <= self.half_width && local.y.abs() <= hh
    }

    /// Returns the index (`0..4`) of the first corner handle within [`Self::HANDLE_HIT_RADIUS`].
    pub fn hit_corner(&self, point: Pos2, aspect: f32) -> Option<usize> {
        self.corners(aspect)
            .iter()
            .position(|&c| c.distance(point) <= Self::HANDLE_HIT_RADIUS)
    }

    /// Resizes the box from fixed `anchor` to `current`, locked to canvas `aspect`.
    pub fn update_from_anchor(&mut self, anchor: Pos2, current: Pos2, aspect: f32) {
        let aspect = aspect.max(1e-4);
        let delta = current - anchor;
        let hw = (delta.x.abs() * 0.5).max(delta.y.abs() * 0.5 * aspect);
        let hh = hw / aspect;
        let sx = if delta.x >= 0.0 { 1.0 } else { -1.0 };
        let sy = if delta.y >= 0.0 { 1.0 } else { -1.0 };
        self.half_width = hw;
        self.center = Pos2::new(anchor.x + sx * hw, anchor.y + sy * hh);
    }

    /// Resizes around `center` using the un-rotated pointer distance, locked to `aspect`.
    pub fn update_resize_from_center(&mut self, current: Pos2, aspect: f32) {
        let aspect = aspect.max(1e-4);
        let local = self.to_local(current);
        self.half_width = local
            .x
            .abs()
            .max(local.y.abs() * aspect)
            .max(Self::MIN_HALF_WIDTH);
    }

    /// Converts this logical-coordinate box into a physical HiDPI [`ZoomBoxCommit`].
    pub fn to_commit(
        &self,
        overlay_ctx: &CanvasOverlayContext<'_>,
        viewport: &Viewport,
        base_angle_rad: f64,
    ) -> Option<ZoomBoxCommit> {
        let cw = overlay_ctx.canvas_rect.width;
        let ch = overlay_ctx.canvas_rect.height;
        let (fb_w, fb_h) = overlay_ctx.framebuffer_size;
        if self.half_width < Self::MIN_HALF_WIDTH || cw <= 0.0 || ch <= 0.0 || fb_w == 0 || fb_h == 0
        {
            return None;
        }
        let aspect = cw / ch;
        let center_px = overlay_ctx.logical_to_physical(self.center.x, self.center.y);
        let box_w_px = (2.0 * self.half_width as f64 / cw as f64) * fb_w as f64;
        let box_h_px = (2.0 * self.half_height(aspect) as f64 / ch as f64) * fb_h as f64;
        ZoomBoxCommit::from_pixels(
            viewport,
            fb_w,
            fb_h,
            center_px,
            box_w_px,
            box_h_px,
            base_angle_rad - self.angle_rad as f64,
        )
    }
}

/// Summary returned from [`CanvasTools::handle_input`] for render scheduling and toasts.
#[derive(Clone, Debug, Default)]
pub struct ToolStepResult {
    pub moved: bool,
    pub interactive: bool,
    pub auto_zoom_finished: bool,
    /// Whether the picture was zoomed to the zoom box.
    pub zoom_box_used: bool,
}

/// What the held mouse buttons do to the picture.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum CanvasAction {
    ZoomIn,
    ZoomOut,
    Pan,
    Rotate,
    ZoomBox,
}

impl CanvasAction {
    /// The action of the left button, the right one, or both. The keys work with either button.
    fn new(left: bool, right: bool, left_pans: bool, keys: egui::Modifiers) -> Option<Self> {
        Some(match (left, right) {
            (false, false) => return None,
            (true, true) => Self::Pan,
            (true, false) if keys.shift => Self::ZoomBox,
            _ if keys.alt => Self::Rotate,
            _ if keys.mac_cmd => Self::Pan,
            // Control swaps the two directions.
            _ if keys.ctrl => if left { Self::ZoomOut } else { Self::ZoomIn },
            (true, false) if left_pans => Self::Pan,
            (true, false) => Self::ZoomIn,
            (false, true) => Self::ZoomOut,
        })
    }
}

/// Stateful controller for direct-manipulation fractal canvas interactions.
#[derive(Default)]
pub struct CanvasTools {
    /// What the left and the right button do while they are held on the canvas.
    held_action: Option<CanvasAction>,
    /// Which of the left, right and middle button were down when the window lost focus.
    lost_buttons: [bool; 3],
    dragging_pan: bool,
    zoom_in_held: bool,
    zoom_out_held: bool,
    rotating_last_angle: Option<f64>,
    zoom_box: Option<ZoomBoxState>,
    active_gesture: Option<&'static str>,
    scroll_gesture_timer: f64,
    wheel_zoom: Option<WheelZoom>,
    /// Notches that a zoom that follows the wheel still has to go.
    wheel_rest: f64,
    /// Where the mouse wheel last turned, in pixels. Its zoom stays there when the pointer moves,
    /// also while it slows down. A held button steers instead.
    wheel_focus: Option<(f64, f64)>,
}

impl CanvasTools {
    pub fn new() -> Self {
        Self::default()
    }

    #[inline]
    pub fn has_active_zoom_box(&self) -> bool {
        self.zoom_box.is_some()
    }

    pub fn cancel_zoom_box(&mut self) -> bool {
        self.zoom_box.take().is_some()
    }

    #[inline]
    pub fn is_animating(&self) -> bool {
        self.zoom_in_held
            || self.zoom_out_held
            || self.rotating_last_angle.is_some()
            || self.scroll_gesture_timer > 0.0
            || self.wheel_zoom.is_some()
            || self.wheel_rest != 0.0
    }

    /// What the mouse does to the picture now, to show it.
    pub fn action(&self) -> Option<CanvasAction> {
        if self.zoom_box.is_some() {
            Some(CanvasAction::ZoomBox)
        } else if self.dragging_pan {
            Some(CanvasAction::Pan)
        } else {
            self.held_action
        }
    }

    /// Ends what the held buttons did before a key or a button changed it to `action`. Zooming,
    /// panning and rotating without letting go stay a single undo step.
    fn switch_action(
        &mut self,
        action: CanvasAction,
        session: &mut SessionController,
        (width, height): (usize, usize),
    ) {
        self.zoom_in_held = false;
        self.zoom_out_held = false;
        self.dragging_pan = false;
        self.rotating_last_angle = None;
        let gesture = match action {
            CanvasAction::ZoomIn | CanvasAction::ZoomOut => "Zoom",
            CanvasAction::Pan => "Pan",
            CanvasAction::Rotate => "Rotate",
            // Only a new press starts a zoom box.
            CanvasAction::ZoomBox => return,
        };
        if gesture != "Zoom" {
            // A zoom must not coast on.
            session.pan_by_pixels(0.0, 0.0, width, height);
        }
        if matches!(self.active_gesture, Some("Zoom" | "Pan" | "Rotate")) {
            self.active_gesture = Some(gesture);
        }
    }

    /// Routes pointer, scroll, modifier, and zoom-box inputs for one frame.
    #[allow(clippy::too_many_arguments)]
    pub fn handle_input(
        &mut self,
        ctx: &egui::Context,
        rect: Rect,
        response: &egui::Response,
        overlay_ctx: &CanvasOverlayContext<'_>,
        session: &mut SessionController,
        dt: f64,
        input_blocked: bool,
        reserve_primary_click: bool,
        step_time: Option<f64>,
    ) -> ToolStepResult {
        let mut out = ToolStepResult::default();
        let (fb_w, fb_h) = overlay_ctx.framebuffer_size;
        let ppp = overlay_ctx.pixels_per_point.max(0.5);
        let aspect = (rect.width() / rect.height().max(1.0)).max(1e-4);

        if input_blocked {
            self.held_action = None;
            self.dragging_pan = false;
            self.zoom_in_held = false;
            self.zoom_out_held = false;
            self.rotating_last_angle = None;
            self.zoom_box = None;
            if self.active_gesture.take().is_some() {
                session.end_gesture();
            }
            self.scroll_gesture_timer = 0.0;
            self.wheel_zoom = None;
            self.wheel_rest = 0.0;
            if let Some(step_time) = step_time {
                let tick = session.step_frame(false, false, None, fb_w, fb_h, step_time);
                out.moved = tick.moved;
                out.interactive = tick.moved;
                out.auto_zoom_finished = tick.auto_zoom_finished;
            } else if session.auto_zoom().is_some() || session.autopilot_enabled() {
                out.interactive = true;
            }
            return out;
        }

        if self.scroll_gesture_timer > 0.0 {
            self.scroll_gesture_timer -= dt.max(0.0);
            if self.scroll_gesture_timer <= 0.0 {
                self.scroll_gesture_timer = 0.0;
                if self.active_gesture == Some("Scroll Zoom") {
                    self.active_gesture = None;
                    session.end_gesture();
                }
            }
        }

        let (pointer_pos, mut modifiers, mut primary_pressed, mut primary_down, mut secondary_pressed, mut secondary_down, mut middle_pressed, mut middle_down, delta, scroll) =
            ctx.input(|i| {
                (
                    i.pointer.hover_pos().or(i.pointer.interact_pos()),
                    i.modifiers,
                    i.pointer.button_pressed(PointerButton::Primary),
                    i.pointer.button_down(PointerButton::Primary),
                    i.pointer.button_pressed(PointerButton::Secondary),
                    i.pointer.button_down(PointerButton::Secondary),
                    i.pointer.button_pressed(PointerButton::Middle),
                    i.pointer.button_down(PointerButton::Middle),
                    i.pointer.delta(),
                    Scroll::read(i),
                )
            });

        // A release over another window may never arrive, and `egui` forgets only keys by itself. So
        // what is held ends when the window loses focus, and a button counts again when it is
        // pressed or released.
        let lost_window = ctx.input(|i| {
            (i.events.iter()).any(|event| matches!(event, egui::Event::WindowFocused(false)))
        });
        if lost_window {
            self.held_action = None;
        }
        let buttons = [
            (&mut primary_pressed, &mut primary_down),
            (&mut secondary_pressed, &mut secondary_down),
            (&mut middle_pressed, &mut middle_down),
        ];
        for (lost, (pressed, down)) in self.lost_buttons.iter_mut().zip(buttons) {
            *lost = *down && (lost_window || (*lost && !*pressed));
            if *lost {
                *pressed = false;
                *down = false;
            }
        }

        // The keys and the buttons decide together, also when one of them changes during a hold.
        let before = self.held_action;
        let pressed = (primary_pressed && !reserve_primary_click) || secondary_pressed;
        let mut switched = false;
        self.held_action = None;
        if self.zoom_box.is_none() && (before.is_some() || (pressed && response.hovered())) {
            // Shift counts only at the press. A zoom box would surprise people who touch the key
            // by accident.
            let keys = egui::Modifiers { shift: modifiers.shift && before.is_none(), ..modifiers };
            self.held_action = CanvasAction::new(
                primary_down && !reserve_primary_click,
                secondary_down,
                session.navigation().left_drag_pan,
                keys,
            );
        }
        if let Some(action) = self.held_action {
            switched = before.is_some_and(|before| before != action);
            if switched {
                self.switch_action(action, session, (fb_w, fb_h));
            }
            // From here on, each action has its own button: the left one zooms in, the right one
            // zooms out and the middle one pans. A switch is like a new press.
            let pressed = pressed || switched;
            primary_down = !matches!(action, CanvasAction::ZoomOut | CanvasAction::Pan);
            primary_pressed = primary_down && pressed;
            secondary_down = action == CanvasAction::ZoomOut;
            secondary_pressed = secondary_down && pressed;
            if action == CanvasAction::Pan {
                middle_down = true;
                middle_pressed |= pressed;
            }
            modifiers.shift = action == CanvasAction::ZoomBox;
            modifiers.alt = action == CanvasAction::Rotate;
        }
        // Panning may have moved the pointer off the canvas before a switch.
        let on_canvas = response.hovered() || switched;

        let focus_px = pointer_pos
            .filter(|p| rect.contains(*p))
            .map(|p| overlay_ctx.logical_to_physical(p.x, p.y));

        // Commit zoom box with Enter when no text field has keyboard focus.
        let mut commit_box = false;
        if self.zoom_box.is_some()
            && !ctx.egui_wants_keyboard_input()
            && ctx.input_mut(|i| i.consume_key(egui::Modifiers::NONE, Key::Enter))
        {
            commit_box = true;
        }

        // Double-click inside active zoom box commits it.
        if !commit_box {
            if let (Some(zb), Some(pos)) = (self.zoom_box, pointer_pos) {
                if response.double_clicked() && zb.contains_point(pos, aspect) {
                    commit_box = true;
                }
            }
        }

        if commit_box {
            if let Some(zb) = self.zoom_box.take() {
                if let Some(commit) = zb.to_commit(
                    overlay_ctx,
                    session.viewport(),
                    session.state().filters.effective_rotation_rad(),
                ) {
                    session.begin_gesture("Zoom Box");
                    session.commit_zoom_box(commit);
                    session.end_gesture();
                    out.moved = true;
                    out.zoom_box_used = true;
                }
            }
            self.zoom_in_held = false;
            self.zoom_out_held = false;
            self.dragging_pan = false;
            self.rotating_last_angle = None;
            return out;
        }

        // Track whether a click on the canvas was consumed by zoom-box or rotation controls.
        let mut primary_consumed = false;

        // Shift+Drag starts a new rotatable aspect-locked Zoom Box.
        if primary_pressed && modifiers.shift && response.hovered() {
            if let Some(pos) = pointer_pos {
                self.zoom_box = Some(ZoomBoxState {
                    center: pos,
                    half_width: 0.0,
                    angle_rad: 0.0,
                    drag: ZoomBoxDrag::Creating { anchor: pos },
                });
                self.zoom_in_held = false;
                self.rotating_last_angle = None;
                primary_consumed = true;
            }
        } else if primary_pressed && !modifiers.alt && response.hovered() {
            if let (Some(zb), Some(pos)) = (self.zoom_box.as_mut(), pointer_pos) {
                primary_consumed = true;
                self.zoom_in_held = false;
                if zb.rotation_handle_pos(aspect).distance(pos) <= ZoomBoxState::HANDLE_HIT_RADIUS {
                    zb.drag = ZoomBoxDrag::Rotating;
                } else if zb.hit_corner(pos, aspect).is_some() {
                    zb.drag = ZoomBoxDrag::Resizing;
                } else if zb.contains_point(pos, aspect) {
                    zb.drag = ZoomBoxDrag::Moving {
                        grab_offset: pos - zb.center,
                    };
                } else {
                    // Clicking outside cancels the box without triggering an accidental zoom.
                    self.zoom_box = None;
                }
            }
        }

        // Update active Zoom Box drag.
        if let Some(zb) = self.zoom_box.as_mut() {
            if zb.drag != ZoomBoxDrag::Idle {
                primary_consumed = true;
                if primary_down {
                    if let Some(pos) = pointer_pos {
                        match zb.drag {
                            ZoomBoxDrag::Creating { anchor } => {
                                zb.update_from_anchor(anchor, pos, aspect);
                            }
                            ZoomBoxDrag::Moving { grab_offset } => {
                                zb.center = pos - grab_offset;
                            }
                            ZoomBoxDrag::Resizing => {
                                zb.update_resize_from_center(pos, aspect);
                            }
                            ZoomBoxDrag::Rotating => {
                                let d = pos - zb.center;
                                zb.angle_rad = d.y.atan2(d.x) + FRAC_PI_2;
                            }
                            ZoomBoxDrag::Idle => {}
                        }
                    }
                } else {
                    zb.drag = ZoomBoxDrag::Idle;
                    if zb.half_width < ZoomBoxState::MIN_HALF_WIDTH {
                        self.zoom_box = None;
                    }
                }
            }
        }

        // Alt+Drag rotation hook around canvas center.
        if primary_pressed && modifiers.alt && on_canvas && !primary_consumed {
            if let Some(pos) = pointer_pos {
                let d = pos - rect.center();
                self.rotating_last_angle = Some((d.y as f64).atan2(d.x as f64));
                self.zoom_in_held = false;
                primary_consumed = true;
                if self.active_gesture != Some("Rotate") {
                    if self.active_gesture.is_some() {
                        session.end_gesture();
                    }
                    session.begin_gesture("Rotate");
                    self.active_gesture = Some("Rotate");
                }
            }
        }
        if let Some(last_angle) = self.rotating_last_angle {
            if primary_down && modifiers.alt {
                primary_consumed = true;
                if let Some(pos) = pointer_pos {
                    let d = pos - rect.center();
                    let angle = (d.y as f64).atan2(d.x as f64);
                    let mut delta_angle = angle - last_angle;
                    if delta_angle > core::f64::consts::PI {
                        delta_angle -= core::f64::consts::TAU;
                    } else if delta_angle <= -core::f64::consts::PI {
                        delta_angle += core::f64::consts::TAU;
                    }
                    if delta_angle.abs() > 1e-4 {
                        session.rotate_by_radians(delta_angle);
                        self.rotating_last_angle = Some(angle);
                        out.moved = true;
                        out.interactive = true;
                    }
                }
            } else {
                self.rotating_last_angle = None;
                if self.active_gesture == Some("Rotate") {
                    self.active_gesture = None;
                    session.end_gesture();
                }
            }
        }

        // Middle-drag pan, and what else pans.
        if middle_pressed && on_canvas {
            self.dragging_pan = true;
            if self.active_gesture != Some("Pan") {
                if self.active_gesture.is_some() {
                    session.end_gesture();
                }
                session.begin_gesture("Pan");
                self.active_gesture = Some("Pan");
            }
        }
        if !middle_down {
            if self.dragging_pan && self.active_gesture == Some("Pan") {
                self.active_gesture = None;
                session.end_gesture();
            }
            self.dragging_pan = false;
        }
        if self.dragging_pan && delta != Vec2::ZERO {
            session.pan_by_pixels(
                delta.x as f64 * ppp as f64,
                delta.y as f64 * ppp as f64,
                fb_w,
                fb_h,
            );
            out.moved = true;
            out.interactive = true;
        }

        // Scroll zoom toward cursor. A wheel zooms like a held button, and a trackpad directly.
        let other_input = primary_pressed || secondary_pressed || middle_pressed;
        if other_input || !response.hovered() {
            self.wheel_zoom = None;
            self.wheel_rest = 0.0;
        }
        if other_input {
            self.wheel_focus = None;
        }
        if let Some(wheel) = &mut self.wheel_zoom {
            wheel.secs_left -= dt.max(0.0);
            if wheel.secs_left <= 0.0 {
                self.wheel_zoom = None;
            }
        }
        if response.hovered() && (scroll.wheel != 0.0 || scroll.trackpad.abs() > 0.01) {
            if self.active_gesture != Some("Scroll Zoom") {
                if self.active_gesture.is_some() {
                    session.end_gesture();
                }
                session.begin_gesture("Scroll Zoom");
                self.active_gesture = Some("Scroll Zoom");
            }
            self.scroll_gesture_timer = 0.35;
            self.wheel_focus = focus_px.filter(|_| scroll.wheel != 0.0);
            if scroll.wheel != 0.0 && session.navigation().wheel_follow {
                self.wheel_zoom = None;
                let notches = scroll.wheel as f64;
                // Turning back must not wait for the rest of the other direction.
                if self.wheel_rest * notches < 0.0 {
                    self.wheel_rest = 0.0;
                }
                self.wheel_rest += notches;
            } else if scroll.wheel != 0.0 {
                self.wheel_rest = 0.0;
                self.wheel_zoom = Some(WheelZoom {
                    zoom_in: scroll.wheel > 0.0,
                    secs_left: WHEEL_ZOOM_SECS,
                });
                self.scroll_gesture_timer += WHEEL_ZOOM_SECS;
            } else {
                self.wheel_zoom = None;
                self.wheel_rest = 0.0;
                let anchor = focus_px.unwrap_or((fb_w as f64 * 0.5, fb_h as f64 * 0.5));
                // The UI scale makes the points larger, but the fingers move as far.
                let moved = scroll.trackpad * ctx.zoom_factor();
                let scale = (0.9985_f64).powf(moved as f64);
                session.zoom_scroll(anchor, fb_w, fb_h, scale);
                out.moved = true;
                out.interactive = true;
            }
        }

        if self.wheel_rest != 0.0 {
            let mut notches = self.wheel_rest * (1.0 - (-dt.max(0.0) / WHEEL_FOLLOW_SECS).exp());
            if (self.wheel_rest - notches).abs() < 0.01 {
                notches = self.wheel_rest;
            }
            self.wheel_rest -= notches;
            let anchor = self.wheel_focus.unwrap_or((fb_w as f64 * 0.5, fb_h as f64 * 0.5));
            let scale = (1.0 - session.navigation().wheel_step).powf(notches);
            session.zoom_scroll(anchor, fb_w, fb_h, scale);
            out.moved = true;
            out.interactive = true;
        }

        // XaoS classic continuous hold-to-zoom (disabled while Zoom Box or Alt-rotate is active).
        let can_classic_zoom = self.zoom_box.is_none()
            && !primary_consumed
            && !modifiers.shift
            && !modifiers.alt
            && self.rotating_last_angle.is_none();
        // A reserved click never becomes an action. The right button may zoom in meanwhile.
        let can_primary_zoom = can_classic_zoom && self.held_action.is_some();
        if primary_pressed && can_primary_zoom && on_canvas {
            self.zoom_in_held = true;
            if self.active_gesture != Some("Zoom") {
                if self.active_gesture.is_some() {
                    session.end_gesture();
                }
                session.begin_gesture("Zoom");
                self.active_gesture = Some("Zoom");
            }
        }
        if !primary_down || !can_primary_zoom {
            self.zoom_in_held = false;
        }
        if secondary_pressed && can_classic_zoom && on_canvas {
            self.zoom_out_held = true;
            if self.active_gesture != Some("Zoom") {
                if self.active_gesture.is_some() {
                    session.end_gesture();
                }
                session.begin_gesture("Zoom");
                self.active_gesture = Some("Zoom");
            }
        }
        if !secondary_down || !can_classic_zoom {
            self.zoom_out_held = false;
        }
        if !self.zoom_in_held && !self.zoom_out_held && self.active_gesture == Some("Zoom") {
            self.active_gesture = None;
            session.end_gesture();
        }

        let button_held = self.zoom_in_held || self.zoom_out_held;
        let wheel = self.wheel_zoom.filter(|_| !button_held);
        let zoom_in = self.zoom_in_held || wheel.is_some_and(|w| w.zoom_in);
        let zoom_out = self.zoom_out_held || wheel.is_some_and(|w| !w.zoom_in);
        if button_held && self.wheel_rest == 0.0 {
            self.wheel_focus = None;
        }
        if let Some(step_time) = step_time {
            let tick = session.step_frame(
                zoom_in,
                zoom_out,
                // A single notch during a hold must not keep the zoom from following the mouse.
                self.wheel_focus.filter(|_| !button_held).or(focus_px),
                fb_w,
                fb_h,
                step_time,
            );
            if tick.moved {
                out.moved = true;
                out.interactive = true;
            }
            out.auto_zoom_finished = tick.auto_zoom_finished;
        } else if zoom_in
            || zoom_out
            || session.auto_zoom().is_some()
            || session.autopilot_enabled()
        {
            out.interactive = true;
        }
        out
    }

    /// Paints active tool overlays (rotatable Zoom Box and rotation angle badge).
    pub fn paint(
        &self,
        painter: &egui::Painter,
        rect: Rect,
        session: &SessionController,
        localizer: &Localizer,
    ) {
        let aspect = (rect.width() / rect.height().max(1.0)).max(1e-4);

        if let Some(zb) = &self.zoom_box {
            if zb.half_width >= 2.0 {
                let corners = zb.corners(aspect);
                let halo = Stroke::new(3.0_f32, Color32::from_rgba_unmultiplied(0, 0, 0, 155));
                let frame = Stroke::new(1.5_f32, Color32::from_rgb(245, 248, 255));
                let guide = Stroke::new(1.0_f32, Color32::from_rgba_unmultiplied(255, 255, 255, 80));

                for i in 0..4 {
                    let a = corners[i];
                    let b = corners[(i + 1) % 4];
                    painter.line_segment([a, b], halo);
                    painter.line_segment([a, b], frame);
                }

                // Rule-of-thirds interior hairlines.
                for t in [1.0_f32 / 3.0, 2.0_f32 / 3.0] {
                    let top = corners[0].lerp(corners[1], t);
                    let bot = corners[3].lerp(corners[2], t);
                    let left = corners[0].lerp(corners[3], t);
                    let right = corners[1].lerp(corners[2], t);
                    painter.line_segment([top, bot], guide);
                    painter.line_segment([left, right], guide);
                }

                // Center crosshair.
                let ch = 6.0_f32;
                painter.line_segment(
                    [zb.center - Vec2::new(ch, 0.0), zb.center + Vec2::new(ch, 0.0)],
                    guide,
                );
                painter.line_segment(
                    [zb.center - Vec2::new(0.0, ch), zb.center + Vec2::new(0.0, ch)],
                    guide,
                );

                // Corner resize handles.
                for c in corners {
                    painter.circle_filled(c, 4.5, Color32::from_rgb(24, 28, 36));
                    painter.circle_stroke(c, 4.5, frame);
                }

                // Rotation handle stem + knob.
                let top_mid = zb.top_mid(aspect);
                let rot_pos = zb.rotation_handle_pos(aspect);
                painter.line_segment([top_mid, rot_pos], halo);
                painter.line_segment([top_mid, rot_pos], frame);
                painter.circle_filled(rot_pos, 6.0, Color32::from_rgb(72, 145, 245));
                painter.circle_stroke(rot_pos, 6.0, frame);

                // Floating ratio / angle / hint badge.
                let zoom_ratio = rect.width() / (2.0 * zb.half_width).max(1.0);
                let deg = zb.angle_rad.to_degrees();
                let hint = localizer.text_or(
                    "zoom-box-hint",
                    "Enter / Double-click to zoom · Esc to cancel",
                );
                let label = format!("{zoom_ratio:.2}× · {deg:+.1}° · {hint}");
                let galley = painter.layout_no_wrap(
                    label,
                    FontId::monospace(CONTROL_SIZE),
                    Color32::WHITE,
                );
                let pad = Vec2::new(10.0, 5.0);
                let size = galley.size() + pad * 2.0;
                let badge_y = (corners
                    .iter()
                    .map(|p| p.y)
                    .fold(f32::NEG_INFINITY, f32::max)
                    + 18.0)
                    .min(rect.max.y - size.y - 52.0);
                let badge_rect = Rect::from_center_size(Pos2::new(zb.center.x, badge_y), size);
                painter.rect_filled(
                    badge_rect,
                    CornerRadius::same(8),
                    surface_fill(painter.ctx(), Color32::from_rgb(16, 18, 24)),
                );
                painter.rect_stroke(
                    badge_rect,
                    CornerRadius::same(8),
                    Stroke::new(1.0_f32, Color32::from_rgba_unmultiplied(255, 255, 255, 36)),
                    StrokeKind::Inside,
                );
                painter.galley(badge_rect.min + pad, galley, Color32::WHITE);
            }
        }

        if self.rotating_last_angle.is_some() {
            let deg = session.state().angle_rad.to_degrees();
            let text = format!("{}: {deg:+.1}°", localizer.text_or("effects-angle", "Angle"));
            let galley = painter.layout_no_wrap(text, FontId::monospace(CONTROL_SIZE), Color32::WHITE);
            let pad = Vec2::new(12.0, 6.0);
            let pill = Rect::from_center_size(rect.center(), galley.size() + pad * 2.0);
            painter.rect_filled(
                pill,
                CornerRadius::same(10),
                surface_fill(painter.ctx(), Color32::from_rgb(16, 18, 24)),
            );
            painter.galley(pill.min + pad, galley, Color32::WHITE);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::gui::registry::CanvasRect;

    #[test]
    fn zoom_box_geometry_handles_rotation_and_hit_testing() {
        let mut zb = ZoomBoxState {
            center: Pos2::new(400.0, 300.0),
            half_width: 100.0,
            angle_rad: 0.0,
            drag: ZoomBoxDrag::Idle,
        };
        let aspect = 4.0 / 3.0;
        assert!(zb.contains_point(Pos2::new(400.0, 300.0), aspect));
        assert!(zb.contains_point(Pos2::new(490.0, 360.0), aspect));
        assert!(!zb.contains_point(Pos2::new(520.0, 300.0), aspect));
        assert_eq!(zb.hit_corner(Pos2::new(300.0, 225.0), aspect), Some(0));

        // Rotate 90 degrees clockwise: old top handle (0, -101) becomes (+101, 0).
        zb.angle_rad = FRAC_PI_2;
        let rot = zb.rotation_handle_pos(aspect);
        assert!((rot.x - (400.0 + 75.0 + ZoomBoxState::ROTATE_HANDLE_OFFSET)).abs() < 1e-3);
        assert!((rot.y - 300.0).abs() < 1e-3);

        // Point along rotated x-axis at distance 90 is outside half_height=75.
        assert!(!zb.contains_point(Pos2::new(490.0, 300.0), aspect));
        // Point along rotated y-axis at distance 90 is inside half_width=100.
        assert!(zb.contains_point(Pos2::new(400.0, 390.0), aspect));
    }

    #[test]
    fn zoom_box_hidpi_commit_aligns_identically_across_scale_factors() {
        let vp = Viewport::mandelbrot_default();
        let zb = ZoomBoxState {
            center: Pos2::new(520.0, 240.0),
            half_width: 160.0,
            angle_rad: 0.35,
            drag: ZoomBoxDrag::Idle,
        };

        let mut baseline = None;
        for scale in [1.0_f32, 1.5, 2.0] {
            let fb_w = (800.0 * scale) as usize;
            let fb_h = (600.0 * scale) as usize;
            let overlay_ctx = CanvasOverlayContext::headless(
                CanvasRect::new(0.0, 0.0, 800.0, 600.0),
                (fb_w, fb_h),
                scale,
                false,
                "en-US",
            );
            let commit = zb
                .to_commit(&overlay_ctx, &vp, 0.1)
                .expect("expected valid commit");
            if let Some(base) = baseline {
                let b: ZoomBoxCommit = base;
                assert!((commit.center_dx - b.center_dx).abs() < 1e-12);
                assert!((commit.center_dy - b.center_dy).abs() < 1e-12);
                assert!((commit.span_x - b.span_x).abs() < 1e-12);
                assert!((commit.span_y - b.span_y).abs() < 1e-12);
                assert!((commit.angle_rad - b.angle_rad).abs() < 1e-12);
            } else {
                baseline = Some(commit);
            }
        }
    }

    #[test]
    fn reserved_julia_click_does_not_zoom_the_canvas() {
        let ctx = egui::Context::default();
        let mut tools = CanvasTools::new();
        let mut session = SessionController::new();
        let before = session.format_coordinates_compact();
        let rect = Rect::from_min_size(Pos2::ZERO, Vec2::new(800.0, 600.0));
        let overlay_ctx = CanvasOverlayContext::headless(
            CanvasRect::new(0.0, 0.0, 800.0, 600.0), (800, 600), 1.0, false, "en-US",
        );
        let pos = Pos2::new(400.0, 300.0);
        for pressed in [true, false] {
            let input = egui::RawInput {
                screen_rect: Some(rect),
                events: vec![
                    egui::Event::PointerMoved(pos),
                    egui::Event::PointerButton {
                        pos, button: PointerButton::Primary, pressed,
                        modifiers: egui::Modifiers::NONE,
                    },
                ],
                ..Default::default()
            };
            crate::gui::test_frame(&ctx, input, |ui| {
                egui::CentralPanel::default().show(ui, |ui| {
                    let response = ui.interact(rect, egui::Id::unique("julia_lock_canvas"), egui::Sense::click_and_drag());
                    let result = tools.handle_input(&ctx, rect, &response, &overlay_ctx, &mut session, 0.016, false, true, Some(0.016));
                    assert!(!result.moved);
                    assert!(!tools.is_animating());
                });
            });
        }
        assert_eq!(session.format_coordinates_compact(), before);
    }

    fn scroll_event(unit: egui::MouseWheelUnit, y: f32, modifiers: egui::Modifiers) -> egui::Event {
        egui::Event::MouseWheel {
            unit,
            delta: Vec2::new(0.0, y),
            phase: egui::TouchPhase::Move,
            source: egui::MouseWheelSource::Unknown,
            modifiers,
        }
    }

    #[test]
    fn wheel_and_trackpad_are_told_apart() {
        let ctx = egui::Context::default();
        let scrolled = |events| {
            let mut total = Scroll::default();
            let input = egui::RawInput { events, ..Default::default() };
            crate::gui::test_frame(&ctx, input, |ui| total = ui.input(Scroll::read));
            (total.wheel, total.trackpad)
        };
        let (line, point) = (egui::MouseWheelUnit::Line, egui::MouseWheelUnit::Point);
        let none = egui::Modifiers::NONE;
        let both = vec![scroll_event(line, -1.0, none), scroll_event(point, 3.0, none)];
        assert_eq!(scrolled(both), (-1.0, 3.0));
        // Nothing is left over for later frames, and Shift scrolls sideways.
        assert_eq!(scrolled(vec![]), (0.0, 0.0));
        assert_eq!(scrolled(vec![scroll_event(line, 1.0, egui::Modifiers::SHIFT)]), (0.0, 0.0));
    }

    const POINTER: Pos2 = Pos2::new(200.0, 300.0);

    /// Scrolls in the frames in `notches` and returns by which factor each frame changed the span.
    fn scroll(
        (ctx, tools, session): &mut (egui::Context, CanvasTools, SessionController),
        notches: &[usize],
        unit: egui::MouseWheelUnit,
        y: f32,
        frames: usize,
        pointer: Pos2,
    ) -> Vec<f64> {
        let rect = Rect::from_min_size(Pos2::ZERO, Vec2::new(800.0, 600.0));
        let overlay_ctx = CanvasOverlayContext::headless(
            CanvasRect::new(0.0, 0.0, 800.0, 600.0), (800, 600), 1.0, false, "en-US",
        );
        let one_frame = |frame| {
            let mut events = vec![egui::Event::PointerMoved(pointer)];
            if notches.contains(&frame) {
                events.push(scroll_event(unit, y, egui::Modifiers::NONE));
            }
            let input = egui::RawInput { screen_rect: Some(rect), events, ..Default::default() };
            let before = session.viewport().span_x;
            crate::gui::test_frame(ctx, input, |ui| {
                egui::CentralPanel::default().show(ui, |ui| {
                    let id = egui::Id::unique("wheel_canvas");
                    let response = ui.interact(rect, id, egui::Sense::click_and_drag());
                    tools.handle_input(
                        ctx, rect, &response, &overlay_ctx, session, 1.0 / 60.0, false, false,
                        Some(1.0 / 60.0),
                    );
                });
            });
            session.viewport().span_x / before
        };
        (0..frames).map(one_frame).collect()
    }

    #[test]
    fn a_wheel_zooms_smoothly_and_a_trackpad_directly() {
        let mut studio = Default::default();
        let mut run = |notches: &[usize], unit, y: f32, frames: usize| {
            let steps = scroll(&mut studio, notches, unit, y, frames, POINTER);
            (steps, studio.1.is_animating())
        };

        // Warm up: the first frame doesn't know yet that the pointer is over the canvas.
        run(&[], egui::MouseWheelUnit::Line, 0.0, 2);
        // Notches with pauses between them, as a finger makes them.
        let (steps, _) = run(&[0, 2, 24, 26, 48], egui::MouseWheelUnit::Line, 1.0, 100);
        assert!(steps[1..].iter().all(|&step| step < 1.0), "{steps:?}");
        assert!(steps.iter().all(|&step| step > 0.99), "{steps:?}");
        let (steps, animating) = run(&[], egui::MouseWheelUnit::Line, 0.0, 70);
        assert_eq!(steps.last(), Some(&1.0), "the zoom never stops");
        assert!(!animating);

        // Turning the wheel back slows down and reverses.
        let (steps, _) = run(&[0], egui::MouseWheelUnit::Line, -1.0, 170);
        assert!(steps[1..50].iter().all(|&step| step > 1.0), "{steps:?}");
        assert_eq!(steps.last(), Some(&1.0));

        let (steps, _) = run(&[0], egui::MouseWheelUnit::Point, 10.0, 5);
        assert!((steps[0] - 0.9985_f64.powi(10)).abs() < 1e-9 && steps[1] == 1.0, "{steps:?}");
    }

    #[test]
    fn a_zoom_that_follows_the_wheel_goes_as_far_as_it_turns() {
        let line = egui::MouseWheelUnit::Line;
        let mut studio = <(egui::Context, CanvasTools, SessionController)>::default();
        studio.2.set_wheel_follow(true);
        studio.2.set_wheel_step(0.06);
        scroll(&mut studio, &[], line, 0.0, 2, POINTER);

        // One notch moves at once, without a jump, and ends soon.
        let steps = scroll(&mut studio, &[0], line, 1.0, 30, POINTER);
        assert!(steps[0] < 1.0 && steps.iter().all(|&step| step > 0.98), "{steps:?}");
        assert!((steps.iter().product::<f64>() - 0.94).abs() < 1e-9, "{steps:?}");
        assert!(steps[20..].iter().all(|&step| step == 1.0), "{steps:?}");

        // A free wheel sends many small steps. They add up, and turning faster zooms faster.
        let all: Vec<usize> = (0..60).collect();
        let slow: f64 = scroll(&mut studio, &all, line, 0.125, 90, POINTER).iter().product();
        let fast: f64 = scroll(&mut studio, &all, line, 0.5, 90, POINTER).iter().product();
        assert!((slow - 0.94_f64.powf(7.5)).abs() < 1e-9, "{slow}");
        assert!((fast - 0.94_f64.powi(30)).abs() < 1e-9, "{fast}");

        // Turning back doesn't wait for the rest of the way.
        scroll(&mut studio, &[0], line, 10.0, 1, POINTER);
        assert!(scroll(&mut studio, &[0], line, -1.0, 1, POINTER)[0] > 1.0);
    }

    #[test]
    fn a_wheel_zoom_stays_where_the_wheel_turned() {
        let line = egui::MouseWheelUnit::Line;
        let moved = Pos2::new(700.0, 100.0);
        for follow in [false, true] {
            let mut studio = <(egui::Context, CanvasTools, SessionController)>::default();
            studio.2.set_wheel_follow(follow);
            scroll(&mut studio, &[], line, 0.0, 2, POINTER);
            // The point of the fractal at a position on the canvas.
            let point = |session: &SessionController, at: Pos2| {
                let view = session.viewport();
                let (dx, dy) = view.pixel_offset(at.x as f64, at.y as f64, 800, 600);
                (view.center_x.to_f64() + dx, view.center_y.to_f64() + dy)
            };
            let distance = |a: (f64, f64), b: (f64, f64)| (a.0 - b.0).hypot(a.1 - b.1);

            let start = point(&studio.2, POINTER);
            scroll(&mut studio, &[0], line, 1.0, 1, POINTER);
            // The pointer moves away while the zoom goes on and slows down.
            let steps = scroll(&mut studio, &[], line, 0.0, 180, moved);
            assert!(steps[0] < 1.0 && steps[179] == 1.0, "{steps:?}");
            assert!(distance(point(&studio.2, POINTER), start) < 1e-9, "follow: {follow}");

            // The next notch zooms where the pointer is now.
            let start = point(&studio.2, moved);
            scroll(&mut studio, &[0], line, 1.0, 180, moved);
            assert!(distance(point(&studio.2, moved), start) < 1e-9, "follow: {follow}");
        }
    }

    /// Runs one frame with the pointer at `at` and returns the size of the view afterwards.
    fn frame_with(
        (ctx, tools, session): &mut (egui::Context, CanvasTools, SessionController),
        at: Pos2,
        events: &[egui::Event],
    ) -> f64 {
        let rect = Rect::from_min_size(Pos2::ZERO, Vec2::new(800.0, 600.0));
        let overlay_ctx = CanvasOverlayContext::headless(
            CanvasRect::new(0.0, 0.0, 800.0, 600.0), (800, 600), 1.0, false, "en-US",
        );
        let events = [&[egui::Event::PointerMoved(at)], events].concat();
        let input = egui::RawInput { screen_rect: Some(rect), events, ..Default::default() };
        crate::gui::test_frame(ctx, input, |ui| {
            egui::CentralPanel::default().show(ui, |ui| {
                let id = egui::Id::unique("held_canvas");
                let response = ui.interact(rect, id, egui::Sense::click_and_drag());
                tools.handle_input(
                    ctx, rect, &response, &overlay_ctx, session, 1.0 / 60.0, false, false,
                    Some(1.0 / 60.0),
                );
            });
        });
        session.viewport().span_x
    }

    fn press(button: egui::PointerButton, pressed: bool) -> egui::Event {
        let modifiers = egui::Modifiers::NONE;
        egui::Event::PointerButton { pos: POINTER, button, pressed, modifiers }
    }

    #[test]
    fn a_held_zoom_follows_the_mouse_after_a_turn_of_the_wheel() {
        let to = Pos2::new(700.0, 100.0);
        let ends_at = |notch: bool, follow: bool| {
            let mut studio = <(egui::Context, CanvasTools, SessionController)>::default();
            studio.2.set_wheel_follow(follow);
            // A notch that changes nothing but the place of the zoom.
            studio.2.set_wheel_step(0.001);
            frame_with(&mut studio, POINTER, &[]);
            frame_with(&mut studio, POINTER, &[]);
            frame_with(&mut studio, POINTER, &[press(egui::PointerButton::Primary, true)]);
            let line = egui::MouseWheelUnit::Line;
            let turn = scroll_event(line, 1.0, egui::Modifiers::NONE);
            frame_with(&mut studio, POINTER, if notch { std::slice::from_ref(&turn) } else { &[] });
            for _ in 0..60 {
                frame_with(&mut studio, to, &[]);
            }
            // It also coasts towards the mouse.
            frame_with(&mut studio, to, &[press(egui::PointerButton::Primary, false)]);
            for _ in 0..60 {
                frame_with(&mut studio, to, &[]);
            }
            let view = studio.2.viewport();
            (view.center_x.to_f64(), view.center_y.to_f64())
        };
        for follow in [false, true] {
            let (with, without) = (ends_at(true, follow), ends_at(false, follow));
            let distance = (with.0 - without.0).hypot(with.1 - without.1);
            assert!(distance < 0.02, "follow: {follow}, {with:?} {without:?}");
        }
    }

    #[test]
    fn losing_the_window_ends_what_the_buttons_do() {
        use egui::PointerButton::{Middle, Primary, Secondary};
        for button in [Primary, Secondary, Middle] {
            let mut studio = <(egui::Context, CanvasTools, SessionController)>::default();
            frame_with(&mut studio, POINTER, &[]);
            let start = frame_with(&mut studio, POINTER, &[]);
            frame_with(&mut studio, POINTER, &[press(button, true)]);
            for _ in 0..10 {
                frame_with(&mut studio, POINTER, &[]);
            }
            // The release goes to another window and never arrives.
            frame_with(&mut studio, POINTER, &[egui::Event::WindowFocused(false)]);
            assert_eq!(studio.1.action(), None, "{button:?}");
            for _ in 0..90 {
                frame_with(&mut studio, POINTER, &[]);
            }
            let rested = frame_with(&mut studio, Pos2::new(700.0, 100.0), &[]);
            let center = studio.2.viewport().center_x.to_f64();
            assert_eq!(frame_with(&mut studio, POINTER, &[]), rested, "{button:?}");
            assert_eq!(studio.2.viewport().center_x.to_f64(), center, "{button:?}");
            assert!(!studio.1.is_animating(), "{button:?}");

            // A new press works again.
            frame_with(&mut studio, POINTER, &[egui::Event::WindowFocused(true)]);
            frame_with(&mut studio, POINTER, &[press(Primary, false), press(Primary, true)]);
            assert!(frame_with(&mut studio, POINTER, &[]) < rested, "{button:?}, from {start}");
        }
    }

    #[test]
    fn keys_change_what_the_held_button_does() {
        let none = egui::Modifiers::NONE;
        let control = egui::Modifiers { ctrl: true, command: true, ..none };
        let command = egui::Modifiers { mac_cmd: true, command: true, ..none };
        let ctx = egui::Context::default();
        let mut tools = CanvasTools::new();
        let mut session = SessionController::new();
        let rect = Rect::from_min_size(Pos2::ZERO, Vec2::new(800.0, 600.0));
        let overlay_ctx = CanvasOverlayContext::headless(
            CanvasRect::new(0.0, 0.0, 800.0, 600.0), (800, 600), 1.0, false, "en-US",
        );
        let button = std::cell::Cell::new(egui::PointerButton::Primary);
        let action = std::cell::Cell::new(None);
        let mut frame = |session: &mut SessionController, at, pressed, modifiers| {
            let mut events =
                vec![egui::Event::ModifiersChanged(modifiers), egui::Event::PointerMoved(at)];
            if let Some(pressed) = pressed {
                let button = button.get();
                events.push(egui::Event::PointerButton { pos: at, button, pressed, modifiers });
            }
            let input = egui::RawInput { screen_rect: Some(rect), events, ..Default::default() };
            crate::gui::test_frame(&ctx, input, |ui| {
                egui::CentralPanel::default().show(ui, |ui| {
                    let id = egui::Id::unique("keys_canvas");
                    let response = ui.interact(rect, id, egui::Sense::click_and_drag());
                    tools.handle_input(
                        &ctx, rect, &response, &overlay_ctx, session, 1.0 / 60.0, false, false,
                        Some(1.0 / 60.0),
                    );
                });
            });
            action.set(tools.action());
            let view = session.viewport();
            let angle = session.state().filters.rotate.angle_rad;
            (view.span_x, view.center_x.to_f64(), angle, tools.has_active_zoom_box())
        };
        // A little to the side and back, so that panning and rotating show.
        let to = Pos2::new(POINTER.x + 40.0, POINTER.y + 40.0);

        let (left, right) = (egui::PointerButton::Primary, egui::PointerButton::Secondary);
        let firsts = [none, control, command, egui::Modifiers::ALT];
        // Left, right, and left when it pans by itself.
        let buttons = [(left, false), (right, false), (left, true)];
        for ((held, left_pans), first) in
            buttons.into_iter().flat_map(|held| firsts.map(|first| (held, first)))
        {
            button.set(held);
            session.set_left_drag_pan(left_pans);
            frame(&mut session, POINTER, None, first);
            let start = frame(&mut session, POINTER, None, first);
            frame(&mut session, POINTER, Some(true), first);
            for keys in [first, none, control, none, command, egui::Modifiers::ALT, control, first] {
                // The first frames may still slow down the zoom in the other direction.
                for _ in 0..40 {
                    frame(&mut session, POINTER, None, keys);
                }
                let before = frame(&mut session, POINTER, None, keys);
                let after = frame(&mut session, to, None, keys);
                let case = format!("{held:?}, {left_pans}, {first:?}, {keys:?}: {before:?} {after:?}");
                let expected = if keys == command || (keys == none && left_pans) {
                    CanvasAction::Pan
                } else if keys == egui::Modifiers::ALT {
                    CanvasAction::Rotate
                } else if (keys == control) == (held == right) {
                    CanvasAction::ZoomIn
                } else {
                    CanvasAction::ZoomOut
                };
                assert_eq!(action.get(), Some(expected), "{case}");
                let correct = match expected {
                    CanvasAction::ZoomIn => after.0 < before.0,
                    CanvasAction::ZoomOut => after.0 > before.0,
                    CanvasAction::Pan => after.0 == before.0 && after.1 < before.1,
                    _ => after.0 == before.0 && after.2 != before.2,
                };
                assert!(correct, "{case}");
            }
            frame(&mut session, POINTER, Some(false), first);
            for _ in 0..60 {
                frame(&mut session, POINTER, None, none);
            }
            assert_eq!(action.get(), None);
            assert!(session.undo(), "{first:?}");
            assert_eq!(frame(&mut session, POINTER, None, none), start, "{first:?}");
        }

        button.set(left);
        session.set_left_drag_pan(false);

        // Shift doesn't disturb a zoom, neither when it is pressed nor when it is released.
        let shift = egui::Modifiers::SHIFT;
        frame(&mut session, POINTER, Some(true), none);
        let mut last = frame(&mut session, POINTER, None, none);
        for keys in [none, shift, shift, none, none] {
            let next = frame(&mut session, POINTER, None, keys);
            assert!(next.0 < last.0 && !next.3, "{keys:?}: {last:?} {next:?}");
            last = next;
        }
        frame(&mut session, POINTER, Some(false), none);
        for _ in 0..60 {
            frame(&mut session, POINTER, None, none);
        }

        // Held at the press, it starts a zoom box, which stays when the key is released.
        frame(&mut session, POINTER, Some(true), shift);
        assert!(frame(&mut session, to, None, shift).3);
        let drawn = frame(&mut session, to, None, none);
        assert!(drawn.3);
        frame(&mut session, to, Some(false), none);
        assert_eq!(frame(&mut session, to, None, none), drawn);
    }

    #[test]
    fn left_and_right_switch_between_zooming_and_panning() {
        use egui::PointerButton::{Primary, Secondary};
        for (first, second) in [(Primary, Secondary), (Secondary, Primary)] {
            let ctx = egui::Context::default();
            let mut tools = CanvasTools::new();
            let mut session = SessionController::new();
            let rect = Rect::from_min_size(Pos2::ZERO, Vec2::new(800.0, 600.0));
            let overlay_ctx = CanvasOverlayContext::headless(
                CanvasRect::new(0.0, 0.0, 800.0, 600.0), (800, 600), 1.0, false, "en-US",
            );
            let mut frame = |session: &mut SessionController, at: Pos2, change| {
                let mut events = vec![egui::Event::PointerMoved(at)];
                if let Some((button, pressed)) = change {
                    let modifiers = egui::Modifiers::NONE;
                    events.push(egui::Event::PointerButton { pos: at, button, pressed, modifiers });
                }
                let input = egui::RawInput { screen_rect: Some(rect), events, ..Default::default() };
                crate::gui::test_frame(&ctx, input, |ui| {
                    egui::CentralPanel::default().show(ui, |ui| {
                        let id = egui::Id::unique("pan_canvas");
                        let response = ui.interact(rect, id, egui::Sense::click_and_drag());
                        tools.handle_input(
                            &ctx, rect, &response, &overlay_ctx, session, 1.0 / 60.0, false,
                            false, Some(1.0 / 60.0),
                        );
                    });
                });
                (session.viewport().span_x, session.viewport().center_x.to_f64())
            };

            let to = Pos2::new(300.0, 300.0);
            let start = frame(&mut session, POINTER, None);
            frame(&mut session, POINTER, None);
            frame(&mut session, POINTER, Some((first, true)));
            let (span, center) = frame(&mut session, POINTER, Some((second, true)));
            let panned = frame(&mut session, to, None);
            assert_eq!(panned.0, span);
            // The picture follows the mouse: 100 of 800 pixels to the right.
            let moved = session.viewport().complex_rect(800, 600).width() / 8.0;
            assert!((center - panned.1 - moved).abs() < 1e-9, "{center} {panned:?}");

            // Lifting one finger zooms with the other button, and pressing it again pans.
            for (lifted, zooms_in) in [(first, first == Secondary), (second, second == Secondary)] {
                let before = frame(&mut session, to, Some((lifted, false))).0;
                let after = (0..10).map(|_| frame(&mut session, to, None).0).last().unwrap();
                assert!(if zooms_in { after < before } else { after > before });
                let before = frame(&mut session, to, Some((lifted, true)));
                let after = frame(&mut session, POINTER, None);
                assert!(after.0 == before.0 && after.1 > before.1, "{before:?} {after:?}");
            }

            // Fingers don't lift at exactly the same time. That barely changes the picture.
            let before = frame(&mut session, POINTER, None).0;
            frame(&mut session, POINTER, Some((first, false)));
            frame(&mut session, POINTER, None);
            frame(&mut session, POINTER, Some((second, false)));
            let after = (0..60).map(|_| frame(&mut session, POINTER, None).0).last().unwrap();
            assert!((after / before - 1.0).abs() < 0.02, "{}", after / before);

            // All the switching is one undo step, with what the zoom coasts after the release.
            assert!(session.undo());
            assert_eq!(frame(&mut session, POINTER, None), start);

            // Afterwards a single button zooms again.
            frame(&mut session, POINTER, Some((first, true)));
            assert_ne!(frame(&mut session, POINTER, None).0, start.0);
        }
    }

    #[test]
    fn input_blocked_clears_zoom_box_and_held_zoom_state() {
        let mut tools = CanvasTools::new();
        tools.zoom_in_held = true;
        tools.zoom_out_held = true;
        tools.dragging_pan = true;
        tools.zoom_box = Some(ZoomBoxState {
            center: Pos2::new(400.0, 300.0),
            half_width: 120.0,
            angle_rad: 0.0,
            drag: ZoomBoxDrag::Idle,
        });

        let mut session = SessionController::new();
        let before_span = session.viewport().span_x;
        let before_cx = session.viewport().center_x.clone();
        let ctx = egui::Context::default();
        let rect = Rect::from_min_size(Pos2::ZERO, Vec2::new(800.0, 600.0));
        let overlay_ctx = CanvasOverlayContext::headless(
            CanvasRect::new(0.0, 0.0, 800.0, 600.0),
            (800, 600),
            1.0,
            false,
            "en-US",
        );
        let mut resp_opt = None;
        crate::gui::test_frame(&ctx, egui::RawInput::default(), |ui| {
            egui::CentralPanel::default().show(ui, |ui| {
                resp_opt = Some(ui.interact(rect, egui::Id::unique("test_canvas"), egui::Sense::click_and_drag()));
            });
        });
        let response = resp_opt.expect("response");
        let res = tools.handle_input(&ctx, rect, &response, &overlay_ctx, &mut session, 0.016, true, false, Some(0.016));

        assert!(!tools.has_active_zoom_box());
        assert!(!tools.is_animating());
        assert!(!tools.dragging_pan);
        assert!(!res.moved);
        assert_eq!(session.viewport().span_x, before_span);
        assert!(session.viewport().center_x.exact_eq(&before_cx));
    }
}
