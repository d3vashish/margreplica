# Pharma ERP — Complete App Plan
### Marg ERP 9+ Clone · Tauri v2 + React + Bun + Hono + PostgreSQL

---

## 1. PROJECT OVERVIEW

**Product:** Desktop pharma ERP for Indian pharma distributors/retailers  
**Target users:** Pharmacists, cashiers, store managers, accountants  
**Core constraint:** 100% keyboard-driven — zero mouse dependency (exact Marg flow)  
**Tech stack:** Tauri v2 · React 18 · TypeScript · Vite · Bun · Hono · Drizzle ORM · PostgreSQL · Redis  
**Build system:** Turborepo monorepo  

---

## 2. SCREEN INVENTORY (All Modules)

### 2.1 MASTER SCREENS

| # | Screen | Shortcut | Description |
|---|--------|----------|-------------|
| M01 | Item Master | Ctrl+I | Products, batches, HSN, GST%, MRP |
| M02 | New Ledger (Customer) | Ctrl+L | Customer master — name, GSTIN, credit limit |
| M03 | New Ledger (Supplier) | Ctrl+L | Supplier master — name, GSTIN, bank details |
| M04 | Doctor Master | — | Doctor name, reg no, speciality |
| M05 | Company Master | — | Manufacturer companies |
| M06 | Salt/Generic Master | — | Generic drug names |
| M07 | HSN/SAC Master | — | Tax codes + GST% |
| M08 | Unit Master | — | Units of measure |
| M09 | Store/Godown Master | — | Warehouse locations |
| M10 | Route/Area Master | — | Distribution areas |
| M11 | Scheme Master | — | Discount/free item schemes |
| M12 | Rate Contract | — | Party-wise special pricing |
| M13 | Account Groups | — | Ledger group hierarchy |
| M14 | Opening Balances | — | Party opening balances |
| M15 | Operator/User Master | — | Users, roles, permissions |

### 2.2 TRANSACTION SCREENS

| # | Screen | Shortcut | Description |
|---|--------|----------|-------------|
| T01 | Sale Bill | Alt+N | Main retail/wholesale billing |
| T02 | Sale Challan | Alt+C | Delivery challan (no invoice) |
| T03 | Counter Sale | Alt+A | Quick cash sale, no party needed |
| T04 | Modify Bill | Alt+M | Edit existing sale bill |
| T05 | Sale Return / Credit Note | — | Customer return — reverses stock + ledger |
| T06 | Purchase Bill (Wholesale) | Alt+P | GRN + supplier invoice |
| T07 | Purchase Challan | — | Goods receipt without invoice |
| T08 | Purchase Return / Debit Note | — | Return to supplier |
| T09 | Modify Purchase | — | Edit existing purchase bill |
| T10 | Breakage/Expiry Receive | — | Write off damaged/expired stock |
| T11 | Breakage/Expiry Issue | — | Issue breakage to supplier |
| T12 | Sales Order | — | Pre-order from customer |
| T13 | Purchase Order | — | PO to supplier |
| T14 | Stock Issue (Internal) | — | Inter-godown stock transfer |
| T15 | Stock Receive (Internal) | — | Receive inter-godown stock |
| T16 | GST Inward Expenses | — | Expense vouchers with GST |
| T17 | GST Outward Services | — | Service billing with GST |

### 2.3 ACCOUNTS SCREENS

| # | Screen | Shortcut | Description |
|---|--------|----------|-------------|
| A01 | Receipt Voucher | Alt+V > Receipt | Cash/bank received from party |
| A02 | Payment Voucher | Alt+V > Payment | Cash/bank paid to party |
| A03 | Contra Voucher | Alt+V > Contra | Cash↔Bank transfer |
| A04 | Journal Voucher | Alt+V > Journal | Misc accounting entries |
| A05 | Debit Note | Alt+V > Debit Note | Manual debit to party |
| A06 | Credit Note | Alt+V > Credit Note | Manual credit to party |
| A07 | Single Entry | Alt+I | Quick single-line entry |
| A08 | Cheque/Cash Entry | Alt+U | Cheque management |
| A09 | PD Cheques/Cash | Alt+Q | Post-dated cheques |
| A10 | Bill Taging | — | Tag payments against bills |
| A11 | Bank Reconciliation | — | Match bank statement |
| A12 | Cheque Dishonored | — | Bounced cheque handling |

