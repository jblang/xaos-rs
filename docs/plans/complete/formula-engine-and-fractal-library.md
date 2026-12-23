# Formula engine and fractal library

- **Status:** Completed
- **XaoS references:** `src/engine/formulas.cpp`, `docalc.h`, `calculate.h`, `fractal.cpp`, `plane.cpp`, `julia.cpp`, `subwindow.cpp`, `include/fractal.h`, `include/formulas.h`, `include/plane.h`
- **Dependencies:** Current `xaos-rs` core, [Desktop studio and localization](desktop-gui-and-i18n.md) (UI expansion)
- **Target modules:** `crates/xaos-core/src/fractal/`, `crates/xaos-desktop/src/gui/inspector/formula_section.rs`
- **Cargo features:** default (pure `std`), optional `simd` (`wide` or `pulp`)

## Scope and XaoS legacy baseline

`xaos-rs` currently implements only the standard Mandelbrot set (`z^2 + c`). XaoS ships **31 built-in formulas**, Mandelbrot↔Julia duality, initial $z_0$ perturbation (`bre, bim`), a fast live Julia preview subwindow, and **7 complex plane transformations**:

- **Multibrots (6):** `mandel`, `mandel3`, `mandel4`, `mandel5`, `mandel6`, `mandel9`
- **Newton (2):** `newton`, `newton4`
- **Barnsley (4):** `barnsley`, `barnsley2`, `barnsley3`, `symbarn`
- **Classic / Rational Escape-Time (11):** `octo`, `phoenix`, `magnet`, `magnet2`, `trice`, `catseye`, `mbar` (Mandelbar/Tricorn), `mlambda`, `manowar`, `spider`, `beryl`
- **Geometric / IFS Escape-Time (8):** `sier`, `goldsier`, `carpet`, `carpet4`, `koch`, `hornflake`, `circle7`, `clock`
- **Complex Planes (7):** `mu`, `1/mu`, `1/(mu+0.25)`, `lambda`, `1/lambda`, `1/(lambda-1)`, `1/(mu-1.40115)`
- **Modes & Parameters:** Mandelbrot ↔ Julia switch with complex seed `(pre, pim)`, initial $z_0$ offset (`z0_offset`, i.e., XaoS's `bre, bim` — renamed to avoid confusion with deep-zoom perturbation theory), configurable bailout radius, and fast live Julia subwindow (`julia.cpp` + `subwindow.cpp`).

### Legacy limitations in XaoS

- Relies on global mutable structs (`cfractalc`, `cformula`, `cursymmetry`) and massive C preprocessor re-inclusion (`docalc.h`).
- `plane.cpp` maps poles near `|x| + |y| < 1e-6` to `INT_MAX`, causing overflow/nan artifacts rather than returning clean singular samples.
- No perturbation theory for non-Mandelbrot formulas (Multibrots, Mandelbar, Julia sets, Burning Ship).
- `julia.cpp` renders only into `SMALLITER` (8-bit) buffers with a crude single-threaded circle-mask heuristic.

## Modernized design and improvements

- **Zero-global-state `FractalSpec`**: Every frame receives an immutable `FractalSpec` containing `formula: FormulaId`, `mode: FractalMode` (`Parameter` or `Julia { seed_re: BigFixed, seed_im: BigFixed }`), `plane: PlaneTransform`, `z0_offset: (f64, f64)`, `bailout_sq: f64`, `max_iterations: u32`, and `use_periodicity: bool`.
- **Enum-dispatched `FormulaKernel` (no macro soup, no dyn-dispatch in inner loops)**: Specialized generic loops parametrized over formula traits/const generics allow LLVM to inline and auto-vectorize each formula cleanly into 4-wide `[f64; 4]` lockstep SIMD.
- **Generalized symmetry metadata (`SymmetrySpec`)**: Replaces XaoS's fixed `out[OUTCOLORING + 1]` table with declarative rules covering both **1D axis mirrors** (real-axis `y = 0`, imaginary-axis `x = 0`) and **2D 180° origin point reflection** ($`f(-x, -y) = f(x, y)`$), which halves work for Julia sets and `mandel3`/`carpet` views, evaluated dynamically against the active formula, plane, mode, and `z0_offset`.
- **Convergent fractals (`newton`, `newton4`)**: Stop when $|z_{n+1} - z_n|^2 < \epsilon$ rather than escaping bailout, recording the converged **root index** (and fractional convergence smoothing) inside `FractalSample` / `SampleAux` so Newton basins color distinctly and smoothly.
- **Extended deep-zoom perturbation & BLA** *(active for `PlaneTransform::Mu`; disabled automatically on non-`Mu` planes)*: Reuse `ReferenceOrbit`, Zhuoran rebasing, rescaling (`1e-130`), and `BlaTable` for:
  - **Multibrots** $z^p + c$ ($p = 2, 3, 4, 5, 6, 9$) via binomial delta expansion, with **degree-$`p`$ smooth coloring** (dividing by $\log_2(p)$ instead of hardcoding degree 2).
  - **Mandelbar** $\bar{z}^2 + c$ (conjugate perturbation step).
  - **Julia sets** (identical recurrence to Mandelbrot with $\delta c = 0$ — actually *faster* and needs no $c$ term in BLA!).
  - **Burning Ship** (bonus modern fractal, `( |Re(z)| + i|Im(z)| )^2 + c`, using cancellation-free `diffabs(a, b) = |a + b| - |a|` in perturbation and a **non-conformal 2×2 real Jacobian BLA** with 4 real entries instead of 2 complex `A, B`).
- **Singularity-safe complex planes**: `PlaneTransform::apply(x, y)` guards denominators with `z_mag2 < 1e-30`, returning `None` (mapped cleanly to interior/pole sentinel) instead of `INT_MAX`.
- **Modern live Julia preview**: Uses either a compact secondary `ZoomEngine` instance (e.g., 256×256 PiP sharing `WorkerPool`) or a fast 4-wide SIMD Julia kernel so moving the cursor in Mandelbrot mode updates the Julia preview at 60 FPS with full truecolor and smooth coloring.

```mermaid
flowchart LR
    Coord["Pixel offset (dx, dy)"] --> Rot["Optional rotation inverse"]
    Rot --> Plane["PlaneTransform::apply (pole-safe)"]
    Plane --> Dispatch{"FormulaKernel & Mode"}
    Dispatch -->|"f64 SIMD"| Std["4-wide lockstep kernel + periodicity"]
    Dispatch -->|"deep zoom"| Pert["ReferenceOrbit + BLA + Zhuoran rebase"]
    Std --> Out["FractalSample (+ optional SampleAux)"]
    Pert --> Out
```

## Recommended Rust crates and alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| Complex arithmetic | **Pure `std` SoA (`[f64; 4]` re/im arrays)** | default | Avoids AoS layout of `num-complex`, enabling clean NEON/AVX2 auto-vectorization and matching existing `src/mandelbrot/standard.rs`. |
| Explicit portable SIMD | Optional **`wide`** or **`pulp`** | `simd` | Use only if auto-vectorization misses patterns on complex formulas (e.g., `newton`, `magnet`). `wide` offers ergonomic `f64x4`; `pulp` adds runtime CPU feature dispatch (AVX-512/AVX2/NEON). |
| Benchmarks & properties | **`criterion`**, **`proptest`** | `dev-dependencies` | Benchmark 4-wide vs. scalar kernels and property-test plane mappings and symmetry invariants. |

## Proposed Rust architecture and APIs

Replace `src/mandelbrot/` with `src/fractal/` (keeping a thin `pub mod mandelbrot` re-export during migration):

- `src/fractal/mod.rs` — `FormulaId`, `FractalMode`, `FractalSpec`, `FormulaMeta` (default viewport, name, shortname, `supports_perturbation`, `supports_btrace`, `supports_julia`, `has_periodicity`), `PixelEvaluator` enum.
- `src/fractal/plane.rs` — `PlaneTransform` enum (`Mu`, `InvMu`, `InvMuPlusQuarter`, `Lambda`, `InvLambda`, `InvLambdaMinusOne`, `InvMuMinusFeigenbaum`) with scalar + 4-wide `apply_4` and singularity guards.
- `src/fractal/kernels/` — Grouped formula implementations:
  - `multibrot.rs` (`mandel`, `mandel3..6`, `mandel9`, plus bonus `burning_ship`)
  - `newton.rs` (`newton`, `newton4`)
  - `barnsley.rs` (`barnsley`, `barnsley2`, `barnsley3`, `symbarn`)
  - `classic.rs` (`octo`, `phoenix`, `magnet`, `magnet2`, `trice`, `catseye`, `mbar`, `mlambda`, `manowar`, `spider`, `beryl`)
  - `geometric.rs` (`sier`, `goldsier`, `carpet`, `carpet4`, `koch`, `hornflake`, `circle7`, `clock`)
- `src/fractal/symmetry.rs` — `SymmetrySpec` driving `pair_symmetric_slots` and `btrace` halving.
- `src/fractal/perturbation.rs`, `bla.rs`, `orbit.rs` — Generalized over `PerturbableFormula` (`Mandelbrot`, `Multibrot(u32)`, `Mandelbar`, `BurningShip`) and `Julia` mode (`dc = 0`).
- `src/fractal/julia_preview.rs` — Fast live Julia preview controller sharing the main `WorkerPool`.

Integration points:
- `ZoomEngine` holds `spec: FractalSpec` instead of `MandelbrotConfig`.
- `Viewport` stores formula-specific default bounds from `FormulaMeta::default_view`.
- `btrace` enables itself when `meta.supports_btrace && spec.plane == PlaneTransform::Mu` and active coloring supports uniform-band fills.

### UI integration

- Registers formula switching, plane transform, Mandelbrot↔Julia toggle, and Julia Explorer commands in the [desktop studio plan](desktop-gui-and-i18n.md)'s `CommandRegistry`.
- Plugs `src/gui/inspector/formula_section.rs` into the desktop studio plan's **`Fractal` Inspector tab** via `InspectorRegistry` (thumbnail-backed 31-formula gallery, plane transform & `z0_offset` controls, Julia seed input) and registers the live interactive **Julia Explorer (PiP or Split View)** + **Orbit Inspector** via `CanvasOverlay`.

## Implementation phases

1. **Refactor core abstraction**: Introduce `FractalSpec`, `FormulaId`, `PlaneTransform`, and `SymmetrySpec`; migrate existing Mandelbrot + perturbation engine behind the new interface with zero behavior regression.
2. **Add all 7 complex plane transforms** with singularity guards and real-axis symmetry integration.
3. **Implement all 30 remaining XaoS formulas** in grouped kernel modules (`multibrot`, `newton`, `barnsley`, `classic`, `geometric`), each with scalar + 4-wide SIMD loops and smooth-escape metadata where defined.
4. **Julia mode, live explorer & `Fractal` tab**: Add `FractalMode::Julia` using `BigFixed` seeds, `z0_offset` (`bre, bim`), the live interactive Julia Explorer (PiP/Split View) + Orbit Inspector, and register `formula_section.rs` in the desktop studio plan's `Fractal` tab.
5. **Extended perturbation & BLA**: Enable perturbation theory for Julia sets, `mandel3..9`, `mbar`, and bonus `burning_ship`.

## Testing and verification

- **Parity tests**: Compare escape iteration counts for all 31 formulas and all 7 plane transforms against sampled points computed from XaoS's exact formulas in `XaoS/src/engine/formulas.cpp` and `plane.cpp`.
- **Singularity tests**: Verify `1/mu`, `1/lambda`, `1/(mu+0.25)`, `1/(lambda-1)`, and `1/(mu-1.40115)` never emit `NaN`/`Inf` near their poles.
- **Perturbation ground-truth tests**: Validate `mandel3`, `mbar`, `burning_ship`, and deep Julia zooms against `BigFixed` ground-truth evaluation.
- **SIMD equivalence**: Confirm `evaluate_4_samples` matches `evaluate_sample` lane-for-lane for every formula kernel.
- **Performance**: Benchmark with `criterion` to verify zero regression on Mandelbrot and confirm ≥2.5× speedup from 4-wide batching on Multibrot/Barnsley/Classic formulas.
