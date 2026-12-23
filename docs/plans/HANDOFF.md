# Agent Handoff — `xaos-rs`

> Historical snapshot at `7ede824`. Start new work with [AGENTS.md](../../AGENTS.md) and the [current workflows](../agent-workflows.md).

**Date:** 2026-12-20  
**HEAD Commit:** `7ede824` (`Implement code review remediation across core and desktop (Phases 0-6)`)

This document captures the current repository state, completed work, uncommitted working-tree changes, next priority task, and verification guardrails so another agent can continue cleanly.

---

## 1. Completed Baseline (`1ce5934..7ede824`)

- **Workspace split & Studio shell:** Pure-`std` zero-dependency `crates/xaos-core` and feature-gated `crates/xaos-desktop` (`gui`, `clipboard`, `i18n`, `scripting`).
- **Implementation plans 01–06 complete:** Desktop GUI + 29 Fluent locales, all 32 fractal formulas (31 XaoS + `burningship`) & 7 conformal planes, deep-zoom perturbation + conformal/real BLA + `BigFixed` down to `1e-250`, opt-in `SampleAux` + all coloring modes/Oklab/procedural palettes, two-stage filter pipeline (9 filters), sample-space autopilot + history/bookmarks/overlays/position URLs/config, versioned `.xaos.json` scenes, `VirtualClock` scripting, embedded `boa_engine` JS runtime, and bundled XaoS examples (159) and tutorials (29).
- **Pass 1 code review remediation committed at `7ede824`:** All phases of [code-review-remediation.md](code-review-remediation.md) implemented and verified.
- **Documentation suite brought up to date:**
  - [README.md](../../README.md) — quick start, basic controls, CLI examples, doc links.
  - [usage.md](../usage.md) — Studio tour, CLI options, full keyboard/mouse controls, `.xaos.json` & `.js` guide.
  - [formulas.md](../formulas.md) — all 32 formulas & 7 plane transforms with rendered math, init/termination rules, capability matrix, and external references (parity-checked against `mod.rs` and `plane.rs`).
  - [architecture.md](../architecture.md) — workspace boundaries, invariants, complete file-by-file module map, struct memory layouts, threading/mailbox protocols, `worker_pool.rs` `unsafe` boundary, SIMD/cache/allocation/LUT optimizations, scripting/UI registries, operational constants, Cargo features, testing, and asset tooling.
  - [algorithms.md](../algorithms.md) — mathematical & algorithmic principles, recurrences, complexity, conceptual flowcharts, and references (non-overlapping with `architecture.md`).

---

## 2. Current Working-Tree State

1. **Documentation & plans (committed on `main`):**
   - Updated: `README.md`, `docs/algorithms.md`, `docs/plans/README.md`, `docs/plans/05-navigation-autopilot-and-history.md`
   - Added: `docs/usage.md`, `docs/formulas.md`, `docs/architecture.md`, `docs/plans/code-review-remediation-2.md`, `docs/plans/performance-tuning.md`, `docs/plans/12-gpu-compute-backend.md`, `docs/plans/13-autodiff-perturbation-compiler.md`, `docs/plans/14-log-polar-cinema-and-timeline.md`, `docs/plans/15-complex-dynamics-microscope-and-sonification.md`, `docs/plans/16-webgpu-playground-and-executable-pngs.md`, `docs/plans/HANDOFF.md`
