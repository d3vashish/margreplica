use crate::db::DbState;
use crate::db::schema::Unit;
use tauri::State;

#[tauri::command]
pub fn list_units(state: State<'_, DbState>) -> Result<Vec<Unit>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM units ORDER BY name").map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(Unit {
            id: row.get(0)?,
            name: row.get(1)?,
            abbreviation: row.get(2)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_unit(
    state: State<'_, DbState>,
    name: String,
    abbreviation: Option<String>,
) -> Result<Unit, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO units (name, abbreviation) VALUES (?1, ?2)",
        rusqlite::params![name, abbreviation],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    Ok(Unit { id, name, abbreviation })
}
