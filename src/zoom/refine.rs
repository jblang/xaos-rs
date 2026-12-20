//! Time-sliced in-place interior pixel refinement after smooth `max_iterations` increases.

use std::time::Instant;

use crate::palette::TrueColor;

use super::{FrameStats, RenderPassCtx};

/// Re-evaluates currently-interior pixels in-place starting at `start_row`, stopping
/// early if `deadline` is reached so interactive frames stay smooth.
///
/// Returns the next row index to refine (`>= height` when complete).
pub(super) fn refine_interior_pixels(
    ctx: RenderPassCtx<'_>,
    start_row: usize,
    x_coords: &[f64],
    y_coords: &[f64],
    deadline: Option<Instant>,
    pixels: &mut [TrueColor],
    stats: &mut FrameStats,
) -> usize {
    let width = ctx.width;
    let height = ctx.height;
    if width == 0 || height == 0 || start_row >= height {
        return height;
    }

    let interior = ctx.evaluator.interior();
    let refine_row_indexed = |row: &mut [TrueColor], dy: f64| -> usize {
        let mut evaluated = 0usize;
        let mut batch_x = [0usize; 4];
        let mut batch_dx = [0.0_f64; 4];
        let mut batch_len = 0usize;

        for x in 0..width {
            if row[x] != interior {
                continue;
            }
            batch_x[batch_len] = x;
            batch_dx[batch_len] = x_coords[x];
            batch_len += 1;

            if batch_len == 4 {
                let colors =
                    ctx.evaluator
                        .evaluate_4_pixels(batch_dx, [dy; 4], ctx.use_periodicity);
                for lane in 0..4 {
                    row[batch_x[lane]] = colors[lane];
                }
                evaluated += 4;
                batch_len = 0;
            }
        }
        for lane in 0..batch_len {
            row[batch_x[lane]] =
                ctx.evaluator
                    .evaluate_pixel(batch_dx[lane], dy, ctx.use_periodicity);
        }
        evaluated + batch_len
    };

    let mut cur_y = start_row;
    let slice_rows = if deadline.is_some() { 16 } else { height };

    while cur_y < height {
        let end_y = (cur_y + slice_rows).min(height);
        let chunk_len = end_y - cur_y;
        let band_slice = &mut pixels[cur_y * width..end_y * width];

        let eval_count: usize = if ctx.num_threads > 1 && chunk_len >= 8 {
            let threads = ctx.num_threads.min(chunk_len / 2).max(1);
            let rows_per_band = (chunk_len + threads - 1) / threads;
            let band_pixels = rows_per_band * width;
            std::thread::scope(|scope| {
                let handles: Vec<_> = band_slice
                    .chunks_mut(band_pixels)
                    .enumerate()
                    .map(|(band_idx, band)| {
                        let y_base = cur_y + band_idx * rows_per_band;
                        scope.spawn(move || {
                            let mut count = 0usize;
                            for (local_y, row) in band.chunks_exact_mut(width).enumerate() {
                                count += refine_row_indexed(row, y_coords[y_base + local_y]);
                            }
                            count
                        })
                    })
                    .collect();
                handles.into_iter().map(|h| h.join().unwrap()).sum()
            })
        } else {
            let mut count = 0usize;
            for (local_y, row) in band_slice.chunks_exact_mut(width).enumerate() {
                count += refine_row_indexed(row, y_coords[cur_y + local_y]);
            }
            count
        };

        stats.pixels_evaluated += eval_count;
        cur_y = end_y;

        if let Some(dl) = deadline {
            if cur_y < height && Instant::now() >= dl {
                return cur_y;
            }
        }
    }

    height
}
