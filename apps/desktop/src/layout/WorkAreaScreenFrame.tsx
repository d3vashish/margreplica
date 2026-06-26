import React from 'react';

interface WorkAreaScreenFrameProps {
  title: string;
  appLabel?: string;
  dateInfo?: string;
  children: React.ReactNode;
  rightPanel?: React.ReactNode;
  onClose?: () => void;
}

export const WorkAreaScreenFrame: React.FC<WorkAreaScreenFrameProps> = ({
  title,
  appLabel,
  dateInfo,
  children,
  rightPanel,
  onClose,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: 'var(--marg-bg-entry)',
        border: '1px solid var(--marg-border)',
      }}
    >
      {/* Optional app label row */}
      {appLabel && (
        <div
          style={{
            padding: '2px 8px',
            fontSize: 'var(--marg-font-size-xs)',
            background: '#f0f0e8',
            borderBottom: '1px solid var(--marg-divider)',
            color: 'var(--marg-text-muted)',
          }}
        >
          {appLabel}
        </div>
      )}

      {/* Title band */}
      <div className="marg-title-band">
        <span>{title}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {dateInfo && (
            <span style={{ fontSize: 'var(--marg-font-size-xs)', fontWeight: 'normal' }}>
              {dateInfo}
            </span>
          )}
          {onClose && (
            <button
              onClick={onClose}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'var(--marg-active-text)',
                minWidth: 'auto',
                padding: '0 6px',
                height: 20,
                fontSize: 'var(--marg-font-size-xs)',
                cursor: 'default',
              }}
              title="Close (F12)"
            >
              ✕ F12
            </button>
          )}
        </div>
      </div>

      {/* Content area */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {children}
        </div>
        {rightPanel && (
          <div
            style={{
              width: 160,
              borderLeft: '1px solid var(--marg-border)',
              background: 'var(--marg-bg-panel)',
              padding: 4,
              overflow: 'auto',
            }}
          >
            {rightPanel}
          </div>
        )}
      </div>
    </div>
  );
};
