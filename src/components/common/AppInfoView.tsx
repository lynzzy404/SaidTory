import { Check, Lock, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { APP_INFO } from '../../utils/format';

export function AppInfoView() {
  const { currentUser, resetDemoData, logout } = useApp();

  const matrix = [
    { feature: 'Dashboard & Ringkasan Stok', pembelian: true, penjualan: true, manajer: true },
    { feature: 'Master Barang (Kelola Produk)', pembelian: true, penjualan: true, manajer: false },
    { feature: 'Master Supplier', pembelian: true, penjualan: false, manajer: false },
    { feature: 'Master Customer', pembelian: false, penjualan: true, manajer: false },
    {
      feature: 'Transaksi Penetapan Harga Jual',
      pembelian: false,
      penjualan: false,
      manajer: true,
    },
    { feature: 'Transaksi & Laporan Pembelian', pembelian: true, penjualan: false, manajer: false },
    { feature: 'Transaksi & Laporan Penjualan', pembelian: false, penjualan: true, manajer: true },
    { feature: 'Ubah Harga Jual Resmi', pembelian: false, penjualan: false, manajer: true },
    { feature: 'Laporan Stok', pembelian: true, penjualan: true, manajer: true },
  ];

  const renderBadge = (allowed: boolean) =>
    allowed ? (
      <span className="inline-flex w-7 h-7 rounded-full bg-[#f7fcd2] text-[#8d9e07] items-center justify-center">
        <Check className="w-4 h-4" />
      </span>
    ) : (
      <span className="inline-flex w-7 h-7 rounded-full bg-[#fff2f2] text-[#fb3b3b] items-center justify-center">
        <X className="w-4 h-4" />
      </span>
    );

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="bg-[#080804] text-white rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2d2d2d] text-[#e4f468] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Versi {APP_INFO.version}
            </span>
            <h2 className="mt-3 text-2xl font-bold">{APP_INFO.fullName}</h2>
            <p className="mt-2 text-sm text-[#a6a6a5] max-w-2xl leading-relaxed">
              SaidTory membantu perusahaan dagang mengelola persediaan barang, pembelian,
              penetapan harga jual, dan penjualan secara terintegrasi.
            </p>
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#a6a6a5]">
          <span>
            Author: <strong className="text-white">{APP_INFO.author}</strong>
          </span>
          <span>
            Pengguna aktif:{' '}
            <strong className="text-[#e4f468]">
              {currentUser?.name} ({currentUser?.roleLabel})
            </strong>
          </span>
        </div>
      </div>

      {/* Role Access Matrix */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-4 h-4 text-[#8d9e07]" />
          <h3 className="text-base font-bold text-[#080804]">Matriks Hak Akses Role Pengguna</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e3e3e3] text-[11px] font-semibold uppercase tracking-wider text-[#a6a6a5]">
                <th className="py-3 pr-3">Modul / Fitur</th>
                <th className="py-3 px-3 text-center">Bagian Pembelian</th>
                <th className="py-3 px-3 text-center">Bagian Penjualan</th>
                <th className="py-3 pl-3 text-center">Manajer Penjualan (M. Nur Said)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e3e3]/70 text-sm">
              {matrix.map((row) => (
                <tr key={row.feature}>
                  <td className="py-3 pr-3 font-medium text-[#080804]">{row.feature}</td>
                  <td className="py-3 px-3 text-center">{renderBadge(row.pembelian)}</td>
                  <td className="py-3 px-3 text-center">{renderBadge(row.penjualan)}</td>
                  <td className="py-3 pl-3 text-center">{renderBadge(row.manajer)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(8,8,4,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#080804]">Pengaturan Data Simulasi</h3>
          <p className="text-xs text-[#a6a6a5] mt-0.5">
            Kembalikan data Master Barang, Supplier, Customer, Penetapan Harga, Pembelian, dan
            Penjualan ke contoh awal.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#e4f468] text-[#080804] text-xs font-semibold hover:bg-[#bfcf3f] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Data Contoh
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#080804] text-white text-xs font-semibold hover:bg-[#2d2d2d] cursor-pointer"
          >
            Ganti Role Pengguna
          </button>
        </div>
      </div>
    </div>
  );
}
