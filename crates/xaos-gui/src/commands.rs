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

//! Declarative command registry unifying the lean OS menu bar, focus-gated
//! keyboard shortcuts, Command Palette (`Cmd/Ctrl+K`), CLI actions, and future
//! JS scripting bindings.

use std::collections::{HashMap, HashSet};
use std::fmt;
use std::hash::{BuildHasher, RandomState};

use xaos_core::filters::{AntialiasMode, EdgeMode, FilterId, RotateMode};
use xaos_core::fractal::{Formula, FormulaCategory, FormulaId, PlaneTransform};
use xaos_core::nav::{encode_position_url, SessionController};
use xaos_core::palette::{InterpolationSpace, PaletteAlgorithm};
use xaos_core::time::Instant;

use crate::gui::{InspectorPart, InspectorTab, KeyMenu};
use xaos_headless::tutorials::tutorials;

const SPEED_STEP_FACTOR: f64 = 1.25;
const ITER_STEP_FACTOR: f64 = 1.25;

/// Where the project lives. The links in the Help menu start here, in case it moves.
pub const REPOSITORY_URL: &str = "https://github.com/jblang/xaos-rs";

fn document_url(name: &str) -> String {
    format!("{REPOSITORY_URL}/blob/main/docs/{name}")
}

/// Where the GUI runs. The menus and a few shortcuts follow the habits of each platform.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum Platform {
    Mac,
    WindowsLinux,
    Browser,
}

impl Platform {
    pub const ALL: [Platform; 3] = [Self::Mac, Self::WindowsLinux, Self::Browser];

    pub const fn current() -> Self {
        if cfg!(target_arch = "wasm32") {
            Self::Browser
        } else if cfg!(target_os = "macos") {
            Self::Mac
        } else {
            Self::WindowsLinux
        }
    }
}

/// Logical category used in the Command Palette and shortcut reference.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum CommandCategory {
    File,
    Edit,
    Navigation,
    View,
    Fractal,
    Color,
    Calculation,
    Window,
    Help,
}

impl CommandCategory {
    pub const fn label(self) -> &'static str {
        match self {
            Self::File => "File",
            Self::Edit => "Edit",
            Self::Navigation => "Navigation",
            Self::View => "View",
            Self::Fractal => "Fractal",
            Self::Color => "Color",
            Self::Calculation => "Calculation",
            Self::Window => "Window",
            Self::Help => "Help",
        }
    }

    pub const fn label_key(self) -> &'static str {
        match self {
            Self::File => "cmd-category-file",
            Self::Edit => "cmd-category-edit",
            Self::Navigation => "cmd-category-navigation",
            Self::View => "cmd-category-view",
            Self::Fractal => "cmd-category-fractal",
            Self::Color => "cmd-category-color",
            Self::Calculation => "cmd-category-calculation",
            Self::Window => "cmd-category-window",
            Self::Help => "cmd-category-help",
        }
    }
}

/// Platform-agnostic keyboard modifiers (`primary` = Cmd on macOS, Ctrl elsewhere).
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub struct Modifiers {
    pub primary: bool,
    pub shift: bool,
    pub alt: bool,
}

impl Modifiers {
    pub const NONE: Self = Self {
        primary: false,
        shift: false,
        alt: false,
    };
    pub const PRIMARY: Self = Self {
        primary: true,
        shift: false,
        alt: false,
    };
    pub const SHIFT: Self = Self {
        primary: false,
        shift: true,
        alt: false,
    };
    pub const ALT: Self = Self {
        primary: false,
        shift: false,
        alt: true,
    };
    pub const PRIMARY_SHIFT: Self = Self {
        primary: true,
        shift: true,
        alt: false,
    };
}

/// Platform-agnostic keyboard key identifier with normalized uppercase ASCII characters.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum KeyCode {
    Char(char),
    Tab,
    Space,
    Escape,
    Enter,
    Up,
    Down,
    Left,
    Right,
    Plus,
    Minus,
    Slash,
    Comma,
    Period,
    Exclamation,
    OpenBracket,
    CloseBracket,
    F1,
    F11,
}

impl KeyCode {
    #[inline]
    pub const fn char(c: char) -> Self {
        Self::Char(c.to_ascii_uppercase())
    }

    pub fn label(self) -> String {
        match self {
            Self::Char(c) => c.to_string(),
            Self::Tab => "Tab".to_string(),
            Self::Space => "Space".to_string(),
            Self::Escape => "Esc".to_string(),
            Self::Enter => "Enter".to_string(),
            Self::Up => "Up".to_string(),
            Self::Down => "Down".to_string(),
            Self::Left => "Left".to_string(),
            Self::Right => "Right".to_string(),
            Self::Plus => "+".to_string(),
            Self::Minus => "-".to_string(),
            Self::Slash => "/".to_string(),
            Self::Comma => ",".to_string(),
            Self::Period => ".".to_string(),
            Self::Exclamation => "!".to_string(),
            Self::OpenBracket => "[".to_string(),
            Self::CloseBracket => "]".to_string(),
            Self::F1 => "F1".to_string(),
            Self::F11 => "F11".to_string(),
        }
    }
}

/// Normalized keyboard shortcut binding.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct Shortcut {
    pub modifiers: Modifiers,
    pub key: KeyCode,
}

impl Shortcut {
    #[inline]
    pub const fn new(modifiers: Modifiers, key: KeyCode) -> Self {
        let normalized_key = match key {
            KeyCode::Char(c) => KeyCode::Char(c.to_ascii_uppercase()),
            other => other,
        };
        Self {
            modifiers,
            key: normalized_key,
        }
    }

    #[inline]
    pub const fn single(key: KeyCode) -> Self {
        Self::new(Modifiers::NONE, key)
    }

    #[inline]
    pub const fn primary(key: KeyCode) -> Self {
        Self::new(Modifiers::PRIMARY, key)
    }

    #[inline]
    pub const fn primary_shift(key: KeyCode) -> Self {
        Self::new(Modifiers::PRIMARY_SHIFT, key)
    }

    #[inline]
    pub const fn shift(key: KeyCode) -> Self {
        Self::new(Modifiers::SHIFT, key)
    }

    /// Whether a text field could take this for typing. Function keys and combinations with
    /// `Cmd`, `Ctrl` or `Alt` never are.
    #[inline]
    pub const fn could_be_typed(&self) -> bool {
        !self.modifiers.primary
            && !self.modifiers.alt
            && !matches!(self.key, KeyCode::F1 | KeyCode::F11)
    }

    /// Formats a portable display label for menus and the Command Palette.
    pub fn display_label(&self) -> String {
        let mut parts: Vec<String> = Vec::with_capacity(4);
        if self.modifiers.primary {
            parts.push(if cfg!(target_os = "macos") {
                "Cmd".to_string()
            } else {
                "Ctrl".to_string()
            });
        }
        if self.modifiers.alt {
            parts.push(if cfg!(target_os = "macos") {
                "Opt".to_string()
            } else {
                "Alt".to_string()
            });
        }
        if self.modifiers.shift {
            parts.push("Shift".to_string());
        }
        parts.push(self.key.label());
        parts.join("+")
    }
}

/// Parameter metadata for future CLI/JS command introspection.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ParamKind {
    Bool,
    Int,
    Float,
    String,
    Coords,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct CommandParamSpec {
    pub name: &'static str,
    pub kind: ParamKind,
    pub required: bool,
}

/// Unified command identifier covering the built-ins and custom extensions.
#[derive(Clone, Debug, PartialEq, Eq, Hash)]
pub enum Command {
    /// Goes back to the start settings, as `xaos.reset()` does in scripts.
    New,
    OpenFile,
    OpenRandomExample,
    SavePosition,
    Quit,
    Undo,
    Redo,
    CopyCoordinates,
    PasteCoordinates,
    CopyPositionUrl,
    DumpCoordinates,
    ResetView,
    Recalculate,
    InterruptCalculation,
    CancelAutoZoom,
    ToggleAutopilot,
    SpeedUp,
    SpeedDown,
    IncreaseIterations,
    DecreaseIterations,
    ToggleGrid,
    ToggleStatus,
    ToggleHideMessages,
    ToggleSmoothColoring,
    TogglePaletteCycling,
    ReversePaletteCycling,
    ShiftPaletteForward,
    ShiftPaletteBackward,
    DefaultPalette,
    RandomPalette,
    CycleInterpolationSpace,
    NextOutColorMode,
    NextInColorMode,
    NextOutTrueColorMode,
    NextInTrueColorMode,
    ToggleDistanceEstimation,
    NextPalette,
    PrevPalette,
    NextPlane,
    SetFormula(FormulaId),
    /// Selects the user formula used last, or the default one.
    SetUserFormula,
    /// Steps through the formulas of a category.
    NextFormula(FormulaCategory),
    SetPlane(PlaneTransform),
    ToggleJuliaMode,
    ToggleJuliaExplorer,
    ToggleJuliaSplitView,
    ToggleOrbitInspector,
    ResetZ0Offset,
    TogglePerturbation,
    TogglePeriodicity,
    ToggleFilter(FilterId),
    ResetFilters,
    CycleEdgeMode,
    CycleRotateMode,
    CycleAntialiasMode,
    ToggleZenMode,
    ToggleFullscreen,
    ToggleInspector,
    ToggleHud,
    ToggleJsConsole,
    ToggleRecording,
    ToggleScriptPause,
    StopScript,
    FocusInspectorTab(InspectorTab),
    /// Opens a tab of the Inspector at one of its parts.
    ShowInspectorPart(InspectorPart),
    ShowKeyMenu(KeyMenu),
    OpenCommandPalette,
    ShowAbout,
    ShowShortcuts,
    OpenHelp,
    OpenFaq,
    OpenRepository,
    PlayTutorial(String),
    Custom(String),
}

impl Command {
    /// Returns every built-in (non-`Custom`) command variant.
    pub fn all_builtin() -> Vec<Command> {
        let mut cmds = vec![
            Self::New,
            Self::OpenFile,
            Self::OpenRandomExample,
            Self::SavePosition,
            Self::Quit,
            Self::Undo,
            Self::Redo,
            Self::CopyCoordinates,
            Self::PasteCoordinates,
            Self::CopyPositionUrl,
            Self::DumpCoordinates,
            Self::ResetView,
            Self::Recalculate,
            Self::InterruptCalculation,
            Self::CancelAutoZoom,
            Self::ToggleAutopilot,
            Self::SpeedUp,
            Self::SpeedDown,
            Self::IncreaseIterations,
            Self::DecreaseIterations,
            Self::ToggleGrid,
            Self::ToggleStatus,
            Self::ToggleHideMessages,
            Self::ToggleSmoothColoring,
            Self::TogglePaletteCycling,
            Self::ReversePaletteCycling,
            Self::ShiftPaletteForward,
            Self::ShiftPaletteBackward,
            Self::DefaultPalette,
            Self::RandomPalette,
            Self::CycleInterpolationSpace,
            Self::NextOutColorMode,
            Self::NextInColorMode,
            Self::NextOutTrueColorMode,
            Self::NextInTrueColorMode,
            Self::ToggleDistanceEstimation,
            Self::NextPalette,
            Self::PrevPalette,
            Self::NextPlane,
            Self::ToggleJuliaMode,
            Self::ToggleJuliaExplorer,
            Self::ToggleJuliaSplitView,
            Self::ToggleOrbitInspector,
            Self::ResetZ0Offset,
            Self::TogglePerturbation,
            Self::TogglePeriodicity,
            Self::ResetFilters,
            Self::CycleEdgeMode,
            Self::CycleRotateMode,
            Self::CycleAntialiasMode,
            Self::ToggleZenMode,
            Self::ToggleFullscreen,
            Self::ToggleInspector,
            Self::ToggleHud,
            Self::ToggleJsConsole,
            Self::ToggleRecording,
            Self::ToggleScriptPause,
            Self::StopScript,
            Self::OpenCommandPalette,
            Self::ShowAbout,
            Self::ShowShortcuts,
            Self::OpenHelp,
            Self::OpenFaq,
            Self::OpenRepository,
        ];
        for formula in FormulaId::ALL {
            cmds.push(Self::SetFormula(formula));
        }
        cmds.push(Self::SetUserFormula);
        for category in FormulaCategory::ALL {
            cmds.push(Self::NextFormula(category));
        }
        cmds.push(Self::NextFormula(FormulaCategory::User));
        for plane in PlaneTransform::ALL {
            cmds.push(Self::SetPlane(plane));
        }
        for tab in InspectorTab::ALL {
            cmds.push(Self::FocusInspectorTab(tab));
        }
        for part in InspectorPart::ALL {
            cmds.push(Self::ShowInspectorPart(part));
        }
        for menu in KeyMenu::ALL {
            cmds.push(Self::ShowKeyMenu(menu));
        }
        for tutorial in tutorials() {
            cmds.push(Self::PlayTutorial(tutorial.id.to_string()));
        }
        cmds
    }

