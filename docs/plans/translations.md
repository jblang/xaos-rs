# Translations

- **Date:** 2026-12-29
- **Status:** Partially completed
- **Baseline commit:** `af7eb0e` on `main`
- **XaoS references:** `i18n/*.ts` (interface, Qt Linguist) and `catalogs/*.cat` (tutorials)
- **Scope:** Make translations complete, have people check them, and make it easy to correct them. The steps for adding a text or a language are in the [development guide](../development.md#add-interface-text-or-a-locale).

## Where things stand

The app has 29 languages, including English.

| Text | Format | Size | Where the translations come from |
| --- | --- | --- | --- |
| Interface | [Fluent](https://projectfluent.org/), `main.ftl` for each language, looked up by a key | 590 messages | Mostly machine-written, because the wording differs from XaoS |
| Tutorials | `tutorials.json` for each language except English, looked up by the English text | 372 captions | XaoS's catalogs for nine languages, listed in the [credits](../../CREDITS.md), with changes. Machine-written for the others |

Tests check that every language has every key and caption. They can't tell whether a translation is good or fits on the screen.

Four things are missing:

- [Some text is always English](#1-translate-the-remaining-english-text).
- [Almost nobody has checked the translations](#2-have-people-check-the-translations).
- [Translators have to edit two kinds of files on GitHub](#3-choose-a-tool-and-a-format).
- [Arabic and Hebrew probably read in the wrong order](#4-make-right-to-left-languages-readable).

## 1. Translate the remaining English text

*From [loose end 6](loose-ends.md#6-some-messages-are-english-only).*

**Done on 2026-12-31 for the desktop:**

- **Messages:** those of commands, files, recording, playback and rendering, the hint of the zoom box, the orbit label and the status overlay go through `Localizer`. Mistakes in coordinates, spans, Julia seeds and position links are explained in the chosen language: the core returns a `PositionError`, and [position_errors.rs](../../crates/xaos-gui/src/gui/inspector/position_errors.rs) finds the words. Details of other errors, such as those of files, scripts and the system, stay in English after a translated "Error:" or a similar text.
- **Render tab:** its texts and three items of the File menu had keys, but all 28 languages contained the English text. They are translated now.
- **Undo history:** `SessionController` still names its steps in English, because the core must not depend on the translations. `step_label` in [history_section.rs](../../crates/xaos-gui/src/gui/inspector/history_section.rs) translates the names it knows and shows others as they are, so a new name in the core also needs a line there. Storing what happened instead of a name wouldn't gain enough to change the type.

The new texts are machine-written and unchecked. Nobody has looked at them in the window yet.

**Still English:** the names of planes, coloring modes, interpolation spaces, palette algorithms and rotation modes, which come from the core, the titles and filters of file dialogs, details of errors in files, scripts and the system, the command line, and terms such as PERT and SSAA.

**Still to do:**

- **Browser:** its build is English only. Translations need the `i18n` feature there, which is off. Check first how much it adds to the download. There is no size limit, but the number should be known. Fonts matter more: the desktop takes those for Chinese, Japanese, Hindi and others from the system, which a web page can't.

**Done when:** in the browser too, in another language, no message or history entry of an ordinary session is English, apart from error details and names.

## 2. Have people check the translations

Record each check here, with the commit that was read. "Impression" means that somebody used the app in this language, not that they read every text.

| Language | Checked by | Result |
| --- | --- | --- |
| Hungarian | Zoltán Kovács, 2026-12-29 | Impression: about 99% accurate |
| Hungarian | Zoltán Kovács, 2026-12-31 | Impression, with three corrections: the word order of "Loaded", the message when `A` stops the autopilot, and the labels of the status overlay. The last two were English texts in the code. All three are corrected |
| Hungarian | Zoltán Kovács, 2026-12-31 | Got a list of the texts added that day and answered three questions: "Teljesítmény" for "Perf" is right ("Telj." if it must be short), an orbit that escapes is "nem korlátos", because "végtelenbe tart" is mathematically imprecise, and names in parentheses in error messages are fine. He had no other corrections, which the maintainer takes as confirmation of the rest |
| The other 27 | Nobody | |

Suggested proofreaders. Nobody has been asked yet. Activity is from the history and credits of XaoS on 2026-12-29:

| Language | Who to ask | Why |
| --- | --- | --- |
| Czech | Jan Hubička | One of the first authors of XaoS. Zoltán is in touch with him |
| Hebrew | Daniel Tsirkin | Translated XaoS. Fixes added in July 2026 |
| Chinese, simplified | xydcheng, or a volunteer | Translated XaoS in May 2026 |
| Hindi | Avinash Sharma, or a volunteer | Works on XaoS now, with commits in December 2026. Ask first whether they read Hindi |
| Armenian | Davit Harutyunyan | Translated XaoS in September 2025 |
| Turkish | Selen Galiç and colleagues | Translated XaoS in January 2024 |
| Spanish, French, Italian, Polish | Volunteers | The maintainer may find some, also for Hindi and Chinese, but has to ask first |
| Arabic | Somebody the maintainer may know | New to the project. XaoS has no Arabic translation to compare with |
| German, Icelandic, Portuguese, Romanian, Russian, Serbian, Slovak, Swedish, Vietnamese | The translators in the [credits](../../CREDITS.md), where they are named | No recent activity found. Zoltán may know who can still be reached |
| Bengali, Chinese (traditional), Dutch, Indonesian, Japanese, Korean, Ukrainian | Nobody yet | XaoS has no translation, so everything is machine-written |

People who are new to the project need the page for translators and a [program to download](ci-and-releases.md).

Ask for Hebrew and Arabic only after the [text order](#4-make-right-to-left-languages-readable) is right, or the reviewers will mostly report that.

**Next steps:**

1. Write a short page for translators: where the files are, how to try a change, what must stay as it is (placeholders such as `{ $error }`, line breaks in captions) and how to send it, also for people who don't use Git.
2. Start with the people at the top of the list, who were active recently, and with volunteers the maintainer finds.
3. Mark which texts a person has checked, so that a later machine translation doesn't replace them. This depends on the [format](#3-choose-a-tool-and-a-format).

**Never run the old import tool on the live files.** It overwrites them. See the [development guide](../development.md#generated-files).

## 3. Choose a tool and a format

The maintainer hasn't decided whether the tutorials should go back to Fluent, and prefers to follow the standard for the interface. Zoltán also favors the standard, and thinks that the tutorials can be improved later.

| Tutorials in | For | Against |
| --- | --- | --- |
| JSON, as now | Scripts contain readable English. The translator sees the English text beside the translation | A second format. A corrected typo in English changes the key in 28 files |
| Fluent | One format and one tool for everything. Usual in Rust programs | Scripts contain only names such as `tutorial-intro`, and a translator needs the English file beside the translation. XaoS's catalogs worked like this too |

A changed English text also has to reach the translators. With JSON, a test fails until all languages have the new key. With Fluent, nothing notices that a translation is out of date, unless the key is changed too or a tool keeps track.

**Tool to try first:** [Pontoon](https://pontoon.mozilla.org/docs/), Mozilla's translation website, supports Fluent. Zoltán was asked to look at it if there is time. Find out:

1. Whether this project can use an existing server or has to run its own, and what that takes.
2. Whether it reads this project's `tutorials.json`.
3. Whether it marks out-of-date and unchecked texts.
4. How the results get back into the repository.

**Recommendation:** keep both formats until a tool has been tried, because the tool decides what a change of format would gain. If it can't read the JSON files, convert the tutorials. If no tool is worth its effort, keep JSON and rely on the page for translators.

**If the tutorials move to Fluent:** convert them with a program, and compare every caption in all languages before and after, as was done when the [captions left the scripts](loose-ends.md#12-tutorial-translations-bury-the-scripts). Keep an English comment beside each name in the scripts. Scripts by users must still be able to show plain text.

## 4. Make right-to-left languages readable

Arabic and Hebrew are the two right-to-left languages here.

**What is known.** Only the export has been looked at, the rest comes from reading the code:

| Where | Text order | Why |
| --- | --- | --- |
| The interface | Almost certainly wrong | `egui` 0.38 joins letters correctly, but its source says that right-to-left support is still to come, and the [request](https://github.com/emilk/egui/issues/1016) is open. A word by itself should look right. Several words, or a mix with numbers and Latin names, can come out in the wrong order |
| Captions while a tutorial plays | Almost certainly wrong | Also drawn by `egui` |
| Captions in exported pictures and videos | Right in one test | `cosmic-text` handles both directions. On 2026-12-29, a Hebrew and an Arabic caption with “XaoS” and a number came out in the right order on macOS. No reader of either language has checked it |
| The menu bar on the Mac | Probably right | Drawn by the system |

This affects most of the interface: about 370 of the 481 messages at the time in each of the two languages have several words. The layout isn't mirrored either: the Inspector and the alignment of its text stay as in English. `Localizer::is_rtl` exists, but only tests use it.

**Steps:**

1. **Look at it.** Take pictures of the Inspector, the menus, a caption in the GUI and the same caption in an export, in Arabic and Hebrew. Compare a few messages with the text in `main.ftl`, as a browser shows it. Somebody who reads the language can confirm the order from the pictures alone, without installing anything.
2. **Fix the order.** Captions get [one renderer](#one-renderer-for-captions). For the interface, fix it in `egui` if possible, see the [options](#options-for-the-text-order).
3. **Decide about the layout.** Aligning text to the right is the least. Mirroring the whole window, as programs in these languages usually do, is more work. Ask the reviewers whether they miss it.
4. **Check the fonts** on each system, started from outside the repository. `install_fallback_fonts` in [fonts.rs](../../crates/xaos-gui/src/gui/fonts.rs) looks for the Hindi font in the `XaoS/` folder first, so on a developer's computer it can look better than elsewhere. It names no Hindi font of macOS, only the general Arial Unicode further down.

### One renderer for captions

The maintainer decided on 2026-12-29 to draw captions with `cosmic-text` everywhere, so that they look the same while playing, in exports and later in the browser. This doesn't wait for `egui`. Nothing has been built yet.

Today the two differ in more than the word order. `egui` uses its own font and never wraps a caption, while the export uses a font of the system and wraps long lines.

1. **Share the code.** Take the caption drawing out of `CpuOverlay` in [overlay.rs](../../crates/xaos-headless/src/export/overlay.rs), so that it returns one caption with its panel as a picture. Give it a Cargo feature of its own, because `export` also brings in files and PNGs, which the browser build leaves out.
2. **Use it in the GUI.** Show the picture as a texture in place of the caption code in [overlays.rs](../../crates/xaos-gui/src/gui/overlays.rs). Draw at the real pixel size of the screen, draw again only when the text, size or window changes, and fade by changing the texture's opacity.
3. **Load the fonts early.** `cosmic-text` looks through all fonts of the system at first use. Measure how long that takes, and keep it from stopping the zoom at the first caption.
4. **Choose the fonts.** The same code still looks different where the fonts differ. Ship one font for Latin, Greek and Cyrillic, and use the system's fonts for the rest on the desktop. A browser gives no access to the system's fonts, so there each other script needs a font to download, only when its language is chosen.
5. **The browser,** together with [tutorials there](browser-platform.md#remaining-work). Check that `cosmic-text` builds for it, and record what it adds to the download.

**Done when** the same caption at the same size gives the same picture in the GUI and an export, checked by a test, and the first caption causes no visible pause.

### Options for the text order

This is about the interface: menus, Inspector and messages. `egui` draws those itself and can't be told to use `cosmic-text` instead.

Looked up on 2026-12-29. Nothing here has been tried.

**Suggestion: wait for `egui`, and look again at each of its releases.** The missing part is being written. Nobody has reviewed these pull requests for the project yet, so there is no date:

| Pull request | What it does | State |
| --- | --- | --- |
| [8577](https://github.com/emilk/egui/pull/8577) | Order of the text, cursor and selection | Draft, has conflicts. In a test by a user, 20 of 22 Hebrew lines came out right, and none without it |
| [8818](https://github.com/emilk/egui/pull/8818) | The same, based on 8577 | Open, has conflicts |
| [9402](https://github.com/emilk/egui/pull/9402) | The order and a mirrored layout, also based on 8577 | Opened on 2026-12-27, very large |
| [8815](https://github.com/emilk/egui/pull/8815) | Mirrors menus, scroll bars and other controls | Open, has conflicts |
| [8919](https://github.com/emilk/egui/pull/8919) | Only keeps the words of a phrase in order, in about 40 lines | Draft |

8919 explains the cause: the spaces come from another font than the words, so `egui` lays out every word by itself, from left to right.

**No add-on crate fits.** `egui_cosmic_text` draws its own text widget instead of fixing the others, and its last release is from August 2024. `fa-shaper` is for Persian, came out in July 2026 and has hardly any users. It also joins the letters, which `egui` does itself now.

**If it can't wait: a small helper of our own.** Before `egui` gets a label or caption in these two languages, bring its words into display order with `unicode-bidi`. That crate is common and in the lockfile already, through `cosmic-text`.

- Text that wraps is the hard part, because each line has to be ordered by itself.
- Leave out text for the Mac menu bar and for exports, which would be reversed twice. Text fields can stay as they are, since they mostly hold numbers and formulas.
- Keep it in one function, and remove it when `egui` can do it.

**Don't build from one of the pull requests.** That would tie the project to a changed copy of `egui`, and the [supply chain plan](supply-chain-and-dependencies.md#implementation-phases) allows only crates from crates.io.

**Another toolkit isn't the answer.** Slint orders the text, but a [mirrored layout](https://github.com/slint-ui/slint/issues/2294) is still an open request. [iced](https://github.com/iced-rs/iced/issues/250) and [GPUI](https://github.com/zed-industries/zed/issues/31102) have open issues about these languages too. The reasons for `egui` are in the [supply chain plan](supply-chain-and-dependencies.md#is-egui-still-the-right-choice).

**If the order can't be fixed with reasonable effort,** ask the maintainer whether to hide the two languages in the interface until it can. Unreadable text is worse than English.

**Done when** a reader of each language has confirmed the order in the interface, captions, menus and an export, and a test covers a message with several words, a number and a Latin name.

## Order of work

1. Ask for the Hungarian corrections and write the page for translators. Both are useful whatever the tool.
2. Translate the messages. New text means more to check, so do this before inviting more people.
3. Try Pontoon, then decide about the format.
4. Take the pictures of Arabic and Hebrew, and fix the order of the text. This can start at any time.
5. Draw the captions with [one renderer](#one-renderer-for-captions), before or together with tutorials in the browser.
6. Invite translators for the other languages, in the order of the [list above](#2-have-people-check-the-translations).
7. The undo history and the browser.

## Checks

- `./dev test i18n` and `./dev test bundled_assets`.
- Switch the language in the running app and look at changed texts, because the tests can't see whether they fit.
