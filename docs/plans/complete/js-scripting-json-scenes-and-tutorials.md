# Scripting, scenes and tutorials

- **Status:** Completed
- **XaoS references:** `src/ui-hlp/play.cpp`, `playtext.cpp`, `save.cpp`, `src/util/catalog.cpp`, `tutorial/*.xaf`, `tutorial/*.xhf`, `examples/*`, `catalogs/*.cat`
- **Dependencies:** [Desktop studio and localization](desktop-gui-and-i18n.md), [Formula engine and fractal library](formula-engine-and-fractal-library.md), [Coloring modes and palettes](coloring-modes-and-palette-system.md), [Image filter pipeline](image-filter-pipeline.md), [Navigation, autopilot and history](navigation-autopilot-and-history.md)
- **Target modules:** `src/scene/`, `src/scripting/`, `src/gui/inspector/tutorials_section.rs`, `src/gui/js_console.rs`
- **Cargo features:** `scene` (`serde`, `serde_json`), `scripting` (`boa_engine`), `bundled-assets` (`include_dir`, enabled by default)

## Scope and XaoS legacy baseline

XaoS used a custom Lisp-like language (**XPL**) across `.xpf` (position files), `.xaf` (animations/tutorials), and `.xhf` (included fragments) for:

- Saving and loading fractal positions and rendering parameters.
- Recording interactive zoom sessions and playing scripted animations with smooth morphing (`morphview`, `morphjulia`, `morphangle`).
- Driving interactive tutorials with timed subtitles, vector overlay lines (`line`, `morphline`), and `usleep`/`wait` pacing.
- Running quick commands from an interactive prompt (`!`).

### Why we intentionally replace XPL

Rather than re-implementing XaoS's ad-hoc S-expression runtime, `xaos-rs` uses **two standard, widely supported technologies**:

- **JSON position/scene files (`.xaos.json`)** for static snapshots and parameter presets.
- **Embedded JavaScript (`.js`)** bound to the `xaos_rs` engine for animations, tutorials, session recording, automation, and the interactive console.

XPL lacked variables, loops, functions, conditionals, and tooling support, relied on global `static` parser state in `play.cpp`, truncated deep coordinates in `save.cpp`, and only supported forward-only playback. Standard JSON + JavaScript eliminates an entire bespoke language while giving users full programmability, editor autocomplete (via `.d.ts`), and native browser execution on WASM ([browser plan](../browser-platform.md)).

## Modernized design and improvements

### Versioned JSON position / scene files (`.xaos.json`)

A clean `serde`-derived JSON schema (`"schema_version": 1`) stores static scenes with **lossless `BigFixed` coordinates encoded as exact decimal strings** (preserving full precision down to `1e-250`):

```json
{
  "schema_version": 1,
  "meta": {
    "title": "Seahorse Valley",
    "author": "user"
  },
  "formula": {
    "id": "mandel",
    "mode": "parameter",
    "plane": "mu",
    "z0_offset": [0.0, 0.0]
  },
  "view": {
    "x": "-0.74364388703715870475219150611477",
    "y": "0.13182590420531197493124567890123",
    "span": 1e-30,
    "angle": 0.0
  },
  "calculation": {
    "max_iterations": 4000,
    "bailout_sq": 256.0,
    "periodicity": true,
    "solid_guess_range": 3
  },
  "coloring": {
    "out": "smooth",
    "in": "zero",
    "palette": { "preset": "xaos_default", "phase": 0.0, "cycle_speed": 0.0 }
  },
  "filters": []
}
```

### Embedded JavaScript bound to `xaos_rs`

Scripts run standard ES2023+ JavaScript with `async` / `await` ergonomics and a shipped TypeScript declaration file (`types/xaos.d.ts`) for IDE autocomplete:

- **`xaos` API:** `setView`, `getView`, `morphView`, `setFormula`, `setUserFormula`, `morphJulia`, `morphAngle`, `setColoring`, `setPalette`, `setFilter`, `loadScene`, `toSceneJson`, `waitComplete`, `reset`.
- **`overlay` API:** `addLine` (returning a handle with `morphTo` / `remove`), `clearLines`, `setSubtitle`, `clearSubtitle`, `setGrid`, `notify`.
- **`ease` helpers:** `smoothInOut` (XaoS `MORPHVALUE` curve), `linear`, `cubicInOut`, `expoInOut`.
- **`sleep(seconds)`:** Non-blocking promise driven by the virtual clock.

```js
// Example animation / tutorial script (ES module)
await xaos.setFormula("mandel");
await xaos.setView({ x: "-0.75", y: "0", span: 2.5 });
overlay.setSubtitle("Zooming into Seahorse Valley...", { pos: "bottom" });

const marker = overlay.addLine({ mode: "complex", x1: -0.75, y1: 0, x2: -0.7436, y2: 0.1318 });
await Promise.all([
  xaos.morphView(
    { x: "-0.7436438870371587", y: "0.13182590420531197", span: 1e-12 },
    { duration: 6.0, easing: ease.smoothInOut }
  ),
  marker.morphTo({ x1: -0.7436, y1: 0.1318, x2: -0.7436, y2: 0.1318 }, { duration: 3.0 })
]);

await xaos.waitComplete();
marker.remove();
await sleep(2.0);
overlay.clearSubtitle();
```

