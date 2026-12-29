// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// This program is free software; you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation; either version 2 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

// The scene dictionary of saved positions, exported PNGs, `xaos.setScene` and `xaos.getScene`.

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

  /**
   * A built-in formula, or one in the language of the original XaoS such as `z^2+c`.
   */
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
    /**
     * By default, `"exact"` for a fixed angle and `"bilinear"` for continuous rotation. The
     * GUI plays `morphRotation` with `"bilinear"` instead of `"exact"` to keep it smooth.
     */
    quality?: "exact" | "bicubic" | "bilinear";
  }

  interface Calculation {
    /**
     * `null` lets the limit grow with depth. A number can be up to 2,000,000 and isn't bound
     * by `automaticIterations`.
     */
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
    /** How colors blend, for every kind of palette. */
    interpolation?: ColorInterpolation;
    /** How far the palette is shifted, in palette entries. */
    phase?: number;
    /** Palette entries per second. 0 stops cycling and negative values reverse it. */
    cycleSpeed?: number;
    /** Uses at most 256 colors without blending, like the original's `palette` filter. */
    limitColors?: boolean;
  }

  type ColorInterpolation = "srgb" | "linear-srgb" | "oklch";

  interface Gradient {
    name?: string;
    /** Color of points inside the fractal, such as `"#000000"`. */
    inside?: string;
    /** `position` runs from 0 to 1. */
    stops: { position: number; color: string }[];
    /** Number of colors to calculate, 256 by default. */
    size?: number;
  }

  /**
   * Filters that aren't mentioned stay as they are. `relief` and `stereogram` replace each
   * other, so at most one of them can be turned on.
   *
   * `true` turns a filter on with its current settings, `false` turns it off, and settings
   * turn it on.
   */
  interface Filters {
    edge?: boolean | { mode?: "xaos1" | "xaos2" | "sobel"; strength?: number };
    emboss?: boolean | { angle?: number; strength?: number };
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
}

export {};
