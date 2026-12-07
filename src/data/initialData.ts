import {
  BusinessProfile,
  CartItem,
  CustomerDebt,
  ExpenseRecord,
  IngredientItem,
  InventoryMovement,
  MenuItem,
  PersistedState,
  SaleTransaction,
  ShoppingItem,
} from '../types';
import { formatIndonesianDate, offsetDateKey, toLocalDateKey } from '../utils/format';

export const DEFAULT_PROFILE: BusinessProfile = {
  warungName: 'Warung Bu Tini',
  businessType: 'Warung makan',
  ownerName: 'Ibu Tini',
  phone: '0812-3456-7890',
  address: 'Jl. Melati No. 14, Yogyakarta',
  receiptFooter: 'Terima kasih sudah mampir!',
};

export const INITIAL_MENUS: MenuItem[] = [
  {
    id: 'nasi-goreng',
    name: 'Nasi Goreng',
    initials: 'NG',
    category: 'makanan',
    price: 15000,
    favorite: true,
    isArchived: false,
  },
  {
    id: 'es-teh-manis',
    name: 'Es Teh Manis',
    initials: 'ET',
    category: 'minuman',
    price: 4000,
    favorite: true,
    isArchived: false,
  },
  {
    id: 'ayam-goreng',
    name: 'Ayam Goreng',
    initials: 'AG',
    category: 'lauk',
    price: 12000,
    favorite: true,
    isArchived: false,
  },
  {
    id: 'tempe-mendoan',
    name: 'Tempe Mendoan',
    initials: 'TM',
    category: 'camilan',
    price: 2000,
    favorite: false,
    isArchived: false,
  },
  {
    id: 'es-jeruk',
    name: 'Es Jeruk',
    initials: 'EJ',
    category: 'minuman',
    price: 5000,
    favorite: false,
    isArchived: false,
  },
  {
    id: 'nasi-putih',
    name: 'Nasi Putih',
    initials: 'NP',
    category: 'tambahan',
    price: 5000,
    favorite: false,
    isArchived: false,
  },
  {
    id: 'ayam-bakar',
    name: 'Ayam Bakar',
    initials: 'AB',
    category: 'lauk',
    price: 15000,
    favorite: false,
    outOfStock: true,
    isArchived: false,
  },
];

export const INITIAL_CART: CartItem[] = [
  { menuId: 'nasi-goreng', qty: 2 },
  { menuId: 'es-teh-manis', qty: 1 },
];

