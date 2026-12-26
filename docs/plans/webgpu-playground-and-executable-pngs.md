# WebGPU playground and executable PNGs

- **Status:** Planned
- **XaoS references:** Extends `xaos.app` WASM deployment and PNG metadata embedding from the [export plan](complete/offline-rendering-and-export.md)
- **Dependencies:** [Scripting, scenes and tutorials](complete/js-scripting-json-scenes-and-tutorials.md) (`.xaos.json` & `.js` tours), [Offline rendering and export](complete/offline-rendering-and-export.md) (`png` `zTXt` metadata), [Browser platform](browser-platform.md) (`wasm32` `+simd128` web app), [GPU compute backend](gpu-compute-backend.md) (portable WGSL `f32`/`df64`/`FloatExp32` shaders)
- **Target modules:** `crates/xaos-core/src/scene/png_cartridge.rs`, `crates/xaos-desktop/src/gui/scene_drop.rs`, `crates/xaos-web/`
- **Cargo features:** Pure `std` chunk schema/validation in `xaos-core`; `export` (`png`) on desktop; `wasm` / `gpu-compute` on web

## Scope and motivation

Sharing deep-zoom fractals today usually sends either a flat dead image (losing the ability to keep zooming) or a giant fragile URL. Pairing `xaos-rs`'s pure-`std` core with [PNG scene chunks](complete/offline-rendering-and-export.md), [WASM](browser-platform.md), and [WebGPU compute](gpu-compute-backend.md) turns **every shared PNG image into an executable deep-zoom cartridge** that opens identically in the desktop Studio or a `< 2 MB` static web playground with zero backend server.

## Part A: executable PNG cartridge specification (`png_cartridge.rs`)

Embed optional, versioned metadata chunks inside standard PNGs (completely invisible to Discord, GitHub, Reddit, or OS image viewers):

| PNG Chunk Keyword | Encoding | Contents |
| --- | --- | --- |
| `xaos.scene` | `zTXt` (compressed) / `iTXt` | Lossless `.xaos.json` scene snapshot (full `BigFixed` decimal coordinates, formula, plane, palette, filters, `max_iterations`). |
| `xaos.script` | `zTXt` (compressed) / `iTXt` | Optional `.js` animated tour or tutorial script. |
| `xaos.formula` | `zTXt` (compressed) / `iTXt` | Optional inline source ([formula compiler plan](complete/user-formula-compiler.md)) or file source ([formula file plan](formula-file-compatibility.md)). Once the compiler exists, embedded scenes will already carry inline formulas. |

### Security and sandboxing rules

