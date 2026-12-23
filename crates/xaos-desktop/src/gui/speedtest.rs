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

//! Modern `--speedtest` benchmark suite covering RGBA framebuffer packing,
//! memcpy bandwidth, 4-wide `f64` SIMD iteration throughput, deep perturbation + BLA,
//! and continuous dynamic-programming (DP) zooming FPS.

use std::hint::black_box;
use std::time::Instant;

use xaos_core::bigfixed::BigFixed;
use xaos_core::filters::{
    AntialiasMode, EdgeMode, FilterConfig, FilterPipeline,
};
use xaos_core::fractal::{
    FormulaId, FractalMode, FractalSpec, MandelbrotConfig, MandelbrotEvaluator,
    PerturbationEvaluator, ReferenceOrbit,
};
use xaos_core::palette::{ColoringSpec, OutColorMode, TrueColorPalette};
use xaos_core::viewport::Viewport;
use xaos_core::zoom::ZoomEngine;

use crate::gui::render_thread::{pack_truecolor_to_rgba, pack_truecolor_to_rgba_parallel};

/// Configuration parameters for [`run_speedtest`].
#[derive(Clone, Copy, Debug)]
pub struct SpeedtestConfig {
    pub width: usize,
    pub height: usize,
    pub zoom_frames: usize,
    pub upload_iters: usize,
}

impl Default for SpeedtestConfig {
    fn default() -> Self {
        Self {
            width: 800,
            height: 600,
            zoom_frames: 40,
            upload_iters: 60,
        }
    }
}

/// Measured throughput and frame-time summary from [`run_speedtest`].
#[derive(Clone, Copy, Debug)]
pub struct SpeedtestReport {
    pub width: usize,
    pub height: usize,
    pub rgba_pack_ms: f64,
    pub rgba_pack_fps: f64,
    pub rgba_pack_mbps: f64,
    pub memcpy_ms: f64,
    pub memcpy_fps: f64,
    pub memcpy_gbps: f64,
    pub simd_m_iter_per_sec: f64,
    pub simd_mpix_per_sec: f64,
    pub pert_ms: f64,
    pub pert_fps: f64,
    pub pert_ref_orbit_len: usize,
    pub dp_zoom_avg_ms: f64,
    pub dp_zoom_fps: f64,
    pub dp_zoom_avg_reuse_pct: f64,
    pub dp_zoom_avg_guess_pct: f64,
}

