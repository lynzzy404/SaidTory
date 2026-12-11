import { useMemo, useState } from 'react';
import { Download, Printer, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCategory, StockStatus } from '../../types/inventory';
import { downloadCsv } from '../../utils/csvExport';
import { formatNumber, formatRupiah, getStockStatus } from '../../utils/format';
import { buildStockReportRows } from '../../utils/inventoryEngine';
import { StatusPill } from '../common/StatusPill';

const CATEGORIES: ProductCategory[] = [
  'Elektronik',
  'Perlengkapan Kantor',
  'Aksesoris',
  'Pakaian Kerja',
  'Alas Kaki',
];

export function StockReportView() {
  const { currentUser, store, globalSearch } = useApp();
  const isBuyer = currentUser?.role === 'pembelian';

  const [localSearch, setLocalSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | ProductCategory>('Semua');
  const [statusFilter, setStatusFilter] = useState<'Semua' | StockStatus>('Semua');

  const allRows = useMemo(() => buildStockReportRows(store), [store]);

  const filtered = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return allRows.filter((row) => {
      if (categoryFilter !== 'Semua' && row.product.category !== categoryFilter) return false;
      if (statusFilter !== 'Semua' && getStockStatus(row.product) !== statusFilter) return false;
      if (!q) return true;
      return (
        row.product.code.toLowerCase().includes(q) ||
        row.product.name.toLowerCase().includes(q) ||
        row.product.category.toLowerCase().includes(q)
      );
    });
  }, [allRows, categoryFilter, globalSearch, localSearch, statusFilter]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, r) => {
        acc.totalStock += r.product.stock;
        acc.totalIn += r.totalPurchased;
        acc.totalOut += r.totalSold;
        acc.totalValuation += isBuyer ? r.inventoryValueAtBuy : r.inventoryValueAtSell;
        return acc;
      },
      { totalStock: 0, totalIn: 0, totalOut: 0, totalValuation: 0 },
    );
  }, [filtered, isBuyer]);

  const handleExport = () => {
    downloadCsv(
      'laporan-stok-saidtory.csv',
      [
        'Kode',
        'Nama Barang',
        'Kategori',
        'Satuan',
        'Stok Awal',
        'Barang Masuk',
        'Barang Keluar',
        'Stok Saat Ini',
        'Status',
      ],
      filtered.map((r) => [
        r.product.code,
        r.product.name,
        r.product.category,
        r.product.unit,
        r.product.initialStock,
        r.totalPurchased,
        r.totalSold,
        r.product.stock,
        getStockStatus(r.product),
      ]),
    );
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)] flex flex-col lg:flex-row lg:items-center justify-between gap-3 no-print">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#a6a6a5] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Cari kode atau nama barang..."
              className="w-full min-h-[42px] rounded-xl border border-[#e3e3e3] bg-[#f3f3f2]/50 pl-10 pr-3 text-base sm:text-sm"
            />
          </div>

          <select
            aria-label="Filter kategori stok"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'Semua' | ProductCategory)}
            className="min-h-[42px] rounded-xl border border-[#e3e3e3] bg-white px-3 text-sm"
          >
            <option value="Semua">Semua Kategori</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter status stok"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'Semua' | StockStatus)}
            className="min-h-[42px] rounded-xl border border-[#e3e3e3] bg-white px-3 text-sm"
          >
            <option value="Semua">Semua Status</option>
            <option value="Tersedia">Tersedia</option>
            <option value="Menipis">Menipis</option>
            <option value="Habis">Habis</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#e4f468] text-[#080804] text-xs font-semibold hover:bg-[#bfcf3f] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#080804] text-white text-xs font-semibold hover:bg-[#2d2d2d] cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#e4f468]" />
            Cetak
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <span className="text-xs text-[#a6a6a5]">Total Stok Masuk</span>
          <div className="mt-1.5 text-xl sm:text-2xl font-bold text-[#8d9e07]">
            +{formatNumber(totals.totalIn)}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <span className="text-xs text-[#a6a6a5]">Total Stok Keluar</span>
          <div className="mt-1.5 text-xl sm:text-2xl font-bold text-[#fb3b3b]">
            -{formatNumber(totals.totalOut)}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <span className="text-xs text-[#a6a6a5]">Stok Tersisa</span>
          <div className="mt-1.5 text-xl sm:text-2xl font-bold text-[#080804]">
            {formatNumber(totals.totalStock)} Unit
          </div>
        </div>
        <div className="bg-[#080804] text-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <span className="text-xs text-[#a6a6a5]">
            {isBuyer ? 'Nilai Aset Stok (Beli)' : 'Estimasi Nilai Jual Stok'}
          </span>
          <div className="mt-1.5 text-lg sm:text-xl font-bold text-[#e4f468]">
            {formatRupiah(totals.totalValuation)}
          </div>
        </div>
      </div>

      {/* Stock Report Table */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#080804]">Laporan Mutasi & Posisi Stok</h2>
            <p className="text-xs text-[#a6a6a5]">
              Dapat diakses oleh Bagian Pembelian & Bagian Penjualan • Rumus: Stok Awal + Masuk −
              Keluar
            </p>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {filtered.map((r) => (
            <div key={r.product.id} className="rounded-xl border border-[#e3e3e3] p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#8d9e07]">{r.product.code}</span>
                  <h3 className="text-sm font-bold text-[#080804]">{r.product.name}</h3>
                  <p className="text-xs text-[#a6a6a5]">{r.product.category}</p>
                </div>
                <StatusPill status={getStockStatus(r.product)} />
              </div>
              <div className="grid grid-cols-4 gap-2 text-center bg-[#f3f3f2]/70 rounded-xl p-2.5 text-xs">
                <div>
                  <span className="text-[10px] text-[#a6a6a5] block">Awal</span>
                  <span className="font-semibold">{r.product.initialStock}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#a6a6a5] block">Masuk</span>
                  <span className="font-semibold text-[#8d9e07]">+{r.totalPurchased}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#a6a6a5] block">Keluar</span>
                  <span className="font-semibold text-[#fb3b3b]">-{r.totalSold}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#a6a6a5] block">Akhir</span>
                  <span className="font-bold text-[#080804]">{r.product.stock}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e3e3e3] text-[11px] font-semibold uppercase tracking-wider text-[#a6a6a5]">
                <th className="py-3 pr-3">Kode</th>
                <th className="py-3 px-3">Nama Barang</th>
                <th className="py-3 px-3">Kategori</th>
                <th className="py-3 px-3 text-right">Stok Awal</th>
                <th className="py-3 px-3 text-right">Masuk</th>
                <th className="py-3 px-3 text-right">Keluar</th>
                <th className="py-3 px-3 text-right">Stok Akhir</th>
                <th className="py-3 px-3 text-right">
                  {isBuyer ? 'Nilai (Beli)' : 'Nilai (Jual)'}
                </th>
                <th className="py-3 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e3e3]/70 text-sm">
              {filtered.map((r) => (
                <tr key={r.product.id} className="hover:bg-[#f3f3f2]/50">
                  <td className="py-3.5 pr-3 font-bold text-xs">{r.product.code}</td>
                  <td className="py-3.5 px-3 font-semibold">{r.product.name}</td>
                  <td className="py-3.5 px-3 text-xs text-[#a6a6a5]">{r.product.category}</td>
                  <td className="py-3.5 px-3 text-right text-xs">{r.product.initialStock}</td>
                  <td className="py-3.5 px-3 text-right font-semibold text-[#8d9e07]">
                    +{r.totalPurchased}
                  </td>
                  <td className="py-3.5 px-3 text-right font-semibold text-[#fb3b3b]">
                    -{r.totalSold}
                  </td>
                  <td className="py-3.5 px-3 text-right font-bold text-[#080804]">
                    {r.product.stock} {r.product.unit}
                  </td>
                  <td className="py-3.5 px-3 text-right text-xs font-semibold">
                    {formatRupiah(isBuyer ? r.inventoryValueAtBuy : r.inventoryValueAtSell)}
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <StatusPill status={getStockStatus(r.product)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

