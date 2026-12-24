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

//! Desktop JavaScript scripting runtime (`boa_engine` behind `scripting` feature).

#[cfg(feature = "scripting")]
pub mod boa_runtime;

#[cfg(feature = "scripting")]
pub use boa_runtime::BoaScriptRuntime as ScriptRuntime;

#[cfg(not(feature = "scripting"))]
mod stub {
    use xaos_core::nav::SessionController;
    use xaos_core::overlay::OverlayScene;

    use crate::i18n::Localizer;

    #[derive(Default)]
    pub struct ScriptRuntime;

    impl ScriptRuntime {
        pub fn new() -> Self {
            Self
        }
        pub fn for_offline() -> Self {
            Self
        }
        pub fn is_running(&self) -> bool {
            false
        }
        pub fn is_animating_view(&self) -> bool {
            false
        }
        pub fn is_turning(&self) -> bool {
            false
        }
        pub fn is_paused(&self) -> bool {
            false
        }
        pub fn elapsed_secs(&self) -> f64 {
            0.0
        }
        pub fn total_duration_secs(&self) -> Option<f64> {
            None
        }
        pub fn speed(&self) -> f64 {
            1.0
        }
        pub fn active_title(&self) -> Option<&str> {
            None
        }
        pub fn last_error(&self) -> Option<&str> {
            None
        }
        pub fn logs(&self) -> Vec<String> {
            Vec::new()
        }
        pub fn log(&mut self, _message: String) {}
        pub fn clear_logs(&mut self) {}
        pub fn pause(&mut self) {}
        pub fn resume(&mut self) {}
        pub fn toggle_pause(&mut self) {}
        pub fn set_speed(&mut self, _speed: f64) {}
        pub fn cancel(&mut self, _overlay: &mut OverlayScene) {}
        pub fn load_script(
            &mut self,
            _title: impl Into<String>,
            _source: impl Into<String>,
            _session: &mut SessionController,
            _overlay: &mut OverlayScene,
            _localizer: &Localizer,
        ) -> Result<(), String> {
            Err("this version can open positions but not run scripts".to_string())
        }
        pub fn restart(
            &mut self,
            _session: &mut SessionController,
            _overlay: &mut OverlayScene,
            _localizer: &Localizer,
        ) -> Result<(), String> {
            Err("this version can open positions but not run scripts".to_string())
        }
        pub fn seek(
            &mut self,
            _target_secs: f64,
            _session: &mut SessionController,
            _overlay: &mut OverlayScene,
            _localizer: &Localizer,
        ) -> Result<(), String> {
            Err("this version can open positions but not run scripts".to_string())
        }
        pub fn tick(
            &mut self,
            _dt_secs: f64,
            _session: &mut SessionController,
            _overlay: &mut OverlayScene,
            _localizer: &Localizer,
            _render_complete: bool,
        ) -> bool {
            false
        }
        pub fn eval_repl(
            &mut self,
            _code: &str,
            _session: &mut SessionController,
            _overlay: &mut OverlayScene,
            _localizer: &Localizer,
        ) -> Result<String, String> {
            Err("this version can open positions but not run scripts".to_string())
        }
    }
}

#[cfg(not(feature = "scripting"))]
pub use stub::ScriptRuntime;
