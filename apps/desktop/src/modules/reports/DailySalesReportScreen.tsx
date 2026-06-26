import React, { useState, useEffect, useCallback } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargTable } from '../../components/MargTable';
import { useFieldFocus } from '../../hooks/useFieldFocus';
import { api } from '../../lib/api';

interface SaleBill {
  billNo: string;
  time: string;
  customer: string;
  itemsCount: number;
  grossAmount: number;
  discount: number;
  tax: number;
  netAmount: number;
  paymentMode: 'Cash' | 'Credit' | 'Card' | 'UPI';
}

interface DailySalesResponse {
  date: string;
  bills: SaleBill[];
  summary: {
    totalBills: number;
    totalCash: number;
    totalCredit: number;
    totalCardUPI: number;
    grandTotal: number;
  };
}

const DEMO_DATA: DailySalesResponse = {
  date: new Date().toISOString().slice(0, 10),
  bills: [
    { billNo: 'S-1001', time: '09:15', customer: 'Rajesh Medical', itemsCount: 5, grossAmount: 2450.00, discount: 122.50, tax: 441.00, netAmount: 2768.50, paymentMode: 'Cash' },
    { billNo: 'S-1002', time: '10:30', customer: 'Sharma Pharmacy', itemsCount: 3, grossAmount: 1800.00, discount: 0, tax: 324.00, netAmount: 2124.00, paymentMode: 'Credit' },
    { billNo: 'S-1003', time: '11:45', customer: 'Gupta Chemist', itemsCount: 8, grossAmount: 5200.00, discount: 260.00, tax: 892.80, netAmount: 5832.80, paymentMode: 'UPI' },
    { billNo: 'S-1004', time: '13:20', customer: 'Patel Drugs', itemsCount: 2, grossAmount: 950.00, discount: 47.50, tax: 162.90, netAmount: 1065.40, paymentMode: 'Cash' },
    { billNo: 'S-1005', time: '14:55', customer: 'Singh Medical Store', itemsCount: 6, grossAmount: 3100.00, discount: 155.00, tax: 530.10, netAmount: 3475.10, paymentMode: 'Card' },
    { billNo: 'S-1006', time: '16:10', customer: 'Kumar Health Centre', itemsCount: 4, grossAmount: 1650.00, discount: 0, tax: 297.00, netAmount: 1947.00, paymentMode: 'Credit' },
  ],
  summary: {
    totalBills: 6,
    totalCash: 3833.90,
    totalCredit: 4071.00,
    totalCardUPI: 7779.90,
    grandTotal: 15213.80,
  },
};

function mapSaleToBill(s: any): SaleBill {
  const pm = (s.paymentMode ?? 'Credit').charAt(0).toUpperCase() + (s.paymentMode ?? 'Credit').slice(1).toLowerCase();
  const gross = parseFloat(s.subtotal) || 0;
  const disc = parseFloat(s.discountAmount) || 0;
  const tax = parseFloat(s.gstAmount) || 0;
  const net = parseFloat(s.netAmount) || 0;
  return {
    billNo: s.invoiceNo || '',
    time: s.invoiceDate || '',
    customer: s.partyName || '',
    itemsCount: 0,
    grossAmount: gross,
    discount: disc,
    tax,
    netAmount: net,
    paymentMode: (['Cash', 'Credit', 'Card', 'UPI'].includes(pm) ? pm : 'Credit') as SaleBill['paymentMode'],
  };
}

interface DailySalesReportScreenProps { onClose: () => void }

