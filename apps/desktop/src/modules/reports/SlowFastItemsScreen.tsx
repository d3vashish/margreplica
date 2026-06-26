import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface SlowFastRow {
  itemName: string;
  avgRate: number;
  totalQty: number;
  totalAmount: number;
}

interface SlowFastResponse {
  fromDate: string;
  toDate: string;
  slow: SlowFastRow[];
  fast: SlowFastRow[];
  slowTotals: { qty: number; amount: number };
  fastTotals: { qty: number; amount: number };
}

interface SlowFastItemsScreenProps { onClose: () => void }

export const SlowFastItemsScreen: React.FC<SlowFastItemsScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<SlowFastResponse | null>(null);
  const [dateFrom, setDateFrom] = useState(() => { const d = new Date(); d.setDate(1); return d.toISOString().slice(0, 10); });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [threshold, setThreshold] = useState(10);
  const [view, setView] = useState<'slow' | 'fast'>('slow');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['dateFrom', 'dateTo'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const r = await api.reports.slowFastItems(dateFrom, dateTo, threshold);
      const mapFn = (items: typeof r.slow_items): SlowFastRow[] =>
        items.map(i => ({ itemName: i.item_name, avgRate: i.avg_rate, totalQty: i.total_qty, totalAmount: i.total_amount }));
      const slow = mapFn(r.slow_items);
      const fast = mapFn(r.fast_items);
      setData({
        fromDate: dateFrom, toDate: dateTo, slow, fast,
        slowTotals: { qty: slow.reduce((s, i) => s + i.totalQty, 0), amount: slow.reduce((s, i) => s + i.totalAmount, 0) },
        fastTotals: { qty: fast.reduce((s, i) => s + i.totalQty, 0), amount: fast.reduce((s, i) => s + i.totalAmount, 0) },
      });
    } catch { setData(null); }
  };

  const columns = [
    { key: 'itemName', label: 'Item Name', width: 280 },
    { key: 'avgRate', label: 'Avg Rate', width: 100, align: 'right' as const, mono: true },
    { key: 'totalQty', label: 'Total Qty', width: 100, align: 'right' as const, mono: true },
    { key: 'totalAmount', label: 'Total Amount', width: 130, align: 'right' as const, mono: true },
  ];

  const rows = (view === 'slow' ? data?.slow : data?.fast) ?? [];
  const totals = view === 'slow' ? data?.slowTotals : data?.fastTotals;

  return (
    <WorkAreaScreenFrame title={`${view === 'slow' ? 'SLOW' : 'FAST'} MOVING ITEMS`} appLabel="Marg ERP 9+ — Reports > Slow / Fast Moving" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)', flexWrap: 'wrap' }}>
        <span>From:</span>
        <input id="dateFrom" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ width: 130, fontFamily: 'inherit' }} />
        <span>To:</span>
        <input id="dateTo" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ width: 130, fontFamily: 'inherit' }} />
        <span>Threshold:</span>
        <input type="number" value={threshold} onChange={e => setThreshold(Number(e.target.value))} style={{ width: 50, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
        <div style={{ width: 1, height: 20, background: 'var(--marg-divider)' }} />
        <button onClick={() => setView('slow')} style={{ fontWeight: view === 'slow' ? 'bold' : 'normal', background: view === 'slow' ? '#d4d0c8' : '', cursor: 'pointer', padding: '1px 6px' }}>Slow</button>
        <button onClick={() => setView('fast')} style={{ fontWeight: view === 'fast' ? 'bold' : 'normal', background: view === 'fast' ? '#d4d0c8' : '', cursor: 'pointer', padding: '1px 6px' }}>Fast</button>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select dates and press Show.</div>
        ) : rows.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No items found.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={rows.map((r, i) => ({
              id: r.itemName,
              cells: {
                itemName: r.itemName,
                avgRate: r.avgRate.toFixed(2),
                totalQty: r.totalQty.toFixed(0),
                totalAmount: r.totalAmount.toFixed(2),
              },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground="green"
          />
        )}
      </div>

      {totals && (
        <div style={{ padding: '4px 8px', background: 'var(--marg-bg-grid-header)', borderTop: '2px solid var(--marg-green-dark)', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', display: 'flex', gap: 16 }}>
          <span>Total Qty: {totals.qty.toFixed(0)}</span>
          <span style={{ marginLeft: 'auto' }}>Total Amount: ₹{totals.amount.toFixed(2)}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Tab</strong>-Toggle Slow/Fast</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
