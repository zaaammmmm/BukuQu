import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Banknote,
  Calendar,
  CheckCircle2,
  CircleDot,
  Clock,
  QrCode,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { PaymentMethod } from '../types';
import { formatRupiah, parseRupiahInput } from '../utils/format';

export const UtangCatatPembayaranScreen: React.FC = () => {
  const { state, selectedDebtId, navigate, payDebt, showToast } = useBukuQu();
  const debt = state.debts.find((d) => d.id === selectedDebtId) || state.debts[0];

  const [amount, setAmount] = useState<number>(debt?.remainingAmount || 0);
  const [method, setMethod] = useState<Exclude<PaymentMethod, 'Utang'>>('Tunai');
  const [dateChoice, setDateChoice] = useState<'hari-ini' | 'kemarin'>('hari-ini');
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (debt) {
      setAmount(debt.remainingAmount);
      setNote('');
    }
  }, [debt?.id]);

  if (!debt) {
    return (
      <div className="w-full max-w-[430px] mx-auto min-h-dvh flex flex-col items-center justify-center p-xl gap-md">
        <p className="font-body text-body-md text-on-surface-secondary">
          Data utang tidak ditemukan.
        </p>
        <button
          type="button"
          onClick={() => navigate('utang-pelanggan')}
          className="min-h-[48px] px-lg rounded-control bg-primary text-on-primary font-label text-label-md cursor-pointer"
        >
          Kembali ke Utang pelanggan
        </button>
      </div>
    );
  }

  const remainingAfter = Math.max(0, debt.remainingAmount - amount);
  const isOverpayment = amount > debt.remainingAmount;
  const willBePaidOff = remainingAfter === 0 && amount > 0 && !isOverpayment;

  const handleSave = () => {
    if (amount <= 0) {
      showToast('Isi nominal bayar lebih dari Rp0', 'danger');
      return;
    }
    if (isOverpayment) {
      showToast('Nominal melebihi sisa utang pelanggan', 'danger');
      return;
    }
    payDebt(debt.id, amount, method, note);
    navigate('utang-pelanggan');
  };

  return (
    <div className="w-full max-w-[430px] lg:max-w-4xl mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      {/* Header bertingkat */}
      <header className="flex flex-col lg:px-lg lg:pt-lg">
        <div className="bg-header text-on-header px-lg lg:px-xl pt-lg pb-[44px] lg:py-lg rounded-b-surface lg:rounded-surface flex flex-col lg:flex-row lg:items-center lg:justify-between gap-sm lg:gap-lg">
          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={() => navigate('utang-pelanggan')}
              aria-label="Kembali ke Utang pelanggan"
              className="w-[48px] h-[48px] -ml-sm inline-flex items-center justify-center rounded-control text-on-header hover:bg-white/12 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-6 h-6" aria-hidden="true" />
            </button>
            <div className="flex flex-col">
              <p className="font-label text-label-sm text-on-header-muted">Utang pelanggan</p>
              <h1 className="font-headline text-headline-lg text-on-header">Catat pembayaran</h1>
            </div>
          </div>

          <div className="hidden lg:flex flex-col items-end text-right shrink-0">
            <span className="font-label text-label-sm text-on-header-muted">{debt.customerName}</span>
            <span className="font-amount text-amount-lg text-on-header tabular-nums">
              Sisa {formatRupiah(debt.remainingAmount)}
            </span>
          </div>
        </div>

        {/* Kartu info pelanggan menumpuk (mobile) */}
        <div className="px-lg -mt-[24px] lg:hidden">
          <div className="w-full px-lg py-md rounded-surface bg-surface border border-divider shadow-[0_4px_12px_rgba(32,43,36,0.08)] flex items-start justify-between gap-md">
            <div className="flex flex-col gap-xs min-w-0">
              <p className="font-headline text-headline-md text-on-surface">{debt.customerName}</p>
              <div className="flex items-center gap-sm flex-wrap">
                {debt.status === 'dibayar-sebagian' ? (
                  <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-primary-soft text-primary font-label text-label-sm">
                    <CircleDot className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Dibayar sebagian</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-warning text-on-warning font-label text-label-sm">
                    <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Belum dibayar</span>
                  </span>
                )}
                {debt.dueDateLabel && (
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    {debt.dueDateLabel}
                  </span>
                )}
              </div>
              {debt.note && (
                <p className="font-label text-label-sm text-on-surface-secondary pt-xs">
                  {debt.note}
                </p>
              )}
            </div>
            <div className="text-right shrink-0">
              <p className="font-label text-label-sm text-on-surface-secondary">Sisa utang</p>
              <p className="font-amount text-amount-lg text-on-surface tabular-nums">
                {formatRupiah(debt.remainingAmount)}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-lg pt-lg flex flex-col gap-xl">
        {/* Nominal pembayaran */}
        <section className="flex flex-col gap-sm">
          <label htmlFor="bayar-utang" className="font-headline text-headline-md text-on-surface">
            Nominal dibayar
          </label>
          <input
            id="bayar-utang"
            type="text"
            inputMode="numeric"
            value={formatRupiah(amount)}
            onChange={(e) => setAmount(parseRupiahInput(e.target.value))}
            className="w-full min-h-[56px] px-lg rounded-control bg-surface border border-input-border font-headline text-headline-lg text-on-surface text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />

          <div className="flex flex-wrap gap-sm">
            <button
              type="button"
              onClick={() => setAmount(debt.remainingAmount)}
              className={`min-h-[44px] px-md rounded-control font-label text-label-sm border cursor-pointer tabular-nums ${
                amount === debt.remainingAmount
                  ? 'bg-primary-soft border-primary text-primary'
                  : 'bg-surface border-divider text-on-surface hover:bg-primary-soft'
              }`}
            >
              Bayar lunas ({formatRupiah(debt.remainingAmount)})
            </button>
            <button
              type="button"
              onClick={() => setAmount(Math.round(debt.remainingAmount / 2))}
              className="min-h-[44px] px-md rounded-control bg-surface border border-divider text-on-surface font-label text-label-sm hover:bg-primary-soft cursor-pointer tabular-nums"
            >
              Setengah ({formatRupiah(Math.round(debt.remainingAmount / 2))})
            </button>
            <button
              type="button"
              onClick={() => setAmount(Math.min(debt.remainingAmount, 50000))}
              className="min-h-[44px] px-md rounded-control bg-surface border border-divider text-on-surface font-label text-label-sm hover:bg-primary-soft cursor-pointer tabular-nums"
            >
              Rp50.000
            </button>
          </div>

          <div className="bg-primary-soft rounded-control px-lg py-md flex items-center justify-between gap-md">
            <span className="font-body text-body-md text-on-primary-soft">
              Sisa setelah bayar
            </span>
            <span className="inline-flex items-center gap-xs font-amount text-amount-md text-primary tabular-nums">
              {willBePaidOff && <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />}
              <span>{willBePaidOff ? 'Rp0 (Lunas)' : formatRupiah(remainingAfter)}</span>
            </span>
          </div>
        </section>

        {/* Metode bayar */}
        <section className="flex flex-col gap-sm">
          <p className="font-label text-label-md text-on-surface">Metode bayar</p>
          <div className="grid grid-cols-3 gap-sm">
            {[
              { id: 'Tunai' as const, icon: Banknote },
              { id: 'QRIS' as const, icon: QrCode },
              { id: 'Transfer' as const, icon: ArrowLeftRight },
            ].map((m) => {
              const Icon = m.icon;
              const active = method === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMethod(m.id)}
                  className={`min-h-[48px] px-sm rounded-control font-label text-label-md inline-flex items-center justify-center gap-xs border cursor-pointer ${
                    active
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'bg-surface border-divider text-on-surface hover:bg-primary-soft'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{m.id}</span>
                </button>
              );
            })}
          </div>
          <p className="font-label text-label-sm text-on-surface-secondary">
            {method === 'Tunai'
              ? 'Pembayaran tunai akan otomatis menambah Saldo kas di laci.'
              : `Dicatat sebagai pembayaran non-tunai via ${method}.`}
          </p>
        </section>

        {/* Tanggal & Catatan */}
        <section className="flex flex-col gap-md">
          <div className="flex flex-col gap-sm">
            <span className="font-label text-label-md text-on-surface">Tanggal bayar</span>
            <div className="grid grid-cols-2 gap-sm">
              <button
                type="button"
                onClick={() => setDateChoice('hari-ini')}
                className={`min-h-[48px] rounded-control font-label text-label-md border inline-flex items-center justify-center gap-xs cursor-pointer ${
                  dateChoice === 'hari-ini'
                    ? 'bg-primary-soft border-primary text-primary'
                    : 'bg-surface border-divider text-on-surface'
                }`}
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Hari ini</span>
              </button>
              <button
                type="button"
                onClick={() => setDateChoice('kemarin')}
                className={`min-h-[48px] rounded-control font-label text-label-md border inline-flex items-center justify-center gap-xs cursor-pointer ${
                  dateChoice === 'kemarin'
                    ? 'bg-primary-soft border-primary text-primary'
                    : 'bg-surface border-divider text-on-surface'
                }`}
              >
                <span>Kemarin</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-xs">
            <label htmlFor="catatan-utang" className="font-label text-label-md text-on-surface">
              Catatan <span className="text-on-surface-secondary font-normal">(opsional)</span>
            </label>
            <input
              id="catatan-utang"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Titip bayar lewat Mas Joko"
              className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </section>

        {/* Riwayat cicilan sebelumnya */}
        {debt.history.length > 0 && (
          <section className="flex flex-col gap-sm">
            <h2 className="font-headline text-headline-md text-on-surface">Riwayat pembayaran</h2>
            <div className="bg-surface border border-divider rounded-surface overflow-hidden divide-y divide-divider">
              {debt.history.map((h) => (
                <div
                  key={h.id}
                  className="px-lg py-md flex items-center justify-between gap-md"
                >
                  <div>
                    <p className="font-body text-body-md text-on-surface">{h.method}</p>
                    <p className="font-label text-label-sm text-on-surface-secondary">
                      {h.dateLabel}
                    </p>
                  </div>
                  <p className="font-amount text-amount-md text-success tabular-nums">
                    +{formatRupiah(h.amount)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="hidden lg:block">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg cursor-pointer"
          >
            Simpan pembayaran
          </button>
        </div>
      </main>

      <footer className="lg:hidden fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none">
        <div className="w-full max-w-[430px] bg-surface border-t border-divider px-lg pt-md pb-[calc(16px+env(safe-area-inset-bottom))] pointer-events-auto">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center cursor-pointer"
          >
            Simpan pembayaran
          </button>
        </div>
      </footer>
    </div>
  );
};
