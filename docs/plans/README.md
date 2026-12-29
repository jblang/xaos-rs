# Roadmap

Use this index to find the plan for a change. Each plan records the original design and its status. For shipped behavior, check the [user guide](../user-guide.md), [browser limitations](../../crates/xaos-web/README.md) and [architecture](../architecture.md) against the source and tests. References to upstream paths assume an optional local [XaoS](https://github.com/xaos-project/XaoS) checkout.

Keep state local to sessions and renderers. Preserve exact deep-zoom coordinates, cached samples, optional auxiliary buffers and parity between scalar and four-lane evaluation. Keep native core dependencies limited to the standard library. See the [architectural invariants](../architecture.md#workspace-boundaries-and-invariants) and [engineering rules](../development.md#engineering-rules) before extending the engine.

## Priorities

The maintainer chose the first three and their order. Everything after them is ranked by payoff divided by effort, each scored from 1 (small) to 5 (large). Large plans are split where their phases have different value. Scores are judgments from the plans, not measurements, so review them after the first three are done.

1. **User formula follow-ups:** the [user formula compiler](complete/user-formula-compiler.md) was merged on 2026-12-24. Its [follow-ups](complete/user-formula-follow-ups.md), including saved user formulas, are done and wait for the maintainer's checks in the window. Loose ends 16–19 hold what is left. Native code stays deferred because the interpreter is fast enough. The other two follow-up plans listed in the review can wait.
2. **Finish the browser platform:** complete its [remaining work](browser-platform.md#remaining-work), including the [polish](browser-platform.md#polish) the maintainer asked for and the browser items that used to be loose ends.
3. **Open Ultra Fractal and Fractint files:** settle the [open questions](formula-file-compatibility.md#open-questions), then follow the [formula file plan](formula-file-compatibility.md#implementation-phases).

| Rank | Work | Payoff | Effort | Ratio | Why |
| --- | --- | --- | --- | --- | --- |
| 4 | [Supply chain](supply-chain-and-dependencies.md#implementation-phases): supply chain phases 1, 3 and 4 | 3 | 1 | 3.0 | Reports problems in outside crates by itself. Dropping GTK and upgrading `egui` are done |
| 5 | [Minibrot finder](complex-dynamics-microscope-and-sonification.md#phased-implementation-roadmap): dynamics phase 1 | 4 | 2 | 2.0 | One click centers the nearest minibrot, which is tedious by hand. Reuses the orbit worker |
| 6 | [Other loose ends](loose-ends.md): 3–6, 13–15, 21–24, 27 and 32–36 | 2 | 1 | 2.0 | Formatting, CI, manual checks, untranslated messages, a tutorial addition, palette files and small differences from XaoS |
| 7 | [Touch and small screens](mobile-touch-platform.md#implementation-phases): mobile phases 1–3 | 5 | 3 | 1.7 | Makes the finished browser GUI usable on phones without an app store |
| 8 | [Zoom refinements](zoom-refinements.md#open-work): the open work | 3 | 2 | 1.5 | A preference for staying awake during zooms comes next. Six review findings and a decision about the wheel are left too |
| 9 | [Frame traces](performance-telemetry.md#implementation-phases): telemetry phases 1–2 | 3 | 2 | 1.5 | Shows why a picture came late. Helps with the jerky zooms on Linux and replaces temporary prints |
| 10 | [External rays](complex-dynamics-microscope-and-sonification.md#phased-implementation-roadmap): dynamics phase 2 | 3 | 2 | 1.5 | Strong teaching tool. Draws through the existing overlays |
| 11 | [Embeddable canvas](embeddable-canvas.md#implementation-phases): canvas phases 1–4 | 4 | 3 | 1.3 | Lets any web page show and control XaoS, up to a complete web interface |
| 12 | [Playground and richer PNGs](webgpu-playground-and-executable-pngs.md#phased-implementation-roadmap): playground phases 1, 2 and 4 | 4 | 3 | 1.3 | Embeds, a live script editor, and scripts and formulas inside PNGs. Scenes in PNGs already work on desktop |
| 13 | [Fast zoom videos](log-polar-cinema-and-timeline.md#phased-implementation-roadmap): cinema phases 1–2 | 4 | 3 | 1.3 | Reuses samples across frames, so long deep-zoom videos should render much faster |
| 14 | [GPU rendering](gpu-compute-backend.md#phased-implementation-roadmap-and-effort-estimates): GPU phases 1–2 | 4 | 4 | 1.0 | Helps high iteration counts and large images most. Ordinary CPU zooming is already fast |
| 15 | [Orbit sound and tutorials](complex-dynamics-microscope-and-sonification.md#phased-implementation-roadmap): dynamics phases 3–4 | 2 | 2 | 1.0 | Fun and educational, but few sessions would use it |
| 16 | [Metrics dashboard](performance-telemetry.md#implementation-phases): telemetry phases 3–4 | 1 | 1 | 1.0 | Mostly for fun. Prometheus and Grafana show the internals over a whole session. Needs telemetry phases 1–2 |
| 17 | [Timeline editor](log-polar-cinema-and-timeline.md#phased-implementation-roadmap): cinema phases 3–4 | 3 | 4 | 0.8 | Editing scripts from a timeline without losing hand-written code is the hard part |
| 18 | [Browser GPU rendering](webgpu-playground-and-executable-pngs.md#phased-implementation-roadmap): playground phase 3 | 3 | 4 | 0.8 | Needs GPU phases 1–2 |
| 19 | [Native Android app](mobile-touch-platform.md#implementation-phases): mobile phase 4 | 2 | 3 | 0.7 | The browser version covers most of the need after phases 1–3 |
| 20 | [Full GPU coverage](gpu-compute-backend.md#phased-implementation-roadmap-and-effort-estimates): GPU phases 3–4 | 3 | 5 | 0.6 | Every formula, coloring mode and filter has to be written again and kept matching the CPU |
| 21 | [Compiled deep zoom](autodiff-perturbation-compiler.md#phased-implementation-roadmap): autodiff phase 4 | 2 | 4 | 0.5 | Only speeds up autodiff phases 1–3. Needs the GPU backend for shaders |
| 22 | [Community hub](community-hub.md) | 2 | 4 | 0.5 | Needs a hosted service with accounts. Links and PNGs already allow sharing without one |

Ties go to the higher payoff. [Speed on x86-64](x86-64-performance.md) gets its rank after its first two steps, which measure what it can gain.

## Plan index

Unfinished plans live in this directory. Finished ones move to `complete/` and stay as records of the design and its results. The rows are in dependency order. See [priorities](#priorities) for what comes next.

### Active and planned

| Plan | Status | Scope | Depends on |
| --- | --- | --- | --- |
| [Loose ends](loose-ends.md) | Open | Small fixes that belong to no feature plan | None |
| [UI refinements](ui-refinements.md) | Planned | Number keys for formulas, resetting a formula, one place for settings, and menus that follow each platform and bring back items of XaoS | None |
| [CI and releases](ci-and-releases.md) | Planned | Programs to download for macOS, Windows and Linux, built by CI for merges and tags | None |
| [Documentation site](documentation-site.md) | Planned | The documents as a website, probably with mdBook, opened from the Help menu, a review of the diagrams, and an overview and guides for contributors | None |
| [Translations](translations.md) | Planned | Text that is still English, checks by people who speak the languages, right-to-left text, and a tool and format for translators | None |
| [Supply chain and dependencies](supply-chain-and-dependencies.md) | Partially completed | Automatic checks for problems in outside crates, dependencies to drop, the `egui` upgrade and a routine for updates | None |
| [Development tasks in Rust](cargo-xtask.md) | Planned | Replace the Python task runner with `cargo xtask`, and setup scripts for each platform | None |
| [Mathematics review](mathematics-review.md) | Planned | Questions about the mathematics in the algorithm guide, for a mathematician to review without reading code | None |
| [Zoom refinements](zoom-refinements.md) | Partially completed | Whether zooming responds at once, what gets sharp first and whether the picture is completed. Waits for a preference, the rest of the check on Windows and the fixes from its review | None |
| [Browser platform](browser-platform.md) | Open | Shared browser GUI, WebGL2 display and cooperative rendering. [Polish, saving, scripting, publishing and workers remain](browser-platform.md#remaining-work) | [Desktop GUI](complete/desktop-gui-and-i18n.md), [navigation](complete/navigation-autopilot-and-history.md), [scripting](complete/js-scripting-json-scenes-and-tutorials.md), [export](complete/offline-rendering-and-export.md) |
| [Embeddable canvas](embeddable-canvas.md) | Partially completed | A JavaScript package for web pages and custom interfaces. The headless library and command line program it builds on are done | [JavaScript scene format](complete/javascript-scene-format.md), [browser](browser-platform.md) |
| [Formula refinements](formula-refinements.md) | Partially completed | Review findings in the formula kernels, deep-zoom orbits and formula compiler: skip tables, missing tests and stale comments, and ideas from the code reduction | [Merge fixes](complete/user-formula-compiler.md#review-before-merging) |
| [Speed on x86-64](x86-64-performance.md) | Planned | Measure on Intel and AMD processors for the first time, then use AVX2 where the processor has it | None |
| [Performance telemetry](performance-telemetry.md) | Planned | A trace of each frame to explain late pictures, and Prometheus metrics with a Grafana dashboard | None |
| [Confidence in deep zoom for user formulas](user-formula-deep-zoom-confidence.md) | Planned | Cheaper tests, derivations for error bounds, wider automatic checks and a comparison of the two deep-zoom engines | [Merge fixes](complete/user-formula-compiler.md#review-before-merging) |
| [Formula file compatibility](formula-file-compatibility.md) | Planned | Ultra Fractal and Fractint formula files, parameters and coloring | [Formula compiler](complete/user-formula-compiler.md), [browser](browser-platform.md), [coloring](complete/coloring-modes-and-palette-system.md) |
| [Mobile and touch platform](mobile-touch-platform.md) | Planned | Mobile platforms, touch gestures and responsive controls | [Desktop GUI](complete/desktop-gui-and-i18n.md), [navigation](complete/navigation-autopilot-and-history.md), [browser](browser-platform.md) |
| [Community hub and classroom sharing](community-hub.md) | Planned | Optional community gallery, classroom sharing and LAN discovery | [Desktop GUI](complete/desktop-gui-and-i18n.md), [scripting](complete/js-scripting-json-scenes-and-tutorials.md), [export](complete/offline-rendering-and-export.md) |
| [GPU compute backend](gpu-compute-backend.md) | Planned | CPU/GPU scheduling and deep-zoom compute | [Desktop GUI](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md), [coloring](complete/coloring-modes-and-palette-system.md), [image filters](complete/image-filter-pipeline.md) |
| [Autodiff perturbation compiler](autodiff-perturbation-compiler.md) | Planned | Autodiff, perturbation and shader generation for user formulas | [Formula engine](complete/formula-engine-and-fractal-library.md), [formula compiler](complete/user-formula-compiler.md), [GPU compute](gpu-compute-backend.md) |
| [Perturbation for more formulas](perturbation-for-more-formulas.md) | Planned | Why 24 built-in formulas stop at the depth of `f64`, which of them could zoom deeper and in what order to try | [Formula engine](complete/formula-engine-and-fractal-library.md), [formula compiler](complete/user-formula-compiler.md) |
| [Log-polar cinema and keyframe timeline](log-polar-cinema-and-timeline.md) | Planned | Log-polar cinema export and timeline editor | [Coloring](complete/coloring-modes-and-palette-system.md), [image filters](complete/image-filter-pipeline.md), [scripting](complete/js-scripting-json-scenes-and-tutorials.md), [export](complete/offline-rendering-and-export.md) |
| [Complex dynamics microscope and sonification](complex-dynamics-microscope-and-sonification.md) | Planned | Complex dynamics tools, external rays and sonification | [Formula engine](complete/formula-engine-and-fractal-library.md), [navigation](complete/navigation-autopilot-and-history.md) |
| [WebGPU playground and executable PNGs](webgpu-playground-and-executable-pngs.md) | Planned | WebGPU playground, embeddable explorer and executable PNGs | [Scripting](complete/js-scripting-json-scenes-and-tutorials.md), [export](complete/offline-rendering-and-export.md), [browser](browser-platform.md), [GPU compute](gpu-compute-backend.md) |

### Completed

| Plan | Status | Scope | Depends on |
| --- | --- | --- | --- |
| [Desktop GUI and localization](complete/desktop-gui-and-i18n.md) | Completed | Desktop GUI, commands, Inspector, localization and render thread | None |
| [Formula engine and fractal library](complete/formula-engine-and-fractal-library.md) | Completed | 32 built-in formulas, 7 planes, Julia Explorer, orbits and deep zoom | [Desktop GUI](complete/desktop-gui-and-i18n.md) |
| [Coloring modes and palettes](complete/coloring-modes-and-palette-system.md) | Completed | Coloring modes, distance estimation, palettes and gradient editor | [Desktop GUI](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md) |
| [Image filter pipeline](complete/image-filter-pipeline.md) | Completed | Rotation, antialiasing, dynamic resolution and image filters | [Desktop GUI](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md), [coloring](complete/coloring-modes-and-palette-system.md) |
| [Navigation, autopilot and history](complete/navigation-autopilot-and-history.md) | Completed | Navigation, autopilot, history, bookmarks, overlays, position URLs and preferences | [Desktop GUI](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md), [image filters](complete/image-filter-pipeline.md) |
| [Scripting, scenes and tutorials](complete/js-scripting-json-scenes-and-tutorials.md) | Completed | JavaScript, recording, JSON scenes, bundled examples and tutorials | [Desktop GUI](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md), [coloring](complete/coloring-modes-and-palette-system.md), [image filters](complete/image-filter-pipeline.md), [navigation](complete/navigation-autopilot-and-history.md) |
| [Offline rendering and export](complete/offline-rendering-and-export.md) | Completed | Tiled still images, PNG metadata, resumable animation and video export. See its [format and precision limits](complete/offline-rendering-and-export.md#implementation-notes) | [Desktop GUI](complete/desktop-gui-and-i18n.md), [image filters](complete/image-filter-pipeline.md), [navigation](complete/navigation-autopilot-and-history.md), [scripting](complete/js-scripting-json-scenes-and-tutorials.md) |
| [Code review remediation](complete/code-review-remediation.md) | Completed | First full review of the core and desktop crates | None |
| [Code review follow-up](complete/code-review-follow-up.md) | Completed | Second review, covering what the first missed or introduced | [Code review](complete/code-review-remediation.md) |
| [Repository review and next steps](complete/repository-review-and-next-steps.md) | Completed | Review of the whole repository on 2026-12-23 and the order of work chosen then. Open findings moved to the [loose ends](loose-ends.md) | None |
| [Performance tuning and optimization history](complete/performance-tuning.md) | Completed | Performance history since the Rust rewrite and the first tuning pass | [Code review](complete/code-review-remediation.md), [code review follow-up](complete/code-review-follow-up.md) |
| [Perturbation and HiDPI performance](complete/perturbation-and-hidpi-performance.md) | Completed | Faster deep zooms on high-resolution displays. Open work moved to the [zoom refinements](zoom-refinements.md) | [Performance tuning](complete/performance-tuning.md) |
| [JavaScript scene format](complete/javascript-scene-format.md) | Completed | One scene dictionary for JSON positions and JavaScript animations, a cleaner script API, and XaoS file import | [Scripting](complete/js-scripting-json-scenes-and-tutorials.md), [export](complete/offline-rendering-and-export.md) |
| [User formula compiler](complete/user-formula-compiler.md) | Completed | XaoS user formulas, a faster interpreter and deep zoom. Native code is deferred | [Desktop GUI](complete/desktop-gui-and-i18n.md), [formula engine](complete/formula-engine-and-fractal-library.md), [coloring](complete/coloring-modes-and-palette-system.md), [scripting](complete/js-scripting-json-scenes-and-tutorials.md) |
| [User formula follow-ups](complete/user-formula-follow-ups.md) | Completed | Review findings in imported files, links, error messages, thumbnails and the formula editor, and saved user formulas. Four items moved to the [loose ends](loose-ends.md) | [Merge fixes](complete/user-formula-compiler.md#review-before-merging) |
| [Code reduction in the core crate](complete/core-code-reduction.md) | Completed | Dead and repeated code in `xaos-core`, about 7,900 lines, and new places for the files of `fractal/`. The rest moved to the [formula refinements](formula-refinements.md) and the [loose ends](loose-ends.md) | None |

## Dependency graph

Arrows show the main dependencies between feature plans. The index lists every prerequisite.

```mermaid
flowchart TD
    Core["Core engine"] --> GUI["Desktop GUI"]
    GUI --> Formulas["Formulas"]
    Formulas --> Coloring["Coloring"]
    Coloring --> Filters["Filters"]
    Filters --> Navigation["Navigation"]
    Navigation --> Scripts["Scripts and scenes"]
    Scripts --> Export["Export"]
    Export --> Browser["Browser GUI"]
    Export --> Format["JavaScript scenes"]
    Format --> Browser
    Format --> Canvas["Embeddable canvas"]
    Browser --> Canvas
    Scripts --> Compiler["Formula compiler"]
    Compiler --> Files["Formula files"]
    Browser --> Files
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
| `src/ui/`, `src/ui-hlp/menu.cpp`, `src/util/xmenu.cpp`, `i18n/` | Desktop GUI and localization from the [GUI plan](complete/desktop-gui-and-i18n.md) |
| `src/engine/formulas.cpp`, `calculate.h`, `fractal.cpp`, `plane.cpp`, `julia.cpp`, `subwindow.cpp` | [Formula library](../formulas.md), planes and Julia Explorer |
| `src/util/palette.cpp`, `src/engine/docalc.h` | [Coloring and palettes](complete/coloring-modes-and-palette-system.md) |
| `src/engine/filter.cpp` and individual effects, `interlace.cpp` | [Filter pipeline](complete/image-filter-pipeline.md) and dynamic resolution |
| Indexed display paths including `itersmall.cpp`, `palettef.cpp`, `c256.h`, `hicolor.h` and `true24.h` | Retired in favor of cached samples and truecolor output |
| `src/ui-hlp/autopilot.cpp`, `ui_helper.cpp`, `wstack.cpp`, `messg.cpp` | [Session, navigation and overlays](complete/navigation-autopilot-and-history.md) |
| `src/ui-hlp/play.cpp`, `playtext.cpp`, `save.cpp`, `src/util/catalog.cpp`, `tutorial/`, `examples/`, `catalogs/` | [JSON scenes and JavaScript](../user-guide.md#positions-and-scripting) with [offline asset conversion](../development.md#generated-files) |
| `src/ui-hlp/render.cpp`, `src/ui/image_qt.cpp` | [Offline rendering and export](../user-guide.md#offline-rendering-and-export) |
| `Dockerfile.wasm`, `tools/compile-xaos-web`, `tools/postprocess-web` | [Single-threaded browser build](../../crates/xaos-web/README.md) using Trunk |
| `src/sffe/`, `src/formeval/` | [User formula compiler](complete/user-formula-compiler.md) and [formula language](../formulas.md#user-formulas) |
| `src/ui-mobile/`, `server/` | Planned [mobile UI](mobile-touch-platform.md) and [optional community hub](community-hub.md) |
