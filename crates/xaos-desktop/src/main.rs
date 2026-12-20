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

use xaos_core::nav::SessionController;
use xaos_core::viewport::{parse_zoom_target, ZoomTarget};
use xaos_core::zoom::ZoomEngine;
use xaos_desktop::commands::{Command, CommandRegistry, UiEffect};

const INITIAL_WIDTH: usize = 800;
const INITIAL_HEIGHT: usize = 600;
const FRAME_TIME_BUDGET: Duration = Duration::from_millis(24);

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
  S: Smooth   C: Cycle     P/Shift+P: Palette   R: Reset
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

fn dispatch_cmd(
    commands: &CommandRegistry,
    cmd: &Command,
    session: &mut SessionController,
    title_dirty: &mut bool,
) {
    match commands.dispatch(cmd, session) {
        Ok(UiEffect::DumpCoordinates(text)) => {
            println!("{text}");
            let _ = io::stdout().flush();
        }
        Ok(_) => {
            *title_dirty = true;
        }
        Err(err) => {
            eprintln!("command error: {err}");
        }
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

    let commands = CommandRegistry::with_defaults();
    let mut session = SessionController::new();
    let initial_config = session
        .state()
        .calculation
        .to_mandelbrot_config(session.viewport());
    let mut engine = ZoomEngine::new(
        INITIAL_WIDTH,
        INITIAL_HEIGHT,
        initial_config,
        session.active_palette().clone(),
    );
    session.sync_to_engine(&mut engine, true);

    let mut goto_rx: Option<mpsc::Receiver<String>> = None;
    let mut title_dirty = true;

    if let Some(target) = initial_target {
        let msg = session.apply_target(target);
        println!("{msg}");
        let _ = io::stdout().flush();
        title_dirty = true;
    }

    // Render initial full-quality frame (uses boundary tracing + symmetry).
    session.sync_to_engine(&mut engine, true);
    let initial_rect = session
        .viewport()
        .complex_rect(engine.width(), engine.height());
    let initial_stats = engine.render_frame(initial_rect, None);
    session.record_frame_stats(initial_stats, 0.0);

    let mut last_tick = Instant::now();
    let mut last_title_update = Instant::now();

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
                            Ok(target) => {
                                let msg = session.apply_target(target);
                                println!("{msg}");
                                let _ = io::stdout().flush();
                                title_dirty = true;
                            }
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
            session.force_recalculate();
        }

        // Discrete commands dispatched through CommandRegistry.
        if window.is_key_pressed(Key::D, KeyRepeat::No) {
            dispatch_cmd(&commands, &Command::DumpCoordinates, &mut session, &mut title_dirty);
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

        if window.is_key_pressed(Key::Space, KeyRepeat::No) && session.auto_zoom().is_some() {
            dispatch_cmd(&commands, &Command::CancelAutoZoom, &mut session, &mut title_dirty);
            println!("Auto-zoom cancelled.");
        }

        if window.is_key_pressed(Key::R, KeyRepeat::No) {
            dispatch_cmd(&commands, &Command::ResetView, &mut session, &mut title_dirty);
        }

        if window.is_key_pressed(Key::S, KeyRepeat::No) {
            dispatch_cmd(
                &commands,
                &Command::ToggleSmoothColoring,
                &mut session,
                &mut title_dirty,
            );
        }
        if window.is_key_pressed(Key::C, KeyRepeat::No) {
            dispatch_cmd(
                &commands,
                &Command::TogglePaletteCycling,
                &mut session,
                &mut title_dirty,
            );
        }
        if window.is_key_pressed(Key::P, KeyRepeat::No) {
            let shift_down = window.is_key_down(Key::LeftShift)
                || window.is_key_down(Key::RightShift);
            let cmd = if shift_down {
                Command::PrevPalette
            } else {
                Command::NextPalette
            };
            dispatch_cmd(&commands, &cmd, &mut session, &mut title_dirty);
        }

        if window.is_key_pressed(Key::Up, KeyRepeat::Yes) {
            dispatch_cmd(&commands, &Command::SpeedUp, &mut session, &mut title_dirty);
        }
        if window.is_key_pressed(Key::Down, KeyRepeat::Yes) {
            dispatch_cmd(&commands, &Command::SpeedDown, &mut session, &mut title_dirty);
        }

        if window.is_key_pressed(Key::Equal, KeyRepeat::Yes)
            || window.is_key_pressed(Key::NumPadPlus, KeyRepeat::Yes)
            || window.is_key_pressed(Key::RightBracket, KeyRepeat::Yes)
        {
            dispatch_cmd(
                &commands,
                &Command::IncreaseIterations,
                &mut session,
                &mut title_dirty,
            );
        }
        if window.is_key_pressed(Key::Minus, KeyRepeat::Yes)
            || window.is_key_pressed(Key::NumPadMinus, KeyRepeat::Yes)
            || window.is_key_pressed(Key::LeftBracket, KeyRepeat::Yes)
        {
            dispatch_cmd(
                &commands,
                &Command::DecreaseIterations,
                &mut session,
                &mut title_dirty,
            );
        }

        let zoom_in = window.get_mouse_down(MouseButton::Left);
        let zoom_out = window.get_mouse_down(MouseButton::Right);
        let had_auto_zoom = session.auto_zoom().is_some();
        let focus_px = window
            .get_mouse_pos(MouseMode::Clamp)
            .map(|(mx, my)| (mx as f64, my as f64));

        let tick = session.step_frame(
            zoom_in,
            zoom_out,
            focus_px,
            engine.width(),
            engine.height(),
            dt,
        );

        if (zoom_in || zoom_out) && had_auto_zoom && session.auto_zoom().is_none() {
            title_dirty = true;
            println!("Auto-zoom cancelled by mouse input.");
        }

        if tick.auto_zoom_finished {
            title_dirty = true;
            println!(
                "Auto-zoom reached target (span {:.3e}, zoom {:.3e}x).",
                session.viewport().span_x,
                session.viewport().zoom_factor()
            );
        }

        let will_render = session.needs_render(engine.has_pending_work());
        session.sync_to_engine(&mut engine, will_render);

        if will_render {
            let rect = session
                .viewport()
                .complex_rect(engine.width(), engine.height());
            let budget = if tick.moved || zoom_in || zoom_out || session.auto_zoom().is_some() {
                Some(FRAME_TIME_BUDGET)
            } else {
                None
            };

            let t0 = Instant::now();
            let stats = engine.render_frame(rect, budget);
            let frame_ms = t0.elapsed().as_secs_f64() * 1000.0;
            session.record_frame_stats(stats, frame_ms);
        }

        if title_dirty || now.duration_since(last_title_update) >= Duration::from_millis(120) {
            let stats = session.last_stats();
            let mode = if stats.used_perturbation {
                "PERT"
            } else {
                "f64"
            };
            let pal_name = session.active_palette_name();
            let smooth_tag = if session.state().palette.smooth_coloring {
                "sm"
            } else {
                "di"
            };
            let auto_tag = if session.auto_zoom().is_some() {
                "|AUTO"
            } else {
                ""
            };
            let title = format!(
                "xaos-rs [{mode}|{pal_name}|{smooth_tag}{auto_tag}] | {:.1} ms | {:.2e}x | spd {:.2}x | iter {} | reuse {:.0}% | g={}",
                session.last_frame_ms(),
                session.viewport().zoom_factor(),
                session.kinematics().speed_multiplier(),
                stats.max_iterations,
                stats.reuse_percent(),
                stats.effective_guess_range,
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
