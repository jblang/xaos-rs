#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-2.0-or-later
#
# xaos-rs — real-time interactive fractal zoomer
# Copyright (C) 2026 J.B. Langston
#
# This program is free software; you can redistribute it and/or modify
# it under the terms of the GNU General Public License as published by
# the Free Software Foundation; either version 2 of the License, or
# (at your option) any later version.
#
# This program is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
# GNU General Public License for more details.
#
# You should have received a copy of the GNU General Public License
# along with this program; if not, see <https://www.gnu.org/licenses/>.

# Offline importer converting XaoS Qt Linguist (.ts) files into Mozilla
# Fluent (.ftl) resources under crates/xaos-headless/locales/.

from __future__ import annotations

import pathlib
import re
import xml.etree.ElementTree as ET

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
XAOS_I18N_DIR = REPO_ROOT / "XaoS" / "i18n"
OUT_LOCALES_DIR = REPO_ROOT / "crates" / "xaos-headless" / "locales"

# XaoS filename code -> BCP 47 locale directory code.
LOCALE_CODE_MAP = {
    "cs": "cs",
    "de": "de",
    "es": "es",
    "fr": "fr",
    "he": "he",
    "hi": "hi",
    "hu": "hu",
    "hy": "hy",
    "is": "is",
    "it": "it",
    "pt": "pt",
    "ro": "ro",
    "rs": "sr",  # XaoS uses legacy "rs" for Serbian
    "ru": "ru",
    "sk": "sk",
    "sv": "sv",
    "tr": "tr",
    "vi": "vi",
    "zh": "zh",
}

# Complete English (en-US) studio UI keys.
ENGLISH_STUDIO_STRINGS: dict[str, str] = {
    # Lean OS menu bar groups
    "menu-file": "File",
    "menu-edit": "Edit",
    "menu-view": "View",
    "menu-window": "Window",
    "menu-help": "Help",
    # CommandRegistry labels
    "cmd-file-open": "Open...",
    "cmd-file-save-position": "Save Position...",
    "cmd-file-quit": "Quit",
    # Offline rendering and export (fallbacks until localized)
    "cmd-file-render": "Render...",
    "cmd-file-render-image": "Render Image...",
    "cmd-file-render-animation": "Render Animation...",
    "cmd-file-save-image": "Save Image...",
    "export-heading": "Offline Rendering",
    "export-resolution": "Resolution",
    "export-16-bit": "16-bit PNG channels",
    "export-exact": "Exact mode (no periodicity shortcuts)",
    "export-crop": "Show render crop",
    "export-video": "Encode MP4 with ffmpeg",
    "export-resume": "Resume PNG sequence",
    "export-cancel": "Cancel render",
    "cmd-edit-copy-coords": "Copy Coordinates",
    "cmd-edit-paste-coords": "Paste Coordinates",
    "cmd-view-reset": "Reset View",
    "cmd-view-recalculate": "Recalculate",
    "cmd-view-toggle-zen": "Toggle Zen Mode",
    "cmd-view-toggle-inspector": "Toggle Inspector Sidebar",
    "cmd-view-toggle-hud": "Toggle Telemetry HUD",
    "cmd-window-command-palette": "Command Palette...",
    "cmd-window-toggle-fullscreen": "Toggle Fullscreen",
    "cmd-inspector-tab-fractal": "Show Fractal Tab",
    "cmd-inspector-tab-calculation": "Show Calculation Tab",
    "cmd-inspector-tab-position": "Show Position Tab",
    "cmd-inspector-tab-color": "Show Color Tab",
    "cmd-inspector-tab-effects": "Show Effects Tab",
    "cmd-inspector-tab-examples": "Show Examples Tab",
    "cmd-inspector-tab-bookmarks": "Show Bookmarks Tab",
    "cmd-inspector-tab-render": "Show Render Tab",
    "cmd-help-shortcuts": "Keyboard Shortcuts",
    "cmd-help-about": "About xaos-rs",
    "cmd-nav-dump-coords": "Dump Center Coordinates",
    "cmd-nav-cancel-auto-zoom": "Cancel Auto-Zoom",
    "cmd-nav-speed-up": "Increase Zoom Speed",
    "cmd-nav-speed-down": "Decrease Zoom Speed",
    "cmd-calc-iter-up": "Increase Max Iterations",
    "cmd-calc-iter-down": "Decrease Max Iterations",
    "cmd-color-toggle-smooth": "Toggle Smooth Coloring",
    "cmd-color-toggle-cycle": "Toggle Palette Cycling",
    "cmd-color-next-palette": "Next Palette",
    "cmd-color-prev-palette": "Previous Palette",
    "cmd-calc-toggle-perturbation": "Toggle Force Perturbation",
    "cmd-calc-toggle-periodicity": "Toggle Periodicity Checking",
    # Inspector tabs
    "inspector-tab-fractal": "Fractal",
    "inspector-tab-calculation": "Calculation",
    "inspector-tab-position": "Position",
    "inspector-tab-color": "Color",
    "inspector-tab-effects": "Effects",
    "inspector-tab-examples": "Examples",
    "inspector-tab-bookmarks": "Bookmarks",
    "inspector-tab-render": "Render",
    # Inspector sections
    "inspector-section-fractal": "Formula & Plane",
    "inspector-section-position": "Position & Coordinates",
    "inspector-section-color-basic": "Palette & Coloring",
    "inspector-section-calc-quality": "Calculation & Precision",
    # Complex plane commands
    "cmd-fractal-next-plane": "Next Complex Plane",
    "cmd-fractal-plane-mu": "Plane: μ",
    "cmd-fractal-plane-inv-mu": "Plane: 1/μ",
    "cmd-fractal-plane-inv-mu-plus-quarter": "Plane: 1/(μ + 0.25)",
    "cmd-fractal-plane-lambda": "Plane: λ",
    "cmd-fractal-plane-inv-lambda": "Plane: 1/λ",
    "cmd-fractal-plane-inv-lambda-minus-one": "Plane: 1/(λ - 1)",
    "cmd-fractal-plane-inv-mu-minus-feigenbaum": "Plane: 1/(μ - 1.40115)",
    # Studio HUD & UI chrome
    "ui-inspector": "Inspector",
    "ui-julia-move": "Move",
    "ui-julia-move-tooltip": "Move to the opposite corner",
    "ui-zen-hint": "Zen Mode — press Tab or F to restore UI",
    "ui-drop-hint": "Drop file to open",
    "ui-formula-mandelbrot": "Mandelbrot",
    "ui-command-palette": "Command Palette",
    "ui-about-title": "About xaos-rs",
    "ui-shortcuts-title": "Keyboard Shortcuts",
}

