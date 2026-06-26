use crate::db::DbState;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use tauri::State;

// ── Return Types ────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PurchaseInvoiceHeader {
    pub id: i64,
    pub invoice_no: Option<String>,
    pub supplier_inv_no: Option<String>,
    pub invoice_date: String,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    #[serde(rename = "type")]
    pub invoice_type: Option<String>,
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
pub struct PurchaseInvoiceItem {
    pub id: i64,
    pub invoice_id: i64,
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_id: Option<i64>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity: String,
    pub free_qty: Option<String>,
    pub purchase_rate: Option<String>,
    pub mrp: Option<String>,
    pub discount1_pct: Option<String>,
    pub discount2_pct: Option<String>,
    pub discount_amt: Option<String>,
    pub taxable_value: Option<String>,
    pub gst_rate: Option<String>,
    pub cgst_amt: Option<String>,
    pub sgst_amt: Option<String>,
    pub igst_amt: Option<String>,
    pub amount: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PurchaseInvoiceDetail {
    pub header: PurchaseInvoiceHeader,
    pub items: Vec<PurchaseInvoiceItem>,
}

// ── Input Types ─────────────────────────────────

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavePurchaseInput {
    pub supplier_inv_no: Option<String>,
    pub invoice_date: String,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub payment_mode: Option<String>,
    pub subtotal: String,
    pub discount_amount: Option<String>,
    pub gst_amount: Option<String>,
    pub round_off: Option<String>,
    pub net_amount: String,
    pub narration: Option<String>,
    pub items: Vec<SavePurchaseItemInput>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavePurchaseItemInput {
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_id: Option<i64>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity: String,
    pub free_qty: Option<String>,
    pub purchase_rate: Option<String>,
    pub mrp: Option<String>,
    pub discount1_pct: Option<String>,
    pub discount2_pct: Option<String>,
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
pub fn list_purchases(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<PurchaseInvoiceHeader>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, bind_params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, invoice_no, supplier_inv_no, invoice_date, party_id, party_name, type, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration, status, is_cancelled FROM purchase_invoices WHERE invoice_no LIKE ?1 OR party_name LIKE ?1 ORDER BY invoice_date DESC".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, invoice_no, supplier_inv_no, invoice_date, party_id, party_name, type, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration, status, is_cancelled FROM purchase_invoices ORDER BY invoice_date DESC".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = bind_params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(PurchaseInvoiceHeader {
            id: row.get(0)?,
            invoice_no: row.get(1)?,
            supplier_inv_no: row.get(2)?,
            invoice_date: row.get(3)?,
            party_id: row.get(4)?,
            party_name: row.get(5)?,
            invoice_type: row.get(6)?,
            payment_mode: row.get(7)?,
            subtotal: row.get(8)?,
            discount_amount: row.get(9)?,
            gst_amount: row.get(10)?,
            round_off: row.get(11)?,
            net_amount: row.get(12)?,
            narration: row.get(13)?,
            status: row.get(14)?,
            is_cancelled: row.get(15)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_purchase(state: State<'_, DbState>, id: i64) -> Result<PurchaseInvoiceDetail, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let header = conn.query_row(
        "SELECT id, invoice_no, supplier_inv_no, invoice_date, party_id, party_name, type, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration, status, is_cancelled FROM purchase_invoices WHERE id = ?1",
        params![id],
        |row| {
            Ok(PurchaseInvoiceHeader {
                id: row.get(0)?,
                invoice_no: row.get(1)?,
                supplier_inv_no: row.get(2)?,
                invoice_date: row.get(3)?,
                party_id: row.get(4)?,
                party_name: row.get(5)?,
                invoice_type: row.get(6)?,
                payment_mode: row.get(7)?,
                subtotal: row.get(8)?,
                discount_amount: row.get(9)?,
                gst_amount: row.get(10)?,
                round_off: row.get(11)?,
                net_amount: row.get(12)?,
                narration: row.get(13)?,
                status: row.get(14)?,
                is_cancelled: row.get(15)?,
            })
        },
    ).map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare(
        "SELECT id, invoice_id, item_id, item_name, batch_id, batch_no, expiry_date, quantity, free_qty, purchase_rate, mrp, discount1_pct, discount2_pct, discount_amt, taxable_value, gst_rate, cgst_amt, sgst_amt, igst_amt, amount FROM purchase_invoice_items WHERE invoice_id = ?1"
    ).map_err(|e| e.to_string())?;
    let items = stmt.query_map(params![id], |row| {
        Ok(PurchaseInvoiceItem {
            id: row.get(0)?,
            invoice_id: row.get(1)?,
            item_id: row.get(2)?,
            item_name: row.get(3)?,
            batch_id: row.get(4)?,
            batch_no: row.get(5)?,
            expiry_date: row.get(6)?,
            quantity: row.get(7)?,
            free_qty: row.get(8)?,
            purchase_rate: row.get(9)?,
            mrp: row.get(10)?,
            discount1_pct: row.get(11)?,
            discount2_pct: row.get(12)?,
            discount_amt: row.get(13)?,
            taxable_value: row.get(14)?,
            gst_rate: row.get(15)?,
            cgst_amt: row.get(16)?,
            sgst_amt: row.get(17)?,
            igst_amt: row.get(18)?,
            amount: row.get(19)?,
        })
    }).map_err(|e| e.to_string())?
    .collect::<Result<Vec<_>, _>>()
    .map_err(|e| e.to_string())?;

    Ok(PurchaseInvoiceDetail { header, items })
}

#[tauri::command]
pub fn save_purchase_invoice(state: State<'_, DbState>, input: SavePurchaseInput) -> Result<PurchaseInvoiceHeader, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;

    let tx = conn.transaction().map_err(|e| e.to_string())?;

    // a. Generate invoice_no: MAX(invoice_no) → parse number → increment → pad to 6 digits
    let next_no: i64 = tx.query_row(
        "SELECT COALESCE(MAX(CAST(SUBSTR(invoice_no, 5) AS INTEGER)), 0) + 1 FROM purchase_invoices WHERE invoice_no LIKE 'PUR%'",
        [],
        |row| row.get(0),
    ).map_err(|e| e.to_string())?;
    let invoice_no = format!("PUR{}", format!("{:06}", next_no));

    // b. INSERT into purchase_invoices
    tx.execute(
        "INSERT INTO purchase_invoices (invoice_no, supplier_inv_no, invoice_date, party_id, party_name, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
        params![
            invoice_no,
            input.supplier_inv_no,
            input.invoice_date,
            input.party_id,
            input.party_name,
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

    // c. For each item: INSERT into purchase_invoice_items
    for item in &input.items {
        tx.execute(
            "INSERT INTO purchase_invoice_items (invoice_id, item_id, item_name, batch_id, batch_no, expiry_date, quantity, free_qty, purchase_rate, mrp, discount1_pct, discount2_pct, discount_amt, taxable_value, gst_rate, cgst_amt, sgst_amt, igst_amt, amount) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19)",
            params![
                invoice_id,
                item.item_id,
                item.item_name,
                item.batch_id,
                item.batch_no,
                item.expiry_date,
                item.quantity,
                item.free_qty,
                item.purchase_rate,
                item.mrp,
                item.discount1_pct,
                item.discount2_pct,
                item.discount_amt,
                item.taxable_value,
                item.gst_rate,
                item.cgst_amt,
                item.sgst_amt,
                item.igst_amt,
                item.amount,
            ],
        ).map_err(|e| e.to_string())?;

        // d. For each item with batch_id: UPDATE batches SET quantity = quantity + quantity_total
        if let Some(batch_id) = item.batch_id {
            let qty: i64 = item.quantity.parse().unwrap_or(0);
            tx.execute(
                "UPDATE batches SET quantity = CAST(CAST(quantity AS INTEGER) + ?1 AS TEXT) WHERE id = ?2",
                params![qty, batch_id],
            ).map_err(|e| e.to_string())?;
        }

        // e. INSERT into stock_ledger (qty_in)
        tx.execute(
            "INSERT INTO stock_ledger (item_id, batch_id, txn_date, ref_type, ref_id, qty_in, rate, value) VALUES (?1, ?2, ?3, 'purchase', ?4, ?5, ?6, ?7)",
            params![
                item.item_id,
                item.batch_id,
                input.invoice_date,
                invoice_id,
                item.quantity,
                item.purchase_rate,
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
                    "INSERT INTO gst_entries (entry_date, ref_type, ref_id, party_id, hsn_code, taxable_value, gst_rate, cgst_amount, sgst_amount, igst_amount, total_gst, invoice_value) VALUES (?1, 'purchase', ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)",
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
        "SELECT id, invoice_no, supplier_inv_no, invoice_date, party_id, party_name, type, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration, status, is_cancelled FROM purchase_invoices WHERE id = ?1",
        params![invoice_id],
        |row| {
            Ok(PurchaseInvoiceHeader {
                id: row.get(0)?,
                invoice_no: row.get(1)?,
                supplier_inv_no: row.get(2)?,
                invoice_date: row.get(3)?,
                party_id: row.get(4)?,
                party_name: row.get(5)?,
                invoice_type: row.get(6)?,
                payment_mode: row.get(7)?,
                subtotal: row.get(8)?,
                discount_amount: row.get(9)?,
                gst_amount: row.get(10)?,
                round_off: row.get(11)?,
                net_amount: row.get(12)?,
                narration: row.get(13)?,
                status: row.get(14)?,
                is_cancelled: row.get(15)?,
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn cancel_purchase(state: State<'_, DbState>, id: i64) -> Result<PurchaseInvoiceHeader, String> {
    let mut conn = state.conn.lock().map_err(|e| e.to_string())?;

    let tx = conn.transaction().map_err(|e| e.to_string())?;

    // Mark as cancelled
    tx.execute(
        "UPDATE purchase_invoices SET status = 'cancelled', is_cancelled = 1 WHERE id = ?1",
        params![id],
    ).map_err(|e| e.to_string())?;

    // Reverse stock: for each item, INSERT stock_ledger with qty_out (to undo the qty_in)
    let item_rows = {
        let mut stmt = tx.prepare(
            "SELECT item_id, batch_id, quantity, rate, amount, invoice_date FROM purchase_invoice_items JOIN purchase_invoices ON purchase_invoice_items.invoice_id = purchase_invoices.id WHERE invoice_id = ?1"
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
        // Remove stock (qty_out to reverse the qty_in)
        tx.execute(
            "INSERT INTO stock_ledger (item_id, batch_id, txn_date, ref_type, ref_id, qty_out, rate, value) VALUES (?1, ?2, ?3, 'purchase_cancel', ?4, ?5, ?6, ?7)",
            params![item_id, batch_id, txn_date, id, qty_str, rate, amount],
        ).map_err(|e| e.to_string())?;

        // Reduce batch quantity
        if let Some(bid) = batch_id {
            let qty: i64 = qty_str.parse().unwrap_or(0);
            tx.execute(
                "UPDATE batches SET quantity = CAST(CAST(quantity AS INTEGER) - ?1 AS TEXT) WHERE id = ?2",
                params![qty, bid],
            ).map_err(|e| e.to_string())?;
        }
    }

    tx.commit().map_err(|e| e.to_string())?;

    // Return updated header
    conn.query_row(
        "SELECT id, invoice_no, supplier_inv_no, invoice_date, party_id, party_name, type, payment_mode, subtotal, discount_amount, gst_amount, round_off, net_amount, narration, status, is_cancelled FROM purchase_invoices WHERE id = ?1",
        params![id],
        |row| {
            Ok(PurchaseInvoiceHeader {
                id: row.get(0)?,
                invoice_no: row.get(1)?,
                supplier_inv_no: row.get(2)?,
                invoice_date: row.get(3)?,
                party_id: row.get(4)?,
                party_name: row.get(5)?,
                invoice_type: row.get(6)?,
                payment_mode: row.get(7)?,
                subtotal: row.get(8)?,
                discount_amount: row.get(9)?,
                gst_amount: row.get(10)?,
                round_off: row.get(11)?,
                net_amount: row.get(12)?,
                narration: row.get(13)?,
                status: row.get(14)?,
                is_cancelled: row.get(15)?,
            })
        },
    ).map_err(|e| e.to_string())
}
