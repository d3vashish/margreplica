import { useMemo } from 'react';
import { useScreen } from './useScreen';
import { useCommand } from './useCommand';
import type { Command, KeyboardScope, AppMode } from '../types';

/**
 * Higher-level hook that enforces the form screen pattern:
 * useScreen (scope + mode) + useCommand (stable commands).
 *
 * Caller must memoize the commands array (useMemo with deps).
 * This prevents forgetting useScreen or misusing useCommand.
 *
 * Usage:
 *   useFormScreen({
 *     scope: 'financial-year',
 *     mode: 'INSERT',
 *     commands: useMemo(() => [
 *       { id: 'fy.save', label: 'Save', shortcut: 'Ctrl+W', scope: 'financial-year', action: save },
 *     ], [save]),
 *   });
 */
export function useFormScreen({
  scope,
  mode = 'INSERT',
  commands,
}: {
  scope: KeyboardScope;
  mode?: AppMode;
  commands: Command[];
}) {
  // Stable ref — caller must memoize with useMemo
  const stableCommands = useMemo(() => commands, [commands]);
  useScreen(scope, mode);
  useCommand(...stableCommands);
}
