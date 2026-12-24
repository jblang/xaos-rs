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

//! Pure-`std` import/export for XaoS 31-stop RGB palettes and human-readable TOML
//! gradient specifications.

use super::lut::{unpack_rgb, GradientStop, PaletteSpec, TrueColorPalette, DEFAULT_SEGMENT_SIZE};
use super::oklab::InterpolationSpace;

/// Exports `palette` as 31 lines of `R G B` triples (line 0 = interior, lines 1..31 = exterior).
pub fn export_xaos_31_stops(palette: &TrueColorPalette) -> String {
    let mut out = String::with_capacity(31 * 12);
    let [ir, ig, ib] = unpack_rgb(palette.interior());
    out.push_str(&format!("{ir} {ig} {ib}\n"));

    let cycle = palette.pattern_len().max(1);
    for i in 0..30 {
        let idx = (i * cycle) / 30;
        let [r, g, b] = palette.exterior_rgb(idx);
        out.push_str(&format!("{r} {g} {b}\n"));
    }
    out
}

fn parse_hex_color(s: &str) -> Result<[u8; 3], String> {
    let hex = s.strip_prefix('#').unwrap_or(s);
    if hex.len() != 6 || !hex.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err(format!("invalid hex color '{s}'"));
    }
    let r = u8::from_str_radix(&hex[0..2], 16).map_err(|_| format!("invalid hex color '{s}'"))?;
    let g = u8::from_str_radix(&hex[2..4], 16).map_err(|_| format!("invalid hex color '{s}'"))?;
    let b = u8::from_str_radix(&hex[4..6], 16).map_err(|_| format!("invalid hex color '{s}'"))?;
    Ok([r, g, b])
}

fn parse_rgb_triple(s: &str) -> Result<[u8; 3], String> {
    let trimmed = s.trim();
    if trimmed.starts_with('#') {
        return parse_hex_color(trimmed);
    }
    let mut it = trimmed
        .split(|c: char| c.is_ascii_whitespace() || c == ',')
        .filter(|p| !p.is_empty());
    let (Some(p0), Some(p1), Some(p2), None) = (it.next(), it.next(), it.next(), it.next()) else {
        return Err(format!("expected 3 RGB components, got '{trimmed}'"));
    };
    let r: u8 = p0
        .parse()
        .map_err(|_| format!("invalid red channel '{p0}'"))?;
    let g: u8 = p1
        .parse()
        .map_err(|_| format!("invalid green channel '{p1}'"))?;
    let b: u8 = p2
        .parse()
        .map_err(|_| format!("invalid blue channel '{p2}'"))?;
    Ok([r, g, b])
}

/// Parses a XaoS 31-stop RGB palette (`R G B` or `#RRGGBB` per line).
/// Preserves line 0 as `interior_rgb` when 31 stops are provided (matching `export_xaos_31_stops`).
pub fn parse_xaos_palette(text: &str) -> Result<PaletteSpec, String> {
    let mut stops = Vec::new();
    for (line_no, raw) in text.lines().enumerate() {
        let no_slashes = raw.split("//").next().unwrap_or("");
        let trimmed = no_slashes.trim();
        if trimmed.is_empty() {
            continue;
        }
        // Treat `#RRGGBB` (7 chars, all hex) as a color, otherwise strip inline `#` comments.
        let cleaned = if let Some(hash_pos) = trimmed.find('#') {
            let after = &trimmed[hash_pos..];
            let is_hex_color = hash_pos == 0
                && after.len() >= 7
                && after[1..7].bytes().all(|b| b.is_ascii_hexdigit())
                && after[7..].trim_start().chars().next().is_none_or(|c| c == '#');
            if is_hex_color {
                &after[..7]
            } else {
                trimmed[..hash_pos].trim()
            }
        } else {
            trimmed
        };
        if cleaned.is_empty() {
            continue;
        }
        let rgb = parse_rgb_triple(cleaned)
            .map_err(|e| format!("line {}: {e}", line_no + 1))?;
        stops.push(rgb);
    }
    if stops.len() < 2 {
        return Err("palette must contain at least 2 color stops".to_string());
    }
    let (interior_rgb, ext_stops) = if stops.len() == 31 {
        (stops[0], &stops[1..])
    } else {
        ([0, 0, 0], &stops[..])
    };
    let mut spec = PaletteSpec::from_even_stops(
        "Imported XaoS",
        ext_stops,
        DEFAULT_SEGMENT_SIZE,
        InterpolationSpace::Srgb,
    );
    spec.interior_rgb = interior_rgb;
    Ok(spec)
}

