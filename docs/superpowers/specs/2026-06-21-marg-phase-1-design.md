# Marg ERP Pharma Clone - Phase 1 Design

Date: 2026-06-21
Status: Draft for user review

## Source Of Truth

This spec follows `C:\Users\nsonk\Downloads\PHARMA_ERP_COMPLETE_PLAN.md`.
The target stack is:

- Tauri v2
- React 18
- TypeScript
- Vite
- Bun/Hono/Drizzle/PostgreSQL in later phases
- Turborepo monorepo shape

The first phase follows the plan's "Phase 1 - Core Shell + Keyboard Engine" direction.
It replaces the earlier shell-only milestone.

## Phase 1 Goal

Build a Tauri-ready React/Vite desktop frontend foundation that feels like Marg ERP before real backend data exists.

Phase 1 must prove three things:

1. The desktop shell visually matches the supplied Marg screenshots.
2. The keyboard engine supports Marg-style zero-mouse operation.
3. The reusable UI primitives can support Sale Bill, Purchase Bill, Item Master, reports, GST menus, and voucher screens in later phases.

Phase 1 uses static demo data and local React state only.

## Screenshots Used

The user supplied dashboard, menu, transaction, voucher, report, stock, daily report, and GST screenshots.
These references define the Phase 1 visual language:

- Home shell: screenshots 01 and 05, plus the earlier dashboard screenshot.
- Cascading menus: screenshots 02, 03, 05, 09, 11, 12, 13, 14, 16, 17, and 18.
- Transaction entry grids: screenshots 04, 06, 07, and 08.
- Voucher and save dialog: screenshot 10.
- Balance Sheet report: screenshot 15.
- GST letter menu: screenshots 19 and 20.

## Scope

Phase 1 includes:

- Marg-style desktop shell.
- Top title/menu area.
- Cascading menu system.
- Left reports/history panel.
- Right quick-action button panel.
- Central work area.
- Company/footer area.
- Function-key status bar.
- Work-area screen frame for entry/report screens.
- Keyboard engine.
- Keyboard-navigable grid.
- Reusable search popup.
- Reusable save/print/no/exit dialog.
- Reusable letter-key menu.
- Base Marg input/date field components.
- Marg-like design tokens for color, typography, spacing, borders, focus, and selected rows.
- Static demo data for shell, menus, grids, reports, and dialogs.

Phase 1 excludes:

- Bun/Hono backend.
- Drizzle schema.
- PostgreSQL migrations.
- Redis.
- Real login/auth.
- Real company selection.
- Real billing save logic.
- Stock posting.
- Accounting posting.
- GST/e-invoice/e-way integrations.
- Printing/PDF generation.
- Production installer and auto-updater.

## Architecture

Use a Turborepo root compatible with the complete plan.
Phase 1 focuses on `apps/desktop`.
Backend and database packages may be added later when their phase begins.

Recommended Phase 1 structure:

```text
apps/
  desktop/
    src/
      main.tsx
      App.tsx
      styles/
        marg.css
      layout/
        AppShell.tsx
        ClassicWindowFrame.tsx
        TopMenuBar.tsx
        CascadingMenu.tsx
        LeftReportsPanel.tsx
        RightQuickActions.tsx
        CompanyFooter.tsx
        StatusBar.tsx
        WorkAreaScreenFrame.tsx
      components/
        MargTable.tsx
        SearchPopup.tsx
        SaveDialog.tsx
        LetterMenu.tsx
        MargInput.tsx
        DateField.tsx
      hooks/
        useMargKeyboard.ts
      data/
        demoMenus.ts
        demoShell.ts
        demoTransactions.ts
        demoReports.ts
      screens/
        DashboardScreen.tsx
        SaleEntryPreview.tsx
        PurchaseEntryPreview.tsx
        VoucherEntryPreview.tsx
        BalanceSheetPreview.tsx
        GstReturnsPreview.tsx
      types/
        keyboard.ts
        menu.ts
        table.ts
```

## Visual System

The UI must lean into classic Windows ERP styling, not modern SaaS styling.

