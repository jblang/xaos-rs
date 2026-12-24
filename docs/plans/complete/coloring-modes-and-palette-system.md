# Coloring modes and palettes

- **Status:** Completed
- **XaoS references:** `src/engine/formulas.cpp` (`incolorname`, `outcolorname`, `tcolorname`), `docalc.h`, `src/util/palette.cpp`
- **Dependencies:** [Desktop studio and localization](desktop-gui-and-i18n.md) (UI expansion), [Formula engine and fractal library](formula-engine-and-fractal-library.md) (`FractalSpec`, `FormulaKernel`)
- **Target modules:** `crates/xaos-core/src/palette/`, `crates/xaos-desktop/src/gui/inspector/color_editor.rs`
- **Cargo features:** default (pure `std`), optional `config` (`serde`, `toml`) for palette file I/O

## Scope and XaoS legacy baseline

`xaos-rs` currently provides 3 fixed truecolor presets (`XaoS`, `Ocean Fire`, `Electric Ice`), discrete vs. continuous potential smooth coloring, and live forward palette cycling. XaoS additionally supports:

- **12 outcoloring modes (`outcolorname`):**
  `iter`, `iter+real`, `iter+imag`, `iter+real/imag`, `iter+real+imag+real/imag`, `binary decomposition`, `biomorphs`, `potential`, `color decomposition`, `smooth`, `smooth log`, `True-color`
- **11 incoloring modes (`incolorname`):**
  `0`, `zmag`, `Decomposition-like`, `real/imag`, `abs(abs(c)-abs(r))`, `cos(mag)`, `mag*cos(real^2)`, `sin(real^2-imag^2)`, `atan(real*imag*creal*cimag)`, `squares`, `True-color`
- **14 truecolor transfer modes (`tcolorname`):**
  `black`, `re*im sin(re^2) angle`, `sin(re) sin(im) sin(square)`, `hsv`, `hsv2`, `cos(re^c) cos(im^2) cos(square)`, `abs(re^2) abs(im^2) abs(square)`, `re*im re*re im*im`, `abs(im*cim) abs(re*cre) abs(re*cim)`, `abs(re*im-csqr) abs(re^2-csqr) abs(im^2-csqr)`, `angle angle2 angle`, `disable`, `simple red`, `simple blue`
- **Palette management:** Seeded procedural generation (algorithms 0, 1, 2), forward and reverse color cycling (`y` / `Y`), configurable cycling speed, manual palette shift (`+` / `-` / arbitrary offset), custom 31-stop RGB editing, and palette config load/save.

### Legacy limitations in XaoS

- Coloring calculations are baked into the pixel buffer as 8/16/24/32-bit integers via `safeinterpol` bit-mask macros, forcing a full fractal recalculation whenever the user switches coloring modes.
- Interpolating stops strictly in sRGB produces muddy, desaturated midtones (e.g., green ↔ red passing through brown/gray).
- Random palettes use a single global LCG state with no perceptual contrast guarantees.

## Modernized design and improvements

- **Opt-in `SampleAux` SoA buffer**: Keep the hot `FractalSample` strictly **8 bytes** (`iter: u32, smooth_frac: f32`) for the common `iter`/`smooth`/`smooth log` modes. Allocate a parallel optional `SampleAux` SoA buffer (`z_re: Vec<f32>`, `z_im: Vec<f32>`, `c_re: Vec<f32>`, `c_im: Vec<f32>`, optional `dist_est: Vec<f32>`) *only* when the active in/out/truecolor mode requires final orbit state. Switching among any compatible modes remains **instant (zero fractal recomputation)**.
- **Modern Distance Estimation (DE)**: Add optional analytic derivative tracking ($dz/dc$ in `f64`, or running derivative in perturbation mode) for crisp boundary filaments:

  $`\displaystyle d(c) \approx \frac{|z| \ln |z|}{|z'|}`$

  rendered with smooth grayscale/palette anti-aliased edge falloff.
- **Perceptually uniform Oklab / Oklch gradients**: Support both `InterpolationSpace::LinearSrgb` (exact XaoS compatibility) and `InterpolationSpace::Oklch` (vivid, uniform-brightness interpolation with controllable hue path).
- **Seeded procedural palettes + XaoS compat**:
  - Implement XaoS's exact algorithms `0`, `1`, `2` using XaoS's LCG for legacy seed parity.
  - Add a modern **Oklch harmonic generator** (algorithm `3`) that guarantees readable foreground/background contrast.
