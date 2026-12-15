import {
  BackupPayloadV1,
  CashMovement,
  CustomerDebt,
  DailyChartPoint,
  ExpenseRecord,
  IngredientItem,
  InventoryMovement,
  MenuItem,
  PaymentMethod,
  PeriodKey,
  PersistedState,
  Recipe,
  RecipeItem,
  SaleLineItem,
  SaleTransaction,
} from '../types';
import { formatRupiah, formatShortDayLabel, offsetDateKey, toLocalDateKey } from '../utils/format';

export interface DateRange {
  startKey: string;
  endKey: string;
}

export interface PeriodMetrics {
  sales: number;
  txCount: number;
  avgTicket: number;
  expenses: number; // Operational expenses ONLY (purpose === 'biaya-usaha')
  inventoryPurchases: number; // purpose === 'beli-bahan' (tracked separately, never double-counted in P&L)
  cogs: number | null;
  grossProfit: number | null;
  profit: number | null; // Net profit = grossProfit - operationalExpenses when HPP coverage is full
  cogsCoverage: 'none' | 'partial' | 'full';
  missingCogsMenusCount: number;
  expenseSubtitle: string;
  paymentBreakdown: Record<PaymentMethod, number>;
  topMenus: { name: string; qty: number; revenue: number }[];
}

export function getDateRangeForPeriod(
  period: PeriodKey,
  customStart?: string,
  customEnd?: string,
  now: Date = new Date()
): DateRange {
  const today = toLocalDateKey(now);
  if (period === 'hari-ini') {
    return { startKey: today, endKey: today };
  }
  if (period === 'kemarin') {
    const yesterday = offsetDateKey(-1, now);
    return { startKey: yesterday, endKey: yesterday };
  }
  if (period === '7-hari') {
    return { startKey: offsetDateKey(-6, now), endKey: today };
  }
  if (period === 'bulan-ini') {
    const monthStart = toLocalDateKey(new Date(now.getFullYear(), now.getMonth(), 1));
    return { startKey: monthStart, endKey: today };
  }
  const s = customStart || today;
  const e = customEnd || today;
  return s <= e ? { startKey: s, endKey: e } : { startKey: e, endKey: s };
}

export function isInDateRange(dateKey: string, range: DateRange): boolean {
  return dateKey >= range.startKey && dateKey <= range.endKey;
}

