# User formula compiler

- **Status:** Completed (native code is deferred, and step 6 of [phase 2](#phase-2-speed) waits for an x86-64 machine. Merged on 2026-12-24 with the four fixes from the [review](#review-before-merging). The [manual checks](#manual-checks-before-merging) were done by 2026-12-26)
- **XaoS references:** `XaoS/src/sffe/*`, the SFFE section of `XaoS/src/engine/formulas.cpp`, `uih_sffeset` in `XaoS/src/ui-hlp/ui_helper.cpp`, and the [User Formulas wiki page](https://github.com/xaos-project/XaoS/wiki/User-Formulas)
- **Dependencies:** [Desktop studio](desktop-gui-and-i18n.md), [formula engine](formula-engine-and-fractal-library.md), [coloring](coloring-modes-and-palette-system.md), [scripting](js-scripting-json-scenes-and-tutorials.md)
- **Follow-up:** [Autodiff perturbation compiler](../autodiff-perturbation-compiler.md) holds the detailed design for phase 3. [Formula file compatibility](../formula-file-compatibility.md) covers Ultra Fractal and Fractint files
- **Target modules:** `crates/xaos-core/src/formula_compiler/`, a new `crates/xaos-jit/`, `crates/xaos-desktop/src/gui/inspector/formula_editor.rs`

## Goal

Let users type a formula such as `z^2+c` and explore it like a built-in one, at close to built-in speed and, where the mathematics allows, at the same depth. It must work on desktop and in the browser, and survive scenes, links, undo, recording and export.

Compatibility with the original XaoS covers the **formula language only**: the same text should give the same fractal. The parser, compiler and integration are new designs and don't follow upstream's code.

The work has three phases, each useful on its own:

1. **Parser and interpreter:** every XaoS formula works everywhere.
2. **Speed:** a faster interpreter everywhere, then native code on desktop if the remaining gain justifies it.
3. **Perturbation:** suitable formulas zoom as deep as the built-in ones.

## Contents

- [The formula language](#the-formula-language)
- [Differences from upstream](#differences-from-upstream)
- [Design](#design)
- [Implementation phases](#implementation-phases)
- [Testing and verification](#testing-and-verification)
- [Results](#results)
- [Merging the branch](#merging-the-branch)
- [Outside this plan](#outside-this-plan)

## The formula language

A user formula has two expressions: the **formula**, which computes the next `z`, and the **initial value**, which computes the first one. All values are complex numbers. Input is case-insensitive.

| Element | Behavior |
| --- | --- |
| Variables | `z` is the current value, `c` the plane point or Julia seed, `p` the previous `z` (first `0`), and `n` the iteration number, which is 1, 1, 2, 3 and so on |
| Constants | `i`, `e`, `pi`, `pi_2` (half of pi), `pi2` (twice pi), `rnd` |
| Numbers | Decimals with an optional exponent, and constant pairs such as `{3,2}` or `[3;2]` |
| Operators | `+ - * / ^`. Every operator groups from the left, so `2^3^2` is 64 |
| Implied multiplication | Allowed between a value or `)` and a following value, function or `(`. It ranks with `*`, so `1/2z` is `(1/2)*z` |
| Signed numbers | A sign at the start, or after `(`, `*`, `/` or `^`, belongs to the number, so `-2^2` is 4 |
| Argument separators | `,` or `;` |
| Powers and roots | `pow`, `powd`, `powi`, `powdc`, `sqr`, `sqrt`, `inv`, and `rtni(z;n;k)` for the k-th n-th root |
| Logarithms | `exp`, `log`, `log2`, `log10`, and `logn` and `logcn` with the base first |
| Trigonometry | `sin`, `cos`, `tan`, `cot`, `sinh`, `cosh`, `tanh`, `coth`, `asin`, `acos`, `atan`, `acot` |
| Parts | `re`, `im`, `abs` for the modulus, `rabs` for the absolute value of the real part |
| Random | `rand(x)` |

Other rules:

- **Defaults:** The formula is `(abs(re(z))+i*abs(im(z)))^2+c` and the initial value is `0`. The view is 5 by 5 around the origin, and the squared bailout is 4.
- **Empty initial value:** The orbit starts where a built-in formula with `start_zero = false` starts: at `c` plus `z0_offset`, or at the pixel in Julia mode. Most upstream examples use this. An initial value of `z` means the same, because upstream rejects `z` there and falls back.
- **Powers of zero:** `0^0` is 1, and any other power of zero is 0.
- **Errors:** An invalid formula reports the problem and its position, and the last valid formula stays on screen.

## Differences from upstream

Valid XaoS formulas keep their meaning, including how operators group, except where upstream's own behavior is broken. The [formula reference](../../formulas.md) must list these differences when they ship.

| Upstream behavior | This implementation |
| --- | --- |
| `n` is 1, 1, 2, 3 and so on, but with an initial value the first step sees what the previous pixel left behind | The same sequence, always starting at 1. The tutorial's zoom targets depend on the repeated 1 |
| `p` holds the wrong value on the second iteration when an initial value is set, and the first escape test ignores the initial value | Both use the actual orbit |
| A constant initial value makes every Julia image a single color | Julia mode starts at the pixel and ignores the initial value |
| `sqr(z)` computes `z^z`, and `inv` cannot be called because its name contains a typo | Both work as named |
| `rtni` always returns -1 and overwrites `z`, so the `heart` example renders by accident | Returns the root, so `heart` differs in detail |
| Malformed input such as `sin()`, `z+` and `(z,c)` crashes | Reported as errors |
| `atan2`, `ceil` and `floor` return a constant, and `rad`, `deg`, `sign` and `trunc` have no implementation | Rejected as unsupported. None is documented on the wiki |
| `-z` and `2^-z` are errors | Accepted. A minus before anything except a number applies after `^`, so `-z^2` is `-(z^2)` |
| `z**2` silently means `z*2` | Rejected, with a hint to use `^` |
| `rand` and `rnd` change on every run | Computed from the starting point, iteration and source text, so four-lane rendering, exports and script seeking stay repeatable |
| Integer powers use logarithms | Small integer powers multiply, which is faster and more accurate. A few boundary pixels may differ |
| Smooth coloring is unavailable | Available. Uses the existing `exterior_smooth_ratio`, which needs no known degree |

## Design

```mermaid
flowchart LR
    Text["Formula text"] --> Parser["Lexer and Pratt parser"]
    Parser --> Check["Name and argument checks"]
    Check --> IR["FormulaIr"]
    IR --> Opt["Optimizer"]
    Opt --> VM["Four-lane interpreter"]
    Opt --> JIT["Native code"]
    Opt --> Pert["Perturbation"]
```

Everything up to the interpreter lives in `xaos-core`, uses only `std` and contains no `unsafe` code.

### Parser

- **`lexer.rs`:** Splits text into tokens. Each token keeps its position in the source.
- **`parser.rs`:** A Pratt parser, which handles operator ranking from one table of binding strengths. It produces a typed syntax tree. A hand-written parser of this size needs no dependency and gives the best control over error messages.
- **`lower.rs`:** Resolves names, checks argument counts and builds `FormulaIr`, separately from parsing. An unknown name suggests the closest known one.
- **Errors:** A structured value with a kind and a source range, which the interface translates and underlines. Parsing never panics.

Limits on source length, nesting and operation count protect against hostile scenes and links. Record the chosen limits in the [architecture guide](../../architecture.md#limits-and-cargo-features).

### Intermediate representation

`FormulaIr` is the contract between all three phases, so design it for the last one now:

- **Form:** A flat list in static single assignment form, where each operation defines one value and refers only to earlier ones. Operations have no side effects.
- **Types:** Each value is known to be real or complex. Real values skip the unused half of the arithmetic, which matters for formulas built from `re`, `im` and `abs`.
- **Level:** Keep operations mathematical, such as "integer power" and "sine". The perturbation phase needs to recognize them, so expand them into arithmetic only when generating code.
- **Properties:** Record whether the formula uses `n`, `p` or `rand`, and whether it is holomorphic.

The optimizer folds constants, removes unused values, shares repeated subexpressions and recognizes integer powers. It must not reorder floating-point arithmetic, so that the interpreter and native code give identical results.

Just before execution, `expand_powers` turns integer powers into multiplications and `fuse` merges pairs such as a square and an addition. Fusing only saves interpreter overhead, so native code should skip it.

### Interpreter

`vm.rs` runs the list on one point, four or eight, with registers in a fixed array on the stack and no allocation during evaluation. It has two lasting roles after native code exists: it runs the browser build, and it is the reference that native code is tested against.

`math.rs` holds the complex functions. Write them from their definitions. Upstream's `gsl_complex_math.c` is GPL version 3 or later and this project is version 2 or later, so don't translate that file.

### Remaining interpreter work

Four more changes are worth trying before any code generator. They are steps 4–7 of [phase 2](#phase-2-speed), and the [measurements](#results) behind them are in the results. Each must leave every sample unchanged. Keep a change only if a measurement shows a gain, and record the numbers either way.

#### Where frame time goes (step 4)

Zooming `z^2+c` runs about 2,000 million steps per second on all threads of an Apple M3. One thread alone reached about 800 in the eight-lane prototype. So much of a frame goes to something other than the interpreter's loop. A faster loop or native code won't touch that part, so find it first.

- **Measure:** Take a sampling profile of `user_formula_frame_speed`, separately for full redraws and for zooming. Build with `CARGO_PROFILE_RELEASE_DEBUG=true` to get function names. On macOS, `sample` comes with the system. Lengthen the test's loops locally so the profiler has several seconds to work with. Also time the test with one thread and with all threads.
- **Report:** The share of time in the interpreter's loop (`Program::iterate_with` and `Machine::run`), in starting orbits (`Machine::new`, the setup code, the initial value and the plane transform), in the rest of the zoom engine, and in threads that wait. Profile the built-in `mandel` the same way as a baseline.
- **Act:** Fix what is small and belongs to user formulas. Report anything in the zoom engine that also slows built-in formulas, and let the maintainer decide where it goes.

#### The path of `z` between steps (step 5)

After each step, `iterate_with` copies the result into the register for `z` and the old `z` into the register for `p`, and `set_step` rewrites the register for `n`. A formula such as `z^2+c` is a single operation, so these copies are a large part of the chain from one step to the next. This is a guess from reading the code, not a measurement.

- **Result straight into `z`:** When the formula doesn't read `p` and its result is the last operation of the body, let that operation write to `REG_Z`. Operands are read before the result is written, so the operation may read `z` itself. Keep the copies for every other formula, including those whose result is an input or a value computed once per orbit.
- **`n` only when read:** Write `REG_N` only when the formula reads `n`. `rand` needs `Machine::step` but not the register.
- **Check:** `Program::evaluate` reads the result register too, so check single steps, the initial value and the auxiliary versions. The existing tests for lanes, fused operations and whole rows already require identical bits. Compare `formula_speed` and `user_formula_frame_speed` before and after.

#### Wider vectors on x86-64 (step 6)

Moved to the plan for [speed on x86-64](../x86-64-performance.md) on 2026-12-28. This was the original design:

Native builds target the baseline x86-64 processor, whose vectors hold two `f64` values. Most desktops have AVX2, which holds four. Rust can compile the same loop a second time for AVX2 and choose at run time, with no code generator.

- **Preview first:** On the maintainer's Intel or AMD machine, run `function_speed`, `formula_speed` and `user_formula_frame_speed` as usual and again with `RUSTFLAGS="-C target-feature=+avx2"`. Drop this step if the second run isn't clearly faster.
- **Build:** Wrap `iterate_with` in a function marked `#[target_feature(enable = "avx2")]`, and call it when `is_x86_feature_detected!("avx2")` says the processor has it. Don't enable `fma`. Rust never merges a multiplication and an addition on its own, so both versions give identical bits.
- **Unsafe code:** Calling such a function takes one `unsafe` block. The [unsafe code rule](../../development.md#unsafe-code-and-threads) doesn't allow one here, so get the maintainer's agreement and update the rule.
- **Check:** A test on x86-64 runs both versions on random formulas and requires identical bits. CI can run it. Only the maintainer's machine can measure the speed.
- **Later:** The built-in kernels could use the same method. That is outside this plan.

#### Mirror symmetry (step 7)

Many formulas give an image that mirrors across the real axis, and the engine then computes only one half of what is in view. Built-in formulas declare this in `SymmetrySpec::for_spec`, which returns no symmetry for user formulas. Derive it from `FormulaIr` instead.

The image mirrors when conjugating `z`, `c` and `p` conjugates the result. Call such a value *mirrored*, and decide it for each value in order:

| Value | Mirrored when |
| --- | --- |
| `z`, `c`, `p`, `n` | Always |
| Constant | Its imaginary part is zero |
| `+`, `-`, `*`, `/`, negation, integer powers, fused operations except $a + ib$ | Every operand is |
| `re`, `abs`, `rabs` | The operand is |
| `exp`, `sin`, `cos`, `tan`, `cot`, `sinh`, `cosh`, `tanh`, `coth` | The operand is |
| `im` | Never in the first version. Its sign flips, which needs a second class of values |
| Logarithms, roots, other powers, inverse functions | Never in the first version. They have branch cuts, where the sign of a zero decides the result, and the interpreter clears that sign on real values |
| `rand` | Never |

- **Conditions:** The formula and the initial value must both be mirrored. The plane, `z0_offset` and Julia seed must meet the conditions that the built-in rule sets for `mandel`. The user formula `z^2+c` must get the same symmetry across the real axis as `mandel` in every mode and plane.
- **Where:** Decide it once in `UserFormula::compile` and read it in `SymmetrySpec::for_spec`.
- **Check:** For random formulas that qualify, the orbits from a point and from its conjugate must have the same length and conjugate final values. Compare numbers and not bits, because zeros can differ in sign. Include every allowed function, since this relies on the system library being exactly odd or even. Test a frame across the real axis the way the existing symmetry tests do for built-in formulas. `z^2+c+i`, the default Burning Ship formula, `im(z)^2+c` and `log(z)+c` must be refused.
- **Measure:** A full redraw of `z^2+c` in the default view, which contains the real axis. The zoom targets in `user_formula_frame_speed` are off the axis, so zooming there should not change.
- **Docs:** Update the [rendering table](#rendering), the [formula reference](../../formulas.md#user-formulas) and the test that expects no symmetry.
- **Later:** `im`, and symmetry across the imaginary axis and around the origin, as `mandel3` has.

### Native code

**Deferred on 2026-12-23:** the maintainer finds the interpreter fast enough. This design stays for when that changes.

Two code generators are candidates, and a [bakeoff](#code-generator-bakeoff) decides between them. These rules hold for either:

- **Placement:** A separate `xaos-jit` crate, behind a default desktop feature, holds the dependency and its `unsafe` code. `xaos-core` defines a small safe trait for a compiled kernel and never refers to the generator. Update the [unsafe code rule](../../development.md#unsafe-code-and-threads) when the crate is added.
- **Unit of compilation:** The complete escape loop for four points, not one operation or one iteration. The call through the trait is then a negligible cost.
- **Functions:** Call the same Rust functions as the interpreter for sine, logarithm and so on. Formulas dominated by them will gain less.
- **Start-up:** Render with the interpreter at once, compile in the background, and switch between frames. Identical results make the switch invisible and keep cached samples valid.
- **Lifetime:** The compiled kernel owns its executable memory and frees it when the last renderer drops it. Keep a small cache of recent formulas for undo.
- **Fallback:** If compilation fails, or the system forbids generated code or lacks a needed processor feature, keep using the interpreter and log the reason.

LLVM optimizes best, but is a very large dependency that slows builds and complicates packaging. WebAssembly through Wasmtime uses Cranelift underneath and adds a layer. Neither takes part.

The browser cannot run generated machine code. It could load a generated WebAssembly module instead. Consider that only if measurements after the browser speed work call for it.

### Code generator bakeoff

| | [Cranelift](https://cranelift.dev/) | [dynasm-rs](https://github.com/CensoredUsername/dynasm-rs) |
| --- | --- | --- |
| What it is | A compiler back end | An assembler. We choose instructions and registers |
| Code to maintain | One generator for all processors | One for x86-64 and one for ARM64, plus register allocation and calling conventions, including Windows |
| Vector width | At most 128 bits on both processors, so two lanes per register | 256 bits with AVX2 on x86-64, so four lanes. 128 bits on ARM64 |
| Maturity | Used by Wasmtime, but its JIT crate calls itself extremely experimental | Used by Wasmer and by [Fidget](https://crates.io/crates/fidget-jit), which compiles mathematical expressions |
| License | Apache 2.0 with LLVM exception | MPL 2.0 |

These facts were checked on 2026-12-23 against `cranelift-jit` 0.139.1 and `dynasmrt` 5.1.0. The built-in kernels are compiled for the baseline x86-64 processor, which also has 128-bit vectors, so Cranelift can match them without AVX2.

**Expected gain:** With 128-bit vectors, native code can at best match the built-in kernels. On an Apple M3 the eight-lane prototype of the interpreter was already within about 1.4 times of the built-in kernel on `z^2+c`, 1.1 times on `z^3+c` and 2.4 times on Burning Ship. Formulas dominated by functions gain nothing, and whole frames gain less than the loop does. [Step 8](#phase-2-speed) weighs this against the cost.

**Order:** Build the Cranelift entry first. Build the dynasm-rs entry only if Cranelift falls short: it stays clearly slower than the built-in kernel on `z^2+c`, it fails in a signed app on Apple Silicon, or the maintainer finds its build time or size unacceptable. dynasm-rs can only be faster where it uses wider vectors, which means x86-64 with AVX2, and [step 6](#wider-vectors-on-x86-64-step-6) gives the interpreter those without a generator. On ARM64 both use 128 bits, so dynasm-rs can at best tie there with more code.

**Entries:** Each entry is a small generator that reads the same `FormulaIr` and implements the same trait. It supports constants, `+`, `-`, `*`, integer powers, `re`, `im`, `abs` of a real value, and a call to one external function. It must match the interpreter bit for bit before it is timed. Build it outside the workspace, and delete the loser if there are two.

**Formulas:**

| Formula | Tests |
| --- | --- |
| `z^2+c` | The shortest loop, compared with the built-in kernel |
| `(abs(re(z))+i*abs(im(z)))^2+c` | Real and complex values together |
| `(z^5)+((0.8+0.4i)*(z^4))+z` | Shared subexpressions |
| A generated polynomial with more live values than registers | Register allocation and spilling |
| `sin(z)+c` | The cost of external calls |

**Measurements:** Speed on one thread, time from `FormulaIr` to runnable code, added binary size and clean build time, lines of code and of `unsafe` code, and any trouble on each system. Time ARM64 on the maintainer's Mac. Time x86-64 on the maintainer's Intel or AMD machine, because shared CI machines are noisy. `xaos-rs` has never run there, so build it and run its speed test first. CI can still check that results are correct on Linux and Windows. Also check that generated code runs on Apple Silicon in a signed app.

**Decision:** If both are built, Cranelift wins unless dynasm-rs is at least 1.5 times faster on the first three formulas on x86-64 or ARM64, because dynasm-rs means maintaining two generators. The code for [perturbation](#perturbation) will be longer than an escape loop, which adds to that cost. The maintainer makes the final choice, and the results are recorded here.

### Perturbation

The [autodiff plan](../autodiff-perturbation-compiler.md) describes how to derive the deep-zoom version of a formula automatically: a high-precision reference orbit, a difference formula that avoids cancellation, and derivatives for skipping iterations. Phase 3 here is that plan's phases 1–3.

Not every formula qualifies. The analyzer sorts them by what they use:

| Formula uses | Deep zoom |
| --- | --- |
| `+`, `-`, `*`, positive integer powers, division by a constant | First step. Covers `z^2+c`, `z^3-z+c` and `c*z*(1-z)` |
| Also `re`, `im`, `rabs`, `abs` of a real value | Third step. Covers Burning Ship and `diamond_eye` |
| Other division, `exp`, `sin`, `cos`, `sinh`, `cosh` | Last step. `BigFixed` needs these functions first, and the coefficients below never end, so large differences need a direct calculation |
| `p` | Not planned. Possible, but the difference formula must carry the extra state |
| `n` | Never with this method. Re-centering moves a pixel to an earlier step of the reference orbit, where `n` differs |
| Logarithms, non-integer powers, `sqrt`, inverse functions, `abs` of a complex value | Not planned. Branch cuts and missing high-precision functions make these costly |
| `rand` | Never |

Formulas that don't qualify stop at `f64` depth, as Newton does today, and the editor says so.

**Coefficients, not rules per operation (tested 2026-12-23).** The first design gave every operation its own difference rule. That fails near a critical point away from zero, where the slope is almost zero: in `c*z*(1-z)` the slope is $c(1-2z)$, and a $z$ near 0.5 rounded to `f64` leaves few correct digits. Built-in formulas escape this because their critical point is 0. Instead, expand the formula around each reference value:

$$\delta' = \sum_{j+k>0} a_{jk}\,\delta z^j\,\delta c^k$$

Compute every $a_{jk}$ in `BigFixed` along with the reference orbit, and round it only then. The pixel loop evaluates a short polynomial, and the coefficients also give the skip tables what they need.

A prototype compared both methods with exact arithmetic on grids of 144 pixels around tiny copies of the set. Pixels whose count changes when they move by $10^{-12}$ of a pixel were left out:

| Formula, start | Period | Span | Wrong with rules | Wrong with coefficients |
| --- | --- | --- | --- | --- |
| `z^3+z^2+c`, 0 | 106 | 3e-24 | 0 | 0 |
| `(z-1)^2+c`, 1 | 135 | 2e-25 | 32 | 0 |
| `z*z-2*z+c`, 1 | 135 | 2e-25 | 49 | 0 |
| `c*z*(1-z)`, 0.5 | 170 | 2e-25 | 24 | 0 |
| `c*z*(1-z)`, 0.5 | 1,060 | 3e-59 | 119 | 0 |

Other findings:

- **Starting value:** Starts that aren't a critical point, such as 0.2, 0.3 and `c`, had no wrong pixels in detailed views down to 1e-40. Those tests used the rules. Re-centering uses the exact difference between each reference value and the first one, as Julia mode does now.
- **Not tested:** folds whose axis isn't at zero, such as `abs(re(z)-1)`, may have the same problem. They do, see the step 3 prototype in the [results](#results). Views deeper than 3e-59, skips and Julia mode weren't tested either.
- **Constants:** The reference orbit uses the `f64` value of each constant, so the picture doesn't shift where deep zoom begins.
- **Range:** `BigFixed` has one 64-bit integer limb. Check the size of every intermediate value, not only of `z`, and continue in `f64` before it overflows.
- **Bailout:** Built-in perturbation raises squared bailouts below 4 to 4. User formulas must keep the chosen value.

### Identity and state

`FormulaId` names a built-in formula in 31 files, and the kernels match on it exhaustively. Leave it alone and wrap it where the active formula is stored:

```rust
pub enum Formula {
    BuiltIn(FormulaId),
    User(Arc<UserFormula>),
}
```

Kernels, symmetry rules and perturbation code keep working with `FormulaId`, and the compiler finds every place that must decide what to do with a user formula. `Formula` provides the metadata, so [formula files](../formula-file-compatibility.md) can later supply their own title and default view. Two user formulas are equal when their source text is equal.

`SessionState`, `FractalSpec` and `RenderRequest` hold a `Formula`. The [session state table](../../development.md#session-state-reaches-several-places) lists every place that must handle it:

- **Scenes and PNGs:** `formula.id` is `user`, with `formula.expression` and `formula.initial` beside it. The text is always embedded.
- **Links and bookmarks:** `formula=user` with two percent-encoded parameters.
- **Undo:** Each applied formula is one step.
- **Rendering:** A change of either expression is a full reset, through `requires_full_reset_from`.
- **Recording and scripts:** in the [scene format](javascript-scene-format.md), `formula` is either a name or `{ expression, initial }`. `selectFormula` takes the same value and also sets the formula's own view and bailout. This replaced `setUserFormula` when the branch took in `main` on 2026-12-24.

### Rendering

Add a `User` variant to `FormulaEvaluator`, borrowing either the interpreter program or the native kernel. `ZoomEngine` and the export renderer both build evaluators through `FormulaEvaluator::from_spec`.

| Capability | User formulas |
| --- | --- |
| Scalar, four-lane and eight-lane evaluation | All, with identical results |
| Orbit coloring modes | Yes, through the auxiliary versions |
| Planes, rotation, `z0_offset`, Julia mode and Explorer, orbit inspector | Yes. `z0_offset` applies only with an empty initial value |
| Solid guessing | Same rules as other untraced formulas |
| Symmetry | Across the real axis, for [formulas that qualify](#mirror-symmetry-step-7) |
| Boundary tracing | No. Tracing can fill over small islands |
| Periodicity checks | Only for formulas that don't use `n`, `p` or `rand`, since those can revisit a `z` without repeating. They wait for `z` to repeat exactly, so they never change the image and also work in Julia mode |
| Distance estimation and deep zoom | From phase 3, for formulas that qualify |

The four-lane escape test must treat `NaN` as escaped, because user formulas produce it easily.

## Implementation phases

### Phase 1: parser and interpreter

1. **Language:** Build the parser, checks, `FormulaIr`, optimizer, interpreter and math functions as a standalone module.
2. **Engine and state:** Add `Formula`, the evaluator variant and the state described above, including export, thumbnails, Julia preview and orbit trace.
3. **Studio and scripting:** Add the editor to the `Fractal` tab with two text fields, apply on Enter, and an underlined error. Add a gallery entry and command, implement and record `setUserFormula`, and update the [type declarations](../../../types/xaos.d.ts). Translate the new messages in all 29 locales. Upstream has finished translations of the parser errors in about 10 languages to start from.
4. **XaoS content:** Teach `tools/convert_xaos_assets.py` (since replaced by the [importer](../../../crates/xaos-core/src/xaos_files/import.rs)) about `usrform`, `usrformInit` and `(formula 'user)`, and regenerate the assets. Update the user guide, formula reference and architecture guide.

**Done when** the 14 upstream examples that use custom formulas load and render, the bundled `new40` tutorial shows its formula, `setUserFormula` works, and the maintainer has tried the editor on desktop and in the browser. [Browser work](../browser-platform.md#remaining-work) can start from here.

### Phase 2: speed

Improve the interpreter first. That also helps the browser, where native code can't run, and may leave too little gain to justify a code generator.

1. **Fused operations:** Merge common pairs of operations, with bit-identical results.
2. **Eight points at a time:** Spread the interpreter's overhead over more points. The built-in kernels stay at four. Also keep four for formulas dominated by functions, which got slower with eight in a prototype. Measure zooming as well as full redraws, on ARM64, x86-64 and in the browser.
3. **Vector math functions:** Write four-lane `sin`, `cos`, `exp`, `log` and `atan2` instead of calling the system library for each point. Formulas that use them are the slowest, and neither the first two steps nor native code speeds up the functions themselves. Set an accuracy target first, and test it over the whole range, including at zeros, infinities and `NaN`.
4. **Profile whole frames:** Find [where frame time goes](#where-frame-time-goes-step-4) outside the interpreter's loop, and fix what is small.
5. **Shorter path for `z`:** Write the result [straight into `z`](#the-path-of-z-between-steps-step-5), and skip `p` and `n` when the formula doesn't read them.
6. **AVX2 on x86-64:** Compile the loop a second time for [wider vectors](#wider-vectors-on-x86-64-step-6) and choose at run time. This waits for a preview on the maintainer's Intel or AMD machine and for agreement on one `unsafe` block.
7. **Mirror symmetry:** Derive [symmetry across the real axis](#mirror-symmetry-step-7) from the formula.
8. **Decision:** Made on 2026-12-23. The maintainer finds the interpreter fast enough, so the next two steps are deferred until there is a need for them.
9. **Bakeoff:** Build the Cranelift entry of the [comparison](#code-generator-bakeoff), and the dynasm-rs entry only if Cranelift falls short.
10. **Native code:** Extend the winner to all of `FormulaIr`, including the auxiliary versions. Add background compilation, switching, caching and fallback.

Steps 1–5, 7 and 8 are done. Step 6 can't be measured on the Mac, and doesn't hold up phase 3.

For step 6, `xaos-rs` has never run on the Intel or AMD machine. Run `./dev doctor` and `./dev check` there first, then each speed test:

```
./dev test --release function_speed -- --ignored --nocapture
./dev test --release formula_speed -- --ignored --nocapture
./dev test --release user_formula_frame_speed -- --ignored --nocapture
```

**Done when** steps 1–7 are finished or rejected with measurements, and native code is either deferred or matches the interpreter exactly on the test set.

### Phase 3: perturbation

1. **Polynomials:** Compute the reference orbit and [coefficients](#perturbation) in `BigFixed`. Add the pixel loop with re-centering, auxiliary coloring, cooperative rendering, export and a message for formulas that don't qualify. Compare with exact arithmetic for the formulas in the table above.
2. **Speed and depth:** Build skip tables from the coefficients, which must also cover formulas where $c$ isn't simply added. Rescale below `1e-130`, and add distance estimation.
3. **Folds:** Test shifted fold axes in a prototype first, then add `re`, `im` and absolute values with two-by-two skip tables.
4. **More functions:** Extend `BigFixed` to division and the functions in the last step of the table.

All four steps are done, see [results](#results). Neither needs rescaling to reach `1e-250`. An initial value with a fold or a denominator that varies, and `abs` of a complex value have no deep zoom.

**Done when** the user formulas for `z^2+c` and Burning Ship match the built-in versions at `1e-180`, and unsuitable formulas are refused rather than drawn wrongly. Native code for the difference formulas is [autodiff phase 4](../autodiff-perturbation-compiler.md#phased-implementation-roadmap).

## Testing and verification

- **Reference values:** Build a small harness from upstream's `sffe` sources outside this repository. Evaluate many expressions at many points and commit the resulting table as test data, leaving out the [known differences](#differences-from-upstream).
- **Language rules:** Test grouping, implied multiplication, signed numbers, separators, both bracket styles and error positions.
- **Built-in parity:** `z^2+c` with an empty initial value must match `mandel` iteration counts. Do the same for `mandel3` and Burning Ship. Allow only documented rounding differences.
- **Lane parity:** Scalar, four-lane and auxiliary versions must agree for every function, including at poles, zero, infinity and `NaN`.
- **Interpreter and native code:** Generate random valid formulas and require bit-identical results from both.
- **State:** Add user formulas to the random round-trip tests for scenes and links. Older scenes must still load.
- **Hostile input:** Random text must never panic. Oversized or deeply nested input must fail quickly.
- **Speed steps:** Steps 4–7 of phase 2 list their own checks under [remaining interpreter work](#remaining-interpreter-work).
- **Speed:** Compare `z^2+c` with the built-in kernel. First guesses to test are within 6 times for the interpreter and within 1.5 times for native code.
- **Deep zoom:** Compare against direct `BigFixed` evaluation, as the [autodiff plan](../autodiff-perturbation-compiler.md#testing-and-verification) describes.
- **By hand:** Type, break and fix a formula. Confirm that shortcuts don't fire in the text fields. Zoom, switch to Julia mode, undo, export, reload, and play the `new40` tutorial.

## Results

**Phase 1, step 1 (2026-12-23):** The parser, `FormulaIr`, optimizer, interpreter and math functions exist in `formula_compiler`.

- **Reference values:** About 590 expressions agree with the original parser at four points each, within a relative error of 1e-9. They include the formulas of all upstream examples except `heart`, whose `rtni` is broken there.
- **Built-in parity:** For four multibrots and Burning Ship, at most 6 of 6,400 points differ from the built-in iteration counts.
- **Lanes:** 1,500 random formulas give bit-identical orbits with one lane and with four, including at zeros, infinities and `NaN`.
- **Hostile input:** 50,000 random texts compile or fail with a valid position, and none panics.

Interpreter speed on one thread of an Apple M3, with four lanes. Run `formula_speed` in the module's tests to repeat it:

| Formula | Million steps per second | Compared with the built-in kernel |
| --- | --- | --- |
| `z^2+c` | 335 | 3.3 times slower |
| `z^3+c` | 235 | 2.8 times slower |
| `(abs(re(z))+i*abs(im(z)))^2+c` | 156 | 7.0 times slower |
| `(z^5)+((0.8+0.4i)*(z^4))+z+c` | 102 | |
| `sin(z)+c` | 82 | |
| `cosh(z^3+c)sinh(z^1.2)+c` | 16 | |

Burning Ship misses the first guess of 6 times. Native code should close most of that gap, so the interpreter was not tuned further.

**Phase 1, steps 2 and 3 (2026-12-23):** User formulas work in the engine, export, scenes, links, undo, recordings, scripts, the Julia Explorer and the orbit inspector. The `Fractal` tab has a gallery entry and an editor, and all 29 locales have the new messages.

- **Automated:** Tests cover lanes and auxiliary versions, cycle detection, the engine against direct evaluation, an exported scene file against the engine, round trips through scenes and links, undo, recording, scripting, and typing in the editor.
- **By hand:** The maintainer tried the feature in the app and spot-checked several of the [suggested formulas](../../user-guide.md#formulas-to-try), which look right. The translations have not been reviewed by native speakers.

**Phase 1, step 4 (2026-12-23):** The converter handles user formulas. All 173 upstream examples are now bundled, including the 14 that use custom formulas, and the `new40` tutorial now zooms into its own formula, which the converter used to skip.

- **Automated:** A generated test checks that the 14 examples compile and are not blank. They also render without errors through `render-image`, and none looks blank or broken.
- **`n`:** The tutorial's zoom was black when `n` counted 1, 2, 3. Upstream's source shows that the first two steps both see 1, and with that sequence the zoom follows detail down to a span of about 1e-9. The recording's last keyframes, near 1.2e-10, are a solid olive color in the app and in XaoS 4.3.8. Earlier black renders used a squared bailout of 256 instead of 4, see [loose end 11](../loose-ends.md#11-the-new40-tutorials-zoom-keeps-resetting). An earlier version of this plan wrongly blamed loop unrolling, which upstream doesn't use for user formulas.
- **Not compared:** The examples and the tutorial have not been compared side by side with images from upstream XaoS.
- **By hand:** The maintainer checked the converted examples, which look right. In the tutorial the zoom keeps resetting, which may not be related to user formulas. It is [loose end 11](../loose-ends.md#11-the-new40-tutorials-zoom-keeps-resetting).

**Phase 2, step 1 (2026-12-23):** `fuse` merges $a^2 + b$, $ab + c$ and $a + ib$ with real $b$. The absolute value of a real part is also one operation now. A test compares fused and separate operations on 4,000 random formulas and ten chosen ones, at ordinary and extreme values. All results have identical bits.

Speed from the same test as in phase 1, on one thread of an Apple M3:

| Formula | Before | After | Compared with the built-in kernel |
| --- | --- | --- | --- |
| `z^2+c` | 339 | 484 | 2.3 times slower |
| `z^3+c` | 238 | 296 | 2.0–2.2 times slower |
| `(abs(re(z))+i*abs(im(z)))^2+c` | 158 | 221 | 4.8 times slower |
| `(z^5)+((0.8+0.4i)*(z^4))+z+c` | 102 | 98–105 | |
| `sin(z)+c` | 84 | 84 | |
| `cosh(z^3+c)sinh(z^1.2)+c` | 16 | 16 | |

A prototype that also computed eight points at a time reached about 800, 570 and 440 on the first three formulas. Sixteen points were slower than eight.

**Phase 2, step 2 (2026-12-23):** Formulas made only of arithmetic run eight points at a time in full redraws, zooming, auxiliary coloring and export. Formulas with functions, general powers, roots or `rand` stay at four, and so do the Julia Explorer and all built-in formulas. A test compares whole rows with single points for several formulas, two planes, with and without rotation, and at row lengths that aren't multiples of eight. All samples have identical bits.

Frame times at 800×600 with 500 iterations and cycle detection, on all threads of an Apple M3. Run `user_formula_frame_speed` to repeat them:

| Formula | Full redraw before | Full redraw after | Zoom frame before | Zoom frame after |
| --- | --- | --- | --- | --- |
| `z^2+c` | 4.2 ms | 3.9 ms | 1.7–2.1 ms | 1.5 ms |
| `z^3+c` | 5.2 ms | 4.5 ms | 1.8 ms | 1.5 ms |
| `(abs(re(z))+i*abs(im(z)))^2+c` | 9.0 ms | 6.8 ms | 2.4 ms | 1.9 ms |
| `(z^5)+((0.8+0.4i)*(z^4))+z+c` | 2.8 ms | 2.5 ms | 1.0 ms | 0.9 ms |
| `sin(z)+c` | 5.1 ms | 5.2 ms | 1.3 ms | 1.3 ms |

The gain is smaller than in the prototype, which measured only the interpreter, mostly on long orbits. Testing all lanes at once for repeated values didn't help. Zooming with a built-in formula takes the same time as before. Not yet measured on x86-64 or in the browser.

**Phase 2, step 3 (2026-12-23):** The browser build uses its own vectorized functions, in `real.rs`. Native builds keep the system library, because the new functions made whole frames slower on an Apple M3.

- **Functions:** `exp`, `log`, `sqrt`, powers, and all trigonometric and hyperbolic functions, but not their inverses or `rtni`. They use only basic arithmetic. Extreme values fall back to the library.
- **Accuracy:** The real functions stay within 2 units in the last place of the system library in tests. The complex functions agree within a relative error of 1e-13, and powers within 1e-12, at all combinations of about 100 ordinary and extreme parts. Every platform runs these tests. Images can differ from desktop in single pixels.

Interpreter speed as WebAssembly with SIMD, in Safari's engine on an Apple M3, in million steps per second:

| Formula | Library | New functions |
| --- | --- | --- |
| `c*z*log(z)` | 17 | 69 |
| `tan(z)*c` | 30 | 69 |
| `exp(z)+c` | 38 | 84 |
| `cosh(z^3+c)sinh(z^1.2)+c` | 4.9 | 10.8 |
| `sin(z)+c` | 31 | 47 |
| `z^2+c` | 571 | 545 |
| `(abs(re(z))+i*abs(im(z)))^2+c` | 213 | 198 |

On the M3 itself, single functions took between 0.6 and 1.1 times as long as Apple's library, but a frame of `sin(z)+c` took 5.8 ms instead of 5.2 ms. One likely reason is that points that have already escaped still cost full work in vector code. The system libraries on Windows and Linux may be slower, so run `function_speed` on the Intel or AMD machine before settling this for x86-64.

**Phase 2, what is left to gain (2026-12-23):** Measured on an Apple M3 to choose steps 4–7.

Lanes run in lockstep, so a point that has escaped is still computed until its whole group finishes. Temporary counters in `iterate_with` compared the steps that ran with the steps each point needed, during `user_formula_frame_speed`:

| Formula | Needed steps, full redraw | Needed steps, zooming |
| --- | --- | --- |
| `z^2+c` | 77% | 92% |
| `z^3+c` | 68% | 87% |
| `(abs(re(z))+i*abs(im(z)))^2+c` | 82% | 90% |
| `(z^5)+((0.8+0.4i)*(z^4))+z+c` | 60% | 77% |
| `sin(z)+c`, with four lanes | 91% | 95% |

- **Refilling lanes:** Giving an escaped lane the next point would recover the rest. The table limits that gain to 5–30% when zooming and 10–65% on full redraws, before the cost of doing it, and it needs a streaming interface through the zoom engine. Rejected for now.
- **Frame throughput:** Zooming `z^2+c` ran 269 million steps in 90 frames, about 130 for each evaluated point. At 1.5 ms a frame that is about 2,000 million steps per second on all threads. A full redraw ran 8.4 million steps, in 3.9 ms. One thread reached about 800 million per second in the eight-lane prototype, on orbits of up to 1,000 steps. The frame times are from the step 2 table, because the counters slowed the run. Where the rest of the time goes has not been profiled. That is step 4.
- **Distance to the built-in kernels:** By the step 1 table, the built-in kernels run about 1,110, 620 and 1,060 million steps per second on `z^2+c`, `z^3+c` and Burning Ship. The eight-lane prototype reached about 800, 570 and 440.
- **Not pursued:** Another way of dispatching operations, because that cost is already spread over eight points. Sixteen lanes, which were slower. Fused multiply-add, which changes results.

**Phase 2, steps 4, 5 and 7 (2026-12-23):** All three gave measurable gains and stay.

*Step 4, profile.* On one thread, zooming `z^2+c` already ran about 830 million steps per second, so the loop took nearly all of the time. The loss was in sharing work between threads: eight threads (four fast and four slow cores) were only 2.3 times faster than one, and two threads 1.3 times. Full redraws scaled 4.4 times. Two causes were found and fixed, the first only for user formulas:

- **Points evaluated alone:** Columns are split into bands for the threads, and the first point of a band can't be guessed. Inside the set the points below it can, so it was evaluated alone. The choice of whether to test for repeated values also forced single points. Together they took 28% of the interpreter's time with eight threads. These points are now grouped across columns, and leftover groups of an arithmetic formula are filled up.
- **Work kept on one thread:** Passes with fewer than 12 rows or 8 columns weren't shared. The limits are now 4 and 2. This matters most with symmetry, which halves the number of rows. Without this change symmetry made zooming slower.

The lower limits also help built-in formulas, so they apply to all. Six pairs of limits from 12 and 8 down to 1 and 1 were compared on nine built-in views at two sizes. Nothing got slower in continuous rendering, and going below 4 and 2 gained no more. Copying reused pixels is now also shared from 400,000 pixels instead of a million, which saves another 0.04 ms or so per frame at 800×600.

| Built-in view at 800×600, zooming | Limits 12 and 8 | Limits 4 and 2 |
| --- | --- | --- |
| `magnet` | 1.93 ms | 1.13 ms |
| `phoenix` | 0.80 ms | 0.62 ms |
| `mandel3` | 0.58 ms | 0.46 ms |
| `newton` | 0.52 ms | 0.42 ms |
| `mandel`, default view | 0.47 ms | 0.42 ms |
| Burning Ship, and `mandel` at 1e-3, at 1e-25 and outside the set | 0.28–1.11 ms | Same |

At 1920×1080 the passes are larger, so only `phoenix` (2.19 to 2.00 ms) and the default `mandel` view (1.60 to 1.51 ms) gained clearly. With a pause of 6 ms before each frame, as in the app, frames take 2–4 ms because the cores slow down in between. `magnet` still improved from 3.8 to 2.6 ms, and the other differences were mostly within the noise.

**Paced frames.** The slowdown after a pause comes from the processor lowering its clock, not from waking the workers. One thread alone slows down as much, spinning through the pause avoids it, and raising the thread priority changes nothing. It affects only frames shorter than about 1 ms: `mandel` at 1920×1080 (3.0 ms) and `magnet` (1.7 ms) take as long with a pause as without. Avoiding it would keep a core busy all the time, so nothing was changed.

**Mandelbrot cycle detection.** A test found that the built-in `mandel` gave a few points a different result alone than in a group of four. The group version never refreshed its reference value unless the iteration limit was a multiple of 8, so many points inside the set ran to the limit. Both versions are now one routine, which also keeps the remaining points together after one escapes. All 32 built-in formulas now give identical samples alone and in groups.

| `mandel` | Before | After |
| --- | --- | --- |
| 120,000 points near the period-3 bulb, limit 1003 | 88.9 ms | 5.3 ms |
| The same, limit 1000 | 5.5 ms | 5.4 ms |
| 120,000 points in Seahorse Valley, limit 1000 | 31.0 ms | 24.0 ms |
| Zoom frame near the period-3 bulb, 800×600, limit 1003 | 3.02 ms | 0.36 ms |
| Zoom frame, default view, 800×600, limit 1003 | 0.46 ms | 0.38 ms |
| Zoom frame, default view, 1920×1080, limit 1003 | 1.77 ms | 1.57 ms |
| Full redraw, default view, 1920×1080, limit 1003 | 6.7 ms | 7.0 ms |

Full redraws are slightly slower because boundary tracing evaluates single points, and the shared routine is a little slower for those. Two attempts to avoid that didn't help. Grouping the first points of column bands, as for user formulas, gained nothing for `mandel`.

*Step 5, path of `z`.* The last operation writes straight into `z` unless the formula reads `p`, and `n` is written only when it is read.

| Formula, one thread | Before | After | Compared with the built-in kernel |
| --- | --- | --- | --- |
| `z^2+c` | 481 | 599 | 1.8 times slower |
| `z^3+c` | 295 | 333 | 2.0 times slower |
| `(abs(re(z))+i*abs(im(z)))^2+c` | 226 | 249 | 4.4 times slower |
| `(z^5)+((0.8+0.4i)*(z^4))+z+c` | 105 | 110 | |
| `cosh(z^3+c)sinh(z^1.2)+c` | 16 | 16 | |
| `sin(z)+c` | 84 | 86 | |

The numbers are million steps per second with four lanes, from `formula_speed`.

*Step 7, symmetry.* Formulas that qualify mirror across the real axis, with the same conditions as `mandel`. A test compares orbits of conjugate points for 400 formulas, and others compare mirrored frames with direct evaluation. The vectorized functions of the browser build also keep conjugates exactly. Boundary tracing is still off, and auxiliary coloring and rotation switch mirroring off, as for built-in formulas.

Frame times for all three steps together, at 800×600 on all threads of an Apple M3, as medians of four alternating runs of `user_formula_frame_speed`:

| Formula | Full redraw before | Full redraw after | Zoom frame before | Zoom frame after |
| --- | --- | --- | --- | --- |
| `z^2+c` | 3.9 ms | 2.0 ms | 1.5 ms | 1.1 ms |
| `z^3+c` | 4.6 ms | 2.4 ms | 1.5 ms | 1.2 ms |
| `(abs(re(z))+i*abs(im(z)))^2+c` | 7.2 ms | 7.0 ms | 2.0 ms | 1.7 ms |
| `(z^5)+((0.8+0.4i)*(z^4))+z+c` | 2.5 ms | 2.6 ms | 0.9 ms | 0.8 ms |
| `sin(z)+c` | 5.2 ms | 2.8 ms | 1.3 ms | 1.2 ms |

Full redraws gain only while the view is centered on the axis. Zoom frames gain from symmetry only while the axis is near the view, which is the case for the first part of this test. Not measured on x86-64 or in the browser.

**Zooming in as deep as `f64` allows (2026-12-23):** Mean frame times on an M3 at 1600×1000 with 8 threads, 5% zoom per frame, no frame budget and the adaptive iteration limit starting at 1,000. The target is `-0.74515809129`, `-0.11257494291`, the same as for [deep zooms](perturbation-and-hidpi-performance.md#quadratic-skips-2026-12-23). Both formulas evaluate the same points below a span of 1e-3.

| Span | Built-in `mandel` | User formula `z^2+c` |
| --- | --- | --- |
| 1 to 4 | 1.9 ms | 3.8 ms |
| 0.1 to 1 | 2.0 ms | 6.3 ms |
| 0.01 to 0.1 | 4.4 ms | 11.3 ms, with one frame of 220 ms |
| 1e-3 to 0.01 | 7.5 ms | 8.7 ms |
| 1e-7 to 1e-6 | 9.9 ms | 8.8 ms |
| 1.7e-10 to 1e-9 | 16.9 ms | 14.2 ms |

Changes to the interpreter's loop, tried on this zoom and on three other formulas. None was kept:

| Experiment | Result |
| --- | --- |
| Ignoring lanes that have escaped in the quick test after each step | No measurable gain |
| Testing for repeated values every eighth step | 14% faster below 1e-9, but up to 27% slower for Burning Ship between 0.01 and 0.1 |
| Eight steps per block, with both tests collected as masks and read at the end | At most 5% faster for `z^2+c`, up to 17% slower for `z^3+c`, and 12% slower for the five-term formula |

**Points inside the set** explain the gap above a span of 1e-3. In grids of 16,000 points around the target, with a limit of 1,000, they take 78–98% of all steps of `z^2+c` between spans of 0.02 and 3. The built-in kernel skips most of them with its exact test for the main cardioid and the period-2 bulb. The 220 ms frame is one where the iteration limit rises, so every inside point runs again.

- **Earlier repeat test:** Stop when the orbit returns to within $1/N^2$ of a saved value, where $N$ is the iteration limit, and the next return is closer still. No escaping point was misjudged in the grids. It would halve the inside steps at spans of 0.3 to 3, save a quarter at 0.1 and almost nothing below, where the points sit close to the cardioid's edge. Counted only, not built.

**Built-in formulas ran one point at a time.** Between spans of 1.7e-10 and 1e-9, `mandel` took 16.5 ms per frame, but 6.6 ms with the repeat test switched off. To choose whether a point needs that test, `cols.rs` and `rows.rs` looked at whether the point before it was inside the set, which forced the waiting group to run at once. User formulas and perturbation don't make that choice, so they weren't affected.

- **Eight lanes for `mandel`:** no gain while points ran alone. With the repeat test off, 5.2 ms instead of 6.6 ms.
- **Not forcing the group to run:** when the point before is still waiting, its result counts as unknown and no longer asks for the repeat test. Average ms per frame for `mandel`, over three runs:

| Span | Before | Groups kept, 4 lanes | Groups kept, 8 lanes |
|---|---|---|---|
| 0.11–3 | 1.5 | 1.6 | 1.5 |
| 0.011–0.09 | 3.8 | 3.5 | 3.4 |
| 1.1e-3–9e-3 | 7.3 | 4.4 | 3.8 |
| 1.1e-6–9e-6 | 9.4 | 4.3 | 3.7 |
| 1.7e-10–9e-10 | 16.6 | 6.9 | 5.5 |

Views with many inside points weren't slower either (before and after, eight lanes for `mandel`): the period-3 minibrot's edge at span 5e-4–0.02 went from 7.1 to 4.2 ms, `mandel3` from 2.8 to 2.5, `magnet` from 2.7 to 2.4, and `phoenix` stayed at 11. The number of inside points per frame changed by at most three in 1.6 million, because fewer points get the built-in repeat test, which has a tolerance.
- **User formulas test for repeats only next to inside points, too.** They used to test every point. Pictures are identical, because only exact repeats count. Average ms per frame, three runs:

| View | Before | After |
|---|---|---|
| `z^2+c`, zoom at span 0.11–3 | 5.3 | 5.1 |
| `z^2+c`, zoom at span 1.1e-3–9e-3 | 9.7 | 7.9 |
| `z^2+c`, zoom at span 1.7e-10–9e-10 | 15.6 | 11.0 |
| `z^2+c`, period-3 minibrot's edge | 9.2 | 8.0 |
| `z^3+c`, whole set | 3.0 | 2.8 |
| Burning Ship, user formula | 8.8 | 8.0 |
| `sin(z)+c` | 1.1 | 1.1 |

The final code over the whole zoom, average ms per frame over three runs:

| Span | `mandel` before | after | `z^2+c` before | after |
|---|---|---|---|---|
| 1–4 | 1.4 | 1.5 | 3.8 | 3.9 |
| 0.1–1 | 1.6 | 1.7 | 6.5 | 6.6 |
| 0.01–0.1 | 4.2 | 3.0 | 12.0 | 12.4 |
| 1e-3–0.01 | 7.2 | 3.8 | 9.3 | 7.9 |
| 1e-6–1e-5 | 9.3 | 3.6 | 9.1 | 7.0 |
| 1.7e-10–1e-9 | 16.8 | 5.4 | 15.1 | 11.3 |

Both changes are kept. `mandel` uses eight lanes only on ARM: x86-64 without AVX-512 has 16 vector registers instead of 32, and it hasn't been measured there.

**Not planned:** running a built-in's own code when a user formula is the same. It would bring the built-in's speed and deep zoom to formulas such as `z^2+c`, but the maintainer decided on 2026-12-23 that user formulas are fast enough without it.

**Phase 3, step 1 (2026-12-23):** Polynomial user formulas have deep zoom. `TaylorProgram` in `formula_compiler/taylor.rs` computes the value and coefficients of each step in `BigFixed`, and `fractal/user_orbit.rs` holds the reference orbit and the pixel loop. Formulas outside the limits (degree 8 in $c$, 48 coefficients, constants below $2^{60}$) stay in `f64`. If the reference overflows, pixels continue in `f64`. The editor shows a note for formulas without deep zoom.

Accuracy, compared with exact arithmetic without the pixels whose count changes when they move by $10^{-12}$ of a pixel:

- No wrong pixels at the five hard locations of the [prototype](#perturbation), down to 3.4e-59.
- No wrong pixels around `c = i` at 1e-40, 1e-128, 1e-131, 1e-180 and 1e-250, for four formulas and a Julia set.
- Drawing in slices, as the browser does, gives the same pixels as drawing at once. Exports match the engine. The last `z` and `c` of each orbit, used for coloring, match `f64` frames.

Speed at `-0.74515809…`, `-0.11257494…` without skips, on an M3 at 1600×1000 with 8 threads. Zoom is the average of 8 frames:

| Span | `mandel` zoom / full frame, ms | User formula `z^2+c` zoom / full frame, ms |
| --- | --- | --- |
| 1e-11 | 9.9 / 183 | 69.5 / 1,123 |
| 1e-15 | 18.8 / 272 | 359 / 4,550 |
| 1e-20 | 9.2 / 153 | 256 / 5,010 |
| 1e-25 | 12.1 / 212 | 438 / 6,191 |
| 1e-30 | 11.4 / 171 | 605 / 10,349 |
| 1e-37 | 1.1 / 3 | 37.9 / 18,925 |

The user formula was slower but more accurate there. See [accuracy of the built-in skips](perturbation-and-hidpi-performance.md#accuracy-of-the-skips).

Cost follows the iterations per pixel, not the depth. One 1600×1000 image took 0.3 s for `z^2+c` around `c = i` at 1e-40, 1.8 s for `z^3+z^2+c` at 6e-24, and 5.0 s for the location above at 1e-15.

**Checked by hand (2026-12-23):** The maintainer opened deep views of user formulas on desktop. The location above at 1e-15 works but lags. Overall, zooming falls short of 60 and sometimes 30 frames per second, but is usable.

**Phase 3, step 2, skips (2026-12-24):** Polynomial user formulas now skip iterations. `fractal/user_jumps.rs` joins the coefficients of 2, 4, 8 and more steps into jumps:

$$\delta' = a\,\delta z + b\,\delta c + c\,\delta z^2 + d\,\delta z\,\delta c + e\,\delta c^2$$

Each jump leaves out at most a relative $10^{-12}$, later raised to $10^{-7}$. Built-in formulas keep their own table and its $10^{-7}$. A jump that would land on an escaped value is taken in single steps, because smooth coloring needs the value before it. Sizes are compared without squaring them, so nothing underflows at 1e-250 and no rescaling is needed.

Average ms per zoomed frame and ms for a full frame, at 1600×1000 on an M3 with 8 threads. Zoom rates differ from the step 1 table, so compare only within this one:

| Formula and span | Without skips | With skips | `mandel` |
| --- | --- | --- | --- |
| `z^2+c`, 1e-11 | 43 / 1,100 | 37 / 967 | 7 / 398 |
| `z^2+c`, 1e-15 | 232 / 4,599 | 61 / 1,208 | 10 / 291 |
| `z^2+c`, 1e-20 | not measured | 28 / 775 | 6.5 / 161 |
| `z^2+c`, 1e-37 | 1,370 / 25,135 | 61 / 1,129 | 12 / 329 |
| `z^2+c`, `c = i`, 1e-40 | not measured | 1.3 / 70 | 1.1 / 6.4 |
| `c*z*(1-z)`, 3.4e-59 | not measured | 78 / 1,340 | – |

Samples that changed against single steps, of about 16,000, and the gain in speed per pixel:

| Formula and span | Changed | Speed |
| --- | --- | --- |
| `z^2+c`, 1e-11 | 26 | 1.4× |
| `z^2+c`, 1e-15 | 24 | 4.4× |
| `z^2+c`, 1e-25 | 37 | 6.3× |
| `z^2+c`, 1e-37 | 2 | 28× |
| `c*z*(1-z)`, 1.7e-25 | 0 | 24× |
| `c*z*(1-z)`, 3.4e-59 | 31 | 12× |
| `(z-1)^2+c`, 1.7e-25 | 0 | 18× |
| `z^3+z^2+c`, 2.7e-24 | 0 | 10× |
| `z^2+c`, `c = i`, 1e-250 | 0 | 22× |
| `z^2+c`, Julia set, 1e-60 | 0 | 7× |

Experiments:

- **Three terms, as in the built-in table (rejected):** at a tolerance of $10^{-7}$, 460–652 samples of `z^2+c` changed and 1,409 of `c*z*(1-z)`. At $10^{-12}$ at most 151 changed, but the limit on $\delta c$ blocked most jumps at 1e-11, which became slower than single steps (0.9×).
- **Tolerance with five terms:** $10^{-7}$ changed 384–1,201 samples. $10^{-13}$ changed 0–14 and was 5–15% slower than $10^{-12}$.
- **Searching from the shortest jump up (no gain):** within 3% of searching from the longest down, so the simpler search stayed.
- **What remains:** in `z^2+c` a pixel takes about 390 single steps and 20–80 jumps. In 95% of those single steps the pixel is too far from the reference for any jump, so better tables won't help. Faster single steps would.

**Phase 3, step 2, distance estimation (2026-12-24):** It works for every user formula that has deep zoom, in `f64` and in deep views. The formula and its initial value are differentiated by $z$ and $c$ in the intermediate representation. Deep views use the coefficients and jumps.

- Distances of `z^2+c` and `z^3+c` are within 1% of the built-in formulas on 16×16 grids, with and without deep zoom, for a Julia set, and for `z^2+c` at 1e-40.
- Deep and `f64` distances agree within 0.1% for `c*z*(1-z)`, `z^2+c` starting at `c^2/2`, and `z^3-z+c^2-c`.
- At a critical point the slope is zero and there is no estimate. Rounding can turn the 0 of the built-in formulas into the largest distance for such a pixel.

**Checked by hand (2026-12-24):** On desktop, the maintainer zoomed built-in Mandelbrot at 60 frames per second in `f64` and in deep views. User formulas reach 60 in `f64` and drop below it in deep views. There were no speckles. With distance estimation, `z^2+c` had the same shapes as the built-in formula but its colors were shifted. The cause is the initial value `0`, not the distance: such an orbit takes one step more than the built-in one, which starts at `c`. Of 75,000 outside points, every count was one higher with `0` and equal with an empty initial value. The distances were identical in both cases.

Formulas with functions keep the fallback colors. The usual estimate assumes polynomial growth, so it wouldn't be a distance for `sin(z)`.

**Phase 3, faster single steps (2026-12-24):** Deep views of user formulas follow four pixels at once. Unlike the loop for `mandel`, each pixel has its own place in the reference orbit, so the four never have to split up. The work between single steps, such as jumps and re-centering, still happens for one pixel at a time. All results have the same bits as before. The table still uses the jump tolerance of $10^{-12}$. Average ms per zoomed frame and ms for a full frame, measured one after the other in the same session:

| Formula and span | Before | After | `mandel` |
| --- | --- | --- | --- |
| `z^2+c`, 1e-11 | 38 / 986 | 16 / 372 | 6.6 / 364 |
| `z^2+c`, 1e-15 | 62 / 1,216 | 30 / 578 | 9.6 / 277 |
| `z^2+c`, 1e-20 | 28 / 789 | 13 / 310 | 6.0 / 149 |
| `z^2+c`, 1e-37 | 61 / 1,138 | 33 / 630 | 10.8 / 336 |
| `c*z*(1-z)`, 3.4e-59 | 80 / 1,331 | 56 / 951 | – |
| `z^3+z^2+c`, 2.7e-24 | 22 / 405 | 15 / 265 | – |

Experiments:

- **Vector code:** the first version compiled to separate calculations for each pixel. Splitting the loop into small ones per operation, with one round counter for all four pixels, gained another 7–18%.
- **Special path for `dz' = dz^2 + a dz + l dc` (kept):** takes 21–26% less time than the general loop for `z^2+c`. A path that also allowed a factor on `dz^2` gained less, and hardly any formula would need it, so it was dropped.
- **Compact jump limits (no gain):** keeping the limits of all jumps from one step together, apart from the jumps, changed times by less than 9%, mostly for the worse.
- **Search without branches (rejected):** comparing eight limits at once was 1.2–1.5 times slower. Each jump depends on the one before, and branch prediction hides that wait.
- **Tolerance:** $10^{-9}$ would save another 6–22% of the zoom time, but 131–460 of 16,000 samples would change instead of 2–31. **The maintainer chose $10^{-7}$ on 2026-12-24**, as in built-in formulas, which saves 9–34%. The measurements below led to that. The accuracy tests now require exact counts from single steps, and from jumps wherever moving a pixel by 0.001 of its size doesn't change the count.
- **What a looser tolerance looks like:** the pictures look the same. 800×600 views were compared with $10^{-12}$, including pixels that any rounding changes. The changed pixels are in areas that already look like noise, where neighbors have unrelated colors. Smooth areas and outlines didn't change visibly. Moving the view by 0.001 pixel changes about three times as many pixels as $10^{-7}$ does:

| View | $10^{-9}$ | $10^{-7}$ | Moved by 0.001 pixel |
| --- | --- | --- | --- |
| `z^2+c`, 1e-15 | 1.3% | 4.1% | 12.7% |
| `c*z*(1-z)`, 3.4e-59 | 5.6% | 11.8% | 33.7% |
- **Even looser tolerances (little gain):** changed pixels in the same two views, and ms per zoomed frame:

| Tolerance | Changed, `z^2+c` / `c*z*(1-z)` | `z^2+c`, 1e-11 | 1e-15 | 1e-37 | `c*z*(1-z)`, 3.4e-59 |
| --- | --- | --- | --- | --- | --- |
| $10^{-12}$ | – | 15.1 | 29.2 | 32.4 | 55.8 |
| $10^{-7}$ | 4.1% / 11.8% | 12.0 | 20.4 | 23.9 | 49.2 |
| $10^{-6}$ | 6.4% / 16.5% | 11.5 | 18.1 | 22.7 | 49.7 |
| $10^{-5}$ | 7.7% / 22.3% | 10.9 | 17.3 | 21.7 | 48.4 |
| $10^{-4}$ | 11.5% / 29.9% | 10.6 | 16.8 | 21.2 | 46.1 |
| $10^{-3}$ | 18.2% / 40.2% | 10.4 | 17.2 | 21.2 | 45.5 |

  The maintainer tried them on desktop on 2026-12-24 and saw no problems even at $10^{-3}$.
- **Smooth areas:** 28 views at 640×400 were checked: the 14 test locations, and 30 times wider around each. Only pixels whose neighbors differ by at most one iteration in the strict image were compared, because errors would stand out there. "Shift" is the largest change of the smooth iteration count.

| Tolerance | Views with a changed count | Most changed pixels in one view | Largest shift |
| --- | --- | --- | --- |
| $10^{-7}$ | 0 of 28 | 0 | 0.00002 |
| $10^{-5}$ | 12 of 28 | 7 | 0.002 |
| $10^{-4}$ | 24 of 28 | 36 | 0.01 |
| $10^{-3}$ | 25 of 28 | 386 of 129,029 | 0.1 |

  Every changed count was off by one, except one pixel at $10^{-3}$ in `c*z*(1-z)` that switched between inside and outside.

At 1e-15 about 40% of the time now goes to jumps, which are taken one after another, and the rest to single steps. `mandel` is still 2–3 times faster in zoomed frames.

**Phase 3, step 3, fold prototype (2026-12-24):** Folds away from zero do have the problem that critical points had, and the same cure works. A fold needs $|W + \delta w| - |W|$, where $W$ is the value inside `abs` for the reference. If $W$ comes from an already rounded $Z$, as in `re(z)-0.3`, its error of about $10^{-17}$ is far larger than the pixels of a deep view, so pixels end up on the wrong side of the fold. If $W$ is computed in `BigFixed` and rounded at the end, they don't.

A Python prototype compared both with exact arithmetic. Each view sits on a fold line of one of the first 12 steps, so the fold runs through the picture while pixel differences are still tiny. Pixels whose count changes when they move by $10^{-9}$ of a pixel were left out. Spans are about 1e-18 and 1e-30:

| Formula | Views | Pixels | Wrong with rounded $W$ | Wrong with precise $W$ |
| --- | --- | --- | --- | --- |
| Burning Ship, folds at 0 | 120 | 10,258 | 3 | 3 |
| Burning Ship, folds at 1 and -0.5 | 91 | 7,687 | 5,162 | 3 |
| Burning Ship, folds at 0.3 and 0.7 | 91 | 7,720 | 5,289 | 2 |
| Folded real part of `z^2` | 283 | 26,952 | 15,902 | 4 |
| Folded real and imaginary part of `z^2` | 80 | 7,010 | 2,245 | 2 |
| Fold of `re(z^2)-0.3` | 421 | 40,689 | 26,947 | 4 |
| Fold of `re(z)+0.3` only | 3 | 300 | 40 | 0 |

- **Remaining errors:** with precise $W$, 18 of 100,616 pixels were wrong, at the same rate as Burning Ship with folds at zero, where rounding $W$ does no harm.
- **First version (inconclusive):** views chosen by walking toward the slowest escaping sample were mostly too chaotic to judge, and no orbit came closer than about 1e-8 to a fold. One view had 63 wrong pixels with both methods, because $|z|^2$ ended at the bailout to within rounding for all of them.
- **Not tested:** skips, Julia mode, `rabs`, folds inside folds, the modulus of a complex value (not planned), and formulas with `re` or `im` but no fold.

**Design that follows:** cut the formula at each `re`, `im` and fold. The value inside each cut is a polynomial in $\delta z$, $\delta c$ and the differences of earlier cuts, with coefficients computed in `BigFixed` as in step 1. The pixel loop evaluates these polynomials in order. Skips need two-by-two real matrices, and a jump must end before a pixel can cross a fold.

**Phase 3, step 3, folds without skips (2026-12-24):** `re`, `im`, `rabs` and `abs` of real values have deep zoom, built as designed above. `TaylorProgram` allows up to eight cuts. Four pixels at once give the same bits as one.

Tests compare nine views on fold lines at 1e-18 and 3e-45 with exact arithmetic. They cover Burning Ship with folds at 0, at 1 and -0.5, and at 0.3 and 0.7, folds of `z^2` and `re(z^2)-0.3`, a fold inside a fold, and `(re(z)-i*im(z))^2+c`, which has no fold. At most one of about 60 pixels per view may differ. Larger grids on one Burning Ship fold line gave:

| 1,024 pixels | User formula | Built-in without skips | Built-in with skips |
| --- | --- | --- | --- |
| 1e-18 | 3 wrong | 3 wrong | 76 wrong |
| 3e-45 | 0 wrong | 0 wrong | 64 wrong |

- **Built-in Burning Ship (not a bug):** the 76 and 64 pixels first looked like skips that cross a fold. They aren't. In a step-by-step trace, no skip crossed a fold and each stayed within its relative limit of 1e-7. All of these pixels also change their count when they move by 1e-5 of their size. Of the others, none is wrong in four views, with or without skips. The view is chaotic and magnifies small errors, so skips must be compared only on pixels that survive a small move. Limiting a skip to the distance from the fold is enough.
- **Speed (1600×1000, Apple M3):** at that fold line Burning Ship as a user formula takes 18 ms per zoomed frame and 360 ms for a full one at 1e-14, against 5 and 78 ms for the built-in one. At 3e-45 it takes 390 ms and 1.1 s, against 185 and 96 ms. Skips came later, see below.
- **Polynomials (first version slower):** one loop for formulas with and without cuts slowed `c*z*(1-z)` from 45 to 66 ms per zoomed frame. With a loop of their own, polynomials are as fast as before.
- **Chaotic comparisons:** with 200 iterations, deep and `f64` pictures of folded formulas differ in 1–2% of the pixels of an escaping view, and in more inside a set. Moving the `f64` picture by 1e-15 changes just as many, so the test uses 50.
- **Not tested:** views deeper than 3e-45. Julia sets were tested later, down to 5e-51.

**Phase 3, step 3, skips past folds (2026-12-24):** Formulas with cuts skip steps with [linear jumps](../../algorithms.md#jumps-past-folds) (`FoldJump` in `fractal/user_jumps.rs`). Milliseconds at 1600×1000 on an Apple M3:

| View | Full image before | Full image now | Built-in, full |
| --- | --- | --- | --- |
| Burning Ship at 1e-14 | 344 | 268 | 77 |
| Burning Ship at 3e-45 | 1015 | 325 | 95 |
| `abs(re(z^2))+i*im(z^2)+c` at 3e-45 | 715 | 181 | none |

- **Zooming:** a zoomed frame of Burning Ship takes 14 ms at 1e-14 (17 before), and of the last formula 18 ms (65 before).
- **Whole zoom:** the maintainer saw just over 40 fps for most of a 60-second zoom from the whole set to 1e-30, and no defects. The Mac was probably in Low Power Mode, which makes these frames take about twice as long.
- **Where the time went:** about two thirds went to evaluating the polynomials of single steps. Multiplying $\delta c$ by its coefficient, which is always 1 here, took 23%, and loading coefficients for each lane about 30%.
- **Accuracy:** jumps used at 99% of their limits stay within the allowed error for four formulas. The views on fold lines still match exact arithmetic, leaving out pixels whose count changes when they move by a thousandth of their size. Four pixels at once give the same bits as one.
- **Slow frames at 3e-45:** the first five zoomed frames take 0.3–1.1 s, then each takes 15 ms. Pixels outlive the reference orbit, so the engine draws again with a longer one. The built-in Burning Ship averages 184 ms over the same eight frames. Not changed.
- **Long orbits:** computing 50,000 steps of an orbit inside the set and its jumps takes 69 ms, against 24 ms for `z^2+c` and 66 ms for `z^3+z^2+c`.
- **Not tried:** jumps with second-degree terms. They could only save the few steps in which $\delta z$ grows from about $10^{-7}$ to $10^{-4}$. In these views most of the remaining steps come later, when no jump is possible.
- **Not tested:** x86-64 speed.

**Phase 3, step 3, faster single steps with folds (2026-12-24):** Coefficients that are the same at every step are now found once for each orbit. They aren't loaded again for each pixel, and those of plain powers of $\delta c$ are summed once per pixel. One function serves one pixel and four, so their results can't differ. Milliseconds per zoomed frame of Burning Ship as a user formula at 1600×1000 on an Apple M3, the best of six alternating runs:

| Depth | Before | Now |
| --- | --- | --- |
| 1e-10 | 9.7 | 6.4 |
| 1e-14 | 9.5 | 6.3 |
| 1e-18 | 12.4 | 8.2 |
| 1e-24 | 11.7 | 7.5 |
| 1e-30 | 12.6 | 8.1 |

- **Built-in Burning Ship:** takes 4–5 ms, from one run.
- **Other formulas:** `abs(re(z^2))+i*im(z^2)+c` went from 19 to 15 ms. `z^2+c`, `z^3+z^2+c` and `c*z*(1-z)` are unchanged within the noise.
- **Large windows:** the maintainer sees dips below 60 fps with Low Power Mode off. In a simulated 60-second zoom at 1600×1000, 7 of 3,600 frames took longer than 16.7 ms. At 2560×1600, a full Retina window, 1,826 did: frames take 15–21 ms (medians) beyond 1e-8.
- **One long stall:** at 2560×1600 one frame at 1e-25 took 2.4 s and the next 0.6 s, when pixels outlived the reference orbit and the picture was drawn again with a longer one. Not seen at 1600×1000, and not yet checked in the app, which computes reference orbits in the background.
- **Tried without gain:** multiplying the differences of the cuts with each other before the coefficient. It was removed.
- **Measuring:** Low Power Mode doubled all times and was turned off during a run. Alternate the versions and take the best of several runs.

**Phase 3, step 4, division (2026-12-24):** Formulas can divide by any value and use negative integer powers in deep views. A quotient is one more kind of cut, with the exact difference $(\delta N - Q\,\delta D) / (D + \delta D)$. The plan expected endless series that need a direct calculation for large differences. This form needs neither.

- **Accuracy:** eight views of five formulas at 1e-20 and 1e-50 match exact arithmetic, among them a tiny copy in `((z^2+c-1)/(2z+c-2))^2`, `z^2+c/z`, `z^2+c+0.1*z^-2`, two denominators, and a fold of a quotient.
- **Wrong near some critical points (fixed before the commit):** the first version made the whole difference of a quotient a variable, rounded to `f64`. Where its slope cancels with that of another part, digits were lost. One step of `c*(z+1/z)` near $z = 1$ had a relative error of 8e-11, 9e-5 and 1 at distances of 1e-6, 1e-12 and 1e-18. None of the eight views showed it. Now the linear part joins the polynomial in high precision and only a remainder is a variable. A test keeps the error below 1e-14 for seven formulas near critical points in $z$ and three in $c$. Quotients that aren't combined with anything sharing their input, as in Magnet, keep the cheaper form. Times didn't change beyond the noise.
- **Magnet, larger grids:** without skips, none of 576 pixels were wrong at 1e-20 and at 1e-18. With skips, 6 and 5 were, all with counts that also change when they move by a millionth of their size. The test compares skips only where the count survives moves of a thousandth and a millionth in both directions, because one move alone missed such pixels.
- **Speed at 1600×1000, Apple M3, squared bailout 100:** `z^2+c/z` at 1e-30 takes 2 ms per zoomed frame and 97 ms for a full one, `z^2+c+0.1*z^-2` 15 and 340 ms.
- **Magnet (first version slow):** the tiny copy at 1e-20 took 122 ms per zoomed frame and 4.8 s for a full one, with 2,000 iterations, and the maintainer saw the zoom fall far behind, without errors. Its inside settles on the fixed value 1, where the slope vanishes, so no step there has a jump. Stopping early on [cycles](../../algorithms.md#cycles-in-deep-views) brought it to 10.5 ms and 0.31 s. Other formulas were 1–6% slower in the same comparison.
- **Wrong measurement:** a first timing of 1 and 21 ms for Magnet used a squared bailout of 4, where this view is blank.
- **Folds:** checking for complex cuts in one shared loop slowed them by 12%. With a loop of their own they first measured 3–6% slower than before division. Two later runs of three views gave 8–25%, with both forms of the quotient.
- **Refused:** a negative power with an initial value of 0, because zero to a negative power is defined as zero, and more than eight cuts. A division counts as two.
- **Still at `f64` depth:** Newton's method. Its orbits converge, but user formulas only test for escape.
- **Not covered yet:** distance estimation of formulas with division.

**Phase 3, step 4, functions (2026-12-24):** `exp`, `sin`, `cos`, `sinh` and `cosh` work in deep views. Each splits its difference into a polynomial part, combined in high precision, and remainders without a linear part, as division does. `sinh` and `cosh` are the sine and cosine of $iW$.

- **Accuracy:** ten views of ten formulas at 7e-21 and 5e-51 match exact arithmetic. One step near a critical point keeps a relative error below 1e-14 for eight formulas in $z$ and three in $c$. The high-precision functions match 60 digits from Python's `decimal` module.
- **Known limit:** in a view of `z^2+exp(-1/z)*c`, 1 of 64 pixels was wrong, even without skips. Its orbit comes within about 1e-19 of the pole, where the angle of $z$ decides between zero and infinity. A difference to a distant reference can't resolve that in `f64`. Each step before was accurate to 1e-13.
- **High-precision speed:** the first version, with complex series, took 19 s for the comparison with exact arithmetic. Real series, with sine and cosine calculated together, took 2.6 s.
- **Needless redraws (all user formulas):** `sin` and `cos` views first took 1.8 and 6.5 s per zoomed frame at 1600×1000. A frame was drawn up to three times, because any pixel that reached the end of an escaping reference asked for another one, and in chaotic views some pixel always does. No longer asking for that reason alone changed nothing, because a few pixels still ran a quarter longer than the reference. Now only a pixel that never escapes, or one that runs four times as long, asks. Zoomed frames take 35 and 119 ms, and those of Burning Ship as a user formula at 3e-45 take 13 ms instead of 308.
- **Outliving is harmless:** with references that most pixels outlive, all stable pixels of five formulas still match exact arithmetic. This may also remove the long stall noted in step 3, which wasn't tried again.
- **Other times:** `c*exp(z)` at 5e-51 and `z^2+sinh(c*z)/4+c` at 7e-21 took 17–23 ms per zoomed frame and 0.7–0.9 s for a full one. Division and folds didn't get slower beyond the noise.
- **Fast zooms fall behind:** the maintainer tried a script that zooms into `c*sin(z)`, `cos(z)+c` and `c*exp(z)` in 30 seconds each, and the picture couldn't keep up. A simulation of the app at 1600×1000 showed about 50 fps, but no frame was finished in its 20 ms from 1e-6 on, so already in `f64`. `c*sin(z)` got 35,000 new pixels per frame there and 23,000 in deep views. These views were chosen for their longest orbits, a hard case. At 1e20 in 75 seconds `c*sin(z)` finished nearly every frame down to 1e-9, where the simulation ended. At 1e50 in 90 seconds `c*exp(z)` did so down to 1e-10, and then left 34–40% unfinished down to 1e-20. The maintainer ran a script at those speeds, to 1e-20 and 1e-25: acceptable, but it still falls somewhat behind.
- **Profile of the slower script:** shares of the busy time, from a simulation of the app at 1600×1000:

  | Stage | Functions | Loop around them |
  | --- | --- | --- |
  | `c*sin(z)` in `f64`, 1e-5 to 1e-7 | 80% | 9% |
  | `c*exp(z)` in `f64`, 1e-5 to 1e-10 | 71% | 12% |
  | `c*sin(z)` in deep views, 1e-17 to 1e-19 | 27% | 63% |
  | `c*exp(z)` in deep views, 1e-18 to 1e-23 | 27% | 61% |

- **What the profile got wrong:** timing single steps showed that the functions take about 60% of a step of a distant pixel, 34 of 56 ns for `sin` and 40 of 62 ns for `exp`, with four pixels at once. The profile had counted part of that as the loop.
- **Kept:** the correction for `exp` makes two library calls instead of four. It takes 29 ns instead of 40, and frames of `c*exp(z)` about 10% less time.
- **Tried without enough gain, removed:**
  - Leaving out terms with $\delta c$ once $\delta z$ is far larger. `c*exp(z)` gained 10%, `c*sin(z)` nothing, and `c*z*(1-z)` took 40–100% longer, because groups of four often mix near and far pixels.
  - Using the whole difference of a function as one variable where slopes can't cancel, which saves two terms. Frames got 2–3% faster.
  - Taking `sinh` and `cosh` from one `expm1`. A step with `sin` took 61 ns instead of 56.
- **Checked by hand:** after the `exp` change the maintainer said the zoom looks better.
- **What is left:** the library calls are close to the limit for these formulas on the CPU. Keeping up in such views needs fewer pixels, as with dynamic resolution, or the GPU.
- **Tried without gain:** evaluating the functions of distant pixels with the compiler's own four-lane versions made deep frames 20–50% slower than the system library of an Apple M3. It was removed. It may still help in the browser, where that library is slower.
- **Precision that is left out:** where the first and second derivative both vanish, as in `cos(z)+z^2/2` at 0, the second-order terms cancel in `f64` and cost digits. Not tested.

**Deep Julia sets (2026-12-24):** 19 views of ten formulas with folds, division and functions at 7e-21 and 5e-51 match exact arithmetic, with and without skips. In the Magnet view a pixel first seemed wrong with skips. Its count changes when it moves by a ten-millionth of its size, which is what skips may leave out, so the test now tries that move too. No Magnet view without such pixels was found, and none at 5e-51.

## Merging the branch

On 2026-12-24 the branch took in the new [scene format](javascript-scene-format.md) and script API.

- **Kept from this branch:** every fractal, skip table, zoom and threading file, unchanged. `main` hadn't touched them.
- **User formulas in the new format:** scenes, scripts, recordings, links and PNGs hold their text. The XaoS importer reads `usrform` and `usrformInit`. An animation can now include one, as `iter.xaf` does.
- **Examples:** the 14 with user formulas were imported again from their `.xpf` files. Their settings match the earlier conversion. The 4.0 tutorial shows its formula again.
- **Script timing:** a wait that ends inside a frame passes the rest of the frame on, so scripts take equally long at any frame rate. `main` lacked this, so it was carried over.

The branch merges after the four fixes from the [review](#review-before-merging) and the [manual checks](#manual-checks-before-merging).

### Review before merging

The review is the baseline for the fixes below: commit `bcad8e7` (`Add example places for user formulas to review`). Everything else it found is in three [follow-up plans](#follow-up-plans-from-the-review).

The review ran on 2026-12-24 at `bcad8e7`. The branch has 33 commits and changes 66 Rust files, adding 12,520 lines and removing 1,235.

| Part | How it was reviewed |
| --- | --- |
| `formula_compiler/`, `fractal/user_orbit.rs`, `fractal/user_jumps.rs`, `fractal/formula.rs`, `fractal/kernels/user.rs`, `fractal/groups.rs` | Read in full by the reviewer, about 8,000 lines |
| Changes to `zoom/`, `fractal/standard.rs`, `bla.rs`, `perturbation.rs`, `orbit.rs`, `bigfixed.rs` | Read by a second agent that was given the code and not the reviewer's opinion |
| Session, scenes, links, import, scripting, the editor, export and the render thread | Read by a third agent, briefed the same way |

Every finding here and in the three follow-up plans carries one of these grades:

- **Ran:** the reviewer executed code that shows it.
- **Read:** the reviewer traced it in the source.
- **Reported:** one of the two other agents reported it and the reviewer did not check it. Confirm these before acting on them.

What was run:

- **Random formulas:** about 160,000 generated formulas went through compiling, iteration in `f64` and small frames at spans of `3`, `1e-3`, `1e-20` and `1e-40`, in parameter and Julia mode, with overflow checks and debug assertions on. None panicked. For each formula that compiled, one point evaluated alone ended on the same bits as the same point in a group of eight.
- **Tests:** `./dev test user_orbit` passed, 22 tests.

What was not covered: the docs, the plans, the example files, x86-64, the browser build, and any window. The four [manual checks](#manual-checks-before-merging) are still the maintainer's.

Checked and found sound:

- **Compiler structure:** the lexer, parser, typed representation, lowering and interpreter are small modules with one job each. Source length, nesting and operation count are limited, and errors carry positions. The branch adds no `unsafe` code and no dependency.
- **Round trips (reported):** both texts of a user formula survive scenes, links, undo, recording, XaoS import and export, including newlines, quotes, `%`, `&`, `#`, `+` and non-ASCII text. A failed compile never leaves the session half-changed.
- **Padding (reported):** filling up the last group of a row or column with a repeated point does not change a built-in Mandelbrot sample at the default bailout.
- **Orbit extension (reported):** `UserOrbit::extend` rebuilds its tables on every call, but it is called once per increase of the iteration limit, and those increases are at least 25% each. The total work stays within about five times the final length.
- **Quadratic BLA skips (reported):** the leaf and merge formulas in `fractal/bla.rs` and their call sites in `perturbation.rs` are correct.
- **Declarations (reported):** `types/xaos.d.ts` and `types/scene.d.ts` match what the script runtime accepts and returns. All 29 locale files have the same 18 new keys.

### Verdict of the review

The branch can merge after the four fixes below and the maintainer's manual checks. The compiler is well structured and robust against bad input. The concerns that remain after the fixes are tracked in the follow-up plans and none of them blocks the merge:

- **Deep zoom for user formulas can't be verified by reading.** `taylor.rs`, `user_orbit.rs` and `user_jumps.rs` are about 3,000 lines of dense numerical code, and several error bounds are bare constants. Its correctness rests on its tests.
- **Those tests are expensive:** 296 of the core suite's 348 test-seconds in a debug build.
- **There are two deep-zoom engines,** one written by hand for the built-in formulas and one general.
- **Built-in formulas have weaknesses the branch didn't cause,** such as single points and groups disagreeing at low bailouts in the general kernels.

### How to work on the fixes

These fixes are written to be handed to an agent that did not do the review.

- **Branch:** work on `user-formula-compiler`. Start with `git status --short --branch`. Leave alone any untracked or changed file you didn't create, such as images and positions the maintainer saved while testing. Never stage or delete them.
- **Order:** the four fixes are independent. Do them in the order below, one commit each, and commit only when the maintainer asks.
- **Test first:** each fix names a test. Write it, run it and see it fail for the stated reason before changing the code. If it passes before the fix, stop and report that, because the finding is then wrong or already fixed.
- **Line numbers** refer to the baseline commit. Find the code by the function name if they have moved.
- **Formatting:** check touched files with `rustup run stable rustfmt --edition 2021 --config skip_children=true --check FILE`. Don't reformat files whose formatting has drifted. Of the files this plan touches, that applies to `fractal/tests.rs` and `nav/session.rs`: match the surrounding style by hand there.
- **Record results here:** under each fix in this section, add a dated line with the commit, the test result and any measurement, including results that disappoint. The maintainer wants every experiment recorded as soon as its result is known.
- **Don't widen the scope.** Anything else you notice goes into one of the [follow-up plans](#follow-up-plans-from-the-review).
- **The maintainer tests windows personally.** Give a command and steps, and don't claim a GUI behavior you only inferred from code.

### Fix: Mandelbrot groups at low bailouts

**Grade:** ran.

**Problem:** for the built-in Mandelbrot set with a squared bailout below 4, a point evaluated alone and the same point evaluated in a group of four can get different samples. The project requires them to be equal, because rows and columns mix both ways and a difference shows as speckles. `main` has the problem too, and the branch made it about three times worse and added a new kind of error.

**Evidence:** a grid of 19,200 points (`x` from -2 in steps of 2.6/160, `y` from -1.2 in steps of 0.02), `evaluate_sample` against `evaluate_4_samples` on `FormulaEvaluator`, periodicity off:

| Squared bailout | Iterations | Points that differ on `main` | On the branch |
| --- | --- | --- | --- |
| 0.9 | 251 | 370 | 1,273 |
| 0.9 | 200 | 334 | 638 |
| 2.0 | 251 | 44 | 114 |
| 3.9 | 500 | 0 | 1 |
| 4.0 | 251 | 0 | 0 |
| 16.0 | 251 | 0 | 0 |

The new kind of error: with squared bailout 0.9 and 251 iterations, `c = -1` alone escapes at step 0, because `|c|² = 1`. In a group on the branch it is drawn as inside the set. On `main` both gave step 0.

**Cause:** `MandelbrotEvaluator` in [standard.rs](../../../crates/xaos-core/src/fractal/standard.rs) steps in blocks and tests for escape only at the end of a block. That is exact when the bailout radius is at least 2, because an orbit of `z² + c` that leaves that circle never returns. Below 2 it can leave and come back inside a block. The orbit of `c = -1` alternates between -1 and 0, so it is outside a radius of 0.95 at every other step and inside at the end of every block. In `start` (line 157) the branch made groups take their first steps without a test, where a single point tests each of them.

**Fix:** in `MandelbrotEvaluator::evaluate` (line 125), test every step when the bailout is low. This was tried in a scratch copy and brought every row of the table to 0:

```rust
        // An orbit can leave a circle of radius below 2 and come back, so the blocks of
        // steps below would miss escapes. Test every step instead. This path has no
        // cycle detection, so points inside the set run to the limit.
        if self.bailout_sq < 4.0 {
            let max = self.max_iterations;
            return std::array::from_fn(|lane| {
                self.finish(c_re[lane], c_im[lane], c_re[lane], c_im[lane], max, max).0
            });
        }
```

Put it at the top of the function. The test `if self.bailout_sq >= 4.0` that follows is then always true, so remove the condition and keep its body. Correct the doc comment of `evaluate_4_samples` (line 104) if it needs it.

Sending low bailouts to the general kernel instead does not work. See [ideas that were tried and dropped](#ideas-that-were-tried-and-dropped).

**Test to add** in [fractal/tests.rs](../../../crates/xaos-core/src/fractal/tests/mod.rs), next to `single_points_match_groups_at_any_iteration_limit`:

```rust
#[test]
fn mandelbrot_groups_match_single_points_at_low_bailouts() {
    for (bailout_sq, max_iterations) in [(0.9, 251), (0.9, 200), (2.0, 251), (3.9, 500)] {
        let mut spec = FractalSpec::for_formula(FormulaId::Mandel);
        spec.bailout_sq = bailout_sq;
        spec.max_iterations = max_iterations;
        let eval = FormulaEvaluator::from_spec(&spec, 1e-4);
        for i in 0..4800 {
            let (column, row) = (i % 40 * 4, i / 40);
            let x = std::array::from_fn(|lane| -2.0 + (column + lane) as f64 * (2.6 / 160.0));
            let y = -1.2 + row as f64 * 0.02;
            for check in [false, true] {
                let four = eval.evaluate_4_samples(x, [y; 4], check);
                let one = x.map(|x| eval.evaluate_sample(x, y, check));
                assert_eq!(one, four, "{bailout_sq} {max_iterations} {check} at {x:?}, {y}");
            }
        }
    }
    // -1 starts outside a circle of radius 0.95, then alternates between 0 and -1.
    let mut spec = FractalSpec::for_formula(FormulaId::Mandel);
    spec.bailout_sq = 0.9;
    spec.max_iterations = 251;
    let eval = FormulaEvaluator::from_spec(&spec, 1e-4);
    assert!(!eval.evaluate_sample(-1.0, 0.0, false).is_interior());
    assert!(!eval.evaluate_4_samples([-1.0; 4], [0.0; 4], false)[0].is_interior());
}
```

Also compare eight lanes: call `MandelbrotEvaluator::evaluate_8_samples` directly with eight of the grid points and compare each with `evaluate_sample`. Nothing tests that path against single points today.

**Done when:**

- The new test fails before the fix and passes after it.
- `./dev test --release` passes.
- `./dev bench` shows no change in the four-lane Mandelbrot throughput and the continuous zoom, because the default bailout takes the old path. Record both runs.
- A frame time at squared bailout 0.9 is recorded before and after, since inside points now run to the limit. A slower frame is acceptable here. A much slower one should be reported to the maintainer.

**Done (2026-12-24):** the test failed before the fix and passes after it. It compares one, four and eight lanes. Frame times, 800×600, 200 iterations, four-lane groups, best of 7, release build in a scratch copy, alternating old and new:

| Squared bailout | Before, ms | After, ms |
| --- | --- | --- |
| 0.9 | 12.0–12.3 | 41.6–45.7 |
| 4 | 8.7–8.9 | 9.0–9.4 |
| 16 | 8.9–9.1 | 9.4–9.6 |

At 0.9 a frame is about 3.5 times slower, because points inside the set no longer stop at a cycle and the main cardioid test doesn't apply. That was the price expected, and low bailouts are rare. The 4% at the default bailouts is code layout, not work: a version whose new branch never runs measured the same, and a direct loop over the evaluator showed no change. The desktop speedtest agreed: four-lane throughput about 2,200 Miter/s for both builds in steady runs, continuous zoom 0.58–0.64 ms per frame for both, in alternating rounds. The first `./dev bench` runs had suggested a 15–40% loss in four-lane throughput, which was noise. See [noise that looks like a regression](../../development.md#noise-that-looks-like-a-regression).

**Left for later:** the general kernels and the Mandelbrot path with auxiliary data have the same weakness on `main` and on the branch. That is in the [formula refinements](../formula-refinements.md#low-bailouts-in-the-general-kernels).

### Fix: opening a scene forgets the user formula

**Grade:** read.

**Problem:** the session remembers the last user formula, so that the User card in the formula gallery brings it back after a built-in formula was used. Opening a scene or an example skips that step.

**Steps to see it** (inferred from code, not tried in a window): `./dev run`, type `z^3+c` as a formula and apply it, open any bundled example that uses a built-in formula, then click the User card. Expected `z^3+c`. The code gives the default formula, or an older remembered one. Undo still recovers the text.

**Cause:** in [session.rs](../../../crates/xaos-core/src/nav/session.rs), `remember_user_formula` (line 1278) is called by `set_formula` (line 1321) and `restore_state` (line 1817). `apply_scene` (line 1842) replaces the state without calling it. `apply_scene` is the path for opening examples and scene files and for every `setScene` call from a script.

**Fix:** call `self.remember_user_formula();` in `apply_scene` before the line `let old = std::mem::replace(&mut self.state, state);`. The function reads `self.state.formula`, so it must run while the old state is still there.

**Test to add** in the tests of [fractal/formula.rs](../../../crates/xaos-core/src/fractal/formula.rs), next to `editing_a_user_formula_keeps_the_view_and_is_one_undo_step`, using that module's `user` helper:

```rust
#[test]
fn opening_a_scene_remembers_the_user_formula() {
    let mut session = SessionController::new();
    session.set_formula(user("z^3+c", "0"));
    // The default state has a built-in formula.
    session.apply_scene("Open", SessionState::default());
    assert!(session.state().formula.as_user().is_none());
    assert_eq!(session.user_formula(), user("z^3+c", "0"));
}
```

**Done when:** the test fails before the fix and passes after it, and `./dev test formula` passes. Give the maintainer the steps above to try in the window.

**Done (2026-12-24):** the test failed before the fix, with the default formula in place of `z^3+c`, and passes after it. `./dev test formula::tests` passes, 11 tests. Not yet tried in a window.

**Not part of this fix:** the remembered formula is not saved in the preferences, so it is lost when the app closes. That may be intended. It is listed in the [user formula follow-ups](user-formula-follow-ups.md#smaller-items).

### Fix: the initial value clears 256 registers

**Grade:** ran.

**Problem:** a user formula with an initial value draws shallow views several times slower than the same formula without one. The default initial value is `0`, so this is the common case.

**Evidence:** full frames at 800×600 of the default view, 200 iterations, solid guessing off, best of 12 runs alternating between the cases, release build on the maintainer's Mac:

| Formula | Initial value | Before | With the fix below |
| --- | --- | --- | --- |
| `z^2+c` | blank | 1.52 ms | 1.49 ms |
| `z^2+c` | `0` | 6.92 ms | 1.92 ms |
| `z^2+c` | `c/2` | 6.76 ms | 1.97 ms |
| `z^3+c` | blank | 1.74 ms | 1.71 ms |
| `z^3+c` | `0` | 6.90 ms | 2.18 ms |

**Cause:** `UserKernel::start` evaluates the initial value once for every group of pixels through `Program::evaluate` in [vm.rs](../../../crates/xaos-core/src/formula_compiler/vm.rs) (near line 280). That function always builds a `Machine` with 256 registers and clears them: 32 KB for eight lanes. `Program::iterate` already picks 16, 64 or 256 registers from what the program needs. The existing benchmark `user_formula_frame_speed` passes a blank initial value, which is why this went unseen.

**Fix:** make `evaluate` choose the register count as `iterate` does. This is the change that was measured:

```rust
    pub fn evaluate<const L: usize>(
        &self,
        start: Lanes<L>,
        z: Lanes<L>,
        c: Lanes<L>,
        p: Lanes<L>,
        step: u32,
    ) -> Lanes<L> {
        match self.registers {
            0..=16 => self.evaluate_with::<L, 16>(start, z, c, p, step),
            17..=64 => self.evaluate_with::<L, 64>(start, z, c, p, step),
            _ => self.evaluate_with::<L, 256>(start, z, c, p, step),
        }
    }

    fn evaluate_with<const L: usize, const R: usize>(
        &self,
        start: Lanes<L>,
        z: Lanes<L>,
        c: Lanes<L>,
        p: Lanes<L>,
        step: u32,
    ) -> Lanes<L> {
        let mut m = Machine::<L, R>::new(self, start, c);
        m.regs[usize::from(REG_Z)] = z;
        m.regs[usize::from(REG_P)] = p;
        m.set_step(step);
        m.run(&self.setup);
        m.run(&self.body);
        m.regs[usize::from(self.result) & (R - 1)]
    }
```

The three ranges now appear in `iterate`, `iterate_with_slope` and `evaluate`. Leave that as it is unless a shared helper turns out shorter and no slower.

**Optional second step, measure before keeping it:** about 0.4 ms of the gap remains. When the initial value is a constant, as `0` is, the result could be computed once in `UserFormula::compile` and `UserFormula::start` could return it without running a program. Keep it only if the frame time drops and the code stays small. Record the result either way.

**Tests to add:**

- **Correctness**, in [formula_compiler/tests.rs](../../../crates/xaos-core/src/formula_compiler/tests.rs): an initial value must give the same bits whatever register count it gets. Build three initial expressions that need at most 16, between 17 and 64, and more than 64 registers. Each distinct constant takes a register, so `sin(c*1.01)+sin(c*1.02)+…` with 2, 20 and 70 terms does it, within the limits of 1,024 bytes and 256 operations. For each, compare `UserFormula::start` at a few points with one lane, four and eight, and against the same expression evaluated as a formula by `UserFormula::step`. Check that the three expressions really land in the three ranges, for example by asserting on a `#[cfg(test)]` accessor for the register count.
- **Speed:** extend the ignored benchmark `user_formula_frame_speed` in [fractal/formula.rs](../../../crates/xaos-core/src/fractal/formula.rs) (line 270) to run each formula with initial `0` as well as blank, so the next slowdown of this kind is seen.

**Done when:** the correctness test passes, the benchmark is run before and after on an idle machine and both results are recorded here, and `./dev test formula` passes. Add the measurement to the [results](#results) of the formula plan too.

**Done (2026-12-24):** `evaluate` picks 16, 64 or 256 registers as `iterate` does, and a constant initial value such as `0` is now computed once when the formula is compiled. The new test `initial_values_give_the_same_bits_with_any_number_of_registers` uses 2, 10 and 40 terms, which need 0–16, 17–64 and more registers (20 terms already need 83, not the 17–64 guessed above). It couldn't fail before the fix, because the old code always used 256 registers. `user_formula_frame_speed` now runs each formula with a blank initial value and with `0`. Full 800×600 frames at 500 iterations, release build in a scratch copy, two alternating rounds each, ms:

| Formula, initial `0` | Before | Registers chosen | Also folded | Blank initial value |
| --- | --- | --- | --- | --- |
| `z^2+c` | 7.16–7.73 | 2.35–2.38 | 2.10 | 1.91–2.14 |
| `z^3+c` | 7.22–7.25 | 2.73–2.79 | 2.45–2.54 | 2.26–2.31 |
| Default formula | 17.00–17.85 | 7.81–7.99 | 7.51–7.67 | 6.53–7.07 |
| `(z^5)+((0.8+0.4i)*(z^4))+z+c` | 13.49–14.39 | 3.60–3.72 | 3.05–3.14 | 2.48–2.59 |
| `sin(z)+c` | 7.10–7.57 | 3.62–3.71 | 3.43–3.44 | 2.78–3.09 |

Before the fix, zoom frames with `0` also evaluated 2–5% fewer pixels, because slow frames make the engine guess more. A gap of 0.2 to 0.6 ms to a blank initial value remains and was not investigated.

### Fix: the formula gallery works every frame

**Grade:** read.

**Problem:** while the Fractal tab of the Inspector is open, two pieces of work run on every frame although their results never change:

- **A palette of 65,536 colors is built.** `warm_thumbnails` in [formula_section.rs](../../../crates/xaos-gui/src/gui/inspector/formula_section.rs) (line 96) calls `TrueColorPalette::xaos_default()` at its top. `main` returned early when every thumbnail existed, and the branch removed that return because the thumbnail of a user formula can change.
- **The default formula is compiled.** `SessionController::user_formula` in [session.rs](../../../crates/xaos-core/src/nav/session.rs) (line 1285) compiles `UserFormula::DEFAULT_FORMULA` whenever no user formula is active or remembered, which is the normal state of a new session. The gallery calls it every frame (line 223 of `formula_section.rs`).

**Fix:**

1. In `warm_thumbnails`, build the palette only when a thumbnail is missing. Declare `let mut palette = None;` and use `palette.get_or_insert_with(TrueColorPalette::xaos_default)` where `render_formula_thumbnail` is called.
2. Add `Formula::default_user()` to [fractal/formula.rs](../../../crates/xaos-core/src/fractal/formula.rs). It returns a clone of a formula compiled once and kept in a `static` `std::sync::OnceLock<Formula>`. Cloning a `Formula` copies an `Arc`, not the program. The core must stay free of dependencies, and `OnceLock` is in the standard library and works in the browser build.
3. Use it in `SessionController::user_formula`, and in [commands.rs](../../../crates/xaos-gui/src/commands.rs) (line 1441), which builds a whole `SessionController` to read two names of the default formula.

**Test to add** in the tests of `fractal/formula.rs`: two calls of `SessionController::new().user_formula()` return formulas that share one allocation.

```rust
#[test]
fn the_default_user_formula_is_compiled_once() {
    let (a, b) = (SessionController::new().user_formula(), SessionController::new().user_formula());
    let (Formula::User(a), Formula::User(b)) = (a, b) else {
        panic!("the default is a user formula");
    };
    assert!(Arc::ptr_eq(&a, &b));
}
```

The palette change has no natural unit test. Read the function after the change and confirm the palette is built only on the path that renders a thumbnail.

**Done when:** the test passes, `./dev check`, `./dev lint`, `./dev web-check` and `./dev web-build` pass, and the maintainer has these steps: `./dev run`, open the Fractal tab, check that every thumbnail appears, type a formula and apply it, and check that the User card's thumbnail changes.

**Done (2026-12-24):** `Formula::default_user` keeps the compiled default in a `OnceLock`, and `SessionController::user_formula` and the command registry use it. The new test failed before `user_formula` used it and passes after. `warm_thumbnails` builds the palette only when it renders a thumbnail. Not yet tried in a window. `commands.rs` and `formula_section.rs` have drifted from rustfmt too, so they were edited by hand.

### Checks after the fixes

Run these after the last fix and record the results here:

- `./dev check` and `./dev lint`
- `./dev test --release` and `./dev bench`, because `standard.rs` and the interpreter changed
- `./dev web-check` and `./dev web-build`, because shared interface code changed
- `./dev docs`, because this plan gains results

Then update the status line at the top of this plan.

**Results (2026-12-24, all four fixes in place):** `./dev check` passed: 295 core tests with 4 ignored, 105 desktop, 16 and 18 export. `./dev lint` passed after one loop in the new register test was rewritten for Clippy. `./dev test --release`, `./dev web-check` and `./dev web-build` passed. `./dev bench` medians: four-lane throughput 1,297.5 Miter/s, perturbation at `1e-40` 1.16 ms, continuous zoom 0.68 ms per frame, within the noise measured under the first fix.

### Manual checks before merging

**Result (reported 2026-12-26, after the merge):** the maintainer did checks 1 to 3 and they look good, and that the browser checks look ok. Further browser work is in the [browser plan](../browser-platform.md#remaining-work).

These checks are the maintainer's, after the fixes and before the branch goes into `main`. Start with `./dev run --zoom-to -0.7451580912923720817985245806515183082177268321 -0.1125749429183770344951578017081572097495400151 5e-38`.

1. **Deep zoom:** let the command finish, then zoom in and out and rotate. Look for blocks, seams, speckles, wrong colors and slow stretches.
2. **Ordinary zoom:** try Mandelbrot, Burning Ship, Newton and a Julia set. Pan and resize.
3. **User formula:** enter `z^3-z+c`, undo and redo, save and reopen the scene, and open its copied link. Play the 4.0 tutorial.
4. **Browser:** run `./dev web`, open <http://127.0.0.1:8080>, repeat step 2, then enter a user formula, undo and redo. To test loading, drop a scene saved on desktop onto the canvas.

### What the merge should know

The branch mixes the user formula feature with changes to the built-in formulas: how zoom passes are shared between threads, quadratic BLA skips, the cycle-detection fix and the black canvas before a new scene. A regression from those would show in ordinary zooming of built-in formulas and would be hard to trace to one commit in a branch this size. Manual checks 1 and 2 of the [manual checks](#manual-checks-before-merging) cover it, so don't skip them because user formulas look right.

### Ideas that were tried and dropped

- **Ignoring finished lanes in the interpreter's escape test.** Once one lane of a group escapes, the interpreter in `vm.rs` takes its slower per-lane path on every later iteration. Counting a finished lane as inside (`inside &= (norm[lane] < bailout_sq) | !active[lane]`) gave no gain: five user formulas at 800×600 and 500 iterations measured 28.9, 51.5, 34.5, 11.4 and 5.2 ms before and 29.9, 53.4, 33.7, 11.7 and 5.2 ms after, within noise or slightly worse. Dropped.
- **Sending low Mandelbrot bailouts to the general kernel.** Choosing `FormulaEvaluator::Kernel` when the squared bailout is below 4 still left 438 of 19,200 points different at 0.9, because the general kernel has the same weakness. Dropped in favor of the per-step path above.

### Follow-up plans from the review

None of these blocks the merge.

| Plan | Holds |
| --- | --- |
| [User formula follow-ups](user-formula-follow-ups.md) | Imported files and links that carry a bad or missing formula, error messages, thumbnails on the interface thread, translations and editor details |
| [Formula refinements](../formula-refinements.md) | Low bailouts in the general kernels, cycle detection in batches, copies and rebuilds of skip tables, duplicated code and stale comments |
| [Confidence in deep zoom for user formulas](../user-formula-deep-zoom-confidence.md) | The cost of the tests, the unexplained error bounds, wider automatic checks and the question of one deep-zoom engine or two |

## Outside this plan

Formula files such as `.ufm` and `.frm`, declared parameters and custom coloring belong to [formula file compatibility](../formula-file-compatibility.md).
