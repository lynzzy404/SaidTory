import React, { useMemo, useState } from 'react';
import { ArrowRight, Eye, Plus, Search, Tag, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PriceSettingTransaction } from '../../types/inventory';
import { formatDateId, formatRupiah, toLocalDateKey } from '../../utils/format';
import { canAccessPenetapanHarga } from '../../utils/rbac';
import { AccessDenied } from '../common/AccessDenied';
import { Modal } from '../common/Modal';

interface DraftPriceLine {
  productId: string;
  newSellPrice: number;
}

export function PriceSettingView() {
  const { currentUser, store, globalSearch, submitPriceSetting } = useApp();
  if (!currentUser || !canAccessPenetapanHarga(currentUser.role)) {
    return <AccessDenied page="penetapan-harga" />;
  }

  const [localSearch, setLocalSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailTx, setDetailTx] = useState<PriceSettingTransaction | null>(null);
  const [formError, setFormError] = useState('');

  const [date, setDate] = useState(toLocalDateKey(new Date()));
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<DraftPriceLine[]>([]);

  const productMap = useMemo(
    () => new Map(store.products.map((p) => [p.id, p])),
    [store.products],
  );

  const filteredProducts = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return store.products.filter((p) => {
      if (!q) return true;
      return (
        p.code.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [globalSearch, localSearch, store.products]);

  const openCreateModal = (preselectProductId?: string) => {
    const target = preselectProductId
      ? productMap.get(preselectProductId) ?? store.products[0]
      : store.products[0];
    setDate(toLocalDateKey(new Date()));
    setNotes('');
    setLines(target ? [{ productId: target.id, newSellPrice: target.sellPrice }] : []);
    setFormError('');
    setCreateOpen(true);
  };

  const addLine = () => {
    const usedIds = new Set(lines.map((l) => l.productId));
    const nextProd = store.products.find((p) => !usedIds.has(p.id)) ?? store.products[0];
    if (!nextProd) return;
    setLines((prev) => [...prev, { productId: nextProd.id, newSellPrice: nextProd.sellPrice }]);
  };

  const updateLineProduct = (index: number, productId: string) => {
    const prod = productMap.get(productId);
    setLines((prev) =>
      prev.map((l, idx) =>
        idx === index
          ? { ...l, productId, newSellPrice: prod ? prod.sellPrice : l.newSellPrice }
          : l,
      ),
    );
  };

  const updateLinePrice = (index: number, price: number) => {
    setLines((prev) =>
      prev.map((l, idx) => (idx === index ? { ...l, newSellPrice: Math.max(0, price) } : l)),
    );
  };

  const removeLine = (index: number) => {
    setLines((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const res = submitPriceSetting({ date, notes, lines });
    if (!res.ok) {
      setFormError(res.error ?? 'Gagal menyimpan penetapan harga jual.');
      return;
    }
    setCreateOpen(false);
  };

  const calcMarginPct = (buy: number, sell: number) => {
    if (sell <= 0) return 0;
    return Math.round(((sell - buy) / sell) * 100);
  };

  return (
    <div className="space-y-5">
      {/* Banner Otoritas Manajer Penjualan */}
      <div className="bg-[#080804] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#2d2d2d] text-[#e4f468] text-[11px] font-semibold">
            <Tag className="w-3.5 h-3.5" />
            Wewenang Eksklusif Manajer Penjualan
          </div>
          <h2 className="mt-2 text-lg font-bold">Transaksi Penetapan Harga Jual</h2>
          <p className="text-xs text-[#a6a6a5] mt-0.5">
            Harga jual yang ditetapkan di sini otomatis mengunci harga pada transaksi Bagian
            Penjualan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreateModal()}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#e4f468] text-[#080804] text-sm font-bold hover:bg-[#bfcf3f] transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tetapkan Harga Jual
        </button>
      </div>

      {/* Daftar Harga Jual Aktif */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#080804]">Daftar Harga Jual Resmi Aktif</h3>
            <p className="text-xs text-[#a6a6a5]">
              Bandingkan harga pokok pembelian dengan harga jual yang berlaku saat ini
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#a6a6a5] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Cari barang atau kode..."
              className="w-full min-h-[42px] rounded-xl border border-[#e3e3e3] bg-[#f3f3f2]/50 pl-10 pr-3 text-base sm:text-sm"
            />
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {filteredProducts.map((p) => {
            const margin = p.sellPrice - p.purchasePrice;
            const marginPct = calcMarginPct(p.purchasePrice, p.sellPrice);
            return (
              <div key={p.id} className="rounded-xl border border-[#e3e3e3] p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold text-[#8d9e07]">{p.code}</span>
                    <div className="text-sm font-bold text-[#080804]">{p.name}</div>
                    <div className="text-xs text-[#a6a6a5]">
                      {p.category} • Stok: {p.stock} {p.unit}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      margin >= 0
                        ? 'bg-[#f7fcd2] text-[#8d9e07]'
                        : 'bg-[#fff2f2] text-[#fb3b3b]'
                    }`}
                  >
                    Margin {marginPct}%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs bg-[#f3f3f2]/70 rounded-xl p-3">
                  <div>
                    <span className="text-[#a6a6a5] block">Harga Beli</span>
                    <span className="font-semibold text-[#080804]">
                      {formatRupiah(p.purchasePrice)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#a6a6a5] block">Harga Jual Resmi</span>
                    <span className="font-bold text-[#080804]">{formatRupiah(p.sellPrice)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openCreateModal(p.id)}
                  className="w-full min-h-[40px] rounded-xl bg-[#080804] text-white text-xs font-semibold cursor-pointer"
                >
                  Ubah Harga Jual
                </button>
              </div>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e3e3e3] text-[11px] font-semibold uppercase tracking-wider text-[#a6a6a5]">
                <th className="py-3 pr-3">Kode</th>
                <th className="py-3 px-3">Nama Barang</th>
                <th className="py-3 px-3">Kategori</th>
                <th className="py-3 px-3 text-right">Harga Beli</th>
                <th className="py-3 px-3 text-right">Harga Jual Resmi</th>
                <th className="py-3 px-3 text-right">Margin</th>
                <th className="py-3 pl-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e3e3]/70 text-sm">
              {filteredProducts.map((p) => {
                const margin = p.sellPrice - p.purchasePrice;
                const marginPct = calcMarginPct(p.purchasePrice, p.sellPrice);
                return (
                  <tr key={p.id} className="hover:bg-[#f3f3f2]/50">
                    <td className="py-3 pr-3 font-bold text-xs">{p.code}</td>
                    <td className="py-3 px-3 font-semibold">{p.name}</td>
                    <td className="py-3 px-3 text-xs text-[#a6a6a5]">{p.category}</td>
                    <td className="py-3 px-3 text-right text-xs text-[#a6a6a5]">
                      {formatRupiah(p.purchasePrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-[#080804]">
                      {formatRupiah(p.sellPrice)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          margin >= 0
                            ? 'bg-[#f7fcd2] text-[#8d9e07]'
                            : 'bg-[#fff2f2] text-[#fb3b3b]'
                        }`}
                      >
                        {marginPct}%
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => openCreateModal(p.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#f3f3f2] hover:bg-[#e4f468] text-xs font-semibold text-[#080804] transition-colors cursor-pointer"
                      >
                        Ubah Harga
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Riwayat Transaksi Penetapan Harga Jual */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-[#080804]">
            Riwayat Transaksi Penetapan Harga Jual
          </h3>
          <span className="text-xs text-[#a6a6a5]">{store.priceSettings.length} dokumen</span>
        </div>

        <div className="space-y-2.5">
          {store.priceSettings.map((tx) => (
            <div
              key={tx.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-[#e3e3e3] bg-[#f3f3f2]/40"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#8d9e07]">{tx.docNo}</span>
                  <span className="text-xs text-[#a6a6a5]">• {formatDateId(tx.date)}</span>
                </div>
                <div className="text-sm font-semibold text-[#080804] mt-0.5">
                  {tx.items.length} barang ditetapkan oleh {tx.userName}
                </div>
                {tx.notes && <div className="text-xs text-[#a6a6a5] mt-0.5">{tx.notes}</div>}
              </div>

              <button
                type="button"
                onClick={() => setDetailTx(tx)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-white border border-[#e3e3e3] hover:bg-[#e4f468] text-xs font-semibold text-[#080804] cursor-pointer self-start sm:self-center"
              >
                <Eye className="w-3.5 h-3.5" />
                Lihat Rincian
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Buat Transaksi Penetapan Harga */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Transaksi Penetapan Harga Jual"
        subtitle={`Ditetapkan oleh ${currentUser.name} (Manajer Penjualan)`}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl bg-[#fff2f2] text-[#fb3b3b] px-3.5 py-2.5 text-xs font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Tanggal Berlaku</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Keterangan / Alasan</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Penyesuaian harga jual bulanan"
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[#080804]">Daftar Barang & Harga Baru</label>
              <button
                type="button"
                onClick={addLine}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#8d9e07] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Barang
              </button>
            </div>

            <div className="space-y-2.5">
              {lines.map((line, index) => {
                const prod = productMap.get(line.productId);
                const belowCost = prod ? line.newSellPrice < prod.purchasePrice : false;
                const pct = prod ? calcMarginPct(prod.purchasePrice, line.newSellPrice) : 0;
                return (
                  <div
                    key={index}
                    className={`rounded-xl border p-3 space-y-2.5 ${
                      belowCost
                        ? 'border-[#fbb708] bg-[#fffcea]/70'
                        : 'border-[#e3e3e3] bg-[#f3f3f2]/40'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Pilih barang baris ${index + 1}`}
                        value={line.productId}
                        onChange={(e) => updateLineProduct(index, e.target.value)}
                        className="flex-1 min-h-[42px] rounded-xl border border-[#e3e3e3] bg-white px-3 text-base sm:text-sm"
                      >
                        {store.products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.code} — {p.name}
                          </option>
                        ))}
                      </select>
                      {lines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLine(index)}
                          aria-label="Hapus baris"
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-[#fb3b3b] hover:bg-[#fff2f2] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                      <div className="text-xs">
                        <span className="text-[#a6a6a5] block">Harga Beli / Lama</span>
                        <span className="font-semibold text-[#080804]">
                          {prod ? formatRupiah(prod.purchasePrice) : '-'} /{' '}
                          {prod ? formatRupiah(prod.sellPrice) : '-'}
                        </span>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#080804] mb-1">
                          Harga Jual Baru (Rp)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={line.newSellPrice}
                          onChange={(e) => updateLinePrice(index, Number(e.target.value))}
                          required
                          className="w-full min-h-[40px] rounded-xl border border-[#e3e3e3] bg-white px-3 text-base sm:text-sm font-semibold"
                        />
                      </div>
                      <div className="sm:text-right text-xs">
                        <span className="text-[#a6a6a5] block">Estimasi Margin</span>
                        <span
                          className={`font-bold ${belowCost ? 'text-[#fb3b3b]' : 'text-[#8d9e07]'}`}
                        >
                          {pct}% ({prod ? formatRupiah(line.newSellPrice - prod.purchasePrice) : '-'})
                        </span>
                      </div>
                    </div>

                    {belowCost && (
                      <p className="text-[11px] font-semibold text-[#b77f00]">
                        Perhatian: Harga jual baru berada di bawah harga beli!
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="min-h-[44px] px-4 rounded-xl bg-[#f3f3f2] text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#080804] text-white text-sm font-semibold hover:bg-[#2d2d2d] cursor-pointer"
            >
              Simpan & Tetapkan Harga
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail Dokumen Penetapan Harga */}
      <Modal
        open={Boolean(detailTx)}
        onClose={() => setDetailTx(null)}
        title={detailTx ? `Rincian ${detailTx.docNo}` : ''}
        subtitle={detailTx ? `Oleh ${detailTx.userName} • ${formatDateId(detailTx.date)}` : ''}
      >
        {detailTx && (
          <div className="space-y-3">
            {detailTx.items.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-[#f3f3f2]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="font-bold text-[#080804]">{item.productName}</div>
                  <div className="text-[#a6a6a5]">{item.productCode}</div>
                </div>
                <div className="flex items-center gap-2 font-semibold">
                  <span className="text-[#a6a6a5] line-through">
                    {formatRupiah(item.oldSellPrice)}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#8d9e07]" />
                  <span className="text-[#080804] font-bold">
                    {formatRupiah(item.newSellPrice)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

