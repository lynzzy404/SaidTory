import {
  ActivityLog,
  AppUser,
  InventoryStoreState,
  PriceSettingItem,
  PriceSettingTransaction,
  Product,
  PurchaseTransaction,
  SaleTransaction,
  TransactionItem,
} from '../types/inventory';

export interface DraftLineInput {
  productId: string;
  qty: number;
  unitPrice?: number;
}

export interface PriceSettingLineInput {
  productId: string;
  newSellPrice: number;
}

export interface TransactionResult<T> {
  ok: boolean;
  error?: string;
  nextState?: InventoryStoreState;
  created?: T;
}

export function generateNextInvoiceNo(
  prefix: 'PO' | 'SO' | 'PHJ',
  existingCount: number,
): string {
  const year = new Date().getFullYear();
  const num = String(existingCount + 1).padStart(3, '0');
  return `${prefix}-${year}-${num}`;
}

export function createPurchaseTransaction(
  state: InventoryStoreState,
  user: AppUser,
  params: {
    supplierId: string;
    date: string;
    notes: string;
    lines: DraftLineInput[];
  },
): TransactionResult<PurchaseTransaction> {
  if (user.role !== 'pembelian') {
    return {
      ok: false,
      error: 'Akses ditolak: hanya Bagian Pembelian yang dapat membuat transaksi pembelian.',
    };
  }

  const supplier = state.suppliers.find((s) => s.id === params.supplierId);
  if (!supplier) {
    return { ok: false, error: 'Supplier tidak ditemukan.' };
  }

  const validLines = params.lines.filter((l) => l.qty > 0);
  if (validLines.length === 0) {
    return { ok: false, error: 'Pilih minimal 1 barang dengan jumlah lebih dari 0.' };
  }

  const productMap = new Map(state.products.map((p) => [p.id, p]));
  const qtyByProduct = new Map<string, number>();
  const txItems: TransactionItem[] = [];

  for (const line of validLines) {
    const product = productMap.get(line.productId);
    if (!product) {
      return { ok: false, error: 'Salah satu barang tidak ditemukan di Master Barang.' };
    }
    const unitPrice = line.unitPrice && line.unitPrice > 0 ? line.unitPrice : product.purchasePrice;
    txItems.push({
      productId: product.id,
      productCode: product.code,
      productName: product.name,
      unit: product.unit,
      qty: line.qty,
      unitPrice,
      subtotal: line.qty * unitPrice,
    });
    qtyByProduct.set(product.id, (qtyByProduct.get(product.id) ?? 0) + line.qty);
  }

  const totalAmount = txItems.reduce((sum, item) => sum + item.subtotal, 0);
  const totalQty = txItems.reduce((sum, item) => sum + item.qty, 0);
  const invoiceNo = generateNextInvoiceNo('PO', state.purchases.length);
  const nowIso = new Date().toISOString();

  const created: PurchaseTransaction = {
    id: `pur-${Date.now()}`,
    invoiceNo,
    date: params.date,
    supplierId: supplier.id,
    supplierName: supplier.name,
    userId: user.id,
    userName: user.name,
    items: txItems,
    totalAmount,
    notes: params.notes.trim(),
    createdAt: nowIso,
  };

  const nextProducts: Product[] = state.products.map((p) => {
    const added = qtyByProduct.get(p.id) ?? 0;
    if (added === 0) return p;
    return {
      ...p,
      stock: p.stock + added,
    };
  });

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    timestamp: nowIso,
    actorName: user.name,
    role: user.role,
    scope: 'pembelian',
    message: `Mencatat pembelian ${invoiceNo} dari ${supplier.name} (${totalQty} unit masuk).`,
  };

  return {
    ok: true,
    created,
    nextState: {
      ...state,
      products: nextProducts,
      purchases: [created, ...state.purchases],
      activities: [activity, ...state.activities],
    },
  };
}

