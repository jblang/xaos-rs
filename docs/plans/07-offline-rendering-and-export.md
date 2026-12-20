# Plan 07: Offline Rendering & Export

- **Status:** Planned
- **XaoS References:** `src/ui-hlp/render.cpp`, `src/ui/image_qt.cpp`, `src/ui-hlp/menu.cpp` (`Save as PNG`, `Render`, `Render Image`)
- **Dependencies:** [01](01-desktop-gui-and-i18n.md) (UI expansion), [04](04-image-filter-pipeline.md), [05](05-navigation-autopilot-and-history.md), [06](06-js-scripting-json-scenes-and-tutorials.md)
- **Target Modules:** `src/export/`, `src/gui/inspector/export_section.rs`
- **Cargo Features:** `export` (`png`, `overlay-cpu`), optional `hdr` (`exr`), optional `extra-formats` (`image` with `webp`), `cli` (`clap`)

## 1. Scope & XaoS Legacy Baseline

XaoS supports saving the current frame as PNG and offline rendering of `.xaf` animation scripts to numbered image sequences at arbitrary dimensions, framerates, and quality levels:

- **Still Image Export:** Save current view as PNG (any resolution, including >4K/8K larger than the window) with full non-budgeted quality and optional antialiasing (2×2 / 4×4 SSAA).
- **Offline Animation Rendering:** Replay a `.js` animation script using deterministic virtual-clock stepping (`ScriptRuntime::tick`) into a frame sequence (`frame0000.png`, …) with optional antialiasing, exact mode (`slowmode`), and composited tutorial text/vector lines.
- **Headless CLI Mode:** Batch-render images and animations on servers without opening a display window.

### Legacy Limitations in XaoS
- `render.cpp` allocates a full duplicate screen buffer (`saveddata`) and runs byte-by-byte `memcmp` to detect unchanged frames.
- Renders strictly into RAM at full output resolution — large 8K/16K exports risk OOM.
- No resume capability if a multi-hour animation render is interrupted.
- Exported PNGs discard the exact fractal coordinates and parameters.
- No direct video pipe (`ffmpeg`).

## 2. Modernized Design & Improvements

- **Reproducible PNG Metadata (`tEXt` / `zTXt`)**: Every exported PNG embeds the exact `.xaos.json` scene (including full `BigFixed` coordinates!) in a `xaos-json` metadata chunk. Dragging any exported PNG back into `xaos-rs` ([01](01-desktop-gui-and-i18n.md)) restores the exact fractal and lets you keep zooming.
- **Tiled High-Resolution Renderer (8K / 16K+)**:
  - **Filter-aware tiling geometry:** Small halo-padded tiles (e.g., 1024×1024) work for local filters (`Edge`, `Emboss`, `AA`). Global-dependency projections use strip geometry: **full-height vertical strips** for `Pseudo-3D` (column projection) and **full-width horizontal strips** for `SIRDS Stereogram` (row constraints).
  - **Shared `ReferenceOrbit`**: In deep-zoom perturbation mode, computes the reference orbit (and `BlaTable`) **once** and shares it read-only across all tiles!
  - Streams completed scanline bands directly to disk via the `png` crate's streaming writer (`StreamWriter`), bounding RAM even for 16K posters, and emits a standard **`sRGB` color-profile chunk** for consistent rendering across macOS/Windows/Linux viewers.
- **Optional 16-bit PNG & HDR EXR**: Optionally emit 16-bit/channel PNG or linear-float OpenEXR (`exr` crate) storing smooth potential or HDR-lit Pseudo-3D data.
- **Static-Frame Deduplication & Resumable Animation Renders**:
  - Tracks a content hash / `state_version` (zero extra full-frame `memcmp` copy!) to hard-link or copy identical consecutive animation frames during pauses (`await sleep(...)`), **waiting for any active temporal filter (Motion Blur EMA) to converge** before deduplicating.
  - Writes a tiny JSON/TOML checkpoint manifest after each frame so interrupted renders resume cleanly with `--resume` (running an **N-frame warm-up window** prior to the resume index when temporal filters are active).
