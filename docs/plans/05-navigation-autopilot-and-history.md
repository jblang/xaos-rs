# Plan 05: Navigation, Autopilot & History

- **Status:** Completed
- **XaoS References:** `src/ui-hlp/autopilot.cpp`, `autod.h`, `ui_helper.cpp`, `wstack.cpp`, `messg.cpp`, `ui/mainwindow.cpp`
- **Dependencies:** [01](01-desktop-gui-and-i18n.md) (UI expansion), [02](02-formula-engine-and-fractal-library.md), [04](04-image-filter-pipeline.md)
- **Target Modules:** `src/nav/`, `src/overlay/`, `src/gui/prefs_dialog.rs`
- **Cargo Features:** default (`nav` + `history` pure `std`), `config` (`serde`, `toml`, `directories`, `url`), `overlay-cpu` (`tiny-skia`, `cosmic-text`), `cli` (`clap`), `clipboard` (`arboard`)

## 1. Scope & XaoS Legacy Baseline

`xaos-rs` already has cursor-centered hold-to-zoom (`ZoomKinematics`), speed controls, coordinate dump (`D`), interactive goto/zoom prompt (`G`), and CLI target flags. Building on Plan [01](01-desktop-gui-and-i18n.md)'s `SessionState`/`SessionController` (XaoS classic default: `Left`-hold zoom in, `Right`-hold zoom out, `Middle`-drag pan, scroll-wheel zoom, and `Shift+Drag` Zoom Box), this plan adds the remaining XaoS navigation, history, and UI-helper features:

- **Interactive Navigation:**
  - `Middle`-drag panning by default (using `BigFixed` shifts), plus an optional `left_drag_pan` Preferences toggle for trackpad/modern-style left-drag panning.
  - Scroll-wheel discrete/smooth zoom toward cursor.
  - `Alt+Drag` mouse rotation (coupled with [04](04-image-filter-pipeline.md)).
  - Fixed-step zoom mode (constant zoom ratio per frame, independent of wall-clock dt).
  - Calculation interrupt (`z`) and forced recalculate (`r`).
  - Exact View entry/inspection (`center_x`, `center_y`, `span_x`, `span_y`, `angle`).
- **Autopilot (`a`):** Continuous hands-free zooming that hunts for visually interesting fractal boundaries and zooms back out of barren/uniform regions or dead ends.
- **Undo / Redo (`u`):** 256-level history stack covering view, formula, coloring, palette, filters, and parameters.
- **Non-Destructive Overlays:**
  - Cartesian coordinate grid (`g`).
  - Status (`/`) and Ministatus (`l`) HUD overlays.
  - Transient notification/message queue with auto-expiration and `Hide Messages` (`v`).
  - Vector line & subtitle overlay layer (shared with [06](06-js-scripting-json-scenes-and-tutorials.md) tutorials).
- **Position URL Sharing & Persistent Config:** `Copy position URL` / open position URL, plus saving/loading user preferences (`config.toml`).

### Legacy Limitations in XaoS
- `autopilot.cpp` randomly samples RGB pixel colors (`autod.h`), making it sensitive to palette choice, and hits `f64` precision limits early and resets to the root view.
- Undo/Redo serializes the entire fractal state to an XPL text string inside `char *undos[256]`, losing precision or failing to handle deep coordinates cleanly.
- `wstack.cpp` destructively copies raw pixels out of the framebuffer to save regions underneath text/lines and restores them before the next calculation pass.

## 2. Modernized Design & Improvements

- **Sample-Space Entropy Autopilot**:
  - Divides the current `FractalSample` grid into coarse tiles (e.g., 16×16).
  - Scores each tile using **escape-iteration Shannon entropy**, **interior/exterior boundary density**, and **variance of `smooth_frac`** — completely independent of the active palette!
  - Smoothly steers toward the highest-scoring tile using `Viewport::zoom_toward_target`, smoothly zooms out when entropy collapses (uniform solid/exterior), and detects oscillation or dead ends via zoom-depth history.
  - Leverages `xaos-rs`'s `1e-250` perturbation engine so autopilot cruises far past `f64`'s `~1e-13` wall before smoothly transitioning back out.
- **Typed `Arc`-Backed Undo/Redo Stack**:
  - Stores immutable `SessionState` snapshots (wrapping heavy fields like custom palette stops or compiled user formula text in `Arc`) inside a bounded 256-entry ring/stack with coalescing for continuous mouse drags/zooms (committing one entry per gesture rather than 60/sec).
- **Non-Destructive Composited Overlay Layer**:
  - Replaces `wstack.cpp` pixel backups completely. Overlays are described as a declarative `OverlayScene` (Cartesian grid lines, tutorial vector lines with ease-in/out morphing, positioned subtitles, toast messages, status telemetry).
  - **Deep-zoom precision:** Complex-space Cartesian grid ticks and `mode: "complex"` tutorial lines store **`BigFixed` coordinates** and project relative to `rect.origin` via `sub_to_f64` so overlays stay rock-steady down to span `1e-250` (never snapping from `f64` cancellation).
  - In the GUI ([01](01-desktop-gui-and-i18n.md)), `egui`/`wgpu` composites `OverlayScene` directly on the GPU.
  - In headless rendering ([07](07-offline-rendering-and-export.md)), `tiny-skia` + `cosmic-text` rasterize the exact same `OverlayScene` onto CPU pixel buffers.
