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

use xaos_core::nav::{decode_position_url, looks_like_position_url, SessionController, SessionState};
use xaos_core::overlay::OverlayScene;
use xaos_core::scene::load_scene;
use xaos_core::viewport::{parse_zoom_target, ZoomTarget};
use xaos_desktop::gui::speedtest::{
    print_full_speedtest_report, print_speedtest_report, run_speedtest, run_speedtest_full,
    SpeedtestConfig,
};
use xaos_desktop::i18n::Localizer;
use xaos_desktop::scripting::ScriptRuntime;

#[cfg(feature = "gui")]
use xaos_desktop::gui::XaosApp;

#[cfg(feature = "gui")]
const APP_ICON_PNG: &[u8] = include_bytes!("../assets/icon.png");

#[cfg_attr(not(feature = "gui"), allow(dead_code))]
enum CliAction {
    RunGui {
        target: Option<ZoomTarget>,
        url_state: Option<Box<SessionState>>,
        script: Option<(String, String)>,
    },
    Eval(String),
    Speedtest {
        full: bool,
    },
}

fn print_usage() {
    eprintln!(
        "Usage: xaos-rs [OPTIONS]
  render-image --scene <SCENE> -o <IMAGE> [--width W --height H --aa 2]
                                    Render a full-quality image without a display
  render-anim --script <JS> -o <DIR> [--fps 60 --resume --video FILE.mp4]
                                    Render a deterministic animation without a display
  --zoom-to <X> <Y> [TARGET_SPAN]   Start at default view and zoom into (X, Y)
  --goto <X> <Y> [SPAN]             Jump directly to (X, Y) at SPAN (default 2.5)
  --x <X> --y <Y> [--span <SPAN>] [--zoom]
                                    Named target coordinates (--zoom animates)
  --url <POSITION_URL>              Open a shareable xaos-rs position URL directly
  --scene <FILE.xaos.json>          Open a versioned JSON scene file directly
  --script <FILE.js>                Run a JavaScript animation/tutorial on launch
  eval \"<JS_CODE>\"                  Evaluate JavaScript headlessly and print result
  --speedtest                       Run headless framebuffer/SIMD/perturbation/DP benchmark
  --speedtest-full                  Run extended 4K, rescaled, aux/DE, filter, and BigFixed benchmarks
  -h, --help                        Show this help message

Controls:
  Left/Right hold: Zoom in/out   Middle-drag: Pan    Scroll: Zoom toward cursor
  Shift+Drag: Rotatable Zoom Box Alt+Drag: Rotate    Tab / F: Zen Mode
  F11: Fullscreen                Cmd/Ctrl+B: Inspector  Cmd/Ctrl+K: Command Palette
  Cmd/Ctrl+Z / U: Undo           Cmd/Ctrl+Shift+Z / Shift+U: Redo
  Cmd/Ctrl+Shift+J: JS Console   A: Autopilot        G: Cartesian grid
  V: Hide messages               Z: Interrupt calc   Cmd/Ctrl+,: Preferences
  R: Reset                       D: Dump center coords  S: Smooth   C: Cycle
  P/Shift+P: Palette             +/-: Iterations        Up/Down: Zoom speed
  Space/Esc: Cancel auto-zoom"
    );
}

