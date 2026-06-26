import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';

const API_BASE = 'http://localhost:3000/api/v1';

interface AnalysisRow { name: string; qty: number; amount: number; taxable: number }
interface AnalysisResponse {
  period: { from: string; to: string }
  groupBy: string
  rows: AnalysisRow[]
  totals: { qty: number; amount: number; taxable: number }
}

interface AnalysisScreenProps { onClose: () => void; title: string; endpoint: string; appLabel: string; headerColor: 'green' | 'blue' }

export const AnalysisScreen: React.FC<AnalysisScreenProps> = ({ onClose, title, endpoint, appLabel, headerColor }) => {
  const [data, setData] = useState<AnalysisResponse | null>(null);
  const [from, setFrom] = useState(() => { const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 10); });
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [groupBy, setGroupBy] = useState('item');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['from', 'to'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}${endpoint}?from=${from}&to=${to}&groupBy=${groupBy}`);
      if (res.ok) setData(await res.json());
    } catch {}
  };

  const columns = [
    { key: 'name', label: groupBy === 'item' ? 'Item' : 'Party', width: 250 },
    { key: 'qty', label: 'Qty', width: 100, align: 'right' as const },
    { key: 'taxable', label: 'Taxable', width: 130, align: 'right' as const },
    { key: 'amount', label: 'Amount', width: 130, align: 'right' as const },
  ];

  return (
    <WorkAreaScreenFrame title={title} appLabel={appLabel} onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>From:</span><input id="from" type="date" value={from} onChange={e => setFrom(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); focus.setCurrentId('to'); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <span>To:</span><input id="to" type="date" value={to} onChange={e => setTo(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
        <div style={{ marginLeft: 8, display: 'flex', gap: 4 }}>
          <button onClick={() => setGroupBy('item')} style={{ fontWeight: groupBy === 'item' ? 'bold' : 'normal', background: groupBy === 'item' ? '#d4d0c8' : '', cursor: 'pointer' }}>Item-wise</button>
          <button onClick={() => setGroupBy('party')} style={{ fontWeight: groupBy === 'party' ? 'bold' : 'normal', background: groupBy === 'party' ? '#d4d0c8' : '', cursor: 'pointer' }}>Party-wise</button>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select period and press Show.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={data.rows.map((r, i) => ({ id: r.name, cells: { name: r.name, qty: r.qty.toFixed(2), taxable: r.taxable.toFixed(2), amount: r.amount.toFixed(2) }, isFocused: i === selectedIndex }))}
            emptyRowCount={0}
            headerBackground={headerColor}
          />
        )}
      </div>

      {data && (
        <div style={{ padding: '2px 8px', background: '#d4d0c8', borderTop: '1px solid var(--marg-border-light)', fontSize: 'var(--marg-font-size-xs)', display: 'flex', gap: 16, fontWeight: 'bold' }}>
          <span>Qty: {data.totals.qty.toFixed(2)}</span>
          <span>Taxable: {data.totals.taxable.toFixed(2)}</span>
          <span>Amount: {data.totals.amount.toFixed(2)}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
