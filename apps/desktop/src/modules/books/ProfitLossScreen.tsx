import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';

const API_BASE = 'http://localhost:3000/api/v1';

interface PlRow { name: string; amount: number }
interface PlResponse {
  period: { from: string; to: string }
  income: PlRow[]
  expenses: PlRow[]
  totals: { income: number; expense: number; netProfit: number }
}

interface ProfitLossScreenProps { onClose: () => void }

export const ProfitLossScreen: React.FC<ProfitLossScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<PlResponse | null>(null);
  const [from, setFrom] = useState(() => { const d = new Date(); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 10); });
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const focus = useFieldFocus(['from', 'to'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/reports/profit-loss?from=${from}&to=${to}`);
      if (res.ok) setData(await res.json());
    } catch {}
  };

  const incomeColumns = [
    { key: 'name', label: 'Income', width: 250 },
    { key: 'amount', label: 'Amount', width: 130, align: 'right' as const },
  ];
  const expenseColumns = [
    { key: 'name', label: 'Expense', width: 250 },
    { key: 'amount', label: 'Amount', width: 130, align: 'right' as const },
  ];

  return (
    <WorkAreaScreenFrame title="PROFIT & LOSS" appLabel="Marg ERP 9+ — Final Reports > Profit & Loss" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>From:</span><input id="from" type="date" value={from} onChange={e => setFrom(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); focus.setCurrentId('to'); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <span>To:</span><input id="to" type="date" value={to} onChange={e => setTo(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 8, display: 'flex', gap: 16 }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select period and press Show.</div>
        ) : (
          <>
            <div style={{ flex: 1 }}>
              <MargTable columns={incomeColumns} rows={data.income.map((r, i) => ({ id: r.name + i, cells: { name: r.name, amount: r.amount.toFixed(2) }, isFocused: false }))} emptyRowCount={0} headerBackground="green" />
              <div style={{ padding: '4px 8px', fontWeight: 'bold', textAlign: 'right' }}>Total Income: {data.totals.income.toFixed(2)}</div>
            </div>
            <div style={{ flex: 1 }}>
              <MargTable columns={expenseColumns} rows={data.expenses.map((r, i) => ({ id: r.name + i, cells: { name: r.name, amount: r.amount.toFixed(2) }, isFocused: false }))} emptyRowCount={0} headerBackground="blue" />
              <div style={{ padding: '4px 8px', fontWeight: 'bold', textAlign: 'right' }}>Total Expense: {data.totals.expense.toFixed(2)}</div>
            </div>
          </>
        )}
      </div>

      {data && (
        <div style={{ padding: '4px 8px', background: '#d4d0c8', borderTop: '1px solid var(--marg-border-light)', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', textAlign: 'center' }}>
          Net Profit / Loss: {data.totals.netProfit >= 0 ? `Profit ₹ ${data.totals.netProfit.toFixed(2)}` : `Loss ₹ ${Math.abs(data.totals.netProfit).toFixed(2)}`}
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
