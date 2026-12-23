# Architecture and Development

This document covers the `xaos-rs` workspace boundaries, full code layout, core data structures and memory layouts, threading and concurrency protocols, implementation optimizations, scripting and UI extension architecture, Cargo features, testing, benchmarking, and offline tooling.

- For launching, shortcuts, CLI flags, scenes, and scripts, see [usage.md](usage.md) and the [README](../README.md).
- For mathematical definitions and external references for all 32 formulas and 7 planes, see [formulas.md](formulas.md).
- For the mathematical principles, recurrences, complexity analyses, and theoretical references behind each algorithm, see [algorithms.md](algorithms.md).
- For roadmap items and historical phase specs, see [plans/README.md](plans/README.md).

## Table of Contents

1. [Workspace Boundaries & Architectural Invariants](#1-workspace-boundaries--architectural-invariants)
2. [Code Layout & Module Map](#2-code-layout--module-map)
3. [Core Data Structures & Memory Layouts](#3-core-data-structures--memory-layouts)
4. [Concurrency, Threading & Rendering Lifecycle](#4-concurrency-threading--rendering-lifecycle)
5. [Implementation & Performance Optimizations](#5-implementation--performance-optimizations)
6. [Scripting Runtime & Studio UI Architecture](#6-scripting-runtime--studio-ui-architecture)
7. [Operational Limits, Cargo Features, Testing & Tooling](#7-operational-limits-cargo-features-testing--tooling)
8. [Roadmap & Acknowledgments](#8-roadmap--acknowledgments)

---

## 1. Workspace Boundaries & Architectural Invariants

The repository is a three-crate Rust workspace. All rendering and image processing run on the CPU; `eframe`/`egui` displays the completed RGBA texture and Studio UI through `wgpu` on desktop and WebGL2 in the initial browser frontend.

| Crate | Owns | Dependencies |
| --- | --- | --- |
| `xaos-core` | Fractal evaluation (32 formulas, 7 planes), DP zoom reuse, boundary tracing, arbitrary-precision math, perturbation/BLA, palettes, sample/image filters, session/navigation/autopilot state, JSON scene I/O, declarative overlays, and runtime-independent scripting abstractions. | Rust `std` only on native targets; target-specific `web-time` on WASM. |
| `xaos-desktop` | The `xaos-rs` executable, CLI parser, headless benchmarks, JavaScript evaluation, image and animation export, `eframe`/`egui` Studio shell, background render thread, command/inspector/overlay/drop registries, clipboard, Fluent i18n, bundled assets, and embedded Boa JS runtime. | `xaos-core` plus optional `eframe`/`egui`, `muda`, `rfd`, `arboard`, `fluent-bundle`/`unic-langid`/`sys-locale`, and `boa_engine`. See [export features](#cargo-features) for the optional encoders and CPU compositor. |
| `xaos-web` | Browser entry point, Trunk packaging, and the shared studio with cooperative single-threaded rendering. | `xaos-core`, `xaos-desktop` with only `gui`, `eframe`/WebGL2, and `wasm-bindgen`/`web-sys`. |

Four architectural invariants govern the codebase:

1. **Continuous sample caching over RGB framebuffers.** `ZoomEngine` caches double-buffered `FractalSample` values (plus opt-in Structure-of-Arrays `SampleAux` planes) rather than packed RGB pixels. Palette edits, color cycling, smooth-mode toggles, and image-stage filters resolve from cached samples without re-running fractal iterations.
2. **Immutable snapshot message passing across threads.** `XaosApp` owns `SessionController` on the UI thread; on desktop, the dedicated `RenderWorker` thread exclusively owns `ZoomEngine` and `FilterPipeline`. The UI submits immutable `RenderRequest` snapshots and receives `CompletedFrame` buffers without sharing mutable engine state. The browser uses the same snapshots and buffers with a single-threaded renderer advanced once per UI frame.
3. **Confined `unsafe` boundaries.** The core's unsafe thread-pool operations reside in [`crates/xaos-core/src/zoom/worker_pool.rs`](../crates/xaos-core/src/zoom/worker_pool.rs), behind checked slice/index validation and scoped lifetime guards. The browser serial executor is safe Rust. Native GUI platform code has a separate, documented macOS icon FFI call.
4. **Non-blocking interactive loop.** Interactive zoom/pan frames operate under a `20 ms` deadline, heavy `BigFixed` reference-orbit builds run asynchronously on a dedicated `OrbitWorker` thread, and incomplete or downsampled frames automatically schedule settled continuation passes without further user input. Browser evaluation uses a cooperative `12 ms` budget with resumable reset rows; reference-orbit setup, individual rows, filters, and uploads can exceed that budget.

---

## 2. Code Layout & Module Map

### `crates/xaos-core/src/`

#### Root, Precision, Coordinates & Boundary Tracing

| Path | Responsibility |
| --- | --- |
| [lib.rs](../crates/xaos-core/src/lib.rs) | Pure-`std` library root exporting core engine modules. |
| [bigfixed.rs](../crates/xaos-core/src/bigfixed.rs) | Sign-magnitude arbitrary-precision fixed-point type (`BigFixed`), zero-allocation arithmetic, symmetric squaring, IEEE-754 conversion, base-$10^9$ decimal I/O. |
| [viewport.rs](../crates/xaos-core/src/viewport.rs) | `ComplexRect`, `Viewport`, `ZoomKinematics`, precision-preserving relative zoom/pan/auto-zoom, and target parsing. |
| [btrace.rs](../crates/xaos-core/src/btrace.rs) | Parallel horizontal-stripe queue-based boundary tracing (`render_boundary_trace_parallel`, `trace_stripe`) with real-axis seeding and shallow-band guard. |

#### `fractal/` — Formulas, Planes, Perturbation & BLA

| Path | Responsibility |
| --- | --- |
| [fractal/mod.rs](../crates/xaos-core/src/fractal/mod.rs) | `FractalSpec`, 32-formula metadata catalog, `FormulaEvaluator` static dispatch, `PixelEvaluator`, `FractalSample`, `SampleAux`, and `AuxSample`. |
| [fractal/standard.rs](../crates/xaos-core/src/fractal/standard.rs) | Fast-path `MandelbrotEvaluator` with analytical cardioid/bulb checks, 8×-unrolled rollback, adaptive periodicity, and 4-wide lockstep batching. |
| [fractal/plane.rs](../crates/xaos-core/src/fractal/plane.rs) | 7 conformal `PlaneTransform` mappings using Smith's overflow-safe complex reciprocal and pole classification. |
| [fractal/symmetry.rs](../crates/xaos-core/src/fractal/symmetry.rs) | `SymmetrySpec::for_spec` declaring exact reflection axes and point symmetry across all 32 formulas, 7 planes, `z0_offset`, and Julia seeds. |
| [fractal/orbit.rs](../crates/xaos-core/src/fractal/orbit.rs) | `ReferenceOrbit`, live `BigFixed` endpoint for in-place extension, Julia `z_minus_z0` arrays, `BigFixedComplexScratch`, and `ComplexOps`. |
| [fractal/perturbation.rs](../crates/xaos-core/src/fractal/perturbation.rs) | `PerturbationEvaluator` for 8 formulas (Parameter & Julia), Zhuoran rebasing, bidirectional rescaling, 4-wide SIMD bitmask loop, analytic DE, and `ExhaustionTracker`. |
| [fractal/bla.rs](../crates/xaos-core/src/fractal/bla.rs) | Conformal `BlaTable` ($\mathbb{C}$) and non-conformal `RealBlaTable` ($\mathbb{R}^{2\times 2}$) flat level-indexed binary trees and query logic. |
| [fractal/orbit_trace.rs](../crates/xaos-core/src/fractal/orbit_trace.rs) | Interactive single-point orbit tracer backing the live orbit overlay. |
| [fractal/julia_preview.rs](../crates/xaos-core/src/fractal/julia_preview.rs) | `JuliaPreviewRenderer` generating live Julia-set thumbnails (with `origin_point` symmetry reuse). |
| [fractal/tests.rs](../crates/xaos-core/src/fractal/tests.rs) | Unit and parity tests (scalar vs 4-wide SIMD, deep-zoom `BigFixed` reference comparisons, BLA validity, symmetry). |

#### `fractal/kernels/` — Formula Kernel Families

| Path | Responsibility |
| --- | --- |
| [kernels/mod.rs](../crates/xaos-core/src/fractal/kernels/mod.rs) | Generic scalar and 4-wide lockstep runners monomorphized over `#[inline(always)]` kernel functions. |
| [kernels/multibrot.rs](../crates/xaos-core/src/fractal/kernels/multibrot.rs) | `Mandel3`, `Mandel4`, `Mandel5`, `Mandel6`, `Mandel9`, `Mbar`, `BurningShip`. |
| [kernels/classic.rs](../crates/xaos-core/src/fractal/kernels/classic.rs) | `Mlambda`, `Trice`, `Manowar`, `Spider`, `Phoenix`, `Octo`, `Beryl`, `Catseye`, `Magnet`, `Magnet2`. |
| [kernels/barnsley.rs](../crates/xaos-core/src/fractal/kernels/barnsley.rs) | `Barnsley`, `Barnsley2`, `Barnsley3`, `Symbarn`. |
| [kernels/newton.rs](../crates/xaos-core/src/fractal/kernels/newton.rs) | Convergent root finders `Newton`, `Newton4`. |
| [kernels/geometric.rs](../crates/xaos-core/src/fractal/kernels/geometric.rs) | Geometric / IFS trap formulas `Sier`, `Goldsier`, `Carpet`, `Carpet4`, `Koch`, `Hornflake`, `Circle7`, `Clock`. |
| [kernels/auxiliary.rs](../crates/xaos-core/src/fractal/kernels/auxiliary.rs) | Separate aux-emitting kernels and analytic DE evaluators for all 32 formulas. |

#### `zoom/` — Dynamic-Programming Engine, Scheduling & Workers

| Path | Responsibility |
| --- | --- |
| [zoom/mod.rs](../crates/xaos-core/src/zoom/mod.rs) | `ZoomEngine` orchestrating full-reset fast paths, DP planning, copy, interleaved calculation, refinement, orbit recovery, `resolve_pixels`, and adaptive `guess_range`. |
| [zoom/dp.rs](../crates/xaos-core/src/zoom/dp.rs) | 8-byte `DpNode` ring pool, 3-phase sliding-window DP (`plan_axis_approximation`), fresh-coordinate interpolation, and generalized symmetry pairing. |
| [zoom/scheduler.rs](../crates/xaos-core/src/zoom/scheduler.rs) | Binary-subdivision interleaved pass scheduler (`calculate_interleaved`, `calculate_interleaved_aux`), border-first zoom-out seeding, row tiling, and deadline checks. |
| [zoom/rows.rs](../crates/xaos-core/src/zoom/rows.rs) | Row evaluation, 7-neighbor solid guessing, neighbor-gated periodicity, `RowBatch` dual stack queue, and horizontal tiling. |
| [zoom/cols.rs](../crates/xaos-core/src/zoom/cols.rs) | Striped vertical column evaluation into private column-major band buffers, `ColBatch` dual stack queue, and main-thread scatter. |
| [zoom/transfer.rs](../crates/xaos-core/src/zoom/transfer.rs) | Dirty-gap-bridging `CopySpan` builder, parallel sample/aux copy (with DE rescaling), and nearest-neighbor gap fill. |
| [zoom/refine.rs](../crates/xaos-core/src/zoom/refine.rs) | Time-sliced interior refinement (1-row serial / 32-row parallel slices) on iteration increases and exterior clamping on decreases. |
| [zoom/keyframe.rs](../crates/xaos-core/src/zoom/keyframe.rs) | Memory-bounded FIFO `KeyframeCache` for rapid zoom-out restoration. |
| [zoom/orbit_worker.rs](../crates/xaos-core/src/zoom/orbit_worker.rs) | Native `OrbitWorker` thread and deferred same-thread browser jobs (`Compute`, `ComputeBest`, `Extend`), plus coarse-to-fine reference orbit search. |
| [zoom/cooperative.rs](../crates/xaos-core/src/zoom/cooperative.rs) | Deadline-driven initial/reset passes that resume exact sample rows across browser frames. |
| [zoom/serial_pool.rs](../crates/xaos-core/src/zoom/serial_pool.rs) | Safe serial implementation of the calculation-pool API on WASM. |
| [time.rs](../crates/xaos-core/src/time.rs) | Native `std::time::Instant` and browser `web_time::Instant` behind the same interface. |
| [zoom/worker_pool.rs](../crates/xaos-core/src/zoom/worker_pool.rs) | Pure-`std` persistent work-stealing `WorkerPool` and the core's scoped `unsafe` soundness boundary. |
| [zoom/tests.rs](../crates/xaos-core/src/zoom/tests.rs) | DP reuse, symmetry, btrace, solid guessing, refinement, keyframe, and worker-pool tests. |

#### `palette/` — Coloring, Perceptual Spaces & LUTs

| Path | Responsibility |
| --- | --- |
| [palette/mod.rs](../crates/xaos-core/src/palette/mod.rs) | `TrueColor` (`0x00RRGGBB`), `ColoringSpec`, `OutColorMode` (13 modes), `InColorMode` (11 modes), `TrueColorMode` (14 modes). |
| [palette/lut.rs](../crates/xaos-core/src/palette/lut.rs) | `TrueColorPalette`, 64-bit Lemire `fast_mod_cycle`, `exterior_raw`, `PaletteSpec`, and $O(N + S)$ gradient stop builder. |
| [palette/transfer.rs](../crates/xaos-core/src/palette/transfer.rs) | Sample-to-RGB transfer functions across exterior, interior, distance-estimation shading, and truecolor modes. |
| [palette/generate.rs](../crates/xaos-core/src/palette/generate.rs) | Seeded procedural generators: legacy `XaosLcg` (`Xaos0`/`Xaos1`/`Xaos2`) and `SplitMix64` `OklchHarmonic`. |
| [palette/io.rs](../crates/xaos-core/src/palette/io.rs) | `.pal` / `.toml` palette parsing and serialization (preserving line 0 interior color on 31-stop XaoS `.pal` files). |
| [palette/oklab.rs](../crates/xaos-core/src/palette/oklab.rs) | Pure-`std` sRGB ↔ linear RGB (cached `OnceLock<[f32; 256]>` LUT) ↔ Oklab ↔ Oklch conversions and shortest-arc hue blending. |

#### `filters/` — Two-Stage Sample & Image Effects

| Path | Responsibility |
| --- | --- |
| [filters/mod.rs](../crates/xaos-core/src/filters/mod.rs) | `FilterPipeline`, `FilterConfig`, `SampleBufferView`, bidirectional `CoordMapping`, and float/dimension sanitization. |
| [filters/antialias.rs](../crates/xaos-core/src/filters/antialias.rs) | `Adaptive` quincunx edge detection and `Ssaa2x2` / `Ssaa4x4` linear-RGB resolve settings. |
| [filters/dynamic_res.rs](../crates/xaos-core/src/filters/dynamic_res.rs) | EMA hysteresis divisor controller (`1`/`2`/`4`) and parallel bilinear upscaler with precomputed X weights. |
| [filters/edge.rs](../crates/xaos-core/src/filters/edge.rs) | Sample-stage `Xaos1`, `Xaos2`, and `Sobel`/Scharr edge detection filters. |
| [filters/emboss.rs](../crates/xaos-core/src/filters/emboss.rs) | Sample-stage directional log-potential emboss shading. |
| [filters/motion_blur.rs](../crates/xaos-core/src/filters/motion_blur.rs) | Image-stage single-pass fused linear-RGB exponential accumulation buffer. |
| [filters/rotate.rs](../crates/xaos-core/src/filters/rotate.rs) | `ExactAnalytic` viewport rotation plus `FastBilinear` / Catmull-Rom `FastBicubic` overscanned square resampling. |
| [filters/starfield.rs](../crates/xaos-core/src/filters/starfield.rs) | Deterministic LCG starfield synthesis from wrapped exterior iteration counts. |
| [filters/stereogram.rs](../crates/xaos-core/src/filters/stereogram.rs) | SIRDS union-find constraint synthesis running in place right-to-left. |
| [filters/threed.rs](../crates/xaos-core/src/filters/threed.rs) | Heightfield column occlusion + Blinn-Phong shading written via 16×16 cache-tiled transpose. |

#### `nav/`, `overlay/`, `scene/`, `scripting/`

| Path | Responsibility |
| --- | --- |
| [nav/mod.rs](../crates/xaos-core/src/nav/mod.rs) | Navigation module exports. |
| [nav/session.rs](../crates/xaos-core/src/nav/session.rs) | `SessionController`, `SessionState`, `SessionDirtyFlags`, `CalculationSettings`, `PaletteSettings`, `NavigationSettings`, `TickResult`, and adaptive iteration scaling. |
| [nav/autopilot.rs](../crates/xaos-core/src/nav/autopilot.rs) | Sample-space $12\times 12$ tile Shannon-entropy + boundary-density autopilot state machine. |
| [nav/history.rs](../crates/xaos-core/src/nav/history.rs) | `Arc`-backed `HistoryStack` with gesture coalescing (up to 256 snapshots). |
| [nav/position_url.rs](../crates/xaos-core/src/nav/position_url.rs) | Shareable URL encoding/decoding of fractal state and precision coordinates. |
| [nav/config.rs](../crates/xaos-core/src/nav/config.rs) | `UserConfig` TOML-subset persistence with atomic saves and invalid-file backups, plus `Bookmark` storage. |
| [overlay/mod.rs](../crates/xaos-core/src/overlay/mod.rs) | Declarative `OverlayScene`, `OverlayPoint`, `GridOverlay` (`BigFixed` ticks), `ToastQueue`, `StatusTelemetry`, orbit/Julia/subtitle/vector primitives. |
| [overlay/cpu_render.rs](../crates/xaos-core/src/overlay/cpu_render.rs) | Pure-`std` Liang-Barsky clipper and Xiaolin Wu anti-aliased line rasterizer for headless/export overlays. |
| [scene/mod.rs](../crates/xaos-core/src/scene/mod.rs) | Versioned `.xaos.json` `SceneFile` schema with decimal-string `BigFixed` coordinates. |
| [scene/json.rs](../crates/xaos-core/src/scene/json.rs) | Zero-dependency recursive-descent JSON parser and serializer (`MAX_JSON_DEPTH = 128`). |
| [scripting/mod.rs](../crates/xaos-core/src/scripting/mod.rs) | Core scripting module exports. |
| [scripting/clock.rs](../crates/xaos-core/src/scripting/clock.rs) | Deterministic `VirtualClock`, `MorphTrack` arena, `WaitHandle`, and zoom-compensated interpolation. |
| [scripting/host.rs](../crates/xaos-core/src/scripting/host.rs) | `ScriptHost` trait, `ViewSnapshot` and `SessionScriptHost`. |
| [scripting/recorder.rs](../crates/xaos-core/src/scripting/recorder.rs) | Interactive session recorder emitting replayable `.js` scripts. |

### `crates/xaos-desktop/src/`

#### Entry, Commands & Bundled Assets

| Path | Responsibility |
| --- | --- |
| [main.rs](../crates/xaos-desktop/src/main.rs) | Binary entry point, CLI parsing, headless `--speedtest` / `eval`, and GUI launch. |
| [lib.rs](../crates/xaos-desktop/src/lib.rs) | Desktop library root re-exporting modules for tests and tooling. |
| [commands.rs](../crates/xaos-desktop/src/commands.rs) | `Command`, `CommandSpec`, shortcut metadata, platform-specific command registries and dispatch. |
| [bundled_assets.rs](../crates/xaos-desktop/src/bundled_assets.rs) | Compile-time embedded catalog of bundled example scenes and JavaScript tutorials. |

#### Offline rendering and export

| Path | Responsibility |
| --- | --- |
| [export/mod.rs](../crates/xaos-desktop/src/export/mod.rs) | Image options, validation, progress, cancellation and output format selection. |
| [export/cli.rs](../crates/xaos-desktop/src/export/cli.rs) | Parses `render-image` and `render-anim` with the `cli` feature before the GUI starts. |
| [export/tiled.rs](../crates/xaos-desktop/src/export/tiled.rs) | Precision selection, shared reference orbit, halo tiles, filter-specific strips and scanline bands. |
| [export/png_io.rs](../crates/xaos-desktop/src/export/png_io.rs) | Streams PNGs, encodes scene metadata and reads it back without decoding pixels. |
| [export/overlay.rs](../crates/xaos-desktop/src/export/overlay.rs) | Composites text, grids, vectors and screen blanking on the CPU. |
| [export/anim.rs](../crates/xaos-desktop/src/export/anim.rs) | Virtual time, temporal effects, frame reuse, checkpoint validation and replay on resume. |
| [export/video.rs](../crates/xaos-desktop/src/export/video.rs) | Pipes RGBA frames to ffmpeg and checks encoder completion. |
| [Integration tests](../crates/xaos-desktop/tests/export.rs) | Checks metadata, seams, overlays, timing, cancellation and deterministic resume. |

#### Studio Shell (`gui/`) & Inspector (`gui/inspector/`)

| Path | Responsibility |
| --- | --- |
| [gui/mod.rs](../crates/xaos-desktop/src/gui/mod.rs) | GUI module root and `eframe` runner startup. |
| [gui/app.rs](../crates/xaos-desktop/src/gui/app.rs) | `XaosApp` owning `SessionController`, `RenderWorker`, texture uploads, input handling, and `maybe_submit_render`. |
| [gui/render_thread.rs](../crates/xaos-desktop/src/gui/render_thread.rs) | Shared `RenderState` pipeline, `RenderRequest`, `CompletedFrame`, RGBA packing, and target-selected `RenderWorker`. |
| [gui/render_native.rs](../crates/xaos-desktop/src/gui/render_native.rs) | Native render thread, coalescing mailbox, cancellation, refinement pacing, and buffer recycling. |
| [gui/render_browser.rs](../crates/xaos-desktop/src/gui/render_browser.rs) | Browser animation-frame scheduling with serial cooperative passes and automatic refinement. |
| [gui/registry.rs](../crates/xaos-desktop/src/gui/registry.rs) | `InspectorRegistry` (8 `InspectorTab`s), `OverlayRegistry` (`CanvasOverlay`), and `DropRegistry` (`DropHandler`). |
| [gui/tools.rs](../crates/xaos-desktop/src/gui/tools.rs) | Interactive canvas pointer tools (zoom, pan, box zoom, Julia seed pick, orbit pick). |
| [gui/hud.rs](../crates/xaos-desktop/src/gui/hud.rs) | Non-destructive telemetry HUD, command palette (`Cmd/Ctrl+K`), and floating chrome. |
| [gui/overlays.rs](../crates/xaos-desktop/src/gui/overlays.rs) | GPU `egui` painter backend for `OverlayScene` (grid, vectors, orbit, Julia preview, subtitles, toasts). |
| [gui/menus.rs](../crates/xaos-desktop/src/gui/menus.rs) | Native macOS menus and the egui menu bar on other platforms, built from the command registry. |
| [gui/js_console.rs](../crates/xaos-desktop/src/gui/js_console.rs) | Interactive JavaScript REPL console backed by an isolated Boa context. |
| [gui/prefs_dialog.rs](../crates/xaos-desktop/src/gui/prefs_dialog.rs) | Preferences modal for `UserConfig` settings (theme, locale, performance limits). |
| [gui/scene_drop.rs](../crates/xaos-desktop/src/gui/scene_drop.rs) | Restores JSON scenes and, with the `export` feature, scenes embedded in PNGs. |
| [gui/speedtest.rs](../crates/xaos-desktop/src/gui/speedtest.rs) | Built-in 5-workload `--speedtest` benchmark runner. |
| [gui/theme.rs](../crates/xaos-desktop/src/gui/theme.rs) | Studio UI color tokens, spacing, and typography styling. |
| [gui/platform.rs](../crates/xaos-desktop/src/gui/platform.rs) | OS-specific helpers (file dialogs, clipboard glue, menu/shortcut conventions). |
| [gui/inspector/mod.rs](../crates/xaos-desktop/src/gui/inspector/mod.rs) | Inspector panel host registering all built-in sections across the 8 tabs. |
| [gui/inspector/view_section.rs](../crates/xaos-desktop/src/gui/inspector/view_section.rs) | Coordinates, span, zoom, rotation, and viewport controls. |
| [gui/inspector/formula_section.rs](../crates/xaos-desktop/src/gui/inspector/formula_section.rs) | Formula selector, Parameter/Julia mode, plane transform, and `z0_offset`. |
| [gui/inspector/calc_section.rs](../crates/xaos-desktop/src/gui/inspector/calc_section.rs) | Iteration limits, perturbation/periodicity toggles, solid guess, dynamic res, AA. |
| [gui/inspector/color_editor.rs](../crates/xaos-desktop/src/gui/inspector/color_editor.rs) | Palette presets, procedural generators, gradient stop editor, cycling, `.pal`/`.toml` I/O, coloring modes. |
| [gui/inspector/effects_stack.rs](../crates/xaos-desktop/src/gui/inspector/effects_stack.rs) | Edge, emboss, 3D heightfield, starfield, stereogram, and motion-blur effect controls. |
| [gui/inspector/history_section.rs](../crates/xaos-desktop/src/gui/inspector/history_section.rs) | Undo/redo history list in the Position tab. |
| [gui/inspector/bookmarks_section.rs](../crates/xaos-desktop/src/gui/inspector/bookmarks_section.rs) | Saved-location thumbnail gallery, bookmark persistence, and position URL sharing. |
| [gui/inspector/scene_gallery.rs](../crates/xaos-desktop/src/gui/inspector/scene_gallery.rs) | Shared borderless cards and background thumbnail cache for Examples and Bookmarks. |
| [gui/inspector/examples_section.rs](../crates/xaos-desktop/src/gui/inspector/examples_section.rs) | Searchable scene gallery with cached thumbnails rendered on demand by a background `RenderWorker`. |
| [gui/inspector/export_section.rs](../crates/xaos-desktop/src/gui/inspector/export_section.rs) | JavaScript session recorder, script controls, and background offline image/animation export settings. |
| [gui/inspector/export_crop.rs](../crates/xaos-desktop/src/gui/inspector/export_crop.rs) | Previews export framing on the studio canvas. |

#### Scripting & Localization

| Path | Responsibility |
| --- | --- |
| [scripting/mod.rs](../crates/xaos-desktop/src/scripting/mod.rs) | Scripting feature gate and exports. |
| [scripting/boa_runtime.rs](../crates/xaos-desktop/src/scripting/boa_runtime.rs) | Embedded `boa_engine` ES2023+ runtime, sandbox limits, isolated REPL context, Promise bridge, dry-run duration estimator, and deterministic `seek`. |
| [i18n/mod.rs](../crates/xaos-desktop/src/i18n/mod.rs) | Fluent bundle loader, system locale detection, `en-US` fallback chain, and no-op stub when `i18n` feature is disabled. |

### `crates/xaos-web/`

| Path | Responsibility |
| --- | --- |
| [src/lib.rs](../crates/xaos-web/src/lib.rs) | Mounts the shared `XaosApp` on the WebGL2 canvas with dynamic resolution enabled. |
| [index.html](../crates/xaos-web/index.html) | Hosts the canvas and loading message. |
| [Trunk.toml](../crates/xaos-web/Trunk.toml) | Sets the build output and local server address. |
| [.cargo/config.toml](../crates/xaos-web/.cargo/config.toml) | Enables WASM SIMD when building from the web crate. |

### Assets, Locales, Tooling & Declarations

| Path | Contents |
| --- | --- |
| [crates/xaos-desktop/assets/examples/](../crates/xaos-desktop/assets/examples) | 159 bundled `.xaos.json` example scenes converted from XaoS. |
| [crates/xaos-desktop/assets/tutorials/](../crates/xaos-desktop/assets/tutorials) | 29 bundled `.js` interactive tutorials converted from XaoS `.xaf` files. |
| [crates/xaos-desktop/locales/](../crates/xaos-desktop/locales) | 29 Fluent translation directories (`main.ftl`). |
| [tools/convert_xaos_assets.py](../tools/convert_xaos_assets.py) | Offline importer converting upstream `XaoS/` `.xpf`/`.xaf` files to `.xaos.json` and `.js`. |
| [tools/import_xaos_i18n.py](../tools/import_xaos_i18n.py) | Offline importer converting upstream Qt `.ts` translations to Fluent `.ftl` bundles. |
| [types/xaos.d.ts](../types/xaos.d.ts) | TypeScript type declarations documenting the embedded `xaos.*` JavaScript API. |

---

## 3. Core Data Structures & Memory Layouts

### `FractalSample` & Double-Buffered Sample Grids

Each pixel in `ZoomEngine` is stored as an 8-byte `#[repr(C)]` value rather than a packed RGB pixel:

```rust
#[repr(C)]
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct FractalSample {
    pub iter: u32,        // INTERIOR = u32::MAX
    pub smooth_frac: f32, // normalized fractional escape in [0.0, 0.999999]
}
```

Separating integer `iter` from `smooth_frac` preserves full mantissa precision at high iteration counts where a single `f32` would collapse. `ZoomEngine` maintains `curr_samples` and `prev_samples` `Vec<FractalSample>` buffers and swaps them each frame in $O(1)$ without reallocating.

### Opt-In SoA `SampleAux`

Coloring modes requiring final orbit coordinates or distance estimation opt into `SampleAux`, stored as separate contiguous Structure-of-Arrays (SoA) planes:

- `z_re: Vec<f32>`, `z_im: Vec<f32>`, `c_re: Vec<f32>`, `c_im: Vec<f32>`
- Optional `dist_est: Vec<f32>` (only allocated when distance estimation coloring or `de_shading` is enabled)

When the active `ColoringSpec` needs only `FractalSample`, `curr_aux` and `prev_aux` remain empty (0 bytes allocated). During parallel row evaluation, disjoint `AuxRowMut` slice views borrow one row across each active plane without aliasing.

### DP Node Pool, `AxisPlan` & `CopySpan`

- **`DpNode` (8 bytes, `#[repr(C)]`)**: Half the size of C XaoS's 16-byte `dyn_data`:
  ```rust
  #[repr(C)]
  struct DpNode {
      cost: u32,
      prev: DpBacklink, // u32; MSB (0x8000_0000) = RETROACTIVE_FRESH_BIT
  }
  ```
- **Ring-buffered pool (`size * 5` nodes)**: Because `MAX_REUSE_OFFSET = 2`, an old index participates in at most `RING_WIDTH = 4` consecutive target windows. Reuse nodes live at `(old_idx << 2) | (new_idx & 3)`, while fresh-calculation nodes occupy `(size << 2) + new_idx`.
- **SoA `AxisPlan`**: Stores `coords: Vec<f64>`, `source_index: Vec<usize>`, `needs_calc: Vec<bool>`, `needs_pixels: Vec<bool>`, `mirror_source: Vec<usize>`, and `mirror_target: Vec<usize>` in separate contiguous vectors so hot flag-scanning loops avoid loading coordinate or index arrays into cache lines.
- **`CopySpan { src_start, dst_start, len }`**: Coalesced horizontal run descriptors merging adjacent clean X intervals (bridging dirty gaps that will be overwritten in Step 3).

### Precision, Orbits & BLA Binary Trees

- **`BigFixed`**: Sign-magnitude representation (`neg: bool`, little-endian `limbs: Vec<u64>`) with `f` fractional 64-bit limbs (`2..=MAX_FRAC_LIMBS`, where `MAX_FRAC_LIMBS = 20` yields up to 1,280 fractional bits) plus 1 integer magnitude limb at `limbs[f]`. Product routines use a fixed 44-word stack array `[0u64; (MAX_FRAC_LIMBS + 1) * 2 + 2]`; `sub_to_f64` aligns limb differences into a stack `[0u64; MAX_FRAC_LIMBS + 1]` buffer with zero heap allocation.
- **`ComplexRect` & `Viewport`**: Anchor origin/center in `BigFixed` and store half-extents/spans in `f64` across `[1e-250, 1e4]`.
- **`ReferenceOrbit`**: Holds `f64` orbit arrays (`z_re`, `z_im`), precomputed Julia cancellation-free arrays (`z_minus_z0_re`, `z_minus_z0_im`), and the live `BigFixed` state `(last_zr, last_zi)` so `extend_cancellable` appends iterations in place without restarting from $n = 0$. `BigFixedComplexScratch` embeds four disjoint reusable `BigFixed` registers (`w1..w4`) wrapped by `ComplexOps`.
- **`BlaTable` & `RealBlaTable`**: Flat level-indexed `Vec<Vec<Node>>` binary trees (bottom level = $2^0$ step leaves, each higher level halves node count and doubles skip length) plus a top-level `max_r_z_sq: f64` fast-reject bound:
  - **`BlaNode` (56 bytes, 7 `f64`s)**: `a_re`, `a_im`, `b_re`, `b_im`, `r_z_sq`, `r_z`, `r_c` (conformal $\mathbb{C}$ map).
  - **`RealBlaNode` (88 bytes, 11 `f64`s)**: `a00..a11`, `b00..b11`, `r_z_sq`, `r_z`, `r_c` (non-conformal $\mathbb{R}^{2\times 2}$ map for `Mbar` and `BurningShip`).
- **`ExhaustionTracker`**: Lock-free atomic fast path (`best_iter: AtomicU32`, `hit: AtomicBool`) guarding a mutex-protected deepest exhausted pixel offset `(dx, dy)` so non-exhausted pixels never contend on a lock.

### Palettes, Keyframes & Filter Buffers

- **`TrueColorPalette`**: `colors: Vec<TrueColor>` (`0x00RRGGBB`, slot `0` = interior, slots `1..=cycle_len` = exterior), `cycle_len: u32`, and precomputed Lemire multiplier `fastmod_m: u64 = (u64::MAX / cycle_len as u64).wrapping_add(1)`. `PaletteSpec` stores editable gradient stops and metadata.
- **`KeyframeCache`**: Bounded FIFO ring capped by **both** `MAX_KEYFRAMES = 8` and `MAX_KEYFRAME_BYTES = 192 MiB`, evicting oldest snapshots before cloning `samples` + `aux` would exceed either cap.
- **`FilterPipeline` & `CoordMapping`**: Separates pre-palette `SampleBufferView` buffers from post-palette `TrueColor` scratch buffers, owns `MotionBlurFilter`'s persistent linear-RGB accumulation buffer, and provides bidirectional `screen ↔ overscan ↔ downsampled ↔ complex` coordinate mapping.

### Session State, Persistence & Declarative Overlays

- **`SessionController` & `SessionState`**: Owns `CalculationSettings`, `PaletteSettings`, `NavigationSettings`, `SessionDirtyFlags`, `Autopilot`, `ZoomKinematics`, and an `Arc`-backed `HistoryStack` (up to 256 snapshots with continuous-gesture coalescing).
- **Persistence & URLs**: `UserConfig` and `Bookmark` persist via a zero-dependency TOML-subset serializer in `nav/config.rs`; `nav/position_url.rs` encodes/decodes shareable position URLs. `SceneFile` wraps full session snapshots in versioned `.xaos.json` files parsed and emitted by `scene/json.rs` (zero-dependency recursive-descent parser with `MAX_JSON_DEPTH = 128` and decimal-string `BigFixed` coordinates).
- **`OverlayScene`**: Backend-agnostic declarative scene containing `OverlayPoint` variants (`Screen`, `Scaled`, `Window`, and `BigFixed`-anchored `Complex`), `GridOverlay` (capped at `MAX_GRID_LINES_PER_AXIS = 64`), `ToastQueue` (capped at `MAX_TOASTS = 6`), `OrbitOverlay`, `JuliaPreviewOverlay`, `SubtitleCue`, `VectorLine`, and `StatusTelemetry`. The studio paints overlays in `gui/overlays.rs` and `gui/hud.rs`. Offline export composites supported overlays in `export/overlay.rs`.

---

## 4. Concurrency, Threading & Rendering Lifecycle

The graph below describes native rendering. The browser uses the same render-state and frame interfaces, but `render_browser.rs` advances one cooperative pass per animation frame on the UI thread. Its calculation executor is serial; reference-orbit work is deferred to a subsequent pass on that same thread. The browser keeps the last complete image visible during partial resets, coalesces new camera snapshots until the active frame finishes, and pins the reference orbit and resolution mapping throughout that pass. Dynamic-resolution timing includes the total computation of all reset slices.

```mermaid
flowchart LR
    subgraph UI["UI Thread (eframe / egui / wgpu)"]
        App["XaosApp + SessionController"]
        Tex["egui Texture Upload"]
    end

    subgraph RW["RenderWorker Thread"]
        ReqM["Mutex Option RenderRequest + Condvar"]
        Eng["ZoomEngine + FilterPipeline"]
        Cancel["AtomicBool cancel"]
    end

    subgraph Pool["WorkerPool (1..=16 threads)"]
        Workers["Persistent OS Workers + Caller"]
    end

    subgraph OW["OrbitWorker Thread"]
        JobQ["mpsc Job Queue + latest_job_id"]
        RefOrb["BigFixed ReferenceOrbit + BLA"]
    end

    App -->|"RenderRequest snapshot"| ReqM
    App -.->|"Hard invalidation"| Cancel
    ReqM --> Eng
    Eng -->|"par_for / par_chunks_mut"| Workers
    Eng -->|"Compute / ComputeBest / Extend"| JobQ
    JobQ --> RefOrb
    RefOrb -->|"try_recv() completed orbit"| Eng
    Eng -->|"CompletedFrame (RGBA8)"| Tex
    Tex -->|"recycle_buf (zero-alloc ping-pong)"| Eng
```

### 8-Step Rendering Lifecycle

1. **Apply input to the session.** Mouse gestures, commands, and virtual-clock scripts mutate `SessionController`; `SessionDirtyFlags` records what changed.
2. **Submit a render snapshot.** `XaosApp::maybe_submit_render` sends a `RenderRequest` containing dimensions, viewport, formula/plane/mode, calculation and palette settings, filter configuration, and a generation counter.
3. **Coalesce pending requests.** `RenderWorker::submit` keeps only the latest pending `RenderRequest` while OR-preserving hard-invalidation and iteration-reduction flags. Hard invalidation sets the cooperative `AtomicBool` cancel flag to abort the in-flight pass promptly; ordinary zoom updates let the current pass finish so continuous zooming stays fluid.
4. **Prepare engine & coordinate mapping.** The worker applies settings, resolves working dimensions for dynamic resolution and overscanned rotation, resizes buffers if needed, and synchronizes formula, iteration limit, and palette LUT.
5. **Reuse samples & evaluate missing work.** `ZoomEngine` plans X/Y DP reuse, copies coalesced spans, evaluates missing rows/columns (or full-reset boundary tracing / SIMD / aux fast paths), runs time-sliced interior refinement if `max_iterations` grew, and executes gap fill if the `20 ms` interactive deadline expired.
6. **Resolve colors & run filters.** Sample-stage filters run on continuous `FractalSample` buffers, palette transfer resolves `TrueColor` pixels (with optional linear-RGB AA supersampling), image-stage filters run, and output is packed into RGBA8 alongside frame telemetry and any autopilot score.
7. **Publish & recycle buffers.** The worker swaps the latest `CompletedFrame` into the mailbox and calls `egui::Context::request_repaint`. The UI uploads the texture, updates HUD telemetry and autopilot state, and pushes the previous RGBA `Vec<u8>` back via `recycle_buf` to eliminate per-frame allocations.
8. **Schedule settled continuation.** If a pass was interactive, incomplete, downsampled, or has pending orbit, interior-refinement, or motion-blur convergence work, the worker automatically schedules another pass; any new `RenderRequest` supersedes it.

### `OrbitWorker` Thread

`OrbitWorker` runs a dedicated background OS thread over an `mpsc` channel accepting boxed `Compute`, `ComputeBest`, and `Extend` jobs. A monotonic `latest_job_id` plus per-job `AtomicBool` cancel flags discard stale jobs immediately when the user zooms past an older center. `extend_inner` polls the cancel flag every 256 iterations (`(iter & 255) == 0`) and trims `max_iterations` cleanly on abort. `TryRecvError::Disconnected` is handled gracefully. During interactive zooming, `ZoomEngine` keeps rendering with the cached orbit while the worker computes the next one; arriving orbits trigger `needs_full_reset = true` when `prev_ref_exhausted` was set. On settled frames, exhaustion falls back to synchronous retry (up to 3 attempts).

### `WorkerPool` & Workspace `unsafe` Soundness Boundary

[`crates/xaos-core/src/zoom/worker_pool.rs`](../crates/xaos-core/src/zoom/worker_pool.rs) spawns `available_parallelism().clamp(1, 16) - 1` persistent OS threads via `thread::Builder`, tracking actual `active_workers` and falling back cleanly to sequential execution if spawning fails (`active_workers == 0`):

- **Scoped zero-allocation dispatch:** `par_for` erases the lifetime of a stack-allocated `&dyn Fn(usize) + Sync` closure into `ActiveJob::task_fn`, serialized by `submit_lock` with `next_idx` wraparound assertions.
- **Stack base-pointer descriptors:** `par_chunks_mut`, `par_zip_chunks_mut`, and `par_samples_and_aux_mut` pass single stack-allocated pointer descriptors (zero per-call `Vec` allocation) after validating bounds with checked multiplication and addition prior to entering any `unsafe` block.
- **Dynamic work stealing:** Both workers and the calling thread pull work indices from a single shared `AtomicUsize::fetch_add(1, Ordering::AcqRel)`, balancing variable-cost fractal rows and hybrid P/E-core CPUs.
- **Wakeup & panic safety:** An RAII `WaitGuard` (64-iteration spin followed by `Condvar::wait`) is constructed *before* publishing `remaining` and calling `work_cv.notify_all()`; the last completing worker locks the job mutex before `done_cv.notify_all()` to prevent missed wakeups. Panics in either workers or the caller are captured with `catch_unwind` and re-raised via `resume_unwind` after joining all active work, leaving the pool reusable. All mutex locks recover from poisoning via `.unwrap_or_else(|e| e.into_inner())`.

---

## 5. Implementation & Performance Optimizations

### Static Monomorphization & 4-Wide `[f64; 4]` Lockstep SIMD

- **Zero dynamic dispatch in inner loops:** `FormulaEvaluator` dispatches via an enum (with `FormulaEvaluator::MandelFast` bypassing generic dispatch entirely for the default Mandelbrot set) and passes `#[inline(always)]` kernel function items into generic scalar and 4-wide `[f64; 4]` lockstep runners so LLVM auto-vectorizes across NEON/AVX2 without `dyn Fn` or function-pointer barriers.
- **8×-unrolled pre-chunk rollback:** `MandelbrotEvaluator` runs 8-step blocks checking bailout once per block and rolls back to `(saved_re, saved_im)` on escape to recover the exact escape iteration and $|z|^2$.
- **Perturbation 4-wide bitmask loop:** `PerturbationEvaluator::evaluate_4_samples` runs 4 `Mandel` lanes using `active: u8` and `stashed_mask: u8` bitmasks, stashing individual rebasing lanes and dropping to scalar `trace_unscaled` when `active.count_ones() <= 1`.
- **Tail lane padding:** Partial 2–3 lane non-periodic batches pad unused lanes with lane 0 to stay on the 4-wide path.

### Zero-Cost Default Path via Kernel & Buffer Splitting

All 32 auxiliary-emitting and analytic-DE evaluators live in separate functions inside [`kernels/auxiliary.rs`](../crates/xaos-core/src/fractal/kernels/auxiliary.rs). Default coloring modes never allocate `SampleAux`, carry zero extra live registers in iteration loops, and retain full solid-guessing (`guess_range > 0`) and boundary-tracing eligibility.

### Cache-Locality & Memory-Bandwidth Optimizations

- **Compact DP structures:** 8-byte `DpNode` ring pool (`size * 5`) and flag-separated SoA `AxisPlan` minimize cache misses during per-axis planning.
- **Dirty-gap-bridging `CopySpan`s:** `transfer.rs` merges adjacent clean X spans across dirty holes that Step 3 will overwrite, cutting `copy_from_slice` calls; copying parallelizes across row bands when `width * height >= 1_500_000 && height >= 256`.
- **Dual stack batch queues (`RowBatch`, `ColBatch`):** Separate non-periodic (`batch`) and periodic (`peri`) 4-lane stack buffers defer evaluation via `flush_if_last`, flushing only when a solid-guess or periodicity check actually reads the preceding pixel.
- **Horizontal row tiling:** When `pending_rows` in a chunk is small relative to `num_threads` and `clean_xs.len() >= 256`, `scheduler.rs` splits each row into 2–4 horizontal tiles (`compute_row_samples_tile`) to keep all cores saturated.
- **Private column-major band buffers (`cols.rs`):** Writing vertical columns directly into a row-major framebuffer causes cache-line thrashing and false sharing. `calculate_columns_batch` partitions `clean_ys` into `(num_threads * 4).min(n_clean / 16).max(num_threads)` horizontal bands; each worker fills a private column-major buffer (`col_idx * band_len + local_ci`) and the main thread scatters back after the parallel barrier.
- **16×16 cache-tiled transpose (`threed.rs`):** Front-to-back heightfield columns write through a 16×16 tile buffer before flushing into the row-major `TrueColor` framebuffer.

### Zero-Allocation Hot Paths

- Stack-scratch `BigFixed` `add_into` / `sub_into` / `mul_into` / `square_into` (44-word stack buffer), symmetric squaring ($n(n+1)/2$ products), stack `sub_to_f64`, and allocation-free `is_zero`.
- Embedded disjoint `BigFixedComplexScratch` (`w1..w4`) inside `ReferenceOrbit` (zero allocations per orbit iteration even for `Mandel9`).
- Single-compare BLA fast reject (`dz_mag2 < bla.max_r_z_sq`) skipping tree traversal when outside all skip radii.
- Stack-descriptor `WorkerPool` chunk helpers and recycled `CompletedFrame` RGBA buffers.

### Coloring & Filter Pipeline Fast Paths

- **Division-free Lemire `fast_mod_cycle`:** Replaces hardware integer `% cycle_len` with a single `u128` multiply-shift; `exterior_raw` skips redundant multiplies on pre-wrapped adjacent LUT indices and blends using 8-bit fixed-point weights (`w = (t * 256.0) as u32`, `>> 8`).
- **Cached sRGB→linear LUT:** `oklab.rs` caches a `OnceLock<[f32; 256]>` decode table shared by perceptual blending, linear-RGB antialiasing, and motion blur, eliminating `powf` from per-pixel loops.
- **Linear-time gradient LUT build:** `lut.rs` advances a monotonic segment cursor `seg` across sorted stops in $O(\text{lut\_size} + \text{n\_stops})$ time.
- **Filter fast paths:** Single-pass fused linear-RGB `MotionBlurFilter` (`par_zip_chunks_mut`), in-place right-to-left `StereogramFilter` (`row[x] = row[same[x]]`), precomputed per-column X weights/indices in `DynamicRes`, and automatic skipping of wasted `Antialias`/`Edge`/`Emboss` passes whenever `Stereogram` or `Starfield` overwrite pixels from samples.

---

## 6. Scripting Runtime & Studio UI Architecture

### Two-Layer Scripting Architecture

1. **Runtime-independent core (`crates/xaos-core/src/scripting/`):**
   - `ScriptHost` trait decouples script commands from concrete state, implemented by `SessionScriptHost` (live app/CLI) and `NoopScriptHost` (fast dry-run duration estimation).
   - `VirtualClock` stores concurrent `MorphTrack` entries (`Sleep`, `ViewMorph`, `JuliaMorph`, `AngleMorph`, `LineMorph`, `WaitComplete`) in an arena, returning `WaitHandle` tokens so animations are frame-rate-independent and scrubbable.
   - `SessionRecorder` captures interactive session actions into replayable `.js` scripts.
2. **Embedded Boa runtime (`crates/xaos-desktop/src/scripting/boa_runtime.rs`):**
   - Runs ES2023+ JavaScript inside `boa_engine` with loop-iteration, recursion, and stack sandbox limits.
   - Maintains isolated contexts and bridges (`script_ctx`/`bridge` for tutorials and scripts vs `repl_ctx`/`repl_bridge` for the interactive JS console).
   - Maps `VirtualClock` `WaitHandle` tokens to Boa `JsPromise` `ResolvingFunctions` so `await` and `Promise.all([...])` work natively.
   - Estimates total tutorial runtime (`estimate_script_duration`) by running against `NoopScriptHost` and jumping directly by `clock.next_event_dt()` (capped at `MAX_DRY_RUN_EVENTS = 20_000`, `MAX_DRY_RUN_DURATION_SECS = 3_600.0`, and a `500 ms` wall-clock cap).
   - Implements deterministic `seek` by replaying from `t = 0` via `next_event_dt()` jumps capped at `target_secs`.
   - `setUserFormula` is documented in [`types/xaos.d.ts`](../types/xaos.d.ts) and currently rejects calls because the formula compiler is planned.

### Studio UI Registries & Localization

- **Commands (`commands.rs`):** The `CommandRegistry` supplies labels, shortcuts, enabled states, and dispatch across native `muda` menus, keyboard handlers, the toolbar, and the `Cmd/Ctrl+K` command palette.
- **Extension registries (`gui/registry.rs`):**
  - `InspectorRegistry`: Registers nine sections across eight desktop tabs. WASM omits Export.
  - `OverlayRegistry`: Pluggable `CanvasOverlay` painters over the fractal canvas.
  - `DropRegistry`: Routes JSON and exported PNG scenes to `SceneDropHandler` and `.pal` / `.toml` files to `PaletteDropHandler`. `XaosApp::dispatch_dropped_file` handles JavaScript separately before consulting the registry.
- **Localization (`i18n/mod.rs`):** Loads Fluent (`main.ftl`) bundles for 29 locales with system-locale detection and `en-US` fallback; compiles down to a zero-overhead passthrough when the `i18n` feature is disabled.

---

## 7. Operational Limits, Cargo Features, Testing & Tooling

### Operational Capacity Constants

For mathematical/algorithmic constants and precision thresholds, see [algorithms.md §13](algorithms.md#13-summary-of-algorithmic-thresholds--mathematical-constants).

| Constant | Value | Location | Purpose |
| --- | --- | --- | --- |
| Browser `FRAME_BUDGET` | `12 ms` (cooperative) | `gui/render_browser.rs` | Browser evaluation slice; rows, reference work, and filters can exceed it. |
| `INTERACTIVE_FRAME_BUDGET` | `20 ms` | `gui/render_native.rs` | Interactive render deadline during active zooming/panning. |
| `WorkerPool` max threads | `16` (`clamp(1, 16)`) | `zoom/worker_pool.rs` | Upper bound on persistent pool threads (workers + caller). |
| `MAX_KEYFRAMES` / `MAX_KEYFRAME_BYTES` | `8` / `192 MiB` | `zoom/keyframe.rs` | Dual count and memory ceiling on zoom-out keyframe ring. |
| `HistoryStack` max snapshots | `256` | `nav/history.rs` | Bounded `Arc`-backed undo/redo history depth. |
| `MAX_JSON_DEPTH` | `128` | `scene/json.rs` | Recursive-descent JSON nesting guard. |
| `MAX_TOASTS` | `6` | `overlay/mod.rs` | Maximum simultaneous expiring toast notifications. |
| `MAX_GRID_LINES_PER_AXIS` | `64` | `overlay/mod.rs` | Pathological draw guard for Cartesian grid overlay. |
| `MAX_DRY_RUN_EVENTS` | `20_000` | `scripting/boa_runtime.rs` | Event cap for script duration estimator. |
| `MAX_DRY_RUN_DURATION_SECS` | `3_600.0` s | `scripting/boa_runtime.rs` | Simulated time cap for duration estimator (`500 ms` wall cap). |

### Cargo Features

The following features belong to `xaos-desktop`. Native `xaos-core` uses only `std`. WASM builds use `web-time` in the core and browser dependencies in `xaos-web`.

| Feature | Default | Enables |
| --- | --- | --- |
| `gui` | Yes | `eframe`/`egui` with `wgpu`, `muda` native menus, and `rfd` file dialogs. |
| `clipboard` | Yes | `arboard` clipboard integration. |
| `i18n` | Yes | `fluent-bundle`, `unic-langid`, and `sys-locale`. |
| `scripting` | Yes | Embedded `boa_engine` JavaScript runtime. |
| `export` | Yes | Tiled/streaming PNG, embedded scenes, resumable animation, and ffmpeg piping. |
| `overlay-cpu` | Via `export` | tiny-skia vectors and cosmic-text Unicode composition. |
| `cli` | Yes | clap `render-image` and `render-anim` subcommands; includes `export`. |
| `hdr` | No | Linear-float EXR converted from engine display colors. |
| `extra-formats` | No | Lossless WebP image output. |

Headless builds omit the desktop GUI stack:

```bash
# Benchmark the engine without GUI, clipboard, localization, or JavaScript
cargo run --release -p xaos-desktop --no-default-features -- --speedtest

# Keep only JavaScript for headless evaluation
cargo run --release -p xaos-desktop --no-default-features --features scripting -- eval 'JSON.stringify(xaos.getView())'
```

### Build, Test, Clippy & Benchmarks

For repeatable check sets, see [agent workflows](agent-workflows.md#choose-checks) or run `./dev` from the repository root.

```bash
# Run workspace unit and regression tests (release mode speeds up deep-zoom tests)
cargo test --workspace --release

# Test the dependency-free engine separately
cargo test -p xaos-core --release

# Check feature-gated headless and minimal-GUI builds
cargo check -p xaos-desktop --no-default-features
cargo check -p xaos-desktop --no-default-features --features gui

# Lint across all workspace targets
cargo clippy --workspace --all-targets -- -D warnings

# Run the built-in 5-workload rendering benchmark
cargo run --release -- --speedtest
```

Test suites live alongside the engine modules (notably [`fractal/tests.rs`](../crates/xaos-core/src/fractal/tests.rs) and [`zoom/tests.rs`](../crates/xaos-core/src/zoom/tests.rs)) and inside module `#[cfg(test)]` blocks across both crates, covering scalar/4-wide parity, `BigFixed` deep-zoom comparisons, BLA soundness, DP reuse, symmetry, coloring, filters, scene round-trips, Boa scripting/tutorial subtitle dictionaries, and render-worker behavior.

`--speedtest` ([`gui/speedtest.rs`](../crates/xaos-desktop/src/gui/speedtest.rs)) measures five representative 800×600 workloads:
1. RGBA8 buffer packing
2. RGBA8 `memcpy` baseline
3. 4-wide `f64` SIMD Mandelbrot throughput (`Miter/s`, `Mpix/s`)
4. Deep-zoom Perturbation + BLA frame time
5. Continuous DP zoom frame time, reuse percentage, and solid-guess percentage

### Common development tasks

Start with a similar feature and follow it through the [module map](#2-code-layout--module-map). Use the focused tests below while editing, then run the [checks for the affected areas](agent-workflows.md#choose-checks).

#### Add a built-in formula

1. Trace `Mandel3` in [the registry](../crates/xaos-core/src/fractal/mod.rs) and [kernels](../crates/xaos-core/src/fractal/kernels). Add the ID to `FormulaId::ALL` and choose a stable short name for saved scenes. Implement scalar, four-lane and auxiliary evaluation.
2. Check symmetry, orbit tracing, Julia behavior and thumbnail rendering. Enable perturbation only with matching reference, delta and BLA support. Update the [capability table](formulas.md) and the formula count wherever displayed.
3. Extend [fractal tests](../crates/xaos-core/src/fractal/tests.rs) with independent reference points. Run `./dev test fractal::tests`, then open the formula in the gallery and round-trip a saved scene.

#### Add a command and shortcut

1. Trace `ToggleGrid` through [commands.rs](../crates/xaos-desktop/src/commands.rs). Add a `Command`, register its ID, label key and shortcut in `with_defaults`, and check `all_builtin` and `with_browser_defaults`. The browser inherits commands unless explicitly excluded.
2. Dispatch session changes through `SessionController`. Handle UI-only work via `UiEffect` in [app.rs](../crates/xaos-desktop/src/gui/app.rs). Keep the English fallback and [locale keys](../crates/xaos-desktop/locales) aligned.
3. Run `./dev test commands::tests` and `./dev test i18n`. Verify menu, palette and shortcut behavior, including while typing. Update the [controls](usage.md#interactive-controls).

#### Extend the JavaScript API

1. For a state change, trace `setPalette` from its Boa registration through `HostOp` in [boa_runtime.rs](../crates/xaos-desktop/src/scripting/boa_runtime.rs) to [the session host](../crates/xaos-core/src/scripting/host.rs). Check the dry-run host, console and [recorder](../crates/xaos-core/src/scripting/recorder.rs).
2. Update [the declarations](../types/xaos.d.ts) and [scripting examples](usage.md#scenes-and-scripting). For asynchronous actions, check virtual time, seeking and offline replay.
3. Run `./dev test scripting` and `./dev smoke`. Exercise the new call with `./dev run eval` for synchronous expressions or `./dev run --script tour.js` for a saved script. Check that the GUI still builds without scripting.

#### Investigate a partial redraw

1. Reproduce with a fixed scene, viewport size and input sequence. Trace the request from `XaosApp::maybe_submit_render` through [shared rendering](../crates/xaos-desktop/src/gui/render_thread.rs) and the [native](../crates/xaos-desktop/src/gui/render_native.rs) or [browser](../crates/xaos-desktop/src/gui/render_browser.rs) worker.
2. For a browser reset spanning several frames, assert that [cooperative rendering](../crates/xaos-core/src/zoom/cooperative.rs) preserves the last complete image until the replacement is ready. Cover queued motion, interruption and resize.
3. Run `./dev test render_worker`, `./dev test slow_browser` and `./dev test cooperative`. Use the [interactive regression checks](agent-workflows.md#interactive-regression-checks) to compare desktop and browser behavior.

### Offline Asset & Translation Tooling

An optional local `XaoS/` checkout is ignored by Git and is never required to build or run `xaos-rs`:

- [`tools/convert_xaos_assets.py`](../tools/convert_xaos_assets.py): Converts upstream `.xpf` examples and `.xaf` tutorials into the bundled `.xaos.json` scenes and `.js` tutorial scripts under `crates/xaos-desktop/assets/`.
- [`tools/import_xaos_i18n.py`](../tools/import_xaos_i18n.py): Converts upstream Qt `.ts` translations into Fluent `.ftl` bundles under `crates/xaos-desktop/locales/`.

---

## 8. Roadmap & Acknowledgments

The [implementation plans](plans/README.md) cover both completed work and planned capabilities, including the implemented offline image/video export, planned user-defined and Ultra Fractal formula compilation (`setUserFormula`), the initial single-threaded web/WASM frontend, planned parallel browser rendering and mobile frontends, and an optional community hub. Plan documents are design records rather than a live completion checklist.

`xaos-rs` builds on Jan Hubička's and Thomas Marsh's XaoS dynamic-programming zooming algorithm, boundary tracing, zoom kinematics, fractal formulas, palettes, examples, tutorials, and translations. The original project is maintained at [xaos-project/XaoS](https://github.com/xaos-project/XaoS).
