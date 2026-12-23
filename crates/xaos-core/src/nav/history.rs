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

//! Bounded 256-entry `Arc`-backed Undo/Redo history stack with gesture coalescing
//! so continuous drags and hold-to-zoom gestures collapse cleanly into a single entry.

use std::sync::Arc;

use super::SessionState;

/// Maximum number of Undo/Redo snapshots retained.
pub const MAX_HISTORY_ENTRIES: usize = 256;

/// Single immutable entry inside [`HistoryStack`].
#[derive(Clone, Debug)]
pub struct HistoryEntry {
    pub label: String,
    pub state: Arc<SessionState>,
}

/// Bounded Undo/Redo stack supporting discrete snapshots and coalesced interactive gestures.
pub struct HistoryStack {
    entries: Vec<HistoryEntry>,
    cursor: usize,
    gesture_label: Option<String>,
    gesture_pushed: bool,
}

impl HistoryStack {
    pub fn new(initial: SessionState) -> Self {
        Self {
            entries: vec![HistoryEntry {
                label: "Initial".to_string(),
                state: Arc::new(initial),
            }],
            cursor: 0,
            gesture_label: None,
            gesture_pushed: false,
        }
    }

    #[inline]
    pub fn len(&self) -> usize {
        self.entries.len()
    }

    #[inline]
    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    #[inline]
    pub fn cursor(&self) -> usize {
        self.cursor
    }

    #[inline]
    pub fn entries(&self) -> &[HistoryEntry] {
        &self.entries
    }

    #[inline]
    pub fn current(&self) -> &HistoryEntry {
        &self.entries[self.cursor]
    }

    #[inline]
    pub fn can_undo(&self) -> bool {
        self.cursor > 0
    }

    #[inline]
    pub fn can_redo(&self) -> bool {
        self.cursor + 1 < self.entries.len()
    }

    #[inline]
    pub fn is_gesture_open(&self) -> bool {
        self.gesture_label.is_some()
    }

    /// Appends a discrete history entry unless identical to the current snapshot.
    /// Ends any open gesture first so subsequent `update_gesture` calls cannot overwrite it.
    pub fn push(&mut self, label: impl Into<String>, state: SessionState) {
        if self.gesture_label.is_some() {
            self.end_gesture();
        }
        self.push_raw(label, state);
    }

    fn push_raw(&mut self, label: impl Into<String>, state: SessionState) {
        if state.same_snapshot(&self.entries[self.cursor].state) {
            return;
        }
        self.entries.truncate(self.cursor + 1);
        self.entries.push(HistoryEntry {
            label: label.into(),
            state: Arc::new(state),
        });
        if self.entries.len() > MAX_HISTORY_ENTRIES {
            let overflow = self.entries.len() - MAX_HISTORY_ENTRIES;
            self.entries.drain(0..overflow);
        }
        self.cursor = self.entries.len() - 1;
    }

    /// Begins a coalesced continuous gesture (drag, wheel zoom, hold-to-zoom, spin).
    pub fn begin_gesture(&mut self, label: impl Into<String>) {
        self.gesture_label = Some(label.into());
        self.gesture_pushed = false;
    }

    /// Updates the active gesture snapshot in place so 100 intermediate steps become 1 undo entry.
    pub fn update_gesture(&mut self, state: SessionState) {
        let Some(ref label) = self.gesture_label else {
            self.push_raw("Edit", state);
            return;
        };
        if !self.gesture_pushed {
            if !state.same_snapshot(&self.entries[self.cursor].state) {
                let lbl = label.clone();
                self.push_raw(lbl, state);
                self.gesture_pushed = true;
            }
        } else {
            self.entries[self.cursor].state = Arc::new(state);
        }
    }

    /// Closes the current coalesced gesture.
    pub fn end_gesture(&mut self) {
        self.gesture_label = None;
        self.gesture_pushed = false;
    }

    /// Steps backward one entry, returning the restored snapshot if available.
    pub fn undo(&mut self) -> Option<Arc<SessionState>> {
        self.end_gesture();
        if self.cursor == 0 {
            return None;
        }
        self.cursor -= 1;
        Some(Arc::clone(&self.entries[self.cursor].state))
    }

    /// Steps forward one entry, returning the restored snapshot if available.
    pub fn redo(&mut self) -> Option<Arc<SessionState>> {
        self.end_gesture();
        if self.cursor + 1 >= self.entries.len() {
            return None;
        }
        self.cursor += 1;
        Some(Arc::clone(&self.entries[self.cursor].state))
    }

    /// Jumps directly to `index` (used by the visual History Filmstrip).
    pub fn jump_to(&mut self, index: usize) -> Option<Arc<SessionState>> {
        self.end_gesture();
        if index >= self.entries.len() {
            return None;
        }
        self.cursor = index;
        Some(Arc::clone(&self.entries[self.cursor].state))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::fractal::FormulaId;

    #[test]
    fn gesture_coalescing_collapses_100_steps_into_single_undo_entry() {
        let mut s = SessionState::default();
        let mut stack = HistoryStack::new(s.clone());
        assert_eq!(stack.len(), 1);
        assert!(!stack.can_undo());

        stack.begin_gesture("Zoom In");
        for _ in 0..100 {
            s.viewport.zoom_toward_offset(0.0, 0.0, 0.98);
            stack.update_gesture(s.clone());
        }
        stack.end_gesture();

        assert_eq!(stack.len(), 2);
        assert_eq!(stack.cursor(), 1);
        assert!(stack.can_undo());
        assert!(!stack.can_redo());

        let final_span = s.viewport.span_x;
        let undone = stack.undo().unwrap();
        assert!((undone.viewport.span_x - SessionState::default().viewport.span_x).abs() < 1e-12);
        assert!(stack.can_redo());

        let redone = stack.redo().unwrap();
        assert!((redone.viewport.span_x - final_span).abs() < 1e-12);
    }

    #[test]
    fn history_caps_at_256_entries_and_truncates_redo_tail() {
        let mut s = SessionState::default();
        let mut stack = HistoryStack::new(s.clone());

        for i in 1..=300 {
            s.viewport.span_x = 2.5 * (0.99_f64).powi(i);
            stack.push(format!("Step {i}"), s.clone());
        }
        assert_eq!(stack.len(), MAX_HISTORY_ENTRIES);
        assert_eq!(stack.cursor(), MAX_HISTORY_ENTRIES - 1);

        let _ = stack.undo();
        let _ = stack.undo();
        assert!(stack.can_redo());

        s.formula = FormulaId::Mandel3.into();
        stack.push("Switch Formula", s.clone());
        assert!(!stack.can_redo());
        assert_eq!(stack.current().state.formula, FormulaId::Mandel3);
    }
}
