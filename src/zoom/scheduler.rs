//! Binary-subdivision interleaved scheduler and interruptible priority-queue scheduler.

use std::time::Instant;

use crate::palette::TrueColor;

use super::cols::{calculate_column, calculate_columns_batch};
use super::dp::{AxisPlan, NONE_SLOT};
use super::rows::{
    calculate_row, compute_row_pixels, compute_row_pixels_tile, find_symmetric_neighbors,
    rebuild_clean_indices,
};
use super::{FrameStats, RenderPassCtx};

/// How often (in tasks) `calculate_prioritized` polls `Instant::now()`.
const DEADLINE_CHECK_STRIDE: usize = 4;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum AxisKind {
    Column,
    Row,
}

#[derive(Clone, Copy, Debug)]
pub(super) struct AxisTask {
    axis: AxisKind,
    index: usize,
    priority: f64,
}

fn calculate_rows_batch(
    ctx: RenderPassCtx<'_>,
    pending_rows: &[usize],
    pixels: &mut [TrueColor],
    x_plan: &AxisPlan,
    y_plan: &mut AxisPlan,
    clean_xs: &[usize],
    stats: &mut FrameStats,
) {
    let use_parallel =
        ctx.num_threads > 1 && (pending_rows.len() >= 12 || ctx.max_iterations >= 1500);

    if !use_parallel {
        for &ry in pending_rows {
            y_plan.needs_pixels[ry] = false;
            calculate_row(ctx, ry, pixels, x_plan, y_plan, clean_xs, stats);
        }
        return;
    }

    let width = ctx.width;
    let pixels_ro: &[TrueColor] = pixels;
    let x_coords = &x_plan.coords;
    let y_coords = &y_plan.coords;

    if pending_rows.len() < ctx.num_threads && clean_xs.len() >= 128 {
        let tiles_per_row = (ctx.num_threads / pending_rows.len()).clamp(2, clean_xs.len() / 64);
        let tile_size = (clean_xs.len() + tiles_per_row - 1) / tiles_per_row;
        let mut tile_tasks = Vec::with_capacity(pending_rows.len() * tiles_per_row);
        for &ry in pending_rows {
            let (uy, dy) =
                find_symmetric_neighbors(ry, ctx.height, &y_plan.needs_pixels, ctx.guess_range);
            let mut ci_start = 0;
            while ci_start < clean_xs.len() {
                let ci_end = (ci_start + tile_size).min(clean_xs.len());
                tile_tasks.push((ry, uy, dy, ci_start, ci_end));
                ci_start = ci_end;
            }
        }

        let results: Vec<_> = std::thread::scope(|scope| {
            let handles: Vec<_> = tile_tasks
                .iter()
                .map(|&(ry, uy, dy, ci_start, ci_end)| {
                    scope.spawn(move || {
                        let up_row = uy.map(|u| &pixels_ro[u * width..(u + 1) * width]);
                        let down_row = dy.map(|d| &pixels_ro[d * width..(d + 1) * width]);
                        let (tile_buf, ev, gu) = compute_row_pixels_tile(
                            y_coords[ry],
                            x_coords,
                            clean_xs,
                            ci_start,
                            ci_end,
                            up_row,
                            down_row,
                            ctx.use_periodicity,
                            ctx.evaluator,
                        );
                        (ry, ci_start, ci_end, tile_buf, ev, gu)
                    })
                })
                .collect();
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });

        for (ry, ci_start, ci_end, tile_buf, ev, gu) in results {
            let dst = &mut pixels[ry * width..][..width];
            for (local_i, &x) in clean_xs[ci_start..ci_end].iter().enumerate() {
                dst[x] = tile_buf[local_i];
            }
            stats.pixels_evaluated += ev;
            stats.pixels_solid_guessed += gu;
        }
        for &ry in pending_rows {
            y_plan.needs_calc[ry] = false;
            y_plan.needs_pixels[ry] = false;
        }
    } else {
        let row_tasks: Vec<_> = pending_rows
            .iter()
            .map(|&ry| {
                let (uy, dy) =
                    find_symmetric_neighbors(ry, ctx.height, &y_plan.needs_pixels, ctx.guess_range);
                (ry, uy, dy)
            })
            .collect();
        let chunk_size = (row_tasks.len() + ctx.num_threads - 1) / ctx.num_threads;

        let results: Vec<_> = std::thread::scope(|scope| {
            let handles: Vec<_> = row_tasks
                .chunks(chunk_size)
                .map(|chunk| {
                    scope.spawn(move || {
                        let mut out = Vec::with_capacity(chunk.len());
                        for &(ry, uy, dy) in chunk {
                            let mut row_buf = vec![0u32; width];
                            let up_row = uy.map(|u| &pixels_ro[u * width..(u + 1) * width]);
                            let down_row = dy.map(|d| &pixels_ro[d * width..(d + 1) * width]);
                            let (ev, gu) = compute_row_pixels(
                                y_coords[ry],
                                x_coords,
                                clean_xs,
                                up_row,
                                down_row,
                                &mut row_buf,
                                ctx.use_periodicity,
                                ctx.evaluator,
                            );
                            out.push((ry, row_buf, ev, gu));
                        }
                        out
                    })
                })
                .collect();
            handles
                .into_iter()
                .flat_map(|h| h.join().unwrap())
                .collect()
        });

        for (ry, row_buf, ev, gu) in results {
            let dst = &mut pixels[ry * width..][..width];
            for &x in clean_xs {
                dst[x] = row_buf[x];
            }
            stats.pixels_evaluated += ev;
            stats.pixels_solid_guessed += gu;
            y_plan.needs_calc[ry] = false;
            y_plan.needs_pixels[ry] = false;
        }
    }
}

