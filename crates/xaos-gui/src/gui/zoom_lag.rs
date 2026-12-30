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

//! Measures what a zoom feels like: how long it waits for a new picture, and how coarse unfinished
//! pictures are. Run it with `./dev bench zoom`.

use std::sync::Arc;
use std::thread::sleep;
use std::time::{Duration, Instant};

use xaos_core::bigfixed::BigFixed;
use xaos_core::fractal::FractalSpec;
use xaos_core::nav::session::{SessionController, SessionState};
use xaos_core::palette::TrueColorPalette;
use xaos_core::viewport::Viewport;
use xaos_core::zoom::ZoomEngine;

use super::frame_pace::StepClock;
use super::render_thread::{clock_probe, RenderRequest, RenderWorker};

const SIZE: (usize, usize) = (2560, 1600);
const TICK: Duration = Duration::from_micros(16_667);

struct Studio {
    session: SessionController,
    worker: RenderWorker,
    submitted: u64,
    shown: u64,
    unfinished: bool,
    frame_times: Vec<f64>,
}

impl Studio {
    fn open(state: SessionState) -> Self {
        let mut studio = Self {
            session: SessionController::with_state(state),
            worker: RenderWorker::spawn(SIZE.0, SIZE.1, Arc::new(|| {})),
            submitted: 0,
            shown: 0,
            unfinished: true,
            frame_times: Vec::new(),
        };
        studio.submit(false, true);
        studio
    }

    fn submit(&mut self, interactive: bool, invalidate: bool) {
        self.submitted += 1;
        self.session.take_dirty_flags();
        let state = self.session.state();
        self.worker.submit(RenderRequest {
            generation: self.submitted,
            width: SIZE.0,
            height: SIZE.1,
            viewport: state.viewport.clone(),
            formula: state.formula.clone(),
            mode: state.mode.clone(),
            plane: state.plane,
            z0_offset: state.z0_offset,
            calculation: state.calculation,
            palette_version: 1,
            palette: TrueColorPalette::xaos_default(),
            coloring: state.palette.coloring,
            smooth_coloring: state.palette.smooth_coloring,
            palette_phase: 0.0,
            filters: state.filters,
            invalidate,
            iter_biased_down: false,
            iter_limit_changed: false,
            interactive,
            autopilot_enabled: false,
        });
    }

    /// Returns whether a picture of a newer view arrived.
    fn receive(&mut self) -> bool {
        let Some(frame) = self.worker.take_latest_frame() else {
            return false;
        };
        let newer = !frame.interrupted && frame.generation > self.shown;
        if newer {
            self.shown = frame.generation;
            self.frame_times.push(frame.frame_ms);
        }
        self.unfinished = frame.has_pending_work || frame.interrupted;
        self.session.record_frame_stats(frame.stats, frame.frame_ms);
        self.worker.recycle_rgba(frame.rgba);
        newer
    }

    fn wait_until_finished(&mut self) -> f64 {
        let start = Instant::now();
        loop {
            assert!(start.elapsed() < Duration::from_secs(30), "never finished");
            self.receive();
            if self.shown == self.submitted && !self.unfinished {
                break;
            }
            sleep(Duration::from_millis(1));
        }
        start.elapsed().as_secs_f64() * 1000.0
    }

    /// Scrolls for `held` ticks, pauses for `idle` ticks and so on. Returns the longest time in ms
    /// that a scroll step waited for a newer picture.
    fn scroll(&mut self, ticks: usize, held: usize, idle: usize, factor: f64) -> f64 {
        let center = (SIZE.0 as f64 / 2.0, SIZE.1 as f64 / 2.0);
        let mut waiting_since: Option<Instant> = None;
        let mut longest = Duration::ZERO;
        for tick in 0..ticks {
            let start = Instant::now();
            if self.receive() {
                if let Some(since) = waiting_since.take() {
                    longest = longest.max(since.elapsed());
                }
            }
            if tick % (held + idle) < held {
                self.session.zoom_scroll(center, SIZE.0, SIZE.1, factor);
                self.submit(true, false);
                waiting_since.get_or_insert(start);
            }
            sleep(TICK.saturating_sub(start.elapsed()));
        }
        if let Some(since) = waiting_since {
            longest = longest.max(since.elapsed());
        }
        longest.as_secs_f64() * 1000.0
    }

