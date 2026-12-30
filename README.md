# xaos-rs

A Rust fractal explorer with smooth real-time zooming, 32 built-in formulas, deep zoom, visual effects, and interactive tutorials, based on [XaoS](https://github.com/xaos-project/XaoS) with some new features:

- **Much deeper zooms:** Explore supported formulas down to spans around `1e-250` with arbitrary-precision coordinates, perturbation theory, and BLA acceleration.
- **A modern exploration workspace:** An Inspector with nine tabs, a searchable Command Palette, a clickable HUD, and thumbnail galleries for formulas, examples, and bookmarks.
- **Advanced color palettes:** Edit gradient stops, interpolate in Oklch, generate seeded palettes, and recolor cached fractal samples live.
- **JavaScript automation:** Write `async`/`await` animations, use an interactive console, record sessions, and save JSON scenes with exact coordinates.

![xaos-rs displaying a Newton fractal with the example gallery open](screenshot.png)

## Run

Already have Rust and a checkout? Run `cargo run --release` from the repository root. For everyday commands, see [A hapless human’s guide to surviving without AI](docs/cheat-sheet.md).

### First desktop launch

You need [Git](https://git-scm.com/downloads), [stable Rust](https://rustup.rs/) 1.95 or newer, and a C compiler and linker. Rust includes Cargo, the build tool. If you already have the source, open its folder and skip the clone and `cd` steps.

On macOS, Debian, Ubuntu and Fedora, the setup script installs whatever is missing except Git:

```bash
git clone https://github.com/jblang/xaos-rs.git
cd xaos-rs
./setup.sh
```

It uses `apt` or `dnf` for the compiler and the window, keyboard and graphics libraries the app loads when it starts, the Command Line Tools on macOS, and [rustup](https://rustup.rs/) for Rust. Run `./setup.sh --check` first to see what's missing without changing anything. On other Linux distributions it lists what to install yourself.

On Windows, clone the repository the same way, install Rust from [rustup.rs](https://rustup.rs/) and follow its prompts to install the Visual Studio C++ build tools and Windows SDK.

Then open a new terminal in the `xaos-rs` folder and start the app:

```bash
cargo run --release
```

The first build downloads dependencies and compiles them before the GUI opens. Subsequent runs reuse the build. Use release mode for smooth zooming. Examples and tutorials are bundled, so you can [start exploring](#start-exploring) without an upstream XaoS checkout.

The optional `./dev` task runner uses [Python 3.11+](https://www.python.org/downloads/) and its standard library. Cargo works without Python. Run `./dev doctor` to inspect your setup (`py -3 dev doctor` on Windows with the Python launcher). Only MP4 export needs `ffmpeg` with the libx264 encoder on your PATH. On Linux, open and save dialogs use your desktop's file portal (`xdg-desktop-portal`), or `zenity` if there isn't one.

### Run in a browser

With rustup and Python installed, run these commands from the repository root. The first installs the WASM target and tools and fetches dependencies. The second builds and serves the app.

```bash
./dev web-setup
./dev web
```

Open <http://127.0.0.1:8080> in a WebGL2 browser. Press Ctrl+C in the terminal to stop the server. The single-threaded browser GUI shares navigation, formula controls, palettes, effects and galleries. Scripting, export and persistent preferences are desktop features. See [browser setup, direct Trunk commands and limitations](crates/xaos-web/README.md).

## Start exploring

Hold the left mouse button to zoom toward the cursor, or scroll to zoom in smaller steps. Use the Inspector to choose a fractal, edit its palette, and add effects.

`Cmd/Ctrl` means Command on macOS and Control elsewhere.

| Input | Action |
| --- | --- |
| Left / right mouse (hold) | Zoom in / out toward the cursor. |
| Middle-drag, or drag with left and right held together | Pan. |
| Ctrl+left mouse (hold) / Cmd+left-drag (macOS) | Zoom out / pan. |
| `P` / `D` | Random / default palette. |
| `Y` | Toggle palette cycling. |
| `S` / `E` / `F` / `C` / `I` / `N` | Open a menu: file, filters, formulas, outside coloring, inside coloring or plane. |
| `1` to `9`, `0` | Step through the formulas of a [category](docs/user-guide.md#formulas-by-number). |
| Shift+`Z` | Reset the view. |
| `Cmd/Ctrl+Z` / `Cmd/Ctrl+Shift+Z` | Undo / redo. |
| `Cmd/Ctrl+B` | Toggle the Inspector. |
| `Cmd/Ctrl+K` | Search available commands. |
| `Cmd/Ctrl+S` | Save the current view and settings as a `.xaos` file. |
| Tab | Toggle Zen Mode. |
| Space | Stop auto-zoom. |
| `Cmd/Ctrl+Q` | Quit. |

Try **Examples** in the Inspector, choose a thumbnail, press `P` to change its palette and zoom toward a detail. On desktop, press `Cmd/Ctrl+S` to save a scene and `Cmd/Ctrl+O` to reopen it. [Bookmarks and settings](docs/user-guide.md#bookmarks-and-settings) are stored separately.

On desktop, open **Help → Tutorials** for a guided introduction. The `Render` tab provides scripts, session recording, full-quality PNG export and offline animation/video rendering. Drop an exported PNG back into the GUI to recover its embedded scene.

## Try an example

```bash
# Open a bundled scene
cargo run --release -- crates/xaos-headless/assets/examples/hubicka_minibrot.xaos

# Play the introductory tutorial
cargo run --release -- crates/xaos-headless/assets/tutorials/an-introduction-to-fractals/introduction.xaos

# Show command-line options
cargo run --release -- --help
```

You can also open positions and scripts through the file dialog (`Cmd/Ctrl+O`) or drag them into the window.

## More documentation

- [User guide](docs/user-guide.md): all controls, CLI options, scenes, and JavaScript examples.
- [FAQ](docs/faq.md): how deep you can zoom, why the build downloads so much, and what changed from XaoS.
- [Formula reference](docs/formulas.md): mathematical equations and references for all 32 formulas and 7 planes.
- [Architecture guide](docs/architecture.md): module map, rendering lifecycle, export design, limits and build features.
- [Development guide](docs/development.md): engineering rules, [common tasks](docs/development.md#common-development-tasks), checks and benchmarks.
- [Learning plan](docs/learning-plan.md): lessons that teach Rust with the code in this repository.
- [Dependencies](docs/dependencies.md): the outside software xaos-rs uses, and why.
- [Algorithm guide](docs/algorithms.md): mathematical details and engine optimizations.
- [Changelog](CHANGELOG.md): features added so far, by date.
- [Roadmap](docs/plans/README.md): implementation plans and future work.
- [Agent instructions](AGENTS.md) and [agent workflow guide](docs/agent-workflows.md): how AI agents scope, verify and deliver changes.

## License

GNU General Public License, version 2 or (at your option) any later version (`GPL-2.0-or-later`). See [LICENSE](LICENSE).

## Thanks

xaos-rs wouldn't exist without XaoS. See [CREDITS](CREDITS.md) for the people who made it. xaos-rs is a separate project, so please report its bugs here, not to the XaoS developers.
