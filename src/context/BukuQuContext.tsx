import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  BASELINE_PERIOD_STATS,
  BASELINE_WEEKLY_EXPENSE_CATEGORIES,
  INITIAL_CART,
  INITIAL_DEBTS,
  INITIAL_EXPENSES,
  INITIAL_INGREDIENTS,
  INITIAL_MENUS,
  INITIAL_SHOPPING_ITEMS,
  INITIAL_TRANSACTIONS,
  INITIAL_WEEKLY_CHART,
  TODAY_DATE_KEY,
} from '../data/initialData';
import {
  ActiveModal,
  BusinessProfile,
  CartItem,
  CustomerDebt,
  DailyChartPoint,
  DailyClosingRecord,
  ExpensePurpose,
  ExpenseRecord,
  IngredientItem,
  MainTab,
  MenuItem,
  PaymentMethod,
  PeriodKey,
  SaleTransaction,
  ScreenRoute,
  ShoppingItem,
} from '../types';
import { downloadTextFile, formatRupiah, formatShortTime, getInitials } from '../utils/format';

const STORAGE_KEY = 'bukuqu_warung_bu_tini_v1';

interface PersistedState {
  warungName: string;
  profile: BusinessProfile;
  dateDisplay: string;
  lastBackupLabel: string;
  hasBackedUp: boolean;
  lastBackupDateText: string;
  menus: MenuItem[];
  cart: CartItem[];
  transactions: SaleTransaction[];
  expenses: ExpenseRecord[];
  ingredients: IngredientItem[];
  shoppingItems: ShoppingItem[];
  debts: CustomerDebt[];
  closings: DailyClosingRecord[];
  addedSalesToday: number;
  addedTxCountToday: number;
  addedExpensesToday: number;
  cashBalanceDelta: number;
  customRangeLabel: string;
  weeklyChart: DailyChartPoint[];
  insufficientDataMode: boolean;
  dataClearedEmpty: boolean;
}

const DEFAULT_PROFILE: BusinessProfile = {
  warungName: 'Warung Bu Tini',
  businessType: 'Warung makan',
  ownerName: 'Ibu Tini',
  phone: '0812-3456-7890',
  address: 'Jl. Melati No. 14, Yogyakarta',
  receiptFooter: 'Terima kasih sudah mampir!',
};

