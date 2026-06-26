export interface QuickAction {
  id: string;
  label: string;
  shortcut?: string;
  action: string;
  color?: 'green' | 'blue' | 'red' | 'default';
}

export interface ReportItem {
  id: string;
  label: string;
  timestamp?: string;
  action: string;
}

import type { CompanyDetails } from '../types/masters';

export interface QuickAction {
  id: string;
  label: string;
  shortcut?: string;
  action: string;
  color?: 'green' | 'blue' | 'red' | 'default';
}

export interface ReportItem {
  id: string;
  label: string;
  timestamp?: string;
  action: string;
}

export interface StatusBarHint {
  key: string;
  label: string;
}

const defaultCompanyInfo: CompanyDetails = {
  id: 'c-1',
  name: 'DEMO PHARMA DISTRIBUTORS',
  address: 'Shop No. 12, Medical Market, Gandhi Road, Ahmedabad - 380001',
  phone: '079-26401234',
  branchCode: 'AHM-01',
  fax: '',
  website: 'www.demopharma.com',
  email: 'info@demopharma.com',
  country: 'India',
  stateCode: '24 (Gujarat)',
  businessType: 'Chemist/Pharmacy',
  billingSelection: 'FIFO',
  workingStyle: 'Secondary Batch',
  dateType: 'Calendar',
  gstin: '24AABCT1234E1ZP',
  vatNo: '',
  vatExpiry: '',
  drugLicenseNo: 'DL-20B-1234567 / DL-21B-7654321',
  drugLicenseExpiry: '31-Dec-2028',
  mfgLicenseNo: '',
  localSalesTaxNo: '',
  serviceTaxNo: '',
  foodLicense: '',
  foodLicenseExpiry: '',
  jurisdictionCity: 'Ahmedabad',
  companyCategory: 'Registered',
  taxStructure: 'Product-wise',
  valuationMethod: 'Average',
  financialYear: '01-Apr-2025 to 31-Mar-2026',
  dataDirectory: 'C:\\MARGERP\\DATA',
};

const savedInfo = typeof window !== 'undefined' ? localStorage.getItem('margCompanyInfo') : null;
export const companyInfo: CompanyDetails = savedInfo ? JSON.parse(savedInfo) : { ...defaultCompanyInfo };

export const quickActions: QuickAction[] = [
  { id: 'qa-sale', label: 'Sale Bill', shortcut: 'Alt+N', action: 'sale-entry', color: 'green' },
  { id: 'qa-purchase', label: 'Purchase', shortcut: 'Alt+P', action: 'purchase-entry', color: 'green' },
  { id: 'qa-return', label: 'Sale Return', action: 'sale-return', color: 'blue' },
  { id: 'qa-receipt', label: 'Receipt', action: 'receipt-voucher', color: 'blue' },
  { id: 'qa-payment', label: 'Payment', action: 'payment-voucher', color: 'blue' },
  { id: 'qa-voucher', label: 'Voucher', shortcut: 'Alt+V', action: 'voucher-entry', color: 'default' },
  { id: 'qa-stock', label: 'Stock Report', action: 'stock-summary', color: 'default' },
  { id: 'qa-outstanding', label: 'Outstanding', action: 'outstanding', color: 'default' },
  { id: 'qa-balance', label: 'Balance Sheet', action: 'balance-sheet', color: 'red' },
  { id: 'qa-gst', label: 'GST Returns', action: 'gst-returns', color: 'red' },
];

export const recentReports: ReportItem[] = [
  { id: 'rr-1', label: 'Daily Sales Report', timestamp: '21-Jun-2025 10:30', action: 'daily-sales' },
  { id: 'rr-2', label: 'Outstanding Recv.', timestamp: '21-Jun-2025 09:15', action: 'outstanding' },
  { id: 'rr-3', label: 'Stock Summary', timestamp: '20-Jun-2025 18:45', action: 'stock-summary' },
  { id: 'rr-4', label: 'Cash Book', timestamp: '20-Jun-2025 17:30', action: 'cash-book' },
  { id: 'rr-5', label: 'Expiry Report', timestamp: '20-Jun-2025 15:00', action: 'expiry-report' },
  { id: 'rr-6', label: 'Party-wise Sale', timestamp: '19-Jun-2025 14:20', action: 'party-wise-sale' },
  { id: 'rr-7', label: 'GSTR-3B Draft', timestamp: '19-Jun-2025 11:00', action: 'gstr3b' },
  { id: 'rr-8', label: 'Purchase Register', timestamp: '18-Jun-2025 16:30', action: 'purchase-register' },
];

export const statusBarHints: StatusBarHint[] = [
  { key: 'F1', label: 'Company' },
  { key: 'Ctrl+I', label: 'Item' },
  { key: 'Ctrl+L', label: 'Party' },
  { key: 'Ctrl+U', label: 'User' },
  { key: 'Ctrl+F1', label: 'Directory' },
  { key: 'F10', label: 'Appointment' },
  { key: 'F11', label: 'Printer' },
];

export const statusBarActions = [
  { id: 'sba-server', label: 'Run SERVER.EXE' },
  { id: 'sba-manual', label: 'Manual' },
  { id: 'sba-graph', label: 'Graph Tool' },
  { id: 'sba-upgrade', label: 'Upgradation' },
];