### Deterministic virtual-clock promise scheduler

All async script operations (`sleep()`, `morphView()`, `morphJulia()`, `morphAngle()`, `line.morphTo()`, `waitComplete()`) resolve through a Rust-managed **`VirtualClock` + custom Promise job queue** rather than OS wall-clock timers:

- **Interactive controls:** Supports **pause/resume**, **playback speed** (`0.25x`–`4x`), **instant restart**, **cancel**, and **scrub/seek** (implemented by fast-forwarding a fresh `VirtualClock` from `t = 0` with rendering suppressed — sub-millisecond for imperative JS scripts with loops and conditionals).
- **Logarithmic `morphView` Interpolation:** Linearly interpolating `span` from `2.5` to `1e-12` collapses ~99.9999% of the zoom into the final frame. `morphView` uses exponential span interpolation:

  $`\displaystyle \text{span}(t) = \text{span}_0 \cdot \left(\frac{\text{span}_1}{\text{span}_0}\right)^{e(t)}`$

  paired with **zoom-compensated `BigFixed` center interpolation** (weighting shift inversely by remaining scale) so the target stays visually steady throughout deep zooms.
- **Localized Tutorial Subtitles:** Converted XaoS tutorials call Fluent keys (e.g., `overlay.setSubtitle(t("mset.intro"))`) resolved through the [desktop studio plan](desktop-gui-and-i18n.md)'s `i18n` bundle rather than hardcoding English strings.
- **Deterministic offline rendering:** Headless animation export ([export plan](offline-rendering-and-export.md)) calls `runtime.tick(1.0 / fps)` frame by frame with zero drift or sleep jitter.
- **Native WASM reuse ([browser plan](../browser-platform.md)):** Abstracting bindings behind a `ScriptHost` trait lets desktop/CLI embed `boa_engine` while WASM executes the **exact same `.js` scripts directly in the browser's JS engine** via `wasm-bindgen` (adding 0 bytes of embedded JS engine to the WASM bundle!).

### Sandboxing and safety

- Scripts have **no filesystem, network, process, or OS access** (only `xaos`, `overlay`, `ease`, `sleep`, and `console.log` routed to the app log/panel).
- Enforces configurable **heap memory limits** and an **instruction / loop interrupt check** wired to an `AtomicBool` cancel flag so runaway scripts (`while (true) {}`) abort cleanly without freezing the UI.

### Session recording, JS console and one-way legacy migration

- **Session Recorder (`SessionRecorder`):** Diffs `SessionState` snapshots and emits clean, readable `.js` scripts (using `xaos.setView`, `xaos.morphView`, `await sleep(...)`) with full `BigFixed` decimal precision.
- **Interactive JS Console / REPL:** Replaces XaoS's `!` command prompt with a live command bar inside the desktop GUI ([desktop studio plan](desktop-gui-and-i18n.md)) and optional CLI eval mode (`xaos-rs eval "..."`).
- **One-way legacy asset conversion & bundling (`tools/convert_xaos_assets.py`):** Converts and bundles XaoS's classic `examples/*.xpf` → `.xaos.json`, `tutorial/*.xaf` → `.js` scripts, and `catalogs/*.cat` → Fluent `.ftl` localization files (embedded via `include_dir`), preserving XaoS's rich built-in gallery and interactive tutorials while keeping legacy XPL completely out of the Rust runtime.

```mermaid
flowchart LR
    Json[".xaos.json scene file"] --> Serde["serde_json (lossless BigFixed strings)"]
    Js[".js script / tutorial"] --> Exec{"Platform JS Runtime"}
    Exec -->|"Desktop / CLI"| Boa["boa_engine + VirtualClock JobQueue"]
    Exec -->|"WASM"| Browser["Browser JS Engine (wasm-bindgen)"]
    Boa --> Host["ScriptHost trait (sandboxed)"]
    Browser --> Host
    Serde --> Ctrl["SessionController"]
    Host --> Ctrl
    Host --> Ov["OverlayScene (lines, morphlines, subtitles)"]
```

