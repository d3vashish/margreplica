use serde::{Deserialize, Serialize};

// ── Company Settings ───────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CompanySettings {
    pub id: i64,
    pub name: String,
    pub address: Option<String>,
    pub phone: Option<String>,
    pub branch_code: Option<String>,
    pub fax: Option<String>,
    pub website: Option<String>,
    pub email: Option<String>,
    pub country: Option<String>,
    pub state_code: Option<String>,
    pub business_type: Option<String>,
    pub billing_selection: Option<String>,
    pub working_style: Option<String>,
    pub date_type: Option<String>,
    pub gstin: Option<String>,
    pub vat_no: Option<String>,
    pub vat_expiry: Option<String>,
    pub drug_license_no: Option<String>,
    pub drug_license_expiry: Option<String>,
    pub mfg_license_no: Option<String>,
    pub local_sales_tax_no: Option<String>,
    pub service_tax_no: Option<String>,
    pub food_license: Option<String>,
    pub food_license_expiry: Option<String>,
    pub jurisdiction_city: Option<String>,
    pub company_category: Option<String>,
    pub tax_structure: Option<String>,
    pub valuation_method: Option<String>,
    pub financial_year: Option<String>,
    pub data_directory: Option<String>,
}

// ── Items ──────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Item {
    pub id: i64,
    pub code: Option<String>,
    pub name: String,
    pub hsn_code: Option<String>,
    pub unit: Option<String>,
    pub pack_size: Option<String>,
    pub category: Option<String>,
    pub manufacturer: Option<String>,
    pub salt_group: Option<String>,
    pub gst_rate: Option<String>,
    pub mrp: Option<String>,
    pub purchase_rate: Option<String>,
    pub sale_rate: Option<String>,
    pub schedule: Option<String>,
    pub min_reorder: Option<String>,
    pub batch_required: Option<bool>,
    pub expiry_required: Option<bool>,
    pub is_active: Option<bool>,
}

// ── Parties ────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Party {
    pub id: i64,
    #[serde(rename = "type")]
    pub party_type: String,
    pub name: String,
    pub code: Option<String>,
    pub gstin: Option<String>,
    pub address: Option<String>,
    pub phone: Option<String>,
    pub mobile: Option<String>,
    pub email: Option<String>,
    pub ledger_group: Option<String>,
    pub opening_balance: Option<String>,
    pub credit_limit: Option<String>,
    pub credit_days: Option<i64>,
    pub is_active: Option<bool>,
}

// ── Doctors ────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Doctor {
    pub id: i64,
    pub name: String,
    pub qualification: Option<String>,
    pub speciality: Option<String>,
    pub reg_no: Option<String>,
    pub phone: Option<String>,
    pub address: Option<String>,
}

// ── Units ──────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Unit {
    pub id: i64,
    pub name: String,
    pub abbreviation: Option<String>,
}

// ── Routes ─────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Route {
    pub id: i64,
    pub route_code: Option<String>,
    pub route_name: String,
    pub area_name: Option<String>,
    pub salesman_name: Option<String>,
    pub default_discount: Option<String>,
    pub is_active: Option<bool>,
}

// ── Salesmen ───────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Salesman {
    pub id: i64,
    pub salesman_code: Option<String>,
    pub salesman_name: String,
    pub address: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub commission: Option<String>,
    pub assigned_routes: Option<String>,
    pub joining_date: Option<String>,
    pub is_active: Option<bool>,
}

// ── Godowns ────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Godown {
    pub id: i64,
    pub godown_code: Option<String>,
    pub godown_name: String,
    pub address: Option<String>,
    pub contact_person: Option<String>,
    pub phone: Option<String>,
    #[serde(rename = "type")]
    pub godown_type: Option<String>,
    pub is_active: Option<bool>,
}

// ── HSN Codes ──────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HsnCode {
    pub id: i64,
    pub code: String,
    pub description: Option<String>,
    pub gst_rate: Option<String>,
}

// ── Stock ──────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StockItem {
    pub item_id: i64,
    pub code: Option<String>,
    pub name: String,
    pub unit: Option<String>,
    pub balance: String,
    pub min_reorder: Option<String>,
    pub mrp: Option<String>,
    pub purchase_rate: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StockBatch {
    pub id: i64,
    pub item_id: i64,
    pub item_code: Option<String>,
    pub item_name: Option<String>,
    pub batch_no: Option<String>,
    pub mfg_date: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity: Option<String>,
    pub purchase_rate: Option<String>,
    pub mrp: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StockLedgerRow {
    pub txn_date: String,
    pub ref_type: Option<String>,
    pub qty_in: String,
    pub qty_out: String,
    pub rate: Option<String>,
    pub value: Option<String>,
    pub item_name: Option<String>,
    pub running_balance: String,
}

// ── Ledgers ────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Ledger {
    pub id: i64,
    pub name: String,
    pub code: Option<String>,
    pub group_name: Option<String>,
    #[serde(rename = "type")]
    pub ledger_type: Option<String>,
    pub opening_balance: Option<String>,
}

