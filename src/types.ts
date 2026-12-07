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

export type MenuCategory = 'semua' | 'makanan' | 'minuman' | 'lauk' | 'camilan';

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
  favorite: boolean;
  imageUrl?: string;
  outOfStock?: boolean;
}

export interface CartItem {
  menuId: string;
  qty: number;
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
  note?: string;
  timeLabel: string;
  dateKey: string; // YYYY-MM-DD
  voided?: boolean;
}

export interface ExpenseRecord {
  id: string;
  purpose: ExpensePurpose;
  amount: number;
  category: string;
  method: Exclude<PaymentMethod, 'Utang'>;
  dateKey: string;
  dateLabel: string;
  note: string;
  supplier?: string;
  receiptImage?: string;
}

export interface IngredientItem {
  id: string;
  name: string;
  stock: number;
  minStock: number;
  unit: string;
  suggestedRestock: number;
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
  originalAmount: number;
  remainingAmount: number;
  status: 'belum-dibayar' | 'dibayar-sebagian' | 'lunas';
  dueDateLabel?: string;
  note?: string;
  paidDateLabel?: string;
  history: {
    id: string;
    dateLabel: string;
    amount: number;
    method: Exclude<PaymentMethod, 'Utang'>;
  }[];
}

export interface DailyChartPoint {
  dayShort: string;
  dayFull: string;
  sales: number;
  prevSales: number;
  txCount: number;
  isToday?: boolean;
}

export interface DailyClosingRecord {
  id: string;
  dateLabel: string;
  expectedCash: number;
  countedCash: number;
  difference: number;
  totalSales: number;
  totalExpenses: number;
  note?: string;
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
  | { type: 'detail-transaksi'; txId: string }
  | { type: 'pilih-tanggal'; target: 'beranda' | 'laporan' | 'pengeluaran' };
