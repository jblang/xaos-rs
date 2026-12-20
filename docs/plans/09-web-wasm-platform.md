# Plan 09: Web (WASM) Platform

- **Status:** Planned
- **XaoS References:** `Dockerfile.wasm`, `tools/compile-xaos-web`, `tools/postprocess-web`
- **Dependencies:** [01](01-desktop-gui-and-i18n.md) (`eframe`/`egui` frontend, `CommandRegistry`, `InspectorRegistry`, `CanvasOverlay`), [05](05-navigation-autopilot-and-history.md), [06](06-js-scripting-json-scenes-and-tutorials.md), [07](07-offline-rendering-and-export.md), [08](08-user-formula-compiler.md) (WASM-safe formula VM)
- **Target Modules:** `crates/xaos-core/src/zoom/executor.rs`, `crates/xaos-web/`
- **Cargo Features:** `wasm` (`wasm-bindgen`, `web-sys`, `js-sys`, `web-time`, `console_error_panic_hook`), optional `wasm-threads` (`wasm-bindgen-rayon`)

## 1. Scope & XaoS Legacy Baseline

XaoS runs in the browser (`xaos.app`) via Qt-for-WebAssembly + Emscripten. Splitting Web/WASM out ahead of native mobile ([10](10-mobile-touch-platform.md)) and the optional Community Hub ([11](11-community-hub.md)) gets a fast, zero-install basic web app shipping first:

- **Zero-Install Browser Studio:** Reuses Plan [01](01-desktop-gui-and-i18n.md)'s committed `eframe`/`egui` studio shell rendered via WebGPU / WebGL2.
- **Browser Integration:** Bidirectional URL hash/query state sync (Plan [05](05-navigation-autopilot-and-history.md)), drag-and-drop `.xaos.json` / `.js` / embedded-PNG loading via `FileReader`, and Blob PNG download.
- **Native Browser JS Scripting:** Executes the exact same `.js` scripts and converted XaoS tutorials from Plan [06](06-js-scripting-json-scenes-and-tutorials.md) directly in the browser's JavaScript engine via `wasm-bindgen` (zero embedded JS engine bytes in the WASM bundle).

### Legacy Limitations in XaoS
- Qt-for-WebAssembly ships a heavy ~20+ MB bundle with slow startup times and complex Emscripten build scripts (`Dockerfile.wasm`, `compile-qt-web`, `postprocess-web`).
- Single-threaded or fragile Emscripten pthread setup makes cross-browser hosting difficult.

## 2. Modernized Design & Improvements

- **Tiny, Fast Rust WASM Bundle (~1–2 MB):** Compiling the pure-Rust `xaos-core` + `egui` frontend to `wasm32-unknown-unknown` with `-C target-feature=+simd128` enables **4-wide SIMD directly inside browsers** at a fraction of Qt-WASM's bundle size and startup latency.
- **WASM-Safe Timing (`web-time`):** `src/zoom/mod.rs`, `scheduler.rs`, `cols.rs`, and `refine.rs` currently call `std::time::Instant::now()`, which panics on `wasm32-unknown-unknown`. Replace with **`web-time::Instant`** (or a tiny `Clock` trait in `xaos-core`) before compiling the WASM target.
- **Coordinator Web Worker + Feature-Detected `ParallelExecutor`:**
  - Browsers forbid `Atomics.wait` / `Condvar::wait` on the **main UI thread**, so `WorkerPool::par_for`'s `WaitGuard` must never run there. Mirror Plan [01](01-desktop-gui-and-i18n.md)'s dedicated render thread by running `ZoomEngine` inside a **dedicated coordinator Web Worker** that owns the `ParallelExecutor`:
    - **Native:** Existing persistent `std::thread` pool (`src/zoom/worker_pool.rs`).
    - **WASM with COOP/COEP (`SharedArrayBuffer` + `Atomics`):** Web Worker pool (or `wasm-bindgen-rayon`) running full multi-core fractal calculation. Static hosts must serve `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.
    - **WASM without COOP/COEP:** Graceful single-threaded incremental fallback driven by `requestAnimationFrame` with tight 12 ms frame budgets.
- **Shared Studio UI:** Reuses the desktop `eframe`/`egui` app directly (with the Inspector sidebar collapsed by default on narrower browser windows; full mobile/touch ergonomics follow in [10](10-mobile-touch-platform.md)).

```mermaid
flowchart TD
    Core["xaos-core (pure std, +simd128 on wasm32)"] --> Exec{"ParallelExecutor"}
    Exec -->|"Native"| StdPool["std::thread WorkerPool"]
    Exec -->|"WASM + COOP/COEP"| WasmPool["Coordinator Worker + WebWorkerPool (SharedArrayBuffer)"]
    Exec -->|"WASM fallback"| Single["Single-threaded rAF budget (12 ms)"]
    Core --> UI["Shared eframe / egui UI (WebGPU / WebGL2)"]
    BrowserJS["Browser JS Engine (wasm-bindgen)"] --> Host["ScriptHost trait (Plan 06)"]
    Host --> UI
    UI --> Web["Static Web Deployment (trunk build --release)"]
