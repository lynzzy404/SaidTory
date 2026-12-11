import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadCsv } from '../../utils/csvExport';
import { formatDateId, formatNumber, formatRupiah } from '../../utils/format';
import { canAccessPenjualan } from '../../utils/rbac';
import { AccessDenied } from '../common/AccessDenied';

export function SalesReportView() {
  const { currentUser, store } = useApp();
  if (!currentUser || !canAccessPenjualan(currentUser.role)) {
    return <AccessDenied page="laporan-penjualan" />;
  }

  const [customerFilter, setCustomerFilter] = useState('Semua');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filtered = useMemo(() => {
    return store.sales.filter((so) => {
      if (customerFilter !== 'Semua' && so.customerId !== customerFilter) return false;
      if (startDate && so.date < startDate) return false;
      if (endDate && so.date > endDate) return false;
      return true;
    });
  }, [customerFilter, endDate, startDate, store.sales]);

  const summary = useMemo(() => {
    const totalAmount = filtered.reduce((s, so) => s + so.totalAmount, 0);
    const totalUnits = filtered.reduce(
      (s, so) => s + so.items.reduce((is, it) => is + it.qty, 0),
      0,
    );
    return {
      count: filtered.length,
      totalAmount,
      totalUnits,
    };
  }, [filtered]);

  const byCustomer = useMemo(() => {
    const map = new Map<string, { name: string; count: number; units: number; total: number }>();
    for (const so of filtered) {
      const cur = map.get(so.customerId) ?? {
        name: so.customerName,
        count: 0,
        units: 0,
        total: 0,
      };
      cur.count += 1;
      cur.units += so.items.reduce((s, i) => s + i.qty, 0);
      cur.total += so.totalAmount;
      map.set(so.customerId, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [filtered]);

  const handleExport = () => {
    downloadCsv(
      'laporan-penjualan-saidtory.csv',
      ['No SO', 'Tanggal', 'Customer', 'Jumlah Item', 'Total Qty', 'Total Penjualan (Rp)', 'Petugas'],
      filtered.map((so) => [
        so.invoiceNo,
        so.date,
        so.customerName,
        so.items.length,
        so.items.reduce((s, i) => s + i.qty, 0),
        so.totalAmount,
        so.userName,
      ]),
    );
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)] flex flex-col lg:flex-row lg:items-end justify-between gap-3 no-print">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div>
            <label className="block text-[11px] font-semibold text-[#a6a6a5] mb-1">Customer</label>
            <select
              value={customerFilter}
              onChange={(e) => setCustomerFilter(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#e3e3e3] px-3 text-sm bg-white"
            >
              <option value="Semua">Semua Customer</option>
              {store.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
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
          <span className="text-xs font-medium text-[#a6a6a5]">Total Transaksi Penjualan</span>
          <div className="mt-2 text-2xl font-bold text-[#080804]">{summary.count} SO</div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <span className="text-xs font-medium text-[#a6a6a5]">Total Barang Terjual</span>
          <div className="mt-2 text-2xl font-bold text-[#080804]">
            {formatNumber(summary.totalUnits)} Unit
          </div>
        </div>
        <div className="bg-[#080804] text-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
          <span className="text-xs font-medium text-[#a6a6a5]">Total Omzet Penjualan</span>
          <div className="mt-2 text-2xl font-bold text-[#e4f468]">
            {formatRupiah(summary.totalAmount)}
          </div>
        </div>
      </div>

      {/* Breakdown per Customer */}
      <div className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
        <h2 className="text-base font-bold text-[#080804] mb-4">Rekapitulasi per Customer</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {byCustomer.map((cus) => (
            <div key={cus.name} className="rounded-xl bg-[#f3f3f2]/70 p-3.5">
              <div className="text-xs font-bold text-[#080804] truncate">{cus.name}</div>
              <div className="text-[11px] text-[#a6a6a5] mt-0.5">
                {cus.count} SO • {cus.units} unit terjual
              </div>
              <div className="text-sm font-bold text-[#080804] mt-2">{formatRupiah(cus.total)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
        <h2 className="text-base font-bold text-[#080804] mb-4">Rincian Transaksi Penjualan</h2>

        <div className="space-y-3 md:hidden">
          {filtered.map((so) => (
            <div key={so.id} className="rounded-xl border border-[#e3e3e3] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8d9e07]">{so.invoiceNo}</span>
                <span className="text-xs text-[#a6a6a5]">{formatDateId(so.date)}</span>
              </div>
              <div className="text-sm font-bold text-[#080804]">{so.customerName}</div>
              <div className="text-xs text-[#a6a6a5]">
                {so.items.map((i) => `${i.productName} (${i.qty})`).join(', ')}
              </div>
              <div className="pt-2 border-t border-[#e3e3e3] flex items-center justify-between text-xs font-bold">
                <span>Total</span>
                <span>{formatRupiah(so.totalAmount)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e3e3e3] text-[11px] font-semibold uppercase tracking-wider text-[#a6a6a5]">
                <th className="py-3 pr-3">No. SO</th>
                <th className="py-3 px-3">Tanggal</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Rincian Barang</th>
                <th className="py-3 px-3 text-right">Qty</th>
                <th className="py-3 pl-3 text-right">Total Omzet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e3e3]/70 text-sm">
              {filtered.map((so) => {
                const qty = so.items.reduce((s, i) => s + i.qty, 0);
                return (
                  <tr key={so.id}>
                    <td className="py-3.5 pr-3 font-bold text-xs">{so.invoiceNo}</td>
                    <td className="py-3.5 px-3 text-xs text-[#a6a6a5]">{formatDateId(so.date)}</td>
                    <td className="py-3.5 px-3 font-semibold">{so.customerName}</td>
                    <td className="py-3.5 px-3 text-xs text-[#a6a6a5]">
                      {so.items.map((i) => `${i.productName} (${i.qty})`).join(', ')}
                    </td>
                    <td className="py-3.5 px-3 text-right font-semibold">{qty}</td>
                    <td className="py-3.5 pl-3 text-right font-bold">
                      {formatRupiah(so.totalAmount)}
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

