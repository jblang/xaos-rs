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

//! Text fields for the active user formula, with located error messages.

use std::ops::Range;

use egui::text::{ByteIndex, LayoutJob, LayoutSection};
use egui::{Color32, FontSelection, Key, RichText, Stroke, TextEdit, TextFormat, Ui};
use xaos_core::formula_compiler::{
    FormulaError, FormulaErrorKind, FormulaField, UserFormula, DEEP_ZOOM_FUNCTIONS, MAX_SOURCE_LEN,
};
use xaos_core::fractal::Formula;
use xaos_core::nav::SessionController;

use crate::gui::theme::note;
use xaos_headless::i18n::Localizer;

const ERROR_COLOR: Color32 = Color32::from_rgb(255, 130, 120);

/// Drafts of a user formula. They reach the session only when applied, so a draft with an
/// error leaves the last valid image on screen.
#[derive(Default)]
pub struct FormulaEditor {
    formula: String,
    initial: String,
    /// The formula the drafts were last filled from or applied as.
    synced: Option<Formula>,
    error: Option<FormulaError>,
}

const NO_DEEP_ZOOM: &str = "This formula turns blocky past 1e13×. Only formulas made of +, −, ×, ÷, { $functions }, abs of real numbers and whole powers zoom deeper.";

impl FormulaEditor {
    /// Shows the editor. Call it only while a user formula is active.
    pub fn show(&mut self, ui: &mut Ui, loc: &Localizer, session: &mut SessionController) {
        self.sync(&session.state().formula);

        let mut apply = false;
        for (field, label, help_key, help) in [
            (
                FormulaField::Formula,
                "z =",
                "formula-user-help",
                "Variables: z, c, p (previous z) and n (iteration). Press Enter to apply.",
            ),
            (
                FormulaField::Initial,
                "z₀ =",
                "formula-user-initial-help",
                "Start of each orbit. If empty, z starts at c plus the offset. Not used in Julia mode.",
            ),
        ] {
            let underline = self
                .error
                .as_ref()
                .filter(|e| e.field == field)
                .map(|e| e.span.clone());
            let draft = match field {
                FormulaField::Formula => &mut self.formula,
                FormulaField::Initial => &mut self.initial,
            };
            ui.horizontal(|ui| {
                ui.label(RichText::new(label).monospace());
                let mut layouter = |ui: &Ui, text: &dyn egui::TextBuffer, _wrap_width: f32| {
                    let font = FontSelection::from(egui::TextStyle::Monospace).resolve(ui.style());
                    let color = ui.visuals().widgets.inactive.text_color();
                    let job = underlined(text.as_str(), underline.clone(), TextFormat::simple(font, color));
                    ui.fonts_mut(|f| f.layout_job(job))
                };
                let response = ui
                    .add(
                        TextEdit::singleline(draft)
                            .id_salt(("user_formula", label))
                            .font(egui::TextStyle::Monospace)
                            .desired_width(f32::INFINITY)
                            .char_limit(MAX_SOURCE_LEN)
                            .layouter(&mut layouter),
                    )
                    .on_hover_text(loc.text_or(help_key, help));
                if response.changed() {
                    self.error = None;
                }
                apply |= response.lost_focus() && ui.input(|i| i.key_pressed(Key::Enter));
            });
        }
        let active = session.state().formula.as_user();
        let applied = active.is_some_and(|user| self.matches(user));
        ui.horizontal(|ui| {
            apply |= ui
                .small_button(loc.text_or("formula-user-apply", "Apply"))
                .clicked();
            if !applied {
                note(ui, loc.text_or("formula-user-not-applied", "Not applied"));
            }
        });
        if apply {
            self.apply(session);
        }
        if let Some(error) = &self.error {
            ui.colored_label(ERROR_COLOR, RichText::new(error_text(loc, &error.kind)).small());
        }
        let active = session.state().formula.as_user();
        if active.is_some_and(|user| !user.supports_deep_zoom()) {
            let functions = DEEP_ZOOM_FUNCTIONS.join(", ");
            let hint = loc.text_args(
                "formula-user-no-deep-zoom",
                NO_DEEP_ZOOM,
                &[("functions", &functions)],
            );
            note(ui, hint);
        }
    }

