import React, { useState, useEffect } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { api } from '../../lib/api';
import type { VoucherHeader } from '../../types/transactions';

interface VoucherListScreenProps {
  onClose: () => void;
  onNew: () => void;
  onEdit: (id: number) => void;
}

export const VoucherListScreen: React.FC<VoucherListScreenProps> = ({ onClose, onNew, onEdit }) => {
  const [vouchers, setVouchers] = useState<VoucherHeader[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.vouchers.list()
      .then((list) => { setVouchers(list); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  const handleEdit = (idx: string) => {
    const target = vouchers[parseInt(idx)];
    if (target) onEdit(Number(target.id));
  };

  if (loading) {
    return (
      <WorkAreaScreenFrame title="VOUCHERS" appLabel="Marg ERP 9+ — Accounts > Vouchers" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading vouchers...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (error) {
    return (
      <WorkAreaScreenFrame title="VOUCHERS" appLabel="Marg ERP 9+ — Accounts > Vouchers" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'red' }}>Error: {error}</div>
      </WorkAreaScreenFrame>
    );
  }

  return (
    <MasterListLayout
      title="VOUCHERS"
      appLabel="Marg ERP 9+ — Accounts > Vouchers"
      onClose={onClose}
      onAdd={onNew}
      onEdit={handleEdit}
      onDelete={() => {}}
      visibleCount={vouchers.length}
      renderList={(search, selIdx) => {
        const f = vouchers.filter((b) =>
          b.voucherNo.toLowerCase().includes(search.toLowerCase()) ||
          b.voucherType.toLowerCase().includes(search.toLowerCase())
        );
        const columns = [
          { key: 'type', label: 'Type', width: 100 },
          { key: 'no', label: 'Voucher No', width: 120 },
          { key: 'date', label: 'Date', width: 100 },
          { key: 'debit', label: 'Debit', width: 100, align: 'right' as const },
          { key: 'credit', label: 'Credit', width: 100, align: 'right' as const },
        ];
        const rows = f.map((b, i) => ({
          id: String(b.id),
          cells: {
            type: b.voucherType,
            no: b.voucherNo,
            date: b.voucherDate,
            debit: b.totalDebit,
            credit: b.totalCredit,
          },
          isFocused: i === selIdx,
        }));
        return (
          <MargTable
            columns={columns}
            rows={rows}
            emptyRowCount={15 - rows.length}
            headerBackground="blue"
          />
        );
      }}
    />
  );
};