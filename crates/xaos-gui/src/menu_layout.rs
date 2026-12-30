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
//! What the menus contain on each platform, and which of their items are checked or disabled.
//!
//! The native menu bar of the Mac and the one that `egui` draws elsewhere are both built from
//! [`menus`]. The Mac follows Apple's guidelines, and Windows and Linux the Windows standard. The
//! browser shows the Windows layout without the commands it lacks.

use xaos_core::filters::FilterId;
use xaos_core::nav::{JuliaExplorerMode, SessionController};
use xaos_headless::i18n::Localizer;

use crate::commands::{Command, CommandRegistry, CommandSpec, Platform};

/// An item that the Mac itself provides.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SystemItem {
    Hide,
    HideOthers,
    ShowAll,
    Minimize,
    Zoom,
}

impl SystemItem {
    /// The key and the English text of the label.
    pub const fn label(self) -> (&'static str, &'static str) {
        match self {
            Self::Hide => ("menu-hide", "Hide xaos-rs"),
            Self::HideOthers => ("menu-hide-others", "Hide Others"),
            Self::ShowAll => ("menu-show-all", "Show All"),
            Self::Minimize => ("menu-minimize", "Minimize"),
            Self::Zoom => ("menu-zoom-window", "Zoom"),
        }
    }
}

/// An entry of a menu.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum MenuEntry {
    /// The command with this ID, under its own label.
    Command(&'static str),
    /// The command with this ID, under a shorter label: its key and its English text.
    Named(&'static str, &'static str, &'static str),
    Separator,
    /// The only nested menu.
    Tutorials,
    System(SystemItem),
}

/// Which menu it is, for those that the Mac treats in a special way.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum MenuRole {
    /// Named after the program, whatever its title says.
    Application,
    Help,
    Other,
}

/// One menu of the menu bar.
#[derive(Clone, Debug)]
pub struct Menu {
    pub role: MenuRole,
    pub title_key: &'static str,
    pub title: &'static str,
    pub entries: Vec<MenuEntry>,
}

