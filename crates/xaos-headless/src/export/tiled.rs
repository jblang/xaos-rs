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

//! Absolute-coordinate sampling with halo tiles, full-width row strips for SIRDS, and
//! full-height column strips for 3D. A reference orbit/BLA is built once per view.

use super::{check_cancel, ImageExportOptions};
use std::io::{Read, Seek, SeekFrom, Write};
use std::sync::atomic::{AtomicBool, Ordering};
use xaos_core::filters::{
    stereogram::depth_cycle, AntialiasMode, EdgeFilter, EmbossFilter, SampleBufferView,
    StarfieldFilter, StereogramFilter, ThreeDFilter,
};
use xaos_core::fractal::{
    FormulaEvaluator, FractalSpec, PerturbationEvaluator, PixelEvaluator, ReferenceOrbit,
};
use xaos_core::nav::SessionController;
use xaos_core::palette::{
    color_sample, palette_entry, AuxSample, FractalSample, SampleAux, TrueColor, TrueColorPalette,
};
use xaos_core::scene::SceneFile;
use xaos_core::viewport::ComplexRect;
use xaos_core::zoom::{
    escaping_points, find_iteration_limit, WorkerPool, PERTURBATION_PIXEL_STEP_THRESHOLD,
};

pub struct TiledRenderer {
    scene: SceneFile,
    options: ImageExportOptions,
    pub rect: ComplexRect,
    orbit: Option<ReferenceOrbit>,
    aa: usize,
    palette: TrueColorPalette,
    pool: WorkerPool,
    /// The palette entry that stereograms show closest to the viewer.
    nearest: u32,
}

/// Escape samples and colors of a rectangle of pixels.
struct Samples {
    samples: Vec<FractalSample>,
    aux: SampleAux,
    pixels: Vec<TrueColor>,
}

impl TiledRenderer {
    pub fn new(
        scene: &SceneFile,
        options: &ImageExportOptions,
        cancel: &AtomicBool,
    ) -> Result<Self, String> {
        options.validate()?;
        check_cancel(cancel)?;
        let session = SessionController::with_state(scene.state.clone());
        let mut scene = scene.clone();
        scene.state = session.state().clone();
        let rect = scene
            .state
            .viewport
            .complex_rect(options.width, options.height);
        let spec = scene.state.fractal_spec();
        if rect.half_width.min(rect.half_height) < 1e-12 && !spec.supports_perturbation() {
            return Err("this formula/plane does not support accurate deep-zoom export".into());
        }
        let aa = options.aa.max(if scene.state.filters.antialias.enabled {
            match scene.state.filters.antialias.mode {
                AntialiasMode::Ssaa4x4 => 4,
                _ => 2,
            }
        } else {
            1
        });
        let sample_step = (rect.width() / options.width as f64)
            .min(rect.height() / options.height as f64)
            / aa as f64;
        let use_perturbation = spec.supports_perturbation()
            && (scene.state.calculation.force_perturbation
                || sample_step < PERTURBATION_PIXEL_STEP_THRESHOLD);
        let compute_orbit = |rect: &ComplexRect, max_iterations| {
            if !use_perturbation {
                return Ok(None);
            }
            ReferenceOrbit::compute_for_formula(
                spec.perturb_formula().unwrap(),
                &spec.mode,
                &rect.origin_x,
                &rect.origin_y,
                max_iterations,
                spec.bailout_sq,
                Some(cancel),
            )
            .map(Some)
            .ok_or("Render cancelled")
        };
        let orbit = compute_orbit(&rect, spec.max_iterations)?;
        let mut renderer = Self {
            scene,
            options: options.clone(),
            rect,
            orbit,
            aa,
            palette: session.active_palette().clone(),
            pool: WorkerPool::new(std::thread::available_parallelism().map_or(1, |n| n.get())),
            nearest: 0,
        };
        let limit = renderer.needed_iterations(cancel)?;
        if limit > spec.max_iterations {
            renderer.orbit = compute_orbit(&renderer.rect, limit)?;
            renderer.scene.state.calculation.manual_max_iterations = Some(limit);
        }
        if renderer.scene.state.filters.uses_stereogram() {
            renderer.nearest = renderer.nearest_entry(cancel)?;
        }
        Ok(renderer)
    }

