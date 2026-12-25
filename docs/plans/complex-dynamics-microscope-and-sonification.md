# Complex dynamics microscope and sonification

- **Status:** Planned
- **XaoS references:** Extends XaoS's educational heritage (`orbit_trace`, interactive tutorials)
- **Dependencies:** [Formula engine and fractal library](complete/formula-engine-and-fractal-library.md) (`orbit_trace.rs`, `JuliaPreviewRenderer`), [Navigation, autopilot and history](complete/navigation-autopilot-and-history.md) (`BigFixed`-anchored `OverlayScene`)
- **Target modules:** `crates/xaos-core/src/fractal/{nucleus,external_rays,sonify}.rs`, `crates/xaos-desktop/src/audio.rs`
- **Cargo features:** Pure `std` core in `xaos-core` (zero deps); strictly opt-in `audio` feature (`cpal` on desktop, WebAudio on WASM)

## Scope and motivation

Original XaoS stood out because its interactive tutorials taught the mathematics of fractals visually. Building on `xaos-rs`'s `BigFixed` arithmetic, `OrbitWorker`, `orbit_trace.rs`, and `BigFixed`-anchored `OverlayScene`, we can turn the explorer into a genuine **complex-dynamics microscope** that helps users *find*, *see*, and *hear* deep mathematical structure:

1. **One-click Periodic Nucleus & Misiurewicz Solver:** Snap accurately to deep period-$`p`$ minibrot centers at `1e-250` using Newton–Raphson in `BigFixed`.
2. **External Rays & Equipotential Contours:** Trace rational parameter rays ($\theta = p/q$) onto Misiurewicz points and bulb roots right on the `BigFixed` overlay layer.
3. **Real-Time Orbit Sonification:** Turn the cursor's live orbit into stereo sound — audibly turning the Feigenbaum period-doubling cascade into pitch divisions and broadband chaos.

## Architecture and data flow

```mermaid
flowchart LR
    Cursor["Canvas Click / Hover / Zoom Box"] --> Trace["orbit_trace.rs (live z_n sequence)"]
    Cursor --> BoxP["Box-Period Detector (nucleus.rs)"]
    BoxP -->|"estimated period p"| OW["OrbitWorker (BigFixed Newton-Raphson)"]
    OW -->|"exact c*, period p, size est"| UI["Snap / Glide-to-Nucleus + Info Chip"]
    UI --> Rays["External Ray Tracer (external_rays.rs)"]
    Rays -->|"BigFixed polylines"| Ov["OverlayScene (GPU egui + CPU export)"]
    Trace --> Synth["Pure-std PCM Synth (sonify.rs)"]
    Synth -->|"lock-free ring"| Aud["Optional audio feature (cpal / WebAudio)"]
```

## Feature details

### Box-period detector and `BigFixed` nucleus / Misiurewicz solver (`nucleus.rs`)

- **Box-period detection:** Evaluates the orbit of the 4 corners of a user's zoom box (or small click neighborhood) and counts winding/sign crossings around $0$ to detect the lowest period $p$ enclosed inside the box without guessing.
- **Periodic nucleus solver (Mandelbrot & Multibrots $z^d + c$):** Runs asynchronously on `OrbitWorker` in `BigFixed` solving $F_p(c) = f_c^{\circ p}(0) = 0$ via Newton–Raphson:

```math
c_{k+1} = c_k - \frac{F_p(c_k)}{F_p'(c_k)}
```

  automatically sizing `BigFixed` limb precision to the target zoom depth (up to `1e-250`). Also reports the minibrot's estimated size and orientation from the multiplier derivative.
- **Misiurewicz solver (optional mode):** Solves pre-periodic tip equations $f_c^{\circ(k+p)}(0) = f_c^{\circ k}(0)$ to snap to exact spiral centers and antenna tips.
- **UX:** Right-click / command **"Snap to Minibrot Nucleus"** displays period $p$, exact `BigFixed` coordinates, and offers a one-click smooth glide into the minibrot.

### External parameter rays and equipotential contours (`external_rays.rs`)