    /// Zooms with a held button for `ticks` refreshes, as the GUI does. Returns how often per
    /// second a picture stayed longer or shorter than the one before, and the speed of the zoom
    /// compared with what it should be.
    fn hold(&mut self, zoom_in: bool, ticks: u32) -> (f64, f64) {
        let mut clock = StepClock::new();
        let mut ideal = SessionController::with_state(self.session.state().clone());
        let first_span = self.session.viewport().span_x;
        let (mut last_shown, mut last_gap, mut changes) = (None, 0, 0);
        let start = Instant::now();
        for tick in 0..ticks {
            sleep((TICK * tick).saturating_sub(start.elapsed()));
            clock.tick(TICK.as_secs_f64());
            if clock.may_show() && self.receive() {
                clock.shown();
                if let Some(last) = last_shown.replace(tick) {
                    changes += u32::from(last_gap != 0 && last_gap != tick - last);
                    last_gap = tick - last;
                }
            }
            let step = |session: &mut SessionController, time| {
                session
                    .step_frame(zoom_in, !zoom_in, None, SIZE.0, SIZE.1, time)
                    .moved
            };
            step(&mut ideal, TICK.as_secs_f64());
            let refreshes = self.worker.sync_to_display(clock.refresh(), false);
            clock.set_stay(refreshes);
            let time = clock.step_time(refreshes);
            if let Some(time) = time.filter(|_| self.submitted - self.shown < 2) {
                let moved = step(&mut self.session, time);
                clock.stepped(moved, false, time);
                if moved {
                    self.submit(true, false);
                }
            }
        }
        let zoomed = |session: &SessionController| (session.viewport().span_x / first_span).ln();
        (
            f64::from(changes) / (TICK * ticks).as_secs_f64(),
            zoomed(&self.session) / zoomed(&ideal),
        )
    }
}

fn view_of(x: &str, y: &str, span: f64) -> SessionState {
    let limbs = BigFixed::required_frac_limbs(1e-90);
    let parse = |digits| BigFixed::from_decimal_str(digits, limbs).unwrap();
    SessionState {
        viewport: Viewport::at_high_precision(parse(x), parse(y), span),
        ..SessionState::default()
    }
}

fn deep_view(span: f64) -> SessionState {
    let limbs = BigFixed::required_frac_limbs(1e-30);
    let parse = |digits| BigFixed::from_decimal_str(digits, limbs).unwrap();
    SessionState {
        viewport: Viewport::at_high_precision(
            parse("-0.6621139213014425546826073"),
            parse("-0.3493092222267224621657082"),
            span,
        ),
        ..SessionState::default()
    }
}

/// The average width of the blocks that share a coordinate, near the middle and overall.
fn block_sizes(coords: &[f64]) -> (f64, f64) {
    let average = |part: &[f64]| {
        let blocks = 1 + part.windows(2).filter(|pair| pair[0] != pair[1]).count();
        part.len() as f64 / blocks as f64
    };
    let middle = coords.len() / 2;
    (average(&coords[middle - 40..middle + 40]), average(coords))
}

