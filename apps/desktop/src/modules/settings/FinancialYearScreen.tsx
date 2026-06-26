import React, { useState, useEffect, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { DateField } from '../../components/DateField';
import { MargTable } from '../../components/MargTable';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useDialog } from '../../command/hooks/useDialog';
import { useCommand } from '../../command/hooks/useCommand';
import { useRegisterField } from '../../command/hooks/useRegisterField';
import { NaturalForm } from '../../command/components/NaturalForm';
import { FocusScope } from '../../command/components/FocusScope';
import type { TableColumn, TableRow } from '../../types/table';

interface FinancialYear {
  id: number;
  label: string;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Closed';
}

const demoFinancialYears: FinancialYear[] = [
  { id: 1, label: '2024-2025', startDate: '01/04/2024', endDate: '31/03/2025', status: 'Closed' },
  { id: 2, label: '2025-2026', startDate: '01/04/2025', endDate: '31/03/2026', status: 'Active' },
];

const API_BASE = '/api/v1/settings/financial-years';

interface CloseFYDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Extracted dialog — scoped independently so Escape/Enter don't leak to parent. */
const CloseFYDialog: React.FC<CloseFYDialogProps> = ({ open, onConfirm, onCancel }) => {
  useDialog(open);
  useCommand(
    {
      id: 'dialog.close-fy.confirm',
      label: 'Confirm Close FY',
      shortcut: 'Enter',
      scope: 'dialog',
      action: onConfirm,
    },
    {
      id: 'dialog.close-fy.cancel',
      label: 'Cancel',
      shortcut: 'Escape',
      scope: 'dialog',
      allowInInput: true,
      action: onCancel,
    },
  );

  if (!open) return null;

  return (
    <FocusScope active>
      <div
        className="marg-dialog-overlay"
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}
        onClick={onCancel}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            background: '#f0ece0',
            border: '2px solid var(--marg-border)',
            padding: 0,
            minWidth: 420,
            boxShadow: '4px 4px 0 rgba(0,0,0,0.2)',
          }}
        >
          <div
            style={{
              background: 'var(--marg-green-dark)',
              color: 'var(--marg-active-text)',
              padding: '4px 8px',
              fontWeight: 'bold',
              fontSize: 'var(--marg-font-size-sm)',
            }}
          >
            WARNING — Close Financial Year
          </div>
          <div style={{ padding: 16 }}>
            <div
              style={{
                background: '#fff8dc',
                border: '1px solid #d4a017',
                padding: 8,
                marginBottom: 12,
                fontSize: 'var(--marg-font-size-sm)',
              }}
            >
              <strong style={{ color: '#8b0000' }}>⚠ DATA INTEGRITY WARNING</strong>
              <ul style={{ margin: '8px 0 0 16px', padding: 0, lineHeight: 1.8 }}>
                <li>All pending bills must be finalised before closing the financial year.</li>
                <li>Stock balances will be carried forward to the new FY.</li>
                <li>GST returns for the closed period cannot be modified.</li>
                <li>Accounting ledgers will be frozen for the closed period.</li>
                <li>This action <strong>CANNOT</strong> be reversed easily.</li>
              </ul>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button
                onClick={onCancel}
                style={{
                  background: '#d4d0c8',
                  border: '1px solid var(--marg-border)',
                  padding: '4px 20px',
                  fontSize: 'var(--marg-font-size-sm)',
                  cursor: 'default',
                }}
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                style={{
                  background: '#8b0000',
                  color: '#fff',
                  border: '1px solid #600',
                  padding: '4px 20px',
                  fontSize: 'var(--marg-font-size-sm)',
                  fontWeight: 'bold',
                  cursor: 'default',
                }}
              >
                Confirm Close FY
              </button>
            </div>
          </div>
        </div>
      </div>
    </FocusScope>
  );
};

interface FinancialYearScreenProps {
  onClose: () => void;
}