```

## 3. Recommended Rust Crates & Alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| WASM bindings & build | **`wasm-bindgen` + `web-sys` + `js-sys` + `web-time`** + **`trunk`** | `wasm` | Replaces fragile Emscripten/Qt scripts with a single `trunk serve` / `trunk build --release` workflow; `web-time` prevents `std::time::Instant` panics on `wasm32`. |
| Browser parallelism | **`wasm-bindgen-rayon`** (or custom `SharedArrayBuffer` `WebWorkerPool`) | `wasm-threads` | Reuses work-stealing on COOP/COEP-enabled hosts with clean fallback when `crossOriginIsolated == false`. |
| Browser diagnostics | **`console_error_panic_hook`** | `wasm` | Clean Rust stack traces in browser DevTools during development. |
| Web GUI (**Committed**) | **`eframe` / `egui`** (WebGPU / WebGL2) | `gui` / `wasm` | Shares the exact desktop studio shell from Plan [01](01-desktop-gui-and-i18n.md) with zero duplicated UI code. |

## 4. Proposed Rust Architecture & APIs

- `crates/xaos-core/src/zoom/executor.rs` — `ParallelExecutor` trait extracted from `WorkerPool` (`NativePool`, `WasmWorkerPool`, `SingleThreadedExecutor`).
- `crates/xaos-web/src/lib.rs` — `wasm_bindgen` entry point mounting `XaosApp` on `<canvas>`, browser URL hash/query bidirectional sync (Plan [05](05-navigation-autopilot-and-history.md)), Blob PNG download trigger, and drag-and-drop `FileReader` bridge.
- `crates/xaos-web/src/worker.rs` — Dedicated coordinator Web Worker owning `ZoomEngine` + `ParallelExecutor` and transferring finished RGBA frame buffers via `postMessage`.
- `crates/xaos-web/src/script_bridge.rs` — Browser-native `ScriptHost` implementation calling the browser's built-in JS engine instead of `boa_engine`.

## 5. Implementation Phases

1. Replace `std::time::Instant` calls with `web-time::Instant` (or `Clock` trait), extract `ParallelExecutor` from `WorkerPool`, and confirm `cargo check --target wasm32-unknown-unknown --no-default-features` compiles cleanly.
2. Create `crates/xaos-web` with `trunk` running the shared `eframe`/`egui` studio shell (WebGL2/WebGPU) and `+simd128` release profile.
3. Wire URL hash/query state sync, drag-and-drop `.xaos.json`/`.js`/PNG loading, Blob PNG download, and `script_bridge.rs` browser-native JS scripting.
4. Add coordinator Web Worker + COOP/COEP `WebWorkerPool` backend with automatic runtime fallback to single-threaded mode when `crossOriginIsolated == false`.
5. Configure static deployment (`trunk build --release`) with documented COOP/COEP headers for hosting.

## 6. Testing & Verification

- **Core WASM build check:** `cargo check --target wasm32-unknown-unknown --no-default-features` compiles cleanly with zero OS-only dependencies (`std::thread::spawn` isolated behind `NativePool`).
- **Bundle & SIMD verification:** Confirm release `.wasm` size target (<3 MB gzipped) and verify `simd128` vector instructions in `standard.rs` / `perturbation.rs` inner loops.
- **Browser compatibility:** Test both `crossOriginIsolated = true` (multi-threaded) and `false` (single-threaded fallback) modes across Chrome, Firefox, and Safari.
- **Script parity:** Confirm converted `.js` tutorials execute identically in the browser JS engine and desktop `boa_engine`.
