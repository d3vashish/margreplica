import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface DrugScheduleMasterScreenProps {
  onClose: () => void;
}

interface DrugSchedule {
  id: number;
  name: string;
  description: string | null;
}

export const DrugScheduleMasterScreen: React.FC<DrugScheduleMasterScreenProps> = ({ onClose }) => {
  const [schedules, setSchedules] = useState<DrugSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    api.drugSchedules.list().then((list) => {
      setSchedules(list);
      setLoading(false);
    }).catch(() => {
      setSchedules([]);
      setLoading(false);
    });
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setView('form');
  };

  const handleEdit = (idx: string) => {
    const target = schedules[parseInt(idx)];
    if (target) {
      setEditingId(target.id);
      setView('form');
    }
  };

  const handleDelete = async (idx: string) => {
    const target = schedules[parseInt(idx)];
    if (target) {
      await api.drugSchedules.delete(target.id);
      setSchedules((prev) => prev.filter((s) => s.id !== target.id));
    }
  };

  const handleSave = async (schedule: DrugSchedule) => {
    if (editingId !== null) {
      await api.drugSchedules.update(editingId, {
        name: schedule.name,
        description: schedule.description || undefined,
      });
      setSchedules((prev) =>
        prev.map((s) =>
          s.id === editingId ? { ...s, name: schedule.name, description: schedule.description || null } : s
        )
      );
    } else {
      const result = await api.drugSchedules.create({
        name: schedule.name,
        description: schedule.description || undefined,
      });
      setSchedules((prev) => [...prev, { id: result.id, name: schedule.name, description: schedule.description || null }]);
    }
    setView('list');
  };

  if (loading) {
    return (
      <WorkAreaScreenFrame title="DRUG SCHEDULE MASTER" appLabel="Marg ERP 9+ — Masters > Inventory > Drug Schedule Master" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (view === 'list') {
    return (
      <MasterListLayout
        title="DRUG SCHEDULE MASTER"
        appLabel="Marg ERP 9+ — Masters > Inventory > Drug Schedule Master"
        onClose={onClose}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        visibleCount={schedules.length}
        renderList={(searchTerm, selectedIndex) => {
          const filtered = schedules.filter((s) =>
            s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (s.description && s.description.toLowerCase().includes(searchTerm.toLowerCase()))
          );

          const columns = [
            { key: 'name', label: 'Schedule Name', width: 200 },
            { key: 'description', label: 'Description', width: 400 },
          ];

          const rows = filtered.map((s, i) => ({
            id: String(s.id),
            cells: {
              name: s.name,
              description: s.description || '',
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

  return (
    <DrugScheduleForm
      schedule={editingId !== null ? schedules.find((s) => s.id === editingId) : undefined}
      onSave={handleSave}
      onCancel={() => setView('list')}
    />
  );
};

interface DrugScheduleFormProps {
  schedule?: DrugSchedule;
  onSave: (schedule: DrugSchedule) => void;
  onCancel: () => void;
}

const formFields = ['ds-name', 'ds-desc'];

const DrugScheduleForm: React.FC<DrugScheduleFormProps> = ({ schedule, onSave, onCancel }) => {
  const [formData, setFormData] = useState<DrugSchedule>(
    schedule || {
      id: 0,
      name: '',
      description: null,
    }
  );

  const handleSave = useCallback(() => onSave(formData), [formData, onSave]);
  const { handleKeyDown } = useFieldFocus(formFields);

  useFormScreen({
    scope: 'form',
    mode: 'INSERT',
    commands: useMemo(() => [
      { id: 'drug-schedule.save', label: 'Save Schedule', shortcut: 'ctrl+w', scope: 'form', action: handleSave },
      { id: 'drug-schedule.cancel', label: 'Cancel Edit', shortcut: 'Escape', scope: 'form', action: onCancel },
    ], [handleSave, onCancel]),
  });

  const handleChange = (field: keyof DrugSchedule) => (value: string) => {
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
    <WorkAreaScreenFrame title="DRUG SCHEDULE MASTER — EDIT" appLabel="Marg ERP 9+ — Masters > Inventory" onClose={onCancel}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 500, margin: '0 auto' }}>

          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Schedule Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px 24px' }}>
              <MargInput label="Schedule Name" value={formData.name} onChange={handleChange('name')} id="ds-name" onKeyDown={handleKeyDown} />
              <MargInput label="Description" value={formData.description || ''} onChange={handleChange('description')} width="100%" id="ds-desc" onKeyDown={handleKeyDown} />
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