Required characteristics:

- Dense layout.
- Monospaced text in entry/report screens.
- Pale cream, pale blue, pale green, and dark green surfaces.
- Hard 1px dividers and grid lines.
- Dark green active rows with white text.
- Blue active menu row.
- Simple rectangular buttons.
- No rounded modern cards.
- No decorative gradients beyond the Windows-like title strip if used.
- No responsive/mobile-first layout in Phase 1.

Core design tokens should be centralized in `marg.css`.
The complete plan's palette is the starting point, but screenshots refine it:

```css
:root {
  --marg-bg-main: #edf4e8;
  --marg-bg-shell: #ede9d8;
  --marg-bg-entry: #e8f3ff;
  --marg-bg-grid-header: #dceecd;
  --marg-bg-grid-header-blue: #dbeef7;
  --marg-green-dark: #2f5644;
  --marg-green-mid: #4f8175;
  --marg-blue-menu: #0078d7;
  --marg-blue-label: #2476b8;
  --marg-red-label: #b53131;
  --marg-text: #000000;
  --marg-border: #888888;
  --marg-grid-line: #b9b9b9;
  --marg-active-text: #ffffff;
  --marg-input-focus: #ffff99;
  --marg-font-ui: Arial, Helvetica, sans-serif;
  --marg-font-mono: "Courier New", Courier, monospace;
}
```

## Component Design

### AppShell

`AppShell` owns the top-level Marg layout:

- `ClassicWindowFrame`
- `TopMenuBar`
- support/action strip
- `LeftReportsPanel`
- central `WorkArea`
- `RightQuickActions`
- company/date/time footer
- `StatusBar`

The shell should be fixed-density and optimized for desktop resolutions similar to the screenshots.

### CascadingMenu

`CascadingMenu` implements Marg's top menus:

- White menu panels.
- Thin gray borders.
- Light shadow.
- Blue selected row.
- Black text.
- Bold category rows where present.
- Separators between groups.
- Right-facing submenu indicator.
- Shortcut labels aligned to the right.
- Keyboard navigation with arrows, Enter, Esc, and first-letter matching where practical.

Initial menu data should cover the visible screenshots:

- Masters
- Transactions
- Accounts
- Books
- Final Reports
- GST
- Stocks
- Daily Reports
- Reports

### WorkAreaScreenFrame

`WorkAreaScreenFrame` is the common wrapper for full-screen Marg screens such as Sale Entry, Purchase Entry, Voucher Entry, Balance Sheet, and GST Returns.

It includes:

- Small top app label row when present.
- Dark green screen title band.
- Optional right-aligned date/day/time segment.
- Content area with fixed borders.
- Optional right side status panel.

### MargTable

`MargTable` is a keyboard-navigable grid for entry and report screens.

It supports:

- Fixed column widths.
- Header row styling.
- Empty rows that preserve grid height.
- Dark green selected row.
- Monospaced numbers.
- Right-aligned numeric columns.
- Arrow-key row navigation.
- Enter-based cell progression.
- Delete-to-clear behavior for editable rows.
- Hook points for future validation and search popups.

Phase 1 can use static rows from the screenshots.

### SearchPopup

`SearchPopup` is the reusable lookup pattern for item, party, and batch search.

It supports:

- Search input.
- Type-to-filter.
- Arrow-key highlighted result.
- Enter to select.
- Esc to close and restore focus.
- Stable dimensions and Marg-style colors.

Phase 1 can use demo data.

### SaveDialog

`SaveDialog` recreates the screenshot 10 dialog:

- Centered dark green dialog.
- Heavy offset shadow.
- Buttons: Save, Print, No, Exit.
- Dotted keyboard focus rectangle.
- Left/right or Tab moves focus.
- Enter activates focused button.
- Esc closes or returns to prior focus.

### LetterMenu

`LetterMenu` supports GST-style letter screens:

- A, B, C row labels.
- Dark green selected row.
- Section dividers.
- Large monospaced rows.
- Letter hotkeys jump/select rows.

### StatusBar

`StatusBar` displays context hotkey hints such as:

