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

//! The tutorials in the Help menu, which are scripts in `assets/tutorials`.
//!
//! Folders and files are named after the menu. The ids are older: commands and the translations
//! of the titles use them.

/// A tutorial with its own menu item.
#[derive(Clone, Copy, Debug)]
pub struct Tutorial {
    pub id: &'static str,
    pub title: &'static str,
    /// The folder and file, which scripts pass to `playTutorial`.
    pub path: &'static str,
    pub script: &'static str,
}

/// An entry of a [`TutorialMenuGroup`].
#[derive(Clone, Copy, Debug)]
pub enum TutorialMenuEntry {
    Separator,
    Item(Tutorial),
}

/// A submenu, as in the Help menu of XaoS.
#[derive(Clone, Copy, Debug)]
pub struct TutorialMenuGroup {
    pub id: &'static str,
    pub title: &'static str,
    pub items: &'static [TutorialMenuEntry],
}

macro_rules! script {
    ($path:literal) => {
        include_str!(concat!("../assets/tutorials/", $path, ".xaos"))
    };
}

macro_rules! item {
    ($id:literal, $title:literal, $path:literal) => {
        TutorialMenuEntry::Item(Tutorial {
            id: $id,
            title: $title,
            path: $path,
            script: script!($path),
        })
    };
}

pub static TUTORIAL_MENU_GROUPS: &[TutorialMenuGroup] = &[
    TutorialMenuGroup {
        id: "intro",
        title: "An introduction to fractals",
        items: &[
            item!(
                "fractal",
                "Whole story",
                "an-introduction-to-fractals/whole-story"
            ),
            TutorialMenuEntry::Separator,
            item!(
                "intro",
                "Introduction",
                "an-introduction-to-fractals/introduction"
            ),
            item!(
                "mset",
                "Mandelbrot set",
                "an-introduction-to-fractals/mandelbrot-set"
            ),
            item!(
                "julia",
                "Julia set",
                "an-introduction-to-fractals/julia-set"
            ),
            item!(
                "power",
                "Higher power Mandelbrots",
                "an-introduction-to-fractals/higher-power-mandelbrots"
            ),
            item!(
                "newton",
                "Newton's method",
                "an-introduction-to-fractals/newtons-method"
            ),
            item!(
                "barnsley",
                "Barnsley's formula",
                "an-introduction-to-fractals/barnsleys-formula"
            ),
            item!("phoenix", "Phoenix", "an-introduction-to-fractals/phoenix"),
            item!("octo", "Octo", "an-introduction-to-fractals/octo"),
            item!("magnet", "Magnet", "an-introduction-to-fractals/magnet"),
        ],
    },
    TutorialMenuGroup {
        id: "features",
        title: "XaoS features overview",
        items: &[
            item!(
                "features",
                "All features",
                "xaos-features-overview/all-features"
            ),
            TutorialMenuEntry::Separator,
            item!(
                "outcolor",
                "Outcoloring modes",
                "xaos-features-overview/outcoloring-modes"
            ),
            item!(
                "incolor",
                "Incoloring modes",
                "xaos-features-overview/incoloring-modes"
            ),
            item!(
                "truecol",
                "True-color coloring modes",
                "xaos-features-overview/true-color-coloring-modes"
            ),
            item!("filter", "Filters", "xaos-features-overview/filters"),
            item!("plane", "Planes", "xaos-features-overview/planes"),
            item!(
                "anim",
                "Animations and position files",
                "xaos-features-overview/animations-and-position-files"
            ),
            item!(
                "pert",
                "Perturbation",
                "xaos-features-overview/perturbation"
            ),
            item!(
                "palette",
                "Random palettes",
                "xaos-features-overview/random-palettes"
            ),
            item!(
                "other",
                "Other noteworthy features",
                "xaos-features-overview/other-noteworthy-features"
            ),
        ],
    },
    TutorialMenuGroup {
        id: "fmath",
        title: "Math behind fractals",
        items: &[
            item!("fmath", "Whole story", "math-behind-fractals/whole-story"),
            TutorialMenuEntry::Separator,
            item!(
                "dimension",
                "The definition and fractal dimension",
                "math-behind-fractals/the-definition-and-fractal-dimension"
            ),
            item!(
                "escape",
                "Escape time fractals",
                "math-behind-fractals/escape-time-fractals"
            ),
        ],
    },
    TutorialMenuGroup {
        id: "otherf",
        title: "Other fractal types in XaoS",
        items: &[
            item!(
                "otherfr",
                "Other fractal types in XaoS",
                "other-fractal-types-in-xaos/other-fractal-types-in-xaos"
            ),
            TutorialMenuEntry::Separator,
            item!(
                "trice",
                "Triceratops and Catseye fractals",
                "other-fractal-types-in-xaos/triceratops-and-catseye-fractals"
            ),
            item!(
                "fourfr",
                "Mandelbar, Lambda, Manowar and Spider",
                "other-fractal-types-in-xaos/mandelbar-lambda-manowar-and-spider"
            ),
            item!(
                "classic",
                "Sierpinski Gasket, S.Carpet, Koch Snowflake",
                "other-fractal-types-in-xaos/sierpinski-gasket-s-carpet-koch-snowflake"
            ),
        ],
    },
    TutorialMenuGroup {
        id: "new",
        title: "What's new?",
        items: &[
            item!("new30", "What's new in 3.0?", "whats-new/whats-new-in-3-0"),
            item!("new40", "What's new in 4.0?", "whats-new/whats-new-in-4-0"),
        ],
    },
];