### 2.4 BOOKS / REGISTERS

| # | Screen | Shortcut | Description |
|---|--------|----------|-------------|
| B01 | Cash & Bank Book | — | Day-wise cash/bank entries |
| B02 | All Ledgers | Alt+L | Complete ledger listing |
| B03 | Entry Books | — | Voucher entry book |
| B04 | Debtors Ledger | — | Customer-wise outstanding |
| B05 | Creditors Ledger | — | Supplier-wise outstanding |
| B06 | Purchase Register | — | All purchases date-wise |
| B07 | Sale Register | — | All sales date-wise |
| B08 | Duties & Taxes | — | Tax summary register |
| B09 | Outstandings | Alt+O | Party-wise dues |
| B10 | Collection Reports | — | Payment collection summary |
| B11 | Interest Reports | — | Interest on dues |
| B12 | Bank Pay-In Slip | — | Bank deposit slip |

### 2.5 STOCK SCREENS

| # | Screen | Shortcut | Description |
|---|--------|----------|-------------|
| S01 | Current Stock | — | Live stock levels all items |
| S02 | Stock Analysis | — | Movement analysis |
| S03 | Filtered Stock | — | Stock by filter criteria |
| S04 | Batch Stock | — | Batch-wise stock view |
| S05 | Dump Stock | — | Slow-moving / dead stock |
| S06 | Hold/Ban Stock | — | Items on hold |
| S07 | Stock Valuation | — | Stock value at cost/MRP |
| S08 | Minimum Level Stock | — | Items below reorder level |
| S09 | Maximum Level Stock | — | Items above max level |
| S10 | Expiry Stock | — | Already expired batches |
| S11 | Near Expiry Stock | — | Expiring in 30/60/90 days |
| S12 | Stock Life Statement | — | Shelf life report |
| S13 | Batch Purchase Type | — | Batch-wise purchase history |
| S14 | Department Reports | — | Department/category stock |
| S15 | Shortage Report | — | Items below minimum |

### 2.6 GST SCREENS

| # | Screen | Shortcut | Description |
|---|--------|----------|-------------|
| G01 | Generate e-Invoice | — | IRN generation via IRP API |
| G02 | GSTR 1 | — | Outward supplies return |
| G03 | GSTR 2 | — | Inward supplies return |
| G04 | GSTR 2A-2B Reconciliation | — | Match purchase vs 2A/2B |
| G05 | GSTR 3B | — | Monthly summary return |
| G06 | GSTR 9 (Annual) | — | Annual GST return |
| G07 | ANNX-1 | — | New return annexure |
| G08 | GSTR-2B Purchase Register | — | Purchase ITC register |
| G09 | Export Invoice Print | — | Export invoice format |
| G10 | GST Register & Returns | — | Consolidated GST view |
| G11 | Tax Clubbing | — | Club tax across periods |
| G12 | GST RCM Statement | — | Reverse charge summary |
| G13 | GST Advance Statement | — | Advance tax tracking |
| G14 | GST Payment Statement | — | Tax payment history |
| G15 | e-Way Bill | — | Generate/manage EWB |
| G16 | Tax Registers & Summaries | — | Detailed tax registers |
| G17 | TDS/TCS Reports | — | TDS/TCS tracking |

### 2.7 FINAL REPORTS

| # | Screen | Description |
|---|--------|-------------|
| R01 | Trial Balance | Debit/credit balances |
| R02 | Profit & Loss | P&L statement |
| R03 | Balance Sheet | Assets/liabilities |
| R04 | Group Summary | Account group summary |
| R05 | Financial Analysis | Key ratios |
| R06 | Ratio Analysis | Financial ratios |
| R07 | Cash & Fund Flow | Cash flow statement |
| R08 | Goods Account | Purchase/sale reconciliation |
| R09 | Comparisons | Year-on-year comparison |
| R10 | Ledger Analysis | Deep ledger drill-down |

### 2.8 DAILY / ANALYSIS REPORTS