    /// Fills the drafts when the session's formula changed elsewhere, as after an undo.
    fn sync(&mut self, active: &Formula) {
        if self.synced.as_ref() == Some(active) {
            return;
        }
        if let Some(user) = active.as_user() {
            self.formula = user.formula().to_string();
            self.initial = user.initial().to_string();
            self.synced = Some(active.clone());
            self.error = None;
        }
    }

    /// True if the drafts show `user`, apart from spaces at either end.
    fn matches(&self, user: &UserFormula) -> bool {
        self.formula.trim() == user.formula().trim() && self.initial.trim() == user.initial().trim()
    }

    /// Applies what was typed. Returns `false` if it has an error.
    pub(super) fn apply_drafts(&mut self, session: &mut SessionController) -> bool {
        self.sync(&session.state().formula);
        self.apply(session);
        self.error.is_none()
    }

    fn apply(&mut self, session: &mut SessionController) {
        // Applying the same text with other spaces would only add an undo step.
        if session
            .state()
            .formula
            .as_user()
            .is_some_and(|user| self.matches(user))
        {
            self.error = None;
            return;
        }
        match Formula::user(self.formula.trim(), self.initial.trim()) {
            Ok(formula) => {
                session.edit_user_formula(formula);
                self.error = None;
                self.synced = None;
                self.sync(&session.state().formula);
            }
            Err(error) => {
                // The error refers to the trimmed text.
                self.formula = self.formula.trim().to_string();
                self.initial = self.initial.trim().to_string();
                self.error = Some(error);
            }
        }
    }
}

/// Lays out one line of text with the byte range `error` underlined.
fn underlined(text: &str, error: Option<Range<usize>>, format: TextFormat) -> LayoutJob {
    let mut job = LayoutJob {
        text: text.to_string(),
        break_on_newline: false,
        ..LayoutJob::default()
    };
    let mut push = |range: Range<usize>, format: TextFormat| {
        if !range.is_empty() {
            let bytes = ByteIndex(range.start)..ByteIndex(range.end);
            job.sections.push(LayoutSection::new(bytes, format));
        }
    };
    let Some(span) = error.map(|span| visible_span(text, span)) else {
        push(0..text.len(), format);
        return job;
    };
    let marked = TextFormat {
        underline: Stroke::new(2.0_f32, ERROR_COLOR),
        ..format.clone()
    };
    push(0..span.start, format.clone());
    push(span.clone(), marked);
    push(span.end..text.len(), format);
    job
}

/// Fits `span` to whole characters. An empty span, such as the end of an incomplete
/// formula, becomes the character before it.
fn visible_span(text: &str, span: Range<usize>) -> Range<usize> {
    let mut end = span.end.min(text.len());
    while !text.is_char_boundary(end) {
        end += 1;
    }
    let mut start = span.start.min(end);
    if start == end {
        start = start.saturating_sub(1);
    }
    while !text.is_char_boundary(start) {
        start -= 1;
    }
    start..end
}

