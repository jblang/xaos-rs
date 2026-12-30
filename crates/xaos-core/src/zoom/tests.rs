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

use super::dp::*;
use super::transfer::*;
use super::*;
use crate::fractal::{FormulaId, FractalSpec, MandelbrotEvaluator};
use crate::palette::InColorMode;
use crate::viewport::Viewport;

fn brute_force_optimal_cost(old_coords: &[f64], new_begin: f64, new_end: f64) -> u64 {
    let size = old_coords.len();
    let span = new_end - new_begin;
    let to_fixed = (size as f64) * (FIXED_POINT_SCALE as f64) / span;
    let mut old_fixed = vec![0i32; size];
    for k in (0..size).rev() {
        let mut v = ((old_coords[k] - new_begin) * to_fixed) as i32;
        if k + 1 < size && v > old_fixed[k + 1] {
            v = old_fixed[k + 1];
        }
        old_fixed[k] = v;
    }

    let mut dp = vec![vec![u64::MAX / 4; size + 1]; size + 1];
    dp[0].fill(0);
    for i in 0..size {
        let target = (i as i32) * FIXED_POINT_SCALE;
        let lower = (target - MAX_REUSE_FIXED).max(-FIXED_POINT_SCALE);
        let upper = target + MAX_REUSE_FIXED;
        for p_lim in 0..=size {
            let mut best = dp[i][p_lim] + FRESH_CALC_COST as u64;
            for p in 0..p_lim {
                let cost = if old_fixed[p] > lower && old_fixed[p] < upper {
                    let diff = (old_fixed[p] - target) as i64;
                    dp[i][p] + (diff * diff) as u64
                } else {
                    u64::MAX / 4
                };
                if cost < best {
                    best = cost;
                }
            }
            if p_lim > 0 && dp[i + 1][p_lim - 1] < best {
                best = dp[i + 1][p_lim - 1];
            }
            dp[i + 1][p_lim] = best;
        }
    }
    dp[size][size]
}

fn plan_cost(old_coords: &[f64], plan: &AxisPlan, new_begin: f64, new_end: f64) -> u64 {
    let size = old_coords.len();
    let span = new_end - new_begin;
    let to_fixed = (size as f64) * (FIXED_POINT_SCALE as f64) / span;
    let mut old_fixed = vec![0i32; size];
    for k in (0..size).rev() {
        let mut v = ((old_coords[k] - new_begin) * to_fixed) as i32;
        if k + 1 < size && v > old_fixed[k + 1] {
            v = old_fixed[k + 1];
        }
        old_fixed[k] = v;
    }
    let mut total = 0u64;
    let mut prev_src: Option<usize> = None;
    for i in 0..size {
        if plan.needs_calc[i] {
            total += FRESH_CALC_COST as u64;
        } else {
            let src = plan.source_index[i];
            if let Some(ps) = prev_src {
                assert!(src > ps, "doubling/reordering: src {src} after {ps}");
            }
            prev_src = Some(src);
            let target = (i as i32) * FIXED_POINT_SCALE;
            let diff = (old_fixed[src] - target) as i64;
            total += (diff * diff) as u64;
        }
    }
    total
}

fn mandelbrot(
    max_iterations: u32,
    bailout_radius_sq: f64,
    use_periodicity: bool,
) -> MandelbrotConfig {
    MandelbrotConfig {
        max_iterations,
        bailout_radius_sq,
        use_periodicity,
    }
}

fn coloring(out_mode: OutColorMode, in_mode: InColorMode) -> ColoringSpec {
    ColoringSpec {
        out_mode,
        in_mode,
        ..ColoringSpec::default()
    }
}

#[test]
fn dp_node_is_8_bytes() {
    assert_eq!(core::mem::size_of::<DpNode>(), 8);
}

#[test]
fn dp_matches_brute_force_optimal() {
    let n = 32;
    let old_coords: Vec<f64> = (0..n).map(|i| i as f64 / n as f64).collect();
    let cases = [
        ("static", 0.0, 1.0),
        ("zoom_in_small", 0.03, 0.97),
        ("zoom_in_medium", 0.12, 0.88),
        ("zoom_in_fast", 0.25, 0.75),
        ("zoom_out_small", -0.04, 1.04),
        ("zoom_out_medium", -0.15, 1.15),
        ("pan_right", 0.08, 1.08),
        ("pan_left", -0.09, 0.91),
        ("off_center_zoom", 0.1, 0.65),
    ];

    let mut ws = DpWorkspace::default();
    let mut plan = AxisPlan::with_len(n);

    for (label, begin, end) in cases {
        plan_axis_approximation(&old_coords, &mut plan, begin, end, None, &mut ws);
        let got = plan_cost(&old_coords, &plan, begin, end);
        let expected = brute_force_optimal_cost(&old_coords, begin, end);
        assert_eq!(
            got, expected,
            "case '{label}': got cost {got}, expected {expected}"
        );
    }
}

#[test]
fn zero_copy_fast_path_triggers_on_static_frame() {
    let palette = TrueColorPalette::xaos_default();
    let mut engine = ZoomEngine::new(160, 120, MandelbrotConfig::default(), palette);
    let rect = Viewport::mandelbrot_default().complex_rect(160, 120);
    let first = engine.render_frame(rect.clone(), None);
    assert!(first.used_btrace);
    let second = engine.render_frame(rect, None);
    assert!(second.zero_copy);
    assert_eq!(second.pixels_evaluated, 0);
}

#[test]
fn multi_frame_zoom_preserves_monotonicity_and_uses_keyframes_on_zoom_out() {
    let palette = TrueColorPalette::xaos_default();
    let mut engine = ZoomEngine::new(160, 120, MandelbrotConfig::default(), palette);
    let mut viewport = Viewport::mandelbrot_default();

    for frame in 0..35 {
        let rect = viewport.complex_rect(engine.width(), engine.height());
        let stats = engine.render_frame(rect, None);
        assert!(!stats.incomplete);
        if frame > 0 {
            assert!(stats.reuse_percent() > 50.0, "zoom-in frame {frame}");
        }
        for w in engine.x_plan().coords.windows(2) {
            assert!(w[0] < w[1], "x monotonicity zoom-in {frame}");
        }
        for w in engine.y_plan().coords.windows(2) {
            assert!(w[0] < w[1], "y monotonicity zoom-in {frame}");
        }
        viewport.zoom_toward(-0.743643887037151, 0.13182590420533, 0.96);
    }
    assert!(
        engine.keyframe_count() >= 2,
        "expected zoom-in keyframes to be recorded"
    );

    // Smooth zoom-out stays on frame-to-frame DP without thrashing keyframes.
    for frame in 0..35 {
        let rect = viewport.complex_rect(engine.width(), engine.height());
        let stats = engine.render_frame(rect.clone(), None);
        if frame > 0 {
            assert!(stats.reuse_percent() > 50.0, "zoom-out frame {frame}");
        }
        for w in engine.x_plan().coords.windows(2) {
            assert!(w[0] < w[1], "x monotonicity zoom-out {frame}");
        }
        for w in engine.y_plan().coords.windows(2) {
            assert!(w[0] < w[1], "y monotonicity zoom-out {frame}");
        }
        viewport.zoom_toward(-0.743643887037151, 0.13182590420533, 1.04);
    }

    // Large outward jump should hit the cached zoom-in keyframe!
    let mut jump_vp = Viewport::mandelbrot_default();
    jump_vp.zoom_toward(-0.743643887037151, 0.13182590420533, 0.25);
    engine.render_frame(jump_vp.complex_rect(engine.width(), engine.height()), None);
    jump_vp.zoom_toward(-0.743643887037151, 0.13182590420533, 4.0);
    let jump_stats =
        engine.render_frame(jump_vp.complex_rect(engine.width(), engine.height()), None);
    assert!(
        jump_stats.used_keyframe_cache,
        "expected keyframe hit on large outward jump"
    );
}

#[test]
fn copy_spans_match_naive_pixel_copy() {
    let width = 32;
    let height = 24;
    let prev: Vec<FractalSample> = (0..(width * height) as u32)
        .map(FractalSample::exterior_discrete)
        .collect();

    let mut x_plan = AxisPlan::with_len(width);
    for x in 0..width {
        if x % 5 == 0 {
            x_plan.needs_pixels[x] = true;
            x_plan.source_index[x] = 0;
        } else {
            x_plan.needs_pixels[x] = false;
            x_plan.source_index[x] = (x - (x / 5)).min(width - 1);
        }
    }
    x_plan.needs_pixels[10] = true;
    x_plan.needs_pixels[9] = false;
    x_plan.source_index[9] = 8;
    x_plan.needs_pixels[11] = false;
    x_plan.source_index[11] = 10;

    let mut y_plan = AxisPlan::with_len(height);
    for y in 0..height {
        if y % 4 == 0 {
            y_plan.needs_pixels[y] = true;
        } else {
            y_plan.needs_pixels[y] = false;
            y_plan.source_index[y] = y - 1;
        }
    }

    let mut spans = Vec::new();
    build_horizontal_copy_spans(&x_plan, &mut spans);

    let pool = WorkerPool::new(1);
    let mut fast = vec![FractalSample::interior(); width * height];
    copy_reused(width, &prev, &mut fast, &y_plan, &spans, &pool);

    for y in 0..height {
        if y_plan.needs_pixels[y] {
            continue;
        }
        for x in 0..width {
            if x_plan.needs_pixels[x] {
                continue;
            }
            let expected = prev[y_plan.source_index[y] * width + x_plan.source_index[x]];
            assert_eq!(fast[y * width + x], expected, "mismatch at ({x}, {y})");
        }
    }
}

#[test]
fn worker_pool_par_for_and_par_chunks_mut_are_exact() {
    let pool = WorkerPool::new(4);
    let mut data = vec![0usize; 1024];
    pool.par_chunks_mut(&mut data, 137, |chunk_idx, chunk| {
        for (i, slot) in chunk.iter_mut().enumerate() {
            *slot = chunk_idx * 137 + i + 1;
        }
    });
    for (i, &val) in data.iter().enumerate() {
        assert_eq!(val, i + 1, "par_chunks_mut mismatch at {i}");
    }

    let hits: Vec<std::sync::atomic::AtomicUsize> = (0..250)
        .map(|_| std::sync::atomic::AtomicUsize::new(0))
        .collect();
    pool.par_for(hits.len(), |idx| {
        hits[idx].fetch_add(1, std::sync::atomic::Ordering::Relaxed);
    });
    assert!(hits
        .iter()
        .all(|h| h.load(std::sync::atomic::Ordering::Relaxed) == 1));
}

#[test]
fn smooth_coloring_and_live_palette_recolor_require_zero_recomputation() {
    let width = 120;
    let height = 90;
    let config = mandelbrot(200, 256.0, false);
    let mut engine = ZoomEngine::new(width, height, config, TrueColorPalette::xaos_default());
    let rect = Viewport::mandelbrot_default().complex_rect(width, height);
    let s0 = engine.render_frame(rect.clone(), None);
    assert!(s0.pixels_evaluated > 0);
    let discrete_snapshot = engine.pixels().to_vec();

    // Toggling smooth coloring must update pixels without re-evaluating the fractal.
    engine.set_smooth_coloring(true);
    let smooth_snapshot = engine.pixels().to_vec();
    assert_ne!(discrete_snapshot, smooth_snapshot);

    // Shifting palette phase and switching palette preset recolor instantaneously.
    engine.set_palette_phase(37.5);
    let shifted_snapshot = engine.pixels().to_vec();
    assert_ne!(smooth_snapshot, shifted_snapshot);

    engine.set_palette(TrueColorPalette::electric_ice());
    let preset_snapshot = engine.pixels().to_vec();
    assert_ne!(shifted_snapshot, preset_snapshot);

    // Subsequent render on the same viewport still takes the zero-copy fast path.
    let s1 = engine.render_frame(rect, None);
    assert!(s1.zero_copy);
    assert_eq!(s1.pixels_evaluated, 0);
}

#[test]
fn adaptive_solid_guessing_follows_the_average_frame_time() {
    let (width, height) = (120, 90);
    let palette = TrueColorPalette::xaos_default();
    let mut engine = ZoomEngine::new(width, height, MandelbrotConfig::default(), palette);
    let full_range = engine.solid_guess_range();
    assert!(full_range > 1);
    let mut vp = Viewport::mandelbrot_default();
    engine.render_frame(vp.complex_rect(width, height), None);

    // Measured times would depend on the speed of the computer.
    for (average_ms, range) in [(1.0, 0), (8.0, 1), (20.0, full_range)] {
        engine.ema_frame_ms = average_ms;
        vp.zoom_toward(-0.743643887037151, 0.13182590420533, 0.96);
        let stats = engine.render_frame(vp.complex_rect(width, height), None);
        assert_eq!(stats.effective_guess_range, range, "{average_ms} ms");
        if range == 0 {
            assert_eq!(stats.pixels_solid_guessed, 0);
        }
    }
}

#[test]
fn perturbation_engine_renders_deep_zoom_1e40_and_1e160() {
    let palette = TrueColorPalette::xaos_default();
    let mut engine = ZoomEngine::new(120, 90, mandelbrot(1500, 4.0, false), palette);

    let cx_base = -0.7436438870371587;
    let cy_base = 0.13182590420531197;

    for span in [1e-40_f64, 1e-160_f64] {
        let frac = BigFixed::required_frac_limbs(span);
        let mut vp = Viewport::at_high_precision(
            BigFixed::from_f64(cx_base, frac),
            BigFixed::from_f64(cy_base, frac),
            span,
        );
        engine.invalidate();
        let s0 = engine.render_frame(vp.complex_rect(120, 90), None);
        assert!(s0.used_perturbation);
        assert!(s0.ref_orbit_len > 1);

        vp.zoom_toward_offset(0.0, 0.0, 0.97);
        let s1 = engine.render_frame(vp.complex_rect(120, 90), None);
        assert!(s1.used_perturbation);
        assert!(
            s1.reuse_percent() > 70.0,
            "span={span:e} reuse={:.1}%",
            s1.reuse_percent()
        );
    }
}

#[test]
fn interrupted_render_and_gap_fill_leave_no_dirty_slots() {
    let palette = TrueColorPalette::xaos_default();
    let mut engine = ZoomEngine::new(200, 150, MandelbrotConfig::default(), palette);
    let mut viewport = Viewport::mandelbrot_default();

    let rect0 = viewport.complex_rect(200, 150);
    engine.render_frame(rect0, None);

    viewport.zoom_toward(-0.75, 0.0, 0.8);
    let rect1 = viewport.complex_rect(200, 150);
    let stats = engine.render_frame(rect1, Some(Duration::ZERO));
    assert!(stats.incomplete);
    assert!(engine.x_plan().needs_pixels.iter().all(|&d| !d));
    assert!(engine.y_plan().needs_pixels.iter().all(|&d| !d));
    for w in engine.x_plan().coords.windows(2) {
        assert!(w[0] <= w[1]);
    }
    for w in engine.y_plan().coords.windows(2) {
        assert!(w[0] <= w[1]);
    }
}

