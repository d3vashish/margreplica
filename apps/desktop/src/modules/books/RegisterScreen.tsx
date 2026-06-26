import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';

const API_BASE = 'http://localhost:3000/api/v1';

interface RegRow { invoiceNo?: string; entryNo?: string; invoiceDate: string; partyName: string | null; subtotal: string; discountAmount: string; gstAmount: string; netAmount: string }
interface RegResponse { period: { from: string; to: string }; rows: RegRow[]; totals: { subtotal: number; discount: number; gst: number; net: number } }

interface RegisterScreenProps { onClose: () => void; title: string; endpoint: string; appLabel: string; headerColor: 'green' | 'blue' }

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ onClose, title, endpoint, appLabel, headerColor }) => {
  const [data, setData] = useState<RegResponse | null>(null);
  const [from, setFrom] = useState(() => { const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 10); });
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['from', 'to'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}${endpoint}?from=${from}&to=${to}`);
      if (res.ok) setData(await res.json());
    } catch {}
  };

  const columns = [
    { key: 'invoiceNo', label: 'Invoice No', width: 120 },
    { key: 'date', label: 'Date', width: 100, align: 'center' as const },
    { key: 'partyName', label: 'Party', width: 200 },
    { key: 'subtotal', label: 'Subtotal', width: 110, align: 'right' as const },
    { key: 'discountAmount', label: 'Discount', width: 100, align: 'right' as const },
    { key: 'gstAmount', label: 'GST', width: 100, align: 'right' as const },
    { key: 'netAmount', label: 'Net', width: 110, align: 'right' as const },
  ];

  return (
    <WorkAreaScreenFrame title={title} appLabel={appLabel} onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>From:</span><input id="from" type="date" value={from} onChange={e => setFrom(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); focus.setCurrentId('to'); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <span>To:</span><input id="to" type="date" value={to} onChange={e => setTo(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select period and press Show.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={data.rows.map((r, i) => ({
              id: (r.invoiceNo || r.entryNo || '') + i,
              cells: {
                invoiceNo: r.invoiceNo || r.entryNo || '',
                date: r.invoiceDate,
                partyName: r.partyName || '',
                subtotal: r.subtotal ? parseFloat(r.subtotal).toFixed(2) : '0.00',
                discountAmount: r.discountAmount ? parseFloat(r.discountAmount).toFixed(2) : '0.00',
                gstAmount: r.gstAmount ? parseFloat(r.gstAmount).toFixed(2) : '0.00',
                netAmount: r.netAmount ? parseFloat(r.netAmount).toFixed(2) : '0.00',
              },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground={headerColor}
          />
        )}
      </div>

      {data && (
        <div style={{ padding: '2px 8px', background: '#d4d0c8', borderTop: '1px solid var(--marg-border-light)', fontSize: 'var(--marg-font-size-xs)', display: 'flex', gap: 16, fontWeight: 'bold' }}>
          <span>Subtotal: {data.totals.subtotal.toFixed(2)}</span>
          <span>Discount: {data.totals.discount.toFixed(2)}</span>
          <span>GST: {data.totals.gst.toFixed(2)}</span>
          <span>Net: {data.totals.net.toFixed(2)}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
