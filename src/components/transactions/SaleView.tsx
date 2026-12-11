import React, { useMemo, useState } from 'react';
import { Eye, Lock, Plus, Search, ShoppingBag, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SaleTransaction } from '../../types/inventory';
import { formatDateId, formatRupiah, toLocalDateKey } from '../../utils/format';
import { canAccessPenjualan, canEditSellPrice } from '../../utils/rbac';
import { AccessDenied } from '../common/AccessDenied';
import { Modal } from '../common/Modal';

interface DraftLine {
  productId: string;
  qty: number;
  unitPrice: number;
}

export function SaleView() {
  const { currentUser, store, globalSearch, submitSale } = useApp();
  if (!currentUser || !canAccessPenjualan(currentUser.role)) {
    return <AccessDenied page="penjualan" />;
  }

  const canAdjustPrice = canEditSellPrice(currentUser.role);
  const [localSearch, setLocalSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailTx, setDetailTx] = useState<SaleTransaction | null>(null);
  const [formError, setFormError] = useState('');

  const [customerId, setCustomerId] = useState(store.customers[0]?.id ?? '');
  const [date, setDate] = useState(toLocalDateKey(new Date()));
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<DraftLine[]>([]);

  const productMap = useMemo(
    () => new Map(store.products.map((p) => [p.id, p])),
    [store.products],
  );

  const availableProducts = useMemo(
    () => store.products.filter((p) => p.stock > 0),
    [store.products],
  );

  const filtered = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return store.sales.filter((so) => {
      if (!q) return true;
      return (
        so.invoiceNo.toLowerCase().includes(q) ||
        so.customerName.toLowerCase().includes(q) ||
        so.items.some((i) => i.productName.toLowerCase().includes(q))
      );
    });
  }, [globalSearch, localSearch, store.sales]);

  const openCreateModal = () => {
    const firstProd = availableProducts[0] ?? store.products[0];
    setCustomerId(store.customers[0]?.id ?? '');
    setDate(toLocalDateKey(new Date()));
    setNotes('');
    setLines(
      firstProd ? [{ productId: firstProd.id, qty: 1, unitPrice: firstProd.sellPrice }] : [],
    );
    setFormError('');
    setCreateOpen(true);
  };

  const addLine = () => {
    const firstProd = availableProducts[0] ?? store.products[0];
    if (!firstProd) return;
    setLines((prev) => [
      ...prev,
      { productId: firstProd.id, qty: 1, unitPrice: firstProd.sellPrice },
    ]);
  };

  const updateLineProduct = (index: number, productId: string) => {
    const prod = productMap.get(productId);
    setLines((prev) =>
      prev.map((l, idx) =>
        idx === index ? { ...l, productId, unitPrice: prod ? prod.sellPrice : l.unitPrice } : l,
      ),
    );
  };

  const updateLineField = (index: number, field: 'qty' | 'unitPrice', value: number) => {
    setLines((prev) =>
      prev.map((l, idx) => (idx === index ? { ...l, [field]: Math.max(0, value) } : l)),
    );
  };

  const removeLine = (index: number) => {
    setLines((prev) => prev.filter((_, idx) => idx !== index));
  };

  const draftTotal = lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const res = submitSale({
      customerId,
      date,
      notes,
      lines,
    });
    if (!res.ok) {
      setFormError(res.error ?? 'Gagal mencatat transaksi penjualan.');
      return;
    }
    setCreateOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#a6a6a5] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Cari nomor SO, customer, barang..."
            className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] bg-[#f3f3f2]/50 pl-10 pr-3 text-base sm:text-sm focus:outline-none focus:border-[#080804]"
          />
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#080804] text-white text-sm font-semibold hover:bg-[#2d2d2d] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#e4f468]" />
          Catat Penjualan Baru
        </button>
      </div>

      {/* Sales List */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#8d9e07]" />
            <h2 className="text-base font-bold text-[#080804]">Riwayat Transaksi Penjualan</h2>
          </div>
          <span className="text-xs text-[#a6a6a5]">{filtered.length} transaksi</span>
        </div>

        {/* Mobile Card View */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {filtered.map((so) => {
            const totalUnits = so.items.reduce((s, i) => s + i.qty, 0);
            return (
              <div key={so.id} className="rounded-2xl border border-[#e3e3e3] p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-[#8d9e07]">{so.invoiceNo}</span>
                    <h3 className="text-sm font-bold text-[#080804]">{so.customerName}</h3>
                    <p className="text-xs text-[#a6a6a5]">{formatDateId(so.date)}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#f3f3f2] text-[#080804]">
                    -{totalUnits} unit
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#e3e3e3]">
                  <div>
                    <span className="text-[11px] text-[#a6a6a5] block">Total Penjualan</span>
                    <span className="text-sm font-bold text-[#080804]">
                      {formatRupiah(so.totalAmount)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailTx(so)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#f3f3f2] text-xs font-semibold text-[#080804] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Detail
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
                <th className="py-3 pr-3">No. Penjualan</th>
                <th className="py-3 px-3">Tanggal</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3 text-right">Item / Qty</th>
                <th className="py-3 px-3 text-right">Total Penjualan</th>
                <th className="py-3 px-3">Petugas</th>
                <th className="py-3 pl-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e3e3]/70 text-sm">
              {filtered.map((so) => {
                const totalUnits = so.items.reduce((s, i) => s + i.qty, 0);
                return (
                  <tr key={so.id} className="hover:bg-[#f3f3f2]/50 transition-colors">
                    <td className="py-3.5 pr-3 font-bold text-xs text-[#080804]">
                      {so.invoiceNo}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#a6a6a5]">{formatDateId(so.date)}</td>
                    <td className="py-3.5 px-3 font-semibold text-[#080804]">{so.customerName}</td>
                    <td className="py-3.5 px-3 text-right text-xs">
                      <span className="px-2.5 py-1 rounded-full bg-[#f3f3f2] text-[#080804] font-semibold">
                        {so.items.length} SKU (-{totalUnits})
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-[#080804]">
                      {formatRupiah(so.totalAmount)}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#a6a6a5]">{so.userName}</td>
                    <td className="py-3.5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDetailTx(so)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f3f3f2] hover:bg-[#e4f468] text-xs font-semibold text-[#080804] transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Sale Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Transaksi Penjualan Baru"
        subtitle="Stok barang akan divalidasi dan otomatis berkurang setelah disimpan"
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
              <label className="block text-xs font-semibold mb-1">Customer</label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm bg-white"
              >
                {store.customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Tanggal Transaksi</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[#080804]">Daftar Barang Dijual</label>
              <button
                type="button"
                onClick={addLine}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#8d9e07] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Baris
              </button>
            </div>

            <div className="space-y-2.5">
              {lines.map((line, index) => {
                const prod = productMap.get(line.productId);
                const overStock = prod ? line.qty > prod.stock : false;
                return (
                  <div
                    key={index}
                    className={`rounded-xl border p-3 space-y-2.5 ${
                      overStock
                        ? 'border-[#fb3b3b] bg-[#fff2f2]/40'
                        : 'border-[#e3e3e3] bg-[#f3f3f2]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <select
                        aria-label={`Pilih barang baris ${index + 1}`}
                        value={line.productId}
                        onChange={(e) => updateLineProduct(index, e.target.value)}
                        className="flex-1 min-h-[42px] rounded-xl border border-[#e3e3e3] bg-white px-3 text-base sm:text-sm"
                      >
                        {store.products.map((p) => (
                          <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                            {p.code} — {p.name} (Tersedia: {p.stock} {p.unit})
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

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-end">
                      <div>
                        <label className="block text-[11px] font-medium text-[#a6a6a5] mb-1">
                          Qty (Maks {prod?.stock ?? 0} {prod?.unit ?? ''})
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={line.qty}
                          onChange={(e) => updateLineField(index, 'qty', Number(e.target.value))}
                          className="w-full min-h-[40px] rounded-xl border border-[#e3e3e3] bg-white px-3 text-base sm:text-sm"
                          required
                        />
                      </div>
                      <div>
                        <label className="flex items-center gap-1 text-[11px] font-medium text-[#a6a6a5] mb-1">
                          <span>Harga Jual Satuan</span>
                          {!canAdjustPrice && (
                            <span
                              title="Harga jual ditetapkan oleh Manajer Penjualan"
                              className="inline-flex items-center gap-0.5 text-[#8d9e07]"
                            >
                              <Lock className="w-3 h-3" />
                            </span>
                          )}
                        </label>
                        {canAdjustPrice ? (
                          <input
                            type="number"
                            min={1}
                            value={line.unitPrice}
                            onChange={(e) =>
                              updateLineField(index, 'unitPrice', Number(e.target.value))
                            }
                            className="w-full min-h-[40px] rounded-xl border border-[#e3e3e3] bg-white px-3 text-base sm:text-sm"
                            required
                          />
                        ) : (
                          <div className="w-full min-h-[40px] rounded-xl border border-[#e3e3e3] bg-[#f3f3f2] px-3 flex items-center justify-between text-sm font-semibold text-[#080804]">
                            <span>{formatRupiah(prod?.sellPrice ?? line.unitPrice)}</span>
                            <Lock className="w-3.5 h-3.5 text-[#a6a6a5]" />
                          </div>
                        )}
                      </div>
                      <div className="col-span-2 sm:col-span-1 text-right">
                        <span className="text-[11px] text-[#a6a6a5] block">Subtotal</span>
                        <span className="text-sm font-bold text-[#080804]">
                          {formatRupiah(line.qty * line.unitPrice)}
                        </span>
                      </div>
                    </div>

                    {overStock && prod && (
                      <p className="text-[11px] font-semibold text-[#fb3b3b]">
                        Jumlah melebihi stok tersedia ({prod.stock} {prod.unit}).
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Catatan (Opsional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Pengiriman via kurir toko"
              className="w-full min-h-[44px] rounded-xl border border-[#e3e3e3] px-3 text-base sm:text-sm"
            />
          </div>

          <div className="rounded-xl bg-[#e4f468] p-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#080804]">Total Penjualan</span>
            <span className="text-lg font-bold text-[#080804]">{formatRupiah(draftTotal)}</span>
          </div>

          <div className="flex items-center justify-end gap-2.5">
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
              Simpan & Kurangi Stok
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailTx)}
        onClose={() => setDetailTx(null)}
        title={detailTx ? `Detail Penjualan ${detailTx.invoiceNo}` : ''}
        subtitle={detailTx ? `${detailTx.customerName} • ${formatDateId(detailTx.date)}` : ''}
      >
        {detailTx && (
          <div className="space-y-4">
            <div className="space-y-2">
              {detailTx.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#f3f3f2]/70 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#080804]">{item.productName}</div>
                    <div className="text-[#a6a6a5]">
                      {item.productCode} • {item.qty} {item.unit} × {formatRupiah(item.unitPrice)}
                    </div>
                  </div>
                  <div className="font-bold text-[#080804]">{formatRupiah(item.subtotal)}</div>
                </div>
              ))}
            </div>
            {detailTx.notes && (
              <div className="text-xs text-[#a6a6a5]">
                Catatan: <span className="text-[#080804]">{detailTx.notes}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-3 border-t border-[#e3e3e3]">
              <span className="text-sm font-semibold">Total Penjualan</span>
              <span className="text-base font-bold text-[#080804]">
                {formatRupiah(detailTx.totalAmount)}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

