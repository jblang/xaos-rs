//! Queue-based boundary-tracing renderer modeled on XaoS's `src/engine/btrace.cpp`.
//!
//! Used for full-screen initial and reset frames: evaluates the outer border and traces
//! along color boundaries with a 4-neighbor frontier queue, then fills enclosed uniform
//! regions horizontally in a single pass. This avoids evaluating large interior lakes
//! and uniform exterior bands while preserving connected filaments.

use std::collections::VecDeque;

use crate::mandelbrot::PixelEvaluator;
use crate::palette::TrueColor;

const STATE_UNKNOWN: u8 = 0;
const STATE_QUEUED: u8 = 1;
const STATE_CALCULATED: u8 = 2;

/// Renders the entire `width x height` frame using boundary tracing.
///
/// Returns `(pixels_evaluated, pixels_filled, rows_mirrored)`.
#[allow(clippy::too_many_arguments)]
pub fn render_boundary_trace(
    width: usize,
    height: usize,
    x_offsets: &[f64],
    y_offsets: &[f64],
    symmetric_y: bool,
    evaluator: &PixelEvaluator<'_>,
    use_periodicity: bool,
    pixels: &mut [TrueColor],
) -> (usize, usize, usize) {
    if width == 0 || height == 0 {
        return (0, 0, 0);
    }

    if width < 4 || height < 4 {
        let mut evaluated = 0usize;
        for (y, &dy) in y_offsets.iter().enumerate() {
            let row = &mut pixels[y * width..(y + 1) * width];
            for (x, &dx) in x_offsets.iter().enumerate() {
                row[x] = evaluator.evaluate_pixel(dx, dy, use_periodicity);
                evaluated += 1;
            }
        }
        return (evaluated, 0, 0);
    }

    // When vertically symmetric around y = 0, trace only the top half including the axis row.
    let trace_height = if symmetric_y {
        (height / 2) + 1
    } else {
        height
    };
    let trace_height = trace_height.min(height);

    let cell_count = width * trace_height;
    let mut state = vec![STATE_UNKNOWN; cell_count];
    let mut queue = VecDeque::with_capacity((width + trace_height) * 4);
    let mut evaluated = 0usize;

    let eval_and_enqueue = |x: usize,
                            y: usize,
                            state: &mut [u8],
                            pixels: &mut [TrueColor],
                            queue: &mut VecDeque<(usize, usize)>,
                            evaluated: &mut usize| {
        let idx = y * width + x;
        if state[idx] == STATE_CALCULATED {
            return;
        }
        pixels[idx] = evaluator.evaluate_pixel(x_offsets[x], y_offsets[y], use_periodicity);
        state[idx] = STATE_CALCULATED;
        *evaluated += 1;
        queue.push_back((x, y));
    };

    // Seed top and bottom borders of the traced region using 4-wide SIMD batches.
    for &border_y in &[0usize, trace_height - 1] {
        let dy = y_offsets[border_y];
        let row_off = border_y * width;
        let mut x = 0;
        while x + 4 <= width {
            let dx4 = [
                x_offsets[x],
                x_offsets[x + 1],
                x_offsets[x + 2],
                x_offsets[x + 3],
            ];
            let colors = evaluator.evaluate_4_pixels(dx4, [dy; 4], use_periodicity);
            for lane in 0..4 {
                let idx = row_off + x + lane;
                pixels[idx] = colors[lane];
                state[idx] = STATE_CALCULATED;
                queue.push_back((x + lane, border_y));
            }
            evaluated += 4;
            x += 4;
        }
        while x < width {
            eval_and_enqueue(x, border_y, &mut state, pixels, &mut queue, &mut evaluated);
            x += 1;
        }
    }

    // Seed left and right borders.
    for y in 1..(trace_height - 1) {
        eval_and_enqueue(0, y, &mut state, pixels, &mut queue, &mut evaluated);
        eval_and_enqueue(width - 1, y, &mut state, pixels, &mut queue, &mut evaluated);
    }

    // Trace boundaries: whenever a calculated pixel differs from any calculated 4-neighbor,
    // evaluate its uncalculated 4-neighbors (and diagonals when on a boundary) to wrap the edge.
    let mut deferred_eval = Vec::with_capacity(8);
    while let Some((x, y)) = queue.pop_front() {
        let idx = y * width + x;
        let color = pixels[idx];

        let mut differs = false;
        if x > 0 && state[idx - 1] == STATE_CALCULATED && pixels[idx - 1] != color {
            differs = true;
        } else if x + 1 < width && state[idx + 1] == STATE_CALCULATED && pixels[idx + 1] != color {
            differs = true;
        } else if y > 0 && state[idx - width] == STATE_CALCULATED && pixels[idx - width] != color {
            differs = true;
        } else if y + 1 < trace_height
            && state[idx + width] == STATE_CALCULATED
            && pixels[idx + width] != color
        {
            differs = true;
        }

        if !differs {
            continue;
        }

        deferred_eval.clear();
        let x_lo = x.saturating_sub(1);
        let x_hi = (x + 1).min(width - 1);
        let y_lo = y.saturating_sub(1);
        let y_hi = (y + 1).min(trace_height - 1);

        for ny in y_lo..=y_hi {
            let row_off = ny * width;
            for nx in x_lo..=x_hi {
                let nidx = row_off + nx;
                if state[nidx] == STATE_UNKNOWN {
                    state[nidx] = STATE_QUEUED;
                    deferred_eval.push((nx, ny));
                }
            }
        }

        // Evaluate newly discovered neighbors (in 4-wide batches when at least 4 exist).
        let mut i = 0;
        while i + 4 <= deferred_eval.len() {
            let p0 = deferred_eval[i];
            let p1 = deferred_eval[i + 1];
            let p2 = deferred_eval[i + 2];
            let p3 = deferred_eval[i + 3];
            let colors = evaluator.evaluate_4_pixels(
                [
                    x_offsets[p0.0],
                    x_offsets[p1.0],
                    x_offsets[p2.0],
                    x_offsets[p3.0],
                ],
                [
                    y_offsets[p0.1],
                    y_offsets[p1.1],
                    y_offsets[p2.1],
                    y_offsets[p3.1],
                ],
                use_periodicity,
            );
            for (lane, &(nx, ny)) in deferred_eval[i..i + 4].iter().enumerate() {
                let nidx = ny * width + nx;
                pixels[nidx] = colors[lane];
                state[nidx] = STATE_CALCULATED;
                queue.push_back((nx, ny));
            }
            evaluated += 4;
            i += 4;
        }
        while i < deferred_eval.len() {
            let (nx, ny) = deferred_eval[i];
            let nidx = ny * width + nx;
            pixels[nidx] = evaluator.evaluate_pixel(x_offsets[nx], y_offsets[ny], use_periodicity);
            state[nidx] = STATE_CALCULATED;
            queue.push_back((nx, ny));
            evaluated += 1;
            i += 1;
        }
    }

    // Fill enclosed monochromatic interiors left-to-right.
    let mut filled = 0usize;
    for y in 0..trace_height {
        let row_off = y * width;
        let mut last_color = pixels[row_off];
        for x in 1..width {
            let idx = row_off + x;
            if state[idx] == STATE_CALCULATED {
                last_color = pixels[idx];
            } else {
                pixels[idx] = last_color;
                filled += 1;
            }
        }
    }

    // Mirror bottom half from top half when symmetric around y = 0.
    let mut mirrored_rows = 0usize;
    if symmetric_y {
        for dst_y in trace_height..height {
            let src_y = height - dst_y;
            if src_y < trace_height {
                let src_off = src_y * width;
                let dst_off = dst_y * width;
                pixels.copy_within(src_off..src_off + width, dst_off);
                mirrored_rows += 1;
                filled += width;
            } else {
                let dy = y_offsets[dst_y];
                for x in 0..width {
                    pixels[dst_y * width + x] =
                        evaluator.evaluate_pixel(x_offsets[x], dy, use_periodicity);
                    evaluated += 1;
                }
            }
        }
    }

    (evaluated, filled, mirrored_rows)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::mandelbrot::{MandelbrotConfig, MandelbrotEvaluator};
    use crate::palette::TrueColorPalette;
    use crate::viewport::Viewport;

    #[test]
    fn boundary_trace_matches_brute_force_and_skips_pixels() {
        let width = 160;
        let height = 120;
        let palette = TrueColorPalette::xaos_default();
        let config = MandelbrotConfig {
            max_iterations: 200,
            bailout_radius_sq: 4.0,
            use_periodicity: false,
        };
        let rect = Viewport::mandelbrot_default().complex_rect(width, height);
        let x_step = rect.width() / width as f64;
        let y_step = rect.height() / height as f64;
        let x_offsets: Vec<f64> = (0..width)
            .map(|x| -rect.half_width + x as f64 * x_step)
            .collect();
        let y_offsets: Vec<f64> = (0..height)
            .map(|y| -rect.half_height + y as f64 * y_step)
            .collect();

        let eval = PixelEvaluator::Standard {
            evaluator: MandelbrotEvaluator::new(config, 0.0, &palette),
            origin_x: rect.origin_x.to_f64(),
            origin_y: rect.origin_y.to_f64(),
        };

        let mut btrace_buf = vec![0; width * height];
        let (evaluated, filled, mirrored) = render_boundary_trace(
            width,
            height,
            &x_offsets,
            &y_offsets,
            true,
            &eval,
            false,
            &mut btrace_buf,
        );

        assert!(
            filled > 0,
            "expected boundary trace to fill interior/exterior pixels"
        );
        assert!(mirrored > 0, "expected symmetry mirroring");
        assert!(
            evaluated < width * height / 2,
            "expected < 50% evaluated pixels, got {evaluated}/{}",
            width * height
        );

        // Compare against brute force (using same exact symmetry pairing for bottom half).
        let mut ref_buf = vec![0; width * height];
        for y in 0..=(height / 2) {
            for x in 0..width {
                ref_buf[y * width + x] = eval.evaluate_pixel(x_offsets[x], y_offsets[y], false);
            }
        }
        for dst_y in (height / 2 + 1)..height {
            let src_y = height - dst_y;
            ref_buf.copy_within(src_y * width..(src_y + 1) * width, dst_y * width);
        }

        let mismatches = btrace_buf
            .iter()
            .zip(ref_buf.iter())
            .filter(|(a, b)| a != b)
            .count();
        // Allow tiny edge differences only if a disconnected single-pixel speck sits inside
        // a uniform lake; on default view this should be virtually zero.
        assert!(
            mismatches <= 2,
            "boundary trace had {mismatches} mismatched pixels out of {}",
            width * height
        );
    }
}