#[test]
fn planning_reuses_only_one_of_several_lines_at_the_same_place() {
    let size = 16;
    // Lines 4 to 6 and 11 to 12 were filled in with copies of 3 and 10.
    let old: Vec<f64> = [0, 1, 2, 3, 3, 3, 3, 7, 8, 9, 10, 10, 10, 13, 14, 15]
        .map(f64::from)
        .to_vec();
    let mut plan = AxisPlan::with_len(size);
    let mut workspace = DpWorkspace::default();
    plan_axis_approximation(&old, &mut plan, 0.0, size as f64, None, &mut workspace);

    let fresh: Vec<usize> = (0..size).filter(|&i| plan.needs_calc[i]).collect();
    assert_eq!(fresh, [4, 5, 6, 11, 12]);
    for i in 0..size {
        assert_eq!(plan.coords[i], i as f64);
        if !plan.needs_calc[i] {
            assert_eq!(old[plan.source_index[i]], plan.coords[i]);
        }
    }
}

#[test]
fn a_zoom_with_interrupted_frames_settles_without_copied_lines() {
    let (width, height) = (200, 150);
    let budget = Some(Duration::ZERO);
    let config = mandelbrot(200, 4.0, false);
    let exact = MandelbrotEvaluator::new(config, 0.0);
    // The second one needs auxiliary data, which has its own scheduler.
    for out_mode in [OutColorMode::Iter, OutColorMode::Potential] {
        for factor in [0.97, 1.03] {
            let palette = TrueColorPalette::xaos_default();
            let mut engine = ZoomEngine::new(width, height, config, palette);
            engine.set_coloring(coloring(out_mode, InColorMode::Zero));
            engine.set_solid_guess_range(0);
            let mut viewport = Viewport::mandelbrot_default();
            engine.render_frame(viewport.complex_rect(width, height), None);

            let mut interrupted = 0;
            for _ in 0..20 {
                viewport.zoom_toward(-0.743643887037151, 0.13182590420533, factor);
                let stats = engine.render_frame(viewport.complex_rect(width, height), budget);
                interrupted += usize::from(stats.incomplete);
            }
            assert!(interrupted > 0);

            // The view rests. As in the GUI, the slices go on until one is complete. They need
            // some time, because a pass without any stops before its first line.
            let rect = viewport.complex_rect(width, height);
            let slice = Some(Duration::from_millis(1));
            let slices =
                (1..=width + height).find(|_| !engine.render_frame(rect.clone(), slice).incomplete);
            assert!(slices.is_some(), "the slices never finish");

            for coords in [&engine.x_plan().coords, &engine.y_plan().coords] {
                let copies = coords.windows(2).filter(|w| w[0] >= w[1]).count();
                assert_eq!(copies, 0, "zoom by {factor}");
            }
            engine.render_frame(rect.clone(), None);
            let (x0, y0) = (rect.origin_x.to_f64(), rect.origin_y.to_f64());
            for (i, sample) in engine.samples().iter().enumerate() {
                let x = x0 + engine.x_plan().coords[i % width];
                let y = y0 + engine.y_plan().coords[i / width];
                assert_eq!(sample.iter, exact.evaluate_sample(x, y, false).iter);
            }
        }
    }
}

/// Raises the limit in a view, refines it for one slice without time, and compares with the
/// complete refinement. Returns the share of the changed pixels that already look right, for the
/// top and the bottom half, and how many points were calculated in that slice and afterwards.
fn after_first_slice(x: f64, y: f64, span: f64, limits: (u32, u32)) -> ([f64; 2], [usize; 2]) {
    let (width, height) = (640, 480);
    let limbs = BigFixed::required_frac_limbs(span);
    let (x, y) = (BigFixed::from_f64(x, limbs), BigFixed::from_f64(y, limbs));
    let view = Viewport::at_high_precision(x, y, span).complex_rect(width, height);
    let palette = TrueColorPalette::xaos_default();
    let mut engine = ZoomEngine::new(width, height, mandelbrot(limits.0, 4.0, true), palette);
    engine.render_frame(view.clone(), None);
    let before = engine.samples().to_vec();

    engine.set_refine_slice(Some(Duration::ZERO));
    engine.update_max_iterations_smooth(limits.1);
    // The grid takes five batches of 4,096 points. The sixth starts the edge.
    let first = (0..6).map(|_| engine.render_frame(view.clone(), None).pixels_evaluated).sum();
    let shown = engine.samples().to_vec();
    let mut rest = 0;
    while engine.has_pending_work() {
        rest += engine.render_frame(view.clone(), None).pixels_evaluated;
    }
    let done = engine.samples();
    assert!(done.iter().all(|s| !s.is_unchecked()));

    let half = |points: std::ops::Range<usize>| {
        let changed = points.filter(|&i| before[i].is_interior() && !done[i].is_interior());
        let changed: Vec<usize> = changed.collect();
        assert!(changed.len() > 100, "only {} points changed", changed.len());
        let right = changed.iter().filter(|&&i| !shown[i].is_interior()).count();
        right as f64 / changed.len() as f64
    };
    let middle = width * height / 2;
    ([half(0..middle), half(middle..width * height)], [first, rest])
}

/// In a chaotic place no frame of a zoom gets all its lines done. Black areas must fill in anyway.
#[test]
fn a_zoom_that_cannot_keep_up_still_fills_in_black_areas() {
    let (w, h) = (640, 400);
    let center = |s: &str| BigFixed::from_decimal_str(s, 4).unwrap();
    let mut view = Viewport::at_high_precision(
        center("-0.302798506076897"),
        center("0.6220923188388028"),
        1e-4,
    );
    let config = mandelbrot(1_500, 4.0, true);
    let mut engine = ZoomEngine::new(w, h, config, TrueColorPalette::xaos_default());
    engine.render_frame(view.complex_rect(w, h), None);
    engine.update_max_iterations_smooth(24_000);
    view.zoom_toward_offset(0.0, 0.0, 0.9);
    let budget = Some(Duration::from_micros(100));
    let stats = engine.render_frame(view.complex_rect(w, h), budget);
    assert!(stats.incomplete);
    // Previews of points that turned out to escape.
    let previews = engine.samples().iter().filter(|s| s.is_unchecked() && !s.is_interior());
    assert!(previews.count() > 0);
}

/// A frame that goes on with an earlier one may take long, but must end as soon as it is told to.
#[test]
fn a_frame_whose_time_is_up_can_be_shown_and_continued() {
    let (w, h) = (320, 200);
    let center = |s: &str| BigFixed::from_decimal_str(s, 4).unwrap();
    let (x, y) = (center("-0.302798506076897"), center("0.6220923188388028"));
    let mut view = Viewport::at_high_precision(x, y, 1e-4);
    let mut engine =
        ZoomEngine::new(w, h, mandelbrot(1_500, 4.0, true), TrueColorPalette::xaos_default());
    engine.render_frame(view.complex_rect(w, h), None);
    view.zoom_toward_offset(0.0, 0.0, 0.8);

    let long = Some(Duration::from_secs(600));
    let time_up = Arc::new(AtomicBool::new(true));
    engine.set_time_up_flag(Some(Arc::clone(&time_up)));
    let stats = engine.render_frame(view.complex_rect(w, h), long);
    assert!(stats.incomplete && engine.has_valid_frame(), "the budget wasn't cut short");
    time_up.store(false, Ordering::Relaxed);
    assert!(!engine.render_frame(view.complex_rect(w, h), long).incomplete);

    // The same for the refinement of a picture at rest.
    engine.set_refine_slice(long);
    engine.update_max_iterations_smooth(6_000);
    time_up.store(true, Ordering::Relaxed);
    engine.render_frame(view.complex_rect(w, h), None);
    assert!(engine.has_pending_work(), "the slice wasn't cut short");
    time_up.store(false, Ordering::Relaxed);
    engine.render_frame(view.complex_rect(w, h), None);
    assert!(!engine.has_pending_work());
}

#[test]
fn gaps_are_filled_alike_with_any_number_of_threads() {
    let (width, height) = (900, 600);
    let fill = |threads: usize| {
        let mut samples: Vec<FractalSample> = (0..width * height)
            .map(|i| FractalSample::exterior_discrete(i as u32))
            .collect();
        let mut pixels: Vec<u32> = (0..(width * height) as u32).collect();
        let mut plans = [AxisPlan::with_len(width), AxisPlan::with_len(height)];
        for (axis, plan) in plans.iter_mut().enumerate() {
            for i in 0..plan.len() {
                plan.coords[i] = i as f64;
                plan.needs_pixels[i] = i * (7 + axis) % 11 < 4 || (200..260).contains(&i);
            }
        }
        let [mut x_plan, mut y_plan] = plans;
        assert!(fill_uncalculated_gaps(
            width,
            height,
            &mut samples,
            &mut SampleAux::new(),
            Some(&mut pixels),
            &mut x_plan,
            &mut y_plan,
            &mut Vec::new(),
            &WorkerPool::new(threads),
        ));
        assert!(!x_plan.needs_pixels.contains(&true) && !y_plan.needs_pixels.contains(&true));
        for (sample, &pixel) in samples.iter().zip(&pixels) {
            assert_eq!(sample.iter, pixel, "samples and pixels differ");
        }
        (pixels, x_plan.coords, y_plan.coords)
    };
    let (pixels, xs, ys) = fill(1);
    for (i, &pixel) in pixels.iter().enumerate() {
        let source = ys[i / width] as usize * width + xs[i % width] as usize;
        assert_eq!(pixel as usize, source, "pixel {i}");
    }
    assert!((pixels, xs, ys) == fill(5));
}

/// Copying a large picture makes a zoom stutter, so keyframes wait until the view is at rest.
#[test]
fn a_moving_view_records_no_keyframes() {
    let palette = TrueColorPalette::xaos_default();
    let mut engine = ZoomEngine::new(160, 120, mandelbrot(200, 4.0, true), palette);
    let mut view = Viewport::mandelbrot_default();
    engine.render_frame(view.complex_rect(160, 120), None);
    let before = engine.keyframe_count();
    let budget = Some(Duration::from_secs(60));
    for _ in 0..60 {
        view.zoom_toward_offset(0.0, 0.0, 0.97);
        assert!(!engine.render_frame(view.complex_rect(160, 120), budget).incomplete);
    }
    assert_eq!(engine.keyframe_count(), before);
    engine.render_frame(view.complex_rect(160, 120), None);
    assert_eq!(engine.keyframe_count(), before + 1);
}

#[test]
fn a_higher_limit_shows_first_where_the_picture_changes() {
    // Black all over at first. The preview covers the whole view.
    let (shown, points) = after_first_slice(-0.834946353, 0.204650286, 1e-7, (1400, 2600));
    assert!(shown.iter().all(|&share| share > 0.8), "{shown:?} {points:?}");
    assert!(points[0] < points[1] / 10, "{points:?}");

    // Thin new bands around a large inside area. Most are reached from the edge.
    let (shown, points) = after_first_slice(-0.743643887037151, 0.13182590420533, 1e-5, (900, 1800));
    assert!(shown.iter().all(|&share| share > 0.5), "{shown:?} {points:?}");
}

#[test]
fn a_view_that_moves_during_a_refinement_is_refined_completely() {
    let (width, height) = (160, 128);
    let (old_limit, new_limit) = (60, 600);
    let view = |frame: i32| {
        let limbs = BigFixed::required_frac_limbs(1e-6);
        let (x, y) = (-0.743643887037151, 0.13182590420533);
        let (x, y) = (BigFixed::from_f64(x, limbs), BigFixed::from_f64(y, limbs));
        Viewport::at_high_precision(x, y, 0.05 * 0.97_f64.powi(frame)).complex_rect(width, height)
    };
    // A budget, as in the browser, and none, as on the desktop.
    for rest_budget in [None, Some(Duration::from_millis(12))] {
        let palette = TrueColorPalette::xaos_default();
        let config = mandelbrot(old_limit, 4.0, false);
        let mut engine = ZoomEngine::new(width, height, config, palette);
        engine.set_solid_guess_range(0);
        engine.set_refine_slice(Some(Duration::ZERO));
        engine.render_frame(view(0), None);

        // Without time, each frame refines only its first rows.
        engine.update_max_iterations_smooth(new_limit);
        engine.render_frame(view(0), None);
        assert!(engine.has_pending_work(), "a frame at rest gives way");
        for frame in 1..=6 {
            engine.render_frame(view(frame), None);
        }

        // The last movement is too small to need new rows or columns.
        let mut rest = view(6);
        rest.half_width *= 1.0 + 1e-12;
        rest.half_height *= 1.0 + 1e-12;
        let frames = (1..100).find(|_| {
            engine.render_frame(rest.clone(), rest_budget);
            !engine.has_pending_work()
        });
        assert!(frames.is_some(), "the refinement never ends");

        let exact = MandelbrotEvaluator::new(mandelbrot(new_limit, 4.0, false), 0.0);
        let (x0, y0) = (rest.origin_x.to_f64(), rest.origin_y.to_f64());
        for (i, sample) in engine.samples().iter().enumerate() {
            let x = x0 + engine.x_plan().coords[i % width];
            let y = y0 + engine.y_plan().coords[i / width];
            assert_eq!(
                sample.iter,
                exact.evaluate_sample(x, y, false).iter,
                "point {i}"
            );
        }
    }
}

