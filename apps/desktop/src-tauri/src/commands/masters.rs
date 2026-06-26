use crate::db::DbState;
use crate::db::schema::*;
use tauri::State;

// ── Items ───────────────────────────────────────

#[tauri::command]
pub fn list_items(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<Item>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, code, name, hsn_code, unit, pack_size, category, manufacturer, salt_group, gst_rate, mrp, purchase_rate, sale_rate, schedule, batch_required, expiry_required, min_reorder, is_active FROM items WHERE name LIKE ?1 OR code LIKE ?1 ORDER BY name".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, code, name, hsn_code, unit, pack_size, category, manufacturer, salt_group, gst_rate, mrp, purchase_rate, sale_rate, schedule, batch_required, expiry_required, min_reorder, is_active FROM items ORDER BY name".to_string(),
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
            pack_size: row.get(5)?,
            category: row.get(6)?,
            manufacturer: row.get(7)?,
            salt_group: row.get(8)?,
            gst_rate: row.get(9)?,
            mrp: row.get(10)?,
            purchase_rate: row.get(11)?,
            sale_rate: row.get(12)?,
            schedule: row.get(13)?,
            batch_required: row.get::<_, Option<i64>>(14)?.map(|v| v != 0),
            expiry_required: row.get::<_, Option<i64>>(15)?.map(|v| v != 0),
            min_reorder: row.get(16)?,
            is_active: row.get::<_, Option<i64>>(17)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_item(state: State<'_, DbState>, id: i64) -> Result<Item, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, code, name, hsn_code, unit, pack_size, category, manufacturer, salt_group, gst_rate, mrp, purchase_rate, sale_rate, schedule, batch_required, expiry_required, min_reorder, is_active FROM items WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Item {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                hsn_code: row.get(3)?,
                unit: row.get(4)?,
                pack_size: row.get(5)?,
                category: row.get(6)?,
                manufacturer: row.get(7)?,
                salt_group: row.get(8)?,
                gst_rate: row.get(9)?,
                mrp: row.get(10)?,
                purchase_rate: row.get(11)?,
                sale_rate: row.get(12)?,
                schedule: row.get(13)?,
                batch_required: row.get::<_, Option<i64>>(14)?.map(|v| v != 0),
                expiry_required: row.get::<_, Option<i64>>(15)?.map(|v| v != 0),
                min_reorder: row.get(16)?,
                is_active: row.get::<_, Option<i64>>(17)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_item(
    state: State<'_, DbState>,
    code: Option<String>,
    name: String,
    hsn_code: Option<String>,
    unit: Option<String>,
    pack_size: Option<String>,
    category: Option<String>,
    manufacturer: Option<String>,
    salt_group: Option<String>,
    gst_rate: Option<String>,
    mrp: Option<String>,
    purchase_rate: Option<String>,
    sale_rate: Option<String>,
    schedule: Option<String>,
    batch_required: Option<bool>,
    expiry_required: Option<bool>,
    min_reorder: Option<String>,
) -> Result<Item, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO items (code, name, hsn_code, unit, pack_size, category, manufacturer, salt_group, gst_rate, mrp, purchase_rate, sale_rate, schedule, batch_required, expiry_required, min_reorder) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16)",
        rusqlite::params![code, name, hsn_code, unit, pack_size, category, manufacturer, salt_group, gst_rate, mrp, purchase_rate, sale_rate, schedule, batch_required.map(|b| b as i64), expiry_required.map(|b| b as i64), min_reorder],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    conn.query_row(
        "SELECT id, code, name, hsn_code, unit, pack_size, category, manufacturer, salt_group, gst_rate, mrp, purchase_rate, sale_rate, schedule, batch_required, expiry_required, min_reorder, is_active FROM items WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Item {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                hsn_code: row.get(3)?,
                unit: row.get(4)?,
                pack_size: row.get(5)?,
                category: row.get(6)?,
                manufacturer: row.get(7)?,
                salt_group: row.get(8)?,
                gst_rate: row.get(9)?,
                mrp: row.get(10)?,
                purchase_rate: row.get(11)?,
                sale_rate: row.get(12)?,
                schedule: row.get(13)?,
                batch_required: row.get::<_, Option<i64>>(14)?.map(|v| v != 0),
                expiry_required: row.get::<_, Option<i64>>(15)?.map(|v| v != 0),
                min_reorder: row.get(16)?,
                is_active: row.get::<_, Option<i64>>(17)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_item(
    state: State<'_, DbState>,
    id: i64,
    code: Option<String>,
    name: String,
    hsn_code: Option<String>,
    unit: Option<String>,
    pack_size: Option<String>,
    category: Option<String>,
    manufacturer: Option<String>,
    salt_group: Option<String>,
    gst_rate: Option<String>,
    mrp: Option<String>,
    purchase_rate: Option<String>,
    sale_rate: Option<String>,
    schedule: Option<String>,
    batch_required: Option<bool>,
    expiry_required: Option<bool>,
    min_reorder: Option<String>,
) -> Result<Item, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE items SET code=?1, name=?2, hsn_code=?3, unit=?4, pack_size=?5, category=?6, manufacturer=?7, salt_group=?8, gst_rate=?9, mrp=?10, purchase_rate=?11, sale_rate=?12, schedule=?13, batch_required=?14, expiry_required=?15, min_reorder=?16, updated_at=datetime('now') WHERE id=?17",
        rusqlite::params![code, name, hsn_code, unit, pack_size, category, manufacturer, salt_group, gst_rate, mrp, purchase_rate, sale_rate, schedule, batch_required.map(|b| b as i64), expiry_required.map(|b| b as i64), min_reorder, id],
    ).map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, code, name, hsn_code, unit, pack_size, category, manufacturer, salt_group, gst_rate, mrp, purchase_rate, sale_rate, schedule, batch_required, expiry_required, min_reorder, is_active FROM items WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Item {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                hsn_code: row.get(3)?,
                unit: row.get(4)?,
                pack_size: row.get(5)?,
                category: row.get(6)?,
                manufacturer: row.get(7)?,
                salt_group: row.get(8)?,
                gst_rate: row.get(9)?,
                mrp: row.get(10)?,
                purchase_rate: row.get(11)?,
                sale_rate: row.get(12)?,
                schedule: row.get(13)?,
                batch_required: row.get::<_, Option<i64>>(14)?.map(|v| v != 0),
                expiry_required: row.get::<_, Option<i64>>(15)?.map(|v| v != 0),
                min_reorder: row.get(16)?,
                is_active: row.get::<_, Option<i64>>(17)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_item(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM items WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}

// ── Parties ─────────────────────────────────────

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
    conn.query_row(
        "SELECT id, type, name, code, gstin, address, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days, is_active FROM parties WHERE id = ?1",
        rusqlite::params![id],
        |row| {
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
        },
    ).map_err(|e| e.to_string())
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
    conn.query_row(
        "SELECT id, type, name, code, gstin, address, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days, is_active FROM parties WHERE id = ?1",
        rusqlite::params![id],
        |row| {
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
        },
    ).map_err(|e| e.to_string())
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
    conn.query_row(
        "SELECT id, type, name, code, gstin, address, phone, mobile, email, ledger_group, opening_balance, credit_limit, credit_days, is_active FROM parties WHERE id = ?1",
        rusqlite::params![id],
        |row| {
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
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_party(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM parties WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}

// ── Doctors ─────────────────────────────────────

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
    conn.query_row(
        "SELECT id, name, qualification, speciality, reg_no, phone, address FROM doctors WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Doctor {
                id: row.get(0)?,
                name: row.get(1)?,
                qualification: row.get(2)?,
                speciality: row.get(3)?,
                reg_no: row.get(4)?,
                phone: row.get(5)?,
                address: row.get(6)?,
            })
        },
    ).map_err(|e| e.to_string())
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
    conn.query_row(
        "SELECT id, name, qualification, speciality, reg_no, phone, address FROM doctors WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Doctor {
                id: row.get(0)?,
                name: row.get(1)?,
                qualification: row.get(2)?,
                speciality: row.get(3)?,
                reg_no: row.get(4)?,
                phone: row.get(5)?,
                address: row.get(6)?,
            })
        },
    ).map_err(|e| e.to_string())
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
    conn.query_row(
        "SELECT id, name, qualification, speciality, reg_no, phone, address FROM doctors WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Doctor {
                id: row.get(0)?,
                name: row.get(1)?,
                qualification: row.get(2)?,
                speciality: row.get(3)?,
                reg_no: row.get(4)?,
                phone: row.get(5)?,
                address: row.get(6)?,
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_doctor(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM doctors WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}

// ── Units ───────────────────────────────────────

#[tauri::command]
pub fn list_units(state: State<'_, DbState>) -> Result<Vec<Unit>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT id, name, abbreviation FROM units ORDER BY name").map_err(|e| e.to_string())?;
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

// ── Routes ──────────────────────────────────────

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
    conn.query_row(
        "SELECT id, route_code, route_name, area_name, salesman_name, default_discount, is_active FROM routes WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Route {
                id: row.get(0)?,
                route_code: row.get(1)?,
                route_name: row.get(2)?,
                area_name: row.get(3)?,
                salesman_name: row.get(4)?,
                default_discount: row.get(5)?,
                is_active: row.get::<_, Option<i64>>(6)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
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
    conn.query_row(
        "SELECT id, route_code, route_name, area_name, salesman_name, default_discount, is_active FROM routes WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Route {
                id: row.get(0)?,
                route_code: row.get(1)?,
                route_name: row.get(2)?,
                area_name: row.get(3)?,
                salesman_name: row.get(4)?,
                default_discount: row.get(5)?,
                is_active: row.get::<_, Option<i64>>(6)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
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
    conn.query_row(
        "SELECT id, route_code, route_name, area_name, salesman_name, default_discount, is_active FROM routes WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Route {
                id: row.get(0)?,
                route_code: row.get(1)?,
                route_name: row.get(2)?,
                area_name: row.get(3)?,
                salesman_name: row.get(4)?,
                default_discount: row.get(5)?,
                is_active: row.get::<_, Option<i64>>(6)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_route(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM routes WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}

// ── Salesmen ────────────────────────────────────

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
    conn.query_row(
        "SELECT id, salesman_code, salesman_name, address, phone, email, commission, assigned_routes, joining_date, is_active FROM salesmen WHERE id = ?1",
        rusqlite::params![id],
        |row| {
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
        },
    ).map_err(|e| e.to_string())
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
    conn.query_row(
        "SELECT id, salesman_code, salesman_name, address, phone, email, commission, assigned_routes, joining_date, is_active FROM salesmen WHERE id = ?1",
        rusqlite::params![id],
        |row| {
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
        },
    ).map_err(|e| e.to_string())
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
    conn.query_row(
        "SELECT id, salesman_code, salesman_name, address, phone, email, commission, assigned_routes, joining_date, is_active FROM salesmen WHERE id = ?1",
        rusqlite::params![id],
        |row| {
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
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_salesman(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM salesmen WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}

// ── Godowns ─────────────────────────────────────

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
    conn.query_row(
        "SELECT id, godown_code, godown_name, address, contact_person, phone, type, is_active FROM godowns WHERE id = ?1",
        rusqlite::params![id],
        |row| {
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
        },
    ).map_err(|e| e.to_string())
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
    conn.query_row(
        "SELECT id, godown_code, godown_name, address, contact_person, phone, type, is_active FROM godowns WHERE id = ?1",
        rusqlite::params![id],
        |row| {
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
        },
    ).map_err(|e| e.to_string())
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
    conn.query_row(
        "SELECT id, godown_code, godown_name, address, contact_person, phone, type, is_active FROM godowns WHERE id = ?1",
        rusqlite::params![id],
        |row| {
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
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_godown(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM godowns WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}

// ── HSN Codes ───────────────────────────────────

#[tauri::command]
pub fn list_hsn(state: State<'_, DbState>) -> Result<Vec<HsnCode>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT id, code, description, gst_rate FROM hsn_codes ORDER BY code").map_err(|e| e.to_string())?;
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

// ── Company Settings ────────────────────────────

#[tauri::command]
pub fn get_company_settings(state: State<'_, DbState>) -> Result<CompanySettings, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, name, address, phone, branch_code, fax, website, email, country, state_code, business_type, billing_selection, working_style, date_type, gstin, vat_no, vat_expiry, drug_license_no, drug_license_expiry, mfg_license_no, local_sales_tax_no, service_tax_no, food_license, food_license_expiry, jurisdiction_city, company_category, tax_structure, valuation_method, financial_year, data_directory FROM company_settings WHERE id = 1",
        rusqlite::params![],
        |row| {
            Ok(CompanySettings {
                id: row.get(0)?,
                name: row.get(1)?,
                address: row.get(2)?,
                phone: row.get(3)?,
                branch_code: row.get(4)?,
                fax: row.get(5)?,
                website: row.get(6)?,
                email: row.get(7)?,
                country: row.get(8)?,
                state_code: row.get(9)?,
                business_type: row.get(10)?,
                billing_selection: row.get(11)?,
                working_style: row.get(12)?,
                date_type: row.get(13)?,
                gstin: row.get(14)?,
                vat_no: row.get(15)?,
                vat_expiry: row.get(16)?,
                drug_license_no: row.get(17)?,
                drug_license_expiry: row.get(18)?,
                mfg_license_no: row.get(19)?,
                local_sales_tax_no: row.get(20)?,
                service_tax_no: row.get(21)?,
                food_license: row.get(22)?,
                food_license_expiry: row.get(23)?,
                jurisdiction_city: row.get(24)?,
                company_category: row.get(25)?,
                tax_structure: row.get(26)?,
                valuation_method: row.get(27)?,
                financial_year: row.get(28)?,
                data_directory: row.get(29)?,
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_company_settings(
    state: State<'_, DbState>,
    name: String,
    address: Option<String>,
    phone: Option<String>,
    branch_code: Option<String>,
    fax: Option<String>,
    website: Option<String>,
    email: Option<String>,
    country: Option<String>,
    state_code: Option<String>,
    business_type: Option<String>,
    billing_selection: Option<String>,
    working_style: Option<String>,
    date_type: Option<String>,
    gstin: Option<String>,
    vat_no: Option<String>,
    vat_expiry: Option<String>,
    drug_license_no: Option<String>,
    drug_license_expiry: Option<String>,
    mfg_license_no: Option<String>,
    local_sales_tax_no: Option<String>,
    service_tax_no: Option<String>,
    food_license: Option<String>,
    food_license_expiry: Option<String>,
    jurisdiction_city: Option<String>,
    company_category: Option<String>,
    tax_structure: Option<String>,
    valuation_method: Option<String>,
    financial_year: Option<String>,
    data_directory: Option<String>,
) -> Result<CompanySettings, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    
    conn.execute(
        "UPDATE company_settings SET name=?1, address=?2, phone=?3, branch_code=?4, fax=?5, website=?6, email=?7, country=?8, state_code=?9, business_type=?10, billing_selection=?11, working_style=?12, date_type=?13, gstin=?14, vat_no=?15, vat_expiry=?16, drug_license_no=?17, drug_license_expiry=?18, mfg_license_no=?19, local_sales_tax_no=?20, service_tax_no=?21, food_license=?22, food_license_expiry=?23, jurisdiction_city=?24, company_category=?25, tax_structure=?26, valuation_method=?27, financial_year=?28, data_directory=?29 WHERE id=1",
        rusqlite::params![name, address, phone, branch_code, fax, website, email, country, state_code, business_type, billing_selection, working_style, date_type, gstin, vat_no, vat_expiry, drug_license_no, drug_license_expiry, mfg_license_no, local_sales_tax_no, service_tax_no, food_license, food_license_expiry, jurisdiction_city, company_category, tax_structure, valuation_method, financial_year, data_directory],
    ).map_err(|e| e.to_string())?;

    conn.query_row(
        "SELECT id, name, address, phone, branch_code, fax, website, email, country, state_code, business_type, billing_selection, working_style, date_type, gstin, vat_no, vat_expiry, drug_license_no, drug_license_expiry, mfg_license_no, local_sales_tax_no, service_tax_no, food_license, food_license_expiry, jurisdiction_city, company_category, tax_structure, valuation_method, financial_year, data_directory FROM company_settings WHERE id = 1",
        rusqlite::params![],
        |row| {
            Ok(CompanySettings {
                id: row.get(0)?,
                name: row.get(1)?,
                address: row.get(2)?,
                phone: row.get(3)?,
                branch_code: row.get(4)?,
                fax: row.get(5)?,
                website: row.get(6)?,
                email: row.get(7)?,
                country: row.get(8)?,
                state_code: row.get(9)?,
                business_type: row.get(10)?,
                billing_selection: row.get(11)?,
                working_style: row.get(12)?,
                date_type: row.get(13)?,
                gstin: row.get(14)?,
                vat_no: row.get(15)?,
                vat_expiry: row.get(16)?,
                drug_license_no: row.get(17)?,
                drug_license_expiry: row.get(18)?,
                mfg_license_no: row.get(19)?,
                local_sales_tax_no: row.get(20)?,
                service_tax_no: row.get(21)?,
                food_license: row.get(22)?,
                food_license_expiry: row.get(23)?,
                jurisdiction_city: row.get(24)?,
                company_category: row.get(25)?,
                tax_structure: row.get(26)?,
                valuation_method: row.get(27)?,
                financial_year: row.get(28)?,
                data_directory: row.get(29)?,
            })
        },
    ).map_err(|e| e.to_string())
}

// ── Legacy Company (Keep for backward compatibility) ─

#[tauri::command]
pub fn get_company(state: State<'_, DbState>, id: i64) -> Result<Company, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, name, address, city, state, pincode, phone, email, gstin, pan, drug_license, fssai_license, financial_year, is_active FROM companies WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Company {
                id: row.get(0)?,
                name: row.get(1)?,
                address: row.get(2)?,
                city: row.get(3)?,
                state: row.get(4)?,
                pincode: row.get(5)?,
                phone: row.get(6)?,
                email: row.get(7)?,
                gstin: row.get(8)?,
                pan: row.get(9)?,
                drug_license: row.get(10)?,
                fssai_license: row.get(11)?,
                financial_year: row.get(12)?,
                is_active: row.get::<_, Option<i64>>(13)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn save_company(
    state: State<'_, DbState>,
    id: Option<i64>,
    name: String,
    address: Option<String>,
    city: Option<String>,
    company_state: Option<String>,
    pincode: Option<String>,
    phone: Option<String>,
    email: Option<String>,
    gstin: Option<String>,
    pan: Option<String>,
    drug_license: Option<String>,
    fssai_license: Option<String>,
    financial_year: Option<String>,
) -> Result<Company, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    if let Some(company_id) = id {
        conn.execute(
            "UPDATE companies SET name=?1, address=?2, city=?3, state=?4, pincode=?5, phone=?6, email=?7, gstin=?8, pan=?9, drug_license=?10, fssai_license=?11, financial_year=?12, updated_at=datetime('now') WHERE id=?13",
            rusqlite::params![name, address, city, company_state, pincode, phone, email, gstin, pan, drug_license, fssai_license, financial_year, company_id],
        ).map_err(|e| e.to_string())?;
        conn.query_row(
            "SELECT id, name, address, city, state, pincode, phone, email, gstin, pan, drug_license, fssai_license, financial_year, is_active FROM companies WHERE id = ?1",
            rusqlite::params![company_id],
            |row| {
                Ok(Company {
                    id: row.get(0)?,
                    name: row.get(1)?,
                    address: row.get(2)?,
                    city: row.get(3)?,
                    state: row.get(4)?,
                    pincode: row.get(5)?,
                    phone: row.get(6)?,
                    email: row.get(7)?,
                    gstin: row.get(8)?,
                    pan: row.get(9)?,
                    drug_license: row.get(10)?,
                    fssai_license: row.get(11)?,
                    financial_year: row.get(12)?,
                    is_active: row.get::<_, Option<i64>>(13)?.map(|v| v != 0),
                })
            },
        ).map_err(|e| e.to_string())
    } else {
        conn.execute(
            "INSERT INTO companies (name, address, city, state, pincode, phone, email, gstin, pan, drug_license, fssai_license, financial_year) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
            rusqlite::params![name, address, city, company_state, pincode, phone, email, gstin, pan, drug_license, fssai_license, financial_year],
        ).map_err(|e| e.to_string())?;
        let new_id = conn.last_insert_rowid();
        conn.query_row(
            "SELECT id, name, address, city, state, pincode, phone, email, gstin, pan, drug_license, fssai_license, financial_year, is_active FROM companies WHERE id = ?1",
            rusqlite::params![new_id],
            |row| {
                Ok(Company {
                    id: row.get(0)?,
                    name: row.get(1)?,
                    address: row.get(2)?,
                    city: row.get(3)?,
                    state: row.get(4)?,
                    pincode: row.get(5)?,
                    phone: row.get(6)?,
                    email: row.get(7)?,
                    gstin: row.get(8)?,
                    pan: row.get(9)?,
                    drug_license: row.get(10)?,
                    fssai_license: row.get(11)?,
                    financial_year: row.get(12)?,
                    is_active: row.get::<_, Option<i64>>(13)?.map(|v| v != 0),
                })
            },
        ).map_err(|e| e.to_string())
    }
}


// ── Salt Groups ────────────────────────────────

#[tauri::command]
pub fn list_salt_groups(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<SaltGroup>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, code, name, description, is_active FROM salt_groups WHERE name LIKE ?1 OR code LIKE ?1 ORDER BY name".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, code, name, description, is_active FROM salt_groups ORDER BY name".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(SaltGroup {
            id: row.get(0)?,
            code: row.get(1)?,
            name: row.get(2)?,
            description: row.get(3)?,
            is_active: row.get::<_, Option<i64>>(4)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_salt_group(state: State<'_, DbState>, id: i64) -> Result<SaltGroup, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, code, name, description, is_active FROM salt_groups WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(SaltGroup {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                description: row.get(3)?,
                is_active: row.get::<_, Option<i64>>(4)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_salt_group(
    state: State<'_, DbState>,
    code: Option<String>,
    name: String,
    description: Option<String>,
    is_active: Option<bool>,
) -> Result<SaltGroup, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO salt_groups (code, name, description, is_active) VALUES (?1, ?2, ?3, ?4)",
        rusqlite::params![code, name, description, is_active.map(|b| b as i64)],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    conn.query_row(
        "SELECT id, code, name, description, is_active FROM salt_groups WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(SaltGroup {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                description: row.get(3)?,
                is_active: row.get::<_, Option<i64>>(4)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_salt_group(
    state: State<'_, DbState>,
    id: i64,
    code: Option<String>,
    name: String,
    description: Option<String>,
    is_active: Option<bool>,
) -> Result<SaltGroup, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE salt_groups SET code=?1, name=?2, description=?3, is_active=?4 WHERE id=?5",
        rusqlite::params![code, name, description, is_active.map(|b| b as i64), id],
    ).map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, code, name, description, is_active FROM salt_groups WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(SaltGroup {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                description: row.get(3)?,
                is_active: row.get::<_, Option<i64>>(4)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_salt_group(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM salt_groups WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}

// ── Drug Schedules ─────────────────────────────

#[tauri::command]
pub fn list_drug_schedules(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<DrugSchedule>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, code, name, description, is_active FROM drug_schedules WHERE name LIKE ?1 OR code LIKE ?1 ORDER BY code".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, code, name, description, is_active FROM drug_schedules ORDER BY code".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(DrugSchedule {
            id: row.get(0)?,
            code: row.get(1)?,
            name: row.get(2)?,
            description: row.get(3)?,
            is_active: row.get::<_, Option<i64>>(4)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_drug_schedule(state: State<'_, DbState>, id: i64) -> Result<DrugSchedule, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, code, name, description, is_active FROM drug_schedules WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(DrugSchedule {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                description: row.get(3)?,
                is_active: row.get::<_, Option<i64>>(4)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_drug_schedule(
    state: State<'_, DbState>,
    code: String,
    name: Option<String>,
    description: Option<String>,
    is_active: Option<bool>,
) -> Result<DrugSchedule, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO drug_schedules (code, name, description, is_active) VALUES (?1, ?2, ?3, ?4)",
        rusqlite::params![code, name, description, is_active.map(|b| b as i64)],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    conn.query_row(
        "SELECT id, code, name, description, is_active FROM drug_schedules WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(DrugSchedule {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                description: row.get(3)?,
                is_active: row.get::<_, Option<i64>>(4)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_drug_schedule(
    state: State<'_, DbState>,
    id: i64,
    code: String,
    name: Option<String>,
    description: Option<String>,
    is_active: Option<bool>,
) -> Result<DrugSchedule, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE drug_schedules SET code=?1, name=?2, description=?3, is_active=?4 WHERE id=?5",
        rusqlite::params![code, name, description, is_active.map(|b| b as i64), id],
    ).map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, code, name, description, is_active FROM drug_schedules WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(DrugSchedule {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                description: row.get(3)?,
                is_active: row.get::<_, Option<i64>>(4)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_drug_schedule(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM drug_schedules WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}

// ── Employees ──────────────────────────────────

#[tauri::command]
pub fn list_employees(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<Employee>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, code, name, department, designation, pan, bank_name, bank_account, bank_ifsc, salary, pf_number, esi_number, address, phone, email, joining_date, is_active FROM employees WHERE name LIKE ?1 OR code LIKE ?1 ORDER BY name".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, code, name, department, designation, pan, bank_name, bank_account, bank_ifsc, salary, pf_number, esi_number, address, phone, email, joining_date, is_active FROM employees ORDER BY name".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(Employee {
            id: row.get(0)?,
            code: row.get(1)?,
            name: row.get(2)?,
            department: row.get(3)?,
            designation: row.get(4)?,
            pan: row.get(5)?,
            bank_name: row.get(6)?,
            bank_account: row.get(7)?,
            bank_ifsc: row.get(8)?,
            salary: row.get(9)?,
            pf_number: row.get(10)?,
            esi_number: row.get(11)?,
            address: row.get(12)?,
            phone: row.get(13)?,
            email: row.get(14)?,
            joining_date: row.get(15)?,
            is_active: row.get::<_, Option<i64>>(16)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_employee(state: State<'_, DbState>, id: i64) -> Result<Employee, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, code, name, department, designation, pan, bank_name, bank_account, bank_ifsc, salary, pf_number, esi_number, address, phone, email, joining_date, is_active FROM employees WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Employee {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                department: row.get(3)?,
                designation: row.get(4)?,
                pan: row.get(5)?,
                bank_name: row.get(6)?,
                bank_account: row.get(7)?,
                bank_ifsc: row.get(8)?,
                salary: row.get(9)?,
                pf_number: row.get(10)?,
                esi_number: row.get(11)?,
                address: row.get(12)?,
                phone: row.get(13)?,
                email: row.get(14)?,
                joining_date: row.get(15)?,
                is_active: row.get::<_, Option<i64>>(16)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_employee(
    state: State<'_, DbState>,
    code: Option<String>,
    name: String,
    department: Option<String>,
    designation: Option<String>,
    pan: Option<String>,
    bank_name: Option<String>,
    bank_account: Option<String>,
    bank_ifsc: Option<String>,
    salary: Option<String>,
    pf_number: Option<String>,
    esi_number: Option<String>,
    address: Option<String>,
    phone: Option<String>,
    email: Option<String>,
    joining_date: Option<String>,
    is_active: Option<bool>,
) -> Result<Employee, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO employees (code, name, department, designation, pan, bank_name, bank_account, bank_ifsc, salary, pf_number, esi_number, address, phone, email, joining_date, is_active) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16)",
        rusqlite::params![code, name, department, designation, pan, bank_name, bank_account, bank_ifsc, salary, pf_number, esi_number, address, phone, email, joining_date, is_active.map(|b| b as i64)],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    conn.query_row(
        "SELECT id, code, name, department, designation, pan, bank_name, bank_account, bank_ifsc, salary, pf_number, esi_number, address, phone, email, joining_date, is_active FROM employees WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Employee {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                department: row.get(3)?,
                designation: row.get(4)?,
                pan: row.get(5)?,
                bank_name: row.get(6)?,
                bank_account: row.get(7)?,
                bank_ifsc: row.get(8)?,
                salary: row.get(9)?,
                pf_number: row.get(10)?,
                esi_number: row.get(11)?,
                address: row.get(12)?,
                phone: row.get(13)?,
                email: row.get(14)?,
                joining_date: row.get(15)?,
                is_active: row.get::<_, Option<i64>>(16)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_employee(
    state: State<'_, DbState>,
    id: i64,
    code: Option<String>,
    name: String,
    department: Option<String>,
    designation: Option<String>,
    pan: Option<String>,
    bank_name: Option<String>,
    bank_account: Option<String>,
    bank_ifsc: Option<String>,
    salary: Option<String>,
    pf_number: Option<String>,
    esi_number: Option<String>,
    address: Option<String>,
    phone: Option<String>,
    email: Option<String>,
    joining_date: Option<String>,
    is_active: Option<bool>,
) -> Result<Employee, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE employees SET code=?1, name=?2, department=?3, designation=?4, pan=?5, bank_name=?6, bank_account=?7, bank_ifsc=?8, salary=?9, pf_number=?10, esi_number=?11, address=?12, phone=?13, email=?14, joining_date=?15, is_active=?16 WHERE id=?17",
        rusqlite::params![code, name, department, designation, pan, bank_name, bank_account, bank_ifsc, salary, pf_number, esi_number, address, phone, email, joining_date, is_active.map(|b| b as i64), id],
    ).map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, code, name, department, designation, pan, bank_name, bank_account, bank_ifsc, salary, pf_number, esi_number, address, phone, email, joining_date, is_active FROM employees WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Employee {
                id: row.get(0)?,
                code: row.get(1)?,
                name: row.get(2)?,
                department: row.get(3)?,
                designation: row.get(4)?,
                pan: row.get(5)?,
                bank_name: row.get(6)?,
                bank_account: row.get(7)?,
                bank_ifsc: row.get(8)?,
                salary: row.get(9)?,
                pf_number: row.get(10)?,
                esi_number: row.get(11)?,
                address: row.get(12)?,
                phone: row.get(13)?,
                email: row.get(14)?,
                joining_date: row.get(15)?,
                is_active: row.get::<_, Option<i64>>(16)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_employee(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM employees WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}

// ── TDS Rates ──────────────────────────────────

#[tauri::command]
pub fn list_tds_rates(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<TdsRate>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, section, nature, rate, threshold, is_active FROM tds_rates WHERE section LIKE ?1 OR nature LIKE ?1 ORDER BY section".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, section, nature, rate, threshold, is_active FROM tds_rates ORDER BY section".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(TdsRate {
            id: row.get(0)?,
            section: row.get(1)?,
            nature: row.get(2)?,
            rate: row.get(3)?,
            threshold: row.get(4)?,
            is_active: row.get::<_, Option<i64>>(5)?.map(|v| v != 0),
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_tds_rate(state: State<'_, DbState>, id: i64) -> Result<TdsRate, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, section, nature, rate, threshold, is_active FROM tds_rates WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(TdsRate {
                id: row.get(0)?,
                section: row.get(1)?,
                nature: row.get(2)?,
                rate: row.get(3)?,
                threshold: row.get(4)?,
                is_active: row.get::<_, Option<i64>>(5)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_tds_rate(
    state: State<'_, DbState>,
    section: String,
    nature: Option<String>,
    rate: String,
    threshold: Option<String>,
    is_active: Option<bool>,
) -> Result<TdsRate, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO tds_rates (section, nature, rate, threshold, is_active) VALUES (?1, ?2, ?3, ?4, ?5)",
        rusqlite::params![section, nature, rate, threshold, is_active.map(|b| b as i64)],
    ).map_err(|e| e.to_string())?;
    let id = conn.last_insert_rowid();
    conn.query_row(
        "SELECT id, section, nature, rate, threshold, is_active FROM tds_rates WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(TdsRate {
                id: row.get(0)?,
                section: row.get(1)?,
                nature: row.get(2)?,
                rate: row.get(3)?,
                threshold: row.get(4)?,
                is_active: row.get::<_, Option<i64>>(5)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_tds_rate(
    state: State<'_, DbState>,
    id: i64,
    section: String,
    nature: Option<String>,
    rate: String,
    threshold: Option<String>,
    is_active: Option<bool>,
) -> Result<TdsRate, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE tds_rates SET section=?1, nature=?2, rate=?3, threshold=?4, is_active=?5 WHERE id=?6",
        rusqlite::params![section, nature, rate, threshold, is_active.map(|b| b as i64), id],
    ).map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, section, nature, rate, threshold, is_active FROM tds_rates WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(TdsRate {
                id: row.get(0)?,
                section: row.get(1)?,
                nature: row.get(2)?,
                rate: row.get(3)?,
                threshold: row.get(4)?,
                is_active: row.get::<_, Option<i64>>(5)?.map(|v| v != 0),
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_tds_rate(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM tds_rates WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}

// ── HSN Updates (missing update + get/delete) ─

#[tauri::command]
pub fn update_hsn(
    state: State<'_, DbState>,
    id: i64,
    code: String,
    description: Option<String>,
    gst_rate: Option<String>,
) -> Result<HsnCode, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE hsn_codes SET code=?1, description=?2, gst_rate=?3 WHERE id=?4",
        rusqlite::params![code, description, gst_rate, id],
    ).map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, code, description, gst_rate FROM hsn_codes WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(HsnCode {
                id: row.get(0)?,
                code: row.get(1)?,
                description: row.get(2)?,
                gst_rate: row.get(3)?,
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_hsn(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM hsn_codes WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}

// ── Unit Updates (missing update/delete) ───────

#[tauri::command]
pub fn update_unit(
    state: State<'_, DbState>,
    id: i64,
    name: String,
    abbreviation: Option<String>,
) -> Result<Unit, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE units SET name=?1, abbreviation=?2 WHERE id=?3",
        rusqlite::params![name, abbreviation, id],
    ).map_err(|e| e.to_string())?;
    conn.query_row(
        "SELECT id, name, abbreviation FROM units WHERE id = ?1",
        rusqlite::params![id],
        |row| {
            Ok(Unit {
                id: row.get(0)?,
                name: row.get(1)?,
                abbreviation: row.get(2)?,
            })
        },
    ).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_unit(state: State<'_, DbState>, id: i64) -> Result<bool, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM units WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    Ok(true)
}
