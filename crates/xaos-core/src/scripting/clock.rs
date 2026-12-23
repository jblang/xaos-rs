// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Inspired by XaoS:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/ui-hlp/play.cpp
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

//! Deterministic virtual clock and smooth morph track scheduler driving
//! `sleep`, `morphView`, `morphJulia`, `morphAngle`, `line.morphTo`, and
//! `waitComplete` with zero wall-clock drift.

use core::f64::consts::{PI, TAU};

use crate::bigfixed::BigFixed;
use crate::overlay::OverlayPoint;
use crate::viewport::Viewport;

use super::host::ScriptHost;

/// Easing curves exposed to scripts via `ease.*`.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum EasingKind {
    Linear,
    #[default]
    SmoothInOut,
    CubicInOut,
    ExpoInOut,
}

impl EasingKind {
    /// Evaluates the easing curve for normalized progress `t` in `[0.0, 1.0]`.
    #[inline]
    pub fn eval(self, t: f64) -> f64 {
        let u = t.clamp(0.0, 1.0);
        match self {
            Self::Linear => u,
            // Exact XaoS MORPHVALUE cubic Hermite curve.
            Self::SmoothInOut => u * u * (3.0 - 2.0 * u),
            Self::CubicInOut => {
                if u < 0.5 {
                    4.0 * u * u * u
                } else {
                    1.0 - (-2.0 * u + 2.0).powi(3) * 0.5
                }
            }
            Self::ExpoInOut => {
                if u <= 0.0 {
                    0.0
                } else if u >= 1.0 {
                    1.0
                } else if u < 0.5 {
                    2.0_f64.powf(20.0 * u - 10.0) * 0.5
                } else {
                    (2.0 - 2.0_f64.powf(-20.0 * u + 10.0)) * 0.5
                }
            }
        }
    }
}

/// Opaque handle returned when scheduling an asynchronous virtual-clock track.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct WaitHandle(pub u64);

/// Interpolated track executed deterministically by [`VirtualClock`].
#[derive(Clone, Debug)]
pub enum MorphTrack {
    Sleep,
    ViewMorph {
        start_x: BigFixed,
        start_y: BigFixed,
        start_span_x: f64,
        start_span_y: f64,
        end_x: BigFixed,
        end_y: BigFixed,
        end_span_x: f64,
        end_span_y: f64,
        easing: EasingKind,
    },
    JuliaMorph {
        start_re: BigFixed,
        start_im: BigFixed,
        end_re: BigFixed,
        end_im: BigFixed,
        easing: EasingKind,
    },
    AngleMorph {
        start_rad: f64,
        delta_rad: f64,
        easing: EasingKind,
    },
    LineMorph {
        line_id: u32,
        start_p0: OverlayPoint,
        start_p1: OverlayPoint,
        start_alpha: f32,
        end_p0: OverlayPoint,
        end_p1: OverlayPoint,
        end_alpha: f32,
        easing: EasingKind,
    },
    WaitComplete,
}

#[derive(Clone, Debug)]
struct ActiveTrack {
    handle: WaitHandle,
    elapsed: f64,
    duration: f64,
    track: MorphTrack,
}

/// Computes shortest signed angular difference `end - start` in `[-π, π]`.
#[inline]
fn shortest_angle_delta(start: f64, end: f64) -> f64 {
    let mut d = (end - start).rem_euclid(TAU);
    if d > PI {
        d -= TAU;
    }
    d
}

/// Zoom-compensated arbitrary-precision center interpolation so the destination
/// remains visually locked during deep logarithmic zooms down to `1e-250`.
fn interp_zoom_compensated_coord(
    start: &BigFixed,
    end: &BigFixed,
    s0: f64,
    s1: f64,
    s_cur: f64,
    e: f64,
) -> BigFixed {
    let span_diff = (s1 - s0).abs();
    if span_diff <= 1e-12 * s0.max(s1) {
        let delta = end.sub_to_f64(start) * e;
        start.add_f64(delta)
    } else if s1 < s0 {
        // Zooming in: anchor relative to destination `end`.
        let one_minus_w = ((s_cur - s1) / (s0 - s1)).clamp(0.0, 1.0);
        let offset = start.sub_to_f64(end) * one_minus_w;
        end.add_f64(offset)
    } else {
        // Zooming out: anchor relative to `start`.
        let w = ((s0 - s_cur) / (s0 - s1)).clamp(0.0, 1.0);
        let offset = end.sub_to_f64(start) * w;
        start.add_f64(offset)
    }
}

