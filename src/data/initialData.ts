import {
  CustomerDebt,
  DailyChartPoint,
  ExpenseRecord,
  IngredientItem,
  MenuItem,
  SaleTransaction,
  ShoppingItem,
} from '../types';

export const TODAY_DATE_KEY = '2026-12-07';
export const YESTERDAY_DATE_KEY = '2026-12-06';

export const INITIAL_MENUS: MenuItem[] = [
  {
    id: 'nasi-goreng',
    name: 'Nasi Goreng',
    initials: 'NG',
    category: 'makanan',
    price: 15000,
    favorite: true,
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDSKUSlx-9t8i1QgExgGSLmfbG89tbk-28IlnS2VhP9-MeFXpDW2Hh8wHx5_7nc-p7uALiZ9TIXIN9P_Og81cWoo0YsXW7s40Y2QvrNQuawyhKY8Synii9qcWOXK7P4C9kSaInK_XVxU_5oSsJwyNT81__6peLhOA_LfiNAQt3PVi3s3cHeL26WtTNIQwdBsWTP_f8OddWyxtLbzyOxuNOUuDdHm5YMvd66_-bZsz_Rt98Q595vRtJIpg',
  },
  {
    id: 'es-teh-manis',
    name: 'Es Teh Manis',
    initials: 'ET',
    category: 'minuman',
    price: 4000,
    favorite: true,
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCuBVMZ5YCTO0ugXF8308JeL4pKm-3cm4Jwvd0N7MvNXvKmc4rCMXyVzwAIo68XuQE87YtleuK-dUqij9-FDiZPwxmiwKt-QOlH_ISqwBIDSNzvtSXKZDZkL0s6JYZwMeb7ydyLE0akdrT9CgD9by1qMMgrSesXdKUum-unj2FJfkF-xHQZfHCVS3Zjw3BKBDYhnT4-IM4Yr3ZjsHh6E648cJ1GfXc0vLQZxiPoI2_aiMnJGQ',
  },
  {
    id: 'ayam-goreng',
    name: 'Ayam Goreng',
    initials: 'AG',
    category: 'lauk',
    price: 12000,
    favorite: true,
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBsFNhx13AYrevjpGXvvotMH-xk1Ui2HDFgcl87bmsanRVv5ssHJWx4gaLCxURSflx0S49PLpPJyNdjF6MTw9RqkFpPihJJgxtVe9b5uTRZ_dksuj4IzdqpXJx2bMBRN76URm3WCHc_3vgIWQAXTBuj2fXqXBK4Iu5H2WQgSyuBwMceJBdYhCLQS5_UUkt7g8kibaOXWomZV01Jq-agc__k-jG4xpbOCNWn-YCwpybDxRPQmYq94fD-mw',
  },
  {
    id: 'tempe-mendoan',
    name: 'Tempe Mendoan',
    initials: 'TM',
    category: 'camilan',
    price: 2000,
    favorite: false,
  },
  {
    id: 'es-jeruk',
    name: 'Es Jeruk',
    initials: 'EJ',
    category: 'minuman',
    price: 5000,
    favorite: false,
  },
  {
    id: 'ayam-bakar',
    name: 'Ayam Bakar',
    initials: 'AB',
    category: 'lauk',
    price: 15000,
    favorite: false,
    outOfStock: true,
  },
];

export const INITIAL_CART = [
  { menuId: 'nasi-goreng', qty: 2 },
  { menuId: 'es-teh-manis', qty: 1 },
];

export const INITIAL_TRANSACTIONS: SaleTransaction[] = [
  {
    id: 'tx-1',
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
    dateKey: TODAY_DATE_KEY,
  },
  {
    id: 'tx-2',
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
    dateKey: TODAY_DATE_KEY,
  },
  {
    id: 'tx-3',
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
    dateKey: TODAY_DATE_KEY,
  },
  {
    id: 'tx-4',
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
    dateKey: TODAY_DATE_KEY,
  },
];

// Baseline aggregates matching Beranda & Laporan Stitch HTML screens
export const BASELINE_PERIOD_STATS = {
  todayBaseSales: 450000,
  todayBaseTxCount: 32,
  todayBaseExpenses: 182000,
  todayBaseCashBalance: 1236000,
  yesterdaySales: 518000,
  yesterdayTxCount: 36,
  yesterdayExpenses: 195000,
  monthSales: 9840000,
  monthTxCount: 642,
  monthExpenses: 4215000,
};

