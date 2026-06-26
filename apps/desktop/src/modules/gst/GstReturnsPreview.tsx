import React from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { LetterMenu } from '../../components/LetterMenu';
import { gstReturnItems } from '../../data/demoReports';
import type { LetterMenuItem } from '../../components/LetterMenu';

interface GstReturnsPreviewProps {
  onClose: () => void;
}

export const GstReturnsPreview: React.FC<GstReturnsPreviewProps> = ({ onClose }) => {
  const letterItems: LetterMenuItem[] = gstReturnItems.map((item) => ({
    letter: item.letter,
    label: item.label,
    action: item.action,
  }));

  const handleSelect = (item: LetterMenuItem) => {
    // Phase 1: just show status message
    console.log('GST action:', item.action);
  };

  return (
    <WorkAreaScreenFrame
      title="GST RETURNS"
      appLabel="Marg ERP 9+ — GST > GST Returns"
      onClose={onClose}
    >
      <div style={{ padding: 8, flex: 1, overflow: 'auto' }}>
        <LetterMenu
          title="Select GST Return / Report"
          items={letterItems}
          onSelect={handleSelect}
          onClose={onClose}
        />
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
        <span><strong>A-L</strong>-Select Option</span>
        <span><strong>↑↓</strong>-Navigate</span>
        <span><strong>Enter</strong>-Open</span>
        <span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
