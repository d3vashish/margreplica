import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useKeyboardEngine } from '../../keyboard/KeyboardProvider';
import { api } from '../../lib/api';
import { SaleItemGrid, type SaleItemGridHandle } from './SaleItemGrid';

const SCOPE_ID = 'sale-entry';

interface SaleEntryScreenProps {
  onClose: () => void;
}

export const SaleEntryScreen: React.FC<SaleEntryScreenProps> = ({ onClose }) => {
  const engine = useKeyboardEngine();

  const [voucherNo] = useState('AUTO');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [customer, setCustomer] = useState<{ id: number | null; name: string }>({ id: null, name: '' });
  const [doctor, setDoctor] = useState('');
  const [patient, setPatient] = useState('');
  const [narration, setNarration] = useState('');
  const [roundOff, setRoundOff] = useState(0);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [customerLookupOpen, setCustomerLookupOpen] = useState(false);

  const dateRef = useRef<HTMLInputElement>(null);
  const customerRef = useRef<HTMLInputElement>(null);
  const doctorRef = useRef<HTMLInputElement>(null);
  const patientRef = useRef<HTMLInputElement>(null);
  const narrRef = useRef<HTMLInputElement>(null);
  const roundRef = useRef<HTMLInputElement>(null);
  const saveRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<SaleItemGridHandle>(null);

  useEffect(() => {
    engine.pushScope(SCOPE_ID);
    return () => engine.popScope(SCOPE_ID);
  }, [engine]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !customerLookupOpen) { e.preventDefault(); onClose(); }
      if (e.key === 'F5' && !customerLookupOpen) { e.preventDefault(); saveInvoice(); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [customerLookupOpen, customer, date, doctor, patient, narration, roundOff]);

  function selectCustomer(record: any) {
    setCustomer({ id: record.id, name: record.name });
    setCustomerLookupOpen(false);
    engine.activate(SCOPE_ID, 'header', 'doctor');
  }

  async function saveInvoice() {
    if (!customer.id) { setToast('Select customer first'); return; }
    const gridRows = gridRef.current?.getRows() ?? [];
    const filledRows = gridRows.filter((r: any) => r.itemId);
    if (filledRows.length === 0) { setToast('Add at least one item'); return; }
    setLoading(true);
    try {
      const subtotal = filledRows.reduce((sum: number, r: any) => sum + (r.taxable || 0), 0);
      const gstTotal = filledRows.reduce((sum: number, r: any) => sum + (r.cgstAmt || 0) + (r.sgstAmt || 0), 0);
      const netAmount = subtotal + gstTotal + roundOff;
      await api.sales.create({
        invoiceDate: date,
        partyId: customer.id,
        partyName: customer.name,
        doctorName: doctor || undefined,
        subtotal: subtotal.toFixed(2),
        gstAmount: gstTotal.toFixed(2),
        roundOff: roundOff.toFixed(2),
        netAmount: netAmount.toFixed(2),
        narration: narration || undefined,
        items: filledRows.map((r: any) => ({
          itemId: r.itemId,
          itemName: r.itemName,
          batchId: r.batchId,
          batchNo: r.batch,
          expiryDate: r.expiryDate || undefined,
          quantityTotal: String((parseFloat(r.qty) || 0) + (parseFloat(r.free) || 0)),
          freeQty: r.free || undefined,
          mrp: r.mrp || undefined,
          rate: r.rate,
          discountPct: r.disc || undefined,
          taxableValue: (r.taxable || 0).toFixed(2),
          gstRate: r.gstRate || '0',
          cgstAmt: (r.cgstAmt || 0).toFixed(2),
          sgstAmt: (r.sgstAmt || 0).toFixed(2),
          amount: (r.amount || 0).toFixed(2),
        })),
      });
      setToast('Saved!');
      onClose();
    } catch (e: any) {
      setToast(String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ fontFamily: 'var(--marg-font-ui)', padding: 8, height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Title bar */}
      <div className="marg-title-band">
        <span>SALE INVOICE — F5=Save, Esc=Close</span>
        <button onClick={onClose} style={{ background: 'none', border: '1px solid rgba(255,255,255,0.3)', color: 'white', padding: '2px 8px', cursor: 'pointer', fontSize: 'var(--marg-font-size-xs)' }}>
          ✕ Close
        </button>
      </div>

      {/* Header */}
      <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 80px 1fr', gap: '4px 8px', padding: 8, border: '1px solid var(--marg-border)', marginBottom: 8, fontSize: 'var(--marg-font-size-sm)' }}>
        <label style={{ color: 'var(--marg-text-muted)' }}>Vch No:</label>
        <input value={voucherNo} readOnly tabIndex={-1} style={{ background: '#e8e4d8', border: '1px solid var(--marg-border)', padding: '2px 4px', fontFamily: 'var(--marg-font-mono)' }} />
        <label style={{ color: 'var(--marg-text-muted)' }}>Date:</label>
        <input ref={dateRef} type="date" value={date} onChange={(e) => setDate(e.target.value)} tabIndex={-1}
          style={{ fontFamily: 'var(--marg-font-mono)' }} />

        <label style={{ color: 'var(--marg-text-muted)' }}>Party:</label>
        <input ref={customerRef} value={customer.name} readOnly tabIndex={-1}
          onClick={() => setCustomerLookupOpen(true)}
          placeholder="Enter to select"
          style={{ fontFamily: 'var(--marg-font-mono)', cursor: 'pointer' }} />
        <label style={{ color: 'var(--marg-text-muted)' }}>Doctor:</label>
        <input ref={doctorRef} value={doctor} onChange={(e) => setDoctor(e.target.value)} tabIndex={-1}
          style={{ fontFamily: 'var(--marg-font-mono)' }} />

        <label style={{ color: 'var(--marg-text-muted)' }}>Patient:</label>
        <input ref={patientRef} value={patient} onChange={(e) => setPatient(e.target.value)} tabIndex={-1}
          style={{ fontFamily: 'var(--marg-font-mono)', gridColumn: 'span 3' }} />
      </div>

      {/* Grid */}
      <SaleItemGrid ref={gridRef} customerName={customer.name} date={date} />

      {/* Footer */}
      <div style={{ padding: 8, border: '1px solid var(--marg-border)', marginTop: 8, fontSize: 'var(--marg-font-size-sm)' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label style={{ color: 'var(--marg-text-muted)' }}>Round Off:</label>
          <input ref={roundRef} type="number" step="0.01" value={roundOff} onChange={(e) => setRoundOff(Number(e.target.value))} tabIndex={-1}
            style={{ width: 80, fontFamily: 'var(--marg-font-mono)' }} />
          <label style={{ color: 'var(--marg-text-muted)', marginLeft: 16 }}>Narration:</label>
          <input ref={narrRef} value={narration} onChange={(e) => setNarration(e.target.value)} tabIndex={-1}
            style={{ flex: 1, fontFamily: 'var(--marg-font-mono)' }} />
          <button ref={saveRef} onClick={saveInvoice} disabled={loading} tabIndex={-1}
            style={{ marginLeft: 16 }}>
            F5 Save
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', bottom: 60, right: 20, background: 'var(--marg-green-dark)', color: 'white', padding: '8px 16px', fontWeight: 'bold', zIndex: 1000 }}>
          {toast}
        </div>
      )}

      {/* Customer lookup dialog */}
      {customerLookupOpen && (
        <CustomerLookupDialog
          onSelect={selectCustomer}
          onClose={() => setCustomerLookupOpen(false)}
        />
      )}
    </div>
  );
};

// ── Customer Lookup Dialog ──────────────────────────────

function CustomerLookupDialog({ onSelect, onClose }: {
  onSelect: (r: any) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [list, setList] = useState<any[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await api.parties.list({ type: 'customer', q: query || undefined });
        if (!cancelled) { setList(data); setIndex(0); }
      } catch { setList([]); }
    }
    load();
    return () => { cancelled = true; };
  }, [query]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      switch (e.key) {
        case 'ArrowDown': e.preventDefault(); setIndex((i) => Math.min(i + 1, list.length - 1)); break;
        case 'ArrowUp': e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); break;
        case 'Enter': e.preventDefault(); if (list[index]) onSelect(list[index]); break;
        case 'Escape': e.preventDefault(); onClose(); break;
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [list, index, onSelect, onClose]);

  return (
    <div className="marg-dialog-overlay">
      <div style={{ background: 'var(--marg-bg-panel)', border: '2px solid var(--marg-green-dark)', padding: 12, minWidth: 400, maxHeight: '60vh', display: 'flex', flexDirection: 'column' }}>
        <div className="marg-title-band" style={{ marginBottom: 8 }}>
          <span>Select Customer</span>
        </div>
        <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customer..."
          style={{ marginBottom: 8, fontFamily: 'var(--marg-font-mono)' }} />
        <div style={{ flex: 1, overflow: 'auto', border: '1px solid var(--marg-border)' }}>
          {list.map((it, i) => (
            <div key={it.id} onClick={() => onSelect(it)}
              style={{ padding: '4px 8px', cursor: 'pointer', background: i === index ? 'var(--marg-row-selected)' : 'transparent', borderBottom: '1px solid var(--marg-border)', fontSize: 'var(--marg-font-size-sm)', color: i === index ? 'var(--marg-active-text)' : 'var(--marg-text)', fontFamily: 'var(--marg-font-mono)' }}>
              {it.name}{it.gstin ? ` — ${it.gstin}` : ''}
            </div>
          ))}
          {list.length === 0 && <div style={{ padding: 8, color: 'var(--marg-text-muted)', textAlign: 'center' }}>No results</div>}
        </div>
        <div style={{ marginTop: 8, fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)' }}>
          ↑↓ Navigate, Enter Select, Esc Close
        </div>
      </div>
    </div>
  );
}
