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

//! Collapsible bottom JavaScript Console / REPL drawer and floating script
//! playback bar (Play/Pause, Restart, Speed, Scrub, Stop).

use egui::{
    Align, Align2, Area, Color32, CornerRadius, Frame, Id, Key, Layout, Margin, Order, Pos2, Rect,
    RichText, ScrollArea, Sense, Stroke, TextEdit,
};

use crate::gui::icons::{self, IconButton};
use crate::gui::theme::surface_fill;

use xaos_headless::i18n::Localizer;

/// Action emitted by [`show_playback_bar`].
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum PlaybackAction {
    TogglePause,
    Restart,
    SetSpeed(f64),
    Seek(f64),
    Stop,
}

/// Collapsible interactive JS Console / REPL drawer anchored to the bottom of the window.
#[derive(Default)]
pub struct JsConsoleDrawer {
    pub open: bool,
    input: String,
    history: Vec<String>,
    history_pos: Option<usize>,
    focus_input: bool,
    /// Where it was in the last frame.
    rect: Option<Rect>,
}

impl JsConsoleDrawer {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn toggle(&mut self) {
        self.open = !self.open;
        if self.open {
            self.focus_input = true;
        }
    }

    /// The part of the window that it covers.
    pub fn rect(&self) -> Option<Rect> {
        self.rect.filter(|_| self.open)
    }

    /// Renders the console drawer at the bottom of `area`, over what is there already. Returns
    /// `(submitted_code, clear_logs_clicked)`.
    pub fn show(
        &mut self,
        ui: &mut egui::Ui,
        area: Rect,
        logs: &[String],
        localizer: &Localizer,
    ) -> (Option<String>, bool) {
        if !self.open {
            self.rect = None;
            return (None, false);
        }
        let ui = &mut ui.new_child(egui::UiBuilder::new().max_rect(area));
        if let Some(rect) = self.rect {
            // Keeps clicks and the wheel between the controls away from the canvas.
            let id = Id::unique("js_console_background");
            ui.interact(rect, id, Sense::click_and_drag());
        }
        let mut submitted = None;
        let mut clear_logs = false;
        let mut close_clicked = false;

        let fill = surface_fill(ui.ctx(), Color32::from_rgb(16, 18, 24));
        let shown = egui::Panel::bottom("js_console_drawer")
            .resizable(true)
            .default_size(180.0)
            .min_size(110.0)
            .max_size(420.0)
            .frame(
                Frame::side_top_panel(ui.style())
                    .fill(fill)
                    .inner_margin(Margin::symmetric(10, 6)),
            )
            .show(ui, |ui| {
                ui.horizontal(|ui| {
                    ui.strong(
                        RichText::new(localizer.text_or("console-title", "JS Console"))
                            .color(Color32::from_rgb(225, 232, 245)),
                    );
                    ui.colored_label(
                        ui.visuals().weak_text_color(),
                        RichText::new("xaos · overlay · ease · sleep · t").monospace().small(),
                    );
                    ui.with_layout(Layout::right_to_left(Align::Center), |ui| {
                        if ui
                            .add(IconButton::only(
                                icons::CLOSE,
                                localizer.text_or("console-close", "Close JS Console"),
                            ))
                            .clicked()
                        {
                            close_clicked = true;
                        }
                        if ui
                            .add(
                                IconButton::new(icons::DELETE, localizer.text_or("console-clear", "Clear"))
                                    .small(),
                            )
                            .clicked()
                        {
                            clear_logs = true;
                        }
                    });
                });
                ui.separator();

                let scroll_h = (ui.available_height() - 32.0).max(40.0);
                ScrollArea::vertical()
                    .id_salt("js_console_logs")
                    .max_height(scroll_h)
                    .stick_to_bottom(true)
                    .show(ui, |ui| {
                        if logs.is_empty() {
                            ui.colored_label(
                                ui.visuals().weak_text_color(),
                                RichText::new(localizer.text_or(
                                    "console-empty-hint",
                                    "Try: xaos.selectFormula(\"burningship\")  or  xaos.getScene().view",
                                ))
                                .monospace()
                                .small(),
                            );
                        }
                        for line in logs {
                            let color = if line.starts_with("Error:")
                                || line.starts_with("ERR:")
                                || line.starts_with("Script error:")
                            {
                                Color32::from_rgb(255, 130, 130)
                            } else if line.starts_with('>') {
                                Color32::from_rgb(135, 200, 255)
                            } else if line.starts_with("<-") {
                                Color32::from_rgb(150, 225, 170)
                            } else {
                                Color32::from_rgb(224, 228, 238)
                            };
                            ui.label(RichText::new(line).monospace().small().color(color));
                        }
                    });

                ui.add_space(4.0);
                ui.horizontal(|ui| {
                    ui.label(RichText::new(">").monospace().color(Color32::from_rgb(135, 200, 255)));
                    let input_w = (ui.available_width() - 56.0).max(120.0);
                    let resp = ui.add(
                        TextEdit::singleline(&mut self.input)
                            .font(egui::TextStyle::Monospace)
                            .desired_width(input_w)
                            .hint_text(localizer.text_or(
                                "console-input-hint",
                                "Enter JavaScript... (Enter to run, ↑/↓ history)",
                            )),
                    );
                    if self.focus_input {
                        resp.request_focus();
                        self.focus_input = false;
                    }
                    if resp.has_focus() {
                        if ui.input(|i| i.key_pressed(Key::ArrowUp)) && !self.history.is_empty() {
                            let next = match self.history_pos {
                                Some(pos) => pos.saturating_sub(1),
                                None => self.history.len() - 1,
                            };
                            self.history_pos = Some(next);
                            self.input = self.history[next].clone();
                        } else if ui.input(|i| i.key_pressed(Key::ArrowDown)) {
                            if let Some(pos) = self.history_pos {
                                if pos + 1 < self.history.len() {
                                    self.history_pos = Some(pos + 1);
                                    self.input = self.history[pos + 1].clone();
                                } else {
                                    self.history_pos = None;
                                    self.input.clear();
                                }
                            }
                        }
                    }

                    let enter = resp.lost_focus() && ui.input(|i| i.key_pressed(Key::Enter));
                    let run_clicked = ui
                        .add(IconButton::new(icons::PLAY, localizer.text_or("console-run", "Run")))
                        .clicked();
                    if (enter || run_clicked) && !self.input.trim().is_empty() {
                        let cmd = self.input.trim().to_string();
                        self.history.push(cmd.clone());
                        self.history_pos = None;
                        self.input.clear();
                        submitted = Some(cmd);
                        resp.request_focus();
                    }
                });
            });

        let rect = Some(shown.response.rect);
        if self.rect != rect {
            // What stays clear of the console has to move.
            self.rect = rect;
            ui.ctx().request_repaint();
        }
        if close_clicked {
            self.open = false;
            ui.ctx().request_repaint();
        }
        (submitted, clear_logs)
    }
}

