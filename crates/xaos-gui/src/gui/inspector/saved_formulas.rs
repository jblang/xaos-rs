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

//! The user formulas saved in the gallery, shared by the parts of the studio that name a
//! formula.

use std::sync::{Arc, Mutex};

use xaos_core::fractal::Formula;
use xaos_core::nav::{SavedFormula, SessionState};

/// Writes the list to the preferences.
pub type SavedFormulasPersistFn = Arc<dyn Fn(&[SavedFormula]) -> Result<(), String> + Send + Sync>;

/// The most characters of a formula's text shown in place of a name.
const SHORT_TEXT: usize = 24;

#[derive(Default)]
struct Recent {
    /// The entry chosen or saved last. It tells which one is active if several have its text.
    chosen: Option<SavedFormula>,
    /// The entry deleted last.
    deleted: Option<SavedFormula>,
}

/// The saved user formulas. Cloning shares the list.
#[derive(Clone)]
pub struct SavedFormulas {
    list: Arc<Mutex<Vec<SavedFormula>>>,
    recent: Arc<Mutex<Recent>>,
    persist: Option<SavedFormulasPersistFn>,
}

impl Default for SavedFormulas {
    /// The examples, not saved anywhere.
    fn default() -> Self {
        Self::new(SavedFormula::examples(), None)
    }
}

impl SavedFormulas {
    pub fn new(list: Vec<SavedFormula>, persist: Option<SavedFormulasPersistFn>) -> Self {
        Self {
            list: Arc::new(Mutex::new(list)),
            recent: Arc::default(),
            persist,
        }
    }

    pub fn snapshot(&self) -> Vec<SavedFormula> {
        self.list
            .lock()
            .map(|list| list.clone())
            .unwrap_or_default()
    }

    /// Changes the list and saves it.
    pub fn update(&self, change: impl FnOnce(&mut Vec<SavedFormula>)) -> Result<(), String> {
        let list = {
            let mut list = self.list.lock().map_err(|_| "the list is unavailable")?;
            change(&mut list);
            list.clone()
        };
        match &self.persist {
            Some(persist) => persist(&list),
            None => Ok(()),
        }
    }

    /// The name of the saved entry that shows `formula`, if there is one.
    pub fn name_of(&self, formula: &Formula) -> Option<String> {
        self.active(formula).map(|(_, saved)| saved.name)
    }

    fn chosen(&self) -> Option<SavedFormula> {
        self.recent.lock().ok()?.chosen.clone()
    }

    /// Remembers which entry is on screen now.
    pub(super) fn set_chosen(&self, entry: &SavedFormula) {
        if let Ok(mut recent) = self.recent.lock() {
            recent.chosen = Some(entry.clone());
        }
    }

    /// The entry that shows `formula`, and its position. If there are several, it is the one
    /// chosen last.
    pub(super) fn active(&self, formula: &Formula) -> Option<(usize, SavedFormula)> {
        let user = formula.as_user()?;
        let chosen = self.chosen();
        let list = self.snapshot();
        let showing = || (list.iter().enumerate()).filter(|(_, entry)| entry.shows(user));
        showing()
            .find(|(_, entry)| Some(*entry) == chosen.as_ref())
            .or_else(|| showing().next())
            .map(|(index, entry)| (index, entry.clone()))
    }

    /// The entry with this name, and its position. If there are several, it is the one chosen
    /// last or the active one.
    pub(super) fn named(&self, name: &str, active: &Formula) -> Option<(usize, SavedFormula)> {
        let chosen = self.chosen();
        let list = self.snapshot();
        let named = || (list.iter().enumerate()).filter(|(_, entry)| entry.name == name);
        named()
            .find(|(_, entry)| Some(*entry) == chosen.as_ref())
            .map(|(index, entry)| (index, entry.clone()))
            .or_else(|| self.active(active).filter(|(_, entry)| entry.name == name))
            .or_else(|| named().next().map(|(index, entry)| (index, entry.clone())))
    }

    /// Saves the user formula of `state` under `name`, in place of the entry with that name.
    pub(super) fn save(&self, name: &str, state: &SessionState) -> Result<(), String> {
        let Some(entry) = SavedFormula::from_state(name, state) else {
            return Ok(());
        };
        let place = self.named(name, &state.formula);
        self.set_chosen(&entry);
        self.update(|list| match place {
            Some((index, _)) if index < list.len() => list[index] = entry,
            _ => list.push(entry),
        })
    }

    /// Gives `entry` at `index` another name, if it is still there.
    pub(super) fn rename(
        &self,
        index: usize,
        entry: &SavedFormula,
        name: String,
    ) -> Result<(), String> {
        let mut renamed = entry.clone();
        renamed.name = name;
        if self.chosen().as_ref() == Some(entry) {
            self.set_chosen(&renamed);
        }
        self.update(|list| {
            if list.get(index) == Some(entry) {
                list[index] = renamed;
            }
        })
    }

    /// Removes `entry` at `index`, if it is still there.
    pub(super) fn remove(&self, index: usize, entry: &SavedFormula) -> Result<(), String> {
        if let Ok(mut recent) = self.recent.lock() {
            recent.deleted = Some(entry.clone());
        }
        self.update(|list| {
            if list.get(index) == Some(entry) {
                list.remove(index);
            }
        })
    }

    /// The name `formula` had, if it was deleted last.
    pub(super) fn deleted_name(&self, formula: &Formula) -> Option<String> {
        let user = formula.as_user()?;
        let recent = self.recent.lock().ok()?;
        let deleted = recent.deleted.as_ref()?;
        deleted.shows(user).then(|| deleted.name.clone())
    }

    /// The name to show for `formula`: a built-in formula's name, a saved formula's name, or
    /// else the text of a user formula, shortened. Names of built-in formulas are not
    /// translated.
    pub fn formula_name(&self, formula: &Formula) -> String {
        match formula.as_user() {
            None => formula.meta().display_name.to_string(),
            Some(user) => self
                .name_of(formula)
                .unwrap_or_else(|| shorten(user.formula().trim(), SHORT_TEXT)),
        }
    }
}

/// `text` cut to at most `most` characters, with an ellipsis if it was longer.
pub fn shorten(text: &str, most: usize) -> String {
    if text.chars().count() <= most {
        return text.to_string();
    }
    let mut short: String = text.chars().take(most.saturating_sub(1)).collect();
    short.push('…');
    short
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_user_formula_is_named_by_its_entry_or_its_text() {
        let saved = SavedFormulas::default();
        let example = &SavedFormula::examples()[0];
        assert_eq!(
            saved.formula_name(&example.formula().unwrap()),
            "McMullen rings"
        );
        let unsaved = Formula::user("z^2+c+0.123456789*sin(z)*cos(z)", "0").unwrap();
        assert_eq!(saved.formula_name(&unsaved), "z^2+c+0.123456789*sin(z…");
        let mandel = Formula::from(xaos_core::fractal::FormulaId::Mandel);
        assert_eq!(saved.formula_name(&mandel), "Mandelbrot");
        saved
            .update(|list| list[0].name = "Renamed".into())
            .unwrap();
        assert_eq!(
            saved.name_of(&example.formula().unwrap()).as_deref(),
            Some("Renamed")
        );
        assert_eq!(shorten("é", 1), "é");
        assert_eq!(shorten("éé", 1), "…");
    }
}
