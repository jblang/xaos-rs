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
    "truecolor",
]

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


def convert_example(xpf_path: Path):
    text = xpf_path.read_text(encoding="latin-1", errors="ignore")
    forms = parse_sexprs(text)
    if any(isinstance(f[0], str) and f[0] == "usrform" for f in forms):
        return None  # Custom formula expressions are Plan 08

    formula = "mandel"
    plane = "mu"
    mode = "parameter"
    julia_seed = None
    x_s, y_s, span_x, span_y = "-0.75", "0", 2.5, 2.5
    angle = 0.0
    max_iter = None
    bailout = 256.0
    out_mode = "smooth"
    in_mode = "zero"
    out_tc = 1
    in_tc = 1
    pal_preset = 0
    proc_seed = None
    proc_algo = None
    phase = 0.0
    cycle_enabled = False
    cycle_speed = 18.0
    filters_map = {}

    for f in forms:
        cmd = sym_str(f[0]).lower()
        args = f[1:]
        if cmd == "formula" and args:
            fn = sym_str(args[0]).lower()
            if fn in FORMULAS:
                formula = FORMULAS[fn]
            else:
                return None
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
            max_iter = max(64, min(50000, parse_int(args[0], 1000)))
        elif cmd == "bailout" and args:
            bailout = max(4.0, parse_float(args[0], 256.0))
        elif cmd == "outcoloring" and args:
            idx = parse_int(args[0], 0)
            if 0 <= idx < len(OUT_MODES):
                out_mode = OUT_MODES[idx]
        elif cmd == "incoloring" and args:
            idx = parse_int(args[0], 0)
            if 0 <= idx < len(IN_MODES):
                in_mode = IN_MODES[idx]
        elif cmd == "outtcoloring" and args:
            out_tc = max(0, min(13, parse_int(args[0], 1)))
        elif cmd == "intcoloring" and args:
            in_tc = max(0, min(13, parse_int(args[0], 1)))
        elif cmd == "palette" and len(args) >= 2:
            algo_num = parse_int(args[0], 1)
            seed_num = parse_int(args[1], 1) & 0xFFFFFFFF
            shift = parse_float(args[2], 0.0) if len(args) >= 3 else 0.0
            proc_algo = PAL_ALGOS.get(algo_num, "xaos-0")
            proc_seed = seed_num
            phase = shift
        elif cmd == "defaultpalette" and args:
            proc_seed = None
            proc_algo = None
            pal_preset = max(0, parse_int(args[0], 0)) % 8
        elif cmd == "cycling" and args:
            cycle_enabled = is_truthy(args[0])
        elif cmd == "cyclingspeed" and args:
            cycle_speed = max(-240.0, min(240.0, parse_float(args[0], 18.0)))
        elif cmd == "filter" and len(args) >= 2:
            fname = sym_str(args[0]).lower()
            if fname in FILTERS:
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
            "mode": mode if julia_seed else "parameter",
            "plane": plane,
            "z0_offset": [0.0, 0.0],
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
            "periodicity": True,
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
    if mode == "julia" and julia_seed:
        scene["formula"]["julia_seed"] = julia_seed
    if abs(span_y - span_x) > span_x * 1e-12:
        scene["view"]["span_y"] = span_y
    if max_iter is not None:
        scene["calculation"]["max_iterations"] = max_iter
    if proc_seed is not None and proc_algo is not None:
        scene["coloring"]["palette"]["procedural_seed"] = proc_seed
        scene["coloring"]["palette"]["procedural_algo"] = proc_algo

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
            out.append(f)
    seen.discard(key)
    return out


def js_str(s: str) -> str:
    return json.dumps(s, ensure_ascii=False)


