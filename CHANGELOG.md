# Changelog

All notable changes to the **Text Diff Checker** extension are documented in this file.

## [Unreleased]

### Added
- Diffchecker-style side-by-side diff view (Old/New columns) alongside the existing unified
  view, with a toggle in the toolbar.
- Independent light/dark theme toggle for the extension's own UI, separate from the VS Code
  host theme, persisted across sessions.
- `−N`/`+N` summary pills above the diff result.

### Changed
- Comparison options redesigned as toggle chips instead of checkboxes.
- Text input panels restyled as cards with a colored dot indicating Old/New, and improved
  visual hierarchy throughout (toolbar, buttons, diff rows) to read as one cohesive design.

## [0.1.1] - 2026-12-05

### Added
- Activity Bar sidebar view, so the extension is visible and usable immediately after
  installation without running a command first.
- `Ctrl+Enter` / `Cmd+Enter` to run Compare from either text box.

### Changed
- Toolbar redesigned with icon-led buttons and a single export format dropdown + button.
- Comparison options are now collapsed behind a gear toggle by default, for a cleaner
  first-look view.

## [0.1.0] - 2026-12-05

### Added
- Side-by-side text comparison panel with line, word, and character-level diff modes.
- Comparison options: ignore whitespace, ignore leading/trailing space, ignore empty lines,
  case sensitivity, show/hide unchanged lines, configurable context lines.
- Compare two files from the Explorer or editor tabs, via the native VS Code diff editor or
  the extension's own panel.
- Export comparison results as plain text, Markdown, or HTML.
- Copy unified diff to clipboard.
- Configurable input size limit to avoid freezing on very large inputs.
- Commands: Open, Compare Selected Files, Clear Comparison, Swap Text, Export Results.
- Keybinding `Ctrl+Alt+D` / `Cmd+Alt+D` to open the panel.
