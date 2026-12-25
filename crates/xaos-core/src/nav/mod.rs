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

//! Navigation state, interactive session controller, and tool actions shared
//! across desktop, web, and mobile frontends.

pub mod autopilot;
pub mod config;
pub mod history;
pub mod position_url;
pub mod session;

pub use autopilot::{score_sample_grid, Autopilot, AutopilotConfig, AutopilotPhase, AutopilotTileScore};
pub use config::{default_config_path, Bookmark, SavedFormula, UserConfig};
pub use history::{HistoryEntry, HistoryStack, MAX_HISTORY_ENTRIES};
pub use position_url::{
    decode_position_url, encode_position_url, encode_position_url_with_base,
    looks_like_position_url, DEFAULT_POSITION_URL_BASE,
};
pub use session::{
    CalculationSettings, JuliaExplorerMode, NavigationSettings, PaletteSettings, SessionController,
    SessionDirtyFlags, SessionState, TickResult, ZoomBoxCommit, DEFAULT_BAILOUT_RADIUS_SQ,
    DEFAULT_BASE_MIN_ITER, DEFAULT_MAX_ITER_CAP, DEFAULT_PALETTE_CYCLE_SPEED, MAX_ITERATION_LIMIT,
    MAX_ITER_MULTIPLIER, MIN_ITER_MULTIPLIER,
};
