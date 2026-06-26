import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface ManufacturerMaster {
  id: string;
  name: string;
  shortCode: string;
}

interface ManufacturerMasterScreenProps {
  onClose: () => void;
}

async function loadManufacturers(): Promise<ManufacturerMaster[]> {
  try {
    const list = await api.manufacturers.list();
    return list.map((a) => ({
      id: String(a.id),
      name: a.name,
      shortCode: a.shortCode || '',
    }));
  } catch {
    return [];
  }
}

async function saveManufacturer(item: ManufacturerMaster): Promise<ManufacturerMaster> {
  const body = {
    name: item.name,
    shortCode: item.shortCode || undefined,
  };
  if (item.id && !item.id.startsWith('new-')) {
    const updated = await api.manufacturers.update(Number(item.id), body);
    return { ...item, id: String(updated.id) };
  }
  const created = await api.manufacturers.create(body);
  return { ...item, id: String(created.id) };
}

async function deleteManufacturer(id: string): Promise<void> {
  await api.manufacturers.delete(Number(id));
}

export const ManufacturerMasterScreen: React.FC<ManufacturerMasterScreenProps> = ({ onClose }) => {
  const [manufacturers, setManufacturers] = useState<ManufacturerMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadManufacturers().then((list) => {
      setManufacturers(list);
      setLoading(false);
    }).catch(() => {
      setManufacturers([]);
      setLoading(false);
    });
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setView('form');
  };

  const handleEdit = (idx: string) => {
    const target = manufacturers[parseInt(idx)];
    if (target) {
      setEditingId(target.id);
      setView('form');
    }
  };

  const handleDelete = async (idx: string) => {
    const target = manufacturers[parseInt(idx)];
    if (target) {
      await deleteManufacturer(target.id);
      setManufacturers((prev) => prev.filter((g) => g.id !== target.id));
    }
  };

  const handleSave = async (item: ManufacturerMaster) => {
    const saved = await saveManufacturer(item);
    if (editingId) {
      setManufacturers((prev) => prev.map((g) => (g.id === editingId ? saved : g)));
    } else {
      setManufacturers((prev) => [...prev, saved]);
    }
    setView('list');
  };

  if (loading) {
    return (
      <WorkAreaScreenFrame title="MANUFACTURER MASTER" appLabel="Marg ERP 9+ — Masters > Inventory > Manufacturer Master" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (view === 'list') {
    return (
      <MasterListLayout
        title="MANUFACTURER MASTER"
        appLabel="Marg ERP 9+ — Masters > Inventory > Manufacturer Master"
        onClose={onClose}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        visibleCount={manufacturers.length}
        renderList={(searchTerm, selectedIndex) => {
          const filtered = manufacturers.filter((g) =>
            g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            g.shortCode.toLowerCase().includes(searchTerm.toLowerCase())
          );

          const columns = [
            { key: 'name', label: 'Name', width: 400 },
            { key: 'shortCode', label: 'Short Code', width: 200 },
          ];

          const rows = filtered.map((item, i) => ({
            id: item.id,
            cells: {
              name: item.name,
              shortCode: item.shortCode,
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

  return <ManufacturerForm item={manufacturers.find((g) => g.id === editingId)} onSave={handleSave} onCancel={() => setView('list')} />;
};

interface ManufacturerFormProps {
  item?: ManufacturerMaster;
  onSave: (item: ManufacturerMaster) => void;
  onCancel: () => void;
}

const formFields = ['mf-name', 'mf-short'];

const ManufacturerForm: React.FC<ManufacturerFormProps> = ({ item, onSave, onCancel }) => {
  const [formData, setFormData] = useState<ManufacturerMaster>(
    item || {
      id: '',
      name: '',
      shortCode: '',
    }
  );

  const handleSave = useCallback(() => onSave(formData), [formData, onSave]);
  const { handleKeyDown } = useFieldFocus(formFields);

  useFormScreen({
    scope: 'form',
    mode: 'INSERT',
    commands: useMemo(() => [
      { id: 'manufacturer-master.save', label: 'Save Manufacturer', shortcut: 'ctrl+w', scope: 'form', action: handleSave },
      { id: 'manufacturer-master.cancel', label: 'Cancel Edit', shortcut: 'Escape', scope: 'form', action: onCancel },
    ], [handleSave, onCancel]),
  });

  const handleChange = (field: keyof ManufacturerMaster) => (value: string) => {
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
    <WorkAreaScreenFrame title="MANUFACTURER MASTER — EDIT" appLabel="Marg ERP 9+ — Masters > Inventory" onClose={onCancel}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>

          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Manufacturer Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Name" value={formData.name} onChange={handleChange('name')} id="mf-name" onKeyDown={handleKeyDown} />
              <MargInput label="Short Code" value={formData.shortCode} onChange={handleChange('shortCode')} id="mf-short" onKeyDown={handleKeyDown} />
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