    /// Whether a running script leaves this command without effect, because the script decides
    /// what is shown.
    pub fn is_blocked_by_script(&self) -> bool {
        matches!(
            self,
            Self::Undo
                | Self::Redo
                | Self::PasteCoordinates
                | Self::ResetView
                | Self::InterruptCalculation
                | Self::CancelAutoZoom
                | Self::ToggleAutopilot
                | Self::SpeedUp
                | Self::SpeedDown
                | Self::SetFormula(_)
                | Self::SetUserFormula
                | Self::NextFormula(_)
                | Self::ShowInspectorPart(InspectorPart::UserFormula)
                | Self::ToggleJuliaMode
        )
    }
}

/// The formula that a number key chooses after `active`: the next one in the category, or the first
/// one after the last or after a formula of another category.
fn next_formula(category: FormulaCategory, active: &Formula) -> Option<FormulaId> {
    let formulas: Vec<FormulaId> = (FormulaId::ALL.into_iter())
        .filter(|id| id.meta().category == category)
        .collect();
    let position = formulas.iter().position(|id| *active == *id);
    let next = position.map_or(0, |position| (position + 1) % formulas.len().max(1));
    formulas.get(next).copied()
}

/// Lets Left and Right change the speed of what is running, as in XaoS: of the palette cycling, or
/// else of the continuous rotation. Returns false if neither runs. The keys then change the
/// iterations.
pub fn adjust_running_speed(session: &mut SessionController, faster: bool) -> bool {
    let step = if faster { 1.0 } else { -1.0 };
    let palette = &session.state().palette;
    if palette.cycle_enabled {
        let speed = palette.cycle_speed + step;
        session.set_palette_cycle_speed(speed);
        return true;
    }
    let mut filters = session.state().filters;
    let rotate = &mut filters.rotate;
    if !rotate.enabled || rotate.continuous_speed_rad.abs() <= 1e-6 {
        return false;
    }
    let mut degrees = rotate.continuous_speed_rad.to_degrees() + f64::from(step);
    if degrees.abs() < 1e-3 {
        // At zero the rotation would be off, and the next press would change the iterations.
        degrees += f64::from(step);
    }
    rotate.continuous_speed_rad = degrees.clamp(-90.0, 90.0).to_radians();
    session.set_filters(filters);
    true
}

/// Starts the continuous rotation at the default speed of XaoS, or stops it at the angle it has
/// reached. The filter alone would do nothing, as its speed is 0 at first.
fn toggle_rotation(session: &mut SessionController) {
    let mut filters = session.state().filters;
    let rotate = &mut filters.rotate;
    if session.turns_continuously() {
        rotate.continuous_speed_rad = 0.0;
        rotate.mode = RotateMode::ExactAnalytic;
    } else {
        if rotate.continuous_speed_rad.abs() <= 1e-6 {
            rotate.continuous_speed_rad = 10_f64.to_radians();
        }
        if rotate.mode == RotateMode::ExactAnalytic {
            rotate.mode = RotateMode::FastBilinear;
        }
        rotate.enabled = true;
    }
    session.set_filters(filters);
}

/// Picks a seed and one of XaoS's three palette algorithms, like its `randompalette`.
fn random_xaos_palette() -> (u32, PaletteAlgorithm) {
    // The hasher's keys are random on desktop. In the browser they aren't, but the time differs.
    let random = RandomState::new().hash_one(Instant::now());
    let algorithms = [
        PaletteAlgorithm::Xaos0,
        PaletteAlgorithm::Xaos1,
        PaletteAlgorithm::Xaos2,
    ];
    // XaoS's seeds have 31 bits.
    let seed = (random >> 33) as u32;
    (seed, algorithms[(random % 3) as usize])
}

/// Declarative metadata describing a command in menus, Command Palette, and key handling.
#[derive(Clone, Debug)]
pub struct CommandSpec {
    pub id: String,
    pub command: Command,
    pub label_key: String,
    pub default_label: String,
    pub shortcut: Option<Shortcut>,
    pub alt_shortcuts: Vec<Shortcut>,
    pub category: CommandCategory,
    pub inspector_tab: Option<InspectorTab>,
    pub params: Vec<CommandParamSpec>,
}

/// Frontend side effect returned when dispatching a command.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum UiEffect {
    None,
    ToggleZenMode,
    ToggleFullscreen,
    ToggleInspector,
    ToggleHud,
    ToggleJsConsole,
    ToggleRecording,
    ToggleScriptPause,
    StopScript,
    FocusInspectorTab(InspectorTab),
    ShowInspectorPart(InspectorPart),
    ShowKeyMenu(KeyMenu),
    /// Steps through the user formulas, which the application keeps.
    /// Chooses the user formula used last, or the one after the active one.
    UserFormula {
        next: bool,
    },
    OpenUrl(String),
    New,
    OpenRandomExample,
    OpenCommandPalette,
    OpenFileDialog,
    SavePositionDialog,
    UndoResult(bool),
    RedoResult(bool),
    CopyCoordinates(String),
    CopyPositionUrl(String),
    RequestPasteCoordinates,
    InterruptCalculation,
    ToggleAutopilot(bool),
    ToggleGrid,
    ToggleStatus,
    ToggleHideMessages,
    DumpCoordinates(String),
    ShowAbout,
    ShowShortcuts,
    PlayTutorial(String),
    ToggleJuliaMode,
    Quit,
    CustomAction {
        id: String,
    },
}

/// Errors produced by [`CommandRegistry`].
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum CommandError {
    DuplicateId(String),
    DuplicateShortcut(Shortcut),
    UnknownCommand(String),
    HandlerError(String),
}

impl fmt::Display for CommandError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::DuplicateId(id) => write!(f, "duplicate command id '{id}'"),
            Self::DuplicateShortcut(sc) => {
                write!(f, "duplicate shortcut '{}'", sc.display_label())
            }
            Self::UnknownCommand(id) => write!(f, "unknown command '{id}'"),
            Self::HandlerError(msg) => write!(f, "command handler error: {msg}"),
        }
    }
}

impl std::error::Error for CommandError {}

pub type CommandHandler = Box<dyn Fn(&mut SessionController) -> Result<UiEffect, String> + Send>;

/// Central registry of built-in and plugin-registered studio commands.
#[derive(Default)]
pub struct CommandRegistry {
    platform: Option<Platform>,
    specs: Vec<CommandSpec>,
    id_to_index: HashMap<String, usize>,
    shortcut_to_index: HashMap<Shortcut, usize>,
    custom_handlers: HashMap<String, CommandHandler>,
}

impl CommandRegistry {
    pub fn new() -> Self {
        Self::default()
    }

    /// The commands and shortcuts of the platform this was built for.
    pub fn with_defaults() -> Self {
        Self::for_platform(Platform::current())
    }

