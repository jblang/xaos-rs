// SPDX-License-Identifier: GPL-2.0-or-later
// DRAFT of the cleaned-up script API, for review. The application doesn't implement it yet.
// See docs/plans/javascript-scene-format.md. The current API is in ../xaos.d.ts.

declare global {
  // ---- Values -------------------------------------------------------------------------

  /** Use a string for more digits than a JavaScript number holds, as deep zooms need. */
  type Coordinate = string | number;

  /** A complex number: a Julia seed, an offset or a point on the fractal. */
  interface Complex {
    re: Coordinate;
    im: Coordinate;
  }

  // ---- The scene ----------------------------------------------------------------------

  /**
   * Everything that affects the image. A saved position is this dictionary as JSON.
   *
   * Each key except `version`, `meta` and `formula` has a setter of the same name that takes
   * the same value: `julia` and `setJulia`, for example.
   *
   * Keys that are left out keep their current value, at every level. Unknown keys, unknown
   * names and invalid values throw an error that gives the path, and then nothing changes.
   */
  interface Scene {
    /** Format of this dictionary. Saved files include it, and scripts can leave it out. */
    version?: 1;
    meta?: { title?: string; author?: string; description?: string };
    /** Changing only the formula keeps the view and all other settings. */
    formula?: Formula;
    /** The seed of a Julia set, or `null` for the ordinary fractal. */
    julia?: Complex | null;
    plane?: Plane;
    /** Added to `z` before the first iteration. XaoS calls this perturbation. */
    z0Offset?: Complex;
    view?: View;
    rotation?: Rotation;
    calculation?: Calculation;
    coloring?: Coloring;
    palette?: Palette;
    filters?: Filters;
  }

  /** A built-in formula, or one in the language of the original XaoS such as `z^2+c`. */
  type Formula = BuiltInFormula | UserFormula;

  type BuiltInFormula =
    | "mandel" | "mandel3" | "mandel4" | "mandel5" | "mandel6" | "mandel9" | "burningship"
    | "newton" | "newton4" | "barnsley" | "barnsley2" | "barnsley3" | "symbarn" | "octo"
    | "phoenix" | "magnet" | "magnet2" | "trice" | "catseye" | "mbar" | "mlambda" | "manowar"
    | "spider" | "beryl" | "sier" | "goldsier" | "carpet" | "carpet4" | "koch" | "hornflake"
    | "circle7" | "clock";

  interface UserFormula {
    expression: string;
    /** The start of each orbit, `"0"` by default. If empty, `z` starts at `c`. */
    initial?: string;
  }

  type Plane =
    | "mu" | "inv-mu" | "inv-mu-plus-quarter" | "lambda" | "inv-lambda"
    | "inv-lambda-minus-one" | "inv-mu-minus-feigenbaum";

  interface View {
    /** Real part of the center. */
    x?: Coordinate;
    /** Imaginary part of the center. */
    y?: Coordinate;
    /** Width on the complex plane. Smaller is deeper. */
    span?: number;
    /** Height on the complex plane. Equals `span` if only `span` is given. */
    spanY?: number;
  }

  interface Rotation {
    /** Degrees. */
    angle?: number;
    /** Degrees per second of continuous rotation. 0 stops it. */
    speed?: number;
    quality?: "exact" | "bicubic" | "bilinear";
  }

  interface Calculation {
    /** `null` lets the limit grow with depth. */
    maxIterations?: number | null;
    /** Scales the automatic limit, from 0.25 to 8. */
    iterationMultiplier?: number;
    /** Bounds of the automatic limit. */
    automaticIterations?: { min?: number; max?: number };
    /** The orbit escapes when |z|² exceeds this. */
    bailoutSquared?: number;
    periodicity?: boolean;
    /** Largest block to fill by guessing. 0 turns guessing off. */
    solidGuess?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | "adaptive";
    forcePerturbation?: boolean;
  }

  interface Coloring {
    outside?: OutsideColoring;
    inside?: InsideColoring;
    /** Used when `outside` is `"truecolor"`. */
    outsideTrueColor?: TrueColorMode;
    /** Used when `inside` is `"truecolor"`. */
    insideTrueColor?: TrueColorMode;
    /** Darkens the boundary using the estimated distance to it. */
    distanceShading?: boolean;
  }

  type OutsideColoring =
    | "iter" | "iter+real" | "iter+imag" | "iter+real/imag" | "iter+real+imag+real/imag"
    | "binary" | "biomorphs" | "potential" | "decomposition" | "smooth" | "smoothlog"
    | "truecolor" | "distance";

  type InsideColoring =
    | "zero" | "zmag" | "decomposition" | "real/imag" | "absdiff" | "cosmag" | "magcosre2"
    | "sinre2im2" | "atanprod" | "squares" | "truecolor";

  /** In the order of XaoS's numbers 0 to 13. */
  type TrueColorMode =
    | "black" | "product-sine-angle" | "sines" | "hsv" | "hsv2" | "cos-abs" | "squares"
    | "magnitude-difference" | "products" | "square-difference" | "angles" | "disabled"
    | "red" | "blue";

  /** `preset`, `random` and `gradient` replace each other. Give at most one. */
  interface Palette {
    preset?: "xaos" | "ocean-fire" | "electric-ice";
    /** A palette generated from a seed. The same seed always gives the same palette. */
    random?: {
      algorithm: "xaos-0" | "xaos-1" | "xaos-2" | "oklch-harmonic";
      seed: number;
    };
    gradient?: Gradient;
    interpolation?: ColorInterpolation;
    /** How far the palette is shifted, in palette entries. */
    phase?: number;
    /** Palette entries per second. 0 stops cycling and negative values reverse it. */
    cycleSpeed?: number;
    /** Reduces the palette to the 256 colors of the original's `palette` filter. */
    limitColors?: boolean;
  }

  type ColorInterpolation = "srgb" | "linear-srgb" | "oklch";

  interface Gradient {
    name?: string;
    /** Color of points inside the fractal, such as `"#000000"`. */
    inside?: string;
    /** `position` runs from 0 to 1. */
    stops: { position: number; color: string }[];
    size?: number;
    interpolation?: ColorInterpolation;
  }

  /**
   * `true` turns a filter on with its current settings, `false` turns it off, and settings
   * turn it on. Filters that aren't mentioned stay as they are.
   */
  interface Filters {
    edge?: boolean | { mode?: "xaos1" | "xaos2" | "sobel"; strength?: number };
    emboss?: boolean | { angle?: number; strength?: number };
    /** Turning on `relief` turns off `stereogram`, and the other way around. */
    relief?: boolean | {
      height?: number;
      elevation?: number;
      azimuth?: number;
      shininess?: number;
    };
    stereogram?: boolean | { eyeSeparation?: number; depth?: number; seed?: number };
    starfield?: boolean | { density?: number; seed?: number };
    antialias?: boolean | {
      mode?: "adaptive" | "2x2" | "4x4";
      contrastThreshold?: number;
    };
    motionBlur?: boolean | { decay?: number };
    dynamicResolution?: boolean | { maxDivisor?: number; targetFrameMs?: number };
  }

  // ---- Controlling the fractal --------------------------------------------------------

  /**
   * Only calls that take time return a promise and need `await`. Everything else takes
   * effect at once and throws if a value is wrong.
   */
  const xaos: {
    /** Applies all the given settings together, as one step to undo. */
    setScene(scene: Scene): void;
    /** Returns every setting, in a form that `setScene` accepts. */
    getScene(): Required<Scene>;
    /** Restores the settings of a new studio session. Keeps navigation preferences. */
    reset(): void;

    /**
     * Switches to a formula the way the studio does, with its own view, mode, rotation and
     * bailout. To change the formula and nothing else, use `setScene({ formula })`.
     */
    selectFormula(formula: Formula): void;
    setJulia(seed: Complex | null): void;
    setPlane(plane: Plane): void;
    setZ0Offset(offset: Complex): void;
    /** With `smooth`, reuses the previous picture, for a view that continues a movement. */
    setView(view: View, options?: { smooth?: boolean }): void;
    setRotation(rotation: Rotation): void;
    setCalculation(calculation: Calculation): void;
    setColoring(coloring: Coloring): void;
    setPalette(palette: Palette): void;
    setFilters(filters: Filters): void;

    /** Shows a small Julia set for this seed over the fractal. `null` hides it. */
    setJuliaPreview(seed: Complex | null): void;

    morphView(view: View, options?: MorphOptions): Promise<void>;
    /** Moves the seed of the Julia set, or of the preview if it is showing. */
    morphJulia(seed: Complex, options?: MorphOptions): Promise<void>;
    morphRotation(angle: number, options?: MorphOptions): Promise<void>;

    /** Zooms until `stopZoom`, after a short speed-up. Call again to change its course. */
    startZoom(options?: {
      /** The point that stays in place. Defaults to the center of the view. */
      toward?: Complex;
      direction?: "in" | "out";
      /** 1 is about 1.6x magnification per second. */
      speed?: number;
    }): void;
    /** Lets the zoom coast to a stop. */
    stopZoom(): void;

    /** Waits until the picture is finished. */
    waitComplete(): Promise<void>;
  };

  interface MorphOptions {
    /** Seconds. The default is 2 for views and Julia seeds, 1.5 for rotation, 1 for lines. */
    duration?: number;
    /** `"smooth"` by default. */
    easing?: Easing;
  }

  /**
   * Ramps are in seconds: the morph speeds up during `rampIn`, slows down during `rampOut`
   * and moves at constant speed between. They shrink to fit if they exceed the duration.
   */
  type Easing =
    | "linear" | "smooth" | "cubic" | "expo"
    | { rampIn?: number; rampOut?: number };

  // ---- Text and lines over the fractal ------------------------------------------------

  const overlay: {
    /**
     * Shows a caption, waits long enough to read it, then removes it.
     * Use `setCaption` to do something else while it shows.
     */
    showCaption(text: Text, options?: CaptionOptions): Promise<void>;
    /** Replaces the caption at the same position. `null` removes it. */
    setCaption(text: Text | null, options?: CaptionOptions): void;
    /** Seconds needed to read a text in the current language. */
    readingTime(text: Text, options?: { lettersPerSecond?: number }): number;

    addLine(line: Line): LineHandle;
    clearLines(): void;

    /** Removes all captions and lines. */
    clear(): void;
    /** Covers the fractal with black. Captions and lines stay visible. */
    hideFractal(): void;
    showFractal(): void;
    setGrid(enabled: boolean): void;
    notify(message: Text, options?: { duration?: number }): void;
  };

  /**
   * Plain text is shown in the current language if the application has a translation of it.
   * Scripts can bring their own, such as `{ en: "Hello", es: "Hola" }`.
   */
  type Text = string | { en: string; [language: string]: string };

  interface CaptionOptions {
    position?: "top" | "center" | "bottom";
    align?: "left" | "center" | "right";
    color?: string;
    size?: number;
    alpha?: number;
    /** For `showCaption`: seconds to wait, instead of the time needed to read the text. */
    duration?: number;
  }

  /**
   * A complex number follows the fractal as it moves. `{ x, y }` is a place on the screen,
   * from 0 to 1. `space: "square"` keeps shapes in proportion by using the largest centered
   * square instead of the whole screen, and `"pixels"` counts pixels.
   */
  type Point = Complex | { x: number; y: number; space?: "screen" | "square" | "pixels" };

  interface Line {
    from: Point;
    to: Point;
    color?: string;
    width?: number;
    alpha?: number;
  }

  interface LineHandle {
    /** Moves the line, fades it, or both. */
    morphTo(
      target: { from?: Point; to?: Point; alpha?: number },
      options?: MorphOptions
    ): Promise<void>;
    remove(): void;
  }

  // ---- Time ---------------------------------------------------------------------------

  /** Waits for a number of seconds of script time. Pausing and seeking affect it. */
  function sleep(seconds: number): Promise<void>;
}

export {};
