import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';

const API_BASE = 'http://localhost:3000/api/v1';

interface Gstr3bResponse {
  period: string
  outwardSupplies: {
    taxableValue: number
    centralTax: number
    stateTax: number
    integratedTax: number
    totalTax: number
  }
  inwardSupplies: {
    taxableValue: number
    centralTax: number
    stateTax: number
    integratedTax: number
    itcClaimed: number
  }
}

interface Gstr3bReportScreenProps {
  onClose: () => void;
}

export const Gstr3bReportScreen: React.FC<Gstr3bReportScreenProps> = ({ onClose }) => {
  const now = new Date();
  const defaultPeriod = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [period, setPeriod] = useState(defaultPeriod);
  const [data, setData] = useState<Gstr3bResponse | null>(null);
  const focus = useFieldFocus(['period'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await fetch(`${API_BASE}/gst/gstr3b?period=${period}`);
      if (res.ok) setData(await res.json());
    } catch {}
  };

  const handlePeriodKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); load(); }
  };

  const out = data?.outwardSupplies;
  const inSup = data?.inwardSupplies;

  const summaryColumns = [
    { key: 'item', label: 'Particulars', width: 200 },
    { key: 'taxable', label: 'Taxable Value', width: 130, align: 'right' as const },
    { key: 'cgst', label: 'Central Tax', width: 120, align: 'right' as const },
    { key: 'sgst', label: 'State Tax', width: 120, align: 'right' as const },
    { key: 'igst', label: 'Integrated Tax', width: 120, align: 'right' as const },
    { key: 'total', label: 'Total Tax', width: 120, align: 'right' as const },
  ];

  const summaryRows = data ? [
    {
      id: 'outward',
      isFocused: false,
      cells: {
        item: '3.1(a) Outward Supplies',
        taxable: (out?.taxableValue || 0).toFixed(2),
        cgst: (out?.centralTax || 0).toFixed(2),
        sgst: (out?.stateTax || 0).toFixed(2),
        igst: (out?.integratedTax || 0).toFixed(2),
        total: (out?.totalTax || 0).toFixed(2),
      },
    },
    {
      id: 'inward',
      isFocused: false,
      cells: {
        item: '4(A) Inward Supplies (ITC)',
        taxable: (inSup?.taxableValue || 0).toFixed(2),
        cgst: (inSup?.centralTax || 0).toFixed(2),
        sgst: (inSup?.stateTax || 0).toFixed(2),
        igst: (inSup?.integratedTax || 0).toFixed(2),
        total: (inSup?.itcClaimed || 0).toFixed(2),
      },
    },
    {
      id: 'net',
      isFocused: false,
      cells: {
        item: 'Net GST Payable',
        taxable: '',
        cgst: '',
        sgst: '',
        igst: '',
        total: ((out?.totalTax || 0) - (inSup?.itcClaimed || 0)).toFixed(2),
      },
    },
  ] : [];

  return (
    <WorkAreaScreenFrame title="GSTR-3B SUMMARY" appLabel="Marg ERP 9+ — GST > GSTR-3B" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>Period (YYYY-MM):</span>
        <input id="period" value={period} onChange={e => setPeriod(e.target.value)} onKeyDown={handlePeriodKeyDown}
          style={{ width: 100, fontFamily: 'inherit' }} placeholder="2025-04" />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Generate</button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 8 }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Enter a period (e.g., 2025-04) and press Generate.</div>
        ) : (
          <>
            <MargTable columns={summaryColumns} rows={summaryRows} emptyRowCount={0} headerBackground="green" />
            <div style={{ marginTop: 16, padding: 8, background: '#e8e4d8', border: '1px solid var(--marg-border-light)', borderRadius: 2, fontSize: 'var(--marg-font-size-sm)' }}>
              <strong>Period:</strong> {data.period} &nbsp;|&nbsp;
              <strong>Generated:</strong> {new Date().toLocaleString('en-IN')}
            </div>
          </>
        )}
      </div>

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Generate</span>
        <span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
