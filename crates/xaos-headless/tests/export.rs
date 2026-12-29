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

#![cfg(feature = "export")]
use std::{
    fs,
    sync::atomic::{AtomicBool, Ordering},
};
use xaos_core::{
    bigfixed::BigFixed,
    filters::EdgeMode,
    fractal::FormulaId,
    nav::SessionState,
    overlay::OverlayScene,
    scene::{SceneFile, SceneMeta},
    viewport::Viewport,
};
use xaos_headless::{
    export::{export_image, png_io, tiled::TiledRenderer, ImageExportOptions, ProgressUpdate},
    files::FractalFile,
};

fn read_png(path: &std::path::Path) -> SceneFile {
    FractalFile::open_position(path).unwrap().content
}

fn scene() -> SceneFile {
    let mut state = SessionState::default();
    state.calculation.manual_max_iterations = Some(32);
    SceneFile::from_session_state(state, SceneMeta::default())
}
fn options() -> ImageExportOptions {
    ImageExportOptions {
        width: 96,
        height: 64,
        tile_size: 24,
        ..Default::default()
    }
}
fn ignore(_: ProgressUpdate) {}

#[test]
fn png_deep_scene_unicode_metadata_roundtrip_and_srgb_16bit() {
    let temp = tempfile::tempdir().unwrap();
    let path = temp.path().join("deep.png");
    let mut scene = scene();
    scene.state.viewport = Viewport::at_high_precision(
        BigFixed::from_decimal_str("-0.74364388703715870475219150611477", 24).unwrap(),
        BigFixed::from_decimal_str("0.13182590420531197493124567890123", 24).unwrap(),
        1e-180,
    );
    scene.meta.title = Some("深い zoom 🌀".into());
    let options = ImageExportOptions {
        width: 4,
        height: 4,
        sixteen_bit: true,
        ..options()
    };
    export_image(
        &path,
        &scene,
        &options,
        None,
        &AtomicBool::new(false),
        &ignore,
    )
    .unwrap();
    let restored = read_png(&path);
    assert_eq!(scene.to_json(), restored.to_json());
    assert!(scene
        .state
        .viewport
        .center_x
        .exact_eq(&restored.state.viewport.center_x));
    let reader = png::Decoder::new(std::io::BufReader::new(fs::File::open(path).unwrap()))
        .read_info()
        .unwrap();
    assert_eq!(reader.info().bit_depth, png::BitDepth::Sixteen);
    assert!(reader.info().srgb.is_some());
}

#[test]
fn local_filters_are_seamless_across_a_four_by_four_tile_grid() {
    let cancel = AtomicBool::new(false);
    let mut scene = scene();
    scene.state.filters.edge.enabled = true;
    scene.state.filters.edge.mode = EdgeMode::Sobel;
    scene.state.filters.emboss.enabled = true;
    let options = ImageExportOptions {
        width: 1024,
        height: 1024,
        tile_size: 256,
        ..options()
    };
    let tiled = TiledRenderer::new(&scene, &options, &cancel)
        .unwrap()
        .render_frame(&cancel)
        .unwrap();
    let whole = TiledRenderer::new(
        &scene,
        &ImageExportOptions {
            tile_size: 1024,
            ..options
        },
        &cancel,
    )
    .unwrap()
    .render_frame(&cancel)
    .unwrap();
    assert_eq!(tiled, whole);
}

#[test]
fn global_filters_random_patterns_rotation_and_ssaa_are_tile_independent() {
    let cancel = AtomicBool::new(false);
    for mode in 0..5 {
        let mut scene = scene();
        scene.state.angle_rad = 0.3;
        scene.state.filters.rotate.enabled = true;
        scene.state.filters.rotate.angle_rad = 0.3;
        match mode {
            0 => scene.state.filters.starfield.enabled = true,
            1 => scene.state.filters.stereogram.enabled = true,
            2 => scene.state.filters.threed.enabled = true,
            3 => {
                scene.state.filters.threed.enabled = true;
                scene.state.filters.emboss.enabled = true;
            }
            _ => {
                scene.state.filters.edge.enabled = true;
                scene.state.filters.edge.mode = EdgeMode::Xaos2;
            }
        }
        let options = ImageExportOptions { aa: 2, ..options() };
        let tiled = TiledRenderer::new(&scene, &options, &cancel)
            .unwrap()
            .render_frame(&cancel)
            .unwrap();
        let whole = TiledRenderer::new(
            &scene,
            &ImageExportOptions {
                tile_size: 128,
                ..options
            },
            &cancel,
        )
        .unwrap()
        .render_frame(&cancel)
        .unwrap();
        assert_eq!(tiled, whole, "filter mode {mode}");
    }
}