| # | Screen | Description |
|---|--------|-------------|
| D01 | Daily Working | Today's summary — sales, purchase, cash |
| D02 | Fast Reports | Quick-view reports |
| D03 | Business Analysis | MIS dashboard |
| D04 | Sale Report | Sale analysis by item/party/salesman |
| D05 | Purchase Report | Purchase analysis |
| D06 | Inventory Reports | Stock movement analysis |
| D07 | ABC Analysis | Item classification |
| D08 | All Accounting Records | Complete accounting data |
| D09 | Purchase Planning | Reorder planning |

---

## 3. KEYBOARD NAVIGATION SYSTEM (Core Engine)

### 3.1 Global Hotkeys

| Key | Action |
|-----|--------|
| `Alt+N` | New Sale Bill |
| `Alt+P` | New Purchase Bill |
| `Alt+V` | Voucher Entry menu |
| `Alt+L` | All Ledgers |
| `Alt+O` | Outstandings |
| `Alt+I` | New Item Master |
| `Alt+M` | Modify Bill |
| `Alt+A` | Counter Sale |
| `Alt+C` | Sale Challan |
| `F1` | Help / Company info |
| `Ctrl+I` | Item Master list |
| `Ctrl+L` | Ledger list |
| `Ctrl+W` | Save current entry |
| `F12` | Cancel / close screen |
| `Esc` | Back / close popup |

### 3.2 Entry Screen Flow (Exact Marg Pattern)

```
SALE BILL KEYBOARD FLOW:
[Date field]
  Enter → [Party/Customer field]
           F4/Enter → Party Search Popup
                      ↑↓ navigate, Enter select
           Enter → [Doctor field] (optional, Enter to skip)
                    Enter → [PRODUCT column, row 1]
                             F4/Enter → Item Search Popup
                                        Type to filter
                                        ↑↓ navigate, Enter select
                             → [BATCH col]  (auto-filled, Enter to confirm)
                             → [STRI col]   (strips qty)
                             → [TAB col]    (loose tablets)
                             → [MRP col]    (auto-filled)
                             → [AMOUNT]     (auto-calculated)
                             Enter → next row [PRODUCT col, row 2]
                             ↑↓    → navigate rows
                             Del   → clear row
  Ctrl+W → Save Dialog:  [Save] [Print] [No] [Exit]
                          ←→ or Tab navigate, Enter confirm

PURCHASE BILL KEYBOARD FLOW:
[Supplier field]
  F4 → Supplier Search Popup
  Enter → [Invoice No field]
          Enter → [Invoice Date]
                  Enter → [Type: LOCAL/CENTRAL]
                          Enter → [PRODUCT col, row 1]
                                   F4 → Item Popup
                                   Enter → [BATCH]
                                           Enter → [EXPIRY]
                                                   Enter → [QTY]
                                                           Enter → [FREE]
                                                                   Enter → [P.RATE]
                                                                           Enter → [DIS1%]
                                                                                   → AMOUNT (auto)
  Ctrl+W → Save
```

### 3.3 Popup Search Pattern

```
SearchPopup({ type: 'item' | 'party' | 'batch', onSelect })
┌─[ITEM SEARCH]──────────────────────────┐
│ Search: [__________type to filter____] │
├────────────────────────────────────────┤
│ > DABUR HONEY BOTT.100GM     ₹31.00    │
│   DABUR AMRITARISTHA SYP     ₹52.00    │
│   PARACETAMOL 500MG           ₹8.50    │
├────────────────────────────────────────┤
│ ↑↓ Navigate  Enter Select  Esc Cancel  │
└────────────────────────────────────────┘
```

---

## 4. COLOR SYSTEM & DESIGN TOKENS