2. **Concurrent UI reorganization (uncommitted, owned by another agent):**
   - Refactored the Inspector sidebar and sections across `crates/xaos-desktop/src/gui/registry.rs`, `gui/inspector/mod.rs` (deleted `tutorials_section.rs` and `history_bookmarks.rs`; added `bookmarks_section.rs`, `examples_section.rs`, `export_section.rs`, `history_section.rs`, and `scene_gallery.rs`), `formula_section.rs`, `view_section.rs`, `calc_section.rs`, `effects_stack.rs`, `commands.rs`, `i18n/mod.rs`, all 29 `locales/*/main.ftl`, and `tools/import_xaos_i18n.py`.
   - Consolidated the old `/` Status overlay into the `L` telemetry HUD (`crates/xaos-core/src/overlay/mod.rs`, `gui/hud.rs`, `gui/overlays.rs`, `gui/app.rs`, `docs/plans/05-navigation-autopilot-and-history.md`).
   - **Minor doc sync items remaining after that UI refactor settles:**
     - [architecture.md](../architecture.md): replace `gui/inspector/tutorials_section.rs` and `history_bookmarks.rs` with the new inspector modules (`bookmarks_section.rs`, `examples_section.rs`, `export_section.rs`, `history_section.rs`, `scene_gallery.rs`) and updated tab/section counts.
     - [usage.md](../usage.md) and [README.md](../../README.md): update Inspector tab names and shortcuts if the UI session has not already updated them.
     - [algorithms.md](../algorithms.md): update the plane pole threshold note in Section 5 from `|x| + |y| < 10^-6` to `max(|x|, |y|) < 1e-12` (already accurate in [formulas.md](../formulas.md) and [plane.rs](../../crates/xaos-core/src/fractal/plane.rs)).
3. **Untracked local scratch artifacts (exclude from commits):**
   - `xaos-scene.xaos.json`, `xaos-scene2.xaos.json`
   - `tools/__pycache__/` (consider adding `__pycache__/` to [.gitignore](../../.gitignore), which currently lists only `/target` and `/XaoS`).

---

## 3. Next Priority Task — Pass 2 Code Review Remediation

[code-review-remediation-2.md](code-review-remediation-2.md) (approved by user, **not yet implemented**) specifies 6 phases covering 18 verified findings across `xaos-core`, `xaos-desktop`, `types/xaos.d.ts`, and `tools/convert_xaos_assets.py`:

| Phase | Scope |
| --- | --- |
| **Phase 0 (P0)** | `WorkerPool::ensure_started` late-spawn race (`initial_epoch` + `task_fn.is_null()` wait predicate), `RenderWorker::interrupt()` + `xaos.waitComplete()` deadlock & cancellable `supersample_pixels`, `NaN`/`Inf`/overflow hardening (`BigFixed`, `Viewport`, `SessionController::set_view`, `VirtualClock`, `MotionBlurFilter`, `cpu_render`, `ToastQueue`). |
| **Phase 1** | Perturbation DE rebase double-step, preserving `de_overflow`/`hit_exhausted` across unscaled↔rescaled handbacks, deep-Julia homogeneous DE `2^±512` rescaling, and `ReferenceOrbit::extend` / `BigFixed` carry fixes. |
| **Phase 2** | `ZoomEngine` invariants, XaoS formula parity, and palette/filter accuracy fixes. |
| **Phase 3** | Custom palette persistence, unified rotation, undo history, and lossless I/O. |
| **Phase 4** | `SessionRecorder` coalescing, `VirtualClock`/`BoaScriptRuntime` fixes, `tools/convert_xaos_assets.py` updates, `types/xaos.d.ts` alignment, and desktop UX polish. |
| **Phase 5** | Pre-blur pixel caching, perturbation/BLA tightening, and idle UI allocation elimination. |

> **Heads-up:** Line numbers in `commands.rs`, `gui/app.rs`, `gui/overlays.rs`, and `gui/inspector/*` cited in `code-review-remediation-2.md` may have shifted slightly due to the concurrent 7-tab UI refactor. Wait for (or inspect) those uncommitted UI changes before editing the same files.

---

## 4. Remaining Feature Roadmap (`docs/plans/`)

