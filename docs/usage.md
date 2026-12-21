# Using xaos-rs

See the [README](../README.md) for the first launch and basic controls. Run the commands below from the repository root.

## Exploring the Studio

| Area | What you can do |
| --- | --- |
| Fractal | Choose among [32 formulas](formulas.md), switch between parameter and Julia views, select a complex-plane transform, and inspect orbits. Use the live Julia Explorer in picture-in-picture or split view. |
| Calculation | Adjust iterations, bailout, periodicity, solid guessing, and perturbation settings; inspect engine telemetry. |
| Position | Edit coordinates, navigate history, and configure automatic navigation. |
| Color | Choose coloring modes and palette presets, edit gradient stops, generate seeded palettes, import/export palettes, and animate colors with live cycling. |
| Effects | Enable rotation, antialiasing, dynamic resolution, edge detection, embossing, pseudo-3D, stereograms, motion blur, and starfield effects. |
| Examples | Browse rendered thumbnails, filter by title or author, and load bundled example scenes. |
| Bookmarks | Save the current position and browse saved locations as thumbnail cards. Click to load; right-click to copy the position URL or remove a bookmark. |
| Export | Record and save JavaScript sessions, play recordings, load scripts, and open the JS Console. Offline image/video export is planned. |

The desktop interface provides eight Inspector tabs, native menus, a searchable Command Palette, fullscreen and Zen modes, and persistent preferences. Translations include 29 locales with English fallback.

## Launch at a Location

```bash
# Smoothly zoom from the default view into a target
cargo run --release -- --zoom-to -0.7436438870371587 0.13182590420531197 1e-12

# Jump directly to the same location
cargo run --release -- --goto -0.7436438870371587 0.13182590420531197 1e-12

# Evaluate JavaScript without opening a window
cargo run --release -- eval 'JSON.stringify(xaos.getView())'
```

## CLI Options

| Option | Description |
| --- | --- |
| `--zoom-to <X> <Y> [TARGET_SPAN]` | Start at the default view and smoothly zoom into `(X, Y)`, optionally stopping at `TARGET_SPAN`. |
| `--goto <X> <Y> [SPAN]` | Jump directly to `(X, Y)` at `SPAN` (default `2.5`). |
| `--x <X> --y <Y> [--span <SPAN>] [--zoom]` | Named target coordinates; jump by default or add `--zoom` to animate. |
| `--url <POSITION_URL>` | Restore a shareable position URL. |
| `--scene <FILE.xaos.json>` | Open a versioned JSON scene. |
| `--script <FILE.js>` | Run a JavaScript animation or tutorial on launch. |
| `eval '<JS_CODE>'` | Evaluate JavaScript headlessly and print its result. Requires `scripting`. |
| `--speedtest` | Run headless framebuffer, four-lane evaluation, perturbation, and DP rendering benchmarks. |
| `-h`, `--help` | Show usage help. |

Scene paths ending in `.xaos.json`, script paths ending in `.js`, and position URLs can also be passed directly without their corresponding option. Coordinates accept decimal strings so deep-zoom targets retain their precision.

## Interactive Controls

`Cmd/Ctrl` means Command on macOS and Control elsewhere. Mouse controls below describe the default navigation settings; Preferences also offers left-drag panning and fixed-step zoom.

| Input | Action |
| --- | --- |
| Left / right mouse (hold) | Zoom in / out toward the cursor. |
| Middle-drag | Pan. |
| Scroll | Zoom toward the cursor. |
| Shift+drag | Draw a zoom box; use its handles to resize or rotate, then Enter or double-click inside to commit. |
| Alt+drag | Rotate the view. |
| Up / Down | Increase / decrease zoom speed. |
| `+` / `-` | Increase / decrease the iteration limit. |
| `R` | Reset the view. |
| `Cmd/Ctrl+R` | Force recalculation. |
| `Z` | Interrupt calculation. |
| Space | Cancel auto-zoom. |
| Esc | Dismiss an open panel or zoom box, leave Zen Mode, or cancel auto-zoom. |
| `A` | Toggle autopilot. |
| `Cmd/Ctrl+Z` or `U` | Undo. |
| `Cmd/Ctrl+Shift+Z` or Shift+`U` | Redo. |
| `S` | Toggle smooth coloring (off by default). |
| `C` / Shift+`C` | Toggle / reverse palette cycling. |
| `P` / Shift+`P` | Next / previous palette preset. |
| `G` | Toggle the Cartesian grid. |
| `L` | Toggle the telemetry HUD. |
| `V` | Toggle hidden messages. |
| `D` | Dump high-precision center coordinates to stdout. |
| `Cmd/Ctrl+Shift+C` / `Cmd/Ctrl+Shift+V` | Copy / paste coordinates. |
| `Cmd/Ctrl+Shift+U` | Copy a shareable position URL. |
| Tab or `F` | Toggle Zen Mode. |
| F11 | Toggle fullscreen. |
| `Cmd/Ctrl+B` | Toggle the Inspector. |
| `Cmd/Ctrl+1` through `Cmd/Ctrl+8` | Open an Inspector tab in the order listed above. |
| `Cmd/Ctrl+K` | Open the Command Palette. |
| `Cmd/Ctrl+Shift+J` | Toggle the JS Console. |
| `Cmd/Ctrl+,` | Open Preferences. |
| `Cmd/Ctrl+O` / `Cmd/Ctrl+S` | Open a file / save a scene snapshot. |
| `Cmd/Ctrl+Q` | Quit. |

The floating HUD shows magnification, evaluator mode (`f64` or `PERT`), render timing, iteration count, formula, and palette information, with indicators for auto-zoom and autopilot. Click its chips to open the corresponding Inspector tab or stop automatic navigation. More commands are available through menus, the Command Palette, and the keyboard-shortcuts dialog (`Cmd/Ctrl+/`).

With the live Julia Explorer open, click the main fractal canvas to lock its seed coordinates. Click again to resume following the cursor. The preview's Lock/Unlock button controls the same setting. Its Move button switches the floating preview between the bottom-right and top-left corners.

## Scenes and Scripting

**Save Snapshot** writes a `.xaos.json` scene containing the current formula, viewport, coloring, palette, filters, and related exploration settings. Center coordinates are stored as decimal strings to preserve deep-zoom precision. Open scenes through the file dialog, drag-and-drop, the examples gallery, or the CLI.

JavaScript scripts control the same session used by the UI. For example, save this as `tour.js` and launch it with `cargo run --release -- --script tour.js`:

```javascript
await xaos.reset();
await xaos.morphView(
  { x: "-0.7436438870371587", y: "0.13182590420531197", span: 1e-12 },
  { duration: 8, easing: ease.smoothInOut }
);
await xaos.waitComplete();
```

Use strings for coordinates that need more precision than JavaScript numbers provide. Scripts can also change formulas and palettes, animate Julia seeds and rotation, and draw text and line overlays. See [types/xaos.d.ts](../types/xaos.d.ts) for API declarations and [the bundled tutorials](../crates/xaos-desktop/assets/tutorials) for examples. The declared `setUserFormula` API currently rejects calls; the formula compiler is planned.

Tutorials are available from the menus, with playback controls for pausing, restarting, seeking, and speed. Use `Examples` to browse bundled scenes and `Export` for scripts and session recording. Offline image/video rendering and export remain planned.
