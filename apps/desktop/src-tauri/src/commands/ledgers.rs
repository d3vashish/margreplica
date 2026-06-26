use crate::db::DbState;
use crate::db::schema::Ledger;
use tauri::State;

#[tauri::command]
pub fn list_ledgers(state: State<'_, DbState>) -> Result<Vec<Ledger>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM ledgers ORDER BY name").map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(Ledger {
            id: row.get(0)?,
            name: row.get(1)?,
            code: row.get(2)?,
            group_name: row.get(3)?,
            ledger_type: row.get(4)?,
            opening_balance: row.get(5)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn search_ledgers(state: State<'_, DbState>, query: String) -> Result<Vec<Ledger>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM ledgers WHERE name LIKE ?1 ORDER BY name").map_err(|e| e.to_string())?;
    let pattern = format!("%{}%", query);
    let rows = stmt.query_map(rusqlite::params![pattern], |row| {
        Ok(Ledger {
            id: row.get(0)?,
            name: row.get(1)?,
            code: row.get(2)?,
            group_name: row.get(3)?,
            ledger_type: row.get(4)?,
            opening_balance: row.get(5)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}
