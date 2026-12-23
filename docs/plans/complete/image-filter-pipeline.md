# Image filter pipeline

- **Status:** Completed
- **XaoS references:** `src/engine/filter.cpp`, `anti.cpp`, `blur.cpp`, `edge.cpp`, `edge2.cpp`, `emboss.cpp`, `3d.cpp`, `stereogram.cpp`, `star.cpp`, `rotate.cpp`, `interlace.cpp`, `itersmall.cpp`, `palettef.cpp`
- **Dependencies:** [Desktop studio and localization](desktop-gui-and-i18n.md) (UI expansion), [Formula engine and fractal library](formula-engine-and-fractal-library.md), [Coloring modes and palettes](coloring-modes-and-palette-system.md)
- **Target modules:** `src/filters/`, `src/gui/inspector/effects_stack.rs`
- **Cargo features:** default (pure `std`), optional `simd` (`wide` or `pulp`)

## Scope and XaoS legacy baseline

XaoS routes rendering through a composable linked list of filters with bidirectional pointer transforms (`convertup` / `convertdown`). Remaining filters to bring over:

- **Geometry & Sampling:**
  - **Rotation** (`rotate.cpp`): Continuous rotation, mouse-drag rotation, arbitrary angle, and fast image-space rotation on an overscanned canvas.
  - **Antialiasing** (`anti.cpp`): Supersampling (2×2 / 4×4) to eliminate subpixel aliasing.
  - **Dynamic Resolution** (`fastmode`): Coarse-to-fine scaling during rapid motion (superseding CRT-era `interlace.cpp` and controllable from `.xaos.json` / JS scripts).
- **Visual Effects:**
  - **Edge Detection** (`edge.cpp`, `edge2.cpp`): Both XaoS discrete boundary modes.
  - **Emboss** (`emboss.cpp`): Directional relief shading.
  - **Pseudo-3D** (`3d.cpp`): Heightmap column projection with surface shading.
  - **Random-Dot Stereogram** (`stereogram.cpp`): Magic-Eye SIRDS depth rendering.
  - **Starfield** (`star.cpp`): Textured exterior starfield effect.
  - **Motion Blur** (`blur.cpp`): Temporal trail blending across frames.

### Intentionally retired legacy filters

The following XaoS filters existed solely for 8-bit/16-bit/24-bit indexed displays and are **not** ported:
`itersmall.cpp` (`smalliter_filter`), `palettef.cpp` (`palette_filter`), `truecolor_filter`, `fixedcolor_filter`, and `bitmap_filter`. `xaos-rs` natively operates on `FractalSample` + 32-bit truecolor.

### Legacy limitations in XaoS

- Every filter is re-compiled 4× via C `#include` templates (`c256.h`, `hicolor.h`, `true24.h`, `truecolor.h`).
- Effects like Emboss, Edge, and 3D inspect quantized RGB brightness instead of exact iteration/potential values, introducing banding and palette coupling.
- `rotate.cpp` uses nearest-neighbor DDA resampling, producing jagged edges.
- `anti.cpp` blindly supersamples the entire image even inside flat solid regions.
- `blur.cpp` blends in sRGB via a coarse 64×256 lookup table, darkening gradients.

## Modernized design and improvements

Split filters cleanly into **two typed stages** separated by `resolve_pixels`, eliminating lossy RGB round-trips:

```mermaid
flowchart LR
    Zoom["ZoomEngine (FractalSample + optional SampleAux)"] --> S1["Sample-space filters"]
    S1 --> Edge["Edge / Sobel-Scharr"]
    S1 --> Emb["Emboss (smooth potential)"]
    S1 --> ThreeD["Pseudo-3D (Lambert/Phong)"]
    S1 --> Sirds["SIRDS Stereogram"]
    S1 --> Star["Starfield"]
    Edge --> Color["resolve_pixels (palette -> RgbaBuffer)"]
    Emb --> Color
    ThreeD --> Color
    Sirds --> Color
    Star --> Color
    Color --> I1["Image-space filters"]
    I1 --> AA["Adaptive edge-only / SSAA"]
    I1 --> Blur["Motion Blur (linear-RGB EMA)"]
    I1 --> Rot["Fast Rotation (bilinear/bicubic SIMD)"]
    AA --> Out["Final Framebuffer"]
    Blur --> Out
    Rot --> Out
```

- **Sample-space filters** operate directly on continuous `f32` height/potential values (`iter + smooth_frac` or `dist_est`):
  - **Emboss**: Computes smooth surface normals from continuous potential differences instead of discrete palette steps.
  - **Edge Detection**: Supports XaoS's two discrete modes *plus* a modern smooth Sobel/Scharr gradient magnitude mode.
  - **Pseudo-3D**: Projects smooth heightfields with configurable elevation angle, height scale, and Lambert/Phong directional lighting (plus optional z-buffer/stereo mode).
  - **SIRDS Stereogram**: Deterministic row-wise constraint solver with configurable eye separation and depth scale over high-res smooth depth.
  - **Starfield**: Hash-based deterministic star placement independent of thread scheduling.
