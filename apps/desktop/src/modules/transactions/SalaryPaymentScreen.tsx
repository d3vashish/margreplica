import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface SalaryPaymentScreenProps {
  onClose: () => void;
}

interface Employee {
  id: number;
  name: string;
  code: string | null;
  salary: string | null;
}

const PAYMENT_MODES = ['Cash', 'Cheque', 'Bank Transfer', 'NEFT', 'RTGS'];
const headerFields = ['sp-search', 'sp-basic', 'sp-bonus', 'sp-tds', 'sp-pf', 'sp-esi', 'sp-other', 'sp-date', 'sp-mode'];

const formatDate = (d: Date) => {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const toISODate = (display: string) => {
  const parts = display.split('/');
  if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  return new Date().toISOString().split('T')[0];
};

const parseNum = (v: string) => parseFloat(v.replace(/,/g, '')) || 0;

const SectionHeader: React.FC<{ label: string }> = ({ label }) => (
  <div style={{
    background: 'var(--marg-green-dark)', color: '#fff', padding: '3px 8px',
    fontWeight: 'bold', fontSize: 'var(--marg-font-size-sm)', marginBottom: 6,
  }}>
    {label}
  </div>
);

export const SalaryPaymentScreen: React.FC<SalaryPaymentScreenProps> = ({ onClose }) => {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [employeeResults, setEmployeeResults] = useState<Employee[]>([]);
  const [showEmployeeSearch, setShowEmployeeSearch] = useState(false);
  const [employeeHighlight, setEmployeeHighlight] = useState(0);

  const [basicSalary, setBasicSalary] = useState('');
  const [bonus, setBonus] = useState('');
  const [tds, setTds] = useState('');
  const [pf, setPf] = useState('');
  const [esi, setEsi] = useState('');
  const [otherDeductions, setOtherDeductions] = useState('');

  const [date, setDate] = useState(formatDate(new Date()));
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [narration, setNarration] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const focus = useFieldFocus(headerFields);

  useEffect(() => {
    if (employeeSearch.length >= 1) {
      api.employees.list(employeeSearch).then((results) => {
        setEmployeeResults(results);
        setShowEmployeeSearch(true);
        setEmployeeHighlight(0);
      });
    } else {
      setEmployeeResults([]);
      setShowEmployeeSearch(false);
    }
  }, [employeeSearch]);

  const selectEmployee = useCallback((emp: Employee) => {
    setEmployee(emp);
    setBasicSalary(emp.salary || '');
    setShowEmployeeSearch(false);
    setEmployeeSearch('');
  }, []);

  const gross = parseNum(basicSalary) + parseNum(bonus);
  const totalDeductions = parseNum(tds) + parseNum(pf) + parseNum(esi) + parseNum(otherDeductions);
  const netPay = gross - totalDeductions;

  const handleSave = useCallback(async () => {
    if (!employee) {
      setStatusMsg('ERROR: Select an employee');
      return;
    }
    if (netPay <= 0) {
      setStatusMsg('ERROR: Net pay must be positive');
      return;
    }
    setSubmitting(true);
    setStatusMsg('Saving...');
    try {
      await api.vouchers.create({
        voucherType: 'payment',
        voucherDate: toISODate(date),
        amount: netPay.toFixed(2),
        partyName: employee.name,
        narration: narration || `Salary payment to ${employee.name}`,
      });
      setStatusMsg('Salary payment saved successfully');
      setTimeout(() => onClose(), 800);
    } catch (err) {
      setStatusMsg(`ERROR: ${err instanceof Error ? err.message : 'Save failed'}`);
    } finally {
      setSubmitting(false);
    }
  }, [employee, netPay, date, narration, onClose]);

  useFormScreen({
    scope: 'salary-payment',
    mode: 'INSERT',
    commands: useMemo(() => [
      {
        id: 'sp.save',
        label: 'Save Payment',
        shortcut: 'ctrl+w',
        scope: 'salary-payment',
        action: handleSave,
      },
      {
        id: 'sp.cancel',
        label: 'Cancel',
        shortcut: 'Escape',
        scope: 'salary-payment',
        action: onClose,
      },
    ], [handleSave, onClose]),
  });

  const renderField = (label: string, id: string, value: string, setter: (v: string) => void, opts?: { width?: number; mono?: boolean; readOnly?: boolean; align?: 'left' | 'right' | 'center' }) => (
    <MargInput
      label={label}
      value={value}
      onChange={setter}
      id={id}
      width={opts?.width ?? 130}
      mono={opts?.mono ?? true}
      readOnly={opts?.readOnly}
      align={opts?.align}
      onKeyDown={focus.handleKeyDown}
    />
  );

  return (
    <WorkAreaScreenFrame title="SALARY PAYMENT" appLabel="Marg ERP 9+ — Transactions > Salary Payment" onClose={onClose}>
      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        {/* Section 1 — Employee Selection */}
        <SectionHeader label="1. Employee Selection" />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          <div style={{ position: 'relative' }}>
            <MargInput label="Search Employee" value={employeeSearch} onChange={(v) => { setEmployeeSearch(v); setEmployee(null); setBasicSalary(''); }} id="sp-search" width={250} onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (employeeResults.length > 0) selectEmployee(employeeResults[employeeHighlight]);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setEmployeeHighlight((p) => Math.min(p + 1, employeeResults.length - 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setEmployeeHighlight((p) => Math.max(p - 1, 0));
              } else if (e.key === 'Escape') {
                setShowEmployeeSearch(false);
              } else {
                focus.handleKeyDown(e);
              }
            }} />
            {showEmployeeSearch && employeeResults.length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, border: '1px solid var(--marg-border)', background: '#fff', maxHeight: 150, overflow: 'auto', zIndex: 10 }}>
                {employeeResults.map((emp, i) => (
                  <div key={emp.id} style={{ padding: '2px 8px', cursor: 'pointer', background: employeeHighlight === i ? '#e8f4f8' : '#fff' }} onClick={() => selectEmployee(emp)} onMouseEnter={() => setEmployeeHighlight(i)}>
                    <strong>{emp.name}</strong>
                    {emp.code && <span style={{ color: '#666', marginLeft: 8, fontSize: 'var(--marg-font-size-xs)' }}>Code: {emp.code}</span>}
                    {emp.salary && <span style={{ color: '#666', marginLeft: 8, fontSize: 'var(--marg-font-size-xs)' }}>Salary: ₹{emp.salary}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
          {employee && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 'bold', fontSize: 'var(--marg-font-size-sm)' }}>Selected:</span>
              <span style={{ fontSize: 'var(--marg-font-size-sm)' }}>{employee.name}</span>
              {employee.code && <span style={{ color: '#666', fontSize: 'var(--marg-font-size-xs)' }}>({employee.code})</span>}
            </div>
          )}
        </div>

        {/* Section 2 — Earnings */}
        <SectionHeader label="2. Earnings" />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          {renderField('Basic Salary', 'sp-basic', basicSalary, setBasicSalary, { readOnly: !!employee })}
          {renderField('Bonus / Allowance', 'sp-bonus', bonus, setBonus)}
        </div>

        {/* Section 3 — Deductions */}
        <SectionHeader label="3. Deductions" />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          {renderField('TDS', 'sp-tds', tds, setTds)}
          {renderField('PF', 'sp-pf', pf, setPf)}
          {renderField('ESI', 'sp-esi', esi, setEsi)}
          {renderField('Other Deductions', 'sp-other', otherDeductions, setOtherDeductions, { width: 150 })}
        </div>

        {/* Section 4 — Summary */}
        <SectionHeader label="4. Summary" />
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 12, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)', alignItems: 'center' }}>
          <div style={{ fontSize: 'var(--marg-font-size-sm)' }}>
            <span style={{ color: 'var(--marg-blue-label)', fontWeight: 'bold' }}>Gross: </span>
            <span style={{ fontWeight: 'bold' }}>₹{gross.toFixed(2)}</span>
          </div>
          <div style={{ fontSize: 'var(--marg-font-size-sm)' }}>
            <span style={{ color: 'var(--marg-blue-label)', fontWeight: 'bold' }}>Total Deductions: </span>
            <span style={{ fontWeight: 'bold', color: '#e74c3c' }}>₹{totalDeductions.toFixed(2)}</span>
          </div>
          <div style={{ fontSize: 'var(--marg-font-size-sm)', padding: '4px 12px', background: 'var(--marg-green-dark)', color: '#fff', fontWeight: 'bold', borderRadius: 2 }}>
            Net Pay: ₹{netPay.toFixed(2)}
          </div>
        </div>

        {/* Section 5 — Payment */}
        <SectionHeader label="5. Payment Details" />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, background: '#f8f6f0', padding: 8, border: '1px solid var(--marg-border)' }}>
          {renderField('Date', 'sp-date', date, setDate)}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <label style={{ fontSize: 'var(--marg-font-size-sm)', color: 'var(--marg-blue-label)', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Mode</label>
            <select
              id="sp-mode"
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              onKeyDown={(e) => focus.handleKeyDown(e as any)}
              style={{ width: 130, fontFamily: 'var(--marg-font-ui)' }}
            >
              {PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <MargInput label="Narration" value={narration} onChange={setNarration} id="sp-narr" width={300} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSave(); } else { focus.handleKeyDown(e); } }} />
        </div>
      </div>

      <div style={{
        padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)',
        borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)',
      }}>
        <span><strong>Ctrl+W</strong>-Save</span>
        <span><strong>Esc</strong>-Cancel</span>
        {submitting && <span style={{ color: 'var(--marg-blue-label)' }}>Saving...</span>}
        {statusMsg && <span style={{ color: statusMsg.startsWith('ERROR') ? '#e74c3c' : 'var(--marg-green-dark)', fontWeight: 'bold' }}>{statusMsg}</span>}
      </div>
    </WorkAreaScreenFrame>
  );
};
