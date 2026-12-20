import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Eye,
  EyeOff,
  HardDriveDownload,
  Plus,
  Receipt,
  ShoppingCart,
  Sparkles,
  Users,
  Utensils,
  XCircle,
} from 'lucide-react';
import { AnimatedRupiah } from '../components/AnimatedRupiah';
import { useBukuQu } from '../context/BukuQuContext';
import { PeriodKey } from '../types';
import { formatRupiah } from '../utils/format';

export const BerandaScreen: React.FC = () => {
  const {
    state,
    berandaPeriod,
    setBerandaPeriod,
    navigate,
    openModal,
    cashBalance,
    lowStockIngredients,
    unpaidDebts,
    totalUnpaidDebtAmount,
    getPeriodMetrics,
    setStokFilter,
    reminders,
  } = useBukuQu();

  const [hideBalance, setHideBalance] = useState(false);

  const metrics = getPeriodMetrics(berandaPeriod);

  const periodTitleMap: Record<PeriodKey, string> = {
    'hari-ini': 'Hari ini',
    kemarin: 'Kemarin',
    '7-hari': '7 hari terakhir',
    'bulan-ini': 'Bulan ini',
    kustom: state.customRangeLabel,
  };

  const quickActions = [
    {
      label: 'Jual',
      icon: Plus,
      tone: 'bg-primary text-on-primary',
      onClick: () => navigate('jual'),
    },
    {
      label: 'Pengeluaran',
      icon: Receipt,
      tone: 'bg-primary-soft text-primary',
      onClick: () => navigate('catat-pengeluaran'),
    },
    {
      label: 'Utang',
      icon: Users,
      tone: 'bg-primary-soft text-primary',
      onClick: () => navigate('utang-pelanggan'),
    },
    {
      label: 'Menu',
      icon: Utensils,
      tone: 'bg-primary-soft text-primary',
      onClick: () => navigate('daftar-menu'),
    },
    {
      label: 'Belanja',
      icon: ShoppingCart,
      tone: 'bg-primary-soft text-primary',
      onClick: () => navigate('daftar-belanja'),
    },
    {
      label: 'Modal menu',
      icon: ClipboardList,
      tone: 'bg-primary-soft text-primary',
      onClick: () => openModal({ type: 'modal-menu' }),
    },
  ];

  const periodChips: { key: PeriodKey; label: string; hasCalendar?: boolean }[] = [
    { key: 'hari-ini', label: 'Hari ini' },
    { key: 'kemarin', label: 'Kemarin' },
    { key: '7-hari', label: '7 hari' },
    { key: 'bulan-ini', label: 'Bulan ini' },
    { key: 'kustom', label: 'Tanggal', hasCalendar: true },
  ];

  const recentTransactions = state.transactions.slice(0, 6);
  const systemReminders = reminders.filter(
    (r) => r.category === 'backup' || r.category === 'dailyClosing'
  );
  const attentionCount =
    Math.min(lowStockIngredients.length, 2) +
    (unpaidDebts.length > 0 ? 1 : 0) +
    systemReminders.length;

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background ambient-top-wash pb-[112px] lg:pb-2xl">
      {/* Clean Modern Top Bar (Finora / Bankify style) */}
      <header className="px-lg lg:px-xl pt-lg pb-md flex items-center justify-between gap-md">
        <div className="flex items-center gap-md min-w-0">
          <button
            type="button"
            onClick={() => navigate('profil-usaha')}
            aria-label="Profil usaha"
            className="lg:hidden w-11 h-11 rounded-full overflow-hidden ring-2 ring-primary/15 shrink-0 cursor-pointer"
          >
            <img
              src="/icons/icon-192.png"
              alt={state.warungName}
              width={44}
              height={44}
              className="w-full h-full object-cover"
            />
          </button>
          <div className="min-w-0">
            <p className="font-label text-label-sm text-on-surface-secondary truncate">
              {state.dateDisplay}
            </p>
            <h1 className="font-headline text-headline-lg text-on-surface truncate">
              {state.warungName}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-sm shrink-0">
          <button
            type="button"
            onClick={() => navigate('cadangan')}
            aria-label={state.lastBackupLabel}
            className="min-h-[42px] px-md rounded-full bg-surface border border-divider text-on-surface font-label text-label-sm inline-flex items-center gap-xs shadow-[var(--shadow-card)] hover:bg-primary-soft cursor-pointer"
          >
            <HardDriveDownload className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline max-w-[160px] truncate">{state.lastBackupLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('catat-pengeluaran')}
            className="hidden lg:inline-flex items-center gap-xs min-h-[42px] px-md rounded-full bg-surface border border-divider text-on-surface font-label text-label-sm shadow-[var(--shadow-card)] hover:bg-primary-soft cursor-pointer"
          >
            <Receipt className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>Pengeluaran</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('jual')}
            className="hidden lg:inline-flex items-center gap-xs min-h-[42px] px-lg rounded-full bg-primary hover-primary text-on-primary font-label text-label-md shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Catat jualan</span>
          </button>
        </div>
      </header>

      <main className="px-lg lg:px-xl flex flex-col gap-xl">
        {/* Hero Cash Balance Card + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-stretch">
          <section
            aria-label="Saldo kas laci"
            className="lg:col-span-5 hero-card-emerald rounded-surface p-xl text-white flex flex-col justify-between gap-lg relative overflow-hidden"
          >
            <div className="flex items-start justify-between gap-md">
              <div className="flex flex-col gap-xs min-w-0">
                <div className="inline-flex items-center gap-sm">
                  <span className="font-label text-label-sm text-white/80">Saldo kas laci</span>
                  <button
                    type="button"
                    onClick={() => setHideBalance((v) => !v)}
                    aria-label={hideBalance ? 'Tampilkan nominal saldo' : 'Sembunyikan nominal saldo'}
                    className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/20 inline-flex items-center justify-center text-white cursor-pointer"
                  >
                    {hideBalance ? (
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p className="font-amount text-[30px] leading-[36px] font-extrabold tracking-[-0.03em] text-white tabular-nums">
                  {hideBalance ? 'Rp •••••••' : <AnimatedRupiah value={cashBalance} />}
                </p>
              </div>

              <span className="px-md py-xs rounded-full bg-white/14 border border-white/15 font-label text-label-xs text-white/90 shrink-0">
                Tunai laci
              </span>
            </div>

            <div className="flex items-center justify-between flex-wrap gap-sm pt-sm border-t border-white/15">
              <div className="flex items-center gap-xs min-w-0">
                <span className="inline-flex items-center gap-1 px-sm py-[3px] rounded-full bg-white/16 text-white font-label text-label-xs tabular-nums shrink-0">
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <AnimatedRupiah value={metrics.sales} />
                </span>
                <span className="font-label text-label-xs text-white/75 truncate">
                  {periodTitleMap[berandaPeriod]}
                </span>
              </div>

              <button
                type="button"
                onClick={() => openModal({ type: 'tutup-buku' })}
                className="min-h-[34px] px-md rounded-full bg-white text-[#07442B] font-label text-label-xs hover:bg-primary-soft shrink-0 cursor-pointer"
              >
                Tutup buku
              </button>
            </div>
          </section>

          {/* Quick Actions Grid */}
          <section
            aria-label="Aksi cepat"
            className="lg:col-span-7 flex flex-col justify-between gap-md lg:bg-surface lg:border lg:border-divider lg:rounded-surface lg:p-lg lg:shadow-[var(--shadow-card)]"
          >
            <div className="hidden lg:flex items-center justify-between gap-sm">
              <h2 className="font-headline text-headline-md text-on-surface">Aksi cepat</h2>
              <button
                type="button"
                onClick={() => navigate('laporan')}
                className="inline-flex items-center gap-xs font-label text-label-xs text-primary hover:underline cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lihat analitik</span>
              </button>
            </div>

            <div className="grid grid-cols-4 lg:grid-cols-3 gap-sm">
              {quickActions.slice(0, 4).map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={action.onClick}
                    className="flex flex-col lg:flex-row items-center lg:justify-start gap-sm py-xs lg:px-md lg:py-md lg:rounded-control lg:bg-background lg:border lg:border-divider/70 lg:hover:border-primary/40 lg:hover:bg-primary-soft/45 cursor-pointer group"
                  >
                    <span
                      className={`w-[54px] h-[54px] lg:w-10 lg:h-10 rounded-[18px] lg:rounded-[12px] flex items-center justify-center shadow-[var(--shadow-card)] lg:shadow-none shrink-0 ${action.tone}`}
                    >
                      <Icon className="w-5 h-5 lg:w-[18px] lg:h-[18px]" aria-hidden="true" />
                    </span>
                    <span className="font-label text-label-xs sm:text-label-sm text-on-surface text-center lg:text-left leading-tight truncate">
                      {action.label}
                    </span>
                  </button>
                );
              })}

              {quickActions.slice(4).map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={action.onClick}
                    className="hidden lg:flex lg:flex-row items-center justify-start gap-sm px-md py-md rounded-control bg-background border border-divider/70 hover:border-primary/40 hover:bg-primary-soft/45 cursor-pointer group"
                  >
                    <span
                      className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${action.tone}`}
                    >
                      <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <span className="font-label text-label-sm text-on-surface text-left leading-tight truncate">
                      {action.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mobile-only Secondary quick links strip */}
            <div className="grid grid-cols-3 gap-sm lg:hidden">
              <button
                type="button"
                onClick={() => openModal({ type: 'modal-menu' })}
                className="card-elevated rounded-control px-sm py-sm min-h-[44px] flex items-center justify-center gap-xs font-label text-label-xs text-on-surface hover:bg-primary-soft cursor-pointer"
              >
                <ClipboardList className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span className="truncate">Modal menu</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('daftar-belanja')}
                className="card-elevated rounded-control px-sm py-sm min-h-[44px] flex items-center justify-center gap-xs font-label text-label-xs text-on-surface hover:bg-primary-soft cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span className="truncate">Belanja</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('laporan')}
                className="card-elevated rounded-control px-sm py-sm min-h-[44px] flex items-center justify-center gap-xs font-label text-label-xs text-on-surface hover:bg-primary-soft cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span className="truncate">Analitik</span>
              </button>
            </div>
          </section>
        </div>

        {/* Period Switcher + 2x2 / 4-col Quick Overview Bento */}
        <section aria-label="Ringkasan usaha" className="flex flex-col gap-md">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-sm">
            <h2 className="font-headline text-headline-md text-on-surface">
              Ringkasan {periodTitleMap[berandaPeriod].toLowerCase()}
            </h2>

            <div
              className="flex items-center gap-xs overflow-x-auto no-scrollbar py-[2px]"
              role="group"
              aria-label="Periode buku kas"
            >
              {periodChips.map((chip) => {
                const active = berandaPeriod === chip.key;
                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (chip.key === 'kustom') {
                        openModal({ type: 'pilih-tanggal', target: 'beranda' });
                      } else {
                        setBerandaPeriod(chip.key);
                      }
                    }}
                    className={`inline-flex items-center justify-center gap-xs min-h-[38px] px-md rounded-full font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-obsidian text-on-obsidian shadow-xs'
                        : 'bg-surface border border-divider text-on-surface-secondary hover:text-on-surface'
                    }`}
                  >
                    {chip.hasCalendar && <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    <span>{chip.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-sm sm:gap-md">
            <article className="card-elevated rounded-surface p-md sm:p-lg flex flex-col justify-between gap-sm min-w-0">
              <div className="flex items-center justify-between gap-xs">
                <span className="font-label text-label-xs sm:text-label-sm text-on-surface-secondary truncate">
                  Penjualan
                </span>
                <span className="px-sm py-[2px] rounded-full bg-primary-soft text-primary font-label text-label-xs tabular-nums shrink-0">
                  {metrics.txCount}x
                </span>
              </div>
              <p className="font-amount text-[17px] leading-[22px] sm:text-amount-lg text-on-surface tabular-nums tracking-tight truncate">
                <AnimatedRupiah value={metrics.sales} />
              </p>
              <span className="font-label text-label-xs text-on-surface-secondary truncate">
                Omzet kotor
              </span>
            </article>

            <article className="card-elevated rounded-surface p-md sm:p-lg flex flex-col justify-between gap-sm min-w-0">
              <div className="flex items-center justify-between gap-xs">
                <span className="font-label text-label-xs sm:text-label-sm text-on-surface-secondary truncate">
                  Pengeluaran
                </span>
                <ArrowDownLeft className="w-4 h-4 text-danger shrink-0" aria-hidden="true" />
              </div>
              <p className="font-amount text-[17px] leading-[22px] sm:text-amount-lg text-on-surface tabular-nums tracking-tight truncate">
                <AnimatedRupiah value={metrics.expenses} />
              </p>
              <span className="font-label text-label-xs text-on-surface-secondary truncate">
                {metrics.expenseSubtitle}
              </span>
            </article>

            <article className="card-elevated rounded-surface p-md sm:p-lg flex flex-col justify-between gap-sm min-w-0">
              <div className="flex items-center justify-between gap-xs">
                <span className="font-label text-label-xs sm:text-label-sm text-on-surface-secondary truncate">
                  Laba bersih
                </span>
                <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
              </div>
              {metrics.profit === null ? (
                <p className="font-title text-body-md sm:text-title-md text-on-surface-secondary truncate">
                  {metrics.cogsCoverage === 'partial' ? 'HPP belum lengkap' : 'Belum dihitung'}
                </p>
              ) : (
                <p
                  className={`font-amount text-[17px] leading-[22px] sm:text-amount-lg tabular-nums tracking-tight truncate ${
                    metrics.profit >= 0 ? 'text-primary' : 'text-danger'
                  }`}
                >
                  <AnimatedRupiah value={metrics.profit} />
                </p>
              )}
              <button
                type="button"
                onClick={() => openModal({ type: 'modal-menu' })}
                className="self-start font-label text-label-xs text-primary hover:underline cursor-pointer truncate max-w-full"
              >
                {metrics.profit === null ? 'Isi modal bahan' : 'Ubah modal bahan'}
              </button>
            </article>

            <article className="card-elevated rounded-surface p-md sm:p-lg flex flex-col justify-between gap-sm min-w-0">
              <div className="flex items-center justify-between gap-xs">
                <span className="font-label text-label-xs sm:text-label-sm text-on-surface-secondary truncate">
                  Piutang
                </span>
                {unpaidDebts.length > 0 && (
                  <span className="px-sm py-[2px] rounded-full bg-warning text-on-warning font-label text-label-xs tabular-nums shrink-0">
                    {unpaidDebts.length}
                  </span>
                )}
              </div>
              <p className="font-amount text-[17px] leading-[22px] sm:text-amount-lg text-on-surface tabular-nums tracking-tight truncate">
                <AnimatedRupiah value={totalUnpaidDebtAmount} />
              </p>
              <button
                type="button"
                onClick={() => navigate('utang-pelanggan')}
                className="self-start font-label text-label-xs text-primary hover:underline cursor-pointer truncate max-w-full"
              >
                {unpaidDebts.length > 0 ? 'Kelola utang' : 'Semua lunas'}
              </button>
            </article>
          </div>
        </section>

        {/* Bottom Split: Transaksi Terbaru + Perlu Perhatian */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Transaksi terbaru */}
          <section
            aria-label="Transaksi terbaru"
            className="order-2 lg:order-1 lg:col-span-7 flex flex-col gap-md"
          >
            <div className="flex items-center justify-between gap-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                Transaksi terbaru
              </h2>
              <button
                type="button"
                onClick={() => navigate('riwayat-transaksi')}
                className="inline-flex items-center gap-xs font-label text-label-sm text-primary hover:underline cursor-pointer"
              >
                <span>Lihat semua</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="card-elevated rounded-surface overflow-hidden">
              <ul className="divide-y divide-divider">
                {recentTransactions.map((tx) => (
                  <li key={tx.id}>
                    <button
                      type="button"
                      onClick={() => openModal({ type: 'detail-transaksi', txId: tx.id })}
                      className={`w-full text-left px-lg py-md min-h-[64px] flex items-center justify-between gap-md hover:bg-primary-soft/50 cursor-pointer ${
                        tx.voided ? 'opacity-55' : ''
                      }`}
                    >
                      <div className="flex items-center gap-md min-w-0">
                        <span
                          className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 ${
                            tx.voided
                              ? 'bg-danger/10 text-danger'
                              : tx.method === 'Utang'
                                ? 'bg-warning text-on-warning'
                                : 'bg-primary-soft text-primary'
                          }`}
                        >
                          {tx.voided ? (
                            <XCircle className="w-5 h-5" aria-hidden="true" />
                          ) : tx.method === 'Utang' ? (
                            <Clock className="w-5 h-5" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                          )}
                        </span>
                        <div className="flex flex-col gap-[2px] min-w-0">
                          <p
                            className={`font-title text-title-md text-on-surface truncate ${
                              tx.voided ? 'line-through' : ''
                            }`}
                          >
                            {tx.itemsSummary}
                          </p>
                          <p className="font-label text-label-sm text-on-surface-secondary truncate">
                            {tx.timeLabel} · {tx.method}
                            {tx.customerName ? ` (${tx.customerName})` : ''}
                            {tx.voided ? ' · Dibatalkan' : ''}
                          </p>
                        </div>
                      </div>
                      <p
                        className={`font-amount text-amount-md text-right tabular-nums shrink-0 ${
                          tx.voided
                            ? 'text-on-surface-secondary line-through'
                            : tx.method === 'Utang'
                              ? 'text-on-warning'
                              : 'text-success'
                        }`}
                      >
                        {tx.voided ? '' : '+'}
                        {formatRupiah(tx.total)}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Perlu perhatian (Obsidian Accent Card + Action List) */}
          <section
            aria-label="Perlu perhatian"
            className="order-1 lg:order-2 lg:col-span-5 flex flex-col gap-md"
          >
            <div className="flex items-center justify-between gap-sm">
              <h2 className="font-headline text-headline-md text-on-surface">Perlu perhatian</h2>
              {attentionCount > 0 && (
                <span className="px-sm py-[2px] rounded-full bg-obsidian text-on-obsidian font-label text-label-xs tabular-nums">
                  {attentionCount} item
                </span>
              )}
            </div>

            {attentionCount === 0 ? (
              <div className="surface-obsidian rounded-surface p-lg flex items-center gap-md">
                <span className="w-10 h-10 rounded-[14px] bg-white/12 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-accent" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <p className="font-title text-title-md text-white">Usaha terpantau aman</p>
                  <p className="font-label text-label-sm text-white/75">
                    Semua stok aman dan tidak ada utang jatuh tempo.
                  </p>
                </div>
              </div>
            ) : (
              <div className="surface-obsidian rounded-surface overflow-hidden divide-y divide-white/10">
                {lowStockIngredients.slice(0, 2).map((ing) => (
                  <button
                    key={ing.id}
                    type="button"
                    onClick={() => {
                      setStokFilter('menipis');
                      navigate('stok');
                    }}
                    className="w-full text-left px-lg py-md min-h-[56px] flex items-center justify-between gap-md hover:bg-white/6 cursor-pointer"
                  >
                    <div className="flex items-center gap-md min-w-0">
                      <span className="w-9 h-9 rounded-[12px] bg-amber-400/18 text-amber-300 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-title text-body-md text-white truncate">{ing.name}</p>
                        <p className="font-label text-label-xs text-white/70 tabular-nums">
                          Tersisa {ing.stock} {ing.unit}
                        </p>
                      </div>
                    </div>
                    <span className="px-sm py-xs rounded-full bg-amber-400/20 text-amber-200 font-label text-label-xs shrink-0">
                      Menipis
                    </span>
                  </button>
                ))}

                {unpaidDebts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigate('utang-pelanggan')}
                    className="w-full text-left px-lg py-md min-h-[56px] flex items-center justify-between gap-md hover:bg-white/6 cursor-pointer"
                  >
                    <div className="flex items-center gap-md min-w-0">
                      <span className="w-9 h-9 rounded-[12px] bg-emerald-400/18 text-emerald-300 flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-title text-body-md text-white truncate">
                          {unpaidDebts.length} pelanggan belum lunas
                        </p>
                        <p className="font-label text-label-xs text-white/70 tabular-nums">
                          Total {formatRupiah(totalUnpaidDebtAmount)}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/60 shrink-0" aria-hidden="true" />
                  </button>
                )}

                {systemReminders.map((rem) => (
                  <button
                    key={rem.id}
                    type="button"
                    onClick={() =>
                      rem.category === 'dailyClosing'
                        ? openModal({ type: 'tutup-buku' })
                        : navigate(rem.targetRoute)
                    }
                    className="w-full text-left px-lg py-md min-h-[56px] flex items-center justify-between gap-md hover:bg-white/6 cursor-pointer"
                  >
                    <span className="font-body text-body-md text-white/95 truncate">{rem.title}</span>
                    <span className="px-sm py-xs rounded-full bg-white/14 text-accent font-label text-label-xs shrink-0">
                      {rem.category === 'dailyClosing' ? 'Tutup buku' : 'Cadangkan'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