/// The menus of `platform`, from left to right. Commands that the program was built without are
/// still listed. [`Menu::available`] leaves them out.
pub fn menus(platform: Platform) -> Vec<Menu> {
    use MenuEntry::{Command as Cmd, Named, Separator, System, Tutorials};
    let mac = platform == Platform::Mac;
    let menu = |role, title_key, title, entries| Menu {
        role,
        title_key,
        title,
        entries,
    };
    let settings = Named(
        "inspector.tab-settings",
        "inspector-tab-settings",
        "Settings",
    );
    let script = [Cmd("animate.toggle-pause"), Cmd("animate.stop-script")];
    let mut menus = Vec::new();

    if mac {
        menus.push(menu(
            MenuRole::Application,
            "",
            "xaos-rs",
            vec![
                Cmd("help.about"),
                Separator,
                settings,
                Separator,
                System(SystemItem::Hide),
                System(SystemItem::HideOthers),
                System(SystemItem::ShowAll),
                Separator,
                Named("file.quit", "ui-quit-app", "Quit xaos-rs"),
            ],
        ));
    }

    let mut file = vec![
        Cmd("file.new"),
        Cmd("file.open"),
        Separator,
        Named(
            "inspector.tab-examples",
            "inspector-tab-examples",
            "Examples",
        ),
        Cmd("file.random-example"),
        Separator,
        Cmd("file.save-position"),
        Cmd("file.save-image"),
        Separator,
        Named("file.toggle-recording", "menu-record", "Record"),
        Named("inspector.tab-render", "inspector-tab-render", "Render"),
    ];
    if !mac {
        file.extend([Separator, Named("file.quit", "menu-exit", "Exit")]);
    }
    menus.push(menu(MenuRole::Other, "menu-file", "File", file));

    menus.push(menu(
        MenuRole::Other,
        "menu-edit",
        "Edit",
        vec![
            Cmd("edit.undo"),
            Cmd("edit.redo"),
            Cmd("edit.show-history"),
            Separator,
            Cmd("edit.copy-coords"),
            Cmd("edit.paste-coords"),
            Cmd("edit.copy-position-url"),
        ],
    ));

    let mut view = vec![
        Cmd("view.reset"),
        Named(
            "inspector.tab-position",
            "inspector-tab-position",
            "Position",
        ),
        Named(
            "inspector.tab-bookmarks",
            "inspector-tab-bookmarks",
            "Bookmarks",
        ),
        Named("nav.toggle-autopilot", "menu-autopilot", "Autopilot"),
        Separator,
        Named("view.toggle-status", "menu-status", "Status"),
        Named("view.toggle-hud", "menu-hud", "HUD"),
        Named("view.toggle-grid", "menu-grid", "Grid"),
        Cmd("view.toggle-hide-messages"),
        Separator,
        Named("view.toggle-inspector", "ui-inspector", "Inspector"),
        Named("view.toggle-zen", "menu-zen", "Zen Mode"),
        Named("window.toggle-fullscreen", "menu-fullscreen", "Full Screen"),
    ];
    if mac {
        view.push(Separator);
        view.extend(script);
    }
    menus.push(menu(MenuRole::Other, "menu-view", "View", view));

    menus.push(menu(
        MenuRole::Other,
        "cmd-category-fractal",
        "Fractal",
        vec![
            Named(
                "menu.formula",
                "formula-gallery-heading",
                "Formula Gallery",
            ),
            Named("menu.plane", "formula-plane-heading", "Complex Plane"),
            Separator,
            Named("fractal.toggle-julia", "menu-julia-mode", "Julia Mode"),
            Named(
                "fractal.toggle-julia-explorer",
                "menu-julia-explorer",
                "Julia Explorer",
            ),
            Named(
                "fractal.toggle-orbit-inspector",
                "menu-orbit-inspector",
                "Orbit Inspector",
            ),
        ],
    ));

    menus.push(menu(
        MenuRole::Other,
        "cmd-category-color",
        "Color",
        vec![
            Named("menu.outside", "color-outcoloring", "Outside Coloring"),
            Named("menu.inside", "color-incoloring", "Inside Coloring"),
            Named(
                "color.toggle-smooth",
                "color-smooth-coloring",
                "Smooth Coloring",
            ),
            Separator,
            Named("inspector.tab-color", "menu-palette", "Palette"),
            Cmd("color.default-palette"),
            Cmd("color.random-palette"),
            Separator,
            Named(
                "color.toggle-cycle",
                "menu-palette-cycling",
                "Palette Cycling",
            ),
            Cmd("color.reverse-cycle"),
        ],
    ));

    menus.push(menu(
        MenuRole::Other,
        "cmd-category-calculation",
        "Calculation",
        vec![
            Cmd("calc.show-iterations"),
            Cmd("calc.show-bailout"),
            Cmd("calc.show-solid-guessing"),
            Cmd("calc.show-periodicity"),
            Separator,
            Cmd("view.recalculate"),
            Cmd("calc.interrupt"),
        ],
    ));

    menus.push(menu(
        MenuRole::Other,
        "inspector-tab-filters",
        "Filters",
        vec![
            Named("filter.toggle-edge", "effects-edge", "Edge Detection"),
            Named("filter.toggle-emboss", "effects-emboss", "Emboss"),
            Named("filter.toggle-starfield", "effects-starfield", "Starfield"),
            Named("filter.toggle-3d", "effects-threed", "Pseudo-3D Heightmap"),
            Named(
                "filter.toggle-stereogram",
                "effects-stereogram",
                "SIRDS Stereogram",
            ),
            Named(
                "filter.toggle-antialias",
                "effects-antialias",
                "Antialiasing (Settled)",
            ),
            Named(
                "filter.toggle-blur",
                "effects-motion-blur",
                "Motion Blur (Linear RGB)",
            ),
            Separator,
            Cmd("filter.show-rotation"),
            Named(
                "inspector.tab-filters",
                "menu-filter-settings",
                "Filter Settings",
            ),
            Separator,
            Named("filter.reset-all", "menu-filters-off", "Turn Off All"),
        ],
    ));

    let tools = [Cmd("window.command-palette"), Cmd("window.js-console")];
    if mac {
        let mut window = vec![
            System(SystemItem::Minimize),
            System(SystemItem::Zoom),
            Separator,
        ];
        window.extend(tools);
        menus.push(menu(MenuRole::Other, "menu-window", "Window", window));
    } else {
        let mut entries = tools.to_vec();
        entries.push(Separator);
        entries.extend(script);
        entries.extend([Separator, settings]);
        menus.push(menu(MenuRole::Other, "menu-tools", "Tools", entries));
    }

    let mut help = vec![
        Cmd("help.docs"),
        Tutorials,
        Cmd("help.faq"),
        Cmd("help.shortcuts"),
        Separator,
        Cmd("help.github"),
    ];
    if !mac {
        help.extend([Separator, Cmd("help.about")]);
    }
    menus.push(menu(MenuRole::Help, "menu-help", "Help", help));
    menus
}

