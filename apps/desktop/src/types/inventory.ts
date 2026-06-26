export interface StockBatch {
  id: string;
  itemId: string; // references ItemMaster.id
  itemName: string;
  batchNo: string;
  expiryDate: string; // Format: MM/YYYY
  quantity: number;
  purchaseRate: string;
  mrp: string;
  store: string;
}

export interface StockLedgerEntry {
  id: string;
  date: string;
  type: 'Receipt' | 'Issue' | 'Opening' | 'Adjustment';
  vchNo: string;
  party: string;
  qtyIn: number;
  qtyOut: number;
  balance: number;
}
