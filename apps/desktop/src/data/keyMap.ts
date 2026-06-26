import type { KeyboardScope } from '../types/keyboard';

export interface GlobalHotkey {
  key: string;
  modifiers?: ('ctrl' | 'alt' | 'shift')[];
  scope: KeyboardScope | KeyboardScope[];
  action: string;
  description: string;
}

export const GLOBAL_KEY_MAP: GlobalHotkey[] = [
  { key: 'F2', scope: ['shell', 'grid'], action: 'dashboard', description: 'Dashboard' },
  { key: 'F3', scope: ['shell', 'grid'], action: 'company-setup', description: 'Company Setup' },
  { key: 'F4', scope: ['shell', 'grid'], action: 'sale-entry', description: 'Sale Entry' },
  { key: 'F5', scope: ['shell', 'grid'], action: 'purchase-entry', description: 'Purchase Entry' },
  { key: 'F6', scope: ['shell', 'grid'], action: 'item-master', description: 'Item Master' },
  { key: 'F7', scope: ['shell', 'grid'], action: 'party-master', description: 'Party Master' },
  { key: 'F8', scope: ['shell', 'grid'], action: 'doctor-master', description: 'Doctor Master' },
  { key: 'F9', scope: ['shell', 'grid'], action: 'stock-summary', description: 'Stock Summary' },
  { key: 'F10', scope: ['shell', 'grid'], action: 'balance-sheet', description: 'Balance Sheet' },
  { key: 'F11', scope: ['shell', 'grid'], action: 'outstanding-report', description: 'Outstanding' },
  { key: 'F12', scope: ['shell', 'grid', 'letter-menu'], action: 'close', description: 'Close Screen' },
];
