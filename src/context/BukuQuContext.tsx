import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createDemoPersistedState,
  createFreshPersistedState,
} from '../data/initialData';
import {
  clearAllIndexedDbData,
  ensurePersistentStorageAndReadStatus,
  loadPersistedStateFromDb,
  PREFS_STORAGE_KEY,
  savePersistedStateToDb,
  StorageStatusInfo,
} from '../db/indexedDb';
import {
  applyRecipeStockForSale,
  applySaleTransactionCorrection,
  buildBackupPayload,
  buildRuleBasedInsights,
  buildWeeklyCashFlowSeries,
  buildWeeklyChartPoints,
  calculateCashBalance,
  calculateExpenseBreakdown,
  calculatePeriodMetrics,
  parseAndValidateBackupJson,
  PeriodMetrics,
  revertRecipeStockForVoid,
} from '../domain/accounting';
import {
  ActiveModal,
  BusinessProfile,
  CashMovement,
  CustomerDebt,
  DailyChartPoint,
  DailyClosingRecord,
  ExpensePurpose,
  ExpenseRecord,
  IngredientItem,
  InventoryMovement,
  MainTab,
  MenuItem,
  NotificationPrefs,
  PaymentMethod,
  PeriodKey,
  PersistedState,
  Recipe,
  RecipeItem,
  SaleTransaction,
  ScreenRoute,
  ShoppingItem,
  ThemeMode,
} from '../types';
import { encryptBackupPayload } from '../services/cryptoBackup';
import {
  AppReminder,
  buildInAppReminders,
  triggerLocalBrowserNotification,
} from '../services/notifications';
import {
  downloadTextFile,
  formatIndonesianDate,
  formatRupiah,
  formatShortTime,
  generateId,
  getInitials,
  offsetDateKey,
  toLocalDateKey,
} from '../utils/format';

export interface ToastMessage {
  id: string;
  text: string;
  variant?: 'success' | 'info' | 'danger';
}

interface UiPrefs {
  berandaPeriod?: PeriodKey;
  laporanPeriod?: PeriodKey;
  stokFilter?: 'all' | 'menipis';
  themeMode?: ThemeMode;
  notificationPrefs?: NotificationPrefs;
}

const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  enabled: false,
  lowStock: true,
  debt: true,
  backup: true,
  dailyClosing: true,
};

function loadUiPrefs(): UiPrefs {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UiPrefs) : {};
  } catch {
    return {};
  }
}

const VALID_ROUTES: ScreenRoute[] = [
  'beranda', 'jual', 'stok', 'stok-masuk', 'hitung-stok', 'daftar-belanja',
  'tambah-bahan', 'catat-pengeluaran', 'laporan', 'utang-pelanggan',
  'utang-catat-pembayaran', 'lainnya', 'daftar-menu', 'tambah-menu', 'edit-menu',
  'riwayat-transaksi', 'cadangan', 'profil-usaha', 'bantuan', 'splash',
];

