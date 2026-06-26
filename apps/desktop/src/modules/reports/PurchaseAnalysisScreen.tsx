import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface AnalysisRow {
  partyName: string;
  totalPurchases: number;
  totalQty: number;
  totalAmount: number;
}

interface PurchaseAnalysisResponse {
  dateFrom: string;
  dateTo: string;
  rows: AnalysisRow[];
  summary: { totalPurchases: number; totalQty: number; totalAmount: number };
}

const DEMO_DATA: PurchaseAnalysisResponse = {
  dateFrom: '2026-06-01',
  dateTo: '2026-06-23',
  rows: [
    { partyName: 'Apollo Pharma Distributors', totalPurchases: 5, totalQty: 1200, totalAmount: 85000 },
    { partyName: 'MediSupply Corp', totalPurchases: 3, totalQty: 800, totalAmount: 62000 },
    { partyName: 'Global Pharmaceuticals', totalPurchases: 7, totalQty: 2100, totalAmount: 148000 },
    { partyName: 'HealthFirst Wholesale', totalPurchases: 2, totalQty: 450, totalAmount: 32000 },
    { partyName: 'NovaChem Labs', totalPurchases: 4, totalQty: 950, totalAmount: 71000 },
  ],
  summary: { totalPurchases: 21, totalQty: 5500, totalAmount: 398000 },
};

interface PurchaseAnalysisScreenProps { onClose: () => void }

export const PurchaseAnalysisScreen: React.FC<PurchaseAnalysisScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<PurchaseAnalysisResponse | null>(null);
  const [dateFrom, setDateFrom] = useState(() => { const d = new Date(); d.setDate(1); return d.toISOString().slice(0, 10); });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['dateFrom', 'dateTo'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const r = await api.reports.purchaseAnalysis(dateFrom, dateTo);
      const rows: AnalysisRow[] = r.analyses.map(a => ({
        partyName: a.party_name,
        totalPurchases: a.total_purchases,
        totalQty: a.total_qty,
        totalAmount: a.total_amount,
      }));
      setData({ dateFrom, dateTo, rows, summary: { totalPurchases: r.summary.total_purchases, totalQty: r.summary.total_qty, totalAmount: r.summary.total_amount } });
    } catch {
      setData(DEMO_DATA);
    }
  };

  const columns = [
    { key: 'partyName', label: 'Party Name', width: 280 },
    { key: 'totalPurchases', label: 'Bills', width: 70, align: 'right' as const, mono: true },
    { key: 'totalQty', label: 'Total Qty', width: 100, align: 'right' as const, mono: true },
    { key: 'totalAmount', label: 'Total Amount', width: 140, align: 'right' as const, mono: true },
  ];

  const rows = data?.rows ?? [];

  return (
    <WorkAreaScreenFrame title="PURCHASE ANALYSIS" appLabel="Marg ERP 9+ — Reports > Purchase Analysis" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)', flexWrap: 'wrap' }}>
        <span>From:</span>
        <input id="dateFrom" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <span>To:</span>
        <input id="dateTo" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select dates and press Show.</div>
        ) : rows.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No data found.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={rows.map((r, i) => ({
              id: r.partyName,
              cells: {
                partyName: r.partyName,
                totalPurchases: r.totalPurchases,
                totalQty: r.totalQty.toFixed(0),
                totalAmount: r.totalAmount.toFixed(2),
              },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground="blue"
          />
        )}
      </div>

      {data && (
        <div style={{ padding: '4px 8px', background: 'var(--marg-bg-grid-header)', borderTop: '2px solid var(--marg-green-dark)', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <span>Bills: {data.summary.totalPurchases}</span>
          <span>Qty: {data.summary.totalQty.toFixed(0)}</span>
          <span style={{ marginLeft: 'auto' }}>Amount: ₹{data.summary.totalAmount.toFixed(2)}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
