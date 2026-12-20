# xaos-rs

A Rust port of [XaoS](https://github.com/xaos-project/XaoS)'s dynamic-programming real-time fractal zooming engine with a minimal `minifb` Mandelbrot GUI and an arbitrary-precision perturbation-theory deep-zoom engine.

`minifb` is the sole external dependency; arbitrary-precision fixed-point arithmetic, the persistent work-stealing thread pool, and the background reference-orbit worker are built purely with Rust `std`.

## Features

- **Real-time DP pixel reuse (XaoS algorithm)**: Structure-of-Arrays (`AxisPlan`) layout with compact 8-byte DP nodes (`±2 px` reuse tolerance), coalesced horizontal copy spans, row/column symmetry mirroring, adaptive solid guessing with smooth-fraction averaging, and deadline-aware gap filling within a 24 ms interactive frame budget.
- **Deep zoom down to span `1e-250` (~`2.5e250x` magnification)**:
  - Pure-Rust arbitrary-precision signed fixed-point math (`BigFixed`, up to 20 fractional 64-bit limbs / 1,280 fractional bits, auto-scaling with ≥128 guard bits).
  - Automatic switch from 4-wide `f64` SIMD evaluation to perturbation theory below pixel step `1e-13`, and automatic rescaling (`u = dz / scale`) below span `1e-130`.
  - Zhuoran rebasing, Bilinear Approximation (BLA) binary-tree multi-step skipping, deepest-pixel exhaustion tracking, and a background `OrbitWorker` that computes and incrementally extends reference orbits without stalling the UI.
- **Fast full-screen & zoom-out paths**:
  - Parallel queue-based boundary tracing (`btrace`) for initial and reset frames.
  - Zoom-out keyframe snapshot cache (up to 8 keyframes) and border-first zoom-out ordering.
  - Zero-copy identity fast path when stationary, plus time-sliced in-place interior refinement when adaptive `max_iterations` increases (1,000 base up to 50,000 cap).
- **Continuous smooth coloring & palettes**:
  - Stores continuous escape-time `FractalSample` values (`iter` + normalized `smooth_frac`), so toggling smooth coloring, switching presets (`XaoS`, `Ocean Fire`, `Electric Ice`), and live palette cycling happen instantaneously without recomputing the fractal.
- **Coordinate jump, auto-zoom, and export**:
  - Dump high-precision center coordinates (`D`), open a non-blocking interactive goto/zoom prompt (`G`), or launch directly into a target from the CLI.

## Quick Start

Requires a Rust toolchain supporting Edition 2021. Build and run in `--release` mode (`Cargo.toml` enables `opt-level = 3`, `lto = "thin"`, and `codegen-units = 1`):

```bash
cargo run --release
```

Pass CLI flags after `--`:

```bash
# Start at the default view and smoothly zoom into a target
cargo run --release -- --zoom-to -0.7436438870371587 0.13182590420531197 1e-12

# Jump straight to a target at a specific span
cargo run --release -- --goto -0.7436438870371587 0.13182590420531197 1e-12
```

## CLI Options

| Option | Description |
| --- | --- |
| `--zoom-to <X> <Y> [TARGET_SPAN]` | Start at default view and smoothly auto-zoom into `(X, Y)` (optionally stopping at `TARGET_SPAN`). |
| `--goto <X> <Y> [SPAN]` | Jump directly to `(X, Y)` at `SPAN` (default `2.5`). |
| `--x <X> --y <Y> [--span <SPAN>] [--zoom]` | Named target coordinates (jumps by default; add `--zoom` to animate). |
| `-h`, `--help` | Show usage help. |

## Interactive Controls

| Input | Action |
| --- | --- |
| `Left Mouse` (hold) | Zoom in toward cursor |
| `Right Mouse` (hold) | Zoom out from cursor |
| `Up` / `Down` | Adjust zoom speed (`1.25x` steps, `0.25x`–`16.0x`) |
| `+` / `-` (`=`/`-`, numpad `+/-`, `[`/`]`) | Scale iteration limit multiplier (`0.25x`–`8.0x`) |
| `S` | Toggle smooth (`sm`) vs. discrete (`di`) coloring |
| `C` | Toggle live palette cycling |
| `P` | Cycle palette preset (`XaoS`, `Ocean Fire`, `Electric Ice`) |
| `D` | Dump high-precision center coordinates and ready-to-paste `G` / CLI commands to stdout |
| `G` | Open terminal prompt for `<x> <y> [span]` (auto-zoom), `jump <x> <y> [span]` / `goto <x> <y> [span]` (instant jump), or labeled copy-pastes (`x = ..., y = ..., span = ...`) |
| `Space` | Cancel active auto-zoom |
| `R` | Reset viewport, speed, iteration multiplier, and palette phase |
| `Esc` | Quit |

### Window Title HUD

The window title displays live rendering status:

```text
xaos-rs [f64|PERT|<Palette>|sm|di(|AUTO)] | <frame ms> | <zoom>x | spd <mult>x | iter <N> | reuse <pct>% | g=<guess_range>
```

- `f64` / `PERT` — Active evaluator mode (4-wide `f64` SIMD vs. arbitrary-precision perturbation theory).
- `<Palette>` — Active preset (`XaoS`, `Ocean Fire`, or `Electric Ice`).
- `sm` / `di` — Smooth vs. discrete coloring, with `|AUTO` shown during auto-zoom.
- `<frame ms>` — Last rendered frame time in milliseconds.
- `<zoom>x` — Magnification relative to the default span (`2.5`).
- `spd <mult>x` — Interactive zoom speed multiplier.
- `iter <N>` — Active `max_iterations` limit.
- `reuse <pct>%` — Percentage of rows and columns reused from the previous frame.
- `g=<guess_range>` — Effective solid-guessing range.

## Architecture

| Path | Responsibility |
| --- | --- |
| `src/main.rs` | `minifb` GUI loop, CLI parsing, interactive controls, and title bar HUD. |
| `src/lib.rs` | Library crate root (`xaos_rs`). |
| `src/viewport.rs` | `Viewport`, `ComplexRect`, `ZoomKinematics`, and `parse_zoom_target` coordinate parser. |
| `src/bigfixed.rs` | Pure-Rust arbitrary-precision signed fixed-point arithmetic (`BigFixed`) and decimal conversion. |
| `src/palette.rs` | Continuous `FractalSample` and `TrueColorPalette` presets with Lemire fastmod indexing. |
| `src/btrace.rs` | Parallel queue-based boundary-tracing renderer for initial and reset frames. |
| `src/mandelbrot/` | Unified `PixelEvaluator` over standard `f64` and deep-zoom perturbation theory. |
| `src/mandelbrot/standard.rs` | 4-wide lockstep `f64` evaluator with loop unrolling, periodicity checking, and cardioid/period-2 bulb rejection. |
| `src/mandelbrot/orbit.rs` | `ReferenceOrbit` computation/extension using 3-squaring `BigFixed` steps and `evaluate_bigfixed`. |
| `src/mandelbrot/bla.rs` | `BlaTable` binary tree for multi-step Bilinear Approximation iteration skipping. |
| `src/mandelbrot/perturbation.rs` | `PerturbationEvaluator` with Zhuoran rebasing, automatic rescaling, BLA skipping, and `ExhaustionTracker`. |
| `src/zoom/` | `ZoomEngine` coordinating DP reuse, parallelism, keyframes, and perturbation orbits. |
| `src/zoom/dp.rs` | Structure-of-Arrays `AxisPlan`, compact 8-byte DP nodes, and symmetry slot pairing. |
| `src/zoom/scheduler.rs` | Binary-subdivision interleaved multithreaded scheduler with frame deadlines. |
| `src/zoom/rows.rs` | Row evaluation with O(1) clean-neighbor lookups, solid guessing, and 4-wide batching. |
| `src/zoom/cols.rs` | Striped column sweeping with solid guessing and vertical 4-lane batching. |
| `src/zoom/transfer.rs` | Coalesced horizontal copy spans, row/column symmetry mirroring, and gap filling. |
| `src/zoom/refine.rs` | Time-sliced in-place interior refinement after `max_iterations` increases. |
| `src/zoom/keyframe.rs` | Zoom-out keyframe snapshot cache (up to 8 frames). |
| `src/zoom/orbit_worker.rs` | Background `std::thread` worker for computing and extending reference orbits. |
| `src/zoom/worker_pool.rs` | Persistent work-stealing `std::thread` pool reused across frame passes. |

## Testing

Run the unit and regression test suite with Cargo:

```bash
cargo test

# Faster for deep-zoom perturbation tests:
cargo test --release
```

## Acknowledgments

Built on the dynamic-programming zooming algorithm, boundary tracing, zoom kinematics, and default palette from [XaoS](https://github.com/xaos-project/XaoS).

## License

This project is licensed under the GNU General Public License, version 2 or (at your option) any later version (`GPL-2.0-or-later`). See [LICENSE](LICENSE) for the full text.
