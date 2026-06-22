import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LeftReportsPanel } from './LeftReportsPanel';
import { RightQuickActions } from './RightQuickActions';
import { CompanyFooter } from './CompanyFooter';
import { StatusBar } from './StatusBar';
import { DashboardScreen } from '../modules/books/DashboardScreen';
import { SaleBillListScreen } from '../modules/transactions/SaleBillListScreen';
import { SaleBillEntryScreen } from '../modules/transactions/SaleBillEntryScreen';
import { PurchaseBillListScreen } from '../modules/transactions/PurchaseBillListScreen';
import { PurchaseBillEntryScreen } from '../modules/transactions/PurchaseBillEntryScreen';
import { VoucherListScreen } from '../modules/transactions/VoucherListScreen';
import { VoucherEntryScreen } from '../modules/transactions/VoucherEntryScreen';
import { GstRegisterScreen } from '../modules/gst/GstRegisterScreen';
import { Gstr1ReportScreen } from '../modules/gst/Gstr1ReportScreen';
import { Gstr3bReportScreen } from '../modules/gst/Gstr3bReportScreen';
import { TrialBalanceScreen } from '../modules/books/TrialBalanceScreen';
import { ProfitLossScreen } from '../modules/books/ProfitLossScreen';
import { BalanceSheetScreen } from '../modules/books/BalanceSheetScreen';
import { DailyWorkingScreen } from '../modules/books/DailyWorkingScreen';
import { AnalysisScreen } from '../modules/books/AnalysisScreen';
import { RegisterScreen } from '../modules/books/RegisterScreen';
import { CompanySetupScreen } from '../modules/masters/CompanySetupScreen';
import { ItemMasterScreen } from '../modules/masters/ItemMasterScreen';
import { LedgerMasterScreen } from '../modules/masters/LedgerMasterScreen';
import { DoctorMasterScreen } from '../modules/masters/DoctorMasterScreen';
import { StockStatusScreen } from '../modules/stocks/StockStatusScreen';
import { StockAdjustmentScreen } from '../modules/stocks/StockAdjustmentScreen';
import { StockLedgerScreen } from '../modules/stocks/StockLedgerScreen';
import { ExpiryReportScreen } from '../modules/stocks/ExpiryReportScreen';
import { SaveDialog } from '../components/SaveDialog';
import { SearchPopup } from '../components/SearchPopup';
import { menuBarItems } from '../data/demoMenus';
import {
  companyInfo,
  quickActions,
  recentReports,
} from '../data/demoShell';
import { demoItems } from '../data/demoMasters';
import { GLOBAL_KEY_MAP } from '../data/keyMap';
import { useMargKeyboard } from '../hooks/useMargKeyboard';
import type { AppMode } from '../types/keyboard';
import { createNativeMenu } from '../nativeMenu';

type ScreenId =
  | 'dashboard'
  | 'sale-entry'
  | 'sale-bill-list'
  | 'sale-bill-form'
  | 'purchase-bill-list'
  | 'purchase-bill-form'
  | 'voucher-list'
  | 'voucher-form'
  | 'balance-sheet'
  | 'gst-register'
  | 'gstr1'
  | 'gstr3b'
  | 'trial-balance'
  | 'profit-loss'
  | 'balance-sheet'
  | 'daily-working'
  | 'daily-sales'
  | 'daily-purchase'
  | 'sale-analysis'
  | 'purchase-analysis'
  | 'sale-register'
  | 'purchase-register'
  | 'cash-bank-book'
  | 'company-setup'
  | 'item-master'
  | 'ledger-master'
  | 'doctor-master'
  | 'stock-status'
  | 'stock-adj'
  | 'stock-ledger'
  | 'expiry-report'
  | null;

