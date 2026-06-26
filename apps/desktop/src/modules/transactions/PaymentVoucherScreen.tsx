import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { MargTable } from '../../components/MargTable';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api, type ApiLedger, type ApiParty } from '../../lib/api';
import type { PaymentMode } from '../../types/transactions';

interface PaymentVoucherScreenProps {
  onClose: () => void;
}

interface EntryRow {
  ledgerId: number | null;
  ledgerName: string;
  debitAmt: string;
  creditAmt: string;
}

const PAYMENT_MODES: PaymentMode[] = ['Cash', 'Cheque', 'Bank Transfer', 'NEFT', 'RTGS'];
const headerFields = ['pv-date', 'pv-no', 'pv-party', 'pv-mode', 'pv-amount', 'pv-ref', 'pv-bank', 'pv-narr'];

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

export const PaymentVoucherScreen: React.FC<PaymentVoucherScreenProps> = ({ onClose }) => {
  const [date, setDate] = useState(formatDate(new Date()));
  const [voucherNo, setVoucherNo] = useState('');
  const [partyId, setPartyId] = useState<number | null>(null);
  const [partyName, setPartyName] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Cash');
  const [chequeNo, setChequeNo] = useState('');
  const [bankName, setBankName] = useState('');
  const [amount, setAmount] = useState('');
  const [againstInvoice, setAgainstInvoice] = useState('');
  const [narration, setNarration] = useState('');
  const [entries, setEntries] = useState<EntryRow[]>([
    { ledgerId: null, ledgerName: '', debitAmt: '', creditAmt: '' },
  ]);

  const [partySearch, setPartySearch] = useState('');
  const [partyResults, setPartyResults] = useState<ApiParty[]>([]);
  const [showPartySearch, setShowPartySearch] = useState(false);
  const [partyHighlight, setPartyHighlight] = useState(0);

  const [ledgerSearchTerm, setLedgerSearchTerm] = useState('');
  const [ledgerResults, setLedgerResults] = useState<ApiLedger[]>([]);
  const [showLedgerSearch, setShowLedgerSearch] = useState(false);
  const [editingEntry, setEditingEntry] = useState<number | null>(null);
  const [editingField, setEditingField] = useState<'ledgerName' | 'debitAmt' | 'creditAmt'>('ledgerName');
  const [ledgerHighlight, setLedgerHighlight] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);
  const focus = useFieldFocus(headerFields);

  useEffect(() => {
    setVoucherNo(`PAY-${Date.now()}`);
  }, []);

  useEffect(() => {
    if (partySearch.length >= 1) {
      api.parties.search(partySearch).then((results) => {
        setPartyResults(results);
        setShowPartySearch(true);
        setPartyHighlight(0);
      });
    } else {
      setPartyResults([]);
      setShowPartySearch(false);
    }
  }, [partySearch]);

  useEffect(() => {
    if (ledgerSearchTerm.length >= 1) {
      api.ledgers.search(ledgerSearchTerm).then((results) => {
        setLedgerResults(results);
        setShowLedgerSearch(true);
        setLedgerHighlight(0);
      });
    } else {
      setLedgerResults([]);
      setShowLedgerSearch(false);
    }
  }, [ledgerSearchTerm]);

  const selectParty = useCallback((p: ApiParty) => {
    setPartyId(p.id);
    setPartyName(p.name);
    setShowPartySearch(false);
    setPartySearch('');
  }, []);

  const selectLedger = useCallback((idx: number, ledger: ApiLedger) => {
    setEntries((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], ledgerId: ledger.id, ledgerName: ledger.name };
      return next;
    });
    setLedgerSearchTerm('');
    setShowLedgerSearch(false);
  }, []);

  const updateEntry = useCallback((index: number, field: keyof EntryRow, value: string) => {
    setEntries((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  }, []);

  const addRow = useCallback(() => {
    setEntries((prev) => [...prev, { ledgerId: null, ledgerName: '', debitAmt: '', creditAmt: '' }]);
  }, []);

  const removeRow = useCallback((index: number) => {
    if (entries.length <= 1) return;
    setEntries((prev) => prev.filter((_, i) => i !== index));
  }, [entries.length]);

  const togglePaymentMode = useCallback(() => {
    const idx = PAYMENT_MODES.indexOf(paymentMode);
    setPaymentMode(PAYMENT_MODES[(idx + 1) % PAYMENT_MODES.length]);
  }, [paymentMode]);

  const totals = entries.reduce(
    (acc, row) => ({
      debit: acc.debit + parseFloat(row.debitAmt || '0'),
      credit: acc.credit + parseFloat(row.creditAmt || '0'),
    }),
    { debit: 0, credit: 0 }
  );

  const handleSave = useCallback(async () => {
    if (!partyId) {
      setStatusMsg('ERROR: Select a party');
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      setStatusMsg('ERROR: Enter amount');
      return;
    }
    if (entries.some((e) => !e.ledgerId)) {
      setStatusMsg('ERROR: All entries must have a ledger selected');
      return;
    }
    setSubmitting(true);
    setStatusMsg('Saving...');
    try {
      await api.vouchers.create({
        voucherType: 'PAYMENT',
        voucherNo,
        voucherDate: toISODate(date),
        narration: narration || undefined,
        totalDebit: parseFloat(amount).toFixed(2),
        totalCredit: parseFloat(amount).toFixed(2),
        refType: againstInvoice ? 'purchase_bill' : undefined,
        refId: againstInvoice ? parseInt(againstInvoice) || undefined : undefined,
        entries: [
          {
            ledgerId: partyId,
            debitAmount: amount,
            creditAmount: '0',
            chequeNo: chequeNo || undefined,
          },
          ...entries.filter((e) => e.ledgerId).map((row) => ({
            ledgerId: row.ledgerId!,
            debitAmount: row.debitAmt || '0',
            creditAmount: row.creditAmt || '0',
          })),
        ],
      });
      setStatusMsg('Payment voucher saved successfully');
      setTimeout(() => onClose(), 800);
    } catch (err) {
      setStatusMsg(`ERROR: ${err instanceof Error ? err.message : 'Save failed'}`);
    } finally {
      setSubmitting(false);
    }
  }, [partyId, amount, voucherNo, date, narration, chequeNo, againstInvoice, entries, onClose]);

  // CCF: single hook enforces pattern
  useFormScreen({
    scope: 'payment-voucher',
    mode: 'INSERT',
    commands: useMemo(() => [
      {
        id: 'pv.save',
        label: 'Save Payment',
        shortcut: 'ctrl+w',
        scope: 'payment-voucher',
        action: handleSave,
      },
      {
        id: 'pv.cancel',
        label: 'Cancel',
        shortcut: 'Escape',
        scope: 'payment-voucher',
        action: onClose,
      },
    ], [handleSave, onClose]),
  });

  const showChequeFields = paymentMode === 'Cheque' || paymentMode === 'Bank Transfer' || paymentMode === 'NEFT' || paymentMode === 'RTGS';

  const gridColumns = [
    { key: 'sno', label: '#', width: 30, align: 'center' as const },
    { key: 'ledger', label: 'Ledger', width: 250 },
    { key: 'debit', label: 'Debit', width: 100, align: 'right' as const },
    { key: 'credit', label: 'Credit', width: 100, align: 'right' as const },
  ];

  return (
    <WorkAreaScreenFrame title="PAYMENT VOUCHER" appLabel="Marg ERP 9+ — Accounts > Payment Voucher" onClose={onClose}>
      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        {/* Header row 1: Date, Voucher No, Party */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <MargInput label="Date" value={date} onChange={setDate} mono id="pv-date" width={100} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Voucher No" value={voucherNo} onChange={setVoucherNo} mono id="pv-no" width={140} onKeyDown={focus.handleKeyDown} />
          <div style={{ position: 'relative' }}>
            <MargInput label="Party" value={partyName || partySearch} onChange={(v) => { setPartySearch(v); setPartyName(''); setPartyId(null); }} id="pv-party" width={200} onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (partyResults.length > 0) selectParty(partyResults[partyHighlight]);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setPartyHighlight((p) => Math.min(p + 1, partyResults.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setPartyHighlight((p) => Math.max(p - 1, 0));
              } else if (e.key === 'Escape') {
                setShowPartySearch(false);
              } else {
                focus.handleKeyDown(e);
              }
            }} />
            {showPartySearch && partyResults.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, border: '1px solid var(--marg-border)', background: '#fff', maxHeight: 150, overflow: 'auto', zIndex: 10 }}>
                {partyResults.map((p, i) => (
                  <div key={p.id} style={{ padding: '2px 8px', cursor: 'pointer', background: partyHighlight === i ? '#e8f4f8' : '#fff' }} onClick={() => selectParty(p)} onMouseEnter={() => setPartyHighlight(i)}>
                    <strong>{p.name}</strong>
                    <span style={{ color: '#666', marginLeft: 8, fontSize: 'var(--marg-font-size-xs)' }}>{p.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <MargInput label="Amount" value={amount} onChange={setAmount} mono id="pv-amount" width={120} align="right" onKeyDown={focus.handleKeyDown} />
        </div>

        {/* Header row 2: Payment mode, cheque/bank refs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <label style={{ fontSize: 'var(--marg-font-size-sm)', color: 'var(--marg-blue-label)', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Mode</label>
            <select
              id="pv-mode"
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
              onKeyDown={(e) => focus.handleKeyDown(e as any)}
              style={{ width: 120, fontFamily: 'var(--marg-font-ui)' }}
            >
              {PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          {showChequeFields && (
            <>
              <MargInput label="Cheque/Ref No" value={chequeNo} onChange={setChequeNo} id="pv-ref" width={140} onKeyDown={focus.handleKeyDown} />
              <MargInput label="Bank" value={bankName} onChange={setBankName} id="pv-bank" width={160} onKeyDown={focus.handleKeyDown} />
            </>
          )}
          <MargInput label="Against Invoice" value={againstInvoice} onChange={setAgainstInvoice} mono id="pv-inv" width={120} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Narration" value={narration} onChange={setNarration} id="pv-narr" width={250} onKeyDown={focus.handleKeyDown} />
        </div>

        {/* Entry grid */}
        <MargTable
          columns={gridColumns}
          rows={entries.map((row, i) => ({
            id: `entry-${i}`,
            cells: {
              sno: i + 1,
              ledger: row.ledgerName || '(select ledger)',
              debit: row.debitAmt || '',
              credit: row.creditAmt || '',
            },
            isFocused: i === editingEntry,
          }))}
          emptyRowCount={Math.max(0, 6 - entries.length)}
          headerBackground="green"
        />

        {/* Inline ledger entry editor */}
        {editingEntry !== null && entries[editingEntry] && (
          <div style={{ display: 'flex', gap: 8, padding: 8, background: '#f8f6f0', border: '1px solid var(--marg-border)', marginTop: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ fontWeight: 'bold', fontSize: 'var(--marg-font-size-sm)', padding: '4px 8px', background: 'var(--marg-green-dark)', color: '#fff' }}>
              #{editingEntry + 1}
            </div>
            {([['ledgerName', 'Ledger'] as const, ['debitAmt', 'Debit'] as const, ['creditAmt', 'Credit'] as const]).map(([field, label], fi, fields) => (
              <div key={field} style={{ position: 'relative' }}>
                <label style={{ fontSize: 'var(--marg-font-size-xs)', display: 'block', fontWeight: editingField === field ? 'bold' : 'normal' }}>{label}</label>
                {field === 'ledgerName' ? (
                  <div style={{ position: 'relative' }}>
                    <input
                      ref={searchRef}
                      type="text"
                      value={entries[editingEntry].ledgerName}
                      onChange={(e) => { updateEntry(editingEntry, 'ledgerName', e.target.value); setLedgerSearchTerm(e.target.value); }}
                      className="marg-input"
                      style={{ width: 250, padding: '2px 4px', background: editingField === field ? '#fffde7' : '#fff', borderColor: editingField === field ? 'var(--marg-blue-label)' : undefined }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') { e.preventDefault(); if (ledgerResults.length > 0) selectLedger(editingEntry, ledgerResults[ledgerHighlight]); }
                        else if (e.key === 'ArrowRight') { e.preventDefault(); setEditingField('debitAmt'); }
                        else if (e.key === 'ArrowDown') { e.preventDefault(); setLedgerHighlight((p) => Math.min(p + 1, ledgerResults.length - 1)); }
                        else if (e.key === 'ArrowUp') { e.preventDefault(); setLedgerHighlight((p) => Math.max(p - 1, 0)); }
                        else if (e.key === 'Escape') { setShowLedgerSearch(false); }
                      }}
                    />
                    {showLedgerSearch && ledgerResults.length > 0 && (
                      <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, border: '1px solid var(--marg-border)', background: '#fff', maxHeight: 150, overflow: 'auto', zIndex: 10 }}>
                        {ledgerResults.map((r, i) => (
                          <div key={r.id} style={{ padding: '2px 8px', cursor: 'pointer', background: ledgerHighlight === i ? '#e8f4f8' : '#fff' }} onClick={() => selectLedger(editingEntry, r)} onMouseEnter={() => setLedgerHighlight(i)}>
                            <strong>{r.name}</strong>
                            <span style={{ color: '#666', marginLeft: 8, fontSize: 'var(--marg-font-size-xs)' }}>{r.groupName}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <input
                    ref={(el) => { if (editingField === field) el?.focus(); }}
                    type="text"
                    value={entries[editingEntry][field]}
                    onChange={(e) => updateEntry(editingEntry, field, e.target.value)}
                    className="marg-input"
                    style={{ width: 80, padding: '2px 4px', background: editingField === field ? '#fffde7' : '#fff', borderColor: editingField === field ? 'var(--marg-blue-label)' : undefined }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (fi < fields.length - 1) setEditingField(fields[fi + 1][0]);
                        else { setEditingEntry(null); }
                      } else if (e.key === 'ArrowRight') { e.preventDefault(); if (fi < fields.length - 1) setEditingField(fields[fi + 1][0]); }
                      else if (e.key === 'ArrowLeft') { e.preventDefault(); if (fi > 0) setEditingField(fields[fi - 1][0]); }
                    }}
                  />
                )}
              </div>
            ))}
            <div style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => { setEditingEntry(null); addRow(); }} style={{ padding: '2px 12px', background: '#3498db', color: '#fff', border: 'none', cursor: 'pointer' }}>+ Add</button>
              <button onClick={() => removeRow(editingEntry)} style={{ padding: '2px 12px', background: '#e74c3c', color: '#fff', border: 'none', cursor: 'pointer' }}>✕</button>
            </div>
          </div>
        )}

        {/* Footer totals */}
        <div style={{ marginTop: 8, padding: 8, background: '#f8f6f0', border: '1px solid var(--marg-border)', display: 'flex', gap: 24, justifyContent: 'flex-end', fontSize: 'var(--marg-font-size-sm)' }}>
          <span>Entries: <strong>{entries.length}</strong></span>
          <span>Debit: <strong>₹{totals.debit.toFixed(2)}</strong></span>
          <span>Credit: <strong>₹{totals.credit.toFixed(2)}</strong></span>
        </div>
      </div>

      {/* Status bar */}
      <div style={{
        padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)',
        borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)',
      }}>
        <span><strong>Ctrl+W</strong>-Save</span>
        <span><strong>Esc</strong>-Cancel</span>
        {submitting && <span style={{ color: 'var(--marg-blue-label)' }}>Saving...</span>}
        {statusMsg && <span style={{ color: statusMsg.startsWith('ERROR') ? '#e74c3c' : 'var(--marg-green-dark)', fontWeight: 'bold' }}>{statusMsg}</span>}
      </div>
    </WorkAreaScreenFrame>
  );
};
