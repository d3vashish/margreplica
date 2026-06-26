import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface BreakageEntryScreenProps {
  onClose: () => void;
}

function todayString(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

const headerFields = ['brk-item', 'brk-batch', 'brk-qty', 'brk-amount', 'brk-date', 'brk-remarks'];

const BreakageEntryScreen: React.FC<BreakageEntryScreenProps> = ({ onClose }) => {
  const [itemKeyword, setItemKeyword] = useState('');
  const [itemId, setItemId] = useState<number | null>(null);
  const [itemName, setItemName] = useState('');
  const [purchaseRate, setPurchaseRate] = useState('');
  const [batchNo, setBatchNo] = useState('');
  const [quantity, setQuantity] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayString);
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const focus = useFieldFocus(headerFields);

  useEffect(() => {
    const q = parseFloat(quantity);
    const pr = parseFloat(purchaseRate);
    if (!isNaN(q) && !isNaN(pr) && q > 0 && pr > 0) {
      setAmount((q * pr).toFixed(2));
    }
  }, [quantity, purchaseRate]);

  const handleSave = useCallback(async () => {
    if (!itemId) { alert('Select an item'); return; }
    if (!quantity || parseFloat(quantity) === 0) { alert('Enter quantity'); return; }
    if (!amount || parseFloat(amount) === 0) { alert('Enter amount'); return; }
    setSubmitting(true);
    try {
      await api.breakage.create({
        itemId,
        batchNo: batchNo || undefined,
        quantity,
        amount: amount || undefined,
        date: date || undefined,
        remarks: remarks || undefined,
      });
      onClose();
    } catch (err) {
      alert(`Save failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  }, [itemId, batchNo, quantity, amount, date, remarks, onClose]);

  useFormScreen({
    scope: 'breakage-entry',
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      { id: 'breakage-entry.save', label: 'Save Breakage', shortcut: 'ctrl+w', scope: 'breakage-entry', action: handleSave },
      { id: 'breakage-entry.cancel', label: 'Cancel', shortcut: 'Escape', scope: 'breakage-entry', action: onClose },
    ], [handleSave, onClose]),
  });

  const handleItemSelect = useCallback(async () => {
    if (itemKeyword.length < 1) return;
    const items = await api.items.search(itemKeyword);
    if (items.length === 1) {
      setItemId(items[0].id);
      setItemName(items[0].name);
      setPurchaseRate(items[0].purchaseRate || '');
    } else if (items.length > 1) {
      const names = items.map((i) => i.name).join('\n');
      const selected = window.prompt?.(`Multiple matches:\n${names}\n\nEnter exact name:`) || itemKeyword;
      const match = items.find((i) => i.name.toLowerCase() === selected.toLowerCase());
      if (match) {
        setItemId(match.id);
        setItemName(match.name);
        setPurchaseRate(match.purchaseRate || '');
      }
    }
  }, [itemKeyword]);

  const sectionStyle = {
    padding: '8px 12px',
    border: '1px solid var(--marg-border)',
    background: '#f8f6f0',
    marginBottom: 8,
  };

  const sectionHeaderStyle = {
    background: 'var(--marg-green-dark)',
    color: 'var(--marg-active-text)',
    padding: '2px 8px',
    fontSize: 'var(--marg-font-size-sm)',
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: -8,
    marginLeft: -12,
    marginRight: -12,
  };

  return (
    <WorkAreaScreenFrame title="BREAKAGE / EXPIRY ENTRY" appLabel="Marg ERP 9+ — Stocks > Breakage / Expiry" onClose={onClose}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Item Selection</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Search Item" value={itemKeyword} onChange={setItemKeyword} id="brk-item" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleItemSelect(); } else { focus.handleKeyDown(e) } }} />
              <MargInput label="Item Name" value={itemName} onChange={setItemName} width="100%" readOnly />
            </div>
          </div>

          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Batch & Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Batch Number" value={batchNo} onChange={setBatchNo} mono id="brk-batch" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Qty (Wasted)" value={quantity} onChange={setQuantity} mono id="brk-qty" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Amount (INR)" value={amount} onChange={setAmount} mono id="brk-amount" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Date" value={date} onChange={setDate} mono id="brk-date" onKeyDown={focus.handleKeyDown} />
            </div>
            <div style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)', marginTop: 4 }}>
              * Amount auto-calculated from Qty x Purchase Rate. Override manually if needed.
            </div>
          </div>

          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Remarks</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px 24px' }}>
              <MargInput label="Reason / Remarks" value={remarks} onChange={setRemarks} id="brk-remarks" onKeyDown={focus.handleKeyDown} />
            </div>
          </div>
        </div>
      </div>

      <div style={{
        padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)',
        borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)',
      }}>
        <span><strong>Ctrl+W</strong>-Save Breakage</span>
        <span><strong>Esc</strong>-Cancel</span>
        {submitting && <span style={{ color: 'var(--marg-green-dark)' }}>Saving...</span>}
      </div>
    </WorkAreaScreenFrame>
  );
};

export { BreakageEntryScreen };
