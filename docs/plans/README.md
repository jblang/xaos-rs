# Roadmap

Use this index to find the plan for a change. Each plan records the original design and its status. For shipped behavior, check the [user guide](../user-guide.md), [browser limitations](../../crates/xaos-web/README.md) and [architecture](../architecture.md) against the source and tests. References to upstream paths assume an optional local [XaoS](https://github.com/xaos-project/XaoS) checkout.

Keep state local to sessions and renderers. Preserve exact deep-zoom coordinates, cached samples, optional auxiliary buffers and parity between scalar and four-lane evaluation. Keep native core dependencies limited to the standard library. See the [architectural invariants](../architecture.md#workspace-boundaries-and-invariants) and [engineering rules](../development.md#engineering-rules) before extending the engine.

## Priorities

The maintainer chose the first two. Everything after them is ranked by payoff divided by effort, each scored from 1 (small) to 5 (large). Large plans are split where their phases have different value. Scores are judgments from the plans, not measurements, so review them after the first two are done.

1. **Finish the browser platform:** complete its [remaining work](browser-platform.md#remaining-work), which includes loose ends 7 and 10.
2. **Build the user formula compiler:** follow its [implementation phases](user-formula-compiler.md#implementation-phases).

| Rank | Work | Payoff | Effort | Ratio | Why |
| --- | --- | --- | --- | --- | --- |
| 3 | [Bug fixes](loose-ends.md): loose ends 1, 2, 8 and 9 | 3 | 1 | 3.0 | Covers a possible frozen canvas, PNGs that some commands reject, dead shortcuts and a possible deep-zoom rendering error |
| 4 | [JavaScript scene format](javascript-scene-format.md#implementation-phases): scene phases 1–3, with [canvas phase 1](embeddable-canvas.md#implementation-phases) | 4 | 2 | 2.0 | Saved positions can be pasted into scripts and animated. Settles the file format and API before the browser studio saves files, and closes loose end 2 |
| 5 | [Minibrot finder](complex-dynamics-microscope-and-sonification.md#phased-implementation-roadmap): dynamics phase 1 | 4 | 2 | 2.0 | One click centers the nearest minibrot, which is tedious by hand. Reuses the orbit worker |
| 6 | [Sharper dynamic resolution](perturbation-and-hidpi-performance.md#phase-4-fractional-15-dynamicres-rejected-approximations-and-new-benchmarks-pending): performance phase 4 | 2 | 1 | 2.0 | Mostly helps the browser, where dynamic resolution starts enabled |
| 7 | [Other loose ends](loose-ends.md): 3, 4, 5, 6 and 12 | 2 | 1 | 2.0 | Formatting, CI, a manual check, untranslated messages and tutorial translations. 12 follows the tutorial refactoring |
| 8 | [Touch and small screens](mobile-touch-platform.md#implementation-phases): mobile phases 1–3 | 5 | 3 | 1.7 | Makes the finished browser studio usable on phones without an app store |
| 9 | [External rays](complex-dynamics-microscope-and-sonification.md#phased-implementation-roadmap): dynamics phase 2 | 3 | 2 | 1.5 | Strong teaching tool. Draws through the existing overlays |
| 10 | [XaoS files](javascript-scene-format.md#xaos-files): scene phases 4–6 | 4 | 3 | 1.3 | Opens and saves original XaoS positions and animations, and removes the Python converter and the old script calls |
| 11 | [Embeddable canvas](embeddable-canvas.md#implementation-phases): canvas phases 2–4 | 4 | 3 | 1.3 | Lets any web page show and control XaoS, up to a complete web interface. Phase 1 is part of row 4 |
| 12 | [Playground and richer PNGs](webgpu-playground-and-executable-pngs.md#phased-implementation-roadmap): playground phases 1, 2 and 4 | 4 | 3 | 1.3 | Embeds, a live script editor, and scripts and formulas inside PNGs. Scenes in PNGs already work on desktop |
| 13 | [Fast zoom videos](log-polar-cinema-and-timeline.md#phased-implementation-roadmap): cinema phases 1–2 | 4 | 3 | 1.3 | Reuses samples across frames, so long deep-zoom videos should render much faster |
| 14 | [Deep zoom for user formulas](autodiff-perturbation-compiler.md#phased-implementation-roadmap): autodiff phases 1–3 | 4 | 4 | 1.0 | Lets most user formulas zoom as deep as the built-in ones. Hard to get numerically right |
| 15 | [GPU rendering](gpu-compute-backend.md#phased-implementation-roadmap-and-effort-estimates): GPU phases 1–2 | 4 | 4 | 1.0 | Helps high iteration counts and large images most. Ordinary CPU zooming is already fast |
| 16 | [Tutorial refactoring](javascript-scene-format.md#tutorial-refactoring): scene phase 7 | 2 | 2 | 1.0 | Playlists, loops and functions replace tens of thousands of copied lines. Needs phase 4 |
| 17 | [Orbit sound and tutorials](complex-dynamics-microscope-and-sonification.md#phased-implementation-roadmap): dynamics phases 3–4 | 2 | 2 | 1.0 | Fun and educational, but few sessions would use it |
| 18 | [Timeline editor](log-polar-cinema-and-timeline.md#phased-implementation-roadmap): cinema phases 3–4 | 3 | 4 | 0.8 | Editing scripts from a timeline without losing hand-written code is the hard part |
| 19 | [Browser GPU rendering](webgpu-playground-and-executable-pngs.md#phased-implementation-roadmap): playground phase 3 | 3 | 4 | 0.8 | Needs GPU phases 1–2 |
| 20 | [Native Android app](mobile-touch-platform.md#implementation-phases): mobile phase 4 | 2 | 3 | 0.7 | The browser version covers most of the need after phases 1–3 |
| 21 | [Full GPU coverage](gpu-compute-backend.md#phased-implementation-roadmap-and-effort-estimates): GPU phases 3–4 | 3 | 5 | 0.6 | Every formula, coloring mode and filter has to be written again and kept matching the CPU |
| 22 | [Compiled deep zoom](autodiff-perturbation-compiler.md#phased-implementation-roadmap): autodiff phase 4 | 2 | 4 | 0.5 | Only speeds up autodiff phases 1–3. Needs the formula JIT, and the GPU backend for shaders |
| 23 | [Community hub](community-hub.md) | 2 | 4 | 0.5 | Needs a hosted service with accounts. Links and PNGs already allow sharing without one |

Ties go to the higher payoff.

## Plan index

Unfinished plans live in this directory. Finished ones move to `complete/` and stay as records of the design and its results. The rows are in dependency order. See [priorities](#priorities) for what comes next.

### Active and planned

| Plan | Status | Scope | Depends on |
| --- | --- | --- | --- |
| [Loose ends](loose-ends.md) | Open | Small fixes that belong to no feature plan | None |
| [Perturbation and HiDPI performance](perturbation-and-hidpi-performance.md) | Partially completed | Faster deep zooms on high-resolution displays. Phase 4 is pending | [Performance tuning](complete/performance-tuning.md) |
| [JavaScript scene format](javascript-scene-format.md) | Partially completed | One scene dictionary for JSON positions and JavaScript animations, a cleaner script API, and XaoS file import and export | [Scripting](complete/js-scripting-json-scenes-and-tutorials.md), [export](complete/offline-rendering-and-export.md) |
| [Browser platform](browser-platform.md) | Partially completed | Shared browser studio, WebGL2 display and cooperative rendering. [Workers, scripting and persistence remain](browser-platform.md#remaining-work) | [Desktop studio](complete/desktop-gui-and-i18n.md), [navigation](complete/navigation-autopilot-and-history.md), [scripting](complete/js-scripting-json-scenes-and-tutorials.md), [export](complete/offline-rendering-and-export.md) |
| [Embeddable canvas](embeddable-canvas.md) | Planned | Script bindings outside the desktop application, and a JavaScript package for web pages and custom interfaces | [JavaScript scene format](javascript-scene-format.md), [browser](browser-platform.md) |
| [User formula compiler](user-formula-compiler.md) | Planned | User expressions and Ultra Fractal compiler | [Desktop studio](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md), [coloring](complete/coloring-modes-and-palette-system.md), [scripting](complete/js-scripting-json-scenes-and-tutorials.md) |
| [Mobile and touch platform](mobile-touch-platform.md) | Planned | Mobile platforms, touch gestures and responsive controls | [Desktop studio](complete/desktop-gui-and-i18n.md), [navigation](complete/navigation-autopilot-and-history.md), [browser](browser-platform.md) |
| [Community hub and classroom sharing](community-hub.md) | Planned | Optional community gallery, classroom sharing and LAN discovery | [Desktop studio](complete/desktop-gui-and-i18n.md), [scripting](complete/js-scripting-json-scenes-and-tutorials.md), [export](complete/offline-rendering-and-export.md) |
| [GPU compute backend](gpu-compute-backend.md) | Planned | CPU/GPU scheduling and deep-zoom compute | [Desktop studio](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md), [coloring](complete/coloring-modes-and-palette-system.md), [image filters](complete/image-filter-pipeline.md) |
| [Autodiff perturbation compiler](autodiff-perturbation-compiler.md) | Planned | Autodiff, perturbation and shader generation for user formulas | [Formula engine](complete/formula-engine-and-fractal-library.md), [formula compiler](user-formula-compiler.md), [GPU compute](gpu-compute-backend.md) |
| [Log-polar cinema and keyframe timeline](log-polar-cinema-and-timeline.md) | Planned | Log-polar cinema export and timeline editor | [Coloring](complete/coloring-modes-and-palette-system.md), [image filters](complete/image-filter-pipeline.md), [scripting](complete/js-scripting-json-scenes-and-tutorials.md), [export](complete/offline-rendering-and-export.md) |
| [Complex dynamics microscope and sonification](complex-dynamics-microscope-and-sonification.md) | Planned | Complex dynamics tools, external rays and sonification | [Formula engine](complete/formula-engine-and-fractal-library.md), [navigation](complete/navigation-autopilot-and-history.md) |
| [WebGPU playground and executable PNGs](webgpu-playground-and-executable-pngs.md) | Planned | WebGPU playground, embeddable explorer and executable PNGs | [Scripting](complete/js-scripting-json-scenes-and-tutorials.md), [export](complete/offline-rendering-and-export.md), [browser](browser-platform.md), [GPU compute](gpu-compute-backend.md) |

### Completed

| Plan | Status | Scope | Depends on |
| --- | --- | --- | --- |
| [Desktop studio and localization](complete/desktop-gui-and-i18n.md) | Completed | Desktop studio, commands, Inspector, localization and render thread | None |
| [Formula engine and fractal library](complete/formula-engine-and-fractal-library.md) | Completed | 32 built-in formulas, 7 planes, Julia Explorer, orbits and deep zoom | [Desktop studio](complete/desktop-gui-and-i18n.md) |
| [Coloring modes and palettes](complete/coloring-modes-and-palette-system.md) | Completed | Coloring modes, distance estimation, palettes and gradient editor | [Desktop studio](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md) |
| [Image filter pipeline](complete/image-filter-pipeline.md) | Completed | Rotation, antialiasing, dynamic resolution and image filters | [Desktop studio](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md), [coloring](complete/coloring-modes-and-palette-system.md) |
| [Navigation, autopilot and history](complete/navigation-autopilot-and-history.md) | Completed | Navigation, autopilot, history, bookmarks, overlays, position URLs and preferences | [Desktop studio](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md), [image filters](complete/image-filter-pipeline.md) |
| [Scripting, scenes and tutorials](complete/js-scripting-json-scenes-and-tutorials.md) | Completed | JavaScript, recording, JSON scenes, bundled examples and tutorials | [Desktop studio](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md), [coloring](complete/coloring-modes-and-palette-system.md), [image filters](complete/image-filter-pipeline.md), [navigation](complete/navigation-autopilot-and-history.md) |
| [Offline rendering and export](complete/offline-rendering-and-export.md) | Completed | Tiled still images, PNG metadata, resumable animation and video export. See its [format and precision limits](complete/offline-rendering-and-export.md#implementation-notes) | [Desktop studio](complete/desktop-gui-and-i18n.md), [image filters](complete/image-filter-pipeline.md), [navigation](complete/navigation-autopilot-and-history.md), [scripting](complete/js-scripting-json-scenes-and-tutorials.md) |
| [Code review remediation](complete/code-review-remediation.md) | Completed | First full review of the core and desktop crates | None |
| [Code review follow-up](complete/code-review-follow-up.md) | Completed | Second review, covering what the first missed or introduced | [Code review](complete/code-review-remediation.md) |
| [Performance tuning and optimization history](complete/performance-tuning.md) | Completed | Performance history since the Rust rewrite and the first tuning pass | [Code review](complete/code-review-remediation.md), [code review follow-up](complete/code-review-follow-up.md) |

## Dependency graph

Arrows show the main dependencies between feature plans. The index lists every prerequisite.

```mermaid
flowchart TD
    Core["Core engine"] --> Studio["Desktop studio"]
    Studio --> Formulas["Formulas"]
    Formulas --> Coloring["Coloring"]
    Coloring --> Filters["Filters"]
    Filters --> Navigation["Navigation"]
    Navigation --> Scripts["Scripts and scenes"]
    Scripts --> Export["Export"]
    Export --> Browser["Browser studio"]
    Export --> Format["JavaScript scenes"]
    Format --> Browser
    Format --> Canvas["Embeddable canvas"]
    Browser --> Canvas
    Scripts --> Compiler["Formula compiler"]
    Browser --> Mobile["Mobile"]
    Export --> Community["Community"]
    Filters --> Gpu["GPU compute"]
    Compiler --> Autodiff["Autodiff"]
    Gpu --> Autodiff
    Export --> Cinema["Cinema and timeline"]
    Navigation --> Dynamics["Dynamics and sound"]
    Browser --> Playground["WebGPU and PNGs"]
    Gpu --> Playground
```

## XaoS coverage audit

This maps upstream subsystems to the Rust implementation or the plan tracking remaining work. Individual plans describe differences from the original XaoS behavior.

| Upstream paths | Rust coverage |
| --- | --- |
| `src/engine/zoom.cpp`, `btrace.cpp`, `src/util/thread.cpp`, `timers.cpp` | [Zoom engine](../../crates/xaos-core/src/zoom), [boundary tracing](../../crates/xaos-core/src/btrace.rs), portable clock and native/serial executors |
| `src/ui/`, `src/ui-hlp/menu.cpp`, `src/util/xmenu.cpp`, `i18n/` | Desktop studio and localization from the [studio plan](complete/desktop-gui-and-i18n.md) |
| `src/engine/formulas.cpp`, `calculate.h`, `fractal.cpp`, `plane.cpp`, `julia.cpp`, `subwindow.cpp` | [Formula library](../formulas.md), planes and Julia Explorer |
| `src/util/palette.cpp`, `src/engine/docalc.h` | [Coloring and palettes](complete/coloring-modes-and-palette-system.md) |
| `src/engine/filter.cpp` and individual effects, `interlace.cpp` | [Filter pipeline](complete/image-filter-pipeline.md) and dynamic resolution |
| Indexed display paths including `itersmall.cpp`, `palettef.cpp`, `c256.h`, `hicolor.h` and `true24.h` | Retired in favor of cached samples and truecolor output |
| `src/ui-hlp/autopilot.cpp`, `ui_helper.cpp`, `wstack.cpp`, `messg.cpp` | [Session, navigation and overlays](complete/navigation-autopilot-and-history.md) |
| `src/ui-hlp/play.cpp`, `playtext.cpp`, `save.cpp`, `src/util/catalog.cpp`, `tutorial/`, `examples/`, `catalogs/` | [JSON scenes and JavaScript](../user-guide.md#scenes-and-scripting) with [offline asset conversion](../development.md#generated-files) |
| `src/ui-hlp/render.cpp`, `src/ui/image_qt.cpp` | [Offline rendering and export](../user-guide.md#offline-rendering-and-export) |
| `Dockerfile.wasm`, `tools/compile-xaos-web`, `tools/postprocess-web` | [Single-threaded browser build](../../crates/xaos-web/README.md) using Trunk |
| `src/sffe/`, `src/formeval/` | Planned [formula compiler](user-formula-compiler.md) |
| `src/ui-mobile/`, `server/` | Planned [mobile UI](mobile-touch-platform.md) and [optional community hub](community-hub.md) |