#[test]
fn cancellation_preserves_existing_output_and_removes_partial_png() {
    let temp = tempfile::tempdir().unwrap();
    let path = temp.path().join("existing.png");
    fs::write(&path, b"existing file").unwrap();
    let cancel = AtomicBool::new(false);
    let progress = |_: ProgressUpdate| cancel.store(true, Ordering::Release);
    assert!(
        export_image(&path, &scene(), &options(), None, &cancel, &progress)
            .unwrap_err()
            .contains("cancelled")
    );
    assert_eq!(fs::read(&path).unwrap(), b"existing file");
    assert_eq!(fs::read_dir(temp.path()).unwrap().count(), 1);
}

#[test]
fn unicode_overlay_bands_equal_full_compositing() {
    use xaos_core::overlay::{LineItem, OverlayColor, OverlayPoint};
    use xaos_headless::export::overlay::CpuOverlay;
    let mut overlay = OverlayScene::new();
    overlay.set_subtitle("Fractal 🌀 日本語");
    overlay.add_line(LineItem {
        id: 1,
        start: OverlayPoint::Screen { x: 0.1, y: 0.1 },
        end: OverlayPoint::Screen { x: 0.9, y: 0.9 },
        color: OverlayColor::rgb(255, 100, 20),
        width_px: 3.0,
        alpha: 0.7,
    });
    let (width, height) = (320, 180);
    let rect = scene().state.viewport.complex_rect(width, height);
    let mut whole = vec![0x123456; width * height];
    let mut bands = whole.clone();
    let mut compositor = CpuOverlay::new();
    compositor.paint_band(&overlay, &rect, 0.0, width, height, 0, &mut whole);
    for y in (0..height).step_by(30) {
        compositor.paint_band(
            &overlay,
            &rect,
            0.0,
            width,
            height,
            y,
            &mut bands[y * width..(y + 30).min(height) * width],
        );
    }
    if let Some(index) = whole.iter().zip(&bands).position(|(a, b)| a != b) {
        panic!(
            "overlay differs at ({}, {}): whole={:06x}, bands={:06x}",
            index % width,
            index / width,
            whole[index],
            bands[index]
        );
    }
    assert!(whole.iter().any(|&p| p != 0x123456));
}