const DEFAULT_PERSISTED_STATE: PersistedState = {
  warungName: 'Warung Bu Tini',
  profile: DEFAULT_PROFILE,
  dateDisplay: 'Senin, 7 Desember 2026',
  lastBackupLabel: 'Cadangan terakhir: 3 hari lalu',
  hasBackedUp: true,
  lastBackupDateText: 'Jumat, 4 Des 2026 · 19:40',
  menus: INITIAL_MENUS,
  cart: INITIAL_CART,
  transactions: INITIAL_TRANSACTIONS,
  expenses: INITIAL_EXPENSES,
  ingredients: INITIAL_INGREDIENTS,
  shoppingItems: INITIAL_SHOPPING_ITEMS,
  debts: INITIAL_DEBTS,
  closings: [],
  addedSalesToday: 0,
  addedTxCountToday: 0,
  addedExpensesToday: 0,
  cashBalanceDelta: 0,
  customRangeLabel: '1 sampai 7 Des 2026',
  weeklyChart: INITIAL_WEEKLY_CHART,
  insufficientDataMode: false,
  dataClearedEmpty: false,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PERSISTED_STATE,
      ...parsed,
      profile: {
        ...DEFAULT_PROFILE,
        ...(parsed.profile || {}),
        warungName: parsed.profile?.warungName || parsed.warungName || DEFAULT_PROFILE.warungName,
      },
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

export interface ToastMessage {
  id: string;
  text: string;
  variant?: 'success' | 'info' | 'danger';
}

interface BukuQuContextValue {
  state: PersistedState;
  route: ScreenRoute;
  activeTab: MainTab;
  stokFilter: 'all' | 'menipis';
  selectedDebtId: string;
  editingMenuId: string | null;
  berandaPeriod: PeriodKey;
  laporanPeriod: PeriodKey;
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
  // Cart & POS
  updateCartQty: (menuId: string, delta: number) => void;
  clearCart: () => void;
  cartSummary: {
    items: { menu: MenuItem; qty: number }[];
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
  voidTransaction: (txId: string) => void;
  // Expenses
  recordExpense: (params: {
    purpose: ExpensePurpose;
    amount: number;
    category: string;
    method: Exclude<PaymentMethod, 'Utang'>;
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
  ) => void;
  deleteMenuItem: (menuId: string) => void;
  toggleMenuOutOfStock: (menuId: string) => void;
  closeDailyBook: (countedCash: number, note: string) => void;
  updateBusinessProfile: (profile: BusinessProfile) => void;
  setCustomRangeLabel: (label: string) => void;
  toggleInsufficientDataMode: () => void;
  toggleNeverBackedUpPreview: () => void;
  // Backup & Export
  runBackupDownload: () => void;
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
  getPeriodMetrics: (period: PeriodKey) => {
    sales: number;
    txCount: number;
    expenses: number;
    profit: number | null;
    expenseSubtitle: string;
  };
  expenseBreakdown: { category: string; amount: number; percent: number }[];
}

const BukuQuContext = createContext<BukuQuContextValue | null>(null);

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

export const BukuQuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [route, setRoute] = useState<ScreenRoute>(getInitialRoute);
  const [stokFilter, setStokFilter] = useState<'all' | 'menipis'>('all');
  const [selectedDebtId, setSelectedDebtId] = useState<string>('debt-1');
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [berandaPeriod, setBerandaPeriod] = useState<PeriodKey>('hari-ini');
  const [laporanPeriod, setLaporanPeriod] = useState<PeriodKey>('7-hari');
  const [modal, setModal] = useState<ActiveModal>({ type: 'none' });
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (text: string, variant: ToastMessage['variant'] = 'success') => {
    setToast({ id: String(Date.now()), text, variant });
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

  const cartSummary = useMemo(() => {
    const items: { menu: MenuItem; qty: number }[] = [];
    let totalCount = 0;
    let subtotal = 0;
    for (const ci of state.cart) {
      const menu = state.menus.find((m) => m.id === ci.menuId);
      if (menu && !menu.outOfStock && ci.qty > 0) {
        items.push({ menu, qty: ci.qty });
        totalCount += ci.qty;
        subtotal += menu.price * ci.qty;
      }
    }
    return { items, totalCount, subtotal };
  }, [state.cart, state.menus]);

  const updateCartQty = (menuId: string, delta: number) => {
    setState((prev) => {
      const menu = prev.menus.find((m) => m.id === menuId);
      if (!menu || menu.outOfStock) return prev;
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
    const safeDiscount = Math.min(subtotal, Math.max(0, discount));
    const total = Math.max(0, subtotal - safeDiscount);
    const summaryParts = items.map((i) => (i.qty > 1 ? `${i.menu.name} (${i.qty})` : i.menu.name));
    const now = new Date();
    const timeLabel = formatShortTime(now);

    const newTx: SaleTransaction = {
      id: `tx-${Date.now()}`,
      itemsSummary: summaryParts.join(', '),
      items: items.map((i) => ({
        menuId: i.menu.id,
        name: i.menu.name,
        qty: i.qty,
        price: i.menu.price,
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
      note: note.trim() || undefined,
      timeLabel,
      dateKey: TODAY_DATE_KEY,
    };

    setState((prev) => {
      let nextDebts = prev.debts;
      if (method === 'Utang' && total > 0) {
        const custName = customerName?.trim() || 'Pelanggan warung';
        const existingDebt = prev.debts.find(
          (d) =>
            d.status !== 'lunas' &&
            d.customerName.toLowerCase() === custName.toLowerCase()
        );
        if (existingDebt) {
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
              id: `debt-${Date.now()}`,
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

      const nextWeekly = prev.weeklyChart.map((pt) =>
        pt.isToday
          ? {
              ...pt,
              sales: pt.sales + total,
              txCount: pt.txCount + 1,
            }
          : pt
      );

      return {
        ...prev,
        transactions: [newTx, ...prev.transactions],
        debts: nextDebts,
        addedSalesToday: prev.addedSalesToday + total,
        addedTxCountToday: prev.addedTxCountToday + 1,
        cashBalanceDelta:
          method === 'Tunai' ? prev.cashBalanceDelta + total : prev.cashBalanceDelta,
        weeklyChart: nextWeekly,
      };
    });

    return newTx;
  };

  const voidTransaction = (txId: string) => {
    setState((prev) => {
      const tx = prev.transactions.find((t) => t.id === txId);
      if (!tx || tx.voided) return prev;
      const nextWeekly = prev.weeklyChart.map((pt) =>
        pt.isToday
          ? {
              ...pt,
              sales: Math.max(0, pt.sales - tx.total),
              txCount: Math.max(0, pt.txCount - 1),
            }
          : pt
      );
      return {
        ...prev,
        transactions: prev.transactions.map((t) =>
          t.id === txId ? { ...t, voided: true } : t
        ),
        addedSalesToday: prev.addedSalesToday - tx.total,
        addedTxCountToday: prev.addedTxCountToday - 1,
        cashBalanceDelta:
          tx.method === 'Tunai' ? prev.cashBalanceDelta - tx.total : prev.cashBalanceDelta,
        weeklyChart: nextWeekly,
      };
    });
    showToast('Transaksi dibatalkan dan tidak dihitung di laporan', 'info');
  };

  const recordExpense: BukuQuContextValue['recordExpense'] = ({
    purpose,
    amount,
    category,
    method,
    dateLabel,
    note,
    supplier,
    receiptImage,
  }) => {
    const exp: ExpenseRecord = {
      id: `exp-${Date.now()}`,
      purpose,
      amount,
      category:
        purpose === 'beli-bahan'
          ? 'Bahan baku'
          : purpose === 'tambah-modal'
            ? 'Tambah modal'
            : purpose === 'ambil-pribadi'
              ? 'Ambil pribadi'
              : category,
      method,
      dateKey: TODAY_DATE_KEY,
      dateLabel,
      note,
      supplier,
      receiptImage,
    };

    setState((prev) => {
      let nextCashDelta = prev.cashBalanceDelta;
      let nextExpDelta = prev.addedExpensesToday;

      if (purpose === 'tambah-modal') {
        if (method === 'Tunai') nextCashDelta += amount;
      } else {
        if (method === 'Tunai') nextCashDelta -= amount;
        if (purpose === 'biaya-usaha' || purpose === 'beli-bahan') {
          nextExpDelta += amount;
        }
      }

      return {
        ...prev,
        expenses: [exp, ...prev.expenses],
        addedExpensesToday: nextExpDelta,
        cashBalanceDelta: nextCashDelta,
      };
    });

    showToast(
      purpose === 'tambah-modal'
        ? `Tambahan modal ${formatRupiah(amount)} tersimpan`
        : `Pengeluaran ${formatRupiah(amount)} tersimpan`
    );
  };

  const addStockIn: BukuQuContextValue['addStockIn'] = ({
    ingredientId,
    qty,
    buyPrice,
    recordCashOut,
    supplierNote,
  }) => {
    setState((prev) => {
      const ing = prev.ingredients.find((i) => i.id === ingredientId);
      const nextIngredients = prev.ingredients.map((i) =>
        i.id === ingredientId ? { ...i, stock: i.stock + qty } : i
      );

      let nextExpenses = prev.expenses;
      let nextCashDelta = prev.cashBalanceDelta;
      let nextExpDelta = prev.addedExpensesToday;

      if (recordCashOut && buyPrice > 0 && ing) {
        const exp: ExpenseRecord = {
          id: `exp-${Date.now()}`,
          purpose: 'beli-bahan',
          amount: buyPrice,
          category: 'Bahan baku',
          method: 'Tunai',
          dateKey: TODAY_DATE_KEY,
          dateLabel: `Hari ini, ${formatShortTime().replace(':', '.')}`,
          note: `Stok masuk ${ing.name} (${qty} ${ing.unit})`,
          supplier: supplierNote.trim() || undefined,
        };
        nextExpenses = [exp, ...prev.expenses];
        nextCashDelta -= buyPrice;
        nextExpDelta += buyPrice;
      }

      return {
        ...prev,
        ingredients: nextIngredients,
        expenses: nextExpenses,
        cashBalanceDelta: nextCashDelta,
        addedExpensesToday: nextExpDelta,
      };
    });
    showToast('Stok masuk berhasil dicatat');
  };

  const saveStockCount = (counts: Record<string, number>) => {
    setState((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((ing) =>
        counts[ing.id] !== undefined ? { ...ing, stock: Math.max(0, counts[ing.id]) } : ing
      ),
    }));
    showToast('Hasil hitungan stok tersimpan');
  };

  const addIngredient: BukuQuContextValue['addIngredient'] = ({
    name,
    stock,
    minStock,
    unit,
    suggestedRestock,
  }) => {
    const newIng: IngredientItem = {
      id: `ing-${Date.now()}`,
      name: name.trim(),
      stock,
      minStock,
      unit: unit.trim() || 'pcs',
      suggestedRestock: suggestedRestock || Math.max(1, minStock),
    };
    setState((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, newIng],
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
      id: `shop-${Date.now()}`,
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

    setState((prev) => {
      let nextIngredients = [...prev.ingredients];
      for (const item of checkedItems) {
        if (item.ingredientId) {
          nextIngredients = nextIngredients.map((ing) =>
            ing.id === item.ingredientId
              ? { ...ing, stock: ing.stock + item.buyQty }
              : ing
          );
        } else {
          const matched = nextIngredients.find(
            (ing) => ing.name.toLowerCase() === item.name.toLowerCase()
          );
          if (matched) {
            nextIngredients = nextIngredients.map((ing) =>
              ing.id === matched.id ? { ...ing, stock: ing.stock + item.buyQty } : ing
            );
          }
        }
      }
      return {
        ...prev,
        ingredients: nextIngredients,
        shoppingItems: prev.shoppingItems.filter((item) => !item.checked),
      };
    });

    showToast(`${checkedItems.length} bahan dicatat ke stok masuk`);
    navigate('stok');
  };

  const payDebt: BukuQuContextValue['payDebt'] = (debtId, amount, method, note) => {
    setState((prev) => {
      const target = prev.debts.find((d) => d.id === debtId);
      if (!target || amount <= 0) return prev;
      const paid = Math.min(target.remainingAmount, amount);
      const nextRemaining = target.remainingAmount - paid;
      const isPaidOff = nextRemaining <= 0;
      const nowLabel = `Hari ini, ${formatShortTime()}`;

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
                  id: `dh-${Date.now()}`,
                  dateLabel: nowLabel,
                  amount: paid,
                  method,
                },
              ],
            }
          : d
      );

      return {
        ...prev,
        debts: nextDebts,
        cashBalanceDelta:
          method === 'Tunai' ? prev.cashBalanceDelta + paid : prev.cashBalanceDelta,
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
                  price: item.price,
                  category: item.category,
                  favorite: item.favorite ?? m.favorite,
                  outOfStock: item.outOfStock ?? m.outOfStock,
                  cost: item.cost,
                  imageUrl: item.imageUrl !== undefined ? item.imageUrl : m.imageUrl,
                }
              : m
          ),
        };
      }
      const created: MenuItem = {
        id: `menu-${Date.now()}`,
        name: item.name.trim(),
        initials: getInitials(item.name),
        category: item.category,
        price: item.price,
        favorite: item.favorite ?? false,
        outOfStock: item.outOfStock ?? false,
        cost: item.cost,
        imageUrl: item.imageUrl,
      };
      return {
        ...prev,
        menus: [...prev.menus, created],
      };
    });
    showToast('Menu berhasil disimpan');
  };

  const deleteMenuItem = (menuId: string) => {
    setState((prev) => ({
      ...prev,
      menus: prev.menus.filter((m) => m.id !== menuId),
      cart: prev.cart.filter((c) => c.menuId !== menuId),
    }));
    showToast('Menu dihapus dari daftar jualan', 'info');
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

  const closeDailyBook = (countedCash: number, note: string) => {
    const baseCash = state.dataClearedEmpty ? 0 : BASELINE_PERIOD_STATS.todayBaseCashBalance;
    const expectedCash = baseCash + state.cashBalanceDelta;
    const todayMetrics = getPeriodMetrics('hari-ini');
    const rec: DailyClosingRecord = {
      id: `close-${Date.now()}`,
      dateLabel: state.dateDisplay,
      expectedCash,
      countedCash,
      difference: countedCash - expectedCash,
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

  const updateBusinessProfile = (profile: BusinessProfile) => {
    const trimmedName = profile.warungName.trim() || state.warungName;
    setState((prev) => ({
      ...prev,
      warungName: trimmedName,
      profile: {
        ...profile,
        warungName: trimmedName,
      },
    }));
    showToast('Profil usaha diperbarui');
  };

  const setCustomRangeLabel = (label: string) => {
    setState((prev) => ({ ...prev, customRangeLabel: label }));
  };

  const toggleInsufficientDataMode = () => {
    setState((prev) => ({
      ...prev,
      insufficientDataMode: !prev.insufficientDataMode,
    }));
  };

  const toggleNeverBackedUpPreview = () => {
    setState((prev) => {
      const nextHasBackedUp = !prev.hasBackedUp;
      return {
        ...prev,
        hasBackedUp: nextHasBackedUp,
        lastBackupLabel: nextHasBackedUp
          ? 'Cadangan terakhir: 3 hari lalu'
          : 'Belum pernah dicadangkan',
      };
    });
  };

  const runBackupDownload = () => {
    const nowText = `Hari ini, ${formatShortTime()}`;
    const nextState: PersistedState = {
      ...state,
      hasBackedUp: true,
      lastBackupLabel: 'Cadangan terakhir: Baru saja',
      lastBackupDateText: nowText,
    };
    const payload = JSON.stringify(nextState, null, 2);
    downloadTextFile(`cadangan-bukuqu-${TODAY_DATE_KEY}.json`, payload, 'application/json');
    setState(nextState);
    showToast('Cadangan data berhasil dibuat dan diunduh');
  };

  const restoreFromBackupJson = (jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || !Array.isArray(parsed.menus) || !Array.isArray(parsed.ingredients)) {
        showToast('Format file cadangan tidak valid', 'danger');
        return false;
      }
      setState({
        ...DEFAULT_PERSISTED_STATE,
        ...parsed,
        hasBackedUp: true,
        lastBackupLabel: 'Cadangan terakhir: Baru dipulihkan',
        lastBackupDateText: `Dipulihkan hari ini, ${formatShortTime()}`,
      });
      showToast('Data berhasil dipulihkan dari cadangan');
      return true;
    } catch {
      showToast('Gagal membaca file cadangan', 'danger');
      return false;
    }
  };

  const eraseAllData = () => {
    setState((prev) => ({
      ...prev,
      hasBackedUp: false,
      lastBackupLabel: 'Belum pernah dicadangkan',
      lastBackupDateText: '-',
      cart: [],
      transactions: [],
      expenses: [],
      ingredients: [],
      shoppingItems: [],
      debts: [],
      closings: [],
      addedSalesToday: 0,
      addedTxCountToday: 0,
      addedExpensesToday: 0,
      cashBalanceDelta: 0,
      dataClearedEmpty: true,
      insufficientDataMode: true,
    }));
    showToast('Semua data usaha di HP ini telah dihapus', 'info');
  };

  const exportCsvReport = () => {
    const rows: string[] = [
      'Jenis,Tanggal/Waktu,Keterangan,Kategori/Metode,Nominal',
      ...state.transactions
        .filter((t) => !t.voided)
        .map(
          (t) =>
            `Penjualan,"${t.dateKey} ${t.timeLabel}","${t.itemsSummary.replace(/"/g, '""')}",${t.method},${t.total}`
        ),
      ...state.expenses.map(
        (e) =>
          `Pengeluaran,"${e.dateLabel}","${(e.note || e.category).replace(/"/g, '""')}",${e.category} (${e.method}),-${e.amount}`
      ),
    ];
    downloadTextFile(
      `laporan-bukuqu-${TODAY_DATE_KEY}.csv`,
      rows.join('\n'),
      'text/csv;charset=utf-8'
    );
    showToast('Laporan CSV berhasil diunduh');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_PERSISTED_STATE);
    showToast('Data dikembalikan ke contoh awal');
  };

  const cashBalance =
    (state.dataClearedEmpty ? 0 : BASELINE_PERIOD_STATS.todayBaseCashBalance) +
    state.cashBalanceDelta;

  const lowStockIngredients = useMemo(
    () => state.ingredients.filter((i) => i.stock <= i.minStock),
    [state.ingredients]
  );

  const unpaidDebts = useMemo(
    () => state.debts.filter((d) => d.status !== 'lunas'),
    [state.debts]
  );

  const paidDebts = useMemo(
    () => state.debts.filter((d) => d.status === 'lunas'),
    [state.debts]
  );

  const totalUnpaidDebtAmount = useMemo(
    () => unpaidDebts.reduce((acc, d) => acc + d.remainingAmount, 0),
    [unpaidDebts]
  );

  const activeMenus = useMemo(() => state.menus.filter((m) => !m.outOfStock), [state.menus]);
  const hasAllMenuCosts = useMemo(
    () => activeMenus.some((m) => typeof m.cost === 'number' && m.cost > 0),
    [activeMenus]
  );

  const avgMarginRatio = useMemo(() => {
    const priced = state.menus.filter(
      (m) => typeof m.cost === 'number' && m.cost >= 0 && m.price > 0
    );
    if (priced.length === 0) return null;
    const totalRev = priced.reduce((sum, m) => sum + m.price, 0);
    const totalCost = priced.reduce((sum, m) => sum + (m.cost || 0), 0);
    return (totalRev - totalCost) / totalRev;
  }, [state.menus]);

  const getPeriodMetrics = (period: PeriodKey) => {
    if (state.dataClearedEmpty) {
      return {
        sales: state.addedSalesToday,
        txCount: state.addedTxCountToday,
        expenses: state.addedExpensesToday,
        profit:
          avgMarginRatio !== null
            ? Math.round(state.addedSalesToday * avgMarginRatio - state.addedExpensesToday * 0.35)
            : null,
        expenseSubtitle: 'Catatan baru',
      };
    }

    const todaySales = BASELINE_PERIOD_STATS.todayBaseSales + state.addedSalesToday;
    const todayTx = BASELINE_PERIOD_STATS.todayBaseTxCount + state.addedTxCountToday;
    const todayExpenses = BASELINE_PERIOD_STATS.todayBaseExpenses + state.addedExpensesToday;

    const sevenDaySales = 3214500 + state.addedSalesToday;
    const sevenDayTx = 224 + state.addedTxCountToday;
    const sevenDayExpenses = 1402000 + state.addedExpensesToday;

    let sales = todaySales;
    let txCount = todayTx;
    let expenses = todayExpenses;
    let expenseSubtitle = 'Belanja bahan dan gas';

    if (period === 'kemarin') {
      sales = BASELINE_PERIOD_STATS.yesterdaySales;
      txCount = BASELINE_PERIOD_STATS.yesterdayTxCount;
      expenses = BASELINE_PERIOD_STATS.yesterdayExpenses;
      expenseSubtitle = 'Belanja bahan dapur';
    } else if (period === '7-hari') {
      sales = sevenDaySales;
      txCount = sevenDayTx;
      expenses = sevenDayExpenses;
      expenseSubtitle = '7 hari terakhir';
    } else if (period === 'bulan-ini' || period === 'kustom') {
      sales = BASELINE_PERIOD_STATS.monthSales + state.addedSalesToday;
      txCount = BASELINE_PERIOD_STATS.monthTxCount + state.addedTxCountToday;
      expenses = BASELINE_PERIOD_STATS.monthExpenses + state.addedExpensesToday;
      expenseSubtitle = period === 'kustom' ? state.customRangeLabel : 'Desember 2026';
    }

    const profit =
      avgMarginRatio !== null
        ? Math.round(sales * avgMarginRatio - expenses * 0.35)
        : null;

    return { sales, txCount, expenses, profit, expenseSubtitle };
  };

  const expenseBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    if (!state.dataClearedEmpty) {
      for (const item of BASELINE_WEEKLY_EXPENSE_CATEGORIES) {
        map.set(item.category, item.amount);
      }
    }
    const userAddedExpenses = state.expenses.filter(
      (e) => e.id !== 'exp-1' && e.id !== 'exp-2' && e.purpose !== 'tambah-modal'
    );
    for (const exp of userAddedExpenses) {
      const cat = exp.category || 'Lainnya';
      map.set(cat, (map.get(cat) || 0) + exp.amount);
    }

    const entries = Array.from(map.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    const total = entries.reduce((s, e) => s + e.amount, 0) || 1;
    return entries.map((e) => ({
      ...e,
      percent: Math.round((e.amount / total) * 100),
    }));
  }, [state.expenses, state.dataClearedEmpty]);

  const value: BukuQuContextValue = {
    state,
    route,
    activeTab,
    stokFilter,
    selectedDebtId,
    editingMenuId,
    berandaPeriod,
    laporanPeriod,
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
    updateCartQty,
    clearCart,
    cartSummary,
    recordSale,
    voidTransaction,
    recordExpense,
    addStockIn,
    saveStockCount,
    addIngredient,
    toggleShoppingItem,
    addShoppingItem,
    convertShoppingToStock,
    payDebt,
    saveMenuCosts,
    saveMenuItem,
    deleteMenuItem,
    toggleMenuOutOfStock,
    closeDailyBook,
    updateBusinessProfile,
    setCustomRangeLabel,
    toggleInsufficientDataMode,
    toggleNeverBackedUpPreview,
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
    getPeriodMetrics,
    expenseBreakdown,
  };

  return <BukuQuContext.Provider value={value}>{children}</BukuQuContext.Provider>;
};

export function useBukuQu(): BukuQuContextValue {
  const ctx = useContext(BukuQuContext);
  if (!ctx) throw new Error('useBukuQu must be used inside BukuQuProvider');
  return ctx;
}
