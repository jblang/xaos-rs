#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-2.0-or-later
#
# One-way offline converter translating legacy XaoS .xpf examples and .xaf/.xhf
# tutorials into versioned .xaos.json scenes and ES2023+ .js scripts bundled
# into xaos-desktop via include_str!().

import glob
import json
import math
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
XAOS_EXAMPLES = ROOT / "XaoS" / "examples"
XAOS_TUTORIAL = ROOT / "XaoS" / "tutorial"
XAOS_CATALOGS = ROOT / "XaoS" / "catalogs"
OUT_EXAMPLES = ROOT / "crates" / "xaos-desktop" / "assets" / "examples"
OUT_TUTORIALS = ROOT / "crates" / "xaos-desktop" / "assets" / "tutorials"
OUT_RS = ROOT / "crates" / "xaos-desktop" / "src" / "bundled_assets.rs"

FORMULAS = {
    "mandel": "mandel",
    "mandel3": "mandel3",
    "mandel4": "mandel4",
    "mandel5": "mandel5",
    "mandel6": "mandel6",
    "mandel9": "mandel9",
    "burningship": "burningship",
    "newton": "newton",
    "newton4": "newton4",
    "barnsley": "barnsley",
    "barnsley2": "barnsley2",
    "barnsley3": "barnsley3",
    "symbarn": "symbarn",
    "octo": "octo",
    "phoenix": "phoenix",
    "magnet": "magnet",
    "magnet2": "magnet2",
    "trice": "trice",
    "catseye": "catseye",
    "mbar": "mbar",
    "mlambda": "mlambda",
    "manowar": "manowar",
    "spider": "spider",
    "beryl": "beryl",
    "sier": "sier",
    "goldsier": "goldsier",
    "carpet": "carpet",
    "carpet4": "carpet4",
    "koch": "koch",
    "hornflake": "hornflake",
    "circle7": "circle7",
    "clock": "clock",
}

# Exact default mode (mandelbrot=0 -> "julia") and (pre, pim) seed from XaoS/src/engine/formulas.cpp.
FORMULA_DEFAULTS = {
    "barnsley": ("julia", ["-0.6", "1.1"]),
    "barnsley2": ("julia", ["-0.6", "1.1"]),
    "barnsley3": ("julia", ["0.0", "0.4"]),
    "phoenix": ("julia", ["0.56667", "-0.5"]),
    "mlambda": ("julia", ["0.5", "0.0"]),
    "sier": ("julia", ["0.5", "0.8660254"]),
    "carpet": ("julia", ["1.0", "1.0"]),
    "beryl": ("julia", ["1.0", "0.0"]),
    "goldsier": ("julia", ["0.5", "0.8660254"]),
    "circle7": ("julia", ["0.0", "0.0"]),
    "clock": ("julia", ["0.0", "0.0"]),
    "symbarn": ("julia", ["1.3", "1.3"]),
    "carpet4": ("julia", ["1.0", "1.0"]),
    "newton": ("parameter", ["1.019950220204832", "0.0"]),
    "newton4": ("parameter", ["1.019950220204832", "0.0"]),
}

PLANES = [
    "mu",
    "inv-mu",
    "inv-mu-plus-quarter",
    "lambda",
    "inv-lambda",
    "inv-lambda-minus-one",
    "inv-mu-minus-feigenbaum",
]

OUT_MODES = [
    "iter",
    "iter+real",
    "iter+imag",
    "iter+real/imag",
    "iter+real+imag+real/imag",
    "binary",
    "biomorphs",
    "potential",
    "decomp",
    "smooth",
    "smoothlog",
    "truecolor",
]


def resolve_outcoloring_mode(idx: int, source_text: str, has_tcolor_nearby: bool) -> str | None:
    if idx == 10:
        lower = source_text.lower()
        is_legacy_truecolor = (
            "xaos 3." in lower
            or "pre-3.1" in lower
            or has_tcolor_nearby
        ) and "smoothlog" not in lower
        return "truecolor" if is_legacy_truecolor else "smoothlog"
    if 0 <= idx < len(OUT_MODES):
        return OUT_MODES[idx]
    return None

IN_MODES = [
    "zero",
    "zmag",
    "decomp",
    "real/imag",
    "absdiff",
    "cosmag",
    "magcosre2",
    "sinre2im2",
    "atanprod",
    "squares",
    "truecolor",
]

FILTERS = {
    "edge": ("edge", {"mode": "xaos1", "strength": 1.0}),
    "edge2": ("edge", {"mode": "xaos2", "strength": 1.0}),
    "emboss": ("emboss", {"angle_deg": 45.0, "strength": 1.0}),
    "threed": ("3d", {"height_scale": 0.35, "elevation_deg": 35.0, "light_azimuth_deg": 40.0, "shininess": 24.0}),
    "3d": ("3d", {"height_scale": 0.35, "elevation_deg": 35.0, "light_azimuth_deg": 40.0, "shininess": 24.0}),
    "stereogram": ("stereogram", {"eye_separation_px": 120.0, "depth_scale": 0.35, "seed": 1}),
    "starfield": ("starfield", {"density": 0.02, "seed": 1}),
    "anti": ("antialias", {"mode": "adaptive", "contrast_threshold": 0.08}),
    "blur": ("blur", {"decay": 0.55}),
    "interlace": ("dynres", {"max_divisor": 2, "target_frame_ms": 16.0}),
}

PAL_ALGOS = {
    0: "xaos-0",
    1: "xaos-0",
    2: "xaos-1",
    3: "xaos-2",
}


def tokenize_sexpr(text: str):
    tokens = []
    i = 0
    n = len(text)
    while i < n:
        c = text[i]
        if c in " \t\r\n":
            i += 1
        elif c == ";":
            while i < n and text[i] != "\n":
                i += 1
        elif c in "()":
            tokens.append(c)
            i += 1
        elif c == '"':
            j = i + 1
            buf = []
            while j < n:
                ch = text[j]
                if ch == "\\" and j + 1 < n:
                    nxt = text[j + 1]
                    buf.append({"n": "\n", "r": "\r", "t": "\t"}.get(nxt, nxt))
                    j += 2
                elif ch == '"':
                    j += 1
                    break
                else:
                    buf.append(ch)
                    j += 1
            tokens.append(("STR", "".join(buf)))
            i = j
        else:
            j = i
            while j < n and text[j] not in " \t\r\n();\"":
                j += 1
            tok = text[i:j]
            tokens.append(tok)
            i = j
    return tokens


def parse_sexprs(text: str):
    tokens = tokenize_sexpr(text)
    pos = 0

    def parse_one():
        nonlocal pos
        if pos >= len(tokens):
            return None
        tok = tokens[pos]
        pos += 1
        if tok == "(":
            items = []
            while pos < len(tokens) and tokens[pos] != ")":
                items.append(parse_one())
            if pos < len(tokens) and tokens[pos] == ")":
                pos += 1
            return items
        if tok == ")":
            return None
        return tok

    forms = []
    while pos < len(tokens):
        f = parse_one()
        if isinstance(f, list) and f:
            forms.append(f)
    return forms


def sym_str(val) -> str:
    if isinstance(val, tuple) and val[0] == "STR":
        return val[1]
    if isinstance(val, str):
        return val.lstrip("'")
    return ""


def parse_float(val, default=0.0):
    s = sym_str(val)
    try:
        v = float(s)
        if math.isfinite(v):
            return v
    except ValueError:
        pass
    return default


def parse_int(val, default=0):
    s = sym_str(val)
    try:
        return int(float(s))
    except ValueError:
        return default


def is_truthy(val) -> bool:
    s = sym_str(val).lower()
    return s in ("#t", "t", "true", "1")


def safe_id(name: str) -> str:
    return re.sub(r"[^a-z0-9_]+", "_", name.lower()).strip("_")


def nice_title(name: str) -> str:
    return re.sub(r"[_-]+", " ", name).strip().title()