#[test]
#[ignore = "benchmark"]
fn zoom_lag() {
    let factor = 0.9985_f64.powi(12);
    let mut first = 0.0_f64;
    for delay in [50, 200, 500] {
        let mut studio = Studio::open(deep_view(3.06667e-17));
        sleep(Duration::from_millis(delay));
        first = first.max(studio.scroll(180, 180, 0, factor));
    }
    println!("Zoom into an unfinished first picture: {first:.0} ms longest wait");

    // The inside of the set takes long without cycle detection, but it is easy to trace.
    let mut solid = SessionState::default();
    solid.calculation.force_perturbation = true;
    solid.calculation.manual_max_iterations = Some(20_000);
    for (name, state) in [
        ("First picture", SessionState::default()),
        ("First deep picture", deep_view(3.06667e-17)),
        ("First picture, solid and slow", solid),
    ] {
        let mut studio = Studio::open(state);
        let start = Instant::now();
        while studio.shown == 0 {
            studio.receive();
            sleep(Duration::from_millis(1));
        }
        let appeared = start.elapsed().as_secs_f64() * 1000.0;
        println!("{name}, appears after: {appeared:.0} ms");
        if studio.unfinished {
            studio.wait_until_finished();
        }
        let finished = start.elapsed().as_secs_f64() * 1000.0;
        println!("{name}, sharp after: {finished:.0} ms");
    }

    for (name, span, idle, factor) in [
        ("Scroll in, short pauses", 3e-14, 8, factor),
        ("Scroll in, long pauses", 3e-15, 30, factor),
        ("Scroll out", 3.06667e-17, 20, 1.0 / factor),
    ] {
        let mut studio = Studio::open(deep_view(span));
        studio.wait_until_finished();
        let longest = studio.scroll(300, 12, idle, factor);
        let settled = studio.wait_until_finished();
        println!("{name}: {longest:.0} ms longest wait");
        println!("{name}, sharp after: {settled:.0} ms");
    }

    let filigree = (
        "-0.0376380952489031763603308566215392900132608750833367938511934605999003079528969194904",
        "-0.6489088132197185054163580236910440133564119016273034845263865160132773784357812367042",
    );
    let chaotic = ("-0.302798506076897", "0.6220923188388028");
    for (name, (x, y), span, zoom_in) in [
        ("Hold out, extremely deep", filigree, 1e-84, false),
        ("Hold out, chaotic", chaotic, 7.6e-5, false),
        ("Hold in, deep", filigree, 1e-40, true),
    ] {
        let mut studio = Studio::open(view_of(x, y, span));
        studio.wait_until_finished();
        let (changes, speed) = studio.hold(zoom_in, 300);
        println!("{name}: {changes:.1} changes of the frame rate per second");
        println!("{name}: {:.0}% of the full speed", speed * 100.0);
    }

    let (width, height) = (1600, 1000);
    let spec = FractalSpec {
        max_iterations: 2000,
        ..FractalSpec::default()
    };
    let mut view = Viewport::mandelbrot_default();
    let target = |digits| BigFixed::from_decimal_str(digits, 4).unwrap();
    let (x, y) = (target("-0.7436438870371587"), target("0.13182590420531197"));
    for _ in 0..60 {
        view.zoom_toward_target(&x, &y, 0.95);
    }
    let mut engine = ZoomEngine::with_spec(width, height, spec, TrueColorPalette::xaos_default());
    engine.render_frame(view.complex_rect(width, height), None);
    let mut sums = [0.0; 4];
    for _ in 0..60 {
        view.zoom_toward_target(&x, &y, 0.976);
        engine.render_frame(
            view.complex_rect(width, height),
            Some(Duration::from_millis(1)),
        );
        let (columns, rows) = (
            block_sizes(&engine.x_plan().coords),
            block_sizes(&engine.y_plan().coords),
        );
        for (sum, size) in sums.iter_mut().zip([columns.0, rows.0, columns.1, rows.1]) {
            *sum += size / 60.0;
        }
    }
    for (name, size) in [
        ("Block width near the cursor", sums[0]),
        ("Block height near the cursor", sums[1]),
        ("Block width", sums[2]),
        ("Block height", sums[3]),
    ] {
        println!("{name}: {size:.2} px");
    }
}

/// Compares a render thread that sleeps between the frames of a zoom with one that stays awake.
#[test]
#[ignore = "benchmark"]
fn zoom_clock() {
    let percentile = |values: &mut Vec<f64>, percent: usize| {
        values.sort_unstable_by(f64::total_cmp);
        values[values.len() * percent / 100]
    };
    println!(
        "{} on {}, {} threads",
        std::env::consts::OS,
        std::env::consts::ARCH,
        std::thread::available_parallelism().map_or(1, |n| n.get())
    );
    for _ in 0..3 {
        for (name, awake) in [("Sleeps", false), ("Stays awake", true)] {
            *clock_probe::STAYS_AWAKE.lock().unwrap() = Some(awake);
            let view = view_of("-0.7436438870371587", "0.13182590420531197", 2.5);
            let mut studio = Studio::open(view);
            studio.wait_until_finished();
            sleep(Duration::from_millis(500));
            studio.frame_times.clear();
            clock_probe::CLOCKS.lock().unwrap().clear();
            let (changes, _) = studio.hold(true, 360);
            let mut clocks = std::mem::take(&mut *clock_probe::CLOCKS.lock().unwrap());
            println!(
                "{name}: {:.1} ms per frame, clock mostly {:.1}-{:.1} GHz, \
                 {changes:.1} changes of the frame rate per second",
                percentile(&mut studio.frame_times, 50),
                percentile(&mut clocks, 10),
                percentile(&mut clocks, 90),
            );
        }
    }
    *clock_probe::STAYS_AWAKE.lock().unwrap() = None;
}
