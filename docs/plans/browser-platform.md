# Browser platform

- **Status:** Partially completed (single-threaded milestone done and manually validated; remaining work deferred)
- **XaoS references:** `Dockerfile.wasm`, `tools/compile-xaos-web`, `tools/postprocess-web`
- **Dependencies:** [Desktop studio and localization](complete/desktop-gui-and-i18n.md) (`eframe`/`egui` frontend, `CommandRegistry`, `InspectorRegistry`, `CanvasOverlay`), [Navigation, autopilot and history](complete/navigation-autopilot-and-history.md), [Scripting, scenes and tutorials](complete/js-scripting-json-scenes-and-tutorials.md), [Offline rendering and export](complete/offline-rendering-and-export.md)
- **Implemented modules:** `crates/xaos-web/`, `crates/xaos-core/src/time.rs`, `zoom/{cooperative,serial_pool,orbit_worker}.rs`, and `crates/xaos-desktop/src/gui/render_{thread,native,browser}.rs`
- **Build selection:** `xaos-web` targets `wasm32-unknown-unknown` and enables only the shared frontend's `gui` feature; native integration, exports, embedded scripting, and i18n are disabled. Browser dependencies include `eframe`/WebGL2, `wasm-bindgen`, `wasm-bindgen-futures`, `web-sys`, and target-specific `web-time`.
- **Deferred modules / features:** `zoom/executor.rs`, `xaos-web/{worker,script_bridge}.rs`, WebGPU display, and `wasm-threads` / `wasm-bindgen-rayon`.

## Scope and XaoS legacy baseline

XaoS runs in the browser (`xaos.app`) via Qt-for-WebAssembly + Emscripten. Splitting Web/WASM out ahead of [native mobile](mobile-touch-platform.md) and the optional [community hub](community-hub.md) gets a fast, zero-install basic web app shipping first. User-defined formulas belong to the [formula compiler plan](user-formula-compiler.md):

- **Zero-Install Browser Studio:** Reuses the [desktop studio plan](complete/desktop-gui-and-i18n.md)'s committed `eframe`/`egui` studio shell rendered via WebGPU / WebGL2.
- **Browser Integration:** Bidirectional URL hash/query state sync ([navigation plan](complete/navigation-autopilot-and-history.md)), drag-and-drop `.xaos.json` / `.js` / embedded-PNG loading via `FileReader`, and Blob PNG download.
- **Native Browser JS Scripting:** Executes the exact same `.js` scripts and converted XaoS tutorials from the [scripting plan](complete/js-scripting-json-scenes-and-tutorials.md) directly in the browser's JavaScript engine via `wasm-bindgen` (zero embedded JS engine bytes in the WASM bundle).

### Legacy limitations in XaoS

- Qt-for-WebAssembly ships a heavy ~20+ MB bundle with slow startup times and complex Emscripten build scripts (`Dockerfile.wasm`, `compile-qt-web`, `postprocess-web`).
- Single-threaded or fragile Emscripten pthread setup makes cross-browser hosting difficult.

## Modernized design and improvements

- **Release WASM Bundle:** The initial release module measures about **8.7 MiB raw / 2.75 MiB gzipped**, meeting the initial `< 3 MB` compressed target. The earlier 1–2 MB goal remains a future optimization target. Compiling the pure-Rust `xaos-core` + `egui` frontend to `wasm32-unknown-unknown` with `-C target-feature=+simd128` enables **4-wide SIMD directly inside browsers** without requiring shared memory. Per-kernel SIMD instruction and startup-performance audits remain future validation work.
- **WASM-Safe Timing (Implemented):** `xaos_core::time` re-exports native `std::time::Instant` or browser `web_time::Instant`. Engine deadlines and the shared app/HUD use this interface; native `xaos-core` still has no external dependencies.
- **Coordinator Web Worker + Feature-Detected `ParallelExecutor` (Deferred):**
  - Browsers forbid `Atomics.wait` / `Condvar::wait` on the **main UI thread**, so `WorkerPool::par_for`'s `WaitGuard` must never run there. Mirror the [desktop studio plan](complete/desktop-gui-and-i18n.md)'s dedicated render thread by running `ZoomEngine` inside a **dedicated coordinator Web Worker** that owns the `ParallelExecutor`:
    - **Native:** Existing persistent `std::thread` pool (`src/zoom/worker_pool.rs`).
    - **WASM with COOP/COEP (`SharedArrayBuffer` + `Atomics`):** Web Worker pool (or `wasm-bindgen-rayon`) running full multi-core fractal calculation. Static hosts must serve `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.
    - **WASM without COOP/COEP:** Graceful single-threaded incremental fallback driven by `requestAnimationFrame` with cooperative 12 ms evaluation budgets. The current implementation provides this serial path; individual rows, reference-orbit work, and image processing can exceed the budget.
- **Shared Studio UI:** Reuses the desktop `eframe`/`egui` app directly (with the Inspector sidebar collapsed by default on narrower browser windows; full mobile/touch ergonomics follow in the [mobile plan](mobile-touch-platform.md)).

The graph shows the full planned architecture; the serial execution path and shared studio UI are implemented.

```mermaid
flowchart TD
    Core["xaos-core (native std-only; WASM +simd128)"] --> Exec{"ParallelExecutor"}
    Exec -->|"Native"| StdPool["std::thread WorkerPool"]
    Exec -->|"WASM + COOP/COEP"| WasmPool["Coordinator Worker + WebWorkerPool (SharedArrayBuffer)"]
    Exec -->|"WASM fallback"| Single["Single-threaded rAF budget (12 ms)"]
    Core --> UI["Shared eframe / egui UI (WebGPU / WebGL2)"]
    BrowserJS["Browser JS Engine (wasm-bindgen)"] --> Host["ScriptHost trait"]
    Host --> UI
    UI --> Web["Static Web Deployment (trunk build --release)"]
