# Architecture

How `xaos-rs` works: crate boundaries, the module map, data layouts, threads, optimizations, scripting, the GUI, export, limits and Cargo features.

| For | Read |
| --- | --- |
| Rules, examples and checks for changing the code | [Development guide](development.md) |
| Controls, CLI options, scenes and scripts | [User guide](user-guide.md) |
| The mathematics behind each algorithm | [Algorithm guide](algorithms.md) |
| Equations and capabilities of the 32 formulas and 7 planes | [Formula reference](formulas.md) |
| Design records and planned work | [Roadmap](plans/README.md) |

## Contents

- [Workspace boundaries and invariants](#workspace-boundaries-and-invariants)
- [Module map](#module-map)
- [Data structures and memory layouts](#data-structures-and-memory-layouts)
- [Threads and rendering lifecycle](#threads-and-rendering-lifecycle)
- [Performance optimizations](#performance-optimizations)
- [Scripting runtime and GUI](#scripting-runtime-and-gui)
- [Offline rendering and export](#offline-rendering-and-export)
- [Limits and Cargo features](#limits-and-cargo-features)

## Workspace boundaries and invariants

The repository is a four-crate Rust workspace. All rendering and image processing run on the CPU; `eframe`/`egui` displays the completed RGBA texture and GUI through `wgpu` on desktop and WebGL2 in the initial browser frontend.

The crates form layers, listed here from the bottom up. Each may use any layer below it, and none may use one above it. Put new code in the lowest layer that has what it needs, so that scripts, export and the command line can use it without the GUI.

| Crate | Owns | Dependencies |
| --- | --- | --- |
| `xaos-core` | Fractal evaluation (32 formulas, 7 planes), DP zoom reuse, boundary tracing, arbitrary-precision math, perturbation/BLA, palettes, sample/image filters, session/navigation/autopilot state, JSON scene I/O, declarative overlays, and runtime-independent scripting abstractions. | Rust `std` only on native targets; target-specific `web-time` on WASM. |
| `xaos-headless` | Everything that needs no window: the sandboxed JavaScript runtime and script API, image and animation export, file loading, translations, tutorials, bundled scenes and the speed test. Also the `xaos-cli` command line program. | `xaos-core` and optional `clap`, `boa_engine`, `fluent-bundle`/`unic-langid`/`sys-locale` and [export crates](#cargo-features). No interface toolkit, which `./dev check` verifies. |
| `xaos-gui` | The `xaos-rs` executable: the `eframe`/`egui` GUI, background render thread, command/inspector/overlay/drop registries, dialogs and clipboard. | `xaos-core`, `xaos-headless`, and optional `eframe`/`egui`, `rfd`, `arboard`, and `muda` and `objc2` (macOS). |
| `xaos-web` | Browser entry point, Trunk packaging, and the shared GUI with cooperative single-threaded rendering. | `xaos-core`, `xaos-gui` with only `gui`, `eframe`/WebGL2, and `wasm-bindgen`/`web-sys`. |

Four architectural invariants govern the codebase:

1. **Continuous sample caching over RGB framebuffers.** `ZoomEngine` caches double-buffered `FractalSample` values (plus opt-in Structure-of-Arrays `SampleAux` planes) rather than packed RGB pixels. Palette edits, color cycling and filters resolve from cached samples without re-running fractal iterations. The exception is switching to a coloring mode that needs orbit data the cache doesn't hold, which recalculates the frame.
2. **Immutable snapshot message passing across threads.** `XaosApp` owns `SessionController` on the UI thread; on desktop, the dedicated `RenderWorker` thread exclusively owns `ZoomEngine` and `FilterPipeline`. The UI submits immutable `RenderRequest` snapshots and receives `CompletedFrame` buffers without sharing mutable engine state. The browser uses the same snapshots and buffers with a single-threaded renderer advanced once per UI frame.
3. **Confined `unsafe` boundaries.** The core's unsafe thread-pool operations reside in [`crates/xaos-core/src/zoom/worker_pool.rs`](../crates/xaos-core/src/zoom/worker_pool.rs), behind bounds validation and scoped lifetime guards. The browser serial executor is safe Rust. Native GUI platform code has a separate, documented macOS icon FFI call.
4. **Responsive interaction.** The UI never waits for a render. On desktop, incremental zoom and pan frames have a calculation deadline that [fits the display](#frame-pacing), replacement reference orbits are built on an `OrbitWorker` thread, and unfinished frames schedule their own continuation. Two operations are not bounded by the deadline: a full reset, which only cancellation stops, and the first reference orbit after entering perturbation, which is computed in place. The browser spends about `12 ms` per animation frame and resumes resets row by row, but a single row, orbit setup, filters and uploads can exceed that.

## Module map

### `crates/xaos-core/src/`

#### Root, precision, coordinates and boundary tracing

| Path | Responsibility |
| --- | --- |
| [lib.rs](../crates/xaos-core/src/lib.rs) | Pure-`std` library root exporting core engine modules. |
| [bigfixed.rs](../crates/xaos-core/src/bigfixed.rs) | Sign-magnitude arbitrary-precision fixed-point type (`BigFixed`), zero-allocation arithmetic, symmetric squaring, IEEE-754 conversion, base-$`10^9`$ decimal I/O. |
| [viewport.rs](../crates/xaos-core/src/viewport.rs) | `ComplexRect`, `Viewport`, `ZoomKinematics`, precision-preserving relative zoom/pan/auto-zoom, and target parsing. |
| [btrace.rs](../crates/xaos-core/src/btrace.rs) | Parallel horizontal-stripe queue-based boundary tracing (`render_boundary_trace_parallel`, `Stripe`) with center-row seeding and shallow-band guard. |

#### `fractal/`: formulas, planes, perturbation and BLA

| Path | Responsibility |
| --- | --- |
| [fractal/mod.rs](../crates/xaos-core/src/fractal/mod.rs) | `FractalSpec`, perturbation and boundary-tracing eligibility, and `PixelEvaluator`. |
| [fractal/builtin.rs](../crates/xaos-core/src/fractal/builtin.rs) | `FormulaId` and `FormulaMeta`: names, groups, default views, bailouts and abilities of the 32 built-in formulas. |
| [fractal/standard.rs](../crates/xaos-core/src/fractal/standard.rs) | Fast-path `MandelbrotEvaluator` with analytical cardioid/bulb checks, 8×-unrolled rollback, adaptive periodicity, and 4-wide lockstep batching. |
| [fractal/plane.rs](../crates/xaos-core/src/fractal/plane.rs) | 7 conformal `PlaneTransform` mappings using Smith's overflow-safe complex reciprocal and pole classification. |
| [fractal/groups.rs](../crates/xaos-core/src/fractal/groups.rs) | Row evaluation in groups of four points, or eight for user formulas made only of arithmetic. |
| [fractal/symmetry.rs](../crates/xaos-core/src/fractal/symmetry.rs) | `SymmetrySpec::for_spec` declaring exact reflection axes and point symmetry across all 32 formulas, qualifying user formulas, 7 planes, `z0_offset`, and Julia seeds. |
| [fractal/deep/reference_orbit.rs](../crates/xaos-core/src/fractal/deep/reference_orbit.rs) | `ReferenceOrbit`, live `BigFixed` endpoint for in-place extension, Julia `z_minus_z0` arrays, and the `BigFixedComplexScratch` and `ComplexOps` temporaries. |
| [fractal/deep/user_orbit.rs](../crates/xaos-core/src/fractal/deep/user_orbit.rs) | `OrbitFormula`, and the reference orbit and pixel loop of user formulas. |
| [fractal/deep/user_jumps.rs](../crates/xaos-core/src/fractal/deep/user_jumps.rs) | `JumpTable`, which skips steps in that loop, with `Jump`s for polynomials and `FoldJump`s for formulas with cuts. |
| [fractal/deep/perturbation.rs](../crates/xaos-core/src/fractal/deep/perturbation.rs) | `PerturbationEvaluator` for 8 formulas (Parameter & Julia), Zhuoran rebasing, multi-lane loops, auxiliary and analytic DE versions, and `ExhaustionTracker`. |
| [fractal/deep/bla.rs](../crates/xaos-core/src/fractal/deep/bla.rs) | `SkipTable`, a flat binary tree of jumps, with conformal nodes (`BlaTable`, $\mathbb{C}$) and real matrix nodes (`RealBlaTable`, $\mathbb{R}^{2\times 2}$). |
| [fractal/orbit_trace.rs](../crates/xaos-core/src/fractal/orbit_trace.rs) | Interactive single-point orbit tracer backing the live orbit overlay. |
| [fractal/julia_preview.rs](../crates/xaos-core/src/fractal/julia_preview.rs) | `JuliaPreviewRenderer` generating live Julia-set thumbnails (with `origin_point` symmetry reuse). |
| [fractal/tests](../crates/xaos-core/src/fractal/tests) | Tests by topic: `kernels.rs` (four points against one, XaoS's steps, bailouts and cycles), `deep_zoom.rs` (perturbation against `BigFixed`), `planes.rs` (planes and symmetry), and `mod.rs` (formula table, previews, orbit traces). |

#### `formula_compiler/`: user formulas

The [plan](plans/complete/user-formula-compiler.md) covers native code and faster deep zoom, which do not exist yet.

| Path | Responsibility |
| --- | --- |
| [formula_compiler/mod.rs](../crates/xaos-core/src/formula_compiler/mod.rs) | `UserFormula`, which compiles and runs a formula and its initial value, and the input limits. |
| [formula_compiler/lexer.rs](../crates/xaos-core/src/formula_compiler/lexer.rs), [parser.rs](../crates/xaos-core/src/formula_compiler/parser.rs) | Tokens with source positions, and a Pratt parser that builds a flat syntax tree. |
| [formula_compiler/lower.rs](../crates/xaos-core/src/formula_compiler/lower.rs) | Name and argument checks, and translation into `FormulaIr`. |
| [formula_compiler/ir.rs](../crates/xaos-core/src/formula_compiler/ir.rs) | `FormulaIr`: typed operations in static single assignment form, with constant folding, sharing of repeated values, and fusing of operation pairs for the interpreter. |
| [formula_compiler/math.rs](../crates/xaos-core/src/formula_compiler/math.rs) | The only definition of each complex operation, shared by folding and evaluation. The browser build switches to faster versions of most functions. |
| [formula_compiler/real.rs](../crates/xaos-core/src/formula_compiler/real.rs) | Vectorized `exp`, `ln`, sine, cosine, hyperbolic functions and arctangent for the browser build. |
| [formula_compiler/vm.rs](../crates/xaos-core/src/formula_compiler/vm.rs) | Register interpreter for one point, four or eight, without allocation during evaluation. |
| [formula_compiler/taylor.rs](../crates/xaos-core/src/formula_compiler/taylor.rs) | `TaylorProgram`, which computes a formula and its expansion coefficients in `BigFixed` for deep zoom, cut into polynomials at each quotient, function, real part and fold. |
| [formula_compiler/error.rs](../crates/xaos-core/src/formula_compiler/error.rs) | Errors with a kind and a source range. |

#### `fractal/kernels/`: formula kernel families

| Path | Responsibility |
| --- | --- |
| [formula.rs](../crates/xaos-core/src/fractal/formula.rs) | `Formula`, which is a built-in `FormulaId` or a shared `UserFormula`, with its metadata. |
| [kernels/user.rs](../crates/xaos-core/src/fractal/kernels/user.rs) | `UserKernel`, which gives user formulas the interfaces of the built-in kernels. |
| [kernels/mod.rs](../crates/xaos-core/src/fractal/kernels/mod.rs) | `FormulaEvaluator` static dispatch, `KernelParams` and `PeriodTracker`. |
| [kernels/shared_loop.rs](../crates/xaos-core/src/fractal/kernels/shared_loop.rs) | One loop, generic over the formula, the number of points and the output, used by every formula except the multibrots and `BurningShip`. A formula implements the `Step` trait. |
| [kernels/multibrot.rs](../crates/xaos-core/src/fractal/kernels/multibrot.rs) | `Mandel3`, `Mandel4`, `Mandel5`, `Mandel6`, `Mandel9`, `BurningShip`. They have their own loops for one and four points. |
| [kernels/classic.rs](../crates/xaos-core/src/fractal/kernels/classic.rs) | `Mbar`, `Mlambda`, `Trice`, `Manowar`, `Spider`, `Phoenix`, `Octo`, `Beryl`, `Catseye`, `Magnet`, `Magnet2`. |
| [kernels/barnsley.rs](../crates/xaos-core/src/fractal/kernels/barnsley.rs) | `Barnsley`, `Barnsley2`, `Barnsley3`, `Symbarn`. |
| [kernels/newton.rs](../crates/xaos-core/src/fractal/kernels/newton.rs) | Convergent root finders `Newton`, `Newton4`. |
| [kernels/geometric.rs](../crates/xaos-core/src/fractal/kernels/geometric.rs) | Geometric / IFS trap formulas `Sier`, `Goldsier`, `Carpet`, `Carpet4`, `Koch`, `Hornflake`, `Circle7`, `Clock`. |

#### `zoom/`: dynamic programming, scheduling and workers

| Path | Responsibility |
| --- | --- |
| [zoom/mod.rs](../crates/xaos-core/src/zoom/mod.rs) | `ZoomEngine` orchestrating full-reset fast paths, DP planning, copy, interleaved calculation, refinement, orbit recovery, `resolve_pixels`, and adaptive `guess_range`. |
| [zoom/dp.rs](../crates/xaos-core/src/zoom/dp.rs) | 8-byte `DpNode` ring pool, 3-phase sliding-window DP (`plan_axis_approximation`), fresh-coordinate interpolation, and generalized symmetry pairing. |
| [zoom/scheduler.rs](../crates/xaos-core/src/zoom/scheduler.rs) | Order in which rows and columns are calculated (`calculate_interleaved`): by importance with a deadline, otherwise by binary subdivision, border-first zoom-out seeding, row tiling, and deadline checks. |
| [zoom/rows.rs](../crates/xaos-core/src/zoom/rows.rs) | Row evaluation, 7-neighbor solid guessing, neighbor-gated periodicity, the `LaneBatch` queue that rows and columns share, and horizontal tiling. |
| [zoom/cols.rs](../crates/xaos-core/src/zoom/cols.rs) | Striped vertical column evaluation into private column-major band buffers, dual `LaneBatch` queues, and main-thread scatter. |
| [zoom/coloring.rs](../crates/xaos-core/src/zoom/coloring.rs) | `Colorizer`, which turns samples into pixels for whole frames, refined rows, new lines and antialiasing. |
| [zoom/transfer.rs](../crates/xaos-core/src/zoom/transfer.rs) | Dirty-gap-bridging `CopySpan` builder, parallel sample/aux copy (with DE rescaling), and nearest-neighbor gap fill. |
| [zoom/limit.rs](../crates/xaos-core/src/zoom/limit.rs) | `find_iteration_limit`, which tries higher iteration limits on a coarse grid, for the screen and for exports. |
| [zoom/refine.rs](../crates/xaos-core/src/zoom/refine.rs) | `Refinement`, which checks interior pixels again after iteration increases (coarse grid, edge, then finer grids), and row evaluation for browser resets. |
| [zoom/keyframe.rs](../crates/xaos-core/src/zoom/keyframe.rs) | Memory-bounded FIFO `KeyframeCache` for rapid zoom-out restoration. |
| [zoom/orbit_worker.rs](../crates/xaos-core/src/zoom/orbit_worker.rs) | Native `OrbitWorker` thread and deferred same-thread browser jobs (`Compute`, `ComputeBest`, `Extend`), plus coarse-to-fine reference orbit search. |
| [zoom/cooperative.rs](../crates/xaos-core/src/zoom/cooperative.rs) | Deadline-driven initial/reset passes that resume exact sample rows across browser frames. |
| [zoom/serial_pool.rs](../crates/xaos-core/src/zoom/serial_pool.rs) | Safe serial implementation of the calculation-pool API on WASM. |
| [random.rs](../crates/xaos-core/src/random.rs) | `SplitMix64`, the crate's one generator of repeatable random numbers. |
| [time.rs](../crates/xaos-core/src/time.rs) | Native `std::time::Instant` and browser `web_time::Instant` behind the same interface. |
| [zoom/worker_pool.rs](../crates/xaos-core/src/zoom/worker_pool.rs) | Pure-`std` persistent work-stealing `WorkerPool` and the core's scoped `unsafe` soundness boundary. |
| [zoom/tests.rs](../crates/xaos-core/src/zoom/tests.rs) | DP reuse, symmetry, btrace, solid guessing, refinement, keyframe, and worker-pool tests. |

#### `palette/`: coloring, perceptual spaces and LUTs

| Path | Responsibility |
| --- | --- |
| [palette/mod.rs](../crates/xaos-core/src/palette/mod.rs) | `FractalSample` and re-exports of the palette types. |
| [palette/lut.rs](../crates/xaos-core/src/palette/lut.rs) | `TrueColor` (`0x00RRGGBB`), `TrueColorPalette`, 64-bit Lemire `fast_mod_cycle`, `exterior_raw`, `PaletteSpec`, and $O(N + S)$ gradient stop builder. |
| [palette/transfer.rs](../crates/xaos-core/src/palette/transfer.rs) | `SampleAux`, `ColoringSpec`, `OutColorMode` (13 modes), `InColorMode` (11 modes), `TrueColorMode` (14 modes) and the sample-to-RGB functions. |
| [palette/generate.rs](../crates/xaos-core/src/palette/generate.rs) | Seeded procedural generators: legacy `XaosLcg` (`Xaos0`/`Xaos1`/`Xaos2`) and `SplitMix64` `OklchHarmonic`. |
| [palette/io.rs](../crates/xaos-core/src/palette/io.rs) | `.pal` / `.toml` palette parsing and serialization (preserving line 0 interior color on 31-stop XaoS `.pal` files). |
| [palette/oklab.rs](../crates/xaos-core/src/palette/oklab.rs) | Pure-`std` sRGB ↔ linear RGB (cached `OnceLock<[f32; 256]>` LUT) ↔ Oklab ↔ Oklch conversions and shortest-arc hue blending. |

#### `filters/`: two-stage sample and image effects

| Path | Responsibility |
| --- | --- |
| [filters/mod.rs](../crates/xaos-core/src/filters/mod.rs) | `FilterPipeline`, `FilterConfig`, `SampleBufferView`, bidirectional `CoordMapping`, and float/dimension sanitization. |
| [filters/antialias.rs](../crates/xaos-core/src/filters/antialias.rs) | Contrast and interior-edge detection for `Adaptive`, and linear-RGB averaging. `ZoomEngine` takes the 2×2 or 4×4 subsamples. |
| [filters/edge.rs](../crates/xaos-core/src/filters/edge.rs) | Sample-stage `Xaos1`, `Xaos2`, and `Sobel`/Scharr edge detection filters. |
| [filters/emboss.rs](../crates/xaos-core/src/filters/emboss.rs) | Sample-stage gray relief, as in XaoS. |
| [filters/motion_blur.rs](../crates/xaos-core/src/filters/motion_blur.rs) | Image-stage single-pass fused linear-RGB exponential accumulation buffer. |
| [filters/rotate.rs](../crates/xaos-core/src/filters/rotate.rs) | `FastBilinear` / Catmull-Rom `FastBicubic` resampling of an overscanned square. `ExactAnalytic` rotation happens in `ZoomEngine` and `PixelEvaluator`. |
| [filters/starfield.rs](../crates/xaos-core/src/filters/starfield.rs) | Starfield synthesis from a hash of absolute pixel position and seed, weighted by exterior iteration. |
| [filters/stereogram.rs](../crates/xaos-core/src/filters/stereogram.rs) | SIRDS synthesis from left to right, two rows at a time, as in XaoS. |
| [filters/threed.rs](../crates/xaos-core/src/filters/threed.rs) | Heightfield column occlusion and Blinn-Phong shading, using a transposed scratch buffer. |

#### `nav/`, `overlay/`, `scene/`, `scripting/`

| Path | Responsibility |
| --- | --- |
| [nav/mod.rs](../crates/xaos-core/src/nav/mod.rs) | Navigation module exports. |
| [nav/session.rs](../crates/xaos-core/src/nav/session.rs) | `SessionController`, `SessionState`, `SessionDirtyFlags`, `CalculationSettings`, `PaletteSettings`, `NavigationSettings`, `TickResult`, and adaptive iteration scaling. |
| [nav/autopilot.rs](../crates/xaos-core/src/nav/autopilot.rs) | Sample-space $12\times 12$ tile Shannon-entropy + boundary-density autopilot state machine. |
| [nav/history.rs](../crates/xaos-core/src/nav/history.rs) | `Arc`-backed `HistoryStack` with gesture coalescing (up to 256 snapshots). |
| [nav/position_url.rs](../crates/xaos-core/src/nav/position_url.rs) | Shareable URL encoding/decoding of fractal state and precision coordinates. |
| [nav/config.rs](../crates/xaos-core/src/nav/config.rs) | `UserConfig` TOML-subset persistence with atomic saves and invalid-file backups, plus `Bookmark` storage. |
| [overlay/mod.rs](../crates/xaos-core/src/overlay/mod.rs) | Declarative `OverlayScene`, `OverlayPoint`, `GridOverlay` (`BigFixed` ticks), `ToastQueue`, `StatusTelemetry`, and line and subtitle items. |
| [scene/mod.rs](../crates/xaos-core/src/scene/mod.rs) | `SceneFile`: positions as JSON, and the check that tells them apart from scripts. |
| [xaos_files/](../crates/xaos-core/src/xaos_files/mod.rs) | Imports `.xpf` and `.xaf` files. Follows the state of XaoS from one pause to the next and writes the changes as a position or script. Callers supply included files. |
| [scene/dictionary.rs](../crates/xaos-core/src/scene/dictionary.rs) | Names, limits and merging of the scene settings, for files, PNGs and `xaos.setScene`. |
| [scene/json.rs](../crates/xaos-core/src/scene/json.rs) | Zero-dependency recursive-descent JSON parser and serializer (`MAX_JSON_DEPTH = 128`). |
| [scripting/mod.rs](../crates/xaos-core/src/scripting/mod.rs) | Core scripting module exports. |
| [scripting/clock.rs](../crates/xaos-core/src/scripting/clock.rs) | Deterministic `VirtualClock`, `MorphTrack` arena, `WaitHandle`, and zoom-compensated interpolation. |
| [scripting/host.rs](../crates/xaos-core/src/scripting/host.rs) | `ScriptHost` trait and `SessionScriptHost`. |
| [scripting/recorder.rs](../crates/xaos-core/src/scripting/recorder.rs) | Records a session as a script in the public API. |

### `crates/xaos-headless/src/`

#### Scripts, files and content

| Path | Responsibility |
| --- | --- |
| [main.rs](../crates/xaos-headless/src/main.rs) | The `xaos-cli` program: `render-image`, `render-anim`, `convert`, `eval` and `speedtest`. |
| [scripting/mod.rs](../crates/xaos-headless/src/scripting/mod.rs) | Selects `ScriptRuntime`: Boa, or a stand-in in browsers and without the `scripting` feature. |
| [scripting/boa.rs](../crates/xaos-headless/src/scripting/boa.rs) | Embedded `boa_engine` ES2023+ runtime, sandbox limits, isolated REPL context, Promise bridge, dry-run duration estimator, and deterministic `seek`. |
| [scripting/boa/api.rs](../crates/xaos-headless/src/scripting/boa/api.rs) | The declared script API: checks arguments, then changes the scene or schedules a morph. |
| [files.rs](../crates/xaos-headless/src/files.rs) | Opens positions, scripts, exported PNGs and XaoS files by their contents, and finds the files that an animation includes. |
| [i18n/mod.rs](../crates/xaos-headless/src/i18n/mod.rs) | Fluent bundle loader, system locale detection, `en-US` fallback chain, and no-op stub when `i18n` feature is disabled. |
| [bundled_assets.rs](../crates/xaos-headless/src/bundled_assets.rs) | Compile-time embedded catalog of bundled example scenes. |
| [tutorials.rs](../crates/xaos-headless/src/tutorials.rs) | The tutorial menu and its embedded scripts. |
| [rgba.rs](../crates/xaos-headless/src/rgba.rs) | Packs rendered pixels into RGBA bytes. |
| [speedtest.rs](../crates/xaos-headless/src/speedtest.rs) | The workloads of `xaos-cli speedtest`. |

#### Export (`export/`)

See [offline rendering and export](#offline-rendering-and-export) for the design.

| Path | Responsibility |
| --- | --- |
| [export/mod.rs](../crates/xaos-headless/src/export/mod.rs) | Image options, validation, progress, cancellation and output format selection. |
| [export/tiled.rs](../crates/xaos-headless/src/export/tiled.rs) | Precision selection, shared reference orbit, halo tiles, filter-specific strips and scanline bands. |
| [export/png_io.rs](../crates/xaos-headless/src/export/png_io.rs) | Streams PNGs, encodes scene metadata and reads it back without decoding pixels. |
| [export/overlay.rs](../crates/xaos-headless/src/export/overlay.rs) | Composites text, grids, vectors and screen blanking on the CPU. |
| [export/anim.rs](../crates/xaos-headless/src/export/anim.rs) | Virtual time, temporal effects, frame reuse, checkpoint validation and replay on resume. |
| [export/julia_inset.rs](../crates/xaos-headless/src/export/julia_inset.rs) | Draws the Julia preview of scripts in the top left corner of animation frames. |
| [export/video.rs](../crates/xaos-headless/src/export/video.rs) | Pipes RGBA frames to ffmpeg and checks encoder completion. |
| [Integration tests](../crates/xaos-headless/tests/export.rs) | Checks metadata, seams, overlays, timing, cancellation and deterministic resume. |

### `crates/xaos-gui/src/`

#### Entry and commands

| Path | Responsibility |
| --- | --- |
| [main.rs](../crates/xaos-gui/src/main.rs) | Reads the options and opens the window. |
| [lib.rs](../crates/xaos-gui/src/lib.rs) | Library root, used by the browser and `render_icon`. |
| [commands.rs](../crates/xaos-gui/src/commands.rs) | `Command`, `CommandSpec`, shortcut metadata, the commands and shortcuts of each platform, and dispatch. |
| [menu_layout.rs](../crates/xaos-gui/src/menu_layout.rs) | What each menu contains on each platform, and which items are checked or disabled. |

#### GUI shell (`gui/`) and Inspector (`gui/inspector/`)

| Path | Responsibility |
| --- | --- |
| [gui/mod.rs](../crates/xaos-gui/src/gui/mod.rs) | GUI module declarations and exports. `main.rs` starts `eframe`. |
| [gui/app.rs](../crates/xaos-gui/src/gui/app.rs) | `XaosApp` owning `SessionController`, `RenderWorker`, texture uploads, input handling, Julia and orbit picking, `maybe_submit_render`, and the export thread. |
| [gui/render_thread.rs](../crates/xaos-gui/src/gui/render_thread.rs) | Shared `RenderState` pipeline, `RenderRequest`, `CompletedFrame`, and target-selected `RenderWorker`. |
| [gui/zoom_lag.rs](../crates/xaos-gui/src/gui/zoom_lag.rs) | Benchmark of the waits and coarse pictures of a zoom, for `./dev bench zoom`. Built only for tests. |
| [gui/render_native.rs](../crates/xaos-gui/src/gui/render_native.rs) | Native render thread, coalescing mailbox, cancellation, refinement pacing, and buffer recycling. |
| [gui/render_browser.rs](../crates/xaos-gui/src/gui/render_browser.rs) | Browser animation-frame scheduling with serial cooperative passes and automatic refinement. |
| [gui/registry.rs](../crates/xaos-gui/src/gui/registry.rs) | `InspectorRegistry` (9 `InspectorTab`s, and the `InspectorPart`s that menu items open), `OverlayRegistry` (`CanvasOverlay`), and `DropRegistry` (`DropHandler`). |
| [gui/tools.rs](../crates/xaos-gui/src/gui/tools.rs) | Canvas navigation: hold-to-zoom, pan, rotate and the zoom box. |
| [gui/fonts.rs](../crates/xaos-gui/src/gui/fonts.rs) | Loads system fonts for scripts that `egui`'s own fonts don't cover. |
| [gui/coloring.rs](../crates/xaos-gui/src/gui/coloring.rs) | The palette and true-color modes as one list for the outside and one for the inside. |
| [gui/icons.rs](../crates/xaos-gui/src/gui/icons.rs) | The icons, their font, and the buttons and tabs that show them. |
| [gui/frame_pace.rs](../crates/xaos-gui/src/gui/frame_pace.rs) | Even rate of new pictures and even steps of a zoom. |
| [gui/hud.rs](../crates/xaos-gui/src/gui/hud.rs) | Telemetry HUD, Zen Mode hint and status messages. |
| [gui/overlays.rs](../crates/xaos-gui/src/gui/overlays.rs) | `egui` painters for `OverlayScene`, plus the orbit inspector and Julia Explorer overlays and their state. |
| [gui/menus.rs](../crates/xaos-gui/src/gui/menus.rs) | Native macOS menus, the egui menu bar on other platforms, and the Command Palette. |
| [gui/js_console.rs](../crates/xaos-gui/src/gui/js_console.rs) | Interactive JavaScript REPL console backed by an isolated Boa context. |
| [gui/depth_notice.rs](../crates/xaos-gui/src/gui/depth_notice.rs) | Decides when to say once that the zoom ends or that a formula turns blocky. |
| [gui/inspector/settings.rs](../crates/xaos-gui/src/gui/inspector/settings.rs) | `Settings` tab, and when changes to it are saved. |
| [gui/inspector/anchor.rs](../crates/xaos-gui/src/gui/inspector/anchor.rs) | Scrolls to a part of a tab that a menu item asked for and highlights it. |
| [gui/theme.rs](../crates/xaos-gui/src/gui/theme.rs) | GUI color tokens, spacing, and typography styling. |
| [gui/platform.rs](../crates/xaos-gui/src/gui/platform.rs) | File dialogs, clipboard and the macOS Dock icon. The browser versions report that these are unavailable. |
| [gui/inspector/mod.rs](../crates/xaos-gui/src/gui/inspector/mod.rs) | Inspector panel host registering the built-in sections. The browser omits Export. |
| [gui/inspector/view_section.rs](../crates/xaos-gui/src/gui/inspector/view_section.rs) | Coordinates, span, zoom, rotation, and viewport controls. |
| [gui/inspector/formula_section.rs](../crates/xaos-gui/src/gui/inspector/formula_section.rs) | Formula list, user formula editor, Parameter/Julia mode, plane transform, and `z0_offset`. |
| [gui/inspector/formula_gallery.rs](../crates/xaos-gui/src/gui/inspector/formula_gallery.rs) | Formula cards with their thumbnails, search and categories, shown by the popup menu for formulas. |
| [gui/inspector/choice_row.rs](../crates/xaos-gui/src/gui/inspector/choice_row.rs) | Drop-down list with a button that opens the popup menu with previews. |
| [gui/inspector/formula_editor.rs](../crates/xaos-gui/src/gui/inspector/formula_editor.rs) | Text fields for the active user formula, with underlined and translated errors. |
| [gui/inspector/calc_section.rs](../crates/xaos-gui/src/gui/inspector/calc_section.rs) | Iteration limits, bailout, periodicity, solid guessing, forced perturbation, telemetry and recalculation. |
| [gui/inspector/color_editor.rs](../crates/xaos-gui/src/gui/inspector/color_editor.rs) | Palette presets, procedural generators, gradient stop editor, cycling, `.pal`/`.toml` I/O, coloring modes. |
| [gui/inspector/effects_stack.rs](../crates/xaos-gui/src/gui/inspector/effects_stack.rs) | All filter controls, including rotation and antialiasing. |
| [gui/inspector/history_section.rs](../crates/xaos-gui/src/gui/inspector/history_section.rs) | Undo/redo history list in the Position tab. |
| [gui/inspector/bookmarks_section.rs](../crates/xaos-gui/src/gui/inspector/bookmarks_section.rs) | Saved-location thumbnail gallery, bookmark persistence, and position URL sharing. |
| [gui/inspector/scene_gallery.rs](../crates/xaos-gui/src/gui/inspector/scene_gallery.rs) | The cards of all galleries, thumbnails of scenes from a background `RenderWorker`, and `ChoiceGallery`, which shows the active formula with each plane or coloring mode. |
| [gui/inspector/example_gallery.rs](../crates/xaos-gui/src/gui/inspector/example_gallery.rs) | The bundled scenes in their popup menu, with a search. |
| [gui/inspector/export_section.rs](../crates/xaos-gui/src/gui/inspector/export_section.rs) | JavaScript session recorder, script controls, and background offline image/animation export settings. |
| [gui/inspector/export_crop.rs](../crates/xaos-gui/src/gui/inspector/export_crop.rs) | Previews export framing on the GUI canvas. |

### `crates/xaos-web/`

| Path | Responsibility |
| --- | --- |
| [src/lib.rs](../crates/xaos-web/src/lib.rs) | Mounts the shared `XaosApp` on the WebGL2 canvas. |
| [index.html](../crates/xaos-web/index.html) | Hosts the canvas and loading message. |
| [Trunk.toml](../crates/xaos-web/Trunk.toml) | Sets the build output and local server address. |
| [.cargo/config.toml](../crates/xaos-web/.cargo/config.toml) | Enables WASM SIMD when building from the web crate. |

### Assets, locales, tooling and declarations

| Path | Contents |
| --- | --- |
| [crates/xaos-headless/assets/examples/](../crates/xaos-headless/assets/examples) | 173 bundled `.xaos` positions imported from XaoS. |
| [crates/xaos-headless/assets/tutorials/](../crates/xaos-headless/assets/tutorials) | The 29 bundled tutorials, in folders named after the menu, and the parts that several of them play in `shared/`. |
| [crates/xaos-headless/locales/](../crates/xaos-headless/locales) | 29 translation directories: `main.ftl` holds the interface text, and `tutorials.json` maps English tutorial captions to their translations. English has only `main.ftl`. |
| [tools/import_xaos_i18n.py](../tools/import_xaos_i18n.py) | Offline importer converting upstream Qt `.ts` translations to Fluent `.ftl` bundles. |
| [Type declarations](../types/xaos.d.ts) | TypeScript type declarations documenting the embedded `xaos.*` JavaScript API. |
| [render_icon.rs](../crates/xaos-gui/examples/render_icon.rs) | Renders the application icon for `./dev icon`. |
| [dev](../dev) | Task runner for builds, checks and maintenance. |
| [ci.yml](../.github/workflows/ci.yml) | Runs the `dev` tasks on GitHub. |

## Data structures and memory layouts

### `FractalSample` and double-buffered sample grids

Each pixel in `ZoomEngine` is stored as an 8-byte `#[repr(C)]` value rather than a packed RGB pixel:

```rust
#[repr(C)]
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct FractalSample {
    pub iter: u32,    // INTERIOR = u32::MAX
    smooth_frac: f32, // normalized fractional escape in [0.0, 0.999999], or a mark
}
```

A `smooth_frac` outside `[0, 1)` marks a sample that is [still to be checked](algorithms.md#time-sliced-interior-refinement). The field is private to the palette module. Other code creates finished points with `escaped`, asks with `is_unchecked` and reads `smooth_iterations` or `fraction`, so it can't mistake a mark for a fraction.

Separating integer `iter` from `smooth_frac` preserves full mantissa precision at high iteration counts where a single `f32` would collapse. `ZoomEngine` maintains `curr_samples` and `prev_samples` `Vec<FractalSample>` buffers and swaps them each frame in $O(1)$ without reallocating. It also keeps double-buffered `curr_pixels` / `prev_pixels` (`Vec<TrueColor>`) plus reusable `dirty_rows` / `dirty_cols` masks so incremental DP reuse can copy already-colored pixels on eligible frames.

### Opt-in `SampleAux`

Coloring modes requiring final orbit coordinates or distance estimation opt into `SampleAux`, stored as separate contiguous Structure-of-Arrays (SoA) planes:

- `z_re: Vec<f32>`, `z_im: Vec<f32>`, `c_re: Vec<f32>`, `c_im: Vec<f32>`
- Optional `dist_est: Vec<f32>` (only allocated when distance estimation coloring or `de_shading` is enabled)

When the active `ColoringSpec` needs only `FractalSample`, `curr_aux` and `prev_aux` remain empty (0 bytes allocated). During parallel row evaluation, disjoint `AuxRowMut` slice views borrow one row across each active plane without aliasing.

### DP node pool, `AxisPlan` and `CopySpan`

- **`DpNode` (8 bytes, `#[repr(C)]`):** Half the size of C XaoS's 16-byte `dyn_data`:
  ```rust
  #[repr(C)]
  struct DpNode {
      cost: u32,
      prev: DpBacklink, // u32; MSB (0x8000_0000) = RETROACTIVE_FRESH_BIT
  }
  ```
- **Ring-buffered pool (`size * 5` nodes)**: Because `MAX_REUSE_OFFSET = 2`, an old index participates in at most `RING_WIDTH = 4` consecutive target windows. Reuse nodes live at `(old_idx << 2) | (new_idx & 3)`, while fresh-calculation nodes occupy `(size << 2) + new_idx`.
- **SoA `AxisPlan`:** Stores `coords: Vec<f64>`, `source_index: Vec<usize>`, `needs_calc: Vec<bool>`, `needs_pixels: Vec<bool>`, `mirror_source: Vec<u32>`, and `mirror_target: Vec<u32>` in separate contiguous vectors so hot flag-scanning loops avoid loading coordinate or index arrays into cache lines.
- **`CopySpan { src_start, dst_start, len }`:** Coalesced horizontal run descriptors merging adjacent clean X intervals (bridging dirty gaps that will be overwritten in Step 3).

### Precision, orbits and BLA binary trees

- **`BigFixed`:** Sign-magnitude representation (`neg: bool`, little-endian `limbs: Vec<u64>`) with `f` fractional 64-bit limbs (`2..=MAX_FRAC_LIMBS`, where `MAX_FRAC_LIMBS = 20` yields up to 1,280 fractional bits) plus 1 integer magnitude limb at `limbs[f]`. Product routines use a fixed 44-word stack array `[0u64; (MAX_FRAC_LIMBS + 1) * 2 + 2]`; `sub_to_f64` aligns limb differences into a stack `[0u64; MAX_FRAC_LIMBS + 1]` buffer with zero heap allocation.
- **`ComplexRect` & `Viewport`:** Anchor origin/center in `BigFixed` and store half-extents/spans in `f64` across `[1e-250, 1e4]`.
- **`ReferenceOrbit`:** Holds interleaved `f64` orbit pairs (`z_re_im: Vec<[f64; 2]>`), precomputed Julia cancellation-free pairs (`z_minus_z0: Vec<[f64; 2]>`), and the live `BigFixed` state `(last_zr, last_zi)` so `extend_cancellable` appends iterations without restarting from $n = 0$. Background extension works on a copy and swaps it in when done. Each extension call allocates one `BigFixedComplexScratch`, which holds four complex registers (`w1..w4`) and the `ComplexOps` temporaries.
- **`BlaTable` & `RealBlaTable`:** One generic `SkipTable<Node>`. Flat `nodes: Vec<Node>` binary trees with inline level descriptors (`levels: [(u32, u32); MAX_BLA_LEVELS]`, `MAX_BLA_LEVELS = 24`, `num_levels: u8` — covering up to $2^{24}$ orbit steps with zero heap indirection per level) plus a top-level `max_r_z_sq: f64` fast-reject bound:
  - **`BlaNode` (64 bytes, 8 `f64`s):** `a_re`, `a_im`, `b_re`, `b_im`, `c_re`, `c_im`, `r_z`, `r_c` (conformal $\mathbb{C}$ map; probes compute `r_z * r_z` inline).
  - **`RealBlaNode` (88 bytes, 11 `f64`s):** `a00..a11`, `b00..b11`, `r_z_sq`, `r_z`, `r_c` (non-conformal $\mathbb{R}^{2\times 2}$ map for `Mbar` and `BurningShip`).
- **`ExhaustionTracker`:** Lock-free atomic fast path (`best_iter: AtomicU32`, `hit: AtomicBool`) guarding a mutex-protected deepest exhausted pixel offset `(dx, dy)` so non-exhausted pixels never contend on a lock.

### Palettes, keyframes and filter buffers

- **`TrueColorPalette`:** `colors: Vec<TrueColor>` (`0x00RRGGBB`, slot `0` = interior, slots `1..=cycle_len` = exterior), `cycle_len: u32`, and precomputed Lemire multiplier `fastmod_m: u64 = (u64::MAX / cycle_len as u64).wrapping_add(1)`. A `stepped` palette never blends its entries. `pattern_len` is the part to show in previews, because the default palette repeats. `PaletteSpec` stores editable gradient stops and metadata.
- **`KeyframeCache`:** Bounded FIFO ring capped by **both** `MAX_KEYFRAMES = 8` and `MAX_KEYFRAME_BYTES = 192 MiB`, evicting the oldest snapshots first. The byte cap is soft: a single snapshot larger than the cap is still stored.
- **`FilterPipeline` & `CoordMapping`:** Separates pre-palette `SampleBufferView` buffers from post-palette `TrueColor` scratch buffers, owns `MotionBlurFilter`'s persistent accumulation buffer, and provides bidirectional `screen ↔ overscan ↔ downsampled ↔ complex` coordinate mapping.

### Session state, persistence and declarative overlays

- **`SessionController` & `SessionState`:** `SessionState` is the cloneable exploration state: formula, mode, plane, viewport, calculation, palette, filters and navigation settings. `SessionController` owns it together with `SessionDirtyFlags`, `Autopilot`, `ZoomKinematics`, and an `Arc`-backed `HistoryStack` (up to 256 snapshots with continuous-gesture coalescing). The [development guide](development.md#session-state-reaches-several-places) lists every place that must know about a new field.
- **Persistence & URLs:** `UserConfig` and `Bookmark` persist via a zero-dependency TOML-subset serializer in `nav/config.rs`; `nav/position_url.rs` encodes/decodes shareable position URLs. `SceneFile` holds every setting that affects the image, as JSON with decimal-string `BigFixed` coordinates. `scene/json.rs` is a zero-dependency recursive-descent parser with `MAX_JSON_DEPTH = 128`. Decoding checks the whole dictionary against a copy of the current state, then `SessionController::apply_scene` replaces the state in one undo step and recalculates only what changed.
- **`OverlayScene`:** Backend-independent description of what to draw over the fractal: `GridOverlay` (capped at `MAX_GRID_LINES_PER_AXIS = 64`), `lines: Vec<LineItem>`, `subtitles: Vec<TextItem>` with one slot each for top, center and bottom, `ToastQueue` (capped at `MAX_TOASTS = 6`), and flags for the status display, hidden messages and a blanked screen. `OverlayPoint` positions items as `Screen`, `Scaled`, `Window` or `BigFixed`-anchored `Complex`. The GUI paints it in `gui/overlays.rs` and export in `export/overlay.rs`. The orbit inspector and Julia Explorer are separate GUI overlays, not part of this scene.

## Threads and rendering lifecycle

The graph below describes native rendering. The browser uses the same render-state and frame interfaces, but `render_browser.rs` advances one cooperative pass per animation frame on the UI thread. Its calculation executor is serial. Replacement reference orbits are deferred to a later pass on that same thread, and the first one is computed in place. The browser keeps the last complete image visible during partial resets, coalesces new camera snapshots until the active frame finishes, and pins the reference orbit throughout that pass. The reported frame time includes the total computation of all reset slices.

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
    Tex -->|"recycle_rgba (zero-alloc ping-pong)"| Eng
```

### Rendering lifecycle

These steps describe desktop rendering. [Differences in the browser](#browser-differences) follow.

1. **Apply input to the session.** Mouse gestures, commands, and virtual-clock scripts mutate `SessionController`; `SessionDirtyFlags` records what changed.
2. **Submit a render snapshot.** `XaosApp::maybe_submit_render` sends a `RenderRequest` containing dimensions, viewport, formula/plane/mode, calculation and palette settings, filter configuration, and a generation counter. During continuous zoom, up to two generations may be in flight (`MAX_IN_FLIGHT_ZOOM_GENS = 2` in `gui/app.rs`), so the worker can start the next frame while the UI thread uploads and presents. Releasing the button or interrupting still stops without overshoot.
3. **Coalesce pending requests.** `RenderWorker::submit` keeps only the latest pending `RenderRequest`, but preserves the hard-invalidation, iteration-reduction and iteration-change flags of the one it replaces. Hard invalidation, `interrupt()` and shutdown set an `AtomicBool` that aborts the current pass. Ordinary zoom updates let it finish, so continuous zooming stays fluid.
4. **Prepare engine & coordinate mapping.** The worker applies settings, resolves working dimensions for overscanned rotation, resizes buffers if needed, and synchronizes formula, iteration limit, and palette LUT. Automatic iteration changes keep the cached frame, while explicit ones reset it.
5. **Reuse samples & evaluate missing work.** `ZoomEngine` plans X/Y reuse, copies spans and evaluates the missing rows and columns. The [deadline](#frame-pacing) covers that evaluation, not planning and copying, and gap fill covers whatever is unfinished. If a full reset is needed, one of three paths runs, for at most 50 ms if there is no picture to keep (`FIRST_PICTURE_LIMIT`). After that, the frame turns into a coarse one that later frames refine. The paths are auxiliary evaluation, boundary tracing, or direct four-lane evaluation.
6. **Resolve colors & run filters.** The engine resolves samples to `TrueColor`. `FilterPipeline` then applies, in order: settled antialiasing, sample-based filters (edge, emboss, starfield, then 3D or stereogram), rotation and upscaling, and motion blur. Sample-based filters read the escape samples but draw onto the colored pixels. The result is packed into RGBA8 with telemetry and any autopilot score.
7. **Publish & recycle buffers.** The worker swaps the latest `CompletedFrame` into the mailbox and calls `egui::Context::request_repaint`. The frame already has the type that `egui` uploads, so the UI thread converts nothing. It updates the existing texture if the size is the same and `egui` has released the last picture, updates HUD telemetry and autopilot state, and returns that last buffer through `recycle_rgba` to avoid per-frame allocations.
8. **Schedule settled continuation.** If a pass was interactive, incomplete, downsampled, or has pending orbit, interior-refinement, or motion-blur work, the worker schedules another pass. Any new `RenderRequest` supersedes it, and an interrupted frame is not continued. Unbudgeted settled passes wait for `INTERACTIVE_SETTLE_DELAY` (`45 ms`) of input idle so continuous zoom does not stall, while incomplete interactive refinements stay budgeted. The first of them gives the next zoom step half a refresh to arrive. A zoom step also stops a settled pass that antialiases or redraws a finished picture, or draws the first one (`zoom_waiting`).

The worker catches a panic during a frame, replaces its `RenderState` and reports the frame as ended with an `error`, which the GUI shows as a message. It doesn't repeat that frame.

### Frame pacing

A picture that is slightly late waits for the next refresh of the display. If that happens now and then, the zoom switches between two rates, which is more annoying than a steady lower one. [gui/frame_pace.rs](../crates/xaos-gui/src/gui/frame_pace.rs) prevents it on the desktop:

- `StepClock` finds the time between two refreshes, from the median of recent ones. It also gives each step of the zoom the time that passed since the last one, so the zoom keeps its speed at any rate, as in XaoS. After a late picture, the next steps make up for the lost time bit by bit, because a single long step looks like a surge. That part works in the browser too.
- `FramePace` runs on the render thread. A frame may use 80% of the time that its picture stays. What it usually needs besides calculating lines is taken off, and the rest is the deadline, between 5 and 20 ms.
- Any change of the rate during a zoom looks like a jolt, so it changes as rarely as possible. Each picture stays for one refresh more, up to about 50 ms, only if the recent frames don't fit on average.
- The higher rate returns after 3 s in which its time would have sufficed. A new zoom starts at the higher rate at once if there was room.
- Showing a large picture can take longer than one refresh, which the render thread can't see. If the interface takes longer than a picture should stay more than about a quarter of the time, `StepClock` reports it, and each picture stays for one refresh more. The higher rate returns only in a zoom that starts at least a minute later, or after the size of the picture changes.
- A picture that is ready early waits until the last one has stayed for as many refreshes as it should. Otherwise frames that take about as long as a refresh would appear after one or two of them at random.
- The setting **Zoom frame rate** (`zoom_refreshes`) sets for how many refreshes each picture stays at least, from 1 to 4. The rate can still fall below that in hard places, but never rises above it. A change takes effect with the next step of a zoom.
- With the setting **Keep the processor awake while zooming** (`stay_awake`) and at least 4 threads, the render thread doesn't sleep between the frames of a zoom, until 60 ms after its last step or a little longer than the next one takes. Otherwise some processors take the pauses as a reason to lower their clock. It is on by default on Linux only.
- Both settings describe the computer and not the picture. So they are only in `UserConfig`, not in scenes, links or undo. The browser has neither.
- Only a moving view waits for its turn. Color cycling at rest takes a step at each refresh and keeps its speed when frames are late.
- After a change to a display with a lower refresh rate, pictures stay for fewer refreshes, so that none stays for more than about 50 ms.
- Frames that go on with an unfinished picture at rest don't count. They calculate for up to 50 ms (`CONTINUED_SLICE`), because showing a large picture leaves most threads idle for 10 ms or more, and end early as soon as any request waits.

### Browser differences

- `take_latest_frame` renders synchronously, once per animation frame, under a `12 ms` budget.
- Resets evaluate exact rows and can span several frames. They skip boundary tracing, symmetry and keyframe recording. An unfinished reset returns a frame with an empty `rgba` buffer, which means "keep the previous image".
- New camera positions wait until a running reset finishes. An interrupt, resize, explicit iteration change or hard invalidation abandons it between slices. Nothing can cancel a slice that has started.
- Reference-orbit exhaustion always uses the deferred job, never a synchronous retry. It redraws a view at most twice (`orbit_retries`).

### `OrbitWorker` thread

`OrbitWorker` starts a background thread on first use and accepts `Compute`, `ComputeBest`, and `Extend` jobs over an `mpsc` channel. While a user zooms:

- `ZoomEngine` keeps rendering with the cached orbit. It submits a replacement when the view leaves the orbit's useful range or pixels exhaust it, and submits nothing more while that job is in flight.
- A finished orbit is accepted even if the view has moved on, because it is usually better than the current one. A resulting full redraw waits for the next settled pass (`needs_settled_reset`) so the zoom stays smooth. That redraw writes to the spare sample buffer. If a newer view arrives meanwhile (`set_newer_view_flag`), the engine swaps back to the old picture and redraws at the next settled pass. If there is no old picture, the newer view doesn't start with a full reset. It calculates the most important rows and columns within its budget, and later frames add the rest (`start_coarse`).
- `ExhaustionTracker` recovery is dispatched even when the frame ran out of time.

Settled frames compute, extend and retry orbits synchronously, up to 3 attempts. Formula, setting and iteration changes, and settled work, cancel an outstanding job. A `latest_job_id` discards results that arrive too late, and `extend_inner` polls its cancel flag every 256 iterations. A cancelled job's partial orbit is dropped.

### `WorkerPool` and the `unsafe` boundary

[`crates/xaos-core/src/zoom/worker_pool.rs`](../crates/xaos-core/src/zoom/worker_pool.rs) runs work on persistent OS threads plus the calling thread. It starts them on first use and falls back to sequential execution if spawning fails. `ZoomEngine` limits its pool to 16 threads, the Julia preview to 4, and export uses every available core. Each `RenderWorker` owns an engine and a pool, so gallery thumbnails add another set of threads. Don't call the pool from inside one of its own tasks: `submit_lock` is held until the outer job finishes.

- **Scoped zero-allocation dispatch:** `par_for` erases the lifetime of a stack-allocated `&dyn Fn(usize) + Sync` closure into `ActiveJob::task_fn`, serialized by `submit_lock` with `next_idx` wraparound assertions.
- **Stack base-pointer descriptors:** `par_chunks_mut`, `par_zip_chunks_mut` and `par_samples_and_aux_mut` pass single stack-allocated pointer descriptors (zero per-call `Vec` allocation). Bounds are established before any `unsafe` block, from the slice lengths or with checked arithmetic where several buffers are involved.
- **Dynamic work stealing:** Both workers and the calling thread pull work indices from a single shared `AtomicUsize::fetch_add(1, Ordering::AcqRel)`, balancing variable-cost fractal rows and hybrid P/E-core CPUs.
- **Wakeup & panic safety:** An RAII `WaitGuard` (64-iteration spin followed by `Condvar::wait`) is constructed *before* publishing `remaining` and calling `work_cv.notify_all()`; the last completing worker locks the job mutex before `done_cv.notify_all()` to prevent missed wakeups. Panics in either workers or the caller are captured with `catch_unwind` and re-raised via `resume_unwind` after joining all active work, leaving the pool reusable. All mutex locks recover from poisoning via `.unwrap_or_else(|e| e.into_inner())`.

## Performance optimizations

### Static dispatch and four-lane SIMD

- **Zero dynamic dispatch in inner loops:** `FormulaEvaluator` dispatches via an enum (with `FormulaEvaluator::MandelFast` bypassing generic dispatch entirely for the default Mandelbrot set) and passes `#[inline(always)]` kernel function items into generic scalar and 4-wide `[f64; 4]` lockstep runners so LLVM auto-vectorizes across NEON/AVX2 without `dyn Fn` or function-pointer barriers.
- **8×-unrolled pre-chunk rollback:** `MandelbrotEvaluator` runs 8-step blocks checking bailout once per block and rolls back to `(saved_re, saved_im)` on escape to recover the exact escape iteration and $|z|^2$.
- **Zero-spill 4→2→1 SIMD perturbation cascade:** For `Mandel` in Parameter mode, `evaluate_4_samples_unscaled` keeps hot 4-lane state limited to `(dz_re, dz_im, dc_re, dc_im)`, with no mask or output arrays in the loop. Diverging packets move to 2 lanes (`finish_2_lanes_*`), then to `#[cold] #[inline(never)]` scalar tails.
- **General perturbation lanes:** All other perturbation formulas, and every Julia mode, use `evaluate_4_samples_general_const`, which tracks active lanes with a bitmask and finishes stragglers in cold scalar tails.
- **Exact by design:** Several faster approximations were tried and [rejected](plans/complete/perturbation-and-hidpi-performance.md#evaluated-and-intentionally-rejected-approximations) because they changed iteration counts.
- **Tail lane padding:** Partial 2–3 lane non-periodic batches pad unused lanes with lane 0 to stay on the 4-wide path.

### Split kernels and buffers

Kernels that return orbit state or distance estimates are separate functions, in [`kernels/shared_loop.rs`](../crates/xaos-core/src/fractal/kernels/shared_loop.rs), [`kernels/multibrot.rs`](../crates/xaos-core/src/fractal/kernels/multibrot.rs) and [`perturbation.rs`](../crates/xaos-core/src/fractal/deep/perturbation.rs). Default coloring modes never allocate `SampleAux` and carry no extra live registers in iteration loops. Auxiliary modes pay more than the extra data: they disable solid guessing, boundary tracing, symmetry and interleaved scheduling. Distance estimation runs one pixel at a time, and formulas without an analytic derivative report `dist_est = -1`.

### Cache locality and memory bandwidth

- **Compact DP structures:** 8-byte `DpNode` ring pool (`size * 5`) and flag-separated SoA `AxisPlan` minimize cache misses during per-axis planning.
- **Dirty-gap-bridging `CopySpan`s:** `transfer.rs` merges adjacent clean X spans across dirty holes that Step 3 will overwrite, cutting `copy_from_slice` calls; copying parallelizes across row bands when `width * height >= 400_000 && height >= 256` (a million for pixels copied beside auxiliary data).
- **Dual stack batch queues (`LaneBatch`):** Separate non-periodic (`batch`) and periodic (`peri`) 4-lane stack buffers defer evaluation via `flush_if_last`, flushing only when a solid-guess or periodicity check actually reads the preceding pixel.
- **Horizontal row tiling:** When a pass has fewer rows than threads (or fewer than three times as many at high iteration counts) and `clean_xs.len() >= 256`, `scheduler.rs` splits each row into 2–4 horizontal tiles (`compute_row_samples_tile_into`) to keep all cores saturated.
- **Private column-major band buffers (`cols.rs`):** Writing vertical columns directly into a row-major framebuffer causes cache-line thrashing and false sharing. `calculate_columns_batch` partitions `clean_ys` into `(num_threads * 4).min(n_clean / 16).max(num_threads)` horizontal bands; each worker fills a private column-major buffer (`col_idx * band_len + local_ci`) and the main thread scatters back after the parallel barrier.
- **16×16 cache-tiled transpose (`threed.rs`):** Heightfield columns render into a transposed full-frame scratch buffer, which is then copied to the row-major framebuffer in 16×16 blocks.

### Low-allocation hot paths

- Stack-scratch `BigFixed` `add_into` / `sub_into` / `mul_into` / `square_into` (44-word stack buffer), symmetric squaring ($n(n+1)/2$ products), stack `sub_to_f64`, and allocation-free `is_zero`.
- One `BigFixedComplexScratch` per orbit extension, so no orbit iteration allocates, even for `Mandel9`.
- Single-compare BLA fast reject (`dz_mag2 < bla.max_r_z_sq`) skipping tree traversal when outside all skip radii.
- Stack-descriptor `WorkerPool` chunk helpers and recycled `CompletedFrame` RGBA buffers.

### Coloring and filter fast paths

- **Division-free Lemire `fast_mod_cycle`:** Replaces hardware integer `% cycle_len` with a single `u128` multiply-shift; `exterior_raw` skips redundant multiplies on pre-wrapped adjacent LUT indices and blends using 8-bit fixed-point weights (`w = (t * 256.0) as u32`, `>> 8`).
- **Cached sRGB→linear LUT:** `oklab.rs` caches a `OnceLock<[f32; 256]>` decode table shared by perceptual blending and linear-RGB antialiasing. Converting back to sRGB still calls `powf` for each channel.
- **Linear-time gradient LUT build:** `lut.rs` advances a monotonic segment cursor `seg` across sorted stops in $`O(\mathrm{lut\_size} + \mathrm{n\_stops})`$ time.
- **Incremental DP `TrueColor` reuse:** While colors stay the same between frames, `ZoomEngine` copies reused `TrueColor` spans alongside samples and resolves only dirty rows/columns. Any palette, phase or coloring change resolves the whole frame, as does distance-estimate coloring. On `discrete_zero_phase` (`OutColorMode::Iter` at phase `0`), it intentionally falls back to sequential parallel `resolve_pixels()` because single-LUT writes beat 4K span-copy bandwidth.
- **Zero-copy identity filter passthrough:** When no filters are active and `mapping.is_identity_image_stage()` is true, `FilterPipeline::passthrough_if_identity` skips copying `engine.pixels()` through `out_pixels` so RGBA8 packing reads directly from `engine.pixels()`.
- **Filter fast paths:** Single-pass fused `MotionBlurFilter` (`par_zip_chunks_mut`) and automatic skipping of wasted `Antialias`/`Edge`/`Emboss` passes whenever `Stereogram` or `Starfield` overwrite pixels from samples. Emboss and the XaoS edge modes also skip `Antialias`.

## Scripting runtime and GUI

### Scripting layers

1. **Runtime-independent core (`crates/xaos-core/src/scripting/`):**
   - `ScriptHost` trait decouples script commands from concrete state, implemented by `SessionScriptHost` for the live session and for the scratch session of a dry run.
   - `VirtualClock` stores concurrent `MorphTrack` entries (`Sleep`, `ViewMorph`, `JuliaMorph`, `AngleMorph`, `LineMorph`, `WaitComplete`) in an arena, returning `WaitHandle` tokens so animations are frame-rate-independent and scrubbable.
   - `SessionRecorder` turns the changes between frames into a replayable script: a `setScene` with every setting, then changed settings and morphs.
2. **Embedded Boa runtime (`crates/xaos-headless/src/scripting/`):**
   - Takes the locale as text, and looks up translations and tutorials in `xaos-headless`, so it doesn't depend on the GUI.
   - Runs ES2023+ JavaScript inside `boa_engine` with loop-iteration, recursion, and stack sandbox limits.
   - Maintains isolated contexts and bridges (`script_ctx`/`bridge` for tutorials and scripts vs `repl_ctx`/`repl_bridge` for the interactive JS console).
   - Maps `VirtualClock` `WaitHandle` tokens to Boa `JsPromise` `ResolvingFunctions` so `await` and `Promise.all([...])` work natively.
   - Reports a script that ends in a rejected promise as an error, which Boa itself does not do.
   - Estimates total tutorial runtime (`estimate_script_duration`) by running against a scratch session and jumping directly by `clock.next_event_dt()` (capped at `MAX_DRY_RUN_EVENTS = 20_000`, `MAX_DRY_RUN_DURATION_SECS = 3_600.0`, and a wall-clock cap of `500 ms`, or `20 s` in debug builds).
   - Implements deterministic `seek` by replaying from `t = 0` via `next_event_dt()` jumps capped at `target_secs`.
   - Setters merge their argument into the current scene with the same code that opens a position, so both accept the same settings and report the same errors.
   - `selectFormula` and the `formula` setting take a name or the text of a user formula, which is compiled at once. Invalid text throws.

### UI registries and localization

- **Commands (`commands.rs`):** The `CommandRegistry` supplies labels, shortcuts and dispatch across native `muda` menus on macOS, the egui menu bar elsewhere, keyboard handlers, and the `Cmd/Ctrl+K` command palette. Printable keys, with or without Shift, don't trigger commands while a text input has focus.
- **Menus (`menu_layout.rs`):** `menus` lists the menus of a platform as command IDs, and `item_state` says whether an item is enabled or checked. The native menu and the drawn one use both, so they can't differ. The native one is updated at the end of each frame.
- **Extension registries (`gui/registry.rs`):**
  - `InspectorRegistry`: Registers eight sections across seven desktop tabs. WASM omits Export. The application draws the eighth tab, `Settings`, itself, because settings aren't part of the session.
  - `OverlayRegistry`: Pluggable `CanvasOverlay` painters over the fractal canvas.
  - `DropRegistry`: Routes `.pal` / `.toml` files to `PaletteDropHandler`. `XaosApp::dispatch_dropped_file` first opens positions, scripts and exported PNGs with `FractalFile` in [files.rs](../crates/xaos-headless/src/files.rs), which the command line uses too.
- **Localization (`i18n/mod.rs`):** Loads Fluent (`main.ftl`) bundles for 29 locales, detects the system locale and falls back to `en-US`, then to the English text at the call site. Without the `i18n` feature, a stub returns that call-site text. Changing the locale at runtime rebuilds the native macOS menu. Some toast messages are [still English-only](plans/loose-ends.md#6-some-messages-are-english-only). See [how to add text or a locale](development.md#add-interface-text-or-a-locale).

## Offline rendering and export

Export renders at any size without the interactive engine. It shares `SessionController`, the formula and perturbation evaluators, palettes and filters with the GUI, but evaluates every output pixel itself. It never uses `ZoomEngine`, solid guessing or boundary tracing. See the [user guide](user-guide.md#offline-rendering-and-export) for options.

```mermaid
flowchart LR
    CLI["export/cli.rs"] --> Image["export_image"]
    CLI --> Anim["export_animation"]
    GUI["GUI export thread"] --> Image
    GUI --> Anim
    Anim -->|"scene per frame"| Tiled["TiledRenderer"]
    Image --> Tiled
    Tiled -->|"bands or full frame"| Overlay["CpuOverlay"]
    Overlay --> PNG["PNG, EXR or WebP"]
    Overlay -->|"RGBA frames"| Video["ffmpeg pipe"]
```

### Entry points and threads

`xaos-cli` runs `render-image` and `render-anim` on its main thread, without a display. The GUI copies the current scene and overlays to a dedicated `xaos-export` thread, so exploring continues during a render. Both report through `ExportProgress` and stop on a shared `AtomicBool`. The GUI catches a panic in that thread and shows it as a failed export.

### Still images

`TiledRenderer` builds one reference orbit for the whole image, when needed, and then evaluates tiles in order, with rows running in parallel on a worker pool.

- **Precision** follows the spacing between output subsamples, so a large or supersampled image enters perturbation earlier than the same view on screen. Export returns an error when the view's half-extent is below `1e-12` and the formula or plane has no perturbation support.
- **Filters** run on each tile. Tiles carry a 2-pixel halo for filters that read neighbors, or 8 pixels for emboss. Starfield and stereogram use absolute coordinates, so their patterns continue across tiles.
- **Layout** depends on the filter. Normal images use tiles, assembled into bands. Stereograms need full-width rows, and find the entry closest to the viewer on a coarse grid first. The 3D filter needs full-height columns, which are written to a temporary file and read back as rows.
- **Antialiasing** averages subsamples in linear RGB. Filters that read samples use the one at the pixel center. A scene's antialiasing filter sets a minimum of 2×2 or 4×4.
- **Rotation** is evaluated exactly, whatever mode the scene uses.

PNG output streams one band at a time, so memory stays bounded for normal images. EXR and WebP need the full frame. All formats convert the engine's 8-bit display colors: 16-bit PNG and EXR add no precision.

### Scene metadata

Each PNG stores its scene as JSON in a compressed `xaos-json` text chunk, with non-ASCII characters escaped because the chunk is Latin-1. PNGs from the original XaoS have `.xpf` commands in a `Metadata` chunk instead, which can be read but isn't written. Reading stops before the image data and limits the text to 4 MiB, so opening an untrusted PNG never allocates its pixels.

### Animation

`export_animation` runs the script on the same virtual clock as playback, advancing exactly `1 / fps` per frame:

1. Capture the session as a scene. If it differs from the scene in the pixel buffer, render it.
2. Draw the Julia preview if the script shows one. A new seed counts as a changed scene.
3. Apply motion blur for the full frame duration.
4. Composite overlays and write the frame. If the scene and overlays match the previous frame and blur has settled, copy the previous PNG instead.
5. Save the checkpoint, then advance the clock, session and script. `waitComplete()` counts a frame as complete only once blur has settled.

`xaos-render.json` holds a checksum for every finished frame and a hash of everything that affects the output: a renderer revision, the scene, script, image options, frame rate, duration and locale. Resume requires the hash to match, keeps frames up to the first bad checksum, and replays the script from zero. Frames before that point are recalculated only while motion blur is on, because blur depends on earlier pixels. The cached pixels remember which scene they show, so skipped frames can't leave stale content behind.

Video frames go to ffmpeg through a pipe, never through a shell or intermediate files.

### Overlays

`CpuOverlay` draws lines, grids and subtitles with `tiny-skia` and `cosmic-text`, and handles a blanked screen. It paints one band at a time and must match a full-frame paint exactly. Subtitles scale with output size and follow the GUI's panel style. Notifications are not exported.

### Partial output

Images, frames, checkpoints and video are written to a temporary file in the destination folder and renamed when complete. A failed or cancelled export leaves existing files unchanged. A cancelled animation keeps its finished frames for resume.

## Limits and Cargo features

### Capacity limits

For mathematical/algorithmic constants and precision thresholds, see [thresholds and constants](algorithms.md#thresholds-and-constants).

| Constant | Value | Location | Purpose |
| --- | --- | --- | --- |
| Browser `FRAME_BUDGET` | `12 ms` (cooperative) | `gui/render_browser.rs` | Browser evaluation slice; rows, reference work, and filters can exceed it. |
| `MIN_BUDGET` / `MAX_BUDGET` | `6 ms` / `20 ms` | `gui/frame_pace.rs` | Limits of the [deadline](#frame-pacing) for calculating lines during active zooming/panning. |
| `FIRST_PICTURE_LIMIT` | `50 ms` | `gui/render_thread.rs` | How long a picture without an earlier one may take before it is drawn in steps (desktop). |
| `COARSE_PICTURE_TIME` | `40 ms` | `zoom/mod.rs` | Time for the first of these steps. Both together stay within the 100 ms that feel immediate. |
| `INTERACTIVE_SETTLE_DELAY` | `45 ms` | `gui/render_native.rs` | Input-idle delay before running speculative unbudgeted settled passes. |
| `MAX_IN_FLIGHT_ZOOM_GENS` | `2` | `gui/app.rs` | Maximum in-flight desktop zoom generations for render-ahead pipelining. |
| Engine threads | `16` | `zoom/mod.rs` | Upper bound for interactive rendering, including the calling thread. Export is not limited. |
| `MAX_KEYFRAMES` / `MAX_KEYFRAME_BYTES` | `8` / `192 MiB` | `zoom/keyframe.rs` | Dual count and memory ceiling on zoom-out keyframe ring. |
| `HistoryStack` max snapshots | `256` | `nav/history.rs` | Bounded `Arc`-backed undo/redo history depth. |
| `MAX_JSON_DEPTH` | `128` | `scene/json.rs` | Recursive-descent JSON nesting guard. |
| `MAX_SOURCE_LEN` / `MAX_NESTING` / `MAX_OPERATIONS` | `1024` bytes / `64` / `256` | `formula_compiler/mod.rs` | Size of each user formula expression. |
| `MAX_TOASTS` | `6` | `overlay/mod.rs` | Maximum simultaneous expiring toast notifications. |
| `MAX_GRID_LINES_PER_AXIS` | `64` | `overlay/mod.rs` | Pathological draw guard for Cartesian grid overlay. |
| `MAX_DRY_RUN_EVENTS` | `20_000` | `xaos-headless/src/scripting/boa.rs` | Event cap for script duration estimator. |
| `MAX_DRY_RUN_DURATION_SECS` | `3_600.0` s | `xaos-headless/src/scripting/boa.rs` | Simulated time cap for duration estimator (`500 ms` wall cap in release builds). |
| `LOOP_ITERATION_LIMIT` | `200_000` | `xaos-headless/src/scripting/boa.rs` | Loop limit in a script, against runaway loops. |
| `RECURSION_LIMIT` / `STACK_SIZE_LIMIT` | `128` / `4096` | `xaos-headless/src/scripting/boa.rs` | Script call depth and stack size. |
| `MAX_METADATA` | `4 MiB` | `export/png_io.rs` | Embedded scene size, on export and import. |
| Export size | `65536` px per side | `export/mod.rs` | Tile size is limited to `4096`. |
| `max_frames` | `216_000` | `export/anim.rs` | Default animation length limit, one hour at 60 fps. |

### Cargo features

Native `xaos-core` uses only `std`. WASM builds use `web-time` in the core and browser dependencies in `xaos-web`.

| Feature | Of | Default | Enables |
| --- | --- | --- | --- |
| `gui` | `xaos-gui` | Yes | `eframe`/`egui` with `wgpu` and AccessKit for screen readers, `muda` native menus on macOS, and `rfd` file dialogs. |
| `clipboard` | `xaos-gui` | Yes | `arboard` clipboard integration. |
| `cli` | `xaos-headless` | Yes | The `xaos-cli` program and `clap`. Turns on `scripting` and `export`. |
| `i18n` | `xaos-headless` | Yes | `fluent-bundle`, `unic-langid`, and `sys-locale`. |
| `scripting` | `xaos-headless` | Yes | Boa, except in browsers. |
| `export` | `xaos-headless` | Yes | Tiled/streaming PNG, embedded scenes, tiny-skia and cosmic-text overlays, resumable animation, and ffmpeg piping. |
| `hdr` | `xaos-headless` | No | Linear-float EXR converted from engine display colors. |
| `extra-formats` | `xaos-headless` | No | Lossless WebP image output. |

`xaos-gui` passes on every feature of `xaos-headless` except `cli`.

`./dev check` builds each supported combination. See [Choose checks](development.md#choose-checks).
