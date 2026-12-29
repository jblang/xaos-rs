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

//! Full-quality, display-independent image and deterministic animation export.

pub mod anim;
pub mod julia_inset;
pub mod overlay;
pub mod png_io;
pub mod tiled;
pub mod video;

use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering};
use xaos_core::overlay::OverlayScene;
use xaos_core::scene::SceneFile;

#[derive(Clone, Debug, serde::Serialize, serde::Deserialize, PartialEq, Eq)]
pub struct ImageExportOptions {
    pub width: usize,
    pub height: usize,
    /// Samples along each pixel axis: 1, 2, or 4.
    pub aa: usize,
    pub tile_size: usize,
    pub sixteen_bit: bool,
    /// Disables periodicity shortcuts. Every pixel is evaluated even when false.
    pub slowmode: bool,
}

impl Default for ImageExportOptions {
    fn default() -> Self {
        Self {
            width: 1920,
            height: 1080,
            aa: 1,
            tile_size: 256,
            sixteen_bit: false,
            slowmode: false,
        }
    }
}

impl ImageExportOptions {
    pub fn validate(&self) -> Result<(), String> {
        if self.width == 0 || self.height == 0 || self.width > 65536 || self.height > 65536 {
            return Err("image dimensions must be between 1 and 65536".into());
        }
        if ![1, 2, 4].contains(&self.aa) || !(1..=4096).contains(&self.tile_size) {
            return Err("AA must be 1, 2, or 4; tile size must be between 1 and 4096".into());
        }
        self.width
            .checked_mul(self.height)
            .and_then(|n| n.checked_mul(16))
            .ok_or("image dimensions overflow address space")?;
        Ok(())
    }
}

#[derive(Clone, Debug)]
pub struct ProgressUpdate {
    pub completed: u64,
    pub total: Option<u64>,
    pub message: String,
}

pub trait ExportProgress: Send + Sync {
    fn update(&self, progress: ProgressUpdate);
}
impl<F: Fn(ProgressUpdate) + Send + Sync> ExportProgress for F {
    fn update(&self, progress: ProgressUpdate) {
        self(progress);
    }
}

pub(crate) fn check_cancel(cancel: &AtomicBool) -> Result<(), String> {
    if cancel.load(Ordering::Acquire) {
        Err("Render cancelled".into())
    } else {
        Ok(())
    }
}

pub fn export_image(
    path: &Path,
    scene: &SceneFile,
    options: &ImageExportOptions,
    overlay: Option<&OverlayScene>,
    cancel: &AtomicBool,
    progress: &dyn ExportProgress,
) -> Result<(), String> {
    options.validate()?;
    check_cancel(cancel)?;
    let extension = path
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("png")
        .to_ascii_lowercase();
    if extension == "png" {
        return png_io::export_png(path, scene, options, overlay, cancel, progress);
    }
    let supported = (extension == "exr" && cfg!(feature = "hdr"))
        || (extension == "webp" && cfg!(feature = "extra-formats"));
    if !supported {
        return Err(format!("unsupported image format: {extension} (enable hdr for EXR or extra-formats for WebP)"));
    }
    // Optional formats use a full frame; PNG remains the bounded-memory poster path.
    #[cfg(any(feature = "hdr", feature = "extra-formats"))]
    {
        let mut renderer = tiled::TiledRenderer::new(scene, options, cancel)?;
        let mut pixels = renderer.render_frame(cancel)?;
        if let Some(scene_overlay) = overlay {
            overlay::CpuOverlay::new().paint_band(
                scene_overlay,
                &renderer.rect,
                scene.state.angle_rad,
                options.width,
                options.height,
                0,
                &mut pixels,
            );
        }
        let file = tempfile::NamedTempFile::new_in(
            path.parent()
                .filter(|p| !p.as_os_str().is_empty())
                .unwrap_or(Path::new(".")),
        )
        .map_err(|e| e.to_string())?;
        match extension.as_str() {
            #[cfg(feature = "hdr")]
            "exr" => {
                use xaos_core::palette::oklab::srgb_to_linear;
                exr::prelude::write_rgb_file(file.path(), options.width, options.height, |x, y| {
                    let c = pixels[y * options.width + x];
                    (
                        srgb_to_linear((c >> 16) as u8),
                        srgb_to_linear((c >> 8) as u8),
                        srgb_to_linear(c as u8),
                    )
                })
                .map_err(|e| e.to_string())?;
            }
            #[cfg(feature = "extra-formats")]
            "webp" => {
                let rgba = png_io::rgba_bytes(&pixels);
                image::codecs::webp::WebPEncoder::new_lossless(file.as_file())
                    .encode(
                        &rgba,
                        options.width as u32,
                        options.height as u32,
                        image::ExtendedColorType::Rgba8,
                    )
                    .map_err(|e| e.to_string())?;
            }
            _ => return Err(format!("unsupported image format: {extension}")),
        }
        check_cancel(cancel)?;
        file.as_file().sync_all().map_err(|e| e.to_string())?;
        file.persist(path).map_err(|e| e.to_string())?;
        Ok(())
    }
    #[cfg(not(any(feature = "hdr", feature = "extra-formats")))]
    Err(format!(
        "unsupported image format: {extension} (enable hdr for EXR or extra-formats for WebP)"
    ))
}
