import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';

const API_BASE = 'http://localhost:3000/api/v1';

interface TrialBalanceRow {
  name: string
  group: string | null
  type: string
  debit: string
  credit: string
}

interface TrialBalanceResponse {
  asOn: string
  rows: TrialBalanceRow[]
  totals: { debit: string; credit: string }
}

interface TrialBalanceScreenProps {
  onClose: () => void;
}

export const TrialBalanceScreen: React.FC<TrialBalanceScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<TrialBalanceResponse | null>(null);
  const [asOn, setAsOn] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['asOn'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/reports/trial-balance?asOn=${asOn}`);
      if (res.ok) setData(await res.json());
    } catch {}
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const rows = data?.rows || [];
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, rows.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)); }
  };

  const columns = [
    { key: 'name', label: 'Ledger Account', width: 250 },
    { key: 'group', label: 'Group', width: 150 },
    { key: 'debit', label: 'Debit', width: 130, align: 'right' as const },
    { key: 'credit', label: 'Credit', width: 130, align: 'right' as const },
  ];

  return (
    <WorkAreaScreenFrame title="TRIAL BALANCE" appLabel="Marg ERP 9+ — Final Reports > Trial Balance" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>As on:</span>
        <input id="asOn" type="date" value={asOn} onChange={e => setAsOn(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }}
          style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
        {data && <span style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)' }}>{data.rows.length} accounts</span>}
      </div>

      <div style={{ flex: 1, overflow: 'auto' }} tabIndex={0} onKeyDown={handleKeyDown}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select a date and press Show.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={data.rows.map((r, i) => ({
              id: r.name,
              cells: { name: r.name, group: r.group || '', debit: r.debit, credit: r.credit },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground="green"
          />
        )}
      </div>

      {data && (
        <div style={{ padding: '2px 8px', background: '#d4d0c8', borderTop: '1px solid var(--marg-border-light)', fontSize: 'var(--marg-font-size-xs)', display: 'flex', gap: 16, fontWeight: 'bold' }}>
          <span>Total Debit: {data.totals.debit}</span>
          <span>Total Credit: {data.totals.credit}</span>
          <span>{parseFloat(data.totals.debit) === parseFloat(data.totals.credit) ? '✓ Balanced' : '✗ Not Balanced'}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>↑↓</strong>-Navigate</span><span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
