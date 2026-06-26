import React, { useState, useEffect } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { invokeCommand } from '@margreplica/utils';

interface Gstr2Invoice {
  supplierName: string
  gstin: string
  invoiceNo: string
  date: string
  taxableValue: string
  cgst: string
  sgst: string
  igst: string
  total: string
}

interface Gstr2Response {
  dateFrom: string
  dateTo: string
  summary: { totalInvoices: number; totalTaxable: number; totalGst: number }
  inward: Gstr2Invoice[]
}

interface Gstr2ReportScreenProps {
  onClose: () => void;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function monthStart() {
  const d = new Date();
  d.setDate(1);
  return d.toISOString().slice(0, 10);
}

export const Gstr2ReportScreen: React.FC<Gstr2ReportScreenProps> = ({ onClose }) => {
  const [dateFrom, setDateFrom] = useState(monthStart);
  const [dateTo, setDateTo] = useState(todayStr);
  const [data, setData] = useState<Gstr2Response | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['dateFrom', 'dateTo'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await invokeCommand<any>('gstr2_data', { date_from: dateFrom, date_to: dateTo });
      setData(res);
    } catch {}
  };

  const columns = [
    { key: 'supplierName', label: 'Supplier Name', width: 200 },
    { key: 'gstin', label: 'GSTIN', width: 150, align: 'center' as const },
    { key: 'invoiceNo', label: 'Invoice No', width: 120 },
    { key: 'date', label: 'Date', width: 100, align: 'center' as const },
    { key: 'taxableValue', label: 'Taxable Value', width: 120, align: 'right' as const },
    { key: 'cgst', label: 'CGST', width: 100, align: 'right' as const },
    { key: 'sgst', label: 'SGST', width: 100, align: 'right' as const },
    { key: 'igst', label: 'IGST', width: 100, align: 'right' as const },
    { key: 'total', label: 'Total', width: 120, align: 'right' as const },
  ];

  const handleDateKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); load(); }
  };

  const handleGridKeyDown = (e: React.KeyboardEvent) => {
    const rows = data?.inward || [];
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, rows.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)); }
  };

  return (
    <WorkAreaScreenFrame title="GSTR-2 REPORT" appLabel="Marg ERP 9+ — GST > GSTR-2" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)' }}>
        <span>From:</span>
        <input id="dateFrom" value={dateFrom} onChange={e => setDateFrom(e.target.value)} onKeyDown={handleDateKeyDown}
          style={{ width: 110, fontFamily: 'inherit' }} placeholder="YYYY-MM-DD" />
        <span>To:</span>
        <input id="dateTo" value={dateTo} onChange={e => setDateTo(e.target.value)} onKeyDown={handleDateKeyDown}
          style={{ width: 110, fontFamily: 'inherit' }} placeholder="YYYY-MM-DD" />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Load</button>
        {data && (
          <span style={{ marginLeft: 12, fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)' }}>
            {data.summary.totalInvoices} invoices | Taxable: {parseFloat(data.summary.totalTaxable.toFixed(2)).toFixed(2)} | GST: {parseFloat(data.summary.totalGst.toFixed(2)).toFixed(2)}
          </span>
        )}
      </div>

      <div style={{ flex: 1, overflow: 'auto' }} tabIndex={0} onKeyDown={handleGridKeyDown}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Enter a date range and press Load.</div>
        ) : data.inward.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No inward supplies found for the selected period.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={data.inward.map((r, i) => ({
              id: `gstr2-${i}`,
              cells: {
                supplierName: r.supplierName,
                gstin: r.gstin,
                invoiceNo: r.invoiceNo,
                date: r.date,
                taxableValue: parseFloat(r.taxableValue || '0').toFixed(2),
                cgst: parseFloat(r.cgst || '0').toFixed(2),
                sgst: parseFloat(r.sgst || '0').toFixed(2),
                igst: parseFloat(r.igst || '0').toFixed(2),
                total: parseFloat(r.total || '0').toFixed(2),
              },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground="green"
          />
        )}
      </div>

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>↑↓</strong>-Navigate</span>
        <span><strong>Enter</strong>-Load</span>
        <span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