    /// The commands and shortcuts of `platform`.
    pub fn for_platform(platform: Platform) -> Self {
        let redo_with_shift = Shortcut::primary_shift(KeyCode::char('Z'));
        let (redo, redo_alt) = match platform {
            Platform::Mac => (redo_with_shift, None),
            _ => (Shortcut::primary(KeyCode::char('Y')), Some(redo_with_shift)),
        };
        let help_key = Shortcut::single(KeyCode::char('H'));
        let (help, help_alt) = match platform {
            Platform::WindowsLinux => (Shortcut::single(KeyCode::F1), Some(help_key)),
            _ => (help_key, None),
        };
        let browser = platform == Platform::Browser;
        let mut reg = Self {
            platform: Some(platform),
            ..Self::default()
        };
        let builtins = [
            // File
            spec(
                "file.new",
                Command::New,
                "cmd-file-new",
                "New",
                // A page can't have this one, because browsers open a window.
                (!browser).then_some(Shortcut::primary(KeyCode::char('N'))),
                vec![],
                CommandCategory::File,
                None,
            ),
            spec(
                "file.random-example",
                Command::OpenRandomExample,
                "cmd-file-random-example",
                "Open Random Example",
                Some(Shortcut::single(KeyCode::char('X'))),
                vec![],
                CommandCategory::File,
                None,
            ),
            spec(
                "file.open",
                Command::OpenFile,
                "cmd-file-open",
                "Open...",
                Some(Shortcut::primary(KeyCode::char('O'))),
                vec![],
                CommandCategory::File,
                None,
            ),
            spec(
                "file.save-position",
                Command::SavePosition,
                "cmd-file-save-position",
                "Save Position...",
                Some(Shortcut::primary(KeyCode::char('S'))),
                vec![],
                CommandCategory::File,
                None,
            ),
            #[cfg(feature = "export")]
            spec(
                "file.save-image",
                Command::Custom("file.save-image".into()),
                "cmd-file-save-image",
                "Save Image...",
                None,
                vec![],
                CommandCategory::File,
                Some(InspectorTab::Render),
            ),
            spec(
                "file.toggle-recording",
                Command::ToggleRecording,
                "cmd-file-toggle-recording",
                "Start / Stop Recording (.js)",
                None,
                vec![],
                CommandCategory::File,
                Some(InspectorTab::Render),
            ),
            spec(
                "file.quit",
                Command::Quit,
                "cmd-file-quit",
                "Quit",
                Some(Shortcut::primary(KeyCode::char('Q'))),
                vec![],
                CommandCategory::File,
                None,
            ),
            // Edit
            spec(
                "edit.undo",
                Command::Undo,
                "cmd-edit-undo",
                "Undo",
                Some(Shortcut::primary(KeyCode::char('Z'))),
                vec![Shortcut::single(KeyCode::char('U'))],
                CommandCategory::Edit,
                Some(InspectorTab::Position),
            ),
            spec(
                "edit.redo",
                Command::Redo,
                "cmd-edit-redo",
                "Redo",
                Some(redo),
                redo_alt.into_iter().collect(),
                CommandCategory::Edit,
                Some(InspectorTab::Position),
            ),
            spec(
                "edit.copy-coords",
                Command::CopyCoordinates,
                "cmd-edit-copy-coords",
                "Copy Coordinates",
                Some(Shortcut::primary_shift(KeyCode::char('C'))),
                vec![],
                CommandCategory::Edit,
                Some(InspectorTab::Position),
            ),
            spec(
                "edit.paste-coords",
                Command::PasteCoordinates,
                "cmd-edit-paste-coords",
                "Paste Coordinates",
                Some(Shortcut::primary_shift(KeyCode::char('V'))),
                vec![],
                CommandCategory::Edit,
                Some(InspectorTab::Position),
            ),
            spec(
                "edit.copy-position-url",
                Command::CopyPositionUrl,
                "cmd-edit-copy-position-url",
                "Copy Position URL",
                Some(Shortcut::primary_shift(KeyCode::char('U'))),
                vec![],
                CommandCategory::Edit,
                Some(InspectorTab::Position),
            ),
            // View & Navigation
            spec(
                "view.reset",
                Command::ResetView,
                "cmd-view-reset",
                "Reset View",
                Some(Shortcut::shift(KeyCode::char('Z'))),
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Position),
            ),
            spec(
                "view.recalculate",
                Command::Recalculate,
                "cmd-view-recalculate",
                "Recalculate",
                Some(Shortcut::single(KeyCode::char('R'))),
                vec![Shortcut::primary(KeyCode::char('R'))],
                CommandCategory::Calculation,
                Some(InspectorTab::Calculation),
            ),
            spec(
                "nav.toggle-autopilot",
                Command::ToggleAutopilot,
                "cmd-nav-toggle-autopilot",
                "Toggle Autopilot",
                Some(Shortcut::single(KeyCode::char('A'))),
                vec![],
                CommandCategory::Navigation,
                Some(InspectorTab::Position),
            ),
            spec(
                "view.toggle-grid",
                Command::ToggleGrid,
                "cmd-view-toggle-grid",
                "Toggle Cartesian Grid",
                Some(Shortcut::single(KeyCode::char('G'))),
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Position),
            ),
            spec(
                "view.toggle-status",
                Command::ToggleStatus,
                "cmd-view-toggle-status",
                "Toggle Status Overlay",
                Some(Shortcut::single(KeyCode::Slash)),
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Position),
            ),
            spec(
                "view.toggle-hide-messages",
                Command::ToggleHideMessages,
                "cmd-view-toggle-hide-messages",
                "Hide Messages",
                Some(Shortcut::single(KeyCode::char('V'))),
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Position),
            ),
            spec(
                "calc.interrupt",
                Command::InterruptCalculation,
                "cmd-calc-interrupt",
                "Interrupt Calculation",
                Some(Shortcut::single(KeyCode::char('Z'))),
                vec![],
                CommandCategory::Calculation,
                Some(InspectorTab::Calculation),
            ),
            spec(
                "view.toggle-zen",
                Command::ToggleZenMode,
                "cmd-view-toggle-zen",
                "Toggle Zen Mode",
                Some(Shortcut::single(KeyCode::Tab)),
                vec![],
                CommandCategory::View,
                None,
            ),
            spec(
                "view.toggle-inspector",
                Command::ToggleInspector,
                "cmd-view-toggle-inspector",
                "Toggle Inspector Sidebar",
                Some(Shortcut::primary(KeyCode::char('B'))),
                vec![],
                CommandCategory::View,
                None,
            ),
            spec(
                "view.toggle-hud",
                Command::ToggleHud,
                "cmd-view-toggle-hud",
                "Toggle Telemetry HUD",
                Some(Shortcut::single(KeyCode::char('L'))),
                vec![],
                CommandCategory::View,
                None,
            ),
            // Window
            spec(
                "window.command-palette",
                Command::OpenCommandPalette,
                "cmd-window-command-palette",
                "Command Palette...",
                Some(Shortcut::primary(KeyCode::char('K'))),
                vec![],
                CommandCategory::Window,
                None,
            ),
            spec(
                "window.js-console",
                Command::ToggleJsConsole,
                "cmd-window-js-console",
                "JS Console",
                Some(Shortcut::primary_shift(KeyCode::char('J'))),
                // Typed with Shift on most keyboards.
                vec![
                    Shortcut::shift(KeyCode::Exclamation),
                    Shortcut::single(KeyCode::Exclamation),
                ],
                CommandCategory::Window,
                Some(InspectorTab::Render),
            ),
            spec(
                "animate.toggle-pause",
                Command::ToggleScriptPause,
                "cmd-animate-toggle-pause",
                "Play / Pause Script",
                Some(Shortcut::single(KeyCode::Period)),
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Render),
            ),
            spec(
                "animate.stop-script",
                Command::StopScript,
                "cmd-animate-stop-script",
                "Stop Running Script",
                None,
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Render),
            ),
            spec(
                "window.toggle-fullscreen",
                Command::ToggleFullscreen,
                "cmd-window-toggle-fullscreen",
                "Toggle Fullscreen",
                Some(Shortcut::single(KeyCode::F11)),
                vec![],
                CommandCategory::Window,
                None,
            ),
            spec(
                "inspector.tab-fractal",
                Command::FocusInspectorTab(InspectorTab::Fractal),
                "cmd-inspector-tab-fractal",
                "Show Fractal Tab",
                Some(Shortcut::primary(KeyCode::Char('1'))),
                vec![],
                CommandCategory::Window,
                Some(InspectorTab::Fractal),
            ),
            spec(
                "inspector.tab-calculation",
                Command::FocusInspectorTab(InspectorTab::Calculation),
                "cmd-inspector-tab-calculation",
                "Show Calculation Tab",
                Some(Shortcut::primary(KeyCode::Char('2'))),
                vec![],
                CommandCategory::Window,
                Some(InspectorTab::Calculation),
            ),
            spec(
                "inspector.tab-position",
                Command::FocusInspectorTab(InspectorTab::Position),
                "cmd-inspector-tab-position",
                "Show Position Tab",
                Some(Shortcut::primary(KeyCode::Char('3'))),
                vec![],
                CommandCategory::Window,
                Some(InspectorTab::Position),
            ),
            spec(
                "inspector.tab-color",
                Command::FocusInspectorTab(InspectorTab::Color),
                "cmd-inspector-tab-color",
                "Show Color Tab",
                Some(Shortcut::primary(KeyCode::Char('4'))),
                vec![],
                CommandCategory::Window,
                Some(InspectorTab::Color),
            ),
            spec(
                "inspector.tab-filters",
                Command::FocusInspectorTab(InspectorTab::Filters),
                "cmd-inspector-tab-filters",
                "Show Filters Tab",
                Some(Shortcut::primary(KeyCode::Char('5'))),
                vec![],
                CommandCategory::Window,
                Some(InspectorTab::Filters),
            ),
            spec(
                "inspector.tab-history",
                Command::FocusInspectorTab(InspectorTab::History),
                "cmd-inspector-tab-history",
                "Show History Tab",
                Some(Shortcut::primary(KeyCode::Char('6'))),
                vec![],
                CommandCategory::Window,
                Some(InspectorTab::History),
            ),
            spec(
                "inspector.tab-bookmarks",
                Command::FocusInspectorTab(InspectorTab::Bookmarks),
                "cmd-inspector-tab-bookmarks",
                "Show Bookmarks Tab",
                Some(Shortcut::primary(KeyCode::Char('7'))),
                vec![],
                CommandCategory::Window,
                Some(InspectorTab::Bookmarks),
            ),
            spec(
                "inspector.tab-render",
                Command::FocusInspectorTab(InspectorTab::Render),
                "cmd-inspector-tab-render",
                "Show Render Tab",
                Some(Shortcut::primary(KeyCode::Char('8'))),
                vec![],
                CommandCategory::Window,
                Some(InspectorTab::Render),
            ),
            spec(
                "inspector.tab-settings",
                Command::FocusInspectorTab(InspectorTab::Settings),
                "cmd-inspector-tab-settings",
                "Show Settings Tab",
                Some(Shortcut::primary(KeyCode::Comma)),
                vec![Shortcut::primary(KeyCode::Char('9'))],
                CommandCategory::Window,
                Some(InspectorTab::Settings),
            ),
            spec(
                "fractal.show-user-formula",
                Command::ShowInspectorPart(InspectorPart::UserFormula),
                "menu-user-formula",
                "User Formula",
                None,
                vec![],
                CommandCategory::Fractal,
                Some(InspectorPart::UserFormula.tab()),
            ),
            spec(
                "fractal.show-plane",
                Command::ShowInspectorPart(InspectorPart::Plane),
                "formula-plane-heading",
                "Complex Plane",
                None,
                vec![],
                CommandCategory::Fractal,
                Some(InspectorPart::Plane.tab()),
            ),
            spec(
                "fractal.show-initial-value",
                Command::ShowInspectorPart(InspectorPart::InitialValue),
                "formula-z0-heading",
                "Initial Value (z₀)",
                None,
                vec![],
                CommandCategory::Fractal,
                Some(InspectorPart::InitialValue.tab()),
            ),
            spec(
                "color.show-outside",
                Command::ShowInspectorPart(InspectorPart::OutsideColoring),
                "color-outcoloring",
                "Outside Coloring",
                None,
                vec![],
                CommandCategory::Color,
                Some(InspectorPart::OutsideColoring.tab()),
            ),
            spec(
                "color.show-inside",
                Command::ShowInspectorPart(InspectorPart::InsideColoring),
                "color-incoloring",
                "Inside Coloring",
                None,
                vec![],
                CommandCategory::Color,
                Some(InspectorPart::InsideColoring.tab()),
            ),
            spec(
                "calc.show-iterations",
                Command::ShowInspectorPart(InspectorPart::Iterations),
                "calc-iterations",
                "Iterations",
                None,
                vec![],
                CommandCategory::Calculation,
                Some(InspectorPart::Iterations.tab()),
            ),
            spec(
                "calc.show-bailout",
                Command::ShowInspectorPart(InspectorPart::Bailout),
                "calc-bailout",
                "Bailout²",
                None,
                vec![],
                CommandCategory::Calculation,
                Some(InspectorPart::Bailout.tab()),
            ),
            spec(
                "calc.show-solid-guessing",
                Command::ShowInspectorPart(InspectorPart::SolidGuessing),
                "calc-adaptive-guess",
                "Adaptive Solid Guessing",
                None,
                vec![],
                CommandCategory::Calculation,
                Some(InspectorPart::SolidGuessing.tab()),
            ),
            spec(
                "calc.show-periodicity",
                Command::ShowInspectorPart(InspectorPart::Periodicity),
                "calc-periodicity",
                "Periodicity Checking",
                None,
                vec![],
                CommandCategory::Calculation,
                Some(InspectorPart::Periodicity.tab()),
            ),
            spec(
                "filter.show-rotation",
                Command::ShowInspectorPart(InspectorPart::Rotation),
                "effects-rotation",
                "Rotation",
                None,
                vec![],
                CommandCategory::View,
                Some(InspectorPart::Rotation.tab()),
            ),
            #[cfg(feature = "export")]
            spec(
                "file.render-image",
                Command::Custom("file.render-image".into()),
                "cmd-file-render-image",
                "Render Image...",
                None,
                vec![],
                CommandCategory::File,
                Some(InspectorTab::Render),
            ),
            #[cfg(feature = "export")]
            spec(
                "file.render-animation",
                Command::Custom("file.render-animation".into()),
                "cmd-file-render-animation",
                "Render Animation...",
                None,
                vec![],
                CommandCategory::File,
                Some(InspectorTab::Render),
            ),
            // Help
            spec(
                "help.docs",
                Command::OpenHelp,
                "cmd-help-docs",
                "xaos-rs Help",
                Some(help),
                help_alt.into_iter().collect(),
                CommandCategory::Help,
                None,
            ),
            spec(
                "help.faq",
                Command::OpenFaq,
                "cmd-help-faq",
                "Frequently Asked Questions",
                None,
                vec![],
                CommandCategory::Help,
                None,
            ),
            spec(
                "help.github",
                Command::OpenRepository,
                "cmd-help-github",
                "xaos-rs on GitHub",
                None,
                vec![],
                CommandCategory::Help,
                None,
            ),
            spec(
                "help.shortcuts",
                Command::ShowShortcuts,
                "cmd-help-shortcuts",
                "Keyboard Shortcuts",
                Some(Shortcut::primary(KeyCode::Slash)),
                vec![],
                CommandCategory::Help,
                None,
            ),
            spec(
                "help.about",
                Command::ShowAbout,
                "cmd-help-about",
                "About xaos-rs",
                None,
                vec![],
                CommandCategory::Help,
                None,
            ),
            // Palette-only navigation, color, and calculation commands
            spec(
                "nav.dump-coords",
                Command::DumpCoordinates,
                "cmd-nav-dump-coords",
                "Dump Center Coordinates",
                None,
                vec![],
                CommandCategory::Navigation,
                Some(InspectorTab::Position),
            ),
            spec(
                "nav.cancel-auto-zoom",
                Command::CancelAutoZoom,
                "cmd-nav-cancel-auto-zoom",
                "Cancel Auto-Zoom",
                Some(Shortcut::single(KeyCode::Space)),
                vec![],
                CommandCategory::Navigation,
                Some(InspectorTab::Position),
            ),
            spec(
                "nav.speed-up",
                Command::SpeedUp,
                "cmd-nav-speed-up",
                "Increase Zoom Speed",
                Some(Shortcut::single(KeyCode::Up)),
                vec![],
                CommandCategory::Navigation,
                Some(InspectorTab::Position),
            ),
            spec(
                "nav.speed-down",
                Command::SpeedDown,
                "cmd-nav-speed-down",
                "Decrease Zoom Speed",
                Some(Shortcut::single(KeyCode::Down)),
                vec![],
                CommandCategory::Navigation,
                Some(InspectorTab::Position),
            ),
            spec(
                "calc.iter-up",
                Command::IncreaseIterations,
                "cmd-calc-iter-up",
                "Increase Max Iterations",
                Some(Shortcut::single(KeyCode::Right)),
                vec![],
                CommandCategory::Calculation,
                Some(InspectorTab::Calculation),
            ),
            spec(
                "calc.iter-down",
                Command::DecreaseIterations,
                "cmd-calc-iter-down",
                "Decrease Max Iterations",
                Some(Shortcut::single(KeyCode::Left)),
                vec![],
                CommandCategory::Calculation,
                Some(InspectorTab::Calculation),
            ),
            spec(
                "color.toggle-smooth",
                Command::ToggleSmoothColoring,
                "cmd-color-toggle-smooth",
                "Toggle Smooth Coloring",
                None,
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.toggle-cycle",
                Command::TogglePaletteCycling,
                "cmd-color-toggle-cycle",
                "Toggle Palette Cycling",
                Some(Shortcut::single(KeyCode::char('Y'))),
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.reverse-cycle",
                Command::ReversePaletteCycling,
                "cmd-color-reverse-cycle",
                "Reverse Palette Cycling",
                Some(Shortcut::shift(KeyCode::char('Y'))),
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.shift-forward",
                Command::ShiftPaletteForward,
                "cmd-color-shift-forward",
                "Shift Palette Forward (+8)",
                Some(Shortcut::single(KeyCode::Plus)),
                // On many keyboards `+` is typed with Shift.
                vec![Shortcut::shift(KeyCode::Plus)],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.shift-backward",
                Command::ShiftPaletteBackward,
                "cmd-color-shift-backward",
                "Shift Palette Backward (-8)",
                Some(Shortcut::single(KeyCode::Minus)),
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.default-palette",
                Command::DefaultPalette,
                "cmd-color-default-palette",
                "Default Palette",
                Some(Shortcut::single(KeyCode::char('D'))),
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.random-palette",
                Command::RandomPalette,
                "cmd-color-random-palette",
                "Generate Random Palette",
                Some(Shortcut::single(KeyCode::char('P'))),
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.cycle-interpolation",
                Command::CycleInterpolationSpace,
                "cmd-color-cycle-interpolation",
                "Cycle Gradient Interpolation Space",
                None,
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.next-out-mode",
                Command::NextOutColorMode,
                "cmd-color-next-out-mode",
                "Next Outcoloring Mode",
                None,
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.next-in-mode",
                Command::NextInColorMode,
                "cmd-color-next-in-mode",
                "Next Incoloring Mode",
                None,
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.next-out-tcolor",
                Command::NextOutTrueColorMode,
                "cmd-color-next-out-tcolor",
                "Next Out Truecolor Mode",
                None,
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.next-in-tcolor",
                Command::NextInTrueColorMode,
                "cmd-color-next-in-tcolor",
                "Next In Truecolor Mode",
                None,
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.toggle-distance-est",
                Command::ToggleDistanceEstimation,
                "cmd-color-toggle-distance-est",
                "Toggle Distance Estimation Shading",
                None,
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.next-palette",
                Command::NextPalette,
                "cmd-color-next-palette",
                "Next Palette",
                Some(Shortcut::single(KeyCode::CloseBracket)),
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "color.prev-palette",
                Command::PrevPalette,
                "cmd-color-prev-palette",
                "Previous Palette",
                Some(Shortcut::single(KeyCode::OpenBracket)),
                vec![],
                CommandCategory::Color,
                Some(InspectorTab::Color),
            ),
            spec(
                "fractal.next-plane",
                Command::NextPlane,
                "cmd-fractal-next-plane",
                "Next Complex Plane",
                None,
                vec![],
                CommandCategory::Fractal,
                Some(InspectorTab::Fractal),
            ),
            spec(
                "fractal.toggle-julia",
                Command::ToggleJuliaMode,
                "cmd-fractal-toggle-julia",
                "Toggle Mandelbrot / Julia Mode",
                Some(Shortcut::single(KeyCode::char('M'))),
                vec![],
                CommandCategory::Fractal,
                Some(InspectorTab::Fractal),
            ),
            spec(
                "fractal.toggle-julia-explorer",
                Command::ToggleJuliaExplorer,
                "cmd-fractal-toggle-julia-explorer",
                "Toggle Live Julia Explorer",
                Some(Shortcut::single(KeyCode::char('J'))),
                vec![],
                CommandCategory::Fractal,
                Some(InspectorTab::Fractal),
            ),
            spec(
                "fractal.toggle-julia-split",
                Command::ToggleJuliaSplitView,
                "cmd-fractal-toggle-julia-split",
                "Toggle Julia Explorer Split View",
                None,
                vec![],
                CommandCategory::Fractal,
                Some(InspectorTab::Fractal),
            ),
            spec(
                "fractal.toggle-orbit-inspector",
                Command::ToggleOrbitInspector,
                "cmd-fractal-toggle-orbit-inspector",
                "Toggle Orbit Inspector",
                Some(Shortcut::single(KeyCode::char('O'))),
                vec![],
                CommandCategory::Fractal,
                Some(InspectorTab::Fractal),
            ),
            spec(
                "fractal.reset-z0",
                Command::ResetZ0Offset,
                "cmd-fractal-reset-z0",
                "Reset Initial z0 Offset",
                None,
                vec![],
                CommandCategory::Fractal,
                Some(InspectorTab::Fractal),
            ),
            spec(
                "calc.toggle-perturbation",
                Command::TogglePerturbation,
                "cmd-calc-toggle-perturbation",
                "Toggle Force Perturbation",
                None,
                vec![],
                CommandCategory::Calculation,
                Some(InspectorTab::Calculation),
            ),
            spec(
                "calc.toggle-periodicity",
                Command::TogglePeriodicity,
                "cmd-calc-toggle-periodicity",
                "Toggle Periodicity Checking",
                Some(Shortcut::single(KeyCode::char('K'))),
                vec![],
                CommandCategory::Calculation,
                Some(InspectorTab::Calculation),
            ),
            spec(
                "filter.toggle-edge",
                Command::ToggleFilter(FilterId::Edge),
                "cmd-filter-toggle-edge",
                "Filter: Toggle Edge Detection",
                None,
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
            spec(
                "filter.toggle-emboss",
                Command::ToggleFilter(FilterId::Emboss),
                "cmd-filter-toggle-emboss",
                "Filter: Toggle Emboss",
                None,
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
            spec(
                "filter.toggle-3d",
                Command::ToggleFilter(FilterId::ThreeD),
                "cmd-filter-toggle-3d",
                "Filter: Toggle Pseudo-3D",
                Some(Shortcut::single(KeyCode::char('W'))),
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
            spec(
                "filter.toggle-stereogram",
                Command::ToggleFilter(FilterId::Stereogram),
                "cmd-filter-toggle-stereogram",
                "Filter: Toggle SIRDS Stereogram",
                None,
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
            spec(
                "filter.toggle-starfield",
                Command::ToggleFilter(FilterId::Starfield),
                "cmd-filter-toggle-starfield",
                "Filter: Toggle Starfield",
                None,
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
            spec(
                "filter.toggle-antialias",
                Command::ToggleFilter(FilterId::Antialias),
                "cmd-filter-toggle-antialias",
                "Filter: Toggle Antialiasing",
                None,
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
            spec(
                "filter.toggle-blur",
                Command::ToggleFilter(FilterId::MotionBlur),
                "cmd-filter-toggle-blur",
                "Filter: Toggle Motion Blur",
                Some(Shortcut::single(KeyCode::char('B'))),
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
            spec(
                "filter.toggle-rotate",
                Command::ToggleFilter(FilterId::Rotate),
                "cmd-filter-toggle-rotate",
                "Filter: Toggle Rotation",
                Some(Shortcut::single(KeyCode::char('T'))),
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
            spec(
                "filter.reset-all",
                Command::ResetFilters,
                "cmd-filter-reset-all",
                "Filters: Reset All",
                None,
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
            spec(
                "filter.cycle-edge",
                Command::CycleEdgeMode,
                "cmd-filter-cycle-edge",
                "Filter: Cycle Edge Mode",
                None,
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
            spec(
                "filter.cycle-rotate",
                Command::CycleRotateMode,
                "cmd-filter-cycle-rotate",
                "Filter: Cycle Rotation Mode",
                None,
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
            spec(
                "filter.cycle-aa",
                Command::CycleAntialiasMode,
                "cmd-filter-cycle-aa",
                "Filter: Cycle Antialiasing Mode",
                None,
                vec![],
                CommandCategory::View,
                Some(InspectorTab::Filters),
            ),
        ];

        for item in builtins {
            reg.register_available(item);
        }
        let user_meta = Formula::default_user().meta();
        let formulas = FormulaId::ALL
            .map(|id| (id.meta(), Command::SetFormula(id)))
            .into_iter()
            .chain([(user_meta, Command::SetUserFormula)]);
        for (meta, command) in formulas {
            let item = CommandSpec {
                id: format!("fractal.formula.{}", meta.shortname),
                command,
                label_key: format!("cmd-fractal-formula-{}", meta.shortname),
                default_label: format!("Formula: {}", meta.display_name),
                shortcut: None,
                alt_shortcuts: Vec::new(),
                category: CommandCategory::Fractal,
                inspector_tab: Some(InspectorTab::Fractal),
                params: Vec::new(),
            };
            reg.register_available(item);
        }
        let categories = FormulaCategory::ALL
            .into_iter()
            .chain([FormulaCategory::User]);
        for (category, key) in categories.zip("1234567890".chars()) {
            reg.register_available(CommandSpec {
                id: format!("fractal.next-{}", category.id()),
                command: Command::NextFormula(category),
                label_key: format!("cmd-fractal-next-{}", category.id()),
                default_label: format!("Formula: {} (next)", category.display_name()),
                shortcut: Some(Shortcut::single(KeyCode::Char(key))),
                alt_shortcuts: Vec::new(),
                category: CommandCategory::Fractal,
                inspector_tab: Some(InspectorTab::Fractal),
                params: Vec::new(),
            });
        }
        for (menu, id, name, key) in [
            (KeyMenu::File, "file", "File", 'S'),
            (KeyMenu::Filters, "filters", "Filters", 'E'),
            (KeyMenu::Formula, "formula", "Formula Gallery", 'F'),
            (KeyMenu::OutsideColoring, "outside", "Outside Coloring", 'C'),
            (KeyMenu::InsideColoring, "inside", "Inside Coloring", 'I'),
            (KeyMenu::Plane, "plane", "Complex Plane", 'N'),
            // Shift, because `X` opens one of them by chance.
            (KeyMenu::Examples, "examples", "Examples", 'X'),
        ] {
            let key = KeyCode::Char(key);
            let shortcut = match menu {
                KeyMenu::Examples => Shortcut::shift(key),
                _ => Shortcut::single(key),
            };
            reg.register_available(CommandSpec {
                id: format!("menu.{id}"),
                command: Command::ShowKeyMenu(menu),
                label_key: format!("cmd-menu-{id}"),
                default_label: format!("Menu: {name}"),
                shortcut: Some(shortcut),
                alt_shortcuts: Vec::new(),
                category: CommandCategory::View,
                inspector_tab: None,
                params: Vec::new(),
            });
        }
        for plane in PlaneTransform::ALL {
            let item = CommandSpec {
                id: format!("fractal.plane-{}", plane.id()),
                command: Command::SetPlane(plane),
                label_key: format!("cmd-fractal-plane-{}", plane.id()),
                default_label: format!("Plane: {}", plane.display_name()),
                shortcut: None,
                alt_shortcuts: Vec::new(),
                category: CommandCategory::Fractal,
                inspector_tab: Some(InspectorTab::Fractal),
                params: Vec::new(),
            };
            reg.register_available(item);
        }
        for tutorial in tutorials() {
            let item = CommandSpec {
                id: format!("help.tutorial.{}", tutorial.id),
                command: Command::PlayTutorial(tutorial.id.to_string()),
                label_key: format!("cmd-tutorial-{}", tutorial.id),
                default_label: format!("Tutorial: {}", tutorial.title),
                shortcut: None,
                alt_shortcuts: Vec::new(),
                category: CommandCategory::Help,
                inspector_tab: None,
                params: Vec::new(),
            };
            reg.register_available(item);
        }
        reg
    }

    /// Registers a built-in command, unless the browser can't do it.
    fn register_available(&mut self, spec: CommandSpec) {
        let missing_in_browser = matches!(
            spec.command,
            Command::OpenFile
                | Command::SavePosition
                | Command::Quit
                | Command::CopyCoordinates
                | Command::PasteCoordinates
                | Command::CopyPositionUrl
                | Command::DumpCoordinates
                | Command::ToggleFullscreen
                | Command::ToggleJsConsole
                | Command::ToggleRecording
                | Command::ToggleScriptPause
                | Command::StopScript
                | Command::PlayTutorial(_)
                | Command::FocusInspectorTab(InspectorTab::Render)
                | Command::Custom(_)
        );
        if self.platform != Some(Platform::Browser) || !missing_in_browser {
            self.register(spec)
                .expect("built-in command registry must be valid");
        }
    }

    /// The platform whose shortcuts and menus the commands follow.
    pub fn platform(&self) -> Platform {
        self.platform.unwrap_or(Platform::current())
    }

    pub fn register(&mut self, spec: CommandSpec) -> Result<(), CommandError> {
        if spec.id.trim().is_empty() {
            return Err(CommandError::HandlerError(
                "command id must not be empty".to_string(),
            ));
        }
        if self.id_to_index.contains_key(&spec.id) {
            return Err(CommandError::DuplicateId(spec.id));
        }

        let mut new_shortcuts = Vec::with_capacity(1 + spec.alt_shortcuts.len());
        if let Some(sc) = spec.shortcut {
            new_shortcuts.push(sc);
        }
        new_shortcuts.extend(spec.alt_shortcuts.iter().copied());

        let mut seen_local = HashSet::with_capacity(new_shortcuts.len());
        for &sc in &new_shortcuts {
            if !seen_local.insert(sc) || self.shortcut_to_index.contains_key(&sc) {
                return Err(CommandError::DuplicateShortcut(sc));
            }
        }

        let idx = self.specs.len();
        self.id_to_index.insert(spec.id.clone(), idx);
        for sc in new_shortcuts {
            self.shortcut_to_index.insert(sc, idx);
        }
        self.specs.push(spec);
        Ok(())
    }

    pub fn register_with_handler(
        &mut self,
        spec: CommandSpec,
        handler: CommandHandler,
    ) -> Result<(), CommandError> {
        let id = spec.id.clone();
        self.register(spec)?;
        self.custom_handlers.insert(id, handler);
        Ok(())
    }

    #[inline]
    pub fn specs(&self) -> &[CommandSpec] {
        &self.specs
    }

    pub fn get_by_id(&self, id: &str) -> Option<&CommandSpec> {
        self.id_to_index.get(id).map(|&idx| &self.specs[idx])
    }

    pub fn get_by_command(&self, cmd: &Command) -> Option<&CommandSpec> {
        self.specs.iter().find(|s| &s.command == cmd)
    }

    /// Resolves a shortcut to its registered command, suppressing unmodified and
    /// Shift-only printable shortcuts whenever `text_input_focused` is true.
    pub fn lookup_shortcut(
        &self,
        shortcut: Shortcut,
        text_input_focused: bool,
    ) -> Option<&CommandSpec> {
        if text_input_focused && shortcut.could_be_typed() {
            return None;
        }
        self.shortcut_to_index
            .get(&shortcut)
            .map(|&idx| &self.specs[idx])
    }

    /// Fuzzy-searches registered commands across localized and English label, id, and category.
    pub fn search_localized(
        &self,
        query: &str,
        localizer: &xaos_headless::i18n::Localizer,
    ) -> Vec<&CommandSpec> {
        let q = query.trim().to_lowercase();
        if q.is_empty() {
            return self.specs.iter().collect();
        }
        let mut scored: Vec<(i32, usize, &CommandSpec)> = self
            .specs
            .iter()
            .enumerate()
            .filter_map(|(idx, s)| {
                let loc_label = localizer
                    .text_or(&s.label_key, &s.default_label)
                    .to_lowercase();
                let loc_cat = localizer
                    .text_or(s.category.label_key(), s.category.label())
                    .to_lowercase();
                let label_score = fuzzy_score(&q, &loc_label)
                    .into_iter()
                    .chain(fuzzy_score(&q, &s.default_label.to_lowercase()))
                    .max();
                let id_score = fuzzy_score(&q, &s.id.to_lowercase());
                let cat_score = fuzzy_score(&q, &loc_cat)
                    .into_iter()
                    .chain(fuzzy_score(&q, &s.category.label().to_lowercase()))
                    .max()
                    .map(|v| v - 5);
                let best = [label_score, id_score, cat_score]
                    .into_iter()
                    .flatten()
                    .max()?;
                Some((best, idx, s))
            })
            .collect();
        scored.sort_by(|a, b| b.0.cmp(&a.0).then_with(|| a.1.cmp(&b.1)));
        scored.into_iter().map(|(_, _, s)| s).collect()
    }

    /// Fuzzy-searches registered commands across label, id, and category name.
    pub fn search(&self, query: &str) -> Vec<&CommandSpec> {
        let q = query.trim().to_ascii_lowercase();
        if q.is_empty() {
            return self.specs.iter().collect();
        }
        let mut scored: Vec<(i32, usize, &CommandSpec)> = self
            .specs
            .iter()
            .enumerate()
            .filter_map(|(idx, s)| {
                let label_score = fuzzy_score(&q, &s.default_label.to_ascii_lowercase());
                let id_score = fuzzy_score(&q, &s.id.to_ascii_lowercase());
                let cat_score =
                    fuzzy_score(&q, &s.category.label().to_ascii_lowercase()).map(|v| v - 5);
                let best = [label_score, id_score, cat_score]
                    .into_iter()
                    .flatten()
                    .max()?;
                Some((best, idx, s))
            })
            .collect();
        scored.sort_by(|a, b| b.0.cmp(&a.0).then_with(|| a.1.cmp(&b.1)));
        scored.into_iter().map(|(_, _, s)| s).collect()
    }

    /// Dispatches a command against `session`, returning any required frontend [`UiEffect`].
    pub fn dispatch(
        &self,
        cmd: &Command,
        session: &mut SessionController,
    ) -> Result<UiEffect, CommandError> {
        match cmd {
            Command::New => Ok(UiEffect::New),
            Command::OpenFile => Ok(UiEffect::OpenFileDialog),
            Command::OpenRandomExample => Ok(UiEffect::OpenRandomExample),
            Command::SavePosition => Ok(UiEffect::SavePositionDialog),
            Command::Quit => Ok(UiEffect::Quit),
            Command::Undo => Ok(UiEffect::UndoResult(session.undo())),
            Command::Redo => Ok(UiEffect::RedoResult(session.redo())),
            Command::CopyCoordinates => Ok(UiEffect::CopyCoordinates(
                session.format_coordinates_compact(),
            )),
            Command::CopyPositionUrl => Ok(UiEffect::CopyPositionUrl(encode_position_url(
                session.state(),
            ))),
            Command::PasteCoordinates => Ok(UiEffect::RequestPasteCoordinates),
            Command::DumpCoordinates => {
                Ok(UiEffect::DumpCoordinates(session.format_coordinates_dump()))
            }
            Command::ResetView => {
                session.reset_view();
                Ok(UiEffect::None)
            }
            Command::Recalculate => {
                session.force_recalculate();
                Ok(UiEffect::None)
            }
            Command::InterruptCalculation => Ok(UiEffect::InterruptCalculation),
            Command::CancelAutoZoom => {
                session.cancel_auto_zoom();
                Ok(UiEffect::None)
            }
            Command::ToggleAutopilot => {
                session.toggle_autopilot();
                Ok(UiEffect::ToggleAutopilot(session.autopilot_enabled()))
            }
            Command::ToggleGrid => Ok(UiEffect::ToggleGrid),
            Command::ToggleStatus => Ok(UiEffect::ToggleStatus),
            Command::ToggleHideMessages => Ok(UiEffect::ToggleHideMessages),
            Command::SpeedUp => {
                session.scale_zoom_speed(SPEED_STEP_FACTOR);
                Ok(UiEffect::None)
            }
            Command::SpeedDown => {
                session.scale_zoom_speed(1.0 / SPEED_STEP_FACTOR);
                Ok(UiEffect::None)
            }
            Command::IncreaseIterations => {
                session.scale_iter_multiplier(ITER_STEP_FACTOR);
                Ok(UiEffect::None)
            }
            Command::DecreaseIterations => {
                session.scale_iter_multiplier(1.0 / ITER_STEP_FACTOR);
                Ok(UiEffect::None)
            }
            Command::ToggleSmoothColoring => {
                session.toggle_smooth_coloring();
                Ok(UiEffect::None)
            }
            Command::TogglePaletteCycling => {
                session.toggle_palette_cycling();
                Ok(UiEffect::None)
            }
            Command::ReversePaletteCycling => {
                session.reverse_palette_cycling();
                Ok(UiEffect::None)
            }
            Command::ShiftPaletteForward => {
                session.shift_palette_steps(8);
                Ok(UiEffect::None)
            }
            Command::ShiftPaletteBackward => {
                session.shift_palette_steps(-8);
                Ok(UiEffect::None)
            }
            Command::DefaultPalette => {
                session.record_history("Edit");
                session.set_palette_preset(0);
                session.set_palette_phase(0.0);
                session.record_history("Default Palette");
                Ok(UiEffect::None)
            }
            Command::RandomPalette => {
                // Each palette is its own undo step, so one that was passed by can be recovered.
                session.record_history("Edit");
                let (seed, algorithm) = random_xaos_palette();
                session.generate_random_palette(seed, algorithm);
                session.set_palette_phase(0.0);
                session.record_history("Random Palette");
                Ok(UiEffect::None)
            }
            Command::CycleInterpolationSpace => {
                let cur = session.state().palette.interpolation;
                let idx = InterpolationSpace::ALL
                    .iter()
                    .position(|&sp| sp == cur)
                    .unwrap_or(0);
                let next = InterpolationSpace::ALL[(idx + 1) % InterpolationSpace::ALL.len()];
                session.set_palette_interpolation(next);
                Ok(UiEffect::None)
            }
            Command::NextOutColorMode => {
                session.next_out_color_mode();
                Ok(UiEffect::None)
            }
            Command::NextInColorMode => {
                session.next_in_color_mode();
                Ok(UiEffect::None)
            }
            Command::NextOutTrueColorMode => {
                let next = session.state().palette.coloring.out_tcolor.next();
                session.set_out_tcolor_mode(next);
                Ok(UiEffect::None)
            }
            Command::NextInTrueColorMode => {
                let next = session.state().palette.coloring.in_tcolor.next();
                session.set_in_tcolor_mode(next);
                Ok(UiEffect::None)
            }
            Command::ToggleDistanceEstimation => {
                session.toggle_de_shading();
                Ok(UiEffect::None)
            }
            Command::NextPalette => {
                session.next_palette();
                Ok(UiEffect::None)
            }
            Command::PrevPalette => {
                session.prev_palette();
                Ok(UiEffect::None)
            }
            Command::NextPlane => {
                session.next_plane();
                Ok(UiEffect::None)
            }
            Command::SetFormula(formula) => {
                session.set_formula(*formula);
                Ok(UiEffect::None)
            }
            Command::SetUserFormula => Ok(UiEffect::UserFormula { next: false }),
            Command::NextFormula(FormulaCategory::User) => Ok(UiEffect::UserFormula { next: true }),
            Command::NextFormula(category) => {
                if let Some(formula) = next_formula(*category, &session.state().formula) {
                    session.set_formula(formula);
                }
                Ok(UiEffect::None)
            }
            Command::SetPlane(plane) => {
                session.set_plane(*plane);
                Ok(UiEffect::None)
            }
            Command::ToggleJuliaMode => Ok(UiEffect::ToggleJuliaMode),
            Command::ToggleJuliaExplorer => {
                session.toggle_julia_explorer();
                Ok(UiEffect::None)
            }
            Command::ToggleJuliaSplitView => {
                session.toggle_julia_split_view();
                Ok(UiEffect::None)
            }
            Command::ToggleOrbitInspector => {
                session.toggle_orbit_inspector();
                Ok(UiEffect::None)
            }
            Command::ResetZ0Offset => {
                session.reset_z0_offset();
                Ok(UiEffect::None)
            }
            Command::TogglePerturbation => {
                session.toggle_force_perturbation();
                Ok(UiEffect::None)
            }
            Command::TogglePeriodicity => {
                session.toggle_periodicity();
                Ok(UiEffect::None)
            }
            Command::ToggleFilter(FilterId::Rotate) => {
                toggle_rotation(session);
                Ok(UiEffect::None)
            }
            Command::ToggleFilter(id) => {
                session.toggle_filter(*id);
                Ok(UiEffect::None)
            }
            Command::ResetFilters => {
                session.reset_filters();
                Ok(UiEffect::None)
            }
            Command::CycleEdgeMode => {
                let mut cfg = session.state().filters;
                cfg.edge.mode = match cfg.edge.mode {
                    EdgeMode::Xaos1 => EdgeMode::Xaos2,
                    EdgeMode::Xaos2 => EdgeMode::Sobel,
                    EdgeMode::Sobel => EdgeMode::Xaos1,
                };
                session.set_filters(cfg);
                Ok(UiEffect::None)
            }
            Command::CycleRotateMode => {
                let next = match session.state().filters.rotate.mode {
                    RotateMode::FastBilinear => RotateMode::FastBicubic,
                    RotateMode::FastBicubic => RotateMode::ExactAnalytic,
                    RotateMode::ExactAnalytic => RotateMode::FastBilinear,
                };
                session.set_rotate_mode(next);
                Ok(UiEffect::None)
            }
            Command::CycleAntialiasMode => {
                let mut cfg = session.state().filters;
                cfg.antialias.mode = match cfg.antialias.mode {
                    AntialiasMode::Adaptive => AntialiasMode::Ssaa2x2,
                    AntialiasMode::Ssaa2x2 => AntialiasMode::Ssaa4x4,
                    AntialiasMode::Ssaa4x4 => AntialiasMode::Adaptive,
                };
                session.set_filters(cfg);
                Ok(UiEffect::None)
            }
            Command::ToggleZenMode => Ok(UiEffect::ToggleZenMode),
            Command::ToggleFullscreen => Ok(UiEffect::ToggleFullscreen),
            Command::ToggleInspector => Ok(UiEffect::ToggleInspector),
            Command::ToggleHud => Ok(UiEffect::ToggleHud),
            Command::ToggleJsConsole => Ok(UiEffect::ToggleJsConsole),
            Command::ToggleRecording => Ok(UiEffect::ToggleRecording),
            Command::ToggleScriptPause => Ok(UiEffect::ToggleScriptPause),
            Command::StopScript => Ok(UiEffect::StopScript),
            Command::FocusInspectorTab(tab) => Ok(UiEffect::FocusInspectorTab(*tab)),
            Command::ShowInspectorPart(part) => Ok(UiEffect::ShowInspectorPart(*part)),
            Command::ShowKeyMenu(menu) => Ok(UiEffect::ShowKeyMenu(*menu)),
            Command::OpenCommandPalette => Ok(UiEffect::OpenCommandPalette),
            Command::ShowAbout => Ok(UiEffect::ShowAbout),
            Command::ShowShortcuts => Ok(UiEffect::ShowShortcuts),
            Command::OpenHelp => Ok(UiEffect::OpenUrl(document_url("user-guide.md"))),
            Command::OpenFaq => Ok(UiEffect::OpenUrl(document_url("faq.md"))),
            Command::OpenRepository => Ok(UiEffect::OpenUrl(REPOSITORY_URL.to_string())),
            Command::PlayTutorial(id) => Ok(UiEffect::PlayTutorial(id.clone())),
            Command::Custom(id) => {
                if let Some(handler) = self.custom_handlers.get(id) {
                    handler(session).map_err(CommandError::HandlerError)
                } else if self.id_to_index.contains_key(id) {
                    Ok(UiEffect::CustomAction { id: id.clone() })
                } else {
                    Err(CommandError::UnknownCommand(id.clone()))
                }
            }
        }
    }

    pub fn dispatch_by_id(
        &self,
        id: &str,
        session: &mut SessionController,
    ) -> Result<UiEffect, CommandError> {
        let spec = self
            .get_by_id(id)
            .ok_or_else(|| CommandError::UnknownCommand(id.to_string()))?;
        self.dispatch(&spec.command, session)
    }

    /// Validates completeness, non-empty metadata, and shortcut/id uniqueness.
    pub fn validate(&self) -> Result<(), Vec<String>> {
        let mut errors = Vec::new();
        let mut seen_ids = HashSet::new();
        let mut seen_shortcuts = HashSet::new();

        for s in &self.specs {
            if s.id.trim().is_empty() {
                errors.push("command has empty id".to_string());
            } else if !seen_ids.insert(s.id.as_str()) {
                errors.push(format!("duplicate command id '{}'", s.id));
            }
            if s.label_key.trim().is_empty() {
                errors.push(format!("command '{}' has empty label_key", s.id));
            }
            if s.default_label.trim().is_empty() {
                errors.push(format!("command '{}' has empty default_label", s.id));
            }
            for sc in s.shortcut.iter().chain(s.alt_shortcuts.iter()) {
                if !seen_shortcuts.insert(*sc) {
                    errors.push(format!(
                        "duplicate shortcut '{}' on command '{}'",
                        sc.display_label(),
                        s.id
                    ));
                }
            }
        }

        for builtin in Command::all_builtin() {
            if self.get_by_command(&builtin).is_none() {
                errors.push(format!("missing built-in command {builtin:?}"));
            }
        }

        if errors.is_empty() {
            Ok(())
        } else {
            Err(errors)
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn spec(
    id: &str,
    command: Command,
    label_key: &str,
    default_label: &str,
    shortcut: Option<Shortcut>,
    alt_shortcuts: Vec<Shortcut>,
    category: CommandCategory,
    inspector_tab: Option<InspectorTab>,
) -> CommandSpec {
    CommandSpec {
        id: id.to_string(),
        command,
        label_key: label_key.to_string(),
        default_label: default_label.to_string(),
        shortcut,
        alt_shortcuts,
        category,
        inspector_tab,
        params: Vec::new(),
    }
}

/// Simple case-normalized fuzzy scorer favoring exact prefix and contiguous matches.
fn fuzzy_score(query: &str, candidate: &str) -> Option<i32> {
    if candidate == query {
        return Some(1000);
    }
    if candidate.starts_with(query) {
        return Some(500 - candidate.len().saturating_sub(query.len()) as i32);
    }
    if let Some(pos) = candidate.find(query) {
        return Some(300 - pos as i32 - candidate.len().saturating_sub(query.len()) as i32 / 2);
    }
    let mut score = 0i32;
    let mut last_match: Option<usize> = None;
    let mut q_chars = query.chars().peekable();
    for (idx, c) in candidate.chars().enumerate() {
        if q_chars.peek() == Some(&c) {
            q_chars.next();
            score += 10;
            if let Some(prev) = last_match {
                if idx == prev + 1 {
                    score += 8;
                }
            }
            last_match = Some(idx);
        }
    }
    if q_chars.peek().is_none() {
        Some(score - candidate.len().saturating_sub(query.len()) as i32 / 4)
    } else {
        None
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use xaos_core::palette::OutColorMode;

    #[test]
    fn default_command_registry_validates_with_no_duplicate_shortcuts_or_ids() {
        for platform in [Platform::Mac, Platform::WindowsLinux] {
            let reg = CommandRegistry::for_platform(platform);
            assert_eq!(reg.validate(), Ok(()), "{platform:?}");
        }
        let reg = CommandRegistry::with_defaults();

        // Every InspectorTab has a focus command.
        for tab in InspectorTab::ALL {
            let cmd = Command::FocusInspectorTab(tab);
            let spec = reg
                .get_by_command(&cmd)
                .unwrap_or_else(|| panic!("missing command for {tab:?}"));
            assert_eq!(spec.inspector_tab, Some(tab));
        }

        // Letter key casing normalizes to the same shortcut.
        assert_eq!(
            Shortcut::single(KeyCode::char('r')),
            Shortcut::single(KeyCode::Char('R'))
        );
    }

    #[test]
    fn command_registry_rejects_duplicate_id_and_shortcut() {
        let mut reg = CommandRegistry::with_defaults();
        let dup_id = spec(
            "view.reset",
            Command::Custom("dup-id".to_string()),
            "cmd-dup",
            "Duplicate ID",
            None,
            vec![],
            CommandCategory::View,
            None,
        );
        assert_eq!(
            reg.register(dup_id),
            Err(CommandError::DuplicateId("view.reset".to_string()))
        );

        let dup_sc = spec(
            "custom.dup-shortcut",
            Command::Custom("custom.dup-shortcut".to_string()),
            "cmd-dup-sc",
            "Duplicate Shortcut",
            Some(Shortcut::single(KeyCode::char('r'))),
            vec![],
            CommandCategory::View,
            None,
        );
        assert_eq!(
            reg.register(dup_sc),
            Err(CommandError::DuplicateShortcut(Shortcut::single(
                KeyCode::Char('R')
            )))
        );

        // Alt shortcuts also collide with existing primary/alt shortcuts.
        let dup_alt = spec(
            "custom.dup-alt",
            Command::Custom("custom.dup-alt".to_string()),
            "cmd-dup-alt",
            "Duplicate Alt",
            None,
            vec![Shortcut::single(KeyCode::char('g'))],
            CommandCategory::View,
            None,
        );
        assert_eq!(
            reg.register(dup_alt),
            Err(CommandError::DuplicateShortcut(Shortcut::single(
                KeyCode::Char('G')
            )))
        );
    }

    #[test]
    fn command_registry_focus_gating_suppresses_single_key_shortcuts() {
        let reg = CommandRegistry::with_defaults();
        let tab = Shortcut::single(KeyCode::Tab);
        let grid_g = Shortcut::single(KeyCode::char('g'));
        let recalc_r = Shortcut::single(KeyCode::char('r'));
        let cmd_k = Shortcut::primary(KeyCode::char('k'));
        let shift_z = Shortcut::shift(KeyCode::char('z'));

        assert!(reg.lookup_shortcut(tab, false).is_some());
        assert!(reg.lookup_shortcut(grid_g, false).is_some());
        assert!(reg.lookup_shortcut(recalc_r, false).is_some());
        assert!(reg.lookup_shortcut(tab, true).is_none());
        assert!(reg.lookup_shortcut(grid_g, true).is_none());
        assert!(reg.lookup_shortcut(recalc_r, true).is_none());

        assert_eq!(
            reg.lookup_shortcut(cmd_k, true).map(|s| s.id.as_str()),
            Some("window.command-palette")
        );
        assert!(reg.lookup_shortcut(shift_z, false).is_some());
        assert!(reg.lookup_shortcut(shift_z, true).is_none());
    }

    #[test]
    fn number_keys_step_through_the_categories() {
        let keys: [(char, &[&str]); 9] = [
            (
                '1',
                &[
                    "mandel", "mandel3", "mandel4", "mandel5", "mandel6", "mandel9",
                ],
            ),
            ('2', &["mbar", "burningship", "mlambda", "trice"]),
            ('3', &["phoenix", "manowar", "spider", "octo"]),
            ('4', &["magnet", "magnet2"]),
            ('5', &["catseye", "beryl"]),
            ('6', &["newton", "newton4"]),
            ('7', &["sier", "goldsier", "carpet", "carpet4"]),
            ('8', &["barnsley", "barnsley2", "barnsley3", "symbarn"]),
            ('9', &["koch", "hornflake", "circle7", "clock"]),
        ];
        for platform in Platform::ALL {
            let reg = CommandRegistry::for_platform(platform);
            let mut session = SessionController::new();
            session.set_formula(session.user_formula());
            let press = |key, session: &mut SessionController| {
                let shortcut = Shortcut::single(KeyCode::Char(key));
                let spec = reg.lookup_shortcut(shortcut, false).unwrap();
                assert!(spec.command.is_blocked_by_script());
                assert!(reg.lookup_shortcut(shortcut, true).is_none());
                reg.dispatch(&spec.command, session).unwrap()
            };
            for (key, names) in keys {
                for name in names.iter().chain(names.first()) {
                    press(key, &mut session);
                    assert_eq!(session.state().formula.meta().shortname, *name);
                }
            }
            let next = UiEffect::UserFormula { next: true };
            assert_eq!(press('0', &mut session), next);
            for letter in 'A'..='V' {
                let shortcut = Shortcut::shift(KeyCode::Char(letter));
                assert!(reg.lookup_shortcut(shortcut, false).is_none());
            }
            // The tabs keep their keys.
            for (key, tab) in ('1'..='9').zip(InspectorTab::ALL) {
                let spec = reg.lookup_shortcut(Shortcut::primary(KeyCode::Char(key)), true);
                match spec {
                    Some(spec) => assert_eq!(spec.command, Command::FocusInspectorTab(tab)),
                    None => assert_eq!((platform, tab), (Platform::Browser, InspectorTab::Render)),
                }
            }
        }
    }

    #[test]
    fn letters_and_signs_have_the_uses_of_xaos() {
        let single = Shortcut::single;
        let keys = [
            (single(KeyCode::char('A')), Command::ToggleAutopilot),
            (single(KeyCode::char('D')), Command::DefaultPalette),
            (
                single(KeyCode::char('S')),
                Command::ShowKeyMenu(KeyMenu::File),
            ),
            (
                single(KeyCode::char('E')),
                Command::ShowKeyMenu(KeyMenu::Filters),
            ),
            (
                single(KeyCode::char('C')),
                Command::ShowKeyMenu(KeyMenu::OutsideColoring),
            ),
            (
                single(KeyCode::char('F')),
                Command::ShowKeyMenu(KeyMenu::Formula),
            ),
            (
                single(KeyCode::char('I')),
                Command::ShowKeyMenu(KeyMenu::InsideColoring),
            ),
            (
                single(KeyCode::char('N')),
                Command::ShowKeyMenu(KeyMenu::Plane),
            ),
            (single(KeyCode::char('G')), Command::ToggleGrid),
            (single(KeyCode::char('H')), Command::OpenHelp),
            (single(KeyCode::char('J')), Command::ToggleJuliaExplorer),
            (single(KeyCode::char('K')), Command::TogglePeriodicity),
            (single(KeyCode::char('L')), Command::ToggleHud),
            (single(KeyCode::char('M')), Command::ToggleJuliaMode),
            (single(KeyCode::char('P')), Command::RandomPalette),
            (single(KeyCode::char('R')), Command::Recalculate),
            (single(KeyCode::char('U')), Command::Undo),
            (single(KeyCode::char('V')), Command::ToggleHideMessages),
            (single(KeyCode::char('Y')), Command::TogglePaletteCycling),
            (
                Shortcut::shift(KeyCode::char('Y')),
                Command::ReversePaletteCycling,
            ),
            (single(KeyCode::char('Z')), Command::InterruptCalculation),
            (single(KeyCode::Slash), Command::ToggleStatus),
            (single(KeyCode::Plus), Command::ShiftPaletteForward),
            (single(KeyCode::Minus), Command::ShiftPaletteBackward),
            (single(KeyCode::Right), Command::IncreaseIterations),
            (single(KeyCode::Left), Command::DecreaseIterations),
            (
                Shortcut::shift(KeyCode::Exclamation),
                Command::ToggleJsConsole,
            ),
        ];
        for platform in Platform::ALL {
            let reg = CommandRegistry::for_platform(platform);
            for (key, command) in &keys {
                let found = reg.lookup_shortcut(*key, false).map(|s| &s.command);
                let missing = platform == Platform::Browser && *command == Command::ToggleJsConsole;
                assert_eq!(found, (!missing).then_some(command), "{key:?} {platform:?}");
                assert!(reg.lookup_shortcut(*key, true).is_none(), "{key:?}");
            }
            // Not a key of XaoS. It must stay apart from Z and from Redo.
            let reset = reg.lookup_shortcut(Shortcut::shift(KeyCode::char('Z')), false);
            assert_eq!(reset.map(|s| &s.command), Some(&Command::ResetView));
            let examples = reg.lookup_shortcut(Shortcut::shift(KeyCode::char('X')), false);
            let command = Command::ShowKeyMenu(KeyMenu::Examples);
            assert_eq!(examples.map(|s| &s.command), Some(&command));
            // Not keys of XaoS, or for a dialog there.
            for (key, command) in [
                (
                    KeyCode::char('B'),
                    Command::ToggleFilter(FilterId::MotionBlur),
                ),
                (KeyCode::char('T'), Command::ToggleFilter(FilterId::Rotate)),
                (KeyCode::char('W'), Command::ToggleFilter(FilterId::ThreeD)),
                (KeyCode::char('X'), Command::OpenRandomExample),
                (KeyCode::Period, Command::ToggleScriptPause),
            ] {
                let found = reg.lookup_shortcut(Shortcut::single(key), false);
                let missing =
                    platform == Platform::Browser && command == Command::ToggleScriptPause;
                assert_eq!(found.map(|s| &s.command), (!missing).then_some(&command));
            }
        }
    }

    #[test]
    fn the_rotation_command_turns_and_stops_the_picture() {
        let reg = CommandRegistry::with_defaults();
        let mut session = SessionController::new();
        let toggle = Command::ToggleFilter(FilterId::Rotate);
        reg.dispatch(&toggle, &mut session).unwrap();
        assert!(session.turns_continuously());
        let speed = session.state().filters.rotate.continuous_speed_rad;
        assert_eq!(speed.to_degrees().round(), 10.0);

        // It stops where it is, and also starts from a view that was turned by hand.
        let mut filters = session.state().filters;
        filters.rotate.angle_rad = 0.5;
        session.set_filters(filters);
        reg.dispatch(&toggle, &mut session).unwrap();
        assert!(!session.turns_continuously());
        assert_eq!(session.state().angle_rad, 0.5);
        assert!(session.state().filters.rotate.enabled);
        reg.dispatch(&toggle, &mut session).unwrap();
        assert!(session.turns_continuously());
    }

    #[test]
    fn left_and_right_change_the_speed_of_what_runs() {
        let mut session = SessionController::new();
        assert!(!adjust_running_speed(&mut session, true));

        let mut filters = session.state().filters;
        filters.rotate.enabled = true;
        filters.rotate.continuous_speed_rad = 1.0_f64.to_radians();
        session.set_filters(filters);
        let degrees = |session: &SessionController| {
            let speed = session.state().filters.rotate.continuous_speed_rad;
            speed.to_degrees().round()
        };
        assert!(adjust_running_speed(&mut session, true));
        assert_eq!(degrees(&session), 2.0);
        for expected in [1.0, -1.0, -2.0] {
            assert!(adjust_running_speed(&mut session, false));
            assert_eq!(degrees(&session), expected);
        }

        // The cycling comes first.
        session.set_palette_cycling(true);
        let speed = session.state().palette.cycle_speed;
        assert!(adjust_running_speed(&mut session, false));
        assert_eq!(session.state().palette.cycle_speed, speed - 1.0);
        assert_eq!(degrees(&session), -2.0);
    }

    #[test]
    fn redo_help_and_settings_have_the_keys_of_each_platform() {
        let redo = [
            Shortcut::primary(KeyCode::char('Y')),
            Shortcut::primary_shift(KeyCode::char('Z')),
        ];
        for platform in Platform::ALL {
            let reg = CommandRegistry::for_platform(platform);
            let mac = platform == Platform::Mac;
            let command = |sc| reg.lookup_shortcut(sc, true).map(|s| s.command.clone());
            assert_eq!(command(redo[0]), (!mac).then_some(Command::Redo));
            assert_eq!(command(redo[1]), Some(Command::Redo));
            let shown = reg.get_by_command(&Command::Redo).unwrap().shortcut;
            assert_eq!(shown, Some(redo[usize::from(mac)]));
            // Works while a text field has the focus.
            assert_eq!(
                command(Shortcut::single(KeyCode::F1)),
                (platform == Platform::WindowsLinux).then_some(Command::OpenHelp)
            );
            assert_eq!(
                command(Shortcut::primary(KeyCode::Comma)),
                Some(Command::FocusInspectorTab(InspectorTab::Settings))
            );
        }
    }

    #[test]
    fn help_links_lead_to_the_repository() {
        let reg = CommandRegistry::with_defaults();
        let mut session = SessionController::new();
        for (command, end) in [
            (Command::OpenHelp, "/blob/main/docs/user-guide.md"),
            (Command::OpenFaq, "/blob/main/docs/faq.md"),
            (Command::OpenRepository, ""),
        ] {
            assert_eq!(
                reg.dispatch(&command, &mut session),
                Ok(UiEffect::OpenUrl(format!("{REPOSITORY_URL}{end}")))
            );
        }
    }

    #[test]
    fn the_default_palette_is_one_undo_step() {
        let reg = CommandRegistry::with_defaults();
        let mut session = SessionController::new();
        session.set_palette_preset(1);
        session.set_palette_phase(5.0);
        reg.dispatch(&Command::DefaultPalette, &mut session)
            .unwrap();
        assert_eq!(session.state().palette.preset_index, 0);
        assert_eq!(session.state().palette.phase, 0.0);
        assert!(session.undo());
        assert_eq!(session.state().palette.preset_index, 1);
        assert_eq!(session.state().palette.phase, 5.0);
    }

    #[test]
    fn command_registry_fuzzy_search_and_dispatch() {
        let mut reg = CommandRegistry::with_defaults();
        let results = reg.search("zen");
        assert!(!results.is_empty());
        assert_eq!(results[0].id, "view.toggle-zen");

        assert_eq!(reg.search("").len(), reg.specs().len());

        let mut session = SessionController::new();
        assert!(!session.state().palette.smooth_coloring);
        assert_eq!(
            session.state().palette.coloring.out_mode,
            OutColorMode::Iter
        );
        reg.dispatch(&Command::ToggleSmoothColoring, &mut session)
            .unwrap();
        assert!(session.state().palette.smooth_coloring);
        assert_eq!(
            session.state().palette.coloring.out_mode,
            OutColorMode::Smooth
        );
        reg.dispatch(&Command::ToggleSmoothColoring, &mut session)
            .unwrap();
        assert!(!session.state().palette.smooth_coloring);

        reg.dispatch_by_id("color.next-palette", &mut session)
            .unwrap();
        assert_eq!(session.state().palette.preset_index, 1);

        reg.dispatch_by_id("color.prev-palette", &mut session)
            .unwrap();
        assert_eq!(session.state().palette.preset_index, 0);

        reg.dispatch(&Command::SpeedUp, &mut session).unwrap();
        assert!((session.kinematics().speed_multiplier() - 1.25).abs() < 1e-12);

        let custom_spec = spec(
            "custom.test-action",
            Command::Custom("custom.test-action".to_string()),
            "cmd-custom-test",
            "Custom Test Action",
            None,
            vec![],
            CommandCategory::Calculation,
            None,
        );
        reg.register_with_handler(
            custom_spec,
            Box::new(|s| {
                s.toggle_periodicity();
                Ok(UiEffect::CustomAction {
                    id: "custom.test-action".to_string(),
                })
            }),
        )
        .unwrap();

        assert!(session.state().calculation.use_periodicity);
        let eff = reg
            .dispatch_by_id("custom.test-action", &mut session)
            .unwrap();
        assert_eq!(
            eff,
            UiEffect::CustomAction {
                id: "custom.test-action".to_string()
            }
        );
        assert!(!session.state().calculation.use_periodicity);

        assert!(matches!(
            reg.dispatch_by_id("does.not.exist", &mut session),
            Err(CommandError::UnknownCommand(_))
        ));
    }

    #[test]
    fn set_formula_command_updates_session_mode_viewport_and_bailout() {
        let reg = CommandRegistry::with_defaults();
        let mut session = SessionController::new();
        session.set_smooth_coloring(true);

        reg.dispatch(&Command::SetFormula(FormulaId::Newton), &mut session)
            .unwrap();
        assert_eq!(session.state().formula, FormulaId::Newton);
        assert_eq!(session.state().calculation.bailout_radius_sq, 4.0);
        assert!(!session.state().mode.is_julia());

        reg.dispatch(&Command::SetFormula(FormulaId::Phoenix), &mut session)
            .unwrap();
        assert_eq!(session.state().formula, FormulaId::Phoenix);
        assert!(session.state().mode.is_julia());
        assert_eq!(session.state().calculation.bailout_radius_sq, 4.0);

        reg.dispatch_by_id("fractal.formula.burningship", &mut session)
            .unwrap();
        assert_eq!(session.state().formula, FormulaId::BurningShip);
        assert!((session.viewport().center_x.to_f64() - (-0.4)).abs() < 1e-9);
    }

    #[test]
    fn set_formula_command_loads_the_bailout_in_every_coloring() {
        let reg = CommandRegistry::with_defaults();
        for smooth in [false, true] {
            let mut session = SessionController::new();
            session.set_smooth_coloring(smooth);
            for formula in FormulaId::ALL {
                reg.dispatch(&Command::SetFormula(formula), &mut session)
                    .unwrap();
                assert_eq!(
                    session.state().calculation.bailout_radius_sq,
                    formula.meta().default_bailout_sq,
                    "{formula:?} smooth={smooth}"
                );
            }
        }
    }

    #[test]
    fn julia_and_orbit_commands_dispatch_and_bind_cleanly() {
        let reg = CommandRegistry::with_defaults();
        let mut session = SessionController::new();

        let eff = reg
            .dispatch(&Command::ToggleJuliaMode, &mut session)
            .unwrap();
        assert_eq!(eff, UiEffect::ToggleJuliaMode);

        reg.dispatch_by_id("fractal.toggle-julia-explorer", &mut session)
            .unwrap();
        assert_eq!(
            session.state().julia_explorer_mode,
            xaos_core::nav::JuliaExplorerMode::Pip
        );

        reg.dispatch_by_id("fractal.toggle-julia-split", &mut session)
            .unwrap();
        assert_eq!(
            session.state().julia_explorer_mode,
            xaos_core::nav::JuliaExplorerMode::SplitView
        );

        reg.dispatch_by_id("fractal.toggle-orbit-inspector", &mut session)
            .unwrap();
        assert!(session.state().orbit_inspector_enabled);

        session.set_z0_offset(0.25, -0.15);
        reg.dispatch_by_id("fractal.reset-z0", &mut session)
            .unwrap();
        assert_eq!(session.state().z0_offset, (0.0, 0.0));
    }

    #[test]
    fn each_random_palette_is_one_undo_step() {
        let reg = CommandRegistry::with_defaults();
        for cycling in [false, true] {
            let mut session = SessionController::new();
            if cycling {
                reg.dispatch_by_id("color.toggle-cycle", &mut session)
                    .unwrap();
                assert!(session.state().palette.cycle_enabled);
            }
            let mut phase = 0.0;
            // Stands in for the frames that cycle the colors between two key presses.
            let mut cycle = |session: &mut SessionController| {
                if cycling {
                    phase += 3.0;
                    session.set_palette_phase(phase);
                }
            };
            let mut seeds = vec![session.state().palette.procedural_seed];
            for _ in 0..4 {
                cycle(&mut session);
                reg.dispatch_by_id("color.random-palette", &mut session)
                    .unwrap();
                seeds.push(session.state().palette.procedural_seed);
            }
            for seed in seeds.iter().rev().skip(1) {
                cycle(&mut session);
                assert!(session.undo());
                assert_eq!(session.state().palette.procedural_seed, *seed);
            }
            for seed in &seeds[1..] {
                cycle(&mut session);
                assert!(session.redo());
                assert_eq!(session.state().palette.procedural_seed, *seed);
            }
        }
    }

    #[test]
    fn palette_commands_dispatch_and_bind_cleanly() {
        let reg = CommandRegistry::with_defaults();
        let mut session = SessionController::new();

        reg.dispatch_by_id("color.reverse-cycle", &mut session)
            .unwrap();
        assert!(session.state().palette.cycle_enabled);
        assert!(session.state().palette.cycle_speed < 0.0);

        reg.dispatch_by_id("color.shift-forward", &mut session)
            .unwrap();
        assert!((session.state().palette.phase - 8.0).abs() < 1e-5);
        reg.dispatch_by_id("color.shift-backward", &mut session)
            .unwrap();
        assert!(session.state().palette.phase.abs() < 1e-5);

        reg.dispatch_by_id("color.cycle-interpolation", &mut session)
            .unwrap();
        assert_eq!(
            session.state().palette.interpolation,
            InterpolationSpace::LinearSrgb
        );

        let mut seen = HashSet::new();
        for _ in 0..50 {
            session.set_palette_phase(8.0);
            reg.dispatch_by_id("color.random-palette", &mut session)
                .unwrap();
            let palette = &session.state().palette;
            let (seed, algorithm) = palette.procedural_seed.expect("a random palette");
            assert_ne!(
                algorithm,
                PaletteAlgorithm::OklchHarmonic,
                "XaoS doesn't have it"
            );
            assert_eq!(palette.phase, 0.0);
            seen.insert((seed, algorithm.id()));
        }
        assert!(seen.len() > 45, "only {} different palettes", seen.len());
        for algorithm in ["xaos-0", "xaos-1", "xaos-2"] {
            assert!(
                seen.iter().any(|(_, id)| *id == algorithm),
                "{algorithm} never came up"
            );
        }

        let before_otc = session.state().palette.coloring.out_tcolor;
        let before_itc = session.state().palette.coloring.in_tcolor;
        reg.dispatch_by_id("color.next-out-tcolor", &mut session)
            .unwrap();
        reg.dispatch_by_id("color.next-in-tcolor", &mut session)
            .unwrap();
        assert_ne!(session.state().palette.coloring.out_tcolor, before_otc);
        assert_ne!(session.state().palette.coloring.in_tcolor, before_itc);

        assert!(!session.state().palette.coloring.de_shading);
        reg.dispatch_by_id("color.toggle-distance-est", &mut session)
            .unwrap();
        assert!(session.state().palette.coloring.de_shading);
    }

    #[test]
    fn filter_commands_enforce_mutual_exclusion_and_cycle_modes() {
        let reg = CommandRegistry::with_defaults();
        let mut session = SessionController::new();

        reg.dispatch_by_id("filter.toggle-3d", &mut session)
            .unwrap();
        assert!(session.state().filters.threed.enabled);
        assert!(!session.state().filters.stereogram.enabled);

        reg.dispatch_by_id("filter.toggle-stereogram", &mut session)
            .unwrap();
        assert!(session.state().filters.stereogram.enabled);
        assert!(!session.state().filters.threed.enabled);

        reg.dispatch_by_id("filter.cycle-edge", &mut session)
            .unwrap();
        assert_eq!(session.state().filters.edge.mode, EdgeMode::Xaos1);

        reg.dispatch_by_id("filter.cycle-rotate", &mut session)
            .unwrap();
        assert_eq!(session.state().filters.rotate.mode, RotateMode::FastBicubic);

        reg.dispatch_by_id("filter.cycle-aa", &mut session).unwrap();
        assert_eq!(
            session.state().filters.antialias.mode,
            AntialiasMode::Ssaa2x2
        );

        reg.dispatch_by_id("filter.reset-all", &mut session)
            .unwrap();
        assert!(!session.state().filters.has_any_active());
    }

    #[test]
    fn pass2_phase4_search_localized_matches_translated_and_english_labels() {
        let reg = CommandRegistry::with_defaults();
        let ja = xaos_headless::i18n::Localizer::for_locale("ja");
        let es = xaos_headless::i18n::Localizer::for_locale("es");
        let spec = reg.specs().iter().find(|s| s.id == "view.reset").unwrap();
        let ja_label = ja.text_or(&spec.label_key, &spec.default_label);
        let hits_ja = reg.search_localized(&ja_label, &ja);
        assert!(hits_ja.iter().any(|s| s.id == "view.reset"));
        let hits_en = reg.search_localized("Reset View", &es);
        assert!(hits_en.iter().any(|s| s.id == "view.reset"));
    }
}

#[cfg(test)]
mod browser_command_tests {
    use super::*;

    #[test]
    fn browser_commands_keep_navigation_and_exclude_unavailable_platform_actions() {
        let registry = CommandRegistry::for_platform(Platform::Browser);
        assert!(registry.get_by_command(&Command::ResetView).is_some());
        assert!(registry.get_by_command(&Command::ToggleInspector).is_some());
        assert!(registry
            .get_by_command(&Command::TogglePaletteCycling)
            .is_some());
        for command in [
            Command::OpenFile,
            Command::SavePosition,
            Command::Quit,
            Command::ToggleJsConsole,
            Command::ToggleRecording,
            Command::ToggleFullscreen,
        ] {
            assert!(registry.get_by_command(&command).is_none());
        }
        for spec in registry.specs() {
            if let Some(shortcut) = spec.shortcut {
                assert_eq!(
                    registry.lookup_shortcut(shortcut, false).unwrap().id,
                    spec.id
                );
            }
        }
    }
}

#[cfg(all(test, feature = "i18n"))]
mod translation_tests {
    use super::CommandRegistry;
    use crate::gui::registry::InspectorTab;
    use xaos_headless::i18n::Localizer;

    #[test]
    fn all_command_and_tab_keys_resolve_in_english() {
        let loc = Localizer::for_locale("en-US");
        let reg = CommandRegistry::with_defaults();

        for spec in reg.specs() {
            assert!(
                loc.has_key_in_english(&spec.label_key),
                "missing en-US key '{}' for command '{}'",
                spec.label_key,
                spec.id
            );
        }
        for tab in InspectorTab::ALL {
            assert!(
                loc.has_key_in_english(tab.title_key()),
                "missing en-US key '{}' for tab {:?}",
                tab.title_key(),
                tab
            );
        }
        for key in [
            "inspector-section-fractal",
            "inspector-section-position",
            "inspector-section-color-basic",
            "inspector-section-calc-quality",
            "ui-inspector",
            "ui-zen-hint",
            "ui-drop-hint",
            "ui-formula-mandelbrot",
            "ui-command-palette",
            "ui-about-title",
            "ui-shortcuts-title",
        ] {
            assert!(loc.has_key_in_english(key), "missing en-US UI key '{key}'");
        }
    }
}
