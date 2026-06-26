import type { TableColumn, TableRow } from '../types/table';

/* ── Sale Bill Columns ── */
export const saleBillColumns: TableColumn[] = [
  { key: 'sno', label: 'S.No', width: 40, align: 'center' },
  { key: 'description', label: 'Description', width: 180, align: 'left' },
  { key: 'packing', label: 'Packing', width: 70, align: 'left' },
  { key: 'availStock', label: 'Avl.Stk', width: 60, align: 'right', mono: true },
  { key: 'unit', label: 'Unit', width: 40, align: 'center' },
  { key: 'mrp', label: 'MRP', width: 70, align: 'right', mono: true },
  { key: 'batch', label: 'Batch', width: 80, align: 'left' },
  { key: 'expiry', label: 'Expiry', width: 70, align: 'center' },
  { key: 'qty', label: 'Qty', width: 50, align: 'right', mono: true, editable: true },
  { key: 'free', label: 'Free', width: 40, align: 'right', mono: true, editable: true },
  { key: 'rate', label: 'Rate', width: 70, align: 'right', mono: true },
  { key: 'disc', label: 'Disc%', width: 50, align: 'right', mono: true },
  { key: 'gst', label: 'GST%', width: 50, align: 'right', mono: true },
  { key: 'amount', label: 'Amount', width: 90, align: 'right', mono: true },
];

export const saleBillRows: TableRow[] = [
  {
    id: 'sb-1',
    cells: {
      sno: 1, description: 'DOLO 650MG TAB', packing: '15x10', availStock: 450,
      unit: 'Tab', mrp: '32.52', batch: 'DL2509', expiry: '09/2027',
      qty: 100, free: 10, rate: '25.50', disc: '12.00', gst: '12', amount: '2,244.00',
    },
  },
  {
    id: 'sb-2',
    cells: {
      sno: 2, description: 'AMOXICILLIN 500MG CAP', packing: '10x10', availStock: 230,
      unit: 'Cap', mrp: '125.80', batch: 'AX2510', expiry: '10/2027',
      qty: 50, free: 5, rate: '98.60', disc: '15.00', gst: '12', amount: '4,190.50',
    },
  },
  {
    id: 'sb-3',
    cells: {
      sno: 3, description: 'PANTOPRAZOLE 40MG TAB', packing: '10x10', availStock: 180,
      unit: 'Tab', mrp: '89.00', batch: 'PT2508', expiry: '08/2026',
      qty: 30, free: 0, rate: '68.40', disc: '10.00', gst: '12', amount: '1,846.80',
    },
  },
  {
    id: 'sb-4',
    cells: {
      sno: 4, description: 'CETIRIZINE 10MG TAB', packing: '10x10', availStock: 620,
      unit: 'Tab', mrp: '28.50', batch: 'CT2511', expiry: '11/2027',
      qty: 200, free: 20, rate: '21.30', disc: '18.00', gst: '12', amount: '3,493.20',
    },
  },
  {
    id: 'sb-5',
    cells: {
      sno: 5, description: 'AZITHROMYCIN 500MG TAB', packing: '1x3', availStock: 95,
      unit: 'Tab', mrp: '72.60', batch: 'AZ2507', expiry: '07/2026',
      qty: 20, free: 0, rate: '55.80', disc: '8.00', gst: '12', amount: '1,026.72',
    },
  },
  {
    id: 'sb-6',
    cells: {
      sno: 6, description: 'METFORMIN 500MG TAB', packing: '10x10', availStock: 340,
      unit: 'Tab', mrp: '18.90', batch: 'MF2512', expiry: '12/2027',
      qty: 150, free: 10, rate: '14.20', disc: '20.00', gst: '5', amount: '1,704.00',
    },
  },
];

/* ── Purchase Bill Columns ── */
export const purchaseBillColumns: TableColumn[] = [
  { key: 'sno', label: 'S.No', width: 40, align: 'center' },
  { key: 'product', label: 'Product', width: 200, align: 'left' },
  { key: 'batch', label: 'Batch', width: 80, align: 'left' },
  { key: 'qty', label: 'Qty', width: 50, align: 'right', mono: true, editable: true },
  { key: 'free', label: 'Free', width: 40, align: 'right', mono: true, editable: true },
  { key: 'rate', label: 'Rate', width: 70, align: 'right', mono: true },
  { key: 'disc', label: 'Disc%', width: 50, align: 'right', mono: true },
  { key: 'gst', label: 'GST%', width: 50, align: 'right', mono: true },
  { key: 'amount', label: 'Amount', width: 90, align: 'right', mono: true },
];

export const purchaseBillRows: TableRow[] = [
  {
    id: 'pb-1',
    cells: {
      sno: 1, product: 'CROCIN ADVANCE 500MG', batch: 'CR2510',
      qty: 500, free: 50, rate: '18.50', disc: '22.00', gst: '12', amount: '7,215.00',
    },
  },
  {
    id: 'pb-2',
    cells: {
      sno: 2, product: 'AUGMENTIN 625 DUO TAB', batch: 'AG2509',
      qty: 200, free: 20, rate: '145.00', disc: '18.00', gst: '12', amount: '23,780.00',
    },
  },
  {
    id: 'pb-3',
    cells: {
      sno: 3, product: 'ATORVASTATIN 10MG TAB', batch: 'AT2511',
      qty: 300, free: 30, rate: '42.50', disc: '25.00', gst: '12', amount: '9,562.50',
    },
  },
  {
    id: 'pb-4',
    cells: {
      sno: 4, product: 'OMEPRAZOLE 20MG CAP', batch: 'OM2508',
      qty: 100, free: 10, rate: '32.00', disc: '15.00', gst: '12', amount: '2,720.00',
    },
  },
];

