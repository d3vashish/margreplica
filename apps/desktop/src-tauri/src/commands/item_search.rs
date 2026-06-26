use crate::db::DbState;
use rusqlite::params;

#[derive(Debug, serde::Serialize)]
pub struct ItemSearchResult {
    pub id: i64,
    pub name: String,
    pub pack: String,
    pub mfg_short_code: String,
    pub mrp: String,
    pub stock: i64,
    pub shelf_location: String,
    pub barcode_alias: String,
    pub min_stock_level: i64,
    pub drug_contents: String,
    pub box_pack: i64,
}

#[derive(Debug, serde::Serialize)]
pub struct ItemSearchResponse {
    pub results: Vec<ItemSearchResult>,
    pub search_mode: String,
    pub total: usize,
}

#[derive(Debug, serde::Serialize)]
pub struct ItemBatch {
    pub batch_no: String,
    pub quantity: i64,
    pub mrp: String,
    pub selling_rate: String,
    pub purchase_rate: String,
    pub expiry_date: String,
    pub batch_stock: i64,
    pub prod_stock: i64,
    pub supplier_name: String,
    pub shelf: String,
}

#[tauri::command]
pub fn search_items(query: String, state: tauri::State<DbState>) -> Result<ItemSearchResponse, String> {
    let conn = state.conn.lock().unwrap();
    let q_upper = query.to_uppercase();
    
    // Priority 1: Barcode alias
    let mut stmt = conn.prepare(r#"
        SELECT 
            i.id, i.name, COALESCE(i.pack_size, '') as pack, COALESCE(i.mrp, '') as mrp,
            COALESCE(m.short_code, '') as mfg_short_code,
            COALESCE(i.shelf_location, '') as shelf_location,
            COALESCE(i.barcode_alias, '') as barcode_alias,
            i.min_stock_level,
            COALESCE(i.drug_contents, '') as drug_contents,
            i.box_pack,
            COALESCE((
                SELECT SUM(b.quantity) 
                FROM batches b 
                WHERE b.item_id = i.id AND b.quantity > 0
            ), 0) as stock
        FROM items i
        LEFT JOIN manufacturers m ON i.mfg_id = m.id
        WHERE UPPER(i.barcode_alias) = ?1
        ORDER BY i.name ASC
    "#).map_err(|e| e.to_string())?;

    let mut results = execute_search(&mut stmt, &[&q_upper])?;
    if !results.is_empty() {
        return Ok(ItemSearchResponse { total: results.len(), results, search_mode: "barcode".into() });
    }

    // Priority 2: Numeric ID
    if q_upper.chars().all(char::is_numeric) {
        if let Ok(id_val) = q_upper.parse::<i64>() {
            let mut stmt = conn.prepare(r#"
                SELECT 
                    i.id, i.name, COALESCE(i.pack_size, '') as pack, COALESCE(i.mrp, '') as mrp,
                    COALESCE(m.short_code, '') as mfg_short_code,
                    COALESCE(i.shelf_location, '') as shelf_location,
                    COALESCE(i.barcode_alias, '') as barcode_alias,
                    i.min_stock_level,
                    COALESCE(i.drug_contents, '') as drug_contents,
                    i.box_pack,
                    COALESCE((
                        SELECT SUM(b.quantity) 
                        FROM batches b 
                        WHERE b.item_id = i.id AND b.quantity > 0
                    ), 0) as stock
                FROM items i
                LEFT JOIN manufacturers m ON i.mfg_id = m.id
                WHERE i.id = ?1
                ORDER BY i.name ASC
            "#).map_err(|e| e.to_string())?;

            results = execute_search(&mut stmt, &[&id_val])?;
            if !results.is_empty() {
                return Ok(ItemSearchResponse { total: results.len(), results, search_mode: "id".into() });
            }
        }
    }

    // Priority 3: Manufacturer short_code filter
    if q_upper.len() >= 2 && q_upper.len() <= 4 && q_upper.chars().all(char::is_alphabetic) {
        let count: i64 = conn.query_row(
            "SELECT COUNT(*) FROM manufacturers WHERE short_code = ?1",
            params![&q_upper],
            |row| row.get(0),
        ).unwrap_or(0);
        
        if count > 0 {
            let mut stmt = conn.prepare(r#"
                SELECT 
                    i.id, i.name, COALESCE(i.pack_size, '') as pack, COALESCE(i.mrp, '') as mrp,
                    COALESCE(m.short_code, '') as mfg_short_code,
                    COALESCE(i.shelf_location, '') as shelf_location,
                    COALESCE(i.barcode_alias, '') as barcode_alias,
                    i.min_stock_level,
                    COALESCE(i.drug_contents, '') as drug_contents,
                    i.box_pack,
                    COALESCE((
                        SELECT SUM(b.quantity) 
                        FROM batches b 
                        WHERE b.item_id = i.id AND b.quantity > 0
                    ), 0) as stock
                FROM items i
                LEFT JOIN manufacturers m ON i.mfg_id = m.id
                WHERE m.short_code = ?1
                ORDER BY i.name ASC
            "#).map_err(|e| e.to_string())?;

            results = execute_search(&mut stmt, &[&q_upper])?;
            return Ok(ItemSearchResponse { total: results.len(), results, search_mode: "mfg_filter".into() });
        }
    }

    // Priority 4: Name prefix
    let prefix = format!("{}%", q_upper);
    let mut stmt = conn.prepare(r#"
        SELECT 
            i.id, i.name, COALESCE(i.pack_size, '') as pack, COALESCE(i.mrp, '') as mrp,
            COALESCE(m.short_code, '') as mfg_short_code,
            COALESCE(i.shelf_location, '') as shelf_location,
            COALESCE(i.barcode_alias, '') as barcode_alias,
            i.min_stock_level,
            COALESCE(i.drug_contents, '') as drug_contents,
            i.box_pack,
            COALESCE((
                SELECT SUM(b.quantity) 
                FROM batches b 
                WHERE b.item_id = i.id AND b.quantity > 0
            ), 0) as stock
        FROM items i
        LEFT JOIN manufacturers m ON i.mfg_id = m.id
        WHERE UPPER(i.name) LIKE ?1
        ORDER BY i.name ASC
        LIMIT 50
    "#).map_err(|e| e.to_string())?;

    results = execute_search(&mut stmt, &[&prefix])?;
    if !results.is_empty() {
        return Ok(ItemSearchResponse { total: results.len(), results, search_mode: "name".into() });
    }

    // Priority 5: Name contains
    let contains = format!("%{}%", q_upper);
    let mut stmt = conn.prepare(r#"
        SELECT 
            i.id, i.name, COALESCE(i.pack_size, '') as pack, COALESCE(i.mrp, '') as mrp,
            COALESCE(m.short_code, '') as mfg_short_code,
            COALESCE(i.shelf_location, '') as shelf_location,
            COALESCE(i.barcode_alias, '') as barcode_alias,
            i.min_stock_level,
            COALESCE(i.drug_contents, '') as drug_contents,
            i.box_pack,
            COALESCE((
                SELECT SUM(b.quantity) 
                FROM batches b 
                WHERE b.item_id = i.id AND b.quantity > 0
            ), 0) as stock
        FROM items i
        LEFT JOIN manufacturers m ON i.mfg_id = m.id
        WHERE UPPER(i.name) LIKE ?1
        ORDER BY i.name ASC
        LIMIT 50
    "#).map_err(|e| e.to_string())?;

    results = execute_search(&mut stmt, &[&contains])?;
    Ok(ItemSearchResponse { total: results.len(), results, search_mode: "name".into() })
}

fn execute_search(stmt: &mut rusqlite::Statement, params: &[&dyn rusqlite::ToSql]) -> Result<Vec<ItemSearchResult>, String> {
    let rows = stmt.query_map(params, |row| {
        Ok(ItemSearchResult {
            id: row.get(0)?,
            name: row.get(1)?,
            pack: row.get(2)?,
            mrp: row.get(3)?,
            mfg_short_code: row.get(4)?,
            shelf_location: row.get(5)?,
            barcode_alias: row.get(6)?,
            min_stock_level: row.get(7)?,
            drug_contents: row.get(8)?,
            box_pack: row.get(9)?,
            stock: row.get(10)?,
        })
    }).map_err(|e| e.to_string())?;

    let mut results = Vec::new();
    for r in rows {
        results.push(r.map_err(|e| e.to_string())?);
    }
    Ok(results)
}

#[tauri::command]
pub fn get_item_batches(item_id: i64, state: tauri::State<DbState>) -> Result<Vec<ItemBatch>, String> {
    let conn = state.conn.lock().unwrap();
    let mut stmt = conn.prepare(r#"
        SELECT 
            b.batch_no, b.quantity, COALESCE(b.mrp, '') as mrp, 
            COALESCE(b.sale_rate, '') as selling_rate, 
            COALESCE(b.purchase_rate, '') as purchase_rate,
            COALESCE(b.expiry_date, '') as expiry_date,
            '' as supplier_name,
            COALESCE(i.shelf_location, '') as shelf,
            (SELECT SUM(quantity) FROM batches WHERE item_id = ?1 AND quantity > 0) as prod_stock
        FROM batches b
        LEFT JOIN items i ON b.item_id = i.id
        WHERE b.item_id = ?1 AND b.quantity > 0
        ORDER BY b.expiry_date ASC
    "#).map_err(|e| e.to_string())?;

    let rows = stmt.query_map(params![item_id], |row| {
        Ok(ItemBatch {
            batch_no: row.get(0)?,
            quantity: row.get(1)?,
            mrp: row.get(2)?,
            selling_rate: row.get(3)?,
            purchase_rate: row.get(4)?,
            expiry_date: row.get(5)?,
            supplier_name: row.get(6)?,
            shelf: row.get(7)?,
            prod_stock: row.get(8)?,
            batch_stock: row.get(1)?,
        })
    }).map_err(|e| e.to_string())?;

    let mut results = Vec::new();
    for r in rows {
        results.push(r.map_err(|e| e.to_string())?);
    }
    Ok(results)
}
