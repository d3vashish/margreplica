import React, { useState, useEffect } from 'react';
import { ReportGridLayout } from '../../components/ReportGridLayout';
import { MargTable } from '../../components/MargTable';
import { api, type ApiStockBatch } from '../../lib/api';

interface StockStatusScreenProps {
  onClose: () => void;
}

export const StockStatusScreen: React.FC<StockStatusScreenProps> = ({ onClose }) => {
  const [batches, setBatches] = useState<ApiStockBatch[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    api.stock.batches().then(setBatches).catch(() => {});
  }, []);

  const renderGrid = (searchTerm: string) => {
    const filtered = batches.filter((b) =>
      (b.itemName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.batchNo || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
      { key: 'itemName', label: 'Item Name', width: 250 },
      { key: 'batchNo', label: 'Batch', width: 100, align: 'center' as const },
      { key: 'expiryDate', label: 'Exp Date', width: 80, align: 'center' as const },
      { key: 'quantity', label: 'Qty', width: 80, align: 'right' as const },
      { key: 'purchaseRate', label: 'PRate', width: 80, align: 'right' as const },
      { key: 'mrp', label: 'MRP', width: 80, align: 'right' as const },
    ];

    const rows = filtered.map((batch, i) => ({
      id: String(batch.id),
      cells: {
        itemName: batch.itemName || '',
        batchNo: batch.batchNo || '',
        expiryDate: batch.expiryDate || '',
        quantity: batch.quantity || '0',
        purchaseRate: batch.purchaseRate || '0',
        mrp: batch.mrp || '0',
      },
      isFocused: i === selectedIndex,
    }));

    return (
      <MargTable
        columns={columns}
        rows={rows}
        emptyRowCount={15 - rows.length}
        headerBackground="green"
      />
    );
  };

  const renderFooterTotals = () => {
    const totalQty = batches.reduce((sum, b) => sum + parseFloat(b.quantity || '0'), 0);
    const totalValue = batches.reduce((sum, b) => sum + parseFloat(b.quantity || '0') * parseFloat(b.purchaseRate || '0'), 0);

    return (
      <>
        <div style={{ display: 'flex', gap: 24 }}>
          <span>Total Batches: {batches.length}</span>
          <span>Total Qty: <span className="mono">{totalQty.toFixed(2)}</span></span>
        </div>
        <div style={{ display: 'flex', gap: 24 }}>
          <span style={{ color: 'var(--marg-green-dark)' }}>
            Est Value (PRate): <span className="mono">₹{totalValue.toFixed(2)}</span>
          </span>
        </div>
      </>
    );
  };

  return (
    <ReportGridLayout
      title="CURRENT STOCK / BATCH-WISE INVENTORY"
      appLabel="Marg ERP 9+ — Stocks > Current Stock"
      onClose={onClose}
      renderGrid={renderGrid}
      renderFooterTotals={renderFooterTotals}
      searchPlaceholder="Search Item or Batch..."
    />
  );
};