export const AppShell: React.FC = () => {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('dashboard');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showSearchPopup, setShowSearchPopup] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [saleBillFormId, setSaleBillFormId] = useState<number | undefined>(undefined);
  const [purchaseBillFormId, setPurchaseBillFormId] = useState<number | undefined>(undefined);
  const [voucherFormId, setVoucherFormId] = useState<number | undefined>(undefined);
  const [screenMode, setScreenMode] = useState<AppMode>('NAVIGATE');

  const keyboard = useMargKeyboard('shell');
  const actionRef = useRef<(action: string) => void>(() => {});

  useEffect(() => {
    createNativeMenu(menuBarItems, actionRef);
  }, []);

  useEffect(() => {
    if (statusMessage) {
      const timer = setTimeout(() => setStatusMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [statusMessage]);

  const handleAction = useCallback(
    (action: string) => {
      switch (action) {
        case 'sale-entry':
          setActiveScreen('sale-bill-list');
          break;
        case 'purchase-entry':
          setActiveScreen('purchase-bill-list');
          break;
        case 'voucher-entry':
          setActiveScreen('voucher-list');
          break;
        case 'balance-sheet':
          setActiveScreen('balance-sheet');
          break;
        case 'gst-returns':
        case 'gst-register':
          setActiveScreen('gst-register');
          break;
        case 'gstr1':
          setActiveScreen('gstr1');
          break;
        case 'gstr3b':
          setActiveScreen('gstr3b');
          break;
        case 'trial-balance':
          setActiveScreen('trial-balance');
          break;
        case 'profit-loss':
          setActiveScreen('profit-loss');
          break;
        case 'daily-sales':
        case 'daily-purchase':
        case 'daily-working':
          setActiveScreen('daily-working');
          break;
        case 'sales-report':
        case 'item-wise-sale':
        case 'party-wise-sale':
        case 'sale-analysis':
          setActiveScreen('sale-analysis');
          break;
        case 'purchase-report':
        case 'purchase-analysis':
          setActiveScreen('purchase-analysis');
          break;
        case 'sales-book':
        case 'sale-register':
          setActiveScreen('sale-register');
          break;
        case 'purchase-book':
        case 'purchase-register':
          setActiveScreen('purchase-register');
          break;
        case 'cash-book':
        case 'bank-book':
        case 'cash-bank-book':
        case 'day-book':
        case 'ledger-book':
          setActiveScreen('cash-bank-book');
          break;
        case 'item-master':
          setActiveScreen('item-master');
          break;
        case 'party-master':
          setActiveScreen('ledger-master');
          break;
        case 'company-setup':
          setActiveScreen('company-setup');
          break;
        case 'doctor-master':
          setActiveScreen('doctor-master');
          break;
        case 'batch-wise':
        case 'stock-summary':
          setActiveScreen('stock-status');
          break;
        case 'stock-correction':
          setActiveScreen('stock-adj');
          break;
        case 'item-ledger':
          setActiveScreen('stock-ledger');
          break;
        case 'expiry-report':
          setActiveScreen('expiry-report');
          break;
        default:
          setStatusMessage(`${action} — Feature available in later phase`);
          break;
      }
    },
    [keyboard]
  );

  actionRef.current = handleAction;

  useEffect(() => {
    if (!activeScreen) return
    const raf = requestAnimationFrame(() => {
      const firstInput = document.querySelector<HTMLInputElement>(
        '.marg-input-group input, input[type="text"]'
      )
      if (firstInput) {
        firstInput.focus()
      } else {
        const firstInteractive = document.querySelector<HTMLElement>(
          'button, [tabindex="0"], .marg-grid'
        )
        firstInteractive?.focus()
      }
    })
    return () => cancelAnimationFrame(raf)
  }, [activeScreen])

  const openSaleForm = useCallback((id?: number) => {
    setSaleBillFormId(id);
    setActiveScreen('sale-bill-form');
  }, []);

  const closeSaleForm = useCallback(() => {
    setSaleBillFormId(undefined);
    setActiveScreen('sale-bill-list');
  }, []);

  const openPurchaseForm = useCallback((id?: number) => {
    setPurchaseBillFormId(id);
    setActiveScreen('purchase-bill-form');
  }, []);

  const closePurchaseForm = useCallback(() => {
    setPurchaseBillFormId(undefined);
    setActiveScreen('purchase-bill-list');
  }, []);

  const openVoucherForm = useCallback((id?: number) => {
    setVoucherFormId(id);
    setActiveScreen('voucher-form');
  }, []);

  const closeVoucherForm = useCallback(() => {
    setVoucherFormId(undefined);
    setActiveScreen('voucher-list');
  }, []);

  const closeScreen = useCallback(() => {
    setActiveScreen('dashboard');
    keyboard.popScope();
  }, [keyboard]);

  useEffect(() => {
    const unregisters: (() => void)[] = [];

    // Register global F-key hotkeys from keyMap
    for (const hk of GLOBAL_KEY_MAP) {
      if (hk.action === 'close') {
        unregisters.push(
          keyboard.registerHotkey({
            key: hk.key,
            scope: hk.scope,
            action: closeScreen,
            description: hk.description,
          })
        );
      } else {
        unregisters.push(
          keyboard.registerHotkey({
            key: hk.key,
            scope: hk.scope,
            action: () => handleAction(hk.action),
            description: hk.description,
          })
        );
      }
    }

    // Existing Alt/Ctrl hotkeys
    unregisters.push(
      keyboard.registerHotkey({
        key: 'n',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('sale-entry'),
        description: 'Open Sale Entry',
      }),
      keyboard.registerHotkey({
        key: 'p',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('purchase-entry'),
        description: 'Open Purchase Entry',
      }),
      keyboard.registerHotkey({
        key: 'v',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('voucher-entry'),
        description: 'Open Voucher Entry',
      }),
      keyboard.registerHotkey({
        key: 'i',
        modifiers: ['ctrl'],
        scope: ['shell', 'grid'],
        action: () => handleAction('item-master'),
        description: 'Item Master',
      }),
      keyboard.registerHotkey({
        key: 'l',
        modifiers: ['ctrl'],
        scope: ['shell', 'grid'],
        action: () => handleAction('party-master'),
        description: 'Ledger Master',
      }),
      keyboard.registerHotkey({
        key: 'w',
        modifiers: ['ctrl'],
        scope: 'grid',
        action: () => {
          keyboard.saveFocus();
          keyboard.pushScope('dialog');
          setShowSaveDialog(true);
        },
        description: 'Save Dialog',
      }),
      keyboard.registerHotkey({
        key: 'F4',
        scope: 'grid',
        action: () => {
          keyboard.saveFocus();
          keyboard.pushScope('popup');
          setShowSearchPopup(true);
        },
        description: 'Search Popup',
      })
    );

    // Escape handlers for popup and dialog scopes
    unregisters.push(
      keyboard.registerHotkey({
        key: 'Escape',
        scope: 'popup',
        action: () => {
          setShowSearchPopup(false);
          keyboard.popScope();
          keyboard.restoreFocus();
        },
        description: 'Close Popup',
      }),
      keyboard.registerHotkey({
        key: 'Escape',
        scope: 'dialog',
        action: () => {
          setShowSaveDialog(false);
          keyboard.popScope();
          keyboard.restoreFocus();
        },
        description: 'Close Dialog',
      })
    );

    return () => unregisters.forEach((unreg) => unreg());
  }, [keyboard, handleAction, closeScreen]);

  const renderScreen = () => {
    switch (activeScreen) {
      case 'sale-bill-list':
        return <SaleBillListScreen onClose={closeScreen} onNew={() => openSaleForm()} onEdit={(id) => openSaleForm(id)} />;
      case 'sale-bill-form':
        return <SaleBillEntryScreen onClose={closeSaleForm} billId={saleBillFormId} onModeChange={setScreenMode} />;
      case 'purchase-bill-list':
        return <PurchaseBillListScreen onClose={closeScreen} onNew={() => openPurchaseForm()} onEdit={(id) => openPurchaseForm(id)} />;
      case 'purchase-bill-form':
        return <PurchaseBillEntryScreen onClose={closePurchaseForm} billId={purchaseBillFormId} />;
      case 'voucher-list':
        return <VoucherListScreen onClose={closeScreen} onNew={() => openVoucherForm()} onEdit={(id) => openVoucherForm(id)} />;
      case 'voucher-form':
        return <VoucherEntryScreen onClose={closeVoucherForm} voucherId={voucherFormId} />;
      case 'balance-sheet':
        return <BalanceSheetScreen onClose={closeScreen} />;
      case 'trial-balance':
        return <TrialBalanceScreen onClose={closeScreen} />;
      case 'profit-loss':
        return <ProfitLossScreen onClose={closeScreen} />;
      case 'daily-working':
        return <DailyWorkingScreen onClose={closeScreen} />;
      case 'sale-analysis':
        return <AnalysisScreen onClose={closeScreen} title="SALE ANALYSIS" endpoint="/reports/sale-analysis" appLabel="Marg ERP 9+ — Reports > Sale Analysis" headerColor="green" />;
      case 'purchase-analysis':
        return <AnalysisScreen onClose={closeScreen} title="PURCHASE ANALYSIS" endpoint="/reports/purchase-analysis" appLabel="Marg ERP 9+ — Reports > Purchase Analysis" headerColor="blue" />;
      case 'sale-register':
        return <RegisterScreen onClose={closeScreen} title="SALE REGISTER" endpoint="/reports/sale-register" appLabel="Marg ERP 9+ — Accounts > Sale Register" headerColor="green" />;
      case 'purchase-register':
        return <RegisterScreen onClose={closeScreen} title="PURCHASE REGISTER" endpoint="/reports/purchase-register" appLabel="Marg ERP 9+ — Accounts > Purchase Register" headerColor="blue" />;
      case 'gst-register':
        return <GstRegisterScreen onClose={closeScreen} />;
      case 'gstr1':
        return <Gstr1ReportScreen onClose={closeScreen} />;
      case 'gstr3b':
        return <Gstr3bReportScreen onClose={closeScreen} />;
      case 'company-setup':
        return <CompanySetupScreen onClose={closeScreen} />;
      case 'item-master':
        return <ItemMasterScreen onClose={closeScreen} />;
      case 'ledger-master':
        return <LedgerMasterScreen onClose={closeScreen} />;
      case 'doctor-master':
        return <DoctorMasterScreen onClose={closeScreen} />;
      case 'stock-status':
        return <StockStatusScreen onClose={closeScreen} />;
      case 'stock-adj':
        return <StockAdjustmentScreen onClose={closeScreen} />;
      case 'stock-ledger':
        return <StockLedgerScreen onClose={closeScreen} />;
      case 'expiry-report':
        return <ExpiryReportScreen onClose={closeScreen} />;
      case 'dashboard':
      default:
        return <DashboardScreen company={companyInfo} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Support/action strip */}
      <div
        style={{
          height: 22,
          background: '#e8e4d8',
          borderBottom: '1px solid var(--marg-border-light)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 8px',
          fontSize: 'var(--marg-font-size-xs)',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <span style={{ color: 'var(--marg-blue-label)', fontWeight: 'bold' }}>
          ☎ Support: 1800-123-4567
        </span>
        <span style={{ color: 'var(--marg-text-muted)' }}>|</span>
        <span style={{ color: 'var(--marg-text-muted)' }}>Version: 9.2.1 Build 2025.06</span>
        {statusMessage && (
          <>
            <span style={{ color: 'var(--marg-text-muted)' }}>|</span>
            <span
              style={{
                color: 'var(--marg-red-label)',
                fontWeight: 'bold',
                animation: 'marg-fade-in 0.2s ease-out',
              }}
            >
              ⚡ {statusMessage}
            </span>
          </>
        )}
      </div>

      {/* Main content area */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left panel */}
        <LeftReportsPanel reports={recentReports} onReportClick={handleAction} />

        {/* Work area */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {renderScreen()}
        </div>

        {/* Right panel */}
        <RightQuickActions actions={quickActions} onAction={handleAction} />
      </div>

      {/* Company footer */}
      <CompanyFooter company={companyInfo} />

      {/* Status bar */}
      <StatusBar mode={screenMode} activeScope={keyboard.activeScope} />

      {/* Save dialog */}
      {showSaveDialog && (
        <SaveDialog
          onSave={() => {
            setShowSaveDialog(false);
            keyboard.popScope();
            keyboard.restoreFocus();
            setStatusMessage('Bill saved successfully!');
          }}
          onPrint={() => {
            setShowSaveDialog(false);
            keyboard.popScope();
            keyboard.restoreFocus();
            setStatusMessage('Print — Feature available in later phase');
          }}
          onNo={() => {
            setShowSaveDialog(false);
            keyboard.popScope();
            keyboard.restoreFocus();
          }}
          onExit={() => {
            setShowSaveDialog(false);
            keyboard.popScope();
            keyboard.restoreFocus();
            closeScreen();
          }}
        />
      )}

      {/* Search popup */}
      {showSearchPopup && (
        <div className="marg-dialog-overlay" onClick={() => {
          setShowSearchPopup(false);
          keyboard.popScope();
          keyboard.restoreFocus();
        }}>
          <div onClick={(e) => e.stopPropagation()}>
            <SearchPopup
              title="Search Item"
              items={demoItems}
              onSelect={(item) => {
                setShowSearchPopup(false);
                keyboard.popScope();
                keyboard.restoreFocus();
                setStatusMessage(`Selected: ${item.name}`);
              }}
              onClose={() => {
                setShowSearchPopup(false);
                keyboard.popScope();
                keyboard.restoreFocus();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
