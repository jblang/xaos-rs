# Code review remediation

- **Date:** 2026-12-20
- **Status:** Completed (Phases 0–6 implemented in commit `7ede824` — *Implement code review remediation across core and desktop (Phases 0-6)*; followed by the [code review follow-up](code-review-follow-up.md))
- **Scope:** Full workspace review (~53,024 LOC across `crates/xaos-core`, `crates/xaos-desktop`, and `types/xaos.d.ts`), cross-checked against the original `XaoS/` C++ sources
- **Constraint:** Zero performance regressions (all changes must preserve or improve framebuffer, SIMD, perturbation/BLA, and DP throughput)

## Executive summary

A full line-by-line review was conducted across six subsystems:
1. Math, zooming, boundary tracing, and threading (`bigfixed.rs`, `viewport.rs`, `btrace.rs`, `zoom/`)
2. Fractal formula engine and kernels (`fractal/{mod,standard,plane,symmetry,orbit_trace,julia_preview}.rs`, `fractal/kernels/`)
3. Perturbation, reference orbit, and BLA (`fractal/{perturbation,orbit,bla}.rs`)
4. Coloring, palettes, and image filter pipeline (`palette/`, `filters/`)
5. Navigation, overlays, JSON scenes, and core scripting (`nav/`, `overlay/`, `scene/`, `scripting/`)
6. Desktop frontend, Boa runtime, commands, bundled assets, and i18n (`crates/xaos-desktop/`)

### Verified baseline

| Check | Result |
| --- | --- |
| `cargo test --workspace` | 177 passed (123 `xaos-core`, 54 `xaos-desktop`), 0 failed, 1 ignored |
| `cargo clippy --workspace --all-targets` | Fails on 5 deny-by-default `clippy::approx_constant` errors in `xaos-core` (`bigfixed.rs:115, 732`, `fractal/kernels/aux.rs:1000`, `fractal/kernels/geometric.rs:66`, `fractal/orbit_trace.rs:472`), plus 110 warnings in `xaos-core` and 13 warnings in `xaos-desktop` (including 2 `clippy::if_same_then_else` and 2 `clippy::large_enum_variant`) |
| `cargo check -p xaos-desktop --no-default-features` | 4 unused/dead-code warnings (`i18n/mod.rs:68, 259, 275`, `main.rs:34-36`); scripting tests in `bundled_assets.rs:1337-1384` lack `#[cfg(feature = "scripting")]` |
| `unsafe` footprint | Confined solely to `crates/xaos-core/src/zoom/worker_pool.rs` (12 occurrences — audited in full in Phase 0) |
| `#[allow(clippy::too_many_arguments)]` | 37 occurrences across workspace (including 1 unnecessary allow in `zoom/cols.rs:73`) |

### Phase overview

