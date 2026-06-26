import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { MasterListLayout } from '../../components/MasterListLayout';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { MargInput } from '../../components/MargInput';
import { DateField } from '../../components/DateField';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { loadDoctors, saveDoctor, deleteDoctor } from '../../lib/masters';
import type { DoctorMaster } from '../../types/masters';

interface DoctorMasterScreenProps {
  onClose: () => void;
}

export const DoctorMasterScreen: React.FC<DoctorMasterScreenProps> = ({ onClose }) => {
  const [doctors, setDoctors] = useState<DoctorMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    loadDoctors().then((list) => {
      setDoctors(list);
      setLoading(false);
    });
  }, []);

  const handleAdd = () => {
    setEditingId(null);
    setView('form');
  };

  const handleEdit = (idx: string) => {
    const target = doctors[parseInt(idx)];
    if (target) {
      setEditingId(target.id);
      setView('form');
    }
  };

  const handleDelete = async (idx: string) => {
    const target = doctors[parseInt(idx)];
    if (target) {
      await deleteDoctor(target.id);
      setDoctors((prev) => prev.filter((d) => d.id !== target.id));
    }
  };

  const handleSave = async (doctor: DoctorMaster) => {
    const saved = await saveDoctor(doctor);
    if (editingId) {
      setDoctors((prev) => prev.map((d) => (d.id === editingId ? saved : d)));
    } else {
      setDoctors((prev) => [...prev, saved]);
    }
    setView('list');
  };

  if (loading) {
    return (
      <WorkAreaScreenFrame title="DOCTOR MASTER" appLabel="Marg ERP 9+ — Masters > OPD Management > Doctor Master" onClose={onClose}>
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--marg-text-muted)' }}>Loading...</div>
      </WorkAreaScreenFrame>
    );
  }

  if (view === 'list') {
    return (
      <MasterListLayout
        title="DOCTOR MASTER"
        appLabel="Marg ERP 9+ — Masters > OPD Management > Doctor Master"
        onClose={onClose}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        visibleCount={doctors.length}
        renderList={(searchTerm, selectedIndex) => {
          const filtered = doctors.filter((d) =>
            d.name.toLowerCase().includes(searchTerm.toLowerCase())
          );
          
          const columns = [
            { key: 'idNo', label: 'ID No.', width: 100 },
            { key: 'name', label: 'Doctor Name', width: 250 },
            { key: 'regNo', label: 'Reg No.', width: 120 },
            { key: 'speciality', label: 'Speciality', width: 200 },
            { key: 'phone', label: 'Contact', width: 120 },
          ];

          const rows = filtered.map((doctor, i) => ({
            id: doctor.id,
            cells: {
              idNo: doctor.idNo,
              name: doctor.name,
              regNo: doctor.regNo,
              speciality: doctor.degreeSpeciality,
              phone: doctor.contactNos,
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

  return <DoctorForm doctor={doctors.find((d) => d.id === editingId)} onSave={handleSave} onCancel={() => setView('list')} />;
};

interface DoctorFormProps {
  doctor?: DoctorMaster;
  onSave: (doctor: DoctorMaster) => void;
  onCancel: () => void;
}

const formFields = ['doc-name', 'doc-id', 'doc-fname', 'doc-gender', 'doc-dob', 'doc-reg', 'doc-spec', 'doc-join', 'doc-chamber', 'doc-fees', 'doc-comm', 'doc-laddr', 'doc-paddr', 'doc-phone', 'doc-email'];

const DoctorForm: React.FC<DoctorFormProps> = ({ doctor, onSave, onCancel }) => {
  const [formData, setFormData] = useState<DoctorMaster>(
    doctor || {
      id: '',
      name: '',
      idNo: `DOC-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      fatherName: '',
      gender: 'Male',
      dob: '',
      joiningDate: '',
      regNo: '',
      chamberNo: '',
      leavingDate: '',
      localAddress: '',
      permanentAddress: '',
      contactNos: '',
      email: '',
      degreeSpeciality: '',
      salaryCommission: '',
      consultationFees: '0.00',
    }
  );

  const handleSave = useCallback(() => onSave(formData), [formData, onSave]);
  const { handleKeyDown } = useFieldFocus(formFields);

  useFormScreen({
    scope: 'form',
    mode: 'INSERT',
    commands: useMemo(() => [
      { id: 'doctor-master.save', label: 'Save Doctor', shortcut: 'ctrl+w', scope: 'form', action: handleSave },
      { id: 'doctor-master.cancel', label: 'Cancel Edit', shortcut: 'Escape', scope: 'form', action: onCancel },
    ], [handleSave, onCancel]),
  });

  const handleChange = (field: keyof DoctorMaster) => (value: string) => {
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
    <WorkAreaScreenFrame title="DOCTOR MASTER — EDIT" appLabel="Marg ERP 9+ — Masters > OPD Management" onClose={onCancel}>
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', gap: 16 }}>
          
          <div style={{ flex: 1 }}>
            <div style={sectionStyle}>
              <div style={sectionHeaderStyle}>Personal Details</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
                <MargInput label="Doctor Name" value={formData.name} onChange={handleChange('name')} id="doc-name" onKeyDown={handleKeyDown} />
                <MargInput label="ID No." value={formData.idNo} onChange={handleChange('idNo')} mono id="doc-id" onKeyDown={handleKeyDown} />
                <MargInput label="Father's Name" value={formData.fatherName} onChange={handleChange('fatherName')} id="doc-fname" onKeyDown={handleKeyDown} />
                <MargInput label="Gender" value={formData.gender} onChange={handleChange('gender')} id="doc-gender" onKeyDown={handleKeyDown} />
                <DateField label="Date of Birth" value={formData.dob} onChange={handleChange('dob')} id="doc-dob" onKeyDown={handleKeyDown} />
              </div>
            </div>

            <div style={sectionStyle}>
              <div style={sectionHeaderStyle}>Professional Details</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
                <MargInput label="Registration No." value={formData.regNo} onChange={handleChange('regNo')} mono id="doc-reg" onKeyDown={handleKeyDown} />
                <MargInput label="Degree & Speciality" value={formData.degreeSpeciality} onChange={handleChange('degreeSpeciality')} id="doc-spec" onKeyDown={handleKeyDown} />
                <DateField label="Joining Date" value={formData.joiningDate} onChange={handleChange('joiningDate')} id="doc-join" onKeyDown={handleKeyDown} />
                <MargInput label="Chamber No." value={formData.chamberNo} onChange={handleChange('chamberNo')} mono id="doc-chamber" onKeyDown={handleKeyDown} />
                <MargInput label="Consultation Fees" value={formData.consultationFees} onChange={handleChange('consultationFees')} mono id="doc-fees" onKeyDown={handleKeyDown} />
                <MargInput label="Salary/Commission %" value={formData.salaryCommission} onChange={handleChange('salaryCommission')} mono id="doc-comm" onKeyDown={handleKeyDown} />
              </div>
            </div>

            <div style={sectionStyle}>
              <div style={sectionHeaderStyle}>Contact Information</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <MargInput label="Local Address" value={formData.localAddress} onChange={handleChange('localAddress')} width="100%" id="doc-laddr" onKeyDown={handleKeyDown} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <MargInput label="Permanent Address" value={formData.permanentAddress} onChange={handleChange('permanentAddress')} width="100%" id="doc-paddr" onKeyDown={handleKeyDown} />
                </div>
                <MargInput label="Contact No(s)" value={formData.contactNos} onChange={handleChange('contactNos')} id="doc-phone" onKeyDown={handleKeyDown} />
                <MargInput label="Email ID" value={formData.email} onChange={handleChange('email')} id="doc-email" onKeyDown={handleKeyDown} />
              </div>
            </div>
          </div>

          <div style={{ width: 200, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ ...sectionStyle, height: 220, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--marg-text-muted)' }}>
              <div style={{ width: 140, height: 160, border: '1px dashed var(--marg-border)', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                [ Photo ]
              </div>
            </div>
            <div style={{ ...sectionStyle, flex: 1 }}>
              <div style={sectionHeaderStyle}>Shift Schedule</div>
              <div style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)', textAlign: 'center', marginTop: 24 }}>
                Shift allocation available in full version.
              </div>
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