function getInitialRoute(): ScreenRoute {
  const hash = window.location.hash.replace(/^#\/?/, '') as ScreenRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'beranda';
}

function normalizeLoadedState(raw: Partial<PersistedState>): PersistedState {
  const base = createFreshPersistedState({
    warungName: raw.profile?.warungName || raw.warungName || 'Warung Saya',
    businessType: raw.profile?.businessType || 'Warung makan',
    ownerName: raw.profile?.ownerName || 'Pemilik',
    phone: raw.profile?.phone || '',
    address: raw.profile?.address || '',
    initialCashBalance: typeof raw.initialCashBalance === 'number' ? raw.initialCashBalance : 0,
  });

  return {
    ...base,
    ...raw,
    schemaVersion: 1,
    hasCompletedOnboarding: raw.hasCompletedOnboarding ?? true,
    dateDisplay: formatIndonesianDate(new Date()),
    profile: {
      ...base.profile,
      ...(raw.profile || {}),
      warungName: raw.profile?.warungName || raw.warungName || base.profile.warungName,
    },
    menus: Array.isArray(raw.menus) ? raw.menus : [],
    recipes: Array.isArray(raw.recipes) ? raw.recipes : [],
    cart: Array.isArray(raw.cart) ? raw.cart : [],
    transactions: Array.isArray(raw.transactions) ? raw.transactions : [],
    expenses: Array.isArray(raw.expenses) ? raw.expenses : [],
    ingredients: Array.isArray(raw.ingredients) ? raw.ingredients : [],
    inventoryMovements: Array.isArray(raw.inventoryMovements) ? raw.inventoryMovements : [],
    shoppingItems: Array.isArray(raw.shoppingItems) ? raw.shoppingItems : [],
    debts: Array.isArray(raw.debts) ? raw.debts : [],
    closings: Array.isArray(raw.closings) ? raw.closings : [],
    cashMovements: Array.isArray(raw.cashMovements) ? raw.cashMovements : [],
  };
}

interface BukuQuContextValue {
  isHydrated: boolean;
  state: PersistedState;
  storageStatus: StorageStatusInfo;
  route: ScreenRoute;
  activeTab: MainTab;
  stokFilter: 'all' | 'menipis';
  selectedDebtId: string;
  editingMenuId: string | null;
  berandaPeriod: PeriodKey;
  laporanPeriod: PeriodKey;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  notificationPrefs: NotificationPrefs;
  setNotificationPrefs: (prefs: NotificationPrefs) => void;
  requestBrowserNotifications: () => Promise<void>;
  reminders: AppReminder[];
  modal: ActiveModal;
  toast: ToastMessage | null;
  navigate: (next: ScreenRoute) => void;
  openDebtPaymentScreen: (debtId: string) => void;
  openEditMenuScreen: (menuId: string) => void;
  setStokFilter: (filter: 'all' | 'menipis') => void;
  setBerandaPeriod: (period: PeriodKey) => void;
  setLaporanPeriod: (period: PeriodKey) => void;
  openModal: (modal: ActiveModal) => void;
  closeModal: () => void;
  showToast: (text: string, variant?: ToastMessage['variant']) => void;
  // Onboarding
  completeOnboardingFresh: (params: {
    warungName: string;
    businessType: string;
    ownerName: string;
    phone?: string;
    address?: string;
    initialCashBalance: number;
  }) => void;
  completeOnboardingDemo: () => void;
  exitToOnboarding: () => void;
  // Cart & POS
  updateCartQty: (menuId: string, delta: number) => void;
  setCartItemPrice: (menuId: string, customPrice: number | undefined) => void;
  clearCart: () => void;
  cartSummary: {
    items: { menu: MenuItem; qty: number; effectivePrice: number; isPriceOverridden: boolean }[];
    totalCount: number;
    subtotal: number;
  };
  recordSale: (params: {
    method: PaymentMethod;
    discount: number;
    note: string;
    cashReceived?: number;
    customerName?: string;
  }) => SaleTransaction;
  correctTransaction: (params: {
    txId: string;
    method: PaymentMethod;
    discount: number;
    customerName?: string;
    note?: string;
    correctionNote: string;
  }) => void;
  voidTransaction: (txId: string, reason: string) => void;
  // Expenses
  recordExpense: (params: {
    purpose: ExpensePurpose;
    amount: number;
    category: string;
    method: Exclude<PaymentMethod, 'Utang'>;
    dateKey: string;
    dateLabel: string;
    note: string;
    supplier?: string;
    receiptImage?: string;
  }) => void;
  // Stock & Shopping
  addStockIn: (params: {
    ingredientId: string;
    qty: number;
    buyPrice: number;
    recordCashOut: boolean;
    supplierNote: string;
  }) => void;
  saveStockCount: (counts: Record<string, number>) => void;
  recordStockWaste: (params: { ingredientId: string; qty: number; reason: string }) => void;
  addIngredient: (params: {
    name: string;
    stock: number;
    minStock: number;
    unit: string;
    suggestedRestock?: number;
  }) => void;
  toggleShoppingItem: (id: string) => void;
  addShoppingItem: (params: { name: string; buyQty: number; unit: string }) => void;
  convertShoppingToStock: () => void;
  // Debts
  payDebt: (
    debtId: string,
    amount: number,
    method: Exclude<PaymentMethod, 'Utang'>,
    note?: string
  ) => void;
  // Menu & HPP & Warung
  saveMenuCosts: (costs: Record<string, number | undefined>) => void;
  saveMenuItem: (
    item: Partial<MenuItem> & { name: string; price: number; category: MenuItem['category'] }
  ) => string;
  saveMenuRecipe: (menuId: string, batchYield: number, items: RecipeItem[]) => void;
  deleteMenuItem: (menuId: string) => void;
  restoreMenuItem: (menuId: string) => void;
  toggleMenuOutOfStock: (menuId: string) => void;
  closeDailyBook: (countedCash: number, note: string) => void;
  updateBusinessProfile: (profile: BusinessProfile, initialCashBalance?: number) => void;
  setCustomDateRange: (startDate: string, endDate: string) => void;
  // Backup & Export
  runBackupDownload: (password?: string) => Promise<void>;
  restoreFromBackupJson: (jsonText: string) => boolean;
  eraseAllData: () => void;
  exportCsvReport: () => void;
  resetDemoData: () => void;
  // Computed metrics
  cashBalance: number;
  lowStockIngredients: IngredientItem[];
  unpaidDebts: CustomerDebt[];
  paidDebts: CustomerDebt[];
  totalUnpaidDebtAmount: number;
  hasAllMenuCosts: boolean;
  weeklyChart: DailyChartPoint[];
  weeklyCashFlow: { label: string; inflow: number; outflow: number; current: boolean }[];
  getPeriodMetrics: (period: PeriodKey) => PeriodMetrics;
  getExpenseBreakdown: (period: PeriodKey) => { category: string; amount: number; percent: number }[];
  insights: string[];
}

const BukuQuContext = createContext<BukuQuContextValue | null>(null);

const UNINITIALIZED_STATE: PersistedState = {
  ...createFreshPersistedState({
    warungName: 'BukuQu',
    businessType: 'Warung makan',
    ownerName: '',
    initialCashBalance: 0,
  }),
  hasCompletedOnboarding: false,
};

export const BukuQuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialPrefs = useMemo(() => loadUiPrefs(), []);
  const [isHydrated, setIsHydrated] = useState(false);
  const [state, setState] = useState<PersistedState>(UNINITIALIZED_STATE);
  const [storageStatus, setStorageStatus] = useState<StorageStatusInfo>({
    supported: false,
    persisted: false,
    usageBytes: null,
    quotaBytes: null,
  });
  const [route, setRoute] = useState<ScreenRoute>(getInitialRoute);
  const [stokFilter, setStokFilter] = useState<'all' | 'menipis'>(
    initialPrefs.stokFilter || 'all'
  );
  const [selectedDebtId, setSelectedDebtId] = useState<string>('');
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [berandaPeriod, setBerandaPeriod] = useState<PeriodKey>(
    initialPrefs.berandaPeriod || 'hari-ini'
  );
  const [laporanPeriod, setLaporanPeriod] = useState<PeriodKey>(
    initialPrefs.laporanPeriod || '7-hari'
  );
  const [themeMode, setThemeMode] = useState<ThemeMode>(initialPrefs.themeMode || 'light');
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>(
    initialPrefs.notificationPrefs || DEFAULT_NOTIFICATION_PREFS
  );
  const [modal, setModal] = useState<ActiveModal>({ type: 'none' });
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const hasHydratedRef = useRef(false);

  // Hydrate operational state from IndexedDB (with one-time migration from legacy localStorage)
  useEffect(() => {
    let active = true;
    (async () => {
      const { state: loaded, migratedFromLegacy } = await loadPersistedStateFromDb();
      if (!active) return;

      if (loaded) {
        const normalized = normalizeLoadedState(loaded);
        setState(normalized);
        if (migratedFromLegacy) {
          await savePersistedStateToDb(normalized).catch(() => {});
        }
      } else {
        setState(UNINITIALIZED_STATE);
      }

      hasHydratedRef.current = true;
      setIsHydrated(true);

      const status = await ensurePersistentStorageAndReadStatus();
      if (active) setStorageStatus(status);
    })();

    return () => {
      active = false;
    };
  }, []);

  // Persist operational state atomically to IndexedDB after hydration
  useEffect(() => {
    if (!hasHydratedRef.current || !state.hasCompletedOnboarding) return;
    savePersistedStateToDb(state).catch(() => {
      // Fallback: avoid silent failure toast loop on private mode quota error
    });
  }, [state]);

  // Persist lightweight UI preferences ONLY in localStorage (PRD §7.4)
  useEffect(() => {
    try {
      localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({
          berandaPeriod,
          laporanPeriod,
          stokFilter,
          themeMode,
          notificationPrefs,
        })
      );
    } catch {
      // Ignore
    }
  }, [berandaPeriod, laporanPeriod, stokFilter, themeMode, notificationPrefs]);

  // Apply light/dark theme class and PWA theme-color
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const isDark = themeMode === 'dark' || (themeMode === 'system' && media.matches);
      document.documentElement.classList.toggle('dark', isDark);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', isDark ? '#17201B' : '#006437');
      }
    };
    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [themeMode]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (text: string, variant: ToastMessage['variant'] = 'success') => {
    setToast({ id: generateId('toast'), text, variant });
  };

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '') as ScreenRoute;
      if (VALID_ROUTES.includes(hash)) setRoute(hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (next: ScreenRoute) => {
    setRoute(next);
    if (window.location.hash !== `#/${next}`) {
      window.history.pushState(null, '', `#/${next}`);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openDebtPaymentScreen = (debtId: string) => {
    setSelectedDebtId(debtId);
    navigate('utang-catat-pembayaran');
  };

  const openEditMenuScreen = (menuId: string) => {
    setEditingMenuId(menuId);
    navigate('edit-menu');
  };

  const activeTab: MainTab = useMemo(() => {
    if (route === 'beranda' || route === 'catat-pengeluaran') return 'beranda';
    if (route === 'jual') return 'jual';
    if (
      route === 'stok' ||
      route === 'stok-masuk' ||
      route === 'hitung-stok' ||
      route === 'daftar-belanja' ||
      route === 'tambah-bahan'
    ) {
      return 'stok';
    }
    if (route === 'laporan') return 'laporan';
    return 'lainnya';
  }, [route]);

  const completeOnboardingFresh: BukuQuContextValue['completeOnboardingFresh'] = (params) => {
    const fresh = createFreshPersistedState(params);
    setState(fresh);
    navigate('beranda');
    showToast(`Selamat datang, ${fresh.warungName} siap digunakan`);
  };

  const completeOnboardingDemo = () => {
    const demo = createDemoPersistedState(new Date());
    setState(demo);
    navigate('beranda');
    showToast('Data contoh Warung Bu Tini dimuat');
  };

  const exitToOnboarding = () => {
    clearAllIndexedDbData().catch(() => {});
    setState({ ...UNINITIALIZED_STATE });
    setModal({ type: 'none' });
    navigate('beranda');
    showToast('Kembali ke pengaturan usaha awal', 'info');
  };

  const cartSummary = useMemo(() => {
    const items: {
      menu: MenuItem;
      qty: number;
      effectivePrice: number;
      isPriceOverridden: boolean;
    }[] = [];
    let totalCount = 0;
    let subtotal = 0;
    for (const ci of state.cart) {
      const menu = state.menus.find((m) => m.id === ci.menuId);
      if (menu && !menu.isArchived && !menu.outOfStock && ci.qty > 0) {
        const effectivePrice =
          typeof ci.customPrice === 'number' && ci.customPrice >= 0
            ? Math.round(ci.customPrice)
            : Math.round(menu.price);
        items.push({
          menu,
          qty: ci.qty,
          effectivePrice,
          isPriceOverridden: effectivePrice !== Math.round(menu.price),
        });
        totalCount += ci.qty;
        subtotal += effectivePrice * ci.qty;
      }
    }
    return { items, totalCount, subtotal };
  }, [state.cart, state.menus]);

  const setCartItemPrice = (menuId: string, customPrice: number | undefined) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) =>
        c.menuId === menuId
          ? {
              ...c,
              customPrice:
                typeof customPrice === 'number' && customPrice >= 0
                  ? Math.round(customPrice)
                  : undefined,
            }
          : c
      ),
    }));
  };

  const updateCartQty = (menuId: string, delta: number) => {
    setState((prev) => {
      const menu = prev.menus.find((m) => m.id === menuId);
      if (!menu || menu.isArchived || menu.outOfStock) return prev;
      const existing = prev.cart.find((c) => c.menuId === menuId);
      const nextQty = Math.max(0, (existing?.qty || 0) + delta);
      const nextCart =
        nextQty === 0
          ? prev.cart.filter((c) => c.menuId !== menuId)
          : existing
            ? prev.cart.map((c) => (c.menuId === menuId ? { ...c, qty: nextQty } : c))
            : [...prev.cart, { menuId, qty: nextQty }];
      return { ...prev, cart: nextCart };
    });
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
  };

  const recordSale: BukuQuContextValue['recordSale'] = ({
    method,
    discount,
    note,
    cashReceived,
    customerName,
  }) => {
    const { items, totalCount, subtotal } = cartSummary;
    const safeDiscount = Math.min(subtotal, Math.max(0, Math.round(discount)));
    const total = Math.max(0, subtotal - safeDiscount);
    const summaryParts = items.map((i) => (i.qty > 1 ? `${i.menu.name} (${i.qty})` : i.menu.name));
    const now = new Date();
    const dateKey = toLocalDateKey(now);
    const timeLabel = formatShortTime(now);
    const occurredAt = now.toISOString();
    const txId = generateId('tx');
    const debtId = method === 'Utang' && total > 0 ? generateId('debt') : undefined;

    const newTx: SaleTransaction = {
      id: txId,
      itemsSummary: summaryParts.join(', '),
      items: items.map((i) => ({
        menuId: i.menu.id,
        name: i.menu.name,
        qty: i.qty,
        price: i.effectivePrice,
        cost: i.menu.cost,
      })),
      subtotal,
      discount: safeDiscount,
      total,
      itemCount: totalCount,
      method,
      cashReceived: method === 'Tunai' ? cashReceived : undefined,
      change:
        method === 'Tunai' && cashReceived !== undefined
          ? Math.max(0, cashReceived - total)
          : undefined,
      customerName: method === 'Utang' ? customerName?.trim() || 'Pelanggan warung' : undefined,
      linkedDebtId: debtId,
      note: note.trim() || undefined,
      timeLabel,
      dateKey,
      occurredAt,
    };

    setState((prev) => {
      let nextDebts = prev.debts;
      let resolvedDebtId = debtId;

      if (method === 'Utang' && total > 0) {
        const custName = customerName?.trim() || 'Pelanggan warung';
        const existingDebt = prev.debts.find(
          (d) =>
            !d.voided &&
            d.status !== 'lunas' &&
            d.customerName.toLowerCase() === custName.toLowerCase()
        );
        if (existingDebt) {
          resolvedDebtId = existingDebt.id;
          newTx.linkedDebtId = existingDebt.id;
          nextDebts = prev.debts.map((d) =>
            d.id === existingDebt.id
              ? {
                  ...d,
                  originalAmount: d.originalAmount + total,
                  remainingAmount: d.remainingAmount + total,
                }
              : d
          );
        } else {
          nextDebts = [
            {
              id: resolvedDebtId!,
              customerName: custName,
              originalAmount: total,
              remainingAmount: total,
              status: 'belum-dibayar',
              dueDateLabel: 'Baru dicatat hari ini',
              note: newTx.itemsSummary,
              history: [],
            },
            ...prev.debts,
          ];
        }
      }

      const nextCashMovements: CashMovement[] =
        method === 'Tunai' && total > 0
          ? [
              {
                id: generateId('cash'),
                type: 'SALE',
                amountDelta: total,
                referenceId: txId,
                note: `Penjualan: ${newTx.itemsSummary}`,
                occurredAt,
                dateKey,
              },
              ...prev.cashMovements,
            ]
          : prev.cashMovements;

      const recipeImpact = applyRecipeStockForSale({
        items: newTx.items,
        recipes: prev.recipes,
        ingredients: prev.ingredients,
        txId,
        dateKey,
        occurredAt,
        idFactory: generateId,
      });

      return {
        ...prev,
        transactions: [newTx, ...prev.transactions],
        debts: nextDebts,
        cashMovements: nextCashMovements,
        ingredients: recipeImpact.ingredients,
        inventoryMovements:
          recipeImpact.movements.length > 0
            ? [...recipeImpact.movements, ...prev.inventoryMovements]
            : prev.inventoryMovements,
      };
    });

    return newTx;
  };

  const correctTransaction: BukuQuContextValue['correctTransaction'] = ({
    txId,
    method,
    discount,
    customerName,
    note,
    correctionNote,
  }) => {
    const now = new Date();
    const occurredAt = now.toISOString();
    const dateKey = toLocalDateKey(now);

    setState((prev) => {
      const tx = prev.transactions.find((t) => t.id === txId);
      if (!tx || tx.voided) return prev;

      const result = applySaleTransactionCorrection({
        tx,
        nextMethod: method,
        nextDiscount: discount,
        nextCustomerName: customerName,
        nextNote: note,
        correctionNote,
        debts: prev.debts,
        cashMovements: prev.cashMovements,
        occurredAt,
        dateKey,
        idFactory: generateId,
      });

      return {
        ...prev,
        transactions: prev.transactions.map((t) => (t.id === txId ? result.updatedTx : t)),
        debts: result.debts,
        cashMovements: result.cashMovements,
      };
    });
    showToast('Koreksi transaksi disimpan ke buku kas');
  };

  const voidTransaction = (txId: string, reason: string) => {
    const cleanReason = reason.trim() || 'Dibatalkan oleh pemilik';
    const now = new Date();
    const voidedAt = now.toISOString();
    const dateKey = toLocalDateKey(now);

    setState((prev) => {
      const tx = prev.transactions.find((t) => t.id === txId);
      if (!tx || tx.voided) return prev;

      let nextDebts = prev.debts;
      if (tx.method === 'Utang') {
        nextDebts = prev.debts
          .map((d) => {
            const matches =
              (tx.linkedDebtId && d.id === tx.linkedDebtId) ||
              (!tx.linkedDebtId &&
                tx.customerName &&
                d.customerName.toLowerCase() === tx.customerName.toLowerCase());
            if (!matches || d.voided) return d;

            const nextOrig = Math.max(0, d.originalAmount - tx.total);
            const nextRem = Math.max(0, d.remainingAmount - tx.total);
            if (nextOrig === 0 && d.history.length === 0) {
              return { ...d, originalAmount: 0, remainingAmount: 0, voided: true };
            }
            return {
              ...d,
              originalAmount: nextOrig,
              remainingAmount: nextRem,
              status: nextRem === 0 ? ('lunas' as const) : d.status,
            };
          });
      }

      const nextCashMovements: CashMovement[] =
        tx.method === 'Tunai'
          ? [
              {
                id: generateId('cash'),
                type: 'VOID_REVERSAL',
                amountDelta: -tx.total,
                referenceId: tx.id,
                note: `Pembatalan transaksi: ${cleanReason}`,
                occurredAt: voidedAt,
                dateKey,
              },
              ...prev.cashMovements,
            ]
          : prev.cashMovements;

      const recipeRestore = revertRecipeStockForVoid({
        movements: prev.inventoryMovements,
        ingredients: prev.ingredients,
        txId,
        dateKey,
        occurredAt: voidedAt,
        reason: cleanReason,
        idFactory: generateId,
      });

      return {
        ...prev,
        transactions: prev.transactions.map((t) =>
          t.id === txId
            ? { ...t, voided: true, voidReason: cleanReason, voidedAt }
            : t
        ),
        debts: nextDebts,
        cashMovements: nextCashMovements,
        ingredients: recipeRestore.ingredients,
        inventoryMovements:
          recipeRestore.movements.length > 0
            ? [...recipeRestore.movements, ...prev.inventoryMovements]
            : prev.inventoryMovements,
      };
    });
    showToast('Transaksi dibatalkan dan jejak perubahan disimpan', 'info');
  };

  const recordExpense: BukuQuContextValue['recordExpense'] = ({
    purpose,
    amount,
    category,
    method,
    dateKey,
    dateLabel,
    note,
    supplier,
    receiptImage,
  }) => {
    const cleanAmount = Math.max(0, Math.round(amount));
    const occurredAt = new Date().toISOString();
    const expId = generateId('exp');

    const exp: ExpenseRecord = {
      id: expId,
      purpose,
      amount: cleanAmount,
      category:
        purpose === 'beli-bahan'
          ? 'Bahan baku'
          : purpose === 'tambah-modal'
            ? 'Tambah modal'
            : purpose === 'ambil-pribadi'
              ? 'Ambil pribadi'
              : category,
      method,
      dateKey,
      dateLabel,
      occurredAt,
      note,
      supplier,
      receiptImage,
    };

    setState((prev) => {
      let nextCashMovements = prev.cashMovements;
      if (method === 'Tunai' && cleanAmount > 0) {
        const cashDelta = purpose === 'tambah-modal' ? cleanAmount : -cleanAmount;
        const moveType =
          purpose === 'tambah-modal'
            ? 'CAPITAL_IN'
            : purpose === 'ambil-pribadi'
              ? 'OWNER_DRAW'
              : 'EXPENSE';
        nextCashMovements = [
          {
            id: generateId('cash'),
            type: moveType,
            amountDelta: cashDelta,
            referenceId: expId,
            note: `${exp.category}: ${note}`,
            occurredAt,
            dateKey,
          },
          ...prev.cashMovements,
        ];
      }

      return {
        ...prev,
        expenses: [exp, ...prev.expenses],
        cashMovements: nextCashMovements,
      };
    });

    showToast(
      purpose === 'tambah-modal'
        ? `Tambahan modal ${formatRupiah(cleanAmount)} tersimpan`
        : `Pengeluaran ${formatRupiah(cleanAmount)} tersimpan`
    );
  };

  const addStockIn: BukuQuContextValue['addStockIn'] = ({
    ingredientId,
    qty,
    buyPrice,
    recordCashOut,
    supplierNote,
  }) => {
    const now = new Date();
    const dateKey = toLocalDateKey(now);
    const occurredAt = now.toISOString();
    const expId = generateId('exp');

    setState((prev) => {
      const ing = prev.ingredients.find((i) => i.id === ingredientId);
      if (!ing) return prev;

      const nextStock = Math.max(0, Number((ing.stock + qty).toFixed(3)));
      const unitCost = buyPrice > 0 && qty > 0 ? Math.round(buyPrice / qty) : ing.lastPurchasePrice;

      const nextIngredients = prev.ingredients.map((i) =>
        i.id === ingredientId
          ? { ...i, stock: nextStock, lastPurchasePrice: unitCost ?? i.lastPurchasePrice }
          : i
      );

      const movement: InventoryMovement = {
        id: generateId('mov'),
        ingredientId: ing.id,
        ingredientName: ing.name,
        type: 'PURCHASE',
        quantityDelta: qty,
        balanceAfter: nextStock,
        unit: ing.unit,
        unitCost,
        referenceId: recordCashOut && buyPrice > 0 ? expId : undefined,
        reason: supplierNote.trim() ? `Stok masuk (${supplierNote.trim()})` : 'Stok masuk pembelian',
        occurredAt,
        dateKey,
      };

      let nextExpenses = prev.expenses;
      let nextCashMovements = prev.cashMovements;
      if (recordCashOut && buyPrice > 0) {
        const cleanBuy = Math.round(buyPrice);
        const exp: ExpenseRecord = {
          id: expId,
          purpose: 'beli-bahan',
          amount: cleanBuy,
          category: 'Bahan baku',
          method: 'Tunai',
          dateKey,
          dateLabel: `Hari ini, ${formatShortTime(now).replace(':', '.')}`,
          occurredAt,
          note: `Stok masuk ${ing.name} (${qty} ${ing.unit})`,
          supplier: supplierNote.trim() || undefined,
        };
        nextExpenses = [exp, ...prev.expenses];
        nextCashMovements = [
          {
            id: generateId('cash'),
            type: 'EXPENSE',
            amountDelta: -cleanBuy,
            referenceId: expId,
            note: exp.note,
            occurredAt,
            dateKey,
          },
          ...prev.cashMovements,
        ];
      }

      return {
        ...prev,
        ingredients: nextIngredients,
        inventoryMovements: [movement, ...prev.inventoryMovements],
        expenses: nextExpenses,
        cashMovements: nextCashMovements,
      };
    });
    showToast('Stok masuk & mutasi inventaris tercatat');
  };

  const saveStockCount = (counts: Record<string, number>) => {
    const now = new Date();
    const dateKey = toLocalDateKey(now);
    const occurredAt = now.toISOString();

    setState((prev) => {
      const newMovements: InventoryMovement[] = [];
      const nextIngredients = prev.ingredients.map((ing) => {
        if (counts[ing.id] === undefined) return ing;
        const nextStock = Math.max(0, counts[ing.id]);
        const delta = Number((nextStock - ing.stock).toFixed(3));
        if (delta !== 0) {
          newMovements.push({
            id: generateId('mov'),
            ingredientId: ing.id,
            ingredientName: ing.name,
            type: 'ADJUSTMENT',
            quantityDelta: delta,
            balanceAfter: nextStock,
            unit: ing.unit,
            reason: 'Penyesuaian hitung stok fisik',
            occurredAt,
            dateKey,
          });
        }
        return { ...ing, stock: nextStock };
      });

      return {
        ...prev,
        ingredients: nextIngredients,
        inventoryMovements: [...newMovements, ...prev.inventoryMovements],
      };
    });
    showToast('Hasil hitungan stok tersimpan');
  };

  const recordStockWaste: BukuQuContextValue['recordStockWaste'] = ({
    ingredientId,
    qty,
    reason,
  }) => {
    if (qty <= 0) return;
    const now = new Date();
    const dateKey = toLocalDateKey(now);
    const occurredAt = now.toISOString();

    setState((prev) => {
      const ing = prev.ingredients.find((i) => i.id === ingredientId);
      if (!ing) return prev;
      const deducted = Math.min(ing.stock, qty);
      const nextStock = Math.max(0, Number((ing.stock - deducted).toFixed(3)));

      const movement: InventoryMovement = {
        id: generateId('mov'),
        ingredientId: ing.id,
        ingredientName: ing.name,
        type: 'WASTE',
        quantityDelta: -deducted,
        balanceAfter: nextStock,
        unit: ing.unit,
        reason: reason.trim() || 'Bahan rusak / kedaluwarsa',
        occurredAt,
        dateKey,
      };

      return {
        ...prev,
        ingredients: prev.ingredients.map((i) =>
          i.id === ingredientId ? { ...i, stock: nextStock } : i
        ),
        inventoryMovements: [movement, ...prev.inventoryMovements],
      };
    });
    showToast('Catatan stok rusak / terbuang tersimpan', 'info');
  };

  const addIngredient: BukuQuContextValue['addIngredient'] = ({
    name,
    stock,
    minStock,
    unit,
    suggestedRestock,
  }) => {
    const now = new Date();
    const dateKey = toLocalDateKey(now);
    const occurredAt = now.toISOString();
    const id = generateId('ing');

    const newIng: IngredientItem = {
      id,
      name: name.trim(),
      stock,
      minStock,
      unit: unit.trim() || 'pcs',
      suggestedRestock: suggestedRestock || Math.max(1, minStock),
      isActive: true,
    };

    const initMov: InventoryMovement | null =
      stock > 0
        ? {
            id: generateId('mov'),
            ingredientId: id,
            ingredientName: newIng.name,
            type: 'ADJUSTMENT',
            quantityDelta: stock,
            balanceAfter: stock,
            unit: newIng.unit,
            reason: 'Stok awal bahan baru',
            occurredAt,
            dateKey,
          }
        : null;

    setState((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, newIng],
      inventoryMovements: initMov
        ? [initMov, ...prev.inventoryMovements]
        : prev.inventoryMovements,
    }));
    showToast(`${newIng.name} ditambahkan ke daftar bahan`);
  };

  const toggleShoppingItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      shoppingItems: prev.shoppingItems.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    }));
  };

  const addShoppingItem: BukuQuContextValue['addShoppingItem'] = ({
    name,
    buyQty,
    unit,
  }) => {
    const newItem: ShoppingItem = {
      id: generateId('shop'),
      name: name.trim(),
      remainingText: `Beli ${buyQty} ${unit}`,
      buyQty,
      unit: unit.trim() || 'pcs',
      checked: false,
    };
    setState((prev) => ({
      ...prev,
      shoppingItems: [newItem, ...prev.shoppingItems],
    }));
    showToast(`${newItem.name} masuk daftar belanja`);
  };

  const convertShoppingToStock = () => {
    const checkedItems = state.shoppingItems.filter((item) => item.checked);
    if (checkedItems.length === 0) {
      showToast('Centang dulu bahan yang sudah dibeli', 'info');
      return;
    }

    const now = new Date();
    const dateKey = toLocalDateKey(now);
    const occurredAt = now.toISOString();

    setState((prev) => {
      let nextIngredients = [...prev.ingredients];
      const newMovements: InventoryMovement[] = [];

      for (const item of checkedItems) {
        const matched = item.ingredientId
          ? nextIngredients.find((ing) => ing.id === item.ingredientId)
          : nextIngredients.find((ing) => ing.name.toLowerCase() === item.name.toLowerCase());
        if (matched) {
          const nextStock = Number((matched.stock + item.buyQty).toFixed(3));
          nextIngredients = nextIngredients.map((ing) =>
            ing.id === matched.id ? { ...ing, stock: nextStock } : ing
          );
          newMovements.push({
            id: generateId('mov'),
            ingredientId: matched.id,
            ingredientName: matched.name,
            type: 'PURCHASE',
            quantityDelta: item.buyQty,
            balanceAfter: nextStock,
            unit: matched.unit,
            reason: 'Belanja selesai dicatat ke stok masuk',
            occurredAt,
            dateKey,
          });
        }
      }

      return {
        ...prev,
        ingredients: nextIngredients,
        inventoryMovements: [...newMovements, ...prev.inventoryMovements],
        shoppingItems: prev.shoppingItems.filter((item) => !item.checked),
      };
    });

    showToast(`${checkedItems.length} bahan dicatat ke stok masuk`);
    navigate('stok');
  };

  const payDebt: BukuQuContextValue['payDebt'] = (debtId, amount, method, note) => {
    const now = new Date();
    const dateKey = toLocalDateKey(now);
    const occurredAt = now.toISOString();
    const cleanAmount = Math.round(amount);

    setState((prev) => {
      const target = prev.debts.find((d) => d.id === debtId);
      if (!target || target.voided || cleanAmount <= 0) return prev;
      const paid = Math.min(target.remainingAmount, cleanAmount);
      const nextRemaining = target.remainingAmount - paid;
      const isPaidOff = nextRemaining <= 0;
      const nowLabel = `Hari ini, ${formatShortTime(now)}`;

      const nextDebts = prev.debts.map((d) =>
        d.id === debtId
          ? {
              ...d,
              remainingAmount: nextRemaining,
              status: isPaidOff ? ('lunas' as const) : ('dibayar-sebagian' as const),
              paidDateLabel: isPaidOff ? 'Lunas hari ini' : undefined,
              note: note?.trim() ? note.trim() : d.note,
              history: [
                ...d.history,
                {
                  id: generateId('dh'),
                  dateKey,
                  dateLabel: nowLabel,
                  amount: paid,
                  method,
                },
              ],
            }
          : d
      );

      const nextCashMovements: CashMovement[] =
        method === 'Tunai' && paid > 0
          ? [
              {
                id: generateId('cash'),
                type: 'DEBT_PAYMENT',
                amountDelta: paid,
                referenceId: debtId,
                note: `Pembayaran utang ${target.customerName}`,
                occurredAt,
                dateKey,
              },
              ...prev.cashMovements,
            ]
          : prev.cashMovements;

      return {
        ...prev,
        debts: nextDebts,
        cashMovements: nextCashMovements,
      };
    });
    showToast('Pembayaran utang tersimpan');
  };

  const saveMenuCosts = (costs: Record<string, number | undefined>) => {
    setState((prev) => ({
      ...prev,
      menus: prev.menus.map((m) => ({
        ...m,
        cost: costs[m.id],
      })),
    }));
    showToast('Modal bahan per menu tersimpan');
  };

  const saveMenuItem: BukuQuContextValue['saveMenuItem'] = (item) => {
    const nowIso = new Date().toISOString();
    const targetId = item.id || generateId('menu');
    setState((prev) => {
      if (item.id) {
        return {
          ...prev,
          menus: prev.menus.map((m) =>
            m.id === item.id
              ? {
                  ...m,
                  name: item.name,
                  initials: getInitials(item.name),
                  price: Math.round(item.price),
                  category: item.category,
                  description: item.description,
                  favorite: item.favorite ?? m.favorite,
                  outOfStock: item.outOfStock ?? m.outOfStock,
                  cost: item.cost,
                  imageUrl: item.imageUrl !== undefined ? item.imageUrl : m.imageUrl,
                  updatedAt: nowIso,
                }
              : m
          ),
        };
      }
      const created: MenuItem = {
        id: targetId,
        name: item.name.trim(),
        initials: getInitials(item.name),
        category: item.category,
        price: Math.round(item.price),
        description: item.description,
        favorite: item.favorite ?? false,
        outOfStock: item.outOfStock ?? false,
        isArchived: false,
        cost: item.cost,
        imageUrl: item.imageUrl,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      return {
        ...prev,
        menus: [...prev.menus, created],
      };
    });
    showToast('Menu berhasil disimpan');
    return targetId;
  };

  const saveMenuRecipe = (menuId: string, batchYield: number, items: RecipeItem[]) => {
    const cleanItems = items.filter((i) => i.ingredientId && i.qty > 0);
    const safeYield = Math.max(1, Math.round(batchYield || 1));
    const nowIso = new Date().toISOString();

    setState((prev) => {
      const existing = prev.recipes.find((r) => r.menuId === menuId);
      if (cleanItems.length === 0) {
        return {
          ...prev,
          recipes: prev.recipes.filter((r) => r.menuId !== menuId),
        };
      }
      if (existing) {
        return {
          ...prev,
          recipes: prev.recipes.map((r) =>
            r.menuId === menuId
              ? { ...r, batchYield: safeYield, items: cleanItems, updatedAt: nowIso }
              : r
          ),
        };
      }
      const created: Recipe = {
        id: generateId('rec'),
        menuId,
        batchYield: safeYield,
        items: cleanItems,
        updatedAt: nowIso,
      };
      return {
        ...prev,
        recipes: [...prev.recipes, created],
      };
    });
  };

  const deleteMenuItem = (menuId: string) => {
    const isUsedInHistory = state.transactions.some((tx) =>
      tx.items.some((item) => item.menuId === menuId)
    );

    if (isUsedInHistory) {
      setState((prev) => ({
        ...prev,
        menus: prev.menus.map((m) =>
          m.id === menuId ? { ...m, isArchived: true, updatedAt: new Date().toISOString() } : m
        ),
        cart: prev.cart.filter((c) => c.menuId !== menuId),
      }));
      showToast('Menu diarsipkan agar riwayat transaksi lama tetap utuh', 'info');
      return;
    }

    setState((prev) => ({
      ...prev,
      menus: prev.menus.filter((m) => m.id !== menuId),
      cart: prev.cart.filter((c) => c.menuId !== menuId),
    }));
    showToast('Menu dihapus dari daftar jualan', 'info');
  };

  const restoreMenuItem = (menuId: string) => {
    setState((prev) => ({
      ...prev,
      menus: prev.menus.map((m) =>
        m.id === menuId ? { ...m, isArchived: false, updatedAt: new Date().toISOString() } : m
      ),
    }));
    showToast('Menu diaktifkan kembali');
  };

  const toggleMenuOutOfStock = (menuId: string) => {
    setState((prev) => ({
      ...prev,
      menus: prev.menus.map((m) =>
        m.id === menuId ? { ...m, outOfStock: !m.outOfStock } : m
      ),
      cart: prev.cart.filter((c) => c.menuId !== menuId),
    }));
  };

  const cashBalance = useMemo(
    () =>
      calculateCashBalance({
        initialCashBalance: state.initialCashBalance,
        transactions: state.transactions,
        expenses: state.expenses,
        debts: state.debts,
      }),
    [state.initialCashBalance, state.transactions, state.expenses, state.debts]
  );

  const getPeriodMetrics = (period: PeriodKey): PeriodMetrics =>
    calculatePeriodMetrics({
      transactions: state.transactions,
      expenses: state.expenses,
      menus: state.menus,
      period,
      customStart: state.customStartDate,
      customEnd: state.customEndDate,
      customRangeLabel: state.customRangeLabel,
    });

  const getExpenseBreakdown = (period: PeriodKey) =>
    calculateExpenseBreakdown({
      expenses: state.expenses,
      period,
      customStart: state.customStartDate,
      customEnd: state.customEndDate,
    });

  const closeDailyBook = (countedCash: number, note: string) => {
    const todayMetrics = getPeriodMetrics('hari-ini');
    const now = new Date();
    const rec: DailyClosingRecord = {
      id: generateId('close'),
      dateKey: toLocalDateKey(now),
      dateLabel: state.dateDisplay,
      expectedCash: cashBalance,
      countedCash,
      difference: countedCash - cashBalance,
      totalSales: todayMetrics.sales,
      totalExpenses: todayMetrics.expenses,
      note: note.trim() || undefined,
    };
    setState((prev) => ({
      ...prev,
      closings: [rec, ...prev.closings],
    }));
    showToast('Tutup buku harian tersimpan');
  };

  const updateBusinessProfile = (profile: BusinessProfile, initialCashBalance?: number) => {
    const trimmedName = profile.warungName.trim() || state.warungName;
    setState((prev) => ({
      ...prev,
      warungName: trimmedName,
      initialCashBalance:
        typeof initialCashBalance === 'number'
          ? Math.max(0, Math.round(initialCashBalance))
          : prev.initialCashBalance,
      profile: {
        ...profile,
        warungName: trimmedName,
      },
    }));
    showToast('Profil usaha diperbarui');
  };

  const setCustomDateRange = (startDate: string, endDate: string) => {
    const label = startDate <= endDate ? `${startDate} s/d ${endDate}` : `${endDate} s/d ${startDate}`;
    setState((prev) => ({
      ...prev,
      customStartDate: startDate <= endDate ? startDate : endDate,
      customEndDate: startDate <= endDate ? endDate : startDate,
      customRangeLabel: label,
    }));
  };

  const runBackupDownload = async (password?: string) => {
    const now = new Date();
    const nowText = `Hari ini, ${formatShortTime(now)}`;
    const nextState: PersistedState = {
      ...state,
      hasBackedUp: true,
      lastBackupLabel: 'Cadangan terakhir: Baru saja',
      lastBackupDateText: nowText,
    };
    const payload = buildBackupPayload(nextState);
    if (password && password.trim().length > 0) {
      try {
        const encrypted = await encryptBackupPayload(payload, password.trim());
        downloadTextFile(
          `cadangan-bukuqu-terenkripsi-${toLocalDateKey(now)}.json`,
          JSON.stringify(encrypted, null, 2),
          'application/json'
        );
        setState(nextState);
        showToast('Cadangan terenkripsi berhasil diunduh');
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Gagal mengenkripsi cadangan',
          'danger'
        );
      }
      return;
    }

    downloadTextFile(
      `cadangan-bukuqu-${toLocalDateKey(now)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    setState(nextState);
    showToast('Cadangan data berhasil dibuat dan diunduh');
  };

  const restoreFromBackupJson = (jsonText: string): boolean => {
    const validated = parseAndValidateBackupJson(jsonText);
    if (!validated.ok) {
      showToast(validated.error, 'danger');
      return false;
    }

    const restored = normalizeLoadedState({
      ...validated.state,
      hasCompletedOnboarding: true,
      hasBackedUp: true,
      lastBackupLabel: 'Cadangan terakhir: Baru dipulihkan',
      lastBackupDateText: `Dipulihkan hari ini, ${formatShortTime()}`,
    });
    setState(restored);
    showToast('Data berhasil dipulihkan dari cadangan');
    return true;
  };

  const eraseAllData = () => {
    clearAllIndexedDbData().catch(() => {});
    const wiped = createFreshPersistedState({
      warungName: state.profile.warungName,
      businessType: state.profile.businessType,
      ownerName: state.profile.ownerName,
      phone: state.profile.phone,
      address: state.profile.address,
      initialCashBalance: 0,
    });
    setState(wiped);
    showToast('Semua data usaha di HP ini telah dihapus', 'info');
  };

  const exportCsvReport = () => {
    const rows: string[] = [
      'Jenis,Tanggal,Waktu,Keterangan,Kategori/Metode,Nominal',
      ...state.transactions
        .filter((t) => !t.voided)
        .map(
          (t) =>
            `Penjualan,${t.dateKey},${t.timeLabel},"${t.itemsSummary.replace(/"/g, '""')}",${t.method},${t.total}`
        ),
      ...state.expenses.map(
        (e) =>
          `Pengeluaran,${e.dateKey},"${e.dateLabel.replace(/"/g, '""')}","${(e.note || e.category).replace(/"/g, '""')}",${e.category} (${e.method}),-${e.amount}`
      ),
    ];
    downloadTextFile(
      `laporan-bukuqu-${toLocalDateKey()}.csv`,
      rows.join('\n'),
      'text/csv;charset=utf-8'
    );
    showToast('Laporan CSV berhasil diunduh');
  };

  const resetDemoData = () => {
    const demo = createDemoPersistedState(new Date());
    setState(demo);
    showToast('Data dikembalikan ke contoh awal');
  };

  const lowStockIngredients = useMemo(
    () => state.ingredients.filter((i) => i.isActive !== false && i.stock <= i.minStock),
    [state.ingredients]
  );

  const unpaidDebts = useMemo(
    () => state.debts.filter((d) => !d.voided && d.status !== 'lunas'),
    [state.debts]
  );

  const paidDebts = useMemo(
    () => state.debts.filter((d) => !d.voided && d.status === 'lunas'),
    [state.debts]
  );

  const totalUnpaidDebtAmount = useMemo(
    () => unpaidDebts.reduce((acc, d) => acc + d.remainingAmount, 0),
    [unpaidDebts]
  );

  const activeMenus = useMemo(
    () => state.menus.filter((m) => !m.isArchived && !m.outOfStock),
    [state.menus]
  );
  const hasAllMenuCosts = useMemo(
    () => activeMenus.length > 0 && activeMenus.every((m) => typeof m.cost === 'number' && m.cost > 0),
    [activeMenus]
  );

  const weeklyChart = useMemo(
    () => buildWeeklyChartPoints(state.transactions),
    [state.transactions]
  );

  const weeklyCashFlow = useMemo(
    () => buildWeeklyCashFlowSeries(state.transactions, state.expenses),
    [state.transactions, state.expenses]
  );

  const insights = useMemo(
    () =>
      buildRuleBasedInsights({
        metrics: calculatePeriodMetrics({
          transactions: state.transactions,
          expenses: state.expenses,
          menus: state.menus,
          period: laporanPeriod,
          customStart: state.customStartDate,
          customEnd: state.customEndDate,
          customRangeLabel: state.customRangeLabel,
        }),
        lowStockIngredients,
        unpaidDebts,
        hasBackedUp: state.hasBackedUp,
      }),
    [
      state.transactions,
      state.expenses,
      state.menus,
      laporanPeriod,
      state.customStartDate,
      state.customEndDate,
      state.customRangeLabel,
      lowStockIngredients,
      unpaidDebts,
      state.hasBackedUp,
    ]
  );

  const reminders = useMemo(() => {
    const todayKey = toLocalDateKey();
    const hasClosingToday = state.closings.some((c) => c.dateKey === todayKey);
    return buildInAppReminders({
      lowStockIngredients,
      unpaidDebts,
      hasBackedUp: state.hasBackedUp,
      hasClosingToday,
      prefs: notificationPrefs,
    });
  }, [lowStockIngredients, unpaidDebts, state.hasBackedUp, state.closings, notificationPrefs]);

  const requestBrowserNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('Browser ini belum mendukung notifikasi sistem; pengingat tetap tampil di aplikasi', 'info');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      setNotificationPrefs((p) => ({ ...p, enabled: true }));
      if (reminders.length > 0) {
        await triggerLocalBrowserNotification('Pengingat BukuQu', reminders[0].title);
      }
      showToast('Notifikasi lokal diaktifkan');
    } else {
      setNotificationPrefs((p) => ({ ...p, enabled: false }));
      showToast('Izin notifikasi ditolak; pengingat tetap tampil di beranda', 'info');
    }
  };

  const value: BukuQuContextValue = {
    isHydrated,
    state,
    storageStatus,
    route,
    activeTab,
    stokFilter,
    selectedDebtId,
    editingMenuId,
    berandaPeriod,
    laporanPeriod,
    themeMode,
    setThemeMode,
    notificationPrefs,
    setNotificationPrefs,
    requestBrowserNotifications,
    reminders,
    modal,
    toast,
    navigate,
    openDebtPaymentScreen,
    openEditMenuScreen,
    setStokFilter,
    setBerandaPeriod,
    setLaporanPeriod,
    openModal: setModal,
    closeModal: () => setModal({ type: 'none' }),
    showToast,
    completeOnboardingFresh,
    completeOnboardingDemo,
    exitToOnboarding,
    updateCartQty,
    setCartItemPrice,
    clearCart,
    cartSummary,
    recordSale,
    correctTransaction,
    voidTransaction,
    recordExpense,
    addStockIn,
    saveStockCount,
    recordStockWaste,
    addIngredient,
    toggleShoppingItem,
    addShoppingItem,
    convertShoppingToStock,
    payDebt,
    saveMenuCosts,
    saveMenuItem,
    saveMenuRecipe,
    deleteMenuItem,
    restoreMenuItem,
    toggleMenuOutOfStock,
    closeDailyBook,
    updateBusinessProfile,
    setCustomDateRange,
    runBackupDownload,
    restoreFromBackupJson,
    eraseAllData,
    exportCsvReport,
    resetDemoData,
    cashBalance,
    lowStockIngredients,
    unpaidDebts,
    paidDebts,
    totalUnpaidDebtAmount,
    hasAllMenuCosts,
    weeklyChart,
    weeklyCashFlow,
    getPeriodMetrics,
    getExpenseBreakdown,
    insights,
  };

  return <BukuQuContext.Provider value={value}>{children}</BukuQuContext.Provider>;
};

export function useBukuQu(): BukuQuContextValue {
  const ctx = useContext(BukuQuContext);
  if (!ctx) throw new Error('useBukuQu must be used inside BukuQuProvider');
  return ctx;
}
