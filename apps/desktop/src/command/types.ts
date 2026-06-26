export type KeyboardScope =
  | 'global'
  | 'shell'
  | 'menu'
  | 'grid'
  | 'popup'
  | 'dialog'
  | 'letter-menu'
  | 'list'
  | 'form'
  | 'report-grid'
  | 'sale-entry'
  | 'purchase-entry'
  | 'voucher-entry'
  | 'payment-voucher'
  | 'receipt-voucher'
  | 'contra-voucher'
  | 'journal-voucher'
  | 'sale-return'
  | 'purchase-return'
  | 'login'
  | 'financial-year'
  | 'user-management'
  | 'stock-adjustment'
  | 'breakage-entry'
  | 'data-import'
  | 'asset-purchase'
  | 'debit-note-voucher'
  | 'credit-note-voucher'
  | 'salary-payment'
  | 'expiry-entry';

export type AppMode =
  | 'NAVIGATE'
  | 'INSERT'
  | 'EDIT'
  | 'REPORT'
  | 'GRID_NAVIGATE'
  | 'GRID_EDIT'
  | 'SELECT';

export interface Command {
  id: string;
  label: string;
  shortcut?: string;
  scope: KeyboardScope | KeyboardScope[];
  mode?: AppMode | AppMode[];
  section?: string;
  enabled?: () => boolean;
  action: (event?: KeyboardEvent) => void | Promise<void>;
  preventDefault?: boolean;
  allowInInput?: boolean;
  priority?: number;
  source?: 'web' | 'native';
}

export interface Focusable {
  id: string;
  el: HTMLElement;
  order: number;
  section: string;
  type: 'text' | 'select' | 'date' | 'number' | 'grid' | 'button' | 'textarea';
}

export interface ScopeBinding {
  scope: KeyboardScope;
  ownerId: string;
  count: number;
}