fn interp_overlay_point(a: &OverlayPoint, b: &OverlayPoint, e: f64) -> OverlayPoint {
    match (a, b) {
        (OverlayPoint::Screen { x: x0, y: y0 }, OverlayPoint::Screen { x: x1, y: y1 }) => {
            OverlayPoint::Screen {
                x: x0 + (x1 - x0) * e,
                y: y0 + (y1 - y0) * e,
            }
        }
        (OverlayPoint::Scaled { x: x0, y: y0 }, OverlayPoint::Scaled { x: x1, y: y1 }) => {
            OverlayPoint::Scaled {
                x: x0 + (x1 - x0) * e,
                y: y0 + (y1 - y0) * e,
            }
        }
        (OverlayPoint::Window { x: x0, y: y0 }, OverlayPoint::Window { x: x1, y: y1 }) => {
            OverlayPoint::Window {
                x: x0 + (x1 - x0) * e,
                y: y0 + (y1 - y0) * e,
            }
        }
        (
            OverlayPoint::Complex { re: r0, im: i0 },
            OverlayPoint::Complex { re: r1, im: i1 },
        ) => OverlayPoint::Complex {
            re: r0.add_f64(r1.sub_to_f64(r0) * e),
            im: i0.add_f64(i1.sub_to_f64(i0) * e),
        },
        _ => b.clone(),
    }
}

/// Continuous zoom moves as in XaoS, because its tutorials record views at that pace. Each
/// twentieth of a second multiplies the span by `1 - step`. The step grows to `ZOOM_MAX_STEP`
/// while zooming and falls back to zero after a stop. These two rates are per second.
const ZOOM_STEPS_PER_SEC: f64 = 20.0;
const ZOOM_MAX_STEP: f64 = 0.024;
const ZOOM_SPEEDUP: f64 = 0.0036 * ZOOM_STEPS_PER_SEC;
const ZOOM_SLOWDOWN: f64 = 0.0018 * ZOOM_STEPS_PER_SEC;

/// Deterministic virtual-clock Promise/morph scheduler.
#[derive(Clone, Debug)]
pub struct VirtualClock {
    now_secs: f64,
    speed: f64,
    paused: bool,
    next_id: u64,
    tracks: Vec<ActiveTrack>,
    zoom_center: Option<(BigFixed, BigFixed)>,
    zoom_dir: i8,
    /// Current step, positive while zooming in.
    zoom_step: f64,
    zoom_speed: f64,
}

impl Default for VirtualClock {
    fn default() -> Self {
        Self::new()
    }
}

impl VirtualClock {
    pub fn new() -> Self {
        Self {
            now_secs: 0.0,
            speed: 1.0,
            paused: false,
            next_id: 1,
            tracks: Vec::new(),
            zoom_center: None,
            zoom_dir: 0,
            zoom_step: 0.0,
            zoom_speed: 1.0,
        }
    }

    pub fn set_zoom_center(&mut self, center: Option<(BigFixed, BigFixed)>) {
        self.zoom_center = center;
    }

    /// Starts zooming in (`1`) or out (`-1`), or lets the zoom coast to a stop (`0`).
    pub fn set_continuous_zoom(&mut self, dir: i8) {
        self.zoom_dir = dir.clamp(-1, 1);
    }

    /// Ends continuous zoom at once and restores its default speed and center.
    pub fn reset_zoom(&mut self) {
        self.zoom_center = None;
        self.zoom_dir = 0;
        self.zoom_step = 0.0;
        self.zoom_speed = 1.0;
    }

    #[inline]
    fn is_zooming(&self) -> bool {
        self.zoom_dir != 0 || self.zoom_step != 0.0
    }

