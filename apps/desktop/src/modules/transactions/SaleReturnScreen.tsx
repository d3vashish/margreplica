import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { MargTable } from '../../components/MargTable';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useModeStore } from '../../command/stores/modeStore';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';
import type { SaleBillHeader, SaleBillDetail } from '../../types/transactions';
import type { SearchResult } from '../../types/table';
import type { AppMode } from '../../types/keyboard';

interface SaleReturnScreenProps {
  onClose: () => void;
  returnId?: number;
  onModeChange?: (mode: AppMode) => void;
}

interface ReturnItem {
  itemId: number
  itemName: string
  batchNo: string
  expiryDate: string
  qty: string
  rate: string
  gstRate: string
  cgstAmt: string
  sgstAmt: string
  amount: string
  maxQty: number
}

function calcLine(item: Partial<ReturnItem>): ReturnItem {
  const qty = parseFloat(item.qty || '0') || 0
  const rate = parseFloat(item.rate || '0') || 0
  const gstRate = parseFloat(item.gstRate || '0') || 0

  const taxable = qty * rate
  const cgst = taxable * gstRate / 200
  const sgst = taxable * gstRate / 200
  const amount = taxable + cgst + sgst

  return {
    itemId: item.itemId || 0,
    itemName: item.itemName || '',
    batchNo: item.batchNo || '',
    expiryDate: item.expiryDate || '',
    qty: qty.toFixed(2),
    rate: rate.toFixed(2),
    gstRate: gstRate.toFixed(1),
    cgstAmt: cgst.toFixed(2),
    sgstAmt: sgst.toFixed(2),
    amount: amount.toFixed(2),
    maxQty: item.maxQty ?? 9999,
  }
}

const REASONS = ['Expired', 'Wrong Item', 'Damaged', 'Customer Request', 'Quality Issue'];

const headerFields = ['ret-date', 'ret-cnno', 'ret-refbill', 'ret-customer', 'ret-reason', 'ret-refund'];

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

