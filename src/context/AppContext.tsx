import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createSeedState, DEMO_USERS } from '../data/seed';
import {
  ActivityLog,
  AppUser,
  Customer,
  InventoryStoreState,
  PageId,
  Product,
  Supplier,
  UserRole,
} from '../types/inventory';
import {
  createPriceSettingTransaction,
  createPurchaseTransaction,
  createSaleTransaction,
  DraftLineInput,
  PriceSettingLineInput,
} from '../utils/inventoryEngine';

const STORE_KEY = 'saidtory_store_v2026_001';
const SESSION_KEY = 'saidtory_session_v2026_001';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface ActionFeedback {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  currentUser: AppUser | null;
  activePage: PageId;
  store: InventoryStoreState;
  globalSearch: string;
  toast: ToastMessage | null;
  setGlobalSearch: (q: string) => void;
  dismissToast: () => void;
  showToast: (type: 'success' | 'error', message: string) => void;
  loginWithCredentials: (username: string, password: string) => ActionFeedback;
  loginAsDemoUser: (role: UserRole) => void;
  logout: () => void;
  navigate: (page: PageId) => void;
  resetDemoData: () => void;

  // Master Barang
  saveProduct: (
    input: Omit<Product, 'id' | 'stock' | 'initialStock'> & { id?: string; initialStock?: number },
  ) => ActionFeedback;
  deleteProduct: (id: string) => ActionFeedback;

  // Master Supplier (Pembelian)
  saveSupplier: (input: Omit<Supplier, 'id'> & { id?: string }) => ActionFeedback;
  deleteSupplier: (id: string) => ActionFeedback;

  // Master Customer (Penjualan)
  saveCustomer: (input: Omit<Customer, 'id'> & { id?: string }) => ActionFeedback;
  deleteCustomer: (id: string) => ActionFeedback;

  // Transactions
  submitPurchase: (params: {
    supplierId: string;
    date: string;
    notes: string;
    lines: DraftLineInput[];
  }) => ActionFeedback;
  submitSale: (params: {
    customerId: string;
    date: string;
    notes: string;
    lines: DraftLineInput[];
  }) => ActionFeedback;
  submitPriceSetting: (params: {
    date: string;
    notes: string;
    lines: PriceSettingLineInput[];
  }) => ActionFeedback;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialStore(): InventoryStoreState {
  const seed = createSeedState();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<InventoryStoreState>;
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.suppliers)) {
        return {
          suppliers: parsed.suppliers,
          customers: parsed.customers ?? seed.customers,
          products: parsed.products,
          purchases: parsed.purchases ?? seed.purchases,
          sales: parsed.sales ?? seed.sales,
          priceSettings: Array.isArray(parsed.priceSettings)
            ? parsed.priceSettings
            : seed.priceSettings,
          activities: parsed.activities ?? seed.activities,
        };
      }
    }
  } catch {
    // Fallback to seed
  }
  return seed;
}

