# Zoom refinements

- **Date:** 2026-12-28
- **Status:** Partially completed (the four reported problems are fixed on the branch `zoom-refinements`, and the [open work](#open-work) remains)
- **Baseline commit:** `5fba696` on `main`
- **Scope:** How the picture behaves while zooming and after it stops: whether it responds at once, which parts get sharp first, and whether it ends up complete. The speed of the formulas themselves is in the [formula refinements](formula-refinements.md).

It started with a report by the co-maintainer that calculation stops before every detail is final. The first fixes led to further findings. They were loose ends 28–31 until this plan replaced them on 2026-12-28, together with the zoom work that other plans still had open.

## Contents

- [How to work from this plan](#how-to-work-from-this-plan)
- [Overview](#overview)
- [Open work](#open-work)
- [Zoom work in other plans](#zoom-work-in-other-plans)
- [Finished](#finished)

## How to work from this plan

- **Follow the original XaoS when in doubt.** Its order of calculation and its treatment of copies turned out to matter. Record where this version differs on purpose.
- **Measure the wait, not only the frame time.** Simulate the studio loop at 2560×1600 pixels: zoom, stop, start again, and take the longest time without a new picture. Include scrolling in bursts, which moves the view without waiting for frames, and a view deep enough for perturbation. Holding the button alone missed the worst lag.
- **Test in release builds too.** One endless refinement showed only there.
- **Speed:** the rules for measuring in the [formula refinements](formula-refinements.md#how-to-work-from-this-plan) apply.

## Overview

| Problem | State |
| --- | --- |
| [Copies stay in the finished picture](#copies-stay-in-the-finished-picture) | Fixed, not tried on the computer that showed it |
| [The iteration limit stays too low at rest](#the-iteration-limit-stays-too-low-at-rest) | Fixed |
| [A zoom waits for a redraw](#a-zoom-waits-for-a-redraw) | Fixed on the desktop, confirmed by the maintainer |
| [Unfinished pictures are stretched](#unfinished-pictures-are-stretched), and a cross at the cursor | Fixed, confirmed by the maintainer |
| [1. The first deep picture can't be interrupted](#1-the-first-deep-picture-cant-be-interrupted) | Open |
| [2. An interrupted redraw starts over](#2-an-interrupted-redraw-starts-over) | Open |
| [3. Antialiasing holds up a zoom in the browser](#3-antialiasing-holds-up-a-zoom-in-the-browser) | Open, read in code |
| [4. Some points stay inside although they escape](#4-some-points-stay-inside-although-they-escape) | Open, cause unknown |
| [5. Spikes when the iteration limit rises](#5-spikes-when-the-iteration-limit-rises) | Open, measured before the fixes |
| [6. Distance estimation is refined point by point](#6-distance-estimation-is-refined-point-by-point) | Idea |
| [7. Cycle detection next to a waiting point](#7-cycle-detection-next-to-a-waiting-point) | Reported, not measured |
| [8. A 1.5× step for dynamic resolution](#8-a-15-step-for-dynamic-resolution) | Planned |
| [9. Benchmarks for zooming](#9-benchmarks-for-zooming) | Planned |
| [10. Check on Linux](#10-check-on-linux) | Waits for the co-maintainer |

## Open work

The items are independent. The first two are the ones a user can still notice in deep views.

### 1. The first deep picture can't be interrupted

After a jump to a deep view, by opening a scene or entering coordinates, a zoom has to wait for the first picture, because there is no older one to zoom from. It took up to 5 s at the place in [A zoom waits for a redraw](#a-zoom-waits-for-a-redraw).

**Idea, not tried:** calculate the first picture with a deadline as well, coarse lines first, so that there is soon something to zoom from. The browser already draws resets in slices, but from top to bottom. Boundary tracing makes full pictures faster and can't be cut into slices as it is, so measure what giving it up costs.

### 2. An interrupted redraw starts over

A redraw that stops for a zoom loses what it calculated. In a slow view, the picture only becomes final after a pause that is long enough.

**Idea, not tried:** keep the old picture, mark all its lines as needing calculation, and replace them in slices in the [order of importance](../algorithms.md#importance-order-in-frames-with-a-deadline). An interruption would then lose nothing. It also gives up boundary tracing, so the same measurement applies. Settle this together with item 1.

### 3. Antialiasing holds up a zoom in the browser

The desktop stops antialiasing when a zoom step arrives. The browser runs on one thread, so nothing can ask it to stop in the middle of the pass. It would have to antialias in slices. Moving rendering to a worker is step 4 of the [browser plan](browser-platform.md#remaining-work) and wouldn't solve this alone.

### 4. Some points stay inside although they escape

When the [iteration limit at rest](#the-iteration-limit-stays-too-low-at-rest) was measured, 322 points in 17 of 75 pictures were still drawn as inside, although they escape below the limit. The cause wasn't searched for. Detection of repeating orbits is a guess.

**First step:** list the points of one picture and evaluate them with cycle detection off.

### 5. Spikes when the iteration limit rises

*From the [HiDPI performance plan](complete/perturbation-and-hidpi-performance.md#quadratic-skips-2026-12-23).* The largest spikes of a deep zoom were frames where the limit rises by 25%. At `2.9e-33` the whole screen was inside color, so all 1.6 million points were calculated again (179 ms after the quadratic skips, without a frame budget).

**First step:** measure again with the studio's budgets. Refinement has worked in slices of 10 ms at rest since `47f1325`, so this may be gone.

### 6. Distance estimation is refined point by point

*From the ideas of the [code reduction](complete/core-code-reduction.md).* With other auxiliary data, groups of four made zooms that calculate inside points again up to twice as fast (ran). Distance estimation still goes point by point in `refine_interior_pixels`. Check first how much of a zoom with distance coloring it takes.

### 7. Cycle detection next to a waiting point

*From the [review of the formula branch](complete/user-formula-compiler.md#review-before-merging). Line numbers refer to commit `bcad8e7`.*

**Grade:** reported. Reasoned from the code, not measured.

**Where:** [zoom/rows.rs](../../crates/xaos-core/src/zoom/rows.rs) (lines 196 to 205) and [zoom/cols.rs](../../crates/xaos-core/src/zoom/cols.rs) (lines 239 to 248).

A new point is tested for cycles only if a neighbor is inside the set, because only points inside repeat. One of those neighbors is the previous point of the same row or column. Points are collected in two batches, one evaluated with cycle detection (`peri`) and one without (`batch`). Since the branch, a previous point that is still waiting in either batch counts as "not known to be inside".

In a run of inside points where the previous point is the only neighbor that says "inside", for example a feature thinner than the gap between rows that are already calculated, the first point goes to `peri` and waits. The next four see a waiting neighbor, go to the batch without detection and run to the iteration limit. Four of every five points, or eight of nine with eight lanes, then cost the full limit. `main` tested all but the first.

Which points get detection now also depends on how full the batches are, so on the number of lanes and on tiling. Samples differ only where cycle detection reports a cycle that isn't one.

**Suggested fix:** a point waiting in `peri` was put there because a neighbor of its own is inside, so treat `peri.is_last(prev)` as "next to an inside point" and not as unknown.

**Steps:**

1. Build a view where this matters: a thin filament of inside points at a high iteration limit, for example 5,000 iterations around a period-doubling tip. Count how many points run without detection, or time the frame.
2. Apply the fix in both files and measure again. Compare the samples of both versions.
3. Run `./dev bench` to confirm that ordinary zooming is not slower.

**Done when:** the before and after numbers are recorded here. If the fix shows no gain on a view built to show it, drop it and say so.

### 8. A 1.5× step for dynamic resolution

*From the [HiDPI performance plan](complete/perturbation-and-hidpi-performance.md#phase-4-rejected-approximations). The frame times are estimates.*

**Files:** `crates/xaos-core/src/filters/{dynamic_res,mod}.rs`

When users opt into `DynamicRes` (for ultra-deep `50k+` iter spots or 5K/6K displays), jumping directly from `1×` to `2×` cuts pixel count by `4×` (`2560×1600 → 1280×800`) and causes noticeable softening.

- Extend `DynamicResController` from integer divisors `{1, 2, 4}` to rational scales **`{1.0× (1/1), 1.5× (2/3), 2.0× (1/2), 4.0× (1/4)}`**.
- At `2560×1600`, `1.5×` renders **`1707×1067`** (`1.82M` px = **`2.25×` fewer pixels**, cutting a `22 ms` frame to `~10 ms`) with substantially sharper detail than `2.0×`, snapping immediately back to native `1.0×` when settled (`INTERACTIVE_SETTLE_DELAY = 45 ms`).
- Keep `DynamicRes` opt-in (`enabled: false` by default) so Phases 1–3 deliver native `1×` 60 FPS without resolution scaling.

### 9. Benchmarks for zooming

Nothing in the repository measures what this plan is about. The numbers under [Finished](#finished) came from temporary programs. Worth keeping:

- the longest wait for a new picture when a zoom stops and starts again
- the size of unfinished blocks at the cursor and in the whole picture, for rows and columns

*From the HiDPI performance plan,* two workloads for `--speedtest-full` in [speedtest.rs](../../crates/xaos-headless/src/speedtest.rs). The targets were set in 2026-12 for the maintainer's Mac:

| New Workload | Measures | Target |
| --- | --- | --- |
| **`Pert+Rebase (4.67e-13)`** | Moderate-depth unscaled perturbation (`40k` packet grid, `max_iter = 3048`, ~50% post-BLA single steps + 2 Zhuoran rebases) — catches NEON/AVX2 register-spill regressions that `1e-40` (mostly BLA skips) hides. | `≤ 26 ms` (1 thr, `≥ 1.35×` vs. `aba4e24`) |
| **`Retina DP+Pack (2560x1600)`** | End-to-end 20-frame continuous zoom (`0.976` step) at `span = 4.668987e-13`, combining DP reuse + incremental `resolve_pixels` + identity `pack_truecolor_to_rgba_parallel`. | **`< 14 ms/frame` (`> 70 FPS`)** |

### 10. Check on Linux

On the computer that showed the first problem, open `0Rfel1` and `Mand9`, zoom in and out for a few seconds and let go. The picture should sharpen until no doubled lines are left.

## Zoom work in other plans

These touch zooming but belong where they are:

- **Speed in the browser, its threads and its pixel density:** the [browser plan](browser-platform.md#remaining-work).
- **Colors of `Magnet` that depend on the iteration limit:** [loose end 23](loose-ends.md#23-magnets-colors-depend-on-the-iteration-limit). It is about the formula's numbering, but shows while zooming.
- **The pointer ignores the pseudo-3D tilt**, so a zoom may aim at the wrong point: [loose end 22](loose-ends.md#22-the-pointer-ignores-the-pseudo-3d-tilt).
- **Fast zooms into user formulas fall behind:** a known limit in the [formula plan](complete/user-formula-compiler.md). The comparison of the two deep-zoom engines is in the [confidence plan](user-formula-deep-zoom-confidence.md#one-deep-zoom-engine-or-two).
- **Whether a reuse window of 2 pixels and adaptive guessing beat XaoS's values:** the complexity register of the [guided review](guided-code-review-and-rust-learning.md).
- **Zooming on the graphics card:** the [GPU plan](gpu-compute-backend.md).
- **Pinching to zoom:** the [mobile plan](mobile-touch-platform.md).

## Finished

### Copies stay in the finished picture

**Commit:** `8173d82`

**Fixed 2026-12-28.** `plan_axis_approximation` in [zoom/dp.rs](../../crates/xaos-core/src/zoom/dp.rs) reuses only one of several old lines with the same coordinate. `planning_reuses_only_one_of_several_lines_at_the_same_place` and `a_zoom_with_interrupted_frames_settles_without_copied_lines` failed before the change and pass after it.

**Reported:** the co-maintainer saw on Linux that calculation stops before every detail is final, for example in the `0Rfel1` and `Mand9` scenes. The maintainer couldn't reproduce it on a Mac. In the co-maintainer's screenshot, 47 of 889 neighboring pairs of columns and 9 of 267 pairs of rows in the picture are identical.

**Cause:** when a frame runs out of its 20 ms, gap filling copies finished lines into the unfinished ones, along with their coordinates. The next frame took these copies for finished lines, because they were less than 2 pixels from their place. Nothing was left to calculate, so the copies stayed. XaoS avoids this in `mkrealloc_table`, which skips an old line if the next one has the same position (`pos[p] != pos[p + 1]`). The port lacked that check. It depends on the speed of the computer and the size of the window, not on the system.

**Measured:** a simulated zoom of 60 frames into and out of both scenes at 894×700 pixels, with budgets of 1 s, 2 ms and 0.3 ms. Before the change, up to 549 columns and 356 rows of `Mand9` were still copies after the settled pass. In `0Rfel1` it was up to 543 columns and 354 rows, and 42 columns and 8 rows when only 10 of the 60 frames were interrupted. After it, no copies were left in any of the 24 runs. The 800×600 zoom benchmark stayed at 0.38–0.42 ms per frame zooming in and 0.34–0.36 ms zooming out, in four runs each.

**Follow-up, same day:** `SessionController::step_frame` didn't move the view while the last frame was unfinished. Finishing now takes longer on slow computers, so a zoom would have stuttered: in a simulated studio loop with a budget of 1 ms, only 27 of 45 steps got through. The condition is gone, and 44 of 45 get through, as before the fix. The studio still lets at most two frames wait. `an_unfinished_frame_does_not_hold_up_the_zoom` covers it.

**Check:** on the computer that showed the problem, open `0Rfel1` and `Mand9`, zoom in and out for a few seconds and let go. The picture should sharpen until no doubled lines are left.

### The iteration limit stays too low at rest

**Commit:** `47f1325`, corrected in `119b499`

**Fixed 2026-12-28.** In [render_thread.rs](../../crates/xaos-gui/src/gui/render_thread.rs), a frame at rest raises the automatic limit to its target. `a_picture_at_rest_reaches_the_automatic_iteration_limit` failed before the change and passes after it. It covers the desktop and browser render paths, with and without perturbation.

**Problem:** while zooming, the automatic limit only rises once it is more than 25% too low. The settled pass used the same margin, so the picture kept the old limit and drew some points as inside that escape later. Opening the same view again showed them. Scenes with their own limit, such as `0Rfel1` and `Mand9`, aren't affected.

**Measured:** zooms to three places at 640×480 pixels, stopping 75 times on the way in and 75 times on the way out. Before the change, all 75 stops on the way in had a limit up to 20% too low, and 43 lost detail to it, at worst 6,777 pixels (2.2%). With the change, all 75 had the right limit and none lost detail to it. On the way out the limit is too high, which hides nothing, so it stays.

**Follow-up, same day:** the maintainer found that zooming again before the picture settled lagged. The settled pass refined all inside points at once, and a new zoom had to wait for it. In a simulated studio loop at 2560×1600 pixels in Seahorse Valley, the first new picture took 338 ms instead of 38 ms. The pass now works in slices of 10 ms, and it takes 39 ms. The maintainer confirmed in the studio that the lag is gone. `a_view_that_moves_during_a_refinement_is_refined_completely` checks that an interrupted refinement still reaches every point. It failed in release builds at first: after a movement too small to need new lines, the refinement never ended. That is fixed, and the test now contains such a movement.

**Check:** with automatic iterations, zoom into the edge of the set in Seahorse Valley and let go. The iteration limit shown should rise a little when the picture settles, without a flash or a full redraw. Then zoom, let go and zoom again before the picture settles. It should respond at once.

### A zoom waits for a redraw

**Commit:** `b2a40a6`

**Fixed 2026-12-28.** On the desktop, a zoom step now stops a settled pass that redraws the whole picture or antialiases it. `a_redraw_that_gives_way_keeps_the_old_picture` in [zoom/tests.rs](../../crates/xaos-core/src/zoom/tests.rs) and `a_zoom_step_stops_antialiasing_but_not_the_calculation` in [render_thread.rs](../../crates/xaos-gui/src/gui/render_thread.rs) cover it.

**Reported:** the maintainer saw the zoom level change while the picture stood still, once a zoom was deep enough for perturbation, for example at -0.6621139213014425546826073, -0.3493092222267224621657082 with a span of 3.07e-17.

**Cause:** when the reference orbit has changed, the settled pass draws every pixel again. It threw away the old picture first, so it couldn't be stopped without losing everything, and a zoom step had to wait for it. Scrolling moves the view without waiting for frames, which is why only the picture stood still. Antialiasing a finished picture held up a zoom in the same way.

**Change:** the redraw writes to the spare sample buffer. If a newer view arrives, the engine swaps back to the old picture, and the redraw starts over the next time the view rests.

**Measured:** in a simulated studio loop at 2560×1600 pixels, scrolling in bursts near that place. The longest wait for a new picture was 3.1–4.5 s before the change and 62 ms after it. With antialiasing in a zoom from the home view, it was 238–259 ms before and 42–46 ms after. The maintainer confirmed in the studio that zooming is much smoother.

**Check:** zoom in by scrolling to the place above, with short pauses. The picture should follow at once. Then stop. It should sharpen completely.

### Unfinished pictures are stretched

**Commits:** `23e0017`, and `06068b7` for the follow-up

**Fixed 2026-12-28.** With a deadline, `calculate_interleaved` in [zoom/scheduler.rs](../../crates/xaos-core/src/zoom/scheduler.rs) takes turns between small groups of rows and columns. The next group comes from the direction with the larger share left.

**Problem:** the maintainer saw the pixels of unfinished pictures stretched horizontally. Each pass calculated all its rows before its columns, so the time often ran out before the columns. With auxiliary coloring, all rows of the picture came first.

**Measured:** in interrupted zooms, unfinished blocks were up to 2.3 times as wide as high before the change, and 1.0 times after it.

**Follow-up, same day:** the maintainer then saw a cross of bigger pixels at the cursor. All lines were worth the same, but gaps at the cursor stay there while others leave the picture. Frames with a deadline now use [XaoS's order](../algorithms.md#importance-order-in-frames-with-a-deadline), which closes gaps at the cursor first. The maintainer confirmed in the studio that it looks right.

**Measured:** zooms of 60 frames at 1600×1000 pixels in Seahorse Valley and `Mand9`, with budgets of 1 and 4 ms, with and without auxiliary coloring. Zooming in, blocks within 40 pixels of the cursor's row and column were up to 2.3 pixels wide on average before the follow-up, and 1.0 after it. In the whole picture, their average size was at most 2.0 by 2.2 pixels.

**Check:** zoom in on a detailed place and watch the cursor. The picture should be sharpest there, and unfinished pixels should be about as wide as high.
