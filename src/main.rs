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

use std::io::{self, Write};
use std::sync::mpsc;
use std::thread;
use std::time::{Duration, Instant};

use minifb::{Key, KeyRepeat, MouseButton, MouseMode, Window, WindowOptions};

use xaos_rs::bigfixed::BigFixed;
use xaos_rs::mandelbrot::MandelbrotConfig;
use xaos_rs::palette::TrueColorPalette;
use xaos_rs::viewport::{parse_zoom_target, Viewport, ZoomKinematics, ZoomTarget};
use xaos_rs::zoom::ZoomEngine;

const INITIAL_WIDTH: usize = 800;
const INITIAL_HEIGHT: usize = 600;
const FRAME_TIME_BUDGET: Duration = Duration::from_millis(24);
const BASE_MIN_ITER: u32 = 1000;
const MAX_ITER_CAP: u32 = 50_000;
const PALETTE_CYCLE_SPEED: f32 = 18.0;

fn print_usage() {
    eprintln!(
        "Usage: xaos-rs [OPTIONS]
  --zoom-to <X> <Y> [TARGET_SPAN]   Start at default view and zoom into (X, Y)
  --goto <X> <Y> [SPAN]             Jump directly to (X, Y) at SPAN (default 2.5)
  --x <X> --y <Y> [--span <SPAN>] [--zoom]
                                    Named target coordinates (--zoom animates)
  -h, --help                        Show this help message

Controls:
  L/R Mouse: Zoom in/out   Up/Down: Speed    +/-: Iterations
  S: Smooth   C: Cycle     P: Palette        R: Reset
  D: Dump center coords    G: Goto/zoom prompt   Space: Cancel auto-zoom"
    );
}

fn parse_cli_args() -> Result<Option<ZoomTarget>, String> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.is_empty() {
        return Ok(None);
    }

    let mut x_arg: Option<String> = None;
    let mut y_arg: Option<String> = None;
    let mut span_arg: Option<String> = None;
    let mut zoom_mode = false;
    let mut saw_target = false;

    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "-h" | "--help" => {
                print_usage();
                std::process::exit(0);
            }
            "--zoom-to" | "--goto" => {
                let is_zoom = args[i] == "--zoom-to";
                if i + 2 >= args.len() {
                    return Err(format!("{} requires <X> <Y> [SPAN]", args[i]));
                }
                x_arg = Some(args[i + 1].clone());
                y_arg = Some(args[i + 2].clone());
                i += 3;
                if i < args.len() && !args[i].starts_with("--") {
                    span_arg = Some(args[i].clone());
                    i += 1;
                }
                zoom_mode = is_zoom;
                saw_target = true;
            }
            "--x" => {
                i += 1;
                x_arg = Some(
                    args.get(i)
                        .ok_or_else(|| "--x requires a value".to_string())?
                        .clone(),
                );
                saw_target = true;
                i += 1;
            }
            "--y" => {
                i += 1;
                y_arg = Some(
                    args.get(i)
                        .ok_or_else(|| "--y requires a value".to_string())?
                        .clone(),
                );
                saw_target = true;
                i += 1;
            }
            "--span" => {
                i += 1;
                span_arg = Some(
                    args.get(i)
                        .ok_or_else(|| "--span requires a value".to_string())?
                        .clone(),
                );
                i += 1;
            }
            "--zoom" => {
                zoom_mode = true;
                i += 1;
            }
            other => {
                return Err(format!("unknown argument '{other}'"));
            }
        }
    }

    if !saw_target {
        return Ok(None);
    }

    let x_s = x_arg.ok_or_else(|| "missing --x coordinate".to_string())?;
    let y_s = y_arg.ok_or_else(|| "missing --y coordinate".to_string())?;
    let mut spec = if zoom_mode {
        format!("{x_s} {y_s}")
    } else {
        format!("goto {x_s} {y_s}")
    };
    if let Some(sp) = span_arg {
        spec.push(' ');
        spec.push_str(&sp);
    }
    parse_zoom_target(&spec).map(Some)
}

fn dump_center_coordinates(viewport: &Viewport) {
    let (cx, cy) = viewport.format_center_coords();
    let span = viewport.span_x.min(viewport.span_y);
    println!("--- center coordinates ---");
    println!("x    = {cx}");
    println!("y    = {cy}");
    println!("span = {span:.6e} (zoom = {:.3e}x)", viewport.zoom_factor());
    println!("G    : {cx} {cy} {span:.6e}");
    println!("CLI  : xaos-rs --zoom-to {cx} {cy} {span:.6e}");
    println!("Jump : xaos-rs --goto {cx} {cy} {span:.6e}");
    let _ = io::stdout().flush();
}

