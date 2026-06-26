import { create } from 'zustand';
import type { KeyboardScope } from '../types';

const SCOPE_PARENTS: Record<KeyboardScope, KeyboardScope[]> = {
  global: [],
  shell: ['global'],
  menu: ['shell', 'global'],
  grid: ['shell', 'global'],
  popup: ['shell', 'global'],
  dialog: ['shell', 'global'],
  'letter-menu': ['shell', 'global'],
  list: ['shell', 'global'],
  form: ['shell', 'global'],
  'report-grid': ['shell', 'global'],
  'sale-entry': ['grid', 'shell', 'global'],
  'purchase-entry': ['grid', 'shell', 'global'],
  'voucher-entry': ['grid', 'shell', 'global'],
  'payment-voucher': ['grid', 'shell', 'global'],
  'receipt-voucher': ['grid', 'shell', 'global'],
  'contra-voucher': ['grid', 'shell', 'global'],
  'journal-voucher': ['grid', 'shell', 'global'],
  'sale-return': ['grid', 'shell', 'global'],
  'purchase-return': ['grid', 'shell', 'global'],
  login: ['shell', 'global'],
  'financial-year': ['form', 'shell', 'global'],
  'user-management': ['form', 'shell', 'global'],
  'stock-adjustment': ['form', 'shell', 'global'],
  'breakage-entry': ['form', 'shell', 'global'],
  'expiry-entry': ['form', 'shell', 'global'],
  'debit-note-voucher': ['form', 'shell', 'global'],
  'credit-note-voucher': ['form', 'shell', 'global'],
  'salary-payment': ['form', 'shell', 'global'],
  'asset-purchase': ['form', 'shell', 'global'],
  'data-import': ['form', 'shell', 'global'],
};

export function scopeDepth(scope: KeyboardScope): number {
  let depth = 0;
  let current: KeyboardScope | undefined = scope;
  const seen = new Set<KeyboardScope>();
  while (current && !seen.has(current)) {
    seen.add(current);
    depth++;
    current = SCOPE_PARENTS[current]?.[0];
  }
  return depth;
}

export function scopeIncludes(
  bindingScope: KeyboardScope | KeyboardScope[],
  current: KeyboardScope
): boolean {
  const scopes = Array.isArray(bindingScope) ? bindingScope : [bindingScope];
  if (scopes.includes(current)) return true;
  const parents = SCOPE_PARENTS[current] || [];
  return parents.some((p) => scopes.includes(p));
}

interface ScopeState {
  stack: KeyboardScope[];
  activeScope: KeyboardScope;
  push: (scope: KeyboardScope) => void;
  pop: () => void;
  reset: (scope: KeyboardScope) => void;
}

export const useScopeStore = create<ScopeState>((set, get) => ({
  stack: ['shell'],
  activeScope: 'shell',
  push: (scope) => {
    const stack = [...get().stack, scope];
    set({ stack, activeScope: scope });
  },
  pop: () => {
    set((state) => {
      if (state.stack.length <= 1) return state;
      const next = state.stack.slice(0, -1);
      return { stack: next, activeScope: next[next.length - 1] };
    });
  },
  reset: (scope) => {
    set({ stack: [scope], activeScope: scope });
  },
}));
