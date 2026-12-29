# Browser platform

- **Status:** Open (the single-threaded milestone works, but the maintainer said on 2026-12-26 that the browser GUI still needs a lot of polish and isn't complete)
- **XaoS references:** `Dockerfile.wasm`, `tools/compile-xaos-web`, `tools/postprocess-web`
- **Dependencies:** [Desktop GUI and localization](complete/desktop-gui-and-i18n.md) (`eframe`/`egui` frontend, `CommandRegistry`, `InspectorRegistry`, `CanvasOverlay`), [Navigation, autopilot and history](complete/navigation-autopilot-and-history.md), [Scripting, scenes and tutorials](complete/js-scripting-json-scenes-and-tutorials.md), [Offline rendering and export](complete/offline-rendering-and-export.md)
- **Implemented modules:** `crates/xaos-web/`, `crates/xaos-core/src/time.rs`, `zoom/{cooperative,serial_pool,orbit_worker}.rs`, and `crates/xaos-gui/src/gui/render_{thread,native,browser}.rs`
- **Build selection:** `xaos-web` targets `wasm32-unknown-unknown` and enables only the shared frontend's `gui` feature; native integration, exports, embedded scripting, and i18n are disabled. Browser dependencies include `eframe`/WebGL2, `wasm-bindgen`, `wasm-bindgen-futures`, `web-sys`, and target-specific `web-time`.
- **Deferred modules / features:** `zoom/executor.rs`, `xaos-web/{worker,script_bridge}.rs`, WebGPU display, and `wasm-threads` / `wasm-bindgen-rayon`.

## Scope and XaoS legacy baseline

XaoS runs in the browser (`xaos.app`) via Qt-for-WebAssembly + Emscripten. Splitting Web/WASM out ahead of [native mobile](mobile-touch-platform.md) and the optional [community hub](community-hub.md) gets a fast, zero-install basic web app shipping first. User-defined formulas belong to the [formula compiler plan](complete/user-formula-compiler.md):

- **Zero-Install Browser GUI:** Reuses the [desktop GUI plan](complete/desktop-gui-and-i18n.md)'s committed `eframe`/`egui` GUI shell rendered via WebGPU / WebGL2.
- **Browser Integration:** Bidirectional URL hash/query state sync ([navigation plan](complete/navigation-autopilot-and-history.md)), drag-and-drop `.xaos` / `.js` / embedded-PNG loading via `FileReader`, and Blob PNG download.
- **Native Browser JS Scripting:** Executes the exact same `.js` scripts and converted XaoS tutorials from the [scripting plan](complete/js-scripting-json-scenes-and-tutorials.md) directly in the browser's JavaScript engine via `wasm-bindgen` (zero embedded JS engine bytes in the WASM bundle).

### Legacy limitations in XaoS

- Qt-for-WebAssembly ships a heavy ~20+ MB bundle with slow startup times and complex Emscripten build scripts (`Dockerfile.wasm`, `compile-qt-web`, `postprocess-web`).
- Single-threaded or fragile Emscripten pthread setup makes cross-browser hosting difficult.

## Modernized design and improvements

- **Release WASM Bundle:** The initial release module measures about **8.7 MiB raw / 2.75 MiB gzipped**. There is no size limit. Compiling the pure-Rust `xaos-core` + `egui` frontend to `wasm32-unknown-unknown` with `-C target-feature=+simd128` enables **4-wide SIMD directly inside browsers** without requiring shared memory. Per-kernel SIMD instruction and startup-performance audits remain future validation work.
- **WASM-Safe Timing (Implemented):** `xaos_core::time` re-exports native `std::time::Instant` or browser `web_time::Instant`. Engine deadlines and the shared app/HUD use this interface; native `xaos-core` still has no external dependencies.
- **Coordinator Web Worker + Feature-Detected `ParallelExecutor` (Deferred):**
  - Browsers forbid `Atomics.wait` / `Condvar::wait` on the **main UI thread**, so `WorkerPool::par_for`'s `WaitGuard` must never run there. Mirror the [desktop GUI plan](complete/desktop-gui-and-i18n.md)'s dedicated render thread by running `ZoomEngine` inside a **dedicated coordinator Web Worker** that owns the `ParallelExecutor`:
    - **Native:** Existing persistent `std::thread` pool (`src/zoom/worker_pool.rs`).
    - **WASM with COOP/COEP (`SharedArrayBuffer` + `Atomics`):** Web Worker pool (or `wasm-bindgen-rayon`) running full multi-core fractal calculation. Static hosts must serve `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.
    - **WASM without COOP/COEP:** Graceful single-threaded incremental fallback driven by `requestAnimationFrame` with cooperative 12 ms evaluation budgets. The current implementation provides this serial path; individual rows, reference-orbit work, and image processing can exceed the budget.
- **Shared GUI:** Reuses the desktop `eframe`/`egui` app directly (with the Inspector sidebar collapsed by default on narrower browser windows; full mobile/touch ergonomics follow in the [mobile plan](mobile-touch-platform.md)).

The graph shows the full planned architecture; the serial execution path and shared GUI are implemented.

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
| Web GUI (**Committed**) | **`eframe` / `egui`** (WebGPU / WebGL2) | `gui` on the WASM target | Shares the exact desktop GUI shell from the [desktop GUI plan](complete/desktop-gui-and-i18n.md) with zero duplicated UI code. |

## Remaining architecture and APIs

- `crates/xaos-core/src/zoom/executor.rs` — `ParallelExecutor` trait extracted from `WorkerPool` (`NativePool`, `WasmWorkerPool`, `SingleThreadedExecutor`).
- `crates/xaos-web/src/lib.rs` — Entry point and canvas mount are implemented; remaining integrations include browser URL hash/query bidirectional sync ([navigation plan](complete/navigation-autopilot-and-history.md)), Blob PNG download trigger, and drag-and-drop `FileReader` bridge.
- `crates/xaos-web/src/worker.rs` — Dedicated coordinator Web Worker owning `ZoomEngine` + `ParallelExecutor` and transferring finished RGBA frame buffers via `postMessage`.
- `crates/xaos-web/src/script_bridge.rs` — Browser-native `ScriptHost` implementation calling the browser's built-in JS engine instead of `boa_engine`. The [embeddable canvas plan](embeddable-canvas.md) now covers these bindings.

## Implementation phases

| Phase | Milestone status | Remaining work |
| --- | --- | --- |
| 1. Core portability | Complete for serial execution: portable timing, safe serial pool, deferred browser reference-orbit jobs, and WASM core build | Step 4 |
| 2. Shared browser GUI | Complete: Trunk entry point, shared Inspector/HUD/overlays, WebGL2 display, `+simd128`, serial navigation and refinement | Steps 3–4 |
| 3. Browser integration | Partial: `.xaos` position and `.pal`/`.toml` drag-and-drop and bundled scene galleries work | Steps 1–2 |
| 4. Coordinator and parallel workers | Deferred | Step 4 |
| 5. Static deployment | Complete locally: `trunk build --release` emits `target/web-dist` and runs on a plain HTTP server without isolation headers | Step 3 |

## Remaining work

Each step leaves a working browser GUI. The first three make it complete and public. The fourth makes it faster, and the maintainer's [first complaint](#polish) is speed, so consider doing it first. The [polish](#polish) and [checks](#checks-to-pick-up) below go along with whichever step touches the same part.

1. **Saving and sharing:** keep settings and bookmarks across reloads, open and save files, sync the position with the page address, support the clipboard, and read and write PNG scenes. `UserConfig` and [png_io.rs](../../crates/xaos-headless/src/export/png_io.rs) currently work through file paths, so separate their data handling from file access. **Done when** settings survive a reload, and scenes, PNGs and links work both ways between desktop and browser, including at deep zooms.
2. **Scripts and tutorials:** use the browser's own JavaScript engine through native bindings, which the maintainer chose over Boa on 2026-12-26. It adds almost nothing to the download, and the [canvas package](embeddable-canvas.md#design) shares the bindings. Build the [prototype of the sandbox](#isolating-scripts) first, then replace the stub in [scripting/mod.rs](../../crates/xaos-headless/src/scripting/mod.rs). **Done when** the bundled tutorials play, pause and seek as on desktop, and an endless loop can be stopped. Captions use the [shared renderer](translations.md#one-renderer-for-captions), which needs fonts to download.
3. **Publishing:** test current Chrome, Firefox and Safari, publish from CI to a static host, and [point shared links at it](#shared-links). Prefer a host that can send COOP and COEP headers, which shared-memory threads need. **Done when** the public page works in all three browsers and opens links copied on desktop.
4. **Speed:** move rendering to a worker so slow frames don't block the interface, then use several cores where the headers allow it, with a serial fallback. Check the toolchain first, because WASM threads have needed nightly Rust and this project builds on stable. Profile the result, confirm that the main loops use SIMD, and decide whether WebGPU display and a smaller download are worth pursuing. The download was 3.014 MB compressed on 2026-12-23, of which the [formula speed work](complete/user-formula-compiler.md#phase-2-speed) added about 45 KB. **Done when** images match the serial renderer and the measurements are recorded here.

### What the desktop still has more

The maintainer's goal, stated on 2026-12-29, is that the browser GUI can do everything the desktop GUI can, with `egui`. Read in the code and the [browser page](../../crates/xaos-web/README.md) that day:

| Missing in the browser | Where it is planned |
| --- | --- |
| Settings, bookmarks and saved formulas that outlast the session | Step 1 |
| Opening and saving positions, PNGs and palettes | Step 1. Dropping `.xaos` and palette files works |
| Copy and paste of coordinates and links, and a page address that follows the view | Step 1 |
| Scripts, tutorials, recording and the JavaScript console | Step 2 |
| Speed, and the picture in full pixel density | Step 4 and [polish](#polish) |
| Image export at any size | Step 1 for the current picture. Larger ones after step 4, so that they don't freeze the page |
| Animation export | After steps 2 and 4. See below |
| 28 of the 29 languages | [Translation plan](translations.md#1-translate-the-remaining-english-text). Needs fonts to download |
| Fullscreen | Not planned yet. Browsers offer it to pages, so it should be small |

**Changed by this goal:** large images, animations and other languages were meant to stay on the desktop.

**Different by nature:** a page has no Quit command and no Mac menu bar, and the browser keeps some shortcuts for itself. `ffmpeg` can't be started from a page, so MP4 export needs another way, or the browser offers only the single frames. Look into what browsers can encode themselves before promising video.

### Isolating scripts

Boa gives desktop scripts no network or page access, and limits loops. The browser's engine does neither by itself, so a script that someone shares could read the page's stored data or freeze the tab. The browser can provide the sandbox instead. This design was agreed on 2026-12-26 and hasn't been tried.

| Layer | What it does |
| --- | --- |
| Hidden frame with `sandbox="allow-scripts"` | Gives the script an anonymous origin, without the page, its cookies or its stored data |
| Content policy on that frame, starting from `default-src 'none'` | Blocks network requests and loading other code |
| Worker inside the frame | Keeps the script off the main loop, and can be stopped at any time |

A worker alone isn't enough, because it could still use the network and the site's IndexedDB. The design needs no special server headers.

- **In the worker:** the script, its virtual clock and its own copy of the scene, from `xaos-core` compiled to WebAssembly. `getScene()` can then answer at once. Try loading the GUI's own WebAssembly file, so that nothing is downloaded twice.
- **Outside it:** rendering. If that [moves to a worker](#remaining-work) too, use a separate one, so that stopping a script doesn't stop the renderer.
- **Messages to the worker:** load, play, pause, seek, time passed, picture finished, and scene changes by the user.
- **Messages to the GUI:** scene changes, captions and lines, errors and console output. Treat them as untrusted: validate them like an opened file, and limit their size and rate.
- **Seeking and the time estimate:** the worker replays the script by itself and sends only the resulting scene.
- **Endless loops:** terminate a worker that doesn't answer in time. Memory use can't be limited this way.
- **Repeatable replays:** replace `Date`, `Math.random` and timers in the worker with versions that follow the virtual clock.
- **The script controls the view while it runs**, as on [desktop](../user-guide.md#interactive-controls). The GUI blocks view changes, apart from the gaps in [loose end 27](loose-ends.md#27-some-controls-still-move-the-view-while-a-script-runs), so the worker's copy of the scene can't disagree with it about the view. Settings that stay available, such as palettes, are sent to the worker.

**Prototype first:** play, pause and seek one bundled tutorial in current Chrome, Firefox and Safari. Then stop an endless loop, and confirm that a script fails to use the network and storage. The least certain part is starting a worker from an anonymous frame in Safari.

**Fallback:** Boa compiled to WebAssembly. Measured on 2026-12-26 in a release build of the GUI with scripts turned on, it adds 1.63 MB to the compressed download, from 2.52 to 4.15 MB, and 6.0 MB uncompressed. The build doesn't run a WebAssembly size optimizer. Only the size was measured. It wasn't run.

### Polish

**Seen by the maintainer (2026-12-26).** The causes were read in code:

1. **Speed is very low.** The goal is to get as close to desktop as possible. The browser calculates on one thread and shares it with the interface, while desktop uses up to 16 threads. It also stops after 12 ms per animation frame. Closing the gap needs the worker and the threads of [step 4](#remaining-work), so don't leave that step until last. Measure first: the same views and size on desktop with one thread, on desktop with all threads and in the browser. That separates what WebAssembly costs from what the missing threads cost.
2. **The picture isn't drawn in HiDPI.** This is deliberate: `render_canvas_panel` in [app.rs](../../crates/xaos-gui/src/gui/app.rs) draws the fractal in CSS pixels in the browser, and only the interface uses the full density. Full density at a scale of 2 means four times the pixels, so it depends on item 1. A possible first step is to use it only for the settled picture and keep the lower resolution while moving.
3. **The File menu is empty.** `with_browser_defaults` in [commands.rs](../../crates/xaos-gui/src/commands.rs) leaves out all its commands, but the menu bar in [menus.rs](../../crates/xaos-gui/src/gui/menus.rs) still shows it. Hide any menu without entries. File then comes back by itself when step 1 adds opening and saving.

**Read in code, not tried** (the first three were loose end 10):

- **Copying a bookmark's link always fails:** the bookmark menu in [bookmarks_section.rs](../../crates/xaos-gui/src/gui/inspector/bookmarks_section.rs) offers **Copy Position URL**. Hide it until step 1 supports the clipboard.
- **Examples and bookmarks slow down navigation:** [xaos-web](../../crates/xaos-web/src/lib.rs) enables dynamic resolution only in the starting state, and loading either one turns it off. The effect [will be removed](ui-refinements.md#7-remove-dynamic-resolution), which settles this.
- **Browser shortcuts may win:** check whether `Cmd/Ctrl+R` reloads the page, and whether `Cmd/Ctrl+1` to `8` switch browser tabs instead of Inspector tabs.
- **A crash isn't recovered:** the desktop GUI reports a crash while drawing and carries on, which WebAssembly can't do because it can't catch panics. Check what the page shows, and that it offers a reload.
- **The Julia Explorer may freeze the page** with a slow user formula, by a rough estimate for about 0.5 s per mouse movement. See [loose end 17](loose-ends.md#17-the-julia-explorer-preview-can-freeze-the-interface).

### Zooming

*Moved from the [zoom refinements](zoom-refinements.md) on 2026-12-28.* The maintainer found that zooming runs pretty well for a single thread, but struggles a lot in chaotic places such as `-0.302798506076897 0.6220923188388028 7.586817e-5`. They plan to give the browser more attention in general.

- **Chaotic places:** a point there takes about 9,100 iterations on average, at a limit of 48,000. Threads from [step 4](#remaining-work) help most. The test that finds the [automatic limit](../algorithms.md#adaptive-iteration-scaling) hasn't been timed with one thread.
- **Antialiasing holds up a zoom.** The desktop stops it when a zoom step arrives. On one thread nothing can ask it to stop in the middle of the pass, so it would have to work in slices. A worker wouldn't solve this alone.
- **The first picture can't be interrupted.** The browser finishes it before it takes a new view, and shows nothing until then. The desktop [starts with a coarse one](zoom-refinements.md#1-the-first-deep-picture-cant-be-interrupted).
- **A wheel jumps in Chrome,** which doesn't say whether a wheel or a trackpad scrolled. The large steps of a wheel could be recognized by their size.

#### Dynamic resolution will be removed

**Decided by the maintainer, 2026-12-29:** the effect goes before `zoom-refinements` is merged, also in the browser. The comparison in the browser that was planned here is no longer needed.

**Grade of what follows:** read in code on 2026-12-28, not measured. The maintainer sees no difference with the effect on and finds its name misleading, because the zoom engine already adapts its detail to the time it has.

**What it does:** [filters/dynamic_res.rs](../../crates/xaos-core/src/filters/dynamic_res.rs) draws at half or a quarter of the width and height while the view moves, stretches the result to the window, and returns to full resolution at rest. The engine instead keeps the full resolution, calculates the [most important lines](../algorithms.md#importance-order-in-frames-with-a-deadline) in time and fills the gaps from their neighbors.

**Why it may be useless or harmful:**

- **It rarely starts.** With the default target of 16 ms, the average frame has to take more than 18.4 ms. The desktop stopped calculating a moving frame after 20 ms, so only views that used up that time got there. Since [frame pacing](../architecture.md#frame-pacing) frames are made to fit the display, so on a 60 Hz one it should start even less.
- **Each change of resolution discards all reusable lines.** `ZoomEngine::resize` calls `forget_frames`, so the whole picture is calculated again, also when the view comes to rest. Without an old picture to return to, a zoom probably can't interrupt that, like a first picture.
- **It isn't a port of XaoS's interlace filter,** which it replaces. That one calculated every other line of each frame in turn, which blended moving pictures a little.

**In the browser:** it starts with the effect on, because it draws on one thread. Loading an example or bookmark turns it off, so many browser sessions already run without it.

### Shared links

*Moved from loose end 7.* `DEFAULT_POSITION_URL_BASE` in [position_url.rs](../../crates/xaos-core/src/nav/position_url.rs) is `https://xaos.app/`, the original XaoS web app. Pasting such a link into this GUI works. Nobody has tested whether that site understands the parameters, and this project's browser build doesn't read position URLs yet. Once the build is hosted and syncs with the page address, change the base URL. Keep decoding `xaos.app` links, since saved bookmarks contain them.

### Checks to pick up

- **Done (2026-12-26):** the maintainer reported that the browser checks look ok. They were those of [loose end 26](loose-ends.md#26-the-browser-gui-hasnt-been-tried-since-the-code-reduction), including the browser check left from the [formula compiler](complete/user-formula-compiler.md#manual-checks-before-merging). The browser and its version weren't recorded.
- **User formula follow-ups:** no browser check is recorded for [their changes](complete/user-formula-follow-ups.md). Try saved formulas, the thumbnails of slow formulas and the error messages for a bad formula.
- **Every browser:** repeat the checks in Chrome, Firefox and Safari, and record the versions. This belongs to step 3.

### Outside this plan

Mobile gestures and compact touch layouts belong to the [mobile plan](mobile-touch-platform.md); user-defined formulas belong to the [formula compiler plan](complete/user-formula-compiler.md), and opening formula files to the [formula file plan](formula-file-compatibility.md). The browser interface is in English for now, because the translation feature is a desktop build option. Translations are part of [matching the desktop](#what-the-desktop-still-has-more).

## Testing and verification

- **Core WASM build check:** `cargo check -p xaos-core --target wasm32-unknown-unknown` compiles cleanly with zero OS-only dependencies (`std::thread::spawn` isolated behind the native executor).
- **Bundle & SIMD verification:** Record the release `.wasm` size and verify `simd128` vector instructions in `standard.rs` / `perturbation.rs` inner loops.
- **Browser compatibility:** Test both `crossOriginIsolated = true` (multi-threaded) and `false` (single-threaded fallback) modes across Chrome, Firefox, and Safari.
- **Script parity:** Confirm converted `.js` tutorials execute identically in the browser JS engine and desktop `boa_engine`.

## Single-threaded milestone results (2026-12-22)

- **Shared GUI:** `xaos-web` reuses `XaosApp` with WebGL2 display. Menus, Inspector controls, and language selection expose only supported capabilities. English labels and session-local settings/bookmarks are supported in this build.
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
| Strict Clippy for native `xaos-gui --no-default-features --features gui --lib` | Passed |
| Full workspace strict Clippy | Failed on exporter lints at this milestone. [Resolved in the export follow-up](complete/offline-rendering-and-export.md#export-lint-follow-up). |
| `trunk build --release --offline` from `crates/xaos-web` | Passed; output in `target/web-dist` |
| Release module size | Approximately 8.7 MiB raw / 2.75 MiB gzip |
| SIMD | Release module target-feature metadata declares `+simd128`; per-kernel disassembly audit deferred |
| Manual smoke test | Maintainer-confirmed, including slow f64/perturbation redraw stability |

See [browser setup and limitations](../../crates/xaos-web/README.md).