fn apply_target(
    target: ZoomTarget,
    viewport: &mut Viewport,
    kinematics: &mut ZoomKinematics,
    engine: &mut ZoomEngine,
    auto_zoom: &mut Option<ZoomTarget>,
    needs_redraw: &mut bool,
    title_dirty: &mut bool,
) {
    if target.jump {
        let span = target.target_span.unwrap_or(viewport.span_x);
        *viewport = Viewport::at_high_precision(target.x, target.y, span);
        kinematics.stop();
        *auto_zoom = None;
        engine.invalidate();
        *needs_redraw = true;
        *title_dirty = true;
        println!(
            "Jumped to span {span:.3e} (zoom {:.3e}x)",
            viewport.zoom_factor()
        );
    } else {
        let dx = target.x.sub_to_f64(&viewport.center_x).abs();
        let dy = target.y.sub_to_f64(&viewport.center_y).abs();
        let target_wider = target.target_span.map_or(false, |sp| sp > viewport.span_x);
        if dx > viewport.span_x || dy > viewport.span_y || target_wider {
            *viewport = Viewport::mandelbrot_default();
            engine.invalidate();
            *needs_redraw = true;
        }
        if let Some(sp) = target.target_span {
            println!("Auto-zooming to target (target span {sp:.3e})... Space to cancel");
        } else {
            println!("Auto-zooming to target continuously... Space to cancel");
        }
        let _ = io::stdout().flush();
        *auto_zoom = Some(target);
        *title_dirty = true;
    }
}

