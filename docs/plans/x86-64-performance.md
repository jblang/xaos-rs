# Speed on x86-64

- **Date:** 2026-12-28
- **Status:** Planned
- **Baseline commit:** `1c96a6c` on `zoom-refinements`
- **Scope:** Make calculation faster on Intel and AMD processors, first by using AVX2 where the processor has it. The speed there has never been measured. All tuning so far was done on an Apple M3. This plan takes over [step 6](complete/user-formula-compiler.md#wider-vectors-on-x86-64-step-6) of the formula compiler plan and widens it to the built-in formulas and deep zoom.

## Contents

- [Starting point](#starting-point)
- [How to work from this plan](#how-to-work-from-this-plan)
- [1. Measure the current speed](#1-measure-the-current-speed)
- [2. Preview AVX2](#2-preview-avx2)
- [3. Choose how to ship it](#3-choose-how-to-ship-it)
- [4. Build it](#4-build-it)
- [5. Tune for the processor](#5-tune-for-the-processor)
- [Not planned](#not-planned)
- [Results](#results)

## Starting point

**The maintainer has two test machines.** Both have AVX2 and FMA, but not AVX-512.

| | Fedora desktop | Windows desktop |
| --- | --- | --- |
| Processor | Intel Core i5-8400 (2017) | AMD Ryzen 7 5800X3D (2022) |
| Cores | 6, one thread each | 8, two threads each |
| L3 cache | 9 MiB | 96 MiB |
| Good for | The slower computer, where a gain is felt most. Main machine for this plan | Checking that a gain isn't specific to Intel, and Windows |

The processors differ in ways that may matter. The Ryzen's cache can hide slow memory access that shows on the i5. The engine starts one worker per thread, at most 16, so the Ryzen gets two workers per core. Two threads share one core's vector units, so check there whether 8 workers are as fast as 16.

**What the code does today**, read in the source and not measured:

- **Vectors hold two `f64` values.** Native builds target the baseline x86-64 processor, which has only SSE2. Nothing in the repository sets `target-cpu` or `target-feature`. AVX2 holds four values.
- **The kernels already work in groups.** They are written as loops over arrays of four or eight points, and the compiler turns those into vector instructions. AVX2 therefore needs the same code compiled a second time, not new kernels.
- **The fast Mandelbrot kernel uses eight lanes only on ARM.** `PixelEvaluator::lanes` in [groups.rs](../../crates/xaos-core/src/fractal/groups.rs) returns four on x86-64. ARM64 has 32 vector registers, and x86-64 without AVX-512 has 16.
- **Functions such as `sin` and `exp` come from the system library.** `USE_FAST_FUNCTIONS` in [math.rs](../../crates/xaos-core/src/formula_compiler/math.rs) turns on the project's own versions only in the browser. Whether they beat the Linux library is unknown.

With twice the vector width, the calculation can at best take half the time. Expect less, because orbits in a group end at different times and other work stays the same.

## How to work from this plan

- **Decide by what a person notices.** A faster `speedtest` matters if zooming gets sharp sooner or more evenly. Always run `./dev bench zoom` too.
- **Samples must not change.** The same view must give identical bits with and without AVX2, and on every platform that does so today. Don't enable `fma`: Rust never merges a multiplication and an addition on its own, but code that asks for it would round differently.
- **Older processors must keep working.** A downloaded program must not crash on a computer without AVX2.
- **Measure on both test machines** before deciding, and compare only runs from the same one. Follow the [performance comparisons](../development.md#performance-comparisons). Shared CI machines are too noisy, but they can check that results are identical.
- **Record every result here right away**, including failed experiments.
- **Nothing here may slow down ARM or the browser.** Run `./dev bench` on the Mac before merging.

## 1. Measure the current speed

Start on the i5, then repeat it on the Ryzen. Close other programs, and run these one after the other:

```sh
./dev bench full
./dev bench zoom
./dev cargo test --release -p xaos-core function_speed -- --ignored --nocapture
./dev cargo test --release -p xaos-core formula_speed -- --ignored --nocapture
./dev cargo test --release -p xaos-core user_formula_frame_speed -- --ignored --nocapture
```

Also look at where the time goes in an ordinary zoom and in a deep one, for example with `perf` on Linux. If calculating points isn't the largest part, wider vectors won't help much, and that part should come first.

**Done when:** the numbers are in [results](#results), and the most expensive functions are named.

## 2. Preview AVX2

Run the same commands with AVX2 turned on for the whole program. This needs no change to the code. The separate folder keeps the normal build.

```sh
export RUSTFLAGS="-C target-feature=+avx2" CARGO_TARGET_DIR=target/avx2
```

In PowerShell on Windows:

```powershell
$env:RUSTFLAGS = "-C target-feature=+avx2"; $env:CARGO_TARGET_DIR = "target/avx2"
```

Then run the tests with the same settings, `./dev test --release`, because they compare many samples with stored or exact values.

The preview can be better or worse than a finished version. It also speeds up code that a finished version may leave alone, such as colors and filters. If a kernel gains nothing, check in the assembly whether the compiler used the wide registers (`ymm`) at all.

**Done when:** both runs are compared per row. **Stop here if AVX2 isn't clearly faster.**

## 3. Choose how to ship it

The maintainer decides this after step 2.

| Way | Advantage | Cost |
| --- | --- | --- |
| **Choose at run time (recommended if the gain is clear)** | One program that is fast on new processors and works on old ones | One `unsafe` call for each entry point, and a slightly larger program |
| A second download for newer processors | No `unsafe` code | Users must know their processor. The wrong choice crashes |
| Only document the build flag | No code | Helps only people who build it themselves |

**Why `unsafe`:** calling a function that was compiled for AVX2 crashes on a processor without it. The compiler can't know that the program checked first, so the call must say so. The [unsafe code rule](../development.md#unsafe-code-and-threads) allows `unsafe` in `xaos-core` only in the worker pool. It needs the maintainer's agreement and an update before step 4.

## 4. Build it

- **Compile the hot loops twice.** Put them in functions marked `#[target_feature(enable = "avx2")]`, and call those when `is_x86_feature_detected!("avx2")` is true. Both are in the standard library, so the core keeps having no dependencies.
- **Find the right level.** The choice must be made outside the loop over iterations. Per group of points is simplest. Per row avoids more calls but reaches into the zoom code. Only code that is inlined into the marked function is compiled for AVX2, so check the assembly.
- **Candidates**, in the order that step 1 suggests:
  - the fast Mandelbrot kernel and the other built-in kernels (`evaluate_4_samples` and `evaluate_8_samples` in [fractal/](../../crates/xaos-core/src/fractal/mod.rs))
  - perturbation (`evaluate_4_samples_unscaled` in [perturbation.rs](../../crates/xaos-core/src/fractal/deep/perturbation.rs))
  - user formulas (`iterate_with` in [vm.rs](../../crates/xaos-core/src/formula_compiler/vm.rs))
- **Keep it contained.** Put the check and all `unsafe` calls in one small module, as the [rule on complexity](../development.md#complexity-must-earn-its-place) asks.
- **Test:** on x86-64, run both versions on the same points for every formula, with and without auxiliary data and cycle detection, and require identical bits. CI runs this on Linux and Windows. The test must say so if the processor has no AVX2, so that it can't pass without checking anything.

**Done when:** the finished version keeps most of the gain from the preview, the samples are identical, and the maintainer has tried zooming on both machines.

## 5. Tune for the processor

Try these separately, and drop what doesn't help:

- **Eight lanes for the fast Mandelbrot kernel** with AVX2. Two registers would hold each value, and there are only 16.
- **Padding partly filled groups** for that kernel. See [the formula refinements](formula-refinements.md#eight-lanes-as-a-stand-in-for-a-property).
- **The project's own `sin`, `exp` and so on** instead of the system library, if `function_speed` shows that they are faster. They give slightly different values, so this would change pictures and needs the maintainer's agreement.

## Not planned

- **AVX-512:** neither test machine has it, so nothing could be measured.
- **FMA:** it is faster but rounds differently, so pictures would depend on the processor.
- **Kernels written by hand with processor instructions:** consider them only if the compiler fails to use the wide registers. They would be a second copy of the mathematics.
- **Native code for user formulas:** [deferred](complete/user-formula-compiler.md#native-code) for all processors.

## Results

None yet.
