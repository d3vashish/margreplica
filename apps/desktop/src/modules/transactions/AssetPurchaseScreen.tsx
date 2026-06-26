import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api, type ApiParty } from '../../lib/api';

interface AssetPurchaseScreenProps {
  onClose: () => void;
}

const ASSET_TYPES = ['Furniture', 'Equipment', 'Vehicle', 'Computer', 'Other'];
const PAYMENT_MODES = ['Cash', 'Bank', 'Cheque'];
const headerFields = ['ap-date', 'ap-name', 'ap-type', 'ap-party', 'ap-amount', 'ap-mode', 'ap-narr'];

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

const SectionHeader: React.FC<{ label: string }> = ({ label }) => (
  <div style={{
    background: 'var(--marg-green-dark, #2a6e3f)', color: '#fff',
    padding: '2px 8px', fontWeight: 'bold', fontSize: 'var(--marg-font-size-sm)',
    marginBottom: 4,
  }}>
    {label}
  </div>
);

export const AssetPurchaseScreen: React.FC<AssetPurchaseScreenProps> = ({ onClose }) => {
  const [date, setDate] = useState(formatDate(new Date()));
  const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState('Equipment');
  const [partyId, setPartyId] = useState<number | null>(null);
  const [partyName, setPartyName] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [narration, setNarration] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [partySearch, setPartySearch] = useState('');
  const [partyResults, setPartyResults] = useState<ApiParty[]>([]);
  const [showPartySearch, setShowPartySearch] = useState(false);
  const [partyHighlight, setPartyHighlight] = useState(0);

  const focus = useFieldFocus(headerFields);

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

  const selectParty = useCallback((p: ApiParty) => {
    setPartyId(p.id);
    setPartyName(p.name);
    setShowPartySearch(false);
    setPartySearch('');
  }, []);

  const handleSave = useCallback(async () => {
    if (!assetName.trim()) {
      setStatusMsg('ERROR: Enter asset name');
      return;
    }
    if (!partyId) {
      setStatusMsg('ERROR: Select a party');
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      setStatusMsg('ERROR: Enter valid amount');
      return;
    }
    setSubmitting(true);
    setStatusMsg('Saving...');
    try {
      const assetNarration = `Asset: ${assetName.trim()} (${assetType})`;
      const fullNarration = [assetNarration, narration.trim()].filter(Boolean).join(' | ');
      await api.vouchers.create({
        voucherType: 'payment',
        voucherNo: `AST-${Date.now()}`,
        voucherDate: toISODate(date),
        narration: fullNarration,
        totalDebit: parseFloat(amount).toFixed(2),
        totalCredit: parseFloat(amount).toFixed(2),
        entries: [
          { ledgerId: partyId, debitAmount: amount, creditAmount: '0' },
        ],
      });
      setStatusMsg('Asset purchase saved successfully');
      setTimeout(() => onClose(), 800);
    } catch (err) {
      setStatusMsg(`ERROR: ${err instanceof Error ? err.message : 'Save failed'}`);
    } finally {
      setSubmitting(false);
    }
  }, [assetName, assetType, partyId, amount, date, narration, onClose]);

  useFormScreen({
    scope: 'asset-purchase',
    mode: 'INSERT',
    commands: useMemo(() => [
      {
        id: 'ap.save',
        label: 'Save Asset Purchase',
        shortcut: 'ctrl+w',
        scope: 'asset-purchase',
        action: handleSave,
      },
      {
        id: 'ap.cancel',
        label: 'Cancel',
        shortcut: 'Escape',
        scope: 'asset-purchase',
        action: onClose,
      },
    ], [handleSave, onClose]),
  });

  return (
    <WorkAreaScreenFrame title="ASSET PURCHASE ENTRY" appLabel="Marg ERP 9+ — Transactions > Asset Purchase" onClose={onClose}>
      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        <SectionHeader label="Asset Details" />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <MargInput label="Date" value={date} onChange={setDate} mono id="ap-date" width={100} onKeyDown={focus.handleKeyDown} />
          <MargInput label="Asset Name" value={assetName} onChange={setAssetName} id="ap-name" width={220} onKeyDown={focus.handleKeyDown} />
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <label style={{ fontSize: 'var(--marg-font-size-sm)', color: 'var(--marg-blue-label)', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Type</label>
            <select
              id="ap-type"
              value={assetType}
              onChange={(e) => setAssetType(e.target.value)}
              onKeyDown={(e) => focus.handleKeyDown(e as any)}
              style={{ width: 130, fontFamily: 'var(--marg-font-ui)' }}
            >
              {ASSET_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <SectionHeader label="Vendor & Payment" />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <div style={{ position: 'relative' }}>
            <MargInput label="Party" value={partyName || partySearch} onChange={(v) => { setPartySearch(v); setPartyName(''); setPartyId(null); }} id="ap-party" width={200} onKeyDown={(e) => {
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
          <MargInput label="Amount (₹)" value={amount} onChange={setAmount} mono id="ap-amount" width={130} align="right" onKeyDown={focus.handleKeyDown} />
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <label style={{ fontSize: 'var(--marg-font-size-sm)', color: 'var(--marg-blue-label)', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Mode</label>
            <select
              id="ap-mode"
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              onKeyDown={(e) => focus.handleKeyDown(e as any)}
              style={{ width: 100, fontFamily: 'var(--marg-font-ui)' }}
            >
              {PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>

        <SectionHeader label="Remarks" />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <MargInput label="Narration" value={narration} onChange={setNarration} id="ap-narr" width={400} onKeyDown={focus.handleKeyDown} />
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
