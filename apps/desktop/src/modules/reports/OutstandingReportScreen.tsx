import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface AgingRow {
  partyName: string;
  current: number;
  d30: number;
  d60: number;
  d90: number;
  d90plus: number;
  total: number;
}

interface AgingResponse {
  reportType: 'receivables' | 'payables';
  rows: AgingRow[];
  totals: { current: number; d30: number; d60: number; d90: number; d90plus: number; total: number };
}

const DEMO_RECEIVABLES: AgingResponse = {
  reportType: 'receivables',
  rows: [
    { partyName: 'Rajesh Medical', current: 4200, d30: 1800, d60: 0, d90: 0, d90plus: 0, total: 6000 },
    { partyName: 'Sharma Pharmacy', current: 0, d30: 3500, d60: 2200, d90: 0, d90plus: 0, total: 5700 },
    { partyName: 'Gupta Chemist', current: 2100, d30: 0, d60: 4500, d90: 3200, d90plus: 1500, total: 11300 },
    { partyName: 'Patel Drugs', current: 1500, d30: 1600, d60: 0, d90: 0, d90plus: 0, total: 3100 },
    { partyName: 'Singh Medical Store', current: 3000, d30: 2600, d60: 0, d90: 1800, d90plus: 0, total: 7400 },
    { partyName: 'Kumar Health Centre', current: 0, d30: 0, d60: 1200, d90: 0, d90plus: 800, total: 2000 },
    { partyName: 'Verma Pharma', current: 2200, d30: 0, d60: 0, d90: 0, d90plus: 0, total: 2200 },
    { partyName: 'Agarwal Medicos', current: 800, d30: 1000, d60: 0, d90: 0, d90plus: 0, total: 1800 },
  ],
  totals: { current: 13800, d30: 10500, d60: 7900, d90: 5000, d90plus: 2300, total: 39500 },
};

const DEMO_PAYABLES: AgingResponse = {
  reportType: 'payables',
  rows: [
    { partyName: 'Apollo Pharma Distributors', current: 8500, d30: 3200, d60: 0, d90: 0, d90plus: 0, total: 11700 },
    { partyName: 'MediSupply Corp', current: 4200, d30: 0, d60: 5800, d90: 2100, d90plus: 0, total: 12100 },
    { partyName: 'Global Pharmaceuticals', current: 0, d30: 6400, d60: 3100, d90: 0, d90plus: 1200, total: 10700 },
    { partyName: 'HealthFirst Wholesale', current: 3800, d30: 2100, d60: 0, d90: 0, d90plus: 0, total: 5900 },
    { partyName: 'NovaChem Labs', current: 1500, d30: 0, d60: 2400, d90: 0, d90plus: 0, total: 3900 },
  ],
  totals: { current: 18000, d30: 11700, d60: 11300, d90: 2100, d90plus: 1200, total: 44300 },
};

function partiesToAging(parties: { name: string; balance: number; type: string }[], filterType: 'receivables' | 'payables'): AgingResponse {
  const isReceivables = filterType === 'receivables';
  const filtered = parties.filter(p => {
    if (isReceivables) return p.type === 'customer' || p.balance > 0;
    return p.type === 'supplier' || p.balance < 0;
  });
  const rows = filtered.map(p => {
    const bal = isReceivables ? Math.abs(p.balance) : 0;
    return { partyName: p.name, current: bal, d30: 0, d60: 0, d90: 0, d90plus: 0, total: bal };
  });
  const c = rows.reduce((s, r) => s + r.current, 0);
  const t = rows.reduce((s, r) => s + r.total, 0);
  return { reportType: filterType, rows, totals: { current: c, d30: 0, d60: 0, d90: 0, d90plus: 0, total: t } };
}

interface OutstandingReportScreenProps { onClose: () => void }

export const OutstandingReportScreen: React.FC<OutstandingReportScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<AgingResponse | null>(null);
  const [reportType, setReportType] = useState<'receivables' | 'payables'>('receivables');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus([], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const parties = await api.reports.outstanding();
      setData(partiesToAging(parties, reportType));
    } catch {
      setData(reportType === 'receivables' ? DEMO_RECEIVABLES : DEMO_PAYABLES);
    }
  };

  useEffect(() => { load(); }, [reportType]);

  const columns = [
    { key: 'partyName', label: 'Party Name', width: 220 },
    { key: 'current', label: 'Current', width: 110, align: 'right' as const, mono: true },
    { key: 'd30', label: '0-30 Days', width: 110, align: 'right' as const, mono: true },
    { key: 'd60', label: '31-60 Days', width: 110, align: 'right' as const, mono: true },
    { key: 'd90', label: '61-90 Days', width: 110, align: 'right' as const, mono: true },
    { key: 'd90plus', label: '90+ Days', width: 110, align: 'right' as const, mono: true },
    { key: 'total', label: 'Total', width: 130, align: 'right' as const, mono: true },
  ];

  const rows = data?.rows ?? [];

  return (
    <WorkAreaScreenFrame title="OUTSTANDING / AGING REPORT" appLabel="Marg ERP 9+ — Reports > Outstanding" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>Report:</span>
        <button onClick={() => setReportType('receivables')} style={{ fontWeight: reportType === 'receivables' ? 'bold' : 'normal', background: reportType === 'receivables' ? '#d4d0c8' : '', cursor: 'pointer', padding: '1px 8px' }}>Receivables</button>
        <button onClick={() => setReportType('payables')} style={{ fontWeight: reportType === 'payables' ? 'bold' : 'normal', background: reportType === 'payables' ? '#d4d0c8' : '', cursor: 'pointer', padding: '1px 8px' }}>Payables</button>
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer', marginLeft: 8 }}>Refresh</button>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Loading...</div>
        ) : rows.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No outstanding data found.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={rows.map((r, i) => ({
              id: r.partyName,
              cells: {
                partyName: r.partyName,
                current: r.current.toFixed(2),
                d30: r.d30.toFixed(2),
                d60: r.d60.toFixed(2),
                d90: r.d90.toFixed(2),
                d90plus: r.d90plus.toFixed(2),
                total: r.total.toFixed(2),
              },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground={reportType === 'receivables' ? 'green' : 'blue'}
          />
        )}
      </div>

      {data && (
        <div style={{ padding: '4px 8px', background: 'var(--marg-bg-grid-header)', borderTop: '2px solid var(--marg-green-dark)', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <span>Current: ₹{data.totals.current.toFixed(2)}</span>
          <span>0-30: ₹{data.totals.d30.toFixed(2)}</span>
          <span>31-60: ₹{data.totals.d60.toFixed(2)}</span>
          <span>61-90: ₹{data.totals.d90.toFixed(2)}</span>
          <span>90+: ₹{data.totals.d90plus.toFixed(2)}</span>
          <span style={{ marginLeft: 'auto' }}>Total: ₹{data.totals.total.toFixed(2)}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Tab</strong>-Switch Type</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
