import React, { useState } from 'react';
import { BarChart2, Calendar, ChevronDown, Download, PlusCircle } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { PeriodKey } from '../types';
import { formatRupiah } from '../utils/format';

export const LaporanScreen: React.FC = () => {
  const {
    state,
    laporanPeriod,
    setLaporanPeriod,
    getPeriodMetrics,
    expenseBreakdown,
    openModal,
    navigate,
    exportCsvReport,
  } = useBukuQu();

  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(4); // Sabtu, 5 Des default
  const [showTableView, setShowTableView] = useState<boolean>(false);
  const [showAllCategories, setShowAllCategories] = useState<boolean>(false);

  const metrics = getPeriodMetrics(laporanPeriod);
  const weeklyData = state.weeklyChart;
  const maxWeeklySales = Math.max(
    650000,
    ...weeklyData.map((d) => Math.max(d.sales, d.prevSales))
  );
  const selectedDay = weeklyData[selectedDayIdx] || weeklyData[4];

  const totalCurrWeek = weeklyData.reduce((s, d) => s + d.sales, 0);
  const totalPrevWeek = weeklyData.reduce((s, d) => s + d.prevSales, 0) || 1;
  const growthPct = Math.round(((totalCurrWeek - totalPrevWeek) / totalPrevWeek) * 100);
  const peakDay = weeklyData.reduce((best, cur) => (cur.sales > best.sales ? cur : best), weeklyData[0]);

  const datePillText =
    laporanPeriod === 'hari-ini'
      ? 'Senin, 7 Des 2026'
      : laporanPeriod === 'bulan-ini'
        ? '1 sampai 31 Des 2026'
        : laporanPeriod === 'kustom'
          ? state.customRangeLabel
          : '1 sampai 7 Des 2026';

  const visibleCategories = showAllCategories
    ? expenseBreakdown
    : expenseBreakdown.slice(0, 5);

  const netCashWeek = metrics.sales - metrics.expenses;

  return (
    <div className="w-full max-w-[430px] lg:max-w-5xl mx-auto min-h-screen flex flex-col bg-background pb-[104px] lg:pb-2xl">
      {/* Header */}
      <header className="flex flex-col">
        <div className="bg-primary text-on-primary px-lg lg:px-xl pt-xl pb-[44px] lg:rounded-b-surface flex flex-col gap-xs">
          <p className="font-label text-label-md text-primary-soft">{state.warungName}</p>
          <h1 className="font-headline text-headline-lg text-on-primary">Laporan</h1>
          <p className="font-label text-label-sm text-primary-soft">
            Ringkasan usaha dari catatan di HP ini
          </p>
        </div>

        <div className="px-lg lg:px-xl -mt-[24px]">
          <button
            type="button"
            onClick={() => openModal({ type: 'pilih-tanggal', target: 'laporan' })}
            className="w-full lg:max-w-md flex items-center justify-between gap-sm min-h-[48px] px-lg py-sm rounded-surface bg-surface border border-divider text-on-surface font-label text-label-md shadow-[0_4px_12px_rgba(32,43,36,0.08)] hover:bg-primary-soft transition-colors cursor-pointer"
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
        {state.insufficientDataMode ? (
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
                className="inline-flex items-center justify-center gap-xs min-h-[48px] px-xl py-md rounded-control bg-primary text-on-primary font-label text-label-lg hover:opacity-95 transition-colors cursor-pointer"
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
                      className={`inline-flex items-center justify-center min-h-[48px] px-lg py-sm rounded-control font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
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
                    Pengeluaran
                  </span>
                  <span className="font-amount text-amount-md lg:text-amount-lg text-on-surface text-right lg:text-left tabular-nums">
                    {formatRupiah(metrics.expenses)}
                  </span>
                </div>
                <div className="px-lg py-md flex lg:flex-col items-center lg:items-start justify-between gap-md lg:gap-xs">
                  <span className="font-body text-body-md text-on-surface-secondary">
                    Laba kotor
                  </span>
                  {metrics.profit === null ? (
                    <button
                      type="button"
                      onClick={() => openModal({ type: 'modal-menu' })}
                      className="inline-flex items-center px-sm py-xs rounded-control border border-dashed border-divider font-label text-label-sm text-on-surface-secondary hover:border-primary hover:text-primary cursor-pointer"
                    >
                      Belum bisa dihitung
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
                            onClick={() => setSelectedDayIdx(idx)}
                            className={`cursor-pointer ${
                              idx === selectedDayIdx ? 'bg-primary-soft' : 'hover:bg-background'
                            }`}
                          >
                            <td className="py-sm px-md text-on-surface font-medium">
                              {pt.dayFull}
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
                      <line x1="56" y1="30" x2="322" y2="30" stroke="#DCE3DC" strokeWidth="1" />
                      <text x="0" y="34" fill="#4F5A52" fontFamily="Poppins, sans-serif" fontSize="12">
                        Rp600rb
                      </text>
                      <line x1="56" y1="74" x2="322" y2="74" stroke="#DCE3DC" strokeWidth="1" />
                      <text x="0" y="78" fill="#4F5A52" fontFamily="Poppins, sans-serif" fontSize="12">
                        Rp400rb
                      </text>
                      <line x1="56" y1="118" x2="322" y2="118" stroke="#DCE3DC" strokeWidth="1" />
                      <text x="0" y="122" fill="#4F5A52" fontFamily="Poppins, sans-serif" fontSize="12">
                        Rp200rb
                      </text>
                      <line x1="56" y1="162" x2="322" y2="162" stroke="#DCE3DC" strokeWidth="1" />

                      {weeklyData.map((pt, idx) => {
                        const x = 64 + idx * 36;
                        const chartHeight = 132;
                        const barH = Math.max(8, Math.round((pt.sales / maxWeeklySales) * chartHeight));
                        const prevH = Math.max(
                          8,
                          Math.round((pt.prevSales / maxWeeklySales) * chartHeight)
                        );
                        const y = 162 - barH;
                        const prevY = 162 - prevH;
                        const isSelected = idx === selectedDayIdx;
                        const isPeak = pt.dayShort === peakDay.dayShort;

                        return (
                          <g
                            key={pt.dayShort}
                            onClick={() => setSelectedDayIdx(idx)}
                            className="cursor-pointer"
                          >
                            {isPeak && (
                              <text
                                x={x + 12}
                                y={Math.max(14, y - 6)}
                                textAnchor="middle"
                                fill="#202B24"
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
                              stroke="#4F5A52"
                              strokeWidth="1"
                              strokeDasharray="3 3"
                            />
                            <path
                              d={`M${x},${y + 6} a6,6 0 0,1 6,-6 h12 a6,6 0 0,1 6,6 v${Math.max(
                                2,
                                barH - 6
                              )} h-24 z`}
                              fill="#006437"
                              opacity={isSelected ? 1 : 0.85}
                            />
                            <text
                              x={x + 12}
                              y="180"
                              textAnchor="middle"
                              fill={pt.isToday ? '#006437' : isSelected ? '#202B24' : '#4F5A52'}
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

              {/* Kolom Kanan Desktop: Pengeluaran per kategori + Arus kas */}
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
                    {visibleCategories.map((cat) => (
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
                    ))}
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

                {/* 3) Arus kas mingguan */}
                <section
                  aria-label="Arus kas"
                  className="bg-surface border border-divider rounded-surface p-lg flex flex-col gap-md"
                >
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
                          <line x1="0" y1="0" x2="0" y2="6" stroke="#006437" strokeWidth="1.5" />
                        </pattern>
                      </defs>

                      <line x1="0" y1="24" x2="326" y2="24" stroke="#DCE3DC" strokeWidth="1" />
                      <line x1="0" y1="74" x2="326" y2="74" stroke="#DCE3DC" strokeWidth="1" />
                      <line x1="0" y1="124" x2="326" y2="124" stroke="#DCE3DC" strokeWidth="1" />

                      {/* M1 */}
                      <rect x="20" y="54" width="22" height="70" rx="4" fill="#006437" />
                      <rect
                        x="46"
                        y="88"
                        width="22"
                        height="36"
                        rx="4"
                        fill="url(#diagonal-hatch)"
                        stroke="#006437"
                        strokeWidth="1.5"
                      />
                      <text x="44" y="142" textAnchor="middle" fill="#4F5A52" fontFamily="Poppins, sans-serif" fontSize="12">
                        Mgg 1
                      </text>

                      {/* M2 */}
                      <rect x="98" y="48" width="22" height="76" rx="4" fill="#006437" />
                      <rect
                        x="124"
                        y="84"
                        width="22"
                        height="40"
                        rx="4"
                        fill="url(#diagonal-hatch)"
                        stroke="#006437"
                        strokeWidth="1.5"
                      />
                      <text x="122" y="142" textAnchor="middle" fill="#4F5A52" fontFamily="Poppins, sans-serif" fontSize="12">
                        Mgg 2
                      </text>

                      {/* M3 */}
                      <rect x="176" y="42" width="22" height="82" rx="4" fill="#006437" />
                      <rect
                        x="202"
                        y="78"
                        width="22"
                        height="46"
                        rx="4"
                        fill="url(#diagonal-hatch)"
                        stroke="#006437"
                        strokeWidth="1.5"
                      />
                      <text x="200" y="142" textAnchor="middle" fill="#4F5A52" fontFamily="Poppins, sans-serif" fontSize="12">
                        Mgg 3
                      </text>

                      {/* Minggu ini */}
                      <rect x="254" y="30" width="22" height="94" rx="4" fill="#006437" />
                      <rect
                        x="280"
                        y="82"
                        width="22"
                        height="42"
                        rx="4"
                        fill="url(#diagonal-hatch)"
                        stroke="#006437"
                        strokeWidth="1.5"
                      />
                      <text
                        x="278"
                        y="142"
                        textAnchor="middle"
                        fill="#006437"
                        fontFamily="Poppins, sans-serif"
                        fontSize="12"
                        fontWeight="600"
                      >
                        Minggu ini
                      </text>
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

                  <div className="pt-md border-t border-divider flex items-center justify-between gap-md">
                    <span className="font-body text-body-md text-on-surface">
                      Selisih periode ini
                    </span>
                    <span className="font-amount text-amount-lg text-primary text-right tabular-nums">
                      {formatRupiah(netCashWeek)}
                    </span>
                  </div>
                </section>
              </div>
            </div>

            {/* Catatan kaki & Ekspor CSV */}
            <section aria-label="Catatan dan ekspor" className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md">
              <p className="font-label text-label-sm text-on-surface-secondary">
                Cara menghitung: data dari transaksi di HP ini. Transaksi yang dibatalkan tidak
                dihitung.
              </p>
              <button
                type="button"
                onClick={exportCsvReport}
                className="w-full lg:w-auto min-h-[48px] px-xl rounded-control bg-surface border border-primary text-primary font-label text-label-lg inline-flex items-center justify-center gap-sm hover:bg-primary-soft transition-colors cursor-pointer shrink-0"
              >
                <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Ekspor CSV</span>
              </button>
            </section>
          </>
        )}
      </main>
    </div>
  );
};
