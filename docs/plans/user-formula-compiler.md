# User formula compiler

- **Status:** Planned
- **References:** `XaoS/src/sffe/*`, `XaoS/src/formeval/*`; [Gnofract 4D (`fract4d_compiler`)](https://github.com/fract4d/gnofract4d) and [Gnofract 4D Formulas](https://github.com/fract4d/formulas)
- **Dependencies:** [Desktop studio and localization](complete/desktop-gui-and-i18n.md) (UI expansion), [Formula engine and fractal library](complete/formula-engine-and-fractal-library.md), [Coloring modes and palettes](complete/coloring-modes-and-palette-system.md), [Scripting, scenes and tutorials](complete/js-scripting-json-scenes-and-tutorials.md) (JS / JSON hooks)
- **Target modules:** `src/formula_compiler/`, `src/gui/inspector/formula_editor.rs`
- **Cargo features:** default (pure `std` frontend + IR + 4-wide SIMD VM), optional `jit` (`cranelift-jit`, `cranelift-frontend`, `cranelift-module`), optional `cli` (`ariadne`)

## Merging the branch

The compiler is being built on the `user-formula-compiler` branch. Once the [scene format](complete/javascript-scene-format.md) is in `main`, that branch takes in `main` and its conflicts are resolved there. A trial merge on 2026-12-24 found conflicts in 22 files, mostly the scene, scripting and session code, the rewritten tutorials and the documents.

- **Scene code:** keep the new format and add typed formulas to `formula` in [dictionary.rs](../../crates/xaos-core/src/scene/dictionary.rs), which rejects them for now. They must also reach the script API, recordings and the declarations.
- **Deleted files:** the old tutorials, `scene_drop.rs` and the Python converter stay deleted. Carry over what the formula branch changed in them.
- **Fixes on both branches:** `CanvasReveal` in `app.rs` was copied from `9517852` on 2026-12-24, after the maintainer saw the Mandelbrot set flash in the Barnsley tutorial. Keep the version from `main`, which also handles an interrupted frame. The zoom speed fix in `c4a9fde` is replaced by `startZoom`.
- **Documents:** both branches changed the priorities in the [roadmap](README.md). Loose end 11 comes from the formula branch and 12 to 15 from the scene format work, so keep all of them.

`./dev check`, `lint` and `web-check` passed on `d487396` of that branch on 2026-12-23. These manual checks remain, and are best done after it takes in `main`:

```bash
git worktree add --detach ../xaos-rs-formulas user-formula-compiler
cd ../xaos-rs-formulas
./dev run --zoom-to -0.7451580912923720817985245806515183082177268321 -0.1125749429183770344951578017081572097495400151 5e-38
```

1. **Deep zoom:** let the command above finish, then zoom in and out and rotate. Look for blocks, seams, speckles, wrong colors and slow stretches.
2. **Ordinary zoom:** try Mandelbrot, Burning Ship, Newton and a Julia set. Pan and resize.
3. **Typed formula:** enter `z^3-z+c`, undo and redo, save and reopen the scene, and open its copied link.
4. **Browser:** run `./dev web`, open <http://127.0.0.1:8080>, repeat step 2, then enter a typed formula, undo and redo. Saving files and copying links don't work there yet. To test loading, drop a scene saved on desktop onto the canvas.

Remove the extra checkout with `git worktree remove ../xaos-rs-formulas`.

## Scope, XaoS baseline and Gnofract 4D reference

This plan replaces XaoS's expression-only `sffe` evaluator with a unified compiler that handles **both quick inline XaoS expressions and full Ultra Fractal formula files**, starting with `.ufm` formulas and expanding cleanly to the rest of the Ultra Fractal ecosystem.

### Phased feature scope

- **Phase A — Core: Inline Expressions + Ultra Fractal `.ufm` Formula Files**
  - Inline `userformula` / `userinitial` expressions for quick live editing and XaoS parity (integrated with `.xaos.json` scenes and JS `xaos.setUserFormula(...)` from the [scripting plan](complete/js-scripting-json-scenes-and-tutorials.md), including the [browser runtime](browser-platform.md)).
  - Multi-entry **`.ufm`** files with `;` comments and sections: `global:`, `init:`, `loop:`, `bailout:`, `default:`, `switch:`, and `builtin:`.
  - Parameter & UI metadata inside `default:`: `title`, `center`, `magn`, `angle`, `maxiter`, `periodicity`, `heading`/`endheading`, and `param`/`endparam` (`caption`, `default`, `min`, `max`, `enum`, `hint`, `visible`, `enabled`).
  - Core UF language semantics:
    - Static types: `bool`, `int`, `float`, `complex`, `color` (plus fixed/dynamic arrays in later phases) with implicit widening (`int` → `float` → `complex`).
    - Critical semantic detail: **`|z|` is squared modulus** ($x^2 + y^2$), distinct from `cabs(z)` ($\sqrt{x^2 + y^2}$).
    - Control flow: `if`/`elseif`/`else`/`endif`, `while`/`endwhile`, `repeat`/`until`.
    - Built-in symbols: `#pixel`, `#z`, `#screenpixel`, `#center`, `#magn`, `#angle`, `#maxiter`, `#numiter`, `#isinside`, `#random`, `#pi`, `#e`, and `@param` references.
    - UF3/UF4 helpers: local `func` declarations, `const` values, and dynamic `visible` / `enabled` predicates (e.g., `visible = (@mode == 1)`) inside `default:` evaluated live by the `ParamSchema` UI inspector.
    - UF standard library: `real`, `imag`, `conj`, `flip`, `cabs`, `abs`, `sqr`, `sqrt`, `atan2`, trig/hyperbolic/exp/log, rounding, and power operators.
  - **`switch:` mapping:** Automatic Mandelbrot↔Julia switching transferring coordinates and `@param` seeds.

- **Phase B — Expansion: `.ucl` Coloring Algorithms & `.uxf` Transformations**
  - **`.ucl` coloring files** (`global:`, `init:`, `loop:`, `final:`, `default:` with `#index`, `#color`, `#solid`, `#gradient`), unlocking thousands of community orbit-trap, triangle-inequality, and smooth coloring algorithms.
  - **`.uxf` transformation files** (`global:`, `transform:`, `default:` rewriting `#pixel` / `#solid` before formula evaluation).

- **Phase C — Expansion: `.ugr` Gradients & UF5 `.ulb` Class Libraries**
  - **`.ugr` gradient files** imported directly into the [coloring plan](complete/coloring-modes-and-palette-system.md)'s `TrueColorPalette`.
  - **`.ulb` class libraries** (`import`, `class`, `extends`, `func`, `static func`, `new`, plug-in `param` references for UF5+ formulas such as `Standard.ulb` / `common.ulb`).

### Reference: Gnofract 4D (`fract4d_compiler`)

[Gnofract 4D](https://github.com/fract4d/gnofract4d) is a valuable open-source reference for compiling Ultra Fractal files (`.ufm`, `.ucl`, `.uxf`) outside Ultra Fractal itself:
- Clear multi-stage compiler pipeline: lex/parse → type-checked AST & symbol table → TAC/IR + optimization → code generation.
- **Fused per-pixel compilation:** Compiles `.uxf` transform + `.ufm` formula + `.ucl` coloring into a single per-pixel function so orbit traps and per-iteration color accumulators stay in registers without saving entire orbit histories.
- **Schema-driven UI:** Extracts `default:` / `param` declarations directly into GUI parameter widgets.
- Open test corpus in [fract4d/formulas](https://github.com/fract4d/formulas).

### Legacy limitations overcome

- **XaoS `sffe.cpp`:** Single expressions only, C `malloc`/`setjmp`, unoptimized tree-walk evaluator, scalar execution, terse errors.
- **Gnofract 4D `fract4d_compiler`:** Shells out to an external C compiler (`gcc`/`clang`) to build `.so`/`.dll` plugins at runtime — requiring a local C toolchain, adding startup latency, breaking WebAssembly compatibility, and relying on unsafe C codegen.

## Modernized design and improvements

- **Multiple Frontends, One Typed IR (`FormulaIr`):** Both quick inline expressions (desugared into `init:` + `loop:` + default `bailout:`) and full Ultra Fractal files (`.ufm`, `.ucl`, `.uxf`) lower into a single statically typed, SSA-friendly IR.
- **Fused Kernel Optimization:** Fuse `.uxf` transform + `.ufm` `init`/`loop`/`bailout` + `.ucl` `init`/`loop`/`final` into one IR function prior to optimization:
  - **Constant folding & algebraic identities** (`x + 0`, `x * 1`, `x * 0`, `|z|` kept squared without `sqrt`).
  - **`@param` specialization:** Specialize compile-time constant `enum` and `bool` parameters to dead-code-eliminate unused branches before codegen.
  - **Power strength reduction:** Lower integer exponents `z^2`, `z^3`, …, `z^16` to optimal multiplication/squaring sequences instead of `exp(n * log(z))`.
  - **Common subexpression elimination (CSE)** and real-valued fast paths (`is_real` tracking avoids full complex multiply for scalar-real factors).
- **Two Pure-Rust In-Process Backends (zero external C compiler!):**
  - **4-wide SIMD Register Bytecode VM (default, desktop + WASM):** Executes `FormulaIr` over flat `[f64; 4]` register pairs with lane predication/masking (falling back per-lane on divergent loops). Compiles in `< 5 ms` and runs identically on desktop and `wasm32` (`+simd128`).
  - **Cranelift Native JIT (optional `jit` feature, desktop):** Lowers `FormulaIr` straight to x86_64/ARM64 machine code in-process — matching Gnofract 4D's native speed with no `gcc`, temp files, or dynamic library loading.
- **Auto-Generated GUI Schema & Serialization:** Parsing `default:` emits a typed `ParamSchema` (`caption`, `hint`, `min`, `max`, `enum`, `visible` conditions) used directly by the [desktop studio plan](complete/desktop-gui-and-i18n.md)'s `egui` inspector and persisted inside the [scripting plan](complete/js-scripting-json-scenes-and-tutorials.md)'s `.xaos.json` scene files.
- **Deep-Zoom Policy for Arbitrary `.ufm` Formulas:** Non-perturbable `.ufm` formulas execute in `f64` SIMD/JIT down to `~1e-13`, with an opt-in slow per-pixel `BigFixed` fallback mode for deeper views and a future **symbolic perturbation hook** recognizing polynomial/analytic `.ufm` loops (`z = z^2 + #pixel`, `z = z^p + #pixel`) or `builtin:` tags to accelerate them with `xaos-rs`'s `1e-250` perturbation/BLA engine.
- **Coloring & Solid-Guessing Safety under `.ucl`:** Arbitrary `.ucl` coloring algorithms disable both `btrace` flat-band fills and integer-`iter` solid guessing by default so custom orbit-trap and continuous coloring outputs are never smeared.
- **Licensing Note (`GPL-2.0-or-later`):** Bundle only cleanly licensed open formulas (e.g., Gnofract 4D's GPL corpus); proprietary Ultra Fractal formula libraries are loaded directly from the user's own local formula directories and never redistributed with `xaos-rs`.
- **Safety & Sandboxing:** Strict caps on source size, AST depth, array allocation, and `while`/`repeat` iteration counts so untrusted community `.ufm`/`.ucl` files cannot OOM or hang the app.

```mermaid
flowchart LR
    Inline["Inline expr (XaoS)"] --> Parse["UF & Expr Parser"]
    Ufm[".ufm formula"] --> Parse
    Ucl[".ucl coloring (Phase B)"] --> Parse
    Uxf[".uxf transform (Phase B)"] --> Parse
    Parse --> TC["Type Checker + ParamSchema"]
    TC --> Fuse["Fused FormulaIr + Optimizer (@param fold, z^n, CSE)"]
    Fuse --> VM["4-wide SIMD Bytecode VM (default + WASM)"]
    Fuse -.->|"optional jit feature"| JIT["Cranelift Native JIT (desktop)"]
    TC --> UI["ParamSchema -> egui controls & .xaos.json"]
```

## Recommended Rust crates and alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| Frontend, IR & 4-wide VM | **Pure `std`** | default | Zero dependencies, full source-span tracking, exact UF semantics, clean WASM compilation. Alternatives: **`logos`** / **`chumsky`** if grammar complexity grows significantly in Phase C (`.ulb`). |
| Native JIT (desktop) | **`cranelift-jit` + `cranelift-frontend` + `cranelift-module`** | `jit` | Pure Rust, fast compilation, no LLVM dependency, safe in-process execution replacing Gnofract 4D's `gcc` shell-out. Alternative: **`inkwell`** (LLVM) for marginally tighter SIMD at much higher build/runtime cost. |
| Rich CLI Diagnostics | Optional **`ariadne`** | `cli` | Multi-span source error underlines for `.ufm`/`.ucl`/inline syntax and type errors. Alternative: **`miette`**. |
| Formula Library Indexer | **Pure `std`** lazy directory scanner | default | Scans `.ufm`/`.ucl`/`.uxf`/`.ugr` folders reading only entry headers until a formula is opened. |

## Proposed Rust architecture and APIs

- `src/formula_compiler/uf_lexer.rs` — Tokenizer supporting UF `;` comments, `#builtin` symbols, `@param` references, `|z|` norm pipes, strings, complex literals, and `Span { start, end }`.
- `src/formula_compiler/uf_parser.rs` — Multi-entry `.ufm`/`.ucl`/`.uxf` parser plus inline-expression entry point (desugared into the same AST).
- `src/formula_compiler/catalog.rs` — Lazy library indexer discovering formula entries across user/bundled directories by name and metadata without eagerly compiling bodies.
- `src/formula_compiler/types.rs` & `typecheck.rs` — Static types (`bool`/`int`/`float`/`complex`/`color`/arrays), widening rules, `@param` binding, `ParamSchema` extraction, and `switch:` mapping.
- `src/formula_compiler/ir.rs` & `opt.rs` — Fused `FormulaIr` builder, `@param` constant specialization, dead-branch elimination, integer power-by-squaring, `|z|` strength reduction, and CSE.
- `src/formula_compiler/vm.rs` — Scalar and 4-wide `[f64; 4]` SIMD register VM with lane masking and divergent-loop scalar fallback.
- `src/formula_compiler/jit.rs` (`#[cfg(feature = "jit")]`) — Lowers `FormulaIr` directly to native machine code via Cranelift.
- `src/formula_compiler/stdlib.rs` — Built-in complex, real, and color functions matching UF semantics and C99/GSL branch cuts.
- `src/formula_compiler/ugr.rs` — `.ugr` gradient file importer feeding the [coloring plan](complete/coloring-modes-and-palette-system.md)'s `TrueColorPalette`.

Integration points:
- Plugs into `PixelEvaluator::Compiled` inside `src/fractal/` ([formula engine plan](complete/formula-engine-and-fractal-library.md)).
- `CompiledKernel` is immutable, `Send + Sync`, and keyed by `(source_hash, specialized_param_hash)` so `ZoomEngine` invalidates only when code or specialized parameters change.

### UI integration

- Registers User / UF Formula open and reload commands in the [desktop studio plan](complete/desktop-gui-and-i18n.md)'s `CommandRegistry`.
- Plugs `src/gui/inspector/formula_editor.rs` into the desktop studio plan's **`Fractal` Inspector tab** via `InspectorRegistry`: collapsible live code editor drawer with span-highlighted syntax/type error underlines, lazy UF formula library browser, and dynamic `@param` widgets auto-generated from `ParamSchema`.

## Implementation phases

1. **Inline Core & VM:** Core `FormulaIr`, `stdlib` complex math, AST optimizer (`const fold`, `z^n`, CSE), and scalar + 4-wide `[f64; 4]` SIMD VM supporting XaoS inline expressions.
2. **Ultra Fractal `.ufm` Support:** Multi-entry `.ufm` parser, static type checker, `global:`/`init:`/`loop:`/`bailout:`/`default:`/`switch:` sections, `ParamSchema` generation, and lazy formula directory indexer.
3. **UI expansion:** Plug `formula_editor.rs`, the lazy UF library browser, and dynamic `ParamSchema` widgets into the desktop studio plan's **`Fractal` Inspector tab** and `CommandRegistry`.
4. **Optimization & Cranelift JIT:** `@param` constant specialization (dead-branch elimination for `enum`/`bool` modes) and optional `jit` feature backend lowering `FormulaIr` to native code.
5. **`.ucl` Coloring, `.uxf` Transforms & `.ugr` Gradients:** Fuse `.uxf` + `.ufm` + `.ucl` into single per-pixel kernels (leveraging Gnofract 4D's fused-compilation architecture) and import `.ugr` gradients into `TrueColorPalette`.
6. **UF5+ `.ulb` Class Libraries:** Add `import`, `class`, `extends`, methods, `new`, and plug-in `param` references for modern Ultra Fractal class libraries.

## Testing and verification

- **UF Semantic Tests:** Explicitly verify `|z|` equals $x^2 + y^2$ while `cabs(z)` equals $\sqrt{x^2 + y^2}$; test implicit type widening, `if`/`elseif`/`else`, `while`/`repeat`, `@param` defaults/enums, `global:` execution once per frame, and `switch:` Mandelbrot↔Julia transitions.
- **Public Formula Corpus Tests:** Parse and compile standard `.ufm` (and in Phase 4, `.ucl`/`.uxf`) files from [fract4d/formulas](https://github.com/fract4d/formulas); assert `Standard.ufm:Mandelbrot` matches native `mandel` escape counts pixel-for-pixel.
- **Browser parity:** Verify inline and `.ufm` formulas run through the WASM-safe VM in the [browser app](browser-platform.md), with the same scene and scripting behavior as desktop.
- **VM vs. JIT Equivalence:** Verify `vm.rs` and `jit.rs` produce identical escape counts and final `z` values across test grids for both inline and `.ufm` formulas.
- **Safety & Error Tests:** Fuzz malformed `.ufm` inputs (`proptest`), verify clear span-located diagnostics, and confirm loop/memory caps abort infinite `while` loops cleanly.
- **Performance Benchmarks (`criterion`):** Target VM within 3–6× and Cranelift JIT within 1.2–1.5× of hand-written Rust kernels on `z^2 + #pixel` and trig-heavy formulas.