#[test]
#[ignore] // Run explicitly with `cargo test --release -- --ignored --nocapture`
fn benchmark_800x600_zoom_and_perturbation() {
    let palette = TrueColorPalette::xaos_default();
    let mut engine = ZoomEngine::new(800, 600, MandelbrotConfig::default(), palette);
    let mut viewport = Viewport::mandelbrot_default();

    // 1. Initial frame (boundary tracing + SIMD + symmetry)
    let t0 = Instant::now();
    let init_stats = engine.render_frame(viewport.complex_rect(800, 600), None);
    println!(
        "Initial 800x600 frame: {:.2} ms (btrace={}, eval={}, filled={}, mirrored={} rows, guess {:.1}%)",
        t0.elapsed().as_secs_f64() * 1000.0,
        init_stats.used_btrace,
        init_stats.pixels_evaluated,
        init_stats.pixels_solid_guessed,
        init_stats.rows_mirrored,
        init_stats.solid_guess_percent()
    );

    let focus_x = -0.743643887037151;
    let focus_y = 0.13182590420533;

    // 2. Zoom-in (60 frames)
    let mut total_in = Duration::ZERO;
    let mut reuse_in = 0.0;
    let mut guess_in = 0.0;
    for _ in 0..60 {
        viewport.zoom_toward(focus_x, focus_y, 0.976);
        let t = Instant::now();
        let s = engine.render_frame(viewport.complex_rect(800, 600), None);
        total_in += t.elapsed();
        reuse_in += s.reuse_percent();
        guess_in += s.solid_guess_percent();
    }
    println!(
        "Zoom-in  (60 frames): avg {:.2} ms/frame, reuse {:.1}%, solid guess {:.1}%",
        total_in.as_secs_f64() * 1000.0 / 60.0,
        reuse_in / 60.0,
        guess_in / 60.0
    );

    // 3. Zoom-out (60 frames, with keyframe cache)
    let mut total_out = Duration::ZERO;
    let mut reuse_out = 0.0;
    let mut guess_out = 0.0;
    let mut kf_hits = 0usize;
    for _ in 0..60 {
        viewport.zoom_toward(focus_x, focus_y, 1.024);
        let t = Instant::now();
        let s = engine.render_frame(viewport.complex_rect(800, 600), None);
        total_out += t.elapsed();
        reuse_out += s.reuse_percent();
        guess_out += s.solid_guess_percent();
        if s.used_keyframe_cache {
            kf_hits += 1;
        }
    }
    println!(
        "Zoom-out (60 frames): avg {:.2} ms/frame, reuse {:.1}%, solid guess {:.1}%, keyframe hits={}",
        total_out.as_secs_f64() * 1000.0 / 60.0,
        reuse_out / 60.0,
        guess_out / 60.0,
        kf_hits
    );

    // 4. Deep perturbation zoom-in across e25x, e40x, e50x, and e160x
    for (span, max_iter) in [
        (2.5e-25_f64, 6000u32),
        (1e-40_f64, 2500u32),
        (2.5e-50_f64, 13000u32),
        (1e-160_f64, 3500u32),
    ] {
        let frac = BigFixed::required_frac_limbs(span);
        let mut deep_vp = Viewport::at_high_precision(
            BigFixed::from_f64(-0.7436438870371587, frac),
            BigFixed::from_f64(0.13182590420531197, frac),
            span,
        );
        engine.set_max_iterations(max_iter);
        engine.invalidate();
        let t_init = Instant::now();
        let s_init = engine.render_frame(deep_vp.complex_rect(800, 600), None);
        let init_ms = t_init.elapsed().as_secs_f64() * 1000.0;
        let bla_levels = engine
            .cached_orbit
            .as_ref()
            .map_or(0, |o| o.bla.num_levels());

        let mut total_deep = Duration::ZERO;
        let mut reuse_deep = 0.0;
        let mut guess_deep = 0.0;
        for _ in 0..30 {
            deep_vp.zoom_toward_offset(0.0, 0.0, 0.976);
            let t = Instant::now();
            let s = engine.render_frame(deep_vp.complex_rect(800, 600), None);
            total_deep += t.elapsed();
            reuse_deep += s.reuse_percent();
            guess_deep += s.solid_guess_percent();
        }
        println!(
            "Deep PERT span={span:.1e} (max_iter={max_iter}, orbit={}, bla_lvls={bla_levels}): init {:.2} ms, zoom avg {:.2} ms/frame, reuse {:.1}%, guess {:.1}%",
            s_init.ref_orbit_len,
            init_ms,
            total_deep.as_secs_f64() * 1000.0 / 30.0,
            reuse_deep / 30.0,
            guess_deep / 30.0
        );
    }

    // 5. Realistic interactive deep perturbation (bailout=256, smooth=true, 33 ms budget)
    let mut smooth_engine = ZoomEngine::new(
        800,
        600,
        mandelbrot(6000, 256.0, true),
        TrueColorPalette::xaos_default(),
    );
    smooth_engine.set_smooth_coloring(true);
    let budget = Some(Duration::from_millis(33));
    for (span, max_iter) in [(2.5e-25_f64, 6000u32), (2.5e-50_f64, 13000u32)] {
        let frac = BigFixed::required_frac_limbs(span);
        let mut deep_vp = Viewport::at_high_precision(
            BigFixed::from_f64(-0.7436438870371587, frac),
            BigFixed::from_f64(0.13182590420531197, frac),
            span,
        );
        smooth_engine.set_max_iterations(max_iter);
        smooth_engine.invalidate();
        let _ = smooth_engine.render_frame(deep_vp.complex_rect(800, 600), None);

        let mut total_ms = 0.0_f64;
        let mut max_ms = 0.0_f64;
        let mut guess_sum = 0.0_f64;
        let mut incomplete = 0usize;
        for _ in 0..30 {
            deep_vp.zoom_toward_offset(0.0, 0.0, 0.976);
            let t = Instant::now();
            let s = smooth_engine.render_frame(deep_vp.complex_rect(800, 600), budget);
            let ms = t.elapsed().as_secs_f64() * 1000.0;
            total_ms += ms;
            if ms > max_ms {
                max_ms = ms;
            }
            guess_sum += s.solid_guess_percent();
            if s.incomplete {
                incomplete += 1;
            }
        }
        println!(
            "Interactive smooth PERT span={span:.1e} (iter={max_iter}): avg {:.2} ms, max {:.2} ms, guess {:.1}%, incomplete={incomplete}",
            total_ms / 30.0,
            max_ms,
            guess_sum / 30.0
        );
    }
}

#[test]
fn smooth_max_iterations_increase_preserves_reuse_and_refines_interior() {
    let width = 160;
    let height = 120;
    let palette = TrueColorPalette::xaos_default();
    let initial_config = mandelbrot(60, 4.0, false);
    let mut engine = ZoomEngine::new(width, height, initial_config, palette.clone());
    let mut viewport = Viewport::at_high_precision(
        BigFixed::from_f64(-0.745, 4),
        BigFixed::from_f64(0.11, 4),
        0.05,
    );

    let rect0 = viewport.complex_rect(width, height);
    let s0 = engine.render_frame(rect0, None);
    assert!(!s0.incomplete);

    // Smoothly raise max_iterations from 60 -> 300 while zooming in with a 20 ms budget.
    engine.update_max_iterations_smooth(300);
    viewport.zoom_toward_offset(0.0, 0.0, 0.976);
    let rect1 = viewport.complex_rect(width, height);
    let s1 = engine.render_frame(rect1.clone(), Some(Duration::from_millis(20)));

    assert!(!s1.incomplete, "expected smooth refinement without timeout");
    assert!(
        !s1.used_btrace,
        "smooth update must not trigger a full reset"
    );
    assert!(
        s1.reuse_percent() > 75.0,
        "expected high pixel reuse on smooth iteration increase, got {:.1}%",
        s1.reuse_percent()
    );

    // Pump subsequent frames until time-sliced interior refinement completes (matching GUI).
    while engine.has_pending_work() {
        let s = engine.render_frame(rect1.clone(), Some(Duration::from_millis(20)));
        assert!(!s.incomplete);
        assert!(!s.used_btrace);
    }

    // Verify pixels resolved in the frame match direct evaluation at max_iterations = 300
    // and that at least some previously-interior pixels newly escaped.
    let eval_60 = MandelbrotEvaluator::new(initial_config, 0.0);
    let eval_300 = MandelbrotEvaluator::new(mandelbrot(300, 4.0, false), 0.0);
    let origin_x = rect1.origin_x.to_f64();
    let origin_y = rect1.origin_y.to_f64();
    let mut newly_escaped = 0usize;
    let mut exterior_mismatches = 0usize;

    for y in 0..height {
        let cy = origin_y + engine.y_plan().coords[y];
        for x in 0..width {
            let cx = origin_x + engine.x_plan().coords[x];
            let got = engine.pixels()[y * width + x];
            let at_60_s = eval_60.evaluate_sample(cx, cy, false);
            let at_300_s = eval_300.evaluate_sample(cx, cy, false);
            let at_300 = palette.color_of(at_300_s, false, 0.0);
            if at_60_s.is_interior() && !at_300_s.is_interior() {
                assert_eq!(
                    got, at_300,
                    "newly escaping pixel at ({x}, {y}) was not refined"
                );
                newly_escaped += 1;
            } else if got != at_300 {
                exterior_mismatches += 1;
            }
        }
    }
    assert!(
        exterior_mismatches <= 5,
        "too many exterior mismatches: {exterior_mismatches}"
    );
    assert!(
        newly_escaped > 0,
        "test viewport should contain pixels escaping between 60 and 300 iterations"
    );
}

/// How many of `n` by `n` pixels differ from a calculation with exact coordinates. The grid keeps
/// `margin` pixels away from the edges.
fn exact_mismatches(engine: &ZoomEngine, rect: &ComplexRect, n: usize, margin: usize) -> usize {
    let (w, h) = (engine.x_plan().coords.len(), engine.y_plan().coords.len());
    let at = |i: usize, len: usize| margin + i * ((len - 2 * margin) / (n - 1));
    let limit = engine.spec.max_iterations;
    let is_wrong = |i: usize| {
        let (x, y) = (at(i % n, w), at(i / n, h));
        let cx = rect.origin_x.add_f64(engine.x_plan().coords[x]);
        let cy = rect.origin_y.add_f64(engine.y_plan().coords[y]);
        engine.pixels()[y * w + x]
            != crate::fractal::evaluate_bigfixed(&cx, &cy, limit, 4.0, engine.palette())
    };
    (0..n * n).filter(|&i| is_wrong(i)).count()
}

#[test]
fn deep_zoom_past_3e12x_matches_bigfixed_ground_truth() {
    let width = 84;
    let height = 63;
    let palette = TrueColorPalette::xaos_default();
    let max_iter = 1200;
    let config = mandelbrot(max_iter, 4.0, false);
    let mut engine = ZoomEngine::new(width, height, config, palette.clone());

    // An exterior spiral coordinate near Seahorse Valley where the center itself
    // escapes well before max_iter, stressing deep-zoom orbit probing and exhaustion recovery.
    let cx_base = -0.7436438870371587;
    let cy_base = 0.13182590420531197;

    for span in [5e-13_f64, 1e-25_f64] {
        let frac = BigFixed::required_frac_limbs(span);
        let mut vp = Viewport::at_high_precision(
            BigFixed::from_f64(cx_base, frac),
            BigFixed::from_f64(cy_base, frac),
            span,
        );
        engine.invalidate();
        let s0 = engine.render_frame(vp.complex_rect(width, height), None);
        assert!(s0.used_perturbation);

        vp.zoom_toward_offset(0.0, 0.0, 0.96);
        let rect1 = vp.complex_rect(width, height);
        let s1 = engine.render_frame(rect1.clone(), Some(Duration::from_millis(200)));
        assert!(s1.used_perturbation);
        assert!(!s1.incomplete);

        // Compare a 7x7 sample grid directly against arbitrary-precision BigFixed ground truth.
        let mismatches = exact_mismatches(&engine, &rect1, 7, 4);
        assert_eq!(
            mismatches, 0,
            "span={span:e}: {mismatches}/49 pixels mismatched BigFixed ground truth"
        );
    }
}

#[test]
fn continuous_zoom_to_1e35x_matches_bigfixed_ground_truth() {
    let width = 84;
    let height = 63;
    let palette = TrueColorPalette::xaos_default();
    let target_x_str = -0.7436438870371587_f64;
    let target_y_str = 0.13182590420531197_f64;
    let mut vp = Viewport::mandelbrot_default();
    let mut engine = ZoomEngine::new(width, height, mandelbrot(1000, 4.0, true), palette.clone());

    let mut checked_1e30 = false;
    while vp.zoom_factor() < 1e35 {
        let adaptive = vp.adaptive_max_iterations(1000, 12_000);
        engine.update_max_iterations_smooth(adaptive);
        let rect = vp.complex_rect(width, height);
        let _ = engine.render_frame(rect.clone(), None);

        if !checked_1e30 && vp.zoom_factor() >= 1e30 {
            checked_1e30 = true;
            let mismatches = exact_mismatches(&engine, &rect, 5, 6);
            assert_eq!(
                mismatches,
                0,
                "at zoom {:.2e}x: {mismatches}/25 pixels mismatched BigFixed ground truth",
                vp.zoom_factor()
            );
        }

        let dx = target_x_str - vp.center_x.to_f64();
        let dy = target_y_str - vp.center_y.to_f64();
        vp.zoom_toward_offset(dx, dy, 0.72);
    }

    assert!(checked_1e30, "never crossed 1e30x zoom");
    assert!(vp.zoom_factor() >= 1e35, "expected to reach 1e35x zoom");
}

#[test]
fn worker_pool_serializes_concurrent_submissions() {
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::sync::Arc;

    let pool = Arc::new(WorkerPool::new(4));
    std::thread::scope(|s| {
        for t in 0..4usize {
            let pool = Arc::clone(&pool);
            s.spawn(move || {
                for _ in 0..8 {
                    let sum = AtomicUsize::new(0);
                    pool.par_for(64, |i| {
                        sum.fetch_add(i + 1 + t, Ordering::Relaxed);
                    });
                    let expected = (1..=64).map(|k| k + t).sum::<usize>();
                    assert_eq!(sum.load(Ordering::Relaxed), expected);
                }
            });
        }
    });
}

