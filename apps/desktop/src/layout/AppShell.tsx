import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LeftReportsPanel } from './LeftReportsPanel';
import { RightQuickActions } from './RightQuickActions';
import { CompanyFooter } from './CompanyFooter';
import { StatusBar } from './StatusBar';
import { LoginScreen } from '../modules/auth/LoginScreen';
import { DashboardScreen } from '../modules/books/DashboardScreen';
import { SaleBillListScreen } from '../modules/transactions/SaleBillListScreen';
import { SaleBillEntryScreen } from '../modules/transactions/SaleBillEntryScreen';
import { SaleEntryScreen } from '../modules/transactions/SaleEntryScreen';
import { PurchaseBillListScreen } from '../modules/transactions/PurchaseBillListScreen';
import { PurchaseBillEntryScreen } from '../modules/transactions/PurchaseBillEntryScreen';
import { VoucherListScreen } from '../modules/transactions/VoucherListScreen';
import { VoucherEntryScreen } from '../modules/transactions/VoucherEntryScreen';
import { PaymentVoucherScreen } from '../modules/transactions/PaymentVoucherScreen';
import { ReceiptVoucherScreen } from '../modules/transactions/ReceiptVoucherScreen';
import { ContraVoucherScreen } from '../modules/transactions/ContraVoucherScreen';
import { JournalVoucherScreen } from '../modules/transactions/JournalVoucherScreen';
import { SaleReturnScreen } from '../modules/transactions/SaleReturnScreen';
import { PurchaseReturnScreen } from '../modules/transactions/PurchaseReturnScreen';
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
import { RouteMasterScreen } from '../modules/masters/RouteMasterScreen';
import { SalesmanMasterScreen } from '../modules/masters/SalesmanMasterScreen';
import { GodownMasterScreen } from '../modules/masters/GodownMasterScreen';
import { StockStatusScreen } from '../modules/stocks/StockStatusScreen';
import { StockAdjustmentScreen } from '../modules/stocks/StockAdjustmentScreen';
import { BreakageEntryScreen } from '../modules/stocks/BreakageEntryScreen';
import { StockLedgerScreen } from '../modules/stocks/StockLedgerScreen';
import { ExpiryReportScreen } from '../modules/stocks/ExpiryReportScreen';
import { DailySalesReportScreen } from '../modules/reports/DailySalesReportScreen';
import { PartyWiseSalesScreen } from '../modules/reports/PartyWiseSalesScreen';
import { ItemWiseSalesScreen } from '../modules/reports/ItemWiseSalesScreen';
import { OutstandingReportScreen } from '../modules/reports/OutstandingReportScreen';
import { CashBankBookScreen } from '../modules/reports/CashBankBookScreen';
import { DayBookScreen } from '../modules/reports/DayBookScreen';
import { SlowFastItemsScreen } from '../modules/reports/SlowFastItemsScreen';
import { StockAgingScreen } from '../modules/reports/StockAgingScreen';
import { PurchaseAnalysisScreen } from '../modules/reports/PurchaseAnalysisScreen';
import { FinancialYearScreen } from '../modules/settings/FinancialYearScreen';
import { UserManagementScreen } from '../modules/settings/UserManagementScreen';
import { ImportWizardScreen } from '../modules/settings/ImportWizardScreen';
import { ManufacturerMasterScreen } from '../modules/masters/ManufacturerMasterScreen';
import { SaltGroupMasterScreen } from '../modules/masters/SaltGroupMasterScreen';
import { DrugScheduleMasterScreen } from '../modules/masters/DrugScheduleMasterScreen';
import { EmployeeMasterScreen } from '../modules/masters/EmployeeMasterScreen';
import { TdsRateMasterScreen } from '../modules/masters/TdsRateMasterScreen';
import { Gstr2ReportScreen } from '../modules/gst/Gstr2ReportScreen';
import { ExpiryEntryScreen } from '../modules/stocks/ExpiryEntryScreen';
import { DebitNoteVoucherScreen } from '../modules/transactions/DebitNoteVoucherScreen';
import { CreditNoteVoucherScreen } from '../modules/transactions/CreditNoteVoucherScreen';
import { AssetPurchaseScreen } from '../modules/transactions/AssetPurchaseScreen';
import { SalaryPaymentScreen } from '../modules/transactions/SalaryPaymentScreen';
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
import { KeyboardProvider, useKeyboard } from '../hooks/KeyboardContext';
import { KeyboardEngineProvider } from '../keyboard/KeyboardProvider';
import '../keyboard/keyboard.css';
import type { AppMode } from '../types/keyboard';
import { createNativeMenu } from '../nativeMenu';