export const INITIAL_WEEKLY_CHART: DailyChartPoint[] = [
  { dayShort: 'Sel', dayFull: 'Selasa, 1 Des', sales: 372000, prevSales: 380000, txCount: 25 },
  { dayShort: 'Rab', dayFull: 'Rabu, 2 Des', sales: 428000, prevSales: 410000, txCount: 29 },
  { dayShort: 'Kam', dayFull: 'Kamis, 3 Des', sales: 405500, prevSales: 360000, txCount: 28 },
  { dayShort: 'Jum', dayFull: 'Jumat, 4 Des', sales: 479000, prevSales: 438000, txCount: 33 },
  { dayShort: 'Sab', dayFull: 'Sabtu, 5 Des', sales: 612000, prevSales: 530000, txCount: 41 },
  { dayShort: 'Min', dayFull: 'Minggu, 6 Des', sales: 518000, prevSales: 472000, txCount: 36 },
  { dayShort: 'Hari ini', dayFull: 'Senin, 7 Des', sales: 450000, prevSales: 420000, txCount: 32, isToday: true },
];

export const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: 'exp-1',
    purpose: 'beli-bahan',
    amount: 144000,
    category: 'Bahan baku',
    method: 'Tunai',
    dateKey: TODAY_DATE_KEY,
    dateLabel: 'Hari ini, 06.30',
    note: 'Belanja pasar pagi (beras, ayam, bumbu)',
    supplier: 'Pasar Induk',
  },
  {
    id: 'exp-2',
    purpose: 'biaya-usaha',
    amount: 38000,
    category: 'Gas',
    method: 'Tunai',
    dateKey: TODAY_DATE_KEY,
    dateLabel: 'Hari ini, 08.15',
    note: '2 tabung gas elpiji 3 kg',
    supplier: 'Warung Pak RT',
  },
];

export const BASELINE_WEEKLY_EXPENSE_CATEGORIES: { category: string; amount: number }[] = [
  { category: 'Bahan baku', amount: 820000 },
  { category: 'Gas', amount: 210000 },
  { category: 'Listrik', amount: 145000 },
  { category: 'Sewa', amount: 120000 },
  { category: 'Lainnya', amount: 107000 },
];

export const INITIAL_INGREDIENTS: IngredientItem[] = [
  { id: 'telur', name: 'Telur', stock: 8, minStock: 20, unit: 'butir', suggestedRestock: 20 },
  { id: 'beras', name: 'Beras', stock: 12, minStock: 5, unit: 'kg', suggestedRestock: 10 },
  { id: 'minyak-goreng', name: 'Minyak goreng', stock: 3, minStock: 5, unit: 'liter', suggestedRestock: 5 },
  { id: 'cabai-rawit', name: 'Cabai rawit', stock: 450, minStock: 250, unit: 'gram', suggestedRestock: 500 },
  { id: 'kecap-manis', name: 'Kecap manis', stock: 5, minStock: 3, unit: 'botol', suggestedRestock: 3 },
  { id: 'gas-elpiji', name: 'Gas Elpiji 3 kg', stock: 1, minStock: 2, unit: 'tabung', suggestedRestock: 2 },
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
    dueDateLabel: 'Jatuh tempo 10 Des',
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
    history: [
      { id: 'dh-1', dateLabel: '5 Des, 16:00', amount: 50000, method: 'Tunai' },
    ],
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
    paidDateLabel: 'Lunas 6 Des',
    history: [{ id: 'dh-p1', dateLabel: '6 Des, 14:10', amount: 45000, method: 'Tunai' }],
  },
  {
    id: 'debt-paid-2',
    customerName: 'Ibu Sari',
    originalAmount: 62000,
    remainingAmount: 0,
    status: 'lunas',
    paidDateLabel: 'Lunas 5 Des',
    history: [{ id: 'dh-p2', dateLabel: '5 Des, 11:30', amount: 62000, method: 'QRIS' }],
  },
  {
    id: 'debt-paid-3',
    customerName: 'Mas Riko',
    originalAmount: 30000,
    remainingAmount: 0,
    status: 'lunas',
    paidDateLabel: 'Lunas 4 Des',
    history: [{ id: 'dh-p3', dateLabel: '4 Des, 18:20', amount: 30000, method: 'Tunai' }],
  },
  {
    id: 'debt-paid-4',
    customerName: 'Mbak Yuni',
    originalAmount: 54000,
    remainingAmount: 0,
    status: 'lunas',
    paidDateLabel: 'Lunas 3 Des',
    history: [{ id: 'dh-p4', dateLabel: '3 Des, 13:05', amount: 54000, method: 'Transfer' }],
  },
  {
    id: 'debt-paid-5',
    customerName: 'Pak Hendra',
    originalAmount: 75000,
    remainingAmount: 0,
    status: 'lunas',
    paidDateLabel: 'Lunas 2 Des',
    history: [{ id: 'dh-p5', dateLabel: '2 Des, 19:00', amount: 75000, method: 'Tunai' }],
  },
  {
    id: 'debt-paid-6',
    customerName: 'Bu Wati',
    originalAmount: 38000,
    remainingAmount: 0,
    status: 'lunas',
    paidDateLabel: 'Lunas 1 Des',
    history: [{ id: 'dh-p6', dateLabel: '1 Des, 15:40', amount: 38000, method: 'Tunai' }],
  },
];
