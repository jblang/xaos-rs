use std::time::{Duration, Instant};

use minifb::{Key, KeyRepeat, MouseButton, MouseMode, Window, WindowOptions};

use xaos_rs::mandelbrot::MandelbrotConfig;
use xaos_rs::palette::TrueColorPalette;
use xaos_rs::viewport::{Viewport, ZoomKinematics};
use xaos_rs::zoom::ZoomEngine;

const INITIAL_WIDTH: usize = 800;
const INITIAL_HEIGHT: usize = 600;
const FRAME_TIME_BUDGET: Duration = Duration::from_millis(33);
const BASE_MIN_ITER: u32 = 1000;
const MAX_ITER_CAP: u32 = 50_000;

fn main() {
    let mut window = Window::new(
        "xaos-rs — Mandelbrot (L:In R:Out Up/Dn:Speed +/-:Iter R:Reset Esc:Quit)",
        INITIAL_WIDTH,
        INITIAL_HEIGHT,
        WindowOptions {
            resize: true,
            ..WindowOptions::default()
        },
    )
    .expect("failed to create window");

    window.set_target_fps(60);

    let palette = TrueColorPalette::xaos_default();
    let config = MandelbrotConfig {
        max_iterations: BASE_MIN_ITER,
        ..MandelbrotConfig::default()
    };
    let mut engine = ZoomEngine::new(INITIAL_WIDTH, INITIAL_HEIGHT, config, palette);
    let mut viewport = Viewport::mandelbrot_default();
    let mut kinematics = ZoomKinematics::new();
    let mut iter_multiplier: f64 = 1.0;

    // Render initial full-quality frame (uses boundary tracing + symmetry).
    let initial_rect = viewport.complex_rect(engine.width(), engine.height());
    let mut last_stats = engine.render_frame(initial_rect, None);
    let mut needs_redraw = false;

    let mut last_tick = Instant::now();
    let mut last_title_update = Instant::now();
    let mut title_dirty = true;
    let mut last_frame_ms = 0.0_f64;

    while window.is_open() && !window.is_key_down(Key::Escape) {
        let now = Instant::now();
        let dt = now.duration_since(last_tick).as_secs_f64();
        last_tick = now;

        // Handle window resizing.
        let (win_w, win_h) = window.get_size();
        if win_w > 0 && win_h > 0 && (win_w != engine.width() || win_h != engine.height()) {
            engine.resize(win_w, win_h);
            needs_redraw = true;
        }

        // Reset viewport on 'R'.
        if window.is_key_pressed(Key::R, KeyRepeat::No) {
            viewport = Viewport::mandelbrot_default();
            kinematics.stop();
            kinematics.reset_speed();
            iter_multiplier = 1.0;
            engine.set_max_iterations(BASE_MIN_ITER);
            engine.invalidate();
            needs_redraw = true;
            title_dirty = true;
        }

        // Zoom speed control with Up/Down arrow keys.
        if window.is_key_pressed(Key::Up, KeyRepeat::Yes) {
            kinematics.scale_speed(1.25);
            title_dirty = true;
        }
        if window.is_key_pressed(Key::Down, KeyRepeat::Yes) {
            kinematics.scale_speed(1.0 / 1.25);
            title_dirty = true;
        }

        // Manual iteration bias with +/- (or [/]) keys.
        let mut iter_biased_down = false;
        if window.is_key_pressed(Key::Equal, KeyRepeat::Yes)
            || window.is_key_pressed(Key::NumPadPlus, KeyRepeat::Yes)
            || window.is_key_pressed(Key::RightBracket, KeyRepeat::Yes)
        {
            iter_multiplier = (iter_multiplier * 1.25).min(8.0);
            needs_redraw = true;
        }
        if window.is_key_pressed(Key::Minus, KeyRepeat::Yes)
            || window.is_key_pressed(Key::NumPadMinus, KeyRepeat::Yes)
            || window.is_key_pressed(Key::LeftBracket, KeyRepeat::Yes)
        {
            iter_multiplier = (iter_multiplier / 1.25).max(0.25);
            iter_biased_down = true;
            needs_redraw = true;
        }

        let zoom_in = window.get_mouse_down(MouseButton::Left);
        let zoom_out = window.get_mouse_down(MouseButton::Right);

        // Pause advancing the viewport if the previous frame timed out so it finishes
        // refining cleanly instead of compounding gap-fill blocks.
        let moved = if !last_stats.incomplete {
            if let Some(scale_factor) = kinematics.step(zoom_in, zoom_out, dt) {
                let (dx, dy) = window
                    .get_mouse_pos(MouseMode::Clamp)
                    .map(|(mx, my)| {
                        viewport.pixel_offset(mx as f64, my as f64, engine.width(), engine.height())
                    })
                    .unwrap_or((0.0, 0.0));

                viewport.zoom_toward_offset(dx, dy, scale_factor);
                true
            } else {
                false
            }
        } else {
            false
        };

        if moved || needs_redraw || last_stats.incomplete || engine.has_pending_work() {
            let adaptive = viewport.adaptive_max_iterations(BASE_MIN_ITER, MAX_ITER_CAP);
            let target_iter =
                ((adaptive as f64) * iter_multiplier).clamp(64.0, MAX_ITER_CAP as f64) as u32;
            // Quantize updates to 25% steps and refine smoothly without wiping the frame.
            let current_iter = last_stats.max_iterations.max(1);
            if iter_biased_down {
                engine.set_max_iterations(target_iter);
            } else if target_iter > current_iter.saturating_add(current_iter / 4)
                || target_iter < current_iter.saturating_sub(current_iter / 3)
            {
                engine.update_max_iterations_smooth(target_iter);
            }

            let rect = viewport.complex_rect(engine.width(), engine.height());
            let budget = if moved || zoom_in || zoom_out {
                Some(FRAME_TIME_BUDGET)
            } else {
                None
            };

            let t0 = Instant::now();
            last_stats = engine.render_frame(rect, budget);
            last_frame_ms = t0.elapsed().as_secs_f64() * 1000.0;
            needs_redraw = false;
        }

        if title_dirty || now.duration_since(last_title_update) >= Duration::from_millis(120) {
            let mode = if last_stats.used_perturbation {
                "PERT"
            } else {
                "f64"
            };
            let title = format!(
                "xaos-rs [{mode}] | {:.1} ms | {:.2e}x | speed {:.2}x | iter {} | reuse {:.0}% | guess {:.0}% | L:In R:Out Up/Dn:Speed +/-:Iter R:Reset",
                last_frame_ms,
                viewport.zoom_factor(),
                kinematics.speed_multiplier(),
                last_stats.max_iterations,
                last_stats.reuse_percent(),
                last_stats.solid_guess_percent(),
            );
            window.set_title(&title);
            last_title_update = now;
            title_dirty = false;
        }

        window
            .update_with_buffer(engine.pixels(), engine.width(), engine.height())
            .expect("failed to update window framebuffer");
    }
}
