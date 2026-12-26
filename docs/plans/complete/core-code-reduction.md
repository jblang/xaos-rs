# Code reduction in the core crate

- **Date:** 2026-12-25
- **Status:** Completed (2026-12-25). What is still worth doing [moved to other plans](#where-the-rest-went)
- **Commits:** `6735cdf` to `48b7140`, starting from `e34a205` on `main`
- **Scope:** Code in [xaos-core](../../../crates/xaos-core/src/lib.rs) that was dead or written more than once, and one row loop in the desktop export that repeated it. This file records the outcome. The original plan, with its estimates and line numbers, is in git at `06003f7`.

## Contents

- [Result](#result)
- [How sameness and speed were checked](#how-sameness-and-speed-were-checked)
- [What changed for users](#what-changed-for-users)
- [Dead code](#dead-code)
- [Deep-zoom loops](#deep-zoom-loops)
- [Kernels of the built-in formulas](#kernels-of-the-built-in-formulas)
- [Evaluators, rows and columns](#evaluators-rows-and-columns)
- [The zoom engine](#the-zoom-engine)
- [Filters, sessions and helpers](#filters-sessions-and-helpers)
- [File layout](#file-layout)
- [What stays](#what-stays)
- [Where the rest went](#where-the-rest-went)

## Result

The goal was fewer places that must be edited together, because a change made in one copy gets forgotten in another.

| To change | Before | Now |
| --- | --- | --- |
| The step of one of 25 formulas | Up to five copies: one point, four points, both again with auxiliary output, and the orbit overlay | One `step`, run by the loop in `kernels/shared_loop.rs` |
| The step of a multibrot or Burning Ship | Separate loops for plain and auxiliary output | One loop for four points, `run_4` in `kernels/multibrot.rs`, for both outputs |
| The deep-zoom loop for one point | Eight functions, by formula, depth and output | `unscaled_loop` in `deep/perturbation.rs` |
| The deep-zoom loop for four points | One pair for `mandel`, one for the others, and a second set below `1e-130` | One pair for `mandel` and one for the others, at every depth |
| Mapping pixels to points, with or without rotation | Five methods, each written for both cases, and deep zoom likewise | One function |
| Coloring a sample | Four copies | `Colorizer` in `zoom/coloring.rs` |

**Lines** (counted at `e34a205` and `48b7140`):

| Part of `crates/xaos-core/src` | Before | After | Before, without tests | After, without tests |
| --- | --- | --- | --- | --- |
| `fractal/`, `btrace.rs` | 20,770 | 15,345 | 16,090 | 10,186 |
| `zoom/`, `viewport.rs`, `bigfixed.rs` | 11,133 | 9,890 | 8,398 | 7,282 |
| `filters/`, `palette/`, `formula_compiler/` | 13,152 | 12,557 | 10,306 | 9,740 |
| `nav/`, `scene/`, `xaos_files/`, `scripting/`, `overlay/` | 13,131 | 12,425 | 10,290 | 9,636 |
| The rest | 40 | 92 | 40 | 92 |
| **All** | **58,226** | **50,309** | **45,124** | **36,936** |

The code shrank by 8,188 lines (18%). Tests grew by 271.

**Speed** (`--speedtest-full` of `e34a205` against the final code, medians of 20 alternating runs on the maintainer's Mac, on mains power):

| Row | Before | After | Change |
| --- | --- | --- | --- |
| Four-point SIMD, one thread | 2,249 Miter/s | 2,255 Miter/s | 0.3% faster |
| Continuous zoom | 0.59 ms | 0.59 ms | None |
| Zoom at 3840×2160 | 8.91 ms | 8.95 ms | 0.4% slower |
| Deep zoom at `1e-40` | 0.91 ms | 0.90 ms | 1.6% faster |
| Deep zoom at `1e-180` | 0.33 ms | 0.33 ms | None |
| Groups of four at `1e-180` | 64.1 Mpix/s | 86.5 Mpix/s | 35% faster |
| Burning Ship at `1e-40` | 2.54 ms | 2.58 ms | 1.6% slower, within its own spread |
| Auxiliary data and distance, Mandelbrot | 1.89 ms | 1.85 ms | 2.1% faster |
| Auxiliary data and distance, Mandelbrot⁹ | 6.35 ms | 6.29 ms | 1.0% faster |
| Edge, emboss and 3D | 2.10 ms | 2.09 ms | 0.5% faster |
| Stereogram | 1.95 ms | 1.94 ms | 0.3% faster |
| Antialiasing with motion blur | 16.03 ms | 14.31 ms | 11% faster |
| Reference orbit at `1e-220` | 6.83 ms | 6.75 ms | 1.1% faster |

These rows draw only the multibrots and Burning Ship. The other formulas were timed [on their own](#kernels-of-the-built-in-formulas), and some are slower.

**Automated checks:** on the final code, `./dev check`, `./dev lint`, `./dev web-check`, `./dev web-build` and the release tests pass (303 tests in the core, 128 in the desktop crate with all export formats).

**Manual observations by the maintainer:**

- Flew through the depths where the rescaled loops were removed, and found them good.
- Played the `doubling-descent` zoom at 2x with Manowar and the other formulas on the shared loop: it runs great.
- Traced orbits with the overlay on the Mandelbrot set and other formulas: it seemed to work on every one.
- Watched zooms into Manowar on a Retina display: they looked right but didn't always reach 60 frames per second. The old loop wasn't watched for comparison.
- Got the final build with a list to try in the studio: deep and long zooms, other formulas, rotation, colors and filters, undo and URLs, a restart, the tutorial and an export. They reported that testing was fine, without details for each. The browser wasn't on the list.

## How sameness and speed were checked

- **Old against new.** Each step was compared with the code before it on the same inputs, bit for bit. Either the old code stayed beside the new as a test until it passed, or a program was built with both versions and its output compared.
- **Do the comparisons notice mistakes?** Mistakes were planted on purpose. The deep-zoom comparison caught 129 of 130, and the last one can't change a result. After the loops for one point were merged it caught 41 of 44, and those three can't either. The test of auxiliary output caught 8 of 8. The tests that remain after the cleanup of the tests caught 5 of 5.
- **Frames.** Sequences of zooms, pans, rotations and palette changes were compared by hashes of samples, auxiliary data and pixels. Solid guessing adapts to how long frames take, so it must have a fixed setting for this (`set_adaptive_solid_guess(false)`).
- **Speed.** Old and new builds ran in turn. Slowdowns of up to 12% measured on battery did not come back on mains power.

Not tested, only read: cancelling a render between two attempts or in the middle of a frame.

## What changed for users

Everything else draws the same samples as before.

- **Deep zoom below `1e-130`** differs slightly, see [below](#the-rescaled-loops).
- **Low bailouts are right now.** Below a squared bailout of 4, groups of four could miss an orbit that left the circle and came back within a block of four steps. At 0.5, 1.5 and 3, up to 4% of the points were wrong (1,646 of 40,000), for the multibrots and Burning Ship. The new loop tests every step (`cff92bf`). `four_points_match_one_with_low_bailouts` guards it.
- **The default bailout is XaoS's 4** for every formula, not 256 (`4c740a9`). The maintainer noticed a black Barnsley 1 and a wrong Catseye while testing and decided to match XaoS.
- **Zooms with auxiliary coloring are faster.** Raising the iteration limit used to recalculate inside points one at a time (`a33afdf`). Burning Ship with `Potential` at 1200×800, median frame: 42.6 to 26.9 ms at the small ship on the antenna, 193 to 90 ms at the hull, 15.3 to 13.1 ms at the far left. 72 zooms over 8 formulas were equal.
- **Exported images:** 56 of 57 scenes gave equal files. At `1e-250`, 2 of 563,000 pixels differ, because a point at the edge of a tile is now calculated alone (`a940b05`).
- **Orbit overlay:** a Catseye Julia orbit that starts at 0, a pole, now reports "escaped", as the renderer draws it. Otherwise only starts beyond `1e60` can end differently.
- **Invalid colors:** a palette color in a URL with a character of several bytes no longer panics, and one such as `+f+f+f` is ignored.

## Dead code

About 710 lines of code and tests are gone (`6735cdf`, `bcfdb5f`, `475c6a1`, `66637c4`): 20 public functions without callers, metadata that nothing read, functions that only tests called, an overlay renderer that only two tests used, and four branches that couldn't run. At the end, nine more functions followed (`48b7140`).

- *Evidence:* the workspace builds with all targets, without default features and for WebAssembly. With a `panic!` in three of the branches, the release tests and the short benchmark never reached them. The fourth was plain logic.
- *Kept on purpose:* the pointer methods of `CoordMapping` in `filters/mod.rs`. They port XaoS's pointer conversion through the pseudo-3D tilt, and [loose end 22](../loose-ends.md#22-the-pointer-ignores-the-pseudo-3d-tilt) needs them.

## Deep-zoom loops

`perturbation.rs` went from 3,792 lines to 1,538.

### One point

`unscaled_loop` replaces the separate loops for `mandel`, the other formulas, the last `z` and the distance (`ed16b1a`). The compiler builds a copy for each formula, mode and output. The trait `Follow` says what to track: nothing, or the derivative.

- *Same results:* 16 views (8 formulas, both modes) at 8 sizes from `1e-12` to `1e-260`, with references that stay inside, escape or are too short.
- *Speed, new against old over 34 views:* one point 0.99, with the last `z` 0.96, with distance 0.95. The slowest row was 1.04.
- *Failed on the way:* returning only `z` and calculating its size again made a Burning Ship frame 9% slower. `#[inline]` on the loop slowed other rows by up to 28%.

### Four points

**Dropped:** using the loop of the other formulas for `mandel` too. Four points became 71% slower and the whole frame at `1e-40` 6.7%. It also changed samples. `mandel`'s own loop tracks its points without a bitmask, which spilled registers in every step ([root cause](../perturbation-and-hidpi-performance.md#root-cause-evidence-in-arm64-codegen)).

### The rescaled loops

They existed because `|dz|²` underflows near `1e-162`. They are gone, and the ordinary loops run at every depth, unchanged (`4dabd6a`). The [algorithm guide](../../algorithms.md#deltas-too-small-to-square) explains why no other comparison is needed. The maintainer accepted the changed pixels.

- *Above `1e-130`:* bit for bit the same.
- *Accuracy:* about 19,200 iteration counts against exact arithmetic, for all eight formulas and their Julia sets at six sizes from `1e-131` to `1e-259`. None was wrong, in the old loops or the new. Pixels whose count changes when they move by a millionth of their size were left out. `the_deepest_views_match_exact_arithmetic` is a smaller version of this.
- *How pixels change:* in simple views about 6% of the samples differ by up to 2e-5 iterations. In dense views next to tiny copies of the set, up to 3.7% of the pixels change with banded colors.
- *Those pixels aren't worse:* against single steps without skips, on 4,096 points in each of 30 dense views, the new loops get at most as many counts wrong as the old in 29 views, and two more in one (6 instead of 4).
- *Speed at `1e-180`:* four points take 30% less time on average and one point 9% less. The exception is a Burning Ship view where all points escape after about 23 steps: 10% more for four points.
- *Failed on the way:* removing an unused field from the skip tables made frames at `1e-180` 7% slower, because the tables moved in memory. Aligning them to 64 bytes got the speed back.

### Skip tables

`BlaTable` and `RealBlaTable` are now one generic `SkipTable`. Each node type brings its own way to merge two jumps (`48089d2`).

- *Same results:* every table lookup, and samples at 12 depths from `1e-3` to `1e-250`, for all eight formulas in both modes. 72 zooms too.
- *Speed:* deep rows between 1.2% slower and 5.7% faster (5 alternating runs).

## Kernels of the built-in formulas

The kernel files went from 4,636 lines to 2,477, and `orbit_trace.rs` from 697 to 113.

**Do four points at once earn their code?** Yes, for every formula. `four_lane_speed`, an ignored test, divides the time of four single points by the time of a group of four:

| Formulas | Default view | Range over four views |
| --- | --- | --- |
| Multibrots and Burning Ship | 3.2–3.6 (Mandelbrot 2.4) | 2.3–3.9 (Mandelbrot 1.0–3.7) |
| Trice, Mlambda, Hornflake, Mbar | 3.1–3.7 | 1.8–3.7 |
| Magnet, Magnet2, Catseye, Spider, Beryl, Koch | 2.0–2.6 | 1.9–3.0 |
| Newton, Newton4, Barnsley formulas, Octo, Phoenix | 1.5–1.9 | 1.2–3.4 |
| Sier, Goldsier, Carpet4, Circle7, Clock | 1.3–2.0 | 1.1–2.5 |
| Manowar | 1.3 | 1.2–1.9 |
| Carpet | 1.2–1.3 | 0.9–1.5 |

**One shared loop runs 25 of the 32 formulas** (`9e8876c`, `d4f343c`, `e71e91d`). A formula is a small struct with its state and an implementation of the trait `Step`. The loop is generic over the formula and over one or four points. It also gave groups of four to auxiliary output, which these formulas didn't have.

- *Same results:* bit for bit for one and four points, plain and auxiliary, in both modes, with and without cycle detection, zero, infinity and NaN included.
- *Speed* (old time divided by new, so above 1 is faster):

  | Output | Faster | Slower than 0.95 |
  | --- | --- | --- |
  | Four points | Magnet2 1.16–1.18, Spider 1.09–1.13, Phoenix 1.04–1.11, Carpet 1.09–1.14, Mlambda, Barnsley 1.09, Symbarn 1.06 | Clock 0.82–0.84, Sier 0.88, Mbar 0.93 without cycle detection. In Julia mode Symbarn and Manowar 0.91, Barnsley and Barnsley2 0.93 |
  | One point | Carpet 1.5–1.6, Sier 1.01–1.07 | Manowar 0.85–0.90, Clock 0.87–0.90, Newton 0.92, Beryl 0.94. In Julia mode Catseye 0.88, Symbarn, Mbar and Barnsley2 0.93, Barnsley 0.94 |
  | Four points, auxiliary | 1.3 to 3.7 for nearly all | Mbar in Julia mode 0.94, against the first version of the shared loop, which had already made it 1.4 times as fast |

- *Why the losses were accepted:* most are 0.5 to 4 ns per point in formulas whose orbits are short. The maintainer prefers one loop to a gain that can't be seen. For Manowar, three zooms of 363 frames took 101.9 s, against 98.4 and 106.2 s with its own loop, and all frames were byte-identical.
- *Each formula chooses its layout.* One array per variable (`BY_VARIABLE`) helps Spider and Symbarn, and slows Barnsley2, Barnsley3 and Mbar by 5 to 14%. Measure both for a new formula.
- *Failed on the way:* `map`, `from_fn` and `into_iter` on the array of orbits passed every orbit through memory, up to 72% slower for one point. Carpet4 and Clock first took twice as long, until their `if`s became a loop and a table. Writing out the end of a group of four helped Manowar but took Newton in Julia mode from 0.96 to 0.69 of the old speed.

**The multibrots and Burning Ship** have one loop for plain and auxiliary output, and `kernels/auxiliary.rs` is gone (`cff92bf`). Samples are equal at bailouts of 4 and more. Speed is between 5.6% faster and 5.5% slower with no pattern.

**The orbit overlay** takes its steps from the kernels (`b36f9d2`). 14,920 traces for each of the 32 formulas had the same points on the whole grid. `orbit_traces_end_where_the_renderer_ends_them` guards it.

**The table of formulas** in `builtin.rs` lists only what differs within a group, 300 lines less (`1aa4eb8`). All 32 formulas have the same values as before.

**Boundary tracing** has one type for a stripe, 186 lines less (`6932492`). 16 sets of frames were equal, and speed is within 3%.

## Evaluators, rows and columns

- **`PixelEvaluator`** has an optional rotation instead of separate plain and rotated cases, 227 lines less (`b84bf56`). About 7 million samples were bit-identical: all formulas, 7 planes, both modes, four rotations, for one, four and eight points. Single calls take between 0.9 and 1.05 times as long. Samples are returned directly on the normal plane, because keeping them in a variable made groups of four up to 11% slower.
- **`LaneBatch`** serves rows and columns, 85 lines less (`5dbf1f7`).
- *Both together:* 1,080 frames in 12 views had equal hashes, and the same sequences take 0.0% less to 0.3% more time.

## The zoom engine

`zoom/mod.rs` went from 2,462 lines to 1,875. In every step the sequences of frames had equal hashes.

| What | Commit | Evidence beyond the frames |
| --- | --- | --- |
| Frame setup | `715c4e7` | Within 0.6% |
| Retry loops for deep frames | `958a7d1` | 12 frames redrawn during a zoom and 20 first frames repeated. Within 0.6%. The maintainer interrupted redraws in a deep scene: it works as expected |
| Reset blocks | `c0c0afc` | State compared after 25 setters from 128 combinations of flags. Medians between 3.3% faster and 2.1% slower |
| Coloring | `7b474c3` | 338 colorings equal. Recoloring a whole frame with `IterPlusReal` or `IterPlusImag` takes 2.07 instead of 1.26 ms, still no more than the other modes with auxiliary data. Others are up to 13% faster |
| Rows with auxiliary data | `c523474` | 20 more sequences, with and without deadlines. No difference in speed beyond the noise |
| Copies of reused pixels | `a913bbb` | 20 more sequences up to 3840×2160. Up to 0.06 ms a frame slower below 1080p |
| Orbit jobs, deadlines, gap fill, pools, `viewport.rs`, `bigfixed.rs` | `a73990c` | Random operations on viewports and `BigFixed` numbers equal. Viewport operations 1.6 to 2.9% slower |

## Filters, sessions and helpers

- **Filters, palettes, URLs, the formula compiler and random numbers** (`c552186`, 580 lines less): 62 filter outputs, 42 palettes and 6,624 URLs, valid and broken, gave the same results, apart from the two invalid colors [above](#what-changed-for-users). Every example scene is the same after saving it again. Filters are within 2%.
- **Sessions, script clock, settings and scene filters** (`3cff818`, 174 lines less): 40 random sessions of 1,500 operations, 30,000 settings files and 60,000 filter entries gave the same states and error messages.
- **Tests** (`995824d`, 363 lines less): three tests that others cover are gone, and helpers build the common configurations.

## File layout

Four commits without a change of logic (`9560ea0`, `80d0714`, `55c10e2`, `07c380b`):

- `fractal/deep/` holds deep zoom, and `orbit.rs` there is now `reference_orbit.rs`, because it isn't the orbit overlay.
- `kernels/lanes.rs` is now `shared_loop.rs`, the first file to read when adding a formula.
- `fractal/builtin.rs` holds the table of built-in formulas.
- `fractal/tests/` is split by topic. The same 90 tests exist before and after.

## What stays

Looked at and kept, with the reason:

- **The four-point code of every formula:** measured [above](#kernels-of-the-built-in-formulas).
- **The multibrots and Burning Ship outside the shared loop:** tuned by hand, and tied to cycle detection and distance estimation.
- **`mandel`'s own four-point loop in deep zoom:** measured [above](#four-points).
- **Separate reference orbits and smooth coloring for the deep zoom of built-in and user formulas:** the built-in orbit doesn't need Taylor coefficients, and `exterior_smooth_degree` and `exterior_smooth_ratio` differ on purpose.
- **The three functions for one, four and eight points in `standard.rs`:** about 40 places call them, and the names say more than a constant.
- **`times`, `plus` and `over` in `user_orbit.rs`:** about 15 lines in the innermost loop of deep zoom for user formulas, which has no benchmark.
- **The twin loops in `zoom/dp.rs`:** about 25 lines, in code that runs for every frame.
- **Row tiles and column bands in the scheduler, and the cooperative reset beside the native one:** different algorithms, not copies.
- **No table of settings.** The scene dictionary, the URLs and the XaoS importer have different contracts. A table would cover about half the keys. Exhaustive destructuring (`let SessionState { a, b } = state;`, which stops compiling when a field is missing) guards better against a forgotten setting.
- **The Julia preview's rows, the order of errors for URLs with several mistakes, the XaoS importer's hex colors and the two TOML string parsers:** the maintainer decided on 2026-12-25 that each would save little and change something.
- **The formula compiler's `match` over every operation:** the compiler checks that none is forgotten.
- **`MandelbrotEvaluator`'s cycle check, `finalize_de_px` and `taylor::reciprocal`:** each looks like a copy but gives different last bits, or follows XaoS.

## Where the rest went

| What | Now in |
| --- | --- |
| One skip-table design for built-in and user formulas | [Engine follow-ups](../engine-review-follow-ups.md#one-skip-table-design) |
| Ideas for kernels, four-point deep zoom, distance estimation and missing benchmarks | [Engine follow-ups](../engine-review-follow-ups.md#ideas-from-the-code-reduction) |
| Tests for cancelling a render | [Engine follow-ups](../engine-review-follow-ups.md#missing-tests) |
| Settled retries trace formulas that boundary tracing excludes | [Loose end 9](../loose-ends.md#9-settled-retries-trace-formulas-that-boundary-tracing-excludes) |
| Navigation preferences lost when a URL is loaded | [Loose end 21](../loose-ends.md#21-loading-a-url-resets-the-navigation-preferences) |
| The pointer and the pseudo-3D tilt | [Loose end 22](../loose-ends.md#22-the-pointer-ignores-the-pseudo-3d-tilt) |
| Magnet's colors | [Loose end 23](../loose-ends.md#23-magnets-colors-depend-on-the-iteration-limit) |
| Palette files of XaoS, GIMP and Fractint | [Loose end 24](../loose-ends.md#24-palette-files-of-xaos-gimp-and-fractint-dont-load) |
| A test that depends on the speed of the computer | [Loose end 25](../loose-ends.md#25-a-test-depends-on-the-speed-of-the-computer) |
| Trying the browser studio by hand | [Loose end 26](../loose-ends.md#26-the-browser-studio-hasnt-been-tried-since-the-code-reduction) |
