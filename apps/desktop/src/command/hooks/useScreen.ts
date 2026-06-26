import { useEffect } from 'react';
import { useScopeStore } from '../stores/scopeStore';
import { useFocusStore } from '../stores/focusStore';
import { useModeStore } from '../stores/modeStore';
import type { KeyboardScope, AppMode } from '../types';

export function useScreen(scope: KeyboardScope, initialMode: AppMode = 'NAVIGATE') {
  const pushScope = useScopeStore((s) => s.push);
  const popScope = useScopeStore((s) => s.pop);
  const setMode = useModeStore((s) => s.setMode);

  useEffect(() => {
    pushScope(scope);
    setMode(initialMode);
    const timeout = setTimeout(() => {
      // Only auto-focus if no element is already focused (avoids stealing focus from modals)
      if (document.activeElement === document.body || !document.activeElement) {
        useFocusStore.getState().focusFirst();
      }
    }, 0);
    return () => {
      clearTimeout(timeout);
      popScope();
      setMode('NAVIGATE');
    };
  }, [scope, initialMode, pushScope, popScope, setMode]);
}