- **Zip-bomb protection:** Enforce strict bounded decompression (`MAX_CARTRIDGE_BYTES = 1 MiB` total unpacked payload across all `xaos.*` chunks) before parsing.
- **JSON safety:** Reuse `scene/json.rs`'s zero-dependency recursive-descent parser with `MAX_JSON_DEPTH = 128`.
- **Script consent & sandboxing:** Dropping a cartridge PNG containing `xaos.script` immediately renders the live interactive `xaos.scene` view and displays a non-intrusive **"Play Embedded Tour"** pill rather than silently auto-executing untrusted code. Scripts run in the Boa sandbox on desktop, and in the browser under the [isolation rules](browser-platform.md#isolating-scripts) of the browser plan.

## Part B: `< 2 MB` WebGPU + `+simd128` browser playground

```mermaid
flowchart LR
    PNG["Shared PNG Cartridge (xaos.scene / script / formula)"] -->|"drag & drop"| Web["Static Web Playground (< 2 MB WASM)"]
    Web --> Detect{"Browser Capabilities"}
    Detect -->|"WebGPU (navigator.gpu)"| GPU["WGSL (f32 / df64 / FloatExp32) + Worker OrbitWorker"]
    Detect -->|"COOP/COEP Workers"| Multi["WASM +simd128 Multi-Worker ZoomEngine"]
    Detect -->|"Universal Fallback"| Single["Single-Worker 12 ms rAF WASM +simd128"]
    Web --> Embed["?embed=1 Blog / Tutorial Widget"]
    Web --> Out["Save Cartridge PNG / Shareable URL"]
```

### Automatic 3-tier browser compute selection

1. **Tier 1 — WebGPU (`navigator.gpu`):** Runs the [GPU compute plan](gpu-compute-backend.md)'s exact WGSL shaders (`f32`, `df64`, `f32`/`FloatExp32` perturbation+BLA) at native GPU speed inside the browser while a background Web Worker runs `xaos-core`'s `OrbitWorker` (`BigFixed` + `BlaTable`) and 1D DP `AxisPlan`.
2. **Tier 2 — WebGL2 + COOP/COEP Workers:** When WebGPU is unavailable but `crossOriginIsolated == true`, runs multi-core WASM `+simd128` `ZoomEngine` across a `SharedArrayBuffer` worker pool.
3. **Tier 3 — Universal Fallback:** Single coordinator Web Worker driving incremental 12 ms `requestAnimationFrame` WASM `+simd128` rendering on every modern browser regardless of headers or GPU flags.

### Playground and embed UX

- **Live Split-Pane Editor (optional drawer):** Edit `.js` tours or custom formulas alongside the canvas using the browser's native JS engine (zero embedded JS-engine bytes in the `.wasm` bundle).
- **One-click "Save Cartridge PNG":** Exports the live view (plus optional active `.js` tour and custom formula) as a self-contained downloadable PNG cartridge.
- **Minimal `?embed=1` Mode:** Chromeless interactive widget for embedding live deep-zoom fractals inside technical blogs, documentation, and math courses. Pages that need to control the fractal use the [embeddable canvas](embeddable-canvas.md) instead.

## Proposed modules

- `crates/xaos-core/src/scene/png_cartridge.rs` — Pure-`std` cartridge descriptor, bounded PNG chunk scanner/validator, and `MAX_CARTRIDGE_BYTES` / `MAX_JSON_DEPTH` guards.
- `crates/xaos-desktop/src/gui/scene_drop.rs` — Register `.png` drop handler inspecting `xaos.*` chunks (opening the live view and offering **"Play Embedded Tour"** when `xaos.script` is present).
- `crates/xaos-web/src/{backend_select,playground,cartridge_io}.rs` — 3-tier WebGPU / COOP-COEP / fallback selector, `?embed=1` chrome toggle, drag-and-drop PNG cartridge loader, and Blob PNG downloader.

## Phased implementation roadmap

1. **Phase 1 — Cartridge Schema & Desktop Drop Support:** Implement `png_cartridge.rs` validation/parsing, wire PNG export to write `xaos.scene` (plus optional `xaos.script` / `xaos.formula`), and add desktop `.png` drag-and-drop support in `scene_drop.rs`.
2. **Phase 2 — Static `< 2 MB` WASM Playground:** Ship the browser plan's WASM `+simd128` playground with drag-and-drop cartridge loading, live split-pane JS editor, and `?embed=1` mode.
3. **Phase 3 — WebGPU Compute Backend:** Plug the GPU compute plan's WGSL shaders into `crates/xaos-web` with automatic 3-tier capability detection and fallback.
4. **Phase 4 — Cartridge Export & Docs Integration:** Add downloadable cartridge PNG export in the browser, verify zero-server static hosting (GitHub Pages / Cloudflare Pages), and add interactive embeds to docs.

## Testing and verification

- **Cartridge round-trip:** Export a `1e-220` scene + multi-step `.js` tour + custom formula into a PNG cartridge, reload via `png_cartridge.rs` on both desktop and WASM, and assert exact `BigFixed` coordinate, script, and formula equality.
- **Security / fuzz tests:** Feed truncated PNGs, malformed `zTXt` CRC/lengths, and synthetic zip-bomb payloads exceeding `MAX_CARTRIDGE_BYTES` (`1 MiB`) and confirm clean rejection without panic or OOM.
- **Browser compute parity:** Verify WebGPU (`f32`/`df64`/`FloatExp32`), COOP/COEP multi-worker, and single-worker fallback render matching views from the same cartridge PNG.
- **Bundle size:** Record the size of the release gzipped `.wasm` payload, excluding optional bundled assets fetched lazily.
