use rusqlite::Connection;
use std::collections::HashMap;

use super::csv::{ImportPreviewRow, ImportResult, ImportType};

fn field_value_to_string(v: &dbase::FieldValue) -> Option<String> {
    match v {
        dbase::FieldValue::Character(s) => s.clone(),
        dbase::FieldValue::Numeric(n) => n.map(|v| format!("{v}")),
        dbase::FieldValue::Date(d) => d.as_ref().map(|d| format!(
            "{:02}-{:02}-{:04}",
            d.day(),
            d.month(),
            d.year()
        )),
        dbase::FieldValue::Logical(l) => l.map(|b| if b { "1" } else { "0" }.to_string()),
        _ => None,
    }
}

fn get_field(record: &dbase::Record, name: &str) -> Option<String> {
    record.get(name).and_then(field_value_to_string)
}

pub fn parse_dbf(
    file_path: &str,
    import_type: &ImportType,
) -> Result<Vec<ImportPreviewRow>, String> {
    let mut reader = dbase::Reader::from_path(file_path).map_err(|e| e.to_string())?;

    let headers: Vec<String> = reader
        .fields()
        .iter()
        .map(|f| f.name().to_uppercase())
        .collect();

    let records = reader.read().map_err(|e| e.to_string())?;
    let preview_count = records.len().min(10);

    let mut rows: Vec<ImportPreviewRow> = Vec::with_capacity(preview_count);

    for record in records.into_iter().take(preview_count) {
        let mut mapped = HashMap::new();

        match import_type {
            ImportType::PartyMaster => {
                insert_if_present(&mut mapped, "name", get_field(&record, "NAME"));
                insert_if_present(&mut mapped, "code", get_field(&record, "CODE"));
                insert_if_present(&mut mapped, "ledger_group", get_field(&record, "GROUP"));
                insert_if_present(&mut mapped, "address", get_field(&record, "ADDRESS"));
                insert_if_present(&mut mapped, "city", get_field(&record, "CITY"));
                insert_if_present(&mut mapped, "state", get_field(&record, "STATE"));
                insert_if_present(&mut mapped, "pincode", get_field(&record, "PINCODE"));
                insert_if_present(&mut mapped, "phone", get_field(&record, "PHONE"));
                insert_if_present(&mut mapped, "mobile", get_field(&record, "MOBILE"));
                insert_if_present(&mut mapped, "email", get_field(&record, "EMAIL"));
                insert_if_present(&mut mapped, "gstin", get_field(&record, "GSTIN"));
                insert_if_present(&mut mapped, "pan", get_field(&record, "PAN"));
                insert_if_present(&mut mapped, "opening_balance", get_field(&record, "BALANCE"));
                insert_if_present(&mut mapped, "credit_limit", get_field(&record, "CREDIT_LMT"));
                insert_if_present(&mut mapped, "credit_days", get_field(&record, "CREDIT_DAYS"));
            }
            ImportType::ItemMaster => {
                insert_if_present(&mut mapped, "name", get_field(&record, "NAME"));
                insert_if_present(&mut mapped, "code", get_field(&record, "CODE"));
                insert_if_present(&mut mapped, "hsn_code", get_field(&record, "HSN"));
                insert_if_present(&mut mapped, "unit", get_field(&record, "UNIT"));
                insert_if_present(&mut mapped, "pack_size", get_field(&record, "PACK_SIZE"));
                insert_if_present(&mut mapped, "category", get_field(&record, "CATEGORY"));
                insert_if_present(&mut mapped, "manufacturer", get_field(&record, "MFR"));
                insert_if_present(&mut mapped, "gst_rate", get_field(&record, "GST_RATE"));
                insert_if_present(&mut mapped, "mrp", get_field(&record, "MRP"));
                insert_if_present(&mut mapped, "purchase_rate", get_field(&record, "PUR_RATE"));
                insert_if_present(&mut mapped, "sale_rate", get_field(&record, "SALE_RATE"));
                insert_if_present(&mut mapped, "min_reorder", get_field(&record, "REORDER"));
            }
            ImportType::Stock => {
                insert_if_present(&mut mapped, "item_name", get_field(&record, "ITEM_NAME"));
                insert_if_present(&mut mapped, "item_code", get_field(&record, "ITEM_CODE"));
                insert_if_present(&mut mapped, "batch_no", get_field(&record, "BATCH_NO"));
                insert_if_present(&mut mapped, "mfg_date", get_field(&record, "MFG_DATE"));
                insert_if_present(&mut mapped, "expiry_date", get_field(&record, "EXP_DATE"));
                insert_if_present(&mut mapped, "quantity", get_field(&record, "QTY"));
                insert_if_present(&mut mapped, "purchase_rate", get_field(&record, "PUR_RATE"));
                insert_if_present(&mut mapped, "mrp", get_field(&record, "MRP"));
                insert_if_present(&mut mapped, "godown", get_field(&record, "GODOWN"));
            }
            ImportType::PendingBills => {
                insert_if_present(&mut mapped, "invoice_no", get_field(&record, "BILL_NO"));
                insert_if_present(&mut mapped, "invoice_date", get_field(&record, "BILL_DATE"));
                insert_if_present(&mut mapped, "party_name", get_field(&record, "PARTY_NAME"));
                insert_if_present(&mut mapped, "party_code", get_field(&record, "PARTY_CODE"));
                insert_if_present(&mut mapped, "net_amount", get_field(&record, "NET_AMT"));
                insert_if_present(&mut mapped, "pending_amount", get_field(&record, "NET_AMT"));
            }
        }

        let mut source_data = HashMap::new();
        for header in &headers {
            if let Some(val) = get_field(&record, header) {
                source_data.insert(header.clone(), val);
            }
        }

        let validation_errors = validate_mapped_row(&mapped, import_type);

        rows.push(ImportPreviewRow {
            source_data,
            mapped_data: mapped,
            validation_errors,
        });
    }

    Ok(rows)
}

