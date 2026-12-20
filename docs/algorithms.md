# Algorithms in xaos-rs

`xaos-rs` combines XaoS's classic real-time dynamic-programming (DP) pixel-reuse engine with modern deep-zoom perturbation theory, Bilinear Approximation (BLA), pure-Rust arbitrary-precision fixed-point arithmetic, and a zero-dependency `std` work-stealing thread pool.

This document describes every algorithm implemented across the codebase, along with its exact formulas, thresholds, data structures, complexity, and source references.

## Table of Contents

1. [End-to-End Frame Rendering Pipeline](#1-end-to-end-frame-rendering-pipeline)
2. [Per-Axis Dynamic Programming Pixel Reuse (XaoS Algorithm)](#2-per-axis-dynamic-programming-pixel-reuse-xaos-algorithm)
3. [Coalesced Copying, Interleaved Scheduling, Solid Guessing & Gap Filling](#3-coalesced-copying-interleaved-scheduling-solid-guessing--gap-filling)
4. [Queue-Based Parallel Boundary Tracing](#4-queue-based-parallel-boundary-tracing)
5. [Standard `f64` Mandelbrot Evaluation](#5-standard-f64-mandelbrot-evaluation)
6. [Arbitrary-Precision Fixed-Point Arithmetic (`BigFixed`)](#6-arbitrary-precision-fixed-point-arithmetic-bigfixed)
7. [Deep-Zoom Perturbation Theory, Rescaling, Zhuoran Rebasing & BLA](#7-deep-zoom-perturbation-theory-rescaling-zhuoran-rebasing--bla)
8. [Continuous Smooth Coloring & Fast Palette Lookup](#8-continuous-smooth-coloring--fast-palette-lookup)
9. [Keyframe Cache, Zoom Kinematics & Adaptive Iterations](#9-keyframe-cache-zoom-kinematics--adaptive-iterations)
10. [Persistent Pure-`std` Work-Stealing Thread Pool](#10-persistent-pure-std-work-stealing-thread-pool)
11. [Summary of Key Thresholds & Constants](#11-summary-of-key-thresholds--constants)

---

## 1. End-to-End Frame Rendering Pipeline

**Source:** `src/zoom/mod.rs` (`ZoomEngine::render_frame`)

Each frame operates on a double-buffered grid of continuous `FractalSample` values (`curr_samples` / `prev_samples`) rather than packed RGB pixels. RGB conversion happens once at the end of the frame so coloring operations never trigger recomputation.

```mermaid
flowchart TD
    Start["render_frame(rect, time_budget)"] --> Mode{"pixel_step < 1e-13?"}
    Mode -->|"No"| Std["Standard f64 SIMD (periodicity on)"]
    Mode -->|"Yes"| Rescale{"half_width < 1e-130?"}
    Rescale -->|"No"| Pert["Unscaled perturbation"]
    Rescale -->|"Yes"| PertS["Rescaled perturbation (u = dz / scale)"]

    Std --> Reset{"needs_full_reset?"}
    Pert --> Reset
    PertS --> Reset

    Reset -->|"Yes"| Btrace["Fast Path A: render_btrace_with_retry (up to 3 attempts)"]
    Btrace --> SaveA["Save state, resolve_pixels, maybe_record keyframe"]

    Reset -->|"No"| Prep["Swap buffers, KeyframeCache::try_restore, rebase offsets"]
    Prep --> DP["Step 1: plan_axis_approximation (X and Y with y = 0 symmetry)"]
    DP --> Id{"Zero-copy identity?"}
    Id -->|"Yes"| FastB["Fast Path B: swap back, resolve_pixels if pixels_dirty"]
    Id -->|"No"| Copy["Step 2: build_horizontal_copy_spans and copy_reused_samples"]
    Copy --> Inter["Step 3: calculate_interleaved (deadline-checked)"]
    Inter --> Mir["Step 4: apply_row_symmetry and apply_column_symmetry"]
    Mir --> Ref["Step 4b: refine_interior_pixels (time-sliced on iter increase)"]
    Ref --> Ex["Step 4c: Exhaustion recovery (async OrbitWorker or sync btrace retry)"]
    Ex --> Inc{"incomplete?"}
    Inc -->|"Yes"| Gap["Step 5: fill_uncalculated_gaps"]
    Inc -->|"No"| Fin["Save state, resolve_pixels, maybe_record keyframe, update EMA"]
    Gap --> Fin
```

### Evaluator Mode Selection

`pixel_step = rect.width() / width.max(1) as f64`:

- **Standard `f64` mode** (`pixel_step >= 1e-13`): Uses 4-wide lockstep `f64` evaluation with adaptive periodicity checking (`periodicity_tolerance = pixel_step`). Keeping the threshold at `1e-13` (`PERTURBATION_PIXEL_STEP_THRESHOLD`) retains roughly 225 ULPs/pixel of safety margin for $|c| \le 2$.
- **Unscaled perturbation mode** (`pixel_step < 1e-13` and `half_width >= 1e-130`): Uses `f64` deltas $\delta z$ and $\delta c$ around a high-precision `ReferenceOrbit`. Periodicity checking is disabled.
- **Rescaled perturbation mode** (`half_width < 1e-130`, `RESCALE_SPAN_THRESHOLD`): Scales deltas by $s = \max(\text{half\_width}, 10^{-260})$ so $u = \delta z / s$ avoids `f64` underflow down to span `1e-250`.

When zooming out, `y_mode == InterpolationMode::ZoomOut` enables border-first seeding in Step 3. Frame time is tracked with an exponential moving average:

$$\text{ema}_{\text{new}} = 0.75 \cdot \text{ema}_{\text{old}} + 0.25 \cdot t_{\text{frame}}$$

### Fast Paths

- **Full-reset boundary tracing (`needs_full_reset`)**: Initial, resize, reset, and down-biased iteration-change frames bypass DP and run parallel boundary tracing (`render_btrace_with_retry`) instead of wiping the screen and risking timeout gaps.
- **Zero-copy identity**: When `has_valid_frame` is true, no keyframe restore, iteration increase, or prior reference exhaustion is pending, `rows_calculated == cols_calculated == mirrored_rows == mirrored_cols == 0`, and every `source_index[i] == i`, the engine swaps the sample buffers back without copying or evaluating any pixels.

---

## 2. Per-Axis Dynamic Programming Pixel Reuse (XaoS Algorithm)

**Source:** `src/zoom/dp.rs` (`plan_axis_approximation`, `interpolate_fresh_coords`, `pair_symmetric_slots`)

Because Mandelbrot axis-aligned zoom/pan transforms are separable across $x$ and $y$, reusing pixels between frames decomposes into two independent 1D monotonic assignment problems of length $W$ and $H$.

### Problem Formulation & Cost Function

Given sorted previous-frame coordinates `old_coords[0..size]` (already shifted relative to the new frame's origin) and new uniform target range `[new_begin, new_end]`:

1. Quantize old positions into 1/64-pixel fixed point (`FIXED_POINT_SCALE = 64`):
   $$p_k = \text{round\_clamp}\!\left((\text{old\_coords}[k] - \text{new\_begin}) \cdot \frac{\text{size} \cdot 64}{\text{new\_end} - \text{new\_begin}}\right)$$
   A reverse pass enforces monotonicity ($p_k \le p_{k+1}$) with a sentinel $p_{\text{size}} = \text{i32::MAX}$.
2. Target positions are $q_i = 64 i$ for $i = 0, \dots, \text{size} - 1$.
3. The reuse window is `MAX_REUSE_OFFSET = 2` pixels (`MAX_REUSE_FIXED = 128`):
   - **Reuse** old line $k$ at new slot $i$: squared positional error cost $(p_k - q_i)^2$.
   - **Calculate fresh** at new slot $i$: constant penalty `FRESH_CALC_COST` $= 128^2 = 16\,384$.

Thus, reusing an old line is preferred whenever its distance to the ideal pixel position is strictly less than 2 pixels; otherwise, computing a fresh line is cheaper.

### Sliding-Window $O(N)$ DP & 3-Phase Forward Pass

Because both $p_k$ and $q_i$ are monotonic, each new slot $i$ only inspects old indices $k$ satisfying:

$$\max(q_i - 128, -64) < p_k < q_i + 128$$

Two arrays `best_prev` and `best_curr` track the prefix-minimum DP node across old indices. For each `new_idx`, the algorithm first computes **Option 1 (fresh calculation)** using `best_prev[old_idx.min(prev_end) - 1]` (or the previous fresh node), and then executes **Option 2 (reuse scan)** in three phases when the previous slot's window `[prev_start, prev_end)` is non-empty:

- **Phase 1 (first overlap slot, `old_idx == prev_start`)**: Transitions only from the previous fresh node `fresh_node_idx(size, new_idx - 1)` because no prior reuse slot precedes `prev_start`.
- **Phase 2 (full overlap scan, `old_idx < prev_end`)**: Scans every slot in the overlapping interval without skipping prefix-minimum drops. Whenever `best_prev[old_idx - 1]` changes, it also tests a **retroactive fresh** transition (`retro_cost = cached_prev_cost + FRESH_CALC_COST`) recorded on `reuse_node_idx(old_idx - 1, new_idx)` with `RETROACTIVE_FRESH_BIT` set.
- **Phase 3 (beyond `prev_end`, `fixed_old[old_idx] < upper_bound`)**: The base predecessor cost is constant (`best_prev[old_idx - 1]` or previous fresh node). After testing a retroactive fresh jump, it evaluates squared distance costs with an early exit once `fixed_old[old_idx] > target_fixed` fails to improve `best_cost`, then propagates `best_node` to fill the rest of `best_curr` up to `upper_bound`.

Because each slot's window spans only a few entries during normal zoom/pan motion, total time complexity is $O(N)$ per axis.

```mermaid
flowchart LR
    Q["Quantize old_coords (1/64 px)"] --> W["Sliding window (±2 px)"]
    W --> C{"Fresh 128^2 vs Reuse (p_k - q_i)^2"}
    C --> P123["Phases 1-3 + retroactive_fresh"]
    P123 --> BT["Backtrack AxisPlan"]
    BT --> Post["interpolate_fresh_coords + pair_symmetric_slots"]
```

### Cache-Dense Data Structures

- **8-byte `DpNode`** (half the size of C XaoS's 16-byte `dyn_data`):
  ```rust
  #[repr(C)]
  struct DpNode {
      cost: u32,
      prev: DpBacklink, // u32 with MSB (0x8000_0000) = RETROACTIVE_FRESH_BIT
  }
  ```
- **Ring-buffered node pool**: With `MAX_REUSE_OFFSET = 2`, a single old index can appear in at most `RING_WIDTH = 4` consecutive new windows. Reuse nodes are indexed by `(old_idx << 2) | (new_idx & 3)`; fresh nodes occupy `(size << 2) + new_idx`. Total allocation is `size * 5` nodes.
- **Structure-of-Arrays `AxisPlan`**: Stores `coords`, `source_index`, `needs_calc`, `needs_pixels`, `mirror_source`, and `mirror_target` in separate contiguous vectors so hot loops scan flags without pulling coordinates or indices into cache lines.

### Backward Reconstruction, Fresh-Coordinate Interpolation & Symmetry Pairing

Walking back from `best_node` classifies each slot as reused (`needs_calc = false, needs_pixels = false`) or fresh (when `curr_node >= fresh_threshold` or `backlink.is_retroactive_fresh()`), and detects the axis motion mode:

- `ZoomOut`: `fixed_old[0] > 0 && fixed_old[size - 1] < size * 64`
- `ZoomIn`: `new_begin > old_coords[0] && new_end < old_coords[size - 1]`
- `PanOrMixed`: otherwise

After reconstruction, two post-passes run:

1. **Fresh coordinate interpolation (`interpolate_fresh_coords`)**: For every contiguous run `[run_start, run_end)` of fresh slots bounded by `start_coord` and `end_coord`, distributes coordinates evenly with step `(end_coord - start_coord) / (run_end - run_start + 1)`.
2. **Real-axis symmetry slot pairing (`pair_symmetric_slots`)**: Because the Mandelbrot set satisfies $f(\bar{c}) = \overline{f(c)}$, whenever $y = 0$ falls inside the viewport (`|origin_y| <= 2 * half_height`), the Y pass searches mirror partners across `two_axis - coords[cand_idx]` within `MAX_REUSE_OFFSET * step` of `2 * sym_idx - i`. If one slot of a pair is clean and the other needs calculation, and placing the mirrored coordinate preserves strict monotonicity (gap $> \text{step} \cdot 10^{-3}$), the dirty slot is marked `needs_calc = false`, `needs_pixels = true`, `mirror_source = clean_partner`, and copies its exact row later via `copy_within`.

### Further Reading

- [XaoS — Wikipedia](https://en.wikipedia.org/wiki/XaoS) — Overview of Jan Hubička's row/column reuse algorithm and why it eliminates pixel twinkling.
- [XaoS Source Repository](https://github.com/xaos-project/XaoS) — Original C/C++ implementation (`src/engine/zoom.cpp`) and documentation.
- [XaoS Project Website](https://xaos-project.github.io/) — Project overview and interactive fractal zoomer background.

---

## 3. Coalesced Copying, Interleaved Scheduling, Solid Guessing & Gap Filling

**Sources:** `src/zoom/transfer.rs`, `src/zoom/scheduler.rs`, `src/zoom/rows.rs`, `src/zoom/cols.rs`, `src/zoom/refine.rs`

### Coalesced Horizontal Copy Spans

**Source:** `src/zoom/transfer.rs` (`build_horizontal_copy_spans`, `copy_reused_samples`)

Copying reused pixels column-by-column wastes memory bandwidth. Instead, `build_horizontal_copy_spans` merges adjacent clean X runs into maximal `CopySpan { src_start, dst_start, len }` segments. It also **bridges over dirty column gaps** when:

$$\text{next\_src} = \text{cur\_src} + \text{cur\_len} + \text{gap}$$

because those intermediate dirty columns will be overwritten during Step 3 anyway. Each clean row then executes a minimal sequence of `copy_from_slice` calls. When `width * height >= 1_500_000 && height >= 256`, copying parallelizes across disjoint row bands via `WorkerPool::par_chunks_mut`.

### Binary-Subdivision Interleaved Scheduling

**Source:** `src/zoom/scheduler.rs` (`calculate_interleaved`)

1. **Zoom-out border-first seeding**: When `zoom_out_border_first && guess_range > 0`, rows `0` and `height - 1` and columns `0` and `width - 1` are evaluated first so newly exposed perimeter bands have clean neighbors on both sides for solid guessing.
2. **Adaptive binary-subdivision stride**:
   $$\text{stride} = \begin{cases} 1 & \text{if } \text{guess\_range} = 0 \text{ or } \text{max\_dirty\_run} \le 1 \\ \operatorname{clamp}(2 \cdot \text{guess\_range},\ 1,\ \min(\text{max\_dirty\_run} + 1,\ 16)) & \text{otherwise} \end{cases}$$
   Pass offsets are generated by repeated midpoint bisection (`0`, `stride/2`, `stride/4`, `3*stride/4`, …) so coarse scaffolding lands across the entire frame first.
3. **Interleaved sweeps & deadlines**: Each pass evaluates pending dirty rows (`y = offset + k * stride`) and then pending dirty columns (`x = offset + k * stride`), rebuilding `clean_xs` / `clean_ys` after each sweep. Frame deadlines are checked between passes and chunks, guarded by `clean_xs.len() >= 2 && clean_ys.len() >= 2` so interrupted frames always have usable neighbors for gap filling.

### 7-Neighbor Solid Guessing, Adaptive Range & Periodicity Gating

**Sources:** `src/zoom/rows.rs`, `src/zoom/cols.rs`, `src/zoom/mod.rs` (`choose_guess_range`)

For each evaluated pixel in a row (with symmetric clean neighbors `up_row` and `down_row` found within `guess_range` by `find_symmetric_neighbors`), the engine checks 7 integer iteration counts:

- 6 surrounding clean neighbors: `up[x]`, `down[x]`, `up[lx]`, `up[rx]`, `down[lx]`, `down[rx]`
- 1 immediately preceding computed pixel: `out[prev_slot]`

If all 7 `iter` values match:
- **Interior**: copied directly.
- **Exterior**: keeps the shared `iter` and linearly averages `smooth_frac = 0.5 * (p_u.smooth_frac + p_d.smooth_frac)`.

Column evaluation mirrors this identically using `left_x`/`right_x`, `up`/`down`, and `col_out[prev_ci]` (restricted to rows whose upper neighbor lies inside the stripe's private buffer so parallel stripes never race), averaging `0.5 * (p_l.smooth_frac + p_r.smooth_frac)`.

**Periodicity gating**: When `use_periodicity` is active, periodicity checking is enabled for a pixel *only* if at least one of those 7 neighbors is interior. Exterior regions skip periodicity checks entirely and enter the faster 4-wide non-periodic SIMD batch path.

**Adaptive solid-guess range** (`choose_guess_range`): When `adaptive_solid_guess` is enabled, `!use_perturbation`, and `max_iterations <= 1200`:

| EMA frame time | Effective `guess_range` |
| --- | --- |
| `< 5.0 ms` | `0` (exact evaluation, zero guessing) |
| `< 12.0 ms` | `1` |
| `>= 12.0 ms` | `DEFAULT_SOLID_GUESS_RANGE` (`3`) |

Perturbation frames and high-iteration frames (`> 1200`) always use `solid_guess_range` (default `3`).

The per-pixel decision flow inside `rows.rs` and `cols.rs` routes pixels to solid guessing, periodic evaluation, or the fast 4-wide non-periodic SIMD batch:

```mermaid
flowchart TD
    Pix["Evaluate next pixel"] --> Sym{"Symmetric clean neighbors within guess_range?"}
    Sym -->|"No"| Def["Push to default 4-lane batch (peri if use_periodicity, else batch)"]
    Sym -->|"Yes"| Match{"All 7 iter values match? (6 neighbors + flushed prev_slot)"}
    Match -->|"Yes"| Int{"Is sample interior?"}
    Int -->|"Yes"| CopyInt["Copy interior sample directly"]
    Int -->|"No"| AvgExt["Keep iter, average smooth_frac"]
    Match -->|"No"| AnyInt{"Any of 7 neighbors interior and use_periodicity?"}
    AnyInt -->|"Yes"| Peri["Push to 4-lane peri batch"]
    AnyInt -->|"No"| Simd["Push to 4-lane non-periodic batch (SIMD)"]
```

### 4-Wide SIMD Batching, Row Tiling & Striped Column Sweeping

- **Dual 4-lane stack batchers (`RowBatch`, `ColBatch`)**: Maintain separate `batch` (non-periodic) and `peri` (periodic) 4-element buffers. Whenever a solid-guess or periodicity check needs `out[prev_slot]`, `flush_if_last` flushes only if that slot is still pending at the tail of either batch. Partial non-periodic flushes of 2–3 lanes pad unused lanes with lane 0 to stay on the 4-wide path.
- **Horizontal row tiling** (`scheduler.rs`): When `pending_rows` in a chunk is small relative to `num_threads` and `clean_xs.len() >= 256`, each row is split into 2–4 horizontal tiles (`compute_row_samples_tile`) so all cores stay saturated.
- **Vertical column striping** (`cols.rs`): Writing columns directly into a row-major framebuffer thrashes cache lines and prevents parallel column sweeps. Instead, `calculate_columns_batch` partitions `clean_ys` into `(num_threads * 4).min(n_clean / 16).max(num_threads)` horizontal bands. Each worker computes all columns in the chunk for its band into a private **column-major** buffer (`col_idx * band_len + local_ci`) and the main thread scatters results back after the parallel barrier.

### Time-Sliced Interior Refinement

**Source:** `src/zoom/refine.rs` (`refine_interior_pixels`)

When adaptive `max_iterations` grows via `update_max_iterations_smooth`, cached pixels are kept instead of resetting the frame. Once any required perturbation orbit is ready, `refine_interior_pixels` re-evaluates *only* `is_interior()` samples in 32-row horizontal slices (parallelized across rows when `chunk_len >= 8`), stopping when reaching `min(frame_deadline, frame_start + 10 ms)` and resuming from `refine_next_row` on subsequent frames.

### Nearest-Neighbor Gap Filling

**Source:** `src/zoom/transfer.rs` (`fill_uncalculated_gaps`)

If a frame hits its interactive deadline before finishing all dirty rows and columns:

1. **Columns**: Each contiguous dirty X run `[run_start, run_end)` between clean columns `lx` and `rx` is split at the coordinate midpoint `0.5 * (coords[lx] + coords[rx])`; the left half fills from `lx`, the right half from `rx` (edge runs fill from their single clean neighbor).
2. **Rows**: Each dirty Y run fills from whichever clean neighbor (`uy` or `dy`) is closer in coordinate space.
3. Crucially, `x_plan.coords[k]` and `y_plan.coords[k]` are overwritten with the **source** coordinate that was actually copied, keeping the next frame's DP accurate.

### Further Reading

- [XaoS Source Repository](https://github.com/xaos-project/XaoS) — Original solid-guessing, interleaved calculation, and gap-fill implementation (`zoom.cpp` / `zoomd.h`).
- [Plotting algorithms for the Mandelbrot set — Wikipedia](https://en.wikipedia.org/wiki/Plotting_algorithms_for_the_Mandelbrot_set) — Spatial coherence and region-skipping optimizations.

---

## 4. Queue-Based Parallel Boundary Tracing

**Source:** `src/btrace.rs` (`render_boundary_trace_parallel`, `trace_stripe`)

Used on full-screen initial/reset frames and settled perturbation exhaustion retries, boundary tracing exploits the fact that large regions of the Mandelbrot set share identical escape iteration counts.

```mermaid
flowchart TD
    Half{"origin_y == 0.0?"} -->|"Yes"| Top["trace_height = height / 2 + 1"]
    Half -->|"No"| Full["trace_height = height"]
    Top --> Split["Split into horizontal stripes on WorkerPool"]
    Full --> Split
    Split --> Seed["Seed 4 borders (4-wide SIMD)"]
    Seed --> Pop["Pop (x, y) from FIFO queue"]
    Pop --> Diff{"Any calculated 4-neighbor iter differs?"}
    Diff -->|"Yes"| Enq["Evaluate unknown 8-neighbors (4-wide SIMD) and enqueue"]
    Enq --> Pop
    Diff -->|"No"| Pop
    Pop -->|"Queue empty"| Fill["Scanline fill uncalculated runs"]
    Fill -->|"Interior"| F1["Constant interior fill"]
    Fill -->|"iter <= 16 (wide/unmatched)"| F2["Evaluate directly (4-wide SIMD)"]
    Fill -->|"Matching exterior"| F3["Linearly interpolate smooth_frac"]
    F1 --> Mirror["Mirror bottom half if origin_y == 0.0"]
    F2 --> Mirror
    F3 --> Mirror
```

1. **Exact real-axis symmetry**: When `origin_y == 0.0`, only the top `trace_height = height / 2 + 1` rows are traced; the bottom half is mirrored via `copy_within`.
2. **Horizontal stripe parallelism**: Splits `trace_height` into `(num_threads * 2).min(trace_height / 32).max(2)` stripes via `WorkerPool::par_chunks_mut` (when `num_threads > 1 && trace_height >= 64`).
3. **Per-stripe frontier tracing** (`trace_stripe`):
   - Allocates a 3-state grid (`STATE_UNKNOWN`, `STATE_QUEUED`, `STATE_CALCULATED`) and a FIFO `VecDeque<(usize, usize)>`.
   - **Border seeding**: Evaluates top and bottom borders in 4-wide horizontal SIMD batches, and left and right borders in 4-wide vertical SIMD batches (when `!use_periodicity && stripe_height >= 6`), enqueuing every border pixel.
   - **Edge following**: Pops `(x, y)` from the queue. If any calculated 4-neighbor has a different integer `iter`, marks all `STATE_UNKNOWN` 8-neighbors as `STATE_QUEUED` and evaluates them in 4-wide SIMD batches (with 2–3 lane padding when `!use_periodicity`), pushing them onto the queue.
4. **Scanline fill & shallow-band guard**: Walks each row left-to-right to fill uncalculated runs `[run_start, run_end)` bounded by `left` and optional `right`:
   - `left.is_interior()` → constant fill with interior sample.
   - **Shallow exterior guard**: If `left.iter <= 16` and (`run_len >= 8` or right endpoint is missing or differs in `iter`), evaluates the span directly using 4-wide SIMD to avoid horizontal smooth-gradient streaking across wide curved outer bands.
   - Matching exterior endpoints (`right.iter == left.iter`) → linearly interpolates `smooth_frac` across the span.
   - Unmatched fallback → constant fill from `left`.

### Further Reading

- [Plotting algorithms for the Mandelbrot set — Wikipedia](https://en.wikipedia.org/wiki/Plotting_algorithms_for_the_Mandelbrot_set) — Edge checking, boundary tracing, and Mariani–Silver subdivision.
- [Mu-Ency: The Encyclopedia of the Mandelbrot Set (Robert Munafo)](https://mrob.com/pub/muency/) — Boundary scanning, dwell bands, and Mandelbrot topology.
- [XaoS Source Repository](https://github.com/xaos-project/XaoS) — Original `src/engine/btrace.cpp` boundary-tracing implementation.

---

## 5. Standard `f64` Mandelbrot Evaluation

**Source:** `src/mandelbrot/standard.rs`

### Analytical Main Cardioid & Period-2 Bulb Rejection

`is_in_main_cardioid_or_period2_bulb(c_re, c_im)` rejects points guaranteed to remain bounded without iterating:

- **Main cardioid**: With $x_m = c_r - 0.25$ and $q = x_m^2 + c_i^2$, inside iff
  $$q (q + x_m) \le 0.25\, c_i^2$$
- **Period-2 bulb**: Inside iff
  $$(c_r + 1)^2 + c_i^2 \le 0.0625$$

### 8× Unrolled Escape Loop with Rollback

`finish_scalar_unrolled` computes an exact prologue of `8 + (remaining & 7)` steps, then executes 8-iteration blocks of:

$$z_i \leftarrow 2 z_r z_i + c_i, \quad z_r \leftarrow z_r^2 - z_i^2 + c_r$$

saving `(z_re, z_im)` before each block. Checking bailout only once every 8 iterations reduces branch overhead; on escape, the loop rolls back to `(saved_re, saved_im)` and runs `run_exact_escape` to recover the exact escape count and $|z|^2$ for smooth coloring.

### 4-Wide Lockstep SIMD Batching

`evaluate_4_samples` handles 4 pixels simultaneously in fixed `[f64; 4]` arrays across 8-step blocks as long as all 4 lanes stay inside bailout (allowing LLVM to emit NEON/AVX2 vector instructions). When any lane escapes, it rolls back 8 iterations to `(saved_re, saved_im)` and finishes each lane individually with `finish_scalar_unrolled`. If any lane falls inside the cardioid/period-2 bulb or `check_periodicity` is set, it falls back to per-lane scalar evaluation.

### Adaptive Periodicity Detection (XaoS `mand_peri`)

`evaluate_with_periodicity` detects attracting cycles in $O(1)$ memory by comparing `(z_re, z_im)` against a saved reference point `(ref_re, ref_im)` inside the 8-step unrolled loop:

$$|z_r - \text{ref}_r| < \text{tol} \quad \text{and} \quad |z_i - \text{ref}_i| < \text{tol}$$

where `tol = pixel_step`. Whenever `(iter & save_mask) == 0`, the reference point updates to the current iterate. `save_mask` starts at `7` (save every 8 iterations) and widens by doubling every 10 updates (`save_mask = ((save_mask + 1) << 1) - 1`, `widen_countdown = 10`), catching short cycles immediately and arbitrarily long cycles without storing orbit history.

### Further Reading

- [Plotting algorithms for the Mandelbrot set — Wikipedia](https://en.wikipedia.org/wiki/Plotting_algorithms_for_the_Mandelbrot_set) — Main cardioid / period-2 bulb analytical checks and periodicity detection.
- [Cycle detection — Wikipedia](https://en.wikipedia.org/wiki/Cycle_detection) — Floyd's and Brent's $O(1)$-space exponential-window cycle detection related to XaoS's `mand_peri`.

---

## 6. Arbitrary-Precision Fixed-Point Arithmetic (`BigFixed`)

**Source:** `src/bigfixed.rs`

`BigFixed` is a pure-Rust sign-magnitude fixed-point type tailored to Mandelbrot coordinates and orbits bounded by $|x| < 2^{63}$.

### Representation & Automatic Precision Sizing

- `neg: bool`
- `limbs: Vec<u64>` in little-endian order: `limbs[0..f]` hold `f` fractional 64-bit limbs, and `limbs[f]` holds the integer magnitude limb.
- Value: $(-1)^{\text{neg}} \sum_{k=0}^{f} \text{limbs}[k] \cdot 2^{64(k - f)}$.
- `f` is clamped to `2..=MAX_FRAC_LIMBS` (`MAX_FRAC_LIMBS = 20`, up to **1,280 fractional bits** / ~385 decimal digits).
- `required_frac_limbs(span)` reserves at least **128 guard bits** beyond $-\log_2(\text{span})$:
  $$f = \operatorname{clamp}\!\left(\left\lceil \frac{\max(0, -\log_2(\text{span})) + 128}{64} \right\rceil,\ 3,\ 20\right)$$
- `required_frac_limbs_for_decimal(s)` estimates bits via $\text{needed\_dec} \cdot \log_2(10) + 128$ ($\log_2(10) \approx 3.321928095$).
- `decimal_digits_for_span(span)` recommends $\operatorname{clamp}(\lceil \max(0, -\log_{10}(\text{span})) \rceil + 8, 16, 385)$ digits for coordinate dumping.

### IEEE-754 `f64` Interoperability

- `from_f64`: Unpacks sign, 11-bit biased exponent, and 52-bit significand (handling both normal and subnormal values down to `~1e-290`) and shifts bits directly into `limbs`.
- `to_f64`: Extracts the top two nonzero limbs and combines them using `2.0_f64.powi(...)`, preserving full 53-bit precision even for tiny magnitudes like `1e-250`.
- `sub_to_f64`: Performs full-precision `BigFixed` subtraction *before* converting to `f64`, eliminating catastrophic cancellation when shifting frame origins or computing perturbation offsets $\delta c$.

### Zero-Allocation Arithmetic & Symmetric Squaring

`add_into`, `sub_into`, `mul_into`, and `square_into` perform no heap allocations, using stack scratch arrays `[0u64; (MAX_FRAC_LIMBS + 1) * 2 + 2]` (44 `u64` words) for products.

`square_into` exploits commutativity ($a_i a_j = a_j a_i$):
1. Accumulates only the upper triangle of cross products ($i < j$).
2. Doubles the accumulated sum with a single 1-bit left shift.
3. Adds the diagonal terms $a_i^2$.

This reduces `u64 × u64` products from $n^2$ to $n(n + 1) / 2$ (nearly 2× fewer multiplications at deep zooms).

### Base-$10^9$ Decimal Conversion

- `to_decimal_string(decimal_places)`: Repeatedly multiplies the fractional limbs by `BASE = 1_000_000_000` in `u128` to emit 9 decimal digits per pass, applies round-half-up at `decimal_places`, and trims trailing zeros.
- `from_decimal_str(s, frac_limbs)`: Parses signed decimal and scientific notation (`e`/`E`), packs fractional digits into big-endian base-$10^9$ chunks, repeatedly shifts left by 64 bits dividing by $10^9$ to extract binary fractional limbs from MSB to LSB, and applies half-up rounding from the residual chunk.

### Further Reading

- [GMP Manual: Multiplication Algorithms](https://gmplib.org/manual/Multiplication-Algorithms) — Multi-limb multiplication and squaring algorithm hierarchy.
- [GMP Manual: Basecase Multiplication](https://gmplib.org/manual/Basecase-Multiplication) — Schoolbook $O(N^2)$ limb arithmetic and symmetric squaring optimization.

---

## 7. Deep-Zoom Perturbation Theory, Rescaling, Zhuoran Rebasing & BLA

**Sources:** `src/mandelbrot/orbit.rs`, `src/mandelbrot/perturbation.rs`, `src/mandelbrot/bla.rs`, `src/zoom/orbit_worker.rs`

Standard `f64` runs out of mantissa bits around pixel step `1e-13`. Perturbation theory computes a single high-precision **reference orbit** $Z_n$ at $C$ once per frame (or reuses it across many frames) and tracks every other pixel $c = C + \delta c$ using fast `f64` relative deltas $\delta z_n = z_n - Z_n$.

### Reference Orbit & 3-Squaring Complex Step

`ReferenceOrbit` stores $Z_0 = 0$, $Z_1 = C$, and $Z_{n+1} = Z_n^2 + C$ rounded to `f64` vectors (`z_re`, `z_im`), plus the exact `BigFixed` state `(last_zr, last_zi)` so increasing `max_iterations` extends the existing orbit in place (`extend` / `extend_cancellable`) instead of restarting from $n = 0$.

Each orbit step (`BigFixedComplexScratch::step`) uses the **3-squaring complex square identity** with zero heap allocations:

$$\begin{aligned}
\operatorname{Re}(z^2 + c) &= z_r^2 - z_i^2 + c_r \\
\operatorname{Im}(z^2 + c) &= (z_r + z_i)^2 - z_r^2 - z_i^2 + c_i
\end{aligned}$$

replacing 4 multiplications (or 2 squares + 1 full multiply) with 3 symmetric `BigFixed::square_into` calls. Cancellable builds check an `AtomicBool` every 256 iterations (`(iter & 255) == 0`).

### Perturbation Recurrence & 4-Wide SIMD

Subtracting $Z_{n+1} = Z_n^2 + C$ from $z_{n+1} = (Z_n + \delta z_n)^2 + (C + \delta c)$ yields:

$$\delta z_{n+1} = (2 Z_n + \delta z_n)\,\delta z_n + \delta c, \qquad z_n = Z_n + \delta z_n$$

`PerturbationEvaluator::evaluate_4_samples` runs 4 lanes in lockstep using `active: u8` and `stashed_mask: u8` bitmasks. Lanes that escape are masked out; when `active.count_ones() <= 1`, the remaining lane(s) finish in the scalar `trace_unscaled` loop.

### Zhuoran Rebasing

When $|Z_n + \delta z_n| < |\delta z_n|$, the delta dominates the true iterate and precision collapses (traditionally causing perturbation "glitches"). Zhuoran rebasing eliminates secondary reference orbits by resetting the reference index back to $Z_0 = 0$ whenever:

$$|Z_n + \delta z_n|^2 < |\delta z_n|^2 \quad \text{or} \quad \text{ref\_idx} = \text{ref\_max}$$

setting:

$$\delta z \leftarrow Z_n + \delta z_n, \qquad \text{ref\_idx} \leftarrow 0$$

In the 4-wide SIMD loop:
- If **all** active lanes rebase (or `ref_idx == ref_max`), all active lanes rebase in place simultaneously and stay in lockstep.
- If **only a subset** of active lanes rebase and at least 2 active lanes remain, the rebasing lanes are **stashed** (`stash_re`, `stash_im`, `stash_iter`, `stashed_mask`) to finish in scalar `trace_unscaled` after the un-rebased lanes complete.
- Otherwise (fewer than 2 lanes would remain), the loop breaks and finishes active lanes in scalar.

### Automatic Rescaling Below Span `1e-130`

Below `half_width < 1e-130` (`RESCALE_SPAN_THRESHOLD`), $\delta z^2$ underflows `f64` subnormals ($\approx 10^{-324}$). Rescaling introduces $s = \max(\text{half\_width}, 10^{-260})$, $u_n = \delta z_n / s$, and $\Delta = \delta c / s$:

$$u_{n+1} = 2 (Z_{n,r} u_{n,r} - Z_{n,i} u_{n,i}) + s (u_{n,r}^2 - u_{n,i}^2) + \Delta_r$$
$$u_{n+1,i} = 2 (Z_{n,r} u_{n,i} + Z_{n,i} u_{n,r} + s u_{n,r} u_{n,i}) + \Delta_i$$

Keeping $u_n$ and $\Delta$ normalized near $O(1)$ extends deep zooming to span `1e-250`. Once an iterate grows past $|u_n \cdot s| \ge 10^{-110}$ (`UNSCALE_MAG_THRESHOLD`), or becomes non-finite, the evaluator transitions seamlessly into the faster unscaled `trace_unscaled` loop.

### Bilinear Approximation (BLA) Binary Tree

**Source:** `src/mandelbrot/bla.rs` (`BlaTable::build`, `find_unscaled`, `find_rescaled`)

When $|\delta z_n|$ is tiny relative to $|Z_n|$, the nonlinear $\delta z_n^2$ term is negligible, allowing a contiguous segment of $2^L$ perturbation iterations to be approximated by a single complex linear map:

$$\delta z_{n + 2^L} \approx A\,\delta z_n + B\,\delta c$$

(and identically $u_{n + 2^L} \approx A\,u_n + B\,\Delta$ in rescaled mode).

- **1-based shifted alignment**: Levels are indexed with $m = \text{ref\_idx} - 1$, skipping $Z_0 = 0$ (whose validity radius is always 0). Thus `ref_idx = 1` ($m = 0$), where every pixel starts and where every Zhuoran rebase lands, is aligned to *every* power-of-2 skip level.
- **Level-0 leaves** (`BLA_EPS = 1e-7`):
  $$A = 2 Z_n, \quad B = 1, \quad r_z = \max\!\left(0, \min(2 \varepsilon |Z_n|, \sqrt{R_{\text{bail}}^2} - |Z_n|)\right), \quad r_c = \infty$$
  with `r_z_sq = r_z^2` stored for `r_z >= 1e-150` (otherwise `0.0`).
- **Bottom-up merging** ($O(N)$ total build time): Combining consecutive maps $X$ then $Y$:
  $$A = A_Y A_X, \qquad B = A_Y B_X + B_Y$$
  $$r_z = \min\!\left(r_{z,X},\ \frac{0.49\, r_{z,Y}}{|A_X|}\right), \qquad r_c = \min\!\left(r_{c,X},\ r_{c,Y},\ \frac{0.49\, r_{z,Y}}{|B_X|}\right)$$
  using `BLA_MERGE_SAFETY = 0.49`. Nodes with non-finite values, invalid radii, or coefficients exceeding `BLA_MAX_COEFF = 1e140` are marked `BlaNode::INVALID`. Building stops as soon as an entire level has no valid nodes.
- **Fast query**:
  - Unscaled evaluation short-circuits in a single compare: `dz_mag2 < bla.max_r_z_sq`.
  - `max_aligned_level` bounds the search level via `m.trailing_zeros()` and `max_skip.leading_zeros()`, then descends from largest to smallest power of 2 checking `dz_mag2 < node.r_z_sq && dc_mag < node.r_c` (or `u_mag2 < (node.r_z * inv_s)^2 && dc_mag < node.r_c` when rescaled).

The per-pixel perturbation loop unifies BLA skipping, bailout checks, Zhuoran rebasing, and the rescaled-to-unscaled handoff:

```mermaid
flowchart TD
    Entry{"scale == 1.0?"} -->|"Yes"| Unsc["Unscaled state (dz, dc)"]
    Entry -->|"No"| Resc["Rescaled state (u = dz / s, delta = dc / s)"]

    Unsc --> BlaU{"Valid BLA skip?"}
    BlaU -->|"Yes"| JumpU["Apply A*dz + B*dc, advance 2^L steps"]
    JumpU --> Unsc
    BlaU -->|"No"| EscU{"|Z + dz|^2 >= bailout?"}
    EscU -->|"Yes"| Done["Return escape sample"]
    EscU -->|"No"| RebU{"|Z + dz|^2 < |dz|^2 or ref_idx == ref_max?"}
    RebU -->|"Yes"| DoRebU["Zhuoran rebase: dz = Z + dz, ref_idx = 0"]
    RebU -->|"No"| StepU["Single step: dz = (2Z + dz)*dz + dc"]
    DoRebU --> StepU
    StepU --> Unsc

    Resc --> BlaR{"Valid rescaled BLA skip?"}
    BlaR -->|"Yes"| JumpR["Apply A*u + B*delta, advance 2^L steps"]
    JumpR --> HandOff{"|u * s| >= 1e-110 or non-finite?"}
    BlaR -->|"No"| EscR{"|Z + s*u|^2 >= bailout?"}
    EscR -->|"Yes"| Done
    EscR -->|"No"| RebR{"|Z + s*u|^2 < |s*u|^2 or ref_idx == ref_max?"}
    RebR -->|"Yes"| DoRebR["Zhuoran rebase: reset ref_idx = 0"]
    RebR -->|"No"| StepR["Single rescaled step"]
    DoRebR --> HandOff
    StepR --> HandOff
    HandOff -->|"Yes"| Unsc
    HandOff -->|"No"| Resc
```

### Reference Selection, Exhaustion Tracking & Async `OrbitWorker`

**Sources:** `src/mandelbrot/perturbation.rs` (`ExhaustionTracker`), `src/zoom/orbit_worker.rs` (`OrbitWorker`, `compute_best_reference_orbit`)

- **Initial/replacement reference search (`compute_best_reference_orbit`)**:
  1. Computes the viewport center orbit.
  2. If the center escapes, probes a $9 \times 9$ grid spanning `±0.85` half-extents using perturbation theory to find the deepest point (preferring highest iteration, then exhausted status, then smallest distance to center) and recomputes the reference there if it outlives the current orbit.
  3. If still escaped, runs a local $5 \times 5$ refinement pass spanning `±0.2` half-extents around the best candidate.
- **Exhaustion tracking (`ExhaustionTracker`)**: When an orbit escapes, any pixel that hits `ref_idx == ref_max` or satisfies `iter >= ref_max + max(ref_max / 4, 32)` is flagged as exhausting the reference. A lock-free atomic fast path (`best_iter`, `hit`) skips mutex acquisition unless a pixel matches or exceeds the deepest recorded exhaustion point (breaking ties closer to center).
- **Background worker (`OrbitWorker`)**: Runs a dedicated `std::thread` processing `Compute`, `ComputeBest`, and `Extend` jobs. Every new job increments `latest_job_id` and sets the previous job's `Arc<AtomicBool>` cancel flag, so stale orbits are aborted promptly and discarded on receive. During interactive zooming, the engine keeps rendering with the existing orbit while the worker computes or extends the next one; on settled frames, exhaustion triggers up to 3 synchronous boundary-trace retries centered on the deepest exhausted pixel.

```mermaid
sequenceDiagram
    participant UI as ZoomEngine (UI thread)
    participant Eval as PerturbationEvaluator
    participant Worker as OrbitWorker (background thread)

    UI->>Worker: try_recv() for completed orbit
    alt New orbit ready (matching latest_job_id)
        Worker-->>UI: ReferenceOrbit
        UI->>UI: Replace cached_orbit, clear prev_ref_exhausted
    end
    UI->>Eval: Render frame using cached_orbit
    Eval-->>UI: Pixel results + optional deepest exhausted (dx, dy)
    alt Interactive frame needs new/extended orbit
        UI->>Worker: Cancel prior flag; submit Compute / ComputeBest / Extend
        Note over UI,Worker: UI keeps rendering without stalling
    else Settled frame exhausted reference
        UI->>UI: Synchronous render_btrace_with_retry (up to 3 attempts)
    end
```

### Further Reading

- [K. I. Martin (2013), *SuperFractalThing Maths* (Internet Archive PDF)](https://web.archive.org/web/20130701075021/http://superfractalthing.co.nf/sft_maths.pdf) — Foundational whitepaper introducing perturbation theory for Mandelbrot deep zooms.
- [Claude Heiland-Allen, *Perturbation techniques applied to the Mandelbrot set* (PDF)](https://mathr.co.uk/mandelbrot/perturbation.pdf) — Mathematical treatment of reference orbits, perturbation deltas, and glitches.
- [Claude Heiland-Allen (2021), *Deep zoom theory and practice*](https://mathr.co.uk/blog/2021-05-14_deep_zoom_theory_and_practice.html) — Floating-point underflow, rescaling, and practical deep-zoom perturbation.
- [Claude Heiland-Allen (2022), *Deep zoom theory and practice (again)*](https://mathr.co.uk/blog/2022-02-21_deep_zoom_theory_and_practice_again.html) — Zhuoran rebasing and Bilinear Approximation (BLA) step-merging.

---

## 8. Continuous Smooth Coloring & Fast Palette Lookup

**Source:** `src/palette.rs`, `src/zoom/mod.rs` (`resolve_pixels`)

### Normalized Continuous Potential

Each pixel stores a compact 8-byte `#[repr(C)] FractalSample { iter: u32, smooth_frac: f32 }` (with `INTERIOR = u32::MAX`). For exterior points escaping with $|z|^2 > 1$:

$$\text{log\_bailout} = \log_2\!\left(\max\!\left(1,\ \tfrac{1}{2}\log_2\!\left(\max(4, R_{\text{bail}}^2)\right)\right)\right)$$
$$\text{log\_z} = \log_2\!\left(\max\!\left(1,\ \tfrac{1}{2}\log_2 |z|^2\right)\right)$$
$$\text{smooth\_frac} = \operatorname{clamp}\!\left(1 + \text{log\_bailout} - \text{log\_z},\ 0,\ 0.999999\right)$$

Because `iter` and `smooth_frac` are stored separately (avoiding `f32` precision loss at high iteration counts like `50_000`), toggling smooth coloring, switching presets (`XaoS`, `Ocean Fire`, `Electric Ice`), and live palette cycling (`PALETTE_CYCLE_SPEED = 18.0`) only re-run `resolve_pixels` (parallelized across chunks when `total >= 100_000`).

### Lemire Fastmod & Fixed-Point RGB Interpolation

To map `iter` modulo `cycle_len` ($L$) without hardware integer division, `TrueColorPalette` precomputes Lemire's multiplier:

$$m = \left\lfloor \frac{2^{64} - 1}{L} \right\rfloor + 1$$

and computes:

$$\text{iter} \bmod L = \left\lfloor \frac{((m \cdot \text{iter}) \bmod 2^{64}) \cdot L}{2^{64}} \right\rfloor$$

in `u128` arithmetic (`fast_mod_cycle`). Smooth colors then add `frac + wrapped_phase`, wrap by subtracting `cycle_len`, and linearly blend adjacent entries `c0` and `c1` using 8-bit fixed-point weights (`w = (t * 256.0) as u32`, `inv = 256 - w`, shifting right by 8 per RGB channel).

### Further Reading

- [Linas Vepstas, *Renormalizing the Mandelbrot Escape*](https://linas.org/art-gallery/escape/smooth.html) — Mathematical derivation of the continuous potential / normalized iteration count.
- [Inigo Quilez, *Smooth iteration count for the Mandelbrot set*](https://iquilezles.org/articles/msetsmooth/) — Concise derivation and real-time smooth coloring notes.
- [Daniel Lemire, Owen Kaser, Nathan Kurz (2019), *Faster Remainder by Direct Computation* (arXiv:1902.01961)](https://arxiv.org/abs/1902.01961) — Paper introducing division-free direct remainder computation.
- [lemire/fastmod on GitHub](https://github.com/lemire/fastmod) — Reference C/C++ implementation of Lemire fastmod.

---

## 9. Keyframe Cache, Zoom Kinematics & Adaptive Iterations

**Sources:** `src/zoom/keyframe.rs`, `src/viewport.rs`, `src/main.rs`

### Zoom-Out Keyframe Snapshot Cache

`KeyframeCache` maintains a FIFO ring of up to `MAX_KEYFRAMES = 8` full `FractalSample` frames:

- **Recording (`maybe_record`)**: Saves a snapshot whenever the cache is empty, `rect.half_width <= 0.55 * last.half_width`, or normalized scale/origin mismatch exceeds `0.6`.
- **Restoration (`try_restore`)**: Triggered only on large outward jumps (`rect.half_width > 1.12 * prev_half_width`), since smooth frame-to-frame zoom-out already reuses ~95%+ of pixels. Selects the lowest-score keyframe matching:
  - exact `max_iterations`
  - scale ratio `kf.half_width / rect.half_width` in `[0.90, 1.10]`
  - origin offset $\le 0.25$ half-extents in both X and Y
  - score $= |\text{ratio} - 1| + |dx|/\text{half\_width} + |dy|/\text{half\_height}$

### Smooth Zoom Kinematics

`ZoomKinematics` reproduces XaoS's exponential acceleration/deceleration curve:

- `MAX_ZOOM_STEP = 0.024` (`0.008 * 3`)
- `ZOOM_ACCEL = 0.0018` (`0.0006 * 3`)
- `REFERENCE_FRAME_SECS = 0.05` (`1 / 20`)
- Active step: `scale = (1.0 - velocity).powf(frame_units * speed_multiplier)` where `speed_multiplier` is clamped to `0.25x..=16.0x`.
- Holding zoom-in/out ramps velocity at `2 * accel * frame_units`; releasing decelerates at `accel * frame_units`.

### Precision-Preserving Zoom & Auto-Zoom Recentering

`Viewport::zoom_toward_offset` operates purely on relative offsets `(focus_dx, focus_dy)` rather than absolute `f64` cursor coordinates, shifts `center_x`/`center_y` by `focus * (1 - eff_scale)` in `BigFixed`, and grows limb precision automatically as `span` shrinks.

Auto-zoom (`zoom_toward_target`) computes the exact offset `(dx, dy)` via `sub_to_f64` and glides the target smoothly toward screen center using:

$$\text{recenter\_blend} = \operatorname{clamp}\!\left(1 - \text{eff\_scale}^{2.5},\ 0,\ 1\right)$$

so pixel reuse remains high throughout deep zooms.

### Adaptive Iteration Scaling

With `depth_bits = max(1, zoom_factor).log2()`:

$$\text{target} = \operatorname{clamp}\!\left(\text{base\_min} + 40 \cdot \text{depth\_bits} + 0.2 \cdot \text{depth\_bits}^2,\ \text{base\_min},\ \text{max\_cap}\right)$$

In `src/main.rs`, `BASE_MIN_ITER = 1000`, `MAX_ITER_CAP = 50_000`, and manual iteration bias multiplies the target by `0.25x..=8.0x`. Automatic updates are quantized (triggering when `> +25%` or `< -33%` from the current limit) and applied via `update_max_iterations_smooth` so zooming stays seamless.

### Further Reading

- [XaoS Source Repository](https://github.com/xaos-project/XaoS) — Original zoom kinematics (`ui_helper.cpp`) and aspect-ratio viewport framing (`fractal.cpp`).

---

## 10. Persistent Pure-`std` Work-Stealing Thread Pool

**Source:** `src/zoom/worker_pool.rs` (`WorkerPool`)

`WorkerPool` spawns `available_parallelism().clamp(1, 16) - 1` persistent OS threads (the calling thread participates as the final worker) and reuses them across every row, column, copy, boundary-trace, interior-refinement, and palette-resolve pass.

- **Scoped zero-allocation dispatch**: `par_for` erases the lifetime of the stack-allocated closure `&dyn Fn(usize) + Sync` into `ActiveJob::task_fn`, serialized by `submit_lock`. An RAII `WaitGuard` blocks on exit (64-iteration `spin_loop` followed by `done_cv` wait) and clears `task_fn` before `par_for` returns or unwinds, guaranteeing soundness.
- **Dynamic work stealing**: Workers and the caller pull indices from a single shared `AtomicUsize::fetch_add(1, Ordering::AcqRel)`. Because Mandelbrot pixels vary wildly in iteration cost and modern CPUs mix P-cores and E-cores, dynamic stealing eliminates stragglers without static partition tuning.
- **Epoch wakeup & panic propagation**: Jobs are dispatched by incrementing `job.epoch` and calling `work_cv.notify_all()`; the last worker to decrement `remaining` to `0` locks `job` before calling `done_cv.notify_all()` to prevent missed wakeups. Any panic inside a worker or the caller is captured with `catch_unwind` and re-raised via `resume_unwind` after all workers finish.

```mermaid
sequenceDiagram
    participant Caller as Caller Thread (par_for)
    participant State as Shared PoolState
    participant Workers as Persistent Worker Threads

    Caller->>State: Lock submit_lock, set task_fn/total, epoch += 1, remaining = N-1
    Caller->>Workers: work_cv.notify_all()
    par Dynamic work stealing
        Caller->>State: next_idx.fetch_add(1) until >= total
    and
        Workers->>State: next_idx.fetch_add(1) until >= total
    end
    Workers->>State: remaining.fetch_sub(1)
    Note over Workers,State: Last worker locks job and calls done_cv.notify_all()
    Caller->>State: WaitGuard (64-iter spin + condvar wait)
    State-->>Caller: Clear task_fn, propagate captured panic if any
```

### Further Reading

- [Mara Bos, *Rust Atomics and Locks*](https://marabos.nl/atomics/) — Practical guide to Rust atomics, memory ordering (`Acquire`/`Release`/`AcqRel`), mutexes, and condition variables.
- [Robert D. Blumofe & Charles E. Leiserson (1999), *Scheduling Multithreaded Computations by Work Stealing* (JACM, DOI: 10.1145/324133.324234)](https://dl.acm.org/doi/10.1145/324133.324234) — Foundational analysis of dynamic work-stealing schedulers.

---

## 11. Summary of Key Thresholds & Constants

| Constant | Value | File | Purpose |
| --- | --- | --- | --- |
| `FIXED_POINT_SCALE` | `64` | `src/zoom/dp.rs` | 1/64-pixel quantization for axis DP |
| `MAX_REUSE_OFFSET` | `2` px | `src/zoom/dp.rs` | Max offset before fresh calc (`FRESH_CALC_COST = 128²`) |
| `RETROACTIVE_FRESH_BIT` | `0x8000_0000` | `src/zoom/dp.rs` | Packed flag in 8-byte `DpNode` backlink |
| `DEFAULT_SOLID_GUESS_RANGE` | `3` | `src/zoom/mod.rs` | Neighbor search radius for solid guessing |
| `PERTURBATION_PIXEL_STEP_THRESHOLD` | `1e-13` | `src/zoom/mod.rs` | Switch from `f64` SIMD to perturbation theory |
| `RESCALE_SPAN_THRESHOLD` | `1e-130` | `src/zoom/mod.rs` | Switch to rescaled perturbation (`u = dz / scale`) |
| `UNSCALE_MAG_THRESHOLD` | `1e-110` | `src/mandelbrot/perturbation.rs` | Handoff from rescaled back to unscaled perturbation |
| `BLA_EPS` | `1e-7` | `src/mandelbrot/bla.rs` | Linearization tolerance for BLA leaf radii |
| `BLA_MERGE_SAFETY` | `0.49` | `src/mandelbrot/bla.rs` | Conservative radius shrink factor on BLA merge |
| `BLA_MAX_COEFF` | `1e140` | `src/mandelbrot/bla.rs` | Upper bound on merged BLA coefficients |
| `MAX_FRAC_LIMBS` | `20` (1,280 bits) | `src/bigfixed.rs` | Maximum fixed-point fractional precision |
| `MAX_KEYFRAMES` | `8` | `src/zoom/keyframe.rs` | Zoom-out keyframe snapshot ring capacity |
| `FRAME_TIME_BUDGET` | `24 ms` | `src/main.rs` | Interactive frame deadline during zooming |
| `BASE_MIN_ITER` / `MAX_ITER_CAP` | `1_000` / `50_000` | `src/main.rs` | Adaptive iteration bounds |
| `MIN_SPAN` / `MAX_SPAN` | `1e-250` / `1e4` | `src/viewport.rs` | Supported complex viewport span bounds |
| `MAX_ZOOM_STEP` / `ZOOM_ACCEL` | `0.024` / `0.0018` | `src/viewport.rs` | XaoS zoom velocity and acceleration constants |
| `PALETTE_CYCLE_SPEED` | `18.0` | `src/main.rs` | Live color-cycling entries per second |
