export type AppMode = 'NAVIGATE' | 'INSERT' | 'MODAL';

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
  | 'voucher-entry';

export interface HotkeyBinding {
  key: string;
  modifiers?: ('ctrl' | 'alt' | 'shift')[];
  scope: KeyboardScope | KeyboardScope[];
  action: () => void;
  description?: string;
  preventDefault?: boolean;
}

export interface KeyboardContext {
  activeScope: KeyboardScope;
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  scopeStack: KeyboardScope[];
  pushScope: (scope: KeyboardScope) => void;
  popScope: () => void;
  registerHotkey: (binding: HotkeyBinding) => () => void;
  saveFocus: () => void;
  restoreFocus: () => void;
}
