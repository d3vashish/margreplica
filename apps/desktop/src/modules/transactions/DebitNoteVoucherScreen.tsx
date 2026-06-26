import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api, type ApiParty } from '../../lib/api';

interface DebitNoteVoucherScreenProps {
  onClose: () => void;
}

const headerFields = ['dn-date', 'dn-no', 'dn-party', 'dn-amount', 'dn-narr'];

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

export const DebitNoteVoucherScreen: React.FC<DebitNoteVoucherScreenProps> = ({ onClose }) => {
  const [date, setDate] = useState(formatDate(new Date()));
  const [voucherNo, setVoucherNo] = useState('');
  const [partyName, setPartyName] = useState('');
  const [partyId, setPartyId] = useState<number | null>(null);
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
    setVoucherNo(`DN-${Date.now()}`);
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

  useEffect(() => {
    if (showPartySearch) {
      setTimeout(() => searchRef.current?.focus(), 50);
    }
  }, [showPartySearch]);

  const selectParty = useCallback((party: ApiParty) => {
    setPartyName(party.name);
    setPartyId(party.id);
    setPartySearchTerm('');
    setShowPartySearch(false);
  }, []);

  const handleSave = useCallback(async () => {
    if (!partyId) {
      setStatusMsg('ERROR: Select a party');
      return;
    }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      setStatusMsg('ERROR: Enter a valid amount');
      return;
    }
    setSubmitting(true);
    setStatusMsg('Saving...');
    try {
      await api.vouchers.create({
        voucherType: 'debit_note',
        voucherNo,
        voucherDate: toISODate(date),
        partyId,
        partyName,
        amount,
        narration: narration || undefined,
      });
      setStatusMsg('Debit note voucher saved successfully');
      setTimeout(() => onClose(), 800);
    } catch (err) {
      setStatusMsg(`ERROR: ${err instanceof Error ? err.message : 'Save failed'}`);
    } finally {
      setSubmitting(false);
    }
  }, [partyId, partyName, amount, voucherNo, date, narration, onClose]);

  const handleSearchParty = useCallback(() => {
    setShowPartySearch(true);
    setTimeout(() => searchRef.current?.focus(), 100);
  }, []);

  useFormScreen({
    scope: 'debit-note-voucher',
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      { id: 'dn-voucher.save', label: 'Save', shortcut: 'ctrl+w', scope: 'debit-note-voucher', action: handleSave },
      { id: 'dn-voucher.cancel', label: 'Cancel', shortcut: 'Escape', scope: 'debit-note-voucher', action: onClose },
      { id: 'dn-voucher.search-party', label: 'Search Party', shortcut: 'F4', scope: 'debit-note-voucher', action: handleSearchParty },
    ], [handleSave, onClose, handleSearchParty]),
  });

  return (
    <WorkAreaScreenFrame title="DEBIT NOTE VOUCHER" appLabel="Marg ERP 9+ — Transactions > Vouchers > Debit Note" onClose={onClose}>
      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <MargInput label="Date" value={date} onChange={setDate} mono id="dn-date" width={100} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Voucher No" value={voucherNo} onChange={setVoucherNo} mono id="dn-no" width={140} onKeyDown={focus.handleKeyDown} />
          <div style={{ position: 'relative' }}>
            <MargInput label="Party Name" value={partyName} onChange={(v) => { setPartyName(v); setPartySearchTerm(v); }} id="dn-party" width={280} onKeyDown={(e) => {
              if (showPartySearch && partyResults.length > 0) {
                if (e.key === 'Enter') { e.preventDefault(); selectParty(partyResults[searchHighlight]); return; }
                if (e.key === 'ArrowDown') { e.preventDefault(); setSearchHighlight((p) => Math.min(p + 1, partyResults.length - 1)); return; }
                if (e.key === 'ArrowUp') { e.preventDefault(); setSearchHighlight((p) => Math.max(p - 1, 0)); return; }
                if (e.key === 'Escape') { setShowPartySearch(false); return; }
              }
              focus.handleKeyDown(e);
            }} />
            {showPartySearch && partyResults.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, border: '1px solid var(--marg-border)', background: '#fff', maxHeight: 150, overflow: 'auto', zIndex: 10 }}>
                {partyResults.map((p, i) => (
                  <div key={p.id} style={{ padding: '2px 8px', cursor: 'pointer', background: searchHighlight === i ? '#e8f4f8' : '#fff' }} onClick={() => selectParty(p)} onMouseEnter={() => setSearchHighlight(i)}>
                    <strong>{p.name}</strong>
                    <span style={{ color: '#666', marginLeft: 8, fontSize: 'var(--marg-font-size-xs)' }}>{p.ledgerGroup}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <MargInput label="Amount" value={amount} onChange={setAmount} mono id="dn-amount" width={120} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Narration" value={narration} onChange={setNarration} id="dn-narr" width={350} onKeyDown={focus.handleKeyDown} />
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
