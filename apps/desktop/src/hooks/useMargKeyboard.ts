import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardScope, HotkeyBinding, AppMode } from '../types/keyboard';

/**
 * Central keyboard engine for Marg ERP.
 * Manages scope stack, hotkey registry, and focus save/restore.
 */
export function useMargKeyboard(initialScope: KeyboardScope = 'shell') {
  const [mode, setMode] = useState<AppMode>('NAVIGATE');
  const [scopeStack, setScopeStack] = useState<KeyboardScope[]>([initialScope]);
  const hotkeysRef = useRef<HotkeyBinding[]>([]);
  const savedFocusRef = useRef<HTMLElement | null>(null);

  const activeScope = scopeStack[scopeStack.length - 1];

  const pushScope = useCallback((scope: KeyboardScope) => {
    setScopeStack((prev) => [...prev, scope]);
  }, []);

  const popScope = useCallback(() => {
    setScopeStack((prev) => {
      if (prev.length <= 1) return prev;
      return prev.slice(0, -1);
    });
  }, []);

  const saveFocus = useCallback(() => {
    savedFocusRef.current = document.activeElement as HTMLElement | null;
  }, []);

  const restoreFocus = useCallback(() => {
    if (savedFocusRef.current && typeof savedFocusRef.current.focus === 'function') {
      savedFocusRef.current.focus();
      savedFocusRef.current = null;
    }
  }, []);

  const registerHotkey = useCallback((binding: HotkeyBinding) => {
    hotkeysRef.current.push(binding);
    return () => {
      hotkeysRef.current = hotkeysRef.current.filter((b) => b !== binding);
    };
  }, []);

  const matchesKey = useCallback((e: KeyboardEvent, binding: HotkeyBinding): boolean => {
    const key = binding.key.toLowerCase();
    const eventKey = e.key.toLowerCase();

    if (eventKey !== key) return false;

    const mods = binding.modifiers || [];
    if (mods.includes('ctrl') !== (e.ctrlKey || e.metaKey)) return false;
    if (mods.includes('alt') !== e.altKey) return false;
    if (mods.includes('shift') !== e.shiftKey) return false;

    return true;
  }, []);

  const matchesScope = useCallback(
    (binding: HotkeyBinding, currentScope: KeyboardScope): boolean => {
      if (Array.isArray(binding.scope)) {
        return binding.scope.includes(currentScope);
      }
      return binding.scope === currentScope;
    },
    []
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const current = scopeStack[scopeStack.length - 1];

      for (const binding of hotkeysRef.current) {
        if (matchesKey(e, binding) && matchesScope(binding, current)) {
          if (binding.preventDefault !== false) {
            e.preventDefault();
            e.stopPropagation();
          }
          binding.action();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scopeStack, matchesKey, matchesScope]);

  return useMemo(() => ({
    activeScope,
    mode,
    setMode,
    scopeStack,
    pushScope,
    popScope,
    registerHotkey,
    saveFocus,
    restoreFocus,
  }), [activeScope, mode, setMode, scopeStack, pushScope, popScope, registerHotkey, saveFocus, restoreFocus]);
}