```text
F1-Company Ctrl+I-Item +L-Party +U-User +F1-Directory +F10-Appointment +F11-Printer
```

It also displays right-side action buttons such as:

- Run SERVER.EXE
- Manual
- Graph Tool
- Upgradation

## Keyboard Engine

`useMargKeyboard` is the central interaction layer.
It must avoid scattering global hotkey logic across components.

Core responsibilities:

- Register screen-level hotkeys.
- Track active keyboard scope: shell, menu, grid, popup, dialog, letter menu, or form.
- Route key events to the active scope.
- Prevent browser defaults for Marg hotkeys.
- Restore focus after popup/dialog close.
- Expose helpers for field progression and grid movement.

Required hotkeys for Phase 1:

| Key | Phase 1 behavior |
| --- | --- |
| `Alt+N` | Open Sale Entry preview |
| `Alt+P` | Open Purchase Entry preview |
| `Alt+V` | Open Accounts/Voucher menu path |
| `Ctrl+I` | Open Item Master placeholder/status |
| `Ctrl+L` | Open Ledger placeholder/status |
| `Ctrl+W` | Open SaveDialog when an entry screen is active |
| `F4` | Open SearchPopup when a searchable field/grid cell is active |
| `F12` | Cancel/close active screen or modal |
| `Esc` | Close popup/menu/dialog and restore focus |
| `Enter` | Advance active field, select menu item, select row, or activate button |
| Arrow keys | Navigate menus, tables, popups, dialogs, and letter menus |

## Data Flow

Phase 1 data flow is intentionally local:

```text
static demo datasets
  -> AppShell state
  -> active screen/menu/grid/dialog state
  -> Marg UI components
  -> keyboard engine updates state
```

No API calls should exist in Phase 1.
The app should be easy to wire to real APIs later because data is passed through typed props and small state adapters.

## Error And Edge Behavior

Phase 1 handles UI-level errors:

- Unknown menu action shows a Marg-style status message or placeholder screen.
- Missing demo data renders an empty stable layout.
- Keyboard event without active target is ignored safely.
- Popup/dialog close restores focus to the launching field.
- Save dialog traps focus while open.
- Menu close returns focus to the top menu item.

Business validation errors are deferred to later phases.

## Verification Plan

Phase 1 is accepted when:

1. The home shell visually resembles screenshots 01, 05, and the earlier dashboard screenshot.
2. Cascading menus visually and behaviorally resemble screenshots 02, 03, 05, 09, 11, 12, 13, 14, 16, 17, and 18.
3. Entry grid previews resemble screenshots 04, 06, 07, and 08.
4. `SaveDialog` resembles screenshot 10 and is keyboard usable.
5. Balance Sheet preview resembles screenshot 15.
6. GST letter menu resembles screenshots 19 and 20.
7. Hotkeys work for the Phase 1 preview screens.
8. Focus is visible and recoverable after every popup/dialog/menu close.
9. The Vite app runs locally without console errors.
10. The Tauri-ready desktop app structure is in place.

Automated checks should include:

- TypeScript typecheck.
- Lint if configured.
- Component tests for keyboard transitions.
- A Playwright smoke test for shell rendering and critical hotkeys if browser tooling is available.

Manual checks should include:

- Screenshot comparison against the user's Marg screenshots.
- Keyboard-only walkthrough.
- Visual inspection at Marg-like desktop resolution.

## Open Decisions

These decisions are intentionally left for later phases:

- Exact login/company selection screens.
- Real Item Master field set.
- Backend package creation timing.
- Database schema implementation details.
- Print/PDF implementation.
- Tauri installer/updater setup.

## Implementation Handoff

After user approval of this spec, the next step is an implementation plan with small, ordered commits.
The first implementation plan should start with:

1. Repo scaffold and package scripts.
2. Desktop app scaffold.
3. `marg.css` design tokens.
4. Static demo data.
5. Shell layout.
6. Cascading menu.
7. Keyboard engine.
8. Marg table and entry preview screens.
9. Save dialog and search popup.
10. Verification tests and visual pass.

