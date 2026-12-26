# Supply chain and dependencies

- **Status:** Planned
- **XaoS references:** None
- **Dependencies:** None
- **Target modules:** `Cargo.toml` files, `dev`, `.github/workflows/`, [menus.rs](../../crates/xaos-desktop/src/gui/menus.rs)
- **Baseline commit:** `842b001` (`Move the script runtime into its own crate`)

## Goal

Know which outside code xaos-rs builds and runs, hear about problems in it without having to look, and drop dependencies that cost more than they give. The maintainer asked for this on 2026-12-26.

A smaller number isn't a goal by itself. Replacing a widely used crate with our own code moves the risk into this repository, where fewer people look at it.

## Contents

- [Findings](#findings)
- [Risks](#risks)
- [Choices that reduce dependencies](#choices-that-reduce-dependencies)
- [Implementation phases](#implementation-phases)
- [To decide](#to-decide)
- [Testing and verification](#testing-and-verification)

## Findings

Checked on 2026-12-25 and 2026-12-26 with default features.

| Question | Result |
| --- | --- |
| How many outside crates? | 536 in the lockfile, for every platform and option. A build uses 292 on macOS, 392 on Linux and 296 on Windows |
| Where do they come from? | All from crates.io. Every checksum matches the registry, and no locked version has been withdrawn |
| Known vulnerabilities? | None in the [RustSec database](https://github.com/RustSec/advisory-db) of 2026-12-24. Seven notices of other kinds, listed below |
| What runs while building? | On macOS, 35 build scripts and 22 procedural macros. A text search of the main build script files found no downloads. Macros weren't searched |
| What does the core need? | Nothing on native targets, which `./dev check` verifies |
| What does CI trust? | Actions are pinned by commit and the token can only read. Nothing checks advisories |

Nobody has reviewed the source of these crates for this project. The findings show no known problem, which isn't proof that there is none.

### Notices

| Crate | Notice | Brought in by | Platforms |
| --- | --- | --- | --- |
| `paste` | Unmaintained | Boa, and `wgpu` through `metal` | All |
| `ttf-parser` | Unmaintained | `cosmic-text` and `egui` | All |
| `glib` 0.18 | Memory-safety bug in `VariantStrIter`, fixed in 0.20 | `muda` through GTK 3 | Linux |
| `proc-macro-error` | Unmaintained | `muda` through GTK 3 | Linux |
| `zvariant`, `zvariant_derive`, `zbus_names` | Unmaintained | `rfd` through `ashpd` | Linux |

## Risks

1. **A hijacked maintainer account** publishes a bad version. Builds use `--locked`, so it arrives only with an update of `Cargo.lock`. Some locked versions were less than ten days old at the time of the check, before many people could have noticed a problem.
2. **Tools installed outside the lockfile.** `./dev web-setup` runs `cargo install trunk --locked` without a version, in CI too, so each CI run can get a newer Trunk. `wasm-bindgen-cli` is pinned to the version in `Cargo.lock`.
3. **Scripts from strangers.** Boa has no file or network access and limits loops and recursion, but it runs inside the application. A bug in Boa could get past that.
4. **Files from strangers.** PNGs and fonts go through outside parsers. Those are written mostly in safe Rust, which makes this less of a concern than it would be in C.

## Choices that reduce dependencies

The numbers are crates removed from a build, measured with `cargo tree` on a copy of the baseline. Several crates save nothing alone because something else needs them too.

### Worth doing

| Change | macOS | Linux | Windows | Code changes | What to test |
| --- | --- | --- | --- | --- | --- |
| Build `muda` only on macOS | 0 | 43 | 6 | Move one manifest line and change four `cfg` lines in [menus.rs](../../crates/xaos-desktop/src/gui/menus.rs) | Linux and Windows builds in CI, and the menus there |
| Build `clap` without colors | 6 | 6 | 10 | Manifest only. Errors are already printed as plain text | `--help` and a wrong option |
| Build Boa without `float16` and `xsum` | 4 | 4 | 4 | Manifest only | Script tests. Scripts lose `Float16Array`, `Math.f16round` and `Math.sumPrecise`, which no bundled script uses |
| Build `tiny-skia` without PNG support | 0 | 2 | 2 | Manifest only. Export has its own PNG code | Export tests |
| All of them | 10 | 55 | 22 | | |

**`muda` is the clear winner.** Only macOS uses its menus. The other platforms draw theirs with `egui`, yet Linux builds all of GTK 3 for it. The change also removes the `glib` and `proc-macro-error` notices, and probably the need for `libgtk-3-dev` and `libxdo-dev` in CI and the [README](../../README.md).

All four were tried together on macOS. The `xaos-boa`, desktop and export tests passed. Linux and Windows were counted but not compiled.

### Upgrades that remove notices

A newer version is often a better answer than a replacement. From the registry on 2026-12-26:

| Upgrade | Effect | Effort |
| --- | --- | --- |
| `boa_engine` 0.21 to 0.22 | Replaces `paste` with its maintained successor `pastey`. Turns on `temporal` by default, which adds crates, so keep default features off | Small to medium. Boa's API can change between versions. The script tests cover it well |
| `rfd` 0.15 to 0.18 | No longer depends on `ashpd`, so the `zvariant` notices should go. Confirm with `cargo tree` | Small. Nine calls to one type. Try the file dialogs on each platform |
| `eframe` 0.31 to 0.38 | Text drawing moves from `ab_glyph` to `skrifa`, and `wgpu` no longer uses `metal`. Should also remove duplicate macOS crates | Large. Seven versions of interface changes, and every window needs a look on desktop and in the browser |
| `cosmic-text` 0.15 to 0.19 | None for `ttf-parser`, because it still asks for `fontdb` 0.23. Version 0.24 of `fontdb` drops it | Wait for a release that uses `fontdb` 0.24 |

`paste` leaves only after both the Boa and `eframe` upgrades, and `ttf-parser` only after both `eframe` and `cosmic-text`. An unmaintained notice alone doesn't justify rushing the `eframe` upgrade.

### Not worth doing

| Change | Saves on macOS | Why not |
| --- | --- | --- |
| Replace Boa with QuickJS | At most 71 | Trades crates for a large C library. A memory bug there is worse for running scripts from strangers. The bridge and its tests would need a rewrite |
| Make scripting optional in releases | 71 | Already possible with [Cargo features](../architecture.md#cargo-features), but tutorials and animation export need it |
| Draw exported captions without `cosmic-text` and `tiny-skia` | 26 | Captions need Arabic, Hebrew, Hindi and Chinese shaping. Our own version would be worse |
| Show the studio with OpenGL instead of `wgpu` | 16 | The [GPU backend](gpu-compute-backend.md) builds on `wgpu`, and Apple has deprecated OpenGL |
| Parse the command line by hand | 12, of which 6 come from the change above | About 190 lines of clear declarations would become our own parser, help and error messages |
| Replace Fluent with our own loader | 7 | The messages use only simple placeholders today, so it is possible. It means a parser of our own, and plural forms would be lost |
| Replace `tempfile` | 4 | It writes files so that a crash never leaves half of one. That is easy to get subtly wrong on three platforms |
| Remove `serde`, `serde_json`, `arboard` or `sys-locale` | 0 | Boa, `egui` or `cosmic-text` need them anyway |

## Implementation phases

1. **Watch for problems:** add a `deny.toml` for [cargo-deny](https://github.com/EmbarkStudios/cargo-deny) and a CI job that runs on pull requests, on pushes to `main` and once a week. Fail on vulnerabilities, withdrawn versions and any source other than crates.io. List the seven notices as known, each with its reason and what will remove it. Add `./dev deny` so that it runs the same way locally. **Done when** CI passes, and a test entry for a crate with a known vulnerability makes it fail.
2. **Drop what isn't used:** make the four changes under [worth doing](#worth-doing), `muda` first and in its own commit. Remove the GTK packages from CI and the README if Linux builds without them. **Done when** CI passes on all three platforms and the `glib` entry is gone from `deny.toml`.
3. **Update with care:** pin Trunk's version in `./dev web-setup`. Write the update routine in the [development guide](../development.md): update on purpose and in a commit of its own, prefer versions that have been out for a week or two, read the list of changed crates, and take security fixes at once. **Done when** the guide describes it and one update has followed it.
4. **Upgrade Boa and `rfd`:** separately, each with its checks. **Done when** `./dev check` and `./dev smoke` pass, the maintainer has tried a tutorial and the file dialogs, and their entries are gone from `deny.toml`.

The `eframe` upgrade is too large for this plan. Do it when something else needs it, such as the [GPU backend](gpu-compute-backend.md) or [touch support](mobile-touch-platform.md).

Phases 1 and 2 are independent. Phase 1 has the most value, because it keeps working after everyone has forgotten this plan.

## To decide

- **How CI gets cargo-deny:** its official action pinned by commit, or a pinned `cargo install`, which matches the other tools but compiles its own large set of dependencies on every uncached run. The action is the suggestion.
- **Automatic updates:** Dependabot can open update requests and wait until versions have a certain age. It saves work but produces requests to review. Without it, updates happen only when someone remembers.
- **Licenses:** cargo-deny can check these too. The lockfile has crates that are only under Apache-2.0, which GPL version 3 allows and version 2 doesn't. The project's "or later" covers that. Confirm which of those crates a release contains, and state the terms of the binaries before the first release.

## Testing and verification

- **Every phase:** `./dev check`, `./dev lint` and `./dev smoke`, with CI on Linux, macOS and Windows. For phase 2 and the upgrades, also `./dev web-check` and `./dev web-build`.
- **Counts:** compare `cargo tree` for each platform before and after, and record the result here.
- **Manual, by the maintainer:** the macOS menu bar and its shortcuts after phase 2. Someone needs to open the menus on Linux and Windows too, since CI only builds them.

### Results so far

- **2026-12-26:** measured the choices above and tried the four small changes together on macOS. Nothing has been merged.
