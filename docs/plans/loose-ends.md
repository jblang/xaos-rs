# Loose ends

- **Date:** 2026-12-22
- **Status:** Open (1, 2, 8, 9, 11, 12, 20, 25, 26 and 28–31 are done, 7 and 10 moved to the [browser plan](browser-platform.md#remaining-work))
- **Baseline commit:** `41bcc0e` (`Rename kernels/aux.rs so the repository checks out on Windows`)
- **Scope:** Small fixes left over from a repository review. Features stay in the [feature plans](README.md#plan-index).

Items can be done independently. The [roadmap priorities](README.md#priorities) say when to do them. When one is finished, record the commit and evidence under it. Line numbers refer to the baseline commit. Item 11 was added on 2026-12-23, 16–19 on 2026-12-25 from the [user formula follow-ups](complete/user-formula-follow-ups.md), 20–26 on 2026-12-25 from the [code reduction](complete/core-code-reduction.md), and 28–31 on 2026-12-28, starting from a report by the co-maintainer.

| # | Item | Kind | Evidence |
| --- | --- | --- | --- |
| [1](#1-render-thread-panics-leave-a-frozen-canvas) | Render-thread panics leave a frozen canvas | Bug | Fixed 2026-12-26 |
| [2](#2-exported-pngs-do-not-open-from-every-command) | Exported PNGs do not open from every command | Bug | Fixed 2026-12-23 |
| [3](#3-startup-config-notice-has-not-been-seen-in-the-app) | Startup config notice has not been seen in the app | Manual check | Automated tests only |
| [4](#4-ci-follow-ups) | CI follow-ups | Tooling | macOS jobs never ran |
| [5](#5-formatting-has-drifted) | Formatting has drifted | Tooling | 71 of 110 Rust files differ |
| [6](#6-some-messages-are-english-only) | Some messages are English-only | Localization | 44 literal toast calls |
| [7](#7-shared-links-point-to-upstreams-site) | Shared links point to upstream's site | Product decision | Moved to the browser plan |
| [8](#8-some-shortcuts-dont-reach-the-studio) | Some shortcuts don't reach the studio | Bug | Fixed 2026-12-26, not tried on Linux or Windows |
| [9](#9-settled-retries-trace-formulas-that-boundary-tracing-excludes) | Settled retries trace formulas that boundary tracing excludes | Bug | Fixed 2026-12-26 |
| [10](#10-browser-studio-details) | Browser studio details | Bugs | Moved to the browser plan |
| [11](#11-the-new40-tutorials-zoom-keeps-resetting) | The `new40` tutorial's zoom keeps resetting | Bug | Fixed 2026-12-23 |
| [12](#12-tutorial-translations-bury-the-scripts) | Tutorial translations bury the scripts | Cleanup | Fixed 2026-12-23 |
| [13](#13-stereograms-ignore-the-screens-pixel-density) | Stereograms ignore the screen's pixel density | Difference from XaoS | Read in code |
| [14](#14-eased-motion-hasnt-been-compared-with-xaos) | Eased motion hasn't been compared with XaoS | Manual check | Automated tests only |
| [15](#15-the-animations-tutorial-doesnt-show-the-endless-zoom) | The animations tutorial doesn't show the endless zoom | Tutorial | Script exists as an example |
| [16](#16-parjulia-needs-a-decision-on-its-initial-value) | Parjulia needs a decision on its initial value | Product decision | Rendered both ways |
| [17](#17-the-julia-explorer-preview-can-freeze-the-interface) | The Julia Explorer preview can freeze the interface | Probable bug | Estimated, not measured |
| [18](#18-saved-formulas-freeze-the-examples) | Saved formulas freeze the examples | Design | Seen in the maintainer's preferences |
| [19](#19-the-tiled-export-tests-repeat-their-setup) | The tiled-export tests repeat their setup | Cleanup | Read in code |
| [20](#20-a-multi-byte-palette-colour-in-a-url-panics) | A multi-byte palette colour in a URL panics | Bug | Fixed 2026-12-25 |
| [21](#21-loading-a-url-resets-the-navigation-preferences) | Loading a URL resets the navigation preferences | Bug | Read in code, not seen in the app |
| [22](#22-the-pointer-ignores-the-pseudo-3d-tilt) | The pointer ignores the pseudo-3D tilt | Difference from XaoS | Read in code, not seen in the app |
| [23](#23-magnets-colors-depend-on-the-iteration-limit) | Magnet's colors depend on the iteration limit | Possible bug | Thumbnail seen by the maintainer, zoom read in code |
| [24](#24-palette-files-of-xaos-gimp-and-fractint-dont-load) | Palette files of XaoS, GIMP and Fractint don't load | Missing format | XaoS's format tried and rejected |
| [25](#25-a-test-depends-on-the-speed-of-the-computer) | A test depends on the speed of the computer | Tooling | Fixed 2026-12-25 |
| [26](#26-the-browser-studio-hasnt-been-tried-since-the-code-reduction) | The browser studio hasn't been tried since the code reduction | Manual check | Done 2026-12-26 |
| [27](#27-some-controls-still-move-the-view-while-a-script-runs) | Some controls still move the view while a script runs | Bug | Read in code |
| [28](#28-a-zoom-can-stop-before-the-picture-is-finished) | A zoom can stop before the picture is finished | Bug | Fixed 2026-12-28, not tried on the computer that showed it |
| [29](#29-a-picture-at-rest-keeps-an-iteration-limit-that-is-too-low) | A picture at rest keeps an iteration limit that is too low | Bug | Fixed 2026-12-28 |
| [30](#30-a-zoom-waits-for-a-picture-that-is-being-redrawn) | A zoom waits for a picture that is being redrawn | Bug | Fixed 2026-12-28 |
| [31](#31-unfinished-pictures-are-stretched-sideways) | Unfinished pictures are stretched sideways | Bug | Fixed 2026-12-28 |

## 1. Render-thread panics leave a frozen canvas

**Fixed 2026-12-26.** The worker catches the panic, starts over with new buffers and reports the frame as ended, with the error. The studio shows "Drawing failed" with the panic message, once until a frame succeeds, and a thumbnail that fails shows it as its tooltip. The failed frame isn't repeated by itself. `a_panicking_frame_is_reported_and_the_next_one_is_drawn` covers the worker. Without the fix it waits for its frame until it times out. Nobody has seen the message in the window, because no input is known to cause a panic. The browser build can't catch panics, so it doesn't have this protection.

**Problem:** The [native render worker](../../crates/xaos-gui/src/gui/render_native.rs) calls `renderer.render` (line 185) without catching panics, and nothing checks whether the thread is alive. `WorkerPool` re-raises panics from its tasks on the calling thread, so a panic in any calculation should end the render thread.

**Expected effect:** The last image stays on screen with no message. In [app.rs](../../crates/xaos-gui/src/gui/app.rs), `last_completed_gen` stops advancing, so the in-flight limit (line 1409) blocks zooming and `render_complete` (line 1986) stays false for scripts that wait on a frame.

**Suggested fix:**

1. Reproduce it first with a test-only panic inside the worker.
2. Catch the panic in the worker loop, as the export thread already does (`app.rs`, near `catch_unwind`). Discard the `RenderState`, since its buffers may be inconsistent, and build a new one.
3. Report the failure to the UI and complete the failed generation, so zooming and scripts can continue.
4. Do not retry the same request automatically. A deterministic panic would loop.

**Also check:** The gallery thumbnail worker in [scene_gallery.rs](../../crates/xaos-gui/src/gui/inspector/scene_gallery.rs) uses the same `RenderWorker`.

**Done when:** A regression test panics during one frame, sees an error reported, and then receives a correct frame for the next request.

## 2. Exported PNGs do not open from every command

**Problem:** Exported PNGs embed their scene, but only some entry points read it.

| Entry point | Accepts PNG |
| --- | --- |
| Drag-and-drop, file dialog | Yes |
| `render-image --scene` | Yes |
| `--scene` ([main.rs](../../crates/xaos-gui/src/main.rs), line 136) | No, fails with a UTF-8 error |
| Bare file argument (`main.rs`, line 156) | No, only `.xaos.json` and `.js` |
| `render-anim --scene` ([cli.rs](../../crates/xaos-cli/src/main.rs), line 127) | No, uses the JSON loader |

**Suggested fix:** Move the extension check from `render-image` into one shared loader and use it everywhere. PNG reading needs the `export` feature, so builds without it should give a clear error. Update the CLI help and [user guide](../user-guide.md#offline-rendering-and-export).

**Done when:** A test loads the same scene from JSON and PNG through the shared loader, and `./dev smoke` still passes.

**Fix (2026-12-23):** Every entry point uses [files.rs](../../crates/xaos-headless/src/files.rs), which goes by the contents of the file. `./dev smoke` opens an exported PNG with both render commands.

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

## 5. Formatting has drifted

`./dev cargo fmt --all -- --check` reports 71 of 110 Rust files. This is why the [development guide](../development.md#choose-checks) asks for per-file checks and warns against bulk formatting.

**Suggested fix:** Make one commit that only runs rustfmt, while no other branch has Rust changes. List it in `.git-blame-ignore-revs`. Then add the check to `./dev lint`, add the `rustfmt` component to the CI toolchain step, and replace the per-file advice in the guide.

## 6. Some messages are English-only

[app.rs](../../crates/xaos-gui/src/gui/app.rs) has 44 toast calls with literal English text, such as "Undo" and "Save failed". They bypass `Localizer`, while the rest of the studio supports 29 languages. Some errors passed through from lower layers are also English.

**Suggested fix:** Reuse existing keys where they fit, such as `prefs-save-failed-toast`. Add the rest to every locale, because the i18n tests require matching keys. Leave detailed error text in English and translate the sentence around it.

**Also unreviewed:** all 29 translations were written by machine, and no native speaker has read any of them. Ask people who read a language to look over its file in [locales](../../crates/xaos-headless/locales). Hungarian is a likely first, since a XaoS maintainer reads it. Record each language here once it has been read.

## 7. Shared links point to upstream's site

**Moved 2026-12-26** to the [browser plan](browser-platform.md#shared-links).

## 8. Some shortcuts don't reach the studio

**Fixed 2026-12-26.** With Ctrl+Shift held, the studio now takes a copy or paste event as the shortcut, unless a text field has the focus. Shift with `+` or `=` raises the iterations. Tests cover both with simulated events (`copy_and_paste_events_with_shift_reach_the_coordinate_commands` and `a_plus_typed_with_shift_raises_the_iterations`).

**By hand (2026-12-26):** the maintainer was asked to try Shift+`=` and Cmd+Shift+C and Cmd+Shift+V on macOS, and reported that the tests worked well.

Nobody has tried Ctrl+Shift+C and Ctrl+Shift+V on Linux or Windows.

**Update (2026-12-26):** `egui-winit` 0.38 sends both as ordinary key presses, so the studio no longer converts clipboard events. The code for that is gone, and the test now sends keys.

**Problem:** [app.rs](../../crates/xaos-gui/src/gui/app.rs) dispatches shortcuts from egui key events, and two kinds don't arrive as expected:

- **Copy and paste coordinates** (`Ctrl+Shift+C` and `Ctrl+Shift+V`) on Linux and Windows. `egui-winit` 0.31.1 turns any Ctrl+C or Ctrl+V into a clipboard event, ignoring Shift, and sends no key event. macOS should work, because its native menu handles the shortcut.
- **`+` typed as Shift+`=`** to raise iterations. It arrives with Shift set, and [commands.rs](../../crates/xaos-gui/src/commands.rs) registers only the key without Shift. Plain `=` works.

**Suggested fix:** Confirm both on the affected platforms first. Handle `Event::Copy` and `Event::Paste` with Shift held, or choose other shortcuts. Register Shift+Plus as an alternative. Then update the [controls](../user-guide.md#interactive-controls).

## 9. Settled retries trace formulas that boundary tracing excludes

**Fixed 2026-12-26.** The retry now calculates every pixel of these formulas, with the same row code as a full reset (`calculate_all_rows`).

- **Reproduced:** in a scan of random deep views at 96×72 pixels, tracing filled over pixels in 13 of 93 Burning Ship retries and in none of 443 Julia retries. A pixel counted only if a single point, a group of four and exact arithmetic agreed on another value. The worst view lost 483 of 6,912 pixels. `settled_retries_do_not_trace_formulas_with_islands` uses it and fails without the fix.
- **Speed:** at 1280×800, two Burning Ship views that retry took 790 and 1,171 ms, against 816 and 1,136 ms with tracing. Best of 5 on the maintainer's Mac.
- **Full resets stay as they are.** They don't look for exhausted orbits in these formulas. In 13 exhausted views, a retry didn't make the result consistently closer to exact arithmetic.
- **The two points under "also check":** the traced stripe already starts from the row nearest the real axis, since the code reduction. `FormulaMeta.supports_btrace` is gone.

**Problem:** `FractalSpec::supports_btrace` in [fractal/mod.rs](../../crates/xaos-core/src/fractal/mod.rs) excludes Julia sets, `Mbar` and `BurningShip`, because tracing can fill over small islands. Full resets respect it. The settled retry after reference-orbit exhaustion in [zoom/mod.rs](../../crates/xaos-core/src/zoom/mod.rs) ("STEP 4c") calls `render_btrace_with_retry` for every formula that supports perturbation.

**Suggested fix:** Find a deep Julia or Burning Ship view that exhausts its orbit, and compare the settled frame with an export of the same view, which never traces. If they differ, use direct evaluation for ineligible formulas and add the view as a regression test.

**Also check:**

- The traced stripe seeds the viewport's center row, while its comment describes the real axis. They match only when the view is centered on the axis.
- `FormulaMeta.supports_btrace` says yes for 14 formulas that the eligibility test excludes, and no renderer reads it. Remove it or make it agree.

## 10. Browser studio details

**Moved 2026-12-26** to the [browser plan](browser-platform.md#polish).

## 11. The `new40` tutorial's zoom keeps resetting

**Problem:** In "What's new in version 4.0?", the zoom looks broken and keeps getting reset instead of moving smoothly inward. The maintainer saw this while testing user formulas.

**Cause (found 2026-12-23):** The user formula isn't involved.

- The recorded views shrink by a factor of $e^{0.486t}$, which is the original's top zoom speed (2.4% per 1/20 s). The script clock zooms at $e^{1.4t}$, about three times too fast, so each recorded view jumps back out.
- The original speeds up over 0.33 s and coasts to a stop over 0.67 s. The recording shows both. The script clock does neither.
- Each `sleep` ends on a frame boundary and loses the rest of the frame. The tutorial has hundreds of 20 ms sleeps, so the zoom runs ahead of the recording. The original carries the leftover time into the next sleep.
- The converter reads the original's `speedup` step size (`0.0018`) as a multiplier and clamps it to `0.05`. `anim`, `new30` and `features` therefore zoom at a twentieth of normal speed.

**Fix (2026-12-23):** The script clock uses the original's speed, speed-up and coasting. A tick hands leftover time to the next command, so scripts take equally long at any frame rate. The converter derives the zoom speed from `maxstep`. In a simulated run at 30, 60 and 120 fps, no recorded view jumps outward. The largest correction is 2–4% inward, in the zoom's first second. `new40_zoom_keeps_pace_with_its_recorded_views` covers it.

**Flashes of old pictures (fixed 2026-12-23):** Lifting a black screen didn't wait for the first frame of the new scene, so the picture from before showed briefly. The maintainer saw this in `new40` and `anim`. `CanvasReveal` in `gui/app.rs` now keeps the screen black until that frame is drawn. In the script of `anim`, every change to an unrelated picture follows a black card, except one deliberate jump near the end. The maintainer replayed both and the flashes are gone.

**Still open:**

- The maintainer confirmed on 2026-12-23 that the zoom in `new40` is smooth and that `anim` and `other` look right. `features` and `new30` use `setContinuousZoom` too, but many minutes in, and haven't been watched.
- **Last keyframes of `new40` (checked 2026-12-23):** they are right in the app. The maintainer saw the zoom end in a solid olive area, and XaoS 4.3.8 renders the last three recorded views as one solid olive color too. In exact arithmetic the centers escape after 50 steps.
- **Black headless renders (explained 2026-12-23):** `render-anim` drew these views almost entirely black because the test scripts didn't call `xaos.reset()`, as the tutorial does. `setUserFormula` kept the current squared bailout, which is 256 for a new session and 4 after a reset. Orbits of this formula grow so slowly that few pass 256. With the reset, `render-anim` shows the same detail as the original. `setUserFormula` now sets 4 when it replaces a built-in formula, and recordings always write the bailout of a user formula.

**Done when:** The zooms look smooth in the app and the black keyframes are explained.

**After the merge with `main` (2026-12-24):** the script calls named here are gone. The rewritten tutorials use `startZoom`, which has the same speed and coasting as the fix above, and the 4.0 tutorial morphs through the recorded views instead. The test went with the old tutorial.

## 12. Tutorial translations bury the scripts

**Problem:** Each tutorial caption is a dictionary of 29 languages inside the script, so most of a tutorial is translations. `julia.js` has 897 lines, or 309 with English only. The same captions are also repeated: the tutorials have 791, but only 377 different texts.

**Fix (2026-12-23):** Tutorials contain plain English captions. Each other language has a `locales/<code>/tutorials.json` that maps the English text to its translation, and scripts can still pass their own dictionary. The maintainer approved doing this before the tutorial refactoring, so that the [XaoS importer](complete/javascript-scene-format.md#xaos-files) doesn't have to handle translations.

**Evidence:** No caption had two different translations, so the English text works as the key. A comparison with the previous scripts found every caption unchanged in all 29 languages, and no other line changed. A test checks that every language has every caption and nothing unused.

## 13. Stereograms ignore the screen's pixel density

**Problem:** XaoS spaces the dots for eyes 8.5 cm apart, using the physical pixel density that Qt reports (`mainwindow.cpp`). `StereogramConfig` in [filters/mod.rs](../../crates/xaos-core/src/filters/mod.rs) always uses 340 pixels, which is 8.5 cm only at about 100 pixels per inch. On a MacBook with 224 pixels per inch it is 3.9 cm, so the depth is flatter than in XaoS. The tutorial tells people to adjust "Eye Sep".

**Suggested fix:** Compare 340 and 680 pixels on a Retina screen first, because a wider spacing can also be harder to see. Then either scale the default by the display's scale factor, which also works in the browser, or store the distance in centimeters and ask the system for the real density. Exports have no physical size and keep a fixed number of pixels. The maintainer will work on this later (2026-12-24).

## 14. Eased motion hasn't been compared with XaoS

Imported animations turn the ramps of `smoothmorph` into easing. Nobody has compared the result with the original side by side.

**To check:** play a tutorial that uses `smoothmorph` in both programs, and watch how movements start and stop.

## 15. The animations tutorial doesn't show the endless zoom

The [endless zoom](../../crates/xaos-headless/assets/examples/for_review/endless-zoom.xaos) is only an example file. Show it in the [animations tutorial](../../crates/xaos-headless/assets/tutorials/shared/animations.xaos) once the maintainer is happy with the script.

## 16. Parjulia needs a decision on its initial value

`adammaj1/parjulia1.xpf` and `parjulia2.xpf` set `usrform` without `usrformInit`. Current XaoS resets the initial value to `0` on `(initstate)`, which draws these files all black, because their formula has no `c` and 0 is a fixed point. A blank initial value draws the intended picture, and the files were probably saved by XaoS 4.3 when the default was blank. The importer keeps the formula's text after `(initstate)`, and the Parjulia example has a blank initial value. See the [results](complete/user-formula-follow-ups.md#imported-xaos-files).

**To decide:** blank or `0`, then make the importer and the example follow it.

## 17. The Julia Explorer preview can freeze the interface

The preview in [app.rs](../../crates/xaos-gui/src/gui/app.rs) (`render_julia`, near line 1408) is drawn live: while the seed follows the mouse, each movement draws a new 256×256 image at 128 iterations, and the interface thread waits for it. The slowest user formula took 254–299 ms for a 300×225 gallery thumbnail at 64 iterations on one thread, so a rough estimate is 100–150 ms per mouse movement with 4 threads and about 0.5 s in the browser. Not measured. Built-in formulas are fast enough. The gallery's fix, drawing a few rows per frame, doesn't suit a preview that follows the mouse.

**Suggested fix:** measure first with `slowest_user_thumbnail`'s formula. If it's slow, draw a coarse image while the mouse moves and the full one when it stops, or lower the size or iterations after a slow image.

## 18. Saved formulas freeze the examples

The first change to the saved formulas writes the whole list, examples included, to `config.toml`, and from then on that copy replaces the examples. Later fixes to the examples never reach it. On 2026-12-25 the maintainer's preferences held the examples in sffe's style, written before the rewrite, and they were removed by hand. Bookmarks work the same way.

**Suggested fix:** save only the user's changes (their formulas, renames and deletions) and always take the examples from the app. A smaller alternative replaces, on load, any entry whose text is an older example's.

## 19. The tiled-export tests repeat their setup

Two tests in [tiled.rs](../../crates/xaos-headless/src/export/tiled.rs) (lines 508 to 598 at `bcad8e7`) repeat about 25 lines of setup. Move it into a shared helper.

## 20. A multi-byte palette colour in a URL panics

**Fixed 2026-12-25** with `hex_rgb` in [palette/lut.rs](../../crates/xaos-core/src/palette/lut.rs), which the scene, URL, palette and script code now share. The test `a_multi_byte_palette_color_is_ignored` has the URL below.

`decode_position_url` checks a custom palette's colour with `h.len() != 6`, which counts bytes, and then slices it by bytes (`&h[0..2]` in [position_url.rs](../../crates/xaos-core/src/nav/position_url.rs), line 573 at `e34a205`). A colour like `aé123` is six bytes, so the check passes and the slice cuts `é` in half, which Rust refuses with a panic. A test decoding `?x=0&y=0&span=4&palette=custom:256:a%C3%A9123:` panicked there on 2026-12-25. Pasting such a URL into the studio would crash it. The colour parser in the desktop script runtime (`boa_runtime.rs`) slices the same way.

**Suggested fix:** check the characters (`h.chars().all(|c| c.is_ascii_hexdigit())`) before slicing, or use the shared parser from the [code reduction](complete/core-code-reduction.md#filters-sessions-and-helpers). Add the URL above as a test.

## 21. Loading a URL resets the navigation preferences

`NavigationSettings` (left-drag panning, fixed-step zoom and its factor) is part of `SessionState`, and position URLs don't contain it. Pasting a URL or opening a bookmark calls `restore_state_with_history` with a state decoded on top of `SessionState::default()` (`app.rs`, `bookmarks_section.rs` and `view_section.rs` in the desktop crate), so the preferences return to their defaults until the preferences dialog pushes the saved values again. Undo also restores old values of them, because `same_snapshot` compares them. Opening a XaoS file already works around this in `files.rs` (line 156).

**Suggested fix:** move `NavigationSettings` out of `SessionState` into the controller. Preferences are never part of a scene. Then remove the workaround in `files.rs`.

## 22. The pointer ignores the pseudo-3D tilt

With the pseudo-3D filter on, the image is drawn tilted by its elevation, but the studio converts pointer positions as if it weren't: `tools.rs`, `overlays.rs` and `app.rs` in the desktop crate apply only the rotation, with `effective_rotation_rad` about the screen centre. A click, a zoom box or an overlay would then sit on a different point from the one under the pointer. XaoS's 3D filter converts pointer positions through the tilt (`convertup` and `convertdown` in `3d.cpp`), as every XaoS filter does.

The core already has the port. `CoordMapping` in [filters/mod.rs](../../crates/xaos-core/src/filters/mod.rs) describes each frame's buffers, and the filter stages and the render thread use it for that. Its pointer methods are called only by tests: `screen_to_render`, `render_to_screen`, the `screen_to_complex_offset` family, `render_complex_rect`, `FilterPipeline::last_mapping`, `screen_to_fractal` and `fractal_to_screen`, `rotate::screen_to_overscan` and `overscan_to_screen`, and the field `threed_sin_elev` (lines 617 to 763 and 868 to 927, and `rotate.rs` lines 39 to 85, at commit `e34a205`). The [image filter plan](complete/image-filter-pipeline.md) wrote them so that clicks and drags stay exact under rotation and 3D, and the [development guide](../development.md) says to convert coordinates through `CoordMapping`.

**Suggested fix:**

1. Check in the studio, with 3D on and a steep elevation, whether a click zooms toward the point under the pointer.
2. If it doesn't, write a test of a round trip from screen to complex and back with 3D on.
3. Route the studio's pointer conversions through the pipeline's mapping. That fixes 3D and removes the studio's own rotation code. `gui/render_thread.rs` lines 296 to 299 in the desktop crate re-implement `render_complex_rect` and should call it.
4. If the maintainer decides the studio keeps its own conversion, the pointer methods above are dead code, about 285 lines. Delete them. The [code reduction](complete/core-code-reduction.md#dead-code) kept them only for this fix.

## 23. Magnet's colors depend on the iteration limit

`Magnet` and `Magnet2` number the points that escape to infinity down from the limit: `max_iterations - steps - 1`, in `escapes_or_converges!` in [kernels/classic.rs](../../crates/xaos-core/src/fractal/kernels/classic.rs). XaoS does the same with `iter = maxiter - iter + 1`. So every escaping area changes its palette colors when the limit changes. Renders of the default view at 100, 200 and 1,000 iterations on 2026-12-25 had dark green, olive and blue-violet discs.

- **Thumbnails (seen by the maintainer 2026-12-25):** the gallery draws them with 64 iterations, so the two Magnet cards don't match the picture they select, which uses 1,000. The maintainer decided against a special case for them.
- **Zooming (read in code, not seen):** the automatic limit rises with depth, and `update_max_iterations_smooth` keeps the pixels on screen with the count they have. Escaping areas could then change color or show two colors side by side. XaoS has a fixed limit, 1,000 by default, so it doesn't have the problem.

**Suggested fix:**

1. Select Magnet 1, zoom into the edge of one of the discs on the right with automatic iterations, and watch for color jumps or patches.
2. If they show, recalculate the frame when the limit changes for these two formulas, or give them a fixed limit as in XaoS.

## 24. Palette files of XaoS, GIMP and Fractint don't load

XaoS saves palettes as GIMP palettes (`.gpl`, `uih_savegpl` in `menu.cpp`): four header lines, then 31 lines with a color and a name such as `color_0`. `parse_palette_auto` in [palette/io.rs](../../crates/xaos-core/src/palette/io.rs) rejects a file with that header (`line 1: expected 3 RGB components, got 'GIMP Palette'`, ran on 2026-12-25), and the names after the colors would fail too. The Load dialog offers only `.toml` and `.pal`. The bare list of colors that our code and docs call a XaoS format isn't one that XaoS reads or writes.

The maintainer wants `.gpl` and Fractint's `.map` files supported.

**Suggested fix:** read `.gpl` with any number of colors, skipping the header and the names, and treat XaoS's 31 colors as now, with the first for the inside. Write `.gpl` as XaoS does, which expects exactly 36 lines when reading. For `.map`, look up the format first: a list of colors, one per line, with text after them. Offer both in the dialogs and for files dropped on the canvas, and correct the wording about `.pal`.

## 25. A test depends on the speed of the computer

**Fixed 2026-12-25:** the test sets the average frame time instead of measuring it, and now covers all three ranges of guessing. It is called `adaptive_solid_guessing_follows_the_average_frame_time`.

`adaptive_solid_guessing_uses_exact_pixels_when_fast` in [zoom/tests.rs](../../crates/xaos-core/src/zoom/tests.rs) expected its first frame to take less than 5 ms, because `ZoomEngine` switches to guessing pixels above that. On 2026-12-25 it failed once while four other builds and test runs used the computer, and once alone, in the first run after another command. In 150 runs each of the current code and the code before the later part of the [code reduction](complete/core-code-reduction.md) it never failed, so nothing became slower. It then failed on Linux in the CI run of the pull request.

## 26. The browser studio hasn't been tried since the code reduction

**Done 2026-12-26:** the maintainer reported that the browser checks look ok. The browser and its version weren't recorded. Further browser work is in the [browser plan](browser-platform.md#remaining-work).

The [code reduction](complete/core-code-reduction.md) of 2026-12-25 changed code that only the browser runs, or that it shares: the thread pool's serial version and the reset that is spread over several frames. `./dev web-check` and `./dev web-build` pass, and sequences of frames that use the sliced reset were equal before and after. The maintainer tested the desktop studio afterwards. Nobody is recorded as having tried the browser.

**Check:** run `./dev web` and open the address it prints. Zoom in and out, switch the formula, resize the window and turn on a coloring such as distance estimation. The old picture should stay until the new one is complete, with no black areas or strips left behind, and the page should keep responding.

**Also, from the [formula compiler](complete/user-formula-compiler.md#manual-checks-before-merging):** in the same session, try Mandelbrot, Burning Ship, Newton and a Julia set. Enter a user formula such as `z^3-z+c`, undo and redo. Then drop a scene saved on desktop onto the canvas.

## 27. Some controls still move the view while a script runs

A running script controls the view. The studio ignores the mouse on the canvas and the keys for zooming, resetting and autopilot (`is_zoom_control_command` and the `input_blocked` argument in [app.rs](../../crates/xaos-gui/src/gui/app.rs)). The maintainer confirmed on 2026-12-26 that the view should be locked.

**Problem (read in code, not tried):** these have no such check, so they change the view under the script:

- Undo, Redo and Paste Coordinates, from the keyboard, the menus and the command palette
- The coordinate fields and pasted position links in the `View` tab
- Choosing a bookmark, or an entry in the history

Opening a file is fine, because `show_position` stops the script first.

**Suggested fix:** block the commands in `is_zoom_control_command`, and turn off the coordinate fields and history while a script runs. Choosing a bookmark opens another scene, so let it stop the script, as opening a file does. Extend `zoom_control_commands_are_classified_for_playback_gating`.

**To consider:** settings that aren't part of the view, such as formula, palette and iterations, stay available today. The maintainer thinks they probably should, but hasn't decided. Changing colors during a tutorial is harmless. Changing the formula is more doubtful, because the script's view may then show nothing useful.

## 28. A zoom can stop before the picture is finished

**Fixed 2026-12-28.** `plan_axis_approximation` in [zoom/dp.rs](../../crates/xaos-core/src/zoom/dp.rs) reuses only one of several old lines with the same coordinate. `planning_reuses_only_one_of_several_lines_at_the_same_place` and `a_zoom_with_interrupted_frames_settles_without_copied_lines` failed before the change and pass after it.

**Reported:** the co-maintainer saw on Linux that calculation stops before every detail is final, for example in the `0Rfel1` and `Mand9` scenes. The maintainer couldn't reproduce it on a Mac. In the co-maintainer's screenshot, 47 of 889 neighboring pairs of columns and 9 of 267 pairs of rows in the picture are identical.

**Cause:** when a frame runs out of its 20 ms, gap filling copies finished lines into the unfinished ones, along with their coordinates. The next frame took these copies for finished lines, because they were less than 2 pixels from their place. Nothing was left to calculate, so the copies stayed. XaoS avoids this in `mkrealloc_table`, which skips an old line if the next one has the same position (`pos[p] != pos[p + 1]`). The port lacked that check. It depends on the speed of the computer and the size of the window, not on the system.

**Measured:** a simulated zoom of 60 frames into and out of both scenes at 894×700 pixels, with budgets of 1 s, 2 ms and 0.3 ms. Before the change, up to 549 columns and 356 rows of `Mand9` were still copies after the settled pass. In `0Rfel1` it was up to 543 columns and 354 rows, and 42 columns and 8 rows when only 10 of the 60 frames were interrupted. After it, no copies were left in any of the 24 runs. The 800×600 zoom benchmark stayed at 0.38–0.42 ms per frame zooming in and 0.34–0.36 ms zooming out, in four runs each.

**Follow-up, same day:** `SessionController::step_frame` didn't move the view while the last frame was unfinished. Finishing now takes longer on slow computers, so a zoom would have stuttered: in a simulated studio loop with a budget of 1 ms, only 27 of 45 steps got through. The condition is gone, and 44 of 45 get through, as before the fix. The studio still lets at most two frames wait. `an_unfinished_frame_does_not_hold_up_the_zoom` covers it.

**Check:** on the computer that showed the problem, open `0Rfel1` and `Mand9`, zoom in and out for a few seconds and let go. The picture should sharpen until no doubled lines are left.

## 29. A picture at rest keeps an iteration limit that is too low

**Fixed 2026-12-28.** In [render_thread.rs](../../crates/xaos-gui/src/gui/render_thread.rs), a frame at rest raises the automatic limit to its target. `a_picture_at_rest_reaches_the_automatic_iteration_limit` failed before the change and passes after it. It covers the desktop and browser render paths, with and without perturbation.

**Problem:** while zooming, the automatic limit only rises once it is more than 25% too low. The settled pass used the same margin, so the picture kept the old limit and drew some points as inside that escape later. Opening the same view again showed them. Scenes with their own limit, such as `0Rfel1` and `Mand9`, aren't affected.

**Measured:** zooms to three places at 640×480 pixels, stopping 75 times on the way in and 75 times on the way out. Before the change, all 75 stops on the way in had a limit up to 20% too low, and 43 lost detail to it, at worst 6,777 pixels (2.2%). With the change, all 75 had the right limit and none lost detail to it. On the way out the limit is too high, which hides nothing, so it stays.

**Follow-up, same day:** the maintainer found that zooming again before the picture settled lagged. The settled pass refined all inside points at once, and a new zoom had to wait for it. In a simulated studio loop at 2560×1600 pixels in Seahorse Valley, the first new picture took 338 ms instead of 38 ms. The pass now works in slices of 10 ms, and it takes 39 ms. The maintainer confirmed in the studio that the lag is gone. `a_view_that_moves_during_a_refinement_is_refined_completely` checks that an interrupted refinement still reaches every point. It failed in release builds at first: after a movement too small to need new lines, the refinement never ended. That is fixed, and the test now contains such a movement.

**Left open:** in the same measurement with the change, 322 points in 17 of the 75 pictures were still drawn as inside, although they escape below the limit. The cause wasn't searched for. Detection of repeating orbits is a guess.

**Check:** with automatic iterations, zoom into the edge of the set in Seahorse Valley and let go. The iteration limit shown should rise a little when the picture settles, without a flash or a full redraw. Then zoom, let go and zoom again before the picture settles. It should respond at once.

## 30. A zoom waits for a picture that is being redrawn

**Fixed 2026-12-28.** On the desktop, a zoom step now stops a settled pass that redraws the whole picture or antialiases it. `a_redraw_that_gives_way_keeps_the_old_picture` in [zoom/tests.rs](../../crates/xaos-core/src/zoom/tests.rs) and `a_zoom_step_stops_antialiasing_but_not_the_calculation` in [render_thread.rs](../../crates/xaos-gui/src/gui/render_thread.rs) cover it.

**Reported:** the maintainer saw the zoom level change while the picture stood still, once a zoom was deep enough for perturbation, for example at -0.6621139213014425546826073, -0.3493092222267224621657082 with a span of 3.07e-17.

**Cause:** when the reference orbit has changed, the settled pass draws every pixel again. It threw away the old picture first, so it couldn't be stopped without losing everything, and a zoom step had to wait for it. Scrolling moves the view without waiting for frames, which is why only the picture stood still. Antialiasing a finished picture held up a zoom in the same way.

**Change:** the redraw writes to the spare sample buffer. If a newer view arrives, the engine swaps back to the old picture, and the redraw starts over the next time the view rests.

**Measured:** in a simulated studio loop at 2560×1600 pixels, scrolling in bursts near that place. The longest wait for a new picture was 3.1–4.5 s before the change and 62 ms after it. With antialiasing in a zoom from the home view, it was 238–259 ms before and 42–46 ms after. The maintainer confirmed in the studio that zooming is much smoother.

**Left open:**

- The first picture after a jump to a deep view can't be stopped, because there is no older picture to zoom from. It took up to 5 s at that place.
- A redraw that is stopped starts from the beginning, so the picture only becomes final after a pause that is long enough.
- The browser draws resets in slices, but it doesn't stop antialiasing for a zoom.

**Check:** zoom in by scrolling to the place above, with short pauses. The picture should follow at once. Then stop. It should sharpen completely.

## 31. Unfinished pictures are stretched sideways

**Fixed 2026-12-28.** With a deadline, `calculate_interleaved` in [zoom/scheduler.rs](../../crates/xaos-core/src/zoom/scheduler.rs) takes turns between small groups of rows and columns. The next group comes from the direction with the larger share left.

**Problem:** the maintainer saw the pixels of unfinished pictures stretched horizontally. Each pass calculated all its rows before its columns, so the time often ran out before the columns. With auxiliary coloring, all rows of the picture came first.

**Measured:** in interrupted zooms, unfinished blocks were up to 2.3 times as wide as high before the change, and 1.0 times after it.