- **Image-space filters** operate on packed `0x00RRGGBB` / linear-RGB buffers:
  - **Fast Rotation**: Overscanned square canvas (`ceil(hypot(w, h))`) rotated with bilinear/bicubic SIMD sampling (no nearest-neighbor aliasing) plus exact analytic rotation mode when settled. **Buffer lifecycle:** Maintain a dedicated overscan allocation or crop mode so toggling rotation does not trigger `ZoomEngine::resize` and wipe zoom history/keyframes.
  - **Adaptive Antialiasing (settled frames only)**: Supersamples only pixels where local iteration/color contrast exceeds a threshold (3–5× faster than XaoS's full 2×2 pass), alongside full 2×2 / 4×4 SSAA for final offline renders. Interactive motion skips AA automatically and applies it once the viewport settles.
  - **Motion Blur**: Temporal exponential moving average in **linear RGB** (no sRGB darkening), reset cleanly on jump/resize/formula change.
  - **Dynamic Resolution**: Renders at 1/2× or 1/4× resolution only when EMA frame time exceeds budget during active motion, smoothly converging to 1× when stationary.
- **Filter Ordering & Mutual Exclusion:** Fixed canonical stage order (`Edge`/`Emboss` → heightfield projection → `resolve_pixels` → `AA` → `Motion Blur` → `Rotation`). Incompatible full-frame projections (`Pseudo-3D` vs. `SIRDS Stereogram`) are explicitly mutually exclusive in `FilterConfig` and the Filters UI.
- **Bidirectional pointer mapping**: Every filter implements `screen_to_fractal(x, y)` and `fractal_to_screen(x, y)` so mouse-directed zooming and dragging remain exact even under active rotation or 3D projection.
- All filters execute in horizontal row bands on the existing `WorkerPool`.

## Recommended Rust crates and alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| Filter kernels | **Pure `std`** on `WorkerPool` | default | All 9 filters are compact cache-local row loops (50–200 LOC each) operating directly on `FractalSample` and `u32` buffers with zero copy overhead. |
| Explicit SIMD | Optional **`wide`** | `simd` | Useful for bilinear/bicubic rotation and linear-RGB motion blur blending across 4K+ buffers. |

## Proposed Rust architecture and APIs

- `src/filters/mod.rs` — `FilterId`, `FilterConfig`, `SampleFilter` trait, `ImageFilter` trait, `FilterPipeline` (ordered composition + `screen_to_fractal` / `fractal_to_screen`).
- `src/filters/edge.rs` — Discrete XaoS Edge 1 & Edge 2 + Sobel/Scharr gradient mode.
- `src/filters/emboss.rs` — Smooth-potential directional bump/emboss lighting.
- `src/filters/threed.rs` — Pseudo-3D heightmap column renderer with Lambert/Phong shading.
- `src/filters/stereogram.rs` — Random-dot stereogram (SIRDS) depth mapper.
- `src/filters/starfield.rs` — Deterministic spatial-hash starfield generator.
- `src/filters/rotate.rs` — Fast overscanned bilinear/bicubic rotation + exact-angle viewport mode.
- `src/filters/antialias.rs` — Full 2×2 / 4×4 SSAA and adaptive edge-only supersampling.
- `src/filters/motion_blur.rs` — Linear-RGB temporal EMA accumulator.
- `src/filters/dynamic_res.rs` — Coarse-to-fine interactive scaler replacing `interlace.cpp`.

Integration points:
- `ZoomEngine` remains the pure sample producer; `FilterPipeline` wraps `render_frame` so desktop GUI ([desktop studio plan](desktop-gui-and-i18n.md)), headless export ([export plan](offline-rendering-and-export.md)), and WASM ([browser plan](../browser-platform.md)) share identical filter behavior.
- Note: When `rotate` uses exact analytic mode, `PixelEvaluator` rotates `(dx, dy)` before plane transformation; when using fast interactive mode, `ZoomEngine` renders an overscanned square frame and `rotate.rs` resamples smoothly at 60 FPS.

### UI integration

- Registers filter toggle, stack reset, rotation/angle, AA, and dynamic-resolution commands in the [desktop studio plan](desktop-gui-and-i18n.md)'s `CommandRegistry`.
- Plugs `src/gui/inspector/effects_stack.rs` into the desktop studio plan's **`Effects & Quality` Inspector tab** via `InspectorRegistry`: a Blender/Photoshop-style modifier **Effects Stack** with drag-to-reorder cards, eye-icon visibility toggles, inline sliders (Emboss light angle, Pseudo-3D elevation/height, SIRDS eye separation, Motion Blur decay, AA threshold), plus rotation and dynamic-res controls.

## Implementation phases

1. Define `SampleFilter`, `ImageFilter`, `FilterPipeline`, and coordinate-mapping helpers (`screen_to_fractal` / `fractal_to_screen`).
2. Implement Rotation (both fast overscanned bilinear/bicubic and exact analytic angle) + Dynamic Resolution.
3. Implement sample-space visual effects: Edge (1, 2, Sobel), Emboss, Starfield, Pseudo-3D, and SIRDS Stereogram.
4. Implement image-space Motion Blur (linear-RGB EMA) and Antialiasing (adaptive edge-only + 2×2 / 4×4 SSAA).
5. Wire `FilterPipeline` into `ZoomEngine` host loop with `WorkerPool` parallel band execution and register `effects_stack.rs` in the desktop studio plan's `Effects & Quality` tab.

## Testing and verification

- **Coordinate round-trip**: Property-test (`proptest`) `fractal_to_screen(screen_to_fractal(p)) ≈ p` for rotation angles `0..360°`, overscan sizes, and stacked filter chains.
- **Filter determinism**: Verify Starfield and SIRDS produce byte-identical outputs across thread counts `1`, `4`, and `8`.
- **Linear-RGB motion blur**: Assert stationary frames converge cleanly to the exact target image without darkening/banding.
- **Adaptive AA accuracy**: Verify edge-only AA evaluates <30% of pixels on typical Mandelbrot frames while matching full 2×2 SSAA visually on high-contrast boundaries.
- **Performance**: Benchmark each filter at 1920×1080 with `criterion` (target: <3 ms per filter on multi-core desktop).
