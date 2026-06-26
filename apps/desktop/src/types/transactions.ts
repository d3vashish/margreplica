export interface SaleBillHeader {
  id: string
  invoiceNo: string
  invoiceDate: string
  partyId: number
  partyName: string
  doctorName?: string
  billType: string
  paymentMode: string
  subtotal: string
  discountAmount: string
  gstAmount: string
  roundOff: string
  netAmount: string
  createdAt: string
  isCancelled: boolean
}

export interface SaleBillLine {
  id: string
  itemId: number
  itemName: string
  itemCode: string
  batchId: number | null
  qtyStrips: string
  qtyLoose: string
  quantityTotal: string
  freeQty: string
  mrp: string
  rate: string
  discountPct: string
  discountAmt: string
  taxableValue: string
  gstRate: string
  cgstAmt: string
  sgstAmt: string
  igstAmt: string
  amount: string
}

export interface SaleBillDetail extends SaleBillHeader {
  items: SaleBillLine[]
}

export interface SaleBillInput {
  invoiceNo: string
  invoiceDate: string
  partyId: number
  doctorId?: number | null
  billType?: string
  paymentMode?: string
  subtotal: string
  discountAmount?: string
  gstAmount?: string
  roundOff?: string
  netAmount: string
  narration?: string
  items: {
    itemId: number
    batchId?: number | null
    qtyStrips?: string
    qtyLoose?: string
    quantityTotal: string
    freeQty?: string
    mrp?: string
    rate?: string
    discountPct?: string
    discountAmt?: string
    taxableValue?: string
    gstRate?: string
    cgstAmt?: string
    sgstAmt?: string
    igstAmt?: string
    amount: string
  }[]
}

export interface PurchaseBillHeader {
  id: string
  entryNo: string
  supplierInvoiceNo: string | null
  invoiceDate: string
  partyId: number
  partyName: string
  type: string
  paymentMode: string
  subtotal: string
  discountAmount: string
  gstAmount: string
  netAmount: string
  createdAt: string
  isCancelled: boolean
}

export interface PurchaseBillLine {
  id: string
  itemId: number
  itemName: string
  itemCode: string
  batchId: number | null
  batchNo: string | null
  expiryDate: string | null
  quantity: string
  freeQty: string
  purchaseRate: string
  mrp: string
  discount1Pct: string
  discount2Pct: string
  discountAmt: string
  taxableValue: string
  gstRate: string
  cgstAmt: string
  sgstAmt: string
  igstAmt: string
  amount: string
}

export interface PurchaseBillDetail extends PurchaseBillHeader {
  items: PurchaseBillLine[]
}

export interface VoucherHeader {
  id: string
  voucherType: string
  voucherNo: string
  voucherDate: string
  narration: string | null
  totalDebit: string
  totalCredit: string
  createdAt: string
}

export interface VoucherLine {
  id: string
  ledgerId: number
  ledgerName: string | null
  groupName: string | null
  debitAmount: string
  creditAmount: string
  narration: string | null
  chequeNo: string | null
  chequeDate: string | null
}

export interface VoucherDetail extends VoucherHeader {
  entries: VoucherLine[]
}

export interface VoucherInput {
  voucherType: string
  voucherNo: string
  voucherDate: string
  narration?: string
  totalDebit: string
  totalCredit: string
  refType?: string
  refId?: number
  entries: {
    ledgerId: number
    debitAmount?: string
    creditAmount?: string
    narration?: string
    chequeNo?: string
    chequeDate?: string
  }[]
}

export interface PurchaseBillInput {
  entryNo: string
  supplierInvoiceNo?: string
  invoiceDate: string
  partyId: number
  type?: string
  paymentMode?: string
  subtotal: string
  discountAmount?: string
  gstAmount?: string
  netAmount: string
  narration?: string
  items: {
    itemId: number
    batchId?: number | null
    batchNo?: string | null
    expiryDate?: string | null
    quantity: string
    freeQty?: string
    purchaseRate?: string
    mrp?: string
    discount1Pct?: string
    discount2Pct?: string
    discountAmt?: string
    taxableValue?: string
    gstRate?: string
    cgstAmt?: string
    sgstAmt?: string
    igstAmt?: string
    amount: string
  }[]
}

export type PaymentMode = 'Cash' | 'Cheque' | 'Bank Transfer' | 'NEFT' | 'RTGS'
export type ReceiptMode = 'Cash' | 'Cheque' | 'Bank Transfer' | 'Card' | 'UPI'

export interface SaleReturnHeader {
  id: string
  creditNoteNo: string
  creditNoteDate: string
  originalSaleBillId: number
  originalSaleBillNo: string
  partyId: number
  partyName: string
  reason: string
  refundType: string
  totalReturnAmount: string
  narration: string | null
  createdAt: string
  isCancelled: boolean
}

export interface SaleReturnLine {
  id: string
  itemId: number
  itemName: string
  batchNo: string
  expiryDate: string
  quantityReturned: string
  rate: string
  amount: string
  gstRate: string
  cgstAmt: string
  sgstAmt: string
}

export interface SaleReturnDetail extends SaleReturnHeader {
  items: SaleReturnLine[]
}

export interface SaleReturnInput {
  creditNoteNo: string
  creditNoteDate: string
  originalSaleBillId: number
  partyId: number
  reason: string
  refundType: string
  totalReturnAmount: string
  narration?: string
  items: {
    itemId: number
    batchNo?: string
    expiryDate?: string
    quantityReturned: string
    rate: string
    gstRate?: string
    cgstAmt?: string
    sgstAmt?: string
    amount: string
  }[]
}

export interface PurchaseReturnHeader {
  id: string
  debitNoteNo: string
  debitNoteDate: string
  originalPurchaseBillId: number
  originalPurchaseBillNo: string
  partyId: number
  partyName: string
  reason: string
  totalReturnAmount: string
  narration: string | null
  createdAt: string
  isCancelled: boolean
}

export interface PurchaseReturnLine {
  id: string
  itemId: number
  itemName: string
  batchNo: string
  expiryDate: string
  quantityReturned: string
  rate: string
  amount: string
  gstRate: string
  cgstAmt: string
  sgstAmt: string
}

export interface PurchaseReturnDetail extends PurchaseReturnHeader {
  items: PurchaseReturnLine[]
}

export interface PurchaseReturnInput {
  debitNoteNo: string
  debitNoteDate: string
  originalPurchaseBillId: number
  partyId: number
  reason: string
  totalReturnAmount: string
  narration?: string
  items: {
    itemId: number
    batchNo?: string
    expiryDate?: string
    quantityReturned: string
    rate: string
    gstRate?: string
    cgstAmt?: string
    sgstAmt?: string
    amount: string
  }[]
}
