use crate::db::DbState;
use rusqlite::params;

#[derive(Debug, serde::Deserialize)]
pub struct StockAdjustmentInput {
    pub item_id: i64,
    pub batch_no: String,
    pub qty_change: i64,
    pub reason: String,
    pub notes: Option<String>,
    pub user_id: i64,
    pub adjusted_date: String,
}

#[derive(Debug, serde::Serialize)]
pub struct StockAdjustmentRecord {
    pub id: i64,
    pub item_id: i64,
    pub item_name: String,
    pub batch_no: String,
    pub qty_change: i64,
    pub qty_before: i64,
    pub qty_after: i64,
    pub reason: String,
    pub notes: String,
    pub user_id: i64,
    pub adjusted_date: String,
    pub created_at: String,
}

#[tauri::command]
pub fn create_stock_adjustment(input: StockAdjustmentInput, state: tauri::State<DbState>) -> Result<i64, String> {
    let mut conn = state.conn.lock().unwrap();
    
    let item_name: String = conn.query_row(
        "SELECT name FROM items WHERE id = ?1",
        params![input.item_id],
        |row| row.get(0),
    ).map_err(|_| "Item not found".to_string())?;

    let qty_before: i64 = conn.query_row(
        "SELECT quantity FROM batches WHERE item_id = ?1 AND batch_no = ?2",
        params![input.item_id, input.batch_no],
        |row| row.get(0),
    ).map_err(|_| "Batch not found for this item".to_string())?;

    let qty_after = qty_before + input.qty_change;
    if qty_after < 0 {
        return Err(format!("Stock cannot go negative. Current: {}, Adjustment: {}", qty_before, input.qty_change));
    }

    let tx = conn.transaction().map_err(|e| e.to_string())?;

    tx.execute(
        "UPDATE batches SET quantity = ?1 WHERE item_id = ?2 AND batch_no = ?3",
        params![qty_after, input.item_id, input.batch_no],
    ).map_err(|e| e.to_string())?;

    tx.execute(
        "INSERT INTO stock_adjustments (item_id, batch_no, qty_change, qty_before, qty_after, reason, notes, user_id, adjusted_date)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
        params![
            input.item_id,
            input.batch_no,
            input.qty_change,
            qty_before,
            qty_after,
            input.reason,
            input.notes.unwrap_or_default(),
            input.user_id,
            input.adjusted_date
        ],
    ).map_err(|e| e.to_string())?;

    let new_id = tx.last_insert_rowid();

    tx.commit().map_err(|e| e.to_string())?;

    Ok(new_id)
}

#[tauri::command]
pub fn list_stock_adjustments(
    item_id: Option<i64>,
    from_date: Option<String>,
    to_date: Option<String>,
    state: tauri::State<DbState>
) -> Result<Vec<StockAdjustmentRecord>, String> {
    let conn = state.conn.lock().unwrap();

    let mut query = String::from("
        SELECT 
            s.id, s.item_id, i.name as item_name, s.batch_no, 
            s.qty_change, s.qty_before, s.qty_after, 
            s.reason, s.notes, s.user_id, s.adjusted_date, s.created_at
        FROM stock_adjustments s
        JOIN items i ON s.item_id = i.id
        WHERE 1=1
    ");

    let mut params: Vec<&dyn rusqlite::ToSql> = Vec::new();

    let id_ref = item_id.as_ref();
    if let Some(id) = id_ref {
        query.push_str(" AND s.item_id = ?");
        params.push(id);
    }
    
    let fd_ref = from_date.as_ref();
    if let Some(fd) = fd_ref {
        query.push_str(" AND s.adjusted_date >= ?");
        params.push(fd);
    }
    
    let td_ref = to_date.as_ref();
    if let Some(td) = td_ref {
        query.push_str(" AND s.adjusted_date <= ?");
        params.push(td);
    }

    query.push_str(" ORDER BY s.created_at DESC LIMIT 200");

    let mut stmt = conn.prepare(&query).map_err(|e| e.to_string())?;

    let rows = stmt.query_map(rusqlite::params_from_iter(params), |row| {
        Ok(StockAdjustmentRecord {
            id: row.get(0)?,
            item_id: row.get(1)?,
            item_name: row.get(2)?,
            batch_no: row.get(3)?,
            qty_change: row.get(4)?,
            qty_before: row.get(5)?,
            qty_after: row.get(6)?,
            reason: row.get(7)?,
            notes: row.get(8)?,
            user_id: row.get(9)?,
            adjusted_date: row.get(10)?,
            created_at: row.get(11)?,
        })
    }).map_err(|e| e.to_string())?;

    let mut results = Vec::new();
    for r in rows {
        results.push(r.map_err(|e| e.to_string())?);
    }
    Ok(results)
}