/// Runs the full headless speedtest suite using `cfg`.
pub fn run_speedtest(cfg: SpeedtestConfig) -> SpeedtestReport {
    let w = cfg.width.max(1);
    let h = cfg.height.max(1);
    let pixels_count = w * h;
    let upload_iters = cfg.upload_iters.max(1);
    let zoom_frames = cfg.zoom_frames.max(1);

    let config = MandelbrotConfig {
        max_iterations: 1000,
        bailout_radius_sq: 256.0,
        use_periodicity: true,
    };
    let palette = TrueColorPalette::xaos_default();

    // 1. Render an initial frame, then benchmark TrueColor -> RGBA8 packing.
    let mut engine = ZoomEngine::new(w, h, config, palette.clone());
    let mut vp = Viewport::mandelbrot_default();
    let _ = engine.render_frame(vp.complex_rect(w, h), None);

    let mut rgba = Vec::with_capacity(pixels_count * 4);
    let t_pack = Instant::now();
    for _ in 0..upload_iters {
        pack_truecolor_to_rgba(black_box(engine.pixels()), &mut rgba);
        black_box(rgba[0]);
    }
    let pack_secs = t_pack.elapsed().as_secs_f64().max(1e-9);
    let rgba_pack_ms = (pack_secs / upload_iters as f64) * 1000.0;
    let rgba_pack_fps = upload_iters as f64 / pack_secs;
    let total_mb = (upload_iters as f64 * rgba.len() as f64) / (1024.0 * 1024.0);
    let rgba_pack_mbps = total_mb / pack_secs;

    // 2. Benchmark RGBA framebuffer memcpy bandwidth.
    let mut dst_rgba = vec![0u8; rgba.len()];
    let t_copy = Instant::now();
    for _ in 0..upload_iters {
        dst_rgba.copy_from_slice(black_box(&rgba));
        black_box(dst_rgba[0]);
    }
    let copy_secs = t_copy.elapsed().as_secs_f64().max(1e-9);
    let memcpy_ms = (copy_secs / upload_iters as f64) * 1000.0;
    let memcpy_fps = upload_iters as f64 / copy_secs;
    let total_gb = (upload_iters as f64 * rgba.len() as f64) / (1024.0 * 1024.0 * 1024.0);
    let memcpy_gbps = total_gb / copy_secs;

    // 3. Benchmark 4-wide f64 SIMD evaluator throughput (single-thread).
    let simd_eval = MandelbrotEvaluator::new(config, 0.0);
    let simd_batches = (pixels_count / 4).clamp(1024, 32_768);
    let mut total_iters: u64 = 0;
    let t_simd = Instant::now();
    for b in 0..simd_batches {
        let base = (b as f64) / (simd_batches as f64);
        let y = -1.0 + 2.0 * base;
        let x0 = -0.75 + (base - 0.5) * 0.25;
        let samples = simd_eval.evaluate_4_samples(
            [x0, x0 + 0.001, x0 + 0.002, x0 + 0.003],
            [y, y, y, y],
            true,
        );
        for s in samples {
            total_iters += if s.is_interior() {
                config.max_iterations as u64
            } else {
                s.iter as u64
            };
        }
    }
    let simd_secs = t_simd.elapsed().as_secs_f64().max(1e-9);
    let simd_m_iter_per_sec = (total_iters as f64 / 1_000_000.0) / simd_secs;
    let simd_mpix_per_sec = ((simd_batches * 4) as f64 / 1_000_000.0) / simd_secs;

    // 4. Benchmark continuous DP zooming across `zoom_frames` frames.
    let target_x = BigFixed::from_decimal_str("-0.7436438870371587", 4).unwrap();
    let target_y = BigFixed::from_decimal_str("0.13182590420531197", 4).unwrap();
    let mut reuse_sum = 0.0_f64;
    let mut guess_sum = 0.0_f64;
    let t_dp = Instant::now();
    for _ in 0..zoom_frames {
        vp.zoom_toward_target(&target_x, &target_y, 0.94);
        let st = engine.render_frame(vp.complex_rect(w, h), None);
        reuse_sum += st.reuse_percent();
        guess_sum += st.solid_guess_percent();
    }
    let dp_secs = t_dp.elapsed().as_secs_f64().max(1e-9);
    let dp_zoom_avg_ms = (dp_secs / zoom_frames as f64) * 1000.0;
    let dp_zoom_fps = zoom_frames as f64 / dp_secs;
    let dp_zoom_avg_reuse_pct = reuse_sum / zoom_frames as f64;
    let dp_zoom_avg_guess_pct = guess_sum / zoom_frames as f64;

    // 5. Benchmark deep perturbation + BLA at span 1e-40.
    let mut pert_engine = ZoomEngine::new(w, h, config, palette);
    let deep_x =
        BigFixed::from_decimal_str("-0.74364388703715870475219150611477", 10).unwrap();
    let deep_y =
        BigFixed::from_decimal_str("0.13182590420531197493124567890123", 10).unwrap();
    let deep_vp = Viewport::at_high_precision(deep_x, deep_y, 1e-40);
    let t_pert = Instant::now();
    let pert_stats = pert_engine.render_frame(deep_vp.complex_rect(w, h), None);
    let pert_secs = t_pert.elapsed().as_secs_f64().max(1e-9);
    let pert_ms = pert_secs * 1000.0;
    let pert_fps = 1.0 / pert_secs;

    SpeedtestReport {
        width: w,
        height: h,
        rgba_pack_ms,
        rgba_pack_fps,
        rgba_pack_mbps,
        memcpy_ms,
        memcpy_fps,
        memcpy_gbps,
        simd_m_iter_per_sec,
        simd_mpix_per_sec,
        pert_ms,
        pert_fps,
        pert_ref_orbit_len: pert_stats.ref_orbit_len,
        dp_zoom_avg_ms,
        dp_zoom_fps,
        dp_zoom_avg_reuse_pct,
        dp_zoom_avg_guess_pct,
    }
}

