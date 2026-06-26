use crate::db::DbState;
use crate::db::schema::Salesman;
use tauri::State;

#[tauri::command]
pub fn list_salesmen(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<Salesman>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, salesman_code, salesman_name, address, phone, email, commission, assigned_routes, joining_date, is_active FROM salesmen WHERE salesman_name LIKE ?1 ORDER BY salesman_name".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, salesman_code, salesman_name, address, phone, email, commission, assigned_routes, joining_date, is_active FROM salesmen ORDER BY salesman_name".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(Salesman {
            id: row.get(0)?,
            salesman_code: row.get(1)?,
            salesman_name: row.get(2)?,
            address: row.get(3)?,
            phone: row.get(4)?,
            email: row.get(5)?,
            commission: row.get(6)?,
            assigned_routes: row.get(7)?,
            joining_date: row.get(8)?,
            is_active: row.get::<_, Option<i64>>(9)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_salesman(state: State<'_, DbState>, id: i64) -> Result<Salesman, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, salesman_code, salesman_name, address, phone, email, commission, assigned_routes, joining_date, is_active FROM salesmen WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Salesman {
            id: row.get(0)?,
            salesman_code: row.get(1)?,
            salesman_name: row.get(2)?,
            address: row.get(3)?,
            phone: row.get(4)?,
            email: row.get(5)?,
            commission: row.get(6)?,
            assigned_routes: row.get(7)?,
            joining_date: row.get(8)?,
            is_active: row.get::<_, Option<i64>>(9)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_salesman(
    state: State<'_, DbState>,
    salesman_code: Option<String>,
    salesman_name: String,
    address: Option<String>,
    phone: Option<String>,
    email: Option<String>,
    commission: Option<String>,
    assigned_routes: Option<String>,
    joining_date: Option<String>,
    is_active: Option<bool>,
) -> Result<Salesman, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO salesmen (salesman_code, salesman_name, address, phone, email, commission, assigned_routes, joining_date, is_active) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
        rusqlite::params![salesman_code, salesman_name, address, phone, email, commission, assigned_routes, joining_date, is_active.map(|b| b as i64)],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    conn.query_row("SELECT id, salesman_code, salesman_name, address, phone, email, commission, assigned_routes, joining_date, is_active FROM salesmen WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Salesman {
            id: row.get(0)?,
            salesman_code: row.get(1)?,
            salesman_name: row.get(2)?,
            address: row.get(3)?,
            phone: row.get(4)?,
            email: row.get(5)?,
            commission: row.get(6)?,
            assigned_routes: row.get(7)?,
            joining_date: row.get(8)?,
            is_active: row.get::<_, Option<i64>>(9)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_salesman(
    state: State<'_, DbState>,
    id: i64,
    salesman_code: Option<String>,
    salesman_name: String,
    address: Option<String>,
    phone: Option<String>,
    email: Option<String>,
    commission: Option<String>,
    assigned_routes: Option<String>,
    joining_date: Option<String>,
    is_active: Option<bool>,
) -> Result<Salesman, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE salesmen SET salesman_code=?1, salesman_name=?2, address=?3, phone=?4, email=?5, commission=?6, assigned_routes=?7, joining_date=?8, is_active=?9 WHERE id=?10",
        rusqlite::params![salesman_code, salesman_name, address, phone, email, commission, assigned_routes, joining_date, is_active.map(|b| b as i64), id],
    ).map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, salesman_code, salesman_name, address, phone, email, commission, assigned_routes, joining_date, is_active FROM salesmen WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Salesman {
            id: row.get(0)?,
            salesman_code: row.get(1)?,
            salesman_name: row.get(2)?,
            address: row.get(3)?,
            phone: row.get(4)?,
            email: row.get(5)?,
            commission: row.get(6)?,
            assigned_routes: row.get(7)?,
            joining_date: row.get(8)?,
            is_active: row.get::<_, Option<i64>>(9)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_salesman(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM salesmen WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}
