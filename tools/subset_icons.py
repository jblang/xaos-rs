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

"""Make the small icon font of the GUI from Google's Material Symbols.

Keeps only the icons whose codes are in crates/xaos-gui/src/gui/icons.rs. Needs fontTools:

  python3 tools/subset_icons.py 'MaterialSymbolsRounded[FILL,GRAD,opsz,wght].ttf'
"""

import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

GUI = Path(__file__).resolve().parent.parent / "crates" / "xaos-gui"
# Filled and drawn for small sizes, because the icons are as small as text.
STYLE = {"FILL": 1, "GRAD": 0, "opsz": 20, "wght": 400}


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    source = (GUI / "src" / "gui" / "icons.rs").read_text(encoding="utf-8")
    codes = re.findall(r'^pub const \w+: &str = "\\u\{(\w+)\}"', source, re.MULTILINE)
    codes = {int(code, 16) for code in codes}

    font = TTFont(sys.argv[1], recalcTimestamp=False)
    missing = codes - set(font.getBestCmap())
    if missing:
        sys.exit("Not in the font: " + ", ".join(f"U+{code:X}" for code in sorted(missing)))

    # Subsetting first makes the second step fast.
    options = subset.Options(layout_features=[], hinting=False, glyph_names=False)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codes)
    subsetter.subset(font)
    outlines = instancer.instantiateVariableFont(font, STYLE | {"FILL": 0})
    font = instancer.instantiateVariableFont(font, STYLE)
    for code in re.findall(r'^pub const .*"\\u\{(\w+)\}"; // outlined$', source, re.MULTILINE):
        name = font.getBestCmap()[int(code, 16)]
        for table in ("glyf", "hmtx"):
            font[table][name] = outlines[table][name]

    target = GUI / "assets" / "fonts" / "MaterialSymbols-subset.ttf"
    font.save(target)
    print(f"{len(codes)} icons, {target.stat().st_size} bytes: {target}")


if __name__ == "__main__":
    main()
