import { describe, expect, it } from 'vitest';
import { createSeedState, DEMO_USERS } from '../../data/seed';
import {
  buildStockReportRows,
  createPurchaseTransaction,
  createSaleTransaction,
} from '../inventoryEngine';
import { canAccessPage } from '../rbac';

describe('SaidTory Inventory Engine & RBAC', () => {
  it('seed data is internally consistent: stock equals initialStock + purchased - sold', () => {
    const state = createSeedState(new Date('2026-12-11T10:00:00'));
    const rows = buildStockReportRows(state);

    expect(state.suppliers.length).toBeGreaterThanOrEqual(4);
    expect(state.customers.length).toBeGreaterThanOrEqual(4);
    expect(state.products.length).toBeGreaterThanOrEqual(10);
    expect(state.purchases.length).toBeGreaterThanOrEqual(5);
    expect(state.sales.length).toBeGreaterThanOrEqual(5);

    for (const row of rows) {
      expect(row.product.stock).toBe(row.computedStock);
      expect(row.product.stock).toBeGreaterThanOrEqual(0);
    }
  });

  it('purchase transaction increases stock automatically and blocks penjualan role', () => {
    const state = createSeedState(new Date('2026-12-11T10:00:00'));
    const buyer = DEMO_USERS.find((u) => u.role === 'pembelian')!;
    const seller = DEMO_USERS.find((u) => u.role === 'penjualan')!;

    const denied = createPurchaseTransaction(state, seller, {
      supplierId: 'sup-1',
      date: '2026-12-11',
      notes: 'Coba beli',
      lines: [{ productId: 'prd-7', qty: 5 }],
    });
    expect(denied.ok).toBe(false);

    const beforeStock = state.products.find((p) => p.id === 'prd-7')!.stock;
    expect(beforeStock).toBe(0);

    const res = createPurchaseTransaction(state, buyer, {
      supplierId: 'sup-3',
      date: '2026-12-11',
      notes: 'Restock jaket',
      lines: [{ productId: 'prd-7', qty: 12 }],
    });

    expect(res.ok).toBe(true);
    const afterStock = res.nextState!.products.find((p) => p.id === 'prd-7')!.stock;
    expect(afterStock).toBe(12);
  });

  it('sale transaction decreases stock automatically, validates sufficient stock, and blocks pembelian role', () => {
    const state = createSeedState(new Date('2026-12-11T10:00:00'));
    const buyer = DEMO_USERS.find((u) => u.role === 'pembelian')!;
    const seller = DEMO_USERS.find((u) => u.role === 'penjualan')!;

    const denied = createSaleTransaction(state, buyer, {
      customerId: 'cus-1',
      date: '2026-12-11',
      notes: 'Coba jual',
      lines: [{ productId: 'prd-1', qty: 1 }],
    });
    expect(denied.ok).toBe(false);

    const overStock = createSaleTransaction(state, seller, {
      customerId: 'cus-1',
      date: '2026-12-11',
      notes: 'Jual melebihi stok',
      lines: [{ productId: 'prd-7', qty: 1 }], // stock is 0
    });
    expect(overStock.ok).toBe(false);

    const beforeStock = state.products.find((p) => p.id === 'prd-1')!.stock;
    const okSale = createSaleTransaction(state, seller, {
      customerId: 'cus-1',
      date: '2026-12-11',
      notes: 'Penjualan normal',
      lines: [{ productId: 'prd-1', qty: 3 }],
    });
    expect(okSale.ok).toBe(true);
    const afterStock = okSale.nextState!.products.find((p) => p.id === 'prd-1')!.stock;
    expect(afterStock).toBe(beforeStock - 3);
  });

  it('enforces strict role permissions on pages', () => {
    expect(canAccessPage('pembelian', 'pembelian')).toBe(true);
    expect(canAccessPage('pembelian', 'laporan-pembelian')).toBe(true);
    expect(canAccessPage('pembelian', 'penjualan')).toBe(false);
    expect(canAccessPage('pembelian', 'laporan-penjualan')).toBe(false);
    expect(canAccessPage('pembelian', 'laporan-stok')).toBe(true);

    expect(canAccessPage('penjualan', 'penjualan')).toBe(true);
    expect(canAccessPage('penjualan', 'laporan-penjualan')).toBe(true);
    expect(canAccessPage('penjualan', 'pembelian')).toBe(false);
    expect(canAccessPage('penjualan', 'laporan-pembelian')).toBe(false);
    expect(canAccessPage('penjualan', 'laporan-stok')).toBe(true);
  });
});

