import { useState } from 'react';
import { CheckCircle2, X, XCircle } from 'lucide-react';
import { LoginView } from './components/auth/LoginView';
import { AccessDenied } from './components/common/AccessDenied';
import { AppInfoView } from './components/common/AppInfoView';
import { DashboardView } from './components/dashboard/DashboardView';
import { Header } from './components/layout/Header';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { Sidebar } from './components/layout/Sidebar';
import { MasterBarangView } from './components/master/MasterBarangView';
import { MasterCustomerView } from './components/master/MasterCustomerView';
import { MasterSupplierView } from './components/master/MasterSupplierView';
import { PurchaseReportView } from './components/reports/PurchaseReportView';
import { SalesReportView } from './components/reports/SalesReportView';
import { StockReportView } from './components/reports/StockReportView';
import { PriceSettingView } from './components/transactions/PriceSettingView';
import { PurchaseView } from './components/transactions/PurchaseView';
import { SaleView } from './components/transactions/SaleView';
import { AppProvider, useApp } from './context/AppContext';
import { APP_INFO } from './utils/format';
import { canAccessPage } from './utils/rbac';

function AppShell() {
  const { currentUser, activePage, toast, dismissToast, navigate } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) {
    return (
      <>
        <LoginView />
        <ToastBanner toast={toast} onDismiss={dismissToast} />
      </>
    );
  }

  const renderPage = () => {
    if (!canAccessPage(currentUser.role, activePage)) {
      return <AccessDenied page={activePage} />;
    }

    switch (activePage) {
      case 'dashboard':
        return <DashboardView />;
      case 'barang':
        return <MasterBarangView />;
      case 'supplier':
        return <MasterSupplierView />;
      case 'customer':
        return <MasterCustomerView />;
      case 'penetapan-harga':
        return <PriceSettingView />;
      case 'pembelian':
        return <PurchaseView />;
      case 'penjualan':
        return <SaleView />;
      case 'laporan-pembelian':
        return <PurchaseReportView />;
      case 'laporan-penjualan':
        return <SalesReportView />;
      case 'laporan-stok':
        return <StockReportView />;
      case 'info':
        return <AppInfoView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f3f2] text-[#080804]">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="lg:pl-[212px] min-h-screen flex flex-col">
        <main className="flex-1 px-4 sm:px-6 py-5 pb-24 md:pb-8 max-w-[1440px] w-full mx-auto">
          <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />
          {renderPage()}
        </main>

        {/* Footer (design.md 4.11 adapted to SaidTory) */}
        <footer className="px-4 sm:px-6 pb-20 md:pb-6 max-w-[1440px] w-full mx-auto no-print">
          <div className="pt-4 border-t border-[#e3e3e3] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#a6a6a5]">
            <span>
              © {new Date().getFullYear()} <strong className="text-[#080804]">{APP_INFO.name}</strong>{' '}
              v{APP_INFO.version} — Application for Inventory & Trading
            </span>
            <div className="flex items-center gap-4">
              <span>
                Author: <strong className="text-[#080804]">{APP_INFO.author}</strong>
              </span>
              <button
                type="button"
                onClick={() => navigate('info')}
                className="text-[#080804] font-semibold hover:text-[#8d9e07] cursor-pointer"
              >
                Info & Hak Akses
              </button>
            </div>
          </div>
        </footer>
      </div>

      <MobileBottomNav />
      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
}

function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: { id: number; type: 'success' | 'error'; message: string } | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const isErr = toast.type === 'error';
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:max-w-md z-50 rounded-2xl px-4 py-3.5 shadow-xl flex items-start gap-3 border ${
        isErr
          ? 'bg-[#fff2f2] border-[#fb3b3b]/30 text-[#fb3b3b]'
          : 'bg-[#080804] border-[#2d2d2d] text-white'
      }`}
    >
      {isErr ? (
        <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#fb3b3b]" />
      ) : (
        <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#e4f468]" />
      )}
      <p className="text-xs sm:text-sm font-medium flex-1 leading-snug">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="opacity-70 hover:opacity-100 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

