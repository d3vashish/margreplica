import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface ItemRow {
  itemName: string;
  hsn: string;
  qtySold: number;
  grossAmount: number;
  tax: number;
  netAmount: number;
  profit: number | null;
}

interface ItemWiseResponse {
  dateFrom: string;
  dateTo: string;
  rows: ItemRow[];
  totals: { qtySold: number; grossAmount: number; tax: number; netAmount: number; profit: number | null };
}

const DEMO_DATA: ItemWiseResponse = {
  dateFrom: '2026-06-01',
  dateTo: '2026-06-23',
  rows: [
    { itemName: 'Paracetamol 500mg', hsn: '3004', qtySold: 240, grossAmount: 4800, tax: 864, netAmount: 5664, profit: 960 },
    { itemName: 'Amoxicillin 250mg', hsn: '3004', qtySold: 180, grossAmount: 5400, tax: 972, netAmount: 6372, profit: 1350 },
    { itemName: 'Cetirizine 10mg', hsn: '3004', qtySold: 150, grossAmount: 2250, tax: 405, netAmount: 2655, profit: 450 },
    { itemName: 'Pantoprazole 40mg', hsn: '3004', qtySold: 120, grossAmount: 4800, tax: 864, netAmount: 5664, profit: 1200 },
    { itemName: 'Metformin 500mg', hsn: '3004', qtySold: 200, grossAmount: 3000, tax: 540, netAmount: 3540, profit: 600 },
    { itemName: 'Azithromycin 500mg', hsn: '3004', qtySold: 90, grossAmount: 5400, tax: 972, netAmount: 6372, profit: 1350 },
    { itemName: 'Ibuprofen 400mg', hsn: '3004', qtySold: 160, grossAmount: 2400, tax: 432, netAmount: 2832, profit: 480 },
    { itemName: 'Omeprazole 20mg', hsn: '3004', qtySold: 110, grossAmount: 2750, tax: 495, netAmount: 3245, profit: 550 },
    { itemName: 'Dolo 650', hsn: '3004', qtySold: 300, grossAmount: 4500, tax: 810, netAmount: 5310, profit: 900 },
    { itemName: 'Becosules Caps', hsn: '3004', qtySold: 100, grossAmount: 1500, tax: 270, netAmount: 1770, profit: 300 },
    { itemName: 'Crocin Advance', hsn: '3004', qtySold: 80, grossAmount: 1200, tax: 216, netAmount: 1416, profit: 240 },
    { itemName: 'Allegra 120mg', hsn: '3004', qtySold: 60, grossAmount: 3600, tax: 648, netAmount: 4248, profit: 900 },
  ],
  totals: { qtySold: 1790, grossAmount: 41600, tax: 7488, netAmount: 49088, profit: 9280 },
};

type SortKey = 'qtySold' | 'netAmount';

interface ItemWiseSalesScreenProps { onClose: () => void }

export const ItemWiseSalesScreen: React.FC<ItemWiseSalesScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<ItemWiseResponse | null>(null);
  const [dateFrom, setDateFrom] = useState(() => { const d = new Date(); d.setDate(1); return d.toISOString().slice(0, 10); });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [sortBy, setSortBy] = useState<SortKey>('netAmount');
  const [topN, setTopN] = useState<number>(10);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['dateFrom', 'dateTo'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const result = await api.reports.itemWiseSales(dateFrom, dateTo);
      const rows: ItemRow[] = result.items.map(i => ({
        itemName: i.item_name,
        hsn: '',
        qtySold: i.total_qty,
        grossAmount: i.total_amount,
        tax: 0,
        netAmount: i.total_amount,
        profit: null,
      }));
      const tQty = rows.reduce((s, r) => s + r.qtySold, 0);
      const tGross = rows.reduce((s, r) => s + r.grossAmount, 0);
      setData({ dateFrom: result.from_date, dateTo: result.to_date, rows, totals: { qtySold: tQty, grossAmount: tGross, tax: 0, netAmount: tGross, profit: null } });
    } catch {
      setData(DEMO_DATA);
    }
  };

  const columns = [
    { key: 'itemName', label: 'Item Name', width: 220 },
    { key: 'hsn', label: 'HSN', width: 80 },
    { key: 'qtySold', label: 'Qty Sold', width: 80, align: 'right' as const, mono: true },
    { key: 'grossAmount', label: 'Gross Amt', width: 120, align: 'right' as const, mono: true },
    { key: 'tax', label: 'Tax', width: 100, align: 'right' as const, mono: true },
    { key: 'netAmount', label: 'Net Amount', width: 120, align: 'right' as const, mono: true },
    { key: 'profit', label: 'Profit', width: 100, align: 'right' as const, mono: true },
  ];

  const sorted = [...(data?.rows ?? [])].sort((a, b) => b[sortBy] - a[sortBy]);
  const displayRows = topN > 0 ? sorted.slice(0, topN) : sorted;

  return (
    <WorkAreaScreenFrame title="ITEM-WISE SALES" appLabel="Marg ERP 9+ — Reports > Item-wise Sales" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)', flexWrap: 'wrap' }}>
        <span>From:</span>
        <input id="dateFrom" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <span>To:</span>
        <input id="dateTo" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
        <div style={{ width: 1, height: 20, background: 'var(--marg-divider)' }} />
        <span>Sort:</span>
        <button onClick={() => setSortBy('netAmount')} style={{ fontWeight: sortBy === 'netAmount' ? 'bold' : 'normal', background: sortBy === 'netAmount' ? '#d4d0c8' : '', cursor: 'pointer', padding: '1px 6px' }}>Amount</button>
        <button onClick={() => setSortBy('qtySold')} style={{ fontWeight: sortBy === 'qtySold' ? 'bold' : 'normal', background: sortBy === 'qtySold' ? '#d4d0c8' : '', cursor: 'pointer', padding: '1px 6px' }}>Qty</button>
        <div style={{ width: 1, height: 20, background: 'var(--marg-divider)' }} />
        <span>Top:</span>
        {[10, 20, 50, 0].map(n => (
          <button key={n} onClick={() => setTopN(n)} style={{ fontWeight: topN === n ? 'bold' : 'normal', background: topN === n ? '#d4d0c8' : '', cursor: 'pointer', padding: '1px 6px' }}>{n === 0 ? 'All' : n}</button>
        ))}
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select dates and press Show.</div>
        ) : displayRows.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No data found.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={displayRows.map((r, i) => ({
              id: r.itemName,
              cells: {
                itemName: r.itemName,
                hsn: r.hsn,
                qtySold: r.qtySold,
                grossAmount: r.grossAmount.toFixed(2),
                tax: r.tax.toFixed(2),
                netAmount: r.netAmount.toFixed(2),
                profit: r.profit !== null ? r.profit.toFixed(2) : '-',
              },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground="green"
          />
        )}
      </div>

      {data && data.totals.profit !== null && (
        <div style={{ padding: '4px 8px', background: 'var(--marg-bg-grid-header)', borderTop: '2px solid var(--marg-green-dark)', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <span>Qty: {data.totals.qtySold}</span>
          <span>Gross: ₹{data.totals.grossAmount.toFixed(2)}</span>
          <span>Tax: ₹{data.totals.tax.toFixed(2)}</span>
          <span>Net: ₹{data.totals.netAmount.toFixed(2)}</span>
          <span style={{ marginLeft: 'auto' }}>Profit: ₹{data.totals.profit!.toFixed(2)}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