fn format_mm_ss(secs: f64) -> String {
    let total = secs.max(0.0).floor() as u64;
    let h = total / 3600;
    let m = (total % 3600) / 60;
    let s = total % 60;
    if h > 0 {
        format!("{h}:{m:02}:{s:02}")
    } else {
        format!("{m}:{s:02}")
    }
}

/// Floating compact playback bar displayed while a `.js` tutorial or script runs.
#[allow(clippy::too_many_arguments)]
pub fn show_playback_bar(
    ctx: &egui::Context,
    canvas_rect: Rect,
    title: &str,
    elapsed_secs: f64,
    total_duration_secs: Option<f64>,
    paused: bool,
    speed: f64,
    localizer: &Localizer,
) -> Option<PlaybackAction> {
    let mut action = None;
    // As large as the text of the HUD.
    let text = |text: String| RichText::new(text).size(13.0);
    let bar_pos = Pos2::new(canvas_rect.center().x, canvas_rect.min.y + 14.0);

    let frame = Frame::NONE
        .fill(surface_fill(ctx, Color32::from_rgb(16, 18, 24)))
        .stroke(Stroke::new(
            1.0_f32,
            Color32::from_rgba_unmultiplied(255, 255, 255, 42),
        ))
        .corner_radius(CornerRadius::same(12))
        .inner_margin(Margin::symmetric(10, 5));

    Area::new(Id::unique("script_playback_bar"))
        .order(Order::Foreground)
        .pivot(Align2::CENTER_TOP)
        .fixed_pos(bar_pos)
        .constrain_to(canvas_rect.shrink(6.0))
        .show(ctx, |ui| {
            frame.show(ui, |ui| {
                ui.horizontal(|ui| {
                    ui.spacing_mut().item_spacing.x = 5.0;
                    let play_icon = if paused { icons::PLAY } else { icons::PAUSE };
                    let play_tip = if paused {
                        localizer.text_or("playback-resume", "Resume")
                    } else {
                        localizer.text_or("playback-pause", "Pause")
                    };
                    if ui.add(IconButton::only(play_icon, play_tip)).clicked() {
                        action = Some(PlaybackAction::TogglePause);
                    }
                    if ui
                        .add(IconButton::only(
                            icons::RESTART,
                            localizer.text_or("playback-restart", "Restart"),
                        ))
                        .clicked()
                    {
                        action = Some(PlaybackAction::Restart);
                    }
                    ui.label(
                        text(title.to_string())
                            .strong()
                            .color(Color32::from_rgb(235, 240, 248)),
                    );
                    ui.separator();

                    let mut scrub = elapsed_secs.max(0.0);
                    let max_t = match total_duration_secs {
                        Some(total) if total.is_finite() && total > 0.0 => total.max(scrub),
                        _ => (scrub + 10.0).max(30.0),
                    };
                    if ui
                        .add(
                            egui::Slider::new(&mut scrub, 0.0_f64..=max_t)
                                .show_value(false)
                                .trailing_fill(true),
                        )
                        .drag_stopped()
                    {
                        action = Some(PlaybackAction::Seek(scrub));
                    }
                    let time_label = match total_duration_secs {
                        Some(total) if total.is_finite() && total > 0.0 => {
                            format!("{} / {}", format_mm_ss(elapsed_secs), format_mm_ss(total))
                        }
                        _ => format_mm_ss(elapsed_secs),
                    };
                    ui.label(
                        text(time_label)
                            .monospace()
                            .color(Color32::from_rgb(210, 218, 232)),
                    );
                    ui.separator();

                    for spd in [0.5_f64, 1.0_f64, 2.0_f64, 4.0_f64] {
                        let active = (speed - spd).abs() < 0.05;
                        let lbl = if spd == 0.5 {
                            "0.5×"
                        } else if spd == 1.0 {
                            "1×"
                        } else if spd == 2.0 {
                            "2×"
                        } else {
                            "4×"
                        };
                        if ui.selectable_label(active, text(lbl.to_string())).clicked() {
                            action = Some(PlaybackAction::SetSpeed(spd));
                        }
                    }

                    if ui
                        .add(IconButton::only(
                            icons::STOP,
                            localizer.text_or("playback-stop", "Stop Script"),
                        ))
                        .clicked()
                    {
                        action = Some(PlaybackAction::Stop);
                    }
                });
            });
        });

    action
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::gui::theme::{set_transparency, StudioTheme};

    /// Draws one frame in a window of 1280 × 800 pixels, and returns the opacity of the fills.
    fn frame(ctx: &egui::Context, contents: impl FnMut(&mut egui::Ui)) -> Vec<u8> {
        let size = egui::vec2(1280.0, 800.0) / ctx.zoom_factor();
        let input = egui::RawInput {
            screen_rect: Some(Rect::from_min_size(Pos2::ZERO, size)),
            // New areas fade in.
            time: Some(ctx.input(|i| i.time) + 1.0),
            ..Default::default()
        };
        let mut output = ctx.run_ui(input, contents);
        // `egui` panics if texture changes are dropped without being handled.
        output.textures_delta.clear();
        let fills = output.shapes.iter().filter_map(|shape| match &shape.shape {
            egui::Shape::Rect(rect) if rect.rect.width() > 300.0 => Some(rect.fill.a()),
            _ => None,
        });
        fills.filter(|alpha| *alpha > 0).collect()
    }

    #[test]
    fn the_playback_bar_follows_the_scale_and_the_transparency() {
        let ctx = egui::Context::default();
        let localizer = Localizer::for_locale("en-US");
        let look = |scale, transparency| {
            ctx.set_zoom_factor(scale);
            set_transparency(&ctx, StudioTheme::Dark, transparency);
            let mut fills = Vec::new();
            for _ in 0..4 {
                fills = frame(&ctx, |ui| {
                    let ctx = ui.ctx().clone();
                    let rect = ui.max_rect();
                    show_playback_bar(&ctx, rect, "Intro", 3.0, Some(60.0), false, 1.0, &localizer);
                });
            }
            let bar = ctx.memory(|memory| memory.area_rect(Id::unique("script_playback_bar")));
            let pixels = bar.unwrap().size() * ctx.pixels_per_point();
            (pixels, fills)
        };
        let (normal, opaque) = look(1.0, 0);
        let (large, clear) = look(2.0, 80);
        assert!((large / normal - egui::vec2(2.0, 2.0)).length() < 0.05, "{normal} {large}");
        assert_eq!(opaque, [255]);
        assert_eq!(clear, [51]);
    }

    #[test]
    fn the_console_lies_over_the_bottom_of_its_area() {
        let ctx = egui::Context::default();
        set_transparency(&ctx, StudioTheme::Dark, 80);
        let localizer = Localizer::for_locale("en-US");
        let mut console = JsConsoleDrawer::new();
        console.toggle();
        let mut area = Rect::NOTHING;
        let mut fills = Vec::new();
        for _ in 0..3 {
            fills = frame(&ctx, |ui| {
                area = ui.available_rect_before_wrap();
                console.show(ui, area, &[], &localizer);
                assert_eq!(ui.available_rect_before_wrap(), area, "it takes no space");
            });
        }
        let rect = console.rect().unwrap();
        assert!(rect.max.y >= area.max.y - 1.0 && rect.min.y > area.center().y, "{rect:?}");
        assert!(fills.contains(&51), "{fills:?}");
        console.toggle();
        assert_eq!(console.rect(), None);
    }
}
