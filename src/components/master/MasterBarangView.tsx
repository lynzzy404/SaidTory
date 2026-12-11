import React, { useMemo, useState } from 'react';
import { Edit2, Lock, PackagePlus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product, ProductCategory, StockStatus } from '../../types/inventory';
import { formatRupiah, getStockStatus } from '../../utils/format';
import { canEditSellPrice } from '../../utils/rbac';
import { Modal } from '../common/Modal';
import { StatusPill } from '../common/StatusPill';

const CATEGORIES: ProductCategory[] = [
  'Elektronik',
  'Perlengkapan Kantor',
  'Aksesoris',
  'Pakaian Kerja',
  'Alas Kaki',
];

export function MasterBarangView() {
  const { currentUser, store, globalSearch, saveProduct, deleteProduct } = useApp();
  const isBuyer = currentUser?.role === 'pembelian';
  const isSellPriceLocked = currentUser ? !canEditSellPrice(currentUser.role) && currentUser.role === 'penjualan' : false;

  const [localSearch, setLocalSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | ProductCategory>('Semua');
  const [statusFilter, setStatusFilter] = useState<'Semua' | StockStatus>('Semua');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [formError, setFormError] = useState('');

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Elektronik');
  const [unit, setUnit] = useState('Pcs');
  const [purchasePrice, setPurchasePrice] = useState('0');
  const [sellPrice, setSellPrice] = useState('0');
  const [initialStock, setInitialStock] = useState('0');
  const [minStock, setMinStock] = useState('5');
  const [maxStock, setMaxStock] = useState('50');
  const [defaultSupplierId, setDefaultSupplierId] = useState(store.suppliers[0]?.id ?? '');

  const filtered = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return store.products.filter((p) => {
      if (categoryFilter !== 'Semua' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'Semua' && getStockStatus(p) !== statusFilter) return false;
      if (!q) return true;
      return (
        p.code.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, globalSearch, localSearch, statusFilter, store.products]);

  const openCreate = () => {
    setEditing(null);
    setFormError('');
    setCode(`BRG-${101 + store.products.length}`);
    setName('');
    setCategory('Elektronik');
    setUnit('Pcs');
    setPurchasePrice('100000');
    setSellPrice('150000');
    setInitialStock('10');
    setMinStock('5');
    setMaxStock('50');
    setDefaultSupplierId(store.suppliers[0]?.id ?? '');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setFormError('');
    setCode(p.code);
    setName(p.name);
    setCategory(p.category);
    setUnit(p.unit);
    setPurchasePrice(String(p.purchasePrice));
    setSellPrice(String(p.sellPrice));
    setInitialStock(String(p.initialStock));
    setMinStock(String(p.minStock));
    setMaxStock(String(p.maxStock));
    setDefaultSupplierId(p.defaultSupplierId);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const res = saveProduct({
      id: editing?.id,
      code,
      name,
      category,
      unit,
      purchasePrice: Number(purchasePrice) || 0,
      sellPrice: Number(sellPrice) || 0,
      initialStock: editing ? editing.initialStock : Number(initialStock) || 0,
      minStock: Number(minStock) || 0,
      maxStock: Number(maxStock) || 10,
      defaultSupplierId,
    });
    if (!res.ok) {
      setFormError(res.error ?? 'Gagal menyimpan barang.');
      return;
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#a6a6a5] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Cari kode atau nama barang..."
              className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] bg-[#f3f3f2]/50 pl-10 pr-3 text-base sm:text-sm focus:outline-none focus:border-[#080804]"
            />
          </div>

          <select
            aria-label="Filter kategori"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'Semua' | ProductCategory)}
            className="min-h-[44px] rounded-xl border border-[#e3e3e3] bg-white px-3 text-sm font-medium text-[#080804]"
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
            className="min-h-[44px] rounded-xl border border-[#e3e3e3] bg-white px-3 text-sm font-medium text-[#080804]"
          >
            <option value="Semua">Semua Status</option>
            <option value="Tersedia">Tersedia</option>
            <option value="Menipis">Menipis</option>
            <option value="Habis">Habis</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#080804] text-white text-sm font-semibold hover:bg-[#2d2d2d] transition-colors cursor-pointer shrink-0"
        >
          <PackagePlus className="w-4 h-4 text-[#e4f468]" />
          Tambah Barang
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs text-[#a6a6a5]">
            Menampilkan <strong className="text-[#080804]">{filtered.length}</strong> dari{' '}
            {store.products.length} barang terdaftar
          </p>
        </div>

        {/* Mobile Card View */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {filtered.map((p) => {
            const status = getStockStatus(p);
            return (
              <div key={p.id} className="rounded-2xl border border-[#e3e3e3] p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-[#8d9e07]">{p.code}</span>
                    <h3 className="text-sm font-bold text-[#080804]">{p.name}</h3>
                    <p className="text-xs text-[#a6a6a5]">{p.category}</p>
                  </div>
                  <StatusPill status={status} />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-[#f3f3f2]/70 rounded-xl p-3">
                  <div>
                    <span className="text-[#a6a6a5] block">Harga Beli</span>
                    <span className="font-semibold text-[#080804]">
                      {formatRupiah(p.purchasePrice)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#a6a6a5] block">Harga Jual</span>
                    <span className="font-semibold text-[#080804]">
                      {formatRupiah(p.sellPrice)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#a6a6a5] block">Stok Saat Ini</span>
                    <span className="font-bold text-[#080804]">
                      {p.stock} {p.unit}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#a6a6a5] block">Stok Min</span>
                    <span className="font-medium text-[#080804]">
                      {p.minStock} {p.unit}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#f3f3f2] text-xs font-semibold text-[#080804] cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#fff2f2] text-xs font-semibold text-[#fb3b3b] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e3e3e3] text-[11px] font-semibold uppercase tracking-wider text-[#a6a6a5]">
                <th className="py-3 pr-3 whitespace-nowrap">Kode</th>
                <th className="py-3 px-3">Nama Barang</th>
                <th className="py-3 px-3">Kategori</th>
                <th className="py-3 px-3 text-right">Harga Beli</th>
                <th className="py-3 px-3 text-right">Harga Jual</th>
                <th className="py-3 px-3 text-right">Stok</th>
                <th className="py-3 px-3 text-right">Min</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 pl-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e3e3]/70 text-sm">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#f3f3f2]/50 transition-colors">
                  <td className="py-3.5 pr-3 whitespace-nowrap text-xs font-bold text-[#080804]">
                    {p.code}
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-[#080804]">{p.name}</td>
                  <td className="py-3.5 px-3 text-xs text-[#a6a6a5]">{p.category}</td>
                  <td
                    className={`py-3.5 px-3 text-right ${isBuyer ? 'font-bold text-[#080804]' : 'text-[#a6a6a5]'}`}
                  >
                    {formatRupiah(p.purchasePrice)}
                  </td>
                  <td
                    className={`py-3.5 px-3 text-right ${!isBuyer ? 'font-bold text-[#080804]' : 'text-[#a6a6a5]'}`}
                  >
                    {formatRupiah(p.sellPrice)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-bold text-[#080804]">
                    {p.stock} {p.unit}
                  </td>
                  <td className="py-3.5 px-3 text-right text-xs text-[#a6a6a5]">
                    {p.minStock} {p.unit}
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <StatusPill status={getStockStatus(p)} />
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        aria-label={`Ubah ${p.name}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#080804] hover:bg-[#e4f468] transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        aria-label={`Hapus ${p.name}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#fb3b3b] hover:bg-[#fff2f2] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-10 text-center text-sm text-[#a6a6a5]">
            Tidak ada barang yang cocok dengan filter pencarian.
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Ubah Data Barang' : 'Tambah Barang Baru'}
        subtitle="Data Master Barang terhubung langsung ke transaksi Pembelian & Penjualan"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl bg-[#fff2f2] text-[#fb3b3b] px-3.5 py-2.5 text-xs font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#080804] mb-1">Kode Barang</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#080804] mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#080804] mb-1">Nama Barang</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Printer Thermal Bluetooth"
              required
              className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#080804] mb-1">Satuan</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="Pcs / Unit / Rim"
                required
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#080804] mb-1">Harga Beli (Rp)</label>
              <input
                type="number"
                min={0}
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="flex items-center gap-1 text-xs font-semibold text-[#080804] mb-1">
                <span>Harga Jual (Rp)</span>
                {isSellPriceLocked && <Lock className="w-3 h-3 text-[#8d9e07]" />}
              </label>
              <input
                type="number"
                min={0}
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                disabled={isSellPriceLocked}
                required
                className={`w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm ${
                  isSellPriceLocked ? 'bg-[#f3f3f2] text-[#a6a6a5] cursor-not-allowed' : ''
                }`}
              />
              {isSellPriceLocked && (
                <p className="text-[11px] text-[#8d9e07] mt-1 font-medium">
                  Ditetapkan oleh Manajer Penjualan (tidak dapat diubah Bagian Penjualan).
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {!editing && (
              <div>
                <label className="block text-xs font-semibold text-[#080804] mb-1">Stok Awal</label>
                <input
                  type="number"
                  min={0}
                  value={initialStock}
                  onChange={(e) => setInitialStock(e.target.value)}
                  required
                  className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#080804] mb-1">Stok Minimum</label>
              <input
                type="number"
                min={0}
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#080804] mb-1">Kapasitas Maks</label>
              <input
                type="number"
                min={1}
                value={maxStock}
                onChange={(e) => setMaxStock(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] px-4 rounded-xl bg-[#f3f3f2] text-sm font-semibold text-[#080804] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#080804] text-white text-sm font-semibold hover:bg-[#2d2d2d] cursor-pointer"
            >
              Simpan Barang
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

