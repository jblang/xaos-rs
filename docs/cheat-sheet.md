# Developer Cheat Sheet

New checkout? Start with [first desktop launch](../README.md#first-desktop-launch). From the **xaos-rs repository root** (the folder containing `dev` and `Cargo.toml`), run `./dev` to list commands. The runner uses Python 3.11+ and stable Rust. You can replace `./dev` in any command with `python3 dev` or, on Windows with the Python launcher, `py -3 dev`.

| I want to… | Run |
| --- | --- |
| Find out what’s installed | `./dev doctor` |
| Launch the desktop app | `./dev run` |
| Open a position, script or exported PNG | `./dev run "my position.xaos"` |
| Render or convert without a window | `./dev cli --help` |
| Play a tutorial | `./dev run crates/xaos-headless/assets/tutorials/an-introduction-to-fractals/introduction.xaos` |
| Set up the browser build once | `./dev web-setup` (downloads the Rust target, Cargo tools and crates) |
| Build and serve the browser app | `./dev web` then open [localhost](http://127.0.0.1:8080). Ctrl+C stops it. |
| Refresh a running static site | `./dev web-build` then reload the tab |
| Serve an existing build on another port | `./dev serve 8081` then open [port 8081](http://127.0.0.1:8081) |
| Check native builds, docs and tests | `./dev check` |
| Try JS, PNG export and animation resume in a temporary folder | `./dev smoke` |
| Run just the browser redraw regressions | `./dev test slow_browser` |
| Run the workspace tests in release mode | `./dev test --release` |
| Check WASM and the shared GUI | `./dev web-check` |
| Run strict workspace Clippy | `./dev lint` |
| Compare speed across three warm runs | `./dev bench` or `./dev bench full` for 4K and deep zoom |
| Check links between files, plan status, math and diagrams in the docs | `./dev docs` |
| See what I changed | `./dev review` |

**Lost in a fractal?** Hold left/right to zoom in/out, drag with the middle or both buttons to pan, press Z to interrupt or R to reset. Cmd/Ctrl+B opens the Inspector, Cmd/Ctrl+K finds commands, Cmd/Ctrl+S saves a scene. [All controls](user-guide.md#interactive-controls) · [Browser limits](../crates/xaos-web/README.md)

## Make something

These examples use bundled files. Replace the input with your own file when ready.

```bash
# Render a still. Drop the PNG back into the desktop app to recover the scene.
./dev cli render-image --scene crates/xaos-headless/assets/examples/hubicka_minibrot.xaos -o poster.png --width 1920 --height 1080 --aa 2

# Render two seconds of animation. Add --resume to continue an interrupted run.
./dev cli render-anim --script crates/xaos-headless/assets/tutorials/an-introduction-to-fractals/introduction.xaos -o frames --fps 30 --duration 2

# Ask the JavaScript runtime for the current view of a fresh session.
./dev cli eval 'JSON.stringify(xaos.getScene().view)'
```

[Export and MP4 options](user-guide.md#offline-rendering-and-export) · [Scripting](user-guide.md#positions-and-scripting) · [JS API](../types/xaos.d.ts)

**Change the icon again.** Center the view in the app, save it as `new-icon.xaos`, then run `./dev icon new-icon.xaos`. This replaces the bundled scene and both PNGs. Repeat after each save. Use `./dev icon` alone to rerender the bundled version and `./dev run` to rebuild the app. [Preview icon](../crates/xaos-gui/assets/icon.png)

## When something breaks

- **Rust or a system library is missing:** Run `./setup.sh`, or `./setup.sh --check` to only look. On Windows see [first desktop launch](../README.md#first-desktop-launch). Then reopen your terminal and run `./dev doctor`. Skip the browser tools and ffmpeg for ordinary desktop exploration.
- **I want my bookmarks back:** Open the `Settings` tab to find the configuration file. See [backups and resets](user-guide.md#bookmarks-and-settings).
- **Cargo prints rustup help:** Use `./dev cargo test -p xaos-core` or prefix any Cargo command with `rustup run stable`.
- **Missing WASM tools or version mismatch:** Run `./dev doctor` then `./dev web-setup`. If an offline build needs more crates, run `./dev cargo fetch --locked` while online. [Web setup](../crates/xaos-web/README.md#run)
- **Tests failed:** Copy a distinctive test name into `./dev test NAME -- --nocapture`. Check that at least one test ran. For a crash, try `RUST_BACKTRACE=1 ./dev run`.
- **Tests passed but the picture looks wrong:** Try both a slow ordinary zoom and `./dev run --scene crates/xaos-gui/assets/icon.xaos`. Stop moving and watch for flicker or a partial redraw. [Manual checks](agent-workflows.md#interactive-regression-checks)
- **Build acts strangely after toolchain or dependency updates:** Run `./dev cargo clean -p xaos-gui` (or `./dev cargo clean` to rebuild everything from scratch).

## Save your work

For a code change, follow the [development examples](development.md#common-development-tasks) and [checks by area](development.md#choose-checks). Run `./dev check` and `./dev lint` for Rust changes. Both should exit successfully. The ignored timing benchmark in the test report is intentional.

Run `./dev review`, inspect `git diff`, then stage the files you want with `git add -- path/to/file`. Avoid `git add .` so scratch `.xaos` files saved in the repo root are not committed by mistake. Check `git diff --cached` and `git diff --cached --check` before `git commit -m "Describe the change"`. Use `git log -n 10 --oneline` to inspect recent commits, `git restore --staged -- path/to/file` to unstage while keeping edits, and `git restore -- path/to/file` to discard uncommitted edits to a file.

[Development guide](development.md) · [Architecture and build options](architecture.md) · [Algorithms](algorithms.md) · [Formulas](formulas.md) · [Roadmap](plans/README.md) · [Regenerate upstream assets, translations and credits](development.md#generated-files)
