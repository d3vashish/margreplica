import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { MargTable } from '../../components/MargTable';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useModeStore } from '../../command/stores/modeStore';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api, type ApiStockBatch } from '../../lib/api';
import type { SearchResult } from '../../types/table';
import type { AppMode } from '../../types/keyboard';

interface SaleBillEntryScreenProps {
  onClose: () => void;
  billId?: number;
  onModeChange?: (mode: AppMode) => void;
}

interface CartItem {
  itemId: number
  itemName: string
  itemCode: string
  batch: string
  batchId: number | null
  qty: string
  rate: string
  discPct: string
  gstRate: string
  taxable: string
  cgstAmt: string
  sgstAmt: string
  amount: string
}

function calcLine(item: Partial<CartItem>): CartItem {
  const qty = parseFloat(item.qty || '0') || 0
  const rate = parseFloat(item.rate || '0') || 0
  const discPct = parseFloat(item.discPct || '0') || 0
  const gstRate = parseFloat(item.gstRate || '0') || 0

  const gross = qty * rate
  const discAmt = gross * discPct / 100
  const taxable = gross - discAmt
  const cgst = taxable * gstRate / 200
  const sgst = taxable * gstRate / 200
  const amount = taxable + cgst + sgst

  return {
    itemId: item.itemId || 0,
    itemName: item.itemName || '',
    itemCode: item.itemCode || '',
    batch: item.batch || '',
    batchId: item.batchId || null,
    qty: qty.toFixed(2),
    rate: rate.toFixed(2),
    discPct: discPct.toFixed(2),
    gstRate: gstRate.toFixed(1),
    taxable: taxable.toFixed(2),
    cgstAmt: cgst.toFixed(2),
    sgstAmt: sgst.toFixed(2),
    amount: amount.toFixed(2),
  }
}

const headerFields = ['sale-date', 'sale-billno', 'sale-customer', 'sale-doctor', 'sale-payment'];

