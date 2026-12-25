# Autodiff perturbation compiler

- **Status:** Planned (phases 1–3 are [phase 3 of the user formula compiler](complete/user-formula-compiler.md#phase-3-perturbation))
- **XaoS references:** None (major capability beyond upstream XaoS and Gnofract 4D)
- **Dependencies:** [Formula engine and fractal library](complete/formula-engine-and-fractal-library.md) (`ReferenceOrbit`, `BlaTable`, `RealBlaTable`, `OrbitWorker`), [User formula compiler](complete/user-formula-compiler.md) (`FormulaIr`), [GPU compute backend](gpu-compute-backend.md) (WGSL `df64` / `FloatExp32` compute backend, phase 4 only)
- **Target modules:** `crates/xaos-core/src/formula_compiler/{bigfixed_vm,delta_ir,autodiff_bla,wgsl_codegen}.rs`
- **Cargo features:** Pure `std` in `xaos-core` (zero external deps); optional `jit` (native code from the formula compiler) and `gpu-compute` (`wgpu` runtime shader compilation)

## Scope and motivation

Getting `1e-250` deep zoom currently requires hand-deriving three separate pieces of mathematics for every formula:

1. The high-precision `BigFixed` reference-orbit step $f(Z_n, C)$
2. The cancellation-free perturbation delta recurrence $\delta z_{n+1} = f(Z_n + \delta z_n, C + \delta c) - f(Z_n, C)$
3. The derivative / Jacobian bounds for Bilinear Approximation (BLA) and Analytic Distance Estimation (DE)

Because `xaos-core` **already** has `BigFixed` scratch ops, `OrbitWorker`, and **non-conformal $2 \times 2$ real-matrix BLA** (`RealBlaTable`, built for `Mbar` and `BurningShip`), extending the [formula compiler plan](complete/user-formula-compiler.md)'s `FormulaIr` with **symbolic finite-difference rewriting + forward-mode automatic differentiation** lets users type a formula, or open one from a [formula file](formula-file-compatibility.md), and immediately zoom to `1e-250` with BLA skipping, DE shading, and GPU acceleration.

## Mathematical and compiler pipeline

> **Changed on 2026-12-23:** Tests showed that the difference rules per operation below give wrong pixels near critical points away from zero. Polynomials use [coefficients computed in high precision](complete/user-formula-compiler.md#perturbation) instead, in the order given in [phase 3 of the formula compiler](complete/user-formula-compiler.md#phase-3-perturbation). Treat the `delta_ir.rs` section and the matching roadmap phase as superseded for polynomials.

```mermaid
flowchart LR
    Src["Inline or file formula"] --> IR["Typed FormulaIr"]
    IR --> Check{"Perturbability Analyzer"}
    Check -->|"Safe (analytic / fold / rational)"| BF["BigFixed Reference VM (OrbitWorker)"]
    Check -->|"Safe"| Diff["Symbolic Delta Rewrite -> DeltaIr"]
    Check -->|"Discontinuous (floor / trunc / etc.)"| Fall["Fallback: f64 / df64 / per-pixel BigFixed"]

    Diff --> AD["Forward-Mode 2D Dual Autodiff"]
    BF -->|"ReferenceOrbit (Z_n)"| AD
    AD -->|"Cauchy-Riemann?"| Bla["BlaTable (C) or RealBlaTable (R 2x2)"]
    Diff --> SIMD["4-wide f64 SIMD VM (default)"]
    Diff -.->|"optional jit"| JIT["Native JIT"]
    Diff -.->|"optional gpu-compute"| WGSL["Runtime WGSL (f32 / FloatExp32)"]
```

### `BigFixed` reference-orbit VM (`bigfixed_vm.rs`)

Executes `FormulaIr` over a pre-allocated slab of reusable `BigFixed` scratch registers on `OrbitWorker` (zero heap allocations per iteration, extending `BigFixedComplexScratch` to arbitrary IR register counts). Produces the exact same `ReferenceOrbit` structure consumed by built-in formulas, supporting incremental `extend_cancellable` when `max_iterations` grows.

### Symbolic finite-difference cancellation (`delta_ir.rs`)

Naively computing $f(Z + \delta z, C + \delta c) - f(Z, C)$ in `f64` suffers catastrophic cancellation when $\lvert \delta z \rvert \ll \lvert Z \rvert$. Instead, `delta_ir.rs` transforms every SSA node $v$ in `FormulaIr` over $`(\mathrm{Re}, \mathrm{Im})`$ into a pair $(V, \delta v)$ and algebraically cancels all pure-$`V`$ reference terms before emitting code:

| Primitive | Rewritten Delta Rule | Guard / Radius Constraint |
| --- | --- | --- |
| Addition / Subtraction | $\delta(u \pm v) = \delta u \pm \delta v$ | Exact |
| Multiplication | $`\delta(u v) = U\,\delta v + V\,\delta u + \delta u\,\delta v`$ | Exact |
| Integer power $z^p$ | Factored binomial expansion $(Z + \delta z)^p - Z^p$ | Exact |
| Complex conjugation | $\delta(\bar{z}) = \overline{\delta z}$ | Non-conformal → `RealBlaTable` |
| Fold / absolute value | $`\mathrm{diffabs}(A, b) = \lvert A + b \rvert - \lvert A \rvert`$ | Record fold-axis bound $r_z \le \lvert A \rvert$ |
| Rational quotient $N / D$ | $`\delta(N/D) = \dfrac{D\,\delta N - N\,\delta D}{D(D + \delta D)}`$ | Record pole bound $r_z \le \alpha \lvert D \rvert$ |
| Analytic (`exp`, `sin`, `cos`) | Addition theorems: $`\delta e^z = e^Z \mathrm{expm1}(\delta z)`$; $\delta \sin z = \sin Z(\cos \delta z - 1) + \cos Z \sin \delta z$ | Exact using `expm1` / `cos - 1` identities |

Every synthesized `DeltaIr` node also supports automatic **rescaled lowering** ($u = \delta z / s$ on CPU `f64` below `1e-130`, and `FloatExp32` on GPU below `1e-17`).

### Forward-mode autodiff for BLA and analytic DE (`autodiff_bla.rs`)

Along each reference-orbit point $Z_n$, evaluates a 5-component real dual tuple `(val, ∂/∂x, ∂/∂y, ∂/∂c_x, ∂/∂c_y)` across `FormulaIr`:

- Directly populates `xaos-core`'s existing **`RealBlaTable`** with exact $2 \times 2$ real Jacobians $(A_n, B_n) \in \mathbb{R}^{2\times 2}$ and validity radii bounded by the minimum of linearization curvature, fold-axis distances ($\lvert Z_r \rvert, \lvert Z_i \rvert$), and denominator pole distances ($\lvert D_n \rvert$).
- **Automatic conformal promotion:** If the formula is statically known holomorphic (no `abs`, `conj`, `real`, `imag`, or non-holomorphic branches), automatically promotes to the smaller, faster complex **`BlaTable`** ($\mathbb{C}$) and doubles Julia merge safety (`0.98`).
- **Universal Analytic DE:** Steps the running $2 \times 2$ Jacobian matrix along pixel orbits (using singular-value / Frobenius norm bounds) to enable smooth Distance Estimation shading on custom formulas.

### Multi-target lowering (`wgsl_codegen.rs`)

Lowers the single `DeltaIr` into all three execution backends:
1. **Pure-`std` 4-wide `[f64; 4]` SIMD VM** (desktop + WASM default)
2. **Native JIT** (`jit` feature, desktop, using the generator chosen in the [formula compiler plan](complete/user-formula-compiler.md#code-generator-bakeoff))
3. **Runtime WGSL shaders** (`gpu-compute` feature, [GPU compute plan](gpu-compute-backend.md)) compiled on demand via `wgpu::Device::create_shader_module` for both `f32` and `FloatExp32` perturbation+BLA

## Non-perturbable fallback classification

A static analyzer over `FormulaIr` classifies formulas into three tiers and displays a status badge in the formula compiler plan's Formula Editor:

| Tier | Examples | Execution Strategy |
| --- | --- | --- |
| **Conformal Perturbable** | `z^2 + c`, `z^5 + c`, `z^3 + z^2 + c`, `sin(z) + c`, Magnet | `BigFixed` orbit + `DeltaIr` + conformal `BlaTable` ($\mathbb{C}$) + Analytic DE |
| **Real Perturbable** | `conj(z)^2 + c`, Burning Ship, Buffalo, Celtic, Celtic/Barnsley variants | `BigFixed` orbit + `DeltaIr` (`diffabs`) + `RealBlaTable` ($\mathbb{R}^{2\times 2}$) |
| **Non-Perturbable** | `floor`, `trunc`, `round`, modulo folds, unbounded data-dependent branches | `f64` / `df64` up to `~1e-13`, with optional slow per-pixel `BigFixed` mode |

## Proposed modules

- `crates/xaos-core/src/formula_compiler/bigfixed_vm.rs` — Zero-alloc `BigFixed` register-bank VM for `OrbitWorker`.
- `crates/xaos-core/src/formula_compiler/delta_ir.rs` — Symbolic finite-difference cancellation pass and rescaled `DeltaIr` builder.
- `crates/xaos-core/src/formula_compiler/autodiff_bla.rs` — Forward-mode 2D dual evaluator populating `BlaTable`/`RealBlaTable` and analytic DE bounds.
- `crates/xaos-core/src/formula_compiler/wgsl_codegen.rs` — Pure-`std` text emitter translating `DeltaIr` → WGSL (`f32` and `FloatExp32`).
- Integration: `PixelEvaluator::CompiledPerturbed` inside `fractal/` and status badge + toggle in `formula_editor.rs` (formula compiler plan).

## Phased implementation roadmap

Take phases 1–3 through once for formulas that need only addition, subtraction, multiplication and folds, because `BigFixed` has no other operations yet. Division, `exp`, `sin` and `cos` need high-precision versions first, which is extra work that the phases below don't list. The [formula compiler plan](complete/user-formula-compiler.md#perturbation) shows which formulas fall into each group.

1. **Phase 1 — `BigFixed` Reference VM & Perturbability Classifier:** Execute `FormulaIr` on `OrbitWorker` with zero per-iteration allocations; classify user formulas as Conformal, Real, or Non-Perturbable.
2. **Phase 2 — Symbolic `DeltaIr` & 4-Wide SIMD Delta VM:** Implement algebraic cancellation rules (`+`, `*`, `^p`, `conj`, `diffabs`, `/`, `sin`/`cos`/`exp`), Zhuoran rebasing, and automatic rescaling below `1e-130`.
3. **Phase 3 — Forward-Mode Autodiff BLA & Analytic DE:** Wire 2D dual evaluation into `BlaTable`/`RealBlaTable` and generalized DE shading.
4. **Phase 4 — Native JIT & Runtime WGSL Lowering:** Emit native machine code (through the formula compiler's `xaos-jit` crate) and dynamic WGSL shaders (`gpu-compute`, [GPU compute plan](gpu-compute-backend.md)).

## Testing and verification

- **Ground-truth parity at `1e-180`:** Compile user-typed strings for `z^2 + c`, `z^5 + c`, `(re(z) - i*im(z))^2 + c`, `(abs(re(z)) + i*abs(im(z)))^2 + c`, and Magnet 1; assert synthesized `DeltaIr` + autodiff BLA matches direct per-pixel `BigFixed` evaluation across test grids.
- **Built-in parity:** Verify compiled `z^2 + c` matches hand-written `PerturbationEvaluator` throughput within 1.5–2× (VM) / ~1.1× (native JIT / WGSL).
- **Fallback safety:** Confirm discontinuous formulas (`floor(z) + c`) are classified Non-Perturbable with zero crashes or bogus BLA skips.