    /// Finds the limit that the picture needs, as the screen does, if it is automatic.
    fn needed_iterations(&self, cancel: &AtomicBool) -> Result<u32, String> {
        let state = &self.scene.state;
        let spec = state.fractal_spec();
        let limit = spec.max_iterations;
        let calculation = &state.calculation;
        if calculation.manual_max_iterations.is_some() || calculation.iter_multiplier < 1.0 {
            return Ok(limit);
        }
        let step_x = self.rect.width() / 64.0;
        let step_y = self.rect.height() / 40.0;
        let grid: Vec<_> = (0..64 * 40)
            .map(|i| {
                let (x, y) = ((i % 64) as f64 + 0.5, (i / 64) as f64 + 0.5);
                (
                    x * step_x - self.rect.half_width,
                    y * step_y - self.rect.half_height,
                )
            })
            .collect();
        let escapes = |limit, points: &[(f64, f64)]| {
            if check_cancel(cancel).is_err() {
                return vec![false; points.len()];
            }
            let mut spec = spec.clone();
            spec.max_iterations = limit;
            escaping_points(&self.evaluator(&spec), spec.use_periodicity, points, &self.pool)
        };
        let escaped = escapes(limit, &grid);
        let inside: Vec<_> = grid
            .iter()
            .zip(&escaped)
            .filter(|(_, &escaped)| !escaped)
            .map(|(&point, _)| point)
            .collect();
        let cap = calculation.max_iterations_cap;
        let found = find_iteration_limit(limit, cap, 16, grid.len(), inside, escapes);
        check_cancel(cancel)?;
        Ok(found)
    }

    /// Finds the smallest outside palette entry on a coarse grid over the whole picture, because
    /// bands are drawn before the rest of the picture is known.
    fn nearest_entry(&self, cancel: &AtomicBool) -> Result<u32, String> {
        let (width, height) = (self.options.width, self.options.height);
        let step = width.max(height).div_ceil(256);
        let grid = self.sample(0, 0, width.div_ceil(step), height.div_ceil(step), step, cancel)?;
        let state = &self.scene.state;
        let max_iterations = state.fractal_spec().max_iterations;
        let nearest = grid.samples.iter().enumerate().map(|(idx, &sample)| {
            palette_entry(
                sample,
                grid.aux.is_active().then(|| grid.aux.get(idx)),
                &state.palette.coloring,
                max_iterations,
                depth_cycle(max_iterations),
                true,
            )
        });
        Ok(nearest.filter(|&entry| entry != 0).min().unwrap_or(0))
    }

    fn evaluator<'a>(&'a self, spec: &'a FractalSpec) -> PixelEvaluator<'a> {
        if let Some(orbit) = &self.orbit {
            PixelEvaluator::perturbation(PerturbationEvaluator::new(
                orbit,
                0.0,
                0.0,
                spec.max_iterations,
                spec.bailout_sq,
                None,
            ))
        } else {
            PixelEvaluator::standard(
                FormulaEvaluator::from_spec(spec, 0.0),
                self.rect.origin_x.to_f64(),
                self.rect.origin_y.to_f64(),
                spec.plane,
            )
        }
        .rotated(self.scene.state.angle_rad)
    }