## Recommended Rust crates and alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| JSON position/scene files | **`serde` + `serde_json`** | `scene` | Ubiquitous, fast, schema-versioned, with custom serde helpers storing `BigFixed` as exact decimal strings. |
| Embedded JS engine (**Committed**) | **`boa_engine`** | `scripting` | **Pure Rust** (zero C/C++ build dependencies), modern ES2023 + `async`/`await` + ES modules, customizable `JobQueue` for deterministic virtual-clock Promises, and loop/recursion/runtime limits. |
| Other engines evaluated | `rquickjs`, `deno_core`/V8, `rhai`, `mlua` | — | `rquickjs` (QuickJS-NG) is smaller/faster but requires a C compiler dependency; V8 is too heavy to embed for fractal scripting; `rhai`/`mlua` are strong Rust-native options but lose universal JS familiarity and zero-cost browser-native WASM execution. |
| WASM script execution | **`wasm-bindgen`** | `wasm` | Reuses the browser's built-in JS engine directly with zero embedded interpreter overhead. |
| Bundled tutorials/examples (**Committed**) | **`include_dir`** | `bundled-assets` | Embeds the converted XaoS `.xaos.json` examples, `.js` tutorials, and `.ftl` strings directly inside release builds. |

## Proposed Rust architecture and APIs

- `src/scene/mod.rs` — `SceneFile` (`schema_version`, `meta`, `formula`, `view`, `calculation`, `coloring`, `filters`).
- `src/scene/codec.rs` — Custom `serde` helpers for lossless `BigFixed` decimal strings, schema validation, and forward-compatible unknown-field handling.
- `src/scripting/mod.rs` — `ScriptRuntime` lifecycle (`load`, `tick(dt_secs)`, `pause`, `resume`, `set_speed`, `cancel`, `eval`).
- `src/scripting/host.rs` — `ScriptHost` trait binding `xaos`, `overlay`, `ease`, and `sleep` to `SessionController` and `OverlayScene`.
- `src/scripting/clock.rs` — `VirtualClock`, active `MorphTrack` interpolators (view, Julia seed, angle, overlay lines), and pending Promise resolution queue.
- `src/scripting/boa_runtime.rs` (`#[cfg(feature = "scripting")]`) — Sandboxed `boa_engine::Context` setup, custom virtual-clock `JobQueue`, memory/loop limits, and `AtomicBool` interruption.
- `src/scripting/recorder.rs` — `SessionRecorder` emitting idiomatic `.js` animation scripts from live state deltas.
- `types/xaos.d.ts` — Shipped TypeScript declaration file for editor IntelliSense on user scripts.
- `tools/convert_xaos_assets.py` — Offline one-way converter from XaoS's `.xpf`/`.xaf`/`.cat` assets into `.xaos.json`, `.js`, and `.ftl`.

### UI integration

- Registers `File → Open/Save .xaos.json`, `Record/Play .js`, `Tutorials`, and `JS Console` in the [desktop studio plan](desktop-gui-and-i18n.md)'s lean OS menu bar and `CommandRegistry`, plus `.xaos.json`/`.js` handlers in `DropHandler`.
- Plugs `src/gui/inspector/tutorials_section.rs` (script/tutorial browser) into the desktop studio plan's **`Animate & Export` Inspector tab**, adds a bottom playback bar (play/pause/speed/scrub) and localized subtitle `CanvasOverlay`, and adds the collapsible `src/gui/js_console.rs` REPL drawer.

## Implementation phases

1. Define `SceneFile` JSON schema (`src/scene/`) with lossless `BigFixed` decimal-string serde and `save_scene` / `load_scene`.
2. Build `ScriptHost` trait and `VirtualClock` + `MorphTrack` interpolator engine (including XaoS's `smoothInOut` curve).
3. Embed `boa_engine` with custom virtual-clock `JobQueue`, sandbox limits (no I/O, memory cap, cancel interrupt), `xaos`/`overlay`/`ease`/`sleep` bindings, and `types/xaos.d.ts`.
4. Implement `SessionRecorder` emitting `.js` scripts, collapsible JS Console REPL (`js_console.rs`), Tutorial browser + bottom playback bar (`tutorials_section.rs`), and `.xaos.json`/`.js` drag-and-drop handlers in the desktop studio plan's `Animate & Export` tab.
5. Write `tools/convert_xaos_assets.py` to migrate XaoS's example scenes and tutorials to `.xaos.json` + `.js` + Fluent `.ftl` (zero legacy XPL parser in `xaos-rs`).

## Testing and verification

- **JSON round-trip**: Property-test (`proptest`) `SessionState` → `.xaos.json` → `SessionState` preserving full `BigFixed` accuracy down to span `1e-250` and rejecting unsupported future `schema_version` cleanly.
- **Virtual-clock determinism**: Step a `.js` morph animation at `dt = 1/60` and verify exact intermediate coordinates, pause/resume behavior, and speed scaling (`0.5x`, `2x`).
- **Sandbox tests**: Verify `while (true) {}` aborts cleanly via the interrupt flag, large allocations fail under the memory limit, and scripts cannot access host filesystem/network.
- **Recorder round-trip**: Record a scripted sequence of view/formula/palette changes, execute the emitted `.js`, and confirm matching final `SessionState`.
- **Browser parity**: Verify the same `.js` tutorial runs identically under `boa_engine` (desktop) and browser JS (`wasm-bindgen`).
