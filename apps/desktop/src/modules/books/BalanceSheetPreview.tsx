import React from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import {
  balanceSheetLiabilities,
  balanceSheetAssets,
  balanceSheetTotal,
} from '../../data/demoReports';

interface BalanceSheetPreviewProps {
  onClose: () => void;
}

export const BalanceSheetPreview: React.FC<BalanceSheetPreviewProps> = ({ onClose }) => {
  const now = new Date();
  const dateInfo = `As on ${now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`;

  const renderGroup = (groups: typeof balanceSheetLiabilities) => (
    <div style={{ flex: 1, overflow: 'auto' }}>
      {groups.map((group, gi) => (
        <div key={gi} style={{ marginBottom: 2 }}>
          {/* Group header */}
          <div
            style={{
              background: 'var(--marg-bg-grid-header)',
              padding: '3px 8px',
              fontWeight: group.isBold ? 'bold' : 'normal',
              fontSize: 'var(--marg-font-size-sm)',
              borderBottom: '1px solid var(--marg-grid-line)',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>{group.label}</span>
            <span className="mono">{group.total}</span>
          </div>
          {/* Items */}
          {group.items.map((item, ii) => (
            <div
              key={ii}
              style={{
                padding: '2px 8px 2px 24px',
                fontSize: 'var(--marg-font-size-sm)',
                borderBottom: '1px solid var(--marg-divider)',
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span>{item.label}</span>
              <span
                style={{
                  fontFamily: 'var(--marg-font-mono)',
                  minWidth: 120,
                  textAlign: 'right',
                }}
              >
                {item.amount}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );

  return (
    <WorkAreaScreenFrame
      title="BALANCE SHEET"
      appLabel="Marg ERP 9+ — Final Reports > Balance Sheet"
      dateInfo={dateInfo}
      onClose={onClose}
    >
      {/* Two-column layout */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Liabilities */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            borderRight: '2px solid var(--marg-green-dark)',
          }}
        >
          <div
            style={{
              background: 'var(--marg-green-dark)',
              color: 'var(--marg-active-text)',
              padding: '4px 8px',
              fontWeight: 'bold',
              fontSize: 'var(--marg-font-size-sm)',
              textAlign: 'center',
            }}
          >
            LIABILITIES
          </div>
          {renderGroup(balanceSheetLiabilities)}
        </div>

        {/* Assets */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              background: 'var(--marg-green-dark)',
              color: 'var(--marg-active-text)',
              padding: '4px 8px',
              fontWeight: 'bold',
              fontSize: 'var(--marg-font-size-sm)',
              textAlign: 'center',
            }}
          >
            ASSETS
          </div>
          {renderGroup(balanceSheetAssets)}
        </div>
      </div>

      {/* Total row */}
      <div
        style={{
          display: 'flex',
          borderTop: '2px solid var(--marg-green-dark)',
          background: 'var(--marg-green-dark)',
          color: 'var(--marg-active-text)',
          fontWeight: 'bold',
          fontSize: 'var(--marg-font-size-md)',
        }}
      >
        <div style={{ flex: 1, padding: '4px 8px', display: 'flex', justifyContent: 'space-between', borderRight: '2px solid #1a3d2e' }}>
          <span>Total Liabilities</span>
          <span className="mono">₹{balanceSheetTotal}</span>
        </div>
        <div style={{ flex: 1, padding: '4px 8px', display: 'flex', justifyContent: 'space-between' }}>
          <span>Total Assets</span>
          <span className="mono">₹{balanceSheetTotal}</span>
        </div>
      </div>

      {/* Status hints */}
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
        <span><strong>F12</strong>-Close</span>
        <span><strong>P</strong>-Print</span>
        <span><strong>E</strong>-Export</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