export function createSaleTransaction(
  state: InventoryStoreState,
  user: AppUser,
  params: {
    customerId: string;
    date: string;
    notes: string;
    lines: DraftLineInput[];
  },
): TransactionResult<SaleTransaction> {
  if (user.role !== 'penjualan' && user.role !== 'manajer-penjualan') {
    return {
      ok: false,
      error:
        'Akses ditolak: hanya Bagian Penjualan atau Manajer Penjualan yang dapat membuat transaksi penjualan.',
    };
  }

  const customer = state.customers.find((c) => c.id === params.customerId);
  if (!customer) {
    return { ok: false, error: 'Customer tidak ditemukan.' };
  }

  const validLines = params.lines.filter((l) => l.qty > 0);
  if (validLines.length === 0) {
    return { ok: false, error: 'Pilih minimal 1 barang dengan jumlah lebih dari 0.' };
  }

  const productMap = new Map(state.products.map((p) => [p.id, p]));
  const qtyByProduct = new Map<string, number>();

  for (const line of validLines) {
    qtyByProduct.set(line.productId, (qtyByProduct.get(line.productId) ?? 0) + line.qty);
  }

  // Validate aggregate stock per product and price lock rule
  for (const [productId, requestedQty] of qtyByProduct.entries()) {
    const product = productMap.get(productId);
    if (!product) {
      return { ok: false, error: 'Salah satu barang tidak ditemukan di Master Barang.' };
    }
    if (requestedQty > product.stock) {
      return {
        ok: false,
        error: `Stok "${product.name}" tidak mencukupi (tersedia ${product.stock} ${product.unit}, diminta ${requestedQty} ${product.unit}).`,
      };
    }
  }

  for (const line of validLines) {
    const product = productMap.get(line.productId)!;
    if (
      user.role === 'penjualan' &&
      line.unitPrice !== undefined &&
      line.unitPrice !== product.sellPrice
    ) {
      return {
        ok: false,
        error: `Bagian Penjualan tidak diperbolehkan mengubah harga jual "${product.name}" yang telah ditetapkan oleh Manajer Penjualan.`,
      };
    }
  }

  const txItems: TransactionItem[] = validLines.map((line) => {
    const product = productMap.get(line.productId)!;
    const unitPrice =
      user.role === 'manajer-penjualan' && line.unitPrice && line.unitPrice > 0
        ? line.unitPrice
        : product.sellPrice;
    return {
      productId: product.id,
      productCode: product.code,
      productName: product.name,
      unit: product.unit,
      qty: line.qty,
      unitPrice,
      subtotal: line.qty * unitPrice,
    };
  });

  const totalAmount = txItems.reduce((sum, item) => sum + item.subtotal, 0);
  const totalQty = txItems.reduce((sum, item) => sum + item.qty, 0);
  const invoiceNo = generateNextInvoiceNo('SO', state.sales.length);
  const nowIso = new Date().toISOString();

  const created: SaleTransaction = {
    id: `sal-${Date.now()}`,
    invoiceNo,
    date: params.date,
    customerId: customer.id,
    customerName: customer.name,
    userId: user.id,
    userName: user.name,
    items: txItems,
    totalAmount,
    notes: params.notes.trim(),
    createdAt: nowIso,
  };

  const nextProducts: Product[] = state.products.map((p) => {
    const sold = qtyByProduct.get(p.id) ?? 0;
    if (sold === 0) return p;
    return {
      ...p,
      stock: p.stock - sold,
    };
  });

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    timestamp: nowIso,
    actorName: user.name,
    role: user.role,
    scope: 'penjualan',
    message: `Mencatat penjualan ${invoiceNo} ke ${customer.name} (${totalQty} unit keluar).`,
  };

  return {
    ok: true,
    created,
    nextState: {
      ...state,
      products: nextProducts,
      sales: [created, ...state.sales],
      activities: [activity, ...state.activities],
    },
  };
}

export function createPriceSettingTransaction(
  state: InventoryStoreState,
  user: AppUser,
  params: {
    date: string;
    notes: string;
    lines: PriceSettingLineInput[];
  },
): TransactionResult<PriceSettingTransaction> {
  if (user.role !== 'manajer-penjualan') {
    return {
      ok: false,
      error:
        'Akses ditolak: hanya Manajer Penjualan yang berwenang melakukan transaksi penetapan harga jual.',
    };
  }

  if (params.lines.length === 0) {
    return { ok: false, error: 'Pilih minimal 1 barang untuk penetapan harga jual.' };
  }

  const productMap = new Map(state.products.map((p) => [p.id, p]));
  const updatedPriceByProduct = new Map<string, number>();
  const items: PriceSettingItem[] = [];

  for (const line of params.lines) {
    const product = productMap.get(line.productId);
    if (!product) {
      return { ok: false, error: 'Salah satu barang tidak ditemukan di Master Barang.' };
    }
    if (!Number.isFinite(line.newSellPrice) || line.newSellPrice <= 0) {
      return {
        ok: false,
        error: `Harga jual baru untuk "${product.name}" harus lebih dari Rp 0.`,
      };
    }

    items.push({
      productId: product.id,
      productCode: product.code,
      productName: product.name,
      unit: product.unit,
      purchasePrice: product.purchasePrice,
      oldSellPrice: product.sellPrice,
      newSellPrice: line.newSellPrice,
    });
    updatedPriceByProduct.set(product.id, line.newSellPrice);
  }

  const docNo = generateNextInvoiceNo('PHJ', state.priceSettings.length);
  const nowIso = new Date().toISOString();

  const created: PriceSettingTransaction = {
    id: `phj-${Date.now()}`,
    docNo,
    date: params.date,
    userId: user.id,
    userName: user.name,
    items,
    notes: params.notes.trim(),
    createdAt: nowIso,
  };

  const nextProducts = state.products.map((p) => {
    const nextPrice = updatedPriceByProduct.get(p.id);
    if (nextPrice === undefined) return p;
    return {
      ...p,
      sellPrice: nextPrice,
    };
  });

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    timestamp: nowIso,
    actorName: user.name,
    role: user.role,
    scope: 'penjualan',
    message: `Menetapkan harga jual resmi ${docNo} untuk ${items.length} barang.`,
  };

  return {
    ok: true,
    created,
    nextState: {
      ...state,
      products: nextProducts,
      priceSettings: [created, ...state.priceSettings],
      activities: [activity, ...state.activities],
    },
  };
}

export interface StockSummaryRow {
  product: Product;
  totalPurchased: number;
  totalSold: number;
  computedStock: number;
  inventoryValueAtBuy: number;
  inventoryValueAtSell: number;
}

export function buildStockReportRows(state: InventoryStoreState): StockSummaryRow[] {
  const purchasedByProduct = new Map<string, number>();
  const soldByProduct = new Map<string, number>();

  for (const po of state.purchases) {
    for (const item of po.items) {
      purchasedByProduct.set(
        item.productId,
        (purchasedByProduct.get(item.productId) ?? 0) + item.qty,
      );
    }
  }

  for (const so of state.sales) {
    for (const item of so.items) {
      soldByProduct.set(item.productId, (soldByProduct.get(item.productId) ?? 0) + item.qty);
    }
  }

  return state.products.map((product) => {
    const totalPurchased = purchasedByProduct.get(product.id) ?? 0;
    const totalSold = soldByProduct.get(product.id) ?? 0;
    return {
      product,
      totalPurchased,
      totalSold,
      computedStock: product.initialStock + totalPurchased - totalSold,
      inventoryValueAtBuy: product.stock * product.purchasePrice,
      inventoryValueAtSell: product.stock * product.sellPrice,
    };
  });
}
