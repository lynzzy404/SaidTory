import React, { useMemo, useState } from 'react';
import { Edit2, Mail, MapPin, Phone, Plus, Search, Trash2, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCategory, Supplier } from '../../types/inventory';
import { canAccessPembelian } from '../../utils/rbac';
import { AccessDenied } from '../common/AccessDenied';
import { Modal } from '../common/Modal';

const CATEGORIES: ProductCategory[] = [
  'Elektronik',
  'Perlengkapan Kantor',
  'Aksesoris',
  'Pakaian Kerja',
  'Alas Kaki',
];

export function MasterSupplierView() {
  const { currentUser, store, globalSearch, saveSupplier, deleteSupplier } = useApp();
  if (!currentUser || !canAccessPembelian(currentUser.role)) {
    return <AccessDenied page="supplier" />;
  }

  const [localSearch, setLocalSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [formError, setFormError] = useState('');

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [categoryFocus, setCategoryFocus] = useState<ProductCategory>('Elektronik');

  const filtered = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return store.suppliers.filter((s) => {
      if (!q) return true;
      return (
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q) ||
        s.categoryFocus.toLowerCase().includes(q)
      );
    });
  }, [globalSearch, localSearch, store.suppliers]);

  const openCreate = () => {
    setEditing(null);
    setFormError('');
    setCode(`SUP-${String(store.suppliers.length + 1).padStart(3, '0')}`);
    setName('');
    setContactPerson('');
    setPhone('');
    setEmail('');
    setAddress('');
    setCategoryFocus('Elektronik');
    setModalOpen(true);
  };

  const openEdit = (s: Supplier) => {
    setEditing(s);
    setFormError('');
    setCode(s.code);
    setName(s.name);
    setContactPerson(s.contactPerson);
    setPhone(s.phone);
    setEmail(s.email);
    setAddress(s.address);
    setCategoryFocus(s.categoryFocus);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const res = saveSupplier({
      id: editing?.id,
      code,
      name,
      contactPerson,
      phone,
      email,
      address,
      categoryFocus,
    });
    if (!res.ok) {
      setFormError(res.error ?? 'Gagal menyimpan supplier.');
      return;
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#a6a6a5] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Cari kode, nama supplier, PIC..."
            className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] bg-[#f3f3f2]/50 pl-10 pr-3 text-base sm:text-sm focus:outline-none focus:border-[#080804]"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#080804] text-white text-sm font-semibold hover:bg-[#2d2d2d] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#e4f468]" />
          Tambah Supplier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((s) => (
          <div
            key={s.id}
            className="bg-white rounded-2xl p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)] flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#f7fcd2] text-[#8d9e07] flex items-center justify-center shrink-0">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-[#8d9e07]">{s.code}</span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#f3f3f2] text-[#080804]">
                        {s.categoryFocus}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#080804] mt-0.5">{s.name}</h3>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    aria-label={`Ubah ${s.name}`}
                    className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[#e4f468] text-[#080804] cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSupplier(s.id)}
                    aria-label={`Hapus ${s.name}`}
                    className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[#fff2f2] text-[#fb3b3b] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-[#a6a6a5]">
                <div className="text-[#080804] font-medium">PIC: {s.contactPerson}</div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>{s.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{s.email}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{s.address}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Ubah Master Supplier' : 'Tambah Supplier Baru'}
        subtitle="Kelola data pemasok untuk transaksi pembelian barang"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl bg-[#fff2f2] text-[#fb3b3b] px-3.5 py-2.5 text-xs font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Kode Supplier</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Kategori Utama</label>
              <select
                value={categoryFocus}
                onChange={(e) => setCategoryFocus(e.target.value as ProductCategory)}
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
            <label className="block text-xs font-semibold mb-1">Nama Perusahaan / Supplier</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Kontak Person (PIC)</label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">No. Telepon / WhatsApp</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Alamat Lengkap</label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              className="w-full rounded-xl border border-[#e3e3e3] p-3 text-base sm:text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] px-4 rounded-xl bg-[#f3f3f2] text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#080804] text-white text-sm font-semibold hover:bg-[#2d2d2d] cursor-pointer"
            >
              Simpan Supplier
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

