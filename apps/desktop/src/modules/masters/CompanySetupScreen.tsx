import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { DateField } from '../../components/DateField';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { companyInfo } from '../../data/demoShell';
import type { CompanyDetails } from '../../types/masters';

interface CompanySetupScreenProps {
  onClose: () => void;
}

export const CompanySetupScreen: React.FC<CompanySetupScreenProps> = ({ onClose }) => {
  const [formData, setFormData] = useState<CompanyDetails>(companyInfo);

  useEffect(() => {
    // If the global companyInfo is updated asynchronously (e.g. from the DB after boot), sync our local state.
    setFormData({ ...companyInfo });
  }, [companyInfo]);

  const handleSave = useCallback(async () => {
    try {
      const { api } = await import('../../lib/api');
      await api.company.update(formData);
    } catch (err) {
      console.error('Failed to save company settings to database:', err);
    }
    // Mutate the global companyInfo so changes appear on the dashboard
    Object.assign(companyInfo, formData);
    // Persist to localStorage so it survives page refreshes (fallback)
    localStorage.setItem('margCompanyInfo', JSON.stringify(formData));
    console.log('Saved company data:', formData);
    onClose();
  }, [formData, onClose]);

  useFormScreen({
    scope: 'form',
    mode: 'INSERT',
    commands: useMemo(() => [
      { id: 'company-setup.save', label: 'Save Company', shortcut: 'ctrl+w', scope: 'form', allowInInput: true, action: handleSave },
      { id: 'company-setup.save-end', label: 'Save Company (End)', shortcut: 'End', scope: 'form', allowInInput: true, action: handleSave },
      { id: 'company-setup.close-f12', label: 'Close Screen', shortcut: 'F12', scope: 'form', allowInInput: true, action: onClose },
      { id: 'company-setup.close-esc', label: 'Close Screen', shortcut: 'Escape', scope: 'form', allowInInput: true, action: onClose },
    ], [handleSave, onClose]),
  });

  const fieldList = useMemo(() => [
    'comp-name', 'comp-branch', 'comp-addr', 'comp-phone', 'comp-email', 
    'comp-country', 'comp-state', 'comp-gstin', 'comp-juris', 'comp-dl', 
    'comp-dl-exp', 'comp-mfg', 'comp-food', 'comp-btype', 'comp-wstyle', 
    'comp-category', 'comp-taxstruct', 'comp-valmethod', 'comp-fy'
  ], []);

  const focus = useFieldFocus(fieldList);

  const handleChange = (field: keyof CompanyDetails) => (value: string) => {
    setFormData((prev: CompanyDetails) => ({ ...prev, [field]: value }));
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
    <WorkAreaScreenFrame
      title="COMPANY SETUP"
      appLabel="Marg ERP 9+ — Masters > Company Setup"
      onClose={onClose}
    >
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          {/* General Information */}
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>General Information</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Company Name" value={formData.name} onChange={handleChange('name')} id="comp-name" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Branch Code" value={formData.branchCode} onChange={handleChange('branchCode')} id="comp-branch" onKeyDown={focus.handleKeyDown} />
              
              <div style={{ gridColumn: '1 / -1' }}>
                <MargInput label="Address" value={formData.address} onChange={handleChange('address')} width="100%" id="comp-addr" onKeyDown={focus.handleKeyDown} />
              </div>
              
              <MargInput label="Phone" value={formData.phone} onChange={handleChange('phone')} id="comp-phone" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Email" value={formData.email} onChange={handleChange('email')} id="comp-email" onKeyDown={focus.handleKeyDown} />
              
              <MargInput label="Country" value={formData.country} onChange={handleChange('country')} id="comp-country" onKeyDown={focus.handleKeyDown} />
              <MargInput label="State Code" value={formData.stateCode} onChange={handleChange('stateCode')} id="comp-state" onKeyDown={focus.handleKeyDown} />
            </div>
          </div>

          {/* Statutory & Taxation */}
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Statutory & Taxation</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="GSTIN" value={formData.gstin} onChange={handleChange('gstin')} mono id="comp-gstin" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Jurisdiction City" value={formData.jurisdictionCity} onChange={handleChange('jurisdictionCity')} id="comp-juris" onKeyDown={focus.handleKeyDown} />
              
              <MargInput label="Drug License No" value={formData.drugLicenseNo} onChange={handleChange('drugLicenseNo')} mono id="comp-dl" onKeyDown={focus.handleKeyDown} />
              <DateField label="DL Expiry" value={formData.drugLicenseExpiry} onChange={handleChange('drugLicenseExpiry')} id="comp-dl-exp" onKeyDown={focus.handleKeyDown} />
              
              <MargInput label="Mfg License No" value={formData.mfgLicenseNo} onChange={handleChange('mfgLicenseNo')} mono id="comp-mfg" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Food License" value={formData.foodLicense} onChange={handleChange('foodLicense')} mono id="comp-food" onKeyDown={focus.handleKeyDown} />
            </div>
          </div>

          {/* Business Settings */}
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Business Settings</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
              <MargInput label="Business Type" value={formData.businessType} onChange={handleChange('businessType')} id="comp-btype" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Working Style" value={formData.workingStyle} onChange={handleChange('workingStyle')} id="comp-wstyle" onKeyDown={focus.handleKeyDown} />
              
              <MargInput label="Company Category" value={formData.companyCategory} onChange={handleChange('companyCategory')} id="comp-category" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Tax Structure" value={formData.taxStructure} onChange={handleChange('taxStructure')} id="comp-taxstruct" onKeyDown={focus.handleKeyDown} />
              
              <MargInput label="Valuation Method" value={formData.valuationMethod} onChange={handleChange('valuationMethod')} id="comp-valmethod" onKeyDown={focus.handleKeyDown} />
              <MargInput label="Financial Year" value={formData.financialYear} onChange={handleChange('financialYear')} id="comp-fy" onKeyDown={(e) => {
                const key = e.key;
                if (key === 'Enter' || key === 'NumpadEnter') {
                  e.preventDefault();
                  handleSave();
                } else {
                  focus.handleKeyDown(e as any);
                }
              }} />
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 24, marginBottom: 16 }}>
            <button
              onClick={handleSave}
              tabIndex={-1}
              style={{
                background: '#8b0000',
                color: '#ffffff',
                border: '1px solid #600',
                padding: '6px 32px',
                fontSize: 'var(--marg-font-size-base)',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '2px 2px 0px rgba(0,0,0,0.2)',
              }}
            >
              Save (End)
            </button>
            <button
              onClick={onClose}
              tabIndex={-1}
              style={{
                background: '#d4d0c8',
                color: '#000000',
                border: '1px solid var(--marg-border)',
                padding: '6px 32px',
                fontSize: 'var(--marg-font-size-base)',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '2px 2px 0px rgba(0,0,0,0.2)',
              }}
            >
              Cancel (Esc)
            </button>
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
        <span><strong>Esc/F12</strong>-Close</span>
        <span><strong>Enter</strong>-Next Field</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
