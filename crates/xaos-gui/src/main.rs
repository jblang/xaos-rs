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

use std::path::Path;

use xaos_core::nav::{decode_position_url, looks_like_position_url, SessionState};
use xaos_core::viewport::{parse_zoom_target, ZoomTarget};
use xaos_headless::files::FractalFile;

use xaos_gui::gui::XaosApp;

const APP_ICON_PNG: &[u8] = include_bytes!("../assets/icon.png");

/// What to open at startup.
struct Launch {
    target: Option<ZoomTarget>,
    state: Option<Box<SessionState>>,
    script: Option<(String, String)>,
}

fn print_usage() {
    eprintln!(
        "Usage: xaos-rs [OPTIONS]
  --zoom-to <X> <Y> [TARGET_SPAN]   Start at default view and zoom into (X, Y)
  --goto <X> <Y> [SPAN]             Jump directly to (X, Y) at SPAN (default 2.5)
  --x <X> --y <Y> [--span <SPAN>] [--zoom]
                                    Named target coordinates (--zoom animates)
  --url <POSITION_URL>              Open a shareable xaos-rs position URL directly
  <FILE>                            Open a position, script, exported PNG or XaoS file
  --scene <FILE> --script <FILE>    Open a position and run a script from there
  -h, --help                        Show this help message

To render, convert or run scripts without a window, use xaos-cli.

Controls:
  Left/Right hold: Zoom in/out   Middle-drag: Pan    Scroll: Zoom toward cursor
  Ctrl+Left/Right hold: Zoom out/in   Left+Right drag, Cmd+Drag (macOS): Pan
  Shift+Drag: Rotatable Zoom Box Alt+Drag: Rotate    Tab: Zen Mode
  F11: Fullscreen                Cmd/Ctrl+B: Inspector  Cmd/Ctrl+K: Command Palette
  Cmd/Ctrl+Z / U: Undo           Cmd/Ctrl+Shift+Z: Redo
  Cmd/Ctrl+Shift+J: JS Console   A: Autopilot        G: Cartesian grid
  V: Hide messages               Z: Interrupt calc   Cmd/Ctrl+,: Settings
  0-9, Shift+A to V: Formulas    R: Recalculate
  D/P: Default/random palette    +/-: Shift palette  Y/Shift+Y: Cycle/reverse
  Left/Right: Iterations, or the speed of cycling or rotation while it runs
  Up/Down: Zoom speed            K: Periodicity      H: Help
  X: Random example   B/T/W: Motion blur/rotation/3D   .: Pause script
  S/E/C/F/I: Menus for file, filters, outside, inside, plane
  [/]: Previous/next palette     Shift+Z: Reset view
  Space/Esc: Cancel auto-zoom"
    );
}

/// Opens a position, script, PNG or XaoS file. Its contents decide which of the two results it sets.
fn open_file(
    path: &str,
    state: &mut Option<Box<SessionState>>,
    script: &mut Option<(String, String)>,
) -> Result<(), String> {
    match FractalFile::open(Path::new(path), &SessionState::default())?.print_warnings() {
        FractalFile::Position(scene) => *state = Some(Box::new(scene.state)),
        FractalFile::Script(source) => *script = Some((path.to_string(), source)),
    }
    Ok(())
}

fn parse_args() -> Result<Launch, String> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let mut x_arg: Option<String> = None;
    let mut y_arg: Option<String> = None;
    let mut span_arg: Option<String> = None;
    let mut zoom_mode = false;
    let mut saw_target = false;

    let mut i = 0;
    let mut url_state: Option<Box<SessionState>> = None;
    let mut script: Option<(String, String)> = None;
    while i < args.len() {
        match args[i].as_str() {
            "-h" | "--help" => {
                print_usage();
                std::process::exit(0);
            }
            "--url" => {
                i += 1;
                let url = args
                    .get(i)
                    .ok_or_else(|| "--url requires a position URL".to_string())?;
                url_state = Some(Box::new(decode_position_url(url)?));
                i += 1;
            }
            flag @ ("--scene" | "--script") => {
                let path = args
                    .get(i + 1)
                    .ok_or_else(|| format!("{flag} requires a file"))?;
                open_file(path, &mut url_state, &mut script)?;
                i += 2;
            }
            other if looks_like_position_url(other) && !other.starts_with("--") => {
                url_state = Some(Box::new(decode_position_url(other)?));
                i += 1;
            }
            path if !path.starts_with('-') && Path::new(path).is_file() => {
                open_file(path, &mut url_state, &mut script)?;
                i += 1;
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
        return Ok(Launch {
            target: None,
            state: url_state,
            script,
        });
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
    let target = parse_zoom_target(&spec)?;
    Ok(Launch {
        target: Some(target),
        state: url_state,
        script,
    })
}

fn main() -> eframe::Result<()> {
    let launch = parse_args().unwrap_or_else(|problem| {
        eprintln!("error: {problem}");
        print_usage();
        std::process::exit(2);
    });

    #[cfg(target_os = "macos")]
    xaos_gui::gui::platform::disable_window_tabs();

    let options = eframe::NativeOptions {
        renderer: eframe::Renderer::Wgpu,
        viewport: egui::ViewportBuilder::default()
            .with_title("XaoS")
            .with_icon(eframe::icon_data::from_png_bytes(APP_ICON_PNG).expect("valid bundled icon"))
            .with_inner_size([1280.0, 800.0])
            .with_min_inner_size([480.0, 320.0])
            .with_drag_and_drop(true),
        ..Default::default()
    };

    eframe::run_native(
        "xaos-rs",
        options,
        Box::new(move |cc| {
            #[cfg(target_os = "macos")]
            xaos_gui::gui::platform::set_application_icon(APP_ICON_PNG);
            Ok(Box::new(XaosApp::new(
                cc,
                launch.target,
                launch.state.map(|state| *state),
                launch.script,
            )))
        }),
    )
}
