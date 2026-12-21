# Plan 14: Log-Polar ("Exponential Map") Cinema Exporter & Bidirectional Keyframe Timeline

- **Status:** Planned
- **XaoS References:** Extends `src/ui-hlp/render.cpp` and `.xaf` animation authoring
- **Dependencies:** [03](03-coloring-modes-and-palette-system.md) (Oklab/Oklch palettes), [04](04-image-filter-pipeline.md) (linear-RGB motion blur & filters), [06](06-js-scripting-json-scenes-and-tutorials.md) (`VirtualClock`, `BoaScriptRuntime`, `NoopScriptHost`), [07](07-offline-rendering-and-export.md) (streaming PNG / `ffmpeg` pipe)
- **Optional Synergies:** [12](12-gpu-compute-backend.md) (hybrid CPU/GPU ring evaluation & unwrapping)
- **Target Modules:** `crates/xaos-core/src/export/exp_map.rs`, `crates/xaos-core/src/scripting/tour_sync.rs`, `crates/xaos-desktop/src/gui/timeline_drawer.rs`
- **Cargo Features:** `export` (`png`, `ffmpeg` pipe), pure `std` math & sync core inside `xaos-core`

---

## 1. Scope & Motivation

Rendering a 4K60 deep-zoom video from span `2.5` down to `1e-250` frame-by-frame evaluates thousands of heavily overlapping images — even with DP reuse, offline rendering spends huge compute re-sampling the same magnification ring dozens of times.

Combining two features built directly on `xaos-rs`'s existing `VirtualClock`, `ReferenceOrbit`, and Oklab palette engine unlocks cinema-grade workflows:

1. **Log-Polar ("Exponential Map") Strip Renderer:** Computes each concentric magnification ring around a deep target **once**, then projects out thousands of anti-aliased, motion-blurred, smoothly rotating 4K60 frames in **minutes (or seconds on GPU) instead of hours**.
2. **Bidirectional Keyframe Timeline ↔ `.js` Tour Editor:** A visual Studio dope-sheet drawer backed directly by `VirtualClock` and `BoaScriptRuntime::seek`, where UI keyframe edits rewrite clean `.js` script code and code edits live-update timeline markers.

---

## 2. Part A — Log-Polar ("Exponential Map") Deep-Zoom Cinema Renderer

### Mathematical Parameterization

Anchor the coordinate system at the zoom destination $(c_x^*, c_y^*)$ in `BigFixed`. Map radial distance $r \in [R_{\min}, R_{\max}]$ and angle $\theta \in [0, 2\pi)$ onto a conformal cylindrical strip:

$$
\rho = \ln\!\left(\frac{r}{R_{\min}}\right) \in \left[0,\; \ln\!\left(\frac{R_{\max}}{R_{\min}}\right)\right], \qquad \theta \in [0, 2\pi)
$$

$$
c(\rho, \theta) = c^* + R_{\min}\, e^{\rho}\, (\cos\theta,\; \sin\theta)
$$

- **Nyquist angular resolution:** Choose $N_\theta \ge \pi \sqrt{W^2 + H^2}$ (e.g., $N_\theta = 16\,384$ samples around a ring for crisp 4K corners) and conformal radial step $\Delta\rho = 2\pi / N_\theta$ so every sample in the strip represents an isotropic square in complex space.
- **Single shared `ReferenceOrbit` + `BlaTable`/`RealBlaTable`:** Built once at $(c_x^*, c_y^*)$ (extending incrementally on demand if deeper rings need higher `max_iterations`), evaluating every magnification ring **once** into a bounded sliding window of `FractalSample` (+ optional `SampleAux`/DE).
- **100×–500× fewer fractal evaluations:** A 100-decade zoom (`1e-100`, ~230 e-foldings) requires far fewer unique ring evaluations than 6,000 overlapping 4K60 frames.

### High-Quality Frame Unwrapping & Post-Processing

