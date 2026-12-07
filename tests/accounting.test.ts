import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildBackupPayload,
  buildRuleBasedInsights,
  buildWeeklyCashFlowSeries,
  buildWeeklyChartPoints,
  calculateCashBalance,
  calculateExpenseBreakdown,
  calculatePeriodMetrics,
  calculateRecipeCostPerPortion,
  parseAndValidateBackupJson,
} from '../src/domain/accounting.ts';
import { createDemoPersistedState, createFreshPersistedState } from '../src/data/initialData.ts';
import {
  decryptBackupPayload,
  encryptBackupPayload,
  isEncryptedBackupJson,
} from '../src/services/cryptoBackup.ts';
import { buildInAppReminders } from '../src/services/notifications.ts';
import { ExpenseRecord, MenuItem, SaleTransaction } from '../src/types.ts';
import { offsetDateKey, toLocalDateKey } from '../src/utils/format.ts';

const fixedNow = new Date(2026, 11, 7, 12, 0, 0); // 7 Des 2026
const todayKey = toLocalDateKey(fixedNow);
const yesterdayKey = offsetDateKey(-1, fixedNow);

const sampleMenus: MenuItem[] = [
  { id: 'm1', name: 'Nasi Goreng', initials: 'NG', category: 'makanan', price: 15000, cost: 8000, favorite: true },
  { id: 'm2', name: 'Es Teh', initials: 'ET', category: 'minuman', price: 4000, cost: 1000, favorite: true },
  { id: 'm3', name: 'Ayam Bakar', initials: 'AB', category: 'lauk', price: 18000, favorite: false }, // no HPP
];

test('calculatePeriodMetrics excludes voided transactions and avoids double-counting beli-bahan', () => {
  const txs: SaleTransaction[] = [
    {
      id: 'tx1',
      itemsSummary: 'Nasi Goreng (2)',
      items: [{ menuId: 'm1', name: 'Nasi Goreng', qty: 2, price: 15000, cost: 8000 }],
      subtotal: 30000,
      discount: 2000,
      total: 28000,
      itemCount: 2,
      method: 'Tunai',
      cashReceived: 50000,
      change: 22000,
      timeLabel: '10:00',
      dateKey: todayKey,
    },
    {
      id: 'tx2',
      itemsSummary: 'Es Teh',
      items: [{ menuId: 'm2', name: 'Es Teh', qty: 1, price: 4000, cost: 1000 }],
      subtotal: 4000,
      discount: 0,
      total: 4000,
      itemCount: 1,
      method: 'QRIS',
      timeLabel: '10:05',
      dateKey: todayKey,
      voided: true,
      voidReason: 'Salah ketik',
    },
  ];

  const expenses: ExpenseRecord[] = [
    {
      id: 'e1',
      purpose: 'beli-bahan',
      amount: 100000,
      category: 'Bahan baku',
      method: 'Tunai',
      dateKey: todayKey,
      dateLabel: 'Hari ini',
      note: 'Beli beras',
    },
    {
      id: 'e2',
      purpose: 'biaya-usaha',
      amount: 5000,
      category: 'Gas',
      method: 'Tunai',
      dateKey: todayKey,
      dateLabel: 'Hari ini',
      note: 'Gas',
    },
    {
      id: 'e3',
      purpose: 'ambil-pribadi',
      amount: 20000,
      category: 'Ambil pribadi',
      method: 'Tunai',
      dateKey: todayKey,
      dateLabel: 'Hari ini',
      note: 'Pribadi',
    },
  ];

  const m = calculatePeriodMetrics({
    transactions: txs,
    expenses,
    menus: sampleMenus,
    period: 'hari-ini',
    now: fixedNow,
  });

  assert.equal(m.sales, 28000);
  assert.equal(m.txCount, 1);
  assert.equal(m.expenses, 5000); // ONLY biaya-usaha, NOT beli-bahan or ambil-pribadi
  assert.equal(m.inventoryPurchases, 100000);
  assert.equal(m.cogs, 16000);
  assert.equal(m.grossProfit, 12000); // 28000 - 16000
  assert.equal(m.profit, 7000); // 12000 - 5000
  assert.equal(m.cogsCoverage, 'full');
});

