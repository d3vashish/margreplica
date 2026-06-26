import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { loadGodowns, saveGodown, deleteGodown } from '../../lib/masters';
import type { GodownMaster } from '../../types/masters';

interface GodownMasterScreenProps {
  onClose: () => void;
}

export const GodownMasterScreen: React.FC<GodownMasterScreenProps> = ({ onClose }) => {
  const [godowns, setGodowns] = useState<GodownMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadGodowns().then((list) => {
      setGodowns(list);
      setLoading(false);
    }).catch(() => {
      setGodowns([]);
      setLoading(false);
    });
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setView('form');
  };

  const handleEdit = (idx: string) => {
    const target = godowns[parseInt(idx)];
    if (target) {
      setEditingId(target.id);
      setView('form');
    }
  };

  const handleDelete = async (idx: string) => {
    const target = godowns[parseInt(idx)];
    if (target) {
      await deleteGodown(target.id);
      setGodowns((prev) => prev.filter((g) => g.id !== target.id));
    }
  };

  const handleSave = async (godown: GodownMaster) => {
    const saved = await saveGodown(godown);
    if (editingId) {
      setGodowns((prev) => prev.map((g) => (g.id === editingId ? saved : g)));
    } else {
      setGodowns((prev) => [...prev, saved]);
    }
    setView('list');
  };

  if (loading) {
    return (
      <WorkAreaScreenFrame title="GODOWN MASTER" appLabel="Marg ERP 9+ — Masters > Inventory > Godown Master" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (view === 'list') {
    return (
      <MasterListLayout
        title="GODOWN MASTER"
        appLabel="Marg ERP 9+ — Masters > Inventory > Godown Master"
        onClose={onClose}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        visibleCount={godowns.length}
        renderList={(searchTerm, selectedIndex) => {
          const filtered = godowns.filter((g) =>
            g.godownName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            g.address.toLowerCase().includes(searchTerm.toLowerCase())
          );
          
          const columns = [
            { key: 'godownCode', label: 'Code', width: 120 },
            { key: 'godownName', label: 'Godown Name', width: 250 },
            { key: 'address', label: 'Address', width: 250 },
            { key: 'contactPerson', label: 'Contact', width: 180 },
            { key: 'type', label: 'Type', width: 120 },
            { key: 'status', label: 'Status', width: 100 },
          ];

          const rows = filtered.map((godown, i) => ({
            id: godown.id,
            cells: {
              godownCode: godown.godownCode,
              godownName: godown.godownName,
              address: godown.address,
              contactPerson: godown.contactPerson,
              type: godown.type,
              status: godown.status,
            },
            isFocused: i === selectedIndex,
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

  return <GodownForm godown={godowns.find((g) => g.id === editingId)} onSave={handleSave} onCancel={() => setView('list')} />;
};

interface GodownFormProps {
  godown?: GodownMaster;
  onSave: (godown: GodownMaster) => void;
  onCancel: () => void;
}

const formFields = ['gd-code', 'gd-name', 'gd-addr', 'gd-contact', 'gd-phone', 'gd-type', 'gd-status'];

const GodownForm: React.FC<GodownFormProps> = ({ godown, onSave, onCancel }) => {
  const [formData, setFormData] = useState<GodownMaster>(
    godown || {
      id: '',
      godownCode: `GD-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      godownName: '',
      address: '',
      contactPerson: '',
      phone: '',
      type: 'Godown',
      status: 'Active',
    }
  );

  const handleSave = useCallback(() => onSave(formData), [formData, onSave]);
  const { handleKeyDown } = useFieldFocus(formFields);

  useFormScreen({
    scope: 'form',
    mode: 'INSERT',
    commands: useMemo(() => [
      { id: 'godown-master.save', label: 'Save Godown', shortcut: 'ctrl+w', scope: 'form', action: handleSave },
      { id: 'godown-master.cancel', label: 'Cancel Edit', shortcut: 'Escape', scope: 'form', action: onCancel },
    ], [handleSave, onCancel]),
  });

  const handleChange = (field: keyof GodownMaster) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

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
    <WorkAreaScreenFrame title="GODOWN MASTER — EDIT" appLabel="Marg ERP 9+ — Masters > Inventory" onClose={onCancel}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Godown Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Godown Code" value={formData.godownCode} onChange={handleChange('godownCode')} mono id="gd-code" onKeyDown={handleKeyDown} />
              <MargInput label="Godown Name" value={formData.godownName} onChange={handleChange('godownName')} id="gd-name" onKeyDown={handleKeyDown} />
              <div style={{ gridColumn: '1 / -1' }}>
                <MargInput label="Address" value={formData.address} onChange={handleChange('address')} width="100%" id="gd-addr" onKeyDown={handleKeyDown} />
              </div>
              <MargInput label="Contact Person" value={formData.contactPerson} onChange={handleChange('contactPerson')} id="gd-contact" onKeyDown={handleKeyDown} />
              <MargInput label="Phone" value={formData.phone} onChange={handleChange('phone')} id="gd-phone" onKeyDown={handleKeyDown} />
              <MargInput label="Type (Godown/Store/Counter)" value={formData.type} onChange={handleChange('type')} id="gd-type" onKeyDown={handleKeyDown} />
              <MargInput label="Status" value={formData.status} onChange={handleChange('status')} id="gd-status" onKeyDown={handleKeyDown} />
            </div>
          </div>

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