pub fn import_dbf_data(
    conn: &Connection,
    file_path: &str,
    import_type: &ImportType,
) -> Result<ImportResult, String> {
    let mut reader = dbase::Reader::from_path(file_path).map_err(|e| e.to_string())?;
    let records = reader.read().map_err(|e| e.to_string())?;

    let mut imported = 0usize;
    let mut skipped = 0usize;
    let mut errors: Vec<String> = Vec::new();

    for (idx, record) in records.into_iter().enumerate() {
        let mut mapped = HashMap::new();

        match import_type {
            ImportType::PartyMaster => {
                insert_if_present(&mut mapped, "name", get_field(&record, "NAME"));
                insert_if_present(&mut mapped, "code", get_field(&record, "CODE"));
                insert_if_present(&mut mapped, "ledger_group", get_field(&record, "GROUP"));
                insert_if_present(&mut mapped, "address", get_field(&record, "ADDRESS"));
                insert_if_present(&mut mapped, "city", get_field(&record, "CITY"));
                insert_if_present(&mut mapped, "state", get_field(&record, "STATE"));
                insert_if_present(&mut mapped, "pincode", get_field(&record, "PINCODE"));
                insert_if_present(&mut mapped, "phone", get_field(&record, "PHONE"));
                insert_if_present(&mut mapped, "mobile", get_field(&record, "MOBILE"));
                insert_if_present(&mut mapped, "email", get_field(&record, "EMAIL"));
                insert_if_present(&mut mapped, "gstin", get_field(&record, "GSTIN"));
                insert_if_present(&mut mapped, "pan", get_field(&record, "PAN"));
                insert_if_present(&mut mapped, "opening_balance", get_field(&record, "BALANCE"));
                insert_if_present(&mut mapped, "credit_limit", get_field(&record, "CREDIT_LMT"));
                insert_if_present(&mut mapped, "credit_days", get_field(&record, "CREDIT_DAYS"));
            }
            ImportType::ItemMaster => {
                insert_if_present(&mut mapped, "name", get_field(&record, "NAME"));
                insert_if_present(&mut mapped, "code", get_field(&record, "CODE"));
                insert_if_present(&mut mapped, "hsn_code", get_field(&record, "HSN"));
                insert_if_present(&mut mapped, "unit", get_field(&record, "UNIT"));
                insert_if_present(&mut mapped, "pack_size", get_field(&record, "PACK_SIZE"));
                insert_if_present(&mut mapped, "category", get_field(&record, "CATEGORY"));
                insert_if_present(&mut mapped, "manufacturer", get_field(&record, "MFR"));
                insert_if_present(&mut mapped, "gst_rate", get_field(&record, "GST_RATE"));
                insert_if_present(&mut mapped, "mrp", get_field(&record, "MRP"));
                insert_if_present(&mut mapped, "purchase_rate", get_field(&record, "PUR_RATE"));
                insert_if_present(&mut mapped, "sale_rate", get_field(&record, "SALE_RATE"));
                insert_if_present(&mut mapped, "min_reorder", get_field(&record, "REORDER"));
            }
            ImportType::Stock => {
                insert_if_present(&mut mapped, "item_name", get_field(&record, "ITEM_NAME"));
                insert_if_present(&mut mapped, "item_code", get_field(&record, "ITEM_CODE"));
                insert_if_present(&mut mapped, "batch_no", get_field(&record, "BATCH_NO"));
                insert_if_present(&mut mapped, "mfg_date", get_field(&record, "MFG_DATE"));
                insert_if_present(&mut mapped, "expiry_date", get_field(&record, "EXP_DATE"));
                insert_if_present(&mut mapped, "quantity", get_field(&record, "QTY"));
                insert_if_present(&mut mapped, "purchase_rate", get_field(&record, "PUR_RATE"));
                insert_if_present(&mut mapped, "mrp", get_field(&record, "MRP"));
                insert_if_present(&mut mapped, "godown", get_field(&record, "GODOWN"));
            }
            ImportType::PendingBills => {
                insert_if_present(&mut mapped, "invoice_no", get_field(&record, "BILL_NO"));
                insert_if_present(&mut mapped, "invoice_date", get_field(&record, "BILL_DATE"));
                insert_if_present(&mut mapped, "party_name", get_field(&record, "PARTY_NAME"));
                insert_if_present(&mut mapped, "party_code", get_field(&record, "PARTY_CODE"));
                insert_if_present(&mut mapped, "net_amount", get_field(&record, "NET_AMT"));
                insert_if_present(&mut mapped, "pending_amount", get_field(&record, "NET_AMT"));
            }
        }

        let validation_errors = validate_mapped_row(&mapped, import_type);

        if !validation_errors.is_empty() {
            skipped += 1;
            errors.push(format!(
                "Row {}: {}",
                idx + 1,
                validation_errors.join("; ")
            ));
            continue;
        }

        let upsert_result = match import_type {
            ImportType::PartyMaster => upsert_party(conn, &mapped),
            ImportType::ItemMaster => upsert_item(conn, &mapped),
            ImportType::Stock => upsert_stock(conn, &mapped),
            ImportType::PendingBills => upsert_pending_bill(conn, &mapped),
        };

        match upsert_result {
            Ok(_) => imported += 1,
            Err(e) => {
                skipped += 1;
                errors.push(format!("Row {}: {e}", idx + 1));
            }
        }
    }

    Ok(ImportResult {
        imported,
        skipped,
        errors,
    })
}

