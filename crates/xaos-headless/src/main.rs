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

//! The command line program: rendering, conversion, scripts and the speed test without a window.

use clap::{Args, Parser, Subcommand};
use std::path::PathBuf;
use std::process::ExitCode;
use std::sync::atomic::AtomicBool;
use xaos_core::{
    nav::{SessionController, SessionState},
    overlay::OverlayScene,
    scene::{SceneFile, SceneMeta},
};
use xaos_headless::export::{
    anim::{export_animation, AnimExportOptions},
    export_image, ImageExportOptions, ProgressUpdate,
};
use xaos_headless::files::FractalFile;
use xaos_headless::i18n::Localizer;
use xaos_headless::scripting::ScriptRuntime;
use xaos_headless::speedtest::{
    print_full_speedtest_report, print_speedtest_report, run_speedtest, run_speedtest_full,
    SpeedtestConfig,
};

#[derive(Parser)]
#[command(name = "xaos-cli", about = "Render fractals, convert files and run scripts without a window")]
struct Cli {
    #[command(subcommand)]
    command: Task,
}
#[derive(Subcommand)]
enum Task {
    /// Render a scene at full quality without opening a window.
    RenderImage {
        #[arg(long)]
        scene: PathBuf,
        #[arg(short = 'o', long)]
        output: PathBuf,
        #[command(flatten)]
        image: ImageArgs,
    },
    /// Render JavaScript using a deterministic virtual clock.
    RenderAnim {
        #[arg(long)]
        script: PathBuf,
        #[arg(long)]
        scene: Option<PathBuf>,
        #[arg(short = 'o', long, default_value = "frames")]
        output: PathBuf,
        #[command(flatten)]
        image: ImageArgs,
        #[arg(long, default_value_t = 60.0)]
        fps: f64,
        #[arg(long)]
        duration: Option<f64>,
        #[arg(long, default_value_t = 216_000)]
        max_frames: u64,
        #[arg(long)]
        resume: bool,
        /// Pipe frames to ffmpeg instead of writing PNGs. Requires ffmpeg on PATH or beside this program.
        #[arg(long)]
        video: Option<PathBuf>,
        #[arg(long, default_value = "en-US")]
        locale: String,
    },
    /// Evaluate JavaScript in a new session and print the result.
    Eval { code: String },
    /// Measure the speed of the engine at 800×600.
    Speedtest {
        /// Add 4K, filters, distance estimation and arbitrary precision.
        #[arg(long)]
        full: bool,
    },
    /// Convert a XaoS .xpf or .xaf file to a .xaos position or script.
    Convert {
        input: PathBuf,
        #[arg(short = 'o', long)]
        output: PathBuf,
    },
}
#[derive(Args)]
struct ImageArgs {
    #[arg(long, default_value_t = 1920)]
    width: usize,
    #[arg(long, default_value_t = 1080)]
    height: usize,
    #[arg(long, default_value_t = 1)]
    aa: usize,
    #[arg(long, default_value_t = 256)]
    tile_size: usize,
    /// Store the engine's sRGB colors in 16-bit PNG channels.
    #[arg(long)]
    sixteen_bit: bool,
    /// Disable periodicity shortcuts.
    #[arg(long, alias = "exact")]
    slowmode: bool,
}
impl From<ImageArgs> for ImageExportOptions {
    fn from(a: ImageArgs) -> Self {
        Self {
            width: a.width,
            height: a.height,
            aa: a.aa,
            tile_size: a.tile_size,
            sixteen_bit: a.sixteen_bit,
            slowmode: a.slowmode,
        }
    }
}

fn eval(code: &str) -> Result<(), String> {
    let mut runtime = ScriptRuntime::new();
    let mut session = SessionController::new();
    let mut overlay = OverlayScene::new();
    let locale = Localizer::for_locale("en-US").active_locale();
    let result = runtime.eval_repl(code, &mut session, &mut overlay, locale)?;
    for line in runtime.logs() {
        if !line.starts_with('>') && !line.starts_with("<-") {
            println!("{line}");
        }
    }
    if result != "undefined" {
        println!("{result}");
    }
    Ok(())
}

fn run(task: Task) -> Result<(), String> {
    let cancel = AtomicBool::new(false);
    let progress = |p: ProgressUpdate| {
        if let Some(total) = p.total {
            eprint!("\r{}: {}/{}", p.message, p.completed, total);
        } else {
            eprint!("\r{}: {} frames", p.message, p.completed);
        }
    };
    match task {
        Task::RenderImage {
            scene,
            output,
            image,
        } => {
            let scene = FractalFile::open_position(&scene)?.print_warnings();
            export_image(&output, &scene, &image.into(), None, &cancel, &progress)?;
            eprintln!("\nSaved {}", output.display());
        }
        Task::RenderAnim {
            script,
            scene,
            output,
            image,
            fps,
            duration,
            max_frames,
            resume,
            video,
            locale,
        } => {
            let scene = match scene {
                Some(path) => FractalFile::open_position(&path)?.print_warnings(),
                None => {
                    SceneFile::from_session_state(SessionState::default(), SceneMeta::default())
                }
            };
            let source = FractalFile::open_script(&script)?.print_warnings();
            let options = AnimExportOptions {
                image: image.into(),
                fps,
                duration,
                max_frames,
                resume,
                video,
                locale,
            };
            let report = export_animation(&output, &scene, &source, &options, &cancel, &progress)?;
            eprintln!(
                "\nRendered {} frames ({} evaluated, {} duplicated, {} resumed)",
                report.frames,
                report.evaluated_frames,
                report.deduplicated_frames,
                report.resumed_frames
            );
        }
        Task::Eval { code } => eval(&code)?,
        Task::Speedtest { full: false } => {
            print_speedtest_report(&run_speedtest(SpeedtestConfig::default()));
        }
        Task::Speedtest { full: true } => {
            print_full_speedtest_report(&run_speedtest_full(SpeedtestConfig::default()));
        }
        Task::Convert { input, output } => {
            if output
                .extension()
                .is_some_and(|ext| ext.eq_ignore_ascii_case("xpf") || ext.eq_ignore_ascii_case("xaf"))
            {
                return Err("Can't write .xpf and .xaf files, only open them".into());
            }
            let file = FractalFile::open(&input, &SessionState::default())?.print_warnings();
            std::fs::write(&output, file.to_text())
                .map_err(|e| format!("Can't write '{}': {e}", output.display()))?;
            let kind = match file {
                FractalFile::Position(_) => "position",
                FractalFile::Script(_) => "script",
            };
            eprintln!("Saved {kind} {}", output.display());
        }
    }
    Ok(())
}

fn main() -> ExitCode {
    match run(Cli::parse().command) {
        Ok(()) => ExitCode::SUCCESS,
        Err(problem) => {
            eprintln!("{problem}");
            ExitCode::FAILURE
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use clap::CommandFactory;

    #[test]
    fn options_are_consistent() {
        Cli::command().debug_assert();
    }
}
