// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// This program is free software; you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation; either version 2 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

//! The script runtime. Without the `scripting` feature, and in browsers, a stand-in with the same
//! functions reports that scripts can't run.

#[cfg(all(feature = "scripting", not(target_arch = "wasm32")))]
mod boa;
#[cfg(all(feature = "scripting", not(target_arch = "wasm32")))]
pub use boa::BoaScriptRuntime as ScriptRuntime;

#[cfg(not(all(feature = "scripting", not(target_arch = "wasm32"))))]
mod stub;
#[cfg(not(all(feature = "scripting", not(target_arch = "wasm32"))))]
pub use stub::ScriptRuntime;

#[cfg(all(test, feature = "scripting", feature = "i18n"))]
mod tests;
