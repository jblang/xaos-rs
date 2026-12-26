// SPDX-License-Identifier: GPL-2.0-or-later
//! Export subcommands coexist with the existing interactive CLI.
use clap::{Args, Parser, Subcommand};
use std::path::PathBuf;
use std::sync::atomic::AtomicBool;
use xaos_core::{
    nav::SessionState,
    scene::{SceneFile, SceneMeta},
};
use xaos_headless::export::{
    anim::{export_animation, AnimExportOptions},
    export_image, ImageExportOptions, ProgressUpdate,
};
use xaos_headless::files::FractalFile;

#[derive(Parser)]
#[command(name = "xaos-rs", about = "Offline fractal rendering and file conversion")]
struct Cli {
    #[command(subcommand)]
    command: RenderCommand,
}
#[derive(Subcommand)]
enum RenderCommand {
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
        /// Pipe frames to ffmpeg instead of writing PNGs. Requires ffmpeg on PATH.
        #[arg(long)]
        video: Option<PathBuf>,
        #[arg(long, default_value = "en-US")]
        locale: String,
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

pub fn run(args: impl IntoIterator<Item = std::ffi::OsString>) -> Result<(), String> {
    let cli = Cli::try_parse_from(args).map_err(|e| e.to_string())?;
    let cancel = AtomicBool::new(false);
    let progress = |p: ProgressUpdate| {
        if let Some(total) = p.total {
            eprint!("\r{}: {}/{}", p.message, p.completed, total);
        } else {
            eprint!("\r{}: {} frames", p.message, p.completed);
        }
    };
    match cli.command {
        RenderCommand::RenderImage {
            scene,
            output,
            image,
        } => {
            let scene = FractalFile::open_position(&scene)?.print_warnings();
            export_image(&output, &scene, &image.into(), None, &cancel, &progress)?;
            eprintln!("\nSaved {}", output.display());
        }
        RenderCommand::RenderAnim {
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
        RenderCommand::Convert { input, output } => {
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

/// Handle before GUI startup, including builds without a GUI feature.
pub fn handle_if_requested() {
    if std::env::args()
        .nth(1)
        .is_some_and(|a| ["render-image", "render-anim", "convert"].contains(&a.as_str()))
    {
        let args: Vec<_> = std::env::args_os().collect();
        if args.iter().any(|a| a == "--help" || a == "-h") {
            let _ = Cli::parse_from(args);
            std::process::exit(0);
        }
        match run(args) {
            Ok(()) => std::process::exit(0),
            Err(e) => {
                eprintln!("{e}");
                std::process::exit(1);
            }
        }
    }
}
