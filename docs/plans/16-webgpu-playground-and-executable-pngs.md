# Plan 16: Zero-Install WebGPU Playground & Executable PNG Cartridges

- **Status:** Planned
- **XaoS References:** Extends `xaos.app` WASM deployment and Plan [07](07-offline-rendering-and-export.md) PNG metadata embedding
- **Dependencies:** [06](06-js-scripting-json-scenes-and-tutorials.md) (`.xaos.json` & `.js` tours), [07](07-offline-rendering-and-export.md) (`png` `zTXt` metadata), [09](09-web-wasm-platform.md) (`wasm32` `+simd128` web app), [12](12-gpu-compute-backend.md) (portable WGSL `f32`/`df64`/`FloatExp32` shaders)
- **Target Modules:** `crates/xaos-core/src/scene/png_cartridge.rs`, `crates/xaos-desktop/src/gui/scene_drop.rs`, `crates/xaos-web/`
- **Cargo Features:** Pure `std` chunk schema/validation in `xaos-core`; `export` (`png`) on desktop; `wasm` / `gpu-compute` on web

---

## 1. Scope & Motivation

Sharing deep-zoom fractals today usually sends either a flat dead image (losing the ability to keep zooming) or a giant fragile URL. Pairing `xaos-rs`'s pure-`std` core with Plan [07](07-offline-rendering-and-export.md) PNG chunks, Plan [09](09-web-wasm-platform.md) WASM, and Plan [12](12-gpu-compute-backend.md) WebGPU turns **every shared PNG image into an executable deep-zoom cartridge** that opens identically in the desktop Studio or a `< 2 MB` static web playground with zero backend server.

---

## 2. Part A — Executable PNG Cartridge Specification (`png_cartridge.rs`)

Embed optional, versioned metadata chunks inside standard PNGs (completely invisible to Discord, GitHub, Reddit, or OS image viewers):

| PNG Chunk Keyword | Encoding | Contents |
| --- | --- | --- |
| `xaos.scene` | `zTXt` (compressed) / `iTXt` | Lossless `.xaos.json` scene snapshot (full `BigFixed` decimal coordinates, formula, plane, palette, filters, `max_iterations`). |
| `xaos.script` | `zTXt` (compressed) / `iTXt` | Optional `.js` animated tour or tutorial script. |
| `xaos.formula` | `zTXt` (compressed) / `iTXt` | Optional inline or Ultra Fractal `.ufm` source (Plan [08](08-user-formula-compiler.md)). |

### Security & Sandboxing Rules

- **Zip-bomb protection:** Enforce strict bounded decompression (`MAX_CARTRIDGE_BYTES = 1 MiB` total unpacked payload across all `xaos.*` chunks) before parsing.
- **JSON safety:** Reuse `scene/json.rs`'s zero-dependency recursive-descent parser with `MAX_JSON_DEPTH = 128`.
- **Script consent & sandboxing:** Dropping a cartridge PNG containing `xaos.script` immediately renders the live interactive `xaos.scene` view and displays a non-intrusive **"Play Embedded Tour"** pill rather than silently auto-executing untrusted code. Scripts execute inside the sandboxed Boa / browser-worker limits (iteration, recursion, and stack caps).

---

## 3. Part B — `< 2 MB` WebGPU + `+simd128` Browser Playground

```mermaid
flowchart LR
    PNG["Shared PNG Cartridge (xaos.scene / script / formula)"] -->|"drag & drop"| Web["Static Web Playground (< 2 MB WASM)"]
    Web --> Detect{"Browser Capabilities"}
    Detect -->|"WebGPU (navigator.gpu)"| GPU["Plan 12 WGSL (f32 / df64 / FloatExp32) + Worker OrbitWorker"]
    Detect -->|"COOP/COEP Workers"| Multi["WASM +simd128 Multi-Worker ZoomEngine"]
    Detect -->|"Universal Fallback"| Single["Single-Worker 12 ms rAF WASM +simd128"]
    Web --> Embed["?embed=1 Blog / Tutorial Widget"]
    Web --> Out["Save Cartridge PNG / Shareable URL"]
```