/// Calculation in binary-subdivision stride order (`calculatenew`), upgraded with
/// zoom-out border-first seeding, parallel row/column passes, row-major multi-column sweeps,
/// 4-wide SIMD batching, and optional deadline checking between stride passes.
///
/// Returns `true` if `deadline` expired before finishing all rows and columns.
#[allow(clippy::too_many_arguments)]
pub(super) fn calculate_interleaved(
    ctx: RenderPassCtx<'_>,
    pixels: &mut [TrueColor],
    x_plan: &mut AxisPlan,
    y_plan: &mut AxisPlan,
    clean_xs: &mut Vec<usize>,
    clean_ys: &mut Vec<usize>,
    zoom_out_border_first: bool,
    deadline: Option<Instant>,
    stats: &mut FrameStats,
) -> bool {
    let width = ctx.width;
    let height = ctx.height;
    rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
    rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);

    // Zoom-out border-first pass: calculate outermost dirty rows/cols first so newly
    // exposed bands near the edges have clean neighbors on both sides for solid guessing.
    if zoom_out_border_first {
        let mut x_changed = false;
        let mut y_changed = false;
        for &edge_y in &[0usize, height.saturating_sub(1)] {
            if y_plan.needs_calc[edge_y] {
                y_plan.needs_pixels[edge_y] = false;
                calculate_row(ctx, edge_y, pixels, x_plan, y_plan, clean_xs, stats);
                y_changed = true;
            }
        }
        if y_changed {
            rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);
        }
        for &edge_x in &[0usize, width.saturating_sub(1)] {
            if x_plan.needs_calc[edge_x] {
                x_plan.needs_pixels[edge_x] = false;
                calculate_column(ctx, edge_x, pixels, x_plan, y_plan, clean_ys, stats);
                x_changed = true;
            }
        }
        if x_changed {
            rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
        }
    }

    let stride = (ctx.guess_range * 2).clamp(1, 16);
    let mut visited = [false; 16];
    let mut order = [0usize; 16];
    order[0] = 0;
    visited[0] = true;
    let mut count = 1usize;

    while count < stride {
        for i in 0..stride {
            if !visited[i] {
                let mut end = i;
                while end < stride && !visited[end] {
                    end += 1;
                }
                let mid = (end + i) / 2;
                visited[mid] = true;
                order[count] = mid;
                count += 1;
            }
        }
    }

    let mut pending_rows = Vec::with_capacity(height / stride + 1);
    let mut pending_cols = Vec::with_capacity(width / stride + 1);

    for (pass_idx, &offset) in order[..stride].iter().enumerate() {
        if pass_idx > 0 {
            if let Some(dl) = deadline {
                if clean_xs.len() >= 2 && clean_ys.len() >= 2 && Instant::now() >= dl {
                    return true;
                }
            }
        }

        pending_rows.clear();
        let mut y = offset;
        while y < height {
            if y_plan.needs_calc[y] {
                pending_rows.push(y);
            }
            y += stride;
        }
        if !pending_rows.is_empty() {
            calculate_rows_batch(ctx, &pending_rows, pixels, x_plan, y_plan, clean_xs, stats);
            rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);
        }

        pending_cols.clear();
        let mut x = offset;
        while x < width {
            if x_plan.needs_calc[x] {
                pending_cols.push(x);
            }
            x += stride;
        }
        if !pending_cols.is_empty() {
            calculate_columns_batch(ctx, &pending_cols, pixels, x_plan, y_plan, clean_ys, stats);
            rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
        }
    }
    false
}

