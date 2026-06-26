---
gsd_state_version: '1.0'
status: active
progress:
  total_phases: 10
  completed_phases: 4
  total_plans: 0
  completed_plans: 0
  percent: 45
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-21)

**Core value:** A pharma distributor can create a GST-compliant sale invoice by typing only — no mouse — with stock automatically deducted, accounting entries posted, and the invoice ready to print.
**Current focus:** Phase 4 — Business Logic Backend (COMPLETE)

## Current Position

Phase: 4 of 10 (Business Logic Backend)
Plan: — of — in current phase
Status: Phase 4 complete, ready for Phase 5
Last activity: 2026-06-24 — All Rust commands written and compiling

Progress: [████░░░░░░] 45%

## Accumulated Context

### Decisions

- Phase 1: Tauri v2 + React 18 + Vite 6 — shipped as native desktop app
- Phase 1: No routing library — state-based screen switching sufficient
- Phase 1: Custom CSS design tokens — no UI library, exact Marg aesthetic
- All phases: Atomic PG transactions for all financial operations
- All phases: Keyboard-first — every action doable without mouse
- Phase 2: rusqlite with bundled SQLite (no DB server for desktop)
- Phase 2: All monetary values stored as TEXT (INR strings)
- Phase 2: Local auth — bcrypt-hashed PIN, no JWT/network
- Phase 2: DB at %APPDATA%/MargReplica/data.db with WAL mode
- Phase 2: Consolidated masters.rs (48 commands) replaces 8 individual files
- Phase 3: Rust commands return Result<T, String> for Tauri invoke
- Phase 3: TypeScript api.ts exposes same object interface with mappers
- Phase 3: FIFO stock deduction (oldest batch first via consume_stock_fifo)
- Phase 3: Atomic SQLite transactions for invoice creation (header + items + stock_ledger + GST)
- Phase 3: Auto bill numbering (INV000001, PUR000001)
- Phase 3: Reports/GST commands return serde_json::Value for React consumption

### Blockers/Concerns

None.

### What's Done

- Tauri v2 + React 18 + Vite 6 scaffolded and running
- 40+ React screens across all modules
- Keyboard engine with scope inheritance
- Marg ERP 9+ visual style (Win95 look)
- 13 SQLite tables with triggers + indexes
- Rust backend with 10 command modules:
  - auth (2 commands)
  - masters (48 commands — items, parties, doctors, units, routes, salesmen, godowns, HSN, company)
  - stock (6 commands — current_stock, list_batches, stock_ledger, batch_lookup, stock_summary, consume_stock_fifo)
  - sales (4 commands — list_sales, get_sale, save_sale_invoice, cancel_sale)
  - purchase (4 commands — list_purchases, get_purchase, save_purchase_invoice, cancel_purchase)
  - returns (6 commands)
  - vouchers (4 commands)
  - ledgers (2 commands)
  - reports (5 commands — stock_report, party_ledger, day_book, outstanding_report, item_wise_sales)
  - gst (3 commands — gstr1_data, gstr3b_data, gst_register)
- TypeScript api.ts layer with invoke()-based mappers

### What's Next

- Phase 5: Connect React screens to Rust commands (replace demo data)
- Phase 6: Settings, company, and printer integration
- Phase 7: GST filing and advanced reports
- Phase 8: Packaging, installers, and production deployment

---

*Last updated: 2026-06-24 after Phase 4 completion*
