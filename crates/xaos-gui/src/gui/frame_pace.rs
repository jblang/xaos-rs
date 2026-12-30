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

//! Keeps the pictures of a zoom at an even rate that suits the display.
//!
//! A display shows a new picture only when it refreshes. If a frame takes slightly longer than
//! that, some pictures stay for one refresh and others for two, which is more annoying than a
//! steady lower rate.

use std::time::{Duration, Instant};

/// Share of the time between pictures that a frame may use, so that small delays don't matter.
const USABLE: f64 = 0.8;
/// A frame needs at least this much time for its lines, or the picture gets too coarse.
const MIN_BUDGET: f64 = 0.005;
/// More detail than this gives isn't worth a longer wait.
const MAX_BUDGET: f64 = 0.020;
/// The lowest rate to settle for. Beyond that, waiting longer doesn't make it look steadier.
const LONGEST_INTERVAL: f64 = 0.051;
/// How long there must be room for a higher rate before going back to it. Any change of the rate
/// during a zoom looks like a jolt, so it is better to stay too low for a while.
const ROOM_FOR: f64 = 3.0;
/// How long to keep a lower rate that the display asked for. The render thread can't tell when
/// there is room again, so a later zoom has to try it.
const TRUST_DISPLAY_FOR: Duration = Duration::from_secs(60);

/// Decides for how many refreshes each picture stays, and how long a frame may calculate.
/// All times are in seconds.
pub(super) struct FramePace {
    refreshes: u32,
    /// The least that `refreshes` may be, for people who prefer a steady lower rate.
    fewest: u32,
    /// What a frame needs besides the time for its lines, on average.
    overhead: f64,
    /// The share of the time between pictures that recent frames took, on average.
    load: f64,
    /// How long there has been room for a higher rate.
    room: f64,
    /// When showing the pictures last took too long for a higher rate.
    display_late: Option<Instant>,
}

impl FramePace {
    pub fn new() -> Self {
        Self {
            refreshes: 1,
            fewest: 1,
            overhead: 0.004,
            load: USABLE,
            room: 0.0,
            display_late: None,
        }
    }

    /// Sets for how many refreshes each picture should stay at least. Starts over with that rate if
    /// it is a new one.
    pub fn set_fewest_refreshes(&mut self, fewest: u32) {
        if fewest != self.fewest {
            self.fewest = fewest;
            self.display_late = None;
            self.change_rate(fewest);
        }
    }

    /// Call when a zoom starts after a pause. Nobody sees a change of the rate then, so it can rise
    /// at once if there was room.
    pub fn start_zoom(&mut self) {
        if (self.display_late).is_some_and(|since| since.elapsed() > TRUST_DISPLAY_FOR) {
            self.display_late = None;
        }
        if self.room > 0.0 && self.display_late.is_none() {
            self.change_rate(self.refreshes - 1);
        }
    }

    fn change_rate(&mut self, refreshes: u32) {
        self.refreshes = refreshes;
        self.load = USABLE;
        self.room = 0.0;
    }

    /// Call when the interface misses many refreshes, because showing the pictures takes too long.
    pub fn display_is_late(&mut self, refresh: f64) {
        self.display_late = Some(Instant::now());
        if f64::from(self.refreshes + 1) * refresh <= LONGEST_INTERVAL {
            self.change_rate(self.refreshes + 1);
        }
    }

    /// Call when the size of the pictures changes, because small ones are faster to show.
    pub fn forget_display(&mut self) {
        self.display_late = None;
    }

    /// For how many refreshes of the display each picture should stay.
    pub fn refreshes(&self) -> u32 {
        self.refreshes
    }

    /// The time from the start of a frame in which the next step of a zoom should arrive.
    pub fn next_step_within(&self, refresh: f64) -> Duration {
        Duration::from_secs_f64((f64::from(self.refreshes) + 0.5) * refresh)
    }

    /// How long the next frame may calculate lines.
    pub fn budget(&self, refresh: f64) -> Duration {
        let time = f64::from(self.refreshes) * refresh * USABLE - self.overhead;
        Duration::from_secs_f64(time.clamp(MIN_BUDGET, MAX_BUDGET))
    }