#[test]
fn parallel_column_pass_ignores_stale_band_boundary_rows() {
    use super::cols::calculate_columns_batch;

    let width = 16;
    let height = 256;
    let config = mandelbrot(120, 4.0, false);
    let eval = PixelEvaluator::standard(
        FormulaEvaluator::MandelFast(MandelbrotEvaluator::new(config, 0.0)),
        -0.75,
        0.0,
        crate::fractal::PlaneTransform::Mu,
    );
    let pool = WorkerPool::new(4);
    let ctx = RenderPassCtx {
        width,
        height,
        guess_range: 3,
        use_periodicity: false,
        need_dist_est: false,
        pixel_step: 0.01,
        max_iterations: config.max_iterations,
        pool: &pool,
        evaluator: &eval,
        stop: Stop::default(),
        time_up: None,
    };

    let mut x_plan = AxisPlan::with_len(width);
    let mut y_plan = AxisPlan::with_len(height);
    for (x, coord) in x_plan.coords.iter_mut().enumerate().take(width) {
        *coord = -1.2 + x as f64 * 0.15;
    }
    for (y, coord) in y_plan.coords.iter_mut().enumerate().take(height) {
        *coord = -1.0 + y as f64 * (2.0 / height as f64);
    }

    // Dirty columns surrounded by clean uniform neighbors (forcing solid-guess checks)
    // and poisoned sentinel values in the dirty columns themselves.
    let sentinel = FractalSample::exterior_discrete(42_424);
    let clean_sample = FractalSample::exterior_discrete(7);
    let mut samples = vec![clean_sample; width * height];
    let dirty_cols: Vec<usize> = (1..15).collect();
    for &x in &dirty_cols {
        x_plan.needs_calc[x] = true;
        x_plan.needs_pixels[x] = true;
        for y in 0..height {
            samples[y * width + x] = sentinel;
        }
    }
    let clean_ys: Vec<usize> = (0..height).collect();
    let mut stats = FrameStats::default();
    let clean_xs_len = x_plan.needs_pixels.iter().filter(|&&d| !d).count();
    let mut sample_slab = Vec::new();
    let mut col_specs = Vec::new();
    let timed_out = calculate_columns_batch(
        ctx,
        &dirty_cols,
        &mut samples,
        &mut x_plan,
        &y_plan,
        &clean_ys,
        clean_xs_len,
        None,
        &mut sample_slab,
        &mut col_specs,
        &mut stats,
    );
    assert!(!timed_out);

    // No evaluated pixel in any dirty column may ever retain or guess the poisoned sentinel.
    assert!(
        samples.iter().all(|s| s.iter != sentinel.iter),
        "parallel column pass read stale sentinel across band boundary"
    );
    assert!(
        stats.pixels_evaluated == dirty_cols.len() * height,
        "expected every dirty column pixel to be evaluated cleanly"
    );
}

#[test]
fn sample_aux_is_zero_cost_when_disabled_and_frees_on_disable() {
    let pal = TrueColorPalette::ocean_fire();
    let cfg = mandelbrot(200, 256.0, true);
    let mut engine = ZoomEngine::new(96, 72, cfg, pal);
    let r0 = ComplexRect::from_f64_bounds(-2.0, 0.5, -1.0, 1.0);
    let r1 = ComplexRect::from_f64_bounds(-1.75, 0.25, -0.8, 0.8);

    for out_mode in [
        OutColorMode::Iter,
        OutColorMode::Smooth,
        OutColorMode::SmoothLog,
    ] {
        engine.set_coloring(coloring(out_mode, InColorMode::Zero));
        let _ = engine.render_frame(r0.clone(), None);
        let _ = engine.render_frame(r1.clone(), None);
        assert_eq!(
            engine.aux_allocated_bytes(),
            0,
            "mode {out_mode:?} must allocate 0 aux bytes"
        );
    }

    // Enabling aux allocates buffers and disables btrace + solid guessing + symmetry.
    engine.set_coloring(coloring(OutColorMode::Potential, InColorMode::Zero));
    let st_aux = engine.render_frame(r0.clone(), None);
    assert!(engine.aux_allocated_bytes() > 0);
    assert!(!st_aux.used_btrace);
    assert_eq!(st_aux.pixels_solid_guessed, 0);
    assert_eq!(st_aux.effective_guess_range, 0);
    assert_eq!(st_aux.rows_mirrored, 0);
    assert_eq!(st_aux.cols_mirrored, 0);

    // Disabling aux frees all backing allocations immediately.
    engine.set_coloring(coloring(OutColorMode::Smooth, InColorMode::Zero));
    assert_eq!(engine.aux_allocated_bytes(), 0);
}

#[test]
fn coloring_switches_recolor_instantly_without_recomputation_and_dp_zoom_reuses_aux() {
    let pal = TrueColorPalette::ocean_fire();
    let cfg = mandelbrot(200, 256.0, true);
    let mut engine = ZoomEngine::new(96, 72, cfg, pal);
    let r0 = ComplexRect::from_f64_bounds(-2.0, 0.5, -1.0, 1.0);
    let r1 = ComplexRect::from_f64_bounds(-1.75, 0.25, -0.8, 0.8);

    // Aux-using outcoloring mode switch should recolor in place with zero recomputation.
    engine.set_coloring(coloring(OutColorMode::Potential, InColorMode::Zero));
    let _ = engine.render_frame(r0.clone(), None);
    let px_potential = engine.pixels().to_vec();

    engine.set_coloring(coloring(
        OutColorMode::BinaryDecomposition,
        InColorMode::Zero,
    ));
    let st_bin = engine.render_frame(r0.clone(), None);
    let px_binary = engine.pixels().to_vec();
    assert!(st_bin.zero_copy, "expected zero-copy recolor frame");
    assert_eq!(st_bin.pixels_evaluated, 0);
    assert_ne!(px_potential, px_binary);

    engine.set_coloring(coloring(
        OutColorMode::ColorDecomposition,
        InColorMode::Zero,
    ));
    let st_dec = engine.render_frame(r0.clone(), None);
    assert!(st_dec.zero_copy);
    assert_eq!(st_dec.pixels_evaluated, 0);
    assert_ne!(px_binary, engine.pixels());

    // Non-zero incoloring populates true final orbits and switches instantly between modes.
    engine.set_coloring(coloring(OutColorMode::Smooth, InColorMode::ZMag));
    let _ = engine.render_frame(r0.clone(), None);
    let center_idx = (72 / 2) * 96 + (96 / 2);
    let zmag_center = engine.pixels()[center_idx];
    assert_ne!(zmag_center, 0, "interior pixel should be colored by zmag");

    engine.set_coloring(coloring(OutColorMode::Smooth, InColorMode::Squares));
    let st_sq = engine.render_frame(r0.clone(), None);
    assert!(st_sq.zero_copy);
    assert_eq!(st_sq.pixels_evaluated, 0);
    assert_ne!(engine.pixels()[center_idx], zmag_center);

    // DP zoom frame with SampleAux active should reuse rows/cols cleanly with zero solid guessing.
    let st_zoom = engine.render_frame(r1, None);
    assert!(st_zoom.rows_reused > 0 || st_zoom.cols_reused > 0);
    assert_eq!(st_zoom.pixels_solid_guessed, 0);
    assert_eq!(st_zoom.effective_guess_range, 0);
}

#[test]
fn all_32_formulas_aux_eval_matches_scalar_iter_counts_and_perturbation_aux() {
    use crate::bigfixed::BigFixed;
    use crate::fractal::{
        FormulaEvaluator, FormulaId, FractalSpec, PerturbFormula, PerturbationEvaluator,
        ReferenceOrbit,
    };

    for id in FormulaId::ALL {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 80;
        let eval = FormulaEvaluator::from_spec(&spec, 0.0);
        let view = id.meta().default_view;
        let pts = [
            (view.center_x, view.center_y),
            (view.center_x + 0.31 * view.span_x, view.center_y + 0.23 * view.span_y),
            (view.center_x - 0.19 * view.span_x, view.center_y + 0.14 * view.span_y),
        ];
        for (x, y) in pts {
            let s_fast = eval.evaluate_sample(x, y, false);
            let (s_aux, aux) = eval.evaluate_sample_with_aux(x, y, false);
            assert_eq!(
                s_fast.iter, s_aux.iter,
                "{}: iter mismatch at ({x}, {y})",
                id.shortname()
            );
            assert!(aux.z_re.is_finite() || s_aux.iter < spec.max_iterations);
        }
    }

    // Verify perturbation aux matches standard f64 aux on Mandelbrot.
    let cx = BigFixed::from_f64(-0.75, 2);
    let cy = BigFixed::from_f64(0.1, 2);
    let orbit = ReferenceOrbit::compute_for_formula(
        PerturbFormula::Mandel,
        &crate::fractal::FractalMode::Parameter,
        &cx,
        &cy,
        200,
        256.0,
        None,
    )
    .unwrap();
    let pe = PerturbationEvaluator::new(&orbit, 0.0, 0.0, 200, 256.0, None);
    let se =
        FormulaEvaluator::MandelFast(MandelbrotEvaluator::new(mandelbrot(200, 256.0, false), 0.0));
    for (dx, dy) in [(0.1, -0.05), (0.35, 0.22), (-0.12, 0.04)] {
        let (ps, pa) = pe.evaluate_sample_with_aux(dx, dy);
        let (ss, sa) = se.evaluate_sample_with_aux(-0.75 + dx, 0.1 + dy, false);
        assert_eq!(ps.iter, ss.iter);
        assert!((pa.z_re - sa.z_re).abs() < 1e-3, "z_re mismatch: {pa:?} vs {sa:?}");
        assert!((pa.z_im - sa.z_im).abs() < 1e-3, "z_im mismatch: {pa:?} vs {sa:?}");
    }
}

#[test]
fn distance_estimation_accuracy_perturbation_parity_and_deep_zoom() {
    use crate::bigfixed::BigFixed;
    use crate::fractal::{
        FormulaEvaluator, FormulaId, FractalMode, FractalSpec, PerturbFormula,
        PerturbationEvaluator, ReferenceOrbit,
    };

    let pixel_step = 0.005;
    for id in [FormulaId::Mandel, FormulaId::Mandel3, FormulaId::Mandel4] {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 250;
        let eval = FormulaEvaluator::from_spec(&spec, 0.0);

        let (_, inside_aux) = eval.evaluate_sample_with_de(0.0, 0.0, false, pixel_step);
        assert_eq!(inside_aux.dist_est, 0.0, "{}: interior DE must be 0", id.shortname());

        let (s_far, far_aux) = eval.evaluate_sample_with_de(2.5, 0.0, false, pixel_step);
        assert!(!s_far.is_interior());
        assert!(far_aux.dist_est.is_finite() && far_aux.dist_est > 10.0);

        // Near the positive real boundary (c = 0.25 for Mandel, ~0.4 for Mandel3, ~0.5 for Mandel4).
        let near_x = match id {
            FormulaId::Mandel => 0.26,
            FormulaId::Mandel3 => 0.40,
            _ => 0.50,
        };
        let (_, near_aux) = eval.evaluate_sample_with_de(near_x, 0.0, false, pixel_step);
        assert!(
            near_aux.dist_est >= 0.0 && near_aux.dist_est < far_aux.dist_est,
            "{}: near DE ({}) must be smaller than far DE ({})",
            id.shortname(),
            near_aux.dist_est,
            far_aux.dist_est
        );
    }

    // Julia set DE must return 0 inside and positive finite distance outside.
    let mut jspec = FractalSpec::for_formula(FormulaId::Mandel);
    jspec.mode = FractalMode::Julia {
        seed_re: BigFixed::from_f64(-0.75, 2),
        seed_im: BigFixed::from_f64(0.1, 2),
    };
    jspec.max_iterations = 200;
    let jeval = FormulaEvaluator::from_spec(&jspec, 0.0);
    let (_, j_in) = jeval.evaluate_sample_with_de(0.0, 0.0, false, pixel_step);
    let (_, j_out) = jeval.evaluate_sample_with_de(1.8, 0.2, false, pixel_step);
    assert_eq!(j_in.dist_est, 0.0);
    assert!(j_out.dist_est.is_finite() && j_out.dist_est > 0.0);

    // Perturbation DE matches f64 DE on Mandel and Mandel3.
    for (id, pf, cx_f, cy_f) in [
        (FormulaId::Mandel, PerturbFormula::Mandel, -0.75, 0.1),
        (FormulaId::Mandel3, PerturbFormula::Mandel3, -0.5, 0.35),
    ] {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 200;
        spec.bailout_sq = 256.0;
        let se = FormulaEvaluator::from_spec(&spec, 0.0);
        let cx = BigFixed::from_f64(cx_f, 2);
        let cy = BigFixed::from_f64(cy_f, 2);
        let orbit = ReferenceOrbit::compute_for_formula(
            pf,
            &FractalMode::Parameter,
            &cx,
            &cy,
            200,
            256.0,
            None,
        )
        .unwrap();
        let pe = PerturbationEvaluator::new(&orbit, 0.0, 0.0, 200, 256.0, None);
        for (dx, dy) in [(0.35, 0.22), (0.95, 0.5), (-0.15, 0.08)] {
            let (ps, pa) = pe.evaluate_sample_with_de(dx, dy, pixel_step);
            let (ss, sa) = se.evaluate_sample_with_de(cx_f + dx, cy_f + dy, false, pixel_step);
            assert_eq!(ps.iter, ss.iter, "{}: iter mismatch", id.shortname());
            let tol = (sa.dist_est.abs() * 1e-2).max(1e-2);
            assert!(
                (pa.dist_est - sa.dist_est).abs() <= tol,
                "{}: DE mismatch at ({dx}, {dy}): perturb={} vs f64={}",
                id.shortname(),
                pa.dist_est,
                sa.dist_est
            );
        }
    }

    // Deep zoom (3.23e-49) on period-3 needle DE must stay finite & positive without underflow.
    let deep_span = 3.23e-49_f64;
    let deep_step = deep_span / 8.0;
    let cx_str = "-1.749537683632485566575574276330602499422104432836416014507880676442368964044700991059703329846040084247558587165154074765120196";
    let cy_str = "-0.000000027258065366883578991225136724747072101139991917290800878812830941482806934148604531517504545905329402302181293935151585";
    let frac = BigFixed::required_frac_limbs(deep_span)
        .max(BigFixed::required_frac_limbs_for_decimal(cx_str))
        .max(BigFixed::required_frac_limbs_for_decimal(cy_str));
    let deep_cx = BigFixed::from_decimal_str(cx_str, frac).unwrap();
    let deep_cy = BigFixed::from_decimal_str(cy_str, frac).unwrap();
    let deep_orbit = ReferenceOrbit::compute_for_formula(
        PerturbFormula::Mandel,
        &FractalMode::Parameter,
        &deep_cx,
        &deep_cy,
        11_763,
        256.0,
        None,
    )
    .unwrap();
    let deep_pe = PerturbationEvaluator::new(&deep_orbit, 0.0, 0.0, 11_763, 256.0, None);
    let mut saw_positive = false;
    let mut saw_exterior = false;
    let mut samples_seen = Vec::new();
    for iy in -4..=4 {
        for ix in -4..=4 {
            let dx = ix as f64 * deep_step;
            let dy = iy as f64 * deep_step;
            let ps = deep_pe.evaluate_sample(dx, dy);
            let (ds, da) = deep_pe.evaluate_sample_with_de(dx, dy, deep_step);
            assert_eq!(ps.iter, ds.iter, "DE iter mismatch at ({ix}, {iy})");
            assert!(da.dist_est.is_finite() && da.dist_est >= 0.0);
            if !ds.is_interior() {
                saw_exterior = true;
            }
            if da.dist_est > 0.0 {
                saw_positive = true;
            }
            if samples_seen.len() < 8 {
                samples_seen.push((ds.iter, da.dist_est));
            }
        }
    }
    assert!(
        saw_exterior && saw_positive,
        "expected finite positive DE at 1e-50 deep zoom (escaped={}, ref_len={}); sample outputs: {samples_seen:?}",
        deep_orbit.escaped,
        deep_orbit.len()
    );
}

