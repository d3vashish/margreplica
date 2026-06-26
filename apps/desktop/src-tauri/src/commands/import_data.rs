use crate::db::DbState;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use tauri::State;

use crate::imports::csv::{ImportPreviewRow, ImportResult, ImportType};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ImportSource {
    #[serde(rename = "marg-csv")]
    MargCsv,
    #[serde(rename = "marg-dfr")]
    MargDfr,
    #[serde(rename = "micro-dbf")]
    MicroDbf,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ImportDataType {
    #[serde(rename = "party-master")]
    PartyMaster,
    #[serde(rename = "item-master")]
    ItemMaster,
    #[serde(rename = "stock")]
    Stock,
    #[serde(rename = "pending-bills")]
    PendingBills,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PreviewRequest {
    pub source: ImportSource,
    pub data_type: ImportDataType,
    pub file_path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PreviewResponse {
    pub rows: Vec<PreviewRow>,
    pub total_rows: usize,
    pub headers: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PreviewRow {
    pub source_data: HashMap<String, String>,
    pub mapped_data: HashMap<String, String>,
    pub is_valid: bool,
    pub errors: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ImportRequest {
    pub source: ImportSource,
    pub data_type: ImportDataType,
    pub file_path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ImportResponse {
    pub imported: usize,
    pub skipped: usize,
    pub total: usize,
    pub errors: Vec<String>,
}

fn data_type_to_import_type(data_type: &ImportDataType) -> ImportType {
    match data_type {
        ImportDataType::PartyMaster => ImportType::PartyMaster,
        ImportDataType::ItemMaster => ImportType::ItemMaster,
        ImportDataType::Stock => ImportType::Stock,
        ImportDataType::PendingBills => ImportType::PendingBills,
    }
}

fn default_headers_for_type(data_type: &ImportDataType) -> Vec<String> {
    match data_type {
        ImportDataType::PartyMaster => vec![
            "Party Name".into(),
            "Party Group".into(),
            "Address".into(),
            "City".into(),
            "State".into(),
            "Pincode".into(),
            "Phone".into(),
            "Mobile".into(),
            "Email".into(),
            "GSTIN".into(),
            "PAN".into(),
            "Balance".into(),
            "Credit Limit".into(),
            "Credit Days".into(),
        ],
        ImportDataType::ItemMaster => vec![
            "Item Name".into(),
            "Item Code".into(),
            "HSN Code".into(),
            "Unit".into(),
            "Pack Size".into(),
            "Category".into(),
            "Manufacturer".into(),
            "GST Rate".into(),
            "MRP".into(),
            "Purchase Rate".into(),
            "Sale Rate".into(),
            "Reorder Level".into(),
        ],
        ImportDataType::Stock => vec![
            "Item Name".into(),
            "Item Code".into(),
            "Batch No".into(),
            "Mfg Date".into(),
            "Expiry Date".into(),
            "Qty".into(),
            "Purchase Rate".into(),
            "MRP".into(),
            "Godown".into(),
        ],
        ImportDataType::PendingBills => vec![
            "Bill No".into(),
            "Bill Date".into(),
            "Party Name".into(),
            "Party Code".into(),
            "Bill Amount".into(),
            "Pending Amount".into(),
            "Due Days".into(),
        ],
    }
}

fn read_csv_headers(file_path: &str) -> Result<Vec<String>, String> {
    let mut rdr = csv::ReaderBuilder::new()
        .has_headers(true)
        .from_path(file_path)
        .map_err(|e| format!("Failed to open file: {e}"))?;

    let headers: Vec<String> = rdr
        .headers()
        .map_err(|e| format!("Failed to read headers: {e}"))?
        .iter()
        .map(|h| h.to_string())
        .collect();

    Ok(headers)
}

fn preview_rows_to_response(
    rows: Vec<ImportPreviewRow>,
    total_rows: usize,
    headers: Vec<String>,
) -> PreviewResponse {
    let rows: Vec<PreviewRow> = rows
        .into_iter()
        .take(10)
        .map(|r| PreviewRow {
            source_data: r.source_data,
            mapped_data: r.mapped_data,
            is_valid: r.validation_errors.is_empty(),
            errors: r.validation_errors,
        })
        .collect();

    PreviewResponse {
        rows,
        total_rows,
        headers,
    }
}

fn result_to_response(result: ImportResult, total: usize) -> ImportResponse {
    ImportResponse {
        imported: result.imported,
        skipped: result.skipped,
        total,
        errors: result.errors,
    }
}

#[tauri::command]
pub fn preview_import(request: PreviewRequest) -> Result<PreviewResponse, String> {
    match &request.source {
        ImportSource::MargCsv => {
            let import_type = data_type_to_import_type(&request.data_type);
            let rows = crate::imports::csv::parse_marg_csv(&request.file_path, &import_type)?;
            let total_rows = rows.len();
            let headers = read_csv_headers(&request.file_path)?;
            Ok(preview_rows_to_response(rows, total_rows, headers))
        }
        ImportSource::MargDfr => {
            let import_type = data_type_to_import_type(&request.data_type);
            let rows =
                crate::imports::dfr::parse_dfr_or_csv(&request.file_path, &import_type)?;
            let total_rows = rows.len();
            let headers = default_headers_for_type(&request.data_type);
            Ok(preview_rows_to_response(rows, total_rows, headers))
        }
        ImportSource::MicroDbf => {
            let import_type = data_type_to_import_type(&request.data_type);
            let rows = crate::imports::micro::parse_dbf(&request.file_path, &import_type)?;
            let total_rows = rows.len();
            let headers = default_headers_for_type(&request.data_type);
            Ok(preview_rows_to_response(rows, total_rows, headers))
        }
    }
}

#[tauri::command]
pub fn execute_import(
    state: State<'_, DbState>,
    request: ImportRequest,
) -> Result<ImportResponse, String> {
    let conn = state.conn.lock().map_err(|e| e.to_string())?;

    match &request.source {
        ImportSource::MargCsv => {
            let import_type = data_type_to_import_type(&request.data_type);
            let rows = crate::imports::csv::parse_marg_csv(&request.file_path, &import_type)?;
            let total = rows.len();
            let result =
                crate::imports::csv::import_csv_data(&conn, &request.file_path, &import_type)?;
            Ok(result_to_response(result, total))
        }
        ImportSource::MargDfr => {
            let import_type = data_type_to_import_type(&request.data_type);
            let rows =
                crate::imports::dfr::parse_dfr_or_csv(&request.file_path, &import_type)?;
            let total = rows.len();
            let result =
                crate::imports::dfr::import_dfr_or_csv(&conn, &request.file_path, &import_type)?;
            Ok(result_to_response(result, total))
        }
        ImportSource::MicroDbf => {
            let import_type = data_type_to_import_type(&request.data_type);
            let rows = crate::imports::micro::parse_dbf(&request.file_path, &import_type)?;
            let total = rows.len();
            let result =
                crate::imports::micro::import_dbf_data(&conn, &request.file_path, &import_type)?;
            Ok(result_to_response(result, total))
        }
    }
}
