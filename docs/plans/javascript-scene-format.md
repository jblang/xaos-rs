# JavaScript scene format

- **Status:** Planned
- **Baseline commit:** `9c24e9c` on the `user-formula-compiler` branch, which the counts and code references describe
- **XaoS references:** `src/ui-hlp/save.cpp`, `play.cpp`, `menu.cpp`, `uih_initstate` in `ui_helper.cpp`, `src/include/ui_helper.h`, `examples/`, `tutorial/`, `catalogs/`
- **Dependencies:** [Scripting, scenes and tutorials](complete/js-scripting-json-scenes-and-tutorials.md), [offline rendering and export](complete/offline-rendering-and-export.md)
- **Follow-up:** [Browser platform](browser-platform.md#remaining-work) needs a settled format before it saves files
- **Target modules:** `crates/xaos-core/src/scene/`, a new `crates/xaos-core/src/xaos_files/`, `crates/xaos-core/src/scripting/`, `crates/xaos-desktop/src/scripting/boa_runtime.rs`, `types/xaos.d.ts`

## Goal

1. **One format:** save positions, recordings and animations as JavaScript. In the original XaoS, a position file was a one-frame animation, so adding a line turned a saved position into a movie. Separate JSON scenes and JavaScript animations lost that.
2. **XaoS files:** open and save the original `.xpf` and `.xaf` files in the application, without a separate Python script.
3. **A clean API:** keep XaoS's rules in the importer, so the JavaScript API doesn't have to carry them.

This replaces two decisions in the [scripting plan](complete/js-scripting-json-scenes-and-tutorials.md): JSON scenes, and keeping the original command language out of the application.

## Contents

- [Scene format](#scene-format)
- [API cleanup](#api-cleanup)
- [XaoS files](#xaos-files)
- [Implementation phases](#implementation-phases)
- [Problems this fixes](#problems-this-fixes)
- [Testing and verification](#testing-and-verification)
- [Outside this plan](#outside-this-plan)

## Scene format

### One call sets everything

`xaos.setScene(scene)` applies a dictionary as one change, with one undo step:

```js
// Turn any saved position into a zoom out by adding a morph.
xaos.setScene({
  formula: { id: "mandel" },
  view: { x: "-0.79272158", y: "0.16090545", span: 0.00034821498 },
  calculation: { maxIterations: 170 },
});
await xaos.morphView({ x: 0, y: 0, span: 2 }, { duration: 10 });
```

**Missing keys leave the current setting unchanged.** Scripts that want defaults call `xaos.reset()` first. The maintainer chose this on 2026-12-23. It makes a separate call for partial updates unnecessary.

- **Objects merge:** `{ coloring: { in: "zero" } }` keeps the outside coloring.
- **Filters are keyed by name:** `{ filters: { blur: false } }` leaves the other filters alone.
- **`null` restores automatic behavior:** `maxIterations: null` lets the limit grow with depth.
- **Alternatives exclude each other:** giving a palette `preset`, `seed` or custom gradient clears the other two. Giving a Julia seed selects Julia mode, and `julia: null` leaves it.
- **Changing the formula alone keeps the view and bailout.** `setFormula` resets both.
- **Views follow `setView`:** if `view` has no `spanY`, it equals `span`.
- **Errors change nothing:** the whole dictionary is checked first. Unknown keys and invalid values throw with the path, such as `coloring.outTruecolor`.

`xaos.getScene()` returns the complete scene in the same form. Both calls work in the JS Console and `eval`.

### Saved files are complete

Because missing keys keep their current values, a saved file must list every setting that affects the image, including those at their defaults. Otherwise it could look different depending on what was open before. The recorder's opening call follows the same rule, so a saved position is a recording without movement.

Saved files don't rely on `reset()`, because changing a studio default later would change how old files look.

`version: 1` identifies the dictionary format. Hand-written scripts can omit it. Newer versions are rejected with a clear message. `meta` holds the title, author and description.

### Names

The dictionary uses camelCase, and each section has the same names and shape as its setter. `xaos-core` has one encoder and one decoder for it, used by every file, script and image.

### Positions load without a JavaScript engine

The browser build has no engine yet, the gallery loads scenes to draw thumbnails, and `xaos-core` has no dependencies. A small parser in `xaos-core` therefore recognizes position files: comments, an optional `xaos.reset();`, then one `xaos.setScene({...});` with literal values. `await` is allowed before both. It extends the existing JSON parser with comments, unquoted keys, single quotes and trailing commas, and keeps its depth limit.

- **Position files** load at once as one undo step, without starting the script player.
- **Any other script** runs in the script player. Builds without an engine explain that they can't run it.
- **`render-image`** accepts position files. For other scripts it suggests `render-anim`.
- **Thumbnails** apply a position file to the studio defaults.

### File extensions

Saved scenes, recordings and converted XaoS files use `.xaos`. The contents are ordinary JavaScript, but `.js` and `.json` are generic, so an application can't reasonably claim them. The maintainer chose this on 2026-12-23. A compound name such as `.js.xaos` wouldn't help, because systems and editors look only at the last part.

- **Saving:** positions and animations share the extension, because they share the format. The contents decide how a file opens.
- **Opening:** `.xaos` and `.js` work everywhere, so scripts can still be written as `.js` for full editor support.
- **Associations:** the application claims `.xaos`. It offers to open `.xpf` and `.xaf`, but doesn't become their default.
- **Highlighting:** saved files start with a comment that says they contain JavaScript. Add `*.xaos linguist-language=JavaScript` to `.gitattributes`, and document the VS Code setting that does the same.
- **Double-clicking** needs an installable application that registers the extension. The project has no packaging yet, so that is separate work. Opening a file this way must also reach a studio that is already running.

Double-clicking a script runs it. Scripts have no access to files or the network and can be stopped, and that must stay true.

### The old JSON format goes away

The snake_case `.xaos.json` format is removed, along with `toSceneJson()` and `loadScene()`. Keeping it would mean a second set of names and an update in two places for every new setting. Its names were never a reliable view of the internals either: `bailout_sq` is `bailout_radius_sq` in `CalculationSettings`. The maintainer decided on 2026-12-23 that no existing files need converting.

- **Debugging:** `JSON.stringify(xaos.getScene(), null, 2)` prints every setting.
- **PNG metadata:** exported images hold the new dictionary as plain JSON, so opening one never runs code.
- **Old files:** `.xaos.json` scenes and PNGs exported before the change give a clear "no longer supported" error instead of a parse error.

## API cleanup

Much of the current API mirrors original commands so that converted tutorials work. Once the importer translates XaoS's rules, the API can follow the ones below instead. The maintainer approved this direction on 2026-12-23. The project is at version 0.1.0 with no release tags, so names change without aliases.

1. **Setters take effect immediately and return nothing.** Only calls that take time return promises: morphs, `sleep`, `waitComplete` and `textSleep`. Errors are then thrown instead of being lost when a script forgets `await`. Existing `await`s stay harmless.
2. **Each setter takes the matching part of the scene dictionary.** There is one name for each setting.
3. **Points are always `{ re, im }` or `{ x, y }`,** never two loose arguments.
4. **Unknown names throw.** Today unknown filters and coloring modes are ignored.
5. **Choices are names,** not index numbers.
6. **Nothing depends on what ran before.**

| Today | Proposed | Why |
| --- | --- | --- |
| `reset()` | `reset()` restores the defaults of a new studio session | It restores XaoS's tutorial defaults today. The importer writes those as ordinary settings, so there is no separate call for them |
| `setFormula(id)`, `setUserFormula(expr, { initial })` | `setFormula(id)` or `setFormula({ expression, initial })` | One always resets the view and keeps the bailout. The other sometimes does the opposite. Both should use the formula's own defaults |
| `setFormula("user")` | Removed | Its result depends on the last user formula |
| `setJuliaMode`, `setParameterMode`, `setJuliaSeed` | `setJulia({ re, im })`, `setJulia(null)` | `setJuliaMode(true)` guesses a seed from the view |
| `setFastJulia`, `setJuliaPreviewSeed` | `setJuliaPreview({ re, im })`, `setJuliaPreview(null)` | The seed call does different things in the two modes |
| `setMaxIterations`, `setBailout`, `setPeriodicity`, `setSolidGuessRange` | `setCalculation({ maxIterations, bailoutSquared, periodicity, solidGuess })` | One section, one setter. `solidGuess` is 0–8 or `"adaptive"`, not 9 |
| `setZ0Offset(re, im)` | `setZ0Offset({ re, im })` | Rule 3 |
| `setAutoRotate(enabled, speed)` | `setAutoRotate(degreesPerSecond)`, 0 stops | A disabled rotation with a speed means nothing |
| `setZoomCenter`, `setContinuousZoom`, `setZoomSpeed` | `startZoom({ x, y, direction, speed })`, `stopZoom()` | Three calls prepare one action |
| `animateView(view)` | `setView(view, { smooth: true })` | It is `setView` that reuses the previous frame |
| `setColoring({ outTrueColor: 3 })` | `setColoring({ outTrueColor: name })` | Rule 5 |
| `setPalette({ algo })` | `setPalette({ algorithm })` | No abbreviations |
| `setFilter("palette", true)` | `setPalette({ limitColors: true })` | It limits the palette to 256 colors and isn't a filter |
| `setFilter(id, enabled)`, `"edge2"` | `setFilter(id, enabledOrSettings)`, such as `setFilter("edge", { mode: "xaos2" })` | Filter settings can't be scripted today |
| `ease.linear` | `"linear"` | The declarations already complete the strings |
| `easing` | Also accepts `{ rampIn, rampOut }` in seconds | [XaoS's easing](#rules-the-importer-keeps) can't be expressed today |
| `loadScene(json)`, `toSceneJson()` | Removed | `setScene` and `getScene` replace them |

`overlay` needs less. Rename `clearScreen` and `display` to `hideFractal` and `showFractal`, because `clearScreen` doesn't clear the text. Replace the `setLettersPerSec` state with an option on `textSleep`.

## XaoS files

Import and export live in a new dependency-free module in `xaos-core`, so desktop, command line and browser share them.

### Import

- **Opening:** the file dialog, drag-and-drop and command line accept `.xpf` and `.xaf`. The contents decide what happens: files without timing commands load as a position, and others play as a script.
- **Method:** the original draws nothing between pauses. The importer follows XaoS's state through each group of commands, then writes the combined result as one `setScene`. This keeps rules about command order out of the API and gives short, readable scripts.
- **Result:** ordinary JavaScript that can be viewed, edited and saved.
- **Problems:** unknown commands are listed with their line numbers, and the rest of the file still loads.
- **Included files:** `(load "file")` reads only from the folder of the opened file, with a depth limit. The browser can't read neighboring files and says so.
- **Messages:** `(message key)` looks for a catalog beside the file, and otherwise shows the key with a warning.
- **Command line:** `xaos-rs convert INPUT -o OUTPUT` converts in either direction.

In the browser, positions work without a JavaScript engine. Animations need the browser's scripting support.

### Rules the importer keeps

`(initstate)` and files that omit a setting use the original's defaults, written out as ordinary settings: 170 iterations, squared bailout 4, plain iteration coloring, black true-color modes and cycling speed 30.

The [Python converter](../../tools/convert_xaos_assets.py) already handles these, and the importer must match it:

- `formula` resets the view, Julia mode, seed, angle and perturbation, but keeps the bailout.
- `outcoloring 10` means true color in old files and smooth log in new ones. The file header and nearby true-color commands decide.
- `usrform` can come after the `formula` command it belongs to.
- `edge` and `edge2` are separate filters, `threed` is `3d`, and the obsolete `truecolor` filter is ignored.
- `zoomcenter`, `maxstep`, `linekey` and `fastjulia` act on later commands.

The converter gets these wrong or leaves them out. This comes from reading the code, not from comparing playback:

- **Easing:** XaoS morphs at constant speed after `initstate`. `smoothmorph` adds separate start and stop times for views, Julia seeds, angles and lines. The converter eases every morph by default, ignores the times and shares one setting among all four. The comment on `SmoothInOut` in [clock.rs](../../crates/xaos-core/src/scripting/clock.rs) says it matches XaoS exactly, but it doesn't.
- **Missing commands:** `moveview`, `clearline`, `palettecolors` and `speedup`.
- **Long pauses:** anything over 30 seconds is cut to 30.

### Export

**Positions** are written as one group of commands, as XaoS does.

**Animations** can't be translated from their source, since a script can contain loops and calculations. The exporter runs the script on the virtual clock without drawing and records what it does. Morphs become `morphview`, `morphjulia`, `morphangle` and `morphline` with a `usleep`. Overlapping morphs with different timing become short steps. The result uses the current language and has a time limit for scripts that never end.

Some things have no equivalent in XaoS. The studio lists what a file will lose before saving:

| Setting | In the exported file |
| --- | --- |
| Views deeper than XaoS can calculate | Full coordinates, with a warning |
| Automatic iterations | The number currently in use |
| Custom gradients and other palettes XaoS lacks | Up to 31 `palettecolors`, which need a recent XaoS |
| Filter settings and filters XaoS lacks | Left out |
| Coloring modes XaoS lacks | The closest mode |

The header names the program and XaoS version, so `outcoloring 10` is never ambiguous.

### Bundled files

Use the importer to convert the 173 examples and 29 tutorials once more to the new API, keeping the existing translations. Then treat them as ordinary source files and delete the Python converter. Later improvements to tutorials no longer have to go through a generator. Move the tests that it writes into `bundled_assets.rs` to a normal test file.

## Implementation phases

Each phase updates the documentation it affects.

1. **Draft the API:** write the new `types/xaos.d.ts` and convert one tutorial by hand. The maintainer reviews both before the rest is built.
2. **Scene format:** add the dictionary encoder and decoder, position-file parser and merge to `scene/`. Add the new calls beside the old ones, including the dry-run host. A formula change must update the cached state used later in the same script.
3. **Recording, opening and saving:** write recordings in the new API, and use one loader for the file dialog, drag-and-drop, `--scene`, file arguments, both render commands and `./dev icon`. It reads position files and PNGs, which also closes [loose end 2](loose-ends.md#2-exported-pngs-do-not-open-from-every-command). Save Snapshot and recordings write `.xaos`, and exported PNGs and the check for resuming a render use the new dictionary.
4. **XaoS import:** add the importer and `convert`. Convert the bundled files and icon scene to `.xaos`, compare them with the current versions, then remove the old calls, the old JSON format and the Python converter.
5. **Tutorial:** rework "Animations and position files" as described below.
6. **XaoS export:** add position export, then animation export.
7. **Tutorial refactoring:** simplify all the tutorials as described [below](#tutorial-refactoring).

### Tutorial changes

`anim.js`, `features.js` and `new30.js` contain the same section, so change all three after phase 4. Playlists later remove the copy in `features.js`.

- **On-screen code:** replace the three XaoS command listings with a short `setScene`, the same call plus a `morphView` that zooms out, and the reverse. Run the code that is shown, so the picture matches it.
- **"Simple command language":** say that both are stored as JavaScript.
- **"Position files are just one frame animations":** keep it, since it's true again.
- **"Loaded randomly from the save / load menu":** point to the Examples tab.
- **"Exchange coordinates with other programs":** mention that XaoS files can be opened and saved.
- **"Command language described in the docs":** point to JavaScript and the user guide.

Changed captions need all 29 languages. Those translations will be machine-written and should be marked as unreviewed.

### Tutorial refactoring

The 29 converted tutorials have 49,420 lines, because XaoS's language had no loops, conditionals or functions. Measured on 2026-12-23:

| Repetition | Evidence | Replace with |
| --- | --- | --- |
| Combined tutorials copy the individual ones | `fractal`, `features`, `fmath` and `otherfr` have 22,816 lines and contain 23 other tutorials, complete except for a final cleanup line | Playlists: a menu entry that plays several tutorials in order, plus any introduction of its own |
| `new30` shares most of its content with `features` | About three quarters matches | Shared sections, if a playlist can't express it |
| Captions are repeated in 29 languages | 791 captions, 377 of them different | Mostly solved by playlists |
| Geometry is listed line by line | `dimension`, `intro` and `escape` have 3,678 `addLine` calls, such as each edge of a Koch curve | Loops and recursive functions |
| Similar pictures are set up one by one | Coloring modes, planes and palettes | A loop over a list of settings and captions |
| Recorded mouse movements | `new40` and `anim` have many views and zoom targets a few hundredths of a second apart | One `morphView`, where it looks as good |

Work in this order:

1. **Playlists first.** They remove almost half the lines without changing any tutorial. Seeking and the progress bar must work across the whole list, and each tutorial must start from a known state.
2. **Geometry**, starting with `dimension`.
3. **Lists of settings**, then recorded movements one at a time.

Tutorials can define their own functions where a step has a clear name, such as `drawSquare(size)`, `kochCurve(from, to, depth)` or `showCaption(text)` for the common "show the text, wait until it's read, clear it" sequence. A function that several tutorials need is a sign that the API lacks something, so consider adding it there before copying it.

Keep the scripts readable, since they also teach the API. Prefer a few plain lines over a clever loop or a function used once, and don't merge captions that only look alike.

## Problems this fixes

Found by reading the code on 2026-12-23, not yet reproduced:

- The [recorder](../../crates/xaos-core/src/scripting/recorder.rs) writes `outTruecolor` and `inTruecolor`, but the runtime reads `outTrueColor` and `inTrueColor`. Recordings lose the true-color choice without an error.
- Recordings omit custom gradients, palette interpolation, the iteration multiplier and detailed filter settings.
- Recordings don't turn off filters that are already on during playback.
- Converted tutorials ease morphs that the original runs at constant speed.

## Testing and verification

- **Round trip:** every setting survives saving and loading, including user formulas, Julia seeds, custom gradients, each filter and spans down to `1e-250`.
- **Independence:** a saved file gives the same scene when loaded over the defaults and over a session where every setting differs.
- **Merge:** each single-key dictionary changes only that setting, and an invalid one changes nothing.
- **Parity:** the position-file parser and Boa produce the same state from the same file.
- **Undo and reset:** loading a scene is one step, and `reset()` matches a new session.
- **Import, before deleting the converter:** all 173 examples give the same state as today's JSON. Each tutorial has the same state at every pause and the same length, except for the listed fixes.
- **Refactoring:** play each tutorial before and after on the virtual clock and compare the scene, lines and captions at a fixed frame rate. They must match within the rounding of the original coordinates. List intended differences, such as replaced mouse movements, and have the maintainer watch those.
- **Export:** importing an exported file restores everything XaoS supports.
- **Original program:** open exported files in XaoS and compare them by eye.
- **Malformed input:** broken, deeply nested or endlessly including files fail with an error.
- **Completeness:** changing any setting that affects the image changes the encoded dictionary, so a new setting can't be forgotten.
- **Extensions:** the same contents open the same way as `.xaos` and `.js`.
- **Old files:** `.xaos.json` scenes and old PNGs are refused with the intended message.
- **Commands:** `./dev check`, `./dev lint`, `./dev web-check`, `./dev web-build`, `./dev smoke` and `./dev docs`.
- **Manual:** save a position, add a `morphView` line in an editor and open it. Watch the tutorial section in all three files, and compare a tutorial that uses `smoothmorph` with the original.

## Outside this plan

- Running scripts in the browser belongs to the [browser plan](browser-platform.md#remaining-work).
- Installable packages and registering file types with the operating system.
- Position URLs keep their format.
- The JS Console doesn't accept XaoS commands.
