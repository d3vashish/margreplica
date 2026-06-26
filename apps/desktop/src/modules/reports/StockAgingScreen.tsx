import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface AgingEntry {
  itemName: string;
  batchNo: string;
  expiryDate: string | null;
  quantity: number;
  daysUntilExpiry: number | null;
}

interface StockAgingResponse {
  expired: AgingEntry[];
  critical: AgingEntry[];
  warning: AgingEntry[];
  good: AgingEntry[];
  counts: { expired: number; critical: number; warning: number; good: number };
}

type AgingBucket = 'expired' | 'critical' | 'warning' | 'good';

const BUCKET_LABELS: Record<AgingBucket, string> = {
  expired: 'Expired',
  critical: 'Critical (0-30 days)',
  warning: 'Warning (31-90 days)',
  good: 'Good (90+ days)',
};

interface StockAgingScreenProps { onClose: () => void }

export const StockAgingScreen: React.FC<StockAgingScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<StockAgingResponse | null>(null);
  const [bucket, setBucket] = useState<AgingBucket>('expired');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus([], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const r = await api.reports.stockAging();
      const mapFn = (items: typeof r.expired): AgingEntry[] =>
        items.map(i => ({ itemName: i.item_name, batchNo: i.batch_no, expiryDate: i.expiry_date, quantity: i.quantity, daysUntilExpiry: i.days_until_expiry }));
      setData({
        expired: mapFn(r.expired),
        critical: mapFn(r.critical),
        warning: mapFn(r.warning),
        good: mapFn(r.good),
        counts: {
          expired: r.expired.length,
          critical: r.critical.length,
          warning: r.warning.length,
          good: r.good.length,
        },
      });
    } catch { setData(null); }
  };

  const columns = [
    { key: 'itemName', label: 'Item Name', width: 220 },
    { key: 'batchNo', label: 'Batch No', width: 120 },
    { key: 'expiryDate', label: 'Expiry', width: 100 },
    { key: 'quantity', label: 'Qty', width: 80, align: 'right' as const, mono: true },
    { key: 'daysUntilExpiry', label: 'Days Left', width: 90, align: 'right' as const, mono: true },
  ];

  const rows = data ? data[bucket] : [];
  const count = data?.counts[bucket] ?? 0;

  return (
    <WorkAreaScreenFrame title="STOCK AGING" appLabel="Marg ERP 9+ — Reports > Stock Aging" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)', flexWrap: 'wrap' }}>
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Refresh</button>
        <div style={{ width: 1, height: 20, background: 'var(--marg-divider)' }} />
        {(Object.keys(BUCKET_LABELS) as AgingBucket[]).map(b => (
          <button key={b} onClick={() => setBucket(b)} style={{ fontWeight: bucket === b ? 'bold' : 'normal', background: bucket === b ? '#d4d0c8' : '', cursor: 'pointer', padding: '1px 6px' }}>
            {BUCKET_LABELS[b]} ({data?.counts[b] ?? 0})
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Press Refresh to load data.</div>
        ) : rows.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No {BUCKET_LABELS[bucket].toLowerCase()} items.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={rows.map((r, i) => ({
              id: r.batchNo || r.itemName + i,
              cells: {
                itemName: r.itemName,
                batchNo: r.batchNo,
                expiryDate: r.expiryDate ?? '-',
                quantity: r.quantity.toFixed(0),
                daysUntilExpiry: r.daysUntilExpiry !== null ? String(r.daysUntilExpiry) : '-',
              },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground="green"
          />
        )}
      </div>

      <div style={{ padding: '4px 8px', background: 'var(--marg-bg-grid-header)', borderTop: '2px solid var(--marg-green-dark)', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', display: 'flex', gap: 16 }}>
        <span>Total: {count} items</span>
      </div>

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Tab</strong>-Switch Bucket</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
