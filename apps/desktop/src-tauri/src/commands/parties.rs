use crate::db::DbState;
use crate::db::schema::Party;
use tauri::State;

#[tauri::command]
pub fn list_parties(
    state: State<'_, DbState>,
    party_type: Option<String>,
    query: Option<String>,
) -> Result<Vec<Party>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut sql = String::from("SELECT id, type, name, code, gstin, address, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days, is_active FROM parties WHERE 1=1");
    let mut params: Vec<Box<dyn rusqlite::types::ToSql>> = vec![];

    if let Some(ref t) = party_type {
        sql.push_str(" AND type = ?1");
        params.push(Box::new(t.clone()));
    }
    if let Some(ref q) = query {
        let idx = params.len() + 1;
        sql.push_str(&format!(" AND (name LIKE ?{} OR code LIKE ?{})", idx, idx));
        params.push(Box::new(format!("%{}%", q)));
    }
    sql.push_str(" ORDER BY name");

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(Party {
            id: row.get(0)?,
            party_type: row.get(1)?,
            name: row.get(2)?,
            code: row.get(3)?,
            gstin: row.get(4)?,
            address: row.get(5)?,
            phone: row.get(6)?,
            mobile: row.get(7)?,
            email: row.get(8)?,
            ledger_group: row.get(9)?,
            opening_balance: row.get(10)?,
            credit_limit: row.get(11)?,
            credit_days: row.get(12)?,
            is_active: row.get::<_, Option<i64>>(13)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_party(state: State<'_, DbState>, id: i64) -> Result<Party, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, type, name, code, gstin, address, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days, is_active FROM parties WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Party {
            id: row.get(0)?,
            party_type: row.get(1)?,
            name: row.get(2)?,
            code: row.get(3)?,
            gstin: row.get(4)?,
            address: row.get(5)?,
            phone: row.get(6)?,
            mobile: row.get(7)?,
            email: row.get(8)?,
            ledger_group: row.get(9)?,
            opening_balance: row.get(10)?,
            credit_limit: row.get(11)?,
            credit_days: row.get(12)?,
            is_active: row.get::<_, Option<i64>>(13)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_party(
    state: State<'_, DbState>,
    party_type: String,
    name: String,
    code: Option<String>,
    gstin: Option<String>,
    address: Option<String>,
    phone: Option<String>,
    mobile: Option<String>,
    email: Option<String>,
    ledger_group: Option<String>,
    opening_balance: Option<String>,
    credit_limit: Option<String>,
    credit_days: Option<i64>,
) -> Result<Party, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO parties (type, name, code, gstin, address, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
        rusqlite::params![party_type, name, code, gstin, address, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    conn.query_row("SELECT id, type, name, code, gstin, address, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days, is_active FROM parties WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Party {
            id: row.get(0)?,
            party_type: row.get(1)?,
            name: row.get(2)?,
            code: row.get(3)?,
            gstin: row.get(4)?,
            address: row.get(5)?,
            phone: row.get(6)?,
            mobile: row.get(7)?,
            email: row.get(8)?,
            ledger_group: row.get(9)?,
            opening_balance: row.get(10)?,
            credit_limit: row.get(11)?,
            credit_days: row.get(12)?,
            is_active: row.get::<_, Option<i64>>(13)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_party(
    state: State<'_, DbState>,
    id: i64,
    party_type: String,
    name: String,
    code: Option<String>,
    gstin: Option<String>,
    address: Option<String>,
    phone: Option<String>,
    mobile: Option<String>,
    email: Option<String>,
    ledger_group: Option<String>,
    opening_balance: Option<String>,
    credit_limit: Option<String>,
    credit_days: Option<i64>,
) -> Result<Party, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE parties SET type=?1, name=?2, code=?3, gstin=?4, address=?5, phone=?6, mobile=?7, email=?8, ledger_group=?9, opening_balance=?10, credit_limit=?11, credit_days=?12, updated_at=datetime('now') WHERE id=?13",
        rusqlite::params![party_type, name, code, gstin, address, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days, id],
    ).map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, type, name, code, gstin, address, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days, is_active FROM parties WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(Party {
            id: row.get(0)?,
            party_type: row.get(1)?,
            name: row.get(2)?,
            code: row.get(3)?,
            gstin: row.get(4)?,
            address: row.get(5)?,
            phone: row.get(6)?,
            mobile: row.get(7)?,
            email: row.get(8)?,
            ledger_group: row.get(9)?,
            opening_balance: row.get(10)?,
            credit_limit: row.get(11)?,
            credit_days: row.get(12)?,
            is_active: row.get::<_, Option<i64>>(13)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_party(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM parties WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}
