use rusqlite::Connection;

use std::io::Read;

use super::csv::{ImportPreviewRow, ImportResult, ImportType};

// ── DFR format constants ────────────────────────

const DFR_MAGIC: &[u8; 8] = b"MargDFR\0";
const HEADER_SIZE: usize = 32;

const RECORD_TYPE_PARTY: u8 = 1;
const RECORD_TYPE_ITEM: u8 = 2;
const RECORD_TYPE_STOCK: u8 = 3;
const RECORD_TYPE_BILL: u8 = 4;

#[derive(Debug)]
struct DfrHeader {
    version: u16,
    record_count: u32,
    record_size: u16,
}

#[derive(Debug, Clone)]
struct DfrParty {
    name: String,
    group: String,
    address: String,
    city: String,
    state: String,
    pincode: String,
    phone: String,
    mobile: String,
    email: String,
    gstin: String,
    pan: String,
    balance: String,
    credit_limit: String,
    credit_days: String,
}

#[derive(Debug, Clone)]
struct DfrItem {
    name: String,
    code: String,
    hsn_code: String,
    unit: String,
    pack_size: String,
    category: String,
    manufacturer: String,
    gst_rate: String,
    mrp: String,
    purchase_rate: String,
    sale_rate: String,
    reorder_level: String,
}

#[derive(Debug, Clone)]
struct DfrStock {
    item_name: String,
    item_code: String,
    batch_no: String,
    mfg_date: String,
    expiry_date: String,
    quantity: String,
    purchase_rate: String,
    mrp: String,
    godown: String,
}

#[derive(Debug, Clone)]
struct DfrBill {
    invoice_no: String,
    invoice_date: String,
    party_name: String,
    party_code: String,
    net_amount: String,
    pending_amount: String,
    due_days: String,
}

fn read_fixed_str(buf: &[u8], offset: usize, max_len: usize) -> String {
    if offset >= buf.len() {
        return String::new();
    }
    let end = std::cmp::min(offset + max_len, buf.len());
    let slice = &buf[offset..end];
    let trimmed = slice
        .iter()
        .take_while(|&&b| b != 0)
        .map(|&b| b as char)
        .collect::<String>();
    trimmed.trim().to_string()
}

fn read_u16_le(buf: &[u8], offset: usize) -> u16 {
    if offset + 2 > buf.len() {
        return 0;
    }
    u16::from_le_bytes([buf[offset], buf[offset + 1]])
}

fn read_u32_le(buf: &[u8], offset: usize) -> u32 {
    if offset + 4 > buf.len() {
        return 0;
    }
    u32::from_le_bytes([buf[offset], buf[offset + 1], buf[offset + 2], buf[offset + 3]])
}

fn parse_header(buf: &[u8]) -> Result<DfrHeader, String> {
    if buf.len() < HEADER_SIZE {
        return Err("File too small for DFR header".into());
    }
    if &buf[..8] != DFR_MAGIC {
        return Err("Invalid DFR magic bytes".into());
    }
    Ok(DfrHeader {
        version: read_u16_le(buf, 8),
        record_count: read_u32_le(buf, 10),
        record_size: read_u16_le(buf, 14),
    })
}

fn parse_party_record(buf: &[u8]) -> DfrParty {
    DfrParty {
        name: read_fixed_str(buf, 1, 60),
        group: read_fixed_str(buf, 61, 30),
        address: read_fixed_str(buf, 91, 80),
        city: read_fixed_str(buf, 171, 30),
        state: read_fixed_str(buf, 201, 30),
        pincode: read_fixed_str(buf, 231, 10),
        phone: read_fixed_str(buf, 241, 15),
        mobile: read_fixed_str(buf, 256, 15),
        email: read_fixed_str(buf, 271, 50),
        gstin: read_fixed_str(buf, 321, 16),
        pan: read_fixed_str(buf, 337, 11),
        balance: read_fixed_str(buf, 348, 15),
        credit_limit: read_fixed_str(buf, 363, 15),
        credit_days: read_fixed_str(buf, 378, 5),
    }
}

