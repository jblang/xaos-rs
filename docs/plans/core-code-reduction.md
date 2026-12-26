# Code reduction in the core crate

- **Date:** 2026-12-25
- **Status:** Partially completed ([tier 1](#tier-1-dead-code) is done. In tier 2 the comparison test for the [deep-zoom loops](#the-deep-zoom-loops-of-built-in-formulas) exists, the loops for one point are merged, and folding `mandel`'s four-point loop into the general one was measured and dropped. The [rescaled loops](#can-the-rescaled-loops-go) are gone. For the [step of each formula](#the-step-of-each-formula), every formula keeps its four-lane code, and one shared loop (item L) now runs 25 of the 32 formulas. The multibrots and Burning Ship keep their own loops. The orbit trace (item C) takes its steps from the kernels. The [plain and rotated evaluators, and the row and column batches](#plain-and-rotated-evaluators-rows-and-columns) are merged. [Tier 3](#tier-3-when-the-file-is-open-anyway) is done, except for the items that [need a yes](#small-output-changes-that-need-a-yes). Next: the [investigations](#to-investigate-after-the-consolidation) and the [file moves](#reorganize-the-files-after-the-consolidation))
- **Baseline commit:** `e34a205` on `main`
- **Scope:** Code in [xaos-core](../../crates/xaos-core/src/lib.rs) that is dead or written more than once, and one row loop in the desktop export that duplicates it. Most items change no pixel, file format or URL. The ones that do are kept apart: [two experiments](#experiments-that-change-pixels) on deep zoom, and a short list of [small output changes](#small-output-changes-that-need-a-yes) that need the maintainer's yes. The duplicated and dead code of the [engine follow-ups](engine-review-follow-ups.md) moved here on 2026-12-25. New features are out of scope.

## Contents

- [How to work from this plan](#how-to-work-from-this-plan)
- [Order of work](#order-of-work)
- [Where the lines are](#where-the-lines-are)
- [Comparison tests come first](#comparison-tests-come-first)
- [Tier 1: dead code](#tier-1-dead-code)
- [Tier 2: code that must change together](#tier-2-code-that-must-change-together)
- [Tier 3: when the file is open anyway](#tier-3-when-the-file-is-open-anyway)
- [Experiments that change pixels](#experiments-that-change-pixels)
- [To investigate after the consolidation](#to-investigate-after-the-consolidation)
- [Reorganize the files after the consolidation](#reorganize-the-files-after-the-consolidation)
- [What stays](#what-stays)
- [Checks](#checks)

## How to work from this plan

The rules of the [engine follow-ups](engine-review-follow-ups.md#how-to-work-from-this-plan) apply to every item that touches `fractal/` or `zoom/`: benchmark before and after, drop a cleanup that makes a benchmark slower, keep samples exactly the same, keep `unsafe` in `zoom/worker_pool.rs`, and don't run rustfmt on files whose formatting has drifted. In addition:

- **Compare before changing.** Each item needs a [comparison test](#comparison-tests-come-first) that passes before the old code is removed. If old and new code disagree, the refactor has changed behavior: stop and record the case.
- **An item that changes output says so.** Only the [experiments](#experiments-that-change-pixels) and the [small output changes](#small-output-changes-that-need-a-yes) may change what a user sees, and each has its own conditions. Every other item must leave samples, files and URLs exactly as they are.
- **One item per commit.** Reviewing a 2,000-line refactor line by line isn't realistic. A small commit with a passing comparison test is.
- **Grades:** *ran* means a build, test or benchmark showed it. *Read* means the writer read the code, diffing the copies where there are copies. *Reported* means a reviewing agent read it and nobody has confirmed it since. Confirm a reported item in the source before acting on it.
- **Don't widen the scope.** A bug found on the way goes to [loose ends](loose-ends.md), not into the same commit.
- **Record results as they come,** under the item, failures included.
- **The maintainer is new to Rust.** Explain the Rust in what you write for them, as the [guided review plan](guided-code-review-and-rust-learning.md) does.

Line numbers refer to the baseline commit. Sizes are estimates from reading, not from making the change.

## Order of work

Fewer lines are not the goal. The goal is fewer places that must be edited together, because that is where a change gets made in one copy and forgotten in another. The items are ordered by that, in three tiers:

| Tier | What | Why this position | Estimated lines |
| --- | --- | --- | --- |
| [1](#tier-1-dead-code) (done) | Dead code | No comparison test or benchmark needed, and less code to carry through the later tiers | About 700 removed |
| [2](#tier-2-code-that-must-change-together) | The deep-zoom loops, the step of each formula, the plain and rotated evaluators, rows and columns | One change to a formula or a loop needs the same edit in two to twelve places today | 3,500 to 3,800, or about 1,100 more with the [generic runner](#the-step-of-each-formula) |
| [3](#tier-3-when-the-file-is-open-anyway) (done) | Everything else: local repetition, 20 to 80 lines at a time | Each needs its own comparison test, and many a benchmark, which costs more than the item saves on its own. Do one when the file is being changed for another reason | 2,350 |
| [Experiments](#experiments-that-change-pixels) | Deleting the rescaled deep-zoom loops, and one skip-table design | They change pixels, so they are decisions, not cleanups | Counted in tier 2, plus 600 for the skip tables |

The estimates add up to about 7,000 of the crate's 58,200 lines. Treat the sum as a rough size, not a target: about 135 lines were shown by a build, about 3,000 were read by the writer (mostly deep zoom), and the rest, a little over half, was reported by agents and not confirmed.

**So far (ran 2026-12-25):** `crates/xaos-core/src` went from 58,226 lines to 50,658, tests included, and without tests from 45,124 to 37,367.

## Where the lines are

| Area | Lines, tests included | Removable, estimated | Mostly from |
| --- | --- | --- | --- |
| `fractal/` deep zoom of built-in formulas (`perturbation.rs`, `bla.rs`) | 4,582 | 2,800 | One loop written about a dozen times, and a second skip-table design |
| `fractal/` kernels and the rest, `btrace.rs` | 11,846 | 1,900, or 3,000 with the [generic runner](#the-step-of-each-formula) | Each formula's step restated in the auxiliary kernels and the orbit trace |
| `zoom/`, `viewport.rs`, `bigfixed.rs` | 11,133 | 1,000 | Retry loops, resolvers and reset blocks written several times |
| `filters/`, `palette/`, `formula_compiler/` | 12,632 | 650 | Rotation and blur loops written twice, repeated checks in the filters |
| `nav/`, `scene/`, `xaos_files/`, `scripting/`, `overlay/` | 13,131 | 650 | Dead code, the URL decoder, clock scheduling |
| Not surveyed: the deep zoom of user formulas (`user_orbit.rs`, `user_jumps.rs`, `orbit.rs`), `formula_compiler/real.rs`, `lib.rs`, `time.rs` | 4,900 | None planned | See [what stays](#what-stays) |

The largest source of copies is the same everywhere: when several independent choices combine (which formula, one point or four, with or without coloring outputs, shallow or deep), a copy was written by hand for each combination. Rust can generate those copies from one function. A *generic* function takes a type or a constant as a parameter, such as `fn trace<const JULIA: bool>`, and the compiler builds a separate, fully specialized version for each value it is called with. This is called *monomorphization*, and it works like C++ templates: the copies still exist in the program, but not in the source, and they cost nothing at run time if the small step functions are inlined. The crate already uses this in `standard.rs` (`start::<L, true>`), in `evaluate_4_samples_general_const` and throughout the deep zoom of user formulas.

Some choices need more than a constant. When the variants keep different data, the tool is a *trait*: a named set of functions that several types each implement in their own way. The loop is written once against the trait, and the compiler again builds one specialized copy per type.

## Comparison tests come first

A refactor is safe when the new code gives exactly the same output as the old code. There are two ways to show that.

- **Old against new (preferred).** In the commit that adds the new function, keep the old one and mark it `#[cfg(test)]`, an attribute that compiles an item only for tests. A test runs both on the same inputs and compares every output bit for bit. The next commit deletes the old function and that test. This works on every platform and needs no stored values.
- **Stored values.** Record today's output and compare with it later. Use this where the old code can't be kept beside the new, such as whole frames or decoded URLs. It has a limit: `ln`, `sin`, `exp` and `pow` come from the system math library, and Rust documents their last bits as varying between platforms. Every smooth iteration value goes through `ln`, so stored hashes of samples or frames can't be checked in CI on all three systems. Store values only where no such function is involved (iteration counts of polynomial formulas, decoded URLs, palette bytes). Otherwise make the test `#[ignore]` and run it before and after on one machine.

What to compare: for samples, the iteration count and the bits of the smooth fraction. For auxiliary output, also the bits of the last `z` and of the distance estimate. Where a hash is needed, write a small hash function in the test, because the core has no dependencies.

| Test | Method | For | Grade |
| --- | --- | --- | --- |
| Every built-in perturbation formula, in parameter and Julia mode, for all three outputs, one point and four. Half-widths `1e-20`, `1e-60`, `1e-100` and `1e-125` for the unscaled loops, and `1e-140`, `1e-200` and `1e-260` (the engine's limit) for the rescaled ones | Old against new | [Deep-zoom loops](#the-deep-zoom-loops-of-built-in-formulas) | read |
| `evaluate_sample_with_aux` and its four-lane form for all 32 formulas, both modes, cycle detection on and off: count, smooth fraction, last `z`, distance estimate | Old against new | Items A and L of [the step of each formula](#the-step-of-each-formula) | reported |
| `evaluate_sample_with_aux` against `evaluate_sample`: count and smooth fraction for all 32 formulas. *Done 2026-12-25:* `auxiliary_output_keeps_the_plain_samples`. All 32 formulas agree bit for bit, for one point, four points and distances, in both modes, with and without cycle detection. It caught 8 of 8 mistakes planted in `auxiliary.rs` | Two paths of today's code | The decision on item L, which would make the two paths one | reported |
| The `points`, `escaped` and `converged` output of the orbit trace for all 32 formulas at a few points. *Done 2026-12-25:* results under [the step of each formula](#the-step-of-each-formula). `orbit_traces_end_where_the_renderer_ends_them` stays | Old against new | Item C | reported |
| Frames over a scripted sequence of zoom, pan, rotation, resize and coloring changes. Builds on `incremental_pixel_resolve_matches_full_resolve_bit_for_bit` | Stored hashes, `#[ignore]` | [Zoom engine](#the-zoom-engine) | reported |
| `FilterPipeline` output across rotation, dynamic resolution, motion blur, edge, emboss, pseudo-3D and stereogram settings, and palette generation | Old against new for single functions, stored hashes with `#[ignore]` for the pipeline | [Filters and palettes](#filters-palettes-and-the-formula-compiler) | reported |
| A fixture of old position URLs, including `custom:` and `proc:` palettes | Stored values (the decoded state has no math functions behind it) | [Session and scenes](#session-scenes-files-and-scripts) | reported |

## Tier 1: dead code

Check each with `./dev check`, `./dev lint` and `./dev web-check`.

**Confirmed by a build (ran). Done 2026-12-25, 149 lines net.** On 2026-12-25 these 20 public functions and three more (below) were deleted in a scratch worktree. The workspace built with all targets, without default desktop features, and for WebAssembly (`xaos-core` and `xaos-web`). A search of the whole repository for their snake_case and camelCase names found only archived plans. Delete them, and the imports the compiler then reports as unused.

- `ComplexRect::x_min_f64`, `x_max_f64`, `y_min_f64`, `y_max_f64` and `Viewport::pixel_to_complex` in `viewport.rs`
- `SessionController::set_xaos_c256`, `set_auto_rotate`, `set_edge_filter`, `set_continuous_rotation_speed`, `set_navigation` and `observe_autopilot_samples` in `nav/session.rs`
- `UserConfig::default_path` in `nav/config.rs`, `VirtualClock::active_track_count` in `scripting/clock.rs`
- `AxisPlan::mirror_source_opt` and `has_mirror_target` in `zoom/dp.rs`
- `SampleAux::copy_pixel` and `AuxRowMut::copy_span_from` in `palette/transfer.rs`
- `FilterPipeline::config_mut` and `DynamicResController::current_divisor` in `filters/`
- `OverlayColor::to_truecolor` in `overlay/mod.rs`

**Held back: the pointer mapping of `CoordMapping`.** `CoordMapping::render_complex_rect` and `screen_to_complex_offset_from_screen_rect`, and `FilterPipeline::fractal_to_screen`, have no caller either, and about 260 more lines of `CoordMapping`'s pointer methods are called only by tests. Don't delete them. They port XaoS's pointer conversion through rotation and pseudo-3D, and the studio should be using them. [Loose end 22](loose-ends.md#22-the-pointer-ignores-the-pseudo-3d-tilt) owns that fix. If the maintainer decides against it there, these lines become dead code and come back to this list.

**`overlay/cpu_render.rs` (ran). Deleted 2026-12-25, 253 lines and its tests.** The maintainer decided against keeping a second overlay renderer. Only two tests used it: export draws overlays with tiny-skia in [export/overlay.rs](../../crates/xaos-desktop/src/export/overlay.rs), which also handles the blanked screen. The test that overlays leave the engine and session alone went with it, because the renderer got only a shared reference to the scene and never saw the session, so the compiler already guaranteed what it checked. The architecture guide, the algorithm guide and the dynamics plan no longer mention the file.

**Reported, then confirmed in the source and by a build (ran). Done 2026-12-25, about 220 lines net,** except where noted.

- **Unused metadata (about 100 lines).** `FormulaMeta::is_implemented` is `true` for all 32 formulas and read only by tests. `FormulaMeta::smooth_degree` is read only by a test. `FilterId::shortname`, `display_name` and `from_shortname` (`filters/mod.rs` lines 78 to 114) have no callers. The `id()` methods of the six filter trait implementations are never called. `FormulaMeta.supports_btrace` is already covered by [loose end 9](loose-ends.md#9-settled-retries-trace-formulas-that-boundary-tracing-excludes).
- **Used only by tests (about 80 lines).** `ZoomEngine::exact_rotation_rad`, `supersample_pixels` and `supersample_pixels_cancellable` (`zoom/mod.rs` lines 347 to 367 and 576 to 579), `render_boundary_trace` (`btrace.rs` lines 501 to 526), `scene::save_scene`, `FilterPipeline::apply_full_frame`, `MotionBlurFilter`'s `apply_image`. Move what tests need into the tests, or mark it `#[cfg(test)]`.
  - *Result:* the tests now call the functions that the program uses, so nothing needed `#[cfg(test)]`. `exact_rotation_rad()` had no caller at all.
  - *Not done:* `apply_image` is a required function of the `ImageFilter` trait, so it goes when the trait goes, with "Filter traits" in [tier 3](#filters-palettes-and-the-formula-compiler).

**Unreachable branches (ran). Done 2026-12-25, 39 lines net.** A build can't confirm these, because the code compiles either way. They rest on an agent's reading of when a branch can run. Before deleting one, put a `panic!` in it and run `./dev test --release` and `./dev bench`. If nothing reaches it, delete it. If something does, that is a finding to record.

- The aux-row `None` branch in `zoom/mod.rs` lines 1606 to 1611.
- The aux copies in `apply_row_symmetry` and `apply_column_symmetry` (`zoom/transfer.rs` lines 327 to 395), said to run only when aux is off.
- The no-op `render_buf.truncate` at `filters/mod.rs` line 1156.
- The `need_recolor` term at `zoom/mod.rs` line 735. This one is plain logic and needs no panic test: `(need_recolor || has_valid_frame) && has_valid_frame` is `has_valid_frame`.

Results:

- **Panic test:** with a `panic!` in the first three, `./dev test --release` and `./dev bench` reached none of them. The benchmark that ran was the short one, which has no auxiliary coloring, so the tests carry that evidence.
- **Why they can't run:** `render_frame` allocates the auxiliary buffers before the full auxiliary pass. It turns symmetry off whenever auxiliary coloring is on. `apply_sample_stage` gets a slice (a borrowed view of fixed length), so it can't change the length of `render_buf`.
- **What guards it now:** the full auxiliary pass stops with a message if its buffers are missing, and a `debug_assert!` (checked in debug builds only) before the mirroring replaces the two inside the symmetry functions.
- **Checks for all of tier 1:** `./dev check`, `./dev lint`, `./dev web-check` and `./dev test --release` pass after each of the three groups.
- **Speed:** `--speedtest-full`, 20 alternating runs each of the baseline and the finished tier on the maintainer's Mac. Every median is within 3% of the baseline, in both directions, and within the baseline's own spread. 4K zoom took 9.21 ms against 9.27, Aux + DE Mandelbrot 2.00 ms against 2.01.

## Tier 2: code that must change together

### The deep-zoom loops of built-in formulas

[perturbation.rs](../../crates/xaos-core/src/fractal/perturbation.rs) is 3,792 lines, 30 of them tests, because it holds the same loop about a dozen times. The loop itself (skip if a skip is valid, add the delta to the reference, test the bailout, re-center, step) is about 90 lines in `trace_unscaled`. Four choices multiply:

| Choice | Options | Where it shows |
| --- | --- | --- |
| Formula | `mandel` in parameter mode, written out by hand, or the others | `trace_unscaled` against `trace_general_unscaled` |
| Depth | unscaled, or rescaled below a half-width of `1e-130` | every `_rescaled` function |
| Points | one, or four (finishing in pairs) | `trace_*` against `evaluate_4_samples_*` and `finish_2_lanes_*` |
| Output | count, last `z`, or derivative for distance | `trace_with_aux_*` and `trace_with_de_*` |

A diff of `trace_unscaled` (lines 1232 to 1331) against `trace_general_unscaled` (2282 to 2443) shows four differences: which skip table is searched, the Julia re-centering test, a direct `f64` finish in Julia mode, and the step. The general loops pick the step with a `match formula` on every iteration (`step_delta_unscaled`, line 3561), which is probably why `mandel` has its own copy. `evaluate_4_samples_general_const<FORMULA, IS_JULIA>` (line 1497) already shows the cure.

**Steps (read).** Steps 1 to 3 change no pixel and leave the rescaled loops alone. Step 4 is an experiment with its own conditions.

1. **Write the comparison test,** the first row of [comparison tests](#comparison-tests-come-first), for the unscaled depths. *Done 2026-12-25 (ran), for the rescaled depths too:* `perturbation_comparison.rs`, against `perturbation_before.rs`, a frozen copy of the old evaluator that only tests compile. Delete both after step 5.
   - *Views:* 16 (8 formulas, parameter and Julia mode) at 8 sizes from `1e-12` to `1e-260`, each centered on a point whose orbit lands on a repelling cycle, so that there is detail at any depth. References that stay inside, that escape, and that are too short, with and without skips.
   - *Does it notice mistakes?* 130 faults were planted one at a time in a scratch copy, in every loop: a wrong count, index or flag, or a value off by 1e-5. It caught 129 (more views were added with step 2). The last one can't change a result: `evaluate_4_samples_rescaled` sets `hit_exhausted` at the end of an escaped reference, and `finish_2_lanes_rescaled` then sets it again.
   - *Limit:* the last `z` of single points is compared in full `f64`. Groups of four and distances are compared as the `f32` that samples store, so a change in the last bits of an `f64` can go unnoticed there.
   - *Time:* about 1.5 s in a debug build.
2. **One loop for one point,** generic over formula, Julia mode and output. It replaces `trace_unscaled`, `trace_general_unscaled`, `trace_with_aux_unscaled` and `trace_with_de_unscaled` with their cold paths. The output choice keeps different data per variant (nothing, the last `z`, or a derivative), so it is a trait, not a constant. Each generated copy must do the same operations in the same order as the function it replaces.
   *Done 2026-12-25 (ran).* `perturbation.rs` went from 3,796 to 2,857 lines.
   - *What it is:* `unscaled_loop`, compiled once per formula, mode and thing to follow. The trait `Follow` has two implementations: `()` follows nothing, and `Slope` the derivative for distances. The last `z` needs no variant of its own, because the loop always has it.
   - *More than planned:* the plain, last `z` and distance versions of the rescaled loop differed only in what they returned, and all called the unscaled loops. They are one function now too, `follow_rescaled`. Left for step 5: `trace_rescaled` (Mandelbrot, one point) and the rescaled loops for four points.
   - *Same results:* the comparison test passes. Mistakes planted in the new loops showed that no view rebased while still deep, so a test for orbits near a cycle through zero was added. It now catches 41 of 44, and the other three can't change a result in `f64`.
   - *Speed, one orbit at a time* (`loop_times`, an ignored test, medians of 5 runs over 34 views, new against old): one point 0.99, last `z` 0.96, distance 0.95, four points 0.99. The slowest row is 1.04.
   - *Speed, whole frames* (`--speedtest-full`, 20 alternating runs): every deep row within 3% or faster, Burning Ship 2.67 ms against 2.65.
   - *What was slower first:* a version that returned only `z` and calculated `|z|²` from it again made that Burning Ship frame 9% slower. Its points escape after about 23 steps, so the fixed cost of an orbit counts. Marking the loop `#[inline]` or `#[inline(always)]` slowed other rows by up to 28%, so it has no such mark.
3. **One loop for four points.** Fold the hand-written `mandel` group (`evaluate_4_samples_unscaled` and `finish_2_lanes_unscaled`) into `evaluate_4_samples_general_const`. Before starting, look in the history and the [performance plan](perturbation-and-hidpi-performance.md) for a measurement that explains why `mandel` kept its own four-point copy when the generic one already existed. The [architecture guide](../architecture.md) describes the two paths and needs updating afterwards.
   - *Result 2026-12-25 (ran): dropped.* Sending `mandel` through `evaluate_4_samples_general_const` at 1e-40 makes four points 71% slower in `loop_times`, and the whole "Perturbation+BLA (1e-40)" frame 6.7% slower (medians of 20 runs, 0.90 to 0.96 ms).
   - *It also changes samples.* The comparison test fails: the iteration counts of the group it reports agree, but the low bits of the smooth part differ. The two loops round `2z + dz` differently, and they split a group at different moments, which changes the later skips.
   - *Why `mandel` has its own copy:* its loop tracked lanes with a bitmask too in `237e99e`. `7c64aa0` replaced that because the mask spilled registers in every step ([root cause](perturbation-and-hidpi-performance.md#root-cause-evidence-in-arm64-codegen)).
   - *Not tried:* one function generic over the number of lanes for `evaluate_4_samples_unscaled` and `finish_2_lanes_unscaled`, which do the same operations in the same order; and moving the other formulas onto that design, which can change samples and needs a yes.
4. **Run the experiment** [Can the rescaled loops go?](#can-the-rescaled-loops-go).
5. **Finish the rescaled loops** according to its result. If it passed, delete them (about 1,400 lines). If it failed, merge them into the loops of step 2 where that costs no speed; `mandel`'s four-point loops stay separate, see step 3. The rescaled loop carries extra data (the scale, and a delta stored relative to it), so this is again a trait with two implementations, "plain delta" and "delta with a scale", and not a flag. Use the comparison test at the rescaled depths.

Result: step 2 removed 939 lines from `perturbation.rs` (2,857 left), and step 3 none. The rest was estimated before step 2, which already merged part of the rescaled loops, so expect less: step 5 removes another 1,400 if the experiment passed and about 1,100 if not. `perturbation.rs` ends at 1,300 to 1,600 lines.

Speed is the risk: the compiler might not produce code as tight as the hand-inlined `mandel` loop. `#[inline(always)]` on the step functions usually takes care of it. `./dev bench` covers perturbation at `1e-40` only. `./dev bench full` adds `1e-180` and Burning Ship, so use that one here.

### The step of each formula

`fractal/kernels/`, `orbit_trace.rs` and the rest of `fractal/`. Each of the 32 formulas has its step written up to five times: scalar, four lanes, auxiliary scalar, auxiliary four lanes, and the orbit trace of the overlay.

**Four lanes are worth their code for every formula (ran 2026-12-25).** `four_lane_speed` in `fractal/tests.rs` divides the time of four single points by the time of one group of four. It is an ignored test, takes about 50 s, and ran on the maintainer's Mac. The default view, a view three times as wide, the tile where neighbors differ most, and the tile with most points at the iteration limit, at 1,000 iterations without cycle detection:

| Formulas | Default view | Range over the four views |
| --- | --- | --- |
| Multibrots and Burning Ship | 3.2–3.6 (Mandelbrot 2.4, through `MandelFast`) | 2.3–3.9 (Mandelbrot 1.0–3.7) |
| Trice, Mlambda, Hornflake, Mbar | 3.1–3.7 | 1.8–3.7 |
| Magnet, Magnet2, Catseye, Spider, Beryl, Koch | 2.0–2.6 | 1.9–3.0 |
| Newton, Newton4, Barnsley formulas, Octo, Phoenix | 1.5–1.9 | 1.2–3.4 |
| Sier, Goldsier, Carpet4, Circle7, Clock | 1.3–2.0 | 1.1–2.5 |
| Manowar | 1.3 | 1.2–1.9 |
| Carpet | 1.2–1.3 | 0.9–1.5 |

- **More iterations:** 10,000 instead of 1,000 in the tile where neighbors differ most changes little (Octo 2.5 to 1.6 is the largest drop).
- **Cycle detection:** formulas that use it, apart from the multibrots, Burning Ship and Mbar (1.2–1.6), finish each point alone, so the ratio is 1.0. Julia mode and the colorings that switch cycle detection off still use the lanes.
- **Whole frames agree.** In a scratch copy, the renderer drew 1600×1200 frames with and without the four-lane code. Without it, Manowar took 23% longer, Carpet 5%, and the Newton, Newton4, Barnsley, Octo, Phoenix, Sier, Goldsier, Carpet4, Circle7 and Clock frames 17% to 79%. While zooming the difference was 0% to 51%.
- **An earlier result was wrong.** A throwaway benchmark had Manowar at 0.55 and the Barnsley, Newton and Carpet formulas at 1.0–1.5. Repeating its view (256×192, 1,000 iterations) gives 1.29 for Manowar. The throwaway is gone, so the cause isn't known.
- **Noise:** two runs differ by up to 12% per figure, and by more for Sier, Goldsier, Carpet and Carpet4, whose points take very few steps.
- **Auxiliary output had no lanes outside the multibrots and Burning Ship.** `eval_4_with_aux` made four single calls for the other 25 formulas, so their ratio was about 1.0. Item L gave lanes to all of them.

**Steps, in this order:**

1. **Put the benchmark in the repository.** *Done 2026-12-25: `four_lane_speed`.* As an ignored test or a `./dev bench` row that prints the table above. Items P, L, D and E all need it, and the throwaway is gone with its session.
2. **Item P: measure the weak formulas again.** *Done 2026-12-25: every formula keeps its four-lane runner.* Add a view that is mostly inside the set, one that is mostly outside, a higher iteration limit, and cycle detection on.
3. **Write the missing test** of auxiliary against plain output (third row of [comparison tests](#comparison-tests-come-first)). *Done 2026-12-25: no differences.*
4. **Decide item L** with the benchmark. L replaces the loops that A copies into, and gives the orbit trace of item C the same steps to call. If L is taken, A disappears into it and C becomes its third user. If not, do A, then C.

   *Prototype 2026-12-25 (ran, scratch copy):* one loop, generic over the formula and the number of lanes (1 or 4), returning plain or auxiliary output. A formula is a small struct with its state and a trait for start, still going, step and result. The existing `step_*` functions are used unchanged. Output was bit-identical to today's code in the default view. Old time divided by new, so above 1 is faster:

   | Formula | One point | Four points | One, auxiliary | Four, auxiliary |
   | --- | --- | --- | --- | --- |
   | Mbar | 1.01 | 0.90 | 1.03 | 2.79 |
   | Mlambda | 1.01 | 0.94 | 1.00 | 3.30 |
   | Trice | 1.00 | 0.97 | 1.00 | 3.66 |
   | Manowar | 1.16 | 0.79 | 1.32 | 1.02 |
   | Newton | 1.08 | 0.97 | 1.12 | 1.70 |

   - *Failed on the way:* a first version calculated the auxiliary output and dropped it for plain renders, and copied the state before every step. Manowar's single points were 30% slower and Mbar's four points 28%. Building only the wanted output, and copying only for formulas whose step can fail, fixed most of it.
   - *Macros aren't needed for the loops.* Generics give the same machine code per formula, with ordinary type checking and error messages. A small macro may still help for the list of formulas that is repeated in every `match`.

   *First three formulas 2026-12-25 (ran):* `Mbar`, `Mlambda` and `Trice` use the shared loop in `kernels/lanes.rs`. A comparison with the old runners was bit-identical for one and four points, plain and auxiliary, in both modes, with and without cycle detection, infinities and NaN included. The old runners and that test are gone. For the next formulas, start from `lanes_tests.rs` in the commit "Share one loop between Mbar, Mlambda and Trice".
   - *Speed* (`shared_loop_speed` in the same file, three runs, parameter and Julia mode): plain output 0.98 to 1.07 of the old speed. Four points with auxiliary output are 3.3 times as fast for Mlambda, 3.7 for Trice, and 2.8 for Mbar (1.4 in Julia mode).
   - *Whole app* (`--speedtest-full`, 14 alternating runs): every row within 1.5% or faster.
   - *Failed on the way:* `map` and `from_fn` on the array of orbits were compiled as separate calls that pass every orbit through memory, so Mbar took 11% longer for four points, and 72% longer for one point in Julia mode. A plain loop that fills an array fixed that. Starting all four points before finishing each alone made Mbar take 14% longer with cycle detection, so each is finished right after its start. Expect both with the next formulas.

   *All other formulas except the multibrots, Burning Ship and Manowar 2026-12-25 (ran):* 24 formulas now use the shared loop. A comparison with the old kernels was bit-identical for one and four points, plain and auxiliary, in both modes, with and without cycle detection, zero, infinity and NaN included. The old kernels and that comparison are gone. To convert another formula, take both from the commit "Share one loop between Mbar, Mlambda and Trice" (`lanes_tests.rs`).

   - *Speed* (default view and a Julia view, two runs on battery, old and new timed in turn; old time divided by new, so above 1 is faster):

     | Output | Faster | Within 5% | Slower |
     | --- | --- | --- | --- |
     | Four points | Magnet2 1.16–1.18, Spider 1.09–1.13, Phoenix 1.04–1.11, Carpet 1.09–1.14, Mlambda 1.09, Barnsley 1.09, Symbarn 1.06 | The others | Clock 0.82–0.84, Sier 0.88, Mbar 0.93. In Julia mode also Symbarn 0.91, Barnsley and Barnsley2 0.93 |
     | One point | Carpet 1.5–1.6, Sier 1.01–1.07 | The others | Clock 0.87–0.90, Newton 0.92, Beryl 0.94, Newton4 0.94–0.98, Circle7 0.92–0.97. In Julia mode also Catseye 0.88, Symbarn, Mbar and Barnsley2 0.93, Barnsley 0.94 |
     | Four points, auxiliary | 1.3 to 3.6 for nearly all | Mlambda, Trice and Mbar, which already gained in the first conversion; Catseye in Julia mode | Mbar in Julia mode 0.94, Manowar 0.89 (its loop is the same, the call around it changed) |

     Most of the slower rows are formulas or views whose points take few steps, and lose about 0.5 to 4 ns per point: Clock, Sier, Circle7, and Catseye, Symbarn, Barnsley and Barnsley2 in Julia mode. Mbar, Beryl and Newton lose more, and the cause isn't known. Mbar's 0.93 is without cycle detection; with it, as by default, it is level.
   - *Whole app* (`--speedtest-full`, 30 alternating runs): level within 2.2%, except the RGBA pack at the timer's resolution (0.03 against 0.04 ms). It draws none of these formulas, so it only shows that the others didn't get slower.
   - *Two layouts.* An array of orbits made Symbarn 16% and Spider 28% slower for four points: the compiler paired the real part with the imaginary part and worked out two of the four points one by one. One array per variable fixed that, but made Barnsley2, Barnsley3 and Mbar 5 to 14% slower. So `BY_VARIABLE` chooses per formula, and each new formula has to be measured with both.
   - *Manowar failed at first:* 15 to 20% slower for four points with both layouts, also with early exits from the bailout test. It kept its own loop until the measurement below.
   - *Failed on the way with the geometric formulas:* at first Carpet4 and single points of Clock took twice as long. Carpet4's chain of `if`s became selections, which calculate every case, while the old loop had branches that are easy to predict. A short loop over the three cases keeps the branches. Changing `z` in place, skipping the copy of the result and the old step functions made no difference there. Clock lost its time before the first step, because many of its points leave at once and the inlined step needs many registers. Its step is a function of its own now. The circles of Clock and Circle7 are tables instead of a chain of `if`s.
   - *`into_iter` on the array of orbits* passes them through memory like `map`: it made four points of Newton 18% slower.
   - *Lines:* the kernel files went from 4,636 before the shared loop to 3,303.

   *Manowar 2026-12-25 (ran, on battery at 11 to 14%):* it uses the shared loop too, as an array of orbits. The maintainer prefers one loop for all to a gain that can't be seen. Bit-identical to its own loop in the same cases as above. Old time divided by new, three runs: four points 0.95 (Julia mode 0.91), one point 0.85 to 0.90, four points with auxiliary output 0.97 to 1.03. That is about 3 ns for a group of four and 2 ns for a single point. The kernel files have 3,148 lines.
   - *Whole zooms:* `render-anim` drew three zooms into the edge of the set, down to a span of 1e-10 (363 frames at 1280×720, 3,000 iterations). Its own loop took 98.4 and 106.2 s, the shared loop 101.9 s, and all frames were byte-identical. The maintainer watched the same zooms in the studio with the shared loop, on a Retina display: they looked right but didn't always reach 60 frames per second. The build with Manowar's own loop wasn't watched.
   - *Why it is sensitive:* in the default view a group of four takes 2.9 steps together, and 44% of the points leave after one step. Of about 48 ns for a group, most goes to the two logarithms and two divisions of the smooth fraction of each point.
   - *Where the shared loop loses:* its own loop wrote the finishing of each point out four times. The shared loop finishes the points in a loop that the compiler doesn't unroll, so the orbits pass through the stack and the four points share one copy of each branch. Which of the two costs more wasn't separated.
   - *Tried and dropped: finishing written out when `N` is 4.* Manowar was then 9% faster than its own loop (44.0 against 48.4 ns for a group, as one array per variable). Over all formulas the result was mixed. Four points got faster for Clock (0.84 to 0.93 of the old speed), Sier (0.88 to 0.94), Circle7 (0.96 to 1.02), Symbarn in Julia mode (0.91 to 1.03), Phoenix (1.11 to 1.22) and Magnet (1.03 to 1.12). They got slower for Newton (0.97 to 0.77, Julia mode 0.96 to 0.69) and Magnet2 (1.16 to 1.09), and auxiliary output lost part of its gain (Spider 2.64 to 1.86, Phoenix 3.43 to 2.53). It would need a second switch per formula beside `BY_VARIABLE`, for about 2 ns per group in the fastest formulas, and its effect depends on the compiler's choices. Not worth it.

   *Orbit trace (item C) 2026-12-25 (ran):* `trace_orbit` takes its steps, and the tests that end an orbit, from the kernels. `orbit_trace.rs` went from 697 lines to 113, and the kernels gained 94.
   - *Old against new:* 14,920 traces for each of the 32 formulas, on a grid over the default view plus special starts, in both modes, with bailouts 4 and 256. Every trace on the grid had the same points bit for bit, so the expected shifts for Mbar and Newton don't occur. One difference can be reached in the studio: a Catseye Julia orbit that starts at 0, which is a pole, now reports "escaped" instead of "bounded", as the renderer draws it. The others need a start of 1e60 or more: Beryl, Koch and Hornflake end at another step there, and Newton, Newton4 and Catseye report "bounded" instead of "escaped". The old tracer is gone.
   - *New test:* `orbit_traces_end_where_the_renderer_ends_them` compares the end and the number of steps with the rendered sample for all 32 formulas in both modes.
   - *Whole app* (`--speedtest-full`, 30 alternating runs, both builds made the same way): the five rows looked at (four-lane Mandelbrot, two perturbation, two auxiliary) are within 0.7%. The computer was busy during part of it, so single runs varied a lot. The 25 shared formulas weren't timed again; their render loop is unchanged.
   - *Manual observation:* the maintainer played the `doubling-descent` zoom at 2x and reported that it runs great. That covers rendering, not the overlay.
   - *Manual observation, overlay:* the maintainer traced orbits around the unzoomed Mandelbrot set in the studio, and it looks like it works. They then tried other formulas, not listed one by one, and it seemed to work on every one.

| Item | Where | What | Lines | Grade |
| --- | --- | --- | --- | --- |
| P (dropped) | The four-lane runners of the formulas that gained least | Nothing to remove. The second measurement found a gain for all of them, see above | 0 | ran |
| L (done) | `classic.rs`, `barnsley.rs`, `newton.rs`, `geometric.rs` four-lane runners | Every non-multibrot four-lane runner has one shape: step all lanes while all are inside, then finish each lane alone. One generic runner over a trait for the orbit state would replace them, and give auxiliary output for free, as `kernels/user.rs` does. The recorded argument for separate auxiliary loops is Argued, not measured. Benchmark each formula. If the missing test of step 3 found a difference between auxiliary and plain output, L must reproduce it or the difference needs a yes | 1,488 removed together with A | ran |
| A (done as part of L, except the multibrots and Burning Ship) | `kernels/auxiliary.rs` lines 127 to 181, 609 to 1256 and 1480 to 1562 | Only if L is not taken. Every formula's step restated as inline closures for the auxiliary outputs. The originals are `step_*` in `multibrot.rs`, `newton.rs`, `barnsley.rs`, `classic.rs` and `init_*`, `btest_*`, `step_*` in `geometric.rs`. Make those `pub(super)` (visible to sibling modules only) and call them. The auxiliary loops stay separate, as decided in `a244576` and `7578cfe`, so plain renders keep their register use. The `INV_LOG2_*` constants and `POLE_EPS`, `MAGNET_INF_BAILOUT` and the Newton tolerance are duplicated too. One real difference is listed under [small output changes](#small-output-changes-that-need-a-yes) | 600 | reported |
| C (done) | `orbit_trace.rs` lines 78 to 680 | A fifth copy of all 32 inits and steps, for the orbit overlay. One generic trace loop driven by the kernel functions, or by L's trait. Its differences from the kernels are listed under [small output changes](#small-output-changes-that-need-a-yes) and need a decision first | 400 | reported |

### Plain and rotated evaluators, rows and columns

| Item | Where | What | Lines | Grade |
| --- | --- | --- | --- | --- |
| B (done) | `PixelEvaluator` in `fractal/mod.rs`, lines 1020 to 1422 | The plain and the rotated case are written out in five methods, and `Perturbation` and `RotatedPerturbation` likewise. They differ only by one `rotate_xy` before adding the origin. A rotation field and one point-mapping helper, as `user_points` in `groups.rs` (lines 63 to 96) does. Keep the plain case as `None` rather than an identity rotation, because `-dx * 0.0` can flip the sign of zero. One predictable branch per sample: run `./dev bench` | 220–250 | reported. The engine follow-ups estimated 120 |
| Row and column batches (done) | `RowBatch` in `zoom/rows.rs` (from line 39) and `ColBatch` in `zoom/cols.rs` (from line 54) | The same batch with x and y swapped, apart from visibility. The formula branch had to make identical edits to both. One `LaneBatch<const VERTICAL: bool>`, as `35312eb` did for rows. The hottest loop: run `./dev bench` | 85 | reported |

*Item B 2026-12-25 (ran):* `PixelEvaluator` is a struct with a formula in `f64` or a perturbation evaluator, and an optional rotation. One function maps offsets to points for groups of any size, and one deals with the poles of a plane. `fractal/mod.rs` and `groups.rs` have 223 lines less.
- *Same results:* 6,966,816 samples were bit-identical with the evaluator before: all 32 formulas and two user formulas, 7 planes, both modes, four rotations (one of them composed), for one, four and eight points, plain, auxiliary and distance, with and without cycle detection, poles, infinities and NaN included. Three deep views too.
- *Speed of single calls* (old time divided by new, 5 cases, two runs): one point 1.01 to 1.12, four points 0.95 to 1.03, eight points 0.99 to 1.05, four with auxiliary output 0.99 to 1.00. The slowest is Manowar with four points, 0.7 ns per point.
- *Slower first:* groups of four took up to 11% longer. Keeping the samples in a variable to look for poles copies them, so the normal plane returns them directly. Rotating into the same variables that an upright view uses cost some more, so `rotate_group` calls the evaluation from both cases. Leaving out the check for poles alone changed nothing.

*Row and column batches 2026-12-25 (ran):* `LaneBatch<const VERTICAL: bool>` in `rows.rs` replaces both, 85 lines less.

*Both items together, against the commit before them:*
- *Same frames:* the zoom engine drew 90 frames of zooming and panning in each of 12 cases: upright and turned views, `1/mu`, Manowar, Newton, Magnet, Sier, two user formulas and two deep zooms. The samples of all 1,080 frames had equal hashes. The first two deep views were nearly flat, so they were replaced by views with detail at every depth (24 and 52 different iteration counts), again with equal hashes. `render-anim` can't test this, because it doesn't use the row and column code.
- *Speed:* the same sequences take between 0.0% less and 0.3% more time (40 alternating runs). In `--speedtest-full` (20 alternating runs on a busy computer) the medians differ by up to 5.4%, for Burning Ship, whose best times are equal.
- *Not checked by hand:* rotated views in the studio.

## Tier 3: when the file is open anyway

None of these is worth a session of its own. Each still needs its comparison test, and a benchmark where the table says so. All are graded reported unless marked.

### Formula kernels and deep zoom, the rest

Do D and E after the decision on item L, which replaces some of the loops they touch.

| Item | Where | What | Lines | Grade |
| --- | --- | --- | --- | --- |
| D (done) | 20 places in `multibrot.rs`, `classic.rs` and `auxiliary.rs` | Each loop written twice, with and without the cycle check. A `const PERI: bool` parameter, as `standard.rs` does. `finish_scalar_with_tracker` (`multibrot.rs` lines 160 to 195) folds into it. Benchmark per formula | 120 | reported |
| E (done) | `classic.rs`, `multibrot.rs`, `barnsley.rs`, `auxiliary.rs`, `kernels/mod.rs` lines 103 to 135 | Hand-unrolled lane arrays: 8 squared-value blocks, 4 previous-size blocks, 16 four-line finish arrays. `array.map(…)` and `std::array::from_fn` do the same operations per lane. Keep the explicit `&& lane0 && lane1 …` loop conditions. Benchmark per formula | 130 | reported |
| F (done) | `kernels/mod.rs` lines 255 to 292, 306 to 377, 399 to 436 | The `MandelFast` parameter literal three times, and the 32-way family dispatch twice | 50 | reported |
| H (done) | `btrace.rs` lines 128 to 281 and 330 to 345 | "Evaluate four positions and write sample, state and queue" four times, and a hand-written row loop. Keep the rule of no padding with cycle detection on | 75 | reported |
| I (needs a yes) | `julia_preview.rs` lines 143 to 157 and 363 to 375 | Hand-written row loops that `PixelEvaluator::evaluate_row` provides. Changes output: see [small output changes](#small-output-changes-that-need-a-yes) | 20 | reported |
| O (needs a yes) | `export/tiled.rs` in the desktop crate, lines 200 to 236 | Splits rows into groups by hand and evaluates points past the edge of the tile. `PixelEvaluator::evaluate_row` does this and the engine already uses it. Check first whether its coordinates are computed as `evaluate_row` computes them. If not, it is a small output change like item I | 25 | reported, read in part |
| J (done) | `plane.rs` lines 152 to 160 | The `Mu` arm of `apply_4` equals the general arm | 10 | reported |
| M (kept) | `fractal/standard.rs` lines 99 to 122 | `evaluate_sample`, `evaluate_4_samples` and `evaluate_8_samples` are three wrappers around one generic function. `UserKernel` exposes the generic one | 15 | read |
| N (dropped) | `start` in `fractal/standard.rs`, line 157 | Three special cases for a single lane. Finishing every active lane the same way may remove them | a few | reported |
| `conformal_leaf` (done) | `bla.rs`, line 88 | The arm lists `Mbar` and `BurningShip`, which never reach it | 1 | reported |
| `times`, `plus`, `over` (kept) | `user_orbit.rs`, lines 593 to 620 | They repeat complex arithmetic that `Lanes::zip` with `Complex::mul` and `Complex::add` offers. They may exist for speed, so check the generated code or benchmark deep zoom of user formulas before replacing them | 30 | read |

*Kernels 2026-12-25 (ran):* the multibrots and Burning Ship have one loop for plain and auxiliary output, `run_4` in `multibrot.rs`, and `kernels/auxiliary.rs` is gone. 749 lines less, with a new test.
- *A fault found and fixed: wrong pixels at bailouts below 4.* The old loop for four points stepped in blocks of four and tested the bailout only after each block. Below a squared bailout of 4 an orbit can leave the circle and come back within a block, so the group missed it. At 0.5, 1.5 and 3, up to 4% of the points (1,646 of 40,000) differed from the same points calculated one at a time. The studio's Bailout² slider reaches these values. Affected were the multibrots, Burning Ship, and Mandelbrot with a Julia seed or a start value. The new loop tests every step. `four_points_match_one_with_low_bailouts` guards it. This is the one intended change of pixels in tier 3.
- *Same samples otherwise:* all 32 formulas, for one and four points, plain, auxiliary and with distance, had equal bits at bailouts of 4 and more.
- *Speed:* no change. Seven formulas with one and four points, plain, auxiliary and with distance, on mains power with old and new builds alternating (5 runs each): medians between 5.6% faster and 5.5% slower with no pattern, and within 3% for groups of four. An earlier measurement on battery showed slowdowns of up to 12% (Burning Ship, four auxiliary points). They did not come back, so they were noise. Zooms into Burning Ship take the same time too.
- *Failed on the way:* blocks that save the state and go back were 10 to 17% slower for auxiliary output with cycle detection. Blocks that are taken back changed samples.

*Boundary tracing (H) 2026-12-25 (ran):* the type `Stripe` holds one stripe's data and has one method for "evaluate four and queue". 186 lines less. 16 sets of frames were equal, 280 of whose 1,120 frames were traced. Speed within 3%. The count of evaluated points is 2 higher in a frame with an axis row, because both of its ends count twice.

*Not done:*
- *M:* about 40 places call the three wrappers by name, and the names say more than a constant parameter would.
- *N:* the special cases stop a single point as soon as it escapes. Without them it would repeat up to 15 steps.
- *`times`, `plus`, `over`:* about 15 lines, in the innermost loop of deep zoom for user formulas, which has no benchmark of its own to judge the change by.

### The zoom engine

`zoom/`, `viewport.rs` and `bigfixed.rs`.

| Item | Where in `zoom/` | What | Lines |
| --- | --- | --- | --- |
| Retry loops (done) | `mod.rs` lines 1405 to 1635 | `render_btrace_with_retry` and `render_full_aux_with_retry` share the three-attempt loop and differ only in the render body. One function taking the body as a closure | 60 |
| Coloring resolvers (done) | `mod.rs` lines 789 to 1081 | `resolve_pixels` equals `resolve_row_range_inner(0, height)` apart from its `IterPlus` branches, and `color_one` in `resolve_dirty_lines_inner` is a third copy of the per-pixel dispatch. The two `IterPlus` branches (836 to 910) restate `color_sample` without a recorded measurement: share them only after benchmarking the Aux + DE row. Keep the measured full-resolve fallback for `discrete_zero_phase` | 55, then 65 |
| Reset blocks (done) | `mod.rs`, `cooperative.rs` | The same 12-line reset in `set_spec`, `set_config` and `invalidate`, and subsets of it in `set_max_iterations` and `resize`. Three flags reset together 9 more times. The keyframe and average epilogue twice (1940 to 1962, 2387 to 2412). The axis-plan reset in `mod.rs` 1809 to 1824 and `cooperative.rs` 94 to 109 (done with the frame setup). Keep each site's exact set of fields | 110 |
| Aux rows (done) | `mod.rs` 1583 to 1605, `scheduler.rs` 296 to 321 and 388 to 413 | Three copies of the row evaluation with auxiliary output, differing in the column list. Leave `refine.rs` alone | 45 |
| Span copies (done) | `transfer.rs` lines 113 to 325 | Six copies of the row-span copy. One generic function over the element type. The 4K band thresholds were tuned in `237e99e`: run `./dev bench full` | 60 |
| Pool checks (done) | `worker_pool.rs` 318 to 382, `serial_pool.rs` 60 to 118 | The same bounds checks and serial loop. One safe function that both call | 50 |
| Frame setup (done) | `mod.rs`, `cooperative.rs`, `orbit_worker.rs` | The perturbation scale four times, the perturbation test three times, the rotated origin shift twice, `build_pixel_evaluator` building `Standard` twice, a one-caller wrapper | 45 |
| Orbit jobs (done) | `orbit_worker.rs` lines 199 to 296 | Three `submit_*` methods with the same opening | 50 |
| Deadlines (done) | `scheduler.rs`, `cols.rs`, `refine.rs` | The same deadline test eight times, and the row-slicing loop of `refine.rs` twice | 35 |
| Gap fill (done) | `transfer.rs` lines 414 to 470 | One block four times, five auxiliary planes filled by hand | 25 |
| Viewport (done) | `viewport.rs` lines 301 to 440 | The precision upgrade four times, the scale clamp twice. Precise centers stay exact if the operations and their order stay | 50 |
| BigFixed signs (done) | `bigfixed.rs` lines 501 to 583 | `sub_into` is `add_into` with the sign flipped, and `sub_to_f64` repeats the sign handling. The reference orbit uses them, so run a deep-zoom benchmark | 30 |

*Frame setup 2026-12-25 (ran):* `uses_perturbation`, `origin_shift` (three uses, one of them in `keyframe.rs`) and `AxisPlan::start_over` replace the copies, `build_pixel_evaluator` takes the view and builds the `f64` case once, and the wrapper around the search for a reference orbit is gone. 67 lines less. `effective_periodicity` keeps its own rotation, because it adds in a different order. The desktop exporter keeps its own test for perturbation, because it depends on the export settings.
- *Same frames:* the 12 zoom sequences of the item above, and 6 more with jumps back to a saved keyframe, antialiasing in both modes, distance coloring and the sliced reset that the browser uses, had equal hashes of samples, and of pixels in the 6 new ones.
- *Speed:* the 18 sequences are within 0.6% (20 or 10 alternating runs).

*Retry loops 2026-12-25 (ran):* `render_full_with_retry` replaces both, and the two places that call it no longer have a branch for each. 121 lines less. It chooses what to draw itself instead of taking a closure, because the evaluator borrows parts of the engine that a closure over the whole engine would need too.
- *Same frames:* the 18 sequences of the frame setup, and 11 more of 108 deep frames each, with views where the deepest pixel lies off the grid that the search for a reference orbit probes. Samples, pixels and statistics had equal hashes. In the new ones 12 frames were redrawn during a zoom and 20 first frames were repeated, with and without auxiliary data.
- *Speed:* the 29 sequences are within 0.6% (12 alternating runs).
- *Not tested automatically:* cancelling between two attempts, only read.
- *Seen by the maintainer:* asked to interrupt redraws in a deep scene, change to a coloring with auxiliary data and rotate the view, the maintainer reported that it works as expected.

*Reset blocks 2026-12-25 (ran):* four methods that build on each other (`drop_frame`, `restart_frame`, `forget_frames`, `forget_orbit_and_frames`) replace the copies, and `redraw_after_weak_orbit`, `needs_better_frame` and `finish_frame` replace the other repeats. 73 lines less, not 110, because the new methods need lines too.
- *Same state:* a temporary test set the flags in 128 combinations, ran 25 setters, orbit updates and frames on each, and compared the state of the engine. Only extending an orbit for a resting view differs: it now also clears `needs_settled_reset`, which its only caller did right after it.
- *Same frames:* the 29 sequences above had equal hashes, with a fixed range for solid guessing. The first run differed because the adaptive range depends on how long frames take, so the old build did not agree with itself either under load. Switch it off (`set_adaptive_solid_guess(false)`) when comparing frames.
- *Speed:* 10 alternating runs. The fastest run of each sequence is between 1.3% faster and 0.4% slower, the median between 3.3% faster and 2.1% slower.
- *Not tested:* cancelling in the middle of a frame, only read.

*Coloring resolvers 2026-12-25 (ran):* `Colorizer` in the new `zoom/coloring.rs` replaces the three copies, a fourth one in the antialiasing, and the two `IterPlus` branches. 119 lines less. Recoloring whole frames, refined rows and new lines now goes through one choice of the cheapest way to color a sample.
- *Same pixels:* 338 colorings (all outside modes with all inside modes, with and without distance shading, at two sizes) had equal hashes over 9 frames each, with shifted palettes, changed iteration limits and, at the small size, antialiasing. The 29 sequences too.
- *Slower: recoloring a whole frame with `IterPlusReal` or `IterPlusImag`,* 1.26 to 2.07 ms for 1280×960 (25 alternating runs), because their own branches are gone. It happens when the palette or its phase changes, and on the first frame, not while zooming. Dropped anyway, because the other modes with auxiliary data take 2.2 to 3.2 ms and the maintainer prefers simple code where a slowdown isn't noticeable. To undo it, give these two modes a `Way` of their own.
- *Otherwise:* `IterPlusAll`, `Potential` and distance estimation recolor 9 to 13% faster. The plain lookup is 1.4% slower (0.003 ms). Zoom frames are between 7% faster and 3.2% slower by median, and the fastest runs between 6.9% faster and 1.6% slower.

*Aux rows 2026-12-25 (ran):* `calculate_aux_rows` in `zoom/rows.rs` replaces the three copies, with the call of the thread pool around each. 28 lines less, not 45, mostly because the full pass now has to fill in a `RenderPassCtx`.
- *Same data:* 20 new sequences of 24 frames had equal hashes of samples, auxiliary data, pixels and statistics: Mandelbrot, Newton, Magnet and a deep view, upright and turned, with and without distance estimation, in one go and in slices with a deadline, and with a jump that leaves no column to reuse. So did the 29 sequences and 338 colorings above.
- *Speed:* no difference beyond the noise. Medians between 8.7% faster and 5.0% slower, fastest runs between 3.7% faster and 3.0% slower (20 alternating runs, on battery, interrupted once by the computer going to sleep).

*Span copies 2026-12-25 (ran):* `copy_reused` is one generic function for samples and pixels, called once for each, and `copy_reused_with_aux` handles samples with auxiliary data. 116 lines less, 14 of them in a test. The bands for 4K stay as tuned. Pixels of frames with auxiliary data are now shared between threads from 400,000 pixels like the others, and not from 1,000,000.
- *Same frames:* 20 new sequences of 14 frames from 640×480 to 3840×2160, in four colorings, had equal hashes of samples, auxiliary data and pixels. So did the 29 sequences, 338 colorings and 20 auxiliary sequences above.
- *Slightly slower:* samples and pixels used to be copied in one round of the thread pool and now take two. By median this costs up to 0.06 ms a frame below 1080p (smooth coloring at 1000×700: 0.31 to 0.36 ms, 12 alternating runs), and in `--speedtest-full` 0.02 ms for the continuous zoom and 0.2 ms (2%) for the one at 4K (8 alternating runs). Accepted, because it isn't noticeable. Both on battery.

*The rest of the engine 2026-12-25 (ran):* orbit jobs, deadlines, gap fill, pool checks, `viewport.rs` and `bigfixed.rs`. 332 lines less. Both thread pools use `elements_of_rows` and `visit_aux_rows`. The serial loops that remain in each take three lines.
- *Same results:* the sequences, colorings and copies above had equal hashes, and so did random operations on viewports and `BigFixed` numbers.
- *Speed:* the operations on viewports are 1.6 to 2.9% slower.

### Filters, palettes and the formula compiler

`formula_compiler/real.rs` is out of scope: it is kept by a measured decision.

| Item | Where | What | Lines |
| --- | --- | --- | --- |
| Rotation (done) | `filters/rotate.rs` 185 to 273, `filters/mod.rs` 1203 to 1263 | `rotate_image_bilinear` and `rotate_image_bicubic` differ only in the sampling function. One generic function. Then choose the source and sampler once instead of four calls | 75 |
| Motion blur (done) | `filters/motion_blur.rs` 131 to 346 | `step_toward_last_src_timed` repeats the second half of `apply_image_timed`, and the accumulator fill appears five times. Keep the fused pass | 80 |
| Finite values (done) | `edge`, `threed`, `starfield`, `stereogram`, `emboss`, `antialias`, `motion_blur`, `filters/mod.rs` | `if x.is_finite() { x } else { d }` about 20 times. One `finite_or` helper | 60 |
| Filter preamble (done) | `edge.rs` 86 to 94, `threed.rs` 50 to 58, five length guards | The log-height fallback twice and the length guard five times. Methods on `SampleBufferView` | 20 |
| Bilinear blend (done) | `rotate.rs` 110 to 130, `dynamic_res.rs` 150 to 171 | The same integer four-tap blend. One function, bit-identical | 18 |
| Filter traits (done) | `filters/` | `SampleFilter` and `ImageFilter` are used as types only in one test. The pipeline calls the methods directly. Plain methods instead of traits | 40 |
| Coloring modes (done) | `palette/transfer.rs` | `next()` three times, `from_shortname` twice, `TrueColorMode::index` can be `self as usize`, and the smooth-log formula and reflection test shared by `palette_position` and `color_sample`. Also the "scale channels, round, clamp" step in de-shading, `edge.rs` and `threed.rs` | 55 |
| Ramps (done) | `palette/lut.rs` 229 to 255 and 456 to 471, `generate.rs` 287 to 326 | Palette ramps built three times. The differences give the same bits | 35 |
| XaoS palettes (done) | `palette/generate.rs` 134 to 242, `transfer.rs` 669 to 690 | Five random colour draws written out, two branches of algorithm 0 that differ in bounds, and two HSV conversions with one core. Keep the draw order and XaoS's wrapping of bright colors | 43 |
| Taylor (done) | `formula_compiler/taylor.rs` 856 to 860 and 945 to 949 | One closure twice | 8 |
| Zero powers (read) (done) | `derivative` in `formula_compiler/ir.rs`, line 318 | The arm `Op::Powi(x, 0) => at(x).1.and(None)` always gives `None`, and lowering never produces a zero power. Write `None`, or remove the arm if the `match` stays complete | 1 |
| Folding (read) (done) | `Builder::fold` in `formula_compiler/ir.rs`, line 521 | Tests for `Constant`, `Input` and `Random` twice, once before and once inside the `match` | 3 |

*Filters, palettes, compiler, URLs and helpers 2026-12-25 (ran):* 641 lines less, in one step. Random numbers live in the new `random.rs`, hex colors in `hex_rgb` in `palette/lut.rs`.
- *Same results:* 62 filter outputs, 42 palettes, 29 zoom sequences and 338 colorings were equal. So were 6,624 URLs, valid and broken, with 427 different errors, and every example scene after saving it again.
- *Speed:* filters within 2%.
- *Two inputs changed, both invalid:* a palette color with a character of several bytes no longer panics ([loose end 20](loose-ends.md#20-a-multi-byte-palette-colour-in-a-url-panics)), and a URL color such as `+f+f+f`, which used to be read as a number with signs, is ignored.

### Session, scenes, files and scripts

**No setting table (read by the agent, reported here).** The [complexity register](guided-code-review-and-rust-learning.md#complexity-register) row on `SessionState` suspected each setting is written out everywhere. A trace of three settings found about 9 hand-written places per scene setting in the core: 3 in the scene dictionary, 4 in the URL code, 1 in the XaoS importer and 1 in undo. Recording, XaoS import output and scripting already go through the scene dictionary. What remains is three formats with different contracts: scenes are strict and report errors, URLs are lenient and frozen, and XaoS files follow XaoS. One table could cover only about half the scene keys and would save 50 to 80 lines. Exhaustive destructuring (`let SessionState { a, b, .. } = state;` lists the fields, and removing the `..` makes the compiler reject a missing one) guards against a forgotten field better. `PaletteSettings::same_snapshot` already does it. The register row records this.

| Item | Where | What | Lines |
| --- | --- | --- | --- |
| URL decoder (done, without the key map) | `nav/position_url.rs` 344 to 476 and 672 to 692 | 31 `Option` variables and nine copies of one parse-and-report pattern; the `edge`, `edge1` and `edge2` arms. A key map and one parse helper. The format stays. Changes one detail of output: see [small output changes](#small-output-changes-that-need-a-yes) | 70 |
| Clock (done) | `scripting/clock.rs` 417 to 715 | Five `schedule_*` functions with the same body, and the progress computation four times. Keep the `Sleep` test as it is | 60 |
| Session helpers (done) | `nav/session.rs` | "Update the open gesture" 11 times, `set_view` and `set_view_smooth` identical but for one flag, the palette rebuild four times, the all-dirty literal twice (keep its `iter_limit_changed` difference) | 60 |
| Scene filters (done) | `scene/dictionary.rs` 324 to 409 and 773 to 862 | Encoding and merging mirror each other filter by filter. A row per filter drives both. Key order must stay, so compare re-saved example files byte for byte | 50 |
| Config (done) | `nav/config.rs` 501 to 640 | The bookmark flush four times, the empty-list handling twice | 25 |

*Clock, session, scene filters and config 2026-12-25 (ran):* 178 lines less. `FILTERS` and `filter_settings` in `scene/dictionary.rs` describe the filters once, for writing and for reading.
- *Same results:* 40 random sessions of 1,500 operations each (gestures, undo, views, palettes, scenes and script animations, with extreme numbers), 30,000 settings files and 60,000 filter entries, valid and broken, had equal hashes of states and error messages.

### Helpers written more than once

| Helper | Copies | Lines |
| --- | --- | --- |
| `SplitMix64` random numbers (done) | `filters/stereogram.rs`, `starfield.rs`, `palette/generate.rs`, `formula_compiler/math.rs`, `nav/autopilot.rs`, and tests in `nav/position_url.rs` and `scene/tests.rs`. The algorithm is the same, so one crate-private version gives the same numbers | 55 |
| Hex colours (done) | `palette/io.rs` 38 to 48, `scene/dictionary.rs` 960 to 968, `nav/position_url.rs` 567 to 577, `xaos_files/import.rs` 607 to 613, and one in the desktop crate. Five behaviors. One `hex_rgb` in `palette`, with each caller keeping its own handling of `#`. Two of the copies have the bug of [loose end 20](loose-ends.md#20-a-multi-byte-palette-colour-in-a-url-panics), so fix that first: its fix can be this shared parser. Changes one accepted input: see [small output changes](#small-output-changes-that-need-a-yes) | 20 |
| TOML strings (needs a yes) | `palette/io.rs` 126 to 209, `nav/config.rs` 807 to 900 | Two parsers with different escape rules. Optional, and a [small output change](#small-output-changes-that-need-a-yes) | 50 |

### Tests

Do these last. This plan relies on the tests, so removing one comes after the code it guards has stopped moving. Before deleting a test as covered by another, plant a mistake in the code it guards and see that the remaining test fails.

About 400 lines (reported):

- **`zoom/tests.rs` (150):** 19 coloring literals, 18 configuration literals, one grid comparison twice.
- **`filters/mod.rs`, `stereogram.rs` (70):** `SampleBufferView` built inline eight times next to a helper that could take sizes.
- **`fractal/tests.rs` (180):**
  - `simd_4_pixels_matches_scalar_grid` (lines 34 to 66) is covered by `mandelbrot_groups_detect_cycles_like_single_points` and `single_points_match_groups_at_any_iteration_limit`.
  - The lane half of `simd_matches_scalar_for_all_32_formulas` (592 to 648) is covered by `single_points_match_groups_at_any_iteration_limit`. Move its smooth-fraction range check there.
  - `phase1_deep_zoom_1e200_general_formulas_match_bigfixed` (1593 to 1643) becomes four rows of `perturbation_and_bla_match_bigfixed` (1144 to 1247).
  - Nine `FractalSpec` literals can use one helper.
  - Keep `xaos_reference_parity_all_32_formulas`: its closures are independent oracles.

*Done 2026-12-25 (ran):* 480 lines less before formatting. Three tests are gone, and one helper each builds the configurations, colorings, filter views and formula settings.
- *Planted mistakes:* five, in a copy of the crate, and the remaining tests found each: a wrong lane in the Mandelbrot kernel and in Magnet, a smooth fraction of 1, and a wrong lane below `1e-190` in both deep-zoom loops.

### Found while measuring: inside points with auxiliary data

*2026-12-25 (ran):* when a zoom raises the iteration limit, `refine_interior_pixels` calculates the inside points again. With auxiliary data it did that one point at a time, long before this plan. In a profile of zooms this took most of the time. It now uses `calculate_aux_row`, the same groups of four as new rows. Distance estimation still goes point by point.
- *Same frames:* 72 zooms over 8 formulas, in ordinary, potential and distance coloring, had equal hashes of samples, auxiliary data and pixels. `a_raised_limit_gives_the_auxiliary_data_of_a_new_frame` guards it.
- *Speed:* Burning Ship with `Potential` at 1200×800, median frame: 42.6 to 26.9 ms at the small ship on the antenna, 193 to 90 ms at the hull, 15.3 to 13.1 ms at the far left (4 alternating runs, every frame finished without a time limit). Ordinary coloring takes the same time as before (24 runs).

### Tier 3 as a whole

*Speed 2026-12-25 (ran):* `--speedtest-full` before and after all of tier 3, medians of 6 alternating runs on battery. No row is more than 1.1% slower. Burning Ship at `1e-40` is 4.5% faster, the stereogram 3%, and antialiasing with motion blur 11%.

*Checks (ran):* `./dev check`, `lint`, `web-check`, `web-build` and the release tests pass. The studio and the browser haven't been tried by hand since the span copies.

## Experiments that change pixels

These two would remove about 2,000 lines between them, and both change what deep zoom draws. The engine follow-ups' rule that samples must not change doesn't hold for them, so they have conditions of their own.

- **Separately.** Each runs in its own commits, after the refactor it builds on has landed.
- **Accuracy.** Compare with exact arithmetic on the same views before and after, for every formula the change reaches, in parameter and Julia mode, at each tested depth. Record for both versions how many points have a different iteration count from exact arithmetic and the largest difference in the smooth value. Accept only if no row is worse than the unchanged code.
- **Speed.** The deep rows of `./dev bench` must not be slower, by the follow-ups' method.
- **Eyes.** The maintainer looks at a few deep views before and after. Give the build and the URLs.
- **Record the result here, pass or fail, with the numbers.** A failed experiment is closed with its failing case written down.

### Can the rescaled loops go?

The rescaled functions add up to about 1,400 lines (`evaluate_4_samples_rescaled`, `finish_2_lanes_rescaled`, `trace_rescaled`, `trace_general_rescaled`, `trace_with_aux_rescaled`, `trace_with_de_rescaled`, their cold paths, `step_delta_rescaled` and `diffabs_scaled`). They exist because `|dz|²` underflows near `1e-162`, which breaks the re-centering test `|Z + dz|² < |dz|²`.

The deep zoom of user formulas never rescales and matches exact arithmetic down to `1e-250` (`the_deepest_views_match_exact_arithmetic`, Julia sets included). It compares the larger of the real and imaginary parts instead of squared moduli (`size`, `user_orbit.rs` line 577), and its skip search compares sizes, not squares.

**The experiment (not tried):** give the unscaled loops the same comparisons and run them below `1e-130`. Test against exact arithmetic for every built-in perturbation formula from `1e-130` to `1e-260`, the engine's limit, as the user formula tests do.

- **Which pixels change.** A different comparison re-centers and skips at slightly different steps, which moves the last bits of a result. If the new comparison replaced the old one everywhere, every deep-zoom view would change, from `1e-13` down. To avoid that, make the comparison a constant parameter of the loop: squared moduli above `1e-130`, as today, and sizes below. Then only the views that the rescaled loops draw today change.
- **What may have to stay.** `rescale_julia_de` handles the size of the distance derivative, not of `dz`.
- **If it fails,** record the case. The rescaled loops are then merged, not deleted, in [step 5](#the-deep-zoom-loops-of-built-in-formulas).

**Result 2026-12-25 (ran): they are gone.** The unscaled loops run at every depth, unchanged. The maintainer flew through the affected depths, found them good and accepted the changed pixels.

- **No other comparison is needed.** The first version multiplied both sides by `2^490` before squaring. Without that, all results are the same: 42 views next to tiny copies of the set and 224 runs against exact arithmetic. The [algorithm guide](../algorithms.md#deltas-too-small-to-square) explains why. Only the largest `|dc|` of a group needs care (`largest_mag`).
- **Above `1e-130` nothing changes:** the comparison test passes bit for bit.
- **Counts against exact arithmetic:** all eight formulas, with Julia sets, at six sizes from `1e-131` to `1e-259`, with two references each. None of about 19,200 comparisons was wrong, in the old loops or the new. Pixels whose count changes when they move by a millionth of their size were left out. A smaller version is now a test, `the_deepest_views_match_exact_arithmetic`.
- **How pixels change:** in simple views about 6% of the samples differ by up to 2e-5 iterations. In dense views near tiny copies of the set, banded pictures of 320x200 change up to 3.7% of their pixels (Burning Ship) and 1.2% (`mandel`, seahorse valley). Points used to leave the group of four early and pick their own skips. Now the group stays together, as above `1e-130`.
- **Those pixels aren't worse.** Against single steps without skips, on 4,096 points for each of 30 dense views, the new loops get at most as many counts wrong as the old ones in 29 (Burning Ship at `7e-182`: 132, before 205) and two more in one (6, before 4). At `1e-60`, where nothing changes, Burning Ship has 240 wrong.
- **Speed at `1e-180`:** four points take 30% less time on average and one point 9% less. The exception is a Burning Ship view where all points escape in about 23 steps: 10% more for four points. "Rescaled 4-wide (1e-180)" goes from 63 to 85 Mpix/s. Whole frames are level.
- **Failed on the way:** without the code that handed points back to the rescaled loop, one Burning Ship point took 42% longer, at `1e-40` too. Marking the rebase as cold didn't help. Giving the rebase its own step and `continue` did.
- **Lines:** `perturbation.rs` went from 2,857 to 1,546.
- **The view scale is gone too:** the engine, the orbit worker and the exporter passed a `scale` that nothing used any more.
- **The frozen copy is gone,** with the comparison test, its benchmark `loop_times` and `find_rescaled` in `bla.rs`. The checks against exact arithmetic are now in `deep_zoom_tests.rs`. The copy is still in git at `4dabd6a`.
- **Failed on the way:** removing the unused `max_r_z` field from the skip tables made whole frames at `1e-180` about 7% slower (3,012 to 2,809 fps) and at `1e-40` about 2%. The field only affected where the tables sat in memory. Aligning both tables to 64 bytes got the speed back without the field (3,055 fps).

### One skip-table design

**(Read, about 600 lines, not tried.)** `Jump` in `user_jumps.rs` is `BlaNode` in `bla.rs` with two more terms (`d dz dc` and `e dc²`). Both use the tolerance `1e-7`, the coefficient limit `1e140` and the merge shares 0.98 and 0.019. `JumpTable::find` is the same aligned search as `BlaTable::find_unscaled`. `FoldJump` does what `RealBlaTable` does for `Mbar` and Burning Ship, with derived bounds where `RealBlaTable` has a merge safety of 0.49. Building the built-in tables with `JumpTable` would remove most of `bla.rs`'s table code (lines 119 to 790).

The costs: a jump is 96 bytes instead of 64, there is an extra multiply per skip, and pixels change at every depth, probably toward exact arithmetic. Do this after the [deep-zoom loops](#the-deep-zoom-loops-of-built-in-formulas) are merged, when the table lookup sits in one place. This doesn't reopen the decision of 2026-12-23: built-in formulas keep their own steps.

### Small output changes that need a yes

These items are cleanups whose result differs in a detail that someone could observe. Each needs the maintainer's yes before it is done, gets its own commit, and names the change in the commit message.

| Item | What changes |
| --- | --- |
| [I](#formula-kernels-and-deep-zoom-the-rest), Julia preview rows | The hand-written loops compute four-lane coordinates as `x0 + k*step` and the tail as `left + x*step`. `evaluate_row` computes them one way, so preview points move by an ulp (the smallest step between two `f64` values) |
| [O](#formula-kernels-and-deep-zoom-the-rest), export rows | Possibly the same as item I. Check first |
| [A](#the-step-of-each-formula), `init_sier` | `init_sier` (`geometric.rs` line 45) negates with `if pi < 0.0`, the auxiliary and trace copies use `pi.abs()`. They differ only for `-0.0`. Sharing makes the auxiliary copy follow the kernel |
| [C](#the-step-of-each-formula), orbit overlay | *Done 2026-12-25 with the maintainer's yes.* Only extreme starts and poles can end differently, and they now follow the render. The other differences listed here before changed no point |
| [URL decoder](#session-scenes-files-and-scripts), the key map | When a URL has several invalid values, a different one may be reported first |
| [Hex colours](#helpers-written-more-than-once) | The XaoS importer would stop accepting `+fffff`, which XaoS never writes |
| [TOML strings](#helpers-written-more-than-once) | Unusual palette files would parse differently |

## To investigate after the consolidation

The work on the [shared loop](#the-step-of-each-formula) suggested these on 2026-12-25. None is verified, and none removes code, so they wait until tiers 2 and 3 are done. Each needs its own measurement or decision before any work.

| # | Idea | Why | Check first |
| --- | --- | --- | --- |
| 1 | A permanent test of kernel output: stored checksums of the samples of every formula, for one and four points, plain and auxiliary, in both modes | The bit-for-bit comparison with the old kernels went away with them. The next change to `kernels/lanes.rs` has nothing to compare with | Whether the checksums are the same on every platform that CI builds. Floating-point results can differ where the compiler contracts a multiply and an add |
| 2 | A standing benchmark for the 25 formulas of the shared loop: rows in `--speedtest-full`, or `shared_loop_speed` kept as an ignored test | `--speedtest-full` draws none of them, and `four_lane_speed` compares four points with one, not today with yesterday. A slowdown would go unnoticed | Which three or four formulas stand for the rest. Candidates: Newton (can fail), Magnet (two exits), Clock (short orbits), Spider (one array per variable) |
| 3 | Skip the smooth fraction when the coloring doesn't use it, with a constant parameter on the loop, as XaoS has `SCALC` beside `CALC` | For formulas with short orbits, the two logarithms and two divisions of each point cost more than the iteration: most of Manowar's 48 ns for a group of four. It may be the largest gain left for the fast formulas | Whether the fraction really goes unused. Solid guessing and gap filling interpolate `smooth_frac`, and switching to smooth coloring would then need a recalculation |
| 4 | XaoS's smoothing for the Mandelbrot family and Burning Ship: interpolate between the last two sizes of `z`, as `exterior_smooth_ratio` does for the other formulas | With the bailout of 4 that became the default on 2026-12-25, `exterior_smooth_degree` leaves a visible edge at the cutoff circle. It was hidden at 256 | It changes pixels, the kernels, deep zoom and distance estimation, so it is a decision. [What stays](#what-stays) records that the two functions differ on purpose: find out why first |
| 5 | Magnet's colors when the iteration limit rises | See [loose end 23](loose-ends.md#23-magnets-colors-depend-on-the-iteration-limit) | Whether it shows in the studio |
| 6 | Cheaper inside points for Burning Ship | Cycle detection saves only about a third of their time (890 instead of 1,415 ns a point near the hull), but almost 90% for Mandel3 (289 instead of 2,335 ns). They are why Burning Ship zooms slowly (ran, 2026-12-25) | Whether its orbits really settle late, or the tolerance and the points it saves for comparison don't suit it. XaoS's own detection is the reference |

Not proposed: moving the multibrots and Burning Ship into the shared loop. Their loops are tuned by hand and tied to cycle detection and distance estimation, and the shared loop already costs the fastest formulas 1 to 3 ns per group.

## Reorganize the files after the consolidation

The maintainer asked for this list on 2026-12-25. It is the last step, because files still shrink until then. Each move gets a commit of its own that changes no logic, and updates the paths in the [architecture](../architecture.md) and in the open plans. In order of value:

| # | Change in `fractal/` | Why |
| --- | --- | --- |
| 1 | Move `orbit.rs`, `perturbation.rs`, `bla.rs`, `user_orbit.rs`, `user_jumps.rs` and `deep_zoom_tests.rs` to `deep/`, and rename `orbit.rs` to `reference_orbit.rs` | `orbit.rs` and `user_orbit.rs` hold reference orbits for deep zoom, but sit beside `orbit_trace.rs`, which is the overlay |
| 2 | *Done with tier 3.* Dissolve `kernels/auxiliary.rs` into `multibrot.rs`. Merge repeated logic and constants first, in a separate commit, then look at the size of the result | The 25 shared formulas only pass through it. The rest is for the multibrots and Burning Ship |
| 3 | Rename `kernels/lanes.rs` to `shared_loop.rs` | It holds the `Step` trait and the loop for one point or four, and is the first file to read when adding a formula |
| 4 | Move the table of built-in formulas from `mod.rs` to a file of its own, such as `builtin.rs` | Names, default views and bailouts are hard to find in 1,358 lines |
| 5 | Split `tests.rs` by topic: kernels, deep zoom, planes and symmetry | It has about 2,500 lines. The least urgent |

The formula files (`classic.rs`, `barnsley.rs`, `newton.rs`, `geometric.rs`) stay as they are, and one file per formula isn't proposed, because most formulas take 10 to 30 lines. `zoom/` and the desktop crate weren't looked at for this.

## What stays

- **The four-lane kernels of the formulas that gain from them:** measured [above](#the-step-of-each-formula).
- **The deep zoom of user formulas** (`user_orbit.rs`, `user_jumps.rs`): not surveyed for reduction here. Its confidence work is in the [deep zoom confidence plan](user-formula-deep-zoom-confidence.md).
- **Incremental pixel reuse:** measured at 0.85 ms down to under 0.08 ms per frame at 2560×1600, in the [performance plan](perturbation-and-hidpi-performance.md).
- **The hand-written step of each built-in formula:** it is where the built-in deep zoom gets its speed.
- **Separate reference orbits and smooth coloring for the two deep-zoom engines:** the built-in orbit doesn't need the user engine's Taylor coefficients, and `exterior_smooth_degree` and `exterior_smooth_ratio` differ on purpose.
- **Row tiles and column bands in the scheduler,** and the solid-guess code of rows and columns: their neighbors and seams differ, so merging is a redesign. The complexity register asks for a benchmark of the layouts.
- **The cooperative reset beside the native one:** different algorithms, and the cooperative one carries the complete-frame guarantee.
- **The URL format, the XaoS importer and the known-key lists of the scene dictionary:** compatibility and XaoS semantics.
- **The formula compiler's `match` over every operation:** a merged representation would lose the compiler's check that every operation is handled. The interpreter and the Taylor evaluator share no evaluation logic.
- **`MandelbrotEvaluator` in `standard.rs`:** it follows XaoS's cycle check, which differs from the kernels'.
- **`finalize_de_px` beside `distance_in_pixels`:** merging changes distances by an ulp.
- **`taylor::reciprocal` beside `reciprocal_of`:** different starting values could change the last bits of reference constants.
- **The `xaos_reference_parity_all_32_formulas` oracles.**

## Checks

For each item, its comparison test and the benchmarks named under it. Before handing a tier-2 section or an experiment back: `./dev check`, `./dev lint`, `./dev test --release`, `./dev bench`, `./dev web-check`, `./dev web-build` and `./dev docs`. Record the results under the item and update the status line.
