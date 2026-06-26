use crate::db::DbState;
use serde_json::{json, Value};
use tauri::State;

#[tauri::command]
pub fn gstr1_data(state: State<'_, DbState>, period: String) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let sql = "
        SELECT si.party_name, si.invoice_no, si.invoice_date, si.net_amount,
               sii.hsn_code, sii.item_name, sii.taxable_value, sii.gst_rate,
               sii.cgst_amt, sii.sgst_amt, sii.igst_amt
        FROM sale_invoices si
        JOIN sale_invoice_items sii ON sii.invoice_id = si.id
        WHERE si.is_cancelled = 0 AND si.invoice_date LIKE ?1 || '%'
        ORDER BY si.invoice_date
    ";

    let mut stmt = conn.prepare(sql).map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(rusqlite::params![period], |row| {
            Ok(json!({
                "party_name": row.get::<_, String>(0)?,
                "invoice_no": row.get::<_, String>(1)?,
                "invoice_date": row.get::<_, String>(2)?,
                "net_amount": row.get::<_, String>(3)?,
                "hsn_code": row.get::<_, Option<String>>(4)?,
                "item_name": row.get::<_, Option<String>>(5)?,
                "taxable_value": row.get::<_, Option<String>>(6)?,
                "gst_rate": row.get::<_, Option<String>>(7)?,
                "cgst_amt": row.get::<_, Option<String>>(8)?,
                "sgst_amt": row.get::<_, Option<String>>(9)?,
                "igst_amt": row.get::<_, Option<String>>(10)?,
            }))
        })
        .map_err(|e| e.to_string())?;

    let all_rows: Vec<Value> = rows.filter_map(|r| r.ok()).collect();

    let mut b2b: Vec<Value> = Vec::new();
    let mut current_party = String::new();
    let mut current_invoices: Vec<Value> = Vec::new();
    let mut current_invoice_no = String::new();
    let mut current_invoice_date = String::new();
    let mut current_items: Vec<Value> = Vec::new();
    let mut current_total = 0.0_f64;

    for row in &all_rows {
        let party = row["party_name"].as_str().unwrap_or("").to_string();
        let inv_no = row["invoice_no"].as_str().unwrap_or("").to_string();

        if !current_party.is_empty() && (party != current_party || inv_no != current_invoice_no) {
            if !current_invoice_no.is_empty() {
                current_invoices.push(json!({
                    "invoice_no": current_invoice_no,
                    "date": current_invoice_date,
                    "items": current_items,
                    "total": current_total,
                }));
            }
            if party != current_party {
                b2b.push(json!({
                    "party": current_party,
                    "invoices": current_invoices,
                }));
                current_invoices = Vec::new();
            }
            current_invoice_no = inv_no.clone();
            current_invoice_date = row["invoice_date"].as_str().unwrap_or("").to_string();
            current_items = Vec::new();
            current_total = 0.0;
        }
        if current_party.is_empty() {
            current_party = party;
            current_invoice_no = inv_no.clone();
            current_invoice_date = row["invoice_date"].as_str().unwrap_or("").to_string();
        }

        let taxable: f64 = row["taxable_value"]
            .as_str()
            .and_then(|s| s.parse().ok())
            .unwrap_or(0.0);
        current_total += taxable;
        current_items.push(json!({
            "hsn_code": row["hsn_code"],
            "item_name": row["item_name"],
            "taxable_value": row["taxable_value"],
            "gst_rate": row["gst_rate"],
            "cgst_amt": row["cgst_amt"],
            "sgst_amt": row["sgst_amt"],
            "igst_amt": row["igst_amt"],
        }));
    }

    if !current_invoice_no.is_empty() {
        current_invoices.push(json!({
            "invoice_no": current_invoice_no,
            "date": current_invoice_date,
            "items": current_items,
            "total": current_total,
        }));
    }
    if !current_party.is_empty() {
        b2b.push(json!({
            "party": current_party,
            "invoices": current_invoices,
        }));
    }

    Ok(json!({
        "period": period,
        "b2b": b2b,
    }))
}

#[tauri::command]
pub fn gstr3b_data(state: State<'_, DbState>, period: String) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    // Outward supplies (sales)
    let outward_sql = "
        SELECT
          COALESCE(SUM(CAST(taxable_value AS REAL)), 0) as total_taxable,
          COALESCE(SUM(CAST(cgst_amount AS REAL)), 0) as total_cgst,
          COALESCE(SUM(CAST(sgst_amount AS REAL)), 0) as total_sgst,
          COALESCE(SUM(CAST(igst_amount AS REAL)), 0) as total_igst,
          COALESCE(SUM(CAST(total_gst AS REAL)), 0) as total_gst
        FROM gst_entries
        WHERE ref_type = 'sale' AND entry_date LIKE ?1 || '%'
    ";
    let outward: (f64, f64, f64, f64, f64) = conn
        .query_row(outward_sql, rusqlite::params![period], |row| {
            Ok((
                row.get(0)?,
                row.get(1)?,
                row.get(2)?,
                row.get(3)?,
                row.get(4)?,
            ))
        })
        .map_err(|e| e.to_string())?;

    // Inward (ITC from purchases)
    let inward_sql = "
        SELECT COALESCE(SUM(CAST(total_gst AS REAL)), 0) as itc_total
        FROM gst_entries
        WHERE ref_type = 'purchase' AND entry_date LIKE ?1 || '%'
    ";
    let itc_total: f64 = conn
        .query_row(inward_sql, rusqlite::params![period], |row| row.get(0))
        .map_err(|e| e.to_string())?;

    let net_liability = outward.4 - itc_total;

    Ok(json!({
        "period": period,
        "outward": {
            "taxable": outward.0,
            "cgst": outward.1,
            "sgst": outward.2,
            "igst": outward.3,
            "total_gst": outward.4,
        },
        "inward": {
            "itc_total": itc_total,
        },
        "net_liability": net_liability,
    }))
}

