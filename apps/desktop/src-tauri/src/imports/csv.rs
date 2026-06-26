use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ImportType {
    PartyMaster,
    ItemMaster,
    Stock,
    PendingBills,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ImportPreviewRow {
    pub source_data: HashMap<String, String>,
    pub mapped_data: HashMap<String, String>,
    pub validation_errors: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ImportResult {
    pub imported: usize,
    pub skipped: usize,
    pub errors: Vec<String>,
}

// ── Column mappings ─────────────────────────────

fn party_master_mapping() -> HashMap<&'static str, &'static str> {
    HashMap::from([
        ("Party Name", "name"),
        ("Party Group", "ledger_group"),
        ("Address", "address"),
        ("City", "city"),
        ("State", "state"),
        ("Pincode", "pincode"),
        ("Phone", "phone"),
        ("Mobile", "mobile"),
        ("Email", "email"),
        ("GSTIN", "gstin"),
        ("PAN", "pan"),
        ("Balance", "opening_balance"),
        ("Credit Limit", "credit_limit"),
        ("Credit Days", "credit_days"),
    ])
}

fn item_master_mapping() -> HashMap<&'static str, &'static str> {
    HashMap::from([
        ("Item Name", "name"),
        ("Item Code", "code"),
        ("HSN Code", "hsn_code"),
        ("Unit", "unit"),
        ("Pack Size", "pack_size"),
        ("Category", "category"),
        ("Manufacturer", "manufacturer"),
        ("GST Rate", "gst_rate"),
        ("MRP", "mrp"),
        ("Purchase Rate", "purchase_rate"),
        ("Sale Rate", "sale_rate"),
        ("Reorder Level", "min_reorder"),
    ])
}

fn stock_mapping() -> HashMap<&'static str, &'static str> {
    HashMap::from([
        ("Item Name", "item_name"),
        ("Item Code", "item_code"),
        ("Batch No", "batch_no"),
        ("Mfg Date", "mfg_date"),
        ("Expiry Date", "expiry_date"),
        ("Qty", "quantity"),
        ("Purchase Rate", "purchase_rate"),
        ("MRP", "mrp"),
        ("Godown", "godown"),
    ])
}

fn pending_bills_mapping() -> HashMap<&'static str, &'static str> {
    HashMap::from([
        ("Bill No", "invoice_no"),
        ("Bill Date", "invoice_date"),
        ("Party Name", "party_name"),
        ("Party Code", "party_code"),
        ("Bill Amount", "net_amount"),
        ("Pending Amount", "pending_amount"),
        ("Due Days", "due_days"),
    ])
}

fn get_column_mapping(import_type: &ImportType) -> HashMap<&'static str, &'static str> {
    match import_type {
        ImportType::PartyMaster => party_master_mapping(),
        ImportType::ItemMaster => item_master_mapping(),
        ImportType::Stock => stock_mapping(),
        ImportType::PendingBills => pending_bills_mapping(),
    }
}

// ── Validation helpers ──────────────────────────

fn validate_gstin(gstin: &str) -> bool {
    gstin.len() == 15 && gstin.chars().all(|c| c.is_alphanumeric())
}

fn validate_gst_rate(rate: &str) -> bool {
    matches!(rate.trim(), "0" | "5" | "12" | "18" | "28")
}

fn validate_hsn(code: &str) -> bool {
    matches!(code.len(), 4 | 6 | 8) && code.chars().all(|c| c.is_ascii_digit())
}

fn validate_expiry_date(date: &str) -> bool {
    let normalized = date.replace('/', "-");
    if chrono::NaiveDate::parse_from_str(&normalized, "%d-%m-%Y").is_ok() {
        return true;
    }
    let with_day = format!("01-{normalized}");
    chrono::NaiveDate::parse_from_str(&with_day, "%d-%m-%Y").is_ok()
}

fn normalize_date(date: &str) -> String {
    date.replace('/', "-")
}

// ── Delimiter detection ─────────────────────────

#[cfg(test)]
fn detect_delimiter(first_line: &str) -> u8 {
    let comma_count = first_line.bytes().filter(|&b| b == b',').count();
    let semicolon_count = first_line.bytes().filter(|&b| b == b';').count();
    let tab_count = first_line.bytes().filter(|&b| b == b'\t').count();

    if tab_count > comma_count && tab_count > semicolon_count {
        b'\t'
    } else if semicolon_count > comma_count {
        b';'
    } else {
        b','
    }
}

// ── Row validation ──────────────────────────────

fn validate_row(mapped: &HashMap<String, String>, import_type: &ImportType) -> Vec<String> {
    let mut errors = Vec::new();

    match import_type {
        ImportType::PartyMaster => {
            if let Some(name) = mapped.get("name") {
                if name.trim().is_empty() {
                    errors.push("Party Name is required".into());
                }
            } else {
                errors.push("Party Name is required".into());
            }
            if let Some(gstin) = mapped.get("gstin") {
                if !gstin.is_empty() && !validate_gstin(gstin) {
                    errors.push(format!(
                        "Invalid GSTIN: {gstin} (must be 15 alphanumeric characters)"
                    ));
                }
            }
            if let Some(balance) = mapped.get("opening_balance") {
                if !balance.is_empty() && balance.parse::<f64>().is_err() {
                    errors.push(format!("Invalid Balance: {balance} (must be numeric)"));
                }
            }
            if let Some(credit_limit) = mapped.get("credit_limit") {
                if !credit_limit.is_empty() && credit_limit.parse::<f64>().is_err() {
                    errors.push(format!(
                        "Invalid Credit Limit: {credit_limit} (must be numeric)"
                    ));
                }
            }
            if let Some(credit_days) = mapped.get("credit_days") {
                if !credit_days.is_empty() && credit_days.parse::<i64>().is_err() {
                    errors.push(format!(
                        "Invalid Credit Days: {credit_days} (must be integer)"
                    ));
                }
            }
        }
        ImportType::ItemMaster => {
            if let Some(name) = mapped.get("name") {
                if name.trim().is_empty() {
                    errors.push("Item Name is required".into());
                }
            } else {
                errors.push("Item Name is required".into());
            }
            if let Some(gst_rate) = mapped.get("gst_rate") {
                if !gst_rate.is_empty() && !validate_gst_rate(gst_rate) {
                    errors.push(format!(
                        "Invalid GST Rate: {gst_rate} (must be 0, 5, 12, 18, or 28)"
                    ));
                }
            }
            if let Some(hsn) = mapped.get("hsn_code") {
                if !hsn.is_empty() && !validate_hsn(hsn) {
                    errors.push(format!(
                        "Invalid HSN Code: {hsn} (must be 4-8 digits)"
                    ));
                }
            }
            if let Some(mrp) = mapped.get("mrp") {
                if !mrp.is_empty() && mrp.parse::<f64>().is_err() {
                    errors.push(format!("Invalid MRP: {mrp} (must be numeric)"));
                }
            }
            if let Some(rate) = mapped.get("purchase_rate") {
                if !rate.is_empty() && rate.parse::<f64>().is_err() {
                    errors.push(format!(
                        "Invalid Purchase Rate: {rate} (must be numeric)"
                    ));
                }
            }
            if let Some(rate) = mapped.get("sale_rate") {
                if !rate.is_empty() && rate.parse::<f64>().is_err() {
                    errors.push(format!("Invalid Sale Rate: {rate} (must be numeric)"));
                }
            }
        }
        ImportType::Stock => {
            if let Some(batch_no) = mapped.get("batch_no") {
                if batch_no.trim().is_empty() {
                    errors.push("Batch No is required".into());
                }
            } else {
                errors.push("Batch No is required".into());
            }
            if let Some(expiry) = mapped.get("expiry_date") {
                if !expiry.is_empty() && !validate_expiry_date(expiry) {
                    errors.push(format!(
                        "Invalid Expiry Date: {expiry} (must be DD/MM/YYYY or DD-MM-YYYY)"
                    ));
                }
            }
            if let Some(qty) = mapped.get("quantity") {
                if qty.is_empty() || qty.parse::<f64>().is_err() {
                    errors.push(format!("Invalid Quantity: {qty} (must be numeric)"));
                }
            }
            if let Some(mrp) = mapped.get("mrp") {
                if !mrp.is_empty() && mrp.parse::<f64>().is_err() {
                    errors.push(format!("Invalid MRP: {mrp} (must be numeric)"));
                }
            }
            if let Some(rate) = mapped.get("purchase_rate") {
                if !rate.is_empty() && rate.parse::<f64>().is_err() {
                    errors.push(format!(
                        "Invalid Purchase Rate: {rate} (must be numeric)"
                    ));
                }
            }
        }
        ImportType::PendingBills => {
            if let Some(invoice_no) = mapped.get("invoice_no") {
                if invoice_no.trim().is_empty() {
                    errors.push("Bill No is required".into());
                }
            } else {
                errors.push("Bill No is required".into());
            }
            if let Some(date) = mapped.get("invoice_date") {
                if !date.is_empty() && !validate_expiry_date(date) {
                    errors.push(format!(
                        "Invalid Bill Date: {date} (must be DD/MM/YYYY or DD-MM-YYYY)"
                    ));
                }
            }
            if let Some(amount) = mapped.get("net_amount") {
                if !amount.is_empty() && amount.parse::<f64>().is_err() {
                    errors.push(format!(
                        "Invalid Bill Amount: {amount} (must be numeric)"
                    ));
                }
            }
            if let Some(amount) = mapped.get("pending_amount") {
                if !amount.is_empty() && amount.parse::<f64>().is_err() {
                    errors.push(format!(
                        "Invalid Pending Amount: {amount} (must be numeric)"
                    ));
                }
            }
        }
    }

    errors
}

// ── Public API ──────────────────────────────────

pub fn parse_marg_csv(
    file_path: &str,
    import_type: &ImportType,
) -> Result<Vec<ImportPreviewRow>, String> {
    let mut rdr = csv::ReaderBuilder::new()
        .has_headers(true)
        .flexible(true)
        .trim(csv::Trim::All)
        .from_path(file_path)
        .map_err(|e| format!("Failed to open CSV file: {e}"))?;

    let mapping = get_column_mapping(import_type);
    let headers: Vec<String> = rdr
        .headers()
        .map_err(|e| format!("Failed to read CSV headers: {e}"))?
        .iter()
        .map(|h| h.to_string())
        .collect();

    let mut preview_rows = Vec::new();

    for (idx, result) in rdr.records().enumerate() {
        if idx >= 10 {
            break;
        }

        let record = result.map_err(|e| format!("Failed to read CSV row {idx}: {e}"))?;

        let mut source_data = HashMap::new();
        for (i, field) in record.iter().enumerate() {
            if let Some(header) = headers.get(i) {
                source_data.insert(header.clone(), field.to_string());
            }
        }

        let mut mapped_data = HashMap::new();
        for (marg_col, our_field) in &mapping {
            if let Some(value) = source_data.get(*marg_col) {
                let normalized_value = if *our_field == "expiry_date" || *our_field == "mfg_date" {
                    normalize_date(value)
                } else {
                    value.clone()
                };
                mapped_data.insert(our_field.to_string(), normalized_value);
            }
        }

        let validation_errors = validate_row(&mapped_data, import_type);

        preview_rows.push(ImportPreviewRow {
            source_data,
            mapped_data,
            validation_errors,
        });
    }

    Ok(preview_rows)
}

pub fn import_csv_data(
    conn: &rusqlite::Connection,
    file_path: &str,
    import_type: &ImportType,
) -> Result<ImportResult, String> {
    let mut rdr = csv::ReaderBuilder::new()
        .has_headers(true)
        .flexible(true)
        .trim(csv::Trim::All)
        .from_path(file_path)
        .map_err(|e| format!("Failed to open CSV file: {e}"))?;

    let mapping = get_column_mapping(import_type);
    let headers: Vec<String> = rdr
        .headers()
        .map_err(|e| format!("Failed to read CSV headers: {e}"))?
        .iter()
        .map(|h| h.to_string())
        .collect();

    let mut imported = 0usize;
    let mut skipped = 0usize;
    let mut errors = Vec::new();

    for (idx, result) in rdr.records().enumerate() {
        let record = match result {
            Ok(r) => r,
            Err(e) => {
                errors.push(format!("Row {}: {e}", idx + 1));
                skipped += 1;
                continue;
            }
        };

        let mut source_data = HashMap::new();
        for (i, field) in record.iter().enumerate() {
            if let Some(header) = headers.get(i) {
                source_data.insert(header.clone(), field.to_string());
            }
        }

        let mut mapped_data = HashMap::new();
        for (marg_col, our_field) in &mapping {
            if let Some(value) = source_data.get(*marg_col) {
                let normalized_value = if *our_field == "expiry_date" || *our_field == "mfg_date" {
                    normalize_date(value)
                } else {
                    value.clone()
                };
                mapped_data.insert(our_field.to_string(), normalized_value);
            }
        }

        let validation_errors = validate_row(&mapped_data, import_type);
        if !validation_errors.is_empty() {
            errors.push(format!(
                "Row {}: {}",
                idx + 1,
                validation_errors.join("; ")
            ));
            skipped += 1;
            continue;
        }

        let upsert_result = match import_type {
            ImportType::PartyMaster => upsert_party(conn, &mapped_data),
            ImportType::ItemMaster => upsert_item(conn, &mapped_data),
            ImportType::Stock => upsert_stock(conn, &mapped_data),
            ImportType::PendingBills => upsert_pending_bill(conn, &mapped_data),
        };

        match upsert_result {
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

// ── Upsert helpers ──────────────────────────────

fn upsert_party(
    conn: &rusqlite::Connection,
    data: &HashMap<String, String>,
) -> Result<(), String> {
    let name = data.get("name").map(|s| s.as_str()).unwrap_or("");
    let ledger_group = data.get("ledger_group").map(|s| s.as_str()).unwrap_or("");
    let address = data.get("address").map(|s| s.as_str()).unwrap_or("");
    let city = data.get("city").map(|s| s.as_str()).unwrap_or("");
    let state = data.get("state").map(|s| s.as_str()).unwrap_or("");
    let pincode = data.get("pincode").map(|s| s.as_str()).unwrap_or("");
    let phone = data.get("phone").map(|s| s.as_str()).unwrap_or("");
    let mobile = data.get("mobile").map(|s| s.as_str()).unwrap_or("");
    let email = data.get("email").map(|s| s.as_str()).unwrap_or("");
    let gstin = data.get("gstin").map(|s| s.as_str()).unwrap_or("");
    let pan = data.get("pan").map(|s| s.as_str()).unwrap_or("");
    let opening_balance = data
        .get("opening_balance")
        .map(|s| s.as_str())
        .unwrap_or("0");
    let credit_limit = data
        .get("credit_limit")
        .map(|s| s.as_str())
        .unwrap_or("0");
    let credit_days = data
        .get("credit_days")
        .and_then(|s| s.parse::<i64>().ok());

    conn.execute(
        "INSERT INTO parties (name, ledger_group, address, city, state, pincode, phone, mobile, email, gstin, pan, opening_balance, credit_limit, credit_days, type, is_active)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, 'debtor', 1)
         ON CONFLICT(name) DO UPDATE SET
            ledger_group = excluded.ledger_group,
            address = excluded.address,
            city = excluded.city,
            state = excluded.state,
            pincode = excluded.pincode,
            phone = excluded.phone,
            mobile = excluded.mobile,
            email = excluded.email,
            gstin = excluded.gstin,
            pan = excluded.pan,
            opening_balance = excluded.opening_balance,
            credit_limit = excluded.credit_limit,
            credit_days = excluded.credit_days",
        rusqlite::params![
            name,
            ledger_group,
            address,
            city,
            state,
            pincode,
            phone,
            mobile,
            email,
            gstin,
            pan,
            opening_balance,
            credit_limit,
            credit_days,
        ],
    )
    .map_err(|e| format!("Failed to upsert party '{name}': {e}"))?;

    Ok(())
}

fn upsert_item(
    conn: &rusqlite::Connection,
    data: &HashMap<String, String>,
) -> Result<(), String> {
    let name = data.get("name").map(|s| s.as_str()).unwrap_or("");
    let code = data.get("code").map(|s| s.as_str()).unwrap_or("");
    let hsn_code = data.get("hsn_code").map(|s| s.as_str()).unwrap_or("");
    let unit = data.get("unit").map(|s| s.as_str()).unwrap_or("");
    let category = data.get("category").map(|s| s.as_str()).unwrap_or("");
    let gst_rate = data.get("gst_rate").map(|s| s.as_str()).unwrap_or("");
    let mrp = data.get("mrp").map(|s| s.as_str()).unwrap_or("");
    let purchase_rate = data
        .get("purchase_rate")
        .map(|s| s.as_str())
        .unwrap_or("");
    let min_reorder = data.get("min_reorder").map(|s| s.as_str()).unwrap_or("");

    conn.execute(
        "INSERT INTO items (name, code, hsn_code, unit, category, gst_rate, mrp, purchase_rate, min_reorder, batch_required, is_active)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 1, 1)
         ON CONFLICT(name) DO UPDATE SET
            code = excluded.code,
            hsn_code = excluded.hsn_code,
            unit = excluded.unit,
            category = excluded.category,
            gst_rate = excluded.gst_rate,
            mrp = excluded.mrp,
            purchase_rate = excluded.purchase_rate,
            min_reorder = excluded.min_reorder",
        rusqlite::params![
            name, code, hsn_code, unit, category, gst_rate, mrp, purchase_rate, min_reorder,
        ],
    )
    .map_err(|e| format!("Failed to upsert item '{name}': {e}"))?;

    Ok(())
}

fn upsert_stock(
    conn: &rusqlite::Connection,
    data: &HashMap<String, String>,
) -> Result<(), String> {
    let item_name = data.get("item_name").map(|s| s.as_str()).unwrap_or("");
    let item_code = data.get("item_code").map(|s| s.as_str()).unwrap_or("");
    let batch_no = data.get("batch_no").map(|s| s.as_str()).unwrap_or("");
    let mfg_date = data.get("mfg_date").map(|s| s.as_str()).unwrap_or("");
    let expiry_date = data.get("expiry_date").map(|s| s.as_str()).unwrap_or("");
    let quantity = data.get("quantity").map(|s| s.as_str()).unwrap_or("0");
    let purchase_rate = data
        .get("purchase_rate")
        .map(|s| s.as_str())
        .unwrap_or("0");
    let mrp = data.get("mrp").map(|s| s.as_str()).unwrap_or("0");

    // Find item by code or name
    let item_id: i64 = conn
        .query_row(
            "SELECT id FROM items WHERE code = ?1 OR name = ?2 LIMIT 1",
            rusqlite::params![item_code, item_name],
            |row| row.get(0),
        )
        .unwrap_or_else(|_| {
            // Insert item if not found
            conn.execute(
                "INSERT INTO items (name, code, batch_required, is_active) VALUES (?1, ?2, 1, 1)",
                rusqlite::params![item_name, item_code],
            )
            .expect("Failed to create item for stock import");
            conn.last_insert_rowid()
        });

    // Upsert batch
    conn.execute(
        "INSERT INTO stock_batches (item_id, item_code, item_name, batch_no, mfg_date, expiry_date, quantity, purchase_rate, mrp)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
         ON CONFLICT(item_id, batch_no) DO UPDATE SET
            item_code = excluded.item_code,
            item_name = excluded.item_name,
            mfg_date = excluded.mfg_date,
            expiry_date = excluded.expiry_date,
            quantity = excluded.quantity,
            purchase_rate = excluded.purchase_rate,
            mrp = excluded.mrp",
        rusqlite::params![
            item_id, item_code, item_name, batch_no, mfg_date, expiry_date, quantity,
            purchase_rate, mrp,
        ],
    )
    .map_err(|e| format!("Failed to upsert stock batch '{batch_no}': {e}"))?;

    Ok(())
}

fn upsert_pending_bill(
    conn: &rusqlite::Connection,
    data: &HashMap<String, String>,
) -> Result<(), String> {
    let invoice_no = data.get("invoice_no").map(|s| s.as_str()).unwrap_or("");
    let invoice_date = data
        .get("invoice_date")
        .map(|s| s.as_str())
        .unwrap_or("");
    let party_name = data.get("party_name").map(|s| s.as_str()).unwrap_or("");
    let party_code = data.get("party_code").map(|s| s.as_str()).unwrap_or("");
    let net_amount = data.get("net_amount").map(|s| s.as_str()).unwrap_or("0");
    let pending_amount = data
        .get("pending_amount")
        .map(|s| s.as_str())
        .unwrap_or("0");

    // Find party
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
            bill_date = excluded.bill_date,
            party_id = excluded.party_id,
            party_name = excluded.party_name,
            subtotal = excluded.subtotal,
            total = excluded.total,
            status = excluded.status",
        rusqlite::params![
            invoice_no,
            invoice_date,
            party_id,
            party_name,
            net_amount,
            pending_amount,
        ],
    )
    .map_err(|e| format!("Failed to upsert pending bill '{invoice_no}': {e}"))?;

    Ok(())
}

// ── Tests ───────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_validate_gstin_valid() {
        assert!(validate_gstin("27AAPFU0939F1ZV"));
    }

    #[test]
    fn test_validate_gstin_wrong_length() {
        assert!(!validate_gstin("27AAPFU0939F1Z"));
    }

    #[test]
    fn test_validate_gstin_non_alphanumeric() {
        assert!(!validate_gstin("27AAPFU0939F1Z@"));
    }

    #[test]
    fn test_validate_gst_rate() {
        assert!(validate_gst_rate("18"));
        assert!(validate_gst_rate(" 5 "));
        assert!(!validate_gst_rate("15"));
        assert!(!validate_gst_rate("abc"));
    }

    #[test]
    fn test_validate_hsn() {
        assert!(validate_hsn("3004"));
        assert!(validate_hsn("300490"));
        assert!(!validate_hsn("30"));
        assert!(!validate_hsn("30049"));
        assert!(!validate_hsn("300A"));
    }

    #[test]
    fn test_validate_expiry_date() {
        assert!(validate_expiry_date("12/2025"));
        assert!(validate_expiry_date("01-12-2025"));
        assert!(validate_expiry_date("01/12/2025"));
        assert!(!validate_expiry_date("2025-12-01"));
    }

    #[test]
    fn test_normalize_date() {
        assert_eq!(normalize_date("01/12/2025"), "01-12-2025");
        assert_eq!(normalize_date("01-12-2025"), "01-12-2025");
    }

    #[test]
    fn test_detect_delimiter() {
        assert_eq!(detect_delimiter("a,b,c"), b',');
        assert_eq!(detect_delimiter("a;b;c"), b';');
        assert_eq!(detect_delimiter("a\tb\tc"), b'\t');
    }
}
