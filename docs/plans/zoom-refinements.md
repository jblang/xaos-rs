# Zoom refinements

- **Date:** 2026-12-28
- **Status:** Partially completed (the four reported problems are fixed on the branch `zoom-refinements`. [Checks on macOS and Windows, review findings and decisions](#open-work) remain)
- **Baseline commit:** `5fba696` on `main`
- **Scope:** How the picture behaves while zooming and after it stops: whether it responds at once, which parts get sharp first, and whether it ends up complete. The speed of the formulas themselves is in the [formula refinements](formula-refinements.md).

It started with a report by the co-maintainer that calculation stops before every detail is final. The first fixes led to further findings. They were loose ends 28–31 until this plan replaced them on 2026-12-28, together with the zoom work that other plans still had open.

## Contents

- [How to work from this plan](#how-to-work-from-this-plan)
- [Overview](#overview)
- [Code review before merging](#code-review-before-merging)
- [Open work](#open-work)
- [Zoom work in other plans](#zoom-work-in-other-plans)
- [Finished](#finished)

## How to work from this plan

- **Decide by what a person notices.** The maintainer's rule: what makes the app feel smooth and responsive comes first. These are common rules of thumb for the limits, not measurements:
  - An answer within about 100 ms feels immediate. A coarse picture in that time is better than a sharp one later.
  - Even steps matter more than their number. One long gap in a zoom is more visible than a slightly lower frame rate.
  - Eyes follow the cursor during a zoom, and they see less detail in motion. Detail can wait, but at rest the picture must become sharp without flashing.
- **Follow the original XaoS when in doubt.** Its order of calculation and its treatment of copies turned out to matter. Record where this version differs on purpose.
- **Measure the wait, not only the frame time.** Run `./dev bench zoom` before and after a change. When adding to it, include scrolling in bursts, which moves the view without waiting for frames, and a view deep enough for perturbation. Holding the button alone missed the worst lag.
- **Test in release builds too.** One endless refinement showed only there.
- **Speed:** the rules for measuring in the [formula refinements](formula-refinements.md#how-to-work-from-this-plan) apply.

## Overview

| Problem | State |
| --- | --- |
| [Copies stay in the finished picture](#copies-stay-in-the-finished-picture) | Fixed, confirmed by the co-maintainer |
| [The iteration limit stays too low at rest](#the-iteration-limit-stays-too-low-at-rest) | Fixed |
| [A zoom waits for a redraw](#a-zoom-waits-for-a-redraw) | Fixed on the desktop, confirmed by the maintainer |
| [Unfinished pictures are stretched](#unfinished-pictures-are-stretched), and a cross at the cursor | Fixed, confirmed by the maintainer |
| [1. The first deep picture can't be interrupted](#1-the-first-deep-picture-cant-be-interrupted) | Fixed on the desktop, confirmed by the maintainer |
| [A picture at rest is redrawn forever](#a-picture-at-rest-is-redrawn-forever) | Fixed, found by the new benchmark |
| [2. An interrupted redraw starts over](#2-an-interrupted-redraw-starts-over) | Moved to [loose end 34](loose-ends.md#34-an-interrupted-redraw-starts-over) |
| [3. Antialiasing holds up a zoom in the browser](#3-antialiasing-holds-up-a-zoom-in-the-browser) | Moved to the [browser plan](browser-platform.md#zooming) |
| [4. Some points stay inside although they escape](#4-some-points-stay-inside-although-they-escape) | Moved to [loose end 32](loose-ends.md#32-some-points-stay-inside-although-they-escape) |
| [5. Spikes when the iteration limit rises](#5-spikes-when-the-iteration-limit-rises) | Closed, no longer measured |
| [6. Distance estimation is refined point by point](#6-distance-estimation-is-refined-point-by-point) | Moved to [loose end 33](loose-ends.md#33-distance-estimation-is-refined-point-by-point) |
| [7. Cycle detection next to a waiting point](#7-cycle-detection-next-to-a-waiting-point) | Dropped, it gains nothing |
| [8. Keep or remove dynamic resolution](#8-keep-or-remove-dynamic-resolution) | Decided: remove before merging. Not started |
| [9. Benchmarks for zooming](#9-benchmarks-for-zooming) | Done, the two extra workloads are dropped |
| [10. Check on Linux](#10-check-on-linux) | Confirmed by the co-maintainer |
| [11. The scroll wheel zooms in jumps](#11-the-scroll-wheel-zooms-in-jumps) | Fixed, confirmed by the co-maintainer |
| [12. A zoom takes two undo steps](#12-a-zoom-takes-two-undo-steps) | Fixed |
| [13. Newly found bands fill in from top to bottom](#13-newly-found-bands-fill-in-from-top-to-bottom) | Fixed, confirmed by the maintainer on the Mac and on Linux |
| [14. A first picture drawn in steps can keep shifted lines](#14-a-first-picture-drawn-in-steps-can-keep-shifted-lines) | Fixed |
| [15. The automatic limit is often too low](#15-the-automatic-limit-is-often-too-low) | Fixed, confirmed by the maintainer on the Mac and on Linux |
| [16. Deep pictures were drawn three times](#16-deep-pictures-were-drawn-three-times) | Fixed, confirmed by the maintainer on the Mac and on Linux |
| [17. Black areas wait until the zoom has caught up](#17-black-areas-wait-until-the-zoom-has-caught-up) | Fixed, confirmed by the maintainer on the Mac and on Linux |
| [18. Inside colors mixed two iteration limits](#18-inside-colors-mixed-two-iteration-limits) | Fixed, confirmed by the maintainer on the Mac and on Linux |
| [19. The frame rate of a zoom jumps](#19-the-frame-rate-of-a-zoom-jumps) | Fixed, confirmed by the maintainer on the Mac. Much better on Windows at 4K, not perfect |
| [20. Zooms are jerky on an older Linux computer](#20-zooms-are-jerky-on-an-older-linux-computer) | Much better, not perfect, confirmed by the maintainer |
| [21. Check the clock and the frame pacing on macOS and Windows](#21-check-the-clock-and-the-frame-pacing-on-macos-and-windows) | Checked on the Mac and Windows. The preference is built and confirmed by the maintainer on Windows |
| [22. A setting for a steady frame rate](#22-a-setting-for-a-steady-frame-rate) | Built, confirmed by the maintainer on Windows |

## Code review before merging

**Reviewed 2026-12-29** at `b74fdb9`, against `4e03ab5` on `main`. An agent wrote most of the branch, so two others that hadn't seen the reasons behind it reviewed the engine and the GUI. Findings 1–6 were then reproduced a second time with separate tests. Nothing was tried in the GUI, on Windows or in a browser for this review.

**Result:** no crash, race or half-drawn picture shown as finished was found. Fix 1–6 before merging. 7 and 8 need a decision. Make each fix a commit of its own with a test, so that it can be read alone.

| Finding | Kind | State |
| --- | --- | --- |
| [1. A picture can be redrawn forever after leaving perturbation](#finding-1-a-picture-can-be-redrawn-forever-after-leaving-perturbation) | Bug, older but now easier to hit | Open |
| [2. Three outside colorings mix two iteration limits](#finding-2-three-outside-colorings-mix-two-iteration-limits) | Bug, older but now easier to hit | Open, fix decided |
| [3. Undo takes a change with the zoom](#finding-3-undo-takes-a-change-with-the-zoom) | Bug, new | Open |
| [4. A turn of the wheel stops steering](#finding-4-a-turn-of-the-wheel-stops-steering) | Bug, new | Open |
| [5. Colors cycle slowly after a heavy zoom](#finding-5-colors-cycle-slowly-after-a-heavy-zoom) | Bug, new | Open |
| [6. A zoom goes on after the window loses focus](#finding-6-a-zoom-goes-on-after-the-window-loses-focus) | Bug, mostly older | Open, check on Windows |
| [7. The temporary wheel setting is saved](#finding-7-the-temporary-wheel-setting-is-saved) | Decision | Waits for the check on Windows |
| [8. A mark hidden in sample data](#finding-8-a-mark-hidden-in-sample-data) | Decision | Make it explicit if that costs no speed |

### Finding 1: A picture can be redrawn forever after leaving perturbation

**Where:** `render_frame_cancellable` and `has_pending_work` in [zoom/mod.rs](../../crates/xaos-core/src/zoom/mod.rs), and [cooperative.rs](../../crates/xaos-core/src/zoom/cooperative.rs).

**Problem:** the engine collects a finished reference orbit, and clears `prev_ref_exhausted` and `prev_orbit_degraded`, only while a view uses perturbation. If a zoom out crosses into plain `f64` while an orbit is still being calculated, nobody collects it. The engine then reports work forever. By reading the code, the processor stays busy and antialiasing never starts. In the browser, the whole picture may be drawn again each time.

**Reproduced:** in a zoom out by 6% per frame, 6 of 40 runs never came to rest if the limit rose on the way, and none with a fixed limit. Jumping to a shallow view while an orbit was being calculated got stuck in 13 of 96 runs. That also happens on `main`, but there the automatic limit doesn't follow the picture.

**Fix, about 6 lines:** in both places that skip the reference orbit, cancel the orbit worker and clear the two flags. With a trial fix, all of these runs came to rest.

### Finding 2: Three outside colorings mix two iteration limits

**Where:** `update_max_iterations_smooth` in [zoom/mod.rs](../../crates/xaos-core/src/zoom/mod.rs), and `smooth_log_position` and `is_reflected` in [transfer.rs](../../crates/xaos-core/src/palette/transfer.rs).

**Problem:** `SmoothLog`, `BinaryDecomposition` and `Biomorphs` calculate colors from the limit. When it rises, points outside keep their old color, while new ones get another. This stays at rest. An export that finds another limit than the screen would also have other colors. This is [item 18](#18-inside-colors-mixed-two-iteration-limits) again, for the outside.

**Reproduced:** after a rise from 500 to 4,000, 19,069 of 19,200 points had an old color with `SmoothLog`, 9,431 with `BinaryDecomposition` and 7,145 with `Biomorphs`. `Iter` and `Smooth` had none.

**Suggested fix, about 5 lines and a changed tooltip:** switch the automatic limit off for these modes too, as the maintainer decided for the inside ones. The tooltip on Auto says "Incoloring needs a fixed iteration limit" in 29 languages and needs a more general text. The alternative, coloring everything again at each rise, makes the whole picture change color during a zoom. It has to happen before merging, because later the change would alter how saved scenes look.

**Decided by the maintainer, 2026-12-29:** switch the automatic limit off for these three modes.

### Finding 3: Undo takes a change with the zoom

**Where:** `step_frame` and `update_open_gesture` in [session.rs](../../crates/xaos-core/src/nav/session.rs).

**Problem:** since [item 12](#12-a-zoom-takes-two-undo-steps), a zoom's undo step stays open while it coasts, for up to about 0.7 s. Each frame stores the whole state in it. Some settings close the step first, but others don't. So change the iterations, a filter or the color cycling right after a zoom, and one undo takes back both. 18 commands do this.

**Reproduced:** with a filter switched on two frames after the release, one undo returned to the start. At rest, it takes back only the filter.

**Fix, 10–15 lines:** while a zoom coasts, update only the viewport of its undo step. Then a new setting can't be forgotten.

### Finding 4: A turn of the wheel stops steering

**Where:** the call of `step_frame` at the end of `handle_input` in [tools.rs](../../crates/xaos-gui/src/gui/tools.rs).

**Problem:** the place where the wheel last turned goes before the pointer, also while a button is held. One accidental notch during a zoom, and the zoom ignores the mouse until the button is pressed again. A wheel that spins freely makes that likely.

**Reproduced:** in a held zoom that follows the mouse from one place to another, a single notch kept it at the first one.

**Fix, 1–2 lines:** use the pointer while a button is held, as the comment on `wheel_focus` already says.

### Finding 5: Colors cycle slowly after a heavy zoom

**Where:** `StepClock` and `FramePace` in [frame_pace.rs](../../crates/xaos-gui/src/gui/frame_pace.rs), and their use in [app.rs](../../crates/xaos-gui/src/gui/app.rs).

**Problem:** a zoom may settle for a new picture at every second or third refresh. Color cycling then takes steps at that rate too, but each one covers only 1/60 s, because the clock counts only a moving view as motion. By reading the code, nothing raises the rate again until the next lighter zoom.

**Reproduced:** cycling ran at 0.50 of its speed with two refreshes and at 0.33 with three.

**Fix, about 5 lines:** count cycling as motion, and hold steps back only while the view moves.

**Fix in the same place, about 3 lines:** the pace is stored as a number of refreshes. If the display changes from 240 to 60 Hz during a slow zoom, a picture can stay for 200 ms, and it takes about 11 s to recover. Lower the number while the interval is too long.

### Finding 6: A zoom goes on after the window loses focus

**Where:** `handle_input` in [tools.rs](../../crates/xaos-gui/src/gui/tools.rs).

**Problem:** if the release of a button never arrives, the action goes on. `egui` forgets keys when the window loses focus, but not buttons. By reading `winit`, that can happen on Windows with Alt+Tab.

**Reproduced** with artificial events: 5 s after the window lost focus, it was still zooming in.

**Fix, 5–10 lines:** end the held action when the window loses focus.

**Check on Windows (maintainer):** hold the left button, press Alt+Tab, release the button over the other window and return. Try it before the fix as well, to learn whether it happens.

### Finding 7: The temporary wheel setting is saved

`wheel_step` is written to `config.toml` with every other preference, even if nobody touched it, and its default depends on the platform. So a better default won't reach anyone who has saved preferences, and a file copied from a Mac makes the wheel very slow on Windows. Unknown keys are ignored, so removing it later is harmless.

**The maintainer decides after testing on Windows (2026-12-29).**

**Suggestion:** decide item 11 before merging. If it needs more time, write the key only if it differs from the default (about 3 lines).

### Finding 8: A mark hidden in sample data

`FractalSample` has no field for "still to be checked". A `smooth_frac` outside 0 to 1 means it (`is_unchecked` in [palette/mod.rs](../../crates/xaos-core/src/palette/mod.rs)). It keeps a sample at 8 bytes and moves along with it in a zoom. But the compiler can't remind a reader of the rule, and a kernel that returned 1.0 or more would keep the refinement running forever.

The review found no reader that goes wrong: palettes, filters, antialiasing, autopilot, boundary tracing, keyframes and exports are fine. About 33,700 random shallow sequences of zooms and interruptions left no mark behind.

**Decided by the maintainer, 2026-12-29:** make the mark explicit, if that has no performance penalty. Not started.

**Suggested way:** keep the 8 bytes and the encoding, but make `smooth_frac` private to `palette/mod.rs`. Other code then goes through functions with clear names, and the compiler refuses to read the raw fraction:

- `escaped(iter, fraction)` stores a finished point, with a `debug_assert!` that the fraction is from 0 to below 1.
- `preview` and `unchecked_interior` stay the only ways to create a marked point, and `is_unchecked` the way to ask.
- `smooth_iterations()` returns `iter` plus the fraction, for coloring and filters. That is right for a preview too, which takes 1 from `iter` and adds it to the fraction.

Outside that module, about seven places in six files use the field, plus tests. A `bool` field or an `enum` would take 12 bytes for each point, and a separate list of marks would have to move along in every zoom.

**Done when:** all samples are identical, and `./dev bench` and `./dev bench zoom` are no slower. Otherwise drop the change, record the numbers here and keep only the `debug_assert!`. Also correct the comment on `smooth_frac` in the [architecture](../architecture.md), which doesn't mention the mark, and add the result to the [complexity register](../complexity-register.md).

### Moved to other plans

- [Loose end 35](loose-ends.md#35-the-search-for-the-iteration-limit-can-flip-and-cant-be-stopped): the search for the limit can flip between two values and can't be stopped.
- [Loose end 36](loose-ends.md#36-zooms-are-slow-on-displays-below-60-hz): zooms are slow on displays below 60 Hz.
- [Loose end 21](loose-ends.md#21-loading-a-url-resets-the-navigation-preferences): undo also reverts the wheel preferences.
- [Formula refinements](formula-refinements.md#fragile-spots-in-user-formula-orbits): an interrupted orbit of a user formula keeps old tables.

### What the maintainer reads before merging

The maintainer's review of these parts decides whether the branch is merged. All five need only [lessons 1–4](../learning-plan.md#lessons), and each is short. The [learning plan](../learning-plan.md#reviewing-the-zoom-refinements) has the places, questions and experiments.

| Part | After lesson | Why the maintainer should judge it | Approved | Comments |
| --- | --- | --- | --- | --- |
| 1. The mark for unchecked points | 2 | Finding 8. Hard to change later | | |
| 2. What buttons and keys do | 4 | It should say what the maintainer asked for | | |
| 3. Frame pacing | 4 | It decides how a zoom feels. Contains finding 5 | | |
| 4. Undo while a zoom coasts | 4 | A small rule with a real gap, finding 3 | | |
| 5. Lines at the left and top edge | 4 | A deliberate difference from XaoS | | |

If time gets short, 1 and 5 matter most: they are the decisions about design and about XaoS. Enter a comment for whatever is unclear. That counts as a review comment too, and the agent has to answer it.

**Not expected before merging:** the scheduler, the refinement, interrupted redraws and the search for the limit. They need lessons 6–11. Until then, they rest on their tests, the independent review above and what the maintainer and co-maintainer saw in the GUI. The learning plan has them as parts 6–9, for after the merge.

## Open work

**Left before this plan can close:**

1. **Windows:** check the wheel in both modes and its default of 3% (item 11), and one undo per zoom (item 12). The rest of the check is in [item 21](#21-check-the-clock-and-the-frame-pacing-on-macos-and-windows). Also try the two new preferences on Linux ([item 22](#22-a-setting-for-a-steady-frame-rate)).
2. **Wheel settings:** the maintainer decides what replaces the temporary slider (item 11, finding 7).
3. **Code review:** fix findings 1–6, make the mark of finding 8 explicit, and decide 7 after the check on Windows. **Order changed 2026-12-29:** the maintainer tests on Windows first. Findings 4–6 change the wheel, the frame pacing and what happens when the window loses focus, so try those there again briefly after the fixes.
4. **The maintainer's review** of [five parts](#what-the-maintainer-reads-before-merging).
5. **Remove dynamic resolution** ([item 8](#8-keep-or-remove-dynamic-resolution)).
6. **Jerky zooms on the older Linux computer:** done. The maintainer finds it definitely better, not perfect ([item 20](#20-zooms-are-jerky-on-an-older-linux-computer)).

**Approved by the co-maintainer, 2026-12-29:** see [item 10](#10-check-on-linux). **Checked in the browser by the maintainer, 2026-12-28:** it runs pretty well for a single thread and no worse than before, but struggles a lot in the place of item 17. Builds and measurements ran on the same computer for part of that time, so it may have looked slower than it is. That isn't a blocker. What is left there moved to the [browser plan](browser-platform.md#zooming).

### 1. The first deep picture can't be interrupted

**Fixed 2026-12-28 on the desktop.** The maintainer tried it in the GUI and found it much better. `a_first_picture_that_gives_way_is_replaced_by_a_coarse_one` in [zoom/tests.rs](../../crates/xaos-core/src/zoom/tests.rs) covers it.

**Problem:** after a jump to a deep view, by opening a scene or entering coordinates, a zoom had to wait for the first picture, because there was no older one to zoom from.

**Change:** a zoom step now stops the first picture. The newer view starts with the most important lines, as many as fit into 20 ms, and later frames add the rest. At first, a picture that nobody interrupted was still traced completely (see the follow-up).

**Measured:** `./dev bench zoom`, zooming 50, 200 and 500 ms after opening a view. The longest wait was 1,817 ms before the change, and 44–70 ms in three runs after it.

**Check:** run `./dev run --goto -0.6621139213014425546826073 -0.3493092222267224621657082 3.06667e-17` and scroll in at once. The picture should appear coarse and follow. After stopping, it should sharpen completely.

**Follow-up, same day:** the maintainer saw a black window for a second or two, with nothing to zoom into yet, and suspected that boundary tracing doesn't help there. It doesn't: 3.5 of 4.1 million points were calculated, and nothing can be shown until tracing ends. Now a picture without an earlier one is traced for at most 50 ms. After that, it is drawn coarse within about 40 ms and refined in steps, the most important lines first. XaoS also traces only if the calculation can't be interrupted. `a_slow_first_picture_appears_coarse_and_is_completed` covers it.

| First picture at 2560×1600 pixels | Appears, before | Appears, after | Sharp, before | Sharp, after |
| --- | --- | --- | --- | --- |
| Home view | 19 ms | 19 ms | 19 ms | 19 ms |
| The deep place above | 1,912 ms | 99 ms | 1,912 ms | 1,309 ms |
| Home view with perturbation and 20,000 iterations | 294 ms | 125 ms | 294 ms | 814 ms |

The last row is the worst case: a large solid area, which tracing skips. Appearing sooner was worth more than finishing sooner. With limits of 100 and 50 ms, the deep place appeared after 159 ms.

**Left open:** the browser finishes a running reset before it takes a new view, and shows nothing until then.

### 2. An interrupted redraw starts over

Moved to [loose end 34](loose-ends.md#34-an-interrupted-redraw-starts-over) on 2026-12-28.

### 3. Antialiasing holds up a zoom in the browser

Moved to the [browser plan](browser-platform.md#zooming) on 2026-12-28.

### 4. Some points stay inside although they escape

Moved to [loose end 32](loose-ends.md#32-some-points-stay-inside-although-they-escape) on 2026-12-28.

### 5. Spikes when the iteration limit rises

*From the [HiDPI performance plan](complete/perturbation-and-hidpi-performance.md#quadratic-skips-2026-12-23).* The largest spikes of a deep zoom were frames where the limit rises by 25%. At `2.9e-33` the whole screen was inside color, so all 1.6 million points were calculated again (179 ms after the quadratic skips, without a frame budget).

**First step:** measure again with the GUI's budgets. Refinement has worked in slices of 10 ms at rest since `47f1325`, so this may be gone.

**Closed 2026-12-28:** refinement also keeps to a budget during a zoom since item 17. In a held zoom from `1e-40`, the longest frame took 14 ms, and `./dev bench zoom` found no change of the frame rate.

### 6. Distance estimation is refined point by point

Moved to [loose end 33](loose-ends.md#33-distance-estimation-is-refined-point-by-point) on 2026-12-28.

### 7. Cycle detection next to a waiting point

*From the [review of the formula branch](complete/user-formula-compiler.md#review-before-merging). Line numbers refer to commit `bcad8e7`.*

**Grade:** reported. Reasoned from the code, not measured.

**Where:** [zoom/rows.rs](../../crates/xaos-core/src/zoom/rows.rs) (lines 196 to 205) and [zoom/cols.rs](../../crates/xaos-core/src/zoom/cols.rs) (lines 239 to 248).

A new point is tested for cycles only if a neighbor is inside the set, because only points inside repeat. One of those neighbors is the previous point of the same row or column. Points are collected in two batches, one evaluated with cycle detection (`peri`) and one without (`batch`). Since the branch, a previous point that is still waiting in either batch counts as "not known to be inside".

In a run of inside points where the previous point is the only neighbor that says "inside", for example a feature thinner than the gap between rows that are already calculated, the first point goes to `peri` and waits. The next four see a waiting neighbor, go to the batch without detection and run to the iteration limit. Four of every five points, or eight of nine with eight lanes, then cost the full limit. `main` tested all but the first.

Which points get detection now also depends on how full the batches are, so on the number of lanes and on tiling. Samples differ only where cycle detection reports a cycle that isn't one.

**Tried 2026-12-28 and dropped:** a point that waits in `peri` counted as inside. A temporary test zoomed 20 steps without a deadline at 1600×1000 pixels, with limits of 5,000 and 20,000, into seven places, including the tip of the period doubling and the spike. No place got faster. Most changed by less than the measurement varies, and the place of item 17 got 2–5% slower. At most 25 points differed.

### 8. Keep or remove dynamic resolution

**Decided by the maintainer, 2026-12-29:** remove it before this branch is merged. The old commits keep the code in case it is needed again. The reasons are in the [browser plan](browser-platform.md#dynamic-resolution-will-be-removed). What to remove and what must keep working is item 7 of the UI refinements plan, `docs/plans/ui-refinements.md` on `main`.

### 9. Benchmarks for zooming

`./dev bench zoom` runs [zoom_lag.rs](../../crates/xaos-gui/src/gui/zoom_lag.rs), which drives the GUI's render worker. It reports the longest wait for a new picture in several deep zooms, the time until the picture is sharp, and the size of unfinished blocks at the cursor and overall. It takes about a minute. Before 2026-12-28, the numbers under [Finished](#finished) came from temporary programs.

**Dropped 2026-12-28:** two more workloads for `--speedtest-full`. `./dev bench zoom` covers deep zooms at this size, and what they feel like says more than the average frame.

### 10. Check on Linux

On the computer that showed the first problem, open `0Rfel1` and `Mand9`, zoom in and out for a few seconds and let go. The picture should sharpen until no doubled lines are left.

**Reported 2026-12-28:** the co-maintainer compiled the pushed code. It is much better, and the computation seems to finish after zooming in. During the zoom, something is still missing compared with XaoS. A video is to follow. The branch was shared after `f9caee5` was pushed, so the tested code should include the order of importance from `06068b7`. The cause is still to be found.

**2026-12-28:** the maintainer tried `1c531fa`, with items 13 and 15–18, on a Fedora computer with a Core i5-8400 and explored many different areas. Overall it runs great: a smooth experience on a fairly slow and old computer, without having to think about iterations. Chaotic areas are kind of slow, "but not that bad". Nothing was measured. The [x86-64 plan](x86-64-performance.md) is about the speed of the calculation, which limits those areas. The co-maintainer hasn't tried it yet.

**Approved 2026-12-29:** the co-maintainer tried the pushed branch on Linux, zoomed into the Mandelbrot set until the end at about `2.5e-250`, and wrote that the current version "looks really great" and that they are very happy with it. The day before, they had found that the wheel (item 11) behaves very similarly to the left button. They didn't mention the bands (item 13) again, so that they no longer fill in from the top is confirmed only by the maintainer. The bugs found in the [code review](#code-review-before-merging) came later and are still to be fixed.

### 11. The scroll wheel zooms in jumps

**Found 2026-12-28** in a recording by the co-maintainer, who said that something is missing during a zoom compared with XaoS. Whether this is what they meant isn't confirmed.

**Evidence:** the first 27 s are zoomed with the scroll wheel, in steps of 5.8% (a factor of 0.942). Several steps come within about 0.1 s, followed by a pause of about 0.3 s. The view stands still 85% of that time. The last 9 s contain long smooth zooms of 0.7–3.1 s, as with a held button.

**Cause:** `CanvasTools` in [tools.rs](../../crates/xaos-gui/src/gui/tools.rs) applies each notch of the wheel at once. In XaoS, the wheel acts like a held mouse button until 1 s after the last notch (`mouseButtons` and `wheelEvent` in `src/ui/mainwindow.cpp`), so the picture glides and the pauses between turns of the wheel disappear.

**Changed 2026-12-28 in `b43d699`:** notches of a wheel now drive the zoom of a held button until 1 s after the last one, so they speed up and slow down as in XaoS. A click, turning back or leaving the canvas ends it sooner. Trackpads send many small steps in points and still move the view directly. `a_wheel_zooms_smoothly_and_a_trackpad_directly` repeats the pattern of the recording: no frame changes the view by more than 1%, and there is no gap.

**Tried by the maintainer on Linux with a Core i5:** scrolling feels much more like the original. The steady speed felt slow to them, though, and they expect it to be a matter of taste. They also have a wheel that can spin freely, which should control the zoom by its momentum.

**Second mode, same day:** the preference "Zoom follows the mouse wheel" zooms as far as the wheel turns, at first 6% per notch. On the maintainer's Mac, 6% was far too fast with the notches off, and 1%, then the lowest value, worked reasonably well. macOS speeds up scrolling itself, and winit passes its distance on as notches. The slider now goes down to 0.1%. With that, 0.5% felt about right, so Macs start there. The way is spread over about 0.1 s, so notches don't jump. XaoS's way stays the default. `a_zoom_that_follows_the_wheel_goes_as_far_as_it_turns` covers it. The zoom center moved with the mouse while a wheel zoom went on, which the maintainer found counterintuitive. In both modes it now stays where the wheel last turned, and only the next notch moves it. XaoS follows the mouse here, so this is a deliberate difference. A held button still steers. `a_wheel_zoom_stays_where_the_wheel_turned` covers it. A slider for the gliding time alone was considered, but the speed would have stayed limited.

**Tried by the maintainer on the Mac:** the controls feel good. Linux is next.

**Decided by the maintainer:** the slider is temporary. It helps to find a good value for each platform. Then remove it and `wheel_step`, detect the platform, and keep only the choice between the two modes, smooth or notched.

| Platform | Default | Evidence |
| --- | --- | --- |
| macOS | 0.5% | Felt about right to the maintainer, who will use it for a while and try other platforms before deciding. It may be a matter of taste |
| Linux | 3% | The maintainer likes it on the Fedora desktop |
| Windows | 3% | Untested, taken from Linux because both report notches |

**Tried again by the maintainer on Linux, 2026-12-28:** following the wheel at 3% was a really good experience: rev up the free-spinning wheel and let its momentum guide the zoom. Doing that for long with the notches engaged would get tiring.

**Idea, the maintainer is thinking about it, so don't build it yet:** one slider from tight to floaty in place of both settings, set by taste. This would replace the decision above to keep only the choice between two modes.

**Check:** with a mouse that has a wheel, turn it several times with short pauses. The zoom should glide without stopping in between. Then check that it doesn't go on for too long after the last notch, and that turning back reverses it. Turn on "Zoom follows the mouse wheel" in Preferences and try the wheel with notches and spinning freely. It should follow the wheel at once, without jumps.

**Left open:** Chrome doesn't say whether a wheel or a trackpad scrolled, so a wheel still jumps there. Its large steps could be recognized by their size.

### 12. A zoom takes two undo steps

**Found 2026-12-28** while testing panning with both buttons. After a zoom with a held button, the first undo takes back only what the zoom coasted after the release, and the second one takes back the zoom. `CanvasTools` closes the undo step at the release, and `SessionController::undo` then stores the rest as a step of its own. Keep the step open until the zoom has come to rest. `left_and_right_switch_between_zooming_and_panning` expects two steps until then.

**Fixed 2026-12-28:** `SessionController::end_gesture` keeps the step open while the zoom coasts. A setting that changes meanwhile isn't part of it. `a_zoom_is_one_undo_step_with_what_it_coasts` and `left_and_right_switch_between_zooming_and_panning` cover it.

**Check (maintainer):** hold the button to zoom, release it and wait. One undo should return to the start.

### 13. Newly found bands fill in from top to bottom

**Reported 2026-12-28** by the co-maintainer, who finds it distracting. It may be what was missing for them during a zoom (items 10 and 11), but that isn't confirmed.

**Cause:** when the automatic iteration limit rises, `refine_interior_pixels` in [refine.rs](../../crates/xaos-core/src/zoom/refine.rs) calculates every inside point again, row by row from the top, for about 10 ms per frame. Boundary tracing isn't involved. The [fix for the limit at rest](#the-iteration-limit-stays-too-low-at-rest) made it more common, because the limit now also rises when a zoom stops. XaoS has no example to follow, because its limit doesn't change by itself.

**Measured** with a temporary test on the maintainer's Mac at 2560×1600, raising the limit by 24% to its target. "From the edge" counts what is left if a point is calculated only when a neighbor is outside the set, and then its neighbors in turn.

| View | Inside points | Changed | Time | Calculated from the edge | Changed points found |
| --- | --- | --- | --- | --- | --- |
| Seahorse valley, `1e-6` | 3,146,448 | 33,364 | 650 ms, 40 frames | 64,558 | 99% |
| Seahorse valley, `1e-7` | 1,968,683 | 169,672 | 511 ms, 36 frames | 214,168 | 95% |
| Place in the recording, `1e-4` | 1,060,992 | 165,633 | 216 ms, 15 frames | 290,612 | 99.8% |
| Place in the recording, `1e-6` | 3,584,053 | 1,870,287 | 834 ms, 47 frames | 2,121,073 | 97% |
| Place in the recording, `1e-9` | 4,096,000 (all) | 3,006,048 | 1,164 ms, 50 frames | 0 | None, there is no edge |

Seven other places with an edge took 4–38 ms in all, and the edge led to at least 98% of the changed points there. The same place at `8.1e-12` was also black all over and took 791 ms.

**Replay of the co-maintainer's recording, same day:** a temporary test sent its 39 s of views to the render worker at their original speed, on the maintainer's Mac at 2560×1600. The recording was made with an older build, but the views are the same.

- The limit rose 47 times, mostly in the short pauses between turns of the wheel.
- A fill was running for 23.7 of the 39 s. 33 of the 47 took longer than 100 ms, and the longest took 5.0 s.
- 26 of the 47 were still running when the next rise started them again from the top. So the lower part of the picture often had to wait through several fills.

The co-maintainer's computer is probably slower, so it should be worse there. A solution has to be compared with these numbers.

**Changed 2026-12-28:** the refinement now [starts where the change is most visible](../algorithms.md#time-sliced-interior-refinement): a coarse grid with a preview, then the edge of the inside area, then finer grids in a scattered order. Calculating outward from the cursor was considered. It would still have spent most of its time on points that don't change, and a front would have remained.

**Measured** in the same way, for a rise by 24%. "Shown" is when 90% of the changed points are no longer black, some of them as a coarse preview.

| View | Shown, before | Shown, after | Complete, before | Complete, after |
| --- | --- | --- | --- | --- |
| Seahorse valley, `1e-6` | 558 ms | 24 ms | 608 ms | 701 ms |
| Seahorse valley, `1e-7` | 465 ms | 71 ms | 505 ms | 568 ms |
| Recording, `1e-4` | 221 ms | 59 ms | 221 ms | 252 ms |
| Recording, `1e-6` | 632 ms | 95 ms | 824 ms | 920 ms |
| Recording, `1e-9`, black all over | 1,082 ms | 12 ms | 1,148 ms | 1,262 ms |
| Recording, `8.1e-12`, black all over | 703 ms | 26 ms | 760 ms | 847 ms |

The complete pass takes 11–15% longer, which was worth it. In the replay of the recording, the limit still rises almost as often as before the change, and many passes are still cut off by the next rise. That matters less now, because each pass starts with what is most visible.

`a_higher_limit_shows_first_where_the_picture_changes` checks both kinds of views after six frames that each get no more than the minimum.

**Check (maintainer and co-maintainer):** zoom into a place with large black areas, with pauses. New bands should appear all over the picture at once, coarse at first, and never from top to bottom.

**Follow-up, same day:** the maintainer found the first grid of 16 pixels too noticeable, so it is now 8 pixels. In the same measurement, 90% of the changed points show after 11–73 ms instead of 12–95 ms. How often the limit rises is now item 15.

**Second follow-up, same day:** the maintainer found that zooming feels responsive, but that the blocks of 8 pixels, though rarer, are still a bit distracting. The first grid is now 4 pixels. 90% of the changed points show after 11–86 ms, against 11–73 ms with 8 pixels, and the complete pass takes as long as before. The maintainer finds it pretty good on the Mac.

### 14. A first picture drawn in steps can keep shifted lines

**Found 2026-12-28:** `a_slow_first_picture_appears_coarse_and_is_completed` sometimes fails on a busy computer, in 7 of 72 runs with 24 at once. It failed as often before the change of item 13. Always the same 118 of 5,292 pixels differ, for `Magnet`.

**What differs:** row 0 of the finished picture has the values of row 1, and row 1 those of row 2. Row 2 and column 1 also differ in many places. So lines at the edge stay a pixel off after a first step that calculated only a few lines. They would be hard to see, but a finished picture shouldn't contain them, and the test makes CI unreliable.

**First step:** limit the first step to a few lines in the test, so that it always fails, and look at the positions that the rows are reused from.

**Cause, found the same day:** new lines before the first reused one were spaced from the position of the first line, not from one step before it. If a first step calculated only every eighth line, the ones before it ended up to a pixel off, and later frames reused them. The other edge was right. XaoS's `newpositions` does the same, but there it shows only in motion.

**Fixed** in `interpolate_fresh_coords` in [zoom/dp.rs](../../crates/xaos-core/src/zoom/dp.rs), a deliberate difference from XaoS. In the reproduction, all lines are now in place, and 8 instead of 118 pixels differ, from rounding. `a_picture_that_starts_with_few_lines_ends_with_all_in_place` always failed before.

### 15. The automatic limit is often too low

**Reported 2026-12-28** by the maintainer: the limit rises too often, is sometimes too low so that it has to be raised by hand, and the manual limit shouldn't end at 50,000.

**Cause:** the limit was a formula of the depth, but places at the same depth need very different limits. Measured by doubling the limit until less changes:

| View | Needs, compared with the formula |
| --- | --- |
| Home, elephant valley, a spike, several deep places | No more |
| Recording, `1e-4`, `1e-6`, `1e-9` and `8e-12` | 2–4 times as much. At `1e-9`, 27% of the picture was wrongly black |
| Seahorse valley, `1e-7` | 8–16 times as much |

**Rejected: a steeper formula**, 250 instead of 40 per doubling of the depth. It still missed the seahorse valley and gave deep places far more than they need. The maintainer tried it and found that pictures take longer to sharpen. Most of that turned out to be item 16.

**Changed 2026-12-28:** the formula is only the start, in steps of 1.5. Then the limit [follows the picture](../algorithms.md#adaptive-iteration-scaling), on the screen and in exports. The manual limit goes up to 2,000,000. The automatic one still ends at 50,000.

**Measured** on the maintainer's Mac:

- The test takes 2–14 ms in views at rest with many inside points, less than 2 ms in the others, and up to 4 ms in a zoom. One thread, as in the browser, wasn't measured.
- In the replay of the recording at 2560×1600, the limit rose 4 times instead of 47, and a fill was running for 12.1 instead of 23.7 of the 39 s. The longest fill got longer, 8.4 instead of 5.0 s, because the last limit is 12,000. That is mostly time for points that stay black, since a fill starts with what changes.
- Two thresholds, 2% for a rise and 0.5% for a fall, are first guesses.

`the_automatic_limit_follows_the_picture`, `an_automatic_limit_rises_to_what_the_picture_needs` and the unit test in [limit.rs](../../crates/xaos-core/src/zoom/limit.rs) cover it.

**User formulas, same day:** a temporary test zoomed into six views of five user formulas at 2560×1600 on the Mac, with twice the speed of a held button, before and after items 13–18. They stay responsive but get coarser, because the higher limits show more detail:

| Formula | Longest frame, before | After | Widest blocks, before | After | Limit, before | After |
| --- | --- | --- | --- | --- | --- | --- |
| `z^2+c`, the place of item 17 | 31 ms | 52 ms | 1.3 px | 7.9 px | 1,645 | 48,000 |
| `z^2+c+0.1*sin(z)` | 57 ms | 91 ms | 5.7 px | 9.4 px | 1,781 | 6,000 |
| `sin(z)*c`, starting at 1 | 71 ms | 65 ms | 3.9 px | 7.6 px | 1,781 | 3,000 |
| `z^3+c` | 29 ms | 36 ms | 1.9 px | 2.9 px | 1,781 | 4,500 |

`tan(z-1)^2+c+1` stayed fast. The first needs more than 20 s to become sharp, and the second about 19 s or more. At first, one test of the limit held up a zoom by up to 81 ms. During a zoom it now uses a quarter of the points, and takes at most 21 ms. In the fast zoom of item 17, 21% was black near the end instead of 15%, in one run each, so it may find a limit a little later.

**Check (maintainer):** zoom into the places where the limit had to be raised by hand. After stopping, the missing detail should appear by itself, in one step.

### 16. Deep pictures were drawn three times

**Found 2026-12-28** while looking for the slow sharpening of item 15. The deep place of `./dev bench zoom` took 1.4 s with a limit of 3,867 and 7.2 s with 5,063, although no point there needs more than 4,312.

**Cause:** with the higher limit, the reference orbit escapes before a few of the points do. Then the whole picture was calculated again with another reference, up to three times. With the lower limit, the reference reached the limit first and counted as good enough.

**Measured** with a temporary test, comparing the picture with exact arithmetic after one and after three attempts. Of 14,650 random and chosen views, 26 were drawn again, all of them around the place above. On a grid of 169 points in each, 622 points in all were wrong after one attempt and 639 after three. The redraws took 1.86 s instead of 0.65 s and helped nothing. In a chaotic view some points outlive every reference.

**Changed:** the rule that user formulas already had now holds for the built-in ones too, except in Julia mode. A redraw needs a point that never escapes, or one that takes four times as long as the reference. The deep place is sharp after 1.3–1.6 s with any limit. In `./dev bench zoom`, a deep zoom is sharp 0.05–1.5 s after short pauses, 0.15 s after long ones and 0.24–0.28 s after zooming out (two runs), instead of 4.7, 5.1 and 5.6 s. `points_that_live_a_little_longer_than_the_reference_cause_no_redraw` covers it.

**Not covered:** Burning Ship and `Mbar` follow the new rule as well. Their redraws were compared with exact arithmetic [earlier](loose-ends.md#9-settled-retries-trace-formulas-that-boundary-tracing-excludes), in 13 views and with the same result, but not again now.

### 17. Black areas wait until the zoom has caught up

**Reported 2026-12-28** by the maintainer, zooming with the trackpad to `-0.302798506076897 0.6220923188388028 7.586817e-5`: the refinement seemed to start only after the zoom had caught up. Chaotic places like this one are the hardest in general.

**Cause:** the refinement ran only in frames that had finished all their new lines. Here no frame does, neither in the zoom nor for seconds after it.

**The place is expensive:** the high limit is needed. With 1,500 iterations 77% of the picture is black, with 12,000 30%, and with 48,000 3%. A point outside then takes 9,100 iterations on average.

**Changed:** a frame that can't finish its lines now gives a [third of its time](../algorithms.md#time-sliced-interior-refinement) to the refinement.

**Measured** with a temporary test on the maintainer's Mac at 2560×1600, zooming in from the home view with the budgets of the GUI. "Black" is the share of the picture that is black but shouldn't be. The fast zoom has 4 times the speed of a held button.

| To the place above | Held, before | Held, after | Fast, before | Fast, after |
| --- | --- | --- | --- | --- |
| Black near the end of the zoom | 13.7% | 4.3% | 32.4% | 15.0% |
| Below 2% black, after stopping | 2,985 ms | 261 ms | 2,602 ms | 635 ms |
| Time per frame near the end | 29 ms | 33 ms | 29 ms | 32 ms |
| Average block width near the end | 3.2 px | 3.6 px | 5.8 px | 6.5 px |
| All lines there, after stopping | 7.9 s | 8.4 s | 8.9 s | 9.4 s |

With batches of a fixed size, the held zoom had only 2.3% black, but its frames took 42 ms. In the place of the recording, the changes were small.

**Still slow:** the picture takes 8–9 s to become completely sharp, because of the number of iterations. That takes faster arithmetic, not another order.

`a_zoom_that_cannot_keep_up_still_fills_in_black_areas` covers the change.

### 18. Inside colors mixed two iteration limits

**Reported 2026-12-28** by the maintainer, as weird behavior with inside coloring modes in a build with items 13–17. What they saw exactly isn't recorded.

**Reproduced** with a temporary test that zooms with `ZMag` and `DecompositionLike`, and compares the finished picture with new calculations at the same limit:

- After zooming out of the place in item 17, 12% of the inside points kept the colors of an earlier limit. The version before items 13–17 had none, because its limit didn't fall there.
- After each rise in a zoom, dots and lines in other colors covered the inside until the refinement was done. Reading the old code suggests that it mixed the colors as well, from top to bottom.
- Exports could have found another limit than the screen, and with it other colors.

**First attempt, replaced the same day:** with these modes the limit depended only on the depth, stayed the same during a zoom, and changed at rest together with the whole picture. It worked, but needed special cases in the renderer, the engine and the export.

**Changed**, as the maintainer proposed: these modes [switch the automatic limit off](../algorithms.md#adaptive-iteration-scaling). The session replaces it with a fixed one, which the Inspector shows as Manual, and `+` and `-` change it. The special cases are gone. A deep zoom now needs a higher limit by hand.

`inside_coloring_fixes_the_automatic_limit` covers it. The new tooltip was translated without a check by native speakers.

**Check (maintainer):** choose an inside coloring mode. The limit should switch to Manual without a change of the picture outside, and the colors inside should stay the same while zooming. With `Zero`, Auto should come back.

### 19. The frame rate of a zoom jumps

**Reported 2026-12-28** by the maintainer: at full screen on a 13" MacBook Air (M3), a zoom sometimes hitches, and it is really annoying when the rate teeters between 30 and 60 pictures per second. They asked for hysteresis.

**Causes**, found by simulating the GUI with a held button on a 60 Hz clock at 2560×1600:

- A frame could calculate for 20 ms, but the display refreshes every 16.7 ms. Frames of 22 ms were shown after one refresh or two, in turn.
- Each step covered at most 1/60 s, so the zoom slowed down with the rate. XaoS uses the time that passed (`uih->mul`). This was an unintended difference.
- Zooming out at a high limit ignored the deadline. The two outermost rows were calculated first, by a single thread, and then at least 8 lines at once. At a limit of 50,000 a frame took about 100 ms.
- An unfinished frame was continued at once, so the next step of the zoom had to wait.

**Changed:** [frame pacing](../architecture.md#frame-pacing) fits the deadline to the display and changes the rate with hysteresis. Steps cover the time that passed. With a deadline, the outermost lines have no pass of their own, both edges come first in the queue, and slow lines are calculated in smaller groups.

**Measured** in single runs. "Changes" tells how often per second a picture stayed longer or shorter than the one before:

| Held zoom | Changes, before | After | Speed, before | After |
| --- | --- | --- | --- | --- |
| Out of `jbl-2612-0`, from `1e-84` | 21.7 | 0–5 | falls to 60% | 100% |
| Out of the place of item 17 | 5.8, at under 10 pictures per second | 4–5 | 20% | 100% |
| Into a deep view, from `1e-40` | 5.2 | 0.4–2.4 | 80–100% | 100% |

Half the time per frame costs little detail, because there are more frames. The largest difference was at the place of item 17 zooming in, where blocks are 1.46 pixels wide on average instead of 1.31. Near the cursor nothing changed.

`./dev bench zoom` now reports both numbers. The tests in [frame_pace.rs](../../crates/xaos-gui/src/gui/frame_pace.rs), `a_zoom_keeps_its_speed_at_a_lower_frame_rate` and `both_edges_come_first_if_new_parts_appear_there` cover the change.

**Left open:** the simulation leaves out the graphics card and most of the interface. Steps of a trackpad or wheel aren't held back to a lower rate, so there the rate could still change if frames need more than one refresh. The place of item 17 still switches between 60 and 30 pictures per second now and then.

**Confirmed 2026-12-28** by the maintainer on the MacBook Air: the frame pacing is perfect now, also in a fast zoom out of `jbl-2612-1` from `2.7e-61`. Linux and displays with other refresh rates haven't been tried.

**Follow-up 2026-12-29, Windows:** on a 4K display at 60 Hz (Ryzen 7 5800X3D, 16 threads), the maintainer saw the rate teeter between 30 and 60 again, and chaotic places took long to get sharp at rest without using the whole processor.

- At rest, about half of each frame went to showing the picture. Frames that go on with an earlier one now calculate for up to 50 ms and end early for any request.
- At high limits, batches of 512 points were split into 8 shares, too few for 16 threads. The shares now depend on the number of threads.
- The zoom was jerky mainly because of the interface thread, which `FramePace` doesn't measure. It converted each picture for 8 ms and created a new texture for it. Now the render threads write the image that `egui` uploads, and the texture is reused.

| Zoom in at 3840×2123, traced in the real app for 11 s | Before | After (two runs) |
| --- | --- | --- |
| Pictures per second | 36 | 59, 58 |
| Changes of the rate per second | 11.1 | 2.0, 2.0 |

The zoom was still jerky now and then at `-0.7362420518579317 -0.1672820629293146`. Causes, found by tracing the real app there:

- Whenever the view had shrunk to 0.6 of its size, about once per second, the engine copied all samples for a keyframe. At 4K that took 22 ms. Zooms never use these copies, only large jumps do, so they are now made at rest.
- After such a hitch, one step covered all the lost time, which looked like a surge. Now the next steps share it.
- The rate fell after a few frames that were 0.2 ms late, and rose again after a second. The maintainer asked for 60 pictures per second as long as possible, and then for 30 until 60 is reliable. [Frame pacing](../architecture.md#frame-pacing) has the new rules.
- One thread filled the gaps of unfinished frames, which took 3.2 ms in dense places. Now all threads do it, in 0.8 ms.

| Zoom in there from a span of 0.05, 18 s at 3840×2123 | Before | After (three runs) |
| --- | --- | --- |
| Changes of the target rate | 3 | 0, 0, 0 |
| Pictures that stayed for more than one refresh | 281 of 897 | 4, 1 and 2 of about 1,090 |

In the place of item 17, the rate fell once and then stayed at 30.

**Simplified the same day:** the first version of the new rules also counted late frames, went easy on the first frames of a zoom, and waited longer after each failed try. Without these three parts, the same traces of 14 s were no worse:

| 3840×2123 | Changes of the target rate, first version | Simplified |
| --- | --- | --- |
| Into the place above, three runs | 0, 2, 0 | 0, 0, 0 |
| Out of it, from a span of `3.8e-6` | 0 | 0 |
| Into the place of item 17 | 1 | 1 |

So few runs can't show that the simplified rules are better. The maintainer tried them on Windows: not perfect, but not noticeably worse than before.

After a held zoom out of the place of item 17 at 3840×2160, the picture was sharp after 6.6 s instead of 11.8 s, in single runs.

**Check (maintainer), on other computers:** at full screen, hold the button to zoom out of `jbl-2612-0` and of the place of item 17, and zoom by trackpad as well. The zoom should keep an even speed without hitches. Slow places now zoom faster than before.

### 20. Zooms are jerky on an older Linux computer

**Reported 2026-12-29** by the maintainer: zooms are very jerky on their Linux computer, even with the first, more complicated version of the rules in item 19. It is almost 10 years old and has a 1440p display. The commit and the place of that report aren't recorded.

**The goal,** in the maintainer's words for item 19: never go back and forth between 30 and 60 during a held zoom. Keep 60 as long as possible, then stay at 30 until 60 is reliable again. A zoom that surges forward is what distracts them.

**Tried on the Windows computer:** the app limited to 4 cores of the Ryzen 7 5800X3D, in a 1440p window, zooming in for 14 s. This didn't reproduce the problem.

| | 4 render threads | 3 render threads |
| --- | --- | --- |
| `-0.7362420518579317 -0.1672820629293146`, two runs: pictures that stayed too long, of about 850 | 0, 1 | 7, 6 |
| Place of item 17, one run: changes of the target rate | 2 (to 30, and back after about 3 s) | 1 (to 30) |

So keeping a core free for the interface doesn't help there. These cores are much faster than those of the Linux computer, and the graphics card, driver and desktop differ too.

**Possible causes, none confirmed:**

- **Frames are too slow for any steady rate.** The rate goes no lower than about 50 ms per picture (`LONGEST_INTERVAL`), and calculating lines gets at least 5 ms (`MIN_BUDGET`). At 4K on 16 threads, copying took 3.7 ms, coloring 2.1 ms and packing 2.0 ms of each frame, even without new lines.
- **The interface thread or the graphics card is too slow.** `FramePace` measures neither. This was the main cause at 4K on Windows.
- **The desktop lets the app draw at irregular times,** so that the steps of the zoom are irregular too.

**Measured on the Linux computer, 2026-12-29,** at `110abce` with temporary code: a Core i5-8400 (6 cores, no hyper-threading) with its built-in UHD Graphics 630, DDR4-2133 memory, and a 2560×1440 display at 75 Hz. Fedora 44, KDE on Wayland, power profile "balanced".

- **The real app is jerky only in a large window.** It zoomed by itself into `-0.7436438870371587 0.13182590420531197`, an easy place, in one run per size. At 1280×775 it showed 74 pictures per second, and almost all stayed for one refresh. Maximized, at 2560×1343, it showed 30, which stayed for 1–7 refreshes. The interface itself drew at irregular times, 60 instead of 75 times per second.
- **The processor lowers its clock in the middle of a zoom.** In the simulation of `./dev bench zoom`, set to 75 Hz and 2560×1300, it mostly fell to 800 MHz, the lowest there is. It isn't heat: 43 °C after the runs, and the processor never throttled. A likely reason is that a zoom works in short bursts with pauses.
- **A busy core prevents it.** With a busy loop beside the simulation, or with a render thread that doesn't sleep between the frames of a zoom, the clock stayed at 3.8 GHz.

| Simulated zoom, 75 Hz | Time per frame, near the end | Changes of the rate per second |
| --- | --- | --- |
| Easy place, as it is (two runs) | 21.2, 10.4 ms | 3.6, 2.0 |
| Easy place, render thread stays awake (two runs) | 9.6, 9.6 ms | 0.4, 0.6 |

The clock stayed at 2.8 GHz in the second run of the first row. In the place of item 17, single runs had 10.0 and 5.3 changes per second zooming in, and 8.1 and 3.1 zooming out.

**Confirmed in the real app the same day,** with the self-driven zoom above, maximized, two runs each:

| | As it was | Render thread stays awake |
| --- | --- | --- |
| Clock of the fastest core | 1.2, 1.4 GHz | 3.8, 3.8 GHz |
| Time per frame (median) | 25, 22 ms | 14, 14 ms |
| Pictures per second | 28, 31 | 42, 41 |
| Pictures that stayed for 4 or more refreshes | 44, 38 | 0, 2 |
| Processor time of the app, in cores | 3.3, 3.3 | 3.5, 3.3 |

**Two more causes** were left in the runs that stay awake:

- **Showing a picture takes longer than one refresh at this size.** At one picture per refresh, the interface missed 55% of the refreshes that followed a new picture. `FramePace` didn't notice and kept that rate for over 5 s. At two refreshes per picture, it missed 2–3%.
- **Pictures appeared as soon as they were ready.** At two refreshes per picture, frames took 14–15 ms, about one refresh of 13.3 ms. So pictures stayed for 1, 2 or 3 refreshes at random.

**Changed:** the render thread stays awake during a zoom on Linux, refreshes that are missed too often lower the rate, and pictures that are ready early wait for their turn. [Frame pacing](../architecture.md#frame-pacing) has the rules, and the tests in [frame_pace.rs](../../crates/xaos-gui/src/gui/frame_pace.rs) cover the last two.

**Measured with all three changes,** in the real app, maximized, zooming by itself for 11 s:

| | Pictures per second | How long they stayed | Changes of the target rate |
| --- | --- | --- | --- |
| Easy place, before (two runs) | 28, 31 | 1–8 refreshes | 1, 1 |
| Easy place, after (two runs) | 37, 37 | 2 refreshes, except for 2 of 369 in each run | 1, 1 at the start |
| Into the place of item 17, after | 30 | 2, later 3 | 2 |
| Out of it, after | 30 | 3, later 2, once 4 | 3 |

A first version fell to 25 pictures per second in the easy place. It also counted missed refreshes during which the picture should stay anyway, and the clock counted drawings of the interface instead of refreshes, so steps came late after a miss.

**Checked by the maintainer, 2026-12-29,** on the Linux computer with `315919c`: not perfect, but definitely better than before. They doubt that more can be asked of a computer this old.

**What to expect:** maximized on the Linux computer, hold the button to zoom in and out, in an easy place and in that of item 17. The rate may fall once from 75 to 37.5 pictures per second and should then stay there. The changed rate control needs a check on macOS and Windows too, see [item 21](#21-check-the-clock-and-the-frame-pacing-on-macos-and-windows). The browser build wasn't compiled there, but [passed its check](#21-check-the-clock-and-the-frame-pacing-on-macos-and-windows) on a Mac.

**Does the clock fall on other systems too?** At first, it was seen only on this computer, so staying awake was limited to Linux as a precaution. A Mac turned out to be affected too, and it is a preference now. `./dev bench clock` compares both ways of waiting. [Item 21](#21-check-the-clock-and-the-frame-pacing-on-macos-and-windows) tells how to find out.

| `./dev bench clock` on the Core i5-8400, three runs each | Time per frame | Clock, mostly |
| --- | --- | --- |
| Sleeps between frames | 10.5, 18.7, 12.9 ms | 0.8–3.8 GHz |
| Stays awake | 9.1, 9.1, 9.5 ms | 3.8 GHz |

The drop comes and goes: in another set, right after the tests, two of the three runs that sleep stayed at 3.8 GHz. So run it at least twice, after a minute of rest, before deciding that a system isn't affected.

**60 Hz measures better than 75 Hz, but doesn't look better.** The maintainer set the display to 59.95 Hz, watched these zooms and found neither rate better than the other. The same zooms at `315919c`, maximized, one run per row:

| | Pictures per second at 75 Hz | At 60 Hz | How long they stayed at 60 Hz |
| --- | --- | --- | --- |
| Easy place, first run | 37 | 51 | 1 refresh, 17% of them 2, mostly after the rate fell |
| Easy place, second run | 37 | 56 | 1 refresh, 7% of them 2 |
| Into the place of item 17 | 30 | 31 | 2 refreshes after 1.5 s |
| Out of it | 30 | 30 | 2 refreshes, all 296 |

The interface no longer missed a refresh after a new picture, so uploads fit into 16.7 ms but not into 13.3. Calculation is the limit now: a frame takes 14 ms in the easy place, and about 1 in 20 takes over 19 ms. In the first run, the rate fell to 30 after 8.5 s of zooming.

**What makes those frames late:** mostly the refinement after a rise of the iteration limit. It took 4–5 ms on average in frames of over 16.7 ms, and almost nothing in the others. New lines took 1 ms more. Giving the refinement less time in frames without room could avoid that. Not started, and it may not be noticeable either.

**Left open:** at 1440p, 75 pictures per second are out of reach here while uploads take this long. The graphics chip ran at about 400 of 1,050 MHz.

**The original next steps** (1 and 3 are done, 4 mostly, and 2 only in an easy place):

1. Record the processor, graphics card, display resolution and refresh rate, kind of session and commit.
2. The maintainer holds a zoom at the usual window size and then in a window of about a quarter of that area, in an easy place and in that of item 17. If only the small window is smooth, it is a matter of speed. If both are equally jerky in an easy place, suspect the desktop.
3. Run `./dev bench zoom` with nothing else running. It leaves out the graphics card and most of the interface. If it is steady while the app is jerky, the cause is in one of those.
4. If that doesn't settle it, trace the real app. If phases 1 and 2 of [performance telemetry](performance-telemetry.md#implementation-phases) are done, use `--trace`. Otherwise use temporary code, which isn't committed:
   - Let the app zoom by itself from 2.5 s after the start and close after about 17 s. Tell the maintainer before a window opens. `--goto RE IM SPAN` chooses the place.
   - In [app.rs](../../crates/xaos-gui/src/gui/app.rs), print for each frame of the interface the time since the last one, the time in `poll_render_worker`, `cpu_usage` from `eframe`, and whether a new picture arrived. For each step of the zoom, print the time that it covers.
   - In [render_native.rs](../../crates/xaos-gui/src/gui/render_native.rs), print what goes into `pace.record` and the resulting `refreshes`.
   - Compare the refreshes between pictures with the target. If pictures are late although the frames were on time, the render thread isn't the cause.

**Possible fixes, depending on the cause:**

- Merge coloring and packing into one pass, which might save about 2 ms per frame at 4K.
- If the rate goes back and forth, make `ROOM_FOR` longer first. The removed rule that waited twice as long after each failed try is in `37c030c`.
- Draw at a lower resolution during a zoom. That costs sharpness, so the maintainer decides. [Item 8](#8-keep-or-remove-dynamic-resolution) removes an earlier version of this.

### 21. Check the clock and the frame pacing on macOS and Windows

**Added 2026-12-29.** The MacBook Air and the Windows computer are done. The preference of step 5 is built, and the maintainer confirmed it on Windows.

**Background:** [item 20](#20-zooms-are-jerky-on-an-older-linux-computer) made zooms steady on an older Linux computer with three changes:

| Change | Runs on | Question here |
| --- | --- | --- |
| The render thread stays awake between the frames of a zoom, because the processor lowered its clock in the pauses | Linux only | Would it help here too? The answer decided the default of the preference (step 5) |
| If the interface misses too many refreshes, each picture stays for one refresh more | All desktops | Did it make anything worse? |
| A picture that is ready early waits for its turn | All desktops | Did it make anything worse? |

**Step 1: record the computer.** Processor, graphics, display resolution and refresh rate, system version, commit, and the power setting: "Power mode" on Windows, or "Low Power Mode" and plugged in or on battery on a Mac. The computers so far were a 13" MacBook Air (M3), and a Ryzen 7 5800X3D with a 4K display at 60 Hz on Windows.

**Step 2: compare the clock.** Close other programs, let the computer rest for a minute, and run this at least twice, because the drop comes and goes. On a laptop, do that both plugged in and on battery.

- macOS: `./dev bench clock`
- Windows: `py -3 dev bench clock`

This benchmark opens no window, needs no administrator rights and takes about 45 seconds after compiling. It zooms into an easy place at 2560×1600 pixels, three times each with a render thread that sleeps and one that stays awake. On the Core i5-8400 with Linux, sleeping took 10.5–18.7 ms per frame at 0.8–3.8 GHz, and staying awake 9.1–9.5 ms at 3.8 GHz.

- **Staying awake is clearly faster in most pairs, with a higher clock:** the system is affected.
- **Both look the same in every run:** it isn't, and staying awake would only use power.
- **Faster at the same clock:** something else helps, such as waking up sooner. Say so instead of calling it the clock.
- **The clock is an estimate** from multiplications that wait for each other, on the core of the render thread. On a Mac, a low value can also mean that the thread ran on an efficiency core. For a second opinion, watch `sudo powermetrics --samplers cpu_power` on a Mac, or the speed in the Task Manager on Windows.

**Step 3: watch and measure zooms in the real app.** This makes the same eight runs as on the Mac:

- macOS and Linux: `python3 tools/zoom-trace/run.py`
- Windows: `py -3 tools/zoom-trace/run.py`

[run.py](../../tools/zoom-trace/run.py) builds `315919c` with [temporary code](../../tools/zoom-trace/trace.patch) in a separate worktree, `target/zoom-trace`. The first build took over 2 minutes on the Mac. Then a maximized window opens for each run, zooms into the center for 10 s, rests for 2 s, zooms out for 10 s and closes itself. All eight take about 4 minutes. Close other programs first, watch, and don't touch the computer meanwhile. Each window should be in the foreground 100% of the time.

| Name | Place | Order of the runs |
| --- | --- | --- |
| `easy` | `-0.7436438870371587 0.13182590420531197 2.5` | Sleeps, stays awake |
| `item19` | `-0.7362420518579317 -0.1672820629293146 0.05` | Stays awake, sleeps |
| `item17`, which is hard | `-0.302798506076897 0.6220923188388028 0.05` | Sleeps, stays awake, stays awake, sleeps |

Add a name to run only that place, for example to repeat one that varies. At the end it prints a table for step 4. "Late" are pictures that stayed for more refreshes than the target. `clean` instead of a name removes the worktree.

**The maintainer notes** for each run whether it looked smooth and whether anything jumped or surged. Then hold the mouse button by hand in one place too, with `./dev run --goto` or `py -3 dev run --goto` and the place, because the self-driven zoom doesn't test the mouse.

**Signs of a problem:** the target rises to 2 or more early in a zoom that used to stay at 60 pictures per second. After that it stays there until the size of the picture changes or a zoom starts at least a minute later. On Windows at 4K before the change, 4, 1 and 2 of about 1,090 pictures were late in the place of item 19. For a comparison by eye, `110abce` is the last commit without the change. The script can't measure that one.

If the rate falls without need, print when `FramePace::display_is_late` is called. `TOO_MANY_MISSED` and `TRUST_DISPLAY_FOR` in [frame_pace.rs](../../crates/xaos-gui/src/gui/frame_pace.rs) set how easily it falls and for how long.

When this item is closed, delete `tools/zoom-trace`.

**Step 4: record the results** in this table, with the date and commit, and what the maintainer saw in step 3. Put the table from the script and the computer from step 1 below it, as for the MacBook Air.

| Computer and power | Sleeps: time per frame, clock | Stays awake: time per frame, clock | Zoom in the app |
| --- | --- | --- | --- |
| Core i5-8400, Linux, balanced | 10.5, 18.7, 12.9 ms, 0.8–3.8 GHz | 9.1, 9.1, 9.5 ms, 3.8 GHz | Definitely better, not perfect |
| MacBook Air M3, plugged in | 4.4, 4.4, 4.4, 4.4, 4.2, 4.2 ms, 1.6–3.0 GHz | 2.7, 2.6, 2.8, 2.7, 2.7, 2.6 ms, 3.6–4.0 GHz | Not repeated, except for the easy place: steady at 60 |
| MacBook Air M3, on battery | 4.3, 4.7, 4.3, 4.4, 4.4, 4.3 ms, 1.4–2.6 GHz | 2.6, 2.5, 2.5, 2.5, 2.5, 2.5 ms, 3.8–4.0 GHz | Steady at 60 in traces both ways. The maintainer saw them as perfectly smooth |
| Ryzen 7 5800X3D, Windows, High performance | 2.2, 2.1, 2.4, 2.3, 2.4, 2.4 ms, 1.9–3.6 GHz | 2.2, 2.1, 2.1, 2.1, 2.1, 2.1 ms, 2.2–4.4 GHz | Very smooth, except for noticeable hitching in the place of item 17 |

**MacBook Air, 2026-12-29,** at `315919c`: Apple M3 with 4 performance and 4 efficiency cores, 16 GB, built-in 2560×1664 display, macOS 27.2.1, on battery at 92%, Low Power Mode off. Two sets of three pairs, each after a minute of rest. An editor and a browser stayed open. Two sets plugged in gave the same picture.

- **This system is affected.** Staying awake was faster in all twelve pairs, by about 40%, with a higher clock.
- **The reason for the low clock is open.** The thread may have run on an efficiency core instead of a slowed performance core. `powermetrics` wasn't run.

**In the real app, the same day,** on battery at 87–89%, at `315919c` with the temporary code of step 3. The maximized window drew about 2778×1782 pixels, more than the display has, because macOS scales it down. Each run zoomed into the center for 10 s, rested for 2 s and zoomed out for 10 s.

| Place, runs each way | | Late pictures | Time per frame (median), in / out | Clock (median) | Processor time of the app |
| --- | --- | --- | --- | --- | --- |
| Easy, 1 | Sleeps | 1 of 1,192 | 5.2 / 5.0 ms | 2.8 GHz | 45.8 s |
| | Stays awake | 1 of 1,193 | 4.2 / 4.0 ms | 3.6 GHz | 52.5 s |
| Item 19, 1 | Sleeps | 0 of 1,194 | 7.0 / 7.4 ms | 3.3 GHz | 63.4 s |
| | Stays awake | 0 of 1,194 | 6.6 / 7.3 ms | 3.6 GHz | 70.4 s |
| Item 17, 2 | Sleeps | 10 of 2,379 | 12.6, 12.5 / 12.7, 12.5 ms | 3.2 GHz | 98.1, 98.1 s |
| | Stays awake | 11 of 2,378 | 12.5, 12.6 / 12.6, 12.5 ms | 3.6 GHz | 103.3, 103.8 s |

- **The maintainer watched all eight runs** and found them perfectly smooth. Zooms on this Mac always were.
- **The new rate control does no harm here.** The target stayed at 60 pictures per second in all eight runs, and the interface never asked for a lower one.
- **Staying awake gains nothing visible on this Mac.** Late pictures are equally rare. Frames were about 1 ms faster in the easy place, which has time to spare, and no faster in the hard one.
- **It costs 5–15% more processor time.** Its effect on the battery wasn't measured.
- **The clock drops less than in the benchmark,** perhaps because the real interface keeps the processor busier. So `./dev bench clock` alone doesn't show whether people would notice a gain.

**Windows, 2026-12-29.** Ryzen 7 5800X3D (8 cores, 16 threads), GeForce RTX 3080 Ti, 64 GB, 3840×2160 at 60 Hz, Windows 11 Pro 26H2 (build 26300), power plan "High performance". The clock was compared at `e2a72f8`, with two sets of three pairs, each after a minute of rest. Several other programs stayed open.

- **The clock falls here too, but that hardly matters.** Staying awake saved at most 0.3 ms per frame. The usual power plan, "Balanced", wasn't tried.

**In the real app,** with step 3 at `315919c`, drawing 3840×2017 pixels. The processor time wasn't recorded.

| Place | | Late pictures | Time per frame (median), in / out | Clock (median) | Target |
| --- | --- | --- | --- | --- | --- |
| Easy | Sleeps | 1 of 1,193 | 9.7 / 9.6 ms | 3.6 GHz | 60 |
| | Stays awake | 0 of 1,192 | 9.8 / 9.7 ms | 4.4 GHz | 60 |
| Item 19 | Stays awake | 2 of 1,192 | 11.1 / 11.2 ms | 4.4 GHz | 60 |
| | Sleeps | 5 of 1,014 | 11.3 / 11.3 ms | 3.6 GHz | 60, then 30 after 4.2 s. Out at 60 |
| Item 17 | Sleeps | 4 of 706 | 13.0 / 24.1 ms | 3.6 GHz | 60, then 30 after 3.8 s. Out at 30 |
| | Stays awake | 7 of 691 | 20.3 / 24.2 ms | 4.4 GHz | 60, then 30 after 3.4 s. Out at 30 |
| | Stays awake | 5 of 719 | 12.6 / 24.2 ms | 4.4 GHz | 60, then 30 after 4.3 s. Out at 30 |
| | Sleeps | 6 of 705 | 13.0 / 24.2 ms | 3.6 GHz | 60, then 30 after 3.8 s. Out at 30 |

- **The maintainer** found the zooms very smooth, but noticed hitching in the last place. A zoom by hand felt good.
- **Staying awake didn't prevent the hitches.** They came both ways, and about as often.
- **Where the hitches are:** three or four pictures were late in the second before the rate fell to 30, or two in one run. After that, one picture stayed for 3 refreshes in some zooms. Two zooms out began with one that stayed for 3 or 4, after a frame of 42 or 52 ms. Apart from the start of a zoom and the moment of the drop, nearly all steps of the zoom matched the time that their picture stayed.
- **The rate fell because of slow frames, not because of the display.** The interface missed no refreshes in the 0.8 s before any of the drops. The logged time per frame leaves out 2–3 ms that `FramePace` counts. With them, its average passes the limit at the moment of the drop in all five runs.
- **In the place of item 17** the drop is justified: frames took 13–15 ms before it, plus those 2–3 ms.
- **In the place of item 19** a burst of about 12 frames of 15–22 ms caused it, in one of two runs. The rate then stayed at 30, because frames of 13 ms leave too little room. Whether the refinement after a rise of the iteration limit causes such bursts, as on the [Linux computer](#20-zooms-are-jerky-on-an-older-linux-computer), wasn't measured here.

**Step 5: make it a preference.** **Decided by the maintainer and built, 2026-12-29.** "Keep the processor awake while zooming" is a checkbox in the preferences on every desktop. It is on by default on Linux and off elsewhere, because the Linux computer gained a lot, and zooms on the Mac and on Windows were no smoother with it. Nobody has measured the power it uses.

- It is saved as `stay_awake` in `config.toml`, not in scenes, links or undo, because it describes the computer and not the picture.
- A change takes effect in the next frame. With fewer than 4 threads, the checkbox is disabled.
- `./dev bench clock` still compares both ways, whatever the setting is.
- [Frame pacing](../architecture.md#frame-pacing) and the [user guide](../user-guide.md#bookmarks-and-preferences) describe it. It moves along when the dialog becomes a [tab](ui-refinements.md#3-settings-are-in-three-places).

**Browser build:** the change touched a function that only the browser uses. `./dev web-check` passed on the MacBook Air on 2026-12-29, at `315919c`.

### 22. A setting for a steady frame rate

**Built 2026-12-29.** This was an idea in the UI refinements plan, meant for later. The maintainer moved it here.

**Problem:** when a computer can't keep up, [frame pacing](../architecture.md#frame-pacing) lowers the rate of a zoom. The maintainer finds each change jarring and would like none at all. On their older Linux computer they saw no difference between about 37 and over 50 pictures per second ([item 20](#20-zooms-are-jerky-on-an-older-linux-computer)). On Windows at 4K, the hitches in the place of item 17 came at the change from 60 to 30 ([item 21](#21-check-the-clock-and-the-frame-pacing-on-macos-and-windows)).

**Changed:** the slider "Zoom frame rate" in the preferences offers 1/4, 1/3, 1/2 and 1× the rate of the display, as the maintainer asked. It shows the resulting rate, for example "1/2 · 37.5 FPS" at 75 Hz. A zoom starts at the chosen rate and never goes above it. The default is 1×.

- **Only whole fractions,** because other rates can't be even.
- **The rate can still fall in places that are too hard,** down to the usual limit of about 50 ms per picture. A coarser picture instead would rule out every change, but it can't always work, because part of each frame takes the same time for a coarse picture.
- It is saved as `zoom_refreshes` in `config.toml`, not in scenes or links. The browser has no frame pacing, so the slider isn't there.

**Measured on Windows,** on the computer of item 21 at 3840×2017 pixels, with the temporary code of its step 3 and the settings read from a `config.toml`. One zoom in and out of 10 s each per row:

| Place | Setting | Processor kept awake | Pictures per second, in / out | Changes of the rate | Late pictures |
| --- | --- | --- | --- | --- | --- |
| Item 17 | 1/2 | Yes | 29.9 / 29.9 | None | 3 of 596 |
| Item 17 | 1/2 | No | 30.0 / 29.9 | None | 3 of 596 |
| Easy | 1/4 | Yes | 15.0 / 15.0 | None | 0 of 297 |

At 1×, the rate had fallen to 30 in the place of item 17 in all four runs, with 4 to 7 late pictures each.

**Tests:** `the_rate_never_rises_above_the_chosen_one` in [frame_pace.rs](../../crates/xaos-gui/src/gui/frame_pace.rs), `a_zoom_uses_the_chosen_rate_at_once` in [render_thread.rs](../../crates/xaos-gui/src/gui/render_thread.rs), and the labels in [prefs_dialog.rs](../../crates/xaos-gui/src/gui/prefs_dialog.rs).

**Tried by the maintainer on Windows, 2026-12-29:** both preferences look good.

**Check (maintainer):** on the Linux computer, see whether 1/2 stays steady in the place of item 17.

## Zoom work in other plans

These touch zooming but belong where they are:

- **Speed in the browser, its threads and its pixel density:** the [browser plan](browser-platform.md#remaining-work).
- **Colors of `Magnet` that depend on the iteration limit:** [loose end 23](loose-ends.md#23-magnets-colors-depend-on-the-iteration-limit). It is about the formula's numbering, but shows while zooming.
- **The pointer ignores the pseudo-3D tilt**, so a zoom may aim at the wrong point: [loose end 22](loose-ends.md#22-the-pointer-ignores-the-pseudo-3d-tilt).
- **Fast zooms into user formulas fall behind:** a known limit in the [formula plan](complete/user-formula-compiler.md). The comparison of the two deep-zoom engines is in the [confidence plan](user-formula-deep-zoom-confidence.md#one-deep-zoom-engine-or-two).
- **Whether a reuse window of 2 pixels and adaptive guessing beat XaoS's values:** the [complexity register](../complexity-register.md).
- **Zooming on the graphics card:** the [GPU plan](gpu-compute-backend.md).
- **Pinching to zoom:** the [mobile plan](mobile-touch-platform.md).

## Finished

### Copies stay in the finished picture

**Commit:** `8173d82`

**Fixed 2026-12-28.** `plan_axis_approximation` in [zoom/dp.rs](../../crates/xaos-core/src/zoom/dp.rs) reuses only one of several old lines with the same coordinate. `planning_reuses_only_one_of_several_lines_at_the_same_place` and `a_zoom_with_interrupted_frames_settles_without_copied_lines` failed before the change and pass after it.

**Reported:** the co-maintainer saw on Linux that calculation stops before every detail is final, for example in the `0Rfel1` and `Mand9` scenes. The maintainer couldn't reproduce it on a Mac. In the co-maintainer's screenshot, 47 of 889 neighboring pairs of columns and 9 of 267 pairs of rows in the picture are identical.

**Cause:** when a frame runs out of its 20 ms, gap filling copies finished lines into the unfinished ones, along with their coordinates. The next frame took these copies for finished lines, because they were less than 2 pixels from their place. Nothing was left to calculate, so the copies stayed. XaoS avoids this in `mkrealloc_table`, which skips an old line if the next one has the same position (`pos[p] != pos[p + 1]`). The port lacked that check. It depends on the speed of the computer and the size of the window, not on the system.

**Measured:** a simulated zoom of 60 frames into and out of both scenes at 894×700 pixels, with budgets of 1 s, 2 ms and 0.3 ms. Before the change, up to 549 columns and 356 rows of `Mand9` were still copies after the settled pass. In `0Rfel1` it was up to 543 columns and 354 rows, and 42 columns and 8 rows when only 10 of the 60 frames were interrupted. After it, no copies were left in any of the 24 runs. The 800×600 zoom benchmark stayed at 0.38–0.42 ms per frame zooming in and 0.34–0.36 ms zooming out, in four runs each.

**Follow-up, same day:** `SessionController::step_frame` didn't move the view while the last frame was unfinished. Finishing now takes longer on slow computers, so a zoom would have stuttered: in a simulated GUI loop with a budget of 1 ms, only 27 of 45 steps got through. The condition is gone, and 44 of 45 get through, as before the fix. The GUI still lets at most two frames wait. `an_unfinished_frame_does_not_hold_up_the_zoom` covers it.

**Check:** on the computer that showed the problem, open `0Rfel1` and `Mand9`, zoom in and out for a few seconds and let go. The picture should sharpen until no doubled lines are left.

### The iteration limit stays too low at rest

**Commit:** `47f1325`, corrected in `119b499`

**Fixed 2026-12-28.** In [render_thread.rs](../../crates/xaos-gui/src/gui/render_thread.rs), a frame at rest raises the automatic limit to its target. `a_picture_at_rest_reaches_the_automatic_iteration_limit` failed before the change and passes after it. It covers the desktop and browser render paths, with and without perturbation.

**Problem:** while zooming, the automatic limit only rises once it is more than 25% too low. The settled pass used the same margin, so the picture kept the old limit and drew some points as inside that escape later. Opening the same view again showed them. Scenes with their own limit, such as `0Rfel1` and `Mand9`, aren't affected.

**Measured:** zooms to three places at 640×480 pixels, stopping 75 times on the way in and 75 times on the way out. Before the change, all 75 stops on the way in had a limit up to 20% too low, and 43 lost detail to it, at worst 6,777 pixels (2.2%). With the change, all 75 had the right limit and none lost detail to it. On the way out the limit is too high, which hides nothing, so it stays.

**Follow-up, same day:** the maintainer found that zooming again before the picture settled lagged. The settled pass refined all inside points at once, and a new zoom had to wait for it. In a simulated GUI loop at 2560×1600 pixels in Seahorse Valley, the first new picture took 338 ms instead of 38 ms. The pass now works in slices of 10 ms, and it takes 39 ms. The maintainer confirmed in the GUI that the lag is gone. `a_view_that_moves_during_a_refinement_is_refined_completely` checks that an interrupted refinement still reaches every point. It failed in release builds at first: after a movement too small to need new lines, the refinement never ended. That is fixed, and the test now contains such a movement.

**Check:** with automatic iterations, zoom into the edge of the set in Seahorse Valley and let go. The iteration limit shown should rise a little when the picture settles, without a flash or a full redraw. Then zoom, let go and zoom again before the picture settles. It should respond at once.

### A zoom waits for a redraw

**Commit:** `b2a40a6`

**Fixed 2026-12-28.** On the desktop, a zoom step now stops a settled pass that redraws the whole picture or antialiases it. `a_redraw_that_gives_way_keeps_the_old_picture` in [zoom/tests.rs](../../crates/xaos-core/src/zoom/tests.rs) and `a_zoom_step_stops_antialiasing_but_not_the_calculation` in [render_thread.rs](../../crates/xaos-gui/src/gui/render_thread.rs) cover it.

**Reported:** the maintainer saw the zoom level change while the picture stood still, once a zoom was deep enough for perturbation, for example at -0.6621139213014425546826073, -0.3493092222267224621657082 with a span of 3.07e-17.

**Cause:** when the reference orbit has changed, the settled pass draws every pixel again. It threw away the old picture first, so it couldn't be stopped without losing everything, and a zoom step had to wait for it. Scrolling moves the view without waiting for frames, which is why only the picture stood still. Antialiasing a finished picture held up a zoom in the same way.

**Change:** the redraw writes to the spare sample buffer. If a newer view arrives, the engine swaps back to the old picture, and the redraw starts over the next time the view rests.

**Measured:** in a simulated GUI loop at 2560×1600 pixels, scrolling in bursts near that place. The longest wait for a new picture was 3.1–4.5 s before the change and 62 ms after it. With antialiasing in a zoom from the home view, it was 238–259 ms before and 42–46 ms after. The maintainer confirmed in the GUI that zooming is much smoother.

**Check:** zoom in by scrolling to the place above, with short pauses. The picture should follow at once. Then stop. It should sharpen completely.

### Unfinished pictures are stretched

**Commits:** `23e0017`, and `06068b7` for the follow-up

**Fixed 2026-12-28.** With a deadline, `calculate_interleaved` in [zoom/scheduler.rs](../../crates/xaos-core/src/zoom/scheduler.rs) takes turns between small groups of rows and columns. The next group comes from the direction with the larger share left.

**Problem:** the maintainer saw the pixels of unfinished pictures stretched horizontally. Each pass calculated all its rows before its columns, so the time often ran out before the columns. With auxiliary coloring, all rows of the picture came first.

**Measured:** in interrupted zooms, unfinished blocks were up to 2.3 times as wide as high before the change, and 1.0 times after it.

**Follow-up, same day:** the maintainer then saw a cross of bigger pixels at the cursor. All lines were worth the same, but gaps at the cursor stay there while others leave the picture. Frames with a deadline now use [XaoS's order](../algorithms.md#importance-order-in-frames-with-a-deadline), which closes gaps at the cursor first. The maintainer confirmed in the GUI that it looks right.

**Measured:** zooms of 60 frames at 1600×1000 pixels in Seahorse Valley and `Mand9`, with budgets of 1 and 4 ms, with and without auxiliary coloring. Zooming in, blocks within 40 pixels of the cursor's row and column were up to 2.3 pixels wide on average before the follow-up, and 1.0 after it. In the whole picture, their average size was at most 2.0 by 2.2 pixels.

**Check:** zoom in on a detailed place and watch the cursor. The picture should be sharpest there, and unfinished pixels should be about as wide as high.

### A picture at rest is redrawn forever

**Commit:** `138827c`

**Fixed 2026-12-28.** `a_view_without_a_long_enough_orbit_is_not_redrawn_forever` in [zoom/tests.rs](../../crates/xaos-core/src/zoom/tests.rs) covers the desktop and browser paths.

**Found by:** the first run of `./dev bench zoom`, which waited in vain for a finished picture.

**Problem:** at rest in some deep views, the whole picture was calculated again and again with the same result, so all cores kept running. At a span of 3e-14 near the place in [A zoom waits for a redraw](#a-zoom-waits-for-a-redraw), each round took 3.9 s at 2560×1600 pixels. It happened in 25 of 36 smaller views of that region.

**Cause:** a settled pass tries up to three reference orbits. If one pixel still outlived the last one, the pass asked for another redraw, which tried the same orbits.

**Change:** the picture stands after these tries. In the browser, where the orbits come from the orbit worker, a view is redrawn at most twice.

**Measured:** in the 36 views, the last orbit and the number of points that differ from the exact calculation are the same with and without the repeated redraws.

**Points that differ:** 16–32 of 144 points per picture in this region at spans of 3e-14 to 1e-16. That isn't an error to fix. Moving the points by 1/1000 of a pixel changes the exact result for 47–68 of them. At 1e-20 none differ.
