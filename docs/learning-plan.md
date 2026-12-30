# Learning plan

Learn to read the Rust in this repository, and how its parts work, in 14 lessons. Each pairs sections of [The Rust Programming Language](https://doc.rust-lang.org/book/), called the Book here, with code they make readable. The lessons assume that you know C and Python well, can read C++, Java and Go, and know XaoS as a user or developer.

By the end you should be able to say what each part is for, find the function that answers a question, read it without help on the language, and name the test that covers it. Following every algorithm line by line is not the goal.

## Contents

- [How to use a lesson](#how-to-use-a-lesson)
- [Overview and progress](#overview-and-progress)
- [Rust for C, Python, Java and Go programmers](#rust-for-c-python-java-and-go-programmers)
- [Lessons](#lessons)
- [What the Book leaves out](#what-the-book-leaves-out)
- [Reviewing the zoom refinements](#reviewing-the-zoom-refinements)

## How to use a lesson

1. **Read** the Book sections at the depth given in the table.
2. **Open the code** and try the points under "You should be able to". They replace the Book's quizzes.
3. **Break it:** make the wrong change that the lesson suggests and compare the result with the one given, which was observed at `7bd1108`. Commit your own work first, then undo the change with `git restore -- FILE`.
4. **Walk through** the part with an agent, if the lesson has a walkthrough. Read the part's section in the [algorithm](algorithms.md) or [architecture](architecture.md) guide first and bring your questions. Ask the agent to follow the [walkthrough routine](agent-workflows.md#lead-a-walkthrough).
5. **Note** in the [overview](#overview-and-progress) what is done and what stayed unclear.

The Book isn't meant to be read from cover to cover here:

- **Skip:** already known, or not used in this code.
- **Skim:** read the headings and the listings. Stop where a listing surprises you.
- **Read:** once, at normal speed.
- **Study:** read slowly, type in the examples and break them. Expect to come back.

Only seven topics are marked Study: ownership, borrowing, traits, lifetimes, `RefCell`, `Send` and `Sync`, and `unsafe`.

The Book uses the 2024 edition of Rust and this workspace uses 2021. You will notice little of it while reading. For example, `if let` conditions can't be joined with `&&` here, so the code nests them.

## Overview and progress

| Lesson | Rust | Walkthrough | Review part | Done | Notes |
| --- | --- | --- | --- | --- | --- |
| [1. Finding your way](#lesson-1-finding-your-way) | Crates, modules, `use` | One frame from input to screen |  | | |
| [2. Values, methods and tests](#lesson-2-values-methods-and-tests) | Numbers, structs, methods, tests |  | 1 | | |
| [3. Ownership and borrowing](#lesson-3-ownership-and-borrowing) | Ownership, borrowing, slices | Arbitrary precision |  | | |
| [4. Enums and patterns](#lesson-4-enums-and-patterns) | Enums, `Option`, `match` |  | 2 to 5 | | |
| [5. Collections and errors](#lesson-5-collections-and-errors) | `Vec`, `String`, `Result`, `?` | Viewport. Front of the formula compiler |  | | |
| [6. The reuse planner](#lesson-6-the-reuse-planner) | Almost nothing new | Reuse planner | 6 | | |
| [7. Traits, generics and macros](#lesson-7-traits-generics-and-macros) | Traits, generics, macros | Formula kernels |  | | |
| [8. Lifetimes](#lesson-8-lifetimes) | Lifetimes |  |  | | |
| [9. Closures and iterators](#lesson-9-closures-and-iterators) | Closures, iterators | Zoom frame | 7 and 8 | | |
| [10. Smart pointers and trait objects](#lesson-10-smart-pointers-and-trait-objects) | `Box`, `Rc`, `Arc`, `RefCell`, `Drop`, `dyn` | Session and scenes |  | | |
| [11. Threads](#lesson-11-threads) | Threads, channels, mutexes | Render thread | 9 | | |
| [12. Unsafe code](#lesson-12-unsafe-code) | `unsafe` | Worker pool |  | | |
| [13. Deep zoom](#lesson-13-deep-zoom) | Nothing new | Deep zoom |  | | |
| [14. The GUI and scripts](#lesson-14-the-gui-and-scripts) | Feature gates, a little `async` | GUI and scripts |  | | |

Lessons 1 to 6 build on each other. After that you may reorder, except that lesson 8 needs 7, and lesson 12 needs 10 and 11. Palettes, filters, overlays, export and the later stages of the formula compiler use no Rust beyond these lessons, so explore them in any order.

## Rust for C, Python, Java and Go programmers

| Rust | Already familiar as | What differs |
| --- | --- | --- |
| Ownership and `Drop` | C's rule that one owner frees memory, C++ RAII | The compiler enforces it. Assignment moves a value and the old name becomes unusable |
| `&T` and `&mut T` | C pointers, `const` pointers | Many readers or one writer, never both. This is the borrow checker |
| Slices `&[T]` | A C pointer with a length, Go slices | Indexing is bounds-checked |
| `Result` and `?` | Go's `if err != nil`, C return codes | The compiler rejects an ignored error |
| `enum` with `match` | C tagged unions | Variants carry data, and `match` must cover every variant |
| Traits | Go and Java interfaces | A type implements a trait explicitly, as in Java, but the implementation can be separate from the type. Dispatch is resolved at compile time unless `dyn` is written |
| Generics | C++ templates | Bounds are declared up front, so errors appear at the definition |
| Iterators and closures | Python generators and lambdas, Java streams | They usually compile to plain loops. `run` in [shared_loop.rs](../crates/xaos-core/src/fractal/kernels/shared_loop.rs) notes a case where they were slower |
| `mpsc` channels, `Mutex` | Go channels, pthread mutexes, Java `synchronized` | A mutex owns the data it protects. A channel has one receiver |
| `unsafe` | Ordinary C | The only place the C rules apply again |

Lifetimes, `Send` and `Sync`, and the errors of the borrow checker have no close match. They need the most time.

## Lessons

### Lesson 1: Finding your way

**Goal:** given a name in the code, find where it is defined and who may use it.

| Section | Depth | Note |
| --- | --- | --- |
| [1.3 Hello, Cargo!](https://doc.rust-lang.org/book/ch01-03-hello-cargo.html) | Skim | `./dev` wraps Cargo here. Skip 1.1 and 1.2 |
| [2 Guessing game](https://doc.rust-lang.org/book/ch02-00-guessing-game-tutorial.html) | Skim | A quick look at the syntax. Everything in it returns later |
| [7.1 to 7.5 Packages, crates and modules](https://doc.rust-lang.org/book/ch07-00-managing-growing-projects-with-packages-crates-and-modules.html) | Read | Differs from headers, Python modules and Go packages: a file is part of the program only if a `mod` line names it, and items are private by default. Keep the [cheat sheet](https://doc.rust-lang.org/book/ch07-02-defining-modules-to-control-scope-and-privacy.html#modules-cheat-sheet) |
| [14.3 Workspaces](https://doc.rust-lang.org/book/ch14-03-cargo-workspaces.html) | Skim | Four crates share one `Cargo.lock` |

**Code:** [Cargo.toml](../Cargo.toml), the `mod` list in xaos-core's [lib.rs](../crates/xaos-core/src/lib.rs), the `mod` and `pub use` lines of [palette/mod.rs](../crates/xaos-core/src/palette/mod.rs), and [time.rs](../crates/xaos-core/src/time.rs), which is seven lines long after the license notice.

**You should be able to:**

- Say why `crate::palette::TrueColor` works although the type is defined in `palette/lut.rs`.
- Explain the difference between `pub`, `pub(crate)`, `pub(super)` and nothing.
- Say why `random` has no `pub` in `lib.rs`.
- Tell from the `Cargo.toml` files which crates `xaos-core` may use.

**Break it:** remove `pub(super)` from `elements_of_rows` in [transfer.rs](../crates/xaos-core/src/zoom/transfer.rs). The compiler reports E0603, a private function. Run `rustup run stable rustc --explain E0603`, which works for every error code.

**Walkthrough: one frame from input to screen.** It needs no more Rust than this. Before it, read the [frame rendering pipeline](algorithms.md#frame-rendering-pipeline) and [threads and rendering lifecycle](architecture.md#threads-and-rendering-lifecycle) sections and note:

1. Which sentences could not be followed, and why.
2. Which parts match the original XaoS and which are new.
3. What happens to a frame that isn't finished in time.

The path of a held mouse button, on the desktop:

1. `handle_input` in [tools.rs](../crates/xaos-gui/src/gui/tools.rs) reads the button, called by `render_canvas_panel` in [app.rs](../crates/xaos-gui/src/gui/app.rs).
2. `SessionController::step_frame` in [session.rs](../crates/xaos-core/src/nav/session.rs) moves the viewport.
3. `XaosApp::maybe_submit_render` in [app.rs](../crates/xaos-gui/src/gui/app.rs) sends a `RenderRequest`.
4. `RenderWorker::submit` and `worker_loop` in [render_native.rs](../crates/xaos-gui/src/gui/render_native.rs) hand it to the render thread.
5. `ZoomEngine::render_frame_cancellable` in [zoom/mod.rs](../crates/xaos-core/src/zoom/mod.rs) calculates it.
6. `XaosApp::poll_render_worker` uploads the finished picture.

### Lesson 2: Values, methods and tests

**Goal:** read a plain struct with methods and its test, and run that test.

| Section | Depth | Note |
| --- | --- | --- |
| [3.1 Variables](https://doc.rust-lang.org/book/ch03-01-variables-and-mutability.html) | Skim | `let` is constant by default. Notice shadowing, which this code uses |
| [3.2 Data types](https://doc.rust-lang.org/book/ch03-02-data-types.html) | Read | Only [integer overflow](https://doc.rust-lang.org/book/ch03-02-data-types.html#integer-overflow) is new: a panic in debug builds, wrapping in release builds. C leaves the signed case undefined |
| [3.3 Functions](https://doc.rust-lang.org/book/ch03-03-how-functions-work.html) and [3.5 Control flow](https://doc.rust-lang.org/book/ch03-05-control-flow.html) | Skim | Blocks and `if` are expressions. A last line without `;` is the return value |
| [5.1 Structs](https://doc.rust-lang.org/book/ch05-01-defining-structs.html) and [5.3 Methods](https://doc.rust-lang.org/book/ch05-03-method-syntax.html) | Read | `&self` and `&mut self` are `const` and non-`const` methods. Skip 5.2 |
| [11.1 Writing tests](https://doc.rust-lang.org/book/ch11-01-writing-tests.html) and [11.2 Running tests](https://doc.rust-lang.org/book/ch11-02-running-tests.html) | Skim | [11.3](https://doc.rust-lang.org/book/ch11-03-test-organization.html) explains `#[cfg(test)]`. Skim that too |

**Code:** `ZoomKinematics` in [viewport.rs](../crates/xaos-core/src/viewport.rs), which is XaoS's `uih_zoom` and `uih_slowdown`, and its test `zoom_kinematics_speed_multiplier_scales_exponentially_and_clamps`.

**You should be able to:**

- Say what `step` returns when nothing moves, and why that isn't `1.0`. `Option` comes in lesson 4, but the comment is enough here.
- Say why the fields have no `pub` while the constants do.
- Find what `as` does to a number that doesn't fit. The Book doesn't say, see [what it leaves out](#what-the-book-leaves-out).

**Break it:** in `set_speed_multiplier`, assign `mult` without the clamp. Run `./dev test zoom_kinematics`. The test named above fails.

**Then review:** [part 1](#reviewing-the-zoom-refinements) of the zoom refinements, the mark for unchecked points. It is the first real design decision to judge.

### Lesson 3: Ownership and borrowing

**Goal:** for any function signature, say who owns each argument afterwards. This is the lesson to take slowly.

| Section | Depth | Note |
| --- | --- | --- |
| [4.1 Ownership](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html) | Study | The rule you follow by hand in C. New: assignment moves, and `Copy` types are the exception. In C++ terms, every assignment is `std::move` and the compiler rejects use after it |
| [4.2 References and borrowing](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html) | Study | Many readers or one writer. Cause each error in the text on purpose |
| [4.3 Slices](https://doc.rust-lang.org/book/ch04-03-slices.html) | Read | Go slices without `append` |
| [Appendix C Derivable traits](https://doc.rust-lang.org/book/appendix-03-derivable-traits.html) | Skim | Only `Clone`, `Copy`, `Debug` and `Default`. Look the others up when you meet them |

**Code:** [bigfixed.rs](../crates/xaos-core/src/bigfixed.rs). Compare `add` with `add_into`, `with_precision` and `sub_to_f64`, then the private functions `add_mag_into` and `sub_mag_into`. In [viewport.rs](../crates/xaos-core/src/viewport.rs), read `complex_rect` and `fit_center_to`.

**You should be able to:**

- Say why `BigFixed` can be cloned but isn't `Copy`, and what a clone costs.
- Say why `add_into` takes `out: &mut Self`, and which allocation that saves.
- Explain how `sub_to_f64` hands part of a stack array to `add_signed`.
- Explain what `*center = ...` changes in `fit_center_to`.
- Follow a carry through `add_mag_into` with two small numbers.

**Break it, twice:**

- Remove `.clone()` from `origin_x: self.center_x.clone()` in `complex_rect`. The compiler reports E0507, because the borrower tried to give away what it doesn't own.
- Leave out `+ carry` in the first loop of `add_mag_into` and run `./dev test bigfixed`. Five tests fail. Four of them compare deep zooms with exact arithmetic.

**Walkthrough: arbitrary precision.** How is a number with hundreds of digits stored, added and multiplied, and how much precision does a view get? Leave `from_decimal_str` for lesson 5.

### Lesson 4: Enums and patterns

**Goal:** read any `match` in the code. Of all the features here, this one changes everyday code most compared with C and Go.

| Section | Depth | Note |
| --- | --- | --- |
| [6.1 Enums](https://doc.rust-lang.org/book/ch06-01-defining-an-enum.html) | Read | A tagged union that can't be read with the wrong tag. `Option` replaces null |
| [6.2 `match`](https://doc.rust-lang.org/book/ch06-02-match.html) | Read | The value is in [exhaustiveness](https://doc.rust-lang.org/book/ch06-02-match.html#matches-are-exhaustive) |
| [6.3 `if let` and `let...else`](https://doc.rust-lang.org/book/ch06-03-if-let.html) | Read | Used everywhere here |
| [19.1 Places for patterns](https://doc.rust-lang.org/book/ch19-01-all-the-places-for-patterns.html) | Skim | |
| [19.3 Pattern syntax](https://doc.rust-lang.org/book/ch19-03-pattern-syntax.html) | Read | Destructuring, `..`, `\|` and guards. Use it as a reference. Skip 19.2 |

**Code:** `TokenKind` in [lexer.rs](../crates/xaos-core/src/formula_compiler/lexer.rs), `FormulaErrorKind` and its `Display` in [error.rs](../crates/xaos-core/src/formula_compiler/error.rs), `Formula` in [formula.rs](../crates/xaos-core/src/fractal/formula.rs), and `PaletteSettings::same_snapshot` in [session.rs](../crates/xaos-core/src/nav/session.rs).

**You should be able to:**

- Say which variants of `FormulaErrorKind` carry data, and what a C version would look like.
- Explain why `Self::DoubledOperator('*')` stands before `Self::DoubledOperator(c)`.
- Say what the compiler does when someone adds a field to `PaletteSettings`, and why. Then look at `SessionState::same_snapshot`, which isn't written that way, and say what happens there.
- Read `let Some(idx) = best_idx else { return false; };` in [keyframe.rs](../crates/xaos-core/src/zoom/keyframe.rs).

**Break it:** delete the `TooDeep` arm in `Display`. The compiler reports E0004 and names the missing case.

**Then review:** [parts 2 to 5](#reviewing-the-zoom-refinements) of the zoom refinements: what buttons and keys do, frame pacing, undo while a zoom coasts, and lines at the edge.

### Lesson 5: Collections and errors

**Goal:** follow a parser and a command line program, including what happens to bad input.

| Section | Depth | Note |
| --- | --- | --- |
| [8.1 Vectors](https://doc.rust-lang.org/book/ch08-01-vectors.html) | Skim | `std::vector`. Notice that holding a reference to an element blocks `push` |
| [8.2 Strings](https://doc.rust-lang.org/book/ch08-02-strings.html) | Read | `String` owns and `&str` borrows. No indexing by character, unlike Python |
| [8.3 Hash maps](https://doc.rust-lang.org/book/ch08-03-hash-maps.html) | Skim | Look at `entry` |
| [9.1 `panic!`](https://doc.rust-lang.org/book/ch09-01-unrecoverable-errors-with-panic.html) | Skim | |
| [9.2 `Result`](https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html) | Read | `?` is `if err != nil { return err }` in one character |
| [9.3 When to panic](https://doc.rust-lang.org/book/ch09-03-to-panic-or-not-to-panic.html) | Read | Short, and useful for judging code in review |
| [12.1 to 12.3 and 12.6 Command line program](https://doc.rust-lang.org/book/ch12-00-an-io-project.html) | Skip | Read [main.rs](../crates/xaos-headless/src/main.rs) of `xaos-cli` instead |

**Code:** `parse_zoom_target` in [viewport.rs](../crates/xaos-core/src/viewport.rs), `tokenize` in [lexer.rs](../crates/xaos-core/src/formula_compiler/lexer.rs), [parser.rs](../crates/xaos-core/src/formula_compiler/parser.rs), `run` and `main` in [main.rs](../crates/xaos-headless/src/main.rs), and `from_decimal_str` in [bigfixed.rs](../crates/xaos-core/src/bigfixed.rs).

**You should be able to:**

- Name every way `parse_zoom_target` can fail and what the user reads.
- Explain `.ok_or_else(...)?`. `\|\| ...` is a function without arguments, which lesson 9 covers.
- Say why most of the code returns `Result<_, String>` while the formula compiler has its own error type.
- Say why `tokenize` advances by `c.len_utf8()` and not by 1.
- Explain how an error in `run` becomes an exit code.

**Break it:**

- Remove the check for an extra token in `parse_zoom_target` and run `./dev test parse_zoom_target`. One test fails.
- In `expression` in `parser.rs`, change `strength + 1` to `strength`. Run `./dev test formula_compiler`. Two tests fail. Work out what `8/4/2` gives now.

**Write something:** remove the line with `truncate` from `push_raw` in [history.rs](../crates/xaos-core/src/nav/history.rs) and run `./dev test history`. Everything passes, even the test whose name ends in `truncates_redo_tail`. Work out what a user would notice after undoing twice and then changing the formula. Then extend that test so that it fails without the line. One more assertion about the length is enough. Commit it if you like the result.

**Walkthroughs:**

- **Viewport:** how does a view keep an exact center at any depth? Why are offsets from the center `f64`?
- **Front of the formula compiler:** how does `z^2+c` become a list of nodes, and why a flat list and not a tree? Compare it with `sffe.cpp`. The interpreter and deep-zoom parts wait until after lesson 13.

### Lesson 6: The reuse planner

**Goal:** the model of the zoom algorithm. [dp.rs](../crates/xaos-core/src/zoom/dp.rs) needs only structs, slices, plain loops and a few one-line closures such as `|l| x > l`, which are small unnamed functions. It has no traits of its own, no lifetimes and no threads. What is hard here is the idea, not the Rust.

| Section | Depth | Note |
| --- | --- | --- |
| [20.3 Newtype pattern](https://doc.rust-lang.org/book/ch20-03-advanced-types.html#type-safety-and-abstraction-with-the-newtype-pattern) | Skim | `DpBacklink` wraps a `u32` whose top bit is a flag |

The Book doesn't cover `std::mem::take` and `swap`. `take` moves a value out and leaves an empty one behind. The planner uses it to hold two of the workspace's buffers while borrowing the rest.

**Read in this order:**

1. The guide's [pixel reuse](algorithms.md#pixel-reuse-and-symmetry) section, for the cost of reusing and of calculating a line.
2. `approximate` in XaoSjs, which does the same job without the packing of indices.
3. `brute_force_optimal_cost` in [zoom/tests.rs](../crates/xaos-core/src/zoom/tests.rs): the obvious way, in about 35 lines. It states the whole problem.
4. `plan_axis_approximation` in [dp.rs](../crates/xaos-core/src/zoom/dp.rs), which must reach the same cost faster.

**You should be able to:**

- Say what `AxisPlan` holds for one row, and what `needs_calc` and `source_index` mean on screen.
- Say what makes reusing a line more expensive than calculating it.
- Explain why the planner treats rows and columns separately.
- Name the test that lets you trust the planner without following each index.

**Break it:** in "Option 1: Calculate fresh", halve `FRESH_CALC_COST` in the line that sets `best_cost`. Run `./dev test dp_matches`. It fails, and the message names the zoom that got a worse plan.

**Walkthrough: reuse planner.** Plan an axis of eight lines by hand for a small zoom, then check it against the code.

**Then review:** [part 6](#reviewing-the-zoom-refinements) of the zoom refinements, the rule against copied lines. Part 5 is about this file as well.

### Lesson 7: Traits, generics and macros

**Goal:** read a formula, and understand how one loop serves most of them without a virtual call.

| Section | Depth | Note |
| --- | --- | --- |
| [10.1 Generic data types](https://doc.rust-lang.org/book/ch10-01-syntax.html) | Skim | C++ templates with declared bounds. The part on [performance](https://doc.rust-lang.org/book/ch10-01-syntax.html#performance-of-code-using-generics) is the point here |
| [10.2 Traits](https://doc.rust-lang.org/book/ch10-02-traits.html) | Study | Java interfaces with default methods, but usable without dynamic dispatch |
| [20.2 Associated types and operator overloading](https://doc.rust-lang.org/book/ch20-02-advanced-traits.html) | Read | The first two topics. Skip the rest |
| [20.5 Declarative macros](https://doc.rust-lang.org/book/ch20-05-macros.html#declarative-macros-for-general-metaprogramming) | Read | Up to procedural macros. They work on syntax, not on text as in C |

[What the Book leaves out](#what-the-book-leaves-out) lists const generics, associated constants and `PhantomData`. All three appear in this lesson.

**Code, in order:** `Mbar` and `Trice` in [classic.rs](../crates/xaos-core/src/fractal/kernels/classic.rs), next to `formulas.cpp`. Then the `Step` trait, `Orbit` and `run` in [shared_loop.rs](../crates/xaos-core/src/fractal/kernels/shared_loop.rs). Then `evaluate` in [standard.rs](../crates/xaos-core/src/fractal/standard.rs) and `shared_formula!` in [kernels/mod.rs](../crates/xaos-core/src/fractal/kernels/mod.rs). For operators, `operator!` in [real.rs](../crates/xaos-core/src/formula_compiler/real.rs) defines `+`, `-`, `*` and `/` in one go.

**You should be able to:**

- Write down the one method that a formula must provide, and what the defaults do.
- Say what `samples::<F, 4>` and `samples::<F, 1>` share, and what the compiler makes of them.
- Say why `Mandel` and its higher powers have loops of their own.
- Compare this with the macros of `docalc.h`.

**Break it:** in `Mbar::next`, change `-2.0` to `2.0`. Run `./dev test fractal::tests::kernels`. `xaos_reference_parity_all_32_formulas` fails.

**Walkthrough: formula kernels.** What keeps one point and four points equal, and which tests show it?

### Lesson 8: Lifetimes

**Goal:** read `<'a>` without stopping. This has no close match in the languages you know. It is what a C comment such as "caller must keep this buffer alive" becomes when the compiler checks it.

| Section | Depth | Note |
| --- | --- | --- |
| [10.3 Lifetimes](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html) | Study | Annotations describe how long references live. They never change it. [Elision](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html#lifetime-elision) explains why most functions have none |

**Code, from simple to hard:** `Parser<'a>` in [parser.rs](../crates/xaos-core/src/formula_compiler/parser.rs), `Reader<'a>` in [commands.rs](../crates/xaos-core/src/xaos_files/commands.rs), `AuxRowMut<'a>` and `SampleAux::row_mut` in [transfer.rs](../crates/xaos-core/src/palette/transfer.rs), and `build_pixel_evaluator<'a>` in [zoom/mod.rs](../crates/xaos-core/src/zoom/mod.rs).

**You should be able to:**

- Say what each of those structs borrows and what must outlive it.
- Explain why `row_mut` may return five mutable slices of one `SampleAux` at once.
- Say why `rect` in `build_pixel_evaluator` has no `'a` while `spec` has one.
- Explain `Cow<'_, str>` in `decode` in [xaos_files/mod.rs](../crates/xaos-core/src/xaos_files/mod.rs): when does it borrow and when does it own?

**Break it:** in `build_pixel_evaluator`, change `spec: &'a FractalSpec` to `spec: &FractalSpec`. The compiler reports E0621. Read the whole error, including its suggestion, and find the line it points at.

### Lesson 9: Closures and iterators

**Goal:** read iterator chains, and judge when a plain loop is better.

| Section | Depth | Note |
| --- | --- | --- |
| [13.1 Closures](https://doc.rust-lang.org/book/ch13-01-closures.html) | Read | Python lambdas that state how they capture. Learn to tell `Fn`, `FnMut` and `FnOnce` apart |
| [13.2 Iterators](https://doc.rust-lang.org/book/ch13-02-iterators.html) | Read | Lazy, like generators. The Book shows `map` and `filter`. This code also uses `zip`, `enumerate`, `chunks_exact`, `fold` and `filter_map` |
| [13.3 Improving the project](https://doc.rust-lang.org/book/ch13-03-improving-our-io-project.html) | Skip | |
| [13.4 Performance](https://doc.rust-lang.org/book/ch13-04-performance.html) | Skim | Compare it with the comment at the start of `run` in `shared_loop.rs` |

**Code:** `copy_rows` and `visit_aux_rows` in [zoom/transfer.rs](../crates/xaos-core/src/zoom/transfer.rs), `maybe_record` in [keyframe.rs](../crates/xaos-core/src/zoom/keyframe.rs), `largest_mag` in [perturbation.rs](../crates/xaos-core/src/fractal/deep/perturbation.rs), and `impl Iterator for Commands` in [commands.rs](../crates/xaos-core/src/xaos_files/commands.rs).

**You should be able to:**

- Rewrite `copy_rows` as a C loop.
- Say what `kf_bytes` in `maybe_record` captures. The answer is nothing. Then find a closure that does capture.
- Say what `transpose` does in `Commands::next`.

**Break it:** in `largest_mag`, replace the call of `nan_max` with `f64::max`. Run `./dev test largest_mag`. The test fails, because `f64::max` ignores NaN. Say why a lost NaN would matter in a picture.

**Walkthrough: zoom frame.** How does a plan become copied and newly calculated pixels within a time budget? It covers [zoom/mod.rs](../crates/xaos-core/src/zoom/mod.rs), [transfer.rs](../crates/xaos-core/src/zoom/transfer.rs), [scheduler.rs](../crates/xaos-core/src/zoom/scheduler.rs), [rows.rs](../crates/xaos-core/src/zoom/rows.rs) and [cols.rs](../crates/xaos-core/src/zoom/cols.rs). Treat the worker pool as a parallel `for`. **Hold it after `zoom-refinements` is merged,** because that branch rewrites much of the scheduler.

**Then review:** [parts 7 and 8](#reviewing-the-zoom-refinements) of the zoom refinements, `limit.rs` and `refine.rs`.

### Lesson 10: Smart pointers and trait objects

**Goal:** when data is shared or its type is only known at run time, see who owns it and when it is freed.

| Section | Depth | Note |
| --- | --- | --- |
| [15.1 `Box`](https://doc.rust-lang.org/book/ch15-01-box.html) | Skim | `unique_ptr` |
| [15.2 `Deref`](https://doc.rust-lang.org/book/ch15-02-deref.html) | Skim | Only [deref coercion](https://doc.rust-lang.org/book/ch15-02-deref.html#using-deref-coercion-in-functions-and-methods), which explains why `&String` works as `&str` |
| [15.3 `Drop`](https://doc.rust-lang.org/book/ch15-03-drop.html) | Skim | A C++ destructor |
| [15.4 `Rc`](https://doc.rust-lang.org/book/ch15-04-rc.html) | Skim | `shared_ptr` for one thread. `Arc` is the version for several |
| [15.5 `RefCell`](https://doc.rust-lang.org/book/ch15-05-interior-mutability.html) | Study | Borrow rules checked at run time. A mistake is a panic, not a compile error |
| [15.6 Reference cycles](https://doc.rust-lang.org/book/ch15-06-reference-cycles.html) | Skip | No code here uses `Weak` |
| [18.2 Trait objects](https://doc.rust-lang.org/book/ch18-02-trait-objects.html) | Read | `Box<dyn Trait>` is a Go interface value. Skip 18.1 and 18.3 |

**Code:** [history.rs](../crates/xaos-core/src/nav/history.rs) for `Arc`, `InspectorSection` and `InspectorRegistry` in [registry.rs](../crates/xaos-gui/src/gui/registry.rs) for `Box<dyn>`, `VideoPipe` in [video.rs](../crates/xaos-headless/src/export/video.rs) for `Drop`, and `BridgeState`, `BridgeGuard` and `with_bridge` in [boa.rs](../crates/xaos-headless/src/scripting/boa.rs) for `Rc<RefCell<_>>`.

**You should be able to:**

- Say why undo stores `Arc<SessionState>`, and what `Arc::clone` copies.
- Say why the Inspector uses `dyn` while the kernels in lesson 7 avoid it.
- Say what happens to `ffmpeg` when an export fails halfway.
- Explain the [rule](development.md#scripting-bridge) to release every borrow from `with_bridge` before calling JavaScript.
- Say why `JsonValue` in [json.rs](../crates/xaos-core/src/scene/json.rs) can contain itself without a `Box`.

**Walkthrough: session and scenes.** Where does a setting live, and what copies it? Follow one through [session.rs](../crates/xaos-core/src/nav/session.rs) and [dictionary.rs](../crates/xaos-core/src/scene/dictionary.rs). **Break it** there: remove `self.plane == other.plane` from `SessionState::same_snapshot` and run `./dev test nav::session`. `fixed_step_zoom_and_session_undo_redo_work` fails.

### Lesson 11: Threads

**Goal:** name every thread of the app, what each owns and what they share.

| Section | Depth | Note |
| --- | --- | --- |
| [16.1 Threads](https://doc.rust-lang.org/book/ch16-01-threads.html) | Skim | Notice why `spawn` wants `move` |
| [16.2 Channels](https://doc.rust-lang.org/book/ch16-02-message-passing.html) | Skim | Go channels, except that sending gives the value away |
| [16.3 Shared state](https://doc.rust-lang.org/book/ch16-03-shared-state.html) | Read | The mutex contains the data. Unlocking is the guard's `Drop` |
| [16.4 `Send` and `Sync`](https://doc.rust-lang.org/book/ch16-04-extensible-concurrency-sync-and-send.html) | Study | Two pages, and nothing like them in the languages you know |
| [21.3 Graceful shutdown](https://doc.rust-lang.org/book/ch21-03-graceful-shutdown-and-cleanup.html) | Skim | The same idea as `Drop for OrbitWorker` |
| [17 Async](https://doc.rust-lang.org/book/ch17-00-async-await.html) | Skip | The engine uses threads. See lesson 14 |

`Condvar`, atomics and catching panics are [not in the Book](#what-the-book-leaves-out). `Condvar` is `pthread_cond_t`.

**Code:** [orbit_worker.rs](../crates/xaos-core/src/zoom/orbit_worker.rs) first, which uses channels. Then `submit` and `worker_loop` in [render_native.rs](../crates/xaos-gui/src/gui/render_native.rs), which use a mutex, a condition variable and atomics.

**You should be able to:**

- Say why the render thread has a single slot for requests, and not a queue.
- Say what makes the orbit thread end, and why `drop` sets `job_tx` to `None` before it joins.
- Explain `.lock().unwrap_or_else(\|e\| e.into_inner())`, and what the Book's `unwrap()` would do after a panic.
- List what a newer request does to the one it replaces.

**Break it, and find a gap:** both of these pass every test of their crate, so each needs a test or a reason why it can't matter. Whether either can cause a visible fault hasn't been traced:

- In `try_recv` in `orbit_worker.rs`, accept results of any job by replacing `job_id == self.latest_job_id` with `true`.
- In `submit` in `render_native.rs`, remove `req.invalidate \|= prev.invalidate;`. Work out what a user could see.

**Walkthrough: render thread.** Follow a request that arrives while a frame is being calculated.

**Then review:** [part 9](#reviewing-the-zoom-refinements) of the zoom refinements, interrupting a redraw.

### Lesson 12: Unsafe code

**Goal:** check an argument for safety, not only the code.

| Section | Depth | Note |
| --- | --- | --- |
| [20.1 Unsafe Rust](https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html) | Study | Up to [safe abstractions](https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html#creating-a-safe-abstraction-over-unsafe-code), then [unsafe traits](https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html#implementing-an-unsafe-trait) and [Miri](https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html#using-miri-to-check-unsafe-code). Skip `extern`, statics and unions |
| [21.2 Thread pool](https://doc.rust-lang.org/book/ch21-02-multithreaded.html) | Read | The obvious way: jobs in boxes, sent through a channel. Read it to see what the pool here does differently |
| [20.3 Dynamically sized types](https://doc.rust-lang.org/book/ch20-03-advanced-types.html#dynamically-sized-types-and-the-sized-trait) | Skim | Explains why a pointer to `dyn Fn` is two words |

**Code:** all of [worker_pool.rs](../crates/xaos-core/src/zoom/worker_pool.rs), and `elements_of_rows` in [zoom/transfer.rs](../crates/xaos-core/src/zoom/transfer.rs), whose checks the `unsafe` code relies on.

**You should be able to:**

- Say why the Book's pool can't run a closure that borrows the frame, and how this one can.
- For each `Safety:` comment, name the line that makes it true.
- Say what `WaitGuard` prevents if a task panics.
- Say why two threads never get the same row.

**Break it:** remove `unsafe impl<T: Send> Sync for ChunkDesc<T> {}`. The compiler reports E0277. Don't experiment with the bounds or the waiting. Those mistakes are undefined behavior, so a passing test would prove nothing. That is what Miri is for.

**Walkthrough: worker pool.** What does it promise its callers, and what does its `unsafe` code rely on? Then run its tests under [Miri](development.md#check-that-the-tests-notice-mistakes).

### Lesson 13: Deep zoom

**Goal:** the model of perturbation. There is no new Rust and no new reading in the Book. Read the guide's [deep-zoom section](algorithms.md#deep-zoom-perturbation-and-bla).

**Code, in order:** `evaluate_bigfixed` in [reference_orbit.rs](../crates/xaos-core/src/fractal/deep/reference_orbit.rs), which is the slow and obvious way. Then `ReferenceOrbit`, then `evaluate_sample` and `unscaled_loop` in [perturbation.rs](../crates/xaos-core/src/fractal/deep/perturbation.rs), then `SkipNode` and `SkipTable` in [bla.rs](../crates/xaos-core/src/fractal/deep/bla.rs). Leave the loops for four points for last, or out.

**You should be able to:**

- Say why `f64` alone stops working near `1e-13` per pixel.
- Say what each pixel stores instead of its position.
- Say what a skip saves and when it isn't allowed.
- Name a test that compares the result with exact arithmetic.

**Break it:** set `BLA_EPS` in `bla.rs` to `1e-3`. Run `./dev test bla`. Only `bla_skips_match_single_steps_at_the_edge_of_their_radii` fails. The comparisons with exact arithmetic that this filter selects still pass, so ask in the walkthrough how large an error they accept.

**Walkthrough: deep zoom.** How does one exact orbit let every other pixel use ordinary `f64`? User formulas have a loop of their own in [user_orbit.rs](../crates/xaos-core/src/fractal/deep/user_orbit.rs). Read it afterwards if you are curious.

### Lesson 14: The GUI and scripts

**Goal:** see how the interface, the renderer and a script share one session, and how one source builds for desktop and browser.

| Section | Depth | Note |
| --- | --- | --- |
| [17.1 Futures](https://doc.rust-lang.org/book/ch17-01-futures-and-syntax.html) | Skim | Only `start` in [xaos-web](../crates/xaos-web/src/lib.rs) and dropped files in the browser use `async`. Skip the rest of chapter 17 |
| [Appendix D Useful tools](https://doc.rust-lang.org/book/appendix-04-useful-development-tools.html) | Skim | Clippy runs through `./dev lint` |

**Code:** [scripting/mod.rs](../crates/xaos-headless/src/scripting/mod.rs), which chooses between two runtimes with `cfg`, `with_bridge` and `drain_ops` in [boa.rs](../crates/xaos-headless/src/scripting/boa.rs), `ScriptHost` in [host.rs](../crates/xaos-core/src/scripting/host.rs), and `ui`, `maybe_submit_render` and `poll_render_worker` in [app.rs](../crates/xaos-gui/src/gui/app.rs).

**You should be able to:**

- Say which file is compiled as `ScriptRuntime` in a browser build.
- Say why script calls queue a `HostOp` and don't change the session at once.
- Say where a script gets its time from, and why.

**Walkthrough: GUI and scripts.** Follow `xaos.morphView` from [api.rs](../crates/xaos-headless/src/scripting/boa/api.rs) through the [clock](../crates/xaos-core/src/scripting/clock.rs) to a frame.

## What the Book leaves out

The Book doesn't mention these, or only in passing. Look one up when a lesson meets it.

| Feature | First met in | In short |
| --- | --- | --- |
| [`as` conversions](https://doc.rust-lang.org/reference/expressions/operator-expr.html#type-cast-expressions) | Lesson 2 | Between integers they cut off bits, as in C. From a float they stop at the limits of the type, and NaN becomes 0 |
| [`pub(super)` and `pub(crate)`](https://doc.rust-lang.org/reference/visibility-and-privacy.html) | Lesson 1 | Visible to the parent module, or to the whole crate |
| [`cfg`](https://doc.rust-lang.org/reference/conditional-compilation.html) and [features](https://doc.rust-lang.org/cargo/reference/features.html) | Lesson 1 | `#ifdef`, chosen in `Cargo.toml`. The Book only shows `#[cfg(test)]` |
| [`matches!`](https://doc.rust-lang.org/std/macro.matches.html) | Lesson 4 | A `match` that returns true or false |
| [`std::mem::take`](https://doc.rust-lang.org/std/mem/fn.take.html) | Lesson 6 | Moves a value out and leaves its default behind |
| [Const generics](https://doc.rust-lang.org/reference/items/generics.html#const-generics) | Lesson 7 | `<const N: usize>`, as `template<size_t N>` in C++ |
| [Associated constants](https://doc.rust-lang.org/reference/items/associated-items.html#associated-constants) | Lesson 7 | A constant that each implementation of a trait can set |
| [`PhantomData`](https://doc.rust-lang.org/std/marker/struct.PhantomData.html) | Lesson 7 | Makes a type parameter count as used although no field has it |
| [`Cow`](https://doc.rust-lang.org/std/borrow/enum.Cow.html) | Lesson 8 | Either borrowed or owned |
| [More iterator methods](https://doc.rust-lang.org/std/iter/trait.Iterator.html) | Lesson 9 | `zip`, `fold`, `filter_map` and many more |
| [`thread_local!`](https://doc.rust-lang.org/std/macro.thread_local.html) and [`OnceLock`](https://doc.rust-lang.org/std/sync/struct.OnceLock.html) | Lessons 4 and 10 | One value per thread, and a value that is set once |
| [`Condvar`](https://doc.rust-lang.org/std/sync/struct.Condvar.html) | Lesson 11 | `pthread_cond_t` |
| [Atomics](https://doc.rust-lang.org/nomicon/atomics.html) | Lesson 11 | The Book says that it doesn't cover them. The orderings are those of C11 |
| [`catch_unwind`](https://doc.rust-lang.org/std/panic/fn.catch_unwind.html) | Lesson 11 | Stops a panic, as `catch (...)` does in C++ |

## Reviewing the zoom refinements

The branch `zoom-refinements` changes how zooming feels. Reviewing it like a pull request is good practice, because many of its commits are small enough to understand completely. Watch for these:

- **A real error in the planner:** copies that fill the gaps of an unfinished frame were taken for finished lines, so they stayed in the picture. XaoS has a rule against this that the port had lost (`8173d82`).
- **A deliberate difference from XaoS:** new lines at the left and top edge landed up to a pixel off, which XaoS also does (`c994769`).
- **A measurement in place of a formula:** the iteration limit now comes from testing points of the picture (`48bce31`).
- **A mark hidden in sample data:** a `smooth_frac` outside 0 to 1 means "still to be checked" (`d02c2af`). That keeps samples small, but every reader of the field had to know the rule. Since `f22954c`, the field is private to the palette module, so the compiler helps everywhere else. Question this one most.

**Start with parts 1–5.** They need only lessons 1–4. The maintainer decided on 2026-12-29 to merge first and review afterwards. Enter the result in the [zoom plan](plans/complete/zoom-refinements.md#what-the-maintainer-reads-before-merging), which also has the findings of an earlier review. The ones in parts 3 and 4 are fixed (`4f77ebd` and `1e40a5a`), so read each fix with its test and ask whether you would have found the bug. Parts 6–9 follow with their lessons.

| Part | After | Look at | Questions for the review |
| --- | --- | --- | --- |
| 1 | Lesson 2 | `is_unchecked`, `unchecked_interior`, `preview` and `between` in [palette/mod.rs](../crates/xaos-core/src/palette/mod.rs), about 40 lines | Is the comment enough to use `smooth_frac` correctly inside this module, and can code outside go wrong now? Why does `preview` add 1 and take 1 away from `iter`? Would a field of its own be clearer, and what would it cost? |
| 2 | Lesson 4 | `CanvasAction` and its function `new` in [tools.rs](../crates/xaos-gui/src/gui/tools.rs), about 30 lines | Does the order of the arms give what the [user guide](user-guide.md#interactive-controls) says? What happens with Ctrl and Alt together, which is what AltGr sends on Windows? Which case would the compiler miss? |
| 3 | Lesson 4 | [frame_pace.rs](../crates/xaos-gui/src/gui/frame_pace.rs), about 130 lines without its tests | Why is a steady lower rate better than a higher one that varies? Where do the constants come from? Do the tests describe behavior that you would notice? What does `StepClock` do if only the colors move? |
| 4 | Lesson 4 | `update_open_gesture`, `begin_gesture`, `end_gesture` and the lines with `gesture_coasts` in `step_frame`, all in [session.rs](../crates/xaos-core/src/nav/session.rs) | Who ends the undo step now, and can one stay open forever? What if you change a setting while the zoom coasts? `std::mem::take(&mut flag)` reads the flag and sets it to false |
| 5 | Lesson 4 | `git show c994769` and `interpolate_fresh_coords` in [dp.rs](../crates/xaos-core/src/zoom/dp.rs) | Compare `newpositions` in XaoS. Do you agree with the difference? Why does the first line need a start one step to the left? |
| 6 | Lesson 6 | The changes to `dp.rs` in `git show 8173d82` | Which rule of `mkrealloc_table` does this bring back? Does the algorithm guide say the same as the code? |
| 7 | Lesson 9 | [limit.rs](../crates/xaos-core/src/zoom/limit.rs) | What does it cost when the picture is entirely inside? Is 2% a measured number? Why is `escapes` an `FnMut` that the test can replace? |
| 8 | Lesson 9 | [refine.rs](../crates/xaos-core/src/zoom/refine.rs) | Why does it end? What would keep it running forever? Which callers of `smooth_iterations` don't check the mark, and why is that right? |
| 9 | Lesson 11 | `git show b2a40a6` and `Stop` in [zoom/mod.rs](../crates/xaos-core/src/zoom/mod.rs) | What does the picture show after an interrupted redraw? Can an interrupted buffer be shown as finished? Does the browser have the same rule? |

**Break it**, one change at a time. Each result was observed at `b74fdb9`, before the fixes from the review:

| Part | Change | Run | Fails |
| --- | --- | --- | --- |
| 1 | Remove `\|\| self.smooth_frac >= 1.0` from `is_unchecked` | `./dev test zoom::tests` | Five tests, among them `a_higher_limit_shows_first_where_the_picture_changes` |
| 2 | Let the arm for `keys.ctrl` always return `Self::ZoomOut` | `./dev test keys_change` | `keys_change_what_the_held_button_does` |
| 3 | Set `ROOM_FOR` to 0 | `./dev test frame_pace` | `a_lower_rate_is_kept_until_there_is_room` |
| 4 | In `end_gesture`, set `gesture_coasts` to `false` | `./dev test undo_step` | `a_zoom_is_one_undo_step_with_what_it_coasts` |
| 5 | Remove `- step` from the start coordinate | `./dev test all_in_place` | `a_picture_that_starts_with_few_lines_ends_with_all_in_place` |

For each part:

1. Read the commit message and say what problem it solves before reading the code. `git show zoom-refinements:PATH` prints a file, and `git diff main...zoom-refinements -- PATH` shows its changes until the branch is merged. `git show HASH` works after that too.
2. Read the tests before the implementation.
3. Break it as the table says, or undo the change in a scratch copy, and run its test, which must fail.
4. Write comments, each tied to a line: a question, a request or an approval. "I can't follow this" is a valid comment, since the [complexity rule](development.md#complexity-must-earn-its-place) requires code that can be followed.
5. Have an agent answer them, and fix what turns out to be wrong.

Skip the locale files, and skim `tools.rs` except for part 2. Merge the branch before the walkthrough of lesson 9, because it rewrites much of the scheduler.
