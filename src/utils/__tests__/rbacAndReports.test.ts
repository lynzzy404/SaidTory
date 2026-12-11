import { describe, expect, it } from 'vitest';
import { createSeedState, DEMO_USERS } from '../../data/seed';
import {
  buildStockReportRows,
  createPriceSettingTransaction,
  createPurchaseTransaction,
  createSaleTransaction,
} from '../inventoryEngine';
import {
  canAccessLaporanStok,
  canAccessPage,
  canAccessPembelian,
  canAccessPenetapanHarga,
  canAccessPenjualan,
  canEditSellPrice,
} from '../rbac';
import { getStockStatus } from '../format';

describe('SaidTory End-to-End Integration & 3-Role RBAC', () => {
  it('simulates full purchase -> stock update -> sale -> stock report consistency cycle', () => {
    const initial = createSeedState(new Date('2026-12-11T10:00:00'));
    const buyer = DEMO_USERS.find((u) => u.role === 'pembelian')!;
    const seller = DEMO_USERS.find((u) => u.role === 'penjualan')!;

    const jacketBefore = initial.products.find((p) => p.code === 'BRG-107')!;
    expect(jacketBefore.stock).toBe(0);
    expect(getStockStatus(jacketBefore)).toBe('Habis');

    const buyResult = createPurchaseTransaction(initial, buyer, {
      supplierId: 'sup-3',
      date: '2026-12-11',
      notes: 'Restock jaket darurat',
      lines: [{ productId: jacketBefore.id, qty: 10 }],
    });
    expect(buyResult.ok).toBe(true);
    const afterBuy = buyResult.nextState!;
    const jacketAfterBuy = afterBuy.products.find((p) => p.code === 'BRG-107')!;
    expect(jacketAfterBuy.stock).toBe(10);
    expect(getStockStatus(jacketAfterBuy)).toBe('Tersedia');

    const sellResult = createSaleTransaction(afterBuy, seller, {
      customerId: 'cus-1',
      date: '2026-12-11',
      notes: 'Pengiriman ke korporat',
      lines: [{ productId: jacketBefore.id, qty: 4 }],
    });
    expect(sellResult.ok).toBe(true);
    const afterSell = sellResult.nextState!;
    const jacketAfterSell = afterSell.products.find((p) => p.code === 'BRG-107')!;
    expect(jacketAfterSell.stock).toBe(6);
    expect(getStockStatus(jacketAfterSell)).toBe('Menipis');

    const reportRows = buildStockReportRows(afterSell);
    for (const row of reportRows) {
      expect(row.product.stock).toBe(row.computedStock);
    }
    const jacketRow = reportRows.find((r) => r.product.code === 'BRG-107')!;
    expect(jacketRow.totalPurchased).toBe(20);
    expect(jacketRow.totalSold).toBe(20);
    expect(jacketRow.computedStock).toBe(6);
  });

  it('prevents selling more than available stock across duplicate lines in one invoice', () => {
    const state = createSeedState(new Date('2026-12-11T10:00:00'));
    const seller = DEMO_USERS.find((u) => u.role === 'penjualan')!;
    const chair = state.products.find((p) => p.code === 'BRG-103')!;
    expect(chair.stock).toBe(4);

    const res = createSaleTransaction(state, seller, {
      customerId: 'cus-2',
      date: '2026-12-11',
      notes: 'Multi-baris melebihi stok',
      lines: [
        { productId: chair.id, qty: 3 },
        { productId: chair.id, qty: 2 },
      ],
    });
    expect(res.ok).toBe(false);
    expect(res.error).toContain('tidak mencukupi');
  });

  it('allows Manajer Penjualan (M. Nur Said) to set sell price and locks Bagian Penjualan from altering it', () => {
    const state = createSeedState(new Date('2026-12-11T10:00:00'));
    const buyer = DEMO_USERS.find((u) => u.role === 'pembelian')!;
    const seller = DEMO_USERS.find((u) => u.role === 'penjualan')!;
    const manager = DEMO_USERS.find((u) => u.role === 'manajer-penjualan')!;

    expect(manager.name).toBe('M. Nur Said');

    // Buyer & Seller are blocked from Price Setting transaction
    expect(
      createPriceSettingTransaction(state, buyer, {
        date: '2026-12-11',
        notes: 'Coba',
        lines: [{ productId: 'prd-1', newSellPrice: 9500000 }],
      }).ok,
    ).toBe(false);

    expect(
      createPriceSettingTransaction(state, seller, {
        date: '2026-12-11',
        notes: 'Coba',
        lines: [{ productId: 'prd-1', newSellPrice: 9500000 }],
      }).ok,
    ).toBe(false);

    // Manajer Penjualan sets new sell price for prd-1 from 9,200,000 -> 9,600,000
    const priceRes = createPriceSettingTransaction(state, manager, {
      date: '2026-12-11',
      notes: 'Penyesuaian harga laptop',
      lines: [{ productId: 'prd-1', newSellPrice: 9600000 }],
    });
    expect(priceRes.ok).toBe(true);
    const afterPrice = priceRes.nextState!;
    expect(afterPrice.products.find((p) => p.id === 'prd-1')!.sellPrice).toBe(9600000);
    expect(afterPrice.priceSettings[0].items[0].oldSellPrice).toBe(9200000);
    expect(afterPrice.priceSettings[0].items[0].newSellPrice).toBe(9600000);

    // Bagian Penjualan CANNOT override the established sellPrice in Sale transaction
    const tamperedSale = createSaleTransaction(afterPrice, seller, {
      customerId: 'cus-1',
      date: '2026-12-11',
      notes: 'Coba ubah harga',
      lines: [{ productId: 'prd-1', qty: 1, unitPrice: 8000000 }],
    });
    expect(tamperedSale.ok).toBe(false);
    expect(tamperedSale.error).toContain('tidak diperbolehkan mengubah harga jual');

    // Bagian Penjualan uses the official price automatically
    const validSale = createSaleTransaction(afterPrice, seller, {
      customerId: 'cus-1',
      date: '2026-12-11',
      notes: 'Harga resmi',
      lines: [{ productId: 'prd-1', qty: 2 }],
    });
    expect(validSale.ok).toBe(true);
    expect(validSale.created!.items[0].unitPrice).toBe(9600000);
    expect(validSale.created!.totalAmount).toBe(19200000);
  });

  it('strictly isolates permissions across Pembelian, Penjualan, and Manajer Penjualan', () => {
    expect(canAccessPembelian('pembelian')).toBe(true);
    expect(canAccessPembelian('penjualan')).toBe(false);
    expect(canAccessPembelian('manajer-penjualan')).toBe(false);

    expect(canAccessPenjualan('penjualan')).toBe(true);
    expect(canAccessPenjualan('manajer-penjualan')).toBe(true);
    expect(canAccessPenjualan('pembelian')).toBe(false);

    expect(canAccessPenetapanHarga('manajer-penjualan')).toBe(true);
    expect(canAccessPenetapanHarga('penjualan')).toBe(false);
    expect(canAccessPenetapanHarga('pembelian')).toBe(false);

    expect(canEditSellPrice('manajer-penjualan')).toBe(true);
    expect(canEditSellPrice('penjualan')).toBe(false);

    expect(canAccessLaporanStok('pembelian')).toBe(true);
    expect(canAccessLaporanStok('penjualan')).toBe(true);
    expect(canAccessLaporanStok('manajer-penjualan')).toBe(true);

    // Manajer Penjualan page matrix
    expect(canAccessPage('manajer-penjualan', 'penetapan-harga')).toBe(true);
    expect(canAccessPage('manajer-penjualan', 'penjualan')).toBe(true);
    expect(canAccessPage('manajer-penjualan', 'laporan-penjualan')).toBe(true);
    expect(canAccessPage('manajer-penjualan', 'pembelian')).toBe(false);
    expect(canAccessPage('manajer-penjualan', 'laporan-pembelian')).toBe(false);
    expect(canAccessPage('manajer-penjualan', 'supplier')).toBe(false);
  });
});
