use super::dp::*;
use super::transfer::*;
use super::*;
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
    let prev: Vec<TrueColor> = (0..(width * height) as u32).collect();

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

    let mut fast = vec![0xDEAD_BEEF; width * height];
    copy_reused_pixels(width, &prev, &mut fast, &y_plan, &spans, 1);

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
fn perturbation_engine_renders_deep_zoom_1e40_and_1e160() {
    let palette = TrueColorPalette::xaos_default();
    let mut engine = ZoomEngine::new(
        120,
        90,
        MandelbrotConfig {
            max_iterations: 1500,
            bailout_radius_sq: 4.0,
            use_periodicity: false,
        },
        palette,
    );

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
}

#[test]
fn smooth_max_iterations_increase_preserves_reuse_and_refines_interior() {
    let width = 160;
    let height = 120;
    let palette = TrueColorPalette::xaos_default();
    let initial_config = MandelbrotConfig {
        max_iterations: 60,
        bailout_radius_sq: 4.0,
        use_periodicity: false,
    };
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
    let eval_60 = MandelbrotEvaluator::new(initial_config, 0.0, &palette);
    let eval_300 = MandelbrotEvaluator::new(
        MandelbrotConfig {
            max_iterations: 300,
            bailout_radius_sq: 4.0,
            use_periodicity: false,
        },
        0.0,
        &palette,
    );
    let origin_x = rect1.origin_x.to_f64();
    let origin_y = rect1.origin_y.to_f64();
    let interior = palette.interior();
    let mut newly_escaped = 0usize;
    let mut exterior_mismatches = 0usize;

    for y in 0..height {
        let cy = origin_y + engine.y_plan().coords[y];
        for x in 0..width {
            let cx = origin_x + engine.x_plan().coords[x];
            let got = engine.pixels()[y * width + x];
            let at_60 = eval_60.evaluate_pixel(cx, cy, false);
            let at_300 = eval_300.evaluate_pixel(cx, cy, false);
            if at_60 == interior && at_300 != interior {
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

#[test]
fn deep_zoom_past_3e12x_matches_bigfixed_ground_truth() {
    use crate::mandelbrot::evaluate_bigfixed;

    let width = 84;
    let height = 63;
    let palette = TrueColorPalette::xaos_default();
    let max_iter = 1200;
    let config = MandelbrotConfig {
        max_iterations: max_iter,
        bailout_radius_sq: 4.0,
        use_periodicity: false,
    };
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
        let mut mismatches = 0usize;
        for gy in 0..7 {
            let y = 4 + gy * ((height - 8) / 6);
            let cy = rect1.origin_y.add_f64(engine.y_plan().coords[y]);
            for gx in 0..7 {
                let x = 4 + gx * ((width - 8) / 6);
                let cx = rect1.origin_x.add_f64(engine.x_plan().coords[x]);
                let expected = evaluate_bigfixed(&cx, &cy, max_iter, 4.0, &palette);
                let got = engine.pixels()[y * width + x];
                if got != expected {
                    mismatches += 1;
                }
            }
        }
        assert_eq!(
            mismatches, 0,
            "span={span:e}: {mismatches}/49 pixels mismatched BigFixed ground truth"
        );
    }
}

#[test]
fn continuous_zoom_to_1e35x_matches_bigfixed_ground_truth() {
    use crate::mandelbrot::evaluate_bigfixed;

    let width = 84;
    let height = 63;
    let palette = TrueColorPalette::xaos_default();
    let target_x_str = -0.7436438870371587_f64;
    let target_y_str = 0.13182590420531197_f64;
    let mut vp = Viewport::mandelbrot_default();
    let mut engine = ZoomEngine::new(
        width,
        height,
        MandelbrotConfig {
            max_iterations: 1000,
            bailout_radius_sq: 4.0,
            use_periodicity: true,
        },
        palette.clone(),
    );

    let mut checked_1e30 = false;
    while vp.zoom_factor() < 1e35 {
        let adaptive = vp.adaptive_max_iterations(1000, 12_000);
        engine.update_max_iterations_smooth(adaptive);
        let rect = vp.complex_rect(width, height);
        let _ = engine.render_frame(rect.clone(), None);

        if !checked_1e30 && vp.zoom_factor() >= 1e30 {
            checked_1e30 = true;
            let max_iter = engine.config.max_iterations;
            let mut mismatches = 0usize;
            for gy in 0..5 {
                let y = 6 + gy * ((height - 12) / 4);
                let cy = rect.origin_y.add_f64(engine.y_plan().coords[y]);
                for gx in 0..5 {
                    let x = 6 + gx * ((width - 12) / 4);
                    let cx = rect.origin_x.add_f64(engine.x_plan().coords[x]);
                    let expected = evaluate_bigfixed(&cx, &cy, max_iter, 4.0, &palette);
                    let got = engine.pixels()[y * width + x];
                    if got != expected {
                        mismatches += 1;
                    }
                }
            }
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
