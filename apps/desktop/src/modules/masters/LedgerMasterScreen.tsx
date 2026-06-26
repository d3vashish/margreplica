import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { loadParties, saveParty, deleteParty } from '../../lib/masters';
import type { LedgerMaster } from '../../types/masters';

interface LedgerMasterScreenProps {
  onClose: () => void;
}

export const LedgerMasterScreen: React.FC<LedgerMasterScreenProps> = ({ onClose }) => {
  const [ledgers, setLedgers] = useState<LedgerMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  useEffect(() => {
    loadParties().then((list) => {
      setLedgers(list);
      setLoading(false);
    });
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setView('form');
  };

  const handleEdit = (idx: string) => {
    const target = ledgers[parseInt(idx)];
    if (target) {
      setEditingId(target.id);
      setView('form');
    }
  };

  const handleDelete = async (idx: string) => {
    const target = ledgers[parseInt(idx)];
    if (target) {
      await deleteParty(target.id);
      setLedgers((prev) => prev.filter((l) => l.id !== target.id));
    }
  };

  const handleSave = useCallback(async (ledger: LedgerMaster) => {
    const saved = await saveParty(ledger);
    setLedgers((prev) => {
      const idx = prev.findIndex((l) => l.id === ledger.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [...prev, saved];
    });
    setView('list');
  }, []);

  if (loading) {
    return (
      <WorkAreaScreenFrame title="PARTY / LEDGER MASTER" appLabel="Marg ERP 9+ — Masters > Ledger Master" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (view === 'list') {
    return (
      <MasterListLayout
        title="PARTY / LEDGER MASTER"
        appLabel="Marg ERP 9+ — Masters > Ledger Master"
        onClose={onClose}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        visibleCount={ledgers.length}
        renderList={(search, selIdx) => {
          const f = ledgers.filter((l) =>
            l.name.toLowerCase().includes(search.toLowerCase())
          );

          const columns = [
            { key: 'name', label: 'Ledger Name', width: 250 },
            { key: 'group', label: 'Group', width: 150 },
            { key: 'address', label: 'Address', width: 250 },
            { key: 'phone', label: 'Phone', width: 100 },
            { key: 'balance', label: 'Opening Bal', width: 100, align: 'right' as const },
          ];

          const rows = f.map((ledger, i) => ({
            id: ledger.id,
            cells: {
              name: ledger.name,
              group: ledger.ledgerGroup,
              address: ledger.address,
              phone: ledger.phone,
              balance: ledger.openingBalance,
            },
            isFocused: i === selIdx,
          }));

          return (
            <MargTable
              columns={columns}
              rows={rows}
              emptyRowCount={15 - rows.length}
              headerBackground="green"
            />
          );
        }}
      />
    );
  }

  return <LedgerForm ledger={ledgers.find((l) => l.id === editingId)} onSave={handleSave} onCancel={() => setView('list')} />;
};

interface LedgerFormProps {
  ledger?: LedgerMaster;
  onSave: (ledger: LedgerMaster) => void;
  onCancel: () => void;
}

const formFields = ['leg-name', 'leg-group', 'leg-addr', 'leg-phone', 'leg-email', 'leg-opbal', 'leg-gstin', 'leg-climit', 'leg-disc', 'leg-route', 'leg-contact', 'leg-bname', 'leg-bacc', 'leg-bifsc'];

const LedgerForm: React.FC<LedgerFormProps> = ({ ledger, onSave, onCancel }) => {
  const [formData, setFormData] = useState<LedgerMaster>(
    ledger || {
      id: '',
      name: '',
      address: '',
      phone: '',
      email: '',
      ledgerGroup: 'Sundry Debtors',
      openingBalance: '0.00',
      gstin: '',
      contactPerson: '',
      bankName: '',
      bankAccount: '',
      bankIfsc: '',
      creditLimit: '',
      discountTerms: '',
      areaRoute: '',
    }
  );

  const handleSave = useCallback(() => onSave(formData), [formData, onSave]);
  const { handleKeyDown } = useFieldFocus(formFields);

  useFormScreen({
    scope: 'form',
    mode: 'INSERT',
    commands: useMemo(() => [
      { id: 'ledger-master.save', label: 'Save Ledger', shortcut: 'ctrl+w', scope: 'form', action: handleSave },
      { id: 'ledger-master.cancel', label: 'Cancel Edit', shortcut: 'Escape', scope: 'form', action: onCancel },
    ], [handleSave, onCancel]),
  });

  const handleChange = (field: keyof LedgerMaster) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isCustomer = formData.ledgerGroup === 'Sundry Debtors';
  const isSupplier = formData.ledgerGroup === 'Sundry Creditors';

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
    <WorkAreaScreenFrame title="LEDGER MASTER — EDIT" appLabel="Marg ERP 9+ — Masters > Ledger Master" onClose={onCancel}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Basic Information</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Ledger Name" value={formData.name} onChange={handleChange('name')} id="leg-name" onKeyDown={handleKeyDown} />
              <MargInput label="Ledger Group" value={formData.ledgerGroup} onChange={handleChange('ledgerGroup')} id="leg-group" onKeyDown={handleKeyDown} />
              
              <div style={{ gridColumn: '1 / -1' }}>
                <MargInput label="Address" value={formData.address} onChange={handleChange('address')} width="100%" id="leg-addr" onKeyDown={handleKeyDown} />
              </div>
              
              <MargInput label="Phone/Mobile" value={formData.phone} onChange={handleChange('phone')} id="leg-phone" onKeyDown={handleKeyDown} />
              <MargInput label="Email" value={formData.email} onChange={handleChange('email')} id="leg-email" onKeyDown={handleKeyDown} />
            </div>
          </div>

          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Accounting & Taxation</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Opening Balance" value={formData.openingBalance} onChange={handleChange('openingBalance')} mono id="leg-opbal" onKeyDown={handleKeyDown} />
              <MargInput label="GSTIN" value={formData.gstin} onChange={handleChange('gstin')} mono id="leg-gstin" onKeyDown={handleKeyDown} />
            </div>
          </div>

          {isCustomer && (
            <div style={sectionStyle}>
              <div style={sectionHeaderStyle}>Customer Details</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
                <MargInput label="Credit Limit" value={formData.creditLimit || ''} onChange={handleChange('creditLimit')} mono id="leg-climit" onKeyDown={handleKeyDown} />
                <MargInput label="Discount Terms" value={formData.discountTerms || ''} onChange={handleChange('discountTerms')} id="leg-disc" onKeyDown={handleKeyDown} />
                <MargInput label="Area/Route" value={formData.areaRoute || ''} onChange={handleChange('areaRoute')} id="leg-route" onKeyDown={handleKeyDown} />
              </div>
            </div>
          )}

          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Bank Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Bank Name" value={formData.bankName || ''} onChange={handleChange('bankName')} id="leg-bname" onKeyDown={handleKeyDown} />
              <MargInput label="Bank A/C No" value={formData.bankAccount || ''} onChange={handleChange('bankAccount')} mono id="leg-bacc" onKeyDown={handleKeyDown} />
              <MargInput label="IFSC Code" value={formData.bankIfsc || ''} onChange={handleChange('bankIfsc')} mono id="leg-bifsc" onKeyDown={handleKeyDown} />
            </div>
          </div>

          {isSupplier && (
            <div style={sectionStyle}>
              <div style={sectionHeaderStyle}>Supplier Details</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
                <MargInput label="Contact Person" value={formData.contactPerson || ''} onChange={handleChange('contactPerson')} id="leg-contact" onKeyDown={handleKeyDown} />
              </div>
            </div>
          )}

        </div>
      </div>

      <div
        style={{
          padding: '2px 8px',
          background: '#d4d0c8',
          fontSize: 'var(--marg-font-size-xs)',
          borderTop: '1px solid var(--marg-border-light)',
          display: 'flex',
          gap: 16,
          color: 'var(--marg-text-muted)',
        }}
      >
        <span><strong>Ctrl+W</strong>-Save</span>
        <span><strong>Esc</strong>-Cancel</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