export function buildDemoTransactions(baseDate: Date = new Date()): SaleTransaction[] {
  const today = toLocalDateKey(baseDate);
  const d1 = offsetDateKey(-1, baseDate);
  const d2 = offsetDateKey(-2, baseDate);
  const d3 = offsetDateKey(-3, baseDate);
  const d4 = offsetDateKey(-4, baseDate);
  const d5 = offsetDateKey(-5, baseDate);
  const d6 = offsetDateKey(-6, baseDate);

  return [
    {
      id: 'tx-demo-1',
      itemsSummary: 'Nasi Goreng, Es Teh Manis',
      items: [
        { menuId: 'nasi-goreng', name: 'Nasi Goreng', qty: 1, price: 15000 },
        { menuId: 'es-teh-manis', name: 'Es Teh Manis', qty: 1, price: 4000 },
      ],
      subtotal: 19000,
      discount: 0,
      total: 19000,
      itemCount: 2,
      method: 'Tunai',
      cashReceived: 20000,
      change: 1000,
      timeLabel: '13:42',
      dateKey: today,
    },
    {
      id: 'tx-demo-2',
      itemsSummary: 'Ayam Goreng, Nasi Putih, Es Teh Manis',
      items: [
        { menuId: 'ayam-goreng', name: 'Ayam Goreng', qty: 1, price: 12000 },
        { menuId: 'nasi-putih', name: 'Nasi Putih', qty: 1, price: 5000 },
        { menuId: 'es-teh-manis', name: 'Es Teh Manis', qty: 1, price: 4000 },
      ],
      subtotal: 21000,
      discount: 0,
      total: 21000,
      itemCount: 3,
      method: 'QRIS',
      timeLabel: '13:18',
      dateKey: today,
    },
    {
      id: 'tx-demo-3',
      itemsSummary: 'Tempe Mendoan (4), Es Teh Manis',
      items: [
        { menuId: 'tempe-mendoan', name: 'Tempe Mendoan', qty: 4, price: 2000 },
        { menuId: 'es-teh-manis', name: 'Es Teh Manis', qty: 1, price: 4000 },
      ],
      subtotal: 12000,
      discount: 0,
      total: 12000,
      itemCount: 5,
      method: 'Tunai',
      cashReceived: 15000,
      change: 3000,
      timeLabel: '12:55',
      dateKey: today,
    },
    {
      id: 'tx-demo-4',
      itemsSummary: 'Nasi Goreng (2), Ayam Goreng',
      items: [
        { menuId: 'nasi-goreng', name: 'Nasi Goreng', qty: 2, price: 15000 },
        { menuId: 'ayam-goreng', name: 'Ayam Goreng', qty: 1, price: 12000 },
      ],
      subtotal: 42000,
      discount: 0,
      total: 42000,
      itemCount: 3,
      method: 'Tunai',
      cashReceived: 50000,
      change: 8000,
      timeLabel: '12:10',
      dateKey: today,
    },
    {
      id: 'tx-demo-5',
      itemsSummary: 'Nasi Goreng (4), Ayam Goreng (2), Es Teh Manis (4)',
      items: [
        { menuId: 'nasi-goreng', name: 'Nasi Goreng', qty: 4, price: 15000 },
        { menuId: 'ayam-goreng', name: 'Ayam Goreng', qty: 2, price: 12000 },
        { menuId: 'es-teh-manis', name: 'Es Teh Manis', qty: 4, price: 4000 },
      ],
      subtotal: 100000,
      discount: 0,
      total: 100000,
      itemCount: 10,
      method: 'Tunai',
      cashReceived: 100000,
      change: 0,
      timeLabel: '18:20',
      dateKey: d1,
    },
    {
      id: 'tx-demo-6',
      itemsSummary: 'Nasi Goreng (6), Es Jeruk (4)',
      items: [
        { menuId: 'nasi-goreng', name: 'Nasi Goreng', qty: 6, price: 15000 },
        { menuId: 'es-jeruk', name: 'Es Jeruk', qty: 4, price: 5000 },
      ],
      subtotal: 110000,
      discount: 0,
      total: 110000,
      itemCount: 10,
      method: 'QRIS',
      timeLabel: '13:05',
      dateKey: d2,
    },
    {
      id: 'tx-demo-7',
      itemsSummary: 'Ayam Goreng (4), Nasi Putih (4), Es Teh Manis (4)',
      items: [
        { menuId: 'ayam-goreng', name: 'Ayam Goreng', qty: 4, price: 12000 },
        { menuId: 'nasi-putih', name: 'Nasi Putih', qty: 4, price: 5000 },
        { menuId: 'es-teh-manis', name: 'Es Teh Manis', qty: 4, price: 4000 },
      ],
      subtotal: 84000,
      discount: 0,
      total: 84000,
      itemCount: 12,
      method: 'Tunai',
      cashReceived: 100000,
      change: 16000,
      timeLabel: '12:40',
      dateKey: d3,
    },
    {
      id: 'tx-demo-8',
      itemsSummary: 'Nasi Goreng (5), Tempe Mendoan (6)',
      items: [
        { menuId: 'nasi-goreng', name: 'Nasi Goreng', qty: 5, price: 15000 },
        { menuId: 'tempe-mendoan', name: 'Tempe Mendoan', qty: 6, price: 2000 },
      ],
      subtotal: 87000,
      discount: 0,
      total: 87000,
      itemCount: 11,
      method: 'Transfer',
      timeLabel: '19:15',
      dateKey: d4,
    },
    {
      id: 'tx-demo-9',
      itemsSummary: 'Nasi Goreng (4), Es Teh Manis (5)',
      items: [
        { menuId: 'nasi-goreng', name: 'Nasi Goreng', qty: 4, price: 15000 },
        { menuId: 'es-teh-manis', name: 'Es Teh Manis', qty: 5, price: 4000 },
      ],
      subtotal: 80000,
      discount: 0,
      total: 80000,
      itemCount: 9,
      method: 'Tunai',
      cashReceived: 100000,
      change: 20000,
      timeLabel: '14:10',
      dateKey: d5,
    },
    {
      id: 'tx-demo-10',
      itemsSummary: 'Ayam Goreng (3), Nasi Putih (3), Es Jeruk (3)',
      items: [
        { menuId: 'ayam-goreng', name: 'Ayam Goreng', qty: 3, price: 12000 },
        { menuId: 'nasi-putih', name: 'Nasi Putih', qty: 3, price: 5000 },
        { menuId: 'es-jeruk', name: 'Es Jeruk', qty: 3, price: 5000 },
      ],
      subtotal: 66000,
      discount: 0,
      total: 66000,
      itemCount: 9,
      method: 'Tunai',
      cashReceived: 70000,
      change: 4000,
      timeLabel: '11:50',
      dateKey: d6,
    },
  ];
}