/// An entry that is ready to be shown.
#[derive(Clone, Debug)]
pub enum MenuItem<'a> {
    Command {
        spec: &'a CommandSpec,
        label: String,
    },
    Separator,
    Tutorials,
    System(SystemItem),
}

impl Menu {
    pub fn localized_title(&self, localizer: &Localizer) -> String {
        match self.role {
            MenuRole::Application => self.title.to_string(),
            _ => localizer.text_or(self.title_key, self.title),
        }
    }

    /// The entries that this program has, without separators that separate nothing.
    pub fn available<'a>(
        &self,
        commands: &'a CommandRegistry,
        localizer: &Localizer,
    ) -> Vec<MenuItem<'a>> {
        let command = |id: &str, label: Option<(&str, &str)>| {
            let spec = commands.get_by_id(id)?;
            let (key, text) = label.unwrap_or((&spec.label_key, &spec.default_label));
            let mut label = localizer.text_or(key, text).replace("...", "…");
            if self.role == MenuRole::Application && id == "inspector.tab-settings" {
                label.push('…');
            }
            Some(MenuItem::Command { spec, label })
        };
        let has_tutorials = cfg!(feature = "scripting") && commands.platform() != Platform::Browser;
        let mut items: Vec<MenuItem> = Vec::new();
        for entry in &self.entries {
            let item = match *entry {
                MenuEntry::Command(id) => command(id, None),
                MenuEntry::Named(id, key, text) => command(id, Some((key, text))),
                MenuEntry::Separator => match items.last() {
                    None | Some(MenuItem::Separator) => None,
                    Some(_) => Some(MenuItem::Separator),
                },
                MenuEntry::Tutorials => has_tutorials.then_some(MenuItem::Tutorials),
                MenuEntry::System(item) => Some(MenuItem::System(item)),
            };
            items.extend(item);
        }
        if matches!(items.last(), Some(MenuItem::Separator)) {
            items.pop();
        }
        items
    }
}

/// What the menus have to know besides the session.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct MenuState {
    pub script_running: bool,
    pub calculating: bool,
    pub recording: bool,
    pub status: bool,
    pub hud: bool,
    pub grid: bool,
    pub hide_messages: bool,
    pub inspector: bool,
    pub zen: bool,
    pub fullscreen: bool,
    pub js_console: bool,
}

/// How a menu item looks at the moment.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct ItemState {
    pub enabled: bool,
    /// Whether the checkmark of a switch is on. `None` for anything that isn't a switch.
    pub checked: Option<bool>,
}

