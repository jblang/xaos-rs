// SPDX-License-Identifier: GPL-2.0-or-later
//! Monotonic timing shared by native and browser rendering.

pub use std::time::Duration;
#[cfg(not(target_arch = "wasm32"))]
pub use std::time::Instant;
#[cfg(target_arch = "wasm32")]
pub use web_time::Instant;