export function calculatePeriodMetrics(params: {
  transactions: SaleTransaction[];
  expenses: ExpenseRecord[];
  menus: MenuItem[];
  period: PeriodKey;
  customStart?: string;
  customEnd?: string;
  customRangeLabel?: string;
  now?: Date;
}): PeriodMetrics {
  const { transactions, expenses, menus, period, customStart, customEnd, customRangeLabel, now } =
    params;
  const range = getDateRangeForPeriod(period, customStart, customEnd, now);

  const validTx = transactions.filter((t) => !t.voided && isInDateRange(t.dateKey, range));
  const rangeExpenses = expenses.filter((e) => isInDateRange(e.dateKey, range));

  const sales = validTx.reduce((sum, t) => sum + Math.round(t.total), 0);
  const txCount = validTx.length;
  const avgTicket = txCount > 0 ? Math.round(sales / txCount) : 0;

  const operationalExpenses = rangeExpenses
    .filter((e) => e.purpose === 'biaya-usaha')
    .reduce((sum, e) => sum + Math.round(e.amount), 0);

  const inventoryPurchases = rangeExpenses
    .filter((e) => e.purpose === 'beli-bahan')
    .reduce((sum, e) => sum + Math.round(e.amount), 0);

  const paymentBreakdown: Record<PaymentMethod, number> = {
    Tunai: 0,
    QRIS: 0,
    Transfer: 0,
    Utang: 0,
  };
  const menuTotals = new Map<string, { name: string; qty: number; revenue: number }>();

  let totalSoldLineItems = 0;
  let coveredLineItems = 0;
  let knownCogs = 0;

  for (const tx of validTx) {
    paymentBreakdown[tx.method] += Math.round(tx.total);
    for (const item of tx.items) {
      totalSoldLineItems += 1;
      const menuRef = menus.find((m) => m.id === item.menuId);
      const unitCost =
        typeof item.cost === 'number' && item.cost > 0
          ? item.cost
          : typeof menuRef?.cost === 'number' && menuRef.cost > 0
            ? menuRef.cost
            : null;
      if (unitCost !== null) {
        coveredLineItems += 1;
        knownCogs += Math.round(unitCost * item.qty);
      }

      const prevMenu = menuTotals.get(item.name) || { name: item.name, qty: 0, revenue: 0 };
      menuTotals.set(item.name, {
        name: item.name,
        qty: prevMenu.qty + item.qty,
        revenue: prevMenu.revenue + Math.round(item.price * item.qty),
      });
    }
  }

  const activeMenus = menus.filter((m) => !m.isArchived);
  const missingCogsMenusCount = activeMenus.filter(
    (m) => !(typeof m.cost === 'number' && m.cost > 0)
  ).length;

  let cogsCoverage: 'none' | 'partial' | 'full' = 'none';
  if (totalSoldLineItems > 0) {
    if (coveredLineItems === totalSoldLineItems) cogsCoverage = 'full';
    else if (coveredLineItems > 0) cogsCoverage = 'partial';
  } else if (activeMenus.length > 0 && missingCogsMenusCount === 0) {
    cogsCoverage = 'full';
  }

  // Never present partial/guessed HPP as exact profit (PRD §6.2, §6.10, §13.3)
  const cogs = cogsCoverage === 'full' ? knownCogs : null;
  const grossProfit = cogs !== null ? sales - cogs : null;
  const profit = grossProfit !== null ? grossProfit - operationalExpenses : null;

  const topMenus = Array.from(menuTotals.values())
    .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
    .slice(0, 5);

  const opCount = rangeExpenses.filter((e) => e.purpose === 'biaya-usaha').length;
  let expenseSubtitle =
    opCount > 0 ? `${opCount} catatan biaya usaha` : 'Belum ada biaya operasional';
  if (inventoryPurchases > 0) {
    expenseSubtitle = `${expenseSubtitle} · Beli bahan ${formatRupiah(inventoryPurchases)} (masuk stok)`;
  } else if (period === 'kustom' && customRangeLabel) {
    expenseSubtitle = `${customRangeLabel} · ${expenseSubtitle}`;
  }

  return {
    sales,
    txCount,
    avgTicket,
    expenses: operationalExpenses,
    inventoryPurchases,
    cogs,
    grossProfit,
    profit,
    cogsCoverage,
    missingCogsMenusCount,
    expenseSubtitle,
    paymentBreakdown,
    topMenus,
  };
}

export function calculateCashBalance(params: {
  initialCashBalance: number;
  transactions: SaleTransaction[];
  expenses: ExpenseRecord[];
  debts: CustomerDebt[];
}): number {
  const { initialCashBalance, transactions, expenses, debts } = params;
  let balance = Math.round(initialCashBalance);

  for (const tx of transactions) {
    if (!tx.voided && tx.method === 'Tunai') {
      balance += Math.round(tx.total);
    }
  }

  for (const debt of debts) {
    if (debt.voided) continue;
    for (const p of debt.history) {
      if (p.method === 'Tunai') {
        balance += Math.round(p.amount);
      }
    }
  }

  for (const exp of expenses) {
    if (exp.method !== 'Tunai') continue;
    if (exp.purpose === 'tambah-modal') {
      balance += Math.round(exp.amount);
    } else {
      // beli-bahan, biaya-usaha, ambil-pribadi
      balance -= Math.round(exp.amount);
    }
  }

  return balance;
}

export function calculateExpenseBreakdown(params: {
  expenses: ExpenseRecord[];
  period: PeriodKey;
  customStart?: string;
  customEnd?: string;
  now?: Date;
}): { category: string; amount: number; percent: number }[] {
  const range = getDateRangeForPeriod(params.period, params.customStart, params.customEnd, params.now);
  const map = new Map<string, number>();

  for (const exp of params.expenses) {
    if (!isInDateRange(exp.dateKey, range)) continue;
    if (exp.purpose !== 'biaya-usaha' && exp.purpose !== 'beli-bahan') continue;
    const cat = exp.category || 'Lainnya';
    map.set(cat, (map.get(cat) || 0) + Math.round(exp.amount));
  }

  const entries = Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  const total = entries.reduce((s, e) => s + e.amount, 0) || 1;
  return entries.map((e) => ({
    ...e,
    percent: Math.round((e.amount / total) * 100),
  }));
}