export function buildDemoExpenses(baseDate: Date = new Date()): ExpenseRecord[] {
  const today = toLocalDateKey(baseDate);
  const d1 = offsetDateKey(-1, baseDate);
  const d3 = offsetDateKey(-3, baseDate);

  return [
    {
      id: 'exp-demo-1',
      purpose: 'beli-bahan',
      amount: 144000,
      category: 'Bahan baku',
      method: 'Tunai',
      dateKey: today,
      dateLabel: 'Hari ini, 06.30',
      note: 'Belanja pasar pagi (beras, ayam, bumbu)',
      supplier: 'Pasar Induk',
    },
    {
      id: 'exp-demo-2',
      purpose: 'biaya-usaha',
      amount: 38000,
      category: 'Gas',
      method: 'Tunai',
      dateKey: today,
      dateLabel: 'Hari ini, 08.15',
      note: '2 tabung gas elpiji 3 kg',
      supplier: 'Warung Pak RT',
    },
    {
      id: 'exp-demo-3',
      purpose: 'biaya-usaha',
      amount: 45000,
      category: 'Listrik',
      method: 'Tunai',
      dateKey: d1,
      dateLabel: 'Kemarin, 16.00',
      note: 'Token listrik warung',
    },
    {
      id: 'exp-demo-4',
      purpose: 'beli-bahan',
      amount: 95000,
      category: 'Bahan baku',
      method: 'Tunai',
      dateKey: d3,
      dateLabel: '3 hari lalu, 07.00',
      note: 'Minyak goreng & telur',
      supplier: 'Agen Pak Budi',
    },
  ];
}

export const INITIAL_INGREDIENTS: IngredientItem[] = [
  { id: 'telur', name: 'Telur', stock: 8, minStock: 20, unit: 'butir', suggestedRestock: 20, lastPurchasePrice: 2200, isActive: true },
  { id: 'beras', name: 'Beras', stock: 12, minStock: 5, unit: 'kg', suggestedRestock: 10, lastPurchasePrice: 14500, isActive: true },
  { id: 'minyak-goreng', name: 'Minyak goreng', stock: 3, minStock: 5, unit: 'liter', suggestedRestock: 5, lastPurchasePrice: 18000, isActive: true },
  { id: 'cabai-rawit', name: 'Cabai rawit', stock: 450, minStock: 250, unit: 'gram', suggestedRestock: 500, lastPurchasePrice: 80, isActive: true },
  { id: 'kecap-manis', name: 'Kecap manis', stock: 5, minStock: 3, unit: 'botol', suggestedRestock: 3, lastPurchasePrice: 15000, isActive: true },
  { id: 'gas-elpiji', name: 'Gas Elpiji 3 kg', stock: 1, minStock: 2, unit: 'tabung', suggestedRestock: 2, lastPurchasePrice: 19000, isActive: true },
];

export const INITIAL_SHOPPING_ITEMS: ShoppingItem[] = [
  {
    id: 'shop-1',
    ingredientId: 'telur',
    name: 'Telur',
    remainingText: 'Sisa 8 butir · Beli 20 butir',
    buyQty: 20,
    unit: 'butir',
    checked: false,
  },
  {
    id: 'shop-2',
    ingredientId: 'minyak-goreng',
    name: 'Minyak goreng',
    remainingText: 'Sisa 3 liter · Beli 5 liter',
    buyQty: 5,
    unit: 'liter',
    checked: false,
  },
  {
    id: 'shop-3',
    ingredientId: 'gas-elpiji',
    name: 'Gas Elpiji 3 kg',
    remainingText: 'Sisa 1 tabung · Beli 2 tabung',
    buyQty: 2,
    unit: 'tabung',
    checked: false,
  },
  {
    id: 'shop-4',
    ingredientId: 'cabai-rawit',
    name: 'Cabai rawit',
    remainingText: 'Sudah dibeli',
    buyQty: 500,
    unit: 'gram',
    checked: true,
  },
];

