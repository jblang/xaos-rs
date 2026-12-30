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

//! Turns the samples of a frame into pixels: all of them, some rows, or only the new lines.

use crate::palette::{
    color_sample, AuxSample, ColoringSpec, FractalSample, OutColorMode, SampleAux, TrueColor,
    TrueColorPalette,
};

use super::worker_pool::WorkerPool;

/// The cheapest way to color a sample that gives the right pixel.
#[derive(Clone, Copy, PartialEq, Eq)]
enum Way {
    /// The iteration count is the index of the color.
    Lookup,
    /// By iteration count, with smoothing or a shifted palette.
    Blend,
    /// Everything else.
    Any,
}

/// The settings that turn a sample into a color.
#[derive(Clone, Copy)]
pub(super) struct Colorizer<'a> {
    palette: &'a TrueColorPalette,
    coloring: ColoringSpec,
    phase: f32,
    max_iterations: u32,
    way: Way,
}

impl<'a> Colorizer<'a> {
    pub(super) fn new(
        palette: &'a TrueColorPalette,
        coloring: ColoringSpec,
        phase: f32,
        max_iterations: u32,
    ) -> Self {
        let phase = phase.rem_euclid(palette.cycle_len() as f32);
        let way = if !coloring.is_fast_path() {
            Way::Any
        } else if coloring.out_mode == OutColorMode::Smooth || phase != 0.0 {
            Way::Blend
        } else {
            Way::Lookup
        };
        Self {
            palette,
            coloring,
            phase,
            max_iterations,
            way,
        }
    }

    /// Whether coloring a sample is so cheap that copying pixels of the last frame is slower.
    pub(super) fn is_lookup(&self) -> bool {
        self.way == Way::Lookup
    }

    /// Takes `way` as an argument, so that loops which pass a constant don't decide per pixel.
    #[inline(always)]
    fn color_as(
        &self,
        way: Way,
        sample: FractalSample,
        aux: impl FnOnce() -> Option<AuxSample>,
    ) -> TrueColor {
        match way {
            Way::Lookup if sample.is_interior() => self.palette.interior(),
            Way::Lookup => self.palette.exterior(sample.iter),
            Way::Blend => {
                let smooth = self.coloring.out_mode == OutColorMode::Smooth;
                self.palette.color_of_prewrapped(sample, smooth, self.phase)
            }
            Way::Any => color_sample(
                self.palette,
                sample,
                aux(),
                &self.coloring,
                self.max_iterations,
                self.phase,
            ),
        }
    }

    #[inline(always)]
    pub(super) fn color(&self, sample: FractalSample, aux: Option<AuxSample>) -> TrueColor {
        self.color_as(self.way, sample, || aux)
    }

    /// Whether the color depends on the fraction of a sample.
    pub(super) fn is_smooth(&self) -> bool {
        matches!(
            self.coloring.out_mode,
            OutColorMode::Smooth | OutColorMode::SmoothLog
        )
    }

    /// Colors neighboring pixels, the first of which has the index `start`.
    fn color_run(
        &self,
        samples: &[FractalSample],
        aux: &SampleAux,
        start: usize,
        pixels: &mut [TrueColor],
    ) {
        let samples = &samples[start..start + pixels.len()];
        let run = pixels.iter_mut().zip(samples);
        match self.way {
            Way::Lookup => run.for_each(|(out, &s)| *out = self.color_as(Way::Lookup, s, || None)),
            Way::Blend => run.for_each(|(out, &s)| *out = self.color_as(Way::Blend, s, || None)),
            Way::Any => run.zip(start..).for_each(|((out, &s), i)| {
                *out = self.color_as(Way::Any, s, || aux.is_active().then(|| aux.get(i)));
            }),
        }
    }

    /// Like [`color_run`](Self::color_run), but shares long runs between the threads.
    pub(super) fn color_all(
        &self,
        samples: &[FractalSample],
        aux: &SampleAux,
        start: usize,
        pixels: &mut [TrueColor],
        pool: &WorkerPool,
    ) {
        if pool.num_threads() > 1 && pixels.len() >= 100_000 {
            let chunk = (pixels.len() / pool.num_threads()).max(16_384);
            pool.par_chunks_mut(pixels, chunk, |i, dst| {
                self.color_run(samples, aux, start + i * chunk, dst);
            });
        } else {
            self.color_run(samples, aux, start, pixels);
        }
    }

    /// Colors the lines marked in `new_rows` and `new_cols`, but no line that still waits for its
    /// samples.
    #[allow(clippy::too_many_arguments)]
    pub(super) fn color_new_lines(
        &self,
        samples: &[FractalSample],
        aux: &SampleAux,
        new_rows: &[bool],
        new_cols: &[bool],
        waiting_rows: &[bool],
        waiting_cols: &[bool],
        pixels: &mut [TrueColor],
        pool: &WorkerPool,
    ) {
        let (width, height) = (new_cols.len(), new_rows.len());
        let cols: Vec<usize> = (0..width)
            .filter(|&x| new_cols[x] && !waiting_cols[x])
            .collect();
        let color_rows = |first_row: usize, dst: &mut [TrueColor]| {
            for (y, dst_row) in (first_row..).zip(dst.chunks_exact_mut(width)) {
                if waiting_rows[y] {
                    continue;
                }
                let color = |x: usize| {
                    let idx = y * width + x;
                    self.color_as(self.way, samples[idx], || {
                        aux.is_active().then(|| aux.get(idx))
                    })
                };
                if new_rows[y] {
                    for (x, out) in dst_row.iter_mut().enumerate() {
                        if !waiting_cols[x] {
                            *out = color(x);
                        }
                    }
                } else {
                    for &x in &cols {
                        dst_row[x] = color(x);
                    }
                }
            }
        };
        if pool.num_threads() > 1 && width * height >= 200_000 {
            let bands = (pool.num_threads() * 2).min(height).max(1);
            let rows = height.div_ceil(bands);
            pool.par_chunks_mut(pixels, rows * width, |i, dst| color_rows(i * rows, dst));
        } else {
            color_rows(0, pixels);
        }
    }
}
