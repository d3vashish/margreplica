use crate::db::DbState;
use rusqlite::params;

#[derive(Debug, serde::Serialize, serde::Deserialize)]
pub struct Manufacturer {
    pub id: i64,
    pub name: String,
    pub short_code: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, serde::Deserialize)]
pub struct SaveManufacturerInput {
    pub id: Option<i64>,
    pub name: String,
    pub short_code: String,
}

#[tauri::command]
pub fn list_manufacturers(state: tauri::State<DbState>) -> Result<Vec<Manufacturer>, String> {
    let conn = state.conn.lock().unwrap();
    let mut stmt = conn.prepare("SELECT id, name, short_code, created_at, updated_at FROM manufacturers ORDER BY name ASC").map_err(|e| e.to_string())?;
    
    let rows = stmt.query_map([], |row| {
        Ok(Manufacturer {
            id: row.get(0)?,
            name: row.get(1)?,
            short_code: row.get(2)?,
            created_at: row.get(3)?,
            updated_at: row.get(4)?,
        })
    }).map_err(|e| e.to_string())?;

    let mut result = Vec::new();
    for row_result in rows {
        result.push(row_result.map_err(|e| e.to_string())?);
    }
    
    Ok(result)
}

#[tauri::command]
pub fn save_manufacturer(input: SaveManufacturerInput, state: tauri::State<DbState>) -> Result<i64, String> {
    let conn = state.conn.lock().unwrap();
    
    let short_code = input.short_code.to_uppercase();
    if short_code.len() < 2 || short_code.len() > 4 {
        return Err("short_code must be 2-4 characters".to_string());
    }
    if !short_code.chars().all(char::is_alphanumeric) {
        return Err("short_code must be alphanumeric".to_string());
    }
    
    match input.id {
        Some(id) => {
            conn.execute(
                "UPDATE manufacturers SET name = ?1, short_code = ?2 WHERE id = ?3",
                params![input.name, short_code, id],
            ).map_err(|e| e.to_string())?;
            Ok(id)
        }
        None => {
            conn.execute(
                "INSERT INTO manufacturers (name, short_code) VALUES (?1, ?2)",
                params![input.name, short_code],
            ).map_err(|e| e.to_string())?;
            Ok(conn.last_insert_rowid())
        }
    }
}

#[tauri::command]
pub fn delete_manufacturer(id: i64, state: tauri::State<DbState>) -> Result<(), String> {
    let conn = state.conn.lock().unwrap();
    
    let count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM items WHERE mfg_id = ?1",
        params![id],
        |row| row.get(0),
    ).map_err(|e| e.to_string())?;
    
    if count > 0 {
        return Err(format!("Cannot delete: {} items use this manufacturer", count));
    }
    
    conn.execute("DELETE FROM manufacturers WHERE id = ?1", params![id]).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn search_manufacturers(query: String, state: tauri::State<DbState>) -> Result<Vec<Manufacturer>, String> {
    let conn = state.conn.lock().unwrap();
    let search_pattern = format!("%{}%", query.to_uppercase());
    
    let mut stmt = conn.prepare("
        SELECT id, name, short_code, created_at, updated_at 
        FROM manufacturers 
        WHERE UPPER(name) LIKE ?1 OR UPPER(short_code) LIKE ?1
        ORDER BY name ASC 
        LIMIT 20
    ").map_err(|e| e.to_string())?;
    
    let rows = stmt.query_map(params![search_pattern], |row| {
        Ok(Manufacturer {
            id: row.get(0)?,
            name: row.get(1)?,
            short_code: row.get(2)?,
            created_at: row.get(3)?,
            updated_at: row.get(4)?,
        })
    }).map_err(|e| e.to_string())?;

    let mut result = Vec::new();
    for row_result in rows {
        result.push(row_result.map_err(|e| e.to_string())?);
    }
    
    Ok(result)
}
