import { useEffect } from 'react';
import { useScopeStore } from '../stores/scopeStore';
import type { KeyboardScope } from '../types';

/**
 * Push a dialog scope when open, pop on close.
 * Guarantees Escape/Enter from the parent screen won't fire
 * while the dialog is open.
 *
 * Usage:
 *   function DeleteDialog({ open, onConfirm, onCancel }) {
 *     useDialog(open);
 *     useCommand(
 *       { id: 'dialog.confirm', label: 'Confirm', shortcut: 'Enter', scope: 'dialog', action: onConfirm },
 *       { id: 'dialog.cancel', label: 'Cancel', shortcut: 'Escape', scope: 'dialog', allowInInput: true, action: onCancel },
 *     );
 *     if (!open) return null;
 *     return <FocusScope active>...</FocusScope>;
 *   }
 */
export function useDialog(open: boolean, scope: KeyboardScope = 'dialog') {
  const pushScope = useScopeStore((s) => s.push);
  const popScope = useScopeStore((s) => s.pop);

  useEffect(() => {
    if (!open) return;
    pushScope(scope);
    return () => popScope();
  }, [open, scope, pushScope, popScope]);
}
