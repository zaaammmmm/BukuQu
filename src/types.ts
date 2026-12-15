export type ScreenRoute =
  | 'beranda'
  | 'jual'
  | 'stok'
  | 'stok-masuk'
  | 'hitung-stok'
  | 'daftar-belanja'
  | 'tambah-bahan'
  | 'catat-pengeluaran'
  | 'laporan'
  | 'utang-pelanggan'
  | 'utang-catat-pembayaran'
  | 'lainnya'
  | 'daftar-menu'
  | 'tambah-menu'
  | 'edit-menu'
  | 'riwayat-transaksi'
  | 'cadangan'
  | 'profil-usaha'
  | 'bantuan'
  | 'splash';

export type MainTab = 'beranda' | 'jual' | 'stok' | 'laporan' | 'lainnya';

export type MenuCategory = 'semua' | 'makanan' | 'minuman' | 'lauk' | 'camilan' | 'tambahan';

export type PaymentMethod = 'Tunai' | 'QRIS' | 'Transfer' | 'Utang';

export type ExpensePurpose =
  | 'beli-bahan'
  | 'biaya-usaha'
  | 'ambil-pribadi'
  | 'tambah-modal';

export type PeriodKey = 'hari-ini' | 'kemarin' | '7-hari' | 'bulan-ini' | 'kustom';

export interface BusinessProfile {
  warungName: string;
  businessType: string;
  ownerName: string;
  phone: string;
  address: string;
  receiptFooter: string;
}

export interface MenuItem {
  id: string;
  name: string;
  initials: string;
  category: Exclude<MenuCategory, 'semua'>;
  price: number;
  cost?: number; // Modal bahan per porsi (HPP)
  description?: string;
  favorite: boolean;
  imageUrl?: string;
  outOfStock?: boolean;
  isArchived?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  menuId: string;
  qty: number;
  customPrice?: number;
}

export interface RecipeItem {
  ingredientId: string;
  qty: number;
}

export interface Recipe {
  id: string;
  menuId: string;
  batchYield: number; // jumlah porsi per batch
  items: RecipeItem[];
  updatedAt: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface NotificationPrefs {
  enabled: boolean;
  lowStock: boolean;
  debt: boolean;
  backup: boolean;
  dailyClosing: boolean;
}

export interface SaleLineItem {
  menuId: string;
  name: string;
  qty: number;
  price: number;
  cost?: number;
}

export interface SaleTransaction {
  id: string;
  itemsSummary: string;
  items: SaleLineItem[];
  subtotal: number;
  discount: number;
  total: number;
  itemCount: number;
  method: PaymentMethod;
  cashReceived?: number;
  change?: number;
  customerName?: string;
  linkedDebtId?: string;
  note?: string;
  timeLabel: string;
  dateKey: string; // YYYY-MM-DD local date
  occurredAt?: string; // ISO 8601
  correctedAt?: string; // ISO 8601
  correctionNote?: string;
  voided?: boolean;
  voidReason?: string;
  voidedAt?: string;
}

export interface ExpenseRecord {
  id: string;
  purpose: ExpensePurpose;
  amount: number;
  category: string;
  method: Exclude<PaymentMethod, 'Utang'>;
  dateKey: string; // YYYY-MM-DD local date
  dateLabel: string;
  occurredAt?: string; // ISO 8601
  note: string;
  supplier?: string;
  receiptImage?: string;
}

export interface IngredientItem {
  id: string;
  name: string;
  category?: string;
  stock: number;
  minStock: number;
  unit: string;
  suggestedRestock: number;
  lastPurchasePrice?: number;
  isActive?: boolean;
}

export type InventoryMovementType = 'PURCHASE' | 'USAGE' | 'WASTE' | 'ADJUSTMENT';

export interface InventoryMovement {
  id: string;
  ingredientId: string;
  ingredientName: string;
  type: InventoryMovementType;
  quantityDelta: number;
  balanceAfter: number;
  unit: string;
  unitCost?: number;
  referenceId?: string;
  reason: string;
  occurredAt: string;
  dateKey: string;
}

export interface ShoppingItem {
  id: string;
  ingredientId?: string;
  name: string;
  remainingText: string;
  buyQty: number;
  unit: string;
  checked: boolean;
}

export interface CustomerDebt {
  id: string;
  customerName: string;
  phone?: string;
  originalAmount: number;
  remainingAmount: number;
  status: 'belum-dibayar' | 'dibayar-sebagian' | 'lunas';
  dueDateLabel?: string;
  note?: string;
  paidDateLabel?: string;
  voided?: boolean;
  history: {
    id: string;
    dateKey?: string;
    dateLabel: string;
    amount: number;
    method: Exclude<PaymentMethod, 'Utang'>;
  }[];
}

export interface CashMovement {
  id: string;
  type: 'SALE' | 'DEBT_PAYMENT' | 'EXPENSE' | 'CAPITAL_IN' | 'OWNER_DRAW' | 'VOID_REVERSAL';
  amountDelta: number; // positive = cash in drawer, negative = cash out
  referenceId: string;
  note: string;
  occurredAt: string;
  dateKey: string;
}

export interface DailyChartPoint {
  dateKey: string;
  dayShort: string;
  dayFull: string;
  sales: number;
  prevSales: number;
  txCount: number;
  isToday?: boolean;
}

export interface DailyClosingRecord {
  id: string;
  dateKey?: string;
  dateLabel: string;
  expectedCash: number;
  countedCash: number;
  difference: number;
  totalSales: number;
  totalExpenses: number;
  note?: string;
}

export interface PersistedState {
  schemaVersion: number;
  hasCompletedOnboarding: boolean;
  warungName: string;
  profile: BusinessProfile;
  initialCashBalance: number;
  dateDisplay: string;
  lastBackupLabel: string;
  hasBackedUp: boolean;
  lastBackupDateText: string;
  menus: MenuItem[];
  recipes: Recipe[];
  cart: CartItem[];
  transactions: SaleTransaction[];
  expenses: ExpenseRecord[];
  ingredients: IngredientItem[];
  inventoryMovements: InventoryMovement[];
  shoppingItems: ShoppingItem[];
  debts: CustomerDebt[];
  closings: DailyClosingRecord[];
  cashMovements: CashMovement[];
  customStartDate: string;
  customEndDate: string;
  customRangeLabel: string;
}

export interface BackupPayloadV1 {
  app: 'BukuQu';
  schemaVersion: 1;
  exportedAt: string;
  state: PersistedState;
}

export interface EncryptedBackupPayloadV1 {
  app: 'BukuQu';
  schemaVersion: 1;
  encrypted: true;
  algorithm: 'AES-GCM';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
  exportedAt: string;
}

export type ActiveModal =
  | { type: 'none' }
  | { type: 'pembayaran' }
  | { type: 'modal-menu' }
  | { type: 'kelola-menu'; editMenuId?: string }
  | { type: 'tutup-buku' }
  | { type: 'cadangan-pulihkan' }
  | { type: 'cadangan-hapus' }
  | { type: 'tambah-belanja' }
  | { type: 'stok-rusak' }
  | { type: 'detail-transaksi'; txId: string }
  | { type: 'pilih-tanggal'; target: 'beranda' | 'laporan' | 'pengeluaran' };