fn parse_item_record(buf: &[u8]) -> DfrItem {
    DfrItem {
        name: read_fixed_str(buf, 1, 60),
        code: read_fixed_str(buf, 61, 20),
        hsn_code: read_fixed_str(buf, 81, 10),
        unit: read_fixed_str(buf, 91, 10),
        pack_size: read_fixed_str(buf, 101, 20),
        category: read_fixed_str(buf, 121, 30),
        manufacturer: read_fixed_str(buf, 151, 50),
        gst_rate: read_fixed_str(buf, 201, 5),
        mrp: read_fixed_str(buf, 206, 12),
        purchase_rate: read_fixed_str(buf, 218, 12),
        sale_rate: read_fixed_str(buf, 230, 12),
        reorder_level: read_fixed_str(buf, 242, 12),
    }
}

fn parse_stock_record(buf: &[u8]) -> DfrStock {
    DfrStock {
        item_name: read_fixed_str(buf, 1, 60),
        item_code: read_fixed_str(buf, 61, 20),
        batch_no: read_fixed_str(buf, 81, 20),
        mfg_date: read_fixed_str(buf, 101, 12),
        expiry_date: read_fixed_str(buf, 113, 12),
        quantity: read_fixed_str(buf, 125, 12),
        purchase_rate: read_fixed_str(buf, 137, 12),
        mrp: read_fixed_str(buf, 149, 12),
        godown: read_fixed_str(buf, 161, 30),
    }
}

fn parse_bill_record(buf: &[u8]) -> DfrBill {
    DfrBill {
        invoice_no: read_fixed_str(buf, 1, 20),
        invoice_date: read_fixed_str(buf, 21, 12),
        party_name: read_fixed_str(buf, 33, 60),
        party_code: read_fixed_str(buf, 93, 20),
        net_amount: read_fixed_str(buf, 113, 15),
        pending_amount: read_fixed_str(buf, 128, 15),
        due_days: read_fixed_str(buf, 143, 5),
    }
}

fn party_to_preview(party: &DfrParty) -> ImportPreviewRow {
    let mut source_data = std::collections::HashMap::new();
    source_data.insert("Party Name".into(), party.name.clone());
    source_data.insert("Party Group".into(), party.group.clone());
    source_data.insert("Address".into(), party.address.clone());
    source_data.insert("City".into(), party.city.clone());
    source_data.insert("State".into(), party.state.clone());
    source_data.insert("Pincode".into(), party.pincode.clone());
    source_data.insert("Phone".into(), party.phone.clone());
    source_data.insert("Mobile".into(), party.mobile.clone());
    source_data.insert("Email".into(), party.email.clone());
    source_data.insert("GSTIN".into(), party.gstin.clone());
    source_data.insert("PAN".into(), party.pan.clone());
    source_data.insert("Balance".into(), party.balance.clone());
    source_data.insert("Credit Limit".into(), party.credit_limit.clone());
    source_data.insert("Credit Days".into(), party.credit_days.clone());

    let mut mapped_data = std::collections::HashMap::new();
    mapped_data.insert("name".into(), party.name.clone());
    mapped_data.insert("ledger_group".into(), party.group.clone());
    mapped_data.insert("address".into(), party.address.clone());
    mapped_data.insert("city".into(), party.city.clone());
    mapped_data.insert("state".into(), party.state.clone());
    mapped_data.insert("pincode".into(), party.pincode.clone());
    mapped_data.insert("phone".into(), party.phone.clone());
    mapped_data.insert("mobile".into(), party.mobile.clone());
    mapped_data.insert("email".into(), party.email.clone());
    mapped_data.insert("gstin".into(), party.gstin.clone());
    mapped_data.insert("pan".into(), party.pan.clone());
    mapped_data.insert("opening_balance".into(), party.balance.clone());
    mapped_data.insert("credit_limit".into(), party.credit_limit.clone());
    mapped_data.insert("credit_days".into(), party.credit_days.clone());

    ImportPreviewRow {
        source_data,
        mapped_data,
        validation_errors: Vec::new(),
    }
}

