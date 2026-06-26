export interface Item {
  id: number
  code: string
  name: string
  genericName?: string
  manufacturerId?: number
  category?: string
  hsnCode?: string
  unit?: string
  gstRate?: number
  mrp?: number
  purchaseRate?: number
  isActive: boolean
}

export interface ItemBatch {
  id: number
  itemId: number
  batchNo?: string
  mfgDate?: string
  expiryDate?: string
  quantity: number
  purchaseRate?: number
  mrp?: number
}

export interface Party {
  id: number
  type: 'CUSTOMER' | 'SUPPLIER'
  name: string
  code?: string
  gstin?: string
  address?: string
  city?: string
  state?: string
  phone?: string
  mobile?: string
  email?: string
  creditLimit?: number
  creditDays?: number
  openingBalance?: number
  isActive: boolean
}

export interface Doctor {
  id: number
  name: string
  qualification?: string
  speciality?: string
  regNo?: string
  phone?: string
}

export interface SaleInvoice {
  id: number
  invoiceNo: string
  invoiceDate: string
  partyId: number
  billType: string
  paymentMode: string
  subtotal: number
  discountAmount: number
  gstAmount: number
  netAmount: number
  items: SaleInvoiceItem[]
}

export interface SaleInvoiceItem {
  id: number
  itemId: number
  batchId?: number
  qtyStrips: number
  qtyLoose: number
  freeQty: number
  mrp: number
  rate: number
  discountPct: number
  gstRate: number
  amount: number
}

export interface PurchaseInvoice {
  id: number
  entryNo: string
  supplierInvoiceNo?: string
  invoiceDate: string
  partyId: number
  type: string
  subtotal: number
  gstAmount: number
  netAmount: number
  items: PurchaseInvoiceItem[]
}

export interface PurchaseInvoiceItem {
  id: number
  itemId: number
  batchNo?: string
  expiryDate?: string
  quantity: number
  freeQty: number
  purchaseRate: number
  mrp: number
  discount1Pct: number
  discount2Pct: number
  gstRate: number
  amount: number
}

export interface StockLedgerEntry {
  id: number
  txnDate: string
  itemId: number
  batchId?: number
  qtyIn: number
  qtyOut: number
  refType: string
  refNo?: string
  rate?: number
  value?: number
}
