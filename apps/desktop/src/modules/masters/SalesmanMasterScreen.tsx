import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { MargInput } from '../../components/MargInput';
import { DateField } from '../../components/DateField';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { loadSalesmen, saveSalesman, deleteSalesman } from '../../lib/masters';
import type { SalesmanMaster } from '../../types/masters';

interface SalesmanMasterScreenProps {
  onClose: () => void;
}

export const SalesmanMasterScreen: React.FC<SalesmanMasterScreenProps> = ({ onClose }) => {
  const [salesmen, setSalesmen] = useState<SalesmanMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadSalesmen().then((list) => {
      setSalesmen(list);
      setLoading(false);
    }).catch(() => {
      setSalesmen([]);
      setLoading(false);
    });
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setView('form');
  };

  const handleEdit = (idx: string) => {
    const target = salesmen[parseInt(idx)];
    if (target) {
      setEditingId(target.id);
      setView('form');
    }
  };

  const handleDelete = async (idx: string) => {
    const target = salesmen[parseInt(idx)];
    if (target) {
      await deleteSalesman(target.id);
      setSalesmen((prev) => prev.filter((s) => s.id !== target.id));
    }
  };

  const handleSave = async (salesman: SalesmanMaster) => {
    const saved = await saveSalesman(salesman);
    if (editingId) {
      setSalesmen((prev) => prev.map((s) => (s.id === editingId ? saved : s)));
    } else {
      setSalesmen((prev) => [...prev, saved]);
    }
    setView('list');
  };

  if (loading) {
    return (
      <WorkAreaScreenFrame title="SALESMAN MASTER" appLabel="Marg ERP 9+ — Masters > Distribution > Salesman Master" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (view === 'list') {
    return (
      <MasterListLayout
        title="SALESMAN MASTER"
        appLabel="Marg ERP 9+ — Masters > Distribution > Salesman Master"
        onClose={onClose}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        visibleCount={salesmen.length}
        renderList={(searchTerm, selectedIndex) => {
          const filtered = salesmen.filter((s) =>
            s.salesmanName.toLowerCase().includes(searchTerm.toLowerCase())
          );
          
          const columns = [
            { key: 'salesmanCode', label: 'Code', width: 120 },
            { key: 'salesmanName', label: 'Salesman Name', width: 250 },
            { key: 'phone', label: 'Phone', width: 140 },
            { key: 'email', label: 'Email', width: 200 },
            { key: 'commission', label: 'Comm %', width: 100 },
            { key: 'status', label: 'Status', width: 100 },
          ];

          const rows = filtered.map((salesman, i) => ({
            id: salesman.id,
            cells: {
              salesmanCode: salesman.salesmanCode,
              salesmanName: salesman.salesmanName,
              phone: salesman.phone,
              email: salesman.email,
              commission: salesman.commission + '%',
              status: salesman.status,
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

  return <SalesmanForm salesman={salesmen.find((s) => s.id === editingId)} onSave={handleSave} onCancel={() => setView('list')} />;
};

interface SalesmanFormProps {
  salesman?: SalesmanMaster;
  onSave: (salesman: SalesmanMaster) => void;
  onCancel: () => void;
}

const formFields = ['sm-code', 'sm-name', 'sm-addr', 'sm-phone', 'sm-email', 'sm-comm', 'sm-routes', 'sm-join', 'sm-status'];

const SalesmanForm: React.FC<SalesmanFormProps> = ({ salesman, onSave, onCancel }) => {
  const [formData, setFormData] = useState<SalesmanMaster>(
    salesman || {
      id: '',
      salesmanCode: `SM-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      salesmanName: '',
      address: '',
      phone: '',
      email: '',
      commission: '0',
      assignedRoutes: '',
      joiningDate: '',
      status: 'Active',
    }
  );

  const handleSave = useCallback(() => onSave(formData), [formData, onSave]);
  const { handleKeyDown } = useFieldFocus(formFields);

  useFormScreen({
    scope: 'form',
    mode: 'INSERT',
    commands: useMemo(() => [
      { id: 'salesman-master.save', label: 'Save Salesman', shortcut: 'ctrl+w', scope: 'form', action: handleSave },
      { id: 'salesman-master.cancel', label: 'Cancel Edit', shortcut: 'Escape', scope: 'form', action: onCancel },
    ], [handleSave, onCancel]),
  });

  const handleChange = (field: keyof SalesmanMaster) => (value: string) => {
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
    <WorkAreaScreenFrame title="SALESMAN MASTER — EDIT" appLabel="Marg ERP 9+ — Masters > Distribution" onClose={onCancel}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Personal Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Salesman Code" value={formData.salesmanCode} onChange={handleChange('salesmanCode')} mono id="sm-code" onKeyDown={handleKeyDown} />
              <MargInput label="Salesman Name" value={formData.salesmanName} onChange={handleChange('salesmanName')} id="sm-name" onKeyDown={handleKeyDown} />
              <div style={{ gridColumn: '1 / -1' }}>
                <MargInput label="Address" value={formData.address} onChange={handleChange('address')} width="100%" id="sm-addr" onKeyDown={handleKeyDown} />
              </div>
              <MargInput label="Phone/Mobile" value={formData.phone} onChange={handleChange('phone')} id="sm-phone" onKeyDown={handleKeyDown} />
              <MargInput label="Email" value={formData.email} onChange={handleChange('email')} id="sm-email" onKeyDown={handleKeyDown} />
            </div>
          </div>

          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Assignment Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Commission %" value={formData.commission} onChange={handleChange('commission')} mono id="sm-comm" onKeyDown={handleKeyDown} />
              <MargInput label="Assigned Routes" value={formData.assignedRoutes} onChange={handleChange('assignedRoutes')} id="sm-routes" onKeyDown={handleKeyDown} />
              <DateField label="Joining Date" value={formData.joiningDate} onChange={handleChange('joiningDate')} id="sm-join" onKeyDown={handleKeyDown} />
              <MargInput label="Status" value={formData.status} onChange={handleChange('status')} id="sm-status" onKeyDown={handleKeyDown} />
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