#[test]
fn dist_est_buffer_is_opt_in_instant_recolor_and_falls_back_on_non_de_formulas() {
    use crate::fractal::{FormulaId, FractalSpec};
    let pal = TrueColorPalette::ocean_fire();
    let cfg = mandelbrot(200, 256.0, true);
    let mut engine = ZoomEngine::new(96, 72, cfg, pal);
    let r0 = ComplexRect::from_f64_bounds(-2.0, 0.5, -1.0, 1.0);

    // Default Smooth mode allocates 0 aux bytes.
    engine.set_coloring(ColoringSpec::default());
    let _ = engine.render_frame(r0.clone(), None);
    assert_eq!(engine.aux_allocated_bytes(), 0);

    // Non-DE aux mode allocates z/c only (dist_est stays 0 bytes).
    engine.set_coloring(coloring(OutColorMode::Potential, InColorMode::Zero));
    let _ = engine.render_frame(r0.clone(), None);
    let bytes_without_de = engine.aux_allocated_bytes();
    assert!(bytes_without_de > 0);

    // Enabling DE allocates dist_est on top of z/c.
    engine.set_coloring(coloring(OutColorMode::DistanceEst, InColorMode::Zero));
    let _ = engine.render_frame(r0.clone(), None);
    let bytes_with_de = engine.aux_allocated_bytes();
    assert!(bytes_with_de > bytes_without_de);
    let px_de_only = engine.pixels().to_vec();

    // Switching DistanceEst -> Smooth + de_shading is instant zero-copy recolor.
    engine.set_coloring(ColoringSpec {
        out_mode: OutColorMode::Smooth,
        in_mode: InColorMode::Zero,
        de_shading: true,
        ..ColoringSpec::default()
    });
    let st_overlay = engine.render_frame(r0.clone(), None);
    assert!(st_overlay.zero_copy);
    assert_eq!(st_overlay.pixels_evaluated, 0);
    assert_ne!(px_de_only, engine.pixels());

    // Disabling DE while keeping Potential drops dist_est immediately.
    engine.set_coloring(ColoringSpec {
        out_mode: OutColorMode::Potential,
        in_mode: InColorMode::Zero,
        de_shading: false,
        ..ColoringSpec::default()
    });
    assert!(engine.aux_allocated_bytes() < bytes_with_de);

    // Disabling aux frees everything back to 0.
    engine.set_coloring(ColoringSpec::default());
    assert_eq!(engine.aux_allocated_bytes(), 0);

    // Unsupported formulas (Newton, BurningShip) fall back gracefully without panics.
    for id in [FormulaId::Newton, FormulaId::BurningShip] {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 80;
        engine.set_spec(spec);
        engine.set_coloring(coloring(OutColorMode::DistanceEst, InColorMode::Zero));
        let _ = engine.render_frame(r0.clone(), None);
        assert!(engine.pixels().iter().any(|&p| p != 0));
    }
}

#[test]
fn cooperative_cancellation_aborts_btrace_and_dp_cleanly_and_recovers() {
    use std::sync::atomic::{AtomicBool, Ordering};

    let pal = TrueColorPalette::ocean_fire();
    let cfg = mandelbrot(400, 256.0, true);
    let mut engine = ZoomEngine::new(128, 96, cfg, pal);
    let r0 = ComplexRect::from_f64_bounds(-2.0, 0.5, -1.0, 1.0);
    let r1 = ComplexRect::from_f64_bounds(-1.7, 0.3, -0.8, 0.8);

    let cancel = AtomicBool::new(true);
    let st_cxl = engine.render_frame_cancellable(r0.clone(), None, Some(&cancel));
    assert!(st_cxl.incomplete, "pre-cancelled full reset must return incomplete");

    cancel.store(false, Ordering::Release);
    let st_ok = engine.render_frame_cancellable(r0, None, Some(&cancel));
    assert!(!st_ok.incomplete, "uncancelled retry must complete cleanly");

    cancel.store(true, Ordering::Release);
    let st_dp_cxl = engine.render_frame_cancellable(r1.clone(), None, Some(&cancel));
    assert!(st_dp_cxl.incomplete, "pre-cancelled DP frame must return incomplete");

    cancel.store(false, Ordering::Release);
    let st_dp_ok = engine.render_frame_cancellable(r1, None, Some(&cancel));
    assert!(!st_dp_ok.incomplete);
}

#[test]
fn exact_analytic_rotation_morph_matches_full_reset() {
    use crate::fractal::{FormulaId, FractalMode, PlaneTransform};
    use crate::viewport::Viewport;

    let angle = -30.559_f64.to_radians();
    let pal = TrueColorPalette::ocean_fire();

    // 1. Smooth Mandelbrot pan + zoom-out at -30.559°.
    let (w, h) = (160usize, 120usize);
    let mut mandel_spec = FractalSpec::for_formula(FormulaId::Mandel);
    mandel_spec.max_iterations = 150;
    mandel_spec.use_periodicity = false;

    let mut e_morph = ZoomEngine::with_spec(w, h, mandel_spec.clone(), pal.clone());
    e_morph.set_exact_rotation_rad(angle);
    e_morph.set_solid_guess_range(0);
    let steps = 8usize;
    let mut final_rect = ComplexRect::from_f64_bounds(-2.0, 1.0, -1.0, 1.0);
    for i in 0..=steps {
        let t = i as f64 / steps as f64;
        let cx = -0.5 + (-0.75 - (-0.5)) * t;
        let cy = 0.25 + (-0.1 - 0.25) * t;
        let span = 1.2_f64.powf(1.0 - t) * 2.8_f64.powf(t);
        let vp = Viewport::at_high_precision(
            BigFixed::from_f64(cx, 2),
            BigFixed::from_f64(cy, 2),
            span,
        );
        final_rect = vp.complex_rect(w, h);
        let _ = e_morph.render_frame(final_rect.clone(), None);
    }

    let mut e_truth = ZoomEngine::with_spec(w, h, mandel_spec, pal.clone());
    e_truth.set_exact_rotation_rad(angle);
    e_truth.set_solid_guess_range(0);
    let _ = e_truth.render_frame(final_rect, None);

    let mean_diff: f64 = e_morph
        .pixels()
        .iter()
        .zip(e_truth.pixels().iter())
        .map(|(&x, &y)| {
            let dr = (((x >> 16) & 255) as f64 - ((y >> 16) & 255) as f64).abs();
            let dg = (((x >> 8) & 255) as f64 - ((y >> 8) & 255) as f64).abs();
            let db = ((x & 255) as f64 - (y & 255) as f64).abs();
            (dr + dg + db) / 3.0
        })
        .sum::<f64>()
        / (w * h) as f64;
    let close_iters = e_morph
        .samples()
        .iter()
        .zip(e_truth.samples().iter())
        .filter(|(a, b)| {
            (a.is_interior() && b.is_interior())
                || (!a.is_interior() && !b.is_interior() && a.iter.abs_diff(b.iter) <= 2)
        })
        .count();
    assert!(
        mean_diff < 4.0,
        "rotated Mandelbrot DP morph mean RGB diff too high: {mean_diff:.2}"
    );
    assert!(
        close_iters as f64 / (w * h) as f64 >= 0.95,
        "rotated Mandelbrot DP morph matched only {close_iters}/{} samples within ±2 iter",
        w * h
    );

    // 2. xaos-scene.xaos.json InvLambda Julia parameters with IterPlusImag.
    let mut inv_spec = FractalSpec::for_formula(FormulaId::Mandel);
    inv_spec.mode = FractalMode::Julia {
        seed_re: BigFixed::from_f64(0.275_417_297_083_966_9, 2),
        seed_im: BigFixed::from_f64(-0.006_714_395_533_355_4, 2),
    };
    inv_spec.plane = PlaneTransform::InvLambda;
    inv_spec.max_iterations = 227;
    inv_spec.bailout_sq = 256.0;
    inv_spec.use_periodicity = true;
    let coloring = coloring(OutColorMode::IterPlusImag, InColorMode::Zero);

    let mut j_morph = ZoomEngine::with_spec(w, h, inv_spec.clone(), pal.clone());
    j_morph.set_coloring(coloring);
    j_morph.set_exact_rotation_rad(angle);
    let mut j_final = ComplexRect::from_f64_bounds(-2.0, 1.0, -1.0, 1.0);
    for i in 0..=steps {
        let t = i as f64 / steps as f64;
        let cx = 3.348_979_8 + (-2.076_356_962_145_987_2 - 3.348_979_8) * t;
        let cy = 1.160_106_7 + (-0.295_062_919_035_254_4 - 1.160_106_7) * t;
        let span = 1.0_f64.powf(1.0 - t) * 10.068_163_613_955_683_f64.powf(t);
        let vp = Viewport::at_high_precision(
            BigFixed::from_f64(cx, 2),
            BigFixed::from_f64(cy, 2),
            span,
        );
        j_final = vp.complex_rect(w, h);
        let _ = j_morph.render_frame(j_final.clone(), None);
    }

    let mut j_truth = ZoomEngine::with_spec(w, h, inv_spec, pal);
    j_truth.set_coloring(coloring);
    j_truth.set_exact_rotation_rad(angle);
    let _ = j_truth.render_frame(j_final, None);

    let int_morph = j_morph
        .samples()
        .iter()
        .filter(|s| s.is_interior())
        .count();
    let int_truth = j_truth
        .samples()
        .iter()
        .filter(|s| s.is_interior())
        .count();
    let int_diff_frac = int_morph.abs_diff(int_truth) as f64 / (w * h) as f64;
    assert!(
        int_diff_frac <= 0.01,
        "InvLambda Julia interior mismatch: morph={int_morph} truth={int_truth} ({:.2}%)",
        int_diff_frac * 100.0
    );
    assert!(
        j_morph.x_plan().coords.iter().all(|c| c.is_finite())
            && j_morph.y_plan().coords.iter().all(|c| c.is_finite())
    );
    assert!(j_morph
        .x_plan()
        .coords
        .windows(2)
        .all(|pair| pair[0] <= pair[1]));
    assert!(j_morph
        .y_plan()
        .coords
        .windows(2)
        .all(|pair| pair[0] <= pair[1]));
}

#[test]
fn julia_mode_disables_periodicity_on_inv_lambda() {
    use crate::fractal::{FormulaId, FractalMode, PlaneTransform};
    use crate::viewport::Viewport;

    let (w, h) = (160usize, 100usize);
    let angle = -30.559_f64.to_radians();
    let vp = Viewport::at_high_precision(
        BigFixed::from_f64(-2.076_356_962_145_987_2, 2),
        BigFixed::from_f64(-0.295_062_919_035_254_4, 2),
        10.068_163_613_955_683,
    );
    let rect = vp.complex_rect(w, h);
    let pal = TrueColorPalette::ocean_fire();
    let coloring = coloring(OutColorMode::IterPlusImag, InColorMode::Zero);

    let mut spec_p = FractalSpec::for_formula(FormulaId::Mandel);
    spec_p.mode = FractalMode::Julia {
        seed_re: BigFixed::from_f64(0.275_417_297_083_966_9, 2),
        seed_im: BigFixed::from_f64(-0.006_714_395_533_355_4, 2),
    };
    spec_p.plane = PlaneTransform::InvLambda;
    spec_p.max_iterations = 227;
    spec_p.bailout_sq = 256.0;
    spec_p.use_periodicity = true;

    let mut spec_np = spec_p.clone();
    spec_np.use_periodicity = false;

    let mut e_p = ZoomEngine::with_spec(w, h, spec_p, pal.clone());
    e_p.set_coloring(coloring);
    e_p.set_exact_rotation_rad(angle);
    let _ = e_p.render_frame(rect.clone(), None);

    let mut e_np = ZoomEngine::with_spec(w, h, spec_np, pal);
    e_np.set_coloring(coloring);
    e_np.set_exact_rotation_rad(angle);
    let _ = e_np.render_frame(rect, None);

    assert_eq!(e_p.pixels(), e_np.pixels());
}

#[test]
fn phase2_aux_pan_empty_clean_xs_and_coloring_and_iter_decrease() {
    let pal = TrueColorPalette::xaos_default();
    let mut engine = ZoomEngine::new(64, 48, MandelbrotConfig::default(), pal.clone());
    engine.set_coloring(coloring(OutColorMode::IterPlusImag, InColorMode::Zero));
    let r0 = ComplexRect::from_f64_bounds(-2.0, 1.0, -1.125, 1.125);
    let _ = engine.render_frame(r0, None);

    // Huge diagonal pan leaves zero reusable columns (`clean_xs.is_empty()`).
    let r_pan = ComplexRect::from_f64_bounds(8.5, 11.5, 8.875, 11.125);
    let st_pan = engine.render_frame(r_pan.clone(), None);
    assert!(!st_pan.incomplete);
    // Every pixel at (10, 10) must be low-iteration exterior, not stale Mandelbrot interior.
    assert!(engine.samples().iter().all(|s| !s.is_interior() && s.iter < 10));

    // Toggle DE off and non-Zero interior coloring on simultaneously => must trigger full reset.
    engine.set_coloring(ColoringSpec {
        out_mode: OutColorMode::Smooth,
        in_mode: InColorMode::Zero,
        de_shading: true,
        ..ColoringSpec::default()
    });
    let r_in = ComplexRect::from_f64_bounds(-0.2, 0.2, -0.15, 0.15);
    let _ = engine.render_frame(r_in.clone(), None);
    engine.set_coloring(ColoringSpec {
        out_mode: OutColorMode::Smooth,
        in_mode: InColorMode::ZMag,
        de_shading: false,
        ..ColoringSpec::default()
    });
    assert!(engine.needs_full_reset);
    let _ = engine.render_frame(r_in, None);
    assert!(!engine.needs_full_reset);

    // Decreasing max_iterations clamps higher-iteration samples to interior.
    let mut e2 = ZoomEngine::new(32, 24, MandelbrotConfig { max_iterations: 200, ..Default::default() }, pal);
    let _ = e2.render_frame(ComplexRect::from_f64_bounds(-1.0, -0.5, -0.0875, 0.2875), None);
    e2.update_max_iterations_smooth(20);
    assert!(e2.samples().iter().all(|s| s.is_interior() || s.iter <= 20));
}