- **Arbitrary-stop gradients**: Support any number of color stops with explicit normalized positions `[0.0, 1.0]` (while seamlessly importing/exporting XaoS's 31-stop format).
- **Safe RGB blending**: Replace `safeinterpol` mask macros with pure-`std` `u32` fixed-point blending and parallel `resolve_pixels` via `WorkerPool`.

## Recommended Rust crates and alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| Oklab / Oklch color math | **Pure `std` (~40 LOC)** | default | Björn Ottosson's Oklab/Oklch equations are tiny, exact, and zero-dep. Alternative: **`palette`** crate if full CIE XYZ/Lab/gamut-mapping tooling is later desired. |
| Palette PRNG | **Pure `std`** (`SplitMix64` + XaoS LCG) | default | Deterministic, reproducible across platforms with no dependency overhead. |
| Palette config files | **`serde` + `toml`** (with legacy XaoS `.pal` parser) | `config` | Clean human-readable palette presets while preserving XaoS custom palette import/export. |

## Proposed Rust architecture and APIs

- `src/palette/mod.rs` — `FractalSample`, `SampleAux`, `ColoringSpec`, `OutColorMode`, `InColorMode`, `TrueColorMode`, `PaletteSpec`.
- `src/palette/lut.rs` — `TrueColorPalette` (Lemire fastmod, `cycle_len`, arbitrary stops, `InterpolationSpace::Srgb | LinearSrgb | Oklch`).
- `src/palette/generate.rs` — Seeded procedural generators (XaoS algorithms 0/1/2 + Oklch harmonic generator).
- `src/palette/transfer.rs` — Pure functions evaluating all 12 outcoloring, 11 incoloring, 14 truecolor modes, and Distance Estimation over `(&FractalSample, Option<AuxSample>)`.
- `src/palette/io.rs` — Load/save palette configs (TOML + XaoS 31-stop format).

Integration points:
- `ZoomEngine` tracks `aux_active: bool` derived from `ColoringSpec::needs_aux()`. `copy_reused_samples`, `apply_row_symmetry`, and `btrace` mirror `SampleAux` lanes in lockstep only when `aux_active` is true.
- `PerturbationEvaluator` writes final `Z_n + dz_n` (and running derivative for Distance Estimation) into `SampleAux` whenever `aux_active` is true.
- Palette phase cycling supports signed speed (`f32`, negative = reverse `Y`) and discrete `shift_steps(i32)`.
- **Degree-$`p`$ smooth escape & `smooth` vs. `smooth log`:** Generalize `exterior_smooth_with_log` to accept the formula's degree $p$ (dividing by $\log_2(p)$ for Multibrots `mandel3..9`) and implement XaoS's separate `smooth` and `smooth log` transfer curves.
- **Solid-guessing & `btrace` gating (critical correctness rule):** Whenever `ColoringSpec::needs_aux()` is true (any non-zero `incoloring`, `biomorphs`, `binary decomposition`, or `truecolor`), **disable both `btrace` flat-band fills and 7-neighbor integer-`iter` solid guessing in `rows.rs`/`cols.rs`** so interior/continuous details are never smeared into flat blocks.

### UI integration

- Registers incoloring, outcoloring, truecolor, distance estimation, and palette generator/shift/reverse-cycle commands in the [desktop studio plan](desktop-gui-and-i18n.md)'s `CommandRegistry`.
- Replaces the desktop studio plan's `color_basic.rs` inside the **`Color` Inspector tab** with an Ultra Fractal-style visual Gradient Editor (`src/gui/inspector/color_editor.rs`): draggable stops, midpoints, RGB/Oklch picker, density/repeat/offset sliders, procedural seed dice, cycling speed/direction, swatch presets, and palette load/save.

## Implementation phases

1. Split `src/palette.rs` into `src/palette/` submodules; add reverse cycling, arbitrary shift, signed speed, and Oklch interpolation.
2. Add XaoS procedural palette generators (algorithms 0/1/2) + modern Oklch harmonic generator + 31-stop custom palette import/export.
3. Add optional `SampleAux` SoA buffer wired through `ZoomEngine` copy/symmetry/keyframe paths (zero cost when disabled).
4. Implement all 12 outcoloring modes, 11 incoloring modes, and 14 truecolor transfer modes.
5. Add analytic Distance Estimation (DE) tracking for Mandelbrot, Multibrots, and Julia sets, and upgrade the desktop studio plan's `Color` tab to `color_editor.rs` with coloring commands in `CommandRegistry`.

## Testing and verification

- **Zero-overhead invariant**: Assert `size_of::<FractalSample>() == 8` and confirm `SampleAux` allocates 0 bytes in default `smooth`/`iter` mode.
- **Mode parity**: Test each in/out/truecolor mode on known reference `(iter, z, c)` samples against XaoS's `docalc.h` formulas; guard division-by-zero (`real/imag` when `imag == 0`) and `NaN`s.
- **Oklab round-trip**: Verify sRGB → Oklab → Oklch → sRGB round-trip error ≤ 1/255 across the RGB cube.
- **Fastmod & wrap tests**: Keep existing Lemire fastmod checks across arbitrary custom stop counts and negative phase shifts.
- **Palette seed stability**: Verify XaoS algorithms 0/1/2 produce deterministic identical outputs for fixed seeds.