fn assign_run_priorities(plan: &mut AxisPlan, start: usize, end: usize) {
    let mut lo = start;
    while lo < end {
        let mid = lo + ((end - lo) >> 1);
        plan.priorities[mid] *= plan.coords[end] - plan.coords[mid];
        if plan.mirror_target[mid] != NONE_SLOT {
            plan.priorities[mid] *= 0.5;
        }
        assign_run_priorities(plan, lo, mid);
        lo = mid + 1;
    }
}

fn enqueue_axis_runs(plan: &mut AxisPlan, axis: AxisKind, queue: &mut Vec<AxisTask>) {
    let len = plan.len();
    let mut i = 0;
    while i < len {
        if plan.needs_calc[i] {
            let run_start = i;
            while i < len && plan.needs_calc[i] {
                i += 1;
            }
            let end_idx = if i == len { len - 1 } else { i };
            assign_run_priorities(plan, run_start, end_idx);
            for k in run_start..i {
                queue.push(AxisTask {
                    axis,
                    index: k,
                    priority: plan.priorities[k],
                });
            }
        } else {
            i += 1;
        }
    }
}

/// Interruptible calculation ordered by descending gap priority with throttled deadline checks.
#[allow(clippy::too_many_arguments)]
pub(super) fn calculate_prioritized(
    ctx: RenderPassCtx<'_>,
    pixels: &mut [TrueColor],
    x_plan: &mut AxisPlan,
    y_plan: &mut AxisPlan,
    queue: &mut Vec<AxisTask>,
    clean_xs: &mut Vec<usize>,
    clean_ys: &mut Vec<usize>,
    deadline: Instant,
    stats: &mut FrameStats,
) -> bool {
    queue.clear();

    let mut dirty_cols = x_plan.needs_pixels.iter().filter(|&&d| d).count();
    let mut dirty_rows = y_plan.needs_pixels.iter().filter(|&&d| d).count();

    enqueue_axis_runs(x_plan, AxisKind::Column, queue);
    enqueue_axis_runs(y_plan, AxisKind::Row, queue);

    if queue.is_empty() {
        return false;
    }

    queue.sort_unstable_by(|a, b| {
        b.priority
            .partial_cmp(&a.priority)
            .unwrap_or(core::cmp::Ordering::Equal)
    });

    rebuild_clean_indices(&x_plan.needs_pixels, clean_xs);
    rebuild_clean_indices(&y_plan.needs_pixels, clean_ys);

    let max_dirty_cols = ctx.width.saturating_sub(2);
    let max_dirty_rows = ctx.height.saturating_sub(2);
    let mut incomplete = false;

    for (task_num, task) in queue.iter().copied().enumerate() {
        if task_num % DEADLINE_CHECK_STRIDE == 0
            && dirty_cols <= max_dirty_cols
            && dirty_rows <= max_dirty_rows
            && Instant::now() >= deadline
        {
            incomplete = true;
            break;
        }

        match task.axis {
            AxisKind::Column => {
                x_plan.needs_pixels[task.index] = false;
                dirty_cols = dirty_cols.saturating_sub(1);
                calculate_column(ctx, task.index, pixels, x_plan, y_plan, clean_ys, stats);
                let pos = clean_xs.partition_point(|&c| c < task.index);
                clean_xs.insert(pos, task.index);
            }
            AxisKind::Row => {
                y_plan.needs_pixels[task.index] = false;
                dirty_rows = dirty_rows.saturating_sub(1);
                calculate_row(ctx, task.index, pixels, x_plan, y_plan, clean_xs, stats);
                let pos = clean_ys.partition_point(|&r| r < task.index);
                clean_ys.insert(pos, task.index);
            }
        }
    }

    incomplete
}
