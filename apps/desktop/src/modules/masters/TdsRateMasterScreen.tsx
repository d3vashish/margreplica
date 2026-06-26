import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface TdsRate {
  id: number;
  name: string;
  rate: string;
  threshold: string | null;
  section: string | null;
}

interface TdsRateMasterScreenProps {
  onClose: () => void;
}

export const TdsRateMasterScreen: React.FC<TdsRateMasterScreenProps> = ({ onClose }) => {
  const [tdsRates, setTdsRates] = useState<TdsRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    api.tdsRates.list().then((list) => {
      setTdsRates(list);
      setLoading(false);
    }).catch(() => {
      setTdsRates([]);
      setLoading(false);
    });
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setView('form');
  };

  const handleEdit = (idx: string) => {
    const target = tdsRates[parseInt(idx)];
    if (target) {
      setEditingId(target.id);
      setView('form');
    }
  };

  const handleDelete = async (idx: string) => {
    const target = tdsRates[parseInt(idx)];
    if (target) {
      await api.tdsRates.delete(target.id);
      setTdsRates((prev) => prev.filter((t) => t.id !== target.id));
    }
  };

  const handleSave = async (rate: TdsRate) => {
    if (editingId) {
      const updated = await api.tdsRates.update(editingId, {
        name: rate.name,
        rate: rate.rate,
        threshold: rate.threshold || undefined,
        section: rate.section || undefined,
      });
      setTdsRates((prev) => prev.map((t) => (t.id === editingId ? { ...rate, id: updated.id } : t)));
    } else {
      const created = await api.tdsRates.create({
        name: rate.name,
        rate: rate.rate,
        threshold: rate.threshold || undefined,
        section: rate.section || undefined,
      });
      setTdsRates((prev) => [...prev, { ...rate, id: created.id }]);
    }
    setView('list');
  };

  if (loading) {
    return (
      <WorkAreaScreenFrame title="TDS RATE MASTER" appLabel="Marg ERP 9+ — Masters > Taxation > TDS Rate Master" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (view === 'list') {
    return (
      <MasterListLayout
        title="TDS RATE MASTER"
        appLabel="Marg ERP 9+ — Masters > Taxation > TDS Rate Master"
        onClose={onClose}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        visibleCount={tdsRates.length}
        renderList={(searchTerm, selectedIndex) => {
          const filtered = tdsRates.filter((t) =>
            t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (t.section && t.section.toLowerCase().includes(searchTerm.toLowerCase()))
          );

          const columns = [
            { key: 'name', label: 'Name', width: 250 },
            { key: 'rate', label: 'Rate (%)', width: 120 },
            { key: 'threshold', label: 'Threshold', width: 180 },
            { key: 'section', label: 'Section', width: 150 },
          ];

          const rows = filtered.map((t, i) => ({
            id: String(t.id),
            cells: {
              name: t.name,
              rate: t.rate,
              threshold: t.threshold || '',
              section: t.section || '',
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

  return <TdsRateForm rate={tdsRates.find((t) => t.id === editingId) || null} onSave={handleSave} onCancel={() => setView('list')} />;
};

interface TdsRateFormProps {
  rate: TdsRate | null;
  onSave: (rate: TdsRate) => void;
  onCancel: () => void;
}

const formFields = ['tds-name', 'tds-rate', 'tds-threshold', 'tds-section'];

const TdsRateForm: React.FC<TdsRateFormProps> = ({ rate, onSave, onCancel }) => {
  const [formData, setFormData] = useState<TdsRate>(
    rate || {
      id: 0,
      name: '',
      rate: '',
      threshold: null,
      section: null,
    }
  );

  const handleSave = useCallback(() => onSave(formData), [formData, onSave]);
  const { handleKeyDown } = useFieldFocus(formFields);

  useFormScreen({
    scope: 'form',
    mode: 'INSERT',
    commands: useMemo(() => [
      { id: 'tds-rate.save', label: 'Save TDS Rate', shortcut: 'ctrl+w', scope: 'form', action: handleSave },
      { id: 'tds-rate.cancel', label: 'Cancel Edit', shortcut: 'Escape', scope: 'form', action: onCancel },
    ], [handleSave, onCancel]),
  });

  const handleChange = (field: keyof TdsRate) => (value: string) => {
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
    <WorkAreaScreenFrame title="TDS RATE MASTER — EDIT" appLabel="Marg ERP 9+ — Masters > Taxation" onClose={onCancel}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>

          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>TDS Rate Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Name" value={formData.name} onChange={handleChange('name')} id="tds-name" onKeyDown={handleKeyDown} />
              <MargInput label="Rate (%)" value={formData.rate} onChange={handleChange('rate')} id="tds-rate" onKeyDown={handleKeyDown} />
              <MargInput label="Threshold" value={formData.threshold || ''} onChange={handleChange('threshold')} id="tds-threshold" onKeyDown={handleKeyDown} />
              <MargInput label="Section" value={formData.section || ''} onChange={handleChange('section')} id="tds-section" onKeyDown={handleKeyDown} />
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
