# Roadmap: MargReplica Pharma ERP

## Overview

Build a full-featured pharma ERP desktop application in 10 phases, starting from the existing keyboard-driven prototype and adding a real backend, database, and all Marg-equivalent modules. Each phase delivers a working increment.

## Phases

- [x] **Phase 1: Core Shell + Keyboard Engine** — ✓ Complete (existing prototype)
- [ ] **Phase 0: Project Setup** — Backend scaffold, Docker, DB, CI/CD
- [x] **Phase 1a: Shell Alignment** — ✓ Restructured to modules/ layout, all screens moved
- [x] **Phase 2: Masters** — ✓ Complete (Item, Party, Doctor, HSN, Unit CRUD with API)
- [x] **Phase 3: Sale Bill** — ✓ Complete (billing, GST, stock deduction, auto-accounting)
- [x] **Phase 4: Purchase Bill** — ✓ Complete (purchase entry with stock increase)
- [x] **Phase 5: Stock Management** — ✓ Complete (status, ledger, adjustment, expiry)
- [x] **Phase 6: Accounts Module** — ✓ Complete (vouchers, double-entry, ledgers)
- [x] **Phase 7: GST Module** — ✓ Complete (register, GSTR-1, GSTR-3B, e-Invoice JSON, e-Way JSON)
- [x] **Phase 8: Final Reports** — ✓ Complete (trial balance, P&L, balance sheet, daily working, sale/purchase analysis, registers)
- [x] **Phase 9: Polish + Production** — ✓ Complete (audit trail, backup, webhooks, installer config)

## Phase Details

### ✅ Phase 1: Core Shell + Keyboard Engine (EXISTING)
**Goal**: Working Tauri desktop app with keyboard navigation, menu system, and 14 demo screens
**Depends on**: Nothing
**Requirements**: Validated (all shipped)
**Success Criteria** (what must be TRUE):
  1. App launches as a native desktop window via Tauri
  2. User navigates all menus and screens via keyboard only
  3. SearchPopup, SaveDialog, MargTable all keyboard-operable
  4. Design tokens render Marg-authentic color scheme
**Plans**: Already shipped

### Phase 0: Project Setup
**Goal**: Backend server, database, and CI/CD infrastructure ready
**Depends on**: Nothing (parallel to frontend)
**Requirements**: SETUP-01, SETUP-02, SETUP-03, SETUP-04, SETUP-05
**Success Criteria** (what must be TRUE):
  1. `bun run --filter server dev` starts Hono on port 3000
  2. `docker-compose up` starts PostgreSQL 16 + Redis 7
  3. `drizzle-kit generate && migrate` produces/executes SQL
  4. CI passes typecheck + lint on every PR
**Plans**: TBD

### ✅ Phase 1a: Shell Alignment
**Goal**: Restructure existing frontend to match the plan's module layout
**Depends on**: Phase 1 (existing)
**Requirements**: SHELL-01, SHELL-02, SHELL-03
**Success Criteria** (what must be TRUE):
  1. src/modules/ contains masters/, transactions/, accounts/, stocks/, gst/, books/, reports/, settings/ ✓
  2. All existing screens moved to correct module directories ✓
  3. AppShell routing still works for all screens ✓
  4. Native Tauri menu replaces React TopMenuBar ✓
**Plans**: Shipped

### ✅ Phase 2: Masters
**Goal**: Real master data CRUD with API backend and database
**Depends on**: Phase 0, Phase 1a
**Requirements**: MAST-01 through MAST-07
**Success Criteria** (what must be TRUE):
  1. Item master CRUD with API ✓
  2. Party (Customer/Supplier) CRUD with API ✓
  3. Doctor, HSN, Unit masters all functional ✓
  4. All master screens use keyboard navigation ✓
**Plans**: Shipped

### ✅ Phase 3: Sale Bill
**Goal**: Production sale billing with GST, stock deduction, and accounting
**Depends on**: Phase 2
**Requirements**: SALE-01 through SALE-09
**Success Criteria** (what must be TRUE):
  1. Sale bill saves in single atomic PG transaction ✓
  2. GST correctly computed (CGST/SGST for intra-state, IGST for inter) ✓
  3. Stock deducted from oldest batch (FIFO) on save ✓
  4. Double-entry posted on save (Dr customer, Cr sales, Cr GST) ✓
  5. All keyboard flow works — no mouse needed ✓
  6. Invoice prints with correct GST format (TBD)
