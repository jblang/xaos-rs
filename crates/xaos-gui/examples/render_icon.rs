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

//! Regenerate the icon from `assets/icon.xaos` with
//! `cargo run --release -p xaos-gui --example render_icon`.
//! Pass a saved scene after `--` to replace the bundled scene and both PNGs.
//!
//! Keep an unmasked 1024px source for Apple's current asset-catalog/Icon Composer
//! workflow. The direct NSApplication PNG path needs its own rounded silhouette,
//! using the classic Mac template's 824px body and 100px transparent margins.
//! https://developer.apple.com/design/human-interface-guidelines/app-icons/

use std::path::PathBuf;
use std::sync::atomic::AtomicBool;

use eframe::icon_data::IconDataExt;
use xaos_core::scene::SceneFile;
use xaos_headless::export::{tiled::TiledRenderer, ImageExportOptions};
use xaos_headless::files::FractalFile;
use xaos_headless::rgba::pack_truecolor_to_rgba;

const CANVAS_SIZE: usize = 1024;
const BODY_SIZE: usize = 824;
const PADDING: usize = (CANVAS_SIZE - BODY_SIZE) / 2;

fn render_snapshot(scene: &SceneFile, size: usize) -> Result<Vec<u8>, String> {
    let options = ImageExportOptions {
        width: size,
        height: size,
        aa: 2,
        ..Default::default()
    };
    let cancel = AtomicBool::new(false);
    let pixels = TiledRenderer::new(scene, &options, &cancel)?.render_frame(&cancel)?;
    let mut rgba = Vec::new();
    pack_truecolor_to_rgba(&pixels, &mut rgba);
    Ok(rgba)
}

/// Supersample a continuous-corner superellipse, avoiding circular corner arcs.
fn squircle_alpha(x: usize, y: usize) -> u8 {
    const SAMPLES: usize = 4;
    let half = BODY_SIZE as f64 / 2.0;
    let mut covered = 0;
    for sy in 0..SAMPLES {
        for sx in 0..SAMPLES {
            let dx = ((x as f64 + (sx as f64 + 0.5) / SAMPLES as f64 - half) / half).abs();
            let dy = ((y as f64 + (sy as f64 + 0.5) / SAMPLES as f64 - half) / half).abs();
            if dx.powi(5) + dy.powi(5) <= 1.0 {
                covered += 1;
            }
        }
    }
    ((covered * 255 + SAMPLES * SAMPLES / 2) / (SAMPLES * SAMPLES)) as u8
}

fn encode_png(rgba: Vec<u8>) -> std::io::Result<Vec<u8>> {
    let icon = egui::IconData {
        rgba,
        width: CANVAS_SIZE as u32,
        height: CANVAS_SIZE as u32,
    };
    icon.to_png_bytes().map_err(std::io::Error::other)
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let assets = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("assets");
    let bundled = assets.join("icon.xaos");
    let mut args = std::env::args_os().skip(1);
    let input = args.next().map(PathBuf::from);
    if args.next().is_some() {
        return Err("usage: render_icon [POSITION.xaos]".into());
    }
    let scene = FractalFile::open_position(input.as_ref().unwrap_or(&bundled))?.print_warnings();
    let source_png = encode_png(render_snapshot(&scene, CANVAS_SIZE)?)?;

    let snapshot = render_snapshot(&scene, BODY_SIZE)?;
    let mut rgba = vec![0; CANVAS_SIZE * CANVAS_SIZE * 4];
    for y in 0..BODY_SIZE {
        for x in 0..BODY_SIZE {
            let alpha = squircle_alpha(x, y);
            if alpha == 0 {
                continue;
            }
            let source = (y * BODY_SIZE + x) * 4;
            let target = ((y + PADDING) * CANVAS_SIZE + x + PADDING) * 4;
            rgba[target..target + 3].copy_from_slice(&snapshot[source..source + 3]);
            rgba[target + 3] = alpha;
        }
    }
    // Finish both renders and writes before replacing any bundled asset.
    let staging = tempfile::tempdir_in(&assets)?;
    let stage = staging.path();
    std::fs::write(stage.join("icon-source.png"), source_png)?;
    std::fs::write(stage.join("icon.png"), encode_png(rgba)?)?;
    if input.is_some() {
        std::fs::write(stage.join("icon.xaos"), scene.to_json())?;
        std::fs::rename(stage.join("icon.xaos"), bundled)?;
    }
    for name in ["icon-source.png", "icon.png"] {
        std::fs::rename(stage.join(name), assets.join(name))?;
    }
    println!(
        "Rendered square source and padded squircle icon to {}",
        assets.display()
    );
    Ok(())
}
