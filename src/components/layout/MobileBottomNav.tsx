import {
  BarChart3,
  ClipboardList,
  FileSpreadsheet,
  LayoutGrid,
  Package,
  ShoppingBag,
  ShoppingCart,
  Tag,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageId } from '../../types/inventory';

export function MobileBottomNav() {
  const { currentUser, activePage, navigate } = useApp();
  if (!currentUser) return null;

  const isBuyer = currentUser.role === 'pembelian';
  const isManager = currentUser.role === 'manajer-penjualan';

  const tabs: Array<{ id: PageId; label: string; icon: typeof LayoutGrid }> = isBuyer
    ? [
        { id: 'dashboard', label: 'Beranda', icon: LayoutGrid },
        { id: 'barang', label: 'Barang', icon: Package },
        { id: 'pembelian', label: 'Beli', icon: ShoppingCart },
        { id: 'laporan-pembelian', label: 'Lap. Beli', icon: FileSpreadsheet },
        { id: 'laporan-stok', label: 'Stok', icon: ClipboardList },
      ]
    : isManager
      ? [
          { id: 'dashboard', label: 'Beranda', icon: LayoutGrid },
          { id: 'penetapan-harga', label: 'Harga Jual', icon: Tag },
          { id: 'penjualan', label: 'Jual', icon: ShoppingBag },
          { id: 'laporan-penjualan', label: 'Lap. Jual', icon: BarChart3 },
          { id: 'laporan-stok', label: 'Stok', icon: ClipboardList },
        ]
      : [
          { id: 'dashboard', label: 'Beranda', icon: LayoutGrid },
          { id: 'barang', label: 'Barang', icon: Package },
          { id: 'penjualan', label: 'Jual', icon: ShoppingBag },
          { id: 'laporan-penjualan', label: 'Lap. Jual', icon: BarChart3 },
          { id: 'laporan-stok', label: 'Stok', icon: ClipboardList },
        ];

  return (
    <nav
      aria-label="Navigasi cepat mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#080804] text-white border-t border-white/10 px-2 py-1.5 flex items-center justify-around no-print"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activePage === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => navigate(tab.id)}
            className={`flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-xl min-w-[56px] min-h-[44px] transition-colors cursor-pointer ${
              active ? 'bg-[#2d2d2d] text-[#e4f468]' : 'text-[#a6a6a5]'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-[10px] font-medium leading-tight">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
