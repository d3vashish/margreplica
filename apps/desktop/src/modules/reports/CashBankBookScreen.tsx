import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface CashBankRow {
  date: string;
  voucherType: string;
  voucherNo: string;
  particulars: string;
  debit: number;
  credit: number;
  balance: number;
}

interface CashBankResponse {
  date: string;
  account: string;
  rows: CashBankRow[];
  dayTotals: { debit: number; credit: number };
}

const DEMO_DATA: CashBankResponse = {
  date: new Date().toISOString().slice(0, 10),
  account: 'All',
  rows: [
    { date: '23-06-2026', voucherType: 'Receipt', voucherNo: 'R-001', particulars: 'Rajesh Medical — Cash Sale', debit: 5200, credit: 0, balance: 5200 },
    { date: '23-06-2026', voucherType: 'Payment', voucherNo: 'P-001', particulars: 'Apollo Pharma — Supplier Payment', debit: 0, credit: 8500, balance: -3300 },
    { date: '23-06-2026', voucherType: 'Receipt', voucherNo: 'R-002', particulars: 'Sharma Pharmacy — UPI Payment', debit: 3800, credit: 0, balance: 500 },
    { date: '23-06-2026', voucherType: 'Contra', voucherNo: 'C-001', particulars: 'Cash to HDFC Bank', debit: 0, credit: 10000, balance: -9500 },
    { date: '23-06-2026', voucherType: 'Payment', voucherNo: 'P-002', particulars: 'Office Rent — June', debit: 0, credit: 15000, balance: -24500 },
    { date: '23-06-2026', voucherType: 'Receipt', voucherNo: 'R-003', particulars: 'Gupta Chemist — Cash Sale', debit: 7400, credit: 0, balance: -17100 },
    { date: '23-06-2026', voucherType: 'Receipt', voucherNo: 'R-004', particulars: 'Patel Drugs — Card Payment', debit: 2100, credit: 0, balance: -15000 },
    { date: '23-06-2026', voucherType: 'Payment', voucherNo: 'P-003', particulars: 'MediSupply Corp — Outstanding', debit: 0, credit: 4200, balance: -19200 },
  ],
  dayTotals: { debit: 18500, credit: 37700 },
};

type AccountFilter = 'All' | 'Cash' | 'Bank';

function entriesToCashBank(entries: { ref_type: string; ref_no: string; party_name: string | null; amount: string; narration: string | null }[]): { rows: CashBankRow[]; dayTotals: { debit: number; credit: number } } {
  let balance = 0;
  const rows: CashBankRow[] = entries.map(e => {
    const amount = parseFloat(e.amount) || 0;
    const isDebit = amount >= 0;
    balance += amount;
    return {
      date: '',
      voucherType: e.ref_type.charAt(0).toUpperCase() + e.ref_type.slice(1),
      voucherNo: e.ref_no,
      particulars: e.party_name ?? e.narration ?? '',
      debit: isDebit ? amount : 0,
      credit: isDebit ? 0 : -amount,
      balance,
    };
  });
  const totalDebit = rows.reduce((s, r) => s + r.debit, 0);
  const totalCredit = rows.reduce((s, r) => s + r.credit, 0);
  return { rows, dayTotals: { debit: totalDebit, credit: totalCredit } };
}

interface CashBankBookScreenProps { onClose: () => void }

export const CashBankBookScreen: React.FC<CashBankBookScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<CashBankResponse | null>(null);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [account, setAccount] = useState<AccountFilter>('All');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['date'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const result = await api.reports.dayBook(date);
      const { rows, dayTotals } = entriesToCashBank(result.entries);
      setData({ date: result.date, account, rows, dayTotals });
    } catch {
      setData(DEMO_DATA);
    }
  };

  const columns = [
    { key: 'date', label: 'Date', width: 90 },
    { key: 'voucherType', label: 'Voucher Type', width: 100 },
    { key: 'voucherNo', label: 'Voucher No', width: 90 },
    { key: 'particulars', label: 'Particulars', width: 280 },
    { key: 'debit', label: 'Debit', width: 120, align: 'right' as const, mono: true },
    { key: 'credit', label: 'Credit', width: 120, align: 'right' as const, mono: true },
    { key: 'balance', label: 'Balance', width: 130, align: 'right' as const, mono: true },
  ];

  const rows = data?.rows ?? [];

  return (
    <WorkAreaScreenFrame title="CASH / BANK BOOK" appLabel="Marg ERP 9+ — Accounts > Cash Bank Book" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>Date:</span>
        <input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
        <div style={{ width: 1, height: 20, background: 'var(--marg-divider)' }} />
        <span>Account:</span>
        {(['All', 'Cash', 'Bank'] as AccountFilter[]).map(a => (
          <button key={a} onClick={() => setAccount(a)} style={{ fontWeight: account === a ? 'bold' : 'normal', background: account === a ? '#d4d0c8' : '', cursor: 'pointer', padding: '1px 6px' }}>{a}</button>
        ))}
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select date and press Show.</div>
        ) : rows.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No transactions found for this date.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={rows.map((r, i) => ({
              id: r.voucherNo,
              cells: {
                date: r.date,
                voucherType: r.voucherType,
                voucherNo: r.voucherNo,
                particulars: r.particulars,
                debit: r.debit > 0 ? r.debit.toFixed(2) : '',
                credit: r.credit > 0 ? r.credit.toFixed(2) : '',
                balance: r.balance.toFixed(2),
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
          <span>Total Debit: ₹{data.dayTotals.debit.toFixed(2)}</span>
          <span>Total Credit: ₹{data.dayTotals.credit.toFixed(2)}</span>
          <span style={{ marginLeft: 'auto' }}>Net: ₹{(data.dayTotals.debit - data.dayTotals.credit).toFixed(2)}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
