import React, { useEffect, useState } from 'react';
import type { CompanyDetails } from '../types/masters';

interface CompanyFooterProps {
  company: CompanyDetails;
}

export const CompanyFooter: React.FC<CompanyFooterProps> = ({ company }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const dateStr = time.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const dayStr = time.toLocaleDateString('en-IN', { weekday: 'long' });
  const timeStr = time.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return (
    <div
      style={{
        height: 'var(--marg-footer-height)',
        background: 'var(--marg-green-dark)',
        color: 'var(--marg-active-text)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 8px',
        fontSize: 'var(--marg-font-size-xs)',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      <div style={{ display: 'flex', gap: 16 }}>
        <span style={{ fontWeight: 'bold' }}>{company.name}</span>
        <span style={{ opacity: 0.8 }}>F.Y.: {company.financialYear}</span>
        <span style={{ opacity: 0.8 }}>GSTIN: {company.gstin}</span>
      </div>
      <div style={{ display: 'flex', gap: 12, fontFamily: 'var(--marg-font-mono)' }}>
        <span>{dateStr}</span>
        <span>{dayStr}</span>
        <span>{timeStr}</span>
      </div>
    </div>
  );
};