    /// Learns from a frame that took `total`. An `unfinished` one used all of its `budget`.
    pub fn record(&mut self, refresh: f64, total: f64, budget: f64, unfinished: bool) {
        // After a change to a slower display, as many refreshes would take too long.
        let most = ((LONGEST_INTERVAL / refresh) as u32).max(self.fewest);
        if self.refreshes > most {
            self.change_rate(most);
        }
        // A finished frame may have used less than its budget, so its overhead is at least this.
        let overhead = (total - budget).max(0.0);
        if unfinished || overhead > self.overhead {
            self.overhead += (overhead - self.overhead) * 0.15;
        }
        let interval = f64::from(self.refreshes) * refresh;
        // The average ignores short bursts of late frames. One very slow frame counts as a late one.
        self.load += ((total / interval).min(1.5) - self.load) * 0.05;
        if self.load > 1.0 {
            if interval + refresh <= LONGEST_INTERVAL {
                self.change_rate(self.refreshes + 1);
            }
            return;
        }
        let needed = if unfinished {
            self.overhead + MIN_BUDGET
        } else {
            total
        };
        if self.refreshes > self.fewest
            && self.display_late.is_none()
            && needed < (interval - refresh) * USABLE
        {
            self.room += interval;
            if self.room >= ROOM_FOR {
                self.change_rate(self.refreshes - 1);
            }
        } else {
            // A single slow frame doesn't prove that there is no room.
            self.room = (self.room - 1.0).max(0.0);
        }
    }
}

/// Tells when a zoom should take its next step, and how much time that step covers.
pub(super) struct StepClock {
    recent: [f64; 31],
    next: usize,
    refresh: f64,
    ticks: u32,
    waited: f64,
    /// Time that earlier steps left out.
    behind: f64,
    /// Whether the view moves. Only then does it matter how evenly pictures follow each other.
    moving: bool,
    /// Whether anything goes on by itself, so that steps have to cover all the time.
    running: bool,
    /// For how many refreshes each picture of a zoom should stay.
    stay: u32,
    /// For how many refreshes the current picture has stayed.
    shown_for: u32,
    /// The share of recent times that the interface took longer than a picture should stay.
    missed: f64,
}

impl StepClock {
    const USUAL_REFRESH: f64 = 1.0 / 60.0;
    /// The share of lost time that each step makes up for. Making up for all of it at once after a
    /// late picture would let the zoom surge forward.
    const CATCH_UP: f64 = 0.2;
    /// The most time to make up for.
    const LONGEST_BEHIND: f64 = 0.2;
    /// The share of missed refreshes that is too much for an even zoom.
    const TOO_MANY_MISSED: f64 = 0.25;

    pub fn new() -> Self {
        Self {
            recent: [Self::USUAL_REFRESH; 31],
            next: 0,
            refresh: Self::USUAL_REFRESH,
            ticks: 0,
            waited: 0.0,
            behind: 0.0,
            moving: false,
            running: false,
            stay: 1,
            shown_for: 0,
            missed: 0.0,
        }
    }

    /// Call each time the interface draws, `dt` after the last time.
    pub fn tick(&mut self, dt: f64) {
        // Longer pauses mean that nothing moved, not that the display is slow.
        if (0.002..0.05).contains(&dt) {
            self.recent[self.next] = dt;
            self.next = (self.next + 1) % self.recent.len();
            let mut sorted = self.recent;
            sorted.sort_unstable_by(f64::total_cmp);
            self.refresh = sorted[sorted.len() / 2].min(Self::USUAL_REFRESH);
        }
        // The display is more regular than the moments when the interface gets to draw.
        let refreshes = (dt / self.refresh).round();
        let even = refreshes * self.refresh;
        self.waited += if refreshes >= 1.0 && (dt - even).abs() < 0.35 * self.refresh {
            even
        } else {
            dt
        };
        let refreshes = refreshes.max(1.0) as u32;
        self.ticks = self.ticks.saturating_add(refreshes);
        self.shown_for = self.shown_for.saturating_add(refreshes);
        self.missed = if self.moving {
            // A miss while a picture stays anyway does no harm.
            self.missed + (f64::from(refreshes > self.stay) - self.missed) * 0.05
        } else {
            0.0
        };
    }