fn item_to_preview(item: &DfrItem) -> ImportPreviewRow {
    let mut source_data = std::collections::HashMap::new();
    source_data.insert("Item Name".into(), item.name.clone());
    source_data.insert("Item Code".into(), item.code.clone());
    source_data.insert("HSN Code".into(), item.hsn_code.clone());
    source_data.insert("Unit".into(), item.unit.clone());
    source_data.insert("Pack Size".into(), item.pack_size.clone());
    source_data.insert("Category".into(), item.category.clone());
    source_data.insert("Manufacturer".into(), item.manufacturer.clone());
    source_data.insert("GST Rate".into(), item.gst_rate.clone());
    source_data.insert("MRP".into(), item.mrp.clone());
    source_data.insert("Purchase Rate".into(), item.purchase_rate.clone());
    source_data.insert("Sale Rate".into(), item.sale_rate.clone());
    source_data.insert("Reorder Level".into(), item.reorder_level.clone());

    let mut mapped_data = std::collections::HashMap::new();
    mapped_data.insert("name".into(), item.name.clone());
    mapped_data.insert("code".into(), item.code.clone());
    mapped_data.insert("hsn_code".into(), item.hsn_code.clone());
    mapped_data.insert("unit".into(), item.unit.clone());
    mapped_data.insert("pack_size".into(), item.pack_size.clone());
    mapped_data.insert("category".into(), item.category.clone());
    mapped_data.insert("manufacturer".into(), item.manufacturer.clone());
    mapped_data.insert("gst_rate".into(), item.gst_rate.clone());
    mapped_data.insert("mrp".into(), item.mrp.clone());
    mapped_data.insert("purchase_rate".into(), item.purchase_rate.clone());
    mapped_data.insert("sale_rate".into(), item.sale_rate.clone());
    mapped_data.insert("min_reorder".into(), item.reorder_level.clone());

    ImportPreviewRow {
        source_data,
        mapped_data,
        validation_errors: Vec::new(),
    }
}

fn stock_to_preview(stock: &DfrStock) -> ImportPreviewRow {
    let mut source_data = std::collections::HashMap::new();
    source_data.insert("Item Name".into(), stock.item_name.clone());
    source_data.insert("Item Code".into(), stock.item_code.clone());
    source_data.insert("Batch No".into(), stock.batch_no.clone());
    source_data.insert("Mfg Date".into(), stock.mfg_date.clone());
    source_data.insert("Expiry Date".into(), stock.expiry_date.clone());
    source_data.insert("Qty".into(), stock.quantity.clone());
    source_data.insert("Purchase Rate".into(), stock.purchase_rate.clone());
    source_data.insert("MRP".into(), stock.mrp.clone());
    source_data.insert("Godown".into(), stock.godown.clone());

    let mut mapped_data = std::collections::HashMap::new();
    mapped_data.insert("item_name".into(), stock.item_name.clone());
    mapped_data.insert("item_code".into(), stock.item_code.clone());
    mapped_data.insert("batch_no".into(), stock.batch_no.clone());
    mapped_data.insert("mfg_date".into(), stock.mfg_date.clone());
    mapped_data.insert("expiry_date".into(), stock.expiry_date.clone());
    mapped_data.insert("quantity".into(), stock.quantity.clone());
    mapped_data.insert("purchase_rate".into(), stock.purchase_rate.clone());
    mapped_data.insert("mrp".into(), stock.mrp.clone());
    mapped_data.insert("godown".into(), stock.godown.clone());

    ImportPreviewRow {
        source_data,
        mapped_data,
        validation_errors: Vec::new(),
    }
}

fn bill_to_preview(bill: &DfrBill) -> ImportPreviewRow {
    let mut source_data = std::collections::HashMap::new();
    source_data.insert("Bill No".into(), bill.invoice_no.clone());
    source_data.insert("Bill Date".into(), bill.invoice_date.clone());
    source_data.insert("Party Name".into(), bill.party_name.clone());
    source_data.insert("Party Code".into(), bill.party_code.clone());
    source_data.insert("Bill Amount".into(), bill.net_amount.clone());
    source_data.insert("Pending Amount".into(), bill.pending_amount.clone());
    source_data.insert("Due Days".into(), bill.due_days.clone());

    let mut mapped_data = std::collections::HashMap::new();
    mapped_data.insert("invoice_no".into(), bill.invoice_no.clone());
    mapped_data.insert("invoice_date".into(), bill.invoice_date.clone());
    mapped_data.insert("party_name".into(), bill.party_name.clone());
    mapped_data.insert("party_code".into(), bill.party_code.clone());
    mapped_data.insert("net_amount".into(), bill.net_amount.clone());
    mapped_data.insert("pending_amount".into(), bill.pending_amount.clone());
    mapped_data.insert("due_days".into(), bill.due_days.clone());

    ImportPreviewRow {
        source_data,
        mapped_data,
        validation_errors: Vec::new(),
    }
}

