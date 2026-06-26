import React, { useState, useEffect } from 'react';
import { ReportGridLayout } from '../../components/ReportGridLayout';
import { MargTable } from '../../components/MargTable';
import { api, type ApiStockLedgerRow } from '../../lib/api';

interface StockLedgerScreenProps {
  onClose: () => void;
}

export const StockLedgerScreen: React.FC<StockLedgerScreenProps> = ({ onClose }) => {
  const [ledger, setLedger] = useState<ApiStockLedgerRow[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [itemId, setItemId] = useState('');

  useEffect(() => {
    if (itemId) {
      api.stock.ledger(parseInt(itemId)).then(setLedger).catch(() => {});
    }
  }, [itemId]);

  const renderTopControls = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <label style={{ fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold' }}>Item ID:</label>
      <input
        type="text"
        className="marg-input mono"
        style={{ width: 100 }}
        value={itemId}
        onChange={(e) => setItemId(e.target.value)}
        placeholder="Enter Item ID"
      />
    </div>
  );

  const renderGrid = (searchTerm: string) => {
    const filtered = ledger.filter((l) =>
      l.item_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.ref_type?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
      { key: 'date', label: 'Date', width: 100 },
      { key: 'type', label: 'Type', width: 100 },
      { key: 'item', label: 'Item', width: 200 },
      { key: 'qtyIn', label: 'Receipt (In)', width: 100, align: 'right' as const },
      { key: 'qtyOut', label: 'Issue (Out)', width: 100, align: 'right' as const },
      { key: 'balance', label: 'Balance', width: 100, align: 'right' as const },
    ];

    const rows = filtered.map((entry, i) => ({
      id: String(i),
      cells: {
        date: entry.txn_date,
        type: entry.ref_type,
        item: entry.item_name,
        qtyIn: entry.qty_in || '',
        qtyOut: entry.qty_out || '',
        balance: entry.running_balance,
      },
      isFocused: i === selectedIndex,
    }));

    return (
      <MargTable
        columns={columns}
        rows={rows}
        emptyRowCount={15 - rows.length}
        headerBackground="blue"
      />
    );
  };

  const renderFooterTotals = () => {
    const totalIn = ledger.reduce((sum, e) => sum + parseFloat(e.qty_in || '0'), 0);
    const totalOut = ledger.reduce((sum, e) => sum + parseFloat(e.qty_out || '0'), 0);
    const closingBal = ledger[ledger.length - 1]?.running_balance || '0';

    return (
      <>
        <span></span>
        <div style={{ display: 'flex', gap: 32 }}>
          <span>Total In: <span className="mono">{totalIn.toFixed(2)}</span></span>
          <span>Total Out: <span className="mono">{totalOut.toFixed(2)}</span></span>
          <span style={{ color: 'var(--marg-green-dark)' }}>Closing Bal: <span className="mono">{closingBal}</span></span>
        </div>
      </>
    );
  };

  return (
    <ReportGridLayout
      title="ITEM REGISTER / STOCK LEDGER"
      appLabel="Marg ERP 9+ — Stocks > Stock Ledger"
      onClose={onClose}
      renderTopControls={renderTopControls}
      renderGrid={renderGrid}
      renderFooterTotals={renderFooterTotals}
      searchPlaceholder="Filter by Item or Type..."
    />
  );
};