#[tauri::command]
pub fn gst_register(
    state: State<'_, DbState>,
    hsn_code: String,
    from_date: String,
    to_date: String,
) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let sql = "
        SELECT ge.id, ge.ref_type, ge.ref_id, ge.entry_date, ge.hsn_code,
               ge.taxable_value, ge.gst_rate, ge.cgst_amount, ge.sgst_amount,
               ge.igst_amount, ge.total_gst, ge.party_id, p.name as party_name
        FROM gst_entries ge
        LEFT JOIN parties p ON p.id = ge.party_id
        WHERE ge.hsn_code = ?1 AND ge.entry_date BETWEEN ?2 AND ?3
        ORDER BY ge.entry_date
    ";

    let mut stmt = conn.prepare(sql).map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(rusqlite::params![hsn_code, from_date, to_date], |row| {
            Ok(json!({
                "id": row.get::<_, i64>(0)?,
                "ref_type": row.get::<_, String>(1)?,
                "ref_id": row.get::<_, i64>(2)?,
                "entry_date": row.get::<_, String>(3)?,
                "hsn_code": row.get::<_, String>(4)?,
                "taxable_value": row.get::<_, String>(5)?,
                "gst_rate": row.get::<_, String>(6)?,
                "cgst_amount": row.get::<_, String>(7)?,
                "sgst_amount": row.get::<_, String>(8)?,
                "igst_amount": row.get::<_, String>(9)?,
                "total_gst": row.get::<_, String>(10)?,
                "party_id": row.get::<_, Option<i64>>(11)?,
                "party_name": row.get::<_, Option<String>>(12)?,
            }))
        })
        .map_err(|e| e.to_string())?;

    let entries: Vec<Value> = rows.filter_map(|r| r.ok()).collect();
    Ok(json!({
        "hsn_code": hsn_code,
        "from_date": from_date,
        "to_date": to_date,
        "entries": entries,
    }))
}

#[tauri::command]
pub fn gstr2_data(state: State<'_, DbState>, period: String) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let sql = "
        SELECT p.name as party_name, ge.party_gstin, ge.hsn_code,
               ge.taxable_value, ge.gst_rate, ge.cgst_amount, ge.sgst_amount,
               ge.igst_amount, ge.total_gst, ge.invoice_value
        FROM gst_entries ge
        LEFT JOIN parties p ON p.id = ge.party_id
        WHERE ge.ref_type = 'purchase' AND ge.filing_period LIKE ?1 || '%'
        ORDER BY ge.entry_date
    ";

    let mut stmt = conn.prepare(sql).map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(rusqlite::params![period], |row| {
            Ok(json!({
                "party_name": row.get::<_, Option<String>>(0)?,
                "party_gstin": row.get::<_, Option<String>>(1)?,
                "hsn_code": row.get::<_, Option<String>>(2)?,
                "taxable_value": row.get::<_, String>(3)?,
                "gst_rate": row.get::<_, String>(4)?,
                "cgst_amount": row.get::<_, String>(5)?,
                "sgst_amount": row.get::<_, String>(6)?,
                "igst_amount": row.get::<_, String>(7)?,
                "total_gst": row.get::<_, String>(8)?,
                "invoice_value": row.get::<_, String>(9)?,
            }))
        })
        .map_err(|e| e.to_string())?;

    let inward_supplies: Vec<Value> = rows.filter_map(|r| r.ok()).collect();

    let total_inward_value: f64 = inward_supplies
        .iter()
        .filter_map(|e| e["invoice_value"].as_str()?.parse::<f64>().ok())
        .sum();

    let total_itc_available: f64 = inward_supplies
        .iter()
        .filter_map(|e| {
            let cgst = e["cgst_amount"].as_str().and_then(|s| s.parse::<f64>().ok()).unwrap_or(0.0);
            let sgst = e["sgst_amount"].as_str().and_then(|s| s.parse::<f64>().ok()).unwrap_or(0.0);
            let igst = e["igst_amount"].as_str().and_then(|s| s.parse::<f64>().ok()).unwrap_or(0.0);
            Some(cgst + sgst + igst)
        })
        .sum();

    let total_entries = inward_supplies.len();

    Ok(json!({
        "period": period,
        "inward_supplies": inward_supplies,
        "summary": {
            "total_inward_value": total_inward_value,
            "total_itc_available": total_itc_available,
            "total_entries": total_entries,
        },
    }))
}
