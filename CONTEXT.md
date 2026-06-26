# MargReplica

Desktop pharma ERP — a keyboard-driven clone of Marg ERP 9+ Pharma. Target users: pharmacists, cashiers, store managers, and accountants in Indian pharmaceutical distribution.

## Stack

| Layer | Tech |
|-------|------|
| Desktop | Tauri v2 (Rust shell + WebView2) |
| Frontend | React 18, TypeScript, Vite 6 |
| Backend | Rust commands (via Tauri invoke) |
| Database | SQLite (rusqlite, bundled) |
| Monorepo | Turborepo (npm workspaces) |

## Architecture

```
apps/
  desktop/          — Tauri + React frontend (keyboard-driven UI shell)
    src-tauri/      — Rust backend (Tauri commands + rusqlite)
      src/
        commands/   — Tauri command modules (auth, masters, stock, sales, purchase, etc.)
        db/         — SQLite connection, schema structs, migrations
        imports/    — Data import parsers (CSV, DFR, DBF)
      migrations/   — SQL migration files (001_init.sql)
    src/            — React frontend
      modules/      — Screen components by domain (transactions, masters, reports, etc.)
      layout/       — AppShell, panels, footer
      hooks/        — KeyboardContext, useScreenHotkeys
      lib/          — api.ts (invoke-based), masters.ts helpers
      types/        — TypeScript types (keyboard, transactions)
packages/
  utils/            — invokeCommand<T>() wrapper, INR/date helpers
```

## Key Decisions

- **100% keyboard-driven** — zero mouse dependency, single `KeyboardProvider` engine at AppShell level
- **Scope inheritance** — hotkeys propagate from `global` → `shell` → screen scopes via `SCOPE_PARENTS` map
- **rusqlite with bundled SQLite** — no external DB server, desktop-first
- **All monetary values stored as TEXT** — INR strings to match Marg ERP conventions
- **Atomic SQLite transactions** — stock + accounts + GST always update together in one tx
- **Stock FIFO** — oldest batch consumed first (`consume_stock_fifo()` in Rust)
- **GST compliance** — CGST/SGST intra-state, IGST inter-state
- **Indian locale** — INR formatting, DD-MM-YYYY dates
- **No router** — screen switching via React state, not URL routing
- **Local auth** — bcrypt-hashed PIN in SQLite, no JWT/network tokens
- **DB location** — `%APPDATA%/MargReplica/data.db` with WAL mode
- **Demo login** — `admin` / `admin123`

## Keyboard Architecture

```
KeyboardContext.tsx          — Single provider at AppShell level, scope stack + inheritance
useScreenHotkeys.ts         — Consumer hook: auto push/pop scope + register hotkeys
SCOPE_PARENTS map           — Child scopes inherit from parents (e.g. sale-entry → grid → shell → global)
```

Screen lifecycle: mount → push scope → register hotkeys → unmount → pop scope + unregister.
AppShell registers global hotkeys via `GLOBAL_KEY_MAP` (F2-F12 mapped to common screens) + Alt/Ctrl shortcuts (Alt+N/P/V/S/G/T/R/D/B, Ctrl+I/L/G/R/E/O/H/W).
Dialogs/popups push their own scope and pop on close.

## Current State (~65% — functional prototype with Rust backend)

**Working:**
- Login with bcrypt auth, session persistence via localStorage
- 53+ screens across all modules (dashboard, sale/purchase bills, vouchers, returns, masters, stocks, reports, GST, books, settings)
- Rust backend with 11 command modules, all compiling clean
- FIFO stock consumption (`consume_stock_fifo` in Rust)
- SQLite schema with 13 tables, triggers, indexes, migration runner
- Keyboard engine with scope inheritance (single provider, no per-screen instances)
- API client (`api.ts`) with invoke()-based mappers (snake_case → camelCase)
- Marg ERP 9+ visual style (Win95 look, green title bars, monospace fonts)
- Data import system (Marg CSV, Marg DFR, Micro ERP DBF) with preview + validation
- 6 report screens wired to actual Rust commands (DayBook, Outstanding, ItemWiseSales, DailySales, PartyWiseSales, CashBankBook)
- 3 new report screens wired to Rust (SlowFastItems, StockAging, PurchaseAnalysis)
- Party master bank fields (bankName, bankAccount, bankIfsc)
- 6 new transaction/misc screens (GSTR2, ExpiryEntry, DebitNote, CreditNote, AssetPurchase, SalaryPayment)
- 12+ keyboard shortcuts (F2-F12 + Alt/Ctrl combos for common screens)
- Medicine Manufacturer Master (Company Master) wired to actual Rust commands for CRUD operations
- Item Master Company selection dropdown wired to real database, supporting F2 creation on the fly

