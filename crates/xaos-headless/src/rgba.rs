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

//! Converts rendered pixels to the RGBA bytes that textures and image files use.

use xaos_core::palette::TrueColor;
use xaos_core::zoom::WorkerPool;

/// Converts packed `0x00RRGGBB` truecolor pixels into unmultiplied RGBA8 bytes.
#[inline]
fn pack_truecolor_slice(pixels: &[TrueColor], out: &mut [u8]) {
    debug_assert_eq!(out.len(), pixels.len() * 4);
    let (src_chunks, src_rem) = pixels.as_chunks::<8>();
    let (dst_chunks, dst_rem) = out.as_chunks_mut::<32>();
    for (src, dst) in src_chunks.iter().zip(dst_chunks.iter_mut()) {
        for (i, &px) in src.iter().enumerate() {
            let bytes = ((px << 8) | 0xFF).to_be_bytes();
            let off = i * 4;
            dst[off..off + 4].copy_from_slice(&bytes);
        }
    }
    for (&px, dst) in src_rem.iter().zip(dst_rem.as_chunks_mut::<4>().0.iter_mut()) {
        *dst = ((px << 8) | 0xFF).to_be_bytes();
    }
}

/// Converts packed `0x00RRGGBB` truecolor pixels into unmultiplied RGBA8 bytes.
pub fn pack_truecolor_to_rgba(pixels: &[TrueColor], out: &mut Vec<u8>) {
    let needed = pixels.len().saturating_mul(4);
    out.resize(needed, 255);
    pack_truecolor_slice(pixels, &mut out[..needed]);
}

/// Parallel variant of [`pack_truecolor_to_rgba`] used for HiDPI/4K+ framebuffers.
pub fn pack_truecolor_to_rgba_parallel(
    pixels: &[TrueColor],
    out: &mut Vec<u8>,
    pool: &WorkerPool,
) {
    out.resize(pixels.len().saturating_mul(4), 255);
    pack_truecolor_into_rgba(pixels, out, pool);
}

/// Like [`pack_truecolor_to_rgba_parallel`], into a buffer of exactly four bytes per pixel.
pub fn pack_truecolor_into_rgba(pixels: &[TrueColor], out: &mut [u8], pool: &WorkerPool) {
    assert_eq!(out.len(), pixels.len() * 4);
    if pool.num_threads() <= 1 || pixels.len() < 1_000_000 {
        pack_truecolor_slice(pixels, out);
        return;
    }
    let num_chunks = (pool.num_threads() * 2).max(1);
    let chunk_pixels = pixels.len().div_ceil(num_chunks).next_multiple_of(8);
    pool.par_chunks_mut(out, chunk_pixels * 4, |chunk_idx, dst| {
        let start = chunk_idx * chunk_pixels;
        let count = dst.len() / 4;
        pack_truecolor_slice(&pixels[start..start + count], dst);
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    use xaos_core::nav::CalculationSettings;
    use xaos_core::palette::TrueColorPalette;
    use xaos_core::viewport::Viewport;
    use xaos_core::zoom::ZoomEngine;

    #[test]
    fn pack_truecolor_to_rgba_preserves_rgb_and_opaque_alpha() {
        let pixels = [0x0012_3456, 0x00AB_CDEF, 0x0000_0000];
        let mut rgba = Vec::new();
        pack_truecolor_to_rgba(&pixels, &mut rgba);
        assert_eq!(
            rgba,
            vec![0x12, 0x34, 0x56, 0xFF, 0xAB, 0xCD, 0xEF, 0xFF, 0x00, 0x00, 0x00, 0xFF]
        );
    }

    #[test]
    fn pack_truecolor_parallel_matches_scalar_and_handles_tail() {
        let len = 1_000_005;
        let pixels: Vec<TrueColor> = (0..len)
            .map(|i| (((i * 37) & 0xFF) << 16 | ((i * 91) & 0xFF) << 8 | ((i * 13) & 0xFF)) as u32)
            .collect();
        let mut seq = Vec::new();
        let mut par = Vec::new();
        pack_truecolor_to_rgba(&pixels, &mut seq);
        let engine = ZoomEngine::new(
            16,
            16,
            CalculationSettings::default().to_mandelbrot_config(&Viewport::mandelbrot_default()),
            TrueColorPalette::xaos_default(),
        );
        pack_truecolor_to_rgba_parallel(&pixels, &mut par, engine.worker_pool());
        assert_eq!(seq, par);
        assert_eq!(&seq[..4], &[0, 0, 0, 255]);
        let mut tail_seq = Vec::new();
        pack_truecolor_to_rgba(&pixels[..11], &mut tail_seq);
        assert_eq!(tail_seq, seq[..44]);
    }
}
