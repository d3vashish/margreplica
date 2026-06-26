use crate::db::DbState;
use crate::db::schema::HsnCode;
use tauri::State;

#[tauri::command]
pub fn list_hsn(state: State<'_, DbState>) -> Result<Vec<HsnCode>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM hsn_codes ORDER BY code").map_err(|e| e.to_string())?;
    let rows = stmt.query_map([], |row| {
        Ok(HsnCode {
            id: row.get(0)?,
            code: row.get(1)?,
            description: row.get(2)?,
            gst_rate: row.get(3)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_hsn(
    state: State<'_, DbState>,
    code: String,
    description: Option<String>,
    gst_rate: Option<String>,
) -> Result<HsnCode, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO hsn_codes (code, description, gst_rate) VALUES (?1, ?2, ?3)",
        rusqlite::params![code, description, gst_rate],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    Ok(HsnCode { id, code, description, gst_rate })
}
