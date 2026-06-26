import { useEffect } from 'react';
import { useKeyboard } from './KeyboardContext';
import type { KeyboardScope, HotkeyBinding } from '../types/keyboard';

/**
 * Hook for screens to register hotkeys and manage scope.
 * Automatically pushes scope on mount, pops on unmount.
 * Registers hotkeys that auto-cleanup on unmount.
 *
 * Usage:
 *   useScreenHotkeys('sale-entry', [
 *     { key: 'w', modifiers: ['ctrl'], action: handleSave, description: 'Save Bill' },
 *     { key: 'Escape', action: onClose, description: 'Close' },
 *   ]);
 */
export function useScreenHotkeys(
  scope: KeyboardScope,
  hotkeys: Omit<HotkeyBinding, 'scope'>[]
) {
  const keyboard = useKeyboard();

  // Push scope on mount, pop on unmount
  useEffect(() => {
    keyboard.pushScope(scope);
    return () => keyboard.popScope();
  }, [keyboard, scope]);

  // Register hotkeys, auto-cleanup on unmount or hotkey change
  useEffect(() => {
    const unregisters = hotkeys.map((hk) =>
      keyboard.registerHotkey({ ...hk, scope })
    );
    return () => unregisters.forEach((u) => u());
  }, [keyboard, scope, hotkeys]);
}

/**
 * Simpler hook for screens that just need the keyboard engine
 * without scope management (e.g., LoginScreen).
 */
export function useScreenKeys(hotkeys: Omit<HotkeyBinding, 'scope'>[], scope?: KeyboardScope) {
  const keyboard = useKeyboard();

  useEffect(() => {
    const targetScope = scope || keyboard.activeScope;
    const unregisters = hotkeys.map((hk) =>
      keyboard.registerHotkey({ ...hk, scope: targetScope })
    );
    return () => unregisters.forEach((u) => u());
  }, [keyboard, hotkeys, scope]);
}
