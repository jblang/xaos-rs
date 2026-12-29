# Embeddable canvas

- **Status:** Partially completed (the [headless crate](#headless-crate) and the command line program are separate and checked. The player comes next)
- **XaoS references:** None. The original has no embedding API
- **Dependencies:** [JavaScript scene format](complete/javascript-scene-format.md) (the API and scene dictionary), [browser platform](browser-platform.md) (cooperative rendering on WASM)
- **Target modules:** `crates/xaos-core/src/{scripting,render}/`, `crates/xaos-headless/`, `crates/xaos-gui/`, `crates/xaos-web/`, new `crates/xaos-canvas/`

## Goal

Move the JavaScript bindings out of the desktop application, so that any web page can create a XaoS canvas and control it from JavaScript or TypeScript. The test of the API is that someone could write a complete web interface with it, without changing Rust code.

The maintainer asked for this on 2026-12-23. The names of crates, functions and the package below are suggestions.

## Contents

- [What it looks like](#what-it-looks-like)
- [Where the code is now](#where-the-code-is-now)
- [Design](#design)
- [Headless crate](#headless-crate)
- [What a complete interface needs](#what-a-complete-interface-needs)
- [Implementation phases](#implementation-phases)
- [To decide](#to-decide)
- [Testing and verification](#testing-and-verification)
- [Outside this plan](#outside-this-plan)

## What it looks like

```ts
import { createXaos } from "xaos";

const xaos = await createXaos(document.querySelector("canvas"), {
  scene: { formula: "burningship", palette: { preset: "ocean-fire" } },
  input: true, // The canvas handles mouse and touch itself
});

xaos.on("change", (scene) => updateMyControls(scene));
await xaos.morphView({ x: "-1.762", y: "-0.028", span: 0.05 }, { duration: 5 });
```

These are the same calls as in scripts. A tutorial's code also runs in a page after `const { overlay, sleep } = xaos`, so there is one API to learn and document.

## Where the code is now

Read on 2026-12-23, and updated on 2026-12-26 after the [headless crate](#headless-crate):

| Part | Location | Tied to |
| --- | --- | --- |
| Clock, recorder and `ScriptHost` | [xaos-core/scripting](../../crates/xaos-core/src/scripting) | Nothing |
| Render requests, frames and workers | [render_thread.rs](../../crates/xaos-gui/src/gui/render_thread.rs) and its native and browser versions | Nothing, but they are in the GUI's folder |
| Queued commands and cached script state | `HostOp` and `BridgeState` in [boa.rs](../../crates/xaos-headless/src/scripting/boa.rs) | Boa only through the list of waiting promises |
| Reading arguments and defining calls | The rest of the same module | Boa |
| Turning session state into render requests | [app.rs](../../crates/xaos-gui/src/gui/app.rs) | The GUI application |
| Mouse gestures | [tools.rs](../../crates/xaos-gui/src/gui/tools.rs) | `egui` |

`xaos-web` contains only a start function that opens the whole GUI. A page can't pass it a scene or call it afterwards.

## Design

```mermaid
flowchart TD
    Player["Player in xaos-core: session, clock, overlays, commands, renderer"]
    Player --> Headless["xaos-headless: Boa scripts, export and the xaos-cli program"]
    Player --> Canvas["xaos-canvas: native JavaScript bindings for the web"]
    Headless --> Gui["xaos-gui: GUI"]
    Canvas --> Pages["Web pages and custom interfaces"]
    Gui --> Web["xaos-web: GUI in the browser"]
    Canvas --> Web
```

- **Player:** one Rust object that owns the session, script clock, overlays and renderer. It accepts typed commands, advances by a time step and returns a finished frame. Commands that take time return a ticket, and each binding turns tickets into its own promises. It stays in `xaos-core`, which already has most of the parts, and adds no dependencies.
- **Boa binding:** the sandboxed engine for saved scripts on desktop, a module of [`xaos-headless`](#headless-crate). It converts Boa values to commands and nothing more.
- **`xaos-canvas`:** the same conversion for the browser's own JavaScript engine through `wasm-bindgen`. The browser GUI uses it too, so Boa never goes into a web build. It adds the canvas, input and events, and doesn't include `egui`, Boa or the GUI.
- **One declaration file:** `xaos` and `overlay` become named interfaces. Scripts get them as globals, and the package returns them from `createXaos`. Both bindings are tested against the same file.
- **No shared state:** a page can hold several canvases. The Boa binding finds its current session through a thread-local variable, which the new binding must not copy.
- **Display:** copy finished frames to the canvas. Draw captions and lines on a second canvas above it, where the browser supplies fonts for every language.
- **Threads:** start with today's cooperative renderer. Calls that could wait for a worker should be asynchronous from the start, so that [moving rendering to a worker](browser-platform.md#remaining-work) doesn't break pages.

**Trusted and untrusted code:** a page's own code needs no sandbox, and `createXaos` doesn't provide one. Scripts from other people do. The [browser plan](browser-platform.md#isolating-scripts) says how the browser GUI isolates them.

## Headless crate

The maintainer decided on 2026-12-26 to turn `xaos-boa` into `xaos-headless`, a library with everything a XaoS process needs to render without a window. The command line becomes a program of its own, and `xaos-desktop` is renamed to `xaos-gui`. This replaces the earlier aim of a script crate that depends only on Boa.

| Crate | Holds | Outside dependencies |
| --- | --- | --- |
| `xaos-core` | Engine, session, scenes, script clock | None on native targets, as now |
| `xaos-headless` | A library: Boa scripts, image and animation export, file loading, translations, tutorials, bundled examples, speed test | Boa, PNG and other formats, caption drawing, translations |
| `xaos-cli` | The command line program: options, help, progress and printed results | `clap` |
| `xaos-gui` | GUI, commands, menus, windows, clipboard, icons | Interface toolkits: `egui`, `eframe`, `muda`, `rfd`, `arboard`, `objc2` |
| `xaos-web` | Start of the browser GUI | `eframe` and the browser bindings |

`xaos-gui` and `xaos-cli` both depend on `xaos-headless`, and not on each other. `./dev check` will verify that neither `xaos-headless` nor `xaos-cli` brings in a window or interface toolkit, in place of today's rule for `xaos-boa`, and that `clap` stays out of the library.

**What was tangled**, read in code on 2026-12-26 before the split. Most modules only need to move. These need a change:

- **Translations:** `install_fallback_fonts` in [i18n/mod.rs](../../crates/xaos-headless/src/i18n/mod.rs) uses `egui`, and one test uses `InspectorTab`. Both go to `xaos-gui`. The rest moves, because exported captions are translated.
- **Commands:** [commands.rs](../../crates/xaos-gui/src/commands.rs) refers to the Inspector's tabs, so it stays in `xaos-gui`.
- **Speed test:** [speedtest.rs](../../crates/xaos-headless/src/speedtest.rs) needs only the pixel packing from [render_thread.rs](../../crates/xaos-gui/src/gui/render_thread.rs). Both functions move with it.
- **Command line:** [main.rs](../../crates/xaos-gui/src/main.rs) mixes parsing, headless commands and opening the window, and [export/cli.rs](../../crates/xaos-headless/src/main.rs) holds the rest. The headless commands move to `xaos-cli`. The options that open the GUI stay.
- **Scripts:** `Resources` exists because the script crate couldn't see translations and tutorials. Once they share a crate, call them directly and remove it.

**Two programs**, each with its own options:

| Program | Options |
| --- | --- |
| `xaos-rs`, from `xaos-gui` | Opens the GUI, with a file, `--scene`, `--script`, `--url`, `--goto`, `--zoom-to`, `--x`, `--y`, `--span` or `--zoom` |
| `xaos-cli` | `render-image`, `render-anim`, `convert`, `eval`, and the speed test |

- **This changes existing commands:** `xaos-rs render-image` becomes `xaos-cli render-image`, and so on. There are no releases yet, so the GUI needs no compatibility layer. Update the user guide and the cheat sheet.
- **Task runner:** `./dev run` keeps opening the GUI, and a new `./dev cli` runs the command line program. `./dev smoke` and `./dev bench` use the new program.
- **Plain `cargo run`** from the repository root needs `default-members` to keep opening the GUI.

**Browser build:** `xaos-gui` still needs translations, tutorials and file loading there, so `xaos-web` uses `xaos-headless` with the Cargo features for Boa and export turned off. Boa must not appear in `cargo tree` for the browser, which `./dev web-check` can verify.

**Script engine:** `xaos-gui` uses one type, `ScriptRuntime`, and doesn't know which engine is behind it. That is already so on desktop, where [scripting/mod.rs](../../crates/xaos-headless/src/scripting/mod.rs) offers Boa or a stand-in with the same functions.

| Build | Engine |
| --- | --- |
| Desktop and `xaos-cli` | Boa |
| Browser | The stand-in at first, then the browser's own engine in a [sandbox](browser-platform.md#isolating-scripts) |
| Either, with the `scripting` feature turned off | The stand-in |

- **The platform decides, not a Cargo feature.** Cargo combines the features that different crates ask for, so a choice between two engines could turn on both. Listing Boa only for targets other than the browser keeps it out of web builds.
- **Some calls must be able to finish later.** Boa runs waiting script code whenever it is told to. A browser runs it only after our code returns, and a worker answers by message. Loading, seeking, the time estimate and the console therefore need a "still working" state, which Boa never uses. Change the interface together with the browser engine, not during the split, when it would be a guess.

**Steps**, each a commit that passes `./dev check`, `lint`, `smoke` and `web-check`:

1. Rename `xaos-desktop` to `xaos-gui`, with no other change, so that Git follows the files.
2. Rename `xaos-boa` to `xaos-headless`, put the runtime in its `scripting` module and list Boa only for targets other than the browser.
3. Move the other modules, locales, tutorials, examples and export tests, and separate the tangled parts above.
4. Add `xaos-cli`, move the headless commands there, and add the new dependency checks. Update `./dev`, CI, `AGENTS.md`, the guides and the [dependencies page](../dependencies.md).

Fix links in completed plans, because `./dev docs` checks them, but leave their text as a record.

**Done when** `xaos-cli` renders an image and an animation on Linux without a display, its dependency tree has no interface toolkit, the GUI and browser GUI work as before, and the browser download has not grown.

**Results, 2026-12-26:** all four steps are done. After each one, `./dev check`, `lint`, `smoke` and `web-check` passed on macOS.

- **Dependencies:** `xaos-cli` uses 193 crates on macOS, 195 on Linux and 191 on Windows. `xaos-gui` uses 293, 366 and 286. These counts leave out duplicate lines but include the project's own crates.
- **Tests:** 64 in `xaos-gui`, 53 in `xaos-headless`, 17 for export and 1 in `xaos-cli`. The two old crates had 95, 23 and 17. One test of `playTutorial` with a made-up script was dropped, because another plays a real tutorial.
- **Browser:** the compressed download is 2,516,882 bytes, 1,016 more than before the split.
- **CI, 2026-12-27:** check and lint passed on Linux, macOS and Windows. The smoke test rendered an image and an animation with `xaos-cli` on Linux without a display.
- **By hand, 2026-12-27:** the maintainer reported that the GUI and the browser GUI both work. The browser and the individual steps weren't recorded.

**Update, 2026-12-28:** the maintainer merged the `xaos-cli` crate into `xaos-headless`, because a separate crate wasn't worth it for one source file and one dependency. The program keeps its name and commands. `clap` is behind the `cli` feature, which the GUI leaves out, and `./dev check` verifies that. The text above describes the earlier split.

## What a complete interface needs

The script API covers changing the image. An interface also has to know what is available and what happened:

| Need | Possible API |
| --- | --- |
| Lists for menus: formulas, planes, coloring modes, palettes and what each formula supports | `xaos.catalog` |
| Updates after a gesture, script or undo | `on("change")`, sent at most once per frame |
| Progress, frame time and errors | `on("frame")`, `on("error")`, `getStats()` |
| Undo and redo, with a slider drag as one step | `undo()`, `redo()`, `group(callback)` |
| Navigation from custom controls | `pan`, `zoomAt`, `startZoom`, `stopZoom`, autopilot |
| Conversion between canvas and fractal positions | `toFractal(point)`, `toCanvas(point)` |
| Julia preview and orbits under the pointer | `renderPreview(canvas, scene)`, `getOrbit(point)` |
| Files | `openFile(contents)`, `getScene()`, `toBlob()` for PNGs |
| Playback of the page's own animations | `pause()`, `resume()`, `setPlaybackSpeed()` |
| Cleanup and size | `dispose()`, automatic resizing with an option for resolution |

Settings, bookmarks and translations stay with the page. It can save scenes wherever it likes.

## Implementation phases

1. **Separate the bindings:** first the [headless crate](#headless-crate). Then move the render worker and script commands to the core and build the player. Nothing changes for users except the separate command line program. **Done when** the GUI, browser GUI and export use the player, and the GUI crate contains no code that defines script calls.
2. **Canvas package:** add `xaos-canvas` with `createXaos`, the script API, resizing, mouse and touch input, and `dispose`. **Done when** a plain HTML page shows two independent canvases and plays the Julia tutorial.
3. **Interface support:** add events, catalogs, undo, files and the other calls listed above. **Done when** a small example with its own formula menu, palette picker, undo and PNG download needs no Rust changes.
4. **Package and documentation:** a TypeScript package that works with common bundlers and from a plain `<script type="module">`, a reference page and examples. **Done when** a new project can install and use it by following the documentation.

**Done from phase 1 on 2026-12-25:** Boa and the script API moved to `xaos-boa`, which depends only on `xaos-core` and Boa. The application passes in translations and tutorials as functions. The player, the commands and the render worker have not moved, so the script runtime still queues its own commands and applies them to the session.

**Phase 1 waited until the [scene format](complete/javascript-scene-format.md#implementation-phases) had replaced the old script calls**, which is done.

## To decide

- **License:** the project is GPL-2.0-or-later. A page that bundles the package may have to follow the same terms, which would limit who can use it. Code from the original XaoS can't be relicensed by this project alone. State the terms clearly before publishing.
- **Publishing:** the package name, and whether it goes to npm or only to GitHub releases.
- **One interface for desktop and browser:** see [below](#one-interface).

### One interface

The maintainer decided on 2026-12-26 not to maintain two interfaces. Either `egui` stays for both desktop and browser, or a web interface replaces it in both, shown on desktop by [Tauri](https://tauri.app/). `egui` stays until that is investigated.

**Update (2026-12-29):** the browser GUI is to match the desktop with `egui`. The maintainer is less and less inclined to rewrite the interface, but would consider it for good enough reasons. So the investigation below isn't scheduled, and work on the `egui` interface doesn't wait for it.

- **For a web interface:** a smaller download, and normal text, menus and accessibility, including right-to-left languages.
- **For `egui`:** it exists and works, and the desktop has no web view between the engine and the screen.

**If a good reason comes up, investigate after phase 3**, when the example shows how much work a web interface is. The maintainer's condition is that Tauri is no slower than `egui`. A full frame of 2560×1600 pixels is 16 MB, so 60 frames per second means moving about 1 GB per second into the web view. Before any interface work, build a prototype that only shows the zooming picture, and compare it with the GUI:

1. **Ways to show the picture:** send frames to a canvas in the web view, or draw them with `wgpu` in the window behind a transparent web view. The engine stays native in both. Running it as WebAssembly in the web view would give up native speed.
2. **Measure in release builds, at the same view and window size:** frames per second, frame time including the slowest frames, delay from input to picture, processor use and memory.
3. **Every platform:** Tauri uses the system's web view, which is a different browser engine on macOS, Windows and Linux. A good result on one says little about the others.

## Testing and verification

- **Same results:** run one set of scripts through both bindings and compare the final scenes and selected frames.
- **Declarations:** compile the declarations, examples and a tutorial with TypeScript. Check that every declared call exists in both bindings.
- **Independence:** two canvases with different scenes don't affect each other, and `dispose` stops all work.
- **GUI unchanged:** existing tests, tutorials and exports give the same results after phase 1, and warm benchmarks show no slowdown.
- **Manual:** the maintainer tries the example page with a mouse, a trackpad and a phone.

## Outside this plan

- The [playground](webgpu-playground-and-executable-pngs.md) and its `?embed=1` mode. An embedded frame suits people who can't add code to their page. It could use this package.
- Bindings for Python, C or Node.js. The player would make them easier.
- React or Vue wrappers, which others can write on top of the package.
