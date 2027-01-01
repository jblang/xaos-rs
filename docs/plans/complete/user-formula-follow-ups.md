# User formula follow-ups

- **Date:** 2026-12-24
- **Status:** Completed (2026-12-25). Four items moved to the [loose ends](../loose-ends.md): [16](../loose-ends.md#16-parjulia-needs-a-decision-on-its-initial-value) the initial value after `(initstate)`, [17](../loose-ends.md#17-the-julia-explorer-preview-can-freeze-the-interface) the Julia Explorer preview, [18](../loose-ends.md#18-saved-formulas-freeze-the-examples) the frozen list of examples and [19](../loose-ends.md#19-the-tiled-export-tests-repeat-their-setup) the tiled-export tests
- **Baseline commit:** `bcad8e7` on `user-formula-compiler`
- **Scope:** What the [review of the formula branch](user-formula-compiler.md#review-before-merging) found in the code that carries a user formula through files, links, scripts and the interface. None of it blocks the merge.

## Contents

- [How to work from this plan](#how-to-work-from-this-plan)
- [Decisions the maintainer has to make](#decisions-the-maintainer-has-to-make)
- [Imported XaoS files](#imported-xaos-files)
- [Links](#links)
- [Errors lose their place](#errors-lose-their-place)
- [Thumbnails on the interface thread](#thumbnails-on-the-interface-thread)
- [Saved user formulas](#saved-user-formulas)
- [The name of the user formula](#the-name-of-the-user-formula)
- [Editor details](#editor-details)
- [Duplicated code](#duplicated-code)
- [Smaller items](#smaller-items)
- [Deferred from the formula compiler](#deferred-from-the-formula-compiler)
- [Checks](#checks)

## How to work from this plan

The rules in the [merge fixes](user-formula-compiler.md#how-to-work-on-the-fixes) apply here too: test first, record results under each item, don't widen the scope, and leave window testing to the maintainer.

Two things differ:

- **Every finding here is graded "reported".** A second agent read the code and reported it, and the reviewer did not check it. Start each item by confirming the finding in the source at the current commit. If it doesn't hold, write that under the item and move on.
- **Some items needed a decision first.** The maintainer made them on 2026-12-24. They are recorded in the next section.

Line numbers refer to the baseline commit. The items are independent and are listed with the most consequential first.

## Decisions the maintainer has to make

| Question | Decision |
| --- | --- |
| A XaoS file whose `usrform` doesn't compile: open it or refuse it? | Refuse the file, as `main` did |
| A link with `formula=user` and no `expr`: draw the default formula or report an error? | Report an error, as scenes do |
| A hand-written link with `+` in `expr`: space or plus? | Keep decoding `+` as a space. Document that `+` must be written as `%2B` |
| Should the history panel show the text of each formula edit? | Yes, shortened to fit |
| Should the last user formula survive a restart? | Go further: divide the gallery into built-in and user formulas, let the user save formulas with a thumbnail each, and ship good examples. See [saved user formulas](#saved-user-formulas) |

## Imported XaoS files

**Where:** [import.rs](../../../crates/xaos-core/src/xaos_files/import.rs).

- **A bad formula becomes a different picture.** `(formula 'user)` selects the stored default text. If the `usrform` that follows fails to compile, for example because it uses a function XaoS accepts and this compiler doesn't, or because it is longer than 1,024 bytes, the failure becomes a warning (`set_user_formula`, line 843, and the dispatch near line 508). The file opens showing `(abs(re(z))+i*abs(im(z)))^2+c` at the file's view. The test `user_formulas_are_imported` asserts this behavior, so it was chosen. `main` refused such files. The maintainer decided to refuse them again.
- **`(initstate)` doesn't reset the stored formula.** The importer starts with the default formula and a blank initial value (line 425), and `initialize` (line 787) leaves that pair alone. In XaoS, `uih_initstate` parses the default formula and the initial value `0` again (`XaoS/src/ui-hlp/ui_helper.cpp`, near lines 2169 and 2170). An animation with `(usrform "A") … (initstate) (formula 'user)` would show `A` here and the default formula in XaoS.
- **The default initial value may differ from XaoS.** A file with `usrform` and no `usrformInit` gets a blank initial value here and, by the source, `0` in XaoS. The comment at line 424 says XaoS leaves an empty initial value out of files, but ten files under `XaoS/examples` write `(usrformInit "")` explicitly.

*Confirmed at `7d04cce`:* `initialize` doesn't touch `user_formula`, and XaoS parses `USER_FORMULA` and `"0"` in `uih_initstate`. Only `adammaj1/parjulia1.xpf` and `parjulia2.xpf` have a `usrform` without a `usrformInit`. `Hubicka/julia5.xpf` mentions `usrform` only in a comment.

**Steps:**

1. Confirm the three findings against the importer and the XaoS source. The `XaoS/` checkout is optional and read-only. If it is missing, ask the maintainer and don't guess.
2. For the initial value, find which example files have a `usrform` without a `usrformInit`. The second agent found `adammaj1/parjulia1.xpf` and `parjulia2.xpf`. Render each with a blank initial value and with `0`, using `target/release/xaos-rs render-image`, and show both pictures to the maintainer. The maintainer knows XaoS and can say which is right. When in doubt, the project's rule is to match XaoS.
3. Fix `initialize` to reset the stored pair to what XaoS resets it to, with a test that an animation containing `(initstate)` between two uses of the user formula ends on the default text.
4. Refuse a file whose `usrform` or `usrformInit` doesn't compile, with an error that names the command and the compiler's message. Change `user_formulas_are_imported` to match.

**Done when:** `./dev test xaos_files` and `./dev test bundled_assets` pass and the 14 bundled examples with user formulas render as before. Compare their images before and after with `render-image`.

**Results (2026-12-25):**

- **Bad formulas:** the importer refuses a file when `usrform` or `usrformInit` fails (`REFUSED_ON_ERROR`), with `line N: usrform: …` and the compiler's message. `user_formulas_are_imported` asserts both commands.
- **`(initstate)`:** resets the text to the default formula, with a test. The initial value stays blank, pending the maintainer's answer below.
- **The initial value:** rendered `parjulia1.xpf` at 480×360 with a blank initial value and with `0`. Blank shows the intended parameter-plane Julia picture. `0` is all black, because the formula has no `c` and 0 is a fixed point. Current XaoS source would set `0` after `(initstate)`, so it would show black too. The files say "generated by XaoS 4.3" and were probably saved when the default was blank. **Waiting for the maintainer.**
- **Bundled examples:** reconverted the 14 `.xpf` sources with `xaos-rs convert` and compared them with the bundled scenes, ignoring `meta`. All 14 are identical, so their images can't have changed. `./dev test xaos_files` (22 passed) and `./dev test bundled_assets` pass.

## Links

**Where:** [position_url.rs](../../../crates/xaos-core/src/nav/position_url.rs) (line 470) and `Formula::from_stored` in [fractal/formula.rs](../../../crates/xaos-core/src/fractal/formula.rs) (line 45).

- **`?formula=user` without `expr`** draws the default user formula and reports nothing. A scene with `"formula": "user"` is an error.
- **`expr` or `init` without `formula=user`** are ignored, so the link draws the Mandelbrot set.
- **`expr` without `init`** gets the initial value `0`. The importer uses a blank one for the same situation.
- **A hand-written `+`** decodes to a space, so `expr=z^2+c` becomes `z^2 c` and fails with "missing operator". Links that the app writes are not affected, because it writes `%2B`.

**Steps:** `formula=user` without `expr` becomes an error. `+` keeps meaning a space. Decide the other two cases with the rule shared with scenes under [duplicated code](#duplicated-code): `expr` or `init` without `formula=user` should be an error too, and a missing `init` should mean `0`, as in XaoS. Add tests beside `scenes_and_links_keep_the_text_of_a_user_formula` for each case above, asserting either the result or an error whose message names the missing or surplus part. Add a sentence to the [user guide](../../user-guide.md), where bare `?formula=…` strings are described, saying that `+` must be written as `%2B`.

**Done when:** `./dev test position_url` and `./dev test formula` pass.

**Results (2026-12-25):** `decode_formula` in `position_url.rs` follows one rule with scenes. `formula=user` without `expr` is an error. So is `expr` or `init` with any other formula, or with none. A missing `init` means `0`. The test `links_and_scenes_follow_one_rule_for_user_formulas` covers each case. The user guide now says to write `+` as `%2B`.

*Correction to the finding:* `expr=z^2+c` doesn't fail. It decodes to `z^2 c`, which compiles as `z^2·c` (implicit multiplication), so a hand-written link silently draws another formula. The test asserts this.

## Errors lose their place

**Where:** `decode_formula` in [scene/dictionary.rs](../../../crates/xaos-core/src/scene/dictionary.rs) (line 563) and `Formula::from_stored`.

A `FormulaError` knows which of the two texts failed (`field`) and the byte range (`span`). Both callers turn it into a string and report it against the whole formula. A script that calls `xaos.setScene({ formula: { expression: "z^2+c", initial: "c/" } })` is told "formula: the formula is incomplete", which blames the wrong text.

**Steps:**

1. In `decode_formula`, report the error on the `expression` or `initial` node according to `field`, so the message names the right setting.
2. Add the position to the message where it helps, for example the offending piece of text from `span`.
3. Do the same for links in `from_stored`, naming `expr` or `init`.
4. Add a test for each path with a mistake in the initial value.

**Done when:** `./dev test scene` and `./dev test scripting` pass, and the message for the example above names `formula.initial`.

**Results (2026-12-25):** `FormulaError::describe` adds ", at character N" except for problems with the whole text, such as length or unbalanced parentheses. `Formula::from_text` returns the field with the message. Scenes report on `formula.expression` or `formula.initial`, and links name `expr` or `init`. The script in the example now reports "formula.initial: the formula is incomplete, at character 3", asserted in `set_scene_explains_mistakes_and_then_changes_nothing`. `Formula::from_stored` is gone. `Formula::built_in_named` and `Formula::from_text` replace it in the importer, scenes and links, which also covers the first row under [duplicated code](#duplicated-code).

## Thumbnails on the interface thread

**Where:** `warm_thumbnails` in [formula_section.rs](../../../crates/xaos-gui/src/gui/inspector/formula_section.rs) (line 121), which calls `render_formula_thumbnail` in [julia_preview.rs](../../../crates/xaos-core/src/fractal/julia_preview.rs) (line 73).

The thumbnail of the active user formula is drawn on the interface thread, on one thread, without a way to cancel, at up to 512×384 pixels and 64 iterations. It is drawn again on every Apply and whenever the Inspector changes width, and also when the User card is filtered out of view. A formula at the limit of 256 operations that stays bounded costs about 67,500 pixels × 64 iterations × 256 operations for a 300×225 thumbnail, roughly a billion interpreter operations in one frame. The second agent estimated several seconds of frozen interface with transcendental functions, and did not measure it. In the browser this is the main thread. Such a formula can arrive in a link or a scene from someone else. The Julia Explorer preview (`gui/app.rs`, line 1395) has the same exposure and is older than the branch.

**Steps:**

1. Measure first. Build the slowest formula the limits allow, for example a sum of 80 `sin` terms with a small coefficient so that orbits stay bounded, and time `render_formula_thumbnail` at 300×225 in a release build. Record the time here. If it stays under about 30 ms, close this item with that number.
2. If it is slow, pick the simplest remedy that brings the worst case down, and measure again:
   - **Skip it when unseen:** don't draw the thumbnail while the User card is filtered out.
   - **A time budget:** draw the thumbnail in slices of rows across frames, as the first-time warm-up already spreads the built-in thumbnails over frames.
   - **A worker:** use the `RenderWorker` that the scene gallery and bookmark thumbnails use. This is the most code, and it must also work in the single-threaded browser build.
3. Give the maintainer a scene with the slow formula and steps to try in the window and in the browser.

**Done when:** the worst-case time is recorded before and after, and `./dev web-check` and `./dev web-build` pass.

**Results (2026-12-25):**

- **Before:** `slowest_user_thumbnail` (ignored, run with `./dev test --release slowest_user_thumbnail -- --ignored --nocapture`) builds the most `sin(z+k)` terms the limit of 256 operations allows: 624 bytes, 254 operations. A 300×225 thumbnail at 64 iterations took 254–299 ms in a release build on the maintainer's Mac, all in one frame. At 512×384 it would be about three times that.
- **Remedy:** a time budget. `ThumbnailJob` in `julia_preview.rs` draws a thumbnail some rows at a time, and `render_formula_thumbnail` uses it in one go. The gallery draws one row at a time until 8 ms have passed in the frame, then continues in the next frame. Only cards that the category and search leave are drawn, which also covers "skip it when unseen". A slice-by-slice drawing equals one drawn at once (`a_thumbnail_drawn_in_slices_equals_one_drawn_at_once`).
- **After:** the slowest single row of a 512×384 thumbnail takes 8.1 ms, so a frame spends at most about 16 ms on thumbnails. A 4-row step took 27.8 ms, which is why the step is one row. `./dev web-check` and `./dev web-build` pass.
- **Replaced 2027-01-01:** the gallery draws its previews on a background thread like the other galleries, with the settings of the session ([previews](../ui-refinements.md#9-previews-of-planes-and-coloring-modes)). `ThumbnailJob`, `render_formula_thumbnail` and their tests are gone.
- **Not done:** the Julia Explorer preview, which is older than the branch, still draws on the interface thread.

## Saved user formulas

**Requested by the maintainer on 2026-12-24.** This is new work, not a review finding.

Today the gallery has one card for "the user formula", whose text is whatever was applied last, and that text is lost on restart. The gallery should have two groups:

- **Built-in:** the compiled formulas, as now.
- **User:** formulas the user saved, each with its own thumbnail, plus good examples that ship with the app. Clicking one selects it, like a built-in card. The editor still edits the active formula. A "Save" action adds it to the list under a name.

**Starting points:**

- [Bookmarks](../../../crates/xaos-gui/src/gui/inspector/bookmarks_section.rs) are already a named list saved in the preferences. Follow the same path. *Correction:* the browser saves no preferences, so there they last only for the page.
- The two tables under "Formulas to try" in the [user guide](../../user-guide.md) give 18 tested examples, with the initial value and a description for each. The eleven places in `assets/examples/for_review` show more.
- `warm_thumbnails` already keeps one texture per short name. It needs a key per saved formula instead of the single `"user"` key.

**The maintainer's answers (2026-12-24):**

1. **An entry holds** a name, the text, the initial value, a bailout and a view. Selecting it applies all of them.
2. **The shipped examples** can be renamed and deleted, and a "Restore examples" action brings them back. Their names are not translated.
3. **Scenes and links** carry the text, as now. A formula whose text and initial value match a saved entry selects that card.
4. **The heads-up display, history and bookmarks** show the saved formula's name. A formula with no saved entry shows the text, shortened.

**Depends on** [thumbnails on the interface thread](#thumbnails-on-the-interface-thread). With many user formulas in the gallery, every thumbnail is a cost the built-in ones don't have. Measure that first, and draw the user thumbnails within the warm-up budget or on a worker.

**Steps:** done as recorded below. Scripts can't list saved formulas, so the [JS declarations](../../../types/xaos.d.ts) are unchanged.

**Results (2026-12-25):**

- **Core:** `SavedFormula` in [config.rs](../../../crates/xaos-core/src/nav/config.rs) holds the name, expression, initial value, decimal center, span and bailout². `config.toml` stores them as `[[formulas]]` tables. A file without them gets the examples, `formulas = []` keeps an empty list, and an entry that doesn't compile is dropped. `SessionController::set_formula_at` selects a formula with its own view and bailout as one undo step. Tests: `saved_formulas_round_trip_and_start_with_the_examples`, `the_examples_compile_and_come_back_when_restored`, `a_saved_formula_brings_its_view_mode_and_bailout_in_one_undo_step`.
- **Examples:** 16 of the 18 formulas from the user guide's tables, all with a bailout² of 100. The logistic map and Magnet type 1 were removed on 2026-12-25 at the maintainer's request, because they are the built-in Lambda (in its default view) and Magnet 1. 11 formulas from the XaoS example files followed, one entry per formula, with the views and bailouts the importer reads: Alien, Butterfly, Circle, Skull (`dark.xpf` and `skullfrm.xpf`), Eyes, Heart, Helloween, Pentafrac, Warriormask, Parjulia and Diamond Eye. `burnship.xpf` is left out as the built-in Burning Ship. Eyes is a Julia set in its file. At first it was shown in the parameter plane. On 2026-12-25 the maintainer asked that a saved formula specify what a built-in formula specifies: a view with a width and a height, a bailout, and Julia mode with a seed. `SavedFormula` gained `span_y` and `julia`, `config.toml` gained `span_y`, `julia_re` and `julia_im` (an entry without them is square and in Parameter mode), and `set_formula_at` takes the mode. Eyes is now its file's Julia set with its file's view. Rotations, planes, palettes and filters stay out, as for built-in formulas. Their text is rewritten from sffe's style (`LOGN(5;Z^2)+C`, `POWD(SINH(POWD(Z;1.2));2.8)+C`, implicit products) to the usual one (`log(z^2)/log(5)+c`, `sinh(z^1.2)^2.8+c`). Renders of the old and new text at 320×240 match in every pixel for all eleven. The views were chosen from a contact sheet of renders. The Ricker map is centered at 9 with a span of 22, and the exponential map at 1 with a span of 10. The rest are centered at 0 or 1 with the spans in the guide.
- **Gallery:** a **Built-in** group and a **User formulas** group. The second holds the unsaved active or last user formula, if it isn't saved, then the saved ones. A name field and **Save** sit under the editor, and saving a formula that is already saved updates its view and bailout. Right-click a saved card to rename or delete it. **Restore examples** appears when an example is missing. Nine new keys are in all 29 locales.
- **Shared list:** `SavedFormulas` is shared like bookmarks. The app copies it into the preferences before saving them, and **Reset Defaults** keeps it.
- **Open: the saved list freezes the examples.** The first change to the list writes all of it to `config.toml`, and from then on that copy replaces the examples. Later fixes to the examples never reach it. On 2026-12-25 the maintainer's own `config.toml` held the 27 examples in sffe's style, written before the rewrite. The `[[formulas]]` tables were removed by hand, and a backup is in `config.toml.before-formulas`. Two fixes were proposed and not chosen: save only the user's changes and always take the examples from the app, or replace on load any entry whose text is an older example's.

## The name of the user formula

"User Formula" is translated through the key `formula-user-name` in two places, the gallery (`formula_section.rs`, line 83) and the heads-up display (`gui/hud.rs`, line 222). Four places show the English `display_name` instead:

- the status overlay (`gui/app.rs`, line 1489)
- the history list (`gui/inspector/history_section.rs`, line 106)
- the default name of a new bookmark, which is saved in the preferences (`gui/inspector/bookmarks_section.rs`, line 118)
- the history labels "Formula: User Formula" and "Edit Formula", written in the core (`nav/session.rs`, lines 1338 and 1307)

The labels around those four are English already, so this matches existing practice. Loose end 6 in [loose ends](../loose-ends.md#6-some-messages-are-english-only) covers English-only messages in general.

**Steps:**

1. Move the name lookup into one helper in the desktop crate and use it in the gallery, the heads-up display, the status overlay and the history list. That also removes the duplicated special case from the first two.
2. Leave the labels written by the core and the saved bookmark name, unless loose end 6 has settled how the core's labels get translated.
3. Show the formula's text, shortened to fit, for each formula edit in the history panel. The maintainer chose this.

**Done when:** `./dev test i18n` passes and the maintainer has steps to see the name in a non-English locale.

**Results (2026-12-25):** superseded by [saved user formulas](#saved-user-formulas). `SavedFormulas::formula_name` in [saved_formulas.rs](../../../crates/xaos-gui/src/gui/inspector/saved_formulas.rs) names every formula: a built-in one by its English name, a saved one by its entry, any other by its text shortened to 24 characters. The gallery, the heads-up display, the status overlay, the history list and new bookmarks use it, so the history shows the text of each formula edit. The heads-up display still translates "Mandelbrot". The key `formula-user-name` is gone from all locales. The labels written by the core are unchanged, except that selecting a saved formula records "Formula: *name*".

## Editor details

**Where:** [formula_editor.rs](../../../crates/xaos-gui/src/gui/inspector/formula_editor.rs). The editor compiles only on Enter or Apply, never per keystroke or per frame, which is right.

- **Whitespace makes a false edit (line 126).** `apply` trims the text, and formulas compare by text. A scene whose formula is `" z^2+c"` and that is applied unchanged creates an "Edit Formula" undo step and a full recalculation. Fix: compare the trimmed draft with the trimmed active text before applying.
- **An unapplied draft isn't marked (line 114).** A draft with an error, or one never applied, survives leaving the user formula and coming back. Nothing shows that the fields differ from what is drawn. Fix: show a small "not applied" mark when the drafts differ from the active formula.
- **Several errors share one message (lines 205 and 252).** `TooLong`, `TooDeep` and `TooComplex` are shown with one text, and `UnsupportedFunction` is shown as "Unknown function", though the compiler tells them apart. Fix: one key each, in all 29 locale files. Read [how to add interface text](../../development.md#add-interface-text-or-a-locale) before touching `locales/`, and never run `tools/import_xaos_i18n.py` against it.
- **A test asserts less than it reads (line 381).** `assert!(A && B || C)` passes for any message when `C` holds, including an empty one. Add the parentheses that were meant and make sure it still passes.
- **The fields have no length limit.** A very long paste is copied and hashed every frame until it is rejected. Set the limit of the text fields to `MAX_SOURCE_LEN`.
- **The list of functions that zoom deep is written out in the hint (line 44) and in 29 locale files.** It matches `supports_deep_zoom` today and must be edited in 29 files when the compiler learns a function. Consider a hint without the list, or one that takes the list as an argument.

**Done when:** `./dev test formula_editor` and `./dev test i18n` pass.

**Results (2026-12-25):** all six done.

- Applying text that differs only in spaces at either end does nothing (`applying_the_same_text_with_other_spaces_changes_nothing`).
- "Not applied" appears beside **Apply** while the fields differ from the active formula (key `formula-user-not-applied`).
- `Empty`, `TooLong`, `TooDeep`, `TooComplex` and `UnsupportedFunction` have their own keys in all 29 locales. `formula-error-complex` is gone.
- The test reads `!message.is_empty() && (… || text.contains('$'))` and now has a text for each of the 16 kinds of error.
- The fields stop at `MAX_SOURCE_LEN`.
- The hint takes the functions as `{ $functions }` from `DEEP_ZOOM_FUNCTIONS` in the compiler. `the_named_deep_zoom_functions_are_the_ones_that_zoom_deep` compares that list with `supports_deep_zoom` for every one-argument function, so a new function fails the test until the list names it.

## Duplicated code

Rough sizes from the second agent.

| Where | What | Lines saved |
| --- | --- | --- |
| `Formula::from_stored` (`fractal/formula.rs`, line 45) and `decode_formula` (`scene/dictionary.rs`, line 563) | Both mean "a built-in formula by name, or else a user formula with a default initial value", with different rules for the name `user`. One function with the rule chosen under [links](#links) | about 12 |
| `formula_section.rs` (line 83) and `hud.rs` (line 216) | The same special case for the name of the user formula. Solved by the helper under [the name of the user formula](#the-name-of-the-user-formula) | about 8 |
| `formula_compiler/error.rs` and `formula_editor.rs` (lines 191 to 274) | English messages in the core and a translated table in the editor. Both are needed, but they have drifted: one shows `{3,2}` and the other `[3;2]`. Add a test that every error kind has a key and that the English text of each key equals the core's | none, but stops the drift |
| The tests in `export/tiled.rs` (lines 508 to 598) | Two new tests repeat about 25 lines of setup. A shared helper | about 25 |

**Results (2026-12-25):**

- **`from_stored` and `decode_formula`:** done under [errors](#errors-lose-their-place).
- **The name:** done with `SavedFormulas::formula_name`.
- **Messages:** `the_english_messages_match_the_core` checks that the English text of each key is the core's message as a sentence, apart from the three wordings of a suggestion. Four core messages changed to match: `unexpected '#'`, `an operator is missing between two numbers`, `a complex number needs two numbers, as in [3;2]` and `wrong number of arguments for 'sin': 2 instead of 1`. `[3;2]` because Fluent reads `{` as a placeholder.
- **`export/tiled.rs` tests:** not done.

## Smaller items

- **`Formula::meta` scans the formula on every call.** For a user formula it calls `supports_periodicity` (`formula_compiler/mod.rs`, line 167), which walks the operations three times. The history list, the gallery and the heads-up display call `meta` every frame for a name. Compute the answer once in `UserFormula::compile` and store it, as `mirrors` and `deep_zoom` already are.
- **The remembered formula is lost on restart.** It isn't in the preferences. Replaced by [saved user formulas](#saved-user-formulas).
- **`selectFormula` in scripts always resets the bailout,** and the GUI does so only with smooth coloring. `main` behaves the same for built-in formulas, so this is recorded and not a task.

**Results (2026-12-25):** `UserFormula::compile` stores `periodicity`, so `meta` no longer walks the operations.

## Deferred from the formula compiler

The [formula compiler plan](user-formula-compiler.md) was archived with two items open. Neither blocks anything.

- **Wider vectors on x86-64:** [step 6](user-formula-compiler.md#wider-vectors-on-x86-64-step-6) moved to the plan for [speed on x86-64](../x86-64-performance.md).
- **Native code:** [deferred](user-formula-compiler.md#native-code) on 2026-12-23 because the interpreter is fast enough. The [code generator bakeoff](user-formula-compiler.md#code-generator-bakeoff) records the options if it comes back.

## Checks

For each item, the tests named under it. Before handing the plan back: `./dev check`, `./dev lint`, `./dev web-check`, `./dev web-build`, `./dev test bundled_assets`, `./dev test scripting`, `./dev test i18n` and `./dev docs`. Record the results at the end of this file and update the status line.

## Results of the checks

On 2026-12-25, on `user-formula-follow-ups`:

- `./dev check`, `./dev lint`, `./dev web-check`, `./dev web-build` and `./dev docs` pass. The check includes `bundled_assets`, `scripting` and `i18n`.
- `zoom::tests::adaptive_solid_guessing_uses_exact_pixels_when_fast` failed once under a full parallel run and passed alone three times and in the next full run. It depends on timing and doesn't touch user formulas.
- rustfmt was applied to the changed lines only. Older formatting drift in the touched files is left for loose end 3.
- Nothing has been tried in the window or the browser yet.