test('calculatePeriodMetrics returns null profit when HPP coverage is partial or none', () => {
  const txs: SaleTransaction[] = [
    {
      id: 'tx1',
      itemsSummary: 'Nasi Goreng, Ayam Bakar',
      items: [
        { menuId: 'm1', name: 'Nasi Goreng', qty: 1, price: 15000, cost: 8000 },
        { menuId: 'm3', name: 'Ayam Bakar', qty: 1, price: 18000 }, // missing cost
      ],
      subtotal: 33000,
      discount: 0,
      total: 33000,
      itemCount: 2,
      method: 'Tunai',
      timeLabel: '11:00',
      dateKey: todayKey,
    },
  ];

  const m = calculatePeriodMetrics({
    transactions: txs,
    expenses: [],
    menus: sampleMenus,
    period: 'hari-ini',
    now: fixedNow,
  });

  assert.equal(m.cogsCoverage, 'partial');
  assert.equal(m.cogs, null);
  assert.equal(m.grossProfit, null);
  assert.equal(m.profit, null);
});

test('calculateCashBalance separates credit sales from cash and adds cash debt repayments without adding omzet', () => {
  const txs: SaleTransaction[] = [
    {
      id: 'tx1',
      itemsSummary: 'Nasi Goreng',
      items: [{ menuId: 'm1', name: 'Nasi Goreng', qty: 1, price: 15000 }],
      subtotal: 15000,
      discount: 0,
      total: 15000,
      itemCount: 1,
      method: 'Utang',
      customerName: 'Pak Budi',
      timeLabel: '09:00',
      dateKey: todayKey,
    },
    {
      id: 'tx2',
      itemsSummary: 'Es Teh',
      items: [{ menuId: 'm2', name: 'Es Teh', qty: 1, price: 4000 }],
      subtotal: 4000,
      discount: 0,
      total: 4000,
      itemCount: 1,
      method: 'Tunai',
      timeLabel: '09:30',
      dateKey: todayKey,
    },
  ];

  const expenses: ExpenseRecord[] = [
    {
      id: 'e1',
      purpose: 'tambah-modal',
      amount: 50000,
      category: 'Tambah modal',
      method: 'Tunai',
      dateKey: todayKey,
      dateLabel: 'Hari ini',
      note: 'Modal laci',
    },
    {
      id: 'e2',
      purpose: 'beli-bahan',
      amount: 20000,
      category: 'Bahan baku',
      method: 'Tunai',
      dateKey: todayKey,
      dateLabel: 'Hari ini',
      note: 'Beras',
    },
  ];

  const debts = [
    {
      id: 'd1',
      customerName: 'Pak Budi',
      originalAmount: 15000,
      remainingAmount: 5000,
      status: 'dibayar-sebagian' as const,
      history: [{ id: 'p1', dateLabel: 'Hari ini', amount: 10000, method: 'Tunai' as const }],
    },
  ];

  // Cash: 100000 (initial) + 4000 (cash sale) + 10000 (debt cash payment) + 50000 (capital in) - 20000 (beli-bahan cash) = 144000
  const cash = calculateCashBalance({
    initialCashBalance: 100000,
    transactions: txs,
    expenses,
    debts,
  });
  assert.equal(cash, 144000);

  // Omzet still counts credit sale (15000 + 4000 = 19000), NOT debt payment
  const metrics = calculatePeriodMetrics({
    transactions: txs,
    expenses,
    menus: sampleMenus,
    period: 'hari-ini',
    now: fixedNow,
  });
  assert.equal(metrics.sales, 19000);
});

test('buildWeeklyChartPoints and custom date filtering use real dateKeys', () => {
  const txs: SaleTransaction[] = [
    {
      id: 'tx-y',
      itemsSummary: 'Nasi Goreng',
      items: [{ menuId: 'm1', name: 'Nasi Goreng', qty: 1, price: 15000 }],
      subtotal: 15000,
      discount: 0,
      total: 15000,
      itemCount: 1,
      method: 'Tunai',
      timeLabel: '10:00',
      dateKey: yesterdayKey,
    },
  ];

  const chart = buildWeeklyChartPoints(txs, fixedNow);
  assert.equal(chart.length, 7);
  assert.equal(chart[5].dateKey, yesterdayKey);
  assert.equal(chart[5].sales, 15000);
  assert.equal(chart[6].sales, 0);

  const customMetrics = calculatePeriodMetrics({
    transactions: txs,
    expenses: [],
    menus: sampleMenus,
    period: 'kustom',
    customStart: todayKey,
    customEnd: todayKey,
    now: fixedNow,
  });
  assert.equal(customMetrics.sales, 0);

  const cashFlow = buildWeeklyCashFlowSeries(txs, [], fixedNow);
  assert.equal(cashFlow.length, 4);
  assert.equal(cashFlow[3].inflow, 15000);
});