pub(super) fn error_text(loc: &Localizer, kind: &FormulaErrorKind) -> String {
    use FormulaErrorKind as Kind;
    let suggest = |message: String, name: Option<&str>| match name {
        Some(name) => {
            let hint = loc.text_args(
                "formula-error-suggestion",
                "Did you mean { $name }?",
                &[("name", name)],
            );
            format!("{message} {hint}")
        }
        None => message,
    };
    match kind {
        Kind::Empty => loc.text_or("formula-error-empty", "The formula is empty."),
        Kind::TooLong => loc.text_or("formula-error-too-long", "The formula is too long."),
        Kind::TooDeep => loc.text_or(
            "formula-error-too-deep",
            "The formula has too many nested parentheses.",
        ),
        Kind::TooComplex => loc.text_or("formula-error-too-complex", "The formula is too complex."),
        Kind::UnexpectedEnd => loc.text_or("formula-error-end", "The formula is incomplete."),
        Kind::UnexpectedCharacter(c) => loc.text_args(
            "formula-error-token",
            "Unexpected '{ $token }'.",
            &[("token", &c.to_string())],
        ),
        Kind::UnexpectedToken(token) => loc.text_args(
            "formula-error-token",
            "Unexpected '{ $token }'.",
            &[("token", token)],
        ),
        Kind::AdjacentNumbers => loc.text_or(
            "formula-error-adjacent",
            "An operator is missing between two numbers.",
        ),
        Kind::DoubledOperator(c) => suggest(
            loc.text_args(
                "formula-error-operator",
                "Doubled operator '{ $token }'.",
                &[("token", &format!("{c}{c}"))],
            ),
            (*c == '*').then_some("^"),
        ),
        Kind::UnbalancedParentheses => {
            loc.text_or("formula-error-parentheses", "Unbalanced parentheses.")
        }
        Kind::InvalidPair => loc.text_or(
            "formula-error-pair",
            "A complex number needs two numbers, as in [3;2].",
        ),
        Kind::UnknownVariable { name, suggestion } => suggest(
            loc.text_args(
                "formula-error-variable",
                "Unknown variable '{ $name }'.",
                &[("name", name)],
            ),
            *suggestion,
        ),
        Kind::UnknownFunction { name, suggestion } => {
            suggest(unknown_function(loc, name), *suggestion)
        }
        Kind::UnsupportedFunction(name) => loc.text_args(
            "formula-error-unsupported",
            "Function '{ $name }' is not supported.",
            &[("name", name)],
        ),
        Kind::MissingArguments(name) => loc.text_args(
            "formula-error-arguments",
            "'{ $name }' needs arguments in parentheses.",
            &[("name", name)],
        ),
        Kind::WrongArgumentCount {
            name,
            expected,
            found,
        } => loc.text_args(
            "formula-error-count",
            "Wrong number of arguments for '{ $name }': { $found } instead of { $expected }.",
            &[
                ("name", name),
                ("found", &found.to_string()),
                ("expected", &expected.to_string()),
            ],
        ),
    }
}

