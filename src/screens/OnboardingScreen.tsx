import React, { useState } from 'react';
import { BookOpen, HardDrive, ShieldCheck } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { formatRupiah, parseRupiahInput } from '../utils/format';

export const OnboardingScreen: React.FC = () => {
  const { completeOnboardingFresh, completeOnboardingDemo, showToast } = useBukuQu();

  const [warungName, setWarungName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [businessType, setBusinessType] = useState('Warung makan');
  const [initialCash, setInitialCash] = useState(0);

  const businessTypes = ['Warung makan', 'Kedai kopi', 'Toko kelontong', 'Katering', 'Jajanan'];

  const handleStartFresh = (e: React.FormEvent) => {
    e.preventDefault();
    if (!warungName.trim()) {
      showToast('Isi nama warung atau usaha terlebih dahulu', 'danger');
      return;
    }
    completeOnboardingFresh({
      warungName,
      businessType,
      ownerName,
      initialCashBalance: initialCash,
    });
  };

  return (
    <div className="w-full max-w-[430px] lg:max-w-[560px] mx-auto min-h-dvh flex flex-col bg-background ambient-top-wash px-lg lg:px-xl pt-xl pb-2xl gap-xl">
      {/* Finora-inspired Hero Header */}
      <header className="hero-card-emerald rounded-surface px-xl py-xl text-white flex flex-col gap-md">
        <div className="inline-flex items-center gap-sm self-start px-md py-xs rounded-full bg-white/15 border border-white/15">
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span className="font-label text-label-xs tracking-wide">BukuQu</span>
        </div>
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-brand-lg text-white">
            Mulai catat usaha Anda
          </h1>
          <p className="font-body text-body-md text-white/80">
            Kas, penjualan, stok, dan laporan rapi dalam satu aplikasi — langsung jalan offline.
          </p>
        </div>
      </header>

      <main className="flex flex-col gap-xl">
        <div className="bg-primary-soft/85 border border-primary/15 rounded-surface px-lg py-md flex items-start gap-sm">
          <HardDrive className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-label text-label-sm text-on-primary-soft">
            Seluruh catatan disimpan lokal di HP ini (IndexedDB). Setelah mulai, buat cadangan
            berkala di menu Cadangan.
          </p>
        </div>

        <form onSubmit={handleStartFresh} className="card-elevated rounded-surface p-xl flex flex-col gap-lg">
          <div className="flex flex-col gap-xs">
            <label htmlFor="onboard-warung" className="font-label text-label-md text-on-surface">
              Nama warung / usaha
            </label>
            <input
              id="onboard-warung"
              type="text"
              value={warungName}
              onChange={(e) => setWarungName(e.target.value)}
              placeholder="Contoh: Warung Mbak Sari…"
              className="w-full min-h-[50px] px-lg rounded-control bg-background border border-input-border font-body text-body-md text-on-surface placeholder:text-on-surface-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-col gap-sm">
            <span className="font-label text-label-md text-on-surface">Jenis usaha</span>
            <div className="flex flex-wrap gap-xs" role="group" aria-label="Pilih jenis usaha">
              {businessTypes.map((bt) => {
                const active = businessType === bt;
                return (
                  <button
                    key={bt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setBusinessType(bt)}
                    className={`min-h-[40px] px-md rounded-full font-label text-label-sm border cursor-pointer ${
                      active
                        ? 'bg-obsidian border-obsidian text-on-obsidian'
                        : 'bg-background border-divider text-on-surface hover:bg-primary-soft'
                    }`}
                  >
                    {bt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            <div className="flex flex-col gap-xs">
              <label htmlFor="onboard-owner" className="font-label text-label-md text-on-surface">
                Nama pemilik{' '}
                <span className="text-on-surface-secondary font-normal">(opsional)</span>
              </label>
              <input
                id="onboard-owner"
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Contoh: Bu Sari…"
                className="w-full min-h-[48px] px-lg rounded-control bg-background border border-input-border font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex flex-col gap-xs">
              <label htmlFor="onboard-cash" className="font-label text-label-md text-on-surface">
                Saldo awal kas laci{' '}
                <span className="text-on-surface-secondary font-normal">(opsional)</span>
              </label>
              <input
                id="onboard-cash"
                type="text"
                inputMode="numeric"
                value={initialCash > 0 ? formatRupiah(initialCash) : ''}
                onChange={(e) => setInitialCash(parseRupiahInput(e.target.value))}
                placeholder="Rp0"
                className="w-full min-h-[48px] px-lg rounded-control bg-background border border-input-border font-amount text-amount-md text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-[54px] px-lg rounded-full bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-sm cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            <span>Mulai catat usaha</span>
          </button>
        </form>

        <div className="flex flex-col gap-sm">
          <p className="font-label text-label-sm text-on-surface-secondary text-center">
            Ingin melihat contoh cara kerja BukuQu dulu?
          </p>
          <button
            type="button"
            onClick={completeOnboardingDemo}
            className="w-full min-h-[48px] px-lg rounded-full bg-surface border border-divider text-primary font-label text-label-md shadow-[var(--shadow-card)] hover:bg-primary-soft cursor-pointer"
          >
            Coba pakai data contoh (Warung Bu Tini)
          </button>
        </div>
      </main>
    </div>
  );
};
