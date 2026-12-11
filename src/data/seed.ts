import {
  ActivityLog,
  AppUser,
  Customer,
  InventoryStoreState,
  PriceSettingItem,
  PriceSettingTransaction,
  Product,
  PurchaseTransaction,
  SaleTransaction,
  Supplier,
  TransactionItem,
} from '../types/inventory';
import { getRelativeDayOffset } from '../utils/format';

export const DEMO_USERS: AppUser[] = [
  {
    id: 'usr-pembelian',
    name: 'Budi Santoso',
    username: 'pembelian',
    password: '123',
    role: 'pembelian',
    roleLabel: 'Bagian Pembelian',
    initials: 'BS',
    department: 'Divisi Pengadaan & Pembelian',
  },
  {
    id: 'usr-penjualan',
    name: 'Siti Rahmawati',
    username: 'penjualan',
    password: '123',
    role: 'penjualan',
    roleLabel: 'Bagian Penjualan',
    initials: 'SR',
    department: 'Divisi Pemasaran & Penjualan',
  },
  {
    id: 'usr-manajer-penjualan',
    name: 'M. Nur Said',
    username: 'manajer',
    password: '123',
    role: 'manajer-penjualan',
    roleLabel: 'Manajer Penjualan',
    initials: 'NS',
    department: 'Manajemen Penjualan & Penetapan Harga',
  },
];

function buildTxItem(product: Product, qty: number, priceType: 'buy' | 'sell'): TransactionItem {
  const unitPrice = priceType === 'buy' ? product.purchasePrice : product.sellPrice;
  return {
    productId: product.id,
    productCode: product.code,
    productName: product.name,
    unit: product.unit,
    qty,
    unitPrice,
    subtotal: qty * unitPrice,
  };
}

