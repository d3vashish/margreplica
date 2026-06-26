import { useEffect, useRef } from 'react';
import { useFocusStore } from '../stores/focusStore';
import type { Focusable } from '../types';

interface UseRegisterFieldOptions {
  id: string;
  order: number;
  section?: string;
  type?: Focusable['type'];
  disabled?: boolean;
}

export function useRegisterField(options: UseRegisterFieldOptions) {
  const ref = useRef<HTMLElement>(null);
  const register = useFocusStore((s) => s.register);
  const unregister = useFocusStore((s) => s.unregister);
  const { id, order, section = 'form', type = 'text', disabled = false } = options;

  useEffect(() => {
    if (!ref.current || disabled) return;
    register({ id, el: ref.current, order, section, type });
    return () => unregister(id);
  }, [id, order, section, type, disabled, register, unregister]);

  return ref;
}
