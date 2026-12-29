# Dependencies

The outside software that xaos-rs uses directly, and why. Each crate below brings in others, which [Cargo.lock](../Cargo.lock) records with exact versions. A desktop build uses roughly 300 to 370 crates, depending on the platform.

The engine, [xaos-core](../crates/xaos-core/Cargo.toml), uses only Rust's standard library, except for one crate in the browser. [xaos-headless](../crates/xaos-headless/Cargo.toml) adds scripts, export, translations and the command line program, without an interface toolkit. `./dev check` enforces both rules. Everything else belongs to the application and can be left out with [Cargo features](architecture.md#cargo-features).

Licenses are as each crate declares them, checked on 2026-12-26. "Or" means that users can choose.

## Interface

| Crate | Used for | Where | License |
| --- | --- | --- | --- |
| [egui](https://github.com/emilk/egui) | The controls, panels and overlays of the GUI | Desktop and browser | MIT or Apache-2.0 |
| [eframe](https://github.com/emilk/egui/tree/main/crates/eframe) | The window or web page around `egui`, with input, drawing through `wgpu` or WebGL2, and screen reader support on desktop | Desktop and browser | MIT or Apache-2.0 |
| [muda](https://github.com/tauri-apps/muda) | The menu bar at the top of the screen | macOS | Apache-2.0 or MIT |
| [objc2, objc2-app-kit and objc2-foundation](https://github.com/madsmtm/objc2) | Setting the application icon | macOS | MIT. `objc2-app-kit`: Zlib, Apache-2.0 or MIT |
| [rfd](https://github.com/PolyMeilex/rfd) | The system's dialogs to open and save files | Desktop | MIT |
| [arboard](https://github.com/1Password/arboard) | Copying and pasting coordinates and links. Text fields use the clipboard support in `eframe` | Desktop | MIT or Apache-2.0 |

`egui` also puts its default fonts into the application: Ubuntu Light, Hack, Noto Emoji, emoji-icon-font and its own icons. Their licenses are [in its repository](https://github.com/emilk/egui/tree/main/crates/epaint_default_fonts/fonts).

## Languages

| Crate | Used for | Where | License |
| --- | --- | --- | --- |
| [fluent-bundle](https://github.com/projectfluent/fluent-rs) | Reading the translated messages and filling in their values | Desktop | Apache-2.0 or MIT |
| [unic-langid](https://github.com/zbraniecki/unic-locale) | Language codes such as `pt-BR`, which `fluent-bundle` requires | Desktop | MIT or Apache-2.0 |
| [sys-locale](https://github.com/1Password/sys-locale) | Finding the language of the system at startup | Desktop | MIT or Apache-2.0 |

## Scripts

| Crate | Used for | Where | License |
| --- | --- | --- | --- |
| [boa_engine](https://github.com/boa-dev/boa) | Running JavaScript in scripts, tutorials, animations and the console, without file or network access | Desktop | Unlicense or MIT |

## Export and command line

| Crate | Used for | Where | License |
| --- | --- | --- | --- |
| [png](https://github.com/image-rs/image-png) | Reading and writing PNGs, with the scene stored inside | Desktop | MIT or Apache-2.0 |
| [tiny-skia](https://github.com/RazrFalcon/tiny-skia) | Drawing lines, grids and caption panels on exported images | Desktop | BSD-3-Clause |
| [cosmic-text](https://github.com/pop-os/cosmic-text) | Laying out captions on exported images in every language | Desktop | MIT or Apache-2.0 |
| [tempfile](https://github.com/Stebalien/tempfile) | Writing to a temporary file first, so that a crash never leaves half an image | Desktop | MIT or Apache-2.0 |
| [serde](https://github.com/serde-rs/serde) and [serde_json](https://github.com/serde-rs/json) | Saving the progress of an animation, so that it can be resumed | Desktop | MIT or Apache-2.0 |
| [clap](https://github.com/clap-rs/clap) | Reading the options of `xaos-cli` and printing its help | `xaos-cli` | MIT or Apache-2.0 |
| [exr](https://github.com/johannesvollmer/exrs) | OpenEXR images. Off by default (`hdr`) | Desktop | BSD-3-Clause |
| [image](https://github.com/image-rs/image) | WebP images. Off by default (`extra-formats`) | Desktop | MIT or Apache-2.0 |

## Browser

| Crate | Used for | Where | License |
| --- | --- | --- | --- |
| [wasm-bindgen](https://github.com/wasm-bindgen/wasm-bindgen) | Calls between Rust and the page's JavaScript | Browser | MIT or Apache-2.0 |
| [wasm-bindgen-futures](https://github.com/wasm-bindgen/wasm-bindgen/tree/master/crates/futures) | Waiting for the browser, when starting and when reading a dropped file | Browser | MIT or Apache-2.0 |
| [web-sys](https://github.com/wasm-bindgen/wasm-bindgen/tree/master/crates/web-sys) | Finding the canvas and the loading message in the page | Browser | MIT or Apache-2.0 |
| [web-time](https://github.com/daxpedda/web-time) | A clock, which the standard library lacks in the browser | Browser, in `xaos-core` | MIT or Apache-2.0 |

## Tools

These run on a developer's computer or in CI and aren't part of the application, except that MP4 export calls `ffmpeg` if it is installed.

| Tool | Used for |
| --- | --- |
| [Rust](https://www.rust-lang.org/) with Cargo, Clippy and rustfmt | Building, testing and checking |
| [Python](https://www.python.org/) 3.11 or newer | The `./dev` commands and import tools, with only its standard library |
| [Trunk](https://trunkrs.dev/) and wasm-bindgen's command-line tool | Building the browser GUI |
| [ffmpeg](https://ffmpeg.org/) | MP4 export, optional |
| [checkout](https://github.com/actions/checkout), [setup-python](https://github.com/actions/setup-python) and [rust-cache](https://github.com/Swatinem/rust-cache) | GitHub Actions in CI, pinned by commit |

## Changing a dependency

Update this page when a `Cargo.toml` gains or loses a crate, and say in a comment there what the crate is for. The [supply chain plan](plans/supply-chain-and-dependencies.md) covers known problems, which dependencies are worth their cost and how to update them.