function loadInitialUser(): AppUser | null {
  try {
    const savedId = localStorage.getItem(SESSION_KEY);
    if (!savedId) return null;
    return DEMO_USERS.find((u) => u.id === savedId) ?? null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<InventoryStoreState>(loadInitialStore);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(loadInitialUser);
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(SESSION_KEY, currentUser.id);
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [currentUser]);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ id: Date.now(), type, message });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const appendActivity = useCallback(
    (user: AppUser, scope: ActivityLog['scope'], message: string): ActivityLog => ({
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      actorName: user.name,
      role: user.role,
      scope,
      message,
    }),
    [],
  );

  const loginWithCredentials = useCallback(
    (username: string, password: string): ActionFeedback => {
      const normalized = username.trim().toLowerCase();
      const found = DEMO_USERS.find(
        (u) => u.username.toLowerCase() === normalized && u.password === password.trim(),
      );
      if (!found) {
        return { ok: false, error: 'Username atau kata sandi tidak sesuai.' };
      }
      setCurrentUser(found);
      setActivePage('dashboard');
      setGlobalSearch('');
      showToast('success', `Selamat datang, ${found.name} (${found.roleLabel}).`);
      return { ok: true };
    },
    [showToast],
  );

  const loginAsDemoUser = useCallback(
    (role: UserRole) => {
      const found = DEMO_USERS.find((u) => u.role === role);
      if (!found) return;
      setCurrentUser(found);
      setActivePage('dashboard');
      setGlobalSearch('');
      showToast('success', `Masuk sebagai ${found.name} (${found.roleLabel}).`);
    },
    [showToast],
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    setActivePage('dashboard');
    setGlobalSearch('');
  }, []);

  const navigate = useCallback((page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    setStore(fresh);
    showToast('success', 'Seluruh data contoh berhasil dikembalikan ke kondisi awal.');
  }, [showToast]);

  const saveProduct: AppContextValue['saveProduct'] = useCallback(
    (input) => {
      if (!currentUser) return { ok: false, error: 'Sesi pengguna berakhir.' };
      const code = input.code.trim().toUpperCase();
      const name = input.name.trim();
      if (!code || !name) {
        return { ok: false, error: 'Kode dan nama barang wajib diisi.' };
      }

      const duplicate = store.products.some(
        (p) => p.code.toUpperCase() === code && p.id !== input.id,
      );
      if (duplicate) {
        return { ok: false, error: `Kode barang "${code}" sudah terdaftar.` };
      }

      if (input.id) {
        const existing = store.products.find((p) => p.id === input.id);
        if (!existing) return { ok: false, error: 'Barang tidak ditemukan.' };

        // Enforce: Bagian Penjualan cannot modify sellPrice established by Manajer Penjualan
        if (
          currentUser.role === 'penjualan' &&
          Number(input.sellPrice) !== existing.sellPrice
        ) {
          return {
            ok: false,
            error:
              'Bagian Penjualan tidak diperbolehkan mengubah harga jual yang telah ditetapkan oleh Manajer Penjualan.',
          };
        }

        const effectiveSellPrice =
          currentUser.role === 'penjualan' ? existing.sellPrice : Number(input.sellPrice);

        const updated: Product = {
          ...existing,
          code,
          name,
          category: input.category,
          unit: input.unit.trim() || 'Pcs',
          purchasePrice: Number(input.purchasePrice),
          sellPrice: effectiveSellPrice,
          minStock: Number(input.minStock),
          maxStock: Math.max(Number(input.maxStock), Number(input.minStock) + 1),
          defaultSupplierId: input.defaultSupplierId,
        };
        const log = appendActivity(
          currentUser,
          'shared',
          `Memperbarui data Master Barang: ${updated.name} (${updated.code}).`,
        );
        setStore((prev) => ({
          ...prev,
          products: prev.products.map((p) => (p.id === updated.id ? updated : p)),
          activities: [log, ...prev.activities],
        }));
        showToast('success', `Barang "${updated.name}" berhasil diperbarui.`);
        return { ok: true };
      }

      const initialStock = Math.max(0, Number(input.initialStock ?? 0));
      const created: Product = {
        id: `prd-${Date.now()}`,
        code,
        name,
        category: input.category,
        unit: input.unit.trim() || 'Pcs',
        purchasePrice: Number(input.purchasePrice),
        sellPrice: currentUser.role === 'penjualan' ? 0 : Number(input.sellPrice),
        initialStock,
        stock: initialStock,
        minStock: Number(input.minStock),
        maxStock: Math.max(Number(input.maxStock), initialStock, Number(input.minStock) + 1),
        defaultSupplierId: input.defaultSupplierId,
      };
      const log = appendActivity(
        currentUser,
        'shared',
        `Menambahkan barang baru: ${created.name} (${created.code}) dengan stok awal ${created.stock} ${created.unit}.`,
      );
      setStore((prev) => ({
        ...prev,
        products: [created, ...prev.products],
        activities: [log, ...prev.activities],
      }));
      showToast('success', `Barang "${created.name}" berhasil ditambahkan.`);
      return { ok: true };
    },
    [appendActivity, currentUser, showToast, store.products],
  );

  const deleteProduct: AppContextValue['deleteProduct'] = useCallback(
    (id) => {
      if (!currentUser) return { ok: false, error: 'Sesi pengguna berakhir.' };
      const target = store.products.find((p) => p.id === id);
      if (!target) return { ok: false, error: 'Barang tidak ditemukan.' };

      const usedInPurchase = store.purchases.some((po) =>
        po.items.some((item) => item.productId === id),
      );
      const usedInSale = store.sales.some((so) =>
        so.items.some((item) => item.productId === id),
      );
      if (usedInPurchase || usedInSale) {
        const msg = `Barang "${target.name}" tidak dapat dihapus karena sudah tercatat pada riwayat transaksi.`;
        showToast('error', msg);
        return { ok: false, error: msg };
      }

      const log = appendActivity(
        currentUser,
        'shared',
        `Menghapus barang ${target.name} (${target.code}) dari Master Barang.`,
      );
      setStore((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
        activities: [log, ...prev.activities],
      }));
      showToast('success', `Barang "${target.name}" telah dihapus.`);
      return { ok: true };
    },
    [appendActivity, currentUser, showToast, store.products, store.purchases, store.sales],
  );

  const saveSupplier: AppContextValue['saveSupplier'] = useCallback(
    (input) => {
      if (!currentUser || currentUser.role !== 'pembelian') {
        return { ok: false, error: 'Hanya Bagian Pembelian yang dapat mengelola Master Supplier.' };
      }
      const code = input.code.trim().toUpperCase();
      const name = input.name.trim();
      if (!code || !name) return { ok: false, error: 'Kode dan nama supplier wajib diisi.' };

      const duplicate = store.suppliers.some(
        (s) => s.code.toUpperCase() === code && s.id !== input.id,
      );
      if (duplicate) return { ok: false, error: `Kode supplier "${code}" sudah terdaftar.` };

      if (input.id) {
        const updated: Supplier = { ...input, id: input.id, code, name };
        const log = appendActivity(
          currentUser,
          'pembelian',
          `Memperbarui data supplier ${updated.name} (${updated.code}).`,
        );
        setStore((prev) => ({
          ...prev,
          suppliers: prev.suppliers.map((s) => (s.id === updated.id ? updated : s)),
          activities: [log, ...prev.activities],
        }));
        showToast('success', `Supplier "${updated.name}" berhasil diperbarui.`);
        return { ok: true };
      }

      const created: Supplier = { ...input, id: `sup-${Date.now()}`, code, name };
      const log = appendActivity(
        currentUser,
        'pembelian',
        `Menambahkan supplier baru: ${created.name} (${created.code}).`,
      );
      setStore((prev) => ({
        ...prev,
        suppliers: [created, ...prev.suppliers],
        activities: [log, ...prev.activities],
      }));
      showToast('success', `Supplier "${created.name}" berhasil ditambahkan.`);
      return { ok: true };
    },
    [appendActivity, currentUser, showToast, store.suppliers],
  );

  const deleteSupplier: AppContextValue['deleteSupplier'] = useCallback(
    (id) => {
      if (!currentUser || currentUser.role !== 'pembelian') {
        return { ok: false, error: 'Hanya Bagian Pembelian yang dapat menghapus supplier.' };
      }
      const target = store.suppliers.find((s) => s.id === id);
      if (!target) return { ok: false, error: 'Supplier tidak ditemukan.' };
      const used = store.purchases.some((po) => po.supplierId === id);
      if (used) {
        const msg = `Supplier "${target.name}" masih terhubung dengan transaksi pembelian.`;
        showToast('error', msg);
        return { ok: false, error: msg };
      }
      const log = appendActivity(
        currentUser,
        'pembelian',
        `Menghapus supplier ${target.name} (${target.code}).`,
      );
      setStore((prev) => ({
        ...prev,
        suppliers: prev.suppliers.filter((s) => s.id !== id),
        activities: [log, ...prev.activities],
      }));
      showToast('success', `Supplier "${target.name}" telah dihapus.`);
      return { ok: true };
    },
    [appendActivity, currentUser, showToast, store.purchases, store.suppliers],
  );

  const saveCustomer: AppContextValue['saveCustomer'] = useCallback(
    (input) => {
      if (!currentUser || currentUser.role !== 'penjualan') {
        return { ok: false, error: 'Hanya Bagian Penjualan yang dapat mengelola Master Customer.' };
      }
      const code = input.code.trim().toUpperCase();
      const name = input.name.trim();
      if (!code || !name) return { ok: false, error: 'Kode dan nama customer wajib diisi.' };

      const duplicate = store.customers.some(
        (c) => c.code.toUpperCase() === code && c.id !== input.id,
      );
      if (duplicate) return { ok: false, error: `Kode customer "${code}" sudah terdaftar.` };

      if (input.id) {
        const updated: Customer = { ...input, id: input.id, code, name };
        const log = appendActivity(
          currentUser,
          'penjualan',
          `Memperbarui data customer ${updated.name} (${updated.code}).`,
        );
        setStore((prev) => ({
          ...prev,
          customers: prev.customers.map((c) => (c.id === updated.id ? updated : c)),
          activities: [log, ...prev.activities],
        }));
        showToast('success', `Customer "${updated.name}" berhasil diperbarui.`);
        return { ok: true };
      }

      const created: Customer = { ...input, id: `cus-${Date.now()}`, code, name };
      const log = appendActivity(
        currentUser,
        'penjualan',
        `Menambahkan customer baru: ${created.name} (${created.code}).`,
      );
      setStore((prev) => ({
        ...prev,
        customers: [created, ...prev.customers],
        activities: [log, ...prev.activities],
      }));
      showToast('success', `Customer "${created.name}" berhasil ditambahkan.`);
      return { ok: true };
    },
    [appendActivity, currentUser, showToast, store.customers],
  );

  const deleteCustomer: AppContextValue['deleteCustomer'] = useCallback(
    (id) => {
      if (!currentUser || currentUser.role !== 'penjualan') {
        return { ok: false, error: 'Hanya Bagian Penjualan yang dapat menghapus customer.' };
      }
      const target = store.customers.find((c) => c.id === id);
      if (!target) return { ok: false, error: 'Customer tidak ditemukan.' };
      const used = store.sales.some((so) => so.customerId === id);
      if (used) {
        const msg = `Customer "${target.name}" masih terhubung dengan transaksi penjualan.`;
        showToast('error', msg);
        return { ok: false, error: msg };
      }
      const log = appendActivity(
        currentUser,
        'penjualan',
        `Menghapus customer ${target.name} (${target.code}).`,
      );
      setStore((prev) => ({
        ...prev,
        customers: prev.customers.filter((c) => c.id !== id),
        activities: [log, ...prev.activities],
      }));
      showToast('success', `Customer "${target.name}" telah dihapus.`);
      return { ok: true };
    },
    [appendActivity, currentUser, showToast, store.customers, store.sales],
  );

  const submitPurchase: AppContextValue['submitPurchase'] = useCallback(
    (params) => {
      if (!currentUser) return { ok: false, error: 'Sesi pengguna berakhir.' };
      const result = createPurchaseTransaction(store, currentUser, params);
      if (!result.ok || !result.nextState || !result.created) {
        showToast('error', result.error ?? 'Gagal menyimpan transaksi pembelian.');
        return { ok: false, error: result.error };
      }
      setStore(result.nextState);
      showToast(
        'success',
        `Pembelian ${result.created.invoiceNo} tersimpan. Stok barang otomatis bertambah!`,
      );
      return { ok: true };
    },
    [currentUser, showToast, store],
  );

  const submitSale: AppContextValue['submitSale'] = useCallback(
    (params) => {
      if (!currentUser) return { ok: false, error: 'Sesi pengguna berakhir.' };
      const result = createSaleTransaction(store, currentUser, params);
      if (!result.ok || !result.nextState || !result.created) {
        showToast('error', result.error ?? 'Gagal menyimpan transaksi penjualan.');
        return { ok: false, error: result.error };
      }
      setStore(result.nextState);
      showToast(
        'success',
        `Penjualan ${result.created.invoiceNo} tersimpan. Stok barang otomatis berkurang!`,
      );
      return { ok: true };
    },
    [currentUser, showToast, store],
  );

  const submitPriceSetting: AppContextValue['submitPriceSetting'] = useCallback(
    (params) => {
      if (!currentUser) return { ok: false, error: 'Sesi pengguna berakhir.' };
      const result = createPriceSettingTransaction(store, currentUser, params);
      if (!result.ok || !result.nextState || !result.created) {
        showToast('error', result.error ?? 'Gagal menyimpan penetapan harga jual.');
        return { ok: false, error: result.error };
      }
      setStore(result.nextState);
      showToast(
        'success',
        `Penetapan harga jual ${result.created.docNo} tersimpan dan langsung berlaku di Penjualan.`,
      );
      return { ok: true };
    },
    [currentUser, showToast, store],
  );

  return (
    <AppContext.Provider
      value={{
        currentUser,
        activePage,
        store,
        globalSearch,
        toast,
        setGlobalSearch,
        dismissToast,
        showToast,
        loginWithCredentials,
        loginAsDemoUser,
        logout,
        navigate,
        resetDemoData,
        saveProduct,
        deleteProduct,
        saveSupplier,
        deleteSupplier,
        saveCustomer,
        deleteCustomer,
        submitPurchase,
        submitSale,
        submitPriceSetting,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp harus digunakan di dalam AppProvider');
  }
  return ctx;
}