type ScreenId =
  | 'dashboard'
  | 'sale-entry'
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
  | 'daily-sales-report'
  | 'party-wise-sales'
  | 'item-wise-sales'
  | 'outstanding-report'
  | 'cash-bank-book-report'
  | 'day-book'
  | 'sale-analysis'
  | 'purchase-analysis'
  | 'sale-register'
  | 'purchase-register'
  | 'cash-bank-book'
  | 'slow-fast-items'
  | 'stock-aging'
  | 'purchase-analysis'
  | 'company-setup'
  | 'item-master'
  | 'ledger-master'
  | 'doctor-master'
  | 'route-master'
  | 'salesman-master'
  | 'godown-rack'
  | 'manufacturer-master'
  | 'salt-group-master'
  | 'drug-schedule-master'
  | 'employee-master'
  | 'tds-rate-master'
  | 'payment-voucher'
  | 'receipt-voucher'
  | 'contra-voucher'
  | 'journal-voucher'
  | 'sale-return'
  | 'purchase-return'
  | 'stock-status'
  | 'stock-adj'
  | 'breakage-entry'
  | 'expiry-entry'
  | 'gstr2'
  | 'debit-note-voucher'
  | 'credit-note-voucher'
  | 'asset-purchase'
  | 'salary-payment'
  | 'stock-ledger'
  | 'expiry-report'
  | 'financial-year'
  | 'user-management'
  | 'data-import'
  | null;

interface UserInfo {
  id: number;
  username: string;
  name: string;
  role: string;
}

export const AppShell: React.FC = () => {
  return (
    <KeyboardEngineProvider>
      <KeyboardProvider>
        <AppShellInner />
      </KeyboardProvider>
    </KeyboardEngineProvider>
  );
};

