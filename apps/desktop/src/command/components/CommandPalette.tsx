import { useState, useMemo } from 'react';
import { useCommandStore } from '../stores/commandStore';
import { useModeStore } from '../stores/modeStore';
import { useScopeStore } from '../stores/scopeStore';
import type { Command } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const commands = useCommandStore((s) => s.commands);
  const scope = useScopeStore((s) => s.activeScope);
  const mode = useModeStore((s) => s.mode);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return commands
      .filter((c) => {
        if (!c.label.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q)) return false;
        // Filter by scope
        const scopes = Array.isArray(c.scope) ? c.scope : [c.scope];
        if (!scopes.includes(scope)) return false;
        // Filter by mode
        const cmdModes = c.mode ? (Array.isArray(c.mode) ? c.mode : [c.mode]) : [];
        if (cmdModes.length > 0 && !cmdModes.includes(mode)) return false;
        // Filter disabled
        if (c.enabled && !c.enabled()) return false;
        return true;
      })
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [commands, query, scope, mode]);

  const handleSelect = (cmd: Command) => {
    cmd.action();
    onClose();
    setQuery('');
  };

  if (!open) return null;

  return (
    <div
      className="command-palette-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 9999,
        display: 'flex',
        justifyContent: 'center',
        paddingTop: '20vh',
      }}
      onClick={onClose}
    >
      <div
        className="command-palette"
        style={{
          width: 500,
          maxHeight: 400,
          background: '#fff',
          border: '2px solid #000',
          boxShadow: '4px 4px 0 rgba(0,0,0,0.3)',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'var(--marg-font-ui)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '6px 12px',
            background: 'linear-gradient(90deg, var(--marg-green-dark), var(--marg-green-mid))',
            color: 'var(--marg-active-text)',
            fontWeight: 'bold',
            fontSize: 'var(--marg-font-size-sm)',
          }}
        >
          Command Palette
        </div>
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type a command..."
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              onClose();
              setQuery('');
            }
            if (e.key === 'Enter' && filtered.length > 0) {
              handleSelect(filtered[0]);
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              const idx = filtered.findIndex((c) => c.label === (document.activeElement as HTMLElement)?.nextElementSibling?.textContent);
              if (idx < filtered.length - 1) {
                (document.activeElement as HTMLElement)?.nextElementSibling?.querySelector('li')?.focus();
              }
            }
          }}
          style={{
            padding: '8px 12px',
            border: 'none',
            borderBottom: '1px solid #ccc',
            fontSize: 'var(--marg-font-size-sm)',
            fontFamily: 'var(--marg-font-mono)',
            outline: 'none',
          }}
        />
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: 0,
            overflow: 'auto',
            flex: 1,
          }}
        >
          {filtered.map((cmd) => (
            <li
              key={cmd.id}
              onClick={() => handleSelect(cmd)}
              style={{
                padding: '6px 12px',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 'var(--marg-font-size-sm)',
                borderBottom: '1px solid #f0f0f0',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = '#e8f4f8';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = '#fff';
              }}
            >
              <span>{cmd.label}</span>
              {cmd.shortcut && (
                <kbd
                  style={{
                    padding: '2px 6px',
                    background: '#f0f0e8',
                    border: '1px solid #ccc',
                    fontSize: 'var(--marg-font-size-xs)',
                    fontFamily: 'var(--marg-font-mono)',
                  }}
                >
                  {cmd.shortcut}
                </kbd>
              )}
            </li>
          ))}
          {filtered.length === 0 && (
            <li style={{ padding: '12px', color: '#999', textAlign: 'center', fontSize: 'var(--marg-font-size-sm)' }}>
              No commands found
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
