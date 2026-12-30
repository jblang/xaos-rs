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
//! Shows where a menu item leads: scrolls to that part of the Inspector and highlights it briefly.

use egui::{Align, Context, Id, Response, Stroke, StrokeKind, Ui};

use crate::gui::registry::{InspectorPart, InspectorTab};

/// How long the highlight takes to fade, in seconds.
const HIGHLIGHT_SECS: f64 = 1.2;
/// A request that nothing has answered for this long is dropped, because its part isn't shown.
const EXPIRES_SECS: f64 = 1.0;

/// What to show.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Target {
    /// The start of a tab. The tab itself is highlighted.
    Tab(InspectorTab),
    Part(InspectorPart),
}

#[derive(Clone, Copy, Debug)]
struct Request {
    target: Target,
    at: f64,
    found: bool,
}

fn request_id() -> Id {
    Id::unique("inspector_anchor_request")
}

fn current(ctx: &Context) -> Option<Request> {
    ctx.data(|data| data.get_temp(request_id()))
}

/// Asks for `target` to be shown in the next frame that draws it.
pub fn request(ctx: &Context, target: Target) {
    let at = ctx.input(|input| input.time);
    let request = Request {
        target,
        at,
        found: false,
    };
    ctx.data_mut(|data| data.insert_temp(request_id(), request));
    ctx.request_repaint();
}

/// Whether the start of `tab` was asked for and has not been shown yet.
pub fn wants_start_of(ctx: &Context, tab: InspectorTab) -> bool {
    current(ctx).is_some_and(|request| request.target == Target::Tab(tab) && !request.found)
}

/// Marks `response` as the place of `target`, and scrolls there or highlights it if asked to.
pub fn mark(ui: &Ui, target: Target, response: &Response) {
    let ctx = ui.ctx();
    let Some(mut request) = current(ctx).filter(|request| request.target == target) else {
        return;
    };
    let now = ctx.input(|input| input.time);
    let forget = || ctx.data_mut(|data| data.remove::<Request>(request_id()));
    if !request.found {
        if now - request.at > EXPIRES_SECS {
            forget();
            return;
        }
        request.found = true;
        request.at = now;
        ctx.data_mut(|data| data.insert_temp(request_id(), request));
        if matches!(target, Target::Part(_)) {
            response.scroll_to_me(Some(Align::TOP));
        }
    }
    let left = 1.0 - (now - request.at) / HIGHLIGHT_SECS;
    if left <= 0.0 {
        forget();
        return;
    }
    let color = ui.visuals().selection.bg_fill.gamma_multiply(left as f32);
    let rect = response.rect.expand(3.0);
    ui.painter()
        .rect_stroke(rect, 4, Stroke::new(2.0, color), StrokeKind::Outside);
    ctx.request_repaint();
}

/// Marks a part of the Inspector. See [`mark`].
pub fn mark_part(ui: &Ui, part: InspectorPart, response: &Response) {
    mark(ui, Target::Part(part), response);
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::gui::inspector::register_default_sections;
    use crate::gui::registry::{InspectorRegistry, InspectorUiContext};
    use crate::gui::test_frame;
    use xaos_core::fractal::Formula;
    use xaos_core::nav::SessionController;
    use xaos_headless::i18n::Localizer;

    fn input(time: f64) -> egui::RawInput {
        egui::RawInput {
            screen_rect: Some(egui::Rect::from_min_size(
                egui::Pos2::ZERO,
                egui::vec2(300.0, 400.0),
            )),
            time: Some(time),
            ..Default::default()
        }
    }

    #[test]
    fn every_part_is_found_in_its_tab() {
        let localizer = Localizer::for_locale("en-US");
        for part in InspectorPart::ALL {
            let ctx = Context::default();
            let mut sections = InspectorRegistry::new();
            register_default_sections(&mut sections).unwrap();
            let mut session = SessionController::new();
            // Its editor is only shown for a user formula.
            session.set_formula(Formula::default_user());
            let mut frame = |time| {
                test_frame(&ctx, input(time), |ui| {
                    egui::ScrollArea::vertical().show(ui, |ui| {
                        let mut ui_ctx = InspectorUiContext::with_egui(part.tab(), &localizer, ui);
                        sections.show_tab(part.tab(), &mut ui_ctx, &mut session);
                    });
                });
            };
            frame(0.0);
            request(&ctx, Target::Part(part));
            frame(0.1);
            assert!(current(&ctx).is_some_and(|r| r.found), "{part:?}");
            frame(0.1 + HIGHLIGHT_SECS + 0.1);
            assert!(current(&ctx).is_none(), "{part:?} stays highlighted");
        }
    }

    #[test]
    fn a_request_for_something_that_is_not_shown_expires() {
        let ctx = Context::default();
        test_frame(&ctx, input(0.0), |_| {});
        request(&ctx, Target::Part(InspectorPart::Plane));
        test_frame(&ctx, input(5.0), |ui| {
            let label = ui.label("Plane");
            mark_part(ui, InspectorPart::Plane, &label);
        });
        assert!(current(&ctx).is_none());
    }
}
