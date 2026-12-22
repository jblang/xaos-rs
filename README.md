# xaos-rs

A Rust fractal explorer with smooth real-time zooming, 32 built-in formulas, deep zoom, visual effects, and interactive tutorials, based on [XaoS](https://github.com/xaos-project/XaoS) with some new features:

- **Much deeper zooms:** Explore supported formulas down to spans around `1e-250` with arbitrary-precision coordinates, perturbation theory, and BLA acceleration.
- **A modern exploration workspace:** An Inspector with eight tabs, a searchable Command Palette, a clickable HUD, and thumbnail galleries for formulas, examples, and bookmarks.
- **Advanced color palettes:** Edit gradient stops, interpolate in Oklch, generate seeded palettes, and recolor cached fractal samples live.
- **JavaScript automation:** Write `async`/`await` animations, use an interactive console, record sessions, and save JSON scenes with exact coordinates.

![xaos-rs displaying a Newton fractal with the example gallery open](screenshot.png)

## Run

From the repository root, use a recent stable Rust toolchain and build in release mode for interactive performance:

```bash
cargo run --release
```

The default build includes the desktop interface, clipboard support, translations, and JavaScript tutorials. Native GUI dependencies may require platform development libraries, including GTK 3 on Linux. Examples and tutorials are bundled; an upstream XaoS checkout is not needed to run the app.

To run the initial single-threaded browser studio:

```bash
rustup target add wasm32-unknown-unknown
cargo install trunk --locked
cd crates/xaos-web
trunk serve --release
```

Open `http://127.0.0.1:8080`. The browser build shares the studio's navigation, formula controls, palettes, effects, and scene galleries. JavaScript scripting, exports, persistence, and parallel Web Workers are deferred. See [browser setup and limitations](crates/xaos-web/README.md).

## Start Exploring

Hold the left mouse button to zoom toward the cursor, or scroll to zoom in smaller steps. Use the Inspector to choose a fractal, edit its palette, and add effects.

`Cmd/Ctrl` means Command on macOS and Control elsewhere.

| Input | Action |
| --- | --- |
| Left / right mouse (hold) | Zoom in / out toward the cursor. |
| Middle-drag | Pan. |
| `P` / Shift+`P` | Next / previous palette. |
| `S` / `C` | Toggle smooth coloring / palette cycling. |
| `R` | Reset the view. |
| `Cmd/Ctrl+Z` / `Cmd/Ctrl+Shift+Z` | Undo / redo. |
| `Cmd/Ctrl+B` | Toggle the Inspector. |
| `Cmd/Ctrl+K` | Search available commands. |
| `Cmd/Ctrl+S` | Save the current view and settings as a `.xaos.json` scene. |
| Tab or `F` | Toggle Zen Mode. |
| Space | Stop auto-zoom. |
| `Cmd/Ctrl+Q` | Quit. |

Open **Tutorials** from the menus for a guided introduction. The `Examples` Inspector tab contains bundled scenes; `Export` provides scripts, session recording, full-quality PNG export, and offline animation/video rendering. Exported PNGs embed their exact scene and can be dropped back into the app.

## Try an Example

```bash
# Open a bundled scene
cargo run --release -- --scene crates/xaos-desktop/assets/examples/hubicka_minibrot.xaos.json

# Play the introductory tutorial
cargo run --release -- --script crates/xaos-desktop/assets/tutorials/intro.js

# Show command-line options
cargo run --release -- --help
```

You can also open scenes and scripts through the file dialog (`Cmd/Ctrl+O`) or drag them into the window.

## More Documentation

- [Usage guide](docs/usage.md): all controls, CLI options, scenes, and JavaScript examples.
- [Fractal formulas](docs/formulas.md): mathematical equations and references for all 32 formulas and 7 planes.
- [Architecture and development](docs/architecture.md): workspace layout, rendering lifecycle, build features, and tests.
- [Rendering algorithms](docs/algorithms.md): mathematical details and engine optimizations.
- [Roadmap](docs/plans/README.md): implementation plans and future work.

## License

GNU General Public License, version 2 or (at your option) any later version (`GPL-2.0-or-later`). See [LICENSE](LICENSE).

See [CREDITS](CREDITS.md) for the original XaoS authors and contributors.