    /// Advances the zoom step by `dt` seconds and returns the factor by which the span changes.
    fn advance_zoom(&mut self, dt: f64) -> f64 {
        let max = ZOOM_MAX_STEP * self.zoom_speed;
        let start = self.zoom_step.clamp(-max, max);
        let target = f64::from(self.zoom_dir) * max;
        let ramp = if self.zoom_dir == 0 {
            ZOOM_SLOWDOWN
        } else {
            ZOOM_SPEEDUP
        } * self.zoom_speed;
        let ramp_secs = ((target - start).abs() / ramp).min(dt);
        let end = if ramp_secs < dt {
            target
        } else {
            start + (target - start).signum() * ramp * ramp_secs
        };
        self.zoom_step = end;
        let log_rate = |step: f64| ZOOM_STEPS_PER_SEC * (-step).ln_1p();
        (log_rate(0.5 * (start + end)) * ramp_secs + log_rate(end) * (dt - ramp_secs)).exp()
    }

    pub fn set_zoom_speed(&mut self, mult: f64) {
        if mult.is_finite() && mult > 0.0 {
            self.zoom_speed = mult.clamp(0.05, 16.0);
        }
    }

    #[inline]
    pub fn now(&self) -> f64 {
        self.now_secs
    }

    #[inline]
    pub fn is_paused(&self) -> bool {
        self.paused
    }

    pub fn pause(&mut self) {
        self.paused = true;
    }

    pub fn resume(&mut self) {
        self.paused = false;
    }

    pub fn set_paused(&mut self, paused: bool) {
        self.paused = paused;
    }

    #[inline]
    pub fn speed(&self) -> f64 {
        self.speed
    }

    pub fn set_speed(&mut self, speed: f64) {
        if speed.is_finite() {
            self.speed = speed.clamp(0.25, 4.0);
        }
    }

    pub fn reset(&mut self) {
        self.now_secs = 0.0;
        self.paused = false;
        self.tracks.clear();
        self.reset_zoom();
    }

    #[inline]
    pub fn has_active_tracks(&self) -> bool {
        !self.tracks.is_empty()
    }

    #[inline]
    pub fn is_animating_view(&self) -> bool {
        if self.paused {
            return false;
        }
        self.is_zooming()
            || self.tracks.iter().any(|t| {
                matches!(
                    t.track,
                    MorphTrack::ViewMorph { .. }
                        | MorphTrack::JuliaMorph { .. }
                        | MorphTrack::AngleMorph { .. }
                )
            })
    }

    #[inline]
    pub fn active_track_count(&self) -> usize {
        self.tracks.len()
    }

    /// Returns the time remaining until the next scheduled track completes,
    /// or `None` when no tracks are active. `WaitComplete` reports `0.0`.
    pub fn next_event_dt(&self) -> Option<f64> {
        let mut min_rem = f64::INFINITY;
        for t in &self.tracks {
            let rem = match t.track {
                MorphTrack::WaitComplete => 0.0,
                _ => (t.duration - t.elapsed).max(0.0),
            };
            if rem < min_rem {
                min_rem = rem;
            }
        }
        min_rem.is_finite().then_some(min_rem)
    }

    fn alloc_handle(&mut self) -> WaitHandle {
        let h = WaitHandle(self.next_id);
        self.next_id = self.next_id.wrapping_add(1).max(1);
        h
    }

    pub fn schedule_sleep(&mut self, duration_secs: f64) -> WaitHandle {
        let handle = self.alloc_handle();
        let dur = if duration_secs.is_finite() {
            duration_secs.max(0.0)
        } else {
            0.0
        };
        self.tracks.push(ActiveTrack {
            handle,
            elapsed: 0.0,
            duration: dur,
            track: MorphTrack::Sleep,
        });
        handle
    }