- **Direct `ffmpeg` Piping (optional)**: `--video out.mp4` spawns `ffmpeg` via `std::process::Command` streaming raw RGBA frames over `stdin`, eliminating gigabytes of intermediate PNG files when `ffmpeg` is installed.
- **Headless CLI Subcommands**:
  - `xaos-rs render-image --scene scene.xaos.json -o out.png --width 3840 --height 2160 --aa 2`
  - `xaos-rs render-anim --script tutorial.js -o frames/ --width 1920 --height 1080 --fps 60 --video out.mp4`

## 3. Recommended Rust Crates & Alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| PNG encoding & metadata | **`png`** | `export` | Pure Rust, streaming writer (`StreamWriter`), first-class `tEXt`/`zTXt` chunk API for `.xaos.json` embedding, zero C dependencies. |
| HDR / 16-bit float export | Optional **`exr`** | `hdr` | Pure-Rust OpenEXR encoder for linear HDR workflows. |
| Additional formats (WebP, etc.) | Optional **`image`** (default-features = false, selective features) | `extra-formats` | Opt-in only so default builds stay lean. |
| Tutorial overlays | **`tiny-skia` + `cosmic-text`** (Plan 05) | `overlay-cpu` | Consistent anti-aliased lines and Unicode text in headless renders. |
| Video encoding | External **`ffmpeg`** via `std::process::Command` | `export` | Avoids complex native C bindings (`ffmpeg-next`/libx264) while supporting every codec (H.264, H.265, AV1, ProRes). |
| Progress reporting | Optional **`indicatif`** | `cli` | Clean ETA/progress bar for multi-frame CLI renders. |

## 4. Proposed Rust Architecture & APIs

- `src/export/mod.rs` — `ImageExportOptions`, `AnimExportOptions`, `ExportProgress` callback trait (used by both CLI progress bar and GUI modal).
- `src/export/png_io.rs` — Streaming PNG writer + `xaos-json` `zTXt` metadata embedder and `read_scene_from_png(path)`.
- `src/export/tiled.rs` — Tiled high-resolution renderer with halo padding and shared `ReferenceOrbit` across tiles.
- `src/export/anim.rs` — Virtual-time `.js` animation renderer with static-frame deduplication, checkpoint manifest (`--resume`), and cancellation (`AtomicBool`).
- `src/export/video.rs` — Optional `ffmpeg` stdin pipe helper with graceful error reporting when `ffmpeg` is absent.

### UI Integration (Expanding Plan 01)
- Registers `File → Export Image…`, `Export Animation…`, and quick `Save PNG` in Plan [01](01-desktop-gui-and-i18n.md)'s lean OS menu bar and `CommandRegistry`, plus PNG metadata import in `DropHandler`.
- Plugs `src/gui/inspector/export_section.rs` into Plan 01's **`Animate & Export` Inspector tab** via `InspectorRegistry` (resolution/AA/FPS/video settings, live progress bar, cancel button wired to `ExportProgress`) and adds a **live aspect-ratio crop overlay** via `CanvasOverlay`.

## 5. Implementation Phases

1. Single-frame PNG export with `xaos-json` `zTXt` metadata embedding and `read_scene_from_png` import.
2. Tiled high-resolution renderer with filter halo padding and shared `ReferenceOrbit` + streaming PNG writer.
3. Headless `.js` animation renderer driven by `ScriptRuntime::tick(1.0 / fps)` + `overlay-cpu` compositing + state-hash deduplication + `--resume` manifest.
4. Optional `ffmpeg` video pipe, `exr` HDR output, `clap` CLI subcommands (`render-image`, `render-anim`), and `export_section.rs` + live crop overlay + PNG drag-and-drop registration in Plan 01's `Animate & Export` tab.

## 6. Testing & Verification

- **Metadata round-trip**: Export PNG with a deep-zoom `1e-180` scene, read back via `read_scene_from_png`, and verify exact coordinate/formula/palette equality.
- **Tiled seam check**: Render a 1024×1024 image with Emboss and Sobel enabled both untiled and as 4×4 tiles with halo padding; assert byte-for-byte equality.
- **Animation determinism**: Render a short `.js` clip twice with virtual clock stepping and assert identical frame hashes; verify static-frame deduplication skips fractal evaluation during `sleep(...)`.
- **Resume test**: Interrupt an animation render midway and resume from manifest; confirm missing frames complete with zero corruption.
