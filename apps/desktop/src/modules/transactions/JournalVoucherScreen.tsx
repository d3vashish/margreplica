import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { MargTable } from '../../components/MargTable';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api, type ApiLedger } from '../../lib/api';

interface JournalVoucherScreenProps {
  onClose: () => void;
}

interface EntryRow {
  ledgerId: number | null;
  ledgerName: string;
  debitAmt: string;
  creditAmt: string;
}

const headerFields = ['jv-date', 'jv-no', 'jv-narr'];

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

export const JournalVoucherScreen: React.FC<JournalVoucherScreenProps> = ({ onClose }) => {
  const [date, setDate] = useState(formatDate(new Date()));
  const [voucherNo, setVoucherNo] = useState('');
  const [narration, setNarration] = useState('');
  const [entries, setEntries] = useState<EntryRow[]>([
    { ledgerId: null, ledgerName: '', debitAmt: '', creditAmt: '' },
    { ledgerId: null, ledgerName: '', debitAmt: '', creditAmt: '' },
  ]);

  const [ledgerSearchTerm, setLedgerSearchTerm] = useState('');
  const [ledgerResults, setLedgerResults] = useState<ApiLedger[]>([]);
  const [showLedgerSearch, setShowLedgerSearch] = useState(false);
  const [editingEntry, setEditingEntry] = useState<number | null>(null);
  const [editingField, setEditingField] = useState<'ledgerName' | 'debitAmt' | 'creditAmt'>('ledgerName');
  const [searchHighlight, setSearchHighlight] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);
  const focus = useFieldFocus(headerFields);

  useEffect(() => {
    setVoucherNo(`JRN-${Date.now()}`);
  }, []);

  useEffect(() => {
    if (editingEntry !== null && editingField === 'ledgerName') {
      setTimeout(() => searchRef.current?.focus(), 50);
    }
  }, [editingEntry, editingField]);

  useEffect(() => {
    if (ledgerSearchTerm.length >= 1) {
      api.ledgers.search(ledgerSearchTerm).then((results) => {
        setLedgerResults(results);
        setShowLedgerSearch(true);
        setSearchHighlight(0);
      });
    } else {
      setLedgerResults([]);
      setShowLedgerSearch(false);
    }
  }, [ledgerSearchTerm]);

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
    if (entries.length <= 2) return;
    setEntries((prev) => prev.filter((_, i) => i !== index));
  }, [entries.length]);

  const totals = entries.reduce(
    (acc, row) => ({
      debit: acc.debit + parseFloat(row.debitAmt || '0'),
      credit: acc.credit + parseFloat(row.creditAmt || '0'),
    }),
    { debit: 0, credit: 0 }
  );
  const difference = Math.abs(totals.debit - totals.credit);
  const isBalanced = difference < 0.01;

  const handleSave = useCallback(async () => {
    if (entries.some((e) => !e.ledgerId)) {
      setStatusMsg('ERROR: All entries must have a ledger selected');
      return;
    }
    if (!isBalanced) {
      setStatusMsg('ERROR: Debit and Credit totals must be equal');
      return;
    }
    if (totals.debit === 0) {
      setStatusMsg('ERROR: Enter at least one debit and one credit amount');
      return;
    }
    setSubmitting(true);
    setStatusMsg('Saving...');
    try {
      await api.vouchers.create({
        voucherType: 'JOURNAL',
        voucherNo,
        voucherDate: toISODate(date),
        narration: narration || undefined,
        totalDebit: totals.debit.toFixed(2),
        totalCredit: totals.credit.toFixed(2),
        entries: entries
          .filter((e) => e.ledgerId)
          .map((row) => ({
            ledgerId: row.ledgerId!,
            debitAmount: row.debitAmt || '0',
            creditAmount: row.creditAmt || '0',
          })),
      });
      setStatusMsg('Journal voucher saved successfully');
      setTimeout(() => onClose(), 800);
    } catch (err) {
      setStatusMsg(`ERROR: ${err instanceof Error ? err.message : 'Save failed'}`);
    } finally {
      setSubmitting(false);
    }
  }, [entries, voucherNo, date, narration, totals, isBalanced, onClose]);

  const handleSearchLedger = useCallback(() => {
    setEditingEntry(0);
    setEditingField('ledgerName');
    setShowLedgerSearch(true);
    setTimeout(() => searchRef.current?.focus(), 100);
  }, []);

  useFormScreen({
    scope: 'journal-voucher',
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      { id: 'journal-voucher.save', label: 'Save Journal', shortcut: 'ctrl+w', scope: 'journal-voucher', action: handleSave },
      { id: 'journal-voucher.cancel', label: 'Cancel', shortcut: 'Escape', scope: 'journal-voucher', action: onClose },
      { id: 'journal-voucher.search-ledger', label: 'Search Ledger', shortcut: 'F4', scope: 'journal-voucher', action: handleSearchLedger },
    ], [handleSave, onClose, handleSearchLedger]),
  });

  const gridColumns = [
    { key: 'sno', label: '#', width: 30, align: 'center' as const },
    { key: 'ledger', label: 'Ledger', width: 280 },
    { key: 'debit', label: 'Debit', width: 120, align: 'right' as const },
    { key: 'credit', label: 'Credit', width: 120, align: 'right' as const },
  ];

  return (
    <WorkAreaScreenFrame title="JOURNAL VOUCHER" appLabel="Marg ERP 9+ — Accounts > Journal Voucher" onClose={onClose}>
      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        {/* Header */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <MargInput label="Date" value={date} onChange={setDate} mono id="jv-date" width={100} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Voucher No" value={voucherNo} onChange={setVoucherNo} mono id="jv-no" width={140} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Narration" value={narration} onChange={setNarration} id="jv-narr" width={350} onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              setEditingEntry(0);
              setEditingField('ledgerName');
            } else {
              focus.handleKeyDown(e);
            }
          }} />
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
          emptyRowCount={Math.max(0, 8 - entries.length)}
          headerBackground="green"
        />

        {/* Inline entry editor */}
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
                      style={{ width: 280, padding: '2px 4px', background: editingField === field ? '#fffde7' : '#fff', borderColor: editingField === field ? 'var(--marg-blue-label)' : undefined }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') { e.preventDefault(); if (ledgerResults.length > 0) selectLedger(editingEntry, ledgerResults[searchHighlight]); }
                        else if (e.key === 'ArrowRight') { e.preventDefault(); setEditingField('debitAmt'); }
                        else if (e.key === 'ArrowDown') { e.preventDefault(); setSearchHighlight((prev) => Math.min(prev + 1, ledgerResults.length - 1)); }
                        else if (e.key === 'ArrowUp') { e.preventDefault(); setSearchHighlight((prev) => Math.max(prev - 1, 0)); }
                        else if (e.key === 'Escape') { setShowLedgerSearch(false); }
                      }}
                    />
                    {showLedgerSearch && ledgerResults.length > 0 && (
                      <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, border: '1px solid var(--marg-border)', background: '#fff', maxHeight: 150, overflow: 'auto', zIndex: 10 }}>
                        {ledgerResults.map((r, i) => (
                          <div key={r.id} style={{ padding: '2px 8px', cursor: 'pointer', background: searchHighlight === i ? '#e8f4f8' : '#fff' }} onClick={() => selectLedger(editingEntry, r)} onMouseEnter={() => setSearchHighlight(i)}>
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
                    style={{ width: 100, padding: '2px 4px', background: editingField === field ? '#fffde7' : '#fff', borderColor: editingField === field ? 'var(--marg-blue-label)' : undefined }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (fi < fields.length - 1) setEditingField(fields[fi + 1][0]);
                        else {
                          if (editingEntry < entries.length - 1) {
                            setEditingEntry(editingEntry + 1);
                            setEditingField('ledgerName');
                          } else {
                            addRow();
                            setEditingEntry(entries.length);
                            setEditingField('ledgerName');
                          }
                        }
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
          <span style={{ color: isBalanced ? 'var(--marg-green-dark)' : '#e74c3c', fontWeight: 'bold' }}>
            {isBalanced ? '✓ Balanced' : `Difference: ₹${difference.toFixed(2)}`}
          </span>
        </div>
      </div>

      <div style={{
        padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)',
        borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)',
      }}>
        <span><strong>Ctrl+W</strong>-Save</span>
        <span><strong>F4</strong>-Search Ledger</span>
        <span><strong>Esc</strong>-Cancel</span>
        {submitting && <span style={{ color: 'var(--marg-blue-label)' }}>Saving...</span>}
        {statusMsg && <span style={{ color: statusMsg.startsWith('ERROR') ? '#e74c3c' : 'var(--marg-green-dark)', fontWeight: 'bold' }}>{statusMsg}</span>}
      </div>
    </WorkAreaScreenFrame>
  );
};
