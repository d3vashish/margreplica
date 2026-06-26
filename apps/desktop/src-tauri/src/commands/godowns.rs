use crate::db::DbState;
use crate::db::schema::Godown;
use tauri::State;

#[tauri::command]
pub fn list_godowns(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<Godown>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, godown_code, godown_name, address, contact_person, phone, type, is_active FROM godowns WHERE godown_name LIKE ?1 ORDER BY godown_name".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, godown_code, godown_name, address, contact_person, phone, type, is_active FROM godowns ORDER BY godown_name".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(Godown {
            id: row.get(0)?,
            godown_code: row.get(1)?,
            godown_name: row.get(2)?,
            address: row.get(3)?,
            contact_person: row.get(4)?,
            phone: row.get(5)?,
            godown_type: row.get(6)?,
            is_active: row.get::<_, Option<i64>>(7)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_godown(state: State<'_, DbState>, id: i64) -> Result<Godown, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, godown_code, godown_name, address, contact_person, phone, type, is_active FROM godowns WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Godown {
            id: row.get(0)?,
            godown_code: row.get(1)?,
            godown_name: row.get(2)?,
            address: row.get(3)?,
            contact_person: row.get(4)?,
            phone: row.get(5)?,
            godown_type: row.get(6)?,
            is_active: row.get::<_, Option<i64>>(7)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_godown(
    state: State<'_, DbState>,
    godown_code: Option<String>,
    godown_name: String,
    address: Option<String>,
    contact_person: Option<String>,
    phone: Option<String>,
    godown_type: Option<String>,
    is_active: Option<bool>,
) -> Result<Godown, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO godowns (godown_code, godown_name, address, contact_person, phone, type, is_active) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        rusqlite::params![godown_code, godown_name, address, contact_person, phone, godown_type, is_active.map(|b| b as i64)],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    conn.query_row("SELECT id, godown_code, godown_name, address, contact_person, phone, type, is_active FROM godowns WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Godown {
            id: row.get(0)?,
            godown_code: row.get(1)?,
            godown_name: row.get(2)?,
            address: row.get(3)?,
            contact_person: row.get(4)?,
            phone: row.get(5)?,
            godown_type: row.get(6)?,
            is_active: row.get::<_, Option<i64>>(7)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_godown(
    state: State<'_, DbState>,
    id: i64,
    godown_code: Option<String>,
    godown_name: String,
    address: Option<String>,
    contact_person: Option<String>,
    phone: Option<String>,
    godown_type: Option<String>,
    is_active: Option<bool>,
) -> Result<Godown, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE godowns SET godown_code=?1, godown_name=?2, address=?3, contact_person=?4, phone=?5, type=?6, is_active=?7 WHERE id=?8",
        rusqlite::params![godown_code, godown_name, address, contact_person, phone, godown_type, is_active.map(|b| b as i64), id],
    ).map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, godown_code, godown_name, address, contact_person, phone, type, is_active FROM godowns WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Godown {
            id: row.get(0)?,
            godown_code: row.get(1)?,
            godown_name: row.get(2)?,
            address: row.get(3)?,
            contact_person: row.get(4)?,
            phone: row.get(5)?,
            godown_type: row.get(6)?,
            is_active: row.get::<_, Option<i64>>(7)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_godown(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM godowns WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}