- **Anti-aliased unwrapping:** Each output pixel $(x, y)$ at frame time $t$ maps to $\bigl(\rho_t(x, y),\; \theta(x, y) + \phi(t)\bigr)$ and samples the strip via **Catmull-Rom / EWA filtering** in linear RGB.
- **Exact $O(1)$ camera roll:** Rotating the video by any angle curve $\phi(t)$ is a pure modular shift along the $\theta$ axis — zero re-evaluation and zero blur.
- **True continuous shutter-angle zoom blur:** Integrates analytically along $\rho$ (plus $\theta$ for rotational blur) over the shutter interval $[t - \tfrac{\Delta t}{2}, t + \tfrac{\Delta t}{2}]$ in linear RGB.
- **Live palette & phase grading:** Because the sliding ring buffer caches continuous `FractalSample` values, changing palettes, Oklch phase shifts, or color-cycling speed requires zero fractal recomputation.
- **Hybrid trajectory segmentation:** Automatically detects monotonic zoom segments (rendered via `exp_map.rs`) vs. lateral pan / Julia-morph segments (rendered via Plan 07's standard tiled renderer) and stitches frames seamlessly into Plan 07's `ffmpeg` pipe.

---

## 3. Part B — Bidirectional Keyframe Dope-Sheet ↔ `.js` Synchronizer

```mermaid
flowchart LR
    UI["Studio Timeline Drawer (View / Angle / Julia / Palette / Subtitles)"] <-->|"tour_sync.rs (structured AST patch)"| JS[".js Tour Script Buffer"]
    JS -->|"NoopScriptHost dry-run (next_event_dt)"| VC["VirtualClock Track Index + Markers"]
    VC --> UI
    UI -->|"Scrub / Playhead"| Seek["BoaScriptRuntime::seek(t)"]
    JS -->|"Offline Cinema Export"| Exp["exp_map.rs + Plan 07 ffmpeg pipe"]
```

- **Tracks rendered in `timeline_drawer.rs`:** `View` (center + log-scale span), `Angle`, `Julia Seed`, `Palette / Phase`, `Filters`, and `Subtitles` — all reading directly from `VirtualClock` tracks.
- **Lossless round-trip editing (`tour_sync.rs`):**
  - Recognizes canonical `await xaos.morphView(...)`, `morphAngle(...)`, `morphJulia(...)`, `morphPalette(...)`, and `Promise.all([...])` blocks emitted by the timeline and `SessionRecorder`.
  - Adding/dragging a keyframe or changing an easing curve patches only that statement's arguments in place while **preserving user comments, variables, and custom JS logic** outside keyframe blocks.
  - Editing the `.js` text re-runs `NoopScriptHost` duration estimation in `< 5 ms` to update playhead duration and markers immediately.
- **Live scrubbing:** Dragging the playhead invokes `BoaScriptRuntime::seek(t)` to preview exact deep-zoom state, overlays, and subtitles interactively.

---

## 4. Proposed Modules

- `crates/xaos-core/src/export/exp_map.rs` — Pure-`std` log-polar coordinate mapper, sliding `FractalSample` ring buffer, EWA/Catmull-Rom unwrapper, radial shutter-angle integrator, and trajectory segmenter.
- `crates/xaos-core/src/scripting/tour_sync.rs` — Pure-`std` canonical keyframe span scanner and non-destructive `.js` patcher.
- `crates/xaos-desktop/src/gui/timeline_drawer.rs` — Collapsible bottom dope-sheet drawer plugged into the Studio shell (with keyframe drag, easing dropdowns, playhead scrubbing, and **"Export Cinema Video…"** button wired to Plan 07).

---

## 5. Phased Implementation Roadmap

1. **Phase 1 — Log-Polar Ring Buffer & Unwrapper:** Implement `exp_map.rs` with Nyquist sizing, sliding `FractalSample` window, Catmull-Rom unwrap, and unit tests comparing against direct renders.
2. **Phase 2 — Motion Blur, Roll, Grading & Hybrid Segmenter:** Add radial/angular shutter-angle integration in linear RGB, Oklch grading, monotonic-segment detection, and `ffmpeg` streaming CLI (`xaos-rs render-cinema`).
3. **Phase 3 — Read-Only Timeline & Scrubbing:** Add `timeline_drawer.rs` populated from `NoopScriptHost` dry-run tracks with live `BoaScriptRuntime::seek(t)` playhead scrubbing.
4. **Phase 4 — Bidirectional `.js` Patching:** Add `tour_sync.rs` so dropping/dragging keyframes and changing easings live-edits the `.js` script buffer cleanly without destroying user comments or custom code.

---

## 6. Testing & Verification

- **Nyquist sharpness parity:** Compare a 4K frame unwrapped from `exp_map.rs` against a direct 4K `Ssaa2x2` render at `span = 1e-40` (PSNR / SSIM threshold check including outer corners).
- **Speedup & memory bound:** Benchmark a `1e-100` 1,800-frame video render confirming bounded sliding-window RAM and major wall-clock speedup over frame-by-frame rendering.
- **Timeline round-trip:** Edit a `.js` tour via `tour_sync.rs`, re-parse via `NoopScriptHost`, and confirm comments are preserved while durations/keyframes match exactly.
- **Segment seam check:** Verify zero visual discontinuity when transitioning between a standard pan segment and an exponential-map zoom segment.
