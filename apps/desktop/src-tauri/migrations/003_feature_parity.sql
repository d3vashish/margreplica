-- Phase 1: Schema extensions for field parity with Marg ERP 9+

-- 1. Parties: add bank details + TIN
ALTER TABLE parties ADD COLUMN bank_name TEXT;
ALTER TABLE parties ADD COLUMN bank_account TEXT;
ALTER TABLE parties ADD COLUMN bank_ifsc TEXT;
ALTER TABLE parties ADD COLUMN tin TEXT;

-- 2. Sale invoices: add patient ref + e-invoice
ALTER TABLE sale_invoices ADD COLUMN patient_name TEXT;
ALTER TABLE sale_invoices ADD COLUMN reference_no TEXT;
ALTER TABLE sale_invoices ADD COLUMN e_invoice_no TEXT;

-- 3. Purchase invoices: add e-invoice + reverse charge
ALTER TABLE purchase_invoices ADD COLUMN e_invoice_no TEXT;
ALTER TABLE purchase_invoices ADD COLUMN reverse_charge INTEGER DEFAULT 0;

-- 4. GST entries: add e-way bill
ALTER TABLE gst_entries ADD COLUMN e_way_bill_no TEXT;
ALTER TABLE gst_entries ADD COLUMN e_way_bill_date TEXT;

-- 5. New: manufacturers master
CREATE TABLE IF NOT EXISTS manufacturers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT,
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    email TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_manufacturers_name ON manufacturers(name);

-- 6. New: salt groups master
CREATE TABLE IF NOT EXISTS salt_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT,
    name TEXT NOT NULL,
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_salt_groups_name ON salt_groups(name);

-- 7. New: drug schedules (H, H1, G, O, X etc.)
CREATE TABLE IF NOT EXISTS drug_schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT,
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 8. New: employees master
CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT,
    name TEXT NOT NULL,
    department TEXT,
    designation TEXT,
    pan TEXT,
    bank_name TEXT,
    bank_account TEXT,
    bank_ifsc TEXT,
    salary TEXT DEFAULT '0',
    pf_number TEXT,
    esi_number TEXT,
    address TEXT,
    phone TEXT,
    email TEXT,
    joining_date TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_employees_name ON employees(name);

-- 9. New: TDS rates master
CREATE TABLE IF NOT EXISTS tds_rates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    section TEXT NOT NULL,
    nature TEXT,
    rate TEXT NOT NULL DEFAULT '0',
    threshold TEXT DEFAULT '0',
    is_active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 10. New: breakage/expiry entries
CREATE TABLE IF NOT EXISTS breakage_expiry (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_date TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('breakage', 'expiry')),
    item_id INTEGER NOT NULL REFERENCES items(id),
    batch_id INTEGER REFERENCES batches(id),
    batch_no TEXT,
    quantity TEXT NOT NULL DEFAULT '0',
    rate TEXT,
    amount TEXT DEFAULT '0',
    reason TEXT,
    ref_invoice_id INTEGER,
    ref_type TEXT,
    location TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_breakage_expiry_date ON breakage_expiry(entry_date);
CREATE INDEX IF NOT EXISTS idx_breakage_expiry_type ON breakage_expiry(type);
CREATE INDEX IF NOT EXISTS idx_breakage_expiry_item ON breakage_expiry(item_id);

-- Triggers for updated_at
CREATE TRIGGER IF NOT EXISTS trg_manufacturers_updated AFTER UPDATE ON manufacturers
FOR EACH ROW BEGIN UPDATE manufacturers SET updated_at = datetime('now') WHERE id = OLD.id; END;

CREATE TRIGGER IF NOT EXISTS trg_salt_groups_updated AFTER UPDATE ON salt_groups
FOR EACH ROW BEGIN UPDATE salt_groups SET updated_at = datetime('now') WHERE id = OLD.id; END;

CREATE TRIGGER IF NOT EXISTS trg_drug_schedules_updated AFTER UPDATE ON drug_schedules
FOR EACH ROW BEGIN UPDATE drug_schedules SET updated_at = datetime('now') WHERE id = OLD.id; END;

CREATE TRIGGER IF NOT EXISTS trg_employees_updated AFTER UPDATE ON employees
FOR EACH ROW BEGIN UPDATE employees SET updated_at = datetime('now') WHERE id = OLD.id; END;

CREATE TRIGGER IF NOT EXISTS trg_tds_rates_updated AFTER UPDATE ON tds_rates
FOR EACH ROW BEGIN UPDATE tds_rates SET updated_at = datetime('now') WHERE id = OLD.id; END;

CREATE TRIGGER IF NOT EXISTS trg_breakage_expiry_updated AFTER UPDATE ON breakage_expiry
FOR EACH ROW BEGIN UPDATE breakage_expiry SET updated_at = datetime('now') WHERE id = OLD.id; END;

-- Seed TDS rates (standard Indian TDS sections)
INSERT OR IGNORE INTO tds_rates (section, nature, rate, threshold) VALUES
('192', 'Salary', '10', '250000'),
('194A', 'Interest on securities', '10', '5000'),
('194C', 'Contractor payments', '1', '30000'),
('194D', 'Insurance commission', '5', '15000'),
('194H', 'Commission/Brokerage', '5', '15000'),
('194I', 'Rent', '10', '240000'),
('194J', 'Professional/Technical fees', '10', '30000');

-- Seed drug schedules
INSERT OR IGNORE INTO drug_schedules (code, name, description) VALUES
('H', 'Prescription Drugs', 'Drugs to be sold by prescription only'),
('H1', 'Controlled Prescription', 'Narcotic and psychotropic substances'),
('G', 'General Sale', 'OTC drugs sold without prescription'),
('X', 'Schedule X', 'Controlled substances requiring special license');

-- 11. Return reasons (Marg ERP requires reason field on returns)
ALTER TABLE sale_returns ADD COLUMN reason TEXT;
ALTER TABLE purchase_returns ADD COLUMN reason TEXT;
ALTER TABLE sale_return_items ADD COLUMN gst_amount TEXT DEFAULT '0';
ALTER TABLE purchase_return_items ADD COLUMN gst_amount TEXT DEFAULT '0';
