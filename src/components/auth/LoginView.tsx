import React, { useState } from 'react';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Lock,
  ShoppingBag,
  ShoppingCart,
  Tag,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_USERS } from '../../data/seed';
import { APP_INFO } from '../../utils/format';

export function LoginView() {
  const { loginWithCredentials, loginAsDemoUser } = useApp();
  const [username, setUsername] = useState('manajer');
  const [password, setPassword] = useState('123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = loginWithCredentials(username, password);
    if (!res.ok) {
      setError(res.error ?? 'Gagal masuk.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f3f2] flex flex-col justify-between p-4 sm:p-6 lg:p-10">
      <div className="max-w-6xl w-full mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Brand & Role Overview Panel (Black #080804 + Primary #e4f468) */}
        <div className="lg:col-span-5 bg-[#080804] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2d2d2d] flex items-center justify-center">
                <Box className="w-6 h-6 text-[#bfcf3f]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold tracking-tight">{APP_INFO.name}</span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#2d2d2d] text-[#e4f468]">
                    v{APP_INFO.version}
                  </span>
                </div>
                <p className="text-xs text-[#a6a6a5]">Application for Inventory & Trading</p>
              </div>
            </div>

            <h1 className="mt-7 text-2xl sm:text-[26px] font-semibold leading-[115%]">
              Kelola Persediaan, Pembelian, Penjualan & Penetapan Harga.
            </h1>
            <p className="mt-3 text-sm text-[#a6a6a5] leading-relaxed">
              Setiap transaksi pembelian menambah stok otomatis, penetapan harga jual dikelola oleh
              Manajer Penjualan, dan transaksi penjualan mengurangi stok secara real-time.
            </p>

            <div className="mt-5 space-y-2.5">
              <div className="rounded-xl bg-[#2d2d2d]/70 p-3 border border-white/5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#e4f468]">
                  <ShoppingCart className="w-4 h-4" />
                  <span>Bagian Pembelian</span>
                </div>
                <p className="mt-1 text-[11px] text-[#a6a6a5]">
                  Master Barang, Master Supplier, Transaksi & Laporan Pembelian, Laporan Stok.
                </p>
              </div>
              <div className="rounded-xl bg-[#2d2d2d]/70 p-3 border border-white/5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#e4f468]">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Bagian Penjualan</span>
                </div>
                <p className="mt-1 text-[11px] text-[#a6a6a5]">
                  Master Barang, Master Customer, Transaksi & Laporan Penjualan (harga terkunci),
                  Laporan Stok.
                </p>
              </div>
              <div className="rounded-xl bg-[#2d2d2d]/70 p-3 border border-[#e4f468]/20">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#e4f468]">
                  <Tag className="w-4 h-4" />
                  <span>Manajer Penjualan (M. Nur Said)</span>
                </div>
                <p className="mt-1 text-[11px] text-[#a6a6a5]">
                  Transaksi Penetapan Harga Jual, Transaksi Penjualan, dan Laporan Penjualan.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#a6a6a5]">
            <span>Author: {APP_INFO.author}</span>
            <span>Versi {APP_INFO.version}</span>
          </div>
        </div>

        {/* Right Login Form & 1-Click Role Simulation */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8d9e07]">
              <Lock className="w-3.5 h-3.5" />
              <span>Simulasi Login Role Pengguna</span>
            </div>
            <h2 className="mt-2 text-[22px] sm:text-2xl font-semibold text-[#080804]">
              Masuk ke Workspace SaidTory
            </h2>
            <p className="mt-1 text-sm text-[#a6a6a5]">
              Pilih akun simulasi sesuai role secara langsung atau gunakan formulir login di bawah.
            </p>

            {/* Quick Role Login Cards (3 roles) */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DEMO_USERS.map((user) => {
                const summary =
                  user.role === 'pembelian'
                    ? 'Pembelian, Supplier & Stok'
                    : user.role === 'penjualan'
                      ? 'Penjualan & Customer'
                      : 'Tetapkan Harga & Penjualan';
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => loginAsDemoUser(user.role)}
                    className="group text-left rounded-2xl border border-[#e3e3e3] hover:border-[#080804] bg-[#f3f3f2]/60 hover:bg-[#f7fcd2] p-3.5 transition-all min-h-[44px] cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-9 h-9 rounded-full bg-[#e4f468] text-[#080804] font-bold text-xs flex items-center justify-center shrink-0">
                          {user.initials}
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#080804] bg-white px-2 py-1 rounded-full border border-[#e3e3e3] group-hover:bg-[#080804] group-hover:text-white transition-colors">
                          Masuk <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                      <p className="mt-3 text-xs font-bold text-[#080804] leading-snug">
                        {user.roleLabel}
                      </p>
                      <p className="text-xs text-[#a6a6a5] mt-0.5">{user.name}</p>
                    </div>
                    <div className="mt-2.5 flex items-center gap-1 text-[11px] font-medium text-[#8d9e07]">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{summary}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#e3e3e3]" />
              <span className="text-xs font-medium text-[#a6a6a5]">atau login manual</span>
              <div className="h-px flex-1 bg-[#e3e3e3]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#fff2f2] text-[#fb3b3b] px-4 py-3 text-sm font-medium"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="login-username"
                    className="block text-xs font-semibold text-[#080804] mb-1.5"
                  >
                    Username
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="pembelian / penjualan / manajer"
                    className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] bg-white px-3.5 text-base sm:text-sm text-[#080804] focus:outline-none focus:border-[#080804]"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#080804] mb-1.5"
                  >
                    Kata Sandi
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Kata sandi demo: 123"
                    className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] bg-white px-3.5 text-base sm:text-sm text-[#080804] focus:outline-none focus:border-[#080804]"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <p className="text-xs text-[#a6a6a5]">
                  Akun demo: <code className="text-[#080804] font-semibold">pembelian</code>,{' '}
                  <code className="text-[#080804] font-semibold">penjualan</code>, atau{' '}
                  <code className="text-[#080804] font-semibold">manajer</code> (sandi:{' '}
                  <code className="text-[#080804] font-semibold">123</code>)
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-xl bg-[#080804] text-white text-sm font-semibold hover:bg-[#2d2d2d] transition-colors cursor-pointer"
                >
                  <UserCheck className="w-4 h-4 text-[#e4f468]" />
                  Masuk Aplikasi
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
