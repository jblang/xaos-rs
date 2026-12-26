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

//! Connects the [`xaos_headless`] JavaScript runtime to the translations and tutorials of the studio.
//! Without the `scripting` feature, a stand-in reports that scripts can't run.

#[cfg(feature = "scripting")]
pub use xaos_headless::scripting::BoaScriptRuntime as ScriptRuntime;

#[cfg(feature = "scripting")]
const RESOURCES: xaos_headless::scripting::Resources = xaos_headless::scripting::Resources {
    translate: crate::i18n::translate_caption,
    find_script: crate::tutorials::find_script,
};

/// A runtime for the studio and the command line.
#[cfg(feature = "scripting")]
pub fn new_runtime() -> ScriptRuntime {
    ScriptRuntime::new(RESOURCES)
}

/// A runtime whose random numbers and dates are the same for every render.
#[cfg(feature = "scripting")]
pub fn offline_runtime() -> ScriptRuntime {
    ScriptRuntime::for_offline(RESOURCES)
}

#[cfg(all(test, feature = "scripting"))]
mod tests;

#[cfg(not(feature = "scripting"))]
mod stub {
    use xaos_core::nav::SessionController;
    use xaos_core::overlay::OverlayScene;

    #[derive(Default)]
    pub struct ScriptRuntime;

    impl ScriptRuntime {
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
            _locale: &str,
        ) -> Result<(), String> {
            Err("this version can open positions but not run scripts".to_string())
        }
        pub fn restart(
            &mut self,
            _session: &mut SessionController,
            _overlay: &mut OverlayScene,
            _locale: &str,
        ) -> Result<(), String> {
            Err("this version can open positions but not run scripts".to_string())
        }
        pub fn seek(
            &mut self,
            _target_secs: f64,
            _session: &mut SessionController,
            _overlay: &mut OverlayScene,
            _locale: &str,
        ) -> Result<(), String> {
            Err("this version can open positions but not run scripts".to_string())
        }
        pub fn tick(
            &mut self,
            _dt_secs: f64,
            _session: &mut SessionController,
            _overlay: &mut OverlayScene,
            _locale: &str,
            _render_complete: bool,
        ) -> bool {
            false
        }
        pub fn eval_repl(
            &mut self,
            _code: &str,
            _session: &mut SessionController,
            _overlay: &mut OverlayScene,
            _locale: &str,
        ) -> Result<String, String> {
            Err("this version can open positions but not run scripts".to_string())
        }
    }
}

#[cfg(not(feature = "scripting"))]
pub use stub::ScriptRuntime;

#[cfg(not(feature = "scripting"))]
pub fn new_runtime() -> ScriptRuntime {
    ScriptRuntime
}

#[cfg(not(feature = "scripting"))]
pub fn offline_runtime() -> ScriptRuntime {
    ScriptRuntime
}
