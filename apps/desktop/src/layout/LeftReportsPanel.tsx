import React from 'react';
import type { ReportItem } from '../data/demoShell';

interface LeftReportsPanelProps {
  reports: ReportItem[];
  onReportClick: (action: string) => void;
}

export const LeftReportsPanel: React.FC<LeftReportsPanelProps> = ({
  reports,
  onReportClick,
}) => {
  return (
    <div
      style={{
        width: 'var(--marg-left-panel-width)',
        background: 'var(--marg-bg-panel)',
        borderRight: '1px solid var(--marg-border-light)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          background: 'var(--marg-green-dark)',
          color: 'var(--marg-active-text)',
          padding: '3px 8px',
          fontSize: 'var(--marg-font-size-xs)',
          fontWeight: 'bold',
          textAlign: 'center',
        }}
      >
        RECENT REPORTS
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {reports.map((report) => (
          <div
            key={report.id}
            onClick={() => onReportClick(report.action)}
            style={{
              padding: '4px 8px',
              borderBottom: '1px solid var(--marg-divider)',
              cursor: 'default',
              fontSize: 'var(--marg-font-size-xs)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = 'var(--marg-row-hover)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.background = 'transparent';
            }}
          >
            <div style={{ fontWeight: 'bold', color: 'var(--marg-blue-label)' }}>
              {report.label}
            </div>
            {report.timestamp && (
              <div style={{ color: 'var(--marg-text-muted)', fontSize: 'var(--marg-font-size-xs)' }}>
                {report.timestamp}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
