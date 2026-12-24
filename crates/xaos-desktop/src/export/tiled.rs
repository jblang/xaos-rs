// SPDX-License-Identifier: GPL-2.0-or-later
//! Absolute-coordinate sampling with halo tiles, full-width row strips for SIRDS, and
//! full-height column strips for 3D. A reference orbit/BLA is built once per view.

use super::{check_cancel, ImageExportOptions};
use std::io::{Read, Seek, SeekFrom, Write};
use std::sync::atomic::{AtomicBool, Ordering};
use xaos_core::filters::{
    stereogram::depth_cycle, AntialiasMode, EdgeFilter, EmbossFilter, SampleBufferView,
    SampleFilter, StarfieldFilter, StereogramFilter, ThreeDFilter,
};
use xaos_core::fractal::{
    FormulaEvaluator, PerturbFormula, PerturbationEvaluator, PixelEvaluator, ReferenceOrbit,
};
use xaos_core::nav::SessionController;
use xaos_core::palette::{
    color_sample, palette_entry, AuxSample, FractalSample, SampleAux, TrueColor, TrueColorPalette,
};
use xaos_core::scene::SceneFile;
use xaos_core::viewport::ComplexRect;
use xaos_core::zoom::{WorkerPool, PERTURBATION_PIXEL_STEP_THRESHOLD};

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
        let orbit = if use_perturbation {
            Some(
                ReferenceOrbit::compute_for_formula(
                    PerturbFormula::from_formula_id(spec.formula).unwrap(),
                    &spec.mode,
                    &rect.origin_x,
                    &rect.origin_y,
                    spec.max_iterations,
                    spec.bailout_sq,
                    Some(cancel),
                )
                .ok_or("Render cancelled")?,
            )
        } else {
            None
        };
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
        if renderer.scene.state.filters.uses_stereogram() {
            renderer.nearest = renderer.nearest_entry(cancel)?;
        }
        Ok(renderer)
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
        let evaluator = if let Some(orbit) = &self.orbit {
            PixelEvaluator::Perturbation(PerturbationEvaluator::new(
                orbit,
                0.0,
                0.0,
                if self.rect.half_width < 1e-130 {
                    self.rect.half_width.max(1e-260)
                } else {
                    1.0
                },
                spec.max_iterations,
                spec.bailout_sq,
                None,
            ))
        } else {
            PixelEvaluator::Standard {
                evaluator: FormulaEvaluator::from_spec(&spec, 0.0),
                origin_x: self.rect.origin_x.to_f64(),
                origin_y: self.rect.origin_y.to_f64(),
                plane: spec.plane,
            }
        }
        .rotated(state.angle_rad);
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
            (
                sample,
                aux,
                color_sample(
                    &self.palette,
                    sample,
                    aux,
                    &coloring,
                    spec.max_iterations,
                    phase,
                ),
            )
        };
        let mut data = vec![(FractalSample::interior(), None::<AuxSample>, 0); w * h];
        self.pool.par_chunks_mut(&mut data, w, |row, dst| {
            if cancel.load(Ordering::Relaxed) {
                return;
            }
            if aa == 1 && !coloring.needs_aux() {
                for (group, chunk) in dst.chunks_mut(4).enumerate() {
                    let dx = std::array::from_fn(|lane| {
                        -self.rect.half_width
                            + ((x + (group * 4 + lane) * step) as f64 + 0.5) * step_x
                    });
                    let dy = [-self.rect.half_height + ((y + row * step) as f64 + 0.5) * step_y; 4];
                    let samples = evaluator.evaluate_4_samples(dx, dy, periodic);
                    for (out, sample) in chunk.iter_mut().zip(samples) {
                        *out = (
                            sample,
                            None,
                            color_sample(
                                &self.palette,
                                sample,
                                None,
                                &coloring,
                                spec.max_iterations,
                                phase,
                            ),
                        );
                    }
                }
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
            EdgeFilter(cfg.edge).apply_samples(&view, &mut pixels, &mut scratch, &self.pool);
        }
        if cfg.starfield.enabled {
            StarfieldFilter(cfg.starfield).apply_samples_at(
                &view,
                &mut pixels,
                &mut scratch,
                &self.pool,
                x,
                y,
            );
        }
        if cfg.threed.enabled {
            ThreeDFilter(cfg.threed).apply_samples(&view, &mut pixels, &mut scratch, &self.pool);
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
        nav::{CalculationSettings, SessionState},
        scene::SceneMeta,
        viewport::Viewport,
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
}
