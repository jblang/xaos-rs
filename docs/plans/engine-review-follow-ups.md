# Engine follow-ups

- **Date:** 2026-12-24
- **Status:** Partially completed (low bailouts are fixed)
- **Baseline commit:** `bcad8e7` on `user-formula-compiler`
- **Scope:** What the [review of the formula branch](complete/user-formula-compiler.md#review-before-merging) found in the calculation engine: `fractal/`, `zoom/` and the formula compiler. None of it blocks the merge. Some of it is older than the branch and was only noticed now. Its duplicated and dead code moved to the [code reduction plan](core-code-reduction.md) on 2026-12-25.

## Contents

- [How to work from this plan](#how-to-work-from-this-plan)
- [Low bailouts in the general kernels](#low-bailouts-in-the-general-kernels)
- [Cycle detection next to a waiting point](#cycle-detection-next-to-a-waiting-point)
- [Copies and rebuilds of skip tables](#copies-and-rebuilds-of-skip-tables)
- [A placeholder formula in user formula orbits](#a-placeholder-formula-in-user-formula-orbits)
- [Eight lanes as a stand-in for a property](#eight-lanes-as-a-stand-in-for-a-property)
- [Fragile spots in user formula orbits](#fragile-spots-in-user-formula-orbits)
- [Missing tests](#missing-tests)
- [Stale comments](#stale-comments)
- [Ideas from the code reduction](#ideas-from-the-code-reduction)
- [Checks](#checks)

## How to work from this plan

The rules in the [merge fixes](complete/user-formula-compiler.md#how-to-work-on-the-fixes) apply: test first, record every result under its item, don't widen the scope. Each item states its grade: ran, read or reported. Confirm a reported finding in the source before acting on it.

This plan touches the hottest code in the project, so it has rules of its own:

- **Measure every change.** Follow [performance comparisons](../development.md#performance-comparisons). Run `./dev bench` before and after on an idle machine, never two benchmarks at once. The maintainer's laptop slows down under sustained load, so alternate the two versions and take the best of several runs.
- **A cleanup that makes a benchmark slower is dropped.** Record the numbers and the decision. The [rule on complexity](../development.md#complexity-must-earn-its-place) asks for the measurement either way.
- **Samples must not change** unless the item says they do. For a cleanup, render the same views before and after and compare the samples exactly.
- **Don't loosen accuracy for speed.** The perturbation threshold and the BLA tolerance of the built-in formulas stay as they are.
- **`unsafe` stays in `zoom/worker_pool.rs`.**
- **Formatting has drifted** in `perturbation.rs`, `reference_orbit.rs`, `bla.rs`, `fractal/mod.rs`, `fractal/tests/mod.rs` and in `zoom/cols.rs`, `mod.rs`, `scheduler.rs`, `tests.rs` and `orbit_worker.rs`. Don't run rustfmt on them. Match the surrounding style by hand.

The items are independent. Line numbers refer to the baseline commit.

## Low bailouts in the general kernels

**Fixed 2026-12-25** by the [code reduction](core-code-reduction.md#formula-kernels-and-deep-zoom-the-rest), which gave the multibrots and Burning Ship one loop that tests every step. The likely cause below was right. `four_points_match_one_with_low_bailouts` covers all 32 formulas at squared bailouts of 0.5 and 1.5, with and without auxiliary data and cycle detection. The benchmark shows no change in speed.

**Grade:** ran. Older than the branch: `main` and the branch give the same numbers.

**Problem:** with a squared bailout below 4, a point evaluated alone and the same point in a group of four can get different samples. The [merge fixes](complete/user-formula-compiler.md#fix-mandelbrot-groups-at-low-bailouts) repair the fast Mandelbrot path without auxiliary data. These paths remain:

| Formula | Squared bailout | Start offset | Points of 19,200 that differ | With auxiliary data |
| --- | --- | --- | --- | --- |
| Mandelbrot, fast path | 0.9 | 0 | fixed by the merge fix | 102 |
| Mandelbrot, fast path | 2.0 | 0 | fixed by the merge fix | 36 |
| Mandelbrot, general kernel | 0.9 | 0.1 | 628 | 0 |
| `Mandel3` | 0.9 | 0 | 124 | 0 |
| `Mandel3` | 2.0 | 0 | 0 | 0 |
| `Mandel3` | 0.9 | 0.1 | 302 | 0 |
| Burning Ship | 0.9 | 0 | 249 | 0 |
| Burning Ship | 2.0 | 0 | 348 | 0 |
| Burning Ship | 0.9 | 0.1 | 399 | 0 |
| `Mbar` | 0.9 and 2.0 | 0 and 0.1 | 0 | 0 |

Every formula in the table gave 0 at squared bailout 4. The grid is the one in the merge fix: `x` from -2 in steps of 2.6/160, `y` from -1.2 in steps of 0.02, 251 iterations, `evaluate_sample` against `evaluate_4_samples` and the same pair with auxiliary data, periodicity off. Only these four formulas were tried.

**Likely cause, not traced:** the group kernels step in blocks and test for escape at the end of a block, which is exact only when an orbit that leaves the bailout circle never returns. The scalar routines test more often. The auxiliary kernels mostly agree, which suggests they test every step.

**Steps:**

1. Ask the maintainer first whether exact agreement at low bailouts matters. The default bailout of every formula is unaffected, and the question is whether XaoS users lower the bailout in practice. The original XaoS also steps in unrolled blocks, so check what it draws at a low bailout. The project's rule is to match XaoS when in doubt.
2. Extend `single_points_match_groups_at_any_iteration_limit` in [fractal/tests/mod.rs](../../crates/xaos-core/src/fractal/tests/mod.rs) (line 2083) with squared bailouts of 0.9 and 2.0, all formulas, with and without auxiliary data. Run it to get the full list of formulas that fail.
3. For each failing kernel, find the smallest bailout at which leaving the circle is final. Below it, evaluate every lane with the routine that tests every step, as the merge fix does. The default path must not gain a branch inside its loop.
4. Benchmark. The default bailout must not get slower.

**Done when:** the extended test passes for every formula, or the maintainer has decided that low bailouts are out of scope, with that decision and the table above recorded in the [formula reference](../formulas.md).

## Cycle detection next to a waiting point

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

## Copies and rebuilds of skip tables

- **Extending a user formula orbit copies tables that are then rebuilt (reported).** `ReferenceOrbit::clone_without_bla` in [reference_orbit.rs](../../crates/xaos-core/src/fractal/deep/reference_orbit.rs) (line 494) exists so that the skip tables of built-in formulas aren't copied before `extend` replaces them. For a user formula it clones the whole `UserOrbit`, including `jumps`, `fold_jumps` and `steps`. A `Jump` takes 96 bytes and there is about one per step. It runs on the render thread before the extension is handed to the worker (`zoom/mod.rs`, line 1333). Fix: give `UserOrbit` a clone that leaves those three empty and use it here. Check that nothing reads them between the clone and the rebuild.
- **A cancelled built-in orbit rebuilds its table for nothing (reported, older code).** `extend_inner` calls `rebuild_bla` when it is cancelled (`reference_orbit.rs`, line 642), and every caller then drops the orbit. Confirm that no caller keeps a cancelled orbit, then remove the call.
- **Building jump levels clones each level (read).** `JumpTable::join_all` in [user_jumps.rs](../../crates/xaos-core/src/fractal/deep/user_jumps.rs) (line 581) does `previous.clone_from(&level)` and then pushes `level`. Join the next level from `table.levels.last()` instead.

**Done when:** `./dev test user_orbit`, `./dev test orbit` and `./dev test --release` pass. For the first item, record the time to extend a long user formula orbit before and after, for example 200,000 steps.

## A placeholder formula in user formula orbits

**Grade:** reported, and read in part.

**Where:** `ReferenceOrbit` in [reference_orbit.rs](../../crates/xaos-core/src/fractal/deep/reference_orbit.rs) has `formula: PerturbFormula` and `user: Option<Box<UserOrbit>>` (line 362). For a user formula, `formula` is set to `PerturbFormula::Mandel` as a placeholder (line 448). Six checks written by hand in [perturbation.rs](../../crates/xaos-core/src/fractal/deep/perturbation.rs) (lines 256, 271, 333, 433, 483 and 502) return early when `user` is set, so the placeholder is never read. A seventh entry point added later without the check would silently calculate the Mandelbrot set.

**Fix:** make the two cases one `enum`, so that code can't reach the built-in formula of a user formula orbit without a `match`. The compiler then finds every place that needs a decision. `OrbitFormula` in `user_orbit.rs` already has the right shape for the formula alone.

**Steps:** change the field, follow the compiler errors, and keep each of the six early returns as a `match` arm. This is a refactor with no change in behavior.

**Done when:** `./dev check`, `./dev lint` and `./dev test --release` pass, and `./dev bench` shows no change in the perturbation rows.

## Eight lanes as a stand-in for a property

**Grade:** reported.

**Where:** `LaneBatch::flush` in [zoom/rows.rs](../../crates/xaos-core/src/zoom/rows.rs), which rows and columns share.

A partly filled batch may be padded with a repeated point only if a sample doesn't depend on the other points in its group. The code tests `self.lanes == 8` for that. It is true today for the two kernels with eight lanes, and it would break without a warning for a future kernel that has eight lanes and lacks the property.

The property also holds for the fast Mandelbrot kernel with four lanes, which is what x86-64 uses. There, two or three points with cycle detection are evaluated one at a time although they could share a group.

**Fix:** add a method to `PixelEvaluator` next to `lanes` and `is_user_formula` in [groups.rs](../../crates/xaos-core/src/fractal/groups.rs) that states the property by name, and use it in `flush`. Then measure whether padding helps the fast Mandelbrot kernel with four lanes. On the maintainer's Mac that needs the lane count forced to four for the measurement.

**Done when:** samples are unchanged, and the measurement for four lanes is recorded.

## Fragile spots in user formula orbits

Neither is a bug today.

- **`compute_for_formula` returns `None` for two reasons (reported).** In [reference_orbit.rs](../../crates/xaos-core/src/fractal/deep/reference_orbit.rs) (line 444), `None` means cancelled or that `UserOrbit::new` could not build the formula. One caller unwraps it (`zoom/orbit_worker.rs`, line 460) and export would report "Render cancelled". Whether a formula has deep zoom is decided in `UserFormula::compile` with differences in both `z` and `c`, while `UserOrbit::new` builds programs with fewer differences. That is safe only while fewer differences can never make `TaylorProgram::build` fail. About 140,000 random frames in the review hit no panic, which supports it. Fix: either return a `Result` that tells the two apart, or add a test that for many formulas, deep zoom reported by `compile` implies that `UserOrbit::new` succeeds in both modes.
- **A cancelled user formula orbit is left inconsistent (reported).** `UserOrbit::extend` in [user_orbit.rs](../../crates/xaos-core/src/fractal/deep/user_orbit.rs) (lines 240 to 243) sets the length on cancel and leaves `steps`, the cycle and the jump tables stale. Every caller drops a cancelled orbit. Fix: a comment at the return that says so, or clearing the stale parts. Don't rebuild them there.

## Missing tests

- **Eight lanes against one for the fast Mandelbrot kernel (reported).** `rows_do_not_depend_on_the_group_size` in `fractal/formula.rs` covers user formulas only. The merge fix adds a comparison at low bailouts. Add one at the default bailout with cycle detection on.
- **Row tails for a built-in formula (reported).** Nothing checks `evaluate_row` with lengths that leave 1 to 7 points over for a built-in kernel.
- **The eight-lane Mandelbrot path runs only on aarch64 (reported).** `PixelEvaluator::lanes` returns 8 for it only there (`groups.rs`, line 51), so a test run on x86-64 never reaches it through the engine. Call `MandelbrotEvaluator::evaluate_8_samples` directly in a test so every platform checks it.

## Stale comments

- **`fractal/groups.rs`, lines 21 to 23:** says built-in kernels work on four points. The fast Mandelbrot kernel works on eight on aarch64.
- **`fractal/groups.rs`, line 51:** gives no reason for eight lanes on aarch64 only. The reason is in the [formula plan](complete/user-formula-compiler.md#results). Put one sentence in the code.
- **`fractal/deep/bla.rs`, lines 319 and 320:** lists two of the five terms that a merge drops. The test beside it allows an error of `1e-7` times the length, so it would not notice the other three. Complete the comment, and consider a tighter test.
- **`zoom/transfer.rs`, line 171:** the threshold was lowered to a bare `400_000`, while its sibling at line 278 stays at `1_000_000`. Name both constants and say why they differ, or make them equal if a benchmark shows no reason.
- **`fractal/deep/user_orbit.rs`, line 1183:** `exact_iterations` is described as "slow, for tests", but `evaluate_bigfixed_for_spec` in `reference_orbit.rs` (line 317) calls it, and that function is public. Only tests call it today. Say what is true.
- **[Architecture guide](../architecture.md), "Tail lane padding":** describes padding of batches without cycle detection only. Padding now also applies with detection for kernels whose samples don't depend on the group.

## Ideas from the code reduction

The work on the [shared loop](core-code-reduction.md#the-step-of-each-formula) suggested these on 2026-12-25. None removes code, and only what is marked "ran" was measured. Each needs its own measurement or decision before any work.

| # | Idea | Why | Check first |
| --- | --- | --- | --- |
| 1 | A permanent test of kernel output: stored checksums of the samples of every formula, for one and four points, plain and auxiliary, in both modes | The bit-for-bit comparison with the old kernels went away with them. The next change to `kernels/shared_loop.rs` has nothing to compare with | Whether the checksums are the same on every platform that CI builds. Floating-point results can differ where the compiler contracts a multiply and an add |
| 2 | A standing benchmark for the 25 formulas of the shared loop: rows in `--speedtest-full`, or `shared_loop_speed` kept as an ignored test | `--speedtest-full` draws none of them, and `four_lane_speed` compares four points with one, not today with yesterday. A slowdown would go unnoticed | Which three or four formulas stand for the rest. Candidates: Newton (can fail), Magnet (two exits), Clock (short orbits), Spider (one array per variable) |
| 3 | Skip the smooth fraction when the coloring doesn't use it, with a constant parameter on the loop, as XaoS has `SCALC` beside `CALC` | For formulas with short orbits, the two logarithms and two divisions of each point cost more than the iteration: most of Manowar's 48 ns for a group of four. It may be the largest gain left for the fast formulas | Whether the fraction really goes unused. Solid guessing and gap filling interpolate `smooth_frac`, and switching to smooth coloring would then need a recalculation |
| 4 | XaoS's smoothing for the Mandelbrot family and Burning Ship: interpolate between the last two sizes of `z`, as `exterior_smooth_ratio` does for the other formulas | With the bailout of 4 that became the default on 2026-12-25, `exterior_smooth_degree` leaves a visible edge at the cutoff circle. It was hidden at 256 | It changes pixels, the kernels, deep zoom and distance estimation, so it is a decision. [What stays](core-code-reduction.md#what-stays) records that the two functions differ on purpose: find out why first |
| 5 | Magnet's colors when the iteration limit rises | See [loose end 23](loose-ends.md#23-magnets-colors-depend-on-the-iteration-limit) | Whether it shows in the studio |
| 6 | Cheaper inside points for Burning Ship | Cycle detection saves only about a third of their time (890 instead of 1,415 ns a point near the hull), but almost 90% for Mandel3 (289 instead of 2,335 ns). They are why Burning Ship zooms slowly (ran, 2026-12-25) | Whether its orbits really settle late, or the tolerance and the points it saves for comparison don't suit it. XaoS's own detection is the reference |

Not proposed: moving the multibrots and Burning Ship into the shared loop. Their loops are tuned by hand and tied to cycle detection and distance estimation, and the shared loop already costs the fastest formulas 1 to 3 ns per group.

## Checks

For each item, the tests and measurements named under it. Before handing the plan back: `./dev check`, `./dev lint`, `./dev test --release`, `./dev bench`, `./dev web-check`, `./dev web-build` and `./dev docs`. Give the maintainer the first two [manual checks](complete/user-formula-compiler.md#merging-the-branch) to repeat, because this plan changes how built-in formulas are calculated. Record the results at the end of this file and update the status line.