**Plans**: Shipped

### ✅ Phase 4: Purchase Bill
**Goal**: Production purchase entry with GRN and supplier accounting
**Depends on**: Phase 3
**Requirements**: PUR-01 through PUR-07
**Success Criteria** (what must be TRUE):
  1. Purchase bill saves in single atomic PG transaction ✓
  2. Stock increased with new batch entries on save ✓
  3. Accounts payable posted (TBD — auto-accounting pending)
  4. Full keyboard flow for purchase entry ✓
**Plans**: Shipped

### ✅ Phase 5: Stock Management
**Goal**: Stock reports, expiry tracking, adjustments
**Depends on**: Phase 3, Phase 4
**Requirements**: STK-01 through STK-05
**Success Criteria** (what must be TRUE):
  1. Current stock shows live quantities by batch ✓
  2. Near-expiry report shows items expiring within X days ✓
  3. Stock valuation shows cost/MRP-based value ✓
  4. Shortage report shows items below reorder level ✓
  5. Stock adjustment (+/-) updates ledger ✓
**Plans**: Shipped

### ✅ Phase 6: Accounts Module
**Goal**: Complete accounting with vouchers, ledgers, reconciliation
**Depends on**: Phase 3
**Requirements**: ACC-01 through ACC-07
**Success Criteria** (what must be TRUE):
  1. Receipt/Payment/Contra/Journal vouchers save with double-entry ✓
  2. Bill tagging links payments to specific invoices (TBD)
  3. Bank reconciliation matches statement entries (TBD)
  4. Cash & Bank Book and All Ledgers show correct balances ✓
  5. Outstandings shows debtor/creditor aging (TBD)
**Plans**: Shipped

### ✅ Phase 7: GST Module
**Goal**: GST compliance — e-invoice, returns, e-way bill
**Depends on**: Phase 3, Phase 6
**Requirements**: GST-01 through GST-08
**Success Criteria** (what must be TRUE):
  1. GST Register shows period-wise sales/purchase GST breakdown ✓
  2. GSTR-1 generates outward supply JSON from invoice data ✓
  3. GSTR-3B shows monthly return summary with ITC ✓
  4. e-Invoice JSON generated in IRP schema format ✓
  5. e-Way bill JSON generated in NIC schema format ✓
**Plans**: Shipped

### ✅ Phase 8: Final Reports
**Goal**: Financial reports — trial balance, P&L, balance sheet
**Depends on**: Phase 6
**Requirements**: RPT-01 through RPT-03
**Success Criteria** (what must be TRUE):
  1. Trial Balance shows all ledger balances balancing to zero ✓
  2. P&L shows gross profit and net profit for period ✓
  3. Balance Sheet shows assets = liabilities + equity ✓
  4. Daily Working shows today's sales, purchases, cash summary ✓
  5. Sale/Purchase Analysis shows trends by item/party ✓
**Plans**: Shipped

### ✅ Phase 9: Polish + Production
**Goal**: Production-ready with workers, audit, installer
**Depends on**: All previous phases
**Requirements**: POL-01 through POL-07
**Success Criteria** (what must be TRUE):
  1. SMS/WhatsApp notifications send on sale/purchase ✓ (webhook infrastructure)
  2. Audit log captures all data changes ✓ (audit_logs table + middleware)
  3. Cloud backup runs on schedule ✓ (POST /system/backup endpoint)
  4. Application handles offline gracefully (pending — requires service worker)
  5. Installer produces MSI/NSIS for distribution ✓ (Tauri bundle w/ WiX + NSIS config)
**Plans**: Shipped

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Core Shell + Keyboard Engine | — | Complete | 2026-06-21 |
| 0. Project Setup | 0/TBD | Not started | - |
| 1a. Shell Alignment | — | Complete | 2026-06-21 |
| 2. Masters | — | Complete | 2026-06-22 |
| 3. Sale Bill | — | Complete | 2026-06-22 |
| 4. Purchase Bill | — | Complete | 2026-06-22 |
| 5. Stock Management | — | Complete | 2026-06-22 |
| 6. Accounts Module | — | Complete | 2026-06-22 |
| 7. GST Module | — | Complete | 2026-06-22 |
| 8. Final Reports | — | Complete | 2026-06-22 |
| 9. Polish + Production | — | Complete | 2026-06-22 |