### Automatic 3-Tier Browser Compute Selection

1. **Tier 1 — WebGPU (`navigator.gpu`):** Runs Plan [12](12-gpu-compute-backend.md)'s exact WGSL shaders (`f32`, `df64`, `f32`/`FloatExp32` perturbation+BLA) at native GPU speed inside the browser while a background Web Worker runs `xaos-core`'s `OrbitWorker` (`BigFixed` + `BlaTable`) and 1D DP `AxisPlan`.
2. **Tier 2 — WebGL2 + COOP/COEP Workers:** When WebGPU is unavailable but `crossOriginIsolated == true`, runs multi-core WASM `+simd128` `ZoomEngine` across a `SharedArrayBuffer` worker pool.
3. **Tier 3 — Universal Fallback:** Single coordinator Web Worker driving incremental 12 ms `requestAnimationFrame` WASM `+simd128` rendering on every modern browser regardless of headers or GPU flags.

### Playground & Embed UX

- **Live Split-Pane Editor (optional drawer):** Edit `.js` tours or custom formulas alongside the canvas using the browser's native JS engine (zero embedded JS-engine bytes in the `.wasm` bundle).
- **One-click "Save Cartridge PNG":** Exports the live view (plus optional active `.js` tour and custom formula) as a self-contained downloadable PNG cartridge.
- **Minimal `?embed=1` Mode:** Chromeless interactive widget for embedding live deep-zoom fractals inside technical blogs, documentation, and math courses.

---

## 4. Proposed Modules

- `crates/xaos-core/src/scene/png_cartridge.rs` — Pure-`std` cartridge descriptor, bounded PNG chunk scanner/validator, and `MAX_CARTRIDGE_BYTES` / `MAX_JSON_DEPTH` guards.
- `crates/xaos-desktop/src/gui/scene_drop.rs` — Register `.png` drop handler inspecting `xaos.*` chunks (opening the live view and offering **"Play Embedded Tour"** when `xaos.script` is present).
- `crates/xaos-web/src/{backend_select,playground,cartridge_io}.rs` — 3-tier WebGPU / COOP-COEP / fallback selector, `?embed=1` chrome toggle, drag-and-drop PNG cartridge loader, and Blob PNG downloader.

---

## 5. Phased Implementation Roadmap

1. **Phase 1 — Cartridge Schema & Desktop Drop Support:** Implement `png_cartridge.rs` validation/parsing, wire Plan 07 PNG export to write `xaos.scene` (plus optional `xaos.script` / `xaos.formula`), and add desktop `.png` drag-and-drop support in `scene_drop.rs`.
2. **Phase 2 — Static `< 2 MB` WASM Playground:** Ship Plan 09's WASM `+simd128` playground with drag-and-drop cartridge loading, live split-pane JS editor, and `?embed=1` mode.
3. **Phase 3 — WebGPU Compute Backend:** Plug Plan 12's WGSL shaders into `crates/xaos-web` with automatic 3-tier capability detection and fallback.
4. **Phase 4 — Cartridge Export & Docs Integration:** Add downloadable cartridge PNG export in the browser, verify zero-server static hosting (GitHub Pages / Cloudflare Pages), and add interactive embeds to docs.

---

## 6. Testing & Verification

- **Cartridge round-trip:** Export a `1e-220` scene + multi-step `.js` tour + custom formula into a PNG cartridge, reload via `png_cartridge.rs` on both desktop and WASM, and assert exact `BigFixed` coordinate, script, and formula equality.
- **Security / fuzz tests:** Feed truncated PNGs, malformed `zTXt` CRC/lengths, and synthetic zip-bomb payloads exceeding `MAX_CARTRIDGE_BYTES` (`1 MiB`) and confirm clean rejection without panic or OOM.
- **Browser compute parity:** Verify WebGPU (`f32`/`df64`/`FloatExp32`), COOP/COEP multi-worker, and single-worker fallback render matching views from the same cartridge PNG.
- **Bundle budget:** Verify release gzipped `.wasm` payload stays `< 2–3 MB` (excluding optional bundled assets fetched lazily).
