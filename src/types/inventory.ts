export type UserRole = 'pembelian' | 'penjualan' | 'manajer-penjualan';

export type PageId =
  | 'dashboard'
  | 'barang'
  | 'supplier'
  | 'customer'
  | 'pembelian'
  | 'penjualan'
  | 'penetapan-harga'
  | 'laporan-pembelian'
  | 'laporan-penjualan'
  | 'laporan-stok'
  | 'info';

export type ProductCategory =
  | 'Elektronik'
  | 'Perlengkapan Kantor'
  | 'Aksesoris'
  | 'Pakaian Kerja'
  | 'Alas Kaki';

export type StockStatus = 'Tersedia' | 'Menipis' | 'Habis';

export interface AppUser {
  id: string;
  name: string;
  username: string;
  password: string;
  role: UserRole;
  roleLabel: string;
  initials: string;
  department: string;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  categoryFocus: ProductCategory;
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  segment: 'Korporat' | 'Retail';
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: ProductCategory;
  unit: string;
  purchasePrice: number;
  sellPrice: number;
  initialStock: number;
  stock: number;
  minStock: number;
  maxStock: number;
  defaultSupplierId: string;
}

export interface TransactionItem {
  productId: string;
  productCode: string;
  productName: string;
  unit: string;
  qty: number;
  unitPrice: number;
  subtotal: number;
}

export interface PurchaseTransaction {
  id: string;
  invoiceNo: string;
  date: string; // YYYY-MM-DD
  supplierId: string;
  supplierName: string;
  userId: string;
  userName: string;
  items: TransactionItem[];
  totalAmount: number;
  notes: string;
  createdAt: string; // ISO timestamp
}

export interface SaleTransaction {
  id: string;
  invoiceNo: string;
  date: string; // YYYY-MM-DD
  customerId: string;
  customerName: string;
  userId: string;
  userName: string;
  items: TransactionItem[];
  totalAmount: number;
  notes: string;
  createdAt: string; // ISO timestamp
}

export interface PriceSettingItem {
  productId: string;
  productCode: string;
  productName: string;
  unit: string;
  purchasePrice: number;
  oldSellPrice: number;
  newSellPrice: number;
}

export interface PriceSettingTransaction {
  id: string;
  docNo: string;
  date: string; // YYYY-MM-DD
  userId: string;
  userName: string;
  items: PriceSettingItem[];
  notes: string;
  createdAt: string; // ISO timestamp
}

export interface ActivityLog {
  id: string;
  timestamp: string; // ISO timestamp
  actorName: string;
  role: UserRole;
  scope: 'pembelian' | 'penjualan' | 'shared';
  message: string;
}

export interface InventoryStoreState {
  suppliers: Supplier[];
  customers: Customer[];
  products: Product[];
  purchases: PurchaseTransaction[];
  sales: SaleTransaction[];
  priceSettings: PriceSettingTransaction[];
  activities: ActivityLog[];
}
