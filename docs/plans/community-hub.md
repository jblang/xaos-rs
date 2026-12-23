# Community hub and classroom sharing

- **Status:** Planned
- **XaoS references:** `src/ui-mobile/README.md`, `src/ui-mobile/*` (gallery/rooms client), `server/*`
- **Dependencies:** [Desktop studio and localization](complete/desktop-gui-and-i18n.md) (`InspectorRegistry`, `CommandRegistry`), [Scripting, scenes and tutorials](complete/js-scripting-json-scenes-and-tutorials.md) (`.xaos.json` scenes), [Offline rendering and export](complete/offline-rendering-and-export.md) (PNG thumbnails); optional integration with [Browser platform](browser-platform.md) and [Mobile and touch platform](mobile-touch-platform.md)
- **Target modules:** `crates/xaos-community/`, `crates/xaos-desktop/src/gui/community_panel.rs`
- **Cargo features:** strictly opt-in `community` (`reqwest`, `serde`, `serde_json`)

## Scope and XaoS legacy baseline

XaoS's mobile app (`src/ui-mobile/`) includes a Community Hub client targeting the REST API in `XaoS/server/`:

- **Public Gallery:** Browse recent/popular fractals, inspect thumbnails & details, download `.xaos.json` scenes directly into the canvas, and upload fractals with rendered thumbnails.
- **Private Classroom Rooms:** Teacher login/signup, create room with a 6-character unambiguous invite code, student join, list members, and room-scoped scene sharing.
- **Optional LAN Discovery:** UDP port 3001 beacon discovery on desktop/mobile native builds, with a configurable fallback server URL.

### Legacy limitations in XaoS

- Coupled directly to the QML mobile frontend (`src/ui-mobile/`), unavailable on desktop or web builds.
- Tightly mixes networking, auth state, and UI presentation inside QML files.

## Modernized design and improvements

- **Strictly Opt-In & Offline-First:** Default builds of `xaos-rs` carry **zero networking dependencies** and make zero network requests. All hub functionality compiles only behind `--features community`.
- **Shared Async Client (Desktop, Web, Mobile):** Uses `reqwest` + `serde_json` behind a single async `CommunityClient` API that works identically on native targets and `wasm32` (backed automatically by browser `fetch`).
- **Non-Blocking State Machine:** Keeps upload/download, login, and gallery pagination off the render/UI threads, exposing typed snapshots and auto-clearing error banners (3.5 s timeout, matching `XaoS/src/ui-mobile/README.md`).
- **Clean Integration with `.xaos.json` & PNG Thumbnails:** Uploads serialize the active `SessionState` via the [scripting plan](complete/js-scripting-json-scenes-and-tutorials.md)'s lossless `.xaos.json` codec alongside a PNG thumbnail from the [export plan](complete/offline-rendering-and-export.md); downloads load directly into `SessionController` with full `BigFixed` deep-zoom fidelity.

```mermaid
flowchart LR
    UI["Optional Community Panel / Drawer (community feature)"] --> Client["CommunityClient (reqwest async)"]
    Disc["LAN UDP Beacon Discovery (non-WASM)"] -.->|"fallback URL"| Client
    Client -->|"REST + JSON"| Server["XaoS Community Server (public gallery + rooms)"]
    Client --> Scene["SessionController (.xaos.json + PNG thumbnail)"]
```

## Recommended Rust crates and alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| HTTP client | **`reqwest`** (`json`, rustls/native-tls) | `community` | Identical async API across desktop, mobile, and `wasm32` (`fetch`). |
| DTO serialization | **`serde` + `serde_json`** | `community` | Shared with `.xaos.json` scenes from the [scripting plan](complete/js-scripting-json-scenes-and-tutorials.md). |
| LAN discovery | **`std::net::UdpSocket`** (non-WASM only) | `community` | Zero extra crate dependency for UDP port 3001 beacon listening. |

## Proposed Rust architecture and APIs

- `crates/xaos-community/src/lib.rs` — `CommunityClient` (`list_gallery`, `get_fractal`, `download_scene`, `upload_scene`, `teacher_login`, `create_room`, `join_room`, `list_room_members`), typed DTOs (`serde`), and server base URL configuration.
- `crates/xaos-community/src/state.rs` — Non-blocking UI state machine tracking in-flight requests, auth token, cached gallery thumbnails, and auto-clearing error banners (3.5 s).
- `crates/xaos-community/src/discovery.rs` (`#[cfg(not(target_arch = "wasm32"))]`) — Opt-in UDP port 3001 LAN beacon listener with configurable fallback URL.
- `crates/xaos-desktop/src/gui/community_panel.rs` (`#[cfg(feature = "community")]`) — Plugs a Community/Gallery drawer and `CommandRegistry` entry into the [desktop studio plan](complete/desktop-gui-and-i18n.md)'s shell (and a responsive bottom sheet from the [mobile plan](mobile-touch-platform.md)).

## Implementation phases

1. Define typed REST DTOs and `CommunityClient` matching `XaoS/server` endpoints behind `--features community`.
2. Build non-blocking state machine with pagination, auth session handling, and 3.5 s auto-clearing error banners.
3. Add optional `community_panel.rs` integrating one-click `.xaos.json` load/upload and thumbnail rendering.
4. Add non-WASM UDP port 3001 LAN discovery (`discovery.rs`) with configurable server URL override in `config.toml` ([navigation plan](complete/navigation-autopilot-and-history.md)).

## Testing and verification

- **Feature-gating invariant:** Verify default builds (`cargo check` without `--features community`) compile with zero `reqwest` or networking symbols.
- **API contract tests:** Mock REST responses covering gallery pagination, 6-char unambiguous room invite codes, auth errors, upload/download `.xaos.json` round-trips, and offline reconnects with zero network required in CI.
- **Error-banner timeout:** Unit-test state machine expiration of transient errors after 3.5 s.
- **WASM compatibility:** Verify `crates/xaos-community` compiles cleanly for `wasm32-unknown-unknown` with `discovery.rs` excluded via `cfg`.
