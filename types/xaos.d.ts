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

// The JavaScript API of xaos-rs scripts and tutorials.
//
// The bundled tutorials in crates/xaos-headless/assets/tutorials are examples of its use.

/// <reference path="./scene.d.ts" />

declare global {
  // ---- Controlling the fractal --------------------------------------------------------

  const xaos: Xaos;
  const overlay: Overlay;

  /**
   * Only calls that take time return a promise and need `await`. Everything else takes
   * effect at once and throws if a value is wrong.
   *
   * The setters take the part of a scene with the same name. Settings that are left out keep
   * their value.
   */
  interface Xaos {
    /**
     * Applies all the given settings together, as one step to undo. A mistake throws an error
     * and changes nothing.
     */
    setScene(scene: Scene): void;
    /** Returns every setting, in a form that `setScene` accepts. */
    getScene(): Required<Omit<Scene, "meta">>;
    /**
     * Restores the settings of a new GUI session. Keeps navigation preferences, captions
     * and lines.
     */
    reset(): void;

    /**
     * Switches to a formula the way the GUI does, with its own view, mode, rotation and
     * bailout. To change the formula and nothing else, use `setScene({ formula })`.
     */
    selectFormula(formula: Formula): void;
    /** Switches to the Julia set of this seed, or with `null` back to the ordinary fractal. */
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

    /**
     * Shows a small Julia set for this seed over the fractal. `null` hides it. Throws while
     * the main picture is a Julia set.
     */
    setJuliaPreview(seed: Complex | null): void;

    morphView(view: View, options?: MorphOptions): Promise<void>;
    /** Moves the seed of the Julia set, or of the preview if it is showing. Throws without one. */
    morphJulia(seed: Complex, options?: MorphOptions): Promise<void>;
    /**
     * Turns to this angle in degrees. It turns by the whole difference: from 0, 720 makes two
     * turns, and from 170, -170 turns back through 0.
     */
    morphRotation(angle: number, options?: MorphOptions): Promise<void>;

    /** Zooms until `stopZoom`, after a short speed-up. Call again to change its course. */
    startZoom(options?: {
      /** The point that stays in place. Defaults to the center of the view. */
      toward?: Complex;
      direction?: "in" | "out";
      /** 1 is about 1.6x magnification per second. */
      speed?: number;
    }): void;
    /** Lets the zoom coast to a stop, unless the script ends first. */
    stopZoom(): void;

    /** Waits until the picture is finished. */
    waitComplete(): Promise<void>;
  }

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

  interface Overlay {
    /**
     * Shows a caption, waits long enough to read it, then removes it.
     * Use `setCaption` to do something else while it shows.
     */
    showCaption(text: LocalizedText, options?: CaptionOptions): Promise<void>;
    /** Replaces the caption at the same position. `null` removes it. */
    setCaption(text: LocalizedText | null, options?: CaptionOptions): void;
    /** Seconds needed to read a text in the current language. */
    readingTime(text: LocalizedText, options?: { lettersPerSecond?: number }): number;

    addLine(line: Line): LineHandle;
    clearLines(): void;

    /** Removes all captions and lines. */
    clear(): void;
    /** Covers the fractal with black. Captions and lines stay visible. */
    hideFractal(): void;
    showFractal(): void;
    setGrid(enabled: boolean): void;
    /** Shows a short message like those of the GUI, for 3 seconds by default. */
    notify(message: LocalizedText, options?: { duration?: number }): void;
  }

  /**
   * Plain text is shown in the current language if the application has a translation of it.
   * Scripts can bring their own, such as `{ en: "Hello", es: "Hola" }`.
   */
  type LocalizedText = string | { en: string; [language: string]: string };

  interface CaptionOptions {
    position?: "top" | "center" | "bottom";
    align?: "left" | "center" | "right";
    /** Such as `"#ff8000"`. */
    color?: string;
    size?: number;
    alpha?: number;
    /** For `showCaption`: seconds to wait, instead of the time needed to read the text. */
    duration?: number;
  }

  /**
   * A complex number follows the fractal as it moves. `{ x, y }` is a place on the screen,
   * from 0 to 1. `space: "square"` keeps shapes in proportion by using the largest centered
   * square instead of the whole screen.
   */
  type Point = Complex | { x: number; y: number; space?: "screen" | "square" };

  interface Line {
    from: Point;
    to: Point;
    /** White by default. */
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

  /** Waits for a number of seconds of script time, which stops while playback is paused. */
  function sleep(seconds: number): Promise<void>;

  /**
   * Plays a bundled tutorial and waits for its end. The name is its folder and file, such as
   * `"an-introduction-to-fractals/julia-set"`.
   */
  function playTutorial(name: string): Promise<void>;
}

export {};
