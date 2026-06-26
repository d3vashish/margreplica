import { useRef, useCallback } from 'react';
import { useFieldRegistration } from './KeyboardProvider';
import type { FieldAction, FieldType } from './types';

interface UseFieldOptions {
  scopeId: string;
  id: string;
  group: string;
  order: number;
  type: FieldType;
  ref?: React.RefObject<HTMLElement>;
  disabled?: boolean;
  actions?: FieldAction;
}

export function useField(options: UseFieldOptions) {
  const defaultRef = useRef<HTMLElement>(null);
  const ref = options.ref ?? defaultRef;

  useFieldRegistration(options.scopeId, {
    id: options.id,
    group: options.group,
    type: options.type,
    order: options.order,
    ref,
    disabled: options.disabled,
    actions: options.actions,
  });

  return { ref };
}
