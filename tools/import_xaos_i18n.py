#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-2.0-or-later
#
# Offline importer converting XaoS Qt Linguist (.ts) and tutorial catalog (.cat)
# files into Mozilla Fluent (.ftl) resources under crates/xaos-desktop/locales/.

from __future__ import annotations

import pathlib
import re
import xml.etree.ElementTree as ET

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
XAOS_I18N_DIR = REPO_ROOT / "XaoS" / "i18n"
XAOS_CAT_DIR = REPO_ROOT / "XaoS" / "catalogs"
OUT_LOCALES_DIR = REPO_ROOT / "crates" / "xaos-desktop" / "locales"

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
    "cmd-file-save-snapshot": "Save Snapshot...",
    "cmd-file-quit": "Quit",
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
    "cmd-inspector-tab-view": "Show View Tab",
    "cmd-inspector-tab-color": "Show Color Tab",
    "cmd-inspector-tab-effects-quality": "Show Effects & Quality Tab",
    "cmd-inspector-tab-animate-export": "Show Animate & Export Tab",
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
    "inspector-tab-view": "View",
    "inspector-tab-color": "Color",
    "inspector-tab-effects-quality": "Effects & Quality",
    "inspector-tab-animate-export": "Animate & Export",
    # Inspector sections
    "inspector-section-fractal": "Formula & Plane",
    "inspector-section-view": "View & Coordinates",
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
    "view": ["menu-view", "inspector-tab-view"],
    "help": ["menu-help"],
    "open": ["cmd-file-open"],
    "save": ["cmd-file-save-snapshot"],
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


def parse_cat_file(path: pathlib.Path) -> dict[str, str]:
    """Parses XaoS's `identifier \"multiline value\"` tutorial catalog files."""
    entries: dict[str, str] = {}
    if not path.is_file():
        return entries

    text = path.read_text(encoding="utf-8", errors="replace")
    i = 0
    n = len(text)
    while i < n:
        ch = text[i]
        if ch.isspace():
            i += 1
            continue
        if ch == "#":
            while i < n and text[i] != "\n":
                i += 1
            continue

        key_start = i
        while i < n and not text[i].isspace() and text[i] != '"':
            i += 1
        raw_key = text[key_start:i].strip()
        while i < n and text[i].isspace():
            i += 1
        if i >= n or text[i] != '"':
            while i < n and text[i] != "\n":
                i += 1
            continue

        i += 1  # opening quote
        buf: list[str] = []
        while i < n:
            c = text[i]
            if c == "\\" and i + 1 < n:
                nxt = text[i + 1]
                if nxt == '"':
                    buf.append('"')
                elif nxt == "\\":
                    buf.append("\\")
                elif nxt == "n":
                    buf.append("\n")
                else:
                    buf.append(nxt)
                i += 2
                continue
            if c == '"':
                i += 1
                break
            buf.append(c)
            i += 1

        val = "".join(buf).strip()
        ftl_key = sanitize_id(raw_key, "cat-")
        if ftl_key and val and ftl_key not in entries:
            entries[ftl_key] = val

    return entries


def write_locale_ftl(
    locale_code: str,
    studio_entries: dict[str, str],
    xaos_ui_entries: dict[str, str],
    cat_entries: dict[str, str],
) -> tuple[int, int, int]:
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

    cat_count = 0
    if cat_entries:
        lines.append("")
        lines.append("# --- Imported XaoS Tutorial Catalog (.cat) ---")
        for k, v in sorted(cat_entries.items()):
            if k in seen:
                continue
            seen.add(k)
            lines.append(format_fluent_entry(k, v).rstrip("\n"))
            cat_count += 1

    out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return studio_count, ui_count, cat_count


def main() -> None:
    OUT_LOCALES_DIR.mkdir(parents=True, exist_ok=True)

    # English (en-US): full studio keys + en.cat
    en_cats = parse_cat_file(XAOS_CAT_DIR / "en.cat")
    sc, uc, cc = write_locale_ftl("en-US", ENGLISH_STUDIO_STRINGS, {}, en_cats)
    print(f"en-US: studio={sc}, ts={uc}, cat={cc}")

    # All 19 XaoS .ts locales (plus matching .cat files where present).
    for xaos_code, bcp47 in sorted(LOCALE_CODE_MAP.items()):
        ts_path = XAOS_I18N_DIR / f"XaoS_{xaos_code}.ts"
        cat_path = XAOS_CAT_DIR / f"{xaos_code}.cat"
        studio, ui = parse_ts_file(ts_path)
        cats = parse_cat_file(cat_path)
        sc, uc, cc = write_locale_ftl(bcp47, studio, ui, cats)
        print(f"{bcp47:5s} (from {xaos_code}): studio={sc}, ts={uc}, cat={cc}")


if __name__ == "__main__":
    main()
