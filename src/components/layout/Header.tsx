import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  ChevronDown,
  Info,
  LogOut,
  Menu,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageId } from '../../types/inventory';
import { getStockStatus } from '../../utils/format';

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  barang: 'Master Barang',
  supplier: 'Master Supplier',
  customer: 'Master Customer',
  'penetapan-harga': 'Penetapan Harga Jual',
  pembelian: 'Transaksi Pembelian',
  penjualan: 'Transaksi Penjualan',
  'laporan-pembelian': 'Laporan Pembelian',
  'laporan-penjualan': 'Laporan Penjualan',
  'laporan-stok': 'Laporan Stok',
  info: 'Info Aplikasi',
};

export function Header({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const {
    currentUser,
    activePage,
    globalSearch,
    setGlobalSearch,
    store,
    navigate,
    logout,
    resetDemoData,
  } = useApp();

  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  if (!currentUser) return null;

  const stockAlerts = store.products.filter((p) => {
    const st = getStockStatus(p);
    return st === 'Habis' || st === 'Menipis';
  });

  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 no-print">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Buka menu navigasi"
            className="lg:hidden w-11 h-11 rounded-xl bg-white text-[#080804] flex items-center justify-center shadow-[0_2px_8px_rgba(8,8,4,0.04)] cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[22px] sm:text-[28px] font-semibold leading-[110%] text-[#080804]">
              {PAGE_TITLES[activePage]}
            </h1>
            <p className="text-xs text-[#a6a6a5] mt-0.5 sm:hidden">{currentUser.roleLabel}</p>
          </div>
        </div>

        {/* Mobile Profile + Bell */}
        <div className="flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={() => {
              setBellOpen((v) => !v);
              setProfileOpen(false);
            }}
            aria-label="Notifikasi stok"
            className="relative w-11 h-11 rounded-xl bg-white flex items-center justify-center text-[#080804] shadow-[0_2px_8px_rgba(8,8,4,0.04)] cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {stockAlerts.length > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#fb3b3b]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setBellOpen(false);
            }}
            aria-label="Menu profil"
            className="w-11 h-11 rounded-xl bg-[#e4f468] text-[#080804] font-bold text-sm flex items-center justify-center cursor-pointer"
          >
            {currentUser.initials}
          </button>
        </div>
      </div>

      {/* Search + Desktop Bell + Profile */}
      <div className="flex items-center gap-3 w-full sm:w-auto justify-end relative">
        <div className="relative flex-1 sm:w-[270px] lg:w-[300px]">
          <Search className="w-4 h-4 text-[#a6a6a5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Pencarian cepat"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Cari barang, kode, partner..."
            className="w-full h-11 rounded-xl bg-white pl-10 pr-4 text-base sm:text-sm text-[#080804] placeholder:text-[#a6a6a5] shadow-[0_2px_8px_rgba(8,8,4,0.03)] focus:outline-none focus:ring-2 focus:ring-[#e4f468]"
          />
        </div>

        {/* Desktop Bell */}
        <button
          type="button"
          onClick={() => {
            setBellOpen((v) => !v);
            setProfileOpen(false);
          }}
          aria-label="Notifikasi peringatan stok"
          className="hidden sm:flex relative w-11 h-11 rounded-xl bg-white items-center justify-center text-[#080804] hover:bg-[#f7fcd2] transition-colors shadow-[0_2px_8px_rgba(8,8,4,0.03)] cursor-pointer shrink-0"
        >
          <Bell className="w-[18px] h-[18px]" />
          {stockAlerts.length > 0 && (
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#fb3b3b]" />
          )}
        </button>

        {/* Desktop Profile */}
        <button
          type="button"
          onClick={() => {
            setProfileOpen((v) => !v);
            setBellOpen(false);
          }}
          className="hidden sm:flex items-center gap-2.5 bg-white rounded-xl pl-2 pr-3 py-1.5 shadow-[0_2px_8px_rgba(8,8,4,0.03)] hover:bg-[#f7fcd2]/50 transition-colors cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 rounded-full bg-[#e4f468] text-[#080804] font-bold text-xs flex items-center justify-center">
            {currentUser.initials}
          </div>
          <div className="text-left">
            <div className="text-xs font-semibold text-[#080804] leading-tight">
              {currentUser.name}
            </div>
            <div className="text-[11px] text-[#a6a6a5] leading-tight">{currentUser.roleLabel}</div>
          </div>
          <ChevronDown className="w-4 h-4 text-[#a6a6a5]" />
        </button>

        {/* Notification Popover */}
        {bellOpen && (
          <div className="absolute right-0 top-14 z-40 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-xl border border-[#e3e3e3] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-[#080804]">Peringatan Stok</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#fff2f2] text-[#fb3b3b]">
                {stockAlerts.length} item
              </span>
            </div>
            {stockAlerts.length === 0 ? (
              <p className="text-xs text-[#a6a6a5] py-3">Semua stok dalam kondisi aman.</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {stockAlerts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setBellOpen(false);
                      navigate('laporan-stok');
                    }}
                    className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#f3f3f2]/70 hover:bg-[#f7fcd2] text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 ${
                          item.stock === 0 ? 'text-[#fb3b3b]' : 'text-[#fbb708]'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#080804] truncate">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-[#a6a6a5]">
                          Sisa {item.stock} {item.unit} (Min {item.minStock})
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Profile Dropdown */}
        {profileOpen && (
          <div className="absolute right-0 top-14 z-40 w-60 bg-white rounded-2xl shadow-xl border border-[#e3e3e3] p-2">
            <div className="px-3 py-2 border-b border-[#e3e3e3] mb-1">
              <div className="text-xs font-bold text-[#080804]">{currentUser.name}</div>
              <div className="text-[11px] text-[#a6a6a5]">{currentUser.department}</div>
            </div>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                navigate('info');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[#080804] hover:bg-[#f3f3f2] cursor-pointer"
            >
              <Info className="w-4 h-4 text-[#8d9e07]" />
              Info Aplikasi & Hak Akses
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                resetDemoData();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[#080804] hover:bg-[#f3f3f2] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#a6a6a5]" />
              Reset Data Contoh
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                logout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#fb3b3b] hover:bg-[#fff2f2] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Keluar / Ganti Role
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

