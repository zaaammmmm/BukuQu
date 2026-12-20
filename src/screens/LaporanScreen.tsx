import React, { useState } from 'react';
import {
  BarChart2,
  Calendar,
  ChevronDown,
  Download,
  PlusCircle,
  Printer,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { AnimatedRupiah } from '../components/AnimatedRupiah';
import { useBukuQu } from '../context/BukuQuContext';
import { PeriodKey } from '../types';
import { formatRupiah, toLocalDateKey } from '../utils/format';

function formatCompactRp(value: number): string {
  if (value >= 1_000_000) {
    const jt = value / 1_000_000;
    return `Rp${Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')}jt`;
  }
  return `Rp${Math.round(value / 1000)}rb`;
}

const CATEGORY_DOT_COLORS = [
  'bg-emerald-500',
  'bg-teal-500',
  'bg-amber-500',
  'bg-sky-500',
  'bg-violet-500',
  'bg-rose-500',
];

export const LaporanScreen: React.FC = () => {
  const {
    state,
    laporanPeriod,
    setLaporanPeriod,
    getPeriodMetrics,
    getExpenseBreakdown,
    weeklyChart,
    weeklyCashFlow,
    insights,
    openModal,
    navigate,
    exportCsvReport,
  } = useBukuQu();

  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(6);
  const [showTableView, setShowTableView] = useState<boolean>(false);
  const [showAllCategories, setShowAllCategories] = useState<boolean>(false);

  const metrics = getPeriodMetrics(laporanPeriod);
  const expenseBreakdown = getExpenseBreakdown(laporanPeriod);
  const weeklyData = weeklyChart;
  const rawMaxWeekly = Math.max(100000, ...weeklyData.map((d) => Math.max(d.sales, d.prevSales)));
  const yAxisMax = Math.ceil(rawMaxWeekly / 150000) * 150000 || 150000;
  const yTicks = [yAxisMax, Math.round((yAxisMax * 2) / 3), Math.round(yAxisMax / 3)];
  const selectedDay = weeklyData[Math.min(selectedDayIdx, weeklyData.length - 1)] || weeklyData[0];

  const totalCurrWeek = weeklyData.reduce((s, d) => s + d.sales, 0);
  const totalPrevWeek = weeklyData.reduce((s, d) => s + d.prevSales, 0) || 1;
  const growthPct = Math.round(((totalCurrWeek - totalPrevWeek) / totalPrevWeek) * 100);
  const peakDay = weeklyData.reduce(
    (best, cur) => (cur.sales > best.sales ? cur : best),
    weeklyData[0]
  );

  const uniqueValidDays = new Set(
    state.transactions.filter((t) => !t.voided).map((t) => t.dateKey)
  ).size;
  const isInsufficientData = uniqueValidDays < 3;

  const datePillText =
    laporanPeriod === 'hari-ini'
      ? `Hari ini (${toLocalDateKey()})`
      : laporanPeriod === 'bulan-ini'
        ? 'Bulan ini'
        : laporanPeriod === 'kustom'
          ? state.customRangeLabel
          : '7 hari terakhir';

  const visibleCategories = showAllCategories
    ? expenseBreakdown
    : expenseBreakdown.slice(0, 5);

  const netCashWeek = metrics.sales - (metrics.expenses + metrics.inventoryPurchases);
  const cashFlowWeeks = weeklyCashFlow;
  const maxCashFlow = Math.max(
    1,
    ...cashFlowWeeks.map((w) => Math.max(w.inflow, w.outflow))
  );

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[112px] lg:pb-2xl">
      {/* Clean Top Bar */}
      <header className="px-lg lg:px-xl pt-lg pb-md flex items-center justify-between gap-md">
        <div className="flex flex-col gap-[2px] min-w-0">
          <p className="font-label text-label-sm text-on-surface-secondary truncate">
            {state.warungName}
          </p>
          <h1 className="font-headline text-headline-lg text-on-surface">Laporan &amp; Analitik</h1>
        </div>

        <div className="print:hidden flex items-center gap-sm shrink-0">
          <button
            type="button"
            onClick={() => openModal({ type: 'pilih-tanggal', target: 'laporan' })}
            className="min-h-[42px] px-md rounded-full bg-surface border border-divider text-on-surface font-label text-label-sm inline-flex items-center gap-xs shadow-[var(--shadow-card)] hover:bg-primary-soft cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{datePillText}</span>
            <ChevronDown className="w-3.5 h-3.5 text-on-surface-secondary shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="hidden lg:inline-flex items-center gap-xs min-h-[42px] px-md rounded-full bg-surface border border-divider text-on-surface font-label text-label-sm hover:bg-primary-soft cursor-pointer"
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={exportCsvReport}
            className="hidden lg:inline-flex items-center gap-xs min-h-[42px] px-lg rounded-full bg-primary hover-primary text-on-primary font-label text-label-sm cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-xs flex flex-col gap-xl">
        {isInsufficientData ? (
          <section
            aria-label="Penjualan 7 hari terakhir"
            className="card-elevated rounded-surface p-xl flex flex-col items-center text-center gap-lg"
          >
            <span className="w-14 h-14 rounded-full bg-primary-soft text-primary flex items-center justify-center">
              <BarChart2 className="w-7 h-7" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-xs max-w-[440px]">
              <h2 className="font-headline text-headline-md text-on-surface">
                Data tren belum cukup
              </h2>
              <p className="font-body text-body-md text-on-surface-secondary">
                Catat penjualan minimal 3 hari berturut-turut untuk membuka grafik dan analisis usaha.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('jual')}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-xl rounded-full bg-primary hover-primary text-on-primary font-label text-label-md cursor-pointer"
            >
              <PlusCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Catat penjualan</span>
            </button>
          </section>
        ) : (
          <>
            {/* Finora-style Segmented Period Pill Bar */}
            <section aria-label="Pilih periode laporan">
              <div
                className="bg-surface border border-divider rounded-full p-[4px] grid grid-cols-4 gap-xs max-w-[520px] shadow-[var(--shadow-card)]"
                role="group"
                aria-label="Periode laporan"
              >
                {(
                  [
                    { key: 'hari-ini', label: 'Hari ini' },
                    { key: '7-hari', label: '7 hari' },
                    { key: 'bulan-ini', label: 'Bulan ini' },
                    { key: 'kustom', label: 'Tanggal' },
                  ] as { key: PeriodKey; label: string }[]
                ).map((chip) => {
                  const active = laporanPeriod === chip.key;
                  return (
                    <button
                      key={chip.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        if (chip.key === 'kustom') {
                          openModal({ type: 'pilih-tanggal', target: 'laporan' });
                        } else {
                          setLaporanPeriod(chip.key);
                        }
                      }}
                      className={`min-h-[40px] px-xs sm:px-sm rounded-full font-label text-[12px] sm:text-label-sm whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary shadow-xs'
                          : 'text-on-surface-secondary hover:text-on-surface'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Hero Metric Strip (Finora / Bankify Analytics Header) */}
            <section aria-label="Ringkasan periode" className="grid grid-cols-1 lg:grid-cols-12 gap-md">
              <div className="lg:col-span-5 hero-card-emerald rounded-surface p-xl text-white flex flex-col justify-between gap-md">
                <div className="flex items-center justify-between gap-sm">
                  <span className="font-label text-label-sm text-white/80">
                    Total penjualan ({datePillText})
                  </span>
                  <span className="inline-flex items-center gap-1 px-sm py-[3px] rounded-full bg-white/16 text-white font-label text-label-xs tabular-nums">
                    {growthPct >= 0 ? (
                      <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {growthPct >= 0 ? '+' : ''}
                      {growthPct}%
                    </span>
                  </span>
                </div>
                <p className="font-amount text-[30px] leading-[36px] font-extrabold tracking-[-0.03em] text-white tabular-nums">
                  <AnimatedRupiah value={metrics.sales} />
                </p>
                <p className="font-label text-label-xs text-white/75 tabular-nums">
                  {metrics.txCount} transaksi · rata-rata {formatRupiah(metrics.avgTicket)}
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 gap-md">
                <article className="card-elevated rounded-surface p-lg flex flex-col justify-between gap-sm">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Biaya operasional
                  </span>
                  <p className="font-amount text-amount-lg text-on-surface tabular-nums">
                    <AnimatedRupiah value={metrics.expenses} />
                  </p>
                  <span className="font-label text-label-xs text-on-surface-secondary truncate">
                    {metrics.expenseSubtitle}
                  </span>
                </article>

                <article className="card-elevated rounded-surface p-lg flex flex-col justify-between gap-sm">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Estimasi laba bersih
                  </span>
                  {metrics.profit === null ? (
                    <button
                      type="button"
                      onClick={() => openModal({ type: 'modal-menu' })}
                      className="self-start inline-flex items-center px-md py-xs rounded-full bg-primary-soft text-primary font-label text-label-xs hover:bg-primary hover:text-on-primary cursor-pointer"
                    >
                      {metrics.cogsCoverage === 'partial'
                        ? 'Lengkapi HPP'
                        : 'Isi modal bahan'}
                    </button>
                  ) : (
                    <p
                      className={`font-amount text-amount-lg tabular-nums ${
                        metrics.profit >= 0 ? 'text-primary' : 'text-danger'
                      }`}
                    >
                      <AnimatedRupiah value={metrics.profit} />
                    </p>
                  )}
                  <span className="font-label text-label-xs text-on-surface-secondary">
                    Omzet dikurangi HPP &amp; biaya
                  </span>
                </article>
              </div>
            </section>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
              {/* 1) Chart: Penjualan 7 hari terakhir (Finora Pill Bars) */}
              <section
                aria-label="Penjualan 7 hari terakhir"
                className="lg:col-span-7 card-elevated rounded-surface p-lg flex flex-col gap-md"
              >
                <div className="flex items-start justify-between gap-md flex-wrap">
                  <div className="flex flex-col gap-[2px]">
                    <h2 className="font-headline text-headline-md text-on-surface">
                      Tren penjualan 7 hari
                    </h2>
                    <p className="font-label text-label-xs text-on-surface-secondary">
                      Ketuk batang untuk melihat rincian harian
                    </p>
                  </div>

                  {/* Active Day Pill Badge */}
                  <div className="bg-primary text-on-primary rounded-control px-md py-xs flex flex-col">
                    <span className="font-label text-[11px] opacity-85">
                      {selectedDay.dayFull}
                    </span>
                    <span className="font-amount text-amount-md tabular-nums">
                      <AnimatedRupiah value={selectedDay.sales} duration={320} />{' '}
                      <span className="font-normal opacity-80">({selectedDay.txCount}x)</span>
                    </span>
                  </div>
                </div>

                {showTableView ? (
                  <div className="overflow-x-auto border border-divider rounded-control">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-background border-b border-divider font-label text-label-xs uppercase tracking-wider text-on-surface-secondary">
                          <th className="py-sm px-md">Hari</th>
                          <th className="py-sm px-md text-right">Transaksi</th>
                          <th className="py-sm px-md text-right">Omzet</th>
                          <th className="py-sm px-md text-right">Minggu lalu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-divider font-body text-label-md">
                        {weeklyData.map((pt, idx) => (
                          <tr
                            key={pt.dayShort}
                            className={idx === selectedDayIdx ? 'bg-primary-soft' : 'hover:bg-background'}
                          >
                            <td className="py-sm px-md text-on-surface font-medium">
                              <button
                                type="button"
                                onClick={() => setSelectedDayIdx(idx)}
                                className="text-left w-full font-medium text-on-surface hover:text-primary cursor-pointer"
                              >
                                {pt.dayFull}
                              </button>
                            </td>
                            <td className="py-sm px-md text-right tabular-nums text-on-surface-secondary">
                              {pt.txCount}
                            </td>
                            <td className="py-sm px-md text-right tabular-nums font-semibold text-primary">
                              {formatRupiah(pt.sales)}
                            </td>
                            <td className="py-sm px-md text-right tabular-nums text-on-surface-secondary">
                              {formatRupiah(pt.prevSales)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="w-full overflow-hidden">
                    <svg
                      viewBox="0 0 460 196"
                      className="w-full h-auto block"
                      role="img"
                      aria-label={`Grafik penjualan 7 hari terakhir dengan puncak ${formatRupiah(
                        peakDay.sales
                      )} pada hari ${peakDay.dayFull}`}
                    >
                      {[30, 74, 118].map((lineY, tIdx) => (
                        <g key={lineY}>
                          <line
                            x1="58"
                            y1={lineY}
                            x2="452"
                            y2={lineY}
                            stroke="var(--color-divider)"
                            strokeWidth="1"
                            strokeDasharray="3 4"
                          />
                          <text
                            x="0"
                            y={lineY + 4}
                            fill="var(--color-on-surface-secondary)"
                            fontFamily="Plus Jakarta Sans, sans-serif"
                            fontSize="11"
                            fontWeight="500"
                          >
                            {formatCompactRp(yTicks[tIdx])}
                          </text>
                        </g>
                      ))}
                      <line x1="58" y1="162" x2="452" y2="162" stroke="var(--color-divider)" strokeWidth="1" />

                      {weeklyData.map((pt, idx) => {
                        const x = 74 + idx * 54;
                        const chartHeight = 128;
                        const barH = Math.max(10, Math.round((pt.sales / yAxisMax) * chartHeight));
                        const prevH = Math.max(
                          8,
                          Math.round((pt.prevSales / yAxisMax) * chartHeight)
                        );
                        const y = 162 - barH;
                        const prevY = 162 - prevH;
                        const isSelected = idx === selectedDayIdx;

                        return (
                          <g
                            key={pt.dayShort}
                            role="button"
                            tabIndex={0}
                            aria-pressed={isSelected}
                            aria-label={`${pt.dayFull}: ${formatRupiah(pt.sales)}, ${pt.txCount} transaksi`}
                            onClick={() => setSelectedDayIdx(idx)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedDayIdx(idx);
                              }
                            }}
                            className="cursor-pointer"
                          >
                            <rect
                              x={x}
                              y={prevY}
                              width="28"
                              height={prevH}
                              rx="9"
                              fill="none"
                              stroke="var(--color-divider)"
                              strokeWidth="1.25"
                              strokeDasharray="3 3"
                            />
                            <rect
                              x={x}
                              y={y}
                              width="28"
                              height={barH}
                              rx="9"
                              fill={isSelected ? 'var(--color-primary)' : 'var(--color-accent)'}
                              opacity={isSelected ? 1 : 0.48}
                              className="chart-bar-grow"
                              style={{ animationDelay: `${idx * 45}ms` }}
                            />
                            {isSelected && (
                              <circle
                                cx={x + 14}
                                cy={y + 9}
                                r="3.5"
                                fill="#FFFFFF"
                              />
                            )}
                            <text
                              x={x + 14}
                              y="184"
                              textAnchor="middle"
                              fill={
                                isSelected || pt.isToday
                                  ? 'var(--color-primary)'
                                  : 'var(--color-on-surface-secondary)'
                              }
                              fontFamily="Plus Jakarta Sans, sans-serif"
                              fontSize="12"
                              fontWeight={isSelected || pt.isToday ? '700' : '500'}
                            >
                              {pt.dayShort}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}

                <div className="flex items-center justify-between gap-md flex-wrap pt-xs border-t border-divider">
                  <div className="flex items-center gap-lg">
                    <span className="inline-flex items-center gap-xs">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" aria-hidden="true" />
                      <span className="font-label text-label-xs text-on-surface">7 hari ini</span>
                    </span>
                    <span className="inline-flex items-center gap-xs">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-dashed border-on-surface-secondary inline-block"
                        aria-hidden="true"
                      />
                      <span className="font-label text-label-xs text-on-surface-secondary">
                        7 hari lalu
                      </span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowTableView((v) => !v)}
                    className="min-h-[36px] px-md rounded-full bg-background text-primary font-label text-label-xs hover:bg-primary-soft cursor-pointer"
                  >
                    {showTableView ? 'Lihat grafik' : 'Lihat tabel'}
                  </button>
                </div>
              </section>

              {/* 2) Pengeluaran per kategori (Finora Top Categories) */}
              <div className="lg:col-span-5 flex flex-col gap-xl">
                <section
                  aria-label="Pengeluaran per kategori"
                  className="card-elevated rounded-surface p-lg flex flex-col gap-md"
                >
                  <div className="flex items-center justify-between gap-sm">
                    <h2 className="font-headline text-headline-md text-on-surface">
                      Kategori pengeluaran
                    </h2>
                    {expenseBreakdown.length > 5 && (
                      <button
                        type="button"
                        onClick={() => setShowAllCategories((v) => !v)}
                        className="font-label text-label-xs text-primary hover:underline cursor-pointer"
                      >
                        {showAllCategories ? '5 teratas' : 'Semua'}
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-md">
                    {visibleCategories.length === 0 ? (
                      <p className="font-body text-body-md text-on-surface-secondary">
                        Belum ada pengeluaran pada periode ini.
                      </p>
                    ) : (
                      visibleCategories.map((cat, idx) => (
                        <div key={cat.category} className="flex flex-col gap-xs">
                          <div className="flex items-center justify-between gap-md">
                            <div className="flex items-center gap-sm min-w-0">
                              <span
                                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                  CATEGORY_DOT_COLORS[idx % CATEGORY_DOT_COLORS.length]
                                }`}
                                aria-hidden="true"
                              />
                              <span className="font-title text-body-md text-on-surface truncate">
                                {cat.category}
                              </span>
                            </div>
                            <div className="flex items-baseline gap-sm shrink-0">
                              <span className="font-label text-label-xs text-on-surface-secondary tabular-nums">
                                {cat.percent}%
                              </span>
                              <span className="font-amount text-amount-md text-on-surface tabular-nums">
                                {formatRupiah(cat.amount)}
                              </span>
                            </div>
                          </div>
                          <div className="h-[6px] bg-background rounded-full overflow-hidden">
                            <div
                              key={`${laporanPeriod}-${cat.category}`}
                              className="h-full bg-primary rounded-full progress-bar-grow"
                              style={{
                                width: `${Math.max(4, cat.percent)}%`,
                                animationDelay: `${idx * 45}ms`,
                              }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </div>

            {/* Bento Bawah 3 Kolom: Arus kas, Metode Bayar & Terlaris, Ringkasan */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-stretch">
              <section
                aria-label="Arus kas"
                className="lg:col-span-4 card-elevated rounded-surface p-lg flex flex-col justify-between gap-md"
              >
                <div className="flex flex-col gap-md">
                  <div className="flex items-center justify-between gap-sm">
                    <h2 className="font-headline text-headline-md text-on-surface">Arus kas</h2>
                    <span
                      className={`px-sm py-[2px] rounded-full font-amount text-label-xs tabular-nums ${
                        netCashWeek >= 0
                          ? 'bg-primary-soft text-primary'
                          : 'bg-danger/10 text-danger'
                      }`}
                    >
                      {netCashWeek >= 0 ? '+' : ''}
                      <AnimatedRupiah value={netCashWeek} />
                    </span>
                  </div>

                  <div className="w-full max-w-[380px] mx-auto overflow-hidden">
                    <svg
                      viewBox="0 0 326 150"
                      className="w-full h-auto block"
                      role="img"
                      aria-label={`Grafik arus kas mingguan: kas masuk ${formatRupiah(
                        metrics.sales
                      )} dan kas keluar ${formatRupiah(metrics.expenses)}`}
                    >
                      <line x1="0" y1="24" x2="326" y2="24" stroke="var(--color-divider)" strokeWidth="1" strokeDasharray="3 4" />
                      <line x1="0" y1="74" x2="326" y2="74" stroke="var(--color-divider)" strokeWidth="1" strokeDasharray="3 4" />
                      <line x1="0" y1="124" x2="326" y2="124" stroke="var(--color-divider)" strokeWidth="1" />

                      {cashFlowWeeks.map((w, idx) => {
                        const baseX = 20 + idx * 78;
                        const maxBarH = 98;
                        const inH = w.inflow > 0 ? Math.max(8, Math.round((w.inflow / maxCashFlow) * maxBarH)) : 4;
                        const outH = w.outflow > 0 ? Math.max(8, Math.round((w.outflow / maxCashFlow) * maxBarH)) : 4;
                        return (
                          <g key={w.label}>
                            <rect
                              x={baseX}
                              y={124 - inH}
                              width="20"
                              height={inH}
                              rx="6"
                              fill="var(--color-primary)"
                              opacity={w.current ? 1 : 0.7}
                              className="chart-bar-grow"
                              style={{ animationDelay: `${idx * 65}ms` }}
                            />
                            <rect
                              x={baseX + 24}
                              y={124 - outH}
                              width="20"
                              height={outH}
                              rx="6"
                              fill="var(--color-on-surface-secondary)"
                              opacity={w.current ? 0.65 : 0.35}
                              className="chart-bar-grow"
                              style={{ animationDelay: `${idx * 65 + 30}ms` }}
                            />
                            <text
                              x={baseX + 22}
                              y="142"
                              textAnchor="middle"
                              fill={w.current ? 'var(--color-primary)' : 'var(--color-on-surface-secondary)'}
                              fontFamily="Plus Jakarta Sans, sans-serif"
                              fontSize="11"
                              fontWeight={w.current ? '700' : '500'}
                            >
                              {w.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="flex items-center gap-lg">
                    <span className="inline-flex items-center gap-xs">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" aria-hidden="true" />
                      <span className="font-label text-label-xs text-on-surface">Kas masuk</span>
                    </span>
                    <span className="inline-flex items-center gap-xs">
                      <span className="w-2.5 h-2.5 rounded-full bg-on-surface-secondary/65 inline-block" aria-hidden="true" />
                      <span className="font-label text-label-xs text-on-surface-secondary">
                        Kas keluar
                      </span>
                    </span>
                  </div>
                </div>
              </section>

              <section
                aria-label="Metode pembayaran dan menu terlaris"
                className="lg:col-span-4 card-elevated rounded-surface p-lg flex flex-col gap-md"
              >
                <h2 className="font-headline text-headline-md text-on-surface">
                  Metode bayar &amp; terlaris
                </h2>

                <div className="grid grid-cols-2 gap-sm">
                  {(['Tunai', 'QRIS', 'Transfer', 'Utang'] as const).map((m) => (
                    <div
                      key={m}
                      className="bg-background rounded-control px-md py-sm flex flex-col gap-[2px]"
                    >
                      <span className="font-label text-label-xs text-on-surface-secondary">
                        {m}
                      </span>
                      <span className="font-amount text-amount-md text-on-surface tabular-nums">
                        {formatRupiah(metrics.paymentBreakdown[m])}
                      </span>
                    </div>
                  ))}
                </div>

                {metrics.topMenus.length > 0 && (
                  <div className="pt-sm border-t border-divider flex flex-col gap-xs">
                    <p className="font-label text-label-xs uppercase tracking-wider text-on-surface-secondary">
                      Menu terlaris
                    </p>
                    <ul className="divide-y divide-divider">
                      {metrics.topMenus.map((tm) => (
                        <li
                          key={tm.name}
                          className="py-xs flex items-center justify-between gap-md"
                        >
                          <span className="font-body text-body-md text-on-surface truncate">
                            {tm.name}{' '}
                            <span className="text-on-surface-secondary">({tm.qty}×)</span>
                          </span>
                          <span className="font-amount text-amount-md text-primary tabular-nums shrink-0">
                            {formatRupiah(tm.revenue)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* Finora Money-Tip Style Insight Card */}
              <section
                aria-label="Ringkasan analitik"
                className="lg:col-span-4 bg-primary-soft/85 border border-primary/15 rounded-surface p-lg flex flex-col gap-md"
              >
                <div className="flex items-center gap-sm">
                  <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h2 className="font-headline text-headline-md text-on-primary-soft">
                    Ringkasan otomatis
                  </h2>
                </div>
                <ul className="flex flex-col gap-sm">
                  {insights.map((line, i) => (
                    <li
                      key={i}
                      className="bg-surface/90 rounded-control px-md py-sm font-body text-body-md text-on-surface shadow-2xs"
                    >
                      {line}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Footer & Export Actions */}
            <section
              aria-label="Catatan dan ekspor"
              className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md"
            >
              <p className="font-label text-label-xs text-on-surface-secondary">
                Data dihitung dari transaksi lokal di perangkat ini. Transaksi yang dibatalkan tidak
                dihitung.
              </p>
              <div className="print:hidden grid grid-cols-2 sm:flex sm:items-center gap-sm shrink-0">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[46px] px-lg rounded-full bg-surface border border-divider text-on-surface font-label text-label-sm inline-flex items-center justify-center gap-sm shadow-[var(--shadow-card)] hover:bg-primary-soft cursor-pointer"
                >
                  <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Simpan PDF</span>
                </button>
                <button
                  type="button"
                  onClick={exportCsvReport}
                  className="min-h-[46px] px-lg rounded-full bg-primary hover-primary text-on-primary font-label text-label-sm inline-flex items-center justify-center gap-sm cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Ekspor CSV</span>
                </button>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};
