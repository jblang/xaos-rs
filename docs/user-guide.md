# User guide

See the [README](../README.md) for the first launch and basic controls. Run the commands below from the repository root. If the task runner is available, `./dev run` can replace `cargo run --release --`.

## Exploring the GUI

| Area | What you can do |
| --- | --- |
| Fractal | Choose among [32 formulas](formulas.md) or [write your own](#write-your-own-formula), switch between parameter and Julia views, select a complex-plane transform, and inspect orbits. Use the live Julia Explorer in picture-in-picture or split view. |
| Calculation | Adjust iterations, bailout, periodicity, solid guessing, and perturbation settings; inspect engine telemetry. |
| Position | Edit coordinates and configure automatic navigation. |
| Color | Choose coloring modes and palette presets, edit gradient stops, generate seeded palettes, import/export palettes, and animate colors with live cycling. |
| Filters | Enable rotation, antialiasing, edge detection, embossing, pseudo-3D, stereograms, motion blur, and starfield effects. |
| History | Undo and redo, or click a step to go back to it. **Show previews** shows a picture of each step. |
| Bookmarks | Save the current position and browse saved locations as thumbnail cards. Click to load; right-click to copy the position URL or remove a bookmark. |
| Render | Record JavaScript sessions, run scripts, render full-quality PNGs, and render animation sequences or MP4 video. |
| Settings | Choose theme and language, how the mouse and wheel zoom, the frame rate of zooms and what is shown over the picture. See [bookmarks and settings](#bookmarks-and-settings). |

The desktop interface provides nine Inspector tabs, [menus](#menus), a searchable Command Palette, fullscreen and Zen modes, and settings that are kept. Translations include 29 locales with English fallback.

## Write your own formula

1. In the `Fractal` tab, choose one with a star from the **Formula** list, or run "Formula: User Formula" from the Command Palette.
2. Edit the two fields. `z =` computes the next `z`, and `z₀ =` is the start of each orbit.
3. Press Enter or select **Apply**. The view stays where it is, and undo restores the previous formula. "Not applied" beside the button means the fields differ from the formula on screen.

If the text has an error, the editor underlines it and the last valid image stays.

### Save a formula

Type a name in the field below the **Formula** list and select **Save**. Like a built-in formula, a saved one has its own view, bailout and mode: the gallery keeps the current ones, with the seed in Julia mode, and choosing it brings them back. Choose the active formula again, saved or built in, to go back to its start view. One undo returns to where you were. The field has the name of the active formula, also while you edit its text. Saving under the same name overwrites the saved formula, and a new name saves another one. Text that you typed but didn't apply is applied first. The button with the trash can deletes the saved formula with the name in the field. If it is on screen, the next one takes its place. If you deleted it by mistake, undo and select **Save**. You can also right-click a card in the [gallery](#menus-by-key) to rename or delete it. The GUI, the history and new bookmarks call a saved formula by its name, and an unsaved one by its text.

The gallery starts with the formulas in the tables below, except the two that are built in, and with those of the example files that come with XaoS. **Restore examples** in its **User** category brings back the ones you deleted. Saved formulas are kept with the settings on the desktop. The browser forgets them when the page closes. The [formula reference](formulas.md#user-formulas) lists the variables, functions and differences from the original XaoS.

Scenes, links and recordings contain the text of the formula. User formulas render more slowly than built-in ones. Formulas made only of `+`, `-`, `*`, positive whole powers and division by constants, such as `z^3-z+c`, zoom as deep as the built-in ones and support distance estimation, but a full deep image can take a second or more. Formulas that also use other division, `exp`, `sin`, `cos`, `sinh`, `cosh`, `re`, `im` or absolute values of real numbers, such as Magnet, `c*sin(z)` or Burning Ship, zoom as deep, often more slowly, and have no distance estimation. All others become blocky beyond a magnification of about 1e13, and the editor says so.

### Formulas to try

| `z =` | `z₀ =` | Common name | What you get |
| --- | --- | --- | --- |
| `c*z*(1-z)` | `0.5` | Logistic map | Two mirrored Mandelbrot-like halves. Built in as Lambda |
| `((z^2+c-1)/(2z+c-2))^2` | `0` | Magnet type 1 | A dark shape surrounded by bubbles. Built in as Magnet 1 |
| `z^2+c/z` | `1` | McMullen map | Three clusters of nested rings |
| `z^4+c/z^2` | `1` | McMullen map | Five clusters of nested rings |
| `c*(z+1/z)` | `1` | | A glowing circle with fine dust inside |
| `c*cos(z)` | `0` | Cosine map | A chain of shapes along the horizontal axis. Zoom out to see more |
| `c*sinh(z)` | `1` | Hyperbolic sine map | A vertical star with lacy arms |
| `c*exp(z)` | `0` | Exponential map | A large disc with rounded bulbs, repeating vertically. Zoom out to see more |
| `(re(z)-i*im(z))^3+c` | `0` | Cubic multicorn | A four-armed cross. With `^2` it is the Tricorn, or Mandelbar |
| `z^2+c+p*0.5` | `0` | Phoenix variant | A Mandelbrot-like shape that also depends on the previous `z` |

These look best with **Bailout²** set to `100` in the `Calculation` section. The default of `4` cuts most of them off with a circle, and also hides the outer parts of `c*cos(z)`, `c*sinh(z)` and `c*exp(z)` above. Zoom out until the span is about the number in the last column.

| `z =` | `z₀ =` | Common name | What you get | Span |
| --- | --- | --- | --- | --- |
| `c*sin(z)` | `pi_2` | Sine map | A row of touching discs with spires, repeating sideways | 8 |
| `cos(z)+c` | `0` | | An endless chain of heart and clover shapes | 10 |
| `c*cosh(z)` | `0` | Hyperbolic cosine map | Two large lobes with branching arms, repeating vertically | 6 |
| `c*z*exp(-z)` | `1` | Ricker map | Two unequal discs whose arms spread out to the right | 30 |
| `sin(z)*cos(2*z)+c` | `0.3` | | A chain of many different small shapes under a row of spires | 6 |
| `z^2+c+0.1*z^-2` | `0.1^0.25` | Perturbed Mandelbrot | A small Mandelbrot facing a crescent of foam | 4 |
| `z^2*exp(z/(z+3))+c` | `0` | | A swollen Mandelbrot with a smaller one at its tip | 5 |
| `abs(re(z^2)-0.3)+i*im(z^2)+c` | `0` | Celtic variant | An arrowhead with twigs behind it. Without `-0.3` it is the Celtic Mandelbrot | 5 |

Fractional powers such as `z^2.5+c` also work, with visible seams. Switch any of these to Julia mode, or move the pointer along an edge with the Julia Explorer on.

## Launch at a location

```bash
# Smoothly zoom from the default view into a target
cargo run --release -- --zoom-to -0.7436438870371587 0.13182590420531197 1e-12

# Jump directly to the same location
cargo run --release -- --goto -0.7436438870371587 0.13182590420531197 1e-12

# Evaluate JavaScript without opening a window
cargo run --release -p xaos-headless -- eval 'JSON.stringify(xaos.getScene().view)'
```

## CLI options

There are two programs. `cargo run --release` starts the GUI, `xaos-rs`, which takes these options:

| Option | Description |
| --- | --- |
| `--zoom-to <X> <Y> [TARGET_SPAN]` | Start at the default view and smoothly zoom into `(X, Y)`, optionally stopping at `TARGET_SPAN`. |
| `--goto <X> <Y> [SPAN]` | Jump directly to `(X, Y)` at `SPAN` (default `2.5`). |
| `--x <X> --y <Y> [--span <SPAN>] [--zoom]` | Named target coordinates; jump by default or add `--zoom` to animate. |
| `--url <POSITION_URL>` | Restore a shareable position URL. |
| `<FILE>` | Open a position, script or exported PNG. |
| `--scene <FILE> --script <FILE>` | Open a position and run a script that starts from it. Each option also works alone. |
| `-h`, `--help` | Show usage help. |

`cargo run --release -p xaos-headless --` starts `xaos-cli`, which never opens a window:

| Command | Description |
| --- | --- |
| `render-image`, `render-anim` | Render an image or an animation. See [offline rendering](#offline-rendering-and-export). |
| `convert <FILE> -o <FILE.xaos>` | Convert a XaoS `.xpf` or `.xaf` file. |
| `eval '<JS_CODE>'` | Evaluate JavaScript in a new session and print its result. |
| `speedtest` | Measure RGBA packing, four-lane evaluation, perturbation and zooming. `--full` adds workloads such as 4K, filters and arbitrary-precision arithmetic. |
| `help`, or any command with `--help` | Show usage help. |

The GUI also accepts a position URL without `--url`. Coordinates accept decimal strings so deep-zoom targets retain their precision. A user formula is written `formula=user&expr=…&init=…`, and `init` may be left out for `0`. In a URL typed by hand, write `+` as `%2B`: a plain `+` means a space, and `z^2+c` would become `z^2 c`, which multiplies.

## Interactive controls

`Cmd/Ctrl` means Command on macOS and Control elsewhere. Mouse controls below describe the default navigation settings; the `Settings` tab also offers left-drag panning, fixed-step zoom and a zoom that follows the mouse wheel. It goes as far as the wheel turns, so turning faster zooms faster, and suits wheels that spin freely. **Zoom per notch** sets how far. On a Mac it starts lower, because macOS counts a quick turn as many notches.

| Input | Action |
| --- | --- |
| Left / right mouse (hold) | Zoom in / out toward the cursor. |
| Middle-drag, or drag with left and right held together | Pan. Lift one of the two buttons to zoom with the other, and press it again to go on panning. |
| Ctrl+left / right mouse (hold) | Zoom out / in, the other way around. |
| Cmd+left-drag or right-drag (macOS) | Pan, like the middle button. |
| Mouse wheel | Zoom smoothly toward the place where you turned the wheel, until one second after the last notch. Moving the mouse does not change the place. Click or turn the wheel back to stop sooner. |
| Scroll on a trackpad | Zoom toward the cursor as far as the fingers move. |
| Shift+drag | Draw a zoom box. Drag inside to move it or use its handles to resize or rotate. Press Enter or double-click inside to commit, or click outside to cancel. |
| Alt+left-drag or right-drag | Rotate the view. |
| Press or release Ctrl, Cmd or Alt while holding the left or right button | Switch at once between zooming in, zooming out, panning and rotating. It all stays one undo step. Shift has no effect then. |
| Up / Down | Increase / decrease zoom speed. |
| Left / Right | Decrease / increase the iteration limit. While the palette cycles, they change its speed instead, and otherwise the speed of a continuous rotation. |
| `1` to `9` and `0` | Step through the [formulas of a category](#formulas-by-number). |
| `R` or `Cmd/Ctrl+R` | Recalculate. |
| `Z` | Interrupt calculation. |
| Shift+`Z` | Reset the view to the default one of the formula and the plane. |
| Space | Cancel auto-zoom. |
| Esc | Close a dialog or zoom box, leave Zen Mode, or cancel auto-zoom. |
| `A` | Toggle autopilot. |
| `Cmd/Ctrl+Z` or `U` | Undo. |
| `Cmd/Ctrl+Shift+Z`, or `Ctrl+Y` on Windows and Linux | Redo. |
| `D` | Default palette. |
| `P` | Generate a random palette with one of XaoS's three algorithms. Undo steps back through them. |
| `[` / `]` | Previous / next palette preset. |
| `+` or `=` / `-` | Shift the palette forward / backward. |
| `Y` / Shift+`Y` | Toggle / reverse palette cycling. |
| `S`, `E`, `F`, `C`, `I` or `N` | Open a [menu in the middle of the window](#menus-by-key): File, Filters, Formula Gallery, Outside Coloring, Inside Coloring or Complex Plane. |
| `K` | Toggle periodicity checking. |
| `M` | Switch between the parameter view and a Julia set. |
| `J` | Toggle the live Julia Explorer. |
| `X` | Open a random example. |
| `Shift+X` | Browse the [examples](#menus-by-key). |
| `B` / `T` / `W` | Toggle motion blur / continuous rotation / the pseudo-3D heightmap. |
| `.` | Pause or resume the running script or tutorial. |
| `O` | Toggle the orbit inspector. |
| `G` | Toggle the Cartesian grid. |
| `L` | Toggle the telemetry HUD. While you hold a mouse button, its last entry names what the mouse does. |
| `/` | Toggle the status overlay. |
| `V` | Toggle hidden messages. |
| `Cmd/Ctrl+Shift+C` / `Cmd/Ctrl+Shift+V` | Copy / paste coordinates. Paste also accepts a position URL. |
| `Cmd/Ctrl+Shift+U` | Copy a shareable position URL. |
| Tab | Toggle Zen Mode. |
| F11 | Toggle fullscreen. |
| `Cmd/Ctrl+B` | Toggle the Inspector. |
| `Cmd/Ctrl+1` through `Cmd/Ctrl+8` | Open an Inspector tab in the order listed above. |
| `Cmd/Ctrl+K` | Open the Command Palette. |
| `Cmd/Ctrl+Shift+J` or `!` | Toggle the JS Console. |
| `Cmd/Ctrl+/` | Show all keyboard shortcuts. |
| `Cmd/Ctrl+,` or `Cmd/Ctrl+9` | Open the settings. |
| `Cmd/Ctrl` with `+`, `-` or `0` | Larger, smaller or normal UI scale. In a browser, these keys zoom the whole page instead. |
| `H`, or F1 on Windows and Linux | Open this guide in the web browser. |
| `Cmd/Ctrl+N` | Go back to the start settings. It can be undone. In the browser GUI, use **File → New**. |
| `Cmd/Ctrl+O` / `Cmd/Ctrl+S` | Open a file / save the position. |
| `Cmd/Ctrl+Q` | Quit. |

The floating HUD shows magnification, evaluator mode (`f64` or `PERT`), render timing, iteration count, formula, and palette information, with indicators for auto-zoom and autopilot. `f64` means ordinary numbers, which are fastest, and `PERT` the perturbation method for deep zooms. Click its chips to open the corresponding Inspector tab or stop automatic navigation. The one with the render timing toggles the status overlay, like `/`. The menus and Command Palette contain further commands without shortcuts, including individual filter toggles and coloring-mode cycling.

A message appears when a zoom reaches the smallest view there is, a span of `1e-250`. Another one appears when a formula without [deep zoom](formulas.md#formula-summary) gets so deep that its picture turns blocky.

While a script or tutorial plays, it controls the camera. Canvas mouse input is ignored until it finishes or you stop it, and so are `A`, `Z`, Shift+`Z`, `M`, Space, undo and redo, pasted coordinates and the keys for the zoom speed and the formulas. Their menu items are disabled. **New**, **Open** and **Open Random Example** end the script.

### Menus

The menus follow the habits of each system. macOS has the native menu bar, with **Settings**, **About** and **Quit** in the application menu and the Command Palette and JS Console in **Window**. On Windows and Linux, these are in **Tools**, **Exit** is in **File** and **About** in **Help**. The browser GUI has the Windows menus without the commands it [doesn't support](../crates/xaos-web/README.md#rendering-and-current-limits).

Switches have a checkmark while they are on, and items that can't be used at the moment are disabled. **Formula Gallery** and **Complex Plane** in **Fractal**, and **Outside Coloring** and **Inside Coloring** in **Color**, open the [menus with previews](#menus-by-key). Items such as **Calculation → Bailout²** open the Inspector at that setting and highlight it briefly.

The entries for help and the FAQ open these documents on GitHub in the web browser.

### Formulas by number

Each number key chooses the first formula of a category. Press it again for the next one. After the last, it starts over. The formula opens at its start view.

| Key | Category | Formulas |
| --- | --- | --- |
| `1` | Mandelbrot Powers | Mandelbrot, Mandelbrot³, ⁴, ⁵, ⁶ and ⁹ |
| `2` | Mandelbrot Variants | Mandelbar, Burning Ship, Lambda, Triceratops |
| `3` | Memory | Phoenix, Manowar, Spider, Octo. Each step also uses a value that an earlier one left. |
| `4` | Magnet | Magnet 1, Magnet 2 |
| `5` | Other | Catseye, Beryl |
| `6` | Newton | Newton (z³ - 1), Newton (z⁴ - 1) |
| `7` | Sierpinski | Sierpinski, Golden Sierpinski, Sierpinski Carpet, Carpet 4 |
| `8` | Barnsley | Barnsley 1, 2 and 3, Symmetric Barnsley |
| `9` | Snowflakes & Circles | Koch Snowflake, Hornflake, Circle 7, Clock |
| `0` | User formulas | The one used last, or else the first [saved one](#save-a-formula), then the others |

In XaoS, each number and letter chooses one formula. `1`, `6` and `8` still begin with the same ones.

### Menus by key

As in XaoS, some keys open a menu in the middle of the window, or of the part beside the Inspector if it fits there. Its rows have the keys `1` to `9`, then `0`, `A`, `B` and so on. For example, `C` `7` chooses biomorphs outside the set, and `E` `4` switches the starfield. You can also click a row, or use the arrow keys and Enter. The formulas, coloring modes and planes are cards with previews, and the key is in the corner of each. Each preview shows what choosing it leads to, with the current palette and other settings. While the colors cycle, the previews stay at the first color. **Browse** beside a list in the Inspector opens the same cards. Choosing a row closes the menu, and so does Esc or a click outside.

A star after a name marks a user formula or a true-color mode. In the menus for coloring, **All**, **Palette** and **Truecolor** choose which modes are shown. The keys stay the same.

`Shift+X` or **File → Examples** shows the bundled scenes in their own colors, with the author below the title. The buttons at the top show all of them or those of one author. There are too many for keys, so use the arrow keys, or press `/` and type a title or an author.

The formula gallery also has the [categories](#formulas-by-number) and a search. Click its field or press `/` to type, and Enter to choose the first formula found. Here each number or letter chooses one formula. The order is that of the categories, not of XaoS.

XaoS opens the inside coloring with `F` and the planes with `I`, and has no key for a list of formulas. The rows have the same keys as in XaoS as far as both programs have the same entries. Sobel edge detection and rotation take the places of the interlace filter and the palette emulator, which xaos-rs doesn't have. Smooth coloring is `C` `0`, and `C` `1` turns it off.

### Julia Explorer

Press `J` to see the Julia set for the point under the cursor. While the explorer is open in the parameter view:

- Click the main canvas to lock the seed, and click again to resume following the cursor. The preview's **Lock/Unlock** button does the same.
- Left-hold zoom and panning with the left button, alone, with the right one or with a key, are unavailable, because left click controls the seed. Use the scroll wheel, right-hold or middle-drag.
- **Move** switches the floating preview between the bottom-right and top-left corners. **Split** and **PiP** change its layout.
- **Adopt** opens the previewed Julia set in the main view.

## Bookmarks and settings

The `Settings` tab (`Cmd/Ctrl+,`) contains everything that belongs to you and not to a picture: theme, language, navigation, and what is shown over the picture. Opening a scene, a link or a bookmark never changes them, and neither does undo.

On desktop, every change is saved at once, and a slider when you release it. The end of the tab shows the path to `config.toml`, which stores bookmarks, saved formulas and settings together. Files you save with **Save Position** live wherever you chose to save them.

| Platform | Configuration file |
| --- | --- |
| macOS | `~/Library/Application Support/xaos-rs/config.toml` |
| Linux | `$XDG_CONFIG_HOME/xaos-rs/config.toml` if set, otherwise `~/.config/xaos-rs/config.toml` |
| Windows | `%APPDATA%\xaos-rs\config.toml` |

**UI scale** makes the whole GUI smaller or larger, from 75 to 200 %, except the menu bar of macOS. The slider takes effect when you release it. The picture keeps its resolution.

With **Transparent inspector**, which is on at first, the Inspector floats over the right side of the picture, so the picture keeps its size when it opens. Without it, the Inspector is opaque and the picture becomes narrower while it is open. **Transparency** sets how much of the picture shows through everything that lies over it, such as the Inspector, the HUD, windows, menus, messages, the playback bar and the JS Console, from 0 to 80 %. It starts at 25 %. If the text is hard to read, choose less. Without **Transparent inspector**, this applies to everything but the Inspector.

Two settings on the desktop help if zooms aren't steady:

- **Zoom frame rate** shows new pictures at the full rate of your display, or at 1/2, 1/3 or 1/4 of it. If the rate keeps changing during zooms, choose a lower one that your computer can hold. Zooms keep their speed. In very difficult places, the rate can still fall further.
- **Keep the processor awake while zooming** can make zooms smoother on computers that slow their processor down in short pauses, but uses more power. It is on by default on Linux, and needs a processor with at least 4 threads.

The switches for the HUD, the grid and the messages are also in the **View** menu, and saved from there too. **Reset to Defaults** asks first and keeps bookmarks and saved formulas. To back up or transfer everything, close the GUI and copy `config.toml`. Keep a copy of any existing destination file before restoring a backup, then reopen the GUI. The file may be absent until you change a setting or a bookmark.

If `config.toml` can't be parsed, for example after a hand edit, the GUI reports the error and starts with defaults. The next save first copies the original to `config.toml.invalid` (or `config.toml.invalid-1`, and so on) in the same folder. Fix that copy and restore it to recover your bookmarks.

In the [browser GUI](../crates/xaos-web/README.md#rendering-and-current-limits), bookmarks and settings last only for the current session. Reloading the page clears changes.

## Positions and scripting

A `.xaos` file holds either a position or a script. The contents decide how it opens, not the name, so `.json` and `.js` files work too, as do [files of the original XaoS](#original-xaos-files). Open them through the file dialog, by drag-and-drop or from the command line. The browser GUI opens positions only.

### Positions

**Save Position** (`Cmd/Ctrl+S`) writes the formula, view, calculation settings, coloring, palette and filters as JSON. Coordinates are text, which keeps all the digits of a deep zoom. A file name that ends in `.txt` writes a plain-text coordinate dump instead, which can't be opened again.

The file can be edited. The [scene declarations](../types/scene.d.ts) list the settings and their allowed values. Settings you remove keep the value they had before the file was opened, and a mistake gives an error that names the setting. Positions saved as `.xaos.json` by earlier versions no longer open.

Use a saved position when you need an exact copy. A position URL is shorter and omits fine-tuning such as solid guessing, filter seeds and 3D lighting. Neither one stores your settings.

### Original XaoS files

Open `.xpf` and `.xaf` files, and PNGs saved by the original XaoS, like any other file. A file with a single picture opens as a position. One that moves, pauses, or shows text or lines becomes a script and plays. **Save Position** saves an opened position as `.xaos`. To save an animation as an editable script, convert it:

```bash
cargo run --release -- convert animation.xaf -o animation.xaos
```

- **Missing pieces:** commands that can't be used are left out, and the rest still opens. The GUI shows the first problem and lists all of them in the JavaScript console. `convert` prints them, with line numbers.
- **Several files:** `(load "file")` reads only from the folder of the opened file. Texts for `(message key)` come from `en.cat` in that folder, or in a `catalogs` folder inside or beside it. The browser can't read either.
- **Outside coloring** is missing from positions and PNGs saved by XaoS 4.3.3 to 4.3.8, so they open with the `iter` mode. XaoS itself loses it too.
- **User formulas** are opened too, with a few [differences from XaoS](formulas.md#user-formulas). A file whose formula doesn't compile isn't opened, since another formula would show a different picture.
- **Small differences:** `edge` and `edge2` can't be on together, and black captions appear in white.
- **Saving** in the original format isn't possible.

### Scripts

JavaScript scripts control the same session used by the UI. For example, save this as `tour.xaos` and launch it with `cargo run --release -- tour.xaos`:

```javascript
xaos.reset();
overlay.setCaption("Into Seahorse Valley", { position: "top" });
await xaos.morphView(
  { x: "-0.7436438870371587", y: "0.13182590420531197", span: 1e-12 },
  { duration: 8, easing: { rampIn: 1, rampOut: 2 } }
);
overlay.setCaption(null, { position: "top" });
xaos.setPalette({ preset: "ocean-fire" });
await xaos.waitComplete();
```

- `xaos.setScene(settings)` takes the same settings as a saved position, so you can paste a whole file or only a few lines, such as `xaos.setScene({ filters: { edge: true } })`. `xaos.getScene()` returns the current ones.
- `setPalette`, `setView` and the other setters each take one part of the scene. Settings you leave out keep their value.
- `xaos.reset()` restores the settings of a new GUI session. Without it, a script continues from what is on the screen.
- `sleep`, the `morph` functions, `showCaption` and `waitComplete` take time, so put `await` before them. They need a running script, so the JS Console and `eval` reject them, along with `startZoom`. All other calls take effect at once.
- Use strings for coordinates that need more precision than JavaScript numbers provide.
- Misspelled names and impossible values stop the script with an error that names the setting.

Scripts can also change formulas, animate Julia seeds and rotation, and draw captions and lines. The [declarations](../types/xaos.d.ts) describe every call, and an editor such as VS Code can use them to complete and check your code. The [endless zoom](../crates/xaos-headless/assets/examples/for_review/endless-zoom.xaos) calculates where to go as it plays, and the [bundled tutorials](../crates/xaos-headless/assets/tutorials) are longer examples. A script can play one with `await playTutorial("an-introduction-to-fractals/julia-set")`.

Open tutorials from the Help menu. Playback controls pause, restart, seek and change the speed from 0.5× to 4×. The `Render` tab records your own session as a script that starts with all the current settings, so it plays the same whatever was open before.

## Offline rendering and export

Export renders at the size you choose, independently of the window. It never uses reduced-quality interactive frames. See the [export architecture](architecture.md#offline-rendering-and-export) for how it works.

### From the GUI

**File → Render…** opens the `Render` tab, which sets the resolution, 1×/2×/4× supersampling, PNG channel depth, exact mode, frame rate, resume and optional MP4 encoding. Enable **Show render crop** to preview the captured area. **Render Image…** and **Render Animation…** in that tab use these settings. For a quick picture, **File → Save Image…** uses the size of the canvas and no supersampling.

Exports run in the background with progress and a cancel button. Animation export asks for a script, then an output folder or MP4 file.

### From the command line

These commands open no window:

```bash
cargo run --release -p xaos-headless -- render-image --scene position.xaos -o poster.png --width 7680 --height 4320 --aa 2
cargo run --release -p xaos-headless -- render-anim --script tour.xaos -o frames --fps 60
cargo run --release -p xaos-headless -- render-anim --script tour.xaos -o frames --fps 60 --resume
cargo run --release -p xaos-headless -- render-anim --script tour.xaos --video tour.mp4 --fps 30
```

`xaos-cli` builds without the GUI's window and graphics dependencies.

| Option | Applies to | Description |
| --- | --- | --- |
| `--scene FILE` | Both | Position or exported PNG to render, or to start an animation from. `render-image` requires it. |
| `--script FILE` | Animation | JavaScript to play. Required. |
| `-o`, `--output PATH` | Both | Image file, or frame directory (default `frames`). |
| `--width N`, `--height N` | Both | Output size, default 1920×1080, up to 65536 per side. |
| `--aa N` | Both | Supersampling per axis: 1 (default), 2 or 4. A scene's own antialiasing filter can raise it. |
| `--sixteen-bit` | Both | 16-bit PNG channels. This does not add color precision, because the engine's colors are 8-bit. |
| `--slowmode`, `--exact` | Both | Disable periodicity shortcuts. Every output pixel is calculated either way. |
| `--tile-size N` | Both | Working tile size, default 256, up to 4096. It affects memory and speed, not the image. |
| `--fps N` | Animation | Frame rate, default 60, up to 1000. |
| `--duration SECONDS` | Animation | Render exactly this long, even if the script ends earlier or later. |
| `--max-frames N` | Animation | Safety limit, default 216000. Reaching it before the animation ends is an error. |
| `--resume` | Animation | Continue an interrupted PNG sequence. |
| `--video FILE.mp4` | Animation | Encode with `ffmpeg` instead of writing PNGs. |
| `--locale CODE` | Animation | Subtitle language, default `en-US`. |

Images keep the scene's framing on the command line. In the GUI they are cropped to fit within the visible canvas.

### Still images

PNG is the recommended format. Memory use stays bounded at poster sizes, and each file embeds its scene. Open or drop the PNG into the GUI to restore the scene. Editors and websites that strip metadata remove it.

Two optional formats need a full-frame buffer and don't embed the scene. Build either program with `--features extra-formats` for lossless `.webp`, or `--features hdr` for linear-float `.exr`. The output extension selects the format. EXR contains the engine's display colors, not extra highlight range.

Export reports an error for very deep views of formulas or planes [without deep-zoom support](formulas.md) instead of writing a blocky image.

### Animation

Animation runs on a virtual clock that advances exactly `1 / fps` per frame, so slow rendering doesn't change the timing. `Math.random()` uses a fixed seed and `Date` follows the virtual clock, which makes repeated renders identical. Without `--duration`, rendering stops when the script finishes and includes its final state. Subtitles, lines and grids are included, and subtitles scale with the output. Hiding notification messages keeps subtitles, as in the GUI.

A sequence writes `frame0000.png` and so on, plus `xaos-render.json`, which records progress after every frame. After an interruption, run the same command with `--resume`:

- The scene, script and settings must match the first run, and so must the renderer version. Otherwise choose a new folder and start again.
- Resume continues from the first missing or damaged frame. It replays the script from the beginning, and with motion blur it also recalculates earlier frames, so it can take a while to reach new output.
- Exporting into a folder that already contains a render requires `--resume`.

MP4 output needs `ffmpeg` with libx264, and an even width and height. xaos-rs looks for it in its own folder first and then on your PATH. If it is there when the GUI starts, **Encode MP4 with ffmpeg** in the `Render` tab is on. It can't be resumed, and the file appears only after encoding succeeds. For long renders, export a PNG sequence and encode it afterwards.
