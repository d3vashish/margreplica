use crate::db::DbState;
use serde_json::{json, Value};
use tauri::State;

#[tauri::command]
pub fn stock_report(state: State<'_, DbState>) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let sql = "
        SELECT i.id, i.code, i.name, i.unit, i.mrp, i.purchase_rate,
               COUNT(DISTINCT b.id) as batch_count,
               COALESCE(SUM(CAST(b.quantity AS REAL)), 0) as total_qty,
               COALESCE(SUM(CAST(b.quantity AS REAL) * CAST(b.purchase_rate AS REAL)), 0) as total_value,
               MIN(b.expiry_date) as nearest_expiry
        FROM items i
        LEFT JOIN batches b ON b.item_id = i.id AND CAST(b.quantity AS REAL) > 0
        GROUP BY i.id
        ORDER BY i.name
    ";

    let mut stmt = conn.prepare(sql).map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |row| {
            let id: i64 = row.get(0)?;
            let code: String = row.get(1)?;
            let name: String = row.get(2)?;
            let unit: String = row.get(3)?;
            let mrp: String = row.get(4)?;
            let purchase_rate: String = row.get(5)?;
            let batch_count: i64 = row.get(6)?;
            let total_qty: f64 = row.get(7)?;
            let total_value: f64 = row.get(8)?;
            let nearest_expiry: Option<String> = row.get(9)?;

            Ok(json!({
                "id": id,
                "code": code,
                "name": name,
                "unit": unit,
                "mrp": mrp,
                "purchase_rate": purchase_rate,
                "batch_count": batch_count,
                "total_qty": total_qty,
                "total_value": total_value,
                "nearest_expiry": nearest_expiry,
            }))
        })
        .map_err(|e| e.to_string())?;

    let items: Vec<Value> = rows.filter_map(|r| r.ok()).collect();
    Ok(json!(items))
}

#[tauri::command]
pub fn party_ledger(state: State<'_, DbState>, party_id: i64) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    // Party info
    let party: Value = {
        let mut stmt = conn
            .prepare("SELECT id, name, type, phone, address, opening_balance, is_active FROM parties WHERE id = ?1")
            .map_err(|e| e.to_string())?;
        stmt.query_row(rusqlite::params![party_id], |row| {
            Ok(json!({
                "id": row.get::<_, i64>(0)?,
                "name": row.get::<_, String>(1)?,
                "type": row.get::<_, String>(2)?,
                "phone": row.get::<_, Option<String>>(3)?,
                "address": row.get::<_, Option<String>>(4)?,
                "opening_balance": row.get::<_, String>(5)?,
                "is_active": row.get::<_, bool>(6)?,
            }))
        })
        .map_err(|e| e.to_string())?
    };

    // Sales
    let sales_sql = "
        SELECT 'sale' as type, invoice_no, invoice_date, net_amount as amount, narration
        FROM sale_invoices WHERE party_id = ?1 ORDER BY invoice_date
    ";
    let mut stmt = conn.prepare(sales_sql).map_err(|e| e.to_string())?;
    let sales: Vec<Value> = stmt
        .query_map(rusqlite::params![party_id], |row| {
            Ok(json!({
                "type": row.get::<_, String>(0)?,
                "ref_no": row.get::<_, String>(1)?,
                "date": row.get::<_, String>(2)?,
                "amount": row.get::<_, String>(3)?,
                "narration": row.get::<_, Option<String>>(4)?,
            }))
        })
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect();

    // Purchases
    let purchase_sql = "
        SELECT 'purchase' as type, invoice_no, invoice_date, net_amount as amount, narration
        FROM purchase_invoices WHERE party_id = ?1 ORDER BY invoice_date
    ";
    let mut stmt = conn.prepare(purchase_sql).map_err(|e| e.to_string())?;
    let purchases: Vec<Value> = stmt
        .query_map(rusqlite::params![party_id], |row| {
            Ok(json!({
                "type": row.get::<_, String>(0)?,
                "ref_no": row.get::<_, String>(1)?,
                "date": row.get::<_, String>(2)?,
                "amount": row.get::<_, String>(3)?,
                "narration": row.get::<_, Option<String>>(4)?,
            }))
        })
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect();

    // Vouchers
    let voucher_sql = "
        SELECT voucher_type, voucher_no, voucher_date, total as amount, narration
        FROM vouchers WHERE party_id = ?1 ORDER BY voucher_date
    ";
    let mut stmt = conn.prepare(voucher_sql).map_err(|e| e.to_string())?;
    let vouchers: Vec<Value> = stmt
        .query_map(rusqlite::params![party_id], |row| {
            Ok(json!({
                "type": row.get::<_, String>(0)?,
                "ref_no": row.get::<_, String>(1)?,
                "date": row.get::<_, String>(2)?,
                "amount": row.get::<_, String>(3)?,
                "narration": row.get::<_, Option<String>>(4)?,
            }))
        })
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect();

    // Merge all transactions and sort by date
    let mut transactions: Vec<Value> = Vec::new();
    transactions.extend(sales);
    transactions.extend(purchases);
    transactions.extend(vouchers);
    transactions.sort_by(|a, b| {
        let da = a["date"].as_str().unwrap_or("");
        let db = b["date"].as_str().unwrap_or("");
        da.cmp(db)
    });

    Ok(json!({
        "party": party,
        "transactions": transactions,
    }))
}