#[test]
fn phase2_pair_symmetric_slots_mirrors_across_gaps() {
    let mut plan = AxisPlan::with_len(64);
    for i in 0..64 {
        plan.coords[i] = (i as f64 - 31.5) * 0.1;
        plan.source_index[i] = i;
        plan.mirror_source[i] = NONE_SLOT;
        plan.mirror_target[i] = NONE_SLOT;
        plan.needs_calc[i] = i < 32;
        plan.needs_pixels[i] = i < 32;
    }
    // Introduce a small gap on the right side so the old lower-bound bug would stall.
    plan.needs_calc[40] = true;
    plan.needs_pixels[40] = true;
    plan.needs_calc[41] = true;
    plan.needs_pixels[41] = true;
    let mirrored = super::dp::pair_symmetric_slots(&mut plan, 31, 0.0, 0.1);
    assert!(mirrored >= 25, "expected most symmetric rows mirrored across gap, got {mirrored}");
}

#[test]
fn pass2_phase2_zoom_engine_invariants() {
    let pal = TrueColorPalette::ocean_fire();
    let mut e = ZoomEngine::new(
        32,
        24,
        MandelbrotConfig {
            max_iterations: 200,
            ..Default::default()
        },
        pal.clone(),
    );
    let r = ComplexRect::from_f64_bounds(-1.0, -0.5, -0.0875, 0.2875);
    let _ = e.render_frame(r.clone(), None);
    assert!(e.has_valid_frame);

    // Off-by-one decrease: iter == clamped becomes interior.
    e.update_max_iterations_smooth(20);
    assert!(e.samples().iter().all(|s| s.is_interior() || s.iter < 20));

    // set_coloring requiring aux resets has_valid_frame.
    let mut e2 = ZoomEngine::new(32, 24, MandelbrotConfig::default(), pal);
    let _ = e2.render_frame(r.clone(), None);
    assert!(e2.has_valid_frame);
    e2.set_coloring(ColoringSpec {
        in_mode: InColorMode::ZMag,
        ..ColoringSpec::default()
    });
    assert!(e2.needs_full_reset);
    assert!(!e2.has_valid_frame);

    // Settled pass after prev_ref_exhausted with sync orbit replacement triggers full reset, not zero-copy.
    let mut e3 = ZoomEngine::new(32, 24, MandelbrotConfig::default(), TrueColorPalette::xaos_default());
    e3.set_force_perturbation(true);
    let _ = e3.render_frame(r.clone(), None);
    e3.cached_orbit = None;
    e3.prev_ref_exhausted = true;
    let st = e3.render_frame(r, None);
    assert!(!st.zero_copy, "settled pass after prev_ref_exhausted must not zero-copy");
}

#[test]
#[cfg(not(target_arch = "wasm32"))]
fn interactive_orbit_update_defers_full_reset_until_settled() {
    use crate::bigfixed::BigFixed;
    use crate::fractal::{FractalMode, PerturbFormula, ReferenceOrbit};
    use std::time::Duration;

    let cx = BigFixed::from_decimal_str("-1.156961128768182253413", 4).unwrap();
    let cy = BigFixed::from_decimal_str("-0.302246083762273795121", 4).unwrap();
    let span = 4.668987e-13_f64;
    let r0 = ComplexRect {
        origin_x: cx.clone(),
        origin_y: cy.clone(),
        half_width: span * 0.5,
        half_height: span * 0.625 * 0.5,
    };
    let r1 = ComplexRect {
        origin_x: cx.clone(),
        origin_y: cy.clone(),
        half_width: span * 0.90 * 0.5,
        half_height: span * 0.625 * 0.90 * 0.5,
    };

    let cfg = mandelbrot(3048, 256.0, true);
    let mut engine = ZoomEngine::new(160, 100, cfg, TrueColorPalette::xaos_default());
    let _ = engine.render_frame(r0, None);
    assert!(engine.has_valid_frame);

    // Deliver an already completed orbit so this assertion exercises adoption,
    // independently of how quickly an OS worker happens to be scheduled.
    let replacement = ReferenceOrbit::compute_for_formula(
        PerturbFormula::Mandel,
        &FractalMode::Parameter,
        &cx,
        &cy,
        3048,
        256.0,
        None,
    )
    .unwrap();
    engine.prev_ref_exhausted = true;
    engine.orbit_worker = OrbitWorker::with_ready_result(replacement);
    let st = engine.render_frame(r1.clone(), Some(Duration::from_millis(50)));
    assert!(
        !st.used_btrace,
        "interactive frame receiving new orbit must NOT trigger full-frame btrace reset"
    );
    assert!(
        engine.has_pending_work(),
        "deferred settled reset must report has_pending_work()"
    );
    assert!(
        engine.needs_settled_reset,
        "expected interactive frame to defer orbit reset via needs_settled_reset"
    );

    // Settled frame executes the clean reset and clears has_pending_work().
    let st_settled = engine.render_frame(r1, None);
    assert!(
        st_settled.used_btrace,
        "settled frame must execute the deferred clean reset"
    );
    assert!(!engine.needs_settled_reset);
    assert!(ReferenceOrbit::compute_for_formula(
        PerturbFormula::Mandel,
        &FractalMode::Parameter,
        &BigFixed::from_f64(-0.75, 2),
        &BigFixed::from_f64(0.1, 2),
        64,
        256.0,
        None,
    )
    .is_some());
}

#[test]
fn incomplete_budgeted_perturbation_frame_still_dispatches_orbit_recovery() {
    use crate::bigfixed::BigFixed;
    use crate::fractal::{FractalMode, PerturbFormula, ReferenceOrbit};
    use std::time::Duration;

    let cx = BigFixed::from_decimal_str("-1.156961128768182253413", 4).unwrap();
    let cy = BigFixed::from_decimal_str("-0.302246083762273795121", 4).unwrap();
    let span = 4.668987e-13_f64;
    let r0 = ComplexRect {
        origin_x: cx.clone(),
        origin_y: cy.clone(),
        half_width: span * 0.5,
        half_height: span * 0.625 * 0.5,
    };

    let cfg = mandelbrot(1200, 256.0, true);
    let mut engine = ZoomEngine::new(640, 400, cfg, TrueColorPalette::xaos_default());
    // Seed initial valid frame first, then replace cached_orbit with a shallow escaped center
    // orbit (len ~785, while some points never escape below the limit) so r0's synchronous retry doesn't upgrade it.
    let _ = engine.render_frame(r0, None);
    let shallow = ReferenceOrbit::compute_for_formula(
        PerturbFormula::Mandel,
        &FractalMode::Parameter,
        &cx,
        &cy,
        1200,
        256.0,
        None,
    )
    .unwrap();
    assert!(shallow.escaped);
    engine.cached_orbit = Some(shallow);

    // Run a tight-budget interactive frame so at least one batch executes (exhausting the
    // shallow orbit) while still timing out as incomplete.
    let mut saw_incomplete_dispatch = false;
    for k in 0..8 {
        let s = 0.85_f64.powi(k + 1);
        let rk = ComplexRect {
            origin_x: cx.clone(),
            origin_y: cy.clone(),
            half_width: span * s * 0.5,
            half_height: span * 0.625 * s * 0.5,
        };
        let st = engine.render_frame(rk, Some(Duration::from_micros(500)));
        if st.incomplete && engine.prev_ref_exhausted {
            saw_incomplete_dispatch = true;
            break;
        }
    }
    assert!(
        saw_incomplete_dispatch,
        "incomplete budgeted perturbation frame must still record exhaustion and dispatch orbit recovery"
    );
}

#[test]
fn incremental_pixel_resolve_matches_full_resolve_bit_for_bit() {
    use std::time::Duration;

    fn assert_matches_full(engine: &mut ZoomEngine, label: &str) {
        let inc_pixels = engine.pixels().to_vec();
        engine.resolve_pixels();
        assert_eq!(
            inc_pixels,
            engine.pixels(),
            "{label}: incremental TrueColor buffer differs from full resolve_pixels()"
        );
    }

    let cfg = mandelbrot(400, 256.0, true);
    let mut engine = ZoomEngine::new(160, 120, cfg, TrueColorPalette::ocean_fire());
    // Symmetric Mandelbrot view exercises both row symmetry and DP reuse.
    let mut rect = ComplexRect::from_f64_bounds(-2.0, 0.5, -0.9375, 0.9375);
    let _ = engine.render_frame(rect.clone(), None);
    assert_matches_full(&mut engine, "initial reset");

    // Continuous zoom-in steps (discrete coloring fast path).
    for step in 0..5 {
        rect.half_width *= 0.92;
        rect.half_height *= 0.92;
        let _ = engine.render_frame(rect.clone(), None);
        assert_matches_full(&mut engine, &format!("zoom-in step {step}"));
    }

    // Zoom-out + pan.
    rect.half_width *= 1.09;
    rect.half_height *= 1.09;
    rect.origin_x = rect.origin_x.add_f64(0.03);
    rect.origin_y = rect.origin_y.add_f64(0.02);
    let _ = engine.render_frame(rect.clone(), None);
    assert_matches_full(&mut engine, "zoom-out + pan");

    // Smooth coloring + phase cycling + smooth max_iterations increase.
    engine.set_coloring(coloring(OutColorMode::Smooth, InColorMode::Zero));
    engine.set_palette_phase_deferred(13.5);
    let _ = engine.render_frame(rect.clone(), None);
    assert_matches_full(&mut engine, "smooth + phase switch");

    rect.half_width *= 0.94;
    rect.half_height *= 0.94;
    engine.update_max_iterations_smooth(650);
    let _ = engine.render_frame(rect.clone(), None);
    assert_matches_full(&mut engine, "smooth iter refine");

    // Interrupted gap-fill frame.
    rect.half_width *= 0.85;
    rect.half_height *= 0.85;
    let _ = engine.render_frame(rect.clone(), Some(Duration::from_nanos(1)));
    assert_matches_full(&mut engine, "interrupted gap-fill");

    // Active aux coloring (Potential).
    engine.set_coloring(coloring(OutColorMode::Potential, InColorMode::Zero));
    let _ = engine.render_frame(rect.clone(), None);
    rect.half_width *= 0.95;
    rect.half_height *= 0.95;
    let _ = engine.render_frame(rect, None);
    assert_matches_full(&mut engine, "aux coloring DP zoom");
}

#[test]
fn cooperative_reset_yields_and_matches_complete_samples_and_auxiliary_coloring() {
    for mode in [
        OutColorMode::Smooth,
        OutColorMode::IterPlusImag,
        OutColorMode::DistanceEst,
    ] {
        let spec = FractalSpec {
            max_iterations: 128,
            ..Default::default()
        };
        let palette = TrueColorPalette::xaos_default();
        let mut sliced = ZoomEngine::with_spec(65, 49, spec.clone(), palette.clone());
        sliced.worker_pool = WorkerPool::new(1);
        let mut complete = ZoomEngine::with_spec(65, 49, spec, palette);
        let coloring = ColoringSpec {
            out_mode: mode,
            ..Default::default()
        };
        sliced.set_coloring(coloring);
        complete.set_coloring(coloring);
        sliced.set_exact_rotation_rad(0.13);
        complete.set_exact_rotation_rad(0.13);
        let rect = Viewport::mandelbrot_default().complex_rect(65, 49);
        let first = sliced.render_frame_cooperative(rect.clone(), Duration::ZERO, None);
        assert!(first.incomplete);
        assert_eq!(first.rows_calculated, 1);
        assert!(sliced.has_pending_work());
        let mut passes = 1;
        while sliced.has_pending_work() && passes < 100 {
            sliced.render_frame_cooperative(rect.clone(), Duration::ZERO, None);
            passes += 1;
        }
        assert!(
            !sliced.has_pending_work(),
            "reset failed to converge for {mode:?}"
        );
        assert_eq!(passes, 49);
        // Compare against exact per-pixel evaluation. Native boundary tracing may
        // interpolate smooth fractions inside a flat iteration band.
        let (use_periodicity, tolerance) = complete.effective_periodicity(&rect, 65, 49, false);
        let evaluator = build_pixel_evaluator(
            false,
            complete.spec(),
            tolerance,
            &rect,
            None,
            (0.0, 0.0),
            None,
            0.13,
        );
        let x_step = rect.width() / 65.0;
        let y_step = rect.height() / 49.0;
        let mut expected_samples = Vec::new();
        let mut expected_aux = Vec::new();
        for y in 0..49 {
            for x in 0..65 {
                let dx = -rect.half_width + x as f64 * x_step;
                let dy = -rect.half_height + y as f64 * y_step;
                if coloring.needs_aux() {
                    let (sample, aux) = if coloring.needs_dist_est() {
                        evaluator.evaluate_sample_with_de(
                            dx,
                            dy,
                            use_periodicity,
                            rect.pixel_step(65),
                        )
                    } else {
                        evaluator.evaluate_sample_with_aux(dx, dy, use_periodicity)
                    };
                    expected_samples.push(sample);
                    expected_aux.push(aux);
                } else {
                    expected_samples.push(evaluator.evaluate_sample(dx, dy, use_periodicity));
                }
            }
        }
        complete.curr_samples.copy_from_slice(&expected_samples);
        for (i, aux) in expected_aux.into_iter().enumerate() {
            complete.curr_aux.set(i, aux);
        }
        complete.resolve_pixels();
        for (actual, expected) in sliced.samples().iter().zip(complete.samples()) {
            assert_eq!(actual.iter, expected.iter);
            assert!(
                (actual.smooth_frac - expected.smooth_frac).abs() < 1e-5,
                "mode {mode:?}: actual {actual:?}, expected {expected:?}"
            );
        }
        assert_eq!(sliced.pixels(), complete.pixels(), "coloring {mode:?}");
    }
}

#[test]
fn cooperative_reset_discards_partial_rows_after_view_or_formula_changes_and_cancel() {
    let mut engine = ZoomEngine::new(
        48,
        40,
        MandelbrotConfig::default(),
        TrueColorPalette::xaos_default(),
    );
    engine.worker_pool = WorkerPool::new(1);
    let mut rect = Viewport::mandelbrot_default().complex_rect(48, 40);
    engine.render_frame_cooperative(rect.clone(), Duration::ZERO, None);
    assert_eq!(engine.cooperative_reset.as_ref().unwrap().next_row, 1);
    rect.origin_x = rect.origin_x.add_f64(0.3);
    engine.render_frame_cooperative(rect.clone(), Duration::ZERO, None);
    assert_eq!(engine.cooperative_reset.as_ref().unwrap().next_row, 1);
    let mut spec = engine.spec().clone();
    spec.formula = crate::fractal::FormulaId::Mandel3.into();
    engine.set_spec(spec);
    assert!(engine.cooperative_reset.is_none());
    let cancel = AtomicBool::new(true);
    let cancelled = engine.render_frame_cooperative(rect.clone(), Duration::ZERO, Some(&cancel));
    assert!(cancelled.incomplete);
    assert_eq!(cancelled.pixels_evaluated, 0);
    cancel.store(false, Ordering::Relaxed);
    for _ in 0..40 {
        engine.render_frame_cooperative(rect.clone(), Duration::ZERO, Some(&cancel));
    }
    assert!(!engine.has_pending_work());
    engine.resize(32, 24);
    assert!(engine.cooperative_reset.is_none());
    let frame = engine.render_frame_cooperative(rect, Duration::ZERO, None);
    assert!(frame.incomplete);
    assert_eq!((frame.width, frame.height), (32, 24));
}

