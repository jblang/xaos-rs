# Plan 01: Desktop GUI & Internationalization (i18n)

- **Status:** Completed
- **XaoS References:** `src/ui/mainwindow.cpp`, `fractalwidget.cpp`, `customdialog.cpp`, `src/ui-hlp/menu.cpp`, `src/util/xmenu.cpp`, `i18n/*.ts`, `catalogs/*.cat`
- **Dependencies:** Current `xaos-rs` core (`src/zoom/`, `src/mandelbrot/`, `src/bigfixed.rs`, `src/palette.rs`, `src/viewport.rs`)
- **Target Modules:** Cargo workspace split (`crates/xaos-core`, `crates/xaos-desktop`), establishing `src/gui/` and `src/nav/session.rs`
- **Cargo Features:** `gui` (`eframe`, `egui`, `muda`, `rfd`, `arboard`), `gui-minimal` (`winit`, `softbuffer`), `i18n` (`fluent-bundle`, `unic-langid`, `sys-locale`)

## 1. Scope & Modern Studio Vision

`xaos-rs` currently ships a minimal single-window `minifb` frontend with keyboard/mouse bindings and status in the window title bar. Switching to the modern desktop GUI **first** lets every subsequent feature ([02](02-formula-engine-and-fractal-library.md)–[08](08-user-formula-compiler.md)) wire its inspector sections, canvas tools, overlays, commands, and drag-and-drop handlers directly into the real UI as it is built.

Rather than replicating XaoS's 1990s 8-menu cascade or modal dialog hierarchy, this plan defines a **canvas-first, logically organized fractal exploration studio** that takes proven ideas from modern fractal programs (Ultra Fractal, Fraqtive, Gnofract 4D, Mandelbulber, Kalles Fraktaler) and modern creative tools (Blender, Lightroom, Figma):

