import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';

const API_BASE = 'http://localhost:3000/api/v1';

interface BsRow { name: string; group: string | null; amount: number }
interface BsResponse {
  asOn: string
  assets: { total: number; rows: BsRow[] }
  liabilities: { total: number; rows: BsRow[] }
}

interface BalanceSheetScreenProps { onClose: () => void }

export const BalanceSheetScreen: React.FC<BalanceSheetScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<BsResponse | null>(null);
  const [asOn, setAsOn] = useState(() => new Date().toISOString().slice(0, 10));
  const focus = useFieldFocus(['asOn'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/reports/balance-sheet?asOn=${asOn}`);
      if (res.ok) setData(await res.json());
    } catch {}
  };

  const liabCols = [
    { key: 'name', label: 'Liabilities', width: 250 },
    { key: 'amount', label: 'Amount', width: 130, align: 'right' as const },
  ];
  const assetCols = [
    { key: 'name', label: 'Assets', width: 250 },
    { key: 'amount', label: 'Amount', width: 130, align: 'right' as const },
  ];

  return (
    <WorkAreaScreenFrame title="BALANCE SHEET" appLabel="Marg ERP 9+ — Final Reports > Balance Sheet" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>As on:</span>
        <input id="asOn" type="date" value={asOn} onChange={e => setAsOn(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 8, display: 'flex', gap: 16 }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select date and press Show.</div>
        ) : (
          <>
            <div style={{ flex: 1 }}>
              <MargTable columns={liabCols} rows={data.liabilities.rows.map((r, i) => ({ id: r.name + i, cells: { name: r.name, amount: r.amount.toFixed(2) }, isFocused: false }))} emptyRowCount={0} headerBackground="green" />
              <div style={{ padding: '4px 8px', fontWeight: 'bold', textAlign: 'right' }}>Total: {data.liabilities.total.toFixed(2)}</div>
            </div>
            <div style={{ flex: 1 }}>
              <MargTable columns={assetCols} rows={data.assets.rows.map((r, i) => ({ id: r.name + i, cells: { name: r.name, amount: r.amount.toFixed(2) }, isFocused: false }))} emptyRowCount={0} headerBackground="blue" />
              <div style={{ padding: '4px 8px', fontWeight: 'bold', textAlign: 'right' }}>Total: {data.assets.total.toFixed(2)}</div>
            </div>
          </>
        )}
      </div>

      {data && (
        <div style={{ padding: '4px 8px', background: '#d4d0c8', borderTop: '1px solid var(--marg-border-light)', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', textAlign: 'center' }}>
          {data.liabilities.total.toFixed(2) === data.assets.total.toFixed(2) ? '✓ Balance Sheet Balanced' : `✗ Difference: ${(data.assets.total - data.liabilities.total).toFixed(2)}`}
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
