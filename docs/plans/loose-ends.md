# Loose Ends

**Date:** 2026-12-22
**Status:** Open (nothing here is started)
**Baseline Commit:** `41bcc0e` (`Rename kernels/aux.rs so the repository checks out on Windows`)
**Scope:** Small fixes left over from a repository review. Features stay in the [numbered plans](README.md#plan-index).

Items are in recommended order and can be done independently. When one is finished, record the commit and evidence under it. Line numbers refer to the baseline commit.

| # | Item | Kind | Evidence |
| --- | --- | --- | --- |
| [1](#1-render-thread-panics-leave-a-frozen-canvas) | Render-thread panics leave a frozen canvas | Probable bug | Read in code, not reproduced |
| [2](#2-exported-pngs-do-not-open-from-every-command) | Exported PNGs do not open from every command | Bug | `--scene` reproduced, `render-anim` read in code |
| [3](#3-startup-config-notice-has-not-been-seen-in-the-app) | Startup config notice has not been seen in the app | Manual check | Automated tests only |
| [4](#4-ci-follow-ups) | CI follow-ups | Tooling | macOS jobs never ran |
| [5](#5-formatting-has-drifted) | Formatting has drifted | Tooling | 71 of 110 Rust files differ |
| [6](#6-some-messages-are-english-only) | Some messages are English-only | Localization | 44 literal toast calls |
| [7](#7-shared-links-point-to-upstreams-site) | Shared links point to upstream's site | Product decision | Read in code |

## 1. Render-thread panics leave a frozen canvas

**Problem:** The [native render worker](../../crates/xaos-desktop/src/gui/render_native.rs) calls `renderer.render` (line 185) without catching panics, and nothing checks whether the thread is alive. `WorkerPool` re-raises panics from its tasks on the calling thread, so a panic in any calculation should end the render thread.

**Expected effect:** The last image stays on screen with no message. In [app.rs](../../crates/xaos-desktop/src/gui/app.rs), `last_completed_gen` stops advancing, so the in-flight limit (line 1409) blocks zooming and `render_complete` (line 1986) stays false for scripts that wait on a frame.

**Suggested fix:**

1. Reproduce it first with a test-only panic inside the worker.
2. Catch the panic in the worker loop, as the export thread already does (`app.rs`, near `catch_unwind`). Discard the `RenderState`, since its buffers may be inconsistent, and build a new one.
3. Report the failure to the UI and complete the failed generation, so zooming and scripts can continue.
4. Do not retry the same request automatically. A deterministic panic would loop.

**Also check:** The gallery thumbnail worker in [scene_gallery.rs](../../crates/xaos-desktop/src/gui/inspector/scene_gallery.rs) uses the same `RenderWorker`.

**Done when:** A regression test panics during one frame, sees an error reported, and then receives a correct frame for the next request.

## 2. Exported PNGs do not open from every command

**Problem:** Exported PNGs embed their scene, but only some entry points read it.

| Entry point | Accepts PNG |
| --- | --- |
| Drag-and-drop, file dialog | Yes |
| `render-image --scene` | Yes |
| `--scene` ([main.rs](../../crates/xaos-desktop/src/main.rs), line 136) | No, fails with a UTF-8 error |
| Bare file argument (`main.rs`, line 156) | No, only `.xaos.json` and `.js` |
| `render-anim --scene` ([cli.rs](../../crates/xaos-desktop/src/export/cli.rs), line 127) | No, uses the JSON loader |

**Suggested fix:** Move the extension check from `render-image` into one shared loader and use it everywhere. PNG reading needs the `export` feature, so builds without it should give a clear error. Update the CLI help and [usage guide](../usage.md#offline-rendering-and-export).

**Done when:** A test loads the same scene from JSON and PNG through the shared loader, and `./dev smoke` still passes.

## 3. Startup config notice has not been seen in the app

Commit `2af6706` keeps an invalid `config.toml` as `config.toml.invalid` and reports the problem at startup. Tests cover the files and the bookmark error, but nobody has confirmed the notice in a running window.

**To check on macOS:**

1. Quit the app and back up `~/Library/Application Support/xaos-rs/config.toml`. If the file does not exist, save preferences once to create it.
2. Change `show_hud = true` to `show_hud = yes` and run `./dev run`.
3. Expect a two-line notice for about 12 seconds. Check that it fits at the default window size.
4. Save a bookmark. Expect `config.toml.invalid` next to a new, valid `config.toml`.
5. Quit and restore the backup.

The notice (`prefs-load-failed-toast`) was machine-written in all 29 languages and has not been reviewed by native speakers.

## 4. CI follow-ups

At the baseline commit, all Linux, Windows and web jobs in [ci.yml](../../.github/workflows/ci.yml) [passed](https://github.com/jblang/xaos-rs/actions/runs/51253377843). Both macOS jobs were cancelled while waiting for a runner. `check` and `lint` pass on the maintainer's Mac.

- **macOS has never run in CI.** Confirm it on a later run. If runners stay scarce, consider running macOS only on demand or on a schedule.
- **Pushes to `main` queue behind each other.** `cancel-in-progress` applies only to pull requests, so one job waiting for a runner holds up the next push. Setting it to `true` lets a new push replace the older run.
- **Windows-reserved file names** such as `aux`, `con`, `nul` and `com1` stop Git from checking out the repository there, with any extension. Add this to `AGENTS.md`. The Windows jobs catch it, but only after a push.

## 5. Formatting has drifted

`./dev cargo fmt --all -- --check` reports 71 of 110 Rust files. This is why the [workflow guide](../agent-workflows.md#choose-checks) asks for per-file checks and warns against bulk formatting.

**Suggested fix:** Make one commit that only runs rustfmt, while no other branch has Rust changes. List it in `.git-blame-ignore-revs`. Then add the check to `./dev lint`, add the `rustfmt` component to the CI toolchain step, and replace the per-file advice in the guide.

## 6. Some messages are English-only

[app.rs](../../crates/xaos-desktop/src/gui/app.rs) has 44 toast calls with literal English text, such as "Undo" and "Save failed". They bypass `Localizer`, while the rest of the studio supports 29 languages. Some errors passed through from lower layers are also English.

**Suggested fix:** Reuse existing keys where they fit, such as `prefs-save-failed-toast`. Add the rest to every locale, because the i18n tests require matching keys. Leave detailed error text in English and translate the sentence around it.

## 7. Shared links point to upstream's site

`DEFAULT_POSITION_URL_BASE` in [position_url.rs](../../crates/xaos-core/src/nav/position_url.rs) is `https://xaos.app/`, the original XaoS web app. Pasting a link into this studio works. Whether that site understands the parameters is untested, and this project's browser build does not read position URLs yet.

**Depends on:** Hosting the browser build and adding URL synchronization, both listed in [Plan 08](08-web-wasm-platform.md#remaining-plan-08-work). Then change the base URL. Keep decoding `xaos.app` links, since saved bookmarks contain them.