export const INITIAL_DEBTS: CustomerDebt[] = [
  {
    id: 'debt-1',
    customerName: 'Pak Slamet',
    originalAmount: 85000,
    remainingAmount: 85000,
    status: 'belum-dibayar',
    dueDateLabel: 'Jatuh tempo 3 hari lagi',
    note: 'Pesanan makan siang bengkel',
    history: [],
  },
  {
    id: 'debt-2',
    customerName: 'Bu Ani',
    originalAmount: 100000,
    remainingAmount: 50000,
    status: 'dibayar-sebagian',
    note: 'Nasi kotak arisan RT',
    history: [{ id: 'dh-1', dateLabel: '2 hari lalu, 16:00', amount: 50000, method: 'Tunai' }],
  },
  {
    id: 'debt-3',
    customerName: 'Mas Dwi',
    originalAmount: 80000,
    remainingAmount: 80000,
    status: 'belum-dibayar',
    note: 'Makan siang karyawan toko sebelah',
    history: [],
  },
  {
    id: 'debt-paid-1',
    customerName: 'Pak Eko',
    originalAmount: 45000,
    remainingAmount: 0,
    status: 'lunas',
    paidDateLabel: 'Lunas kemarin',
    history: [{ id: 'dh-p1', dateLabel: 'Kemarin, 14:10', amount: 45000, method: 'Tunai' }],
  },
];

export function buildDemoInventoryMovements(baseDate: Date = new Date()): InventoryMovement[] {
  const today = toLocalDateKey(baseDate);
  const iso = baseDate.toISOString();
  return [
    {
      id: 'mov-demo-1',
      ingredientId: 'beras',
      ingredientName: 'Beras',
      type: 'PURCHASE',
      quantityDelta: 10,
      balanceAfter: 12,
      unit: 'kg',
      unitCost: 14500,
      referenceId: 'exp-demo-1',
      reason: 'Belanja pasar pagi (Pasar Induk)',
      occurredAt: iso,
      dateKey: today,
    },
  ];
}

export function createDemoPersistedState(now: Date = new Date()): PersistedState {
  const today = toLocalDateKey(now);
  const weekAgo = offsetDateKey(-6, now);
  return {
    schemaVersion: 1,
    hasCompletedOnboarding: true,
    warungName: 'Warung Bu Tini',
    profile: DEFAULT_PROFILE,
    initialCashBalance: 1100000,
    dateDisplay: formatIndonesianDate(now),
    lastBackupLabel: 'Cadangan terakhir: Belum ada',
    hasBackedUp: false,
    lastBackupDateText: '-',
    menus: INITIAL_MENUS,
    recipes: [],
    cart: INITIAL_CART,
    transactions: buildDemoTransactions(now),
    expenses: buildDemoExpenses(now),
    ingredients: INITIAL_INGREDIENTS,
    inventoryMovements: buildDemoInventoryMovements(now),
    shoppingItems: INITIAL_SHOPPING_ITEMS,
    debts: INITIAL_DEBTS,
    closings: [],
    cashMovements: [],
    customStartDate: weekAgo,
    customEndDate: today,
    customRangeLabel: `${weekAgo} s/d ${today}`,
  };
}

export function createFreshPersistedState(params: {
  warungName: string;
  businessType: string;
  ownerName: string;
  phone?: string;
  address?: string;
  initialCashBalance: number;
  now?: Date;
}): PersistedState {
  const now = params.now || new Date();
  const today = toLocalDateKey(now);
  const weekAgo = offsetDateKey(-6, now);
  const cleanName = params.warungName.trim() || 'Warung Saya';

  return {
    schemaVersion: 1,
    hasCompletedOnboarding: true,
    warungName: cleanName,
    profile: {
      warungName: cleanName,
      businessType: params.businessType || 'Warung makan',
      ownerName: params.ownerName.trim() || 'Pemilik',
      phone: (params.phone || '').trim(),
      address: (params.address || '').trim(),
      receiptFooter: 'Terima kasih sudah mampir!',
    },
    initialCashBalance: Math.max(0, Math.round(params.initialCashBalance || 0)),
    dateDisplay: formatIndonesianDate(now),
    lastBackupLabel: 'Belum pernah dicadangkan',
    hasBackedUp: false,
    lastBackupDateText: '-',
    menus: [],
    recipes: [],
    cart: [],
    transactions: [],
    expenses: [],
    ingredients: [],
    inventoryMovements: [],
    shoppingItems: [],
    debts: [],
    closings: [],
    cashMovements: [],
    customStartDate: weekAgo,
    customEndDate: today,
    customRangeLabel: `${weekAgo} s/d ${today}`,
  };
}
