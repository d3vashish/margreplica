use crate::db::DbState;
use crate::db::schema::*;
use tauri::State;

// ── Sale Returns ───────────────────────────────

#[tauri::command]
pub fn list_sale_returns(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<SaleReturnHeader>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, return_no, return_date, bill_id, party_id, party_name, subtotal, gst_amount, total, status FROM sale_returns WHERE return_no LIKE ?1 OR party_name LIKE ?1 ORDER BY return_date DESC".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, return_no, return_date, bill_id, party_id, party_name, subtotal, gst_amount, total, status FROM sale_returns ORDER BY return_date DESC".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(SaleReturnHeader {
            id: row.get(0)?,
            return_no: row.get(1)?,
            return_date: row.get(2)?,
            bill_id: row.get(3)?,
            party_id: row.get(4)?,
            party_name: row.get(5)?,
            subtotal: row.get(6)?,
            gst_amount: row.get(7)?,
            total: row.get(8)?,
            status: row.get(9)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_sale_return(state: State<'_, DbState>, id: i64) -> Result<SaleReturnDetail, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let header = conn.query_row(
        "SELECT id, return_no, return_date, bill_id, party_id, party_name, subtotal, gst_amount, total, status FROM sale_returns WHERE id = ?1",
        rusqlite::params![id], |row| {
            Ok(SaleReturnHeader {
                id: row.get(0)?,
                return_no: row.get(1)?,
                return_date: row.get(2)?,
                bill_id: row.get(3)?,
                party_id: row.get(4)?,
                party_name: row.get(5)?,
                subtotal: row.get(6)?,
                gst_amount: row.get(7)?,
                total: row.get(8)?,
                status: row.get(9)?,
            })
        }).map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare("SELECT id, return_id, item_id, item_name, batch_no, expiry_date, quantity, rate, gst_rate, gst_amount, amount FROM sale_return_items WHERE return_id = ?1").map_err(|e| e.to_string())?;
    let items = stmt.query_map(rusqlite::params![id], |row| {
        Ok(SaleReturnItem {
            id: row.get(0)?,
            return_id: row.get(1)?,
            item_id: row.get(2)?,
            item_name: row.get(3)?,
            batch_no: row.get(4)?,
            expiry_date: row.get(5)?,
            quantity: row.get(6)?,
            rate: row.get(7)?,
            gst_rate: row.get(8)?,
            gst_amount: row.get(9)?,
            amount: row.get(10)?,
        })
    }).map_err(|e| e.to_string())?.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?;

    Ok(SaleReturnDetail { header, items })
}

#[tauri::command]
pub fn create_sale_return(state: State<'_, DbState>, input: SaleReturnInput) -> Result<SaleReturnHeader, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO sale_returns (return_date, bill_id, party_id, party_name, subtotal, gst_amount, total, reason) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        rusqlite::params![input.return_date, input.bill_id, input.party_id, input.party_name, input.subtotal, input.gst_amount, input.total, input.reason],
    ).map_err(|e| e.to_string())?;
    let ret_id = conn.last_insert_rowid();

    for item in &input.items {
        conn.execute(
            "INSERT INTO sale_return_items (return_id, item_id, item_name, batch_no, expiry_date, quantity, rate, gst_rate, gst_amount, amount) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
            rusqlite::params![ret_id, item.item_id, item.item_name, item.batch_no, item.expiry_date, item.quantity, item.rate, item.gst_rate, item.gst_amount, item.amount],
        ).map_err(|e| e.to_string())?;
    }

    conn.query_row("SELECT id, return_no, return_date, bill_id, party_id, party_name, subtotal, gst_amount, total, status FROM sale_returns WHERE id = ?1", rusqlite::params![ret_id], |row| {
        Ok(SaleReturnHeader {
            id: row.get(0)?,
            return_no: row.get(1)?,
            return_date: row.get(2)?,
            bill_id: row.get(3)?,
            party_id: row.get(4)?,
            party_name: row.get(5)?,
            subtotal: row.get(6)?,
            gst_amount: row.get(7)?,
            total: row.get(8)?,
            status: row.get(9)?,
        })
    }).map_err(|e| e.to_string())
}

// ── Purchase Returns ───────────────────────────

#[tauri::command]
pub fn list_purchase_returns(state: State<'_, DbState>, query: Option<String>) -> Result<Vec<PurchaseReturnHeader>, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let (sql, params): (String, Vec<Box<dyn rusqlite::types::ToSql>>) = if let Some(ref q) = query {
        (
            "SELECT id, return_no, return_date, bill_id, party_id, party_name, subtotal, gst_amount, total, status FROM purchase_returns WHERE return_no LIKE ?1 OR party_name LIKE ?1 ORDER BY return_date DESC".to_string(),
            vec![Box::new(format!("%{}%", q))],
        )
    } else {
        (
            "SELECT id, return_no, return_date, bill_id, party_id, party_name, subtotal, gst_amount, total, status FROM purchase_returns ORDER BY return_date DESC".to_string(),
            vec![],
        )
    };

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;
    let param_refs: Vec<&dyn rusqlite::types::ToSql> = params.iter().map(|p| p.as_ref()).collect();
    let rows = stmt.query_map(param_refs.as_slice(), |row| {
        Ok(PurchaseReturnHeader {
            id: row.get(0)?,
            return_no: row.get(1)?,
            return_date: row.get(2)?,
            bill_id: row.get(3)?,
            party_id: row.get(4)?,
            party_name: row.get(5)?,
            subtotal: row.get(6)?,
            gst_amount: row.get(7)?,
            total: row.get(8)?,
            status: row.get(9)?,
        })
    }).map_err(|e| e.to_string())?;
    rows.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_purchase_return(state: State<'_, DbState>, id: i64) -> Result<PurchaseReturnDetail, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let header = conn.query_row(
        "SELECT id, return_no, return_date, bill_id, party_id, party_name, subtotal, gst_amount, total, status FROM purchase_returns WHERE id = ?1",
        rusqlite::params![id], |row| {
            Ok(PurchaseReturnHeader {
                id: row.get(0)?,
                return_no: row.get(1)?,
                return_date: row.get(2)?,
                bill_id: row.get(3)?,
                party_id: row.get(4)?,
                party_name: row.get(5)?,
                subtotal: row.get(6)?,
                gst_amount: row.get(7)?,
                total: row.get(8)?,
                status: row.get(9)?,
            })
        }).map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare("SELECT id, return_id, item_id, item_name, batch_no, expiry_date, quantity, rate, gst_rate, gst_amount, amount FROM purchase_return_items WHERE return_id = ?1").map_err(|e| e.to_string())?;
    let items = stmt.query_map(rusqlite::params![id], |row| {
        Ok(PurchaseReturnItem {
            id: row.get(0)?,
            return_id: row.get(1)?,
            item_id: row.get(2)?,
            item_name: row.get(3)?,
            batch_no: row.get(4)?,
            expiry_date: row.get(5)?,
            quantity: row.get(6)?,
            rate: row.get(7)?,
            gst_rate: row.get(8)?,
            gst_amount: row.get(9)?,
            amount: row.get(10)?,
        })
    }).map_err(|e| e.to_string())?.collect::<Result<Vec<_>, _>>().map_err(|e| e.to_string())?;

    Ok(PurchaseReturnDetail { header, items })
}

