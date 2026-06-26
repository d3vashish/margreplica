import React from 'react';
import type { CompanyDetails } from '../../types/masters';

interface DashboardScreenProps {
  company: CompanyDetails;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ company }) => {
  const stats = [
    { label: "Today's Sales", value: '₹1,45,280.00', color: 'var(--marg-green-dark)' },
    { label: "Today's Purchase", value: '₹82,450.00', color: 'var(--marg-blue-label)' },
    { label: "Today's Collection", value: '₹95,000.00', color: 'var(--marg-green-mid)' },
    { label: 'Outstanding Recv.', value: '₹18,75,000.00', color: 'var(--marg-red-label)' },
    { label: 'Outstanding Pay.', value: '₹12,45,000.00', color: 'var(--marg-red-negative)' },
    { label: 'Cash in Hand', value: '₹1,25,000.00', color: 'var(--marg-green-dark)' },
  ];

  const recentBills = [
    { no: 'SB-1245', party: 'ABC Medical Store', amount: '₹12,800.00', type: 'Sale' },
    { no: 'SB-1244', party: 'City Health Pharmacy', amount: '₹8,450.00', type: 'Sale' },
    { no: 'PB-892', party: 'Wellness Pharma Pvt Ltd', amount: '₹45,200.00', type: 'Purchase' },
    { no: 'SB-1243', party: 'Sunrise Drugs', amount: '₹6,320.00', type: 'Sale' },
    { no: 'RV-456', party: 'XYZ Pharma House', amount: '₹15,000.00', type: 'Receipt' },
  ];

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--marg-bg-main)',
        padding: 12,
        gap: 12,
        overflow: 'auto',
      }}
    >
      {/* Company welcome banner */}
      <div
        style={{
          background: 'var(--marg-green-dark)',
          color: 'var(--marg-active-text)',
          padding: '10px 16px',
          border: '1px solid #1a3d2e',
        }}
      >
        <div style={{ fontSize: 'var(--marg-font-size-xl)', fontWeight: 'bold' }}>
          {company.name}
        </div>
        <div style={{ fontSize: 'var(--marg-font-size-xs)', opacity: 0.8, marginTop: 2 }}>
          {company.address} | DL: {company.drugLicenseNo}
        </div>
        <div style={{ fontSize: 'var(--marg-font-size-xs)', opacity: 0.8 }}>
          GSTIN: {company.gstin} | F.Y.: {company.financialYear}
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="border-raised"
            style={{
              padding: '8px 12px',
              background: '#f8f6f0',
            }}
          >
            <div style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)' }}>
              {stat.label}
            </div>
            <div
              style={{
                fontSize: 'var(--marg-font-size-lg)',
                fontWeight: 'bold',
                fontFamily: 'var(--marg-font-mono)',
                color: stat.color,
                marginTop: 2,
              }}
            >
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Recent transactions */}
      <div style={{ flex: 1 }}>
        <div
          style={{
            background: 'var(--marg-bg-grid-header)',
            padding: '4px 8px',
            fontWeight: 'bold',
            fontSize: 'var(--marg-font-size-sm)',
            border: '1px solid var(--marg-grid-line)',
            borderBottom: 'none',
          }}
        >
          Recent Transactions
        </div>
        <table className="marg-grid">
          <thead>
            <tr>
              <th style={{ width: 80 }}>Bill No</th>
              <th style={{ width: 220 }}>Party</th>
              <th style={{ width: 80 }}>Type</th>
              <th style={{ width: 120, textAlign: 'right' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {recentBills.map((bill, i) => (
              <tr key={i}>
                <td style={{ fontFamily: 'var(--marg-font-mono)' }}>{bill.no}</td>
                <td>{bill.party}</td>
                <td style={{ textAlign: 'center' }}>{bill.type}</td>
                <td className="col-numeric">{bill.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Hotkey reminders */}
      <div
        style={{
          display: 'flex',
          gap: 16,
          padding: '6px 8px',
          background: '#f0ede4',
          border: '1px solid var(--marg-border-light)',
          fontSize: 'var(--marg-font-size-xs)',
          color: 'var(--marg-text-muted)',
        }}
      >
        <span><strong>Alt+N</strong> Sale Bill</span>
        <span><strong>Alt+P</strong> Purchase</span>
        <span><strong>Alt+V</strong> Voucher</span>
        <span><strong>Ctrl+I</strong> Item Master</span>
        <span><strong>Ctrl+L</strong> Party Master</span>
        <span><strong>F12</strong> Close Screen</span>
      </div>
    </div>
  );
};
