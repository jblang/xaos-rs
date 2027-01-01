# UI refinements

- **Date:** 2026-12-29
- **Status:** Partially completed (everything is implemented, [manual checks remain](#what-remains))
- **Baseline commit:** `af7eb0e` on `main`
- **XaoS references:** `uih_registermenus` in `src/ui-hlp/menu.cpp` (number keys) and `set_formula` in `src/engine/fractal.cpp` (choosing a formula)
- **Scope:** Small changes to the menus, shortcuts, settings and messages of the GUI. How zooming feels belongs to the zoom refinements, and translations to the [translation plan](translations.md).

Most items come from a chat on 2026-12-28 and 29 with Zoltán Kovács, the co-maintainer of XaoS, who tried the GUI on Linux. "Agreed" means that the maintainer said yes in that chat.

## Overview

| # | Item | Kind | State |
| --- | --- | --- | --- |
| [1](#1-number-keys-choose-a-formula) | Number keys choose a formula, and the other keys of XaoS | Difference from XaoS | Implemented |
| [2](#2-choosing-the-active-formula-again-resets-it) | Choosing the active formula again resets it | Difference from XaoS | Implemented |
| [3](#3-settings-are-in-three-places) | Settings are in three places | Design | Implemented |
| [4](#4-the-menu-layout) | The menu layout | Design | Implemented as proposed, with the changes listed there |
| [5](#5-a-link-to-the-project-in-the-help-menu) | A link to the project in the Help menu | Missing feature | Implemented |
| [6](#6-the-end-of-the-zoom-has-no-explanation) | The end of the zoom has no explanation | Missing message | Implemented without having been discussed |
| [7](#7-remove-dynamic-resolution) | Remove dynamic resolution | Removal | Done 2026-12-29 |
| [8](#8-icons) | Icons | Design | Implemented |
| [9](#9-previews-of-planes-and-coloring-modes) | Previews of planes and coloring modes | Design | Implemented |

**Checked automatically on 2026-12-29, on a Mac:** all tests of the workspace, `./dev lint`, `./dev docs`, `./dev web-check` and `./dev web-build`. The program also starts and keeps running with the native menu. Nothing was built on Windows or Linux.

### What remains

- The maintainer tries everything in the window: the native menu on the Mac, the drawn one on Windows and Linux, and the browser. The tests only check what can be checked without a window.
- Speakers of the languages check the translations, which nobody has reviewed. That belongs to the [translation plan](translations.md).
- The messages of item 6 were not discussed. If they aren't wanted, remove `depth_notice.rs` and its call in `app.rs`.
- Menus don't open with Alt: `egui` 0.38 has no underlined letters or keys for menus. Adding them would be work of its own.

## 1. Number keys choose a formula

**Problem:** in XaoS, `1` shows the Mandelbrot set, `2` Mandelbrot^3 and so on. Here the plain number keys do nothing. `Cmd/Ctrl+1` to `Cmd/Ctrl+8` open the Inspector tabs and can stay.

**Change:** give the plain keys the formulas they have in XaoS:

| Key | Formula | Key | Formula |
| --- | --- | --- | --- |
| `1` | `mandel` | `6` | `newton` |
| `2` | `mandel3` | `7` | `newton4` |
| `3` | `mandel4` | `8` | `barnsley` |
| `4` | `mandel5` | `9` | `barnsley2` |
| `5` | `mandel6` | `0` | `barnsley3` |

- **Assign them by formula, not by position.** `FormulaId::ALL` has another order: `mandel9` is its sixth entry.
- **Letters stay as they are.** XaoS goes on with `A`, `B` and so on for the other formulas. Here those letters have other uses. (Changed on 2026-12-29, see [below](#the-other-keys-of-xaos).)
- **Where:** the formula commands in `CommandRegistry::with_defaults` in [commands.rs](../../crates/xaos-gui/src/commands.rs) have `shortcut: None`. The Command Palette and the shortcut list take shortcuts from there.

**Implemented 2026-12-29.** The keys, the text fields and scripts are covered by `the_formulas_have_the_keys_of_xaos`.

**Done when:** a test checks all ten keys, they do nothing while a text field has the focus or a script runs, and the [controls](../user-guide.md#interactive-controls) list them.

**Changed on 2026-12-30,** at the maintainer's request. Each number key now steps through a category of formulas, and `0` through the user formulas. Shift+`A` to Shift+`V` have no use anymore and are free for other commands. The maintainer agreed to the [categories](../user-guide.md#formulas-by-number), which replace the five of the gallery. The gallery is sorted by them, so its keys differ from XaoS too.

- `FormulaId::ALL` has the order. `formula_registry_metadata_is_complete_and_unique` checks that it follows the categories.
- A press in another category always begins with the first formula, so that the result doesn't depend on what was used before. `0` begins with the last used user formula.
- The key of the active formula no longer goes back to its start view. Shift+`Z` does, and so does choosing the formula in the gallery.
- `number_keys_step_through_the_categories` and `the_key_for_user_formulas_steps_through_all` replace `the_formulas_have_the_keys_of_xaos`.

### The other keys of XaoS

The maintainer decided on 2026-12-29 that all other keys of XaoS apply here too, and a day later that keys which would only show the Inspector don't. **Implemented on 2026-12-30.** `letters_and_signs_have_the_uses_of_xaos` covers the keys and `left_and_right_change_the_speed_of_what_runs` the arrows. The [controls](../user-guide.md#interactive-controls) list them. Nobody has tried them in the window yet.

- `S`, `E`, `F`, `C`, `I` and `N` open a numbered menu in the middle of the window, in [key_menu.rs](../../crates/xaos-gui/src/gui/key_menu.rs). XaoS opens it at the mouse pointer. The rows keep their numbers from `buildMenu` in `src/ui/mainwindow.cpp`, without gaps: Sobel edge detection and rotation fill the places of the interlace filter and the palette emulator, and Copy Position URL that of Replay. `keys_choose_and_close` and `rows_have_the_keys_of_xaos` cover it.
- `O` opens the rotation menu in XaoS. Here that is mostly one switch, which is in the filters menu, so `O` keeps the Orbit Inspector.
- `B` and `X` open a dialog in XaoS. Here they could only show the Inspector, so they have other uses: `B` toggles motion blur and `X` opens a random example.
- `T` starts and stops the continuous rotation, at first with the 10° per second of XaoS, `W` the 3D heightmap, and `.` pauses a script. XaoS doesn't use these keys. The maintainer agreed to them on 2026-12-30. `Q` is still free.
- `!` toggles the JS Console, which replaces XaoS's command prompt.
- `+` and `-` shift the palette by 8 steps, like the existing commands. XaoS shifts by 1.

Reset View moved from `R` to Shift+`Z`, for resetting the zoom, which the maintainer chose on 2026-12-30. Smooth coloring lost `S` and is `C` `0` now. Next Complex Plane lost its key, and `N` lists all planes. Dump Center Coordinates lost `D` and has no key now, as `Cmd/Ctrl+Shift+C` copies the coordinates.

The maintainer chose `[` and `]` for the previous and next palette on 2026-12-30, instead of Shift+`P` for the next one. XaoS has neither command.

Zen Mode keeps Tab, and Redo its standard keys. They only lost `F` and Shift+`U`.

Later on 2026-12-30, the maintainer chose `F` for the formulas and `I` for the inside coloring, which XaoS has on `F`. The planes, on `I` in XaoS, moved to `N`, which the maintainer agreed to.

### Headings in the Inspector

**Implemented 2026-12-30,** at the maintainer's request. The tabs no longer repeat their title at the top. The sections in them have its size instead, and each filter's switch too. `every_tab_fits_into_the_inspector_as_it_opens` checks that the larger headings fit in every language.

### Brighter text

**Implemented 2026-12-30,** at the maintainer's request. `egui` draws labels, buttons and side notes in several grays, which are hard to read, above all over the picture. The theme now makes it white, or black in the light theme. Notes, hints in empty fields and other side information are gray, but clearly lighter than before: 180 of 255 instead of about 84 (`text_is_white_or_black_and_notes_are_light_gray`). They were white at first, which made them stand out as much as the settings. Colors with a meaning, such as errors, stay.

### The Inspector floats

**Implemented 2026-12-30,** at the maintainer's request. The Inspector no longer takes its space from the picture, but lies over it, and the picture shows through it and through the menus by key. One setting, `transparency`, applies to everything over the picture: the Inspector, the JS Console, windows, menus, tooltips, the HUD, the playback bar, messages, subtitles and the badges of the tools. `surface_fill` in [theme.rs](../../crates/xaos-gui/src/gui/theme.rs) gives the fill, and the theme uses it for windows and menus. The maintainer chose 25 % as the default. The menus and dialogs that XaoS drew itself until 3.7 had 50 %: `uih_darkrectangle` in `src/ui-hlp/wstack.c` halved every pixel below them.

- What has to stay visible uses `CanvasOverlayContext::free_rect`, the part of the canvas that the Inspector doesn't cover: the HUD, the Julia preview, the orbit label, the playback bar, messages and subtitles.
- In the split view, the Inspector covers a part of the Julia pane, which becomes narrower. The picture gives way only if less than 220 points of the pane are left.
- Turning off the setting `transparent_inspector` (**Transparent inspector**, on by default) brings back an Inspector beside the picture. It is opaque then, because nothing lies behind it. `canvas_area` in [app.rs](../../crates/xaos-gui/src/gui/app.rs) decides the size, and `the_picture_makes_room_for_the_inspector_only_if_told_to` checks it.
- The JS Console floats too, at the bottom. The Inspector ends above it.
- The menu bar inside the window, on Windows, Linux and in the browser, stays opaque, because it has its own strip and nothing lies behind it.
- It opens 350 points wide instead of 300, as the maintainer chose. With the text sizes [below](#ui-scale), the nine tabs take three lines in 23 languages, English among them, two in Korean and both kinds of Chinese, and four in Armenian, Serbian and Ukrainian (`the_tabs_take_three_lines_in_most_languages_in_the_inspector_as_it_opens`). Everything in the tabs fits in every language, so the Inspector doesn't grow when another tab opens (`every_tab_fits_into_the_inspector_as_it_opens`). For that, several rows of buttons wrap now, and **Density** in the gradient editor has its own line.

### UI scale

**Implemented 2026-12-30,** at the maintainer's request. The setting `ui_scale`, from 75 to 200 %, scales the whole GUI with egui's zoom factor. At 100 %, headings have 16 points, controls and their labels 14, and notes 12, as the maintainer chose after trying 12, 10 and 8, and then 14, 12 and 10. Nothing else is allowed, except in the texts of scripts, which are never smaller than notes. [theme.rs](../../crates/xaos-gui/src/gui/theme.rs) has the sizes, and `all_text_has_one_of_the_three_sizes` finds others in the code. Before, there were ten sizes from 10 to 22 points. Controls became lower, 21 points instead of 22. The texts of tutorials keep the size that the script gives them. Scaling only the fonts would have missed the many sizes that are fixed in the code.

- `UiScale` in [settings.rs](../../crates/xaos-gui/src/gui/inspector/settings.rs) applies the slider on release, because it would otherwise move away under the mouse.
- egui already changed the scale on Cmd/Ctrl with `+`, `-` and `0`, but nothing saved it. The setting now follows these keys.
- The playback bar did scale, but its text was smaller than the rest. It now has the size of the HUD's.
- Long subtitles shrink to the width of the picture.
- The picture keeps its resolution, also in the browser, and a trackpad zooms as fast as before.
- `the_ui_scale_follows_the_slider_on_release_and_the_keys_at_once` checks the slider and the keys. Nobody has looked at the sizes in the window yet.
- `the_inspector_covers_the_canvas_without_moving_it` checks the size of the canvas, and that it doesn't react under the Inspector. Nobody has looked at it in the window yet.

## 2. Choosing the active formula again resets it

**Problem:** clicking the active formula in the gallery does nothing. To get back to its start view, Zoltán had to choose another formula first. In XaoS, `set_formula` always restores the view, the mode and the rotation.

**Cause:** `show_cards` in [formula_section.rs](../../crates/xaos-gui/src/gui/inspector/formula_section.rs) ignores a click on a selected card. `SessionController::set_formula` itself has no such check, so the Command Palette already resets the view.

**Change:** remove the check for all three kinds of cards. A built-in or unsaved formula gets its default view, and a saved one gets the view, mode and bailout it was saved with. The reset is one undo step, so a click by mistake loses nothing. `R` keeps working too.

**Implemented 2026-12-29.** A click at the start view adds no undo step. A change that wasn't in the history yet, such as another bailout, becomes a step of its own, so the undo brings it back too. `clicking_the_active_card_goes_back_to_its_start_view` clicks both kinds of cards.

**Check first:** a second click on a formula that is already at its start view should not add an undo step.

**Done when:** a test clicks the active card of a built-in and of a saved formula after zooming, and one undo returns to the zoomed view.

## 3. Settings are in three places

**Problem:** Zoltán found it confusing at first that some settings are in the Inspector, some in the menus and some under **Edit → Preferences**. Several are in more than one place:

| Setting | Preferences | Menu | Inspector |
| --- | --- | --- | --- |
| Theme, language | Yes | No | Header, saved at once |
| HUD, grid, hidden messages | Yes | View | No |
| Mouse, wheel and fixed-step zoom | Yes | No | No |
| Autopilot speed | Yes | No | No |

They also save differently. The pickers in the Inspector header save at once, while the dialog needs **Save Preferences**.

**Decided by the maintainer:** the preferences become a tab of the Inspector, and every change is saved at once.

1. Add a `Settings` tab with the content of [prefs_dialog.rs](../../crates/xaos-gui/src/gui/inspector/settings.rs) and remove the dialog. `Cmd/Ctrl+,` and the menu open the tab, also if the Inspector is closed.
2. Remove the theme and language pickers from the Inspector header, and the **Save Preferences** button.
3. Save after a slider is released, not on every step of it. If saving fails, show the message once, not for every change.
4. Keep a **Reset to Defaults** button. It now takes effect at once, so it asks first. As today, it keeps bookmarks and saved formulas.
5. Keep the switches for the HUD, grid and messages in the View menu too. They are commands with shortcuts, which people also use while exploring. Decide whether these switches save as well. Today only the dialog does.

**Implemented 2026-12-29.** Details that the list left open:

- The switches in the View menu save as well.
- A failure to save is shown once, until saving works again. The program tries again with the next change and when it closes.
- The tabs still wrap into several rows. A test checks that the longest name fits into the narrowest Inspector in every language.
- Without a saved language, a reset goes back to the language of the system.
- Loose end 21 is fixed, so links, bookmarks and undo leave the settings alone.

**Check:** nine tabs have to fit at the smallest width of the Inspector, also in long languages.

**Wait for:** the branch `zoom-refinements`, which adds the wheel settings to the dialog. What replaces their slider is [loose end 42](loose-ends.md#42-the-right-wheel-speed-differs-between-computers). The [navigation preferences](loose-ends.md#21-loading-a-url-resets-the-navigation-preferences) that reset when a link is opened are best fixed first, or the tab would show values that aren't saved.

**Done when:** each setting has one home besides its command, a changed setting survives a restart on the desktop, and the [user guide](../user-guide.md#bookmarks-and-settings) describes the tab. In the browser, settings still last only for the session.

## 4. The menu layout

**Decided by the maintainer:**

- Follow Apple's [guidelines for the menu bar](https://developer.apple.com/design/human-interface-guidelines/the-menu-bar) on the Mac, and the Windows standard on Windows and Linux.
- Bring back the menu items of XaoS where they make sense. Each opens the matching part of the Inspector. One item replaces a nested submenu.

The [GUI plan](complete/desktop-gui-and-i18n.md) had kept the menus short on purpose. This replaces that decision. Apple's guidelines support it: commands should be in the menu bar even if they are available elsewhere, because people look for them there.

### What the standards say

| | Mac | Windows and Linux |
| --- | --- | --- |
| Order | Application, File, Edit, View, the app's own menus, Window, Help | File, Edit, View, the app's own menus, Tools, Help |
| Preferences | **Settings…** in the application menu | **Options** in Tools. Here **Settings**, as decided below |
| Quit | **Quit xaos-rs** in the application menu | **Exit** at the end of File |
| About | First in the application menu | Last in Help |
| Fullscreen | View | View, `F11` |
| Window menu | Always, with Minimize and Zoom | None |
| Redo | `Cmd+Shift+Z` | `Ctrl+Y`. Keep `Ctrl+Shift+Z` too |
| Help | **xaos-rs Help** | **xaos-rs Help**, `F1` |

Both want items that can't be used now to be disabled, not hidden, and a checkmark on switches. The menus here have neither yet. An ellipsis means that a command asks for more before it acts.

Microsoft's [page on menus](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus) says itself that it dates from Windows 7. Newer programs often say "Settings" instead of "Options". GNOME's guidelines don't cover menu bars like this one.

### Proposed menus

*Italic* items open a part of the Inspector. The others act at once.

| Menu | Items |
| --- | --- |
| Application (Mac) | About, Settings…, Hide, Hide Others, Show All, Quit |
| File | New, Open…, *Examples*, Open Random Example, Save Position…, Save Image…, Record, *Render*, Exit (not on the Mac) |
| Edit | Undo, Redo, Copy and Paste Coordinates, Copy Position URL, *History* |
| View | Reset View, *Position*, *Bookmarks*, Autopilot, Status, HUD, Grid, Hide Messages, Show or Hide Inspector, Zen Mode, Full Screen |
| Fractal | *Formula*, *User Formula*, *Plane*, *Initial Value*, Julia Mode, Julia Explorer, Orbit Inspector |
| Color | *Outside Coloring*, *Inside Coloring*, *Palette*, Default Palette, Random Palette, Color Cycling, Reverse Cycling, Smooth Coloring |
| Calculation | *Iterations*, *Bailout*, *Solid Guessing*, *Periodicity*, Recalculate, Interrupt |
| Filters | A switch for each filter, *Rotation*, *Filter Settings*, Turn Off All |
| Tools (Windows and Linux) | Command Palette, JS Console, Pause and Stop Script, Settings |
| Window (Mac) | Minimize, Zoom, Command Palette, JS Console |
| Help | xaos-rs Help, Tutorials, Frequently Asked Questions, Keyboard Shortcuts, xaos-rs on GitHub, About (not on the Mac) |

Pause and Stop Script need a place on the Mac too, perhaps in View as today.

**Implemented 2026-12-29,** as in the table, except:

- An item is called what the heading in the Inspector is called, such as "Formula Gallery" for *Formula* and "Complex Plane" for *Plane*. The headings became "Initial Value (z₀)", "Outside Coloring" and "Inside Coloring" in English.
- "Color Cycling" is "Palette Cycling", like the other labels of it.
- "Show or Hide Inspector" is a switch called "Inspector" with a checkmark.
- Pause and Stop Script are in View on the Mac.
- On the Mac, the system adds a search field to Help.
- "Bring All to Front" is left out, as it does nothing with one window. The system also added items for window tabs to Window. The program now turns window tabs off, and the maintainer confirmed on 2026-12-29 that those items are gone. The system's "Remove Window from Set" did nothing either when the maintainer tried it. Window is therefore no longer registered as the system's Window menu. That should keep the item out, along with the system's items for arranging windows, such as Fill and Center; it has yet to be confirmed.
- `Cmd/Ctrl+N` belongs to **New**, except in the browser, which opens a window with it.

### What happens to the items of XaoS

| In XaoS | Here |
| --- | --- |
| File: New | **New** is missing. It restores the start settings, as `xaos.reset()` does in scripts |
| File: Load random example | Missing, comes back |
| File: Replay | Open plays scripts already |
| File: Save configuration | Not needed, because changes are saved at once |
| Fractal: Formulae, More formulae, Incoloring, Outcoloring, Plane, Palette | One item each that opens the Inspector |
| Fractal: Fast julia mode | Julia Explorer |
| Calculation: Perturbation | *Initial Value* in Fractal. XaoS means the start value of the orbit. Here "perturbation" is the method for deep zooms, so the old name would mislead |
| Calculation: Zooming speed, Fixed step | *Position* and Settings |
| Calculation: Threads | No such setting exists here |
| Filters | Filters |
| Action: Command | JS Console |
| Action: the rest, such as text and its position | Only useful in animations, which scripts do now |
| View: Set Language | Settings |
| Help: Tutorials | Stays the only nested menu |

### Implementation

**Effort:** the maintainer counts most of this as quick work (2026-12-29). The layout comes from the style guides and from XaoS's own menus, so it needs no experiments or long tests.

1. **Quick, do first:** the new layout for each platform, the missing commands, checkmarks and disabled items, and items that open the right tab of the Inspector.
2. **Can follow later:** scrolling to the exact part of a tab, and opening menus with Alt.

- **Commands that open a part of a tab.** `FocusInspectorTab` opens only a tab. Add a target within it, scroll there and highlight it briefly. An item that seems to do nothing, because the tab is open already, would confuse people.
- **Platforms.** `MenuBarGroup` in [commands.rs](../../crates/xaos-gui/src/commands.rs) gives each command one menu. Let the layout differ by platform, for Quit, About, Preferences and the script commands. Build the native and the drawn menu in [menus.rs](../../crates/xaos-gui/src/gui/menus.rs) from the same table. `muda` has ready items for Minimize, Zoom and Hide.
- **State.** Give the menus checkmarks and disabled items, and update them when the state changes. Examples: Undo without history, Interrupt at rest, and everything that moves the view while a script runs.
- **Keyboard on Windows and Linux.** People expect to open menus with Alt and an underlined letter. Check whether `egui` can do that before promising it. Alt+drag already rotates the view.
- **Browser:** it shows the Windows layout without the commands it lacks. On a Mac, Quit and the application menu make no sense in a page.

**Decided by the maintainer (2026-12-29):** "Settings" on every platform, and "Filters" as in XaoS. The tabs should follow, so that a menu item and what it opens have the same name: "Effects" becomes "Filters", and the new tab of [item 3](#3-settings-are-in-three-places) is called "Settings". Both names need all 29 languages.

**Implemented 2026-12-29.** The menus are a table in [menu_layout.rs](../../crates/xaos-gui/src/menu_layout.rs), which both kinds of menu bar use. Both steps above are done, except for Alt. A running script now also blocks undo, redo, pasting, choosing a formula and the Julia mode, while New, Open and Open Random Example end it.

**Done when:** tests check that every command in a menu exists, that no shortcut is used twice on any platform, and which items each platform has. The maintainer has tried the menus on all three systems, and the [user guide](../user-guide.md) describes them.

## 5. A link to the project in the Help menu

**Change:** add **xaos-rs on GitHub** to the Help menu, which opens <https://github.com/jblang/xaos-rs> in the browser. Show the address and the version in the About window too, which has neither. Entries for help and the [FAQ](../faq.md) belong to the [documentation site plan](documentation-site.md#the-help-menu).

**Implemented 2026-12-29.** The address is `REPOSITORY_URL` in [commands.rs](../../crates/xaos-gui/src/commands.rs). A test checks the addresses, but nobody has clicked the links yet.

**Note:** the repository may move to the XaoS project later, so keep the address in one constant.

**Done when:** the link opens on macOS, Linux, Windows and in the browser build. `egui` can open links itself (`Context::open_url`), so no new crate should be needed.

## 6. The end of the zoom has no explanation

**Seen:** Zoltán zoomed into the Mandelbrot set until about `2.5e-250`, where it stopped. He also saw the Sierpinski carpet look strange at a magnification of `1e15`. He worked out both limits by himself.

**Now:** the zoom stops at `Viewport::MIN_SPAN` (`1e-250`) without a message. For formulas [without deep zoom](../formulas.md#formula-summary), the picture turns blocky. Only the editor for user formulas says so, and image export reports an error. The HUD shows `f64` or `PERT`, which means little to someone who doesn't know the terms.

**Idea:** show a short message once when the zoom reaches `MIN_SPAN`, and one when a formula without deep zoom passes the depth where blocks appear. A hint on the `f64` and `PERT` chip could explain the terms.

**Implemented 2026-12-29:** both messages and the hint. Each message comes once, and again only after the view has been at least ten times larger than at its limit. "Blocky" starts where neighboring pixels are closer than ordinary numbers near 1 can tell apart, a magnification of about 1e13 in a window of usual size. Scripts show neither message. The depth limit is unchanged.

**Question the maintainer promised to look into:** does a deeper limit cost speed? What the documents say so far: differences are plain `f64` values and work down to [about `1e-260`](../algorithms.md#deltas-too-small-to-square). Their exponent ends near `1e-308`, so a small extension may be cheap. Going much deeper would need numbers with a larger exponent, which are slower. None of this has been measured. Do it only if somebody wants to go deeper, because Zoltán also found that the pictures lose their appeal at that depth.

## 7. Remove dynamic resolution

**Done 2026-12-29 on `zoom-refinements`,** as the maintainer decided that day.

**Why:** the maintainer saw no difference with it on, and the zoom engine already adapts its detail to the time it has. By reading the code, it rarely started, and each change of resolution discarded all reusable lines.

**What went:** the effect with its settings, its card and command, four labels in all 29 languages, its entry in `types/scene.d.ts`, and `"dynamicResolution": false` in 185 bundled `.xaos` files. The maintainer's own five scenes, `jbl-2612-*`, still contain that line. `CoordMapping` now has one size for the calculated picture instead of two. The [mobile plan](mobile-touch-platform.md) and phase 4 of the [HiDPI plan](complete/perturbation-and-hidpi-performance.md) built on the effect. The mobile plan now names shorter frame budgets instead.

**What still opens:** scenes with `dynamicResolution`, links with `dynres` and XaoS files with `interlace`. The setting is ignored and no longer saved. A test covers each of the three.

**Checked:** a slow first picture in the browser still appears only when it is complete (`slow_browser_resets_do_not_publish_top_only_images`, and `slow_browser_reset_of_a_turned_view_keeps_its_size_until_complete` for a turned view). `./dev bench zoom`, twice for each version on the Mac, showed no clear difference, except for one wait of 138 ms while scrolling with short pauses.

**That wait isn't tied to the removal, as far as measured.** On mains power, with the computer kept awake, a longest wait over 50 ms came up in 1 of 10 runs with the effect (53 ms) and in 1 of 10 without it (108 ms). By reading the code, both versions take the same steps while the effect is off. An earlier series of 40 runs each had 0 and 5 such waits, but it ran on battery and the laptop slept around that time, so it doesn't count. Ten runs can't rule out a small difference.

**If it is needed again:** commit `c682f1d` still has it.

## 8. Icons

**Problem:** the pause button of the playback bar was an empty box, because none of the fonts had that symbol. Other buttons used whatever signs the fonts happened to have, such as `X`, `×`, `■` and `●`.

**Implemented 2026-12-30:** icons from Google's Material Symbols, in [icons.rs](../../crates/xaos-gui/src/gui/icons.rs). The program contains its own small font with them, so they look the same everywhere, including in the browser.

- **They replace the signs** for pause, play, restart, record, stop and close, and the arrow for submenus in the popup menus. The signs are gone from the translations.
- **New ones** are on the Inspector tabs and on common buttons, such as undo, copy, save, open, delete, reset and randomize. All of them keep their labels.
- **On tabs the icon is before the name.** The maintainer preferred that to an icon above it, and three lines of tabs to a wider Inspector.
- **Buttons with only an icon are square** (`buttons_with_only_an_icon_are_square`).
- **Buttons and other controls have half the corner radius** that egui gives them, at the maintainer's request. The HUD and the playback bar stay round.
- **The chips of the HUD** have icons too. The one for the palette has its strip of colors instead. The one with the render timing now toggles the status overlay instead of opening the Calculation tab (`the_speed_chip_toggles_the_status`).
- **Menus have no icons,** neither the menu bar nor the ones that open with a right click. The maintainer wants to follow Apple's guidelines there.
- **The small Julia window** keeps its buttons without icons, except for closing, because it has no room.

**Checked automatically on 2026-12-30, on a Mac:** `the_font_has_every_icon`, all other tests, lint and the browser build. A temporary test also drew two tabs, the playback bar, the HUD and a popup menu into image files, which looked right.

**Tried by the maintainer on 2026-12-30:** the icons, the HUD and the sizes in the window, with changes after each look. Not tried as far as reported: the browser, Windows and Linux.

## 9. Previews of planes and coloring modes

**Problem:** planes were a list of names, and coloring modes four menus. Names such as `iter+real` say little. The maintainer's wishlist for XaoS had this too.

**Implemented 2026-12-30:** cards like those of the formulas, for the planes and for the outside and inside coloring. `ChoiceGallery` in [scene_gallery.rs](../../crates/xaos-gui/src/gui/inspector/scene_gallery.rs) draws their pictures.

- **Every preview shows what a click leads to since 2027-01-01,** at the maintainer's request (`previews_show_what_a_click_leads_to`). The formulas have their own view, mode, seed and bailout, and the current plane, coloring, palette, filters and iteration settings. Before, they had 64 iterations, the `mu` plane and the default coloring mode, and were drawn on the interface thread in slices. `ChoiceGallery` draws them in the background now, only those in sight. Choosing the active plane goes back to its default view, as its preview shows and as the active formula does.
- **Coloring modes show the current scene with each mode since 2027-01-01,** at the maintainer's request, including the view, the other coloring mode, the Julia seed and the filters. Before, they showed the start view of the formula. So the inside modes all look the same where the view has no inside. Modes that depend on the iteration limit use the one on screen. During a zoom, a drag or the autopilot, the previews keep the scene they started with, and are drawn again at its end (`previews_follow_the_scene`).
- **Planes show the current scene on each plane since 2027-01-01,** at the maintainer's request: only the plane and the view differ, and everything else, such as the Julia seed, the coloring mode, the rotation and the filters, is the current one (`plane_scene`, `previews_follow_the_scene`). Cycling colors and a continuous rotation stand still in them.
- **Each plane has a default view of its own,** because the one of the formula often shows only a part of the set or almost nothing of it on another plane ([how it is found](../algorithms.md#conformal-plane-transforms)). Reset View, choosing a formula and choosing a plane use it. XaoS keeps the coordinates when the plane changes. At first xaos-rs did too after a zoom or a move, but the maintainer expected the view of the preview. Undo leads back to the old place (`a_plane_starts_with_its_own_default_view`). Scenes, files of XaoS and `xaos.setPlane` keep their view.
- **Cost:** 31 pictures of 324×243 pixels took 0.12 seconds together on the maintainer's Mac, for the Mandelbrot set, in a release build, in the start view. Deep views take longer. A background thread draws only the cards in sight, one after the other.
- **All previews use the current palette** and its phase, at the maintainer's request. At first they had the default one. Examples and bookmarks keep their own. While the colors cycle, the previews start at the first color, because following them would draw them all the time (`formulas_in_sight_have_previews_that_follow_the_palette`).
- **All galleries share one card,** so the thumbnails of examples and bookmarks now fill the width too. They were 96×72 before.
- **Galleries in the Inspector were tried and dropped** on the same day. They scrolled inside a tab that scrolls too, which the maintainer didn't like, whether they were half as high as the Inspector or showed two rows. The Inspector has drop-down lists now, each with a **Browse** button that opens the popup menu with the cards (`choice_row.rs`). The built-in and the user formulas had a list each for a while. They share one again, with a star after the user formulas.
- **The popup menus of `F`, `C`, `I` and `N` have the cards,** with their keys in the corners. File and Filters stay lists. The cards are 160 points wide in all of them. The popup fills the part of the picture that the Inspector and the JS Console leave free, up to the last whole column and row, and scrolls if there are more. If all cards fit, `imbalance` picks a grid of about four columns for three rows instead, such as 4 × 2 for the planes. If fewer than two columns or one row fit there, it takes the window instead (`as_many_whole_columns_and_rows_as_fit_are_in_sight`, `the_popups_show_all_cards_or_fill_the_free_part`). The search and the categories are measured, because they take one or more lines. At first the popup was too low, because `egui` gives a scroll area in a window only the default height of the window. Cards that shrank to fit were tried first, but the maintainer wanted the same size for the formulas and the coloring modes, and as many as there is room for. The arrow keys move in both directions.
- **The formula gallery moved into its popup** with its search, its categories and the menu to rename and delete saved formulas ([formula_gallery.rs](../../crates/xaos-gui/src/gui/inspector/formula_gallery.rs)). Letters choose a formula there, so the search field only gets them after a click or `/`.
- **The name, Save and Delete are right below the formula list,** at the maintainer's request. Both buttons act on the name in the field: saving overwrites the entry with that name or adds one, and deleting goes on to the next formula. Before, saving found the entry by the text of the formula, so an edited formula always became a new one and a copy under a second name wasn't possible. Now two entries can have the same text, and `SavedFormulas` remembers which one was chosen (`saving_under_the_same_name_overwrites_and_under_a_new_one_adds`, `deleting_goes_on_to_the_next_formula_and_can_be_undone`, `deleting_leaves_an_edited_or_the_only_formula_on_screen`).
- **The default user formula of XaoS isn't offered anymore.** It is Burning Ship written as text, so the list had a second one without a name. `0` and "Formula: User Formula" start with the first saved formula. The default remains for XaoS files without a formula, and for a list without any (`the_default_of_xaos_is_only_offered_without_other_formulas`).
- **The examples have a popup too,** at the maintainer's request, with `Shift+X` and **File → Examples** ([example_gallery.rs](../../crates/xaos-gui/src/gui/inspector/example_gallery.rs)). Their tab is gone. The history, which was below the position, has a tab in its place, at the maintainer's request, so the tabs after it keep their numbers. The cards show each scene in its own colors, and only those in sight are drawn. Buttons filter them by author. They have no keys, because there are 173 of them (`examples_are_chosen_by_click_arrows_or_search`).
- **The history can show a picture of each step,** at the maintainer's request, with the checkbox **Show previews** (`history_previews`, off by default). Each step has a row then, with its picture on the left, in its own colors and with its filters, and the current one is highlighted. At first they were cards in two columns, like bookmarks, but the maintainer found the order clearer with one in a row. Only those in sight are drawn, one at a time, and none during a zoom, a drag or the autopilot. Each picture is drawn once and is forgotten when its step leaves the history or the checkbox is cleared (`each_step_keeps_its_preview_until_it_leaves_the_history`, `previews_wait_for_the_end_of_a_gesture`).
- **The menu bar opens them too:** Formula Gallery and Complex Plane in **Fractal**, and both colorings in **Color**. The last three opened the Inspector before. The Command Palette still has the commands for that. User Formula and Initial Value left the menu bar, because the maintainer found them unnecessary there. The Command Palette keeps them.
- **All popup menus open in the middle of the part of the picture** that the Inspector, the JS Console and the HUD leave free, or of the window in a direction in which they don't fit there (`the_popup_is_in_the_middle_of_the_free_part_if_it_fits`).
- **The palette and true-color modes share one list** for each side, with a star for true color ([coloring.rs](../../crates/xaos-gui/src/gui/coloring.rs)). XaoS has a palette mode that switches on a second menu, where "Disabled" switches it off again. That needed four lists and a choice without a use. Choosing a palette mode is enough. Only the files of XaoS still know "Disabled", and such a scene shows the palette mode that it looks like. The popups filter by kind, and the filter doesn't change the keys or the size (`the_filter_of_the_coloring_modes_keeps_their_keys`).
- **To do later: the same for scripts and commands.** The maintainer wants the coloring calls of the JavaScript interface combined in the same way, because the distinction only matters for importing files of XaoS. The commands "Next Out Truecolor Mode" and "Next In Truecolor Mode" belong to this too. Decide then what happens to scripts and scenes that use the old calls.
- `menus_with_previews_fit_into_the_window`, `every_card_has_its_own_preview`, `arrow_keys_follow_the_cards` and `formulas_have_keys_and_a_search` cover the rest.

## Ideas from XaoS's wishlist

The maintainer's wishlist in the [Developer's Guide](https://github.com/xaos-project/XaoS/wiki/Developer's-Guide#future-plans-7) of XaoS was compared with the code on 2026-12-29. None of the ideas below has been decided.

**Still missing:**

| Idea | Now | What it would take |
| --- | --- | --- |
| Favorite palettes | Three presets, and files to save and load. A bookmark keeps a palette only together with its place | Keep named palettes beside the bookmarks and formulas in `UserConfig`, and show them under the presets. [Saved formulas](complete/user-formula-follow-ups.md) are the model. The best of these ideas, because a random palette that one likes is easily lost |
| Shortcuts of one's own | Fixed in [commands.rs](../../crates/xaos-gui/src/commands.rs) | Every command has an ID, and the registry already refuses duplicates. Needs an editor, storage and a way back to the defaults. Do it after [item 1](#1-number-keys-choose-a-formula) and the [settings tab](#3-settings-are-in-three-places) |
| GIMP gradients (`.ggr`) | Not read. GIMP and Fractint palettes are [loose end 24](loose-ends.md#24-palette-files-of-xaos-gimp-and-fractint-dont-load) | A gradient has stops, so it could fit the gradient editor better than a list of colors. Look up the format, and decide together with that loose end |
| Animations from blocks, like Scratch or Blockly | Recording and JavaScript. A [timeline](log-polar-cinema-and-timeline.md#part-b-bidirectional-keyframe-dope-sheet--js-synchronizer) is planned | Blockly is a JavaScript library, so it fits a web page around the [canvas package](embeddable-canvas.md) and not `egui`. Interesting for schools, but large. Decide after the timeline |

**Done already:** saved formulas and places, gradient editing, thumbnails for formulas, preferences apart from positions, JavaScript instead of XaoS's commands, positions as JSON, deep zoom with perturbation, a formula parser that reports errors, filters and color cycling in full color, and rendering at exact times for each frame.

**Done differently:** images and animations are rendered in the background from the `Render` tab, not in a window of their own.

**No longer needed:** compiling formulas to machine code was [put off](complete/user-formula-compiler.md), because the interpreter is fast enough. The ideas about Qt, OpenMP and C++ templates concern only the old code.

## Checks

- Every new or changed label needs a translation in all languages. `./dev test i18n` finds missing keys.
- `./dev web-check` and `./dev web-build`, because the browser shares this GUI.
- The maintainer tries the changes in the window, and on Linux the menu that `egui` draws.

## From the same chat, but elsewhere

| Topic | Where it is |
| --- | --- |
| Smooth wheel zoom, bands that fill in from top to bottom, coarse first pictures, a test on Windows | [Zoom refinements](complete/zoom-refinements.md). Zoltán tried the pushed branch on 2026-12-29 and is very happy with it |
| Tutorials and more threads in the browser | [Browser plan](browser-platform.md#remaining-work), steps 2 and 4 |
| Deep zoom for more formulas | [Perturbation for more formulas](perturbation-for-more-formulas.md) |
| Translations, their format and tools | [Translation plan](translations.md) |
| Programs to download, built by CI | [CI and releases](ci-and-releases.md) |
| Help on a website | [Documentation site](documentation-site.md) |
| Handing the repository to the XaoS project | Not decided |
