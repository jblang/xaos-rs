# Browser studio

This milestone runs the shared `XaosApp` studio in a browser using WebGL2 for display and a single CPU thread for fractal rendering. It requires neither `SharedArrayBuffer` nor COOP/COEP headers.

## Run

From the repository root, `./dev web-setup` installs the target and tools through Rustup and Cargo, matching the CLI to `Cargo.lock`. Run `./dev web` to build offline and serve the static output. After edits run `./dev web-build` and reload. The commands below support live rebuilds with Trunk.

Install a recent stable Rust toolchain, then:

```bash
rustup target add wasm32-unknown-unknown
cargo install trunk --locked
cd crates/xaos-web
trunk serve --release
```

Open <http://127.0.0.1:8080>. Build from this directory so Cargo reads the local `+simd128` configuration. Release mode is recommended for interactive use.

Trunk needs a `wasm-bindgen` CLI matching the version of `wasm-bindgen` in `Cargo.lock`. It normally downloads that tool automatically. To install the matching CLI through Cargo instead (replace `VERSION` with the locked version that `./dev doctor` reports):

```bash
cargo install wasm-bindgen-cli --version VERSION --locked
```

For an offline build, install both tools and fetch the Cargo dependencies beforehand, then use `trunk build --release --offline`.

If your `cargo` command prints Rustup's usage instead of Cargo's, use `rustup run stable cargo` for Cargo commands. When launching Trunk, put the actual toolchain binaries first in its process PATH:

```bash
env PATH="$(dirname "$(rustup which cargo)"):$PATH" trunk serve --release
```

## Supported controls

- Hold left/right mouse to zoom in/out; dragging with the middle or both buttons pans, Ctrl+left zooms out, Cmd+left pans on a Mac, and the wheel zooms toward the cursor.
- `Cmd/Ctrl+B` opens the Inspector; choose formulas, planes, Julia mode, palettes, effects, examples, and bookmarks there.
- `Cmd/Ctrl+K` opens the Command Palette, `R` resets the view, and Tab or `F` toggles Zen Mode.
- Drop `.xaos` positions or `.pal`/`.toml` palettes onto the canvas to load them.

The fractal uses CSS pixel resolution on high-DPI displays; the UI retains native display resolution. Dynamic resolution starts enabled, lowering detail during navigation and restoring it when idle. Loading a scene or bookmark that doesn't include it turns it off. Turn it back on under Effects.

## Rendering and current limits

The browser renderer consumes the same immutable `RenderRequest` snapshots and produces the same RGBA `CompletedFrame` buffers as desktop. Rendering advances once per animation frame with a cooperative 12 ms evaluation budget, including resumable initial/reset passes. The previous complete image stays visible while reset rows are evaluated. New camera positions are coalesced until the active frame finishes, and reference-orbit and dynamic-resolution changes are applied between complete passes. Frame-time estimates include all slices needed to finish a reset. The calculation pool uses a safe serial executor; reference-orbit jobs run on the same thread without calling native thread APIs.

The budget is not a hard limit. Individual sample rows, reference-orbit setup, image filters, and texture uploads can take longer, especially at high iteration counts, deep zooms, or large resolutions. Worker-based rendering remains future work.

This build uses English labels. Preferences and bookmarks last for the current session. Browser-native scripting/tutorials, file pickers and downloads, PNG metadata import/export, clipboard commands, URL synchronization, and mobile gestures are deferred; their commands are omitted from the browser menus. **Copy Position URL** still appears on bookmark cards but doesn't work here.

The browser may handle some shortcuts itself, such as `Cmd/Ctrl+R` to reload the page, which loses the session. Use the menus instead.

## Build and check

From this directory:

```bash
trunk build --release
```

Static output is written to `target/web-dist` at the workspace root. Serve those files over HTTP(S); a `file://` URL does not provide the required browser module-loading environment.

From the workspace root, `./dev web-build` makes the same build and reports module sizes. `./dev web-check` checks the browser crates with strict Clippy. See [Choose checks](../../docs/development.md#choose-checks) for the full set.