# USER_FORMULA in XaoS/src/include/config.h, and the initial value set by uih_initstate.
DEFAULT_USER_FORMULA = ("(abs(re(z))+i*abs(im(z)))^2+c", "0")


def upcoming_user_formula(forms, current: tuple[str, str]) -> tuple[str, str]:
    """The user formula in effect once the commands before the next pause have run."""
    expression, initial = current
    for form, _ in forms:
        cmd = sym_str(form[0]).lower()
        if cmd == "usrform" and len(form) >= 2:
            expression = sym_str(form[1])
        elif cmd == "usrforminit" and len(form) >= 2:
            initial = sym_str(form[1])
        elif cmd in ("usleep", "wait", "textsleep", "initstate"):
            break
    return expression, initial


def convert_example(xpf_path: Path):
    text = xpf_path.read_text(encoding="latin-1", errors="ignore")
    forms = parse_sexprs(text)

    formula = "mandel"
    # XaoS saves usrformInit whenever it is set, so a file without it had none.
    user_formula = DEFAULT_USER_FORMULA[0]
    user_initial = ""
    plane = "mu"
    mode = "parameter"
    julia_seed = ["0.0", "0.0"]
    x_s, y_s, span_x, span_y = "-0.75", "0", 2.5, 2.5
    angle = 0.0
    max_iter = 170
    bailout = 4.0
    periodicity = True
    z0_offset = [0.0, 0.0]
    out_mode = "iter"
    in_mode = "zero"
    out_tc = 0
    in_tc = 0
    pal_preset = 0
    proc_seed = None
    proc_algo = None
    phase = 0.0
    cycle_enabled = False
    cycle_speed = 30.0
    filters_map = {}
    palette_c256 = False

    has_tcolor_file = any(
        sym_str(f[0]).lower() in ("outtcoloring", "intcoloring")
        or (sym_str(f[0]).lower() == "incoloring" and len(f) >= 2 and parse_int(f[1], 0) == 10)
        for f in forms
    )

    for f in forms:
        cmd = sym_str(f[0]).lower()
        args = f[1:]
        if cmd == "formula" and args:
            fn = sym_str(args[0]).lower()
            if fn in FORMULAS:
                formula = FORMULAS[fn]
                default_mode, default_seed = FORMULA_DEFAULTS.get(
                    formula, ("parameter", ["0.0", "0.0"])
                )
                mode = default_mode
                julia_seed = list(default_seed)
                angle = 0.0
                z0_offset = [0.0, 0.0]
            elif fn == "user":
                formula = "user"
                mode = "parameter"
            else:
                return None
        elif cmd == "usrform" and args:
            user_formula = sym_str(args[0])
        elif cmd == "usrforminit" and args:
            user_initial = sym_str(args[0])
        elif cmd == "plane" and args:
            idx = parse_int(args[0], 0)
            if 0 <= idx < len(PLANES):
                plane = PLANES[idx]
        elif cmd == "julia" and args:
            mode = "julia" if is_truthy(args[0]) else "parameter"
        elif cmd == "juliaseed" and len(args) >= 2:
            julia_seed = [sym_str(args[0]), sym_str(args[1])]
        elif cmd == "view" and len(args) >= 4:
            x_s = sym_str(args[0])
            y_s = sym_str(args[1])
            sx = parse_float(args[2], 2.5)
            sy = parse_float(args[3], sx)
            span_x = max(1e-250, min(1e6, abs(sx)))
            span_y = max(1e-250, min(1e6, abs(sy)))
        elif cmd == "angle" and args:
            angle = parse_float(args[0], 0.0)
        elif cmd == "maxiter" and args:
            max_iter = max(1, min(50000, parse_int(args[0], 170)))
        elif cmd == "bailout" and args:
            bailout = max(0.0, parse_float(args[0], 4.0))
        elif cmd == "periodicity" and args:
            periodicity = is_truthy(args[0])
        elif cmd == "perturbation" and len(args) >= 2:
            z0_offset = [parse_float(args[0], 0.0), parse_float(args[1], 0.0)]
        elif cmd == "outcoloring" and args:
            idx = parse_int(args[0], 0)
            resolved = resolve_outcoloring_mode(idx, text, has_tcolor_file)
            if resolved is not None:
                out_mode = resolved
        elif cmd == "incoloring" and args:
            idx = parse_int(args[0], 0)
            if 0 <= idx < len(IN_MODES):
                in_mode = IN_MODES[idx]
        elif cmd == "outtcoloring" and args:
            out_tc = max(0, min(13, parse_int(args[0], 0)))
        elif cmd == "intcoloring" and args:
            in_tc = max(0, min(13, parse_int(args[0], 0)))
        elif cmd == "palette" and len(args) >= 2:
            algo_num = parse_int(args[0], 1)
            seed_num = parse_int(args[1], 1) & 0xFFFFFFFF
            shift = parse_float(args[2], 0.0) if len(args) >= 3 else 0.0
            if algo_num == 0:
                proc_seed = None
                proc_algo = None
                pal_preset = 0
                phase = shift
            else:
                proc_algo = PAL_ALGOS.get(algo_num, "xaos-0")
                proc_seed = seed_num
                phase = shift
        elif cmd == "shiftpalette" and args:
            phase += parse_float(args[0], 0.0)
        elif cmd == "defaultpalette" and args:
            proc_seed = None
            proc_algo = None
            pal_preset = 0
            phase = parse_float(args[0], 0.0)
        elif cmd == "cycling" and args:
            cycle_enabled = is_truthy(args[0])
        elif cmd == "cyclingspeed" and args:
            cycle_speed = max(-240.0, min(240.0, parse_float(args[0], 30.0)))
        elif cmd == "filter" and len(args) >= 2:
            fname = sym_str(args[0]).lower()
            if fname == "palette":
                palette_c256 = is_truthy(args[1])
            elif fname in FILTERS:
                fid, params = FILTERS[fname]
                if is_truthy(args[1]):
                    filters_map[fid] = {"id": fid, **params}
                else:
                    filters_map.pop(fid, None)

    # Validate coordinate strings roughly
    try:
        float(x_s)
        float(y_s)
    except ValueError:
        return None

    # Honor mutual exclusion between 3d and stereogram
    if "3d" in filters_map and "stereogram" in filters_map:
        filters_map.pop("stereogram", None)

    if abs(angle) > 1e-9 and "rotate" not in filters_map:
        filters_map["rotate"] = {
            "id": "rotate",
            "mode": "exact",
            "angle_rad": math.radians(angle),
            "continuous_speed_rad": 0.0,
        }

    author = xpf_path.parent.name
    stem = xpf_path.stem
    title = nice_title(stem)
    scene = {
        "schema_version": 1,
        "meta": {
            "title": title,
            "author": author,
            "description": f"Converted from XaoS examples/{author}/{xpf_path.name}",
        },
        "formula": {
            "id": formula,
            "mode": mode,
            "plane": plane,
            "z0_offset": z0_offset,
        },
        "view": {
            "x": x_s,
            "y": y_s,
            "span": span_x,
            "angle": angle,
        },
        "calculation": {
            "iter_multiplier": 1.0,
            "bailout_sq": bailout,
            "periodicity": periodicity,
            "solid_guess_range": 3,
            "adaptive_solid_guess": True,
            "force_perturbation": False,
        },
        "coloring": {
            "out": out_mode,
            "in": in_mode,
            "out_tcolor": out_tc,
            "in_tcolor": in_tc,
            "de_shading": False,
            "palette": {
                "preset": pal_preset,
                "interpolation": "srgb",
                "phase": phase,
                "cycle_enabled": cycle_enabled,
                "cycle_speed": cycle_speed,
            },
        },
        "filters": list(filters_map.values()),
    }
    if formula == "user":
        scene["formula"]["expression"] = user_formula
        scene["formula"]["initial"] = user_initial
    if mode == "julia":
        scene["formula"]["julia_seed"] = julia_seed
    if abs(span_y - span_x) > span_x * 1e-12:
        scene["view"]["span_y"] = span_y
    if max_iter is not None:
        scene["calculation"]["max_iterations"] = max_iter
    if proc_seed is not None and proc_algo is not None:
        scene["coloring"]["palette"]["procedural_seed"] = proc_seed
        scene["coloring"]["palette"]["procedural_algo"] = proc_algo
    if palette_c256:
        scene["coloring"]["palette"]["c256"] = True

    slug = f"{safe_id(author)}_{safe_id(stem)}"
    return slug, title, author, json.dumps(scene, indent=2) + "\n"


