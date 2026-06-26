import React, { useState, useEffect } from 'react';
import { ReportGridLayout } from '../../components/ReportGridLayout';
import { MargTable } from '../../components/MargTable';
import { api, type ApiStockBatch } from '../../lib/api';

interface ExpiryReportScreenProps {
  onClose: () => void;
}

type ExpiryFilter = 'all' | 'expired' | '30days' | '60days' | '90days';

export const ExpiryReportScreen: React.FC<ExpiryReportScreenProps> = ({ onClose }) => {
  const [batches, setBatches] = useState<ApiStockBatch[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [filterType, setFilterType] = useState<ExpiryFilter>('all');

  useEffect(() => {
    const f = filterType === 'all' ? undefined : filterType;
    api.stock.expiry(f).then(setBatches).catch(() => {});
  }, [filterType]);

  const renderTopControls = () => (
    <div style={{ display: 'flex', gap: 8 }}>
      <button
        onClick={() => setFilterType('all')}
        style={{ fontWeight: filterType === 'all' ? 'bold' : 'normal', background: filterType === 'all' ? '#d4d0c8' : '' }}
      >
        All Batches
      </button>
      <button
        onClick={() => setFilterType('expired')}
        style={{ fontWeight: filterType === 'expired' ? 'bold' : 'normal', color: 'red', background: filterType === 'expired' ? '#d4d0c8' : '' }}
      >
        Expired
      </button>
      <button
        onClick={() => setFilterType('30days')}
        style={{ fontWeight: filterType === '30days' ? 'bold' : 'normal', color: 'darkorange', background: filterType === '30days' ? '#d4d0c8' : '' }}
      >
        &lt; 30 Days
      </button>
      <button
        onClick={() => setFilterType('60days')}
        style={{ fontWeight: filterType === '60days' ? 'bold' : 'normal', background: filterType === '60days' ? '#d4d0c8' : '' }}
      >
        &lt; 60 Days
      </button>
      <button
        onClick={() => setFilterType('90days')}
        style={{ fontWeight: filterType === '90days' ? 'bold' : 'normal', background: filterType === '90days' ? '#d4d0c8' : '' }}
      >
        &lt; 90 Days
      </button>
    </div>
  );

  const parseExpiry = (expiry: string | null) => {
    if (!expiry) return { days: 999, status: 'OK' };
    const parts = expiry.split('-');
    if (parts.length < 2) return { days: 999, status: 'OK' };
    const expDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, 1);
    const today = new Date();
    const diffTime = expDate.getTime() - today.getTime();
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    let status = 'OK';
    if (days < 0) status = 'EXPIRED';
    else if (days <= 30) status = 'Critical (<30)';
    else if (days <= 90) status = 'Warning (<90)';
    return { days, status };
  };

  const renderGrid = (searchTerm: string) => {
    const filtered = batches.filter((b) =>
      (b.itemName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.batchNo || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
      { key: 'itemName', label: 'Item Name', width: 250 },
      { key: 'batchNo', label: 'Batch No.', width: 120, align: 'center' as const },
      { key: 'expiryDate', label: 'Expiry', width: 100, align: 'center' as const },
      { key: 'quantity', label: 'Stock Qty', width: 100, align: 'right' as const },
      { key: 'days', label: 'Days Left', width: 100, align: 'right' as const },
      { key: 'status', label: 'Status', width: 150 },
    ];

    const rows = filtered.map((batch, i) => {
      const { days, status } = parseExpiry(batch.expiryDate);
      return {
        id: String(batch.id),
        cells: {
          itemName: batch.itemName || '',
          batchNo: batch.batchNo || '',
          expiryDate: batch.expiryDate || '',
          quantity: batch.quantity || '0',
          days,
          status,
        },
        isFocused: i === selectedIndex,
      };
    });

    return (
      <MargTable
        columns={columns}
        rows={rows}
        emptyRowCount={15 - rows.length}
        headerBackground="green"
      />
    );
  };

  return (
    <ReportGridLayout
      title="NEAR EXPIRY / EXPIRED REPORT"
      appLabel="Marg ERP 9+ — Reports > Inventory > Near Expiry/Expired"
      onClose={onClose}
      renderTopControls={renderTopControls}
      renderGrid={renderGrid}
      searchPlaceholder="Search Item or Batch..."
    />
  );
};