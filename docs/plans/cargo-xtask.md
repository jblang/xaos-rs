# Development tasks in Rust

- **Status:** Planned (the setup script for macOS and Linux is written, and has run on Ubuntu in CI)
- **XaoS references:** None
- **Dependencies:** None
- **Target modules:** `dev`, `.cargo/config.toml`, a new `xtask` crate, [setup.sh](../../setup.sh), `.github/workflows/`
- **Baseline commit:** `d56f995` (`Note that scripts lock the view, and where they don't`)

## Goal

Contributors need only Rust. The maintainer questioned on 2026-12-26 whether Python is worth requiring for `./dev`. It needs Python 3.11, but `/usr/bin/python3` on the maintainer's Mac is 3.9.6, Ubuntu 22.04 has 3.10, and Windows includes none. Building and running the app has never needed Python.

## Design

**Tasks move to `cargo xtask`.** This is a common Rust convention: a small program in the workspace, started through an alias in `.cargo/config.toml`. Cargo has no task runner, and an alias can only shorten one Cargo command. `check`, `lint` and `web-check` run several commands. `smoke`, `bench`, `web-build`, `docs`, `credits` and `doctor` contain logic of their own.

**Setup stays outside Rust.** A Rust program can't report a missing compiler, because it needs one to be built. [setup.sh](../../setup.sh) covers that step on macOS and Linux and is the only place that lists Linux packages. `doctor` calls `setup.sh --check`, and CI installs its packages through the same script.

**Few dependencies.** Prefer the standard library and crates already in the lockfile. The docs checker uses regular expressions and `web-build` measures gzip size, so these two decide what is needed. List anything added in the [dependency guide](../dependencies.md). The app must not depend on `xtask`.

`tools/import_xaos_i18n.py` stays in Python. It is only for occasional translation imports.

## Implementation phases

1. **Setup script for macOS and Linux.** Written. CI installs the libraries with it on Ubuntu, where the compiler and Rust are already present. Still to do: run it on Fedora, and on a system without a compiler or Rust.
2. **Setup script for Windows.** A PowerShell script that installs rustup and the Visual Studio C++ build tools, perhaps through `winget`. First check what it adds, because rustup already offers to install the build tools. Test it on Windows before documenting it.
3. **Port the tasks.** Keep the names and behavior of `./dev`. Compare the output of both runners, and give the docs checker tests with deliberately broken documents.
4. **Switch over.** Change CI and every document that mentions `./dev`, including `AGENTS.md`, then delete `dev` and drop Python from CI.

Do phases 3 and 4 in a pull request of their own.

## To decide

- Whether to keep `./dev` as a two-line shell script that calls `cargo xtask`, so old habits and documents keep working.
- How to serve the browser build. `./dev serve` uses Python's web server. `trunk serve` could replace it if it can serve an existing build offline.

## Testing and verification

- Every task gives the same result as before on macOS, Linux and Windows.
- `setup.sh` in a clean Fedora and Debian container, followed by `cargo build --release --locked`. A container proves the build, not that the app starts.
- The app starts in a Wayland session and an X11 session after running only `setup.sh`.