export const SaleReturnScreen: React.FC<SaleReturnScreenProps> = ({ onClose, returnId, onModeChange }) => {
  const [date, setDate] = useState(formatDate(new Date()));
  const [creditNoteNo, setCreditNoteNo] = useState('');
  const [refBill, setRefBill] = useState('');
  const [refBillId, setRefBillId] = useState<number | null>(null);
  const [customer, setCustomer] = useState('');
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [reason, setReason] = useState(REASONS[0]);
  const [refundType, setRefundType] = useState('Credit to Account');
  const [cart, setCart] = useState<ReturnItem[]>([]);
  const [narration, setNarration] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [billList, setBillList] = useState<SaleBillHeader[]>([]);
  const [showBillPicker, setShowBillPicker] = useState(false);
  const [billHighlight, setBillHighlight] = useState(0);

  // CCF: read mode from zustand store
  const mode = useModeStore((s) => s.mode);
  const setMode = useModeStore((s) => s.setMode);
  const focus = useFieldFocus(headerFields);

  const handleModeChange = useCallback((newMode: AppMode) => {
    setMode(newMode);
    onModeChange?.(newMode);
  }, [setMode, onModeChange]);

  useEffect(() => {
    if (!returnId) {
      setCreditNoteNo(`CN-${Date.now()}`);
    }
  }, [returnId]);

  const searchBills = useCallback(async (term: string) => {
    if (term.length < 1) return;
    try {
      const bills = await api.sales.list(term);
      setBillList(bills.filter((b) => !b.isCancelled));
      setShowBillPicker(true);
      setBillHighlight(0);
      handleModeChange('NAVIGATE');
    } catch {
      setBillList([]);
    }
  }, [handleModeChange]);

  const selectBill = useCallback(async (bill: SaleBillHeader) => {
    setRefBill(bill.invoiceNo);
    setRefBillId(Number(bill.id));
    setCustomer(bill.partyName);
    setCustomerId(bill.partyId);
    setShowBillPicker(false);
    handleModeChange('NAVIGATE');

    try {
      const detail = await api.sales.get(Number(bill.id));
      setCart(detail.items.map((item: any) => calcLine({
        itemId: item.itemId,
        itemName: item.itemName,
        batchNo: '',
        expiryDate: '',
        qty: '0',
        rate: item.rate,
        gstRate: item.gstRate,
        maxQty: parseFloat(item.quantityTotal),
      })));
    } catch {
      setCart([]);
    }
  }, [handleModeChange]);

  const cancelBillPicker = useCallback(() => {
    setShowBillPicker(false);
    handleModeChange('NAVIGATE');
  }, [handleModeChange]);

  const handleRefBillKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (refBill.length >= 1) {
        searchBills(refBill);
      }
    } else {
      focus.handleKeyDown(e as React.KeyboardEvent<HTMLInputElement>);
    }
  }, [refBill, searchBills, focus]);

  const updateRow = useCallback((index: number, field: keyof ReturnItem, value: string) => {
    setCart((prev) => {
      const next = [...prev]
      next[index] = calcLine({ ...next[index], [field]: value })
      return next
    })
  }, []);

  const handleCellEdit = useCallback((rowIndex: number, columnKey: string, value: string) => {
    const fieldMap: Record<string, keyof ReturnItem> = {
      qty: 'qty',
      rate: 'rate',
    };
    const field = fieldMap[columnKey];
    if (field && rowIndex < cart.length) {
      updateRow(rowIndex, field, value);
    }
  }, [cart.length, updateRow]);

  const handleSearch = useCallback(async (columnKey: string, term: string, rowIndex: number): Promise<SearchResult[]> => {
    if (columnKey !== 'name') return [];
    const items = await api.items.search(term);
    return items.map((item) => ({
      id: item.id,
      label: item.name,
      subtitle: item.code || '',
      meta: { mrp: item.mrp || '0', gstRate: item.gstRate || '0' },
    }));
  }, []);

  const handleSearchSelect = useCallback((columnKey: string, result: SearchResult, rowIndex: number) => {
    if (columnKey !== 'name') return;
    const mrp = result.meta?.mrp || '0';
    const gstRate = result.meta?.gstRate || '0';
    setCart((prev) => {
      const next = [...prev];
      next[rowIndex] = calcLine({
        itemId: Number(result.id),
        itemName: result.label,
        rate: mrp,
        gstRate,
        qty: '1',
        maxQty: prev[rowIndex]?.maxQty ?? 9999,
      });
      return next;
    });
  }, []);

  const totals = cart.reduce(
    (acc, row) => ({
      qty: acc.qty + parseFloat(row.qty || '0'),
      taxable: acc.taxable + parseFloat(row.qty || '0') * parseFloat(row.rate || '0'),
      gst: acc.gst + parseFloat(row.cgstAmt || '0') + parseFloat(row.sgstAmt || '0'),
      total: acc.total + parseFloat(row.amount || '0'),
    }),
    { qty: 0, taxable: 0, gst: 0, total: 0 }
  );

  const handleSave = useCallback(async () => {
    if (!customerId) {
      alert('Please select an original sale bill');
      return;
    }
    if (cart.length === 0 || cart.every((r) => parseFloat(r.qty || '0') === 0)) {
      alert('Add at least one item with quantity > 0');
      return;
    }
    setSubmitting(true);
    try {
      const activeItems = cart.filter((r) => parseFloat(r.qty || '0') > 0);
      const subtotal = activeItems.reduce((sum, r) => sum + (parseFloat(r.qty) || 0) * (parseFloat(r.rate) || 0), 0);
      const gstTotal = activeItems.reduce((sum, r) => sum + parseFloat(r.cgstAmt || '0') + parseFloat(r.sgstAmt || '0'), 0);
      await api.salesReturns.create({
        returnDate: toISODate(date),
        billId: refBillId!,
        partyId: customerId,
        subtotal: subtotal.toFixed(2),
        gstAmount: gstTotal.toFixed(2),
        total: totals.total.toFixed(2),
        items: activeItems.map((row) => ({
          itemId: row.itemId,
          batchNo: row.batchNo || undefined,
          expiryDate: row.expiryDate || undefined,
          quantity: row.qty,
          rate: row.rate,
          gstRate: row.gstRate,
          gstAmount: (parseFloat(row.cgstAmt || '0') + parseFloat(row.sgstAmt || '0')).toFixed(2),
          amount: row.amount,
        })),
      });
      onClose();
    } catch (err) {
      alert(`Save failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  }, [customerId, cart, creditNoteNo, date, refBillId, reason, refundType, totals, narration, onClose]);

  // CCF: single hook enforces pattern
  const handleEscape = useCallback(() => {
    if (showBillPicker) {
      cancelBillPicker();
    } else {
      onClose();
    }
  }, [showBillPicker, cancelBillPicker, onClose]);

  useFormScreen({
    scope: 'sale-return',
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      {
        id: 'sale-return.save',
        label: 'Save',
        shortcut: 'ctrl+w',
        scope: 'sale-return',
        action: handleSave,
      },
      {
        id: 'sale-return.cancel',
        label: 'Cancel',
        shortcut: 'Escape',
        scope: 'sale-return',
        action: handleEscape,
      },
    ], [handleSave, handleEscape]),
  });

  const gridColumns = [
    { key: 'sno', label: '#', width: 30, align: 'center' as const },
    { key: 'name', label: 'Item Name', width: 200, editable: true, editor: 'search' as const },
    { key: 'batch', label: 'Batch', width: 80 },
    { key: 'expiry', label: 'Expiry', width: 70 },
    { key: 'maxqty', label: 'Max Qty', width: 60, align: 'right' as const },
    { key: 'qty', label: 'Qty Retd', width: 70, align: 'right' as const, editable: true, editor: 'number' as const },
    { key: 'rate', label: 'Rate', width: 70, align: 'right' as const, editable: true, editor: 'number' as const },
    { key: 'taxable', label: 'Taxable', width: 80, align: 'right' as const },
    { key: 'cgst', label: 'CGST', width: 70, align: 'right' as const },
    { key: 'sgst', label: 'SGST', width: 70, align: 'right' as const },
    { key: 'amount', label: 'Amount', width: 80, align: 'right' as const },
  ];

  return (
    <WorkAreaScreenFrame title="SALE RETURN — CREDIT NOTE" appLabel="Marg ERP 9+ — Sales > Sale Return (Credit Note)" onClose={onClose}>
      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        {/* Header fields */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <MargInput label="Date" value={date} onChange={setDate} mono id="ret-date" width={100} onKeyDown={focus.handleKeyDown} />
          <MargInput label="CN No" value={creditNoteNo} onChange={setCreditNoteNo} mono id="ret-cnno" width={140} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Ref Sale Bill" value={refBill} onChange={setRefBill} id="ret-refbill" width={160} onKeyDown={handleRefBillKeyDown} />
          <MargInput label="Customer" value={customer} onChange={setCustomer} id="ret-customer" width={250} readOnly />
          <MargInput label="Reason" value={reason} onChange={setReason} id="ret-reason" width={160} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Refund Type" value={refundType} onChange={setRefundType} id="ret-refund" width={140} onKeyDown={focus.handleKeyDown} />
        </div>

        {/* Bill picker popup */}
        {showBillPicker && (
          <div style={{ marginBottom: 8, border: '2px solid var(--marg-blue-label)', background: '#fff', padding: 8 }}>
            <div style={{ fontWeight: 'bold', marginBottom: 8, fontSize: 'var(--marg-font-size-sm)' }}>
              Select original sale bill:
            </div>
            <div
              style={{ maxHeight: 200, overflow: 'auto' }}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setBillHighlight((prev) => Math.min(prev + 1, billList.length - 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setBillHighlight((prev) => Math.max(prev - 1, 0));
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  if (billList[billHighlight]) selectBill(billList[billHighlight]);
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  cancelBillPicker();
                }
              }}
              autoFocus
            >
              {billList.length === 0 && (
                <div style={{ padding: 8, color: '#666' }}>No bills found</div>
              )}
              {billList.map((b, i) => (
                <div
                  key={b.id}
                  style={{ padding: '4px 8px', cursor: 'pointer', borderBottom: '1px solid #eee', display: 'flex', gap: 16, background: billHighlight === i ? '#e8f4f8' : '#fff' }}
                  onClick={() => selectBill(b)}
                  onMouseEnter={() => setBillHighlight(i)}
                >
                  <span><strong>{b.invoiceNo}</strong></span>
                  <span style={{ color: '#666' }}>{b.partyName}</span>
                  <span style={{ color: '#666' }}>₹{b.netAmount}</span>
                  <span style={{ color: '#888' }}>{b.invoiceDate}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <button onClick={() => billList[billHighlight] && selectBill(billList[billHighlight])} style={{ padding: '4px 12px', background: '#2980b9', color: '#fff', border: 'none', cursor: 'pointer' }}>
                Select (Enter)
              </button>
              <button onClick={cancelBillPicker} style={{ padding: '4px 12px', background: '#d4d0c8', border: '1px solid #999', cursor: 'pointer' }}>
                Cancel (Esc)
              </button>
            </div>
          </div>
        )}

        {/* Item grid */}
        <MargTable
          columns={gridColumns}
          rows={cart.map((row, i) => ({
            id: `ret-${i}`,
            cells: {
              sno: i + 1,
              name: row.itemName,
              batch: row.batchNo,
              expiry: row.expiryDate,
              maxqty: row.maxQty,
              qty: row.qty,
              rate: row.rate,
              taxable: (parseFloat(row.qty || '0') * parseFloat(row.rate || '0')).toFixed(2),
              cgst: row.cgstAmt,
              sgst: row.sgstAmt,
              amount: row.amount,
            },
          }))}
          emptyRowCount={Math.max(0, 10 - cart.length)}
          headerBackground="blue"
          mode={mode}
          onModeChange={handleModeChange}
          onCellEdit={handleCellEdit}
          onSearch={handleSearch}
          onSearchSelect={handleSearchSelect}
        />

        {/* Footer totals */}
        <div style={{ marginTop: 8, padding: 8, background: '#f8f6f0', border: '1px solid var(--marg-border)', display: 'flex', gap: 24, justifyContent: 'flex-end', fontSize: 'var(--marg-font-size-sm)' }}>
          <span>Items: <strong>{cart.filter((r) => parseFloat(r.qty || '0') > 0).length}</strong></span>
          <span>Qty: <strong>{totals.qty.toFixed(2)}</strong></span>
          <span>Taxable: <strong>₹{totals.taxable.toFixed(2)}</strong></span>
          <span>GST: <strong>₹{totals.gst.toFixed(2)}</strong></span>
          <span style={{ fontSize: 'var(--marg-font-size)', fontWeight: 'bold' }}>Total Return: <strong>₹{totals.total.toFixed(2)}</strong></span>
        </div>

        {/* Narration */}
        <div style={{ marginTop: 8 }}>
          <MargInput label="Narration" value={narration} onChange={setNarration} id="ret-narration" width={500} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSave(); } }} />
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