/// Exports `spec` in a clean, human-readable TOML format.
pub fn export_palette_toml(spec: &PaletteSpec) -> String {
    let escaped_name = spec
        .name
        .replace('\\', "\\\\")
        .replace('"', "\\\"")
        .replace('\n', "\\n")
        .replace('\r', "\\r");
    let mut out = String::new();
    out.push_str(&format!("name = \"{escaped_name}\"\n"));
    out.push_str(&format!("interpolation = \"{}\"\n", spec.interpolation.id()));
    out.push_str(&format!("lut_size = {}\n", spec.lut_size));
    out.push_str(&format!(
        "interior = [{}, {}, {}]\n",
        spec.interior_rgb[0], spec.interior_rgb[1], spec.interior_rgb[2]
    ));
    out.push_str("stops = [\n");
    for stop in &spec.stops {
        out.push_str(&format!(
            "  {{ pos = {:.6}, rgb = [{}, {}, {}] }},\n",
            stop.pos, stop.rgb[0], stop.rgb[1], stop.rgb[2]
        ));
    }
    out.push_str("]\n");
    out
}

fn strip_quotes(s: &str) -> Result<String, String> {
    let t = s.trim();
    if let Some(inner) = t.strip_prefix('"').and_then(|r| r.strip_suffix('"')) {
        let mut out = String::with_capacity(inner.len());
        let mut chars = inner.chars();
        while let Some(c) = chars.next() {
            if c == '\\' {
                match chars.next() {
                    Some('\\') => out.push('\\'),
                    Some('"') => out.push('"'),
                    Some('n') => out.push('\n'),
                    Some('r') => out.push('\r'),
                    Some('t') => out.push('\t'),
                    Some(other) => {
                        out.push('\\');
                        out.push(other);
                    }
                    None => out.push('\\'),
                }
            } else {
                out.push(c);
            }
        }
        Ok(out)
    } else if let Some(inner) = t.strip_prefix('\'').and_then(|r| r.strip_suffix('\'')) {
        Ok(inner.to_string())
    } else {
        Err(format!("expected quoted string, got '{t}'"))
    }
}

fn strip_inline_toml_comment(line: &str) -> &str {
    let mut in_double = false;
    let mut in_single = false;
    let mut escaped = false;
    for (idx, ch) in line.char_indices() {
        if in_double {
            if escaped {
                escaped = false;
            } else if ch == '\\' {
                escaped = true;
            } else if ch == '"' {
                in_double = false;
            }
        } else if in_single {
            if ch == '\'' {
                in_single = false;
            }
        } else {
            match ch {
                '"' => in_double = true,
                '\'' => in_single = true,
                '#' => return &line[..idx],
                _ => {}
            }
        }
    }
    line
}

fn parse_bracket_rgb(s: &str) -> Result<[u8; 3], String> {
    let inner = s
        .trim()
        .strip_prefix('[')
        .and_then(|r| r.strip_suffix(']'))
        .ok_or_else(|| format!("expected [r, g, b], got '{s}'"))?;
    parse_rgb_triple(inner)
}

fn parse_stop_table(s: &str) -> Result<GradientStop, String> {
    let inner = s
        .trim()
        .trim_end_matches(',')
        .trim()
        .strip_prefix('{')
        .and_then(|r| r.strip_suffix('}'))
        .ok_or_else(|| format!("expected {{ pos = ..., rgb = [...] }}, got '{s}'"))?;

    let mut pos: Option<f32> = None;
    let mut rgb: Option<[u8; 3]> = None;

    // Split top-level comma entries ignoring commas inside `[...]`.
    let mut depth = 0usize;
    let mut start = 0usize;
    let bytes = inner.as_bytes();
    for i in 0..=bytes.len() {
        let at_end = i == bytes.len();
        if !at_end {
            match bytes[i] {
                b'[' => {
                    depth += 1;
                    continue;
                }
                b']' => {
                    depth = depth.saturating_sub(1);
                    continue;
                }
                b',' if depth == 0 => {}
                _ => continue,
            }
        }
        let field = inner[start..i].trim();
        start = i + 1;
        if field.is_empty() {
            continue;
        }
        let (k, v) = field
            .split_once('=')
            .ok_or_else(|| format!("expected key = value inside stop, got '{field}'"))?;
        match k.trim() {
            "pos" => {
                let p: f32 = v
                    .trim()
                    .parse()
                    .map_err(|_| format!("invalid stop pos '{}'", v.trim()))?;
                if !p.is_finite() {
                    return Err("stop pos must be finite".to_string());
                }
                pos = Some(p.clamp(0.0, 1.0));
            }
            "rgb" => {
                rgb = Some(parse_bracket_rgb(v)?);
            }
            other => return Err(format!("unknown stop field '{other}'")),
        }
    }

    Ok(GradientStop {
        pos: pos.ok_or_else(|| "missing 'pos' in stop".to_string())?,
        rgb: rgb.ok_or_else(|| "missing 'rgb' in stop".to_string())?,
    })
}