/// Whether the item for `command` can be used, and whether it has a checkmark.
pub fn item_state(command: &Command, session: &SessionController, ui: &MenuState) -> ItemState {
    let state = session.state();
    let filters = &state.filters;
    let possible = match command {
        Command::Undo => session.can_undo(),
        Command::Redo => session.can_redo(),
        Command::InterruptCalculation => ui.calculating,
        Command::ToggleScriptPause | Command::StopScript => ui.script_running,
        Command::ResetFilters => filters.has_any_active(),
        _ => true,
    };
    let checked = match command {
        Command::ToggleRecording => Some(ui.recording),
        Command::ToggleAutopilot => Some(session.autopilot_enabled()),
        Command::ToggleStatus => Some(ui.status),
        Command::ToggleHud => Some(ui.hud),
        Command::ToggleGrid => Some(ui.grid),
        Command::ToggleHideMessages => Some(ui.hide_messages),
        Command::ToggleInspector => Some(ui.inspector),
        Command::ToggleZenMode => Some(ui.zen),
        Command::ToggleFullscreen => Some(ui.fullscreen),
        Command::ToggleJsConsole => Some(ui.js_console),
        Command::ToggleJuliaMode => Some(state.mode.is_julia()),
        Command::ToggleJuliaExplorer => Some(state.julia_explorer_mode != JuliaExplorerMode::Off),
        Command::ToggleOrbitInspector => Some(state.orbit_inspector_enabled),
        Command::ToggleSmoothColoring => Some(state.palette.smooth_coloring),
        Command::TogglePaletteCycling => Some(state.palette.cycle_enabled),
        Command::ToggleFilter(id) => Some(match id {
            FilterId::Edge => filters.edge.enabled,
            FilterId::Emboss => filters.emboss.enabled,
            FilterId::ThreeD => filters.threed.enabled,
            FilterId::Stereogram => filters.stereogram.enabled,
            FilterId::Starfield => filters.starfield.enabled,
            FilterId::Antialias => filters.antialias.enabled,
            FilterId::MotionBlur => filters.motion_blur.enabled,
            // The command starts and stops the turning. A view turned by hand isn't meant.
            FilterId::Rotate => session.turns_continuously(),
        }),
        _ => None,
    };
    ItemState {
        enabled: possible && !(ui.script_running && command.is_blocked_by_script()),
        checked,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::commands::UiEffect;
    use std::collections::HashSet;

    fn ids(platform: Platform) -> Vec<(&'static str, Vec<&'static str>)> {
        menus(platform)
            .into_iter()
            .map(|menu| {
                let ids = menu.entries.iter().filter_map(|entry| match entry {
                    MenuEntry::Command(id) | MenuEntry::Named(id, ..) => Some(*id),
                    _ => None,
                });
                (menu.title, ids.collect())
            })
            .collect()
    }

    #[test]
    fn every_menu_item_is_a_command_and_comes_once() {
        for platform in [Platform::Mac, Platform::WindowsLinux] {
            let commands = CommandRegistry::for_platform(platform);
            let mut seen = HashSet::new();
            for (menu, ids) in ids(platform) {
                for id in ids {
                    let optional = !cfg!(feature = "export") && id == "file.save-image";
                    assert!(
                        optional || commands.get_by_id(id).is_some(),
                        "{platform:?}: '{id}' in {menu} doesn't exist"
                    );
                    assert!(seen.insert(id), "{platform:?}: '{id}' comes twice");
                }
            }
        }
    }

    #[test]
    fn each_platform_has_its_own_menus() {
        let titles = |platform| -> Vec<_> { ids(platform).into_iter().map(|m| m.0).collect() };
        let own = ["Fractal", "Color", "Calculation", "Filters"];
        let mac = [
            &["xaos-rs", "File", "Edit", "View"],
            &own[..],
            &["Window", "Help"],
        ]
        .concat();
        let windows = [&["File", "Edit", "View"], &own[..], &["Tools", "Help"]].concat();
        assert_eq!(titles(Platform::Mac), mac);
        assert_eq!(titles(Platform::WindowsLinux), windows);
        assert_eq!(titles(Platform::Browser), windows);

        let place = |platform, wanted: &str| {
            let (menu, ids) = ids(platform)
                .into_iter()
                .find(|(_, ids)| ids.contains(&wanted))
                .unwrap_or_else(|| panic!("{platform:?} lacks {wanted}"));
            let index = ids.iter().position(|id| *id == wanted).unwrap();
            (menu, index == 0, index + 1 == ids.len())
        };
        use Platform::{Mac, WindowsLinux};
        assert_eq!(place(Mac, "help.about"), ("xaos-rs", true, false));
        assert_eq!(place(WindowsLinux, "help.about"), ("Help", false, true));
        assert_eq!(place(Mac, "file.quit"), ("xaos-rs", false, true));
        assert_eq!(place(WindowsLinux, "file.quit"), ("File", false, true));
        for (id, mac, windows) in [
            ("inspector.tab-settings", "xaos-rs", "Tools"),
            ("window.command-palette", "Window", "Tools"),
            ("window.js-console", "Window", "Tools"),
            ("animate.stop-script", "View", "Tools"),
            ("window.toggle-fullscreen", "View", "View"),
        ] {
            assert_eq!(place(Mac, id).0, mac, "{id}");
            assert_eq!(place(WindowsLinux, id).0, windows, "{id}");
        }
    }

    #[test]
    fn the_browser_leaves_out_what_a_page_cannot_do() {
        let commands = CommandRegistry::for_platform(Platform::Browser);
        let localizer = Localizer::for_locale("en-US");
        let mut shown = HashSet::new();
        for menu in menus(Platform::Browser) {
            let items = menu.available(&commands, &localizer);
            assert!(!items.is_empty(), "{} is empty", menu.title);
            let separator = |item: Option<&MenuItem>| matches!(item, Some(MenuItem::Separator));
            assert!(!separator(items.first()) && !separator(items.last()));
            assert!(!items
                .windows(2)
                .any(|w| separator(w.first()) && separator(w.last())));
            for item in items {
                match item {
                    MenuItem::Command { spec, .. } => {
                        shown.insert(spec.id.clone());
                    }
                    MenuItem::Separator => {}
                    other => panic!("{other:?} in the browser"),
                }
            }
        }
        for missing in [
            "file.open",
            "file.quit",
            "file.save-image",
            "inspector.tab-render",
            "window.js-console",
            "animate.stop-script",
        ] {
            assert!(!shown.contains(missing), "{missing}");
        }
        for present in [
            "file.new",
            "file.random-example",
            "help.github",
            "help.about",
        ] {
            assert!(shown.contains(present), "{present}");
        }
    }

    #[test]
    fn checkmarks_follow_the_switches() {
        let commands = CommandRegistry::for_platform(Platform::Mac);
        let mut session = SessionController::new();
        let ui = MenuState::default();
        let mut switches = 0;
        for (_, ids) in ids(Platform::Mac) {
            for id in ids {
                let Some(spec) = commands.get_by_id(id) else {
                    continue;
                };
                let before = item_state(&spec.command, &session, &ui).checked;
                let Some(before) = before else { continue };
                switches += 1;
                match commands.dispatch(&spec.command, &mut session).unwrap() {
                    UiEffect::None | UiEffect::ToggleAutopilot(_) => {
                        let after = item_state(&spec.command, &session, &ui).checked;
                        assert_eq!(after, Some(!before), "{id}");
                    }
                    // The application changes these.
                    _ => assert!(!before, "{id}"),
                }
            }
        }
        assert_eq!(switches, 22);
        let shown = MenuState { grid: true, ..ui };
        let grid = item_state(&Command::ToggleGrid, &session, &shown);
        assert_eq!(grid.checked, Some(true));
    }

    #[test]
    fn items_that_cannot_be_used_are_disabled() {
        let mut session = SessionController::new();
        let rest = MenuState::default();
        let script = MenuState {
            script_running: true,
            calculating: true,
            ..rest
        };
        let calculating = MenuState {
            calculating: true,
            ..rest
        };
        let enabled = |command: Command, session: &SessionController, ui: &MenuState| {
            item_state(&command, session, ui).enabled
        };
        assert!(!enabled(Command::Undo, &session, &rest));
        assert!(!enabled(Command::Redo, &session, &rest));
        assert!(!enabled(Command::ResetFilters, &session, &rest));
        assert!(!enabled(Command::InterruptCalculation, &session, &rest));
        assert!(enabled(
            Command::InterruptCalculation,
            &session,
            &calculating
        ));
        assert!(!enabled(Command::StopScript, &session, &rest));
        assert!(enabled(Command::StopScript, &session, &script));

        session.toggle_filter(FilterId::Edge);
        assert!(enabled(Command::ResetFilters, &session, &rest));
        assert!(enabled(Command::Undo, &session, &rest));
        // The script decides what is shown. A new picture ends it.
        for command in [
            Command::Undo,
            Command::ResetView,
            Command::ToggleAutopilot,
            Command::ToggleJuliaMode,
            Command::InterruptCalculation,
        ] {
            assert!(!enabled(command, &session, &script));
        }
        assert!(enabled(Command::New, &session, &script));
        assert!(enabled(Command::OpenRandomExample, &session, &script));
        assert!(session.undo());
        assert!(enabled(Command::Redo, &session, &rest));
    }

    #[cfg(feature = "i18n")]
    #[test]
    fn menu_labels_exist_and_differ_within_a_menu_in_every_language() {
        let mut twice = Vec::new();
        for info in xaos_headless::i18n::SUPPORTED_LOCALES {
            let localizer = Localizer::for_locale(info.code);
            for platform in Platform::ALL {
                let commands = CommandRegistry::for_platform(platform);
                for menu in menus(platform) {
                    assert!(
                        menu.role == MenuRole::Application
                            || localizer.has_key_in_english(menu.title_key)
                    );
                    let mut seen = HashSet::new();
                    for entry in &menu.entries {
                        let key = match entry {
                            MenuEntry::Named(_, key, _) => key,
                            MenuEntry::System(item) => item.label().0,
                            _ => continue,
                        };
                        assert!(localizer.has_key_in_english(key), "{key}");
                    }
                    for item in menu.available(&commands, &localizer) {
                        if let MenuItem::Command { label, spec } = item {
                            if !seen.insert(label.clone()) {
                                twice.push(format!("{}: {label} ({})", info.code, spec.id));
                            }
                        }
                    }
                }
            }
        }
        assert!(twice.is_empty(), "{twice:#?}");
    }
}