#[test]
#[cfg(not(target_arch = "wasm32"))]
fn leaving_perturbation_drops_the_orbit_and_comes_to_rest() {
    let shallow = Viewport::mandelbrot_default().complex_rect(48, 40);
    for cooperative in [false, true] {
        let mut engine = ZoomEngine::new(
            48,
            40,
            MandelbrotConfig::default(),
            TrueColorPalette::xaos_default(),
        );
        engine.set_force_perturbation(true);
        let deep = engine.render_frame(shallow.clone(), None);
        assert!(deep.used_perturbation);
        let orbit = engine.cached_orbit.as_ref().unwrap().clone_without_bla();
        // The orbit was too weak, and a better one is still on its way.
        engine.force_perturbation = false;
        engine.prev_ref_exhausted = true;
        engine.prev_orbit_degraded = true;
        engine.orbit_worker = OrbitWorker::with_ready_result(orbit);
        for _ in 0..100 {
            let frame = if cooperative {
                engine.render_frame_cooperative(shallow.clone(), Duration::ZERO, None)
            } else {
                engine.render_frame(shallow.clone(), None)
            };
            assert!(!frame.used_perturbation);
            if !engine.has_pending_work() {
                break;
            }
        }
        assert!(!engine.has_pending_work(), "cooperative: {cooperative}");
    }
}

#[test]
#[cfg(not(target_arch = "wasm32"))]
fn cooperative_perturbation_pass_pins_reference_until_all_rows_finish() {
    let mut engine = ZoomEngine::new(
        48,
        40,
        MandelbrotConfig::default(),
        TrueColorPalette::xaos_default(),
    );
    engine.worker_pool = WorkerPool::new(1);
    engine.set_force_perturbation(true);
    let rect = Viewport::mandelbrot_default().complex_rect(48, 40);
    let first = engine.render_frame_cooperative(rect.clone(), Duration::ZERO, None);
    assert!(first.used_perturbation && first.incomplete);
    let replacement = engine.cached_orbit.as_ref().unwrap().clone_without_bla();
    engine.orbit_worker = OrbitWorker::with_ready_result(replacement);
    for expected_row in 2..=40 {
        let frame = engine.render_frame_cooperative(rect.clone(), Duration::ZERO, None);
        assert_eq!(frame.rows_calculated, 1);
        assert!(
            engine.orbit_worker.is_in_flight(),
            "reference adopted before the active reset completed"
        );
        if expected_row < 40 {
            assert_eq!(
                engine.cooperative_reset.as_ref().unwrap().next_row,
                expected_row
            );
            assert!(frame.incomplete);
        } else {
            assert!(!frame.incomplete);
            assert!(engine.has_valid_frame());
        }
    }
    engine.render_frame_cooperative(rect, Duration::ZERO, None);
    assert!(!engine.orbit_worker.is_in_flight());
}

#[test]
fn cooperative_resets_preserve_the_last_image_until_complete_in_both_precision_modes() {
    for perturbation in [false, true] {
        let mut engine = ZoomEngine::new(
            48,
            40,
            MandelbrotConfig::default(),
            TrueColorPalette::xaos_default(),
        );
        engine.worker_pool = WorkerPool::new(1);
        engine.set_force_perturbation(perturbation);
        let mut rect = Viewport::mandelbrot_default().complex_rect(48, 40);
        for _ in 0..40 {
            engine.render_frame_cooperative(rect.clone(), Duration::ZERO, None);
        }
        assert!(engine.has_valid_frame());
        let visible = engine.pixels().to_vec();
        engine.invalidate();
        rect.origin_x = rect.origin_x.add_f64(0.15);
        for _ in 0..39 {
            let stats = engine.render_frame_cooperative(rect.clone(), Duration::ZERO, None);
            assert!(stats.incomplete);
            assert!(!engine.has_valid_frame());
            assert_eq!(
                engine.pixels(),
                visible,
                "a partial reset replaced the visible image, perturbation={perturbation}"
            );
        }
        let final_frame = engine.render_frame_cooperative(rect, Duration::ZERO, None);
        assert!(!final_frame.incomplete);
        assert!(engine.has_valid_frame());
        assert_ne!(engine.pixels(), visible);
    }
}

#[test]
fn cooperative_reset_restarts_when_force_perturbation_changes() {
    let mut engine = ZoomEngine::new(
        48,
        40,
        MandelbrotConfig::default(),
        TrueColorPalette::xaos_default(),
    );
    engine.worker_pool = WorkerPool::new(1);
    let rect = Viewport::mandelbrot_default().complex_rect(48, 40);
    engine.render_frame_cooperative(rect.clone(), Duration::ZERO, None);
    for force in [true, false] {
        engine.set_force_perturbation(force);
        assert!(
            engine.cooperative_reset.is_none(),
            "precision changes must discard partial samples"
        );
        let first = engine.render_frame_cooperative(rect.clone(), Duration::ZERO, None);
        assert!(first.incomplete);
        assert_eq!(first.used_perturbation, force);
        assert_eq!(engine.cooperative_reset.as_ref().unwrap().next_row, 1);
    }
}

#[test]
fn unbudgeted_render_discards_a_partial_cooperative_reset() {
    let mut engine = ZoomEngine::new(
        48,
        40,
        MandelbrotConfig::default(),
        TrueColorPalette::xaos_default(),
    );
    engine.worker_pool = WorkerPool::new(1);
    let rect = Viewport::mandelbrot_default().complex_rect(48, 40);
    assert!(
        engine
            .render_frame_cooperative(rect.clone(), Duration::ZERO, None)
            .incomplete
    );
    assert!(!engine.render_frame(rect.clone(), None).incomplete);
    assert!(
        engine.cooperative_reset.is_none(),
        "a completed native pass must retire cooperative progress"
    );
    assert!(engine.has_valid_frame());
    assert!(!engine.has_pending_work());
    assert!(
        !engine
            .render_frame_cooperative(rect, Duration::ZERO, None)
            .incomplete
    );
}

#[test]
fn zooms_do_not_depend_on_the_thread_count() {
    use crate::fractal::{Formula, FormulaId, PixelEvaluator, PlaneTransform};
    let (width, height) = (240, 200);
    let user = |text| Formula::user(text, "").unwrap();
    for formula in [
        user("z^2+c"),
        user("(abs(re(z))+i*abs(im(z)))^2+c"),
        user("sin(z)+c"),
        FormulaId::Mandel.into(),
        FormulaId::BurningShip.into(),
        FormulaId::Magnet.into(),
        FormulaId::Phoenix.into(),
    ] {
        let mut spec = FractalSpec::for_formula(&formula);
        spec.max_iterations = 100;
        let mut engines = [1, 8].map(|threads| {
            let palette = TrueColorPalette::xaos_default();
            let mut engine = ZoomEngine::with_spec(width, height, spec.clone(), palette);
            engine.worker_pool = WorkerPool::new(threads);
            // Guesses depend on how columns are split between threads.
            engine.set_solid_guess_range(0);
            engine
        });
        let mut viewport = spec.formula.default_viewport();
        for _ in 0..12 {
            let rect = viewport.complex_rect(width, height);
            for engine in &mut engines {
                engine.render_frame(rect.clone(), None);
            }
            let [one, eight] = &engines;
            if formula.as_user().is_some() {
                assert!(one.samples() == eight.samples(), "{formula:?}");
            }
            let pairs = one.samples().iter().zip(eight.samples());
            let different = pairs.filter(|(a, b)| a.iter != b.iter).count();
            assert_eq!(different, 0, "{formula:?}");

            let evaluator = PixelEvaluator::standard(
                FormulaEvaluator::from_spec(&spec, 0.0),
                rect.origin_x.to_f64(),
                rect.origin_y.to_f64(),
                PlaneTransform::Mu,
            );
            // Reused positions are rounded, so points at the edge can differ.
            let same = (0..width * height)
                .filter(|i| {
                    let (x, y) = (i % width, i / width);
                    let (dx, dy) = (eight.x_plan.coords[x], eight.y_plan.coords[y]);
                    evaluator.evaluate_sample(dx, dy, true).iter == eight.samples()[*i].iter
                })
                .count();
            assert!(same * 100 >= width * height * 99, "{formula:?}: {same}");
            viewport.zoom_toward(0.3, 0.1, 0.97);
        }
    }
}

/// Raising the limit recalculates only the inside points, in groups of four.
#[test]
fn a_raised_limit_gives_the_auxiliary_data_of_a_new_frame() {
    for (formula, out_mode) in [
        (FormulaId::BurningShip, OutColorMode::Potential),
        (FormulaId::Newton, OutColorMode::Potential),
        (FormulaId::Mandel3, OutColorMode::DistanceEst),
    ] {
        let render = |limits: &[u32]| {
            let mut spec = FractalSpec::for_formula(formula);
            spec.max_iterations = limits[0];
            let mut engine = ZoomEngine::with_spec(61, 47, spec, TrueColorPalette::ocean_fire());
            engine.set_coloring(coloring(out_mode, InColorMode::ZMag));
            let rect = crate::fractal::Formula::BuiltIn(formula)
                .default_viewport()
                .complex_rect(61, 47);
            for &limit in limits {
                engine.update_max_iterations_smooth(limit);
                engine.render_frame(rect.clone(), None);
            }
            engine
        };
        let (raised, new) = (render(&[12, 150]), render(&[150]));
        assert_eq!(raised.samples(), new.samples(), "{formula:?}");
        for i in 0..61 * 47 {
            let (a, b) = (raised.aux().unwrap().get(i), new.aux().unwrap().get(i));
            assert_eq!(format!("{a:?}"), format!("{b:?}"), "{formula:?} at {i}");
        }
    }
}

/// Tracing would fill over the islands of these formulas. The settled frame starts over with a
/// deeper orbit, and must calculate every pixel then too.
#[test]
fn settled_retries_do_not_trace_formulas_with_islands() {
    use crate::fractal::FractalMode;
    let (w, h) = (96usize, 72usize);
    let ship = FractalSpec::for_formula(FormulaId::BurningShip);
    // The center is a fixed point of this Julia set, which is dust.
    let (x, y) = (1.5, 0.125);
    let mut julia = FractalSpec::for_formula(FormulaId::Mandel);
    julia.mode = FractalMode::Julia {
        seed_re: BigFixed::from_f64(x - (x * x - y * y), 4),
        seed_im: BigFixed::from_f64(y - 2.0 * x * y, 4),
    };
    let views = [
        // Tracing filled over 483 pixels here that exact arithmetic confirms.
        (ship, -0.07970883892266081, -1.0352890413128952, 1e-9),
        (julia, x, y, 1e-8),
    ];
    for (mut spec, x, y, span) in views {
        spec.max_iterations = 600;
        spec.bailout_sq = 4.0;
        spec.use_periodicity = false;
        let mut engine = ZoomEngine::with_spec(w, h, spec, TrueColorPalette::xaos_default());
        engine.set_solid_guess_range(0);
        engine.set_force_perturbation(true);
        let mut view = Viewport::at_high_precision(
            BigFixed::from_f64(x, 4).add_f64(span * 0.21),
            BigFixed::from_f64(y, 4).add_f64(span * 0.13),
            span,
        );
        engine.render_frame(view.complex_rect(w, h), None);
        view.pan_by_offset(span * 0.3, span * 0.2);
        let rect = view.complex_rect(w, h);
        let stats = engine.render_frame(rect.clone(), None);
        assert!(
            stats.pixels_evaluated > w * h,
            "{x} {y}: the frame didn't start over"
        );
        assert!(!stats.used_btrace);

        let orbit = engine.cached_orbit.as_ref().unwrap();
        let offset = (
            orbit.c_re.sub_to_f64(&rect.origin_x),
            orbit.c_im.sub_to_f64(&rect.origin_y),
        );
        let evaluator = build_pixel_evaluator(
            true,
            &engine.spec,
            0.0,
            &rect,
            Some(orbit),
            offset,
            None,
            0.0,
        );
        let columns = &engine.x_plan.coords;
        let mut lost = 0;
        for (row, &dy) in engine.samples().chunks(w).zip(&engine.y_plan.coords) {
            evaluator.evaluate_row(
                w,
                |x| columns[x],
                dy,
                false,
                |x, sample| {
                    lost += (sample != row[x]) as usize;
                },
            );
        }
        assert_eq!(lost, 0, "{x} {y}: pixels were filled over");
    }
}

/// Cancels before each attempt that a deep frame makes to find a long enough orbit.
#[test]
fn a_frame_cancelled_between_orbit_attempts_leaves_nothing_behind() {
    let (w, h) = (84usize, 63usize);
    let span = 4.668987e-13_f64;
    let center = |s: &str| BigFixed::from_decimal_str(s, 4).unwrap();
    let mut view = Viewport::at_high_precision(
        center("-1.156961128768182253413"),
        center("-0.302246083762273795121"),
        span,
    );
    let first = view.complex_rect(w, h);
    view.zoom_toward_offset(0.0, 0.0, 0.9);
    let second = view.complex_rect(w, h);
    let shallow = ReferenceOrbit::compute(&first.origin_x, &first.origin_y, 1000, 4.0);
    assert!(shallow.escaped);

    for out_mode in [OutColorMode::Iter, OutColorMode::Potential] {
        for (reset, attempt) in [(true, 1), (false, 0)] {
            let palette = TrueColorPalette::xaos_default();
            let mut engine = ZoomEngine::new(w, h, mandelbrot(1000, 4.0, false), palette);
            engine.set_solid_guess_range(0);
            engine.set_coloring(coloring(out_mode, InColorMode::Zero));
            engine.render_frame(first.clone(), None);
            // Its first attempt now runs out of orbit, whatever the first frame found. Some points
            // never escape below this limit, so they need a better one.
            engine.cached_orbit = Some(shallow.clone());
            if reset {
                engine.drop_frame();
            }

            let cancel = AtomicBool::new(false);
            engine.cancel_before_attempt = Some(attempt);
            let stats = engine.render_frame_cancellable(second.clone(), None, Some(&cancel));
            let case = format!("{out_mode:?}, reset {reset}, attempt {attempt}");
            assert!(cancel.load(Ordering::Relaxed), "{case}: no such attempt");
            assert!(stats.incomplete && !engine.has_valid_frame(), "{case}");

            engine.cancel_before_attempt = None;
            let stats = engine.render_frame_cancellable(second.clone(), None, None);
            assert!(!stats.incomplete, "{case}");
            // Only recolors the samples, for the comparison with exact iteration counts.
            engine.set_coloring(coloring(OutColorMode::Iter, InColorMode::Zero));
            assert_eq!(exact_mismatches(&engine, &second, 7, 4), 0, "{case}");
        }
    }
}