#[test]
fn exported_subtitles_scale_with_resolution_and_have_a_fading_dark_panel() {
    use xaos_core::overlay::{TextAlignV, TextItem};
    use xaos_headless::export::overlay::CpuOverlay;

    let mut overlay = OverlayScene::new();
    let mut subtitle = TextItem::subtitle("Readable captions");
    subtitle.v_align = TextAlignV::Center;
    overlay.set_subtitle_slot(subtitle.clone());
    let mut compositor = CpuOverlay::new();
    let mut glyph_heights = Vec::new();
    for (width, height) in [(1280, 720), (1920, 1080)] {
        let rect = scene().state.viewport.complex_rect(width, height);
        let mut pixels = vec![0xa0a0a0; width * height];
        compositor.paint_band(&overlay, &rect, 0.0, width, height, 0, &mut pixels);
        let text_rows: Vec<_> = pixels
            .chunks_exact(width)
            .enumerate()
            .filter_map(|(y, row)| row.iter().any(|c| (c >> 16) & 255 > 200).then_some(y))
            .collect();
        glyph_heights.push(text_rows.last().unwrap() - text_rows.first().unwrap() + 1);
        let text_top = text_rows[0];
        // Padding above the glyphs darkens the fractal without covering the canvas.
        let padding_pixel = pixels[(text_top - 4) * width + width / 2];
        assert!((padding_pixel >> 16) & 255 < 70);
        assert_eq!(pixels[0], 0xa0a0a0);
    }
    assert!(glyph_heights[1] as f32 > glyph_heights[0] as f32 * 1.35);
    assert!((glyph_heights[1] as f32) < glyph_heights[0] as f32 * 1.7);

    let (width, height) = (1280, 720);
    let rect = scene().state.viewport.complex_rect(width, height);
    let panel_pixel = |overlay: &OverlayScene, compositor: &mut CpuOverlay| {
        let mut pixels = vec![0xa0a0a0; width * height];
        compositor.paint_band(overlay, &rect, 0.0, width, height, 0, &mut pixels);
        pixels[(height / 2 - 20) * width + width / 2]
    };
    let opaque = panel_pixel(&overlay, &mut compositor);
    subtitle.alpha = 0.5;
    overlay.set_subtitle_slot(subtitle.clone());
    let fading = panel_pixel(&overlay, &mut compositor);
    assert!((opaque & 255) < (fading & 255));
    assert!((fading & 255) < 160);
    subtitle.alpha = 0.0;
    overlay.set_subtitle_slot(subtitle.clone());
    assert_eq!(panel_pixel(&overlay, &mut compositor), 0xa0a0a0);
    subtitle.alpha = 1.0;
    subtitle.text.clear();
    overlay.set_subtitle_slot(subtitle);
    assert_eq!(panel_pixel(&overlay, &mut compositor), 0xa0a0a0);
}

#[test]
fn hiding_notifications_preserves_exported_subtitles() {
    use xaos_headless::export::overlay::CpuOverlay;
    let mut overlay = OverlayScene::new();
    overlay.set_subtitle("Visible tutorial caption");
    let (width, height) = (320, 180);
    let rect = scene().state.viewport.complex_rect(width, height);
    let mut visible = vec![0x808080; width * height];
    let mut hidden_notifications = visible.clone();
    let mut compositor = CpuOverlay::new();
    compositor.paint_band(&overlay, &rect, 0.0, width, height, 0, &mut visible);
    overlay.hide_messages = true;
    compositor.paint_band(
        &overlay,
        &rect,
        0.0,
        width,
        height,
        0,
        &mut hidden_notifications,
    );
    assert!(visible.iter().any(|&pixel| pixel != 0x808080));
    assert!(
        visible == hidden_notifications,
        "hiding notifications must not hide tutorial captions"
    );
}

#[test]
fn a_blanked_screen_exports_as_black_without_the_grid() {
    use xaos_headless::export::overlay::CpuOverlay;
    let mut overlay = OverlayScene::new();
    overlay.toggle_grid();
    let (width, height) = (320, 180);
    let rect = scene().state.viewport.complex_rect(width, height);
    let mut compositor = CpuOverlay::new();
    let mut paint = |overlay: &OverlayScene| {
        let mut pixels = vec![0x808080; width * height];
        compositor.paint_band(overlay, &rect, 0.0, width, height, 0, &mut pixels);
        pixels
    };
    let grid = paint(&overlay);
    assert!(grid.contains(&0x808080) && grid.iter().any(|&pixel| pixel != 0x808080));

    overlay.screen_blanked = true;
    assert!(paint(&overlay).iter().all(|&pixel| pixel == 0));

    // Captions still show, as they do in tutorials.
    overlay.set_subtitle("Caption on black");
    assert!(paint(&overlay).iter().any(|&pixel| pixel != 0));
}