    /// Calculates `w` by `h` pixels starting at `(x, y)`, taking every `step`th pixel.
    fn sample(
        &self,
        x: usize,
        y: usize,
        w: usize,
        h: usize,
        step: usize,
        cancel: &AtomicBool,
    ) -> Result<Samples, String> {
        check_cancel(cancel)?;
        let state = &self.scene.state;
        let spec = state.fractal_spec();
        let evaluator = self.evaluator(&spec);
        let coloring = state.palette.coloring;
        let periodic =
            !self.options.slowmode && spec.use_periodicity && !coloring.disables_periodicity();
        let aa = self.aa;
        let step_x = self.rect.width() / self.options.width as f64;
        let step_y = self.rect.height() / self.options.height as f64;
        let phase = state
            .palette
            .phase
            .rem_euclid(self.palette.cycle_len() as f32);
        let color = |sample, aux| {
            color_sample(
                &self.palette,
                sample,
                aux,
                &coloring,
                spec.max_iterations,
                phase,
            )
        };
        let eval = |gx: f64, gy: f64| {
            let dx = -self.rect.half_width + gx * step_x;
            let dy = -self.rect.half_height + gy * step_y;
            let (sample, aux) = if coloring.needs_dist_est() {
                let (s, a) = evaluator.evaluate_sample_with_de(dx, dy, periodic, step_x);
                (s, Some(a))
            } else if coloring.needs_aux() {
                let (s, a) = evaluator.evaluate_sample_with_aux(dx, dy, periodic);
                (s, Some(a))
            } else {
                (evaluator.evaluate_sample(dx, dy, periodic), None)
            };
            (sample, aux, color(sample, aux))
        };
        let mut data = vec![(FractalSample::interior(), None::<AuxSample>, 0); w * h];
        self.pool.par_chunks_mut(&mut data, w, |row, dst| {
            if cancel.load(Ordering::Relaxed) {
                return;
            }
            if aa == 1 && !coloring.needs_aux() {
                let dy = -self.rect.half_height + ((y + row * step) as f64 + 0.5) * step_y;
                evaluator.evaluate_row(
                    dst.len(),
                    |col| -self.rect.half_width + ((x + col * step) as f64 + 0.5) * step_x,
                    dy,
                    periodic,
                    |col, sample| dst[col] = (sample, None, color(sample, None)),
                );
                return;
            }
            for (col, out) in dst.iter_mut().enumerate() {
                let gx = x + col * step;
                let gy = y + row * step;
                let (sample, aux, center) = eval(gx as f64 + 0.5, gy as f64 + 0.5);
                if aa == 1 {
                    *out = (sample, aux, center);
                    continue;
                }
                let mut colors = [0; 16];
                for sy in 0..aa {
                    for sx in 0..aa {
                        colors[sy * aa + sx] = eval(
                            gx as f64 + (sx as f64 + 0.5) / aa as f64,
                            gy as f64 + (sy as f64 + 0.5) / aa as f64,
                        )
                        .2;
                    }
                }
                *out = (
                    sample,
                    aux,
                    xaos_core::filters::antialias::average_linear_rgb(&colors[..aa * aa]),
                );
            }
        });
        check_cancel(cancel)?;
        let mut aux = SampleAux::default();
        if coloring.needs_aux() {
            aux.ensure_len_with_de(data.len(), coloring.needs_dist_est());
            for (idx, (_, value, _)) in data.iter().enumerate() {
                aux.set(idx, value.unwrap_or_default());
            }
        }
        let (samples, pixels) = data.into_iter().map(|(s, _, color)| (s, color)).unzip();
        Ok(Samples {
            samples,
            aux,
            pixels,
        })
    }

    fn tile(
        &self,
        x: usize,
        y: usize,
        w: usize,
        h: usize,
        cancel: &AtomicBool,
    ) -> Result<Vec<TrueColor>, String> {
        let Samples {
            samples,
            aux,
            mut pixels,
        } = self.sample(x, y, w, h, 1, cancel)?;
        let state = &self.scene.state;
        let view = SampleBufferView {
            width: w,
            height: h,
            samples: &samples,
            aux: aux.is_active().then_some(&aux),
            max_iterations: state.fractal_spec().max_iterations,
            coloring: state.palette.coloring,
            palette: &self.palette,
            palette_phase: state.palette.phase,
            view_size: 2.0 * self.rect.half_width.min(self.rect.half_height),
            pixel_scale: 1,
        };
        let mut scratch = Vec::new();
        let cfg = state.filters;
        if cfg.emboss.enabled {
            EmbossFilter(cfg.emboss).apply_with_edges(
                &view,
                &cfg.edge,
                &mut pixels,
                &mut scratch,
                &self.pool,
            );
        } else if cfg.edge.enabled {
            EdgeFilter(cfg.edge).apply_samples(&view, None, &mut pixels, &mut scratch, &self.pool);
        }
        if cfg.starfield.enabled {
            StarfieldFilter(cfg.starfield).apply_samples(&view, &mut pixels, &self.pool, (x, y));
        }
        if cfg.threed.enabled {
            ThreeDFilter(cfg.threed).apply_samples(
                &view,
                None,
                &mut pixels,
                &mut scratch,
                &self.pool,
            );
        }
        if cfg.uses_stereogram() {
            StereogramFilter(cfg.stereogram).apply_rows(
                &view,
                &mut pixels,
                &self.pool,
                y,
                self.nearest,
            );
        }
        Ok(pixels)
    }