pub fn parse_dfr(file_path: &str) -> Result<Vec<ImportPreviewRow>, String> {
    let mut file =
        std::fs::File::open(file_path).map_err(|e| format!("Failed to open file: {e}"))?;
    let mut buf = Vec::new();
    file.read_to_end(&mut buf)
        .map_err(|e| format!("Failed to read file: {e}"))?;

    let header = parse_header(&buf)?;

    log::info!(
        "DFR header: version={}, records={}, record_size={}",
        header.version,
        header.record_count,
        header.record_size
    );

    let mut preview_rows = Vec::new();
    let data_offset = HEADER_SIZE;

    for i in 0..header.record_count as usize {
        let offset = data_offset + (i * header.record_size as usize);
        let end = offset + header.record_size as usize;

        if end > buf.len() {
            log::warn!("Record {} extends beyond file, stopping", i);
            break;
        }

        let record_buf = &buf[offset..end];
        let record_type = record_buf[0];

        let preview = match record_type {
            RECORD_TYPE_PARTY => party_to_preview(&parse_party_record(record_buf)),
            RECORD_TYPE_ITEM => item_to_preview(&parse_item_record(record_buf)),
            RECORD_TYPE_STOCK => stock_to_preview(&parse_stock_record(record_buf)),
            RECORD_TYPE_BILL => bill_to_preview(&parse_bill_record(record_buf)),
            _ => {
                log::warn!("Unknown record type {record_type} at index {i}");
                continue;
            }
        };

        preview_rows.push(preview);
    }

    Ok(preview_rows)
}

pub fn import_dfr_data(
    conn: &Connection,
    file_path: &str,
) -> Result<ImportResult, String> {
    let rows = parse_dfr(file_path)?;

    let mut imported = 0usize;
    let mut skipped = 0usize;
    let mut errors = Vec::new();

    for (idx, row) in rows.iter().enumerate() {
        let import_type = if row.source_data.contains_key("Party Name") {
            ImportType::PartyMaster
        } else if row.source_data.contains_key("Item Name") && row.source_data.contains_key("HSN Code") {
            ImportType::ItemMaster
        } else if row.source_data.contains_key("Batch No") {
            ImportType::Stock
        } else if row.source_data.contains_key("Bill No") {
            ImportType::PendingBills
        } else {
            errors.push(format!("Row {}: Could not determine record type", idx + 1));
            skipped += 1;
            continue;
        };

        let result = match import_type {
            ImportType::PartyMaster => upsert_party(conn, &row.mapped_data),
            ImportType::ItemMaster => upsert_item(conn, &row.mapped_data),
            ImportType::Stock => upsert_stock(conn, &row.mapped_data),
            ImportType::PendingBills => upsert_pending_bill(conn, &row.mapped_data),
        };

        match result {
            Ok(_) => imported += 1,
            Err(e) => {
                errors.push(format!("Row {}: {e}", idx + 1));
                skipped += 1;
            }
        }
    }

    Ok(ImportResult {
        imported,
        skipped,
        errors,
    })
}

/// Parse DFR or fall back to CSV if magic bytes don't match
pub fn parse_dfr_or_csv(
    file_path: &str,
    import_type: &ImportType,
) -> Result<Vec<ImportPreviewRow>, String> {
    let mut file =
        std::fs::File::open(file_path).map_err(|e| format!("Failed to open file: {e}"))?;
    let mut magic = [0u8; 8];
    file.read_exact(&mut magic)
        .map_err(|e| format!("Failed to read magic bytes: {e}"))?;

    if &magic == DFR_MAGIC {
        parse_dfr(file_path)
    } else {
        super::csv::parse_marg_csv(file_path, import_type)
    }
}

/// Import DFR or fall back to CSV
pub fn import_dfr_or_csv(
    conn: &Connection,
    file_path: &str,
    import_type: &ImportType,
) -> Result<ImportResult, String> {
    let mut file =
        std::fs::File::open(file_path).map_err(|e| format!("Failed to open file: {e}"))?;
    let mut magic = [0u8; 8];
    file.read_exact(&mut magic)
        .map_err(|e| format!("Failed to read magic bytes: {e}"))?;

    if &magic == DFR_MAGIC {
        import_dfr_data(conn, file_path)
    } else {
        super::csv::import_csv_data(conn, file_path, import_type)
    }
}

