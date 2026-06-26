import React, { useState, useCallback, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../layout/WorkAreaScreenFrame';
import { useFormScreen } from '../command/hooks/useFormScreen';
import type { KeyboardScope } from '../types/keyboard';

interface ReportGridLayoutProps {
  title: string;
  appLabel: string;
  onClose: () => void;
  renderTopControls?: () => React.ReactNode;
  renderGrid: (searchTerm: string) => React.ReactNode;
  renderFooterTotals?: () => React.ReactNode;
  searchPlaceholder?: string;
  keyboardScope?: KeyboardScope;
}

export const ReportGridLayout: React.FC<ReportGridLayoutProps> = ({
  title,
  appLabel,
  onClose,
  renderTopControls,
  renderGrid,
  renderFooterTotals,
  searchPlaceholder = 'Search...',
  keyboardScope = 'report-grid',
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handlePrint = useCallback(() => {
    console.log('Print report (Phase 2 feature)');
  }, []);

  useFormScreen({
    scope: keyboardScope,
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      { id: `${keyboardScope}.close`, label: 'Close', shortcut: 'Escape', scope: keyboardScope, action: onClose },
      { id: `${keyboardScope}.close-f12`, label: 'Close', shortcut: 'F12', scope: keyboardScope, action: onClose },
      { id: `${keyboardScope}.print`, label: 'Print', shortcut: 'alt+p', scope: keyboardScope, action: handlePrint },
    ], [keyboardScope, onClose, handlePrint]),
  });

  return (
    <WorkAreaScreenFrame title={title} appLabel={appLabel} onClose={onClose}>
      {/* Top Filter / Search Bar */}
      <div
        style={{
          display: 'flex',
          padding: '6px 8px',
          background: '#f0ede4',
          borderBottom: '1px solid var(--marg-divider)',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold' }}>
          Filter:
        </span>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={searchPlaceholder}
          className="marg-input mono"
          style={{ width: 300 }}
          autoFocus
        />
        {renderTopControls && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 1, height: 20, background: 'var(--marg-divider)' }} />
            {renderTopControls()}
          </div>
        )}
      </div>

      {/* Main Grid Area */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {renderGrid(searchTerm)}
      </div>

      {/* Footer Totals */}
      {renderFooterTotals && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '4px 8px',
            background: 'var(--marg-bg-grid-header)',
            borderTop: '2px solid var(--marg-green-dark)',
            fontSize: 'var(--marg-font-size-sm)',
            fontWeight: 'bold',
          }}
        >
          {renderFooterTotals()}
        </div>
      )}

      {/* Hotkeys */}
      <div
        style={{
          padding: '2px 8px',
          background: '#d4d0c8',
          fontSize: 'var(--marg-font-size-xs)',
          borderTop: '1px solid var(--marg-border-light)',
          display: 'flex',
          gap: 16,
          color: 'var(--marg-text-muted)',
        }}
      >
        <span><strong>Alt+P</strong>-Print</span>
        <span><strong>Enter</strong>-View Detail</span>
        <span><strong>↑↓</strong>-Navigate</span>
        <span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