- **Canvas-First Exploration & Zen Mode (`Tab` / `F`):** Full-bleed edge-to-edge fractal viewport at native Retina DPI, neutral dark-canvas-first chrome (with OS light/dark theme support so vibrant fractal palettes pop), and a single-key toggle to hide all UI chrome for distraction-free exploration.
- **Floating Telemetry HUD Pill (Clickable Chips):** Compact translucent pill anchored unobtrusively at the edge of the canvas displaying Magnification (`1.42e48×`), precision engine badge (`f64` / `PERT` + reference-orbit progress), FPS / frame time, Max Iterations, and the active Formula / Palette swatch. Clicking any chip opens the matching Inspector tab directly (inspired by Lightroom/Figma status bars and Kalles Fraktaler's precision telemetry).
- **Direct-Manipulation Canvas Tools:** Use **XaoS classic mouse navigation by default** (`Left`-hold = continuous zoom in, `Right`-hold = continuous zoom out, `Middle`-drag = pan), paired with scroll-wheel zoom toward cursor, **`Alt+Drag` / two-finger rotation**, and a **`Shift+Drag` rotatable Zoom Box** (inspired by Ultra Fractal, Gnofract 4D, and Fraqtive — draws a live aspect-locked selection frame with a rotation handle; press `Enter` or double-click inside to zoom cleanly into the selection). Plan [05](05-navigation-autopilot-and-history.md) adds an optional Preferences toggle for left-drag-pan mode.
- **Logical Collapsible Inspector Sidebar (5 Task-Oriented Tabs):** Instead of burying 60+ toggles inside deep menus, group controls by workflow into five collapsible sidebar tabs (inspired by Ultra Fractal's Properties Window + Blender/Lightroom), populated incrementally from Plan 01 through Plan 08:
  1. **`Fractal`** *(Plans 02 & 08)* — Thumbnail-backed Formula Gallery, Mandelbrot↔Julia toggle, **live interactive Julia Explorer (PiP or Split View)** with cursor-tracking seed preview & **Orbit Inspector** (Ultra Fractal Switch Mode, Fraqtive, Gnofract 4D), plane transform, `z0_offset`, and (Plan 08) inline/Ultra Fractal code editor + auto-generated `@param` controls.
  2. **`View`** *(Plan 01, expanded in 05)* — Exact `BigFixed` Center X/Y & Span with 1-click copy/paste/URL share, **Location Bookmarks / Favorites shelf** with rendered thumbnails (Ultra Fractal / Mandelbulber / Kalles Fraktaler), rotation dial, zoom speed, Autopilot controls, and **Visual Undo/Redo History Filmstrip** (Plan 05).
  3. **`Color`** *(Plan 01 basic → upgraded in 03)* — Starts with preset swatches, smooth toggle, and live cycling controls; upgrades in Plan 03 to a direct-manipulation **Ultra Fractal-style Visual Gradient Editor** (draggable stops, midpoints, RGB/Oklch curves, density/repeat/offset sliders, procedural seed dice, forward/reverse cycling) plus Out/In/Truecolor/DE selectors.
  4. **`Effects & Quality`** *(Plan 01 quality → expanded in 04)* — Calculation & precision controls (Max Iterations, Bailout, Periodicity, Solid Guessing, Perturbation/BLA status); adds a **Blender/Photoshop-style Modifier Effects Stack** in Plan 04 (drag-to-reorder cards, eye-icon visibility toggles, inline sliders for Edge/Emboss/Pseudo-3D/SIRDS/Motion Blur/Rotation, plus Adaptive AA & Dynamic Resolution).
  5. **`Animate & Export`** *(Plans 06 & 07)* — Script/Tutorial library & bottom playback bar (play/pause/speed/scrub), collapsible JS Console REPL drawer, and high-res still/video Export controls with a **live aspect-ratio crop overlay** drawn directly on the canvas.
- **Lean Idiomatic OS Menu Bar + Fuzzy Command Palette (`Cmd/Ctrl+K`):** Keep the native OS menu bar (`muda`, with automatic `egui` fallback) minimal and idiomatic (`File`, `Edit`, `View`, `Window`, `Help`) instead of stuffing dozens of fractal parameters into OS menus. Power users discover and run any command via the fuzzy `Cmd/Ctrl+K` Command Palette or focus-gated single-key shortcuts.

### Core Shell Scope (Delivered in Plan 01)
- **Full-Bleed Canvas, Zen Mode & Telemetry HUD Pill:** Native Retina DPI viewport, dark-canvas-first theme (with OS light/dark support), `Tab`/`F` Zen toggle, and clickable HUD chips.
- **Collapsible Inspector Sidebar (Initial 3 Active Sections):**
  - `View` (`view_section.rs`): exact `BigFixed` Center X/Y & Span entry with 1-click copy/paste.
  - `Color` (`color_basic.rs`): preset swatch switcher (`XaoS`, `Ocean Fire`, `Electric Ice`), smooth toggle, and live cycling toggle/speed.
  - `Effects & Quality` (`calc_section.rs`): iterations, bailout, periodicity, solid-guessing range, and perturbation toggle/status.
- **Direct-Manipulation Tools:** XaoS classic default (`Left`-hold zoom in, `Right`-hold zoom out, `Middle`-drag pan), scroll-wheel zoom toward cursor, and `Shift+Drag` rotatable Zoom Box scaffold via `SessionState`/`SessionController`.
- **Lean Menu Bar & Command Palette:** `File`, `Edit`, `View`, `Window`, `Help` via `muda` (with `egui` fallback) plus fuzzy `Cmd/Ctrl+K` Command Palette.
- **Desktop Integration:** Fullscreen toggle, clipboard copy/paste (`arboard`), native file dialog plumbing (`rfd`), drag-and-drop hook registry (`DropHandler`), and `--speedtest` benchmark command.
- **Internationalization (`i18n`):** Fluent-based localization supporting XaoS's 17+ existing languages (`cs`, `de`, `es`, `fr`, `hi`, `hu`, `is`, `it`, `pt`, `ro`, `rs`, `ru`, `sk`, `sv`, `tr`, `vi`, `zh`, `he`, `hy`), including CJK, Devanagari, and RTL scripts.

### Incremental UI Expansion by Subsequent Plans

Each later plan plugs into Plan 01's `CommandRegistry`, `InspectorRegistry`, `CanvasOverlay`, and `DropHandler` traits without restructuring the studio shell:

| Plan | Inspector Tab / Drawer | Canvas Tools & Overlays | Commands / Drop Handlers |
| --- | --- | --- | --- |
| [02](02-formula-engine-and-fractal-library.md) Formula Engine & Fractal Library | `Fractal` tab: thumbnail-backed 31-formula gallery, plane transform & `z0_offset` controls | Live interactive **Julia Explorer (PiP or Split View)** with cursor-tracking seed preview & **Orbit Inspector** | Formula switch, plane, Mandelbrot↔Julia toggle, Julia explorer actions in `CommandRegistry` |
| [03](03-coloring-modes-and-palette-system.md) Coloring Modes & Palette System | `Color` tab: upgrades `color_basic.rs` to Ultra Fractal-style visual Gradient Editor (`color_editor.rs`) + Out/In/Truecolor/DE selectors | Live gradient preview strip synced with canvas feedback | Palette generator/seed, shift, reverse-cycle, and coloring mode commands |
| [04](04-image-filter-pipeline.md) Image Filter Pipeline | `Effects & Quality` tab: Blender/Photoshop-style Modifier **Effects Stack** (`effects_stack.rs`) with drag-reorder cards, eye toggles, inline sliders, AA & dynamic-res | Live overscanned rotation preview | Filter toggle, reset stack, rotation & AA mode commands |
| [05](05-navigation-autopilot-and-history.md) Navigation, Autopilot & History | `View` tab: **Visual Undo/Redo History Filmstrip**, thumbnail **Location Bookmarks / Favorites shelf**, Autopilot & rotation dial + `prefs_dialog.rs` | `OverlayScene` Cartesian grid, expiring toast notifications, status layer | `Edit → Undo/Redo`, `Copy position URL`, Autopilot, Grid, Preferences |
| [06](06-js-scripting-json-scenes-and-tutorials.md) JS Scripting & JSON Scenes | `Animate & Export` tab: Tutorial/Script browser + collapsible **JS Console REPL** drawer (`js_console.rs`) | Bottom playback bar (play/pause/speed/scrub) & localized tutorial subtitle overlay | `File → Open/Save .xaos.json`, Record/Play `.js`, `.xaos.json`/`.js` `DropHandler` |
| [07](07-offline-rendering-and-export.md) Offline Rendering & Export | `Animate & Export` tab: high-res still/video Export section (`export_section.rs`) with progress bar & cancel | **Live aspect-ratio crop overlay** drawn directly on the canvas | `File → Export Image / Animation…`, PNG `xaos-json` `DropHandler` |
| [08](08-user-formula-compiler.md) User Formula & UF Compiler | `Fractal` tab: collapsible live formula editor drawer (`formula_editor.rs`) with span-highlighted errors, lazy UF library browser, dynamic `@param` inspector | Inline error indicators & live recompile status | Open/reload User & UF Formula commands |

### Legacy Limitations in XaoS
- Heavy Qt Widgets dependency (`QMainWindow`, `QImage`, `QtOpenGL`) makes builds slow and WASM bundles huge (20+ MB).
- `xmenu.cpp` uses manual C callback arrays with duplicated definitions across menus, CLI flags, scripting commands, and dialogs.
- Deeply nested 8-menu hierarchy and modal numeric dialogs (such as the palette stop editor) bury common workflows and lack live visual previews.

## 2. Modernized Design & Improvements

- **Cargo Workspace Split (`crates/xaos-core`, `crates/xaos-desktop`):** Separating the core early keeps `xaos-core` permanently pure-`std` with zero feature-unification bloat and fast desktop/WASM rebuilds (later adding `crates/xaos-web` in Plan [09](09-web-wasm-platform.md) and responsive mobile targets in Plan [10](10-mobile-touch-platform.md)).
- **`SessionState` / `SessionController` Defined Here:** Establishing the typed `SessionState` + `SessionController` (with XaoS classic zoom/pan, scroll-zoom, and zoom-box actions) in Plan 01 prevents building a throwaway `AppState` only to refactor it in Plan [05](05-navigation-autopilot-and-history.md).
- **Dedicated Render Thread:** Runs `ZoomEngine` off the UI thread, double-buffering finished RGBA frames to the `wgpu` texture so `egui` sliders, zoom boxes, gradient stops, and inspector tabs stay locked at 60–120 Hz even during heavy settled/refinement frames (mirroring Plan [09](09-web-wasm-platform.md)'s coordinator Web Worker).
- **Unified `CommandRegistry`, `InspectorRegistry`, `CanvasOverlay` & `DropHandler`:** Replace `xmenu.cpp` with a declarative `Command` enum/registry driving the lean OS menu bar, focus-gated shortcuts, the fuzzy-search **Command Palette** (`Cmd/Ctrl+K`), CLI actions, and later JS bindings (`xaos.*` in [06](06-js-scripting-json-scenes-and-tutorials.md)). `InspectorRegistry` and `CanvasOverlay` let Plans 02–08 register sidebar sections, drawers, and canvas-space overlays cleanly without modifying the shell.
- **`muda` Fallback & Keyboard Focus Gating:** Use `muda` natively where supported (e.g., macOS `init_for_nsapp()`), automatically falling back to a compact `egui::TopBottomPanel` menu bar on backends where attaching to `eframe`'s `winit` window is restricted (e.g., Linux Wayland). Always gate single-key shortcuts (including `Tab`/`F` Zen toggle) behind `!ctx.wants_keyboard_input()` so typing in editors or the JS Console never triggers hotkeys.
- **GPU Texture Upload & Crisp Overlays:** Upload finished RGBA buffers to a single `wgpu` texture and composite the telemetry HUD pill, zoom box, crop frame, orbit traces, inspector sidebar, and later `OverlayScene` layers at native Retina DPI with zero framebuffer backup overhead.
- **Modern `i18n` Pipeline:** Use Mozilla **Fluent (`.ftl`)** with an offline importer script converting XaoS's `i18n/*.ts` and `catalogs/*.cat` files so existing community translations are preserved.

```mermaid
flowchart TD
    Cmd["CommandRegistry + InspectorRegistry + CanvasOverlay"] --> Menu["Lean OS Menu Bar (muda or egui fallback)"]
    Cmd --> Pal["Command Palette (Cmd/Ctrl+K)"]
    Cmd --> Keys["Focus-Gated Shortcuts + Zen Mode (Tab/F)"]
    Cmd --> Insp["Collapsible Inspector Sidebar (5 Tabs)"]
    Ext["Incremental extensions (Plans 02-08)"] -.->|"register sections, overlays, commands, drop handlers"| Cmd
    Insp --> T1["Fractal (02, 08)"]
    Insp --> T2["View (01, 05)"]
    Insp --> T3["Color (01, 03)"]
    Insp --> T4["Effects & Quality (01, 04)"]
    Insp --> T5["Animate & Export (06, 07)"]
    Menu --> Ctrl["SessionController (SessionState)"]
    Pal --> Ctrl
    Keys --> Ctrl
    T1 --> Ctrl
    T2 --> Ctrl
    T3 --> Ctrl
    T4 --> Ctrl
    T5 --> Ctrl
    Tools["Canvas Tools (Classic Continuous Zoom, Middle-Drag Pan, Rotatable Zoom Box)"] --> Ctrl
    HUD["Floating Telemetry HUD Pill (Clickable Chips)"] -.->|"focus tab"| Insp
    Ctrl --> RT["Dedicated Render Thread (ZoomEngine + WorkerPool)"]
    RT --> Tex["Double-Buffered wgpu Texture (egui/eframe)"]
    Tex --> Screen["Full-Bleed High-DPI Canvas (60-120 Hz)"]
    Tools --> Screen
    HUD --> Screen
    Insp --> Screen
```

## 3. Recommended Rust Crates & Alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Key Alternatives |
| --- | --- | --- | --- |
| Primary GUI Framework (**Committed**) | **`eframe` / `egui`** (`wgpu` backend) | `gui` | Locked in for desktop and shared Web/Mobile UI: ideal for a full-bleed real-time fractal canvas, custom canvas overlays (zoom box, crop frame, orbit traces), draggable gradient stops, live thumbnail shelves, and **direct UI code sharing with WASM** ([09](09-web-wasm-platform.md)) and responsive Mobile layouts ([10](10-mobile-touch-platform.md)). |
| Native OS Menu Bar (**Committed**) | **`muda`** | `gui` | Genuine lean macOS top menu bar and native Windows/Linux menus on top of `winit`/`eframe` (with `egui` fallback where needed). |
| Native File Dialogs | **`rfd`** | `gui` | Async/sync native OS Open/Save dialogs with zero Qt/GTK bloat. |
| Clipboard | **`arboard`** | `clipboard` | Cross-platform copy/paste for exact coordinates and position URLs. |
| Lightweight Fallback | **`winit` + `softbuffer`** | `gui-minimal` | Pure software windowing successor to `minifb` (better HiDPI, drag-and-drop, and scroll-wheel support). |
| Localization (`i18n`) | **`fluent-bundle` + `unic-langid` + `sys-locale`** (+ optional `i18n-embed`) | `i18n` | Robust Rust localization with plurals, fallbacks, and OS locale auto-detection. |
| Font Shaping (CJK/RTL) | **`cosmic-text`** (or bundled Noto subsets) | `i18n` / `gui` | Reliable fallback shaping for CJK, Devanagari, Hebrew, and Armenian scripts in subtitles and inspector UI. |

### Honest Evaluation of GUI Alternatives

- **`iced`**: Strong Elm/MVU architecture, clean theming, and growing accessibility support, but custom real-time widgets (gradient stop editor, rotatable zoom box, orbit traces, collapsible modifier stack over a 60 FPS texture) require noticeably more boilerplate than `egui`, and WASM canvas ergonomics are slightly less direct.
- **`slint`**: Polished native look and excellent embedded/mobile story, but introduces a separate `.slint` DSL, requires careful licensing review for commercial distribution, and is less agile for ad-hoc scientific inspector tools.
- **`tauri`**: Leverages HTML/CSS/JS UIs (easy to reuse `xaos.app`-style web UI), but incurs WebView RAM overhead and IPC serialization penalties if streaming 60 FPS full-screen CPU framebuffers unless paired with a separate WebGPU canvas.

## 4. Proposed Rust Architecture & APIs

- `crates/xaos-core/src/nav/session.rs` — `SessionState` and `SessionController` (XaoS classic continuous zoom, middle-drag pan, scroll-zoom, zoom-box commit, view/calculation/palette setters).
- `crates/xaos-desktop/src/commands.rs` — Unified `Command` enum, `CommandSpec` (`id`, `label_key`, `shortcut`, `category`, `params`), `CommandRegistry`, and `dispatch`.
- `crates/xaos-desktop/src/gui/app.rs` — `XaosApp` implementing `eframe::App` (full-bleed canvas texture upload, Zen Mode state, dark-first/OS theme, render-thread channel, pointer/gesture routing, fullscreen toggle, drag-and-drop dispatch hook).
- `crates/xaos-desktop/src/gui/registry.rs` — `InspectorTab` enum (`Fractal`, `View`, `Color`, `EffectsQuality`, `AnimateExport`), `InspectorSection` trait (`id`, `tab`, `title_key`, `show(&mut Ui, &mut SessionController)`), `InspectorRegistry`, `CanvasOverlay` trait, and `DropHandler` trait consumed by Plans 02–08.
- `crates/xaos-desktop/src/gui/hud.rs` — Clickable translucent Telemetry HUD Pill (magnification, `f64`/`PERT` badge, reference-orbit progress, FPS/ms, max iterations, active formula/palette swatch) and subtle Zen Mode restore hint.
- `crates/xaos-desktop/src/gui/tools.rs` — Direct-manipulation canvas tools: XaoS classic default (`Left`-hold continuous zoom in, `Right`-hold zoom out, `Middle`-drag pan), scroll-wheel zoom toward cursor, `Alt+Drag` rotate hook, and `Shift+Drag` rotatable aspect-locked Zoom Box (left-drag-pan opt-in added in Plan 05 Preferences).
- `crates/xaos-desktop/src/gui/menus.rs` — Lean native `muda` OS menu bar (`File`, `Edit`, `View`, `Window`, `Help`, with `egui` fallback) generated from `CommandRegistry` + fuzzy-search `Cmd/Ctrl+K` Command Palette widget.
- `crates/xaos-desktop/src/gui/inspector/` — Initial Plan 01 sections (Plans 02–08 add their own sibling files here):
  - `view_section.rs` (exact `BigFixed` center/span entry + 1-click copy/paste)
  - `calc_section.rs` (iterations, bailout, periodicity, guessing range, perturbation toggle/status)
  - `color_basic.rs` (preset swatch selector, smooth toggle, live cycle toggle/speed — upgraded to `color_editor.rs` in Plan 03)
- `crates/xaos-desktop/src/gui/speedtest.rs` — Modern `--speedtest` benchmark reporting framebuffer upload, memcpy, `f64` SIMD, perturbation+BLA, and DP zoom FPS.
- `crates/xaos-desktop/src/i18n/mod.rs` + `tools/import_xaos_i18n.py` — Fluent loader with English fallback and importer for XaoS's `.ts` / `.cat` files.

## 5. Implementation Phases

1. Split repository into Cargo workspace (`crates/xaos-core`, `crates/xaos-desktop`); extract `SessionState`, `SessionController`, `CommandRegistry`, `InspectorRegistry` (`InspectorTab`), `CanvasOverlay`, and `DropHandler`.
2. Stand up `eframe`/`egui` (`wgpu`) studio shell with dedicated render thread, full-bleed HiDPI fractal texture, dark-first theme, Zen Mode (`Tab`/`F`), focus-gated shortcuts, fullscreen, `rfd`/`arboard`, and drag-and-drop hook.
3. Build `hud.rs` (clickable Telemetry HUD Pill), `tools.rs` (XaoS classic continuous zoom + middle-drag pan, scroll-zoom, rotatable `Shift+Drag` Zoom Box), lean `muda` menu bar (with `egui` fallback), and `Cmd/Ctrl+K` Command Palette.
4. Populate initial Inspector sidebar sections for existing Mandelbrot features: `view_section.rs`, `calc_section.rs`, and `color_basic.rs`.
5. Add Fluent `i18n`, import XaoS `.ts`/`.cat` translations, wire Noto CJK/Devanagari/RTL font fallbacks, and implement `--speedtest`.

*(Subsequent Inspector tabs, drawers, and canvas overlays for Plans 02–08 are delivered incrementally inside each respective plan.)*

## 6. Testing & Verification

- **Command & inspector registry test:** Assert every `Command` variant maps cleanly to the lean menu or palette entry with no duplicate shortcuts, valid `InspectorTab` assignment, and no colliding section/overlay IDs.
- **HiDPI pointer & zoom-box accuracy:** Verify zoom-toward-cursor and rotatable `Shift+Drag` Zoom Box commit coordinates align identically at `scale_factor = 1.0`, `1.5`, and `2.0`.
- **Zen Mode & keyboard focus gating:** Confirm `Tab`/`F` toggles all chrome cleanly and single-key shortcuts are suppressed whenever a text field has focus (`ctx.wants_keyboard_input()`).
- **i18n completeness:** Verify every Fluent message key resolves in `en-US` and gracefully falls back for missing keys in other locales; visually check CJK/Devanagari/RTL text rendering.
- **UI responsiveness:** Verify UI frame overhead (texture upload + HUD + Inspector `egui` pass) stays `< 2 ms` at 1440p Retina while the dedicated render thread computes frames.
