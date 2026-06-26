import { create } from 'zustand';
import type { Command, KeyboardScope, AppMode } from '../types';
import { scopeDepth, scopeIncludes } from './scopeStore';

function parseShortcut(shortcut: string) {
  const parts = shortcut.toLowerCase().split('+').map((p) => p.trim());
  return {
    key: parts[parts.length - 1],
    ctrl: parts.includes('ctrl') || parts.includes('control'),
    alt: parts.includes('alt'),
    shift: parts.includes('shift'),
    meta: parts.includes('meta') || parts.includes('cmd') || parts.includes('command'),
  };
}

function matches(event: KeyboardEvent, shortcut: string): boolean {
  const parsed = parseShortcut(shortcut);
  const eventKey = event.key.toLowerCase();
  if (eventKey !== parsed.key) return false;
  if (parsed.ctrl && !(event.ctrlKey || event.metaKey)) return false;
  if (parsed.meta && !event.metaKey) return false;
  if (parsed.alt && !event.altKey) return false;
  if (parsed.shift && !event.shiftKey) return false;
  // If shortcut does NOT specify ctrl/meta, but user pressed it, do NOT match
  if (!parsed.ctrl && !parsed.meta && (event.ctrlKey || event.metaKey)) return false;
  if (!parsed.alt && event.altKey) return false;
  if (!parsed.shift && event.shiftKey) return false;
  return true;
}

interface CommandState {
  commands: Command[];
  register: (cmd: Command) => void;
  unregister: (id: string) => void;
  getById: (id: string) => Command | undefined;
  resolve: (event: KeyboardEvent, scope: KeyboardScope, mode: AppMode) => Command | null;
  getAll: () => Command[];
  /** Get commands visible for a given scope+mode (filters by enabled() and mode). */
  getVisibleCommands: (scope: KeyboardScope, mode: AppMode) => Command[];
}

export const useCommandStore = create<CommandState>((set, get) => ({
  commands: [],
  register: (cmd) => {
    set((state) => ({
      commands: state.commands.filter((c) => c.id !== cmd.id).concat(cmd),
    }));
  },
  unregister: (id) => {
    set((state) => ({
      commands: state.commands.filter((c) => c.id !== id),
    }));
  },
  getById: (id) => get().commands.find((c) => c.id === id),
  resolve: (event, scope, mode) => {
    const candidates = get().commands.filter((cmd) => {
      if (!cmd.shortcut) return false;
      if (!matches(event, cmd.shortcut)) return false;
      const cmdModes = cmd.mode ? (Array.isArray(cmd.mode) ? cmd.mode : [cmd.mode]) : [];
      if (cmdModes.length > 0 && !cmdModes.includes(mode)) return false;
      if (cmd.enabled && !cmd.enabled()) return false;
      return scopeIncludes(cmd.scope, scope);
    });
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => {
      const aScope = Array.isArray(a.scope) ? a.scope[0] : a.scope;
      const bScope = Array.isArray(b.scope) ? b.scope[0] : b.scope;
      const depthDiff = scopeDepth(bScope) - scopeDepth(aScope);
      if (depthDiff !== 0) return depthDiff;
      return (b.priority || 0) - (a.priority || 0);
    });
    return candidates[0];
  },
  getAll: () => get().commands,
  getVisibleCommands: (scope, mode) => {
    return get().commands.filter((cmd) => {
      if (cmd.mode) {
        const modes = Array.isArray(cmd.mode) ? cmd.mode : [cmd.mode];
        if (!modes.includes(mode)) return false;
      }
      if (cmd.enabled && !cmd.enabled()) return false;
      return scopeIncludes(cmd.scope, scope);
    });
  },
}));
