-- MargReplica 001 — Initial schema
-- All monetary values stored as TEXT (INR strings) to match Marg ERP conventions.
-- Triggers auto-set updated_at on every UPDATE.

PRAGMA foreign_keys = ON;

-- ═══════════════════════════════════════════════════
-- COMPANIES (multi-company support)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS companies (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,
    address         TEXT,
    city            TEXT,
    state           TEXT,
    pincode         TEXT,
    phone           TEXT,
    email           TEXT,
    gstin           TEXT,
    pan             TEXT,
    drug_license    TEXT,
    fssai_license   TEXT,
    financial_year  TEXT,
    is_active       INTEGER DEFAULT 1,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_companies_updated
AFTER UPDATE ON companies
BEGIN
    UPDATE companies SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- USERS (local auth — bcrypt hashed PIN)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS users (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    username        TEXT NOT NULL UNIQUE,
    password_hash   TEXT NOT NULL,
    full_name       TEXT,
    role            TEXT NOT NULL DEFAULT 'operator',
    is_active       INTEGER DEFAULT 1,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Default admin user: username=admin, password=admin123
-- Hash generated with bcrypt cost=10
INSERT OR IGNORE INTO users (id, username, password_hash, full_name, role)
VALUES (1, 'admin', '$2b$10$4f7A8GP1TSsFP099okqrx.dWQKuPmBBx5gNo6xhKNOnz9hS3jtMKq', 'Administrator', 'admin');

CREATE TRIGGER IF NOT EXISTS trg_users_updated
AFTER UPDATE ON users
BEGIN
    UPDATE users SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- PARTIES (customers + suppliers + creditors + debtors)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS parties (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    type            TEXT NOT NULL DEFAULT 'customer',
    name            TEXT NOT NULL,
    code            TEXT,
    gstin           TEXT,
    pan             TEXT,
    address         TEXT,
    city            TEXT,
    state           TEXT,
    pincode         TEXT,
    phone           TEXT,
    mobile          TEXT,
    email           TEXT,
    ledger_group    TEXT,
    opening_balance TEXT DEFAULT '0',
    credit_limit    TEXT,
    credit_days     INTEGER DEFAULT 0,
    discount_pct    TEXT DEFAULT '0',
    route_id        INTEGER,
    is_active       INTEGER DEFAULT 1,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_parties_updated
AFTER UPDATE ON parties
BEGIN
    UPDATE parties SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- ITEMS (medicines / pharmaceutical products)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS items (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    code            TEXT UNIQUE,
    name            TEXT NOT NULL,
    hsn_code        TEXT,
    unit            TEXT DEFAULT 'Strip',
    pack_size       TEXT,
    category        TEXT,
    manufacturer    TEXT,
    salt_group      TEXT,
    gst_rate        TEXT DEFAULT '0',
    mrp             TEXT DEFAULT '0',
    purchase_rate   TEXT DEFAULT '0',
    sale_rate       TEXT DEFAULT '0',
    schedule        TEXT,
    min_reorder     TEXT DEFAULT '0',
    batch_required  INTEGER DEFAULT 1,
    expiry_required INTEGER DEFAULT 1,
    is_active       INTEGER DEFAULT 1,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_items_updated
AFTER UPDATE ON items
BEGIN
    UPDATE items SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- BATCHES (per-item batch / lot tracking)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS batches (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id         INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    batch_no        TEXT NOT NULL,
    mfg_date        TEXT,
    expiry_date     TEXT,
    quantity        TEXT DEFAULT '0',
    purchase_rate   TEXT DEFAULT '0',
    mrp             TEXT DEFAULT '0',
    sale_rate       TEXT DEFAULT '0',
    godown          TEXT DEFAULT 'Main',
    is_active       INTEGER DEFAULT 1,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_batches_updated
AFTER UPDATE ON batches
BEGIN
    UPDATE batches SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- STOCK LEDGER (every stock movement — FIFO audit)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS stock_ledger (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id         INTEGER NOT NULL REFERENCES items(id),
    batch_id        INTEGER REFERENCES batches(id),
    txn_date        TEXT NOT NULL,
    ref_type        TEXT,
    ref_id          INTEGER,
    qty_in          TEXT DEFAULT '0',
    qty_out         TEXT DEFAULT '0',
    rate            TEXT DEFAULT '0',
    value           TEXT DEFAULT '0',
    balance_after   TEXT DEFAULT '0',
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_stock_ledger_updated
AFTER UPDATE ON stock_ledger
BEGIN
    UPDATE stock_ledger SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- SALE INVOICES
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS sale_invoices (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_no      TEXT,
    invoice_date    TEXT NOT NULL,
    party_id        INTEGER REFERENCES parties(id),
    party_name      TEXT,
    doctor_name     TEXT,
    doctor_id       INTEGER,
    bill_type       TEXT DEFAULT 'sale',
    payment_mode    TEXT DEFAULT 'Cash',
    subtotal        TEXT DEFAULT '0',
    discount_amount TEXT DEFAULT '0',
    gst_amount      TEXT DEFAULT '0',
    round_off       TEXT DEFAULT '0',
    net_amount      TEXT DEFAULT '0',
    narration       TEXT,
    status          TEXT DEFAULT 'active',
    is_cancelled    INTEGER DEFAULT 0,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_sale_invoices_updated
AFTER UPDATE ON sale_invoices
BEGIN
    UPDATE sale_invoices SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- SALE INVOICE ITEMS
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS sale_invoice_items (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id      INTEGER NOT NULL REFERENCES sale_invoices(id) ON DELETE CASCADE,
    item_id         INTEGER REFERENCES items(id),
    item_name       TEXT,
    batch_id        INTEGER,
    batch_no        TEXT,
    expiry_date     TEXT,
    qty_strips      TEXT DEFAULT '0',
    qty_loose       TEXT DEFAULT '0',
    quantity_total  TEXT DEFAULT '0',
    free_qty        TEXT DEFAULT '0',
    mrp             TEXT DEFAULT '0',
    rate            TEXT DEFAULT '0',
    discount_pct    TEXT DEFAULT '0',
    discount_amt    TEXT DEFAULT '0',
    taxable_value   TEXT DEFAULT '0',
    gst_rate        TEXT DEFAULT '0',
    cgst_amt        TEXT DEFAULT '0',
    sgst_amt        TEXT DEFAULT '0',
    igst_amt        TEXT DEFAULT '0',
    amount          TEXT DEFAULT '0',
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_sale_invoice_items_updated
AFTER UPDATE ON sale_invoice_items
BEGIN
    UPDATE sale_invoice_items SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- PURCHASE INVOICES
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS purchase_invoices (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_no        TEXT,
    supplier_inv_no   TEXT,
    invoice_date      TEXT NOT NULL,
    party_id          INTEGER REFERENCES parties(id),
    party_name        TEXT,
    type              TEXT DEFAULT 'purchase',
    payment_mode      TEXT DEFAULT 'Cash',
    subtotal          TEXT DEFAULT '0',
    discount_amount   TEXT DEFAULT '0',
    gst_amount        TEXT DEFAULT '0',
    round_off         TEXT DEFAULT '0',
    net_amount        TEXT DEFAULT '0',
    narration         TEXT,
    status            TEXT DEFAULT 'active',
    is_cancelled      INTEGER DEFAULT 0,
    created_at        TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_purchase_invoices_updated
AFTER UPDATE ON purchase_invoices
BEGIN
    UPDATE purchase_invoices SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- PURCHASE INVOICE ITEMS
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS purchase_invoice_items (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id      INTEGER NOT NULL REFERENCES purchase_invoices(id) ON DELETE CASCADE,
    item_id         INTEGER REFERENCES items(id),
    item_name       TEXT,
    batch_id        INTEGER,
    batch_no        TEXT,
    expiry_date     TEXT,
    quantity        TEXT DEFAULT '0',
    free_qty        TEXT DEFAULT '0',
    purchase_rate   TEXT DEFAULT '0',
    mrp             TEXT DEFAULT '0',
    discount1_pct   TEXT DEFAULT '0',
    discount2_pct   TEXT DEFAULT '0',
    discount_amt    TEXT DEFAULT '0',
    taxable_value   TEXT DEFAULT '0',
    gst_rate        TEXT DEFAULT '0',
    cgst_amt        TEXT DEFAULT '0',
    sgst_amt        TEXT DEFAULT '0',
    igst_amt        TEXT DEFAULT '0',
    amount          TEXT DEFAULT '0',
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_purchase_invoice_items_updated
AFTER UPDATE ON purchase_invoice_items
BEGIN
    UPDATE purchase_invoice_items SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- LEDGER ENTRIES (double-entry bookkeeping)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS ledger_entries (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_date      TEXT NOT NULL,
    ledger_name     TEXT NOT NULL,
    ledger_group    TEXT,
    ref_type        TEXT,
    ref_id          INTEGER,
    debit           TEXT DEFAULT '0',
    credit          TEXT DEFAULT '0',
    narration       TEXT,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_ledger_entries_updated
AFTER UPDATE ON ledger_entries
BEGIN
    UPDATE ledger_entries SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- VOUCHERS (Payment / Receipt / Contra / Journal)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS vouchers (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    voucher_type    TEXT NOT NULL,
    voucher_no      TEXT,
    voucher_date    TEXT NOT NULL,
    party_id        INTEGER REFERENCES parties(id),
    party_name      TEXT,
    narration       TEXT,
    total_debit     TEXT DEFAULT '0',
    total_credit    TEXT DEFAULT '0',
    status          TEXT DEFAULT 'active',
    is_cancelled    INTEGER DEFAULT 0,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_vouchers_updated
AFTER UPDATE ON vouchers
BEGIN
    UPDATE vouchers SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- GST ENTRIES (for GSTR-1 / GSTR-3B filing)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS gst_entries (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_date      TEXT NOT NULL,
    ref_type        TEXT NOT NULL,
    ref_id          INTEGER NOT NULL,
    party_id        INTEGER REFERENCES parties(id),
    party_gstin     TEXT,
    place_of_supply TEXT,
    supply_type     TEXT DEFAULT 'regular',
    hsn_code        TEXT,
    taxable_value   TEXT DEFAULT '0',
    gst_rate        TEXT DEFAULT '0',
    cgst_amount     TEXT DEFAULT '0',
    sgst_amount     TEXT DEFAULT '0',
    igst_amount     TEXT DEFAULT '0',
    cess_amount     TEXT DEFAULT '0',
    total_gst       TEXT DEFAULT '0',
    invoice_value   TEXT DEFAULT '0',
    filing_period   TEXT,
    is_reverse_charge INTEGER DEFAULT 0,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_gst_entries_updated
AFTER UPDATE ON gst_entries
BEGIN
    UPDATE gst_entries SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ═══════════════════════════════════════════════════
-- INDEXES
-- ═══════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_items_name ON items(name);
CREATE INDEX IF NOT EXISTS idx_items_hsn ON items(hsn_code);
CREATE INDEX IF NOT EXISTS idx_parties_name ON parties(name);
CREATE INDEX IF NOT EXISTS idx_parties_type ON parties(type);
CREATE INDEX IF NOT EXISTS idx_batches_item ON batches(item_id);
CREATE INDEX IF NOT EXISTS idx_batches_expiry ON batches(expiry_date);
CREATE INDEX IF NOT EXISTS idx_stock_ledger_item ON stock_ledger(item_id);
CREATE INDEX IF NOT EXISTS idx_stock_ledger_date ON stock_ledger(txn_date);
CREATE INDEX IF NOT EXISTS idx_sale_invoices_date ON sale_invoices(invoice_date);
CREATE INDEX IF NOT EXISTS idx_sale_invoices_party ON sale_invoices(party_id);
CREATE INDEX IF NOT EXISTS idx_purchase_invoices_date ON purchase_invoices(invoice_date);
CREATE INDEX IF NOT EXISTS idx_purchase_invoices_party ON purchase_invoices(party_id);
CREATE INDEX IF NOT EXISTS idx_ledger_entries_date ON ledger_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_ledger_entries_ledger ON ledger_entries(ledger_name);
CREATE INDEX IF NOT EXISTS idx_vouchers_type ON vouchers(voucher_type);
CREATE INDEX IF NOT EXISTS idx_vouchers_date ON vouchers(voucher_date);
CREATE INDEX IF NOT EXISTS idx_gst_entries_date ON gst_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_gst_entries_ref ON gst_entries(ref_type, ref_id);