#[tauri::command]
pub fn day_book(state: State<'_, DbState>, date: String) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let sql = "
        SELECT 'sale' as ref_type, invoice_no as ref_no, party_name, net_amount as amount, narration
        FROM sale_invoices WHERE invoice_date = ?1
        UNION ALL
        SELECT 'purchase', invoice_no, party_name, net_amount, narration
        FROM purchase_invoices WHERE invoice_date = ?1
        UNION ALL
        SELECT voucher_type, voucher_no, party_name, total, narration
        FROM vouchers WHERE voucher_date = ?1
        ORDER BY ref_type
    ";

    let mut stmt = conn.prepare(sql).map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(rusqlite::params![date], |row| {
            Ok(json!({
                "ref_type": row.get::<_, String>(0)?,
                "ref_no": row.get::<_, String>(1)?,
                "party_name": row.get::<_, Option<String>>(2)?,
                "amount": row.get::<_, String>(3)?,
                "narration": row.get::<_, Option<String>>(4)?,
            }))
        })
        .map_err(|e| e.to_string())?;

    let entries: Vec<Value> = rows.filter_map(|r| r.ok()).collect();
    Ok(json!({
        "date": date,
        "entries": entries,
    }))
}

#[tauri::command]
pub fn outstanding_report(state: State<'_, DbState>) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let sql = "
        SELECT p.id, p.name, p.type, p.opening_balance,
          COALESCE((SELECT SUM(CAST(net_amount AS REAL)) FROM sale_invoices WHERE party_id = p.id AND is_cancelled = 0), 0) as total_sales,
          COALESCE((SELECT SUM(CAST(net_amount AS REAL)) FROM purchase_invoices WHERE party_id = p.id AND is_cancelled = 0), 0) as total_purchases
        FROM parties p
        WHERE p.is_active = 1
        ORDER BY p.name
    ";

    let mut stmt = conn.prepare(sql).map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |row| {
            let opening: f64 = row
                .get::<_, String>(3)?
                .parse()
                .unwrap_or(0.0);
            let total_sales: f64 = row.get(4)?;
            let total_purchases: f64 = row.get(5)?;
            let balance = opening + total_sales - total_purchases;

            Ok(json!({
                "id": row.get::<_, i64>(0)?,
                "name": row.get::<_, String>(1)?,
                "type": row.get::<_, String>(2)?,
                "opening_balance": opening,
                "total_sales": total_sales,
                "total_purchases": total_purchases,
                "balance": balance,
            }))
        })
        .map_err(|e| e.to_string())?;

    let parties: Vec<Value> = rows.filter_map(|r| r.ok()).collect();
    Ok(json!(parties))
}