#[cfg(feature = "scripting")]
#[test]
fn animation_is_deterministic_deduplicates_and_resumes_after_cancellation() {
    use xaos_headless::export::anim::{export_animation, AnimExportOptions};
    let temp = tempfile::tempdir().unwrap();
    let first = temp.path().join("first");
    let resumed = temp.path().join("resumed");
    let options = AnimExportOptions {
        image: ImageExportOptions {
            width: 24,
            height: 16,
            tile_size: 12,
            ..options()
        },
        fps: 10.0,
        ..Default::default()
    };
    let script =
        "await sleep(0.5); xaos.setView({x: String(-0.6 + Math.random()*0.01), y: String(Date.now()/10000), span: 2}); await sleep(0.5);";
    let cancel = AtomicBool::new(false);
    let report = export_animation(&first, &scene(), script, &options, &cancel, &ignore).unwrap();
    assert!(report.deduplicated_frames > 0);
    assert!(report.evaluated_frames < report.frames);
    let progress = |p: ProgressUpdate| {
        if p.completed == 3 {
            cancel.store(true, Ordering::Release);
        }
    };
    assert!(
        export_animation(&resumed, &scene(), script, &options, &cancel, &progress)
            .unwrap_err()
            .contains("cancelled")
    );
    cancel.store(false, Ordering::Release);
    let report2 = export_animation(
        &resumed,
        &scene(),
        script,
        &AnimExportOptions {
            resume: true,
            ..options.clone()
        },
        &cancel,
        &ignore,
    )
    .unwrap();
    assert_eq!(report2.resumed_frames, 3);
    assert_eq!(report.frames, report2.frames);
    for i in 0..report.frames {
        let name = format!("frame{i:04}.png");
        assert_eq!(
            fs::read(first.join(&name)).unwrap(),
            fs::read(resumed.join(&name)).unwrap()
        );
    }
    // A damaged committed frame is regenerated from the first invalid checksum.
    fs::write(resumed.join("frame0001.png"), b"corrupt").unwrap();
    let repaired = export_animation(
        &resumed,
        &scene(),
        script,
        &AnimExportOptions {
            resume: true,
            ..options.clone()
        },
        &cancel,
        &ignore,
    )
    .unwrap();
    assert_eq!(repaired.resumed_frames, 1);
    assert_eq!(
        fs::read(first.join("frame0001.png")).unwrap(),
        fs::read(resumed.join("frame0001.png")).unwrap()
    );
    assert!(export_animation(
        &resumed,
        &scene(),
        "await sleep(2)",
        &AnimExportOptions {
            resume: true,
            ..options
        },
        &cancel,
        &ignore
    )
    .unwrap_err()
    .contains("differ"));
}

#[cfg(feature = "scripting")]
#[test]
fn animations_show_the_julia_preview_in_the_top_left_corner() {
    use xaos_headless::export::anim::{export_animation, AnimExportOptions};
    let temp = tempfile::tempdir().unwrap();
    let options = AnimExportOptions {
        image: ImageExportOptions {
            width: 48,
            height: 32,
            tile_size: 32,
            ..options()
        },
        fps: 10.0,
        ..Default::default()
    };
    // Mandel3 draws the preview quickly, Newton 4 with the normal renderer.
    for formula in ["mandel3", "newton4"] {
        let dir = temp.path().join(formula);
        let script = format!(
            "xaos.selectFormula('{formula}'); await sleep(0.3);
             xaos.setJuliaPreview({{ re: 0.4, im: 0.3 }}); await sleep(0.3);
             xaos.setJuliaPreview({{ re: -0.5, im: 0.5 }}); await sleep(0.3);
             xaos.setJuliaPreview(null); await sleep(0.3);"
        );
        let cancel = AtomicBool::new(false);
        export_animation(&dir, &scene(), &script, &options, &cancel, &ignore).unwrap();
        let frame = |index: u32| {
            let file = fs::File::open(dir.join(format!("frame{index:04}.png"))).unwrap();
            let mut reader = png::Decoder::new(std::io::BufReader::new(file)).read_info().unwrap();
            let mut bytes = vec![0; reader.output_buffer_size().unwrap()];
            let info = reader.next_frame(&mut bytes).unwrap();
            assert_eq!((info.width, info.height), (48, 32));
            let pixel_size = bytes.len() / (48 * 32);
            bytes.chunks_exact(pixel_size).map(<[u8]>::to_vec).collect::<Vec<_>>()
        };
        let [plain, first, second, after] = [1, 4, 7, 10].map(frame);
        let differs = |a: &[Vec<u8>], b: &[Vec<u8>], in_corner: bool| {
            (0..48 * 32).any(|i| (i % 48 < 16 && i / 48 < 16) == in_corner && a[i] != b[i])
        };
        assert!(differs(&plain, &first, true), "{formula}: the preview is missing");
        assert!(differs(&first, &second, true), "{formula}: the preview ignores its seed");
        assert!(!differs(&plain, &first, false) && !differs(&first, &second, false));
        assert_eq!(plain, after, "{formula}: the preview stays");
    }
}