test('backup payload validation rejects corrupt JSON and accepts v1 backup', () => {
  const state = createDemoPersistedState(fixedNow);
  const payload = buildBackupPayload(state);
  assert.equal(payload.app, 'BukuQu');
  assert.equal(payload.schemaVersion, 1);

  const valid = parseAndValidateBackupJson(JSON.stringify(payload));
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.meta.warungName, 'Warung Bu Tini');
    assert.equal(valid.meta.txCount, state.transactions.length);
  }

  const corrupt = parseAndValidateBackupJson('{not valid json');
  assert.equal(corrupt.ok, false);

  const wrongVersion = parseAndValidateBackupJson(
    JSON.stringify({ app: 'BukuQu', schemaVersion: 99, state })
  );
  assert.equal(wrongVersion.ok, false);

  const fresh = createFreshPersistedState({
    warungName: 'Warung Baru',
    businessType: 'Kedai kopi',
    ownerName: 'Andi',
    initialCashBalance: 250000,
    now: fixedNow,
  });
  assert.equal(fresh.transactions.length, 0);
  assert.equal(fresh.initialCashBalance, 250000);

  const breakdown = calculateExpenseBreakdown({
    expenses: state.expenses,
    period: '7-hari',
    now: fixedNow,
  });
  assert.ok(breakdown.length > 0);

  const insights = buildRuleBasedInsights({
    metrics: calculatePeriodMetrics({
      transactions: state.transactions,
      expenses: state.expenses,
      menus: state.menus,
      period: '7-hari',
      now: fixedNow,
    }),
    lowStockIngredients: state.ingredients.filter((i) => i.stock <= i.minStock),
    unpaidDebts: state.debts.filter((d) => d.status !== 'lunas'),
    hasBackedUp: state.hasBackedUp,
  });
  assert.ok(insights.length >= 2);
});

test('calculateRecipeCostPerPortion, encrypted backup roundtrip, and local reminders work accurately', async () => {
  const demo = createDemoPersistedState(fixedNow);
  const recipeResult = calculateRecipeCostPerPortion({
    batchYield: 10,
    ingredients: demo.ingredients,
    items: [
      { ingredientId: 'beras', qty: 2 }, // 2 * 14500 = 29000
      { ingredientId: 'telur', qty: 10 }, // 10 * 2200 = 22000
    ],
  });
  assert.equal(recipeResult.totalBatchCost, 51000);
  assert.equal(recipeResult.costPerPortion, 5100);
  assert.equal(recipeResult.missingPriceIngredients.length, 0);

  const payload = buildBackupPayload(demo);
  const encrypted = await encryptBackupPayload(payload, 'warung123');
  const encryptedStr = JSON.stringify(encrypted);
  assert.equal(isEncryptedBackupJson(encryptedStr), true);

  await assert.rejects(() => decryptBackupPayload(encryptedStr, 'salah'));
  const decrypted = await decryptBackupPayload(encryptedStr, 'warung123');
  const parsed = parseAndValidateBackupJson(decrypted);
  assert.equal(parsed.ok, true);

  const reminders = buildInAppReminders({
    lowStockIngredients: demo.ingredients.filter((i) => i.stock <= i.minStock),
    unpaidDebts: demo.debts.filter((d) => d.status !== 'lunas'),
    hasBackedUp: false,
    hasClosingToday: false,
    prefs: { enabled: true, lowStock: true, debt: true, backup: true, dailyClosing: true },
    now: new Date(2026, 11, 7, 19, 30, 0),
  });
  assert.equal(reminders.length, 4);
});
