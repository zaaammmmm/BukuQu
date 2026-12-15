import React, { useState } from 'react';
import { BarChart2, Calendar, ChevronDown, Download, Info, PlusCircle, Printer } from 'lucide-react';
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
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      {/* Header bertingkat */}
      <header className="flex flex-col lg:px-xl lg:pt-lg">
        <div className="bg-header text-on-header px-lg lg:px-xl pt-xl pb-[44px] lg:py-lg rounded-b-surface lg:rounded-surface flex flex-col lg:flex-row lg:items-center lg:justify-between gap-xs lg:gap-lg">
          <div className="flex flex-col gap-xs">
            <p className="font-label text-label-md text-on-header-muted">{state.warungName}</p>
            <h1 className="font-headline text-headline-lg text-on-header">Laporan</h1>
            <p className="font-label text-label-sm text-on-header-muted">
              Ringkasan usaha dari catatan di HP ini
            </p>
          </div>

          <div className="print:hidden hidden lg:flex items-center gap-sm shrink-0">
            <button
              type="button"
              onClick={() => openModal({ type: 'pilih-tanggal', target: 'laporan' })}
              className="min-h-[44px] px-md rounded-control bg-on-header/12 hover:bg-on-header/20 text-on-header border border-on-header/20 font-label text-label-sm inline-flex items-center gap-xs cursor-pointer"
            >
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{datePillText}</span>
              <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-md rounded-control bg-on-header/12 hover:bg-on-header/20 text-on-header border border-on-header/20 font-label text-label-sm inline-flex items-center gap-xs cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Simpan PDF</span>
            </button>
            <button
              type="button"
              onClick={exportCsvReport}
              className="min-h-[44px] px-lg rounded-control bg-surface text-primary hover:bg-primary-soft font-label text-label-md inline-flex items-center gap-xs shadow-xs cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ekspor CSV</span>
            </button>
          </div>
        </div>

        <div className="px-lg -mt-[24px] lg:hidden">
          <button
            type="button"
            onClick={() => openModal({ type: 'pilih-tanggal', target: 'laporan' })}
            className="w-full flex items-center justify-between gap-sm min-h-[48px] px-lg py-sm rounded-surface bg-surface border border-divider text-on-surface font-label text-label-md shadow-[0_4px_12px_rgba(32,43,36,0.08)] hover:bg-primary-soft cursor-pointer"
          >
            <span className="inline-flex items-center gap-sm">
              <Calendar className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
              <span>{datePillText}</span>
            </span>
            <ChevronDown className="w-4 h-4 text-on-surface-secondary shrink-0" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-lg flex flex-col gap-xl">
        {isInsufficientData ? (
          /* State Laporan (Data belum cukup) */
          <section
            aria-label="Penjualan 7 hari terakhir"
            className="bg-surface border border-divider rounded-surface p-lg flex flex-col gap-md"
          >
            <h2 className="font-headline text-headline-md text-on-surface">
              Penjualan 7 hari terakhir
            </h2>

            <div className="border border-dashed border-divider rounded-surface p-xl flex flex-col items-center text-center gap-lg">
              <BarChart2 className="w-8 h-8 text-on-surface-secondary" aria-hidden="true" />
              <p className="font-body text-body-md text-on-surface-secondary max-w-md">
                Belum cukup data untuk tren. Catat penjualan 3 hari berturut-turut untuk melihat
                grafik.
              </p>
              <button
                type="button"
                onClick={() => navigate('jual')}
                className="inline-flex items-center justify-center gap-xs min-h-[48px] px-xl py-md rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg cursor-pointer"
              >
                <PlusCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Catat penjualan</span>
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Chip periode */}
            <section aria-label="Pilih periode laporan">
              <div
                className="flex items-center gap-sm overflow-x-auto no-scrollbar py-xs"
                role="group"
                aria-label="Periode laporan"
              >
                {(
                  [
                    { key: 'hari-ini', label: 'Hari ini' },
                    { key: '7-hari', label: '7 hari' },
                    { key: 'bulan-ini', label: 'Bulan ini' },
                    { key: 'kustom', label: 'Pilih tanggal' },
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
                      className={`inline-flex items-center justify-center min-h-[48px] px-lg py-sm rounded-control font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-primary-soft border border-primary text-primary'
                          : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Baris buku kas ringkasan */}
            <section aria-label="Ringkasan periode">
              <div className="bg-surface border border-divider rounded-surface overflow-hidden divide-y divide-divider lg:grid lg:grid-cols-3 lg:divide-y-0 lg:divide-x">
                <div className="px-lg py-md flex lg:flex-col items-center lg:items-start justify-between gap-md lg:gap-xs">
                  <span className="font-body text-body-md text-on-surface-secondary">Omzet</span>
                  <span className="font-amount text-amount-md lg:text-amount-lg text-on-surface text-right lg:text-left tabular-nums">
                    {formatRupiah(metrics.sales)}
                  </span>
                </div>
                <div className="px-lg py-md flex lg:flex-col items-center lg:items-start justify-between gap-md lg:gap-xs">
                  <span className="font-body text-body-md text-on-surface-secondary">
                    Biaya operasional
                  </span>
                  <span className="font-amount text-amount-md lg:text-amount-lg text-on-surface text-right lg:text-left tabular-nums">
                    {formatRupiah(metrics.expenses)}
                  </span>
                </div>
                <div className="px-lg py-md flex lg:flex-col items-center lg:items-start justify-between gap-md lg:gap-xs">
                  <span className="font-body text-body-md text-on-surface-secondary">
                    Estimasi laba bersih
                  </span>
                  {metrics.profit === null ? (
                    <button
                      type="button"
                      onClick={() => openModal({ type: 'modal-menu' })}
                      className="inline-flex items-center px-sm py-xs rounded-control border border-dashed border-divider font-label text-label-sm text-on-surface-secondary hover:border-primary hover:text-primary cursor-pointer"
                    >
                      {metrics.cogsCoverage === 'partial'
                        ? 'HPP belum lengkap'
                        : 'Belum bisa dihitung'}
                    </button>
                  ) : (
                    <span
                      className={`font-amount text-amount-md lg:text-amount-lg tabular-nums ${
                        metrics.profit >= 0 ? 'text-primary' : 'text-danger'
                      }`}
                    >
                      {formatRupiah(metrics.profit)}
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
              {/* 1) Chart: Penjualan 7 hari terakhir */}
              <section
                aria-label="Penjualan 7 hari terakhir"
                className="lg:col-span-7 bg-surface border border-divider rounded-surface p-lg flex flex-col gap-md"
              >
                <div className="flex items-start justify-between gap-md flex-wrap">
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Penjualan 7 hari terakhir
                  </h2>

                  {/* Tooltip card */}
                  <div className="bg-surface border border-divider rounded-control px-md py-sm flex flex-col gap-xs">
                    <span className="font-label text-label-sm text-on-surface-secondary">
                      {selectedDay.dayFull}
                    </span>
                    <div className="flex items-baseline gap-md">
                      <span className="font-amount text-amount-md text-primary tabular-nums">
                        {formatRupiah(selectedDay.sales)}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                        {selectedDay.txCount} transaksi
                      </span>
                    </div>
                  </div>
                </div>

                {showTableView ? (
                  <div className="overflow-x-auto border border-divider rounded-control">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-background border-b border-divider font-label text-label-sm text-on-surface-secondary">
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
                      viewBox="0 0 326 190"
                      className="w-full h-auto block"
                      role="img"
                      aria-label={`Grafik penjualan 7 hari terakhir dengan puncak ${formatRupiah(
                        peakDay.sales
                      )} pada hari ${peakDay.dayFull}`}
                    >
                      {[30, 74, 118].map((lineY, tIdx) => (
                        <g key={lineY}>
                          <line x1="56" y1={lineY} x2="322" y2={lineY} stroke="var(--color-divider)" strokeWidth="1" />
                          <text x="0" y={lineY + 4} fill="var(--color-on-surface-secondary)" fontFamily="Poppins, sans-serif" fontSize="11">
                            {formatCompactRp(yTicks[tIdx])}
                          </text>
                        </g>
                      ))}
                      <line x1="56" y1="162" x2="322" y2="162" stroke="var(--color-divider)" strokeWidth="1" />

                      {weeklyData.map((pt, idx) => {
                        const x = 64 + idx * 36;
                        const chartHeight = 132;
                        const barH = Math.max(8, Math.round((pt.sales / yAxisMax) * chartHeight));
                        const prevH = Math.max(
                          8,
                          Math.round((pt.prevSales / yAxisMax) * chartHeight)
                        );
                        const y = 162 - barH;
                        const prevY = 162 - prevH;
                        const isSelected = idx === selectedDayIdx;
                        const isPeak = pt.dayShort === peakDay.dayShort;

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
                            {isPeak && (
                              <text
                                x={x + 12}
                                y={Math.max(14, y - 6)}
                                textAnchor="middle"
                                fill="var(--color-on-surface)"
                                fontFamily="Poppins, sans-serif"
                                fontSize="11"
                                fontWeight="600"
                              >
                                {formatRupiah(pt.sales)}
                              </text>
                            )}
                            <rect
                              x={x}
                              y={prevY}
                              width="24"
                              height={prevH}
                              rx="6"
                              fill="none"
                              stroke="var(--color-on-surface-secondary)"
                              strokeWidth="1"
                              strokeDasharray="3 3"
                            />
                            <path
                              d={`M${x},${y + 6} a6,6 0 0,1 6,-6 h12 a6,6 0 0,1 6,6 v${Math.max(
                                2,
                                barH - 6
                              )} h-24 z`}
                              fill="var(--color-primary)"
                              opacity={isSelected ? 1 : 0.8}
                            />
                            <text
                              x={x + 12}
                              y="180"
                              textAnchor="middle"
                              fill={pt.isToday ? 'var(--color-primary)' : isSelected ? 'var(--color-on-surface)' : 'var(--color-on-surface-secondary)'}
                              fontFamily="Poppins, sans-serif"
                              fontSize={pt.isToday ? '11' : '12'}
                              fontWeight={pt.isToday || isSelected ? '600' : '400'}
                            >
                              {pt.dayShort}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}

                <div className="flex items-center gap-lg pt-xs">
                  <span className="inline-flex items-center gap-xs">
                    <span className="w-3 h-3 rounded-sm bg-primary inline-block" aria-hidden="true" />
                    <span className="font-label text-label-sm text-on-surface">7 hari ini</span>
                  </span>
                  <span className="inline-flex items-center gap-xs">
                    <span
                      className="w-3 h-3 rounded-sm border border-dashed border-on-surface-secondary inline-block"
                      aria-hidden="true"
                    />
                    <span className="font-label text-label-sm text-on-surface-secondary">
                      7 hari sebelumnya
                    </span>
                  </span>
                </div>

                <p className="font-body text-body-md text-on-surface">
                  Penjualan {growthPct >= 0 ? `naik ${growthPct}%` : `turun ${Math.abs(growthPct)}%`}{' '}
                  dibanding 7 hari sebelumnya. Hari tertinggi: {peakDay.dayFull.split(',')[0]}.
                </p>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowTableView((v) => !v)}
                    className="inline-flex items-center min-h-[44px] text-primary font-label text-label-md underline underline-offset-4 hover:opacity-80 cursor-pointer"
                  >
                    {showTableView ? 'Lihat sebagai grafik' : 'Lihat sebagai tabel'}
                  </button>
                </div>
              </section>

              {/* Kolom Kanan Desktop: Pengeluaran per kategori */}
              <div className="lg:col-span-5 flex flex-col gap-xl">
                {/* 2) Pengeluaran per kategori */}
                <section
                  aria-label="Pengeluaran per kategori"
                  className="bg-surface border border-divider rounded-surface p-lg flex flex-col gap-md"
                >
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Pengeluaran per kategori
                  </h2>

                  <div className="flex flex-col gap-md">
                    {visibleCategories.length === 0 ? (
                      <p className="font-body text-body-md text-on-surface-secondary">
                        Belum ada pengeluaran pada periode ini.
                      </p>
                    ) : (
                      visibleCategories.map((cat) => (
                        <div key={cat.category} className="flex flex-col gap-xs">
                          <div className="flex items-center justify-between gap-md">
                            <span className="font-body text-body-md text-on-surface">
                              {cat.category}
                            </span>
                            <span className="font-amount text-amount-md text-on-surface tabular-nums">
                              {formatRupiah(cat.amount)}
                            </span>
                          </div>
                          <div className="flex items-center gap-sm">
                            <div className="flex-1 h-2 bg-background rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full"
                                style={{ width: `${Math.max(4, cat.percent)}%` }}
                              />
                            </div>
                            <span className="font-label text-label-sm text-on-surface-secondary tabular-nums w-9 text-right">
                              {cat.percent}%
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {expenseBreakdown.length > 5 && (
                    <div className="pt-xs border-t border-divider">
                      <button
                        type="button"
                        onClick={() => setShowAllCategories((v) => !v)}
                        className="inline-flex items-center min-h-[44px] text-primary font-label text-label-md underline underline-offset-4 hover:opacity-80 cursor-pointer"
                      >
                        {showAllCategories ? 'Tampilkan 5 teratas' : 'Lihat semua kategori'}
                      </button>
                    </div>
                  )}
                </section>
              </div>
            </div>

            {/* Bento Bawah Desktop 3 Kolom: Arus kas, Metode Bayar & Terlaris, Ringkasan */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-stretch">
              <section
                aria-label="Arus kas"
                className="lg:col-span-4 bg-surface border border-divider rounded-surface p-lg flex flex-col justify-between gap-md"
              >
                <div className="flex flex-col gap-md">
                  <h2 className="font-headline text-headline-md text-on-surface">Arus kas</h2>

                  <div className="w-full overflow-hidden">
                    <svg
                      viewBox="0 0 326 150"
                      className="w-full h-auto block"
                      role="img"
                      aria-label={`Grafik arus kas mingguan: kas masuk ${formatRupiah(
                        metrics.sales
                      )} dan kas keluar ${formatRupiah(metrics.expenses)}`}
                    >
                      <defs>
                        <pattern
                          id="diagonal-hatch"
                          width="6"
                          height="6"
                          patternTransform="rotate(45 0 0)"
                          patternUnits="userSpaceOnUse"
                        >
                          <line x1="0" y1="0" x2="0" y2="6" stroke="var(--color-primary)" strokeWidth="1.5" />
                        </pattern>
                      </defs>

                      <line x1="0" y1="24" x2="326" y2="24" stroke="var(--color-divider)" strokeWidth="1" />
                      <line x1="0" y1="74" x2="326" y2="74" stroke="var(--color-divider)" strokeWidth="1" />
                      <line x1="0" y1="124" x2="326" y2="124" stroke="var(--color-divider)" strokeWidth="1" />

                      {cashFlowWeeks.map((w, idx) => {
                        const baseX = 20 + idx * 78;
                        const maxBarH = 100;
                        const inH = w.inflow > 0 ? Math.max(6, Math.round((w.inflow / maxCashFlow) * maxBarH)) : 4;
                        const outH = w.outflow > 0 ? Math.max(6, Math.round((w.outflow / maxCashFlow) * maxBarH)) : 4;
                        return (
                          <g key={w.label}>
                            <rect
                              x={baseX}
                              y={124 - inH}
                              width="22"
                              height={inH}
                              rx="4"
                              fill="var(--color-primary)"
                              opacity={w.current ? 1 : 0.78}
                            />
                            <rect
                              x={baseX + 26}
                              y={124 - outH}
                              width="22"
                              height={outH}
                              rx="4"
                              fill="url(#diagonal-hatch)"
                              stroke="var(--color-primary)"
                              strokeWidth="1.5"
                              opacity={w.current ? 1 : 0.78}
                            />
                            <text
                              x={baseX + 24}
                              y="142"
                              textAnchor="middle"
                              fill={w.current ? 'var(--color-primary)' : 'var(--color-on-surface-secondary)'}
                              fontFamily="Poppins, sans-serif"
                              fontSize="12"
                              fontWeight={w.current ? '600' : '400'}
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
                      <span className="w-3 h-3 rounded-sm bg-primary inline-block" aria-hidden="true" />
                      <span className="font-label text-label-sm text-on-surface">Kas masuk</span>
                    </span>
                    <span className="inline-flex items-center gap-xs">
                      <span
                        className="w-3 h-3 rounded-sm border border-primary bg-primary-soft inline-block"
                        aria-hidden="true"
                      />
                      <span className="font-label text-label-sm text-on-surface">
                        Kas keluar (arsir)
                      </span>
                    </span>
                  </div>
                </div>

                <div className="pt-md border-t border-divider flex items-center justify-between gap-md">
                  <span className="font-body text-body-md text-on-surface">
                    Selisih periode ini
                  </span>
                  <span className="font-amount text-amount-lg text-primary text-right tabular-nums">
                    {formatRupiah(netCashWeek)}
                  </span>
                </div>
              </section>

              <section
                aria-label="Metode pembayaran dan menu terlaris"
                className="lg:col-span-4 bg-surface border border-divider rounded-surface p-lg flex flex-col gap-md"
              >
                <div className="flex items-baseline justify-between gap-md">
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Metode bayar &amp; terlaris
                  </h2>
                  <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                    Rata-rata {formatRupiah(metrics.avgTicket)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-sm">
                  {(['Tunai', 'QRIS', 'Transfer', 'Utang'] as const).map((m) => (
                    <div
                      key={m}
                      className="bg-background border border-divider rounded-control px-md py-sm flex items-center justify-between gap-sm"
                    >
                      <span className="font-label text-label-sm text-on-surface-secondary">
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
                    <p className="font-label text-label-sm text-on-surface-secondary">
                      Menu terlaris
                    </p>
                    <ul className="divide-y divide-divider">
                      {metrics.topMenus.map((tm) => (
                        <li
                          key={tm.name}
                          className="py-xs flex items-center justify-between gap-md"
                        >
                          <span className="font-body text-body-md text-on-surface">
                            {tm.name} ({tm.qty}×)
                          </span>
                          <span className="font-amount text-amount-md text-primary tabular-nums">
                            {formatRupiah(tm.revenue)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              <section
                aria-label="Ringkasan analitik"
                className="lg:col-span-4 bg-surface border border-divider rounded-surface p-lg flex flex-col gap-md"
              >
                <div className="flex items-center gap-sm">
                  <Info className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Ringkasan otomatis
                  </h2>
                </div>
                <ul className="flex flex-col gap-sm">
                  {insights.map((line, i) => (
                    <li
                      key={i}
                      className="bg-background border border-divider rounded-control px-md py-sm font-body text-body-md text-on-surface"
                    >
                      {line}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Catatan kaki & Ekspor CSV / PDF */}
            <section aria-label="Catatan dan ekspor" className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md">
              <p className="font-label text-label-sm text-on-surface-secondary">
                Cara menghitung: data dari transaksi di HP ini. Transaksi yang dibatalkan tidak
                dihitung.
              </p>
              <div className="print:hidden grid grid-cols-2 sm:flex sm:items-center gap-sm shrink-0">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[48px] px-lg rounded-control bg-surface border border-divider text-on-surface font-label text-label-md inline-flex items-center justify-center gap-sm hover:bg-primary-soft cursor-pointer"
                >
                  <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Simpan PDF</span>
                </button>
                <button
                  type="button"
                  onClick={exportCsvReport}
                  className="min-h-[48px] px-lg rounded-control bg-surface border border-primary text-primary font-label text-label-md inline-flex items-center justify-center gap-sm hover:bg-primary-soft cursor-pointer"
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