| Phase | Focus | Severity | Subsystems | Net Performance Impact | Status |
| --- | --- | --- | --- | --- | --- |
| [Phase 0](#phase-0-soundness-deadlocks-panics-and-data-loss-critical--p0) | Soundness, deadlocks, panics & data loss | Critical (P0) | `worker_pool`, `render_thread`, `boa_runtime`, `scene/json`, `palette/lut`, `filters`, `prefs_dialog` | Neutral | Completed (`7ede824`) |
| [Phase 1](#phase-1-deep-zoom-perturbation-reference-orbit-bla-and-bigfixed-correctness-critical--high) | Deep-zoom perturbation, orbit, BLA & `BigFixed` correctness | Critical / High | `perturbation`, `orbit`, `bla`, `bigfixed` | Neutral to faster (`hypot` outside loops, `u`-space compare) | Completed (`7ede824`) |
| [Phase 2](#phase-2-zoom-engine-boundary-tracing-and-fractal-formula-parity-with-xaos-critical--high) | Zoom engine, boundary tracing & XaoS formula parity | Critical / High | `zoom/`, `btrace`, `fractal/symmetry`, `fractal/kernels/`, `orbit_trace`, `julia_preview` | Neutral to faster (fixed symmetry pairing) | Completed (`7ede824`) |
| [Phase 3](#phase-3-palette-coloring-modes-and-image-filter-pipeline-parity-high--medium) | Palette, coloring modes & filter pipeline parity | High / Medium | `filters/`, `palette/` | Faster (skips wasted AA on Stereogram/Starfield) | Completed (`7ede824`) |
| [Phase 4](#phase-4-navigation-overlays-sceneconfig-io-scripting-and-desktop-ux-correctness-high--medium) | Navigation, rotation, overlays, I/O, scripting & UI correctness | High / Medium | `nav/`, `overlay/`, `scene/`, `scripting/`, `xaos-desktop/` | Neutral to faster (debounced seek, clamped `dt`) | Completed (`7ede824`) |
| [Phase 5](#phase-5-zero-regression-performance-improvements-and-allocation-elimination) | Hot-path & per-frame allocation elimination | Medium | Core engine, filters, palette, UI loop | **Significantly faster & lower GC/alloc pressure** | Completed (`7ede824`) |
| [Phase 6](#phase-6-deduplication-dead-code-pruning-and-rust-idioms--clippy-hygiene) | Zero-cost deduplication, dead-code pruning & Clippy cleanliness | Low / Medium | Workspace-wide | Faster (`perturbation.rs` monomorphization removes per-iter `match`) | Completed (`7ede824`) |

### Performance guardrails and verification protocol

1. **Before Phase 0**, capture a release baseline:
   ```bash
   cargo run --release -- --speedtest
   ```
   Re-run after **every** phase and verify zero regressions across framebuffer, SIMD, perturbation, and DP metrics.
2. **Preserve all inner-loop invariants:**
   - Keep `[f64; 4]` Structure-of-Arrays (SoA) batch loops and branchless 4-lane arithmetic in `standard.rs`, `multibrot.rs`, and `perturbation.rs`.
   - Pass static `#[inline(always)]` function items (never `fn(...)` pointers or `dyn Fn`) into generic runners so LLVM monomorphizes and auto-vectorizes identically to NEON/AVX2.
   - Keep auxiliary-emitting kernels (`aux.rs`) strictly separate from non-aux kernels so default shading never carries extra live registers.
   - Keep the `dz_mag2 < bla_max_r_z_sq` fast-reject check ahead of `BlaTable` memory loads.
   - Keep `MandelbrotEvaluator` (`standard.rs`) 8×-unrolled pre-chunk rollback loop intact and enum-dispatched (`FormulaEvaluator::MandelFast`).

## Phase 0: soundness, deadlocks, panics and data loss (critical / P0)

### 0.1 `worker_pool.rs` unsafe soundness and spawn-failure deadlock

- **Files:** `crates/xaos-core/src/zoom/worker_pool.rs:136-150, 153, 176, 247-338, 374`
- **Full `unsafe` audit findings:**
  1. `unsafe impl Send for ActiveJob` (`:44`): sound — serialized by `Mutex`, `TaskFn: Sync`, dereferenced only while `remaining > 0`.
  2. `unsafe impl<T: Send> Sync/Send for ChunkDesc<T>` (`:104-105`): sound given disjoint, single-claim indexing.
  3. `transmute` lifetime erasure in `par_for` (`:171`) and `&*task_ptr` in `worker_loop` (`:375`): sound — fat-pointer layout matches and `WaitGuard::drop` joins all active work before return/unwind.
  4. `par_chunks_mut` (`:237`) and `par_samples_and_aux_mut` (`:325-334`): sound under Stacked/Tree Borrows **only if** bounds hold and `next_idx` cannot wrap.
  5. **BUG — Missing bounds & overflow validation in `par_samples_and_aux_mut` (`:247-338`):** When `aux.is_active() && num_threads > 1 && row_count > 1`, `ptr::add(start_elem)` and `from_raw_parts_mut(ptr.add(off), width)` execute on `samples`, `aux.{z_re, z_im, c_re, c_im}`, and `aux.dist_est` (when `has_de`) with no length or multiplication-overflow checks.
  6. **BUG — `next_idx` wraparound hazard (`:153`):** If `count > usize::MAX - self.num_threads`, `next_idx.fetch_add(1)` wraps to `0`, executing index `0` twice and producing **aliasing `&mut` slices (UB)**.
  7. **BUG — Partial `thread::spawn` failure deadlock (`:136-150`) & inconsistent mutex `.unwrap()` (`:176`):** If spawning worker `k` of `num_threads - 1` fails (`EAGAIN`), `handles` becomes poisoned; even if recovered, `!handles.is_empty()` skips spawning the remaining workers while `par_for` sets `remaining = self.num_threads - 1`, deadlocking `WaitGuard` forever. Line `:176` calls `.unwrap()` instead of `.unwrap_or_else(|e| e.into_inner())`.
- **Zero-regression fix:**
  - Validate `start_elem = row_offset.checked_mul(width).expect(...)`, `span = row_count.checked_mul(width).expect(...)`, `end_elem = start_elem.checked_add(span).expect(...)`, and `assert!(end_elem <= buf.len())` for `samples`, `aux.{z_re, z_im, c_re, c_im}`, and `aux.dist_est` (when `has_de`) before any `unsafe` block.
  - Assert `count <= usize::MAX - self.num_threads` in `par_for`.
  - Use `thread::Builder::new().spawn(...)` in `ensure_started`, track actual spawned worker count (`active_workers`), fall back to sequential execution if `0`, and use `.unwrap_or_else(|e| e.into_inner())` consistently on `handles` and `job` locks.
  - Construct `WaitGuard` before `remaining.store(...)` / `notify_all()`.
  - Fix stale safety comment at `:374` (`in_flight` → `remaining`).

### 0.2 `RenderWorker::drop` Condvar lost-wakeup deadlock

- **File:** `crates/xaos-desktop/src/gui/render_thread.rs:182-192` vs `:230-254`
- **Issue:** `Drop::drop` stores `self.shutdown = true` and calls `cvar.notify_all()` **without locking `self.pending.0`**. If the worker thread just observed `shutdown == false` and has not yet entered `cvar.wait(slot)`, the wakeup is lost and `handle.join()` deadlocks on application exit.
- **Zero-regression fix:**
  ```rust
  impl Drop for RenderWorker {
      fn drop(&mut self) {
          self.cancel_flag.store(true, Ordering::Release);
          {
              let (lock, cvar) = &*self.pending;
              let _guard = lock.lock().unwrap_or_else(|e| e.into_inner());
              self.shutdown.store(true, Ordering::Release);
              cvar.notify_all();
          }
          if let Some(handle) = self.handle.take() {
              let _ = handle.join();
          }
      }
  }
  ```

### 0.3 `BoaScriptRuntime` cross-realm corruption, `RefCell` panic, swallowed async errors and API mismatch

- **Files:** `crates/xaos-desktop/src/scripting/boa_runtime.rs:647-651, 1357-1388, 1653-1656, 1792-1812, 1925-2041`, `types/xaos.d.ts:100`
- **Issues:**
  1. **Cross-realm `Context` corruption & Promise leak (`:1653-1656, 1932, 1955-2041`):** `script_ctx` and `repl_ctx` share one `BridgeState`. Awaiting `sleep()`/`morphView()` in the JS Console inserts `repl_ctx` `ResolvingFunctions` into `bridge.pending_resolvers`; later `tick()` invokes them inside `script_ctx`, risking cross-realm corruption/panics. With no script running, REPL resolvers leak forever. Calling `xaos.reset()` in REPL also wipes the running script's clock and `cached_lines`.
  2. **`RefCell` re-entrancy panic (`:647-651`):** `make_line_handle` (`morphTo`) calls `resolvers.resolve.call(..., ctx)` while `with_bridge`'s `RefMut` borrow is still held. Any synchronous re-entry panics with `BorrowMutError`.
  3. **Swallowed async exceptions (`:1792-1812, 1925-1940`):** Scripts are wrapped in `(async () => { ... })();`, so runtime throws resolve to `Ok(JsPromise)` in `PromiseState::Rejected`, never `Err`. Neither `load_script_inner` nor `tick` checks the returned promise state, so failing scripts die silently with `last_error == None`.
  4. **API contract mismatch (`types/xaos.d.ts:100` vs `boa_runtime.rs:1357-1388`):** `xaos.setUserFormula(expr: string)` is declared in `types/xaos.d.ts` but never registered on `xaos_obj`, throwing `TypeError: xaos.setUserFormula is not a function`.
- **Zero-regression fix:**
  - Isolate `BridgeState` (`pending_resolvers`, `clock`, `cached_lines`) per context (`script_ctx` vs `repl_ctx`), sharing only the log buffer; reject or explicitly handle clock-based awaits in REPL when no clock is driving it.
  - Return a `bool` (`found`) from `with_bridge` in `make_line_handle` and invoke `resolvers.resolve.call(...)` after releasing `RefMut`.
  - Store the top-level `JsPromise` on `BoaScriptRuntime` and inspect `promise.state()` for `PromiseState::Rejected(reason)` after `ctx.run_jobs()` in both `load_script_inner` (return `Err`) and `tick` (record `last_error`, log, notify, stop).
  - Either remove `xaos.setUserFormula` from `types/xaos.d.ts:100` until the formula compiler plan lands, or register a stub that returns a rejected Promise with a clear `"User formulas are not yet implemented"` error.

### 0.4 Unbounded recursion DoS in JSON parser

- **File:** `crates/xaos-core/src/scene/json.rs:380-427`
- **Issue:** `Parser::parse_array` and `Parser::parse_object` recurse unconditionally through `parse_value()`; ~10k–50k nested `[` or `{` triggers a stack overflow.
- **Zero-regression fix:** Add `depth: usize` to `Parser` with `const MAX_JSON_DEPTH: usize = 128;`, returning `Err("JSON nesting depth limit exceeded")` on overflow.

### 0.5 Palette and stereogram panics + filter slice bounds guards

- **Files:**
  - `crates/xaos-core/src/palette/lut.rs:212-249`
  - `crates/xaos-core/src/filters/stereogram.rs:64, 78-80`
  - `crates/xaos-core/src/filters/{mod.rs:777-785, 809, 840-841, 904-906, dynamic_res.rs:112-118, rotate.rs:196-205, 239-247, edge.rs:61, emboss.rs:47, threed.rs:48, starfield.rs:73, antialias.rs:64}`
- **Issues:**
  1. **`from_stops_in_space` OOB panic (`lut.rs:212-249`):** When `stops == &[[0, 0, 0]]` and `segment_size == 1`, `prepend_interior` is `false`, `colors.len() == 1`, and `cycle_len` is forced to `1`. Any lookup indexes `self.colors[1]` and panics.
  2. **`StereogramFilter` `NaN` panic (`stereogram.rs:64, 78-80`):** `f32::NAN.clamp(24.0, max)` yields `NaN`, causing `.clamp(12.0, eye_sep)` to panic on `assert!(min <= max)` inside worker threads.
  3. **Missing non-finite guards:** `antialias.rs:68`, `emboss.rs:58`, `threed.rs:54-69`, `rotate.rs:199`, and `motion_blur.rs:118-171` propagate `NaN` through `.clamp()`.
  4. **Missing slice/dimension guards:** `FilterPipeline::apply_full_frame_dt` never verifies `engine.width() == mapping.render_width && engine.height() == mapping.render_height` (`apply_image_stage` only has `debug_assert_eq!`). `SampleFilter`s check `pixels.len()` but not `src.samples.len()`. `upscale_bilinear` and `rotate_image_*` do not check `src.len() >= src_w * src_h` / `dst.len() >= dst_w * dst_h` before `copy_from_slice` / `par_chunks_mut`.
- **Zero-regression fix:**
  - Ensure `colors.len() >= 2` in `from_stops_in_space` before computing `cycle_len`.
  - Sanitize all filter config floats with `.is_finite()` prior to `.clamp()`.
  - Add explicit dimension and slice-length guards (and slice `&src[..len]` / `&mut dst[..len]`) in `apply_full_frame_dt`, all `SampleFilter`s, `dynamic_res.rs`, and `rotate.rs`.

### 0.6 Bookmark persistence data loss

- **Files:** `crates/xaos-desktop/src/gui/app.rs:251-260`, `crates/xaos-desktop/src/gui/prefs_dialog.rs:208`
- **Issue:** `persist_cb` writes updated bookmarks directly to disk without updating `XaosApp.user_config.bookmarks`. Later saving Preferences writes the stale startup `user_config.bookmarks`, silently wiping all bookmarks added during the session. The fallback `if cfg.bookmarks.is_empty() && !persist_base.bookmarks.is_empty() { cfg = persist_base.clone(); }` also clobbers saved preference edits if the user deleted all bookmarks and added one back.
- **Zero-regression fix:** Share `Arc<Mutex<Vec<Bookmark>>>` between `persist_cb` and `XaosApp` (syncing into `user_config.bookmarks` before saving in `prefs_dialog.rs`), and remove the `persist_base` fallback.

## Phase 1: deep-zoom perturbation, reference orbit, BLA and `BigFixed` correctness (critical / high)

### 1.1 Julia rebasing catastrophic cancellation

- **Locations:** `crates/xaos-core/src/fractal/perturbation.rs:1121-1125, 1207-1211, 1380-1388, 1531-1551, 1700-1709, 1881-1901, 2065-2073, 2293-2319`
- **Issue:** In Julia mode (`Z_0` generally `O(1)`), computing `d0r = (zr + dz_re) - ref_re[0]` in `f64` swallows `dz` whenever `|dz| < 1e-16 * |Z_0|`. Whenever a periodic/near-periodic reference orbit returns within `~1e-16` of `Z_0`, `d0 == 0.0 < dz_mag2` triggers a rebase and **zeroes `dz` for every pixel**, collapsing the viewport to a solid color.
- **Zero-regression fix:** For `is_julia`, store `z_minus_z0_re/im: Vec<f64>` on `ReferenceOrbit`, computed in `BigFixed` as `(last_z - Z_0).to_f64()` (exact cycles yield `0.0`). During rebase, compute `d0r = z_minus_z0_re[ref_idx] + dz_re` (or `z_minus_z0_re[ref_idx] * inv_s + u_re` in rescaled mode).

### 1.2 `f64` underflows below `span ~ 1e-162` (well above the `1e-250` floor)

- **Locations & Fixes:**
  1. **`dc_mag_max` underflow (`perturbation.rs:977`):** `evaluate_4_samples_general` computes `max_mag2_4(dc_re, dc_im).sqrt()` *before* checking `if self.scale != 1.0`. For `span < 1e-162`, `dc_mag_max` underflows to `0.0`, bypassing BLA `dc_mag < node.r_c` checks for `Mandel3..9`, `Mbar`, and `BurningShip`.  
     *Fix:* Compute `s * max_mag2_4(dcr_u, dci_u).sqrt()` inside the rescaled branch (matching `evaluate_4_samples:424`).
  2. **`dc_mag` underflow after rescaled→unscaled handoff (`perturbation.rs:755, 1303, 1635, 1979`):** `(dc_re * dc_re + dc_im * dc_im).sqrt()` underflows to `0.0` at `span = 1e-200` even after `|dz|` crosses `1e-110`, bypassing `node.r_c`.  
     *Fix:* Replace with `dc_re.hypot(dc_im)` (executed once per pixel, outside loops).
  3. **`dz_mag2` / `d0_mag2` underflow in all 6 rescaled Zhuoran rebase checks (`perturbation.rs:473-474, 905-906, 1116-1125, 1509/1533/1554, 1859/1883/1904, 2266/2295/2322`):** For `|dz| < 2.2e-162`, `dz_mag2 == 0.0`, so `z_mag2 < dz_mag2` is always `false`, disabling Zhuoran rebasing.  
     *Fix:* Compare in rescaled `u`-space: `let zu_r = z_r * inv_s; let zu_i = z_i * inv_s; zu_r * zu_r + zu_i * zu_i < u_mag2` (`Inf < finite` is safely `false`, reuses registers already live, and eliminates squaring `dz`).
  4. **One-way rescaled→unscaled handoff (19 sites):** Once `|dz| >= 1e-110`, a pixel stays in `trace_*_unscaled` even if a later rebase drops `|z| < 1e-162`, re-enabling underflow.  
     *Fix:* On the rare rebase branch of `trace_*_unscaled`, if `self.scale != 1.0 && dz_re.abs().max(dz_im.abs()) < 1e-130` (20 orders of magnitude hysteresis), hand back to `trace_*_rescaled`.
  5. **`bla.rs:256-257, 578-580`:** `ax_mag`/`bx_mag` underflow when `|A_x| < 2.2e-162` (e.g., `Mandel9` with `|Z_n| < 1e-21`), needlessly invalidating merged nodes.  
     *Fix:* Use `hypot` (and scaled Frobenius norm in `RealBlaTable`). In Julia mode (`B == 0`), `merge_safety` can safely increase from `0.49` to `0.98`, roughly doubling `r_z` per level.
  6. **`step_delta_rescaled` for `Mandel3..9` (`perturbation.rs:2551-2600`):** Factor `s` so `u` is squared before multiplying by `s` (avoids `dr^2` underflow when `Z == 0` and `|dz| < 2.2e-162`).
  7. **4-wide rescaled initial guard (`perturbation.rs:425-429, 1020-1024`):** Check `max_mag2_4(u_re, u_im) >= transition_u_sq` before entering the loop (matching `trace_rescaled:848`). Also document/assert `scale >= 1e-260` so `transition_u_sq` cannot overflow `f64`.

### 1.3 Julia premature interior return when `ref_idx == ref_max && !ref_escaped`

- **Locations:** `crates/xaos-core/src/fractal/perturbation.rs:1362-1379, 1512-1529, 1682-1699, 1862-1879, 2041-2064, 2269-2292`
- **Issue:** Routinely triggered in production during interactive Julia zooms (`zoom/mod.rs:961-979`) when `orbit.max_iterations < evaluator.max_iterations` while `orbit_worker.submit_extend(...)` is running. All 6 tracers gate direct-`f64` continuation on `if ref_escaped`, returning `interior` prematurely for unescaped orbits.
- **Zero-regression fix:** Always run the direct-`f64` continuation loop when `is_julia && ref_idx == ref_max`, returning `hit_exhausted = ref_escaped`.

### 1.4 `NaN` lane blindness in BLA eligibility

- **Locations:** `crates/xaos-core/src/fractal/perturbation.rs:97-106, 530`
- **Issue:** `if m2 > best` and `f64::max(NaN, x)` both ignore `NaN` lanes, allowing BLA to skip past a diverged lane.
- **Zero-regression fix:** Use `if !(m2 <= best) { best = m2; }` (same branchless `fcmp`+`fcsel` codegen); `NaN` propagates so `NaN < bla_max_r_z_sq` safely evaluates `false`.

### 1.5 `ReferenceOrbit` cancellation corruption, off-by-one escape and `BigFixed` overflow

- **Locations:** `crates/xaos-core/src/fractal/orbit.rs:156-224, 441-444, 482-531`, `crates/xaos-core/src/bigfixed.rs:579, 646`, `crates/xaos-core/src/fractal/perturbation.rs:146, 402, 745, 836`
- **Issues & Fixes:**
  1. **`extend_cancellable` state corruption (`orbit.rs:482-531`):** Returning `false` mid-loop leaves `z_re`/`z_im` grown and `last_zr`/`last_zi` advanced while `max_iterations` and `bla` stay stale; the next extend corrupts the orbit. *Fix:* On cancel with `iter > start_iter`, update `self.max_iterations = iter - 1` and rebuild BLA (or derive `start_iter` from `z_re.len()`). Also guard `u32::MAX` overflow (`checked_add(1)`) and assert `bailout_sq` consistency.
  2. **Silent 64-bit integer-limb wraparound (`orbit.rs:156-224`, `bigfixed.rs:579, 646`):** `Mandel6`/`Mandel9` with large user `bailout_sq` (`> ~9,500` for `Mandel9`) overflow the single 64-bit integer limb and silently wrap modulo `2^64`. *Fix:* Saturate `limbs[f] = u64::MAX` when any upper product/carry word is non-zero (or return an overflow flag treated as escaped).
  3. **Landing-point `self.escaped` off-by-one (`orbit.rs:498-517`):** Checking bailout on `Z_{target_max_iter + 1}` sets `escaped = true` even when the orbit survived all `0..target_max_iter` steps, needlessly triggering 9×9 + 5×5 orbit search (`orbit_worker.rs:330`). *Fix:* Only mark `escaped` for `iter < target_max_iter` (or track `next_escaped`).
  4. **Inconsistent `ref_re.len() - 1` & `max_iterations.max(1)` (`perturbation.rs:146, 402, 745, 836`):** Use `.saturating_sub(1)` consistently and allow `max_iterations == 0` to match `FormulaEvaluator` and `evaluate_bigfixed`.
  5. **Low-severity DE note (`perturbation.rs:282, 2030, 2257`):** In Julia mode (`add_c = 0.0`), `dr` initialized to `pixel_step` can underflow below `1e-200` for high powers; optional exponent shift or scaling by `1.0` if needed.

### 1.6 `BigFixed` arithmetic edge cases

- **File:** `crates/xaos-core/src/bigfixed.rs:116, 284, 374-386, 402-418, 653-660`
- **Issues & Fixes:**
  1. **`from_f64` overflow wrapping (`:374-386`):** Values in `[2^64, 2^116)` satisfy `lsb_bit_pos < (f + 1) * 64` yet overflow MSB `lsb_bit_pos + 52 >= (f + 1) * 64`, shifting `2^64..=2^115` to **`0.0`**! *Fix:* Check `if biased_exp >= 1023 + 64` (normal MSB overflow) and saturate `result.limbs.fill(u64::MAX)`.
  2. **`to_f64` tiny-value precision loss at `f >= 17` (`:402-418`):** `2.0_f64.powi(64 * (top - 1 - f))` underflows to `0.0` at `f >= 17`, causing up to 50% error or `0.0` for normal/subnormal values around `2^-1024`. *Fix:* Normalize top 64 bits via `leading_zeros()` and scale once (splitting `powi` when `exp < -1022`).
  3. **`from_decimal_str` (`:284`):** `(-point_pos) as usize` panics/wraps when `point_pos == i64::MIN`; use `point_pos.unsigned_abs() as usize`.
  4. **`required_frac_limbs_for_decimal` (`:116`):** Use `frac_digits.saturating_sub(exp)`.
  5. **`shl1_in_place` (`:653-660`):** Call `self.normalize_sign()` so overflowing `-(2^63)` to `0` doesn't leave `-0`.

## Phase 2: zoom engine, boundary tracing and fractal formula parity with XaoS (critical / high)

### 2.1 `calculate_interleaved_aux` stale framebuffer when `clean_xs.is_empty()`

- **File:** `crates/xaos-core/src/zoom/scheduler.rs:69-74, 177-379`
- **Issues:**
  1. **Critical stale frame (`:200, 300-301`):** With auxiliary coloring active and a large pan (`clean_xs.is_empty()`), Pass 1 is skipped completely so dirty rows keep `y_plan.needs_pixels[ry] == true`. Pass 2 only computes rows in `clean_ys`, returning `incomplete = false` and leaving dirty rows (or the **entire screen** on a diagonal pan) with stale pixels from two frames ago.
  2. **Deadline & cancellation gaps:**
     - `calculate_rows_batch` (`:69-74`): `!use_parallel` path ignores both `is_cancelled()` and `deadline`.
     - `calculate_interleaved_aux` Pass 1 (`:207`): checks stale pre-loop `clean_ys.len() >= 2` instead of tracking `clean_y_count` as chunks complete.
     - `calculate_interleaved_aux` Pass 2 (`:300-375`): marks `x_plan.needs_pixels[x] = false` only after `cur_y == height`; if `deadline` expires mid-pass, Step 5 gap-fill overwrites all completed work.
- **Zero-regression fix:**
  - When `clean_xs.is_empty()`, clear `y_plan.needs_calc[ry] = false; y_plan.needs_pixels[ry] = false;` and call `rebuild_clean_indices(&y_plan.needs_pixels, clean_ys)` so Pass 2 computes every pixel in row-major order.
  - Add cancel/deadline checks to `!use_parallel` rows, track `clean_y_count` in Pass 1, and chunk Pass 2 by column batches when `deadline.is_some()`.

### 2.2 Inverted symmetry bound in `pair_symmetric_slots`

- **File:** `crates/xaos-core/src/zoom/dp.rs:513-624`  
- **XaoS Ref:** `XaoS/src/engine/zoom.cpp:259, 284-296` (Jan Hubicka's original `istart` bug, accidentally masked in one branch by `realloc->symto = -1`)
- **Issue:** As `i` increases toward `sym_idx`, `base_target = 2 * sym_idx - i` **decreases**. Updating a *lower* bound `min_partner_bound = partner_isize - 1` makes `j_start` exceed `range` after a single gap, turning `for j in j_start..range` into an empty loop and disabling nearly all symmetry mirroring. Also `-range..range` omits `+range` and excludes `size - 1`.
- **Zero-regression fix:** Track an **upper** bound `max_partner_bound: isize = size as isize`, updated to `partner_isize` on each match, searching `j in -range..=range` with `cand >= 0 && cand < max_partner_bound && cand > sym_idx as isize`.

### 2.3 Background orbit races, cancellation recovery and `ZoomEngine` state transitions

- **Files:** `crates/xaos-core/src/zoom/{mod.rs, transfer.rs, orbit_worker.rs}`
- **Issues & Fixes:**
  1. **Glitched frame locked in after async orbit arrival (`zoom/mod.rs:928-935, 1648-1656`):** When `orbit_worker.try_recv()` delivers a deeper orbit while `prev_ref_exhausted == true`, clearing `prev_ref_exhausted` allows the zero-copy fast path to lock in the glitched frame forever if the camera stopped. *Fix:* Set `self.needs_full_reset = true;` before clearing `self.prev_ref_exhausted`.
  2. **Stale async orbit overwrites fresh sync orbit (`zoom/mod.rs:981-998, 1068, 1152`):** Call `self.orbit_worker.cancel_in_flight()` before every synchronous replacement/extension of `self.cached_orbit`.
  3. **Mid-frame cancellation commits corrupted buffer (`zoom/mod.rs:1040-1052, 1138-1150, 1817-1878`, `transfer.rs:308, 375`):**
     - Forward `cancel` to `ReferenceOrbit::compute_for_formula` in `render_btrace_with_retry` and `render_full_aux_with_retry`.
     - If Step 4c returns `was_cancelled == true`, set `self.needs_full_reset = true; stats.incomplete = true; return stats;` without calling `save_frame_state`/`resolve_pixels`.
     - Return `bool` from `fill_uncalculated_gaps`; if `false` (`(None, None)`), set `self.needs_full_reset = true; return stats;`.
     - Check `cancel` in the full-reset non-btrace path (`zoom/mod.rs:1473-1528`).
  4. **`set_coloring` mutually exclusive `else if` (`zoom/mod.rs:553-610`):** Simultaneously disabling `de_shading` and enabling an interior coloring mode skips `needs_full_reset = true`, leaving periodicity-shortcutted interior pixels stale. *Fix:* Use independent booleans for alloc/dealloc and `need_reset`.
  5. **`update_max_iterations_smooth` decrease (`zoom/mod.rs:843-853`):** When `max_iterations` decreases, clamp existing `curr_samples` with `s.iter > clamped` to `FractalSample::interior()` and clear `pending_iter_increase`.
  6. **`supersample_pixels` (`zoom/mod.rs:301-456`):** Center adaptive subpixel taps on `self.prev_x_offsets`/`self.prev_y_offsets` when reusing a valid frame (avoids ±2 px edge double-lines), and verify `cached_orbit` matches `(pf, is_julia, max_iterations >= max_iter)` before use. Fix redundant `&rect` at `:358`.
  7. **`orbit_worker.rs` (`:30-58, 102-155, 169-273, 309-423`):** Match `TryRecvError::Disconnected` in `try_recv` so a worker panic cannot wedge `in_flight = true` forever; set `in_flight = true` only when `tx.send().is_ok()`; check `cancel` before starting queued jobs; `Box<ReferenceOrbit>` and `Box<ComplexRect>` in `OrbitJob` (fixes `clippy::large_enum_variant`); rotate grid probe offsets by `exact_rotation_rad`.

### 2.4 Boundary tracing (`btrace.rs`) enclosed-island erasure vs XaoS

- **Files:** `crates/xaos-core/src/btrace.rs:88-153, 288-323`, `crates/xaos-core/src/fractal/mod.rs:967-969`  
- **XaoS Ref:** `XaoS/src/engine/btrace.cpp:365-433, 486-501`
- **Issue:** Seeding only the 4 outer edges of each stripe completely erases any enclosed island, minibrot, or disconnected Julia Cantor-dust component lying inside a border with uniform `iter > 16`. `supports_btrace()` currently returns `true` for disconnected Julia sets and non-simply-connected formulas (`BurningShip`, `Magnet`, `Magnet2`, `Manowar`, `Spider`, etc.).
- **Zero-regression fix:** Restrict `supports_btrace()` to simply-connected parameter-plane formulas (disable for disconnected Julia sets and non-simply-connected formulas), and seed the `y = 0` real-axis row as a stripe boundary whenever inside the viewport (matching XaoS's `ydiv` split).

### 2.5 Odd-degree Multibrot Julia symmetry corruption

- **Files:** `crates/xaos-core/src/fractal/symmetry.rs:99-116`, `crates/xaos-core/src/fractal/julia_preview.rs:221-257`
- **Issue:** `Mandel3`, `Mandel5`, and `Mandel9` Julia sets falsely declare `origin_point = Some((0.0, 0.0))`. For odd powers $`p \in \{3, 5, 9\}`$ and $c \ne 0$, $(-z)^p + c = -z^p + c \ne \pm(z^p + c)$ (counterexample: `Mandel3`, $c = 0.5$, $z_0 = +1$ escapes at iter 3 while $z_0 = -1$ converges). `JuliaPreviewRenderer` mirrors the top half 180° onto the bottom half, corrupting every non-zero odd-degree Multibrot Julia preview.
- **Zero-regression fix:**
  - Even degrees (`Mandel | Mandel4 | Mandel6`): keep `origin_point = Some((0.0, 0.0))` when plane preserves origin, `x_axis` when `seed_is_real`.
  - Odd degrees (`Mandel3 | Mandel5 | Mandel9`): `x_axis` when `seed_is_real`, `y_axis` when `seed_re.is_zero()` and plane preserves imaginary-axis reflection, `origin_point` **only** when `seed_re.is_zero() && seed_im.is_zero()`.
  - Add zero-allocation `BigFixed::is_zero(&self) -> bool` to fix both lossy `to_f64()` checks (`symmetry.rs:97-98, 178-181`) and avoid allocating `BigFixed::zero(2)` on every `SymmetrySpec::for_spec` call.

### 2.6 Formula kernel parity fixes vs XaoS

1. **8-iteration periodicity prologue (`kernels/mod.rs:116-161`, `multibrot.rs:240-280`, `aux.rs:1372-1411` vs `XaoS/src/engine/docalc.h:318-334`):** `PeriodTracker` and 4-wide lockstep periodicity start checking at iteration 1 instead of after XaoS's 8-iteration prologue (`standard.rs:303-315` already does it). In `Catseye` ($z_0 = c, z_1 = 2$), points near $(2, 0)$ falsely trip periodicity and create a black interior patch. *Fix:* Defer saving/comparing `(ref_re, ref_im)` until `step_count >= 8` in `PeriodTracker` and both 4-wide lockstep loops.
2. **`Mlambda` smooth coloring (`kernels/classic.rs:994, 1058`, `aux.rs:777`, `fractal/mod.rs:524` vs `XaoS/src/engine/formulas.cpp:858-861`):** Using degree-2 potential (`degree2_smooth = true`) causes flat clamping bands when $|c| > 1$ and step discontinuities when $|c| < 1$. *Fix:* Pass `degree2_smooth = false` (`smooth_degree: None`) to use `exterior_smooth_ratio`.
3. **Align `Mlambda`/`Beryl` periodicity gating (`kernels/mod.rs:196, 336` vs `aux.rs:716` & `formulas.cpp:2123, 2472`):** Gate `use_peri` with `&& p.formula.meta().has_periodicity` in `kernels/mod.rs`.
4. **Plane pole singularities (`fractal/mod.rs:1032+` vs `XaoS/src/engine/plane.cpp:40-41, 51-52, 101-102`):** Return `FractalSample::exterior_discrete(0)` for divergent formulas (and `interior()` only for convergent `Newton`/`Newton4`) when `plane.apply` hits a `1/z` pole on finite input, using `FormulaMeta::is_convergent`.
5. **`Newton`/`Newton4` last-iteration off-by-one (`kernels/newton.rs:101-105`, `aux.rs:613-622` vs `docalc.h:226-232`):** Change `if n > CONVERGENCE_EPS_SQ || !n.is_finite()` to `if rem == 0 || n > CONVERGENCE_EPS_SQ || !n.is_finite()`.
6. **`orbit_trace.rs` & `julia_preview.rs` parity (`orbit_trace.rs:51, 253-256`, `julia_preview.rs:41-60, 152`):** Use `spec.bailout_sq.max(0.0)` instead of `.max(4.0)`; unify `Catseye` $c = 0$ pole handling to interior (updating `tests.rs:1113`); include `palette.interior()` and a real LUT content fingerprint/version in `ColorKey`.
7. **Formula edge-case nits:**
   - `multibrot.rs:285` & `aux.rs:1416`: use `!(rp[lane] + ip[lane] < bailout)` to catch `NaN` immediately.
   - `standard.rs:76-78, 102`: guard cardioid/period-2 bulb shortcut with `self.bailout_sq >= 4.0`.
   - `plane.rs:162-171`: use Smith's complex reciprocal to prevent overflow when $|x| > 10^{154}$.
   - `fractal/mod.rs:372`: verify/align `Barnsley3` default bailout (`4.0` per `XaoS/src/include/config.h:52` vs current `256.0`).
   - `fractal/mod.rs:1214-1217`: scale `pixel_step` by plane Jacobian $|d(\text{plane})/dz|$ for `evaluate_sample_with_de` on non-`Mu` planes.
   - `fractal/mod.rs:1006-1028`: compose or assert in `PixelEvaluator::rotated` if already rotated.

## Phase 3: palette, coloring modes and image filter pipeline parity (high / medium)

### 3.1 `SampleBufferView::continuous_height` interior height inversion

- **File:** `crates/xaos-core/src/filters/mod.rs:424-432` (used by `threed.rs:32`, `stereogram.rs:76`, `emboss.rs:31`)  
- **XaoS Ref:** `XaoS/src/engine/3d.cpp:139` (`i ? i : palsize`), `XaoS/src/engine/stereogram.cpp:113-116` (`i != 0 ? i : y - 1`)
- **Issue:** Returning `0.0` for `s.is_interior()` turns the Mandelbrot set into a sunken crater in `ThreeDFilter`, sinks it to the back plane in `StereogramFilter`, and draws an inverted cliff in `EmbossFilter`.
- **Zero-regression fix:** Return `self.max_iterations as f32` for `s.is_interior()`.

### 3.2 `ThreeDFilter` bottom-row smear and top black void

- **File:** `crates/xaos-core/src/filters/threed.rs:70-124`
- **Issue:** At default `elevation_deg = 35°`, row `y = h - 1` with `hc = 0` projects to `sy = 472` (for `h = 600`) while `prev_sy` starts at `599`, smearing row 599 across the bottom **21.3%** of the frame (41.3% at `10°`) and leaving a black void across the top 21.3%.
- **Zero-regression fix:** Anchor the front-bottom row `y = h - 1` at `h - 1` (e.g., `sy_f = (h - 1) as f32 - ((h - 1 - y) as f32 * sin_e) - hc * height_scale`) and initialize `prev_sy = sy.min(h as isize - 1)` on the first row so only genuine height rises above the bottom edge.

### 3.3 `EdgeMode::Xaos1` broken asymmetric stencil

- **File:** `crates/xaos-core/src/filters/edge.rs:76-89`  
- **XaoS Ref:** `XaoS/src/engine/edged.h:10-57`
- **Issue:** Checking `(x-1, y), (x+1, y), (x+1, y-1), (x+1, y+1)` omits `(x, y-1)` and `(x, y+1)` because XaoS's `up+1`/`down+1` offset only applied to a 3-pixel horizontal run-length writer.
- **Zero-regression fix:** Check symmetric 4-neighbors `(x-1, y), (x+1, y), (x, y-1), (x, y+1)` for `!= cur` (or implement XaoS's true 3-pixel horizontal ribbon).

### 3.4 `StarfieldFilter` deep-zoom saturation

- **File:** `crates/xaos-core/src/filters/starfield.rs:90`  
- **XaoS Ref:** `XaoS/src/engine/star.cpp:25` (`#define IMAGETYPE SMALLITER`), `XaoS/src/engine/stard.h:16-18`
- **Issue:** `s.iter.min(255)` saturates deep-zoom exteriors to `255^3 / 2^24 ≈ 99%` solid static.
- **Zero-regression fix:** Wrap exterior iterations as `((s.iter % 255) + 1) as u64`.

### 3.5 Filter composition fixes (`Stereogram`, `Antialias`, `MotionBlur`)

- **Files:** `crates/xaos-core/src/filters/mod.rs:321-385, 609-610, 791-811, 834-907`, `motion_blur.rs:118-171`, `render_thread.rs:260-264`
- **Fixes:**
  1. Skip wasted `supersample_pixels` (and `Edge`/`Emboss`) when `stereogram.enabled || starfield.enabled` (both overwrite pixels purely from `samples`).
  2. When `stereogram.enabled`, force `dyn_res_divisor = 1` and `ExactAnalytic` rotation (SIRDS requires strictly horizontal, unblurred scanlines).
  3. Guard `MotionBlurFilter::apply_image_dt` against `NaN` `dt_secs`/`decay`; raise interactive `step_dt` cap from `1/60s` to e.g. `0.05s` so 30 fps isn't 2× blurrier than 60 fps.
  4. Reset temporal blur in `render_thread.rs:260-264` on `req.invalidate` and `mode`/`plane` changes (not just `(w, h)` and `formula`).
  5. Guard `half_width == 0.0` / `half_height == 0.0` in `CoordMapping::complex_offset_to_screen` (`filters/mod.rs:609-610`), and document/enforce `threed` vs `stereogram` mutual exclusion.

### 3.6 Coloring transfer and palette I/O fixes

- **`OutColorMode::SmoothLog` 256× dynamic-range cliff (`palette/transfer.rs:920-939` vs `XaoS/src/engine/formulas.cpp:142-145`):** `if palette.cycle_len() > 512` divides `pos` by `256.0`, collapsing `lut_size = 1024`/`2048` palettes to 4–8 colors. *Fix:* Raise the legacy XaoS-65k threshold to `>= 32_768` (or explicitly tag 65k procedural palettes).
- **High-iteration `f32` precision loss (`palette/transfer.rs:705-712, 940-959`, `zoom/mod.rs:701-735`):** Reduce `idx.rem_euclid(cycle) as f32` in `palette_discrete` and `palette.fast_mod_cycle(iter) as f32 + a.z_re` in `IterPlus*` and `zoom/mod.rs:703, 732` before casting to `f32`.
- **Palette `.pal`/TOML round-trip (`palette/io.rs:26-38, 76-105, 109, 282-288`, `lut.rs:120-156`):** Preserve `interior_rgb` from line 0 when parsing 31-stop `.pal` files (instead of hardcoding `[0, 0, 0]` and injecting line 0 as an exterior stop); escape `\n`/`\r` in `export_palette_toml`; harden `parse_palette_auto` beyond literal `"stops ="` substring check; handle inline `#` comments in `parse_xaos_palette`.
- **Phase-offset alignment (`palette/lut.rs:441` vs `384`):** Reconcile the 1-entry offset between `TrueColorPalette::xaos_default()` and `preset_specs(Srgb)[0].build()`.
- **Document intentional XaoS divergences:** `Xaos2` HSV clamp vs 8-bit wrap (`generate.rs:106-132`), 31-stop `PaletteSpec` truncation for 65k procedural palettes (`generate.rs:235-244`), and `TrueColorMode::AbsSquares` uniform `64.0` fix (`transfer.rs:782-787`).

## Phase 4: navigation, overlays, scene/config I/O, scripting and desktop UX correctness (high / medium)

### 4.1 Navigation, rotation, history and overlays

- **`SessionState::same_snapshot` deep-zoom history loss (`nav/session.rs:248-251`):** `f64::EPSILON * span.max(1.0)` drops all centered zooms with `span < 1e-16` from Undo/Redo. *Fix:* Pure relative tolerance `(a - b).abs() <= 1e-12 * a.abs().max(b.abs())` (with exact equality when both are `0.0`).
- **Unified rotation projection:** Apply `rotate_screen_offset` (and its inverse for complex → screen) consistently across:
  - `ZoomBoxCommit` / `commit_zoom_box` (`nav/session.rs:55-97, 890-905`, `gui/tools.rs:140-163`)
  - Hover complex coordinate readout (`gui/app.rs:1013-1017`)
  - `OrbitInspectorOverlay` & `JuliaExplorerOverlay` (`gui/overlays.rs:378-383, 514-518`)
  - `OverlayPoint::Complex` & `GridOverlay` (`overlay/mod.rs:84-119, 487-579` vs `XaoS/src/ui-hlp/play.cpp:170-191`)
  - `Autopilot::step_viewport` (`nav/autopilot.rs:409-411`)
- **Rotation state sync (`nav/session.rs:674-690, 1003-1065, 1110-1138`):** Add `reset_rotation(&mut self)` resetting both `angle_rad` and `filters.rotate.{angle_rad, enabled, continuous_speed_rad}`, call it in `reset_view`, `apply_formula_selection`, and `set_mode`; in `set_auto_rotate(false, _)` (cf. `XaoS/src/ui-hlp/play.cpp:620`), always zero `continuous_speed_rad` and disable when `angle_rad.abs() <= 1e-9`.
- **Position URL fidelity (`nav/position_url.rs:375-398`):** Enable `filters.rotate.enabled = true` + `RotateMode::ExactAnalytic` when decoded `angle` is non-zero mod `TAU`; allow `bailout >= 0.0` (not `>= 4.0`). Serialize `PaletteAlgorithm` by `algo.id()` instead of array index; tighten `looks_like_position_url`; avoid `?&` when `base` ends with `?`; reject non-finite optional params and unknown `mode`s.
- **Autopilot stuck/oscillation recovery (`nav/autopilot.rs:301, 324-425` vs `XaoS/src/ui-hlp/autopilot.cpp:75-136`):** Add stuck-backout and oscillation detection (resetting to `Viewport::for_formula` when barren at `max_span`), cap backout at `self.config.max_span.max(viewport.span_x)` so large views aren't shrunk inward, unify `autopilot_speed` clamp to `0.75..=0.995`, and guard non-finite `smooth_frac`.
- **Custom palette & deep Julia seed preservation:**
  - Add `pub custom_palette: Option<Arc<PaletteSpec>>` to `PaletteSettings` (`nav/session.rs:180-191, 1468-1482, 1597-1632`) and serialize it in `SceneFile` so Undo/Redo and scene load preserve custom palettes.
  - Format Julia seeds from their own `BigFixed::frac_limbs()` (not viewport-span precision) in `position_url.rs:116-117`, `scene/mod.rs:95-96`, `recorder.rs:129-130`, and `formula_section.rs:107-108, 333-334`.
  - Change `SessionState.scripted_julia_seed` (`nav/session.rs:211`, `scripting/host.rs:163-219`) from `Option<(f64, f64)>` to `Option<(BigFixed, BigFixed)>`.
- **`SessionController` dirty flags & guards (`nav/session.rs`):**
  - Include `self.dirty.any()` in `needs_render()` (`:487-493`) and `TickResult.needs_render` (`:623`).
  - Set `dirty.invalidate_engine = true` in `set_use_periodicity` (`:1358`) and `set_force_perturbation` (`:1379`).
  - Use `Viewport::for_formula(self.state.formula)` in `apply_target` (`:929`); disable autopilot on programmatic viewport/state changes; guard non-finite/non-positive spans and `phase` (`session.rs:429, 962-997, 1613`, `viewport.rs:224-228, 270-340, 470-508`); clamp `dt_secs` for rotation/cycling (`session.rs:592, 608`).
- **`HistoryStack::push` (`nav/history.rs:94-128`):** End any open gesture before pushing a discrete entry (via private `push_raw`) so subsequent `update_gesture` cannot overwrite it.
- **`UserConfig` TOML round-trip (`nav/config.rs:116-251, 285-354`):** Emit explicit `bookmarks = []` when empty so defaults aren't resurrected on reload; validate closing quotes in `parse_string`; escape control chars `< 0x20`; sanitize `NaN` before formatting; guard `!parent.as_os_str().is_empty()` in `save_to_path`.
- **`scene/json.rs` & `scene/mod.rs`:** Reject `n >= 18446744073709551616.0` in `as_u64` (`json.rs:86`); use last-wins for duplicate object keys (`json.rs:64-69`); use `u32::try_from` / saturating conversions (`scene/mod.rs:355, 369, 415, 646, 656`); reconcile `view.angle` with `filters.rotate.angle_rad`; serialize `CalculationSettings::{base_min_iterations, max_iterations_cap}` when non-default; validate/clamp decoded filter parameters and reject wrong-typed `span_y`.
- **Overlay clipping & grid labels (`overlay/cpu_render.rs:84-89`, `overlay/mod.rs:470-484, 547-565`):** Replace the `> max_span` drop with Liang-Barsky viewport clipping prior to `i32` conversion (and support `width_px > 1.5`); pass `is_axis` to `format_grid_label` (return `"0"` when `is_axis`); use saturating arithmetic for `k_end - k_start + 1`.

### 4.2 Scripting, virtual clock and recorder

- **`SessionRecorder` (`scripting/recorder.rs:70-267`):**
  - Fix Parameter → Julia replay (emit `sleep(dt)` + `setJuliaSeed`, since `morphJulia` alone never enters Julia mode) and Julia → Parameter (don't suppress `sleep(dt)` for instantaneous `setParameterMode`).
  - Emit `await Promise.all([...])` for concurrent morphs in the same `dt` instead of multiplying duration by 2×–3×.
  - Record missing state (`z0_offset`, `procedural_seed`, `outTrueColor`/`inTrueColor`/`deShading`, `edge2`, `span_y`, calc settings, filter param deltas) and guard non-finite floats against emitting invalid JS (`inf`).
- **`VirtualClock` & `SessionScriptHost` (`scripting/clock.rs:139-187, 344-440, 525`, `host.rs:103-116`):**
  - Promote `BigFixed` anchor precision before `add_f64` in `interp_zoom_compensated_coord`, `JuliaMorph`, and `interp_overlay_point(Complex)`.
  - Sanitize `NaN`/`Inf`/non-positive spans, durations, and angles; interpolate spans in symmetric log-space (cf. `XaoS/src/ui-hlp/ui_helper.cpp:1449`); add `VirtualClock::cancel(WaitHandle)`.
  - Store monotonic `next_line_id: u32` on `OverlayScene` instead of recomputing `max().id + 1`.
- **`BoaScriptRuntime` (`crates/xaos-desktop/src/scripting/boa_runtime.rs`):**
  - Remove `.max(4.0)` clamp in `xaos.setBailout` (`:1126`) — use `.max(0.0)` with finiteness check (matches `other.js` `0.4` and `trice.js` `1.0`); lower `calc_section.rs:158` slider min accordingly.
  - In `line.morphTo`, fall back to `cur.start`/`cur.end` when `x1..y2` are `undefined` (prevents `NaN` corruption on `Partial<LineCoords>`). Validate `.is_finite()` (and `> 0.0` for spans) in `setView`, `animateView`, `morphView`, `setAngle`, `morphAngle`, `parse_overlay_points`.
  - Raise/align `setMaxIterations` clamp (`:1116`) with `CalculationSettings::max_iterations_cap`.
  - Add a wall-clock cap (e.g., 50–100 ms) inside `estimate_script_duration` (`:1825`) so infinite loops with `await sleep(0.001)` cannot freeze the UI thread.
  - Snapshot `initial_state: Option<SessionState>` in `load_script()` and restore it in `restart()` so backward `seek()` never leaks later-timestamp state.
  - Update `BridgeState` cached viewport on `setFormula`/`loadScene` (`:926-937, 1326-1336`).
  - Harden `eval_repl` auto-async wrapping (ignore `"await "` / `";"` inside quotes) and store structured `LogKind::{Input, Output, Console, Error}` entries so `xaos-rs eval` (`main.rs:212-227`) doesn't strip user `console.log` lines starting with `>`/`<-`.
  - Document Boa's lack of built-in JS heap/string-repeat memory cap (or guard `String.prototype.repeat` / `ArrayBuffer` limits).

### 4.3 Desktop GUI, shortcuts, render thread and feature flags

- **`Shift+<Letter>` focus gating (`crates/xaos-desktop/src/commands.rs:212-215, 1466-1474, 1951`):** Suppress unmodified **and** Shift-only printable keys when `text_input_focused == true` (`!primary && !alt && key != F11`) so typing `U`, `C`, `P` in text inputs no longer fires `Redo` / `ReversePaletteCycling` / `PrevPalette`. Update test at `:1951`. Include `Command::ToggleFilter` in `Command::all_builtin()` (`:367-438`).
- **`render_thread.rs` `waitComplete()` & `interrupt()` (`gui/render_thread.rs:338-341, 367, 388-396`, `gui/app.rs:1621-1624`):**
  - Compute `needs_immediate_refine` before building `CompletedFrame` and set `has_pending_work = needs_immediate_refine || blur_pending` so `waitComplete()` doesn't resolve before downsampled frames refine.
  - On user `interrupt()` (`Z`), emit a cancelled-completion sentinel (or clear the wait) so `waitComplete()` never deadlocks.
- **`gui/tools.rs` (`:247-255, 285-296`):** Record `"Zoom Box"` in Undo history on commit; clean up active gesture/drag flags before early return; include `self.scroll_gesture_timer > 0.0` in `CanvasTools::is_animating()` so `"Scroll Zoom"` closes cleanly.
- **`gui/app.rs`, `prefs_dialog.rs`, `menus.rs`, `js_console.rs`, `color_editor.rs`:**
  - Clamp frame `dt` (e.g., `.min(0.1)`) after blocking `rfd` dialogs or OS sleep (`app.rs:1554-1557`).
  - Cancel running scripts / auto-zoom when dropping a `.xaos.json` scene (`app.rs:721`).
  - Honor `"system"` → `StudioTheme::System` on startup (`app.rs:197-201`), sync Inspector theme/locale pickers with `self.user_config` (`app.rs:900-926`), and reset `localizer` + rebuild menus on Preferences "Reset Defaults" (`prefs_dialog.rs:226-247`).
  - Fix component-wise fb clamp `(self.last_fb_size.0.max(1), self.last_fb_size.1.max(1))` (`app.rs:956`).
  - Pass `&Localizer` into `CommandPalette` search (`commands.rs:1484-1514`) and reset `selected = 0` on `resp.changed()` (`menus.rs:432`).
  - Debounce playback scrubber `PlaybackAction::Seek` to `drag_stopped()` (or throttled intervals) and surface `Err` toasts instead of `let _ =` (`js_console.rs:274`, `app.rs:1596-1615`). Anchor playback bar to canvas rect (not `screen_rect` with hardcoded `-240.0`). Cap `JsConsoleDrawer::history` (e.g., 500 entries). Route `Space`/`Esc` to pause/stop during script playback.
  - Track custom vs preset palette properly so edited/imported palettes don't highlight the old preset card as `"Active"` (`color_editor.rs:582-589`).
  - Use `Localizer::is_rtl()` for Arabic/Hebrew layout and subtitle alignment; avoid synchronous multi-MB font reads + CWD-relative `"XaoS/i18n/..."` paths + proportional fonts in `Monospace` (`i18n/mod.rs:348-415`).
  - Wrap `delta_angle` to `(-π, π]` in Alt+Drag rotate (`tools.rs:365-372`).
- **Feature flags & CLI (`i18n/mod.rs:68`, `bundled_assets.rs:1337-1384`, `main.rs:32-146`):**
  - Gate `ftl_source_for` with `#[cfg(feature = "i18n")]` (saves 688 KB when disabled) and gate scripting tests in `bundled_assets.rs` with `#[cfg(feature = "scripting")]`.
  - Don't `return Ok(...)` early inside `parse_cli_args` loop on `--url`/`--scene`/`--script`/positional files (silently drops trailing invalid args); box `SessionState` in `CliAction::RunGui` (`clippy::large_enum_variant`).

## Phase 5: zero-regression performance improvements and allocation elimination

### Core engine hot paths

1. **`orbit.rs:156-224` — Eliminate 4–8 heap allocs/iter for `Mandel3..9`:** Store 8 reusable scratch `BigFixed` fields inside `BigFixedComplexScratch` (currently `Mandel9` does ~800k malloc/frees per 100k-iter orbit).
2. **`worker_pool.rs:224-230` — Zero-alloc `par_chunks_mut`:** Replace per-call `Vec<ChunkDesc<T>>` with a single stack `ChunkDesc` base pointer + `total_len` (computing `off = idx * chunk_len`).
3. **`bigfixed.rs:546-549` — Stack `sub_to_f64`:** Compute limb difference into a stack `[u64; MAX_FRAC_LIMBS + 1]` instead of allocating via `self.sub(rhs)`.
4. **`zoom/cols.rs:141, 340` & `zoom/scheduler.rs:128, 138` — Pre-allocated stripe scratch:** Replace per-task `Vec<FractalSample>` + `Mutex<Vec<...>>` with a flat reusable scratch buffer on `ZoomEngine`.
5. **`zoom/mod.rs:321` — Reusable AA mask:** Keep the `width * height` edge-mask `Vec<u8>` on `ZoomEngine` instead of allocating per settled Adaptive AA frame.
6. **`zoom/mod.rs:1674-1677` — `set_palette_deferred`:** Avoid eager full-frame `resolve_pixels()` right before `render_frame` overwrites it.
7. **`zoom/keyframe.rs:26` — Memory-bounded `KeyframeCache`:** Cap by bytes (e.g., 128–256 MB) in addition to `MAX_KEYFRAMES = 8` (4K + aux + DE currently hits ~1.85 GB).

### Palette and filter hot paths

1. **`filters/stereogram.rs:72, 102` — Eliminate `2 * height` allocs/frame:** Back `same` with a reusable scratch slice (with union-find path compression), and eliminate `colors: Vec<u32>` by writing `row[x] = row[same[x]]` in place (`same[x] >= x` always holds).
2. **`palette/oklab.rs:64-72`, `motion_blur.rs:94, 167`, `antialias.rs:107` — 256-entry `const SRGB_TO_LINEAR: [f32; 256]`:** Bit-exact replacement for per-pixel `powf(2.4)` (10–20× faster).
3. **`filters/motion_blur.rs:162-182`, `filters/mod.rs:815-824` — In-place single-pass fusion:** Run `MotionBlurFilter` in place on `out_pixels` (eliminating `blur_scratch`, 8 MB at 4K) and fuse the two `par_chunks_mut` passes over `self.accum` into one (halving memory traffic & sync barriers).
4. **`filters/{edge,emboss,threed}.rs` — Cached `(continuous_height + 1.0).ln()`:** Compute `ln()` once per pixel into a reusable `f32` scratch plane (or 3-row window), cutting transcendental calls by 4×–8×.
5. **`filters/threed.rs:128-134` — 16×16 tiled transpose:** Eliminates stride-`h` cache thrashing at HD/4K.
6. **`filters/dynamic_res.rs:135-140` — Precomputed X column table:** Compute `(x0, x1, tx, ix)` once per column instead of `dst_h` times per pixel.
7. **`palette/transfer.rs:695-696` — `TrueColorPalette::exterior_raw`:** Avoid two redundant 128-bit Lemire `fast_mod_cycle` multiplies on pre-wrapped `i0`/`i1`.
8. **`palette/lut.rs:309-315` — Linear-time `from_gradient_stops`:** Advance a monotonic cursor `seg` for `O(lut_size + n_stops)` instead of `O(lut_size * n_stops)`.

### UI and scripting frame loop

1. **`gui/app.rs:1060-1091` — Cache Julia Explorer preview:** Skip re-render + 256×256 GPU texture upload when `(formula, plane, z0_offset, seed_bits, dim, palette_version, smooth, phase_bits)` is unchanged.
2. **`scripting/boa_runtime.rs:417, 1920` — Lazy `toSceneJson()`:** Stop serializing full `SessionState` + `BigFixed` decimals on every `tick()` (even when paused).
3. **`gui/app.rs:1114-1155`, `gui/overlays.rs:84-93` — Conditional `StatusTelemetry` & single `OverlayScene` borrow:** Skip `format_center_coords()` and string allocs when `status_mode == StatusMode::None`; eliminate double `OverlayScene::clone()` per frame.
4. **`gui/inspector/formula_section.rs:78`:** Early-return when `self.thumbnails.len() >= FormulaId::ALL.len()` before constructing `TrueColorPalette::xaos_default()`.
5. **`gui/inspector/color_editor.rs:584-588`:** Cache preset swatch `Vec<Color32>`s on `ColorEditorSection`.
6. **`scripting/recorder.rs:76`, `nav/session.rs:518, 599, 653, 684`:** Borrow `self.last_state` and `self.auto_zoom` instead of cloning `SessionState`/`ZoomTarget` every frame; coalesce gesture history snapshots or use `Arc::make_mut` when unique.
7. **`scripting/clock.rs:498-501`:** Early-return when `self.tracks.is_empty()` and use `retain_mut` to eliminate per-tick `Vec` allocations.
8. **`overlay/mod.rs:365-449`, `cpu_render.rs:124-138`:** Use `f64` fast path in `floor_multiple_bigfixed` at shallow zooms (`exp >= -6`); hoist alpha and bounds outside `cpu_render.rs` inner pixel loops.
9. **`palette/lut.rs` (`PRESET_COUNT` / `preset_spec`), `nav/config.rs:151`:** Avoid building all 3 full palette LUTs just to read `.len()` and avoid constructing/discarding 4 deep `BigFixed` starter bookmarks when parsing TOML.

## Phase 6: deduplication, dead-code pruning and Rust idioms / Clippy hygiene

### Zero-cost deduplication

1. **`perturbation.rs` (2,656 → ~1,200 LOC, faster):**
   - Introduce `#[derive(Clone, Copy)]` value types (`C64`, `TraceCursor`, `DeCursor`) — eliminates all 9 `#[allow(clippy::too_many_arguments)]`.
   - Define a zero-sized `trait PerturbKernel { const CONFORMAL: bool; ... }` implemented for marker structs (`MandelKernel`, ..., `BurningShipKernel`), and collapse the 6 duplicated scalar tracers into just **two** monomorphized loops: `trace_scalar_unscaled<K: PerturbKernel, const IS_JULIA: bool, const TRACK_DE: bool>` and `trace_scalar_rescaled<...>`. Eliminates per-iteration 8-way `match formula` branching while leaving the specialized Mandel-Parameter 4-wide lockstep loop untouched.
2. **`bla.rs` (681 → ~420 LOC):** Extract private `trait BlaNodeSpec: Copy` + generic `BlaTree<N: BlaNodeSpec>` keeping exact public fields/API on `BlaTable` and `RealBlaTable`.
3. **`fractal/kernels/*`, `aux.rs`, `orbit_trace.rs` (~800 LOC removed):** Export `#[inline(always)] pub(crate)` `step_*`/`btest_*`/`init_*` function items and shared constants (`INV_LOG2_*`, `POLE_EPS`, `CONVERGENCE_EPS_SQ`, `MAGNET_INF_BAILOUT`) from the primary kernel modules; extract `FormulaEvaluator::as_kernel_params`.
4. **`zoom/` & `nav/`:**
   - Unify `RowBatch`/`ColBatch` as `SampleBatch4<const HORIZONTAL: bool>`.
   - Extract shared 4-wide aux evaluation helper (`scheduler.rs:236, 321`, `zoom/mod.rs:1185`), perturbation retry harness (`zoom/mod.rs:1011, 1108`), and `par_color_pixels` helper (`zoom/mod.rs:672-772`).
   - Share iteration-sync helper between `session.rs:1688-1707` and `render_thread.rs:301-312`, palette-rebuild helper across 6 sites in `session.rs`, and default Julia-seed ladder between `session.rs:1164` and `host.rs:161`.
   - Deduplicate `SessionScriptHost::{set_subtitle, set_subtitle_slot, set_coloring, set_filter_enabled}` wrappers.
5. **`palette/` & `filters/`:** Unify 3 copies of `SplitMix64` (plus 2 test copies in `position_url.rs` and `scene/mod.rs`), 2 copies of `xaos_hsv_to_rgb`, 3 copies of log-height sampling (`SampleBufferView::log_height`), 4-tap bilinear blend (`rotate.rs`/`dynamic_res.rs`, rounding `+ 32768 >> 16`), 2-tap linear blend (`lut.rs`/`transfer.rs`), `rotate_image_*` DDA loop, 3 sRGB→linear loops in `motion_blur.rs`, and bicubic/bilinear dispatch in `filters/mod.rs:861-897`.
6. **Canonical enum IDs:** Add `id()` / `from_id(&str)` on `EdgeMode`, `AntialiasMode`, `RotateMode`, and `PaletteAlgorithm` to eliminate duplicated tables across `scene/mod.rs`, `position_url.rs`, and `boa_runtime.rs`.
7. **`xaos-desktop`:** Extract shared Julia Explorer PiP/SplitView toolbar helper (`app.rs:1174-1244, 1276-1334`), shared clipboard paste URL/coords helper (`app.rs:474-500`, `view_section.rs:277-318`), route `color_editor.rs:424-496` `rfd::FileDialog` calls through `platform.rs`, and localize remaining hardcoded English toasts/labels (`tools.rs:291`, `app.rs:420-590`, `scene_drop.rs:64`, `color_editor.rs:73`).

### Dead code and unlinked assets

- **Legacy facade:** Migrate the 3 remaining imports of `xaos_core::mandelbrot` (`speedtest.rs:27`, `btrace.rs:509`, `zoom/tests.rs:659, 718`) to `xaos_core::fractal`, then deprecate/remove `crates/xaos-core/src/mandelbrot/mod.rs`.
- **Unlinked bundled tutorials (1.19 MB):** 7 tutorials in `crates/xaos-desktop/src/bundled_assets.rs:15-171` (`3dtutor`, `bclosing`, `bintro`, `bolyai` [666 KB], `iter`, `msetren`, `render`) are not in `TUTORIAL_MENU_GROUPS`, not registered as commands, and unreachable from any UI. Either wire them into `TUTORIAL_MENU_GROUPS` or remove them from `BUNDLED_TUTORIALS`.
- **Unused items to prune:**
  - `xaos-desktop`: `RenderRequest::smooth_coloring` (`render_thread.rs:53`), `paint_status_toast` (`hud.rs:347-374`), `let _ = StrokeKind::Inside;` no-ops (`app.rs:1335`, `effects_stack.rs:60`), `ParamKind`/`CommandParamSpec`/`CommandSpec::params` (`commands.rs:266-279, 449`), duplicate `primary == "rs"` branch (`i18n/mod.rs:146-148`), unused `new_default()` constructors (`history_bookmarks.rs:57`, `tutorials_section.rs:65`).
  - `xaos-core`: `SampleAux::copy_pixel` (`transfer.rs:181-189`), `AuxRowMut::copy_span_from` (`transfer.rs:244-246`), `FilterPipeline::{last_mapping, screen_to_fractal, fractal_to_screen}` (`filters/mod.rs:692-706`), `SampleBufferView::aux` (`filters/mod.rs:469`), `render_buf.truncate(r_len)` no-op (`filters/mod.rs:810`), unreachable `PaletteAlgorithm::OklchHarmonic` arm (`generate.rs:225`), `FormulaMeta::is_implemented` (`fractal/mod.rs:802`), `AxisPlan::{mirror_source_opt, has_mirror_target}` (`zoom/dp.rs:131-143`), `InterpolationMode::ZoomIn`/`PanOrMixed` distinction (`zoom/dp.rs:173-177`), `STATE_QUEUED` (`btrace.rs:33, 198`), `ToastMessage.duration_secs` (`overlay/mod.rs:212`), `OverlayColor::to_truecolor` (`overlay/mod.rs:66`), dead `(TAU - normalized).abs() > 1e-9` checks (`session.rs:682, 900`).

### Rust idioms and Clippy zero-warning cleanup

- **5 deny-by-default `clippy::approx_constant` errors:** Use `std::f64::consts::LOG2_10` (`bigfixed.rs:115`), `std::f64::consts::PI` (`bigfixed.rs:732`), and `f64` golden ratio constant / `0.5 * (1.0 + 5.0_f64.sqrt())` (`fractal/kernels/aux.rs:1000`, `geometric.rs:66`, `orbit_trace.rs:472`).
- **2 `clippy::if_same_then_else`:** Collapse identical branches in `nav/session.rs:1696-1703` and `gui/render_thread.rs:304-308`.
- **2 `clippy::large_enum_variant`:** Box large variants in `OrbitJob` (`zoom/orbit_worker.rs:30`) and `CliAction::RunGui` (`main.rs:32`).
- **Remaining warnings:** Fix `clippy::identity_op` (`filters/mod.rs:1518, 1523`), `clippy::manual_div_ceil` (`bigfixed.rs`, `btrace.rs`, `dynamic_res.rs`, `zoom/{cols,scheduler,transfer}.rs`), `clippy::unnecessary_map_or` (use `is_some_and` / `is_none_or`), `clippy::needless_range_loop`, `clippy::int_plus_one` (`bigfixed.rs:385`), `clippy::manual_clamp`, `clippy::redundant_clone`, and `clippy::too_many_arguments` (remove unnecessary allow in `zoom/cols.rs:73` and group remaining args into `Copy` value/context structs).
- **Small type/clarity cleanups:**
  - Simplify `ExhaustionTracker` (`perturbation.rs:33-78`) from two `Relaxed` atomics to a single `best_iter_plus_one: AtomicU32`.
  - Replace magic `init_aux: u8` (`classic.rs:277`, `aux.rs:536`) with `enum PairAuxInit { Z, P, Zero }`.
  - Rename misleading `INV_SQRT3` (`0.288_675_134_6`) to `INV_2_SQRT3` (`geometric.rs:162`, `aux.rs:1091`, `orbit_trace.rs:506`).
  - Fix `parse_rgb_triple` (`palette/io.rs:58`) to avoid allocating `Vec<&str>` for 3 items; remove redundant `c1[0] as i32 as f32` double casts (`generate.rs:272`, `lut.rs:395`).

## Verification and regression-test matrix

### New regression tests to add

| Phase | Test | Guards Against |
| --- | --- | --- |
| 0 | `worker_pool` panic propagation (caller, worker, both) + reuse after panic + `par_samples_and_aux_mut` bounds panic | Phase 0.1 |
| 0 | `RenderWorker::drop` stress loop (100 rapid create/submit/drop cycles) | Phase 0.2 |
| 0 | Boa REPL `await sleep(0.1)` while script active; async script `throw` sets `last_error`; `line.morphTo({ alpha: 0 })` preserves coords | Phase 0.3, 4.2 |
| 0 | `scene::json` deeply nested input (1000 `[`s) returns `Err`, not stack overflow | Phase 0.4 |
| 0 | `from_stops_in_space(&[[0, 0, 0]], 1, Srgb)` does not panic; `StereogramFilter` with `NaN` config does not panic | Phase 0.5 |
| 1 | Deep Julia zoom (`span = 1e-40` & `1e-200`) on periodic `Z_0 != 0` vs `evaluate_bigfixed_for_spec` | Phase 1.1 |
| 1 | Deep zoom (`span = 1e-200`) for `Mandel`, `Mandel3`, `Mbar`, `BurningShip` with BLA on/off vs `BigFixed` | Phase 1.2 |
| 1 | Interactive Julia render with `orbit.max_iterations < evaluator.max_iterations && !orbit.escaped` | Phase 1.3 |
| 1 | `evaluate_4_samples` with 1 `NaN` lane alongside 3 BLA-eligible lanes | Phase 1.4 |
| 1 | Cancelled `extend_cancellable` followed by second extend matches fresh `compute`; `Mandel9` with `bailout_sq = 1e5` | Phase 1.5 |
| 1 | `BigFixed::from_f64` in `[2^64, 2^116)`, subnormals, `NaN`/`Inf`; `to_f64` at `f = 17..=20`; `from_decimal_str("0.1e-9223372036854775808")`; `shl1_in_place` sign normalization | Phase 1.6 |
| 2 | Large horizontal/diagonal pan (`clean_xs.is_empty()`) with aux coloring active; deadline mid-Pass-2 | Phase 2.1 |
| 2 | `pair_symmetric_slots` mirrors majority of dirty symmetric rows across gaps | Phase 2.2 |
| 2 | Step 4c cancel recovery; async orbit arrival after `prev_ref_exhausted` on static frame; `set_coloring` toggling DE off + interior on; `update_max_iterations_smooth` decrease | Phase 2.3 |
| 2 | Disconnected Julia enclosed inside `iter > 16` border is not erased by `btrace` | Phase 2.4 |
| 2 | `Mandel3`/`Mandel5`/`Mandel9` Julia preview with `c != 0` matches brute-force evaluation | Phase 2.5 |
| 2 | `Catseye` near `(2, 0)` matches non-periodic escape; `Mlambda` smooth coloring monotonicity; `Newton` last-iter convergence; `1/mu` pole returns `exterior_discrete(0)` | Phase 2.6 |
| 3 | `ThreeDFilter` interior > exterior height and no bottom-row smear at `elevation_deg = 35°`; `SmoothLog` continuity at `lut_size = 512` vs `1024`; `.pal` round-trip preserves non-black `interior_rgb` | Phase 3 |
| 4 | `same_snapshot` records centered zoom `1e-20 → 1e-40`; `Shift+U/C/P` blocked when `text_input_focused`; `SessionRecorder` Parameter → Julia replay; `UserConfig` empty bookmarks round-trip; `ZoomBoxCommit` under rotation + Undo | Phase 4 |

### Required verification commands

```bash
# 1. Full test suite
cargo test --workspace

# 2. Optional feature matrix
cargo check -p xaos-desktop --no-default-features
cargo check -p xaos-desktop --no-default-features --features gui

# 3. Clean Clippy gate (target: 0 errors, 0 warnings)
cargo clippy --workspace --all-targets -- -D warnings

# 4. Performance regression gate (compare against pre-Phase-0 baseline)
cargo run --release -- --speedtest
```

## Implementation summary (`7ede824`)

All phases (0–6) landed in commit `7ede824` (*Implement code review remediation across core and desktop (Phases 0-6)*, 84 files changed, `+3,694 / -15,963` including this plan and removing 7 unlinked bundled tutorials). Follow-up findings are tracked and implemented in [code-review-remediation-2.md](code-review-follow-up.md).

- **Phase 0:** Worker pool bounds/fallback/panic safety, render-thread shutdown condvar race fix, isolated Boa REPL bridge & async rejection tracking, JSON nesting limit, palette stop guard, filter `NaN`/dimension checks, and bookmark sync.
- **Phase 1:** Julia `z_minus_z0` rebasing, $`u`$-space Zhuoran checks, rescaled perturbation guards, `NaN`-propagating lanes, BLA norm bounds, and `BigFixed` overflow/normalization fixes.
- **Phase 2:** Zoom scheduler/aux/cancel fixes, DP `pair_symmetric_slots` mirror bounds, `btrace` real-axis seeding, `BigFixed::is_zero`, and XaoS formula/periodicity/pole parity fixes.
- **Phase 3:** `ThreeD` interior height & bottom anchoring, symmetric `EdgeMode::Xaos1`, `Starfield` wrap, temporal blur reset, `SmoothLog` threshold, cycle-mod precision, and `.pal` line-0 `interior_rgb` preservation.
- **Phase 4:** Navigation/snapshot/URL/bookmark fixes, Liang-Barsky overlay clipping, scripting recorder & focus-gating fixes, prefs locale reset, and `--no-default-features` `cfg` gating.
- **Phase 5:** Zero-alloc orbit scratch & `worker_pool` chunk iterators, stack `sub_to_f64`, `MAX_KEYFRAME_BYTES`, `OnceLock` sRGB LUT, fused `MotionBlur`, tiled `ThreeD` transpose, in-place `Stereogram`, and $O(N + S)$ gradient LUT.
- **Phase 6:** Removed `xaos_core::mandelbrot` facade and 7 unlinked bundled tutorials, cleared remaining Clippy warnings (`-D warnings`), and updated tutorial subtitle dict assertion (`>750`; `791` active).

**Verified at `7ede824`:** 195 tests passing (139 `xaos-core` + 1 ignored, 56 `xaos-desktop`), `cargo clippy --workspace --all-targets -- -D warnings` clean, optional feature matrix clean (`--no-default-features` and `--features gui`), and zero `--speedtest` regressions (800×600 warm median: RGBA pack `0.05 ms`, RGBA memcpy `0.03 ms`, 4-wide SIMD `1,459.7 Miter/s`, Perturbation+BLA `1.03 ms`, DP continuous zoom `0.90 ms`).
