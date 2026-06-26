import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api, type ApiLedger } from '../../lib/api';

interface ContraVoucherScreenProps {
  onClose: () => void;
}

const headerFields = ['cv-date', 'cv-no', 'cv-from', 'cv-to', 'cv-amount', 'cv-ref', 'cv-narr'];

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

export const ContraVoucherScreen: React.FC<ContraVoucherScreenProps> = ({ onClose }) => {
  const [date, setDate] = useState(formatDate(new Date()));
  const [voucherNo, setVoucherNo] = useState('');
  const [fromAccountId, setFromAccountId] = useState<number | null>(null);
  const [fromAccountName, setFromAccountName] = useState('');
  const [toAccountId, setToAccountId] = useState<number | null>(null);
  const [toAccountName, setToAccountName] = useState('');
  const [amount, setAmount] = useState('');
  const [chequeRef, setChequeRef] = useState('');
  const [narration, setNarration] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [fromSearch, setFromSearch] = useState('');
  const [fromResults, setFromResults] = useState<ApiLedger[]>([]);
  const [showFromSearch, setShowFromSearch] = useState(false);
  const [fromHighlight, setFromHighlight] = useState(0);

  const [toSearch, setToSearch] = useState('');
  const [toResults, setToResults] = useState<ApiLedger[]>([]);
  const [showToSearch, setShowToSearch] = useState(false);
  const [toHighlight, setToHighlight] = useState(0);

  const [focusField, setFocusField] = useState<string>('cv-date');

  const focus = useFieldFocus(headerFields);

  useEffect(() => {
    setVoucherNo(`CON-${Date.now()}`);
  }, []);

  useEffect(() => {
    if (fromSearch.length >= 1) {
      api.ledgers.search(fromSearch).then((r) => { setFromResults(r); setShowFromSearch(true); setFromHighlight(0); });
    } else { setFromResults([]); setShowFromSearch(false); }
  }, [fromSearch]);

  useEffect(() => {
    if (toSearch.length >= 1) {
      api.ledgers.search(toSearch).then((r) => { setToResults(r); setShowToSearch(true); setToHighlight(0); });
    } else { setToResults([]); setShowToSearch(false); }
  }, [toSearch]);

  const selectFromAccount = useCallback((ledger: ApiLedger) => {
    setFromAccountId(ledger.id);
    setFromAccountName(ledger.name);
    setShowFromSearch(false);
    setFromSearch('');
  }, []);

  const selectToAccount = useCallback((ledger: ApiLedger) => {
    setToAccountId(ledger.id);
    setToAccountName(ledger.name);
    setShowToSearch(false);
    setToSearch('');
  }, []);

  const handleSave = useCallback(async () => {
    if (!fromAccountId) { setStatusMsg('ERROR: Select source account'); return; }
    if (!toAccountId) { setStatusMsg('ERROR: Select destination account'); return; }
    if (fromAccountId === toAccountId) { setStatusMsg('ERROR: Source and destination must be different'); return; }
    if (!amount || parseFloat(amount) <= 0) { setStatusMsg('ERROR: Enter amount'); return; }
    setSubmitting(true);
    setStatusMsg('Saving...');
    try {
      await api.vouchers.create({
        voucherType: 'CONTRA',
        voucherNo,
        voucherDate: toISODate(date),
        narration: narration || undefined,
        totalDebit: parseFloat(amount).toFixed(2),
        totalCredit: parseFloat(amount).toFixed(2),
        entries: [
          { ledgerId: toAccountId, debitAmount: amount, creditAmount: '0', chequeNo: chequeRef || undefined },
          { ledgerId: fromAccountId, debitAmount: '0', creditAmount: amount, chequeNo: chequeRef || undefined },
        ],
      });
      setStatusMsg('Contra voucher saved successfully');
      setTimeout(() => onClose(), 800);
    } catch (err) {
      setStatusMsg(`ERROR: ${err instanceof Error ? err.message : 'Save failed'}`);
    } finally {
      setSubmitting(false);
    }
  }, [fromAccountId, toAccountId, amount, voucherNo, date, narration, chequeRef, onClose]);

  useFormScreen({
    scope: 'contra-voucher',
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      { id: 'contra-voucher.save', label: 'Save Contra', shortcut: 'ctrl+w', scope: 'contra-voucher', action: handleSave },
      { id: 'contra-voucher.cancel', label: 'Cancel', shortcut: 'Escape', scope: 'contra-voucher', action: onClose },
    ], [handleSave, onClose]),
  });

  const renderLedgerSearch = (
    label: string,
    value: string,
    searchTerm: string,
    results: ApiLedger[],
    show: boolean,
    highlight: number,
    onSearchChange: (v: string) => void,
    onSelect: (l: ApiLedger) => void,
    onHighlightChange: (n: number) => void,
    onShowChange: (v: boolean) => void,
    id: string,
  ) => (
    <div style={{ position: 'relative' }}>
      <MargInput label={label} value={value || searchTerm} onChange={(v) => { onSearchChange(v); onShowChange(v.length >= 1); }} id={id} width={200} onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); if (results.length > 0) onSelect(results[highlight]); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); onHighlightChange(Math.min(highlight + 1, results.length - 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); onHighlightChange(Math.max(highlight - 1, 0)); }
        else if (e.key === 'Escape') { onShowChange(false); }
        else { focus.handleKeyDown(e); }
      }} />
      {show && results.length > 0 && (
        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, border: '1px solid var(--marg-border)', background: '#fff', maxHeight: 150, overflow: 'auto', zIndex: 10 }}>
          {results.map((r, i) => (
            <div key={r.id} style={{ padding: '2px 8px', cursor: 'pointer', background: highlight === i ? '#e8f4f8' : '#fff' }} onClick={() => onSelect(r)} onMouseEnter={() => onHighlightChange(i)}>
              <strong>{r.name}</strong>
              <span style={{ color: '#666', marginLeft: 8, fontSize: 'var(--marg-font-size-xs)' }}>{r.groupName}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <WorkAreaScreenFrame title="CONTRA VOUCHER" appLabel="Marg ERP 9+ — Accounts > Contra Voucher" onClose={onClose}>
      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        <div style={{ background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <MargInput label="Date" value={date} onChange={setDate} mono id="cv-date" width={100} onKeyDown={focus.handleKeyDown} />
            <MargInput label="Voucher No" value={voucherNo} onChange={setVoucherNo} mono id="cv-no" width={140} onKeyDown={focus.handleKeyDown} />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {renderLedgerSearch('From Account', fromAccountName, fromSearch, fromResults, showFromSearch, fromHighlight, setFromSearch, selectFromAccount, setFromHighlight, setShowFromSearch, 'cv-from')}
            {renderLedgerSearch('To Account', toAccountName, toSearch, toResults, showToSearch, toHighlight, setToSearch, selectToAccount, setToHighlight, setShowToSearch, 'cv-to')}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <MargInput label="Amount" value={amount} onChange={setAmount} mono id="cv-amount" width={140} align="right" onKeyDown={focus.handleKeyDown} />
            <MargInput label="Cheque/Ref No" value={chequeRef} onChange={setChequeRef} id="cv-ref" width={160} onKeyDown={focus.handleKeyDown} />
            <MargInput label="Narration" value={narration} onChange={setNarration} id="cv-narr" width={300} onKeyDown={focus.handleKeyDown} />
          </div>

          {/* Summary */}
          <div style={{ display: 'flex', gap: 24, fontSize: 'var(--marg-font-size-sm)', padding: '4px 0', borderTop: '1px solid var(--marg-divider)' }}>
            <span>From: <strong>{fromAccountName || '—'}</strong></span>
            <span style={{ color: 'var(--marg-text-muted)' }}>→</span>
            <span>To: <strong>{toAccountName || '—'}</strong></span>
            <span>Amount: <strong>₹{amount || '0.00'}</strong></span>
          </div>
        </div>
      </div>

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
