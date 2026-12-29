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

//! Streaming sRGB PNG output with lossless scene metadata and bounded imports.
use super::{
    check_cancel, overlay::CpuOverlay, tiled::TiledRenderer, ExportProgress, ImageExportOptions,
    ProgressUpdate,
};
use std::io::{BufWriter, Seek, Write};
use std::path::Path;
use std::sync::atomic::AtomicBool;
use xaos_core::overlay::OverlayScene;
use xaos_core::scene::SceneFile;
use xaos_core::xaos_files::is_xaos_file;

const MAX_METADATA: usize = 4 * 1024 * 1024;
const JSON_KEYWORD: &str = "xaos-json";
/// Where the original XaoS keeps the position of a PNG.
const XAOS_KEYWORD: &str = "Metadata";

pub fn rgba_bytes(pixels: &[u32]) -> Vec<u8> {
    let mut bytes = Vec::with_capacity(pixels.len() * 4);
    for &c in pixels {
        bytes.extend_from_slice(&[(c >> 16) as u8, (c >> 8) as u8, c as u8, 255]);
    }
    bytes
}

fn ascii_json(scene: &SceneFile) -> String {
    // zTXt is Latin-1. JSON Unicode escapes keep all metadata interoperable.
    let mut out = String::new();
    for c in scene.to_json().chars() {
        if c.is_ascii() {
            out.push(c);
        } else {
            for unit in c.encode_utf16(&mut [0; 2]) {
                out.push_str(&format!("\\u{unit:04x}"));
            }
        }
    }
    out
}

pub fn encoder<W: Write>(
    writer: W,
    scene: &SceneFile,
    options: &ImageExportOptions,
) -> Result<png::Writer<W>, String> {
    options.validate()?;
    let mut encoder = png::Encoder::new(writer, options.width as u32, options.height as u32);
    encoder.set_color(png::ColorType::Rgba);
    encoder.set_depth(if options.sixteen_bit {
        png::BitDepth::Sixteen
    } else {
        png::BitDepth::Eight
    });
    encoder.set_source_srgb(png::SrgbRenderingIntent::Perceptual);
    let json = ascii_json(scene);
    if json.len() > MAX_METADATA {
        return Err("scene metadata exceeds 4 MiB".into());
    }
    encoder
        .add_ztxt_chunk(JSON_KEYWORD.into(), json)
        .map_err(|e| e.to_string())?;
    encoder.write_header().map_err(|e| e.to_string())
}

fn band_bytes(pixels: &[u32], sixteen_bit: bool) -> Vec<u8> {
    let rgba = rgba_bytes(pixels);
    if sixteen_bit {
        rgba.into_iter().flat_map(|c| [c, c]).collect()
    } else {
        rgba
    }
}

pub fn export_png(
    path: &Path,
    scene: &SceneFile,
    options: &ImageExportOptions,
    overlay: Option<&OverlayScene>,
    cancel: &AtomicBool,
    progress: &dyn ExportProgress,
) -> Result<(), String> {
    let mut renderer = TiledRenderer::new(scene, options, cancel)?;
    let rect = renderer.rect.clone();
    let parent = path
        .parent()
        .filter(|p| !p.as_os_str().is_empty())
        .unwrap_or(Path::new("."));
    let mut temp = tempfile::NamedTempFile::new_in(parent).map_err(|e| e.to_string())?;
    {
        let mut writer = encoder(BufWriter::new(temp.as_file_mut()), scene, options)?;
        {
            let mut stream = writer.stream_writer().map_err(|e| e.to_string())?;
            let mut compositor = CpuOverlay::new();
            renderer.render_bands(cancel, |y, band| {
                check_cancel(cancel)?;
                let mut composited;
                let pixels = if let Some(overlay) = overlay {
                    composited = band.to_vec();
                    compositor.paint_band(
                        overlay,
                        &rect,
                        scene.state.angle_rad,
                        options.width,
                        options.height,
                        y,
                        &mut composited,
                    );
                    &composited
                } else {
                    band
                };
                stream
                    .write_all(&band_bytes(pixels, options.sixteen_bit))
                    .map_err(|e| e.to_string())?;
                progress.update(ProgressUpdate {
                    completed: (y + band.len() / options.width) as u64,
                    total: Some(options.height as u64),
                    message: "Rendering image".into(),
                });
                Ok(())
            })?;
            stream.finish().map_err(|e| e.to_string())?;
        }
        writer.finish().map_err(|e| e.to_string())?;
    }
    check_cancel(cancel)?;
    temp.as_file().sync_all().map_err(|e| e.to_string())?;
    temp.persist(path).map_err(|e| e.to_string())?;
    Ok(())
}