```css
--marg-bg-main:     #e8f0e0;  /* main content area — light mint */
--marg-bg-sidebar:  #dce8d4;  /* sidebars, panels */
--marg-bg-menubar:  #d4e4cc;  /* top menu bar */
--marg-bg-statusbar:#c0d0b8;  /* status bar bottom */
--marg-green-dark:  #2d5a3d;  /* header bars, active rows, buttons */
--marg-green-mid:   #b8d0a8;  /* table header row */
--marg-blue-label:  #1a4a8a;  /* field labels */
--marg-green-label: #1a6a1a;  /* summary labels */
--marg-red-amount:  #cc0000;  /* negative amounts, balance */
--marg-text:        #000000;  /* primary text */
--marg-border:      #888888;  /* borders, dividers */
--marg-active-text: #ffffff;  /* text on dark green bg */
--marg-input-focus: #ffff99;  /* active/editing cell */
--marg-font: 'Courier New', Courier, monospace;
--marg-font-size: 13px;
--marg-font-sm:   11px;
--marg-font-hdr:  12px;
```

---

## 5. FULL FOLDER STRUCTURE

```
pharma-erp/
├── apps/
│   ├── desktop/                     ← Tauri v2 app
│   │   ├── src-tauri/
│   │   │   ├── src/
│   │   │   │   ├── main.rs
│   │   │   │   ├── commands/
│   │   │   │   │   ├── auth.rs
│   │   │   │   │   ├── print.rs
│   │   │   │   │   └── backup.rs
│   │   │   │   └── lib.rs
│   │   │   └── tauri.conf.json
│   │   ├── src/
│   │   │   ├── main.tsx
│   │   │   ├── App.tsx
│   │   │   ├── layout/
│   │   │   │   ├── AppShell.tsx
│   │   │   │   ├── Menubar.tsx
│   │   │   │   ├── SidebarLeft.tsx
│   │   │   │   ├── SidebarRight.tsx
│   │   │   │   └── StatusBar.tsx
│   │   │   ├── modules/
│   │   │   │   ├── masters/
│   │   │   │   ├── transactions/
│   │   │   │   ├── accounts/
│   │   │   │   ├── stocks/
│   │   │   │   ├── gst/
│   │   │   │   ├── books/
│   │   │   │   ├── reports/
│   │   │   │   └── settings/
│   │   │   ├── components/
│   │   │   │   ├── keyboard/
│   │   │   │   ├── table/
│   │   │   │   ├── popups/
│   │   │   │   ├── form/
│   │   │   │   └── print/
│   │   │   ├── stores/
│   │   │   ├── hooks/
│   │   │   ├── api/
│   │   │   └── styles/
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   └── package.json
│   └── server/
│       ├── src/
│       │   ├── index.ts
│       │   ├── routes/
│       │   ├── middleware/
│       │   ├── services/
│       │   ├── jobs/
│       │   └── lib/
│       └── package.json
├── packages/
│   ├── db/
│   │   ├── schema/
│   │   ├── migrations/
│   │   ├── seed.ts
│   │   └── drizzle.config.ts
│   ├── types/
│   └── utils/
├── docker-compose.yml
├── turbo.json
├── package.json
└── README.md
```

---

## 6. DATABASE SCHEMA

### Master Tables
- companies (id, name, gstin, address, drug_license, fin_year_start, fin_year_end, logo_path)
- users, roles, permissions, role_permissions
- items (id, code, name, generic_name, manufacturer_id, category, hsn_code, unit, schedule_type, gst_rate, mrp, purchase_rate, batch_required, expiry_required, min_reorder, max_level, is_active)
- item_batches (id, item_id, batch_no, mfg_date, expiry_date, quantity, purchase_rate, mrp, location_id)
- parties (id, type[CUSTOMER/SUPPLIER], name, code, gstin, address, city, state, pin, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days, drug_license, bank_account, ifsc, area_id, is_active)
- doctors (id, name, qualification, speciality, reg_no, phone, address)
- companies_master, salts, hsn_codes, units, locations, areas

### Transaction Tables
- sales_invoices + sales_invoice_items
- sales_returns + sales_return_items
- purchase_invoices + purchase_invoice_items
- purchase_returns + purchase_return_items
- sales_orders + sales_order_items
- purchase_orders + purchase_order_items

### Stock Ledger
- stock_ledger (id, txn_date, item_id, batch_id, location_id, qty_in, qty_out, ref_type, ref_id, ref_no, rate, value, created_by, created_at) — partitioned by txn_date

### Accounting
- ledger_accounts, vouchers, voucher_entries, bill_allocations

### GST
- gst_invoices, eway_bills, gst_transactions

