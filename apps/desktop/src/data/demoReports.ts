/* ── Balance Sheet Demo Data ── */
export interface BalanceSheetGroup {
  label: string;
  isBold?: boolean;
  items: { label: string; amount: string }[];
  total: string;
}

export const balanceSheetLiabilities: BalanceSheetGroup[] = [
  {
    label: 'Capital Account',
    isBold: true,
    items: [
      { label: "Proprietor's Capital", amount: '25,00,000.00' },
      { label: 'Reserves & Surplus', amount: '3,50,000.00' },
    ],
    total: '28,50,000.00',
  },
  {
    label: 'Secured Loans',
    items: [
      { label: 'Bank OD A/C (SBI)', amount: '5,00,000.00' },
    ],
    total: '5,00,000.00',
  },
  {
    label: 'Unsecured Loans',
    items: [
      { label: 'Loan from Partners', amount: '2,00,000.00' },
    ],
    total: '2,00,000.00',
  },
  {
    label: 'Current Liabilities',
    isBold: true,
    items: [
      { label: 'Sundry Creditors', amount: '12,45,000.00' },
      { label: 'Bills Payable', amount: '1,80,000.00' },
      { label: 'Outstanding Expenses', amount: '45,000.00' },
      { label: 'GST Payable', amount: '1,25,000.00' },
    ],
    total: '15,95,000.00',
  },
  {
    label: 'Profit & Loss A/C',
    isBold: true,
    items: [
      { label: 'Net Profit (Current Year)', amount: '8,55,000.00' },
    ],
    total: '8,55,000.00',
  },
];

export const balanceSheetAssets: BalanceSheetGroup[] = [
  {
    label: 'Fixed Assets',
    isBold: true,
    items: [
      { label: 'Furniture & Fixtures', amount: '2,50,000.00' },
      { label: 'Computer & Peripherals', amount: '1,20,000.00' },
      { label: 'Air Conditioner', amount: '80,000.00' },
      { label: 'Vehicle', amount: '3,50,000.00' },
    ],
    total: '8,00,000.00',
  },
  {
    label: 'Investments',
    items: [
      { label: 'FD - SBI', amount: '5,00,000.00' },
    ],
    total: '5,00,000.00',
  },
  {
    label: 'Current Assets',
    isBold: true,
    items: [
      { label: 'Cash in Hand', amount: '1,25,000.00' },
      { label: 'Cash at Bank (SBI)', amount: '4,50,000.00' },
      { label: 'Cash at Bank (HDFC)', amount: '2,30,000.00' },
      { label: 'Sundry Debtors', amount: '18,75,000.00' },
      { label: 'Closing Stock', amount: '15,20,000.00' },
      { label: 'Bills Receivable', amount: '2,50,000.00' },
      { label: 'GST Receivable (ITC)', amount: '1,50,000.00' },
    ],
    total: '46,00,000.00',
  },
  {
    label: 'Preliminary Expenses',
    items: [
      { label: 'Prepaid Expenses', amount: '1,00,000.00' },
    ],
    total: '1,00,000.00',
  },
];

export const balanceSheetTotal = '60,00,000.00';

/* ── GST Returns Letter Menu Data ── */
export interface GstLetterItem {
  letter: string;
  label: string;
  action: string;
}

export const gstReturnItems: GstLetterItem[] = [
  { letter: 'A', label: 'GSTR-1 (Outward Supply)', action: 'gstr1' },
  { letter: 'B', label: 'GSTR-3B (Summary Return)', action: 'gstr3b' },
  { letter: 'C', label: 'TDS / TCS Returns', action: 'tds-tcs' },
  { letter: 'D', label: 'HSN Summary', action: 'hsn-summary' },
  { letter: 'E', label: 'Tax Register', action: 'tax-register' },
  { letter: 'F', label: 'E-Invoice Generation', action: 'e-invoice' },
  { letter: 'G', label: 'E-Way Bill Generation', action: 'e-way-bill' },
  { letter: 'H', label: 'GST Reconciliation', action: 'gst-recon' },
  { letter: 'I', label: 'GSTR-2A vs Purchase Matching', action: 'gstr2a-match' },
  { letter: 'J', label: 'Annual Return (GSTR-9)', action: 'gstr9' },
  { letter: 'K', label: 'ITC Ledger Report', action: 'itc-ledger' },
  { letter: 'L', label: 'GST Audit Report', action: 'gst-audit' },
];