def convert_tutorial(xaf_path: Path):
    forms = expand_xaf_forms(xaf_path, set())
    lines = [
        f"// Converted from XaoS tutorial/{xaf_path.name}",
        "// SPDX-License-Identifier: GPL-2.0-or-later",
        "",
    ]
    text_pos = "bottom"
    text_align = "center"
    has_line = False
    line_idx = 0
    in_julia = False
    cur_color = "#ffe182"

    for f in forms:
        cmd = sym_str(f[0]).lower()
        args = f[1:]
        if cmd == "formula" and args:
            fn = sym_str(args[0]).lower()
            if fn in FORMULAS:
                lines.append(f'await xaos.setFormula({js_str(FORMULAS[fn])});')
        elif cmd == "plane" and args:
            idx = parse_int(args[0], 0)
            if 0 <= idx < len(PLANES):
                lines.append(f'await xaos.setPlane({js_str(PLANES[idx])});')
        elif cmd == "julia" and args:
            in_julia = is_truthy(args[0])
            if not in_julia:
                lines.append("await xaos.setParameterMode();")
        elif cmd == "juliaseed" and len(args) >= 2:
            re_s, im_s = sym_str(args[0]), sym_str(args[1])
            if in_julia:
                lines.append(f'await xaos.setJuliaSeed({{ re: {js_str(re_s)}, im: {js_str(im_s)} }});')
        elif cmd == "morphjulia" and len(args) >= 2:
            re_s, im_s = sym_str(args[0]), sym_str(args[1])
            lines.append(
                f'await xaos.morphJulia({{ re: {js_str(re_s)}, im: {js_str(im_s)} }}, {{ duration: 2.0, easing: ease.smoothInOut }});'
            )
        elif cmd == "view" and len(args) >= 4:
            x_s, y_s = sym_str(args[0]), sym_str(args[1])
            sx = max(1e-250, min(1e6, abs(parse_float(args[2], 2.5))))
            sy = max(1e-250, min(1e6, abs(parse_float(args[3], sx))))
            if abs(sy - sx) > sx * 1e-12:
                lines.append(f'await xaos.setView({{ x: {js_str(x_s)}, y: {js_str(y_s)}, span: {sx:.12e}, spanY: {sy:.12e} }});')
            else:
                lines.append(f'await xaos.setView({{ x: {js_str(x_s)}, y: {js_str(y_s)}, span: {sx:.12e} }});')
        elif cmd == "morphview" and len(args) >= 4:
            x_s, y_s = sym_str(args[0]), sym_str(args[1])
            sx = max(1e-250, min(1e6, abs(parse_float(args[2], 2.5))))
            sy = max(1e-250, min(1e6, abs(parse_float(args[3], sx))))
            lines.append(
                f'await xaos.morphView({{ x: {js_str(x_s)}, y: {js_str(y_s)}, span: {sx:.12e} }}, {{ duration: 2.5, easing: ease.smoothInOut }});'
            )
        elif cmd == "angle" and args:
            deg = parse_float(args[0], 0.0)
            lines.append(f"await xaos.setAngle({deg:.4f});")
        elif cmd == "morphangle" and args:
            deg = parse_float(args[0], 0.0)
            lines.append(f"await xaos.morphAngle({deg:.4f}, {{ duration: 2.0, easing: ease.smoothInOut }});")
        elif cmd == "maxiter" and args:
            mi = max(64, min(50000, parse_int(args[0], 1000)))
            lines.append(f"await xaos.setMaxIterations({mi});")
        elif cmd == "outcoloring" and args:
            idx = parse_int(args[0], 0)
            if 0 <= idx < len(OUT_MODES):
                lines.append(f'await xaos.setColoring({{ out: {js_str(OUT_MODES[idx])} }});')
        elif cmd == "incoloring" and args:
            idx = parse_int(args[0], 0)
            if 0 <= idx < len(IN_MODES):
                lines.append(f'await xaos.setColoring({{ in: {js_str(IN_MODES[idx])} }});')
        elif cmd == "defaultpalette" and args:
            idx = max(0, parse_int(args[0], 0)) % 8
            lines.append(f"await xaos.setPalette({{ preset: {idx} }});")
        elif cmd == "filter" and len(args) >= 2:
            fname = sym_str(args[0]).lower()
            if fname in FILTERS:
                fid, _ = FILTERS[fname]
                en = "true" if is_truthy(args[1]) else "false"
                lines.append(f'await xaos.setFilter({js_str(fid)}, {en});')
        elif cmd == "usleep" and args:
            secs = max(0.0, min(10.0, parse_float(args[0], 0.0) / 1_000_000.0))
            if secs >= 0.05:
                lines.append(f"await sleep({secs:.3f});")
        elif cmd == "textsleep":
            lines.append("await sleep(2.5);")
        elif cmd == "wait":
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
            ftl_key = f"cat-{key}"
            lines.append(
                f'overlay.setSubtitle(t({js_str(ftl_key)}), {{ pos: {js_str(text_pos)}, align: {js_str(text_align)} }});'
            )
        elif cmd == "text" and args:
            txt = sym_str(args[0])
            lines.append(
                f'overlay.setSubtitle({js_str(txt)}, {{ pos: {js_str(text_pos)}, align: {js_str(text_align)} }});'
            )
        elif cmd == "clearscreen":
            lines.append("overlay.clearSubtitle();")
        elif cmd == "color" and args:
            c = sym_str(args[0]).lower()
            cur_color = {"white": "#f5f7fc", "black": "#101218", "red": "#ff7070"}.get(c, "#ffe182")
        elif cmd == "line" and len(args) >= 5:
            mode = sym_str(args[0]).lower()
            if mode not in ("screen", "window", "complex"):
                mode = "screen"
            x1, y1, x2, y2 = (parse_float(args[k], 0.0) for k in range(1, 5))
            line_idx += 1
            lines.append(
                f'var _ln = overlay.addLine({{ mode: {js_str(mode)}, x1: {x1}, y1: {y1}, x2: {x2}, y2: {y2}, color: {js_str(cur_color)} }});'
            )
            has_line = True
        elif cmd == "morphlastline" and len(args) >= 5 and has_line:
            mode = sym_str(args[0]).lower()
            if mode not in ("screen", "window", "complex"):
                mode = "screen"
            x1, y1, x2, y2 = (parse_float(args[k], 0.0) for k in range(1, 5))
            lines.append(
                f'await _ln.morphTo({{ mode: {js_str(mode)}, x1: {x1}, y1: {y1}, x2: {x2}, y2: {y2} }}, {{ duration: 0.6 }});'
            )
        elif cmd == "clearlines":
            lines.append("overlay.clearLines();")
            has_line = False
        elif cmd == "initstate":
            lines.append("await xaos.reset();")

    lines.append("overlay.clearSubtitle();")
    lines.append("overlay.clearLines();")
    slug = safe_id(xaf_path.stem)
    title = nice_title(xaf_path.stem)
    return slug, title, "\n".join(lines) + "\n"