export function buildWeeklyChartPoints(
  transactions: SaleTransaction[],
  now: Date = new Date()
): DailyChartPoint[] {
  const validTx = transactions.filter((t) => !t.voided);
  const points: DailyChartPoint[] = [];

  for (let offset = -6; offset <= 0; offset++) {
    const dateKey = offsetDateKey(offset, now);
    const prevDateKey = offsetDateKey(offset - 7, now);
    const dayTx = validTx.filter((t) => t.dateKey === dateKey);
    const prevTx = validTx.filter((t) => t.dateKey === prevDateKey);
    const { dayShort, dayFull } = formatShortDayLabel(dateKey);

    points.push({
      dateKey,
      dayShort: offset === 0 ? 'Hari ini' : dayShort,
      dayFull,
      sales: dayTx.reduce((s, t) => s + Math.round(t.total), 0),
      prevSales: prevTx.reduce((s, t) => s + Math.round(t.total), 0),
      txCount: dayTx.length,
      isToday: offset === 0,
    });
  }

  return points;
}

export function buildWeeklyCashFlowSeries(
  transactions: SaleTransaction[],
  expenses: ExpenseRecord[],
  now: Date = new Date()
): { label: string; inflow: number; outflow: number; current: boolean }[] {
  const validTx = transactions.filter((t) => !t.voided);
  const weeks: { label: string; inflow: number; outflow: number; current: boolean }[] = [];

  for (let w = 3; w >= 0; w--) {
    const endKey = offsetDateKey(-(w * 7), now);
    const startKey = offsetDateKey(-(w * 7 + 6), now);
    const range: DateRange = { startKey, endKey };

    const inflow = validTx
      .filter((t) => isInDateRange(t.dateKey, range))
      .reduce((s, t) => s + Math.round(t.total), 0);

    const outflow = expenses
      .filter(
        (e) =>
          isInDateRange(e.dateKey, range) &&
          (e.purpose === 'biaya-usaha' || e.purpose === 'beli-bahan' || e.purpose === 'ambil-pribadi')
      )
      .reduce((s, e) => s + Math.round(e.amount), 0);

    weeks.push({
      label: w === 0 ? 'Minggu ini' : `Mgg -${w}`,
      inflow,
      outflow,
      current: w === 0,
    });
  }

  return weeks;
}

export function buildRuleBasedInsights(params: {
  metrics: PeriodMetrics;
  lowStockIngredients: IngredientItem[];
  unpaidDebts: CustomerDebt[];
  hasBackedUp: boolean;
}): string[] {
  const { metrics, lowStockIngredients, unpaidDebts, hasBackedUp } = params;
  const insights: string[] = [];

  if (metrics.txCount > 0) {
    insights.push(
      `Penjualan periode ini mencapai ${formatRupiah(metrics.sales)} dari ${metrics.txCount} transaksi (rata-rata ${formatRupiah(metrics.avgTicket)}).`
    );
  } else {
    insights.push('Belum ada transaksi penjualan pada periode ini.');
  }

  if (metrics.topMenus.length > 0) {
    const top = metrics.topMenus[0];
    insights.push(`${top.name} menjadi menu terlaris (${top.qty} porsi terjual).`);
  }

  if (metrics.cogsCoverage !== 'full') {
    insights.push(
      metrics.missingCogsMenusCount > 0
        ? `Laba belum dapat dihitung akurat karena ${metrics.missingCogsMenusCount} menu belum memiliki perkiraan HPP.`
        : 'Laba belum dapat dihitung akurat karena sebagian item terjual belum memiliki data HPP.'
    );
  }

  if (lowStockIngredients.length > 0) {
    insights.push(
      `Stok ${lowStockIngredients[0].name} menipis (${lowStockIngredients[0].stock} ${lowStockIngredients[0].unit}).`
    );
  }

  if (unpaidDebts.length > 0) {
    const totalDebt = unpaidDebts.reduce((s, d) => s + d.remainingAmount, 0);
    insights.push(`${unpaidDebts.length} pelanggan memiliki piutang belum lunas senilai ${formatRupiah(totalDebt)}.`);
  }

  if (!hasBackedUp) {
    insights.push('Belum ada file cadangan JSON. Buat cadangan agar catatan warung aman.');
  }

  return insights;
}