# Normalized XaoS .ts <source> string -> studio key(s) to populate automatically.
TS_SOURCE_TO_STUDIO_KEYS: dict[str, list[str]] = {
    "file": ["menu-file"],
    "edit": ["menu-edit"],
    "view": ["menu-view"],
    "help": ["menu-help"],
    "open": ["cmd-file-open"],
    "save": ["cmd-file-save-position"],
    "quit": ["cmd-file-quit"],
    "exit": ["cmd-file-quit"],
    "recalculate": ["cmd-view-recalculate"],
    "reset": ["cmd-view-reset"],
    "reset defaults": ["cmd-view-reset"],
    "full screen": ["cmd-window-toggle-fullscreen"],
    "fullscreen": ["cmd-window-toggle-fullscreen"],
    "about": ["cmd-help-about", "ui-about-title"],
    "fractal": ["inspector-tab-fractal"],
    "palette": ["inspector-tab-color"],
    "mandelbrot": ["ui-formula-mandelbrot"],
    "iterations": ["cmd-calc-iter-up"],
    "perturbation": ["cmd-calc-toggle-perturbation"],
    "periodicity": ["cmd-calc-toggle-periodicity"],
    "periodicity checking": ["cmd-calc-toggle-periodicity"],
    "cycling": ["cmd-color-toggle-cycle"],
    "palette cycling": ["cmd-color-toggle-cycle"],
    "smooth": ["cmd-color-toggle-smooth"],
}

CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\r]")
NON_ID_RE = re.compile(r"[^A-Za-z0-9_-]+")


def normalize_source(text: str) -> str:
    s = text.replace("&", "").strip().lower()
    while s.endswith("...") or s.endswith(":"):
        if s.endswith("..."):
            s = s[:-3].strip()
        elif s.endswith(":"):
            s = s[:-1].strip()
    return s


def sanitize_id(raw: str, prefix: str) -> str:
    slug = NON_ID_RE.sub("-", raw).strip("-_")
    if not slug:
        return ""
    if not slug[0].isascii() or not slug[0].isalpha():
        slug = f"k-{slug}"
    full = f"{prefix}{slug}"
    full = re.sub(r"[^A-Za-z0-9_-]", "-", full)
    full = re.sub(r"-{2,}", "-", full).strip("-")
    if len(full) > 72:
        full = full[:72].rstrip("-_")
    if not full or not full[0].isalpha():
        return ""
    return full


