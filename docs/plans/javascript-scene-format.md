# JavaScript scene format

- **Status:** Partially completed (built, except that phase 6 was dropped. Manual checks and the merge remain)
- **Baseline commit:** `9c24e9c` on the `user-formula-compiler` branch, which the counts and code references describe
- **XaoS references:** `src/ui-hlp/save.cpp`, `play.cpp`, `menu.cpp`, `uih_initstate` in `ui_helper.cpp`, `src/include/ui_helper.h`, `examples/`, `tutorial/`, `catalogs/`
- **Dependencies:** [Scripting, scenes and tutorials](complete/js-scripting-json-scenes-and-tutorials.md), [offline rendering and export](complete/offline-rendering-and-export.md)
- **Follow-up:** [Browser platform](browser-platform.md#remaining-work) needs a settled format before it saves files
- **Target modules:** `crates/xaos-core/src/scene/`, `crates/xaos-core/src/xaos_files/`, `crates/xaos-core/src/scripting/`, `crates/xaos-desktop/src/scripting/boa_runtime.rs`, `types/xaos.d.ts`

## Follow-up

Work is on the `javascript-scene-format` branch. The maintainer approved the plan on 2026-12-23 and chose to continue without waiting for `user-formula-compiler`.

**Done and tried by the maintainer:** positions are saved and opened in the new format, every entry point uses the same loader, and scripts have `setScene` and `getScene`. See [what is built](#phases-2-and-3-so-far). [XaoS files](#phase-4-results) can be imported.

**Built, for the maintainer to try:** the rest of the new API, recordings that use it, and the [refactored tutorials](#refactored-tutorials).

The old script calls are [removed](#old-calls-removed).

**Dropped:** [export to XaoS files](#phase-6-results).

### Before merging

This branch merges into `main` before `user-formula-compiler` (maintainer, 2026-12-24). It needs nothing from the formula branch, and that branch still has manual checks of its own. `main` was merged into this branch on 2026-12-24.

The maintainer has watched all the tutorials and opened a PNG from the original XaoS (2026-12-24), and chose to merge without trying these by hand:

- **Menus:** the File menu and the Render tab.
- **Recording:** record a session and replay it. Press `P` while the colors cycle, and turn the picture past half a turn.

A review on 2026-12-24 found these problems. All are fixed and have tests, but they haven't been tried in the studio:

- **Waiting while something moves by itself:** `waitComplete` never ended in the studio while colors cycled or the picture turned continuously, so an imported `(wait)` could hang. It now ends when the picture is calculated. Exports with motion blur had the same problem.
- **Rotation:** `morphRotation` turns by the whole difference between the angles, like `morphangle` in XaoS. Angles past 180 degrees used to wrap, and smaller ones turned the short way. `getScene` includes whole turns while a script runs.
- **Preferences:** opening an XaoS position keeps the navigation settings.
- **Julia preview:** a preview that a script opened ends when the script switches to a Julia set.
- **Recording:** a palette phase that is set while colors cycle is recorded, and so are rotations past half a turn.
- **Iteration limits:** no source can set more than 2,000,000. A deep zoom reserves memory for every iteration, so a link could exhaust it.

Then open a pull request, so that CI also checks Linux and Windows.

### After merging: the formula branch

The formula branch then takes in `main`, and its conflicts are resolved there. A trial merge on 2026-12-24 found conflicts in 22 files, mostly the scene, scripting and session code, the rewritten tutorials and the documents.

- **Scene code:** keep the new format and add typed formulas to `formula` in [dictionary.rs](../../crates/xaos-core/src/scene/dictionary.rs), which rejects them for now. They must also reach the script API, recordings and the declarations.
- **Deleted files:** the old tutorials, `scene_drop.rs` and the Python converter stay deleted. Carry over what the formula branch changed in them.
- **Fixes on both branches:** `CanvasReveal` in `app.rs` was copied from `9517852` on 2026-12-24, after the maintainer saw the Mandelbrot set flash in the Barnsley tutorial. Keep this branch's version, which also handles an interrupted frame. The zoom speed fix in `c4a9fde` is replaced by `startZoom`.
- **Documents:** both branches changed the priorities in the [roadmap](README.md). Loose end 11 comes from the formula branch and 12 from this one, so keep both.

`./dev check`, `lint` and `web-check` passed on `d487396` of that branch on 2026-12-23. These manual checks remain, and are best done after it takes in `main`:

```bash
git worktree add --detach ../xaos-rs-formulas user-formula-compiler
cd ../xaos-rs-formulas
./dev run --zoom-to -0.7451580912923720817985245806515183082177268321 -0.1125749429183770344951578017081572097495400151 5e-38
```

1. **Deep zoom:** let the command above finish, then zoom in and out and rotate. Look for blocks, seams, speckles, wrong colors and slow stretches.
2. **Ordinary zoom:** try Mandelbrot, Burning Ship, Newton and a Julia set. Pan and resize.
3. **Typed formula:** enter `z^3-z+c`, undo and redo, save and reopen the scene, and open its copied link.
4. **Browser:** run `./dev web`, open <http://127.0.0.1:8080>, repeat step 2, then enter a typed formula, undo and redo. Saving files and copying links don't work there yet. To test loading, drop a scene saved on desktop onto the canvas.

Remove the extra checkout with `git worktree remove ../xaos-rs-formulas`.

### Next steps

1. **Check what is untested:** compare ramps with the original XaoS.
2. **Tutorial:** show the [endless zoom](../../crates/xaos-desktop/examples/endless-zoom.xaos) in the animations tutorial, once the maintainer is happy with the script.
3. **Later:** the script bindings stay in the desktop crate for now. [Phase 1 of the embeddable canvas](embeddable-canvas.md#implementation-phases) moves them.

## Goal

1. **One scene dictionary:** save positions as JSON and use JavaScript only where something moves. Both use the same dictionary, so a saved position can be pasted into a script and turned into a movie. That was the strength of the original XaoS, where a position file was a one-frame animation. Today's JSON scenes and JavaScript API use different names.
2. **XaoS files:** open and save the original `.xpf` and `.xaf` files in the application, without a separate Python script.
3. **A clean API:** keep XaoS's rules in the importer, so the JavaScript API doesn't have to carry them.

This replaces two decisions in the [scripting plan](complete/js-scripting-json-scenes-and-tutorials.md): separate names for JSON scenes, and keeping the original command language out of the application.

## Contents

- [Follow-up](#follow-up)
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
// The dictionary can be pasted from a saved position. The morph makes it a movie.
xaos.setScene({
  formula: "mandel",
  view: { x: "-0.79272158", y: "0.16090545", span: 0.00034821498 },
  calculation: { maxIterations: 170 },
});
await xaos.morphView({ x: 0, y: 0, span: 2 }, { duration: 10 });
```

**Missing keys leave the current setting unchanged.** Scripts that want defaults call `xaos.reset()` first. The maintainer chose this on 2026-12-23. It makes a separate call for partial updates unnecessary.

- **Objects merge:** `{ coloring: { inside: "zero" } }` keeps the outside coloring.
- **Filters are keyed by name:** `{ filters: { motionBlur: false } }` leaves the other filters alone.
- **`null` restores automatic behavior:** `maxIterations: null` lets the limit grow with depth.
- **Alternatives exclude each other:** giving a palette `preset`, `random` seed or `gradient` clears the other two. Giving a Julia seed selects Julia mode, and `julia: null` leaves it.
- **Changing the formula alone keeps the view and bailout.** `selectFormula` switches the way the studio does, with the formula's own view and bailout.
- **Views follow `setView`:** if `view` has no `spanY`, it equals `span`.
- **Errors change nothing:** the whole dictionary is checked first. Unknown keys and invalid values throw with the path, such as `coloring.outTruecolor`.

`xaos.getScene()` returns the complete scene in the same form. Both calls work in the JS Console and `eval`.

### Saved files are complete

Because missing keys keep their current values, a saved file must list every setting that affects the image, including those at their defaults. Otherwise it could look different depending on what was open before. The recorder's opening `setScene` follows the same rule.

Saved files don't rely on `reset()`, because changing a studio default later would change how old files look.

`version: 1` identifies the dictionary format. Position files need it, and scripts can omit it. Newer versions are rejected with a clear message. `meta` holds the title, author and description.

### Names

The dictionary uses camelCase. Each key has a setter of the same name that takes the same value, such as `julia` and `setJulia`. The exceptions are `formula`, `version` and `meta`. `xaos-core` has one encoder and one decoder for it, used by every file, script and image.

### Positions are JSON, animations are JavaScript

The maintainer chose this on 2026-12-23. An earlier draft saved everything as JavaScript and needed a special parser to read positions in the browser, which has no JavaScript engine yet. JSON needs neither.

| Contents | Used for | Opens as |
| --- | --- | --- |
| The scene dictionary as JSON | Saved positions, bundled examples, imported `.xpf` files, and the scene inside a PNG | One undo step, without running code |
| JavaScript | Recordings, tutorials, imported `.xaf` files and hand-written scripts | A script in the player |

**The contents decide, never the file name.** If the first character after spaces is `{` and the next is `"` or `}`, the file is a position. Anything else is a script. JavaScript could start that way, with a block that begins with a string, but no useful script does. If a position is broken, the error describes the JSON problem instead of trying to run it.

- **Builds without an engine** open positions and explain that they can't run scripts.
- **`render-image`** accepts positions and PNGs. For scripts it suggests `render-anim`.
- **Applying a position** starts from the current settings, like `setScene`. Thumbnails and command-line renders start from the studio defaults.

### File extensions

Positions and scripts are both saved as `.xaos`, because `.js` and `.json` are generic and an application can't reasonably claim them. The maintainer chose this on 2026-12-23. A compound name such as `.js.xaos` wouldn't help, because systems and editors look only at the last part.

- **Opening:** `.xaos`, `.json` and `.js` are all accepted and detected the same way, so scripts can still be written as `.js` for full editor support.
- **Associations:** the application claims `.xaos`. It offers to open `.xpf` and `.xaf`, but doesn't become their default.
- **Highlighting:** treating `.xaos` as JavaScript suits both kinds. Add `*.xaos linguist-language=JavaScript` to `.gitattributes`, and document the VS Code setting that does the same.
- **Double-clicking** needs an installable application that registers the extension. The project has no packaging yet, so that is separate work. Opening a file this way must also reach a studio that is already running.

Double-clicking a script runs it. Scripts have no access to files or the network and can be stopped, and that must stay true.

### The old JSON names go away

The new JSON replaces the snake_case `.xaos.json` format. The old names are removed, along with `toSceneJson()` and `loadScene()`. Keeping it would mean a second set of names and an update in two places for every new setting. Its names were never a reliable view of the internals either: `bailout_sq` is `bailout_radius_sq` in `CalculationSettings`. The maintainer decided on 2026-12-23 that no existing files need converting.

- **Debugging:** `JSON.stringify(xaos.getScene(), null, 2)` prints every setting.
- **PNG metadata:** exported images hold the same text as a position file, so opening one never runs code.
- **Old files:** `.xaos.json` scenes and PNGs exported before the change give a clear "no longer supported" error instead of a parse error.

## API cleanup

Much of the current API mirrors original commands so that converted tutorials work. Once the importer translates XaoS's rules, the API can follow the ones below instead. The maintainer approved this direction on 2026-12-23. The project is at version 0.1.0 with no release tags, so names change without aliases.

1. **Setters take effect immediately and return nothing.** Only calls that take time return promises: morphs, `showCaption`, `sleep` and `waitComplete`. Errors are then thrown instead of being lost when a script forgets `await`. Existing `await`s stay harmless.
2. **Each setter takes the matching part of the scene dictionary.** There is one name for each setting.
3. **Points are always `{ re, im }` or `{ x, y }`,** never two loose arguments.
4. **Unknown names throw.** Today unknown filters and coloring modes are ignored.
5. **Choices are names,** not index numbers.
6. **Nothing depends on what ran before.**

The [declarations](../../types/xaos.d.ts) describe the result. The main changes from the older calls:

| Old | New | Why |
| --- | --- | --- |
| `resetTutorial()`, formerly `reset()` | `reset()` restores the defaults of a new studio session | The old one restores XaoS's tutorial defaults. The importer writes those as ordinary settings, so there is no separate call for them |
| `setFormula(id)`, `setUserFormula(expr, { initial })` | `selectFormula(id)` or `selectFormula({ expression, initial })` | One always resets the view and keeps the bailout. The other sometimes does the opposite. Both should use the formula's own defaults |
| `setFormula("user")` | Removed | Its result depends on the last user formula |
| `setJuliaMode`, `setParameterMode`, `setJuliaSeed` | `setJulia({ re, im })`, `setJulia(null)` | `setJuliaMode(true)` guesses a seed from the view |
| `setFastJulia`, `setJuliaPreviewSeed` | `setJuliaPreview({ re, im })`, `setJuliaPreview(null)` | The seed call does different things in the two modes |
| `setMaxIterations`, `setBailout`, `setPeriodicity`, `setSolidGuessRange` | `setCalculation({ maxIterations, bailoutSquared, periodicity, solidGuess })` | `solidGuess` is 0–8 or `"adaptive"`, not 9 |
| `setZ0Offset(re, im)` | `setZ0Offset({ re, im })` | Rule 3 |
| `setAngle`, `setAutoRotate`, `setFilter("rotate")` | `setRotation({ angle, speed, quality })` | One picture setting is spread over three calls |
| `setZoomCenter`, `setContinuousZoom`, `setZoomSpeed` | `startZoom({ toward, direction, speed })`, `stopZoom()` | Three calls prepare one action |
| `animateView(view)` | `setView(view, { smooth: true })` | It is `setView` that reuses the previous frame |
| `setColoring({ out, in, outTrueColor: 3 })` | `setColoring({ outside, inside, outsideTrueColor: name })` | Rule 5, and no abbreviations |
| `setPalette({ algo, seed })` | `setPalette({ random: { algorithm, seed } })` | A preset, a random palette and a gradient exclude each other, and gradients can't be scripted today |
| `setPalette({ cycleEnabled, cycleSpeed })` | `setPalette({ cycleSpeed })`, 0 stops | A stopped cycle with a speed means nothing |
| `setFilter("palette", true)` | `setPalette({ limitColors: true })` | It limits the palette to 256 colors and isn't a filter |
| `setFilter(id, enabled)`, `"edge2"` | `setFilters({ edge: { mode: "xaos2" }, motionBlur: false })` | Filter settings can't be scripted today |
| `ease.linear` | `"linear"` | The declarations already complete the strings |
| `easing` | Also accepts `{ rampIn, rampOut }` in seconds | [XaoS's easing](#rules-the-importer-keeps) can't be expressed today |
| `loadScene(json)`, `toSceneJson()` | Removed | `setScene` and `getScene` replace them |
| `addLine({ mode, x1, y1, x2, y2 })` | `addLine({ from, to })` | A `{ re, im }` point follows the fractal and an `{ x, y }` point stays on the screen, so there is no mode to repeat in each morph |
| `setSubtitle`, then `textSleep`, then `display` | `showCaption(text)` | The most common sequence in the tutorials |
| `textSleep`, `setLettersPerSec` | `sleep(overlay.readingTime(text))` | The wait depends on the text shown last and a hidden speed |
| `clearScreen`, `display` | `hideFractal`, `showFractal`, `clear` | Both also remove all text and lines, so a script can't do one without the other |

## XaoS files

Import and export live in a new dependency-free module in `xaos-core`, so desktop, command line and browser share them.

### Import

- **Opening:** the file dialog, drag-and-drop and command line accept `.xpf` and `.xaf`. The contents decide what happens: files without timing commands load as a position, and others play as a script.
- **Method:** the original draws nothing between pauses. The importer follows XaoS's state through each group of commands, then writes the combined result as one dictionary. This keeps rules about command order out of the API and gives short, readable scripts.
- **Result:** a position as JSON or an animation as JavaScript, which can be viewed, edited and saved.
- **Problems:** unknown commands are listed with their line numbers, and the rest of the file still loads.
- **Included files:** `(load "file")` reads only from the folder of the opened file, with a depth limit. The browser can't read neighboring files and says so.
- **Messages:** `(message key)` looks for a catalog beside the file, and otherwise shows the key with a warning.
- **Command line:** `xaos-rs convert INPUT -o OUTPUT` converts to `.xaos`.

In the browser, positions work without a JavaScript engine. Animations need the browser's scripting support.

### Rules the importer keeps

`(initstate)` and files that omit a setting use the original's defaults, written out as ordinary settings: 170 iterations, squared bailout 4, plain iteration coloring, black true-color modes and cycling speed 30.

The Python converter handled these, and the importer matches it:

- `formula` resets the view, Julia mode, seed, angle and perturbation, but keeps the bailout.
- `outcoloring 10` means true color in old files and smooth log in new ones. The file header and nearby true-color commands decide.
- `usrform` can come after the `formula` command it belongs to.
- `edge` and `edge2` are separate filters, `threed` is `3d`, and the obsolete `truecolor` filter is ignored.
- `zoomcenter`, `maxstep`, `linekey` and `fastjulia` act on later commands.

The converter got these wrong or left them out. The importer handles them:

- **Easing:** XaoS morphs at constant speed after `initstate`. `smoothmorph` adds separate start and stop times for views, Julia seeds, angles and lines. The converter eases every morph by default, ignores the times and shares one setting among all four. The comment on `SmoothInOut` in [clock.rs](../../crates/xaos-core/src/scripting/clock.rs) says it matches XaoS exactly, but it doesn't.
- **Missing commands:** `moveview`, `clearline`, `palettecolors` and `speedup`.
- **Long pauses:** anything over 30 seconds is cut to 30.

### Export

[Built and removed](#phase-6-results). XaoS files can be opened, but not saved.

### Bundled files

The [tutorials](#refactored-tutorials) are done, and are ordinary source files now. The [importer gives the same examples](#phase-4-results), so the Python converter is gone and its tests are in a normal file.

## Implementation phases

Each phase updates the documentation it affects.

1. **Draft the API:** write the new declarations and convert one tutorial by hand. The maintainer reviews both before the rest is built. See the [draft](#phase-1-draft).
2. **Scene format:** add the dictionary encoder and decoder, the merge and the detection of file contents to `scene/`. Add the new calls beside the old ones, including the dry-run host. A formula change must update the cached state used later in the same script. Declare `xaos` and `overlay` as named interfaces that a web page can use too.
3. **Recording, opening and saving:** write recordings in the new API, and use one loader for the file dialog, drag-and-drop, `--scene`, file arguments, both render commands and `./dev icon`. It reads positions, scripts and PNGs, which also closes [loose end 2](loose-ends.md#2-exported-pngs-do-not-open-from-every-command). Save Position writes JSON and recordings write JavaScript, both as `.xaos`. Exported PNGs and the check for resuming a render use the new dictionary.
4. **XaoS import** ([done](#phase-4-results)): add the importer and `convert`. Convert the bundled files and icon scene to `.xaos`, compare them with the current versions, then remove the Python converter. The old calls and the old JSON format are already gone.
5. **Tutorial** ([done](#tutorial-changes)): rework "Animations and position files".
6. **XaoS export** ([dropped](#phase-6-results)): add position export, then animation export.
7. **Tutorial refactoring:** simplify all the tutorials as described [below](#tutorial-refactoring). [Done](#refactored-tutorials) before phase 4.

### Phase 1 draft

Written and approved on 2026-12-23. The declarations are now [xaos.d.ts](../../types/xaos.d.ts). The [Julia tutorial](../../crates/xaos-desktop/assets/tutorials/an-introduction-to-fractals/julia-set.xaos) has replaced the converted one.

- **Length:** the tutorial has 214 lines. The converted one has 309 when each caption is in English only, and 897 with all languages.
- **Same picture:** a temporary adapter ran the draft on today's API. Both versions gave 648 frames at 240×160 and 4 frames per second. 319 were identical, and in the others at most 0.15% of the pixels differed by more than 16 levels.
- **Not tested:** the adapter used today's easing in place of ramps, and nothing has checked the declarations with a TypeScript compiler, since none is installed.
- **Left out:** a scene that the original replaces before drawing it, and `(range 65536)`, which means the default adaptive guessing.

**Translations** are no longer in the tutorials. They are looked up by the English text, see [loose end 12](loose-ends.md#12-tutorial-translations-bury-the-scripts).

### Phases 2 and 3 so far

| Part | Status |
| --- | --- |
| Encoder, decoder, merge and detection in `xaos-core` | Built. The format matches the draft, except that `interpolation` belongs only to `palette` and `maxIterations` can't exceed `automaticIterations.max` |
| New API | Built. The [old calls are gone](#old-calls-removed). The differences from the draft are [below](#differences-from-the-draft) |
| One loader, Save Position, PNG metadata, resume check | Built |
| Bundled examples and icon scene | Converted from the old JSON once, ahead of the importer. Centers moved by at most 1.4e-31 of the view's width |
| Old JSON format, `loadScene`, `toSceneJson` | Removed |
| Recordings | Built. A recording starts with every setting, then has only what changed. Movement becomes morphs |

- **Checks (2026-12-23):** `check`, `lint`, `web-check`, `web-build` and `smoke` pass. The maintainer confirmed on desktop that saving, reopening, undo, a pasted position with a morph, and dropping PNGs and tutorials work. In the browser, positions open and scripts are refused with a message.
- **Dry run:** the pass that finds a script's length now uses a real session, so scripts that read the scene take the same path as during playback. All 29 tutorials keep their length.
- **Fixed on the way:** after `await xaos.morphView(…)`, `getView` returned the view of the frame before the morph ended.

**Second part (2026-12-23), automated results:**

- **Same tutorials:** the settings, lines and captions of all 29, read every 0.37 seconds, are the same before and after. The one intended difference is in `julia` and `fractal`, where a square now glides into the corner of the screen instead of jumping there.
- **Recordings:** one that is played over a session with another formula, filter and palette ends with the recorded settings. This fixes the recorder problems [below](#problems-this-fixes).
- **Easing:** ramps match the original's formula, calculated by hand. They haven't been compared with the running program.
- **Regression found this way:** nine converted `setPalette({ cycleSpeed })` lines set a speed without starting to cycle, but in the new API a speed starts it. Those lines now also pass `cycleEnabled: undefined`, which selects the old call.

- **Checks:** `check`, `lint`, `web-check`, `web-build`, `smoke` and `docs` pass.
- **Declarations (2026-12-24, TypeScript 7.1.2):** they compile in strict mode, with and without browser types. All 150 declared values that were tried in `setScene` are accepted, the declared methods are the ones the program has, and `getScene` returns what is declared. The type `Text` clashed with the browser type of that name, which editors load by default, so it is now `LocalizedText`. The tutorials aren't fully type-safe: TypeScript reports strings in their tables of settings as too general.
- **Not tested yet:** recording and replaying in the studio by hand.

#### Differences from the draft

- Points can't be given in pixels. XaoS has no such mode, and the picture would depend on the size of the window.
- `setJuliaPreview` throws while the main picture is a Julia set, and `morphJulia` throws if there is no seed to start from.
- A zoom that is coasting after `stopZoom` ends with the script.
- `reset()` keeps captions and lines. `overlay.clear()` removes them.

### Old calls removed

Removed on 2026-12-23: every call that [xaos.d.ts](../../types/xaos.d.ts) doesn't declare, the global `t` and `ease`, the old easing names, and the old arguments of `setZ0Offset`, `setColoring`, `setPalette`, `addLine`, `morphTo` and `notify`. Old arguments now throw an error that names the wrong setting. Scripts and recordings made with the old calls no longer run.

The importer needs three functions that only the old calls used, so they are still in the session: `reset_full_state`, `set_formula_preserving_bailout` and `set_mode_preserving_viewport`. They have the exact behavior of XaoS.

**Checks:** `check`, `lint`, `web-check`, `web-build`, `smoke` and `docs` pass. All tutorials play to the end without the old calls. The studio hasn't been tried by hand since.

### Tutorial changes

The section is in [animations.xaos](../../crates/xaos-desktop/assets/tutorials/shared/animations.xaos), which three tutorials play.

Done on 2026-12-24:

- **On-screen code:** a short `setScene`, the same call plus a `morphView` that zooms out, and the reverse. The script runs the text it shows, so the picture always matches. The listings stay for 5 or 6 seconds, because they take longer to read than the old commands.
- **Changed captions:** animations are JavaScript, positions can be pasted into scripts, more positions are in the Examples tab, and files from older versions of XaoS can be opened.
- **Translations:** the five changed captions are machine-written in all 28 other languages. Native speakers haven't reviewed them.

**Checked:** the tutorials test plays all of them and finds every translation. Rendered at 640×480, the listings fit, and so do the new captions in every language. It hasn't been watched in the studio.

### Phase 4 results

Built on 2026-12-23: `xaos_files/` in the core, opening in the file dialog, by drag-and-drop and in every command, and `xaos-rs convert`. The maintainer tried it by hand the same day and it looked good.

**Examples:** the importer was run on all 173 `.xpf` files and compared with the bundled positions. Of the 159 bundled ones, 158 have identical settings, and in one an angle differs in the 14th digit. So the bundled files stayed as they are. The other 14 use typed formulas and are refused. The icon scene doesn't come from an `.xpf` file.

**Animations:** all 36 `.xaf` files import and play to the end. The only command that is lost is the typed formula in `iter.xaf`, which `new40.xaf` includes. The largest, `features.xaf`, imports in 0.02 seconds. 23 were compared with frames from XaoS, as described for the [tutorials](#refactored-tutorials):

| Animation | Clearly different frames | Reason |
| --- | --- | --- |
| `classic`, `pert`, `power`, `phoenix`, `truecol`, `trice`, `newton`, `intro`, `escape`, `dimension`, `incolor` | 0 | For `incolor`, see below |
| `mset`, `julia`, `barnsley`, `magnet`, `octo` | 1, 3, 4, 13, 16 | Same as in the refactored tutorials |
| `filter`, `plane` | 21 of 573, 22 of 1,071 | The same places as in the refactored tutorials |
| `palette`, `outcolor` | 47, 61 | Same as in the refactored tutorials |
| `anim`, `other` | 76 of 526, 87 of 548 | Recorded zooms and color cycling, a moment apart |
| `new40` | 378 of 492 | Typed formula |

**Learned on the way:**

- `wait` takes XaoS at least one frame. At 4 frames per second, `other` falls 26 frames behind, so the comparison needs a wider window than for the tutorials.
- Waiting for a movement without duration costs a frame here. `dimension` has 1,796 of them and first took three times too long. The scripts no longer wait for those.
- Zooms and color cycling leave a view or palette position that the script can't know. The next `view` is then written even if it has the same numbers as before.

**Fixed on the way:** two scenes of `incolor` had other colors than in XaoS. In the `absdiff` inside coloring, XaoS overwrites the real part of the parameter by mistake (`formulas.cpp`, `incolor_output`, case 4). The rewrite had corrected this on purpose, and now does the same as XaoS. None of the 584 frames differ clearly now, down from 25. A flag for exact XaoS behavior was considered and not added, since this was the only such correction.

**Not done:** uneven ramps haven't been compared separately, and `clearline`, `moveview`, `speedup` and `palettecolors` are only covered by tests or by reading XaoS's code, since no bundled file uses more than `speedup`.

### Phase 6 results

Built on 2026-12-23 and removed on 2026-12-24, before it was merged. The maintainer found that exported files came with too many caveats:

- Palettes that XaoS lacks were reduced to 31 colors, and color cycling limited the picture to 256.
- Automatic iterations became a fixed limit. Filter settings, sizes and transparency were lost.
- The Burning Ship had to become a typed formula, and easings that XaoS lacks became steps of 0.2 seconds.

The export itself worked. All 159 bundled examples came back the same, except for the last digit of one angle. Of 24 original animations that were imported, exported and rendered by XaoS, 16 had no clearly different frames.

**Kept from this phase:**

- **PNGs saved by XaoS** can be opened. XaoS keeps the position as `.xpf` commands in the `Metadata` text. One saved by XaoS 4.3.8 opened with the right formula and view.
- **Old coloring numbers:** a caption that mentions an old version of XaoS no longer changes the colors of a newer file.

**Bug in XaoS:** since 4.3.3, saved positions and PNGs lose the outside coloring mode. The `!=` that compares two modes in `src/include/fractal.h` returns `==`, so `outcoloring` is written only when it's the default. The importer can't recover the mode.

### Refactored tutorials

Done on 2026-12-23, ahead of the importer at the maintainer's request. The 29 tutorials have 4,849 lines instead of 25,691. Files are named after the menu, in a folder for each group. They keep their ids, which commands and title translations use.

**Compared with the original:** XaoS rendered each `.xaf` without captions at 240×160 and 4 frames per second, or 25 for the recorded mouse movements. The new scripts were rendered the same way with captions off, and matched to those frames allowing for small differences in time. No frame of `intro`, `dimension`, `escape`, `power`, `newton`, `phoenix`, `pert` and `classic` differs clearly (22 levels RMS). For the others, side-by-side pictures show the same scenes and movements.

**Renderer differences, fixed on 2026-12-23:** the comparison showed where the rewrite drew things differently. These now follow XaoS:

- **Emboss, edges, stereogram and motion blur** use XaoS's calculations. Emboss and stereogram ignore the palette, and edges follow the coloring mode.
- **The limited palette** has 256 entries without blending, also for presets and custom gradients. The inside color is the first color of a random palette.
- **The default palette** has the full 65,534 entries, which changes the colors of `smooth log` and of negative positions.
- **`potential`** handles points that escape at once like XaoS on ARM processors.
- **Manual iteration limits** can be up to 2,000,000, so the smooth log picture uses 100,000 again, and `new30` uses 1,000,000.
- **Exported animations** show the Julia preview.

| Tutorial | Frames | Clearly different before | After | What remains |
| --- | --- | --- | --- | --- |
| `filter` | 573 | 234 | 22 | Moments when the resolution changes |
| `outcolor` | 1,280 | 96 | 61 | Color cycling, and 35 frames that XaoS draws black |
| `palette` | 471 | 53 | 47 | Color cycling |
| `magnet` | 386 | 18 | 13 | `smooth` coloring, see below |
| `julia` | 622 | 4 | 3 | Timing |
| `barnsley` | 219 | 6 | 4 | Timing |

`octo`, `other`, `plane` and `mset` have 16, 109, 21 and 1 such frames, about as many as before. The causes are color cycling, and zooms that are a moment apart.

**Differences that remain:**

- Color cycling drifts, since XaoS counts frames and the rewrite uses time. This is intended.
- The tutorials don't mention XaoS's interlace, palette emulator and true color filters. [Dynamic resolution](../algorithms.md) replaces the first, and the other two worked around the displays of the time. The note about setting the screen size for stereograms names the "Eye Sep" setting instead of a command-line option of the original, with new machine translations.
- The perturbation tutorial glides to the perturbed Mandelbrot set in about 4 seconds. XaoS draws three values in between as fast as it can, which is too quick to see now.
- Slideshows show each still picture for 3 seconds (maintainer, 2026-12-24). XaoS mostly shows them for 2, and the galaxy in `mset` for 1. Quick sequences of iteration limits, captions that set their own reading time, and stops before or after a zoom keep XaoS's timing.
- `smooth` coloring of `magnet` and `magnet2` gives other colors where points converge. XaoS uses constants meant for escaping points there, which moves the colors by about 3 entries. The fraction stored with each sample can't hold that.
- `new40` shows a user formula in XaoS, which this branch can't, so it zooms into the Mandelbrot set as before.
- Emboss combined with edge detection raises only the edges. No tutorial uses this, so it wasn't compared.

**Changed on the way:**

- **`xaos-2` palettes** wrap bright colors around as XaoS does. They used to be cut off at the brightest value. This changes the colors of 44 bundled examples. The comparison above already used the wrapped colors.
- **Easing:** morphs run at constant speed unless the original asks for ramps. The converted scripts eased all of them.
- **Reading time:** `readingTime` counts letters as XaoS does: a dash counts as 3, a full stop as 2, and spaces and other punctuation as none.
- **`playTutorial(name)`** is new. It plays a bundled tutorial inside a script, and makes the playlists possible. The progress bar and seeking cover the whole list. Finding the length of the longest one takes 44 ms in a release build.
- **Recorded mouse movements** are a few morphs that stay within 4% of the view's width.
- **Black captions** in `mset`, `phoenix` and `escape` are white here, because captions have a dark panel.
- **Koch curves, trees, boxes and the orbit** are calculated. Only the random coastline is a list of points.
- **`kochCurve` is repeated** in three tutorials, and the box in three others. This keeps every file complete, and is little code.

**Tests:** new ones cover the palettes, `potential`, emboss, edges, motion blur, iteration limits and the Julia preview. The stereogram is only tested for tiles matching a full picture, and was compared with XaoS above. All 29 tutorials play to the end without an error, and every caption they show has all translations.

### Tutorial refactoring

This was the plan. The 29 converted tutorials have 25,691 lines, because XaoS's language had no loops, conditionals or functions. Counts are from 2026-12-23. The line counts of single tutorials below were taken before the translations moved out, when the total was 49,420:

| Repetition | Evidence | Replace with |
| --- | --- | --- |
| Combined tutorials copy the individual ones | `fractal`, `features`, `fmath` and `otherfr` have 22,816 lines and contain 23 other tutorials, complete except for a final cleanup line | Playlists: a menu entry that plays several tutorials in order, plus any introduction of its own |
| `new30` shares most of its content with `features` | About three quarters matches | Shared sections, if a playlist can't express it |
| Geometry is listed line by line | `dimension`, `intro` and `escape` have 3,678 `addLine` calls, such as each edge of a Koch curve | Loops and recursive functions |
| Similar pictures are set up one by one | Coloring modes, planes and palettes | A loop over a list of settings and captions |
| Recorded mouse movements | `new40` and `anim` have many views and zoom targets a few hundredths of a second apart | One `morphView`, where it looks as good |

Work in this order:

1. **Playlists first.** They remove many of the lines without changing any tutorial. Seeking and the progress bar must work across the whole list, and each tutorial must start from a known state.
2. **Geometry**, starting with `dimension`.
3. **Lists of settings**, then recorded movements one at a time.

Tutorials can define their own functions where a step has a clear name, such as `addBox(center, radius)` in the draft or `kochCurve(from, to, depth)`. A function that several tutorials need is a sign that the API lacks something, so consider adding it there before copying it.

Keep the scripts readable, since they also teach the API. Prefer a few plain lines over a clever loop or a function used once, and don't merge captions that only look alike.

## Problems this fixes

Found by reading the code on 2026-12-23. The first three are fixed:

- The [recorder](../../crates/xaos-core/src/scripting/recorder.rs) wrote `outTruecolor` and `inTruecolor`, but the runtime reads `outTrueColor` and `inTrueColor`. Recordings lost the true-color choice without an error.
- Recordings omitted custom gradients, palette interpolation, the iteration multiplier and detailed filter settings.
- Recordings didn't turn off filters that are already on during playback.
- Converted tutorials ease morphs that the original runs at constant speed.

## Testing and verification

- **Round trip:** every setting survives saving and loading, including user formulas, Julia seeds, custom gradients, each filter and spans down to `1e-250`.
- **Independence:** a saved file gives the same scene when loaded over the defaults and over a session where every setting differs.
- **Merge:** each single-key dictionary changes only that setting, and an invalid one changes nothing.
- **Parity:** a position gives the same state when opened and when pasted into `setScene`.
- **Detection:** positions, scripts, empty files, and files with spaces or a byte order mark at the start open correctly under each extension. Broken positions are never run as scripts.
- **Undo and reset:** loading a scene is one step, and `reset()` matches a new session.
- **Import, before deleting the converter:** all 173 examples give the same state as today's JSON. Each tutorial has the same state at every pause and the same length, except for the listed fixes.
- **Refactoring:** play each tutorial before and after on the virtual clock and compare the scene, lines and captions at a fixed frame rate. They must match within the rounding of the original coordinates. List intended differences, such as replaced mouse movements, and have the maintainer watch those.
- **Malformed input:** broken, deeply nested or endlessly including files fail with an error.
- **Completeness:** changing any setting that affects the image changes the encoded dictionary, so a new setting can't be forgotten.
- **Old files:** `.xaos.json` scenes and old PNGs are refused with the intended message.
- **Commands:** `./dev check`, `./dev lint`, `./dev web-check`, `./dev web-build`, `./dev smoke` and `./dev docs`.
- **Manual:** save a position, paste it into `setScene` with a `morphView` after it, and open both. Watch the tutorial section in all three files, and compare a tutorial that uses `smoothmorph` with the original.

## Outside this plan

- Running scripts in the browser belongs to the [browser plan](browser-platform.md#remaining-work).
- Installable packages and registering file types with the operating system.
- Position URLs keep their format.
- The JS Console doesn't accept XaoS commands.
