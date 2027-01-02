# Documentation site

- **Date:** 2026-12-29
- **Status:** Planned (nothing here is started)
- **Baseline commit:** `af7eb0e` on `main`
- **Scope:** Publish the documents in `docs/` as a website, open it from the Help menu, and write an overview and guides for contributors. The documents stay Markdown files that also read well on GitHub.

## Requirements

- **One source for GitHub and the site.** Formulas and Mermaid diagrams must display in GitHub's preview and on the site, from the same unchanged files. The maintainer asked for this whatever the tool.
- **Simple is fine.** The maintainer likes the look of the [Rust Book](https://doc.rust-lang.org/book/).
- **Nothing from other sites.** Fonts, KaTeX and Mermaid are part of the site.

## Tools

**Suggestion: try [mdBook](https://rust-lang.github.io/mdBook/) first.** The Rust Book is made with it. The maintainer isn't set on a tool yet. What the projects' pages said on 2026-12-29:

| | mdBook | MkDocs NG with Sumi |
| --- | --- | --- |
| Version | 0.5.4, exists since 2015 | 1.13.0 and 0.7.1, both first released in 2026 |
| Installed with | Cargo, like the project's other tools | Python packages |
| Look | The Rust Book | Closer to a product website |
| Search | Included | Included |
| Formulas | With [mdbook-katex](https://github.com/lzanini/mdbook-katex) 0.10.0 | KaTeX included |
| Mermaid | With [mdbook-mermaid](https://github.com/badboy/mdbook-mermaid) 0.17.1, from the same code blocks as on GitHub | Included |
| Several languages | One book for each language | From one configuration |

mdBook fits the [plan to need only Rust](cargo-xtask.md), and has been stable for years. Its own support for formulas isn't enough, because it uses other delimiters than GitHub and needs extra backslashes. MkDocs NG with Sumi is the alternative if the trial fails.

Neither has been tried with this repository. Pin exact versions of whatever is used.

## What to publish

| Section | Documents |
| --- | --- |
| Help | [User guide](../user-guide.md), [FAQ](../faq.md) |
| Fractals | [Formula reference](../formulas.md), [algorithm guide](../algorithms.md) |
| Contributing | The [overview](#an-overview-for-developers) and the [new guides](#guides-for-contributors) |
| Development | [Architecture](../architecture.md), [development guide](../development.md), [dependencies](../dependencies.md), [learning plan](../learning-plan.md) |

Leave out the plans, the agent guide, the cheat sheet and the complexity register. Links to them go to GitHub. The start page is short and new: what xaos-rs is, a picture, how to get it, and links to the sections. The [changelog](../../CHANGELOG.md) can join later.

The user guide is one long page. For help, separate pages for controls, formulas, scripts and export would be easier to find and link. Split it only after the site works, because other documents link to its headings.

## Problems to solve

1. **Formulas.** The documents write them in the forms that work on GitHub:

   | Form | Count in the documents to publish | mdbook-katex |
   | --- | --- | --- |
   | Dollar signs | About 460 | Reads it |
   | Double dollar signs | 8 | Reads it |
   | Dollar signs with backticks inside | 78 | Not mentioned in its documentation |
   | `math` code blocks | 54 | Not mentioned in its documentation |

   The last two exist because [GitHub damages some formulas](../development.md#documentation) in the first two. A small program of our own, which mdBook calls before `mdbook-katex`, turns them into dollar signs. It works on a copy, so the documents stay as they are. KaTeX may also lack a command that GitHub's MathJax knows. The build stops at such a formula.
2. **Links to source files.** About 290 links leave `docs/`, more than half of them in the architecture guide. The same small program turns them into links to GitHub, and also links to documents that aren't published. Relative links stay in the files, because they work in an editor.
3. **Links to headings.** GitHub and the site can derive different addresses from the same heading. Compare them for all documents. `./dev docs` already derives GitHub's.
4. **Broken links.** The build must fail on them. `./dev docs` remains the check for GitHub. For the site, look at [mdbook-linkcheck2](https://github.com/marxin/mdbook-linkcheck2), which mdBook recommends.
5. **Table of contents.** mdBook needs a `SUMMARY.md` that lists the pages.
6. **KaTeX's fonts and style** come from another site by default. Put them into the site, in the version that matches.

The small program can be a part of [`xtask`](cargo-xtask.md) once that exists. mdBook passes it plain JSON, so until then a short Python script in `tools/` would do.

## Review of the diagrams

The maintainer wants the diagrams reviewed and improved. All seven in the documents to publish are flowcharts, although other types would often suit the topic better. The [rules for diagrams](../development.md#documentation) apply to old and new ones. The verdicts below come from a first reading. Each needs a second look, and the maintainer decides from the displayed result.

### Existing diagrams

| Diagram | Suggestion | Why |
| --- | --- | --- |
| [Frame rendering](../algorithms.md#frame-rendering-pipeline) | Shorten | The choice of a path is a real decision tree, but 22 boxes hide it. Show only how a frame gets its path, and leave the steps within one to the text |
| [Pixel reuse](../algorithms.md#sliding-window-forward-pass) | Remove | Six boxes in a row, which the text explains better. What would help is a picture of old and new pixel positions and which are matched, and Mermaid has nothing for that |
| [Solid guessing](../algorithms.md#solid-guessing-and-neighbor-gated-periodicity) | Replace with a table | Three questions lead to five results, without a loop. A table of conditions and results is quicker to read |
| [Boundary tracing](../algorithms.md#boundary-tracing) | Remove or replace | Repeats the numbered steps below it. A picture of a traced outline on a small grid would show the idea |
| [Deep-zoom loop](../algorithms.md#conformal-and-non-conformal-bilinear-approximation-bla) | Keep as a flowchart | A real loop with three ways to go on, which text describes badly |
| [Threads](../architecture.md#threads-and-rendering-lifecycle) | Sequence diagram | The topic is who sends what to whom, and when. The boxes show the parts but not the order, the waiting or a cancelled frame |
| [Export](../architecture.md#offline-rendering-and-export) | Decide when it is displayed | It shows that images and animations share one renderer. One sentence may do |

### Candidates for new diagrams

| Topic | Type | What it would add |
| --- | --- | --- |
| [What the renderer does after input stops](../architecture.md#rendering-lifecycle) | State diagram | Moving, waiting, refining and at rest, with what leads from one to the other. This is spread over several paragraphs now |
| [How `await` works in a script](../architecture.md#scripting-layers) | Sequence diagram | The order of script, virtual clock, renderer and promise, which is hard to follow in text |
| [A reference orbit computed while zooming](../architecture.md#orbitworker-thread) | Sequence diagram | A new orbit arrives while frames go on, and a late one is dropped. Keep it apart from the diagram of the threads |
| [Iteration limit by depth](../algorithms.md#adaptive-iteration-scaling) | Line chart | How the limit grows, and why it doesn't change with every frame. Only if the curve shows more than the formula |

The formula reference and the user guide need no Mermaid diagrams so far. Pictures of fractals and of the GUI would help there more.

### How to go about it

- **Wait for the merge of `zoom-refinements`,** which changes how frames are refined and both documents. Check every diagram against the code then, not against the text.
- **Find out what GitHub displays.** A code block of the type `mermaid` with the word `info` shows its version. Try the types above in a draft before using them. `mdbook-mermaid` brings its own version, so test there too. Flowcharts, sequence and state diagrams have existed for years and are the safest.
- **Pictures that Mermaid can't draw** can be SVG files, which GitHub and mdBook both display. Two are suggested above. Decide on them one by one, because they are more work to keep up to date.
- **Check both color schemes and a narrow window.** Don't set colors by hand. Give each diagram a title and description for screen readers (`accTitle` and `accDescr`).
- **Check that `./dev docs` accepts the new types.** It knows only the syntax of flowcharts, so it finds no mistakes in other types and may reject brackets in their labels.
- **Leave the 15 diagrams in the plans alone.** They are all flowcharts too, but aren't published. Improve one only when its plan is worked on.

## An overview for developers

The maintainer wants to cover what the [Developer's Guide](https://github.com/xaos-project/XaoS/wiki/Developer's-Guide) in the XaoS wiki covers, brought up to date for xaos-rs. That guide was read on 2026-12-29. Most topics exist here in more detail, but nobody new can read them in an evening: the architecture and algorithm guides are references, while the wiki tells a story.

| In the wiki | Here | Missing |
| --- | --- | --- |
| Supported platforms | [README](../../README.md#run) | Which system versions somebody has tried |
| Build instructions | [README](../../README.md#run) | Nothing |
| Historical perspective | Nothing | All of it |
| Lay of the land | [Module map](../architecture.md#module-map) | A single page. The module map lists every file |
| Algorithms | [Algorithm guide](../algorithms.md) | The idea in plain words before the formulas, and why it is done this way |
| Threads | [Threads and rendering](../architecture.md#threads-and-rendering-lifecycle) | A short version |
| Timers | [Scripting layers](../architecture.md#scripting-layers) for scripts | How the time for a frame is chosen, in plain words |
| Palettes and images | [Coloring](../algorithms.md#smooth-coloring-and-palettes) | Why samples are kept and not colors. XaoS's tricks for few colors are gone |
| Filters, fractal formulae | [Development guide](../development.md#common-development-tasks) | The [guides below](#guides-to-write) |
| User-defined formulae | [Formula language](../formulas.md#user-formulas), [compiler modules](../architecture.md#formula_compiler-user-formulas) | How a formula turns from text into numbers, in half a page |
| Files and animation (listed there, but never written) | [Positions and scripting](../user-guide.md#positions-and-scripting) | Nothing |
| Function registry | [Commands](../architecture.md#ui-registries-and-localization) | That one list of commands feeds the menus, shortcuts and Command Palette, as the registry did |
| User interface | [GUI modules](../architecture.md#gui-shell-gui-and-inspector-guiinspector) | How one frame passes through the GUI |
| Future plans, after each section | [Roadmap](README.md) | Nothing. See also the [old wishlist](complete/ui-refinements.md#ideas-from-xaoss-wishlist) |

**Suggestion: one new page, `docs/overview.md`,** which can be read in about half an hour and links to the references:

1. **Where xaos-rs comes from:** XaoS since 1996, the move to Qt in 2019, and why this version was started in Rust in December 2026, for the [reasons below](#why-rust). Also say what was kept and what was dropped.
2. **The main idea:** most pixels of a frame were already in the one before. The wiki's explanation is good, because it says what else was tried and what it would have cost.
3. **What happens in one frame,** from the mouse to the screen, with the few parts that take part.
4. **What is new compared with XaoS:** samples instead of colors, deep zoom, one Rust function where XaoS included `docalc.h` again and again, scripts in JavaScript. A table from old names to new ones helps people who know XaoS: `docalc.h` to `shared_loop.rs`, the function registry to `commands.rs`, SFFE to `formula_compiler`. The [coverage audit](README.md#xaos-coverage-audit) has the paths.
5. **Where to find things:** the four crates and the folders, not every file.
6. **Where to go next:** the guides for contributors, the references and the [learning plan](../learning-plan.md).

- **Keep it an overview.** Constants and details that change stay in the references.
- **Know whose text it is.** The wiki page mixes four sources:
  - **Jan Hubička's manual,** which Zoltán Kovács later maintained: algorithms, filters, threads, timers, the function registry and more. The original is [xaosdev.texinfo](https://github.com/xaos-project/XaoS/blob/f876a7a/doc/xaosdev.texinfo), removed from the repository in April 2019 when the documentation moved to the wiki. Use it to tell the old text from later additions.
  - **[addformula.txt](https://github.com/xaos-project/XaoS/blob/f876a7a/help/rest/addformula.txt),** XaoS's own guide to adding a formula, by Árpád Fekete according to the commit that added it in 2006, for the section on formulas. Look at it for the [formula guide](#the-formula-guide) too.
  - **The maintainer's commentary** from 2019 and later: the history, most of the “Future Plans” and the criticism of the code. It comes from frustration with maintaining that code, and the maintainer can reuse it freely.
  - **Mateusz Malczak's blog,** for the design of the formula parser.
- **Write the explanations anew,** and credit the originals. The manual's notice of 1997 allows only unchanged copies.
- **Check every statement** against the code. Several numbers in the wiki, such as frame rates, describe the computers of its time.

### Why Rust

The maintainer's reasons, given on 2026-12-29 for the history section:

1. They had wanted to learn Rust for a long time.
2. They wanted a new project to work on with AI coding agents, one that they knew well and that was well specified. XaoS was both.
3. They expected Rust to make it easier to add the features they wanted safely.

Staying with C++ would hardly have been less work. XaoS was moved from C to C++ gradually, and its code hadn't taken up the newer features of the language. Modernizing it would probably have cost about as much as having it translated by machine into a new language.

Say openly that AI agents wrote much of the code. The maintainer is fine with that.

### How to write about XaoS

The maintainer wants to be respectful of XaoS and honest about its shortcomings.

- **Give the reason with the criticism.** Much that is awkward now was sensible in 1996: drivers for many systems, tricks for 256 colors, and including `docalc.h` repeatedly to get fast loops from C.
- **Be specific.** Name what was hard to change and what it prevented, as the wiki does with the function registry and the interface. Leave out general verdicts.
- **Say what was kept.** The central algorithms, formulas, tutorials and examples come from XaoS.
- **Speak from experience.** The maintainer worked on that code since 2006, so “I found this hard to maintain” is fair and more convincing than a verdict from outside.
- **Check that it still holds.** Some of the criticism in the wiki is years old, and XaoS may have fixed it since.
- **Be as honest about xaos-rs:** what it can't do yet, and what XaoS does better.

The maintainer checks the final text. Consider showing it to Zoltán too.

## Guides for contributors

The maintainer wants instructions for the common kinds of contributions, which people can follow without AI.

### What exists

The [development guide](../development.md#common-development-tasks) has short steps for a formula, a filter, an image setting, a command, a language, a tutorial, the JavaScript API and export. They are reminders for somebody who knows the code. What is missing for a newcomer:

- **A place to start.** There is no `CONTRIBUTING.md`, which GitHub links to when somebody opens an issue or pull request. Nothing explains how to send a change.
- **Contributions without programming.** An example, a tutorial or a corrected translation needs no Rust, but the steps are spread over several sections.
- **Something to look at.** The steps name a similar feature to trace, but show no code and don't say what should appear on the screen.
- **An easy first formula.** The steps use `Mandel3`, one of the harder cases, with a loop, derivative and deep zoom of its own. A formula in the [shared loop](../../crates/xaos-core/src/fractal/kernels/shared_loop.rs) is written once, as a few lines that implement `Step`, and works for one point and for four.

### Guides to write

From easiest to hardest. “New” means that no steps exist yet:

| Guide | Needs Rust | What it involves |
| --- | --- | --- |
| Report a bug | No | New. Attach the saved `.xaos` file or position link, the system and the version |
| Correct a translation | No | Edit `main.ftl` or `tutorials.json` of one language. This is the page for translators in the [translation plan](translations.md#2-have-people-check-the-translations), so write it once |
| Add an example | One entry in a list | Save a position in the GUI, add title and author, and list it in [bundled_assets.rs](../../crates/xaos-headless/src/bundled_assets.rs). The [present steps](../development.md#generated-files) are only for `.xpf` files. A formula typed into the GUI can be contributed this way too |
| Add a tutorial | One entry in a list | A script, its place in the menu, and the captions in 28 other languages. Say whether contributors may leave the translations to the maintainer |
| Add a palette | A few lines | New. A list of colors in [lut.rs](../../crates/xaos-core/src/palette/lut.rs), which has two lists of presets to keep equal. Find out first what saved links and scenes store, so that a new preset doesn't change old ones |
| Add a language | A little | Three lists in [i18n/mod.rs](../../crates/xaos-headless/src/i18n/mod.rs) and `normalize_locale`, about 480 messages, the captions, and perhaps a font |
| Add a formula | Yes | A formula in the shared loop, see below |
| Add a command or shortcut | Yes | The present steps are nearly enough. Add an example |
| Add a coloring mode | Yes | New. The formulas for color are in [transfer.rs](../../crates/xaos-core/src/palette/transfer.rs). Scenes, links and the color editor need the mode too |
| Add a filter | Yes, the most work | `Emboss` appears in nine source files besides tests and benchmarks: its own, the pipeline, scenes, links, import, commands, the Filters tab, export and the script declarations. Explain halo and tiles for export |

Planes, deep zoom for a formula, image settings, the JavaScript API and export stay as short steps. They touch too much for a first contribution.

### The formula guide

The best one to write first, because formulas are what most people will want to add.

1. **Try it without code.** Type it as a [user formula](../formulas.md#user-formulas). Often that is enough, and it can be contributed as an example. A built-in one is worth it for speed, or for something that the language can't express.
2. **Write the step** in [classic.rs](../../crates/xaos-core/src/fractal/kernels/classic.rs), with a complete example of about ten lines.
3. **Register it:** the enum, `ALL`, its length and `meta` in [builtin.rs](../../crates/xaos-core/src/fractal/builtin.rs), the list in [kernels/mod.rs](../../crates/xaos-core/src/fractal/kernels/mod.rs), the name of its command in all languages, and [scene.d.ts](../../types/scene.d.ts).
4. **See it** in the gallery, with what to expect.
5. **Optional: symmetry.** Without an entry in [symmetry.rs](../../crates/xaos-core/src/fractal/symmetry.rs) the formula is only slower. A wrong entry draws a wrong image.
6. **Test and document it:** reference points that weren't calculated with the same code, and a row in the [formula reference](../formulas.md).

A formula that XaoS doesn't have, such as the Celtic Mandelbrot, `z = abs(re(z²)) + i·im(z²) + c`, would suit the example. The steps come from reading the code and haven't been followed yet.

### Where they go

- **`CONTRIBUTING.md`** in the root: short. What is welcome, a table that leads to the guides, how to send a change, and when to ask first.
- **`docs/contributing/`:** one page for each guide. The site shows them as a section of their own, between Fractals and Development.
- **The development guide** keeps the rules, checks and the short steps for the rest. Where a guide exists, it links there instead of repeating the steps.

### Rules for the guides

- **Explain what the reader may not know:** fork, branch and pull request, or how to send a file through an issue instead. Link to GitHub's own help for the details.
- **Assume no AI and little Rust.** Show complete code, and explain Rust only where the example needs it.
- **Show the result after each stage,** with the command to run and a picture where it helps.
- **Use only Cargo where possible.** `./dev` needs Python, which not every contributor has.
- **List common mistakes** with the message that the compiler or test prints.
- **Test each guide** by following it word by word in a fresh copy. Then let somebody try who doesn't know the code.
- **Name functions and files, not line numbers,** so that a guide lasts longer.

## Hosting

GitHub Pages is the simplest: CI builds the site and publishes it on every push to `main`. The repository is public and doesn't use Pages yet.

The [browser version](browser-platform.md#remaining-work) needs a host too, and prefers one that can send the headers for shared memory, which GitHub Pages can't. Decide both together, for example `/` for the start page, `/docs/` and `/app/`. If they need different hosts, only links connect them.

Publish one version, that of `main`, until there are releases. After that, people with an older program may need the documents that belong to it.

## The Help menu

Part of the [menu work](complete/ui-refinements.md#4-the-menu-layout), and there since 2026-12-29, with links to GitHub:

- **xaos-rs Help**, which opens the user guide, with `F1` on Windows and Linux.
- **Frequently Asked Questions**.
- **[xaos-rs on GitHub](complete/ui-refinements.md#5-a-link-to-the-project-in-the-help-menu)**, which doesn't depend on the site.

Keep the addresses in one place in the code, and use a few fixed ones such as `/help/controls` that forward to the real page. Programs in use keep their old links for years, while headings change. A test should compare these addresses with the built site.

Until the site exists, the entries open the documents on GitHub. `REPOSITORY_URL` and `document_url` in [commands.rs](../../crates/xaos-gui/src/commands.rs) hold the addresses. A small help button on each Inspector tab, which opens the matching section, could follow later. Help without a connection isn't planned: the tutorials and the shortcut list are in the program.

## Implementation phases

1. **Try it:** build the algorithm guide, the architecture guide and the user guide locally. Write only as much of the small program as that needs. Compare every kind of formula and all seven diagrams with GitHub, before the diagrams change. **Done when** they look right in both places without a change to the documents, and the maintainer has chosen the tool.
2. **Build the whole site:** configuration, start page, links to GitHub, and `./dev docs-site` to preview it. **Done when** the build is free of warnings and every formula displays.
3. **Publish from CI:** build on pull requests that change `docs/`, and publish from `main`. **Done when** a merged change appears on the site by itself.
4. **Improve the diagrams:** follow the [review](#review-of-the-diagrams), one diagram at a time. This needs only GitHub's preview, so it can also be done before the other phases. **Done when** the maintainer has approved each diagram that is kept, changed or added, on GitHub and on the site.
5. **Write the overview and the guides for contributors:** start with the [overview](#an-overview-for-developers), `CONTRIBUTING.md`, bugs, translations and examples, then the formula, then the rest of the [table](#guides-to-write). This doesn't need the site either. Write those with code after the merge of `zoom-refinements`. **Done when** each guide has been followed in a fresh copy, and one person new to the code has added something with one of them.
6. **Connect the GUI:** add the menu entries and the fixed addresses.
7. **Improve the texts:** split the user guide, and add pictures. Translations of the documents are not planned. The [translation plan](translations.md) covers the program first.

## Decisions for the maintainer

- The address: GitHub's own (`jblang.github.io/xaos-rs`), a domain, or a place on XaoS's site later. The program will contain it, so settle it before phase 6.
- Whether the learning plan should be public in this form.
- Which contributions are welcome without asking first. Every built-in formula and filter has to be maintained, so the guides should say what makes one worth adding.
- Whether contributors of tutorials and interface text have to provide all languages. The tests require them now, and hardly anybody can write 29.