    /// Sets for how many refreshes each picture of a zoom should stay.
    pub fn set_stay(&mut self, refreshes: u32) {
        self.stay = refreshes;
    }

    /// Whether a new picture may appear now. During a zoom, one that is ready early waits until the
    /// last one has stayed long enough.
    pub fn may_show(&self) -> bool {
        !self.moving || self.shown_for >= self.stay
    }

    /// Call when a new picture appears.
    pub fn shown(&mut self) {
        self.shown_for = 0;
    }

    /// Whether the interface often takes longer than a picture of a zoom should stay. Counts anew
    /// after that.
    pub fn take_display_late(&mut self) -> bool {
        let late = self.missed > Self::TOO_MANY_MISSED;
        if late {
            self.missed = 0.0;
        }
        late
    }

    /// The time between two refreshes of the display.
    pub fn refresh(&self) -> Duration {
        Duration::from_secs_f64(self.refresh)
    }

    /// How much time the next step covers, or `None` if the picture should stay longer than now.
    pub fn step_time(&self, refreshes: u32) -> Option<f64> {
        // Nobody notices whether colors change evenly, so they don't wait for a slow zoom's rate.
        let refreshes = if self.moving { refreshes } else { 1 };
        (self.ticks >= refreshes).then(|| {
            if self.running {
                let due = self.behind + self.waited;
                let usual = f64::from(refreshes) * self.refresh;
                due.min(usual + (due - usual).max(0.0) * Self::CATCH_UP)
            } else {
                // The time before something starts isn't part of it.
                self.waited.min(Self::USUAL_REFRESH)
            }
        })
    }

