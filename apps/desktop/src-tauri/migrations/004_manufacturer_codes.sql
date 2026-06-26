CREATE TABLE IF NOT EXISTS manufacturers (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,                    -- Full name: "CIPLA LIMITED"
    short_code  TEXT    NOT NULL UNIQUE,             -- 2-4 chars uppercase: "CIP", "LU", "DAB"
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Seed common Indian pharma manufacturers
INSERT OR IGNORE INTO manufacturers (name, short_code) VALUES
    ('CIPLA LIMITED',           'CIP'),
    ('LUPIN LIMITED',           'LU'),
    ('SUN PHARMA',              'SUN'),
    ('DR REDDYS LABORATORIES',  'DRL'),
    ('DABUR INDIA LIMITED',     'DAB'),
    ('ALKEM LABORATORIES',      'ALK'),
    ('TORRENT PHARMA',          'TOR'),
    ('MANKIND PHARMA',          'MAN'),
    ('ABBOTT INDIA',            'ABB'),
    ('PFIZER LIMITED',          'PFZ'),
    ('GLAXOSMITHKLINE',         'GSK'),
    ('ZYDUS CADILA',            'ZYD'),
    ('INTAS PHARMA',            'INT'),
    ('MICRO LABS',              'MCR'),
    ('HIMALAYA DRUG CO',        'HIM');

-- Add columns to items
ALTER TABLE items ADD COLUMN mfg_id          INTEGER REFERENCES manufacturers(id) ON DELETE SET NULL;
ALTER TABLE items ADD COLUMN barcode_alias   TEXT;       -- Short numeric/alpha code: "100", "2", "CL10001"
ALTER TABLE items ADD COLUMN shelf_location  TEXT;       -- Physical shelf: "R-19", "B1", "R-35"
ALTER TABLE items ADD COLUMN min_stock_level INTEGER NOT NULL DEFAULT 0;
ALTER TABLE items ADD COLUMN drug_contents   TEXT;       -- "FRUSEMIDE + SPIRONOL", "AYURVEDIC"
ALTER TABLE items ADD COLUMN box_pack        INTEGER NOT NULL DEFAULT 1; -- strips per box

-- Add columns to parties
ALTER TABLE parties ADD COLUMN party_code   TEXT; -- "A005", "D001", "NGP001"
ALTER TABLE parties ADD COLUMN area         TEXT;         -- "HINGOLI", "AKOLA"

ALTER TABLE parties ADD COLUMN doctor_code  INTEGER;      -- numeric code for doctors (if party is a doctor)

CREATE INDEX IF NOT EXISTS idx_items_mfg_id        ON items(mfg_id);
CREATE INDEX IF NOT EXISTS idx_items_barcode_alias  ON items(barcode_alias);
CREATE UNIQUE INDEX IF NOT EXISTS idx_manufacturers_short_code ON manufacturers(short_code);
CREATE UNIQUE INDEX IF NOT EXISTS idx_parties_party_code       ON parties(party_code);

CREATE TRIGGER IF NOT EXISTS manufacturers_updated_at
AFTER UPDATE ON manufacturers
BEGIN
    UPDATE manufacturers SET updated_at = datetime('now') WHERE id = NEW.id;
END;

CREATE TABLE IF NOT EXISTS stock_adjustments (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id        INTEGER NOT NULL REFERENCES items(id),
    batch_no       TEXT    NOT NULL,
    qty_change     INTEGER NOT NULL,
    qty_before     INTEGER NOT NULL,
    qty_after      INTEGER NOT NULL,
    reason         TEXT    NOT NULL,
    notes          TEXT    NOT NULL DEFAULT '',
    user_id        INTEGER NOT NULL,
    adjusted_date  TEXT    NOT NULL,
    created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_stock_adj_item_id ON stock_adjustments(item_id);
CREATE INDEX IF NOT EXISTS idx_stock_adj_date    ON stock_adjustments(adjusted_date);
