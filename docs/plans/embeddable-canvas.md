# Embeddable canvas

- **Status:** Partially completed (Boa has its own crate)
- **XaoS references:** None. The original has no embedding API
- **Dependencies:** [JavaScript scene format](complete/javascript-scene-format.md) (the API and scene dictionary), [browser platform](browser-platform.md) (cooperative rendering on WASM)
- **Target modules:** `crates/xaos-core/src/{scripting,render}/`, `crates/xaos-boa/`, new `crates/xaos-canvas/`

## Goal

Move the JavaScript bindings out of the desktop application, so that any web page can create a XaoS canvas and control it from JavaScript or TypeScript. The test of the API is that someone could write a complete web interface with it, without changing Rust code.

The maintainer asked for this on 2026-12-23. The names of crates, functions and the package below are suggestions.

## Contents

- [What it looks like](#what-it-looks-like)
- [Where the code is now](#where-the-code-is-now)
- [Design](#design)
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

Read on 2026-12-23, and updated on 2026-12-25 when the script runtime moved to `xaos-boa`:

| Part | Location | Tied to |
| --- | --- | --- |
| Clock, recorder and `ScriptHost` | [xaos-core/scripting](../../crates/xaos-core/src/scripting) | Nothing |
| Render requests, frames and workers | [render_thread.rs](../../crates/xaos-desktop/src/gui/render_thread.rs) and its native and browser versions | Nothing, but they are in the desktop crate's GUI folder |
| Queued commands and cached script state | `HostOp` and `BridgeState` in [xaos-boa](../../crates/xaos-boa/src/lib.rs) | Boa only through the list of waiting promises |
| Reading arguments and defining calls | The rest of the same crate | Boa |
| Turning session state into render requests | [app.rs](../../crates/xaos-desktop/src/gui/app.rs) | The studio application |
| Mouse gestures | [tools.rs](../../crates/xaos-desktop/src/gui/tools.rs) | `egui` |

`xaos-web` contains only a start function that opens the whole studio. A page can't pass it a scene or call it afterwards.

## Design

```mermaid
flowchart TD
    Player["Player in xaos-core: session, clock, overlays, commands, renderer"]
    Player --> Boa["xaos-boa: sandboxed scripts"]
    Player --> Canvas["xaos-canvas: WASM and TypeScript"]
    Boa --> Desktop["xaos-desktop: studio, export"]
    Canvas --> Pages["Web pages and custom interfaces"]
    Player --> Desktop
    Desktop --> Web["xaos-web: studio in the browser"]
```

- **Player:** one Rust object that owns the session, script clock, overlays and renderer. It accepts typed commands, advances by a time step and returns a finished frame. Commands that take time return a ticket, and each binding turns tickets into its own promises. It stays in `xaos-core`, which already has most of the parts, and adds no dependencies.
- **`xaos-boa`:** the sandboxed engine for saved scripts, moved out of the desktop crate. It converts Boa values to commands and nothing more. The caller supplies translations.
- **`xaos-canvas`:** the same conversion for a page's own JavaScript engine through `wasm-bindgen`, plus the canvas, input and events. It doesn't include `egui`, Boa or the studio.
- **One declaration file:** `xaos` and `overlay` become named interfaces. Scripts get them as globals, and the package returns them from `createXaos`. Both bindings are tested against the same file.
- **No shared state:** a page can hold several canvases. The Boa binding finds its current session through a thread-local variable, which the new binding must not copy.
- **Display:** copy finished frames to the canvas. Draw captions and lines on a second canvas above it, where the browser supplies fonts for every language.
- **Threads:** start with today's cooperative renderer. Calls that could wait for a worker should be asynchronous from the start, so that [moving rendering to a worker](browser-platform.md#remaining-work) doesn't break pages.

**Trusted and untrusted code:** a page's own code needs no sandbox. Scripts from other people do, and `createXaos` doesn't provide one. That choice belongs to [step 2 of the browser plan](browser-platform.md#remaining-work).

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

1. **Separate the bindings:** move the render worker and commands to the core, build the player and move Boa to its own crate. Nothing changes for users. **Done when** the desktop, browser studio and export use the player, and the desktop crate contains no code that defines script calls.
2. **Canvas package:** add `xaos-canvas` with `createXaos`, the script API, resizing, mouse and touch input, and `dispose`. **Done when** a plain HTML page shows two independent canvases and plays the Julia tutorial.
3. **Interface support:** add events, catalogs, undo, files and the other calls listed above. **Done when** a small example with its own formula menu, palette picker, undo and PNG download needs no Rust changes.
4. **Package and documentation:** a TypeScript package that works with common bundlers and from a plain `<script type="module">`, a reference page and examples. **Done when** a new project can install and use it by following the documentation.

**Done from phase 1 on 2026-12-25:** Boa and the script API moved to `xaos-boa`, which depends only on `xaos-core` and Boa. The application passes in translations and tutorials as functions. The player, the commands and the render worker have not moved, so `xaos-boa` still queues its own commands and applies them to the session.

**Phase 1 waited until the [scene format](complete/javascript-scene-format.md#implementation-phases) had replaced the old script calls**, which is done.

## To decide

- **License:** the project is GPL-2.0-or-later. A page that bundles the package may have to follow the same terms, which would limit who can use it. Code from the original XaoS can't be relicensed by this project alone. State the terms clearly before publishing.
- **Publishing:** the package name, and whether it goes to npm or only to GitHub releases.
- **One interface for desktop and browser:** see [below](#one-interface).

### One interface

The maintainer decided on 2026-12-26 not to maintain two interfaces. Either `egui` stays for both desktop and browser, or a web interface replaces it in both, shown on desktop by [Tauri](https://tauri.app/). `egui` stays until that is investigated.

- **For a web interface:** a smaller download, and normal text, menus and accessibility, including right-to-left languages.
- **For `egui`:** it exists and works, and the desktop has no web view between the engine and the screen.

**Investigate after phase 3**, when the example shows how much work a web interface is. The maintainer's condition is that Tauri is no slower than `egui`. A full frame of 2560×1600 pixels is 16 MB, so 60 frames per second means moving about 1 GB per second into the web view. Before any interface work, build a prototype that only shows the zooming picture, and compare it with the studio:

1. **Ways to show the picture:** send frames to a canvas in the web view, or draw them with `wgpu` in the window behind a transparent web view. The engine stays native in both. Running it as WebAssembly in the web view would give up native speed.
2. **Measure in release builds, at the same view and window size:** frames per second, frame time including the slowest frames, delay from input to picture, processor use and memory.
3. **Every platform:** Tauri uses the system's web view, which is a different browser engine on macOS, Windows and Linux. A good result on one says little about the others.

## Testing and verification

- **Same results:** run one set of scripts through both bindings and compare the final scenes and selected frames.
- **Declarations:** compile the declarations, examples and a tutorial with TypeScript. Check that every declared call exists in both bindings.
- **Independence:** two canvases with different scenes don't affect each other, and `dispose` stops all work.
- **Studio unchanged:** existing tests, tutorials and exports give the same results after phase 1, and warm benchmarks show no slowdown.
- **Manual:** the maintainer tries the example page with a mouse, a trackpad and a phone.

## Outside this plan

- The [playground](webgpu-playground-and-executable-pngs.md) and its `?embed=1` mode. An embedded frame suits people who can't add code to their page. It could use this package.
- Bindings for Python, C or Node.js. The player would make them easier.
- React or Vue wrappers, which others can write on top of the package.
