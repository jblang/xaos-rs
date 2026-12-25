# Formula file compatibility

- **Status:** Planned (follows the [user formula compiler](complete/user-formula-compiler.md) and the [browser platform](browser-platform.md); has [open questions](#open-questions))
- **XaoS references:** None (XaoS has only inline formulas)
- **Dependencies:** [User formula compiler](complete/user-formula-compiler.md) (`FormulaIr`, state and editor), [browser platform](browser-platform.md) (opening files in the browser), [coloring](complete/coloring-modes-and-palette-system.md)
- **Other references:** [Gnofract 4D](https://github.com/fract4d/gnofract4d), whose `fract4d_compiler` reads the same kinds of file

## Goal

Open formula files written for Ultra Fractal and Fractint, choose an entry, and adjust its parameters in the Inspector.

| Extension | Origin | Contains |
| --- | --- | --- |
| `.frm` | Fractint | Formulas with up to five parameters and simple `if` blocks |
| `.ufm` | Ultra Fractal | Formulas with named sections, types, loops and declared parameters |
| `.ucl`, `.uxf` | Ultra Fractal | Coloring algorithms and coordinate transformations |
| `.ugr` | Ultra Fractal | Gradients |
| `.ulb` | Ultra Fractal 5 | Class libraries that newer formulas import |

## Contents

- [Open questions](#open-questions)
- [What we know](#what-we-know)
- [Design notes](#design-notes)
- [Implementation phases](#implementation-phases)
- [Testing and verification](#testing-and-verification)

## Open questions

Settle these before starting:

1. **Which files come first?** The maintainer may have `.ufm` files to open, which should then drive the work and its tests. Otherwise start with `.frm`, which is simpler and has far more freely available files.
2. **Should shared scenes include formulas loaded from files?** Including the source makes a scene, PNG or link work anywhere, but may redistribute someone else's work. The suggestion is to embed only the entry in use and say so on export.
3. **Must `.ucl` coloring keep instant recoloring?** Merging the coloring into the formula makes every coloring change a full recalculation. The suggestion is to cache the color index, so that palette changes stay instant, and to recalculate for other settings.

## What we know

Checked on 2026-12-23:

- **Free test files are mostly Fractint.** [fract4d/formulas](https://github.com/fract4d/formulas) has 321 `.frm` files with about 29,000 entries, nearly all in Fractint syntax. It has no `.ufm`, `.ucl` or `.uxf` files.
- **Those files cannot be bundled.** The repository uses the MIT license, but excludes the `orgform` directory that holds all 321. Its README calls their copyright status unclear. They can be downloaded for local tests.
- **Gnofract 4D's own formulas use the BSD license.** `gf4d.frm` has about 30 entries in a syntax close to Ultra Fractal's, and there are `.ucl` and `.uxf` files beside it. These are the best candidates for bundled tests.
- **Ultra Fractal's own library has to come from the user.** Load it from local folders and never redistribute it.

## Design notes

### Language

File formulas follow their own rules, while inline formulas keep XaoS's. The editor must show which rules apply, because the two conflict:

| Syntax | XaoS inline | Ultra Fractal files |
| --- | --- | --- |
| `abs(z)` | Modulus | Absolute value of each part |
| `;` | Separates arguments | Starts a comment |
| `p` | Previous `z` | An ordinary name. Fractint uses `p1` to `p5` for parameters |
| `\|z\|` | Not available | Squared modulus. `cabs(z)` is the modulus |

Ultra Fractal formulas also need:

- **Types:** `bool`, `int`, `float`, `complex` and `color`, converting automatically from `int` to `float` to `complex`.
- **Sections:** `global:`, `init:`, `loop:`, `bailout:`, `default:`, `switch:` and `builtin:`.
- **Control flow:** `if`, `while`, `repeat`, local functions and arrays. `FormulaIr` has no loops, so this is its largest extension, and both the interpreter and the native code generator need it. Every loop needs an iteration cap that ends the pixel cleanly.
- **Parameters:** `param` blocks with captions, defaults, limits, choices and visibility conditions. These generate Inspector controls and are saved with the scene.
- **`switch:`:** Moves between a Mandelbrot entry and its Julia entry. An entry without it has no Julia mode.

### Symbols that depend on the view

`#center`, `#magn` and `#screenpixel` change as the user zooms, so samples cached from the previous frame are wrong. The compiler must detect them and recalculate every frame. `#maxiter` needs a reset when the limit changes. `#random` must be repeatable, like `rand` in inline formulas.

### Coloring and transformations

A `.ucl` file can keep its own values through the whole orbit, as orbit traps do. Merging transformation, formula and coloring into one program, as Gnofract 4D does, avoids storing orbits. Custom coloring also has to turn off solid guessing, which assumes that equal iteration counts mean equal colors.

## Implementation phases

The first two depend on the first open question and can swap places.

1. **Fractint `.frm`:** Parser, parameters `p1` to `p5`, selectable functions `fn1` to `fn4`, entry browser, and opening a file by dialog or drag-and-drop.
2. **Ultra Fractal `.ufm`:** Sections, types, control flow, declared parameters, generated controls and `switch:`.
3. **Folder library:** Index entry names without compiling them, and search across files.
4. **Coloring and transformations:** `.ucl` and `.uxf`, plus `.ugr` gradients converted to `TrueColorPalette`.
5. **Class libraries:** `.ulb` imports, classes and plug-in parameters.

## Testing and verification

- **Semantics:** Test the conflicts in the table above, type conversion, section order, parameter defaults and `switch:`.
- **Known images:** A Mandelbrot entry must match the built-in iteration counts.
- **Corpus:** Report how many entries of a downloaded corpus parse and compile, and explain the failures. Keep the corpus out of the repository.
- **Hostile files:** Random and oversized files must fail with a located error. Endless loops must stop at the cap.
- **Zooming:** A formula that reads `#magn` must match a fresh render after zooming.
- **Browser:** The same scene must match on desktop and in the browser.