/// Prints a formatted human-readable speedtest report to stdout.
pub fn print_speedtest_report(r: &SpeedtestReport) {
    println!("=== xaos-rs speedtest ({}x{}) ===", r.width, r.height);
    println!(
        "RGBA pack (upload prep) : {:7.2} ms/frame | {:7.1} FPS | {:7.1} MiB/s",
        r.rgba_pack_ms, r.rgba_pack_fps, r.rgba_pack_mbps
    );
    println!(
        "RGBA memcpy             : {:7.2} ms/frame | {:7.1} FPS | {:7.2} GiB/s",
        r.memcpy_ms, r.memcpy_fps, r.memcpy_gbps
    );
    println!(
        "f64 4-wide SIMD (1 thr) : {:7.1} Miter/s  | {:7.2} Mpix/s",
        r.simd_m_iter_per_sec, r.simd_mpix_per_sec
    );
    println!(
        "Perturbation+BLA (1e-40): {:7.2} ms/frame | {:7.2} FPS | ref {} pts",
        r.pert_ms, r.pert_fps, r.pert_ref_orbit_len
    );
    println!(
        "DP continuous zoom      : {:7.2} ms/frame | {:7.1} FPS | reuse {:5.1}% | solid {:5.1}%",
        r.dp_zoom_avg_ms, r.dp_zoom_fps, r.dp_zoom_avg_reuse_pct, r.dp_zoom_avg_guess_pct
    );
}

/// Extended throughput and frame-time summary from [`run_speedtest_full`].
#[derive(Clone, Copy, Debug)]
pub struct FullSpeedtestReport {
    pub base: SpeedtestReport,
    pub dp_4k_avg_ms: f64,
    pub dp_4k_fps: f64,
    pub dp_4k_reuse_pct: f64,
    pub pack_4k_ms: f64,
    pub pack_4k_mbps: f64,
    pub rescaled_pert_ms: f64,
    pub rescaled_pert_fps: f64,
    pub rescaled_ref_len: usize,
    pub rescaled_4wide_mpix_per_sec: f64,
    pub burning_ship_pert_ms: f64,
    pub burning_ship_pert_fps: f64,
    pub burning_ship_ref_len: usize,
    pub aux_de_mandel_ms: f64,
    pub aux_de_mandel_fps: f64,
    pub aux_de_mandel9_ms: f64,
    pub aux_de_mandel9_fps: f64,
    pub filter_relief_ms: f64,
    pub filter_stereogram_ms: f64,
    pub filter_ssaa_blur_first_ms: f64,
    pub filter_blur_settle_avg_ms: f64,
    pub bigfixed_orbit_ms: f64,
    pub bigfixed_orbit_kiter_per_sec: f64,
    pub bigfixed_orbit_limbs: usize,
}

/// Runs the extended speedtest suite covering 4K DP zoom, rescaled perturbation (`1e-180`),
/// `BurningShip` non-conformal perturbation, Aux+DE, filter stack, and deep `BigFixed` orbit.
pub fn run_speedtest_full(cfg: SpeedtestConfig) -> FullSpeedtestReport {
    run_speedtest_full_with_dims(cfg, 3840, 2160, 10, 20, 20_000, 8_192)
}

