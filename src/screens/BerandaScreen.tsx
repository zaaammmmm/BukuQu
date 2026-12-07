import React from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  HardDriveDownload,
  Landmark,
  PlusCircle,
  Receipt,
  RefreshCw,
  ShoppingCart,
  Users,
  Utensils,
  XCircle,
} from 'lucide-react';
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

  const metrics = getPeriodMetrics(berandaPeriod);

  const periodTitleMap: Record<PeriodKey, string> = {
    'hari-ini': 'Hari ini',
    kemarin: 'Kemarin',
    '7-hari': '7 hari terakhir',
    'bulan-ini': 'Bulan ini',
    kustom: state.customRangeLabel,
  };

  const shortcuts = [
    {
      label: 'Menu',
      icon: Utensils,
      onClick: () => navigate('daftar-menu'),
    },
    {
      label: 'Utang',
      icon: Users,
      onClick: () => navigate('utang-pelanggan'),
    },
    {
      label: 'Tutup buku',
      icon: Landmark,
      onClick: () => openModal({ type: 'tutup-buku' }),
    },
    {
      label: 'Modal menu',
      icon: ClipboardList,
      onClick: () => openModal({ type: 'modal-menu' }),
    },
    {
      label: 'Belanja',
      icon: ShoppingCart,
      onClick: () => navigate('daftar-belanja'),
    },
    {
      label: 'Cadangan',
      icon: HardDriveDownload,
      onClick: () => navigate('cadangan'),
    },
  ];

  const periodChips: { key: PeriodKey; label: string; hasCalendar?: boolean }[] = [
    { key: 'hari-ini', label: 'Hari ini' },
    { key: 'kemarin', label: 'Kemarin' },
    { key: '7-hari', label: '7 hari' },
    { key: 'bulan-ini', label: 'Bulan ini' },
    { key: 'kustom', label: 'Pilih tanggal', hasCalendar: true },
  ];

  const recentTransactions = state.transactions.slice(0, 6);

  return (
    <div className="w-full max-w-[430px] lg:max-w-5xl mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      {/* Header bertingkat */}
      <header className="flex flex-col">
        <div className="bg-primary text-on-primary px-lg lg:px-xl pt-xl pb-[44px] rounded-b-surface flex flex-col gap-xs">
          <p className="font-label text-label-md text-primary-soft">{state.dateDisplay}</p>
          <h1 className="font-headline text-headline-lg text-on-primary">
            {state.warungName}
          </h1>
          <p className="font-label text-label-sm text-primary-soft">
            Catatan kas dan penjualan harian
          </p>
        </div>

        <div className="px-lg lg:px-xl -mt-[24px]">
          <button
            type="button"
            onClick={() => navigate('cadangan')}
            className="w-full lg:max-w-md flex items-center justify-between gap-sm min-h-[48px] px-lg py-sm rounded-surface bg-surface border border-divider text-on-surface font-label text-label-md shadow-[0_4px_12px_rgba(32,43,36,0.08)] transition-colors hover:bg-primary-soft cursor-pointer"
          >
            <span className="inline-flex items-center gap-sm min-w-0">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
              <span className="truncate">{state.lastBackupLabel}</span>
            </span>
            <RefreshCw
              className="w-4 h-4 text-on-surface-secondary shrink-0"
              aria-hidden="true"
            />
          </button>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-lg flex flex-col gap-xl">
        {/* Pintasan 6 menu utama */}
        <section aria-label="Menu pintasan" className="grid grid-cols-3 lg:grid-cols-6 gap-sm">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="flex flex-col items-center justify-start gap-xs min-h-[48px] py-xs px-xs rounded-control hover:bg-primary-soft transition-colors cursor-pointer"
              >
                <span className="w-14 h-14 rounded-surface bg-surface border border-primary flex items-center justify-center text-primary">
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </span>
                <span className="font-label text-label-sm text-on-surface text-center whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </section>
        {/* Filter periode & 2 Tombol Aksi Utama */}
        <section aria-label="Pilih periode" className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md">
          <div
            className="flex items-center gap-sm overflow-x-auto no-scrollbar py-xs"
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
                  className={`inline-flex items-center justify-center gap-xs min-h-[48px] px-lg py-sm rounded-control font-label text-label-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-soft border border-primary text-primary'
                      : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                  }`}
                >
                  {chip.hasCalendar && <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-sm lg:w-[340px] shrink-0">
            <button
              type="button"
              onClick={() => navigate('jual')}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-sm py-md rounded-control bg-primary hover-primary text-on-primary font-label text-label-sm text-center cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Catat penjualan</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('catat-pengeluaran')}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-sm py-md rounded-control bg-surface border border-primary text-primary font-label text-label-sm text-center hover:bg-primary-soft cursor-pointer whitespace-nowrap"
            >
              <Receipt className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Catat pengeluaran</span>
            </button>
          </div>
        </section>

        {/* Grid konten utama: 1 kolom di mobile, 2 kolom di desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Kolom kiri: Ringkasan Hari ini + Saldo kas */}
          <section aria-label="Ringkasan periode" className="lg:col-span-6 flex flex-col gap-xl">
            <article className="bg-surface border border-divider rounded-surface overflow-hidden">
              <header className="px-lg pt-lg pb-md border-b border-divider">
                <h2 className="font-headline text-headline-md text-on-surface">
                  {periodTitleMap[berandaPeriod]}
                </h2>
              </header>

              <div className="divide-y divide-divider">
                {/* Penjualan (omzet) */}
                <div className="px-lg py-md flex items-start justify-between gap-md">
                  <div className="flex flex-col gap-xs">
                    <p className="font-body text-body-md text-on-surface">Penjualan (omzet)</p>
                    <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                      {metrics.txCount} transaksi
                    </p>
                  </div>
                  <p className="font-amount text-amount-md text-on-surface text-right tabular-nums shrink-0">
                    {formatRupiah(metrics.sales)}
                  </p>
                </div>

                {/* Pengeluaran */}
                <div className="px-lg py-md flex items-start justify-between gap-md">
                  <div className="flex flex-col gap-xs">
                    <p className="font-body text-body-md text-on-surface">Pengeluaran</p>
                    <p className="font-label text-label-sm text-on-surface-secondary">
                      {metrics.expenseSubtitle}
                    </p>
                  </div>
                  <p className="font-amount text-amount-md text-on-surface text-right tabular-nums shrink-0">
                    {formatRupiah(metrics.expenses)}
                  </p>
                </div>

                {/* Perkiraan laba */}
                <div className="px-lg py-md flex flex-col gap-sm">
                  <div className="flex items-center justify-between gap-md">
                    <p className="font-body text-body-md text-on-surface">Perkiraan laba bersih</p>
                    {metrics.profit === null ? (
                      <span className="inline-flex items-center px-sm py-xs rounded-control border border-dashed border-divider font-label text-label-sm text-on-surface-secondary text-right shrink-0">
                        {metrics.cogsCoverage === 'partial'
                          ? 'HPP belum lengkap'
                          : 'Belum bisa dihitung'}
                      </span>
                    ) : (
                      <p
                        className={`font-amount text-amount-md text-right tabular-nums shrink-0 ${
                          metrics.profit >= 0 ? 'text-primary' : 'text-danger'
                        }`}
                      >
                        {formatRupiah(metrics.profit)}
                      </p>
                    )}
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => openModal({ type: 'modal-menu' })}
                      className="inline-flex items-center min-h-[44px] py-xs text-primary font-label text-label-md underline underline-offset-4 hover:opacity-80 cursor-pointer"
                    >
                      {metrics.profit === null
                        ? 'Isi modal bahan per menu'
                        : 'Ubah modal bahan per menu'}
                    </button>
                  </div>
                </div>
              </div>
            </article>

            {/* Kartu Saldo kas */}
            <article className="bg-primary-soft rounded-surface p-lg flex flex-col gap-xs">
              <div className="flex items-baseline justify-between gap-md">
                <h2 className="font-title text-title-md text-on-primary-soft">Saldo kas</h2>
                <p className="font-amount text-amount-lg text-primary text-right tabular-nums shrink-0">
                  {formatRupiah(cashBalance)}
                </p>
              </div>
              <p className="font-label text-label-sm text-on-surface-secondary">
                Uang tunai di laci, bukan sama dengan omzet
              </p>
            </article>
          </section>

          {/* Kolom kanan: Perlu perhatian + Transaksi terbaru */}
          <div className="lg:col-span-6 flex flex-col gap-xl">
            <section aria-label="Perlu perhatian" className="flex flex-col gap-md">
              <h2 className="font-headline text-headline-md text-on-surface">Perlu perhatian</h2>

              <div className="bg-surface border border-divider rounded-surface overflow-hidden divide-y divide-divider">
                {lowStockIngredients.length === 0 &&
                unpaidDebts.length === 0 &&
                reminders.filter((r) => r.category === 'backup' || r.category === 'dailyClosing')
                  .length === 0 ? (
                  <div className="px-lg py-md flex items-center gap-sm text-on-surface-secondary">
                    <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
                    <span className="font-body text-body-md">
                      Semua stok aman dan tidak ada utang jatuh tempo
                    </span>
                  </div>
                ) : (
                  <>
                    {lowStockIngredients.slice(0, 2).map((ing) => (
                      <button
                        key={ing.id}
                        type="button"
                        onClick={() => {
                          setStokFilter('menipis');
                          navigate('stok');
                        }}
                        className="w-full text-left px-lg py-md min-h-[48px] flex items-center justify-between gap-md hover:bg-primary-soft transition-colors cursor-pointer"
                      >
                        <span className="font-body text-body-md text-on-surface">
                          {ing.name} tinggal {ing.stock} {ing.unit}
                        </span>
                        <span
                          role="status"
                          className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-warning text-on-warning font-label text-label-sm shrink-0"
                        >
                          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Menipis</span>
                        </span>
                      </button>
                    ))}

                    {unpaidDebts.length > 0 && (
                      <button
                        type="button"
                        onClick={() => navigate('utang-pelanggan')}
                        className="w-full text-left px-lg py-md min-h-[48px] flex items-center justify-between gap-md hover:bg-primary-soft transition-colors cursor-pointer"
                      >
                        <span className="font-body text-body-md text-on-surface tabular-nums">
                          {unpaidDebts.length} pelanggan belum lunas, total{' '}
                          {formatRupiah(totalUnpaidDebtAmount)}
                        </span>
                        <span
                          role="status"
                          className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-warning text-on-warning font-label text-label-sm shrink-0"
                        >
                          <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Belum lunas</span>
                        </span>
                      </button>
                    )}

                    {reminders
                      .filter((r) => r.category === 'backup' || r.category === 'dailyClosing')
                      .map((rem) => (
                        <button
                          key={rem.id}
                          type="button"
                          onClick={() =>
                            rem.category === 'dailyClosing'
                              ? openModal({ type: 'tutup-buku' })
                              : navigate(rem.targetRoute)
                          }
                          className="w-full text-left px-lg py-md min-h-[48px] flex items-center justify-between gap-md hover:bg-primary-soft transition-colors cursor-pointer"
                        >
                          <span className="font-body text-body-md text-on-surface">
                            {rem.title}
                          </span>
                          <span className="font-label text-label-sm text-primary shrink-0">
                            {rem.category === 'dailyClosing' ? 'Tutup buku' : 'Cadangkan'}
                          </span>
                        </button>
                      ))}
                  </>
                )}
              </div>
            </section>

            {/* Seksi Transaksi terbaru */}
            <section aria-label="Transaksi terbaru" className="flex flex-col gap-md">
              <h2 className="font-headline text-headline-md text-on-surface">
                Transaksi terbaru
              </h2>

              <div className="bg-surface border border-divider rounded-surface overflow-hidden">
                <ul className="divide-y divide-divider">
                  {recentTransactions.map((tx) => (
                    <li key={tx.id}>
                      <button
                        type="button"
                        onClick={() => openModal({ type: 'detail-transaksi', txId: tx.id })}
                        className={`w-full text-left px-lg py-md min-h-[48px] flex items-start justify-between gap-md hover:bg-primary-soft transition-colors cursor-pointer ${
                          tx.voided ? 'opacity-60' : ''
                        }`}
                      >
                        <div className="flex items-start gap-md min-w-0">
                          {tx.voided ? (
                            <XCircle
                              className="w-5 h-5 text-danger shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          ) : tx.method === 'Utang' ? (
                            <Clock
                              className="w-5 h-5 text-on-warning shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <CheckCircle2
                              className="w-5 h-5 text-success shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          )}
                          <div className="flex flex-col gap-xs min-w-0">
                            <p
                              className={`font-body text-body-md text-on-surface ${
                                tx.voided ? 'line-through' : ''
                              }`}
                            >
                              {tx.itemsSummary}
                            </p>
                            <p className="font-label text-label-sm text-on-surface-secondary">
                              {tx.timeLabel}, {tx.method}
                              {tx.customerName ? ` (${tx.customerName})` : ''}
                              {tx.voided ? ' · Dibatalkan' : ''}
                            </p>
                          </div>
                        </div>
                        <p className="font-amount text-amount-md text-on-surface text-right tabular-nums shrink-0">
                          {formatRupiah(tx.total)}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};