    /// Emits complete scanline bands in order, without a full-sized RAM buffer.
    pub fn render_bands(
        &mut self,
        cancel: &AtomicBool,
        mut emit: impl FnMut(usize, &[TrueColor]) -> Result<(), String>,
    ) -> Result<(), String> {
        let (width, height, size) = (
            self.options.width,
            self.options.height,
            self.options.tile_size,
        );
        // Two pixels cover successive sample-space stencils, including projection normals.
        let halo = if self.scene.state.filters.emboss.enabled {
            EmbossFilter::HALO
        } else {
            2
        };
        if self.scene.state.filters.threed.enabled {
            // PNG requires rows, while 3D needs columns. Transpose through a temporary
            // disk spool so even 16K projections don't allocate an entire frame.
            let mut spool = tempfile::tempfile().map_err(|e| e.to_string())?;
            let strip_width = size.min((1024 * 1024 / height).max(1));
            for x in (0..width).step_by(strip_width) {
                let end = (x + strip_width).min(width);
                let left = x.saturating_sub(halo);
                let right = (end + halo).min(width);
                let tile = self.tile(left, 0, right - left, height, cancel)?;
                let mut bytes = Vec::with_capacity((end - x) * 4);
                for y in 0..height {
                    bytes.clear();
                    for c in &tile[y * (right - left) + x - left..y * (right - left) + end - left] {
                        bytes.extend_from_slice(&c.to_le_bytes());
                    }
                    spool
                        .seek(SeekFrom::Start(((y * width + x) * 4) as u64))
                        .map_err(|e| e.to_string())?;
                    spool.write_all(&bytes).map_err(|e| e.to_string())?;
                }
            }
            spool.rewind().map_err(|e| e.to_string())?;
            let mut bytes = vec![0; width * 4];
            let mut row = vec![0; width];
            for y in 0..height {
                check_cancel(cancel)?;
                spool.read_exact(&mut bytes).map_err(|e| e.to_string())?;
                for (c, &b) in row.iter_mut().zip(bytes.as_chunks::<4>().0) {
                    *c = u32::from_le_bytes(b);
                }
                emit(y, &row)?;
            }
            return Ok(());
        }
        for y in (0..height).step_by(size) {
            let bottom = (y + size).min(height);
            // Stereograms draw rows in pairs, which start at an even row.
            let top = y.saturating_sub(halo) & !1;
            let padded_bottom = (bottom + halo).min(height);
            let tile_width = if self.scene.state.filters.uses_stereogram() {
                width
            } else {
                size
            };
            let mut band = vec![0; width * (bottom - y)];
            for x in (0..width).step_by(tile_width) {
                let end = (x + tile_width).min(width);
                let left = x.saturating_sub(halo);
                let right = (end + halo).min(width);
                let tile = self.tile(left, top, right - left, padded_bottom - top, cancel)?;
                for row in y..bottom {
                    let start = (row - top) * (right - left) + x - left;
                    band[(row - y) * width + x..(row - y) * width + end]
                        .copy_from_slice(&tile[start..start + end - x]);
                }
            }
            emit(y, &band)?;
        }
        Ok(())
    }

