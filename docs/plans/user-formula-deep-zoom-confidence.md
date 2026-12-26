# Confidence in deep zoom for user formulas

- **Date:** 2026-12-24
- **Status:** Planned (nothing here is started)
- **Baseline commit:** `bcad8e7` on `user-formula-compiler`
- **Scope:** Making deep zoom for user formulas cheaper to test and easier to trust, and measuring whether the project needs two deep-zoom engines. These are the structural concerns from the [review of the formula branch](complete/user-formula-compiler.md#verdict-of-the-review). None blocks the merge.

## Contents

- [How to work from this plan](#how-to-work-from-this-plan)
- [The concern](#the-concern)
- [The cost of the tests](#the-cost-of-the-tests)
- [Error bounds without a derivation](#error-bounds-without-a-derivation)
- [Wider automatic checks](#wider-automatic-checks)
- [One deep-zoom engine or two](#one-deep-zoom-engine-or-two)
- [Math functions used only in the browser](#math-functions-used-only-in-the-browser)
- [Checks](#checks)

## How to work from this plan

The rules in the [merge fixes](complete/user-formula-compiler.md#how-to-work-on-the-fixes) apply: record every result under its item as soon as it is known, including the ones that disappoint, and don't widen the scope.

This plan is mostly measuring and explaining. It changes little code, and where it does, pixels must not change:

- **Don't change a bound, a tolerance or a limit** in this plan, even one that looks too cautious or too bold. If a derivation shows that a constant is wrong, record the case that shows it and ask the maintainer. The jump tolerance of `1e-7` was chosen by the maintainer after testing looser values in the window.
- **Timing rules:** an idle machine, one benchmark at a time, the two versions alternated, best of several runs. The maintainer's laptop slows down under sustained load.
- **Installing a tool** such as `cargo-mutants` needs the maintainer's agreement first.
- **The maintainer is new to Rust and knows XaoS and its algorithms well.** Explain Rust in what you write for them. Don't explain perturbation.

The five sections are independent. The first is the most useful to do soon, because it speeds up every later check.

## The concern

Deep zoom for user formulas is three files: [taylor.rs](../../crates/xaos-core/src/formula_compiler/taylor.rs), [user_orbit.rs](../../crates/xaos-core/src/fractal/deep/user_orbit.rs) and [user_jumps.rs](../../crates/xaos-core/src/fractal/deep/user_jumps.rs), about 3,000 lines without their tests. The review read all of it and found no bug, but could not confirm by reading that the mathematics is right. What supports the code today:

- **Tests against exact arithmetic.** Pixels are compared with orbits computed only in high precision, for polynomials, folds, quotients, functions and Julia sets, down to `1e-250`. These are the right kind of test, because they don't compare the code with itself.
- **A random run in the review.** About 160,000 generated formulas drew small deep frames without a panic. That run checked for crashes, not for right pixels.

What is missing: derivations for several constants, any check that the tests would notice a planted mistake, and a cheap way to run the tests.

## The cost of the tests

**Grade:** ran.

A debug run of the core tests on the maintainer's Mac took 348 test-seconds, 48 s of wall time on its cores. The tests for user formulas took 296 of them. On `main` the whole suite is about 52. CI runs `./dev check` on Linux, macOS and Windows with fewer cores.

| Test | Seconds, debug build |
| --- | --- |
| `user_orbit::deep_julia_sets_match_exact_arithmetic` | 45.3 |
| `user_orbit::functions_match_exact_arithmetic` | 42.2 |
| `user_orbit::deep_views_match_exact_arithmetic` | 39.9 |
| `user_orbit::stopping_on_cycles_does_not_change_pixels` | 32.1 |
| `user_orbit::pixels_can_outlive_the_reference` | 27.8 |
| `user_orbit::quotients_match_exact_arithmetic` | 25.4 |
| `user_orbit::the_deepest_views_match_exact_arithmetic` | 19.5 |
| `formula_compiler::math::fast_functions_match_the_system_library` | 18.6 |
| `formula_compiler::real::functions_match_the_system_library` | 9.9 |
| `user_orbit::perturbation_and_f64_draw_the_same_picture` | 7.7 |

To repeat the measurement:

```sh
RUSTC_BOOTSTRAP=1 rustup run stable cargo test -p xaos-core --lib -- -Z unstable-options --report-time
```

`RUSTC_BOOTSTRAP=1` lets the stable test runner print times. Use it only for this measurement, never in `./dev` or CI.

**Steps, cheapest first. Stop when the tests for user formulas take under about 60 test-seconds, or ask the maintainer for a different target:**

1. **Find where the time goes.** Most of it is probably `exact_iterations`, which the `compare` helper in the tests of `user_orbit.rs` (line 1249) calls for each of 64 grid points and again for up to seven moved copies of each. Confirm with a timer around it in one slow test.
2. **Measure an optimized test build.** Run the same command with `--release` and record the times. If the ratio is large, try a profile override in the workspace [Cargo.toml](../../Cargo.toml) that optimizes only the core crate in test and development builds:

   ```toml
   [profile.dev.package.xaos-core]
   opt-level = 2
   ```

   Debug assertions and overflow checks stay on, because the profile is still `dev`. Record the test time, the time of a clean `./dev check`, and the time to rebuild after touching one core file, each before and after. The override also makes `./dev run` faster and stepping through core code in a debugger harder, so it is the maintainer's choice.
3. **Remove repeated work.** In `compare`, the exact count of a point is computed more than once. Cache it by point. This must not change what the tests assert.
4. **Shrink the tests, only with proof that they still catch mistakes.** Before reducing a grid or an iteration limit, plant three mistakes one at a time, confirm the unshrunk test fails for each, then confirm the shrunk test still fails for each. Use mistakes from the list under [wider automatic checks](#wider-automatic-checks). Record which test caught what.
5. **Last resort: mark the heaviest tests `#[ignore]`** and add a `./dev` task that runs them, called from CI. Ignored tests are forgotten easily, so do this only if the steps above fall short.

**Done when:** the before and after times are recorded here, the chosen steps are applied, and `./dev check` passes.

## Error bounds without a derivation

**Grade:** read.

These constants decide how far a jump may skip or when a method is valid. Each has at most a one-line comment.

| Constant | Where | What it does | What is recorded |
| --- | --- | --- | --- |
| `0.83`, `0.19`, `0.57` | `user_jumps.rs`, lines 445 to 447 | Bound `exp(w) - 1 - w` by `0.83 w²`, `sin(w) - w` by `0.19 w³` and `1 - cos(w)` by `0.57 w²` | "Bounds for differences up to 1/2" |
| `SHARE_Z = 0.98`, `SHARE_C = 0.019` | `user_jumps.rs`, lines 39 and 40 | How much of the second half's radius the first half of a joined jump may use up through `dz` and through `dc` | One line. The built-in tables use 0.49 and 0.98 for a similar purpose |
| `0.25 * slope / |c|` | `user_jumps.rs`, lines 106 and 114 | Keeps a jump clear of the critical point at `dz = -a / 2c` | A comment. Why a quarter and not another fraction isn't said |
| `0.2 * TOLERANCE` | `user_jumps.rs`, line 170 | The share of the tolerance for each third-degree term that a merge drops | A comment that there are such terms |
| `2.0` and `0.5` in `FoldJump::step` and `bounds` | `user_jumps.rs`, lines 300 to 330 and 425 to 440 | Half of the error and of the distance to a fold is reserved for `dz` alone, and a denominator may change by half its size | Short comments |
| `largest(4.0, …)` | `user_jumps.rs`, line 316 | The largest `dc` a fold jump is built for | "Views aren't larger than this." The default view of a user formula has a span of 5, and a user can zoom out further |
| `LARGEST_COEFFICIENT = 1e140` | `user_jumps.rs`, line 37 | Refuses jumps with huge coefficients | None |
| `32` and the factor `4` in `needs_longer_reference` | `user_orbit.rs`, line 871 | When a pixel that outlived the reference is worth a redraw with another reference | A paragraph on the idea, none on the numbers |
| `STEPS_BETWEEN_CHECKS = 32`, `LONGEST_CYCLE = 1000` | `user_orbit.rs`, lines 304 and 305 | How often and how far cycles are looked for | One line |
| `1e150` in `limited` | `formula_compiler/vm.rs`, line 508 | When a slope counts as infinite | One line |
| `SERIES_LIMIT = 1/64` | `formula_compiler/math.rs`, line 494 | Below it the short series are used | Covered by the test `small_differences_of_functions_keep_their_digits` |
| `MAX_INTEGER_BITS = 60`, `LARGEST_ANGLE = 1e6`, `MAX_TERMS = 48`, `MAX_C_DEGREE = 8`, `MAX_CUTS = 8`, `MAX_CUT_DEGREE = 8` | `formula_compiler/taylor.rs`, lines 45 to 57 | Size limits beyond which a formula has no deep zoom | One line each, enough for limits |

A first check by the reviewer on the first row: for `|w| ≤ 1/2` the tight values are 0.595, 0.169 and 0.511, and for `|w| ≤ 1` they are 0.718, 0.175 and 0.543. So the three constants hold with room. Why these particular values were chosen is not recorded.

**Steps:**

1. For each row, write down in the source why the value is what it is: a short derivation, or the measurement that chose it, or "chosen by trial" with the trial that would show a worse value failing. Keep comments short and put the longer reasoning in the algorithm guide under [jumps for polynomial user formulas](../algorithms.md#jumps-for-polynomial-user-formulas) and [jumps past folds](../algorithms.md#jumps-past-folds), which today say the functions "have simple bounds". The guide states mathematics without file paths.
2. Where a bound can be sampled, add a cheap test. For the first row: for many complex `w` with `|w| ≤ 1/2`, assert that `exp_rest` and `sin_cos_rests` stay below the three bounds. For `SHARE_Z` and `SHARE_C`: for random pairs of jumps, apply the joined jump and the two halves in turn at the edge of the joined radii, and assert that the difference stays below the tolerance.
3. Check the `largest(4.0, …)` comment. Find out what happens to a pixel whose `dc` is larger than 4: it should only lose its jumps and take single steps. Confirm with a test on a view with a span of 20, and correct the comment.
4. When the guide has the derivations, add them to question 5 of the [mathematics review](mathematics-review.md#5-is-the-coefficient-method-for-user-formulas-right-and-what-are-its-limits), so a mathematician sees them.

**Done when:** every row has a reason in the source, the sampled tests pass, and no pixel changed: `./dev test user_orbit` and `./dev test user_jumps` pass without edits to their expected values.

## Wider automatic checks

- **Keep the random run as a test.** The review's run is gone with its scratch folder. Rebuild it as an ignored test in the core crate, next to `random_text_never_panics` in `formula_compiler/tests.rs`, which feeds random texts to the compiler only. That file already has a `random_formula` generator to build on. What the review's run did:
  - **Formulas:** three kinds. Random token soup, to test the parser. Random expression trees up to depth 4 over `z`, `c`, small constants, `+ - * /`, integer powers from -2 to 64, and the functions that have deep zoom (`re`, `im`, `abs(re(…))`, `abs(im(…))`, `exp`, `sin`, `cos`, `sinh`, `cosh`). And trees over every function and input of the language, including `p`, `n`, `rand` and the two-argument functions.
  - **Initial values:** blank, `0`, `c`, `1`, `c/2+0.1` and `0.3+0.7*i`, or a random tree.
  - **Checks for each formula that compiles:** `iterate` with one, four and eight lanes at fixed points with and without cycle detection, with the single lane ending on the same bits as its lane in the group. Then a 24×16 frame through `ZoomEngine` at one of five centers and a span of `3`, `1e-3`, `1e-20` or `1e-40`, with 150 iterations, a squared bailout of 4 or 100, in parameter and Julia mode.
  - **Cost:** 60,000 formulas and 70,000 frames took 19 s in an optimized build with overflow checks and debug assertions on. A debug build will be much slower, so size the test for the profile it runs in.
- **Compare random formulas with exact arithmetic.** The review did not do this. For random formulas that have deep zoom, pick a view where iteration counts vary, and compare `evaluate_iterations` with `exact_iterations` as the `compare` helper does. Expect to find cases. For each, decide whether it is a bug, a pixel so close to a boundary that the count changes when it moves by a tiny part of its size, or a formula that should not claim deep zoom. Record every case here with its formula, view and verdict.
- **Check that the tests notice mistakes.** The [guided review plan](guided-code-review-and-rust-learning.md#checking-the-code-without-reading-all-of-it) names mutation testing with `cargo-mutants` for this, which needs an install the maintainer agrees to. Without the tool, plant these by hand one at a time, run `./dev test user_orbit` and `./dev test user_jumps`, and record which test fails, or that none does:
  - `0.83` changed to `0.083` in `user_jumps.rs`
  - `SHARE_Z` changed to `1.5`
  - the `twice` flag of a square's mixed products ignored in `taylor.rs`
  - the sign of a fold ignored in `FoldJump::linear`
  - `diffabs` replaced by a plain absolute value in `UserOrbit::next`
  - the `0.25` factor that keeps clear of the critical point changed to `1.0`
  - cycle skipping in `skip_cycles` advanced by one period too many
  - the test for a jump that ends on an escaped value removed from `settle`

  A mistake that no test catches is a finding: add a test that does, then remove the mistake. Never commit a planted mistake. Check with `git diff` after each one.
- **Other processors.** CI runs `check` on Linux, macOS and Windows, so the tests have run on x86-64 if CI ran for the branch. Confirm that from the CI results. Speed on x86-64 has never been measured, which the [formula plan](complete/user-formula-compiler.md#phase-2-speed) already tracks.

**Done when:** the random test exists and passes, the comparison with exact arithmetic has a recorded list of cases, and each planted mistake has a recorded result.

## One deep-zoom engine or two

**Grade:** read. A question to measure, not a task to remove code.

After the merge there are two ways to zoom deep. The built-in formulas use code written by hand for each formula: 3,792 lines in `perturbation.rs` and 790 in `bla.rs`. User formulas use the general method in the three files of this plan, which works from coefficients computed in high precision. The [complexity register](guided-code-review-and-rust-learning.md#complexity-register) lists this as an open row and says to compare the two once user formulas have skips. They have them now.

What is known, from the formula plan and the earlier review:

- **Accuracy:** against exact arithmetic, the built-in Mandelbrot was wrong in 133 to 302 of 5,760 pixels at spans from `1e-11` to `1e-30`, and the user formula `z^2+c` in at most 1.
- **Speed:** the maintainer found deep zoom for user formulas usable but not always at 60 frames per second, where the built-in one is.
- **A decision already made:** on 2026-12-23 the maintainer decided not to run a built-in formula's own code when a user formula equals it. Don't reopen that.

**Steps:**

1. Measure both engines on the same views. Formulas: `z^2+c` against `mandel`, `z^3+c` against `mandel3`, and `(abs(re(z))+i*abs(im(z)))^2+c` against Burning Ship. Spans: `1e-15`, `1e-40`, `1e-100` and `1e-200`, at locations with detail. For each, record the time of a full frame, the time per frame of a continuous zoom, and the number of pixels that differ from exact arithmetic. The ignored benchmark `user_formula_frame_speed` and the tests `a_user_formula_burning_ship_matches_the_built_in_one` and `distances_match_the_built_in_formulas` are starting points.
2. Fill in a table here and update the row in the complexity register with the numbers.
3. Give the maintainer the table with the three possible outcomes and a recommendation. The outcomes: keep both and say why in the two module headers. Or move some built-in formulas to the general engine where it is within an agreed margin of the hand-written one. Or decide that the general engine should become fast enough to replace the hand-written one, which would be a plan of its own.

**Done when:** the table is recorded and the maintainer has chosen. This plan removes no code.

## Math functions used only in the browser

**Grade:** read. Recorded so it isn't raised again without new numbers.

[real.rs](../../crates/xaos-core/src/formula_compiler/real.rs) has 520 lines of hand-written `exp`, `ln`, `sin`, `cos`, `sinh`, `cosh` and `atan2` for several points at once, and `math.rs` has about 200 more lines that use them. Only the browser build calls them. Every build tests them.

The formula plan measured them: in WebAssembly they take a quarter to two thirds of the time of the bundled math library. On the Mac the system library is as fast by itself and faster in whole frames, so native builds don't use them. That meets the rule that complexity must show a measured gain, and the code is contained in one module.

**Steps:** add a row for it to the complexity register with the grade "Measured". Take no other action. Revisit only if the browser's math library gets faster or the maintainer wants less code more than browser speed for formulas with functions.

## Checks

`./dev check`, `./dev lint` and `./dev docs` after each section. `./dev test --release` and `./dev bench` if any non-test code changed. Record the results at the end of this file and update the status line.