export const FinancialYearScreen: React.FC<FinancialYearScreenProps> = ({ onClose }) => {
  const [fyList, setFyList] = useState<FinancialYear[]>(demoFinancialYears);
  const [startDate, setStartDate] = useState('01/04/2025');
  const [endDate, setEndDate] = useState('31/03/2026');
  const [newStatus, setNewStatus] = useState('Active');
  const [showWarning, setShowWarning] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(true);

  // CCF: register focusable fields
  useRegisterField({ id: 'fy.startDate', order: 10, section: 'form', type: 'text' });
  useRegisterField({ id: 'fy.endDate', order: 20, section: 'form', type: 'text' });

  useEffect(() => {
    fetch(API_BASE)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((data: FinancialYear[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setFyList(data);
          const active = data.find((fy) => fy.status === 'Active');
          if (active) {
            setStartDate(active.startDate);
            setEndDate(active.endDate);
          }
        }
      })
      .catch(() => setApiAvailable(false));
  }, []);

  const handleSave = async () => {
    const payload = { startDate, endDate, status: newStatus };
    try {
      await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // API unavailable — update local state
    }
    onClose();
  };

  const handleCloseFY = () => setShowWarning(true);

  const confirmCloseFY = async () => {
    setShowWarning(false);
    const updated: FinancialYear[] = fyList.map((fy) =>
      fy.status === 'Active' ? { ...fy, status: 'Closed' as const } : fy
    );
    const nextStart = '01/04/2026';
    const nextEnd = '31/03/2027';
    const newFY: FinancialYear = {
      id: fyList.length + 1,
      label: '2026-2027',
      startDate: nextStart,
      endDate: nextEnd,
      status: 'Active',
    };
    setFyList([...updated, newFY]);
    setStartDate(nextStart);
    setEndDate(nextEnd);
    setNewStatus('Active');
    try {
      await fetch(`${API_BASE}/close`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ closeCurrent: true, openNew: true }),
      });
    } catch {
      // API unavailable
    }
  };

  // CCF: single hook enforces pattern
  useFormScreen({
    scope: 'financial-year',
    mode: 'INSERT',
    commands: useMemo(() => [
      {
        id: 'fy.save',
        label: 'Save Financial Year',
        shortcut: 'ctrl+w',
        scope: 'financial-year',
        action: handleSave,
      },
      {
        id: 'fy.close',
        label: 'Close Screen',
        shortcut: 'F12',
        scope: 'financial-year',
        action: onClose,
      },
      {
        id: 'fy.close-esc',
        label: 'Close Screen (Esc)',
        shortcut: 'Escape',
        scope: 'financial-year',
        action: onClose,
      },
    ], [handleSave, onClose]),
  });

  const activeFY = fyList.find((fy) => fy.status === 'Active');

  const columns: TableColumn[] = [
    { key: 'sno', label: 'S.No', width: 50, mono: true },
    { key: 'label', label: 'Financial Year', width: 130 },
    { key: 'startDate', label: 'Start Date', width: 110 },
    { key: 'endDate', label: 'End Date', width: 110 },
    { key: 'status', label: 'Status', width: 90 },
  ];

  const rows: TableRow[] = fyList.map((fy, i) => ({
    id: String(fy.id),
    cells: {
      sno: String(i + 1),
      label: fy.label,
      startDate: fy.startDate,
      endDate: fy.endDate,
      status: fy.status,
    },
  }));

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
      title="FINANCIAL YEAR SETTINGS"
      appLabel="Marg ERP 9+ — Settings > Financial Year"
      onClose={onClose}
    >
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          {/* Current FY Display */}
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>Current Financial Year</div>
            <div style={{ padding: '4px 0', fontSize: 'var(--marg-font-size-sm)' }}>
              <strong style={{ color: 'var(--marg-green-dark)' }}>
                {activeFY
                  ? `${activeFY.startDate} to ${activeFY.endDate} (FY ${activeFY.label})`
                  : 'No active financial year'}
              </strong>
            </div>
          </div>

          {/* FY Configuration */}
          <NaturalForm>
            <div style={sectionStyle}>
              <div style={sectionHeaderStyle}>Financial Year Configuration</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
                <DateField
                  label="Start Date"
                  value={startDate}
                  onChange={setStartDate}
                  id="fy-start"
                />
                <DateField
                  label="End Date"
                  value={endDate}
                  onChange={setEndDate}
                  id="fy-end"
                />
                <MargInput
                  label="Status"
                  value={newStatus}
                  readOnly
                  width={120}
                  id="fy-status"
                />
              </div>
              <div style={{ marginTop: 8 }}>
                <button
                  onClick={handleCloseFY}
                  style={{
                    background: 'var(--marg-green-dark)',
                    color: 'var(--marg-active-text)',
                    border: '1px solid var(--marg-border)',
                    padding: '4px 16px',
                    fontSize: 'var(--marg-font-size-sm)',
                    fontWeight: 'bold',
                    cursor: 'default',
                  }}
                >
                  Close Current FY &amp; Open New FY
                </button>
              </div>
            </div>
          </NaturalForm>

          {/* FY History Table */}
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>All Financial Years</div>
            <MargTable
              columns={columns}
              rows={rows}
              emptyRowCount={3}
              headerBackground="green"
            />
          </div>
        </div>
      </div>

      {/* Extracted dialog — independently scoped */}
      <CloseFYDialog
        open={showWarning}
        onConfirm={confirmCloseFY}
        onCancel={() => setShowWarning(false)}
      />

      {/* Status bar */}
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
        {!apiAvailable && (
          <span style={{ color: 'var(--marg-red-label)' }}>[Demo Mode — API unavailable]</span>
        )}
      </div>
    </WorkAreaScreenFrame>
  );
};
