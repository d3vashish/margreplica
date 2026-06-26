import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface PartyRow {
  partyName: string;
  billCount: number;
  grossAmount: number;
  discount: number;
  tax: number;
  netAmount: number;
  outstanding: number;
}

interface PartyWiseResponse {
  dateFrom: string;
  dateTo: string;
  rows: PartyRow[];
  totals: { billCount: number; grossAmount: number; discount: number; tax: number; netAmount: number; outstanding: number };
}

const DEMO_DATA: PartyWiseResponse = {
  dateFrom: '2026-06-01',
  dateTo: '2026-06-23',
  rows: [
    { partyName: 'Rajesh Medical', billCount: 12, grossAmount: 28500, discount: 1425, tax: 4854, netAmount: 31929, outstanding: 4200 },
    { partyName: 'Sharma Pharmacy', billCount: 8, grossAmount: 19200, discount: 960, tax: 3283.20, netAmount: 21523.20, outstanding: 0 },
    { partyName: 'Gupta Chemist', billCount: 15, grossAmount: 42000, discount: 2100, tax: 7182, netAmount: 47082, outstanding: 8500 },
    { partyName: 'Patel Drugs', billCount: 6, grossAmount: 11400, discount: 570, tax: 1949.40, netAmount: 12779.40, outstanding: 3100 },
    { partyName: 'Singh Medical Store', billCount: 10, grossAmount: 24800, discount: 1240, tax: 4243.20, netAmount: 27803.20, outstanding: 5600 },
    { partyName: 'Kumar Health Centre', billCount: 5, grossAmount: 8900, discount: 445, tax: 1522.80, netAmount: 9977.80, outstanding: 0 },
    { partyName: 'Verma Pharma', billCount: 9, grossAmount: 16500, discount: 825, tax: 2821.50, netAmount: 18496.50, outstanding: 2200 },
    { partyName: 'Agarwal Medicos', billCount: 7, grossAmount: 13200, discount: 660, tax: 2257.20, netAmount: 14797.20, outstanding: 1800 },
  ],
  totals: { billCount: 72, grossAmount: 164500, discount: 8225, tax: 28173.30, netAmount: 184448.30, outstanding: 25400 },
};

function partiesToPartyRows(parties: { name: string; total_sales: number; total_purchases: number; balance: number }[]): PartyRow[] {
  return parties.map(p => ({
    partyName: p.name,
    billCount: 1,
    grossAmount: p.total_sales + p.total_purchases,
    discount: 0,
    tax: 0,
    netAmount: p.total_sales + p.total_purchases,
    outstanding: Math.abs(p.balance),
  }));
}

interface PartyWiseSalesScreenProps { onClose: () => void }

export const PartyWiseSalesScreen: React.FC<PartyWiseSalesScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<PartyWiseResponse | null>(null);
  const [dateFrom, setDateFrom] = useState(() => { const d = new Date(); d.setDate(1); return d.toISOString().slice(0, 10); });
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [partyType, setPartyType] = useState<'All' | 'Customer' | 'Supplier'>('All');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['dateFrom', 'dateTo'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const parties = await api.reports.outstanding();
      const rows = partiesToPartyRows(parties);
      const gross = rows.reduce((s, r) => s + r.grossAmount, 0);
      const net = rows.reduce((s, r) => s + r.netAmount, 0);
      const out = rows.reduce((s, r) => s + r.outstanding, 0);
      setData({ dateFrom, dateTo, rows, totals: { billCount: rows.length, grossAmount: gross, discount: 0, tax: 0, netAmount: net, outstanding: out } });
    } catch {
      setData(DEMO_DATA);
    }
  };

  const columns = [
    { key: 'partyName', label: 'Party Name', width: 220 },
    { key: 'billCount', label: 'Bills', width: 60, align: 'right' as const, mono: true },
    { key: 'grossAmount', label: 'Gross Amt', width: 120, align: 'right' as const, mono: true },
    { key: 'discount', label: 'Discount', width: 100, align: 'right' as const, mono: true },
    { key: 'tax', label: 'Tax', width: 100, align: 'right' as const, mono: true },
    { key: 'netAmount', label: 'Net Amount', width: 130, align: 'right' as const, mono: true },
    { key: 'outstanding', label: 'Outstanding', width: 120, align: 'right' as const, mono: true },
  ];

  const rows = data?.rows ?? [];

  return (
    <WorkAreaScreenFrame title="PARTY-WISE SALES" appLabel="Marg ERP 9+ — Reports > Party-wise Sales" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)', flexWrap: 'wrap' }}>
        <span>From:</span>
        <input id="dateFrom" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <span>To:</span>
        <input id="dateTo" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
        <div style={{ width: 1, height: 20, background: 'var(--marg-divider)' }} />
        <span>Party:</span>
        {(['All', 'Customer', 'Supplier'] as const).map(t => (
          <button key={t} onClick={() => setPartyType(t)} style={{ fontWeight: partyType === t ? 'bold' : 'normal', background: partyType === t ? '#d4d0c8' : '', cursor: 'pointer', padding: '1px 6px' }}>{t}</button>
        ))}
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
                billCount: r.billCount,
                grossAmount: r.grossAmount.toFixed(2),
                discount: r.discount.toFixed(2),
                tax: r.tax.toFixed(2),
                netAmount: r.netAmount.toFixed(2),
                outstanding: r.outstanding.toFixed(2),
              },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground="green"
          />
        )}
      </div>

      {data && (
        <div style={{ padding: '4px 8px', background: 'var(--marg-bg-grid-header)', borderTop: '2px solid var(--marg-green-dark)', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <span>Bills: {data.totals.billCount}</span>
          <span>Gross: ₹{data.totals.grossAmount.toFixed(2)}</span>
          <span>Disc: ₹{data.totals.discount.toFixed(2)}</span>
          <span>Tax: ₹{data.totals.tax.toFixed(2)}</span>
          <span>Net: ₹{data.totals.netAmount.toFixed(2)}</span>
          <span style={{ marginLeft: 'auto' }}>Outstanding: ₹{data.totals.outstanding.toFixed(2)}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
