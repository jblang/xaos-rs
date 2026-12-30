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

//! Inspector sections for Fractal, Calculation, Position, Color, Filters, Examples, Bookmarks and Export,
//! and the settings, which the application shows itself.
//!
//! Subsequent plans (02–08) plug additional sections directly into [`InspectorRegistry`].

pub(crate) mod anchor;
pub mod bookmarks_section;
pub mod calc_section;
mod choice_row;
pub mod color_editor;
pub mod effects_stack;
pub mod examples_section;
pub mod export_section;
#[cfg(feature = "export")]
pub mod export_crop;
mod formula_editor;
pub(crate) mod formula_gallery;
pub mod formula_section;
pub mod history_section;
pub mod saved_formulas;
pub(crate) mod scene_gallery;
pub mod settings;
pub mod view_section;

pub use bookmarks_section::{BookmarkPersistFn, BookmarksInspectorSection};
pub use calc_section::CalcInspectorSection;
pub use color_editor::{ColorEditorSection, PaletteDropHandler};
pub use effects_stack::EffectsStackSection;
pub use examples_section::ExamplesInspectorSection;
pub use export_section::{ExportInspectorSection, ScriptUiAction, ScriptUiState};
pub use formula_section::FormulaInspectorSection;
pub use history_section::HistoryInspectorSection;
pub use saved_formulas::{SavedFormulas, SavedFormulasPersistFn};
pub use view_section::ViewInspectorSection;

use std::sync::{Arc, Mutex};
use xaos_core::nav::{Bookmark, UserConfig};

use crate::gui::registry::{InspectorRegistry, RegistryError};

/// Registers all built-in Inspector sections using default starter bookmarks.
pub fn register_default_sections(registry: &mut InspectorRegistry) -> Result<(), RegistryError> {
    register_default_sections_with_bookmarks(
        registry,
        Arc::new(Mutex::new(UserConfig::default_bookmarks())),
        None,
    )
}

/// Registers all built-in Inspector sections with shared bookmarks state and persistence hook.
pub fn register_default_sections_with_bookmarks(
    registry: &mut InspectorRegistry,
    bookmarks: Arc<Mutex<Vec<Bookmark>>>,
    persist_cb: Option<BookmarkPersistFn>,
) -> Result<(), RegistryError> {
    register_default_sections_with_state(
        registry,
        bookmarks,
        persist_cb,
        SavedFormulas::default(),
        Arc::new(Mutex::new(ScriptUiState::default())),
    )
}

/// Registers all built-in Inspector sections with shared bookmarks, saved formulas and
/// scripting UI state.
pub fn register_default_sections_with_state(
    registry: &mut InspectorRegistry,
    bookmarks: Arc<Mutex<Vec<Bookmark>>>,
    persist_cb: Option<BookmarkPersistFn>,
    saved_formulas: SavedFormulas,
    script_ui: Arc<Mutex<ScriptUiState>>,
) -> Result<(), RegistryError> {
    registry.register_section(Box::new(FormulaInspectorSection::new(
        saved_formulas.clone(),
    )))?;
    registry.register_section(Box::new(ViewInspectorSection::new()))?;
    registry.register_section(Box::new(HistoryInspectorSection::new(
        saved_formulas.clone(),
    )))?;
    registry.register_section(Box::new(
        BookmarksInspectorSection::new(bookmarks, persist_cb).with_saved_formulas(saved_formulas),
    ))?;
    registry.register_section(Box::new(ColorEditorSection::new()))?;
    registry.register_section(Box::new(EffectsStackSection::new()))?;
    registry.register_section(Box::new(CalcInspectorSection::new()))?;
    registry.register_section(Box::new(ExamplesInspectorSection::new(Arc::clone(&script_ui))))?;
    #[cfg(not(target_arch = "wasm32"))]
    registry.register_section(Box::new(ExportInspectorSection::new(script_ui)))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::gui::registry::InspectorTab;

    #[test]
    fn register_default_sections_populates_plan_01_tabs_without_collisions() {
        let mut reg = InspectorRegistry::new();
        register_default_sections(&mut reg).expect("default sections must register cleanly");

        assert_eq!(reg.len(), 9);
        assert!(reg.has_sections(InspectorTab::Fractal));
        assert!(reg.has_sections(InspectorTab::Calculation));
        assert!(reg.has_sections(InspectorTab::Position));
        assert!(reg.has_sections(InspectorTab::Color));
        assert!(reg.has_sections(InspectorTab::Filters));
        assert!(reg.has_sections(InspectorTab::Examples));
        assert!(reg.has_sections(InspectorTab::Bookmarks));
        assert!(reg.has_sections(InspectorTab::Render));
        assert_eq!(
            reg.section_ids(),
            vec![
                "fractal.formula",
                "calc.quality",
                "view.coordinates",
                "position.history",
                "color.editor",
                "effects.stack",
                "examples.gallery",
                "bookmarks.gallery",
                "export.recording",
            ]
        );
    }
}
