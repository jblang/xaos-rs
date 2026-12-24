# Code review follow-up

- **Date:** 2026-12-20
- **Status:** Completed (Phases 0–5 implemented in commit `e0151c6` — *Implement pass 2 code review remediation (phases 0-5)*)
- **Baseline commit:** `7ede824` (`Implement code review remediation across core and desktop (Phases 0-6)`)
- **Scope:** Full workspace adversarial second-pass audit across `crates/xaos-core`, `crates/xaos-desktop`, `types/xaos.d.ts`, and `tools/convert_xaos_assets.py`, cross-checked against `XaoS/src/`, `XaoS/tutorial/*.{xaf,xhf}`, and `XaoS/examples/*/*.xpf`
- **Constraint:** Zero performance regressions (preserve or improve framebuffer, SIMD, perturbation/BLA, and DP throughput)

## Executive summary

Following the Pass 1 remediation commit (`7ede824`), a second adversarial line-by-line review audited every subsystem in parallel:
1. Math, deep-zoom perturbation, BLA, reference orbit, and viewport (`bigfixed.rs`, `viewport.rs`, `fractal/{orbit,perturbation,bla}.rs`)
2. Zoom engine, multithreading, boundary tracing, and formula kernels (`zoom/`, `btrace.rs`, `fractal/{mod,standard,plane,symmetry,orbit_trace,julia_preview}.rs`, `fractal/kernels/`)
3. Palette, coloring modes, and image filter pipeline (`palette/`, `filters/`)
4. Navigation, session state, overlays, scene/URL/config serialization, and core scripting (`nav/`, `overlay/`, `scene/`, `scripting/`)
5. Desktop GUI, Boa JS runtime, bundled XaoS assets/converter, i18n, and `types/xaos.d.ts`

### Verified baseline at `7ede824`

| Check | Result |
| --- | --- |
| `cargo test --workspace` | 195 passed (139 `xaos-core` + 1 ignored, 56 `xaos-desktop`), 0 failed |
| `cargo clippy --workspace --all-targets -- -D warnings` | 0 errors, 0 warnings (pre-existing `block v0.1.6` future-incompat note only) |
| `cargo check -p xaos-desktop --no-default-features` | 0 errors, 0 warnings |
| `cargo check -p xaos-desktop --no-default-features --features gui` | 0 errors, 0 warnings |
| `cargo run --release -- --speedtest` (800×600 warm median) | RGBA pack `0.05 ms` (`18,863 FPS`), RGBA memcpy `0.03 ms` (`32,794 FPS`), 4-wide SIMD `1459.7 Miter/s` (`10.40 Mpix/s`), Perturbation+BLA (`1e-40`) `1.03 ms` (`974.8 FPS`), DP continuous zoom `0.90 ms` (`1115.8 FPS`, `reuse 94.1%`, `solid 0.0%`*) |

*\*Verified non-regression: `ZoomEngine::choose_guess_range` (`crates/xaos-core/src/zoom/mod.rs:789-798`) switches to `effective_guess_range = 0` (exact pixels) whenever `!use_perturbation && max_iterations <= 1200 && ema_frame_ms < 5.0 ms`. Pass 1 Phase 5 pushed the initial 800×600 full-reset frame below `5.0 ms`, so all 40 DP frames run exact at `0.84–0.90 ms/frame`.*

### Phase overview

