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
    Align, Area, Color32, CornerRadius, Frame, Id, Key, Layout, Margin, Order, Pos2, Rect,
    RichText, ScrollArea, Stroke, TextEdit,
};

use crate::i18n::Localizer;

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

    /// Renders the console drawer. Returns `(submitted_code, clear_logs_clicked)`.
    pub fn show(
        &mut self,
        ctx: &egui::Context,
        logs: &[String],
        localizer: &Localizer,
    ) -> (Option<String>, bool) {
        if !self.open {
            return (None, false);
        }
        let mut submitted = None;
        let mut clear_logs = false;
        let mut close_clicked = false;

        egui::TopBottomPanel::bottom("js_console_drawer")
            .resizable(true)
            .default_height(180.0)
            .min_height(110.0)
            .max_height(420.0)
            .frame(
                Frame::side_top_panel(&ctx.style())
                    .fill(Color32::from_rgb(16, 18, 24))
                    .inner_margin(Margin::symmetric(10, 6)),
            )
            .show(ctx, |ui| {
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
                            .small_button("×")
                            .on_hover_text(localizer.text_or("console-close", "Close JS Console"))
                            .clicked()
                        {
                            close_clicked = true;
                        }
                        if ui
                            .small_button(localizer.text_or("console-clear", "Clear"))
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
                        .button(localizer.text_or("console-run", "Run"))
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

        if close_clicked {
            self.open = false;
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
    let bar_pos = Pos2::new(canvas_rect.center().x - 240.0, canvas_rect.min.y + 14.0);

    let frame = Frame::NONE
        .fill(Color32::from_rgba_unmultiplied(16, 18, 24, 224))
        .stroke(Stroke::new(
            1.0_f32,
            Color32::from_rgba_unmultiplied(255, 255, 255, 42),
        ))
        .corner_radius(CornerRadius::same(12))
        .inner_margin(Margin::symmetric(10, 5));

    Area::new(Id::new("script_playback_bar"))
        .order(Order::Foreground)
        .fixed_pos(bar_pos)
        .constrain_to(canvas_rect.shrink(6.0))
        .show(ctx, |ui| {
            frame.show(ui, |ui| {
                ui.horizontal(|ui| {
                    ui.spacing_mut().item_spacing.x = 5.0;
                    let play_label = if paused { "▶" } else { "⏸" };
                    let play_tip = if paused {
                        localizer.text_or("playback-resume", "Resume")
                    } else {
                        localizer.text_or("playback-pause", "Pause")
                    };
                    if ui.small_button(play_label).on_hover_text(play_tip).clicked() {
                        action = Some(PlaybackAction::TogglePause);
                    }
                    if ui
                        .small_button("↺")
                        .on_hover_text(localizer.text_or("playback-restart", "Restart"))
                        .clicked()
                    {
                        action = Some(PlaybackAction::Restart);
                    }
                    ui.label(
                        RichText::new(title)
                            .small()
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
                        RichText::new(time_label)
                            .monospace()
                            .small()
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
                        if ui.selectable_label(active, RichText::new(lbl).small()).clicked() {
                            action = Some(PlaybackAction::SetSpeed(spd));
                        }
                    }

                    if ui
                        .small_button("×")
                        .on_hover_text(localizer.text_or("playback-stop", "Stop Script"))
                        .clicked()
                    {
                        action = Some(PlaybackAction::Stop);
                    }
                });
            });
        });

    action
}