#[test]
fn resume_rebuilds_pixels_after_blur_is_disabled_and_the_view_changes() {
    use xaos_headless::export::anim::{export_animation, AnimExportOptions};
    let temp = tempfile::tempdir().unwrap();
    let first = temp.path().join("first");
    let resumed = temp.path().join("resumed");
    let options = AnimExportOptions {
        image: ImageExportOptions {
            width: 64,
            height: 48,
            tile_size: 32,
            ..options()
        },
        fps: 10.0,
        ..Default::default()
    };
    let source = "xaos.setFilters({motionBlur:true}); await sleep(0.2); xaos.setFilters({motionBlur:false}); xaos.setView({x:'0.3',y:'0.6',span:0.12}); await sleep(1);";
    let cancel = AtomicBool::new(false);
    let baseline = export_animation(&first, &scene(), source, &options, &cancel, &ignore).unwrap();
    let progress = |p: ProgressUpdate| {
        if p.completed == 6 {
            cancel.store(true, Ordering::Release);
        }
    };
    assert!(
        export_animation(&resumed, &scene(), source, &options, &cancel, &progress)
            .unwrap_err()
            .contains("cancelled")
    );
    cancel.store(false, Ordering::Release);
    let completed = export_animation(
        &resumed,
        &scene(),
        source,
        &AnimExportOptions {
            resume: true,
            ..options
        },
        &cancel,
        &ignore,
    )
    .unwrap();
    assert_eq!(completed.resumed_frames, 6);
    assert_eq!(baseline.frames, completed.frames);
    for index in 0..baseline.frames {
        let name = format!("frame{index:04}.png");
        assert_eq!(
            fs::read(first.join(&name)).unwrap(),
            fs::read(resumed.join(&name)).unwrap(),
            "resumed frame {index}"
        );
    }
}

#[cfg(feature = "scripting")]
#[test]
fn low_fps_movies_use_full_virtual_time_for_motion_blur() {
    use xaos_headless::export::anim::{export_animation, AnimExportOptions};
    let temp = tempfile::tempdir().unwrap();
    let source = "xaos.setFilters({motionBlur:true}); await sleep(0.1); xaos.setView({x:'0.3',y:'0.6',span:0.12}); await xaos.waitComplete();";
    let cancel = AtomicBool::new(false);
    for fps in [1.0, 5.0, 30.0] {
        let directory = temp.path().join(format!("{fps}fps"));
        let options = AnimExportOptions {
            image: ImageExportOptions {
                width: 32,
                height: 24,
                tile_size: 16,
                ..options()
            },
            fps,
            ..Default::default()
        };
        let report =
            export_animation(&directory, &scene(), source, &options, &cancel, &ignore).unwrap();
        // Include sampling quantization plus the initial/final frames. Blur should
        // consume about 0.8s of virtual time even when frame intervals are longer.
        assert!(
            report.frames as f64 / fps <= 1.0 + 2.0 / fps,
            "blur stretched the movie at {fps}fps to {} frames",
            report.frames
        );
        assert!(report.evaluated_frames <= 2);
    }
}

