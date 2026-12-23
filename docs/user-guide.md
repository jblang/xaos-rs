# User guide

See the [README](../README.md) for the first launch and basic controls. Run the commands below from the repository root. If the task runner is available, `./dev run` can replace `cargo run --release --`.

## Exploring the studio

| Area | What you can do |
| --- | --- |
| Fractal | Choose among [32 formulas](formulas.md) or [write your own](#write-your-own-formula), switch between parameter and Julia views, select a complex-plane transform, and inspect orbits. Use the live Julia Explorer in picture-in-picture or split view. |
| Calculation | Adjust iterations, bailout, periodicity, solid guessing, and perturbation settings; inspect engine telemetry. |
| Position | Edit coordinates, navigate history, and configure automatic navigation. |
| Color | Choose coloring modes and palette presets, edit gradient stops, generate seeded palettes, import/export palettes, and animate colors with live cycling. |
| Effects | Enable rotation, antialiasing, dynamic resolution, edge detection, embossing, pseudo-3D, stereograms, motion blur, and starfield effects. |
| Examples | Browse rendered thumbnails, filter by title or author, and load bundled example scenes. |
| Bookmarks | Save the current position and browse saved locations as thumbnail cards. Click to load; right-click to copy the position URL or remove a bookmark. |
| Export | Record JavaScript sessions, run scripts, export full-quality PNGs, and render animation sequences or MP4 video. |

The desktop interface provides eight Inspector tabs, menus (native on macOS), a searchable Command Palette, fullscreen and Zen modes, and persistent preferences. Translations include 29 locales with English fallback.

## Write your own formula

1. In the `Fractal` tab, choose **User Formula** at the end of the gallery, or run "Formula: User Formula" from the Command Palette.
2. Edit the two fields. `z =` computes the next `z`, and `z₀ =` is the start of each orbit.
3. Press Enter or select **Apply**. The view stays where it is, and undo restores the previous formula.

If the text has an error, the editor underlines it and the last valid image stays. The [formula reference](formulas.md#user-formulas) lists the variables, functions and differences from the original XaoS.

Scenes, links and recordings contain the text of the formula. User formulas render more slowly than built-in ones. Formulas made only of `+`, `-`, `*`, positive whole powers and division by constants, such as `z^3-z+c`, zoom as deep as the built-in ones, but a deep image can take many seconds. All others become blocky beyond a magnification of about 1e13, and the editor says so.

### Formulas to try

| `z =` | `z₀ =` | Common name | What you get |
| --- | --- | --- | --- |
| `c*z*(1-z)` | `0.5` | Logistic map | Two mirrored Mandelbrot-like halves |
| `((z^2+c-1)/(2z+c-2))^2` | `0` | Magnet type 1 | A dark shape surrounded by bubbles |
| `z^2+c/z` | `1` | McMullen map | Three clusters of nested rings |
| `z^4+c/z^2` | `1` | McMullen map | Five clusters of nested rings |
| `c*(z+1/z)` | `1` | | A glowing circle with fine dust inside |
| `c*cos(z)` | `0` | Cosine map | A chain of shapes along the horizontal axis. Zoom out to see more |
| `c*sinh(z)` | `1` | Hyperbolic sine map | A vertical star with lacy arms |
| `c*exp(z)` | `0` | Exponential map | A large disc with rounded bulbs, repeating vertically. Zoom out to see more |
| `(re(z)-i*im(z))^3+c` | `0` | Cubic multicorn | A four-armed cross. With `^2` it is the Tricorn, or Mandelbar |
| `z^2+c+p*0.5` | `0` | Phoenix variant | A Mandelbrot-like shape that also depends on the previous `z` |

Fractional powers such as `z^2.5+c` also work, with visible seams. Switch any of these to Julia mode, or move the pointer along an edge with the Julia Explorer on.

## Launch at a location

```bash
# Smoothly zoom from the default view into a target
cargo run --release -- --zoom-to -0.7436438870371587 0.13182590420531197 1e-12

# Jump directly to the same location
cargo run --release -- --goto -0.7436438870371587 0.13182590420531197 1e-12

# Evaluate JavaScript without opening a window
cargo run --release -- eval 'JSON.stringify(xaos.getView())'
```

## CLI options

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
| `--speedtest-full` | Include extended workloads such as 4K, filters and arbitrary-precision arithmetic. Use it instead of `--speedtest`, not with it. |
| `render-image`, `render-anim` | Render without a window. See [offline rendering](#offline-rendering-and-export). |
| `-h`, `--help` | Show usage help. |

Scene paths ending in `.xaos.json`, script paths ending in `.js`, and position URLs can also be passed directly without their corresponding option. Coordinates accept decimal strings so deep-zoom targets retain their precision.

## Interactive controls

`Cmd/Ctrl` means Command on macOS and Control elsewhere. Mouse controls below describe the default navigation settings; Preferences also offers left-drag panning and fixed-step zoom.

| Input | Action |
| --- | --- |
| Left / right mouse (hold) | Zoom in / out toward the cursor. |
| Middle-drag | Pan. |
| Scroll | Zoom toward the cursor. |
| Shift+drag | Draw a zoom box. Drag inside to move it or use its handles to resize or rotate. Press Enter or double-click inside to commit, or click outside to cancel. |
| Alt+drag | Rotate the view. |
| Up / Down | Increase / decrease zoom speed. |
| `=` / `-` | Increase / decrease the iteration limit. |
| `R` | Reset the view. |
| `Cmd/Ctrl+R` | Force recalculation. |
| `Z` | Interrupt calculation. |
| Space | Cancel auto-zoom. |
| Esc | Close a dialog or zoom box, leave Zen Mode, or cancel auto-zoom. |
| `A` | Toggle autopilot. |
| `Cmd/Ctrl+Z` or `U` | Undo. |
| `Cmd/Ctrl+Shift+Z` or Shift+`U` | Redo. |
| `S` | Toggle smooth coloring (off by default). |
| `C` / Shift+`C` | Toggle / reverse palette cycling. |
| `P` / Shift+`P` | Next / previous palette preset. |
| `M` | Switch between the parameter view and a Julia set. |
| `J` | Toggle the live Julia Explorer. |
| `O` | Toggle the orbit inspector. |
| `I` | Next complex-plane transform. |
| `G` | Toggle the Cartesian grid. |
| `L` | Toggle the telemetry HUD. |
| `/` | Toggle the status overlay. |
| `V` | Toggle hidden messages. |
| `D` | Dump high-precision center coordinates to stdout. |
| `Cmd/Ctrl+Shift+C` / `Cmd/Ctrl+Shift+V` | Copy / paste coordinates. Paste also accepts a position URL. On Linux and Windows use the Edit menu, because the [shortcuts may not reach the studio](plans/loose-ends.md#8-some-shortcuts-dont-reach-the-studio). |
| `Cmd/Ctrl+Shift+U` | Copy a shareable position URL. |
| Tab or `F` | Toggle Zen Mode. |
| F11 | Toggle fullscreen. |
| `Cmd/Ctrl+B` | Toggle the Inspector. |
| `Cmd/Ctrl+1` through `Cmd/Ctrl+8` | Open an Inspector tab in the order listed above. |
| `Cmd/Ctrl+K` | Open the Command Palette. |
| `Cmd/Ctrl+Shift+J` | Toggle the JS Console. |
| `Cmd/Ctrl+/` | Show all keyboard shortcuts. |
| `Cmd/Ctrl+,` | Open Preferences. |
| `Cmd/Ctrl+O` / `Cmd/Ctrl+S` | Open a file / save a scene snapshot. |
| `Cmd/Ctrl+Q` | Quit. |

The floating HUD shows magnification, evaluator mode (`f64` or `PERT`), render timing, iteration count, formula, and palette information, with indicators for auto-zoom and autopilot. Click its chips to open the corresponding Inspector tab or stop automatic navigation. The menus and Command Palette contain further commands without shortcuts, including individual filter toggles, coloring-mode cycling and random palettes.

While a script or tutorial plays, it controls the camera. Canvas mouse input, `R`, `A`, `Z`, Space and the zoom-speed keys are ignored until it finishes or you stop it.

### Julia Explorer

Press `J` to see the Julia set for the point under the cursor. While the explorer is open in the parameter view:

- Click the main canvas to lock the seed, and click again to resume following the cursor. The preview's **Lock/Unlock** button does the same.
- Left-hold zoom and left-drag panning are unavailable, because left click controls the seed. Use the scroll wheel, right-hold or middle-drag.
- **Move** switches the floating preview between the bottom-right and top-left corners. **Split** and **PiP** change its layout.
- **Adopt** opens the previewed Julia set in the main view.

## Bookmarks and preferences

On desktop, open Preferences (`Cmd/Ctrl+,`) to see the path to `config.toml`. It stores bookmarks and preferences together. Files you save with **Save Snapshot** live wherever you chose to save them.

| Platform | Configuration file |
| --- | --- |
| macOS | `~/Library/Application Support/xaos-rs/config.toml` |
| Linux | `$XDG_CONFIG_HOME/xaos-rs/config.toml` if set, otherwise `~/.config/xaos-rs/config.toml` |
| Windows | `%APPDATA%\xaos-rs\config.toml` |

Changes in the Preferences dialog take effect permanently when you choose **Save Preferences**. The theme and language pickers in the Inspector header save immediately. To reset settings and keep bookmarks, choose **Reset Defaults** and then **Save Preferences**. To back up or transfer both, close the studio and copy `config.toml`. Keep a copy of any existing destination file before restoring a backup, then reopen the studio. The file may be absent until you save preferences or change bookmarks.

If `config.toml` can't be parsed, for example after a hand edit, the studio reports the error and starts with defaults. The next save first copies the original to `config.toml.invalid` (or `config.toml.invalid-1`, and so on) in the same folder. Fix that copy and restore it to recover your bookmarks.

In the [browser studio](../crates/xaos-web/README.md#rendering-and-current-limits), bookmarks and preferences last only for the current session. Reloading the page clears changes.

## Scenes and scripting

**Save Snapshot** (`Cmd/Ctrl+S`) writes a `.xaos.json` scene containing the formula, viewport, calculation settings, coloring, palette and filters. Center coordinates are stored as decimal strings to preserve deep-zoom precision. Choosing the `.txt` file type writes a plain-text coordinate dump instead, which can't be opened as a scene. Open scenes through the file dialog, drag-and-drop, the examples gallery or the CLI.

Use a scene when you need an exact copy. A position URL is shorter and omits fine-tuning such as solid guessing, filter seeds and 3D lighting. Neither one stores your navigation preferences.

JavaScript scripts control the same session used by the UI. For example, save this as `tour.js` and launch it with `cargo run --release -- --script tour.js`:

```javascript
await xaos.reset();
await xaos.setMaxIterations(null); // Let the iteration limit grow with depth.
await xaos.morphView(
  { x: "-0.7436438870371587", y: "0.13182590420531197", span: 1e-12 },
  { duration: 8, easing: ease.smoothInOut }
);
await xaos.waitComplete();
```

- `xaos.reset()` restores the settings that converted XaoS tutorials expect, not the studio defaults. It fixes the limit at 170 iterations, which turns deep zooms into flat color, so follow it with `setMaxIterations(null)`.
- Use strings for coordinates that need more precision than JavaScript numbers provide.
- Unknown formula and plane names throw an error. Unknown filter and coloring names are ignored, so check their spelling.
- `sleep`, the `morph` functions, `waitComplete` and `textSleep` need a running script. The JS Console and `eval` reject them.

Scripts can also change formulas and palettes, animate Julia seeds and rotation, and draw text and line overlays. See the [type declarations](../types/xaos.d.ts) for API declarations and [the bundled tutorials](../crates/xaos-desktop/assets/tutorials) for examples. The declared `setUserFormula` API currently rejects calls because the [formula compiler](plans/user-formula-compiler.md) is planned.

Open tutorials from the Help menu. Playback controls pause, restart, seek and change the speed from 0.5× to 4×. The `Export` tab records your own session as a script.

## Offline rendering and export

Export renders at the size you choose, independently of the window. It never uses reduced-quality interactive frames. See the [export architecture](architecture.md#offline-rendering-and-export) for how it works.

### From the studio

The `Export` tab sets the resolution, 1×/2×/4× supersampling, PNG channel depth, exact mode, frame rate, resume and optional MP4 encoding. Enable **Show export crop** to preview the captured area. The File menu also offers **Export Image…**, **Export Animation…** and **Save PNG…**, which uses the canvas pixel dimensions.

Exports run in the background with progress and a cancel button. Animation export asks for a script, then an output folder or MP4 file.

### From the command line

These commands open no window:

```bash
cargo run --release -- render-image --scene scene.xaos.json -o poster.png --width 7680 --height 4320 --aa 2
cargo run --release -- render-anim --script tour.js -o frames --fps 60
cargo run --release -- render-anim --script tour.js -o frames --fps 60 --resume
cargo run --release -- render-anim --script tour.js --video tour.mp4 --fps 30
```

Add `--no-default-features --features cli,scripting` before `--` to build without the desktop dependencies.

| Option | Applies to | Description |
| --- | --- | --- |
| `--scene FILE` | Both | Scene to render, or the starting state for an animation. `render-image` requires it and also accepts an exported PNG. |
| `--script FILE` | Animation | JavaScript to play. Required. |
| `-o`, `--output PATH` | Both | Image file, or frame directory (default `frames`). |
| `--width N`, `--height N` | Both | Output size, default 1920×1080, up to 65536 per side. |
| `--aa N` | Both | Supersampling per axis: 1 (default), 2 or 4. A scene's own antialiasing filter can raise it. |
| `--sixteen-bit` | Both | 16-bit PNG channels. This does not add color precision, because the engine's colors are 8-bit. |
| `--slowmode`, `--exact` | Both | Disable periodicity shortcuts. Every output pixel is calculated either way. |
| `--tile-size N` | Both | Working tile size, default 256, up to 4096. It affects memory and speed, not the image. |
| `--fps N` | Animation | Frame rate, default 60, up to 1000. |
| `--duration SECONDS` | Animation | Render exactly this long, even if the script ends earlier or later. |
| `--max-frames N` | Animation | Safety limit, default 216000. Reaching it before the animation ends is an error. |
| `--resume` | Animation | Continue an interrupted PNG sequence. |
| `--video FILE.mp4` | Animation | Encode with `ffmpeg` instead of writing PNGs. |
| `--locale CODE` | Animation | Subtitle language, default `en-US`. |

Images keep the scene's framing on the command line. In the studio they are cropped to fit within the visible canvas.

### Still images

PNG is the recommended format. Memory use stays bounded at poster sizes, and each file embeds its scene. Open or drop the PNG into the studio to restore the scene. Editors and websites that strip metadata remove it.

Two optional formats need a full-frame buffer and don't embed the scene. Build with `--features extra-formats` for lossless `.webp`, or `--features hdr` for linear-float `.exr`. The output extension selects the format. EXR contains the engine's display colors, not extra highlight range.

Export reports an error for very deep views of formulas or planes [without deep-zoom support](formulas.md) instead of writing a blocky image.

### Animation

Animation runs on a virtual clock that advances exactly `1 / fps` per frame, so slow rendering doesn't change the timing. `Math.random()` uses a fixed seed and `Date` follows the virtual clock, which makes repeated renders identical. Without `--duration`, rendering stops when the script finishes and includes its final state. Subtitles, lines and grids are included, and subtitles scale with the output. Hiding notification messages keeps subtitles, as in the studio.

A sequence writes `frame0000.png` and so on, plus `xaos-render.json`, which records progress after every frame. After an interruption, run the same command with `--resume`:

- The scene, script and settings must match the first run, and so must the renderer version. Otherwise choose a new folder and start again.
- Resume continues from the first missing or damaged frame. It replays the script from the beginning, and with motion blur it also recalculates earlier frames, so it can take a while to reach new output.
- Exporting into a folder that already contains a render requires `--resume`.

MP4 output needs `ffmpeg` with libx264 on your PATH and an even width and height. It can't be resumed, and the file appears only after encoding succeeds. For long renders, export a PNG sequence and encode it afterwards.