    /// Call after a step that covered `time`, with whether the view `moved` and whether effects
    /// such as color cycling run.
    pub fn stepped(&mut self, moved: bool, effects: bool, time: f64) {
        self.behind = if (moved || effects) && self.running {
            (self.behind + self.waited - time).clamp(0.0, Self::LONGEST_BEHIND)
        } else {
            0.0
        };
        self.ticks = 0;
        self.waited = 0.0;
        self.moving = moved;
        self.running = moved || effects;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const REFRESH: f64 = 1.0 / 60.0;

    /// Draws `frames` frames that need `overhead` and use up their budget.
    fn unfinished(pace: &mut FramePace, frames: usize, overhead: f64) {
        for _ in 0..frames {
            let budget = pace.budget(REFRESH).as_secs_f64();
            pace.record(REFRESH, budget + overhead, budget, true);
        }
    }

    #[test]
    fn heavy_frames_are_made_to_fit_the_display() {
        let mut pace = FramePace::new();
        unfinished(&mut pace, 100, 0.005);
        assert_eq!(pace.refreshes(), 1);
        let total = pace.budget(REFRESH).as_secs_f64() + 0.005;
        assert!((0.75..0.85).contains(&(total / REFRESH)), "{total}");
    }

    #[test]
    fn finished_frames_that_take_too_long_get_less_time() {
        let mut pace = FramePace::new();
        let mut total = 0.0;
        for _ in 0..100 {
            // The lines would take 9 ms, but the frame stops when its time is up.
            let budget = pace.budget(REFRESH).as_secs_f64();
            total = 0.0068 + budget.min(0.009);
            pace.record(REFRESH, total, budget, budget < 0.009);
        }
        assert_eq!(pace.refreshes(), 1);
        assert!(total < REFRESH * 0.85, "{total}");
    }

    #[test]
    fn frames_that_are_hardly_late_keep_the_rate_unless_they_add_up() {
        let mut pace = FramePace::new();
        for frame in 0..600 {
            let total = match frame % 40 {
                0 => 0.024,
                1..=8 => 0.0172,
                _ => 0.0155,
            };
            pace.record(REFRESH, total, 0.005, true);
        }
        assert_eq!(pace.refreshes(), 1);
        for _ in 0..120 {
            pace.record(REFRESH, 0.0175, 0.005, true);
        }
        assert_eq!(pace.refreshes(), 2);
    }

    #[test]
    fn a_lower_rate_is_kept_until_there_is_room() {
        let mut pace = FramePace::new();
        unfinished(&mut pace, 5, 0.014);
        assert_eq!(pace.refreshes(), 1, "a few slow frames change nothing");
        unfinished(&mut pace, 20, 0.014);
        assert_eq!(pace.refreshes(), 2);

        // Frames around the limit don't bring the higher rate back.
        for frame in 0..300 {
            let total = if frame % 2 == 0 { 0.012 } else { 0.016 };
            pace.record(REFRESH, total, 0.02, false);
        }
        assert_eq!(pace.refreshes(), 2);

        for _ in 0..60 {
            pace.record(REFRESH, 0.005, 0.02, false);
        }
        assert_eq!(pace.refreshes(), 2, "2 s are too short");
        for _ in 0..35 {
            pace.record(REFRESH, 0.005, 0.02, false);
        }
        assert_eq!(pace.refreshes(), 1);
    }

    #[test]
    fn a_new_zoom_starts_at_the_rate_that_there_is_room_for() {
        let mut pace = FramePace::new();
        unfinished(&mut pace, 30, 0.014);
        assert_eq!(pace.refreshes(), 2);
        pace.start_zoom();
        assert_eq!(pace.refreshes(), 2, "nothing got faster");
        for _ in 0..40 {
            pace.record(REFRESH, 0.005, 0.02, false);
        }
        assert_eq!(pace.refreshes(), 2, "the rate changed during a zoom");
        pace.start_zoom();
        assert_eq!(pace.refreshes(), 1);
    }

    #[test]
    fn the_rate_never_rises_above_the_chosen_one() {
        let mut pace = FramePace::new();
        pace.set_fewest_refreshes(2);
        for _ in 0..300 {
            pace.set_fewest_refreshes(2);
            pace.record(REFRESH, 0.005, 0.02, false);
            pace.start_zoom();
            assert_eq!(pace.refreshes(), 2);
        }
        // It still falls in places that are too hard, and returns to the chosen rate.
        unfinished(&mut pace, 100, 0.030);
        assert_eq!(pace.refreshes(), 3);
        for _ in 0..300 {
            pace.record(REFRESH, 0.005, 0.02, false);
        }
        assert_eq!(pace.refreshes(), 2);

        pace.set_fewest_refreshes(4);
        unfinished(&mut pace, 100, 0.080);
        assert_eq!(pace.refreshes(), 4);
        pace.set_fewest_refreshes(1);
        assert_eq!(pace.refreshes(), 1, "a new choice takes effect at once");
    }

    #[test]
    fn a_display_that_is_late_lowers_the_rate_for_a_while() {
        let mut pace = FramePace::new();
        pace.display_is_late(REFRESH);
        assert_eq!(pace.refreshes(), 2);
        let fast_frames = |pace: &mut FramePace| {
            for _ in 0..200 {
                pace.record(REFRESH, 0.005, 0.02, false);
            }
            pace.start_zoom();
            pace.refreshes()
        };
        assert_eq!(
            fast_frames(&mut pace),
            2,
            "fast frames don't help the display"
        );
        pace.forget_display();
        assert_eq!(fast_frames(&mut pace), 1);
    }

    #[test]
    fn only_many_missed_refreshes_make_the_display_late() {
        let late_after = |every: usize, stay: u32| {
            let mut clock = StepClock::new();
            clock.set_stay(stay);
            clock.stepped(true, false, REFRESH);
            (1..300).find(|tick| {
                clock.tick(if tick % every == 0 { 2.0 } else { 1.0 } * REFRESH);
                clock.take_display_late()
            })
        };
        assert_eq!(late_after(10, 1), None);
        assert!(late_after(2, 1).is_some_and(|ticks| ticks < 40));
        assert_eq!(late_after(1, 2), None, "the pictures are still on time");
    }

    #[test]
    fn a_picture_that_is_ready_early_waits_for_its_turn() {
        let mut clock = StepClock::new();
        clock.set_stay(2);
        assert!(clock.may_show(), "nothing waits at rest");
        clock.stepped(true, false, REFRESH);
        clock.shown();
        clock.tick(REFRESH);
        assert!(!clock.may_show());
        clock.tick(REFRESH);
        assert!(clock.may_show());
        clock.shown();
        // A missed refresh counts as well, also for the next step.
        clock.stepped(true, false, REFRESH);
        clock.tick(2.0 * REFRESH);
        assert!(clock.may_show());
        assert!(clock.step_time(2).is_some());
    }

    #[test]
    fn a_late_picture_does_not_make_the_zoom_surge() {
        let mut clock = StepClock::new();
        let mut step = |waited: u32| {
            for _ in 0..waited {
                clock.tick(REFRESH);
            }
            let time = clock.step_time(1).unwrap();
            clock.stepped(true, false, time);
            time / REFRESH
        };
        assert!((0..5).all(|_| (step(1) - 1.0).abs() < 1e-6));
        // One picture stays for three refreshes. The next steps make up for it bit by bit.
        let steps: Vec<f64> = std::iter::once(3).chain([1; 40]).map(&mut step).collect();
        assert!(steps.iter().all(|step| *step < 1.5), "{steps:?}");
        assert!((steps.iter().sum::<f64>() - 43.0).abs() < 0.01, "{steps:?}");
        // If every picture takes that long, the zoom still gets its full speed.
        let last = (0..60).map(|_| step(3)).last().unwrap();
        assert!((last - 3.0).abs() < 0.01, "{last}");
    }

    #[test]
    fn a_step_covers_the_time_since_the_last_one() {
        let mut clock = StepClock::new();
        clock.tick(0.1);
        let first = clock.step_time(1).unwrap();
        assert!(
            (first - REFRESH).abs() < 1e-9,
            "the pause before doesn't count"
        );
        clock.stepped(true, false, first);
        clock.tick(REFRESH * 1.1);
        assert_eq!(clock.step_time(2), None);
        clock.tick(REFRESH * 0.9);
        assert!((clock.step_time(2).unwrap() - 2.0 * REFRESH).abs() < 1e-9);
    }

    #[test]
    fn colors_cycle_at_full_speed_after_a_slow_zoom() {
        for refreshes in 1..=3 {
            let mut clock = StepClock::new();
            clock.set_stay(refreshes);
            let mut covered = 0.0;
            for tick in 0..300 {
                clock.tick(REFRESH);
                assert!(clock.may_show());
                // The render thread is busy every third time.
                if let Some(time) = clock.step_time(refreshes).filter(|_| tick % 3 != 0) {
                    clock.stepped(false, true, time);
                    covered += time;
                }
            }
            let speed = covered / (300.0 * REFRESH);
            assert!((speed - 1.0).abs() < 0.02, "{refreshes} refreshes: {speed}");
        }
    }

    #[test]
    fn a_slower_display_does_not_keep_pictures_for_too_long() {
        let mut pace = FramePace::new();
        let fast = 1.0 / 240.0;
        for _ in 0..2_000 {
            let budget = pace.budget(fast).as_secs_f64();
            pace.record(fast, budget + 0.060, budget, true);
        }
        assert_eq!(pace.refreshes(), 12);
        pace.record(REFRESH, 0.040, 0.02, true);
        assert_eq!(pace.refreshes(), 3);
        // Somebody may choose a rate that is lower still.
        pace.set_fewest_refreshes(4);
        pace.record(REFRESH, 0.040, 0.02, true);
        assert_eq!(pace.refreshes(), 4);
    }

    #[test]
    fn the_clock_finds_the_rate_of_the_display() {
        let mut clock = StepClock::new();
        for tick in 0..40 {
            clock.tick(if tick % 10 == 0 { 0.03 } else { 1.0 / 144.0 });
        }
        assert!((clock.refresh().as_secs_f64() - 1.0 / 144.0).abs() < 1e-6);
    }
}
