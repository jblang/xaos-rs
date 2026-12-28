# Repository review and next steps

- **Status:** Open (written 2026-12-23. Both feature branches are merged and the first bug fixes are done. The guided code review and the other [open findings](#open-findings) remain)
- **Baseline commit:** `d62beff` on `main`. Branch plans were read at `d487396` (`user-formula-compiler`) and `1d270b2` (`javascript-scene-format`)
- **Scope:** A top-level review of the repository, the state of its unmerged branches, the order of work the maintainer chose afterwards, and the questions the review left open.

Nothing here needs immediate action. The maintainer asked for the review to understand what the repository contains and where effort is best spent.

## Contents

- [What the review covered](#what-the-review-covered)
- [Rules the maintainer set](#rules-the-maintainer-set)
- [Order of work](#order-of-work)
- [Unmerged branches](#unmerged-branches)
- [Review of the formula branch](#review-of-the-formula-branch)
- [Review of the scene format branch](#review-of-the-scene-format-branch)
- [How the rules apply to the embeddable canvas](#how-the-rules-apply-to-the-embeddable-canvas)
- [Why consolidation comes next](#why-consolidation-comes-next)
- [Strengths to keep](#strengths-to-keep)
- [Open findings](#open-findings)

## What the review covered

The review read the commit history, plans, guides and manifests on `main`, sampled the Rust code and ran `./dev check`, which passed with 287 tests and one ignored. It did not read most of the Rust, and did not run `./dev lint` or the browser checks.

A second, cursory pass on the same day covered the two feature branches, and each has a section below. Outside those two sections, everything about code quality describes `main`.

## Rules the maintainer set

All dated 2026-12-23:

- **Complexity must earn its place.** Complexity that makes the engine zoom deeper, faster or with more formulas is probably justified. It still has to be contained and understandable. The [development guide](../development.md#complexity-must-earn-its-place) holds the rule and the [complexity register](guided-code-review-and-rust-learning.md#complexity-register) applies it to existing code.
- **The core stays free of dependencies** on native targets.
- **Common code serves both ways of driving the engine:** the studio, and JavaScript from a script or a web page. Supporting the second must not add a parallel copy of the first.
- **The `egui` studio is the browser interface for now.** It is not necessarily the final one.
- **Don't add complexity to get there.** Write the direction down in plans and act on it when the work comes up.

## Order of work

The maintainer asked to finish the two outstanding branches as quickly as is practical, and left the choice of what follows to the agent.

**Update (2026-12-24):** `javascript-scene-format` now merges first. The maintainer chose to continue it without waiting, and its [plan](complete/javascript-scene-format.md) is completed. The [formula compiler plan](complete/user-formula-compiler.md#merging-the-branch) lists what remains for the other branch. The table and notes below record the order chosen on 2026-12-23.

**Update (2026-12-26):** orders 1 and 2 are merged. Of order 3, the bugs in loose ends 1, 8 and 9 are fixed, and the guided code review has not started.

| Order | Work | Shortest practical path | Can wait |
| --- | --- | --- | --- |
| 1 | Merge `user-formula-compiler` | The four [manual checks](#unmerged-branches) by the maintainer, then merge. Don't wait for the rest of its plan | Wider vectors on x86-64, native code, and perturbation steps 2 to 4 |
| 2 | Finish `javascript-scene-format` | The maintainer reviews the draft API. Then scene phases 2 to 4, with phase 1 of the embeddable canvas | Scene phases 5 and 7, animation export from phase 6, and canvas phases 2 to 4 |
| 3 | Consolidation | The [guided code review](guided-code-review-and-rust-learning.md), with the bug fixes in [loose ends](loose-ends.md) as its first exercises | |

Notes on the table:

- **Scene phase 4 includes the importer for classic XaoS files,** which the maintainer wants users to have.
- **Export splits in two.** The maintainer said on 2026-12-23 that export can be deferred if it meaningfully complicates things. Going by the scene plan's description, which nobody has tested by writing the code, position export doesn't: it writes the current settings as one group of commands and can share the importer's table of names. Animation export does: it has to run a script without drawing, record what it did and turn overlapping morphs into short steps. Do position export with the importer if it stays small, and defer animation export.
- **Scene phases 2 to 4 belong together.** Phase 2 adds the new calls beside the old ones and phase 4 removes the old calls and the old JSON format. Stopping between them leaves two APIs and two formats, which the complexity rule argues against.
- **Perturbation step 2 is the first thing to pick up later.** The formula plan calls step 1 correct but slow, and step 2 adds the skips that make it usable. It serves depth and formulas.
- **This conflicts with a list on the formula branch.** Its roadmap names three priorities chosen by the maintainer: the formula compiler, the browser platform, then Ultra Fractal and Fractint files. The order here puts consolidation ahead of the last two. The roadmap on `main` is left as it is, because both branches rewrite it. Settle the order when those merges are resolved.

## Unmerged branches

Read on 2026-12-23. Both feature branches have been merged since. Checks recorded in a branch's plan were not rerun for this review.

| Branch | Ahead of `main` | Contains | State |
| --- | --- | --- | --- |
| `user-formula-compiler` | 21 commits | Parser and interpreter for user formulas, studio and script support, speed work, deep zoom for polynomial user formulas | Its plan records `check`, `lint` and `web-check` passing on `d487396`. Manual checks remain |
| `javascript-scene-format` | 3 commits | Plans for a single scene dictionary, XaoS file support and the embeddable canvas, with a draft API and one converted tutorial. No application code | Phase 1 draft waits for the maintainer's review. Phase 2 is on hold until the formula branch merges |
| `fix-docs-math` | Nothing new | Math that GitHub doesn't render, fixed in 14 documents | Merged into `main` as `f841ecf` after this review, then deleted |
| `context-capture` | Nothing new | The same content as `main` at `6c8e7a5` | Deleted on 2026-12-23 after confirming its files matched `main` |

The manual checks before merging the formula branch are listed in the [formula compiler plan](complete/user-formula-compiler.md#merging-the-branch). They cover a deep zoom, ordinary zooming in four formulas, a user formula through undo, save and link, and the same in the browser.

Merging will conflict in two places:

- **Roadmap:** both feature branches changed the priorities.
- **Loose ends:** the formula branch adds item 11 and the scene branch adds item 12. This branch adds no numbered items, to avoid a third collision.

## Review of the formula branch

A cursory review of `user-formula-compiler` at `d487396` on 2026-12-23. It read the plan, its results, the module comments, the test list and samples of the compiler. It did not read the interpreter, the deep-zoom loop or the changes to the built-in kernels line by line. The branch changes 107 files under `crates/`, adding 10,233 lines and removing 1,136.

**Automated checks, rerun for this review:** `./dev check` passed with 346 tests and 4 ignored. `./dev lint` passed. The browser checks were not rerun.

**Recommendation:** merge after the manual checks. No separate plan is needed, because the branch's own plan is detailed and current.

What supports that:

- **It meets the complexity rule better than `main` does.** Each speed step in its results has a before and after measurement, and rejected ideas are kept with their numbers. Vectorized math functions were measured, found slower on the Mac and kept only for the browser.
- **The new modules explain themselves.** Each opens with a plain statement of what it does and why.
- **Bad input is handled.** The original parser's crashes were a known problem. Here source length, nesting and operation count are limited, and a test feeds random text to the compiler. The branch adds no `unsafe` code.
- **It found bugs in existing code.** The built-in Mandelbrot gave different results alone and in groups of four, which the parity test on `main` had missed. Fixing it cut one test view from 88.9 ms to 5.3 ms.
- **It settles two of the [open findings](#open-findings).** User formulas are compared with exact arithmetic at `1e-250`. The built-in skips were measured against exact arithmetic for the first time.

What to know before merging:

- **It changes much more than user formulas.** The branch rewrites the built-in Mandelbrot loop, the skip tables, perturbation and how zoom passes are shared between threads. A regression would show in ordinary zooming of built-in formulas, so manual checks 1 and 2 matter as much as the user formula one.
- **The built-in skips are measurably inexact.** Against exact arithmetic, `mandel` was wrong in 133 to 302 of 5,760 pixels at spans from `1e-11` to `1e-30`, and the user formula in at most 1. The plan judges the error too small to see. That is a fair call, and it is now a measured one.
- **There is now a second deep-zoom pixel loop.** `user_orbit.rs` handles polynomial user formulas beside `perturbation.rs` for the built-in ones. It is slower and more accurate. Whether one could serve both is a question for the [complexity register](guided-code-review-and-rust-learning.md#complexity-register), not for this merge.
- **Deep zoom for user formulas is slow until skips exist.** At `1e-15` the plan records 359 ms per zoom frame against 18.8 ms for the built-in formula. The maintainer tried it and called it usable.
- **Two things are unmeasured:** speed on x86-64, where the branch has never run, and speed in the browser.

## Review of the scene format branch

A cursory review of `javascript-scene-format` at `1d270b2` on 2026-12-23. The branch holds two plans, a draft of the new declarations and one converted tutorial. It contains no application code, so there was nothing to build or test.

**Recommendation:** no new plan is needed. The scene format plan is thorough and the maintainer has already made its main decisions. The work is large, so the shortest path is a matter of cutting scope, as the [order of work](#order-of-work) proposes.

What is good:

- **It removes complexity.** One dictionary replaces two sets of names, one loader replaces several, and the Python converter is deleted at the end.
- **It closes a structural gap.** Its completeness test requires that changing any setting changes the saved dictionary, so a new setting can't be forgotten. That is the compiler-style guarantee the [register](guided-code-review-and-rust-learning.md#complexity-register) asks for on `SessionState`.
- **The draft was checked against today's behavior.** A temporary adapter played the converted tutorial: 319 of 648 frames were identical and the rest differed slightly.
- **It found real bugs by reading.** One is confirmed below.

What to know:

- **A bug on `main` is confirmed.** The recorder writes `outTruecolor` and `inTruecolor`, and the runtime reads `outTrueColor` and `inTrueColor`. A recording therefore loses its true-color choice without an error. It is a one-line fix in [recorder.rs](../../crates/xaos-core/src/scripting/recorder.rs) and needs a test that plays a recording back. Phase 3 of the scene plan rewrites the recorder, but the fix need not wait for it.
- **The work is seven phases.** Phase 2 rewrites nearly every script call, and phase 4 converts 173 examples and 29 tutorials and adds an importer for the original's files.
- **The importer stays in scope (maintainer, 2026-12-23).** Users must be able to open their classic XaoS position and animation files. This review had suggested converting the bundled files with the existing Python converter and writing the importer in Rust later. That shortcut is rejected, so phase 4 keeps the importer.
- **Animation export is the complicated part of phase 6** and serves none of the three goals. See the [order of work](#order-of-work) for how export is split.
- **The baseline commit is stale.** The plan names `9c24e9c` on the formula branch, which is no longer part of that branch's history. Update it when the branch is brought up to date.
- **Nothing has compiled the draft declarations,** because no TypeScript compiler is installed.

## How the rules apply to the embeddable canvas

The embeddable canvas plan on `javascript-scene-format` already answers the request for a JavaScript API that doesn't depend on the desktop interface. Its design puts one player in `xaos-core` that owns the session, clock, overlays and renderer. The studio, saved scripts and web pages all drive that player. This matches the rule that common code serves both ways of driving the engine.

Three points to hold that plan to when its work starts:

- **One path, not two.** Phase 1 is done when the desktop studio, the browser studio and export all use the player. Keep that condition. If the studio keeps a private route to the engine, a page's JavaScript would exercise different code from the one that is tested daily.
- **New crates only when a second user exists.** The plan suggests `xaos-boa` and `xaos-canvas`. Moving the Boa binding out of the desktop crate is needed once the browser wants scripts. The canvas crate is the second binding, and belongs to a later phase that can wait. **Update (2026-12-26):** the maintainer chose to turn `xaos-boa` into a [headless crate](embeddable-canvas.md#headless-crate) and to use the browser's own engine on the web.
- **One definition of the API.** Today the API is written three times by hand, in `ScriptHost`, the Boa binding and the TypeScript declarations. The plan tests both bindings against one declaration file. Check then whether the player's typed commands can be the single list the others are checked against.

An earlier draft of this review proposed the same split in the browser plan. It was removed because the embeddable canvas plan owns the subject.

## Why consolidation comes next

- **Speed of writing:** `main` holds about 67,000 lines of Rust, written by AI agents between 2026-12-19 and 2026-12-23. The formula branch adds about 10,000 more.
- **Reading has not kept up:** the maintainer is new to Rust and has not read most of the code.
- **Tests share the code's origin:** the same process wrote both. Two code reviews on 2026-12-20 each found serious problems in code written hours earlier, including concurrency and deep-zoom errors.
- **Each feature adds to the backlog.** The gap between what exists and what a person has checked grows with every branch.

Consolidation means three things: the maintainer builds a working model of each part and learns to read its Rust through the [guided code review](guided-code-review-and-rust-learning.md), existing complexity is checked against the [register](guided-code-review-and-rust-learning.md#complexity-register), and the [open findings](#open-findings) are settled.

## Strengths to keep

- **Clear boundaries:** a core without native dependencies, three crates with distinct roles, and features behind Cargo flags.
- **Confined `unsafe`:** one module in the core and one call in the desktop crate, each with its reasoning written beside it.
- **Tests against exact answers:** perturbation is compared with `BigFixed` arithmetic, the reuse planner with a brute-force search, and scalar with four-lane iteration counts for all 32 formulas.
- **Honest records:** [loose ends](loose-ends.md) separates what was reproduced from what was only read in code, and the performance plan keeps its [rejected experiments](complete/perturbation-and-hidpi-performance.md#evaluated-and-intentionally-rejected-approximations) with their measurements.
- **One task runner** for local work and CI, on three operating systems.

## Open findings

These came from the review and are recorded nowhere else. "Not found" means a search by name or keyword found nothing, so the thing may exist.

| Finding | Evidence | Where it gets settled |
| --- | --- | --- |
| The `1e-250` depth limit has no render test for built-in formulas | Tests in `fractal/tests/mod.rs` compare with exact arithmetic at `1e-200`. Nothing deeper was found on `main`. The formula branch tests user formulas at `1e-250` | The perturbation walkthrough in the guided review |
| No test compares the export renderer with the interactive engine on one scene | Not found. Export has its own evaluation path | A new test, when export is reviewed |
| No test compares images with the original XaoS | Not found on `main`. The formula branch records one manual comparison with XaoS 4.3.8 | Decide whether "parity" should be tested or reworded |
| The worker pool has not run under a tool that detects undefined behavior | No record of Miri or a similar tool | The worker pool walkthrough in the guided review |
| Headline speeds come from few scenes | The default speed test uses 800×600 views, and the full one adds two workloads | Add views when a speed claim matters |
| Performance figures in plans often have no recorded run | For example, the "20–40×" overload cliff in the [performance history](complete/performance-tuning.md#background-i-departures-from-xaos-in-9f63124-and-their-tradeoffs) | The complexity register |
| The studio has few automated tests | 42 tests under `gui/`, 15 of them for the render thread. Interaction is checked by hand | Loose ends 1 and 8 were fixed on 2026-12-26 with tests of the render worker and the shortcuts. Most interaction still has none |
| Some modules are too large to read in one sitting | `perturbation.rs` has 3,830 lines and `boa_runtime.rs` 3,043. The workspace has 66 `too_many_arguments` exceptions | Containment, under the complexity rule |
| No release exists | No tags, no hosted browser build, version `0.1.0` | Step 3 of the [browser plan](browser-platform.md#remaining-work) |

Formatting drift, macOS in CI and untranslated messages are already in [loose ends](loose-ends.md).
