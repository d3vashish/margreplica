import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface StockAdjustmentScreenProps {
  onClose: () => void;
}

const headerFields = ['adj-item', 'adj-qty', 'adj-prate', 'adj-mrp', 'adj-batch', 'adj-exp'];

const StockAdjustmentScreen: React.FC<StockAdjustmentScreenProps> = ({ onClose }) => {
  const [itemKeyword, setItemKeyword] = useState('');
  const [itemId, setItemId] = useState<number | null>(null);
  const [itemName, setItemName] = useState('');
  const [batchNo, setBatchNo] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [quantity, setQuantity] = useState('');
  const [purchaseRate, setPurchaseRate] = useState('');
  const [mrp, setMrp] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const focus = useFieldFocus(headerFields);

  const handleSave = useCallback(async () => {
    if (!itemId) { alert('Select an item'); return; }
    if (!quantity || parseFloat(quantity) === 0) { alert('Enter quantity'); return; }
    setSubmitting(true);
    try {
      await api.stock.adjust({ itemId, batchNo: batchNo || undefined, expiryDate: expiryDate || undefined, quantity, purchaseRate: purchaseRate || undefined, mrp: mrp || undefined, reason: reason || undefined });
      onClose();
    } catch (err) {
      alert(`Save failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  }, [itemId, batchNo, expiryDate, quantity, purchaseRate, mrp, reason, onClose]);

  useFormScreen({
    scope: 'stock-adjustment',
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      { id: 'stock-adjustment.save', label: 'Save Adjustment', shortcut: 'ctrl+w', scope: 'stock-adjustment', action: handleSave },
      { id: 'stock-adjustment.cancel', label: 'Cancel', shortcut: 'Escape', scope: 'stock-adjustment', action: onClose },
    ], [handleSave, onClose]),
  });

  const handleItemSelect = useCallback(async () => {
    if (itemKeyword.length < 1) return;
    const items = await api.items.search(itemKeyword);
    if (items.length === 1) {
      setItemId(items[0].id);
      setItemName(items[0].name);
      setPurchaseRate(items[0].purchaseRate || '');
      setMrp(items[0].mrp || '');
    } else if (items.length > 1) {
      const names = items.map((i) => i.name).join('\n');
      const selected = window.prompt?.(`Multiple matches:\n${names}\n\nEnter exact name:`) || itemKeyword;
      const match = items.find((i) => i.name.toLowerCase() === selected.toLowerCase());
      if (match) {
        setItemId(match.id);
        setItemName(match.name);
        setPurchaseRate(match.purchaseRate || '');
        setMrp(match.mrp || '');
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
    background: 'var(--marg-blue-label)',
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
    <WorkAreaScreenFrame title="STOCK ADD/LESS (OPENING STOCK)" appLabel="Marg ERP 9+ — Masters > Inventory Master > Opening Stock" onClose={onClose}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Item Selection</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Search Item" value={itemKeyword} onChange={setItemKeyword} id="adj-item" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleItemSelect(); } else { focus.handleKeyDown(e) } }} />
              <MargInput label="Item Name" value={itemName} onChange={setItemName} width="100%" readOnly />
            </div>
          </div>

          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Batch & Expiry</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Batch Number" value={batchNo} onChange={setBatchNo} mono id="adj-batch" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Expiry (MM/YYYY)" value={expiryDate} onChange={setExpiryDate} mono id="adj-exp" onKeyDown={focus.handleKeyDown} />
            </div>
            <div style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)', marginTop: 4 }}>
              * Format Expiry exactly as MM/YYYY (e.g. 12/2026) for pharma compliance.
            </div>
          </div>

          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Quantity & Pricing</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Add/Less Qty" value={quantity} onChange={setQuantity} mono id="adj-qty" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Purchase Rate" value={purchaseRate} onChange={setPurchaseRate} mono id="adj-prate" onKeyDown={focus.handleKeyDown} />
              <MargInput label="M.R.P." value={mrp} onChange={setMrp} mono id="adj-mrp" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Reason" value={reason} onChange={setReason} id="adj-reason" onKeyDown={focus.handleKeyDown} />
            </div>
          </div>
        </div>
      </div>

      <div style={{
        padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)',
        borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)',
      }}>
        <span><strong>Ctrl+W</strong>-Save Adjustment</span>
        <span><strong>Esc</strong>-Cancel</span>
        {submitting && <span style={{ color: 'var(--marg-blue-label)' }}>Saving...</span>}
      </div>
    </WorkAreaScreenFrame>
  );
};

export { StockAdjustmentScreen };