**Not implemented:**
- Tauri native integration (desktop build not tested end-to-end)
- Barcode scanning
- Multi-user concurrent editing
- Offline queue
- Printer integration
- Sample DFR file (parser ships with CSV fallback)

## Commands

```bash
npm install              # Install all workspace dependencies
npm run dev              # Run frontend in dev mode
npm run build            # Build frontend
npm run typecheck        # TypeScript check
```

### Individual apps

```bash
cd apps/desktop && npm run dev          # Frontend only (Vite)
cd apps/desktop && npm run tauri dev    # Native desktop (requires Rust + Tauri CLI)
```

### Rust backend

```bash
cd apps/desktop/src-tauri && cargo check    # Type-check Rust code
cd apps/desktop/src-tauri && cargo build    # Build Rust backend
```

## Rust Backend Modules

| Module | Commands | Purpose |
|--------|----------|---------|
| `auth` | 2 | `authenticate`, `change_password` |
| `masters` | 48 | items, parties, doctors, units, routes, salesmen, godowns, HSN, company CRUD |
| `stock` | 6 | `current_stock`, `list_batches`, `stock_ledger`, `batch_lookup`, `stock_summary`, `consume_stock_fifo` |
| `sales` | 4 | `list_sales`, `get_sale`, `save_sale_invoice`, `cancel_sale` |
| `purchase` | 4 | `list_purchases`, `get_purchase`, `save_purchase_invoice`, `cancel_purchase` |
| `returns` | 6 | sale returns + purchase returns |
| `vouchers` | 4 | list, get, create, cancel |
| `ledgers` | 2 | list, search |
| `reports` | 8 | `stock_report`, `party_ledger`, `day_book`, `outstanding_report`, `item_wise_sales`, `slow_fast_items`, `stock_aging`, `purchase_analysis` |
| `gst` | 3 | `gstr1_data`, `gstr3b_data`, `gst_register` |
| `import_data` | 2 | `preview_import`, `execute_import` |

**Total: 89 Rust commands**

## Domain Model (ERP accounting)

All transactions post through a double-entry accounting engine:
- **Sale** → stock out + accounts receivable + GST liability
- **Purchase** → stock in + accounts payable + GST credit
- **Voucher** → direct ledger entry (payment, receipt, contra, journal)
- **Stock adjustment** → physical stock correction with audit trail

GST returns (GSTR-1, GSTR-3B) generated from posted invoices. E-way bills for inter-state transfers above threshold.

## Data Import System

Supports importing from legacy ERP systems:

| Source | Format | Parser | Target Tables |
|--------|--------|--------|---------------|
| Marg ERP CSV | CSV (auto-detect delimiter) | `imports/csv.rs` | parties, items, batches, sale_invoices |
| Marg ERP DFR | Binary fixed-width | `imports/dfr.rs` | parties, items, batches, sale_invoices |
| Micro ERP DBF | dBase III/IV | `imports/micro.rs` | parties, items, batches, sale_invoices |

Validation: GSTIN (15-char), GST rate (0/5/12/18/28), HSN (4-8 digit), expiry date (DD-MM-YYYY).
Preview: first 10 rows shown before confirm. Import returns imported/skipped/errors counts.

## Design Principles

- Keyboard-first: every action reachable via keyboard in <3 keystrokes
- Atomicity: stock + accounts + GST always update together
- Audit trail: every mutation logged with user, timestamp, and diff
- Offline-resilient: queue mutations when server unreachable (planned)