def expand_xaf_forms(path: Path, seen: set):
    key = str(path.resolve())
    if key in seen or not path.exists():
        return []
    seen.add(key)
    text = path.read_text(encoding="latin-1", errors="ignore")
    out = []
    for f in parse_sexprs(text):
        cmd = sym_str(f[0]).lower()
        if cmd == "load" and len(f) >= 2:
            inc_name = sym_str(f[1])
            inc_path = path.parent / inc_name
            out.extend(expand_xaf_forms(inc_path, seen))
        else:
            out.append((f, text))
    seen.discard(key)
    return out


def js_str(s: str) -> str:
    return json.dumps(s, ensure_ascii=False)


def map_line_mode(raw: str) -> str:
    m = raw.lower()
    if m == "scaled":
        return "scaled"
    if m == "fractal":
        return "complex"
    if m == "window":
        return "window"
    return "screen"


def format_line_coord(val, mode: str) -> str:
    if mode == "complex":
        return js_str(sym_str(val))
    return f"{parse_float(val, 0.0):.6f}".rstrip("0").rstrip(".") or "0"


def parse_cat_file(path: Path) -> dict[str, str]:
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
        if raw_key and val and raw_key not in entries:
            entries[raw_key] = val

    return entries


def load_catalogs() -> dict[str, dict[str, str]]:
    """Loads all XaoS/catalogs/*.cat keyed by message id -> {lang: text}."""
    by_lang: dict[str, dict[str, str]] = {}
    all_keys: set[str] = set()
    for cat_path in sorted(XAOS_CATALOGS.glob("*.cat")):
        lang = cat_path.stem
        entries = parse_cat_file(cat_path)
        by_lang[lang] = entries
        all_keys.update(entries.keys())

    ordered_langs = (["en"] if "en" in by_lang else []) + sorted(
        l for l in by_lang if l != "en"
    )
    catalogs: dict[str, dict[str, str]] = {}
    for key in all_keys:
        translations: dict[str, str] = {}
        for lang in ordered_langs:
            val = by_lang[lang].get(key)
            if val is not None:
                translations[lang] = val
        if translations:
            catalogs[key] = translations
    return catalogs


