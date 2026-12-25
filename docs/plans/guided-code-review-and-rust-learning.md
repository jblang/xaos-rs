# Guided code review and Rust learning

- **Status:** Planned (revised 2026-12-23, no walkthrough held yet. Starts after the two feature branches, see the [order of work](repository-review-and-next-steps.md#order-of-work))
- **Scope:** The maintainer builds a working model of each part of the workspace and learns to read its Rust, with deeper study of a part when interest or a problem calls for it.
- **Dependencies:** None

## Contents

- [Why this plan exists](#why-this-plan-exists)
- [Goal](#goal)
- [Starting point](#starting-point)
- [Notes for the agent](#notes-for-the-agent)
- [Walkthrough routine](#walkthrough-routine)
- [Going deeper](#going-deeper)
- [Order](#order)
- [Complexity register](#complexity-register)
- [Checking the code without reading all of it](#checking-the-code-without-reading-all-of-it)
- [First walkthrough](#first-walkthrough)
- [Decisions](#decisions)
- [Ledger](#ledger)

## Why this plan exists

Most of this workspace was written by AI agents in five days, and the maintainer has not read most of it. The tests pass, but the same process wrote the tests and the code. The maintainer is new to Rust, so a claim that some code is correct can't yet be checked without an agent.

## Goal

The maintainer set the goal on 2026-12-23: a conceptual model of every part, and the ability to go deeper when interested or when circumstances require it. Understanding every algorithm line by line is not the goal.

For each part, that means the maintainer can:

- **Explain it:** say what the part is for, what goes in and comes out, and what must stay true, without looking at the code.
- **Find things:** know which file and function to open for a given question.
- **Read its Rust:** follow a function there without help on the language.
- **Check a claim:** know which test covers a behavior and how to run it.
- **Say why it is complex:** name the obvious way and what the part gains over it.

## Starting point

The maintainer is most comfortable in C and Python, knows the common parts of C++, and can read Go. Much of Rust maps onto those:

| Rust | Already familiar as | What differs |
| --- | --- | --- |
| Ownership and `Drop` | C's rule that one owner frees memory, C++ RAII | The compiler enforces it. Assignment moves a value and the old name becomes unusable |
| `&T` and `&mut T` | C pointers, `const` pointers | Many readers or one writer, never both. This is the borrow checker |
| Slices `&[T]` | A C pointer with a length, Go slices | Indexing is bounds-checked |
| `Result` and `?` | Go's `if err != nil`, C return codes | The compiler rejects an ignored error |
| `enum` with `match` | C tagged unions | Variants carry data, and `match` must cover every variant |
| Traits | Go interfaces | Dispatch is resolved at compile time unless `dyn` is written |
| Generics | C++ templates | Bounds are declared up front, so errors appear at the definition |
| Iterators and closures | Python generators and lambdas | They compile to plain loops |
| `mpsc` channels, `Mutex` | Go channels, pthread mutexes | A mutex owns the data it protects |
| `unsafe` | Ordinary C | The only place the C rules apply again |

Three ideas have no close match and need the most time: lifetimes, the `Send` and `Sync` marker traits, and reading borrow-checker errors.

The maintainer also has long experience with the original XaoS, which shapes what needs explaining:

- **History:** involved since 2006, and author of its [Developer's Guide](https://github.com/xaos-project/XaoS/wiki/Developer's-Guide). The guide describes the original algorithms and lists the wishes that this project implements.
- **The C++ code is familiar.** Relate Rust code to the original's files where one came from the other. The [coverage audit](README.md#xaos-coverage-audit) maps them.
- **Mathematics is not the maintainer's strength.** They studied computer science, understand complex numbers and the ideas behind the central algorithm, and don't expect or want to be able to rewrite it. The model to aim for is what each step is for and what would look wrong if it failed, not a derivation.
- **The zoom algorithm is not.** By the maintainer's account it is still hard to follow after years of study, including a JavaScript port, [XaoSjs](https://github.com/xaos-project/XaoSjs), written between 2011 and 2019. Its `approximate` function is the reuse planner in about 200 commented lines, and the whole zoomer is one file of 1,409 lines. Use it as the plain version when explaining the Rust.

## Notes for the agent

Any agent can run a walkthrough from this plan. Follow these:

- **Read the code first.** Read the whole module, its tests and its section of the [algorithm guide](../algorithms.md) or [architecture guide](../architecture.md) before explaining anything. Don't explain from the documentation alone.
- **Distrust this plan's questions.** The questions in the [order](#order) were written from module names and documentation, before the modules were read. Replace any that the code shows to be wrong or beside the point.
- **Start from the maintainer's notes.** Ask what they read and what confused them, and answer that. Don't deliver a prepared lecture.
- **Keep to the level asked for.** Give the model first. Go line by line only where the maintainer asks.
- **Explain mathematics by what it does.** Use a picture, a small worked number or what appears on screen when the step goes wrong. Give a formula only when asked, and say in words what each symbol stands for.
- **Lean on exact comparisons.** Much of the hard mathematics is tested by comparing a fast method with a slow, obvious one in exact arithmetic. That check can be trusted without following the derivation, so show which test does it.
- **Point at code.** Tie each statement to a file and line the maintainer can open.
- **Explain Rust through C, Go, Python and C++,** using the table above.
- **Show, don't assert.** When you say the code does something, name the test that proves it or run one. Say so when no test exists.
- **Say what you don't know.** A confident wrong explanation is the failure this plan exists to prevent. Mark a guess as a guess.
- **Use more effort for the hard parts:** the reuse planner, the worker pool's `unsafe` code and perturbation.
- **Fix the documentation, not only the conversation.** If the maintainer needed an explanation the guides don't give, put it in the guide that owns it.

## Walkthrough routine

One walkthrough covers one part.

1. **Read the outline:** the maintainer reads the part's section in the guides, the comment at the top of each file and the public types and functions, then notes what is unclear. Reading every function body is not expected.
2. **Build the model:** the agent explains what the part is for, its main types, the one or two ideas it rests on and what must stay true. The maintainer says it back in their own words.
3. **Follow one path:** trace one real case through the code together, such as a single zoom step or one pixel. This is where the Rust gets read and explained.
4. **Break it:** change one line so that it is wrong and run `./dev test FILTER`. A test should fail. If none does, that is a finding. Revert the change.
5. **Justify:** for each mechanism that isn't the obvious way to do the job, find the recorded reason and its evidence, and update the [complexity register](#complexity-register).
6. **Record:** update the [ledger](#ledger) with where to start reading, which tests matter and what was found. Bugs go to [loose ends](loose-ends.md). Gaps in the guides get fixed there.

The guides are part of what is under review. If the maintainer can't form the model from the algorithm and architecture guides plus the opening comments, the part fails the [understandable](../development.md#complexity-must-earn-its-place) test and the documentation needs work.

## Going deeper

Go deeper into a part when the maintainer is curious, when a bug or a planned change touches it, or when a walkthrough leaves a doubt. A deep dive reads the code function by function and adds two things to the routine:

- **The maintainer writes something:** a test, a fix or a small change, which the agent reviews. Keep it only if it stands as a commit of its own.
- **A written explanation:** what the maintainer now understands goes into the guide that owns the subject, in plain words.

Small [loose ends](loose-ends.md) make good first deep dives. The [Shift+Plus shortcut](loose-ends.md#8-some-shortcuts-dont-reach-the-studio) and the [shared scene loader](loose-ends.md#2-exported-pngs-do-not-open-from-every-command) are short and need no deep knowledge of the engine.

## Order

Start with the whole system, then take the parts in an order that introduces Rust gradually. The maintainer may reorder freely, since each walkthrough stands alone.

| Step | Part | Rust it introduces | Question to start from |
| --- | --- | --- | --- |
| 0 | One frame from input to screen, across all crates, using the [frame pipeline](../algorithms.md#frame-rendering-pipeline) and [threads](../architecture.md#threads-and-rendering-lifecycle) sections | Crates, modules and `use`. How to find a definition | Which code runs, in what order and on which thread, between a mouse press and a new image? |
| 1 | [viewport.rs](../../crates/xaos-core/src/viewport.rs) | Structs, `impl`, `&self` and `&mut self`, `Result`, tests | How does a view keep an exact center at any depth? |
| 2 | [bigfixed.rs](../../crates/xaos-core/src/bigfixed.rs) | Slices, integer overflow and carries, operator traits | How is a number with hundreds of digits stored and multiplied? |
| 3 | [standard.rs](../../crates/xaos-core/src/fractal/standard.rs) and one file in [kernels](../../crates/xaos-core/src/fractal/kernels) | Traits, generics, `#[inline]`, arrays as four lanes | Why does each formula exist in several versions, and what keeps them equal? |
| 4 | The reuse planner in [dp.rs](../../crates/xaos-core/src/zoom/dp.rs), with the guide's [pixel reuse](../algorithms.md#pixel-reuse-and-symmetry) section and `approximate` in XaoSjs | Indexing into flat arrays, small `Copy` structs | What does the planner decide for each row and column, and what is the cost it minimizes? |
| 5 | The rest of [zoom](../../crates/xaos-core/src/zoom) apart from the pool | Borrowing several buffers at once, lifetimes | How does a plan become copied and newly calculated pixels within a time budget? |
| 6 | [session.rs](../../crates/xaos-core/src/nav/session.rs) and [scene](../../crates/xaos-core/src/scene/mod.rs) | Enums, exhaustive `match`, destructuring | Where does a setting live, and what copies it? |
| 7 | [worker_pool.rs](../../crates/xaos-core/src/zoom/worker_pool.rs) | Threads, atomics, `Send` and `Sync`, `unsafe` | What does the pool promise its callers, and what does its `unsafe` code rely on? |
| 8 | [perturbation.rs](../../crates/xaos-core/src/fractal/perturbation.rs), [bla.rs](../../crates/xaos-core/src/fractal/bla.rs) and [orbit.rs](../../crates/xaos-core/src/fractal/orbit.rs) | Little new Rust. Read the guide's [perturbation](../algorithms.md#deep-zoom-perturbation-and-bla) section first | How does one exact orbit let every other pixel use ordinary `f64`? |
| 9 | Desktop [render thread](../../crates/xaos-desktop/src/gui/render_native.rs), [app.rs](../../crates/xaos-desktop/src/gui/app.rs) and the [scripting runtime](../../crates/xaos-desktop/src/scripting/boa_runtime.rs) | Channels, `RefCell`, closures that capture state, feature gates | How do the interface, the renderer and a script share one session? |

Palettes, filters, overlays and export follow in any order. The formula compiler arrives with the `user-formula-compiler` branch and isn't on `main` yet. Place it after step 3 once it is merged.

Step 4 is the part the maintainer has wanted to understand longest. It is separate from step 5 so the idea can be learned apart from the machinery around it. Its early place assumes the planner needs little Rust, which nobody has checked against `dp.rs`. Move it later if that proves wrong.

## Complexity register

The north star for this review is that [complexity must earn its place](../development.md#complexity-must-earn-its-place). Complexity that makes the engine zoom deeper, faster or with more formulas is probably justified, and the work there is to contain and explain it. Complexity that serves none of those goals has to show that the obvious way wasn't enough. The [rejected approximations](perturbation-and-hidpi-performance.md#evaluated-and-intentionally-rejected-approximations) are the model: each names the alternative, a measurement and the reason.

Most of the record falls short of that, for a reason the history shows. The first commit (`f6639d9`) already contained the reuse planner, four-lane evaluation, perturbation, BLA, boundary tracing and the keyframe cache. A simple version never existed in this repository, so nobody observed it failing. The [performance history](complete/performance-tuning.md#background-i-departures-from-xaos-in-9f63124-and-their-tradeoffs) explains what each later change gained and cost, but mostly without a measurement of the alternative.

Each row gets one evidence grade:

- **Measured:** a recorded number or test compares it with the obvious way.
- **Argued:** a reason is recorded, with no comparison.
- **Not found:** a first search on 2026-12-23 found no recorded reason. The search was a keyword search of the docs, so a reason may exist.
- **Decided:** the maintainer chose it, and the choice is recorded here.

The Serves column names the goal: depth, speed, formulas, or none of the three. A row is settled in one of three ways:

- **It serves a goal:** the mechanism sits in one module behind a small interface, and that module opens with the obvious way, the goal and the cost. A measurement is welcome but not required, except where the mechanism trades accuracy for speed.
- **It serves none:** the evidence reaches Measured, or the maintainer records a reason for keeping it.
- **It is removed,** because the obvious way turned out to be enough.

Several rows can be measured cheaply, because the obvious way still exists as a setting, a scalar path or an earlier commit.

| Mechanism | Serves | Obvious way | Recorded reason | Evidence | How to settle |
| --- | --- | --- | --- | --- | --- |
| Cache samples, color them later | Speed | Cache colored pixels, as XaoS does | Palette and coloring changes need no recalculation, and solid guessing can't confuse two wrapped colors | Argued. A test confirms recoloring recalculates nothing | Decide whether the feature alone justifies it |
| Persistent `WorkerPool` with `unsafe` | Speed | `std::thread::scope` each pass, as in `35312eb`, or `rayon` | Thread creation every pass caused jitter. Avoids a dependency | Argued | Already contained. Add the opening explanation. Benchmark scoped threads if wanted |
| Native core without dependencies | None | Use `serde`, `rayon` and a big-number crate | The maintainer chose to keep it on 2026-12-23, as a preference | Decided | Settled. Its cost is the hand-written code in the rows that follow from it, so those must be contained and explained |
| Hand-written scene JSON | None | `serde`, which the [scripting plan](complete/js-scripting-json-scenes-and-tutorials.md) specified | Follows from the dependency-free core | Decided | Check that it is one module with a small interface, and add the opening explanation |
| Scalar, four-lane and auxiliary version of each formula | Speed, formulas | One scalar loop, vectorized by the compiler | Throughput | Measured on 2026-12-25 with a throwaway benchmark: four lanes are 1.6 to 3.5 times as fast as four scalar calls for most formulas, 1.0 to 1.5 for the Barnsley, Newton and Carpet formulas, and slower for Manowar. That is one view at one iteration limit. See the [code reduction plan](core-code-reduction.md#the-step-of-each-formula) | Keep the four-lane paths of the formulas that gain. Manowar and the group near 1.0 need a second measurement, and may then make four scalar calls. The auxiliary and orbit-trace copies of each step are the containment problem; the code reduction plan shares them |
| Reuse window of 2 pixels, adaptive solid guessing | Speed | XaoS's 4 pixels and constant guessing | Sharper motion, no missed thin filaments | Argued | Compare images and frame times with the XaoS values |
| Column bands with a scatter copy, striped boundary tracing | Speed | Write columns straight into the frame | Avoids false sharing and keeps four lanes full | Argued. The 5–15% overhead figure has no recorded run | Benchmark both layouts |
| `BLA_EPS` relaxed from `1e-12` to `1e-7` | Speed, at a cost in accuracy | Keep the strict tolerance | Speed at depth | Argued on `main`. The formula branch [measured it](repository-review-and-next-steps.md#review-of-the-formula-branch): 133 to 302 of 5,760 pixels differ from exact arithmetic, judged too small to see | Becomes Measured when that branch merges |
| Export renderer separate from `ZoomEngine` | Not yet known | Render stills through the interactive engine | Not searched in depth | Not found | Read the [export plan](complete/offline-rendering-and-export.md) |
| `SessionState` copied by hand into undo, scenes, links, preferences, recording and rendering | None | Code that fails to compile when a field is missed | The [development guide](../development.md#session-state-reaches-several-places) describes the hazard, not a reason | Read on 2026-12-25: recording, XaoS import output and scripting already go through the scene dictionary. A scene setting is still written in about 9 places in three formats with different contracts | Exhaustive destructuring in the encoders, not a table. See the [code reduction plan](core-code-reduction.md#session-scenes-files-and-scripts) |
| JavaScript API written three times: `ScriptHost`, the Boa binding and the TypeScript declarations | None | One definition that the others are generated from or checked against | None | Not found | The [embeddable canvas](repository-review-and-next-steps.md#how-the-rules-apply-to-the-embeddable-canvas) plan tests both bindings against one file |
| Two deep-zoom pixel loops after the formula branch merges: `perturbation.rs` for built-in formulas and `user_orbit.rs` for polynomial user formulas | Depth, formulas | One loop for both | The formula plan records that the one for user formulas is slower and more accurate, and that sharing the built-in code was not planned | Argued | User formulas have skips now. The [comparison](user-formula-deep-zoom-confidence.md#one-deep-zoom-engine-or-two) is planned |
| Hand-written `exp`, `ln`, `sin`, `cos` and `atan2` for several points at once, used only by the browser build (`formula_compiler/real.rs`, about 700 lines with their callers) | Speed, formulas | The bundled math library, one point at a time | In WebAssembly they take a quarter to two thirds of the time. The Mac's system library is as fast, so native builds don't use them | Measured, in the [formula plan](complete/user-formula-compiler.md#results) | Settled. See the [record](user-formula-deep-zoom-confidence.md#math-functions-used-only-in-the-browser) |
| `f64` perturbation loop | Depth | `f32` loop | 404 of 40,000 pixels differed and it was slower | Measured | Settled |

Add a row whenever a walkthrough meets a mechanism that isn't listed.

## Checking the code without reading all of it

The maintainer will not read every line, so reading can't be what establishes that the code is right. The break-it step samples test quality by hand. These measure it more widely:

- **Mutation testing:** `cargo-mutants` changes the code automatically and lists the changes no test caught. Run it per module after that module's walkthrough. It is a Cargo tool install, so agree on it with the maintainer first.
- **Miri:** an interpreter that detects undefined behavior. Run the worker pool tests under it. It needs a nightly toolchain, used only for this check.

- **Comparison tests:** where two code paths must agree, a test that runs both on the same input. The [open findings](repository-review-and-next-steps.md#open-findings) list the missing ones.
- **Independent review:** a review by an agent that didn't write the code, given the code and not the author's explanation.

Record the results in the ledger. Neither tool has been run yet.

## First walkthrough

Step 0 needs no Rust. Before it, the maintainer reads the [frame rendering pipeline](../algorithms.md#frame-rendering-pipeline) and [threads and rendering lifecycle](../architecture.md#threads-and-rendering-lifecycle) sections and notes:

1. Which sentences could not be followed, and why.
2. Which parts match the original XaoS and which are new.
3. What happens to a frame that isn't finished in time.

The agent prepares by tracing a left mouse press from the studio to a displayed frame, with the file and function for each stage, so the walkthrough can follow that path in the code.

## Decisions

- **Depth (maintainer, 2026-12-23):** a conceptual model everywhere, and line-by-line study only on demand. The first draft of this plan had the maintainer read every module in full.
- **Feature work comes first (maintainer, 2026-12-23):** the two feature branches are finished before walkthroughs start. The agent had recommended pausing features. The [order of work](repository-review-and-next-steps.md#order-of-work) has the details.
- **Model (maintainer, 2026-12-23):** the maintainer plans to run walkthroughs with Claude Opus at medium effort. The [notes for the agent](#notes-for-the-agent) say where more effort is worth it.
- **Pace (open):** hours per week and session length are not set.

## Ledger

"Model" is yes when the maintainer has explained the part back and one path has been followed in the code. "Deep dive" holds a date and subject when one happens. "Start reading at" is the entry point found during the walkthrough.

| Step | Part | Model | Deep dive | Start reading at | Findings | Mutation result |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | One frame from input to screen | No | | | | Not applicable |
| 1 | `viewport.rs` | No | | | | Not run |
| 2 | `bigfixed.rs` | No | | | | Not run |
| 3 | `fractal/standard.rs`, one kernel file | No | | | | Not run |
| 4 | Reuse planner, `zoom/dp.rs` | No | | | | Not run |
| 5 | Rest of `zoom/` apart from the pool | No | | | | Not run |
| 6 | `nav/session.rs`, `scene/` | No | | | | Not run |
| 7 | `zoom/worker_pool.rs` | No | | | | Not run |
| 8 | `fractal/perturbation.rs`, `bla.rs`, `orbit.rs` | No | | | | Not run |
| 9 | Desktop render thread, `app.rs`, scripting runtime | No | | | | Not run |