#[tauri::command]
pub fn create_purchase_return(state: State<'_, DbState>, input: PurchaseReturnInput) -> Result<PurchaseReturnHeader, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO purchase_returns (return_date, bill_id, party_id, party_name, subtotal, gst_amount, total, reason) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        rusqlite::params![input.return_date, input.bill_id, input.party_id, input.party_name, input.subtotal, input.gst_amount, input.total, input.reason],
    ).map_err(|e| e.to_string())?;
    let ret_id = conn.last_insert_rowid();

    for item in &input.items {
        conn.execute(
            "INSERT INTO purchase_return_items (return_id, item_id, item_name, batch_no, expiry_date, quantity, rate, gst_rate, gst_amount, amount) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
            rusqlite::params![ret_id, item.item_id, item.item_name, item.batch_no, item.expiry_date, item.quantity, item.rate, item.gst_rate, item.gst_amount, item.amount],
        ).map_err(|e| e.to_string())?;
    }

    conn.query_row("SELECT id, return_no, return_date, bill_id, party_id, party_name, subtotal, gst_amount, total, status FROM purchase_returns WHERE id = ?1", rusqlite::params![ret_id], |row| {
        Ok(PurchaseReturnHeader {
            id: row.get(0)?,
            return_no: row.get(1)?,
            return_date: row.get(2)?,
            bill_id: row.get(3)?,
            party_id: row.get(4)?,
            party_name: row.get(5)?,
            subtotal: row.get(6)?,
            gst_amount: row.get(7)?,
            total: row.get(8)?,
            status: row.get(9)?,
        })
    }).map_err(|e| e.to_string())
}