export function createSeedState(baseDate = new Date()): InventoryStoreState {
  const suppliers: Supplier[] = [
    {
      id: 'sup-1',
      code: 'SUP-001',
      name: 'PT Sumber Makmur Jaya',
      contactPerson: 'Hendra Wijaya',
      phone: '0812-8801-4421',
      email: 'order@sumbermakmur.co.id',
      address: 'Jl. Mangga Dua Raya No. 45, Jakarta Pusat',
      categoryFocus: 'Elektronik',
    },
    {
      id: 'sup-2',
      code: 'SUP-002',
      name: 'CV Prima Karya Mandiri',
      contactPerson: 'Ratna Sari',
      phone: '0813-2290-7714',
      email: 'sales@primakarya.id',
      address: 'Jl. Soekarno Hatta No. 118, Bandung',
      categoryFocus: 'Perlengkapan Kantor',
    },
    {
      id: 'sup-3',
      code: 'SUP-003',
      name: 'PT Tekstil Nusantara',
      contactPerson: 'Agus Setiawan',
      phone: '0811-3456-8890',
      email: 'b2b@tekstilnusantara.co.id',
      address: 'Jl. Rungkut Industri III No. 19, Surabaya',
      categoryFocus: 'Pakaian Kerja',
    },
    {
      id: 'sup-4',
      code: 'SUP-004',
      name: 'UD Alas Prima Sejahtera',
      contactPerson: 'Dedi Kurniawan',
      phone: '0815-9902-3100',
      email: 'kontak@alasprima.com',
      address: 'Jl. Raya Serang Km 12, Tangerang',
      categoryFocus: 'Alas Kaki',
    },
  ];

  const customers: Customer[] = [
    {
      id: 'cus-1',
      code: 'CUS-001',
      name: 'PT Maju Bersama Abadi',
      contactPerson: 'Rizky Pratama',
      phone: '0812-7741-9002',
      email: 'procurement@majubersama.co.id',
      address: 'Gedung Graha Kirana Lt. 5, Jakarta Utara',
      segment: 'Korporat',
    },
    {
      id: 'cus-2',
      code: 'CUS-002',
      name: 'Toko Sinar Harapan',
      contactPerson: 'Dewi Anggraini',
      phone: '0856-9112-3340',
      email: 'sinarharapan.toko@gmail.com',
      address: 'Jl. Ahmad Yani No. 82, Bekasi',
      segment: 'Retail',
    },
    {
      id: 'cus-3',
      code: 'CUS-003',
      name: 'CV Karya Gemilang',
      contactPerson: 'Fajar Nugroho',
      phone: '0813-4420-5518',
      email: 'purchasing@karyagemilang.id',
      address: 'Jl. Margonda Raya No. 210, Depok',
      segment: 'Korporat',
    },
    {
      id: 'cus-4',
      code: 'CUS-004',
      name: 'Toko Berkah Sentosa',
      contactPerson: 'Nurul Hidayah',
      phone: '0878-6601-2299',
      email: 'berkahsentosa@gmail.com',
      address: 'Jl. Pajajaran No. 54, Bogor',
      segment: 'Retail',
    },
  ];

  const baseProducts: Product[] = [
    {
      id: 'prd-1',
      code: 'BRG-101',
      name: 'Laptop Bisnis Pro 14"',
      category: 'Elektronik',
      unit: 'Unit',
      purchasePrice: 7500000,
      sellPrice: 9200000,
      initialStock: 8,
      stock: 8,
      minStock: 5,
      maxStock: 30,
      defaultSupplierId: 'sup-1',
    },
    {
      id: 'prd-2',
      code: 'BRG-102',
      name: 'Mouse Wireless Ergonomis',
      category: 'Elektronik',
      unit: 'Pcs',
      purchasePrice: 145000,
      sellPrice: 225000,
      initialStock: 20,
      stock: 20,
      minStock: 15,
      maxStock: 80,
      defaultSupplierId: 'sup-1',
    },
    {
      id: 'prd-3',
      code: 'BRG-103',
      name: 'Kursi Kerja Mesh Pro',
      category: 'Perlengkapan Kantor',
      unit: 'Unit',
      purchasePrice: 1150000,
      sellPrice: 1650000,
      initialStock: 5,
      stock: 5,
      minStock: 6,
      maxStock: 25,
      defaultSupplierId: 'sup-2',
    },
    {
      id: 'prd-4',
      code: 'BRG-104',
      name: 'Kertas HVS A4 80gr',
      category: 'Perlengkapan Kantor',
      unit: 'Rim',
      purchasePrice: 42000,
      sellPrice: 58000,
      initialStock: 30,
      stock: 30,
      minStock: 25,
      maxStock: 150,
      defaultSupplierId: 'sup-2',
    },
    {
      id: 'prd-5',
      code: 'BRG-105',
      name: 'Tas Ransel Laptop 15.6"',
      category: 'Aksesoris',
      unit: 'Pcs',
      purchasePrice: 210000,
      sellPrice: 325000,
      initialStock: 12,
      stock: 12,
      minStock: 10,
      maxStock: 50,
      defaultSupplierId: 'sup-1',
    },
    {
      id: 'prd-6',
      code: 'BRG-106',
      name: 'Kemeja Kerja Oxford',
      category: 'Pakaian Kerja',
      unit: 'Pcs',
      purchasePrice: 135000,
      sellPrice: 215000,
      initialStock: 15,
      stock: 15,
      minStock: 12,
      maxStock: 60,
      defaultSupplierId: 'sup-3',
    },
    {
      id: 'prd-7',
      code: 'BRG-107',
      name: 'Jaket Seragam Canvas',
      category: 'Pakaian Kerja',
      unit: 'Pcs',
      purchasePrice: 240000,
      sellPrice: 360000,
      initialStock: 6,
      stock: 6,
      minStock: 8,
      maxStock: 40,
      defaultSupplierId: 'sup-3',
    },
    {
      id: 'prd-8',
      code: 'BRG-108',
      name: 'Sepatu Safety Kulit Anti-Slip',
      category: 'Alas Kaki',
      unit: 'Pasang',
      purchasePrice: 380000,
      sellPrice: 540000,
      initialStock: 10,
      stock: 10,
      minStock: 8,
      maxStock: 40,
      defaultSupplierId: 'sup-4',
    },
    {
      id: 'prd-9',
      code: 'BRG-109',
      name: 'Headset Conference USB-C',
      category: 'Elektronik',
      unit: 'Unit',
      purchasePrice: 310000,
      sellPrice: 450000,
      initialStock: 8,
      stock: 8,
      minStock: 10,
      maxStock: 45,
      defaultSupplierId: 'sup-1',
    },
    {
      id: 'prd-10',
      code: 'BRG-110',
      name: 'Lanyard & ID Card Holder Kulit',
      category: 'Aksesoris',
      unit: 'Pcs',
      purchasePrice: 45000,
      sellPrice: 75000,
      initialStock: 25,
      stock: 25,
      minStock: 20,
      maxStock: 100,
      defaultSupplierId: 'sup-1',
    },
  ];

  const byId = Object.fromEntries(baseProducts.map((p) => [p.id, p]));
  const supById = Object.fromEntries(suppliers.map((s) => [s.id, s]));
  const cusById = Object.fromEntries(customers.map((c) => [c.id, c]));

  const mkDate = (offset: number, hour: number, minute: number) => {
    const dayStr = getRelativeDayOffset(offset, baseDate);
    return `${dayStr}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`;
  };

  const makePurchase = (
    id: string,
    invoiceNo: string,
    offsetDays: number,
    hour: number,
    supplierId: string,
    lines: Array<[string, number]>,
    notes: string,
  ): PurchaseTransaction => {
    const items = lines.map(([pid, qty]) => buildTxItem(byId[pid], qty, 'buy'));
    const totalAmount = items.reduce((acc, it) => acc + it.subtotal, 0);
    return {
      id,
      invoiceNo,
      date: getRelativeDayOffset(offsetDays, baseDate),
      supplierId,
      supplierName: supById[supplierId].name,
      userId: DEMO_USERS[0].id,
      userName: DEMO_USERS[0].name,
      items,
      totalAmount,
      notes,
      createdAt: mkDate(offsetDays, hour, 15),
    };
  };

  const makeSale = (
    id: string,
    invoiceNo: string,
    offsetDays: number,
    hour: number,
    customerId: string,
    lines: Array<[string, number]>,
    notes: string,
  ): SaleTransaction => {
    const items = lines.map(([pid, qty]) => buildTxItem(byId[pid], qty, 'sell'));
    const totalAmount = items.reduce((acc, it) => acc + it.subtotal, 0);
    return {
      id,
      invoiceNo,
      date: getRelativeDayOffset(offsetDays, baseDate),
      customerId,
      customerName: cusById[customerId].name,
      userId: DEMO_USERS[1].id,
      userName: DEMO_USERS[1].name,
      items,
      totalAmount,
      notes,
      createdAt: mkDate(offsetDays, hour, 30),
    };
  };

  const makePriceSetting = (
    id: string,
    docNo: string,
    offsetDays: number,
    hour: number,
    entries: Array<[string, number]>,
    notes: string,
  ): PriceSettingTransaction => {
    const manager = DEMO_USERS[2];
    const items: PriceSettingItem[] = entries.map(([pid, oldPrice]) => {
      const prod = byId[pid];
      return {
        productId: prod.id,
        productCode: prod.code,
        productName: prod.name,
        unit: prod.unit,
        purchasePrice: prod.purchasePrice,
        oldSellPrice: oldPrice,
        newSellPrice: prod.sellPrice,
      };
    });
    return {
      id,
      docNo,
      date: getRelativeDayOffset(offsetDays, baseDate),
      userId: manager.id,
      userName: manager.name,
      items,
      notes,
      createdAt: mkDate(offsetDays, hour, 0),
    };
  };

  const purchases: PurchaseTransaction[] = [
    makePurchase('pur-1', 'PO-2026-001', -5, 9, 'sup-1', [['prd-1', 7], ['prd-2', 25]], 'Restock perangkat elektronik mingguan'),
    makePurchase('pur-2', 'PO-2026-002', -4, 10, 'sup-2', [['prd-3', 8], ['prd-4', 80]], 'Pengadaan perlengkapan kantor'),
    makePurchase('pur-3', 'PO-2026-003', -3, 11, 'sup-3', [['prd-6', 30], ['prd-7', 10]], 'Stok seragam kerja batch 1'),
    makePurchase('pur-4', 'PO-2026-004', -2, 14, 'sup-1', [['prd-1', 5], ['prd-5', 15]], 'Tambahan stok laptop & tas kerja'),
    makePurchase('pur-5', 'PO-2026-005', -1, 10, 'sup-4', [['prd-8', 15]], 'Pengadaan sepatu safety proyek'),
    makePurchase('pur-6', 'PO-2026-006', 0, 9, 'sup-1', [['prd-2', 15], ['prd-9', 12], ['prd-10', 50]], 'Pengadaan aksesoris & headset terbaru'),
  ];

  const sales: SaleTransaction[] = [
    makeSale('sal-1', 'SO-2026-001', -5, 13, 'cus-1', [['prd-1', 3], ['prd-3', 5], ['prd-9', 8]], 'Order pengadaan divisi IT klien'),
    makeSale('sal-2', 'SO-2026-002', -4, 15, 'cus-2', [['prd-2', 10], ['prd-4', 25], ['prd-10', 25]], 'Pembelian stok toko retail'),
    makeSale('sal-3', 'SO-2026-003', -3, 16, 'cus-3', [['prd-5', 12], ['prd-6', 15], ['prd-7', 10]], 'Paket perlengkapan karyawan baru'),
    makeSale('sal-4', 'SO-2026-004', -2, 11, 'cus-4', [['prd-3', 4], ['prd-8', 7]], 'Order perlengkapan operasional'),
    makeSale('sal-5', 'SO-2026-005', -1, 14, 'cus-1', [['prd-1', 2], ['prd-4', 20], ['prd-9', 6]], 'Repeat order korporat'),
    makeSale('sal-6', 'SO-2026-006', 0, 11, 'cus-2', [['prd-2', 8], ['prd-5', 8], ['prd-7', 6]], 'Penjualan reguler hari ini'),
  ];

  const priceSettings: PriceSettingTransaction[] = [
    makePriceSetting(
      'phj-2',
      'PHJ-2026-002',
      -2,
      8,
      [
        ['prd-5', 310000],
        ['prd-6', 205000],
        ['prd-7', 345000],
        ['prd-8', 520000],
        ['prd-9', 430000],
        ['prd-10', 70000],
      ],
      'Penyesuaian harga jual resmi kuartal berjalan',
    ),
    makePriceSetting(
      'phj-1',
      'PHJ-2026-001',
      -6,
      8,
      [
        ['prd-1', 8950000],
        ['prd-2', 210000],
        ['prd-3', 1580000],
        ['prd-4', 55000],
      ],
      'Penetapan harga jual resmi produk elektronik & kantor',
    ),
  ];

  const stockDelta: Record<string, number> = {};
  for (const p of purchases) {
    for (const item of p.items) {
      stockDelta[item.productId] = (stockDelta[item.productId] ?? 0) + item.qty;
    }
  }
  for (const s of sales) {
    for (const item of s.items) {
      stockDelta[item.productId] = (stockDelta[item.productId] ?? 0) - item.qty;
    }
  }

  const products: Product[] = baseProducts.map((p) => ({
    ...p,
    stock: p.initialStock + (stockDelta[p.id] ?? 0),
  }));

  const activities: ActivityLog[] = [
    {
      id: 'act-1',
      timestamp: mkDate(0, 11, 30),
      actorName: 'Siti Rahmawati',
      role: 'penjualan',
      scope: 'penjualan',
      message: 'Mencatat penjualan SO-2026-006 ke Toko Sinar Harapan (22 unit keluar).',
    },
    {
      id: 'act-2',
      timestamp: mkDate(0, 10, 15),
      actorName: 'Budi Santoso',
      role: 'pembelian',
      scope: 'pembelian',
      message: 'Mencatat pembelian PO-2026-006 dari PT Sumber Makmur Jaya (77 unit masuk).',
    },
    {
      id: 'act-3',
      timestamp: mkDate(0, 9, 45),
      actorName: 'Budi Santoso',
      role: 'pembelian',
      scope: 'shared',
      message: 'Memperbarui stok minimum Jaket Seragam Canvas (BRG-107).',
    },
    {
      id: 'act-4',
      timestamp: mkDate(-1, 16, 0),
      actorName: 'Siti Rahmawati',
      role: 'penjualan',
      scope: 'penjualan',
      message: 'Menyelesaikan repeat order SO-2026-005 untuk PT Maju Bersama Abadi.',
    },
    {
      id: 'act-5',
      timestamp: mkDate(-1, 10, 15),
      actorName: 'Budi Santoso',
      role: 'pembelian',
      scope: 'pembelian',
      message: 'Menerima kiriman PO-2026-005 dari UD Alas Prima Sejahtera (15 pasang).',
    },
    {
      id: 'act-6',
      timestamp: mkDate(-2, 8, 30),
      actorName: 'M. Nur Said',
      role: 'manajer-penjualan',
      scope: 'penjualan',
      message: 'Menetapkan harga jual resmi PHJ-2026-002 untuk 6 barang.',
    },
  ];

  return {
    suppliers,
    customers,
    products,
    purchases,
    sales,
    priceSettings,
    activities,
  };
}
