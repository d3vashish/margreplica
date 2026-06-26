import { invokeCommand } from '@margreplica/utils'

// ── Types (unchanged — screens import these) ───

export interface ApiItem {
  id: number
  code: string | null
  name: string
  hsnCode: string | null
  unit: string | null
  packSize: string | null
  category: string | null
  manufacturer: string | null
  saltGroup: string | null
  gstRate: string | null
  mrp: string | null
  purchaseRate: string | null
  saleRate: string | null
  schedule: string | null
  minReorder: string | null
  batchRequired: boolean | null
  expiryRequired: boolean | null
  isActive: boolean | null
}

export interface ApiParty {
  id: number
  type: string
  name: string
  code: string | null
  gstin: string | null
  address: string | null
  phone: string | null
  mobile: string | null
  email: string | null
  ledgerGroup: string | null
  openingBalance: string | null
  creditLimit: string | null
  creditDays: number | null
  bankName: string | null
  bankAccount: string | null
  bankIfsc: string | null
  isActive: boolean | null
}

export interface ApiDoctor {
  id: number
  name: string
  qualification: string | null
  speciality: string | null
  regNo: string | null
  phone: string | null
  address: string | null
}

export interface ApiHsn {
  id: number
  code: string
  description: string | null
  gstRate: string | null
}

export interface ApiStockItem {
  item_id: number
  code: string | null
  name: string
  unit: string | null
  balance: string
  min_reorder: string | null
  mrp: string | null
  purchase_rate: string | null
}

export interface ApiStockBatch {
  id: number
  itemId: number
  itemCode: string | null
  itemName: string | null
  batchNo: string | null
  mfgDate: string | null
  expiryDate: string | null
  quantity: string | null
  purchaseRate: string | null
  mrp: string | null
}

export interface ApiStockLedgerRow {
  txn_date: string
  ref_type: string
  qty_in: string
  qty_out: string
  rate: string
  value: string
  item_name: string
  running_balance: string
}

export interface ApiLedger {
  id: number
  name: string
  code: string | null
  groupName: string | null
  type: string
  openingBalance: string | null
}

export interface ApiUnit {
  id: number
  name: string
  abbreviation: string | null
}

export interface ApiRoute {
  id: number
  routeCode: string | null
  routeName: string
  areaName: string | null
  salesmanName: string | null
  defaultDiscount: string | null
  isActive: boolean | null
}

export interface ApiSalesman {
  id: number
  salesmanCode: string | null
  salesmanName: string
  address: string | null
  phone: string | null
  email: string | null
  commission: string | null
  assignedRoutes: string | null
  joiningDate: string | null
  isActive: boolean | null
}

export interface ApiGodown {
  id: number
  godownCode: string | null
  godownName: string
  address: string | null
  contactPerson: string | null
  phone: string | null
  type: string | null
  isActive: boolean | null
}

export interface ApiManufacturer {
  id: number
  name: string
  short_code: string
  created_at: string
  updated_at: string
}

// ── Transaction types (from Rust) ──────────────

interface RustSaleBillHeader {
  id: number
  bill_no: string | null
  bill_date: string
  party_id: number | null
  party_name: string | null
  doctor_name: string | null
  subtotal: string
  discount: string
  gst_amount: string
  round_off: string
  total: string
  status: string
}

interface RustSaleBillItem {
  id: number
  bill_id: number
  item_id: number | null
  item_name: string | null
  batch_no: string | null
  expiry_date: string | null
  quantity: string
  rate: string
  discount: string
  gst_rate: string
  gst_amount: string
  amount: string
}

interface RustPurchaseBillHeader {
  id: number
  bill_no: string | null
  bill_date: string
  party_id: number | null
  party_name: string | null
  supplier_inv_no: string | null
  subtotal: string
  discount: string
  gst_amount: string
  round_off: string
  total: string
  status: string
}

interface RustPurchaseBillItem {
  id: number
  bill_id: number
  item_id: number | null
  item_name: string | null
  batch_no: string | null
  expiry_date: string | null
  quantity: string
  rate: string
  discount: string
  gst_rate: string
  gst_amount: string
  amount: string
}

interface RustVoucherHeader {
  id: number
  voucher_type: string
  voucher_no: string | null
  voucher_date: string
  party_id: number | null
  party_name: string | null
  narration: string | null
  total: string
  status: string
}

interface RustVoucherItem {
  id: number
  voucher_id: number
  ledger_id: number | null
  ledger_name: string | null
  debit: string
  credit: string
}

interface RustSaleReturnHeader {
  id: number
  return_no: string | null
  return_date: string
  bill_id: number | null
  party_id: number | null
  party_name: string | null
  subtotal: string
  gst_amount: string
  total: string
  status: string
}

interface RustSaleReturnItem {
  id: number
  return_id: number
  item_id: number | null
  item_name: string | null
  batch_no: string | null
  expiry_date: string | null
  quantity: string
  rate: string
  gst_rate: string
  gst_amount: string
  amount: string
}

interface RustPurchaseReturnHeader {
  id: number
  return_no: string | null
  return_date: string
  bill_id: number | null
  party_id: number | null
  party_name: string | null
  subtotal: string
  gst_amount: string
  total: string
  status: string
}

