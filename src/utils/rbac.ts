import { PageId, UserRole } from '../types/inventory';

export const ROLE_ALLOWED_PAGES: Record<UserRole, PageId[]> = {
  pembelian: [
    'dashboard',
    'barang',
    'supplier',
    'pembelian',
    'laporan-pembelian',
    'laporan-stok',
    'info',
  ],
  penjualan: [
    'dashboard',
    'barang',
    'customer',
    'penjualan',
    'laporan-penjualan',
    'laporan-stok',
    'info',
  ],
  'manajer-penjualan': [
    'dashboard',
    'penetapan-harga',
    'penjualan',
    'laporan-penjualan',
    'laporan-stok',
    'info',
  ],
};

export function canAccessPage(role: UserRole, page: PageId): boolean {
  return ROLE_ALLOWED_PAGES[role].includes(page);
}

export function canAccessPembelian(role: UserRole): boolean {
  return role === 'pembelian';
}

export function canAccessPenjualan(role: UserRole): boolean {
  return role === 'penjualan' || role === 'manajer-penjualan';
}

export function canAccessPenetapanHarga(role: UserRole): boolean {
  return role === 'manajer-penjualan';
}

export function canEditSellPrice(role: UserRole): boolean {
  return role === 'manajer-penjualan';
}

export function canAccessLaporanStok(_role: UserRole): boolean {
  return true;
}

export function getRequiredRoleLabel(page: PageId): string {
  switch (page) {
    case 'supplier':
    case 'pembelian':
    case 'laporan-pembelian':
      return 'Bagian Pembelian';
    case 'penetapan-harga':
      return 'Manajer Penjualan (M. Nur Said)';
    case 'customer':
      return 'Bagian Penjualan';
    case 'penjualan':
    case 'laporan-penjualan':
      return 'Bagian Penjualan atau Manajer Penjualan';
    case 'barang':
      return 'Bagian Pembelian atau Bagian Penjualan';
    default:
      return 'Pengguna Terotorisasi';
  }
}
