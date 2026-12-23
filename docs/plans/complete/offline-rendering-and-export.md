# Offline rendering and export

- **Status:** Completed (see [implementation notes](#implementation-notes))
- **XaoS references:** `src/ui-hlp/render.cpp`, `src/ui/image_qt.cpp`, `src/ui-hlp/menu.cpp` (`Save as PNG`, `Render`, `Render Image`)
- **Dependencies:** [Desktop studio and localization](desktop-gui-and-i18n.md) (UI expansion), [Image filter pipeline](image-filter-pipeline.md), [Navigation, autopilot and history](navigation-autopilot-and-history.md), [Scripting, scenes and tutorials](js-scripting-json-scenes-and-tutorials.md)
- **Target modules:** `src/export/`, `src/gui/inspector/export_section.rs`
- **Cargo features:** `export` (`png`, `overlay-cpu`), optional `hdr` (`exr`), optional `extra-formats` (`image` with `webp`), `cli` (`clap`)

## Scope and XaoS legacy baseline

XaoS supports saving the current frame as PNG and offline rendering of `.xaf` animation scripts to numbered image sequences at arbitrary dimensions, framerates, and quality levels:

- **Still Image Export:** Save current view as PNG (any resolution, including >4K/8K larger than the window) with full non-budgeted quality and optional antialiasing (2×2 / 4×4 SSAA).
- **Offline Animation Rendering:** Replay a `.js` animation script using deterministic virtual-clock stepping (`ScriptRuntime::tick`) into a frame sequence (`frame0000.png`, …) with optional antialiasing, exact mode (`slowmode`), and composited tutorial text/vector lines.
- **Headless CLI Mode:** Batch-render images and animations on servers without opening a display window.

### Legacy limitations in XaoS

- `render.cpp` allocates a full duplicate screen buffer (`saveddata`) and runs byte-by-byte `memcmp` to detect unchanged frames.
- Renders strictly into RAM at full output resolution — large 8K/16K exports risk OOM.
- No resume capability if a multi-hour animation render is interrupted.
- Exported PNGs discard the exact fractal coordinates and parameters.
- No direct video pipe (`ffmpeg`).

## Modernized design and improvements

- **Reproducible PNG Metadata (`tEXt` / `zTXt`)**: Every exported PNG embeds the exact `.xaos.json` scene (including full `BigFixed` coordinates!) in a `xaos-json` metadata chunk. Dragging any exported PNG back into `xaos-rs` ([desktop studio plan](desktop-gui-and-i18n.md)) restores the exact fractal and lets you keep zooming.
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

## Recommended Rust crates and alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| PNG encoding & metadata | **`png`** | `export` | Pure Rust, streaming writer (`StreamWriter`), first-class `tEXt`/`zTXt` chunk API for `.xaos.json` embedding, zero C dependencies. |
| HDR / 16-bit float export | Optional **`exr`** | `hdr` | Pure-Rust OpenEXR encoder for linear HDR workflows. |
| Additional formats (WebP, etc.) | Optional **`image`** (default-features = false, selective features) | `extra-formats` | Opt-in only so default builds stay lean. |
| Tutorial overlays | **`tiny-skia` + `cosmic-text`** (navigation plan) | `overlay-cpu` | Consistent anti-aliased lines and Unicode text in headless renders. |
| Video encoding | External **`ffmpeg`** via `std::process::Command` | `export` | Avoids complex native C bindings (`ffmpeg-next`/libx264) while supporting every codec (H.264, H.265, AV1, ProRes). |
| Progress reporting | Optional **`indicatif`** | `cli` | Clean ETA/progress bar for multi-frame CLI renders. |

## Proposed Rust architecture and APIs

- `src/export/mod.rs` — `ImageExportOptions`, `AnimExportOptions`, `ExportProgress` callback trait (used by both CLI progress bar and GUI modal).
- `src/export/png_io.rs` — Streaming PNG writer + `xaos-json` `zTXt` metadata embedder and `read_scene_from_png(path)`.
- `src/export/tiled.rs` — Tiled high-resolution renderer with halo padding and shared `ReferenceOrbit` across tiles.
- `src/export/anim.rs` — Virtual-time `.js` animation renderer with static-frame deduplication, checkpoint manifest (`--resume`), and cancellation (`AtomicBool`).
- `src/export/video.rs` — Optional `ffmpeg` stdin pipe helper with graceful error reporting when `ffmpeg` is absent.

### UI integration

- Registers `File → Export Image…`, `Export Animation…`, and quick `Save PNG` in the [desktop studio plan](desktop-gui-and-i18n.md)'s lean OS menu bar and `CommandRegistry`, plus PNG metadata import in `DropHandler`.
- Plugs `src/gui/inspector/export_section.rs` into the desktop studio plan's **`Animate & Export` Inspector tab** via `InspectorRegistry` (resolution/AA/FPS/video settings, live progress bar, cancel button wired to `ExportProgress`) and adds a **live aspect-ratio crop overlay** via `CanvasOverlay`.

## Implementation phases

1. Single-frame PNG export with `xaos-json` `zTXt` metadata embedding and `read_scene_from_png` import.
2. Tiled high-resolution renderer with filter halo padding and shared `ReferenceOrbit` + streaming PNG writer.
3. Headless `.js` animation renderer driven by `ScriptRuntime::tick(1.0 / fps)` + `overlay-cpu` compositing + state-hash deduplication + `--resume` manifest.
4. Optional `ffmpeg` video pipe, `exr` HDR output, `clap` CLI subcommands (`render-image`, `render-anim`), and `export_section.rs` + live crop overlay + PNG drag-and-drop registration in the desktop studio plan's `Animate & Export` tab.

## Testing and verification

- **Metadata round-trip**: Export PNG with a deep-zoom `1e-180` scene, read back via `read_scene_from_png`, and verify exact coordinate/formula/palette equality.
- **Tiled seam check**: Render a 1024×1024 image with Emboss and Sobel enabled both untiled and as 4×4 tiles with halo padding; assert byte-for-byte equality.
- **Animation determinism**: Render a short `.js` clip twice with virtual clock stepping and assert identical frame hashes; verify static-frame deduplication skips fractal evaluation during `sleep(...)`.
- **Resume test**: Interrupt an animation render midway and resume from manifest; confirm missing frames complete with zero corruption.

## Implementation notes

Implemented in `crates/xaos-desktop/src/export/` with optional `export`, `cli`,
`overlay-cpu`, `hdr`, and `extra-formats` features. Default desktop builds include
export and CLI; a display-free build uses `--no-default-features --features
cli,scripting`. The zero-dependency core exposes its worker pool and adds absolute
coordinate entry points for deterministic starfield/stereogram tiles.

All four phases are wired through CLI commands and the Export Inspector, native
File menu/command registry, live crop overlay, and PNG scene drop/open handler.
Regression coverage includes deep-coordinate/Unicode metadata, 16-bit/sRGB PNG,
1024×1024 Sobel+Emboss seams, strip/global random filter seams, rotation and SSAA,
Unicode overlay bands, deterministic deduplication, cancellation, corruption
repair, exact temporal resume, optional formats, and video pipe lifecycle/errors.

Deliberate implementation choices and current limits:

- Offline JavaScript uses seeded randomness and virtual `Date` time.
  `waitComplete()` includes motion-blur convergence, matching UI render completion
  so tutorials such as `mset.js` retain their iteration-step pacing. Offline blur
  uses the full virtual frame duration without interactive timestep clamps.
- Temporal resume replays from frame zero to reconstruct the exact accumulator,
  instead of approximating it with an N-frame warm-up. Non-temporal frames before
  the resume index only advance script/session time.
- Static frames use atomic file copies. Full-size frame comparison is avoided by
  scene/overlay state signatures; the existing motion-blur accumulator retains its
  own source cache. Animated rendering uses full frame buffers.
- Resume validates the state represented by cached pixels independently of skipped
  replay frames, including scripts that toggle temporal effects.
- Precision selection uses output sample spacing, including SSAA, and shares the
  core renderer’s perturbation threshold.
- Notification visibility does not hide tutorial subtitles in exported images.
- 3D strips transpose through a temporary disk spool; local-filter bands stream
  directly to PNG. All offline rotation uses exact analytic coordinates.
- CPU overlays use tiny-skia and cosmic-text, with system font fallback. Identical
  text output across machines requires identical installed fonts.
- 16-bit PNG promotes the engine's 8-bit colors; EXR currently stores linear RGB
  converted from display colors. Unclipped HDR lighting and a smooth-potential EXR
  channel remain follow-up work. WebP/EXR use full frame buffers and do not embed
  PNG scene metadata.
- `--slowmode` disables periodicity; spatial effects use center-sample potentials
  and supersampled colors. The offline path evaluates every pixel without solid
  guesses or interactive budgets.
- Video is H.264/MP4 via external ffmpeg; resume is available for PNG sequences.

See the [user guide](../../user-guide.md#offline-rendering-and-export) for commands, framing, output safety and feature details.

### Export lint follow-up

The [workspace Clippy findings recorded during the browser milestone](../browser-platform.md#verification) were resolved in the motion-blur branch, 3D scanline decoding, video dimension checks and a precision test fixture. On macOS with Rust 1.100.1, `./dev lint` passed with warnings denied. `./dev check` passed all 13 export integration tests as part of the workspace suite. The release smoke test reproduced a PNG and a missing animation frame byte for byte. A separate CLI check encoded a two-frame 160×100 MP4 with ffmpeg and rejected odd width and odd height independently.
