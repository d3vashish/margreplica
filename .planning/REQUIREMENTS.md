# Milestone 2 Requirements

## Schema
- parties: add bank_name, bank_account, bank_ifsc, tin
- sale_invoices: add patient_name, reference_no, e_invoice_no
- purchase_invoices: add e_invoice_no, reverse_charge
- gst_entries: add e_way_bill_no, e_way_bill_date
- New table: manufacturers (id, code, name, address, phone, email, is_active)
- New table: salt_groups (id, code, name, description, is_active)
- New table: drug_schedules (id, code, name, description, is_active)
- New table: employees (id, code, name, department, designation, pan, bank_name, bank_account, bank_ifsc, salary, pf_number, esi_number, is_active)
- New table: tds_rates (id, section, rate, threshold, is_active)
- New table: breakage_expiry (id, date, item_id, batch_id, quantity, type [breakage/expiry], ref_invoice_id, reason, created_at)

## Rust Commands
- adjust_stock (for StockAdjustmentScreen)
- create_manufacturer, list_manufacturers, get_manufacturer, update_manufacturer, delete_manufacturer
- create_salt_group, list_salt_groups, get_salt_group, update_salt_group, delete_salt_group
- create_drug_schedule, list_drug_schedules, get_drug_schedule, update_drug_schedule, delete_drug_schedule
- create_employee, list_employees, get_employee, update_employee, delete_employee
- save_salary_voucher (with TDS handling)
- create_breakage, list_breakages, get_breakage
- create_expiry, list_expiries, get_expiry
- gstr2_data (inward supplies)
- tds_report, tds_challan
- sale_return_analysis, purchase_analysis, stock_aging, slow_fast_items
- Part 1 update_fns: update_hsn, update_unit, update_doctor with "already exists" fixed

## Screens
- ManufacturerMasterScreen
- SaltGroupMasterScreen
- DrugScheduleMasterScreen
- EmployeeMasterScreen
- BreakageEntryScreen
- ExpiryEntryScreen
- AssetPurchaseScreen
- DebitNoteVoucherScreen (or make VoucherEntryScreen handle it)
- CreditNoteVoucherScreen (or make VoucherEntryScreen handle it)
- SalaryPaymentScreen (wizard: select employee → gross → deductions → TDS → net)
- Gstr2ReportScreen

## Shortcuts
- Ctrl+R: Toggle inclusive/exclusive GST in sale entry
- F4: Bill discount (in sale entry)
- F5: View selected ledger details
- F6: Change old/new rate
- F7: Switch data entry window
- F10: View tax details
- F11: Calculate return cash
- *: Create sale return/breakage/expiry on bill
- Alt+L: View last deal of item
- Alt+D: View last deal
- Alt+A: Counter Sale
- Alt+M: Modify Bill
- Insert: Add/less stock from item list
- Ctrl+T/Z: Copy Bill
- Ctrl+P: Load pending window
- F2/F3/F4/F5/F6/F7: Voucher type switching

## Reports
- GSTR-2 screen wired to gstr2_data command
- Slow/fast moving items report
- Stock aging report
- Purchase analysis report
- Sales return analysis report
- TDS report