fn insert_if_present(map: &mut HashMap<String, String>, key: &str, value: Option<String>) {
    if let Some(v) = value {
        if !v.is_empty() {
            map.insert(key.to_string(), v);
        }
    }
}

fn validate_mapped_row(mapped: &HashMap<String, String>, import_type: &ImportType) -> Vec<String> {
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
                if !gstin.is_empty() && gstin.len() != 15 {
                    errors.push(format!("Invalid GSTIN: {gstin} (must be 15 characters)"));
                }
            }
            if let Some(balance) = mapped.get("opening_balance") {
                if !balance.is_empty() && balance.parse::<f64>().is_err() {
                    errors.push(format!("Invalid Balance: {balance} (must be numeric)"));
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
            if let Some(mrp) = mapped.get("mrp") {
                if !mrp.is_empty() && mrp.parse::<f64>().is_err() {
                    errors.push(format!("Invalid MRP: {mrp} (must be numeric)"));
                }
            }
        }
        ImportType::Stock => {
            if let Some(item_code) = mapped.get("item_code") {
                if item_code.trim().is_empty() {
                    errors.push("Item Code is required".into());
                }
            } else {
                errors.push("Item Code is required".into());
            }
            if let Some(qty) = mapped.get("quantity") {
                if qty.is_empty() || qty.parse::<f64>().is_err() {
                    errors.push(format!("Invalid Quantity: {qty} (must be numeric)"));
                }
            }
        }
        ImportType::PendingBills => {
            if let Some(invoice_no) = mapped.get("invoice_no") {
                if invoice_no.trim().is_empty() {
                    errors.push("Invoice No is required".into());
                }
            } else {
                errors.push("Invoice No is required".into());
            }
        }
    }

    errors
}

