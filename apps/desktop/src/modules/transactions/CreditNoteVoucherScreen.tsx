import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api, type ApiParty } from '../../lib/api';

interface CreditNoteVoucherScreenProps {
  onClose: () => void;
}

const headerFields = ['cn-date', 'cn-no', 'cn-party', 'cn-amt', 'cn-narr'];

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

export const CreditNoteVoucherScreen: React.FC<CreditNoteVoucherScreenProps> = ({ onClose }) => {
  const [date, setDate] = useState(formatDate(new Date()));
  const [voucherNo, setVoucherNo] = useState('');
  const [partyId, setPartyId] = useState<number | null>(null);
  const [partyName, setPartyName] = useState('');
  const [amount, setAmount] = useState('');
  const [narration, setNarration] = useState('');

  const [partySearchTerm, setPartySearchTerm] = useState('');
  const [partyResults, setPartyResults] = useState<ApiParty[]>([]);
  const [showPartySearch, setShowPartySearch] = useState(false);
  const [searchHighlight, setSearchHighlight] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);
  const focus = useFieldFocus(headerFields);

  useEffect(() => {
    setVoucherNo(`CRN-${Date.now()}`);
  }, []);

  useEffect(() => {
    if (partySearchTerm.length >= 1) {
      api.parties.search(partySearchTerm).then((results) => {
        setPartyResults(results);
        setShowPartySearch(true);
        setSearchHighlight(0);
      });
    } else {
      setPartyResults([]);
      setShowPartySearch(false);
    }
  }, [partySearchTerm]);

  const selectParty = useCallback((party: ApiParty) => {
    setPartyId(party.id);
    setPartyName(party.name);
    setPartySearchTerm('');
    setShowPartySearch(false);
  }, []);

  const handleSave = useCallback(async () => {
    if (!partyId) {
      setStatusMsg('ERROR: Select a party');
      return;
    }
    const amt = parseFloat(amount || '0');
    if (amt <= 0) {
      setStatusMsg('ERROR: Enter a valid amount');
      return;
    }
    setSubmitting(true);
    setStatusMsg('Saving...');
    try {
      await api.vouchers.create({
        voucherType: 'credit_note',
        voucherNo,
        voucherDate: toISODate(date),
        partyId,
        total: amount,
        narration: narration || undefined,
      });
      setStatusMsg('Credit note saved successfully');
      setTimeout(() => onClose(), 800);
    } catch (err) {
      setStatusMsg(`ERROR: ${err instanceof Error ? err.message : 'Save failed'}`);
    } finally {
      setSubmitting(false);
    }
  }, [partyId, voucherNo, date, amount, narration, onClose]);

  const handleSearchParty = useCallback(() => {
    setShowPartySearch(true);
    setTimeout(() => searchRef.current?.focus(), 100);
  }, []);

  useFormScreen({
    scope: 'credit-note-voucher',
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      { id: 'credit-note-voucher.save', label: 'Save Credit Note', shortcut: 'ctrl+w', scope: 'credit-note-voucher', action: handleSave },
      { id: 'credit-note-voucher.cancel', label: 'Cancel', shortcut: 'Escape', scope: 'credit-note-voucher', action: onClose },
      { id: 'credit-note-voucher.search-party', label: 'Search Party', shortcut: 'F4', scope: 'credit-note-voucher', action: handleSearchParty },
    ], [handleSave, onClose, handleSearchParty]),
  });

  return (
    <WorkAreaScreenFrame title="CREDIT NOTE VOUCHER" appLabel="Marg ERP 9+ — Transactions > Vouchers > Credit Note" onClose={onClose}>
      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <MargInput label="Date" value={date} onChange={setDate} mono id="cn-date" width={100} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Voucher No" value={voucherNo} onChange={setVoucherNo} mono id="cn-no" width={140} onKeyDown={focus.handleKeyDown} />
          <div style={{ position: 'relative' }}>
            <MargInput label="Party Name" value={partyName} onChange={(v) => { setPartyName(v); setPartySearchTerm(v); }} mono id="cn-party" width={280} onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); if (partyResults.length > 0) selectParty(partyResults[searchHighlight]); }
              else if (e.key === 'ArrowDown') { e.preventDefault(); setSearchHighlight((prev) => Math.min(prev + 1, partyResults.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setSearchHighlight((prev) => Math.max(prev - 1, 0)); }
              else { focus.handleKeyDown(e); }
            }} />
            {showPartySearch && partyResults.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, border: '1px solid var(--marg-border)', background: '#fff', maxHeight: 150, overflow: 'auto', zIndex: 10 }}>
                {partyResults.map((p, i) => (
                  <div key={p.id} style={{ padding: '2px 8px', cursor: 'pointer', background: searchHighlight === i ? '#e8f4f8' : '#fff' }} onClick={() => selectParty(p)} onMouseEnter={() => setSearchHighlight(i)}>
                    <strong>{p.name}</strong>
                    {p.code && <span style={{ color: '#666', marginLeft: 8, fontSize: 'var(--marg-font-size-xs)' }}>[{p.code}]</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
          <MargInput label="Amount" value={amount} onChange={setAmount} mono id="cn-amt" width={120} align="right" onKeyDown={focus.handleKeyDown} />
          <MargInput label="Narration" value={narration} onChange={setNarration} id="cn-narr" width={350} onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSave();
            } else {
              focus.handleKeyDown(e);
            }
          }} />
        </div>
      </div>

      <div style={{
        padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)',
        borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)',
      }}>
        <span><strong>Ctrl+W</strong>-Save</span>
        <span><strong>F4</strong>-Search Party</span>
        <span><strong>Esc</strong>-Cancel</span>
        {submitting && <span style={{ color: 'var(--marg-blue-label)' }}>Saving...</span>}
        {statusMsg && <span style={{ color: statusMsg.startsWith('ERROR') ? '#e74c3c' : 'var(--marg-green-dark)', fontWeight: 'bold' }}>{statusMsg}</span>}
      </div>
    </WorkAreaScreenFrame>
  );
};
