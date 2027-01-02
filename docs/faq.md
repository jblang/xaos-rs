# Frequently asked questions

Short answers for people who try xaos-rs, especially those who know the original XaoS. The linked documents have the details.

## Contents

- [Zooming](#zooming)
- [Building and installing](#building-and-installing)
- [Coming from XaoS](#coming-from-xaos)
- [Languages](#languages)

## Zooming

### How deep can I zoom?

It depends on the formula. The Mandelbrot set, its powers and a few others zoom until the visible area is about `1e-250` wide. The others turn blocky at a magnification of about `1e13`, because that is where the numbers of the processor run out of digits. The [formula table](formulas.md#formula-summary) shows which formulas have deep zoom.

### Why can't every formula zoom that deep?

Ordinary numbers in a computer have about 16 digits. Deep zooms use a trick called perturbation theory: one point is calculated with hundreds of digits, and all others only as their tiny difference from it. That needs a rule for how the difference changes in each step, which is known for some formulas and hard or impossible for others. The [algorithm guide](algorithms.md#deep-zoom-perturbation-and-bla) explains the mathematics, and a [plan](plans/perturbation-for-more-formulas.md) lists which formulas could follow.

### What do `f64` and `PERT` in the status bar mean?

They show how the picture is calculated. `f64` stands for the processor's ordinary 64-bit numbers. `PERT` stands for perturbation. The switch happens by itself when you zoom deep enough into a formula that supports it.

### Why does the picture still change after I stop zooming?

Deep pictures need more iterations. xaos-rs raises the limit by itself as you zoom, and then calculates the black areas again, because some of their points turn out not to belong to the set. To set a fixed limit, choose **Manual** under **Iterations** in the `Calculation` tab.

## Building and installing

### Is there a program to download?

Not yet. For now, build it yourself as the [README](../README.md#run) describes.

### Where is the program after building?

`cargo run --release` leaves it at `target/release/xaos-rs`, or `xaos-rs.exe` on Windows. The version in `target/debug`, if there is one, is much slower.

### Can I copy that file to another computer?

Yes, if it has the same kind of system and processor. The examples, tutorials and translations are inside the file. On Linux it also needs a few libraries for windows and graphics, which most desktop systems already have. [setup.sh](../setup.sh) lists them. An older Linux system than the one it was built on may refuse to start it. Video export needs `ffmpeg`, on the PATH or in the same folder as the program.

### Why does the build download hundreds of packages?

Rust programs are usually assembled from many small packages, much like Python with pip or JavaScript with npm. Where a C++ program needs Qt as one large package, this one downloads its parts separately. Most of them belong to the window and controls, and to the JavaScript engine for scripts. Cargo gets them by itself, and they become part of the finished program, so nobody who only runs it needs them. The engine that calculates the fractals uses none on the desktop. The [dependency page](dependencies.md) lists what xaos-rs uses directly, why, and under which licenses.

### Why does the first build take so long?

It compiles all of those packages, and optimizes for a fast program instead of a fast build. Later builds reuse most of the work.

## Coming from XaoS

### Is this an official version of XaoS?

No. It is a separate project based on XaoS, so please [report its bugs here](https://github.com/jblang/xaos-rs/issues), not to the XaoS developers. The [credits](../CREDITS.md) name the people whose work it builds on.

### Can I open my old files?

Yes. Positions (`.xpf`), animations (`.xaf`) and PNGs saved by XaoS open like any other file, with a few [differences](user-guide.md#original-xaos-files). Saving in the old formats isn't possible.

### Why are animations written in JavaScript now?

Scripts can use loops, conditions and functions. A Koch snowflake takes a few lines of code instead of a command for every line segment. Saved positions are plain JSON and contain no code. See [positions and scripting](user-guide.md#positions-and-scripting).

### Is it safe to open somebody else's script?

A script can only control xaos-rs. It has no access to your files or the network.

### Does it run in a browser?

Yes, but slower, and without tutorials, scripts and export so far. The [browser page](../crates/xaos-web/README.md) lists what is missing.

## Languages

### A translation is wrong. How can I correct it?

Most of the interface was translated by machine, so corrections are welcome. The files are in [locales](../crates/xaos-headless/locales), in a folder for each language. `main.ftl` has the interface and `tutorials.json` the tutorials. Change the translated text and leave the key in front of it as it is. If you don't use Git, [open an issue](https://github.com/jblang/xaos-rs/issues) with the old and the new text.
