use crate::db::DbState;
use crate::db::schema::Route;
use tauri::State;

#[tauri::command]
pub fn list_routes(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<Route>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, route_code, route_name, area_name, salesman_name, default_discount, is_active FROM routes WHERE route_name LIKE ?1 ORDER BY route_name".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, route_code, route_name, area_name, salesman_name, default_discount, is_active FROM routes ORDER BY route_name".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(Route {
            id: row.get(0)?,
            route_code: row.get(1)?,
            route_name: row.get(2)?,
            area_name: row.get(3)?,
            salesman_name: row.get(4)?,
            default_discount: row.get(5)?,
            is_active: row.get::<_, Option<i64>>(6)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_route(state: State<'_, DbState>, id: i64) -> Result<Route, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, route_code, route_name, area_name, salesman_name, default_discount, is_active FROM routes WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Route {
            id: row.get(0)?,
            route_code: row.get(1)?,
            route_name: row.get(2)?,
            area_name: row.get(3)?,
            salesman_name: row.get(4)?,
            default_discount: row.get(5)?,
            is_active: row.get::<_, Option<i64>>(6)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_route(
    state: State<'_, DbState>,
    route_code: Option<String>,
    route_name: String,
    area_name: Option<String>,
    salesman_name: Option<String>,
    default_discount: Option<String>,
    is_active: Option<bool>,
) -> Result<Route, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO routes (route_code, route_name, area_name, salesman_name, default_discount, is_active) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        rusqlite::params![route_code, route_name, area_name, salesman_name, default_discount, is_active.map(|b| b as i64)],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    conn.query_row("SELECT id, route_code, route_name, area_name, salesman_name, default_discount, is_active FROM routes WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Route {
            id: row.get(0)?,
            route_code: row.get(1)?,
            route_name: row.get(2)?,
            area_name: row.get(3)?,
            salesman_name: row.get(4)?,
            default_discount: row.get(5)?,
            is_active: row.get::<_, Option<i64>>(6)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_route(
    state: State<'_, DbState>,
    id: i64,
    route_code: Option<String>,
    route_name: String,
    area_name: Option<String>,
    salesman_name: Option<String>,
    default_discount: Option<String>,
    is_active: Option<bool>,
) -> Result<Route, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE routes SET route_code=?1, route_name=?2, area_name=?3, salesman_name=?4, default_discount=?5, is_active=?6 WHERE id=?7",
        rusqlite::params![route_code, route_name, area_name, salesman_name, default_discount, is_active.map(|b| b as i64), id],
    ).map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, route_code, route_name, area_name, salesman_name, default_discount, is_active FROM routes WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Route {
            id: row.get(0)?,
            route_code: row.get(1)?,
            route_name: row.get(2)?,
            area_name: row.get(3)?,
            salesman_name: row.get(4)?,
            default_discount: row.get(5)?,
            is_active: row.get::<_, Option<i64>>(6)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_route(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM routes WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}
