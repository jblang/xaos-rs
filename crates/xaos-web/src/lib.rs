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

//! Browser entry point for the shared studio, using single-threaded rendering.

#[cfg(target_arch = "wasm32")]
use wasm_bindgen::{prelude::*, JsCast};

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen(start)]
pub async fn start() -> Result<(), JsValue> {
    let runner = eframe::WebRunner::new();
    let document = web_sys::window()
        .and_then(|window| window.document())
        .ok_or_else(|| JsValue::from_str("Browser document is unavailable"))?;
    let canvas = document
        .get_element_by_id("xaos-canvas")
        .ok_or_else(|| JsValue::from_str("Missing xaos-canvas element"))?
        .dyn_into::<web_sys::HtmlCanvasElement>()?;
    let result = runner
        .start(
            canvas,
            eframe::WebOptions {
                webgl_context_option: eframe::WebGlContextOption::WebGl2,
                ..Default::default()
            },
            Box::new(|cc| {
                let mut state = xaos_core::nav::SessionState::default();
                state.filters.dynamic_res.enabled = true;
                Ok(Box::new(xaos_gui::gui::XaosApp::new(
                    cc,
                    None,
                    Some(state),
                    None,
                )))
            }),
        )
        .await;
    if let Some(loading) = document.get_element_by_id("loading") {
        match &result {
            Ok(()) => loading.remove(),
            Err(error) => {
                loading.set_text_content(Some(&format!("Unable to start xaos-rs: {error:?}")))
            }
        }
    }
    result
}