const AppShellInner: React.FC = () => {
  const keyboard = useKeyboard();
  const [user, setUser] = useState<UserInfo | null>(() => {
    const saved = localStorage.getItem('marg_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeScreen, setActiveScreen] = useState<ScreenId>('dashboard');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showSearchPopup, setShowSearchPopup] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [saleBillFormId, setSaleBillFormId] = useState<number | undefined>(undefined);
  const [purchaseBillFormId, setPurchaseBillFormId] = useState<number | undefined>(undefined);
  const [voucherFormId, setVoucherFormId] = useState<number | undefined>(undefined);
  const [screenMode, setScreenMode] = useState<AppMode>('NAVIGATE');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleLogin = useCallback((token: string, userInfo: UserInfo) => {
    setUser(userInfo);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('marg_token');
    localStorage.removeItem('marg_refresh_token');
    localStorage.removeItem('marg_user');
    setUser(null);
    setActiveScreen('dashboard');
  }, []);
  const actionRef = useRef<(action: string) => void>(() => {});

  useEffect(() => {
    createNativeMenu(menuBarItems, actionRef);
    
    // Load Company Settings from Database on Startup
    import('../lib/api').then(({ api }) => {
      api.company.get().then(settings => {
        if (settings) {
          Object.assign(companyInfo, settings);
          // Force a re-render of AppShell so the Dashboard and Footer show the DB values
          setRefreshKey(Date.now());
        }
      }).catch(err => {
        console.warn('Could not load company settings from db, falling back to defaults:', err);
      });
    });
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
          setActiveScreen('daily-sales-report');
          break;
        case 'daily-purchase':
        case 'daily-working':
          setActiveScreen('daily-working');
          break;
        case 'party-wise-sale':
        case 'party-wise-sales':
          setActiveScreen('party-wise-sales');
          break;
        case 'item-wise-sale':
        case 'item-wise-sales':
          setActiveScreen('item-wise-sales');
          break;
        case 'outstanding':
        case 'outstanding-report':
          setActiveScreen('outstanding-report');
          break;
        case 'sales-report':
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
          setActiveScreen('cash-bank-book-report');
          break;
        case 'day-book':
          setActiveScreen('day-book');
          break;
        case 'item-master':
          setActiveScreen('item-master');
          break;
        case 'party-master':
          setActiveScreen('ledger-master');
          break;
        case 'company-master':
          setActiveScreen('manufacturer-master');
          break;
        case 'company-setup':
          setActiveScreen('company-setup');
          break;
        case 'doctor-master':
          setActiveScreen('doctor-master');
          break;
        case 'route-master':
          setActiveScreen('route-master');
          break;
        case 'salesman-master':
          setActiveScreen('salesman-master');
          break;
        case 'godown-rack':
          setActiveScreen('godown-rack');
          break;
        case 'payment-voucher':
          setActiveScreen('payment-voucher');
          break;
        case 'receipt-voucher':
          setActiveScreen('receipt-voucher');
          break;
        case 'contra-voucher':
          setActiveScreen('contra-voucher');
          break;
        case 'journal-voucher':
          setActiveScreen('journal-voucher');
          break;
        case 'sale-return':
          setActiveScreen('sale-return');
          break;
        case 'purchase-return':
          setActiveScreen('purchase-return');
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
        case 'debit-note':
          setActiveScreen('purchase-return');
          break;
        case 'credit-note':
          setActiveScreen('sale-return');
          break;
        case 'financial-year':
          setActiveScreen('financial-year');
          break;
        case 'user-management':
          setActiveScreen('user-management');
          break;
        case 'data-import':
        case 'import-data':
          setActiveScreen('data-import');
          break;
        default:
          setStatusMessage(`${action} — Feature available in later phase`);
          break;
      }
    },
    []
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
  }, []);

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
        key: 'c',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('company-setup'),
        description: 'Open Company Setup',
      }),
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
        key: 's',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('stock-status'),
        description: 'Stock Status',
      }),
      keyboard.registerHotkey({
        key: 'g',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('gstr1'),
        description: 'GSTR-1',
      }),
      keyboard.registerHotkey({
        key: 't',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('trial-balance'),
        description: 'Trial Balance',
      }),
      keyboard.registerHotkey({
        key: 'r',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('daily-sales-report'),
        description: 'Daily Sales Report',
      }),
      keyboard.registerHotkey({
        key: 'd',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('day-book'),
        description: 'Day Book',
      }),
      keyboard.registerHotkey({
        key: 'b',
        modifiers: ['alt'],
        scope: ['shell', 'grid'],
        action: () => handleAction('breakage-entry'),
        description: 'Breakage Entry',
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
        key: 'g',
        modifiers: ['ctrl'],
        scope: ['shell', 'grid'],
        action: () => handleAction('godown-rack'),
        description: 'Godown Master',
      }),
      keyboard.registerHotkey({
        key: 'r',
        modifiers: ['ctrl'],
        scope: ['shell', 'grid'],
        action: () => handleAction('route-master'),
        description: 'Route Master',
      }),
      keyboard.registerHotkey({
        key: 'e',
        modifiers: ['ctrl'],
        scope: ['shell', 'grid'],
        action: () => handleAction('expiry-entry'),
        description: 'Expiry Entry',
      }),
      keyboard.registerHotkey({
        key: 'o',
        modifiers: ['ctrl'],
        scope: ['shell', 'grid'],
        action: () => handleAction('outstanding-report'),
        description: 'Outstanding Report',
      }),
      keyboard.registerHotkey({
        key: 'h',
        modifiers: ['ctrl'],
        scope: ['shell', 'grid'],
        action: () => handleAction('employee-master'),
        description: 'Employee Master',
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
  }, [handleAction, closeScreen]);

  const renderScreen = () => {
    switch (activeScreen) {
      case 'sale-entry':
        return <SaleEntryScreen onClose={closeScreen} />;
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
      case 'payment-voucher':
        return <PaymentVoucherScreen onClose={closeScreen} />;
      case 'receipt-voucher':
        return <ReceiptVoucherScreen onClose={closeScreen} />;
      case 'contra-voucher':
        return <ContraVoucherScreen onClose={closeScreen} />;
      case 'journal-voucher':
        return <JournalVoucherScreen onClose={closeScreen} />;
      case 'sale-return':
        return <SaleReturnScreen onClose={closeScreen} />;
      case 'purchase-return':
        return <PurchaseReturnScreen onClose={closeScreen} />;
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
      case 'route-master':
        return <RouteMasterScreen onClose={closeScreen} />;
      case 'salesman-master':
        return <SalesmanMasterScreen onClose={closeScreen} />;
      case 'godown-rack':
        return <GodownMasterScreen onClose={closeScreen} />;
      case 'manufacturer-master':
        return <ManufacturerMasterScreen onClose={closeScreen} />;
      case 'salt-group-master':
        return <SaltGroupMasterScreen onClose={closeScreen} />;
      case 'drug-schedule-master':
        return <DrugScheduleMasterScreen onClose={closeScreen} />;
      case 'employee-master':
        return <EmployeeMasterScreen onClose={closeScreen} />;
      case 'tds-rate-master':
        return <TdsRateMasterScreen onClose={closeScreen} />;
      case 'stock-status':
        return <StockStatusScreen onClose={closeScreen} />;
      case 'stock-adj':
        return <StockAdjustmentScreen onClose={closeScreen} />;
      case 'breakage-entry':
        return <BreakageEntryScreen onClose={closeScreen} />;
      case 'expiry-entry':
        return <ExpiryEntryScreen onClose={closeScreen} />;
      case 'gstr2':
        return <Gstr2ReportScreen onClose={closeScreen} />;
      case 'debit-note-voucher':
        return <DebitNoteVoucherScreen onClose={closeScreen} />;
      case 'credit-note-voucher':
        return <CreditNoteVoucherScreen onClose={closeScreen} />;
      case 'asset-purchase':
        return <AssetPurchaseScreen onClose={closeScreen} />;
      case 'salary-payment':
        return <SalaryPaymentScreen onClose={closeScreen} />;
      case 'stock-ledger':
        return <StockLedgerScreen onClose={closeScreen} />;
      case 'expiry-report':
        return <ExpiryReportScreen onClose={closeScreen} />;
      case 'daily-sales-report':
        return <DailySalesReportScreen onClose={closeScreen} />;
      case 'party-wise-sales':
        return <PartyWiseSalesScreen onClose={closeScreen} />;
      case 'item-wise-sales':
        return <ItemWiseSalesScreen onClose={closeScreen} />;
      case 'outstanding-report':
        return <OutstandingReportScreen onClose={closeScreen} />;
      case 'cash-bank-book-report':
        return <CashBankBookScreen onClose={closeScreen} />;
      case 'day-book':
        return <DayBookScreen onClose={closeScreen} />;
      case 'slow-fast-items':
        return <SlowFastItemsScreen onClose={closeScreen} />;
      case 'stock-aging':
        return <StockAgingScreen onClose={closeScreen} />;
      case 'purchase-analysis':
        return <PurchaseAnalysisScreen onClose={closeScreen} />;
      case 'financial-year':
        return <FinancialYearScreen onClose={closeScreen} />;
      case 'user-management':
        return <UserManagementScreen onClose={closeScreen} />;
      case 'data-import':
        return <ImportWizardScreen onClose={closeScreen} />;
      case 'dashboard':
      default:
        return <DashboardScreen company={companyInfo} />;
    }
  };

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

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
        <span style={{ color: 'var(--marg-text-muted)' }}>|</span>
        <span style={{ color: 'var(--marg-green-dark)', fontWeight: 'bold' }}>
          User: {user.name} ({user.role})
        </span>
        <span
          onClick={handleLogout}
          style={{ color: 'var(--marg-red-label)', cursor: 'pointer', fontWeight: 'bold', marginLeft: 'auto' }}
        >
          [Logout]
        </span>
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