- **Cooperative Mid-Frame Cancellation (`z`):** Thread a shared `cancel: Arc<AtomicBool>` through `calculate_interleaved`, `btrace`, and `refine_interior_pixels` (matching `OrbitWorker`) so interrupting a heavy settled frame stops immediately instead of waiting for completion.
- **URL Sharing & Config**:
  - Encodes `formula`, `mode`, `x`, `y` (exact `BigFixed` decimal), `span`, `angle`, `plane`, `iter`, `palette`, and coloring modes into a compact URL query string compatible with `xaos.app` conventions where fields overlap.

## 3. Recommended Rust Crates & Alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| CLI parsing | **`clap`** (derive) | `cli` | Replaces hand-rolled `parse_cli_args` in `src/main.rs` with subcommands, shell completions, and typed validation. |
| Config persistence | **`serde` + `toml` + `directories`** | `config` | Idiomatic cross-platform OS config path (`~/.config/xaos-rs/config.toml`, macOS `Application Support`, Windows `AppData`). |
| Position URLs | **`url`** | `config` | Standards-compliant query encoding/decoding for deep decimal coordinates and custom formulas. |
| Clipboard | **`arboard`** | `clipboard` | Pure-Rust cross-platform clipboard for copying coordinates and position URLs. |
| CPU Overlay Rasterizer | **`tiny-skia` + `cosmic-text`** | `overlay-cpu` | Anti-aliased vector lines/grid and full Unicode/CJK/RTL text shaping without requiring a GPU or GUI framework. |

## 4. Proposed Rust Architecture & APIs

- `src/nav/controller.rs` — `SessionState`, `SessionController` handling XaoS classic zoom/pan (plus optional `left_drag_pan` preference), wheel zoom, `Alt+Drag` rotate, fixed-step zoom, interrupt (`AtomicBool`), and recalculate.
- `src/nav/autopilot.rs` — `Autopilot` with tile-based `FractalSample` entropy & boundary-gradient scoring, oscillation guard, and depth-limit bounce-out.
- `src/nav/history.rs` — `HistoryStack` (bounded 256 `SessionState` entries with gesture coalescing, `undo()`, `redo()`).
- `src/nav/position_url.rs` — `encode_position_url` / `decode_position_url`.
- `src/nav/config.rs` — `UserConfig` TOML load/save with graceful defaults.
- `src/overlay/mod.rs` — Declarative `OverlayScene` (`GridOverlay`, `LineItem`, `TextItem`, `ToastMessage`, `StatusHud`).
- `src/overlay/cpu_render.rs` (`#[cfg(feature = "overlay-cpu")]`) — Renders `OverlayScene` onto `[u32]` buffers using `tiny-skia` + `cosmic-text`.

### UI Integration (Expanding Plan 01)
- Registers `Edit → Undo/Redo`, `Copy position URL`, `Autopilot`, `Cartesian Grid`, `Status/Ministatus`, `Hide Messages`, and `Preferences` in Plan [01](01-desktop-gui-and-i18n.md)'s lean OS menu bar and `CommandRegistry`.
- Extends Plan 01's **`View` Inspector tab** with the **Visual Undo/Redo History Filmstrip**, thumbnail **Location Bookmarks / Favorites shelf**, Autopilot, and rotation dial; renders `OverlayScene` (Cartesian grid, expiring toast messages, status layer) via `CanvasOverlay` in `egui`/`wgpu`; and adds `src/gui/prefs_dialog.rs`.

## 5. Implementation Phases

1. Extend Plan 01's `SessionState` + `SessionController` with drag-rotate, fixed-step zoom, and cooperative mid-frame cancellation (`Arc<AtomicBool>` in `calculate_interleaved`, `btrace`, and `refine_interior_pixels`).
2. Add `HistoryStack` (256-entry `Arc`-backed Undo/Redo with gesture coalescing).
3. Implement sample-space entropy `Autopilot` tuned across Mandelbrot, Multibrots, Julia, and deep perturbation zooms.
4. Build declarative `OverlayScene` (Cartesian grid, status/ministatus, expiring toast messages, vector line & subtitle primitives) + optional `overlay-cpu` rasterizer.
5. Add `UserConfig` (`serde` + `toml` + `directories`), position URL encoder/decoder (`url` + `arboard`), and register Undo/Redo filmstrip, bookmarks shelf, `OverlayScene`, Autopilot, and Preferences UI in Plan 01's shell.

## 6. Testing & Verification

- **Autopilot test**: Run headless `Autopilot` for 500 simulated frames on Mandelbrot and verify it reaches `span < 1e-10` without getting stuck on a solid black/exterior tile or emitting `NaN`.
- **History coalescing**: Verify 100 zoom steps within one mouse-down gesture collapse into a single undo entry and round-trip cleanly across `undo()` / `redo()`.
- **Position URL round-trip**: Property-test (`proptest`) exact `BigFixed` coordinates (down to `1e-250`) through `encode_position_url` → `decode_position_url`.
- **Overlay non-destructiveness**: Confirm toggling Cartesian grid and toast messages never modifies `ZoomEngine`'s `FractalSample` buffers or triggers recomputation.
