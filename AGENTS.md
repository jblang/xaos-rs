# Working on xaos-rs

Start with `git status --short --branch` and inspect relevant staged and unstaged diffs. Preserve unrelated edits and local scenes. Check the [priorities](docs/plans/README.md#priorities), read the applicable plan and confirm its status against code and tests.

Run `./dev` from the repo root for commands (Python 3.11+, standard library). Use `./dev doctor` for toolchain issues. The [development guide](docs/development.md) has the engineering rules, worked examples, checks, benchmarks and generated files. The [agent workflow guide](docs/agent-workflows.md) covers scoping, estimates, manual checks, review and delivery. The [maintainer cheat sheet](docs/cheat-sheet.md) is for humans.

## Where changes belong

Read the [engineering rules](docs/development.md#engineering-rules) before changing Rust code. A new session setting must reach scenes, URLs, undo, recording and export.

- [xaos-core](crates/xaos-core/src/lib.rs) owns math, navigation, scene state and rendering. Keep native core dependency-free. Use the portable clock and pool APIs. Preserve precise centers, scalar/batch parity, cached sample reuse, and opt-in auxiliary buffers. See [algorithms](docs/algorithms.md) and [formula capabilities](docs/formulas.md).
- [xaos-headless](crates/xaos-headless/src/lib.rs) owns what needs no window: scripts, export, files, translations, tutorials and bundled scenes. Keep interface toolkits out of it. Its [main.rs](crates/xaos-headless/src/main.rs) is the command line program, `xaos-cli`, which only reads options and prints results. Keep option parsing out of the library.
- [xaos-gui](crates/xaos-gui/src/lib.rs) owns the shared GUI and desktop integrations. It must not depend on which engine runs scripts. Route actions through existing commands and session APIs. Check feature gates, localization, shortcuts and [JS declarations](types/xaos.d.ts) when changing public behavior.
- [xaos-web](crates/xaos-web/README.md) mounts the shared GUI. Keep native APIs off WASM. Preserve complete-frame publication during cooperative resets. Read the [architecture](docs/architecture.md) before changing rendering, concurrency or unsafe boundaries.
- Treat the ignored `XaoS/` checkout as optional, read-only reference material. Check the [regeneration instructions](docs/development.md#generated-files) before changing generated files.
- Don't name files `aux`, `con`, `nul`, `prn`, `com1` or similar, with any extension. Git can't check them out on Windows.

## Verification and delivery

- Iterate with `./dev test FILTER`. For Rust changes run `./dev check` and `./dev lint`. Check touched Rust files with rustfmt and keep the diff focused. For shared rendering/UI or browser changes also run `./dev web-check` and `./dev web-build`. For performance work run release tests and warm benchmarks.
- For docs run `./dev docs`. Put each fact in the [document that owns it](docs/development.md#documentation), and update plan status with actual evidence. Review with `./dev review` and read the diff, including new files.
- The maintainer prefers to test desktop and browser interactions personally. Give a runnable build, URL or command and specific steps. Record automated results and manual observations separately. Use Cargo for tool installs and coordinate downloads with the maintainer.
- “Prepare for commit” means stage explicit in-scope paths, inspect the staged diff and propose a title. Commit only when requested. Report remaining failures and unverified behavior accurately.