    pub fn render_frame(&mut self, cancel: &AtomicBool) -> Result<Vec<TrueColor>, String> {
        let mut pixels = Vec::with_capacity(self.options.width * self.options.height);
        self.render_bands(cancel, |_, band| {
            pixels.extend_from_slice(band);
            Ok(())
        })?;
        Ok(pixels)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use xaos_core::{
        bigfixed::BigFixed,
        fractal::Formula,
        nav::{CalculationSettings, SessionState},
        scene::SceneMeta,
        viewport::Viewport,
        zoom::ZoomEngine,
    };

    fn precision_scene(span: f64) -> SceneFile {
        let state = SessionState {
            viewport: Viewport::at_high_precision(
                BigFixed::from_decimal_str("-1.76329", 8).unwrap(),
                BigFixed::from_decimal_str("0", 8).unwrap(),
                span,
            ),
            calculation: CalculationSettings {
                manual_max_iterations: Some(32),
                ..Default::default()
            },
            ..Default::default()
        };
        SceneFile::from_session_state(state, SceneMeta::default())
    }

    #[test]
    fn poster_resolution_selects_perturbation_before_f64_columns_collapse() {
        let scene = precision_scene(2.1e-12);
        let options = ImageExportOptions {
            width: 16384,
            height: 16384,
            ..Default::default()
        };
        let cancel = AtomicBool::new(false);
        let renderer = TiledRenderer::new(&scene, &options, &cancel).unwrap();
        assert!(
            renderer.orbit.is_some(),
            "16K sampling needs relative perturbation coordinates"
        );
        // A tile can be evaluated without allocating a full poster framebuffer.
        assert_eq!(renderer.tile(8192, 8192, 4, 4, &cancel).unwrap().len(), 16);
    }

    #[test]
    fn an_automatic_limit_rises_to_what_the_picture_needs() {
        let mut scene = precision_scene(1e-7);
        // Between the bulbs of Seahorse Valley, points need many iterations at little depth.
        scene.state.viewport = Viewport::at_high_precision(
            BigFixed::from_f64(-0.7500001, 4),
            BigFixed::from_f64(0.0001, 4),
            1e-6,
        );
        scene.state.calculation.manual_max_iterations = None;
        let options = ImageExportOptions {
            width: 160,
            height: 100,
            ..Default::default()
        };
        let cancel = AtomicBool::new(false);
        let limit = |scene: &SceneFile| {
            let renderer = TiledRenderer::new(scene, &options, &cancel).unwrap();
            renderer.scene.state.fractal_spec().max_iterations
        };
        let formula = scene.state.fractal_spec().max_iterations;
        assert!(limit(&scene) >= 4 * formula, "{} from {formula}", limit(&scene));
        scene.state.calculation.manual_max_iterations = Some(1500);
        assert_eq!(limit(&scene), 1500);
        // The whole set gains too little from a higher limit.
        scene.state.viewport = Viewport::mandelbrot_default();
        scene.state.calculation.manual_max_iterations = None;
        assert_eq!(limit(&scene), scene.state.fractal_spec().max_iterations);
    }

    #[test]
    fn precision_selection_accounts_for_both_export_and_scene_supersampling() {
        let mut scene = precision_scene(2e-12);
        let options = ImageExportOptions {
            width: 16,
            height: 16,
            ..Default::default()
        };
        let cancel = AtomicBool::new(false);
        assert!(TiledRenderer::new(&scene, &options, &cancel)
            .unwrap()
            .orbit
            .is_none());
        let ssaa = ImageExportOptions {
            aa: 2,
            ..options.clone()
        };
        assert!(TiledRenderer::new(&scene, &ssaa, &cancel)
            .unwrap()
            .orbit
            .is_some());
        scene.state.filters.antialias.enabled = true;
        scene.state.filters.antialias.mode = AntialiasMode::Ssaa4x4;
        assert!(TiledRenderer::new(&scene, &options, &cancel)
            .unwrap()
            .orbit
            .is_some());
    }

    #[test]
    fn a_scene_file_with_a_user_formula_exports_what_the_engine_renders() {
        let mut state = SessionState {
            formula: Formula::user("z^2+c*(1+rand(0.25))", "c/2").unwrap(),
            ..SessionState::default()
        };
        // Powers of two keep the sample coordinates exact.
        state.viewport = Viewport {
            span_x: 4.0,
            span_y: 4.0,
            ..state.formula.default_viewport()
        };
        let json = SceneFile::from_session_state(state, SceneMeta::default()).to_json();
        let scene = SceneFile::from_json(&json).unwrap();

        let options = ImageExportOptions {
            width: 32,
            height: 32,
            ..Default::default()
        };
        let cancel = AtomicBool::new(false);
        let renderer = TiledRenderer::new(&scene, &options, &cancel).unwrap();
        let exported = renderer.tile(0, 0, 32, 32, &cancel).unwrap();

        let mut session = SessionController::with_state(scene.state.clone());
        let spec = scene.state.fractal_spec();
        let mut engine = ZoomEngine::with_spec(32, 32, spec, session.active_palette().clone());
        session.sync_to_engine(&mut engine, true);
        engine.set_solid_guess_range(1);
        // An export samples pixel centers and the engine samples their corners.
        let mut rect = scene.state.viewport.complex_rect(32, 32);
        let half = rect.width() / 64.0;
        rect.origin_x = BigFixed::from_f64(half, 2);
        rect.origin_y = BigFixed::from_f64(half, 2);
        engine.render_frame(rect, None);
        assert!(exported.iter().any(|&p| p != exported[0]));
        let differing: Vec<_> = (0..32 * 32)
            .filter(|&i| exported[i] != engine.pixels()[i])
            .map(|i| (i % 32, i / 32, engine.samples()[i]))
            .collect();
        assert!(differing.is_empty(), "{} {differing:?}", differing.len());
    }

    #[test]
    fn a_deep_user_formula_exports_what_the_engine_renders() {
        let deep_scene = |formula: &str| {
            let state = SessionState {
                formula: Formula::user(formula, "1").unwrap(),
                viewport: Viewport::at_high_precision(
                    BigFixed::from_f64(0.0, 4),
                    BigFixed::from_f64(1.0, 4),
                    2f64.powi(-70),
                ),
                calculation: CalculationSettings {
                    manual_max_iterations: Some(500),
                    ..Default::default()
                },
                ..SessionState::default()
            };
            SceneFile::from_session_state(state, SceneMeta::default())
        };
        let options = ImageExportOptions {
            width: 32,
            height: 32,
            ..Default::default()
        };
        let cancel = AtomicBool::new(false);
        assert!(TiledRenderer::new(&deep_scene("tan(z-1)^2+c+1"), &options, &cancel).is_err());

        let scene = deep_scene("(z-1)^2+c+1");
        let renderer = TiledRenderer::new(&scene, &options, &cancel).unwrap();
        let exported = renderer.tile(0, 0, 32, 32, &cancel).unwrap();

        let mut session = SessionController::with_state(scene.state.clone());
        let spec = scene.state.fractal_spec();
        let mut engine = ZoomEngine::with_spec(32, 32, spec, session.active_palette().clone());
        session.sync_to_engine(&mut engine, true);
        engine.set_solid_guess_range(1);
        // An export samples pixel centers and the engine samples their corners.
        let mut rect = scene.state.viewport.complex_rect(32, 32);
        rect.origin_x = rect.origin_x.add_f64(rect.width() / 64.0);
        rect.origin_y = rect.origin_y.add_f64(rect.height() / 64.0);
        assert!(engine.render_frame(rect, None).used_perturbation);
        assert!(exported.iter().any(|&p| p != exported[0]));
        // The two use different reference orbits, so colors can round differently.
        let close = |a: TrueColor, b: TrueColor| {
            let (a, b) = (a.to_le_bytes(), b.to_le_bytes());
            a.iter().zip(b).all(|(&a, b)| a.abs_diff(b) <= 1)
        };
        let same = (0..32 * 32).filter(|&i| close(exported[i], engine.pixels()[i])).count();
        assert!(same >= 1014, "{same} of 1024");
    }
}
