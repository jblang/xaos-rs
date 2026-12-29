# Perturbation for more formulas

- **Date:** 2026-12-29
- **Status:** Planned (nothing here is started)
- **Baseline commit:** `4e03ab5` on `main`
- **XaoS references:** None. XaoS has no perturbation
- **Scope:** Why 24 of the 32 built-in formulas stop at the depth of `f64`, which of them could zoom deeper, and in what order to try. The [formula reference](../formulas.md#formula-summary) owns the table of what has perturbation today. This plan doesn't cover the limits that the eight supported formulas share, the `mu` plane and a zero initial-value offset.

## Contents

- [How to work from this plan](#how-to-work-from-this-plan)
- [What perturbation needs from a formula](#what-perturbation-needs-from-a-formula)
- [Where each formula stands](#where-each-formula-stands)
- [What the general engine accepts today](#what-the-general-engine-accepts-today)
- [Formulas with one value](#formulas-with-one-value)
- [Formulas that converge](#formulas-that-converge)
- [Formulas with two values](#formulas-with-two-values)
- [Formulas that jump](#formulas-that-jump)
- [Order of work](#order-of-work)
- [Decisions for the maintainer](#decisions-for-the-maintainer)
- [Checks](#checks)

## How to work from this plan

Each claim below has a grade. **Ran** means a program was run and its output is quoted. **Read** means the source or a document says so. **Reasoned** means an argument that nothing has tested yet. Test a reasoned claim before building on it, and record the result under it, including one that disappoints.

- **The picture must not change where perturbation starts.** A view switches from plain `f64` to perturbation when a pixel is smaller than `1e-13` (`PERTURBATION_PIXEL_STEP_THRESHOLD`). A formula that gains deep zoom must draw the same counts and colors on both sides of that switch. The built-in kernels follow XaoS, so the deep version follows the kernel, including its start values, stop rules and odd counts.
- **Don't change a kernel to make it easier to match.** If a rule of XaoS can't be reproduced in a deep view, record the case and ask the maintainer.
- **Test against exact arithmetic,** as the `compare` helper in the tests of [user_orbit.rs](../../crates/xaos-core/src/fractal/deep/user_orbit.rs) does: it computes each pixel's orbit only in high precision and compares counts. It doesn't compare the code with itself.
- **Speed is judged in the window.** Record frame times, but the maintainer decides whether a deep zoom feels usable. This plan sets no time targets.
- **The maintainer is new to Rust and knows XaoS and its algorithms well.** Explain Rust in what you write for them. Don't explain perturbation.

## What perturbation needs from a formula

**Grade:** read, from the [algorithm guide](../algorithms.md#deep-zoom-perturbation-and-bla).

A deep view computes one orbit `Z` in high precision and follows each pixel as an `f64` difference `dz` from it. A formula needs three things for that:

1. **A step in high precision** for the reference orbit.
2. **A rule for the next difference that never subtracts two nearly equal numbers.** For `mandel` it is `dz' = (2Z + dz)*dz + dc`. See the [difference rules](../algorithms.md#perturbation-delta-recurrences).
3. **Slopes of the step,** from which the skip tables jump over many iterations at once.

There are two engines that provide them:

- **The hand-written one** has all three for eight formulas, the variants of `PerturbFormula` in [bla.rs](../../crates/xaos-core/src/fractal/deep/bla.rs): `mandel`, `mandel3` to `mandel6`, `mandel9`, `mbar` and `burningship`. Every other built-in formula has `supports_perturbation: false` in [builtin.rs](../../crates/xaos-core/src/fractal/builtin.rs).
- **The general one** derives all three from the text of a [user formula](../formulas.md#user-formulas). It handles polynomials in `z` and `c`, quotients, `exp`, `sin`, `cos`, `sinh`, `cosh`, real and imaginary parts, and folds, which are absolute values of real numbers. Its deep views are several times slower than the hand-written ones.

Both engines assume the same things about a formula, and each missing formula breaks one of them:

- **One value per orbit.** A pixel has one difference `dz`. A formula that also remembers the previous `z`, or a second variable, needs two.
- **An orbit ends by escaping.** The only stop test in a deep view is the size of `z` against the bailout.
- **The step is continuous.** A pixel next to the reference stays next to it after one step. A fold keeps that. A jump doesn't.

## Where each formula stands

| Formulas | What the step is | What is missing | Section |
| --- | --- | --- | --- |
| `mandel`, `mandel3` to `mandel6`, `mandel9`, `mbar`, `burningship` | Polynomial, some with a conjugate or fold | Nothing | None |
| `trice`, `barnsley3` | Polynomial. `barnsley3` adds a fold | Only a connection to the general engine | [One value](#formulas-with-one-value) |
| `mlambda`, `catseye` | Polynomial, quotient | The connection, and a start or stop rule of their own | [One value](#formulas-with-one-value) |
| `magnet`, `magnet2`, `newton`, `newton4` | Quotient | A stop test for orbits that converge | [Converge](#formulas-that-converge) |
| `manowar`, `phoenix`, `octo` | Polynomial in `z` and the previous `z` | A second difference for each pixel | [Two values](#formulas-with-two-values) |
| `spider`, `beryl` | Two values that both change in each step | The same, and no user formula can express them | [Two values](#formulas-with-two-values) |
| `barnsley`, `barnsley2`, `symbarn` | A branch that shifts `z` by a fixed amount | More than one reference orbit for a frame | [Jump](#formulas-that-jump) |
| `sier`, `goldsier`, `carpet`, `carpet4`, `koch`, `hornflake`, `circle7`, `clock` | The same kind of branch, in every step | The same. Not planned | [Jump](#formulas-that-jump) |

The formula reference calls all four Barnsley formulas discontinuous. `barnsley3` isn't: its two branches agree where the real part of `z` is zero, so it is a fold. Correct that sentence when `barnsley3` gets deep zoom.

## What the general engine accepts today

**Grade:** ran, on the baseline commit. A temporary test compiled each text with `UserFormula::compile` and printed `supports_deep_zoom()`. It drew nothing, so whether a text draws the same picture as the built-in formula isn't checked. The initial value was `0.5` for `mlambda`, `0` for the two magnets and blank for the rest.

| Built-in | The step as a user formula | Deep zoom |
| --- | --- | --- |
| `trice` | `z*(z+1)/2+c` | Yes |
| `barnsley3` | `z^2-1+c*(re(z)-abs(re(z)))/2` | Yes |
| `mlambda` | `c*z*(1-z)` | Yes |
| `catseye` | `z/c+c/z` | Yes |
| `magnet` | `((z^2+c-1)/(2z+c-2))^2` | Yes |
| `magnet2` | `((z^3+3(c-1)z+(c-1)(c-2))/(3z^2+3(c-2)z+(c-1)(c-2)+1))^2` | Yes |
| `newton` | `z-(z^3-1)/(3z^2)` | Yes |
| `newton4` | `z-(z^4-1)/(4z^3)` | Yes |
| `manowar` | `z^2+p+c` | No |
| `phoenix` | `z^2+re(c)+im(c)*p` | No |
| `barnsley` | `(z-re(z)/abs(re(z)))*c` | Yes |
| `symbarn` | `(z-re(z)/abs(re(z))-i*im(z)/abs(im(z)))*c` | Yes |

Three notes on the table:

- **A typed formula isn't the built-in one.** The texts give the step only. The start values, the stop rules and the counts of the kernels differ, as the sections below list.
- **`p` rules out deep zoom.** [taylor.rs](../../crates/xaos-core/src/formula_compiler/taylor.rs) accepts only `z` and `c` as inputs, so a formula that uses the previous `z` or the iteration number `n` has none.
- **The Barnsley texts imitate the branch** by dividing a real part by its absolute value, which is 1 or -1. The engine accepts that. Whether it then draws right pixels is the first question under [formulas that jump](#formulas-that-jump).

## Formulas with one value

`trice`, `barnsley3`, `mlambda` and `catseye`. Their mathematics is already in the general engine.

**The way that needs the least code:** let a built-in formula hand the general engine a fixed text. `FractalSpec::perturb_formula` in [fractal/mod.rs](../../crates/xaos-core/src/fractal/mod.rs) decides how a formula gets its reference orbit. It returns an `Option<OrbitFormula>`. An `Option` holds a value or nothing, and nothing means no deep zoom. `OrbitFormula` is an `enum`, a type that is one of several variants: `BuiltIn` for the eight hand-written formulas and `User` for a compiled user formula. For a built-in formula of this section it would return `User` with a formula compiled once from the text in the table above. The standard library's `OnceLock` can hold it, a cell that is filled on first use and shared between threads afterwards, so the core crate needs no dependency.

**The other way** is to write the three pieces by hand, as for the eight. It is faster to run and more code to keep. No hand-written formula has a quotient yet.

What has to match the kernel before the picture is the same on both sides of the switch (read, from [classic.rs](../../crates/xaos-core/src/fractal/kernels/classic.rs) and [barnsley.rs](../../crates/xaos-core/src/fractal/kernels/barnsley.rs)):

- **`trice`:** nothing known. It starts at the pixel like `mandel` and has no rule of its own. Start here.
- **`barnsley3`:** in parameter mode it starts at zero, not at the pixel. Its default view is a Julia set.
- **`mlambda`:** the kernel swaps `z` and the parameter on entry. Its default view is called Julia mode but starts every orbit at the seed and varies the parameter with the pixel. The deep engine treats Julia mode as a fixed parameter with a start that varies, so for this formula the two meanings have to be exchanged.
- **`catseye`:** from its start the first step gives exactly 2, which is the default bailout. The kernel subtracts `1e-8` before the test, as XaoS does, or the picture would be empty. The deep stop test needs the same. The kernel also has rules of its own for a parameter of zero and for an orbit that reaches zero.
- **Colors:** user formulas and these kernels both smooth with `exterior_smooth_ratio`. Confirm that the same two sizes of `z` reach it.

**Steps:**

1. Connect `trice`. Force perturbation on a shallow view and compare every pixel with the kernel. Then compare deep views with exact arithmetic.
2. Record the time of a deep frame and of a frame while zooming. Give the maintainer a build and a deep place to try.
3. If the maintainer finds it usable, do `barnsley3`, `mlambda` and `catseye` the same way, each with its differences from the list above.
4. Update the [capability table](../formulas.md#formula-summary), the eligibility paragraph of the [algorithm guide](../algorithms.md#precision-regime-and-periodicity-selection) and the comment on `supports_perturbation`.

**Done when:** each connected formula passes both comparisons, the documents name it, and the maintainer has zoomed into it past `1e-13` without seeing the picture change.

## Formulas that converge

`magnet`, `magnet2`, `newton` and `newton4`. The steps are quotients, which the general engine has. What it lacks is the end of the orbit.

**Grade:** read for the kernels, reasoned for the rest.

- **`newton` and `newton4` never escape.** An orbit ends when the squared distance between two values in a row is at most `CONVERGENCE_EPS_SQ`, `1e-6`. A deep view has no such test, so the typed formula from the table would be one solid color.
- **The magnets end in two ways.** An orbit escapes above a fixed size of 100, whatever the bailout is, or it comes close to 1. Orbits that escape are counted down from the iteration limit, as in XaoS. The typed formula escapes at the bailout and colors every orbit that settles on 1 as inside. The [formula plan](complete/user-formula-compiler.md#perturbation) tested that typed formula at `1e-20` against exact arithmetic.

What a stop test for convergence needs in a deep view (reasoned):

- **The distance between two values in a row.** It is the reference's own distance plus the change of `dz`. The first can be stored with the reference orbit.
- **Skips that end before it.** A jump must not pass the step where an orbit converges, as it must not pass an escape now.
- **The last value.** Coloring by root needs the `z` that the orbit ended on. The deep loop has it.
- **A reference that sits still.** A reference orbit that has converged repeats one value. The [cycle rule](../algorithms.md#cycles-in-deep-views) should cover it. A pixel that goes to another root ends far from the reference, with a difference of ordinary size, which is what happens to any pixel that escapes on its own.

`newton` in parameter mode starts at the pixel with a fixed parameter, so to the deep engine it is a Julia set.

**Steps:**

1. Add the stop test to the general engine for single steps, with skips switched off. Compare `newton` with exact arithmetic at a few depths.
2. Add the fixed escape size and the count from the limit for the magnets. Compare with the kernel on a shallow view.
3. Let skips end before the stop. Compare again.

**Done when:** the four formulas pass the comparisons of the previous section and the maintainer has checked each in the window.

## Formulas with two values

`manowar`, `phoenix`, `octo`, `spider` and `beryl`.

**Grade:** reasoned. Nothing here is tested.

Each step takes two values and gives two. For `manowar`, `phoenix` and `octo` the second is the previous `z`. For `spider` it is a parameter that changes in each step, and for `beryl` a second variable. The steps are polynomials, so the difference rules exist. For `manowar`, with `dp` for the difference of the previous value:

```text
dz' = (2Z + dz)*dz + dp + dc
dp' = dz
```

What the engine would need:

- **Two differences for each pixel,** and the second value of the reference at each step. For the three formulas with a previous `z`, the reference already stores it one step back.
- **Skip tables for two values.** A skip stores a linear rule for a run of steps. With two differences it is a two-by-two block of complex numbers instead of one number, and its size limits need a new derivation. Single steps work without skips, only slower, so skips can come second.
- **Re-centering.** When a pixel's `z` gets smaller than its difference, the engine starts over from the first step of the reference. With two values both differences are taken against that first step. This should still hold, because it only measures the pixel from another point of the same orbit.
- **Stop rules.** `octo` tests the second value against the bailout, and `beryl` tests both.

**The general way** is to let [taylor.rs](../../crates/xaos-core/src/formula_compiler/taylor.rs) accept `p` as a third input. Then user formulas with `p` get deep zoom too, and `manowar`, `phoenix` and `octo` can use the connection from [formulas with one value](#formulas-with-one-value). The kernels differ from the typed formulas in their first step: `manowar` starts with the previous value equal to `z`, where `p` starts at 0. `spider` and `beryl` can't be typed, so they would need hand-written code or stay as they are.

**Steps:**

1. Add `p` to the coefficients for single steps and compare `z^2+p+c` with exact arithmetic.
2. Derive and add skips for two values. Compare again, with the same care for pixels near a boundary as the existing tests take.
3. Connect `manowar`, `phoenix` and `octo`, each with its own start and stop rule.
4. Ask the maintainer whether `spider` and `beryl` are worth hand-written code.

**Done when:** user formulas with `p` report deep zoom and pass the comparisons, and the three built-in formulas match their kernels across the switch.

## Formulas that jump

`barnsley`, `barnsley2`, `symbarn` and the eight geometric formulas.

**Grade:** reasoned. The first step below tests it.

These formulas pick a branch from the sign of a value and then differ by a fixed amount. `barnsley` computes `(z - 1)*c` on one side of the imaginary axis and `(z + 1)*c` on the other, so two points next to each other across the axis are `2c` apart after one step.

In a deep view that matters only for a pixel that takes another branch than the reference:

- **Late in the orbit, no harm.** By the time most pixels meet a branch line, the view has grown to ordinary size and the differences have plenty of digits left. Adding `2c` to them loses nothing that shows. A view that has no edge of the picture in it should come out right with one reference.
- **Early in the orbit, the far side goes flat.** If the view lies across an edge that an early step made, the pixels beyond it have differences of about `1e-20` when `2c` is added. An `f64` keeps 16 digits, so every one of those pixels gets the same difference and then the same orbit. That side of the edge would be one solid color, or all of it wrong in the same way.

Edges are where the eye goes in these pictures, so the second case isn't rare. A fold doesn't have it, because the difference across a fold stays small and `diffabs` computes it exactly.

**What it would take:** notice a pixel that takes another branch than the reference while its difference is still tiny, and give those pixels a reference orbit on their own side. A view can hold several such regions where edges cross. The engine computes one reference for a frame and replaces it when it runs out. It has no way to use several at once.

**The geometric formulas** jump in every step, so each view would need many references. Their pictures also repeat exactly at every scale, so a deep view shows nothing that a shallow one doesn't. No work is planned for them.

**Step:** the texts for `barnsley` and `symbarn` in the [table above](#what-the-general-engine-accepts-today) report deep zoom today. Draw the first one as a Julia set at about `1e-20`, once on the imaginary axis and once well away from it, and compare both with exact arithmetic. Record the counts of wrong pixels here.

- If the view on the axis is wrong, user formulas have a bug today: the engine promises deep zoom for a formula it can't draw there. Put it in the [loose ends](loose-ends.md) with the view. The fix is to refuse such formulas or to detect such pixels.
- If it is right, the reasoning above is wrong somewhere. Find out where before doing anything else in this section.

**Done when:** the result of that step is recorded. Anything more waits for the maintainer's decision.

## Order of work

By what each part gives for its cost, as judged from reading:

1. **The test on the axis** under [formulas that jump](#formulas-that-jump). It is small and may find a bug in what ships now.
2. **`trice`** through the general engine, then the maintainer's look at its speed.
3. **`barnsley3`, `mlambda` and `catseye`.**
4. **Convergence:** `newton`, `newton4`, `magnet` and `magnet2`.
5. **`p` in user formulas,** then `manowar`, `phoenix` and `octo`.
6. **`spider` and `beryl`,** and several references for the Barnsley formulas, only if the maintainer asks.

This plan has no rank in the [priorities](README.md#priorities) yet.

## Decisions for the maintainer

- **General engine or hand-written code for built-in formulas.** The [confidence plan](user-formula-deep-zoom-confidence.md#one-deep-zoom-engine-or-two) measures the two engines on the same views. Its table would answer how much slower the cheap way is. On 2026-12-23 the maintainer decided not to run a built-in formula's code when a user formula equals it. This is the other direction, a built-in formula that runs the general engine, and it doesn't reopen that.
- **How deep these formulas are worth.** The parameter pictures of `trice`, `mlambda` and the magnets hold small copies and new shapes at depth, as `mandel` does. Julia sets and the Newton pictures tend to look alike at every depth, so deep zoom adds less there.
- **Whether `p` in deep user formulas matters** apart from the three built-in formulas it would serve.

## Checks

`./dev check`, `./dev lint` and `./dev docs` after each section. `./dev test --release` and `./dev bench` when code outside tests changed, because the deep loops are shared with the formulas that work today. `./dev web-check` and `./dev web-build` before handing a build to the maintainer. Record results at the end of this file and update the status line.