fn run_speedtest_full_with_dims(
    cfg: SpeedtestConfig,
    w4k: usize,
    h4k: usize,
    frames_4k: usize,
    pack_4k_iters: usize,
    orbit_iters: u32,
    rescaled_batches: usize,
) -> FullSpeedtestReport {
    let base = run_speedtest(cfg);
    let w = cfg.width.max(1);
    let h = cfg.height.max(1);
    let frames_4k = frames_4k.max(1);
    let pack_4k_iters = pack_4k_iters.max(1);
    let rescaled_batches = rescaled_batches.max(1);

    let config = MandelbrotConfig {
        max_iterations: 1000,
        bailout_radius_sq: 256.0,
        use_periodicity: true,
    };
    let palette = TrueColorPalette::xaos_default();

    // 1. 4K DP zoom + 4K RGBA pack.
    let mut eng_4k = ZoomEngine::new(w4k, h4k, config, palette.clone());
    let mut vp_4k = Viewport::mandelbrot_default();
    let _ = eng_4k.render_frame(vp_4k.complex_rect(w4k, h4k), None);
    let target_x = BigFixed::from_decimal_str("-0.7436438870371587", 4).unwrap();
    let target_y = BigFixed::from_decimal_str("0.13182590420531197", 4).unwrap();
    let mut reuse_4k_sum = 0.0_f64;
    let t_4k = Instant::now();
    for _ in 0..frames_4k {
        vp_4k.zoom_toward_target(&target_x, &target_y, 0.94);
        let st = eng_4k.render_frame(vp_4k.complex_rect(w4k, h4k), None);
        reuse_4k_sum += st.reuse_percent();
    }
    let secs_4k = t_4k.elapsed().as_secs_f64().max(1e-9);
    let dp_4k_avg_ms = (secs_4k / frames_4k as f64) * 1000.0;
    let dp_4k_fps = frames_4k as f64 / secs_4k;
    let dp_4k_reuse_pct = reuse_4k_sum / frames_4k as f64;

    let mut rgba_4k = Vec::with_capacity(w4k * h4k * 4);
    let t_pack4k = Instant::now();
    for _ in 0..pack_4k_iters {
        pack_truecolor_to_rgba_parallel(
            black_box(eng_4k.pixels()),
            &mut rgba_4k,
            eng_4k.worker_pool(),
        );
        black_box(rgba_4k[0]);
    }
    let pack4k_secs = t_pack4k.elapsed().as_secs_f64().max(1e-9);
    let pack_4k_ms = (pack4k_secs / pack_4k_iters as f64) * 1000.0;
    let pack_4k_mbps = ((pack_4k_iters as f64 * rgba_4k.len() as f64) / (1024.0 * 1024.0))
        / pack4k_secs;
    drop(rgba_4k);
    drop(eng_4k);

    // 2. Rescaled perturbation (1e-180) frame + direct 4-wide evaluator throughput.
    let frac_180 = BigFixed::required_frac_limbs(1e-180);
    let deep180_x = BigFixed::from_decimal_str(
        "-0.74364388703715870475219150611477412345678901234567890123456789",
        frac_180,
    )
    .unwrap();
    let deep180_y = BigFixed::from_decimal_str(
        "0.13182590420531197049313205638513912345678901234567890123456789",
        frac_180,
    )
    .unwrap();
    let mut vp_180 = Viewport::at_high_precision(deep180_x.clone(), deep180_y.clone(), 1e-180);
    let cfg_180 = MandelbrotConfig {
        max_iterations: 2000,
        bailout_radius_sq: 256.0,
        use_periodicity: true,
    };
    let mut eng_180 = ZoomEngine::new(w, h, cfg_180, palette.clone());
    let st_180_init = eng_180.render_frame(vp_180.complex_rect(w, h), None);
    let rescaled_ref_len = st_180_init.ref_orbit_len;
    let rescaled_frames = 4usize;
    let t_180 = Instant::now();
    for _ in 0..rescaled_frames {
        vp_180.zoom_toward_target(&deep180_x, &deep180_y, 0.94);
        let st = eng_180.render_frame(vp_180.complex_rect(w, h), None);
        black_box(st.pixels_evaluated);
    }
    let secs_180 = t_180.elapsed().as_secs_f64().max(1e-9);
    let rescaled_pert_ms = (secs_180 / rescaled_frames as f64) * 1000.0;
    let rescaled_pert_fps = rescaled_frames as f64 / secs_180;
    drop(eng_180);

    // Direct 4-wide rescaled PerturbationEvaluator throughput (interior orbit at scale 1e-180).
    let interior_x = BigFixed::from_decimal_str("-0.251234567890123456789", frac_180).unwrap();
    let interior_y = BigFixed::from_decimal_str("0.123456789012345678901", frac_180).unwrap();
    let rescaled_orbit = ReferenceOrbit::compute(&interior_x, &interior_y, 2000, 256.0);
    let rescaled_eval =
        PerturbationEvaluator::new(&rescaled_orbit, 0.0, 0.0, 1e-180, 2000, 256.0, None);
    let t_r4 = Instant::now();
    let mut r4_acc = 0u64;
    for b in 0..rescaled_batches {
        let off = ((b as f64 / rescaled_batches as f64) - 0.5) * 1e-180;
        let y_off = ((b % 64) as f64 / 64.0 - 0.5) * 1e-180;
        let s4 = rescaled_eval.evaluate_4_samples(
            [off, off + 1e-182, off + 2e-182, off + 3e-182],
            [y_off, y_off, y_off, y_off],
        );
        for s in s4 {
            r4_acc = r4_acc.wrapping_add(s.iter as u64);
        }
    }
    black_box(r4_acc);
    let r4_secs = t_r4.elapsed().as_secs_f64().max(1e-9);
    let rescaled_4wide_mpix_per_sec = ((rescaled_batches * 4) as f64 / 1_000_000.0) / r4_secs;

    // 3. BurningShip non-conformal perturbation (1e-40).
    let frac_40 = BigFixed::required_frac_limbs(1e-40);
    let bs_x = BigFixed::from_decimal_str("-1.7620394059546953", frac_40).unwrap();
    let bs_y = BigFixed::from_decimal_str("-0.02804646179722768", frac_40).unwrap();
    let bs_vp = Viewport::at_high_precision(bs_x, bs_y, 1e-40);
    let bs_spec = FractalSpec {
        formula: FormulaId::BurningShip.into(),
        mode: FractalMode::Parameter,
        max_iterations: 1000,
        bailout_sq: 256.0,
        use_periodicity: true,
        ..FractalSpec::default()
    };
    let mut eng_bs = ZoomEngine::with_spec(w, h, bs_spec, palette.clone());
    let t_bs = Instant::now();
    let st_bs = eng_bs.render_frame(bs_vp.complex_rect(w, h), None);
    let secs_bs = t_bs.elapsed().as_secs_f64().max(1e-9);
    let burning_ship_pert_ms = secs_bs * 1000.0;
    let burning_ship_pert_fps = 1.0 / secs_bs;
    let burning_ship_ref_len = st_bs.ref_orbit_len;
    drop(eng_bs);

    // 4. Aux + Analytic DE (Mandel & Mandel9).
    let de_coloring = ColoringSpec {
        out_mode: OutColorMode::DistanceEst,
        de_shading: true,
        ..ColoringSpec::default()
    };
    let mut eng_de = ZoomEngine::new(w, h, config, palette.clone());
    eng_de.set_coloring(de_coloring);
    let mut vp_de = Viewport::mandelbrot_default();
    let _ = eng_de.render_frame(vp_de.complex_rect(w, h), None);
    let de_frames = 10usize;
    let t_de = Instant::now();
    for _ in 0..de_frames {
        vp_de.zoom_toward_target(&target_x, &target_y, 0.94);
        let st = eng_de.render_frame(vp_de.complex_rect(w, h), None);
        black_box(st.pixels_evaluated);
    }
    let secs_de = t_de.elapsed().as_secs_f64().max(1e-9);
    let aux_de_mandel_ms = (secs_de / de_frames as f64) * 1000.0;
    let aux_de_mandel_fps = de_frames as f64 / secs_de;
    drop(eng_de);

    let m9_spec = FractalSpec {
        formula: FormulaId::Mandel9.into(),
        max_iterations: 500,
        bailout_sq: 256.0,
        use_periodicity: true,
        ..FractalSpec::default()
    };
    let mut eng_m9 = ZoomEngine::with_spec(w, h, m9_spec, palette.clone());
    eng_m9.set_coloring(de_coloring);
    let vp_m9 = Viewport::mandelbrot_default();
    let t_m9 = Instant::now();
    let st_m9 = eng_m9.render_frame(vp_m9.complex_rect(w, h), None);
    black_box(st_m9.pixels_evaluated);
    let secs_m9 = t_m9.elapsed().as_secs_f64().max(1e-9);
    let aux_de_mandel9_ms = secs_m9 * 1000.0;
    let aux_de_mandel9_fps = 1.0 / secs_m9;
    drop(eng_m9);

    // 5. Filter stack (Relief: Edge+Emboss+ThreeD, Stereogram, Ssaa2x2+MotionBlur settle).
    let mut eng_flt = ZoomEngine::new(w, h, config, palette);
    let rect_flt = Viewport::mandelbrot_default().complex_rect(w, h);
    let _ = eng_flt.render_frame(rect_flt.clone(), None);
    let mut out_px = vec![0u32; w * h];
    let mut pipeline = FilterPipeline::new();

    let mut relief_cfg = FilterConfig::default();
    relief_cfg.edge.enabled = true;
    relief_cfg.edge.mode = EdgeMode::Sobel;
    relief_cfg.emboss.enabled = true;
    relief_cfg.threed.enabled = true;
    pipeline.set_config(relief_cfg);
    let mapping = pipeline.prepare_mapping(w, h, false, 0.0);
    let filter_iters = 10usize;
    let t_relief = Instant::now();
    for _ in 0..filter_iters {
        let _ = pipeline.apply_full_frame_dt(&eng_flt, &rect_flt, false, mapping, 1.0 / 60.0, &mut out_px);
        black_box(out_px[0]);
    }
    let filter_relief_ms = (t_relief.elapsed().as_secs_f64() / filter_iters as f64) * 1000.0;

    let mut stereo_cfg = FilterConfig::default();
    stereo_cfg.stereogram.enabled = true;
    pipeline.reset_temporal();
    pipeline.set_config(stereo_cfg);
    let stereo_map = pipeline.prepare_mapping(w, h, false, 0.0);
    let t_stereo = Instant::now();
    for _ in 0..filter_iters {
        let _ = pipeline.apply_full_frame_dt(&eng_flt, &rect_flt, false, stereo_map, 1.0 / 60.0, &mut out_px);
        black_box(out_px[0]);
    }
    let filter_stereogram_ms = (t_stereo.elapsed().as_secs_f64() / filter_iters as f64) * 1000.0;

    let mut aa_blur_cfg = FilterConfig::default();
    aa_blur_cfg.antialias.enabled = true;
    aa_blur_cfg.antialias.mode = AntialiasMode::Ssaa2x2;
    aa_blur_cfg.motion_blur.enabled = true;
    pipeline.reset_temporal();
    pipeline.set_config(aa_blur_cfg);
    let aa_map = pipeline.prepare_mapping(w, h, false, 0.0);
    // Seed motion-blur history with a slightly shifted prior frame so settle ticks run unsettled.
    let mut vp_prev = Viewport::mandelbrot_default();
    vp_prev.zoom_toward_target(&target_x, &target_y, 0.96);
    let rect_prev = vp_prev.complex_rect(w, h);
    let _ = eng_flt.render_frame(rect_prev.clone(), None);
    let _ = pipeline.apply_full_frame_dt(&eng_flt, &rect_prev, true, aa_map, 1.0 / 60.0, &mut out_px);

    let _ = eng_flt.render_frame(rect_flt.clone(), None);
    let t_aa0 = Instant::now();
    let _ = pipeline.apply_full_frame_dt(&eng_flt, &rect_flt, false, aa_map, 1.0 / 60.0, &mut out_px);
    black_box(out_px[0]);
    let filter_ssaa_blur_first_ms = t_aa0.elapsed().as_secs_f64() * 1000.0;

    let settle_iters = 10usize;
    let t_settle = Instant::now();
    for _ in 0..settle_iters {
        let _ = pipeline.apply_full_frame_dt(&eng_flt, &rect_flt, false, aa_map, 1.0 / 60.0, &mut out_px);
        black_box(out_px[0]);
    }
    let filter_blur_settle_avg_ms =
        (t_settle.elapsed().as_secs_f64() / settle_iters as f64) * 1000.0;
    drop(eng_flt);

    // 6. Deep BigFixed orbit (1e-220, 20k iters, dense interior point).
    let bigfixed_orbit_limbs = BigFixed::required_frac_limbs(1e-220);
    let bf_cx = BigFixed::from_decimal_str(
        "-0.251234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890",
        bigfixed_orbit_limbs,
    )
    .unwrap();
    let bf_cy = BigFixed::from_decimal_str(
        "0.1234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890",
        bigfixed_orbit_limbs,
    )
    .unwrap();
    let t_bf = Instant::now();
    let bf_orbit = ReferenceOrbit::compute(black_box(&bf_cx), black_box(&bf_cy), orbit_iters, 256.0);
    let secs_bf = t_bf.elapsed().as_secs_f64().max(1e-9);
    assert!(
        !bf_orbit.escaped && bf_orbit.len() >= orbit_iters as usize,
        "expected dense non-escaping BigFixed orbit"
    );
    let bigfixed_orbit_ms = secs_bf * 1000.0;
    let bigfixed_orbit_kiter_per_sec = (orbit_iters as f64 / 1000.0) / secs_bf;

    FullSpeedtestReport {
        base,
        dp_4k_avg_ms,
        dp_4k_fps,
        dp_4k_reuse_pct,
        pack_4k_ms,
        pack_4k_mbps,
        rescaled_pert_ms,
        rescaled_pert_fps,
        rescaled_ref_len,
        rescaled_4wide_mpix_per_sec,
        burning_ship_pert_ms,
        burning_ship_pert_fps,
        burning_ship_ref_len,
        aux_de_mandel_ms,
        aux_de_mandel_fps,
        aux_de_mandel9_ms,
        aux_de_mandel9_fps,
        filter_relief_ms,
        filter_stereogram_ms,
        filter_ssaa_blur_first_ms,
        filter_blur_settle_avg_ms,
        bigfixed_orbit_ms,
        bigfixed_orbit_kiter_per_sec,
        bigfixed_orbit_limbs,
    }
}

