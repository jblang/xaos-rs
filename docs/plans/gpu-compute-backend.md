# GPU compute backend

- **Status:** Planned (adaptive runtime scheduler with seamless CPU fallback)
- **XaoS references:** None (new modern capability beyond upstream XaoS)
- **Dependencies:** [Desktop studio and localization](complete/desktop-gui-and-i18n.md) (`eframe`/`egui_wgpu::RenderState`), [Formula engine and fractal library](complete/formula-engine-and-fractal-library.md) (32 formulas, 7 planes, perturbation/BLA), [Coloring modes and palettes](complete/coloring-modes-and-palette-system.md) (`FractalSample`, `SampleAux`, DE, palette LUTs), [Image filter pipeline](complete/image-filter-pipeline.md) (two-stage filter pipeline)
- **Direct synergies:** [Offline rendering and export](complete/offline-rendering-and-export.md) (8K/16K tiled still & video export), [User formula compiler](complete/user-formula-compiler.md) (future IR → WGSL backend), [Browser platform](browser-platform.md) (browser WebGPU sharing exact WGSL shaders)
- **Target modules:** `crates/xaos-core` (pure-`std` pod views & parallel BLA builder), `crates/xaos-gpu/` (WGSL shaders, VRAM buffers, `HybridScheduler`), `crates/xaos-desktop/src/gui/` (`RenderBackend` + `egui_wgpu` integration)
- **Cargo features:** `gpu-compute` on `xaos-desktop` (`xaos-core` remains 100% pure `std`)

## Design goal and hardware precision reality

The ultimate goal is **seamless deep zooming down to `1e-250`+ where CPU and GPU share work intelligently**, assigning every task to the processor best suited to its math, memory access pattern, and branching profile rather than forcing either processor to do everything.

### Why literal GPU `f64` is the wrong target

1. **No hardware `fp64` on Apple Silicon / Metal:** Apple Silicon GPUs have no `fp64` ALUs and Metal Shading Language lacks a `double` type (`wgpu::Features::SHADER_F64` is unsupported on Metal).
2. **No `f64` in standard WGSL / WebGPU:** Sharing shaders with [browser WebGPU](browser-platform.md) requires staying within standard `f32`/`u32`/`i32` WGSL.
3. **1:16 to 1:64 throttling on consumer discrete GPUs:** Consumer GeForce cards throttle `fp64` to **1/64th** of `fp32` throughput (Radeon to 1/16–1/32), so native `fp64` shaders rarely outpace a 16-core SIMD CPU enough to justify GPU plumbing.
4. **Shallow `f32` underflow ceiling:** IEEE `f32` normal numbers end around $1.18 \times 10^{-38}$ (and GPUs frequently flush `f32` subnormals to zero), so unscaled `f32` $\delta z^2$ underflows near **`1e-18`** — far shallower than CPU `f64`'s `1e-130`.

### Four-regime portable precision ladder

Every GPU shader runs on **100% of `fp32` ALUs** across Metal, Vulkan, DX12, and WebGPU:

| Regime | `pixel_step` Range | Compute Path | Mantissa / Range | Rationale |
| --- | --- | --- | --- | --- |
| **1. Shallow** | `>= 1e-6` | GPU native **`f32`** | 24 bits | Full 10–50+ TFLOPS `fp32` throughput. |
| **2. Mid-zoom** | `[3e-12, 1e-6)` | GPU emulated **`df64`** (`vec2<f32>` `hi + lo` via `fma()`) | ~48–49 bits | Runs on `fp32` ALUs (~1/6th `fp32` speed, ~10× faster than consumer hardware `fp64`). |
| *Gap router* | `[1e-13, 3e-12)` *(non-perturbation only)* | **CPU 4-wide IEEE `f64` SIMD** | 53 bits | Perturbation-eligible formulas jump straight to Regime 3 at `3e-12`; non-perturbation formulas/planes route to CPU `f64` so they keep full 53-bit accuracy. |
| **3. Deep perturbation** | `[1e-17, 3e-12)` *(eligible formulas)* | GPU unscaled **`f32` Perturbation + BLA** | Relative to `BigFixed` orbit | Full native `fp32` delta speed around the CPU reference orbit. |
| **4. Extreme deep perturbation** | `< 1e-17` down to **`1e-250`+** | GPU **`FloatExp32`** (`m: f32, exp2: i32`) **Perturbation + BLA** | Range $\approx 10^{\pm 6.46 \times 10^8}$ | Immune to `f32` underflow; promotes individual lanes to fast unscaled `f32` once $\lvert \delta z_n \rvert \ge 10^{-15}$ and hands back on rebases below $10^{-18}$. |

