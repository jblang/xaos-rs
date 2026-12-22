// SPDX-License-Identifier: GPL-2.0-or-later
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
                Ok(Box::new(xaos_desktop::gui::XaosApp::new(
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