def convert_tutorial(xaf_path: Path, catalogs: dict[str, dict[str, str]]):
    forms = expand_xaf_forms(xaf_path, set())
    lines = [
        f"// Converted from XaoS tutorial/{xaf_path.name}",
        "// SPDX-License-Identifier: GPL-2.0-or-later",
        "",
    ]
    text_pos = "bottom"
    text_align = "center"
    in_julia = False
    edge1_on = False
    edge2_on = False
    rot_enabled = False
    rot_speed = None
    cur_color = "#ffe182"
    subtitle_color = None
    morph_easing = "ease.smoothInOut"
    user_formula = DEFAULT_USER_FORMULA
    user_active = False

    def emit_user_formula():
        expression, initial = user_formula
        lines.append(
            f"await xaos.setUserFormula({js_str(expression)}, {{ initial: {js_str(initial)} }});"
        )

    line_vars = {}
    curr_key = 0
    last_key = None
    next_var_id = 0

    pending_view_morph = None
    pending_julia_morph = None
    pending_angle_morph = None
    pending_line_morphs = {}

    def has_pending_morphs() -> bool:
        return bool(
            pending_view_morph is not None
            or pending_julia_morph is not None
            or pending_angle_morph is not None
            or pending_line_morphs
        )

    def clear_pending_morphs():
        nonlocal pending_view_morph, pending_julia_morph, pending_angle_morph
        pending_view_morph = None
        pending_julia_morph = None
        pending_angle_morph = None
        pending_line_morphs.clear()

    def build_morph_calls(dur_expr: str):
        calls = []
        if pending_view_morph is not None:
            x_s, y_s, sx, sy, easing = pending_view_morph
            if abs(sy - sx) > sx * 1e-12:
                calls.append(
                    f'xaos.morphView({{ x: {js_str(x_s)}, y: {js_str(y_s)}, span: {sx:.12e}, spanY: {sy:.12e} }}, {{ duration: {dur_expr}, easing: {easing} }})'
                )
            else:
                calls.append(
                    f'xaos.morphView({{ x: {js_str(x_s)}, y: {js_str(y_s)}, span: {sx:.12e} }}, {{ duration: {dur_expr}, easing: {easing} }})'
                )
        if pending_julia_morph is not None:
            re_s, im_s, easing = pending_julia_morph
            calls.append(
                f'xaos.morphJulia({{ re: {js_str(re_s)}, im: {js_str(im_s)} }}, {{ duration: {dur_expr}, easing: {easing} }})'
            )
        if pending_angle_morph is not None:
            deg, easing = pending_angle_morph
            calls.append(
                f'xaos.morphAngle({deg:.4f}, {{ duration: {dur_expr}, easing: {easing} }})'
            )
        for vname, (mode, c1, c2, c3, c4, easing) in pending_line_morphs.items():
            calls.append(
                f'{vname}.morphTo({{ mode: {js_str(mode)}, x1: {c1}, y1: {c2}, x2: {c3}, y2: {c4} }}, {{ duration: {dur_expr}, easing: {easing} }})'
            )
        return calls

    def flush_morphs_with_duration(dur_expr: str):
        calls = build_morph_calls(dur_expr)
        if len(calls) == 1:
            lines.append(f"await {calls[0]};")
        elif len(calls) > 1:
            lines.append("await Promise.all([")
            for c in calls:
                lines.append(f"  {c},")
            lines.append("]);")
        clear_pending_morphs()

    def clear_line_state():
        nonlocal curr_key, last_key
        pending_line_morphs.clear()
        line_vars.clear()
        curr_key = 0
        last_key = None

    for f_idx, (f, src_text) in enumerate(forms):
        cmd = sym_str(f[0]).lower()
        args = f[1:]
        if cmd == "initstate":
            clear_pending_morphs()
            clear_line_state()
            in_julia = False
            edge1_on = False
            edge2_on = False
            rot_enabled = False
            rot_speed = None
            text_pos = "bottom"
            text_align = "center"
            cur_color = "#ffe182"
            subtitle_color = None
            morph_easing = "ease.smoothInOut"
            user_formula = DEFAULT_USER_FORMULA
            user_active = False
            lines.append("await xaos.reset();")
        elif cmd == "formula" and args:
            fn = sym_str(args[0]).lower()
            if fn in FORMULAS:
                user_active = False
                lines.append(f'await xaos.setFormula({js_str(FORMULAS[fn])});')
            elif fn == "user":
                user_active = True
                user_formula = upcoming_user_formula(forms[f_idx + 1:], user_formula)
                emit_user_formula()
        elif cmd == "plane" and args:
            idx = parse_int(args[0], 0)
            if 0 <= idx < len(PLANES):
                lines.append(f'await xaos.setPlane({js_str(PLANES[idx])});')
        elif cmd == "julia" and args:
            in_julia = is_truthy(args[0])
            en = "true" if in_julia else "false"
            lines.append(f"await xaos.setJuliaMode({en});")
        elif cmd == "fastjulia" and args:
            en = "true" if is_truthy(args[0]) else "false"
            lines.append(f"await xaos.setFastJulia({en});")
        elif cmd == "juliaseed" and len(args) >= 2:
            re_s, im_s = sym_str(args[0]), sym_str(args[1])
            lines.append(f'await xaos.setJuliaPreviewSeed({{ re: {js_str(re_s)}, im: {js_str(im_s)} }});')
        elif cmd == "morphjulia" and len(args) >= 2:
            re_s, im_s = sym_str(args[0]), sym_str(args[1])
            pending_julia_morph = (re_s, im_s, morph_easing)
        elif cmd == "perturbation" and len(args) >= 2:
            re = parse_float(args[0], 0.0)
            im = parse_float(args[1], 0.0)
            lines.append(f"await xaos.setZ0Offset({re}, {im});")
        elif cmd == "view" and len(args) >= 4:
            x_s, y_s = sym_str(args[0]), sym_str(args[1])
            sx = max(1e-250, min(1e6, abs(parse_float(args[2], 2.5))))
            sy = max(1e-250, min(1e6, abs(parse_float(args[3], sx))))
            if abs(sy - sx) > sx * 1e-12:
                lines.append(f'await xaos.setView({{ x: {js_str(x_s)}, y: {js_str(y_s)}, span: {sx:.12e}, spanY: {sy:.12e} }});')
            else:
                lines.append(f'await xaos.setView({{ x: {js_str(x_s)}, y: {js_str(y_s)}, span: {sx:.12e} }});')
        elif cmd == "animateview" and len(args) >= 4:
            x_s, y_s = sym_str(args[0]), sym_str(args[1])
            sx = max(1e-250, min(1e6, abs(parse_float(args[2], 2.5))))
            sy = max(1e-250, min(1e6, abs(parse_float(args[3], sx))))
            if abs(sy - sx) > sx * 1e-12:
                lines.append(f'await xaos.animateView({{ x: {js_str(x_s)}, y: {js_str(y_s)}, span: {sx:.12e}, spanY: {sy:.12e} }});')
            else:
                lines.append(f'await xaos.animateView({{ x: {js_str(x_s)}, y: {js_str(y_s)}, span: {sx:.12e} }});')
        elif cmd == "morphview" and len(args) >= 4:
            x_s, y_s = sym_str(args[0]), sym_str(args[1])
            sx = max(1e-250, min(1e6, abs(parse_float(args[2], 2.5))))
            sy = max(1e-250, min(1e6, abs(parse_float(args[3], sx))))
            pending_view_morph = (x_s, y_s, sx, sy, morph_easing)
        elif cmd == "smoothmorph" and len(args) >= 3:
            t_in = parse_float(args[1], 0.0)
            t_out = parse_float(args[2], 0.0)
            morph_easing = "ease.linear" if (t_in == 0.0 and t_out == 0.0) else "ease.smoothInOut"
        elif cmd == "angle" and args:
            deg = parse_float(args[0], 0.0)
            lines.append(f"await xaos.setAngle({deg:.4f});")
        elif cmd == "morphangle" and args:
            deg = parse_float(args[0], 0.0)
            pending_angle_morph = (deg, morph_easing)
        elif cmd == "autorotate" and args:
            rot_enabled = is_truthy(args[0])
            en = "true" if rot_enabled else "false"
            if rot_enabled and rot_speed is not None:
                lines.append(f"await xaos.setAutoRotate({en}, {rot_speed:.4f});")
            else:
                lines.append(f"await xaos.setAutoRotate({en});")
        elif cmd == "rotationspeed" and args:
            rot_speed = parse_float(args[0], 0.0)
            en = "true" if rot_enabled else "false"
            lines.append(f"await xaos.setAutoRotate({en}, {rot_speed:.4f});")
        elif cmd == "fastrotate" and args:
            en = "true" if is_truthy(args[0]) else "false"
            if is_truthy(args[0]) or not rot_enabled:
                lines.append(f'await xaos.setFilter("rotate", {en});')
        elif cmd == "maxiter" and args:
            mi = max(1, min(50000, parse_int(args[0], 1000)))
            lines.append(f"await xaos.setMaxIterations({mi});")
        elif cmd == "bailout" and args:
            b = max(0.0, parse_float(args[0], 4.0))
            lines.append(f"await xaos.setBailout({b});")
        elif cmd == "periodicity" and args:
            en = "true" if is_truthy(args[0]) else "false"
            lines.append(f"await xaos.setPeriodicity({en});")
        elif cmd == "range" and args:
            r = max(0, parse_int(args[0], 3))
            lines.append(f"await xaos.setSolidGuessRange({r});")
        elif cmd == "outcoloring" and args:
            idx = parse_int(args[0], 0)
            window = forms[max(0, f_idx - 6):min(len(forms), f_idx + 7)]
            has_tcolor_nearby = any(
                sym_str(wf[0]).lower() in ("outtcoloring", "intcoloring")
                or (sym_str(wf[0]).lower() == "incoloring" and len(wf) >= 2 and parse_int(wf[1], 0) == 10)
                for wf, _ in window
            )
            resolved = resolve_outcoloring_mode(idx, src_text, has_tcolor_nearby)
            if resolved is not None:
                lines.append(f'await xaos.setColoring({{ out: {js_str(resolved)} }});')
        elif cmd == "incoloring" and args:
            idx = parse_int(args[0], 0)
            if 0 <= idx < len(IN_MODES):
                lines.append(f'await xaos.setColoring({{ in: {js_str(IN_MODES[idx])} }});')
        elif cmd == "outtcoloring" and args:
            idx = max(0, min(13, parse_int(args[0], 1)))
            lines.append(f"await xaos.setColoring({{ outTrueColor: {idx} }});")
        elif cmd == "intcoloring" and args:
            idx = max(0, min(13, parse_int(args[0], 1)))
            lines.append(f"await xaos.setColoring({{ inTrueColor: {idx} }});")
        elif cmd == "palette" and len(args) >= 2:
            algo_num = parse_int(args[0], 1)
            seed_num = parse_int(args[1], 1) & 0xFFFFFFFF
            shift = parse_float(args[2], 0.0) if len(args) >= 3 else 0.0
            if algo_num == 0:
                lines.append(f"await xaos.setPalette({{ preset: 0, phase: {shift:.4f} }});")
            else:
                algo = PAL_ALGOS.get(algo_num, "xaos-0")
                lines.append(
                    f'await xaos.setPalette({{ algo: {js_str(algo)}, seed: {seed_num}, phase: {shift:.4f} }});'
                )
        elif cmd == "defaultpalette" and args:
            shift = parse_float(args[0], 0.0)
            lines.append(f"await xaos.setPalette({{ preset: 0, phase: {shift:.4f} }});")
        elif cmd == "cycling" and args:
            en = "true" if is_truthy(args[0]) else "false"
            lines.append(f"await xaos.setPalette({{ cycleEnabled: {en} }});")
        elif cmd == "cyclingspeed" and args:
            spd = max(-240.0, min(240.0, parse_float(args[0], 18.0)))
            lines.append(f"await xaos.setPalette({{ cycleSpeed: {spd:.4f} }});")
        elif cmd == "filter" and len(args) >= 2:
            fname = sym_str(args[0]).lower()
            en_b = is_truthy(args[1])
            if fname == "edge":
                edge1_on = en_b
                if edge1_on:
                    lines.append('await xaos.setFilter("edge", true);')
                elif edge2_on:
                    lines.append('await xaos.setFilter("edge2", true);')
                else:
                    lines.append('await xaos.setFilter("edge", false);')
            elif fname == "edge2":
                edge2_on = en_b
                if edge2_on:
                    lines.append('await xaos.setFilter("edge2", true);')
                elif edge1_on:
                    lines.append('await xaos.setFilter("edge", true);')
                else:
                    lines.append('await xaos.setFilter("edge2", false);')
            elif fname == "palette":
                en = "true" if en_b else "false"
                lines.append(f'await xaos.setFilter("palette", {en});')
            elif fname in FILTERS:
                fid, _ = FILTERS[fname]
                en = "true" if en_b else "false"
                lines.append(f'await xaos.setFilter({js_str(fid)}, {en});')
        elif cmd in ("usrform", "usrforminit"):
            # Setting a user formula also selects it, as in XaoS.
            upcoming = upcoming_user_formula(forms[f_idx:], user_formula)
            if not user_active or upcoming != user_formula:
                user_active = True
                user_formula = upcoming
                emit_user_formula()
        elif cmd == "zoomcenter" and len(args) >= 2:
            cx_s, cy_s = sym_str(args[0]), sym_str(args[1])
            lines.append(f'await xaos.setZoomCenter({js_str(cx_s)}, {js_str(cy_s)});')
        elif cmd == "zoom":
            lines.append("await xaos.setContinuousZoom(1);")
        elif cmd == "unzoom":
            lines.append("await xaos.setContinuousZoom(-1);")
        elif cmd == "stop":
            lines.append("await xaos.setContinuousZoom(0);")
        elif cmd == "maxstep" and args:
            # XaoS stores the step itself, 0.024 by default. `speedup` scales along with it.
            spd = max(0.05, min(16.0, parse_float(args[0], 0.024) / 0.024))
            lines.append(f"await xaos.setZoomSpeed({spd:.4f});")
        elif cmd == "letterspersec" and args:
            rate = max(1.0, min(200.0, parse_float(args[0], 15.0)))
            lines.append(f"overlay.setLettersPerSec({rate:.2f});")
        elif cmd == "usleep" and args:
            secs = max(0.0, min(30.0, parse_float(args[0], 0.0) / 1_000_000.0))
            if has_pending_morphs():
                flush_morphs_with_duration(f"{secs:.3f}")
            elif secs > 0.0:
                lines.append(f"await sleep({secs:.3f});")
        elif cmd == "textsleep":
            if has_pending_morphs():
                lines.append("{ const _td = overlay.textSleepDuration();")
                calls = build_morph_calls("_td")
                if len(calls) == 1:
                    lines.append(f"  await {calls[0]};")
                else:
                    lines.append("  await Promise.all([")
                    for c in calls:
                        lines.append(f"    {c},")
                    lines.append("  ]);")
                lines.append("}")
                clear_pending_morphs()
            else:
                lines.append("await overlay.textSleep();")
        elif cmd == "wait":
            if pending_view_morph is not None or pending_julia_morph is not None or pending_angle_morph is not None:
                flush_morphs_with_duration("0.0")
            lines.append("await xaos.waitComplete();")
        elif cmd == "textposition" and len(args) >= 2:
            al = sym_str(args[0]).lower()
            po = sym_str(args[1]).lower()
            if al in ("left", "center", "right"):
                text_align = al
            if po in ("top", "middle", "center", "bottom"):
                text_pos = "center" if po == "middle" else po
        elif cmd == "message" and args:
            key = sym_str(args[0])
            opts = f'pos: {js_str(text_pos)}, align: {js_str(text_align)}'
            if subtitle_color:
                opts += f', color: {js_str(subtitle_color)}'
            translations = catalogs.get(key)
            if translations:
                lines.append("overlay.setSubtitle({")
                for lang, val in translations.items():
                    lines.append(f"  {js_str(lang)}: {js_str(val)},")
                lines.append(f"}}, {{ {opts} }});")
            else:
                lines.append(f'overlay.setSubtitle({js_str(key)}, {{ {opts} }});')
        elif cmd == "text" and args:
            txt = sym_str(args[0])
            opts = f'pos: {js_str(text_pos)}, align: {js_str(text_align)}'
            if subtitle_color:
                opts += f', color: {js_str(subtitle_color)}'
            lines.append(f'overlay.setSubtitle({js_str(txt)}, {{ {opts} }});')
        elif cmd == "clearscreen":
            clear_line_state()
            lines.append("overlay.clearScreen();")
        elif cmd == "display":
            clear_line_state()
            lines.append("overlay.display();")
        elif cmd == "color" and args:
            c = sym_str(args[0]).lower()
            cur_color = {"white": "#f5f7fc", "black": "#101218", "red": "#ff7070"}.get(c, "#ffe182")
            subtitle_color = "#ff7070" if c == "red" else ("#f5f7fc" if c == "white" else None)
        elif cmd == "linekey" and args:
            curr_key = parse_int(args[0], 0)
        elif cmd == "line" and len(args) >= 5:
            mode = map_line_mode(sym_str(args[0]))
            c1, c2, c3, c4 = (format_line_coord(args[k], mode) for k in range(1, 5))
            vname = f"_ln{next_var_id}"
            next_var_id += 1
            line_vars[curr_key] = vname
            last_key = curr_key
            curr_key += 1
            lines.append(
                f'const {vname} = overlay.addLine({{ mode: {js_str(mode)}, x1: {c1}, y1: {c2}, x2: {c3}, y2: {c4}, color: {js_str(cur_color)} }});'
            )
        elif cmd == "morphlastline" and len(args) >= 5:
            if last_key is not None and last_key in line_vars:
                mode = map_line_mode(sym_str(args[0]))
                c1, c2, c3, c4 = (format_line_coord(args[k], mode) for k in range(1, 5))
                pending_line_morphs[line_vars[last_key]] = (mode, c1, c2, c3, c4, morph_easing)
        elif cmd == "morphline" and len(args) >= 5:
            if curr_key in line_vars:
                mode = map_line_mode(sym_str(args[0]))
                c1, c2, c3, c4 = (format_line_coord(args[k], mode) for k in range(1, 5))
                pending_line_morphs[line_vars[curr_key]] = (mode, c1, c2, c3, c4, morph_easing)
            curr_key += 1
        elif cmd == "clearlines":
            clear_line_state()
            lines.append("overlay.clearLines();")

    if has_pending_morphs():
        flush_morphs_with_duration("0.0")
    lines.append("overlay.display();")
    slug = safe_id(xaf_path.stem)
    title = nice_title(xaf_path.stem)
    return slug, title, "\n".join(lines) + "\n"


