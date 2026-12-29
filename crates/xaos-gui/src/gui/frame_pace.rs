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

use std::time::Duration;

/// Share of the time between pictures that a frame may use, so that small delays don't matter.
const USABLE: f64 = 0.8;
/// A frame needs at least this much time for its lines, or the picture gets too coarse.
const MIN_BUDGET: f64 = 0.006;
/// More detail than this gives isn't worth a longer wait.
const MAX_BUDGET: f64 = 0.020;
/// The lowest rate to settle for. Beyond that, waiting longer doesn't make it look steadier.
const LONGEST_INTERVAL: f64 = 0.051;
/// How long there must be room for a higher rate before going back to it.
const ROOM_FOR: f64 = 1.0;

/// Decides for how many refreshes each picture stays, and how long a frame may calculate.
/// All times are in seconds.
pub(super) struct FramePace {
    refreshes: u32,
    /// What a frame needs besides the time for its lines, on average.
    overhead: f64,
    /// Share of recent frames that took too long.
    late: f64,
    /// How long there has been room for a higher rate.
    room: f64,
}

impl FramePace {
    pub fn new() -> Self {
        Self {
            refreshes: 1,
            overhead: 0.004,
            late: 0.0,
            room: 0.0,
        }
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
        if unfinished {
            self.overhead += ((total - budget).max(0.0) - self.overhead) * 0.15;
        }
        let interval = f64::from(self.refreshes) * refresh;
        self.late += (f64::from(u8::from(total > interval)) - self.late) * 0.1;
        if self.late > 0.3 {
            self.late = 0.0;
            self.room = 0.0;
            if interval + refresh <= LONGEST_INTERVAL {
                self.refreshes += 1;
            }
            return;
        }
        let needed = if unfinished {
            self.overhead + MIN_BUDGET
        } else {
            total
        };
        if self.refreshes > 1 && needed < (interval - refresh) * USABLE {
            self.room += interval;
            if self.room >= ROOM_FOR {
                self.refreshes -= 1;
                self.late = 0.0;
                self.room = 0.0;
            }
        } else {
            // A single slow frame doesn't prove that there is no room.
            self.room = (self.room - 0.25).max(0.0);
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
    moving: bool,
}

impl StepClock {
    const USUAL_REFRESH: f64 = 1.0 / 60.0;

    pub fn new() -> Self {
        Self {
            recent: [Self::USUAL_REFRESH; 31],
            next: 0,
            refresh: Self::USUAL_REFRESH,
            ticks: 0,
            waited: 0.0,
            moving: false,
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
        self.ticks = self.ticks.saturating_add(1);
    }

    /// The time between two refreshes of the display.
    pub fn refresh(&self) -> Duration {
        Duration::from_secs_f64(self.refresh)
    }

    /// How much time the next step covers, or `None` if the picture should stay longer than now.
    pub fn step_time(&self, refreshes: u32) -> Option<f64> {
        (self.ticks >= refreshes).then(|| {
            if self.moving {
                self.waited
            } else {
                // The time before a zoom begins isn't part of it.
                self.waited.min(Self::USUAL_REFRESH)
            }
        })
    }

    /// Call after a step, with whether the view `moved`.
    pub fn stepped(&mut self, moved: bool) {
        self.ticks = 0;
        self.waited = 0.0;
        self.moving = moved;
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
    fn a_lower_rate_is_kept_until_there_is_room() {
        let mut pace = FramePace::new();
        unfinished(&mut pace, 3, 0.014);
        assert_eq!(pace.refreshes(), 1, "a few slow frames change nothing");
        unfinished(&mut pace, 20, 0.014);
        assert_eq!(pace.refreshes(), 2);

        // Frames around the limit don't bring the higher rate back.
        for frame in 0..300 {
            let total = if frame % 2 == 0 { 0.012 } else { 0.016 };
            pace.record(REFRESH, total, 0.02, false);
        }
        assert_eq!(pace.refreshes(), 2);

        for _ in 0..20 {
            pace.record(REFRESH, 0.005, 0.02, false);
        }
        assert_eq!(pace.refreshes(), 2, "0.7 s are too short");
        for _ in 0..15 {
            pace.record(REFRESH, 0.005, 0.02, false);
        }
        assert_eq!(pace.refreshes(), 1);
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
        clock.stepped(true);
        clock.tick(REFRESH * 1.1);
        assert_eq!(clock.step_time(2), None);
        clock.tick(REFRESH * 0.9);
        assert!((clock.step_time(2).unwrap() - 2.0 * REFRESH).abs() < 1e-9);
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