#[cfg(feature = "scripting")]
#[test]
fn mset_iteration_steps_wait_for_motion_blur_at_movie_frame_rates() {
    use xaos_headless::export::anim::{export_animation, AnimExportOptions};
    let temp = tempfile::tempdir().unwrap();
    // Exercise the real opening, ending after its first six iteration steps.
    let tutorial = xaos_headless::tutorials::find_tutorial("mset").unwrap();
    let steps = "[2, 3, 4, 5, 6, 8, 10, 12, 14, 20, 30, 200]";
    let (opening, _) = tutorial
        .script
        .split_once("xaos.setFilters({ edge: false });")
        .expect("mset iteration sequence");
    assert!(opening.contains(steps));
    let opening = &opening.replace(steps, "[2, 3, 4, 5, 6]");
    let cancel = AtomicBool::new(false);
    for fps in [30.0, 60.0] {
        let directory = temp.path().join(format!("{fps}fps"));
        let options = AnimExportOptions {
            image: ImageExportOptions {
                width: 64,
                height: 48,
                tile_size: 32,
                ..options()
            },
            fps,
            ..Default::default()
        };
        let report =
            export_animation(&directory, &scene(), opening, &options, &cancel, &ignore).unwrap();
        let mut counts = [0; 7];
        for index in 0..report.frames {
            let frame = read_png(&directory.join(format!("frame{index:04}.png")));
            let iterations = frame.state.calculation.manual_max_iterations.unwrap() as usize;
            assert!((1..=6).contains(&iterations));
            counts[iterations] += 1;
        }
        for (iterations, frames) in counts.iter().enumerate().skip(2) {
            let seconds = *frames as f64 / fps;
            assert!((0.75..=1.0).contains(&seconds),
                "{iterations} iterations lasted {seconds:.3}s at {fps}fps; waitComplete must include blur convergence");
        }
        assert!(
            report.evaluated_frames <= 8,
            "held frames must reuse fractal samples"
        );
    }
}

#[cfg(feature = "scripting")]
#[test]
fn waiting_for_the_picture_ends_while_colors_cycle_under_motion_blur() {
    use xaos_headless::export::anim::{export_animation, AnimExportOptions};
    let temp = tempfile::tempdir().unwrap();
    let options = AnimExportOptions {
        image: ImageExportOptions {
            width: 32,
            height: 24,
            tile_size: 32,
            ..options()
        },
        fps: 10.0,
        max_frames: 40,
        ..Default::default()
    };
    let script = "xaos.setFilters({ motionBlur: true });
        xaos.setPalette({ cycleSpeed: 30 });
        await sleep(0.5);
        await xaos.waitComplete();
        await sleep(0.5);";
    let cancel = AtomicBool::new(false);
    let report =
        export_animation(temp.path(), &scene(), script, &options, &cancel, &ignore).unwrap();
    assert!(report.frames < 20, "{} frames", report.frames);
}

#[cfg(feature = "scripting")]
#[test]
fn temporal_resume_matches_uninterrupted_render_and_dedup_waits_for_convergence() {
    use xaos_headless::export::anim::{export_animation, AnimExportOptions};
    let temp = tempfile::tempdir().unwrap();
    let mut scene = scene();
    scene.state.filters.motion_blur.enabled = true;
    let options = AnimExportOptions {
        image: ImageExportOptions {
            width: 16,
            height: 12,
            tile_size: 8,
            ..options()
        },
        fps: 10.0,
        ..Default::default()
    };
    let script =
        "await sleep(0.2); xaos.setView({x: '-1', y: '0.2', span: 0.3}); await xaos.waitComplete(); await sleep(1.5);";
    let cancel = AtomicBool::new(false);
    let first = temp.path().join("first");
    let second = temp.path().join("second");
    let report = export_animation(&first, &scene, script, &options, &cancel, &ignore).unwrap();
    assert!(report.deduplicated_frames > 0);
    let progress = |p: ProgressUpdate| {
        if p.completed == 6 {
            cancel.store(true, Ordering::Release);
        }
    };
    assert!(export_animation(&second, &scene, script, &options, &cancel, &progress).is_err());
    cancel.store(false, Ordering::Release);
    export_animation(
        &second,
        &scene,
        script,
        &AnimExportOptions {
            resume: true,
            ..options
        },
        &cancel,
        &ignore,
    )
    .unwrap();
    for i in 0..report.frames {
        let name = format!("frame{i:04}.png");
        assert_eq!(
            fs::read(first.join(&name)).unwrap(),
            fs::read(second.join(&name)).unwrap(),
            "frame {i}"
        );
    }
}

