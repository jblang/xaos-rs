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

//! Built-in Inspector sidebar sections (`Fractal`, `View`, `Color`, `Effects & Quality`).
//!
//! Subsequent plans (02–08) plug additional sections directly into [`InspectorRegistry`].

pub mod calc_section;
pub mod color_editor;
pub mod effects_stack;
pub mod formula_section;
pub mod view_section;

pub use calc_section::CalcInspectorSection;
pub use color_editor::{ColorEditorSection, PaletteDropHandler};
pub use effects_stack::EffectsStackSection;
pub use formula_section::FormulaInspectorSection;
pub use view_section::ViewInspectorSection;

use crate::gui::registry::{InspectorRegistry, RegistryError};

/// Registers all built-in Inspector sections.
pub fn register_default_sections(registry: &mut InspectorRegistry) -> Result<(), RegistryError> {
    registry.register_section(Box::new(FormulaInspectorSection::new()))?;
    registry.register_section(Box::new(ViewInspectorSection::new()))?;
    registry.register_section(Box::new(ColorEditorSection::new()))?;
    registry.register_section(Box::new(EffectsStackSection::new()))?;
    registry.register_section(Box::new(CalcInspectorSection::new()))?;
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

        assert_eq!(reg.len(), 5);
        assert!(reg.has_sections(InspectorTab::Fractal));
        assert!(reg.has_sections(InspectorTab::View));
        assert!(reg.has_sections(InspectorTab::Color));
        assert!(reg.has_sections(InspectorTab::EffectsQuality));
        assert!(!reg.has_sections(InspectorTab::AnimateExport));
        assert_eq!(
            reg.section_ids(),
            vec![
                "fractal.formula",
                "view.coordinates",
                "color.editor",
                "effects.stack",
                "calc.quality",
            ]
        );
    }
}
