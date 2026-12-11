import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadCsv } from '../../utils/csvExport';
import { formatDateId, formatNumber, formatRupiah } from '../../utils/format';
import { canAccessPembelian } from '../../utils/rbac';
import { AccessDenied } from '../common/AccessDenied';

export function PurchaseReportView() {
  const { currentUser, store } = useApp();
  if (!currentUser || !canAccessPembelian(currentUser.role)) {
    return <AccessDenied page="laporan-pembelian" />;
  }

  const [supplierFilter, setSupplierFilter] = useState('Semua');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filtered = useMemo(() => {
    return store.purchases.filter((po) => {
      if (supplierFilter !== 'Semua' && po.supplierId !== supplierFilter) return false;
      if (startDate && po.date < startDate) return false;
      if (endDate && po.date > endDate) return false;
      return true;
    });
  }, [endDate, startDate, store.purchases, supplierFilter]);

  const summary = useMemo(() => {
    const totalAmount = filtered.reduce((s, po) => s + po.totalAmount, 0);
    const totalUnits = filtered.reduce(
      (s, po) => s + po.items.reduce((is, it) => is + it.qty, 0),
      0,
    );
    return {
      count: filtered.length,
      totalAmount,
      totalUnits,
    };
  }, [filtered]);

  const bySupplier = useMemo(() => {
    const map = new Map<string, { name: string; count: number; units: number; total: number }>();
    for (const po of filtered) {
      const cur = map.get(po.supplierId) ?? {
        name: po.supplierName,
        count: 0,
        units: 0,
        total: 0,
      };
      cur.count += 1;
      cur.units += po.items.reduce((s, i) => s + i.qty, 0);
      cur.total += po.totalAmount;
      map.set(po.supplierId, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      'laporan-pembelian-saidtory.csv',
      ['No PO', 'Tanggal', 'Supplier', 'Jumlah Item', 'Total Qty', 'Total Pembelian (Rp)', 'Petugas'],
      filtered.map((po) => [
        po.invoiceNo,
        po.date,
        po.supplierName,
        po.items.length,
        po.items.reduce((s, i) => s + i.qty, 0),
        po.totalAmount,
        po.userName,
      ]),
    );
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)] flex flex-col lg:flex-row lg:items-end justify-between gap-3 no-print">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div>
            <label className="block text-[11px] font-semibold text-[#a6a6a5] mb-1">Supplier</label>
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#e3e3e3] px-3 text-sm bg-white"
            >
              <option value="Semua">Semua Supplier</option>
              {store.suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#a6a6a5] mb-1">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#a6a6a5] mb-1">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
            />
          </div>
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <span className="text-xs font-medium text-[#a6a6a5]">Total Transaksi Pembelian</span>
          <div className="mt-2 text-2xl font-bold text-[#080804]">{summary.count} PO</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <span className="text-xs font-medium text-[#a6a6a5]">Total Barang Masuk</span>
          <div className="mt-2 text-2xl font-bold text-[#080804]">
            {formatNumber(summary.totalUnits)} Unit
          </div>
        </div>
        <div className="bg-[#080804] text-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <span className="text-xs font-medium text-[#a6a6a5]">Total Nilai Pembelian</span>
          <div className="mt-2 text-2xl font-bold text-[#e4f468]">
            {formatRupiah(summary.totalAmount)}
          </div>
        </div>
      </div>

      {/* Breakdown per Supplier */}
      <div className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
        <h2 className="text-base font-bold text-[#080804] mb-4">Rekapitulasi per Supplier</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {bySupplier.map((sup) => (
            <div key={sup.name} className="rounded-xl bg-[#f3f3f2]/70 p-3.5">
              <div className="text-xs font-bold text-[#080804] truncate">{sup.name}</div>
              <div className="text-[11px] text-[#a6a6a5] mt-0.5">
                {sup.count} PO • {sup.units} unit masuk
              </div>
              <div className="text-sm font-bold text-[#080804] mt-2">{formatRupiah(sup.total)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
        <h2 className="text-base font-bold text-[#080804] mb-4">Rincian Transaksi Pembelian</h2>

        <div className="space-y-3 md:hidden">
          {filtered.map((po) => (
            <div key={po.id} className="rounded-xl border border-[#e3e3e3] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8d9e07]">{po.invoiceNo}</span>
                <span className="text-xs text-[#a6a6a5]">{formatDateId(po.date)}</span>
              </div>
              <div className="text-sm font-bold text-[#080804]">{po.supplierName}</div>
              <div className="text-xs text-[#a6a6a5]">
                {po.items.map((i) => `${i.productName} (${i.qty})`).join(', ')}
              </div>
              <div className="pt-2 border-t border-[#e3e3e3] flex items-center justify-between text-xs font-bold">
                <span>Total</span>
                <span>{formatRupiah(po.totalAmount)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e3e3e3] text-[11px] font-semibold uppercase tracking-wider text-[#a6a6a5]">
                <th className="py-3 pr-3">No. PO</th>
                <th className="py-3 px-3">Tanggal</th>
                <th className="py-3 px-3">Supplier</th>
                <th className="py-3 px-3">Rincian Barang</th>
                <th className="py-3 px-3 text-right">Qty</th>
                <th className="py-3 pl-3 text-right">Total Nilai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e3e3]/70 text-sm">
              {filtered.map((po) => {
                const qty = po.items.reduce((s, i) => s + i.qty, 0);
                return (
                  <tr key={po.id}>
                    <td className="py-3.5 pr-3 font-bold text-xs">{po.invoiceNo}</td>
                    <td className="py-3.5 px-3 text-xs text-[#a6a6a5]">{formatDateId(po.date)}</td>
                    <td className="py-3.5 px-3 font-semibold">{po.supplierName}</td>
                    <td className="py-3.5 px-3 text-xs text-[#a6a6a5]">
                      {po.items.map((i) => `${i.productName} (${i.qty})`).join(', ')}
                    </td>
                    <td className="py-3.5 px-3 text-right font-semibold">{qty}</td>
                    <td className="py-3.5 pl-3 text-right font-bold">
                      {formatRupiah(po.totalAmount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

