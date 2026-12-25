# User formula follow-ups

- **Date:** 2026-12-24
- **Status:** Planned (nothing here is started)
- **Baseline commit:** `bcad8e7` on `user-formula-compiler`
- **Scope:** What the [review of the formula branch](complete/user-formula-compiler.md#review-before-merging) found in the code that carries a user formula through files, links, scripts and the interface. None of it blocks the merge.

## Contents

- [How to work from this plan](#how-to-work-from-this-plan)
- [Decisions the maintainer has to make](#decisions-the-maintainer-has-to-make)
- [Imported XaoS files](#imported-xaos-files)
- [Links](#links)
- [Errors lose their place](#errors-lose-their-place)
- [Thumbnails on the interface thread](#thumbnails-on-the-interface-thread)
- [The name of the user formula](#the-name-of-the-user-formula)
- [Editor details](#editor-details)
- [Duplicated code](#duplicated-code)
- [Smaller items](#smaller-items)
- [Deferred from the formula compiler](#deferred-from-the-formula-compiler)
- [Checks](#checks)

## How to work from this plan

The rules in the [merge fixes](complete/user-formula-compiler.md#how-to-work-on-the-fixes) apply here too: test first, record results under each item, don't widen the scope, and leave window testing to the maintainer.

Two things differ:

- **Every finding here is graded "reported".** A second agent read the code and reported it, and the reviewer did not check it. Start each item by confirming the finding in the source at the current commit. If it doesn't hold, write that under the item and move on.
- **Some items need a decision first.** They are listed in the next section. Don't pick an answer yourself. Do the items that need no decision and ask about the rest.

Line numbers refer to the baseline commit. The items are independent and are listed with the most consequential first.

## Decisions the maintainer has to make

| Question | Options | Reviewer's suggestion |
| --- | --- | --- |
| A XaoS file whose `usrform` doesn't compile: open it or refuse it? | Open it with the default user formula and a warning, as the branch does. Or refuse the file, as `main` did | Keep the last formula that compiled and warn, which is what XaoS does. If none compiled, refuse |
| A link with `formula=user` and no `expr`: draw the default formula or report an error? | Draw the default silently, as now. Or fail, as scenes do | Fail, so links and scenes follow one rule |
| A hand-written link with `+` in `expr`: space or plus? | Keep decoding `+` as a space, the usual rule for links. Or keep `+` as it is inside `expr` and `init` | Keep the usual rule. Document that `+` must be written as `%2B` |
| Should the history panel show the text of each formula edit? | "User Formula" for every row, as now. Or the text, shortened | Show the shortened text |
| Should the last user formula survive a restart? | Lost when the app closes, as now. Or saved in the preferences | Leave it, unless you miss it in use |

## Imported XaoS files

**Where:** [import.rs](../../crates/xaos-core/src/xaos_files/import.rs).

- **A bad formula becomes a different picture.** `(formula 'user)` selects the stored default text. If the `usrform` that follows fails to compile, for example because it uses a function XaoS accepts and this compiler doesn't, or because it is longer than 1,024 bytes, the failure becomes a warning (`set_user_formula`, line 843, and the dispatch near line 508). The file opens showing `(abs(re(z))+i*abs(im(z)))^2+c` at the file's view. The test `user_formulas_are_imported` asserts this behavior, so it was chosen. `main` refused such files. This is the first decision in the table above.
- **`(initstate)` doesn't reset the stored formula.** The importer starts with the default formula and a blank initial value (line 425), and `initialize` (line 787) leaves that pair alone. In XaoS, `uih_initstate` parses the default formula and the initial value `0` again (`XaoS/src/ui-hlp/ui_helper.cpp`, near lines 2169 and 2170). An animation with `(usrform "A") … (initstate) (formula 'user)` would show `A` here and the default formula in XaoS.
- **The default initial value may differ from XaoS.** A file with `usrform` and no `usrformInit` gets a blank initial value here and, by the source, `0` in XaoS. The comment at line 424 says XaoS leaves an empty initial value out of files, but ten files under `XaoS/examples` write `(usrformInit "")` explicitly.

**Steps:**

1. Confirm the three findings against the importer and the XaoS source. The `XaoS/` checkout is optional and read-only. If it is missing, ask the maintainer and don't guess.
2. For the initial value, find which example files have a `usrform` without a `usrformInit`. The second agent found `adammaj1/parjulia1.xpf` and `parjulia2.xpf`. Render each with a blank initial value and with `0`, using `target/release/xaos-rs render-image`, and show both pictures to the maintainer. The maintainer knows XaoS and can say which is right. When in doubt, the project's rule is to match XaoS.
3. Fix `initialize` to reset the stored pair to what XaoS resets it to, with a test that an animation containing `(initstate)` between two uses of the user formula ends on the default text.
4. Apply the decision about files with a bad formula, and change `user_formulas_are_imported` to match.

**Done when:** `./dev test xaos_files` and `./dev test bundled_assets` pass and the 14 bundled examples with user formulas render as before. Compare their images before and after with `render-image`.

## Links

**Where:** [position_url.rs](../../crates/xaos-core/src/nav/position_url.rs) (line 470) and `Formula::from_stored` in [fractal/formula.rs](../../crates/xaos-core/src/fractal/formula.rs) (line 45).

- **`?formula=user` without `expr`** draws the default user formula and reports nothing. A scene with `"formula": "user"` is an error.
- **`expr` or `init` without `formula=user`** are ignored, so the link draws the Mandelbrot set.
- **`expr` without `init`** gets the initial value `0`. The importer uses a blank one for the same situation.
- **A hand-written `+`** decodes to a space, so `expr=z^2+c` becomes `z^2 c` and fails with "missing operator". Links that the app writes are not affected, because it writes `%2B`.

**Steps:** apply the decisions in the table. Then add tests beside `scenes_and_links_keep_the_text_of_a_user_formula` for each case above, asserting either the chosen result or an error whose message names the missing or surplus part. If `+` keeps its usual meaning, add a sentence to the [user guide](../user-guide.md) where bare `?formula=…` strings are described.

**Done when:** `./dev test position_url` and `./dev test formula` pass.

## Errors lose their place

**Where:** `decode_formula` in [scene/dictionary.rs](../../crates/xaos-core/src/scene/dictionary.rs) (line 563) and `Formula::from_stored`.

A `FormulaError` knows which of the two texts failed (`field`) and the byte range (`span`). Both callers turn it into a string and report it against the whole formula. A script that calls `xaos.setScene({ formula: { expression: "z^2+c", initial: "c/" } })` is told "formula: the formula is incomplete", which blames the wrong text.

**Steps:**

1. In `decode_formula`, report the error on the `expression` or `initial` node according to `field`, so the message names the right setting.
2. Add the position to the message where it helps, for example the offending piece of text from `span`.
3. Do the same for links in `from_stored`, naming `expr` or `init`.
4. Add a test for each path with a mistake in the initial value.

**Done when:** `./dev test scene` and `./dev test scripting` pass, and the message for the example above names `formula.initial`.

## Thumbnails on the interface thread

**Where:** `warm_thumbnails` in [formula_section.rs](../../crates/xaos-desktop/src/gui/inspector/formula_section.rs) (line 121), which calls `render_formula_thumbnail` in [julia_preview.rs](../../crates/xaos-core/src/fractal/julia_preview.rs) (line 73).

The thumbnail of the active user formula is drawn on the interface thread, on one thread, without a way to cancel, at up to 512×384 pixels and 64 iterations. It is drawn again on every Apply and whenever the Inspector changes width, and also when the User card is filtered out of view. A formula at the limit of 256 operations that stays bounded costs about 67,500 pixels × 64 iterations × 256 operations for a 300×225 thumbnail, roughly a billion interpreter operations in one frame. The second agent estimated several seconds of frozen interface with transcendental functions, and did not measure it. In the browser this is the main thread. Such a formula can arrive in a link or a scene from someone else. The Julia Explorer preview (`gui/app.rs`, line 1395) has the same exposure and is older than the branch.

**Steps:**

1. Measure first. Build the slowest formula the limits allow, for example a sum of 80 `sin` terms with a small coefficient so that orbits stay bounded, and time `render_formula_thumbnail` at 300×225 in a release build. Record the time here. If it stays under about 30 ms, close this item with that number.
2. If it is slow, pick the simplest remedy that brings the worst case down, and measure again:
   - **Skip it when unseen:** don't draw the thumbnail while the User card is filtered out.
   - **A time budget:** draw the thumbnail in slices of rows across frames, as the first-time warm-up already spreads the built-in thumbnails over frames.
   - **A worker:** use the `RenderWorker` that the scene gallery and bookmark thumbnails use. This is the most code, and it must also work in the single-threaded browser build.
3. Give the maintainer a scene with the slow formula and steps to try in the window and in the browser.

**Done when:** the worst-case time is recorded before and after, and `./dev web-check` and `./dev web-build` pass.

## The name of the user formula

"User Formula" is translated through the key `formula-user-name` in two places, the gallery (`formula_section.rs`, line 83) and the heads-up display (`gui/hud.rs`, line 222). Four places show the English `display_name` instead:

- the status overlay (`gui/app.rs`, line 1489)
- the history list (`gui/inspector/history_section.rs`, line 106)
- the default name of a new bookmark, which is saved in the preferences (`gui/inspector/bookmarks_section.rs`, line 118)
- the history labels "Formula: User Formula" and "Edit Formula", written in the core (`nav/session.rs`, lines 1338 and 1307)

The labels around those four are English already, so this matches existing practice. Loose end 6 in [loose ends](loose-ends.md#6-some-messages-are-english-only) covers English-only messages in general.

**Steps:**

1. Move the name lookup into one helper in the desktop crate and use it in the gallery, the heads-up display, the status overlay and the history list. That also removes the duplicated special case from the first two.
2. Leave the labels written by the core and the saved bookmark name, unless loose end 6 has settled how the core's labels get translated.
3. If the maintainer chose to show the text of formula edits in the history panel, use the formula's text there, shortened to fit.

**Done when:** `./dev test i18n` passes and the maintainer has steps to see the name in a non-English locale.

## Editor details

**Where:** [formula_editor.rs](../../crates/xaos-desktop/src/gui/inspector/formula_editor.rs). The editor compiles only on Enter or Apply, never per keystroke or per frame, which is right.

- **Whitespace makes a false edit (line 126).** `apply` trims the text, and formulas compare by text. A scene whose formula is `" z^2+c"` and that is applied unchanged creates an "Edit Formula" undo step and a full recalculation. Fix: compare the trimmed draft with the trimmed active text before applying.
- **An unapplied draft isn't marked (line 114).** A draft with an error, or one never applied, survives leaving the user formula and coming back. Nothing shows that the fields differ from what is drawn. Fix: show a small "not applied" mark when the drafts differ from the active formula.
- **Several errors share one message (lines 205 and 252).** `TooLong`, `TooDeep` and `TooComplex` are shown with one text, and `UnsupportedFunction` is shown as "Unknown function", though the compiler tells them apart. Fix: one key each, in all 29 locale files. Read [how to add interface text](../development.md#add-interface-text-or-a-locale) before touching `locales/`, and never run `tools/import_xaos_i18n.py` against it.
- **A test asserts less than it reads (line 381).** `assert!(A && B || C)` passes for any message when `C` holds, including an empty one. Add the parentheses that were meant and make sure it still passes.
- **The fields have no length limit.** A very long paste is copied and hashed every frame until it is rejected. Set the limit of the text fields to `MAX_SOURCE_LEN`.
- **The list of functions that zoom deep is written out in the hint (line 44) and in 29 locale files.** It matches `supports_deep_zoom` today and must be edited in 29 files when the compiler learns a function. Consider a hint without the list, or one that takes the list as an argument.

**Done when:** `./dev test formula_editor` and `./dev test i18n` pass.

## Duplicated code

Rough sizes from the second agent.

| Where | What | Lines saved |
| --- | --- | --- |
| `Formula::from_stored` (`fractal/formula.rs`, line 45) and `decode_formula` (`scene/dictionary.rs`, line 563) | Both mean "a built-in formula by name, or else a user formula with a default initial value", with different rules for the name `user`. One function with the rule chosen under [links](#links) | about 12 |
| `formula_section.rs` (line 83) and `hud.rs` (line 216) | The same special case for the name of the user formula. Solved by the helper under [the name of the user formula](#the-name-of-the-user-formula) | about 8 |
| `formula_compiler/error.rs` and `formula_editor.rs` (lines 191 to 274) | English messages in the core and a translated table in the editor. Both are needed, but they have drifted: one shows `{3,2}` and the other `[3;2]`. Add a test that every error kind has a key and that the English text of each key equals the core's | none, but stops the drift |
| The tests in `export/tiled.rs` (lines 508 to 598) | Two new tests repeat about 25 lines of setup. A shared helper | about 25 |

## Smaller items

- **`Formula::meta` scans the formula on every call.** For a user formula it calls `supports_periodicity` (`formula_compiler/mod.rs`, line 167), which walks the operations three times. The history list, the gallery and the heads-up display call `meta` every frame for a name. Compute the answer once in `UserFormula::compile` and store it, as `mirrors` and `deep_zoom` already are.
- **The remembered formula is lost on restart.** It isn't in the preferences. See the decisions table.
- **`selectFormula` in scripts always resets the bailout,** and the studio does so only with smooth coloring. `main` behaves the same for built-in formulas, so this is recorded and not a task.

## Deferred from the formula compiler

The [formula compiler plan](complete/user-formula-compiler.md) was archived with two items open. Neither blocks anything.

- **Wider vectors on x86-64:** [step 6](complete/user-formula-compiler.md#wider-vectors-on-x86-64-step-6) needs an x86-64 machine to measure on.
- **Native code:** [deferred](complete/user-formula-compiler.md#native-code) on 2026-12-23 because the interpreter is fast enough. The [code generator bakeoff](complete/user-formula-compiler.md#code-generator-bakeoff) records the options if it comes back.

## Checks

For each item, the tests named under it. Before handing the plan back: `./dev check`, `./dev lint`, `./dev web-check`, `./dev web-build`, `./dev test bundled_assets`, `./dev test scripting`, `./dev test i18n` and `./dev docs`. Record the results at the end of this file and update the status line.
