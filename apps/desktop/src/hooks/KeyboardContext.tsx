import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  createContext,
  useContext,
} from 'react';
import type { KeyboardScope, HotkeyBinding, AppMode } from '../types/keyboard';

/**
 * Scope inheritance map — child scopes inherit hotkeys from parent scopes.
 * This means F12 (registered on 'shell') works inside 'sale-entry', 'list', etc.
 */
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
  'breakage-entry': ['form', 'shell', 'global'],
  'expiry-entry': ['form', 'shell', 'global'],
  'debit-note-voucher': ['form', 'shell', 'global'],
  'credit-note-voucher': ['form', 'shell', 'global'],
  'salary-payment': ['form', 'shell', 'global'],
  'data-import': ['form', 'shell', 'global'],
  'asset-purchase': ['form', 'shell', 'global'],
};

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return el.isContentEditable;
}

function scopeIncludes(
  bindingScope: KeyboardScope | KeyboardScope[],
  current: KeyboardScope
): boolean {
  const scopes = Array.isArray(bindingScope) ? bindingScope : [bindingScope];
  if (scopes.includes(current)) return true;
  const parents = SCOPE_PARENTS[current] || [];
  return parents.some((p) => scopes.includes(p));
}

function scopeDepth(scope: KeyboardScope): number {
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

interface KeyboardEngine {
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

const KeyboardContext = createContext<KeyboardEngine | null>(null);

export function useKeyboard(): KeyboardEngine {
  const ctx = useContext(KeyboardContext);
  if (!ctx) throw new Error('useKeyboard must be used within KeyboardProvider');
  return ctx;
}

export const KeyboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [scopeStack, setScopeStack] = useState<KeyboardScope[]>(['shell']);
  const [mode, setMode] = useState<AppMode>('NAVIGATE');
  const [isEnabled, setIsEnabled] = useState(true);
  const hotkeysRef = useRef<HotkeyBinding[]>([]);
  const scopeStackRef = useRef(scopeStack);
  const modeRef = useRef(mode);
  const savedFocusRef = useRef<HTMLElement | null>(null);
  const scopeOwnersRef = useRef<Map<KeyboardScope, number>>(new Map());

  // Keep refs in sync with state
  useEffect(() => {
    scopeStackRef.current = scopeStack;
  }, [scopeStack]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const activeScope = scopeStack[scopeStack.length - 1];

  const pushScope = useCallback((scope: KeyboardScope) => {
    setScopeStack((prev) => [...prev, scope]);
    scopeOwnersRef.current.set(scope, (scopeOwnersRef.current.get(scope) || 0) + 1);
  }, []);

  const popScope = useCallback(() => {
    setScopeStack((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.slice(0, -1);
      const removed = prev[prev.length - 1];
      const count = (scopeOwnersRef.current.get(removed) || 1) - 1;
      if (count <= 0) scopeOwnersRef.current.delete(removed);
      else scopeOwnersRef.current.set(removed, count);
      return next;
    });
  }, []);

  const resetToScope = useCallback((scope: KeyboardScope) => {
    setScopeStack([scope]);
    scopeOwnersRef.current.clear();
    scopeOwnersRef.current.set(scope, 1);
  }, []);

  const saveFocus = useCallback(() => {
    savedFocusRef.current = document.activeElement as HTMLElement | null;
  }, []);

  const restoreFocus = useCallback(() => {
    const el = savedFocusRef.current;
    if (el && typeof el.focus === 'function') {
      el.focus();
      savedFocusRef.current = null;
    }
  }, []);

  const registerHotkey = useCallback((binding: HotkeyBinding) => {
    hotkeysRef.current.push(binding);
    return () => {
      hotkeysRef.current = hotkeysRef.current.filter((b) => b !== binding);
    };
  }, []);

  const resolveBinding = useCallback(
    (e: KeyboardEvent, current: KeyboardScope): HotkeyBinding | null => {
      const eventKey = e.key.toLowerCase();
      const currentMode = modeRef.current;

      const candidates = hotkeysRef.current.filter((b) => {
        if (b.disabled) return false;
        if (b.mode && b.mode !== currentMode) return false;
        if (b.key.toLowerCase() !== eventKey) return false;

        const mods = b.modifiers || [];
        const wantsCtrl = mods.includes('ctrl');
        const wantsMeta = mods.includes('meta');
        const wantsAlt = mods.includes('alt');
        const wantsShift = mods.includes('shift');

        // "ctrl" alone means Ctrl or Meta (Cmd) for cross-platform convenience.
        // Explicit "meta" requires only Meta.
        if (wantsCtrl && !wantsMeta && !(e.ctrlKey || e.metaKey)) return false;
        if (wantsCtrl && wantsMeta && !(e.ctrlKey && e.metaKey)) return false;
        if (wantsMeta && !e.metaKey) return false;
        if (wantsAlt !== e.altKey) return false;
        if (wantsShift !== e.shiftKey) return false;

        return scopeIncludes(b.scope, current);
      });

      if (candidates.length === 0) return null;

      // Sort: deepest scope wins, then highest priority
      candidates.sort((a, b) => {
        const aScope = Array.isArray(a.scope) ? a.scope[0] : a.scope;
        const bScope = Array.isArray(b.scope) ? b.scope[0] : b.scope;
        const depthDiff = scopeDepth(bScope) - scopeDepth(aScope);
        if (depthDiff !== 0) return depthDiff;
        return (b.priority || 0) - (a.priority || 0);
      });

      return candidates[0];
    },
    []
  );

  // Single listener — reads scope from ref, never re-attaches on scope changes
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isEnabled) return;
      if (e.repeat) return;

      // Scope isolation: if the new field-level engine already handled this, skip
      if ((e as any).__fieldEngineHandled) return;

      const current = scopeStackRef.current[scopeStackRef.current.length - 1];
      const binding = resolveBinding(e, current);
      if (!binding) return;

      // Guard: skip shortcuts when typing in input fields
      // (unless explicitly marked allowInInput or it's a system key like Escape/F-keys)
      const target = e.target as HTMLElement | null;
      if (isTypingTarget(target)) {
        const isSystemKey = e.key.length > 1 || e.key === 'Escape';
        if (!binding.allowInInput && !isSystemKey) return;
      }

      if (binding.preventDefault !== false) {
        e.preventDefault();
      }
      binding.action(e);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEnabled, resolveBinding]);

  const value = useMemo<KeyboardEngine>(
    () => ({
      activeScope,
      mode,
      setMode,
      scopeStack,
      pushScope,
      popScope,
      resetToScope,
      registerHotkey,
      saveFocus,
      restoreFocus,
      isEnabled,
      setEnabled: setIsEnabled,
    }),
    [activeScope, mode, scopeStack, pushScope, popScope, resetToScope, registerHotkey, saveFocus, restoreFocus, isEnabled]
  );

  return (
    <KeyboardContext.Provider value={value}>
      {children}
    </KeyboardContext.Provider>
  );
};