#[tauri::command]
pub fn item_wise_sales(
    state: State<'_, DbState>,
    from_date: String,
    to_date: String,
) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let sql = "
        SELECT sii.item_id, sii.item_name,
               SUM(CAST(sii.quantity_total AS REAL)) as total_qty,
               SUM(CAST(sii.amount AS REAL)) as total_amount
        FROM sale_invoice_items sii
        JOIN sale_invoices si ON si.id = sii.invoice_id
        WHERE si.invoice_date BETWEEN ?1 AND ?2 AND si.is_cancelled = 0
        GROUP BY sii.item_id
        ORDER BY total_amount DESC
    ";

    let mut stmt = conn.prepare(sql).map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(rusqlite::params![from_date, to_date], |row| {
            Ok(json!({
                "item_id": row.get::<_, i64>(0)?,
                "item_name": row.get::<_, String>(1)?,
                "total_qty": row.get::<_, f64>(2)?,
                "total_amount": row.get::<_, f64>(3)?,
            }))
        })
        .map_err(|e| e.to_string())?;

    let items: Vec<Value> = rows.filter_map(|r| r.ok()).collect();
    Ok(json!({
        "from_date": from_date,
        "to_date": to_date,
        "items": items,
    }))
}

#[tauri::command]
pub fn slow_fast_items(
    state: State<'_, DbState>,
    from_date: String,
    to_date: String,
    threshold: Option<i64>,
) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;
    let threshold = threshold.unwrap_or(10);

    let sql = "
        SELECT sii.item_id, i.name as item_name,
               SUM(CAST(sii.quantity_total AS REAL)) as total_qty,
               SUM(CAST(sii.amount AS REAL)) as total_amount,
               AVG(CAST(sii.rate AS REAL)) as avg_rate
        FROM sale_invoice_items sii
        JOIN sale_invoices si ON si.id = sii.invoice_id
        JOIN items i ON i.id = sii.item_id
        WHERE si.invoice_date BETWEEN ?1 AND ?2 AND si.is_cancelled = 0
        GROUP BY sii.item_id
        ORDER BY total_qty
    ";

    let mut stmt = conn.prepare(sql).map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map(rusqlite::params![from_date, to_date], |row| {
            let item_id: i64 = row.get(0)?;
            let item_name: String = row.get(1)?;
            let total_qty: f64 = row.get(2)?;
            let total_amount: f64 = row.get(3)?;
            let avg_rate: f64 = row.get(4)?;

            Ok((item_id, item_name, total_qty, total_amount, avg_rate))
        })
        .map_err(|e| e.to_string())?;

    let mut slow_items: Vec<Value> = Vec::new();
    let mut fast_items: Vec<Value> = Vec::new();

    for row in rows.flatten() {
        let (item_id, item_name, total_qty, total_amount, avg_rate) = row;
        if total_qty < threshold as f64 {
            slow_items.push(json!({
                "item_id": item_id,
                "item_name": item_name,
                "total_qty": total_qty,
                "total_amount": total_amount,
                "avg_rate": avg_rate,
            }));
        } else if total_qty >= (threshold * 3) as f64 {
            fast_items.push(json!({
                "item_id": item_id,
                "item_name": item_name,
                "total_qty": total_qty,
                "total_amount": total_amount,
                "avg_rate": avg_rate,
            }));
        }
    }

    Ok(json!({
        "slow_items": slow_items,
        "fast_items": fast_items,
    }))
}