interface RustPurchaseReturnItem {
  id: number
  return_id: number
  item_id: number | null
  item_name: string | null
  batch_no: string | null
  expiry_date: string | null
  quantity: string
  rate: string
  gst_rate: string
  gst_amount: string
  amount: string
}

// ── New API Types ──────────────

export interface Manufacturer {
  id: number;
  name: string;
  shortCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface ItemSearchResult {
  id: number;
  name: string;
  pack: string;
  mfgShortCode: string;
  mrp: string;
  stock: number;
  shelfLocation: string;
  barcodeAlias: string;
  minStockLevel: number;
  drugContents: string;
  boxPack: number;
}

export interface ItemSearchResponse {
  results: ItemSearchResult[];
  searchMode: 'barcode' | 'id' | 'mfg_filter' | 'name';
  total: number;
}

export interface ItemBatch {
  batchNo: string;
  quantity: number;
  mrp: string;
  sellingRate: string;
  purchaseRate: string;
  expiryDate: string;
  batchStock: number;
  prodStock: number;
  supplierName: string;
  shelf: string;
}

export interface StockAdjustmentRecord {
  id: number;
  itemId: number;
  itemName: string;
  batchNo: string;
  qtyChange: number;
  qtyBefore: number;
  qtyAfter: number;
  reason: string;
  notes: string;
  userId: number;
  adjustedDate: string;
  createdAt: string;
}

// ── Mappers: Rust snake_case → TS camelCase ────

function mapItem(r: Record<string, unknown>): ApiItem {
  return {
    id: r.id as number,
    code: r.code as string | null,
    name: r.name as string,
    hsnCode: r.hsn_code as string | null,
    unit: r.unit as string | null,
    packSize: r.pack_size as string | null,
    category: r.category as string | null,
    manufacturer: r.manufacturer as string | null,
    saltGroup: r.salt_group as string | null,
    gstRate: r.gst_rate as string | null,
    mrp: r.mrp as string | null,
    purchaseRate: r.purchase_rate as string | null,
    saleRate: r.sale_rate as string | null,
    schedule: r.schedule as string | null,
    minReorder: r.min_reorder as string | null,
    batchRequired: r.batch_required !== null ? Boolean(r.batch_required) : null,
    expiryRequired: r.expiry_required !== null ? Boolean(r.expiry_required) : null,
    isActive: r.is_active !== null ? Boolean(r.is_active) : null,
  }
}

function mapParty(r: Record<string, unknown>): ApiParty {
  return {
    id: r.id as number,
    type: r.type as string,
    name: r.name as string,
    code: r.code as string | null,
    gstin: r.gstin as string | null,
    address: r.address as string | null,
    phone: r.phone as string | null,
    mobile: r.mobile as string | null,
    email: r.email as string | null,
    ledgerGroup: r.ledger_group as string | null,
    openingBalance: r.opening_balance as string | null,
    creditLimit: r.credit_limit as string | null,
    creditDays: r.credit_days as number | null,
    bankName: r.bank_name as string | null,
    bankAccount: r.bank_account as string | null,
    bankIfsc: r.bank_ifsc as string | null,
    isActive: r.is_active !== null ? Boolean(r.is_active) : null,
  }
}

function mapDoctor(r: Record<string, unknown>): ApiDoctor {
  return {
    id: r.id as number,
    name: r.name as string,
    qualification: r.qualification as string | null,
    speciality: r.speciality as string | null,
    regNo: r.reg_no as string | null,
    phone: r.phone as string | null,
    address: r.address as string | null,
  }
}

function mapUnit(r: Record<string, unknown>): ApiUnit {
  return {
    id: r.id as number,
    name: r.name as string,
    abbreviation: r.abbreviation as string | null,
  }
}

function mapRoute(r: Record<string, unknown>): ApiRoute {
  return {
    id: r.id as number,
    routeCode: r.route_code as string | null,
    routeName: r.route_name as string,
    areaName: r.area_name as string | null,
    salesmanName: r.salesman_name as string | null,
    defaultDiscount: r.default_discount as string | null,
    isActive: r.is_active !== null ? Boolean(r.is_active) : null,
  }
}

function mapSalesman(r: Record<string, unknown>): ApiSalesman {
  return {
    id: r.id as number,
    salesmanCode: r.salesman_code as string | null,
    salesmanName: r.salesman_name as string,
    address: r.address as string | null,
    phone: r.phone as string | null,
    email: r.email as string | null,
    commission: r.commission as string | null,
    assignedRoutes: r.assigned_routes as string | null,
    joiningDate: r.joining_date as string | null,
    isActive: r.is_active !== null ? Boolean(r.is_active) : null,
  }
}

function mapGodown(r: Record<string, unknown>): ApiGodown {
  return {
    id: r.id as number,
    godownCode: r.godown_code as string | null,
    godownName: r.godown_name as string,
    address: r.address as string | null,
    contactPerson: r.contact_person as string | null,
    phone: r.phone as string | null,
    type: r.type as string | null,
    isActive: r.is_active !== null ? Boolean(r.is_active) : null,
  }
}

function mapHsn(r: Record<string, unknown>): ApiHsn {
  return {
    id: r.id as number,
    code: r.code as string,
    description: r.description as string | null,
    gstRate: r.gst_rate as string | null,
  }
}

function mapSaleHeader(r: RustSaleBillHeader) {
  return {
    id: String(r.id),
    invoiceNo: r.bill_no || '',
    invoiceDate: r.bill_date,
    partyId: r.party_id || 0,
    partyName: r.party_name || '',
    doctorName: r.doctor_name || '',
    billType: 'sale',
    paymentMode: 'Cash',
    subtotal: r.subtotal,
    discountAmount: r.discount,
    gstAmount: r.gst_amount,
    roundOff: r.round_off,
    netAmount: r.total,
    createdAt: '',
    isCancelled: r.status === 'cancelled',
  }
}

function mapPurchaseHeader(r: RustPurchaseBillHeader) {
  return {
    id: String(r.id),
    entryNo: r.bill_no || '',
    supplierInvoiceNo: r.supplier_inv_no,
    invoiceDate: r.bill_date,
    partyId: r.party_id || 0,
    partyName: r.party_name || '',
    type: 'purchase',
    paymentMode: 'Cash',
    subtotal: r.subtotal,
    discountAmount: r.discount,
    gstAmount: r.gst_amount,
    netAmount: r.total,
    createdAt: '',
    isCancelled: r.status === 'cancelled',
  }
}

function mapVoucherHeader(r: RustVoucherHeader) {
  return {
    id: String(r.id),
    voucherType: r.voucher_type,
    voucherNo: r.voucher_no || '',
    voucherDate: r.voucher_date,
    narration: r.narration || '',
    totalDebit: r.total,
    totalCredit: r.total,
    createdAt: '',
  }
}

function mapSaleReturnHeader(r: RustSaleReturnHeader) {
  return {
    id: String(r.id),
    creditNoteNo: r.return_no || '',
    creditNoteDate: r.return_date,
    originalSaleBillId: r.bill_id || 0,
    originalSaleBillNo: '',
    partyId: r.party_id || 0,
    partyName: r.party_name || '',
    reason: '',
    refundType: 'cash',
    totalReturnAmount: r.total,
    narration: null,
    createdAt: '',
    isCancelled: r.status === 'cancelled',
  }
}

function mapPurchaseReturnHeader(r: RustPurchaseReturnHeader) {
  return {
    id: String(r.id),
    debitNoteNo: r.return_no || '',
    debitNoteDate: r.return_date,
    originalPurchaseBillId: r.bill_id || 0,
    originalPurchaseBillNo: '',
    partyId: r.party_id || 0,
    partyName: r.party_name || '',
    reason: '',
    totalReturnAmount: r.total,
    narration: null,
    createdAt: '',
    isCancelled: r.status === 'cancelled',
  }
}

// ── API object (same interface as before) ──────

export const api = {
  items: {
    list: (q?: string) =>
      invokeCommand<Record<string, unknown>[]>('list_items', { query: q ?? null }).then((r) => r.map(mapItem)),
    get: (id: number) =>
      invokeCommand<Record<string, unknown>>('get_item', { id }).then(mapItem),
    create: (data: Partial<ApiItem>) =>
      invokeCommand<Record<string, unknown>>('create_item', {
        code: data.code ?? null,
        name: data.name || '',
        hsn_code: data.hsnCode ?? null,
        unit: data.unit ?? null,
        pack_size: data.packSize ?? null,
        category: data.category ?? null,
        manufacturer: data.manufacturer ?? null,
        salt_group: data.saltGroup ?? null,
        gst_rate: data.gstRate ?? null,
        mrp: data.mrp ?? null,
        purchase_rate: data.purchaseRate ?? null,
        sale_rate: data.saleRate ?? null,
        schedule: data.schedule ?? null,
        batch_required: data.batchRequired ?? null,
        expiry_required: data.expiryRequired ?? null,
        min_reorder: data.minReorder ?? null,
      }).then(mapItem),
    update: (id: number, data: Partial<ApiItem>) =>
      invokeCommand<Record<string, unknown>>('update_item', {
        id,
        code: data.code ?? null,
        name: data.name || '',
        hsn_code: data.hsnCode ?? null,
        unit: data.unit ?? null,
        pack_size: data.packSize ?? null,
        category: data.category ?? null,
        manufacturer: data.manufacturer ?? null,
        salt_group: data.saltGroup ?? null,
        gst_rate: data.gstRate ?? null,
        mrp: data.mrp ?? null,
        purchase_rate: data.purchaseRate ?? null,
        sale_rate: data.saleRate ?? null,
        schedule: data.schedule ?? null,
        batch_required: data.batchRequired ?? null,
        expiry_required: data.expiryRequired ?? null,
        min_reorder: data.minReorder ?? null,
      }).then(mapItem),
    delete: (id: number) =>
      invokeCommand<boolean>('delete_item', { id }).then((deleted) => ({ deleted })),
    search: (q: string) =>
      invokeCommand<Record<string, unknown>[]>('list_items', { query: q }).then((r) => r.map(mapItem)),
    batches: (q?: string, itemId?: number) =>
      invokeCommand<any[]>('list_batches', { query: q ?? null, item_id: itemId ?? null }),
    stock: (_id: number) =>
      invokeCommand<{ itemId: number; totalIn: number; totalOut: number; balance: number }>('current_stock', { query: null }),
  },

  company: {
    get: () => invokeCommand<Record<string, unknown>>('get_company_settings').then(r => ({
      id: String(r.id),
      name: (r.name as string) || '',
      address: (r.address as string) || '',
      phone: (r.phone as string) || '',
      branchCode: (r.branch_code as string) || '',
      fax: (r.fax as string) || '',
      website: (r.website as string) || '',
      email: (r.email as string) || '',
      country: (r.country as string) || '',
      stateCode: (r.state_code as string) || '',
      businessType: (r.business_type as string) || '',
      billingSelection: (r.billing_selection as string) || '',
      workingStyle: (r.working_style as string) || '',
      dateType: (r.date_type as string) || '',
      gstin: (r.gstin as string) || '',
      vatNo: (r.vat_no as string) || '',
      vatExpiry: (r.vat_expiry as string) || '',
      drugLicenseNo: (r.drug_license_no as string) || '',
      drugLicenseExpiry: (r.drug_license_expiry as string) || '',
      mfgLicenseNo: (r.mfg_license_no as string) || '',
      localSalesTaxNo: (r.local_sales_tax_no as string) || '',
      serviceTaxNo: (r.service_tax_no as string) || '',
      foodLicense: (r.food_license as string) || '',
      foodLicenseExpiry: (r.food_license_expiry as string) || '',
      jurisdictionCity: (r.jurisdiction_city as string) || '',
      companyCategory: (r.company_category as string) || '',
      taxStructure: (r.tax_structure as string) || '',
      valuationMethod: (r.valuation_method as string) || '',
      financialYear: (r.financial_year as string) || '',
      dataDirectory: (r.data_directory as string) || '',
    })),
    update: (data: any) => invokeCommand<Record<string, unknown>>('update_company_settings', {
      name: data.name || '',
      address: data.address || null,
      phone: data.phone || null,
      branch_code: data.branchCode || null,
      fax: data.fax || null,
      website: data.website || null,
      email: data.email || null,
      country: data.country || null,
      state_code: data.stateCode || null,
      business_type: data.businessType || null,
      billing_selection: data.billingSelection || null,
      working_style: data.workingStyle || null,
      date_type: data.dateType || null,
      gstin: data.gstin || null,
      vat_no: data.vatNo || null,
      vat_expiry: data.vatExpiry || null,
      drug_license_no: data.drugLicenseNo || null,
      drug_license_expiry: data.drugLicenseExpiry || null,
      mfg_license_no: data.mfgLicenseNo || null,
      local_sales_tax_no: data.localSalesTaxNo || null,
      service_tax_no: data.serviceTaxNo || null,
      food_license: data.foodLicense || null,
      food_license_expiry: data.foodLicenseExpiry || null,
      jurisdiction_city: data.jurisdictionCity || null,
      company_category: data.companyCategory || null,
      tax_structure: data.taxStructure || null,
      valuation_method: data.valuationMethod || null,
      financial_year: data.financialYear || null,
      data_directory: data.dataDirectory || null,
    }).then(r => r)
  },

  parties: {
    list: (params?: { type?: string; q?: string }) =>
      invokeCommand<Record<string, unknown>[]>('list_parties', {
        party_type: params?.type ?? null,
        query: params?.q ?? null,
      }).then((r) => r.map(mapParty)),
    get: (id: number) =>
      invokeCommand<Record<string, unknown>>('get_party', { id }).then(mapParty),
    create: (data: Partial<ApiParty>) =>
      invokeCommand<Record<string, unknown>>('create_party', {
        party_type: data.type || 'debtor',
        name: data.name || '',
        code: data.code ?? null,
        gstin: data.gstin ?? null,
        address: data.address ?? null,
        phone: data.phone ?? null,
        mobile: data.mobile ?? null,
        email: data.email ?? null,
        ledger_group: data.ledgerGroup ?? null,
        opening_balance: data.openingBalance ?? null,
        credit_limit: data.creditLimit ?? null,
        credit_days: data.creditDays ?? null,
        bank_name: data.bankName ?? null,
        bank_account: data.bankAccount ?? null,
        bank_ifsc: data.bankIfsc ?? null,
      }).then(mapParty),
    update: (id: number, data: Partial<ApiParty>) =>
      invokeCommand<Record<string, unknown>>('update_party', {
        id,
        party_type: data.type || 'debtor',
        name: data.name || '',
        code: data.code ?? null,
        gstin: data.gstin ?? null,
        address: data.address ?? null,
        phone: data.phone ?? null,
        mobile: data.mobile ?? null,
        email: data.email ?? null,
        ledger_group: data.ledgerGroup ?? null,
        opening_balance: data.openingBalance ?? null,
        credit_limit: data.creditLimit ?? null,
        credit_days: data.creditDays ?? null,
        bank_name: data.bankName ?? null,
        bank_account: data.bankAccount ?? null,
        bank_ifsc: data.bankIfsc ?? null,
      }).then(mapParty),
    delete: (id: number) =>
      invokeCommand<boolean>('delete_party', { id }).then((deleted) => ({ deleted })),
    search: (q: string) =>
      invokeCommand<Record<string, unknown>[]>('list_parties', { query: q }).then((r) => r.map(mapParty)),
    outstanding: (_id: number) =>
      Promise.resolve({ outstanding: '0' }),
  },

  doctors: {
    list: (q?: string) =>
      invokeCommand<Record<string, unknown>[]>('list_doctors', { query: q ?? null }).then((r) => r.map(mapDoctor)),
    get: (id: number) =>
      invokeCommand<Record<string, unknown>>('get_doctor', { id }).then(mapDoctor),
    create: (data: Partial<ApiDoctor>) =>
      invokeCommand<Record<string, unknown>>('create_doctor', {
        name: data.name || '',
        qualification: data.qualification ?? null,
        speciality: data.speciality ?? null,
        reg_no: data.regNo ?? null,
        phone: data.phone ?? null,
        address: data.address ?? null,
      }).then(mapDoctor),
    update: (id: number, data: Partial<ApiDoctor>) =>
      invokeCommand<Record<string, unknown>>('update_doctor', {
        id,
        name: data.name || '',
        qualification: data.qualification ?? null,
        speciality: data.speciality ?? null,
        reg_no: data.regNo ?? null,
        phone: data.phone ?? null,
        address: data.address ?? null,
      }).then(mapDoctor),
    delete: (id: number) =>
      invokeCommand<boolean>('delete_doctor', { id }).then((deleted) => ({ deleted })),
  },

  hsn: {
    list: () =>
      invokeCommand<Record<string, unknown>[]>('list_hsn').then((r) => r.map(mapHsn)),
    create: (data: Partial<ApiHsn>) =>
      invokeCommand<Record<string, unknown>>('create_hsn', {
        code: data.code || '',
        description: data.description ?? null,
        gst_rate: data.gstRate ?? null,
      }).then(mapHsn),
  },

  units: {
    list: () =>
      invokeCommand<Record<string, unknown>[]>('list_units').then((r) => r.map(mapUnit)),
    create: (data: Partial<ApiUnit>) =>
      invokeCommand<Record<string, unknown>>('create_unit', {
        name: data.name || '',
        abbreviation: data.abbreviation ?? null,
      }).then(mapUnit),
  },


  sales: {
    list: (q?: string) =>
      invokeCommand<any[]>('list_sales', { query: q ?? null }).then((r) => r.map(mapSaleHeader)),
    get: (id: number) =>
      invokeCommand<any>('get_sale', { id }),
    create: (data: any) =>
      invokeCommand<any>('save_sale_invoice', { input: data }),
    cancel: (id: number) =>
      invokeCommand<any>('cancel_sale', { id }).then(mapSaleHeader),
  },

  salesReturns: {
    list: (q?: string) =>
      invokeCommand<any[]>('list_sale_returns', { query: q ?? null }).then((r) => r.map(mapSaleReturnHeader)),
    get: (id: number) =>
      invokeCommand<any>('get_sale_return', { id }),
    create: (data: any) =>
      invokeCommand<any>('create_sale_return', { input: data }),
    cancel: (id: number) =>
      invokeCommand<any>('cancel_sale_return', { id }).then(mapSaleReturnHeader),
  },

  purchases: {
    list: (q?: string) =>
      invokeCommand<any[]>('list_purchases', { query: q ?? null }).then((r) => r.map(mapPurchaseHeader)),
    get: (id: number) =>
      invokeCommand<any>('get_purchase', { id }),
    create: (data: any) =>
      invokeCommand<any>('save_purchase_invoice', { input: data }),
    cancel: (id: number) =>
      invokeCommand<any>('cancel_purchase', { id }).then(mapPurchaseHeader),
  },

  purchasesReturns: {
    list: (q?: string) =>
      invokeCommand<any[]>('list_purchase_returns', { query: q ?? null }).then((r) => r.map(mapPurchaseReturnHeader)),
    get: (id: number) =>
      invokeCommand<any>('get_purchase_return', { id }),
    create: (data: any) =>
      invokeCommand<any>('create_purchase_return', { input: data }),
    cancel: (id: number) =>
      invokeCommand<any>('cancel_purchase_return', { id }).then(mapPurchaseReturnHeader),
  },

  vouchers: {
    list: (q?: string) =>
      invokeCommand<any[]>('list_vouchers', { query: q ?? null }).then((r) => r.map(mapVoucherHeader)),
    get: (id: number) =>
      invokeCommand<any>('get_voucher', { id }),
    create: (data: any) =>
      invokeCommand<any>('create_voucher', { input: data }),
    cancel: (id: number) =>
      invokeCommand<any>('cancel_voucher', { id }).then(mapVoucherHeader),
  },

  ledgers: {
    search: (q: string) =>
      invokeCommand<any[]>('search_ledgers', { query: q }),
    list: () =>
      invokeCommand<any[]>('list_ledgers'),
  },

  routes: {
    list: (q?: string) =>
      invokeCommand<Record<string, unknown>[]>('list_routes', { query: q ?? null }).then((r) => r.map(mapRoute)),
    get: (id: number) =>
      invokeCommand<Record<string, unknown>>('get_route', { id }).then(mapRoute),
    create: (data: Partial<ApiRoute>) =>
      invokeCommand<Record<string, unknown>>('create_route', {
        route_code: data.routeCode ?? null,
        route_name: data.routeName || '',
        area_name: data.areaName ?? null,
        salesman_name: data.salesmanName ?? null,
        default_discount: data.defaultDiscount ?? null,
        is_active: data.isActive ?? null,
      }).then(mapRoute),
    update: (id: number, data: Partial<ApiRoute>) =>
      invokeCommand<Record<string, unknown>>('update_route', {
        id,
        route_code: data.routeCode ?? null,
        route_name: data.routeName || '',
        area_name: data.areaName ?? null,
        salesman_name: data.salesmanName ?? null,
        default_discount: data.defaultDiscount ?? null,
        is_active: data.isActive ?? null,
      }).then(mapRoute),
    delete: (id: number) =>
      invokeCommand<boolean>('delete_route', { id }).then((deleted) => ({ deleted })),
  },

  salesmen: {
    list: (q?: string) =>
      invokeCommand<Record<string, unknown>[]>('list_salesmen', { query: q ?? null }).then((r) => r.map(mapSalesman)),
    get: (id: number) =>
      invokeCommand<Record<string, unknown>>('get_salesman', { id }).then(mapSalesman),
    create: (data: Partial<ApiSalesman>) =>
      invokeCommand<Record<string, unknown>>('create_salesman', {
        salesman_code: data.salesmanCode ?? null,
        salesman_name: data.salesmanName || '',
        address: data.address ?? null,
        phone: data.phone ?? null,
        email: data.email ?? null,
        commission: data.commission ?? null,
        assigned_routes: data.assignedRoutes ?? null,
        joining_date: data.joiningDate ?? null,
        is_active: data.isActive ?? null,
      }).then(mapSalesman),
    update: (id: number, data: Partial<ApiSalesman>) =>
      invokeCommand<Record<string, unknown>>('update_salesman', {
        id,
        salesman_code: data.salesmanCode ?? null,
        salesman_name: data.salesmanName || '',
        address: data.address ?? null,
        phone: data.phone ?? null,
        email: data.email ?? null,
        commission: data.commission ?? null,
        assigned_routes: data.assignedRoutes ?? null,
        joining_date: data.joiningDate ?? null,
        is_active: data.isActive ?? null,
      }).then(mapSalesman),
    delete: (id: number) =>
      invokeCommand<boolean>('delete_salesman', { id }).then((deleted) => ({ deleted })),
  },

  godowns: {
    list: (q?: string) =>
      invokeCommand<Record<string, unknown>[]>('list_godowns', { query: q ?? null }).then((r) => r.map(mapGodown)),
    get: (id: number) =>
      invokeCommand<Record<string, unknown>>('get_godown', { id }).then(mapGodown),
    create: (data: Partial<ApiGodown>) =>
      invokeCommand<Record<string, unknown>>('create_godown', {
        godown_code: data.godownCode ?? null,
        godown_name: data.godownName || '',
        address: data.address ?? null,
        contact_person: data.contactPerson ?? null,
        phone: data.phone ?? null,
        godown_type: data.type ?? null,
        is_active: data.isActive ?? null,
      }).then(mapGodown),
    update: (id: number, data: Partial<ApiGodown>) =>
      invokeCommand<Record<string, unknown>>('update_godown', {
        id,
        godown_code: data.godownCode ?? null,
        godown_name: data.godownName || '',
        address: data.address ?? null,
        contact_person: data.contactPerson ?? null,
        phone: data.phone ?? null,
        godown_type: data.type ?? null,
        is_active: data.isActive ?? null,
      }).then(mapGodown),
    delete: (id: number) =>
      invokeCommand<boolean>('delete_godown', { id }).then((deleted) => ({ deleted })),
  },

  stock: {
    current: (q?: string) =>
      invokeCommand<any[]>('current_stock', { query: q ?? null }),
    batches: (q?: string, itemId?: number) =>
      invokeCommand<any[]>('list_batches', { query: q ?? null, item_id: itemId ?? null }),
    ledger: (itemId: number) =>
      invokeCommand<any[]>('stock_ledger', { itemId }),
    expiry: (_filter?: string) =>
      invokeCommand<any[]>('list_batches', { query: null }),
    shortage: () =>
      invokeCommand<any[]>('current_stock', { query: null }).then((items) =>
        items.filter((i: any) => parseFloat(i.balance) < parseFloat(i.min_reorder || '0'))
      ),
    adjust: (data: { itemId: number; batchNo?: string; expiryDate?: string; quantity: string; purchaseRate?: string; mrp?: string; reason?: string }) =>
      invokeCommand<boolean>('adjust_stock', {
        itemId: data.itemId,
        batchNo: data.batchNo ?? null,
        expiryDate: data.expiryDate ?? null,
        quantity: data.quantity,
        purchaseRate: data.purchaseRate ?? null,
        mrp: data.mrp ?? null,
        reason: data.reason ?? null,
      }).then((success) => ({ success })),
  },

  breakage: {
    list: (q?: string) =>
      invokeCommand<Record<string, unknown>[]>('list_breakages', { query: q ?? null }).then((r) =>
        r.map((x) => ({
          id: x.id as number,
          itemId: x.item_id as number,
          itemName: x.item_name as string,
          batchNo: x.batch_no as string | null,
          quantity: x.quantity as string,
          amount: x.amount as string,
          date: x.date as string,
          remarks: x.remarks as string | null,
        }))
      ),
    get: (id: number) =>
      invokeCommand<Record<string, unknown>>('get_breakage', { id }).then((x) => ({
        id: x.id as number,
        itemId: x.item_id as number,
        itemName: x.item_name as string,
        batchNo: x.batch_no as string | null,
        quantity: x.quantity as string,
        amount: x.amount as string,
        date: x.date as string,
        remarks: x.remarks as string | null,
      })),
    create: (data: { itemId: number; batchNo?: string; quantity: string; amount?: string; date?: string; remarks?: string }) =>
      invokeCommand<Record<string, unknown>>('create_breakage', {
        item_id: data.itemId,
        batch_no: data.batchNo ?? null,
        quantity: data.quantity,
        amount: data.amount ?? null,
        date: data.date ?? null,
        remarks: data.remarks ?? null,
      }).then((x) => ({ id: x.id as number })),
    delete: (id: number) =>
      invokeCommand<boolean>('delete_breakage', { id }).then((deleted) => ({ deleted })),
  },

  manufacturers: {
    list: (q?: string) =>
      invokeCommand<Manufacturer[]>('list_manufacturers').then(list => {
         if (q) return list.filter(m => m.name.toLowerCase().includes(q.toLowerCase()) || (m.shortCode && m.shortCode.toLowerCase().includes(q.toLowerCase())));
         return list;
      }),
    create: (data: { name: string; shortCode?: string; }) =>
      invokeCommand<number>('save_manufacturer', { input: { name: data.name, short_code: data.shortCode || data.name.substring(0, 3).toUpperCase() } }).then(id => ({ id })),
    update: (id: number, data: { name?: string; shortCode?: string; }) =>
      invokeCommand<number>('save_manufacturer', { input: { id, name: data.name, short_code: data.shortCode } }).then(id => ({ id })),
    delete: (id: number) =>
      invokeCommand<void>('delete_manufacturer', { id }),
  },

  saltGroups: {
    list: (q?: string) =>
      invokeCommand<Record<string, unknown>[]>('list_salt_groups', { query: q ?? null }).then((r) =>
        r.map((x) => ({
          id: x.id as number,
          name: x.name as string,
          description: x.description as string | null,
        }))
      ),
    create: (data: { name: string; description?: string }) =>
      invokeCommand<Record<string, unknown>>('create_salt_group', {
        name: data.name,
        description: data.description ?? null,
      }).then((x) => ({ id: x.id as number })),
    update: (id: number, data: { name?: string; description?: string }) =>
      invokeCommand<Record<string, unknown>>('update_salt_group', {
        id,
        name: data.name ?? null,
        description: data.description ?? null,
      }).then((x) => ({ id: x.id as number })),
    delete: (id: number) =>
      invokeCommand<boolean>('delete_salt_group', { id }).then((deleted) => ({ deleted })),
  },

  drugSchedules: {
    list: (q?: string) =>
      invokeCommand<Record<string, unknown>[]>('list_drug_schedules', { query: q ?? null }).then((r) =>
        r.map((x) => ({
          id: x.id as number,
          name: x.name as string,
          description: x.description as string | null,
        }))
      ),
    create: (data: { name: string; description?: string }) =>
      invokeCommand<Record<string, unknown>>('create_drug_schedule', {
        name: data.name,
        description: data.description ?? null,
      }).then((x) => ({ id: x.id as number })),
    update: (id: number, data: { name?: string; description?: string }) =>
      invokeCommand<Record<string, unknown>>('update_drug_schedule', {
        id,
        name: data.name ?? null,
        description: data.description ?? null,
      }).then((x) => ({ id: x.id as number })),
    delete: (id: number) =>
      invokeCommand<boolean>('delete_drug_schedule', { id }).then((deleted) => ({ deleted })),
  },

  employees: {
    list: (q?: string) =>
      invokeCommand<Record<string, unknown>[]>('list_employees', { query: q ?? null }).then((r) =>
        r.map((x) => ({
          id: x.id as number,
          name: x.name as string,
          code: x.code as string | null,
          phone: x.phone as string | null,
          email: x.email as string | null,
          department: x.department as string | null,
          designation: x.designation as string | null,
          salary: x.salary as string | null,
          pan: x.pan as string | null,
          isActive: x.is_active !== null ? Boolean(x.is_active) : true,
        }))
      ),
    create: (data: { name: string; code?: string; phone?: string; email?: string; department?: string; designation?: string; salary?: string; pan?: string }) =>
      invokeCommand<Record<string, unknown>>('create_employee', {
        name: data.name,
        code: data.code ?? null,
        phone: data.phone ?? null,
        email: data.email ?? null,
        department: data.department ?? null,
        designation: data.designation ?? null,
        salary: data.salary ?? null,
        pan: data.pan ?? null,
      }).then((x) => ({ id: x.id as number })),
    update: (id: number, data: { name?: string; code?: string; phone?: string; email?: string; department?: string; designation?: string; salary?: string; pan?: string; isActive?: boolean }) =>
      invokeCommand<Record<string, unknown>>('update_employee', {
        id,
        name: data.name ?? null,
        code: data.code ?? null,
        phone: data.phone ?? null,
        email: data.email ?? null,
        department: data.department ?? null,
        designation: data.designation ?? null,
        salary: data.salary ?? null,
        pan: data.pan ?? null,
        is_active: data.isActive ?? null,
      }).then((x) => ({ id: x.id as number })),
    delete: (id: number) =>
      invokeCommand<boolean>('delete_employee', { id }).then((deleted) => ({ deleted })),
  },

  tdsRates: {
    list: (q?: string) =>
      invokeCommand<Record<string, unknown>[]>('list_tds_rates', { query: q ?? null }).then((r) =>
        r.map((x) => ({
          id: x.id as number,
          name: x.name as string,
          rate: x.rate as string,
          threshold: x.threshold as string | null,
          section: x.section as string | null,
        }))
      ),
    create: (data: { name: string; rate: string; threshold?: string; section?: string }) =>
      invokeCommand<Record<string, unknown>>('create_tds_rate', {
        name: data.name,
        rate: data.rate,
        threshold: data.threshold ?? null,
        section: data.section ?? null,
      }).then((x) => ({ id: x.id as number })),
    update: (id: number, data: { name?: string; rate?: string; threshold?: string; section?: string }) =>
      invokeCommand<Record<string, unknown>>('update_tds_rate', {
        id,
        name: data.name ?? null,
        rate: data.rate ?? null,
        threshold: data.threshold ?? null,
        section: data.section ?? null,
      }).then((x) => ({ id: x.id as number })),
    delete: (id: number) =>
      invokeCommand<boolean>('delete_tds_rate', { id }).then((deleted) => ({ deleted })),
  },

  imports: {
    preview: (source: string, dataType: string, filePath: string) =>
      invokeCommand<{ rows: { values: string[]; isValid: boolean; errors: string[] }[]; totalRows: number; headers: string[] }>(
        'preview_import',
        { request: { source, dataType, filePath } }
      ),
    execute: (source: string, dataType: string, filePath: string) =>
      invokeCommand<{ imported: number; skipped: number; total: number; errors: string[] }>(
        'execute_import',
        { request: { source, dataType, filePath } }
      ),
  },

  reports: {
    dayBook: (date: string) =>
      invokeCommand<{ date: string; entries: { ref_type: string; ref_no: string; party_name: string | null; amount: string; narration: string | null }[] }>('day_book', { date }),
    outstanding: () =>
      invokeCommand<{ id: number; name: string; type: string; opening_balance: number; total_sales: number; total_purchases: number; balance: number }[]>('outstanding_report'),
    itemWiseSales: (fromDate: string, toDate: string) =>
      invokeCommand<{ from_date: string; to_date: string; items: { item_id: number; item_name: string; total_qty: number; total_amount: number }[] }>('item_wise_sales', { from_date: fromDate, to_date: toDate }),
    slowFastItems: (fromDate: string, toDate: string, threshold?: number) =>
      invokeCommand<{ slow_items: { item_id: number; item_name: string; total_qty: number; total_amount: number; avg_rate: number }[]; fast_items: { item_id: number; item_name: string; total_qty: number; total_amount: number; avg_rate: number }[] }>('slow_fast_items', { from_date: fromDate, to_date: toDate, threshold: threshold ?? null }),
    stockAging: () =>
      invokeCommand<{ expired: { item_name: string; batch_no: string; expiry_date: string | null; quantity: number; days_until_expiry: number | null }[]; critical: any[]; warning: any[]; good: any[] }>('stock_aging'),
    purchaseAnalysis: (fromDate: string, toDate: string, partyId?: number) =>
      invokeCommand<{ from_date: string; to_date: string; analyses: { party_id: number; party_name: string; total_purchases: number; total_qty: number; total_amount: number }[]; summary: { total_purchases: number; total_qty: number; total_amount: number } }>('purchase_analysis', { from_date: fromDate, to_date: toDate, party_id: partyId ?? null }),
  },
}

export const manufacturersApi = {
  list: () => invokeCommand<Manufacturer[]>('list_manufacturers'),
  save: (input: { id?: number; name: string; shortCode: string }) =>
    invokeCommand<number>('save_manufacturer', { input }),
  delete: (id: number) => invokeCommand<void>('delete_manufacturer', { id }),
  search: (query: string) => invokeCommand<Manufacturer[]>('search_manufacturers', { query }),
};

export const itemSearchApi = {
  search: (query: string) => invokeCommand<ItemSearchResponse>('search_items', { query }),
  getBatches: (itemId: number) => invokeCommand<ItemBatch[]>('get_item_batches', { itemId }),
};

export const stockAdjustmentApi = {
  adjust: (input: {
    itemId: number;
    batchNo: string;
    qtyChange: number;
    reason: string;
    notes?: string;
    userId: number;
    adjustedDate: string;
  }) => invokeCommand<number>('adjust_stock', { input }),
  list: (filters?: { itemId?: number; fromDate?: string; toDate?: string }) =>
    invokeCommand<StockAdjustmentRecord[]>('list_stock_adjustments', filters ?? {}),
};
