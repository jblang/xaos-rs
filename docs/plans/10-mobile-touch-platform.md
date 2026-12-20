# Plan 10: Mobile & Touch Platform

- **Status:** Planned
- **XaoS References:** `src/ui-mobile/*` (touch interaction & compact mobile UI)
- **Dependencies:** [01](01-desktop-gui-and-i18n.md) (`eframe`/`egui` frontend, `SessionController`), [05](05-navigation-autopilot-and-history.md) (navigation, preferences), [09](09-web-wasm-platform.md) (mobile browsers & `ParallelExecutor`)
- **Target Modules:** `crates/xaos-mobile/`, responsive layout breakpoints in `crates/xaos-desktop/src/gui/` (or shared `xaos-ui` crate)
- **Cargo Features:** `mobile` (`android-activity`, touch gesture recognizer)

## 1. Scope & XaoS Legacy Baseline

XaoS maintains a separate QML-based mobile frontend (`src/ui-mobile/qml/*.qml`) for Android touchscreens. This plan layers **multi-touch navigation and responsive compact layouts** directly on top of the shared `eframe`/`egui` studio from [01](01-desktop-gui-and-i18n.md) and the web runtime from [09](09-web-wasm-platform.md):

- **Multi-Touch Navigation:** Pinch-to-zoom centered between fingers, two-finger rotation, one-finger drag pan, double-tap zoom in, and optional press-and-hold continuous zoom (mirroring XaoS's signature hold-to-zoom).
- **Responsive Compact Studio UI:** Adapts the desktop 5-tab Inspector sidebar into a collapsible **bottom-sheet drawer** on narrow viewports, with larger thumb-friendly sliders, touch-sized HUD chips, and safe-area inset handling (notches/gesture bars).
- **Targets:** Works both in **mobile web browsers** (iOS Safari / Android Chrome via [09](09-web-wasm-platform.md)) and as **native mobile apps** (Android via `winit` + `android-activity` + `cargo-ndk`; future iOS/iPadOS target).
- **Battery & Thermal Awareness:** Sensible mobile defaults for `Dynamic Resolution`, frame-budget throttling, and core count so phones stay responsive without overheating.

### Legacy Limitations in XaoS
- Separate QML mobile UI duplicates menus, dialogs, and state logic from desktop Qt Widgets (`src/ui/`).
- No unified gesture recognizer shared between mobile web and native mobile builds.

## 2. Modernized Design & Improvements

- **Single Shared UI Codebase:** Instead of maintaining a second QML app, the existing `eframe`/`egui` studio switches layout automatically using a viewport-width breakpoint (`< 720 px` → compact bottom-sheet drawer + simplified HUD pill; tablets/landscape → collapsible side drawer).
- **Pure-`std` Touch Gesture Recognizer (`touch.rs`):** Processes raw multi-touch pointer events (`TouchPhase::Started` / `Moved` / `Ended` / `Cancelled`) identically on mobile web and native Android/iOS, outputting clean `SessionController` deltas (`pan_delta`, `zoom_factor`, `zoom_anchor`, `rotation_delta`, `double_tap`).
- **Safe-Area & Soft-Keyboard Handling:** Respects OS display cutouts / home indicators and shifts focused inputs (coordinate entry, formula editor, JS console) above the virtual keyboard.

```mermaid
flowchart TD
    Touch["Raw Touch Events (Web PointerEvent / Android android-activity)"] --> Rec["Multi-Touch Gesture Recognizer (touch.rs)"]
    Rec --> Ctrl["SessionController (pan, pinch-zoom, rotate, double-tap)"]
    BP{"Viewport Width Breakpoint"} -->|"720 px or wider"| Side["Desktop / Tablet Side Inspector (5 Tabs)"]
    BP -->|"under 720 px"| Sheet["Mobile Bottom-Sheet Drawer + Compact HUD Pill"]
    Ctrl --> Engine["ZoomEngine (thermal-aware budget + Dynamic Res)"]
    Side --> Engine
    Sheet --> Engine
```

## 3. Recommended Rust Crates & Alternatives

| Choice | Recommendation | Cargo Feature | Rationale & Alternatives |
| --- | --- | --- | --- |
| Mobile GUI (**Committed**) | **`eframe` / `egui`** (responsive layout) | `gui` / `mobile` | Single Rust codebase across desktop, web, and touch screens; no QML duplication. |
| Android entry point | **`winit` (`android-activity`)** via `eframe` + **`cargo-ndk`** | `mobile` | Native multi-touch events (`TouchPhase`) and standard APK/AAB packaging. |
| Touch gesture math | **Pure `std`** (`touch.rs`) | default | Small, deterministic, easily unit-tested with synthetic touch sequences. |

## 4. Proposed Rust Architecture & APIs

- `crates/xaos-core/src/nav/touch.rs` — Pure-`std` `TouchGestureRecognizer` handling one-finger pan, two-finger pinch-zoom + rotate, double-tap zoom, and optional press-and-hold continuous zoom.
- `crates/xaos-desktop/src/gui/responsive.rs` (shared with `xaos-web` / `xaos-mobile`) — Viewport breakpoint state, bottom-sheet Inspector renderer wrapping the same 5 `InspectorTab` sections from Plan [01](01-desktop-gui-and-i18n.md), and safe-area padding helpers.
- `crates/xaos-mobile/src/lib.rs` — `android_main` entry point configuring `eframe`, touch DPI scaling, mobile thermal defaults, and lifecycle suspend/resume handling.

## 5. Implementation Phases

1. Implement pure-`std` `TouchGestureRecognizer` (`touch.rs`) and wire it into Plan [09](09-web-wasm-platform.md) for immediate testing on mobile Safari and Android Chrome.
2. Add responsive viewport breakpoints, collapsible bottom-sheet Inspector drawer, thumb-friendly control sizing, and safe-area inset support.
3. Add battery/thermal-aware defaults (dynamic resolution enabled during gestures, capped worker count, suspend/resume pause).
4. Create `crates/xaos-mobile` Android target using `android-activity` and `cargo-ndk`; validate APK build and real-device multi-touch UX.

## 6. Testing & Verification

- **Gesture unit tests:** Test `TouchGestureRecognizer` against synthetic one-finger pan, two-finger pinch, rotation, finger-lift transitions, and double-tap sequences.
- **Responsive layout checks:** Verify zero clipped controls or overlapping HUD chips at portrait phone (`390×844`), landscape phone (`844×390`), and tablet (`768×1024`) viewports.
- **Mobile browser validation:** Confirm smooth pinch-zoom, bottom-sheet gestures, and touch-scroll suppression (`touch-action: none` on `<canvas>`) in iOS Safari and Android Chrome.
- **Android smoke test:** Verify native build via `cargo-ndk`, pause/resume state preservation, and clean virtual-keyboard handling.
