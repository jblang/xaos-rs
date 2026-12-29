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

//! Fixed virtual-clock animation, state deduplication, and atomic checkpoints.
use super::{
    check_cancel, julia_inset, overlay::CpuOverlay, png_io, tiled::TiledRenderer, video::VideoPipe,
    ExportProgress, ImageExportOptions, ProgressUpdate,
};
use crate::{i18n::Localizer, scripting::ScriptRuntime};
use serde::{Deserialize, Serialize};
use std::fs;
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;
use xaos_core::filters::MotionBlurFilter;
use xaos_core::nav::SessionController;
use xaos_core::overlay::OverlayScene;
use xaos_core::scene::SceneFile;
use xaos_core::zoom::WorkerPool;

#[derive(Clone, Debug)]
pub struct AnimExportOptions {
    pub image: ImageExportOptions,
    pub fps: f64,
    pub duration: Option<f64>,
    pub max_frames: u64,
    pub resume: bool,
    pub video: Option<PathBuf>,
    pub locale: String,
}
impl Default for AnimExportOptions {
    fn default() -> Self {
        Self {
            image: ImageExportOptions::default(),
            fps: 60.0,
            duration: None,
            max_frames: 216_000,
            resume: false,
            video: None,
            locale: "en-US".into(),
        }
    }
}

#[derive(Default, Debug)]
pub struct AnimExportReport {
    pub frames: u64,
    pub evaluated_frames: u64,
    pub deduplicated_frames: u64,
    pub resumed_frames: u64,
}

#[derive(Serialize, Deserialize)]
struct Checkpoint {
    version: u32,
    identity: String,
    /// Checksum of each atomically committed PNG; no pixel copies for comparison.
    frames: Vec<u64>,
    complete: bool,
}

fn hash_bytes(bytes: &[u8]) -> u64 {
    bytes.iter().fold(0xcbf29ce484222325_u64, |h, b| {
        (h ^ *b as u64).wrapping_mul(0x100000001b3)
    })
}
fn file_hash(path: &Path) -> Result<u64, String> {
    let mut f = fs::File::open(path).map_err(|e| e.to_string())?;
    let mut h = 0xcbf29ce484222325_u64;
    let mut buf = [0; 65536];
    loop {
        let n = f.read(&mut buf).map_err(|e| e.to_string())?;
        if n == 0 {
            break;
        }
        for b in &buf[..n] {
            h = (h ^ *b as u64).wrapping_mul(0x100000001b3);
        }
    }
    Ok(h)
}
fn save_checkpoint(path: &Path, checkpoint: &Checkpoint) -> Result<(), String> {
    let mut file =
        tempfile::NamedTempFile::new_in(path.parent().unwrap()).map_err(|e| e.to_string())?;
    serde_json::to_writer(file.as_file_mut(), checkpoint).map_err(|e| e.to_string())?;
    file.flush().map_err(|e| e.to_string())?;
    file.as_file().sync_all().map_err(|e| e.to_string())?;
    file.persist(path).map_err(|e| e.to_string())?;
    Ok(())
}
fn frame_path(dir: &Path, index: u64) -> PathBuf {
    dir.join(format!("frame{index:04}.png"))
}