    #[allow(clippy::too_many_arguments)]
    pub fn schedule_view_morph(
        &mut self,
        start: &Viewport,
        end_x: BigFixed,
        end_y: BigFixed,
        end_span_x: f64,
        end_span_y: f64,
        duration_secs: f64,
        easing: EasingKind,
    ) -> WaitHandle {
        let handle = self.alloc_handle();
        let dur = if duration_secs.is_finite() {
            duration_secs.max(0.0)
        } else {
            0.0
        };
        let ex = if end_span_x.is_finite() && end_span_x > 0.0 {
            end_span_x.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN)
        } else {
            start.span_x.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN)
        };
        let ey = if end_span_y.is_finite() && end_span_y > 0.0 {
            end_span_y.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN)
        } else {
            start.span_y.clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN)
        };
        self.tracks.push(ActiveTrack {
            handle,
            elapsed: 0.0,
            duration: dur,
            track: MorphTrack::ViewMorph {
                start_x: start.center_x.clone(),
                start_y: start.center_y.clone(),
                start_span_x: start.span_x,
                start_span_y: start.span_y,
                end_x,
                end_y,
                end_span_x: ex,
                end_span_y: ey,
                easing,
            },
        });
        handle
    }

    pub fn schedule_julia_morph(
        &mut self,
        start_re: BigFixed,
        start_im: BigFixed,
        end_re: BigFixed,
        end_im: BigFixed,
        duration_secs: f64,
        easing: EasingKind,
    ) -> WaitHandle {
        let handle = self.alloc_handle();
        let dur = if duration_secs.is_finite() {
            duration_secs.max(0.0)
        } else {
            0.0
        };
        self.tracks.push(ActiveTrack {
            handle,
            elapsed: 0.0,
            duration: dur,
            track: MorphTrack::JuliaMorph {
                start_re,
                start_im,
                end_re,
                end_im,
                easing,
            },
        });
        handle
    }

    pub fn schedule_angle_morph(
        &mut self,
        start_rad: f64,
        end_rad: f64,
        duration_secs: f64,
        easing: EasingKind,
    ) -> WaitHandle {
        let handle = self.alloc_handle();
        let dur = if duration_secs.is_finite() {
            duration_secs.max(0.0)
        } else {
            0.0
        };
        let sr = if start_rad.is_finite() { start_rad } else { 0.0 };
        let er = if end_rad.is_finite() { end_rad } else { sr };
        let delta_rad = if sr.abs() <= core::f64::consts::PI + 1e-9
            && er.abs() <= core::f64::consts::PI + 1e-9
        {
            shortest_angle_delta(sr, er)
        } else {
            er - sr
        };
        self.tracks.push(ActiveTrack {
            handle,
            elapsed: 0.0,
            duration: dur,
            track: MorphTrack::AngleMorph {
                start_rad: sr,
                delta_rad,
                easing,
            },
        });
        handle
    }

    #[allow(clippy::too_many_arguments)]
    pub fn schedule_line_morph(
        &mut self,
        line_id: u32,
        start_p0: OverlayPoint,
        start_p1: OverlayPoint,
        start_alpha: f32,
        end_p0: OverlayPoint,
        end_p1: OverlayPoint,
        end_alpha: f32,
        duration_secs: f64,
        easing: EasingKind,
    ) -> WaitHandle {
        let handle = self.alloc_handle();
        let dur = if duration_secs.is_finite() {
            duration_secs.max(0.0)
        } else {
            0.0
        };
        self.tracks.push(ActiveTrack {
            handle,
            elapsed: 0.0,
            duration: dur,
            track: MorphTrack::LineMorph {
                line_id,
                start_p0,
                start_p1,
                start_alpha,
                end_p0,
                end_p1,
                end_alpha,
                easing,
            },
        });
        handle
    }

    pub fn schedule_wait_complete(&mut self) -> WaitHandle {
        let handle = self.alloc_handle();
        self.tracks.push(ActiveTrack {
            handle,
            elapsed: 0.0,
            duration: 0.0,
            track: MorphTrack::WaitComplete,
        });
        handle
    }

    /// Advances all active tracks by `dt_secs * speed` (unless paused), applies
    /// interpolated values to `host`, and returns handles that resolved this tick.
    pub fn tick(
        &mut self,
        dt_secs: f64,
        host: &mut dyn ScriptHost,
        render_complete: bool,
    ) -> Vec<WaitHandle> {
        if self.paused || !dt_secs.is_finite() || dt_secs < 0.0 {
            return Vec::new();
        }
        let scaled_dt = dt_secs * self.speed;
        let blocked_on_wait_only = !self.is_zooming()
            && !self.tracks.is_empty()
            && self
                .tracks
                .iter()
                .all(|t| matches!(t.track, MorphTrack::WaitComplete));
        if !blocked_on_wait_only {
            self.now_secs += scaled_dt;
        }

        if self.is_zooming() && scaled_dt > 0.0 {
            let vp = host.get_viewport();
            let factor = self.advance_zoom(scaled_dt);
            let next_sx = (vp.span_x * factor).clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN);
            let next_sy = (vp.span_y * factor).clamp(Viewport::MIN_SPAN, Viewport::MAX_SPAN);
            let actual_factor = next_sx / vp.span_x.max(Viewport::MIN_SPAN);
            let (next_cx, next_cy) = if let Some((ref tx, ref ty)) = self.zoom_center {
                if actual_factor < 1.0 {
                    let frac = BigFixed::required_frac_limbs(next_sx.min(next_sy))
                        .max(tx.frac_limbs())
                        .max(ty.frac_limbs());
                    (
                        tx.with_precision(frac)
                            .add_f64(vp.center_x.sub_to_f64(tx) * actual_factor),
                        ty.with_precision(frac)
                            .add_f64(vp.center_y.sub_to_f64(ty) * actual_factor),
                    )
                } else {
                    let w = 1.0 - actual_factor;
                    (
                        vp.center_x.add_f64(tx.sub_to_f64(&vp.center_x) * w),
                        vp.center_y.add_f64(ty.sub_to_f64(&vp.center_y) * w),
                    )
                }
            } else {
                (vp.center_x.clone(), vp.center_y.clone())
            };
            host.set_view_smooth(next_cx, next_cy, next_sx, next_sy);
        }

        if self.tracks.is_empty() {
            return Vec::new();
        }

        let mut completed = Vec::new();

        self.tracks.retain_mut(|active| {
            active.elapsed += scaled_dt;
            let done = match &active.track {
                MorphTrack::Sleep => active.elapsed + 1e-12 >= active.duration,
                MorphTrack::WaitComplete => render_complete,
                MorphTrack::ViewMorph {
                    start_x,
                    start_y,
                    start_span_x,
                    start_span_y,
                    end_x,
                    end_y,
                    end_span_x,
                    end_span_y,
                    easing,
                } => {
                    let u = if active.duration <= 0.0 {
                        1.0
                    } else {
                        (active.elapsed / active.duration).clamp(0.0, 1.0)
                    };
                    if u >= 1.0 - 1e-12 {
                        host.set_view_smooth(end_x.clone(), end_y.clone(), *end_span_x, *end_span_y);
                        true
                    } else {
                        let e = easing.eval(u);
                        let sx = start_span_x * (end_span_x / start_span_x).powf(e);
                        let sy = start_span_y * (end_span_y / start_span_y).powf(e);
                        let rx = (end_span_x / start_span_x).ln().abs();
                        let ry = (end_span_y / start_span_y).ln().abs();
                        let (s0_dom, s1_dom, s_cur_dom) = if ry > rx {
                            (*start_span_y, *end_span_y, sy)
                        } else {
                            (*start_span_x, *end_span_x, sx)
                        };
                        let cx = interp_zoom_compensated_coord(
                            start_x, end_x, s0_dom, s1_dom, s_cur_dom, e,
                        );
                        let cy = interp_zoom_compensated_coord(
                            start_y, end_y, s0_dom, s1_dom, s_cur_dom, e,
                        );
                        host.set_view_smooth(cx, cy, sx, sy);
                        false
                    }
                }
                MorphTrack::JuliaMorph {
                    start_re,
                    start_im,
                    end_re,
                    end_im,
                    easing,
                } => {
                    let u = if active.duration <= 0.0 {
                        1.0
                    } else {
                        (active.elapsed / active.duration).clamp(0.0, 1.0)
                    };
                    if u >= 1.0 - 1e-12 {
                        host.set_scripted_julia_seed(end_re.clone(), end_im.clone());
                        true
                    } else {
                        let e = easing.eval(u);
                        let re = start_re.add_f64(end_re.sub_to_f64(start_re) * e);
                        let im = start_im.add_f64(end_im.sub_to_f64(start_im) * e);
                        host.set_scripted_julia_seed(re, im);
                        false
                    }
                }
                MorphTrack::AngleMorph {
                    start_rad,
                    delta_rad,
                    easing,
                } => {
                    let u = if active.duration <= 0.0 {
                        1.0
                    } else {
                        (active.elapsed / active.duration).clamp(0.0, 1.0)
                    };
                    if u >= 1.0 - 1e-12 {
                        host.set_angle_rad(start_rad + delta_rad);
                        true
                    } else {
                        host.set_angle_rad(start_rad + delta_rad * easing.eval(u));
                        false
                    }
                }
                MorphTrack::LineMorph {
                    line_id,
                    start_p0,
                    start_p1,
                    start_alpha,
                    end_p0,
                    end_p1,
                    end_alpha,
                    easing,
                } => {
                    let u = if active.duration <= 0.0 {
                        1.0
                    } else {
                        (active.elapsed / active.duration).clamp(0.0, 1.0)
                    };
                    if u >= 1.0 - 1e-12 {
                        host.update_line(*line_id, end_p0.clone(), end_p1.clone(), *end_alpha);
                        true
                    } else {
                        let e = easing.eval(u);
                        let p0 = interp_overlay_point(start_p0, end_p0, e);
                        let p1 = interp_overlay_point(start_p1, end_p1, e);
                        let alpha = start_alpha + (end_alpha - start_alpha) * e as f32;
                        host.update_line(*line_id, p0, p1, alpha);
                        false
                    }
                }
            };

            if done {
                completed.push(active.handle);
                false
            } else {
                true
            }
        });

        completed
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::nav::{SessionController, SessionState};
    use crate::overlay::OverlayScene;
    use crate::scripting::host::SessionScriptHost;

    #[test]
    fn tick_does_not_advance_clock_while_only_waiting_for_render() {
        let mut clock = VirtualClock::new();
        let mut session = SessionController::with_state(SessionState::default());
        let mut overlay = OverlayScene::new();
        let mut host = SessionScriptHost::new(&mut session, &mut overlay);

        let handle = clock.schedule_wait_complete();
        assert_eq!(clock.now(), 0.0);

        let done = clock.tick(1.5, &mut host, false);
        assert!(done.is_empty());
        assert_eq!(clock.now(), 0.0, "clock must not drift during WaitComplete");

        let done = clock.tick(0.25, &mut host, true);
        assert_eq!(done, vec![handle]);
        assert_eq!(clock.now(), 0.0, "WaitComplete tick itself should not add elapsed time");
    }

    #[test]
    fn continuous_zoom_speeds_up_and_coasts_like_xaos_at_any_frame_rate() {
        let shrink = |fps: f64, secs: f64, stop_at: f64| {
            let mut clock = VirtualClock::new();
            let mut session = SessionController::with_state(SessionState::default());
            let mut overlay = OverlayScene::new();
            let mut host = SessionScriptHost::new(&mut session, &mut overlay);
            let start = host.get_viewport().span_x;
            clock.set_continuous_zoom(1);
            for frame in 0..(fps * secs).round() as usize {
                if frame == (fps * stop_at).round() as usize {
                    clock.set_continuous_zoom(0);
                }
                clock.tick(1.0 / fps, &mut host, false);
            }
            assert_eq!(clock.is_animating_view(), stop_at >= secs);
            (start / host.get_viewport().span_x).ln()
        };
        let top_rate = -20.0 * (1.0_f64 - 0.024).ln();
        for fps in [10.0, 60.0, 144.0] {
            // Speeding up takes a third of a second and covers half the distance.
            let zoomed = shrink(fps, 3.0, 3.0);
            assert!((zoomed - top_rate * (3.0 - 1.0 / 6.0)).abs() < 2e-3, "{fps} fps: {zoomed}");
            // Coasting takes two thirds of a second.
            let coasted = shrink(fps, 5.0, 3.0) - zoomed;
            assert!((coasted - top_rate / 3.0).abs() < 2e-3, "{fps} fps: {coasted}");
        }
    }
}