```

## Dependency design and alternatives

| Choice | Recommendation | Selection / Planned Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| WASM bindings & build | **`wasm-bindgen` + `web-sys` + `js-sys` + `web-time`** + **`trunk`** | WASM target (implemented) | Replaces fragile Emscripten/Qt scripts with a single `trunk serve` / `trunk build --release` workflow; `web-time` prevents `std::time::Instant` panics on `wasm32`. |
| Browser parallelism | **`wasm-bindgen-rayon`** (or custom `SharedArrayBuffer` `WebWorkerPool`) | Planned `wasm-threads` | Reuses work-stealing on COOP/COEP-enabled hosts with clean fallback when `crossOriginIsolated == false`. |
| Browser diagnostics (implemented) | **`eframe::WebRunner` panic handler** | WASM target | Uses eframe's built-in panic reporting and displays startup failures in the loading overlay; a separate panic-hook crate is unnecessary. |
| Web GUI (**Committed**) | **`eframe` / `egui`** (WebGPU / WebGL2) | `gui` on the WASM target | Shares the exact desktop studio shell from the [desktop studio plan](complete/desktop-gui-and-i18n.md) with zero duplicated UI code. |

## Remaining architecture and APIs

- `crates/xaos-core/src/zoom/executor.rs` — `ParallelExecutor` trait extracted from `WorkerPool` (`NativePool`, `WasmWorkerPool`, `SingleThreadedExecutor`).
- `crates/xaos-web/src/lib.rs` — Entry point and canvas mount are implemented; remaining integrations include browser URL hash/query bidirectional sync ([navigation plan](complete/navigation-autopilot-and-history.md)), Blob PNG download trigger, and drag-and-drop `FileReader` bridge.
- `crates/xaos-web/src/worker.rs` — Dedicated coordinator Web Worker owning `ZoomEngine` + `ParallelExecutor` and transferring finished RGBA frame buffers via `postMessage`.
- `crates/xaos-web/src/script_bridge.rs` — Browser-native `ScriptHost` implementation calling the browser's built-in JS engine instead of `boa_engine`.

## Implementation phases

| Phase | Milestone status | Remaining work |
| --- | --- | --- |
| 1. Core portability | Complete for serial execution: portable timing, safe serial pool, deferred browser reference-orbit jobs, and WASM core build | Step 4 |
| 2. Shared browser studio | Complete: Trunk entry point, shared Inspector/HUD/overlays, WebGL2 display, `+simd128`, serial navigation and refinement | Steps 3–4 |
| 3. Browser integration | Partial: `.xaos.json` and `.pal`/`.toml` drag-and-drop and bundled scene galleries work | Steps 1–2 |
| 4. Coordinator and parallel workers | Deferred | Step 4 |
| 5. Static deployment | Complete locally: `trunk build --release` emits `target/web-dist` and runs on a plain HTTP server without isolation headers | Step 3 |

## Remaining work

Each step leaves a working browser studio. The first three make it complete and public. The last makes it faster.

1. **Saving and sharing:** keep settings and bookmarks across reloads, open and save files, sync the position with the page address, support the clipboard, and read and write PNG scenes. Include the [browser details](loose-ends.md#10-browser-studio-details) from loose ends. `UserConfig` and [png_io.rs](../../crates/xaos-desktop/src/export/png_io.rs) currently work through file paths, so separate their data handling from file access. **Done when** settings survive a reload, and scenes, PNGs and links work both ways between desktop and browser, including at deep zooms.
2. **Scripts and tutorials:** choose the engine first. The browser's own JavaScript engine adds nothing to the download, but shared scripts need a sandbox to keep them away from the page and network. Boa compiled to WASM keeps the desktop sandbox, but adds size and may be slower. Then replace the stub in [scripting/mod.rs](../../crates/xaos-desktop/src/scripting/mod.rs). **Done when** the bundled tutorials play, pause and seek as on desktop, and an endless loop can be stopped.
3. **Publishing:** test current Chrome, Firefox and Safari, publish from CI to a static host, and [point shared links at it](loose-ends.md#7-shared-links-point-to-upstreams-site). Prefer a host that can send COOP and COEP headers, which shared-memory threads need. **Done when** the public page works in all three browsers and opens links copied on desktop.
4. **Speed:** move rendering to a worker so slow frames don't block the interface, then use several cores where the headers allow it, with a serial fallback. Check the toolchain first, because WASM threads have needed nightly Rust and this project builds on stable. Profile the result, confirm that the main loops use SIMD, and decide whether WebGPU display is worth pursuing. Shrink the download too: on 2026-12-23 it was 2.992 MB compressed, just under the 3 MB goal, and the [formula speed work](user-formula-compiler.md#phase-2-speed) will add more. The formula interpreter is compiled in nine variants, so look there first. **Done when** images match the serial renderer and the measurements are recorded here.

Large tiled stills, animation and video export stay on desktop.

### Outside this plan

Mobile gestures and compact touch layouts belong to the [mobile plan](mobile-touch-platform.md); user-defined formulas belong to the [formula compiler plan](user-formula-compiler.md), and opening formula files to the [formula file plan](formula-file-compatibility.md). The browser interface stays in English for now, because the translation feature is a desktop build option.

## Testing and verification

- **Core WASM build check:** `cargo check -p xaos-core --target wasm32-unknown-unknown` compiles cleanly with zero OS-only dependencies (`std::thread::spawn` isolated behind the native executor).
- **Bundle & SIMD verification:** Confirm release `.wasm` size target (<3 MB gzipped) and verify `simd128` vector instructions in `standard.rs` / `perturbation.rs` inner loops.
- **Browser compatibility:** Test both `crossOriginIsolated = true` (multi-threaded) and `false` (single-threaded fallback) modes across Chrome, Firefox, and Safari.
- **Script parity:** Confirm converted `.js` tutorials execute identically in the browser JS engine and desktop `boa_engine`.

## Single-threaded milestone results (2026-12-22)

- **Shared studio:** `xaos-web` reuses `XaosApp` with WebGL2 display. Menus, Inspector controls, and language selection expose only supported capabilities. English labels and session-local settings/bookmarks are supported in this build.
- **Execution:** Native builds retain the persistent calculation pool, render thread, and asynchronous reference-orbit worker. WASM uses a safe serial executor and deferred same-thread orbit jobs. Native `xaos-core` remains dependency-free.
- **Cooperative resets:** Initial/reset samples resume across animation frames. The last complete texture stays visible; incomplete sample buffers never enter image filters or replace the canvas/thumbnail textures. New camera positions are coalesced until the active frame finishes, while hard invalidation and resize can preempt it.
- **Stable perturbation and resolution:** Each reset pins its reference orbit, aggregates exhaustion across all its slices, and adopts replacement orbits between complete passes. Dynamic-resolution mapping stays fixed during a reset. Frame-time accounting includes all reset slices when selecting the next resolution.
- **Core API transitions:** Precision-setting changes discard partial samples, and switching back to a normal full render retires cooperative progress. Native cancellation keeps its original early-exit behavior.
- **Regression coverage:** Exact sample/auxiliary-color parity, partial-image preservation in f64 and perturbation, queued camera progress/repaint, reference adoption, resolution stability, resize, cancellation, buffer recycling, supported commands, and frame-time accounting. Orbit-adoption tests use a ready-result fixture rather than OS scheduling delays.
- **Manual validation:** Maintainer confirmed the browser app works and the reported slow-frame flicker is resolved. Browser/version was not recorded; this is not a completed cross-browser compatibility matrix.

### Verification

| Check | Result |
| --- | --- |
| `cargo test --workspace --offline` | Passed: 268 tests; one existing ignored test |
| `cargo check -p xaos-core --target wasm32-unknown-unknown --offline` | Passed |
| `cargo check -p xaos-web --target wasm32-unknown-unknown --offline` | Passed |
| Strict Clippy for `xaos-web` on WASM | Passed |
| Strict Clippy for native `xaos-desktop --no-default-features --features gui --lib` | Passed |
| Full workspace strict Clippy | Failed on exporter lints at this milestone. [Resolved in the export follow-up](complete/offline-rendering-and-export.md#export-lint-follow-up). |
| `trunk build --release --offline` from `crates/xaos-web` | Passed; output in `target/web-dist` |
| Release module size | Approximately 8.7 MiB raw / 2.75 MiB gzip |
| SIMD | Release module target-feature metadata declares `+simd128`; per-kernel disassembly audit deferred |
| Manual smoke test | Maintainer-confirmed, including slow f64/perturbation redraw stability |

See [browser setup and limitations](../../crates/xaos-web/README.md).
