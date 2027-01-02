# Changelog

Features on `main`, newest first, grouped by the day they arrived. xaos-rs has no releases yet, so everything here belongs to the unreleased version 0.1.0.

Each entry describes the feature as it works today. Where a later change reshaped an earlier one, the entry sits at the date the feature first appeared. Work on unmerged branches is not listed. See the [roadmap](docs/plans/README.md) for what is planned and the [user guide](docs/user-guide.md) for how to use what is here.

## 2027-01-01

- **Default views of the complex planes:** each plane starts with a view that fits the fractal. Choosing a plane or a formula and resetting the view use it.
- **Previews show what you get:** those of formulas, planes and coloring modes use the current settings, such as the filters, the plane and the coloring, and change only what choosing them changes.
- **Video:** `ffmpeg` may also be in the same folder as xaos-rs. If there is one, the `Render` tab encodes an MP4 by default.

## 2026-12-31

- **Translations:** messages, the undo history, the Render tab, the status overlay and hints on the picture appear in the chosen language instead of English.
- **Mistakes in coordinates and links:** the message names the wrong value, also in the other languages.

## 2026-12-30

- **Icons:** the Inspector tabs, the HUD and common buttons have icons, which look the same on every system. The pause button is no longer an empty box.
- **Previews of planes and coloring modes:** the menus of the `C`, `I` and `N` keys show the active formula with each choice, in the current palette. The formula gallery uses the current palette too.
- **Number keys:** each one steps through the formulas of a category, such as `1` for the powers of the Mandelbrot set and `0` for your own. Shift with a letter no longer chooses a formula.
- **Formula gallery:** it opens in the middle of the window with `F`. It is sorted by the same categories. The Inspector has a list instead of a gallery, with a star after your own formulas and a **Browse** button that opens the previews.
- **Examples:** they open in the middle of the window with `Shift+X` and are no longer a tab of the Inspector.
- **Text:** the text of the GUI is white, or black in the light theme, instead of gray. Notes are light gray. There are three sizes now: 16 points for headings, 14 for controls and 12 for notes, before the UI scale.
- **History:** it has its own tab in the Inspector, with `Cmd/Ctrl+6`, instead of a section below the position. **Show previews** shows a picture of each step.
- **Saving formulas:** the name, **Save** and a new delete button are right below the formula list. The same name overwrites a formula, and a new one adds a copy.
- **One list for coloring modes:** the outside and the inside each have a single list with the palette and the true-color modes, which have a star. Choosing a palette mode switches true color off. The menus of `C` and `I` can show all modes or only one kind.

## 2026-12-29

