use crate::db::DbState;
use crate::db::schema::{StockItem, StockBatch, StockLedgerRow, FifoConsumeResult, StockSummary};
use tauri::State;

#[tauri::command]
pub fn current_stock(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<StockItem>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT i.id, i.code, i.name, i.unit,
                    COALESCE(SUM(CAST(sl.qty_in AS REAL) - CAST(sl.qty_out AS REAL)), 0) as balance,
                    i.min_reorder, i.mrp, i.purchase_rate
             FROM items i
             LEFT JOIN stock_ledger sl ON sl.item_id = i.id
             WHERE i.name LIKE ?1 OR i.code LIKE ?1
             GROUP BY i.id
             ORDER BY i.name".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT i.id, i.code, i.name, i.unit,
                    COALESCE(SUM(CAST(sl.qty_in AS REAL) - CAST(sl.qty_out AS REAL)), 0) as balance,
                    i.min_reorder, i.mrp, i.purchase_rate
             FROM items i
             LEFT JOIN stock_ledger sl ON sl.item_id = i.id
             GROUP BY i.id
             ORDER BY i.name".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(StockItem {
            item_id: row.get(0)?,
            code: row.get(1)?,
            name: row.get(2)?,
            unit: row.get(3)?,
            balance: row.get::<_, f64>(4)?.to_string(),
            min_reorder: row.get(5)?,
            mrp: row.get(6)?,
            purchase_rate: row.get(7)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn list_batches(state: State<'_, DbState>, query: Option<String>, item_id: Option<i64>) -> Result<Vec<StockBatch>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let base_sql = "SELECT sb.id, sb.item_id, i.code, i.name, sb.batch_no, sb.mfg_date, sb.expiry_date,
                    sb.quantity, sb.purchase_rate, sb.mrp
             FROM batches sb
             JOIN items i ON i.id = sb.item_id";

    let mut conditions: Vec<String> = Vec::new();
    let mut params: Vec<Box<dyn rusqlite::types::ToSql>> = Vec::new();
    let mut param_idx = 1;

    if let Some(iid) = item_id {
        conditions.push(format!("sb.item_id = ?{}", param_idx));
        params.push(Box::new(iid));
        param_idx += 1;
    }
    if let Some(ref q) = query {
        if !q.trim().is_empty() {
            conditions.push(format!("(i.name LIKE ?{} OR i.code LIKE ?{})", param_idx, param_idx));
            params.push(Box::new(format!("%{}%", q)));
        }
    }

    let where_clause = if conditions.is_empty() {
        String::new()
    } else {
        format!(" WHERE {}", conditions.join(" AND "))
    };
    let sql = format!("{}{} ORDER BY sb.expiry_date", base_sql, where_clause);

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(StockBatch {
            id: row.get(0)?,
            item_id: row.get(1)?,
            item_code: row.get(2)?,
            item_name: row.get(3)?,
            batch_no: row.get(4)?,
            mfg_date: row.get(5)?,
            expiry_date: row.get(6)?,
            quantity: row.get(7)?,
            purchase_rate: row.get(8)?,
            mrp: row.get(9)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn stock_ledger(state: State<'_, DbState>, item_id: i64) -> Result<Vec<StockLedgerRow>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let sql = "
        SELECT sl.txn_date, sl.ref_type, sl.qty_in, sl.qty_out, sl.rate, sl.value, i.name,
               (SELECT COALESCE(SUM(CAST(s.qty_in AS REAL) - CAST(s.qty_out AS REAL)), 0)
                FROM stock_ledger s WHERE s.item_id = sl.item_id AND s.txn_date <= sl.txn_date) as running_balance
        FROM stock_ledger sl
        JOIN items i ON i.id = sl.item_id
        WHERE sl.item_id = ?1
        ORDER BY sl.txn_date
    ";
    let mut stmt = conn.prepare(sql).map_err(|e| e.to_string())?;
    let rows = stmt.query_map(rusqlite::params![item_id], |row| {
        Ok(StockLedgerRow {
            txn_date: row.get(0)?,
            ref_type: row.get(1)?,
            qty_in: row.get(2)?,
            qty_out: row.get(3)?,
            rate: row.get(4)?,
            value: row.get(5)?,
            item_name: row.get(6)?,
            running_balance: row.get::<_, f64>(7)?.to_string(),
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn batch_lookup(
    state: State<'_, DbState>,
    item_id: i64,
    batch_no: String,
) -> Result<StockBatch, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT sb.id, sb.item_id, i.code, i.name, sb.batch_no, sb.mfg_date, sb.expiry_date,
                sb.quantity, sb.purchase_rate, sb.mrp
         FROM batches sb
         JOIN items i ON i.id = sb.item_id
         WHERE sb.item_id = ?1 AND sb.batch_no = ?2",
        rusqlite::params![item_id, batch_no],
        |row| {
            Ok(StockBatch {
                id: row.get(0)?,
                item_id: row.get(1)?,
                item_code: row.get(2)?,
                item_name: row.get(3)?,
                batch_no: row.get(4)?,
                mfg_date: row.get(5)?,
                expiry_date: row.get(6)?,
                quantity: row.get(7)?,
                purchase_rate: row.get(8)?,
                mrp: row.get(9)?,
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn stock_summary(state: State<'_, DbState>) -> Result<StockSummary, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let total_items: i64 = conn
        .query_row("SELECT COUNT(*) FROM items WHERE is_active = 1", [], |row| row.get(0))
        .map_err(|e| e.to_string())?;

    let total_batches: i64 = conn
        .query_row("SELECT COUNT(*) FROM batches WHERE is_active = 1 AND CAST(quantity AS REAL) > 0", [], |row| row.get(0))
        .map_err(|e| e.to_string())?;

    let total_stock_value: f64 = conn
        .query_row(
            "SELECT COALESCE(SUM(CAST(quantity AS REAL) * CAST(mrp AS REAL)), 0) FROM batches WHERE is_active = 1 AND CAST(quantity AS REAL) > 0",
            [],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;

    let items_below_reorder: i64 = conn
        .query_row(
            "SELECT COUNT(*) FROM (
                SELECT i.id,
                       COALESCE(SUM(CAST(sl.qty_in AS REAL) - CAST(sl.qty_out AS REAL)), 0) as balance,
                       CAST(i.min_reorder AS REAL) as reorder
                FROM items i
                LEFT JOIN stock_ledger sl ON sl.item_id = i.id
                WHERE i.is_active = 1 AND i.min_reorder IS NOT NULL
                GROUP BY i.id
                HAVING balance < reorder
            )",
            [],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;

    let items_expired: i64 = conn
        .query_row(
            "SELECT COUNT(DISTINCT item_id) FROM batches WHERE is_active = 1 AND expiry_date < date('now') AND CAST(quantity AS REAL) > 0",
            [],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;

    Ok(StockSummary {
        total_items,
        total_batches,
        total_stock_value,
        items_below_reorder,
        items_expired,
    })
}

#[tauri::command]
pub fn consume_stock_fifo(
    state: State<'_, DbState>,
    item_id: i64,
    quantity: f64,
    ref_type: String,
    ref_id: i64,
    rate: Option<String>,
) -> Result<Vec<FifoConsumeResult>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    conn.execute("BEGIN IMMEDIATE", []).map_err(|e| e.to_string())?;

    let result: Result<Vec<FifoConsumeResult>, String> = {
        let mut stmt = conn
            .prepare(
                "SELECT id, batch_no, quantity, purchase_rate, expiry_date
                 FROM batches
                 WHERE item_id = ?1 AND is_active = 1 AND CAST(quantity AS REAL) > 0
                 ORDER BY expiry_date ASC",
            )
            .map_err(|e| {
                let _ = conn.execute("ROLLBACK", []);
                e.to_string()
            })?;

        let batch_rows: Vec<(i64, Option<String>, String, Option<String>, Option<String>)> = stmt
            .query_map(rusqlite::params![item_id], |row| {
                Ok((
                    row.get(0)?,
                    row.get(1)?,
                    row.get(2)?,
                    row.get(3)?,
                    row.get(4)?,
                ))
            })
            .map_err(|e| {
                let _ = conn.execute("ROLLBACK", []);
                e.to_string()
            })?
            .collect::<Result<Vec<_>, _>>()
            .map_err(|e| {
                let _ = conn.execute("ROLLBACK", []);
                e.to_string()
            })?;

        let mut remaining = quantity;
        let mut results: Vec<FifoConsumeResult> = Vec::new();
        let consume_rate = rate.unwrap_or_else(|| "0".to_string());
        let now = chrono::Utc::now().format("%Y-%m-%d %H:%M:%S").to_string();

        for (batch_id, batch_no, qty_str, _purchase_rate, _expiry) in &batch_rows {
            if remaining <= 0.0 {
                break;
            }
            let available: f64 = qty_str.parse().unwrap_or(0.0);
            let take = remaining.min(available);
            if take <= 0.0 {
                continue;
            }

            let new_qty = available - take;
            conn.execute(
                "UPDATE batches SET quantity = ?1 WHERE id = ?2",
                rusqlite::params![new_qty.to_string(), batch_id],
            )
            .map_err(|e| {
                let _ = conn.execute("ROLLBACK", []);
                e.to_string()
            })?;

            let value = take * consume_rate.parse::<f64>().unwrap_or(0.0);
            conn.execute(
                "INSERT INTO stock_ledger (item_id, batch_id, txn_date, ref_type, ref_id, qty_out, rate, value)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
                rusqlite::params![
                    item_id,
                    batch_id,
                    now,
                    ref_type,
                    ref_id,
                    take.to_string(),
                    consume_rate,
                    value.to_string()
                ],
            )
            .map_err(|e| {
                let _ = conn.execute("ROLLBACK", []);
                e.to_string()
            })?;

            results.push(FifoConsumeResult {
                batch_id: *batch_id,
                batch_no: batch_no.clone(),
                qty_consumed: take,
                rate: consume_rate.clone(),
            });

            remaining -= take;
        }

        if remaining > 0.01 {
            let _ = conn.execute("ROLLBACK", []);
            return Err(format!(
                "Insufficient stock: requested {}, short by {:.2}",
                quantity, remaining
            ));
        }

        Ok(results)
    };

    match result {
        Ok(r) => {
            conn.execute("COMMIT", []).map_err(|e| e.to_string())?;
            Ok(r)
        }
        Err(e) => {
            let _ = conn.execute("ROLLBACK", []);
            Err(e)
        }
    }
}

#[tauri::command]
pub fn adjust_stock(
    state: State<'_, DbState>,
    item_id: i64,
    batch_no: Option<String>,
    expiry_date: Option<String>,
    quantity: String,
    purchase_rate: Option<String>,
    mrp: Option<String>,
    _reason: Option<String>,
) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("BEGIN IMMEDIATE", []).map_err(|e| e.to_string())?;

    let r: Result<bool, String> = (|| -> Result<bool, String> {
        let qty: f64 = quantity.parse().map_err(|_| "Invalid quantity".to_string())?;
        let now = chrono::Utc::now().format("%Y-%m-%d %H:%M:%S").to_string();

        let (batch_id, new_qty_str) =
            if let Some(ref bn) = batch_no {
                match conn.query_row(
                    "SELECT id, quantity FROM batches WHERE item_id = ?1 AND batch_no = ?2 AND is_active = 1",
                    rusqlite::params![item_id, bn],
                    |row| Ok((row.get::<_, i64>(0)?, row.get::<_, String>(1)?)),
                ) {
                    Ok((bid, existing_qty_str)) => {
                        let existing_qty: f64 = existing_qty_str.parse().unwrap_or(0.0);
                        let updated = (existing_qty + qty).to_string();
                        conn.execute(
                            "UPDATE batches SET quantity = ?1 WHERE id = ?2",
                            rusqlite::params![updated, bid],
                        ).map_err(|e| e.to_string())?;
                        (bid, updated)
                    }
                    Err(_) => {
                        if qty > 0.0 {
                            conn.execute(
                                "INSERT INTO batches (item_id, batch_no, expiry_date, quantity, purchase_rate, mrp, is_active)
                                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1)",
                                rusqlite::params![item_id, bn, expiry_date, quantity, purchase_rate, mrp],
                            ).map_err(|e| e.to_string())?;
                            (conn.last_insert_rowid(), quantity.clone())
                        } else {
                            return Err("Batch not found for negative adjustment".to_string());
                        }
                    }
                }
            } else if qty > 0.0 {
                conn.execute(
                    "INSERT INTO batches (item_id, batch_no, expiry_date, quantity, purchase_rate, mrp, is_active)
                     VALUES (?1, ?2, ?3, ?4, ?5, ?6, 1)",
                    rusqlite::params![item_id, None::<String>, expiry_date, quantity, purchase_rate, mrp],
                ).map_err(|e| e.to_string())?;
                (conn.last_insert_rowid(), quantity.clone())
            } else {
                return Err("Batch not found for negative adjustment".to_string());
            };

        let (qty_in, qty_out) = if qty > 0.0 {
            (quantity.clone(), "0".to_string())
        } else {
            ("0".to_string(), (-qty).to_string())
        };

        let rate_val = purchase_rate.as_deref().unwrap_or("0");
        let value = (qty.abs() * rate_val.parse::<f64>().unwrap_or(0.0)).to_string();

        conn.execute(
            "INSERT INTO stock_ledger (item_id, batch_id, txn_date, ref_type, ref_id, qty_in, qty_out, rate, value, balance_after)
             VALUES (?1, ?2, ?3, 'adjustment', 0, ?4, ?5, ?6, ?7, ?8)",
            rusqlite::params![item_id, batch_id, now, qty_in, qty_out, purchase_rate, value, new_qty_str],
        ).map_err(|e| e.to_string())?;

        Ok(true)
    })();

    match r {
        Ok(v) => {
            conn.execute("COMMIT", []).map_err(|e| e.to_string())?;
            Ok(v)
        }
        Err(e) => {
            let _ = conn.execute("ROLLBACK", []);
            Err(e)
        }
    }
}