/// A newer view stops a redraw at each attempt to find a long enough orbit. The picture from
/// before must still be there, and the redraw must happen later.
#[test]
fn a_redraw_that_gives_way_keeps_the_old_picture() {
    let (w, h) = (84usize, 63usize);
    let center = |s: &str| BigFixed::from_decimal_str(s, 4).unwrap();
    let view = Viewport::at_high_precision(
        center("-1.156961128768182253413"),
        center("-0.302246083762273795121"),
        4.668987e-13,
    );
    let rect = view.complex_rect(w, h);
    let mut closer = view.clone();
    closer.zoom_toward_offset(0.0, 0.0, 0.9);
    let closer = closer.complex_rect(w, h);
    let shallow = ReferenceOrbit::compute(&rect.origin_x, &rect.origin_y, 1000, 4.0);
    assert!(shallow.escaped);

    for out_mode in [OutColorMode::Iter, OutColorMode::Potential] {
        for (redraw, attempt) in [(true, 0), (true, 1), (false, 0)] {
            let case = format!("{out_mode:?}, redraw {redraw}, attempt {attempt}");
            let palette = TrueColorPalette::xaos_default();
            let mut engine = ZoomEngine::new(w, h, mandelbrot(1000, 4.0, false), palette);
            engine.set_solid_guess_range(0);
            engine.set_coloring(coloring(out_mode, InColorMode::Zero));
            engine.render_frame(rect.clone(), None);
            let old = (engine.samples().to_vec(), engine.pixels().to_vec());
            engine.cached_orbit = Some(shallow.clone());
            engine.needs_settled_reset = redraw;

            // The test hook sets the flag that the pass looks at, which is the newer view's.
            let waiting = Arc::new(AtomicBool::new(false));
            engine.set_newer_view_flag(Some(Arc::clone(&waiting)));
            engine.cancel_before_attempt = Some(attempt);
            let view = if redraw { &rect } else { &closer };
            engine.render_frame(view.clone(), None);
            engine.cancel_before_attempt = None;
            assert!(waiting.load(Ordering::Relaxed), "{case}: no such attempt");
            assert!(engine.has_valid_frame() && engine.has_pending_work(), "{case}");
            assert_eq!(engine.gave_way(), redraw, "{case}");
            if redraw {
                assert!(engine.samples() == old.0 && engine.pixels() == old.1, "{case}");
            }

            // The waiting view reuses the picture instead of starting from nothing.
            let stats = engine.render_frame(closer.clone(), Some(Duration::from_secs(5)));
            assert!(stats.pixels_evaluated < w * h / 2, "{case}: {}", stats.pixels_evaluated);

            waiting.store(false, Ordering::Relaxed);
            for _ in 0..8 {
                engine.render_frame(closer.clone(), None);
            }
            assert!(!engine.gave_way(), "{case}");
            engine.set_coloring(coloring(OutColorMode::Iter, InColorMode::Zero));
            assert_eq!(exact_mismatches(&engine, &closer, 7, 4), 0, "{case}");
        }
    }
}

/// Nobody waits for another view here, but the first picture takes longer than allowed.
#[test]
fn a_slow_first_picture_appears_coarse_and_is_completed() {
    let (w, h) = (84usize, 63usize);
    let rect = Viewport::mandelbrot_default().complex_rect(w, h);
    for (id, out_mode) in [
        (FormulaId::Mandel, OutColorMode::Iter),
        (FormulaId::Mandel, OutColorMode::Potential),
        (FormulaId::Magnet, OutColorMode::Iter),
    ] {
        let case = format!("{id:?}, {out_mode:?}");
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 3_000;
        spec.use_periodicity = false;
        let draw = |limit, frames: usize| {
            let palette = TrueColorPalette::xaos_default();
            let mut engine = ZoomEngine::with_spec(w, h, spec.clone(), palette);
            engine.set_solid_guess_range(0);
            engine.set_coloring(coloring(out_mode, InColorMode::Zero));
            engine.set_first_picture_limit(limit);
            let first = engine.render_frame(rect.clone(), None);
            assert!(engine.has_valid_frame() && !engine.gave_way(), "{case}");
            for _ in 0..frames {
                engine.render_frame(rect.clone(), Some(Duration::from_secs(5)));
            }
            let iterations: Vec<u32> = engine.samples().iter().map(|s| s.iter).collect();
            (first.incomplete, first.used_btrace, iterations)
        };
        let (incomplete, _, complete) = draw(None, 0);
        assert!(!incomplete, "{case}");
        // Drawing it in steps may finish within the first one on a fast computer.
        let (_, traced, in_steps) = draw(Some(Duration::ZERO), 3);
        assert!(!traced, "{case}");
        // The lines may lie a rounding error away from those of the complete picture.
        let differ = complete.iter().zip(&in_steps).filter(|(a, b)| a != b).count();
        assert!(differ < w * h / 50, "{case}: {differ} pixels differ");
        let (incomplete, _, in_time) = draw(Some(Duration::from_secs(600)), 0);
        assert!(!incomplete && in_time == complete, "{case}");
    }
}

/// A computer that manages only a few lines at first must still end up with every line in place.
#[test]
fn a_picture_that_starts_with_few_lines_ends_with_all_in_place() {
    let (w, h) = (84usize, 63usize);
    let rect = Viewport::mandelbrot_default().complex_rect(w, h);
    let spec = FractalSpec::for_formula(FormulaId::Magnet);
    let mut engine = ZoomEngine::with_spec(w, h, spec, TrueColorPalette::xaos_default());
    engine.start_coarse = true;
    let first = engine.render_frame(rect.clone(), Some(Duration::ZERO));
    assert!(first.incomplete);
    let second = engine.render_frame(rect.clone(), Some(Duration::from_secs(60)));
    assert!(!second.incomplete);
    for (plan, half) in [
        (&engine.x_plan, rect.half_width),
        (&engine.y_plan, rect.half_height),
    ] {
        let step = 2.0 * half / plan.len() as f64;
        for (line, coord) in plan.coords.iter().enumerate() {
            let off = (coord + half) / step - line as f64;
            assert!(off.abs() < 1e-6, "line {line} is {off} lines off");
        }
    }
}

/// Without an old picture to go back to, the newer view starts with a few lines and gets more in
/// each frame.
#[test]
fn a_first_picture_that_gives_way_is_replaced_by_a_coarse_one() {
    let (w, h) = (84usize, 63usize);
    let center = |s: &str| BigFixed::from_decimal_str(s, 4).unwrap();
    let deep = Viewport::at_high_precision(
        center("-1.156961128768182253413"),
        center("-0.302246083762273795121"),
        4.668987e-13,
    );
    // Traced, with perturbation, with auxiliary data, and calculated in rows.
    for (id, view, out_mode) in [
        (FormulaId::Mandel, Viewport::mandelbrot_default(), OutColorMode::Iter),
        (FormulaId::Mandel, deep, OutColorMode::Iter),
        (FormulaId::Mandel, Viewport::mandelbrot_default(), OutColorMode::Potential),
        (FormulaId::Magnet, Viewport::mandelbrot_default(), OutColorMode::Iter),
    ] {
        let case = format!("{id:?}, {out_mode:?}, {}", view.span_x);
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 3_048;
        spec.use_periodicity = false;
        let mut engine = ZoomEngine::with_spec(w, h, spec, TrueColorPalette::xaos_default());
        engine.set_solid_guess_range(0);
        engine.set_coloring(coloring(out_mode, InColorMode::Zero));
        let waiting = Arc::new(AtomicBool::new(true));
        engine.set_newer_view_flag(Some(Arc::clone(&waiting)));

        engine.render_frame(view.complex_rect(w, h), None);
        assert!(engine.gave_way() && !engine.has_valid_frame(), "{case}");

        let mut closer = view.clone();
        closer.zoom_toward_offset(0.0, 0.0, 0.9);
        let closer = closer.complex_rect(w, h);
        let mut stats = engine.render_frame(closer.clone(), Some(Duration::ZERO));
        assert!(stats.incomplete && engine.has_valid_frame(), "{case}");
        assert!(!engine.gave_way() && !stats.used_btrace, "{case}");

        waiting.store(false, Ordering::Relaxed);
        for _ in 0..200 {
            if !stats.incomplete {
                break;
            }
            stats = engine.render_frame(closer.clone(), Some(Duration::from_millis(2)));
        }
        assert!(!stats.incomplete, "{case}: never finished");
        for _ in 0..8 {
            engine.render_frame(closer.clone(), None);
        }
        engine.set_coloring(coloring(OutColorMode::Iter, InColorMode::Zero));
        if id == FormulaId::Mandel {
            assert_eq!(exact_mismatches(&engine, &closer, 7, 4), 0, "{case}");
        } else {
            let exact = FormulaEvaluator::from_spec(&engine.spec, 0.0);
            let (left, top) = (closer.origin_x.to_f64(), closer.origin_y.to_f64());
            for (i, sample) in engine.samples().iter().enumerate() {
                let x = left + engine.x_plan().coords[i % w];
                let y = top + engine.y_plan().coords[i / w];
                assert_eq!(sample.iter, exact.evaluate_sample(x, y, false).iter, "{case}: {i}");
            }
        }
    }
}

/// Some pixels of this view need a longer orbit than any that is tried. That must not lead to
/// one redraw after another.
#[test]
fn a_view_without_a_long_enough_orbit_is_not_redrawn_forever() {
    let (w, h) = (128usize, 96usize);
    let center = |s: &str| BigFixed::from_decimal_str(s, 4).unwrap();
    let view = Viewport::at_high_precision(
        center("-0.6621139213014425546826073"),
        center("-0.3493092222267224621657082"),
        2e-14,
    );
    let rect = view.complex_rect(w, h);
    let new_engine = || {
        let config = mandelbrot(3_277, 4.0, false);
        ZoomEngine::new(w, h, config, TrueColorPalette::xaos_default())
    };

    let mut engine = new_engine();
    engine.render_frame(rect.clone(), None);
    assert!(engine.cached_orbit.as_ref().unwrap().escaped);
    assert!(!engine.has_pending_work());

    // In the browser, longer orbits come from the orbit worker.
    let mut engine = new_engine();
    let mut pictures = 0;
    let deadline = Instant::now() + Duration::from_secs(60);
    while pictures == 0 || engine.has_pending_work() {
        assert!(pictures < 6 && Instant::now() < deadline, "{pictures} pictures");
        let stats = engine.render_frame_cooperative(rect.clone(), Duration::from_secs(5), None);
        pictures += usize::from(!stats.incomplete && stats.rows_calculated == h);
    }
}

/// Here every reference escapes before some of the points. That used to draw the view three times,
/// five times as slow at full size and no closer to exact arithmetic.
#[test]
fn points_that_live_a_little_longer_than_the_reference_cause_no_redraw() {
    let (w, h) = (128usize, 96usize);
    let center = |s: &str| BigFixed::from_decimal_str(s, 4).unwrap();
    let view = Viewport::at_high_precision(
        center("-0.6621139213014425546826073"),
        center("-0.3493092222267224621657082"),
        3e-17,
    );
    let config = mandelbrot(5_063, 4.0, false);
    let mut engine = ZoomEngine::new(w, h, config, TrueColorPalette::xaos_default());
    let stats = engine.render_frame(view.complex_rect(w, h), None);
    let orbit = engine.cached_orbit.as_ref().unwrap();
    assert!(orbit.escaped);
    let longest = engine.samples().iter().map(|sample| sample.iter).max();
    assert!(longest.unwrap() as usize > orbit.len());
    assert!(stats.pixels_evaluated < 2 * w * h, "{}", stats.pixels_evaluated);
    assert!(!engine.has_pending_work());
}

/// Another thread cancels at different moments of the frame. The next frame must be the same as
/// that of an engine that never saw the cancelled one.
#[test]
fn a_frame_cancelled_midway_leaves_nothing_behind() {
    let (w, h) = (96usize, 72usize);
    let engine_for = |id: FormulaId, out_mode| {
        let mut spec = FractalSpec::for_formula(id);
        spec.max_iterations = 3_000;
        spec.use_periodicity = false;
        let mut engine = ZoomEngine::with_spec(w, h, spec, TrueColorPalette::xaos_default());
        engine.set_solid_guess_range(0);
        engine.set_coloring(coloring(out_mode, InColorMode::Zero));
        engine
    };
    let first = ComplexRect::from_f64_bounds(-2.0, 0.5, -1.0, 0.9);
    let second = ComplexRect::from_f64_bounds(-1.7, 0.3, -0.8, 0.7);

    // Traced, calculated in rows, and with auxiliary data.
    for (id, out_mode) in [
        (FormulaId::Mandel, OutColorMode::Iter),
        (FormulaId::BurningShip, OutColorMode::Iter),
        (FormulaId::Mandel, OutColorMode::Potential),
    ] {
        let mut fresh = engine_for(id, out_mode);
        let started = Instant::now();
        fresh.render_frame(second.clone(), None);
        let frame_time = started.elapsed();

        for reset in [true, false] {
            let give_up = Instant::now() + Duration::from_secs(20);
            let mut hits = 0;
            // Other tests can make frames much slower or faster than the one that was timed.
            let mut delay = frame_time / 2;
            while hits < 3 {
                assert!(
                    Instant::now() < give_up,
                    "{id:?}, reset {reset}: never cancelled midway"
                );
                let mut engine = engine_for(id, out_mode);
                if !reset {
                    engine.render_frame(first.clone(), None);
                }
                let cancel = AtomicBool::new(false);
                let stats = std::thread::scope(|scope| {
                    scope.spawn(|| {
                        std::thread::sleep(delay);
                        cancel.store(true, Ordering::Relaxed);
                    });
                    engine.render_frame_cancellable(second.clone(), None, Some(&cancel))
                });
                // If the flag was set before the start, the engine keeps the old frame and reuses it.
                let midway = stats.pixels_evaluated > 0 || !(reset || engine.has_valid_frame());
                if !stats.incomplete {
                    delay = delay * 2 / 3;
                    continue;
                }
                // Too early, or a later moment for the next time.
                delay = delay * 5 / 4 + Duration::from_micros(20);
                if !midway {
                    continue;
                }
                hits += 1;
                engine.render_frame(second.clone(), None);
                assert!(engine.samples() == fresh.samples(), "{id:?}, reset {reset}");
                assert!(engine.pixels() == fresh.pixels(), "{id:?}, reset {reset}");
            }
        }
    }
}
