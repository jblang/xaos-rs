# xaos-rs roadmap

Use this index to find the plan for a change. Each plan records the original design and its status. For shipped behavior, check the [usage guide](../usage.md), [browser limitations](../../crates/xaos-web/README.md) and [architecture](../architecture.md) against the source and tests. References to upstream paths assume an optional local [XaoS](https://github.com/xaos-project/XaoS) checkout.

Keep state local to sessions and renderers. Preserve exact deep-zoom coordinates, cached samples, optional auxiliary buffers and parity between scalar and four-lane evaluation. Keep native core dependencies limited to the standard library. See the [architectural invariants](../architecture.md#1-workspace-boundaries--architectural-invariants) before extending the engine.

## Plan Index

The desktop milestones through export are implemented. The browser studio runs on one thread. [Remaining browser work](08-web-wasm-platform.md#remaining-plan-08-work) includes workers, scripting and persistence. The [export implementation notes](07-offline-rendering-and-export.md#implementation-notes) describe format and precision limits.

| Plan | Status | Scope | Dependencies |
| --- | --- | --- | --- |
| [01](01-desktop-gui-and-i18n.md) | Completed | Desktop studio, commands, Inspector, localization and render thread | Current `xaos-rs` core |
| [02](02-formula-engine-and-fractal-library.md) | Completed | 32 built-in formulas, 7 planes, Julia Explorer, orbits and deep zoom | [01](01-desktop-gui-and-i18n.md) |
| [03](03-coloring-modes-and-palette-system.md) | Completed | Coloring modes, distance estimation, palettes and gradient editor | [01](01-desktop-gui-and-i18n.md), [02](02-formula-engine-and-fractal-library.md) |
| [04](04-image-filter-pipeline.md) | Completed | Rotation, antialiasing, dynamic resolution and image filters | [01](01-desktop-gui-and-i18n.md), [02](02-formula-engine-and-fractal-library.md), [03](03-coloring-modes-and-palette-system.md) |
| [05](05-navigation-autopilot-and-history.md) | Completed | Navigation, autopilot, history, bookmarks, overlays, position URLs and preferences | [01](01-desktop-gui-and-i18n.md), [02](02-formula-engine-and-fractal-library.md), [04](04-image-filter-pipeline.md) |
| [06](06-js-scripting-json-scenes-and-tutorials.md) | Completed | JavaScript, recording, JSON scenes, bundled examples and tutorials | [01](01-desktop-gui-and-i18n.md)–[05](05-navigation-autopilot-and-history.md) |
| [07](07-offline-rendering-and-export.md) | Implemented | Tiled still images, PNG metadata, resumable animation and video export | [01](01-desktop-gui-and-i18n.md), [04](04-image-filter-pipeline.md), [05](05-navigation-autopilot-and-history.md), [06](06-js-scripting-json-scenes-and-tutorials.md) |
| [08](08-web-wasm-platform.md) | Single-threaded milestone complete | Shared browser studio, WebGL2 display and cooperative rendering | [01](01-desktop-gui-and-i18n.md), [05](05-navigation-autopilot-and-history.md), [06](06-js-scripting-json-scenes-and-tutorials.md), [07](07-offline-rendering-and-export.md) |
| [09](09-user-formula-compiler.md) | Planned | User expressions and Ultra Fractal compiler | [01](01-desktop-gui-and-i18n.md), [02](02-formula-engine-and-fractal-library.md), [03](03-coloring-modes-and-palette-system.md), [06](06-js-scripting-json-scenes-and-tutorials.md) |
| [10](10-mobile-touch-platform.md) | Planned | Mobile platforms, touch gestures and responsive controls | [01](01-desktop-gui-and-i18n.md), [05](05-navigation-autopilot-and-history.md), [08](08-web-wasm-platform.md) |
| [11](11-community-hub.md) | Planned | Optional community gallery, classroom sharing and LAN discovery | [01](01-desktop-gui-and-i18n.md), [06](06-js-scripting-json-scenes-and-tutorials.md), [07](07-offline-rendering-and-export.md) |
| [12](12-gpu-compute-backend.md) | Planned | CPU/GPU scheduling and deep-zoom compute | [01](01-desktop-gui-and-i18n.md)–[04](04-image-filter-pipeline.md) |
| [13](13-autodiff-perturbation-compiler.md) | Planned | Autodiff, perturbation and shader generation for user formulas | [02](02-formula-engine-and-fractal-library.md), [09](09-user-formula-compiler.md), [12](12-gpu-compute-backend.md) |
| [14](14-log-polar-cinema-and-timeline.md) | Planned | Log-polar cinema export and timeline editor | [03](03-coloring-modes-and-palette-system.md), [04](04-image-filter-pipeline.md), [06](06-js-scripting-json-scenes-and-tutorials.md), [07](07-offline-rendering-and-export.md) |
| [15](15-complex-dynamics-microscope-and-sonification.md) | Planned | Complex dynamics tools, external rays and sonification | [02](02-formula-engine-and-fractal-library.md), [05](05-navigation-autopilot-and-history.md) |
| [16](16-webgpu-playground-and-executable-pngs.md) | Planned | WebGPU playground, embeddable explorer and executable PNGs | [06](06-js-scripting-json-scenes-and-tutorials.md), [07](07-offline-rendering-and-export.md), [08](08-web-wasm-platform.md), [12](12-gpu-compute-backend.md) |

The [first](code-review-remediation.md) and [second](code-review-remediation-2.md) review passes are complete. The [first performance pass](performance-tuning.md) is complete. [Performance pass 2](performance-tuning-2.md) records phases 1–3 as complete and phase 4 as pending. [HANDOFF.md](HANDOFF.md) describes an earlier revision. [Loose ends](loose-ends.md) lists small open fixes that belong to no numbered plan.

## Dependency Graph

Arrows show the main dependencies. The table lists all prerequisites, including shared earlier milestones.

```mermaid
flowchart TD
    Core["Core engine"] --> P01["01 Desktop studio"]
    P01 --> P02["02 Formulas"]
    P02 --> P03["03 Coloring"]
    P03 --> P04["04 Filters"]
    P04 --> P05["05 Navigation"]
    P05 --> P06["06 Scripts and scenes"]
    P06 --> P07["07 Export"]
    P07 --> P08["08 Browser studio"]
    P06 --> P09["09 Formula compiler"]
    P08 --> P10["10 Mobile"]
    P07 --> P11["11 Community"]
    P04 --> P12["12 GPU compute"]
    P09 --> P13["13 Autodiff"]
    P12 --> P13
    P07 --> P14["14 Cinema and timeline"]
    P05 --> P15["15 Dynamics and sound"]
    P08 --> P16["16 WebGPU and PNGs"]
    P12 --> P16
```

## XaoS Coverage Audit

This maps upstream subsystems to the Rust implementation or the plan tracking remaining work. Individual plans describe differences from the original XaoS behavior.

| Upstream paths | Rust coverage |
| --- | --- |
| `src/engine/zoom.cpp`, `btrace.cpp`, `src/util/thread.cpp`, `timers.cpp` | [Zoom engine](../../crates/xaos-core/src/zoom), [boundary tracing](../../crates/xaos-core/src/btrace.rs), portable clock and native/serial executors |
| `src/ui/`, `src/ui-hlp/menu.cpp`, `src/util/xmenu.cpp`, `i18n/` | Desktop studio and localization in [Plan 01](01-desktop-gui-and-i18n.md) |
| `src/engine/formulas.cpp`, `calculate.h`, `fractal.cpp`, `plane.cpp`, `julia.cpp`, `subwindow.cpp` | [Formula library](../formulas.md), planes and Julia Explorer |
| `src/util/palette.cpp`, `src/engine/docalc.h` | [Coloring and palettes](03-coloring-modes-and-palette-system.md) |
| `src/engine/filter.cpp` and individual effects, `interlace.cpp` | [Filter pipeline](04-image-filter-pipeline.md) and dynamic resolution |
| Indexed display paths including `itersmall.cpp`, `palettef.cpp`, `c256.h`, `hicolor.h` and `true24.h` | Retired in favor of cached samples and truecolor output |
| `src/ui-hlp/autopilot.cpp`, `ui_helper.cpp`, `wstack.cpp`, `messg.cpp` | [Session, navigation and overlays](05-navigation-autopilot-and-history.md) |
| `src/ui-hlp/play.cpp`, `playtext.cpp`, `save.cpp`, `src/util/catalog.cpp`, `tutorial/`, `examples/`, `catalogs/` | [JSON scenes and JavaScript](../usage.md#scenes-and-scripting) with [offline asset conversion](../agent-workflows.md#generated-files) |
| `src/ui-hlp/render.cpp`, `src/ui/image_qt.cpp` | [Offline rendering and export](../usage.md#offline-rendering-and-export) |
| `Dockerfile.wasm`, `tools/compile-xaos-web`, `tools/postprocess-web` | [Single-threaded browser build](../../crates/xaos-web/README.md) using Trunk |
| `src/sffe/`, `src/formeval/` | Planned [formula compiler](09-user-formula-compiler.md) |
| `src/ui-mobile/`, `server/` | Planned [mobile UI](10-mobile-touch-platform.md) and [optional community hub](11-community-hub.md) |

## Recommended Rust Crate Stack & Cargo Feature Architecture

**Historical design proposals.** This table preserves the original alternatives, including feature names and dependencies that were never adopted. Use the [current feature list](../architecture.md#cargo-features) and [desktop manifest](../../crates/xaos-desktop/Cargo.toml) for build commands.

| Domain | Recommended Crate(s) | Cargo Feature | Rationale & Key Alternatives |
| --- | --- | --- | --- |
| **Desktop GUI** (01) | `eframe` / `egui` (`wgpu` backend) + `muda` (lean native OS menu bar) + `rfd` (native file dialogs) + `arboard` (clipboard); lightweight fallback `winit` + `softbuffer` | `gui` / `gui-minimal` | `egui` excels at full-bleed GPU-textured canvases, clickable HUD pills, rotatable zoom boxes, crop overlays, draggable gradient stop editors, modifier stacks, and shares UI code directly with WASM (08). Alternatives compared in Plan 01: `iced`, `slint`, `tauri`. |
| **i18n** (01) | `fluent-bundle`, `unic-langid`, `sys-locale` (+ optional `i18n-embed`) | `i18n` | Industry-standard Rust localization with plural/number formatting; build-time importer converts XaoS's `i18n/*.ts` and `catalogs/*.cat`. |
| **Core Engine** (02, 03, 04) | **Pure `std`** (optional `wide` or `pulp` for explicit portable SIMD) | default / `simd` | Matches `BigFixed` & `WorkerPool`; avoids AoS `num-complex` overhead so `[f64; 4]` SoA loops auto-vectorize cleanly; `wide`/`pulp` guarantees explicit SIMD across targets. |
| **Color Spaces** (03) | **Pure `std`** Oklab/Oklch (~40 LOC) | default | Avoids pulling a large dependency for a tiny matrix/cube-root transform. Alternative: `palette` crate if full CIE/sRGB/Lab tooling is later desired. |
| **CLI** (01, 05, 07) | `clap` (derive) | `cli` | Clean subcommands (`render-image`, `render-anim`, `eval`, `--speedtest`, `--zoom-to`, `--goto`, `--scene`). |
| **Config & URL Sharing** (05) | `serde`, `toml`, `directories`, `url` | `config` | Cross-platform config directories, typed `config.toml`, and `xaos.app`-compatible URL query encoding. |
| **JSON Scenes & JS Scripting** (06) | `serde`, `serde_json` (`.xaos.json`); **`boa_engine`** (pure Rust); `include_dir` (bundled converted XaoS assets); browser JS via `wasm-bindgen` | `scene`, `scripting`, `bundled-assets` | Replaces legacy XPL with versioned JSON (lossless `BigFixed` strings) and sandboxed ES2023+ JS (`boa_engine` locked in; zero C build deps) with virtual-clock Promises and `.d.ts` typing. |
| **Headless 2D & Text Overlays** (05, 06, 07) | `tiny-skia`, `cosmic-text` | `overlay-cpu` / `export` | Anti-aliased tutorial vector lines, Cartesian grid, and full Unicode/CJK/RTL text shaping onto CPU pixel buffers (works in headless renders with no GPU/GUI). |
| **Still & Animation Export** (07) | `png` (with `tEXt`/`zTXt` JSON metadata embedding); optional `exr` (HDR); external `ffmpeg` via `std::process::Command` | `export` / `hdr` | Pure Rust, zero C build deps. Optional `image` crate (selective features such as `webp`) if additional output formats are needed. |
| **WebAssembly** (08) | `wasm-bindgen`, `web-sys`, `js-sys`, `web-time`, `trunk`, `eframe` (WebGL2/WebGPU), coordinator Web Worker + `SharedArrayBuffer` workers (or `wasm-bindgen-rayon`), `console_error_panic_hook` | `wasm` / `wasm-threads` | Compiles `xaos-core` with `+simd128` to a ~1–2 MB WASM bundle (vs. 20+ MB Qt-for-WebAssembly); `web-time` prevents `std::time::Instant` panics on `wasm32`. |
| **User Formula & UF Compiler** (09) | **Pure `std`** `.ufm`/`.ucl`/`.uxf` parser + fused IR + 4-wide `[f64; 4]` SIMD VM; optional `cranelift-jit` + `cranelift-frontend`; optional `ariadne` | default / `jit` | In-process Rust VM (WASM-safe) + Cranelift JIT — avoids Gnofract 4D's external `gcc` dependency while supporting Ultra Fractal formula libraries. |
| **Mobile & Touch** (10) | Pure-`std` `TouchGestureRecognizer`; `winit` / `android-activity` + `cargo-ndk` | `mobile` | Shared `eframe`/`egui` responsive layout (`< 720 px` bottom sheet) across mobile web and native Android/iOS. |
| **Community Hub** (11) | `reqwest`, `serde_json`, `std::net::UdpSocket` (non-WASM LAN discovery) | `community` | Single `reqwest` API works across native and WASM (`fetch`); strictly opt-in so default builds remain offline-first. |
| **Testing & Benchmarks** | `criterion`, `proptest` | `dev-dependencies` | Regression benchmarks for SIMD/BLA/filters and property tests for `BigFixed`, plane transforms, and JSON scene round-trips. |
