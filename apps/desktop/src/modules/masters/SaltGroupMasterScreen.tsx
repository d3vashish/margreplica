import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface SaltGroupItem {
  id: number;
  name: string;
  description: string | null;
}

interface SaltGroupMasterScreenProps {
  onClose: () => void;
}

export const SaltGroupMasterScreen: React.FC<SaltGroupMasterScreenProps> = ({ onClose }) => {
  const [saltGroups, setSaltGroups] = useState<SaltGroupItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    api.saltGroups.list().then((list) => {
      setSaltGroups(list);
      setLoading(false);
    }).catch(() => {
      setSaltGroups([]);
      setLoading(false);
    });
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setView('form');
  };

  const handleEdit = (idx: string) => {
    const target = saltGroups[parseInt(idx)];
    if (target) {
      setEditingId(target.id);
      setView('form');
    }
  };

  const handleDelete = async (idx: string) => {
    const target = saltGroups[parseInt(idx)];
    if (target) {
      await api.saltGroups.delete(target.id);
      setSaltGroups((prev) => prev.filter((g) => g.id !== target.id));
    }
  };

  const handleSave = async (data: { name: string; description?: string }) => {
    if (editingId !== null) {
      await api.saltGroups.update(editingId, data);
      setSaltGroups((prev) =>
        prev.map((g) =>
          g.id === editingId ? { ...g, name: data.name, description: data.description ?? null } : g
        )
      );
    } else {
      const created = await api.saltGroups.create(data);
      setSaltGroups((prev) => [...prev, { id: created.id, name: data.name, description: data.description ?? null }]);
    }
    setView('list');
  };

  if (loading) {
    return (
      <WorkAreaScreenFrame title="SALT GROUP MASTER" appLabel="Marg ERP 9+ — Masters > Inventory > Salt Group Master" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (view === 'list') {
    return (
      <MasterListLayout
        title="SALT GROUP MASTER"
        appLabel="Marg ERP 9+ — Masters > Inventory > Salt Group Master"
        onClose={onClose}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        visibleCount={saltGroups.length}
        renderList={(searchTerm, selectedIndex) => {
          const filtered = saltGroups.filter((g) =>
            g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (g.description ?? '').toLowerCase().includes(searchTerm.toLowerCase())
          );

          const columns = [
            { key: 'name', label: 'Name', width: 300 },
            { key: 'description', label: 'Description', width: 400 },
          ];

          const rows = filtered.map((g, i) => ({
            id: String(g.id),
            cells: {
              name: g.name,
              description: g.description ?? '',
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

  return <SaltGroupForm saltGroup={saltGroups.find((g) => g.id === editingId)} onSave={handleSave} onCancel={() => setView('list')} />;
};

interface SaltGroupFormProps {
  saltGroup?: SaltGroupItem;
  onSave: (data: { name: string; description?: string }) => void;
  onCancel: () => void;
}

const formFields = ['sg-name', 'sg-desc'];

const SaltGroupForm: React.FC<SaltGroupFormProps> = ({ saltGroup, onSave, onCancel }) => {
  const [name, setName] = useState(saltGroup?.name ?? '');
  const [description, setDescription] = useState(saltGroup?.description ?? '');

  const handleSave = useCallback(() => onSave({ name, description }), [name, description, onSave]);
  const { handleKeyDown } = useFieldFocus(formFields);

  useFormScreen({
    scope: 'form',
    mode: 'INSERT',
    commands: useMemo(() => [
      { id: 'salt-group.save', label: 'Save Salt Group', shortcut: 'ctrl+w', scope: 'form', action: handleSave },
      { id: 'salt-group.cancel', label: 'Cancel Edit', shortcut: 'Escape', scope: 'form', action: onCancel },
    ], [handleSave, onCancel]),
  });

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
    <WorkAreaScreenFrame title="SALT GROUP MASTER — EDIT" appLabel="Marg ERP 9+ — Masters > Inventory" onClose={onCancel}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 500, margin: '0 auto' }}>
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Salt Group Details</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <MargInput label="Name" value={name} onChange={setName} id="sg-name" onKeyDown={handleKeyDown} />
              <MargInput label="Description" value={description} onChange={setDescription} id="sg-desc" onKeyDown={handleKeyDown} />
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
