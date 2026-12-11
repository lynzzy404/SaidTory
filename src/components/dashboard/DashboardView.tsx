import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Box,
  CheckCircle2,
  PackageCheck,
  PackageX,
  Plus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCategory } from '../../types/inventory';
import {
  formatCompactRupiah,
  formatDateId,
  formatNumber,
  formatRupiah,
  formatTimeId,
  getRelativeDayOffset,
  getStockStatus,
} from '../../utils/format';
import { StatusPill } from '../common/StatusPill';
import { CategoryDonutChart, OrderSummaryAreaChart, PartnerSparkline } from './Charts';

const CATEGORIES: ProductCategory[] = [
  'Elektronik',
  'Perlengkapan Kantor',
  'Aksesoris',
  'Pakaian Kerja',
  'Alas Kaki',
];

export function DashboardView() {
  const { currentUser, store, globalSearch, navigate } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ProductCategory>('Semua');

  const isBuyer = currentUser?.role === 'pembelian';
  const isManager = currentUser?.role === 'manajer-penjualan';

  const kpi = useMemo(() => {
    const totalSku = store.products.length;
    const totalUnits = store.products.reduce((s, p) => s + p.stock, 0);
    const availableCount = store.products.filter((p) => getStockStatus(p) === 'Tersedia').length;
    const lowCount = store.products.filter((p) => getStockStatus(p) === 'Menipis').length;
    const outCount = store.products.filter((p) => getStockStatus(p) === 'Habis').length;
    return { totalSku, totalUnits, availableCount, lowCount, outCount };
  }, [store.products]);

  // Role-scoped category breakdown (Pembelian -> nilai pembelian/stok beli; Penjualan -> omzet/nilai jual)
  const categoryBreakdown = useMemo(() => {
    const map = new Map<ProductCategory, number>();
    CATEGORIES.forEach((c) => map.set(c, 0));

    const productCat = new Map(store.products.map((p) => [p.id, p.category]));

    if (isBuyer) {
      for (const po of store.purchases) {
        for (const item of po.items) {
          const cat = productCat.get(item.productId);
          if (cat) map.set(cat, (map.get(cat) ?? 0) + item.subtotal);
        }
      }
    } else {
      for (const so of store.sales) {
        for (const item of so.items) {
          const cat = productCat.get(item.productId);
          if (cat) map.set(cat, (map.get(cat) ?? 0) + item.subtotal);
        }
      }
    }

    const total = Array.from(map.values()).reduce((a, b) => a + b, 0);
    const slices = CATEGORIES.map((cat) => {
      const value = map.get(cat) ?? 0;
      const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
      return { label: cat, value, percentage };
    }).sort((a, b) => b.value - a.value);

    return { total, slices };
  }, [isBuyer, store.products, store.purchases, store.sales]);

  // 7-day transaction trend (role-scoped)
  const sevenDayTrend = useMemo(() => {
    const days: Array<{ date: string; label: string; value: number }> = [];
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

    for (let offset = -6; offset <= 0; offset++) {
      const dateKey = getRelativeDayOffset(offset);
      const d = new Date(`${dateKey}T00:00:00`);
      const label = dayNames[d.getDay()];

      const value = isBuyer
        ? store.purchases
            .filter((p) => p.date === dateKey)
            .reduce((sum, p) => sum + p.totalAmount, 0)
        : store.sales
            .filter((s) => s.date === dateKey)
            .reduce((sum, s) => sum + s.totalAmount, 0);

      days.push({ date: formatDateId(dateKey), label, value });
    }

    const totalPeriod = days.reduce((s, d) => s + d.value, 0);
    return { days, totalPeriod };
  }, [isBuyer, store.purchases, store.sales]);

  // Stock level widget filtered by category
  const stockLevelData = useMemo(() => {
    const filtered =
      selectedCategory === 'Semua'
        ? store.products.slice(0, 4)
        : store.products.filter((p) => p.category === selectedCategory);
    const currentTotal = filtered.reduce((s, p) => s + p.stock, 0);
    const maxTotal = filtered.reduce((s, p) => s + p.maxStock, 0);
    const ratio = maxTotal > 0 ? currentTotal / maxTotal : 0;
    return {
      items: filtered.slice(0, 4),
      currentTotal,
      maxTotal,
      isSufficient: ratio >= 0.4,
    };
  }, [selectedCategory, store.products]);

  // Low/Out-of-stock priority items
  const priorityRestockItems = useMemo(() => {
    return store.products
      .filter((p) => getStockStatus(p) !== 'Tersedia')
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5);
  }, [store.products]);

  // Filtered quick product table
  const filteredProducts = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return store.products.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [globalSearch, store.products]);

  // Right rail: top partners (Supplier for Pembelian, Customer for Penjualan)
  const topPartners = useMemo(() => {
    if (isBuyer) {
      const totals = new Map<string, { name: string; amount: number; count: number }>();
      for (const po of store.purchases) {
        const cur = totals.get(po.supplierId) ?? { name: po.supplierName, amount: 0, count: 0 };
        cur.amount += po.totalAmount;
        cur.count += 1;
        totals.set(po.supplierId, cur);
      }
      const grand = Array.from(totals.values()).reduce((s, x) => s + x.amount, 0);
      return Array.from(totals.values())
        .sort((a, b) => b.amount - a.amount)
        .map((item, idx) => ({
          name: item.name,
          share: grand > 0 ? Math.round((item.amount / grand) * 100) : 0,
          subtitle: `${item.count} transaksi`,
          trend: (idx === 0 ? 'up' : idx === 1 ? 'flat' : idx % 2 === 0 ? 'up' : 'down') as
            | 'up'
            | 'down'
            | 'flat',
        }));
    } else {
      const totals = new Map<string, { name: string; amount: number; count: number }>();
      for (const so of store.sales) {
        const cur = totals.get(so.customerId) ?? { name: so.customerName, amount: 0, count: 0 };
        cur.amount += so.totalAmount;
        cur.count += 1;
        totals.set(so.customerId, cur);
      }
      const grand = Array.from(totals.values()).reduce((s, x) => s + x.amount, 0);
      return Array.from(totals.values())
        .sort((a, b) => b.amount - a.amount)
        .map((item, idx) => ({
          name: item.name,
          share: grand > 0 ? Math.round((item.amount / grand) * 100) : 0,
          subtitle: `${item.count} order`,
          trend: (idx === 0 ? 'up' : idx === 1 ? 'up' : idx === 2 ? 'flat' : 'down') as
            | 'up'
            | 'down'
            | 'flat',
        }));
    }
  }, [isBuyer, store.purchases, store.sales]);

  // Role-scoped recent activity grouped by Hari Ini / Sebelumnya
  const groupedActivities = useMemo(() => {
    const todayKey = getRelativeDayOffset(0);
    const yesterdayKey = getRelativeDayOffset(-1);

    const visible = store.activities.filter((act) => {
      if (act.scope === 'shared') return true;
      return isBuyer ? act.scope === 'pembelian' : act.scope === 'penjualan';
    });

    const today = visible.filter((a) => a.timestamp.startsWith(todayKey));
    const earlier = visible.filter(
      (a) => a.timestamp.startsWith(yesterdayKey) || !a.timestamp.startsWith(todayKey),
    );

    return { today: today.slice(0, 4), earlier: earlier.slice(0, 4) };
  }, [isBuyer, store.activities]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Main Column */}
      <div className="xl:col-span-9 min-w-0 space-y-5">
        {/* 4 KPI Cards */}
        <section aria-label="Ringkasan KPI Persediaan" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-medium text-[#a6a6a5]">Total Barang</span>
              <span className="w-8 h-8 rounded-xl bg-[#f3f3f2] flex items-center justify-center text-[#080804]">
                <Box className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl sm:text-[26px] font-semibold text-[#080804] leading-none">
                {kpi.totalSku}
              </span>
              <span className="text-xs font-medium text-[#a6a6a5]">SKU</span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#f7fcd2] text-[#8d9e07]">
                <ArrowUpRight className="w-3 h-3" />
                {formatNumber(kpi.totalUnits)}
              </span>
              <span className="text-[11px] text-[#a6a6a5]">total unit stok</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-medium text-[#a6a6a5]">Stok Tersedia</span>
              <span className="w-8 h-8 rounded-xl bg-[#f7fcd2] flex items-center justify-center text-[#8d9e07]">
                <PackageCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl sm:text-[26px] font-semibold text-[#080804] leading-none">
                {kpi.availableCount}
              </span>
              <span className="text-xs font-medium text-[#a6a6a5]">SKU</span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#f7fcd2] text-[#8d9e07]">
                <CheckCircle2 className="w-3 h-3" />
                Aman
              </span>
              <span className="text-[11px] text-[#a6a6a5]">di atas batas min</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-medium text-[#a6a6a5]">Stok Menipis</span>
              <span className="w-8 h-8 rounded-xl bg-[#fffcea] flex items-center justify-center text-[#fbb708]">
                <AlertTriangle className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl sm:text-[26px] font-semibold text-[#080804] leading-none">
                {kpi.lowCount}
              </span>
              <span className="text-xs font-medium text-[#a6a6a5]">SKU</span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#fffcea] text-[#b77f00]">
                Perlu Pantau
              </span>
              <span className="text-[11px] text-[#a6a6a5]">mendekati batas</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-medium text-[#a6a6a5]">Stok Habis</span>
              <span className="w-8 h-8 rounded-xl bg-[#fff2f2] flex items-center justify-center text-[#fb3b3b]">
                <PackageX className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl sm:text-[26px] font-semibold text-[#080804] leading-none">
                {kpi.outCount}
              </span>
              <span className="text-xs font-medium text-[#a6a6a5]">SKU</span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#fff2f2] text-[#fb3b3b]">
                <ArrowDownRight className="w-3 h-3" />
                Kosong
              </span>
              <span className="text-[11px] text-[#a6a6a5]">butuh restock</span>
            </div>
          </div>
        </section>

        {/* Row 2: Category Donut + 7-Day Area Summary */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 min-w-0 bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#080804]">
                  {isBuyer ? 'Pembelian per Kategori' : 'Penjualan per Kategori'}
                </h2>
                <p className="text-xs text-[#a6a6a5]">
                  {isBuyer
                    ? 'Distribusi nilai pengadaan barang'
                    : 'Distribusi omzet penjualan barang'}
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#f3f3f2] text-[#080804] shrink-0">
                Periode Aktif
              </span>
            </div>
            <CategoryDonutChart
              slices={categoryBreakdown.slices}
              centerLabel={isBuyer ? 'Total Beli' : 'Total Jual'}
              centerValue={formatCompactRupiah(categoryBreakdown.total)}
            />
          </div>

          <div className="lg:col-span-5 min-w-0 bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h2 className="text-base font-bold text-[#080804]">
                  {isBuyer ? 'Ringkasan Pembelian' : 'Ringkasan Penjualan'}
                </h2>
                <p className="text-xs text-[#a6a6a5]">Akumulasi 7 hari terakhir</p>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-[#080804]">
                  {formatCompactRupiah(sevenDayTrend.totalPeriod)}
                </div>
                <div className="text-[11px] text-[#8d9e07] font-semibold">7 Hari</div>
              </div>
            </div>
            <OrderSummaryAreaChart points={sevenDayTrend.days} />
          </div>
        </section>

        {/* Row 3: Stock Level + Priority Restock */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-base font-bold text-[#080804]">Level Stok</h2>
              <select
                aria-label="Filter kategori level stok"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as 'Semua' | ProductCategory)}
                className="h-9 rounded-xl border border-[#e3e3e3] bg-[#f3f3f2] px-2.5 text-xs font-semibold text-[#080804] focus:outline-none"
              >
                <option value="Semua">Semua Kategori</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-[#f3f3f2]/70 mb-4">
              <div>
                <span className="text-[11px] text-[#a6a6a5] block">Total Stok Terpantau</span>
                <span className="text-base font-bold text-[#080804]">
                  {stockLevelData.currentTotal} / {stockLevelData.maxTotal}
                </span>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#080804] text-white">
                {stockLevelData.isSufficient ? 'Cukup' : 'Perlu Restock'}
              </span>
            </div>

            <div className="space-y-3.5">
              {stockLevelData.items.map((item) => {
                const pct = Math.min(100, Math.round((item.stock / item.maxStock) * 100));
                return (
                  <div key={item.id}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[#080804] truncate pr-2">
                        {item.name}
                      </span>
                      <span className="text-[#a6a6a5] shrink-0">
                        {item.stock} / {item.maxStock} {item.unit}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#e3e3e3] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          item.stock === 0
                            ? 'bg-[#fb3b3b]'
                            : item.stock <= item.minStock
                              ? 'bg-[#fbb708]'
                              : 'bg-[#e4f468]'
                        }`}
                        style={{ width: `${Math.max(pct, item.stock > 0 ? 6 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-[#080804]">Prioritas Restock Stok</h2>
                <p className="text-xs text-[#a6a6a5]">
                  Barang berstatus habis atau menipis yang perlu diperhatikan
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('laporan-stok')}
                className="text-xs font-semibold text-[#080804] hover:text-[#8d9e07] cursor-pointer"
              >
                Lihat Semua →
              </button>
            </div>

            {priorityRestockItems.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#a6a6a5]">
                Seluruh stok barang saat ini berada di atas batas minimum.
              </div>
            ) : (
              <div className="space-y-2.5">
                {priorityRestockItems.map((item) => {
                  const status = getStockStatus(item);
                  const suggested = Math.max(10, item.maxStock - item.stock);
                  return (
                    <div
                      key={item.id}
                      className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3 rounded-xl bg-[#f3f3f2]/60 hover:bg-[#f7fcd2]/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white border border-[#e3e3e3] flex items-center justify-center text-[11px] font-bold text-[#080804] shrink-0">
                          {item.code.split('-')[1] ?? 'BRG'}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#080804] truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#a6a6a5]">
                            Sisa {item.stock} {item.unit} • Rekomendasi +{suggested} {item.unit}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 ml-auto">
                        <StatusPill status={status} />
                        {isBuyer && (
                          <button
                            type="button"
                            onClick={() => navigate('pembelian')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#080804] text-white text-xs font-semibold hover:bg-[#2d2d2d] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 text-[#e4f468]" />
                            Beli
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Row 4: Quick Product Table */}
        <section className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#080804]">Daftar Barang Terkini</h2>
              <p className="text-xs text-[#a6a6a5]">
                Stok terhubung otomatis dengan transaksi pembelian & penjualan
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate(isManager ? 'penetapan-harga' : 'barang')}
                className="min-h-[38px] px-4 rounded-xl bg-[#f3f3f2] hover:bg-[#e4f468] text-xs font-semibold text-[#080804] transition-colors cursor-pointer"
              >
                {isManager ? 'Penetapan Harga Jual' : 'Kelola Master Barang'}
              </button>
              <button
                type="button"
                onClick={() => navigate(isBuyer ? 'pembelian' : 'penjualan')}
                className="min-h-[38px] px-4 rounded-xl bg-[#080804] text-white text-xs font-semibold hover:bg-[#2d2d2d] transition-colors cursor-pointer"
              >
                {isBuyer ? '+ Transaksi Pembelian' : '+ Transaksi Penjualan'}
              </button>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="grid grid-cols-1 gap-2.5 sm:hidden">
            {filteredProducts.slice(0, 6).map((p) => (
              <div key={p.id} className="p-3.5 rounded-xl border border-[#e3e3e3] bg-[#f3f3f2]/40">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-[#a6a6a5]">{p.code}</span>
                    <div className="text-sm font-semibold text-[#080804]">{p.name}</div>
                    <div className="text-xs text-[#a6a6a5]">{p.category}</div>
                  </div>
                  <StatusPill status={getStockStatus(p)} />
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#e3e3e3] flex items-center justify-between text-xs">
                  <span className="text-[#a6a6a5]">
                    {isBuyer ? 'Harga Beli:' : 'Harga Jual:'}{' '}
                    <strong className="text-[#080804]">
                      {formatRupiah(isBuyer ? p.purchasePrice : p.sellPrice)}
                    </strong>
                  </span>
                  <span className="font-bold text-[#080804]">
                    Stok: {p.stock} {p.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e3e3e3] text-[11px] font-semibold uppercase tracking-wider text-[#a6a6a5]">
                  <th className="py-3 pr-3">Kode</th>
                  <th className="py-3 px-3">Nama Barang</th>
                  <th className="py-3 px-3">Kategori</th>
                  <th className="py-3 px-3 text-right">
                    {isBuyer ? 'Harga Beli' : 'Harga Jual'}
                  </th>
                  <th className="py-3 px-3 text-right">Stok</th>
                  <th className="py-3 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3e3e3]/70 text-sm">
                {filteredProducts.slice(0, 6).map((p) => (
                  <tr key={p.id} className="hover:bg-[#f3f3f2]/50 transition-colors">
                    <td className="py-3 pr-3 font-semibold text-xs text-[#080804]">{p.code}</td>
                    <td className="py-3 px-3 font-medium text-[#080804]">{p.name}</td>
                    <td className="py-3 px-3 text-xs text-[#a6a6a5]">{p.category}</td>
                    <td className="py-3 px-3 text-right font-medium text-[#080804]">
                      {formatRupiah(isBuyer ? p.purchasePrice : p.sellPrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-[#080804]">
                      {p.stock} {p.unit}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <StatusPill status={getStockStatus(p)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Right Rail (design.md 1 & 4.6 & 4.10) */}
      <aside className="xl:col-span-3 min-w-0 space-y-5">
        {/* Top Partners Card */}
        <div className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#080804]">
              {isBuyer ? 'Supplier Utama' : 'Customer Utama'}
            </h2>
            <button
              type="button"
              onClick={() =>
                navigate(isBuyer ? 'supplier' : isManager ? 'laporan-penjualan' : 'customer')
              }
              className="text-xs font-semibold text-[#8d9e07] hover:underline cursor-pointer"
            >
              {isManager ? 'Laporan' : 'Kelola'}
            </button>
          </div>
          <div className="space-y-4">
            {topPartners.slice(0, 5).map((partner) => (
              <div key={partner.name} className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#080804] truncate">
                    {partner.name}
                  </div>
                  <div className="text-[11px] text-[#a6a6a5]">
                    {partner.share}% kontribusi • {partner.subtitle}
                  </div>
                </div>
                <PartnerSparkline trend={partner.trend} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity Timeline */}
        <div className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <h2 className="text-base font-bold text-[#080804] mb-4">Aktivitas Terbaru</h2>

          {groupedActivities.today.length > 0 && (
            <div className="mb-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#a6a6a5] mb-3">
                Hari Ini
              </div>
              <div className="space-y-3.5 relative before:content-[''] before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-[#e3e3e3]">
                {groupedActivities.today.map((act) => (
                  <div key={act.id} className="relative pl-10">
                    <div className="absolute left-0 top-0.5 w-8 h-8 rounded-full bg-[#e4f468] text-[#080804] text-[11px] font-bold flex items-center justify-center border-2 border-white">
                      {act.actorName
                        .split(' ')
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                    <p className="text-xs text-[#080804] leading-relaxed">
                      <strong className="font-semibold">{act.actorName}</strong> — {act.message}
                    </p>
                    <span className="text-[10px] text-[#a6a6a5] mt-0.5 block">
                      {formatTimeId(act.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {groupedActivities.earlier.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#a6a6a5] mb-3">
                Sebelumnya
              </div>
              <div className="space-y-3.5 relative before:content-[''] before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-[#e3e3e3]">
                {groupedActivities.earlier.map((act) => (
                  <div key={act.id} className="relative pl-10">
                    <div className="absolute left-0 top-0.5 w-8 h-8 rounded-full bg-[#f1f9b3] text-[#080804] text-[11px] font-bold flex items-center justify-center border-2 border-white">
                      {act.actorName
                        .split(' ')
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                    <p className="text-xs text-[#080804] leading-relaxed">
                      <strong className="font-semibold">{act.actorName}</strong> — {act.message}
                    </p>
                    <span className="text-[10px] text-[#a6a6a5] mt-0.5 block">
                      {formatDateId(act.timestamp)} • {formatTimeId(act.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

