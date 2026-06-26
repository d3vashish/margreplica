import { useEffect, useState } from 'react';
import { useKeyboardEngine } from './KeyboardProvider';

export function useFieldEngine(scopeId: string) {
  const engine = useKeyboardEngine();
  const [active, setActive] = useState<{ group: string; fieldId: string } | null>(null);

  useEffect(() => {
    engine.pushScope(scopeId);
    const interval = setInterval(() => {
      setActive(engine.getActive(scopeId));
    }, 16);
    return () => {
      clearInterval(interval);
      engine.popScope(scopeId);
    };
  }, [scopeId, engine]);

  return {
    scopeId,
    active,
    isActive: (fieldId: string) => active?.fieldId === fieldId,
  };
}