fn upsert_party(
    conn: &Connection,
    data: &std::collections::HashMap<String, String>,
) -> Result<(), String> {
    let name = data.get("name").map(|s| s.as_str()).unwrap_or("");
    if name.is_empty() {
        return Err("Name is required".into());
    }

    conn.execute(
        "INSERT INTO parties (name, ledger_group, address, city, state, pincode, phone, mobile, email, gstin, pan, opening_balance, credit_limit, credit_days, type, is_active)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, 'debtor', 1)
         ON CONFLICT(name) DO UPDATE SET
            ledger_group = excluded.ledger_group, address = excluded.address, city = excluded.city,
            state = excluded.state, pincode = excluded.pincode, phone = excluded.phone,
            mobile = excluded.mobile, email = excluded.email, gstin = excluded.gstin,
            pan = excluded.pan, opening_balance = excluded.opening_balance,
            credit_limit = excluded.credit_limit, credit_days = excluded.credit_days",
        rusqlite::params![
            name,
            data.get("ledger_group").map(|s| s.as_str()).unwrap_or(""),
            data.get("address").map(|s| s.as_str()).unwrap_or(""),
            data.get("city").map(|s| s.as_str()).unwrap_or(""),
            data.get("state").map(|s| s.as_str()).unwrap_or(""),
            data.get("pincode").map(|s| s.as_str()).unwrap_or(""),
            data.get("phone").map(|s| s.as_str()).unwrap_or(""),
            data.get("mobile").map(|s| s.as_str()).unwrap_or(""),
            data.get("email").map(|s| s.as_str()).unwrap_or(""),
            data.get("gstin").map(|s| s.as_str()).unwrap_or(""),
            data.get("pan").map(|s| s.as_str()).unwrap_or(""),
            data.get("opening_balance").map(|s| s.as_str()).unwrap_or("0"),
            data.get("credit_limit").map(|s| s.as_str()).unwrap_or("0"),
            data.get("credit_days").and_then(|s| s.parse::<i64>().ok()),
        ],
    )
    .map_err(|e| format!("Failed to upsert party '{name}': {e}"))?;
    Ok(())
}

fn upsert_item(
    conn: &Connection,
    data: &std::collections::HashMap<String, String>,
) -> Result<(), String> {
    let name = data.get("name").map(|s| s.as_str()).unwrap_or("");
    if name.is_empty() {
        return Err("Name is required".into());
    }

    conn.execute(
        "INSERT INTO items (name, code, hsn_code, unit, category, gst_rate, mrp, purchase_rate, min_reorder, batch_required, is_active)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 1, 1)
         ON CONFLICT(name) DO UPDATE SET
            code = excluded.code, hsn_code = excluded.hsn_code, unit = excluded.unit,
            category = excluded.category, gst_rate = excluded.gst_rate, mrp = excluded.mrp,
            purchase_rate = excluded.purchase_rate, min_reorder = excluded.min_reorder",
        rusqlite::params![
            name,
            data.get("code").map(|s| s.as_str()).unwrap_or(""),
            data.get("hsn_code").map(|s| s.as_str()).unwrap_or(""),
            data.get("unit").map(|s| s.as_str()).unwrap_or(""),
            data.get("category").map(|s| s.as_str()).unwrap_or(""),
            data.get("gst_rate").map(|s| s.as_str()).unwrap_or(""),
            data.get("mrp").map(|s| s.as_str()).unwrap_or(""),
            data.get("purchase_rate").map(|s| s.as_str()).unwrap_or(""),
            data.get("min_reorder").map(|s| s.as_str()).unwrap_or(""),
        ],
    )
    .map_err(|e| format!("Failed to upsert item '{name}': {e}"))?;
    Ok(())
}

