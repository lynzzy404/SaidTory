import React from 'react';
import {
  BarChart3,
  Box,
  ClipboardList,
  FileSpreadsheet,
  Info,
  LayoutGrid,
  LogOut,
  Package,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageId } from '../../types/inventory';
import { APP_INFO } from '../../utils/format';
import { canAccessPage } from '../../utils/rbac';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MAIN_ITEMS: NavItem[] = [{ id: 'dashboard', label: 'Dashboard', icon: LayoutGrid }];

const INVENTORY_ITEMS: NavItem[] = [
  { id: 'barang', label: 'Master Barang', icon: Package },
  { id: 'supplier', label: 'Master Supplier', icon: Truck },
  { id: 'customer', label: 'Master Customer', icon: Users },
  { id: 'penetapan-harga', label: 'Penetapan Harga Jual', icon: Tag },
  { id: 'pembelian', label: 'Transaksi Pembelian', icon: ShoppingCart },
  { id: 'penjualan', label: 'Transaksi Penjualan', icon: ShoppingBag },
  { id: 'laporan-pembelian', label: 'Laporan Pembelian', icon: FileSpreadsheet },
  { id: 'laporan-penjualan', label: 'Laporan Penjualan', icon: BarChart3 },
  { id: 'laporan-stok', label: 'Laporan Stok', icon: ClipboardList },
];

const ACCOUNT_ITEMS: NavItem[] = [{ id: 'info', label: 'Info Aplikasi', icon: Info }];

export function Sidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const { currentUser, activePage, navigate, logout } = useApp();
  if (!currentUser) return null;

  const visibleInventory = INVENTORY_ITEMS.filter((item) =>
    canAccessPage(currentUser.role, item.id),
  );

  const handleSelect = (page: PageId) => {
    navigate(page);
    onCloseMobile();
  };

  const renderNavButton = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = activePage === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleSelect(item.id)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors min-h-[42px] cursor-pointer text-left ${
          isActive
            ? 'bg-[#2d2d2d] text-white font-semibold'
            : 'text-[#a6a6a5] hover:text-white hover:bg-[#2d2d2d]/50'
        }`}
      >
        <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-[#e4f468]' : ''}`} />
        <span className="truncate">{item.label}</span>
      </button>
    );
  };

  const sidebarContent = (
    <div className="h-full bg-[#080804] text-white flex flex-col justify-between px-3.5 py-5 overflow-y-auto">
      <div>
        {/* Brand Logo */}
        <div className="flex items-center justify-between px-1.5 mb-7">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-[#2d2d2d] flex items-center justify-center shrink-0">
              <Box className="w-5 h-5 text-[#bfcf3f]" />
            </div>
            <div>
              <div className="text-[17px] font-bold leading-none tracking-tight text-white">
                {APP_INFO.name}
              </div>
              <div className="text-[10px] text-[#a6a6a5] mt-0.5">v{APP_INFO.version}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu"
            className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center text-[#a6a6a5] hover:text-white hover:bg-[#2d2d2d] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* UTAMA */}
        <div className="mb-5">
          <div className="px-3 mb-2 text-[10px] font-medium uppercase tracking-[0.08em] text-[#a6a6a5]">
            Utama
          </div>
          <div className="space-y-1">{MAIN_ITEMS.map(renderNavButton)}</div>
        </div>

        {/* INVENTORI & DAGANG */}
        <div className="mb-5">
          <div className="px-3 mb-2 text-[10px] font-medium uppercase tracking-[0.08em] text-[#a6a6a5]">
            Inventori & Dagang
          </div>
          <div className="space-y-1">{visibleInventory.map(renderNavButton)}</div>
        </div>

        {/* AKUN */}
        <div className="mb-5">
          <div className="px-3 mb-2 text-[10px] font-medium uppercase tracking-[0.08em] text-[#a6a6a5]">
            Pengaturan
          </div>
          <div className="space-y-1">
            {ACCOUNT_ITEMS.map(renderNavButton)}
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                logout();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#a6a6a5] hover:text-[#fb3b3b] hover:bg-[#2d2d2d]/50 transition-colors min-h-[42px] cursor-pointer text-left"
            >
              <LogOut className="w-[18px] h-[18px] shrink-0" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Promo / Role Switch Card (design.md 4.1) */}
      <div className="rounded-2xl bg-[#e4f468] text-[#080804] p-4 mt-2">
        <div className="w-8 h-8 rounded-xl bg-[#080804] text-[#e4f468] flex items-center justify-center">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <h4 className="mt-3 text-sm font-bold leading-snug">Akses Data Terintegrasi</h4>
        <p className="mt-1 text-[11px] leading-relaxed text-[#080804]/80">
          Role aktif: <span className="font-semibold">{currentUser.roleLabel}</span>. Stok
          tersinkronisasi otomatis.
        </p>
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            logout();
          }}
          className="mt-3 w-full min-h-[36px] rounded-xl bg-white text-[#080804] text-xs font-semibold hover:bg-[#f3f3f2] transition-colors cursor-pointer"
        >
          Ganti Role Pengguna
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[212px] shrink-0 fixed inset-y-0 left-0 z-30 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="fixed inset-0 bg-[#080804]/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