export function calculateRecipeCostPerPortion(params: {
  items: RecipeItem[];
  ingredients: IngredientItem[];
  batchYield: number;
}): {
  totalBatchCost: number;
  costPerPortion: number | null;
  missingPriceIngredients: string[];
} {
  const { items, ingredients, batchYield } = params;
  if (items.length === 0 || batchYield <= 0) {
    return { totalBatchCost: 0, costPerPortion: null, missingPriceIngredients: [] };
  }

  let totalBatchCost = 0;
  const missingPriceIngredients: string[] = [];

  for (const item of items) {
    if (item.qty <= 0) continue;
    const ing = ingredients.find((i) => i.id === item.ingredientId);
    if (!ing) continue;
    if (typeof ing.lastPurchasePrice === 'number' && ing.lastPurchasePrice > 0) {
      totalBatchCost += ing.lastPurchasePrice * item.qty;
    } else {
      missingPriceIngredients.push(ing.name);
    }
  }

  if (missingPriceIngredients.length > 0 || totalBatchCost <= 0) {
    return { totalBatchCost: Math.round(totalBatchCost), costPerPortion: null, missingPriceIngredients };
  }

  return {
    totalBatchCost: Math.round(totalBatchCost),
    costPerPortion: Math.round(totalBatchCost / batchYield),
    missingPriceIngredients,
  };
}

export interface BackupPreviewMeta {
  warungName: string;
  menuCount: number;
  txCount: number;
  expenseCount: number;
  ingredientCount: number;
  debtCount: number;
  exportedAt?: string;
  schemaVersion: number;
}

export function applyRecipeStockForSale(params: {
  items: SaleLineItem[];
  recipes: Recipe[];
  ingredients: IngredientItem[];
  txId: string;
  dateKey: string;
  occurredAt: string;
  idFactory: (prefix: string) => string;
}): {
  ingredients: IngredientItem[];
  movements: InventoryMovement[];
} {
  const { items, recipes, ingredients, txId, dateKey, occurredAt, idFactory } = params;
  const usageByIngredient = new Map<string, { qty: number; labels: Set<string> }>();

  for (const item of items) {
    if (item.qty <= 0) continue;
    const recipe = recipes.find((r) => r.menuId === item.menuId);
    if (!recipe || recipe.items.length === 0 || recipe.batchYield <= 0) continue;

    for (const ri of recipe.items) {
      if (ri.qty <= 0) continue;
      const used = (item.qty / recipe.batchYield) * ri.qty;
      const existing = usageByIngredient.get(ri.ingredientId) || { qty: 0, labels: new Set<string>() };
      existing.qty += used;
      existing.labels.add(`${item.name} ×${item.qty}`);
      usageByIngredient.set(ri.ingredientId, existing);
    }
  }

  if (usageByIngredient.size === 0) {
    return { ingredients, movements: [] };
  }

  const movements: InventoryMovement[] = [];
  const nextIngredients = ingredients.map((ing) => {
    const usage = usageByIngredient.get(ing.id);
    if (!usage) return ing;

    const planned = Math.round(usage.qty * 100) / 100;
    if (planned <= 0 || ing.stock <= 0) return ing;

    const nextStock = Math.max(0, Math.round((ing.stock - planned) * 100) / 100);
    const actualDeducted = Math.round((ing.stock - nextStock) * 100) / 100;
    if (actualDeducted <= 0) return ing;

    movements.push({
      id: idFactory('mov'),
      ingredientId: ing.id,
      ingredientName: ing.name,
      type: 'USAGE',
      quantityDelta: -actualDeducted,
      balanceAfter: nextStock,
      unit: ing.unit,
      referenceId: txId,
      reason: `Penjualan: ${Array.from(usage.labels).join(', ')}`,
      occurredAt,
      dateKey,
    });

    return { ...ing, stock: nextStock };
  });

  return { ingredients: nextIngredients, movements };
}

