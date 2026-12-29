# Agent workflow guide

Start with [AGENTS.md](../AGENTS.md). This guide covers how AI agents scope, verify and hand over work. The [development guide](development.md) holds the engineering rules, worked examples and checks. Run commands from the repository root. `./dev` lists the tasks. Without executable scripts, use `python3 dev` with Python 3.11 or newer.

## Scope a change

1. Read `git status --short --branch`, `git log -5 --oneline`, `git diff` and `git diff --cached`. Identify existing edits and files written by the running app. Never stash, revert or bulk-format work outside your task. Other sessions may be active, so avoid files they are editing and check the status again before you finish.
2. Trace the request from its public entry point to the implementation and tests. The [module map](architecture.md#module-map) shows where to start.
3. Find the [plan](plans/README.md) and check its results and deferred work. Plans record designs and dated results. Use the source for current behavior.
4. For a bug, record the trigger and the expected result, reproduce it where possible and add a focused regression test.
5. Implement through existing entry points, following the [closest example](development.md#common-development-tasks) and the [engineering rules](development.md#engineering-rules). Consider cancellation, stale requests, partial output, retries and builds without optional features.

When asked for an estimate, split the work into implementation, tests, build changes, manual checks and review. Give a range, the assumptions and the largest unknowns. Keep model usage separate from build time, and quote a quota percentage only from actual metering. With a tight budget, read only `AGENTS.md`, the plan and the target files, then propose a milestone that works on its own and say what comes later.

## Toolchain and downloads

`./dev doctor` reports missing Linux packages, Rust, Clippy, rustfmt, Trunk, the WASM target, installed and locked wasm-bindgen versions, and optional ffmpeg. See [first desktop launch](../README.md#first-desktop-launch) for platform prerequisites. With rustup, the runner selects stable and puts the actual toolchain first for nested tools. If plain Cargo prints rustup help, use `./dev cargo ...` or `rustup run stable cargo ...`. No shell profile edit is needed.

Use `CARGO_NET_OFFLINE=true ./dev check` when dependencies are cached. To fill missing caches use `./dev cargo fetch --locked` once network access is authorized. For intentional dependency changes, review both manifest and lockfile diffs. Resolve a stale lock through Cargo before returning to locked checks.

For first-time browser setup the maintainer can run `./dev web-setup`. It adds the WASM target, installs Trunk and the wasm-bindgen CLI version from `Cargo.lock`, and fetches dependencies. Explain the tools before an install. Run it again after the locked wasm-bindgen version changes. The [browser README](../crates/xaos-web/README.md) includes standalone commands.

## Verify

Use the [checks for the changed area](development.md#choose-checks). For a performance claim, follow [performance comparisons](development.md#performance-comparisons).

Report the exit status of the full command, even if a targeted check passes. Record a failure with its file and trigger. Compare against the starting revision before calling it pre-existing.

### Interactive regression checks

The maintainer tests live windows. Give the startup command, a scene or steps, and the expected result. Record who tested which build, platform and browser, what they saw, and what is still unchecked. Automated worker tests do not exercise a window.

- **Desktop:** `./dev run`. Open an example, zoom both ways, pan, resize, change the formula and palette, toggle an effect, undo and reset. Check the Inspector, Command Palette, menu shortcuts and any dialogs you changed. For persistence changes, save and reopen a scene. See [controls](user-guide.md#interactive-controls).
- **Browser:** `./dev web` builds and serves at <http://127.0.0.1:8080>. If a server is already running, use `./dev web-build` and reload. Use `./dev serve 8081` if the port is taken. Stop your server when done. The build checks that SIMD is enabled, which does not prove that a particular loop is vectorized.
- **Slow frames, on both:** Raise iterations during an ordinary zoom, then repeat with perturbation using the [deep icon scene](../crates/xaos-gui/assets/icon.xaos). Drop it on the canvas or use `--scene`. Zoom continuously, stop, resize and interrupt with `Z`. Expect no flicker, lost input, stale frames or partial redraws, and a full-resolution image after settling. In the browser, the previous image stays until a reset completes. If this regresses, compare the code with the [rendering lifecycle](architecture.md#rendering-lifecycle), then [investigate the redraw](development.md#investigate-a-partial-redraw).

## Lead a walkthrough

The [learning plan](learning-plan.md) has walkthroughs in which an agent explains one part of the code to the maintainer, who is new to Rust but knows XaoS and its C++ code well.

1. **Prepare:** read the whole module, its tests and its section in the guides. Don't explain from the documentation alone.
2. **Start from their questions:** ask what they read and what confused them. Don't deliver a prepared lecture.
3. **Give the model first:** what the part is for, what goes in and comes out, its one or two central ideas and what must stay true. Ask them to say it back.
4. **Follow one real case** through the code, such as one zoom step or one pixel. Tie each statement to a file and line, and explain Rust through C, Python, C++, Java and Go. Go line by line only when asked.
5. **Show, don't assert:** name the test that proves a claim, or run one. Say so when no test exists, and mark a guess as a guess.

Explain mathematics by what a step does and what would look wrong on screen without it. Use a picture or a small worked number, and give a formula only when asked. Many hard parts are tested against a slow, exact calculation, so show that test. For the zoom algorithm, compare with `approximate` in [XaoSjs](https://github.com/xaos-project/XaoSjs), a plain version of the reuse planner.

Take most care with the reuse planner, the worker pool's `unsafe` code and perturbation. Afterwards, put bugs in [loose ends](plans/loose-ends.md), improve the guide wherever it didn't explain enough, and add any unlisted mechanism to the [complexity register](complexity-register.md).

## Review and deliver

1. Read the complete change as a reviewer. Trace it through the UI, CLI, feature gates and existing saved data. Fix what you find, then rerun the affected checks. Update the [document that owns each changed fact](development.md#documentation).
2. Update the relevant plan with completed work, check results, manual confirmation and deferred items. Its status must match the [index](plans/README.md#plan-index). Put extra detail in parentheses in the plan only. When a plan is finished, move it to `docs/plans/complete/` and its row to the completed table, update the [priorities](plans/README.md#priorities), then fix links in both directions.
3. Run `./dev review` for status, tracked changes and whitespace. Read new files separately. Check the status again before staging, because the app may have written `.xaos` files. Stage by path with `git add -- ...`, then read `git diff --cached`. Confirm that required new assets are included and scratch output is not.
4. When asked to prepare a commit, propose a title in the imperative and give the evidence. When asked to commit, check the index first and leave unrelated staged files alone. Confirm the result with `git log -1 --oneline` and `git status` before retrying anything. Push only when requested.
5. When handing over unfinished work, give the base commit, milestone, relevant diffs, completed checks, failures, any running server and the next concrete step. Keep this out of permanent documents. Put small unresolved findings in [loose ends](plans/loose-ends.md).