- Traces rational external rays $\theta = p / q$ (with repeating binary angle notation, e.g., $`1/3 = 0.\overline{01}_2`$, $`1/7 = 0.\overline{001}_2`$) inward from large radius $R_{\text{start}}$ toward their landing point using the Böttcher coordinate $\Phi_c(z)$ and Newton refinement.
- Emits equipotential contour polylines and ray curves as `OverlayPoint::Complex` primitives backed by `BigFixed` — so overlays stay razor-sharp during zooming and export cleanly through [export/overlay.rs](../../crates/xaos-desktop/src/export/overlay.rs).
- Educational presets: highlight the period-2 bulb cusp ($1/2$), period-3 bulb root ($1/3, 2/3$), tip ($1/2$ landing at $c = -2$), and classic Misiurewicz points ($c = i$).

### Pure-`std` orbit sonification engine (`sonify.rs` + opt-in `cpal` / WebAudio)

- **Zero-dependency DSP core (`xaos-core/src/fractal/sonify.rs`):** Converts post-transient `OrbitTrace` points $`\{z_n\}`$ into finite, stereo PCM frames with DC blocking, soft limiting, and slew-limited cursor crossfading (preventing clicks as the mouse moves).
- **Musical mapping:**
  - *Main cardioid (period 1):* pure steady fundamental tone.
  - *Period-doubling cascade along the real axis (periods $`2, 4, 8, 16\ldots`$):* audibly splits into octaves/subharmonics matching the Feigenbaum bifurcation sequence before dissolving into chaotic texture past $c_\infty \approx -1.401155$.
  - *Period-3 island & hyperbolic bulbs:* crisp polyrhythmic chords whose pitch tracks orbit radius and stereo pan tracks $`\mathrm{Re}(z_n)`$.
  - *Exterior escaping points:* short damped harmonic pluck whose pitch and decay reflect escape iteration and final angle $\arg(z_n)$.
- **Optional audio backend (`crates/xaos-desktop/src/audio.rs`):** Compiles only behind `--features audio` (`cpal` on desktop; WebAudio `AudioWorklet` on WASM), fed by a lock-free ring buffer from the UI thread.

## Proposed modules and UI integration

- `crates/xaos-core/src/fractal/nucleus.rs` — Box-period detector, `BigFixed` periodic nucleus solver, Misiurewicz solver, and minibrot size/rotation estimator.
- `crates/xaos-core/src/fractal/external_rays.rs` — Rational binary-angle external ray tracer and equipotential contour generator emitting `OverlayScene` primitives.
- `crates/xaos-core/src/fractal/sonify.rs` — Pure-`std` lock-free PCM orbit synthesizer.
- `crates/xaos-desktop/src/audio.rs` (`#[cfg(feature = "audio")]`) — Thin `cpal` output stream bridge.
- **UI integration:** Expands the Orbit Inspector & View/Fractal overlays with a **Find Nucleus** tool button, rational external-ray presets panel, and **Orbit Audio** mute/volume toggle.

## Phased implementation roadmap

1. **Phase 1 — Box-Period & Nucleus Solver:** Implement `nucleus.rs` on `OrbitWorker` with one-click **"Snap to Minibrot Nucleus"** and period/size HUD readout.
2. **Phase 2 — External Rays & Equipotentials:** Implement `external_rays.rs` emitting `BigFixed`-anchored `OverlayPoint::Complex` polylines plus educational preset angles.
3. **Phase 3 — Pure-`std` Orbit Synth & Desktop Audio:** Implement `sonify.rs` PCM generator and opt-in `cpal` backend wired to live cursor hover in Orbit Inspector.
4. **Phase 4 — Misiurewicz Solver & Interactive Tutorial Integration:** Add pre-periodic solver mode and expose `xaos.findNucleus` / `overlay.addExternalRay` hooks for interactive JS tutorials.

## Testing and verification

- **Nucleus accuracy:** Verify convergence to known exact nuclei (period 1: $c = 0$, period 2: $c = -1$, period 3: $c \approx -0.122561 + 0.744862i$, plus a deep `1e-180` minibrot whose orbit satisfies $\lvert f_c^{\circ p}(0) \rvert < 10^{-180}$).
- **External ray landing tests:** Assert angle $1/2$ lands near $c = -2$, $1/3$ & $2/3$ land near the period-3 bulb root $c = -0.125 + 0.6495i$, and $1/6$ lands near $c = i$.
- **Sonification safety:** Verify `sonify.rs` produces finite, bounded (`[-1.0, 1.0]`) PCM samples for cardioid, period-2/4/8, chaotic, exterior-escape, and empty orbits with zero allocations per audio callback.
- **Feature isolation:** Confirm default builds without `--features audio` pull zero `cpal` dependencies and `xaos-core` remains pure `std`.