fn unknown_function(loc: &Localizer, name: &str) -> String {
    loc.text_args(
        "formula-error-function",
        "Unknown function '{ $name }'.",
        &[("name", name)],
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use egui::{Event, Modifiers, RawInput};

    fn frame(
        ctx: &egui::Context,
        editor: &mut FormulaEditor,
        session: &mut SessionController,
        events: Vec<Event>,
    ) {
        let loc = Localizer::for_locale("en-US");
        let input = RawInput {
            events,
            ..RawInput::default()
        };
        crate::gui::test_frame(ctx, input, |ui| {
            egui::CentralPanel::default().show(ui, |ui| editor.show(ui, &loc, session));
        });
    }

    fn key(key: Key) -> Event {
        Event::Key {
            key,
            physical_key: None,
            pressed: true,
            repeat: false,
            modifiers: Modifiers::NONE,
        }
    }

    #[test]
    fn enter_applies_a_draft_and_an_error_keeps_the_active_formula() {
        let mut session = SessionController::new();
        session.set_formula(Formula::user("z^2+c", "0").unwrap());
        let mut editor = FormulaEditor::default();
        let ctx = egui::Context::default();
        frame(&ctx, &mut editor, &mut session, vec![]);
        assert_eq!(editor.formula, "z^2+c");

        frame(&ctx, &mut editor, &mut session, vec![key(Key::Tab)]);
        frame(
            &ctx,
            &mut editor,
            &mut session,
            vec![Event::Text("+1".into())],
        );
        assert!(ctx.egui_wants_keyboard_input());
        assert_eq!(
            session.state().formula,
            Formula::user("z^2+c", "0").unwrap()
        );
        frame(&ctx, &mut editor, &mut session, vec![key(Key::Enter)]);
        assert_eq!(
            session.state().formula,
            Formula::user("z^2+c+1", "0").unwrap()
        );

        editor.formula = "z^2+foo".to_string();
        editor.apply(&mut session);
        assert_eq!(
            session.state().formula,
            Formula::user("z^2+c+1", "0").unwrap()
        );
        assert_eq!(editor.error.as_ref().unwrap().span, 4..7);
        frame(&ctx, &mut editor, &mut session, vec![]);
        assert_eq!(editor.formula, "z^2+foo");

        assert!(session.undo());
        frame(&ctx, &mut editor, &mut session, vec![]);
        assert_eq!(editor.formula, "z^2+c");
        assert!(editor.error.is_none());
    }

    #[test]
    fn underlines_cover_whole_characters() {
        assert_eq!(visible_span("z+é", 2..3), 2..4);
        assert_eq!(visible_span("z+", 2..2), 1..2);
        assert_eq!(visible_span("é", 2..2), 0..2);
        assert_eq!(visible_span("", 0..0), 0..0);
        assert_eq!(visible_span("z", 0..9), 0..1);
        for span in [None, Some(0..1), Some(1..3), Some(3..3)] {
            let job = underlined("z+c", span, TextFormat::default());
            let covered: usize = job.sections.iter().map(|s| s.byte_range.end.0 - s.byte_range.start.0).sum();
            assert_eq!(covered, 3);
        }
    }

    /// One text for each kind of error.
    fn mistakes() -> Vec<String> {
        let texts = [
            "", "(z", "z z z^", "3 4", "z**2", "z^^2", "{1}", "foo+z", "foo(z)", "sine(z)", "sin",
            "sin(z,z)", "z $ c", "z*/c", "floor(z)", "z+(",
        ];
        let mut texts: Vec<String> = texts.map(String::from).to_vec();
        texts.push("z+".repeat(MAX_SOURCE_LEN));
        texts.push(format!("{}z{}", "(".repeat(70), ")".repeat(70)));
        texts.push(format!("z{}", "+z".repeat(300)));
        texts
    }

    #[test]
    fn every_error_has_a_message_in_every_locale() {
        let mistakes = mistakes();
        for info in xaos_headless::i18n::SUPPORTED_LOCALES {
            let loc = Localizer::for_locale(info.code);
            for text in &mistakes {
                let error = Formula::user(text, "0").unwrap_err();
                let message = error_text(&loc, &error.kind);
                // `$` is the unexpected character in one of the texts.
                assert!(
                    !message.is_empty() && (!message.contains(['{', '$']) || text.contains('$')),
                    "{}: {text:?} gives {message:?}",
                    info.code
                );
            }
        }
    }

    #[test]
    fn the_english_messages_match_the_core() {
        use std::mem::discriminant;
        let loc = Localizer::for_locale("en-US");
        let mut kinds = Vec::new();
        for text in mistakes() {
            let kind = Formula::user(&text, "0").unwrap_err().kind;
            kinds.push(discriminant(&kind));
            // The core and the editor word a suggestion differently.
            let suggests = matches!(
                &kind,
                FormulaErrorKind::DoubledOperator('*')
                    | FormulaErrorKind::UnknownVariable {
                        suggestion: Some(_),
                        ..
                    }
                    | FormulaErrorKind::UnknownFunction {
                        suggestion: Some(_),
                        ..
                    }
            );
            if suggests {
                continue;
            }
            let core = kind.to_string();
            let mut first = core.chars();
            let sentence: String = first.next().unwrap().to_uppercase().chain(first).collect();
            assert_eq!(error_text(&loc, &kind), format!("{sentence}."), "{text:?}");
        }
        // Every kind of error in `FormulaErrorKind` is among the texts.
        kinds.sort_by_key(|kind| format!("{kind:?}"));
        kinds.dedup();
        assert_eq!(kinds.len(), 16);
    }

    #[test]
    fn applying_the_same_text_with_other_spaces_changes_nothing() {
        let mut session = SessionController::new();
        session.set_formula(Formula::user(" z^2+c", "0").unwrap());
        let mut editor = FormulaEditor::default();
        let ctx = egui::Context::default();
        frame(&ctx, &mut editor, &mut session, vec![]);
        let before = session.snapshot();
        editor.apply(&mut session);
        assert!(session.state().same_snapshot(&before));
        assert!(editor.matches(session.state().formula.as_user().unwrap()));
        editor.formula = "z^3+c".into();
        assert!(!editor.matches(session.state().formula.as_user().unwrap()));
    }
}
