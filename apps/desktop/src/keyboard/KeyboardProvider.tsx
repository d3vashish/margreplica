import React, { createContext, useContext, useEffect, useRef } from 'react';
import { KeyboardEngine, normalizeKey } from './engine';
import type { FieldRegistration, KeyName } from './types';

const EngineContext = createContext<KeyboardEngine | null>(null);

export function KeyboardEngineProvider({ children }: { children: React.ReactNode }) {
  const engineRef = useRef(new KeyboardEngine());

  useEffect(() => {
    const engine = engineRef.current;
    function onKeyDown(e: KeyboardEvent) {
      const key = normalizeKey(e);
      if (!key) return;
      const currentScope = engine['stack'][engine['stack'].length - 1];
      if (!currentScope) return;
      // Scope isolation: only handle if this engine owns the scope
      if (!engine.hasScope(currentScope)) return;
      const handled = engine.handleKey(currentScope, key);
      if (handled) {
        (e as any).__fieldEngineHandled = true;
        e.preventDefault();
        e.stopPropagation();
      }
    }
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);

  return (
    <EngineContext.Provider value={engineRef.current}>
      {children}
    </EngineContext.Provider>
  );
}

export function useKeyboardEngine() {
  const engine = useContext(EngineContext);
  if (!engine) throw new Error('KeyboardEngineProvider required');
  return engine;
}

export function useFieldRegistration(
  scopeId: string,
  field: FieldRegistration,
  deps: React.DependencyList = []
) {
  const engine = useKeyboardEngine();
  useEffect(() => {
    engine.register(scopeId, field);
    return () => engine.unregister(scopeId, field.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeId, field.id, ...deps]);
}
