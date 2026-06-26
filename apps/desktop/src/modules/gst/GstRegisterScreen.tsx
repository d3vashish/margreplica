import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';

const API_BASE = 'http://localhost:3000/api/v1';

interface GstRow {
  invoiceNo: string
  invoiceDate: string
  partyName: string | null
  taxableValue: string | null
  cgst: string | null
  sgst: string | null
  igst: string | null
}

interface GstRegisterResponse {
  period: { from: string; to: string }
  sales: { rows: GstRow[]; totals: Record<string, number> }
  purchases: { rows: GstRow[]; totals: Record<string, number> }
}

interface GstRegisterScreenProps {
  onClose: () => void;
}

export const GstRegisterScreen: React.FC<GstRegisterScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<GstRegisterResponse | null>(null);
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 10);
  });
  const [toDate, setToDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [showSales, setShowSales] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['from', 'to'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/gst/register?from=${fromDate}&to=${toDate}`);
      if (res.ok) setData(await res.json());
    } catch {}
  };

  const rows = data ? (showSales ? data.sales.rows : data.purchases.rows) : [];
  const totals = data ? (showSales ? data.sales.totals : data.purchases.totals) : null;

  const columns = [
    { key: 'invoiceNo', label: 'Invoice No', width: 120 },
    { key: 'invoiceDate', label: 'Date', width: 100, align: 'center' as const },
    { key: 'partyName', label: 'Party', width: 200 },
    { key: 'taxableValue', label: 'Taxable', width: 100, align: 'right' as const },
    { key: 'gstRate', label: 'GST%', width: 60, align: 'center' as const },
    { key: 'cgst', label: 'CGST', width: 100, align: 'right' as const },
    { key: 'sgst', label: 'SGST', width: 100, align: 'right' as const },
    { key: 'igst', label: 'IGST', width: 100, align: 'right' as const },
  ];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, rows.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)); }
  };

  const handleFromKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); focus.setCurrentId('to'); }
  };

  const handleToKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); load(); }
  };

  return (
    <WorkAreaScreenFrame title="GST REGISTER" appLabel="Marg ERP 9+ — GST > Register" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>From:</span>
        <input id="from" type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} onKeyDown={handleFromKeyDown}
          style={{ width: 130, fontFamily: 'inherit' }} />
        <span>To:</span>
        <input id="to" type="date" value={toDate} onChange={e => setToDate(e.target.value)} onKeyDown={handleToKeyDown}
          style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ marginLeft: 8, fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
        <div style={{ marginLeft: 16, display: 'flex', gap: 4 }}>
          <button onClick={() => setShowSales(true)} style={{ fontWeight: showSales ? 'bold' : 'normal', background: showSales ? '#d4d0c8' : '', cursor: 'pointer' }}>Sales</button>
          <button onClick={() => setShowSales(false)} style={{ fontWeight: !showSales ? 'bold' : 'normal', background: !showSales ? '#d4d0c8' : '', cursor: 'pointer' }}>Purchase</button>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }} tabIndex={0} onKeyDown={handleKeyDown}>
        {rows.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No data for selected period. Enter dates and press Show.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={rows.map((r, i) => ({
              id: r.invoiceNo + i,
              cells: {
                invoiceNo: r.invoiceNo,
                invoiceDate: r.invoiceDate,
                partyName: r.partyName || '',
                taxableValue: parseFloat(r.taxableValue || '0').toFixed(2),
                gstRate: '',
                cgst: parseFloat(r.cgst || '0').toFixed(2),
                sgst: parseFloat(r.sgst || '0').toFixed(2),
                igst: parseFloat(r.igst || '0').toFixed(2),
              },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground={showSales ? 'green' : 'blue'}
          />
        )}
      </div>

      {totals && (
        <div style={{ padding: '2px 8px', background: '#d4d0c8', borderTop: '1px solid var(--marg-border-light)', fontSize: 'var(--marg-font-size-xs)', display: 'flex', gap: 16 }}>
          <span><strong>Taxable:</strong> {totals.taxableValue.toFixed(2)}</span>
          <span><strong>CGST:</strong> {totals.cgst.toFixed(2)}</span>
          <span><strong>SGST:</strong> {totals.sgst.toFixed(2)}</span>
          <span><strong>IGST:</strong> {totals.igst.toFixed(2)}</span>
          <span><strong>Total GST:</strong> {totals.totalGst.toFixed(2)}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>↑↓</strong>-Navigate</span>
        <span><strong>Enter</strong>-Refresh</span>
        <span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
