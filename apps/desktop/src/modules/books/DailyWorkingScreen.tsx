import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';

const API_BASE = 'http://localhost:3000/api/v1';

interface DwInvoice { invoiceNo: string; partyName: string | null; netAmount: string }
interface DwResponse {
  date: string
  sales: { count: number; total: string; invoices: DwInvoice[] }
  purchases: { count: number; total: string; invoices: DwInvoice[] }
}

interface DailyWorkingScreenProps { onClose: () => void }

export const DailyWorkingScreen: React.FC<DailyWorkingScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<DwResponse | null>(null);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [showSales, setShowSales] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['date'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/reports/daily-working?date=${date}`);
      if (res.ok) setData(await res.json());
    } catch {}
  };

  const invoiceCols = [
    { key: 'invoiceNo', label: 'Invoice No', width: 130 },
    { key: 'partyName', label: 'Party', width: 250 },
    { key: 'amount', label: 'Amount', width: 130, align: 'right' as const },
  ];

  const invoices = data ? (showSales ? data.sales.invoices : data.purchases.invoices) : [];

  return (
    <WorkAreaScreenFrame title="DAILY WORKING" appLabel="Marg ERP 9+ — Daily Reports > Working" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>Date:</span>
        <input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
        {data && (
          <span style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)', marginLeft: 8 }}>
            Sales: {data.sales.count} ({parseFloat(data.sales.total).toFixed(2)}) | Purchases: {data.purchases.count} ({parseFloat(data.purchases.total).toFixed(2)})
          </span>
        )}
        <div style={{ marginLeft: 16, display: 'flex', gap: 4 }}>
          <button onClick={() => setShowSales(true)} style={{ fontWeight: showSales ? 'bold' : 'normal', background: showSales ? '#d4d0c8' : '', cursor: 'pointer' }}>Sales</button>
          <button onClick={() => setShowSales(false)} style={{ fontWeight: !showSales ? 'bold' : 'normal', background: !showSales ? '#d4d0c8' : '', cursor: 'pointer' }}>Purchases</button>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select date and press Show.</div>
        ) : invoices.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No {showSales ? 'sales' : 'purchases'} found for this date.</div>
        ) : (
          <MargTable
            columns={invoiceCols}
            rows={invoices.map((r, i) => ({ id: r.invoiceNo, cells: { invoiceNo: r.invoiceNo, partyName: r.partyName || '', amount: parseFloat(r.netAmount || '0').toFixed(2) }, isFocused: i === selectedIndex }))}
            emptyRowCount={0}
            headerBackground={showSales ? 'green' : 'blue'}
          />
        )}
      </div>

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