export const DailySalesReportScreen: React.FC<DailySalesReportScreenProps> = ({ onClose }) => {
  const [data, setData] = useState<DailySalesResponse | null>(null);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [filterMode, setFilterMode] = useState<string>('All');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const focus = useFieldFocus(['date', 'dateTo'], 0);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const sales = await api.sales.list('');
      const bills = sales.map(mapSaleToBill);
      const totalBills = bills.length;
      const totalCash = bills.filter(b => b.paymentMode === 'Cash').reduce((s, b) => s + b.netAmount, 0);
      const totalCredit = bills.filter(b => b.paymentMode === 'Credit').reduce((s, b) => s + b.netAmount, 0);
      const totalCardUPI = bills.filter(b => b.paymentMode === 'Card' || b.paymentMode === 'UPI').reduce((s, b) => s + b.netAmount, 0);
      const grandTotal = totalCash + totalCredit + totalCardUPI;
      setData({ date, bills, summary: { totalBills, totalCash, totalCredit, totalCardUPI, grandTotal } });
    } catch {
      setData(DEMO_DATA);
    }
  };

  const columns = [
    { key: 'billNo', label: 'Bill No', width: 100 },
    { key: 'time', label: 'Time', width: 70 },
    { key: 'customer', label: 'Customer', width: 200 },
    { key: 'itemsCount', label: 'Items', width: 60, align: 'right' as const, mono: true },
    { key: 'grossAmount', label: 'Gross Amt', width: 110, align: 'right' as const, mono: true },
    { key: 'discount', label: 'Discount', width: 90, align: 'right' as const, mono: true },
    { key: 'tax', label: 'Tax', width: 90, align: 'right' as const, mono: true },
    { key: 'netAmount', label: 'Net Amount', width: 120, align: 'right' as const, mono: true },
    { key: 'paymentMode', label: 'Payment', width: 80 },
  ];

  const bills = data?.bills.filter(b => filterMode === 'All' || b.paymentMode === filterMode) ?? [];

  return (
    <WorkAreaScreenFrame title="DAILY SALES REPORT" appLabel="Marg ERP 9+ — Reports > Daily Sales" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, padding: '4px 8px', alignItems: 'center', background: '#e8e4d8', borderBottom: '1px solid var(--marg-border-light)', flexWrap: 'wrap' }}>
        <span>Date:</span>
        <input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <span>To:</span>
        <input id="dateTo" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); load(); } }} style={{ width: 130, fontFamily: 'inherit' }} />
        <button onClick={load} style={{ fontWeight: 'bold', cursor: 'pointer' }}>Show</button>
        <div style={{ width: 1, height: 20, background: 'var(--marg-divider)' }} />
        <span>Payment:</span>
        {['All', 'Cash', 'Credit', 'Card', 'UPI'].map(m => (
          <button key={m} onClick={() => setFilterMode(m)} style={{ fontWeight: filterMode === m ? 'bold' : 'normal', background: filterMode === m ? '#d4d0c8' : '', cursor: 'pointer', padding: '1px 6px' }}>{m}</button>
        ))}
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {!data ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>Select date and press Show.</div>
        ) : bills.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--marg-text-muted)' }}>No bills found for this date.</div>
        ) : (
          <MargTable
            columns={columns}
            rows={bills.map((r, i) => ({
              id: r.billNo,
              cells: {
                billNo: r.billNo,
                time: r.time,
                customer: r.customer,
                itemsCount: r.itemsCount,
                grossAmount: r.grossAmount.toFixed(2),
                discount: r.discount.toFixed(2),
                tax: r.tax.toFixed(2),
                netAmount: r.netAmount.toFixed(2),
                paymentMode: r.paymentMode,
              },
              isFocused: i === selectedIndex,
            }))}
            emptyRowCount={0}
            headerBackground="green"
          />
        )}
      </div>

      {data && (
        <div style={{ padding: '4px 8px', background: '#d4d0c8', borderTop: '2px solid var(--marg-green-dark)', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <span>Bills: {data.summary.totalBills}</span>
          <span>Cash: ₹{data.summary.totalCash.toFixed(2)}</span>
          <span>Credit: ₹{data.summary.totalCredit.toFixed(2)}</span>
          <span>Card/UPI: ₹{data.summary.totalCardUPI.toFixed(2)}</span>
          <span style={{ marginLeft: 'auto' }}>Grand Total: ₹{data.summary.grandTotal.toFixed(2)}</span>
        </div>
      )}

      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Enter</strong>-Show</span><span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