- [07-offline-rendering-and-export.md](07-offline-rendering-and-export.md) — High-res tiled PNG/EXR still export + headless `.js`/`ffmpeg` video export (plugs into the new `Export` tab).
- [08-web-wasm-platform.md](08-web-wasm-platform.md) — `wasm32` `+simd128` Web platform.
- [09-user-formula-compiler.md](09-user-formula-compiler.md) — Inline + Ultra Fractal formula compiler, 4-wide SIMD VM & optional Cranelift JIT (unlocks `xaos.setUserFormula` in [types/xaos.d.ts](../../types/xaos.d.ts)).
- [10-mobile-touch-platform.md](10-mobile-touch-platform.md) — Multi-touch gestures & responsive mobile layout.
- [11-community-hub.md](11-community-hub.md) — Opt-in community gallery/rooms client.
- [12-gpu-compute-backend.md](12-gpu-compute-backend.md) — Heterogeneous CPU/GPU `wgpu`/WGSL compute backend (`f32`, `df64`, `FloatExp32` perturbation+BLA to `1e-250`+) with adaptive `HybridScheduler` work splitting.
- [13-autodiff-perturbation-compiler.md](13-autodiff-perturbation-compiler.md) — Symbolic delta rewriting & forward-mode autodiff emitting `BlaTable`/`RealBlaTable`, DE, and WGSL for arbitrary user/`.ufm` formulas.
- [14-log-polar-cinema-and-timeline.md](14-log-polar-cinema-and-timeline.md) — Log-polar exponential-map 4K60 deep-zoom cinema exporter & bidirectional keyframe timeline ↔ `.js` editor.
- [15-complex-dynamics-microscope-and-sonification.md](15-complex-dynamics-microscope-and-sonification.md) — `BigFixed` box-period nucleus/Misiurewicz solver, rational external rays/equipotentials, and pure-`std` orbit sonification.
- [16-webgpu-playground-and-executable-pngs.md](16-webgpu-playground-and-executable-pngs.md) — Executable PNG cartridges (`xaos.scene`/`script`/`formula`) & `< 2 MB` WebGPU/`+simd128` browser playground.
- [performance-tuning.md](performance-tuning.md) — Historical optimization log (`9f63124..7ede824`), XaoS tradeoffs, and Phases 1–4 forward tuning roadmap.

*(Note: The `XaoS Coverage Audit` table at the bottom of [docs/plans/README.md](README.md) is the original pre-Plan-01 snapshot, not live completion status.)*

---

## 5. Guardrails, Verification Gates & Environment Notes

### Architectural & Performance Guardrails
- Keep `crates/xaos-core` **pure Rust `std`** with zero external dependencies.
- Keep all `unsafe` strictly confined to [worker_pool.rs](../../crates/xaos-core/src/zoom/worker_pool.rs).
- Preserve `[f64; 4]` SoA batch loops, static `#[inline(always)]` function-item monomorphization (no `dyn Fn` or `fn` pointers in hot loops), `FormulaEvaluator::MandelFast` 8×-unrolled pre-chunk rollback, separate `kernels/aux.rs` evaluators, and the `dz_mag2 < bla.max_r_z_sq` fast reject ahead of BLA table loads.
- **Do not run `git commit`** unless the user explicitly instructs you to commit.

### Required Verification Gates
Run all 5 after each remediation phase:

```bash
cargo test --workspace --release
cargo clippy --workspace --all-targets -- -D warnings
cargo check -p xaos-desktop --no-default-features
cargo check -p xaos-desktop --no-default-features --features gui
cargo run --release -- --speedtest
```

### Verified 800×600 Warm `--speedtest` Baseline (`7ede824`)
Run 3 warm back-to-back iterations and compare medians:

| Workload | Baseline (`7ede824`) |
| --- | --- |
| RGBA pack | `0.05 ms` (`18,863 FPS`) |
| RGBA memcpy | `0.03 ms` (`32,794 FPS`) |
| 4-wide `f64` SIMD Mandelbrot | `1459.7 Miter/s` (`10.40 Mpix/s`) |
| Perturbation + BLA (`1e-40`) | `1.00–1.03 ms` (`975–1001 FPS`) |
| DP continuous zoom (40 frames) | `0.84–0.90 ms` (`1116–1190 FPS`, `reuse 94.1%`, `solid 0.0%`*) |

*\*`solid 0.0%` is expected: `choose_guess_range` drops to exact pixels (`0`) when `!use_perturbation && max_iterations <= 1200 && ema_frame_ms < 5.0 ms`.*

### Local Environment Notes
- On this macOS setup, if sandboxed `cargo` / `cargo-clippy` fails via the `rustup` proxy, prepend `PATH=/Users/jblang/.rustup/toolchains/stable-aarch64-apple-darwin/bin:/usr/bin:/bin`.
- Use `grep` or file reads instead of `rg` if `rg` is blocked by sandbox permissions.
