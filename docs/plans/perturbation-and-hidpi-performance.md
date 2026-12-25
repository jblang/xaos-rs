# Perturbation and HiDPI performance

- **Date:** 2026-12-21
- **Status:** Partially completed (Phases 1–3 implemented in commit `7c64aa0`, *Implement Phases 1-3 of performance-tuning-2*; Phase 4 pending)
- **Baseline commit:** `aba4e24` (`Eliminate continuous zoom chugging after perturbation activates`, following `237e99e` `Implement performance tuning plan (phases 1-4)`)
- **Related docs:** [Architecture guide](../architecture.md) · [Algorithm guide](../algorithms.md) · [First performance pass](complete/performance-tuning.md) · [GPU compute backend](gpu-compute-backend.md)

This plan targets the remaining gap between moderate-depth perturbation zooming and native `f64` SIMD zooming on Retina/HiDPI displays—eliminating the **60 → 30 FPS vsync cliff** while preserving bit-exact iteration counts, native `1×` resolution when idle, and all core `xaos-core` invariants.

## Contents

- [Context and `aba4e24` baseline diagnosis](#context-and-aba4e24-baseline-diagnosis)
- [Phase 1: zero-spill 4→2→1 SIMD perturbation, interleaved orbits and inline BLA (Completed in `7c64aa0`)](#phase-1-zero-spill-421-simd-perturbation-interleaved-orbits-and-inline-bla-completed-in-7c64aa0)
- [Phase 2: double-buffered vsync render-ahead pipelining (Completed in `7c64aa0`)](#phase-2-double-buffered-vsync-render-ahead-pipelining-completed-in-7c64aa0)
- [Phase 3: incremental DP `TrueColor` reuse and zero-copy identity filter packing (Completed in `7c64aa0`)](#phase-3-incremental-dp-truecolor-reuse-and-zero-copy-identity-filter-packing-completed-in-7c64aa0)
- [Phase 4: fractional `1.5×` `DynamicRes`, rejected approximations and new benchmarks (Pending)](#phase-4-fractional-15-dynamicres-rejected-approximations-and-new-benchmarks-pending)
- [Core performance invariants and verification gates](#core-performance-invariants-and-verification-gates)
- [Implementation results (`7c64aa0`)](#implementation-results-7c64aa0)

## Context and `aba4e24` baseline diagnosis

### Prior completed work (`237e99e` and `aba4e24`)

- **Commit `237e99e`** (*"Implement performance tuning plan (phases 1-4)"*) delivered pre-blur `MotionBlur` caching, `fast_hypot` / rescaled early-handoff ordering, monomorphized general perturbation, Julia Explorer preview caching, reusable engine/btrace/stereogram scratch buffers, shared log-height filter plane, parallel RGBA8 packing, and `--speedtest-full`.
- **Commit `aba4e24`** (*"Eliminate continuous zoom chugging after perturbation activates"*) eliminated the `190–750 ms` mid-zoom stalls and reference-orbit starvation by:
  - Deferring speculative unbudgeted settled passes (`INTERACTIVE_SETTLE_DELAY = 45 ms`, `BLUR_FRAME_DELAY = 16 ms`) and keeping incomplete interactive refinements budgeted (`next.interactive = true`).
  - Pacing `session.step_frame(...)` to completed renders (`render_in_flight = request_gen > last_completed_gen`).
  - Deferring background orbit full-frame `btrace` resets to settled frames (`needs_settled_reset`) and dispatching `ExhaustionTracker` recovery even when `stats.incomplete == true`.
  - Tightening deadline chunk sizes at `max_iterations >= 1500` (`chunk_rows = num_threads.max(8)`, `col_chunk = 8`) with `stride = 4` row/column interleaving.
  - Adding `#[cold] #[inline(never)]` scalar fallback wrappers, alignment-gated NaN-safe BLA pre-checks, and single fast-path event checks in `evaluate_4_samples_unscaled` / `evaluate_4_samples_rescaled`.

### Verified `aba4e24` baseline measurements

**`--speedtest` & `--speedtest-full` (800×600, 3 warm runs):**

| Workload | `aba4e24` Baseline |
| --- | --- |
| RGBA pack (upload prep) | `0.03–0.04 ms/frame` (`27,013–29,839 FPS`, `49.5–54.6 GiB/s`) |
| RGBA memcpy | `0.03–0.04 ms/frame` (`27,743–33,842 FPS`, `49.6–60.5 GiB/s`) |
| `f64` 4-wide SIMD (1 thread) | `1,843.5–1,929.8 Miter/s` (`13.13–13.75 Mpix/s`) |
| Perturbation + BLA (`1e-40`) | `0.91–0.98 ms/frame` (`1,015–1,102 FPS`, 1 outlier `1.31 ms`) |
| DP continuous zoom (`800×600`) | `0.77–0.87 ms/frame` (`1,149–1,292 FPS`, `reuse 94.1%`, `solid 0.0%`) |
| 4K DP zoom (`3840×2160`) | `10.23–10.93 ms/frame` (`91.5–97.8 FPS`, `reuse 94.0%`) |
| 4K RGBA pack | `0.91–0.98 ms/frame` (`32.2–34.8 GiB/s`) |
| Rescaled pert (`1e-180`) | `0.39–0.40 ms/frame` (`2,494–2,596 FPS`, `79.3–81.2 Mpix/s`) |
| `BurningShip` pert (`1e-40`) | `3.11–3.23 ms/frame` (`310–321 FPS`) |
| Aux+DE `Mandel` / `Mandel9` | `2.11–2.15 ms` / `6.24–7.44 ms` |
| `BigFixed` orbit (`1e-220`, 20k iters) | `6.65–6.89 ms` (`2.90–3.01 Miter/s`) |

**Interactive continuous zoom** into `(-1.156961128768182253413, -0.302246083762273795121)` at `span = 4.668987e-13` (`max_iter = 3048`, `avg_iter ≈ 770`, ~50% BLA skips + ~380 single steps + 2 Zhuoran rebases, `MAX_ZOOM_STEP = 0.976`):

| Resolution | `f64` @ `3e-10` | Pert @ `4.67e-13` | Notes |
| --- | --- | --- | --- |
| `1280×800` | `6.60 ms` (`avg_eval = 26,182`) | `6.79 ms` (`avg_eval = 28,200`) | ~145 FPS, well inside `16.67 ms` |
| `2560×1600` (Retina `2×`) | `21.66 ms` (`avg_eval = 81,575`) | `21.92 ms` (`avg_eval = 88,917`) | **Misses `16.67 ms` vsync → halved to 30 FPS** |
| `3024×1964` (full-screen MBP) | `28.06 ms` (`avg_eval = 110,218`) | `29.98 ms` (`avg_eval = 121,185`) | Misses `16.67 ms` vsync → capped at 30 FPS |

**Stage breakdown on `2560×1600` Retina perturbation zoom (`22.3 ms` pre-pack total):**
- Pure perturbation evaluation (`~88,917` pixels across 8 worker threads): **`~17.3 ms`**
- Full-frame `resolve_pixels()` (palette LUT over all `4.1M` pixels): **`~0.85 ms`**
- Identity `FilterPipeline` `out_pixels` `memcpy` (`16.4 MiB`): **`~0.40–0.60 ms`**
- Parallel `pack_truecolor_to_rgba_parallel` + DP copy overhead: **`~0.80–1.5 ms`** + thread dispatch/scatter

### The 60 → 30 FPS vsync cliff

On a 60 Hz vsync display, any frame whose total render + main-thread upload/presentation turnaround exceeds **`16.67 ms`** waits for the next vsync tick and drops straight to **`30 FPS`**. Even when a render finishes in `15.5 ms`, strict `max 1 in flight` serialization in `XaosApp` leaves all worker threads idle for `~2–3 ms` while the main thread wakes up, runs `egui`, and uploads the `16.4 MiB` texture—so frames between `14–22 ms` routinely get halved to 30 FPS.

### Root-cause evidence in ARM64 codegen

Inspecting the emitted `aarch64` assembly (`rustc -O --emit=asm`) for `PerturbationEvaluator::evaluate_4_samples_unscaled` exposed why single-threaded perturbation takes `34.5–38.1 ms` for `40,000` pixels at `4.67e-13` while raw `f64` (`MandelbrotEvaluator::evaluate_4_samples`) takes `21.4–21.7 ms`:

- **Register pressure & per-iteration stack spills:** Keeping partial-escape/partial-rebase bitmasks (`active`, `stashed_mask`), `stash_re`/`stash_im`/`stash_iter`, `out_iter`/`out_mag2`/`out_ex`, and `orig_dc_re`/`orig_dc_im` live inside the hot loop exceeds ARM64's 32 FP registers. LLVM emits stack spills/reloads (`[sp, #288..#336]`), 19 lane-pack/unpack shuffles (`mov.d v9[1], v3[0]`, etc.), and **40 scalar `d`-register `fmul`/`fadd`/`fsub` ops** instead of `.2d` NEON vector arithmetic in the single-step update.
- **Split reference-orbit loads:** Loading `z_re[ref_idx]` and `z_im[ref_idx]` from two separate `Vec<f64>`s forces two base pointers, two bounds checks, and two cache-line accesses per step.
- **Pointer chasing in `BlaTable`:** `find_unscaled` reads from three separate `Vec`s (`nodes`, `level_offsets`, `level_lens`) on every aligned probe, with `56 B` nodes.
- **Measured prototype speedup (40k px @ `-1.156961128768182253413, -0.302246083762273795121`, `4.67e-13`, 1 thread):**
  - Current `PerturbationEvaluator`: **`34.5–38.1 ms`**
  - Zero-spill 4→2→1 lockstep cascade + interleaved `[zr, zi]` slice: **`25.3–25.9 ms`** (**`1.35×–1.51×` faster**, **`0 / 40,000` iteration mismatches**, within ~18% of unrolled `f64`'s `21.5 ms`).

### Expected cumulative impact (`2560×1600` Retina perturbation zoom)

| Phase | Target | Expected Savings | Status |
| --- | --- | --- | --- |
| Phase 1 | Zero-spill 4→2→1 NEON cascade + interleaved orbit + inline BLA | **`~4.5–5.5 ms/frame`** (`17.3 ms → ~12 ms` eval) | Completed (`7c64aa0`) |
| Phase 2 | Double-buffered vsync render-ahead pipelining | **`~2–3 ms/frame`** effective vsync headroom (`0 ms` idle gap) | Completed (`7c64aa0`) |
| Phase 3 | Incremental DP `TrueColor` reuse + zero-copy identity pack | **`~1.2–1.5 ms/frame`** (`0.85 ms → <0.08 ms` resolve, `0 ms` filter copy) | Completed (`7c64aa0`) |
| Phase 4 | Fractional `1.5×` `DynamicRes` + new `--speedtest-full` guardrails | Opt-in `2.25×` fewer px + regression coverage | Pending |
| **Combined (Phases 1–3)** | Native `1×` `2560×1600` Retina perturbation zoom | **`~22.3 ms → ~17.7–18.6 ms/frame` (faster than `f64` @ every res)** | Completed (`7c64aa0`) |

## Phase 1: zero-spill 4→2→1 SIMD perturbation, interleaved orbits and inline BLA *(Completed in `7c64aa0`)*

**Files:** `crates/xaos-core/src/fractal/{perturbation,orbit,bla,orbit_trace}.rs`

### Zero-spill 4→2→1 lockstep SIMD cascade

Refactor `evaluate_4_samples_unscaled` and `evaluate_4_samples_rescaled` in `perturbation.rs` so the hot 4-lane loop has **zero** mask/stash/output state live:

1. **Pure 4-lane lockstep loop:**
   - Keep live FP state strictly limited to `dz_re: [f64; 4]`, `dz_im: [f64; 4]`, `dc_re: [f64; 4]`, `dc_im: [f64; 4]` (8 `128-bit` NEON registers / 4 `256-bit` AVX2 registers). No `active` mask, no `stashed_mask`, no `stash_*` arrays, no `out_*` arrays, no `orig_dc_*` copies.
   - Handle simultaneous 4-lane Zhuoran rebases (`ref_idx == ref_max || (r0 & r1 & r2 & r3)`) in-place inside the 4-wide loop.
   - Reuse `tr = zr + r` and `ti = zi + i` computed from `r = zr + dr`, `i = zi + di` to eliminate `2.0 * zr` / `2.0 * zi` multiplies on every step.
   - Track `hit_exhausted` as a single `bool` (set when `ref_idx == ref_max && ref_escaped`).
   - In `evaluate_4_samples_rescaled`, preserve the exact `zu_r = r * inv_s; zu_i = i * inv_s; zu_r * zu_r + zu_i * zu_i < u_mag2[lane]` comparison and `UNSCALE_MAG_THRESHOLD = 1e-110` transition so `1e-250` rescaled renders remain bit-exact.
2. **2-lane SIMD cascade helper (`finish_2_lanes_unscaled` / `finish_2_lanes_rescaled`):**
   - On the first divergence event (escape, partial rebase, or rescaled handoff threshold), split the 4 lanes into two pairs `([0, 1], [2, 3])`. Each pair holds `[f64; 2]` — exactly **1 native 128-bit NEON / SSE2 register** — so neighboring pixels that rebase 1–2 iterations apart finish in lockstep SIMD instead of dropping immediately to scalar.
3. **Cold 1-lane scalar tail:**
   - When a pair diverges or reaches `iter >= max_iter`, finish each lane via `#[cold] #[inline(never)]` `trace_unscaled_cold` / `trace_rescaled_cold`, preserving exact `outlived_escaped_ref` and `ExhaustionTracker` recording.

### Interleaved reference-orbit layout (`orbit.rs`)

- Replace split `z_re: Vec<f64>` + `z_im: Vec<f64>` on `ReferenceOrbit` with a contiguous interleaved buffer:
  ```rust
  pub z_re_im: Vec<[f64; 2]>,
  ```
- Similarly replace split `z_minus_z0_re: Vec<f64>` + `z_minus_z0_im: Vec<f64>` with `z_minus_z0: Vec<[f64; 2]>` (remaining empty in Parameter mode).
- Pre-slice `let z_slice = &self.orbit.z_re_im[..=ref_max];` once at loop entry so `let [zr, zi] = z_slice[ref_idx];` emits a single `ldp` pair load from one cache line with one bounds check.
- Update all callers across `orbit.rs`, `bla.rs`, `perturbation.rs`, `orbit_trace.rs`, and unit tests.

### Inline `BlaTable` and `RealBlaTable` level descriptors + 48-byte `BlaNode` (`bla.rs`)

1. Replace heap-allocated `level_offsets: Vec<usize>` and `level_lens: Vec<usize>` on both `BlaTable` and `RealBlaTable` with fixed inline descriptors:
   ```rust
   pub const MAX_BLA_LEVELS: usize = 24; // covers up to 2^24 = 16.7M orbit steps
   levels: [(u32, u32); MAX_BLA_LEVELS], // (offset, len)
   num_levels: u8,
   ```
   - Eliminates 2 heap allocations per orbit, 2 pointer indirections, and 2 bounds checks per BLA probe level.
2. Compact `BlaNode` from `56 B` (`7 × f64`) to **`48 B`** (`6 × f64`):
   - Fields: `a_re, a_im, b_re, b_im, r_z, r_c` (dropping redundant `r_z_sq` per node).
   - Compute `node.r_z * node.r_z` inline inside `find_unscaled` (1 cycle; avoids precision loss / `f32` underflow at `1e-260` rescaled depths).
   - Keep `pub max_r_z_sq: f64` and `pub max_r_z: f64` on `BlaTable` so the single-compare outer fast-reject stays untouched.

### General multi-formula and Julia 4-wide perturbation cleanup (`perturbation.rs`)

- Update `evaluate_4_samples_general` (`Mandel3..9`, `Mbar`, `BurningShip`, and Julia sets) to use interleaved `z_re_im` / `z_minus_z0` loads, inline `BlaTable`/`RealBlaTable` level lookups, and `#[cold] #[inline(never)]` scalar fallback wrappers.

## Phase 2: double-buffered vsync render-ahead pipelining *(Completed in `7c64aa0`)*

**Files:** `crates/xaos-desktop/src/gui/{app,tools,render_thread}.rs`

### Problem

With `let render_in_flight = self.request_gen > self.last_completed_gen;` (`max 1 in flight`), `xaos-render` and the main UI thread execute strictly serially:
- `xaos-render` completes frame `N` at `~15.5 ms` → calls `on_frame_ready()`.
- All worker threads sit **100% idle for `~2–3 ms`** waiting for macOS vsync wakeup, `egui::Context::update`, and `16.4 MiB` `wgpu` texture upload before frame `N + 1` is submitted.
- Total wall-clock cycle exceeds `16.67 ms`, dropping output to **30 FPS**.

### Changes

1. Define `const MAX_IN_FLIGHT_ZOOM_GENS: u64 = 2;` in `crates/xaos-desktop/src/gui/app.rs`.
2. Change the throttle check in `render_canvas_panel` from `self.request_gen > self.last_completed_gen` to:
   ```rust
   let render_in_flight =
       self.request_gen.saturating_sub(self.last_completed_gen) >= MAX_IN_FLIGHT_ZOOM_GENS;
   ```
   - Allows **at most 1 pre-stepped queued request** in `RenderWorker`'s mailbox so `xaos-render` starts frame `N + 1` immediately upon finishing frame `N` (`0 ms` worker idle gap) while frame `N` uploads and presents on the main thread.
   - When render time exceeds `16.67 ms`, the queue saturates at depth 1 and `session.step_frame` still advances strictly once per completed frame (preserving `~97.5%` DP reuse with zero multi-step zoom jumps).
   - Keep `!self.last_stats.incomplete` backpressure in `SessionController::step_frame` intact.
3. Ensure crisp stop behavior:
   - On gesture release (`!zoom_in_held && !zoom_out_held`), `cancel_auto_zoom()`, or `Escape` interrupt, `RenderWorker::interrupt()` / normal `INTERACTIVE_SETTLE_DELAY` settles immediately with no rubber-band overshoot (at most 1 already-queued step completes).
4. Add unit tests in `render_thread.rs` verifying:
   - A 2-deep pipelined interactive zoom stream keeps zero dropped/stalled generations and emits consecutive distinct frames.
   - Stopping the stream triggers the deferred settled refinement pass and clears `has_pending_work`.

## Phase 3: incremental DP `TrueColor` reuse and zero-copy identity filter packing *(Completed in `7c64aa0`)*

**Files:** `crates/xaos-core/src/zoom/{mod,transfer,refine}.rs`, `crates/xaos-core/src/filters/mod.rs`, `crates/xaos-desktop/src/gui/render_thread.rs`

### Double-buffered `prev_pixels` and dirty-line-only `resolve_pixels`

On `2560×1600` (`4.1M` pixels), continuous zoom reuses `~97.5%` of pixels via DP, yet `resolve_pixels()` currently re-runs palette LUT coloring over **100%** of `curr_samples` (`~0.85 ms` every frame).

1. Add to `ZoomEngine`:
   - `prev_pixels: Vec<TrueColor>` (`+4 B/px`, allocated/resized alongside `curr_pixels`).
   - `dirty_rows: Vec<bool>` and `dirty_cols: Vec<bool>` (reused scratch masks, length `height` / `width`, recording which lines `x_plan.needs_calc` / `y_plan.needs_calc` marked dirty **before** `calculate_interleaved` clears `needs_calc`, plus any rows modified by `refine_interior_pixels`).
2. Incremental path in `render_frame_cancellable`:
   - When `!self.pixels_dirty && !self.needs_full_reset && !stats.used_keyframe_cache && !aux_active_color_change`:
     - Swap `curr_pixels` and `prev_pixels` alongside `curr_samples` and `prev_samples`.
     - Inside `copy_reused_samples`, copy reused `TrueColor` horizontal `CopySpan`s on clean rows in the same parallel row-band pass.
     - Mirror `TrueColor` values in `apply_row_symmetry` / `apply_column_symmetry` and duplicate `TrueColor` values in `fill_uncalculated_gaps`.
     - Run `resolve_dirty_lines()` only on indices where `dirty_rows[y]` or `dirty_cols[x]` is true (plus any rows touched by `refine_interior_pixels`) — coloring `~2.5%` of pixels instead of `100%` (**`~0.85 ms → < 0.08 ms`** on Retina).
   - Keep the existing full-frame `resolve_pixels()` fallback whenever `self.pixels_dirty`, `self.needs_full_reset`, `stats.used_keyframe_cache`, or `discrete_zero_phase` (single-LUT discrete coloring at zero phase, where sequential parallel `resolve_pixels()` takes `0.73–1.42 ms` and beats 4K span-copying overhead while smooth / phase-cycled / non-fast-path coloring saves `3–5 ms/frame` at `3.67–7.07 ms`) is true.
3. Correctness tests:
   - Add bit-for-bit parity assertions (`curr_pixels == full_resolve_reference`) across zoom-in, zoom-out, pan, X/Y symmetry mirroring, `update_max_iterations_smooth` interior refinement, active `SampleAux` modes, palette/phase changes, and interrupted gap-fill frames.

### Zero-copy identity `FilterPipeline` passthrough and RGBA8 packing audit

When no filters are active and `mapping.is_identity_image_stage()` is true, `apply_full_frame_dt_cancellable` currently executes a redundant `out_pixels.copy_from_slice(engine.pixels())` (`16.4 MiB` at Retina / `33.2 MiB` at 4K, **`~0.4–0.9 ms`**) right before `pack_truecolor_to_rgba_parallel` reads `out_pixels` again.

1. Add helper on `FilterPipeline` (`crates/xaos-core/src/filters/mod.rs`):
   ```rust
   pub fn passthrough_if_identity(&mut self, mapping: CoordMapping) -> bool {
       if !self.config.has_any_active() && mapping.is_identity_image_stage() {
           self.motion_blur.reset();
           self.pre_blur_cache = None;
           true
       } else {
           false
       }
   }
   ```
2. In `crates/xaos-desktop/src/gui/render_thread.rs`:
   - If `pipeline.passthrough_if_identity(mapping)` returns `true`, skip `out_pixels.resize(...)` and `apply_full_frame_dt_cancellable(...)` entirely, and call `pack_truecolor_to_rgba_parallel(engine.pixels(), &mut rgba, engine.worker_pool())` directly (saving one full-frame read+write pass and keeping `out_pixels` unallocated on default views).
3. Audit `pack_truecolor_slice` assembly on `aarch64` / `x86_64` to verify the 8-pixel unrolled `((px << 8) | 0xFF).to_be_bytes()` loop auto-vectorizes cleanly to SIMD `shl` + `orr` + `rev` stores.

## Phase 4: fractional `1.5×` `DynamicRes`, rejected approximations and new benchmarks *(Pending)*

### Intermediate `1.5×` (`2/3` scale) `DynamicRes` step

**Files:** `crates/xaos-core/src/filters/{dynamic_res,mod}.rs`

When users opt into `DynamicRes` (for ultra-deep `50k+` iter spots or 5K/6K displays), jumping directly from `1×` to `2×` cuts pixel count by `4×` (`2560×1600 → 1280×800`) and causes noticeable softening.

- Extend `DynamicResController` from integer divisors `{1, 2, 4}` to rational scales **`{1.0× (1/1), 1.5× (2/3), 2.0× (1/2), 4.0× (1/4)}`**.
- At `2560×1600`, `1.5×` renders **`1707×1067`** (`1.82M` px = **`2.25×` fewer pixels**, cutting a `22 ms` frame to `~10 ms`) with substantially sharper detail than `2.0×`, snapping immediately back to native `1.0×` when settled (`INTERACTIVE_SETTLE_DELAY = 45 ms`).
- Keep `DynamicRes` opt-in (`enabled: false` by default) so Phases 1–3 deliver native `1×` 60 FPS without resolution scaling.

### Evaluated and intentionally rejected approximations

Recorded here so future tuning passes do not re-investigate dead ends:

| Approximation | Observed Result (`40k` px @ `4.67e-13`, 1 thr) | Reason Rejected |
| --- | --- | --- |
| **`f32` (`fp32`) perturbation inner loop** | `27.9 ms` vs. `Lockstep64`'s `25.3 ms`, **`404 / 40,000` iter mismatches** (`max_smooth_diff = 0.84`) | Visible band jitter on smooth coloring and **slower** than register-clean `f64` NEON due to precision-related extra steps/conversions. |
| **Viewport-bound triangle-inequality BLA without `r_c`** (`(y.r_z - \|B_x\|·dc_bound) / \|A_x\|`) | `43.9 ms` vs. `36.0 ms`, tree collapsed `9 → 6` levels, **`309 / 40,000` iter mismatches** | Worst-case corner `dc_bound` kills upper BLA levels that interior/center pixels could safely use. |
| **Naive `f64` perturbation periodicity** (`\|z_n - z_ref\| < pixel_step` or `\|\prod 2 z_m\| < eps`) | False black interior pixels on exterior passes near `z = 0`; precision loss below `1e-15` | `Z_n + δz_n` loses relative accuracy past `f64` ULP of `Z_n = O(1)`; neighbor solid guessing already skips ~95% of interior pixels in `O(1)`. If dense deep-minibrot interior speedup is needed later, implement exact hyperbolic-ball / reference-attractor detection as its own isolated feature. |

### New `--speedtest-full` regression guardrails

**File:** `crates/xaos-desktop/src/gui/speedtest.rs`

Add two workloads to `--speedtest-full` (leaving default `--speedtest` fast and directly comparable to `7ede824` / `aba4e24`):

| New Workload | Measures | Target |
| --- | --- | --- |
| **`Pert+Rebase (4.67e-13)`** | Moderate-depth unscaled perturbation (`40k` packet grid, `max_iter = 3048`, ~50% post-BLA single steps + 2 Zhuoran rebases) — catches NEON/AVX2 register-spill regressions that `1e-40` (mostly BLA skips) hides. | `≤ 26 ms` (1 thr, `≥ 1.35×` vs. `aba4e24`) |
| **`Retina DP+Pack (2560x1600)`** | End-to-end 20-frame continuous zoom (`0.976` step) at `span = 4.668987e-13`, combining DP reuse + incremental `resolve_pixels` + identity `pack_truecolor_to_rgba_parallel`. | **`< 14 ms/frame` (`> 70 FPS`)** |

## Core performance invariants and verification gates

Every phase in this plan must preserve:

1. **Pure-`std` `xaos-core`** — zero external dependencies in `crates/xaos-core/Cargo.toml`.
2. **Single-file `unsafe` confinement** — all `unsafe` in `xaos-core` strictly inside `crates/xaos-core/src/zoom/worker_pool.rs`.
3. **Static monomorphization** — `#[inline(always)]` function items (no `dyn Fn` / `fn` pointers in hot loops); `FormulaEvaluator::MandelFast` bypass intact.
4. **Zero-cost default shading path** — `SampleAux` unallocated when unused; `kernels/aux.rs` separated from default kernels.
5. **BLA fast-reject** — `dz_mag2 < bla.max_r_z_sq` and alignment gate `((ref_idx - 1) & 1) == 0` ahead of `BlaTable` memory loads.
6. **Precision unchanged** — do NOT raise `PERTURBATION_PIXEL_STEP_THRESHOLD` (`1e-13`) or weaken BLA validity tolerances.
7. **Assembly gate** — `rustc -O --emit=asm` confirms `evaluate_4_samples_unscaled` emits `.2d` NEON (`fmul.2d` / `fadd.2d` / `fsub.2d` on `aarch64`) or `ymm` AVX2 (`x86_64`) vector instructions with zero per-iteration stack spills in the 4-lane lockstep loop.
8. **Test, lint, feature & benchmark gates:**
   - `cargo test --workspace --release` (all tests pass, including bit-exact perturbation and incremental `TrueColor` parity tests).
   - `cargo clippy --workspace --all-targets -- -D warnings`.
   - `cargo check -p xaos-desktop --no-default-features` and `cargo check -p xaos-desktop --features gui`.
   - 3 warm runs each of `./target/release/xaos-rs --speedtest` and `./target/release/xaos-rs --speedtest-full` confirming zero regressions vs. `aba4e24`.

## Implementation results (`7c64aa0`)

Phases 1–3 landed in commit `7c64aa0` (*Implement Phases 1-3 of performance-tuning-2*, 11 files changed, `+1,607 / -644` including this plan). **Phase 4 (`1.5×` `DynamicRes` and the two new `--speedtest-full` workloads) remains pending.**

### Key implementation notes

- **Phase 1:** Converted `ReferenceOrbit` to interleaved `z_re_im: Vec<[f64; 2]>` / `z_minus_z0: Vec<[f64; 2]>`, replaced heap BLA level metadata with inline `levels: [(u32, u32); MAX_BLA_LEVELS]` (`MAX_BLA_LEVELS = 24`), compacted `BlaNode` to 48 B, and rewrote `evaluate_4_samples_unscaled` / `evaluate_4_samples_rescaled` with zero-spill 4→2→1 lockstep SIMD cascades and cold 1-lane tail wrappers.
- **Phase 2:** Enabled `MAX_IN_FLIGHT_ZOOM_GENS = 2` in `crates/xaos-desktop/src/gui/app.rs` and added `render_worker_pipelined_2_deep_stream_advances_and_settles_cleanly` in `crates/xaos-desktop/src/gui/render_thread.rs`.
- **Phase 3:** Added `prev_pixels`, `dirty_rows`, `dirty_cols`, incremental span-copy/mirror/gap-fill pixel reuse in `crates/xaos-core/src/zoom/{mod,transfer}.rs`, bit-for-bit parity test `incremental_pixel_resolve_matches_full_resolve_bit_for_bit`, and `FilterPipeline::passthrough_if_identity(mapping)`.
  - **4K `discrete_zero_phase` gate:** Full parallel `resolve_pixels()` costs `0.73–1.42 ms` on single-LUT discrete zero-phase coloring vs. `3.67–7.07 ms` on smooth/phase-cycled/non-fast-path coloring. Gating `incremental_pixels` off when `discrete_zero_phase` is true eliminated an initial `+0.7 ms` 4K DP regression and beat `aba4e24` by `0.7–1.2 ms`.

### `--speedtest-full` comparison (`aba4e24` vs. `7c64aa0`, 3 warm runs)

| Workload | `aba4e24` | `7c64aa0` | Change |
| --- | --- | --- | --- |
| `4K DP zoom (3840×2160)` | `10.23–10.93 ms/frame` (`91.5–97.8 FPS`) | **`9.51–9.70 ms/frame` (`103.1–105.1 FPS`)** | **−0.7 to −1.2 ms faster** |
| `DP continuous zoom (800×600)` | `0.77–0.87 ms/frame` (`1,149–1,292 FPS`) | **`0.69–0.70 ms/frame` (`1,419.7–1,451.5 FPS`)** | **−10% to −20%** |
| `Perturbation + BLA (1e-40)` | `0.91–0.98 ms/frame` (`1,015–1,102 FPS`) | **`0.83–0.87 ms/frame` (`1,154–1,204 FPS`)** | **−9% to −11%** |
| `Rescaled 4-wide (1e-180)` | `79.3–81.2 Mpix/s` | **`85.21–86.32 Mpix/s`** | **+6% to +7%** |
| `BurningShip` pert (`1e-40`) | `3.11–3.23 ms/frame` (`310–321 FPS`) | **`2.50–2.61 ms/frame` (`383.7–399.3 FPS`)** | **−19% to −20%** |
| `Aux+DE` `Mandel` / `Mandel9` | `2.11–2.15 ms` / `6.24–7.44 ms` | **`1.80–1.93 ms` / `6.08–6.23 ms`** | **−10% to −15%** / faster |
| `4K RGBA pack` | `0.91–0.98 ms/frame` (`32.2–34.8 GiB/s`) | **`0.89 ms/frame` (`35.4–35.6 GiB/s`)** | Faster |
| `BigFixed` orbit (`1e-220`, 20k) | `6.65–6.89 ms` (`2.90–3.01 Miter/s`) | **`6.50–6.60 ms` (`3.03–3.08 Miter/s`)** | Slightly faster |

### Interactive zoom results at `(-1.156961128768182253413, -0.302246083762273795121)` (`step = 0.976`, 20 frames)

| Resolution | Mode | `f64` (pre-pert) `zoom` / `zoom+pack` | `Pert @ 4.67e-13` `zoom` / `zoom+pack` | `Pert` vs `f64` |
| --- | --- | --- | --- | --- |
| `1280×800` | smooth | `6.75 ms` / `6.84 ms` (146.2 FPS) | `5.49 ms` / `5.56 ms` (179.9 FPS) | **1.23× faster** |
| `1280×800` | iter | `6.61 ms` / `6.70 ms` (149.2 FPS) | `5.43 ms` / `5.52 ms` (181.1 FPS) | **1.21× faster** |
| `2560×1600` | smooth | `21.95 ms` / `22.40 ms` (44.6 FPS) | `18.19 ms` / `18.60 ms` (53.8 FPS) | **1.20× faster** |
| `2560×1600` | iter | `21.94 ms` / `22.37 ms` (44.7 FPS) | `17.26 ms` / `17.69 ms` (56.5 FPS) | **1.26× faster** |
| `3024×1964` | smooth | `28.42 ms` / `29.03 ms` (34.4 FPS) | `24.49 ms` / `25.10 ms` (39.8 FPS) | **1.16× faster** |
| `3024×1964` | iter | `27.86 ms` / `28.49 ms` (35.1 FPS) | `23.64 ms` / `24.27 ms` (41.2 FPS) | **1.17× faster** |

*(Pre-pert `f64` used `span = 3e-10` at `1280×800`/`2560×1600` and `5e-10` at `3024×1964` so `pert=false` in all three.)*

### Verification

- `cargo test --workspace --release`: **237 passed, 0 failed, 1 ignored** (`xaos-core`: 170 passed, 1 ignored; `xaos-desktop`: 67 passed).
- `cargo clippy --workspace --all-targets -- -D warnings`: clean.
- `cargo check -p xaos-desktop --no-default-features` and `--features gui`: clean.
- ARM64 assembly check (`evaluate_4_samples_unscaled`): pure `.2d` NEON (`fmul.2d`, `fadd.2d`, `fsub.2d`), zero hot-loop stack spills, inline `(offset, len)` BLA probe with 48 B node stride, single `ld1r.2d` interleaved orbit load.
- Invariants: zero `unsafe` outside `crates/xaos-core/src/zoom/worker_pool.rs`; `crates/xaos-core/Cargo.toml` has zero dependencies.

## Quadratic skips (2026-12-23)

**Status:** implemented on `user-formula-compiler`. `./dev check`, `lint`, `web-check`, `web-build`, `smoke` and `docs` pass. Not yet checked: x86-64 speed, and the picture by eye.

**Problem:** a continuous zoom to `-0.7451580912923720817985245806515183082177268321`, `-0.1125749429183770344951578017081572097495400151` at a span of `5.160913e-38` slowed down in several stretches. Nearly all the time was in the point loops. Orbit and engine work were negligible. Points there took 310–500 single steps, because linear BLA skips need $\lvert \delta z \rvert$ below about `4e-7`.

**Method:** M3, `1600×1000`, 5% zoom per frame, 8 threads, no frame budget, adaptive iteration limit starting at 1,000.

### What was kept

| Change | Result |
| --- | --- |
| Skips keep the $\delta z^2$ term, at the same `1e-7` tolerance | Single steps per point fell from 310–497 to 120–201 in the slow stretches. Points whose iteration count differs from no skipping fell from 102–119 to 42–81 of 2,000. |
| Uneven merge safety, `0.98` for $\delta z$ and `0.019` for $\delta c$, instead of `0.49` for both | About 10–26% less time per point with linear skips. Nearly halved the number of skips. |

Mean frame times by stretch. The new build here still had the four-point loop listed below, which made no measurable difference:

| Span | Before | After |
| --- | --- | --- |
| `1e-14` to `2e-16` | 22.8 ms | 12.8 ms |
| `1e-19` to `1e-20` | 11.8 ms | 8.2 ms |
| `1e-26` to `4e-28` | 27.8 ms | 15.7 ms |
| `3e-33` to `5e-34` | 19.5 ms | 11.9 ms |
| `1e-36` to `6e-38` | 1.13 ms | 1.11 ms |
| Whole zoom from `1e-13` (1,091 frames) | 17.1 ms, 614 frames over 16 ms | 10.3 ms, 17 frames over 16 ms |

The final code, without that loop, over the whole zoom in three alternating runs: 10.9, 11.0 and 11.7 ms (45–89 frames over 16 ms), against 16.4, 17.8 and 18.1 ms (561–666 frames) before.

### What was tried and dropped

| Experiment | Result |
| --- | --- |
| Four-point loop where each point keeps its own place in the orbit | With linear skips, it and the uneven split together gained 3–11% in the slow stretches. With quadratic skips it was no faster than the existing 4→2→1 fallback. |
| Two variants of when that loop hands points back to the group | No measurable difference |
| Searching skips from shortest to longest | About 4–10% slower for single and independent points, 0–5% for groups |
| Grouping the first point of each column band across columns | No gain |
| Quadratic skips at tolerances of `1e-9` and `1e-11` | More single steps (154–260 and 197–339) but fewer differing points (20–34 and 6–16 of 2,000). Counted only, not timed. |

The machine slowed down during the later comparisons, so small differences could be hidden by noise.

### Accuracy of the skips

Measured on 2026-12-23 at the same location, against exact arithmetic. Pixels whose count changes when they move by `1e-9` of a pixel were left out.

- **Compared with the user formula `z^2+c`, which has no skips:** `mandel` was wrong in 133–302 of 5,760 pixels at spans from `1e-11` to `1e-30`, the user formula in 0–1. At `1e-37` the two agreed.
- **The quadratic skips aren't the cause.** They reduced the number of wrong pixels, of 3,240: 303 to 194 at `1e-15`, 144 to 117 at `1e-20`, and 194 to 117 at `1e-25`.
- **The error is too small to see.** About 96% of the wrong pixels also change when the pixel moves by `1e-5` of a pixel. The skip tolerance of `1e-7` acts like such a shift.

### Remaining leads

- The largest spikes are frames where the iteration limit rises by 25%. At `2.9e-33` the whole screen was inside color, so all 1.6 million points were computed again (360 ms before, 179 ms after, without a frame budget).
- `RealBlaTable` (`Mbar`, `BurningShip`) still uses linear skips and a merge safety of `0.49`.
