import React, { useState, useCallback, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { api } from '../../lib/api';

interface ExpiryEntryScreenProps {
  onClose: () => void;
}

interface BatchRow {
  id: number;
  itemId: number;
  itemName: string;
  batchNo: string;
  expiryDate: string;
  quantity: string;
  mrp: string;
  value: string;
}

function todayString(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function addMonths(d: Date, n: number): Date {
  const r = new Date(d);
  r.setMonth(r.getMonth() + n);
  return r;
}

function fmtDate(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export const ExpiryEntryScreen: React.FC<ExpiryEntryScreenProps> = ({ onClose }) => {
  const [fromDate, setFromDate] = useState(todayString());
  const [toDate, setToDate] = useState(fmtDate(addMonths(new Date(), 6)));
  const [batches, setBatches] = useState<BatchRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleLoad = useCallback(async () => {
    setLoading(true);
    try {
      const results = await api.stock.batches();
      const rows: BatchRow[] = results
        .map((b: any) => ({
          id: b.id,
          itemId: b.itemId ?? b.item_id,
          itemName: b.itemName ?? b.item_name ?? '',
          batchNo: b.batchNo ?? b.batch_no ?? '',
          expiryDate: b.expiryDate ?? b.expiry_date ?? '',
          quantity: b.quantity ?? '0',
          mrp: b.mrp ?? '0',
          value: (parseFloat(b.quantity ?? '0') * parseFloat(b.mrp ?? '0')).toFixed(2),
        }))
        .filter((b) => b.expiryDate);
      setBatches(rows);
      setSelectedIds(new Set());
    } catch (err) {
      alert(`Load failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleSelect = useCallback((id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const markSingle = useCallback(async (batch: BatchRow) => {
    try {
      await api.breakage.create({
        itemId: batch.itemId,
        batchNo: batch.batchNo || undefined,
        quantity: batch.quantity,
        date: todayString(),
        remarks: 'Expired / Breakage',
      });
      setBatches((prev) => prev.filter((b) => b.id !== batch.id));
      setSelectedIds((prev) => { const n = new Set(prev); n.delete(batch.id); return n; });
    } catch (err) {
      alert(`Failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  }, []);

  const handleMarkOne = useCallback(async (batch: BatchRow) => {
    if (!window.confirm(`Mark "${batch.itemName}" (Batch: ${batch.batchNo}) as expired/breakage?`)) return;
    await markSingle(batch);
  }, [markSingle]);

  const handleSaveSelected = useCallback(async () => {
    if (selectedIds.size === 0) {
      alert('Select at least one batch');
      return;
    }
    if (!window.confirm(`Mark ${selectedIds.size} batch(es) as expired/breakage?`)) return;
    setSaving(true);
    let ok = 0, fail = 0;
    for (const id of selectedIds) {
      const batch = batches.find((b) => b.id === id);
      if (!batch) continue;
      try {
        await api.breakage.create({
          itemId: batch.itemId,
          batchNo: batch.batchNo || undefined,
          quantity: batch.quantity,
          date: todayString(),
          remarks: 'Expired / Breakage',
        });
        ok++;
      } catch {
        fail++;
      }
    }
    setSaving(false);
    if (ok > 0) handleLoad();
    if (fail > 0) alert(`${ok} marked as expired. ${fail} failed.`);
  }, [selectedIds, batches, handleLoad]);

  const filtered = useMemo(() => {
    if (!searchTerm) return batches;
    const t = searchTerm.toLowerCase();
    return batches.filter(
      (b) => b.itemName.toLowerCase().includes(t) || b.batchNo.toLowerCase().includes(t)
    );
  }, [batches, searchTerm]);

  const allSelected = filtered.length > 0 && selectedIds.size === filtered.length;

  const toggleAll = useCallback(() => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((b) => b.id)));
    }
  }, [filtered, selectedIds]);

  useFormScreen({
    scope: 'form',
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      { id: 'expiry-entry.save', label: 'Save Selected', shortcut: 'ctrl+w', scope: 'form', action: handleSaveSelected },
      { id: 'expiry-entry.cancel', label: 'Cancel', shortcut: 'Escape', scope: 'form', action: onClose },
    ], [handleSaveSelected, onClose]),
  });

  const columns = [
    { key: 'itemName', label: 'Item Name', width: 250 },
    { key: 'batchNo', label: 'Batch No.', width: 120, align: 'center' as const },
    { key: 'expiryDate', label: 'Expiry', width: 100, align: 'center' as const },
    { key: 'quantity', label: 'Quantity', width: 100, align: 'right' as const },
    { key: 'mrp', label: 'MRP', width: 100, align: 'right' as const },
    { key: 'value', label: 'Value', width: 120, align: 'right' as const },
  ];

  const headerBg = 'var(--marg-bg-grid-header)';

  return (
    <WorkAreaScreenFrame title="EXPIRY ENTRY" appLabel="Marg ERP 9+ — Stocks > Expiry Entry" onClose={onClose}>
      {/* Filter Bar */}
      <div style={{
        display: 'flex', padding: '6px 8px', background: '#f0ede4',
        borderBottom: '1px solid var(--marg-divider)', alignItems: 'center', gap: 12, flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold' }}>From:</span>
        <input type="text" value={fromDate} onChange={(e) => setFromDate(e.target.value)}
          className="marg-input mono" style={{ width: 100 }} placeholder="DD-MM-YYYY" />
        <span style={{ fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold' }}>To:</span>
        <input type="text" value={toDate} onChange={(e) => setToDate(e.target.value)}
          className="marg-input mono" style={{ width: 100 }} placeholder="DD-MM-YYYY" />
        <button onClick={handleLoad} disabled={loading}
          style={{ minWidth: 80, fontWeight: 'bold' }}>
          {loading ? 'Loading...' : 'Load'}
        </button>
        <div style={{ width: 1, height: 20, background: 'var(--marg-divider)' }} />
        <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          className="marg-input mono" style={{ width: 280 }} placeholder="Search Item or Batch..." />
      </div>

      {/* Table */}
      <div style={{ flex: 1, overflow: 'auto', padding: 4 }}>
        <table className="marg-grid" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: 32, minWidth: 32, maxWidth: 32, background: headerBg }}>
                <input type="checkbox" checked={allSelected} onChange={toggleAll} />
              </th>
              {columns.map((col) => (
                <th key={col.key} style={{
                  width: col.width, minWidth: col.width, maxWidth: col.width,
                  textAlign: col.align || 'left', background: headerBg,
                }}>
                  {col.label}
                </th>
              ))}
              <th style={{ width: 120, minWidth: 120, maxWidth: 120, background: headerBg }}>
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 16, textAlign: 'center', color: 'var(--marg-text-muted)' }}>
                  {loading ? 'Loading...' : batches.length === 0 ? 'Click "Load" to fetch batches expiring soon.' : 'No matches found.'}
                </td>
              </tr>
            ) : (
              filtered.map((batch) => {
                const checked = selectedIds.has(batch.id);
                return (
                  <tr key={batch.id} className={checked ? 'selected' : ''}>
                    <td style={{ textAlign: 'center' }}>
                      <input type="checkbox" checked={checked} onChange={() => toggleSelect(batch.id)} />
                    </td>
                    <td style={{ padding: '2px 4px' }}>{batch.itemName}</td>
                    <td style={{ textAlign: 'center', padding: '2px 4px' }}>{batch.batchNo}</td>
                    <td style={{ textAlign: 'center', padding: '2px 4px' }}>{batch.expiryDate}</td>
                    <td style={{ textAlign: 'right', padding: '2px 4px' }}>{batch.quantity}</td>
                    <td style={{ textAlign: 'right', padding: '2px 4px' }}>{batch.mrp}</td>
                    <td style={{ textAlign: 'right', padding: '2px 4px' }}>{batch.value}</td>
                    <td style={{ textAlign: 'center', padding: '2px 4px' }}>
                      <button
                        onClick={() => handleMarkOne(batch)}
                        style={{
                          fontSize: 'var(--marg-font-size-xs)',
                          padding: '2px 8px',
                          background: 'var(--marg-green-dark)',
                          color: 'var(--marg-active-text)',
                          border: 'none',
                          cursor: 'pointer',
                          minWidth: 'auto',
                        }}>
                        Mark Expired
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div style={{
        padding: '6px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)',
        borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16,
        color: 'var(--marg-text-muted)', alignItems: 'center',
      }}>
        <span><strong>Ctrl+W</strong>-Save Selected</span>
        <span><strong>Esc</strong>-Close</span>
        {saving && <span style={{ color: 'var(--marg-green-dark)', fontWeight: 'bold' }}>Saving...</span>}
        {selectedIds.size > 0 && (
          <span style={{ color: '#c0392b' }}>{selectedIds.size} selected</span>
        )}
      </div>
    </WorkAreaScreenFrame>
  );
};
