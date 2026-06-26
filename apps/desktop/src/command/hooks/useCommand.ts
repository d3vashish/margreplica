import { useEffect, useRef } from 'react';
import { useCommandStore } from '../stores/commandStore';
import type { Command } from '../types';

/**
 * Register commands on mount, auto-cleanup on unmount.
 * Pass a stable array (useMemo or static config) to avoid re-registration.
 *
 * Usage:
 *   const commands = useMemo(() => [
 *     { id: 'sale.save', label: 'Save', shortcut: 'F10', scope: 'sale-entry' as const, action: saveBill },
 *   ], [saveBill]);
 *   useCommand(...commands);
 */
export function useCommand(...commands: Command[]) {
  const register = useCommandStore((s) => s.register);
  const unregister = useCommandStore((s) => s.unregister);
  const commandsRef = useRef(commands);
  commandsRef.current = commands;

  useEffect(() => {
    commandsRef.current.forEach(register);
    return () => {
      commandsRef.current.forEach((c) => unregister(c.id));
    };
  }, [commands, register, unregister]);
}