def load_existing_subtitle_translations() -> dict[str, dict[str, str]]:
    """Preserves all 29-language subtitle dicts already embedded in OUT_TUTORIALS/*.js."""
    preserved: dict[str, dict[str, str]] = {}
    if not OUT_TUTORIALS.exists():
        return preserved
    pattern = re.compile(r"overlay\.setSubtitle\(\{(\s*.*?)\},\s*\{", re.DOTALL)
    entry_re = re.compile(r'"([^"]+)"\s*:\s*("(?:\\.|[^"\\])*")')
    for js_file in sorted(OUT_TUTORIALS.glob("*.js")):
        text = js_file.read_text(encoding="utf-8")
        for m in pattern.finditer(text):
            d: dict[str, str] = {}
            for em in entry_re.finditer(m.group(1)):
                lang = em.group(1)
                try:
                    val = json.loads(em.group(2))
                except json.JSONDecodeError:
                    continue
                d[lang] = val
            en_val = d.get("en")
            if en_val and len(d) >= len(preserved.get(en_val, {})):
                preserved[en_val] = d
    return preserved


def main():
    # A missing optional upstream checkout must never empty the bundled assets.
    for directory, pattern in ((XAOS_EXAMPLES, "*/*.xpf"), (XAOS_TUTORIAL, "*.xaf"),
                               (XAOS_CATALOGS, "*.cat")):
        if not any(directory.glob(pattern)):
            raise SystemExit(f"No {pattern} files in {directory}. Check the local XaoS checkout.")
    OUT_EXAMPLES.mkdir(parents=True, exist_ok=True)
    OUT_TUTORIALS.mkdir(parents=True, exist_ok=True)

    # Preserve existing 29-language subtitle translations before cleaning tutorials.
    existing_subs = load_existing_subtitle_translations()

    # Clean previously generated files
    for p in OUT_EXAMPLES.glob("*.xaos.json"):
        p.unlink()
    for p in OUT_TUTORIALS.glob("*.js"):
        p.unlink()

    examples = []
    skipped = 0
    for path in sorted(XAOS_EXAMPLES.glob("*/*.xpf")):
        res = convert_example(path)
        if res is None:
            skipped += 1
            continue
        slug, title, author, content = res
        out_file = OUT_EXAMPLES / f"{slug}.xaos.json"
        out_file.write_text(content, encoding="utf-8")
        examples.append((slug, title, author, out_file.name))

    tutorial_groups = [
        ("intro", "An introduction to fractals", [
            ("fractal", "Whole story"),
            None,
            ("intro", "Introduction"),
            ("mset", "Mandelbrot set"),
            ("julia", "Julia set"),
            ("power", "Higher power Mandelbrots"),
            ("newton", "Newton's method"),
            ("barnsley", "Barnsley's formula"),
            ("phoenix", "Phoenix"),
            ("octo", "Octo"),
            ("magnet", "Magnet"),
        ]),
        ("features", "XaoS features overview", [
            ("features", "All features"),
            None,
            ("outcolor", "Outcoloring modes"),
            ("incolor", "Incoloring modes"),
            ("truecol", "True-color coloring modes"),
            ("filter", "Filters"),
            ("plane", "Planes"),
            ("anim", "Animations and position files"),
            ("pert", "Perturbation"),
            ("palette", "Random palettes"),
            ("other", "Other noteworthy features"),
        ]),
        ("fmath", "Math behind fractals", [
            ("fmath", "Whole story"),
            None,
            ("dimension", "The definition and fractal dimension"),
            ("escape", "Escape time fractals"),
        ]),
        ("otherf", "Other fractal types in XaoS", [
            ("otherfr", "Other fractal types in XaoS"),
            None,
            ("trice", "Triceratops and Catseye fractals"),
            ("fourfr", "Mandelbar, Lambda, Manowar and Spider"),
            ("classic", "Sierpinski Gasket, S.Carpet, Koch Snowflake"),
        ]),
        ("new", "What's new?", [
            ("new30", "What's new in 3.0?"),
            ("new40", "What's new in 4.0?"),
        ]),
    ]
    allowed_tutorials = {
        it[0]
        for _, _, items in tutorial_groups
        for it in items
        if it is not None
    }

    catalogs = load_catalogs()
    for key, trans in catalogs.items():
        en_text = trans.get("en")
        if en_text and en_text in existing_subs:
            merged = dict(trans)
            for lang, val in existing_subs[en_text].items():
                if lang not in merged:
                    merged[lang] = val
            catalogs[key] = merged

    tutorials = []
    for path in sorted(XAOS_TUTORIAL.glob("*.xaf")):
        if safe_id(path.stem) not in allowed_tutorials:
            continue
        slug, title, content = convert_tutorial(path, catalogs)
        out_file = OUT_TUTORIALS / f"{slug}.js"
        out_file.write_text(content, encoding="utf-8")
        tutorials.append((slug, title, "tutorial", out_file.name))

    rs = [
        "// SPDX-License-Identifier: GPL-2.0-or-later",
        "// Generated by tools/convert_xaos_assets.py — do not edit manually.",
        "",
        "/// Bundled converted XaoS example scene or tutorial script.",
        "#[derive(Clone, Copy, Debug)]",
        "pub struct BundledAsset {",
        "    pub id: &'static str,",
        "    pub title: &'static str,",
        "    pub category: &'static str,",
        "    pub content: &'static str,",
        "}",
        "",
        "pub static BUNDLED_TUTORIALS: &[BundledAsset] = &[",
    ]
    for slug, title, cat, fname in tutorials:
        rs.append("    BundledAsset {")
        rs.append(f'        id: {js_str(slug)},')
        rs.append(f'        title: {js_str(title)},')
        rs.append(f'        category: {js_str(cat)},')
        rs.append(f'        content: include_str!("../assets/tutorials/{fname}"),')
        rs.append("    },")
    rs.append("];")
    rs.append("")
    rs.append("pub static BUNDLED_EXAMPLES: &[BundledAsset] = &[")
    for slug, title, cat, fname in examples:
        rs.append("    BundledAsset {")
        rs.append(f'        id: {js_str(slug)},')
        rs.append(f'        title: {js_str(title)},')
        rs.append(f'        category: {js_str(cat)},')
        rs.append(f'        content: include_str!("../assets/examples/{fname}"),')
        rs.append("    },")
    rs.append("];")
    rs.append("")
    rs.append("/// Entry inside a [`TutorialMenuGroup`] matching original XaoS `Help → Tutorials`.")
    rs.append("#[derive(Clone, Copy, Debug)]")
    rs.append("pub enum TutorialMenuEntry {")
    rs.append("    Separator,")
    rs.append("    Item { id: &'static str, title: &'static str },")
    rs.append("}")
    rs.append("")
    rs.append("/// Submenu group matching `XaoS/src/ui-hlp/menu.cpp` lines 1438–1487 verbatim.")
    rs.append("#[derive(Clone, Copy, Debug)]")
    rs.append("pub struct TutorialMenuGroup {")
    rs.append("    pub id: &'static str,")
    rs.append("    pub title: &'static str,")
    rs.append("    pub items: &'static [TutorialMenuEntry],")
    rs.append("}")
    rs.append("")
    rs.append("pub static TUTORIAL_MENU_GROUPS: &[TutorialMenuGroup] = &[")
    for gid, gtitle, items in tutorial_groups:
        rs.append("    TutorialMenuGroup {")
        rs.append(f'        id: {js_str(gid)},')
        rs.append(f'        title: {js_str(gtitle)},')
        rs.append("        items: &[")
        for it in items:
            if it is None:
                rs.append("            TutorialMenuEntry::Separator,")
            else:
                iid, ititle = it
                rs.append(f'            TutorialMenuEntry::Item {{ id: {js_str(iid)}, title: {js_str(ititle)} }},')
        rs.append("        ],")
        rs.append("    },")
    rs.append("];")
    rs.append("")
    rs.append("pub fn find_bundled_tutorial(id: &str) -> Option<&'static BundledAsset> {")
    rs.append("    BUNDLED_TUTORIALS.iter().find(|t| t.id == id)")
    rs.append("}")
    rs.append("")
    rs.append("pub fn find_tutorial_menu_title(id: &str) -> Option<&'static str> {")
    rs.append("    for group in TUTORIAL_MENU_GROUPS {")
    rs.append("        for entry in group.items {")
    rs.append("            if let TutorialMenuEntry::Item { id: eid, title } = *entry {")
    rs.append("                if eid == id {")
    rs.append("                    return Some(title);")
    rs.append("                }")
    rs.append("            }")
    rs.append("        }")
    rs.append("    }")
    rs.append("    None")
    rs.append("}")
    rs.append("")
    rs.append("#[cfg(test)]")
    rs.append("mod tests {")
    rs.append("    use super::*;")
    rs.append("    use xaos_core::scene::SceneFile;")
    rs.append("")
    rs.append("    #[test]")
    rs.append("    fn all_tutorial_menu_entries_resolve_to_bundled_scripts() {")
    rs.append("        let mut count = 0usize;")
    rs.append("        for group in TUTORIAL_MENU_GROUPS {")
    rs.append("            for entry in group.items {")
    rs.append("                if let TutorialMenuEntry::Item { id, .. } = *entry {")
    rs.append('                    assert!(find_bundled_tutorial(id).is_some(), "tutorial menu entry \'{id}\' missing");')
    rs.append("                    count += 1;")
    rs.append("                }")
    rs.append("            }")
    rs.append("        }")
    rs.append("        assert_eq!(count, 29);")
    rs.append("    }")
    rs.append("")
    rs.append("    #[test]")
    rs.append("    fn all_bundled_examples_decode_cleanly() {")
    rs.append("        assert!(!BUNDLED_EXAMPLES.is_empty());")
    rs.append("        for ex in BUNDLED_EXAMPLES {")
    rs.append('            SceneFile::from_json(ex.content).unwrap_or_else(|e| panic!("example {} failed: {e}", ex.id));')
    rs.append("        }")
    rs.append("    }")
    rs.append("")
    rs.append("    #[test]")
    rs.append("    fn bundled_examples_preserve_xaos_palette_and_coloring_defaults() {")
    rs.append("        use xaos_core::palette::{OutColorMode, PaletteAlgorithm};")
    rs.append('        let zsig = BUNDLED_EXAMPLES.iter().find(|e| e.id == "zskovacs_zsigapro").expect("zsigapro exists");')
    rs.append('        let scene = SceneFile::from_json(zsig.content).expect("zsigapro parses");')
    rs.append("        assert_eq!(scene.state.calculation.bailout_radius_sq, 4.0);")
    rs.append("        assert_eq!(scene.state.palette.coloring.out_mode, OutColorMode::IterPlusImag);")
    rs.append("        assert_eq!(scene.state.palette.procedural_seed, Some((1034201341, PaletteAlgorithm::Xaos0)));")
    rs.append("        assert!(scene.state.filters.rotate.enabled);")
    rs.append('        let spiral = BUNDLED_EXAMPLES.iter().find(|e| e.id == "hubicka_spiral").expect("spiral exists");')
    rs.append('        let sp = SceneFile::from_json(spiral.content).expect("spiral parses");')
    rs.append("        assert_eq!(sp.state.palette.coloring.out_mode, OutColorMode::Iter);")
    rs.append("        assert_eq!(sp.state.calculation.manual_max_iterations, Some(590));")
    rs.append('        let o0 = BUNDLED_EXAMPLES.iter().find(|e| e.id == "0rfelyus_0rfel1").expect("0rfel1 exists");')
    rs.append('        let s0 = SceneFile::from_json(o0.content).expect("0rfel1 parses");')
    rs.append("        assert_eq!(s0.state.palette.coloring.out_mode, OutColorMode::Iter);")
    rs.append("        assert_eq!(s0.state.calculation.manual_max_iterations, Some(170));")
    rs.append("    }")
    rs.append("")
    rs.append("    #[test]")
    rs.append('    #[cfg(feature = "scripting")]')
    rs.append("    fn all_tutorial_menu_entries_load_and_step_without_errors() {")
    rs.append("        use xaos_core::nav::SessionController;")
    rs.append("        use xaos_core::overlay::OverlayScene;")
    rs.append("        use crate::i18n::Localizer;")
    rs.append("        use crate::scripting::ScriptRuntime;")
    rs.append('        let loc = Localizer::for_locale("en-US");')
    rs.append("        for group in TUTORIAL_MENU_GROUPS {")
    rs.append("            for entry in group.items {")
    rs.append("                if let TutorialMenuEntry::Item { id, .. } = *entry {")
    rs.append('                    let tut = find_bundled_tutorial(id).expect("tutorial exists");')
    rs.append("                    let mut rt = ScriptRuntime::new();")
    rs.append("                    let mut session = SessionController::new();")
    rs.append("                    let mut overlay = OverlayScene::new();")
    rs.append('                    rt.load_script(tut.title, tut.content, &mut session, &mut overlay, &loc).unwrap_or_else(|e| panic!("tutorial {id} failed: {e}"));')
    rs.append('                    assert!(rt.last_error().is_none(), "tutorial {id} startup error: {:?}", rt.last_error());')
    rs.append("                    for _ in 0..5 {")
    rs.append("                        rt.tick(0.1, &mut session, &mut overlay, &loc, true);")
    rs.append("                    }")
    rs.append('                    assert!(rt.last_error().is_none(), "tutorial {id} runtime error: {:?}", rt.last_error());')
    rs.append("                }")
    rs.append("            }")
    rs.append("        }")
    rs.append("    }")
    rs.append("")
    rs.append("    #[test]")
    rs.append('    #[cfg(feature = "scripting")]')
    rs.append("    fn new40_zoom_keeps_pace_with_its_recorded_views() {")
    rs.append("        use xaos_core::nav::SessionController;")
    rs.append("        use xaos_core::overlay::OverlayScene;")
    rs.append("        use crate::i18n::Localizer;")
    rs.append("        use crate::scripting::ScriptRuntime;")
    rs.append('        let loc = Localizer::for_locale("en-US");')
    rs.append('        let tutorial = find_bundled_tutorial("new40").expect("new40 exists");')
    rs.append("        for fps in [30.0, 60.0] {")
    rs.append("            let mut rt = ScriptRuntime::new();")
    rs.append("            let mut session = SessionController::new();")
    rs.append("            let mut overlay = OverlayScene::new();")
    rs.append('            rt.load_script(tutorial.title, tutorial.content, &mut session, &mut overlay, &loc).expect("new40 loads");')
    rs.append("            let mut span = session.state().viewport.span_x;")
    rs.append("            let mut zoomed = false;")
    rs.append("            while rt.tick(1.0 / fps, &mut session, &mut overlay, &loc, true) {")
    rs.append("                let next = session.state().viewport.span_x;")
    rs.append("                // The zoom starts from a span of 5. A recorded view that disagrees with it")
    rs.append("                // shows up as a jump, outward if the zoom is too fast.")
    rs.append("                if zoomed {")
    rs.append("                    let change = (next / span).ln();")
    rs.append('                    assert!((-0.04..0.005).contains(&change), "{fps} fps: jumped by {change} at span {span:e}");')
    rs.append("                }")
    rs.append("                zoomed |= next == 5.0;")
    rs.append("                span = next;")
    rs.append("            }")
    rs.append('            assert!(zoomed && span < 1.3e-10, "{fps} fps: ended at {span:e}");')
    rs.append("        }")
    rs.append("    }")
    rs.append("")
    rs.append("    #[test]")
    rs.append('    #[cfg(feature = "scripting")]')
    rs.append("    fn intro_and_mset_fidelity() {")
    rs.append("        use xaos_core::nav::SessionController;")
    rs.append("        use xaos_core::overlay::OverlayScene;")
    rs.append("        use crate::i18n::Localizer;")
    rs.append("        use crate::scripting::ScriptRuntime;")
    rs.append('        let loc = Localizer::for_locale("en-US");')
    rs.append('        let intro = find_bundled_tutorial("intro").expect("intro exists");')
    rs.append("        let mut rt = ScriptRuntime::new();")
    rs.append("        let mut session = SessionController::new();")
    rs.append("        let mut overlay = OverlayScene::new();")
    rs.append("        rt.load_script(intro.title, intro.content, &mut session, &mut overlay, &loc).expect(\"intro loads\");")
    rs.append("        assert!(overlay.screen_blanked, \"intro must blank screen on keys card\");")
    rs.append("        for _ in 0..40 { rt.tick(0.5, &mut session, &mut overlay, &loc, true); }")
    rs.append("        assert!(overlay.screen_blanked, \"intro must blank screen on fractal title card\");")
    rs.append("        assert_eq!(session.state().calculation.manual_max_iterations, Some(7), \"intro starts Barnsley at 7 iters\");")
    rs.append("        assert_eq!(session.effective_max_iterations(), 7);")
    rs.append('        let mset = find_bundled_tutorial("mset").expect("mset exists");')
    rs.append("        let mut rt2 = ScriptRuntime::new();")
    rs.append("        let mut s2 = SessionController::new();")
    rs.append("        let mut o2 = OverlayScene::new();")
    rs.append("        rt2.load_script(mset.title, mset.content, &mut s2, &mut o2, &loc).expect(\"mset loads\");")
    rs.append('        assert!(mset.content.contains("setMaxIterations(1)"), "mset must step from 1 iteration");')
    rs.append('        assert!(mset.content.contains("setFilter(\\"edge\\", true)"), "mset must enable edge filter");')
    rs.append("    }")
    rs.append("")
    rs.append("    #[test]")
    rs.append("    fn outcoloring_10_distinguishes_smoothlog_from_legacy_truecolor() {")
    rs.append("        use xaos_core::palette::OutColorMode;")
    rs.append('        let outcolor = find_bundled_tutorial("outcolor").expect("outcolor exists");')
    rs.append('        assert!(outcolor.content.contains("out: \\"smoothlog\\""), "outnew.xhf (included by outcolor.xaf) must convert outcoloring 10 to smoothlog");')
    rs.append('        assert!(outcolor.content.contains("out: \\"truecolor\\""), "outcolor.xaf legacy outcoloring 10 must map to truecolor");')
    rs.append('        let features = find_bundled_tutorial("features").expect("features exists");')
    rs.append('        assert!(features.content.contains("out: \\"smoothlog\\""), "outnew.xhf (included by features.xaf) must convert outcoloring 10 to smoothlog");')
    rs.append('        assert!(features.content.contains("out: \\"truecolor\\""), "features.xaf (pert/truecol) legacy outcoloring 10 must map to truecolor");')
    rs.append('        let tc1 = BUNDLED_EXAMPLES.iter().find(|e| e.id == "hubicka_truecol1").expect("hubicka_truecol1 exists");')
    rs.append('        let tc1_scene = SceneFile::from_json(tc1.content).expect("hubicka_truecol1 parses");')
    rs.append("        assert_eq!(tc1_scene.state.palette.coloring.out_mode, OutColorMode::TrueColor);")
    rs.append('        let other = find_bundled_tutorial("other").expect("other exists");')
    rs.append('        assert!(other.content.contains("setBailout(0.4)"), "other.xaf must preserve sub-4 bailout values");')
    rs.append('        let trice = find_bundled_tutorial("trice").expect("trice exists");')
    rs.append('        assert!(trice.content.contains("setBailout(1.0)"), "trice.xaf must preserve bailout 1.0");')
    rs.append("    }")
    rs.append("")
    rs.append("    #[test]")
    rs.append("    fn bundled_examples_honor_xaos_formula_default_julia_mode_and_seeds() {")
    rs.append("        use xaos_core::fractal::{FormulaId, FractalMode, PlaneTransform};")
    rs.append("        use xaos_core::palette::OutColorMode;")
    rs.append('        let lk = BUNDLED_EXAMPLES.iter().find(|e| e.id == "zskovacs_light_kovzsi").expect("light_kovzsi exists");')
    rs.append('        let lk_scene = SceneFile::from_json(lk.content).expect("light_kovzsi parses");')
    rs.append("        assert_eq!(lk_scene.state.formula, FormulaId::Barnsley);")
    rs.append("        assert_eq!(lk_scene.state.plane, PlaneTransform::InvMu);")
    rs.append("        assert_eq!(lk_scene.state.palette.coloring.out_mode, OutColorMode::IterPlusReal);")
    rs.append("        assert_eq!(lk_scene.state.calculation.bailout_radius_sq, 4.0);")
    rs.append("        match &lk_scene.state.mode {")
    rs.append("            FractalMode::Julia { seed_re, seed_im } => {")
    rs.append("                assert!((seed_re.to_f64() - 1.0485101744186047).abs() < 1e-12);")
    rs.append("                assert!((seed_im.to_f64() - (-0.04166666666666667)).abs() < 1e-12);")
    rs.append("            }")
    rs.append('            FractalMode::Parameter => panic!("light_kovzsi must be Julia mode"),')
    rs.append("        }")
    rs.append('        let b9 = BUNDLED_EXAMPLES.iter().find(|e| e.id == "hubicka_barnsl9").expect("barnsl9 exists");')
    rs.append('        let b9_scene = SceneFile::from_json(b9.content).expect("barnsl9 parses");')
    rs.append("        assert!(!b9_scene.state.mode.is_julia(), \"barnsl9 has explicit (julia #f)\");")
    rs.append('        let d7 = BUNDLED_EXAMPLES.iter().find(|e| e.id == "hubicka_3d7").expect("3d7 exists");')
    rs.append('        let d7_scene = SceneFile::from_json(d7.content).expect("3d7 parses");')
    rs.append("        match &d7_scene.state.mode {")
    rs.append("            FractalMode::Julia { seed_re, seed_im } => {")
    rs.append("                assert!((seed_re.to_f64() - 0.56667).abs() < 1e-6);")
    rs.append("                assert!((seed_im.to_f64() - (-0.5)).abs() < 1e-6);")
    rs.append("            }")
    rs.append('            FractalMode::Parameter => panic!("3d7 (phoenix) must default to Julia mode"),')
    rs.append("        }")
    rs.append('        let cig = BUNDLED_EXAMPLES.iter().find(|e| e.id == "rezocrypt_cigarettes").expect("cigarettes exists");')
    rs.append('        let cig_scene = SceneFile::from_json(cig.content).expect("cigarettes parses");')
    rs.append("        match &cig_scene.state.mode {")
    rs.append("            FractalMode::Julia { seed_re, seed_im } => {")
    rs.append("                assert!((seed_re.to_f64() - 1.0).abs() < 1e-9);")
    rs.append("                assert!((seed_im.to_f64() - 0.0).abs() < 1e-9);")
    rs.append("            }")
    rs.append('            FractalMode::Parameter => panic!("cigarettes (beryl) must default to Julia mode"),')
    rs.append("        }")
    rs.append("    }")
    rs.append("")
    rs.append("    #[test]")
    rs.append("    fn bundled_user_formulas_compile_and_draw_something() {")
    rs.append("        use xaos_core::fractal::FormulaEvaluator;")
    rs.append("        let mut found = 0;")
    rs.append("        for example in BUNDLED_EXAMPLES {")
    rs.append("            let state = SceneFile::from_json(example.content).unwrap().state;")
    rs.append("            if state.formula.as_user().is_none() {")
    rs.append("                continue;")
    rs.append("            }")
    rs.append("            found += 1;")
    rs.append("            let mut spec = state.fractal_spec();")
    rs.append("            spec.max_iterations = spec.max_iterations.min(100);")
    rs.append("            let evaluator = FormulaEvaluator::from_spec(&spec, 0.0);")
    rs.append("            let rect = state.viewport.complex_rect(16, 16);")
    rs.append("            let (x, y) = (rect.origin_x.to_f64(), rect.origin_y.to_f64());")
    rs.append("            let mut counts: Vec<u32> = (0..256)")
    rs.append("                .filter_map(|i| {")
    rs.append("                    let x = x + rect.half_width * (f64::from(i % 16) / 8.0 - 1.0);")
    rs.append("                    let y = y + rect.half_height * (f64::from(i / 16) / 8.0 - 1.0);")
    rs.append("                    let (x, y) = spec.plane.apply(x, y)?;")
    rs.append("                    Some(evaluator.evaluate_sample(x, y, false).iter)")
    rs.append("                })")
    rs.append("                .collect();")
    rs.append("            counts.sort_unstable();")
    rs.append("            counts.dedup();")
    rs.append('            assert!(counts.len() >= 4, "{} is almost blank: {counts:?}", example.id);')
    rs.append("        }")
    rs.append("        assert_eq!(found, 14);")
    rs.append('        let new40 = find_bundled_tutorial("new40").expect("new40 exists");')
    rs.append('        assert!(new40.content.contains(r#"setUserFormula("z+(1/z)*(-1)^n", { initial: "z" })"#));')
    rs.append("    }")
    rs.append("}")
    rs.append("")

    OUT_RS.write_text("\n".join(rs), encoding="utf-8")
    print(f"Converted {len(examples)} examples ({skipped} skipped as unsupported), {len(tutorials)} tutorials")


if __name__ == "__main__":
    main()
