# Performance tuning and optimization history

- **Date:** 2026-12-20
- **Status:** Completed (Phases 1–4 implemented in commits `e0151c6` and `237e99e`; followed by `aba4e24` and the [perturbation and HiDPI performance](../perturbation-and-hidpi-performance.md))
- **Baseline commit:** `7ede824` (`Implement code review remediation across core and desktop (Phases 0-6)`)
- **Related docs:** [Architecture guide](../../architecture.md) · [Algorithm guide](../../algorithms.md) · [Code review follow-up](code-review-follow-up.md) · [Perturbation and HiDPI performance](../perturbation-and-hidpi-performance.md) · [GPU compute backend](../gpu-compute-backend.md)

This plan serves two purposes:
1. **Background & Institutional Memory:** Captures the foundational architectural performance pivot in commit `9f63124` (and how it intentionally departed from 1996 C/C++ XaoS, with concrete tradeoffs), followed by every subsequent optimization through `7ede824`.
2. **Forward Tuning Roadmap:** Organizes the next high-leverage, zero-regression performance improvements into 4 concrete phases with benchmark gates.

## Contents

- [Background I: departures from XaoS in `9f63124` and their tradeoffs](#background-i-departures-from-xaos-in-9f63124-and-their-tradeoffs)
- [Background II: subsequent tuning (`f6639d9..7ede824`)](#background-ii-subsequent-tuning-f6639d97ede824)
- [Verified baseline (`7ede824`) and measurement protocol](#verified-baseline-7ede824-and-measurement-protocol)
- [Phase 1: immediate hot-path and frame-loop wins (Completed in `e0151c6` / `237e99e`)](#phase-1-immediate-hot-path-and-frame-loop-wins-completed-in-e0151c6--237e99e)
- [Phase 2: scratch-buffer reuse and HiDPI/4K scaling (Completed in `237e99e`)](#phase-2-scratch-buffer-reuse-and-hidpi4k-scaling-completed-in-237e99e)
- [Phase 3: deeper SIMD and arbitrary-precision throughput (Completed in `237e99e`)](#phase-3-deeper-simd-and-arbitrary-precision-throughput-completed-in-237e99e)
- [Phase 4: expanded `--speedtest` coverage and regression guardrails (Completed in `237e99e`)](#phase-4-expanded---speedtest-coverage-and-regression-guardrails-completed-in-237e99e)
- [Core performance invariants](#core-performance-invariants)
- [Implementation summary (`237e99e` and follow-up `aba4e24`)](#implementation-summary-237e99e-and-follow-up-aba4e24)

## Background I: departures from XaoS in `9f63124` and their tradeoffs

Commit `9f631240e1fff44a1dcb11ef82bb25be9df7ebd5` (*"Modernize zoom architecture, optimize deep perturbation/parallelism, and add coord jump/dump"*, `+3,343 / -1,148` lines across 21 files) was the decisive pivot between the initial literal port of XaoS (`f6639d9` / `35312eb`, pre-workspace `minifb` era) and the modern multi-core engine in `crates/xaos-core`.

Upstream XaoS was engineered in 1996 around **single-core Pentiums, tight DRAM bandwidth, 8-bit indexed VGA hardware palettes, scalar x87 FPU loops, and native `double`/`long double` precision limits**. Commit `9f63124` deliberately inverted those assumptions for modern hardware (wide SIMD, 8–16+ hybrid P/E cores, large caches, high memory bandwidth, and arbitrary-precision deep zoom).

### Side-by-side comparison vs. upstream C/C++ XaoS

| Subsystem | Upstream C/C++ XaoS | `xaos-rs` after `9f63124` | Core Tradeoff |
| --- | --- | --- | --- |
| **Cached buffer format** | Packed display pixels (`1–4 B/px` RGB/index) | Double-buffered `8 B/px` `FractalSample { iter: u32, smooth_frac: f32 }` + deferred `resolve_pixels` | **2–8× higher buffer RAM & copy bandwidth** + extra color-resolve pass, in exchange for **0-recompute smooth/palette/cycling** and **exact `iter` matching** (no palette-wrap false guesses). |
| **DP reuse tolerance** | `RANGE = 4` (`±4 px` max shift, 16-byte pointer nodes) | `MAX_REUSE_OFFSET = 2` (`±2 px` max shift, 8-byte `DpNode`, `size * 5` ring) | **Slightly more fresh-line calculations on sudden >2 px jumps**, in exchange for **2× sharper motion geometry** and half the DP table footprint. |
| **Solid guessing** | Always on (fixed neighbor window, compares pixel colors) | EMA-adaptive (`guess_range = 0` `< 5 ms`, `1` `< 12 ms`, `3` when heavy/deep; compares `u32` `iter` + averages `smooth_frac`) | **Computes more exact pixels on fast shallow views**, eliminating **missed 1-pixel filaments and Mach-band stepping** whenever cores have spare budget. |
| **Overload scheduler & threading** | Coarse static `xthread` slices; single-threaded priority-sorted line queue when behind budget | Deleted priority queue; persistent work-stealing `WorkerPool` + always-parallel 4-wide SIMD binary subdivision & row tiling | **Coarser chunk-level deadline checks + one `unsafe` pool module**, in exchange for **eliminating a ~20–40× single-core scalar cliff** under fast zoom/pan and zero per-pass OS thread-spawn jitter. |
| **Column & `btrace` layout** | Direct strided writes into row-major framebuffer; whole-screen `btrace` | Private column-major horizontal band buffers + scatter; parallel striped `btrace` + direct `iter <= 16` outer-band eval | **Extra scatter copy & ~5–15% redundant stripe-seam evaluations**, in exchange for **zero cache-line false sharing, full vertical 4-wide SIMD**, and **multi-core `btrace` without outer-band streaking**. |
| **Deep zoom (`> 10^14×`)** | Hardware `double` / `long double` only (hits mantissa wall) | `f64` SIMD to `1e-13`, active-mask/stashed 4-wide perturbation + relaxed `BLA_EPS = 1e-7` + async `OrbitWorker` to `1e-250` | **Small linearization tolerance (`1e-7`) & brief 1–2 frame async orbit lag** during rapid deep zooms, in exchange for **~1,000 FPS deep zooming** without UI stalls. |

### The 6 major pivots in `9f63124`

1. **Continuous `FractalSample` buffers vs. pixel-buffer reuse (`src/palette.rs`, `src/zoom/mod.rs`):**
   - Replaced `prev_pixels`/`curr_pixels` with 8-byte `#[repr(C)] FractalSample { iter: u32, smooth_frac: f32 }`, added 64-bit Lemire division-free `fast_mod_cycle`, and deferred RGB generation to a single `resolve_pixels` pass.
   - *Tradeoff:* Eliminates false solid fills caused by palette wrap collisions (`iter` vs. `iter + cycle_len`), preserves smooth precision past $10^5$ iterations, and makes smooth toggling (`S`), palette swaps (`P`), and continuous cycling (`C`) zero-recompute. Costs `20 B/px` working set (`2 × 8 B` samples + `4 B` RGB) instead of `8 B/px` and one extra resolve pass (~`0.05 ms` at 800×600).
2. **Tighter `±2 px` DP window & EMA-adaptive solid guessing (`src/zoom/dp.rs`, `src/zoom/mod.rs`):**
   - Tightened `MAX_REUSE_OFFSET` from `4` to `2` (`RING_SHIFT: 3 → 2`, shrinking the DP ring pool from `size * 9` to `size * 5` nodes) and added `choose_guess_range` (`0` when `ema_frame_ms < 5.0`, `1` when `< 12.0`, `3` otherwise, keeping `3` for perturbation or `max_iterations > 1200`).
   - *Tradeoff:* Eliminates elastic `±4 px` breathing and renders exact unguessed tendrils on fast shallow frames, at the cost of recalculating more lines on sudden >2 px jumps.
3. **Persistent work-stealing `WorkerPool` & priority-queue removal (`src/zoom/worker_pool.rs`, `src/zoom/scheduler.rs`):**
   - Replaced `std::thread::scope` spawns with a persistent `Condvar` + `AtomicUsize::fetch_add` work-stealing pool; deleted `AxisPlan::priorities` and the single-threaded scalar `calculate_prioritized` fallback; added adaptive binary-subdivision stride and horizontal row tiling (`2–4` tiles/row when `pending_rows < num_threads`).
   - *Tradeoff:* Eliminated the catastrophic overload cliff where heavy frames dropped out of multi-core SIMD into a single-threaded scalar queue. Costs coarser chunk-level deadline checks (`16–32+` rows or column batches) and confines `unsafe` to `worker_pool.rs` (avoiding a `rayon` dependency).
4. **Column-major stripe buffers & parallel striped `btrace` (`src/zoom/cols.rs`, `src/btrace.rs`):**
   - Replaced row-major multi-column sweeping with private contiguous column-major horizontal bands (`col_idx * band_len + local_ci`) using vertical 4-wide SIMD (with 2–3 lane padding) plus main-thread scatter. Split `btrace` across `(num_threads * 2)` horizontal stripes with vectorized vertical border seeding and direct 4-wide SIMD evaluation of wide shallow exterior runs (`iter <= 16 && run_len >= 8`).
   - *Tradeoff:* Keeps 4-wide SIMD busy even when only **1** column is dirty, eliminates false sharing, accelerates initial/reset frames across all cores, and cures outer-band gradient streaking. Costs a small scatter copy, no vertical solid guessing on band seams (`local_ci == 0`), and ~5–15% redundant border evaluations across stripe seams.
5. **Mask-driven 4-wide perturbation, relaxed BLA & async `OrbitWorker` (`src/mandelbrot/{perturbation,bla}.rs`, `src/zoom/orbit_worker.rs`):**
   - Delayed the `f64` → perturbation switch from `1e-11` to `1e-13` (~225 ULPs/px margin, keeping fast `f64` SIMD active $100\times$ deeper).
   - Kept unscaled 4-wide perturbation SIMD running across lane escapes and partial Zhuoran rebases via `active: u8` + `stashed_mask: u8` (dropping to scalar only when `<= 1` lane remains), hoisted $2 Z_n$, gated BLA lookups behind `dz_mag2 < bla.max_r_z_sq`, relaxed `BLA_EPS` (`1e-12 → 1e-7`) and `BLA_MERGE_SAFETY` (`0.5 → 0.49`), added `outlived_escaped_ref` detection, and moved coarse-to-fine reference search (`submit_compute_best`) onto the background `OrbitWorker`.
   - *Tradeoff:* Decoupled deep-zoom frame pacing from `BigFixed` orbit latency to reach ~1,000 FPS at 800×600. Trades slightly looser linearization tolerance and occasional 1–2 frame async orbit lag during rapid deep jumps.
6. **Frame pacing & precision navigation (`src/bigfixed.rs`, `src/viewport.rs`, `src/main.rs`):**
   - Tightened the interactive frame budget (`33 ms → 24 ms`, later `20 ms` in the Studio shell), clamped `step_dt` to `1/60 s`, and added base-$`10^9`$ `BigFixed` decimal I/O (`D` dump, `G` goto, CLI targets).

## Background II: subsequent tuning (`f6639d9..7ede824`)

Chronological log of all notable performance work outside `9f63124`:

| Commit | Summary of Performance Work |
| --- | --- |
| `f6639d9` | **Initial pure-`std` engine:** SoA `AxisPlan`, 8-byte `DpNode` with inline `RETROACTIVE_FRESH_BIT`, coalesced horizontal copy spans, `std::thread::scope` parallelism, `KeyframeCache`, zero-copy identity path, cardioid/period-2 bulb checks, 8×-unrolled pre-chunk rollback, 4-wide `f64` SIMD, 3-squaring `BigFixed` symmetric squaring, BLA tree skipping, and `OrbitWorker`. |
| `35312eb` | **Hot-path deduplication:** Modularized `zoom/` and `mandelbrot/`, introduced compact `RenderPassCtx`, unified `compute_row_samples_inner<const TILE_LOCAL: bool>` / `RowBatch`, and introduced `BigFixedComplexScratch` & BLA `max_aligned_level`. |
| `6cf7697` / `6ef4d9a` | **Async desktop pipeline & benchmark harness:** Added dedicated `RenderWorker` with flag-preserving request coalescing, cooperative `AtomicBool` cancel, zero-alloc `recycle_buf` RGBA8 buffer ping-pong, and the 5-workload `--speedtest` benchmark suite (`gui/speedtest.rs`). |
| `ca7d867` / `d670f2d` / `76bdb92` | **Zero-dyn-dispatch 32-formula engine & symmetry:** Enum-dispatched `FormulaEvaluator` with `MandelFast` bypass, `#[inline(always)]` kernel function items (no `dyn Fn` / `fn` pointers in hot loops), 4-wide lockstep runners across all 32 formulas, generalized `SymmetrySpec` X/Y/origin mirroring, and `origin_point` symmetry reuse inside `JuliaPreviewRenderer`. |
| `e328417` | **Multi-formula & Julia perturbation/BLA:** Extended perturbation & BLA to `Mandel3..6`, `Mandel9`, `Mbar`, `BurningShip`, and Julia sets; added non-conformal $2 \times 2$ `RealBlaTable` and doubled Julia conformal BLA merge safety from `0.49` to **`0.98`** (since $B = 0$ in Julia mode). |
| `a244576` / `7578cfe` | **Zero-cost default shading path:** Made `SampleAux` strictly opt-in (0 bytes allocated when unused) and isolated all aux/DE-emitting evaluators into `fractal/kernels/aux.rs` so normal renders pay zero extra live-register pressure. |
| `73afb5c` | **Two-stage filter pipeline fast paths:** Added `DynamicRes` EMA hysteresis (`1`/`2`/`4`), `ExactAnalytic` zero-overscan rotation, and skipped wasted `Antialias`/`Edge`/`Emboss` passes whenever `Stereogram` or `Starfield` overwrite pixels from samples. |
| `7ede824` | **Pass 1 Phase 5 allocation & inner-loop sweep:** Embedded 4 disjoint reusable `BigFixed` scratch registers (`w1..w4`) + `ComplexOps` in `orbit.rs` (zero heap allocs/iter even for `Mandel9`); zero-alloc `BigFixed::is_zero` & stack `sub_to_f64` (`[u64; MAX_FRAC_LIMBS + 1]`); stack-descriptor zero-alloc `WorkerPool::par_chunks_mut` / `par_zip_chunks_mut` / `par_samples_and_aux_mut`; `MAX_KEYFRAME_BYTES = 192 MiB` memory cap on `KeyframeCache`; `OnceLock<[f32; 256]>` sRGB→linear LUT (eliminating per-pixel `powf(2.4)`); `TrueColorPalette::exterior_raw` skipping redundant Lemire multiplies; $`O(\mathrm{lut\_size} + \mathrm{n\_stops})`$ monotonic cursor gradient LUT build; single-pass fused linear-RGB `MotionBlur`; 16×16 cache-tiled `ThreeD` transpose; in-place right-to-left `Stereogram`; and precomputed X weights/indices in `DynamicRes`. |

*(Note: Pass 1 Phase 5 also tightened `INTERACTIVE_FRAME_BUDGET` to `20 ms` in `gui/render_thread.rs` and pushed the initial 800×600 full-reset frame below `5.0 ms`, activating exact `guess_range = 0` pixels across all 40 DP benchmark frames.)*

## Verified baseline (`7ede824`) and measurement protocol

Always compare release builds using the **median of 3 warm back-to-back runs** (`cargo run --release -- --speedtest`, 800×600):

| Workload | `7ede824` Warm Baseline |
| --- | --- |
| RGBA pack (upload prep) | `0.05 ms/frame` (`18,863 FPS`) |
| RGBA memcpy | `0.03 ms/frame` (`32,794 FPS`) |
| `f64` 4-wide SIMD (1 thread) | `1,459.7 Miter/s` (`10.40 Mpix/s`) |
| Perturbation + BLA (`1e-40`) | `1.00–1.03 ms/frame` (`975–1,001 FPS`) |
| DP continuous zoom (40 frames) | `0.84–0.90 ms/frame` (`1,116–1,190 FPS`, `reuse 94.1%`, `solid 0.0%`*) |

*\*`solid 0.0%` is intentional: `choose_guess_range` disables solid guessing when `!use_perturbation && max_iterations <= 1200 && ema_frame_ms < 5.0 ms`.*

## Phase 1: immediate hot-path and frame-loop wins *(Completed in `e0151c6` / `237e99e`)*

*(Already detailed in the [code review follow-up](code-review-follow-up.md) Phase 4.2 & Phase 5 — execute together with or immediately after Pass 2 correctness fixes.)*

1. **Pre-blur caching during static `MotionBlur` settle (`zoom/mod.rs`, `filters/mod.rs`):**
   - Track `pixel_generation: u64` on `ZoomEngine` and cache the pre-blur signature `(pixel_generation, rect_key, mapping, pre_blur_config, interactive)` in `FilterPipeline`.
   - When `MotionBlur` is settling on a static frame, step `MotionBlur` directly from `last_src` instead of re-running up to 16× supersampling and sample/image filters on every ~16 ms tick.
2. **Perturbation & BLA inner-loop tightening (`fractal/perturbation.rs`, `fractal/bla.rs`):**
   - Move `dc_mag` `hypot` calculation **below** the early `initial_u_mag2 >= transition_u_sq` handoff in all four `trace_*_rescaled` functions (eliminates 8 `hypot` calls per 4-pixel packet).
   - Add inline `fast_hypot(x, y)` (branching to `(x * x + y * y).sqrt()` within `[1e-150, 1e150]`) and skip `bx_mag` in `BlaTable::build_conformal` when `is_julia` is true.
   - Monomorphize `evaluate_4_samples_general` over `<const FORMULA: u8, const IS_JULIA: bool>`, hoist reference-orbit powers (`Z^2`, `Z^3`, `Z^4`, `|Z|`, `zr / s`) outside `for lane in 0..4`, and handle simultaneous rebases / single-lane escapes in-loop (matching `evaluate_4_samples`).
3. **Idle UI & scripting per-tick allocation/upload elimination (`gui/app.rs`, `scripting/boa_runtime.rs`, `scripting/clock.rs`):**
   - Cache Julia Explorer preview key `(formula, plane, z0_offset_bits, seed_bits, preview_dim, palette_version, smooth_coloring, phase_bits)` on `XaosApp` to skip redundant 256×256 re-renders and `wgpu` texture uploads on idle frames.
   - Skip `format_center_coords()` decimal string allocations when telemetry does not need full precision coordinates.
   - Remove per-tick `host.to_scene_json()` from `BoaScriptRuntime::sync_from_host` (compute lazily on `xaos.toSceneJson()` after flushing `queued_ops`).
   - Early-return in `VirtualClock::tick` when `tracks.is_empty()` and use `retain_mut` to avoid per-tick `Vec` allocations.

## Phase 2: scratch-buffer reuse and HiDPI/4K scaling *(Completed in `237e99e`)*

Several remaining per-frame or per-task allocations were left untouched in Pass 1 Phase 5 and matter most at HiDPI / 4K resolutions:

1. **Reusable engine scratch buffers (`zoom/{mod,cols,scheduler}.rs`, `btrace.rs`, `filters/stereogram.rs`):**
   - `cols.rs` / `scheduler.rs`: Back per-stripe column buffers with a flat pre-allocated scratch slab on `ZoomEngine` instead of allocating per-task `Vec<FractalSample>` + `Mutex<Vec<...>>`.
   - `zoom/mod.rs`: Retain the `width * height` Adaptive AA edge-mask `Vec<u8>` on `ZoomEngine` across settled frames.
   - `btrace.rs`: Reuse per-worker `state: Vec<u8>` and `VecDeque<(usize, usize)>` slabs (clearing/re-zeroing) instead of allocating per stripe on rapid resets.
   - `filters/stereogram.rs`: Reuse the `same: Vec<usize>` union-find scratch slice across frames.
   - `zoom/mod.rs`: Audit `set_palette` call sites to ensure deferred resolution avoids an eager full-frame `resolve_pixels()` immediately before `render_frame` overwrites it.
2. **Shared log-height cache for relief/edge filters (`filters/{edge,emboss,threed}.rs`):**
   - Compute `(continuous_height + 1.0).ln()` once per pixel into a reusable `f32` scratch plane (or 3-row rolling window) instead of recomputing `ln()` per neighbor tap (4×–8× reduction in transcendental calls when `Edge`, `Emboss`, or `ThreeD` are active).
3. **4K / HiDPI bandwidth & RGBA packing tuning (`zoom/transfer.rs`, `gui/render_thread.rs`):**
   - Benchmark `copy_reused_samples` parallelization threshold (`1_500_000` pixels / `height >= 256`) on 2K/4K/5K HiDPI displays and tune row-band chunk sizes.
   - Profile `pack_truecolor_to_rgba` (`0x00RRGGBB → [R, G, B, 255]`) for auto-vectorization via 4- or 8-pixel chunked loops (or `u32` byte-shuffle / `swap_bytes`) and measure parallel pack break-even at 4K.

## Phase 3: deeper SIMD and arbitrary-precision throughput *(Completed in `237e99e`)*

1. **4-wide lockstep rescaled perturbation (`fractal/perturbation.rs`):**
   - Below `half_width < 1e-130`, evaluate 4 pixels in lockstep in $`u`$-space (`u = dz / s`) with active/stashed bitmasks and vectorized BLA queries, promoting individual lanes as they cross `UNSCALE_MAG_THRESHOLD = 1e-110`.
2. **Sub-quadratic / faster deep `BigFixed` reference orbits (`bigfixed.rs`, `fractal/orbit.rs`):**
   - Profile `ReferenceOrbit::compute` / `extend_cancellable` at `16–20` fractional limbs (`1e-220` to `1e-250`) and `50k+` iterations.
   - Evaluate Karatsuba multiplication/squaring crossover for `f >= 12` limbs (keeping schoolbook symmetric squaring below crossover), and consider trimming trailing zero fractional limbs when early iterations are small.
   - Note: `BigFixed` orbit stepping is inherently sequential across iterations, so per-step latency directly governs deep-zoom time-to-first-sharp-frame.
3. **Target-specific SIMD codegen audit (`standard.rs`, `multibrot.rs`, `perturbation.rs`):**
   - Inspect emitted assembly on `aarch64` (128-bit NEON, 2× `f64`/register) and `x86_64` (AVX2 256-bit, 4× `f64`/register; AVX-512 512-bit, 8× `f64`/register) to verify LLVM is not spilling `[f64; 4]` lanes or inserting scalar fallback branches in `MandelFast`, `Mandel3..9`, `BurningShip`, or `PerturbationEvaluator`.
   - Consider an optional portable-SIMD or runtime-dispatched 8-wide path only if assembly inspection shows clear headroom beyond auto-vectorization.
4. **Heterogeneous GPU offloading for 4K / SSAA / export:** For 4K+ Retina viewports, `Ssaa4x4`, and offline video export, see the [GPU compute backend](../gpu-compute-backend.md) for the portable WGSL 4-regime precision ladder (`f32` / `df64` / `FloatExp32` perturbation+BLA) and adaptive CPU+GPU `HybridScheduler` work-stealing architecture.

## Phase 4: expanded `--speedtest` coverage and regression guardrails *(Completed in `237e99e`)*

Extend [`crates/xaos-desktop/src/gui/speedtest.rs`](../../../crates/xaos-desktop/src/gui/speedtest.rs) with an optional `--speedtest-full` flag (leaving default `--speedtest` fast and directly comparable to `7ede824`):

| New Workload | Measures |
| --- | --- |
| **4K DP zoom (`3840×2160`)** | Memory bandwidth, `CopySpan` scaling, `resolve_pixels`, `pack_truecolor_to_rgba`, and `WorkerPool` load balance at HiDPI resolutions. |
| **Rescaled perturbation (`1e-180`)** | $`u`$-space delta loop, `fast_hypot`, BLA rescaled skips, and hysteresis handoffs. |
| **`BurningShip` perturbation (`1e-40`)** | Non-conformal `RealBlaTable` ($2 \times 2$ Frobenius norms) and fold-axis clamping overhead. |
| **Aux + Analytic DE (`mandel`, `mandel9`)** | `SampleAux` SoA copy/resolve overhead and DE derivative throughput. |
| **Filter stack (`Edge`, `Emboss`, `ThreeD`, `MotionBlur`, `Ssaa2x2`)** | Pre-blur cache hit rate, shared log-height scratch savings, and linear-RGB fused pass bandwidth. |
| **Deep `BigFixed` orbit (`1e-220`, 20k iters)** | `ReferenceOrbit` limb-multiplication throughput (schoolbook vs. Karatsuba). |

## Core performance invariants

Every change in Phases 1–4 must preserve:

1. **Pure-`std` `xaos-core`** — zero external crates.
2. **Single-file `unsafe` confinement** — all `unsafe` strictly inside [`worker_pool.rs`](../../../crates/xaos-core/src/zoom/worker_pool.rs).
3. **Static monomorphization** — pass `#[inline(always)]` function items (never `fn` pointers or `dyn Fn`) into generic scalar / `[f64; 4]` batch loops; keep `FormulaEvaluator::MandelFast` bypass intact.
4. **Zero-cost default path** — keep `kernels/aux.rs` separate from default kernels and keep `SampleAux` unallocated when unused.
5. **BLA fast reject** — keep `dz_mag2 < bla.max_r_z_sq` ahead of `BlaTable` memory loads.
6. **Verification gates** — every phase passes `cargo test --workspace --release`, `cargo clippy --workspace --all-targets -- -D warnings`, `--no-default-features` + `--features gui` checks, and 3 warm `--speedtest` runs showing zero regressions vs. `7ede824`.

## Implementation summary (`237e99e` and follow-up `aba4e24`)

- **Phase 1 (`e0151c6` + `237e99e`):** Pre-blur `MotionBlur` caching, `fast_hypot` and early-handoff ordering, monomorphized 4-wide general perturbation, Julia Explorer preview caching, and lazy `toSceneJson()` landed in `e0151c6`. Early-return and `retain_mut` in `VirtualClock::tick` landed in `237e99e`.
- **Phase 2 (`237e99e`):** Reused scratch buffers across `scheduler`/`cols`/`rows`, `btrace`, adaptive AA edge mask, and `stereogram`; deferred eager palette/coloring resolves before `render_frame`; shared a precomputed log-height plane across `Edge` (Sobel), `Emboss`, and `ThreeD`; tuned 4K sample copy bands; and vectorized/parallelized RGBA8 packing.
- **Phase 3 (`237e99e`):** Added `max_r_z` rescaled BLA fast-reject, split and streamlined 4-wide lockstep rescaled/unscaled perturbation, added 4-wide SIMD periodicity in `MandelbrotEvaluator` and 4-step unrolled rollback in `multibrot::run_4`, and accelerated deep `BigFixed` arithmetic via direct equal-precision slices, zero-limb trimming, inline `pow2_f64`, and **2-guard-limb truncated schoolbook** multiplication (selected over Karatsuba).
- **Phase 4 (`237e99e`):** Added `--speedtest-full` covering 4K DP/pack, rescaled `1e-180` perturbation, `BurningShip` perturbation, `Aux+DE` (`Mandel`/`Mandel9`), filter stack, and deep `BigFixed` orbit throughput (`1e-220`, 20k iters).
- **Follow-up (`aba4e24`):** Eliminated continuous zoom chugging after perturbation activates via deferred settled passes, zoom pacing, `needs_settled_reset`, incomplete exhaustion recovery, tighter high-iteration deadline chunks, and fast perturbation pre-checks. Subsequent Retina/HiDPI 60 FPS work moved into the [perturbation and HiDPI performance](../perturbation-and-hidpi-performance.md).

### Verified `--speedtest` progression (`7ede824` → `aba4e24`, 800×600 warm runs)

| Workload | `7ede824` Baseline | `aba4e24` |
| --- | --- | --- |
| RGBA pack (upload prep) | `0.05 ms/frame` (`18,863 FPS`) | `0.03–0.04 ms/frame` (`27,013–29,839 FPS`) |
| RGBA memcpy | `0.03 ms/frame` (`32,794 FPS`) | `0.03–0.04 ms/frame` (`27,743–33,842 FPS`) |
| `f64` 4-wide SIMD (1 thread) | `1,459.7 Miter/s` (`10.40 Mpix/s`) | `1,843.5–1,929.8 Miter/s` (`13.13–13.75 Mpix/s`) |
| Perturbation + BLA (`1e-40`) | `1.00–1.03 ms/frame` (`975–1,001 FPS`) | `0.91–0.98 ms/frame` (`1,015–1,102 FPS`) |
| DP continuous zoom (40 frames) | `0.84–0.90 ms/frame` (`1,116–1,190 FPS`) | `0.77–0.87 ms/frame` (`1,149–1,292 FPS`) |