pub fn write_frame(
    path: &Path,
    scene: &SceneFile,
    options: &ImageExportOptions,
    pixels: &[u32],
) -> Result<(), String> {
    if pixels.len() != options.width * options.height {
        return Err("invalid frame buffer size".into());
    }
    let mut temp = tempfile::NamedTempFile::new_in(path.parent().unwrap_or(Path::new(".")))
        .map_err(|e| e.to_string())?;
    {
        let mut writer = encoder(BufWriter::new(temp.as_file_mut()), scene, options)?;
        writer
            .write_image_data(&band_bytes(pixels, options.sixteen_bit))
            .map_err(|e| e.to_string())?;
        writer.finish().map_err(|e| e.to_string())?;
    }
    temp.as_file().sync_all().map_err(|e| e.to_string())?;
    temp.persist(path).map_err(|e| e.to_string())?;
    Ok(())
}

/// A scene stored in a PNG.
pub enum Embedded {
    /// JSON from this program.
    Json(String),
    /// Commands from the original XaoS, as in a `.xpf` file.
    Xaos(String),
}

/// Reads the scene stored in a PNG, and prefers the one from this program.
pub fn read_scene<R: std::io::BufRead + Seek>(input: R) -> Result<Embedded, String> {
    // read_info stops at IDAT; no allocation for a potentially huge image is needed.
    let decoder = png::Decoder::new_with_limits(
        input,
        png::Limits {
            bytes: MAX_METADATA * 2,
        },
    );
    let reader = decoder
        .read_info()
        .map_err(|e| format!("invalid PNG: {e}"))?;
    let info = reader.info();
    if let Some(json) = text_chunk(info, JSON_KEYWORD)? {
        return Ok(Embedded::Json(json));
    }
    match text_chunk(info, XAOS_KEYWORD)? {
        Some(text) if is_xaos_file(text.as_bytes()) => Ok(Embedded::Xaos(text)),
        _ => Err("This PNG doesn't contain a XaoS scene".into()),
    }
}

/// PNG has three kinds of text. XaoS leaves the choice to Qt.
fn text_chunk(info: &png::Info, keyword: &str) -> Result<Option<String>, String> {
    let text = if let Some(chunk) = info
        .compressed_latin1_text
        .iter()
        .find(|chunk| chunk.keyword == keyword)
    {
        let mut chunk = chunk.clone();
        chunk
            .decompress_text_with_limit(MAX_METADATA)
            .and_then(|()| chunk.get_text())
            .map_err(|e| e.to_string())?
    } else if let Some(chunk) = info
        .uncompressed_latin1_text
        .iter()
        .find(|chunk| chunk.keyword == keyword)
    {
        chunk.text.clone()
    } else if let Some(chunk) = info
        .utf8_text
        .iter()
        .find(|chunk| chunk.keyword == keyword)
    {
        let mut chunk = chunk.clone();
        chunk
            .decompress_text_with_limit(MAX_METADATA)
            .and_then(|()| chunk.get_text())
            .map_err(|e| e.to_string())?
    } else {
        return Ok(None);
    };
    if text.len() > MAX_METADATA {
        return Err("scene metadata exceeds 4 MiB".into());
    }
    Ok(Some(text))
}