#[tauri::command]
pub fn stock_aging(state: State<'_, DbState>) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let sql = "
        SELECT i.name as item_name, b.batch_no, b.expiry_date,
               CAST(b.quantity AS REAL) as quantity,
               CAST(julianday(b.expiry_date) - julianday('now') AS INTEGER) as days_until_expiry
        FROM batches b
        JOIN items i ON i.id = b.item_id
        WHERE b.is_active = 1 AND CAST(b.quantity AS REAL) > 0
        ORDER BY b.expiry_date
    ";

    let mut stmt = conn.prepare(sql).map_err(|e| e.to_string())?;
    let rows = stmt
        .query_map([], |row| {
            Ok(json!({
                "item_name": row.get::<_, String>(0)?,
                "batch_no": row.get::<_, String>(1)?,
                "expiry_date": row.get::<_, Option<String>>(2)?,
                "quantity": row.get::<_, f64>(3)?,
                "days_until_expiry": row.get::<_, Option<i64>>(4)?,
            }))
        })
        .map_err(|e| e.to_string())?;

    let mut expired: Vec<Value> = Vec::new();
    let mut critical: Vec<Value> = Vec::new();
    let mut warning: Vec<Value> = Vec::new();
    let mut good: Vec<Value> = Vec::new();

    for entry in rows.flatten() {
        let days = entry["days_until_expiry"].as_i64().unwrap_or(i64::MAX);
        if days <= 0 {
            expired.push(entry);
        } else if days <= 30 {
            critical.push(entry);
        } else if days <= 90 {
            warning.push(entry);
        } else {
            good.push(entry);
        }
    }

    Ok(json!({
        "expired": expired,
        "critical": critical,
        "warning": warning,
        "good": good,
    }))
}

#[tauri::command]
pub fn purchase_analysis(
    state: State<'_, DbState>,
    from_date: String,
    to_date: String,
    party_id: Option<i64>,
) -> Result<Value, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    let mut sql = String::from(
        "SELECT pi.party_id, pi.party_name,
                COUNT(DISTINCT pi.id) as total_purchases,
                SUM(CAST(pii.quantity AS REAL)) as total_qty,
                SUM(CAST(pii.amount AS REAL)) as total_amount
         FROM purchase_invoices pi
         JOIN purchase_invoice_items pii ON pii.invoice_id = pi.id
         WHERE pi.invoice_date BETWEEN ?1 AND ?2 AND pi.is_cancelled = 0"
    );

    if party_id.is_some() {
        sql.push_str(" AND pi.party_id = ?3");
    }

    sql.push_str(" GROUP BY pi.party_id ORDER BY total_amount DESC");

    let mut stmt = conn.prepare(&sql).map_err(|e| e.to_string())?;

    let rows: Vec<Value> = if let Some(pid) = party_id {
        stmt.query_map(rusqlite::params![from_date, to_date, pid], |row| {
            Ok(json!({
                "party_id": row.get::<_, i64>(0)?,
                "party_name": row.get::<_, String>(1)?,
                "total_purchases": row.get::<_, i64>(2)?,
                "total_qty": row.get::<_, f64>(3)?,
                "total_amount": row.get::<_, f64>(4)?,
            }))
        })
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect()
    } else {
        stmt.query_map(rusqlite::params![from_date, to_date], |row| {
            Ok(json!({
                "party_id": row.get::<_, i64>(0)?,
                "party_name": row.get::<_, String>(1)?,
                "total_purchases": row.get::<_, i64>(2)?,
                "total_qty": row.get::<_, f64>(3)?,
                "total_amount": row.get::<_, f64>(4)?,
            }))
        })
        .map_err(|e| e.to_string())?
        .filter_map(|r| r.ok())
        .collect()
    };

    let total_purchases: i64 = rows.iter().map(|r| r["total_purchases"].as_i64().unwrap_or(0)).sum();
    let total_qty: f64 = rows.iter().filter_map(|r| r["total_qty"].as_f64()).sum();
    let total_amount: f64 = rows.iter().filter_map(|r| r["total_amount"].as_f64()).sum();

    Ok(json!({
        "from_date": from_date,
        "to_date": to_date,
        "analyses": rows,
        "summary": {
            "total_purchases": total_purchases,
            "total_qty": total_qty,
            "total_amount": total_amount,
        },
    }))
}
