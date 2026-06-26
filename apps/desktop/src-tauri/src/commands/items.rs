use crate::db::DbState;
use crate::db::schema::Item;
use tauri::State;

#[tauri::command]
pub fn list_items(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<Item>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, code, name, hsn_code, unit, category, gst_rate, mrp, purchase_rate, batch_required, min_reorder, is_active FROM items WHERE name LIKE ?1 OR code LIKE ?1 ORDER BY name".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, code, name, hsn_code, unit, category, gst_rate, mrp, purchase_rate, batch_required, min_reorder, is_active FROM items ORDER BY name".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(Item {
            id: row.get(0)?,
            code: row.get(1)?,
            name: row.get(2)?,
            hsn_code: row.get(3)?,
            unit: row.get(4)?,
            category: row.get(5)?,
            gst_rate: row.get(6)?,
            mrp: row.get(7)?,
            purchase_rate: row.get(8)?,
            batch_required: row.get::<_, Option<i64>>(9)?.map(|v| v != 0),
            min_reorder: row.get(10)?,
            is_active: row.get::<_, Option<i64>>(11)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_item(state: State<'_, DbState>, id: i64) -> Result<Item, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, code, name, hsn_code, unit, category, gst_rate, mrp, purchase_rate, batch_required, min_reorder, is_active FROM items WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Item {
            id: row.get(0)?,
            code: row.get(1)?,
            name: row.get(2)?,
            hsn_code: row.get(3)?,
            unit: row.get(4)?,
            category: row.get(5)?,
            gst_rate: row.get(6)?,
            mrp: row.get(7)?,
            purchase_rate: row.get(8)?,
            batch_required: row.get::<_, Option<i64>>(9)?.map(|v| v != 0),
            min_reorder: row.get(10)?,
            is_active: row.get::<_, Option<i64>>(11)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_item(
    state: State<'_, DbState>,
    code: Option<String>,
    name: String,
    hsn_code: Option<String>,
    unit: Option<String>,
    category: Option<String>,
    gst_rate: Option<String>,
    mrp: Option<String>,
    purchase_rate: Option<String>,
    batch_required: Option<bool>,
    min_reorder: Option<String>,
) -> Result<Item, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO items (code, name, hsn_code, unit, category, gst_rate, mrp, purchase_rate, batch_required, min_reorder) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
        rusqlite::params![code, name, hsn_code, unit, category, gst_rate, mrp, purchase_rate, batch_required.map(|b| b as i64), min_reorder],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    conn.query_row("SELECT id, code, name, hsn_code, unit, category, gst_rate, mrp, purchase_rate, batch_required, min_reorder, is_active FROM items WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Item {
            id: row.get(0)?,
            code: row.get(1)?,
            name: row.get(2)?,
            hsn_code: row.get(3)?,
            unit: row.get(4)?,
            category: row.get(5)?,
            gst_rate: row.get(6)?,
            mrp: row.get(7)?,
            purchase_rate: row.get(8)?,
            batch_required: row.get::<_, Option<i64>>(9)?.map(|v| v != 0),
            min_reorder: row.get(10)?,
            is_active: row.get::<_, Option<i64>>(11)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_item(
    state: State<'_, DbState>,
    id: i64,
    code: Option<String>,
    name: String,
    hsn_code: Option<String>,
    unit: Option<String>,
    category: Option<String>,
    gst_rate: Option<String>,
    mrp: Option<String>,
    purchase_rate: Option<String>,
    batch_required: Option<bool>,
    min_reorder: Option<String>,
) -> Result<Item, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE items SET code=?1, name=?2, hsn_code=?3, unit=?4, category=?5, gst_rate=?6, mrp=?7, purchase_rate=?8, batch_required=?9, min_reorder=?10, updated_at=datetime('now') WHERE id=?11",
        rusqlite::params![code, name, hsn_code, unit, category, gst_rate, mrp, purchase_rate, batch_required.map(|b| b as i64), min_reorder, id],
    ).map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, code, name, hsn_code, unit, category, gst_rate, mrp, purchase_rate, batch_required, min_reorder, is_active FROM items WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Item {
            id: row.get(0)?,
            code: row.get(1)?,
            name: row.get(2)?,
            hsn_code: row.get(3)?,
            unit: row.get(4)?,
            category: row.get(5)?,
            gst_rate: row.get(6)?,
            mrp: row.get(7)?,
            purchase_rate: row.get(8)?,
            batch_required: row.get::<_, Option<i64>>(9)?.map(|v| v != 0),
            min_reorder: row.get(10)?,
            is_active: row.get::<_, Option<i64>>(11)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_item(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM items WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}
