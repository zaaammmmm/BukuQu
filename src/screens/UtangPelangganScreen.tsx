import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDot,
  Clock,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { formatRupiah } from '../utils/format';

export const UtangPelangganScreen: React.FC = () => {
  const {
    unpaidDebts,
    paidDebts,
    totalUnpaidDebtAmount,
    navigate,
    openDebtPaymentScreen,
  } = useBukuQu();
  const [paidExpanded, setPaidExpanded] = useState(false);

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      {/* Header kontekstual */}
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
              <h1 className="font-headline text-headline-lg text-on-header">Utang pelanggan</h1>
            </div>
          </div>

          <div className="hidden lg:inline-flex items-center gap-sm px-md py-sm rounded-full bg-surface border border-divider text-on-surface shadow-[var(--shadow-card)] shrink-0">
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm tabular-nums">
              Belum dibayar {formatRupiah(totalUnpaidDebtAmount)} ({unpaidDebts.length} pelanggan)
            </span>
          </div>
        </div>

        <div className="px-lg lg:hidden">
          <div className="w-full px-lg py-md rounded-surface bg-surface border border-divider shadow-[var(--shadow-card)] flex items-center gap-sm">
            <Clock className="w-5 h-5 text-on-warning shrink-0" aria-hidden="true" />
            <p className="font-body text-body-md text-on-surface">
              Belum dibayar{' '}
              <span className="font-amount text-amount-md text-on-surface tabular-nums">
                {formatRupiah(totalUnpaidDebtAmount)}
              </span>{' '}
              dari {unpaidDebts.length} pelanggan
            </p>
          </div>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-lg flex flex-col gap-xl">
        {/* Daftar pelanggan yang belum lunas */}
        <section aria-label="Daftar utang pelanggan">
          <div className="bg-surface border border-divider rounded-surface overflow-hidden">
            {unpaidDebts.length === 0 ? (
              <div className="p-xl text-center flex flex-col items-center gap-sm">
                <CheckCircle2 className="w-8 h-8 text-success" />
                <p className="font-body text-body-md text-on-surface-secondary">
                  Semua pelanggan sudah melunasi utangnya.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-divider">
                {unpaidDebts.map((debt) => (
                  <li key={debt.id}>
                    <button
                      type="button"
                      onClick={() => openDebtPaymentScreen(debt.id)}
                      className="w-full text-left px-lg py-md min-h-[72px] flex items-start justify-between gap-md hover:bg-primary-soft cursor-pointer"
                    >
                      <div className="flex flex-col gap-xs min-w-0">
                        <p className="font-title text-title-md text-on-surface">
                          {debt.customerName}
                        </p>
                        <div className="flex items-center gap-sm flex-wrap">
                          {debt.status === 'dibayar-sebagian' ? (
                            <span
                              role="status"
                              className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-primary-soft text-primary font-label text-label-sm shrink-0"
                            >
                              <CircleDot className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>Dibayar sebagian</span>
                            </span>
                          ) : (
                            <span
                              role="status"
                              className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-warning text-on-warning font-label text-label-sm shrink-0"
                            >
                              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>Belum dibayar</span>
                            </span>
                          )}

                          {debt.status === 'dibayar-sebagian' ? (
                            <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                              Sisa {formatRupiah(debt.remainingAmount)}
                            </span>
                          ) : (
                            debt.dueDateLabel && (
                              <span className="font-label text-label-sm text-on-surface-secondary">
                                {debt.dueDateLabel}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                      <p className="font-amount text-amount-md text-on-surface text-right tabular-nums shrink-0">
                        {formatRupiah(debt.remainingAmount)}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Grup terlipat: Sudah lunas */}
        <section aria-label="Riwayat sudah lunas" className="flex flex-col gap-sm">
          <button
            type="button"
            aria-expanded={paidExpanded}
            onClick={() => setPaidExpanded((v) => !v)}
            className="w-full min-h-[48px] px-lg py-md rounded-surface bg-surface border border-divider flex items-center justify-between gap-md hover:bg-primary-soft cursor-pointer"
          >
            <span className="inline-flex items-center gap-sm">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
              <span className="font-body text-body-md text-on-surface tabular-nums">
                Sudah lunas ({paidDebts.length})
              </span>
            </span>
            {paidExpanded ? (
              <ChevronUp className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown
                className="w-5 h-5 text-on-surface-secondary shrink-0"
                aria-hidden="true"
              />
            )}
          </button>

          {paidExpanded && (
            <div className="bg-surface border border-divider rounded-surface overflow-hidden">
              <ul className="divide-y divide-divider">
                {paidDebts.map((debt) => (
                  <li
                    key={debt.id}
                    className="px-lg py-md flex items-center justify-between gap-md"
                  >
                    <div className="flex flex-col gap-xs">
                      <p className="font-body text-body-md text-on-surface">{debt.customerName}</p>
                      <p className="font-label text-label-sm text-success">
                        {debt.paidDateLabel || 'Lunas'}
                      </p>
                    </div>
                    <p className="font-amount text-amount-md text-on-surface-secondary tabular-nums">
                      {formatRupiah(debt.originalAmount)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