export function revertRecipeStockForVoid(params: {
  movements: InventoryMovement[];
  ingredients: IngredientItem[];
  txId: string;
  dateKey: string;
  occurredAt: string;
  reason: string;
  idFactory: (prefix: string) => string;
}): {
  ingredients: IngredientItem[];
  movements: InventoryMovement[];
} {
  const { movements, ingredients, txId, dateKey, occurredAt, reason, idFactory } = params;
  const txUsages = movements.filter((m) => m.type === 'USAGE' && m.referenceId === txId && m.quantityDelta < 0);
  if (txUsages.length === 0) {
    return { ingredients, movements: [] };
  }

  const restoreByIng = new Map<string, number>();
  for (const m of txUsages) {
    restoreByIng.set(m.ingredientId, (restoreByIng.get(m.ingredientId) || 0) + Math.abs(m.quantityDelta));
  }

  const restoredMovements: InventoryMovement[] = [];
  const nextIngredients = ingredients.map((ing) => {
    const addQty = restoreByIng.get(ing.id);
    if (!addQty || addQty <= 0) return ing;
    const roundedAdd = Math.round(addQty * 100) / 100;
    const nextStock = Math.round((ing.stock + roundedAdd) * 100) / 100;

    restoredMovements.push({
      id: idFactory('mov'),
      ingredientId: ing.id,
      ingredientName: ing.name,
      type: 'ADJUSTMENT',
      quantityDelta: roundedAdd,
      balanceAfter: nextStock,
      unit: ing.unit,
      referenceId: txId,
      reason: `Batal transaksi: ${reason}`,
      occurredAt,
      dateKey,
    });

    return { ...ing, stock: nextStock };
  });

  return { ingredients: nextIngredients, movements: restoredMovements };
}