fn upsert_party(
    conn: &Connection,
    data: &HashMap<String, String>,
) -> Result<(), String> {
    let name = data.get("name").map(|s| s.as_str()).unwrap_or("");
    if name.is_empty() {
        return Err("Name is required".into());
    }

    conn.execute(
        "INSERT INTO parties (name, code, gstin, pan, address, city, state, pincode, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days, type, is_active)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, 'debtor', 1)
         ON CONFLICT(name) DO UPDATE SET
            code=excluded.code, gstin=excluded.gstin, pan=excluded.pan, address=excluded.address,
            city=excluded.city, state=excluded.state, pincode=excluded.pincode, phone=excluded.phone,
            mobile=excluded.mobile, email=excluded.email, ledger_group=excluded.ledger_group,
            opening_balance=excluded.opening_balance, credit_limit=excluded.credit_limit, credit_days=excluded.credit_days",
        rusqlite::params![
            name,
            data.get("code").map(|s| s.as_str()).unwrap_or(""),
            data.get("gstin").map(|s| s.as_str()).unwrap_or(""),
            data.get("pan").map(|s| s.as_str()).unwrap_or(""),
            data.get("address").map(|s| s.as_str()).unwrap_or(""),
            data.get("city").map(|s| s.as_str()).unwrap_or(""),
            data.get("state").map(|s| s.as_str()).unwrap_or(""),
            data.get("pincode").map(|s| s.as_str()).unwrap_or(""),
            data.get("phone").map(|s| s.as_str()).unwrap_or(""),
            data.get("mobile").map(|s| s.as_str()).unwrap_or(""),
            data.get("email").map(|s| s.as_str()).unwrap_or(""),
            data.get("ledger_group").map(|s| s.as_str()).unwrap_or(""),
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
    data: &HashMap<String, String>,
) -> Result<(), String> {
    let name = data.get("name").map(|s| s.as_str()).unwrap_or("");
    if name.is_empty() {
        return Err("Name is required".into());
    }

    conn.execute(
        "INSERT INTO items (name, code, hsn_code, unit, pack_size, category, manufacturer, gst_rate, mrp, purchase_rate, sale_rate, min_reorder, batch_required, is_active)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, 1, 1)
         ON CONFLICT(name) DO UPDATE SET
            code=excluded.code, hsn_code=excluded.hsn_code, unit=excluded.unit,
            pack_size=excluded.pack_size, category=excluded.category, manufacturer=excluded.manufacturer,
            gst_rate=excluded.gst_rate, mrp=excluded.mrp, purchase_rate=excluded.purchase_rate,
            sale_rate=excluded.sale_rate, min_reorder=excluded.min_reorder",
        rusqlite::params![
            name,
            data.get("code").map(|s| s.as_str()).unwrap_or(""),
            data.get("hsn_code").map(|s| s.as_str()).unwrap_or(""),
            data.get("unit").map(|s| s.as_str()).unwrap_or("Strip"),
            data.get("pack_size").map(|s| s.as_str()).unwrap_or(""),
            data.get("category").map(|s| s.as_str()).unwrap_or(""),
            data.get("manufacturer").map(|s| s.as_str()).unwrap_or(""),
            data.get("gst_rate").map(|s| s.as_str()).unwrap_or("0"),
            data.get("mrp").map(|s| s.as_str()).unwrap_or("0"),
            data.get("purchase_rate").map(|s| s.as_str()).unwrap_or("0"),
            data.get("sale_rate").map(|s| s.as_str()).unwrap_or("0"),
            data.get("min_reorder").map(|s| s.as_str()).unwrap_or("0"),
        ],
    )
    .map_err(|e| format!("Failed to upsert item '{name}': {e}"))?;
    Ok(())
}

fn upsert_stock(
    conn: &Connection,
    data: &HashMap<String, String>,
) -> Result<(), String> {
    let item_code = data.get("item_code").map(|s| s.as_str()).unwrap_or("");
    if item_code.is_empty() {
        return Err("Item Code is required".into());
    }

    let item_id: i64 = conn
        .query_row(
            "SELECT id FROM items WHERE code = ?1",
            [item_code],
            |row| row.get(0),
        )
        .map_err(|_| format!("Item with code '{item_code}' not found"))?;

    let batch_no = data.get("batch_no").map(|s| s.as_str()).unwrap_or("");

    conn.execute(
        "INSERT INTO stock_batches (item_id, item_code, item_name, batch_no, mfg_date, expiry_date, quantity, purchase_rate, mrp)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
         ON CONFLICT(item_id, batch_no) DO UPDATE SET
            item_code=excluded.item_code, item_name=excluded.item_name,
            mfg_date=excluded.mfg_date, expiry_date=excluded.expiry_date,
            quantity=excluded.quantity, purchase_rate=excluded.purchase_rate, mrp=excluded.mrp",
        rusqlite::params![
            item_id,
            item_code,
            data.get("item_name").map(|s| s.as_str()).unwrap_or(""),
            batch_no,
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
    data: &HashMap<String, String>,
) -> Result<(), String> {
    let invoice_no = data.get("invoice_no").map(|s| s.as_str()).unwrap_or("");
    if invoice_no.is_empty() {
        return Err("Invoice No is required".into());
    }

    let party_name = data.get("party_name").map(|s| s.as_str()).unwrap_or("");
    let party_code = data.get("party_code").map(|s| s.as_str()).unwrap_or("");
    let party_id: Option<i64> = if !party_code.is_empty() {
        conn.query_row(
            "SELECT id FROM parties WHERE code = ?1",
            [party_code],
            |row| row.get(0),
        )
        .ok()
    } else if !party_name.is_empty() {
        conn.query_row(
            "SELECT id FROM parties WHERE name = ?1",
            [party_name],
            |row| row.get(0),
        )
        .ok()
    } else {
        None
    };

    let invoice_date = data.get("invoice_date").map(|s| s.as_str()).unwrap_or("");

    conn.execute(
        "INSERT INTO sale_invoices (bill_no, bill_date, party_id, party_name, subtotal, total, status)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'pending')
         ON CONFLICT(bill_no) DO UPDATE SET
            bill_date=excluded.bill_date, party_id=excluded.party_id,
            party_name=excluded.party_name, subtotal=excluded.subtotal, total=excluded.total",
        rusqlite::params![
            invoice_no,
            invoice_date,
            party_id,
            party_name,
            data.get("net_amount").map(|s| s.as_str()).unwrap_or("0"),
            data.get("pending_amount").map(|s| s.as_str()).unwrap_or("0"),
        ],
    )
    .map_err(|e| format!("Failed to upsert pending bill '{invoice_no}': {e}"))?;
    Ok(())
}