/* ── Voucher Entry Columns ── */
export const voucherColumns: TableColumn[] = [
  { key: 'sno', label: 'S.No', width: 40, align: 'center' },
  { key: 'particular', label: 'Particular (Ledger)', width: 250, align: 'left' },
  { key: 'type', label: 'Dr/Cr', width: 50, align: 'center' },
  { key: 'amount', label: 'Amount', width: 120, align: 'right', mono: true },
  { key: 'narration', label: 'Narration', width: 200, align: 'left' },
];

export const voucherRows: TableRow[] = [
  {
    id: 'v-1',
    cells: { sno: 1, particular: 'Cash A/C', type: 'Dr', amount: '15,000.00', narration: 'Cash received from ABC Med' },
  },
  {
    id: 'v-2',
    cells: { sno: 2, particular: 'ABC Medical Store', type: 'Cr', amount: '15,000.00', narration: 'Against Bill No. 1245' },
  },
  {
    id: 'v-3',
    cells: { sno: 3, particular: 'Bank A/C (SBI)', type: 'Dr', amount: '25,000.00', narration: 'NEFT received from XYZ Pharma' },
  },
  {
    id: 'v-4',
    cells: { sno: 4, particular: 'XYZ Pharma House', type: 'Cr', amount: '25,000.00', narration: 'Against Bill No. 789' },
  },
];

/* ── Demo Search Items ── */
export interface SearchItem {
  id: string;
  name: string;
  code?: string;
  extra?: string;
}

export const demoItems: SearchItem[] = [
  { id: 'i-1', name: 'DOLO 650MG TAB', code: 'DL650', extra: '15x10 | ₹32.52' },
  { id: 'i-2', name: 'AMOXICILLIN 500MG CAP', code: 'AX500', extra: '10x10 | ₹125.80' },
  { id: 'i-3', name: 'PANTOPRAZOLE 40MG TAB', code: 'PT40', extra: '10x10 | ₹89.00' },
  { id: 'i-4', name: 'CETIRIZINE 10MG TAB', code: 'CT10', extra: '10x10 | ₹28.50' },
  { id: 'i-5', name: 'AZITHROMYCIN 500MG TAB', code: 'AZ500', extra: '1x3 | ₹72.60' },
  { id: 'i-6', name: 'METFORMIN 500MG TAB', code: 'MF500', extra: '10x10 | ₹18.90' },
  { id: 'i-7', name: 'CROCIN ADVANCE 500MG', code: 'CR500', extra: '15x10 | ₹24.50' },
  { id: 'i-8', name: 'AUGMENTIN 625 DUO TAB', code: 'AG625', extra: '10x1 | ₹245.00' },
  { id: 'i-9', name: 'ATORVASTATIN 10MG TAB', code: 'AT10', extra: '10x10 | ₹68.00' },
  { id: 'i-10', name: 'OMEPRAZOLE 20MG CAP', code: 'OM20', extra: '10x10 | ₹55.00' },
  { id: 'i-11', name: 'AMLODIPINE 5MG TAB', code: 'AM5', extra: '10x10 | ₹32.00' },
  { id: 'i-12', name: 'LOSARTAN 50MG TAB', code: 'LS50', extra: '10x10 | ₹45.00' },
  { id: 'i-13', name: 'CLOPIDOGREL 75MG TAB', code: 'CL75', extra: '10x10 | ₹78.00' },
  { id: 'i-14', name: 'RABEPRAZOLE 20MG TAB', code: 'RB20', extra: '10x10 | ₹92.00' },
  { id: 'i-15', name: 'CIPROFLOXACIN 500MG TAB', code: 'CP500', extra: '10x10 | ₹38.00' },
];

export const demoParties: SearchItem[] = [
  { id: 'p-1', name: 'ABC MEDICAL STORE', code: 'ABC01', extra: 'Ahmedabad | GSTIN: 24AABCA1234E1Z1' },
  { id: 'p-2', name: 'XYZ PHARMA HOUSE', code: 'XYZ01', extra: 'Surat | GSTIN: 24BBCXD5678F2Z2' },
  { id: 'p-3', name: 'CITY HEALTH PHARMACY', code: 'CHP01', extra: 'Vadodara | GSTIN: 24CCCXY9876G3Z3' },
  { id: 'p-4', name: 'SUNRISE DRUGS', code: 'SRD01', extra: 'Rajkot | GSTIN: 24DDDAB1357H4Z4' },
  { id: 'p-5', name: 'METRO MEDICINE CENTER', code: 'MMC01', extra: 'Gandhinagar | GSTIN: 24EEECD2468I5Z5' },
  { id: 'p-6', name: 'WELLNESS PHARMA PVT LTD', code: 'WPL01', extra: 'Mumbai | GSTIN: 27FFFEF3579J6Z6' },
  { id: 'p-7', name: 'NATIONAL HEALTH STORE', code: 'NHS01', extra: 'Ahmedabad | GSTIN: 24GGGGH4680K7Z7' },
  { id: 'p-8', name: 'QUICK MEDICAL SUPPLY', code: 'QMS01', extra: 'Bharuch | GSTIN: 24HHHHI5791L8Z8' },
];