### Settings + Audit
- company_settings, audit_log, sms_queue, whatsapp_queue, financial_years

---

## 7. API ENDPOINTS CATALOG

### Auth
```
POST /api/v1/auth/login | logout | refresh
GET  /api/v1/auth/me
```

### Items
```
GET    /api/v1/items                    ?search=&category=&page=
POST   /api/v1/items
GET    /api/v1/items/:id
PUT    /api/v1/items/:id
DELETE /api/v1/items/:id
GET    /api/v1/items/:id/batches
POST   /api/v1/items/:id/batches
GET    /api/v1/items/search?q=
GET    /api/v1/items/:id/stock
```

### Parties
```
GET    /api/v1/parties?type=&search=
POST   /api/v1/parties
GET    /api/v1/parties/:id
PUT    /api/v1/parties/:id
GET    /api/v1/parties/search?q=
GET    /api/v1/parties/:id/outstanding
GET    /api/v1/parties/:id/ledger
```

### Sales
```
GET    /api/v1/sales
POST   /api/v1/sales
GET    /api/v1/sales/:id
PUT    /api/v1/sales/:id/cancel
POST   /api/v1/sales/:id/einvoice
POST   /api/v1/sales/:id/eway
POST   /api/v1/sales/returns
GET    /api/v1/sales/returns/:id
```

### Purchases
```
GET    /api/v1/purchases
POST   /api/v1/purchases
GET    /api/v1/purchases/:id
PUT    /api/v1/purchases/:id/cancel
POST   /api/v1/purchases/returns
```

### Stock
```
GET    /api/v1/stock/current | batches | expiry | near-expiry | valuation | shortage
POST   /api/v1/stock/adjustment | transfer
```

### Accounts
```
POST   /api/v1/vouchers/receipt | payment | contra | journal
GET    /api/v1/vouchers?type=&from=&to=
GET    /api/v1/ledgers
GET    /api/v1/ledgers/:id/transactions
GET    /api/v1/outstanding/debtors | creditors
```

### GST
```
GET    /api/v1/gst/gstr1 | gstr3b
POST   /api/v1/gst/einvoice/:invoiceId
POST   /api/v1/gst/eway/:invoiceId
GET    /api/v1/gst/register
```

### Reports
```
GET    /api/v1/reports/trial-balance | profit-loss | balance-sheet | daily-working
GET    /api/v1/reports/sale-analysis | purchase-analysis
GET    /api/v1/reports/cash-bank-book | sale-register | purchase-register
```

---

## 8. PHASED IMPLEMENTATION ROADMAP

### Phase 0 — Project Setup (Week 1)
- Turborepo monorepo init
- Tauri v2 + React + Vite setup
- Bun + Hono server setup
- PostgreSQL + Redis via Docker Compose
- Drizzle ORM + drizzle-kit config
- Shared types package
- CI/CD pipeline (GitHub Actions)
- ESLint + Prettier + Husky

### Phase 1 — Core Shell + Keyboard Engine (Week 2-3)
- AppShell.tsx — menubar, sidebars, content area
- useMargKeyboard.ts — central keyboard navigation hook
- MargTable.tsx — keyboard-navigable grid component
- SearchPopup.tsx — reusable item/party search
- SaveDialog.tsx — keyboard-navigable save/print dialog
- StatusBar.tsx — hotkey hints display
- MargInput.tsx, DateField.tsx — base form components
- Design tokens CSS — exact Marg colors

### Phase 2 — Masters (Week 3-4)
- DB: masters schema + migrations
- API: items CRUD + batch management
- API: parties CRUD (customer + supplier)
- UI: Item Master screen
- UI: Customer Ledger Master
- UI: Supplier Ledger Master
- UI: Doctor, Company, Salt, HSN, Unit masters
- Company Setup + Financial Year

### Phase 3 — Sale Bill (Week 4-6) ← MOST CRITICAL
- DB: sales_invoices + items schema
- Service: billing.service.ts — GST calc, totals
- Service: stock.service.ts — stock deduction on save
- Service: accounting.service.ts — double-entry on save
- API: POST /api/v1/sales — atomic transaction
- UI: SaleBill.tsx — full keyboard flow
- UI: CounterSale.tsx
- UI: SaleChallan.tsx
- UI: Modify Bill
- UI: Sale Return / Credit Note
- Print: GST invoice template

