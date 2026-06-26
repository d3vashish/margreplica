export type AppMode =
  | 'NAVIGATE'
  | 'INSERT'
  | 'EDIT'
  | 'REPORT'
  | 'GRID_NAVIGATE'
  | 'GRID_EDIT'
  | 'SELECT';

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
  | 'data-import'
  | 'breakage-entry'
  | 'asset-purchase'
  | 'debit-note-voucher'
  | 'credit-note-voucher'
  | 'salary-payment'
  | 'expiry-entry';

export interface HotkeyBinding {
  id?: string;                 // for debugging
  key: string;                 // e.g. 'F10', 's', 'Escape'
  modifiers?: ('ctrl' | 'alt' | 'shift' | 'meta')[];
  scope: KeyboardScope | KeyboardScope[];
  action: (event: KeyboardEvent) => void;
  description?: string;
  preventDefault?: boolean;
  allowInInput?: boolean;      // allow even when typing in an input
  disabled?: boolean;
  priority?: number;           // higher wins within same scope
  mode?: AppMode;              // only active in this app mode
}

export interface KeyboardContext {
  activeScope: KeyboardScope;
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  scopeStack: KeyboardScope[];
  pushScope: (scope: KeyboardScope) => void;
  popScope: () => void;
  resetToScope: (scope: KeyboardScope) => void;
  registerHotkey: (binding: HotkeyBinding) => () => void;
  saveFocus: () => void;
  restoreFocus: () => void;
  isEnabled: boolean;
  setEnabled: (enabled: boolean) => void;
}
