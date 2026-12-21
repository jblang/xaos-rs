// SPDX-License-Identifier: GPL-2.0-or-later
// TypeScript declaration file for xaos-rs JavaScript scripts and tutorials.

declare global {
  interface ViewTarget {
    /** Exact arbitrary-precision real coordinate (string preserves full BigFixed precision). */
    x: string | number;
    /** Exact arbitrary-precision imaginary coordinate. */
    y: string | number;
    /** Horizontal complex-plane span. */
    span: number;
    /** Optional vertical span override. */
    spanY?: number;
  }

  interface ViewState {
    x: string;
    y: string;
    spanX: number;
    spanY: number;
    angleDeg: number;
  }

  type EasingFunction = "linear" | "smoothInOut" | "cubicInOut" | "expoInOut";

  interface MorphOptions {
    /** Duration in virtual-clock seconds. */
    duration: number;
    /** Optional easing curve (defaults to `ease.smoothInOut`). */
    easing?: EasingFunction;
  }

  interface JuliaSeed {
    re: string | number;
    im: string | number;
  }

  interface ColoringOptions {
    out?: string;
    in?: string;
    outTrueColor?: number;
    inTrueColor?: number;
    deShading?: boolean;
  }

  interface PaletteOptions {
    preset?: number;
    algo?: "xaos-0" | "xaos-1" | "xaos-2" | "oklch-harmonic";
    seed?: number;
    phase?: number;
    cycleEnabled?: boolean;
    cycleSpeed?: number;
  }

  interface LineCoords {
    mode?: "screen" | "scaled" | "window" | "complex";
    x1: string | number;
    y1: string | number;
    x2: string | number;
    y2: string | number;
    color?: string;
    width?: number;
    alpha?: number;
  }

  interface LineHandle {
    readonly id: number;
    morphTo(target: Partial<LineCoords>, options: MorphOptions): Promise<void>;
    remove(): void;
  }

  interface SubtitleOptions {
    pos?: "top" | "center" | "bottom";
    align?: "left" | "center" | "right";
    color?: string;
    size?: number;
    alpha?: number;
  }

  type LocalizedText = string | Record<string, string>;

  const ease: {
    readonly linear: "linear";
    readonly smoothInOut: "smoothInOut";
    readonly cubicInOut: "cubicInOut";
    readonly expoInOut: "expoInOut";
  };

  const xaos: {
    setView(target: ViewTarget): Promise<void>;
    animateView(target: ViewTarget): Promise<void>;
    getView(): ViewState;
    morphView(target: ViewTarget, options: MorphOptions): Promise<void>;
    setFormula(id: string): Promise<void>;
    setUserFormula(expr: string): Promise<void>;
    setPlane(planeId: string): Promise<void>;
    setJuliaMode(enabled: boolean): Promise<void>;
    setFastJulia(enabled: boolean): Promise<void>;
    setParameterMode(): Promise<void>;
    setJuliaSeed(seed: JuliaSeed): Promise<void>;
    setJuliaPreviewSeed(seed: JuliaSeed): Promise<void>;
    morphJulia(seed: JuliaSeed, options: MorphOptions): Promise<void>;
    setZ0Offset(re: number, im: number): Promise<void>;
    setAngle(degrees: number): Promise<void>;
    morphAngle(degrees: number, options: MorphOptions): Promise<void>;
    setAutoRotate(enabled: boolean, speedDeg?: number): Promise<void>;
    setMaxIterations(iterations: number | null): Promise<void>;
    setBailout(radiusSq: number): Promise<void>;
    setPeriodicity(enabled: boolean): Promise<void>;
    setSolidGuessRange(range: number): Promise<void>;
    setZoomCenter(x: string | number, y: string | number): Promise<void>;
    setContinuousZoom(direction: -1 | 0 | 1): Promise<void>;
    setZoomSpeed(multiplier: number): Promise<void>;
    setColoring(options: ColoringOptions): Promise<void>;
    setPalette(options: PaletteOptions): Promise<void>;
    /**
     * Enables or disables a filter by shortname.
     * Supported IDs: `"edge"`, `"edge2"`, `"emboss"`, `"3d"`, `"stereogram"`,
     * `"starfield"`, `"antialias"`, `"blur"`, `"rotate"`, `"dynres"`, `"palette"`.
     */
    setFilter(
      id:
        | "edge"
        | "edge2"
        | "emboss"
        | "3d"
        | "stereogram"
        | "starfield"
        | "antialias"
        | "blur"
        | "rotate"
        | "dynres"
        | "palette"
        | (string & {}),
      enabled: boolean
    ): Promise<void>;
    loadScene(json: string): Promise<void>;
    toSceneJson(): string;
    waitComplete(): Promise<void>;
    reset(): Promise<void>;
  };

  const overlay: {
    addLine(line: LineCoords): LineHandle;
    clearLines(): void;
    setSubtitle(text: LocalizedText, options?: SubtitleOptions): void;
    clearSubtitle(): void;
    clearScreen(): void;
    display(): void;
    setLettersPerSec(charsPerSec: number): void;
    textSleepDuration(): number;
    textSleep(): Promise<void>;
    setGrid(enabled: boolean): void;
    notify(message: LocalizedText, durationSecs?: number): void;
  };

  /** Non-blocking delay driven by the deterministic VirtualClock. */
  function sleep(seconds: number): Promise<void>;

  /** Resolves a Fluent localization key through the active UI locale bundle. */
  function t(key: string): string;
}

export {};
