import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';

const API_BASE = 'http://localhost:3000/api/v1';

interface Gstr1Invoice {
  invoiceNo: string
  date: string
  partyName: string | null
  partyGstin: string | null
  value: string | null
}

interface Gstr1Response {
  period: string
  summary: { totalInvoices: number; totalTaxable: number; totalGst: number }
  b2b: Gstr1Invoice[]
}

interface Gstr1ReportScreenProps {
  onClose: () => void;
}

export const Gstr1ReportScreen: React.FC<Gstr1ReportScreenProps> = ({ onClose }) => {
  const now = new Date();
  const defaultPeriod = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [period, setPeriod] = useState(defaultPeriod);
  const [data, setData] = useState<Gstr1Response | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['period'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/gst/gstr1?period=${period}`);
      if (res.ok) setData(await res.json());
    } catch {}
  };

  const columns = [
    { key: 'invoiceNo', label: 'Invoice No', width: 120 },
    { key: 'date', label: 'Date', width: 100, align: 'center' as const },
    { key: 'partyName', label: 'Buyer', width: 200 },
    { key: 'partyGstin', label: 'GSTIN', width: 150, align: 'center' as const },
    { key: 'value', label: 'Value', width: 120, align: 'right' as const },
  ];

  const handlePeriodKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); load(); }
  };

  const handleGridKeyDown = (e: React.KeyboardEvent) => {
    const rows = data?.b2b || [];
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, rows.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)); }
  };

  return (
    <WorkAreaScreenFrame title="GSTR-1 REPORT" appLabel="Marg ERP 9+ — GST > GSTR-1" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>Period (YYYY-MM):</span>
        <input id="period" value={period} onChange={e => setPeriod(e.target.value)} onKeyDown={handlePeriodKeyDown}
          style={{ width: 100, fontFamily: 'inherit' }} placeholder="2025-04" />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Generate</button>
        {data && (
          <span style={{ marginLeft: 12, fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)' }}>
            {data.summary.totalInvoices} invoices | Taxable: {data.summary.totalTaxable.toFixed(2)} | GST: {data.summary.totalGst.toFixed(2)}
          </span>
        )}
      </div>

      <div style={{ flex: 1, overflow: 'auto' }} tabIndex={0} onKeyDown={handleGridKeyDown}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Enter a period (e.g., 2025-04) and press Generate.</div>
        ) : data.b2b.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No invoices found for {period}.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={data.b2b.map((r, i) => ({
              id: r.invoiceNo,
              cells: {
                invoiceNo: r.invoiceNo,
                date: r.date,
                partyName: r.partyName || '',
                partyGstin: r.partyGstin || '',
                value: parseFloat(r.value || '0').toFixed(2),
              },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground="green"
          />
        )}
      </div>

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>↑↓</strong>-Navigate</span>
        <span><strong>Enter</strong>-Generate</span>
        <span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
