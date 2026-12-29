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

//! The Julia preview of scripts in exported animations, drawn where the original XaoS has it.

use super::{tiled::TiledRenderer, ImageExportOptions};
use std::sync::atomic::AtomicBool;
use xaos_core::bigfixed::BigFixed;
use xaos_core::filters::FilterConfig;
use xaos_core::fractal::{render_julia_disc, FractalMode};
use xaos_core::nav::{JuliaExplorerMode, SessionState};
use xaos_core::palette::TrueColorPalette;
use xaos_core::scene::{SceneFile, SceneMeta};

/// A square in the top left corner, half as large as the shorter side of the picture.
#[derive(Default)]
pub struct JuliaInset {
    key: Option<String>,
    pixels: Vec<u32>,
}

/// The seed of the preview that `state` shows, if any.
pub fn visible_seed(state: &SessionState) -> Option<(f64, f64)> {
    let shown = state.julia_explorer_mode == JuliaExplorerMode::Pip
        && !matches!(state.mode, FractalMode::Julia { .. });
    state.scripted_julia_seed.filter(|_| shown)
}

impl JuliaInset {
    pub fn draw(
        &mut self,
        state: &SessionState,
        seed: (f64, f64),
        palette: &TrueColorPalette,
        options: &ImageExportOptions,
        output: &mut [u32],
        cancel: &AtomicBool,
    ) -> Result<(), String> {
        let size = options.width.min(options.height) / 2;
        if size == 0 {
            return Ok(());
        }
        let mut inset = state.clone();
        inset.mode = FractalMode::Julia {
            seed_re: BigFixed::from_f64(seed.0, 2),
            seed_im: BigFixed::from_f64(seed.1, 2),
        };
        inset.viewport = state.formula.default_viewport();
        inset.angle_rad = 0.0;
        inset.filters = FilterConfig::default();
        let scene = SceneFile::from_session_state(inset, SceneMeta::default());
        let key = scene.to_json();
        if self.key.as_ref() != Some(&key) {
            let disc = render_julia_disc(&state.formula, seed, size, palette, state.palette.phase);
            self.pixels = match disc {
                Some(pixels) => pixels,
                None => {
                    let options = ImageExportOptions {
                        width: size,
                        height: size,
                        aa: 1,
                        ..options.clone()
                    };
                    TiledRenderer::new(&scene, &options, cancel)?.render_frame(cancel)?
                }
            };
            self.key = Some(key);
        }
        for (from, to) in self
            .pixels
            .chunks_exact(size)
            .zip(output.chunks_exact_mut(options.width))
        {
            to[..size].copy_from_slice(from);
        }
        Ok(())
    }
}