fn main() {
    let initial_target = match parse_cli_args() {
        Ok(t) => t,
        Err(err) => {
            eprintln!("error: {err}");
            print_usage();
            std::process::exit(2);
        }
    };

    let mut window = Window::new(
        "xaos-rs — Mandelbrot (L:In R:Out Up/Dn:Speed S:Smooth C:Cycle P:Palette D:Dump G:Goto R:Reset Esc:Quit)",
        INITIAL_WIDTH,
        INITIAL_HEIGHT,
        WindowOptions {
            resize: true,
            ..WindowOptions::default()
        },
    )
    .expect("failed to create window");

    window.set_target_fps(60);

    let palettes = TrueColorPalette::presets();
    let mut palette_idx: usize = 0;
    let config = MandelbrotConfig {
        max_iterations: BASE_MIN_ITER,
        bailout_radius_sq: 256.0,
        ..MandelbrotConfig::default()
    };
    let mut engine = ZoomEngine::new(
        INITIAL_WIDTH,
        INITIAL_HEIGHT,
        config,
        palettes[palette_idx].1.clone(),
    );
    engine.set_smooth_coloring(true);

    let mut viewport = Viewport::mandelbrot_default();
    let mut kinematics = ZoomKinematics::new();
    let mut auto_zoom: Option<ZoomTarget> = None;
    let mut goto_rx: Option<mpsc::Receiver<String>> = None;
    let mut iter_multiplier: f64 = 1.0;
    let mut cycle_palette = false;
    let mut palette_phase: f32 = 0.0;
    let mut needs_redraw = false;
    let mut title_dirty = true;

    if let Some(target) = initial_target {
        apply_target(
            target,
            &mut viewport,
            &mut kinematics,
            &mut engine,
            &mut auto_zoom,
            &mut needs_redraw,
            &mut title_dirty,
        );
    }

    // Render initial full-quality frame (uses boundary tracing + symmetry).
    let initial_rect = viewport.complex_rect(engine.width(), engine.height());
    let mut last_stats = engine.render_frame(initial_rect, None);
    needs_redraw = false;

    let mut last_tick = Instant::now();
    let mut last_title_update = Instant::now();
    let mut last_frame_ms = 0.0_f64;

    while window.is_open() && !window.is_key_down(Key::Escape) {
        let now = Instant::now();
        let dt = now.duration_since(last_tick).as_secs_f64();
        last_tick = now;

        // Poll non-blocking coordinate input prompt (if open).
        if let Some(rx) = goto_rx.as_ref() {
            match rx.try_recv() {
                Ok(line) => {
                    goto_rx = None;
                    let trimmed = line.trim();
                    if trimmed.is_empty() {
                        println!("Goto cancelled.");
                    } else {
                        match parse_zoom_target(trimmed) {
                            Ok(target) => apply_target(
                                target,
                                &mut viewport,
                                &mut kinematics,
                                &mut engine,
                                &mut auto_zoom,
                                &mut needs_redraw,
                                &mut title_dirty,
                            ),
                            Err(err) => eprintln!("invalid target: {err}"),
                        }
                    }
                }
                Err(mpsc::TryRecvError::Disconnected) => {
                    goto_rx = None;
                }
                Err(mpsc::TryRecvError::Empty) => {}
            }
        }

        // Handle window resizing.
        let (win_w, win_h) = window.get_size();
        if win_w > 0 && win_h > 0 && (win_w != engine.width() || win_h != engine.height()) {
            engine.resize(win_w, win_h);
            needs_redraw = true;
        }

        // Dump center coordinates on 'D'.
        if window.is_key_pressed(Key::D, KeyRepeat::No) {
            dump_center_coordinates(&viewport);
        }

        // Open non-blocking coordinate prompt on 'G'.
        if window.is_key_pressed(Key::G, KeyRepeat::No) && goto_rx.is_none() {
            let (tx, rx) = mpsc::channel();
            goto_rx = Some(rx);
            print!("Enter '<x> <y> [span]' to zoom, or 'jump <x> <y> [span]' (blank cancels): ");
            let _ = io::stdout().flush();
            thread::spawn(move || {
                let mut line = String::new();
                if io::stdin().read_line(&mut line).is_ok() {
                    let _ = tx.send(line);
                }
            });
        }

        // Cancel auto-zoom on Space.
        if window.is_key_pressed(Key::Space, KeyRepeat::No) && auto_zoom.is_some() {
            auto_zoom = None;
            kinematics.stop();
            title_dirty = true;
            println!("Auto-zoom cancelled.");
        }

        // Reset viewport on 'R'.
        if window.is_key_pressed(Key::R, KeyRepeat::No) {
            viewport = Viewport::mandelbrot_default();
            kinematics.stop();
            kinematics.reset_speed();
            auto_zoom = None;
            iter_multiplier = 1.0;
            palette_phase = 0.0;
            cycle_palette = false;
            engine.invalidate();
            engine.set_palette_phase(0.0);
            engine.set_max_iterations(BASE_MIN_ITER);
            needs_redraw = true;
            title_dirty = true;
        }

        // Smooth coloring toggle ('S'), live palette cycling ('C'), and palette presets ('P').
        if window.is_key_pressed(Key::S, KeyRepeat::No) {
            engine.set_smooth_coloring(!engine.smooth_coloring());
            title_dirty = true;
        }
        if window.is_key_pressed(Key::C, KeyRepeat::No) {
            cycle_palette = !cycle_palette;
            title_dirty = true;
        }
        if window.is_key_pressed(Key::P, KeyRepeat::No) {
            palette_idx = (palette_idx + 1) % palettes.len();
            let cycle_len = palettes[palette_idx].1.cycle_len() as f32;
            palette_phase = palette_phase.rem_euclid(cycle_len);
            engine.set_palette_phase_deferred(palette_phase);
            engine.set_palette(palettes[palette_idx].1.clone());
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

        if (zoom_in || zoom_out) && auto_zoom.is_some() {
            auto_zoom = None;
            title_dirty = true;
            println!("Auto-zoom cancelled by mouse input.");
        }

        // Pause advancing the viewport if the previous frame timed out so it finishes
        // refining cleanly instead of compounding gap-fill blocks.
        let step_dt = dt.min(1.0 / 60.0);
        let mut auto_zoom_finished = false;
        let moved = if !last_stats.incomplete {
            if let Some(ref target) = auto_zoom {
                if let Some(scale_factor) = kinematics.step(true, false, step_dt) {
                    if let Some(target_span) = target.target_span {
                        if viewport.span_x * scale_factor <= target_span {
                            let clamped_scale = (target_span / viewport.span_x).clamp(0.01, 1.0);
                            viewport.zoom_toward_target(&target.x, &target.y, clamped_scale);
                            // Ensure final center aligns tightly to the requested target.
                            let target_frac = BigFixed::required_frac_limbs(target_span);
                            viewport.center_x = target.x.with_precision(target_frac);
                            viewport.center_y = target.y.with_precision(target_frac);
                            kinematics.stop();
                            auto_zoom_finished = true;
                            true
                        } else {
                            viewport.zoom_toward_target(&target.x, &target.y, scale_factor);
                            true
                        }
                    } else if viewport.span_x <= Viewport::MIN_SPAN {
                        kinematics.stop();
                        auto_zoom_finished = true;
                        false
                    } else {
                        viewport.zoom_toward_target(&target.x, &target.y, scale_factor);
                        true
                    }
                } else {
                    false
                }
            } else if let Some(scale_factor) = kinematics.step(zoom_in, zoom_out, step_dt) {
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

        if auto_zoom_finished {
            auto_zoom = None;
            title_dirty = true;
            println!(
                "Auto-zoom reached target (span {:.3e}, zoom {:.3e}x).",
                viewport.span_x,
                viewport.zoom_factor()
            );
        }

        let will_render =
            moved || needs_redraw || last_stats.incomplete || engine.has_pending_work();

        if cycle_palette {
            let cycle_len = engine.palette().cycle_len() as f32;
            palette_phase = (palette_phase + dt as f32 * PALETTE_CYCLE_SPEED).rem_euclid(cycle_len);
            if will_render {
                engine.set_palette_phase_deferred(palette_phase);
            } else {
                engine.set_palette_phase(palette_phase);
            }
        }

        if will_render {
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
            let budget = if moved || zoom_in || zoom_out || auto_zoom.is_some() {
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
            let pal_name = palettes[palette_idx].0;
            let smooth_tag = if engine.smooth_coloring() { "sm" } else { "di" };
            let auto_tag = if auto_zoom.is_some() { "|AUTO" } else { "" };
            let title = format!(
                "xaos-rs [{mode}|{pal_name}|{smooth_tag}{auto_tag}] | {:.1} ms | {:.2e}x | spd {:.2}x | iter {} | reuse {:.0}% | g={}",
                last_frame_ms,
                viewport.zoom_factor(),
                kinematics.speed_multiplier(),
                last_stats.max_iterations,
                last_stats.reuse_percent(),
                last_stats.effective_guess_range,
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
