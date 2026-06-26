import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { MargTable } from '../../components/MargTable';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api, type ApiItem } from '../../lib/api';

interface PurchaseBillEntryScreenProps {
  onClose: () => void;
  billId?: number;
}

interface CartItem {
  itemId: number
  itemName: string
  itemCode: string
  batchNo: string
  expiryDate: string
  qty: string
  purchaseRate: string
  mrp: string
  disc1Pct: string
  disc2Pct: string
  gstRate: string
  taxable: string
  cgstAmt: string
  sgstAmt: string
  amount: string
}

function calcLine(item: Partial<CartItem>): CartItem {
  const qty = parseFloat(item.qty || '0') || 0
  const rate = parseFloat(item.purchaseRate || '0') || 0
  const disc1Pct = parseFloat(item.disc1Pct || '0') || 0
  const disc2Pct = parseFloat(item.disc2Pct || '0') || 0
  const gstRate = parseFloat(item.gstRate || '0') || 0

  const gross = qty * rate
  const disc1Amt = gross * disc1Pct / 100
  const disc2Amt = (gross - disc1Amt) * disc2Pct / 100
  const discAmt = disc1Amt + disc2Amt
  const taxable = gross - discAmt
  const cgst = taxable * gstRate / 200
  const sgst = taxable * gstRate / 200
  const amount = taxable + cgst + sgst

  return {
    itemId: item.itemId || 0,
    itemName: item.itemName || '',
    itemCode: item.itemCode || '',
    batchNo: item.batchNo || '',
    expiryDate: item.expiryDate || '',
    qty: qty.toFixed(2),
    purchaseRate: rate.toFixed(2),
    mrp: item.mrp || '0',
    disc1Pct: disc1Pct.toFixed(2),
    disc2Pct: disc2Pct.toFixed(2),
    gstRate: gstRate.toFixed(1),
    taxable: taxable.toFixed(2),
    cgstAmt: cgst.toFixed(2),
    sgstAmt: sgst.toFixed(2),
    amount: amount.toFixed(2),
  }
}

const headerFields = ['pur-date', 'pur-entryno', 'pur-suppno', 'pur-supplier', 'pur-type'];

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