fn parse_cli_args() -> Result<CliAction, String> {
    #[cfg(feature = "cli")]
    xaos_desktop::export::cli::handle_if_requested();
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.is_empty() {
        return Ok(CliAction::RunGui {
            target: None,
            url_state: None,
            script: None,
        });
    }

    if args[0] == "eval" {
        let code = args
            .get(1)
            .ok_or_else(|| "eval requires a JavaScript snippet".to_string())?;
        return Ok(CliAction::Eval(code.clone()));
    }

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
            "--speedtest" => {
                return Ok(CliAction::Speedtest { full: false });
            }
            "--speedtest-full" => {
                return Ok(CliAction::Speedtest { full: true });
            }
            "--url" => {
                i += 1;
                let url = args
                    .get(i)
                    .ok_or_else(|| "--url requires a position URL".to_string())?;
                url_state = Some(Box::new(decode_position_url(url)?));
                i += 1;
            }
            "--scene" => {
                i += 1;
                let path = args
                    .get(i)
                    .ok_or_else(|| "--scene requires a file path".to_string())?;
                let scene = load_scene(Path::new(path))?;
                url_state = Some(Box::new(scene.state));
                i += 1;
            }
            "--script" => {
                i += 1;
                let path_s = args
                    .get(i)
                    .ok_or_else(|| "--script requires a .js file path".to_string())?;
                let src = std::fs::read_to_string(path_s)
                    .map_err(|e| format!("failed to read script '{path_s}': {e}"))?;
                script = Some((path_s.clone(), src));
                i += 1;
            }
            other if other.to_ascii_lowercase().ends_with(".js") && !other.starts_with("--") => {
                let src = std::fs::read_to_string(other)
                    .map_err(|e| format!("failed to read script '{other}': {e}"))?;
                script = Some((other.to_string(), src));
                i += 1;
            }
            other if other.to_ascii_lowercase().ends_with(".xaos.json") && !other.starts_with("--") => {
                let scene = load_scene(Path::new(other))?;
                url_state = Some(Box::new(scene.state));
                i += 1;
            }
            other if looks_like_position_url(other) && !other.starts_with("--") => {
                url_state = Some(Box::new(decode_position_url(other)?));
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
        return Ok(CliAction::RunGui {
            target: None,
            url_state,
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
    parse_zoom_target(&spec).map(|t| CliAction::RunGui {
        target: Some(t),
        url_state,
        script,
    })
}

fn run_headless_eval(code: &str) -> Result<(), String> {
    let mut rt = ScriptRuntime::new();
    let mut session = SessionController::new();
    let mut overlay = OverlayScene::new();
    let loc = Localizer::for_locale("en-US");
    let result = rt.eval_repl(code, &mut session, &mut overlay, &loc)?;
    for line in rt.logs() {
        if !line.starts_with('>') && !line.starts_with("<-") {
            println!("{line}");
        }
    }
    if result != "undefined" {
        println!("{result}");
    }
    Ok(())
}

#[cfg(feature = "gui")]
fn main() -> eframe::Result<()> {
    let (initial_target, initial_state, initial_script) = match parse_cli_args() {
        Ok(CliAction::Speedtest { full }) => {
            if full {
                let report = run_speedtest_full(SpeedtestConfig::default());
                print_full_speedtest_report(&report);
            } else {
                let report = run_speedtest(SpeedtestConfig::default());
                print_speedtest_report(&report);
            }
            return Ok(());
        }
        Ok(CliAction::Eval(code)) => {
            if let Err(err) = run_headless_eval(&code) {
                eprintln!("{err}");
                std::process::exit(1);
            }
            return Ok(());
        }
        Ok(CliAction::RunGui {
            target,
            url_state,
            script,
        }) => (target, url_state.map(|s| *s), script),
        Err(err) => {
            eprintln!("error: {err}");
            print_usage();
            std::process::exit(2);
        }
    };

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
            xaos_desktop::gui::platform::set_application_icon(APP_ICON_PNG);
            Ok(Box::new(XaosApp::new(
                cc,
                initial_target,
                initial_state,
                initial_script,
            )))
        }),
    )
}

#[cfg(not(feature = "gui"))]
fn main() {
    match parse_cli_args() {
        Ok(CliAction::Speedtest { full }) => {
            if full {
                let report = run_speedtest_full(SpeedtestConfig::default());
                print_full_speedtest_report(&report);
            } else {
                let report = run_speedtest(SpeedtestConfig::default());
                print_speedtest_report(&report);
            }
        }
        Ok(CliAction::Eval(code)) => {
            if let Err(err) = run_headless_eval(&code) {
                eprintln!("{err}");
                std::process::exit(1);
            }
        }
        Ok(CliAction::RunGui { .. }) => {
            eprintln!("xaos-rs was built without the 'gui' feature enabled.");
            std::process::exit(1);
        }
        Err(err) => {
            eprintln!("error: {err}");
            print_usage();
            std::process::exit(2);
        }
    }
}
