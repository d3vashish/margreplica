import type { StockBatch, StockLedgerEntry } from '../types/inventory';
import { demoItems } from './demoMasters';

// Derive item IDs from demoMasters
const doloId = demoItems.find(i => i.code === 'DL650')?.id || 'im-1';
const amoxId = demoItems.find(i => i.code === 'AX500')?.id || 'im-2';

// Helper to calculate expiry dates relative to now
const getRelativeExpiry = (monthsDiff: number): string => {
  const d = new Date();
  d.setMonth(d.getMonth() + monthsDiff);
  const mm = (d.getMonth() + 1).toString().padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${mm}/${yyyy}`;
};

export const demoStockBatches: StockBatch[] = [
  {
    id: 'sb-1',
    itemId: doloId,
    itemName: 'DOLO 650MG TAB',
    batchNo: 'B-DL-001',
    expiryDate: getRelativeExpiry(12), // Good stock
    quantity: 350,
    purchaseRate: '25.00',
    mrp: '32.52',
    store: 'Main Store',
  },
  {
    id: 'sb-2',
    itemId: doloId,
    itemName: 'DOLO 650MG TAB',
    batchNo: 'B-DL-002',
    expiryDate: getRelativeExpiry(1), // Nearing expiry
    quantity: 150,
    purchaseRate: '25.50',
    mrp: '32.52',
    store: 'Main Store',
  },
  {
    id: 'sb-3',
    itemId: amoxId,
    itemName: 'AMOXICILLIN 500MG CAP',
    batchNo: 'AX-992',
    expiryDate: getRelativeExpiry(24),
    quantity: 120,
    purchaseRate: '95.00',
    mrp: '125.80',
    store: 'Main Store',
  },
  {
    id: 'sb-4',
    itemId: amoxId,
    itemName: 'AMOXICILLIN 500MG CAP',
    batchNo: 'AX-801',
    expiryDate: getRelativeExpiry(-1), // Already expired
    quantity: 80,
    purchaseRate: '95.00',
    mrp: '120.00',
    store: 'Main Store',
  },
];

export const demoStockLedger: StockLedgerEntry[] = [
  {
    id: 'sl-1',
    date: '01/04/2025',
    type: 'Opening',
    vchNo: 'OPEN',
    party: 'Opening Balance',
    qtyIn: 500,
    qtyOut: 0,
    balance: 500,
  },
  {
    id: 'sl-2',
    date: '10/05/2025',
    type: 'Issue',
    vchNo: 'SB-1240',
    party: 'ABC Medical Store',
    qtyIn: 0,
    qtyOut: 100,
    balance: 400,
  },
  {
    id: 'sl-3',
    date: '15/05/2025',
    type: 'Receipt',
    vchNo: 'PB-890',
    party: 'Micro Labs Ltd',
    qtyIn: 200,
    qtyOut: 0,
    balance: 600,
  },
  {
    id: 'sl-4',
    date: '20/06/2025',
    type: 'Issue',
    vchNo: 'SB-1245',
    party: 'City Health Pharmacy',
    qtyIn: 0,
    qtyOut: 100,
    balance: 500,
  },
];