def main():
    OUT_EXAMPLES.mkdir(parents=True, exist_ok=True)
    OUT_TUTORIALS.mkdir(parents=True, exist_ok=True)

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

    tutorials = []
    for path in sorted(XAOS_TUTORIAL.glob("*.xaf")):
        slug, title, content = convert_tutorial(path)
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
    rs.append("#[cfg(test)]")
    rs.append("mod tests {")
    rs.append("    use super::*;")
    rs.append("    use xaos_core::scene::SceneFile;")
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
    rs.append("    fn key_bundled_tutorials_load_and_step_in_script_runtime() {")
    rs.append("        use xaos_core::nav::SessionController;")
    rs.append("        use xaos_core::overlay::OverlayScene;")
    rs.append("        use crate::i18n::Localizer;")
    rs.append("        use crate::scripting::ScriptRuntime;")
    rs.append('        let loc = Localizer::for_locale("en-US");')
    rs.append('        for id in ["mset", "julia", "intro"] {')
    rs.append("            let tut = BUNDLED_TUTORIALS.iter().find(|t| t.id == id).expect(\"tutorial exists\");")
    rs.append("            let mut rt = ScriptRuntime::new();")
    rs.append("            let mut session = SessionController::new();")
    rs.append("            let mut overlay = OverlayScene::new();")
    rs.append('            rt.load_script(tut.title, tut.content, &mut session, &mut overlay, &loc).unwrap_or_else(|e| panic!("tutorial {id} failed: {e}"));')
    rs.append("            for _ in 0..5 {")
    rs.append("                rt.tick(0.1, &mut session, &mut overlay, &loc, true);")
    rs.append("            }")
    rs.append("        }")
    rs.append("    }")
    rs.append("}")
    rs.append("")

    OUT_RS.write_text("\n".join(rs), encoding="utf-8")
    print(f"Converted {len(examples)} examples ({skipped} skipped usrform/unsupported), {len(tutorials)} tutorials")


if __name__ == "__main__":
    main()
