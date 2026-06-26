import { useEffect } from 'react';
import { useCommandStore } from '../stores/commandStore';
import { useScopeStore } from '../stores/scopeStore';
import { useModeStore } from '../stores/modeStore';
import type { Command } from '../types';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return true;
  if (target.isContentEditable) return true;
  return false;
}

function shouldAllowInInput(event: KeyboardEvent, cmd: Command, mode: string): boolean {
  if (cmd.allowInInput) return true;
  const systemKeys = ['Escape', 'Enter', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  if (systemKeys.includes(event.key)) return true;
  if (event.key === 'Enter' && mode === 'INSERT') return true;
  return false;
}

export function KeyboardEngine() {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const scope = useScopeStore.getState().activeScope;
      const mode = useModeStore.getState().mode;
      const cmd = useCommandStore.getState().resolve(event, scope, mode);
      if (!cmd) return;
      if (isTypingTarget(event.target) && !shouldAllowInInput(event, cmd, mode)) {
        return;
      }
      if (cmd.preventDefault !== false) {
        event.preventDefault();
      }
      cmd.action(event);
    };
    window.addEventListener('keydown', handler, true);
    return () => window.removeEventListener('keydown', handler, true);
  }, []);

  return null;
}
