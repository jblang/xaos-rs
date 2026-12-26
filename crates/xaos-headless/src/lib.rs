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

//! Everything xaos-rs needs to run without a window: scripts, export, files, translations,
//! tutorials, bundled scenes and the speed test.

pub mod bundled_assets;
#[cfg(feature = "export")]
pub mod export;
pub mod files;
pub mod i18n;
pub mod rgba;
pub mod scripting;
pub mod speedtest;
pub mod tutorials;