| Phase | Focus | Severity | Subsystems | Net Performance Impact | Status |
| --- | --- | --- | --- | --- | --- |
| [Phase 0](#phase-0-concurrency-soundness-cancellation-and-non-finite-input-hardening-critical--p0) | Concurrency soundness, cancellation & non-finite/overflow hardening | Critical (P0) | `worker_pool`, `render_thread`, `zoom/mod`, `bigfixed`, `viewport`, `nav/session`, `clock`, `boa_runtime`, `motion_blur`, `overlay` | Neutral | Completed (`e0151c6`) |
| [Phase 1](#phase-1-deep-zoom-perturbation-referenceorbit-bla-and-bigfixed-correctness-critical--high) | Deep-zoom perturbation DE, `ReferenceOrbit`, BLA & `BigFixed` correctness | Critical / High | `perturbation`, `orbit`, `bigfixed` | Neutral to faster (`u`-space `diffabs_scaled`) | Completed (`e0151c6`) |
| [Phase 2](#phase-2-zoom-engine-invariants-xaos-formula-parity-and-palettefilter-accuracy-high) | `ZoomEngine` invariants, XaoS formula parity & palette/filter accuracy | High | `zoom/`, `fractal/`, `palette/`, `filters/` | Neutral | Completed (`e0151c6`) |
| [Phase 3](#phase-3-custom-palette-persistence-unified-rotation-undo-history-and-lossless-io-critical--high) | Custom palette persistence, unified rotation, undo history & lossless I/O | Critical / High | `nav/`, `scene/`, `overlay/`, `orbit_worker`, `gui/{tools,overlays,color_editor,render_thread}` | Neutral | Completed (`e0151c6`) |
| [Phase 4](#phase-4-scripting-recorder-xaos-asset-converter-and-desktop-ux-polish-critical--high) | Recorder coalescing, `VirtualClock`/`BoaScriptRuntime`, asset converter & UX polish | Critical / High | `scripting/`, `boa_runtime`, `convert_xaos_assets.py`, `bundled_assets`, `gui/app`, `commands`, `types/xaos.d.ts` | Faster (drops per-tick `toSceneJson()`) | Completed (`e0151c6`) |
| [Phase 5](#phase-5-zero-regression-hot-path-and-frame-loop-performance-optimizations-medium) | Pre-blur caching, perturbation/BLA tightening & idle UI allocation elimination | Medium | `zoom/mod`, `filters/mod`, `perturbation`, `bla`, `gui/app` | **Significantly faster & lower CPU/GPU churn** | Completed (`e0151c6`) |

### Performance guardrails and verification protocol

1. Preserve all inner-loop invariants across every phase:
   - Keep `[f64; 4]` Structure-of-Arrays (SoA) batch loops and branchless 4-lane arithmetic in `standard.rs`, `multibrot.rs`, and `perturbation.rs`.
   - Pass static `#[inline(always)]` function items (never `fn(...)` pointers or `dyn Fn`) into generic runners so LLVM monomorphizes and auto-vectorizes cleanly.
   - Keep auxiliary-emitting kernels (`aux.rs`) strictly separate from non-aux kernels so default shading carries zero extra live registers.
   - Keep the `dz_mag2 < bla_max_r_z_sq` fast-reject check ahead of `BlaTable` memory loads.
   - Keep `MandelbrotEvaluator` (`standard.rs`) 8×-unrolled pre-chunk rollback loop intact and enum-dispatched (`FormulaEvaluator::MandelFast`).
   - Keep `unsafe` strictly confined to `crates/xaos-core/src/zoom/worker_pool.rs`.
2. Re-run `cargo run --release -- --speedtest` after each phase (using 3 warm back-to-back runs) and verify zero regressions against the `7ede824` baseline.

## Phase 0: concurrency soundness, cancellation and non-finite input hardening (critical / P0)

### 0.1 `WorkerPool::ensure_started` late-spawn race (null function-pointer UB and `remaining` corruption)

- **Files:** `crates/xaos-core/src/zoom/worker_pool.rs:79-80, 136-156, 175-198, 452-485`
- **Root Cause:**
  1. `worker_loop` initializes `let mut last_epoch = 0u64;` (`:453`) and waits only while `!job.shutdown && job.epoch == last_epoch` (`:457`), **without** checking `job.task_fn.is_null()` or seeding `last_epoch` from the pool's current `job.epoch`.
  2. When a job finishes, `WaitGuard::wait_and_clear` clears `job.task_fn = null` and `job.total = 0` (`:79-80`) while `job.epoch` stays `>= 1`.
  3. `ensure_started()` (`:136-156`) retries spawning missing threads on subsequent `par_for` calls **before** `par_for` locks `self.state.job` to publish the next job (`:189`).
  4. *(Minor)* Inside `ensure_started()`, `.name(format!("xaos-worker-{}", handles.len() + idx))` (`:146`) reads `handles.len()` while `handles.push(handle)` mutates it each iteration, producing thread names `0, 2, 4, ...`.
- **Concrete Scenario:**
  1. `WorkerPool::new(4)` (`worker_count = 3`). On call 1 to `par_for`, transient OS resource pressure causes thread #3's `spawn` to fail after #1 and #2 succeed (`active_workers = 2`). Call 1 finishes with `job.epoch == 1`, `job.task_fn == null`, `job.total == 0`, `state.remaining == 0`.
  2. On call 2, `ensure_started()` spawns thread #3 before `par_for` locks `state.job`.
  3. Thread #3 enters `worker_loop` with `last_epoch = 0`, observes `job.epoch (1) != 0`, exits `cvar.wait`, dereferences `task_ptr == null` via `unsafe { &*task_ptr }` (`:467`, **immediate UB**), and calls `state.remaining.fetch_sub(1, Ordering::AcqRel)` (`:480`) — either wrapping `0 → usize::MAX` (permanent `WaitGuard` deadlock) or decrementing call 2's `remaining` early and then running call 2 and decrementing a second time (unblocking `WaitGuard` while another worker still borrows the caller's stack closure `f` — **stack use-after-free**).
- **Zero-Regression Fix:**
  - Read `initial_epoch` while holding `self.state.job.lock()` and pass `initial_epoch` into `worker_loop(state, initial_epoch)` so `last_epoch = initial_epoch`.
  - Strengthen the wait predicate in `worker_loop` to:
    ```rust
    while !job.shutdown && (job.epoch == last_epoch || job.task_fn.is_null())
    ```
  - Capture `let base_idx = handles.len();` before `for idx in 0..missing` and name spawned threads `format!("xaos-worker-{}", base_idx + idx)`.

### 0.2 `RenderWorker::interrupt()` + `waitComplete()` deadlock and uncancellable `supersample_pixels`

- **Files:** `crates/xaos-desktop/src/gui/render_thread.rs:347-350, 355-363`, `crates/xaos-desktop/src/gui/app.rs:556, 1639`, `crates/xaos-core/src/zoom/mod.rs:331-475`, `crates/xaos-core/src/filters/mod.rs:815`
- **Root Cause:**
  1. When `Command::InterruptCalculation` (`Z` → `render_worker.interrupt()`) sets `cancel_flag = true` with no newer request queued, `worker_loop` executes `if was_cancelled { continue; }` without publishing a `CompletedFrame`. Because `maybe_submit_render` already consumed `session.dirty` and incremented `request_gen`, `last_completed_gen < request_gen` stays true indefinitely — deadlocking any script awaiting `xaos.waitComplete()`.
  2. `ZoomEngine::supersample_pixels` (`Ssaa4x4`/`Ssaa2x2`/`Adaptive`) accepts no `cancel: Option<&AtomicBool>`, blocking `RenderWorker::drop` (app exit) and `req.invalidate` across up to 16× full-resolution pixel evaluations.
- **Concrete Scenario:** Play a tutorial, press `Z` during a render while the script is awaiting `xaos.waitComplete()`: the tutorial stalls permanently. Alternatively, enable `Ssaa4x4` at 4K and close the app: exit blocks until the entire supersample pass finishes.
- **Zero-Regression Fix:**
  - Add `cancel: Option<&AtomicBool>` to `ZoomEngine::supersample_pixels` and forward it through `FilterPipeline::apply_full_frame_dt_cancellable` (keeping `apply_full_frame_dt` as a thin `None` wrapper) from `worker_loop`.
  - When `was_cancelled` fires in `worker_loop`, check whether `pending` has no newer request (and `!shutdown`): if so, publish a `CompletedFrame` for `req.generation` with `stats.incomplete = true, has_pending_work = false` (or gate `Command::InterruptCalculation` during active script playback) so `last_completed_gen` advances cleanly without deadlock.

### 0.3 Non-finite (`NaN`/`Inf`) and arithmetic overflow guards across core and overlays

- **Files & Fixes:**
  1. **`crates/xaos-core/src/bigfixed.rs:106-123` (`required_frac_limbs_for_decimal`):**  
     `needed_dec as f64 * LOG2_10` saturates `as usize` to `usize::MAX` on inputs such as `parse_zoom_target("1e-6000000000000000000 0")`, then panics in debug / wraps to `127` (`3` limbs instead of `MAX_FRAC_LIMBS = 20`) in release on `+ 128`.  
     *Fix:* Clamp `let needed_dec = frac_digits.saturating_sub(exp).clamp(0, 1024) as usize;` before multiplying by `LOG2_10`.
  2. **`crates/xaos-core/src/viewport.rs:202-209, 226-241, 265-296, 313-386`:**
     - Guard non-finite / `<= 0.0` `span` in `at_high_precision`, `scale_factor` in `zoom_toward_offset` / `zoom_toward_target`, and non-finite `focus_dx` / `focus_dy` in `zoom_toward_offset` (since `NaN.clamp(...)` returns `NaN`).
     - Upgrade `center_x` and `center_y` **independently** against `target_frac` in all four zoom/pan methods (instead of gating both on `if self.center_x.frac_limbs() < target_frac`, which freezes `center_y` when `center_x` already has more limbs).
     - When one axis of an anisotropic box hits `MIN_SPAN` or `MAX_SPAN`, assign `(self.span_x * eff_scale).clamp(MIN_SPAN, MAX_SPAN)` and `(self.span_y * eff_scale).clamp(MIN_SPAN, MAX_SPAN)` so aspect ratio and cursor anchor never desynchronize.
     - In `complex_rect`, avoid `self.span_y * aspect` overflow near `f64::MAX` by comparing `x_per_px = self.span_x.abs() / w` vs `y_per_px = self.span_y.abs() / h`.
     - In `zoom_toward_target`, when `scale_factor < 1.0 && eff_scale == 1.0` (already at `MIN_SPAN`), still apply a minimum recenter blend; whenever `rem = 1.0 - recenter_blend < 0.5`, anchor from `target` (`target.with_precision(px_frac).add_f64(-dx * rem)`) so huge single zoom steps keep full 53-bit precision relative to the destination instead of stalling `~5.5e-17` away.
  3. **`crates/xaos-core/src/nav/session.rs:956-999` (`set_view`, `set_view_smooth`), `crates/xaos-core/src/scripting/clock.rs:370-485` (`schedule_*`), `crates/xaos-desktop/src/scripting/boa_runtime.rs:885-995`:**  
     Reject or sanitize non-finite / non-positive `span_x`, `span_y`, angles, and `duration_secs` (omitting `span` in `xaos.setView({ x: -0.75, y: 0 })` yields `NaN`, permanently poisoning `Viewport` and emitting invalid JSON; `+Inf` duration hangs `elapsed / duration == 0.0`).
  4. **`crates/xaos-core/src/filters/motion_blur.rs:76` & `crates/xaos-core/src/overlay/cpu_render.rs:171`:**  
     Replace unchecked `width * height` before slice length checks with `width.checked_mul(height)`.
  5. **`crates/xaos-core/src/overlay/mod.rs:353-355` (`ToastQueue::push`):**  
     Sanitize `+Inf` / `NaN` durations (`overlay.notify("msg", Infinity)`) with `let dur = if duration_secs.is_finite() { duration_secs.clamp(0.1, 60.0) } else { 3.0 };`.

## Phase 1: deep-zoom perturbation, `ReferenceOrbit`, BLA and `BigFixed` correctness (critical / high)

### 1.1 Perturbation DE rebase double-step, lost `de_overflow` / `hit_exhausted` and deep-Julia homogeneous DE underflow

- **File:** `crates/xaos-core/src/fractal/perturbation.rs:287-335, 846-901, 1438-1528, 1854-1946, 2174-2506`
- **Root Cause & Concrete Scenarios:**
  1. **Double derivative step on rebase handoff (`:2219` + `:2272/:2301`, `:2429` + `:2465/:2491`):** `trace_with_de_unscaled` and `trace_with_de_rescaled` execute `step_conformal_deriv` *before* the Zhuoran rebase/handoff check while `dz`/`u` and `iter += 1` advance *after*. Whenever a rebase crosses `UNSCALE_MAG_THRESHOLD` (guaranteed on every deep-zoom DE pixel outliving an escaped reference orbit at `ref_idx == ref_max`) or `< 1e-130` handback, the callee re-enters at the same `iter` and steps `(dr, di)` a second time ($4\times$ DE error on `Mandel`, up to $2304\times$ on `Mandel9` per `ref_max` rebase).
  2. **Lost `de_overflow` and `hit_exhausted` flags (`:901, :1528, :1946, :2373-2374`):** All four `trace_*_rescaled` functions hardcode `let mut hit_exhausted = false;`, and `trace_with_de_rescaled` hardcodes `let mut de_overflow = false;`. An unscaled → rescaled `< 1e-130` handback erases both flags, resurrecting frozen derivatives (emitting bogus non-zero `dist_est`) and dropping exhaustion recovery.
  3. **Homogeneous Julia DE underflow (`:287-335, :2174-2260, :2394-2462`):** With `add_c = 0.0`, initializing `(dr, di) = (pixel_step, 0.0)` allows `Mandel9` Julia orbits at `span = 1e-220` spending ~13 iterations near `|z| ≈ 0.1` to underflow `(dr, di)` permanently to `0.0`, producing `dist_est = 0.0` despite later escaping.
- **Zero-Regression Fix:**
  - Move `if !de_overflow { step_conformal_deriv(formula, z_r, z_i, dr, di, add_c); }` in both `trace_with_de_unscaled` and `trace_with_de_rescaled` to **after** the rebase/handoff block (immediately before `step_delta_*` and `iter += 1`), and step `step_conformal_deriv(formula, fr, fi, dr, di, 0.0)` inside the `is_julia && ref_idx == ref_max` direct-`f64` continuation loop.
  - Thread `mut hit_exhausted: bool` through all four `trace_*_rescaled` functions and `mut de_overflow: bool` through `trace_with_de_rescaled` (passing `false` on initial entry).
  - For `is_julia` DE, initialize `(dr, di) = (1.0, 0.0)` with `de_exp2: i32 = 0` threaded across unscaled ↔ rescaled handoffs; rescale by `2^-512` (`de_exp2 += 512`) when `max(|dr|, |di|) > 1e150` and by `2^512` (`de_exp2 -= 512`) when `0.0 < max(|dr|, |di|) < 1e-150`, folding `2^-de_exp2 / step` back at finalization.

### 1.2 `ReferenceOrbit::extend` duplicate landing point and `BigFixed` `add_mag_into` overflow / high-degree escape tail

- **Files:** `crates/xaos-core/src/fractal/orbit.rs:135-287, 460-470, 543-589`, `crates/xaos-core/src/bigfixed.rs:658-666`
- **Root Cause & Concrete Scenarios:**
  1. **Duplicate landing point (regression in `7ede824`):** When `iter == target_max_iter` triggers `!(zr_f^2 + zi_f^2 < bailout)`, `extend_inner` intentionally leaves `self.escaped = false` so `orbit_worker` knows the orbit survived `0..target_max_iter`, **but returns early without stepping `last_zr`/`last_zi` or recording the escape**. On `ReferenceOrbit::compute(..., 4, 4.0)` at `c = 0.5` followed by `extend(10, 4.0)`, the unstepped `Z_5 = 3.15333557` is pushed a second time at `z_re[6]`, corrupting neighbor deltas and BLA tables.
  2. **`add_mag_into` wraparound:** `from_f64`, `mul_into`, and `square_into` saturate on 64-bit integer-limb overflow, but `add_mag_into` silently drops final `carry`. On `Mandel9` at `c = (0.98, 0.0)` with `bailout_sq = 1e5`, `z_2 = 213.15` saturates `z_2^9` to `+u64::MAX`, and `+ 0.98` wraps modulo $2^{64}$ back to `0.98 == z_0` — trapping an escaping point in an infinite fake period-3 interior loop.
  3. **Saturation cancellation on high powers:** When two terms saturate independently to `+MAX`, `p1.sub_into(&p2, out_r)` yields `0.0`, corrupting the angle/magnitude of `Z_{ref_max}` pushed into `orbit.z_re/z_im`.
- **Zero-Regression Fix:**
  - Add `landing_escaped: bool` to `ReferenceOrbit` (copied in `clone_without_bla`). Set it when `iter == target_max_iter` escapes. At the top of `extend_inner` when `!is_fresh && self.landing_escaped`: if the last pushed point still satisfies `!(zr_last^2 + zi_last^2 < bailout)`, set `self.escaped = true; self.landing_escaped = false; self.max_iterations = target_max_iter;` (rebuilding BLA if `bailout != self.bailout_sq`) and return `true`; otherwise (raised `bailout`), clear `landing_escaped`, step `scratch.step_formula` once, and resume.
  - In `bigfixed.rs:add_mag_into`, saturate `out[..=frac_limbs].fill(u64::MAX)` when final `carry != 0`.
  - In `orbit.rs`, once `zr_f * zr_f + zi_f * zi_f >= safe_bigfixed_limit_sq(formula)` (below $(2^{60})^{2/p}$, e.g. `1e18` deg 2, `1e12` deg 3, `1e9` deg 4, `1e7` deg 5, `1e6` deg 6, `8192.0` deg 9 — never reached for standard `bailout_sq <= 8192.0`), complete the remaining 1–3 pre-bailout iterations in `f64` (storing `overflow_f64: Option<(f64, f64)>` for `extend`).

### 1.3 Symmetric `NaN` propagation in 4-wide BLA guards and $`u`$-space `diffabs_scaled` for `BurningShip`

- **File:** `crates/xaos-core/src/fractal/perturbation.rs:97-115, 2619-2630`
- **Root Cause & Concrete Scenarios:**
  1. `if !(m2 <= best) { best = m2; }` erases `NaN` in lanes 0–2: when lane 0 sets `best = NaN` and lane 1 has `m2 = 0.0`, `!(0.0 <= NaN)` evaluates `true` and overwrites `best = 0.0`. Only lane 3 propagates `NaN`.
  2. In `diffabs_scaled(a, u, s)`, at `s = 1e-250`, whenever `a == 0.0` (every `ref_idx = 0` rebase and real-axis miniship) and `u < 0` with `s * u` underflowing to `-0.0`, `0.0 + (-0.0) >= 0.0` evaluates `true`, returning `u` instead of `-u` (200% sign flip).
- **Zero-Regression Fix:**
  - Replace the loop in `max_4_nan_prop` / `max_mag2_4` with a symmetric branchless tree using:
    ```rust
    #[inline(always)]
    fn nan_max(a: f64, b: f64) -> f64 {
        if a > b || a.is_nan() { a } else { b }
    }
    ```
  - Compute `diffabs_scaled` directly in $`u`$-space:
    ```rust
    #[inline(always)]
    fn diffabs_scaled(a: f64, u: f64, s: f64) -> f64 {
        let au = a / s;
        if au.is_finite() { diffabs(au, u) } else if a >= 0.0 { u } else { -u }
    }
    ```

## Phase 2: zoom engine invariants, XaoS formula parity and palette/filter accuracy (high)

### 2.1 `ZoomEngine` glitch lock-in, `has_valid_frame` invariants, supersampling alignment and aux scheduler deadlines

- **Files:** `crates/xaos-core/src/zoom/mod.rs:338-416, 489-495, 579-628, 806-875, 951-1031, 1609-1612, 1694-1715, 1875-1939`, `crates/xaos-core/src/zoom/scheduler.rs:321-425`
- **Issues & Fixes:**
  1. **Settled frame locks in glitched pixels (`zoom/mod.rs:951-1031, 1694-1715`):** When an interactive frame sets `prev_ref_exhausted = true` and `RenderWorker`'s immediate settled pass (`interactive = false`) cancels the still-running `OrbitWorker` and replaces `cached_orbit` synchronously, it clears `prev_ref_exhausted = false` **without** setting `needs_full_reset = true`, allowing the Zero-Copy Identity Fast Path (`zero_copy = true`, 0 pixels recalculated) to freeze glitched pixels permanently.  
     *Fix:* Track `prev_orbit_degraded: bool` when an interactive frame proceeds with `!good_prec` or severe `!in_range` (`> 16.0 * half_width/height`). In **both** `try_recv()` (`:953`) and sync replacement (`:1028`), if `self.prev_ref_exhausted || self.prev_orbit_degraded`, set `self.needs_full_reset = true; self.has_valid_frame = false;` before clearing both flags. Include `self.prev_orbit_degraded` in `has_pending_work()`.
  2. **Stale `has_valid_frame = true` (`zoom/mod.rs:489-495, 579-628, 806-850, 1875-1924`):** `set_exact_rotation_rad`, `set_coloring` (after allocating zeroed `curr_aux`), `set_spec`, `set_config`, `set_max_iterations`, and mid-frame cancellations leave `has_valid_frame = true` while `needs_full_reset = true`. Explicit `cancel` during DP passes also runs `fill_uncalculated_gaps` and saves smeared buffers into `prev_samples`.  
     *Fix:* Clear `self.has_valid_frame = false` whenever setting `self.needs_full_reset = true`; guard immediate recolor/mutation helpers with `self.has_valid_frame && !self.needs_full_reset`; on explicit `cancel` (not `time_budget`) during DP, set `needs_full_reset = true; has_valid_frame = false; stats.incomplete = true; return stats;` without gap-smearing or committing.
  3. **Off-by-one decrease & premature keyframe snapshot (`zoom/mod.rs:870, 1930`):** Change `s.iter > clamped` to `s.iter >= clamped` in `update_max_iterations_smooth` (exterior `iter` is `0..max_iterations`). Guard `keyframes.maybe_record` with `!stats.incomplete && !self.pending_iter_increase && !self.prev_ref_exhausted && !self.prev_orbit_degraded`.
  4. **`supersample_pixels` offset & deep-zoom fallback (`zoom/mod.rs:348-416`):** Validate `rect` scale match and add rotated `(shift_x, shift_y)` (`prev_origin - rect.origin`) when reusing `prev_x_offsets`/`prev_y_offsets` (fixing ±2 px shift after zero-copy frames). Allow `orbit_compatible` when mode/seed matches and `in_range && good_prec` even when `o.max_iterations < self.spec.max_iterations` (or `o.escaped && !self.prev_ref_exhausted`).
  5. **Aux Pass 2 deadline bypass (`scheduler.rs:337`):** Maintain and increment live `clean_x_count` as column chunks finish (matching `clean_y_count` in Pass 1) so interactive deadlines are honored even when `< 2` columns were initially reused.

### 2.2 XaoS formula bailout and kernel parity

- **Files:** `crates/xaos-core/src/fractal/mod.rs:505, 559`, `crates/xaos-core/src/fractal/kernels/classic.rs:594`, `crates/xaos-core/src/fractal/kernels/aux.rs:173, 459, 996, 1425`, `crates/xaos-core/src/zoom/transfer.rs:239-271`
- **Issues & Fixes:**
  1. **`Trice` & `Mlambda` default bailout (`fractal/mod.rs:505, 559`):** Change `default_bailout_sq` from `256.0` to `4.0` (matching `XaoS/src/include/config.h:52`). `Trice` ($z_{n+1} = 0.5(z_n^2 + z_n) + c$) relies on bailout clipping at `|z|^2 = 4.0` for its Triceratops silhouette in `trice.js`, and `Mlambda` requires `4.0` so outer points `4 <= |c|^2 < 256` escape instead of collapsing to `0` in `fourfr.js`.
  2. **`Magnet` / `Magnet2` periodicity order (`classic.rs:594`, `aux.rs:459`):** Guard periodicity with `if mag < MAGNET_INF_BAILOUT && dist1 > conv_thresh && tracker.check_and_update(zr, zi)` so converging orbits near `z = 1` aren't falsely flagged interior.
  3. **`aux.rs` cardioid bailout guard (`aux.rs:173, 996, 1425`):** Add `&& p.bailout_sq >= 4.0` to `allow_cardioid`, matching `standard.rs`.
  4. **Defensive symmetry aux guard (`transfer.rs:239-271`):** Pass `aux: &mut SampleAux` (mirroring `aux` when active, or asserting `!aux.is_active()` for signed modes) in `apply_row_symmetry` and `apply_column_symmetry`.

### 2.3 Palette and filter pipeline accuracy

- **Files:** `crates/xaos-core/src/palette/{transfer.rs:901-929, lut.rs:193-247, generate.rs:134-315, io.rs:124-160, 243-295}`, `crates/xaos-core/src/zoom/mod.rs:593-626`, `crates/xaos-core/src/filters/{threed.rs:101-113, mod.rs:465-677}`
- **Issues & Fixes:**
  1. **`IterPlus*` `f32` precision collapse & term absorption (`palette/transfer.rs:912-929`, `zoom/mod.rs:593-626`):**  
     `IterPlusRealDivImag` / `IterPlusAll` cast raw unwrapped `iter` to `f32` before modulo wrapping (losing fractional precision at `iter >= 2^18`), while `IterPlusReal` / `IterPlusImag` add `fast_mod_cycle(iter) as f32 + a.z_re` (completely absorbing `iter` on `Mandel9` where `|z| ~ 16^9`).  
     *Fix:* Wrap in `f64` before casting to `f32`:
     ```rust
     let pos = (palette.fast_mod_cycle(iter) as f64 + term_f64).rem_euclid(cycle) as f32;
     ```
  2. **`from_stops_in_space` drops black `stops[0]` (`palette/lut.rs:202`):** Remove `let prepend_interior = stops[0] != [0, 0, 0];` and always reserve `colors[0] = 0x0000_0000` so black first stops remain in the exterior cycle with exact `stop_count * seg` `cycle_len`.
  3. **`SmoothLog` flag & XaoS `C256` palette emulator (`palette/lut.rs`, `palette/transfer.rs:901`, `palette/generate.rs`):**  
     Replace `palette.cycle_len() >= 32_768` (which creates a 256× cliff for custom/TOML gradient palettes with `lut_size >= 32_768`) with an explicit `xaos_65k_scaling: bool` field on `TrueColorPalette` set `true` only on 65k legacy procedural LUTs. Add a 256-entry XaoS `C256` procedural mode (`max_entries = 255`, `xaos_65k_scaling = false`) controlled by `PaletteSettings::xaos_c256: bool` to support XaoS `(filter 'palette #t/#f)` in `mset.xaf`, `palette.xhf`, `outcolor.xaf`, `trice.xaf`, `other.xaf`, `octo.xaf`, `elevators.xpf`, and `spiral.xpf`.
  4. **`ThreeDFilter` bottom-row black void (`filters/threed.rs:101-113`):** Remove `first` and lines `109–112`, keeping `let mut prev_sy = h as isize - 1;` so raised terrain at `y = h - 1` extrudes its front face cleanly from `h - 1` up to `sy` while `hc == 0` stays anchored with zero smear.
  5. **`FilterPipeline` mutual exclusion & `CoordMapping` (`filters/mod.rs:465-677`):** Normalize `if config.threed.enabled { config.stereogram.enabled = false; }` inside `FilterPipeline::set_config` and use `config.uses_stereogram()` consistently at `:506, :728, :813`. Add `threed_sin_elev: f64` tilt/inversion to `CoordMapping`, plus `CoordMapping::render_complex_rect(&self, screen_rect)` and `screen_to_complex_offset_from_screen_rect` so overscanned `FastBilinear`/`FastBicubic` rotation matches `ExactAnalytic`.
  6. **`palette/io.rs` TOML escaping & inline comments (`:124-160, :243-295`):** Replace chained `.replace(...)` in `strip_quotes` with a single-pass escape scanner decoding `\\`, `\"`, `\n`, `\r`, `\t`, and strip unquoted inline `#` comments in `parse_palette_toml`.

## Phase 3: custom palette persistence, unified rotation, undo history and lossless I/O (critical / high)

### 3.1 Custom and `.pal`/`.toml`-imported palette persistence

- **Files:** `crates/xaos-core/src/nav/session.rs:149-171, 357-382, 1491-1503, 1616-1650`, `crates/xaos-core/src/scene/mod.rs:171-198, 403-432`, `crates/xaos-core/src/nav/position_url.rs:151-159, 416-435`, `crates/xaos-desktop/src/gui/inspector/color_editor.rs:583-595`
- **Root Cause:** `SessionController::set_custom_palette` updates only controller-local `active_palette_spec`/`active_palette_cache`; `PaletteSettings` has no `custom_spec: Option<PaletteSpec>` field. Undo/Redo, `restore_state`, `same_snapshot`, `.xaos.json` save/load, and Position URLs discard custom stops, `lut_size`, and `interior_rgb`, reverting to preset `0` while `ColorEditorSection` falsely highlights preset `0` as `"Active"`.
- **Zero-Regression Fix:**
  - Add `pub custom_spec: Option<PaletteSpec>` and `pub xaos_c256: bool` to `PaletteSettings` (dropping `Copy` while retaining `Clone, Debug, PartialEq` — verified zero `Copy`-dependent callers).
  - Populate `custom_spec` in `set_custom_palette`, clear it in `set_palette_preset`/`generate_random_palette`, update `custom_spec.as_mut()` in `set_palette_interpolation`, and rebuild from `custom_spec` first in `with_state` and `restore_state`.
  - Serialize/deserialize `custom_spec` in `scene/mod.rs` and `nav/position_url.rs` (compact `palette=custom:...`), and guard the `"Active"` preset card badge in `color_editor.rs` with `session.state().palette.custom_spec.is_none()`.

### 3.2 Unified viewport rotation across session, tools, autopilot, overlays and orbit search

- **Files:** `crates/xaos-core/src/nav/session.rs:55-92, 360, 581-583, 899-915, 1174, 1618, 1660-1722`, `crates/xaos-core/src/nav/autopilot.rs:410-430`, `crates/xaos-core/src/zoom/orbit_worker.rs:367-368`, `crates/xaos-core/src/overlay/{mod.rs:84-110, 413-463, 584-671, cpu_render.rs:66-163}`, `crates/xaos-desktop/src/gui/{tools.rs:202, 314, overlays.rs:107-170, 437-447, 556-567}`
- **Issues & Fixes:**
  1. Replace `self.state.angle_rad = 0.0;` in `SessionController::set_mode` (`session.rs:1174`) with `self.reset_rotation();`. Normalize/sync `filters.rotate.angle_rad` with `state.angle_rad` in `with_state`, `restore_state`, and `SceneFile::from_json`. Sync `engine.set_exact_rotation_rad(...)` in `SessionController::sync_to_engine` when `uses_exact_rotation()` (else `0.0`).
  2. Transform `(zoom_box.center_dx, zoom_box.center_dy)` with `self.rotate_screen_offset(...)` in `commit_zoom_box` and apply `zoom_box.angle_rad` via `self.set_angle_rad(...)`. In `tools.rs:202, 314`, pass `session.state().filters.effective_rotation_rad() - self.angle_rad as f64`.
  3. Rotate Autopilot target offsets when `uses_exact_rotation()` is active, and fix `orbit_worker.rs:367-368` probe rotation sign to `(udx * cos_r + udy * sin_r, -udx * sin_r + udy * cos_r)`.
  4. Add rotation-aware projection (`angle_rad`) to `GridOverlay` (emitting clipped screen segments `(start_px, end_px)` over rotated bounds `hypot(span_x, span_y)`, lowering `nice_grid_step` clamp from `1e-300` to `1e-306`, and computing per-axis step if `count > MAX_GRID_LINES_PER_AXIS`), `OverlayPoint::Complex`, `OrbitInspectorOverlay`, and `JuliaExplorerOverlay`. In `cpu_render.rs`, preserve `Screen { x: 1.0, y: 1.0 }` border lines and use `gradient = 0.0` when `dx.abs() < 1e-12`.

### 3.3 Explicit iteration sync, complete undo/redo history, `scripted_julia_seed` lifecycle and lossless I/O

- **Files:** `crates/xaos-core/src/nav/{session.rs:694-718, 809-817, 899-930, 1065-1102, 1200-1284, 1305-1379, 1698-1718, history.rs, position_url.rs:108-189, config.rs:157-240, 344-424}`, `crates/xaos-core/src/scene/mod.rs:70-107, 137-169, 344-368`, `crates/xaos-desktop/src/gui/render_thread.rs:312-324`
- **Issues & Fixes:**
  1. **Explicit iteration changes bypass zoom hysteresis:** Add `pub iter_limit_changed: bool` to `SessionDirtyFlags` and `RenderRequest`; compare `prev_effective` vs `next_effective` in `scale_iter_multiplier`, `set_iter_multiplier`, and `set_manual_max_iterations` (setting `iter_biased_down |= next < prev` and `iter_limit_changed |= next != prev`). Apply `target_iter` immediately when `iter_limit_changed` is true so `+` (`×1.25`), slider edits in `(1.0×, 1.25×]`, and `Manual → Auto` take effect immediately. In `set_solid_guess_range`, set `needs_redraw = true` and `invalidate_engine = true` when lowering the range.
  2. **Undo/Redo completeness:** Update open `"Rotate"` gestures in `set_angle_rad`, push/update `"Zoom Box"` in `commit_zoom_box`, push labeled entries in `toggle_julia_mode`, `reset_view`, and `apply_target(jump)`, and in `SessionController::undo()` push `self.state.clone()` before decrementing `cursor` if `!self.state.same_snapshot(&self.history.current().state)`.
  3. **`scripted_julia_seed` lifecycle:** Clear `self.state.scripted_julia_seed = None` in `apply_formula_selection`, `reset_view`, `toggle_julia_explorer`, `toggle_julia_split_view`, and script stop/completion so Julia Explorer hover is never left frozen after a tutorial.
  4. **Deep Julia seed precision:** Format `FractalMode::Julia { seed_re, seed_im }` in `scene/mod.rs` and `position_url.rs` with `digits.max(seed_re.frac_limbs().max(seed_im.frac_limbs()) * 20).min(385)` (removing the `.min(64)` cap and viewport-span truncation).
  5. **Lossless Bookmarks / URLs / Scenes / TOML:** Encode/decode non-default `periodicity`, `pert`, `cycle`, `cyclespd`, `c256`, `custom_spec`, and active `filters` in `position_url.rs`; serialize non-default `base_min_iterations` and `max_iterations_cap` in `scene/mod.rs` (parsing `max_iterations_cap` before clamping `max_iterations`); escape `< 0x20` / `0x7F` control bytes and accept top-level `bookmarks = []` in `nav/config.rs`.

## Phase 4: scripting, recorder, XaoS asset converter and desktop UX polish (critical / high)

### 4.1 `SessionRecorder` 60/120 Hz motion coalescing and complete setup/delta emission

- **File:** `crates/xaos-core/src/scripting/recorder.rs:69-272`
- **Root Cause:** At 60/120 Hz (`dt ≈ 0.0167s < 0.05s`), `record_snapshot` zeroes `self.pending_dt = 0.0` on every moving frame and emits synchronous `await xaos.setView(...)` instead of accumulating into a morph, producing `0.000s` instant-teleport scripts. Idle time prior to a discrete `setFormula` is also swallowed into a post-switch morph instead of pre-switch `await sleep(dt)`. `emit_full_setup` / `record_snapshot` also omit initial Julia mode/seed, `spanY`, angle, `z0_offset`, calculation settings, procedural/custom palette & cycling, truecolor/DE modes, `EdgeMode::Xaos2` (`"edge2"`), and active filters.
- **Zero-Regression Fix:**
  - Maintain separate `idle_dt` and open continuous morph state (`pending_morph_dt`, start/latest view, angle, Julia seed); coalesce sub-50ms frames until motion stops, a discrete change occurs, or `stop()` is called.
  - Flush accumulated `idle_dt` as `await sleep(idle_dt)` *before* discrete jumps (`formula_changed`, `plane_changed`, mode switches).
  - Emit and diff all missing `SessionState` fields in `emit_full_setup` and `record_snapshot` (including `"edge2"` and `"palette"`).

### 4.2 `VirtualClock`, `BoaScriptRuntime` intra-turn consistency and playback pause/speed/seek sync

- **Files:** `crates/xaos-core/src/scripting/clock.rs:138-174, 443-460, 500-555`, `crates/xaos-desktop/src/scripting/boa_runtime.rs:64-217, 346-360, 1013-1065, 1326-1343, 1915-2080`, `crates/xaos-desktop/src/gui/app.rs:1107-1115, 1585-1655`
- **Issues & Fixes:**
  1. **Multi-turn `morphAngle(720)`:** In `VirtualClock::schedule_angle_morph`, apply `shortest_angle_delta` only when both `start_rad` and `end_rad` are within `[-π - 1e-9, π + 1e-9]`; otherwise use unwrapped `end_rad - start_rad` (fixing `other.js:446` and `features.js:5485`).
  2. **Anisotropic `ViewMorph` & large-`dt` `zoom_center`:** Compute a single dominant-span weight `(s0_dom, s1_dom, s_cur_dom)` in `ViewMorph` for both `cx` and `cy` (matching XaoS `ui_helper.cpp:1508-1536`). When `actual_factor < 1.0` in continuous zoom `zoom_center`, anchor relative to destination `tx`/`ty` (`tx.with_precision(frac).add_f64(vp.center_x.sub_to_f64(tx) * actual_factor)`).
  3. **Intra-turn cache consistency & lazy `toSceneJson()`:** Eagerly update `b.cached_viewport`, `b.cached_angle_rad`, and `b.cached_julia_seed` inside `setFormula`, `setJuliaMode`, and `loadScene` (and mirror them in `NoopScriptHost` during `estimate_script_duration`). Remove `host.to_scene_json()` from per-tick `sync_from_host` and compute `toSceneJson()` lazily on call after flushing `queued_ops`.
  4. **Deterministic `restart()` / `seek()` / pause / speed:** Snapshot `initial_state: Option<SessionState>` in `load_script` and restore it in `restart()` / `seek()`. Advance palette cycling and continuous auto-rotation by `step` inside `seek()`. In `app.rs`, gate/scale `session.step_frame` `dt` by `0.0` when `script_runtime.is_paused()` and `dt * script_runtime.speed()` during active playback.

### 4.3 `tools/convert_xaos_assets.py` sync and desktop shell UX polish

- **Files:** `tools/convert_xaos_assets.py`, `crates/xaos-desktop/src/bundled_assets.rs`, `crates/xaos-desktop/assets/{tutorials,examples}/*`, `crates/xaos-desktop/src/gui/app.rs:719-725, 950-980, 1591`, `crates/xaos-desktop/src/commands.rs:1498-1522`, `types/xaos.d.ts`
- **Issues & Fixes:**
  1. Update `tools/convert_xaos_assets.py` to translate `(filter 'palette #t/#f)` (`await xaos.setFilter("palette", true/false)` in tutorials and `"c256": true` in examples), restrict `BUNDLED_TUTORIALS` strictly to the 29 `TUTORIAL_MENU_GROUPS` entries (so the 7 pruned tutorials are never resurrected), preserve the `#[cfg(test)] mod tests` block at the bottom of `bundled_assets.rs`, document `"palette"` in `types/xaos.d.ts`, and note the `usrform` dependency on the formula compiler plan in `new40.xaf` (`iter.xaf`).
  2. In `app.rs`: cancel active scripts and zoom boxes when opening/dropping a `.xaos.json` scene; persist Inspector header theme/locale changes to `self.user_config` (`save_default()`); return the actual fractal canvas `Rect` from `render_canvas_panel` and pass it into `show_playback_bar` instead of `ctx.screen_rect()`; and clear `scripted_julia_seed` on script stop/completion.
  3. Add `CommandRegistry::search_localized(&self, query: &str, localizer: &Localizer)` in `commands.rs` so the Command Palette matches translated labels and categories.

## Phase 5: zero-regression hot-path and frame-loop performance optimizations (medium)

### 5.1 Pre-blur frame caching during static `MotionBlur` settle

- **Files:** `crates/xaos-core/src/zoom/mod.rs` (`pixel_generation: u64`), `crates/xaos-core/src/filters/mod.rs:810-851`
- **Root Cause:** When `Antialias` (`Ssaa4x4`/`Ssaa2x2`/`Adaptive`) + `MotionBlur` are both enabled and motion stops, `FilterPipeline::apply_full_frame_dt` re-runs full-frame supersampling (up to 16× per pixel!) and all sample/image filters on every ~16 ms blur settle tick (~50 frames) to reproduce the identical pre-blur image already stored in `self.motion_blur.last_src`.
- **Zero-Regression Fix:** Increment `pixel_generation: u64` on `ZoomEngine` in `resolve_pixels`, `resize`, and `invalidate`. Cache `(pixel_generation, rect_key, mapping, pre_blur_config, interactive)` + `last_aa_stats` in `FilterPipeline`; when `self.config.motion_blur.enabled && !self.motion_blur.is_settled()` and the signature matches `self.motion_blur.last_src`, step `self.motion_blur` directly toward the cached buffer.

### 5.2 Perturbation and BLA hot-path tightening

- **Files:** `crates/xaos-core/src/fractal/perturbation.rs:899-1305, 1525, 1943, 2370`, `crates/xaos-core/src/fractal/bla.rs:256-267`
- **Root Cause:** All four `trace_*_rescaled` functions invoke `libm::hypot` *before* the early `initial_u_mag2 >= transition_u_sq` handoff (8 `_hypot` calls per 4-pixel deep-zoom packet). `BlaTable::build_conformal` calls `hypot` twice per merged node including `hypot(0.0, 0.0)` in Julia mode. `evaluate_4_samples_general` runs an 8-way `match formula` 4× per iteration, recomputes reference powers 4× per step, and drops all 4 lanes to scalar on the first single-lane rebase.
- **Zero-Regression Fix:**
  - Move `dc_mag` below the `initial_u_mag2 >= transition_u_sq` early handoff in all four `trace_*_rescaled` functions.
  - Use an inline `fast_hypot(x, y)` helper (`(x * x + y * y).sqrt()` when `1e-150 <= max(|x|, |y|) <= 1e150`, scaled fallback outside), and skip `bx_mag` when `is_julia` in `BlaTable::build_conformal`.
  - Monomorphize `evaluate_4_samples_general` over `<const FORMULA: u8, const IS_JULIA: bool>`, hoist reference-orbit powers (`Z^2, Z^3, Z^4, |Z|, zr / s`) outside `for lane in 0..4`, and handle simultaneous rebases / single-lane escapes in-loop (matching `evaluate_4_samples`).

### 5.3 UI idle-frame allocation and upload elimination

- **File:** `crates/xaos-desktop/src/gui/app.rs:1068-1155`
- **Root Cause:** When Julia Explorer is open, `render_canvas_panel` calls `julia_renderer.render_julia` and re-uploads a 256×256 RGBA texture to `wgpu` on every idle frame; `format_center_coords()` also allocates decimal `BigFixed` strings every frame even when `status_mode != StatusMode::Full`.
- **Zero-Regression Fix:** Cache `(formula, plane, z0_offset_bits, seed_bits, preview_dim, palette_version, smooth_coloring, phase_bits)` on `XaosApp` to skip redundant Julia renders/uploads when unchanged, and skip `format_center_coords()` when `self.overlay_scene.status_mode != StatusMode::Full`.

## Verification and regression-test matrix

### New regression tests to add

| Phase | Test | Guards Against |
| --- | --- | --- |
| 0 | `worker_pool` late-spawn epoch sync (wait predicate ignores `task_fn.is_null()` and seeds `last_epoch`) | Phase 0.1 |
| 0 | `RenderWorker::interrupt()` during active request still advances `last_completed_gen` cleanly; `supersample_pixels` aborts promptly on `cancel` | Phase 0.2 |
| 0 | `required_frac_limbs_for_decimal("1e-6000000000000000000")`; `Viewport` asymmetric `center_y` limb upgrade, `NaN` span/scale rejection, `f64::MAX` `complex_rect`, huge-step `zoom_toward_target`; `MotionBlur` overflowing dims; `ToastQueue` `+Inf` duration | Phase 0.3 |
| 1 | Deep-zoom DE (`1e-150`) across `ref_max` & `< 1e-130` handback matches reference (no double step / no lost `de_overflow` or `hit_exhausted`); deep `Mandel9` Julia DE stays non-zero | Phase 1.1 |
| 1 | `ReferenceOrbit::compute(..., 4, 4.0)` at `c = 0.5` then `extend(10, 4.0)` matches fresh `compute(..., 10, 4.0)`; `Mandel9` at `c = (0.98, 0.0)`, `bailout_sq = 1e5` escapes (no `add_mag_into` wrap cycle) | Phase 1.2 |
| 1 | `evaluate_4_samples` with `NaN` in lane 0, 1, 2, and 3 matches scalar `iter == 0`; rescaled `BurningShip` at `a == 0.0, s = 1e-250, u < 0` flips sign properly | Phase 1.3 |
| 2 | Settled pass after `prev_ref_exhausted` (with sync orbit fallback) triggers full reset instead of zero-copy; `set_coloring` clears `has_valid_frame`; `supersample_pixels` alignment after zero-copy & deep-zoom `o.escaped`; Aux Pass 2 honors deadline when `clean_xs.len() < 2`; `update_max_iterations_smooth` clamps `iter == clamped` | Phase 2.1 |
| 2 | `Trice` and `Mlambda` default `bailout_sq == 4.0`; `Magnet` near `z = 1` convergence with coarse `periodicity_tolerance`; `aux.rs` cardioid with `bailout_sq = 1.0` | Phase 2.2 |
| 2 | `IterPlusRealDivImag` at `iter = 20_000_001` & `Mandel9` `IterPlusReal`; `from_stops(&[[0,0,0],[255,0,0]], 1)` has `cycle_len == 2`; `SmoothLog` custom `lut_size = 32_768` continuity; `ThreeDFilter` bottom-row raised terrain has no black void; `palette/io.rs` `\n`/`\r` & inline `#` comments | Phase 2.3 |
| 3 | Custom `.pal` / edited gradient survives Undo/Redo, `.xaos.json`, and Position URL round-trip | Phase 3.1 |
| 3 | `set_mode` resets `filters.rotate`; rotated `ZoomBoxCommit`, `GridOverlay`, `OverlayPoint::Complex`, `Autopilot`, `orbit_worker`, and `sync_to_engine` agree at `90°` & `45°` | Phase 3.2 |
| 3 | `scale_iter_multiplier(1.25)` updates engine `1000 → 1250` immediately; `set_solid_guess_range(0)` recalculates static view; Undo after `R`/`J`/Autopilot restores prior view; `scripted_julia_seed` cleared on formula switch; 128-digit Julia seed round-trips `.xaos.json` & URL; Position URL preserves filters/periodicity/cycling; top-level `bookmarks = []` stays empty | Phase 3.3 |
| 4 | `SessionRecorder` 60 Hz continuous zoom (300 frames at `dt = 1/60`) emits finite `~5.0s` morph script (not `0.0s`); idle-before-`setFormula` emits `sleep` first | Phase 4.1 |
| 4 | `VirtualClock::schedule_angle_morph(0, 4*PI)` produces `4*PI` delta (`other.js` `morphAngle(720)`); anisotropic `ViewMorph` stays collinear; `seek()` restores `initial_state` and advances cycling; intra-turn `setFormula` + `getView` matches post-drain view | Phase 4.2 |
| 4 | `convert_xaos_assets.py` preserves 29 tutorials, `bundled_assets.rs` tests, and emits `setFilter("palette", ...)` | Phase 4.3 |
| 5 | Static `MotionBlur` + `Ssaa2x2` settle reuses cached pre-blur pixels (0 extra SSAA passes after frame 1); release `--speedtest` shows zero regressions vs `7ede824` | Phase 5 |

### Required verification gates

```bash
# 1. Full test suite
cargo test --workspace

# 2. Optional feature matrix
cargo check -p xaos-desktop --no-default-features
cargo check -p xaos-desktop --no-default-features --features gui

# 3. Clean Clippy gate (0 errors, 0 warnings)
cargo clippy --workspace --all-targets -- -D warnings

# 4. Performance regression gate (3 warm runs; compare vs 7ede824 baseline)
cargo run --release -- --speedtest
```

## Implementation summary (`e0151c6`)

All phases (0–5) landed in commit `e0151c6` (*Implement pass 2 code review remediation (phases 0-5)*, 77 files changed, `+9,982 / -6,242`):

- **Phase 0:** Hardened `WorkerPool` epoch seeding/wait predicate & cancellation, added cooperative SSAA/filter cancellation, guarded non-finite viewport/clock/script/toast inputs, and switched `MotionBlur`/CPU overlay dimensions to checked multiplication.
- **Phase 1:** Fixed `BigFixed::add_mag_into` carry saturation, deep-zoom perturbation `hit_exhausted` / DE rescaling / Julia loop order / symmetric `NaN` propagation, `ReferenceOrbit` landing/overflow handling, and $`u`$-space `diffabs_scaled`.
- **Phase 2:** Fixed `ZoomEngine` reset/recolor/cancel invariants, aux scheduler deadline tracking, symmetry aux mirroring, XaoS formula bailouts/periodicity/cardioid parity, palette `xaos_65k_scaling` & TOML escaping/comment stripping, and `ThreeD`/stereogram filters.
- **Phase 3:** Persisted custom palettes and `c256`, unified viewport rotation across autopilot/orbit probe/overlays/tools, hardened undo history and `iter_limit_changed`, and made scene/URL/config I/O lossless.
- **Phase 4:** Improved `SessionRecorder` morph coalescing & delta emission, added `BoaScriptRuntime` intra-turn caching/lazy scene JSON/seek restore/`c256`, preserved all 29 tutorial subtitle languages in `tools/convert_xaos_assets.py`, and added localized command search and desktop UX fixes.
- **Phase 5:** Added pre-blur pixel caching across static `MotionBlur` settle ticks, monomorphized 4-wide general perturbation with hoisted reference powers and `fast_hypot`, and cached Julia Explorer preview textures.