fn upsert_stock(
    conn: &Connection,
    data: &std::collections::HashMap<String, String>,
) -> Result<(), String> {
    let item_name = data.get("item_name").map(|s| s.as_str()).unwrap_or("");
    let item_code = data.get("item_code").map(|s| s.as_str()).unwrap_or("");
    let batch_no = data.get("batch_no").map(|s| s.as_str()).unwrap_or("");

    let item_id: i64 = conn
        .query_row(
            "SELECT id FROM items WHERE code = ?1 OR name = ?2 LIMIT 1",
            rusqlite::params![item_code, item_name],
            |row| row.get(0),
        )
        .unwrap_or_else(|_| {
            conn.execute(
                "INSERT INTO items (name, code, batch_required, is_active) VALUES (?1, ?2, 1, 1)",
                rusqlite::params![item_name, item_code],
            )
            .expect("Failed to create item");
            conn.last_insert_rowid()
        });

    conn.execute(
        "INSERT INTO stock_batches (item_id, item_code, item_name, batch_no, mfg_date, expiry_date, quantity, purchase_rate, mrp)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
         ON CONFLICT(item_id, batch_no) DO UPDATE SET
            item_code = excluded.item_code, item_name = excluded.item_name,
            mfg_date = excluded.mfg_date, expiry_date = excluded.expiry_date,
            quantity = excluded.quantity, purchase_rate = excluded.purchase_rate, mrp = excluded.mrp",
        rusqlite::params![
            item_id, item_code, item_name, batch_no,
            data.get("mfg_date").map(|s| s.as_str()).unwrap_or(""),
            data.get("expiry_date").map(|s| s.as_str()).unwrap_or(""),
            data.get("quantity").map(|s| s.as_str()).unwrap_or("0"),
            data.get("purchase_rate").map(|s| s.as_str()).unwrap_or("0"),
            data.get("mrp").map(|s| s.as_str()).unwrap_or("0"),
        ],
    )
    .map_err(|e| format!("Failed to upsert stock batch '{batch_no}': {e}"))?;
    Ok(())
}

fn upsert_pending_bill(
    conn: &Connection,
    data: &std::collections::HashMap<String, String>,
) -> Result<(), String> {
    let invoice_no = data.get("invoice_no").map(|s| s.as_str()).unwrap_or("");
    if invoice_no.is_empty() {
        return Err("Invoice No is required".into());
    }

    let party_name = data.get("party_name").map(|s| s.as_str()).unwrap_or("");
    let party_code = data.get("party_code").map(|s| s.as_str()).unwrap_or("");
    let party_id: Option<i64> = conn
        .query_row(
            "SELECT id FROM parties WHERE code = ?1 OR name = ?2 LIMIT 1",
            rusqlite::params![party_code, party_name],
            |row| row.get(0),
        )
        .ok();

    conn.execute(
        "INSERT INTO sale_invoices (bill_no, bill_date, party_id, party_name, subtotal, total, status)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'pending')
         ON CONFLICT(bill_no) DO UPDATE SET
            bill_date = excluded.bill_date, party_id = excluded.party_id,
            party_name = excluded.party_name, subtotal = excluded.subtotal, total = excluded.total",
        rusqlite::params![
            invoice_no,
            data.get("invoice_date").map(|s| s.as_str()).unwrap_or(""),
            party_id,
            party_name,
            data.get("net_amount").map(|s| s.as_str()).unwrap_or("0"),
            data.get("pending_amount").map(|s| s.as_str()).unwrap_or("0"),
        ],
    )
    .map_err(|e| format!("Failed to upsert pending bill '{invoice_no}': {e}"))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_read_fixed_str() {
        let buf = b"Hello\0\0\0\0\0";
        assert_eq!(read_fixed_str(buf, 0, 10), "Hello");
    }

    #[test]
    fn test_read_u16_le() {
        let buf = [0x01, 0x02];
        assert_eq!(read_u16_le(&buf, 0), 0x0201);
    }

    #[test]
    fn test_read_u32_le() {
        let buf = [0x01, 0x02, 0x03, 0x04];
        assert_eq!(read_u32_le(&buf, 0), 0x04030201);
    }

    #[test]
    fn test_parse_header_valid() {
        let mut buf = vec![0u8; HEADER_SIZE];
        buf[..8].copy_from_slice(DFR_MAGIC);
        buf[8..10].copy_from_slice(&1u16.to_le_bytes());
        buf[10..14].copy_from_slice(&100u32.to_le_bytes());
        buf[14..16].copy_from_slice(&256u16.to_le_bytes());
        let header = parse_header(&buf).unwrap();
        assert_eq!(header.version, 1);
        assert_eq!(header.record_count, 100);
        assert_eq!(header.record_size, 256);
    }

    #[test]
    fn test_parse_header_invalid_magic() {
        let buf = vec![0u8; HEADER_SIZE];
        assert!(parse_header(&buf).is_err());
    }

    #[test]
    fn test_parse_header_too_small() {
        let buf = vec![0u8; 10];
        assert!(parse_header(&buf).is_err());
    }
}
