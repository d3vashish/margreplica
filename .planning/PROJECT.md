# MargReplica — Milestone 2: Full Feature Parity

**Goal:** Achieve complete field/screen/shortcut/report parity with Marg ERP 9+ Pharma entry guide.

## Phases

| # | Phase | Description |
|---|-------|-------------|
| 1 | Schema+Backend | Add missing schema fields (bank, e-invoice, TDS, employee) + missing Rust commands (adjust_stock, TDS, GSTR-2, manufacturers, salt groups) |
| 2 | Missing Masters | Manufacturer master, Salt Group master, Drug Schedule master, Employee master |
| 3 | Breakage/Expiry | Breakage entry screen, expiry write-off, * shortcut during sale |
| 4 | Reports Migration | Wire 10 report screens from raw fetch() to api.ts invoke; add missing reports (GSTR-2, slow/fast, aging, purchase analysis) |
| 5 | Missing Screens | Asset purchase, Debit/Credit note vouchers, Opening stock entry |
| 6 | Shortcuts | Ctrl+R, F4/F5/F6/F7/F10/F11, Alt+L/D/A, *, Insert, Ctrl+T/Z/P, voucher type switching |
| 7 | Salary+TDS | Salary payment, TDS deduction, TDS reports |
| 8 | Barcode+E-Invoice | Barcode scanning via Tauri plugin, e-invoice JSON export, e-way bill fields |