export function applySaleTransactionCorrection(params: {
  tx: SaleTransaction;
  nextMethod: PaymentMethod;
  nextDiscount: number;
  nextCustomerName?: string;
  nextNote?: string;
  correctionNote: string;
  debts: CustomerDebt[];
  cashMovements: CashMovement[];
  occurredAt: string;
  dateKey: string;
  idFactory: (prefix: string) => string;
}): {
  updatedTx: SaleTransaction;
  debts: CustomerDebt[];
  cashMovements: CashMovement[];
} {
  const {
    tx,
    nextMethod,
    nextDiscount,
    nextCustomerName,
    nextNote,
    correctionNote,
    debts,
    cashMovements,
    occurredAt,
    dateKey,
    idFactory,
  } = params;

  const cleanDiscount = Math.max(0, Math.min(tx.subtotal, Math.round(nextDiscount)));
  const nextTotal = Math.max(0, tx.subtotal - cleanDiscount);
  const cleanCorrection = correctionNote.trim() || 'Koreksi catatan';
  const cleanCust =
    nextMethod === 'Utang'
      ? (nextCustomerName ?? tx.customerName ?? 'Pelanggan warung').trim() || 'Pelanggan warung'
      : undefined;

  let nextDebts = debts;
  let nextLinkedDebtId = tx.linkedDebtId;

  // 1) Reverse previous debt exposure if transaction previously used Utang
  if (tx.method === 'Utang' && tx.total > 0) {
    nextDebts = nextDebts.map((d) => {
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
    nextLinkedDebtId = undefined;
  }

  // 2) Apply new debt exposure if corrected method is Utang
  if (nextMethod === 'Utang' && nextTotal > 0) {
    const targetName = cleanCust || 'Pelanggan warung';
    const existing = nextDebts.find(
      (d) =>
        !d.voided &&
        d.status !== 'lunas' &&
        d.customerName.toLowerCase() === targetName.toLowerCase()
    );
    if (existing) {
      nextLinkedDebtId = existing.id;
      nextDebts = nextDebts.map((d) =>
        d.id === existing.id
          ? {
              ...d,
              originalAmount: d.originalAmount + nextTotal,
              remainingAmount: d.remainingAmount + nextTotal,
            }
          : d
      );
    } else {
      const createdDebtId = idFactory('debt');
      nextLinkedDebtId = createdDebtId;
      nextDebts = [
        {
          id: createdDebtId,
          customerName: targetName,
          originalAmount: nextTotal,
          remainingAmount: nextTotal,
          status: 'belum-dibayar',
          dueDateLabel: 'Dari koreksi transaksi',
          note: tx.itemsSummary,
          history: [],
        },
        ...nextDebts,
      ];
    }
  }

  const prevCashEffect = tx.method === 'Tunai' ? tx.total : 0;
  const nextCashEffect = nextMethod === 'Tunai' ? nextTotal : 0;
  const cashDelta = nextCashEffect - prevCashEffect;

  const nextCashMovements: CashMovement[] =
    cashDelta !== 0
      ? [
          {
            id: idFactory('cash'),
            type: cashDelta < 0 ? 'VOID_REVERSAL' : 'SALE',
            amountDelta: cashDelta,
            referenceId: tx.id,
            note: `Koreksi transaksi: ${cleanCorrection}`,
            occurredAt,
            dateKey,
          },
          ...cashMovements,
        ]
      : cashMovements;

  const updatedTx: SaleTransaction = {
    ...tx,
    discount: cleanDiscount,
    total: nextTotal,
    method: nextMethod,
    customerName: cleanCust,
    linkedDebtId: nextLinkedDebtId,
    cashReceived:
      nextMethod === 'Tunai'
        ? Math.max(nextTotal, tx.cashReceived ?? nextTotal)
        : undefined,
    change:
      nextMethod === 'Tunai'
        ? Math.max(0, (tx.cashReceived ?? nextTotal) - nextTotal)
        : undefined,
    note: nextNote !== undefined ? nextNote.trim() || undefined : tx.note,
    correctedAt: occurredAt,
    correctionNote: cleanCorrection,
  };

  return {
    updatedTx,
    debts: nextDebts,
    cashMovements: nextCashMovements,
  };
}

export function buildBackupPayload(state: PersistedState): BackupPayloadV1 {
  return {
    app: 'BukuQu',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    state,
  };
}

export function parseAndValidateBackupJson(jsonText: string): {
  ok: true;
  state: Partial<PersistedState>;
  meta: BackupPreviewMeta;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Isi file bukan objek JSON yang valid.' };
    }

    // Support both versioned BackupPayloadV1 and legacy plain PersistedState backup
    const isV1Wrapper = parsed.app === 'BukuQu' && parsed.state && typeof parsed.state === 'object';
    const candidate = isV1Wrapper ? parsed.state : parsed;
    const schemaVersion = typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 1;

    if (schemaVersion > 1) {
      return { ok: false, error: `Versi schema cadangan (${schemaVersion}) tidak didukung.` };
    }

    if (!Array.isArray(candidate.menus) || !Array.isArray(candidate.ingredients)) {
      return { ok: false, error: 'Struktur cadangan tidak lengkap (menu atau bahan tidak ditemukan).' };
    }

    if (
      (candidate.transactions && !Array.isArray(candidate.transactions)) ||
      (candidate.expenses && !Array.isArray(candidate.expenses)) ||
      (candidate.debts && !Array.isArray(candidate.debts))
    ) {
      return { ok: false, error: 'Data transaksi, pengeluaran, atau utang pada file cadangan rusak.' };
    }

    return {
      ok: true,
      state: candidate as Partial<PersistedState>,
      meta: {
        warungName: candidate.profile?.warungName || candidate.warungName || 'Warung',
        menuCount: candidate.menus.length,
        txCount: Array.isArray(candidate.transactions) ? candidate.transactions.length : 0,
        expenseCount: Array.isArray(candidate.expenses) ? candidate.expenses.length : 0,
        ingredientCount: candidate.ingredients.length,
        debtCount: Array.isArray(candidate.debts) ? candidate.debts.length : 0,
        exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : undefined,
        schemaVersion,
      },
    };
  } catch {
    return { ok: false, error: 'Gagal membaca JSON. Pastikan file tidak rusak.' };
  }
}
