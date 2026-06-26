use crate::db::DbState;
use crate::db::schema::{VoucherHeader, VoucherDetail, VoucherItem, VoucherInput};
use tauri::State;

#[tauri::command]
pub fn list_vouchers(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<VoucherHeader>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, voucher_type, voucher_no, voucher_date, party_id, party_name, narration, total, status FROM vouchers WHERE voucher_no LIKE ?1 OR party_name LIKE ?1 ORDER BY voucher_date DESC".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, voucher_type, voucher_no, voucher_date, party_id, party_name, narration, total, status FROM vouchers ORDER BY voucher_date DESC".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(VoucherHeader {
            id: row.get(0)?,
            voucher_type: row.get(1)?,
            voucher_no: row.get(2)?,
            voucher_date: row.get(3)?,
            party_id: row.get(4)?,
            party_name: row.get(5)?,
            narration: row.get(6)?,
            total: row.get(7)?,
            status: row.get(8)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_voucher(state: State<'_, DbState>, id: i64) -> Result<VoucherDetail, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let header = conn.query_row("SELECT id, voucher_type, voucher_no, voucher_date, party_id, party_name, narration, total, status FROM vouchers WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(VoucherHeader {
            id: row.get(0)?,
            voucher_type: row.get(1)?,
            voucher_no: row.get(2)?,
            voucher_date: row.get(3)?,
            party_id: row.get(4)?,
            party_name: row.get(5)?,
            narration: row.get(6)?,
            total: row.get(7)?,
            status: row.get(8)?,
        })
    }).map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare("SELECT id, voucher_id, ledger_id, ledger_name, debit, credit FROM voucher_items WHERE voucher_id = ?1").map_err(|e| e.to_string())?;
    let items = stmt.query_map(rusqlite::params![id], |row| {
        Ok(VoucherItem {
            id: row.get(0)?,
            voucher_id: row.get(1)?,
            ledger_id: row.get(2)?,
            ledger_name: row.get(3)?,
            debit: row.get(4)?,
            credit: row.get(5)?,
        })
    }).map_err(|e| e.to_string())?.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?;

    Ok(VoucherDetail { header, items })
}

#[tauri::command]
pub fn create_voucher(state: State<'_, DbState>, input: VoucherInput) -> Result<VoucherHeader, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO vouchers (voucher_type, voucher_date, party_id, party_name, narration, total) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        rusqlite::params![input.voucher_type, input.voucher_date, input.party_id, input.party_name, input.narration, input.total],
    ).map_err(|e| e.to_string())?;
    let vid = conn.last_insert_rowid();

    for item in &input.items {
        conn.execute(
            "INSERT INTO voucher_items (voucher_id, ledger_id, ledger_name, debit, credit) VALUES (?1, ?2, ?3, ?4, ?5)",
            rusqlite::params![vid, item.ledger_id, item.ledger_name, item.debit, item.credit],
        ).map_err(|e| e.to_string())?;
    }

    conn.query_row("SELECT id, voucher_type, voucher_no, voucher_date, party_id, party_name, narration, total, status FROM vouchers WHERE id = ?1", rusqlite::params![vid], |row| {
        Ok(VoucherHeader {
            id: row.get(0)?,
            voucher_type: row.get(1)?,
            voucher_no: row.get(2)?,
            voucher_date: row.get(3)?,
            party_id: row.get(4)?,
            party_name: row.get(5)?,
            narration: row.get(6)?,
            total: row.get(7)?,
            status: row.get(8)?,
        })
    }).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn cancel_voucher(state: State<'_, DbState>, id: i64) -> Result<VoucherHeader, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute("UPDATE vouchers SET status = 'cancelled' WHERE id = ?1", rusqlite::params![id])
        .map_err(|e| e.to_string())?;
    conn.query_row("SELECT id, voucher_type, voucher_no, voucher_date, party_id, party_name, narration, total, status FROM vouchers WHERE id = ?1", rusqlite::params![id], |row| {
        Ok(VoucherHeader {
            id: row.get(0)?,
            voucher_type: row.get(1)?,
            voucher_no: row.get(2)?,
            voucher_date: row.get(3)?,
            party_id: row.get(4)?,
            party_name: row.get(5)?,
            narration: row.get(6)?,
            total: row.get(7)?,
            status: row.get(8)?,
        })
    }).map_err(|e| e.to_string())
}
