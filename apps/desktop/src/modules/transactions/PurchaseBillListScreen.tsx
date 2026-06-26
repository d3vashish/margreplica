import React, { useState, useEffect } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { api } from '../../lib/api';
import type { PurchaseBillHeader } from '../../types/transactions';

interface PurchaseBillListScreenProps {
  onClose: () => void;
  onNew: () => void;
  onEdit: (id: number) => void;
}

export const PurchaseBillListScreen: React.FC<PurchaseBillListScreenProps> = ({ onClose, onNew, onEdit }) => {
  const [bills, setBills] = useState<PurchaseBillHeader[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.purchases.list()
      .then((list) => { setBills(list); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  const handleEdit = (idx: string) => {
    const target = bills[parseInt(idx)];
    if (target) onEdit(Number(target.id));
  };

  if (loading) {
    return (
      <WorkAreaScreenFrame title="PURCHASE BILLS" appLabel="Marg ERP 9+ — Purchase > Purchase Bill" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading purchase bills...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (error) {
    return (
      <WorkAreaScreenFrame title="PURCHASE BILLS" appLabel="Marg ERP 9+ — Purchase > Purchase Bill" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'red' }}>Error: {error}</div>
      </WorkAreaScreenFrame>
    );
  }

  return (
    <MasterListLayout
      title="PURCHASE BILLS"
      appLabel="Marg ERP 9+ — Purchase > Purchase Bill"
      onClose={onClose}
      onAdd={onNew}
      onEdit={handleEdit}
      onDelete={() => {}}
      visibleCount={bills.length}
      renderList={(search, selIdx) => {
        const f = bills.filter((b) =>
          b.entryNo.toLowerCase().includes(search.toLowerCase()) ||
          b.partyName.toLowerCase().includes(search.toLowerCase())
        );
        const columns = [
          { key: 'entryNo', label: 'Entry No', width: 120 },
          { key: 'supplier', label: 'Supplier Inv', width: 120 },
          { key: 'date', label: 'Date', width: 100 },
          { key: 'party', label: 'Supplier', width: 250 },
          { key: 'amount', label: 'Amount', width: 100, align: 'right' as const },
          { key: 'status', label: 'Status', width: 80, align: 'center' as const },
        ];
        const rows = f.map((b, i) => ({
          id: String(b.id),
          cells: {
            entryNo: b.entryNo,
            supplier: b.supplierInvoiceNo || '-',
            date: b.invoiceDate,
            party: b.partyName,
            amount: b.netAmount,
            status: b.isCancelled ? 'CANCELLED' : 'ACTIVE',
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