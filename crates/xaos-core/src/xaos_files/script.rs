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

//! Writes the steps of an imported animation as JavaScript.

use std::collections::BTreeSet;
use std::fmt::Write as _;

use crate::scene::JsonValue;

/// Longer calls get one line for each setting.
const LONGEST_LINE: usize = 100;

#[derive(Clone, Debug, PartialEq)]
pub enum Duration {
    Seconds(f64),
    /// The time needed to read this text, in the language it is shown in.
    Reading {
        text: String,
        letters_per_second: Option<f64>,
    },
}

#[derive(Clone, Debug)]
pub struct Morph {
    pub target: MorphTarget,
    /// `None` moves at constant speed. Otherwise the seconds spent speeding up and slowing down.
    pub ramps: Option<(f64, f64)>,
}

#[derive(Clone, Debug)]
pub enum MorphTarget {
    View(JsonValue),
    Julia(JsonValue),
    Rotation(f64),
    Line { id: usize, ends: JsonValue },
}

#[derive(Clone, Debug)]
pub enum Step {
    SetScene(JsonValue),
    /// Continues a movement, so the previous picture is reused.
    SetViewSmoothly(JsonValue),
    AddLine {
        id: usize,
        line: JsonValue,
    },
    /// Moves a line at once.
    MoveLine {
        id: usize,
        ends: JsonValue,
    },
    RemoveLine(usize),
    SetCaption {
        text: Option<String>,
        options: JsonValue,
    },
    /// Shows a caption for as long as it takes to read.
    ShowCaption {
        text: String,
        options: JsonValue,
    },
    Sleep(Duration),
    Morph {
        morphs: Vec<Morph>,
        duration: Duration,
    },
    WaitComplete,
    /// Any other statement.
    Call(String),
}

fn text(value: &str) -> String {
    JsonValue::String(value.to_string()).to_script_string()
}

fn is_empty(value: &JsonValue) -> bool {
    value.as_object().is_some_and(<[_]>::is_empty)
}

/// A call whose only argument is an object. It is split by settings if it is too long.
fn call(name: &str, argument: &JsonValue) -> String {
    let line = format!("{name}({});", argument.to_script_string());
    let Some(entries) = argument
        .as_object()
        .filter(|entries| line.len() > LONGEST_LINE && entries.len() > 1)
    else {
        return line;
    };
    let mut out = format!("{name}({{\n");
    for (key, value) in entries {
        let _ = writeln!(out, "  {key}: {},", value.to_script_string());
    }
    out + "});"
}

fn caption(name: &str, value: Option<&str>, options: &JsonValue) -> String {
    let value = value.map_or("null".to_string(), text);
    if is_empty(options) {
        format!("{name}({value});")
    } else {
        format!("{name}({value}, {});", options.to_script_string())
    }
}

impl Duration {
    fn expression(&self) -> String {
        match self {
            Self::Seconds(seconds) => JsonValue::Number(*seconds).to_script_string(),
            Self::Reading {
                text: value,
                letters_per_second: None,
            } => format!("overlay.readingTime({})", text(value)),
            Self::Reading {
                text: value,
                letters_per_second: Some(rate),
            } => format!(
                "overlay.readingTime({}, {{ lettersPerSecond: {rate} }})",
                text(value)
            ),
        }
    }
}

impl Morph {
    fn expression(&self, duration: &str) -> String {
        let call = match &self.target {
            MorphTarget::View(view) => format!("xaos.morphView({}", view.to_script_string()),
            MorphTarget::Julia(seed) => format!("xaos.morphJulia({}", seed.to_script_string()),
            MorphTarget::Rotation(angle) => format!(
                "xaos.morphRotation({}",
                JsonValue::Number(*angle).to_script_string()
            ),
            MorphTarget::Line { id, ends } => {
                format!("line{id}.morphTo({}", ends.to_script_string())
            }
        };
        let easing = match self.ramps {
            None => "\"linear\"".to_string(),
            Some((rise, fall)) => {
                let ramps = [("rampIn", rise), ("rampOut", fall)]
                    .into_iter()
                    .filter(|(_, seconds)| *seconds > 0.0)
                    .map(|(name, seconds)| (name.to_string(), JsonValue::Number(seconds)))
                    .collect();
                JsonValue::Object(ramps).to_script_string()
            }
        };
        format!("{call}, {{ duration: {duration}, easing: {easing} }})")
    }
}

/// Only lines that move or disappear on their own need a name.
fn named_lines(steps: &[Step]) -> BTreeSet<usize> {
    let mut names = BTreeSet::new();
    for step in steps {
        match step {
            Step::RemoveLine(id) | Step::MoveLine { id, .. } => {
                names.insert(*id);
            }
            Step::Morph { morphs, .. } => {
                names.extend(morphs.iter().filter_map(|morph| match morph.target {
                    MorphTarget::Line { id, .. } => Some(id),
                    _ => None,
                }));
            }
            _ => {}
        }
    }
    names
}

pub fn write(name: &str, steps: &[Step]) -> String {
    // A line break in the name would end the comment.
    let name: String = name.chars().filter(|c| !c.is_control()).collect();
    let mut out = format!("// Converted from {name}\n\nxaos.reset();\n");
    let named = named_lines(steps);
    for (index, step) in steps.iter().enumerate() {
        let statement = match step {
            Step::SetScene(changes) => {
                if index > 0 {
                    out.push('\n');
                }
                call("xaos.setScene", changes)
            }
            Step::SetViewSmoothly(view) => {
                format!(
                    "xaos.setView({}, {{ smooth: true }});",
                    view.to_script_string()
                )
            }
            Step::AddLine { id, line } => {
                let call = format!("overlay.addLine({});", line.to_script_string());
                if named.contains(id) {
                    format!("const line{id} = {call}")
                } else {
                    call
                }
            }
            // Waiting for it would take a frame.
            Step::MoveLine { id, ends } => {
                format!(
                    "line{id}.morphTo({}, {{ duration: 0 }});",
                    ends.to_script_string()
                )
            }
            Step::RemoveLine(id) => format!("line{id}.remove();"),
            Step::SetCaption { text, options } => {
                caption("overlay.setCaption", text.as_deref(), options)
            }
            Step::ShowCaption { text, options } => {
                caption("await overlay.showCaption", Some(text), options)
            }
            Step::Sleep(duration) => format!("await sleep({});", duration.expression()),
            Step::Morph { morphs, duration } => {
                let duration = duration.expression();
                let calls: Vec<_> = morphs.iter().map(|m| m.expression(&duration)).collect();
                if let [call] = calls.as_slice() {
                    format!("await {call};")
                } else {
                    format!("await Promise.all([\n  {},\n]);", calls.join(",\n  "))
                }
            }
            Step::WaitComplete => "await xaos.waitComplete();".into(),
            Step::Call(statement) => statement.clone(),
        };
        out.push_str(&statement);
        out.push('\n');
    }
    out
}
