#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-2.0-or-later
#
# Lists the example positions that are bundled into xaos-desktop, with the titles and authors
# of the XaoS .xpf files they come from.

import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
XAOS_EXAMPLES = ROOT / "XaoS" / "examples"
OUT_EXAMPLES = ROOT / "crates" / "xaos-desktop" / "assets" / "examples"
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


def convert_example(xpf_path: Path):
    text = xpf_path.read_text(encoding="latin-1", errors="ignore")
    forms = parse_sexprs(text)
    if any(isinstance(f[0], str) and f[0] == "usrform" for f in forms):
        return None  # Custom formula expressions need the user formula compiler

    formula = "mandel"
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


def main():
    # A missing optional upstream checkout must never empty the bundled assets.
    if not any(XAOS_EXAMPLES.glob("*/*.xpf")):
        raise SystemExit(f"No *.xpf files in {XAOS_EXAMPLES}. Check the local XaoS checkout.")

    examples = []
    skipped = 0
    for path in sorted(XAOS_EXAMPLES.glob("*/*.xpf")):
        res = convert_example(path)
        if res is None:
            skipped += 1
            continue
        slug, title, author, _ = res
        # The examples were converted to the current format once and are kept as they are. The
        # importer in the application will replace this script.
        out_file = OUT_EXAMPLES / f"{slug}.xaos"
        if not out_file.is_file():
            raise SystemExit(f"{out_file} is missing")
        examples.append((slug, title, author, out_file.name))

    rs = [
        "// SPDX-License-Identifier: GPL-2.0-or-later",
        "// Generated by tools/convert_xaos_assets.py — do not edit manually.",
        "",
        "/// Bundled XaoS example scene.",
        "#[derive(Clone, Copy, Debug)]",
        "pub struct BundledAsset {",
        "    pub id: &'static str,",
        "    pub title: &'static str,",
        "    pub category: &'static str,",
        "    pub content: &'static str,",
        "}",
        "",
    ]
    rs.append("pub static BUNDLED_EXAMPLES: &[BundledAsset] = &[")
    for slug, title, cat, fname in examples:
        rs.append("    BundledAsset {")
        rs.append(f'        id: {json.dumps(slug)},')
        rs.append(f'        title: {json.dumps(title)},')
        rs.append(f'        category: {json.dumps(cat)},')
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
    rs.append("    fn legacy_outcoloring_10_is_truecolor() {")
    rs.append("        use xaos_core::palette::OutColorMode;")
    rs.append('        let tc1 = BUNDLED_EXAMPLES.iter().find(|e| e.id == "hubicka_truecol1").expect("hubicka_truecol1 exists");')
    rs.append('        let tc1_scene = SceneFile::from_json(tc1.content).expect("hubicka_truecol1 parses");')
    rs.append("        assert_eq!(tc1_scene.state.palette.coloring.out_mode, OutColorMode::TrueColor);")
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
    rs.append("}")
    rs.append("")

    OUT_RS.write_text("\n".join(rs), encoding="utf-8")
    print(f"Listed {len(examples)} examples ({skipped} skipped usrform/unsupported)")


if __name__ == "__main__":
    main()