### Phase 4 — Purchase Bill (Week 6-8)
- DB: purchase_invoices + items schema
- Service: stock increase on GRN save
- Service: accounts payable posting
- API: POST /api/v1/purchases
- UI: PurchaseBill.tsx — full keyboard flow
- UI: PurchaseChallan.tsx
- UI: PurchaseReturn / Debit Note
- UI: Modify Purchase
- UI: Breakage/Expiry entry

### Phase 5 — Stock Management (Week 8-9)
- DB: stock_ledger + partitioning
- API: all stock endpoints
- UI: Current Stock, Batch Stock, Near Expiry, Expiry Stock
- UI: Stock Valuation, Shortage Report
- Stock adjustment + inter-godown transfer

### Phase 6 — Accounts Module (Week 9-11)
- DB: ledger_accounts + vouchers schema
- Service: double-entry accounting engine
- API: all voucher endpoints
- UI: Voucher Entry — Receipt/Payment/Contra/Journal
- UI: Bill Taging, Bank Reconciliation
- UI: Cash & Bank Book, All Ledgers
- UI: Outstandings, Purchase/Sale Register

### Phase 7 — GST Module (Week 11-13)
- DB: gst_invoices + eway_bills schema
- Service: einvoice.service.ts — IRP integration
- Service: eway.service.ts — NIC API
- Service: gst.service.ts — GSTR-1/3B generation
- API: all GST endpoints
- UI: GST Returns menu, e-Invoice generation
- UI: GSTR-1, GSTR-3B, GSTR-2A/2B Reconciliation
- UI: e-Way Bill, GST Register

### Phase 8 — Final Reports (Week 13-14)
- API: all report endpoints
- UI: Trial Balance, Profit & Loss, Balance Sheet
- UI: Daily Working, Sale/Purchase Analysis

### Phase 9 — Polish + Production (Week 14-16)
- BullMQ: SMS + WhatsApp workers
- Audit trail implementation
- Cloud backup via BullMQ scheduler
- ErrorBoundary on all modules
- Offline detection + OfflineBanner
- Zod validation on all API inputs
- Rate limiting + API retry logic
- Performance: TanStack Virtual on all large lists
- Server-side pagination on all list screens
- Print formats: sale invoice, purchase order, statements
- User manual / help screen
- Tauri auto-updater setup
- Production build + installer

---

## 9. CRITICAL IMPLEMENTATION NOTES

### Atomic Transactions
Every save operation must be wrapped in a PostgreSQL transaction. If any step fails → full rollback.

### Stock FIFO
When selling, always deduct from oldest batch first:
```sql
SELECT * FROM item_batches WHERE item_id = $1 AND quantity > 0
ORDER BY mfg_date ASC NULLS LAST, expiry_date ASC NULLS LAST
```

### GST Calculation
```typescript
const taxableValue = qty * rate * (1 - discountPct/100)
const gstAmt = taxableValue * gstRate/100
// Same state → CGST = SGST = gstAmt/2
// Different state → IGST = gstAmt
```

### Indian Number Formatting
```typescript
const formatINR = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(n)
```

### Date Format
Always DD-MM-YYYY in UI, ISO in DB.

### Performance Targets
- Item search popup: < 50ms response (Redis cache)
- Sale bill save: < 500ms (single DB transaction)
- Stock report (1M rows): < 2s (partitioned table)
- App startup: < 1s (Tauri native webview)

---

## 10. COMPONENT PRIORITY ORDER

```
1. Design tokens (marg.css)
2. useMargKeyboard hook
3. MargTable + MargRow
4. SearchPopup
5. AppShell (menubar + sidebars)
6. Item Master
7. Party Master
8. Sale Bill
9. Purchase Bill
10. Voucher Entry
11. Stock screens
12. GST screens
13. Final Reports
```

---

*Total estimated effort: 14-16 weeks (1 developer full-time)*
*Stack: Tauri v2 · React 18 · TypeScript · Bun · Hono · Drizzle · PostgreSQL 16 · Redis 7*
