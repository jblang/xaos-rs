# Algorithms in xaos-rs

This document explains the mathematical and algorithmic principles behind `xaos-rs`: its precision regimes, dynamic-programming pixel reuse, boundary tracing, fractal evaluation across 32 formulas and 7 conformal planes, arbitrary-precision arithmetic, deep-zoom perturbation theory and Bilinear Approximation (BLA), continuous and perceptual coloring, image/sample filtering, sample-space autopilot, vector overlay geometry, and zoom-compensated animation morphing.

For exact equations and external references for every built-in formula and plane, see [formulas.md](formulas.md). For crate boundaries, the complete module map, struct memory layouts, threading and mailbox protocols, `WorkerPool` design, and SIMD/cache/LUT implementation optimizations, see [architecture.md](architecture.md).

## Table of Contents

1. [End-to-End Frame Rendering Pipeline](#1-end-to-end-frame-rendering-pipeline)
2. [Per-Axis Dynamic Programming Pixel Reuse & Generalized Symmetry](#2-per-axis-dynamic-programming-pixel-reuse--generalized-symmetry)
3. [Interleaved Binary-Subdivision Scheduling, Solid Guessing & Gap Filling](#3-interleaved-binary-subdivision-scheduling-solid-guessing--gap-filling)
4. [Queue-Based Boundary Tracing](#4-queue-based-boundary-tracing)
5. [Escape-Time & Convergent Evaluation, 32-Formula Library, Conformal Planes & Analytic DE](#5-escape-time--convergent-evaluation-32-formula-library-conformal-planes--analytic-de)
6. [Arbitrary-Precision Fixed-Point Arithmetic](#6-arbitrary-precision-fixed-point-arithmetic)
7. [Deep-Zoom Perturbation Theory, Rescaling, Zhuoran Rebasing & BLA](#7-deep-zoom-perturbation-theory-rescaling-zhuoran-rebasing--bla)
8. [Continuous Smooth Coloring, Perceptual Color Spaces & Procedural Palettes](#8-continuous-smooth-coloring-perceptual-color-spaces--procedural-palettes)
9. [Keyframe Similarity Matching, Zoom Kinematics & Adaptive Iterations](#9-keyframe-similarity-matching-zoom-kinematics--adaptive-iterations)
10. [Two-Stage Sample & Image Filtering Principles](#10-two-stage-sample--image-filtering-principles)
11. [Entropy-Guided Autopilot, Arbitrary-Precision Grid Projection & Vector Line Rasterization](#11-entropy-guided-autopilot-arbitrary-precision-grid-projection--vector-line-rasterization)
12. [Virtual-Clock Animation & Zoom-Compensated View Morphing](#12-virtual-clock-animation--zoom-compensated-view-morphing)
13. [Summary of Algorithmic Thresholds & Mathematical Constants](#13-summary-of-algorithmic-thresholds--mathematical-constants)

---

## 1. End-to-End Frame Rendering Pipeline

Rather than rendering straight into RGB pixels, each frame computes a grid of continuous escape samples (integer iteration count plus normalized fractional escape, and optional orbit-end state or distance estimate). Palette resolution occurs once after spatial reuse and sampling finish, decoupling iteration cost from color manipulation.

```mermaid
flowchart TD
    Start["Begin frame (viewport, time budget)"] --> Mode{"Perturbation eligible and (forced or pixel_step < 1e-13)?"}
    Mode -->|"No"| Std["Standard f64 evaluation (adaptive periodicity)"]
    Mode -->|"Yes"| Rescale{"half_width < 1e-130?"}
    Rescale -->|"No"| Pert["Unscaled perturbation + BLA"]
    Rescale -->|"Yes"| PertS["Rescaled perturbation (u = dz / s) + BLA"]

    Std --> Reset{"Full-frame reset required?"}
    Pert --> Reset
    PertS --> Reset

    Reset -->|"Yes"| AuxR{"Auxiliary orbit state or DE needed?"}
    AuxR -->|"Yes"| FullAux["Full-frame evaluation with aux / DE"]
    AuxR -->|"No"| BtOk{"Simply-connected boundary tracing eligible?"}
    BtOk -->|"Yes"| Btrace["Boundary tracing (+ real-axis symmetry)"]
    BtOk -->|"No"| Direct["Direct full-frame evaluation"]
    FullAux --> Fin["Resolve palette, record keyframe, update EMA"]
    Btrace --> Fin
    Direct --> Fin

    Reset -->|"No"| Prep["Check keyframe restore, rebase offsets"]
    Prep --> DP["1D DP axis planning (X and Y with symmetry)"]
    DP --> Id{"Identity transform (nothing dirty)?"}
    Id -->|"Yes"| FastB["Re-resolve colors only if palette changed"]
    Id -->|"No"| Copy["Copy reused samples (rescale DE if needed)"]
    Copy --> Inter["Interleaved binary-subdivision + solid guessing"]
    Inter --> Mir["Apply X/Y symmetry mirrors"]
    Mir --> Ref["Time-sliced interior refinement (if max_iter grew)"]
    Ref --> Ex["Handle reference-orbit exhaustion"]
    Ex --> Inc{"Deadline reached before completion?"}
    Inc -->|"Yes"| Gap["Nearest-neighbor gap fill"]
    Inc -->|"No"| Fin
    Gap --> Fin
```

### Precision Regime & Periodicity Selection

Given `pixel_step = width_complex / width_pixels`:

- **Perturbation eligibility:** Supported for 8 polynomial/folded formulas (`Mandel`, `Mandel3`, `Mandel4`, `Mandel5`, `Mandel6`, `Mandel9`, `Mbar`, `BurningShip`) in both Parameter and Julia modes on the untransformed `mu` plane with zero initial-value offset ($z_0 = 0$ in Parameter mode).
- **Standard `f64` regime** (`pixel_step >= 1e-13`, unless forced or unsupported): Keeps roughly 225 ULPs/pixel of mantissa margin for $|c| \le 2$.
- **Unscaled perturbation regime** (`pixel_step < 1e-13` and `half_width >= 1e-130`): Evaluates `f64` deltas $\delta z, \delta c$ around a high-precision reference orbit; periodicity checking is disabled.
- **Rescaled perturbation regime** (`half_width < 1e-130`, down to span `1e-250`): Tracks scaled deltas $u = \delta z / s$ with $s = \max(\text{half\_width}, 10^{-260})$ to avoid `f64` underflow.
- **Adaptive periodicity gating:** Enabled only for non-Julia, non-perturbation, periodicity-capable formulas whose active coloring mode does not depend on exact final orbit state. On the `mu` plane, the cycle tolerance is `pixel_step`. On transformed planes, a $5 \times 5$ finite-difference grid probe measures the minimum mapped step $\min(\|P(x + \Delta x, y) - P(x, y)\|, \|P(x, y + \Delta y) - P(x, y)\|)$ across the viewport (accounting for rotation).

Frame duration feeds an exponential moving average used to tune adaptive solid guessing and dynamic resolution:

$$\text{ema}_{\text{new}} = 0.75 \cdot \text{ema}_{\text{old}} + 0.25 \cdot t_{\text{frame}}$$

### Execution Paths

- **Full-frame reset:** Used on initial render, resize, formula/mode/plane change, rotation change, auxiliary-channel activation, or large iteration drops. Chooses full-frame auxiliary/DE evaluation, boundary tracing (for simply-connected parameter-plane formulas), or direct evaluation.
- **Stationary identity:** When no keyframe restore, iteration increase, or prior exhaustion is pending and every axis slot maps identically to itself with zero dirty rows/columns, no sampling or copying runs; colors only re-resolve if palette/filter state changed.
- **Incremental DP zoom:** Reuses valid lines from the prior frame, computes missing lines with binary-subdivision interleaving, mirrors symmetric partners, refines newly deepened interiors, and gap-fills if an interactive time budget expires.

---

## 2. Per-Axis Dynamic Programming Pixel Reuse & Generalized Symmetry

Because axis-aligned zoom and pan transforms are separable across $x$ and $y$, optimal pixel reuse between consecutive frames decomposes into two independent 1D monotonic assignment problems of lengths $W$ and $H$.

### Problem Formulation & Cost Function

Given sorted previous-frame coordinates `old_coords[0..size]` (shifted relative to the new frame's origin and rotated into screen axes when exact rotation is active) and uniform target positions across `[new_begin, new_end]`:

1. Quantize old positions into 1/64-pixel fixed point (`FIXED_POINT_SCALE = 64`):
   $$p_k = \text{round\_clamp}\!\left((\text{old\_coords}[k] - \text{new\_begin}) \cdot \frac{\text{size} \cdot 64}{\text{new\_end} - \text{new\_begin}}\right)$$
   A reverse pass enforces monotonicity ($p_k \le p_{k+1}$) with a sentinel $p_{\text{size}} = +\infty$.
2. Target positions are $q_i = 64 i$ for $i = 0, \dots, \text{size} - 1$.
3. Within the reuse window `MAX_REUSE_OFFSET = 2` pixels (`MAX_REUSE_FIXED = 128`):
   - **Reuse** old line $k$ at new slot $i$: squared positional error cost $(p_k - q_i)^2$.
   - **Calculate fresh** at new slot $i$: constant penalty `FRESH_CALC_COST` $= 128^2 = 16\,384$.

Thus, reusing a previous line is strictly cheaper whenever its distance to the ideal pixel coordinate is less than 2 pixels; beyond that threshold, computing a fresh line is optimal.

### Sliding-Window $O(N)$ DP & 3-Phase Forward Pass

Because both $p_k$ and $q_i$ are monotonic, each new slot $i$ only considers old indices $k$ satisfying:

$$\max(q_i - 128, -64) < p_k < q_i + 128$$

Two prefix-minimum arrays track the cheapest valid assignment up to each old index for the previous and current rows. For each new slot, the algorithm evaluates **Option 1 (fresh calculation)** and then scans **Option 2 (reuse)** in three phases whenever the previous slot's window `[prev_start, prev_end)` is non-empty:

- **Phase 1 (first overlap slot):** Transitions only from the previous fresh node because no prior reuse slot precedes `prev_start`.
- **Phase 2 (full overlap scan):** Inspects every slot in the overlapping window. Whenever the previous-row prefix minimum drops, it also evaluates a **retroactive fresh** transition (`cached_prev_cost + FRESH_CALC_COST`) so backtracking can mark that slot fresh when cheaper than forcing a shifted reuse.
- **Phase 3 (beyond `prev_end`):** With a constant predecessor cost, tests a retroactive fresh jump and evaluates squared distance costs with an early exit once `p_k > q_i` stops improving the best cost, then propagates the minimum across the remainder of the window.

During normal zoom/pan motion each window holds only a handful of entries, giving $O(N)$ time per axis.

```mermaid
flowchart LR
    Q["Quantize old coords (1/64 px)"] --> W["Sliding window (±2 px)"]
    W --> C{"Fresh 128^2 vs Reuse (p_k - q_i)^2"}
    C --> P123["Phases 1-3 + retroactive fresh"]
    P123 --> BT["Backtrack reuse / fresh plan"]
    BT --> Post["Interpolate fresh coords + pair symmetric slots"]
```

For the compact 8-byte DP node layout, ring-buffered pool indexing, and Structure-of-Arrays axis plan, see [architecture.md §3](architecture.md#dp-node-pool-axisplan--copyspan).

### Backward Reconstruction, Fresh Interpolation & Generalized Symmetry

Backtracking from the final minimum node classifies every slot as reused or fresh and classifies axis motion as `ZoomOut`, `ZoomIn`, or `PanOrMixed`. Two post-passes then run:

1. **Fresh coordinate interpolation:** Each contiguous run `[run_start, run_end)` of fresh slots bounded by `start_coord` and `end_coord` receives evenly spaced coordinates with step `(end_coord - start_coord) / (run_end - run_start + 1)`.
2. **Generalized symmetry pairing:** Every formula/plane combination declares exact reflection axes (`x_axis`, `y_axis`) and point symmetry (`origin_point`), taking `z0_offset` and Julia seed parity into account:
   - Even-degree Multibrots (`Mandel`, `Mandel4`, `Mandel6`) have origin point symmetry in Julia mode on reflection-preserving planes, and real-axis reflection when the seed is real.
   - Odd-degree Multibrots (`Mandel3`, `Mandel5`, `Mandel9`) have origin point symmetry **only** when the seed is exactly zero, real-axis symmetry for real seeds, and imaginary-axis symmetry for purely imaginary seeds on reflection-preserving planes.
   - Whenever a symmetry axis lies inside the viewport, dirty slots search across $2 \cdot \text{axis} - c$ using a monotonic upper bound. If a clean partner exists and mirroring preserves strict coordinate monotonicity (gap $> \text{step} \cdot 10^{-3}$), the dirty slot copies its partner instead of iterating.
   - Axis mirroring is disabled when auxiliary final-$z$ channels (which are signed) or non-zero exact rotation are active. Julia preview thumbnails also exploit `origin_point` symmetry to compute half the grid.

### Further Reading

- [XaoS — Wikipedia](https://en.wikipedia.org/wiki/XaoS) — Overview of Jan Hubička's row/column reuse algorithm.
- [XaoS Source Repository](https://github.com/xaos-project/XaoS) — Original C/C++ implementation (`src/engine/zoom.cpp`).
- [XaoS Project Website](https://xaos-project.github.io/) — Interactive fractal zoomer background.

---

## 3. Interleaved Binary-Subdivision Scheduling, Solid Guessing & Gap Filling

After DP identifies reusable rows and columns, contiguous clean spans can be copied in bulk — even bridging across narrow dirty gaps, because the subsequent calculation pass overwrites those dirty slots unconditionally. During zooming, any reused distance-estimate values scale linearly by `prev_half_width / curr_half_width`.

### Binary-Subdivision Interleaved Scheduling

1. **Zoom-out border seeding:** During outward zooms with solid guessing enabled, the outer frame borders (rows `0` and `H - 1`, columns `0` and `W - 1`) are evaluated first so newly exposed perimeter regions have clean neighbors on both sides.
2. **Adaptive stride:**
   $$\text{stride} = \begin{cases} 1 & \text{if } \text{guess\_range} = 0 \text{ or } \text{max\_dirty\_run} \le 1 \\ \operatorname{clamp}(2 \cdot \text{guess\_range},\ 1,\ \min(\text{max\_dirty\_run} + 1,\ 16)) & \text{otherwise} \end{cases}$$
   Pass offsets follow repeated midpoint bisection (`0`, `stride/2`, `stride/4`, `3*stride/4`, …) so coarse scaffolding fills the entire frame early.
3. **Interleaved sweeps:** Each pass evaluates pending dirty rows and then pending dirty columns, marking them clean after each sweep so later passes enjoy progressively tighter neighbor bounds. If an entire frame pans cleanly off-screen (no clean columns remain) while auxiliary channels are active, rows evaluate in full row-major order to avoid leaving stale pixels.

### 7-Neighbor Solid Guessing & Neighbor-Gated Periodicity

Before iterating a pixel with symmetric clean neighbors within `guess_range`, the engine compares 7 integer iteration counts:

- 6 surrounding clean neighbors (axis-adjacent plus diagonal offsets in the perpendicular clean lines)
- 1 immediately preceding computed pixel along the current sweep

If all 7 counts match:
- **Interior:** copied directly.
- **Exterior:** retains the shared `iter` and linearly averages the two adjacent orthogonal `smooth_frac` values: $0.5 \cdot (s_1 + s_2)$.

**Periodicity gating:** When periodicity checking is eligible, it runs for a pixel *only* if at least one of those 7 neighbors is interior. Exterior pixels surrounded purely by exterior neighbors skip cycle detection entirely.

**Auxiliary channels:** When exact final orbit state `(z, c)` or analytic DE is active, `guess_range` is forced to `0` so every newly computed pixel carries exact channel data.

**Adaptive solid-guess range:** When enabled for non-perturbation frames with `max_iterations <= 1200`:

| EMA frame time | Effective `guess_range` |
| --- | --- |
| `< 5.0 ms` | `0` (exact evaluation, zero guessing) |
| `< 12.0 ms` | `1` |
| `>= 12.0 ms` | `DEFAULT_SOLID_GUESS_RANGE` (`3`) |

Perturbation frames and high-iteration frames (`> 1200`) always use the configured `solid_guess_range` (default `3`).

```mermaid
flowchart TD
    Pix["Evaluate next pixel"] --> Sym{"Symmetric clean neighbors within guess_range?"}
    Sym -->|"No"| Def["Iterate with default periodicity setting"]
    Sym -->|"Yes"| Match{"All 7 neighbor iter values match?"}
    Match -->|"Yes"| Int{"Is sample interior?"}
    Int -->|"Yes"| CopyInt["Copy interior sample directly"]
    Int -->|"No"| AvgExt["Keep iter, average smooth_frac"]
    Match -->|"No"| AnyInt{"Any of 7 neighbors interior and periodicity enabled?"}
    AnyInt -->|"Yes"| Peri["Iterate with periodicity detection"]
    AnyInt -->|"No"| NoPeri["Iterate without periodicity detection"]
```

### Time-Sliced Interior Refinement & Clamping

When adaptive `max_iterations` **increases** during zooming, cached pixels remain valid rather than resetting the frame. Once any required reference orbit is ready, only interior pixels are re-evaluated in progressive horizontal slices under a per-frame refinement cap (resuming at the next row on subsequent frames). When `max_iterations` **decreases**, cached exterior samples exceeding the new limit clamp back to interior.

### Coordinate-Aware Nearest-Neighbor Gap Filling

If an interactive deadline interrupts rendering before every dirty line finishes:

1. Each dirty column run `[run_start, run_end)` between clean neighbors `lx` and `rx` splits at the coordinate midpoint $0.5 \cdot (c_{lx} + c_{rx})$; the left half copies from `lx` and the right half from `rx` (edge runs copy from their single neighbor).
2. Each dirty row run copies from whichever adjacent clean row (`uy` or `dy`) is closer in coordinate space.
3. The filled line's recorded coordinate is updated to the **copied source coordinate**, keeping the next frame's DP error model exact. If no clean source exists anywhere on an axis, a full reset is requested.

For the dual stack batch queues, horizontal row tiling, coalesced span copying, and column-major stripe buffers used to execute this schedule efficiently, see [architecture.md §5](architecture.md#cache-locality--memory-bandwidth-optimizations).

### Further Reading

- [XaoS Source Repository](https://github.com/xaos-project/XaoS) — Original solid-guessing, interleaved calculation, and gap-fill implementation (`zoom.cpp` / `zoomd.h`).
- [Plotting algorithms for the Mandelbrot set — Wikipedia](https://en.wikipedia.org/wiki/Plotting_algorithms_for_the_Mandelbrot_set) — Spatial coherence and region-skipping techniques.

---

## 4. Queue-Based Boundary Tracing

On full-reset frames and settled perturbation retries, boundary tracing exploits the topological property that the escape-iteration level sets of simply-connected regions share constant integer dwell inside any closed contour.

- **Eligibility:** Restricted to simply-connected parameter-plane formulas. Julia sets (which can contain disconnected Cantor dust) and non-simply-connected sets are excluded so small interior islands cannot be skipped inside uniform exterior borders.

```mermaid
flowchart TD
    Half{"Exact real-axis symmetry?"} -->|"Yes"| Top["Trace top half (H / 2 + 1 rows)"]
    Half -->|"No"| Full["Trace full height"]
    Top --> Split["Partition into horizontal stripes"]
    Full --> Split
    Split --> Seed["Seed 4 borders + interior y = 0 axis row"]
    Seed --> Pop["Pop (x, y) from frontier queue"]
    Diff{"Any calculated 4-neighbor iter differs?"}
    Pop --> Diff
    Diff -->|"Yes"| Enq["Evaluate unknown 8-neighbors and enqueue"]
    Enq --> Pop
    Diff -->|"No"| Pop
    Pop -->|"Queue empty"| Fill["Scanline fill uncalculated spans"]
    Fill -->|"Interior"| F1["Constant interior fill"]
    Fill -->|"iter <= 16 (wide/unmatched)"| F2["Evaluate directly (avoid streaking)"]
    Fill -->|"Matching exterior"| F3["Linearly interpolate smooth_frac"]
    F1 --> Mirror["Mirror bottom half if symmetric"]
    F2 --> Mirror
    F3 --> Mirror
```

1. **Exact real-axis symmetry:** When centered exactly on the real axis, only the top half (`H / 2 + 1` rows) is traced; the bottom half is mirrored.
2. **Stripe seeding & real-axis split:** Each horizontal stripe seeds its 4 borders — and also seeds the interior `y = 0` row whenever the stripe straddles the real axis (matching XaoS's `ydiv` split to avoid jumping over enclosed minibrots on the axis).
3. **Edge following:** Each pixel maintains a 3-state marker (`unknown`, `queued`, `calculated`). Popping `(x, y)` checks whether any calculated 4-neighbor has a different integer `iter`; if so, all `unknown` 8-neighbors are evaluated, marked `queued`, and pushed to the frontier.
4. **Scanline fill & shallow-band guard:** Uncalculated horizontal runs `[run_start, run_end)` bounded by `left` and optional `right` fill according to three rules:
   - Interior `left` → constant interior fill.
   - **Shallow exterior guard:** When `left.iter <= 16` and (`run_len >= 8` or right endpoint is missing/mismatched), evaluate the span directly to prevent linear streaking across wide, curved outer escape bands.
   - Matching exterior endpoints (`right.iter == left.iter`) → linearly interpolate `smooth_frac` across the span (otherwise constant fill from `left`).

### Further Reading

- [Plotting algorithms for the Mandelbrot set — Wikipedia](https://en.wikipedia.org/wiki/Plotting_algorithms_for_the_Mandelbrot_set) — Edge checking, boundary tracing, and Mariani–Silver subdivision.
- [Mu-Ency: The Encyclopedia of the Mandelbrot Set (Robert Munafo)](https://mrob.com/pub/muency/) — Boundary scanning, dwell bands, and Mandelbrot topology.
- [XaoS Source Repository](https://github.com/xaos-project/XaoS) — Original `src/engine/btrace.cpp` implementation.

---

## 5. Escape-Time & Convergent Evaluation, 32-Formula Library, Conformal Planes & Analytic DE

### Analytical Cardioid & Period-2 Bulb Rejection

For standard Mandelbrot evaluation with bailout radius squared $R_{\text{bail}}^2 \ge 4$:

- **Main cardioid:** With $x_m = c_r - 0.25$ and $q = x_m^2 + c_i^2$, points satisfying $q (q + x_m) \le 0.25\, c_i^2$ remain bounded forever.
- **Period-2 bulb:** Points satisfying $(c_r + 1)^2 + c_i^2 \le 0.0625$ belong to the period-2 bulb.

Both checks immediately classify interior points in $O(1)$ without iterating. Bailout tests use NaN-safe negated comparisons (`!(r2 < bailout)`).

### Exponential-Window Cycle Detection (XaoS `mand_peri`)

To detect attracting interior cycles in $O(1)$ space, the iterator compares $(z_r, z_i)$ against a saved reference iterate $(z_{r,\text{ref}}, z_{i,\text{ref}})$ within tolerance `tol` after an 8-iteration prologue (`step_count >= 8`). The checkpoint interval mask starts at `7` (save every 8 iterations) and doubles every 10 updates:

$$\text{mask} \leftarrow 2(\text{mask} + 1) - 1$$

so short cycles are caught early and long cycles incur minimal overhead.

### 32-Formula Mathematical Families

See [formulas.md](formulas.md) for full equations, initialization rules, and external references for every formula.

| Family | Formulas | Mathematical Characteristics |
| --- | --- | --- |
| **Multibrots & folded** | `Mandel3`, `Mandel4`, `Mandel5`, `Mandel6`, `Mandel9`, `Mbar`, `BurningShip` | Closed-form degree-$p$ real/imaginary expansions (zero transcendental calls), conjugate (`Mbar`), and `|z|`-folded (`BurningShip`) variants with periodicity tracking. |
| **Classic, multi-state, rational & dual** | `Mlambda`, `Trice`, `Manowar`, `Spider`, `Phoenix`, `Octo`, `Beryl`, `Catseye`, `Magnet`, `Magnet2` | 2-state recurrence histories ($z_{n-1}$ / $p_n$), denominator pole guard `POLE_EPS = 1e-30` (`Catseye` pole maps to interior), and dual escape-to-$\infty$ (`MAGNET_INF_BAILOUT = 10_000`) / convergence-to-$z=1$ (`conv_thresh = 0.04 / bailout_sq`). |
| **Piecewise Barnsley** | `Barnsley`, `Barnsley2`, `Barnsley3`, `Symbarn` | Sign-branched complex multiplications matching XaoS `formulas.cpp` (`Barnsley3` default `bailout_sq = 4.0`). |
| **Root convergence** | `Newton`, `Newton4` | Convergent root finders terminating when $\|z_{n+1} - z_n\|^2 \le 10^{-6}$ (`CONVERGENCE_EPS_SQ`) or iteration exhaustion, with `POLE_EPS` denominator guard. |
| **Geometric / IFS traps** | `Sier`, `Goldsier`, `Carpet`, `Carpet4`, `Koch`, `Hornflake`, `Circle7`, `Clock` | Region-folding affine maps with bailout boundary traps and golden-ratio / hexagonal constants. |

### 7 Conformal Plane Transforms

Before iterating, each viewport coordinate $\mu = x + iy$ maps into the formula parameter plane:

| Plane ID | Mapping | Notes |
| --- | --- | --- |
| `mu` | $\mu$ | Identity (required for perturbation). |
| `inv-mu` | $1 / \mu$ | Pole at $\mu = 0$. |
| `inv-mu-plus-quarter` | $1 / \mu + 0.25$ | Pole at $\mu = 0$. |
| `lambda` | $\frac{\mu}{2} - \frac{\mu^2}{4}$ | Logistic parameter plane. |
| `inv-lambda` | $\frac{1/\mu}{2} - \frac{(1/\mu)^2}{4}$ | Pole at $\mu = 0$. |
| `inv-lambda-minus-one` | $\frac{1/\mu + 1}{2} - \frac{(1/\mu + 1)^2}{4}$ | Pole at $\mu = 0$. |
| `inv-mu-minus-feigenbaum` | $1 / \mu - 1.40115$ | Pole at $\mu = 0$. |

Complex reciprocals use **Smith's overflow-safe algorithm** (normalizing by $\max(|x|, |y|)$) to prevent intermediate overflow when $|x| > 10^{154}$. Finite inputs landing on a pole ($|x| + |y| < 10^{-6}$ or non-finite output) return exterior iteration `0` for divergent formulas and interior for convergent formulas (`Newton`, `Newton4`).

### Analytic Distance Estimation (DE)

For conformal polynomial formulas (`Mandel`, `Mandel3..6`, `Mandel9`), stepping the complex derivative alongside the orbit:

$$dz_{n+1} = p\, z_n^{p-1}\, dz_n + \text{add\_c}$$

(with `add_c = pixel_step` in Parameter mode and `add_c = 0` in Julia mode) produces the pixel-normalized distance estimate at escape:

$$d = \frac{0.5\,|z|\,\ln|z|^2}{|dz| \cdot \Delta_{\text{px}}}$$

- On non-`mu` planes, $\Delta_{\text{px}}$ is multiplied by the central finite-difference plane Jacobian $\|P(c + \varepsilon) - P(c - \varepsilon)\| / (2\varepsilon)$.
- In deep perturbation, derivatives step directly against the reconstructed iterate $(Z_n + \delta z_n)$, guarding overflow when $\max(|dr|, |di|) > 10^{150}$.
- Under zoom reuse, previously computed distances scale linearly by `prev_half_width / curr_half_width`.

For how formula dispatch, 4-wide lockstep batching, 8× rollback, and separate aux/DE kernels are structured in code, see [architecture.md §5](architecture.md#5-implementation--performance-optimizations).

### Further Reading

- [Plotting algorithms for the Mandelbrot set — Wikipedia](https://en.wikipedia.org/wiki/Plotting_algorithms_for_the_Mandelbrot_set) — Cardioid/bulb tests, periodicity detection, and distance estimation.
- [Cycle detection — Wikipedia](https://en.wikipedia.org/wiki/Cycle_detection) — $O(1)$-space exponential-window cycle detection.
- [Inigo Quilez, *Distance to Fractals*](https://iquilezles.org/articles/distancefractals/) — Derivation of Hubbard–Douady potential and analytic DE.

---

## 6. Arbitrary-Precision Fixed-Point Arithmetic

Deep zooms down to span `1e-250` exceed IEEE-754 `f64` (~15.9 decimal digits). `xaos-rs` uses a pure-Rust sign-magnitude fixed-point representation bounded by $|x| < 2^{63}$.

### Representation & Guard-Bit Sizing

A number with $f$ fractional 64-bit limbs and one integer magnitude limb represents:

$$x = (-1)^{\text{neg}} \sum_{k=0}^{f} \text{limbs}[k] \cdot 2^{64(k - f)}$$

with $f \in [2, 20]$ (up to **1,280 fractional bits**, ~385 decimal digits). Automatic precision sizing reserves at least **128 guard bits** beyond the viewport depth:

$$f = \operatorname{clamp}\!\left(\left\lceil \frac{\max(0, -\log_2(\text{span})) + 128}{64} \right\rceil,\ 3,\ 20\right)$$

Decimal input precision is estimated as $\max(0, \text{frac\_digits} - \text{exp}) \cdot \log_2(10) + 128$, and coordinate serialization formats $\operatorname{clamp}(\lceil \max(0, -\log_{10}(\text{span})) \rceil + 8, 16, 385)$ digits.

### Cancellation-Free IEEE-754 Interoperability

- **Import (`f64` → fixed-point):** Unpacks sign, 11-bit biased exponent, and 52-bit significand (including subnormals down to $\approx 10^{-290}$), saturating on values exceeding $2^{64}$.
- **Export (fixed-point → `f64`):** Extracts the top 64 significant bits using leading-zero normalization and split `powi` scaling when `exp < -1022`, preserving all 53 mantissa bits even at $f \ge 17$.
- **Relative subtraction (`sub_to_f64`):** Aligns and subtracts two high-precision coordinates *before* converting the small residual to `f64`, eliminating catastrophic cancellation when computing frame offsets or perturbation deltas $\delta c$.

### Symmetric Squaring & Saturation

Products saturate the integer limb on overflow rather than wrapping silently, and sign normalization eliminates `-0`. Exploiting commutativity ($a_i a_j = a_j a_i$), squaring:

1. Accumulates only the upper triangle of cross products ($i < j$).
2. Doubles the cross sum via a single 1-bit left shift.
3. Adds diagonal terms $a_i^2$.

This reduces `u64 × u64` multiplications from $n^2$ to $n(n + 1)/2$ (nearly 2× fewer multiplications at deep zooms).

### Base-$10^9$ Radix Conversion

- **To decimal:** Repeatedly multiplies the fractional limbs by $10^9$ in 128-bit arithmetic, extracting 9 decimal digits per step, rounding half-up, and trimming trailing zeros.
- **From decimal:** Parses signed decimal/scientific notation into big-endian base-$10^9$ chunks, repeatedly shifts left by 64 bits dividing by $10^9$ to extract binary limbs MSB-to-LSB, and rounds half-up from the residual chunk.

### Further Reading

- [GMP Manual: Multiplication Algorithms](https://gmplib.org/manual/Multiplication-Algorithms) — Multi-limb multiplication and squaring hierarchy.
- [GMP Manual: Basecase Multiplication](https://gmplib.org/manual/Basecase-Multiplication) — Schoolbook $O(N^2)$ arithmetic and symmetric squaring.

---

## 7. Deep-Zoom Perturbation Theory, Rescaling, Zhuoran Rebasing & BLA

Perturbation theory evaluates a single high-precision **reference orbit** $Z_n$ and tracks every other pixel using fast `f64` deltas $\delta z_n = z_n - Z_n$.

### High-Precision Reference Step (3-Squaring Identity)

For degree-2 reference iteration, replacing $2 z_r z_i$ with the 3-squaring complex identity reduces expensive multi-limb multiplications:

$$\operatorname{Re}(z^2 + c) = z_r^2 - z_i^2 + c_r, \qquad \operatorname{Im}(z^2 + c) = (z_r + z_i)^2 - z_r^2 - z_i^2 + c_i$$

Landing-point bailout at `iter == target_max_iter` avoids spuriously flagging an orbit as escaped right on the iteration boundary.

### Perturbation Delta Recurrences

Subtracting $Z_{n+1} = Z_n^2 + C$ from $z_{n+1} = (Z_n + \delta z_n)^2 + (C + \delta c)$ yields (for `Mandel`):

$$\delta z_{n+1} = (2 Z_n + \delta z_n)\,\delta z_n + \delta c, \qquad z_n = Z_n + \delta z_n$$

Higher-degree Multibrots (`Mandel3..6`, `Mandel9`) expand $(Z_n + \delta z_n)^p - Z_n^p$ via factored binomials; `Mbar` conjugates $\delta z_n$; and `BurningShip` avoids catastrophic cancellation near fold axes using:

$$\operatorname{diffabs}(a, b) = |a + b| - |a|$$

### Zhuoran Rebasing & Julia-Mode Cancellation Avoidance

When the delta outweighs the true iterate, relative error explodes (producing classic perturbation "glitches"). Zhuoran rebasing avoids secondary reference orbits by resetting back to `ref_idx = 0`:

- **Parameter mode ($Z_0 = 0$):** Rebase when $|Z_n + \delta z_n|^2 < |\delta z_n|^2$ or `ref_idx == ref_max`, setting $\delta z \leftarrow Z_n + \delta z_n$.
- **Julia mode ($Z_0$ generally $O(1)$):** Subtracting $Z_0$ in `f64` from $(Z_n + \delta z_n)$ would swallow tiny $\delta z$ values whenever $|\delta z| < 10^{-16} |Z_0|$. Instead, $(Z_n - Z_0)$ is precomputed in arbitrary precision and stored alongside the orbit so rebasing evaluates:
  $$d_0 = (Z_n - Z_0) + \delta z_n$$
  triggering when $|d_0|^2 < |\delta z_n|^2$ or `ref_idx == ref_max`. When `ref_idx == ref_max` in Julia mode, iteration continues directly in `f64` ($z_{n+1} = f(z_n) + C$) regardless of whether the reference escaped, preventing premature interior classification.

### Bidirectional Rescaling Below Span `1e-130`

Below `half_width < 1e-130`, $\delta z^2$ underflows `f64` subnormals ($\approx 10^{-324}$). Introducing $s = \max(\text{half\_width}, 10^{-260})$, $u_n = \delta z_n / s$, and $\Delta = \delta c / s$ yields (for `Mandel`):

$$u_{n+1,r} = 2 (Z_{n,r} u_{n,r} - Z_{n,i} u_{n,i}) + s (u_{n,r}^2 - u_{n,i}^2) + \Delta_r$$
$$u_{n+1,i} = 2 (Z_{n,r} u_{n,i} + Z_{n,i} u_{n,r} + s u_{n,r} u_{n,i}) + \Delta_i$$

- Higher-degree steps factor powers of $s$ outside $u^2$ so tiny products do not vanish when $Z_n = 0$.
- Zhuoran rebase checks execute in $u$-space ($|Z_n / s + u_n|^2 < |u_n|^2$, or $|(Z_n - Z_0) / s + u_n|^2 < |u_n|^2$ in Julia mode), preventing $|\delta z|^2$ underflow below `2.2e-162`.
- **Hysteresis:** Once $|u_n \cdot s| \ge 10^{-110}$ (`UNSCALE_MAG_THRESHOLD`) or becomes non-finite, evaluation promotes to the faster unscaled loop. If a rare unscaled rebase drops $|\delta z| < 10^{-130}$ (`RESCALE_HANDBACK_THRESHOLD`, 20 orders of magnitude hysteresis) when $s \neq 1$, evaluation hands back to rescaled space.

### Conformal & Non-Conformal Bilinear Approximation (BLA)

Over any segment of $2^L$ iterations where $|\delta z_n|$ remains small relative to $|Z_n|$, a binary tree of linear maps skips $2^L$ steps at once (using 1-based alignment $m = \text{ref\_idx} - 1$ to skip $Z_0 = 0$):

- **Conformal BLA (`Mandel`, `Mandel3..6`, `Mandel9`):**
  $$\delta z_{n + 2^L} \approx A\,\delta z_n + B\,\delta c, \qquad A, B \in \mathbb{C}$$
  Leaves use linearization tolerance `BLA_EPS = 1e-7`, $A = f'(Z_n)$, $B = 1$ (Parameter) or $0$ (Julia), $r_z = \max(0, \min(r_{\text{lin}}, \sqrt{R_{\text{bail}}^2} - |Z_n|))$, and $r_c = \infty$. Bottom-up merges ($O(N)$ total) compose:
  $$A = A_Y A_X, \qquad B = A_Y B_X + B_Y$$
  $$r_z = \min\!\left(r_{z,X},\ \frac{\text{safety} \cdot r_{z,Y}}{|A_X|}\right), \qquad r_c = \min\!\left(r_{c,X},\ r_{c,Y},\ \frac{\text{safety} \cdot r_{z,Y}}{|B_X|}\right)$$
  with `safety = 0.49` (Parameter) and **`0.98` (Julia**, where $B = 0$ doubles usable radius per merge). Merged coefficients are capped by `BLA_MAX_COEFF = 1e140`.
- **Non-conformal real BLA (`Mbar`, `BurningShip`):**
  $$\begin{pmatrix} \delta x' \\ \delta y' \end{pmatrix} \approx A \begin{pmatrix} \delta x \\ \delta y \end{pmatrix} + B \begin{pmatrix} \delta c_x \\ \delta c_y \end{pmatrix}, \qquad A, B \in \mathbb{R}^{2\times 2}$$
  Bounds operator growth via scaled Frobenius norms $\|A\|_F$ and $\|B\|_F$ (avoiding underflow for small entries). `BurningShip` leaves additionally clamp $r_z \le \min(|Z_r|, |Z_i|)$ so a skip never crosses a fold axis where $|x|$ or $|y|$ changes sign.
- **Query:** Selects the highest aligned level from trailing zeros of $m$ and leading zeros of remaining steps, descending from largest to smallest power of 2 while checking validity radii (using $s \cdot \max|\Delta|$ as the conservative bound in rescaled mode).

```mermaid
flowchart TD
    Entry{"scale == 1.0?"} -->|"Yes"| Unsc["Unscaled state (dz, dc)"]
    Entry -->|"No"| Resc["Rescaled state (u = dz / s, delta = dc / s)"]

    Unsc --> BlaU{"Valid BLA skip?"}
    BlaU -->|"Yes"| JumpU["Apply A*dz + B*dc, advance 2^L steps"]
    JumpU --> Unsc
    BlaU -->|"No"| EscU{"!(|Z + dz|^2 < bailout)?"}
    EscU -->|"Yes"| Done["Return escape sample"]
    EscU -->|"No"| RebU{"Rebase condition or ref_idx == ref_max?"}
    RebU -->|"Yes"| DoRebU["Zhuoran rebase (z_minus_z0 in Julia), ref_idx = 0"]
    DoRebU --> Back{"scale != 1.0 and |dz| < 1e-130?"}
    Back -->|"Yes"| Resc
    Back -->|"No"| StepU["Single unscaled step"]
    RebU -->|"No"| StepU
    StepU --> Unsc

    Resc --> BlaR{"Valid rescaled BLA skip?"}
    BlaR -->|"Yes"| JumpR["Apply A*u + B*delta, advance 2^L steps"]
    JumpR --> HandOff{"|u * s| >= 1e-110 or non-finite?"}
    BlaR -->|"No"| EscR{"!(|Z + s*u|^2 < bailout)?"}
    EscR -->|"Yes"| Done
    EscR -->|"No"| RebR{"u-space rebase or ref_idx == ref_max?"}
    RebR -->|"Yes"| DoRebR["Zhuoran rebase, ref_idx = 0"]
    DoRebR --> HandOff
    RebR -->|"No"| StepR["Single factored rescaled step"]
    StepR --> HandOff
    HandOff -->|"Yes"| Unsc
    HandOff -->|"No"| Resc
```

### Reference Orbit Selection & Exhaustion Criterion

To locate a deep, long-lived reference orbit:

1. Evaluate the viewport center orbit; if it does not escape, keep it.
2. Otherwise, probe a $9 \times 9$ grid spanning `±0.85` half-extents (rotated by the viewport angle) via perturbation, then refine with a local $5 \times 5$ grid spanning `±0.2` half-extents around the deepest candidate.

A pixel marks the current reference orbit **exhausted** when it hits `ref_idx == ref_max` or satisfies `iter >= ref_max + max(ref_max / 4, 32)` on an escaped orbit, recording the deepest candidate offset to seed the next orbit.

For `ReferenceOrbit` storage, `BlaNode`/`RealBlaNode` byte layouts, `ExhaustionTracker` atomics, 4-wide perturbation stashing, and background `OrbitWorker` scheduling, see [architecture.md §3–§4](architecture.md#precision-orbits--bla-binary-trees).

### Further Reading

- [K. I. Martin (2013), *SuperFractalThing Maths* (Internet Archive PDF)](https://web.archive.org/web/20130701075021/http://superfractalthing.co.nf/sft_maths.pdf) — Foundational perturbation theory paper.
- [Claude Heiland-Allen, *Perturbation techniques applied to the Mandelbrot set* (PDF)](https://mathr.co.uk/mandelbrot/perturbation.pdf) — Reference orbits, deltas, and glitches.
- [Claude Heiland-Allen (2021), *Deep zoom theory and practice*](https://mathr.co.uk/blog/2021-05-14_deep_zoom_theory_and_practice.html) — Floating-point underflow and rescaling.
- [Claude Heiland-Allen (2022), *Deep zoom theory and practice (again)*](https://mathr.co.uk/blog/2022-02-21_deep_zoom_theory_and_practice_again.html) — Zhuoran rebasing and BLA merging.

---

## 8. Continuous Smooth Coloring, Perceptual Color Spaces & Procedural Palettes

### Normalized Continuous Potential (3 Estimators)

Storing the integer escape count separately from the fractional escape $\in [0, 0.999999]$ prevents floating-point precision loss at high iteration counts:

1. **Degree-2 potential** (`Mandel`, `Mbar`, `BurningShip`):
   $$\text{smooth\_frac} = \operatorname{clamp}\!\left(1 + \log_2\!\max\!\left(1, \tfrac{1}{2}\log_2 R_{\text{bail}}^2\right) - \log_2\!\max\!\left(1, \tfrac{1}{2}\log_2 |z|^2\right),\ 0,\ 0.999999\right)$$
2. **Degree-$p$ potential** (`Mandel3..6`, `Mandel9`): Multiplies the difference by $1 / \log_2 p$.
3. **XaoS ratio smoothing** (non-polynomial, `Mlambda`, `Trice`, `Newton`, `Magnet`, and geometric formulas):
   $$\text{smooth\_frac} = \operatorname{clamp}\!\left(\frac{\ln(R_{\text{bail}}^2 / \text{prev\_mag})}{\ln(|z|^2 / \text{prev\_mag})},\ 0,\ 0.999999\right)$$

### Coloring Transfer Families

When required by the active coloring mode, the engine retains final orbit coordinates $(z_r, z_i, c_r, c_i)$ and optional analytic DE alongside the escape sample:

- **13 exterior modes:** `Iter`, `IterPlusReal`, `IterPlusImag`, `IterPlusRealDivImag`, `IterPlusAll`, `BinaryDecomposition`, `Biomorphs`, `Potential`, `ColorDecomposition`, `Smooth`, `SmoothLog`, `TrueColor`, `DistanceEst` (plus optional multiplicative `de_shading`).
- **11 interior modes:** `Zero`, `ZMag`, `Decomposition`, `RealDivImag`, `AbsDiff`, `CosMag`, `MagCosRealSq`, `SinRealSqMinusImagSq`, `AtanProduct`, `Squares`, `TrueColor`.
- **14 direct `TrueColor` mappings:** Trigonometric and polynomial RGB functions over $(z_r, z_i, c_r, c_i)$ matching XaoS `docalc.cpp` with finite clamping.

### Division-Free Modular Palette Wrapping (Lemire Fastmod)

Wrapping iteration counts modulo cycle length $L$ avoids integer division using Lemire's precomputed multiplier $m = \lfloor (2^{64} - 1) / L \rfloor + 1$:

$$\text{iter} \bmod L = \left\lfloor \frac{((m \cdot \text{iter}) \bmod 2^{64}) \cdot L}{2^{64}} \right\rfloor$$

### Perceptual Interpolation & Procedural Palettes

- **Oklab / Oklch gradients:** Gradient stops convert between sRGB, linear RGB, Oklab, and cylindrical Oklch, interpolating hue along the shortest angular arc for perceptually uniform lightness and saturation transitions. `.pal` import preserves line 0 as `interior_rgb` on 31-stop XaoS files.
- **Legacy XaoS generators (`Xaos0`, `Xaos1`, `Xaos2`):** Replicate `XaoS/src/util/palette.cpp`'s exact LCG PRNG (`state = (state * 1_103_515_245 + 12_345) & 0x00ff_ffff`), segment counts, parity rules, and HSV generation (clamping channels to `0..=255` rather than wrapping) over 65k-entry LUTs.
- **Modern `OklchHarmonic`:** Uses a deterministic `SplitMix64` PRNG across complementary, split-complementary, triadic, or analogous hue templates with alternating dark-valley / bright-peak lightness bands for guaranteed contrast.

For palette LUT layout, `SampleAux` allocation, `OnceLock` sRGB decoding, Lemire/fixed-point blend code, and $O(N + S)$ gradient stop construction, see [architecture.md §3 & §5](architecture.md#coloring--filter-pipeline-fast-paths).

### Further Reading

- [Linas Vepstas, *Renormalizing the Mandelbrot Escape*](https://linas.org/art-gallery/escape/smooth.html) — Continuous potential / normalized iteration count.
- [Inigo Quilez, *Smooth iteration count for the Mandelbrot set*](https://iquilezles.org/articles/msetsmooth/) — Practical smooth coloring notes.
- [Björn Ottosson, *A perceptual color space for image processing (Oklab)*](https://bottosson.github.io/posts/oklab/) — Definition of Oklab and Oklch.
- [Daniel Lemire, Owen Kaser, Nathan Kurz (2019), *Faster Remainder by Direct Computation* (arXiv:1902.01961)](https://arxiv.org/abs/1902.01961) — Division-free remainder computation.

---

## 9. Keyframe Similarity Matching, Zoom Kinematics & Adaptive Iterations

### Keyframe Snapshot Criteria

A small rolling ring of prior frames accelerates rapid outward zooms:

- **Recording:** Stores a snapshot whenever the cache is empty, `rect.half_width <= 0.55 * last.half_width`, or normalized scale/origin mismatch exceeds `0.6`.
- **Restoration:** Triggered on large outward jumps (`rect.half_width > 1.12 * prev_half_width`), selecting the lowest-mismatch snapshot with matching `max_iterations`, exact rotation angle, compatible auxiliary/DE layout, scale ratio in `[0.90, 1.10]`, and origin offset $\le 0.25$ half-extents.

For ring capacity and memory-eviction bounds, see [architecture.md §7](architecture.md#operational-capacity-constants).

### Smooth Zoom Kinematics & Auto-Zoom Recentering

Interactive zooming replicates XaoS's exponential acceleration/deceleration curve (`MAX_ZOOM_STEP = 0.024`, `ZOOM_ACCEL = 0.0018`, `REFERENCE_FRAME_SECS = 0.05`, speed multiplier `0.25x..=16.0x`). Zooming operates strictly on relative offsets from the current center so limb precision expands cleanly with depth. Auto-zoom glides the target point smoothly toward screen center with:

$$\text{recenter\_blend} = \operatorname{clamp}\!\left(1 - \text{eff\_scale}^{2.5},\ 0,\ 1\right)$$

### Adaptive Iteration Scaling

With `depth_bits = max(1, zoom_factor).log2()`:

$$\text{target} = \operatorname{clamp}\!\left(\text{base\_min} + 40 \cdot \text{depth\_bits} + 0.2 \cdot \text{depth\_bits}^2,\ \text{base\_min},\ \text{max\_cap}\right)$$

Defaults are `DEFAULT_BASE_MIN_ITER = 1_000`, `DEFAULT_MAX_ITER_CAP = 50_000`, and manual bias multiplier `0.25x..=8.0x`. Passive updates fire with asymmetric hysteresis when `target > current + current / 4` (`+25%`) or `target < current - current / 3` (`-33%`).

---

## 10. Two-Stage Sample & Image Filtering Principles

Effects separate into two stages connected by a bidirectional coordinate mapping (`screen ↔ overscan ↔ downsampled ↔ complex`):

1. **Sample-space stage:** Operates on continuous escape values *before* RGB quantization (`continuous_height` assigns `max_iterations` to interior pixels so the set rises cleanly above exterior contours).
2. **Image-space stage:** Operates on packed RGB buffers after palette resolution and optional supersampling.

| Filter | Stage | Principle |
| --- | --- | --- |
| **Edge detection** | Sample | `Xaos1` marks pixels differing from any 4-neighbor; `Xaos2` treats interior as height `0` against exterior background; `Sobel` computes weighted Scharr gradient magnitude over log-potential height. |
| **Emboss** | Sample | Projects directional finite-difference gradients of log-potential height onto the lighting vector $(\cos\theta, \sin\theta)$. |
| **Starfield** | Sample | Maps a deterministic per-pixel hash against wrapped exterior iteration `(iter % 255) + 1` (preventing deep-zoom star saturation) over a black sky. |
| **3D heightfield** | Sample | Front-to-back column occlusion projection anchored at bottom row `y = H - 1`, shaded via Blinn-Phong diffuse and specular reflection from finite-difference surface normals. |
| **Stereogram (SIRDS)** | Sample | Single-image random-dot stereogram enforcing eye-separation constraints via union-find (`left < right => same[left] = right`), forcing divisor `1` and exact analytic rotation so horizontal scanlines remain fusible. |
| **Dynamic resolution** | Mapping + Image | EMA frame-time hysteresis selects interactive downsampling divisor (`1`, `2`, `4`) paired with bilinear upscaling. |
| **Antialiasing** | Sample + Resolve | `Adaptive` detects local luminance-contrast edges and fires 5-tap quincunx subpixels; `Ssaa2x2` / `Ssaa4x4` sample full grids. All subpixel taps average in **linear RGB** to avoid dark fringe artifacts. |
| **Rotation** | Mapping / Image | `ExactAnalytic` rotates coordinates directly during iteration with zero resampling blur; `FastBilinear` / Catmull-Rom `FastBicubic` evaluate an even-aligned overscanned square $\lceil \sqrt{w^2 + h^2} \rceil + 2$ and resample back. |
| **Motion blur** | Image | Exponential temporal accumulation performed in **linear RGB**, resetting on hard invalidation, resize, or formula/mode/plane changes. |

For cache tiling, fused linear-RGB passes, skipped-filter logic, and slice validation details, see [architecture.md §5](architecture.md#coloring--filter-pipeline-fast-paths).

---

## 11. Entropy-Guided Autopilot, Arbitrary-Precision Grid Projection & Vector Line Rasterization

### Sample-Space Autopilot

Autopilot evaluates cached escape samples directly (independent of palette or image filters) across a $12 \times 12$ tile grid. Each tile combines:

- **Shannon entropy** over a 65-bin histogram (`iter & 63` for exterior, bin `64` for interior):
  $$H = -\sum_{i=0}^{64} p_i \ln p_i$$
- **Boundary density:** fraction of adjacent horizontal/vertical pixel pairs with differing `iter` (weighting interior↔exterior transitions $2\times$).
- **Smooth-fraction variance:** variance of `smooth_frac` across exterior pixels.

Tiles with `interior_frac > 0.92` or zero boundary edges are rejected. The highest-scoring tile drives smooth zoom-in (`HuntingZoomIn`); if the entire view turns barren, the state machine backs out (`BackingOut`, capped at `max_span.max(viewport.span_x)`).

### Arbitrary-Precision Cartesian Grid Projection

To remain jitter-free down to `span = 1e-250` where `f64` tick math collapses, the coordinate grid selects human-readable spacings ($1, 2, 5 \times 10^k$), floors the first visible tick strictly in arbitrary-precision decimal arithmetic, and projects each tick into pixel coordinates using cancellation-free high-precision subtraction relative to the viewport origin.

### Headless Vector Line Rasterization

Non-GPU / export overlay rendering pairs two classic algorithms:
1. **Liang-Barsky parametric clipping** clips segments against `[0, width - 1] × [0, height - 1]` prior to integer conversion, avoiding overflow on extreme off-screen endpoints.
2. **Xiaolin Wu anti-aliased line drawing** blends fractional-coverage pixel pairs along the major axis onto packed RGB buffers.

---

## 12. Virtual-Clock Animation & Zoom-Compensated View Morphing

Interactive tutorials and recorded animations advance on a deterministic virtual timeline rather than wall-clock timers, making playback frame-rate-independent and seeking reproducible.

### Log-Space Span & Zoom-Compensated Center Integral

When morphing from `(start_x, start_y, s_0)` to `(end_x, end_y, s_1)` over eased progress $e(t) \in [0, 1]$:

- **Span progression** interpolates exponentially in log-space so visual zoom rate feels constant:
  $$s(t) = s_0 \left(\frac{s_1}{s_0}\right)^{e(t)}$$
- **Zoom-compensated center trajectory** matches XaoS's analytical integral (`ui_helper.cpp`):
  - **Zooming in ($s_1 < s_0$):** anchored relative to the high-precision destination `end` to eliminate cancellation:
    $$c(t) = \text{end} + (\text{start} - \text{end}) \cdot \frac{s(t) - s_1}{s_0 - s_1}$$
  - **Zooming out ($s_1 > s_0$):** anchored relative to `start`:
    $$c(t) = \text{start} + (\text{end} - \text{start}) \cdot \frac{s_0 - s(t)}{s_0 - s_1}$$
  - **Equal spans:** linear interpolation $\text{start} + (\text{end} - \text{start}) \cdot e(t)$.

This keeps deep-zoom targets smoothly centered instead of flying out of view at shallow magnification and snapping back at the end.

### Event-Driven Virtual-Time Stepping & Seeking

All animation primitives (sleeps, view/Julia/angle/line morphs, and render-completion barriers) schedule tracks on the virtual clock. Total duration estimation advances directly from event to event via `next_event_dt()` with a no-op host (skipping pixel rendering), and scrubbing to any timestamp replays deterministically from `t = 0` so the final complex view, overlays, and subtitles match real-time playback.

For the `ScriptHost` trait, `BoaScriptRuntime` sandbox limits, Promise bridge, and dry-run caps, see [architecture.md §6–§7](architecture.md#6-scripting-runtime--studio-ui-architecture).

---

## 13. Summary of Algorithmic Thresholds & Mathematical Constants

For operational capacity limits (frame budget, thread count, keyframe bytes, JSON depth, toast/grid/dry-run caps), see [architecture.md §7](architecture.md#operational-capacity-constants).

| Constant | Value | Purpose |
| --- | --- | --- |
| `FIXED_POINT_SCALE` | `64` | 1/64-pixel quantization for axis DP. |
| `MAX_REUSE_OFFSET` | `2` px | Maximum line shift before fresh calculation (`FRESH_CALC_COST = 128²`). |
| `DEFAULT_SOLID_GUESS_RANGE` | `3` | Symmetric clean-neighbor search radius for solid guessing. |
| `PERTURBATION_PIXEL_STEP_THRESHOLD` | `1e-13` | Switch from standard `f64` evaluation to perturbation theory. |
| `RESCALE_SPAN_THRESHOLD` | `1e-130` | Switch to rescaled perturbation ($u = \delta z / s$). |
| `UNSCALE_MAG_THRESHOLD` | `1e-110` | Promote from rescaled back to unscaled perturbation. |
| `RESCALE_HANDBACK_THRESHOLD` | `1e-130` | Hysteresis handback to rescaled space after near-zero rebase. |
| `BLA_EPS` | `1e-7` | Linearization tolerance for BLA leaf validity radii. |
| `BLA_MERGE_SAFETY` | `0.49` / `0.98` | Radius shrink factor on BLA merge (Parameter / Julia). |
| `BLA_MAX_COEFF` | `1e140` | Upper bound on merged BLA coefficients. |
| `POLE_EPS` | `1e-30` | Denominator pole guard (`Catseye`, `Newton`, `Magnet`). |
| `CONVERGENCE_EPS_SQ` | `1e-6` | Squared root-convergence threshold for `Newton`/`Newton4`. |
| `MAGNET_INF_BAILOUT` | `10_000.0` | Escape-to-$\infty$ threshold for `Magnet`/`Magnet2`. |
| `MAX_FRAC_LIMBS` | `20` (1,280 bits) | Maximum `BigFixed` fractional precision (~385 decimal digits). |
| `DEFAULT_BASE_MIN_ITER` / `DEFAULT_MAX_ITER_CAP` | `1_000` / `50_000` | Adaptive iteration bounds. |
| `MIN_SPAN` / `MAX_SPAN` | `1e-250` / `1e4` | Supported complex viewport span range. |
| `MAX_ZOOM_STEP` / `ZOOM_ACCEL` | `0.024` / `0.0018` | XaoS exponential zoom velocity and acceleration constants. |
| `REFERENCE_FRAME_SECS` | `0.05` s | Reference tick interval for zoom kinematics. |
| `DEFAULT_PALETTE_CYCLE_SPEED` | `18.0` | Live color-cycling entries per second. |
