# xaos-rs Feature Roadmap & Implementation Plans

This directory contains modernized implementation plans for bringing all remaining features of [XaoS](https://github.com/xaos-project/XaoS) (referenced from the local `XaoS/` checkout) into `xaos-rs`.

Rather than translating C/C++ code verbatim, each plan applies the same engineering standards already established in the `xaos-rs` zooming engine:

- **Zero global mutable state** (replacing XaoS's `cfractalc`, `cformula`, `cpalette`, `cimage`, and static parser globals).
- **Data-oriented, cache-dense layouts** (Structure-of-Arrays buffers, compact `FractalSample`, opt-in auxiliary buffers).
- **4-wide SIMD batching & `WorkerPool` parallelism** across formulas, user-defined bytecode, filters, and export.
- **Deep-zoom awareness** (`BigFixed` coordinates and perturbation/BLA up to span `1e-250` wherever mathematically applicable).
- **UI built first and grown incrementally**: Plan [01](01-desktop-gui-and-i18n.md) establishes the workspace split and a modern canvas-first `eframe`/`egui` studio shell (full-bleed viewport, Zen Mode, clickable telemetry HUD pill, 5-tab collapsible Inspector sidebar, lean `muda` OS menu bar, and `Cmd/Ctrl+K` Command Palette) around the existing Mandelbrot engine. Plans [02](02-formula-engine-and-fractal-library.md)–[08](08-user-formula-compiler.md) each plug in their own Inspector sections, drawers, canvas tools/overlays, commands, and drag-and-drop handlers as features are built.
- **Pure-`std` zero-dependency core** inside a Cargo workspace (`crates/xaos-core`, `crates/xaos-desktop`, and later `crates/xaos-web`) introduced at Plan [01](01-desktop-gui-and-i18n.md) so optional UI, export, JIT, scripting, i18n, WASM, and networking dependencies never bloat the core.

## Plan Index

| Plan | Title | Scope | Dependencies |
| --- | --- | --- | --- |
| [01](01-desktop-gui-and-i18n.md) | Desktop GUI & i18n | Cargo workspace split, `SessionState`/`SessionController`, dedicated render thread, canvas-first `eframe`/`egui` (`wgpu`) studio shell (Zen Mode, clickable HUD pill, 5-tab Inspector sidebar, rotatable Zoom Box, lean `muda` OS menu bar + `Cmd/Ctrl+K` palette, `rfd`/`arboard`), initial `View`/`Color`/`Effects & Quality` sections, HiDPI, `--speedtest`, Fluent i18n (expanded by 02–08) | Current `xaos-rs` core |
| [02](02-formula-engine-and-fractal-library.md) | Formula Engine & Fractal Library | All 31 built-in formulas, Mandelbrot↔Julia + live Julia Explorer (PiP/Split View), Orbit Inspector, `z0_offset`, 7 complex planes, generalized symmetries & perturbation/BLA + `Fractal` tab gallery | [01](01-desktop-gui-and-i18n.md) |
| [03](03-coloring-modes-and-palette-system.md) | Coloring Modes & Palette System | 12 outcoloring, 11 incoloring, 14 truecolor modes, opt-in `SampleAux`, distance estimation, Oklab/Oklch, seeded palettes, cycling + Ultra Fractal-style visual Gradient Editor in `Color` tab | [01](01-desktop-gui-and-i18n.md), [02](02-formula-engine-and-fractal-library.md) |
| [04](04-image-filter-pipeline.md) | Image Filter Pipeline | Rotation, adaptive/SSAA antialiasing, dynamic resolution, Edge/Sobel, Emboss, Pseudo-3D, SIRDS Stereogram, Motion Blur, Starfield + modifier-style Effects Stack in `Effects & Quality` tab | [01](01-desktop-gui-and-i18n.md), [02](02-formula-engine-and-fractal-library.md), [03](03-coloring-modes-and-palette-system.md) |
| [05](05-navigation-autopilot-and-history.md) | Navigation, Autopilot & History | Extends `SessionController` with drag-rotate, fixed-step zoom, mid-frame cancel, sample-space Autopilot, `Arc` Undo/Redo filmstrip, thumbnail bookmarks, `BigFixed` composited overlays, URL sharing, `config.toml` + `View` tab & Prefs UI | [01](01-desktop-gui-and-i18n.md), [02](02-formula-engine-and-fractal-library.md), [04](04-image-filter-pipeline.md) |
| [06](06-js-scripting-json-scenes-and-tutorials.md) | JS Scripting, JSON Scenes & Tutorials | `.xaos.json` scenes (lossless `BigFixed`), embedded `boa_engine` JavaScript (+ browser-native WASM), virtual-clock Promise scheduler, `.js` recording, bundled converted XaoS examples/tutorials/translations, JS Console drawer & Tutorial playback bar | [01](01-desktop-gui-and-i18n.md)–[05](05-navigation-autopilot-and-history.md) |
| [07](07-offline-rendering-and-export.md) | Offline Rendering & Export | High-res tiled PNG (embedded `.xaos.json` metadata), optional 16-bit/WebP/EXR, headless CLI `.js` animation renderer, `ffmpeg` pipe + Export section & live crop overlay | [01](01-desktop-gui-and-i18n.md), [04](04-image-filter-pipeline.md), [05](05-navigation-autopilot-and-history.md), [06](06-js-scripting-json-scenes-and-tutorials.md) |
| [08](08-user-formula-compiler.md) | User Formula & Ultra Fractal Compiler | Inline XaoS expressions + Ultra Fractal `.ufm` (expanding to `.ucl`/`.uxf`/`.ugr`/`.ulb`), fused `FormulaIr`, 4-wide SIMD VM & optional Cranelift JIT (Gnofract 4D ref) + live formula editor in `Fractal` tab | [01](01-desktop-gui-and-i18n.md), [02](02-formula-engine-and-fractal-library.md), [03](03-coloring-modes-and-palette-system.md), [06](06-js-scripting-json-scenes-and-tutorials.md) |
| [09](09-web-wasm-platform.md) | Web (WASM) Platform | `wasm32` `+simd128` build, `web-time`, coordinator Web Worker + `SharedArrayBuffer` fallback, URL sync, browser-native JS scripting, `trunk` static deploy | [01](01-desktop-gui-and-i18n.md), [05](05-navigation-autopilot-and-history.md), [06](06-js-scripting-json-scenes-and-tutorials.md), [07](07-offline-rendering-and-export.md), [08](08-user-formula-compiler.md) |
| [10](10-mobile-touch-platform.md) | Mobile & Touch Platform | Pure-`std` multi-touch gesture recognizer, responsive `< 720 px` bottom-sheet Inspector UI, Android (`android-activity`) & mobile browser targets | [01](01-desktop-gui-and-i18n.md), [05](05-navigation-autopilot-and-history.md), [09](09-web-wasm-platform.md) |
| [11](11-community-hub.md) | Optional Community Hub | Strictly opt-in `--features community` `reqwest` client for `XaoS/server` gallery, classroom rooms (6-char codes), and non-WASM LAN UDP discovery | [01](01-desktop-gui-and-i18n.md), [06](06-js-scripting-json-scenes-and-tutorials.md), [07](07-offline-rendering-and-export.md) |
| [12](12-gpu-compute-backend.md) | Heterogeneous CPU/GPU Compute & Deep Zoom | Opt-in `wgpu`/WGSL 4-regime precision ladder (`f32`, `df64`, `f32`/`FloatExp32` perturbation+BLA to `1e-250`+), VRAM DP reuse, and adaptive CPU/GPU `HybridScheduler` with cooperative tile work-stealing | [01](01-desktop-gui-and-i18n.md)–[04](04-image-filter-pipeline.md) |
| [13](13-autodiff-perturbation-compiler.md) | Autodiff Perturbation, BLA & WGSL Compiler | `BigFixed` reference VM, symbolic delta cancellation, forward-mode 2D dual autodiff emitting `BlaTable`/`RealBlaTable` + DE, and dynamic WGSL codegen for arbitrary user/`.ufm` formulas | [02](02-formula-engine-and-fractal-library.md), [08](08-user-formula-compiler.md), [12](12-gpu-compute-backend.md) |
| [14](14-log-polar-cinema-and-timeline.md) | Log-Polar Cinema & Bidirectional Timeline | Exponential-map strip renderer (100×–500× fewer evals for 4K60 deep-zoom video) + visual `VirtualClock` dope-sheet round-tripping cleanly with `.js` tour scripts | [03](03-coloring-modes-and-palette-system.md), [04](04-image-filter-pipeline.md), [06](06-js-scripting-json-scenes-and-tutorials.md), [07](07-offline-rendering-and-export.md) |
| [15](15-complex-dynamics-microscope-and-sonification.md) | Complex-Dynamics Microscope & Sonification | Box-period detector & `BigFixed` Newton–Raphson nucleus/Misiurewicz solver, rational external rays & equipotentials in `OverlayScene`, and pure-`std` orbit sonification (`cpal`/WebAudio) | [02](02-formula-engine-and-fractal-library.md), [05](05-navigation-autopilot-and-history.md) |
| [16](16-webgpu-playground-and-executable-pngs.md) | WebGPU Playground & Executable PNGs | Self-contained `zTXt`/`iTXt` PNG cartridges (scene + tour + formula) with zip-bomb/sandbox guards, 3-tier WebGPU/COOP-COEP/WASM browser playground, and `?embed=1` widget | [06](06-js-scripting-json-scenes-and-tutorials.md), [07](07-offline-rendering-and-export.md), [09](09-web-wasm-platform.md), [12](12-gpu-compute-backend.md) |

## Dependency Graph

```mermaid
flowchart TD
    Core["Current xaos-rs core (ZoomEngine, BigFixed, WorkerPool)"] --> P01["01 Desktop GUI & i18n (canvas-first studio shell)"]
    Core --> P02["02 Formula Engine"]
    P01 -.->|"Fractal tab + Julia Explorer"| P02
    P02 --> P03["03 Coloring & Palettes"]
    P01 -.->|"Color tab Gradient Editor"| P03
    P02 --> P04["04 Image Filter Pipeline"]
    P03 --> P04
    P01 -.->|"Effects Stack"| P04
    P02 --> P05["05 Navigation, Autopilot & History"]
    P01 -.->|"View tab + Overlays"| P05
    P04 --> P05
    P03 --> P06["06 JS Scripting & JSON Scenes"]
    P01 -.->|"Playback bar + JS Console"| P06
    P05 --> P06
    P01 -.->|"Export + Crop overlay"| P07["07 Offline Render & Export"]
    P04 --> P07
    P06 --> P07
    P02 --> P08["08 Formula & UF Compiler"]
    P03 -.->|".ucl / .ugr"| P08
    P01 -.->|"Fractal tab code editor"| P08
    P06 -.->|"JS / JSON hooks"| P08
    P01 --> P09["09 Web (WASM) Platform"]
    P05 --> P09
    P06 --> P09
    P07 --> P09
    P08 --> P09
    P09 --> P10["10 Mobile & Touch"]
    P05 --> P10
    P01 -.->|"community drawer"| P11["11 Optional Community Hub"]
    P06 --> P11
    P07 --> P11
```

## Recommended Rust Crate Stack & Cargo Feature Architecture

To keep the core simulation engine fast to compile, easy to audit, and portable to WebAssembly, `xaos_rs` should remain **pure `std` with zero required dependencies** by default, layering optional crates via Cargo features (or splitting into workspace crates once Plans 07–09 land).

| Domain | Recommended Crate(s) | Cargo Feature | Rationale & Key Alternatives |
| --- | --- | --- | --- |
| **Desktop GUI** (01) | `eframe` / `egui` (`wgpu` backend) + `muda` (lean native OS menu bar) + `rfd` (native file dialogs) + `arboard` (clipboard); lightweight fallback `winit` + `softbuffer` | `gui` / `gui-minimal` | `egui` excels at full-bleed GPU-textured canvases, clickable HUD pills, rotatable zoom boxes, crop overlays, draggable gradient stop editors, modifier stacks, and shares UI code directly with WASM (09). Alternatives compared in Plan 01: `iced`, `slint`, `tauri`. |
| **i18n** (01) | `fluent-bundle`, `unic-langid`, `sys-locale` (+ optional `i18n-embed`) | `i18n` | Industry-standard Rust localization with plural/number formatting; build-time importer converts XaoS's `i18n/*.ts` and `catalogs/*.cat`. |
| **Core Engine** (02, 03, 04) | **Pure `std`** (optional `wide` or `pulp` for explicit portable SIMD) | default / `simd` | Matches `BigFixed` & `WorkerPool`; avoids AoS `num-complex` overhead so `[f64; 4]` SoA loops auto-vectorize cleanly; `wide`/`pulp` guarantees explicit SIMD across targets. |
| **Color Spaces** (03) | **Pure `std`** Oklab/Oklch (~40 LOC) | default | Avoids pulling a large dependency for a tiny matrix/cube-root transform. Alternative: `palette` crate if full CIE/sRGB/Lab tooling is later desired. |
| **CLI** (01, 05, 07) | `clap` (derive) | `cli` | Clean subcommands (`render-image`, `render-anim`, `eval`, `--speedtest`, `--zoom-to`, `--goto`, `--scene`). |
| **Config & URL Sharing** (05) | `serde`, `toml`, `directories`, `url` | `config` | Cross-platform config directories, typed `config.toml`, and `xaos.app`-compatible URL query encoding. |
| **JSON Scenes & JS Scripting** (06) | `serde`, `serde_json` (`.xaos.json`); **`boa_engine`** (pure Rust); `include_dir` (bundled converted XaoS assets); browser JS via `wasm-bindgen` | `scene`, `scripting`, `bundled-assets` | Replaces legacy XPL with versioned JSON (lossless `BigFixed` strings) and sandboxed ES2023+ JS (`boa_engine` locked in; zero C build deps) with virtual-clock Promises and `.d.ts` typing. |
| **Headless 2D & Text Overlays** (05, 06, 07) | `tiny-skia`, `cosmic-text` | `overlay-cpu` / `export` | Anti-aliased tutorial vector lines, Cartesian grid, and full Unicode/CJK/RTL text shaping onto CPU pixel buffers (works in headless renders with no GPU/GUI). |
| **Still & Animation Export** (07) | `png` (with `tEXt`/`zTXt` JSON metadata embedding); optional `exr` (HDR); external `ffmpeg` via `std::process::Command` | `export` / `hdr` | Pure Rust, zero C build deps. Optional `image` crate (selective features such as `webp`) if additional output formats are needed. |
| **User Formula & UF Compiler** (08) | **Pure `std`** `.ufm`/`.ucl`/`.uxf` parser + fused IR + 4-wide `[f64; 4]` SIMD VM; optional `cranelift-jit` + `cranelift-frontend`; optional `ariadne` | default / `jit` | In-process Rust VM (WASM-safe) + Cranelift JIT — avoids Gnofract 4D's external `gcc` dependency while supporting Ultra Fractal formula libraries. |
| **WebAssembly** (09) | `wasm-bindgen`, `web-sys`, `js-sys`, `web-time`, `trunk`, `eframe` (WebGL2/WebGPU), coordinator Web Worker + `SharedArrayBuffer` workers (or `wasm-bindgen-rayon`), `console_error_panic_hook` | `wasm` / `wasm-threads` | Compiles `xaos-core` with `+simd128` to a ~1–2 MB WASM bundle (vs. 20+ MB Qt-for-WebAssembly); `web-time` prevents `std::time::Instant` panics on `wasm32`. |
| **Mobile & Touch** (10) | Pure-`std` `TouchGestureRecognizer`; `winit` / `android-activity` + `cargo-ndk` | `mobile` | Shared `eframe`/`egui` responsive layout (`< 720 px` bottom sheet) across mobile web and native Android/iOS. |
| **Community Hub** (11) | `reqwest`, `serde_json`, `std::net::UdpSocket` (non-WASM LAN discovery) | `community` | Single `reqwest` API works across native and WASM (`fetch`); strictly opt-in so default builds remain offline-first. |
| **Testing & Benchmarks** | `criterion`, `proptest` | `dev-dependencies` | Regression benchmarks for SIMD/BLA/filters and property tests for `BigFixed`, plane transforms, and JSON scene round-trips. |

## XaoS Coverage Audit

Every subsystem under `XaoS/` is accounted for below:

| XaoS Source Path | Status | Notes / Target Plan |
| --- | --- | --- |
| `src/engine/zoom.cpp`, `zoomd.h`, `include/zoom.h` | **Ported & Modernized** | `src/zoom/` (SoA DP, 8-byte nodes, persistent `WorkerPool`, keyframes, perturbation/BLA) |
| `src/engine/btrace.cpp`, `btraced.h`, `include/btrace.h` | **Ported & Modernized** | `src/btrace.rs` (striped parallel FIFO tracing + SIMD batches) |
| `src/ui/*`, `src/ui-hlp/menu.cpp`, `src/util/xmenu.cpp`, `i18n/*` | **Planned (Step 1)** | Modern canvas-first studio shell & i18n built first and expanded by 02–08 → [01](01-desktop-gui-and-i18n.md) |
| `src/engine/formulas.cpp` (Mandelbrot), `docalc.h` | **Partial (Mandelbrot)** | Remaining 30 formulas → [02](02-formula-engine-and-fractal-library.md); coloring modes → [03](03-coloring-modes-and-palette-system.md) |
| `src/engine/calculate.h`, `fractal.cpp`, `plane.cpp` | **Planned** | [02](02-formula-engine-and-fractal-library.md) |
| `src/engine/julia.cpp`, `julia.h`, `subwindow.cpp` | **Planned** | [02](02-formula-engine-and-fractal-library.md) |
| `src/util/palette.cpp` | **Partial (3 presets + cycling)** | Seeded generators, shifts, editor, config I/O → [03](03-coloring-modes-and-palette-system.md) |
| `src/engine/filter.cpp`, `anti.cpp`, `blur.cpp`, `edge.cpp`, `edge2.cpp`, `emboss.cpp`, `3d.cpp`, `stereogram.cpp`, `star.cpp`, `rotate.cpp` | **Planned** | [04](04-image-filter-pipeline.md) |
| `src/engine/interlace.cpp` | **Superseded** | Progressive dynamic resolution in [04](04-image-filter-pipeline.md) |
| `src/engine/itersmall.cpp`, `palettef.cpp`, `include/c256.h`, `hicolor.h`, `true24.h`, `bitmap_filter`, `fixedcolor_filter`, `truecolor_filter` | **Intentionally Retired** | Obsolete 8/16/24-bit indexed display adapters; superseded by native `FractalSample` + 32-bit truecolor |
| `src/ui-hlp/autopilot.cpp`, `autod.h`, `ui_helper.cpp`, `wstack.cpp`, `messg.cpp` | **Partial (kinematics)** | Remainder → [05](05-navigation-autopilot-and-history.md) |
| `src/ui-hlp/play.cpp`, `playtext.cpp`, `save.cpp`, `src/util/catalog.cpp`, `tutorial/*`, `examples/*`, `catalogs/*` | **Replaced / Planned** | Superseded by `.xaos.json` + embedded JS (optional offline asset converter) → [06](06-js-scripting-json-scenes-and-tutorials.md) |
| `src/ui-hlp/render.cpp`, `src/ui/image_qt.cpp` | **Planned** | [07](07-offline-rendering-and-export.md) |
| `src/sffe/*`, `src/formeval/*` | **Planned** | Safe pure-Rust inline + Ultra Fractal compiler → [08](08-user-formula-compiler.md) |
| `Dockerfile.wasm`, `tools/compile-xaos-web`, `tools/postprocess-web` | **Planned** | [09](09-web-wasm-platform.md) |
| `src/ui-mobile/*` (touch & compact UI) | **Planned** | [10](10-mobile-touch-platform.md) |
| `src/ui-mobile/*` (gallery/rooms client), `server/*` | **Planned (opt-in)** | [11](11-community-hub.md) |
| `src/util/thread.cpp`, `timers.cpp` | **Superseded** | Pure-Rust `WorkerPool` + `std::time::Instant` |
