# Algorithms

This document explains the mathematical and algorithmic principles behind `xaos-rs`: its precision regimes, dynamic-programming pixel reuse, boundary tracing, fractal evaluation across 32 formulas and 7 conformal planes, arbitrary-precision arithmetic, deep-zoom perturbation theory and Bilinear Approximation (BLA), continuous and perceptual coloring, image/sample filtering, sample-space autopilot, vector overlay geometry, and zoom-compensated animation morphing.

For exact equations and external references for every built-in formula and plane, see the [formula reference](formulas.md). For crate boundaries, the complete module map, struct memory layouts, threading and mailbox protocols, `WorkerPool` design, and SIMD/cache/LUT implementation optimizations, see the [architecture guide](architecture.md).

## Contents

- [Frame rendering pipeline](#frame-rendering-pipeline)
- [Pixel reuse and symmetry](#pixel-reuse-and-symmetry)
- [Scheduling, solid guessing and gap filling](#scheduling-solid-guessing-and-gap-filling)
- [Boundary tracing](#boundary-tracing)
- [Formula evaluation, planes and distance estimation](#formula-evaluation-planes-and-distance-estimation)
- [Arbitrary-precision arithmetic](#arbitrary-precision-arithmetic)
- [Deep-zoom perturbation and BLA](#deep-zoom-perturbation-and-bla)
- [Smooth coloring and palettes](#smooth-coloring-and-palettes)
- [Keyframes, zoom motion and adaptive iterations](#keyframes-zoom-motion-and-adaptive-iterations)
- [Sample and image filters](#sample-and-image-filters)
- [Autopilot, grid projection and line drawing](#autopilot-grid-projection-and-line-drawing)
- [Virtual-clock animation and view morphing](#virtual-clock-animation-and-view-morphing)
- [Thresholds and constants](#thresholds-and-constants)

## Frame rendering pipeline

Rather than rendering straight into RGB pixels, each frame computes a grid of continuous escape samples (integer iteration count plus normalized fractional escape, and optional orbit-end state or distance estimate). Palette resolution occurs once after spatial reuse and sampling finish, decoupling iteration cost from color manipulation.

```mermaid
flowchart TD
    Start["Begin frame (viewport, time budget)"] --> Mode{"Perturbation eligible and (forced or pixel_step < 1e-13)?"}
    Mode -->|"No"| Std["Standard f64 evaluation (adaptive periodicity)"]
    Mode -->|"Yes"| Pert["Perturbation + BLA"]

    Std --> Reset{"Full-frame reset required?"}
    Pert --> Reset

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

### Precision regime and periodicity selection

Given `pixel_step = width_complex / width_pixels`:

- **Perturbation eligibility:** Supported for 8 polynomial/folded formulas (`Mandel`, `Mandel3`, `Mandel4`, `Mandel5`, `Mandel6`, `Mandel9`, `Mbar`, `BurningShip`) and for user formulas made of polynomials, quotients, `exp`, `sin`, `cos`, `sinh`, `cosh`, real parts and folds, in both Parameter and Julia modes on the untransformed `mu` plane with zero initial-value offset ($z_0 = 0$ in Parameter mode).
- **Standard `f64` regime** (`pixel_step >= 1e-13`, unless forced or unsupported): Keeps roughly 225 ULPs/pixel of mantissa margin for $|c| \le 2$.
- **Perturbation regime** (`pixel_step < 1e-13`, down to span `1e-250`): Evaluates `f64` deltas $\delta z, \delta c$ around a high-precision reference orbit; periodicity checking is disabled.
- **Adaptive periodicity gating:** Enabled only for non-Julia, non-perturbation, periodicity-capable formulas whose active coloring mode does not depend on exact final orbit state. Interior coloring modes also disable the cardioid and bulb shortcut, so interior samples keep their true final orbit. On the `mu` plane, the cycle tolerance is `pixel_step`. On transformed planes, a $5 \times 5$ finite-difference grid probe measures the minimum mapped step $`\min(\|P(x + \Delta x, y) - P(x, y)\|, \|P(x, y + \Delta y) - P(x, y)\|)`$ across the viewport (accounting for rotation), and the tolerance is the smaller of that and `pixel_step`.

Adaptive solid guessing keeps an exponential moving average of frame duration:

```math
\text{ema}_{\text{new}} = 0.75 \cdot \text{ema}_{\text{old}} + 0.25 \cdot t_{\text{frame}}
```

### Execution paths

- **Full-frame reset:** Used on initial render, resize, formula/mode/plane change, rotation change, auxiliary-channel activation, or an explicit change to the iteration limit or multiplier. Automatic limit changes while zooming never reset (see [refinement](#time-sliced-interior-refinement)). Chooses full-frame auxiliary/DE evaluation, [boundary tracing](#boundary-tracing) for eligible formulas, or direct evaluation, which computes half the rows when centered exactly on a symmetric real axis.
- **Stationary identity:** When no keyframe restore, iteration increase, or prior exhaustion is pending and every axis slot maps identically to itself with zero dirty rows/columns, no sampling or copying runs; colors only re-resolve if palette/filter state changed.
- **Incremental DP zoom:** Reuses valid lines from the prior frame, computes missing lines with binary-subdivision interleaving, mirrors symmetric partners, refines newly deepened interiors, and gap-fills if an interactive time budget expires.

## Pixel reuse and symmetry

Because axis-aligned zoom and pan transforms are separable across $x$ and $y$, optimal pixel reuse between consecutive frames decomposes into two independent 1D monotonic assignment problems of lengths $W$ and $H$.

### Cost function

Given sorted previous-frame coordinates `old_coords[0..size]` (shifted relative to the new frame's origin and rotated into screen axes when exact rotation is active) and uniform target positions across `[new_begin, new_end]`:

1. Quantize old positions into 1/64-pixel fixed point (`FIXED_POINT_SCALE = 64`):

   $`\displaystyle p_k = \mathrm{round\_clamp}\!\left((\mathrm{old\_coords}[k] - \mathrm{new\_begin}) \cdot \frac{\text{size} \cdot 64}{\mathrm{new\_end} - \mathrm{new\_begin}}\right)`$

   A reverse pass enforces monotonicity ($p_k \le p_{k+1}$) with a sentinel $p_{\text{size}} = +\infty$.
2. Target positions are $q_i = 64 i$ for $i = 0, \dots, \text{size} - 1$.
3. Within the reuse window `MAX_REUSE_OFFSET = 2` pixels (`MAX_REUSE_FIXED = 128`):
   - **Reuse** old line $k$ at new slot $i$: squared positional error cost $(p_k - q_i)^2$.
   - **Calculate fresh** at new slot $i$: constant penalty `FRESH_CALC_COST` $`= 128^2 = 16\,384`$.

Of several old lines with the same coordinate, only the first can be reused. The others are copies made by [gap filling](#nearest-neighbor-gap-filling), and reusing them would leave the copies in the picture after the zoom stops. XaoS has the same rule, but compares the quantized positions and keeps the last line.

Thus, reusing a previous line is strictly cheaper whenever its distance to the ideal pixel coordinate is less than 2 pixels; beyond that threshold, computing a fresh line is optimal.

### Sliding-window forward pass

Because both $p_k$ and $q_i$ are monotonic, each new slot $i$ only considers old indices $k$ satisfying:

```math
\max(q_i - 128, -64) < p_k < q_i + 128
```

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

For the compact 8-byte DP node layout, ring-buffered pool indexing, and Structure-of-Arrays axis plan, see [DP node pool](architecture.md#dp-node-pool-axisplan-and-copyspan).

### Reconstruction, interpolation and symmetry

Backtracking from the final minimum node classifies every slot as reused or fresh and classifies axis motion as `ZoomOut`, `ZoomIn`, or `PanOrMixed`. Two post-passes then run:

1. **Fresh coordinate interpolation:** Each contiguous run `[run_start, run_end)` of fresh slots bounded by `start_coord` and `end_coord` receives evenly spaced coordinates with step `(end_coord - start_coord) / (run_end - run_start + 1)`.
2. **Generalized symmetry pairing:** Every formula/plane combination declares exact reflection axes (`x_axis`, `y_axis`) and point symmetry (`origin_point`), taking `z0_offset` and Julia seed parity into account:
   - Even-degree Multibrots (`Mandel`, `Mandel4`, `Mandel6`) have origin point symmetry in Julia mode on reflection-preserving planes, and real-axis reflection when the seed is real.
   - Odd-degree Multibrots (`Mandel3`, `Mandel5`, `Mandel9`) have origin point symmetry **only** when the seed is exactly zero, real-axis symmetry for real seeds, and imaginary-axis symmetry for purely imaginary seeds on reflection-preserving planes.
   - [User formulas](formulas.md#user-formulas) have real-axis symmetry when `FormulaIr::mirrors` can prove it.
   - Whenever a symmetry axis lies inside the viewport, each dirty slot looks for a partner near $2 \cdot \text{axis} - c$, within 2 slots and 2 pixel steps. It copies a clean partner instead of iterating. If both are dirty, one is computed and the other mirrors it. Mirroring must preserve strict coordinate monotonicity (gap $> \text{step} \cdot 10^{-3}$).
   - Axis mirroring is disabled when auxiliary final-$`z`$ channels (which are signed) or non-zero exact rotation are active. Julia preview thumbnails also exploit `origin_point` symmetry to compute half the grid.

### Further reading

- [XaoS — Wikipedia](https://en.wikipedia.org/wiki/XaoS) — Overview of Jan Hubička's row/column reuse algorithm.
- [XaoS Source Repository](https://github.com/xaos-project/XaoS) — Original C/C++ implementation (`src/engine/zoom.cpp`).
- [XaoS Project Website](https://xaos-project.github.io/) — Interactive fractal zoomer background.

## Scheduling, solid guessing and gap filling

After DP identifies reusable rows and columns, contiguous clean spans can be copied in bulk — even bridging across narrow dirty gaps, because the subsequent calculation pass overwrites those dirty slots unconditionally. During zooming, any reused distance-estimate values scale linearly by `prev_half_width / curr_half_width`.

### Interleaved binary subdivision

1. **Zoom-out border seeding:** During outward zooms with solid guessing enabled, the outer frame borders (rows `0` and `H - 1`, columns `0` and `W - 1`) are evaluated first so newly exposed perimeter regions have clean neighbors on both sides.
2. **Adaptive stride:**

   $`\displaystyle \text{stride} = \begin{cases} 1 & \text{if } \mathrm{guess\_range} = 0 \text{ or } \mathrm{max\_dirty\_run} \le 1 \\ \mathrm{clamp}(2 \cdot \mathrm{guess\_range},\ 1,\ \min(\mathrm{max\_dirty\_run} + 1,\ 16)) & \text{otherwise} \end{cases}`$

   Passes start at offset `0`, then bisect the remaining offsets so coarse scaffolding fills the entire frame early.
3. **Interleaved sweeps:** Each pass evaluates its pending dirty rows and then its columns, marking them clean so later ones enjoy progressively tighter neighbor bounds.

This order applies to frames without a deadline.

### Importance order in frames with a deadline

A frame with a deadline may not finish, so it calculates the most important lines first, as `addprices` and `newpositions` do in XaoS:

- **Gap:** each run of dirty lines is bisected again and again. A line is worth the size of the gap that it closes. If nothing beyond a run is calculated, its last line comes first.
- **Zooming in:** the worth is divided by 1 plus the distance in pixels that the line moved, so lines near the cursor come first. They hardly move, so a gap left there stays and grows, while other gaps leave the picture.
- **Zooming out:** the worth is multiplied by that distance, because new parts appear at the edges.

Rows and columns are calculated in small groups. The next group comes from the direction whose first line is worth more, so that unfinished pictures aren't stretched in one direction. The first group, and any after a tie, comes from the direction with the larger share left. Otherwise, one direction could wait forever if frames only have time for one group.

XaoS decides for each direction whether the view zooms, from its outermost lines. After an unfinished frame these can be copies, and then the worths of rows and columns can't be compared. Here the scales of the two views decide.

### Solid guessing and neighbor-gated periodicity

Before iterating a pixel with symmetric clean neighbors within `guess_range`, the engine compares 7 integer iteration counts:

- 6 surrounding clean neighbors (axis-adjacent plus diagonal offsets in the perpendicular clean lines)
- 1 immediately preceding computed pixel along the current sweep

If all 7 counts match:
- **Interior:** copied directly.
- **Exterior:** retains the shared `iter` and linearly averages the two adjacent orthogonal `smooth_frac` values: $0.5 \cdot (s_1 + s_2)$.

**Periodicity gating:** When periodicity checking is eligible, it runs for a pixel *only* if at least one of those 7 neighbors is known to be interior. A neighbor still waiting in a group of points counts as unknown, because evaluating it early would break up the group. Exterior pixels surrounded purely by exterior neighbors skip cycle detection entirely.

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

### Time-sliced interior refinement

When adaptive `max_iterations` **increases** during zooming, cached pixels remain valid rather than resetting the frame. Once any required reference orbit is ready, only interior pixels are re-evaluated, in slices under a per-frame refinement cap. When `max_iterations` **decreases**, cached exterior samples exceeding the new limit clamp back to interior.

Usually few pixels change, and most of them lie next to pixels that escaped before. So `Refinement` starts where the change is most visible:

1. **Coarse grid:** every 4th point in both directions. Where one escapes, the pixels around it show its color as a preview. This also covers views that were inside all over.
2. **Edge:** interior pixels next to escaped ones, and from each that escapes on to its neighbors.
3. **The rest:** grids of 2 and 1 pixels, with their rows in a scattered order so that no front moves over the picture. Finer points correct the previews.

A pixel that is still to be checked is marked in its sample, by a `smooth_frac` outside `[0, 1)`. Only the palette module can read or write that field, and `is_unchecked` tells other code about the mark. The marks move along with reused pixels, so the refinement continues while the view moves, and it ends when no mark is left.

During a zoom, new lines come first and the refinement gets what is left of the first `10 ms`. If there are too many lines to finish, as in chaotic places, it still gets a third of the frame's time (`REFINE_SHARE`), so black areas don't have to wait for the last line. The points are calculated in batches, which shrink as the limit rises, so that a frame ends on time.

At rest, each frame refines for about `10 ms` (`SETTLED_REFINE_SLICE` on the desktop, `MAX_REFINE_TIME` in the browser) and is then shown, so a new zoom never waits for the whole pass. On the desktop, frames that only go on with an earlier one take up to `50 ms` (`CONTINUED_SLICE`), but end early for any new request. Antialiasing waits until the samples are final.

### Nearest-neighbor gap filling

If an interactive deadline interrupts rendering before every dirty line finishes:

1. Each dirty column run `[run_start, run_end)` between clean neighbors `lx` and `rx` splits at the coordinate midpoint $0.5 \cdot (c_{lx} + c_{rx})$; the left half copies from `lx` and the right half from `rx` (edge runs copy from their single neighbor).
2. Each dirty row run copies from whichever adjacent clean row (`uy` or `dy`) is closer in coordinate space.
3. The filled line's recorded coordinate is updated to the **copied source coordinate**, keeping the next frame's DP error model exact. The equal coordinates also mark the line as a copy, so the next frame calculates it unless it is interrupted again. If no clean source exists anywhere on an axis, a full reset is requested.

For the dual stack batch queues, horizontal row tiling, coalesced span copying, and column-major stripe buffers used to execute this schedule efficiently, see [cache locality and memory bandwidth](architecture.md#cache-locality-and-memory-bandwidth).

### Further reading

- [XaoS Source Repository](https://github.com/xaos-project/XaoS) — Original solid-guessing, interleaved calculation, and gap-fill implementation (`zoom.cpp` / `zoomd.h`).
- [Plotting algorithms for the Mandelbrot set — Wikipedia](https://en.wikipedia.org/wiki/Plotting_algorithms_for_the_Mandelbrot_set) — Spatial coherence and region-skipping techniques.

## Boundary tracing

On full-reset frames and settled perturbation retries of eligible formulas, boundary tracing exploits the topological property that the escape-iteration level sets of simply-connected regions share constant integer dwell inside any closed contour.

- **Eligibility for resets:** `Mandel`, `Mandel3`–`6` and `Mandel9`, in Parameter mode on the `mu` plane. Julia sets can contain disconnected dust, and other formulas aren't known to be simply connected, so tracing could skip islands inside a uniform border.

```mermaid
flowchart TD
    Half{"Exact real-axis symmetry?"} -->|"Yes"| Top["Trace top half (H / 2 + 1 rows)"]
    Half -->|"No"| Full["Trace full height"]
    Top --> Split["Partition into horizontal stripes"]
    Full --> Split
    Split --> Seed["Seed 4 borders + viewport center row"]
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
2. **Stripe seeding:** Each horizontal stripe seeds its 4 borders. The stripe that contains the viewport's horizontal center line also seeds that row. XaoS splits at the real axis to avoid missing minibrots there, which this matches only when the view is centered on the axis.
3. **Edge following:** Each pixel maintains a 3-state marker (`unknown`, `queued`, `calculated`). Popping `(x, y)` checks whether any calculated 4-neighbor has a different integer `iter`; if so, all `unknown` 8-neighbors are marked `queued`, evaluated, marked `calculated` and pushed to the frontier.
4. **Scanline fill & shallow-band guard:** Uncalculated horizontal runs `[run_start, run_end)` bounded by `left` and optional `right` fill according to three rules:
   - Interior `left` → constant interior fill.
   - **Shallow exterior guard:** When `left.iter <= 16` and (`run_len >= 8` or right endpoint is missing/mismatched), evaluate the span directly to prevent linear streaking across wide, curved outer escape bands.
   - Matching exterior endpoints (`right.iter == left.iter`) → linearly interpolate `smooth_frac` across the span (otherwise constant fill from `left`).

### Further reading

- [Plotting algorithms for the Mandelbrot set — Wikipedia](https://en.wikipedia.org/wiki/Plotting_algorithms_for_the_Mandelbrot_set) — Edge checking, boundary tracing, and Mariani–Silver subdivision.
- [Mu-Ency: The Encyclopedia of the Mandelbrot Set (Robert Munafo)](https://mrob.com/pub/muency/) — Boundary scanning, dwell bands, and Mandelbrot topology.
- [XaoS Source Repository](https://github.com/xaos-project/XaoS) — Original `src/engine/btrace.cpp` implementation.

## Formula evaluation, planes and distance estimation

### Cardioid and period-2 bulb rejection

For standard Mandelbrot evaluation with bailout radius squared $R_{\text{bail}}^2 \ge 4$:

- **Main cardioid:** With $x_m = c_r - 0.25$ and $q = x_m^2 + c_i^2$, points satisfying $`q (q + x_m) \le 0.25\, c_i^2`$ remain bounded forever.
- **Period-2 bulb:** Points satisfying $(c_r + 1)^2 + c_i^2 \le 0.0625$ belong to the period-2 bulb.

Both checks immediately classify interior points in $O(1)$ without iterating. Bailout tests use NaN-safe negated comparisons (`!(r2 < bailout)`).

### Exponential-window cycle detection (XaoS `mand_peri`)

To detect attracting interior cycles in $O(1)$ space, the iterator compares $(z_r, z_i)$ against a saved reference iterate $(z_{r,\text{ref}}, z_{i,\text{ref}})$ within tolerance `tol` after an 8-iteration prologue (`step_count >= 8`). The checkpoint interval mask starts at `7` (save every 8 iterations) and doubles every 10 updates:

```math
\text{mask} \leftarrow 2(\text{mask} + 1) - 1
```

so short cycles are caught early and long cycles incur minimal overhead.

The fast Mandelbrot kernel works in blocks of 8 steps and counts the steps that are left. Its prologue takes `8 + max_iterations % 8` steps, because the mask only ever matches if the number left is a multiple of 8. One generic routine handles single points and groups of four, so both give identical samples.

### Formula families

See the [formula reference](formulas.md) for full equations, initialization rules, and external references for every formula.

| Family | Formulas | Mathematical Characteristics |
| --- | --- | --- |
| **Multibrots & folded** | `Mandel`, `Mandel3`, `Mandel4`, `Mandel5`, `Mandel6`, `Mandel9`, `Mbar`, `BurningShip` | Closed-form degree-$`p`$ real/imaginary expansions (zero transcendental calls), conjugate (`Mbar`), and absolute-value folded (`BurningShip`) variants with periodicity tracking. |
| **Classic, multi-state, rational & dual** | `Mlambda`, `Trice`, `Manowar`, `Spider`, `Phoenix`, `Octo`, `Beryl`, `Catseye`, `Magnet`, `Magnet2` | 2-state recurrence histories ($z_{n-1}$ / $p_n$), denominator pole guard `POLE_EPS = 1e-30` (for `Catseye`, a zero parameter maps to interior and a zero iterate to exterior), and dual escape-to-$`\infty`$ (`MAGNET_INF_BAILOUT = 10_000`) / convergence-to-$`z=1`$ (`conv_thresh = 0.04 / bailout_sq`). |
| **Piecewise Barnsley** | `Barnsley`, `Barnsley2`, `Barnsley3`, `Symbarn` | Sign-branched complex multiplications matching XaoS `formulas.cpp` (`Barnsley3` default `bailout_sq = 4.0`). |
| **Root convergence** | `Newton`, `Newton4` | Convergent root finders terminating when $\lVert z_{n+1} - z_n \rVert^2 \le 10^{-6}$ (`CONVERGENCE_EPS_SQ`) or iteration exhaustion, with `POLE_EPS` denominator guard. |
| **Geometric / IFS traps** | `Sier`, `Goldsier`, `Carpet`, `Carpet4`, `Koch`, `Hornflake`, `Circle7`, `Clock` | Region-folding affine maps with bailout boundary traps and golden-ratio / hexagonal constants. |

### Conformal plane transforms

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

Complex reciprocals use **Smith's overflow-safe algorithm** (normalizing by $`\max(|x|, |y|)`$) to prevent intermediate overflow when $|x| > 10^{154}$. Finite inputs landing on a pole ($\max(|x|, |y|) < 10^{-12}$ or non-finite output) return exterior iteration `0` for divergent formulas and interior for convergent formulas (`Newton`, `Newton4`).

**Default views:** XaoS has one default view for each formula, which fits the `mu` plane. On the other planes `FractalSpec::default_view` ([default_view.rs](../crates/xaos-core/src/fractal/default_view.rs)) finds the edge between inside and outside on a grid of 129×129 points, in an area 1.2 times as large as the normal default view, and takes each point of the edge back through the plane:

- The view is the box around these points with a margin of 10%.
- On some planes the set reaches to infinity, such as the Mandelbrot set on `inv-mu-plus-quarter`, whose cusp at $c = 1/4$ has no finite source. If the box is more than 4 times as large as without the outer 5% of the points at each end, those are left out.
- With fewer than 100 points on the edge, as for Newton or a Julia set of separate points, the view is the normal one.

### Analytic distance estimation

For conformal polynomial formulas (`Mandel`, `Mandel3..6`, `Mandel9`), stepping the complex derivative alongside the orbit:

```math
dz_{n+1} = p\, z_n^{p-1}\, dz_n + \mathrm{add\_c}
```

(with `add_c = 1` in Parameter mode and `0` in Julia mode, starting from $dz_0 = 1$) produces the distance estimate at escape, normalized to pixels and clamped to $[0, 10^6]$:

```math
d = \frac{0.5\,|z|\,\ln|z|^2}{|dz| \cdot \Delta_{\text{px}}}
```

- **Polynomial user formulas:** `FormulaIr::derivative` derives $f_z$ and $f_c$ from the formula, and each step computes $dz' = f_z\,dz + f_c\,dc$. The initial value has derivatives too. Deep zoom takes the slopes from the coefficients of each step or jump instead. Both start from one pixel, in Julia mode as well. The estimate assumes that $z$ grows like $z^p$, so formulas whose highest power has a factor, such as `c*z*(1-z)`, need a large bailout to be accurate.
- On non-`mu` planes, $\Delta_{\text{px}}$ is multiplied by the central finite-difference plane Jacobian $`\|P(c + \varepsilon) - P(c - \varepsilon)\| / (2\varepsilon)`$.
- In deep perturbation, derivatives step directly against the reconstructed iterate $(Z_n + \delta z_n)$. Parameter mode starts from $`dz_0 = \mathrm{add\_c} = \Delta_{\text{px}}`$ and omits the final division, which gives the same result without a tiny divisor.
- When a derivative component passes $10^{150}$, the distance is reported as 0. Julia perturbation instead rescales by powers of $2^{512}$ and tracks the exponent.
- Under zoom reuse, previously computed distances scale linearly by `prev_half_width / curr_half_width`.

For how formula dispatch, 4-wide lockstep batching, 8× rollback, and separate aux/DE kernels are structured in code, see [performance optimizations](architecture.md#performance-optimizations).

### Further reading

- [Plotting algorithms for the Mandelbrot set — Wikipedia](https://en.wikipedia.org/wiki/Plotting_algorithms_for_the_Mandelbrot_set) — Cardioid/bulb tests, periodicity detection, and distance estimation.
- [Cycle detection — Wikipedia](https://en.wikipedia.org/wiki/Cycle_detection) — $`O(1)`$-space exponential-window cycle detection.
- R. P. Brent (1980), *An improved Monte Carlo factorization algorithm*, BIT 20 — The cycle detection that user formulas use.
- W. Kahan (1987), *Branch Cuts for Complex Elementary Functions, or Much Ado About Nothing's Sign Bit* — The inverse functions of user formulas.
- [Inigo Quilez, *Distance to Fractals*](https://iquilezles.org/articles/distancefractals/) — Derivation of Hubbard–Douady potential and analytic DE.

## Arbitrary-precision arithmetic

Deep zooms down to span `1e-250` exceed IEEE-754 `f64` (~15.9 decimal digits). `xaos-rs` uses a pure-Rust sign-magnitude fixed-point representation bounded by $|x| < 2^{64}$.

### Representation and guard-bit sizing

A number with $f$ fractional 64-bit limbs and one integer magnitude limb represents:

```math
x = (-1)^{\text{neg}} \sum_{k=0}^{f} \text{limbs}[k] \cdot 2^{64(k - f)}
```

with $f \in [2, 20]$ (up to **1,280 fractional bits**, ~385 decimal digits). Automatic precision sizing reserves about **128 guard bits** beyond the viewport depth:

```math
f = \mathrm{clamp}\!\left(\left\lceil \frac{\max(0, -\log_2(\text{span})) + 128}{64} \right\rceil,\ 3,\ 20\right)
```

Decimal input precision is estimated as $`\max(0, \mathrm{frac\_digits} - \text{exp}) \cdot \log_2(10) + 128`$, and coordinate serialization formats $`\mathrm{clamp}(\lceil \max(0, -\log_{10}(\text{span})) \rceil + 8, 16, 385)`$ digits.

### Cancellation-free IEEE-754 interoperability

- **Import (`f64` → fixed-point):** Unpacks sign, 11-bit biased exponent, and 52-bit significand (including subnormals), saturating on values of $2^{64}$ or more. Bits below the last limb are dropped.
- **Export (fixed-point → `f64`):** Extracts the top 64 significant bits using leading-zero normalization and split `powi` scaling when `exp < -1022`, preserving all 53 mantissa bits even at $f \ge 17$.
- **Relative subtraction (`sub_to_f64`):** Aligns and subtracts two high-precision coordinates *before* converting the small residual to `f64`, eliminating catastrophic cancellation when computing frame offsets or perturbation deltas $\delta c$.

### Symmetric squaring and saturation

Products saturate to the largest value on overflow rather than wrapping silently, and sign normalization eliminates `-0`. Exploiting commutativity ($a_i a_j = a_j a_i$), squaring:

1. Accumulates only the upper triangle of cross products ($i < j$).
2. Doubles the cross sum via a single 1-bit left shift.
3. Adds diagonal terms $a_i^2$.

For a full product this reduces `u64 × u64` multiplications from $n^2$ to $n(n + 1)/2$. From 4 fractional limbs up, products also skip low-order terms that cannot affect the result, keeping 2 guard limbs.

### Base-$`10^9`$ radix conversion

- **To decimal:** Repeatedly multiplies the fractional limbs by $10^9$ in 128-bit arithmetic, extracting 9 decimal digits per step, rounding half-up, and trimming trailing zeros.
- **From decimal:** Parses signed decimal/scientific notation into big-endian base-$`10^9`$ chunks, repeatedly shifts left by 64 bits dividing by $10^9$ to extract binary limbs MSB-to-LSB, and rounds half-up from the residual chunk.

### Further reading

- [GMP Manual: Multiplication Algorithms](https://gmplib.org/manual/Multiplication-Algorithms) — Multi-limb multiplication and squaring hierarchy.
- [GMP Manual: Basecase Multiplication](https://gmplib.org/manual/Basecase-Multiplication) — Schoolbook $O(N^2)$ arithmetic and symmetric squaring.

## Deep-zoom perturbation and BLA

Perturbation theory evaluates a single high-precision **reference orbit** $Z_n$ and tracks every other pixel using fast `f64` deltas $\delta z_n = z_n - Z_n$.

### High-precision reference step (3-squaring identity)

For degree-2 reference iteration, replacing $2 z_r z_i$ with the 3-squaring complex identity reduces expensive multi-limb multiplications:

```math
\mathrm{Re}(z^2 + c) = z_r^2 - z_i^2 + c_r, \qquad \mathrm{Im}(z^2 + c) = (z_r + z_i)^2 - z_r^2 - z_i^2 + c_i
```

Landing-point bailout at `iter == target_max_iter` avoids spuriously flagging an orbit as escaped right on the iteration boundary.

### Perturbation delta recurrences

Subtracting $Z_{n+1} = Z_n^2 + C$ from $z_{n+1} = (Z_n + \delta z_n)^2 + (C + \delta c)$ yields (for `Mandel`):

```math
\delta z_{n+1} = (2 Z_n + \delta z_n)\,\delta z_n + \delta c, \qquad z_n = Z_n + \delta z_n
```

Higher-degree Multibrots (`Mandel3..6`, `Mandel9`) expand $(Z_n + \delta z_n)^p - Z_n^p$ via factored binomials; `Mbar` conjugates $\delta z_n$; and `BurningShip` avoids catastrophic cancellation near fold axes using:

```math
\mathrm{diffabs}(a, b) = |a + b| - |a|
```

Polynomial user formulas use coefficients computed for each reference step, up to the full degree of the formula:

$$\delta z_{n+1} = \sum_{j+k>0} a_{jk}\,\delta z_n^j\,\delta c^k$$

`TaylorProgram` computes every $a_{jk}$ in `BigFixed` and rounds it only at the end. Deriving a difference rule for each operation in `f64` instead gives wrong pixels near critical points away from zero, as in `c*z*(1-z)`. Their [jumps](#jumps-for-polynomial-user-formulas) are built from the same coefficients. Deltas stay unscaled at any depth, because their sizes are compared without squaring them.

Each `re`, `im` and absolute value of a real number cuts the formula. The value $W$ inside a cut is a polynomial like the one above, and its difference $\delta w$ gives the difference of the cut:

$$\delta u = \mathrm{Re}(\delta w) \quad\text{or, for a fold,}\quad \delta u = \mathrm{diffabs}(\mathrm{Re}\,W,\ \mathrm{Re}\,\delta w)$$

Imaginary parts work the same way. The polynomials after the cut have $\delta u$ as one more variable. $W$ is computed in `BigFixed` and rounded only at the end. Taking it from a rounded $Z_n$, as in `abs(re(z)-1)`, puts pixels on the wrong side of the fold. [Jumps past folds](#jumps-past-folds) skip steps of formulas with cuts.

A quotient $Q = N / D$ is a cut too, with a complex difference:

$$\delta q = \frac{\delta N - Q\,\delta D}{D + \delta D}$$

Its numerator is a polynomial whose terms nearly cancel close to a critical point, so `TaylorProgram` combines the coefficients of $N$ and $Q\,D$ in `BigFixed`.

Slopes can also cancel between a quotient and the rest of the formula, as in `z+1/z` near 1. When a quotient is combined with another value that shares $z$ or $c$ with it, only a remainder becomes the variable:

$$\delta q = P + r, \qquad P = \frac{\delta N - Q\,\delta D}{D}, \qquad r = -\frac{P\,\delta D}{D + \delta D}$$

$P$ is a polynomial whose coefficients join those of the other values in `BigFixed`, and $r$ has no linear part. Reciprocals use Newton's method. The reference orbit ends where a denominator is zero or a quotient is too large.

Functions work the same way. With $\delta w$ for the difference of the operand $W$, each difference has a polynomial part, combined in `BigFixed`, and new variables without a linear part:

$$\delta \exp(W) = E\,(\delta w + r), \qquad r = e^{\delta w} - 1 - \delta w$$

$$\delta \sin(W) = C\,(\delta w + s) - S\,k, \qquad \delta \cos(W) = -S\,(\delta w + s) - C\,k, \qquad s = \sin \delta w - \delta w, \qquad k = 1 - \cos \delta w$$

Here $E$, $S$ and $C$ are the exponential, sine and cosine of $W$. The pixel loop takes $r$, $s$ and $k$ from short series if $\delta w$ is small, so that they keep their digits. `sinh` and `cosh` are the sine and cosine of $iW$. `BigFixed` values use the power series after halving the operand many times, and then square or double the result as often. The reference orbit ends where a value would be above $2^{59}$ or an angle above $10^6$.

### Zhuoran rebasing and Julia-mode cancellation avoidance

When the delta outweighs the true iterate, relative error explodes (producing classic perturbation "glitches"). Zhuoran rebasing avoids secondary reference orbits by resetting back to `ref_idx = 0`:

- **Parameter mode ($Z_0 = 0$):** Rebase when $|Z_n + \delta z_n|^2 < |\delta z_n|^2$ or `ref_idx == ref_max`, setting $\delta z \leftarrow Z_n + \delta z_n$.
- **Julia mode ($Z_0$ generally $`O(1)`$):** Subtracting $Z_0$ in `f64` from $(Z_n + \delta z_n)$ would swallow tiny $\delta z$ values whenever $|\delta z| < 10^{-16} |Z_0|$. Instead, $(Z_n - Z_0)$ is precomputed in arbitrary precision and stored alongside the orbit so rebasing evaluates:

  $`\displaystyle d_0 = (Z_n - Z_0) + \delta z_n`$

  triggering when $|d_0|^2 < |\delta z_n|^2$. At `ref_idx == ref_max`, Julia mode does not rebase. Iteration continues directly in `f64` ($z_{n+1} = f(z_n) + C$) regardless of whether the reference escaped, preventing premature interior classification.

### Deltas too small to square

Squares of deltas underflow `f64` near $|\delta z| \approx 10^{-162}$, while deltas themselves work down to the engine's limit of `1e-260`. The same loops run at every depth, because a square that becomes zero does no harm:

- **Skips** need $|\delta z|^2 < r_z^2$. A radius whose square is zero allows none.
- **Rebases** aren't noticed if $Z_n + \delta z_n$ and $\delta z_n$ are both that small. Then the reference is as close to its start as the point is, so the next step is the same from either.
- **The bound on $|\delta c|$** is the exception: a zero there would allow skips that are too long. `largest_mag` scales the numbers before it squares them.

Until 2026-12-25 separate loops tracked $u = \delta z / s$ below a half-width of `1e-130`. The [code reduction](plans/complete/core-code-reduction.md#the-rescaled-loops) has the comparison with exact arithmetic.

### Conformal and non-conformal bilinear approximation (BLA)

Over any segment of $2^L$ iterations where $|\delta z_n|$ remains small relative to $|Z_n|$, a binary tree of low-degree maps skips $2^L$ steps at once (aligned at $`m = \mathrm{ref\_idx} - 1`$ in Parameter mode, which skips $Z_0 = 0$, and at $`m = \mathrm{ref\_idx}`$ in Julia mode):

- **Conformal BLA (`Mandel`, `Mandel3..6`, `Mandel9`):**

  $`\displaystyle \delta z_{n + 2^L} \approx A\,\delta z_n + C\,\delta z_n^2 + B\,\delta c, \qquad A, B, C \in \mathbb{C}`$

  The quadratic term isn't part of classic BLA. At the same tolerance `BLA_EPS = 1e-7` ($\varepsilon$), it raises the largest usable $|\delta z|$ from about `4e-7` to above `1e-5`, so far fewer steps are taken one at a time. Leaves use $A = f'(Z_n)$, $C = f''(Z_n) / 2$ and $B = 1$ (Parameter) or $0$ (Julia). Their radius is $r_z = \max(0, \min(|Z_n| \min(\tfrac{1}{2}, \sqrt{\varepsilon / K_p}), \sqrt{R_{\text{bail}}^2} - |Z_n|))$ with $r_c = \infty$. $K_p$ bounds the terms past $\delta z^2$. It is $0$ for degree 2, where the leaf is exact, and grows to $466/9$ for degree 9. Bottom-up merges ($O(N)$ total) compose:

  $`\displaystyle A = A_Y A_X, \qquad B = A_Y B_X + B_Y, \qquad C = A_Y C_X + C_Y A_X^2`$

  $`\displaystyle r_z = \min\!\left(r_{z,X},\ r_{\text{reach}},\ \sqrt{\frac{\varepsilon\,|A_Y|}{4\,|C_Y|\,|C_X|}}\right), \qquad r_c = \min\!\left(r_{c,X},\ r_{c,Y},\ \frac{0.019\, r_{z,Y}}{|B_X|},\ \frac{\varepsilon\,|A_Y|}{4\,|C_Y|\,|B_X|}\right)`$

  where $r_{\text{reach}}$ solves $|A_X|\, r + |C_X|\, r^2 = 0.98\, r_{z,Y}$. The terms with $\varepsilon$ bound what a merge drops. The shares `0.98` and `0.019` keep the first half's result inside the second half's radius. Merged $A$ and $B$ are capped by `BLA_MAX_COEFF = 1e140`. $C$ grows like $A^2$ and only has to stay finite. Distance estimates carry the derivative through a skip as $A + 2C\,\delta z$.
- **Non-conformal real BLA (`Mbar`, `BurningShip`):**

  $`\displaystyle \begin{pmatrix} \delta x' \\ \delta y' \end{pmatrix} \approx A \begin{pmatrix} \delta x \\ \delta y \end{pmatrix} + B \begin{pmatrix} \delta c_x \\ \delta c_y \end{pmatrix}, \qquad A, B \in \mathbb{R}^{2\times 2}`$

  Bounds operator growth via scaled Frobenius norms $`\|A\|_F`$ and $`\|B\|_F`$ (avoiding underflow for small entries). `BurningShip` leaves additionally clamp $r_z \le \min(|Z_r|, |Z_i|)$ so a skip never crosses a fold axis where $|x|$ or $|y|$ changes sign.
- **Query:** Selects the highest aligned level from trailing zeros of $m$ and leading zeros of remaining steps, descending from largest to smallest power of 2 while checking validity radii.

```mermaid
flowchart TD
    Start["State (dz, dc)"] --> Bla{"Valid BLA skip?"}
    Bla -->|"Yes"| Jump["Apply A*dz + C*dz^2 + B*dc, advance 2^L steps"]
    Jump --> Start
    Bla -->|"No"| Esc{"!(|Z + dz|^2 < bailout)?"}
    Esc -->|"Yes"| Done["Return escape sample"]
    Esc -->|"No"| Reb{"Rebase condition, or reference end (Parameter)?"}
    Reb -->|"Yes"| DoReb["Zhuoran rebase (z_minus_z0 in Julia), ref_idx = 0"]
    DoReb --> Step["Single step"]
    Reb -->|"No"| Step
    Step --> Start
```

### Jumps for polynomial user formulas

`JumpTable` skips steps of polynomial user formulas without cuts. Its jumps keep every term up to the second degree:

$$\delta z' = a\,\delta z + b\,\delta c + c\,\delta z^2 + d\,\delta z\,\delta c + e\,\delta c^2$$

The $\delta c$ terms cover formulas that don't simply add $c$, and keep jumps valid at shallow depths, where a table without them is no faster than single steps. Each step and merge may leave out a relative $10^{-7}$, the same as `BLA_EPS`.

- **One step:** $\delta z$ must stay inside the bailout, below $|a| / 4|c|$, and small enough for the terms past the second degree. The slope vanishes at $\delta z = -a / 2c$, so the second limit keeps clear of the critical point.
- **Merge:** as in the table above, the first half must end inside the radius of the second. Each third-degree term that the merge drops has a limit of its own.
- **Colors:** a jump that would end on an escaped value is taken in single steps, because smooth coloring needs the value before it.
- **Bailout:** a pixel with a smaller bailout than the table takes every step.
- **Four pixels at once:** single steps run in four lanes, each with its own place in the reference orbit. A lane that can jump, re-center or end is handled alone, and then all lanes take the next step together.

### Jumps past folds

Formulas with cuts use linear jumps with real $2 \times 2$ matrices, as `RealBlaTable` does for the built-in Burning Ship:

$$\delta z' = A\,\delta z + B\,\delta c$$

Each step bounds the size of every cut's difference and of the terms that the matrices leave out. The radius is the largest one that meets all of these limits:

- **Error:** the omitted terms stay below a relative $10^{-7}$, measured against the direction in which $A$ stretches $\delta z$ least. A step whose $A$ flattens a direction has no jump.
- **Folds:** the value inside each fold can't change sign.
- **Poles:** a denominator changes by at most half of its size.
- **Functions:** the operand changes by at most 1/2, so $r$, $s$ and $k$ have simple bounds.
- **Bailout:** the pixel stays inside.

Joining two jumps multiplies the matrices, which adds no error, so only the radii shrink.

### Cycles in deep views

Deep views of user formulas leave out the rest of an orbit that surely repeats, as `f64` views do. Comparing $z$ isn't enough, because $\delta z$ can still grow while $z$ keeps its rounded value. Two things prove a cycle:

- **Along the reference:** the end of a reference orbit repeats if its values and coefficients return after a fixed number of steps. If $\delta z$ is also the same after a multiple of that number, so is everything later.
- **Returns to the start:** a pixel that re-centers with the same $\delta z$ as at an earlier return takes the same steps again.

Whole cycles are then skipped, so the last value and the colors stay the same.

### Pixels that outlive the reference

When the reference escapes first, a pixel goes on from the start of the reference. Outside Julia mode that changes it no more than a tiny move does. The frame is only drawn again with another reference if a pixel never escapes, or runs at least four times as long. In chaotic views some pixels always run a little longer, whichever reference is used. Built-in formulas in Julia mode go on in plain `f64`, so there every such pixel asks for another reference.

### Reference orbit selection and exhaustion criterion

To locate a deep, long-lived reference orbit:

1. Evaluate the viewport center orbit; if it does not escape, keep it.
2. Otherwise, probe a $9 \times 9$ grid spanning `±0.85` half-extents (rotated by the viewport angle) via perturbation, then, if the best candidate still escapes, refine with a local $5 \times 5$ grid spanning `±0.2` half-extents around it.

A pixel marks the current reference orbit **exhausted** when it hits `ref_idx == ref_max` or satisfies `iter >= ref_max + max(ref_max / 4, 32)` on an escaped orbit, recording the deepest candidate offset to seed the next orbit. Outside Julia mode it must also meet the condition of the [section above](#pixels-that-outlive-the-reference). Interactive frames hand that point to a background computation and keep drawing with the current orbit. Settled frames recompute and retry, up to 3 times. The last picture then stands, because more redraws of the same view would try the same orbits. Direct full resets don't track exhaustion, so a later pass has to find it.

Once the reference passes a formula-specific magnitude far outside the set, its last steps use plain `f64`.

For `ReferenceOrbit` storage, `BlaNode`/`RealBlaNode` byte layouts, `ExhaustionTracker` atomics, multi-lane perturbation loops, and background `OrbitWorker` scheduling, see [precision, orbits and BLA trees](architecture.md#precision-orbits-and-bla-binary-trees).

### Further reading

- [K. I. Martin (2013), *SuperFractalThing Maths* (Internet Archive PDF)](https://web.archive.org/web/20130701075021/http://superfractalthing.co.nf/sft_maths.pdf) — Foundational perturbation theory paper.
- [Claude Heiland-Allen, *Perturbation techniques applied to the Mandelbrot set* (PDF)](https://mathr.co.uk/mandelbrot/perturbation.pdf) — Reference orbits, deltas, and glitches.
- [Claude Heiland-Allen (2021), *Deep zoom theory and practice*](https://mathr.co.uk/blog/2021-05-14_deep_zoom_theory_and_practice.html) — Floating-point underflow and rescaling.
- [Claude Heiland-Allen (2022), *Deep zoom theory and practice (again)*](https://mathr.co.uk/blog/2022-02-21_deep_zoom_theory_and_practice_again.html) — Zhuoran rebasing and BLA merging.
- [Zhuoran, *Another solution to perturbation glitches*](https://fractalforums.org/fractal-mathematics-and-new-theories/28/another-solution-to-perturbation-glitches/4360/msg29835#msg29835) — The original proposal of rebasing, which also hints at BLA.

## Smooth coloring and palettes

### Normalized continuous potential (3 estimators)

Storing the integer escape count separately from the fractional escape $\in [0, 0.999999]$ prevents floating-point precision loss at high iteration counts:

1. **Degree-2 potential** (`Mandel`, `Mbar`, `BurningShip`):

   $`\displaystyle \mathrm{smooth\_frac} = \mathrm{clamp}\!\left(1 + \log_2\!\max\!\left(1, \tfrac{1}{2}\log_2 R_{\text{bail}}^2\right) - \log_2\!\max\!\left(1, \tfrac{1}{2}\log_2 |z|^2\right),\ 0,\ 0.999999\right)`$

2. **Degree-$`p`$ potential** (`Mandel3..6`, `Mandel9`): Multiplies the difference by $1 / \log_2 p$.
3. **XaoS ratio smoothing** (the remaining formulas, such as `Mlambda`, `Trice`, `Newton` and `Magnet`):

   $`\displaystyle \mathrm{smooth\_frac} = \mathrm{clamp}\!\left(\frac{\ln(R_{\text{bail}}^2 / \mathrm{prev\_mag})}{\ln(|z|^2 / \mathrm{prev\_mag})},\ 0,\ 0.999999\right)`$

`Beryl` and the geometric formulas use discrete counts, with a fraction of 0.

### Coloring transfer families

When required by the active coloring mode, the engine retains final orbit coordinates $(z_r, z_i, c_r, c_i)$ and optional analytic DE alongside the escape sample:

- **13 exterior modes:** `Iter`, `IterPlusReal`, `IterPlusImag`, `IterPlusRealDivImag`, `IterPlusAll`, `BinaryDecomposition`, `Biomorphs`, `Potential`, `ColorDecomposition`, `Smooth`, `SmoothLog`, `TrueColor`, `DistanceEst` (plus optional multiplicative `de_shading`).
- **11 interior modes:** `Zero`, `ZMag`, `DecompositionLike`, `RealDivImag`, `AbsDiff`, `CosMag`, `MagCosRealSq`, `SinRealSqMinusImagSq`, `AtanProduct`, `Squares`, `TrueColor`.
- **`Potential`:** The palette position is $16 \sqrt{\ln \lvert z \rvert^2 / \text{iter}}$. Points that escape at once divide by zero, and there it gives the same colors as XaoS on ARM processors. XaoS on x86 converts such numbers differently.
- **14 direct `TrueColor` mappings:** Trigonometric and polynomial RGB functions over $(z_r, z_i, c_r, c_i)$ matching XaoS `docalc.cpp` with finite clamping.

### Division-free modular palette wrapping (Lemire fastmod)

Wrapping iteration counts modulo cycle length $L$ avoids integer division using Lemire's precomputed multiplier $m = \lfloor (2^{64} - 1) / L \rfloor + 1$:

```math
\text{iter} \bmod L = \left\lfloor \frac{((m \cdot \text{iter}) \bmod 2^{64}) \cdot L}{2^{64}} \right\rfloor
```

### Perceptual interpolation and procedural palettes

- **Gradient interpolation:** Stops blend in sRGB (the default), linear RGB or Oklch. Oklch interpolates hue along the shortest angular arc for perceptually even lightness and saturation. `.pal` import preserves line 0 as `interior_rgb` on 31-stop XaoS files.
- **Legacy XaoS generators (`Xaos0`, `Xaos1`, `Xaos2`):** Replicate `XaoS/src/util/palette.cpp`'s exact LCG PRNG (`state = (state * 1_103_515_245 + 12_345) & 0x00ff_ffff`), segment counts, parity rules, and HSV generation (including the 8-bit wraparound of bright colors in `Xaos2`) over 65k-entry LUTs.
- **XaoS default palette:** Repeats its 31 stops over 65,534 entries. The colors repeat after 248 entries, but the full size matters to `SmoothLog` and to modes with negative positions.
- **Limited palettes:** With `limitColors`, a palette has at most 256 entries and colors never blend between them, like XaoS's `palette` filter. In random palettes, the first color is also the inside color.
- **Modern `OklchHarmonic`:** Uses a deterministic `SplitMix64` PRNG across complementary, split-complementary, triadic, or analogous hue templates with alternating dark-valley / bright-peak lightness bands for guaranteed contrast.

For palette LUT layout, `SampleAux` allocation, `OnceLock` sRGB decoding, Lemire/fixed-point blend code, and $O(N + S)$ gradient stop construction, see [coloring and filter fast paths](architecture.md#coloring-and-filter-fast-paths).

### Further reading

- [Linas Vepstas, *Renormalizing the Mandelbrot Escape*](https://linas.org/art-gallery/escape/smooth.html) — Continuous potential / normalized iteration count.
- [Inigo Quilez, *Smooth iteration count for the Mandelbrot set*](https://iquilezles.org/articles/msetsmooth/) — Practical smooth coloring notes.
- [Björn Ottosson, *A perceptual color space for image processing (Oklab)*](https://bottosson.github.io/posts/oklab/) — Definition of Oklab and Oklch.
- [Daniel Lemire, Owen Kaser, Nathan Kurz (2019), *Faster Remainder by Direct Computation* (arXiv:1902.01961)](https://arxiv.org/abs/1902.01961) — Division-free remainder computation.
- [Guy Steele, Doug Lea, Christine Flood (2014), *Fast Splittable Pseudorandom Number Generators*](https://doi.org/10.1145/2714064.2660195) — SplitMix64, used in [Sebastiano Vigna's form](https://prng.di.unimi.it/splitmix64.c).

## Keyframes, zoom motion and adaptive iterations

### Keyframe snapshot criteria

A small rolling ring of prior frames accelerates rapid outward zooms:

- **Recording:** Only when the view is at rest, because copying a 4K picture takes longer than a frame of a zoom has. Stores a snapshot whenever the cache is empty, `rect.half_width <= 0.55 * last.half_width`, or normalized scale/origin mismatch exceeds `0.6`.
- **Restoration:** Triggered on large outward jumps (`rect.half_width > 1.12 * prev_half_width`), selecting the lowest-mismatch snapshot with matching `max_iterations`, exact rotation angle, compatible auxiliary/DE layout, scale ratio in `[0.90, 1.10]`, and origin offset $\le 0.25$ half-extents.

For ring capacity and memory-eviction bounds, see [operational limits](architecture.md#capacity-limits).

### Smooth zoom kinematics and auto-zoom recentering

Interactive zooming replicates XaoS's exponential acceleration/deceleration curve (`MAX_ZOOM_STEP = 0.024`, `ZOOM_ACCEL = 0.0018`, `REFERENCE_FRAME_SECS = 0.05`, speed multiplier `0.25x..=16.0x`). Zooming operates strictly on relative offsets from the current center so limb precision expands cleanly with depth. Auto-zoom glides the target point smoothly toward screen center with:

```math
\mathrm{recenter\_blend} = \mathrm{clamp}\!\left(1 - \mathrm{eff\_scale}^{2.5},\ 0,\ 1\right)
```

### Adaptive iteration scaling

With `depth_bits = max(1, zoom_factor).log2()`:

```math
\text{target} = \mathrm{clamp}\!\left(\mathrm{base\_min} + 40 \cdot \mathrm{depth\_bits} + 0.2 \cdot \mathrm{depth\_bits}^2,\ \mathrm{base\_min},\ \mathrm{max\_cap}\right)
```

Defaults are `DEFAULT_BASE_MIN_ITER = 1_000`, `DEFAULT_MAX_ITER_CAP = 50_000`, and manual bias multiplier `0.25x..=8.0x`. The cap applies to the automatic limit only. A manual limit and the multiplier can go up to `MAX_ITERATION_LIMIT = 2_000_000`, which bounds the memory a deep zoom reserves.

On the screen, the automatic limit is rounded up to the next of the steps $`\mathrm{base\_min} \cdot 1.5^k`$ (`stepped_max_iterations`). Each rise changes the visible picture, so a few larger ones at fixed depths disturb less than many small ones.

The depth alone doesn't tell what a picture needs. Near spirals and tips the need grows by a fixed amount with each doubling of the zoom, but between touching bulbs it doubles, and a small copy of the set multiplies it. So the formula is only the start, and `find_iteration_limit` in [zoom/limit.rs](../crates/xaos-core/src/zoom/limit.rs) looks at the picture:

1. Take a coarse grid of points, about 64 across (32 with a single thread or during a zoom), and keep those that are inside.
2. Double the limit and calculate them again. Go on while at least 2% of the grid newly escapes. If the whole picture is inside, go on up to the cap, and any point that escapes counts.
3. Raise the limit once, to the last one that was worth it.

A view at rest is tested once, after it is finished. A zoom is tested each time it covers a factor of 1.25, by one doubling. It also halves the limit again if fewer than 0.5% of the points needed more than a quarter of it. A manual limit or a bias below 1 switches the test off. Exports start from the formula's target and do the same for each picture or frame.

**Coloring modes that depend on the limit switch the automatic limit off** (`ColoringSpec::depends_on_limit`). Inside modes show where an orbit is when it reaches the limit, and `SmoothLog`, `BinaryDecomposition` and `Biomorphs` calculate outside colors with it. So every change of the limit changes their colors, and a picture that mixes two limits shows stripes and dots. Choosing such a mode fixes the limit at its present value (`fix_limit_for_coloring` in [nav/session.rs](../crates/xaos-core/src/nav/session.rs)). It becomes automatic again when neither coloring needs that, unless it was changed meanwhile. Scenes and links that combine these modes with an automatic limit get the formula's target for their depth when they are loaded, on the screen and in exports.

Passive updates fire with asymmetric hysteresis when `target > current + current / 4` (`+25%`) or `target < current - current / 3` (`-33%`). When the view comes to rest, a limit that is below the target rises to it, and [refinement](#time-sliced-interior-refinement) recalculates the interior pixels. A limit above the target stays, because it only shows more detail.

## Sample and image filters

Effects separate into two stages connected by a bidirectional coordinate mapping (`screen ↔ overscan ↔ complex`):

1. **Sample-space stage:** Operates on continuous escape values *before* RGB quantization (`continuous_height` assigns `max_iterations` to interior pixels so the set rises cleanly above exterior contours).
2. **Image-space stage:** Operates on packed RGB buffers after palette resolution and optional supersampling.

| Filter | Stage | Principle |
| --- | --- | --- |
| **Edge detection** | Sample | `Xaos1` marks pixels whose palette entry differs from any 4-neighbor; `Xaos2` marks only those with a higher entry than a neighbor, treating interior as entry `0`, for thinner lines. Both use the entries of the current coloring mode; `Sobel` computes weighted Scharr gradient magnitude over log-potential height. |
| **Emboss** | Sample | Gray relief from XaoS. Points get one of 8 gray heights from the current coloring mode, blended in smooth modes. The result is $128$ plus the height 4 pixels away in direction $\theta$ minus the height here, times the strength. With edge detection on, only the edges have a height. |
| **Starfield** | Sample | Maps a deterministic per-pixel hash against wrapped exterior iteration `(iter % 255) + 1` (preventing deep-zoom star saturation) over a black sky. |
| **3D heightfield** | Sample | Front-to-back column occlusion projection anchored at bottom row `y = H - 1`, shaded via Blinn-Phong diffuse and specular reflection from finite-difference surface normals. |
| **Stereogram (SIRDS)** | Sample | Single-image random-dot stereogram as in XaoS, at half resolution. Each dot copies the one a separation to its left, which depends on the palette entry, the eye distance and the size of the view. Dots without a partner get a random dark blue. Forces exact analytic rotation so horizontal scanlines remain fusible. |
| **Antialiasing** | Sample + Resolve | `Adaptive` samples a 2×2 grid only where a pixel's color channels differ from a 4-neighbor or an interior edge crosses. `Ssaa2x2` / `Ssaa4x4` sample every pixel. Subpixels average in **linear RGB** to avoid dark fringe artifacts. |
| **Rotation** | Mapping / Image | `ExactAnalytic` rotates coordinates directly during iteration with zero resampling blur; `FastBilinear` / Catmull-Rom `FastBicubic` evaluate an even-aligned overscanned square $\lceil \sqrt{w^2 + h^2} \rceil + 2$ and resample back. Once a script morphs the angle, the GUI plays exact rotation as `FastBilinear` until the script ends, since each new angle would otherwise reset the frame. Exports are unaffected. |
| **Motion blur** | Image | Exponential temporal accumulation of the stored sRGB values, as in XaoS, with a time constant of $0.2 \cdot \text{decay} / 0.55$ seconds, clamped to 0.04–0.6 s. It snaps to the final image after 4 time constants, and resets on hard invalidation, resize, or formula/mode/plane changes. |

For cache tiling, fused linear-RGB passes, skipped-filter logic, and slice validation details, see [coloring and filter fast paths](architecture.md#coloring-and-filter-fast-paths).

## Autopilot, grid projection and line drawing

### Sample-space autopilot

Autopilot evaluates cached escape samples directly (independent of palette or image filters) across a $12 \times 12$ tile grid. Each tile combines:

- **Shannon entropy** over a 65-bin histogram (`iter & 63` for exterior, bin `64` for interior):

  $`\displaystyle H = -\sum_{i=0}^{64} p_i \ln p_i`$

- **Boundary density:** fraction of adjacent horizontal/vertical pixel pairs with differing `iter` (weighting interior↔exterior transitions $3\times$).
- **Smooth-fraction variance:** variance of `smooth_frac` across exterior pixels.

The score is $`0.55 H + 2.4\,\text{boundary} + 0.6\sqrt{\text{variance}}`$, multiplied by 1.45 for tiles that mix interior and exterior and by a slight preference for the center. Tiles with `interior_frac > 0.92` or zero boundary edges are rejected. The highest-scoring tile drives smooth zoom-in (`HuntingZoomIn`); if the best score stays below 0.25 for 6 observations, or the span reaches `1e-240`, the state machine backs out (`BackingOut`, capped at `max_span.max(viewport.span_x)`).

### Arbitrary-precision Cartesian grid projection

To remain jitter-free down to `span = 1e-250` where `f64` tick math collapses, the coordinate grid selects human-readable spacings ($1, 2, 5 \times 10^k$), floors the first visible tick in arbitrary-precision decimal arithmetic (steps of 10 or more use `f64`), and projects each tick into pixel coordinates using cancellation-free high-precision subtraction relative to the viewport origin.

## Virtual-clock animation and view morphing

Interactive tutorials and recorded animations advance on a deterministic virtual timeline rather than wall-clock timers, making playback frame-rate-independent and seeking reproducible.

### Log-space span and zoom-compensated center integral

When morphing from `(start_x, start_y, s_0)` to `(end_x, end_y, s_1)` over eased progress $e(t) \in [0, 1]$:

- **Span progression** interpolates exponentially in log-space so visual zoom rate feels constant:

  $`\displaystyle s(t) = s_0 \left(\frac{s_1}{s_0}\right)^{e(t)}`$

- **Zoom-compensated center trajectory** matches XaoS's analytical integral (`ui_helper.cpp`):
  - **Zooming in ($s_1 < s_0$):** anchored relative to the high-precision destination `end` to eliminate cancellation:

    $`\displaystyle c(t) = \text{end} + (\text{start} - \text{end}) \cdot \frac{s(t) - s_1}{s_0 - s_1}`$

  - **Zooming out ($s_1 > s_0$):** anchored relative to `start`:

    $`\displaystyle c(t) = \text{start} + (\text{end} - \text{start}) \cdot \frac{s_0 - s(t)}{s_0 - s_1}`$

  - **Equal spans:** linear interpolation $\text{start} + (\text{end} - \text{start}) \cdot e(t)$.

This keeps deep-zoom targets smoothly centered instead of flying out of view at shallow magnification and snapping back at the end.

### Event-driven virtual-time stepping and seeking

All animation primitives (sleeps, view/Julia/angle/line morphs, and render-completion barriers) schedule tracks on the virtual clock. Total duration estimation advances directly from event to event via `next_event_dt()` with a no-op host (skipping pixel rendering), and scrubbing to any timestamp replays deterministically from `t = 0` so the final complex view, overlays, and subtitles match real-time playback.

For the `ScriptHost` trait, `BoaScriptRuntime` sandbox limits, Promise bridge, and dry-run caps, see [scripting runtime](architecture.md#scripting-runtime-and-gui).

## Thresholds and constants

For operational capacity limits (frame budget, thread count, keyframe bytes, JSON depth, toast/grid/dry-run caps), see [operational limits](architecture.md#capacity-limits).

| Constant | Value | Purpose |
| --- | --- | --- |
| `FIXED_POINT_SCALE` | `64` | 1/64-pixel quantization for axis DP. |
| `MAX_REUSE_OFFSET` | `2` px | Maximum line shift before fresh calculation (`FRESH_CALC_COST = 128²`). |
| `DEFAULT_SOLID_GUESS_RANGE` | `3` | Symmetric clean-neighbor search radius for solid guessing. |
| `SLOW_LIMIT` | `6000` | Iteration limit above which a frame with a deadline calculates fewer lines, down to two, before it looks at the clock. |
| `MIN_PARALLEL_ROWS` / `MIN_PARALLEL_COLS` | `4` / `2` | Fewest new rows or columns in one pass that are shared between threads. Above 1,500 iterations, one is enough. |
| `PERTURBATION_PIXEL_STEP_THRESHOLD` | `1e-13` | Switch from standard `f64` evaluation to perturbation theory. |
| `BLA_EPS` | `1e-7` | Relative error allowed per BLA leaf or merge. |
| `BlaNode::MERGE_SAFETY_Z` / `MERGE_SAFETY_C` | `0.98` / `0.019` | Shares of the second node's radius that $\delta z$ and $\delta c$ may use on a conformal BLA merge. |
| `RealBlaNode::MERGE_SAFETY` / `MERGE_SAFETY_JULIA` | `0.49` / `0.98` | The same for `Mbar` and `BurningShip`: for each of $\delta z$ and $\delta c$, and in Julia mode, where $\delta c = 0$. |
| `BLA_MAX_COEFF` | `1e140` | Upper bound on merged BLA coefficients. |
| `POLE_EPS` | `1e-30` | Denominator pole guard (`Catseye`, `Newton`, `Magnet`). |
| `CONVERGENCE_EPS_SQ` | `1e-6` | Squared root-convergence threshold for `Newton`/`Newton4`. |
| `MAGNET_INF_BAILOUT` | `10_000.0` | Escape-to-$`\infty`$ threshold for `Magnet`/`Magnet2`. |
| `MAX_FRAC_LIMBS` | `20` (1,280 bits) | Maximum `BigFixed` fractional precision (~385 decimal digits). |
| `DEFAULT_BASE_MIN_ITER` / `DEFAULT_MAX_ITER_CAP` | `1_000` / `50_000` | Adaptive iteration bounds. |
| `MIN_SPAN` / `MAX_SPAN` | `1e-250` / `1e4` | Supported complex viewport span range. |
| `MAX_ZOOM_STEP` / `ZOOM_ACCEL` | `0.024` / `0.0018` | XaoS exponential zoom velocity and acceleration constants. |
| `REFERENCE_FRAME_SECS` | `0.05` s | Reference tick interval for zoom kinematics. |
| `DEFAULT_PALETTE_CYCLE_SPEED` | `18.0` | Live color-cycling entries per second. |