/// Parts that several tutorials play.
static SHARED_SCRIPTS: &[(&str, &str)] = &[
    ("shared/animations", script!("shared/animations")),
    ("shared/filters", script!("shared/filters")),
    ("shared/incoloring", script!("shared/incoloring")),
    ("shared/outcoloring", script!("shared/outcoloring")),
    ("shared/true-color", script!("shared/true-color")),
];

/// Every tutorial, in menu order.
pub fn tutorials() -> impl Iterator<Item = &'static Tutorial> {
    TUTORIAL_MENU_GROUPS
        .iter()
        .flat_map(|group| group.items)
        .filter_map(|entry| match entry {
            TutorialMenuEntry::Item(tutorial) => Some(tutorial),
            TutorialMenuEntry::Separator => None,
        })
}

pub fn find_tutorial(id: &str) -> Option<&'static Tutorial> {
    tutorials().find(|tutorial| tutorial.id == id)
}

/// Finds the script of a tutorial or shared part by its folder and file, without extension.
pub fn find_script(path: &str) -> Option<&'static str> {
    tutorials()
        .map(|tutorial| (tutorial.path, tutorial.script))
        .chain(SHARED_SCRIPTS.iter().copied())
        .find(|(name, _)| *name == path)
        .map(|(_, script)| script)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;
    use std::path::Path;

    /// "What's new in 3.0?" becomes "whats-new-in-3-0".
    fn file_name(title: &str) -> String {
        let title = title.replace('\'', "").to_lowercase();
        let words = title.split(|c: char| !c.is_ascii_alphanumeric());
        words
            .filter(|word| !word.is_empty())
            .collect::<Vec<_>>()
            .join("-")
    }

    #[test]
    fn files_are_named_after_the_menu() {
        for group in TUTORIAL_MENU_GROUPS {
            for entry in group.items {
                if let TutorialMenuEntry::Item(tutorial) = entry {
                    let expected = [group.title, tutorial.title].map(file_name).join("/");
                    assert_eq!(tutorial.path, expected);
                }
            }
        }
    }

    #[test]
    fn every_file_is_bundled() {
        let folder = Path::new(env!("CARGO_MANIFEST_DIR")).join("assets/tutorials");
        let mut files = BTreeSet::new();
        for group in folder.read_dir().unwrap() {
            for file in group.unwrap().path().read_dir().unwrap() {
                let file = file.unwrap().path().with_extension("");
                let path = file.strip_prefix(&folder).unwrap();
                files.insert(path.to_str().unwrap().replace('\\', "/"));
            }
        }
        let bundled: BTreeSet<_> = tutorials()
            .map(|tutorial| tutorial.path)
            .chain(SHARED_SCRIPTS.iter().map(|(path, _)| *path))
            .map(str::to_string)
            .collect();
        assert_eq!(files, bundled);
        assert_eq!(tutorials().count(), 29);
    }
}
