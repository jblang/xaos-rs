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
use xaos_core::mandelbrot::{MandelbrotConfig, MandelbrotEvaluator};
use xaos_core::palette::TrueColorPalette;
use xaos_core::viewport::Viewport;
use xaos_core::zoom::ZoomEngine;

use crate::gui::render_thread::pack_truecolor_to_rgba;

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
    let simd_batches = ((pixels_count / 4).max(1024)).min(32_768);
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
}
