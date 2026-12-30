# Development guide

How to change `xaos-rs` safely: the rules the code depends on, worked examples for common changes, and the checks to run. It is for human and AI contributors. For how the system works, read the [architecture guide](architecture.md). AI agents should also follow the [agent workflow guide](agent-workflows.md).

## Contents

- [Engineering rules](#engineering-rules)
- [Common development tasks](#common-development-tasks)
- [Choose checks](#choose-checks)
- [Performance comparisons](#performance-comparisons)
- [Generated files](#generated-files)
- [Credit](#credit)
- [Documentation](#documentation)

## Engineering rules

Each rule exists because breaking it caused, or would cause, a bug that the compiler can't catch.

### Complexity must earn its place

The engine exists to zoom deeper, faster and with more formulas. Complexity that serves one of those three is probably worth having. Complexity that serves none of them needs a stronger case: try the obvious way first, and keep the complex one only if the obvious way was observed to fall short.

Either way, complexity must be contained and understandable:

- **Contained:** keep a mechanism in one module behind a small interface, so the code around it can be read without knowing how it works. The [worker pool](../crates/xaos-core/src/zoom/worker_pool.rs) is the model: callers see a parallel loop and never touch its `unsafe` code.
- **Shared:** logic that the GUI, scripts and any later interface all need lives once, below all of them. A new way to drive the engine reuses that code and doesn't get a copy.
- **Understandable:** say at the top of the module what the obvious way is, which goal the mechanism serves and what it costs. A reader new to Rust and to the algorithm should learn why it exists before reading how it works.
- **Recorded:** when an alternative was tried, keep the measurement or failing case in the plan for the work.

Existing mechanisms are checked against this in the [complexity register](complexity-register.md). Removing a mechanism that can't show its worth is a valid result.

### Session state reaches several places

`SessionState` is copied, compared, saved and replayed by separate hand-written code. A new field compiles without any of it, then disappears on save or undo. Decide what each destination should do:

| Destination | Code | What it carries |
| --- | --- | --- |
| Undo and redo | `SessionState::same_snapshot` in [session.rs](../crates/xaos-core/src/nav/session.rs) | A field missing here changes without creating an undo step. Explorer and orbit-inspector toggles are left out deliberately. |
| Scenes and exported PNGs | `to_json` and `from_json` in [scene/mod.rs](../crates/xaos-core/src/scene/mod.rs) | Everything that affects the image. Keep missing keys valid so older scenes load. |
| Position URLs and bookmarks | [position_url.rs](../crates/xaos-core/src/nav/position_url.rs) | A shorter subset. It omits solid guessing, iteration bounds, filter seeds and 3D lighting. |
| Preferences | `UserConfig` in [config.rs](../crates/xaos-core/src/nav/config.rs) | Navigation and interface choices, which are never part of a scene. |
| Recording and scripts | [recorder.rs](../crates/xaos-core/src/scripting/recorder.rs), [host.rs](../crates/xaos-core/src/scripting/host.rs) and [xaos-headless](../crates/xaos-headless/src/scripting/boa.rs) | Changes that a recorded script must reproduce. |
| Rendering | `RenderRequest`, `SessionDirtyFlags` and the [export renderer](../crates/xaos-headless/src/export/tiled.rs) | Set the narrowest dirty flag. Export has its own evaluation path and doesn't use `ZoomEngine`. |

A field that changes the mapping between screen and complex plane, such as rotation, also affects overlays, autopilot, pointer tools and reference-orbit selection. Convert coordinates through `CoordMapping`.

### Numbers from outside are untrusted

- `f64::clamp` returns `NaN` for a `NaN` input. Check `is_finite()` where scripts, scenes, URLs, filter settings and viewports enter the core.
- Set the precision of `center_x` and `center_y` independently. One coordinate can need more limbs than the other.
- Keep coordinates as `BigFixed` or decimal strings. Converting a deep center to `f64` loses the location.

### Scalar and four-lane evaluation must agree

- Every formula has scalar, four-lane and auxiliary versions. They must return the same iteration counts.
- In lane loops, write escape tests as `!(r2 < bailout)` so `NaN` counts as escaped. Use a `NaN`-propagating maximum when combining lanes.
- Perturbation hands points from four lanes to two and to one. Carry the loop state along, including `hit_exhausted`.
- Don't relax `PERTURBATION_PIXEL_STEP_THRESHOLD` or the BLA validity radii for speed. Read the [rejected approximations](plans/complete/perturbation-and-hidpi-performance.md#evaluated-and-intentionally-rejected-approximations) first.
- Coloring that needs orbit data must opt in to `SampleAux`. Default coloring must not allocate it.

### Unsafe code and threads

- In `xaos-core`, `unsafe` belongs only in [worker_pool.rs](../crates/xaos-core/src/zoom/worker_pool.rs), after bounds are checked. The one exception in the GUI is the macOS icon call in [platform.rs](../crates/xaos-gui/src/gui/platform.rs).
- Pool changes must preserve the epoch and null-task checks that stop a late-starting worker from running a finished job.
- Cancelling a render must not publish a partly filled buffer as a finished frame, and must not leave a script waiting forever in `xaos.waitComplete()`.
- In the browser, a reset can span several animation frames. Keep the previous complete image visible until the new one is ready.

### Scripting bridge

- Keep windows, dialogs and the clipboard out of `xaos-headless`, and `clap` out of the GUI. `./dev check` verifies both. Only `main.rs` of `xaos-headless` reads command line options. The GUI uses `ScriptRuntime` without knowing which engine runs scripts.
- Release every `RefCell` borrow from `with_bridge` before calling a JavaScript function or resolving a promise. The callback can re-enter the bridge and panic.
- After `run_jobs()`, check the script's top-level promise for rejection. Boa returns `Ok(())` for an unhandled rejection.
- Take time from `VirtualClock`, never the wall clock. Seeking and export replay scripts from zero.

### Interface text and shortcuts

- Every message key must exist in all 29 locales. The tests also reject the prefixes `cat-` and `xaos-ui-`.
- Write placeables as `{ $name }` and pass values with `Localizer::text_args`.
- Fluent trims leading spaces, so add the space before a unit suffix in Rust.
- A command must not fire while someone types in a text field. This includes Shift with a letter.

### Portability

- Native `xaos-core` has no dependencies. Use its clock and pool APIs instead of `std::time` or threads, so the browser build keeps working.
- Don't name files `aux`, `con`, `nul`, `prn`, `com1` to `com9` or `lpt1` to `lpt9`, with any extension. Git can't check them out on Windows.

## Common development tasks

Start with a similar feature and follow it through the [module map](architecture.md#module-map). Use the focused tests while editing, then run the [checks for the affected areas](#choose-checks).

### Add a built-in formula

1. Trace `Mandel3` in [the registry](../crates/xaos-core/src/fractal/builtin.rs) and [kernels](../crates/xaos-core/src/fractal/kernels). Add the ID to `FormulaId::ALL` beside the others of its category, which the number keys step through, and choose a stable short name, which saved scenes depend on. Implement scalar, four-lane and auxiliary evaluation.
2. Check symmetry, orbit tracing, Julia behavior and thumbnail rendering. Enable perturbation only with matching reference, delta and BLA support.
3. Extend [fractal tests](../crates/xaos-core/src/fractal/tests) with independent reference points. Run `./dev test fractal::tests`, then open the formula in the gallery and round-trip a saved scene.
4. Add its equation and capability row to the [formula reference](formulas.md), and update the formula count wherever it appears.

### Add a setting that affects the image

1. Trace `use_periodicity` from `CalculationSettings` in [session.rs](../crates/xaos-core/src/nav/session.rs). Add the field, its default, and a `SessionController` setter that validates input and sets the dirty flags.
2. Work through the [destination table](#session-state-reaches-several-places). For a scene, omit or default the key so existing files still load.
3. Add the control to the matching [Inspector section](../crates/xaos-gui/src/gui/inspector) and its [text](#add-interface-text-or-a-locale).
4. Test the scene and URL round trips, undo, and loading a scene without the new key.

### Add a filter

1. Trace `Emboss` through [filters/mod.rs](../crates/xaos-core/src/filters/mod.rs). Decide whether it reads fractal samples (`apply_samples`) or finished pixels (the arms of `apply_image_stage`). Add its `FilterId`, configuration and place in the pipeline order.
2. Store it in scenes and URLs, and add the controls in the `Filters` tab, command and script name.
3. Add it to [tiled.rs](../crates/xaos-headless/src/export/tiled.rs) separately, because export applies filters to tiles itself. A filter that reads neighbors needs enough halo. One that depends on position needs absolute coordinates. One that spans rows or columns needs its own strip layout.
4. Run `./dev test filters` and the export tests. Extend the tests that compare different tile sizes.

### Add a command and shortcut

1. Trace `ToggleGrid` through [commands.rs](../crates/xaos-gui/src/commands.rs). Add a `Command`, register its ID, label key and shortcut in `for_platform`, and add it to `all_builtin`. The browser has every command that `register_available` doesn't exclude. If a script should block it, add it to `is_blocked_by_script`.
2. To show it in a menu, add its ID to `menus` in [menu_layout.rs](../crates/xaos-gui/src/menu_layout.rs), for each platform that differs. A switch also needs its state in `item_state`, or it gets no checkmark.
3. Dispatch session changes through `SessionController`. Handle UI-only work via `UiEffect` in [app.rs](../crates/xaos-gui/src/gui/app.rs).
4. Avoid plain Cmd/Ctrl+C, X and V, which egui turns into clipboard events before the GUI sees a key press. With Shift they arrive as keys, but `pressed_keys` ignores C and V while a text field has the focus.
5. Run `./dev test commands::tests`, `./dev test menu_layout` and `./dev test i18n`. Verify menu, palette and shortcut behavior, including while typing. Update the [controls](user-guide.md#interactive-controls).

### Add interface text or a locale

For new text, add the key to every [`main.ftl`](../crates/xaos-headless/locales) and look it up with an English fallback, such as `text_or("export-cancel", "Cancel export")`.

Tutorials contain English captions. Each other language translates them in `locales/<code>/tutorials.json`, where the English text is the key. When you change a caption, change the key in all 28 files. A test reports missing and unused captions.

For a new locale:

1. In [i18n/mod.rs](../crates/xaos-headless/src/i18n/mod.rs), add it to `SUPPORTED_LOCALES`, `ftl_source_for`, `captions_source_for` and `normalize_locale`. Match regional and script variants, such as `zh-Hant`, before the plain language.
2. Translate every key. Add a system font in `install_fallback_fonts` if the script needs one, and check right-to-left layout where it applies.
3. Add the language to every [tutorial subtitle](#tutorial-subtitles).
4. Run `./dev test i18n` and `./dev test bundled_assets`. Switch languages in the running app. On macOS, `MenuBarController::rebuild` must refresh the native menu.

### Tutorial subtitles

Tutorials contain English captions. Each other language has a `locales/<code>/tutorials.json` that maps the exact English text to its translation, so update all of them when a caption changes. The renderer doesn't wrap lines, so keep explicit `\n` breaks. Aim for 35–45 characters per line, or 16–24 for Chinese, Japanese and Korean. A test plays every tutorial and checks that each caption has all translations and that none are unused. It can't check fit, so view changed captions in the app.

### Add or change a tutorial

Tutorials are ordinary scripts in [assets/tutorials](../crates/xaos-headless/assets/tutorials). Add a new one to the menu in [tutorials.rs](../crates/xaos-headless/src/tutorials.rs). Its folder and file are named after the menu group and title, which a test checks. The ids in the menu connect it to its command and the translations of its title, so keep them when you rename a tutorial. Start each with `xaos.reset()`, since `playTutorial` can run it after another. Put a part that several tutorials play in `shared/`.

### Extend the JavaScript API

1. For a new setting, add it to the [scene dictionary](../crates/xaos-core/src/scene/dictionary.rs) and the [scene declarations](../types/scene.d.ts). `setScene`, the setter for that section, saved positions and [recordings](../crates/xaos-core/src/scripting/recorder.rs) then support it. For a new action, follow `morphView` from its registration in [api.rs](../crates/xaos-headless/src/scripting/boa/api.rs) to the [clock](../crates/xaos-core/src/scripting/clock.rs), or `hideFractal` through `HostOp` in [boa.rs](../crates/xaos-headless/src/scripting/boa.rs).
2. Update [the declarations](../types/xaos.d.ts) and [scripting examples](user-guide.md#positions-and-scripting). For asynchronous actions, check virtual time, seeking and offline replay. The console rejects calls that wait.
3. Run `./dev cargo test -p xaos-headless`, `./dev test scripting` and `./dev smoke`. Try the call with `./dev cli eval` for synchronous expressions or `./dev run --script tour.js` for a saved script. Check that the GUI still builds without scripting.

### Change export output

Read the [export architecture](architecture.md#offline-rendering-and-export) and [export tests](../crates/xaos-headless/tests/export.rs), then check what your change touches:

- **Timing:** Test 1, 5, 30 and 60 fps. Use the full virtual frame duration, not the clamps meant for interactive frames. `xaos.waitComplete()` must wait for motion blur to settle.
- **Resume:** Compare resumed frames byte for byte with an uninterrupted run, including effects switched off and views changed before the checkpoint. Replayed frames may not refresh the pixel buffer, so track which scene the cached pixels show separately from the script's state.
- **Precision:** Choose it from the spacing between output subsamples, using the core renderer's threshold. Evaluating a small tile of a large poster tests this cheaply.
- **Overlays:** Match the GUI's caption size, padding and panels. Hiding notifications must keep subtitles. Compare full-frame and banded output byte for byte, with text and panels crossing band edges.
- **Old checkpoints:** Increase the renderer revision in `export_animation` when pixels or timing change, so a resumed sequence can't mix versions. Tell users that existing checkpoints need a fresh render.

### Investigate a partial redraw

1. Reproduce it with a fixed scene, viewport size and input sequence. Trace the request from `XaosApp::maybe_submit_render` through [shared rendering](../crates/xaos-gui/src/gui/render_thread.rs) and the [native](../crates/xaos-gui/src/gui/render_native.rs) or [browser](../crates/xaos-gui/src/gui/render_browser.rs) worker.
2. For a browser reset spanning several frames, assert that [cooperative rendering](../crates/xaos-core/src/zoom/cooperative.rs) keeps the last complete image until the replacement is ready. Cover queued motion, interruption and resize.
3. Run `./dev test render_worker`, `./dev test slow_browser` and `./dev test cooperative`. Use the [interactive checks](agent-workflows.md#interactive-regression-checks) to compare desktop and browser behavior.

## Choose checks

Run `./dev` to list tasks. While editing, use `./dev test FILTER` and confirm that the filter matched some tests.

| Changed area | Run |
| --- | --- |
| Any Rust | `./dev check` and `./dev lint`. Check touched files with `rustup run stable rustfmt --edition 2021 --config skip_children=true --check path/to/file.rs`. Much of the code predates rustfmt, so don't format whole modules. |
| Math, zoom, filters or scheduling | Also `./dev test --release` and `./dev bench`, or `./dev bench full` for extended workloads. |
| Shared GUI or browser | Also `./dev test slow_browser`, `./dev test cooperative`, `./dev web-check`, `./dev web-build` and the [interactive checks](agent-workflows.md#interactive-regression-checks). |
| Export | Also `./dev cargo test --locked -p xaos-headless --test export` and `./dev smoke`. |
| Assets, scripting or translations | Also `./dev test bundled_assets`, `./dev test scripting` and `./dev test i18n`. |
| Docs or plans | `./dev docs`, plus the [manual checks](#documentation). |

What the main tasks cover:

- `check` runs the docs check, builds each supported feature combination, confirms that native core has no dependencies and that `xaos-headless` contains no window or interface toolkit, and runs the workspace and export tests, including the optional image formats.
- `lint` runs strict Clippy on the workspace and the optional formats. `web-check` does the same for WASM and for the GUI built with only the `gui` feature, and confirms that the browser build leaves out Boa.
- `smoke` uses a release build of `xaos-cli` in a temporary folder to evaluate JavaScript, round-trip a PNG scene and restore a missing animation frame.

Both `check` and `lint` should pass. Benchmarks are ignored on purpose. One times zooming. Run that one with `./dev test --release benchmark_800x600 -- --ignored --nocapture`. Another compares four-lane with single-point speed for each formula: `./dev cargo test --release -p xaos-core --lib four_lane_speed -- --ignored --nocapture`.

Unit tests sit next to the code they cover. The largest suites are [fractal/tests](../crates/xaos-core/src/fractal/tests), for lane parity, `BigFixed` references and BLA, and [zoom/tests.rs](../crates/xaos-core/src/zoom/tests.rs), for sample reuse and scheduling. Export has [integration tests](../crates/xaos-headless/tests/export.rs). Prefer fixed inputs and ready-made results over sleeps.

[CI](../.github/workflows/ci.yml) runs `check` and `lint` on Linux, macOS and Windows, and `smoke`, `web-check` and `web-build` on Linux, for pull requests and pushes to `main`. It calls the same `./dev` tasks, so change a check in `dev`, not in the workflow. Actions are pinned by commit.

### Check that the tests notice mistakes

Passing tests show little if they would also pass on wrong code. Where correctness matters, check the tests too:

- **Break the code by hand:** change one line so that it is wrong and run the tests that should cover it. If none fails, add one. The [learning plan](learning-plan.md) has an example in most lessons.
- **Break it with a tool:** `cargo-mutants` makes such changes automatically and lists those that no test caught. It hasn't been run here yet.
- **Miri:** an interpreter that [detects undefined behavior](https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html#using-miri-to-check-unsafe-code), for the worker pool's `unsafe` code. It needs a nightly toolchain and hasn't been run here yet.
- **Compare two paths:** where two ways of calculating must agree, run both on the same input.
- **Independent review:** ask an agent that didn't write the code, and give it the code without the author's explanation.

Agree on installing `cargo-mutants` or a nightly toolchain with the maintainer first.

## Performance comparisons

Run the same release workloads on the same idle machine before and after a change. `./dev bench` and `./dev bench full` discard a warm-up run, print three reports and give the median of each row's first figure. Save the raw reports under `target/` for the secondary figures. Lower is better for ms/frame and higher is better for throughput.

| Workload | In |
| --- | --- |
| RGBA8 packing and a `memcpy` baseline | Both |
| Four-lane `f64` Mandelbrot throughput | Both |
| Perturbation and BLA at `1e-40` | Both |
| Continuous zoom, with reuse and solid-guess percentages | Both |
| 4K zoom and 4K packing | `full` |
| Perturbation at `1e-180`, and Burning Ship perturbation | `full` |
| Auxiliary data with distance estimation, and the filter stack | `full` |
| `BigFixed` orbit throughput at `1e-220` | `full` |

The standard workloads render at 800×600. Reading the results:

- **`solid 0.0%` is normal** in shallow zooms. Below 5 ms per frame the engine calculates exact pixels instead of guessing.
- **`1e-40` flatters perturbation**, because BLA skips most steps there. Also measure a moderate depth near `1e-13`, where single steps dominate.
- **800×600 hides memory-bandwidth problems.** For changes to copying, coloring or packing, measure 4K with both `Iter` coloring at phase 0 and `Smooth`, which use different paths.
- **For hot lane loops**, inspect the assembly for vector instructions and stack spills. Confirm that iteration counts still match the scalar or `BigFixed` reference.
- **Without `./dev`**, run `xaos-cli speedtest` or `xaos-cli speedtest --full`.

`./dev bench zoom` measures how a zoom feels instead of frame times. It drives the GUI's render worker at 2560×1600 pixels, zooms into a deep view and reports the longest wait for a new picture, the time until the picture is sharp, the size of unfinished blocks, and how evenly held zooms run. It runs once, for about a minute. Compare waits of tens of milliseconds only roughly.

`./dev bench clock` shows whether the pauses between the frames of a zoom make the processor lower its clock. For about 45 seconds, it runs the same zoom with a render thread that sleeps in the pauses and with one that stays awake. If the clock is clearly higher and the frames are faster when it stays awake, the system benefits from [staying awake](architecture.md#frame-pacing). The clock is an estimate for the render thread's core. The drop comes and goes, so run it at least twice, after a minute of rest and with nothing else running. On a laptop, try it both plugged in and on battery.

Investigate slower or noisy rows together with image parity, allocations and CPU load. The [first](plans/complete/performance-tuning.md) and [second](plans/complete/perturbation-and-hidpi-performance.md) tuning reports hold earlier baselines and decisions.

### Noise that looks like a regression

These have each looked like a slowdown of 4–40% and turned out to be noise or code layout. Rule them out before changing code to win the time back.

- **The four-lane throughput row times one short loop once per run.** On an M3 the first run after a build or an idle spell is often 1,300–1,500 Miter/s and later ones about 2,200, for the same code. `./dev bench` can land three slow runs in a row for one version and three fast ones for the other. Run the binary five or more times per build and compare the steady runs, not the first.
- **Code layout moves time around.** Adding a branch that never runs to `MandelbrotEvaluator::evaluate` made one scratch frame timing 4% slower, while a direct loop over the same evaluator showed no change. Moving the code into a separate function or marking it `#[cold]` didn't change that, and the speedtest's continuous zoom, run six times per build in three alternating rounds, showed no difference (0.58–0.64 ms per frame for both). Treat a shift under about 5% that appears with code that doesn't run as layout, unless a second, independent measurement agrees.
- **Throttling and other load.** Sustained runs heat the machine, and low-power mode or a second benchmark running at the same time slows everything. Never run two timings at once. Alternate old and new builds (old, new, old, new) rather than running all of one first, and take the best or the median of several runs.
- **Build the comparison to isolate the change.** Copy the old and new versions of one file into the same scratch checkout and swap them, so that nothing else differs. Record the commands and every figure, including the ones that showed nothing.

## Generated files

- **Icon:** `./dev icon "path/to/saved.xaos"` renders both sizes, then replaces the bundled scene and PNGs. `./dev icon` alone regenerates them from the bundled scene. Check the 1024×1024 square and the padded transparent version, then rebuild the desktop binary.
- **Examples:** the positions in `assets/examples/` are ordinary files now. They match what the [importer](../crates/xaos-core/src/xaos_files/mod.rs) makes of XaoS's `.xpf` files. To add one, run `./dev cli convert FILE.xpf -o FILE.xaos`, add a `meta` title and author, and list it in `bundled_assets.rs`.
- **Locales:** Never run `python3 tools/import_xaos_i18n.py` against the live `locales/` folder. It cuts `en-US/main.ftl` down to an old subset and restores keys that the tests reject. Import into a disposable folder and merge by hand.
- **Icon font:** `crates/xaos-gui/assets/fonts/MaterialSymbols-subset.ttf` has only the icons listed in [icons.rs](../crates/xaos-gui/src/gui/icons.rs). To add one, find its code in the `.codepoints` file [beside Google's font](https://github.com/google/material-design-icons/tree/master/variablefont), add it to `icons.rs`, and run `python3 tools/subset_icons.py` with the path of `MaterialSymbolsRounded[FILL,GRAD,opsz,wght].ttf`. It needs `fontTools`, best installed in a virtual environment. `the_font_has_every_icon` fails if the font wasn't made again.
- **Credits:** `./dev credits` copies the list of contributors from upstream and keeps the local introduction. Review the change to [CREDITS.md](../CREDITS.md).

The importers read an optional upstream checkout at `XaoS/`, which Git ignores and nothing else needs. Treat it as read-only, and record its revision with `git -C XaoS rev-parse HEAD`. They overwrite files, so start with clean destination paths, then review counts, deletions and hand-made differences before staging.

## Credit

Start every source file with the standard GPL notice, as in [bigfixed.rs](../crates/xaos-core/src/bigfixed.rs). When a file builds on XaoS, say so below the notice, link the original and state that XaoS is licensed under the GPL. When in doubt, give the credit. See [dp.rs](../crates/xaos-core/src/zoom/dp.rs) for an example.

- **Ported code, formulas or data:** write "Ported from XaoS" or "Partly ported from XaoS". Copy the original's copyright lines if it has any, but skip the GPL text. Thank the contributors and point to [CREDITS.md](../CREDITS.md).
- **Same idea, new code:** write "Inspired by XaoS".
- **Links:** use a fixed commit so they keep working.
- **Code XaoS took from elsewhere:** check its license. The Berkeley notice in [generate.rs](../crates/xaos-core/src/palette/generate.rs) has to stay in full.
- **Methods from elsewhere:** name the author in the code, as in [bla.rs](../crates/xaos-core/src/fractal/deep/bla.rs), and put the full reference under "Further reading" in the [algorithm guide](algorithms.md).

## Documentation

Put each fact in one place and link to it:

| Document | Owns |
| --- | --- |
| [README](../README.md) | First launch and a short introduction |
| [Changelog](../CHANGELOG.md) | Features on `main` by the day they arrived. Add an entry when a feature merges |
| [User guide](user-guide.md) | Controls, CLI options, scenes, scripting and export for users |
| [FAQ](faq.md) | Short answers to common questions, with links to the details |
| [Formula reference](formulas.md) | Exact equations, start and stop rules, and the capability table |
| [Algorithm guide](algorithms.md) | The mathematics behind each algorithm, without file paths or memory layouts |
| [Architecture guide](architecture.md) | Module map, data layouts, threads, optimizations, export design, limits and Cargo features |
| This guide | Rules, common tasks, checks, benchmarks and generated files |
| [Complexity register](complexity-register.md) | Mechanisms that aren't the obvious way, why they exist and how good the evidence is |
| [Learning plan](learning-plan.md) | Lessons for learning Rust and the code together |
| [Dependencies](dependencies.md) | Outside software, what it is used for and its licenses |
| [Agent workflow guide](agent-workflows.md) | How AI agents scope, verify and hand over work |
| [Maintainer cheat sheet](cheat-sheet.md) | Commands for the maintainer |
| [Browser README](../crates/xaos-web/README.md) | Browser setup and limits |
| [Roadmap and plans](plans/README.md) | Design records, status and open work |

Check constants, struct sizes, thresholds and counts against the source, not another document. When behavior changes, search the docs for the old value.

Keep the style consistent:

- Write headings in sentence case, without numbers, and use "and" instead of `&`. Keep the capitals of product, formula and tool names.
- Give long guides a `## Contents` list after the introduction. Refer to a section by a named link, not a number.
- Label links with a readable name, such as "user guide", instead of a file name.
- Start labeled list items with `**Label:**`.
- Name plans by subject, without numbers. Start each with a `- **Status:**` line whose first words are `Open`, `Planned`, `Partially completed` or `Completed`, with any detail in parentheses. Completed plans move to `plans/complete/`. Leave their designs and results as written, but keep their links working.

Diagrams use Mermaid, and follow these rules:

- **Each one earns its place.** It shows something that the text or a simple table doesn't make clear. Remove one that only repeats the steps beside it.
- **Choose the type for the topic:** a sequence diagram for messages between threads over time, a state diagram for modes and what changes them, a chart for a curve, and a flowchart for real branches and loops. Don't use a flowchart by default. If no type fits, don't use a diagram.
- **It must display on GitHub.** Newer types may not.

`./dev docs` checks links to files and headings, plan titles, status, location and index rows, table math, `$$` blocks and Mermaid labels. It doesn't check external links. In math, write `\lvert` instead of `|` inside tables, put blank lines around `$$` blocks, and leave no spaces just inside `$...$`. Quote Mermaid labels that contain brackets.

GitHub drops backslashes before punctuation in plain `$...$` and `$$...$$` math, which breaks commands such as `\,` and `\{`. Write display math in a `math` code block. Write inline math that contains such a command, `*`, or touches a word or hyphen as ``$`...`$``. Use `\mathrm{name}` instead of `\operatorname{name}`. For display math inside a list item, put ``$`\displaystyle ...`$`` in its own paragraph.
