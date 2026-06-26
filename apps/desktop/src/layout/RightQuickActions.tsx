import React from 'react';
import type { QuickAction } from '../data/demoShell';

interface RightQuickActionsProps {
  actions: QuickAction[];
  onAction: (action: string) => void;
}

const colorMap: Record<string, { bg: string; border: string; text: string }> = {
  green: { bg: '#3a7a5c', border: '#2a5a42', text: '#ffffff' },
  blue: { bg: '#3a6a9a', border: '#2a4a6a', text: '#ffffff' },
  red: { bg: '#9a3a3a', border: '#6a2a2a', text: '#ffffff' },
  default: { bg: '#d4d0c8', border: '#808080', text: '#000000' },
};

export const RightQuickActions: React.FC<RightQuickActionsProps> = ({
  actions,
  onAction,
}) => {
  return (
    <div
      style={{
        width: 'var(--marg-right-panel-width)',
        background: 'var(--marg-bg-panel)',
        borderLeft: '1px solid var(--marg-border-light)',
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        padding: '6px 4px',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          background: 'var(--marg-green-dark)',
          color: 'var(--marg-active-text)',
          padding: '3px 4px',
          fontSize: 'var(--marg-font-size-xs)',
          fontWeight: 'bold',
          textAlign: 'center',
          marginBottom: 2,
        }}
      >
        QUICK ACTIONS
      </div>
      {actions.map((action) => {
        const colors = colorMap[action.color || 'default'];
        return (
          <button
            key={action.id}
            onClick={() => onAction(action.action)}
            style={{
              width: '100%',
              height: 28,
              background: colors.bg,
              color: colors.text,
              border: `1px solid ${colors.border}`,
              fontSize: 'var(--marg-font-size-xs)',
              fontWeight: 'bold',
              padding: '2px 4px',
              cursor: 'default',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              lineHeight: 1.1,
              minWidth: 'auto',
            }}
            title={action.shortcut || undefined}
          >
            <span>{action.label}</span>
          </button>
        );
      })}
    </div>
  );
};
