import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface DayBookRow {
  voucherType: string;
  voucherNo: string;
  particulars: string;
  debit: number;
  credit: number;
}

interface DayBookGroup {
  type: string;
  rows: DayBookRow[];
}

interface DayBookResponse {
  date: string;
  groups: DayBookGroup[];
  dayTotals: { debit: number; credit: number };
}

const GROUP_LABELS: Record<string, string> = {
  sale: 'Sales',
  purchase: 'Purchases',
  receipt: 'Receipts',
  payment: 'Payments',
  contra: 'Contra',
  journal: 'Journal',
};

function entriesToGroups(entries: { ref_type: string; ref_no: string; party_name: string | null; amount: string; narration: string | null }[]): { groups: DayBookGroup[]; dayTotals: { debit: number; credit: number } } {
  const groupsMap = new Map<string, DayBookRow[]>();
  let totalDebit = 0;
  let totalCredit = 0;

  for (const e of entries) {
    const type = e.ref_type;
    const amount = parseFloat(e.amount) || 0;
    const isDebit = amount >= 0;
    const row: DayBookRow = {
      voucherType: type.charAt(0).toUpperCase() + type.slice(1),
      voucherNo: e.ref_no,
      particulars: e.party_name ?? e.narration ?? '',
      debit: isDebit ? amount : 0,
      credit: isDebit ? 0 : -amount,
    };
    totalDebit += row.debit;
    totalCredit += row.credit;
    const groupKey = GROUP_LABELS[type] || type;
    if (!groupsMap.has(groupKey)) groupsMap.set(groupKey, []);
    groupsMap.get(groupKey)!.push(row);
  }

  const groups = Array.from(groupsMap.entries()).map(([type, rows]) => ({ type, rows }));
  return { groups, dayTotals: { debit: totalDebit, credit: totalCredit } };
}

interface DayBookScreenProps { onClose: () => void }

export const DayBookScreen: React.FC<DayBookScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<DayBookResponse | null>(null);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['date'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const result = await api.reports.dayBook(date);
      const { groups, dayTotals } = entriesToGroups(result.entries);
      setData({ date: result.date, groups, dayTotals });
    } catch {
      setData(null);
    }
  };

  const columns = [
    { key: 'voucherType', label: 'Voucher Type', width: 110 },
    { key: 'voucherNo', label: 'Voucher No', width: 90 },
    { key: 'particulars', label: 'Particulars', width: 340 },
    { key: 'debit', label: 'Debit', width: 130, align: 'right' as const, mono: true },
    { key: 'credit', label: 'Credit', width: 130, align: 'right' as const, mono: true },
  ];

  const allRows: { id: string; cells: Record<string, any>; isFocused: boolean; isGroupHeader?: boolean; groupLabel?: string }[] = [];
  let rowIdx = 0;
  if (data) {
    for (const group of data.groups) {
      allRows.push({ id: `group-${group.type}`, cells: { voucherType: `▸ ${group.type}`, voucherNo: '', particulars: '', debit: '', credit: '' }, isFocused: false, isGroupHeader: true, groupLabel: group.type });
      for (const r of group.rows) {
        allRows.push({
          id: r.voucherNo,
          cells: {
            voucherType: r.voucherType,
            voucherNo: r.voucherNo,
            particulars: r.particulars,
            debit: r.debit > 0 ? r.debit.toFixed(2) : '',
            credit: r.credit > 0 ? r.credit.toFixed(2) : '',
          },
          isFocused: rowIdx === selectedIndex,
        });
        rowIdx++;
      }
    }
  }

  return (
    <WorkAreaScreenFrame title="DAY BOOK" appLabel="Marg ERP 9+ — Accounts > Day Book" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>Date:</span>
        <input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select date and press Show.</div>
        ) : allRows.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No transactions found for this date.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={allRows}
            emptyRowCount={0}
            headerBackground="green"
          />
        )}
      </div>

      {data && (
        <div style={{ padding: '4px 8px', background: 'var(--marg-bg-grid-header)', borderTop: '2px solid var(--marg-green-dark)', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <span>Total Debit: ₹{data.dayTotals.debit.toFixed(2)}</span>
          <span style={{ marginLeft: 'auto' }}>Total Credit: ₹{data.dayTotals.credit.toFixed(2)}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