def escape_fluent_line(line: str, is_continuation: bool) -> str:
    # Escape braces as Fluent string literal placeables.
    escaped = line.replace("{", '\x00LBRACE\x00').replace("}", '\x00RBRACE\x00')
    escaped = escaped.replace("\x00LBRACE\x00", '{"{"}').replace("\x00RBRACE\x00", '{"}"}')
    if is_continuation and escaped:
        first = escaped[0]
        if first in (".", "*", "["):
            escaped = f'{{"{first}"}}' + escaped[1:]
    return escaped


def format_fluent_entry(key: str, value: str) -> str:
    cleaned = CTRL_RE.sub("", value)
    lines = cleaned.split("\n")
    if len(lines) == 1:
        single = escape_fluent_line(lines[0], is_continuation=False)
        if not single or single[0] in (" ", "\t", ".", "*", "["):
            return f"{key} =\n    {escape_fluent_line(lines[0].lstrip(), is_continuation=True)}\n"
        return f"{key} = {single}\n"

    out_lines = [f"{key} ="]
    for line in lines:
        stripped = line.strip()
        if not stripped:
            out_lines.append("    ")
        else:
            out_lines.append(f"    {escape_fluent_line(stripped, is_continuation=True)}")
    return "\n".join(out_lines) + "\n"


def parse_ts_file(path: pathlib.Path) -> tuple[dict[str, str], dict[str, str]]:
    """Returns (studio_overrides, raw_xaos_entries) parsed from a Qt .ts XML file."""
    studio: dict[str, str] = {}
    raw_entries: dict[str, str] = {}
    if not path.is_file():
        return studio, raw_entries

    tree = ET.parse(path)
    root = tree.getroot()
    for msg in root.findall(".//message"):
        src_el = msg.find("source")
        tr_el = msg.find("translation")
        if src_el is None or tr_el is None:
            continue
        tr_type = tr_el.attrib.get("type", "")
        if tr_type in ("unfinished", "vanished", "obsolete"):
            continue
        src = (src_el.text or "").strip()
        tr = (tr_el.text or "").strip()
        if not src or not tr:
            continue

        norm = normalize_source(src)
        if norm in TS_SOURCE_TO_STUDIO_KEYS:
            for studio_key in TS_SOURCE_TO_STUDIO_KEYS[norm]:
                studio.setdefault(studio_key, tr.replace("&", ""))

        slug = sanitize_id(src.lower(), "xaos-ui-")
        if slug and slug not in raw_entries:
            raw_entries[slug] = tr.replace("&", "")

    return studio, raw_entries


def write_locale_ftl(
    locale_code: str,
    studio_entries: dict[str, str],
    xaos_ui_entries: dict[str, str],
) -> tuple[int, int]:
    out_dir = OUT_LOCALES_DIR / locale_code
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / "main.ftl"

    seen: set[str] = set()
    lines: list[str] = [
        f"# Generated by tools/import_xaos_i18n.py for locale {locale_code}",
        "# SPDX-License-Identifier: GPL-2.0-or-later",
        "",
    ]

    studio_count = 0
    lines.append("# --- Studio UI ---")
    for k, v in studio_entries.items():
        if k in seen:
            continue
        seen.add(k)
        lines.append(format_fluent_entry(k, v).rstrip("\n"))
        studio_count += 1

    ui_count = 0
    if xaos_ui_entries:
        lines.append("")
        lines.append("# --- Imported XaoS Qt UI (.ts) ---")
        for k, v in sorted(xaos_ui_entries.items()):
            if k in seen:
                continue
            seen.add(k)
            lines.append(format_fluent_entry(k, v).rstrip("\n"))
            ui_count += 1

    out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return studio_count, ui_count


def main() -> None:
    for code in LOCALE_CODE_MAP:
        source = XAOS_I18N_DIR / f"XaoS_{code}.ts"
        if not source.is_file():
            raise SystemExit(f"Missing {source}. Check the local XaoS checkout.")
    OUT_LOCALES_DIR.mkdir(parents=True, exist_ok=True)

    # English (en-US): full studio keys
    sc, uc = write_locale_ftl("en-US", ENGLISH_STUDIO_STRINGS, {})
    print(f"en-US: studio={sc}, ts={uc}")

    # All 19 XaoS .ts locales.
    for xaos_code, bcp47 in sorted(LOCALE_CODE_MAP.items()):
        ts_path = XAOS_I18N_DIR / f"XaoS_{xaos_code}.ts"
        studio, ui = parse_ts_file(ts_path)
        sc, uc = write_locale_ftl(bcp47, studio, ui)
        print(f"{bcp47:5s} (from {xaos_code}): studio={sc}, ts={uc}")


if __name__ == "__main__":
    main()
