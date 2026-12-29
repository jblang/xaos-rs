# UI refinements

- **Date:** 2026-12-29
- **Status:** Planned (nothing here is started)
- **Baseline commit:** `af7eb0e` on `main`
- **XaoS references:** `uih_registermenus` in `src/ui-hlp/menu.cpp` (number keys) and `set_formula` in `src/engine/fractal.cpp` (choosing a formula)
- **Scope:** Small changes to the menus, shortcuts, settings and messages of the GUI. How zooming feels belongs to the zoom refinements, and translations to the [translation plan](translations.md).

Most items come from a chat on 2026-12-28 and 29 with Zoltán Kovács, the co-maintainer of XaoS, who tried the GUI on Linux. "Agreed" means that the maintainer said yes in that chat.

## Overview

| # | Item | Kind | State |
| --- | --- | --- | --- |
| [1](#1-number-keys-choose-a-formula) | Number keys choose a formula | Difference from XaoS | Agreed |
| [2](#2-choosing-the-active-formula-again-resets-it) | Choosing the active formula again resets it | Difference from XaoS | Agreed |
| [3](#3-settings-are-in-three-places) | Settings are in three places | Design | Decided 2026-12-29 |
| [4](#4-the-menu-layout) | The menu layout | Design | Direction decided 2026-12-29, layout proposed |
| [5](#5-a-link-to-the-project-in-the-help-menu) | A link to the project in the Help menu | Missing feature | Agreed |
| [6](#6-the-end-of-the-zoom-has-no-explanation) | The end of the zoom has no explanation | Missing message | Idea from this review, not discussed |
| [7](#7-remove-dynamic-resolution) | Remove dynamic resolution | Removal | Decided 2026-12-29, before the zoom refinements are merged |
| [8](#8-a-setting-for-a-steady-frame-rate) | A setting for a steady frame rate | Idea | For someday, after the zoom refinements are merged |

**Order:** 7 comes first, before `zoom-refinements` is merged. Items 1, 2, 5 and most of 4 are quick and don't depend on each other. The menus don't have to wait for 3: until the settings tab exists, their item opens the dialog. The maintainer may add more ideas.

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
- **Letters stay as they are.** XaoS goes on with `A`, `B` and so on for the other formulas. Here those letters have other uses.
- **Where:** the formula commands in `CommandRegistry::with_defaults` in [commands.rs](../../crates/xaos-gui/src/commands.rs) have `shortcut: None`. The Command Palette and the shortcut list take shortcuts from there.

**Done when:** a test checks all ten keys, they do nothing while a text field has the focus or a script runs, and the [controls](../user-guide.md#interactive-controls) list them.

## 2. Choosing the active formula again resets it

**Problem:** clicking the active formula in the gallery does nothing. To get back to its start view, Zoltán had to choose another formula first. In XaoS, `set_formula` always restores the view, the mode and the rotation.

**Cause:** `show_cards` in [formula_section.rs](../../crates/xaos-gui/src/gui/inspector/formula_section.rs) ignores a click on a selected card. `SessionController::set_formula` itself has no such check, so the Command Palette already resets the view.

**Change:** remove the check for all three kinds of cards. A built-in or unsaved formula gets its default view, and a saved one gets the view, mode and bailout it was saved with. The reset is one undo step, so a click by mistake loses nothing. `R` keeps working too.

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

1. Add a `Settings` tab with the content of [prefs_dialog.rs](../../crates/xaos-gui/src/gui/prefs_dialog.rs) and remove the dialog. `Cmd/Ctrl+,` and the menu open the tab, also if the Inspector is closed.
2. Remove the theme and language pickers from the Inspector header, and the **Save Preferences** button.
3. Save after a slider is released, not on every step of it. If saving fails, show the message once, not for every change.
4. Keep a **Reset to Defaults** button. It now takes effect at once, so it asks first. As today, it keeps bookmarks and saved formulas.
5. Keep the switches for the HUD, grid and messages in the View menu too. They are commands with shortcuts, which people also use while exploring. Decide whether these switches save as well. Today only the dialog does.

**Check:** nine tabs have to fit at the smallest width of the Inspector, also in long languages.

**Wait for:** the branch `zoom-refinements`, which adds the wheel settings to the dialog. Its plan also has an open decision about them. The [navigation preferences](loose-ends.md#21-loading-a-url-resets-the-navigation-preferences) that reset when a link is opened are best fixed first, or the tab would show values that aren't saved.

**Done when:** each setting has one home besides its command, a changed setting survives a restart on the desktop, and the [user guide](../user-guide.md#bookmarks-and-preferences) describes the tab. In the browser, settings still last only for the session.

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
| Window (Mac) | Minimize, Zoom, Command Palette, JS Console, Bring All to Front |
| Help | xaos-rs Help, Tutorials, Frequently Asked Questions, Keyboard Shortcuts, xaos-rs on GitHub, About (not on the Mac) |

Pause and Stop Script need a place on the Mac too, perhaps in View as today.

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

**Done when:** tests check that every command in a menu exists, that no shortcut is used twice on any platform, and which items each platform has. The maintainer has tried the menus on all three systems, and the [user guide](../user-guide.md) describes them.

## 5. A link to the project in the Help menu

**Change:** add **xaos-rs on GitHub** to the Help menu, which opens <https://github.com/jblang/xaos-rs> in the browser. Show the address and the version in the About window too, which has neither. Entries for help and the [FAQ](../faq.md) belong to the [documentation site plan](documentation-site.md#the-help-menu).

**Note:** the repository may move to the XaoS project later, so keep the address in one constant.

**Done when:** the link opens on macOS, Linux, Windows and in the browser build. `egui` can open links itself (`Context::open_url`), so no new crate should be needed.

## 6. The end of the zoom has no explanation

**Seen:** Zoltán zoomed into the Mandelbrot set until about `2.5e-250`, where it stopped. He also saw the Sierpinski carpet look strange at a magnification of `1e15`. He worked out both limits by himself.

**Now:** the zoom stops at `Viewport::MIN_SPAN` (`1e-250`) without a message. For formulas [without deep zoom](../formulas.md#formula-summary), the picture turns blocky. Only the editor for user formulas says so, and image export reports an error. The HUD shows `f64` or `PERT`, which means little to someone who doesn't know the terms.

**Idea:** show a short message once when the zoom reaches `MIN_SPAN`, and one when a formula without deep zoom passes the depth where blocks appear. A hint on the `f64` and `PERT` chip could explain the terms.

**Question the maintainer promised to look into:** does a deeper limit cost speed? What the documents say so far: differences are plain `f64` values and work down to [about `1e-260`](../algorithms.md#deltas-too-small-to-square). Their exponent ends near `1e-308`, so a small extension may be cheap. Going much deeper would need numbers with a larger exponent, which are slower. None of this has been measured. Do it only if somebody wants to go deeper, because Zoltán also found that the pictures lose their appeal at that depth.

## 7. Remove dynamic resolution

**Decided by the maintainer (2026-12-29):** remove the effect before `zoom-refinements` is merged. Not started. This settles "Keep or remove dynamic resolution" in the browser plan on that branch, so the comparison in the browser described there is no longer needed.

**Why:** the maintainer sees no difference with it on, and the zoom engine already adapts its detail to the time it has. By reading the code, it rarely starts, and each change of resolution discards all reusable lines.

**What goes:**

- **Core:** `filters/dynamic_res.rs`, its settings and its `FilterId`. Rotation uses `blend_4` from that file, so move it to `rotate.rs`. The separate "base" and "render" sizes in `CoordMapping`, `pixel_scale` in `SampleBufferView` and the average frame time in `render_thread.rs` serve only this effect.
- **GUI and browser:** the card under Effects, the command, and the line in `xaos-web` that turns it on at the start.
- **Text and files:** four labels in all 29 languages, the entry in `types/scene.d.ts`, `"dynamicResolution": false` in 187 bundled `.xaos` files, and the mentions in the documents. The [mobile plan](mobile-touch-platform.md) and phase 4 of the [HiDPI plan](complete/perturbation-and-hidpi-performance.md) build on the effect and need another answer or none.

**What must keep working:** scenes with `dynamicResolution`, links with `dynres` and XaoS files with `interlace` still open, and the setting is ignored. Scenes reject unknown settings, so this name needs an exception.

**If it is needed again:** commit `c682f1d` on `zoom-refinements` still has it.

**Done when:** tests open an old scene, link and XaoS file that use the setting, a slow first picture in the browser still appears only when it is complete, and `./dev bench zoom` is no worse than before.

## 8. A setting for a steady frame rate

**Idea of the maintainer, 2026-12-29,** for someday and not for the branch `zoom-refinements`.

**Problem:** when a computer can't keep up, [frame pacing](../architecture.md#frame-pacing) lowers the rate of a zoom, for example from 75 to 37.5 pictures per second. That is rare now, but the maintainer finds each change jarring and would like none at all. On their older Linux computer they saw no difference between about 37 and over 50 pictures per second ([zoom refinements, item 20](zoom-refinements.md#20-zooms-are-jerky-on-an-older-linux-computer)).

**Change:** let zooms start at a lower rate and never go above it. It would be off by default, because faster computers keep the full rate.

**To decide:**

- **A checkbox or a slider.** A checkbox could choose half the rate of the display. A slider for the highest rate allows more, but only whole fractions of the display's rate are even, such as 75, 37.5 and 25 at 75 Hz. So it needs a few steps instead of any number.
- **What happens in places that are too hard even for the lower rate.** The rate can fall further, as now, or the picture gets coarser. Only the second rules out every change, and it can't always work, because part of each frame takes the same time for a coarse picture.

**Where:** a lower limit for `refreshes` in `FramePace` ([frame_pace.rs](../../crates/xaos-gui/src/gui/frame_pace.rs)). The setting depends on the computer, so it belongs in the preferences and not in positions or links. The browser has no frame pacing, so hide it there.

## Ideas from XaoS's wishlist

The maintainer's wishlist in the [Developer's Guide](https://github.com/xaos-project/XaoS/wiki/Developer's-Guide#future-plans-7) of XaoS was compared with the code on 2026-12-29. None of the ideas below has been decided.

**Still missing:**

| Idea | Now | What it would take |
| --- | --- | --- |
| Favorite palettes | Three presets, and files to save and load. A bookmark keeps a palette only together with its place | Keep named palettes beside the bookmarks and formulas in `UserConfig`, and show them under the presets. [Saved formulas](complete/user-formula-follow-ups.md) are the model. The best of these ideas, because a random palette that one likes is easily lost |
| Shortcuts of one's own | Fixed in [commands.rs](../../crates/xaos-gui/src/commands.rs) | Every command has an ID, and the registry already refuses duplicates. Needs an editor, storage and a way back to the defaults. Do it after [item 1](#1-number-keys-choose-a-formula) and the [settings tab](#3-settings-are-in-three-places) |
| Thumbnails for coloring modes | Formulas have thumbnails and palettes a strip of colors. Coloring modes are lists of names such as `iter+real` | Draw the current view small in each mode. The names say little, so this helps beginners most. Measure the cost, because some modes need extra data for each pixel |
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
| Smooth wheel zoom, bands that fill in from top to bottom, coarse first pictures, a test on Windows | The zoom refinements plan on the branch `zoom-refinements`. Zoltán tried the pushed branch on 2026-12-29 and is very happy with it |
| Tutorials and more threads in the browser | [Browser plan](browser-platform.md#remaining-work), steps 2 and 4 |
| Deep zoom for more formulas | [Perturbation for more formulas](perturbation-for-more-formulas.md) |
| Translations, their format and tools | [Translation plan](translations.md) |
| Programs to download, built by CI | [CI and releases](ci-and-releases.md) |
| Help on a website | [Documentation site](documentation-site.md) |
| Handing the repository to the XaoS project | Not decided |