- **Menus like on other programs:** they follow the habits of macOS, Windows and Linux, have checkmarks and disabled items, and bring back what XaoS had, such as **New**, **Open Random Example** and menus for fractals, colors, calculation and filters. Many items open the Inspector at the right setting. See the [menus](docs/user-guide.md#menus).
- **Settings tab:** replaces the preferences dialog and saves every change at once. Links, bookmarks and undo no longer change settings.
- **Number keys choose formulas,** as in XaoS, and clicking the active formula goes back to its start view.
- **Help menu:** opens the user guide, the FAQ and the project on GitHub.
- **Messages at the limits of a zoom:** one at its end, and one where a formula turns blocky.
- **Filters:** the new name of the `Effects` tab, as in XaoS.
- **Zooming responds at once:** a new zoom interrupts redrawing and antialiasing, and slow or deep views appear coarse first and sharpen from the cursor outward. Pictures at rest are always completed.
- **Steady zooms:** pictures come at an even rate, even in slow places. Settings limit the frame rate and keep the processor awake during a zoom.
- **Mouse wheel:** zooms smoothly, as in the original XaoS. A setting makes the zoom follow the wheel instead.
- **Mouse buttons:** left and right together pan, Ctrl zooms the other way and Cmd pans on a Mac. Keys switch between them during a hold.
- **Automatic iteration limit:** found from the picture, so fewer details are missing. Colorings that depend on the limit fix it.
- **Undo:** takes back a zoom together with what it coasts, in one step.
- **Dynamic resolution is gone:** zooms adapt their detail without it. Scenes, links and XaoS files that use it still open.

## 2026-12-26

- **Separate command line program:** `xaos-cli` renders images and animations, converts files, runs scripts and measures speed, without the GUI's window and graphics dependencies. These commands are no longer part of `xaos-rs`, and `--speedtest-full` is now `speedtest --full`.
- **JavaScript console:** objects and lists appear as JSON instead of `[object Object]`, in results and in `console.log`.
- **Screen readers:** the desktop GUI describes its controls to them.
- **Easier setup:** `./setup.sh` installs the compiler, libraries and Rust on macOS, Debian, Ubuntu and Fedora. Linux builds no longer need GTK 3, libxdo or pkg-config.

## 2026-12-24

- **User formulas:** type a formula such as `z^3-z+c` and its starting value, as in the original XaoS, and explore it like a built-in one. The editor underlines errors and keeps the last valid image. Scenes, links, recordings, scripts and XaoS files carry the text, and the 14 XaoS examples that use formulas are bundled. See [write your own formula](docs/user-guide.md#write-your-own-formula).
- **Deep zoom for user formulas:** polynomials, and formulas with folds, division, `exp`, `sin`, `cos`, `sinh` and `cosh`, zoom to spans near `1e-250`. Polynomials also have distance estimation.
- **Faster deep zoom:** quadratic skips speed up deep zooms of the built-in Mandelbrot set, and smaller zoom passes are shared between threads for every formula.
- **Fixes:** a tutorial zoom that kept resetting, a flash of the previous image before a new scene, cycle detection that differed between single points and groups, and Mandelbrot images with a bailout below 2 that differed from point to point.
- **One scene format:** saved positions and scripts share the `.xaos` extension and the same names for every setting. A saved position can be pasted into `xaos.setScene` and animated. The older `.xaos.json` files no longer open.
- **New script API:** `setScene` and `getScene` cover every setting at once, `reset` restores the GUI defaults, and the older calls are gone. Recordings use the new calls. The [declarations](types/xaos.d.ts) describe them.
- **Files from the original XaoS:** open `.xpf` positions, `.xaf` animations and PNGs saved by XaoS. `./dev run convert` turns them into `.xaos` files.
- **Closer to XaoS:** filters, palettes, coloring and iteration limits match the original in more cases. `P` generates a random palette.
- **Tutorials:** rewritten with the new API. The animations tutorial now teaches JavaScript.
- **Smoother script rotation:** scripts that turn the picture play with fast rotation and finish in the scene's own mode.
- **Endless zoom:** an [example script](crates/xaos-headless/assets/examples/for_review/endless-zoom.xaos) that calculates its way through copies of the Mandelbrot set.
- **Menus:** a shorter File menu, and the `Export` tab is now called `Render`.

## 2026-12-23

- **Documentation:** a [development guide](docs/development.md) with engineering rules and worked examples, and guides corrected against the source. Formulas in the guides now render on GitHub.
- **Credit:** each file that builds on the original XaoS links to its source and quotes its copyright lines. [CREDITS](CREDITS.md) lists the people who made XaoS.
- **Plans:** a prioritized [roadmap](docs/plans/README.md), a record of the [repository review](docs/plans/complete/repository-review-and-next-steps.md), a plan for a [mathematics review](docs/plans/mathematics-review.md), and a [learning plan](docs/learning-plan.md) for reading the code.

## 2026-12-22

- **Browser GUI:** the desktop GUI runs in a WebGL2 browser as WebAssembly, on one thread. Navigation, formulas, palettes, effects and the galleries work. Slow redraws are spread over several animation frames, and the last complete image stays on screen until the next is ready. Scripting, export, translations and saved preferences are [desktop only](crates/xaos-web/README.md#rendering-and-current-limits).
- **Safer preferences:** a `config.toml` that can't be read is no longer overwritten. The GUI reports the problem, starts with defaults and keeps the original as `config.toml.invalid`, so bookmarks can be recovered.
- **Continuous integration:** checks and lints run on Linux, macOS and Windows, with a headless smoke test and the browser build on Linux.
- **Windows checkout:** the repository can be cloned on Windows.
- **Task runner:** `./dev` wraps the build, test, lint, benchmark, browser and documentation commands, and `./dev doctor` reports what is missing from a setup.
- **Application icon:** a new icon, rendered by the engine itself.

## 2026-12-21

- **Image export:** full-quality PNGs at any size up to 65,536 pixels per side, rendered in tiles so memory stays bounded. Options cover 2× and 4× supersampling and 16-bit channels.
- **Scenes inside PNGs:** every exported PNG carries its scene. Opening or dropping the file into the GUI restores it.
- **Animation export:** a script renders to a numbered PNG sequence on a virtual clock, so the timing doesn't depend on rendering speed and repeated renders are identical. An interrupted sequence can be resumed.
- **Video:** animations can be encoded as MP4 through `ffmpeg`.
- **Headless rendering:** `render-image` and `render-anim` run without a window, and can be built without the desktop dependencies.
- **Optional formats:** lossless WebP and EXR output, behind build features.
- **Export in the GUI:** a `Render` tab with resolution, supersampling, frame rate and a preview of the cropped area. Exports run in the background with progress and a cancel button.
- **Smoother display:** the GUI prepares frames ahead of the display refresh, and unchanged parts of the image skip recoloring.

## 2026-12-20

Most of the application arrived on this day.

### GUI

- **Desktop application:** a GUI window built on `egui`, with rendering on its own thread so the interface stays responsive.
- **Inspector:** eight tabs for the fractal, calculation, position, color, effects, examples, bookmarks and rendering.
- **Command Palette:** search every command by name, in the current language.
- **HUD:** a floating readout of magnification, evaluator, timing, iterations, formula and palette. Its parts open the matching Inspector tab.
- **Menus and shortcuts:** a menu bar that is native on macOS, a list of all keyboard shortcuts, and fullscreen and Zen modes.
- **Zoom box:** drag out a box, then move, resize or rotate it before zooming.
- **Thumbnail galleries:** rendered previews for formulas, bundled examples and bookmarks.
- **Preferences:** navigation and interface settings, themes and bookmarks, saved in one file.
- **Translations:** 29 languages for the interface and tutorial subtitles, with fonts for non-Latin scripts. All were translated by machine.

### Fractals

- **Formulas:** 32 built-in formulas, covering the XaoS set and Burning Ship. The [formula reference](docs/formulas.md) gives each equation.
- **Planes:** seven transforms of the complex plane.
- **Julia sets:** switch between a formula's parameter view and its Julia set, for the 22 formulas that have one.
- **Julia Explorer:** a live preview of the Julia set under the cursor, floating or in a split view. A click locks the seed, and the preview can be adopted as the main view.
- **Orbit inspector:** draws the orbit of the point under the cursor.
- **Deep zoom for more formulas:** perturbation and skipping, first written for the Mandelbrot set, extended to the cubic through ninth-degree variants, the conjugate formula, Burning Ship and their Julia sets. These eight formulas reach spans near `1e-250`. The others stop at the precision of ordinary floating point.

### Color

- **Recoloring without recalculation:** the engine keeps iteration results, not pixels. Changing the palette, toggling smooth coloring and cycling colors redraw at once.
- **Coloring modes:** the outside, inside and true-color modes of XaoS.
- **Distance estimation:** shading by the estimated distance to the set, for the polynomial formulas.
- **Palettes:** presets, palettes generated from a seed, and blending in sRGB, linear sRGB or Oklch.
- **Gradient editor:** add, move and recolor gradient stops, with a live preview.
- **Palette files:** import and export as TOML or XaoS `.pal`. Dropping a palette file on the window loads it.

### Effects

- **Filters:** edge detection, embossing, pseudo-3D, stereograms, starfield and motion blur.
- **Rotation:** exact rotation of the view, by dragging or automatically.
- **Antialiasing:** supersampling in the interactive view.

### Navigation

- **Zooming and panning:** hold a mouse button to zoom toward the cursor, scroll to zoom in steps, and drag to pan. Zoom speed is adjustable.
- **Autopilot:** explores on its own.
- **Undo and redo:** a history of views and settings.
- **Bookmarks:** save positions and browse them as thumbnails.
- **Position URLs:** copy a link that restores a view, and paste one to go there.
- **Coordinates:** jump to a typed position, copy and paste coordinates with full precision, and start from the command line with `--goto` or `--zoom-to`.
- **Overlays:** a coordinate grid and a status display.

### Scripting and scenes

- **Scenes:** save and open the complete state as a `.xaos` file, with coordinates kept as decimal strings so deep positions stay exact.
- **JavaScript:** scripts control the same session as the interface, with `async` and `await` for animations. They run in an embedded engine with limits on loops, recursion and stack depth.
- **Animation calls:** timed moves of the view, Julia seed and rotation with easing, plus text and line overlays.
- **JS Console:** an interactive prompt in the GUI, and `eval` on the command line.
- **Recording:** capture a session as a script that replays it.
- **Tutorials:** the XaoS tutorials, converted to scripts and opened from the Help menu. Playback can pause, restart, seek and change speed.
- **Examples:** 159 example scenes from XaoS.
- **Type declarations:** a [TypeScript file](types/xaos.d.ts) describing the script API for editors.

### Engine

- **Workspace:** the engine became a library with no dependencies on native targets, separate from the application.
- **Persistent worker threads:** all cores stay in use under load, without starting threads for each pass.
- **Smooth deep zooming:** new reference orbits are computed in the background while the current one keeps drawing, which removed stalls after deep zoom begins.
- **Benchmarks:** `--speedtest` and `--speedtest-full` measure the engine without a window.
- **Two code reviews:** fixes for thread safety, cancellation, invalid numeric input, deep-zoom accuracy and agreement with XaoS's formulas, palettes and filters.

### Project

- **License:** GPL-2.0-or-later.
- **Documentation:** the first README and the [algorithm guide](docs/algorithms.md).

## 2026-12-19

The first commit and a restructuring the same day.

- **Zooming engine:** a Rust port of the XaoS algorithm. It reuses rows and columns from the previous frame and calculates only what is new, on several threads.
- **Fast Mandelbrot evaluation:** four points at a time, with quick tests for the main cardioid and bulb and detection of repeating orbits.
- **Deep zoom:** arbitrary-precision coordinates, perturbation from a high-precision reference orbit and skipping of iterations, for the Mandelbrot set.
- **Faster first frames:** boundary tracing fills areas of one color, solid guessing fills between matching neighbors, and mirror symmetry halves the work where it applies.
- **Zooming out:** a cache of earlier frames fills the border when zooming back out.
- **A first window:** a Mandelbrot viewer with mouse zooming, a palette, adjustable iterations and adjustable zoom speed. The GUI replaced it the next day.