#[test]
fn invalid_export_options_and_missing_metadata_fail_without_publishing_files() {
    let temp = tempfile::tempdir().unwrap();
    let path = temp.path().join("out.png");
    let cancel = AtomicBool::new(false);
    for options in [
        ImageExportOptions {
            width: 0,
            ..options()
        },
        ImageExportOptions { aa: 3, ..options() },
        ImageExportOptions {
            tile_size: 0,
            ..options()
        },
    ] {
        assert!(export_image(&path, &scene(), &options, None, &cancel, &ignore).is_err());
        assert!(!path.exists());
    }
    let mut bytes = Vec::new();
    {
        let mut encoder = png::Encoder::new(&mut bytes, 1, 1);
        encoder.set_color(png::ColorType::Rgb);
        encoder
            .write_header()
            .unwrap()
            .write_image_data(&[0, 0, 0])
            .unwrap();
    }
    let error = |bytes| png_io::read_scene(std::io::Cursor::new(bytes)).err().unwrap();
    assert!(error(bytes).contains("doesn't contain a XaoS scene"));
    error(b"not a PNG".to_vec());
}

/// XaoS leaves the kind of text to Qt, which depends on its length and characters.
#[test]
fn images_from_the_original_xaos_open_as_positions() {
    const POSITION: &str = "; Automatically generated by XaoS 4.3.4\n(initstate)\n\
        (formula 'octo)\n(view 0.5 0.25 0.125 0.125)\n";
    let open = |keyword: &str, kind: usize, text: &str| {
        let mut bytes = Vec::new();
        let mut encoder = png::Encoder::new(&mut bytes, 1, 1);
        encoder.set_color(png::ColorType::Rgb);
        let (keyword, text) = (keyword.to_string(), text.to_string());
        match kind {
            0 => encoder.add_text_chunk(keyword, text),
            1 => encoder.add_ztxt_chunk(keyword, text),
            _ => encoder.add_itxt_chunk(keyword, text),
        }
        .unwrap();
        let mut writer = encoder.write_header().unwrap();
        writer.write_image_data(&[0, 0, 0]).unwrap();
        writer.finish().unwrap();
        FractalFile::from_bytes(bytes, "image.png", &SessionState::default())
    };
    for kind in 0..3 {
        let FractalFile::Position(scene) = open("Metadata", kind, POSITION).unwrap().content else {
            panic!("not a position");
        };
        assert_eq!(scene.state.formula, FormulaId::Octo);
        // Text that another program put there.
        assert!(open("Metadata", kind, "Taken in Spain").is_err());
        assert!(open("Comment", kind, POSITION).is_err());
    }
}

#[cfg(feature = "extra-formats")]
#[test]
fn optional_webp_is_a_valid_lossless_image() {
    let temp = tempfile::tempdir().unwrap();
    let path = temp.path().join("image.webp");
    export_image(
        &path,
        &scene(),
        &options(),
        None,
        &AtomicBool::new(false),
        &ignore,
    )
    .unwrap();
    let image = image::open(path).unwrap();
    assert_eq!((image.width(), image.height()), (96, 64));
}

#[cfg(feature = "hdr")]
#[test]
fn optional_exr_has_linear_float_rgb_channels() {
    let temp = tempfile::tempdir().unwrap();
    let path = temp.path().join("image.exr");
    export_image(
        &path,
        &scene(),
        &options(),
        None,
        &AtomicBool::new(false),
        &ignore,
    )
    .unwrap();
    let metadata = exr::meta::MetaData::read_from_file(&path, false).unwrap();
    assert_eq!(metadata.headers[0].layer_size, exr::math::Vec2(96, 64));
    assert_eq!(metadata.headers[0].channels.list.len(), 3);
}