// ── Sale Invoices ──────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaleBillHeader {
    pub id: i64,
    pub bill_no: Option<String>,
    pub bill_date: String,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub doctor_name: Option<String>,
    pub subtotal: String,
    pub discount: String,
    pub gst_amount: String,
    pub round_off: String,
    pub total: String,
    pub status: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaleBillDetail {
    pub header: SaleBillHeader,
    pub items: Vec<SaleBillItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaleBillItem {
    pub id: i64,
    pub bill_id: i64,
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity: String,
    pub rate: String,
    pub discount: String,
    pub gst_rate: String,
    pub gst_amount: String,
    pub amount: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct SaleBillInput {
    pub bill_date: String,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub doctor_name: Option<String>,
    pub subtotal: String,
    pub discount: String,
    pub gst_amount: String,
    pub round_off: String,
    pub total: String,
    pub items: Vec<SaleBillItemInput>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct SaleBillItemInput {
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity: String,
    pub rate: String,
    pub discount: String,
    pub gst_rate: String,
    pub gst_amount: String,
    pub amount: String,
}

// ── Purchase Invoices ──────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PurchaseBillHeader {
    pub id: i64,
    pub bill_no: Option<String>,
    pub bill_date: String,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub supplier_inv_no: Option<String>,
    pub subtotal: String,
    pub discount: String,
    pub gst_amount: String,
    pub round_off: String,
    pub total: String,
    pub status: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PurchaseBillDetail {
    pub header: PurchaseBillHeader,
    pub items: Vec<PurchaseBillItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PurchaseBillItem {
    pub id: i64,
    pub bill_id: i64,
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity: String,
    pub rate: String,
    pub discount: String,
    pub gst_rate: String,
    pub gst_amount: String,
    pub amount: String,
}

#[derive(Debug, Clone, Deserialize)]
pub struct PurchaseBillInput {
    pub bill_date: String,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub supplier_inv_no: Option<String>,
    pub subtotal: String,
    pub discount: String,
    pub gst_amount: String,
    pub round_off: String,
    pub total: String,
    pub items: Vec<PurchaseBillItemInput>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct PurchaseBillItemInput {
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity: String,
    pub rate: String,
    pub discount: String,
    pub gst_rate: String,
    pub gst_amount: String,
    pub amount: String,
}

// ── Returns ────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaleReturnHeader {
    pub id: i64,
    pub return_no: Option<String>,
    pub return_date: String,
    pub bill_id: Option<i64>,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub subtotal: String,
    pub gst_amount: String,
    pub total: String,
    pub status: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaleReturnDetail {
    pub header: SaleReturnHeader,
    pub items: Vec<SaleReturnItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaleReturnItem {
    pub id: i64,
    pub return_id: i64,
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity: String,
    pub rate: String,
    pub gst_rate: String,
    pub gst_amount: String,
    pub amount: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaleReturnInput {
    pub return_date: String,
    pub bill_id: Option<i64>,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub subtotal: String,
    pub gst_amount: String,
    pub total: String,
    pub reason: Option<String>,
    pub items: Vec<SaleReturnItemInput>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaleReturnItemInput {
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity: String,
    pub rate: String,
    pub gst_rate: String,
    pub gst_amount: String,
    pub amount: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PurchaseReturnHeader {
    pub id: i64,
    pub return_no: Option<String>,
    pub return_date: String,
    pub bill_id: Option<i64>,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub subtotal: String,
    pub gst_amount: String,
    pub total: String,
    pub status: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PurchaseReturnDetail {
    pub header: PurchaseReturnHeader,
    pub items: Vec<PurchaseReturnItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PurchaseReturnItem {
    pub id: i64,
    pub return_id: i64,
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity: String,
    pub rate: String,
    pub gst_rate: String,
    pub gst_amount: String,
    pub amount: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PurchaseReturnInput {
    pub return_date: String,
    pub bill_id: Option<i64>,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub subtotal: String,
    pub gst_amount: String,
    pub total: String,
    pub reason: Option<String>,
    pub items: Vec<PurchaseReturnItemInput>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PurchaseReturnItemInput {
    pub item_id: Option<i64>,
    pub item_name: Option<String>,
    pub batch_no: Option<String>,
    pub expiry_date: Option<String>,
    pub quantity: String,
    pub rate: String,
    pub gst_rate: String,
    pub gst_amount: String,
    pub amount: String,
}

// ── Vouchers ───────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VoucherHeader {
    pub id: i64,
    pub voucher_type: String,
    pub voucher_no: Option<String>,
    pub voucher_date: String,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub narration: Option<String>,
    pub total: String,
    pub status: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VoucherDetail {
    pub header: VoucherHeader,
    pub items: Vec<VoucherItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VoucherItem {
    pub id: i64,
    pub voucher_id: i64,
    pub ledger_id: Option<i64>,
    pub ledger_name: Option<String>,
    pub debit: String,
    pub credit: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VoucherInput {
    pub voucher_type: String,
    pub voucher_date: String,
    pub party_id: Option<i64>,
    pub party_name: Option<String>,
    pub narration: Option<String>,
    pub total: String,
    pub items: Vec<VoucherItemInput>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VoucherItemInput {
    pub ledger_id: Option<i64>,
    pub ledger_name: Option<String>,
    pub debit: String,
    pub credit: String,
}

// ── GST Entries ────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GstEntry {
    pub id: i64,
    pub entry_date: String,
    pub ref_type: String,
    pub ref_id: i64,
    pub party_id: Option<i64>,
    pub party_gstin: Option<String>,
    pub place_of_supply: Option<String>,
    pub supply_type: Option<String>,
    pub hsn_code: Option<String>,
    pub taxable_value: String,
    pub gst_rate: String,
    pub cgst_amount: String,
    pub sgst_amount: String,
    pub igst_amount: String,
    pub cess_amount: String,
    pub total_gst: String,
    pub invoice_value: String,
    pub filing_period: Option<String>,
    pub is_reverse_charge: Option<bool>,
}

// ── Ledger Entries ─────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LedgerEntry {
    pub id: i64,
    pub entry_date: String,
    pub ledger_name: String,
    pub ledger_group: Option<String>,
    pub ref_type: Option<String>,
    pub ref_id: Option<i64>,
    pub debit: String,
    pub credit: String,
    pub narration: Option<String>,
}

// ── Company ────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Company {
    pub id: i64,
    pub name: String,
    pub address: Option<String>,
    pub city: Option<String>,
    pub state: Option<String>,
    pub pincode: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub gstin: Option<String>,
    pub pan: Option<String>,
    pub drug_license: Option<String>,
    pub fssai_license: Option<String>,
    pub financial_year: Option<String>,
    pub is_active: Option<bool>,
}

// ── Stock FIFO / Summary ───────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FifoConsumeResult {
    pub batch_id: i64,
    pub batch_no: Option<String>,
    pub qty_consumed: f64,
    pub rate: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StockSummary {
    pub total_items: i64,
    pub total_batches: i64,
    pub total_stock_value: f64,
    pub items_below_reorder: i64,
    pub items_expired: i64,
}

// ── Manufacturers ──────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Manufacturer {
    pub id: i64,
    pub code: Option<String>,
    pub name: String,
    pub address: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub is_active: Option<bool>,
}

// ── Salt Groups ────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaltGroup {
    pub id: i64,
    pub code: Option<String>,
    pub name: String,
    pub description: Option<String>,
    pub is_active: Option<bool>,
}

// ── Drug Schedules ─────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DrugSchedule {
    pub id: i64,
    pub code: String,
    pub name: Option<String>,
    pub description: Option<String>,
    pub is_active: Option<bool>,
}

// ── Employees ──────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Employee {
    pub id: i64,
    pub code: Option<String>,
    pub name: String,
    pub department: Option<String>,
    pub designation: Option<String>,
    pub pan: Option<String>,
    pub bank_name: Option<String>,
    pub bank_account: Option<String>,
    pub bank_ifsc: Option<String>,
    pub salary: Option<String>,
    pub pf_number: Option<String>,
    pub esi_number: Option<String>,
    pub address: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub joining_date: Option<String>,
    pub is_active: Option<bool>,
}

// ── TDS Rates ──────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TdsRate {
    pub id: i64,
    pub section: String,
    pub nature: Option<String>,
    pub rate: String,
    pub threshold: Option<String>,
    pub is_active: Option<bool>,
}

// ── Breakage / Expiry ──────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BreakageExpiryEntry {
    pub id: i64,
    pub entry_date: String,
    #[serde(rename = "type")]
    pub entry_type: String,
    pub item_id: i64,
    pub batch_id: Option<i64>,
    pub batch_no: Option<String>,
    pub quantity: String,
    pub rate: Option<String>,
    pub amount: Option<String>,
    pub reason: Option<String>,
    pub ref_invoice_id: Option<i64>,
    pub ref_type: Option<String>,
    pub location: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BreakageExpiryInput {
    pub entry_date: String,
    pub entry_type: String,
    pub item_id: i64,
    pub batch_id: Option<i64>,
    pub batch_no: Option<String>,
    pub quantity: String,
    pub rate: Option<String>,
    pub reason: Option<String>,
    pub ref_invoice_id: Option<i64>,
    pub ref_type: Option<String>,
    pub location: Option<String>,
}