export const PurchaseBillEntryScreen: React.FC<PurchaseBillEntryScreenProps> = ({ onClose, billId }) => {
  const [date, setDate] = useState(formatDate(new Date()));
  const [entryNo, setEntryNo] = useState('');
  const [supplierNo, setSupplierNo] = useState('');
  const [supplier, setSupplier] = useState('');
  const [supplierId, setSupplierId] = useState<number | null>(null);
  const [type, setType] = useState('LOCAL');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<ApiItem[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingRow, setEditingRow] = useState<number | null>(null);
  const [editingField, setEditingField] = useState<'qty' | 'purchaseRate' | 'mrp' | 'disc1Pct' | 'disc2Pct'>('qty');
  const [searchHighlight, setSearchHighlight] = useState(0);

  const searchRef = useRef<HTMLInputElement>(null);
  const focus = useFieldFocus(headerFields);

  useEffect(() => {
    if (!billId) {
      setEntryNo(`PUR-${Date.now()}`);
    }
  }, [billId]);

  useEffect(() => {
    if (searchTerm.length >= 1) {
      api.items.search(searchTerm).then((items) => {
        setSearchResults(items);
        setShowSearch(true);
        setSearchHighlight(0);
      });
    } else {
      setSearchResults([]);
      setShowSearch(false);
    }
  }, [searchTerm]);

  const addToCart = useCallback((itemId: number, name: string, code: string | null, mrp: string | null, gstRate: string | null) => {
    const line = calcLine({ itemId, itemName: name, itemCode: code || '', qty: '1', purchaseRate: '0', mrp: mrp || '0', gstRate: gstRate || '0' });
    setCart((prev) => [...prev, line]);
    setSearchTerm('');
    setShowSearch(false);
  }, []);

  const updateRow = useCallback((index: number, field: keyof CartItem, value: string) => {
    setCart((prev) => {
      const next = [...prev]
      next[index] = calcLine({ ...next[index], [field]: value })
      return next
    })
  }, []);

  const removeRow = useCallback((index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index))
  }, []);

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

  const advanceFocus = useCallback(() => {
    focus.advance();
  }, [focus]);

  const handleSupplierSelect = useCallback(async () => {
    if (supplier.length < 1) { advanceFocus(); return; }
    const parties = await api.parties.search(supplier);
    if (parties.length === 1) {
      setSupplier(parties[0].name);
      setSupplierId(parties[0].id);
    } else if (parties.length > 1) {
      const names = parties.map((p) => p.name).join('\n');
      const selected = window.prompt?.(`Multiple matches:\n${names}\n\nEnter exact name:`) || supplier;
      const match = parties.find((p) => p.name.toLowerCase() === selected.toLowerCase());
      if (match) {
        setSupplier(match.name);
        setSupplierId(match.id);
      }
    }
    advanceFocus();
  }, [supplier, advanceFocus]);

  const handleSave = useCallback(async () => {
    if (!supplierId) {
      alert('Please select a supplier');
      return;
    }
    if (cart.length === 0) {
      alert('Add at least one item');
      return;
    }
    setSubmitting(true);
    try {
      await api.purchases.create({
        supplierInvNo: supplierNo || undefined,
        invoiceDate: toISODate(date),
        partyId: supplierId,
        subtotal: totals.taxable.toFixed(2),
        gstAmount: totals.gst.toFixed(2),
        netAmount: grandTotal.toFixed(2),
        items: cart.map((row) => ({
          itemId: row.itemId,
          itemName: row.itemName,
          batchNo: row.batchNo,
          expiryDate: row.expiryDate,
          quantity: row.qty,
          purchaseRate: row.purchaseRate,
          mrp: row.mrp,
          discount1Pct: row.disc1Pct,
          discount2Pct: row.disc2Pct,
          discountAmt: (parseFloat(row.purchaseRate) * parseFloat(row.qty) * (parseFloat(row.disc1Pct) / 100 + parseFloat(row.disc2Pct) / 100)).toFixed(2),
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
  }, [supplierId, cart, entryNo, supplierNo, date, type, totals, grandTotal, onClose]);

  const handleSearchItem = useCallback(() => {
    setShowSearch(true);
    setTimeout(() => searchRef.current?.focus(), 100);
  }, []);

  useFormScreen({
    scope: 'purchase-entry',
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      { id: 'purchase-entry.save', label: 'Save', shortcut: 'ctrl+w', scope: 'purchase-entry', action: handleSave },
      { id: 'purchase-entry.cancel', label: 'Cancel', shortcut: 'Escape', scope: 'purchase-entry', action: onClose },
      { id: 'purchase-entry.search-item', label: 'Search Item', shortcut: 'F4', scope: 'purchase-entry', action: handleSearchItem },
    ], [handleSave, onClose, handleSearchItem]),
  });

  const gridColumns = [
    { key: 'sno', label: '#', width: 30, align: 'center' as const },
    { key: 'name', label: 'Item Name', width: 200 },
    { key: 'batch', label: 'Batch', width: 80 },
    { key: 'expiry', label: 'Expiry', width: 70 },
    { key: 'qty', label: 'Qty', width: 60, align: 'right' as const },
    { key: 'rate', label: 'Rate', width: 70, align: 'right' as const },
    { key: 'mrp', label: 'MRP', width: 70, align: 'right' as const },
    { key: 'disc1', label: 'Disc1%', width: 55, align: 'right' as const },
    { key: 'disc2', label: 'Disc2%', width: 55, align: 'right' as const },
    { key: 'taxable', label: 'Taxable', width: 80, align: 'right' as const },
    { key: 'cgst', label: 'CGST', width: 70, align: 'right' as const },
    { key: 'sgst', label: 'SGST', width: 70, align: 'right' as const },
    { key: 'amount', label: 'Amount', width: 80, align: 'right' as const },
  ];

  return (
    <WorkAreaScreenFrame title="PURCHASE BILL ENTRY" appLabel="Marg ERP 9+ — Purchase > Purchase Bill Entry" onClose={onClose}>
      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        {/* Header fields */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <MargInput label="Date" value={date} onChange={setDate} mono id="pur-date" width={100} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Entry No" value={entryNo} onChange={setEntryNo} mono id="pur-entryno" width={140} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Supplier Inv" value={supplierNo} onChange={setSupplierNo} mono id="pur-suppno" width={140} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Supplier" value={supplier} onChange={setSupplier} id="pur-supplier" width={250} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSupplierSelect(); } else { focus.handleKeyDown(e) } }} />
          <MargInput label="Type" value={type} onChange={setType} id="pur-type" width={100} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setTimeout(() => searchRef.current?.focus(), 0); } else { focus.handleKeyDown(e) } }} />
        </div>

        {/* Item search */}
        <div style={{ marginBottom: 8 }}>
          <input
            ref={searchRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search item to add (type at least 1 character)..."
            className="marg-input"
            style={{ width: '100%', padding: '4px 8px', fontSize: 'var(--marg-font-size)' }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchResults.length > 0) {
                const r = searchResults[searchHighlight];
                addToCart(r.id, r.name, r.code, r.mrp, r.gstRate);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSearchHighlight((prev) => Math.min(prev + 1, searchResults.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSearchHighlight((prev) => Math.max(prev - 1, 0));
              } else if (e.key === 'Escape') {
                setShowSearch(false);
              }
            }}
          />
          {showSearch && searchResults.length > 0 && (
            <div style={{ border: '1px solid var(--marg-border)', background: '#fff', maxHeight: 200, overflow: 'auto' }}>
              {searchResults.map((r, i) => (
                <div
                  key={r.id}
                  style={{ padding: '4px 8px', cursor: 'pointer', borderBottom: '1px solid #eee', background: searchHighlight === i ? '#e8f4f8' : '#fff' }}
                  onClick={() => addToCart(r.id, r.name, r.code, r.mrp, r.gstRate)}
                  onMouseEnter={() => setSearchHighlight(i)}
                >
                  <strong>{r.name}</strong>
                  <span style={{ color: '#666', marginLeft: 16 }}>{r.code}</span>
                  <span style={{ color: '#888', marginLeft: 16 }}>MRP: ₹{r.mrp}</span>
                  <span style={{ color: '#888', marginLeft: 16 }}>GST: {r.gstRate}%</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Item grid */}
        <MargTable
          columns={gridColumns}
          rows={cart.map((row, i) => ({
            id: `cart-${i}`,
            cells: {
              sno: i + 1,
              name: row.itemName,
              batch: row.batchNo,
              expiry: row.expiryDate,
              qty: row.qty,
              rate: row.purchaseRate,
              mrp: row.mrp,
              disc1: row.disc1Pct,
              disc2: row.disc2Pct,
              taxable: row.taxable,
              cgst: row.cgstAmt,
              sgst: row.sgstAmt,
              amount: row.amount,
            },
            isFocused: i === editingRow,
          }))}
          emptyRowCount={10 - cart.length}
          headerBackground="blue"
        />

        {/* Inline row editor */}
        {editingRow !== null && cart[editingRow] && (
          <div style={{ display: 'flex', gap: 8, padding: 8, background: '#f8f6f0', border: '1px solid var(--marg-border)', marginTop: 8, alignItems: 'flex-end' }}>
            <div style={{ fontWeight: 'bold', fontSize: 'var(--marg-font-size-sm)', padding: '4px 8px', background: 'var(--marg-green-dark)', color: '#fff' }}>
              #{editingRow + 1} {cart[editingRow].itemName}
            </div>
            {([['qty', 'Qty'], ['purchaseRate', 'Rate'], ['mrp', 'MRP'], ['disc1Pct', 'Disc1%'], ['disc2Pct', 'Disc2%']] as const).map(([field, label], fi, fields) => (
              <div key={field} style={{ position: 'relative' }}>
                <label style={{ fontSize: 'var(--marg-font-size-xs)', display: 'block', fontWeight: editingField === field ? 'bold' : 'normal' }}>
                  {label}
                </label>
                <input
                  ref={(el) => { if (editingField === field) el?.focus(); }}
                  type="text"
                  value={cart[editingRow][field]}
                  onChange={(e) => updateRow(editingRow, field, e.target.value)}
                  className="marg-input"
                  style={{ width: field === 'qty' ? 60 : 65, padding: '2px 4px', background: editingField === field ? '#fffde7' : '#fff', borderColor: editingField === field ? 'var(--marg-blue-label)' : undefined }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (editingRow < cart.length - 1) {
                        setEditingRow(editingRow + 1);
                        setEditingField('qty');
                      } else {
                        setEditingRow(null);
                      }
                    } else if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      const nextIdx = fi + 1;
                      if (nextIdx < fields.length) {
                        setEditingField(fields[nextIdx][0]);
                      }
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      const prevIdx = fi - 1;
                      if (prevIdx >= 0) {
                        setEditingField(fields[prevIdx][0]);
                      }
                    }
                  }}
                />
              </div>
            ))}
            <div style={{ fontSize: 'var(--marg-font-size-xs)', color: '#666', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 8px' }}>
              <div>Taxable: <strong>₹{cart[editingRow].taxable}</strong></div>
              <div>Amount: <strong>₹{cart[editingRow].amount}</strong></div>
            </div>
            <button onClick={() => {
              removeRow(editingRow);
              setEditingRow(editingRow >= cart.length - 1 ? Math.max(0, cart.length - 2) : editingRow);
            }} style={{ padding: '2px 12px', background: '#e74c3c', color: '#fff', border: 'none', cursor: 'pointer' }}>
              ✕
            </button>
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
        <span><strong>F4</strong>-Search Item</span>
        <span><strong>Esc/F12</strong>-Cancel</span>
        {submitting && <span style={{ color: 'var(--marg-blue-label)' }}>Saving...</span>}
      </div>
    </WorkAreaScreenFrame>
  );
};