# CI and releases

- **Date:** 2026-12-29
- **Status:** Planned (nothing here is started)
- **Baseline commit:** `af7eb0e` on `main`
- **Scope:** Let CI build programs that people can download and start without Rust, for every merge and for tagged releases. Faster tests and the queue of runs stay in [loose end 4](loose-ends.md#4-ci-follow-ups). Publishing the browser version belongs to the [browser plan](browser-platform.md#remaining-work), and the documentation to the [documentation site plan](documentation-site.md).

## Where things stand

[ci.yml](../../.github/workflows/ci.yml) checks and tests on Linux, macOS and Windows, but keeps no programs. There is no tag and no release, and the version is `0.1.0`.

**One file is enough.** The examples, tutorials, translations and icon are compiled into `xaos-rs`. On the maintainer's Mac it has 30 MB. On Zoltán Kovács's Linux computer it has 43 MB, and `ldd` shows only `libc`, `libm` and `libgcc_s`. The libraries for windows and graphics that [setup.sh](../../setup.sh) installs are loaded at the start instead.

## What to build

| System | Build on | Package | Contents |
| --- | --- | --- | --- |
| macOS, Apple and Intel processors | A current Apple runner, with both targets joined by `lipo` | `.zip` or `.dmg` | `xaos-rs.app`, with `xaos-cli` beside it |
| Windows, x86-64 | `windows-latest` | `.zip` | `xaos-rs.exe`, `xaos-cli.exe` |
| Linux, x86-64 | The oldest Ubuntu that GitHub offers | `.tar.gz` | `xaos-rs`, `xaos-cli`, a `.desktop` file and the icon |

Every package also gets `LICENSE`, `CREDITS.md`, the licenses of the crates and a short text on how to start it. `ffmpeg` isn't included, and the text says that video export needs it.

Later, if people ask: Linux on ARM, Flatpak or AppImage, an installer for Windows, Homebrew and winget.

## When to build

- **Every merge to `main`:** keep the packages as artifacts of the run. Only people with a GitHub account can download them, and GitHub deletes them after a while. That suits testers such as Zoltán.
- **On request:** the same through `workflow_dispatch`, for a branch that somebody should try.
- **A tag such as `v0.1.0`:** create a draft of a GitHub release with the packages, checksums and the notes from the [changelog](../../CHANGELOG.md). The maintainer tries it and publishes it by hand.

Pull requests don't build packages, because release builds are slow.

## Problems to solve

1. **macOS blocks programs from unknown developers.** Signing and notarizing avoids that and needs a paid Apple developer account. Without it, people have to allow the app by hand in the system settings, and the text has to explain how.
2. **Windows warns about unsigned programs** that few people have downloaded. A certificate costs money too. Start without one.
3. **On Windows, a console window opens beside the GUI.** Nothing sets `windows_subsystem = "windows"`. Setting it also hides the output of `xaos-rs --help`, so test both.
4. **Windows may lack Microsoft's C runtime.** By default Rust programs need `vcruntime140.dll`, which not every computer has. Link it into the program (`-C target-feature=+crt-static`) and test on a fresh Windows.
5. **Old Linux systems refuse programs built on newer ones,** because of the version of `glibc`. That is why the table says the oldest Ubuntu. Note the resulting minimum in the release.
6. **macOS runners are scarce.** The macOS jobs have [waited in vain](loose-ends.md#4-ci-follow-ups) before. A missing macOS package must not stop the others on `main`, but it must stop a release.
7. **Licenses.** The programs are under the GPL, so the source has to be available for each one. The tag on GitHub provides it. Before the first release, settle the [question about crates under Apache-2.0 only](supply-chain-and-dependencies.md#to-decide), and collect the license texts of all crates with a tool such as `cargo-about`.

Builds must work on any x86-64 processor. Don't use `target-cpu=native`.

## Implementation phases

1. **Build locally:** add `./dev package`, which builds both programs and packs them for the current system. **Done when** the package starts on the maintainer's Mac, Linux and Windows computers from a folder outside the repository.
2. **Test packages in CI:** a separate `package.yml` runs `./dev package` on merges and on request, and starts `xaos-cli` from the packed result to render a small picture. **Done when** Zoltán can start the Linux package without Rust.
3. **Releases:** build from a tag, check that the tag matches the version in [Cargo.toml](../../Cargo.toml), add checksums and create the draft. Only this job may write to the repository. Pin every action by commit, as `ci.yml` does. **Done when** a test tag creates a complete draft, and a failed build creates none.
4. **First release:** settle the licenses and signing, write the notes, and replace the answer in the [FAQ](../faq.md#is-there-a-program-to-download) and the start of the [README](../../README.md#run).

## Decisions for the maintainer

- **Sign for macOS?** Suggestion: build the first test packages without it, and decide before the first public release.
- **Which version is the first release?** `0.1.0` is in the manifest and has never been released.
- **Does the move to the XaoS project come first?** The addresses of releases would change with it, although GitHub forwards old ones.

## Checks

- Start each package on a computer without Rust or the repository: open an example, play a tutorial, open and save a file, export a PNG and switch the language.
- On Linux, try a Wayland and an X11 session.
