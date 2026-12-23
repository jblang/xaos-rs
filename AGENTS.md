# Working on xaos-rs

Start with `git status --short --branch` and inspect relevant staged and unstaged diffs. Preserve unrelated edits and local scenes. Read the [applicable plan](docs/plans/README.md) and confirm its status against code and tests. Dated handoffs describe past sessions.

Run `./dev` from the repo root for commands (Python 3.11+, standard library). Use `./dev doctor` for toolchain issues. The [agent workflow guide](docs/agent-workflows.md) covers estimates, review, manual checks, maintenance, and delivery. The [maintainer cheat sheet](docs/survival-guide.md) is for humans.

## Where changes belong

- [xaos-core](crates/xaos-core/src/lib.rs) owns math, navigation, scene state and rendering. Keep native core dependency-free. Use the portable clock and pool APIs. Preserve precise centers, scalar/batch parity, cached sample reuse, and opt-in auxiliary buffers. See [algorithms](docs/algorithms.md) and [formula capabilities](docs/formulas.md).
- [xaos-desktop](crates/xaos-desktop/src/lib.rs) owns the shared studio, desktop integrations, scripting runtime and export. Route actions through existing commands and session APIs. Check feature gates, localization, shortcuts and [JS declarations](types/xaos.d.ts) when changing public behavior.
- [xaos-web](crates/xaos-web/README.md) mounts the shared GUI. Keep native APIs off WASM. Preserve complete-frame publication during cooperative resets. Read the [architecture](docs/architecture.md) before changing rendering, concurrency or unsafe boundaries.
- Treat the ignored `XaoS/` checkout as optional, read-only reference material. Check the [regeneration instructions](docs/agent-workflows.md#generated-files) before changing generated files.

## Verification and delivery

- Iterate with `./dev test FILTER`. For Rust changes run `./dev check` and `./dev lint`. Check touched Rust files with rustfmt and keep the diff focused. For shared rendering/UI or browser changes also run `./dev web-check` and `./dev web-build`. For performance work run release tests and warm benchmarks.
- For docs run `./dev docs`. Update affected usage, architecture, and plan status with actual evidence. Review with `./dev review` and read the diff, including new files.
- The maintainer prefers to test desktop and browser interactions personally. Give a runnable build, URL or command and specific steps. Record automated results and manual observations separately. Use Cargo for tool installs and coordinate downloads with the maintainer.
- “Prepare for commit” means stage explicit in-scope paths, inspect the staged diff and propose a title. Commit only when requested. Report remaining failures and unverified behavior accurately.