const formatDate = (d: Date) => {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const toISODate = (display: string) => {
  const parts = display.split('/');
  if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  return new Date().toISOString().split('T')[0];
};

export const SaleBillEntryScreen: React.FC<SaleBillEntryScreenProps> = ({ onClose, billId, onModeChange }) => {
  const [date, setDate] = useState(formatDate(new Date()));
  const [invoiceNo, setInvoiceNo] = useState('');
  const [customer, setCustomer] = useState('');
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [doctor, setDoctor] = useState('');
  const [doctorId, setDoctorId] = useState<number | null>(null);
  const [payment, setPayment] = useState('CREDIT');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [pendingItem, setPendingItem] = useState<{ id: number; name: string; code: string; mrp: string; gstRate: string } | null>(null);
  const [batchList, setBatchList] = useState<ApiStockBatch[]>([]);
  const [showBatchPicker, setShowBatchPicker] = useState(false);
  const [batchHighlight, setBatchHighlight] = useState(0);
  const [stockMap, setStockMap] = useState<Record<number, string>>({});

  // CCF: read mode from zustand store
  const mode = useModeStore((s) => s.mode);
  const setMode = useModeStore((s) => s.setMode);

  const focus = useFieldFocus(headerFields);

  const handleModeChange = useCallback((newMode: AppMode) => {
    setMode(newMode);
    onModeChange?.(newMode);
  }, [setMode, onModeChange]);

  useEffect(() => {
    if (!billId) {
      setInvoiceNo(`SALE-${Date.now()}`);
    }
  }, [billId]);

  const handleCustomerSelect = useCallback(async () => {
    if (customer.length < 1) { focus.advance(); return; }
    const parties = await api.parties.search(customer);
    if (parties.length === 1) {
      setCustomer(parties[0].name);
      setCustomerId(parties[0].id);
    } else if (parties.length > 1) {
      const names = parties.map((p) => p.name).join('\n');
      const selected = window.prompt?.(`Multiple matches:\n${names}\n\nEnter exact name:`) || customer;
      const match = parties.find((p) => p.name.toLowerCase() === selected.toLowerCase());
      if (match) {
        setCustomer(match.name);
        setCustomerId(match.id);
      }
    }
    focus.advance();
  }, [customer, focus]);

  const handleDoctorSelect = useCallback(async () => {
    if (doctor.length < 1) { focus.advance(); return; }
    const list = await api.doctors.list(doctor);
    if (list.length === 1) {
      setDoctor(list[0].name);
      setDoctorId(list[0].id);
    } else if (list.length > 1) {
      const names = list.map((d) => d.name).join('\n');
      const selected = window.prompt?.(`Multiple matches:\n${names}\n\nEnter exact name:`) || doctor;
      const match = list.find((d) => d.name.toLowerCase() === selected.toLowerCase());
      if (match) {
        setDoctor(match.name);
        setDoctorId(match.id);
      }
    }
    focus.advance();
  }, [doctor, focus]);

  const addToCartWithBatch = useCallback(async (itemId: number, name: string, code: string | null, mrp: string | null, gstRate: string | null) => {
    try {
      const batches = await api.stock.batches(undefined, itemId);
      if (batches.length > 0) {
        setPendingItem({ id: itemId, name, code: code || '', mrp: mrp || '0', gstRate: gstRate || '0' });
        setBatchList(batches);
        setShowBatchPicker(true);
        setBatchHighlight(0);
        handleModeChange('NAVIGATE');
      } else {
        const line = calcLine({ itemId, itemName: name, itemCode: code || '', qty: '1', rate: mrp || '0', gstRate: gstRate || '0' });
        setCart((prev) => [...prev, line]);
      }
    } catch {
      const line = calcLine({ itemId, itemName: name, itemCode: code || '', qty: '1', rate: mrp || '0', gstRate: gstRate || '0' });
      setCart((prev) => [...prev, line]);
    }
  }, [handleModeChange]);

  const selectBatch = useCallback((batch: ApiStockBatch) => {
    if (!pendingItem) return;
    const line = calcLine({
      itemId: pendingItem.id,
      itemName: pendingItem.name,
      itemCode: pendingItem.code,
      batch: batch.batchNo || '',
      batchId: batch.id,
      qty: '1',
      rate: pendingItem.mrp,
      gstRate: pendingItem.gstRate,
    });
    setCart((prev) => [...prev, line]);
    setShowBatchPicker(false);
    setPendingItem(null);
    handleModeChange('NAVIGATE');
  }, [pendingItem, handleModeChange]);

  const skipBatch = useCallback(() => {
    if (!pendingItem) return;
    const line = calcLine({
      itemId: pendingItem.id,
      itemName: pendingItem.name,
      itemCode: pendingItem.code,
      qty: '1',
      rate: pendingItem.mrp,
      gstRate: pendingItem.gstRate,
    });
    setCart((prev) => [...prev, line]);
    setShowBatchPicker(false);
    setPendingItem(null);
    handleModeChange('NAVIGATE');
  }, [pendingItem, handleModeChange]);

  const cancelBatchPicker = useCallback(() => {
    setShowBatchPicker(false);
    setPendingItem(null);
    handleModeChange('NAVIGATE');
  }, [handleModeChange]);

  const updateRow = useCallback((index: number, field: keyof CartItem, value: string) => {
    setCart((prev) => {
      const next = [...prev]
      next[index] = calcLine({ ...next[index], [field]: value })
      return next
    })
  }, []);

  const handleCellEdit = useCallback((rowIndex: number, columnKey: string, value: string) => {
    const fieldMap: Record<string, keyof CartItem> = {
      qty: 'qty',
      rate: 'rate',
      disc: 'discPct',
    };
    const field = fieldMap[columnKey];
    if (field && rowIndex < cart.length) {
      updateRow(rowIndex, field, value);
    }
  }, [cart.length, updateRow]);

  const handleSearch = useCallback(async (columnKey: string, term: string, _rowIndex: number): Promise<SearchResult[]> => {
    if (columnKey !== 'name') return [];
    const items = await api.items.search(term);
    const map: Record<number, string> = {};
    for (const item of items) {
      try {
        const stock = await api.items.stock(item.id);
        map[item.id] = stock.balance.toFixed(2);
      } catch { map[item.id] = '?'; }
    }
    setStockMap((prev) => ({ ...prev, ...map }));
    return items.map((item) => ({
      id: item.id,
      label: item.name,
      subtitle: item.code || '',
      stock: map[item.id] || '?',
      meta: { mrp: item.mrp || '0', gstRate: item.gstRate || '0' },
    }));
  }, []);

  const handleSearchSelect = useCallback((columnKey: string, result: SearchResult, _rowIndex: number) => {
    if (columnKey !== 'name') return;
    const mrp = result.meta?.mrp || '0';
    const gstRate = result.meta?.gstRate || '0';
    addToCartWithBatch(
      Number(result.id),
      result.label,
      result.subtitle || '',
      mrp,
      gstRate
    );
  }, [addToCartWithBatch]);

  const totals = cart.reduce(
    (acc, row) => ({
      qty: acc.qty + parseFloat(row.qty || '0'),
      taxable: acc.taxable + parseFloat(row.taxable || '0'),
      gst: acc.gst + parseFloat(row.cgstAmt || '0') + parseFloat(row.sgstAmt || '0'),
      total: acc.total + parseFloat(row.amount || '0'),
    }),
    { qty: 0, taxable: 0, gst: 0, total: 0 }
  );

  const roundOff = Math.round(totals.total) - totals.total;
  const grandTotal = totals.total + roundOff;

  const handleSave = useCallback(async () => {
    if (!customerId) {
      alert('Please select a customer');
      return;
    }
    if (cart.length === 0) {
      alert('Add at least one item');
      return;
    }
    setSubmitting(true);
    try {
      await api.sales.create({
        invoiceDate: toISODate(date),
        partyId: customerId,
        partyName: customer,
        doctorName: doctor || undefined,
        paymentMode: payment,
        subtotal: totals.taxable.toFixed(2),
        gstAmount: totals.gst.toFixed(2),
        netAmount: grandTotal.toFixed(2),
        items: cart.map((row) => ({
          itemId: row.itemId,
          itemName: row.itemName,
          batchId: row.batchId,
          batchNo: row.batch,
          quantityTotal: row.qty,
          rate: row.rate,
          discountPct: row.discPct,
          discountAmt: (parseFloat(row.rate) * parseFloat(row.qty) * parseFloat(row.discPct) / 100).toFixed(2),
          taxableValue: row.taxable,
          gstRate: row.gstRate,
          cgstAmt: row.cgstAmt,
          sgstAmt: row.sgstAmt,
          amount: row.amount,
        })),
      });
      onClose();
    } catch (err) {
      alert(`Save failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  }, [customerId, cart, invoiceNo, date, doctorId, payment, totals, grandTotal, onClose]);

  const handleEscape = useCallback(() => {
    if (showBatchPicker) {
      cancelBatchPicker();
    } else {
      onClose();
    }
  }, [showBatchPicker, cancelBatchPicker, onClose]);

  // CCF: single hook enforces pattern
  useFormScreen({
    scope: 'sale-entry',
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      {
        id: 'sale.save',
        label: 'Save',
        shortcut: 'ctrl+w',
        scope: 'sale-entry',
        action: handleSave,
      },
      {
        id: 'sale.cancel',
        label: 'Cancel',
        shortcut: 'Escape',
        scope: 'sale-entry',
        action: handleEscape,
      },
    ], [handleSave, handleEscape]),
  });

  const gridColumns = [
    { key: 'sno', label: '#', width: 30, align: 'center' as const },
    { key: 'name', label: 'Item Name', width: 200, editable: true, editor: 'search' as const },
    { key: 'batch', label: 'Batch', width: 80 },
    { key: 'qty', label: 'Qty', width: 60, align: 'right' as const, editable: true, editor: 'number' as const },
    { key: 'rate', label: 'Rate', width: 70, align: 'right' as const, editable: true, editor: 'number' as const },
    { key: 'disc', label: 'Disc%', width: 50, align: 'right' as const, editable: true, editor: 'number' as const },
    { key: 'taxable', label: 'Taxable', width: 80, align: 'right' as const },
    { key: 'cgst', label: 'CGST', width: 70, align: 'right' as const },
    { key: 'sgst', label: 'SGST', width: 70, align: 'right' as const },
    { key: 'amount', label: 'Amount', width: 80, align: 'right' as const },
  ];

  return (
    <WorkAreaScreenFrame title="SALE BILL ENTRY" appLabel="Marg ERP 9+ — Sales > Sale Bill Entry" onClose={onClose}>
      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        {/* Header fields */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <MargInput label="Date" value={date} onChange={setDate} mono id="sale-date" width={100} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Invoice No" value={invoiceNo} onChange={setInvoiceNo} mono id="sale-billno" width={140} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Customer" value={customer} onChange={setCustomer} id="sale-customer" width={250} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleCustomerSelect(); } else { focus.handleKeyDown(e) } }} />
          <MargInput label="Doctor (Ref)" value={doctor} onChange={setDoctor} id="sale-doctor" width={200} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleDoctorSelect(); } else { focus.handleKeyDown(e) } }} />
          <MargInput label="Payment" value={payment} onChange={setPayment} id="sale-payment" width={100} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); } else { focus.handleKeyDown(e) } }} />
        </div>

        {/* Item grid — mode from zustand store */}
        <MargTable
          columns={gridColumns}
          rows={cart.map((row, i) => ({
            id: `cart-${i}`,
            cells: {
              sno: i + 1,
              name: row.itemName,
              batch: row.batch,
              qty: row.qty,
              rate: row.rate,
              disc: row.discPct,
              taxable: row.taxable,
              cgst: row.cgstAmt,
              sgst: row.sgstAmt,
              amount: row.amount,
            },
          }))}
          emptyRowCount={10 - cart.length}
          headerBackground="blue"
          mode={mode}
          onModeChange={handleModeChange}
          onCellEdit={handleCellEdit}
          onSearch={handleSearch}
          onSearchSelect={handleSearchSelect}
        />

        {/* Batch picker popup */}
        {showBatchPicker && pendingItem && (
          <div style={{ marginBottom: 8, border: '2px solid var(--marg-blue-label)', background: '#fff', padding: 8, marginTop: 8 }}>
            <div style={{ fontWeight: 'bold', marginBottom: 8, fontSize: 'var(--marg-font-size-sm)' }}>
              Select batch for: {pendingItem.name}
            </div>
            <div
              style={{ maxHeight: 200, overflow: 'auto' }}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setBatchHighlight((prev) => Math.min(prev + 1, batchList.length - 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setBatchHighlight((prev) => Math.max(prev - 1, 0));
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  selectBatch(batchList[batchHighlight]);
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  cancelBatchPicker();
                }
              }}
              autoFocus
            >
              {batchList.map((b, i) => (
                <div
                  key={b.id}
                  style={{ padding: '4px 8px', cursor: 'pointer', borderBottom: '1px solid #eee', display: 'flex', gap: 16, background: batchHighlight === i ? '#e8f4f8' : '#fff' }}
                  onClick={() => selectBatch(b)}
                  onMouseEnter={() => setBatchHighlight(i)}
                >
                  <span><strong>{b.batchNo}</strong></span>
                  <span style={{ color: '#666' }}>Exp: {b.expiryDate || 'N/A'}</span>
                  <span style={{ color: '#666' }}>Qty: {b.quantity}</span>
                  <span style={{ color: '#888' }}>MRP: ₹{b.mrp}</span>
                  <span style={{ color: '#888' }}>Rate: ₹{b.purchaseRate}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <button onClick={() => selectBatch(batchList[batchHighlight])} style={{ padding: '4px 12px', background: '#2980b9', color: '#fff', border: 'none', cursor: 'pointer' }}>
                Select (Enter)
              </button>
              <button onClick={skipBatch} style={{ padding: '4px 12px', background: '#d4d0c8', border: '1px solid #999', cursor: 'pointer' }}>
                Skip Batch (Esc)
              </button>
            </div>
          </div>
        )}

        {/* Footer totals */}
        <div style={{ marginTop: 8, padding: 8, background: '#f8f6f0', border: '1px solid var(--marg-border)', display: 'flex', gap: 24, justifyContent: 'flex-end', fontSize: 'var(--marg-font-size-sm)' }}>
          <span>Items: <strong>{cart.length}</strong></span>
          <span>Qty: <strong>{totals.qty.toFixed(2)}</strong></span>
          <span>Taxable: <strong>₹{totals.taxable.toFixed(2)}</strong></span>
          <span>GST: <strong>₹{totals.gst.toFixed(2)}</strong></span>
          <span>Round Off: <strong>₹{roundOff.toFixed(2)}</strong></span>
          <span style={{ fontSize: 'var(--marg-font-size)', fontWeight: 'bold' }}>Net: <strong>₹{grandTotal.toFixed(2)}</strong></span>
        </div>
      </div>

      <div style={{
        padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)',
        borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)',
      }}>
        <span><strong>Ctrl+W</strong>-Save</span>
        <span><strong>Esc/F12</strong>-Cancel</span>
        {submitting && <span style={{ color: 'var(--marg-blue-label)' }}>Saving...</span>}
      </div>
    </WorkAreaScreenFrame>
  );
};
