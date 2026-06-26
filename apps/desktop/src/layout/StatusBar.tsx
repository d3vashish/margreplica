import React, { useEffect, useState } from 'react';
import type { AppMode } from '../types/keyboard';

interface StatusBarProps {
  mode: AppMode;
  activeScope?: string;
  contextHelp?: string;
}

function formatTime(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}-${mm}-${yyyy} ${hh}:${min}`;
}

const MODE_LABELS: Record<AppMode, string> = {
  NAVIGATE: 'NAVIGATE',
  INSERT: 'INSERT',
  EDIT: 'EDIT',
  REPORT: 'REPORT',
  GRID_NAVIGATE: 'GRID NAV',
  GRID_EDIT: 'GRID EDIT',
  SELECT: 'SELECT',
};

const MODE_COLORS: Record<AppMode, string> = {
  NAVIGATE: 'var(--marg-blue-label)',
  INSERT: 'var(--marg-green-dark)',
  EDIT: 'var(--marg-blue-label)',
  REPORT: 'var(--marg-green-dark)',
  GRID_NAVIGATE: 'var(--marg-blue-label)',
  GRID_EDIT: 'var(--marg-green-dark)',
  SELECT: 'var(--marg-blue-label)',
};

export const StatusBar: React.FC<StatusBarProps> = ({ mode, activeScope, contextHelp }) => {
  const [time, setTime] = useState(formatTime(new Date()));

  useEffect(() => {
    const timer = setInterval(() => setTime(formatTime(new Date())), 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="marg-status-bar">
      <div className="marg-status-bar-mode" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span
          style={{
            fontWeight: 'bold',
            color: MODE_COLORS[mode],
            background: '#fff',
            padding: '0 6px',
            border: '1px solid currentColor',
            fontSize: 'var(--marg-font-size-xs)',
          }}
        >
          {MODE_LABELS[mode]}
        </span>
        {activeScope && (
          <span style={{ color: 'var(--marg-text-muted)', fontSize: 'var(--marg-font-size-xs)' }}>
            [{activeScope}]
          </span>
        )}
      </div>
      <div className="marg-status-bar-hint" style={{ flex: 1, textAlign: 'center', fontSize: 'var(--marg-font-size-xs)' }}>
        {contextHelp || (
          <span style={{ color: 'var(--marg-text-muted)' }}>
            {mode === 'NAVIGATE' ? 'Arrow keys to move · Enter to edit · Tab to next field · F-keys for screens' : ''}
            {mode === 'INSERT' ? 'Type value · Enter to confirm · Escape to cancel' : ''}
            {mode === 'EDIT' ? 'Tab/Arrow to navigate options · Enter to confirm · Escape to cancel' : ''}
            {mode === 'REPORT' ? 'Arrow keys to move · Enter to drill down · F-keys for reports' : ''}
          </span>
        )}
      </div>
      <div className="marg-status-bar-time" style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)', fontFamily: 'var(--marg-font-mono)' }}>
        {time}
      </div>
    </div>
  );
};