## Intelligent CPU ↔ GPU division of labor (`HybridScheduler`)

### Architectural specialization

| Processor | Owns | Why It Wins Here |
| --- | --- | --- |
| **CPU (`xaos-core`)** | Sequential `BigFixed` `ReferenceOrbit` stepping & `extend_cancellable` (`OrbitWorker`) | Wide 64×64→128-bit `MULX`/`UMULH` carry chains at 4+ GHz beat single-thread GPU multi-limb arithmetic by **5×–20×**. |
| **CPU (`WorkerPool`)** | Parallel `BlaTable` / `RealBlaTable` construction & compact GPU packing | Level-0 leaf derivatives and bottom-up merges finish in `< 0.5 ms` for 100k-iter orbits with zero GPU launch overhead. |
| **CPU (`xaos-core`)** | 1D separable DP planning (`plan_axis_approximation`, `< 0.05 ms`) & `SymmetrySpec` pairing | Tiny sequential dynamic programs emitting compact `dirty_rows`, `dirty_cols`, and mirror lists (~48 KB at 4K). |
| **CPU (`WorkerPool`)** | Exact 53-bit `f64` gap `[1e-13, 3e-12)` for non-perturbation formulas & user formulas | Preserves precision and runs dynamic codegen before WGSL compilation. |
| **GPU (`wgpu`)** | VRAM double-buffered `curr_samples`/`prev_samples` DP gather & symmetry mirror | Keeps **94% DP pixel reuse** in VRAM with **zero per-frame pixel readback**. |
| **GPU (`wgpu`)** | 2D pixel & subpixel evaluation (`f32`, `df64`, `f32`/`FloatExp32` Perturbation + BLA) | Massive parallelism for 4K/5K Retina (`8.3M–14.7M` px), `Ssaa4x4` (`132M` samples/frame), high iteration depths (`10k–100k`), and analytic rotation. |
| **GPU (`wgpu`)** | Exhaustion atomic reduction & 4,096-point reference-candidate probe | Scans millions of pixels (or probes a dense 64×64 candidate grid in `< 0.1 ms` vs. CPU's 106-point grid) and returns a **64-byte** async packet guiding CPU `OrbitWorker`. |
| **GPU (`wgpu`)** | Palette LUT coloring, linear-RGB AA/filters, $12 \times 12$ Autopilot histogram reduction, & `egui_wgpu` texture output | Zero-copy display straight into the `wgpu::Texture` drawn by `egui`. |

### Asynchronous pipeline overlap (zero-bubble deep zooming)

While the GPU renders frame $t$ using `ReferenceOrbit` $k$ already resident in VRAM, CPU `OrbitWorker` and `WorkerPool` simultaneously compute/extend `ReferenceOrbit` $k+1$ and its `BlaTable` for the next viewport center or deepest exhausted offset discovered by the GPU.

### Calibrated cost router and residency hysteresis

On startup (or lazily on first GPU render), `HybridScheduler` measures:
- `cpu_simd_rate` (4-wide `f64` iterations/s)
- `gpu_f32_rate` & `gpu_df64_rate`
- `gpu_dispatch_overhead_ms`
- `is_unified_memory` (Apple Silicon / APU vs. discrete PCIe GPU)

Routing uses **residency hysteresis**:
- Small, lightly loaded CPU-resident frames stay on CPU (avoiding dispatch latency; 800×600 DP frames already run at `0.84 ms` on CPU).
- High-resolution / `Ssaa2x2` / `Ssaa4x4` / high-iteration / GPU-resident sessions stay in VRAM until a hard precision or capability gate forces CPU (e.g., non-perturbation formulas in `[1e-13, 3e-12)` or user formulas from the formula compiler plan).

### Cooperative heterogeneous tile work-stealing (heavy settled and export frames)

For compute-bound multi-tile workloads — **4K `Ssaa4x4` settled passes at `50k+` iterations**, **deep full-frame resets**, and **[offline export](complete/offline-rendering-and-export.md) at 8K/16K tiled export** — `HybridScheduler` partitions the frame into a **shared atomic work-stealing tile queue**:

- **GPU** pulls large batches (`256×256` or `512×512` tiles) to saturate all compute units.
- **Spare CPU `WorkerPool` cores** pull `64×64` tiles in 4-wide `f64` SIMD perturbation+BLA and stream finished `FractalSample` tiles into the target buffer — **automatically yielding whenever `OrbitWorker` needs CPU threads** to build or extend a `BigFixed` reference orbit.
- Adapts with zero manual tuning to any hardware balance: a discrete RTX may take ~95% / CPU ~5%, while an Apple Silicon / iGPU laptop in `df64` mode combines GPU + 12–16 CPU SIMD cores for **~1.4×–1.8×** higher throughput than either alone.

```mermaid
flowchart LR
    subgraph CPU["CPU (xaos-core, pure std)"]
        Sess["SessionController + Viewport (BigFixed)"]
        DP["1D DP AxisPlan + Symmetry (< 0.05 ms)"]
        OW["OrbitWorker (BigFixed ReferenceOrbit)"]
        Pool["WorkerPool (Parallel BLA + Spare 64x64 Tile Stealers)"]
    end

    Sched["HybridScheduler (Calibrated Router + Shared Tile Queue)"]

    subgraph GPU["GPU (wgpu / WGSL)"]
        VRAM["VRAM curr/prev FractalSample + Aux"]
        Kernels["f32 / df64 / f32-Perturb / FloatExp32-Perturb"]
        Post["Palette LUT + Linear-RGB AA + Filters"]
        Tex["egui_wgpu Display Texture (zero-copy)"]
        Meta["64B Async Readback (Exhaustion + 12x12 Autopilot)"]
    end

    Sess --> DP
    Sess --> OW
    OW --> Pool
    DP -->|"~48 KB AxisPlan + dirty lists"| Sched
    Pool -->|"ReferenceOrbit + GpuBlaTable (on change)"| Sched
    Sched -->|"VRAM gather + dirty dispatch"| VRAM
    VRAM --> Kernels
    Kernels --> Post
    Post --> Tex
    Kernels -.->|"64B deepest candidate"| Meta
    Meta -.->|"seeds next orbit"| OW
    Sched -.->|"spare cores pull 64x64 tiles"| Pool
```

## WGSL numerical and SIMT kernel design

### `df64` double-float emulation (`df64.wgsl`)

Represents a ~48–49-bit floating-point value as `vec2<f32>(hi, lo)` using Dekker–Knuth error-free transformations with hardware `fma()`:

- `quick_two_sum(a, b)`, `two_sum(a, b)`, `two_prod_fma(a, b) = vec2(a * b, fma(a, b, -(a * b)))`
- `df_add`, `df_sub`, `df_mul`, `df_sqr` (with explicit contraction barriers / non-reassociating helper structure so shader compilers preserve `hi`/`lo` rounding splits)

### `FloatExp32` extended exponent (`floatexp.wgsl`)

```wgsl
struct FloatExp {
    m: f32,     // normalized in [0.5, 1.0) or 0.0
    exp2: i32,  // base-2 exponent (range ~ 10^(+-6.46e8))
}
```

- `fe_normalize`, `fe_add`, `fe_sub`, `fe_mul`, `fe_mul_f32`, `fe_to_f32`
- **Dynamic promotion:** Starts deep pixels (`pixel_step < 1e-17`) in `FloatExp32` perturbation+BLA; promotes each individual lane into fast unscaled `f32` as soon as $\lvert \delta z_n \rvert \ge 10^{-15}$ (`GPU_UNSCALE_MAG_THRESHOLD`), and hands back to `FloatExp32` if a Zhuoran rebase drops $\lvert \delta z_n \rvert < 10^{-18}$ (`GPU_RESCALE_HANDBACK_THRESHOLD`, 3-decade hysteresis).
- Also supports **deep-Julia homogeneous analytic DE** without exponent underflow!

### Compact `GpuBlaNode` and SIMT divergence adaptations

- **`GpuBlaNode` (40 bytes conformal):** `a_re, a_im, b_re, b_im, c_re, c_im, r_z_sq, r_z, r_c, _pad` as `f32` (or `FloatExp` radius scale for extreme depths).
- **`GpuRealBlaNode` (48 bytes non-conformal):** `a00..a11, b00..b11, r_z_sq, r_z, r_c, _pad` for `Mbar` and `BurningShip`.
- **Why `btrace` and periodicity are omitted on GPU:** Frontier FIFO queues and diverging cycle-detection branches hurt SIMT warp occupancy more than evaluating 8×8 spatially coherent tiles in lockstep.
- **Dirty-line dispatch:** Compact `dirty_rows` and `dirty_cols` index lists drive exact GPU workgroups so DP reuse translates straight into skipped GPU compute.
- **Sequential filter mappings:** `ThreeD` occlusion runs 1-thread-per-column using a `var<workgroup>` 16×16 shared-memory tile transpose; `Stereogram` union-find runs 1-thread-per-row.

## Proposed crate and module layout

- **`crates/xaos-core` (pure `std`, zero `wgpu` deps):**
  - Parallelize `BlaTable` / `RealBlaTable` level-0 leaf construction on `WorkerPool`.
  - Expose `#[repr(C)]` pod views of `FractalSample`, `AxisPlan` dirty/mirror lists, and compact orbit/BLA slices for zero-copy upload.
- **`crates/xaos-gpu/` (optional workspace crate behind `gpu-compute` feature on `xaos-desktop`):**
  - `src/context.rs` — Shares `eframe::egui_wgpu::RenderState` (`Device`, `Queue`), supports headless `wgpu` adapter creation for tests and offline export, and detects UMA / Apple Silicon.
  - `src/buffers.rs` — Double-buffered VRAM `FractalSample` + opt-in `SampleAux`, orbit/BLA storage buffers, palette LUT buffer, and async 64-byte readback ring buffer.
  - `src/scheduler.rs` — `HybridScheduler` runtime calibration, residency hysteresis, `[1e-13, 3e-12)` CPU `f64` router, and shared atomic work-stealing tile queue.
  - `src/shaders/` — `df64.wgsl`, `floatexp.wgsl`, `dp_transfer.wgsl`, `eval_mandel.wgsl`, `eval_formulas.wgsl`, `eval_perturb.wgsl`, `resolve_palette.wgsl`, `filters.wgsl`, `autopilot_reduce.wgsl`.
- **User Controls & CLI:**
  - `RenderBackendMode` enum: `Auto` (default), `GpuPreferred`, `CpuOnly` — exposed in Preferences, Calculation Inspector tab, `--backend auto|gpu|cpu`, and `--speedtest --gpu`.

## Phased implementation roadmap and effort estimates

| Phase | Effort | Deliverables |
| --- | --- | --- |
| **Phase 1 — Prototype** | **~1–2 days** (~600 LOC) | Shared `egui_wgpu` context, `df64.wgsl`, full-frame `f32` + `df64` `Mandel`/Multibrots → VRAM `FractalSample` → palette LUT resolve straight into `egui` texture + `--backend` & `--speedtest --gpu`. |
| **Phase 2 — Deep-Zoom Co-Processing** | **~3–5 days** (~1,600 LOC) | Parallel CPU `BlaTable` build, GPU `f32` + `FloatExp32` Perturbation + BLA (`1e-250`+), VRAM DP reuse from CPU `AxisPlan`, async 64-byte exhaustion / 4,096-point candidate feedback to `OrbitWorker`, and GPU $12 \times 12$ Autopilot reduction. |
| **Phase 3 — Adaptive `HybridScheduler`** | **~2–4 days** (~1,000 LOC) | Startup micro-calibration, residency hysteresis, automatic `[1e-13, 3e-12)` non-perturbation CPU `f64` handoff, and cooperative CPU+GPU atomic tile work-stealing (with `OrbitWorker` priority preemption). |
| **Phase 4 — Full Parity & Integration** | **~1.5–2 weeks** (~3,000 LOC) | All 32 formulas, 7 planes, `SampleAux`/analytic DE (including `FloatExp32` deep-Julia DE), 13×11×14 coloring, all 9 GPU filters, 8K/16K hybrid tiled [export](complete/offline-rendering-and-export.md), and [browser](browser-platform.md) WebGPU shader reuse. |

## Testing, parity and verification

- **Numerical unit tests (headless `wgpu`):** Verify `df64` retains $\ge 48$ mantissa bits on Metal/Vulkan/DX12 (no fast-math contraction bugs) and `FloatExp32` stays finite/accurate at `1e-250` with clean promotion at `1e-15`.
- **Cross-backend sample parity:** Compare CPU vs. GPU vs. Hybrid split-tile renders at:
  - `span = 2.5` (`f32`)
  - `span = 1e-10` (`df64`)
  - `span = 1e-12` non-perturbation (`HybridScheduler` → CPU `f64` handoff)
  - `span = 1e-40` (`f32` perturbation + BLA, including `BurningShip` `RealBlaTable`)
  - `span = 1e-220` (`FloatExp32` perturbation + BLA + deep-Julia DE)
- **Graceful fallback & feature gates:** Confirm `xaos-core` stays pure `std`, `cargo check -p xaos-desktop --no-default-features` pulls zero `wgpu` crates, and missing/software GPU adapters fall back cleanly to `CpuOnly`.
- **Benchmarks:** Extend `--speedtest --gpu` to compare `CPU`, `GPU`, and `Hybrid` side-by-side at 800×600, 4K (`3840×2160`), 4K `Ssaa4x4`, and `1e-180` deep zoom.
