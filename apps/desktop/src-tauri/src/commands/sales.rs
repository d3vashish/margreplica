use crate::db::DbState;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use tauri::State;

// ── Return Types ────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaleInvoiceHeader {
    pub id: i64,
    pub invoice_no: Option<String>,
    pub invoice_date: String,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub doctor_name: Option<String>,
    pub doctor_id: Option<i64>,
    pub bill_type: Option<String>,
    pub payment_mode: Option<String>,
    pub subtotal: String,
    pub discount_amount: Option<String>,
    pub gst_amount: Option<String>,
    pub round_off: Option<String>,
    pub net_amount: String,
    pub narration: Option<String>,
    pub status: String,
    pub is_cancelled: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaleInvoiceItem {
    pub id: i64,
    pub invoice_id: i64,
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_id: Option<i64>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub qty_strips: Option<String>,
    pub qty_loose: Option<String>,
    pub quantity_total: String,
    pub free_qty: Option<String>,
    pub mrp: Option<String>,
    pub rate: Option<String>,
    pub discount_pct: Option<String>,
    pub discount_amt: Option<String>,
    pub taxable_value: Option<String>,
    pub gst_rate: Option<String>,
    pub cgst_amt: Option<String>,
    pub sgst_amt: Option<String>,
    pub igst_amt: Option<String>,
    pub amount: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaleInvoiceDetail {
    pub header: SaleInvoiceHeader,
    pub items: Vec<SaleInvoiceItem>,
}

// ── Input Types ─────────────────────────────────

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveSaleInput {
    pub invoice_date: String,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub doctor_name: Option<String>,
    pub payment_mode: Option<String>,
    pub subtotal: String,
    pub discount_amount: Option<String>,
    pub gst_amount: Option<String>,
    pub round_off: Option<String>,
    pub net_amount: String,
    pub narration: Option<String>,
    pub items: Vec<SaveSaleItemInput>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveSaleItemInput {
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_id: Option<i64>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub qty_strips: Option<String>,
    pub qty_loose: Option<String>,
    pub quantity_total: String,
    pub free_qty: Option<String>,
    pub mrp: Option<String>,
    pub rate: Option<String>,
    pub discount_pct: Option<String>,
    pub discount_amt: Option<String>,
    pub taxable_value: Option<String>,
    pub gst_rate: Option<String>,
    pub cgst_amt: Option<String>,
    pub sgst_amt: Option<String>,
    pub igst_amt: Option<String>,
    pub amount: String,
}

// ── Commands ────────────────────────────────────

#[tauri::command]
pub fn list_sales(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<SaleInvoiceHeader>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, bind_params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, invoice_no, invoice_date, party_id, party_name, doctor_name, doctor_id, bill_type, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration, status, is_cancelled FROM sale_invoices WHERE invoice_no LIKE ?1 OR party_name LIKE ?1 ORDER BY invoice_date DESC".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, invoice_no, invoice_date, party_id, party_name, doctor_name, doctor_id, bill_type, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration, status, is_cancelled FROM sale_invoices ORDER BY invoice_date DESC".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = bind_params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(SaleInvoiceHeader {
            id: row.get(0)?,
            invoice_no: row.get(1)?,
            invoice_date: row.get(2)?,
            party_id: row.get(3)?,
            party_name: row.get(4)?,
            doctor_name: row.get(5)?,
            doctor_id: row.get(6)?,
            bill_type: row.get(7)?,
            payment_mode: row.get(8)?,
            subtotal: row.get(9)?,
            discount_amount: row.get(10)?,
            gst_amount: row.get(11)?,
            round_off: row.get(12)?,
            net_amount: row.get(13)?,
            narration: row.get(14)?,
            status: row.get(15)?,
            is_cancelled: row.get(16)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_sale(state: State<'_, DbState>, id: i64) -> Result<SaleInvoiceDetail, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let header = conn.query_row(
        "SELECT id, invoice_no, invoice_date, party_id, party_name, doctor_name, doctor_id, bill_type, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration, status, is_cancelled FROM sale_invoices WHERE id = ?1",
        params![id],
        |row| {
            Ok(SaleInvoiceHeader {
                id: row.get(0)?,
                invoice_no: row.get(1)?,
                invoice_date: row.get(2)?,
                party_id: row.get(3)?,
                party_name: row.get(4)?,
                doctor_name: row.get(5)?,
                doctor_id: row.get(6)?,
                bill_type: row.get(7)?,
                payment_mode: row.get(8)?,
                subtotal: row.get(9)?,
                discount_amount: row.get(10)?,
                gst_amount: row.get(11)?,
                round_off: row.get(12)?,
                net_amount: row.get(13)?,
                narration: row.get(14)?,
                status: row.get(15)?,
                is_cancelled: row.get(16)?,
            })
        },
    ).map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare(
        "SELECT id, invoice_id, item_id, item_name, batch_id, batch_no, expiry_date, qty_strips, qty_loose, quantity_total, free_qty, mrp, rate, discount_pct, discount_amt, taxable_value, gst_rate, cgst_amt, sgst_amt, igst_amt, amount FROM sale_invoice_items WHERE invoice_id = ?1"
    ).map_err(|e| e.to_string())?;
    let items = stmt.query_map(params![id], |row| {
        Ok(SaleInvoiceItem {
            id: row.get(0)?,
            invoice_id: row.get(1)?,
            item_id: row.get(2)?,
            item_name: row.get(3)?,
            batch_id: row.get(4)?,
            batch_no: row.get(5)?,
            expiry_date: row.get(6)?,
            qty_strips: row.get(7)?,
            qty_loose: row.get(8)?,
            quantity_total: row.get(9)?,
            free_qty: row.get(10)?,
            mrp: row.get(11)?,
            rate: row.get(12)?,
            discount_pct: row.get(13)?,
            discount_amt: row.get(14)?,
            taxable_value: row.get(15)?,
            gst_rate: row.get(16)?,
            cgst_amt: row.get(17)?,
            sgst_amt: row.get(18)?,
            igst_amt: row.get(19)?,
            amount: row.get(20)?,
        })
    }).map_err(|e| e.to_string())?
    .collect::<Result<Vec<_>, _>>()
    .map_err(|e| e.to_string())?;

    Ok(SaleInvoiceDetail { header, items })
}

#[tauri::command]
pub fn save_sale_invoice(state: State<'_, DbState>, input: SaveSaleInput) -> Result<SaleInvoiceHeader, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;

    let tx = conn.transaction().map_err(|e| e.to_string())?;

    // a. Generate invoice_no: MAX(invoice_no) → parse number → increment → pad to 6 digits
    let next_no: i64 = tx.query_row(
        "SELECT COALESCE(MAX(CAST(SUBSTR(invoice_no, 5) AS INTEGER)), 0) + 1 FROM sale_invoices WHERE invoice_no LIKE 'INV%'",
        [],
        |row| row.get(0),
    ).map_err(|e| e.to_string())?;
    let invoice_no = format!("INV{}", format!("{:06}", next_no));

    // b. INSERT into sale_invoices
    tx.execute(
        "INSERT INTO sale_invoices (invoice_no, invoice_date, party_id, party_name, doctor_name, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
        params![
            invoice_no,
            input.invoice_date,
            input.party_id,
            input.party_name,
            input.doctor_name,
            input.payment_mode,
            input.subtotal,
            input.discount_amount,
            input.gst_amount,
            input.round_off,
            input.net_amount,
            input.narration,
        ],
    ).map_err(|e| e.to_string())?;
    let invoice_id = tx.last_insert_rowid();

    // c. For each item: INSERT into sale_invoice_items
    for item in &input.items {
        tx.execute(
            "INSERT INTO sale_invoice_items (invoice_id, item_id, item_name, batch_id, batch_no, expiry_date, qty_strips, qty_loose, quantity_total, free_qty, mrp, rate, discount_pct, discount_amt, taxable_value, gst_rate, cgst_amt, sgst_amt, igst_amt, amount) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20)",
            params![
                invoice_id,
                item.item_id,
                item.item_name,
                item.batch_id,
                item.batch_no,
                item.expiry_date,
                item.qty_strips,
                item.qty_loose,
                item.quantity_total,
                item.free_qty,
                item.mrp,
                item.rate,
                item.discount_pct,
                item.discount_amt,
                item.taxable_value,
                item.gst_rate,
                item.cgst_amt,
                item.sgst_amt,
                item.igst_amt,
                item.amount,
            ],
        ).map_err(|e| e.to_string())?;

        // d. For each item with batch_id: UPDATE batches SET quantity = quantity - quantity_total
        if let Some(batch_id) = item.batch_id {
            let qty: i64 = item.quantity_total.parse().unwrap_or(0);
            tx.execute(
                "UPDATE batches SET quantity = CAST(CAST(quantity AS INTEGER) - ?1 AS TEXT) WHERE id = ?2",
                params![qty, batch_id],
            ).map_err(|e| e.to_string())?;
        }

        // e. INSERT into stock_ledger (qty_out)
        tx.execute(
            "INSERT INTO stock_ledger (item_id, batch_id, txn_date, ref_type, ref_id, qty_out, rate, value) VALUES (?1, ?2, ?3, 'sale', ?4, ?5, ?6, ?7)",
            params![
                item.item_id,
                item.batch_id,
                input.invoice_date,
                invoice_id,
                item.quantity_total,
                item.rate,
                item.amount,
            ],
        ).map_err(|e| e.to_string())?;

        // f. For each item with gst: INSERT into gst_entries
        if let Some(ref gst_rate) = item.gst_rate {
            if gst_rate != "0" && !gst_rate.is_empty() {
                let cgst = item.cgst_amt.as_deref().unwrap_or("0");
                let sgst = item.sgst_amt.as_deref().unwrap_or("0");
                let igst = item.igst_amt.as_deref().unwrap_or("0");
                let total_gst_val = format!(
                    "{}",
                    cgst.parse::<f64>().unwrap_or(0.0)
                        + sgst.parse::<f64>().unwrap_or(0.0)
                        + igst.parse::<f64>().unwrap_or(0.0)
                );
                tx.execute(
                    "INSERT INTO gst_entries (entry_date, ref_type, ref_id, party_id, hsn_code, taxable_value, gst_rate, cgst_amount, sgst_amount, igst_amount, total_gst, invoice_value) VALUES (?1, 'sale', ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)",
                    params![
                        input.invoice_date,
                        invoice_id,
                        input.party_id,
                        item.taxable_value,
                        item.gst_rate,
                        cgst,
                        sgst,
                        igst,
                        total_gst_val,
                        item.amount,
                    ],
                ).map_err(|e| e.to_string())?;
            }
        }
    }

    tx.commit().map_err(|e| e.to_string())?;

    // Return the created invoice
    conn.query_row(
        "SELECT id, invoice_no, invoice_date, party_id, party_name, doctor_name, doctor_id, bill_type, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration, status, is_cancelled FROM sale_invoices WHERE id = ?1",
        params![invoice_id],
        |row| {
            Ok(SaleInvoiceHeader {
                id: row.get(0)?,
                invoice_no: row.get(1)?,
                invoice_date: row.get(2)?,
                party_id: row.get(3)?,
                party_name: row.get(4)?,
                doctor_name: row.get(5)?,
                doctor_id: row.get(6)?,
                bill_type: row.get(7)?,
                payment_mode: row.get(8)?,
                subtotal: row.get(9)?,
                discount_amount: row.get(10)?,
                gst_amount: row.get(11)?,
                round_off: row.get(12)?,
                net_amount: row.get(13)?,
                narration: row.get(14)?,
                status: row.get(15)?,
                is_cancelled: row.get(16)?,
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn cancel_sale(state: State<'_, DbState>, id: i64) -> Result<SaleInvoiceHeader, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;

    let tx = conn.transaction().map_err(|e| e.to_string())?;

    // Mark as cancelled
    tx.execute(
        "UPDATE sale_invoices SET status = 'cancelled', is_cancelled = 1 WHERE id = ?1",
        params![id],
    ).map_err(|e| e.to_string())?;

    // Reverse stock: for each item, INSERT stock_ledger with qty_in
    let item_rows = {
        let mut stmt = tx.prepare(
            "SELECT item_id, batch_id, quantity_total, rate, amount, invoice_date FROM sale_invoice_items JOIN sale_invoices ON sale_invoice_items.invoice_id = sale_invoices.id WHERE invoice_id = ?1"
        ).map_err(|e| e.to_string())?;
        let items: Vec<(Option<i64>, Option<i64>, String, Option<String>, String, String)> = stmt
            .query_map(params![id], |row| {
                Ok((
                    row.get(0)?,
                    row.get(1)?,
                    row.get(2)?,
                    row.get(3)?,
                    row.get(4)?,
                    row.get(5)?,
                ))
            })
            .map_err(|e| e.to_string())?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| e.to_string())?;
        items
    };

    for (item_id, batch_id, qty_str, rate, amount, txn_date) in &item_rows {
        // Re-add stock
        tx.execute(
            "INSERT INTO stock_ledger (item_id, batch_id, txn_date, ref_type, ref_id, qty_in, rate, value) VALUES (?1, ?2, ?3, 'sale_cancel', ?4, ?5, ?6, ?7)",
            params![item_id, batch_id, txn_date, id, qty_str, rate, amount],
        ).map_err(|e| e.to_string())?;

        // Restore batch quantity
        if let Some(bid) = batch_id {
            let qty: i64 = qty_str.parse().unwrap_or(0);
            tx.execute(
                "UPDATE batches SET quantity = CAST(CAST(quantity AS INTEGER) + ?1 AS TEXT) WHERE id = ?2",
                params![qty, bid],
            ).map_err(|e| e.to_string())?;
        }
    }

    tx.commit().map_err(|e| e.to_string())?;

    // Return updated header
    conn.query_row(
        "SELECT id, invoice_no, invoice_date, party_id, party_name, doctor_name, doctor_id, bill_type, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration, status, is_cancelled FROM sale_invoices WHERE id = ?1",
        params![id],
        |row| {
            Ok(SaleInvoiceHeader {
                id: row.get(0)?,
                invoice_no: row.get(1)?,
                invoice_date: row.get(2)?,
                party_id: row.get(3)?,
                party_name: row.get(4)?,
                doctor_name: row.get(5)?,
                doctor_id: row.get(6)?,
                bill_type: row.get(7)?,
                payment_mode: row.get(8)?,
                subtotal: row.get(9)?,
                discount_amount: row.get(10)?,
                gst_amount: row.get(11)?,
                round_off: row.get(12)?,
                net_amount: row.get(13)?,
                narration: row.get(14)?,
                status: row.get(15)?,
                is_cancelled: row.get(16)?,
            })
        },
    ).map_err(|e| e.to_string())
}