/// Parses a TOML palette specification produced by [`export_palette_toml`].
pub fn parse_palette_toml(text: &str) -> Result<PaletteSpec, String> {
    let mut name = "Custom".to_string();
    let mut interpolation = InterpolationSpace::Srgb;
    let mut lut_size = 256usize;
    let mut interior_rgb = [0u8; 3];
    let mut stops = Vec::new();
    let mut in_stops = false;

    for (line_no, raw) in text.lines().enumerate() {
        let trimmed = strip_inline_toml_comment(raw).trim();
        if trimmed.is_empty() {
            continue;
        }
        if in_stops {
            if trimmed == "]" {
                in_stops = false;
                continue;
            }
            let stop = parse_stop_table(trimmed)
                .map_err(|e| format!("line {}: {e}", line_no + 1))?;
            stops.push(stop);
            continue;
        }

        let (k, v) = trimmed
            .split_once('=')
            .ok_or_else(|| format!("line {}: expected key = value", line_no + 1))?;
        match k.trim() {
            "name" => name = strip_quotes(v).map_err(|e| format!("line {}: {e}", line_no + 1))?,
            "interpolation" => {
                let id = strip_quotes(v).map_err(|e| format!("line {}: {e}", line_no + 1))?;
                interpolation = InterpolationSpace::from_id(&id)
                    .ok_or_else(|| format!("line {}: unknown interpolation '{id}'", line_no + 1))?;
            }
            "lut_size" => {
                lut_size = v
                    .trim()
                    .parse::<usize>()
                    .map_err(|_| format!("line {}: invalid lut_size '{}'", line_no + 1, v.trim()))?
                    .clamp(1, 65_536);
            }
            "interior" => {
                interior_rgb =
                    parse_bracket_rgb(v).map_err(|e| format!("line {}: {e}", line_no + 1))?;
            }
            "stops" => {
                let rest = v.trim();
                if rest == "[" {
                    in_stops = true;
                } else {
                    return Err(format!(
                        "line {}: expected multi-line 'stops = [' array",
                        line_no + 1
                    ));
                }
            }
            other => {
                return Err(format!("line {}: unknown palette field '{other}'", line_no + 1));
            }
        }
    }

    if in_stops {
        return Err("unterminated 'stops' array".to_string());
    }
    if stops.is_empty() {
        return Err("TOML palette must contain at least one stop".to_string());
    }

    Ok(PaletteSpec {
        name,
        interior_rgb,
        stops,
        lut_size,
        interpolation,
    })
}

/// Automatically detects TOML vs. XaoS 31-stop RGB palette text and parses it.
pub fn parse_palette_auto(text: &str) -> Result<PaletteSpec, String> {
    let looks_toml = text.lines().any(|line| {
        let t = line.trim();
        if t.starts_with('#') || t.is_empty() {
            return false;
        }
        t.split_once('=').is_some_and(|(k, _)| {
            matches!(
                k.trim(),
                "stops" | "interpolation" | "lut_size" | "interior" | "name"
            )
        })
    });
    if looks_toml {
        parse_palette_toml(text)
    } else {
        parse_xaos_palette(text)
    }
}

#[cfg(test)]
mod pass2_tests {
    use super::*;

    #[test]
    fn parse_palette_toml_decodes_escapes_and_inline_comments() {
        let toml = r#"
name = "Line1\nLine2\t\"Q\"\\" # trailing comment
interpolation = "oklch" # another comment
lut_size = 512 # size comment
interior = [1, 2, 3] # interior comment
stops = [
  { pos = 0.0, rgb = [0, 0, 0] }, # stop 0
  { pos = 1.0, rgb = [255, 128, 64] }, # stop 1
]
"#;
        let spec = parse_palette_toml(toml).expect("TOML with escapes and comments should parse");
        assert_eq!(spec.name, "Line1\nLine2\t\"Q\"\\");
        assert_eq!(spec.lut_size, 512);
        assert_eq!(spec.interior_rgb, [1, 2, 3]);
        assert_eq!(spec.stops.len(), 2);
    }
}