pub fn export_animation(
    directory: &Path,
    initial_scene: &SceneFile,
    source: &str,
    options: &AnimExportOptions,
    cancel: &AtomicBool,
    progress: &dyn ExportProgress,
) -> Result<AnimExportReport, String> {
    options.image.validate()?;
    if !cfg!(feature = "scripting") {
        return Err("animation export requires the scripting feature".into());
    }
    if !options.fps.is_finite()
        || options.fps <= 0.0
        || options.fps > 1000.0
        || options.max_frames == 0
    {
        return Err("FPS must be in (0, 1000] and max-frames must be positive".into());
    }
    if options.duration.is_some_and(|n| !n.is_finite() || n <= 0.0) {
        return Err("duration must be finite and positive".into());
    }
    if options.resume && options.video.is_some() {
        return Err("video piping cannot resume; resume a PNG sequence instead".into());
    }
    check_cancel(cancel)?;
    let identity = serde_json::to_string(&(
        15, // Renderer revision: raise it when frames can change, so that old ones aren't resumed.
        initial_scene.to_json(),
        source,
        &options.image,
        options.fps,
        options.duration,
        &options.locale,
    ))
    .map_err(|e| e.to_string())?;
    let identity = format!("{:016x}", hash_bytes(identity.as_bytes()));
    let manifest = directory.join("xaos-render.json");
    let mut checkpoint = Checkpoint {
        version: 1,
        identity: identity.clone(),
        frames: Vec::new(),
        complete: false,
    };
    let mut resume_index = 0;
    if options.video.is_none() {
        fs::create_dir_all(directory).map_err(|e| e.to_string())?;
        if options.resume {
            let metadata = fs::metadata(&manifest).map_err(|e| format!("cannot resume: {e}"))?;
            if metadata.len() > 32 * 1024 * 1024 {
                return Err("checkpoint too large".into());
            }
            checkpoint = serde_json::from_slice(&fs::read(&manifest).map_err(|e| e.to_string())?)
                .map_err(|e| format!("invalid checkpoint: {e}"))?;
            if checkpoint.version != 1 || checkpoint.identity != identity {
                return Err(
                    "renderer version, resume options, scene, or script differ from the checkpoint"
                        .into(),
                );
            }
            for (i, checksum) in checkpoint.frames.iter().enumerate() {
                check_cancel(cancel)?;
                if file_hash(&frame_path(directory, i as u64)).ok() != Some(*checksum) {
                    break;
                }
                resume_index += 1;
            }
            if checkpoint.complete && resume_index == checkpoint.frames.len() {
                return Ok(AnimExportReport {
                    frames: resume_index as u64,
                    resumed_frames: resume_index as u64,
                    ..Default::default()
                });
            }
            checkpoint.frames.truncate(resume_index);
            checkpoint.complete = false;
        } else if manifest.exists()
            || fs::read_dir(directory)
                .map_err(|e| e.to_string())?
                .filter_map(Result::ok)
                .any(|entry| {
                    entry
                        .file_name()
                        .to_str()
                        .is_some_and(|s| s.starts_with("frame") && s.ends_with(".png"))
                })
        {
            return Err(
                "output directory already contains a render; use --resume or a new directory"
                    .into(),
            );
        }
        save_checkpoint(&manifest, &checkpoint)?;
    }
    let mut video_temp = if let Some(path) = &options.video {
        let parent = path
            .parent()
            .filter(|p| !p.as_os_str().is_empty())
            .unwrap_or(Path::new("."));
        Some(
            tempfile::Builder::new()
                .suffix(".mp4")
                .tempfile_in(parent)
                .map_err(|e| e.to_string())?,
        )
    } else {
        None
    };
    let mut video = if let Some(temp) = &video_temp {
        Some(VideoPipe::new(
            temp.path(),
            options.image.width,
            options.image.height,
            options.fps,
        )?)
    } else {
        None
    };
    let mut runtime = ScriptRuntime::for_offline();
    let mut session = SessionController::with_state(initial_scene.state.clone());
    let mut overlay = OverlayScene::new();
    let locale = Localizer::for_locale(&options.locale).active_locale();
    runtime.load_script(
        "Offline export",
        source,
        &mut session,
        &mut overlay,
        locale,
    )?;
    let mut report = AnimExportReport {
        resumed_frames: resume_index as u64,
        ..Default::default()
    };
    let dt = 1.0 / options.fps;
    let explicit_frames = options
        .duration
        .map(|n| (n * options.fps).ceil().max(1.0) as u64);
    let limit = explicit_frames
        .unwrap_or(options.max_frames)
        .min(options.max_frames);
    let progress_total = explicit_frames.or_else(|| {
        runtime.total_duration_secs().map(|secs| {
            ((secs * options.fps).ceil() as u64)
                .saturating_add(1)
                .min(limit)
        })
    });
    let pool = WorkerPool::new(std::thread::available_parallelism().map_or(1, |n| n.get()));
    let mut blur = MotionBlurFilter::default();
    let mut compositor = CpuOverlay::new();
    let mut previous_state = String::new();
    let mut rendered_state = String::new();
    let mut previous_output = 0;
    let mut previous_settled = true;
    let mut pixels = Vec::new();
    let mut inset = julia_inset::JuliaInset::default();
    let mut with_inset = Vec::new();
    let mut output = Vec::new();
    for index in 0..limit {
        check_cancel(cancel)?;
        if let Some(error) = runtime.last_error() {
            return Err(error.into());
        }
        let scene =
            SceneFile::from_session_state(session.state().clone(), initial_scene.meta.clone());
        let state_json = scene.to_json();
        // The Julia preview isn't part of a saved scene, but it's in the picture.
        let julia_seed = julia_inset::visible_seed(session.state());
        let picture = format!("{state_json}{julia_seed:?}");
        let changed = picture != previous_state;
        let temporal = scene.state.filters.motion_blur.enabled;
        if !temporal {
            blur.reset();
        }
        // Replay the virtual clock from zero when resuming. Temporal filters are
        // replayed too, preserving the accumulator exactly rather than approximating
        // it with an arbitrary finite warm-up window.
        if index >= resume_index as u64 || temporal {
            // Replaying a non-temporal frame can advance the script without
            // rendering it. Compare against the scene actually cached in pixels.
            if rendered_state != state_json {
                pixels =
                    TiledRenderer::new(&scene, &options.image, cancel)?.render_frame(cancel)?;
                rendered_state.clone_from(&state_json);
                report.evaluated_frames += 1;
            }
            let image = if let Some(seed) = julia_seed {
                with_inset.clone_from(&pixels);
                inset.draw(
                    session.state(),
                    seed,
                    session.active_palette(),
                    &options.image,
                    &mut with_inset,
                    cancel,
                )?;
                &with_inset
            } else {
                &pixels
            };
            if temporal {
                blur.config = scene.state.filters.motion_blur;
                output.resize(pixels.len(), 0);
                if changed
                    || !blur.step_toward_last_src_offline(
                        options.image.width,
                        options.image.height,
                        &mut output,
                        dt,
                        &pool,
                    )
                {
                    blur.apply_image_offline_dt(
                        options.image.width,
                        options.image.height,
                        image,
                        &mut output,
                        dt,
                        &pool,
                    );
                }
            } else {
                blur.reset();
                output.clone_from(image);
            }
            let signature = hash_bytes(format!("{picture}{overlay:?}").as_bytes());
            let dedup = index > 0
                && index >= resume_index as u64
                && !changed
                && signature == previous_output
                && (!temporal || (previous_settled && blur.is_settled()));
            if !dedup || video.is_some() {
                let rect = scene
                    .state
                    .viewport
                    .complex_rect(options.image.width, options.image.height);
                compositor.paint_band(
                    &overlay,
                    &rect,
                    scene.state.angle_rad,
                    options.image.width,
                    options.image.height,
                    0,
                    &mut output,
                );
            }
            if index >= resume_index as u64 {
                if let Some(video) = &mut video {
                    video.write_frame(&output)?;
                } else {
                    let path = frame_path(directory, index);
                    if dedup {
                        let mut temp = tempfile::NamedTempFile::new_in(directory)
                            .map_err(|e| e.to_string())?;
                        // Write via a fresh inode. A resumed target may be hard-linked to
                        // another frame; truncating it in place would corrupt that frame.
                        fs::copy(frame_path(directory, index - 1), temp.path())
                            .map_err(|e| e.to_string())?;
                        temp.flush().map_err(|e| e.to_string())?;
                        temp.as_file().sync_all().map_err(|e| e.to_string())?;
                        temp.persist(&path).map_err(|e| e.to_string())?;
                        report.deduplicated_frames += 1;
                    } else {
                        png_io::write_frame(&path, &scene, &options.image, &output)?;
                    }
                    checkpoint.frames.push(file_hash(&path)?);
                    save_checkpoint(&manifest, &checkpoint)?;
                }
            }
            previous_output = signature;
            previous_settled = blur.is_settled();
        }
        previous_state = picture;
        report.frames = index + 1;
        progress.update(ProgressUpdate {
            completed: index + 1,
            total: progress_total,
            message: if index < resume_index as u64 {
                "Replaying checkpoint"
            } else {
                "Rendering animation"
            }
            .into(),
        });
        if explicit_frames.is_none() && !runtime.is_running() {
            break;
        }
        if index + 1 < limit {
            overlay.tick(dt as f32);
            session.advance_continuous_effects(dt);
            // Like the UI's render worker, a finished fractal calculation still
            // has pending work while motion blur is converging. Scripts such as
            // mset.js use waitComplete to pace each iteration transition.
            // Cycling and continuous rotation never let the blur settle, so don't wait for it.
            let render_complete = !temporal || blur.is_settled() || session.effects_running();
            runtime.tick(dt, &mut session, &mut overlay, locale, render_complete);
        }
    }
    check_cancel(cancel)?;
    if let Some(error) = runtime.last_error() {
        return Err(error.into());
    }
    if report.frames == options.max_frames
        && (explicit_frames.is_some_and(|n| n > options.max_frames)
            || (explicit_frames.is_none() && runtime.is_running()))
    {
        return Err("animation reached --max-frames before completion; increase the limit or specify --duration".into());
    }
    if let Some(video) = video {
        video.finish()?;
    }
    if let Some(temp) = video_temp.take() {
        temp.persist(options.video.as_ref().unwrap())
            .map_err(|e| e.to_string())?;
    }
    if options.video.is_none() {
        checkpoint.complete = true;
        save_checkpoint(&manifest, &checkpoint)?;
    }
    Ok(report)
}
