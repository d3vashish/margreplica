use crate::db::DbState;
use crate::db::schema::Doctor;
use tauri::State;

#[tauri::command]
pub fn list_doctors(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<Doctor>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, name, qualification, speciality, reg_no, phone, address FROM doctors WHERE name LIKE ?1 ORDER BY name".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, name, qualification, speciality, reg_no, phone, address FROM doctors ORDER BY name".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(Doctor {
            id: row.get(0)?,
            name: row.get(1)?,
            qualification: row.get(2)?,
            speciality: row.get(3)?,
            reg_no: row.get(4)?,
            phone: row.get(5)?,
            address: row.get(6)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_doctor(state: State<'_, DbState>, id: i64) -> Result<Doctor, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, name, qualification, speciality, reg_no, phone, address FROM doctors WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Doctor {
            id: row.get(0)?,
            name: row.get(1)?,
            qualification: row.get(2)?,
            speciality: row.get(3)?,
            reg_no: row.get(4)?,
            phone: row.get(5)?,
            address: row.get(6)?,
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_doctor(
    state: State<'_, DbState>,
    name: String,
    qualification: Option<String>,
    speciality: Option<String>,
    reg_no: Option<String>,
    phone: Option<String>,
    address: Option<String>,
) -> Result<Doctor, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO doctors (name, qualification, speciality, reg_no, phone, address) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        rusqlite::params![name, qualification, speciality, reg_no, phone, address],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    conn.query_row("SELECT id, name, qualification, speciality, reg_no, phone, address FROM doctors WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Doctor {
            id: row.get(0)?,
            name: row.get(1)?,
            qualification: row.get(2)?,
            speciality: row.get(3)?,
            reg_no: row.get(4)?,
            phone: row.get(5)?,
            address: row.get(6)?,
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_doctor(
    state: State<'_, DbState>,
    id: i64,
    name: String,
    qualification: Option<String>,
    speciality: Option<String>,
    reg_no: Option<String>,
    phone: Option<String>,
    address: Option<String>,
) -> Result<Doctor, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE doctors SET name=?1, qualification=?2, speciality=?3, reg_no=?4, phone=?5, address=?6 WHERE id=?7",
        rusqlite::params![name, qualification, speciality, reg_no, phone, address, id],
    ).map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, name, qualification, speciality, reg_no, phone, address FROM doctors WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Doctor {
            id: row.get(0)?,
            name: row.get(1)?,
            qualification: row.get(2)?,
            speciality: row.get(3)?,
            reg_no: row.get(4)?,
            phone: row.get(5)?,
            address: row.get(6)?,
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_doctor(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM doctors WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}
