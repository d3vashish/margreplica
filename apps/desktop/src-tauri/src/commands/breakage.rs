use crate::db::DbState;
use crate::db::schema::{BreakageExpiryEntry, BreakageExpiryInput};
use tauri::State;

#[tauri::command]
pub fn list_breakages(
    state: State<'_, DbState>,
    query: Option<String>,
) -> Result<Vec<BreakageExpiryEntry>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, entry_date, type, item_id, batch_id, batch_no, quantity, rate, amount,
                    reason, ref_invoice_id, ref_type, location
             FROM breakage_expiry
             WHERE type LIKE ?1 OR batch_no LIKE ?1
             ORDER BY entry_date DESC".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, entry_date, type, item_id, batch_id, batch_no, quantity, rate, amount,
                    reason, ref_invoice_id, ref_type, location
             FROM breakage_expiry
             ORDER BY entry_date DESC".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(BreakageExpiryEntry {
            id: row.get(0)?,
            entry_date: row.get(1)?,
            entry_type: row.get(2)?,
            item_id: row.get(3)?,
            batch_id: row.get(4)?,
            batch_no: row.get(5)?,
            quantity: row.get(6)?,
            rate: row.get(7)?,
            amount: row.get(8)?,
            reason: row.get(9)?,
            ref_invoice_id: row.get(10)?,
            ref_type: row.get(11)?,
            location: row.get(12)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_breakage(state: State<'_, DbState>, id: i64) -> Result<BreakageExpiryEntry, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, entry_date, type, item_id, batch_id, batch_no, quantity, rate, amount,
                reason, ref_invoice_id, ref_type, location
         FROM breakage_expiry WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(BreakageExpiryEntry {
                id: row.get(0)?,
                entry_date: row.get(1)?,
                entry_type: row.get(2)?,
                item_id: row.get(3)?,
                batch_id: row.get(4)?,
                batch_no: row.get(5)?,
                quantity: row.get(6)?,
                rate: row.get(7)?,
                amount: row.get(8)?,
                reason: row.get(9)?,
                ref_invoice_id: row.get(10)?,
                ref_type: row.get(11)?,
                location: row.get(12)?,
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_breakage(
    state: State<'_, DbState>,
    input: BreakageExpiryInput,
) -> Result<BreakageExpiryEntry, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    conn.execute("BEGIN IMMEDIATE", []).map_err(|e| e.to_string())?;

    let result: Result<BreakageExpiryEntry, String> = (|| {
        let qty: f64 = input.quantity.parse().map_err(|e: std::num::ParseFloatError| format!("Invalid quantity: {}", e))?;
        let abs_qty = qty.abs();
        let rate = input.rate.clone().unwrap_or_else(|| "0".to_string());
        let rate_val: f64 = rate.parse().unwrap_or(0.0);
        let amount = abs_qty * rate_val;

        conn.execute(
            "INSERT INTO breakage_expiry (entry_date, type, item_id, batch_id, batch_no, quantity, rate, amount, reason, ref_invoice_id, ref_type, location, created_at, updated_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, datetime('now'), datetime('now'))",
            rusqlite::params![
                input.entry_date,
                input.entry_type,
                input.item_id,
                input.batch_id,
                input.batch_no,
                abs_qty.to_string(),
                rate,
                amount.to_string(),
                input.reason,
                input.ref_invoice_id,
                input.ref_type,
                input.location,
            ],
        ).map_err(|e| e.to_string())?;

        let new_id = conn.last_insert_rowid();

        if let Some(batch_id) = input.batch_id {
            conn.execute(
                "UPDATE batches SET quantity = CAST(quantity AS REAL) - ?1 WHERE id = ?2",
                rusqlite::params![abs_qty.to_string(), batch_id],
            ).map_err(|e| e.to_string())?;
        }

        conn.execute(
            "INSERT INTO stock_ledger (item_id, batch_id, txn_date, ref_type, ref_id, qty_in, qty_out, rate, value)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
            rusqlite::params![
                input.item_id,
                input.batch_id,
                input.entry_date,
                input.entry_type,
                new_id,
                "0",
                abs_qty.to_string(),
                rate,
                amount.to_string(),
            ],
        ).map_err(|e| e.to_string())?;

        conn.query_row(
            "SELECT id, entry_date, type, item_id, batch_id, batch_no, quantity, rate, amount,
                    reason, ref_invoice_id, ref_type, location
             FROM breakage_expiry WHERE id = ?1",
            rusqlite::params![new_id],
            |row| {
                Ok(BreakageExpiryEntry {
                    id: row.get(0)?,
                    entry_date: row.get(1)?,
                    entry_type: row.get(2)?,
                    item_id: row.get(3)?,
                    batch_id: row.get(4)?,
                    batch_no: row.get(5)?,
                    quantity: row.get(6)?,
                    rate: row.get(7)?,
                    amount: row.get(8)?,
                    reason: row.get(9)?,
                    ref_invoice_id: row.get(10)?,
                    ref_type: row.get(11)?,
                    location: row.get(12)?,
                })
            },
        ).map_err(|e| e.to_string())
    })();

    match result {
        Ok(entry) => {
            conn.execute("COMMIT", []).map_err(|e| e.to_string())?;
            Ok(entry)
        }
        Err(e) => {
            let _ = conn.execute("ROLLBACK", []);
            Err(e)
        }
    }
}

#[tauri::command]
pub fn delete_breakage(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM breakage_expiry WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}
