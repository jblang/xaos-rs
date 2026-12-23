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
| Export | Record JavaScript sessions, run scripts, export full-quality PNGs, and render animation sequences or MP4 video. |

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
| `--speedtest-full` | Include extended workloads such as 4K, filters and arbitrary-precision arithmetic. |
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

## Bookmarks and preferences

On desktop, open Preferences (`Cmd/Ctrl+,`) to see the path to `config.toml`. It stores bookmarks and preferences together. Files you save with **Save Snapshot** live wherever you chose to save them.

| Platform | Configuration file |
| --- | --- |
| macOS | `~/Library/Application Support/xaos-rs/config.toml` |
| Linux | `$XDG_CONFIG_HOME/xaos-rs/config.toml` if set, otherwise `~/.config/xaos-rs/config.toml` |
| Windows | `%APPDATA%\xaos-rs\config.toml` |

To reset settings and keep bookmarks, choose **Reset Defaults** and then **Save Preferences**. To back up or transfer both, close the studio and copy `config.toml`. Keep a copy of any existing destination file before restoring a backup, then reopen the studio. The file may be absent until you save preferences or change bookmarks.

If `config.toml` can't be parsed, for example after a hand edit, the studio reports the error and starts with defaults. The next save first copies the original to `config.toml.invalid` (or `config.toml.invalid-1`, and so on) in the same folder. Fix that copy and restore it to recover your bookmarks.

In the [browser studio](../crates/xaos-web/README.md#rendering-and-current-limits), bookmarks and preferences last only for the current session. Reloading the page clears changes.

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

Tutorials are available from the menus, with playback controls for pausing, restarting, seeking, and speed. Use `Examples` to browse bundled scenes and `Export` for scripts, session recording, and offline image/video rendering.


## Offline rendering and export

The `Export` Inspector tab controls resolution, 1×/2×/4× SSAA, PNG channel depth,
exact mode, animation FPS, resume, and optional MP4 encoding. Enable **Show export
crop** to preview the area captured at the selected aspect ratio. The File menu
also offers **Export Image…**, **Export Animation…**, and **Save PNG…**. Export
runs on a background worker with progress and cancellation; Save PNG uses the
canvas pixel dimensions. Animation export asks for a JavaScript script and an
output folder (or MP4 file).

Headless commands run before any display is initialized:

```sh
cargo run --release -- render-image --scene scene.xaos.json -o poster.png --width 7680 --height 4320 --aa 2
cargo run --release -- render-anim --script tour.js -o frames --width 1920 --height 1080 --fps 60
cargo run --release -- render-anim --script tour.js -o frames --width 1920 --height 1080 --fps 60 --resume
cargo run --release -- render-anim --script tour.js --video tour.mp4 --fps 30
```

For a build without desktop dependencies, use `--no-default-features --features
cli,scripting` before `--`. `render-image` also accepts an exported PNG as its
`--scene` input. Each PNG includes compressed `xaos-json` metadata containing
lossless coordinates, formula, palette, and filters, plus an sRGB profile chunk.
Open or drop the PNG into the studio to restore the scene. Hiding notification
messages preserves tutorial subtitles in exports, as it does in the UI. Metadata imports are
limited to 4 MiB and do not decode the image into RAM.

Still PNGs use halo-padded tiles and stream scanline bands. Stereograms use
full-width rows with absolute random seeds; Pseudo-3D uses full-height column
strips and a temporary disk spool. Rotation is evaluated analytically, dynamic
resolution is bypassed, and a deep-zoom reference orbit/BLA is shared across all
tiles. Precision selection uses output pixel spacing, including supersamples, so
large posters enter perturbation mode before adjacent coordinates lose precision.
Spatial filters operate on center samples with supersampled colors.
`--slowmode` (alias `--exact`) disables periodicity shortcuts; every output pixel
is evaluated regardless of this setting. `--tile-size` changes working geometry.
The CLI preserves the scene's framing; the GUI crops within the visible canvas.

Animation starts at virtual time zero and advances exactly `1 / fps` between
frames. Offline `Math.random()` uses a fixed seed, and `Date` uses virtual time
from the Unix epoch, keeping random choices and timestamps repeatable on resume. By default it includes the final script state and stops when the script
finishes. `--duration SECONDS` instead requests `ceil(seconds * fps)` frames;
`--max-frames` defaults to 216000 and bounds infinite scripts. Subtitles (including
Unicode), vector lines, grids, and screen blanking are composited on the CPU.
Subtitles scale with output resolution and use the UI’s padded, dark rounded
panels, including larger centered tutorial titles.
Consecutive identical states copy the preceding PNG without fractal evaluation;
motion blur consumes the full virtual frame duration at every FPS and advances
until convergence before copies begin. `xaos.waitComplete()`
also waits for motion blur to settle, so iteration-by-iteration tutorials keep the
same transition pacing as interactive playback.

A sequence writes `frame0000.png`, … and atomically updates `xaos-render.json`
after each frame. Resume checks scene, script, settings, and frame checksums,
then repairs from the first missing or damaged frame. Virtual time is replayed
from zero; temporal frames are recomputed during replay to reconstruct the exact
blur accumulator. Cached pixels track their rendered scene independently of
replayed frames, including when a script disables blur and changes view.
This can take longer than a finite warm-up but matches an
uninterrupted render. Cancellation keeps completed frames and removes partial
files. Choose a new directory or `--resume` when a render already exists.

`--video FILE.mp4` requires `ffmpeg` on PATH and pipes RGBA directly to H.264,
without intermediate PNGs. Width and height must be even. Video does not support
resume. Output is published only after ffmpeg exits successfully.

`--sixteen-bit` writes 16-bit PNG channels by promoting the engine's 8-bit sRGB
colors; it does not add color precision. Optional `--features extra-formats`
enables lossless `.webp`, and `--features hdr` enables linear-float `.exr`, selected
by the `render-image` output extension. These optional formats use a full frame
buffer and currently convert the engine's display colors, rather than retaining
unclipped HDR lighting or a smooth-potential channel. PNG is the bounded-memory,
scene-reproducible export format. Native `xaos-core` remains free of external dependencies.