/// Prints a formatted human-readable extended speedtest report to stdout.
pub fn print_full_speedtest_report(r: &FullSpeedtestReport) {
    print_speedtest_report(&r.base);
    println!("--- extended workloads (--speedtest-full) ---");
    println!(
        "4K DP zoom (3840x2160)  : {:7.2} ms/frame | {:7.1} FPS | reuse {:5.1}%",
        r.dp_4k_avg_ms, r.dp_4k_fps, r.dp_4k_reuse_pct
    );
    println!(
        "4K RGBA pack            : {:7.2} ms/frame | {:7.1} MiB/s",
        r.pack_4k_ms, r.pack_4k_mbps
    );
    println!(
        "Rescaled pert (1e-180)  : {:7.2} ms/frame | {:7.2} FPS | ref {} pts",
        r.rescaled_pert_ms, r.rescaled_pert_fps, r.rescaled_ref_len
    );
    println!(
        "Rescaled 4-wide (1e-180): {:7.2} Mpix/s",
        r.rescaled_4wide_mpix_per_sec
    );
    println!(
        "BurningShip pert(1e-40) : {:7.2} ms/frame | {:7.2} FPS | ref {} pts",
        r.burning_ship_pert_ms, r.burning_ship_pert_fps, r.burning_ship_ref_len
    );
    println!(
        "Aux+DE Mandel           : {:7.2} ms/frame | {:7.2} FPS",
        r.aux_de_mandel_ms, r.aux_de_mandel_fps
    );
    println!(
        "Aux+DE Mandel9          : {:7.2} ms/frame | {:7.2} FPS",
        r.aux_de_mandel9_ms, r.aux_de_mandel9_fps
    );
    println!(
        "Filter relief (E+Em+3D) : {:7.2} ms/frame",
        r.filter_relief_ms
    );
    println!(
        "Filter stereogram       : {:7.2} ms/frame",
        r.filter_stereogram_ms
    );
    println!(
        "Filter SSAA2+Blur first : {:7.2} ms/frame | settle {:6.2} ms/frame",
        r.filter_ssaa_blur_first_ms, r.filter_blur_settle_avg_ms
    );
    println!(
        "BigFixed orbit (1e-220) : {:7.2} ms | {:7.2} kiter/s | {} frac limbs",
        r.bigfixed_orbit_ms, r.bigfixed_orbit_kiter_per_sec, r.bigfixed_orbit_limbs
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn speedtest_small_grid_produces_finite_positive_metrics() {
        let report = run_speedtest(SpeedtestConfig {
            width: 128,
            height: 96,
            zoom_frames: 4,
            upload_iters: 4,
        });
        assert_eq!(report.width, 128);
        assert_eq!(report.height, 96);
        assert!(report.rgba_pack_ms.is_finite() && report.rgba_pack_ms > 0.0);
        assert!(report.rgba_pack_fps.is_finite() && report.rgba_pack_fps > 0.0);
        assert!(report.memcpy_ms.is_finite() && report.memcpy_ms > 0.0);
        assert!(report.simd_m_iter_per_sec.is_finite() && report.simd_m_iter_per_sec > 0.0);
        assert!(report.pert_ms.is_finite() && report.pert_ms > 0.0);
        assert!(report.dp_zoom_avg_ms.is_finite() && report.dp_zoom_avg_ms > 0.0);
    }

    #[test]
    fn speedtest_full_small_grid_produces_finite_positive_metrics() {
        let report = run_speedtest_full_with_dims(
            SpeedtestConfig {
                width: 96,
                height: 64,
                zoom_frames: 2,
                upload_iters: 2,
            },
            128,
            96,
            2,
            2,
            128,
            16,
        );
        assert!(report.dp_4k_avg_ms.is_finite() && report.dp_4k_avg_ms > 0.0);
        assert!(report.pack_4k_ms.is_finite() && report.pack_4k_ms > 0.0);
        assert!(report.rescaled_pert_ms.is_finite() && report.rescaled_pert_ms > 0.0);
        assert!(
            report.rescaled_4wide_mpix_per_sec.is_finite()
                && report.rescaled_4wide_mpix_per_sec > 0.0
        );
        assert!(report.burning_ship_pert_ms.is_finite() && report.burning_ship_pert_ms > 0.0);
        assert!(report.aux_de_mandel_ms.is_finite() && report.aux_de_mandel_ms > 0.0);
        assert!(report.aux_de_mandel9_ms.is_finite() && report.aux_de_mandel9_ms > 0.0);
        assert!(report.filter_relief_ms.is_finite() && report.filter_relief_ms > 0.0);
        assert!(report.filter_stereogram_ms.is_finite() && report.filter_stereogram_ms > 0.0);
        assert!(report.bigfixed_orbit_ms.is_finite() && report.bigfixed_orbit_ms > 0.0);
        assert_eq!(report.bigfixed_orbit_limbs, BigFixed::required_frac_limbs(1e-220));
    }
}
