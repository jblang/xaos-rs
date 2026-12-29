# Complexity register

This register checks existing mechanisms against the rule that [complexity must earn its place](development.md#complexity-must-earn-its-place). For each, it names the obvious way, why the code does something else, how good the evidence is and what would settle the question.

Many rows lack a measurement because the first commit (`f6639d9`) already contained the reuse planner, four-lane evaluation, perturbation, BLA, boundary tracing and the keyframe cache. A simple version never existed in this repository, so nobody observed it failing. The [performance history](plans/complete/performance-tuning.md#background-i-departures-from-xaos-in-9f63124-and-their-tradeoffs) explains what later changes gained and cost.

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
| Hand-written scene JSON | None | `serde`, which the [scripting plan](plans/complete/js-scripting-json-scenes-and-tutorials.md) specified | Follows from the dependency-free core | Decided | It is one module, [json.rs](../crates/xaos-core/src/scene/json.rs). Its opening comment says what it is but not why it exists, so add that |
| Scalar, four-lane and auxiliary version of each formula | Speed, formulas | One scalar loop, vectorized by the compiler | Throughput | Measured on 2026-12-25 with `four_lane_speed`: in the default view, four lanes are 1.2 to 3.7 times as fast as four single points, for every formula. Whole frames agree. See the [code reduction](plans/complete/core-code-reduction.md#kernels-of-the-built-in-formulas) | Keep the four-lane paths of all formulas. The auxiliary and orbit-trace copies of each step were the containment problem, and now share the steps of the kernels |
| Reuse window of 2 pixels, adaptive solid guessing | Speed | XaoS's 4 pixels and constant guessing | Sharper motion, no missed thin filaments | Argued | Compare images and frame times with the XaoS values |
| Column bands with a scatter copy, striped boundary tracing | Speed | Write columns straight into the frame | Avoids false sharing and keeps four lanes full | Argued. The 5–15% overhead figure has no recorded run | Benchmark both layouts |
| `BLA_EPS` relaxed from `1e-12` to `1e-7` | Speed, at a cost in accuracy | Keep the strict tolerance | Speed at depth | Measured. The work on user formulas [compared it](plans/complete/repository-review-and-next-steps.md#review-of-the-formula-branch) with exact arithmetic: 133 to 302 of 5,760 pixels differ, judged too small to see | Settled, unless the maintainer sees a difference |
| Export renderer separate from `ZoomEngine` | Not yet known | Render stills through the interactive engine | Not searched in depth | Not found | Read the [export plan](plans/complete/offline-rendering-and-export.md) |
| `SessionState` copied by hand into undo, scenes, links, preferences, recording and rendering | None | Code that fails to compile when a field is missed | The [development guide](development.md#session-state-reaches-several-places) describes the hazard, not a reason | Read on 2026-12-25: recording, XaoS import output and scripting already go through the scene dictionary. A scene setting is still written in about 9 places in three formats with different contracts | `every_setting_is_saved_and_restored` in [scene/tests.rs](../crates/xaos-core/src/scene/tests.rs) now covers the scene dictionary for the settings it lists. `PaletteSettings::same_snapshot` names every field, so the compiler asks about new ones. `SessionState::same_snapshot` doesn't yet. See the [code reduction](plans/complete/core-code-reduction.md#what-stays) |
| JavaScript API written three times: `ScriptHost`, the [Boa binding](../crates/xaos-headless/src/scripting/boa/api.rs) and the TypeScript declarations. Settings share the scene dictionary since the scene format change | None | One definition that the others are generated from or checked against | None | Not found | The [embeddable canvas](plans/complete/repository-review-and-next-steps.md#how-the-rules-apply-to-the-embeddable-canvas) plan tests both bindings against one file |
| Two deep-zoom pixel loops: `perturbation.rs` for built-in formulas and `user_orbit.rs` for polynomial user formulas | Depth, formulas | One loop for both | The formula plan records that the one for user formulas is slower and more accurate, and that sharing the built-in code was not planned | Argued | User formulas have skips now. The [comparison](plans/user-formula-deep-zoom-confidence.md#one-deep-zoom-engine-or-two) is planned |
| Hand-written `exp`, `ln`, `sin`, `cos` and `atan2` for several points at once, used only by the browser build (`formula_compiler/real.rs`, about 700 lines with their callers) | Speed, formulas | The bundled math library, one point at a time | In WebAssembly they take a quarter to two thirds of the time. The Mac's system library is as fast, so native builds don't use them | Measured, in the [formula plan](plans/complete/user-formula-compiler.md#results) | Settled. See the [record](plans/user-formula-deep-zoom-confidence.md#math-functions-used-only-in-the-browser) |
| `f64` perturbation loop | Depth | `f32` loop | 404 of 40,000 pixels differed and it was slower | Measured | Settled |
| Rate control for zooms, [frame_pace.rs](../crates/xaos-gui/src/gui/frame_pace.rs) | Speed | Show each frame as soon as it is ready | Frames that take slightly longer than a refresh make the zoom switch between two rates, which looks like surging | Measured, in the [zoom plan](plans/zoom-refinements.md): at 4K, 1 to 4 of about 1,090 pictures stayed too long. Three more rules made no difference and were removed | Contained in one module. The maintainer judges the result by eye |

Add a row when you add or find a mechanism that isn't the obvious way and isn't listed.
