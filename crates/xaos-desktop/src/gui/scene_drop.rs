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

//! Drag-and-drop and open-file handler for versioned `.xaos.json` scene files.

use xaos_core::nav::SessionController;
use xaos_core::scene::SceneFile;

use crate::gui::registry::{DropHandler, DropOutcome, DroppedFile};

/// Loads dropped `.xaos.json` (and `.json` scene) files into [`SessionController`].
#[derive(Default)]
pub struct SceneDropHandler;

impl DropHandler for SceneDropHandler {
    fn id(&self) -> &'static str {
        "scene.xaos_json"
    }

    fn priority(&self) -> i32 {
        15
    }

    fn supported_extensions(&self) -> &'static [&'static str] {
        if cfg!(feature = "export") {
            &["xaos.json", "json", "png"]
        } else {
            &["xaos.json", "json"]
        }
    }

    fn handle_drop(
        &mut self,
        file: &DroppedFile,
        session: &mut SessionController,
    ) -> Result<DropOutcome, String> {
        #[cfg(feature = "export")]
        if file.name.to_ascii_lowercase().ends_with(".png") {
            let scene = if let Some(bytes) = &file.bytes {
                crate::export::png_io::read_scene(std::io::Cursor::new(bytes))?
            } else if let Some(path) = &file.path {
                crate::export::png_io::read_scene_from_png(path)?
            } else {
                return Ok(DropOutcome::Ignored);
            };
            session.restore_state_with_history(format!("PNG: {}", file.name), scene.state);
            return Ok(DropOutcome::Handled(Some(format!(
                "Restored scene from {}",
                file.name
            ))));
        }
        let text = if let Some(ref bytes) = file.bytes {
            String::from_utf8(bytes.clone())
                .map_err(|_| format!("'{}' is not valid UTF-8", file.name))?
        } else if let Some(ref path) = file.path {
            std::fs::read_to_string(path)
                .map_err(|e| format!("failed to read '{}': {e}", path.display()))?
        } else {
            return Ok(DropOutcome::Ignored);
        };

        let scene = SceneFile::from_json(&text)?;
        let title = scene
            .meta
            .title
            .clone()
            .unwrap_or_else(|| file.name.clone());
        session.restore_state_with_history(format!("Scene: {title}"), scene.state);
        Ok(DropOutcome::Handled(Some(format!(
            "Loaded scene '{title}'"
        ))))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::gui::registry::DropRegistry;
    use xaos_core::bigfixed::BigFixed;
    use xaos_core::fractal::FormulaId;
    use xaos_core::nav::SessionState;
    use xaos_core::scene::SceneMeta;
    use xaos_core::viewport::Viewport;

    #[test]
    fn scene_drop_handler_loads_xaos_json_and_rejects_future_schema() {
        let st = SessionState {
            formula: FormulaId::Mandel3.into(),
            viewport: Viewport::at_high_precision(
                BigFixed::from_decimal_str("-0.74364388703715870475219150611477", 8).unwrap(),
                BigFixed::from_decimal_str("0.13182590420531197493124567890123", 8).unwrap(),
                1e-30,
            ),
            ..SessionState::default()
        };
        let json = SceneFile::from_session_state(
            st.clone(),
            SceneMeta {
                title: Some("Deep Test".to_string()),
                ..Default::default()
            },
        )
        .to_json();

        let mut reg = DropRegistry::new();
        reg.register_handler(Box::new(SceneDropHandler))
            .expect("registers cleanly");

        let mut session = SessionController::new();
        let file = DroppedFile::from_bytes("deep_test.xaos.json", json.into_bytes());
        let outcome = reg.dispatch_drop(&file, &mut session).expect("loads scene");
        assert!(matches!(outcome, DropOutcome::Handled(Some(ref m)) if m.contains("Deep Test")));
        assert_eq!(session.state().formula, FormulaId::Mandel3);
        assert!(
            session
                .viewport()
                .center_x
                .sub_to_f64(&st.viewport.center_x)
                .abs()
                < 1e-36
        );

        let bad = DroppedFile::from_bytes(
            "future.xaos.json",
            br#"{"schema_version": 99, "view": {"x":"0","y":"0","span":2}}"#.to_vec(),
        );
        assert!(reg.dispatch_drop(&bad, &mut session).is_err());
    }
}
