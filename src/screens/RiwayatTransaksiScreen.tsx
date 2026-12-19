import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Receipt, Search, XCircle } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { ExpensePurpose, PaymentMethod } from '../types';
import { formatRupiah } from '../utils/format';

type FilterType = 'semua' | PaymentMethod | 'dibatalkan';
type ExpenseFilterType = 'semua' | ExpensePurpose;

export const RiwayatTransaksiScreen: React.FC = () => {
  const { state, navigate, openModal } = useBukuQu();
  const [recordMode, setRecordMode] = useState<'penjualan' | 'pengeluaran'>('penjualan');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('semua');
  const [expFilter, setExpFilter] = useState<ExpenseFilterType>('semua');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.transactions.filter((tx) => {
      const matchesFilter =
        filter === 'semua'
          ? true
          : filter === 'dibatalkan'
            ? Boolean(tx.voided)
            : !tx.voided && tx.method === filter;
      const matchesQuery =
        !q ||
        tx.itemsSummary.toLowerCase().includes(q) ||
        (tx.customerName && tx.customerName.toLowerCase().includes(q));
      return matchesFilter && matchesQuery;
    });
  }, [state.transactions, filter, search]);

  const filteredExpenses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.expenses.filter((exp) => {
      const matchesFilter = expFilter === 'semua' || exp.purpose === expFilter;
      const matchesQuery =
        !q ||
        exp.category.toLowerCase().includes(q) ||
        exp.note.toLowerCase().includes(q) ||
        (exp.supplier && exp.supplier.toLowerCase().includes(q));
      return matchesFilter && matchesQuery;
    });
  }, [state.expenses, expFilter, search]);

  const activeTotal = filtered
    .filter((t) => !t.voided)
    .reduce((sum, t) => sum + t.total, 0);

  const expenseTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const filterChips: { id: FilterType; label: string }[] = [
    { id: 'semua', label: 'Semua' },
    { id: 'Tunai', label: 'Tunai' },
    { id: 'QRIS', label: 'QRIS' },
    { id: 'Transfer', label: 'Transfer' },
    { id: 'Utang', label: 'Utang' },
    { id: 'dibatalkan', label: 'Dibatalkan' },
  ];

  const expChips: { id: ExpenseFilterType; label: string }[] = [
    { id: 'semua', label: 'Semua' },
    { id: 'biaya-usaha', label: 'Biaya usaha' },
    { id: 'beli-bahan', label: 'Beli bahan' },
    { id: 'ambil-pribadi', label: 'Ambil pribadi' },
    { id: 'tambah-modal', label: 'Tambah modal' },
  ];

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      <header className="flex flex-col lg:px-xl lg:pt-lg">
        <div className="bg-header text-on-header px-lg lg:px-xl pt-lg pb-md lg:py-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-sm lg:gap-lg">
          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={() => navigate('lainnya')}
              aria-label="Kembali ke Lainnya"
              className="w-[42px] h-[42px] inline-flex items-center justify-center rounded-full bg-surface border border-divider text-on-surface shadow-[var(--shadow-card)] hover:bg-primary-soft shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-6 h-6" aria-hidden="true" />
            </button>
            <div className="flex flex-col">
              <p className="font-label text-label-sm text-on-header-muted">Lainnya</p>
              <h1 className="font-headline text-headline-lg text-on-header">Riwayat transaksi</h1>
            </div>
          </div>

          <label className="hidden lg:flex items-center gap-sm w-[320px] min-h-[44px] px-md rounded-control bg-surface border border-input-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 shrink-0">
            <Search className="w-4 h-4 text-on-surface-secondary shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu atau nama pelanggan…"
              aria-label="Cari transaksi desktop"
              className="w-full bg-transparent border-0 p-0 text-body-md font-body text-on-surface placeholder:text-on-surface-secondary focus:outline-none"
            />
          </label>
        </div>

        <div className="px-lg lg:hidden">
          <label className="w-full flex items-center gap-sm min-h-[48px] px-lg rounded-surface bg-surface border border-input-border shadow-[var(--shadow-card)] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
            <Search className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu atau nama pelanggan…"
              aria-label="Cari transaksi"
              className="w-full bg-transparent border-0 p-0 text-body-md font-body text-on-surface placeholder:text-on-surface-secondary focus:outline-none"
            />
          </label>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-lg flex flex-col gap-lg">
        {/* Toggle Penjualan / Pengeluaran */}
        <div
          className="bg-surface border border-divider rounded-full p-[4px] grid grid-cols-2 gap-xs max-w-[380px] shadow-[var(--shadow-card)]"
          role="group"
          aria-label="Jenis catatan riwayat"
        >
          <button
            type="button"
            aria-pressed={recordMode === 'penjualan'}
            onClick={() => setRecordMode('penjualan')}
            className={`min-h-[44px] px-md rounded-control font-label text-label-md cursor-pointer ${
              recordMode === 'penjualan'
                ? 'bg-primary-soft border border-primary text-primary'
                : 'text-on-surface hover:bg-primary-soft'
            }`}
          >
            Penjualan ({state.transactions.length})
          </button>
          <button
            type="button"
            aria-pressed={recordMode === 'pengeluaran'}
            onClick={() => setRecordMode('pengeluaran')}
            className={`min-h-[44px] px-md rounded-control font-label text-label-md cursor-pointer ${
              recordMode === 'pengeluaran'
                ? 'bg-primary-soft border border-primary text-primary'
                : 'text-on-surface hover:bg-primary-soft'
            }`}
          >
            Pengeluaran &amp; Kas ({state.expenses.length})
          </button>
        </div>

        {recordMode === 'penjualan' ? (
          <>
            {/* Filter chips */}
            <div
              className="flex items-center gap-sm overflow-x-auto no-scrollbar py-xs"
              role="group"
              aria-label="Filter riwayat transaksi"
            >
              {filterChips.map((chip) => {
                const active = filter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(chip.id)}
                    className={`min-h-[44px] px-lg rounded-control font-label text-label-md whitespace-nowrap shrink-0 border cursor-pointer ${
                      active
                        ? 'bg-primary-soft border-primary text-primary'
                        : 'bg-surface border-divider text-on-surface hover:bg-primary-soft'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Ringkasan */}
            <div className="bg-primary-soft rounded-surface px-lg py-md flex items-center justify-between gap-md">
              <span className="font-label text-label-md text-on-primary-soft tabular-nums">
                {filtered.length} transaksi ditampilkan
              </span>
              <span className="font-amount text-amount-lg text-primary tabular-nums">
                {formatRupiah(activeTotal)}
              </span>
            </div>

            {/* Daftar transaksi */}
            <section aria-label="Daftar riwayat transaksi">
              <div className="bg-surface border border-divider rounded-surface overflow-hidden">
                {filtered.length === 0 ? (
                  <div className="p-xl text-center font-body text-body-md text-on-surface-secondary">
                    Belum ada transaksi yang sesuai filter ini.
                  </div>
                ) : (
                  <>
                    <ul className="lg:hidden divide-y divide-divider">
                      {filtered.map((tx) => (
                        <li key={tx.id}>
                          <button
                            type="button"
                            onClick={() => openModal({ type: 'detail-transaksi', txId: tx.id })}
                            className={`w-full text-left px-lg py-md min-h-[64px] flex items-start justify-between gap-md hover:bg-primary-soft cursor-pointer ${
                              tx.voided ? 'opacity-60' : ''
                            }`}
                          >
                            <div className="flex items-start gap-md min-w-0">
                              {tx.voided ? (
                                <XCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" aria-hidden="true" />
                              ) : tx.method === 'Utang' ? (
                                <Clock className="w-5 h-5 text-on-warning shrink-0 mt-0.5" aria-hidden="true" />
                              ) : (
                                <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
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
                                  {tx.dateKey}, {tx.timeLabel} — {tx.method}
                                  {tx.customerName ? ` (${tx.customerName})` : ''}
                                  {tx.voided ? ' — Dibatalkan' : ''}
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

                    <div className="hidden lg:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-background border-b border-divider font-label text-label-sm text-on-surface-secondary">
                            <th className="py-md px-lg">Waktu</th>
                            <th className="py-md px-lg">Rincian pesanan</th>
                            <th className="py-md px-lg">Metode</th>
                            <th className="py-md px-lg">Pelanggan</th>
                            <th className="py-md px-lg">Status</th>
                            <th className="py-md px-lg text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-divider">
                          {filtered.map((tx) => (
                            <tr
                              key={tx.id}
                              onClick={() => openModal({ type: 'detail-transaksi', txId: tx.id })}
                              className={`hover:bg-primary-soft/60 cursor-pointer ${
                                tx.voided ? 'opacity-60' : ''
                              }`}
                            >
                              <td className="py-md px-lg font-label text-label-sm text-on-surface-secondary tabular-nums whitespace-nowrap">
                                {tx.dateKey}, {tx.timeLabel}
                              </td>
                              <td className={`py-md px-lg font-body text-body-md text-on-surface ${tx.voided ? 'line-through' : ''}`}>
                                {tx.itemsSummary}
                              </td>
                              <td className="py-md px-lg font-label text-label-sm text-on-surface">
                                {tx.method}
                              </td>
                              <td className="py-md px-lg font-label text-label-sm text-on-surface-secondary">
                                {tx.customerName || '—'}
                              </td>
                              <td className="py-md px-lg">
                                {tx.voided ? (
                                  <span className="inline-flex items-center px-sm py-xs rounded-full bg-danger/10 text-danger font-label text-label-sm">
                                    Dibatalkan
                                  </span>
                                ) : tx.method === 'Utang' ? (
                                  <span className="inline-flex items-center px-sm py-xs rounded-full bg-warning text-on-warning font-label text-label-sm">
                                    Piutang
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-sm py-xs rounded-full bg-primary-soft text-primary font-label text-label-sm">
                                    Selesai
                                  </span>
                                )}
                              </td>
                              <td className="py-md px-lg text-right font-amount text-amount-md text-on-surface tabular-nums whitespace-nowrap">
                                {formatRupiah(tx.total)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </section>
          </>
        ) : (
          <>
            <div
              className="flex items-center gap-sm overflow-x-auto no-scrollbar py-xs"
              role="group"
              aria-label="Filter riwayat pengeluaran"
            >
              {expChips.map((chip) => {
                const active = expFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setExpFilter(chip.id)}
                    className={`min-h-[44px] px-lg rounded-control font-label text-label-md whitespace-nowrap shrink-0 border cursor-pointer ${
                      active
                        ? 'bg-primary-soft border-primary text-primary'
                        : 'bg-surface border-divider text-on-surface hover:bg-primary-soft'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <div className="bg-primary-soft rounded-surface px-lg py-md flex items-center justify-between gap-md">
              <span className="font-label text-label-md text-on-primary-soft tabular-nums">
                {filteredExpenses.length} catatan ditampilkan
              </span>
              <span className="font-amount text-amount-lg text-primary tabular-nums">
                {formatRupiah(expenseTotal)}
              </span>
            </div>

            <section aria-label="Daftar pengeluaran">
              <div className="bg-surface border border-divider rounded-surface overflow-hidden">
                {filteredExpenses.length === 0 ? (
                  <div className="p-xl text-center font-body text-body-md text-on-surface-secondary">
                    Belum ada catatan pengeluaran yang sesuai filter ini.
                  </div>
                ) : (
                  <>
                    <ul className="lg:hidden divide-y divide-divider">
                      {filteredExpenses.map((exp) => (
                        <li
                          key={exp.id}
                          className="px-lg py-md min-h-[64px] flex items-start justify-between gap-md"
                        >
                          <div className="flex items-start gap-md min-w-0">
                            <Receipt className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                            <div className="flex flex-col gap-xs min-w-0">
                              <p className="font-body text-body-md text-on-surface">{exp.note}</p>
                              <p className="font-label text-label-sm text-on-surface-secondary">
                                {exp.dateKey}, {exp.category} ({exp.method})
                                {exp.supplier ? ` — ${exp.supplier}` : ''}
                              </p>
                            </div>
                          </div>
                          <p className="font-amount text-amount-md text-on-surface text-right tabular-nums shrink-0">
                            {formatRupiah(exp.amount)}
                          </p>
                        </li>
                      ))}
                    </ul>

                    <div className="hidden lg:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-background border-b border-divider font-label text-label-sm text-on-surface-secondary">
                            <th className="py-md px-lg">Tanggal</th>
                            <th className="py-md px-lg">Keterangan</th>
                            <th className="py-md px-lg">Kategori</th>
                            <th className="py-md px-lg">Metode</th>
                            <th className="py-md px-lg">Pemasok</th>
                            <th className="py-md px-lg text-right">Nominal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-divider">
                          {filteredExpenses.map((exp) => (
                            <tr key={exp.id} className="hover:bg-background/70">
                              <td className="py-md px-lg font-label text-label-sm text-on-surface-secondary tabular-nums whitespace-nowrap">
                                {exp.dateKey}
                              </td>
                              <td className="py-md px-lg font-body text-body-md text-on-surface">
                                {exp.note}
                              </td>
                              <td className="py-md px-lg font-label text-label-sm text-on-surface">
                                {exp.category}
                              </td>
                              <td className="py-md px-lg font-label text-label-sm text-on-surface-secondary">
                                {exp.method}
                              </td>
                              <td className="py-md px-lg font-label text-label-sm text-on-surface-secondary">
                                {exp.supplier || '—'}
                              </td>
                              <td className="py-md px-lg text-right font-amount text-amount-md text-on-surface tabular-nums whitespace-nowrap">
                                {formatRupiah(exp.amount)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};
