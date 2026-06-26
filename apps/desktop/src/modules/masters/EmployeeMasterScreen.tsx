import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface EmployeeData {
  id: number;
  name: string;
  code: string | null;
  phone: string | null;
  email: string | null;
  department: string | null;
  designation: string | null;
  salary: string | null;
  pan: string | null;
  isActive: boolean;
}

interface EmployeeMasterScreenProps {
  onClose: () => void;
}

export const EmployeeMasterScreen: React.FC<EmployeeMasterScreenProps> = ({ onClose }) => {
  const [employees, setEmployees] = useState<EmployeeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    api.employees.list().then((list) => {
      setEmployees(list);
      setLoading(false);
    }).catch(() => {
      setEmployees([]);
      setLoading(false);
    });
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setView('form');
  };

  const handleEdit = (idx: string) => {
    const target = employees[parseInt(idx)];
    if (target) {
      setEditingId(target.id);
      setView('form');
    }
  };

  const handleDelete = async (idx: string) => {
    const target = employees[parseInt(idx)];
    if (target) {
      await api.employees.delete(target.id);
      setEmployees((prev) => prev.filter((e) => e.id !== target.id));
    }
  };

  const handleSave = async (employee: EmployeeData) => {
    const data = {
      code: employee.code ?? undefined,
      name: employee.name,
      phone: employee.phone ?? undefined,
      email: employee.email ?? undefined,
      department: employee.department ?? undefined,
      designation: employee.designation ?? undefined,
      salary: employee.salary ?? undefined,
      pan: employee.pan ?? undefined,
      isActive: employee.isActive,
    };
    if (editingId) {
      await api.employees.update(editingId, data);
      setEmployees((prev) => prev.map((e) => (e.id === editingId ? { ...employee, id: editingId } : e)));
    } else {
      const { id } = await api.employees.create(data);
      setEmployees((prev) => [...prev, { ...employee, id }]);
    }
    setView('list');
  };

  if (loading) {
    return (
      <WorkAreaScreenFrame title="EMPLOYEE MASTER" appLabel="Marg ERP 9+ — Masters > HR > Employee Master" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (view === 'list') {
    return (
      <MasterListLayout
        title="EMPLOYEE MASTER"
        appLabel="Marg ERP 9+ — Masters > HR > Employee Master"
        onClose={onClose}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        visibleCount={employees.length}
        renderList={(searchTerm, selectedIndex) => {
          const filtered = employees.filter((e) =>
            e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (e.code && e.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (e.department && e.department.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (e.designation && e.designation.toLowerCase().includes(searchTerm.toLowerCase()))
          );

          const columns = [
            { key: 'code', label: 'Code', width: 120 },
            { key: 'name', label: 'Name', width: 200 },
            { key: 'department', label: 'Department', width: 150 },
            { key: 'designation', label: 'Designation', width: 150 },
            { key: 'phone', label: 'Phone', width: 130 },
            { key: 'salary', label: 'Salary', width: 120 },
            { key: 'status', label: 'Status', width: 100 },
          ];

          const rows = filtered.map((e, i) => ({
            id: String(e.id),
            cells: {
              code: e.code || '',
              name: e.name,
              department: e.department || '',
              designation: e.designation || '',
              phone: e.phone || '',
              salary: e.salary || '',
              status: e.isActive ? 'Active' : 'Inactive',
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

  return <EmployeeForm employee={employees.find((e) => e.id === editingId)} onSave={handleSave} onCancel={() => setView('list')} />;
};

interface EmployeeFormProps {
  employee?: EmployeeData;
  onSave: (employee: EmployeeData) => void;
  onCancel: () => void;
}

const formFields = ['emp-code', 'emp-name', 'emp-phone', 'emp-email', 'emp-dept', 'emp-desig', 'emp-salary', 'emp-pan'];

const EmployeeForm: React.FC<EmployeeFormProps> = ({ employee, onSave, onCancel }) => {
  const [formData, setFormData] = useState<EmployeeData>(
    employee || {
      id: 0,
      code: `EMP-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      name: '',
      phone: '',
      email: '',
      department: '',
      designation: '',
      salary: '',
      pan: '',
      isActive: true,
    }
  );

  const handleSave = useCallback(() => onSave(formData), [formData, onSave]);
  const { handleKeyDown } = useFieldFocus(formFields);

  useFormScreen({
    scope: 'form',
    mode: 'INSERT',
    commands: useMemo(() => [
      { id: 'employee-master.save', label: 'Save Employee', shortcut: 'ctrl+w', scope: 'form', action: handleSave },
      { id: 'employee-master.cancel', label: 'Cancel Edit', shortcut: 'Escape', scope: 'form', action: onCancel },
    ], [handleSave, onCancel]),
  });

  const handleChange = (field: keyof EmployeeData) => (value: string) => {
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
    <WorkAreaScreenFrame title="EMPLOYEE MASTER — EDIT" appLabel="Marg ERP 9+ — Masters > HR" onClose={onCancel}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Employee Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Code" value={formData.code || ''} onChange={handleChange('code')} mono id="emp-code" onKeyDown={handleKeyDown} />
              <div style={{ gridColumn: '1 / -1' }}>
                <MargInput label="Name" value={formData.name} onChange={handleChange('name')} id="emp-name" onKeyDown={handleKeyDown} width="100%" />
              </div>
              <MargInput label="Phone" value={formData.phone || ''} onChange={handleChange('phone')} id="emp-phone" onKeyDown={handleKeyDown} />
              <MargInput label="Email" value={formData.email || ''} onChange={handleChange('email')} id="emp-email" onKeyDown={handleKeyDown} />
              <MargInput label="Department" value={formData.department || ''} onChange={handleChange('department')} id="emp-dept" onKeyDown={handleKeyDown} />
              <MargInput label="Designation" value={formData.designation || ''} onChange={handleChange('designation')} id="emp-desig" onKeyDown={handleKeyDown} />
              <MargInput label="Salary" value={formData.salary || ''} onChange={handleChange('salary')} id="emp-salary" onKeyDown={handleKeyDown} />
              <MargInput label="PAN" value={formData.pan || ''} onChange={handleChange('pan')} id="emp-pan" onKeyDown={handleKeyDown} />
            </div>
          </div>

          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Status</div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 'var(--marg-font-size)' }}>
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData((prev) => ({ ...prev, isActive: e.target.checked }))}
              />
              Active Employee
            </label>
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
