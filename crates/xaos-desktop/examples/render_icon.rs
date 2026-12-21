// SPDX-License-Identifier: GPL-2.0-or-later
// Copyright (C) 2026 J.B. Langston

//! Regenerate the icon snapshot with `cargo run -p xaos-desktop --example render_icon`.
//!
//! Keep an unmasked 1024px source for Apple's current asset-catalog/Icon Composer
//! workflow. The direct NSApplication PNG path needs its own rounded silhouette,
//! using the classic Mac template's 824px body and 100px transparent margins.
//! https://developer.apple.com/design/human-interface-guidelines/app-icons/

use std::path::Path;

use eframe::icon_data::IconDataExt;
use xaos_core::nav::SessionController;
use xaos_core::zoom::ZoomEngine;
use xaos_desktop::gui::render_thread::pack_truecolor_to_rgba;

const CANVAS_SIZE: usize = 1024;
const BODY_SIZE: usize = 824;
const PADDING: usize = (CANVAS_SIZE - BODY_SIZE) / 2;

fn render_snapshot(size: usize) -> Vec<u8> {
    let mut session = SessionController::new();
    // The icon uses smooth colors independently of the interactive UI's default.
    session.set_smooth_coloring(true);
    let state = session.state();
    let rect = state.viewport.complex_rect(size, size);
    let mut engine = ZoomEngine::new(
        size,
        size,
        state.calculation.to_mandelbrot_config(&state.viewport),
        session.active_palette().clone(),
    );
    session.sync_to_engine(&mut engine, true);
    loop {
        engine.render_frame(rect.clone(), None);
        if !engine.has_pending_work() {
            break;
        }
    }
    let mut rgba = Vec::new();
    pack_truecolor_to_rgba(engine.pixels(), &mut rgba);
    rgba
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

fn write_png(path: &Path, rgba: Vec<u8>) -> Result<(), Box<dyn std::error::Error>> {
    let icon = egui::IconData {
        rgba,
        width: CANVAS_SIZE as u32,
        height: CANVAS_SIZE as u32,
    };
    let png = icon.to_png_bytes().map_err(std::io::Error::other)?;
    std::fs::write(path, png)?;
    Ok(())
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let assets = Path::new(env!("CARGO_MANIFEST_DIR")).join("assets");
    write_png(
        &assets.join("icon-source.png"),
        render_snapshot(CANVAS_SIZE),
    )?;

    let snapshot = render_snapshot(BODY_SIZE);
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
    write_png(&assets.join("icon.png"), rgba)?;
    println!(
        "Rendered square source and padded squircle icon to {}",
        assets.display()
    );
    Ok(())
}
